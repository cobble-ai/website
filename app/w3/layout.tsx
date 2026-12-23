import type { Metadata, Viewport } from "next";
import { THEME_SCRIPT } from "../v/_shared/ThemeToggle";
import "../v/_shared/base.css";
import "./_shared/w3.css";

// Four drafts of the home page, for Peter to compare. Not linked from
// anywhere and not indexed. Brief: prompts/w3-four-directions.md.
export const metadata: Metadata = {
  title: "Cobble · W3 drafts",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
    { media: "(prefers-color-scheme: light)", color: "#F5F4F1" },
  ],
};
export const dynamic = "force-dynamic";

const FONTS = ["/fonts/nunito-latin-900-normal.woff2", "/fonts/geist-sans-latin-400-normal.woff2"];

export default function W3Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      {FONTS.map((href) => (
        <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
      ))}
      {children}
    </>
  );
}
