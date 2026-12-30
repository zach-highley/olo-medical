"""TEST an unscaled band around the bottom of the opening picture. Requires NumPy and OpenCV."""
import json
from pathlib import Path
import re
import sys

import cv2 as cv
import numpy as np


def measure(directory, samples):
    results = []
    for s in samples:
        assert re.fullmatch(r"(webkit|chromium)-[0-9]+-[0-9]+-[0-9]+", s["name"])
        record = dict(name=s["name"], bottom=s["bottom"], ratio=s["ratio"])
        for kind in ("device", "css"):
            path = directory / (s["name"] + "-" + kind + ".png")
            image = cv.imread(str(path))
            assert image is not None
            scale = image.shape[1] / s["width"]
            assert abs(scale - (s["ratio"] if kind == "device" else 1)) < .01
            edge = round(s["bottom"] * scale)
            band = image[edge-8:edge+9, :, ::-1].astype(int)
            assert band.shape[0] == 17
            # Keep only columns with the dark background on both sides of the seam.
            # This excludes letters and some of the antialiased edges of the text.
            delta = np.max(np.abs(band - [6, 27, 33]), axis=2)
            keep = (delta[:4].max(axis=0) <= 3) & (delta[-4:].max(axis=0) <= 3)
            assert keep.sum() > .10 * image.shape[1]
            peak = delta[:, keep].max(axis=0)
            record[kind] = dict(columns=int(keep.sum()), medianPeak=int(np.median(peak)),
                                aboveSix=int((peak > 6).sum()))
        results.append(record)
    return results


def check(rows):
    assert len(rows) == 12
    for r in rows:
        for k in ("device", "css"):
            # A horizontal line affects most of the otherwise dark columns.
            assert r[k]["medianPeak"] <= 6 and r[k]["aboveSix"] < r[k]["columns"] * .15, r
    return rows


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    readings = check(measure(folder, json.loads((folder / "screens.json").read_text())))
    (folder / "measurements.json").write_text(json.dumps(readings, indent=2) + "\n")
    print("TEST", len(readings) * 2, "opening edges checked")
