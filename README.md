<p align="center">
  <img src="docs/logo.svg" alt="BlueTokai" width="96" height="96">
</p>

<h1 align="center">BlueTokai</h1>

<h3 align="center">All of YouTube Music. None of the noise.</h3>

<p align="center">
  BlueTokai is a free, open-source music player built for one thing: the music. No ads. No account. No subscription.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-blue" alt="License: GPL-3.0"></a>
  <img src="https://img.shields.io/badge/Kotlin-Jetpack%20Compose-7F52FF?logo=kotlin&logoColor=white" alt="Kotlin and Jetpack Compose">
</p>

<p align="center">
  <a href="#download--install"><b>Download</b></a>
  &nbsp;·&nbsp;
  <a href="site/index.html">Website</a>
  &nbsp;·&nbsp;
  <a href="#automated-publishing-github--vercel">GitHub + Vercel Deploy</a>
  &nbsp;·&nbsp;
  <a href="docs/features.md">Features</a>
</p>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/devices-dark.svg"><img src="docs/icons/devices-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Available on</h2>

<table align="center">
  <tr>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/platform-android-dark.svg"><img src="docs/icons/platform-android-light.svg" width="48" height="48" alt=""></picture><br><b>Android</b></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/platform-androidtv-dark.svg"><img src="docs/icons/platform-androidtv-light.svg" width="48" height="48" alt=""></picture><br><b>Android TV</b></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/platform-windows-dark.svg"><img src="docs/icons/platform-windows-light.svg" width="48" height="48" alt=""></picture><br><b>Windows</b></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/platform-macos-dark.svg"><img src="docs/icons/platform-macos-light.svg" width="48" height="48" alt=""></picture><br><b>macOS</b></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/platform-linux-dark.svg"><img src="docs/icons/platform-linux-light.svg" width="48" height="48" alt=""></picture><br><b>Linux</b></td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/platform-web-dark.svg"><img src="docs/icons/platform-web-light.svg" width="48" height="48" alt=""></picture><br><b>Web</b></td>
  </tr>
</table>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/photo-library-dark.svg"><img src="docs/icons/photo-library-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Screenshots</h2>

<p align="center">
  <img src="docs/cards/01-taste.webp" alt="Starts with your taste" width="32%">
  <img src="docs/cards/02-mood.webp" alt="Made for your mood" width="32%">
  <img src="docs/cards/03-color.webp" alt="Color from every cover" width="32%">
<br>
  <img src="docs/cards/04-lyrics.webp" alt="Every word, in time" width="32%">
  <img src="docs/cards/05-radio.webp" alt="Radio from everywhere" width="32%">
  <img src="docs/cards/06-together.webp" alt="Same song, same second" width="32%">
</p>

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/star-dark.svg"><img src="docs/icons/star-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Features

| Feature | What it does |
|---|---|
| **Crossfade & Automix** | Songs melt into each other with no gaps — and when your queue runs out, Automix keeps the music coming |
| **Remix** | One tap makes any song slowed + reverb, nightcore, vaporwave, 8D, bass-boosted and more — or set your own speed, pitch and reverb |
| **Lossless addons** | Plug in addons like AerTune and stream true lossless FLAC — the full sound, nothing compressed away |
| **Bit-perfect USB DAC output** | Connect a USB DAC and the audio reaches it untouched, bit for bit, on Android 14 and newer |
| **15-band EQ & AutoEq** | Shape the sound with a 15-band equalizer, or let AutoEq tune it for your exact headphones — more than 8,000 models built in |
| **Word-by-word lyrics** | Lyrics that light up word by word as they are sung, from several sources — and they work offline |
| **Listen Together** | Share one room code, and everyone hears the same song at the same second, wherever they are |
| **Live radio** | More than 50,000 stations from every corner of the world, with your local ones first |
| **Podcasts & audiobooks** | Long listens that remember exactly where you stopped and pick up right there |
| **Song recognition** | Hear a song you love? One tap and BlueTokai names it |
| **Seven player layouts** | Full-screen artwork, vinyl, cassette, a glowing halo and more — seven looks, all in smooth Liquid Glass |
| **Your library, imported** | Bring your Spotify and YouTube playlists with you, scrobble to Last.fm and ListenBrainz, and connect your own Subsonic server |
| **Phone as TV remote** | Your phone becomes the remote for BlueTokai on your TV |

Everything else — offline downloads, local files, casting, Android Auto and more — is in the [full feature list](docs/features.md).

<p align="center">
  <img src="docs/wave-loop.webp" alt="" width="100%">
</p>

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/download-dark.svg"><img src="docs/icons/download-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Download & install

| Platform | Get it |
|---|---|
| **Android** | Universal & per-ABI APKs published automatically to GitHub Releases. Android 8.0+; `universal` runs on any phone. |
| **Android TV** | Dedicated TV APK (`BlueTokai-TV-*.apk`), sign in by scanning a code with your phone. [Guide](docs/install.md#android-tv) |
| **Windows · macOS · Linux** | Desktop builds (`BlueTokai-*-win/mac/linux`). |
| **Web** | Hosted at `/player/` on Vercel, with a companion Chrome/Firefox extension packaged alongside the site. |
| **iOS** (early build) | Through SideStore or AltStore, with your own Apple ID. [Steps](docs/install.md#iphone-and-ipad) |

Every release publishes SHA-256 checksums. The app checks for updates daily and lets you know when a new version is ready.

## Automated Publishing (GitHub + Vercel)

BlueTokai is pre-configured via `brand.config.json`, `vercel.json`, `scripts/build-vercel.mjs`, and `.github/workflows/release.yml`:

1. Push this repository to **GitHub**.
2. Import the repository in **Vercel** — `vercel.json` automatically builds the companion browser extension zips (`bluetokai-extension-chrome` & `firefox`), compiles the Vite web player at `/player/`, injects your live Vercel URL and GitHub repo (`VERCEL_PROJECT_PRODUCTION_URL` & `VERCEL_GIT_REPO_OWNER`/`SLUG`), prefetches GitHub releases into `site/releases.json`, and serves `site/`.
3. *(Optional)* Create a Vercel **Deploy Hook** URL and add it to GitHub **Settings → Secrets → Actions** as `VERCEL_DEPLOY_HOOK`. Whenever you push a new tag (e.g. `v1.2.0`) or bump `versionName` on `main`, `.github/workflows/release.yml` builds signed APKs (including `BlueTokai-v*-universal.apk`), publishes the GitHub Release, and automatically triggers Vercel to redeploy with the new APK download buttons and release notes.
4. *(Optional)* Add `BLUETOKAI_KEYSTORE_BASE64`, `BLUETOKAI_KEYSTORE_PASSWORD`, `BLUETOKAI_KEY_ALIAS`, and `BLUETOKAI_KEY_PASSWORD` in GitHub Secrets for persistent release signing across updates (defaults to debug signing if omitted), and set `BLUETOKAI_SITE_ORIGIN` in GitHub Repository Variables to your live Vercel URL (e.g. `https://your-site.vercel.app`) so Android app updates, Listen Together invites, and TV pairing links match your Vercel domain.

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/extension-dark.svg"><img src="docs/icons/extension-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Addons

BlueTokai is extensible: connect an addon to add audio sources, including lossless, on your terms. [How addons work](docs/audio-addons.md)

<a href="https://aertune.vercel.app" target="_blank" rel="noopener noreferrer"><b>AerTune</b></a> is the official addon — lossless audio for BlueTokai, free, with no account.

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/code-dark.svg"><img src="docs/icons/code-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Build it yourself

```
./gradlew :app:assembleRelease -PuniversalOnly=true -PskipTdlibCheck=true   # Universal APK (local)
./gradlew testDebugUnitTest                                                  # Android unit tests
node scripts/build-vercel.mjs                                                # Website + /player/ + extension zips
```

Requires JDK 21 and Android SDK platform 37.0 (plus Node 24+ / pnpm for web). Signing, CI and the project layout are covered in [docs/building.md](docs/building.md).

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/shield-dark.svg"><img src="docs/icons/shield-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Privacy

No ads, no account, no tracking of what you play.

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/groups-dark.svg"><img src="docs/icons/groups-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Community & Contributing

- **Report a bug** — open a GitHub issue with your device, app version and what happened.
- **Write code** — fork, branch, run `./gradlew testDebugUnitTest`, and open a pull request. Start with [docs/building.md](docs/building.md).
- **Translate** — BlueTokai ships in 36 languages; add yours via [docs/languages.md](docs/languages.md).

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/gavel-dark.svg"><img src="docs/icons/gavel-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> Disclaimer & Legal Notice

BlueTokai is GPLv3 open-source software. It is not a Google or YouTube product, and it is not endorsed by or affiliated with Google LLC, YouTube or YouTube Music.

- **Everything streams from its source.** BlueTokai keeps no music library of its own — nothing is hosted or stored by the project. Tracks play directly from their original sources, or from files you keep on your own device.
- **Your account, your responsibility.** Using third-party services through BlueTokai must follow those services' terms and the copyright law where you live.
- **Features can change.** Third-party platforms change over time, and no feature that depends on one is guaranteed to work forever.
- **Free as in freedom.** BlueTokai is GPLv3 software: anyone may study, modify and share it, as long as shared copies stay under the same license and come with their source.

## <picture><source media="(prefers-color-scheme: dark)" srcset="docs/icons/license-dark.svg"><img src="docs/icons/license-light.svg" width="38" height="38" align="absmiddle" alt=""></picture> License

BlueTokai is licensed under the **GNU General Public License v3.0 (GPLv3)**. See the [LICENSE](LICENSE) file for details.

<p align="center">
  <img src="docs/wave-loop.webp" alt="" width="100%">
</p>
