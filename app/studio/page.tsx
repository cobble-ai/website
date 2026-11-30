import type { Metadata } from "next";
import Editor from "@/components/studio/Editor";

export const metadata: Metadata = {
  title: "Cobble",
  description: "A drawn cut inside a pretend editor.",
};

export default function StudioPage() {
  return <Editor />;
}
