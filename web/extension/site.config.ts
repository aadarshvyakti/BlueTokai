import { PRODUCTION_ORIGIN } from './lib/site';

export { matchPatternsFor, PRODUCTION_ORIGIN, PRODUCTION_PATH } from './lib/site';

/** Only the BlueTokai player path on the site origin may use the session bridge. */
export const SITE_ORIGINS = [PRODUCTION_ORIGIN, ...(process.env.OPENTUNE_STORE_BUILD === '1' ? [] : ['http://localhost:5173'])];
