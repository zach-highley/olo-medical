"""TEST all 181 encoded frames showing the pairing field. Read only the public videos."""
from pathlib import Path
import sys

import cv2 as cv
import numpy as np

SITE = Path(__file__).resolve().parents[2] / "site"
sys.path.insert(0, str(SITE / "film/coffee"))
from macro import project
from rushes import ramp

cv.setNumThreads(3)


def area(frame, index):
    """Project the inside of the entry field onto a constant grid."""
    h, w = frame.shape[:2]
    if w == 804:
        transform = np.diag([2., 2., 1.])
    else:
        tall = h > w
        slide = ramp(index / 25, 6.35, 8.3)
        ratio = .972 if tall else .483 + .015 * slide
        cx = 201 if tall else 201 - .211 * 402 / ratio
        cy = 429 if tall else 412 - 23 * slide
        transform = project(w, h, ratio, cx, cy, -.16, .01)
    src = np.float64([[1/3, 0, 54], [0, 1/3, 382], [0, 0, 1]])
    sample = cv.warpPerspective(frame, transform @ src, (882, 99),
                                flags=cv.INTER_LINEAR | cv.WARP_INVERSE_MAP)
    return cv.cvtColor(sample, cv.COLOR_BGR2GRAY)


def inspect(path, start, stop):
    movie = cv.VideoCapture(str(path), cv.CAP_FFMPEG, [cv.CAP_PROP_N_THREADS, 3])
    counts = []
    for i in range(stop):
        assert movie.grab(), (path.name, i)
        if i < start:
            continue
        ok, image = movie.retrieve()
        assert ok
        field = area(image, i)
        dots = cv.connectedComponentsWithStats((field < 144).astype(np.uint8))[2][1:]
        for j, (x, y, width, height, pixels) in enumerate(dots):
            center = 603 + round(39 * (j-4.5)) + (12 if j >= 5 else -12)
            assert abs((x + width/2) - (center-162)) < 3, (path.name, i, j)
            assert abs((y + height/2) - (1197-1146)) < 3
            assert 18 <= width <= 24 and 18 <= height <= 24 and 265 < pixels < 390
        counts.append(len(dots))
    movie.release()
    assert counts[0] == 0 and counts[-1] == 10
    assert all(a <= b <= a+1 for a, b in zip(counts, counts[1:]))
    print("TEST", path.name, len(counts), "frames. Only the expected round dots in the entry field.")


if __name__ == "__main__":
    folder = SITE / "public/devices/media/film"
    for name in ["coffee", "coffee-phone"]:
        inspect(folder/(name+".mp4"), 159, 212)
    inspect(folder/"family-setup.mp4", 65, 140)
