// All landing-page copy lives here. A feature moves between "works today"
// and "being built" by moving one object from one list to the other.
//
// landing-copy.md was not in the repo. Copy below is the honest rewrite of
// the current page, using the original product brief (own clips only, ask
// then fix by hand, iPhone). Lines that would need unfilled
// data stay in SKIPPED and are not rendered.

export function hasNoPlaceholder(text: string): boolean {
  return !/\[[^[\]]+\]/.test(text);
}

function open(text: string): boolean {
  return hasNoPlaceholder(text);
}

export const SHOW_BEFORE_AFTER = false;

// LAUNCH-DAY SWITCH. false: the site says "Coming to the App Store on
// 15 December" and offers the email signup. true: the site shows the App
// Store badge (linking to APP_STORE_URL) and hides the email signup.
export const APP_STORE_LIVE = false;
export const APP_STORE_URL = "https://apps.apple.com/app/id6821470021";

export const SKIPPED = [
  "landing-copy.md (file was not in the repo; this file is the copy source instead)",
  "Before/after media: [before.mp4]",
  "Before/after media: [after.mp4]",
  "Before/after receipt: [time saved / what changed]",
] as const;

export const landing = {
  meta: {
    title: "Cobble: edit your reels by just asking",
    description:
      "Import your clips. Say what you want. Fix anything by hand. Cobble is a native iPhone editor for short-form video.",
  },

  nav: [
    { href: "#how-it-works", label: "How it works" },
    { href: "#whats-different", label: "What's different" },
    { href: "#features", label: "Features" },
    { href: "#pricing", label: "Pricing" },
    { href: "#founders", label: "Founders" },
  ],
  navCta: APP_STORE_LIVE
    ? { href: APP_STORE_URL, label: "Get the app" }
    : { href: "#get-the-app", label: "Get an email" },

  launch: {
    comingSoon: "Coming to the App Store on 15\u00a0December",
    badgeAlt: "Download on the App Store",
  },

  hero: {
    lines: [
      ["Edit", "your", "reels"],
      ["by", "just", "asking."],
    ],
    subhead: "Import your clips. Say what you want. Fix anything by hand.",
    finePrint: "For iPhone.",
  },

  problem: {
    titleBefore: "Most solo creators ",
    titleHighlight: "waste hours",
    titleAfter: " editing reels.",
    sticker: "Cobble is here to fix that.",
    tooltip:
      "Cobble takes the boring work. You keep the creative part, and you can fix any cut by hand.",
  },

  howItWorks: {
    title: "How it works",
    steps: [
      {
        n: "01",
        title: "Import your clips",
        text: "Cobble only uses footage you shot. No stock. Nothing generated.",
      },
      {
        n: "02",
        title: "Say what you want",
        text: "Ask for the cut, the captions, the b-roll, or the pace. Or skip the chat and edit by hand.",
      },
      {
        n: "03",
        title: "Fix anything",
        text: "Every cut stays yours. Change what you don't like. You stay in control.",
      },
    ],
  },

  whatsDifferent: {
    titleBefore: "What's ",
    titleHighlight: "different",
    themLabel: "Other AI editors",
    usLabel: "cobble",
    rows: [
      {
        them: "Stock footage and generated clips",
        us: "Your clips only",
      },
      {
        them: "The same edit for everyone",
        us: "You ask, then you can fix it",
      },
      {
        them: "Built to finish without you",
        us: "Built so you stay in control",
      },
    ],
  },

  features: {
    title: "What Cobble does",
    worksTodayTitle: "Works today",
    beingBuiltTitle: "Being built",
    worksToday: [
      {
        id: "dead-air",
        label: "Dead air",
        title: "Pauses gone in one pass.",
        text: "Ask Cobble to cut the silences. Dramatic pauses you meant can stay.",
      },
      {
        id: "best-takes",
        label: "Best takes",
        title: "Your best take, picked for you.",
        text: "Said a line five times? Cobble keeps the strongest one, so you skip the scrubbing.",
      },
      {
        id: "b-roll",
        label: "B-roll",
        title: "B-roll from clips you already shot.",
        text: "Your own clips land on the timeline, over the line they belong to. No stock library.",
      },
    ],
    beingBuilt: [
      {
        id: "style",
        label: "Your style",
        title: "Edits that look like yours.",
        text: "Show Cobble reels you've made. We're building it so pacing, cuts and captions match how you work, not a template.",
      },
      {
        id: "mac",
        label: "Mac",
        title: "Mac is coming.",
        text: "v1 is on iPhone. Mac is next.",
      },
    ],
  },

  beforeAfter: {
    enabled: SHOW_BEFORE_AFTER,
    title: "Before and after",
    beforeSrc: "/demos/before.mp4",
    afterSrc: "/demos/after.mp4",
    beforeLabel: "Before",
    afterLabel: "After",
    receipt: "[time saved / what changed]",
  },

  founders: {
    titleBefore: "About the ",
    titleHighlight: "founders",
    distance: "11,000 km apart",
    distanceAria: "Photos of Sid and Peter, 11,000 kilometers apart",
    paragraphs: [
      "We're Sid and Peter. Despite being based 11,000 kilometers away from each other, we're building Cobble together.",
      "We're 15. We've been making content for a couple of years, and we're building Cobble so creators don't have to spend the evening on a timeline.",
      "Follow along as we build it.",
    ],
    handles: [
      { label: "@peter__ishere", href: "https://www.instagram.com/peter__ishere/" },
      { label: "@buildwsid", href: "https://www.instagram.com/buildwsid/" },
      { label: "@_trycobble", href: "https://www.instagram.com/_trycobble/" },
    ],
  },

  faq: {
    kicker: "FAQ",
    title: "Questions, answered.",
    items: [
      {
        q: "What is Cobble?",
        a: "Cobble is a native iPhone editor for short-form video. You import your own clips, then edit by asking in chat or by hand. It does not use stock or generated footage.",
      },
      {
        q: "How does it work?",
        a: "You give Cobble your clips. You say what you want: cut, captions, b-roll, pace. You can change any of it by hand.",
      },
      {
        q: "Is it going to replace me?",
        a: "No. Cobble is built so you stay in control of the edit, not so it publishes without you.",
      },
      {
        q: "Which devices does it work on?",
        a: "v1 is on iPhone. Mac is being built.",
      },
    ],
  },

  pricing: {
    title: "Pricing",
    plans: [
      {
        name: "Free",
        price: "",
        points: ["3 AI videos a month", "Unlimited editing by hand", "Export in HD with a small Cobble mark"],
      },
      {
        name: "Pro",
        price: "$19.99/month, or $119.99/year (save 50%)",
        points: ["50 AI videos a month", "No watermark", "Up to 4K"],
      },
    ],
    howToBuy: "Subscriptions are bought in the app through the App Store.",
    currencyNote: "Prices in US dollars. The App Store shows the price in your local currency.",
  },

  cta: APP_STORE_LIVE
    ? { title: "Get Cobble.", subhead: "Cobble is on the App Store for iPhone." }
    : { title: "Get an email when it's out.", subhead: "Cobble comes to the App Store on 15\u00a0December. Leave your email and we'll tell you when it's there." },
  signupFinePrint: "We only email you about Cobble.",
  privacy: "Privacy",

  footer: {
    brand: "Cobble",
    privacy: "Privacy policy",
    support: "Support",
    terms: "Terms",
    builtBy: "Built in public by Sid and Peter",
  },

  form: {
    emailLabel: "Email",
    cta: "Email me",
    saving: "Saving…",
    successTitle: "Thanks, you're set.",
    successBody: "We'll email you when Cobble is on the App Store.",
  },
};

export function usable<T extends Record<string, unknown>>(item: T): boolean {
  return Object.values(item).every((value) => typeof value !== "string" || open(value));
}
