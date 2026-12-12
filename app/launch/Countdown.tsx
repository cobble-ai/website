"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { LAUNCH_MS } from "@/content/launch";

// Ticks once a second. The server snapshot is null, so the first paint shows
// placeholders and the real numbers fill in on the visitor's own clock.
function subscribe(onTick: () => void) {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
}
const nowSecond = () => Math.floor(Date.now() / 1000) * 1000;
const serverNow = () => null;

function Unit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex w-[clamp(84px,22vw,116px)] flex-col items-center rounded-[22px] border-2 border-[#2a0d11] bg-amber px-2 py-3 text-[#2a0d11] shadow-[0_5px_0_0_#2a0d11]">
      <span className="font-display text-[clamp(2.2rem,6vw,3.2rem)] leading-none font-extrabold tracking-[-0.04em] tabular-nums">
        {value}
      </span>
      <span className="mt-1.5 font-mono text-[11px] tracking-wide uppercase">{label}</span>
    </div>
  );
}

export default function Countdown({ forcedPre }: { forcedPre: boolean }) {
  const now = useSyncExternalStore(subscribe, nowSecond, serverNow);
  const router = useRouter();
  const refreshed = useRef(false);

  const left = now === null ? null : Math.max(0, LAUNCH_MS - now);
  const done = left === 0;

  // At the launch moment, re-render on the server: the page becomes the
  // after-launch version without the visitor reloading.
  useEffect(() => {
    if (done && !forcedPre && !refreshed.current) {
      refreshed.current = true;
      router.refresh();
    }
  }, [done, forcedPre, router]);

  const pad = (n: number) => String(n).padStart(2, "0");
  // Round up to the next whole minute, so all zeros only shows at launch.
  const total = left === null ? null : Math.ceil(left / 60_000);
  const days = total === null ? "–" : String(Math.floor(total / 1440));
  const hours = total === null ? "–" : pad(Math.floor(total / 60) % 24);
  const minutes = total === null ? "–" : pad(total % 60);

  const when =
    now === null
      ? "Tuesday 15 Dec, 9:01 PM NZT / 12:01 AM PT"
      : `${new Date(LAUNCH_MS).toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "short",
        })}, ${new Date(LAUNCH_MS).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })} your time`;

  return (
    <div className="flex flex-col items-center">
      <div role="timer" aria-label="Time until launch" className="flex justify-center gap-3 sm:gap-4">
        <Unit value={days} label={days === "1" ? "day" : "days"} />
        <Unit value={hours} label="hours" />
        <Unit value={minutes} label="minutes" />
      </div>
      <p className="mt-5 text-center text-[1.02rem] font-semibold text-[#f6e8d8]">{when}</p>
    </div>
  );
}
