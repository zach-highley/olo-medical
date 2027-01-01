"""Compare the paused pairs from captions.mjs with the tap positions in frames.py."""
from pathlib import Path
import json
import sys

import cv2
import numpy as np

from frames import TAPS

ACTIONS = ["Check code", "Allow family alerts", "Accept alerts", "Open the notification",
           "Call Dad", "I got the call", "Save call"]
QUIET = {490, 574, 603, 648, 947}
LABELS = dict(zip([row[0] for row in TAPS], ACTIONS, strict=True))
# Final protected row in the landscape and portrait source frames.
OTHER = {
    342: ("Family alerts are on", 620, 930),
    435: ("Weight", 443, 538),
    490: ("Pulse", 443, 538),
    549: ("Generic notification", 754, 1090),
    603: ("Check on Dad", 775, 1100),
    947: ("Mia calls his team", 715, 1250),
    1236: ("Call saved in your recovery log.", 760, 1100),
    1469: ("Coffee in both time zones", 705, 1450),
}
LABELS.update({frame: info[0] for frame, info in OTHER.items()})
PROFILES = ["chromium-pixel", "webkit-phone", "chromium-narrow", "chromium-laptop", "webkit-desktop"]


def check(path, key):
    doc = json.loads((path / (key + ".json")).read_text())
    engine, profile = key.split("-")
    assert (doc["engine"], doc["profile"]) == (engine, profile)
    phone = doc["state"]["media"] == "coffee-phone.mp4"
    width, height = (1080, 1920) if phone else (1920, 1080)
    positions = {n: (tall if phone else wide) for n, wide, tall, _ in TAPS}
    result = dict(engine=engine, version=doc["version"], profile=profile, media=doc["state"]["media"], frames=[])
    assert [x["frame"] for x in doc["frames"]] == sorted(LABELS)
    for item in doc["frames"]:
        n = item["frame"]
        assert item["n"] == int(n not in QUIET)
        assert abs(item["t"] - (n + .18)/25) < .041
        on, off = [cv2.imread(str(path / f"{key}-{n}-{i}.png")) for i in [1, 0]]
        assert on.shape == off.shape
        h, w = on.shape[:2]
        assert abs(h - doc["state"]["height"]) < 2 and abs(w - doc["state"]["width"]) < 2
        result["frameSizeCSS"] = [w, h]
        # Protect the whole width down to 86 source pixels below each tap.
        if n in OTHER:
            edge = OTHER[n][2 if phone else 1]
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
        upper = n in (282, 313)
        measured = dict(frame=n, action=LABELS[n], cue=bool(item["n"]))
        if upper:
            # Protect both sign-in labels and permission buttons. The
            # upper right is reserved for captions during these taps.
            left = int(np.ceil(w * (.55 if phone else .69)))
            floor = int(h * .10)
            assert not mask[:, :left].any() and not mask[floor:, :].any(), (key, n, "outside the upper corner")
            measured.update(placement="upper right", protectedLeft=left, protectedFromRow=floor)
        else:
            assert not mask[:bottom, :].any(), (key, n, "changed pixels by action", int(mask[:bottom, :].sum()))
            measured.update(placement="below" if item["n"] else "quiet", protectedThroughRow=bottom-1)
        if item["n"]:
            # The box can disappear against a dark coat. Demand actual bright
            # letter strokes when CC is on, independent of the background.
            glyph = mask & (on.min(axis=2) > 158)
            yy, xx = np.where(glyph)
            assert len(xx) >= 42 and np.ptp(yy) >= 8 and np.ptp(xx) >= 28, (key, n, "missing caption ink")
            measured.update(brightCaptionPixels=int(len(xx)))
            rows = np.where(mask.any(axis=1))[0]
            if upper:
                last = int(rows[-1])
                assert last + 1 < floor
                measured.update(lastChangedRow=last, clearRows=floor-last-1)
            else:
                top = int(rows[0])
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
