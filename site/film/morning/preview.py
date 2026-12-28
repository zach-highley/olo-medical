"""The single silent reveal in the opening, plus the non-moving fallback."""
from pathlib import Path
from rushes import FPS, grade, scale, inplace
import subprocess

Path("out").mkdir(exist_ok=True)
cmd=["ffmpeg","-hide_banner","-loglevel","error","-y","-f","rawvideo","-pix_fmt","bgr24",
     "-s","1280x1000","-r",str(FPS),"-i","-","-vf",
     "scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p","-colorspace","bt709",
     "-color_trc","bt709","-color_primaries","bt709","-c:v","libx264","-threads","5",
     "-preset","medium","-g","50","-crf","21","-map_metadata","-1","-an","-movflags","+faststart",
     "out/morning.mp4"]
with subprocess.Popen(cmd,stdin=subprocess.PIPE) as ffmpeg:
    for i in range(120):
        t=i/FPS
        live=grade(inplace(6620395,3.48+t,13.44+t),"glass")
        ffmpeg.stdin.write(scale(live[:,313:1695],1280,1000).tobytes())
if ffmpeg.returncode:raise ValueError("Preview encoding failed")
