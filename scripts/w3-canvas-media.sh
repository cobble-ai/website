#!/bin/bash
# W3: cuts for /w3/4 (and stills for /w3/2) from the raw recordings of Cobble Desktop in
# assets-in/w3-app/ (gitignored). Crops, trims and scaling only.
set -euo pipefail
cd "$(dirname "$0")/.."
R=assets-in/w3-app; O=public/w3/canvas
X="-an -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -movflags +faststart -g 30"
for m in dark light; do
  # A prompt goes in, three angles come back (two real recordings, end to end).
  ffmpeg -v error -y -i $R/start-$m.raw.mp4 -t 5.4 -i $R/angles-$m.raw.mp4 -filter_complex \
    "[0]trim=start=1.2,setpts=PTS-STARTPTS,crop=1400:892:740:520,scale=1200:764,setsar=1,fps=30[a];[1]crop=1584:1009:0:330,scale=1200:764,setsar=1,fps=30[b];[a][b]concat=n=2:v=1" $X -crf 24 $O/flow-$m.mp4
  ffmpeg -v error -y -ss 4.2 -i $R/script-$m.raw.mp4 -vf "crop=1296:1500:1584:200,scale=1036:-2,fps=30" $X -crf 24 $O/script-$m.mp4
  ffmpeg -v error -y -ss 0.9 -i $R/check-$m.raw.mp4 -vf "crop=878:1300:2002:80,scale=780:-2,fps=30" $X -crf 24 $O/check-$m.mp4
  ffmpeg -v error -y -i $R/done-$m.raw.mp4 -vf "crop=2160:1560:400:100,scale=1440:-2,fps=30" $X -crf 25 $O/done-$m.mp4
  for v in script check done; do ffmpeg -v error -y -sseof -0.2 -i $O/$v-$m.mp4 -frames:v 1 -q:v 3 $O/$v-$m.jpg; done
  ffmpeg -v error -y -ss 1.0 -i $O/flow-$m.mp4 -frames:v 1 -q:v 3 $O/flow-$m.jpg
  for p in angle-cards:angles timeline:timeline; do
    node -e 'require("sharp")(process.argv[1]).webp({quality:88}).toFile(process.argv[2])' $R/stills/${p%%:*}-$m.png $O/ui-${p##*:}-$m.webp
  done
done
i=0; for t in 1.5 6.5 11.3 12.7 15.5 24.4 27.3; do ffmpeg -v error -y -ss $t -i public/w3/left/reel.mp4 -frames:v 1 -vf "scale=640:-2" -q:v 4 $O/l$i.jpg; i=$((i+1)); done
ffmpeg -v error -y -ss 7.6 -i assets-in/instagram/DdDyyMxpeB0.mp4 -frames:v 1 -vf "crop=1080:980:0:400,scale=480:-2" -q:v 4 $O/p-day1.jpg
ffmpeg -v error -y -ss 9.9 -i assets-in/instagram/DgKvDvxsQDm.mp4 -frames:v 1 -vf "scale=480:-2" -q:v 4 $O/p-demo.jpg
# The three angle cards one by one, for phones.
for m in dark light; do i=1; for l in 0 488 976; do
  node -e 'require("sharp")(process.argv[1]).extract({left:+process.argv[3],top:50,width:472,height:262}).webp({quality:88}).toFile(process.argv[2])' $R/stills/angle-cards-$m.png $O/ui-angle$i-$m.webp $l; i=$((i+1)); done; done
