import Link from "next/link";
import "./_index/index.css";

export const metadata = { title: "Cobble · W2 variants" };

// Peter only: the three variants side by side, each live at phone size.
const VARIANTS = [
  { n: 1, name: "Try it", angle: "You press one button and watch your plan become the cut." },
  { n: 2, name: "The timeline", angle: "The page is a reel: scroll is the playhead, and the clips snap into the plan." },
  { n: 3, name: "Proof", angle: "One real reel, its real plan and its real numbers, side by side." },
  { n: 4, name: "The script (wildcard)", angle: "The page is the plan in giant type; each line builds its clip out of characters as you scroll." },
];

export default function VIndex() {
  return (
    <main className="v-root vi">
      <h1 className="vi-h1">Three directions for the home page, plus a wildcard</h1>
      <p className="vi-lede">
        Each one is live below at iPhone size. Open it full screen to see desktop. The report is
        reference/w2-report.md.
      </p>
      <ol className="vi-row">
        {VARIANTS.map((v) => (
          <li key={v.n} className="vi-card">
            <h2 className="vi-name">
              {v.n} · {v.name}
            </h2>
            <p className="vi-angle">{v.angle}</p>
            <div className="vi-frame">
              <iframe src={`/v/${v.n}`} title={`Variant ${v.n}, ${v.name}, at iPhone size`} loading="lazy" width={390} height={844} />
            </div>
            <Link className="vi-open" href={`/v/${v.n}`}>
              Open variant {v.n}
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
