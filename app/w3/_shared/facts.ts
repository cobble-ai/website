// Facts for /w3: the live page's own, minus the yearly price. The App Store
// says $119.99 a year and the site says $149.99, so no W3 page shows either.
import { FAQ as LIVE_FAQ, FOUNDERS as LIVE_FOUNDERS, PLANS as LIVE_PLANS, PRICES, usd } from "../../v/_shared/facts";

export { CTA, DOWNLOADS, FOOTER_LINKS, LINKS, PRICES, PRICING_SMALL, PRO_OFFER, REQUIRES } from "../../v/_shared/facts";

export const PLANS = {
  free: LIVE_PLANS.free,
  pro: { ...LIVE_PLANS.pro, note: "a month" },
} as const;

export const FAQ = LIVE_FAQ.map((f) =>
  f.q === "Is it free?"
    ? { q: f.q, a: `It is free to download. The Free plan gives you ${PRICES.freeAiVideos} AI videos a month and unlimited editing by hand. Pro is ${usd(PRICES.proMonthly)} a month.` }
    : { q: f.q as string, a: f.a as string },
);

// The live copy says "We're 15." Peter's own reel says he's 16, so the W3 pages
// leave the age out until he says which it is.
export const FOUNDERS = { ...LIVE_FOUNDERS, paragraphs: LIVE_FOUNDERS.paragraphs.map((t) => t.replace(/^We['’]re 15\.\s*/, "")) };
