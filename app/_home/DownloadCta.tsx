"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { CTA_LABEL, LINKS } from "./constants";
import { detectPlatform, type Platform } from "./platform";

// The one download control on the home page.
//
// What it shows:
//   iPhone / iPad   one "Download on the App Store" button, nothing beside it
//   desktop         the App Store badge with the QR code beside it (`desktop`,
//                   drawn on the server: components/AppStoreQr)
//   Android         "Cobble is on iPhone only for now."
//
// layout="panel"    the full control, as above (hero and closing screen)
// layout="button"   the nav button: a plain App Store link, hidden on Android
//
// Class names: .dl  .dl-btn  .dl-note. data-platform and data-layout are set
// on .dl for styling.

const noop = () => () => {};

export function usePlatform(initial: Platform): Platform {
  return useSyncExternalStore(noop, detectPlatform, () => initial);
}

function AppleMark() {
  return (
    <svg className="dl-apple" viewBox="0 0 17 20" width="17" height="20" aria-hidden="true">
      <path
        fill="currentColor"
        d="M14.1 10.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.9-.8-3.1-.8C4.5 5.400 3 6.300 2.200 7.700.500 10.600 1.800 15 3.400 17.400c.8 1.200 1.800 2.500 3 2.400 1.200 0 1.700-.8 3.100-.8 1.500 0 1.900.8 3.200.8 1.300 0 2.100-1.200 2.900-2.300.9-1.300 1.300-2.600 1.300-2.700 0 0-2.800-1.100-2.800-4.200zM11.700 3.500c.6-.8 1.100-1.900 1-3-1 0-2.100.6-2.800 1.400-.6.7-1.100 1.800-1 2.900 1.100.1 2.200-.5 2.800-1.300z"
      />
    </svg>
  );
}

function AppStoreButton() {
  return (
    <a className="dl-btn" href={LINKS.appStore}>
      <AppleMark />
      <span>{CTA_LABEL}</span>
    </a>
  );
}

export function DownloadCta({
  initialPlatform,
  desktop,
  layout = "panel",
  className,
}: {
  initialPlatform: Platform;
  desktop: ReactNode;
  layout?: "panel" | "button";
  className?: string;
}) {
  const platform = usePlatform(initialPlatform);
  const base = `dl${className ? ` ${className}` : ""}`;

  if (layout === "button") {
    if (platform === "android") return null;
    return (
      <div className={base} data-platform={platform} data-layout="button">
        <AppStoreButton />
      </div>
    );
  }

  return (
    <div className={base} data-platform={platform} data-layout="panel">
      {platform === "ios" ? (
        <AppStoreButton />
      ) : platform === "android" ? (
        <p className="dl-note">Cobble is on iPhone only for now.</p>
      ) : (
        desktop
      )}
    </div>
  );
}
