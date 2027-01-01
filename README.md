# Olo Medical

[Watch Dad’s story](https://olomedical.com/devices) · [What can his daughter see?](https://olomedical.com/devices#family) · [Hear the scale](https://olomedical.com/devices#scale) · [Read a wristband screen](https://olomedical.com/wristband/)

Mia gets up at 5:15 am in San Francisco to have coffee by phone with her dad in North Carolina. Four days after he comes home from bypass surgery, she gets a ping. On the call, something’s missing. She can’t hear his coffee grinder.

Watch [Coffee’s on me](https://olomedical.com/#example) in [portrait](site/public/devices/media/film/coffee-phone.mp4) or [landscape](site/public/devices/media/film/coffee.mp4). [Read the story](https://olomedical.com/devices#transcript) or see the [uncut request screen](site/public/devices/media/film/his-request.mp4).

The one-minute story uses licensed footage, synthetic voices and Olo Heart in the iPhone Simulator with sample data. **Family alerts, the scale and the custom wristband are future concepts.** Olo Heart is in private testing. Dad can review a text in Messages and choose whether to send it.

The four custom devices are design studies. The illustrations show intended use. No call, monitoring, diagnosis or treatment service is available here. The wristband guide covers a separate device.

## Explore

- Compare [before and after Olo](https://olomedical.com/devices#message). Watch [four ideas for home](https://olomedical.com/devices#ideas). See the [film credits and editing source](site/film).
- [Practice a call with Thomas](https://olomedical.com/heart/#call) or [read one of Dad’s texts](https://olomedical.com/for/patients/#family).
- Turn a device in the [gallery](https://olomedical.com/devices/notes). If your browser cannot show 3D, you can still see the device and play the film. [See the comparison and browser checks](reports/gallery/).
- On the wristband page, tap a number for an explanation. Print the page to keep all three explanations.
- See [the new film checks](reports/mornings/) for timing, captions, phone layouts and recovery after a stall.
- See [the previous morning call](https://github.com/zach-highley/olo-medical/tree/685f890b6ffed5871640418ec2e6d8e47a840c0e/reports/conversation/), including playback and caption checks.
- The [earlier check-in](reports/check-in/) and [first edit](reports/coffee/) are archived.
- Find the [current edit and credits](site/film/coffee/) and the [earlier illustrated film and production checks](reports/five-fifteen).
- The [earlier 3D tour report](reports/at-home.md) documents a previous release.
- See the [design research](reports/design-research.md), [rendering process](site/render) and [Band development checks](band).

## Check the site

With Node 24 run these commands.

```sh
cd site
npm test
```

The build checks 17 public pages, including the tour and gallery. The original public pages and setup worker are pinned in [the input manifest](site/edition/pages.json). A change to a source or a redirect stops the build. To use a saved copy set `OLO_PUBLIC_INPUT` to the source document root. The original publisher continues to serve the existing guide scripts, styles and media.

This repository contains the new website and Band work. The 3D viewer and fonts have license files alongside the assets. Account infrastructure, restricted areas, personal records, restricted vendor material and internal project history are outside this release.
