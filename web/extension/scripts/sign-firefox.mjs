// Signs the built Firefox extension with Mozilla's AMO API (unlisted channel),
// so it installs in one click from our own site instead of as a temporary
// add-on. The signed .xpi is Mozilla-signed; self-hosting it is allowed.
//
//   AMO_JWT_ISSUER / AMO_JWT_SECRET   the API credentials (addons.mozilla.org →
//                                     Manage API Keys). Without them, this is a
//                                     no-op, so local builds and forks still work.
//
// Usage: node scripts/sign-firefox.mjs [artifacts-dir]
//   Builds on .output/firefox-mv3 (run `wxt build -b firefox` first) and writes
//   the signed .xpi to the artifacts dir (default: .output/).

import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const issuer = process.env.AMO_JWT_ISSUER?.trim();
const secret = process.env.AMO_JWT_SECRET?.trim();
if (!issuer || !secret) {
  console.log('No AMO_JWT_ISSUER / AMO_JWT_SECRET: skipping Firefox signing (the site falls back to the zip).');
  process.exit(0);
}

const sourceDir = fileURLToPath(new URL('../.output/firefox-mv3/', import.meta.url));
const artifactsDir = process.argv[2] || fileURLToPath(new URL('../.output/', import.meta.url));
const version = JSON.parse(readFileSync(join(sourceDir, 'manifest.json'), 'utf8')).version;

// web-ext signs against addons.mozilla.org; --channel=unlisted returns the .xpi
// for self-distribution rather than listing it on AMO. Re-signing a version
// that is already signed fails, which is fine: the release already has it.
console.log(`Signing BlueTokai ${version} for Firefox (unlisted)…`);
try {
  execFileSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    [
      '--yes',
      'web-ext@8',
      'sign',
      `--source-dir=${sourceDir}`,
      `--artifacts-dir=${artifactsDir}`,
      '--channel=unlisted',
      `--api-key=${issuer}`,
      `--api-secret=${secret}`,
    ],
    { stdio: 'inherit' },
  );
} catch (err) {
  console.error('web-ext sign failed. If the version is already signed, publish the existing .xpi instead.');
  throw err;
}

// Give the signed file the versioned name the site expects, matching the zips.
const signed = readdirSync(artifactsDir).find((n) => n.endsWith('.xpi'));
if (!signed) throw new Error('web-ext reported success but produced no .xpi');
const finalName = `bluetokai-extension-firefox (${version}).xpi`;
if (signed !== finalName) renameSync(join(artifactsDir, signed), join(artifactsDir, finalName));
console.log(`Signed -> ${finalName}`);
