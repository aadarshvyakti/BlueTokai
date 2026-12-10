// Vercel build: the web player under site/player/, and the newest Android APK
// copied into site/download/ so the landing page serves it itself. Visitors
// download straight from the site and never see where releases are built.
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
const brandName = (brand.name || 'BlueTokai').trim();

// Where releases are built. Used only at build time, never written into the site.
const vercelRepo =
  process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
    ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
    : '';
const releaseRepo = (process.env.BLUETOKAI_GITHUB_REPO || brand.githubRepo || vercelRepo || '').trim();

// The site's public address: brand.config.json decides it, so the web player and
// the browser extension agree on one origin whichever Vercel domain built it.
const vercelHost = (process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '').trim();
const siteOrigin = (
  process.env.BLUETOKAI_SITE_ORIGIN ||
  brand.siteOrigin ||
  (vercelHost ? `https://${vercelHost.replace(/^https?:\/\//, '')}` : '') ||
  'https://bluetokai-music.vercel.app'
)
  .trim()
  .replace(/\/+$/, '');

const discordInvite = (process.env.BLUETOKAI_DISCORD_URL || brand.discordInvite || '').trim();

const childEnv = {
  ...process.env,
  ELECTRON_SKIP_BINARY_DOWNLOAD: '1',
  COREPACK_ENABLE_DOWNLOAD_PROMPT: '0',
  BLUETOKAI_WEB_BASE: '/player/',
  BLUETOKAI_SITE_ORIGIN: siteOrigin,
  BLUETOKAI_GITHUB_REPO: releaseRepo,
  BLUETOKAI_DISCORD_URL: discordInvite,
  VITE_REMOTE_CONFIG: 'off',
  BLUETOKAI_HIDE_REPO: '1',
};

function run(cmd, cwd = webDir) {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd, env: childEnv, stdio: 'inherit' });
}

if (!fs.existsSync(path.join(webDir, 'node_modules'))) {
  run('corepack pnpm install --frozen-lockfile', webDir);
}

// Build extension icons & Chrome/Firefox packages, then build the Vite web player.
run('corepack pnpm --filter @opentune/extension icons', webDir);
run('corepack pnpm --filter @opentune/extension package', webDir);
run('corepack pnpm --filter @opentune/app build', webDir);

// Copy web/app/dist -> site/player
const distDir = path.join(webDir, 'app', 'dist');
const playerOut = path.join(siteDir, 'player');
fs.rmSync(playerOut, { recursive: true, force: true });
fs.cpSync(distDir, playerOut, { recursive: true });
console.log(`Copied ${distDir} -> ${playerOut}`);

fs.writeFileSync(
  path.join(siteDir, 'brand-runtime.js'),
  `window.BLUETOKAI_CONFIG = ${JSON.stringify({ name: brandName, siteOrigin, discordInvite }, null, 2)};\n`,
  'utf8',
);

// The newest Android APK, mirrored into site/download/ under a fixed name, with
// site/download/latest.json describing it for the landing page.
const downloadDir = path.join(siteDir, 'download');
const APK_NAME = 'BlueTokai.apk';

async function mirrorApk() {
  fs.mkdirSync(downloadDir, { recursive: true });
  const info = { available: false };
  if (!releaseRepo || process.env.FETCH_RELEASES === '0') return info;
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': `${brandName}-SiteBuilder` };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetch(`https://api.github.com/repos/${releaseRepo}/releases?per_page=20`, {
      headers,
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`releases: HTTP ${res.status}`);
    const releases = (await res.json()).filter((r) => !r.draft && !r.prerelease);
    for (const rel of releases) {
      const apks = (rel.assets || []).filter((a) => a.name.endsWith('.apk') && !/-(TV|Wear)-/i.test(a.name));
      const asset = apks.find((a) => /universal/i.test(a.name)) || apks[0];
      if (!asset) continue;
      const apkRes = await fetch(asset.browser_download_url, { signal: AbortSignal.timeout(180_000) });
      if (!apkRes.ok) throw new Error(`${asset.name}: HTTP ${apkRes.status}`);
      const bytes = Buffer.from(await apkRes.arrayBuffer());
      fs.writeFileSync(path.join(downloadDir, APK_NAME), bytes);
      Object.assign(info, {
        available: true,
        file: `/download/${APK_NAME}`,
        version: String(rel.tag_name || '').replace(/^v/, ''),
        published: rel.published_at,
        size: bytes.length,
        sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
      });
      console.log(`Mirrored ${asset.name} (${bytes.length} bytes) -> site/download/${APK_NAME}`);
      return info;
    }
    console.warn('No published release has an Android APK yet; the download button will say so.');
  } catch (err) {
    console.warn(`Skipping APK mirror: ${err?.message || err}`);
  }
  return info;
}

const apk = await mirrorApk();
fs.writeFileSync(path.join(downloadDir, 'latest.json'), JSON.stringify(apk, null, 2) + '\n', 'utf8');

// Point the page at the resolved origin, and stamp static assets with content hashes.
const siteTextFiles = ['index.html', 'sitemap.xml'];

function fileHash(rel) {
  const full = path.join(siteDir, rel.replace(/^\//, '').split('?')[0]);
  if (!fs.existsSync(full)) return '';
  return crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex').slice(0, 10);
}

for (const rel of siteTextFiles) {
  const full = path.join(siteDir, rel);
  if (!fs.existsSync(full)) continue;
  let content = fs.readFileSync(full, 'utf8');
  content = content.replace(/https:\/\/bluetokai-music\.vercel\.app/g, siteOrigin);
  content = content.replace(
    /((?:href|src)=["'])((?:\.\.\/|\/)?(?:assets\/[^"'?]+|favicon\.(?:ico|svg)|favicon-96x96\.png|apple-touch-icon\.png|site\.webmanifest|img\/[^"'?]+|brand-runtime\.js))(?:\?v=[^"']*)?(["'])/g,
    (_, pre, assetPath, post) => {
      const h = fileHash(assetPath.replace(/^\.\.\//, '').replace(/^\//, ''));
      return h ? `${pre}${assetPath}?v=${h}${post}` : `${pre}${assetPath}${post}`;
    },
  );
  fs.writeFileSync(full, content, 'utf8');
}

console.log(`${brandName} site build complete (${siteOrigin}; APK ${apk.available ? `v${apk.version}` : 'not yet released'})`);
