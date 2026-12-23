import Link from "next/link";
import { Lost } from "../../_3/Lost";
import "../../_3/v3.css";

export default function Page() {
  return (
    <main className="v-root n3 n3-lost">
      <Lost />
      <div>
        <h1>Signal lost.</h1>
        <p>This page was cut. The rest made it in.</p>
        <Link href="/w3/3">Back to the start</Link>
      </div>
    </main>
  );
}
