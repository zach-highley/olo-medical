# Olo Medical

[Watch Dad’s story](https://olomedical.com/devices) · [What can his daughter see?](https://olomedical.com/devices#family) · [Hear the scale](https://olomedical.com/devices#scale) · [Read a wristband screen](https://olomedical.com/wristband/)

It’s 5:15 am in San Francisco. Her dad is in North Carolina, four days home after heart bypass. Watch their 45-second story in [portrait](site/public/devices/media/film/their-call-phone.mp4) or [landscape](site/public/devices/media/film/their-call.mp4). [Read the transcript](https://olomedical.com/devices#transcript) or watch the [uncut request screen](site/public/devices/media/film/his-request.mp4). We recorded Olo Heart in the iPhone Simulator with sample data. The family is fictional. Olo Heart is in private testing. Dad decides what to send in Messages. The proposed family view is a concept.

The four custom devices are design studies. The illustrations show intended use. No call, monitoring, diagnosis or treatment service is available here. The wristband guide covers a separate device.

## Explore

- Compare [before and after Olo](https://olomedical.com/devices#message). Watch [four ideas for home](https://olomedical.com/devices#ideas). See the [film credits and editing source](site/film).
- Use the [gallery](https://olomedical.com/devices/notes) for stills, films and 3D controls.
- On the wristband page, tap a number for an explanation. Print the page to keep all three explanations.
- Find the [current edit and credits](site/film/morning/) and the [earlier illustrated film and production checks](reports/five-fifteen).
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
