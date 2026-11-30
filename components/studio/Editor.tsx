"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Clip = {
  id: string;
  name: string;
  src: string;
  start: number;
  duration: number;
  caption: string;
};

type Tweaks = {
  mode: "raw" | "cut";
  captions: boolean;
  cityHold: number;
};

type Msg = { role: "you" | "cobble"; text: string };

const RAW: Omit<Clip, "start">[] = [
  { id: "coffee", name: "A_0041.mov", src: "/studio/coffee.jpg", duration: 6.4, caption: "first round" },
  { id: "city", name: "A_0048.mov", src: "/studio/street.jpg", duration: 7.2, caption: "the city" },
  { id: "face", name: "A_0052.mov", src: "/studio/face.jpg", duration: 6.1, caption: "she showed up" },
  { id: "table", name: "A_0060.mov", src: "/studio/table.jpg", duration: 6.8, caption: "then we worked" },
];

const CUT: Omit<Clip, "start">[] = [
  { id: "coffee", name: "A_0041.mov", src: "/studio/coffee.jpg", duration: 2.2, caption: "first round" },
  { id: "city", name: "A_0048.mov", src: "/studio/street.jpg", duration: 3.2, caption: "the city" },
  { id: "face", name: "A_0052.mov", src: "/studio/face.jpg", duration: 2.6, caption: "she showed up" },
  { id: "table", name: "A_0060.mov", src: "/studio/table.jpg", duration: 3.0, caption: "then we worked" },
];

function withStarts(clips: Omit<Clip, "start">[], cityHold: number): Clip[] {
  let cursor = 0;
  return clips.map((clip) => {
    const duration = clip.id === "city" ? clip.duration + cityHold : clip.duration;
    const placed = { ...clip, duration, start: cursor };
    cursor += duration;
    return placed;
  });
}

function formatTime(seconds: number) {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  const f = Math.floor((safe % 1) * 24);
  return `${m}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
}

function formatShort(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const WAVE = [8, 14, 22, 18, 30, 26, 12, 20, 34, 16, 10, 24, 28, 14, 32, 18, 12, 22, 36, 20, 14, 26, 16, 30, 12, 22, 18, 34, 10, 24, 28, 16, 20, 32, 14, 26, 18, 12, 30, 22, 16, 28, 14, 20, 34, 18, 12, 24];

export default function Editor() {
  const [tweaks, setTweaks] = useState<Tweaks>({ mode: "cut", captions: true, cityHold: 0 });
  const [time, setTime] = useState(0.4);
  const [playing, setPlaying] = useState(false);
  const [input, setInput] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [override, setOverride] = useState<{ id: string; text: string } | null>(null);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "you",
      text: "Cut the pauses. Open on the coffee, then the city, then her, then the table. Captions on the hits.",
    },
    {
      role: "cobble",
      text: "11 seconds. Dropped the holds between clips. Four captions, each landing as the shot cuts.",
    },
  ]);
  const laneRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<number | null>(null);

  const clips = useMemo(() => {
    const base = tweaks.mode === "cut" ? CUT : RAW;
    return withStarts(base, tweaks.mode === "cut" ? tweaks.cityHold : 0);
  }, [tweaks]);

  const duration = clips.reduce((sum, clip) => sum + clip.duration, 0);
  const current = clips.find((clip) => time >= clip.start && time < clip.start + clip.duration) ?? clips[clips.length - 1];
  const local = current ? (time - current.start) / current.duration : 0;
  const showCaption = tweaks.captions && tweaks.mode === "cut" && local > 0.12 && local < 0.9;

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((prev) => {
        const next = prev + dt;
        if (next >= duration) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, duration]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      if (event.code === "Space") {
        event.preventDefault();
        setPlaying((on) => !on);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight });
  }, [messages]);

  function flash(text: string) {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }

  function seekFromEvent(event: React.PointerEvent<HTMLDivElement>) {
    const lane = laneRef.current;
    if (!lane) return;
    const rect = lane.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setTime(ratio * duration);
  }

  function applyPrompt(text: string) {
    const lower = text.toLowerCase();
    setPlaying(false);
    setOverride(null);
    setTime(0.2);

    if (/(pause|trim|shorter|cut the|tighter)/.test(lower)) {
      setTweaks({ mode: "cut", captions: true, cityHold: 0 });
      return "Trimmed it back to the hits. Captions on. About 11 seconds.";
    }
    if (/(raw|revert|undo|assembly|longer cuts|put it back)/.test(lower)) {
      setTweaks({ mode: "raw", captions: false, cityHold: 0 });
      return "Back to the assembly. Holds are in, captions are off.";
    }
    if (/(no caption|drop the caption|remove caption|without caption)/.test(lower)) {
      setTweaks((prev) => ({ ...prev, mode: "cut", captions: false }));
      return "Captions off. The cut stays.";
    }
    if (/(caption|titles|words)/.test(lower)) {
      setTweaks((prev) => ({ ...prev, mode: "cut", captions: true }));
      return "Captions back on the four hits.";
    }
    if (/(hold|city|longer on the city|skyline)/.test(lower)) {
      setTweaks({ mode: "cut", captions: true, cityHold: 1.8 });
      return "Held the city an extra two seconds. Everything after it slid down.";
    }

    const on = current?.id ?? "coffee";
    const clip = clips.find((item) => item.id === on);
    setTime((clip?.start ?? 0) + 0.35);
    setTweaks((prev) => ({ ...prev, mode: "cut", captions: true }));
    setOverride({ id: on, text });
    return "Put that line on the frame you were on.";
  }

  function send(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "you", text: clean }]);
    window.setTimeout(() => {
      const reply = applyPrompt(clean);
      setMessages((prev) => [...prev, { role: "cobble", text: reply }]);
    }, 280);
  }

  const playhead = duration === 0 ? 0 : (time / duration) * 100;
  const captionFor = (clip: Clip) => (override?.id === clip.id ? override.text : clip.caption);

  return (
    <div className="fixed inset-0 flex flex-col bg-[#101114] text-[#f4f1ea] antialiased">
      <header className="flex h-11 shrink-0 items-center gap-3 border-b border-white/10 px-3">
        <div className="flex items-center gap-2">
          <span className="flex gap-[2px]" aria-hidden>
            <i className="block h-2 w-2 bg-[#f4f1ea]" />
            <i className="block h-2 w-2 bg-[#f4f1ea]/70" />
            <i className="block h-2 w-2 bg-[#f4f1ea]/35" />
          </span>
          <span className="font-display text-[15px] lowercase tracking-[-0.03em]">cobble</span>
        </div>
        <span className="text-[13px] text-white/55">morning open</span>
        <span className="text-[12px] text-white/35">4 clips</span>
        <div className="ml-auto flex items-center gap-2">
          <span className="font-mono text-[12px] tabular-nums text-white/70">{formatTime(time)}</span>
          <button
            type="button"
            onClick={() => flash("Preview only. Nothing exports yet.")}
            className="rounded-full bg-white px-3 py-1 text-[12px] font-medium text-[#101114]"
          >
            Export
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[300px] shrink-0 flex-col border-r border-white/10 bg-[#16171b]">
          <div className="border-b border-white/10 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-white/40">
            Edit
          </div>
          <div ref={scrollerRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-3">
            {messages.map((message, index) => (
              <p
                key={`${message.role}-${index}`}
                className={
                  message.role === "you"
                    ? "self-end max-w-[92%] rounded-2xl rounded-br-md bg-white/10 px-3 py-2 text-[13px] leading-snug text-[#f4f1ea]"
                    : "self-start max-w-[92%] text-[13px] leading-snug text-white/75"
                }
              >
                {message.role === "cobble" && (
                  <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-white/35">cobble</span>
                )}
                {message.text}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 px-3 pb-2">
            {["Cut the pauses", "Drop the captions", "Hold on the city"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => send(chip)}
                className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-white/70 hover:bg-white/5"
              >
                {chip}
              </button>
            ))}
          </div>
          <form
            className="border-t border-white/10 p-2"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <div className="flex items-center gap-2 rounded-xl bg-black/40 px-2 py-1.5">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask for a change"
                className="min-w-0 flex-1 bg-transparent text-[13px] text-[#f4f1ea] outline-none placeholder:text-white/30"
              />
              <button
                type="submit"
                className="grid h-7 w-7 place-items-center rounded-full bg-white text-[13px] text-[#101114]"
                aria-label="Send"
              >
                ↑
              </button>
            </div>
          </form>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black">
            <div className="relative aspect-video h-full max-h-full w-full max-w-[960px] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.src}
                alt=""
                className="h-full w-full object-cover"
                style={{ transform: `scale(${1.06 + local * 0.08})` }}
              />
              <div className="pointer-events-none absolute left-3 top-3 font-mono text-[11px] tabular-nums text-white/80 drop-shadow">
                {formatTime(time)}
              </div>
              {showCaption && (
                <div className="pointer-events-none absolute inset-x-0 bottom-[11%] text-center">
                    <span className="text-[28px] font-semibold lowercase tracking-[-0.03em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                    {captionFor(current)}
                  </span>
                </div>
              )}
            </div>
            {toast && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1.5 text-[12px] text-[#101114]">
                {toast}
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-white/10 bg-[#141518]">
            <div className="flex h-9 items-center gap-3 px-3">
              <button
                type="button"
                onClick={() => setPlaying((on) => !on)}
                className="grid h-6 w-6 place-items-center rounded-full bg-white text-[#101114]"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? (
                  <span className="flex gap-[2px]" aria-hidden>
                    <i className="block h-2 w-[2px] bg-current" />
                    <i className="block h-2 w-[2px] bg-current" />
                  </span>
                ) : (
                  <i className="ml-px block h-0 w-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-current" />
                )}
              </button>
              <span className="font-mono text-[12px] tabular-nums text-white/70">
                {formatShort(time)} <span className="text-white/30">/ {formatShort(duration)}</span>
              </span>
              <div className="ml-2 flex rounded-full bg-white/5 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setTweaks({ mode: "raw", captions: false, cityHold: 0 });
                    setTime(0);
                    setPlaying(false);
                  }}
                  className={`rounded-full px-2.5 py-1 ${tweaks.mode === "raw" ? "bg-white text-[#101114]" : "text-white/55"}`}
                >
                  Assembly
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTweaks({ mode: "cut", captions: true, cityHold: 0 });
                    setTime(0);
                    setPlaying(false);
                  }}
                  className={`rounded-full px-2.5 py-1 ${tweaks.mode === "cut" ? "bg-white text-[#101114]" : "text-white/55"}`}
                >
                  Cut
                </button>
              </div>
              <span className="ml-auto text-[11px] text-white/30">space to play</span>
            </div>

            <div className="px-3 pb-3">
              <div className="pl-7">
                <div
                  ref={laneRef}
                  className="relative min-w-0 cursor-pointer"
                  onPointerDown={seekFromEvent}
                >
                  <div className="relative h-5">
                    {Array.from({ length: Math.ceil(duration) + 1 }, (_, second) => (
                      <span
                        key={second}
                        className="absolute top-0 -translate-x-1/2 font-mono text-[10px] text-white/30"
                        style={{ left: `${(second / duration) * 100}%` }}
                      >
                        {second}
                      </span>
                    ))}
                  </div>

                  <Lane label="V1">
                    {clips.map((clip) => (
                      <div
                        key={clip.id}
                        className={`absolute top-1 bottom-1 overflow-hidden rounded-[3px] ring-1 ${
                          clip.id === current.id ? "ring-white" : "ring-white/20"
                        }`}
                        style={{
                          left: `${(clip.start / duration) * 100}%`,
                          width: `${(clip.duration / duration) * 100}%`,
                        }}
                      >
                        <div
                          className="h-full w-full"
                          style={{
                            backgroundImage: `url(${clip.src})`,
                            backgroundSize: "auto 100%",
                            backgroundRepeat: "repeat-x",
                          }}
                        />
                        <span className="absolute bottom-0.5 left-1 font-mono text-[9px] text-white drop-shadow">
                          {clip.name}
                        </span>
                      </div>
                    ))}
                  </Lane>

                  <Lane label="T1">
                    {tweaks.captions &&
                      tweaks.mode === "cut" &&
                      clips.map((clip) => (
                        <div
                          key={clip.id}
                          className="absolute top-1.5 flex h-5 items-center overflow-hidden rounded-[3px] bg-[#e7b15a] px-1.5 text-[10px] font-medium text-[#2a2112]"
                          style={{
                            left: `${((clip.start + clip.duration * 0.08) / duration) * 100}%`,
                            width: `${((clip.duration * 0.78) / duration) * 100}%`,
                          }}
                        >
                          <span className="truncate">{captionFor(clip)}</span>
                        </div>
                      ))}
                  </Lane>

                  <Lane label="A1">
                    <div className="absolute inset-x-1 top-1 bottom-1 flex items-center gap-px">
                      {WAVE.map((height, index) => (
                        <i
                          key={index}
                          className="block flex-1 rounded-sm bg-[#7d9a8a]"
                          style={{ height: `${Math.max(6, height * 0.85)}px` }}
                        />
                      ))}
                    </div>
                  </Lane>

                  <div
                    className="pointer-events-none absolute top-0 bottom-0 w-px bg-white"
                    style={{ left: `${playhead}%` }}
                  >
                    <i className="absolute -left-[4px] top-0 block h-0 w-0 border-x-[4px] border-t-[6px] border-x-transparent border-t-white" />
                  </div>
                </div>
              </div>
            </div>
            <p className="px-3 pb-2 text-[10px] text-white/25">Stills from Unsplash</p>
          </div>
        </section>
      </div>
    </div>
  );
}

function Lane({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="relative mb-1 h-11">
      <span className="absolute -left-7 top-1 w-6 font-mono text-[10px] text-white/35">{label}</span>
      <div className="relative h-full overflow-hidden rounded-[4px] bg-white/[0.04]">{children}</div>
    </div>
  );
}
