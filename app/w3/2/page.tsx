import type { Metadata } from "next";
import Page from "../_2/Page";

export const metadata: Metadata = { title: "Cobble · W3 draft 2", robots: { index: false, follow: false } };

export default function W3Route() {
  return <Page />;
}
