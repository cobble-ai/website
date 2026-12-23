"use client";

import { useSyncExternalStore } from "react";

// Footer light/dark toggle (WEB1). Follows the system until the visitor picks;
// the pick is kept in localStorage and set on <html data-theme> by the inline
// script in app/v/layout.tsx before the page paints.
type Theme = "light" | "dark";
const listeners = new Set<() => void>();
function current(): Theme {
  const set = document.documentElement.dataset.theme as Theme | undefined;
  if (set === "light" || set === "dark") return set;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const m = window.matchMedia("(prefers-color-scheme: light)");
  m.addEventListener("change", cb);
  return () => {
    listeners.delete(cb);
    m.removeEventListener("change", cb);
  };
}

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className={className}
      aria-label={`Switch to ${next} mode`}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem("v-theme", next);
        } catch {}
        listeners.forEach((l) => l());
      }}
    >
      {theme === "dark" ? "Light mode" : "Dark mode"}
    </button>
  );
}

export const THEME_SCRIPT =
  '(function(){try{var t=localStorage.getItem("v-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()';
