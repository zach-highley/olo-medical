#!/bin/bash
# Export the two web films from the masters and the finished sound mix.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
for pair in wide:coffee phone:coffee-phone; do
  master=scratch/${pair%%:*}.mkv
  target=out/${pair##*:}.mp4
  ffmpeg -v error -y -i "$master" -i out/coffee.flac -map 0:v -map 1:a -map_metadata -1 -threads 5 \
    -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -profile:v high -level 4.1 -g 50 \
    -maxrate 1580k -bufsize 1950k -x264-params aq-mode=3:aq-strength=0.7 \
    -color_primaries bt709 -colorspace bt709 -color_trc bt709 \
    -c:a aac -ac 2 -ar 48000 -b:a 144k -movflags +faststart \
    -metadata title="Coffee’s on me · Olo Heart" \
    -metadata comment="Fictional story. App scenes are Olo Heart with sample data. Wristband, scale and automatic family alerts are future concepts." \
    -t 60 "$target"
done
