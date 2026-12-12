// Launch links and the launch moment. Edit the URLs here; nothing else in the
// site hard-codes them. An empty string hides whatever uses that link.
export const LINKS = {
  APP_STORE_URL: "https://apps.apple.com/app/id6821470021",
  X_URL: "https://x.com/cobble_vid",
  IG_URL: "https://www.instagram.com/_trycobble/",
  PH_URL: "", // Product Hunt launch page
  X_POST_URL: "", // the launch post on X
  IG_POST_URL: "", // the launch post on Instagram
};

// ===== LAUNCH-DAY SWITCH =====
// false: "Coming to the App Store on 15 December" (not clickable) and the
//        email signup.
// true:  the App Store badge, linking to LINKS.APP_STORE_URL, everywhere.
// "auto": switches on its own at LAUNCH_AT below.
export const APP_STORE_LIVE: boolean | "auto" = false;

// 9:01 PM NZT on Tue 15 Dec 2026 = 12:01 AM PT = 08:01 UTC. Used by the
// /launch countdown, and by APP_STORE_LIVE = "auto".
export const LAUNCH_AT = "2026-12-15T08:01:00Z";
export const LAUNCH_MS = Date.parse(LAUNCH_AT);

type SearchValue = string | string[] | undefined;

// The page is live when APP_STORE_LIVE says so. "?state=live" previews the after-launch
// version early; "?state=pre" previews the before-launch version after it.
export function isLive(state: SearchValue, now: number = Date.now()): boolean {
  const value = Array.isArray(state) ? state[0] : state;
  if (value === "live") return true;
  if (value === "pre") return false;
  if (APP_STORE_LIVE === "auto") return now >= LAUNCH_MS;
  return APP_STORE_LIVE;
}

// The site has no analytics (see the privacy policy), so outbound launch
// buttons carry ?ref=launch instead.
export function withRef(url: string): string {
  if (!url) return url;
  try {
    const u = new URL(url);
    u.searchParams.set("ref", "launch");
    return u.toString();
  } catch {
    return url;
  }
}
