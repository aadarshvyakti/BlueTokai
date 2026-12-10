# Putting the extension on the Chrome Web Store

Once it's on the store, Chrome users install the extension with one click ("Add
to Chrome"), the same ease as the Firefox `.xpi`. This is the only one-click
path for Chrome — a website can't install an extension itself.

> **Review risk, up front.** The Chrome Web Store's policies are strict about
> extensions that work with YouTube. Yours reads the YouTube session (the
> `cookies` permission) to play music in a separate player — a reviewer may
> reject it or ask questions, and a rejection (or a later takedown) can put the
> developer account at risk. Firefox is more lenient, which is why the `.xpi`
> route is set up too. Decide if you want to take this on.

## 1. The package

The **Extension sign** workflow now also builds the store package and attaches it
to the **extension** release as `bluetokai-chrome-web-store (<version>).zip`. The
store build turns Discord presence off and drops the developer `key` (the store
assigns the id), so it's exactly what the store expects.

To build it locally instead:

```powershell
$env:OPENTUNE_STORE_BUILD = "1"; pnpm --filter @opentune/extension exec wxt zip
```

The zip lands in `web/extension/.output/` as `*-chrome.zip`.

## 2. A developer account

Go to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole),
sign in, and pay the **one-time $5** registration fee. (I can't do this step —
it needs your Google account and the payment.)

## 3. A privacy policy — required

The store **requires** a privacy policy URL for an extension that uses `cookies`
and host permissions, and a clear data-use disclosure. The site's `/privacy`
page was removed when the site became one page, so there's nothing to link yet.
Before you submit, the site needs a privacy page again (even a short one). Tell
me and I'll add a `/privacy` page that says, plainly: the extension reads the
YouTube session only to play your music, nothing leaves your browser, and no
data is collected or sold. Then its URL goes in the listing.

## 4. The listing (ready to paste)

- **Name:** BlueTokai
- **Summary** (≤132 chars): Play the whole YouTube Music catalogue in the
  BlueTokai web player — synced lyrics, no ads, no account needed.
- **Category:** Entertainment
- **Language:** English
- **Single purpose** (the store asks for one): Connect the BlueTokai web player
  to YouTube Music so it can search and play music, with synced lyrics.
- **Description:**

  > BlueTokai is a free music player for the whole YouTube Music catalogue —
  > synced, word-by-word lyrics, no ads, and no account needed to start.
  >
  > This extension is the bridge the web player needs: the browser won't let a
  > web page reach YouTube Music on its own, so the extension makes those
  > requests for the player. Install it once, open the player, and press play.
  >
  > Open the player at https://aadarshvyakti.vercel.app/player/
  >
  > It only works with the BlueTokai player — it does nothing on any other site,
  > and your YouTube session never leaves your browser.

## 5. Permission justifications (the store asks for each)

- **cookies** — Reads the signed-in YouTube session so the player can show your
  library and play what you're entitled to. The cookies stay in the browser and
  are never sent anywhere but YouTube.
- **declarativeNetRequest** — Sets the request headers YouTube needs on the
  player's own calls; it blocks nothing and reads no page content.
- **storage** — Keeps the player's connection settings.
- **Host access to youtube.com / googlevideo.com** — Where the music and the
  library come from.
- **Host access to spotify.com** — Optional: lets you bring a Spotify library in;
  used only if you connect Spotify.
- **Optional access to other sites (requested only when used)** — Lyrics come
  from providers you choose; the extension asks for each site's access at the
  moment you turn that source on, never up front.

## 6. Screenshots and icons

- **Icon:** 128×128 — already in the build.
- **Screenshots:** 1–5 at 1280×800 (or 640×400). Take them of the web player
  with a song playing and the lyrics showing. The store won't publish without at
  least one.

## 7. Upload

In the dashboard: **New item → upload the store zip → fill the listing with the
text above → add the privacy policy URL and screenshots → submit for review.**
Review usually takes a few days.
