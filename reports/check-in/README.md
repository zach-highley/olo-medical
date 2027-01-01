# When Dad is too tired to explain

> This report covers the December 30 edit. See [the live-action version and current checks](../conversation/) or [the files tested here](https://github.com/zach-highley/olo-medical/tree/4fd1cf836185a3a87962df7c10a7433209f18c39/site).

[Watch their story · 1 min](https://olomedical.com/devices) · [See his draft](https://olomedical.com/devices#family) · [Read the dialogue](https://olomedical.com/devices#transcript)

Four days home from heart surgery in North Carolina, Tom feels worn out. His daughter Mia lives in San Francisco. Here’s what he taps before they talk.

| Earlier film | Tom picks “Somewhat worse” | He picks “Tired” |
| --- | --- | --- |
| ![The earlier dial had labels at its two ends](earlier.png) | ![His daily question with a named answer](named.png) | ![Tom selecting Tired](tired.png) |

[Save the check-in](saving.png) → [Log the call](call.png) → [See the confirmation](confirmation.png)

**What can Mia see today?** Only [the text Tom chooses to send](https://olomedical.com/devices#family). The scale, custom Band and one-time sharing of readings are future ideas. There’s no remote monitoring.

Tom and Mia are fictional. These scenes show Olo Heart in the iPhone Simulator with sample data. Sample mode sends nothing.

[Film credits and source](../../site/film/coffee/) · [Earlier edit](../coffee/)

## What we checked on the public site

All 18 plays finished. On return, the four examples picked up where they left off in 56 of 56 checks. The opening had no clipped text in 130 layouts.

We tested in Chromium and Linux WebKit with emulated phones. We haven’t tested on a physical iPhone, with VoiceOver or with patients. No one wore a device or made a clinical call.

2026-12-30 · [Published revision](https://github.com/zach-highley/olo-medical/tree/4fd1cf836185a3a87962df7c10a7433209f18c39/site) · [Results and file hashes](checks.json)

<details>
<summary>Playback, captions and navigation results</summary>

We paused the public films in Chromium at phone width. The one-minute edit skips steps and pauses. The separate [eight-second request](../../site/public/devices/media/film/his-request.mp4) is continuous. We recorded these scenes before a final layout adjustment on discharge day and in wristband status. Neither view appears here.

We changed when the browser fetches photos. On a simulated 2 Mbps connection, the **median time from the play event to playback on Scale went from 1,661 ms to 837 ms**. We measured three jumps to Scale per version, excluding the time to load the page. The original pictures and all seven seconds of video are intact.

We ran the following checks signed out.

| TEST | Result |
| --- | --- |
| Delivery | 123 files matched on each host. All 96 requests for parts of a video returned 206. |
| Opening | The new [silent clip](../../site/public/devices/media/film/morning.mp4) shows one tap. At 200% text on a small screen, see [the plan](plan.png) and [what opens](prep.png). Clipped text in our opening checks fell from 12 of 130 layouts to 0 of 130. |
| Playback | All 18 plays finished across three browser profiles. The spoken scale reading also finished in each one. The players reported 0 waits after playback started and 9 dropped frames out of 7,200. |
| Slower link | At a simulated 2 Mbps the story finished with all 21 cues and 0 waits after playback started. Two separate Scale tests at this speed also finished. |
| Interrupted playback | We simulated a stall and a missing file in both engines. After a stall, pressing Enter on Open film played the full Scale video. |
| Repeat visits | Scale was still paused after 12 of 24 returns. Now it was playing on 24 of 24. A deliberate pause stayed in place. |
| Where playback resumed | We checked the actual frame times on all four examples. The earlier scroll fix passed 40 of 56 returns. This version passed 56 of 56. |
| Less motion | All seven checks passed. On return, Reduce Motion waited for Play in both engines, including when we changed the setting during playback. |
| Captions | We paused at nine taps and the saved-call confirmation. In five profiles we compared captions on and off. The smallest gap below the tap or confirmation area was 69 CSS pixels. |
| Control names | In [four browser profiles](names.mjs), we found the controls by role and name, changed captions, switched between Before and After and played and paused each example. The patient page exposed one draft title at a time through all four examples and back to the first. |
| Menus | All 17 pages kept the same main menu. Devices adds a second row of six shortcuts. Across 68 visits to the phone menu, with and without JavaScript, all 340 link targets measured at least 44 × 44 CSS pixels. |
| Reading and movement | We checked 17 pages at six screen and browser settings, 180 layouts on Devices, 400 keyboard stops and all 17 pages at 200% text in four profiles. |

</details>

<details>
<summary>The opening at 200% text</summary>

| Before surgery | What he sees after the tap |
| --- | --- |
| ![Get ready for surgery on the filmed phone](plan.png) | ![The plan opens with Help at home](prep.png) |

We took these pictures while the [opening played](opening.mjs) on the public site in WebKit at 320 × 568. The page text is set to 200%. The words in the film are part of the picture. The filmed hand and the sample screen come from separate sources. The [edit](../../site/film/coffee/preview.py) keeps all 120 successive phone frames. It is silent, 4.8 seconds long and 25% smaller than the old file (608,304 bytes, down from 814,342).

The story label used to cover the blue button in our smallest test at 200%. On tablets the opening quote could extend up to 14 CSS pixels past the edge. The picture now has its own row on narrow screens. On larger screens, the heading and actions stay on the dark side of the picture.

We checked [13 layouts at five text sizes](reading.mjs) in each of two desktop browser engines. We measured text rectangles, links and the page width, rounding to CSS pixels. The highest line of text in the stacked layout moved from 33% to 85% down the picture. In the side-by-side layout the furthest right edge of the text or controls moved from 66% to 25% across it. Both action links were at least 44 CSS pixels tall. Play was in the initial view at 100% in every test. At 200%, scrolling was needed to see all of it in 24 of 26 cases.

In nine fresh visits the opening ran once, then the picture of Tom and Mia stayed visible, including after a visit to Family and back. Six visits skipped the download, one per browser for each of Reduce Motion, a simulated data-saving preference and a direct Family link. These checks cover browser behavior. The text-size override cannot reproduce every phone setting.

The [first version of this layout](https://github.com/zach-highley/olo-medical/commit/47a403de66b66a90fe0ba50c4be46af66f712566) passed the reading checks. At full screenshot resolution a thin line still showed under the video. It appeared in all six Chromium captures with 2.625 device pixels per CSS pixel. The normal one-to-one screenshots missed it. The [last change](https://github.com/zach-highley/olo-medical/commit/4fd1cf836185a3a87962df7c10a7433209f18c39) fades the very bottom of the image into the background.

We [captured the edge](edge.mjs) in each engine at six phone settings and two resolutions. The [pixel check](edge.py) measures how far the darkest part of the fade departs from the page background. In a strip 17 pixels tall it samples columns that have a dark background above and below the edge. We took the largest color difference per column, then the median across those columns. The highest such median at device resolution fell from 114 to 1 out of 255. This detects a broad horizontal line. Isolated pixels and the phone’s physical display are outside this check.

</details>

<details>
<summary>Timing, photo loading and device results</summary>


On each of the three earlier jumps to Scale, the browser fetched four photographs along with the video. We now wait to fetch the distant photos until they come near the screen. This change affects only the script on Devices.

| Three jumps to Scale, median | [Earlier player](https://github.com/zach-highley/olo-medical/tree/58da0f5346a9be817ceb1f1c5e68b47bcc1d27b9/site) | [Current player](https://github.com/zach-highley/olo-medical/tree/4fd1cf836185a3a87962df7c10a7433209f18c39/site) |
| --- | ---: | ---: |
| Device clip and photos transferred | 1,646,379 bytes | 1,209,619 bytes |
| Play event to first frame callback | 981 ms | 562 ms |
| Play event to playing | 1661 ms | 837 ms |
| Total time waiting after 0.2 s | 998 ms | 0 ms |
| Longest gap between visible frames | 400 ms | 67 ms |
| Dropped frames out of 175 | 4 | 0 |
| Play event to end of the 7 s film | 9693 ms | 7837 ms |

The frame gaps use browser frame callbacks while the player shows the film after 0.15 seconds. The [photo change](https://github.com/zach-highley/olo-medical/commit/5db9298b8e2dff6c052639b849e9959d05e8f73f) shipped first. Its three Scale jumps had a median startup of 855 ms. After the first scroll fix, that median was 839 ms. After the [frame correction](https://github.com/zach-highley/olo-medical/commit/ce84b98f30496a33f01457ae5014b50fe82ad993) it was 838 ms. The last column uses the current opening with the same player.

The three new Scale runs took 837, 776, 844 ms to start playing. They spent 0, 0, 0 ms waiting after 0.2 s. These other cases each ran once per revision. The table shows the current player.

| Example | Start (ms) | Waits (ms) | Dropped / frames |
| --- | ---: | ---: | ---: |
| Band | 830 | 7 | 1 / 175 |
| Pill Box | 1118 | 0 | 0 / 175 |
| Mirror | 1094 | 0 | 0 / 175 |
| Scale · Data Saver | 378 | 0 | 0 / 175 |
| Scale · direct page link | 1292 | 0 | 0 / 175 |

Each visit used a fresh Pixel 7 profile in Chromium with a 2 Mbps download limit and 80 ms added latency. We recorded the script hash in every visit. The transfer count uses Resource Timing. It includes transfers for the active film and any of the four photos requested by the end of that film. It excludes other page assets. Times start at the play event, so they exclude page load and any delay before the player starts its request. Network limits, caches and hardware affect these numbers. These visits are separate from the ordinary playback runs.

**How long after a tap?** In a [separate test](../../tests/phone.mjs) we opened the story, closed it, tried the family concept and chose the Scale shortcut. Each row is one visit. We timed the first video frame callback from the click event after an emulated tap. The screen itself may take longer to update.

| Linux browser and phone profile | Watch their story | Scale shortcut |
| --- | ---: | ---: |
| Chromium · Pixel 7 · 8 Mbps, 80 ms added | 455 ms | 177 ms |
| WebKit · iPhone 13 · ordinary connection | 576 ms | 142 ms |
| Chromium · Pixel 7 · 2 Mbps, 110 ms added | 924 ms | 446 ms |

We checked the four photos and their accessible names in both browsers with reduced motion, after scrolling, opening a direct link, turning off scripts and firing a simulated beforeprint event. The photo height stayed fixed. The automated page checks covered 51 visits and 36 additional states using axe-core. They cannot establish usability or accessibility for every visitor.

</details>

<details>
<summary>Does an unfinished clip resume on the next visit?</summary>

Moving up the page from Scale to Band could leave Scale paused on the next trip down. Band started before Scale had recorded why it stopped. Each outgoing clip now pauses itself first. Only an unfinished clip that was playing automatically can resume on its own.

In four browser profiles we alternated between Band and Scale three times. Each profile used gradual scroll steps, jumps and jumps with a deliberate pause on Band. After each move we allowed 540 ms. The media element reported that it was still paused on 12 of 24 returns to Scale before the fix. It was active on 24 of 24 afterward.

**Does it pick up where it stopped?** A second test found that [the next version](https://github.com/zach-highley/olo-medical/commit/97bd06877c90cf19179cf362708252ea6d0b58c1) could still show the opening frame after a scroll. On one mobile WebKit run, Scale paused at 3.245 s. Its first frame back was at zero. It only reached 0.72 s during that visit. A check of the Play button alone would have passed. In the matching run on the new player, Scale paused at 3.366 s, came back at 3.480 s and reached 4.200 s.

The [current player](https://github.com/zach-highley/olo-medical/commit/ce84b98f30496a33f01457ae5014b50fe82ad993) remembers the pause point. It returns to that time and keeps the photograph in view while the picture comes back. Our first attempt could expose the opening shot on a jump, even after the browser reported that it had finished seeking. We now wait for a frame when the browser supports it.

The [frame check](../../site/test/check-resume.mjs) uses the browser’s [frame timestamps](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback). It counts frames at or above half opacity. Each profile returned to each of the four examples twice after a longer visit, plus six shorter returns to Scale. We allowed two frames (80 ms) around the measured pause. We required two or more frame callbacks and a last sample more than 120 ms past that pause.

| Across all four profiles | Before the frame correction | Current |
| --- | ---: | ---: |
| Returns that passed | 40 of 56 | 56 of 56 |
| Included frame zero | 16 | 0 |
| Too little progress during the sample | 8 | 0 |
| Median time from play to a frame beyond the pause on the same 40 successful returns | 29 ms | 130.5 ms |

The eight cases with little progress are included in the 16. All 16 occurred in Linux WebKit, four with the desktop settings and 12 with the phone settings. Right after the correction, 56 returns passed and the median delay across the same 40 returns was 126.5 ms. The still can remain visible longer on return. These measurements cover the test sessions only.

**Does the film wait for a tap?** With Reduce Motion on, we tapped Play on Scale and scrolled away. In one Linux WebKit phone test, the previous player resumed as soon as we scrolled back. We counted two play events for one call to play. An explicit Pause held. The first correction to pass all 56 frame checks still had this problem. The player now stops a restart when it is waiting for a tap.

All seven [preference and fallback checks](compatibility.mjs) passed. Both browser engines waited for Play with Reduce Motion on, including when it switched on during the clip. Chromium also waited with Data Saver on. With the frame callback unavailable, both engines resumed automatic playback and respected a deliberate pause. These checks used the media clock and button state. We simulated the browser preferences and the missing capability.

The [longer test](../../site/test/check-scroll.mjs) followed all four examples down and back, requiring over 650 ms of progress on each return to Pill Box, Scale and Band. It checked that a pause on Band held, that Scale stayed at the end after finishing and that Replay worked. These are four individual runs without a speed limit.

| Linux browser | First scroll to changed opening image position | Play event to motion in the four clips |
| --- | ---: | ---: |
| WebKit · desktop | 1 ms | 184–207 ms |
| WebKit · iPhone 13 | 1 ms | 202–230 ms |
| Chromium · desktop | 1 ms | 148–181 ms |
| Chromium · Pixel 7 | 1 ms | 149–232 ms |

The first column times a change in the computed transform after the first scroll event. A rounded zero can mean the same animation frame. We used a simulated mouse wheel on desktop and a script on the phone profiles. For the second column we waited for both a moving video clock and at least 50% opacity. We also checked a video frame callback. The measurements exclude physical input and screen latency. Linux WebKit cannot reproduce a specific Safari session.

</details>

<details>
<summary>What happens if playback stalls?</summary>


When we froze the first frame on Scale, the player tried once more, then offered **Open film**. The link worked, but replacing the Play button left the keyboard on the page body. The [two-line change](https://github.com/zach-highley/olo-medical/commit/58da0f5346a9be817ceb1f1c5e68b47bcc1d27b9) keeps focus on the link only when the old control still had it.

In fresh tests, the link appeared after 6.3 seconds in Chromium and 6.4 in WebKit. Pressing Enter opened the unmodified MP4. The browser players finished all seven seconds and reported 175 and 175 frames respectively. When we moved to the details link before the timeout, focus stayed there. The stall was simulated in each test tab. The file and player were real.

Our first WebKit measurement timed out while the test waited for video document navigation. Reading the video element once its metadata arrived let us observe the standalone player through the end.

</details>

<details>
<summary>Limits of the tests and early results</summary>


Our first request for the landscape film after release returned 11,130,843 bytes, the earlier file’s length. A fresh request for that URL matched the new file at 11,224,570 bytes. The response allows one hour of caching. After the keyboard fix, the first www player script response also had the earlier length. Fresh requests to both hosts matched the new script. After the photo loading change, the first script check on both hosts matched the latest file. After the scroll fix, our first request to olomedical.com returned the previous script while www had the new one. Both addresses then matched, but another request to the main address returned the earlier length again. Five more GETs per address matched the current revision before we repeated the full check. This is one test location. We used fresh browser sessions for playback.

During the first 22 seconds after the frame correction, 11 of 20 requests returned the previous script. At 87–88 seconds, all ten requests matched the new script, five per address. They came from a single Linux machine. We did not measure when every location changed.

Just after the opening changed, both addresses served the new video. The main address served the new stylesheet and www returned the previous one. The next 12 requests matched the new files, three per address for each file. We made no cache changes. The opening release passed seven groups before we found the thin line. We moved the remaining tests to the corrected release and ran all 37 groups there. After the CSS correction we initially saw 2 responses with the preceding stylesheet. All ten final stylesheet requests matched GitHub.

At 320 × 568 with 200% text, one earlier story test timed out after the dialog opened. The test did not see playback pass 0.45 seconds during the 18-second wait. It did not log the cause. We kept the timeout and recorded events on repeat. The page check and five extra starts passed on the same version. We made six more visits on each of three releases, after fixing scroll returns, after restoring frame positions and after correcting the line at the edge of the opening. All 18 passed. Each set finished with a full play. The last player reported 1,500 frames.

The [optional gallery](https://olomedical.com/devices/notes) loads the models on request. At phone widths, all four turned with the arrow keys and reset in both engines. Chromium also passed simulated drags. Without WebGL, all four kept the photograph and offered the film and Retry 3D. We retried Scale in both graphics configurations and played its eight-second film through the end.

One earlier Band check in the Chromium phone profile registered two arrow presses but moved only 0.035 radians in the 1.2-second check. Our threshold was 0.06. The same check on the same release reached 0.785 on repeat and 0.785 on the current release. The reset worked each time. The gallery script stayed the same. The cause of the early slow response is unknown.

We excluded an early story run because the launcher cleared the speed setting. We repeated it with the requested limit recorded in the result.

The first caption comparison stopped on a silent frame. In the saved Pixel screenshots, the native loading bar moved by four pixels between captures of both “Tired” and Save. Each pair had 18 changed pixels on that bar. No change reached the buttons. We now wait until the movie is buffered or the buffered ranges stay still for one second. We kept the controls visible and used the same [pixel check](clearance.py).

On the homepage and Devices, captions started on. In four profiles on both pages, the film opened again without captions after we turned them off and closed it. We tested reopening within the same page visit.

The caption check compares 50 pairs. Eight moments in each profile have a cue. Two are quiet. We protect the width of the picture through 86 source pixels below the center of each tap, or through the call confirmation. We count a change above 20 in any color channel. A paused player can still cover other parts of the screen. In the middle image above, the controls and caption overlap the bottom choice while the tap on “Somewhat worse” stays clear. These samples cover only the indicated actions and confirmation at the tested settings.

A browser-only photo-loading trial produced a resize warning in WebKit. We removed the extra resize observer. A separate keyboard test measured WebKit while it was moving focus below the sticky header. We now wait two animation frames before measuring scroll, and still require the position to stay unchanged when the player offers its link.

The homepage example call, wristband film, Heart guide and doctor example recording finished in both engines. These additional media checks can start a player from the test script. They verify playback separately from manual controls.

</details>

<details>
<summary>What still needs a real iPhone?</summary>

We have not run this check on a physical phone. Use the [public page](https://olomedical.com/devices) in Safari. There is no need to enter personal information.

1. Play the story with English captions. Can you see Tom select “Somewhat worse” and “Tired” and save the call? Close the film and find the same control again.
2. Scroll down from Band to Scale. If Scale starts on its own, watch for three seconds. Scroll up to Band, then down to Scale. Look for the next part of the action or a jump to the first frame.
3. Pause Scale, scroll away and return. It should stay paused. With Reduce Motion already on, check that the clip waits for a tap the first time and after a trip back to Band.
4. Listen with VoiceOver. Can you find Play, hear which example it controls and reach the design notes? With larger text, check that the menu and film controls remain reachable.

Record the phone model, iOS version, display settings and the step where anything went wrong. Leave health details out.

</details>

<details>
<summary>Repeat the checks</summary>


From a checkout with the published MP4 files, use Python 3.11+, NumPy, OpenCV, FFmpeg and ffprobe. The first check runs offline. The browser tests read the current public site in Chromium and WebKit using Node 24 and Playwright 1.65.1. The caption comparison reads only the saved screenshots. Install `@playwright/test` or set `PLAYWRIGHT_CORE` to your local Playwright Core module.

```sh
cd reports/check-in
python3 -B frames.py
capture="$(mktemp -d)/captions"
node captions.mjs "$capture"
python3 -B clearance.py "$capture"
node scale.mjs
node network.mjs
node compatibility.mjs
node names.mjs
node opening.mjs
node reading.mjs
edges="$(mktemp -d)/video"
node edge.mjs "$edges"
python3 -B edge.py "$edges"
node ../../tests/phone.mjs
node ../../site/test/check-photos.mjs
node ../../site/test/check-scroll.mjs
node ../../site/test/check-resume.mjs
```

The positions are specific to this edit. If the film changes, compare the [file hashes](checks.json) before interpreting a difference. The [gallery checks](../gallery/) cover the optional interactive models and fallback images.

</details>
