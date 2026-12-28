#!/bin/bash
set -eu -o pipefail

mkdir -p out
function export_film() {
  local master=$1 target=$2 crf=$3
  ffmpeg -v error -y -i "$master" -i sound/morning.flac -map 0:v -map 1:a \
    -map_metadata -1 -threads 5 -c:v libx264 -preset slow -crf "$crf" -pix_fmt yuv420p \
    -profile:v high -level 4.1 -g 50 -maxrate 1580k -bufsize 1950k -x264-params aq-mode=3:aq-strength=0.7 -color_primaries bt709 \
    -colorspace bt709 -color_trc bt709 -c:a aac -ac 2 -ar 48000 -b:a 144k \
    -movflags +faststart -metadata title="The morning call · Olo Heart" \
    -metadata comment="Fictional story. iPhone Simulator with sample data. Edited footage and synthetic narration." \
    -t 45 "$target"
  ls -lh "$target"
}

function export_still() {
  ffmpeg -v error -y -ss "$2" -i "$1" -frames:v 1 -c:v libwebp -quality 89 -compression_level 6 -map_metadata -1 "$3"
}

case "$1" in
wide) export_film scratch/wide.mkv out/their-call.mp4 22 ;;
phone) export_film scratch/phone.mkv out/their-call-phone.mp4 22 ;;
inserts)
  # A continuous six-second extract of the native picker. No inserted pointer.
  ffmpeg -loglevel error -ss 89.24 -i scratch/app.mkv -t 6.24 -an -map_metadata -1 \
    -vf 'scale=804:1748:flags=lanczos,format=yuv420p' -c:v libx264 -crf 15 -threads 4 \
    -profile:v high -level 4.1 -g 50 -movflags +faststart -metadata title="Olo Heart in iPhone Simulator · Sample data" \
    -y out/his-request.mp4
  export_still out/his-request.mp4 3.00 out/his-request.webp
  export_still out/morning.mp4 0.00 out/morning.webp
  ;;
pairs)
  # Two simultaneous views of the story. Use these composites behind the quotes.
  function diptych() {
    ffmpeg -v error -y -ss "$1" -i scratch/wide.mkv -ss "$2" -i scratch/wide.mkv \
      -filter_complex "[0:v]crop=678:1080:$3:0[a];[1:v]crop=678:1080:$4:0[b];[a][b]hstack=inputs=2,scale=1248:994:flags=lanczos,setsar=1[combined]" \
      -map '[combined]' -map_metadata -1 -frames:v 1 -c:v libwebp -quality 84 -compression_level 6 "$5"
  }
  diptych 1.60 6.25 416 922 out/first-call.webp
  diptych 36.24 40.21 586 820 out/written-down.webp
  ;;
*) exit 2 ;;
esac
