import type { Cycle } from '../types';

export interface Plan {
  name: string;
  usd: number; // price per `cycle` in USD (canonical)
  cycle?: Cycle; // default Monthly
  blurb?: string;
  /** Real local prices per ISO currency (same cycle). Missing → FX-converted from usd. */
  regional?: Partial<Record<string, number>>;
}

/**
 * Curated list prices per service, ordered cheapest→priciest, checked against each service's own
 * price page or store listing on 31 Dec 2026. `regional` holds local list prices; other currencies
 * fall back to FX conversion of `usd`.
 * Could not be confirmed in that pass: YouTube Premium GBP; Audible EUR/GBP Premium Plus; Paramount+
 * EUR; Slack, Figma, Notion and Grammarly EUR/GBP; EA Play EUR/GBP; GeForce Now monthly; Duolingo
 * EUR/GBP/TRY; Masterclass TRY; Gemini INR.
 */
export const PRICING: Record<string, Plan[]> = {
  Netflix: [
    { name: 'Standard with ads', usd: 8.99, blurb: '1080p · 2 devices', regional: { EUR: 6.99, GBP: 7.99, TRY: 259.99, INR: 149, BRL: 25.9, CAD: 7.99, AUD: 9.99 } },
    { name: 'Standard', usd: 19.99, blurb: '1080p · 2 devices · downloads', regional: { EUR: 15.99, GBP: 13.99, TRY: 389.99, INR: 499, BRL: 51.9, CAD: 18.99, AUD: 20.99 } },
    { name: 'Premium', usd: 26.99, blurb: '4K Ultra HD · 4 devices', regional: { EUR: 21.99, GBP: 20.99, TRY: 499.99, INR: 649, BRL: 71.9, CAD: 23.99, AUD: 28.99 } },
  ],
  Spotify: [
    { name: 'Student', usd: 6.99, blurb: 'Discounted, ad-free', regional: { EUR: 6.99, GBP: 5.99, TRY: 60, INR: 69, BRL: 12.9 } },
    { name: 'Individual', usd: 12.99, blurb: '1 account', regional: { EUR: 12.99, GBP: 12.99, TRY: 115, INR: 139, BRL: 23.9 } },
    { name: 'Duo', usd: 18.99, blurb: '2 accounts', regional: { EUR: 17.99, GBP: 17.99, TRY: 159, BRL: 31.9 } },
    { name: 'Family', usd: 21.99, blurb: 'Up to 6 accounts', regional: { EUR: 21.99, GBP: 21.99, TRY: 199, BRL: 40.9 } },
  ],
  'YouTube Premium': [
    { name: 'Student', usd: 8.99, regional: { EUR: 8.99, GBP: 6.99, TRY: 79.99, INR: 89, BRL: 16.9 } },
    { name: 'Individual', usd: 15.99, regional: { EUR: 14.99, GBP: 12.99, TRY: 119.99, INR: 149, BRL: 26.9 } },
    { name: 'Family', usd: 26.99, blurb: 'Up to 5 members', regional: { EUR: 27.99, GBP: 19.99, TRY: 239.99, INR: 299, BRL: 53.9 } },
  ],
  'Disney+': [
    { name: 'Standard with Ads', usd: 12.49, regional: { EUR: 6.99, GBP: 6.99, TRY: 249.9 } },
    { name: 'Premium', usd: 21.49, blurb: '4K · no ads', regional: { EUR: 15.99, GBP: 15.99, TRY: 449.9 } },
  ],
  'HBO Max': [
    { name: 'With Ads', usd: 10.99, regional: { TRY: 199.9, EUR: 5.99 } },
    { name: 'Ad-Free', usd: 18.49, regional: { EUR: 11.99, TRY: 259.9 } },
    { name: 'Ultimate', usd: 22.99, blurb: '4K Ultra HD', regional: { EUR: 16.99, TRY: 349.9 } },
  ],
  Hulu: [
    { name: 'With Ads', usd: 12.49 },
    { name: 'No Ads', usd: 21.49 },
  ],
  Crunchyroll: [
    { name: 'Fan', usd: 9.99, regional: { TRY: 69.9, EUR: 6.99, GBP: 5.99 } },
    { name: 'Mega Fan', usd: 13.99, regional: { TRY: 89.9, EUR: 11.99, GBP: 6.99 } },
  ],
  'Paramount+': [
    { name: 'Essential', usd: 8.99, regional: { EUR: 5.99 } },
    { name: 'Premium', usd: 13.99, regional: { EUR: 9.99 } },
  ],
  'Apple TV+': [{ name: 'Monthly', usd: 14.99, regional: { EUR: 9.99, GBP: 9.99, TRY: 49.99 } }],
  Audible: [
    { name: 'Standard', usd: 8.99, regional: { EUR: 6.99, GBP: 5.99, TRY: 219 } },
    { name: 'Premium Plus', usd: 14.95, regional: { EUR: 9.95, GBP: 7.99, TRY: 329 } },
  ],
  'Apple Music': [
    { name: 'Student', usd: 6.99, regional: { EUR: 6.99, GBP: 5.99, TRY: 49.99, INR: 69, BRL: 12.9 } },
    { name: 'Individual', usd: 11.99, regional: { EUR: 11.99, GBP: 11.99, TRY: 89.99, INR: 139, BRL: 23.9 } },
    { name: 'Family', usd: 19.99, blurb: 'Up to 6', regional: { EUR: 19.99, GBP: 19.99, TRY: 149.99, INR: 229, BRL: 40.9 } },
  ],
  Tidal: [
    { name: 'Student', usd: 6.99, regional: { EUR: 6.99, GBP: 5.99 } },
    { name: 'Individual', usd: 11.99, regional: { EUR: 12.99, GBP: 12.99 } },
    { name: 'Family', usd: 19.99, blurb: 'Up to 6', regional: { EUR: 21.99, GBP: 21.99 } },
  ],
  Deezer: [
    { name: 'Premium', usd: 11.99, regional: { EUR: 11.99, GBP: 11.99, TRY: 59.99 } },
    { name: 'Duo', usd: 15.99, blurb: '2 accounts', regional: { EUR: 15.99, GBP: 15.99, TRY: 79.99 } },
    { name: 'Family', usd: 19.99, blurb: 'Up to 6 accounts', regional: { EUR: 19.99, GBP: 19.99, TRY: 99.99 } },
  ],
  SoundCloud: [
    { name: 'Go', usd: 4.99, regional: { TRY: 17.99 } },
    { name: 'Go+', usd: 11.99, regional: { TRY: 38.99 } },
  ],
  'ChatGPT Plus': [
    { name: 'Go', usd: 8, regional: { EUR: 7.99, GBP: 6.99, INR: 399, BRL: 39.9, TRY: 249.99 } },
    { name: 'Plus', usd: 20, blurb: 'More limits', regional: { EUR: 22.99, GBP: 19.99, INR: 1999, BRL: 99.9, TRY: 999.99 } },
    { name: 'Pro 100', usd: 100, regional: { EUR: 102.99, GBP: 88.9, TRY: 5299.99 } },
    { name: 'Pro', usd: 200, blurb: 'Highest limits', regional: { EUR: 229, GBP: 200, TRY: 9999.99 } },
  ],
  Claude: [
    { name: 'Pro', usd: 20, blurb: 'More usage, projects', regional: { EUR: 22, GBP: 20, TRY: 999.99 } },
    { name: 'Max', usd: 100, blurb: '5× Pro usage', regional: { EUR: 149.99, GBP: 119.99, TRY: 6999.99 } },
    { name: 'Ultra', usd: 200, blurb: '10× Pro usage', regional: { TRY: 12999.99 } },
  ],
  Gemini: [{ name: 'AI Pro', usd: 19.99, regional: { EUR: 21.99, GBP: 18.99, INR: 1950, TRY: 999.99 } }],
  Perplexity: [{ name: 'Pro', usd: 20, regional: { TRY: 999.99, EUR: 22, GBP: 20 } }],
  Midjourney: [
    { name: 'Basic', usd: 10 },
    { name: 'Standard', usd: 30 },
    { name: 'Pro', usd: 60 },
  ],
  'GitHub Copilot': [
    { name: 'Pro', usd: 10, blurb: 'For individuals' },
    { name: 'Pro+', usd: 39, blurb: 'Premium models' },
    { name: 'Max', usd: 100, blurb: 'Highest limits' },
  ],
  Figma: [
    { name: 'Professional', usd: 16, blurb: 'Per editor · billed yearly', regional: { EUR: 15, GBP: 12 } },
    { name: 'Organization', usd: 55, blurb: 'Billed yearly' },
  ],
  Canva: [
    { name: 'Pro', usd: 18, blurb: '1 person', regional: { EUR: 12, GBP: 13, TRY: 239.99 } },
    { name: 'Business', usd: 25, blurb: 'Per person', regional: { EUR: 17, GBP: 18, TRY: 339.99 } },
  ],
  Notion: [
    { name: 'Plus', usd: 10, blurb: 'Billed yearly', regional: { EUR: 9.5 } },
    { name: 'Business', usd: 20, blurb: 'Billed yearly' },
  ],
  Slack: [
    { name: 'Pro', usd: 8.75, regional: { EUR: 7.25, GBP: 6.25 } },
    { name: 'Business+', usd: 18 },
  ],
  Zoom: [
    { name: 'Pro', usd: 16.99, regional: { TRY: 779, EUR: 18.99, GBP: 16.49 } },
    { name: 'Business', usd: 18.32, blurb: 'Billed yearly' },
  ],
  Dropbox: [
    { name: 'Plus', usd: 11.99, blurb: '2 TB' },
    { name: 'Professional', usd: 19.99, blurb: '3 TB' },
  ],
  Trello: [
    { name: 'Standard', usd: 6 },
    { name: 'Premium', usd: 12.5 },
  ],
  'Microsoft 365': [
    { name: 'Personal', usd: 9.99, regional: { EUR: 10, GBP: 8.49, TRY: 329.99 } },
    { name: 'Family', usd: 12.99, regional: { EUR: 13, GBP: 10.49, TRY: 409.99 } },
  ],
  Grammarly: [{ name: 'Pro', usd: 12, blurb: 'Billed yearly', regional: { EUR: 11 } }],
  'Xbox Game Pass': [
    { name: 'Essential', usd: 9.99, regional: { EUR: 8.99, GBP: 6.99, TRY: 269 } },
    { name: 'PC Game Pass', usd: 13.99, regional: { EUR: 12.99, GBP: 10.99, TRY: 419 } },
    { name: 'Premium', usd: 14.99, regional: { EUR: 12.99, GBP: 10.99, TRY: 409 } },
    { name: 'Ultimate', usd: 22.99, blurb: 'Console + PC + cloud', regional: { EUR: 20.99, GBP: 16.99, TRY: 529 } },
  ],
  'PlayStation Plus': [
    { name: 'Essential', usd: 10.99, regional: { EUR: 9.99, GBP: 7.99, TRY: 400 } },
    { name: 'Extra', usd: 16.99, regional: { EUR: 15.99, GBP: 11.99, TRY: 600 } },
    { name: 'Premium', usd: 19.99, regional: { EUR: 18.99, GBP: 14.99, TRY: 710 } },
  ],
  'Nintendo Switch Online': [
    { name: 'Individual', usd: 19.99, cycle: 'Yearly' },
    { name: 'Family', usd: 34.99, cycle: 'Yearly' },
    { name: 'Expansion Pack', usd: 49.99, cycle: 'Yearly' },
  ],
  'Discord Nitro': [
    { name: 'Nitro Basic', usd: 2.99 },
    { name: 'Nitro', usd: 9.99, regional: { EUR: 9.99, GBP: 8.99 } },
  ],
  Twitch: [{ name: 'Turbo', usd: 11.99 }],
  'EA Play': [
    { name: 'Standard', usd: 5.99, regional: { EUR: 3.99, GBP: 3.99 } },
    { name: 'Pro', usd: 16.99 },
  ],
  'GeForce Now': [
    { name: 'Performance', usd: 9.99, regional: { EUR: 9.99, GBP: 8.99 } },
    { name: 'Ultimate', usd: 19.99, regional: { EUR: 19.99 } },
  ],
  Duolingo: [
    { name: 'Super', usd: 12.99, regional: { EUR: 6.99, GBP: 5.99, TRY: 169.9 } },
    { name: 'Family', usd: 119.99, cycle: 'Yearly', blurb: 'Up to 6 members', regional: { TRY: 1439.99 } },
  ],
  Masterclass: [
    { name: 'Individual', usd: 120, cycle: 'Yearly', regional: { TRY: 2999.99 } },
    { name: 'Duo', usd: 180, cycle: 'Yearly', regional: { TRY: 3999.99 } },
  ],
  'Amazon Prime': [
    { name: 'Monthly', usd: 14.99, regional: { EUR: 8.99, GBP: 8.99, TRY: 99.9, INR: 299, BRL: 19.9 } },
    { name: 'Annual', usd: 139, cycle: 'Yearly', blurb: 'Best value', regional: { EUR: 89.9, GBP: 95.0, TRY: 1198.8, INR: 1499, BRL: 166.8 } },
  ],
};
