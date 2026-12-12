import Image from "next/image";
import { APP_STORE_URL, landing } from "@/content/landing";

// Apple's official "Download on the App Store" badge, linked. Sizes: "lg" for
// heroes and banners, "sm" for the nav.
export function AppStoreBadge({
  size = "lg",
  href = APP_STORE_URL,
  priority = false,
}: {
  size?: "lg" | "sm";
  href?: string;
  priority?: boolean;
}) {
  return (
    <a
      href={href}
      className="inline-block shrink-0 rounded-[10px] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      <Image
        src="/brand/app-store-badge.svg"
        alt={landing.launch.badgeAlt}
        width={180}
        height={60}
        className={size === "sm" ? "h-[44px] w-auto" : "h-[60px] w-auto max-sm:h-[52px]"}
        priority={priority}
      />
    </a>
  );
}

// Before launch: a plain, non-clickable "Coming to the App Store" label.
// After launch: Apple's badge, linked. `live` comes from isLive() in
// content/launch.ts, so it switches on its own at the launch moment.
export default function LaunchBadge({ live }: { live: boolean }) {
  if (live) return <AppStoreBadge priority />;

  return (
    <p className="inline-flex min-h-14 max-sm:min-h-12 items-center justify-center rounded-full border-2 border-[#2a0d11] bg-[#f6d5bd] px-8 max-sm:px-6 py-3 text-center text-[1.1rem] max-sm:text-base font-bold text-[#2a0d11] shadow-[0_4px_0_0_#2a0d11]">
      {landing.launch.comingSoon}
    </p>
  );
}
