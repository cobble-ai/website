// The mascot (docs/design/assets/mascot, copied to /public/v/mascot). Both the
// dark and light files are in the HTML; CSS shows the one for the theme (K7).
// Size picks small files at 96px and below (K6).
export type Mood = "happy" | "focused" | "wow" | "interested" | "sleepy" | "neutral";

export function Mascot({
  mood,
  size,
  className,
  style,
  label,
}: {
  mood: Mood;
  size: number;
  className?: string;
  style?: React.CSSProperties;
  label?: string;
}) {
  const prefix = size <= 96 ? "small-" : "";
  const h = Math.round((size * 198) / 214);
  return (
    <span className={`v-mascot${className ? ` ${className}` : ""}`} style={{ width: size, ...style }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v-m-dark" src={`/v/mascot/${prefix}${mood}.svg`} width={size} height={h} alt="" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="v-m-light" src={`/v/mascot/${prefix}${mood}-light.svg`} width={size} height={h} alt="" decoding="async" loading="lazy" />
    </span>
  );
}
