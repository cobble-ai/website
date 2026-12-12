import Image from "next/image";
import FeatureVideo from "./FeatureVideo";
import { landing, usable } from "@/content/landing";

// Heights (%) for the waveform. The 8s in the middle are the dead air, which
// the animation squeezes out on a loop.
const WAVE = [
  52, 82, 66, 72, 77, 59, 85, 44, 89, 28, 90, 8, 8, 8, 8, 8, 8, 8, 53, 87, 38,
  90, 34, 88, 50, 83, 64, 73, 76, 61,
];

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="grid grid-cols-[64px_1fr] items-center gap-3">
      <span className="font-mono text-[11px] text-[#cfc6bd]">{label}</span>
      <span className="h-2 overflow-hidden rounded-full bg-[#3a3a3a]">
        <span className="block h-full rounded-full bg-[#f6d5bd]" style={{ width: `${value}%` }} />
      </span>
    </div>
  );
}

function Waveform() {
  return (
    <div className="flex h-[96px] items-center justify-center">
      {WAVE.map((h, i) => (
        <span
          key={i}
          className={`wave-bar mx-[1.5px] block w-[5px] shrink-0 rounded-full ${h === 8 ? "wave-dead bg-[#a3303f]" : "bg-ink"}`}
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

// B-roll: clips drop onto the b-roll track as the playhead reaches each spot
// over your a-roll. Pure CSS loop (see .broll-* in globals.css).
const SLOTS = [
  { left: "4%", src: "/hero/broll-1.jpg", n: 1 },
  { left: "37%", src: "/hero/broll-2.jpg", n: 2 },
  { left: "70%", src: "/hero/broll-3.jpg", n: 3 },
];
const AROLL = [40, 70, 55, 85, 30, 65, 90, 45, 75, 35, 60, 80, 50, 70, 40, 85, 55, 65, 30, 75, 60, 45, 80, 50, 70, 35, 65, 55];

function BrollTimeline() {
  return (
    <div className="relative w-full px-1">
      {/* Ruler */}
      <div className="mb-2.5 flex justify-between font-mono text-[10px] text-[#8a8580]">
        <span>0:00</span>
        <span>0:05</span>
        <span>0:10</span>
        <span>0:15</span>
      </div>
      <div className="relative">
        {/* B-roll track */}
        <div className="relative h-[78px] rounded-[12px] bg-[#262626]">
          {SLOTS.map((s) => (
            <div key={s.n} className="absolute top-[7px] bottom-[7px] w-[26%]" style={{ left: s.left }}>
              <div className="absolute inset-0 rounded-[7px] border-[1.5px] border-dashed border-[#4a4a4a]" />
              <Image
                src={s.src}
                alt=""
                fill
                sizes="96px"
                className={`broll-clip broll-clip-${s.n} rounded-[7px] object-cover shadow-[0_6px_14px_-4px_rgba(0,0,0,0.7)] ring-2 ring-[#f6d5bd]/80`}
              />
            </div>
          ))}
        </div>
        {/* A-roll track */}
        <div className="mt-2 flex h-[48px] items-center gap-[3px] overflow-hidden rounded-[12px] bg-[#2b2224] px-3">
          <span className="mr-1.5 shrink-0 font-mono text-[10px] text-[#bdb8ae]">a-roll</span>
          {[...AROLL, ...AROLL].map((h, i) => (
            <span key={i} className="block w-[3px] shrink-0 rounded-full bg-[#f6d5bd]/80" style={{ height: `${h * 0.32}px` }} />
          ))}
        </div>
        {/* Playhead */}
        <div className="broll-ph pointer-events-none absolute -top-1.5 -bottom-1.5 w-0">
          <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-[3px] bg-[#e0546a]" />
          <span className="absolute top-0 bottom-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#e0546a]" />
        </div>
      </div>
    </div>
  );
}

function Card({
  label,
  title,
  text,
  className = "",
  dark = false,
  index = 0,
  children,
}: {
  label: string;
  title: string;
  text: string;
  className?: string;
  dark?: boolean | string;
  index?: number;
  children: React.ReactNode;
}) {
  return (
    <article
      className={`rv fc flex min-w-0 flex-col gap-[18px] rounded-[26px] border border-line bg-[#fdeee2] p-5 ${className}`}
      style={{ ["--i" as string]: index, ["--rr" as string]: index % 2 ? "2deg" : "-2deg" } as React.CSSProperties}
    >
      <div
        aria-hidden
        className={`relative flex h-[280px] flex-col justify-center gap-2.5 overflow-hidden rounded-2xl p-4 ${
          dark ? "bg-[#1d1d1d]" : "bg-card"
        }`}
        style={typeof dark === "string" ? { background: dark } : undefined}
      >
        {children}
      </div>
      <div>
        <p className="font-mono text-[11px] tracking-wide text-lifted uppercase">{label}</p>
        <h3 className="mt-1.5 font-display text-[1.35rem] leading-[1.1] font-extrabold tracking-[-0.03em]">
          {title}
        </h3>
        <p className="rv mt-1.5 text-base text-muted">{text}</p>
      </div>
    </article>
  );
}

function visualFor(id: string) {
  if (id === "dead-air") {
    return (
      <FeatureVideo src="/demos/dead-air.mp4">
        <Waveform />
      </FeatureVideo>
    );
  }
  if (id === "best-takes") {
    return (
      <FeatureVideo src="/demos/best-takes.mp4">
        <div className="absolute inset-0">
          <Image src="/hero/takes-best.jpg" alt="" fill sizes="(min-width: 1024px) 300px, 100vw" className="object-cover" />
        </div>
      </FeatureVideo>
    );
  }
  if (id === "b-roll") {
    return <BrollTimeline />;
  }
  if (id === "captions") {
    // Static mock of captions over your own clip, in the hero phone's style.
    return (
      <div className="absolute inset-0">
        <Image src="/hero/clip-1.jpg" alt="" fill sizes="(min-width: 640px) 460px, 100vw" className="object-cover opacity-80" />
        <div className="absolute inset-x-0 bottom-[22%] flex justify-center gap-[0.35em] px-4 font-display text-[1.7rem] leading-none font-extrabold tracking-[-0.02em] [text-shadow:0_2px_0_#000,0_0_12px_rgba(0,0,0,0.6)]">
          <span className="text-white">edit</span>
          <span className="text-white">by</span>
          <span className="text-[#ffe14d]">asking</span>
        </div>
      </div>
    );
  }
  if (id === "style") {
    return (
      <FeatureVideo src="/demos/learns-style.mp4">
        <Meter label="pacing" value={78} />
        <Meter label="captions" value={92} />
        <Meter label="cuts" value={64} />
      </FeatureVideo>
    );
  }
  if (id === "mac") {
    return (
      <p className="font-display text-[3.2rem] leading-none font-extrabold tracking-[-0.04em] text-[#f6d5bd]">
        Mac
      </p>
    );
  }
  return (
    <p className="font-mono text-[12px] tracking-wide text-[#cfc6bd] uppercase">Coming</p>
  );
}

export default function Features() {
  const copy = landing.features;
  const worksToday = copy.worksToday.filter(usable);
  const beingBuilt = copy.beingBuilt.filter(usable);

  return (
    <section id="features" className="rv w-full max-w-[960px] scroll-mt-24 pt-[clamp(72px,8vw,112px)] pb-[clamp(32px,4vw,56px)]">
      <h2 className="mb-7 font-display text-[clamp(2rem,5.2vw,3.5rem)] leading-[0.98] font-extrabold tracking-[-0.035em]">
        {copy.title}
      </h2>

      {worksToday.length > 0 ? (
        <>
          <h3 className="mb-4 font-mono text-[12px] tracking-wide text-lifted uppercase">
            {copy.worksTodayTitle}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {worksToday.map((item, index) => (
              <Card
                key={item.id}
                dark="#191919"
                index={index}
                label={item.label}
                title={item.title}
                text={item.text}
              >
                {visualFor(item.id)}
              </Card>
            ))}
          </div>
        </>
      ) : null}

      {beingBuilt.length > 0 ? (
        <>
          <h3 className="mt-12 mb-4 font-mono text-[12px] tracking-wide text-lifted uppercase">
            {copy.beingBuiltTitle}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {beingBuilt.map((item, index) => (
              <Card
                key={item.id}
                dark={item.id === "style" ? "#18171a" : "#191919"}
                index={index}
                label={item.label}
                title={item.title}
                text={item.text}
              >
                {visualFor(item.id)}
              </Card>
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
