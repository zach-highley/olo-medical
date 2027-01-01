# Coffee’s on me

[Watch the minute](https://olomedical.com/#example) · [Read the conversation](https://olomedical.com/devices#transcript) · [Edit and credits](../../site/film/coffee/) · [Test data](checks.json)

At 5:15 in San Francisco, Mia gets a ping. It’s 8:15 at her dad’s house in North Carolina. When he answers, she listens for his coffee grinder.

| Before bypass | Dad says yes | Four days home |
| --- | --- | --- |
| ![Tom answers the phone](dad.png) | ![Future concept. Tom can allow alerts for Mia](permission.png) | ![In the sample app, Tom selects Tired before saving](check-in.png) |
| **Mia calls Dad** | **The next morning** | **Three hours apart** |
| ![Future concept. Mia sees a change in weight and pulse, with a Call Dad button](alert.png) | ![Mia laughs when her dad turns the grinder on](laugh.png) | ![Two cups, one in each time zone](coffee.png) |

**Today in Olo Heart**, Tom can log a check-in and [save a call note](saved-call.png). He can review a [request for help](https://olomedical.com/devices#family) in Messages and decide whether to send it. The app is in private testing. The filmed app screens use iPhone Simulator sample data. Sample mode sends nothing.

**The scale, wristband and automatic family alert are future concepts.** Tom gives permission before Mia sees a change in his readings. The current app doesn’t monitor Tom for Mia, transmit readings or call his team.

This is a fictional family. Tom’s improvement the next day is part of the story. The film makes no claim about treatment or outcomes. We edited licensed footage to synthetic voices. The actors didn’t speak this script. Their mouths and the words sometimes differ.

<details>
<summary>The calls and the app</summary>

Before the operation, Mia promises to call when Dad gets home. Later, Dad checks in, steps on the scale and looks at his wrist. The ping comes at 22.50 seconds. Mia taps “Call Dad” at 26.36. She asks him before calling his team. A member of that team calls him back. [The next morning](tomorrow.png), Mia phones again.

The three app scenes last **14.44 seconds** with **6 highlighted taps**, compared with 13.04 seconds and 9 taps in the [previous cut](https://github.com/zach-highley/olo-medical/tree/685f890b6ffed5871640418ec2e6d8e47a840c0e/reports/conversation/). The plan includes the transition from a filmed phone. The two concept taps are separate. We skip some navigation in the check-in and call log.

There are 133 spoken words in 21 turns, down from 159 words in 24 turns. We timed greetings and a laugh to visible mouth movement and held longer lines on the listener or the phone. Both 1080p exports have the same AAC audio. We measured −16.31 LUFS, −2.09 dB true peak and a 0.12 dB level change in mono.

</details>

<details>
<summary>TEST · Two rounds of full playback</summary>

We tested [revision 2c1584a8](https://github.com/zach-highley/olo-medical/commit/2c1584a8e85425eed58f928df7b0ff4719449139) on 2027-01-01 UTC in fresh signed-out browsers on Linux. The phone profiles use emulation. Each run played all 60 seconds with sound enabled and activated all 34 cues. Closing reset the player.

The table shows **time to the first playback update past 0.15 s / reported dropped frames**. The timer starts at the click. A playback update can arrive later than the first visible frame.

| Browser and profile | Page | First round | Repeat |
| --- | --- | --- | --- |
| Chromium · Pixel 7 | Home | 676 ms / 0 | 891 ms / 0 |
| WebKit · desktop | Home | 2244 ms / 0 | 1236 ms / 0 |
| WebKit · iPhone 13 | Devices | 1001 ms / 0 | 656 ms / 0 |
| Chromium · desktop | Devices | 690 ms / 5 | 777 ms / 2 |

Across eight plays, the browsers reported 7 dropped frames out of 12,000, 0 mid-play waiting events and 0 stall events. The tests saw no transferred film bytes before Play in the resource timing entries. A browser can still probe the file.

**First frame** was measured separately, in milliseconds from the tap. The two readings in each cell are separate runs. Speed and latency limits apply to Chromium only.

| Phone profile | Film | Scale |
| --- | --- | --- |
| Pixel 7 · 8 Mbps, 80 ms | 344 / 309 | 203 / 177 |
| iPhone 13 · ordinary connection | 2763 / 850 | 371 / 205 |
| Pixel 7 · 2 Mbps, 110 ms | 723 / 681 | 438 / 409 |

In a separate [six-clip check](checks.json), all six clips finished on three profiles. The 15 short clips reported 9 dropped frames. An additional full story play at 2 Mbps with 110 ms added latency reported 0 drops and 0 mid-play waits. The silent opening finished 18 plays with 1 mid-play wait in total. It stayed still for reduced motion, data saving and direct Family visits.

**Interrupted loads** were simulated in the browser. Retry appeared after 3.22–3.31 s. Continued delays exposed the film link after 6.52–6.61 s. The retried player and direct file each reached the end in both browsers. The direct file uses the browser’s own controls and may omit web captions.

For Scale, the file link appeared after 6.36–6.37 s in the two tests that kept focus there. Both browsers played all seven seconds of the file, 175 frames each, with 0 reported drops. Moving focus away kept it on the chosen link.

</details>

<details>
<summary>TEST · Small screens, captions and controls</summary>

- We compared 60 pairs of paused pictures with captions on and off across five profiles. Each included eight taps, three other captioned frames and a quiet control. A sound description first covered an answer. Moving and shortening the two sound cues kept the [check-in choices clear](small-screen.png). The smallest measured gap to a protected area was 12 CSS pixels. Native controls may cover the lower edge when paused.
- Play fit above the fold at standard text size in all 26 layouts. At double text size it required scrolling in 24 of 26. At 568 × 320, the shorter [Dad’s text link](short-screen.png) fits next to Play with a 44-pixel target. Both browsers returned focus to it.
- An opening-picture test counted parts of large letters as a line. We used separate reference screenshots to exclude the letters and checked the original and repeat images. The comparison also detects a deliberately added line.
- We checked 17 pages on six profiles, including 51 automated accessibility scans. Additional film checks covered 400 keyboard stops, rotation, text sizing and reopening. In one of 180 layout checks, WebKit still marked Band after a 165 ms pause on Scale. The following screenshot showed Scale selected. The same ten layout states passed on repeat. In 48 further keyboard switches, the first of two consecutive correct frames arrived within 44 ms.
- We checked 72 Band and Scale revisits and 56 playback positions. All four optional [3D models](https://olomedical.com/devices/notes) loaded, turned and reset in the tested gallery profiles. Desktop Chromium also passed the keyboard and mouse checks. With WebGL unavailable, the photos and films remained usable.
- Both domains matched the release in 246 full responses and 96 range requests. The two builds passed 58 public tests and 70 overlapping integration tests.

**Limits** These are samples taken on a shared host. Timing varies. Browser counts don’t establish what reached a physical screen or speaker. We did not test on a physical iPhone, use VoiceOver, conduct a patient study or connect a medical device. No alerts, readings or calls were sent.

</details>

<details>
<summary>Repeat the film checks</summary>

Use a checkout with Git history. We used Python 3.11 and 3.12, NumPy, OpenCV, FFmpeg with ffprobe, Node 24 and Playwright 1.65.1 with Chromium and WebKit. Run from the repository root. The picture, timing and sound checks are offline.

~~~sh
python3 reports/mornings/frames.py
python3 reports/mornings/timing.py
root=$(pwd)
out=$(mktemp -d)
mkdir "$out/out"
cp site/film/coffee/sources.json "$out/"
cp site/film/coffee/coffee.flac site/public/devices/media/film/coffee.mp4 site/public/devices/media/film/coffee-phone.mp4 "$out/out/"
(cd "$out" && python3 "$root/site/film/coffee/meter.py")
~~~

These checks read the public site and expect the release above. The Node scripts load Playwright from `@playwright/test` or the directory given by `PLAYWRIGHT_CORE`. Use a fresh directory for screenshots.

~~~sh
python3 reports/mornings/delivery.py
node reports/mornings/play.mjs
node reports/mornings/retry.mjs
node tests/phone.mjs
out=$(mktemp -d)
node reports/mornings/captions.mjs "$out/paired"
python3 reports/mornings/clearance.py "$out/paired"
node reports/mornings/edge.mjs "$out/edge"
python3 reports/mornings/edge.py "$out/edge"
~~~

For paused screenshots on this Linux machine we used software rendering with `LIBGL_ALWAYS_SOFTWARE=true`, `LP_NUM_THREADS=3` and `__EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/50_mesa.json` for those processes. The path depends on the host. The two rounds of full plays used the default browser configuration.

</details>
