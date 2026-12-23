import type { Metadata } from "next";
import Page from "../../_board/Page";

export const metadata: Metadata = { title: "Cobble · live board", robots: { index: false, follow: false } };

export default function W3Route() {
  return <Page />;
}
