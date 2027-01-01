# Olo films

[Coffee at eight](coffee/) is the current family film. Mia gets a ping at five in San Francisco. Her dad, three hours ahead in North Carolina, has already been up for a while. She calls to check on him.

The [portrait](../public/devices/media/film/coffee-phone.mp4) and [landscape](../public/devices/media/film/coffee.mp4) edits share a one-minute soundtrack and English captions. Both use licensed footage, synthetic voices, actual TEST screens and a recreated notification. The [17-second walkthrough](../public/devices/media/film/family-setup.mp4) shows Dad and Mia choosing family alerts. The custom wristband and scale are design concepts.

[The morning call](morning/) is the earlier 45-second film. Its [portrait](../public/devices/media/film/their-call-phone.mp4) and [landscape](../public/devices/media/film/their-call.mp4) cuts stay at their original addresses.

## Earlier illustrated version and the four routines

[Earlier story](../public/devices/media/film/five-fifteen.mp4) · [See the four examples](https://olomedical.com/devices#ideas)

A daughter in San Francisco gets a text from her dad in North Carolina. This 51-second fictional story follows their calls before and after his heart bypass. The dialogue and family are invented. Character illustrations were made with OpenAI image generation. The daughter's voice is synthetic, generated with Sound. The screen illustrations are examples. Its transcript is available in [the English caption file](../public/devices/media/film/five-fifteen.vtt).

Dad can still [review a text](https://olomedical.com/for/patients/#family) and decide whether to send it. [Family alerts](https://olomedical.com/devices#family) have a separate opt-in for both people in private testing. Only a person calls the care team.

Four seven-second silent edits pair everyday footage with illustrated designs for [Band](../public/devices/media/film/band-home.mp4), [Scale](../public/devices/media/film/scale-home.mp4), [Pill Box](../public/devices/media/film/pillbox-home.mp4) and [Mirror](../public/devices/media/film/mirror-home.mp4). The custom devices are unbuilt. No patient testimonials, clinical tests or working Olo prototypes appear. The photographs and moving shots of people doing everyday things imply no illness or endorsement.

## Footage credits

The extracts were edited, reframed and combined with original graphics, digital overlays or illustrated scenes. No source audio is used. Original clips remain with their creators and are available separately under the [Pexels license](https://www.pexels.com/license/) and [terms](https://www.pexels.com/terms-of-service/). The bridge image establishes the city. The clocks, time of day and events are part of the story.

| Shot | Video by | Clip |
| --- | --- | --- |
| San Francisco establishing view at dusk | [Asad Mehmood](https://www.pexels.com/video/golden-gate-bridge-at-dusk-aerial-view-34024355/) | 34024355 |
| Sun through leaves | [yudith djo](https://www.pexels.com/video/morning-sunlight-shining-through-tree-branches-17082576/) | 17082576 |
| Toast | [ArtHouse Studio](https://www.pexels.com/video/close-up-of-bread-popping-out-of-a-toaster-4571347/) | 4571347 |
| Moving shadows | [Hanna Pad](https://www.pexels.com/video/a-shadow-of-leaves-swaying-in-the-wind-8516625/) | 8516625 |
| Hand pressing a watch, digitally redrawn device | [Dario Fernandez Ruz](https://www.pexels.com/video/close-up-video-of-person-using-a-smartwatch-9130464/) | 9130464 |
| Stepping onto a scale | [Zlatin Georgiev](https://www.pexels.com/video/close-up-video-of-person-a-using-weighing-scale-7555158/) | 7555158 |
| Sorting a weekly organizer | [Yaroslav Shuraev](https://www.pexels.com/video/a-person-organizing-a-pill-box-8088659/) | 8088659 |
| Finding the mirror angle | [Ron Lach](https://www.pexels.com/video/an-elderly-woman-touching-her-skin-while-looking-at-mirror-8625272/) | 8625272 |

## Edit

The [finished films](../public/devices/media/film/) are already in the website. Running `npm test` in `site` does not need the original footage or rendering software.

To remake the edits, use Node 24, Playwright with its Chromium build, and FFmpeg with libx264, AAC and the standard filters. Supply licensed MP4 files as `INPUT/<clip number>.mp4`. [The manifest](sources.json) identifies the exact editions by digest. An updated source file will stop the render. The directory `frames` holds two additional illustrations and the original spoken narration. The other images and fonts come from the site. The renderer uses these files offline.

```sh
cd site/film
node render.mjs INPUT OUTPUT story band scale pillbox mirror
```

`render.mjs` selects clips and encodes H.264 at 25 fps. `graphics.js` draws type and controls. `story.js` and `routines.js` place the shots, graphics and callouts. The MP4s are encoded for progressive playback with the file index first. Allow for small rendering differences between browser, font and codec builds. If changing a line, update the captions and check the narration, timing, on-screen text and transcript together.
