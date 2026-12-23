"use client";

/** A real recording on the canvas, in the page's colour mode. The canvas plays
 *  it once when the camera arrives (data-video, data-at). */
import { useTheme } from "../_shared/hooks";

export function Film({ name, w, h, alt }: { name: string; w: number; h: number; alt: string }) {
  const theme = useTheme();
  return <video key={theme} src={`/w3/canvas/${name}-${theme}.mp4`} poster={`/w3/canvas/${name}-${theme}.jpg`} width={w} height={h} muted playsInline preload="none" aria-label={alt} />;
}
