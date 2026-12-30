"""A single 4.8-second shot for the public Devices page. Requires the cleared sample take."""
from pathlib import Path
import subprocess

import cv2 as cv
import numpy as np

from rushes import FPS, corners, frame, grade, inplace, ramp

PHONE = 6620404
PLATE_IN = 230
PLAN_IN = 8
TAP = 65
LENGTH = 120
SIZE = (1280, 1000)
SCREEN = np.float32([[-8, 54], [1214, 54], [1214, 2588], [-8, 2588]])


def focus():
    # Follow the button at (201, 275) pt, leaving some of the handheld movement.
    centers = []
    for q in corners(PHONE):
        matrix = cv.getPerspectiveTransform(SCREEN, q)
        centers.append(cv.perspectiveTransform(np.float32([[[603, 825]]]), matrix)[0, 0])
    return np.stack(centers)


def camera(points, i):
    k = PLATE_IN + i
    x, y = np.mean(points[k-8:k+9], axis=0)
    movement = ramp(i, 4, TAP - 2)
    lift = ramp(i, TAP + 4, LENGTH - 1)
    zoom = 1.26 + .79 * movement - .18 * lift
    angle = 3 + 19 * movement - 2 * lift
    center = np.array([740 - 15 * movement, 406 + 29 * movement - 26 * lift])
    affine = cv.getRotationMatrix2D((float(x), float(y)), angle, zoom)
    affine[:, 2] += center - (x, y)
    bounds = np.float64([[[0, 0], [1280, 0], [1280, 1000], [0, 1000]]])
    source = cv.transform(bounds, cv.invertAffineTransform(affine))
    assert np.all(source > 2) and np.all(source < [1917, 1077]), (i, source)
    return affine


def picture(points, i):
    # Plate frame 295 and sample frame 73 coincide. No skipped app screens.
    filmed = (PLATE_IN + i) / FPS
    screen = frame("testAPlan", (PLAN_IN + i) / FPS)
    shot = inplace(PHONE, filmed, screen, camera(points, i))
    return grade(shot, "glass")


def main():
    path = Path("out/morning.mp4")
    path.parent.mkdir(parents=True, exist_ok=True)
    points = focus()
    cmd = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-n",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1280x1000", "-r", str(FPS), "-i", "-",
        "-vf", "scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p",
        "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709",
        "-c:v", "libx264", "-threads", "4", "-preset", "slow", "-g", "50",
        "-crf", "25", "-map_metadata", "-1", "-an", "-movflags", "+faststart", str(path),
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ffmpeg:
        for i in range(LENGTH):
            ffmpeg.stdin.write(picture(points, i).tobytes())
    if ffmpeg.returncode:
        raise RuntimeError("Preview encoding failed")
    print(path, LENGTH, "frames", path.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
