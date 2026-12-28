"""Turn RGBA Blender frames into adaptive, reversible WebP sheets and silent films."""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory


def encode(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-threads", "3",
                    "-filter_threads", "3", "-filter_complex_threads", "3", *args], check=True)


def webp(source, file, width):
    encode("-i", source, "-vf", f"scale={width}:-1:flags=lanczos,format=yuva420p",
           "-frames:v", "1", "-c:v", "libwebp", "-quality", "93", "-compression_level", "5", file)


def make(dir, output, label):
    frames = dir/label
    group = label == "family"
    count = 360 if group else 240
    resolution = "1600x1000" if group else "1080x1080"
    cover = frames/("090.png" if group else "000.png")
    still = output/"img"/(label+".webp")
    movie = output/"film"/(label+".mp4")
    webp(cover, output/"motion"/(label+"-poster.webp"), 1600 if group else 864)
    webp(cover, still, 1600 if group else 1280)
    with TemporaryDirectory() as work:
        temp = Path(work)
        for i in range(count):
            j = min(i, count-i)
            source = frames/f"{j if group else round(126*j/120):03d}.png"
            (temp/f"film-{i:03d}.png").symlink_to(source.resolve(strict=True))
        # Lay transparent pixels over a soft, static background at encode time.
        bg = "gradients=size="+resolution+":c0=0xf6faf9:c1=0xd2e9e4:x0=80:y0=0:x1=1050:y1=1100:speed=0.00001"
        encode("-f", "lavfi", "-i", bg, "-frames:v", "1", temp/"paper.png")
        filters = "[0]format=rgba[bg];[1]scale="+resolution.replace("x",":")+":flags=lanczos,format=rgba[fg];"
        filters += "[bg][fg]overlay=shortest=1:format=rgb,format=yuv420p"
        encode("-framerate", "30", "-loop", "1", "-i", temp/"paper.png",
               "-framerate", "30", "-i", temp/"film-%03d.png",
               "-filter_complex", filters, "-frames:v", str(count), "-an", "-c:v", "libx264",
               "-crf", "20" if group else "19", "-preset", "slow", "-g", "30", "-threads", "6",
               "-movflags", "+faststart", movie)
        if not group:
            for i in range(64):
                (temp/f"scroll-{i:02d}.png").symlink_to((frames/f"{2*i:03d}.png").resolve(strict=True))
            encode("-i", temp/"scroll-%02d.png", "-vf",
                   "scale=864:864:flags=lanczos,format=rgba,tile=4x2,format=yuva420p",
                   "-frames:v", "8", "-c:v", "libwebp", "-quality", "86", "-compression_level", "5",
                   "-start_number", "0", output/"motion"/(label+"-turn-%d.webp"))
    encode("-i", movie, "-frames:v", "1", "-q:v", "2", movie.with_suffix(".jpg"))
    info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", movie]))
    assert len(info["streams"]) == 1
    stream = info["streams"][0]
    assert stream["codec_name"] == "h264" and int(stream["nb_frames"]) == count
    assert stream["pix_fmt"] == "yuv420p" and float(stream["duration"]) == count/30
    print("FILM", label, count, stream["duration"], movie.stat().st_size, flush=True)


source, destination, *names = sys.argv[1:]
for folder in ("img", "film", "motion"):
    (Path(destination)/folder).mkdir(exist_ok=True, parents=True)
for name in names:
    make(Path(source), Path(destination), name)
