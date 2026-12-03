// Live price catalog source.
//
// There is NO provider API that returns Netflix/Spotify/etc. official prices, so
// "live" means: the app fetches a JSON file we host. The website build writes it from the
// bundled catalog (apps/web/scripts/price-pages.ts in the SubSense repo) and serves it with CORS,
// so a price change ships with a site deploy, without an app store release.
// Unreachable or malformed → the app keeps the bundled prices.
export const PRICE_CATALOG_URL = 'https://subsense.kutluhangil.dev/price-catalog.json';

// How long a fetched catalog is considered fresh before refetching.
export const CATALOG_TTL_MS = 12 * 60 * 60 * 1000; // 12h
