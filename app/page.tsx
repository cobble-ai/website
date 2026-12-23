import type { Metadata, Viewport } from "next";
import { landing } from "@/content/landing";
import BoardPage from "./_board/Page";
import { THEME_SCRIPT } from "./v/_shared/ThemeToggle";
import "./v/_shared/base.css";

// Link-preview card for the home page. Absolute URL on www (the host that
// doesn't redirect) so X, iMessage, WhatsApp, Slack and LinkedIn fetch it.
// Bump ?v= when the image changes so they drop their cached copy.
const { title: shareTitle, description: shareDescription, imageAlt } = landing.share;
const shareImage = {
  url: "https://www.cobble.video/og-brand-v2.png?v=3",
  width: 1200,
  height: 630,
  alt: imageAlt,
};

export const metadata: Metadata = {
  description: shareDescription,
  openGraph: {
    title: shareTitle,
    description: shareDescription,
    url: "https://www.cobble.video",
    type: "website",
    siteName: "Cobble",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage],
  },
};

// The browser bar matches the page in both colour modes.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
    { media: "(prefers-color-scheme: light)", color: "#F5F4F1" },
  ],
};

// Rendered per request: the download button depends on the visitor's device.
export const dynamic = "force-dynamic";

// The home page is the board (picked by Peter, 24 Dec 2026). The one before it, "The timeline",
// is still in app/v/_2/, and the first one in app/_home/. Neither is used here.
const FIRST_SCREEN_FONTS = ["/fonts/nunito-latin-900-normal.woff2", "/fonts/geist-sans-latin-400-normal.woff2"];

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      {FIRST_SCREEN_FONTS.map((href) => (
        <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
      ))}
      <BoardPage />
    </>
  );
}
