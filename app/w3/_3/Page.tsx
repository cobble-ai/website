import { Download } from "../../v/_shared/Download";
import { Hero } from "./Hero";
import "./v3.css";

export default function V3Page() {
  return (
    <div className="v-root n3" id="top">
      <main>
        <section className="n3-hero" aria-labelledby="h1">
          <Hero />
          <div className="n3-band">
            <h1 id="h1">Your footage, developed.</h1>
            <div>
              <p>Cobble is a video editor. Give it your raw clips and it cuts them into a reel with you.</p>
              <Download id="hero-dl" />
            </div>
          </div>
        </section>
        <div style={{ height: "120vh" }} />
      </main>
    </div>
  );
}
