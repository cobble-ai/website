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
cut DgKvDvxsQDm 9.30 4.60 "$P" 25 demo/pile
cut DgKvDvxsQDm 26.55 4.30 "$P" 25 demo/add
cut DgKvDvxsQDm 31.05 3.30 "$P" 25 demo/asks
cut DgKvDvxsQDm 34.42 6.30 "$P" 25 demo/cut
cut DgKvDvxsQDm 53.6 6.8 "$P" 25 demo/yellow
still DgKvDvxsQDm 9.9 "$P" demo/pile
still DgKvDvxsQDm 28.6 "$P" demo/add
still DgKvDvxsQDm 31.9 "$P" demo/asks
still DgKvDvxsQDm 36.2 "$P" demo/cut
still DgKvDvxsQDm 59.4 "$P" demo/yellow
# Before/after of one line in the app's preview (picture only).
cut DgKvDvxsQDm 66.42 1.78 "crop=1060:596:10:246" 23 demo/line-before 15
cut DgKvDvxsQDm 68.70 1.72 "crop=1060:596:10:220" 23 demo/line-pop 15
cut DgKvDvxsQDm 87.40 1.75 "crop=1060:596:10:226" 23 demo/line-red 15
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
cut DdDyyMxpeB0 6.84 1.76 "crop=1080:980:0:400" 23 dev/globe 6
cut DdDyyMxpeB0 29.70 1.04 "crop=1080:850:0:530" 23 dev/glass 6

# The same reel from the kept line on, for the hero of /w3/1.
cut De_zhchzRbR 5.1 23.5 "$LEFT" 27 left/on 15
still De_zhchzRbR 6.0 "$LEFT" left/kept-face
