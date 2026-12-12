"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { landing } from "@/content/landing";

type SaveStatus = "idle" | "saving" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INPUT_CLASS =
  "min-h-14 max-sm:min-h-12 w-full rounded-full border-[1.5px] border-line bg-white px-8 max-sm:px-5 py-4 max-sm:py-3 text-[1.05rem] max-sm:text-base text-ink outline-none transition-colors duration-150 focus:border-ink disabled:opacity-60";

const CTA_CLASS =
  "min-h-14 max-sm:min-h-12 cursor-pointer rounded-full border-2 border-[#2a0d11] bg-[#f6d5bd] px-10 max-sm:px-6 py-4 max-sm:py-3 text-[1.1rem] max-sm:text-base font-bold text-[#2a0d11] shadow-[0_0_0_0_#2a0d11] transition-[transform,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-[0_4px_0_0_#2a0d11] active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60";

function track(event: string, data?: Record<string, unknown>) {
  console.log("[analytics]", event, data ?? {});
}

// Email only: type it, press the button, you're on the list.
// Props are optional; without them this is the homepage form. `source`, when
// given, is saved as the row's source instead of ?src= / "direct".
export default function WaitlistForm({
  source,
  ctaLabel = landing.form.cta,
  successTitle = landing.form.successTitle,
  successBody = landing.form.successBody,
}: {
  source?: string;
  ctaLabel?: string;
  successTitle?: string;
  successBody?: string;
} = {}) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  // Doesn't affect rendering, so it lives in a ref rather than state.
  const sourceRef = useRef("direct");

  const emailId = useId();
  const honeypotId = useId();
  const errorId = useId();

  useEffect(() => {
    track("page_view");
    const src = new URLSearchParams(window.location.search).get("src");
    if (src) sourceRef.current = src;
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const honeypot = (
      event.currentTarget.elements.namedItem("company") as HTMLInputElement | null
    )?.value;
    if (honeypot) {
      // Silently drop likely bot submissions: no network call.
      setSubmitted(true);
      return;
    }

    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setStatus("error");
      setErrorMessage("Enter a valid email address.");
      return;
    }

    setStatus("saving");
    setErrorMessage("");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: source ?? sourceRef.current,
          submitted_at: new Date().toISOString(),
          step_reached: 1,
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong. Please try again.");
      }
      track("form_submit");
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
        <p className="font-semibold text-ink">{successTitle}</p>
        {successBody ? <p className="text-sm text-muted">{successBody}</p> : null}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto flex w-full max-w-md flex-col gap-2 text-left"
    >
      <div aria-hidden style={{ width: 0, height: 0, overflow: "hidden" }}>
        <label htmlFor={honeypotId}>Company</label>
        <input id={honeypotId} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label htmlFor={emailId} className="sr-only">
        {landing.form.emailLabel}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          enterKeyHint="send"
          required
          placeholder="Your email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? errorId : undefined}
          disabled={status === "saving"}
          className={`${INPUT_CLASS} placeholder:text-muted flex-1`}
        />
        <button
          type="submit"
          disabled={status === "saving"}
          className={`${CTA_CLASS} shrink-0 sm:w-auto`}
        >
          {status === "saving" ? landing.form.saving : ctaLabel}
        </button>
      </div>

      <p id={errorId} aria-live="polite" className="min-h-[1.25rem] text-sm text-lifted">
        {status === "error" ? errorMessage : ""}
      </p>
    </form>
  );
}
