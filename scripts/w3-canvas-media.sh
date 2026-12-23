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
  # The check, with the picture beside it: his face goes, the b-roll comes. Phones get the two stacked.
  ffmpeg -nostdin -v error -y -ss 0.9 -i $R/v2/check.raw.mp4 -filter_complex "[0:v]fps=20,split[a][b];[b]crop=408:762:1592:280,scale=-2:700,pad=iw+12:ih:0:0:0x121110[v];[a]crop=880:700:2000:88[p];[v][p]hstack" ${X/-g 30/-g 4} -crf 22 $O/check.mp4
  ffmpeg -nostdin -v error -y -ss 0.9 -i $R/v2/check.raw.mp4 -filter_complex "[0:v]fps=20,split[a][b];[a]crop=880:500:2000:88[p];[b]crop=408:300:1592:372,scale=880:-2,pad=880:ih+12:0:12:0x121110[v];[p][v]vstack" ${X/-g 30/-g 4} -crf 22 $O/check-s.mp4
  for v in script check check-s; do ffmpeg -nostdin -v error -y -sseof -0.2 -i $O/$v.mp4 -frames:v 1 -q:v 3 $O/$v.jpg; done
  ffmpeg -nostdin -v error -y -ss 1.0 -i $O/flow.mp4 -frames:v 1 -q:v 3 $O/flow.jpg
# One still and one short silent clip for each of the seven lines.
i=0; for t in "1.0 1.5" "6.1 1.6" "9.9 1.5" "12.3 1.6" "15.36 1.3" "24.86 1.0" "27.0 0.66"; do set -- $t
  ffmpeg -nostdin -v error -y -ss $1 -t $2 -i public/w3/left/reel.mp4 -an -vf "scale=720:-2" -c:v libx264 -pix_fmt yuv420p -preset slow -crf 25 -movflags +faststart $O/l$i.mp4
  ffmpeg -nostdin -v error -y -i $O/l$i.mp4 -frames:v 1 -q:v 4 $O/l$i.jpg
  ffmpeg -nostdin -v error -y -sseof -0.12 -i $O/l$i.mp4 -frames:v 1 -q:v 4 $O/l${i}e.jpg; i=$((i+1)); done
# The cut Cobble made and exported itself: the same file as on /w3/3.
cp public/w3/dev/reel.mp4 $O/reel.mp4; cp public/w3/dev/reel.jpg $O/reel.jpg
# The editor playing the cut. (/w3/3 shows a different recording: one edit by hand.)
ffmpeg -nostdin -v error -y -ss 0.45 -i assets-in/w3-app/v2/play.raw.mp4 -vf "crop=2162:1628:706:160,scale=1440:-2,fps=30" -an -c:v libx264 -pix_fmt yuv420p -preset slow -movflags +faststart -crf 27 -g 60 public/w3/canvas/cut.mp4
ffmpeg -nostdin -v error -y -ss 0.45 -i assets-in/w3-app/v2/play.raw.mp4 -filter_complex "[0:v]fps=30,split[a][b];[a]crop=938:1096:1352:160,scale=900:-2[v];[b]crop=1420:336:1048:1346,scale=900:-2,pad=900:ih+12:0:12:0x121110[t];[v][t]vstack" -an -c:v libx264 -pix_fmt yuv420p -preset slow -movflags +faststart -crf 27 -g 60 public/w3/canvas/cut-s.mp4
for f in cut cut-s; do ffmpeg -nostdin -v error -y -i $O/$f.mp4 -frames:v 1 -q:v 4 $O/$f.jpg; done
ffmpeg -nostdin -v error -y -ss 7.6 -i assets-in/instagram/DdDyyMxpeB0.mp4 -frames:v 1 -vf "crop=1080:980:0:400,scale=480:-2" -q:v 4 $O/p-day1.jpg
ffmpeg -nostdin -v error -y -ss 9.9 -i assets-in/instagram/DgKvDvxsQDm.mp4 -frames:v 1 -vf "scale=480:-2" -q:v 4 $O/p-demo.jpg
