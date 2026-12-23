/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { ThemeToggle } from "../v/_shared/ThemeToggle";
import "./_index/index.css";

export const metadata: Metadata = { title: "Cobble · five drafts of the home page", robots: { index: false, follow: false } };

const DRAFTS = [
  { n: 5, name: "The board", when: "For the Desktop launch", angle: "Drafts 2 and 4 together. One line runs from your reels and camera roll to the next post. Scroll to follow it, or take hold of the board.", first: "Open it on a computer first, in dark mode. Scroll to the end, then drag and zoom." },
  { n: 1, name: "Now", when: "Could go live today", angle: "The iPhone editor, as it is. Six tries at one line go in, the good one becomes the reel.", first: "Open it on your phone first, in dark mode. Watch the strip at the top." },
  { n: 2, name: "Scroll film", when: "For the Desktop launch", angle: "One camera move from an idea, through the real app, to a posted reel. Your scroll is the play button.", first: "Open it on a computer first, in dark mode. Scroll slowly." },
  { n: 3, name: "Rendered in characters", when: "For the Desktop launch", angle: "Real footage drawn as characters. You develop it into the clean picture.", first: "Open it on a computer first, in light mode. Move over the picture." },
  { n: 4, name: "The canvas", when: "For the Desktop launch", angle: "One big canvas. Press a prompt, then follow the line to a finished reel.", first: "Open it on a computer first, in dark mode. Press the first prompt, then scroll." },
];

function Shot({ n, w, h, alt }: { n: number; w: 1440 | 375; h: number; alt: string }) {
  const src = (m: string) => `/w3/index/${n}-${w}-${m}.webp`;
  return (
    <>
      <img className="ix-dark" src={src("dark")} width={w} height={h} alt={alt} />
      <img className="ix-light" src={src("light")} width={w} height={h} alt="" loading="lazy" />
    </>
  );
}

export default function W3Index() {
  return (
    <main className="v-root ix">
      <header>
        <h1>Five drafts of the home page</h1>
        <p>None of these are linked from the site, and search engines are told to skip them.</p>
        <ThemeToggle className="ix-theme" />
      </header>
      <ol>
        {DRAFTS.map((d) => (
          <li key={d.n}>
            <a href={`/w3/${d.n}`} aria-label={`Open draft ${d.n}: ${d.name}`}>
              <span className="ix-pics">
                <Shot n={d.n} w={1440} h={900} alt={`First screen of draft ${d.n} on a computer`} />
                <span>
                  <Shot n={d.n} w={375} h={812} alt={`First screen of draft ${d.n} on a phone`} />
                </span>
              </span>
              <strong>
                {d.n}. {d.name}
              </strong>
            </a>
            <p>{d.angle}</p>
            <p className="ix-muted">{d.first}</p>
            <p className="ix-muted">{d.when}.</p>
          </li>
        ))}
      </ol>
    </main>
  );
}
