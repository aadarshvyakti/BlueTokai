import type { BrowserWindow, WebContents } from 'electron';
import type { HttpResponse, YtFetchParams } from '@opentune/shared/bridge';
import { fetchWithDeadline, fromBase64, MB, serialise } from '../../../extension/lib/http.ts';
import {
  activeIdentity,
  authState,
  configureYtAuth,
  invalidateAccounts,
  signedFetch,
  SignedOutError,
  type Prefs,
} from '../../../extension/lib/ytAuthCore.ts';
import { ALLOWED, isAllowedSigned, isStatsPing } from '../../../extension/lib/ytUrls.ts';
import { JsonStore } from './store.ts';
import type { Vault } from './vault.ts';

/**
 * YouTube Music in the desktop app. Signed in, requests go as the session the phone handed
 * over (pairing.ts), held in the vault and sent from here only: the page gets responses, never
 * the cookie or the signature. Reading the account list and signing each request are the
 * extension's own code (extension/lib/ytAuthCore.ts); this file says where the session is.
 */

const MUSIC_ORIGIN = 'https://music.youtube.com';
const SESSION_KEY = 'yt.session';
/** In the order Google's clients prefer them (the first present is SAPISIDHASH's). */
const SIGNING_COOKIES = ['SAPISID', '__Secure-3PAPISID', '__Secure-1PAPISID'];
/** The in-app Google sign-in: the same page YouTube Music's own apps open, landing on music.youtube.com. */
const SIGN_IN_URL =
  'https://accounts.google.com/ServiceLogin?ltmpl=music&service=youtube&passive=true&continue=' +
  'https%3A%2F%2Fwww.youtube.com%2Fsignin%3Faction_handle_signin%3Dtrue%26next%3Dhttps%253A%252F%252Fmusic.youtube.com%252F';
/** Identity is ours to set; the page's copies of these are dropped. */
const IDENTITY_HEADERS = ['authorization', 'cookie', 'x-goog-authuser', 'x-goog-pageid', 'x-origin', 'origin', 'referer'];
const MAX_RESPONSE = 16 * MB;
const TIMEOUT_MS = 25_000;

/** `name=value; …` → name → value. Later repeats win, as a browser's jar would hold them. */
export function parseCookie(cookie: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const part of cookie.split(';')) {
    const at = part.indexOf('=');
    if (at <= 0) continue;
    const name = part.slice(0, at).trim();
    const value = part.slice(at + 1).trim();
    if (name && value) map.set(name, value);
  }
  return map;
}

export class YouTubeSession {
  private readonly prefs: JsonStore<{ prefs: Partial<Prefs> | null }>;
  private cache: unknown = null;
  private readonly vault: Vault;

  constructor(vault: Vault, prefsFile: string) {
    this.vault = vault;
    this.prefs = new JsonStore(prefsFile, { prefs: null });
    configureYtAuth({
      signingCookies: async () => {
        const all = parseCookie(this.cookie() ?? '');
        const found = new Map<string, string>();
        for (const name of SIGNING_COOKIES) {
          const value = all.get(name);
          if (value) found.set(name, value);
        }
        return found;
      },
      send: async (url, init, origin) => {
        const cookie = this.cookie();
        if (!cookie) throw new SignedOutError('Not signed in to YouTube Music.');
        const headers = new Headers(init.headers);
        headers.set('Cookie', cookie);
        headers.set('Origin', origin);
        headers.set('Referer', `${origin}/`);
        return fetchWithDeadline(url, { ...init, headers });
      },
      loadPrefs: async () => this.prefs.get().prefs,
      savePrefs: async (prefs) => {
        this.prefs.set({ prefs });
      },
      loadCache: async () => this.cache,
      saveCache: async (value) => {
        this.cache = value;
      },
      clearCache: async () => {
        this.cache = null;
      },
      cookiesNotSent: "YouTube didn't accept the session from your phone. Sign in with your phone again",
    });
  }

  private cookie(): string | null {
    return this.vault.get(SESSION_KEY);
  }

  get hasSession(): boolean {
    return !!this.cookie();
  }

  /** Keeps a session the phone handed over, or the sign-in window took, in place of any before it. */
  signIn(cookie: string): void {
    void this.vault.set(SESSION_KEY, cookie);
    this.prefs.set({ prefs: { connected: true, selectedChannelId: null } });
    invalidateAccounts();
  }

  private signInWindow: BrowserWindow | null = null;

  /**
   * Opens Google's own sign-in page in a window of its own, on a throwaway session nothing else
   * shares — the same flow the Android app uses. Once the user lands on music.youtube.com signed
   * in, the YouTube session cookies are read from that window and kept, sealed, in the vault; the
   * window closes and its storage is cleared. `announce` lets the UI refresh when it's done.
   */
  signInWithGoogle(parent: BrowserWindow | null, announce: () => void): void {
    if (this.signInWindow && !this.signInWindow.isDestroyed()) {
      this.signInWindow.focus();
      return;
    }
    // electron is loaded here, not at module top, so the unit tests (which import this file for
    // parseCookie, outside Electron) don't trip over it.
    void import('electron').then(({ BrowserWindow, session: sessions }) => {
    const ses = sessions.fromPartition(`yt-sign-in-${Date.now()}`, { cache: false });
    ses.setPermissionRequestHandler((_c, _p, callback) => callback(false));
    ses.setPermissionCheckHandler(() => false);
    ses.on('will-download', (event) => event.preventDefault());
    const win = new BrowserWindow({
      width: 480,
      height: 720,
      title: 'Sign in to YouTube Music',
      autoHideMenuBar: true,
      ...(parent && { parent }),
      webPreferences: { session: ses, sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false },
    });
    this.signInWindow = win;

    // Only Google's and YouTube's own pages, so a stray link can't wander off in the window.
    const allowed = (url: string) => {
      try {
        const { protocol, hostname } = new URL(url);
        return protocol === 'https:' && /(^|\.)(google\.com|youtube\.com|googleusercontent\.com|gstatic\.com)$/.test(hostname);
      } catch {
        return false;
      }
    };
    const guard = (target: WebContents) => {
      target.on('will-navigate', (event, url) => {
        if (!allowed(url)) event.preventDefault();
      });
      target.setWindowOpenHandler(({ url }) =>
        allowed(url)
          ? { action: 'allow', overrideBrowserWindowOptions: { parent: win, autoHideMenuBar: true, webPreferences: { session: ses, sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false } } }
          : { action: 'deny' },
      );
      target.on('did-create-window', (child) => guard(child.webContents));
    };
    guard(win.webContents);

    // The full YouTube cookie jar, youtube.com winning on a name clash with google.com.
    const collect = async (): Promise<Map<string, string>> => {
      const map = new Map<string, string>();
      for (const c of await ses.cookies.get({})) {
        const domain = (c.domain ?? '').replace(/^\./, '');
        if ((domain.endsWith('youtube.com') || domain.endsWith('google.com')) && c.name && c.value) {
          if (!map.has(c.name) || domain.endsWith('youtube.com')) map.set(c.name, c.value);
        }
      }
      return map;
    };

    let taken = false;
    const finalise = async () => {
      if (taken) return;
      const jar = await collect();
      // Both a signing cookie and a session id must be there, or the session can't be signed.
      if (!SIGNING_COOKIES.some((n) => jar.has(n)) || !(jar.has('SID') || jar.has('__Secure-3PSID'))) return;
      taken = true;
      this.signIn([...jar].map(([name, value]) => `${name}=${value}`).join('; '));
      if (!win.isDestroyed()) win.close();
      announce();
    };

    // Try once the window reaches YouTube signed in (the continue= lands on music.youtube.com).
    const onNavigate = (_event: unknown, url: string) => {
      if (url.startsWith('https://music.youtube.com') || url.startsWith('https://www.youtube.com')) void finalise();
    };
    win.webContents.on('did-navigate', onNavigate);
    win.webContents.on('did-navigate-in-page', onNavigate);
    win.on('closed', () => {
      if (this.signInWindow === win) this.signInWindow = null;
      void ses.clearStorageData().catch(() => undefined);
      void ses.clearCache().catch(() => undefined);
    });
    void win.loadURL(SIGN_IN_URL);
    });
  }

  /** Forgets the session on this computer (the account itself stays signed in on the phone). */
  signOut(): void {
    void this.vault.set(SESSION_KEY, null);
    this.prefs.set({ prefs: null });
    invalidateAccounts();
  }

  authState = authState;

  /** yt.fetch: as in extension/lib/ytFetch.ts, with the headers set here rather than by a browser rule. */
  async fetch(request: YtFetchParams): Promise<HttpResponse> {
    const body = request.body === undefined ? undefined : request.bodyEncoding === 'base64' ? Buffer.from(fromBase64(request.body)) : request.body;
    const headers: Record<string, string> = {};
    for (const [key, value] of Object.entries(request.headers ?? {})) {
      if (!IDENTITY_HEADERS.includes(key.toLowerCase())) headers[key] = value;
    }
    if (request.auth) {
      const stats = isStatsPing(request.url, request.method);
      if (!isAllowedSigned(request.url, request.method)) throw forbidden(request.url);
      const identity = await activeIdentity();
      if (!identity) throw new SignedOutError('Not signed in to YouTube Music.');
      const response = await signedFetch(
        request.url,
        { method: request.method ?? 'GET', headers, body, redirect: stats ? 'manual' : 'error', timeoutMs: TIMEOUT_MS },
        identity,
        stats ? MUSIC_ORIGIN : undefined,
      );
      return serialise(response, MAX_RESPONSE, request.url);
    }
    if (!ALLOWED.some((pattern) => pattern.test(request.url))) throw forbidden(request.url);
    // BotGuard has to come from YouTube's origin, as the extension's session rule sends it.
    const response = await fetchWithDeadline(request.url, {
      method: request.method ?? 'GET',
      headers: { ...headers, Origin: 'https://www.youtube.com', Referer: 'https://www.youtube.com/' },
      body,
      redirect: 'error',
      timeoutMs: TIMEOUT_MS,
    });
    return serialise(response, MAX_RESPONSE);
  }
}

function forbidden(url: string): Error {
  const { origin, pathname } = new URL(url);
  return Object.assign(new Error(`yt.fetch doesn't serve ${origin}${pathname}`), { code: 'forbidden' });
}
