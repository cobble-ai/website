#!/bin/sh
# Tile a moment's frames (00.png …) into one contact sheet: w2-sheet.sh <dir> [cols] [width]
d="$1"; cols="${2:-4}"; w="${3:-480}"
n=$(ls "$d"/[0-9]*.png | wc -l | tr -d ' ')
rows=$(( (n + cols - 1) / cols ))
ffmpeg -nostdin -v error -y -framerate 1 -i "$d/%02d.png" -vf "scale=$w:-2,tile=${cols}x${rows}:padding=6:color=gray" -frames:v 1 "$d/sheet.png"
echo "$d/sheet.png"
