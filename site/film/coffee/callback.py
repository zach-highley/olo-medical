"""The dated sample call. Make a 96-frame insert from three holds on a real Simulator take.

No call is placed. The sheet records who called, when they called and that
the person spoke with their surgery team. The UI confirms the save.
"""
import json
from pathlib import Path
import subprocess as sp

import cv2 as cv
import numpy as np
from inputs import check


SOURCE = "raw/filmcalla.mov"
SHA = "65e196cab5337dfc7ea66357ac527a45bb934829105d13e3eb255030ed4044e7"
# The simulator uses variable frame intervals. Select by decoded index.
# Keep the incoming-call transition, then cut directly to the confirmation.
CUES = [(0,287), (26,287), (27,288), (34,305), (38,314), (42,317),
        (63,317), (65,319), (66,320), (67,358), (95,358)]


def main():
    info = json.loads(Path("sources.json").read_text())
    assert info["app_captures"][SOURCE] == SHA
    check(SOURCE, SHA)
    cv.setNumThreads(3)
    video = cv.VideoCapture(SOURCE, cv.CAP_FFMPEG, [cv.CAP_PROP_N_THREADS, 3])
    assert int(video.get(cv.CAP_PROP_FRAME_COUNT)) == 385
    picks = np.rint(np.interp(range(96), *zip(*CUES))).astype(int)
    selected = {}
    for idx in range(359):
        assert video.grab()
        if idx in picks:
            ok, image = video.retrieve()
            assert ok and image.shape == (2622, 1206, 3)
            selected[idx] = image
    video.release()

    target = Path("scratch/newcall.mkv")
    target.parent.mkdir(exist_ok=True)
    cmd = ["ffmpeg", "-nostdin", "-loglevel", "error", "-n", "-f", "rawvideo",
           "-pix_fmt", "bgr24", "-s", "1206x2622", "-r", "25", "-i", "-",
           "-pix_fmt", "yuv420p", "-c:v", "libx264", "-crf", "12", "-g", "25",
           "-preset", "veryfast", "-threads", "5", "-an", "-map_metadata", "-1", str(target)]
    with sp.Popen(cmd, stdin=sp.PIPE) as writer:
        for idx in picks:
            writer.stdin.write(selected[idx].tobytes())
    if writer.returncode:
        raise RuntimeError("Sample call export failed")
    print("TEST sample call", len(picks), "frames")


if __name__ == "__main__":
    main()
