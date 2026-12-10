import Image from "next/image";
import { APP_STORE_LIVE, APP_STORE_URL, landing } from "@/content/landing";

// Before launch: a plain, non-clickable "Coming to the App Store" label.
// After launch (APP_STORE_LIVE in content/landing.ts): Apple's badge, linked.
export default function LaunchBadge() {
  if (APP_STORE_LIVE) {
    return (
      <a
        href={APP_STORE_URL}
        className="inline-block transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <Image
          src="/brand/app-store-badge.svg"
          alt={landing.launch.badgeAlt}
          width={180}
          height={60}
          className="h-[60px] w-auto max-sm:h-[52px]"
          priority
        />
      </a>
    );
  }

  return (
    <p className="inline-flex min-h-14 max-sm:min-h-12 items-center justify-center rounded-full border-2 border-[#2a0d11] bg-[#f6d5bd] px-8 max-sm:px-6 py-3 text-center text-[1.1rem] max-sm:text-base font-bold text-[#2a0d11] shadow-[0_4px_0_0_#2a0d11]">
      {landing.launch.comingSoon}
    </p>
  );
}
