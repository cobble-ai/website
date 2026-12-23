# The 13 clips of Peter's leaving-school project as Cobble on a Mac had them
# (assets-in/w3-app/v2/source), and the cut it made. Writes one sheet of stills
# (public/w3/dev/clips.webp) and app/w3/_3/clips.ts. Crops and scaling only.
import json, os, subprocess as sp, random
IG = "assets-in/instagram/"
TALK = {"1402": (0, 121, 198, 684), "1403": (151, 233, 48, 684), "1404": (267, 348, 396, 684), "1405": (394, 424, 310, 342),
        "1406": (433, 479, 369, 342), "1407": (558, 599, 198, 684), "1408": (720, 797, 198, 684), "1409": (798, 826, 369, 342)}
AT = {"1402": .3, "1403": .5, "1404": .62, "1405": .5, "1406": .5, "1407": .5, "1408": .45, "1409": .4}
BROLL = {"1411": [(5,11),(134,139),(115,121),(12,20),(29,37),(38,45),(46,53),(302,306),(60,66),(54,59),(146,152),(107,114),(153,158),(195,199),(67,72)],
 "1414": [(287,291),(95,100),(342,346),(268,272),(273,276),(122,125),(277,281),(140,145),(362,366),(297,301),(384,391),(322,326),(397,404)],
 "1415": [(302,306),(347,351),(352,356),(372,376),(107,114),(195,200),(46,53),(54,59),(317,321),(146,152),(327,331),(207,212),(248,252),(357,361)],
 "1412": [(302,306),(46,53),(189,194),(243,247),(248,252),(287,291),(317,321),(372,376),(352,361),(60,66)],
 "1413": [(73,79),(80,84),(101,106),(159,164),(219,224),(207,212),(327,331),(367,371),(225,230),(253,263),(397,406)]}
tracks = json.load(open("assets-in/w3-app/v2/rects.json"))["tracks"]
W, H = 288, 216
shots = [("t", k) for k in TALK]
for ps in BROLL.values():
    for a, b in ps:
        if ("b", a, b) not in shots and not any(s[0] == "b" and s[1] == a for s in shots): shots.append(("b", a, b))
talk, rest = shots[:8], shots[8:]
random.Random(4).shuffle(rest)
# The talking clips spread through the wall; the one it left out sits where it can be seen.
order = []
spots = {1: "1402", 6: "1404", 11: "1408", 15: "1407", 18: "1403", 23: "1406", 30: "1409", 35: "1405"}
while rest or len(order) in spots: order.append(("t", spots[len(order)]) if len(order) in spots else rest.pop())
os.makedirs("assets-in/t/clips", exist_ok=True)
for i, s in enumerate(order):
    if s[0] == "t":
        a, b, x, w = TALK[s[1]]
        cx = min(270, max(0, x + w // 2 - 405))
        src, t, vf = "De_zhchzRbR", (a + (b - a) * AT[s[1]]) / 30, f"crop=810:608:{cx}:656"
    else:
        src, t, vf = "Dg4pt1jvIbm", (s[1] + s[2]) / 2 / 25, "crop=1064:798:8:566"
        if s[1] == 302: vf = "crop=720:540:180:686"
    sp.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", f"{IG}{src}.mp4", "-frames:v", "1", "-vf", f"{vf},scale={W}:{H}", f"assets-in/t/clips/{i:02d}.png"], check=True)
sp.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "assets-in/t/clips/%02d.png", "-vf", "tile=8x7", "-frames:v", "1", "assets-in/t/clips.png"], check=True)
sp.run(["node", "-e", 'require("sharp")("assets-in/t/clips.png").webp({quality:74}).toFile("public/w3/dev/clips.webp")'], check=True)
idx = {s[1]: i for i, s in enumerate(order)}
main = [[c["start"], c["dur"], idx[c["file"][4:8]]] for c in tracks["Main"]]
over = []
for c in tracks["B-roll"]:
    t = 0
    for a, b in BROLL[c["file"][4:8]]:
        n = (b - a + 1) / 25
        if t < c["dur"] - 0.02: over.append([round(c["start"] + t, 2), round(min(n, c["dur"] - t), 2), idx[a]])
        t += n
open("app/w3/_3/clips.ts", "w").write(f"""// Written by scripts/w3-clips.py from the real project: which still is which clip,
// and where Cobble put each one. [start, length, still]
export const STILLS = {len(order)};
export const OUT = {idx["1407"]}; // "So if my startup fails," is the one it left out
export const SECONDS = {tracks["Main"][-1]["start"] + tracks["Main"][-1]["dur"]:.2f};
export const MAIN: readonly [number, number, number][] = {json.dumps(main)};
export const OVER: readonly [number, number, number][] = {json.dumps(over)};
""")
