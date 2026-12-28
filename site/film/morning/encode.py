"""Offline, frame-accurate editing. Run in the project root described in README."""
import sys
from pathlib import Path
import subprocess
import time
from cut import film, DURATION, FPS

def render(name, tall, start=0, length=DURATION):
    w,h=(1080,1920) if tall else (1920,1080)
    target=Path("scratch")/(name+".mkv")
    encode = ["ffmpeg","-y","-hide_banner","-loglevel","error",
              "-f","rawvideo","-pix_fmt","bgr24","-s",f"{w}x{h}","-r",str(FPS),"-i","-",
              "-vf","scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p",
              "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",
              "-c:v","libx264","-threads","4","-crf","12","-g","25","-preset","veryfast",
              "-an","-map_metadata","-1",str(target)]
    tick=time.monotonic()
    with subprocess.Popen(encode,stdin=subprocess.PIPE) as proc:
        for index in range(round(start*FPS),round((start+length)*FPS)):
            t=index/FPS
            result=film(w,h,t)
            assert result.shape==(h,w,3)
            proc.stdin.write(result.tobytes())
            if index%50==0:
                print(name,t,"after",round(time.monotonic()-tick,1),flush=True)
    if proc.returncode:
        raise ValueError("Interrupted encode")
    print(name,"done",round(time.monotonic()-tick,2),flush=True)

if __name__=="__main__":
    for variant in sys.argv[1:] or ["wide","phone"]:
        if variant not in ("wide","phone"):
            raise ValueError("Select wide or phone")
        render(variant,variant=="phone")
