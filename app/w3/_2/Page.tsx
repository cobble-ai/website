import { Download } from "../../v/_shared/Download";
import { Scene, type Cue } from "./Scene";
import "./v2.css";

const CUES: Cue[] = [
  { id: "field", from: 0.07, to: 0.12, tc: "idea", text: "Everything you could make a video about." },
  { id: "ideas", from: 0.13, to: 0.215, tc: "idea", text: "Tell Cobble what happened. It finds the ones worth posting." },
  { id: "list", from: 0.25, to: 0.325, tc: "plan", text: "One of them becomes a plan, shot by shot." },
  { id: "slots", from: 0.38, to: 0.425, tc: "film", text: "Every line gets a place to land." },
  { id: "clips", from: 0.44, to: 0.5, tc: "film", text: "Then you film it. Your clips fill the gaps." },
  { id: "tl", from: 0.55, to: 0.64, tc: "cut", text: "58 shots. Cobble lays them down in order." },
  { id: "check", from: 0.65, to: 0.745, tc: "check", text: "Then it plays the cut against the plan, and tells you what’s off." },
  { id: "post", from: 0.89, to: 0.94, tc: "post", text: "Post it." },
  { id: "weeks", from: 0.95, to: 1.1, tc: "post", text: "Then do it again next week. These are Peter’s last 26." },
];

export default function V2Page() {
  return (
    <div className="v-root n2" id="top">
      <main>
        <Scene
          cues={CUES}
          title={
            <>
              <h1>Watch an idea become a reel.</h1>
              <p>Cobble makes your videos with you: the idea, the plan, the cut, the post.</p>
              <Download id="hero-dl" />
            </>
          }
        />
      </main>
    </div>
  );
}
