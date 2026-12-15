import type { CSSProperties, ReactNode } from "react";

// A plain modern iPhone shape. Geometry only: the corner radius, bezel and
// island are sized from the frame's own width, so it stays correct at any
// size. Each version sets the look with CSS variables on .pf:
//   --pf-body    bezel colour            (default #0b0b0c)
//   --pf-edge    thin outer edge colour  (default #2a2a2e)
//   --pf-screen  colour behind the media (default #000)
// The frame's width comes from the version's CSS (width on .pf or its parent).
export function PhoneFrame({
  children,
  className,
  style,
  island = true,
  label,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  island?: boolean;
  label?: string;
}) {
  return (
    <div className={`pf${className ? ` ${className}` : ""}`} style={style} role={label ? "img" : undefined} aria-label={label}>
      <div className="pf-screen">
        {children}
        {island ? <span className="pf-island" aria-hidden /> : null}
      </div>
    </div>
  );
}
