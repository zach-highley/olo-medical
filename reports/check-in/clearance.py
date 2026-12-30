"""Compare the paused pairs from captions.mjs with the tap positions in frames.py."""
from pathlib import Path
import json
import sys

import cv2
import numpy as np

from frames import TAPS

ACTIONS = ["Get ready for surgery", "Somewhat worse", "Record my concerns", "Tired", "Save",
           "Spoke with someone", "Surgery team", "I got the call", "Save call"]
LABELS = dict(zip([row[0] for row in TAPS], ACTIONS, strict=True))
LABELS[1204] = "Call saved in your recovery log."
PROFILES = ["chromium-pixel", "webkit-phone", "chromium-narrow", "chromium-laptop", "webkit-desktop"]


def check(path, key):
    doc = json.loads((path / (key + ".json")).read_text())
    engine, profile = key.split("-")
    assert (doc["engine"], doc["profile"]) == (engine, profile)
    phone = doc["state"]["media"] == "coffee-phone.mp4"
    width, height = (1080, 1920) if phone else (1920, 1080)
    positions = {n: (tall if phone else wide) for n, wide, tall, _ in TAPS}
    result = dict(engine=engine, version=doc["version"], profile=profile, media=doc["state"]["media"], frames=[])
    assert [x["frame"] for x in doc["frames"]] == list(LABELS)
    for item in doc["frames"]:
        n = item["frame"]
        assert item["n"] == int(n not in [525, 556])
        assert abs(item["t"] - (n + .18)/25) < .041
        on, off = [cv2.imread(str(path / f"{key}-{n}-{i}.png")) for i in [1, 0]]
        assert on.shape == off.shape
        h, w = on.shape[:2]
        assert abs(h - doc["state"]["height"]) < 2 and abs(w - doc["state"]["width"]) < 2
        result["frameSizeCSS"] = [w, h]
        # Protect the whole width down to 86 source pixels below each tap.
        # The final confirmation line is green and has no tap marker.
        if n == 1204:
            edge = 1080 if phone else 669
        else:
            x, y = positions[n]
            edge = y + 86
            sx, sy = round(x*w/width), round(y*h/height)
            r = max(2, int(12*h/height))
            b, g, red = on[sy-r:sy+r, sx-r:sx+r].astype(int).transpose(2, 0, 1)
            peach = (red > 145) & (red > g + 20) & (red > b + 25)
            assert peach.mean() >= .55, (key, n, "tap not visible", peach.mean())

        bottom = int(np.ceil(edge*h/height))
        # Use a 20-level threshold in any 8-bit channel to ignore near-invisible changes.
        mask = np.max(cv2.absdiff(on, off), axis=2) > 20
        assert not mask[:bottom, :].any(), (key, n, "changed pixels by action", int(mask[:bottom, :].sum()))
        measured = dict(frame=n, action=LABELS[n], cue=bool(item["n"]), protectedThroughRow=bottom-1)
        if item["n"]:
            lines = np.where(mask.sum(axis=1) >= max(12, w//20))[0]
            assert len(lines) >= 9, (key, n, "no visible caption change", len(lines))
            top = int(np.where(mask.any(axis=1))[0][0])
            assert top > bottom
            measured.update(firstChangedRow=top, clearRows=top-bottom)
        else:
            assert not mask.any(), (key, n, "unexpected change in silent pause")
        result["frames"].append(measured)
    result["minClearRows"] = min(row["clearRows"] for row in result["frames"] if row["cue"])
    return result


def main():
    path = Path(sys.argv[1])
    results = []
    for profile in PROFILES:
        result = check(path, profile)
        print("TEST", profile, len(result["frames"]), "pairs. Minimum gap in CSS pixels", result["minClearRows"])
        results.append(result)
    (path / "paired.json").write_text(json.dumps(results, indent=2) + "\n")


if __name__ == "__main__":
    main()
