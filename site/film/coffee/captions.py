"""Shared English closed captions and text for the illustrated transcript."""
from pathlib import Path

LINES = [
    (.09, 2.66, 'Tom', '[chuckles] We still on for coffee when I get home?'),
    (2.67, 4.55, 'Mia', 'Of course. Eight, your time.'),
    (4.55, 6.04, 'Tom', 'Honey, that’s five for you.'),
    (6.04, 6.92, 'Mia', 'I know.'),
    (6.92, 8.38, 'Tom', 'Okay, I put your code in.'),
    (8.39, 9.62, 'Mia', 'See my email?'),
    (9.62, 10.13, 'Tom', 'Yep.'),
    (10.13, 11.62, 'Mia', 'Okay. Tap Allow.'),
    (12.40, 13.26, 'Mia', 'Got it.'),
    (13.26, 14.27, 'Tom', 'There you are.'),
    (14.31, 15.80, '', '[Soft music and birdsong]'),
    (16.12, 17.52, '', '[Footsteps on the scale]'),
    (20.97, 22.76, '', '[Mia’s phone pings]'),
    (27.85, 29.99, 'Mia', 'Hey, Dad. I just got an alert.'),
    (30.03, 31.20, 'Mia', 'You okay?'),
    (31.49, 34.20, 'Tom', 'I had to sit down just walking to the kitchen.'),
    (34.35, 36.09, 'Mia', 'Can I call your nurse?'),
    (36.10, 37.66, 'Tom', 'Yeah. Would you?'),
    (38.19, 39.68, 'Mia', 'Hi, it’s Tom’s daughter.'),
    (39.68, 41.15, 'Mia', 'He’s really wiped out today.'),
    (41.15, 42.55, 'Mia', 'Could you give him a call?'),
    (42.59, 43.97, 'Jo', 'Yeah, I’ll call him now.'),
    (43.97, 44.95, '', '[Dad’s phone buzzes]'),
    (44.97, 47.17, 'Jo', 'Hey, Tom. It’s Jo from surgery.'),
    (47.17, 48.54, 'Jo', 'Can you come in this morning?'),
    (48.54, 49.88, 'Tom', 'Yeah, I can do that.'),
    (49.91, 50.74, '', '[Cup clinks]'),
    (50.75, 52.43, 'Mia', 'Hey! How are you feeling?'),
    (52.45, 53.46, 'Tom', 'A lot better.'),
    (53.46, 55.46, 'Tom', 'They changed one of my pills yesterday.'),
    (55.46, 57.22, 'Mia', 'Did you have coffee this morning?'),
    (57.23, 58.03, '', '[Coffee pours]'),
    (58.04, 59.67, 'Tom', 'I was waiting for you.'),
]


# The web player hides WebVTT voice annotations. Identify the off-screen
# voice on speaker changes. The short setup instructions sit by the TEST badges.
NAMED = {.09, 2.67, 4.55, 6.04, 6.92, 8.39, 9.62, 13.26, 27.85, 31.49,
         34.35, 36.10, 38.19, 42.59, 44.97, 48.54, 50.75, 52.45, 55.46, 58.04}


def stamp(t):
    return f"00:{int(t // 60):02d}:{t % 60:06.3f}"


def captions():
    output = ["WEBVTT", ""]
    previous = 0
    for start, end, who, words in LINES:
        assert previous <= start < end <= 60
        previous = end
        # Keep the two consent taps visible when native playback controls appear.
        upper = start in (10.13, 12.40)
        settings = " line:2% position:94% align:end" if upper else ""
        prefix = f"{who} — " if start in NAMED else ""
        output += [f"{stamp(start)} --> {stamp(end)}{settings}", (f"<v {who}>" if who else "") + prefix + words, ""]
    return "\n".join(output)


if __name__ == "__main__":
    Path("out").mkdir(exist_ok=True)
    Path("out/coffee.vtt").write_text(captions())
    print(len(LINES), "cues")
