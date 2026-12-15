import { headers } from "next/headers";
import { platformFromUA, type Platform } from "./platform";

// Server-side first guess from the request's user agent, so the right button
// is in the HTML and nothing jumps when the page hydrates.
export async function getPlatform(): Promise<Platform> {
  const ua = (await headers()).get("user-agent") ?? "";
  return platformFromUA(ua);
}
