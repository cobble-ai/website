"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { COUNTRIES } from "@/lib/countries";
import { landing, type VideosLastMonth } from "@/content/landing";

type Step = 1 | 2 | 3 | "choice";
type SaveStatus = "idle" | "saving" | "error";

interface FormState {
  email: string;
  videosLastMonth: VideosLastMonth;
  handle: string;
  country: string;
  archive: string[];
  brollSources: string[];
  editTime: string;
  paidFor: string[];
  creatorPartnershipOptin: boolean;
  annoyance: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INPUT_CLASS =
  "min-h-14 max-sm:min-h-12 w-full rounded-full border-[1.5px] border-line bg-white px-8 max-sm:px-5 py-4 max-sm:py-3 text-[1.05rem] max-sm:text-base text-ink outline-none transition-colors duration-150 focus:border-ink disabled:opacity-60";

const CTA_CLASS =
  "min-h-14 max-sm:min-h-12 cursor-pointer rounded-full border-2 border-[#2a0d11] bg-[#f6d5bd] px-10 max-sm:px-6 py-4 max-sm:py-3 text-[1.1rem] max-sm:text-base font-bold text-[#2a0d11] shadow-[0_0_0_0_#2a0d11] transition-[transform,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-[0_4px_0_0_#2a0d11] active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60";

const ARCHIVE_OPTIONS = [
  "The full raw takes",
  "Outtakes and second takes you didn't use",
  "Other footage you shot but didn't end up using",
  "Raw files from videos older than a few months",
  "Just the exported video",
];
const ARCHIVE_EXCLUSIVE = "Just the exported video";

const BROLL_OPTIONS = [
  "I don't really use b-roll",
  "Free stock (Pexels, Pixabay)",
  "Paid stock",
  "Screen recordings and screenshots",
  "Stuff I filmed myself",
  "Images and clips I find online",
];
const BROLL_EXCLUSIVE = "I don't really use b-roll";

const EDIT_TIME_OPTIONS = [
  "Under 30 minutes",
  "30–60 minutes",
  "1–2 hours",
  "2–4 hours",
  "4+ hours",
  "I haven't posted a video yet",
];
const NOT_POSTED_OPTION = "I haven't posted a video yet";

const PAID_FOR_OPTIONS = [
  "Nothing yet",
  "CapCut Pro",
  "Submagic",
  "Opus Clip",
  "Descript",
  "Adobe (Premiere / Rush)",
  "A human editor",
  "Something else",
];
const PAID_FOR_EXCLUSIVE = "Nothing yet";

function track(event: string, data?: Record<string, unknown>) {
  console.log("[analytics]", event, data ?? {});
}

function toggleExclusive(current: string[], option: string, exclusive: string): string[] {
  if (current.includes(option)) {
    return current.filter((item) => item !== option);
  }
  if (option === exclusive) {
    return [exclusive];
  }
  return [...current.filter((item) => item !== exclusive), option];
}

function toggleSingle(current: string, option: string): string {
  return current === option ? "" : option;
}

function stripHandle(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.startsWith("@") ? trimmed.slice(1) : trimmed;
}

async function postStep(
  fields: Record<string, unknown>,
  source: string,
  step: Step,
): Promise<void> {
  const response = await fetch("/api/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...fields,
      source,
      submitted_at: new Date().toISOString(),
      step_reached: step,
    }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error ?? "Something went wrong. Please try again.");
  }
}

function OptionButton({
  label,
  selected,
  onToggle,
  compact = false,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`min-h-11 w-full cursor-pointer rounded-2xl border leading-snug transition-colors duration-150 ${
        compact ? "px-2 py-3 text-center text-sm font-semibold" : "px-4 py-3 text-left text-sm"
      } ${
        selected
          ? "border-transparent bg-ink text-white"
          : "border-[#141414] bg-[#e9d6c2] text-ink hover:border-ink"
      }`}
    >
      {label}
    </button>
  );
}

// Collapses/expands to its content's natural height via the CSS
// grid-rows trick, so it animates smoothly without measuring anything in JS.
function ExpandPanel({
  expanded,
  children,
}: {
  expanded: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className="grid transition-[grid-template-rows] duration-700 ease-in-out"
      style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

export default function WaitlistForm() {
  const [step, setStep] = useState<Step>(1);
  const [expanded, setExpanded] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  // Doesn't affect rendering, so it lives in a ref rather than state.
  const sourceRef = useRef("direct");

  const [form, setForm] = useState<FormState>({
    email: "",
    videosLastMonth: "",
    handle: "",
    country: "",
    archive: [],
    brollSources: [],
    editTime: "",
    paidFor: [],
    creatorPartnershipOptin: false,
    annoyance: "",
  });

  const emailId = useId();
  const handleId = useId();
  const countryId = useId();
  const honeypotId = useId();
  const annoyanceId = useId();
  const errorId = useId();

  useEffect(() => {
    track("page_view");
    const src = new URLSearchParams(window.location.search).get("src");
    if (src) sourceRef.current = src;
  }, []);

  const expand = () => {
    if (expanded) return;
    setExpanded(true);
  };

  const handleStep1Submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!expanded) {
      expand();
      return;
    }

    const honeypot = (
      event.currentTarget.elements.namedItem("company") as HTMLInputElement | null
    )?.value;
    if (honeypot) {
      // Silently drop likely bot submissions: no network call, no real progress.
      setSubmitted(true);
      return;
    }

    const email = form.email.trim();
    if (!EMAIL_PATTERN.test(email)) {
      setStatus("error");
      setErrorMessage("Enter a valid email address.");
      return;
    }

    const country = form.country.trim();
    if (!country) {
      setStatus("error");
      setErrorMessage("Select your country.");
      return;
    }

    const handle = stripHandle(form.handle);

    setStatus("saving");
    setErrorMessage("");

    try {
      await postStep(
        {
          email,
          handle,
          country,
          ...(form.videosLastMonth ? { videos_last_month: form.videosLastMonth } : {}),
        },
        sourceRef.current,
        1,
      );
      setForm((prev) => ({ ...prev, email, handle, country }));
      track("step_1_complete", { step: 1 });
      setStatus("idle");
      setStep("choice");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    }
  };

  const handleStep2Continue = async () => {
    setStatus("saving");

    try {
      await postStep(
        {
          email: form.email,
          archive: form.archive,
          broll_sources: form.brollSources,
          edit_time: form.editTime,
          has_posted: form.editTime !== NOT_POSTED_OPTION,
        },
        sourceRef.current,
        2,
      );
    } catch (err) {
      // Step 2 is skippable and low-friction by design: don't trap someone
      // who already gave us an email behind a network error on optional
      // enrichment data. Log it and move on.
      console.error("[waitlist] step 2 save failed:", err);
    }

    track("step_2_complete", { step: 2 });
    setStatus("idle");
    setStep(3);
  };

  const handleApply = async () => {
    setStatus("saving");
    setErrorMessage("");

    try {
      await postStep(
        {
          email: form.email,
          paid_for: form.paidFor,
          creator_partnership_optin: form.creatorPartnershipOptin,
          annoyance: form.annoyance.trim(),
        },
        sourceRef.current,
        3,
      );
      track("form_submit", { step: 3 });
      setStatus("idle");
      setSubmitted(true);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="mx-auto flex w-full max-w-md flex-col gap-1 rounded-3xl border border-line bg-card px-6 py-5 text-center"
      >
        <p className="font-semibold text-ink">{landing.form.successTitle}</p>
        <p className="text-sm text-muted">{landing.form.successBody}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 text-left">
      {(expanded || (step !== 1 && step !== "choice")) && (
        <p className="w-fit inline-block rounded-full bg-[rgba(246,213,189,0.92)] px-3 py-1 text-[#2a0f13] text-xs">Step {step} of 3</p>
      )}

      {step === 1 && (
        <form onSubmit={handleStep1Submit} noValidate className="flex flex-col gap-4">
          <div aria-hidden style={{ width: 0, height: 0, overflow: "hidden" }}>
            <label htmlFor={honeypotId}>Company</label>
            <input
              id={honeypotId}
              name="company"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={emailId}
              className="sr-only"
            >
              Email <span aria-hidden className="text-lifted">*</span>
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={emailId}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                enterKeyHint="next"
                required
                placeholder="you@domain.com"
                value={form.email}
                onChange={(event) => {
                  expand();
                  setForm((prev) => ({ ...prev, email: event.target.value }));
                }}
                onFocus={expand}
                onClick={expand}
                aria-invalid={status === "error"}
                aria-describedby={status === "error" ? errorId : undefined}
                disabled={status === "saving"}
                className={`${INPUT_CLASS} placeholder:text-muted flex-1`}
              />
              {!expanded && (
                <button
                  type="button"
                  onClick={expand}
                  className={`${CTA_CLASS} shrink-0 sm:w-auto`}
                >
                  {landing.form.cta}
                </button>
              )}
            </div>
          </div>

          <ExpandPanel expanded={expanded}>
            <div className="flex flex-col gap-4 pt-1">
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-0.5 inline-block max-w-full rounded-xl bg-[rgba(246,213,189,0.92)] px-3 py-1.5 text-xs leading-snug text-[#2a0f13]">
                  {landing.form.videosQuestion}{" "}
                  <span className="opacity-70">(optional)</span>
                </legend>
                <div className="grid grid-cols-4 gap-2">
                  {landing.form.videosChoices.map((choice) => (
                    <OptionButton
                      key={choice}
                      label={choice}
                      compact
                      selected={form.videosLastMonth === choice}
                      onToggle={() => {
                        setForm((prev) => ({
                          ...prev,
                          videosLastMonth: prev.videosLastMonth === choice ? "" : choice,
                        }));
                      }}
                    />
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={handleId} className="w-fit inline-block rounded-full bg-[rgba(246,213,189,0.92)] px-3 py-1 text-[#2a0f13] text-xs">
                  Instagram or TikTok handle
                </label>
                <input
                  id={handleId}
                  name="handle"
                  type="text"
                  autoComplete="off"
                  enterKeyHint="next"
                  value={form.handle}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, handle: event.target.value }))
                  }
                  disabled={status === "saving"}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={countryId} className="w-fit inline-block rounded-full bg-[rgba(246,213,189,0.92)] px-3 py-1 text-[#2a0f13] text-xs">
                  Country <span aria-hidden className="text-lifted">*</span>
                </label>
                <select
                  id={countryId}
                  name="country"
                  required
                  value={form.country}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, country: event.target.value }))
                  }
                  disabled={status === "saving"}
                  className={INPUT_CLASS}
                >
                  <option value="" disabled hidden>
                    Select country
                  </option>
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country} className="text-ink">
                      {country}
                    </option>
                  ))}
                </select>
              </div>

              <p
                id={errorId}
                aria-live="polite"
                className="min-h-[1.25rem] text-sm text-lifted"
              >
                {status === "error" ? errorMessage : ""}
              </p>

              <button
                type="submit"
                disabled={status === "saving"}
                className={`${CTA_CLASS} w-full`}
              >
                {status === "saving" ? landing.form.saving : landing.form.next}
              </button>
            </div>
          </ExpandPanel>
        </form>
      )}

      {step === "choice" && (
        <div className="flex flex-col gap-6">
          <p className="inline-block rounded-xl bg-[rgba(246,213,189,0.92)] px-3 py-1.5 text-sm text-[#2a0f13]">
            Would you like to answer some extra questions?
          </p>
          <p className="text-sm text-[#f6d5bd]">Totally optional. You can skip this and still be on the list.</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className={`${CTA_CLASS} flex-1`}
            >
              No thanks
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className={`${CTA_CLASS} flex-1`}
            >
              Yes, sure
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 inline-block rounded-xl bg-[rgba(246,213,189,0.92)] px-3 py-1.5 text-sm text-[#2a0f13]">
              Think about the last video you posted. Which of these could you
              still find on a drive or in your camera roll?
            </legend>
            {ARCHIVE_OPTIONS.map((option) => (
              <OptionButton
                key={option}
                label={option}
                selected={form.archive.includes(option)}
                onToggle={() =>
                  setForm((prev) => ({
                    ...prev,
                    archive: toggleExclusive(prev.archive, option, ARCHIVE_EXCLUSIVE),
                  }))
                }
              />
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 inline-block rounded-xl bg-[rgba(246,213,189,0.92)] px-3 py-1.5 text-sm text-[#2a0f13]">
              Where do your b-roll clips come from right now?
            </legend>
            {BROLL_OPTIONS.map((option) => (
              <OptionButton
                key={option}
                label={option}
                selected={form.brollSources.includes(option)}
                onToggle={() =>
                  setForm((prev) => ({
                    ...prev,
                    brollSources: toggleExclusive(prev.brollSources, option, BROLL_EXCLUSIVE),
                  }))
                }
              />
            ))}
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 inline-block rounded-xl bg-[rgba(246,213,189,0.92)] px-3 py-1.5 text-sm text-[#2a0f13]">
              How long did your last video take to edit, start to finish?
            </legend>
            {EDIT_TIME_OPTIONS.map((option) => (
              <OptionButton
                key={option}
                label={option}
                selected={form.editTime === option}
                onToggle={() =>
                  setForm((prev) => ({
                    ...prev,
                    editTime: toggleSingle(prev.editTime, option),
                  }))
                }
              />
            ))}
          </fieldset>

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep("choice")}
              className="min-h-11 px-2 text-sm text-muted transition-colors duration-150 hover:text-ink"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleStep2Continue}
              disabled={status === "saving"}
              className={`${CTA_CLASS} flex-1`}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 inline-block rounded-xl bg-[rgba(246,213,189,0.92)] px-3 py-1.5 text-sm text-[#2a0f13]">
              What have you actually paid for to make editing easier?
            </legend>
            {PAID_FOR_OPTIONS.map((option) => (
              <OptionButton
                key={option}
                label={option}
                selected={form.paidFor.includes(option)}
                onToggle={() =>
                  setForm((prev) => ({
                    ...prev,
                    paidFor: toggleExclusive(prev.paidFor, option, PAID_FOR_EXCLUSIVE),
                  }))
                }
              />
            ))}
          </fieldset>

          <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.creatorPartnershipOptin}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  creatorPartnershipOptin: event.target.checked,
                }))
              }
              className="h-5 w-5 shrink-0 rounded accent-ink"
            />
            I&apos;d be open to a creator partnership with Cobble
          </label>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={annoyanceId} className="inline-block rounded-xl bg-[rgba(246,213,189,0.92)] px-3 py-1.5 text-sm text-[#2a0f13]">
              What was the single most annoying thing about editing your last
              video?{" "}
              <span className="text-muted">(optional)</span>
            </label>
            <textarea
              id={annoyanceId}
              rows={3}
              value={form.annoyance}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, annoyance: event.target.value }))
              }
              className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-ink outline-none transition-colors duration-150 focus:border-ink"
            />
          </div>

          <p aria-live="polite" className="min-h-[1.25rem] text-sm text-lifted">
            {status === "error" ? errorMessage : ""}
          </p>

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              disabled={status === "saving"}
              className="min-h-11 px-2 text-sm text-muted transition-colors duration-150 hover:text-ink disabled:opacity-60"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={status === "saving"}
              className={`${CTA_CLASS} flex-1`}
            >
              {status === "saving" ? "Saving…" : "Join"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
