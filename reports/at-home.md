# Olo at home

[Open the tour](https://olomedical.com/devices) · [Wristband guide](https://olomedical.com/wristband/) · [Site source](https://github.com/zach-highley/olo-medical/tree/064ac16c6b7505a8f9374e4e2371d7e6ebe81d45/site) · [Test measurements](at-home-tests.json)

**28 December 2026 · Signed-out production checks on Linux**

These screenshots show fictional uses of four proposed devices. Scroll to turn one, tap **See it at home**, or use the [still gallery](https://olomedical.com/devices/notes). The Scale has an optional spoken example.

| [Band](https://olomedical.com/devices#band) | [Scale](https://olomedical.com/devices#scale) | [Pill Box](https://olomedical.com/devices#pillbox) | [Mirror](https://olomedical.com/devices#mirror) |
|---|---|---|---|
| ![A hand reaches toward a wrist button](at-home/band.png) | ![Someone weighs themselves at home](at-home/scale.png) | ![A finger points to the button for the next cup](at-home/pillbox.png) | ![A woman sets the mirror angle for a photo](at-home/mirror.png) |
| Talk with the phone out of reach | Hear the number while standing upright | Find the scheduled cup | Frame a photo the same way again |

The Band has no working call service. The [wristband guide](https://olomedical.com/wristband/) covers a separate device. The [rendering notes](../site/render) identify the geometry, illustrations, synthetic voice and limits. The [design study](design-research.md) covers 13 companies and links to the funding sources.

## How much is on the screen?

The same menu and footer appear on 17 public pages and the device error page. The patient examples come first. Detailed guidance, evidence and materials for hospitals and investors remain accessible. The full text of the setup instructions remains available offline.

| Text visible before opening additional sections | Original words | New words |
|---|---:|---:|
| Home | 350 | 103 |
| Wristband | 475 | 131 |
| Patients | 529 | 166 |
| Doctors | 568 | 174 |
| Hospitals | 838 | 99 |
| Investors | 436 | 94 |
| All 15 comparable pages | 7,567 | 2,407 |

Desktop Chromium counted word-like segments in rendered main content after scripts and fonts loaded. This includes content below the fold. It excludes menus, closed sections and dialogs. The two tours have no comparable input pages. The baseline uses the [pinned source documents](../site/edition/pages.json). The reduction was 68.2%.

## Phone rendering and the shortcut

An earlier film-only check reached zero of the four lazy 3D stages at 390 × 664, one at 390 × 844 and all four at 1440 × 900. Visiting each stage loaded and rotated all four in every size. This reproduced one path to the reported symptom. The original observer’s exact cause remains unknown.

The current tour requests the Band model first. Visiting each section loaded all four under ordinary network conditions in Linux WebKit and Chromium. Both the keyboard and the touch simulation could return from the illustration to the model. The test shortcut opened the Band illustration while its model was still downloading.

| Cold, direct Band visit | Photo visible | Model ready | Turn sheets requested | Recorded resource bytes |
|---|---:|---:|---:|---:|
| [Before the shortcut change](https://github.com/zach-highley/olo-medical/commit/6dd5b0089995a3f5fad15fbd72a2bd76e94a5883) · 1 run | 2.407 s | 5.907 s | 8 | 5,467,079 |
| [Current version](https://github.com/zach-highley/olo-medical/commit/064ac16c6b7505a8f9374e4e2371d7e6ebe81d45) · 3 runs | 1.086–1.110 s | 3.986–4.009 s | 0 | 3,582,823 |
| Current version · default Chromium with SwiftShader | 1.127 s | 6.377 s | 0 | 3,582,823 |

The first two rows used GPU-accelerated Chromium with a Pixel 7 viewport, 8 Mbps down, 80 ms of simulated latency and no CPU throttling. Times start at navigation. Bytes are the sum of completed resource timings, excluding HTML. One earlier run with the default browser configuration also took 6.783 seconds for the model. These are individual lab observations. Real devices and networks will vary.

## What passed

| TEST | Result |
|---|---|
| Build and delivery | 44 public checks and 56 integration checks passed. On each of olomedical.com and www.olomedical.com, 99 public files and robots.txt matched the expected bytes. All 30 sampled film range requests returned the right bytes with HTTP 206. |
| Page coverage | 17 pages in six browser and viewport combinations. No horizontal overflow, uncaught page errors or failing responses in these 102 visits. Two mobile profiles checked the five main links on every page and followed one per page with scripts enabled and disabled. A missing device link returned 404 and offered a way back. |
| Delayed scripts | With 550 ms added to script requests at 390 × 844, the largest observed shift sum among the two setup guides and the hospital exercise fell from 0.825 to 0.046. Both hostnames agreed. This measures a short page load. |
| Motion and controls | 56 sampled layouts across five viewports. Keyboard, pointer, simulated touch, reduced motion, portrait and short landscape passed. With the Band ready, it took 16–17 ms to turn one degree after the first observed change in a 48 px scroll. Phone-sized WebKit used scripted scrolling. |
| Reversals | Nine distinct forward samples and eight returns per device per engine. The canvas edges stayed transparent. All 32 WebKit returns matched exactly. In Chromium 28 matched exactly. Each remaining first frame differed by one level in 28–92 color channels with no alpha change. That frame is behind the 3D view. |
| Films | Four 8-second films and one 12-second group film played to the end in the tour under three input and browser combinations and in both gallery runs. Five additional ordinary-network WebKit plays ended with zero reported drops. The five files total 6,132,687 bytes, down from 8,519,385 in the first at-home edit. The older cutaway set was 5,798,817 bytes. |
| Scale | Three fresh WebKit runs took 554, 492 and 671 ms from play to the first playing event. Each ended at 8 seconds with 240 frames, zero reported drops and restored keyboard focus. Browser-only simulated stalls, a silent timeout and a repeated interruption exercised one retry and the direct-file fallback. |
| Examples and setup | The call audio, 45-second story and 30-second wristband guide finished in both engines. The step-through controls, example chat, three readings, three hospital cases, simulated print and both setup paths worked. Each browser saved 30 files, reopened three guides offline, read an audio range, then removed the saved copy. |

Earlier WebKit runs froze the inline wristband and call films at 50 ms despite full buffers. The player now tries a short forward seek, allows one fresh load for a persistent frozen start and offers a direct file link. All three ordinary-network inline checks in the last run used the seek and finished without a reload. Separate simulated freezes exercised the reload and link. The underlying decoder issue remains unconfirmed.

### Limits

Playwright used Linux Chromium 159 and WebKit 27.2. **No physical phone or Apple Safari test was performed for this release.** Earlier desktop spot checks were on previous revisions. Automated axe scans found no violations under the selected WCAG tags in 51 initial page states. A manual accessibility review, assistive technology testing and testing with patients remain open. Voice checks used a synthetic input, cancel, a denied microphone and a missing module in isolated browsers. The examples did not place calls or use anyone’s health information. These checks do not establish clinical benefit or hardware readiness.

## Repeat the checks

The [tour test](../site/test/check-tour.mjs) exercises keyboard controls, four models, reversible scrolling and five film starts. The [phone test](../tests/phone.mjs) measures a cold direct visit. Both use fresh signed-out browser contexts and the public site. Use Node 24, Playwright with Chromium and WebKit installed, and a browser with WebGL support. From the repository root, set `PLAYWRIGHT_CORE` to the installed Playwright module path if needed.

```sh
node site/test/check-tour.mjs
node tests/phone.mjs
```

The [previous site source](https://github.com/zach-highley/olo-medical/tree/6dd5b0089995a3f5fad15fbd72a2bd76e94a5883/site) precedes the shortcut optimization. [3ecb4de](https://github.com/zach-highley/olo-medical/tree/3ecb4ded15e5efb34d7347a8bcab68938b28a8e7/site) precedes the at-home edition. An operator can restore the corresponding released version after verifying ownership. Source changes can be reverted with normal commits while preserving subsequent work.
