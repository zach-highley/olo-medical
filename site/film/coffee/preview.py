"""Mia taps Call Dad. Tom picks up. A 4.8-second teaser for the Devices page."""
from pathlib import Path
import subprocess

import cv2 as cv
import numpy as np

from rushes import FPS, corners, grade, inplace, ramp
from sharing import screen
from locations import live

PHONE = 6620404
PLATE_IN = 47
TAP = 59
LENGTH = 120
SIZE = (1280, 1000)
SCREEN = np.float32([[-8, 54], [1214, 54], [1214, 2588], [-8, 2588]])


def focus():
    # Follow the button at (201, 412) pt, leaving some of the handheld movement.
    centers = []
    for q in corners(PHONE):
        matrix = cv.getPerspectiveTransform(SCREEN, q)
        centers.append(cv.perspectiveTransform(np.float32([[[603, 1236]]]), matrix)[0, 0])
    return np.stack(centers)


def camera(points, i):
    k = PLATE_IN + i
    x, y = np.mean(points[k-8:k+9], axis=0)
    movement = ramp(i, 4, TAP - 2)
    lift = ramp(i, TAP + 4, LENGTH - 1)
    zoom = 1.45 + .59 * movement - .10 * lift
    angle = 3 + 19 * movement - 2 * lift
    center = np.array([749 - 15 * movement, 563 + 63 * movement - 24 * lift])
    affine = cv.getRotationMatrix2D((float(x), float(y)), angle, zoom)
    affine[:, 2] += center - (x, y)
    bounds = np.float64([[[0, 0], [1280, 0], [1280, 1000], [0, 1000]]])
    source = cv.transform(bounds, cv.invertAffineTransform(affine))
    assert np.all(source > 2) and np.all(source < [1917, 1077]), (i, source)
    return affine


def picture(points, i):
    if i >= 72:
        return live("pickup",3.28+(i-72)/FPS*1.21,*SIZE,"east",.452,.473,1.12)
    filmed = (PLATE_IN + i) / FPS
    shot = inplace(PHONE, filmed, screen("alert"), camera(points, i))
    return grade(shot, "glass")


def main():
    path = Path("out/check-on-dad.mp4")
    path.parent.mkdir(parents=True, exist_ok=True)
    points = focus()
    cmd = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-n",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1280x1000", "-r", str(FPS), "-i", "-",
        "-vf", "scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p",
        "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709",
        "-c:v", "libx264", "-threads", "4", "-preset", "slow", "-g", "50",
        "-crf", "26", "-map_metadata", "-1", "-an", "-movflags", "+faststart", str(path),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ffmpeg:
        for i in range(LENGTH):
            shot = picture(points, i)
            if i == 42:
                assert cv.imwrite('out/check-on-dad.webp',shot,[cv.IMWRITE_WEBP_QUALITY,80])
            ffmpeg.stdin.write(shot.tobytes())
    if ffmpeg.returncode:
        raise RuntimeError("Preview encoding failed")
    print(path, LENGTH, "frames", path.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
