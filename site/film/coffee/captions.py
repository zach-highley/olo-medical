"""Dialogue and important sound cues, shared by both edits and the page."""
from pathlib import Path

LINES = [
    (.00, 1.62, 'Mia', 'Dad, when you’re home from surgery,'),
    (1.62, 3.08, 'Mia', 'coffee. You and me, every day.'),
    (3.08, 4.60, 'Tom', 'Honey, you live in San Francisco.'),
    (4.60, 5.85, 'Mia', 'I know where I live!'),
    (5.85, 7.26, 'Tom', 'That’s five in the morning!'),
    (7.26, 8.11, 'Mia', 'Five fifteen.'),
    (8.11, 9.52, 'Tom', 'Oh, well then.'),
    (9.60, 10.72, 'Tom', 'Hey, kiddo.'),
    (10.72, 13.18, 'Mia', 'Morning! Hey, where’s that noisy grinder?'),
    (13.22, 14.56, 'Tom', 'I didn’t make any.'),
    (14.60, 16.08, 'Mia', 'You didn’t make coffee?'),
    (16.22, 18.48, 'Tom', 'I got to the kitchen and I just…'),
    (18.67, 20.34, 'Tom', 'I had to sit down.'),
    (20.47, 22.35, 'Mia', 'You want me to look with you?'),
    (22.38, 24.83, 'Tom', 'Yeah. Hang on, I’ll send it.'),
    (25.81, 26.81, '', '[Mia’s phone buzzes]'),
    (26.81, 28.89, 'Mia', 'Okay. Dad, is that since yesterday?'),
    (28.89, 29.66, 'Tom', 'Yeah.'),
    (29.66, 30.82, 'Mia', 'Can I call your team?'),
    (30.82, 31.80, 'Tom', 'Would you?'),
    (32.25, 34.14, 'Mia', 'Hi, it’s Mia, Tom’s daughter.'),
    (34.14, 36.08, 'Mia', 'He’s four days home from bypass.'),
    (36.08, 39.20, 'Mia', 'He’s up three and a half pounds and he’s just… wiped.'),
    (39.20, 40.21, 'Mia', 'Could you call him?'),
    (40.21, 41.57, '', '[Tom’s phone buzzes]'),
    (41.57, 44.02, 'Jo', 'Hey Tom, it’s Jo from the surgery team.'),
    (44.02, 45.55, 'Jo', 'Could you come in this morning?'),
    (45.55, 47.13, 'Tom', 'Yeah, I can get a ride.'),
    (47.13, 48.97, 'Jo', 'Okay. We’ll see you soon.'),
    (50.17, 51.60, 'Mia', 'Hey! How’d it go?'),
    (51.60, 53.26, 'Tom', 'They changed one of my meds.'),
    (53.26, 54.19, 'Tom', 'Hey, listen.'),
    (54.19, 55.63, '', '[Coffee grinder whirs]'),
    (55.63, 57.27, 'Mia', '[laughs] Oh, there it is!'),
    (57.27, 58.94, 'Tom', 'Coffee’s on me.'),
]


def stamp(v):
    return f"00:{int(v // 60):02d}:{v % 60:06.3f}"


def captions():
    out = ["WEBVTT", ""]
    previous = 0
    for a, b, who, words in LINES:
        assert previous <= a < b <= 60
        previous = b
        out += [f"{stamp(a)} --> {stamp(b)}", (f"<v {who}>" if who else "")+words, ""]
    return "\n".join(out)


if __name__ == "__main__":
    Path("out/coffee.vtt").write_text(captions())
    print(len(LINES), "cues")
