import type { Metadata, Viewport } from "next";
import { THEME_SCRIPT } from "./_shared/ThemeToggle";
import "./_shared/base.css";

// W2 variants: for Peter to compare. Never indexed.
export const metadata: Metadata = {
  title: "Cobble: variants",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
    { media: "(prefers-color-scheme: light)", color: "#F5F4F1" },
  ],
};

const FIRST_SCREEN_FONTS = ["/fonts/nunito-latin-900-normal.woff2", "/fonts/geist-sans-latin-400-normal.woff2"];

export default function VLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      {FIRST_SCREEN_FONTS.map((href) => (
        <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
      ))}
      {children}
    </>
  );
}
