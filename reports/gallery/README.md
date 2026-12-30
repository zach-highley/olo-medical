# Keeping the device in view

[Open the gallery](https://olomedical.com/devices/notes) · [See the change](https://github.com/zach-highley/olo-medical/commit/ddfdca6e8c75f246bdd5d75cb6f2850bbc4d0950) · [Check the measurements](checks.json)

| Before, no WebGL | After, same browser setup | After, working 3D |
| --- | --- | --- |
| ![Empty Scale panel with a Reset view button](scale-before.png) | ![Still image of Scale with Play film and Retry 3D](scale-no-webgl.png) | ![Scale from a different angle after a simulated drag](scale-dragged.png) |

All three images are signed-out captures of the public gallery at a phone width. The third uses a working renderer. No model files changed.

## What went wrong

In one Chromium graphics configuration, WebGL failed even in an empty tab at desktop and phone sizes. The gallery still reported that each model had loaded. The visitor saw a blank square and **Reset view**. Six arrow presses and a simulated drag moved each model by zero degrees. The films played.

The gallery now keeps the still image until the model loads and the viewer reports a rendering surface with positive width and height. While 3D starts, the invisible viewer stays out of the tab order. If the visible viewer still has no rendering surface three seconds after loading, the page offers **Retry 3D**. The original 30-second timeout still covers a stalled download. A failure during playback leaves the film alone.

## TEST on 30 December 2026 UTC

| Signed-out browser on Linux | Public result |
| --- | --- |
| Desktop Chromium | Reached each model with the keyboard. Arrow keys and a mouse drag each moved all four models. Reset restored each angle. |
| WebKit and Chromium at phone widths | Two right-arrow presses turned each model 45°. Reset restored the starting angle. Chromium also turned each model about 115° on a simulated drag. Each browser finished the 12-second family film and all four 8-second gallery films. |
| Chromium with failed WebGL creation, then with WebGL explicitly disabled | Each run kept all four still images. Starting the Scale film during a second 3D attempt played through eight seconds. |
| Simulated playback failures in Chromium and WebKit on [the story page](https://olomedical.com/devices) | For a buffered Scale clip stuck at the start, the player tried two small seeks and one reload, then offered the file. A dropped request restored the still and the file link. The story player recovered on retry or offered a direct link if the retry also stalled. |

The working Chromium renderer logged graphics performance warnings during capture. A reported surface size cannot guarantee that every frame will draw. These checks used browser emulation. No physical phone, wearable or real iPhone Safari session was involved. The reproduction does not establish what caused any earlier mobile observation.

## Repeat the checks

From the repository root, run the first command with Node.js 24. The second uses Playwright with Chromium installed and a working default WebGL renderer. It makes signed-out read requests to the public gallery, first with WebGL disabled and then with the default renderer. It checks the fallback, Scale playback, desktop keyboard navigation and dragging. The additional phone and simulated failure observations above are in [checks.json](checks.json).

```sh
node --test site/test/gallery.test.mjs
node reports/gallery/check.mjs
```

For a manual check, pick Scale and choose **View in 3D**. When **Reset view** appears, press Shift+Tab twice to reach the model. Press the right arrow twice, reset, then play the film. If 3D cannot start, look for the still, **Retry 3D** and a working **Play film** button.
