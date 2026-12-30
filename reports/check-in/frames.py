"""TEST the published picture edit with FFmpeg, ffprobe and NumPy. Works offline."""
import json
from pathlib import Path
import subprocess

import numpy as np

FILMS = Path(__file__).resolve().parents[2] / "site/public/devices/media/film"

# Display frame, then the center of the tap circle in each composition.
# The last column tells us if the next frame changes panels.
TAPS = [
    (82,   (1419, 541), (931, 647),  True),   # Get ready for surgery
    (463,  (1363, 697), (861, 1236), True),   # Somewhat worse
    (492,  (1387, 618), (871, 1097), True),   # Record my concerns
    (525,  (1319, 508), (777, 1175), False),  # Tired
    (556,  (1386, 646), (846, 1318), True),   # Save
    (1113, (1470, 462), (903, 725),  False),  # Spoke with someone
    (1139, (1421, 463), (855, 725),  False),  # Surgery team
    (1165, (1369, 571), (818, 834),  False),  # I got the call
    (1191, (1312, 621), (812, 1217), True),   # Save call
]


def metadata(path, w, h, frames):
    summary = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_streams", "-of", "json", path
    ]))["streams"]
    assert [s["codec_name"] for s in summary] == (["h264", "aac"] if frames == 1500 else ["h264"])
    video = summary[0]
    assert (video["width"], video["height"]) == (w, h)
    assert int(video["nb_frames"]) == frames and video["avg_frame_rate"] == "25/1"
    assert all(abs(float(s["duration"]) - frames / 25) < .01 for s in summary)
    pts = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_packets",
        "-show_entries", "packet=pts_time", "-of", "csv=p=0", path
    ])
    assert sorted(map(float, pts.splitlines())) == [i/25 for i in range(frames)]


def pixels(path, vf, fmt):
    return np.frombuffer(subprocess.check_output([
        "ffmpeg", "-nostdin", "-xerror", "-v", "error", "-threads", "3", "-i", path,
        "-map", "0:v:0", "-vf", vf, "-fps_mode", "passthrough", "-pix_fmt", fmt, "-f", "rawvideo", "-"
    ]), dtype=np.uint8)


def badges(path, phone):
    # Compare the light letter shapes with a reviewed frame from each scene.
    gray = pixels(path, "crop=600:88:50:40", "gray").reshape(1500, 88, 600)
    intervals = [
        ("Fictional story", 25, [(0, 48)], 233),
        ("Olo Heart · Sample data", 82, [(48, 113), (430, 590), (1101, 1216)], 397),
        ("Future concept", 288, [(240, 430), (590, 775)], 251),
    ]
    for label, ref, windows, width in intervals:
        right = width + int(width * .12) if phone else width
        lit = gray[:, 18:59 if phone else 54, 28:right] > 144
        baseline = lit[ref]
        assert baseline.sum() > 1100
        frames = [i for start, end in windows for i in range(start, end)]
        scores = [2 * (baseline & lit[i]).sum() / (baseline.sum() + lit[i].sum()) for i in frames]
        assert min(scores) > .9, (label, frames[scores.index(min(scores))])
        print(path.name, label, len(frames), "frames, minimum overlap", round(float(min(scores)), 4))


def markers(path, width, height, phone):
    checks = {}
    for frame, wide_xy, phone_xy, changes in TAPS:
        for offset in (range(6) if changes else [0]):
            checks[frame + offset] = (phone_xy if phone else wide_xy, offset == 0)
    select = "+".join(f"eq(n,{i})" for i in checks)
    samples = pixels(path, f"select='{select}',scale=iw/4:ih/4", "rgb24")
    samples = samples.reshape(len(checks), height//4, width//4, 3)
    for image, (frame, ((x, y), contact)) in zip(samples, checks.items()):
        # Distinguish the peach fill from the blue controls and white background.
        x, y = round(x / 4), round(y / 4)
        red, green, blue = image[y-3:y+3, x-3:x+3].astype(int).transpose(2, 0, 1)
        count = int(((red > 145) & (red > green + 23) & (red > blue + 28)).sum())
        assert count >= 30 if contact else count <= 4, (path.name, frame, contact, count)
    print(path.name, "9 taps and 25 frames immediately after switching panels")


def main():
    for phone, w, h in [(False, 1920, 1080), (True, 1080, 1920)]:
        path = FILMS / ("coffee-phone.mp4" if phone else "coffee.mp4")
        metadata(path, w, h, 1500)
        markers(path, w, h, phone)
        badges(path, phone)
    metadata(FILMS / "his-request.mp4", 804, 1748, 200)
    opening = FILMS / "morning.mp4"
    metadata(opening, 1280, 1000, 120)
    data = opening.read_bytes()
    assert len(data) <= 814342 and data.index(b"moov") < data.index(b"mdat")
    print("TEST passed for both films, the silent opening and the 8-second request recording")


if __name__ == "__main__":
    main()
