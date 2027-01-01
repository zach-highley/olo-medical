"""TEST the delivered soundtrack against the lossless mix, including mono."""
from hashlib import sha256
from pathlib import Path
import json
import subprocess

import numpy as np


def ffmpeg(*args):
    return subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", "-xerror", *args])


def pcm(path):
    raw = ffmpeg("-i", path, "-map", "0:a:0", "-f", "f32le", "-ar", "48000", "-ac", "2", "-")
    audio = np.frombuffer(raw, np.float32).reshape(-1, 2)
    assert 60*48000 <= len(audio) < 60*48000+1024
    return audio[:60*48000]


def loudness(path):
    proc = subprocess.run([
        "ffmpeg", "-nostdin", "-v", "info", "-i", path, "-map", "0:a:0",
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=8:print_format=json", "-f", "null", "-"
    ], check=True, capture_output=True, text=True)
    report = json.loads(proc.stderr[proc.stderr.rindex("{"):])
    return [float(report[k]) for k in ("input_i", "input_tp", "input_lra")]


def check():
    ref = Path("out/coffee.flac")
    metadata = json.loads(Path("sources.json").read_text())
    assert sha256(ref.read_bytes()).hexdigest() == metadata["mixed_audio"]
    reference = pcm(ref).mean(axis=1)
    payloads = []
    for filename in ("coffee.mp4", "coffee-phone.mp4"):
        path = ref.with_name(filename)
        payloads.append(ffmpeg("-i", path, "-map", "0:a:0", "-c", "copy", "-f", "adts", "-"))
        stereo = pcm(path)
        mono = stereo.mean(axis=1)
        delta = 10*np.log10(np.mean(mono**2)/np.mean(stereo**2))
        agreement = np.corrcoef(reference, mono)[0, 1]
        integrated, peak, span = loudness(path)
        print(filename, "LUFS", integrated, "dBTP", peak, "LRA", span,
              "mono level change (dB)", round(float(delta), 3),
              "master correlation", round(float(agreement), 4))
        assert np.isfinite(stereo).all() and agreement > .97 and delta > -1
        assert -18 <= integrated <= -14 and peak < -1 and span < 10
    assert payloads[0] == payloads[1]
    print("Both edits contain exactly the same AAC packets.")


if __name__ == "__main__":
    check()
