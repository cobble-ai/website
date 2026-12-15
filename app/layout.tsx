import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { landing } from "@/content/landing";
import "./globals.css";

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "600", "800"],
});

const title = landing.meta.title;
const description = landing.meta.description;

const previewImage = {
  url: "/og-preview.jpg",
  width: 1200,
  height: 630,
  alt: "Cobble logo",
};

export const metadata: Metadata = {
  // www is the canonical host: cobble.video 308-redirects to it, and crawlers
  // won't follow a redirect for a preview image.
  metadataBase: new URL("https://www.cobble.video"),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "Cobble",
    images: [previewImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [previewImage.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolageGrotesque.variable} h-full antialiased`}
      style={{ ["--font-jetbrains" as string]: "ui-monospace" } as React.CSSProperties}
    >
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        {/* intro-pending holds the old home page's reveals until its intro has
            played; that page now lives at /classic, so only it gets the class. */}
        <script
          dangerouslySetInnerHTML={{
            __html: '(function(){var d=document.documentElement;d.classList.add("js");if(location.pathname==="/classic"&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){d.classList.add("intro-pending")}})()',
          }}
        />
        {children}
      </body>
    </html>
  );
}
