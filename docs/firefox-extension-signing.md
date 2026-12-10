# One-click Firefox extension

Chrome can only install an extension from the Chrome Web Store or by loading it
unpacked. Firefox is different: a **Mozilla-signed** `.xpi` installs from our own
site in one click, and updates itself after that. This is how the "Add to
Firefox" button on the player's Settings page works.

Signing is free (no developer fee), but it needs a Mozilla account and two API
keys. Set those up once and every new extension version signs itself.

## One-time setup

1. Create a Firefox account and sign in at <https://addons.mozilla.org>.
2. Go to **Manage API Keys**: <https://addons.mozilla.org/developers/addon/api/key/>.
   Generate credentials. You get a **JWT issuer** (looks like `user:12345:67`)
   and a **JWT secret** (a long string, shown once — copy it now).
3. In GitHub → the repo → **Settings → Secrets and variables → Actions → New
   repository secret**, add two secrets:
   - `AMO_JWT_ISSUER` — the JWT issuer
   - `AMO_JWT_SECRET` — the JWT secret

That's all. (The add-on id is already set in the manifest:
`web-extension@bluetokai.app`.)

## Publishing a signed build

Run the **Extension sign** workflow (Actions tab → Extension sign → Run
workflow), or just push a change under `web/extension/`. It:

1. builds the Chrome and Firefox packages,
2. signs the Firefox build with Mozilla (unlisted channel),
3. uploads the signed `.xpi` and both zips to the rolling **extension** release,
4. redeploys the site.

The site build (`scripts/build-vercel.mjs`) then mirrors the `.xpi` whose version
matches the current extension to `/player/downloads/`, points the "Add to
Firefox" button at it, and writes `updates.json` so installed copies update
themselves.

Without the secrets the workflow still publishes the zips; the site keeps the
"Load Temporary Add-on" instructions until a signed `.xpi` exists.

## Notes

- **Unlisted** means self-hosted: the add-on is signed but not listed on
  addons.mozilla.org, so there's no public AMO review queue. The signing step
  does run an automated validation.
- Re-running the workflow on a version that's already signed will fail at the
  signing step (Mozilla won't sign the same version twice). Bump the version in
  the extension manifest first, or just reuse the `.xpi` already on the release.
- Chrome still needs the Web Store or the unpacked zip; there is no one-click
  self-hosted install for Chrome.
