import type { Metadata } from "next";
import Page from "../_1/Page";

export const metadata: Metadata = { title: "Cobble · W3 draft 1", robots: { index: false, follow: false } };

export default function W3Route() {
  return <Page />;
}
