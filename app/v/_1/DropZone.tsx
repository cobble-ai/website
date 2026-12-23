"use client";

import { useEffect, useRef, useState } from "react";
import { Mascot } from "../_shared/Mascot";
import { useReducedMotion } from "../_shared/hooks";

// Desktop only. Drag any file over the page: a dither floor rises from the
// bottom of the window and the mascot looks up (interested). Nothing is read
// or uploaded: the drop is cancelled before the browser can open the file.
// On drop: one line, and the page scrolls to the download. Gone when the drag
// leaves.
export function DropZone({ targetId }: { targetId: string }) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<"off" | "over" | "dropped">("off");
  const depth = useRef(0);
  const timer = useRef<number>(0);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth.current++;
      window.clearTimeout(timer.current);
      setState("over");
    };
    const over = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setState("off");
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault(); // never open or read the file
      depth.current = 0;
      setState("dropped");
      document.getElementById(targetId)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      timer.current = window.setTimeout(() => setState("off"), 3200);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
      window.clearTimeout(timer.current);
    };
  }, [targetId, reduced]);

  return (
    <div className="dz" data-state={state} aria-live="polite">
      <div className="dz-floor dither" aria-hidden="true" />
      <div className="dz-mascot" aria-hidden="true">
        <Mascot mood="interested" size={84} />
      </div>
      <p className="dz-line">{state === "dropped" ? "Cobble does this with your clips, on your iPhone." : state === "over" ? "Drop it. Nothing is uploaded." : ""}</p>
    </div>
  );
}
