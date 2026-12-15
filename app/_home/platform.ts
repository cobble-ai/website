// Which device is the visitor on? Decides what the download button shows.
export type Platform = "ios" | "android" | "desktop";

export function platformFromUA(ua: string): Platform {
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

// Browser-side check. iPadOS says it is a Mac, so also look for touch points.
export function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  const fromUA = platformFromUA(ua);
  if (fromUA !== "desktop") return fromUA;
  if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return "ios";
  return "desktop";
}
