const siteOrigin = typeof BUILD_SITE_ORIGIN === 'string' ? BUILD_SITE_ORIGIN.trim().replace(/\/+$/, '') : '';

/** Build-time configuration, from Vite's `VITE_*` environment variables. */
export const config = {
  /** Pinned in development by the manifest `key` (web/extension/wxt.config.ts). */
  chromiumExtensionId: import.meta.env.VITE_EXTENSION_ID_CHROMIUM || DEV_EXTENSION_ID,
  /** The extension packages (web/extension: `pnpm package` copies them into public/downloads). */
  extensionChromeUrl: import.meta.env.VITE_EXTENSION_CHROME_URL || `${import.meta.env.BASE_URL}downloads/bluetokai-extension-chrome.zip`,
  extensionFirefoxUrl: import.meta.env.VITE_EXTENSION_FIREFOX_URL || `${import.meta.env.BASE_URL}downloads/bluetokai-extension-firefox.zip`,
  /** The version the zips above hold, for the "update available" notice. */
  extensionManifestUrl: import.meta.env.VITE_EXTENSION_MANIFEST_URL || `${import.meta.env.BASE_URL}downloads/extension.json`,
  /** The APK the website serves itself (scripts/build-vercel.mjs copies it into site/download/). */
  androidAppUrl: import.meta.env.VITE_ANDROID_APP_URL || (siteOrigin ? `${siteOrigin}/download/BlueTokai.apk` : '../download/BlueTokai.apk'),
  /**
   * The canonical public origin (brand.config `siteOrigin`), for links that are shared with
   * other people and must point at the live site — never `window.location.origin`, which in the
   * desktop app and the Android WebView isn't an `http(s)` origin and would otherwise be guessed.
   */
  siteOrigin: siteOrigin || 'https://aadarshvyakti.vercel.app',
} as const;
