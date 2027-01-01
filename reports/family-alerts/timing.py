"""TEST count actual app screen time and match the story to its captions."""
import ast
from decimal import Decimal
import json
from pathlib import Path

from frames import TAPS

SITE = Path(__file__).resolve().parents[2] / "site"


def read(name):
    return (SITE / name).read_text()


def timeline():
    tree = ast.parse(read("film/coffee/cut.py"))
    edits, = [node.value for node in tree.body if isinstance(node, ast.Assign)
              for target in node.targets if isinstance(target, ast.Name) and target.id == "EDITS"]
    times = [Decimal(str(t)) * 25 for t in ast.literal_eval(edits)]
    assert times[0] == 0 and times[-1] == 1500
    assert all(a < b and int(b) == b for a, b in zip(times, times[1:]))
    app = {}
    for label, first, end, taps in [
        ("Dad checks and allows", 159, 288, 2),
        ("Mia accepts", 288, 356, 1),
        ("Mia sees why", 578, 659, 1),
        ("Dad records a call", 1153, 1249, 2),
    ]:
        assert first in times and end in times
        frames = [n for n, *_ in TAPS if first <= n < end]
        assert len(frames) == taps
        app[label] = dict(start=first/25, end=end/25, frames=end-first, taps=frames)
    assert sum(row["frames"] for row in app.values()) == 374
    assert 521 in times and 578 in times and 521 <= TAPS[3][0] < 578
    captions = read("public/devices/media/film/coffee.vtt").strip().split("\n\n")[1:]
    assert len(captions) == 33
    legend = {}
    for name, text in [
        ("coffee", "Eight, your time."), ("checkCode", "I put your code in."),
        ("review", "See my email?"), ("allow", "Tap Allow."), ("accept", "Got it."),
        ("ping", "[Mia’s phone pings]"), ("call", "I just got an alert."),
        ("ask", "Can I call your nurse?"), ("team", "it’s Tom’s daughter."),
        ("callback", "It’s Jo from surgery."), ("nextDay", "How are you feeling?"),
        ("better", "A lot better."), ("waiting", "I was waiting for you."),
    ]:
        cue, = [c for c in captions if text in c]
        legend[name] = float(cue[6:12])
    assert list(legend.values()) == sorted(legend.values())
    assert legend["allow"] < 11.31 < legend["accept"] < legend["ping"] < 25.94 < legend["call"]
    return dict(appScenes=app, appSeconds=374/25, appTouches=6, stagedNotificationSeconds=57/25,
                cueSeconds=legend, method="Count all frames displaying the app or browser. Exclude the notification, hardware and telephone graphics.")


if __name__ == "__main__":
    print(json.dumps(timeline(), indent=2))
