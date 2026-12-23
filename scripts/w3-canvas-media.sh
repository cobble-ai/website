#!/bin/bash
# W3: cuts for /w3/4 (and stills for /w3/2) from the raw recordings of Cobble Desktop in
# assets-in/w3-app/ (gitignored). Crops, trims and scaling only.
set -euo pipefail
cd "$(dirname "$0")/.."
R=assets-in/w3-app; O=public/w3/canvas
X="-an -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -movflags +faststart -g 30"
# The Mac app is dark in both modes today, so there is one set.
m=dark
  # A prompt goes in, three angles come back (two real recordings, end to end).
  ffmpeg -nostdin -v error -y -i $R/start-$m.raw.mp4 -t 5.4 -i $R/angles-$m.raw.mp4 -filter_complex \
    "[0]trim=start=1.2,setpts=PTS-STARTPTS,crop=1400:892:740:520,scale=1200:764,setsar=1,fps=30[a];[1]crop=1584:1009:0:330,scale=1200:764,setsar=1,fps=30[b];[a][b]concat=n=2:v=1" $X -crf 24 $O/flow.mp4
  ffmpeg -nostdin -v error -y -ss 4.2 -i $R/script-$m.raw.mp4 -vf "crop=1296:1500:1584:200,scale=1036:-2,fps=30" $X -crf 24 $O/script.mp4
  ffmpeg -nostdin -v error -y -ss 0.9 -i $R/check-$m.raw.mp4 -vf "crop=878:1300:2002:80,scale=780:-2,fps=30" $X -crf 24 $O/check.mp4
  for v in script check; do ffmpeg -nostdin -v error -y -sseof -0.2 -i $O/$v.mp4 -frames:v 1 -q:v 3 $O/$v.jpg; done
  ffmpeg -nostdin -v error -y -ss 1.0 -i $O/flow.mp4 -frames:v 1 -q:v 3 $O/flow.jpg
  for p in angle-cards:angles timeline:timeline; do
    node -e 'require("sharp")(process.argv[1]).webp({quality:88}).toFile(process.argv[2])' $R/stills/${p%%:*}-$m.png $O/ui-${p##*:}.webp
  done
# One still and one short silent clip for each of the seven lines.
i=0; for t in "1.0 1.5" "6.1 1.6" "9.9 1.5" "12.3 1.6" "15.36 1.3" "24.86 1.0" "27.0 0.66"; do set -- $t
  ffmpeg -nostdin -v error -y -ss $1 -t $2 -i public/w3/left/reel.mp4 -an -vf "scale=720:-2" -c:v libx264 -pix_fmt yuv420p -preset slow -crf 25 -movflags +faststart $O/l$i.mp4
  ffmpeg -nostdin -v error -y -i $O/l$i.mp4 -frames:v 1 -q:v 4 $O/l$i.jpg
  ffmpeg -nostdin -v error -y -sseof -0.12 -i $O/l$i.mp4 -frames:v 1 -q:v 4 $O/l${i}e.jpg; i=$((i+1)); done
# The cut Cobble made, whole (it exported this file itself).
ffmpeg -nostdin -v error -y -i assets-in/w3-app/stills/finished-cut.mp4 -an -c:v libx264 -pix_fmt yuv420p -preset slow -crf 26 -movflags +faststart $O/reel.mp4
ffmpeg -nostdin -v error -y -ss 0.4 -i $O/reel.mp4 -frames:v 1 -q:v 3 $O/reel.jpg
# "Making the cut", and only its list for phones.
node -e 'const s=require("sharp"),p=process.argv[1],o=process.argv[2];s(p).extract({left:884,top:140,width:1150,height:640}).webp({quality:88}).toFile(o+"/ui-making.webp");s(p).extract({left:896,top:340,width:700,height:430}).webp({quality:88}).toFile(o+"/ui-making-s.webp")' $R/stills/full-cut-done-$m.png $O
ffmpeg -nostdin -v error -y -ss 7.6 -i assets-in/instagram/DdDyyMxpeB0.mp4 -frames:v 1 -vf "crop=1080:980:0:400,scale=480:-2" -q:v 4 $O/p-day1.jpg
ffmpeg -nostdin -v error -y -ss 9.9 -i assets-in/instagram/DgKvDvxsQDm.mp4 -frames:v 1 -vf "scale=480:-2" -q:v 4 $O/p-demo.jpg
# The three angle cards one by one, for phones.
i=1; for l in 0 488 976; do
  node -e 'require("sharp")(process.argv[1]).extract({left:+process.argv[3],top:50,width:472,height:262}).webp({quality:88}).toFile(process.argv[2])' $R/stills/angle-cards-$m.png $O/ui-angle$i.webp $l; i=$((i+1)); done
