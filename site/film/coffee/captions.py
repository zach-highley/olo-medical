"""Write the English captions from the edit's dialogue table."""
from cut import LINES

SOUNDS = [(26.03, 27.02, "[Mia’s phone buzzes]"), (39.95, 41.65, "[Tom’s phone buzzes]")]

def stamp(v):
    return f"00:{int(v // 60):02d}:{v % 60:06.3f}"

cues = [(a, b, f"<v {who}>{text}") for a, b, who, text in LINES] + SOUNDS
out = ["WEBVTT", ""]
for a, b, text in sorted(cues):
    out += [f"{stamp(a)} --> {stamp(b)}", text, ""]
open("out/coffee.vtt", "w").write("\n".join(out))
print(len(cues), "cues")
