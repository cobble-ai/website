#!/bin/bash
# W3: makes every web-ready cut in public/w3/ from the raw reels in assets-in/instagram/
# (gitignored) and the public App Store screenshots in assets-in/appstore/.
# Trims and crops to the picture only. No filters, no colour changes, no sound.
set -euo pipefail
cd "$(dirname "$0")/.."
IG=assets-in/instagram; OUT=public/w3
mkdir -p $OUT/{day,left,raw,demo,street,ui}
X="-an -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -movflags +faststart"
cut(){ # src start dur filter crf out [gop]
  ffmpeg -v error -y -ss "$2" -t "$3" -i "$IG/$1.mp4" -vf "$4" $X -crf "$5" -g "${7:-50}" "$OUT/$6.mp4"
}
still(){ # src time filter out
  ffmpeg -v error -y -ss "$2" -i "$IG/$1.mp4" -frames:v 1 -vf "$3" -q:v 4 "$OUT/$4.jpg"
}

# --- "Pov: your app launches in 2 days" (13 Dec). 4:3 picture, no text on it.
DAY="crop=1064:798:8:566"
cut Dg4pt1jvIbm 0 16.0 "$DAY,scale=960:720" 24 day/reel 12
cut Dg4pt1jvIbm 0 16.0 "$DAY,scale=480:360" 28 day/reel-s 12
still Dg4pt1jvIbm 2.05 "$DAY,scale=960:720" day/reel

# --- "I just left school" (27 Oct). 16:9 picture, his captions on it.
LEFT="crop=1080:608:0:656"
cut De_zhchzRbR 0 28.6 "$LEFT" 24 left/reel 15
cut De_zhchzRbR 5.1 2.70 "$LEFT" 22 left/kept 15
still De_zhchzRbR 6.9 "$LEFT" left/kept
still De_zhchzRbR 1.6 "$LEFT" left/reel

# --- The raw footage of that reel, from his own demo (25 Nov): one line, five fumbles.
# Cropped above the demo's captions and beside its label.
RAW="crop=850:850:212:0"
i=1
for s in "19.32 1.14" "20.54 0.70" "21.30 0.56" "21.94 1.02" "23.03 0.47"; do
  set -- $s
  cut DgKvDvxsQDm $1 $2 "$RAW,scale=640:640" 23 raw/f$i 15
  still DgKvDvxsQDm "$(python3 -c "print($1+$2*0.45)")" "$RAW,scale=640:640" raw/f$i
  i=$((i+1))
done

# --- The app in his hand, same demo.
P="scale=900:900"
cut DgKvDvxsQDm 26.55 4.30 "$P" 25 demo/add
cut DgKvDvxsQDm 31.05 3.30 "$P" 25 demo/asks
cut DgKvDvxsQDm 34.42 6.30 "$P" 25 demo/cut
still DgKvDvxsQDm 28.6 "$P" demo/add
still DgKvDvxsQDm 31.9 "$P" demo/asks
still DgKvDvxsQDm 36.2 "$P" demo/cut
# Before/after of one line in the app's preview (picture only).
cut DgKvDvxsQDm 66.42 1.3 "crop=1060:596:10:246" 23 demo/line-before 15
cut DgKvDvxsQDm 68.70 1.3 "crop=1060:596:10:220" 23 demo/line-pop 15
cut DgKvDvxsQDm 87.40 1.3 "crop=1060:596:10:226" 23 demo/line-red 15
still DgKvDvxsQDm 67.3 "crop=1060:596:10:246" demo/line-before
still DgKvDvxsQDm 69.3 "crop=1060:596:10:220" demo/line-pop
still DgKvDvxsQDm 88.32 "crop=1060:596:10:226" demo/line-red

# --- Screens of the app that is in the App Store today (inside of the drawn phone only).
for n in 1-first-cut:editor 2-best-takes:ready 3-ask-cobble:ask 4-captions:captions 5-your-style:style 6-export:export; do
  node -e 'require("sharp")(process.argv[1]).extract({left:133,top:470,width:940,height:2036}).webp({quality:86}).toFile(process.argv[2])' "assets-in/appstore/${n%%:*}.png" "$OUT/ui/${n##*:}.webp"
done

# --- Every shot of the "2 days" reel: one frame each (middle of the shot), and one sheet of all of them.
python3 - <<'PY'
import subprocess, json
cuts=[0,.48,.84,1.16,1.52,1.84,2.16,2.4,2.68,2.92,3.4,3.8,4.04,4.28,4.6,4.88,5.36,5.6,5.84,6.12,6.36,6.6,6.84,7.12,7.32,7.56,7.8,8.04,8.28,8.76,9,9.24,9.72,9.92,10.12,10.56,10.92,11.08,11.28,11.48,11.88,12.08,12.28,12.48,12.68,12.88,13.08,13.48,13.68,13.88,14.08,14.28,14.48,14.68,14.88,15.36,15.68,15.88]
shots=[]
import os
os.makedirs("public/w3/day/s",exist_ok=True)
for i,a in enumerate(cuts):
    b=cuts[i+1] if i+1<len(cuts) else 16.0
    t=a+(b-a)*0.55
    subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{t:.3f}","-i","assets-in/instagram/Dg4pt1jvIbm.mp4","-frames:v","1","-vf","crop=1064:798:8:566,scale=480:360","-q:v","4",f"public/w3/day/s/{i:02d}.jpg"],check=True)
    shots.append([round(a,2),round(b,2)])
subprocess.run(["ffmpeg","-v","error","-y","-i","public/w3/day/s/%02d.jpg","-vf","scale=256:192,tile=8x8","-frames:v","1","-q:v","4","public/w3/day/sheet.jpg"],check=True)
print("export const DAY_CUTS =",json.dumps(cuts))
PY
echo cuts done

# --- "Serial underachiever" (9 Sep), for /w3/3: the globe and the magnifying glass.
# Cropped to the part of the picture with no captions on it.
mkdir -p $OUT/dev
cut DdDyyMxpeB0 29.70 1.04 "crop=1080:850:0:530" 23 dev/glass 6

# The same reel from the kept line on, for the hero of /w3/1.
cut De_zhchzRbR 5.1 23.5 "$LEFT" 27 left/on 15
still De_zhchzRbR 6.0 "$LEFT" left/kept-face

# --- /w3/3: the wall. 48 frames of the 9 Sep reel (its cream title cards left
# out), 3:4 crops with the captions Peter put on them. 8 x 6 cells of 240x320.
W=$(mktemp -d); n=0
for t in 0.6 1.6 2.6 3.3 4.1 4.8 6.9 7.6 8.3 9.0 9.8 10.6 11.2 11.9 12.6 13.6 14.4 15.0 15.6 16.4 18.9 19.8 20.6 21.4 22.3 23.2 24.2 25.0 25.8 26.6 27.3 28.0 28.7 29.8 30.4 31.5 32.6 33.7 34.4 35.0 35.7 36.7 37.6 38.4 40.0 40.9 41.9 42.8; do
  ffmpeg -v error -y -ss $t -i assets-in/instagram/DdDyyMxpeB0.mp4 -frames:v 1 -vf "crop=1080:1440:0:180,scale=240:320" "$W/$(printf %02d $n).png"; n=$((n+1))
done
ffmpeg -v error -y -i "$W/%02d.png" -vf "tile=8x6" -frames:v 1 -q:v 5 public/w3/dev/wall.jpg
# The reel the founders say was edited in Cobble (public/hero/main.mp4), cropped to its two phones.
ffmpeg -v error -y -ss 1.3 -t 14 -i public/hero/main.mp4 -an -vf "crop=720:760:0:130" -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart -g 30 public/w3/dev/out.mp4
ffmpeg -v error -y -ss 0.05 -i public/w3/dev/out.mp4 -frames:v 1 -q:v 4 public/w3/dev/out.jpg
# The two edits of one line, at the moment they rest on.
for a in pop red; do ffmpeg -v error -y -ss 0.22 -i public/w3/demo/line-$a.mp4 -frames:v 1 -q:v 3 public/w3/dev/$a.jpg; done

# The same sheet at full size, for /w3/2 on wide screens.
ffmpeg -nostdin -v error -y -i public/w3/day/s/%02d.jpg -vf "scale=480:360,tile=8x8" -frames:v 1 -q:v 5 assets-in/sheet-l.jpg
node -e 'require("sharp")("assets-in/sheet-l.jpg").webp({quality:78}).toFile("public/w3/day/sheet-l.webp")'

# /w3/3: the hero clip (reel DdDyyMxpeB0, no captions in the crop), and the Mac
# editor without its chat column (whole, then viewer and timeline for phones).
ffmpeg -nostdin -v error -y -ss 15.34 -t 1.5 -i assets-in/instagram/DdDyyMxpeB0.mp4 -an -vf "crop=1080:1200:0:140,scale=1000:-2" -c:v libx264 -pix_fmt yuv420p -preset slow -crf 22 -g 15 -movflags +faststart public/w3/dev/chair.mp4
ffmpeg -nostdin -v error -y -ss 0.35 -i public/w3/dev/chair.mp4 -frames:v 1 -q:v 3 public/w3/dev/chair.jpg
node -e 'const s=require("sharp"),p="assets-in/w3-app/stills/full-editor-dark.png",c=(l,t,w,h,o)=>s(p).extract({left:l,top:t,width:w,height:h}).webp({quality:86}).toFile("public/w3/dev/"+o+".webp");c(706,160,2162,1628,"mac");c(1352,160,938,1096,"mac-view");c(1048,1346,1420,336,"mac-line")'
