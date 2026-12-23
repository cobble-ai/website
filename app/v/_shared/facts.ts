// Every fact the /v variants may show. Prices and links come from the live
// home page's own constants (app/_home/constants.ts, content/launch.ts), so a
// change there reaches the variants too.
import { FOUNDERS as HOME_FOUNDERS, LINKS as HOME_LINKS, PRICES, PROOF, usd } from "@/app/_home/constants";
import { landing } from "@/content/landing";

export { PRICES, usd };
export const LINKS = HOME_LINKS;

// The only download number any variant may show. Update both lines together.
export const DOWNLOADS = {
  count: 160,
  goal: 1000,
  what: "first-time downloads",
  source: "App Store Connect",
  date: "19 Dec 2026",
} as const;

export const CTA = "Download on the App Store";
export const REQUIRES = "iPhone, iOS 26 or later";

// Pro offer, without "may" (W2 brief).
export const PRO_OFFER = `First month ${usd(PRICES.introFirstMonth)} for new subscribers`;

export const PLANS = {
  free: {
    name: "Free",
    price: usd(0),
    note: "Free to download",
    points: [`${PRICES.freeAiVideos} AI videos a month`, "Unlimited editing by hand", "Export in HD with a small Cobble mark"],
  },
  pro: {
    name: "Pro",
    price: usd(PRICES.proMonthly),
    note: `a month, or ${usd(PRICES.proYearly)} a year`,
    points: [`${PRICES.proAiVideos} AI videos a month`, "Unlimited editing by hand", "No watermark, up to 4K"],
  },
} as const;
export const PRICING_SMALL = "Bought in the app through the App Store. Prices in US dollars; the App Store shows your local price.";

// Founders: the text as it is on brand-v2 (content/landing.ts), unchanged.
export const FOUNDERS = {
  distance: landing.founders.distance,
  paragraphs: landing.founders.paragraphs,
  people: HOME_FOUNDERS.people,
  handles: landing.founders.handles,
} as const;

// The proof line from the live home page.
export const PROOF_LINE = PROOF.peter; // "My reel about leaving school: 20 clips in, 5 minutes of editing."
export const EDITED_IN_COBBLE = landing.proof.line; // "This reel was edited in Cobble in about 5 minutes."

// FAQ: the live page's answers, minus anything about Mac or Desktop (decided 21 Dec).
export const FAQ = [
  {
    q: "What is Cobble?",
    a: "An iPhone video editor for short-form video. You import your own clips, Cobble builds a first cut, and you change anything by asking or by hand. No stock footage. Nothing generated.",
  },
  {
    q: "How does it work?",
    a: "You give Cobble your clips and say what you want: the cut, the captions, the b-roll, the pace. If it is unsure, it asks instead of guessing. You can change any of it by hand.",
  },
  {
    q: "Is it going to replace me?",
    a: "No. Cobble is built so you stay in control of the edit, not so it publishes without you.",
  },
  { q: "Which phones does it work on?", a: "iPhone, on iOS 26 or later." },
  {
    q: "Is it free?",
    a: `It is free to download. The Free plan gives you ${PRICES.freeAiVideos} AI videos a month and unlimited editing by hand. Pro is ${usd(PRICES.proMonthly)} a month or ${usd(PRICES.proYearly)} a year.`,
  },
  {
    q: "Where does my footage go?",
    a: "Your videos stay on your phone. When the AI is on, the spoken words and some still frames are sent to the AI model (Anthropic's Claude). You can turn AI off in Settings and use Cobble as a manual editor.",
  },
] as const;

export const FOOTER_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/support", label: "Support" },
  { href: LINKS.instagram, label: "Instagram" },
  { href: LINKS.x, label: "X" },
] as const;
