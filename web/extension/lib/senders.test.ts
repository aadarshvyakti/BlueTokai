import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isOwnPage, isPlayerSender, senderOrigin } from './senders.ts';
import { isPlayerUrl, matchPatternsFor, PRODUCTION_ORIGIN, PRODUCTION_PATH } from './site.ts';

const SITES = [PRODUCTION_ORIGIN, 'http://localhost:5173'];
const BASE = 'chrome-extension://abcdefghijklmnopabcdefghijklmnop/';
const OWN = 'chrome-extension://abcdefghijklmnopabcdefghijklmnop';
const ID = 'abcdefghijklmnopabcdefghijklmnop';
const PLAYER_BASE = `${PRODUCTION_ORIGIN}${PRODUCTION_PATH}`;

describe('site', () => {
  it('writes manifest patterns for the player path and local development', () => {
    assert.deepEqual(matchPatternsFor(SITES), [`${PLAYER_BASE}*`, 'http://localhost/*']);
  });

  it('accepts only the player path on the site origin', () => {
    assert.equal(isPlayerUrl(`${PLAYER_BASE}#/home`, SITES), true);
    assert.equal(isPlayerUrl(`${PRODUCTION_ORIGIN}/`, SITES), false);
    assert.equal(isPlayerUrl(`${PRODUCTION_ORIGIN}/OtherProject/player/`, SITES), false);
    assert.equal(isPlayerUrl(`${PRODUCTION_ORIGIN}/Opentune/player/`, SITES), false);
    // A dot segment is resolved before the path is compared.
    assert.equal(isPlayerUrl(`${PLAYER_BASE}../../evil/`, SITES), false);
    assert.equal(isPlayerUrl(`${PLAYER_BASE}%2e%2e/%2e%2e/evil/`, SITES), false);
  });

  it('matches the development origin by port', () => {
    assert.equal(isPlayerUrl('http://localhost:5173/', SITES), true);
    assert.equal(isPlayerUrl('http://localhost:8080/', SITES), false);
    assert.equal(isPlayerUrl('https://localhost:5173/', SITES), false);
  });

  it('refuses look-alike hosts, credentials and odd schemes', () => {
    assert.equal(isPlayerUrl(`https://${new URL(PRODUCTION_ORIGIN).hostname}.example.com${PRODUCTION_PATH}`, SITES), false);
    assert.equal(isPlayerUrl(`https://someone@${new URL(PRODUCTION_ORIGIN).hostname}${PRODUCTION_PATH}`, SITES), false);
    assert.equal(isPlayerUrl(`blob:${PLAYER_BASE}x`, SITES), false);
    assert.equal(isPlayerUrl('about:srcdoc', SITES), false);
    assert.equal(isPlayerUrl('not a url', SITES), false);
    assert.equal(isPlayerUrl(undefined, SITES), false);
  });
});

describe('senders', () => {
  it('lets the player page in, with or without a reported origin', () => {
    const url = PLAYER_BASE;
    assert.equal(isPlayerSender({ url, origin: PRODUCTION_ORIGIN }, SITES), true);
    assert.equal(isPlayerSender({ url }, SITES), true); // Firefox's relay: no origin
  });

  it('lets in every page of the live player, hash routes and deep paths included', () => {
    const origin = PRODUCTION_ORIGIN;
    for (const url of [
      PLAYER_BASE,
      `${PLAYER_BASE}#/artist/UCabcdefghijklmnopqrstuv`,
      `${PLAYER_BASE}#/library/playlists`,
      `${PLAYER_BASE}home`,
      `${PLAYER_BASE}artist/UCabcdefghijklmnopqrstuv?tab=songs`,
      `${PLAYER_BASE}library/playlists#top`,
    ]) {
      assert.equal(isPlayerSender({ url, origin }, SITES), true, url);
      assert.equal(isPlayerSender({ url }, SITES), true, url);
    }
  });

  it('refuses a frame whose origin differs from its URL', () => {
    assert.equal(isPlayerSender({ url: 'about:srcdoc', origin: PRODUCTION_ORIGIN }, SITES), false);
    assert.equal(isPlayerSender({ url: PLAYER_BASE, origin: 'null' }, SITES), false);
    assert.equal(isPlayerSender({ url: PLAYER_BASE, origin: 'https://example.com' }, SITES), false);
  });

  it('knows its own pages by id and origin', () => {
    assert.equal(isOwnPage({ id: ID, url: `${OWN}/popup.html`, origin: OWN }, BASE, ID), true);
    assert.equal(isOwnPage({ id: ID, url: `${OWN}/popup.html` }, BASE, ID), true);
    assert.equal(isOwnPage({ id: 'other', url: `${OWN}/popup.html` }, BASE, ID), false);
    assert.equal(isOwnPage({ id: ID, url: 'chrome-extension://otherextensionidotherextension/popup.html' }, BASE, ID), false);
    assert.equal(isOwnPage({ id: ID, url: `${OWN}.evil/popup.html` }, BASE, ID), false);
    // The relay content script shares the id but sits on the player's page.
    assert.equal(isOwnPage({ id: ID, url: PLAYER_BASE }, BASE, ID), false);
    assert.equal(isOwnPage({ id: ID, url: `${OWN}/popup.html`, origin: PRODUCTION_ORIGIN }, BASE, ID), false);
  });

  it('reports an origin for the refusal message', () => {
    assert.equal(senderOrigin({ url: 'https://example.com/a' }), 'https://example.com');
    assert.equal(senderOrigin({ origin: 'https://example.org', url: 'https://example.com/a' }), 'https://example.org');
    assert.equal(senderOrigin({}), null);
  });
});
