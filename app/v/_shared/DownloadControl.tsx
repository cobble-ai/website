"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { CTA, LINKS } from "./facts";
import { detectPlatform, type Platform } from "@/app/_home/platform";

// Behaviour only. Every download link goes straight to the App Store (WEB12).
//   iPhone / iPad   the button
//   desktop         the button, plus a small QR note beside it (WEB7; hidden
//                   by CSS unless the screen is wide and has a mouse)
//   Android         one plain line, no button
// kind="secondary" draws the button as a secondary one (for a second
// download link on the same screen as an orange one, C5).
// onPress runs on click without delaying the link (the download moment).

const noop = () => () => {};
export function usePlatform(initial: Platform): Platform {
  return useSyncExternalStore(noop, detectPlatform, () => initial);
}

export function AppleMark({ size = 17 }: { size?: number }) {
  return (
    <svg viewBox="0 0 17 20" width={size} height={Math.round((size * 20) / 17)} aria-hidden="true">
      <path
        fill="currentColor"
        d="M14.1 10.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.9-.8-3.1-.8C4.5 5.4 3 6.3 2.2 7.7.5 10.6 1.8 15 3.4 17.4c.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7 0 0-2.8-1.1-2.8-4.2zM11.7 3.5c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.2-.5 2.8-1.3z"
      />
    </svg>
  );
}

export function DownloadControl({
  initialPlatform,
  qr,
  className,
  kind = "primary",
  label = CTA,
  showQr = true,
  onPress,
  id,
}: {
  initialPlatform: Platform;
  qr?: ReactNode;
  className?: string;
  kind?: "primary" | "secondary";
  label?: string;
  showQr?: boolean;
  onPress?: () => void;
  id?: string;
}) {
  const platform = usePlatform(initialPlatform);
  if (platform === "android") {
    return (
      <div className={`vdl${className ? ` ${className}` : ""}`} data-platform={platform} id={id}>
        <p className="vdl-note">Cobble is on iPhone only for now.</p>
      </div>
    );
  }
  return (
    <div className={`vdl${className ? ` ${className}` : ""}`} data-platform={platform} id={id}>
      <a className="vdl-btn" data-kind={kind} href={LINKS.appStore} onClick={onPress}>
        <AppleMark />
        <span>{label}</span>
      </a>
      {showQr && qr && platform === "desktop" ? (
        <div className="vdl-qr">
          <div className="vdl-qr-tile">{qr}</div>
          <p className="vdl-qr-note">Or scan with your iPhone</p>
        </div>
      ) : null}
    </div>
  );
}
