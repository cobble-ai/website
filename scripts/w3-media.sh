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
still Dg4pt1jvIbm 2.05 "$DAY,scale=960:720" day/reel

# --- "I just left school" (27 Oct). 16:9 picture, his captions on it.
LEFT="crop=1080:608:0:656"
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

# --- The app in his hand, same demo. Close on the phone, above the demo's own captions.

# The real app screens, cropped to the part being talked about.
for v in "1-first-cut tl 133 1656 940 772" "4-captions cap 133 710 940 860" "6-export out 133 1486 940 570" "1-first-cut first 133 616 940 1161"; do set -- $v
node -e 'const [s,o,l,t,w,h]=process.argv.slice(1);require("sharp")(`assets-in/appstore/${s}.png`).extract({left:+l,top:+t,width:+w,height:+h}).webp({quality:90}).toFile(`public/w3/ui/${o}.webp`)' $1 $2 $3 $4 $5 $6; done
# Before/after of one line in the app's preview (picture only). All three stop on the same moment.
cut DgKvDvxsQDm 58.8 0.6 "crop=784:588:138:257,scale=900:-2" 21 demo/line-before 15
cut DgKvDvxsQDm 68.72 0.42 "crop=784:588:148:222,scale=900:-2" 21 demo/line-pop 15
cut DgKvDvxsQDm 87.46 0.36 "crop=784:588:148:228,scale=900:-2" 21 demo/line-red 15
for v in before pop red; do ffmpeg -v error -y -sseof -0.05 -i $OUT/demo/line-$v.mp4 -frames:v 1 -q:v 3 $OUT/demo/line-$v.jpg; done

# --- Screens of the app that is in the App Store today (inside of the drawn phone only).
for n in 3-ask-cobble:ask 1-first-cut:editor; do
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
cut DdDyyMxpeB0 29.70 0.92 "crop=1080:850:0:530" 23 dev/glass 6

# The same reel from the kept line on, for the hero of /w3/1.
cut De_zhchzRbR 5.1 23.5 "$LEFT" 27 left/on 15
still De_zhchzRbR 6.0 "$LEFT" left/kept-face

# --- /w3/3: the wall. 48 frames of the 9 Sep reel (its cream title cards left
# out), 3:4 crops with the captions Peter put on them. 8 x 6 cells of 300x400.
W=$(mktemp -d); n=0
for t in 0.6 1.6 2.6 3.3 4.1 4.8 5.4 6.9 7.6 8.3 9.0 9.8 10.6 11.2 11.9 12.6 13.6 14.4 15.0 15.6 16.4 18.9 19.8 22.9 23.2 23.7 24.2 25.0 25.8 26.6 27.3 28.0 28.7 29.8 30.4 31.5 32.6 33.7 34.4 35.0 35.7 36.7 37.6 38.4 40.0 40.9 41.9 42.8; do
  ffmpeg -v error -y -ss $t -i assets-in/instagram/DdDyyMxpeB0.mp4 -frames:v 1 -vf "crop=1080:1440:0:180,scale=300:400" "$W/$(printf %02d $n).png"; n=$((n+1))
done
ffmpeg -v error -y -i "$W/%02d.png" -vf "tile=8x6" -frames:v 1 assets-in/wall.png
node -e 'require("sharp")("assets-in/wall.png").webp({quality:72}).toFile("public/w3/dev/wall.webp")'

# The same sheet at full size, for /w3/2 on wide screens.
ffmpeg -nostdin -v error -y -i public/w3/day/s/%02d.jpg -vf "scale=480:360,tile=8x8" -frames:v 1 -q:v 5 assets-in/sheet-l.jpg
node -e 'require("sharp")("assets-in/sheet-l.jpg").webp({quality:78}).toFile("public/w3/day/sheet-l.webp")'

# /w3/3: the hero clip (reel DdDyyMxpeB0, no captions in the crop), and the Mac
# editor without its chat column (whole, then viewer and timeline for phones).
ffmpeg -nostdin -v error -y -ss 15.69 -i assets-in/instagram/DdDyyMxpeB0.mp4 -frames:v 1 -vf "crop=1080:1200:0:140,scale=1000:1112" -q:v 3 public/w3/dev/chair.jpg
# The same clip with the person's outline stacked under it (found on this Mac, see w3-matte.m), and its strip of frames.
T=$(mktemp -d); mkdir "$T/in" "$T/out"
clang -fobjc-arc -framework Foundation -framework Vision -framework CoreImage -framework CoreGraphics -framework ImageIO scripts/w3-matte.m -o "$T/matte"
ffmpeg -nostdin -v error -y -ss 15.34 -t 1.5 -i assets-in/instagram/DdDyyMxpeB0.mp4 -an -vf "crop=1080:1200:0:140,scale=1000:1112" -r 30 "$T/in/%03d.png"
"$T/matte" "$T/in" "$T/out"
ffmpeg -nostdin -v error -y -framerate 30 -i "$T/in/%03d.png" -framerate 30 -i "$T/out/%03d.png" -filter_complex "[1]scale=500:556,format=gray,erosion,erosion,erosion,erosion,erosion,erosion,erosion,dilation,dilation,dilation,dilation,dilation,dilation,dilation,gblur=1.2,scale=1000:556,format=yuv420p[m];[0]format=yuv420p[p];[p][m]vstack" -c:v libx264 -pix_fmt yuv420p -preset slow -crf 23 -g 15 -movflags +faststart public/w3/dev/chair-cut.mp4
node scripts/w3-strip.mjs "$T/in"

# --- Real recordings for /w3/3: the phone, the Mac editor playing a cut, and the cut it exported.
R=assets-in/w3-app; O=public/w3/dev; V="-an -c:v libx264 -pix_fmt yuv420p -preset slow -movflags +faststart"
# One edit by hand: line 4 runs two seconds long, its end is dragged in, the rest closes up, and it plays over the join.
ffmpeg -nostdin -v error -y -ss 0.3 -i $R/edit/trim-hand.raw.mp4 -vf "crop=2162:1441:706:241,scale=1500:-2,fps=30" $V -crf 26 -g 60 $O/mac.mp4
ffmpeg -nostdin -v error -y -ss 0.3 -i $R/edit/trim-hand.raw.mp4 -filter_complex "[0:v]fps=30,split[a][b];[a]crop=938:1096:1352:160,scale=900:-2[v];[b]crop=938:336:1690:1346,scale=900:-2,pad=900:ih+12:0:12:0x121110[t];[v][t]vstack" $V -crf 27 -g 60 $O/mac-s.mp4
ffmpeg -nostdin -v error -y -ss 0.3 -i $R/v2/export.mp4 -vf "scale=810:-2,fps=30" $V -crf 28 -g 60 $O/reel.mp4
ffmpeg -nostdin -v error -y -f concat -safe 0 -i /tmp/w3-ask.txt $V -crf 21 -g 30 $O/ask.mp4
for f in mac mac-s reel ask; do ffmpeg -nostdin -v error -y -i $O/$f.mp4 -frames:v 1 -q:v 4 $O/$f.jpg; done

# /w3/2: the real Mac app with the "2 days" reel and its six lines in it.
node -e 'require("sharp")("assets-in/w3-app/day/plan-tab-full.png").resize(2400).webp({quality:80}).toFile("public/w3/day/app.webp")'
# The page uses nine of the 58 stills on their own; the rest are only in the sheets.
for f in public/w3/day/s/*.jpg; do case $(basename $f .jpg) in 00|01|04|05|11|12|16|29|41) ;; *) rm $f ;; esac; done
