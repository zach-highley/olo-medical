# Coffee’s on me

This report covers the earlier edit. [See the current film and verification](../check-in/).

[Watch the minute](https://olomedical.com/#example) · [Read the conversation](https://olomedical.com/devices#transcript) · [Try a family request](https://olomedical.com/for/patients/#family)

It’s 5:15 am in San Francisco. Mia’s dad is four days home from heart surgery in North Carolina. Today he’s tired, and he wants her on the call.

| His check-in | His decision | Her call |
| --- | --- | --- |
| ![Tom taps Tired in a recording of Olo Heart with sample data.](tired.png) | ![In a future concept Tom chooses whether to share once.](share.png) | ![Mia calls his team in the fictional story.](mia.png) |

### What works today

Olo Heart is in private testing. The [eight-second recording](../../site/public/devices/media/film/his-request.mp4) shows one suggested request. **Change request** opens other choices. In personal use, the person reviews the text in Messages and chooses whether to send it. The demo cannot send a message.

[One suggested request](request.png) · [Logging a call](call.png) · [Proposed band](band.png) · [Phone homepage](home.png) · [Desktop opening](opening.png)

### What the film imagines

The custom scale, custom band and shared family check-in are labeled as future concepts. Mia cannot monitor her dad through the current app. The story shows a call and an in-person visit. It makes no claim about preventing a hospital stay or an infection.

The film uses fictional faces, three synthetic voices, licensed footage and three app scenes captured in the iPhone Simulator with sample data. [See the edit, captions and credits](../../site/film/coffee/).

## What changed on a slow connection

The silent preview used to keep downloading after someone pressed Play. Now the browser stops that download to make room for the story. The film and its sound are unchanged.

| Pixel 7 emulation, 2 Mbps, 110 ms added latency | Time from tap to first frame | Pauses after start in the first nine seconds |
| --- | --- | --- |
| [Before](https://github.com/zach-highley/olo-medical/tree/9b9192c13f60c361155d65887023df3161bcd9c4/site) | 1646 and 1613 ms | 2 and 2 |
| [After](https://github.com/zach-highley/olo-medical/tree/a1f06b37d5421653b28664cdd2ab2415712e92ab/site) | 1030 and 819 ms | 0 and 0 |

These are two cold visits per revision, using Chromium’s network emulation and a video frame callback. They give a direct comparison on this computer. Timing will vary elsewhere.

The four short clips used to play behind the still image until the browser reported progress. The transition now begins when playback starts. In an 8 Mbps run, Scale went from nine dropped frames to zero out of 175. With data saver at 3 Mbps the count went from four to one. Another phone test at 2 Mbps dropped four frames. All reached the end.

## TEST on the public site · 29 December 2026

[Site source](https://github.com/zach-highley/olo-medical/tree/a1f06b37d5421653b28664cdd2ab2415712e92ab/site) · [Measurements and SHA-256 hashes](checks.json) · [Large-text player](film.png) · [Mirror at 200%](mirror.png)

| Signed-out check | Observed on Linux |
| --- | --- |
| Delivery | 246 responses matched the build across both hostnames. All 96 sampled byte ranges matched across 16 films. |
| Playback | The full minute finished in desktop Chromium, Pixel 7 emulation, iPhone 13 WebKit emulation and a 2 Mbps Pixel run. Each reported 1,500 frames, zero dropped, no waits after playback started and all 21 English cues. |
| App example and devices | The eight-second app recording, four seven-second clips and spoken Scale example finished in the three ordinary browser profiles. Chromium dropped one frame in each Band run and one in Pill Box on the Pixel. WebKit reported zero drops. |
| Controls | 16 quick close and reopen trials, four rotation profiles, 12 homepage layouts and 400 keyboard focus positions. Captions started on, could be turned off and stayed off on reopen. |
| Layout | 180 states across 18 browser and screen profiles passed the applicable checks for page width, navigation, visible controls and reduced motion. |
| Text size | At 320 × 568 with doubled text, horizontal overflow on Devices fell from 80 px to 0. The film controls had extended 38 px below the screen. They now fit. All 17 pages passed width checks at 200% in four profiles. |
| Accessibility | No violations reported for the selected WCAG tags in 51 initial page scans, 36 device states and eight homepage player states. Also checked keyboard return, reduced motion and direct links with scripts off. |
| Recovery | In isolated browser tests, a simulated frozen Scale clip retried once and offered the file. A dropped request returned to the still. The film recovered from a blocked first request and offered a direct link when the retry also failed. |
| Gallery | All four 3D models loaded on request, turned and reset in Chromium and WebKit. Each engine finished all five [gallery films](https://olomedical.com/devices/notes). |
| Site | 17 pages in six profiles. 68 mobile menu visits with scripts enabled and disabled. Checked the wristband guide, a practice call, setup, hospital rehearsal, print styles and return from a missing page. |

### One earlier observation

On [the previous revision](https://github.com/zach-highley/olo-medical/tree/3887f6fbad65234379d1ab4ad8697d92a121846b/site), WebKit once focused “Add his note” below the screen when a script moved focus immediately after opening the family example. The same 60 states passed on repeat. All 18 focused checks including keyboard input kept the choice in view. The cause remains unconfirmed.

These checks used Chromium and Linux WebKit, with emulated screens, touch and network limits. No physical phone, wearable, patient data, message, care call or clinical result was tested. The checks do not establish Mobile Safari performance, screen reader usability or accessibility conformance.

## Repeat the public checks

From the repository root, run with Node 24, Playwright Core 1.65.1 (via `PLAYWRIGHT_CORE` or `@playwright/test`) and its Chromium and WebKit browsers available. The tests use fresh signed-out browser contexts and read-only requests.

```sh
node site/test/check-tour.mjs
node tests/phone.mjs
node tests/large-text.mjs
node tests/requests.mjs
```

To reproduce earlier source behavior, compare the linked revisions. These browser commands check the current public site. The [prior version of the player](https://github.com/zach-highley/olo-medical/tree/3887f6fbad65234379d1ab4ad8697d92a121846b/site) is the source rollback point for the timing change.
