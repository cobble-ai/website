import type { Metadata } from "next";
import Page from "../_1/Page";

export const metadata: Metadata = { title: "Cobble · W3 draft 1", robots: { index: false, follow: false } };

export default function W3Route() {
  return (
    <>
      {/* The first paragraph is set in this one: without it the lines rewrap when it lands. */}
      <link rel="preload" href="/fonts/geist-sans-latin-500-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <Page />
    </>
  );
}
