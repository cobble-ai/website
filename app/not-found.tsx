/* eslint-disable @next/next/no-img-element -- the mascot is a small local SVG */
import Link from "next/link";
import "./_home/brand.css";
import "./not-found.css";

// 404 in brand v2: the sleepy mascot sitting on the card's top edge, and one
// way out (the home page).
export default function NotFound() {
  return (
    <main className="nf">
      <div className="nf-card">
        <img className="nf-mascot" src="/brand/mascot/sleepy-large.svg" alt="" width={404} height={340} />
        <h1 className="nf-title">This page isn&apos;t here.</h1>
        <p className="nf-text">The link may be old, or mistyped.</p>
        <Link className="nf-home" href="/">
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
