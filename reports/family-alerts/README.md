# Coffee at eight

[Watch one minute](https://olomedical.com/devices) · [See the setup](https://olomedical.com/devices#family) · [Read along](https://olomedical.com/devices#transcript) · [Film credits](../../site/film/coffee/) · [TEST results](checks.json)

Before his bypass surgery, Tom checks that their coffee date is still on. Eight in North Carolina means five in San Francisco. Four days after Dad gets home, Mia’s phone lights up.

| Dad allows | Mia accepts | The notice |
| --- | --- | --- |
| ![Dad checks Mia’s TEST email and taps Allow family alerts.](dad.png) | ![Mia checks Dad’s TEST email and taps Accept alerts.](mia.png) | ![The staged notice says Time to check in. Open Olo for details.](notice.png) |
| **Mia phones Dad** | **Dad saves the callback** | **The next morning** |
| ![Signed in, Mia sees a pulse change and taps Call Dad.](call.png) | ![Dad records that he got a call from the surgery team in the sample recovery log.](saved.png) | ![At five in San Francisco and eight in North Carolina, they meet for coffee by phone.](coffee.png) |

**Family alerts are in private testing.** One helper. Both people agree. They can stop at any time. The helper can see the reason without seeing the reading. Alerts can arrive late or be missed. A person makes each call.

The [setup instructions](https://olomedical.com/devices#family) use **Olo Family on the web**. The film shows a test version of the iPhone app and a simulated pulse change. For the web check-in, Dad opens **My record → Olo Heart**, chooses how he feels and taps **Save check-in**. A worse answer can send a ping.

The [17-second setup](../../site/public/devices/media/film/family-setup.mp4) shows the two sides. We captured Olo Heart in iPhone Simulator and Olo Family in a browser with fictional TEST accounts. We used synthetic pulse data with an isolated service and tested a real Web Push to desktop Firefox with the tab closed. The film stages the phone notification and calls. The devices in the story are concepts.

Tom’s recovery is fictional. His story makes no treatment recommendation or promise about outcomes. We used licensed footage, synthetic voices and a separate sample call log. Actors did not speak this script. Mouth timing is approximate.

## What we checked

On January 1, 2027 UTC, we tested the [film release](https://github.com/zach-highley/olo-medical/commit/a09895d02d1ec7872a738a710bd9b7ce1b1f8885) and the [landscape](https://github.com/zach-highley/olo-medical/commit/7f441f92faeb34476b1c77851265ff5544c8b757) and [short-window](https://github.com/zach-highley/olo-medical/commit/8ff6dd7b30392fb758c567de3136e470b358e202) fixes. The follow-ups changed the Devices stylesheet. The player and film bytes stayed the same.

**The public browser checks were signed out on Linux.** Phone profiles use emulation. We verified the link to [Olo Family](https://app.olomedical.com/family/) and stopped before sign-in. These checks didn’t pair production accounts, use a physical iPhone or band, test VoiceOver or involve patients.

<details>
<summary>January 2, 2027 UTC · Easier taps and a playback recheck</summary>

On the [Family setup screen](family-entry.png), the link for sharing alerts grew from 25 to 54 CSS pixels tall in the 390-pixel iPhone profile. The shortest links on Privacy grew from 22 to 48. At 320 pixels wide with the root font doubled, “Welcome” now fits on one line and the text below it scales up.

The [signed-out check](phone-entry.mjs) visited Family, sign-in, Privacy and About, then went back to Family. Across 24 layouts in WebKit and Chromium, every visible link, button and disclosure measured at least 48 CSS pixels tall. None extended off the side of the screen. We stopped before choosing a sign-in method. Changing the root font size only approximates larger text on a phone.

We played the full film four more times on the public site. All 33 captions appeared on each play. The browsers reported 6,000 frames, zero drops and no stalls or mid-play waits. In eight fresh jumps to Scale with WebKit’s iPhone 13 profile, the first frame arrived in 250–394 ms. All 16 returns advanced from the paused position in 171–379 ms. The earlier missed jump is documented below.

</details>

<details>
<summary>Picture, conversation and captions</summary>

- The two 60-second edits have 1,500 frames each. Olo screens occupy 14.96 seconds, with six highlighted taps. The notification appears for another 2.28 seconds. We shortened waits and checked every frame showing the code field. All 181 showed only the expected dots or an empty field.
- Mia asks Dad before calling his team. She asks about coffee the following morning. Across 20 speaking turns we counted 129 words. The 33 cues identify speakers and include sound descriptions.
- We compared captions on and off at 15 frames each in five profiles. In two permission shots the captions move to the upper right. The smallest measured gap to a protected screen area was 12 CSS pixels. Native controls may cover the lower edge while paused.
- The [portrait](../../site/public/devices/media/film/coffee-phone.mp4) and [landscape](../../site/public/devices/media/film/coffee.mp4) soundtracks contain identical AAC packets. The mix measured −16.18 LUFS, −2.37 dB true peak and a 0.054 dB change in mono.

</details>

<details>
<summary>Full plays and the Scale delay</summary>

Each round started in fresh browsers with sound enabled, normal speed and captions on. All eight plays reached 60 seconds, activated all 33 cues and reset on close. The timings below run from the tap or click to the first playback update past 0.15 seconds. A picture can appear sooner.

| Profile | Page | First round | Repeat |
| --- | --- | --- | --- |
| Chromium · Pixel 7 | Home | 867 ms | 678 ms |
| WebKit · desktop | Home | 982 ms | 1,045 ms |
| WebKit · iPhone 13 | Devices | 528 ms | 621 ms |
| Chromium · desktop | Devices | 735 ms | 648 ms |

Across those eight plays the browsers counted 0 dropped frames out of 12,000, 0 mid-play waits and 0 stalls. Browser counters cannot show what reached a physical screen or speaker.

The [tour check](tour.mjs) plays the story, setup, all four device clips and the spoken Scale example. All seven items finished on four profiles. Across the 24 video plays, browsers counted 9 dropped frames out of 10,500. The first screenshot sampler waited for 8.2 seconds of a seven-second Band clip on two visits. The recorded clip had ended cleanly. We fixed the sampler and repeated both checks.

**One cold Scale jump in WebKit missed the 540 ms window.** We scrolled away before seeing a frame. Both returns played. In eight separate iPhone 13 emulation runs, the first visible frame arrived 265–484 ms after the jump. The [original test](../../site/test/check-resume.mjs) then passed unchanged on all four profiles. Across 56 returns, the median time from play to a frame past the pause point was 115 ms. These are samples from a shared host.

- In separate WebKit iPhone 13 samples, the story took 977 and 766 ms from tap to first frame. Scale took 482 and 204 ms. These are first-frame measurements, a different measure from the update timings above.
- With Chromium limited to 2 Mbps and 80 ms added latency, three ordinary Scale visits had a median of 448 ms from the play event to the first frame callback. The full story also finished at 2 Mbps with 110 ms added latency.
- We simulated a stuck Scale decoder and a dropped request in the test browser. The first case retried once and exposed the direct file. We played all 175 frames of that file in both engines and separately checked focus when moving away.
- We also held back the story start. The second attempt and the direct file each finished on both phone profiles.

</details>

<details>
<summary>Small screens, navigation and the gallery</summary>

| 568 × 320 before | After |
| --- | --- |
| ![The Family alerts link wrapped onto a second row. Its hit area extended below the viewport.](before.png) | ![Both links fit in one row with 23 pixels below.](after.png) |

- In WebKit the first layout left 6 pixels of the Family alerts target below the window. After the fix, both actions had at least 44 pixels of height across 14 short windows in each engine. We checked keyboard return and tapping at 568 × 320.
- At 667 × 600, the first fix still left Watch 24 pixels below the screen. [Both links now fit](square.png). Two early requests after release returned the previous stylesheet. We repeated the checks with the new file hash.
- Both actions fit at normal text size in 242 window sizes in each browser. We separately tried five root sizes on 13 screens per engine. At 200%, 24 of 26 needed scrolling. We also checked 17 pages at double size in four profiles.
- The 17 public pages passed checks on six profiles, including 51 automated accessibility scans. The Devices checks included 180 layout states, 416 keyboard stops, rotation and replay. Across 48 Band and Scale keyboard switches the first of two consecutive correctly selected frames arrived within 32 ms. Automated checks cannot establish full accessibility.
- All four [optional 3D models](https://olomedical.com/devices/notes) loaded, turned and reset in WebKit and Chromium phone profiles. We checked photos and films with WebGL unavailable.
- We matched 254 full responses and 108 media byte ranges across both public domains on each release. The public build passed 59 tests and the integration build passed 71 overlapping tests.

</details>

<details>
<summary>Run the checks</summary>

Use a checkout with Git history, Node 24, Playwright with Chromium and WebKit, Python 3.11, [the film dependencies](../../site/film/coffee/requirements.txt), FFmpeg and ffprobe. Start at the repository root. The Node checks use `@playwright/test` or the Playwright installation at `PLAYWRIGHT_CORE`. The [sound check](../../site/film/coffee/#edit-and-verify) and the following commands work offline.

~~~sh
report=reports/family-alerts
python3 -B "$report/frames.py"
python3 -B "$report/redaction.py"
python3 -B "$report/timing.py"
~~~

These commands expect the published edition above. They use empty browser contexts and send no invitations, messages or calls. The setup check reads signed-out status only.

~~~sh
report=reports/family-alerts
python3 -B "$report/delivery.py"
node "$report/connect.mjs"
node "$report/phone-entry.mjs"
node "$report/play.mjs"
node "$report/tour.mjs"
node "$report/retry.mjs"
node "$report/first-frame.mjs"
node site/test/check-resume.mjs
node reports/check-in/scale.mjs
node reports/check-in/network.mjs
node tests/phone.mjs
~~~

For screenshots use a new directory. On Linux we used Mesa software rendering for the screenshots. The two rounds of timed story plays used default browser settings.

~~~sh
report=reports/family-alerts
out=$(mktemp -d)
node "$report/captions.mjs" "$out/paired"
python3 -B "$report/clearance.py" "$out/paired"
node "$report/landscape.mjs"
node "$report/reading.mjs" "$out/text"
node "$report/reading.mjs" "$out/matrix" --matrix
node "$report/edge.mjs" "$out/edge"
python3 -B reports/mornings/edge.py "$out/edge"
~~~

</details>
