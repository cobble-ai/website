import type { Metadata } from "next";
import Page from "../_4/Page";

export const metadata: Metadata = { title: "Cobble · W3 draft 4", robots: { index: false, follow: false } };

export default function W3Route() {
  return <Page />;
}
