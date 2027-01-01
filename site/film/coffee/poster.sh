#!/bin/bash
# A phone at each end of the call. Keep their eyes level in the narrow crop.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
ffmpeg -nostdin -v error -y \
  -threads 2 -ss 6.48 -i source/respond.mp4 \
  -threads 2 -ss 16.76 -i source/pickup.mp4 \
  -filter_complex "
    [0:v]crop=382:956:756:66,
      curves=all='0/0.015 .25/.32 .5/.61 .75/.86 1/1',eq=saturation=1.05,
      scale=560:1402:flags=lanczos[west];
    [1:v]crop=432:1080:500:0,
      curves=all='0/0.01 .10/.15 .25/.395 .5/.63 .75/.84 1/1',eq=saturation=1.06,
      scale=562:1402:flags=lanczos[east];
    [west][east]hstack,setsar=1,format=yuv420p" \
  -map_metadata -1 -frames:v 1 -c:v libwebp -quality 86 -compression_level 6 out/together.webp
