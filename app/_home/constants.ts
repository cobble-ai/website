// Home page: every price, link and fact it uses. Links come from
// content/launch.ts; the rest is from the landing lab's product-facts file.
import { LINKS as SITE_LINKS } from "@/content/launch";

export const LINKS = {
  appStore: SITE_LINKS.APP_STORE_URL,
  privacy: "/privacy",
  terms: "/terms",
  support: "/support",
  x: SITE_LINKS.X_URL,
  instagram: SITE_LINKS.IG_URL,
  instagramPeter: "https://www.instagram.com/peter__ishere/",
  instagramSid: "https://www.instagram.com/buildwsid/",
} as const;

// The one primary button label, used everywhere on the page.
export const CTA_LABEL = "Download on the App Store";

export const PRICES = {
  proMonthly: 19.99,
  proYearly: 149.99,
  introFirstMonth: 9.99,
  freeAiVideos: 3,
  proAiVideos: 50,
} as const;

export const usd = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: usd(0),
    priceNote: "Free to download",
    features: [
      `${PRICES.freeAiVideos} AI videos a month`,
      "Unlimited editing by hand",
      "Export in HD with a small Cobble mark",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: usd(PRICES.proMonthly),
    priceNote: `a month, or ${usd(PRICES.proYearly)} a year`,
    features: [`${PRICES.proAiVideos} AI videos a month`, "Unlimited editing by hand", "No watermark, up to 4K"],
  },
] as const;

export const PRICING_NOTES = {
  intro: `New subscribers may get their first month for ${usd(PRICES.introFirstMonth)}.`,
  howToBuy: "Subscriptions are bought in the app through the App Store.",
  currency: "Prices in US dollars. The App Store shows your local price.",
} as const;

// The only numbers allowed anywhere on the page.
export const PROOF = {
  peter: "My reel about leaving school: 20 takes in, 5 minutes of editing.",
} as const;

export const REQUIRES = "iPhone · iOS 26 or later";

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
  {
    q: "Which devices does it work on?",
    a: "iPhone, on iOS 26 or later. Mac is coming.",
  },
  {
    q: "Is it free?",
    a: `It is free to download. The Free plan gives you ${PRICES.freeAiVideos} AI videos a month and unlimited editing by hand. Pro is ${usd(PRICES.proMonthly)} a month or ${usd(PRICES.proYearly)} a year.`,
  },
  {
    q: "Where does my footage go?",
    a: "Your videos stay on your phone. When the AI is on, the spoken words and some still frames are sent to the AI model (Anthropic's Claude). You can turn AI off in Settings and use Cobble as a manual editor.",
  },
] as const;

export const FOUNDERS = {
  distance: "11,000 km apart",
  people: [
    { name: "Sid", photo: "/hero/founder-1.jpg", instagram: LINKS.instagramSid },
    { name: "Peter", photo: "/hero/founder-2.jpg", instagram: LINKS.instagramPeter },
  ],
} as const;

export const MEDIA = {
  reel: { src: "/hero/main.mp4", poster: "/home/reel-poster.jpg" },
  deadAir: { src: "/demos/dead-air.mp4", poster: "/home/dead-air.jpg" },
  bestTakes: { src: "/demos/best-takes.mp4", poster: "/home/best-takes.jpg" },
  timelineStill: "/hero/IMG_1397.jpg",
} as const;
