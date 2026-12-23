import type { Metadata } from "next";
import Page from "../_3/Page";

export const metadata: Metadata = { title: "Cobble · W3 draft 3", robots: { index: false, follow: false } };

export default function W3Route() {
  return <Page />;
}
