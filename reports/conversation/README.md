# The sound Mia misses

**Archived** · These results are for the [earlier cut](https://github.com/zach-highley/olo-medical/tree/685f890b6ffed5871640418ec2e6d8e47a840c0e/site/film/coffee/). The website now shows [two morning calls](../mornings/). Links to the live site open the current version.

[Watch their call · 1 min](https://olomedical.com/#example) · [Read the story](https://olomedical.com/devices#transcript) · [See the edit and credits](../../site/film/coffee/) · [Check the measurements](checks.json)

It’s 5:15 am in San Francisco. Mia’s on the phone with her dad in North Carolina. It takes her a few seconds to realize why his kitchen sounds so quiet.

| Before bypass | Four days home | A call for help |
| --- | --- | --- |
| ![Tom listens as Mia asks for a daily coffee date](tom.png) | ![In Olo Heart, Tom selects Tired and prepares to save](check-in.png) | ![Mia asks if she can call his team](mia.png) |

These are Chromium phone screenshots from the live film. The story is fictional. We edited licensed footage to synthetic dialogue, so the actors’ mouths don’t always match the words. The film makes no claims about their health or treatment.

**What does Olo Heart do today?** Tom can record how he feels and [save a call note](saved-call.png). He decides whether to send [a request for help](https://olomedical.com/devices#family) in Messages. Olo Heart is in private testing. The iPhone Simulator clips use sample data and send nothing. The scale, wristband and sharing of readings are future concepts.

<details>
<summary>How we changed the pace and sound</summary>

We counted 24 speaking turns in the new minute, up from 11 in [the previous edit](../check-in/). A turn runs until someone else speaks. The longest spoken caption went from 4.39 seconds to 3.12. There are 35 captions including the buzzes and the grinder. The [transcript](https://olomedical.com/devices#transcript) adds descriptions of what Tom taps.

The two compositions use different framing and identical AAC audio. The finished web mix measures −16.48 LUFS integrated with a true peak of −2.03 dBTP. Folding to mono changed its average energy level by −0.08 dB. Those are file measurements. We haven’t tested with hearing aids or older listeners.

</details>

## On the live site

On January 1, 2027, we tested [this revision](https://github.com/zach-highley/olo-medical/commit/7a9b5ce246e246ca9083c5ffa846923a1b0baff9) from Linux. All 246 file comparisons and 96 video range checks passed across both domains. The new links keep the poster, captions and two films on the same edit.

| Entry | Browser profile | First progress update | Captions observed | Dropped frames |
| --- | --- | ---: | ---: | ---: |
| Home | Chromium, Pixel 7 | 769 ms | 35 of 35 | 0 of 1,500 |
| Home | WebKit, desktop | 1,057 ms | 35 of 35 | 0 of 1,500 |
| Devices | WebKit, iPhone 13 | 618 ms | 35 of 35 | 0 of 1,500 |
| Devices | Chromium, desktop | 729 ms | 35 of 35 | 1 of 1,500 |

Each run in this table started with Play, reached the end at normal speed with sound enabled, then closed and reset. We measured the time from the click to the first progress event past 0.15 seconds. This includes browser event timing. Player counters cannot tell us what appeared on a physical display.

At a simulated 2 Mbps with 110 ms of added latency, the portrait film played through with all 35 captions and no reported dropped frames or mid-film waits.

<details>
<summary>What happened when we stalled playback</summary>

In a fresh tab we held the original movie request. The live player retried after about 3.3 seconds and kept the edit identifier. When we held the retry too, the direct link appeared after about 6.6 seconds. Both browsers played the retry and the direct file to the end. The standalone MP4 opens in the browser’s own player. The site’s separate English caption track and Read story link belong to the page player.

We also held Scale at its first frame. Its fallback appeared after about 6.3 seconds in both browsers. Enter opened the real seven-second file. Both browser players reported all 175 frames with no drops. If focus had already moved away, the link left it there. These were browser-only faults. The public service stayed available.

</details>

## Can you see what he taps?

We checked nine taps and the saved-call confirmation in five layouts. For each moment we paused on the same frame twice, with captions on and off. All 50 pairs kept the pictured action clear. The smallest gap between the protected area and the caption was 47 CSS pixels. See [Save](save.png) and [the confirmation](saved-call.png). Paused controls can still cover other choices.

We checked 17 public pages in six browser profiles, made 68 visits at double text size and checked 400 keyboard stops. At ordinary text size Play fit on the first screen in all 26 opening layouts. With text doubled, 24 needed scrolling. These checks used desktop Chromium and Linux WebKit, including emulated touch and phone screens. They don’t cover physical iPhones, Safari on Apple hardware, Dynamic Type, VoiceOver, actual wristbands or patient testing.

<details>
<summary>Test details and early failures</summary>

- Across three unthrottled visits to Devices we played the story, one app recording and four short device clips each time. All 18 plays finished. The short clips and app recording accounted for seven dropped frames out of 7,200.
- The site and integration builds passed 58 and 70 tests respectively. The suites overlap. We found no violations in the automated page scans at the three Chromium sizes tested. Automated scans cover only some accessibility issues.
- In two early attempts to capture a paused WebKit video, the browser page closed. On the second we observed a graphics crash involving the Linux NVIDIA EGL driver and GStreamer. A separate WebKit screenshot run also stopped. We reran screenshot checks with software rendering. The four full movie plays in the table used the ordinary browser setup.
- The first laptop run saved passing browser results, then its shell wrapper failed at the end because we changed the script during the run. We repeated that full visit. The first family-link test also rejected a request after the media URLs changed. The test now allows the four exact edit links. It passed with and without JavaScript.
- The short Band clip recorded one 21 ms wait during a separate network simulation at 2 Mbps. Three ordinary Scale starts in that simulation had a median of 480 ms from the play event to a video frame. These are individual measurements from one machine.
- One fallback test stopped because accelerated Chromium could create a WebGL context. We ran the full gallery with acceleration and checked the fallback separately with WebGL disabled in the browser process.
- All 56 scroll returns continued within two frames of the saved position or farther forward. The median delay until the next advancing frame was 127.5 ms. The longest was 233 ms. In the [optional gallery](https://olomedical.com/devices/notes), all four models turned and reset in both browser profiles. With WebGL blocked, the photos and films stayed available.

</details>

<details>
<summary>Repeat the checks</summary>

The [source files](../../site/film/coffee/) include the finished audio and exports. These checks use Python 3.11, NumPy, OpenCV, FFmpeg, Node 24 and Playwright 1.65.1 with Chromium and WebKit. Run from the repository root. The first command works offline. The rest check this edition on the live site. The paired screenshots go into a fresh folder.

```sh
python3 reports/conversation/frames.py
python3 reports/conversation/delivery.py
node reports/conversation/play.mjs
node reports/conversation/retry.mjs
out=$(mktemp -d)
node reports/conversation/captions.mjs "$out/paired"
python3 reports/conversation/clearance.py "$out/paired"
node tests/large-text.mjs
node tests/requests.mjs
```

For the paused screenshot step on this Linux host we used [Mesa software rendering](https://docs.mesa3d.org/envvars.html) and selected the [Mesa EGL vendor](https://github.com/NVIDIA/libglvnd/blob/master/src/EGL/icd_enumeration.md) for that process. The driver file is system-specific.

```sh
out=$(mktemp -d)
LIBGL_ALWAYS_SOFTWARE=true LP_NUM_THREADS=3 \
__EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/50_mesa.json \
node reports/conversation/captions.mjs "$out/mesa"
python3 reports/conversation/clearance.py "$out/mesa"
```

</details>
