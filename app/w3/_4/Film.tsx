/** A real recording on the canvas. Cobble's Mac app is dark in both modes today,
 *  so it's dark on the light page too. The canvas plays it once when the camera
 *  arrives (data-video, data-at). */
export function Film({ name, w, h, alt }: { name: string; w: number; h: number; alt: string }) {
  return <video src={`/w3/canvas/${name}.mp4`} poster={`/w3/canvas/${name}.jpg`} width={w} height={h} muted playsInline preload="none" aria-label={alt} />;
}
