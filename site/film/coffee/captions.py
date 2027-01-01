"""Dialogue and important sound cues, shared by both edits and the page."""
from pathlib import Path

LINES = [
    (.06, 2.64, 'Mia', 'When you get home, Dad, we’re still doing coffee.'),
    (2.64, 3.80, 'Tom', 'From San Francisco?'),
    (3.80, 4.63, 'Mia', 'I’ll call you.'),
    (4.63, 6.04, 'Tom', 'At five in the morning?'),
    (6.04, 6.94, 'Mia', 'Five fifteen.'),
    (6.94, 8.40, 'Tom', '[chuckles] Oh, well then.'),
    (8.42, 10.48, 'Mia', 'Wait. You want me getting these alerts?'),
    (10.53, 11.78, 'Tom', 'Yeah. I do.'),
    (11.95, 14.66, '', '[Soft music]'),
    (16.20, 17.86, '', '[Birds chirp]'),
    (18.62, 20.04, '', '[Footsteps on the scale]'),
    (21.00, 22.06, '', '[Wristband buzzes]'),
    (22.50, 24.10, '', '[Mia’s phone pings]'),
    (26.36, 27.43, '', '[Phone rings]'),
    (27.46, 28.43, 'Tom', 'Hey, hon.'),
    (28.43, 30.74, 'Mia', 'Hey, Dad. I just got a ping. You okay?'),
    (30.77, 31.99, 'Tom', 'I’m okay.'),
    (32.03, 33.63, 'Mia', 'I don’t hear your grinder.'),
    (33.68, 36.08, 'Tom', 'I didn’t make any. Had to sit down.'),
    (36.09, 37.77, 'Mia', 'Want me to call your team?'),
    (37.80, 38.69, 'Tom', 'Yeah.'),
    (38.74, 40.35, 'Mia', 'Hi, it’s Mia, Tom’s daughter.'),
    (40.35, 42.87, 'Mia', 'He’s up three and a half pounds and he’s just… wiped.'),
    (42.87, 43.70, 'Mia', 'Could you call him?'),
    (43.72, 44.76, 'Jo', 'I’ll call him now.'),
    (45.02, 46.91, 'Jo', 'Hey, Tom, it’s Jo from surgery.'),
    (46.91, 48.28, 'Jo', 'Can you come in this morning?'),
    (48.30, 49.54, 'Tom', 'I can get a ride.'),
    (49.95, 51.32, 'Mia', 'Hey, Dad. How are you feeling?'),
    (51.34, 53.72, 'Tom', 'Better. They changed one of my pills yesterday.'),
    (53.74, 54.40, 'Tom', 'Hey, listen.'),
    (54.40, 55.20, '', '[Coffee grinder whirs]'),
    (55.20, 57.89, 'Mia', '[laughs] Oh, I missed that sound.'),
    (57.92, 59.60, 'Tom', 'Coffee’s on me.'),
]


def stamp(v):
    return f"00:{int(v // 60):02d}:{v % 60:06.3f}"


def captions():
    out = ["WEBVTT", ""]
    previous = 0
    for a, b, who, words in LINES:
        assert previous <= a < b <= 60
        previous = b
        # Leave the check-in answers clear. The sample label sits at top left.
        upper = words in ("[Soft music]", "[Birds chirp]")
        settings = " line:2% position:94% align:end" if upper else ""
        out += [f"{stamp(a)} --> {stamp(b)}{settings}", (f"<v {who}>" if who else "")+words, ""]
    return "\n".join(out)


if __name__ == "__main__":
    Path("out/coffee.vtt").write_text(captions())
    print(len(LINES), "cues")
