"""TEST. Compare screen time and caption order using the two Git revisions."""
import ast
from decimal import Decimal
from pathlib import Path
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
BEFORE = "685f890b6ffed5871640418ec2e6d8e47a840c0e"
NOW = "2c1584a8e85425eed58f928df7b0ff4719449139"


def read(rev, path):
    return subprocess.check_output(["git", "-C", ROOT, "show", rev + ":site/" + path], text=True)


def inspect(rev):
    src = read(rev, "film/coffee/cut.py")
    tree = ast.parse(src)
    fields = {t.id: n.value for n in tree.body if isinstance(n, ast.Assign)
              for t in n.targets if isinstance(t, ast.Name)}
    when = [Decimal(str(t)) for t in ast.literal_eval(fields["EDITS"])]
    assert when[0] == 0 and when[-1] == 60
    assert all(x < y for x, y in zip(when, when[1:]))
    assert all(int(t * 25) == t * 25 for t in when)
    app = {}
    for scene, label, var in [
        ("plan", "beforeSurgery", "PLAN_AT"),
        ("today", "checkIn", "TODAY_AT"),
        ("log_call", "callLog", "CALL_AT"),
    ]:
        indices = re.findall(r"if cut == (\d+):\s+return " + scene + r"\(", src)
        assert len(indices) == 1
        i = int(indices[0])
        first, end = when[i:i+2]
        times = ast.literal_eval(fields[var])
        taps = times if isinstance(times, list) else [times]
        assert all(first <= Decimal(str(t)) < end for t in taps)
        app[label] = dict(start=float(first), end=float(end), taps=taps, frames=int(25*(end-first)))
    count = sum(v["frames"] for v in app.values())
    return dict(revision=rev, appScenes=app, frames=count, seconds=count / 25,
                appTouches=sum(len(v["taps"]) for v in app.values()))


def timeline():
    previous, current = inspect(BEFORE), inspect(NOW)
    assert (previous["frames"], previous["appTouches"]) == (326, 9)
    assert (current["frames"], current["appTouches"]) == (361, 6)
    vtt = read(NOW, "public/devices/media/film/coffee.vtt")
    assert vtt.count(" --> ") == 34
    cc = vtt.strip().split("\n\n")[1:]
    legend = {}
    for name, key in [
        ("asksPermission", "You want me getting these alerts?"),
        ("ping", "[Mia’s phone pings]"),
        ("answer", "Hey, hon."),
        ("callTeam", "it’s Mia, Tom’s daughter."),
        ("callback", "it’s Jo from surgery."),
        ("nextDay", "How are you feeling?"),
        ("grinder", "[Coffee grinder whirs]"),
        ("laugh", "[laughs]"),
    ]:
        cue, = [o for o in cc if key in o]
        legend[name] = float(cue[6:12])
    assert list(legend.values()) == sorted(legend.values())
    assert legend["asksPermission"] < 10.80 < legend["ping"] < 26.36 < legend["answer"]
    return dict(previous=previous, current=current, cueSeconds=legend,
                method="Count the complete plan, check-in and call-log shots, including the transition from the filmed phone. The permission and notification are separate concepts.")


if __name__ == "__main__":
    print(json.dumps(timeline(), indent=2))
