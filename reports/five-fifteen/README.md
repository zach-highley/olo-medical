# 5:15 in San Francisco

[Watch their story](https://olomedical.com/devices) · [Read the transcript](https://olomedical.com/devices#transcript) · [Explore the family example](https://olomedical.com/devices#family)

In North Carolina it’s 8:15 am. Dad has already called his surgery team. His text wakes his daughter in San Francisco. She calls him back with a pen in hand. “What do you want to ask the nurse?”

[Download the story with English captions, 51 seconds](Olo-Five-Fifteen.mp4) · [Download the four silent device examples, 28 seconds](Olo-Four-Ideas.mp4)

![A father and daughter on a call from their separate homes. The clocks read 8:15 and 5:15.](opening.png)

## What changes for them?

The switch compares the same family before and after using Olo Heart. Both versions follow them from the night before [heart bypass surgery](https://www.nhlbi.nih.gov/health/coronary-artery-bypass-grafting) through the second morning home.

| Before Olo | After Olo |
| --- | --- |
| ![Dad and his daughter look for the surgery team's number among his papers.](before.png) | ![Dad saves the number and later asks his daughter for help following up.](after.png) |

In the [private beta](https://olomedical.com/for/patients/#family), Dad can choose a fixed request, review it in Messages and decide whether to send it. His daughter gets the text he sends. She has no live view of his health, no readings, no record access and no automatic alerts through this feature.

**The proposed family view is a separate concept.** Try **Time only** and **Add his note**. The fictional sample changes on her phone. This page never sends the example or asks for patient details.

| Only the time Dad chose to share | A request to join the call |
| --- | --- |
| ![A possible check-in time on his daughter's phone, clearly labeled as a concept.](time.png) | ![His fictional note asks if she could join the call with his nurse.](note.png) |

This is a fictional family story with illustrative screens. The edits combine licensed everyday footage, AI-generated illustrations, a synthetic voice and original graphics. The custom Band, Scale, Pill Box and Mirror are unbuilt designs with no working call service. The separate [wristband guide](https://olomedical.com/wristband/) covers the example screen used in the patient guide. See [film credits and editing source](../../site/film) and [the design study](../design-research.md).

## TEST on 28 December 2026

Verified the signed-out production release on Linux. [Site revision 3468fb03b36a](https://github.com/zach-highley/olo-medical/tree/3468fb03b36a03214ed34a316ece446489de9cc4/site) · [Measurements](TEST.json) · [Previous site source](https://github.com/zach-highley/olo-medical/tree/064ac16c6b7505a8f9374e4e2371d7e6ebe81d45/site)

| Production check | Result |
| --- | --- |
| Build and delivery | 59 integration and 47 public tests passed before release. The suites overlap. 220 signed-out responses matched their expected bytes across both hosts. All 60 range requests across ten MP4 files returned the expected bytes and HTTP 206. |
| Navigation | 17 pages in six browser and screen profiles. 68 mobile menu visits with scripting on and off. Verified the device 404, old bookmarks, links into the patient and check-in examples, setup navigation and two print views. |
| Layout | 110 states from 320 × 568 through 1920 × 1080. No horizontal overflow or unexpected playback with reduced motion. On short screens, tapping an offscreen note choice scrolls the control into view. On the tall tablet the last section stops 73 pixels below the header at the document end. The selected chapter was correct. |
| Accessibility | 51 initial automated axe scans returned no violations under the selected WCAG tags. Also exercised keyboard focus return, Escape, Space, touch emulation, captions, transcript, no scripting and reduced motion. See the landscape finding below. |
| Gallery | In Chromium desktop and WebKit phone emulation, the four opt-in 3D models loaded, turned and reset. All five gallery films finished, including the eight-second Scale film. The main story and home clips can run without the viewer. |

| Full playback in ordinary network conditions | Story | Scale at home | Other three clips |
| --- | --- | --- | --- |
| Chromium 159 · 1280 × 800 | 51 s, 1,275 frames | 7 s, 175 frames | All ended |
| Chromium 159 · Pixel 7 emulation | 51 s, 1,275 frames | 7 s, 175 frames | All ended |
| WebKit 27.2 · iPhone 13 emulation | 51 s, 1,275 frames | 7 s, 175 frames | All ended |

These are browser-reported frame totals. All 22 English cues were observed in each full run. The story and Scale each reported zero drops in these three runs. Some other seven-second clips reported one dropped frame. The separate spoken example finished in all three profiles. The slowest story start took 2.40 seconds from the play event to a time update past 0.15 seconds. That was the WebKit run during parallel tests.

| How the page opened | How the transcript and captions worked |
| --- | --- |
| ![Signed-out Linux WebKit phone emulation.](phone.png) | ![In a Chromium phone viewport, the story plays with English captions and the text link remains available.](captions.png) |

### Connection and recovery

In a fresh Chromium Pixel 7 profile at 8 Mbps and 80 ms simulated latency, both portraits completed in 695 ms. The first observed response to a small scroll followed the scroll event by 17 ms. The first story frame arrived 248 ms after the tap. No film or model was requested before interaction in that run. At 4 Mbps Scale briefly waited once after startup, reported five dropped frames and finished. With a simulated data-saving preference, Scale waited for a tap. The three throttled Scale runs reported five to nine dropped frames. These samples describe this test setup only.

Browser-only fault injection tested two cases for each player in both engines. A simulated buffered Scale freeze led to short seeks, one reload and a direct link. A dropped request left the still and file link available. After a simulated story startup interruption the retry played, and after a second interruption the direct link appeared. The tests did not interrupt any other visitor or change the server.

### Limits and observations

- During the first rollout a sweep returned six older or missing responses. Fresh checks after propagation matched all expected responses. The final release passed a separate complete sweep.
- WebKit left the caption track disabled on one profile until selected. The **CC** control now selects it directly. Playwright crashed a Linux WebKit tab while taking a screenshot during playback. The complete WebKit run used media events, captions and frame counters without capturing playing video. The playback screenshot above is Chromium.
- An extra axe scan at 844 × 390 flagged **See his text** after the preceding section scrolled behind the sticky menu. The link was 44 pixels high when visible. Shift+Tab brought it fully into view in both engines. Focused and visible Chromium checks passed. The scrolled-state warning is recorded in [the measurements](TEST.json).
- No physical phone, iOS Safari, macOS Safari, screen reader, clinical outcome, live family sharing, sign-in or hardware test was performed for this release. Browser emulation and automated checks do not establish accessibility for everyone.

### Repeat

The public checks use fresh browser contexts and signed-out requests. Install Node 24 and Playwright with both browser engines. From the repository root, run the following commands. Set `PLAYWRIGHT_CORE` to the installed module path if needed.

```sh
(cd site && npm test)
node site/test/check-tour.mjs
node tests/phone.mjs
```

To make the two downloadable MP4s, run `node reports/five-fifteen/create-clips.mjs OUTPUT` with FFmpeg, ffprobe, libass and libx264. Use a new output directory. The story audio stream matched the website film byte for byte. All 700 decoded frames in the four-clip reel matched the individual films.
