import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The development extension's id, pinned by its manifest `key`
// (web/extension/dev-key/). Read at build time so the page can message it.
function devExtensionId(): string {
  try {
    return readFileSync(new URL('../extension/dev-key/extension-id.txt', import.meta.url), 'utf8').trim();
  } catch {
    return '';
  }
}

function readBrandConfig(): Record<string, string> {
  try {
    return JSON.parse(readFileSync(new URL('../../brand.config.json', import.meta.url), 'utf8'));
  } catch {
    return {};
  }
}

const brand = readBrandConfig();
const vercelRepo = process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
  ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
  : '';
// BLUETOKAI_HIDE_REPO=1 (the website build) keeps the repository out of the bundle.
const buildGithubRepo = process.env.BLUETOKAI_HIDE_REPO === '1' ? '' : (
  process.env.BLUETOKAI_GITHUB_REPO ||
  process.env.GITHUB_REPOSITORY ||
  vercelRepo ||
  brand.githubRepo ||
  ''
).trim();
const vercelOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL.trim()}`
    : '';
const buildSiteOrigin = (
  process.env.BLUETOKAI_SITE_ORIGIN ||
  vercelOrigin ||
  brand.siteOrigin ||
  'https://bluetokai.vercel.app'
).trim().replace(/\/+$/, '');

export default defineConfig({
  base: process.env.BLUETOKAI_WEB_BASE || process.env.OPENTUNE_WEB_BASE || '/player/',
  plugins: [react(), tailwindcss()],
  define: {
    DEV_EXTENSION_ID: JSON.stringify(devExtensionId()),
    BUILD_GITHUB_REPO: JSON.stringify(buildGithubRepo),
    BUILD_SITE_ORIGIN: JSON.stringify(buildSiteOrigin),
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // The extension's externally_connectable and DNR rules name this origin
    // exactly, so the port must not drift to 5174 when 5173 is busy.
    port: 5173,
    strictPort: true,
  },
});

