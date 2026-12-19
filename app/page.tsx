import type { Metadata } from "next";
import { landing } from "@/content/landing";
import { HomePage } from "./_home/HomePage";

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

// Rendered per request: the download button depends on the visitor's device.
export const dynamic = "force-dynamic";

export default function Home() {
  return <HomePage />;
}
