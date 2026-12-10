import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webDir = path.join(root, 'web');
const siteDir = path.join(root, 'site');

function readJson(p, fallback = {}) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
}

const brand = readJson(path.join(root, 'brand.config.json'), {});
const vercelRepo =
  process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
    ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
    : '';
const githubRepo = (
  process.env.BLUETOKAI_GITHUB_REPO ||
  process.env.GITHUB_REPOSITORY ||
  vercelRepo ||
  brand.githubRepo ||
  ''
).trim();

const vercelHost = (
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.VERCEL_URL ||
  ''
).trim();
const siteOrigin = (
  process.env.BLUETOKAI_SITE_ORIGIN ||
  (vercelHost ? `https://${vercelHost.replace(/^https?:\/\//, '')}` : '') ||
  brand.siteOrigin ||
  'https://bluetokai.vercel.app'
)
  .trim()
  .replace(/\/+$/, '');

const discordInvite = (process.env.BLUETOKAI_DISCORD_URL || brand.discordInvite || '').trim();
const brandName = (brand.name || 'BlueTokai').trim();

const childEnv = {
  ...process.env,
  ELECTRON_SKIP_BINARY_DOWNLOAD: '1',
  COREPACK_ENABLE_DOWNLOAD_PROMPT: '0',
  BLUETOKAI_WEB_BASE: '/player/',
  BLUETOKAI_SITE_ORIGIN: siteOrigin,
  BLUETOKAI_GITHUB_REPO: githubRepo,
  BLUETOKAI_DISCORD_URL: discordInvite,
};

function run(cmd, cwd = webDir) {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd, env: childEnv, stdio: 'inherit' });
}

if (!fs.existsSync(path.join(webDir, 'node_modules'))) {
  run('corepack pnpm install --frozen-lockfile', webDir);
}

// Build extension icons & Chrome/Firefox packages, then build Vite web player.
run('corepack pnpm --filter @opentune/extension icons', webDir);
run('corepack pnpm --filter @opentune/extension package', webDir);
run('corepack pnpm --filter @opentune/app build', webDir);

// Copy web/app/dist -> site/player
const distDir = path.join(webDir, 'app', 'dist');
const playerOut = path.join(siteDir, 'player');
fs.rmSync(playerOut, { recursive: true, force: true });
fs.cpSync(distDir, playerOut, { recursive: true });
console.log(`Copied ${distDir} -> ${playerOut}`);

// Write site/brand-runtime.js
const runtimeConfig = {
  name: brandName,
  githubRepo,
  siteOrigin,
  discordInvite,
};
fs.writeFileSync(
  path.join(siteDir, 'brand-runtime.js'),
  `window.BLUETOKAI_CONFIG = ${JSON.stringify(runtimeConfig, null, 2)};\n`,
  'utf8',
);

// Optionally fetch latest GitHub releases into site/releases.json for instant render
async function syncReleases() {
  if (!githubRepo || process.env.FETCH_RELEASES === '0') return;
  const apiUrl = `https://api.github.com/repos/${githubRepo}/releases?per_page=10`;
  try {
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': `${brandName}-SiteBuilder` };
    if (process.env.GITHUB_TOKEN || process.env.GH_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN || process.env.GH_TOKEN}`;
    }
    const res = await fetch(apiUrl, { headers, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return;
    const raw = await res.json();
    if (!Array.isArray(raw)) return;
    const slim = raw
      .filter((r) => !r.draft && !r.prerelease)
      .map((r) => ({
        tag_name: r.tag_name,
        name: r.name,
        published_at: r.published_at,
        html_url: r.html_url,
        body: r.body || '',
        assets: (r.assets || []).map((a) => ({
          name: a.name,
          size: a.size,
          browser_download_url: a.browser_download_url,
        })),
      }));
    fs.writeFileSync(path.join(siteDir, 'releases.json'), JSON.stringify(slim, null, 2) + '\n', 'utf8');
    console.log(`Wrote site/releases.json (${slim.length} releases from ${githubRepo})`);
  } catch (err) {
    console.warn(`Skipping live releases prefetch: ${err?.message || err}`);
  }
}

await syncReleases();

// Rewrite site links dynamically to resolved siteOrigin / githubRepo / discordInvite
const repoUrl = githubRepo ? `https://github.com/${githubRepo}` : 'https://github.com/bluetokai/bluetokai';
const discussionUrl = discordInvite || `${repoUrl}/discussions`;

const siteTextFiles = [
  'index.html',
  'addons/index.html',
  'privacy/index.html',
  'pair/index.html',
  'together/index.html',
  'spotify/callback/index.html',
  'sitemap.xml',
];

function fileHash(rel) {
  const full = path.join(siteDir, rel.replace(/^\//, '').split('?')[0]);
  if (!fs.existsSync(full)) return '';
  return crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex').slice(0, 10);
}

for (const rel of siteTextFiles) {
  const full = path.join(siteDir, rel);
  if (!fs.existsSync(full)) continue;
  let content = fs.readFileSync(full, 'utf8');
  content = content
    .replace(/https:\/\/bluetokai\.vercel\.app/g, siteOrigin)
    .replace(/https:\/\/github\.com\/bluetokai\/bluetokai\/discussions/g, discussionUrl)
    .replace(/https:\/\/github\.com\/bluetokai\/bluetokai/g, repoUrl);

  // Stamp static assets cleanly with content hashes
  content = content.replace(
    /((?:href|src)=["'])((?:\.\.\/|\/)?(?:assets\/[^"'?]+|favicon\.(?:ico|svg)|favicon-96x96\.png|apple-touch-icon\.png|site\.webmanifest|img\/share-card-v3\.jpg|brand-runtime\.js|download-tracking\.js))(?:\?v=[^"']*)?(["'])/g,
    (_, pre, assetPath, post) => {
      const cleanRel = assetPath.replace(/^\.\.\//, '').replace(/^\//, '');
      const h = fileHash(cleanRel);
      return h ? `${pre}${assetPath}?v=${h}${post}` : `${pre}${assetPath}${post}`;
    },
  );
  fs.writeFileSync(full, content, 'utf8');
}

console.log(`BlueTokai site build complete (${siteOrigin}, repo=${githubRepo || 'unconfigured'})`);
