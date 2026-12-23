// Facts for the home page, from the shared list. The yearly price is left out: the App Store says
// $119.99 and this site's constants say $149.99. So is the founders' age: the text says 15, the reel says 16.
import { FAQ as ALL_FAQ, FOUNDERS as ALL_FOUNDERS, PLANS as ALL_PLANS, PRICES, usd } from "../v/_shared/facts";

export { FOOTER_LINKS, PRICING_SMALL, PRO_OFFER } from "../v/_shared/facts";

export const PLANS = [
  { ...ALL_PLANS.free, note: "" },
  { ...ALL_PLANS.pro, note: "a month" },
] as const;

export const FAQ = [
  {
    q: "How does it know my style?",
    a: "You have a style card in the app. It says how you like your videos: how they open, the pace, the captions, the cutaways. Every first cut follows it, and you can change it.",
  },
  {
    q: "Does it really take 5 minutes?",
    a: "Peter’s reel about leaving school did: 20 clips in, 5 minutes of editing. Yours depends on how much you filmed and how much you change.",
  },
  ...ALL_FAQ.map((f) => ({
    q: f.q as string,
    a: f.q === "Is it free?" ? `It is free to download. The Free plan gives you ${PRICES.freeAiVideos} AI videos a month and unlimited editing by hand. Pro is ${usd(PRICES.proMonthly)} a month.` : f.a.replace(/'/g, "’"),
  })),
];

export const FOUNDERS = { ...ALL_FOUNDERS, paragraphs: ALL_FOUNDERS.paragraphs.map((t) => t.replace(/^We['’]re 15\.\s*/, "").replace(/'/g, "’")) };
