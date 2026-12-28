# Olo Medical

[Try the devices at home](https://olomedical.com/devices) · [Hear the scale](https://olomedical.com/devices#scale) · [Read a wristband screen](https://olomedical.com/wristband/)

The four custom devices are design studies. The illustrations show intended use. No call, monitoring, diagnosis or treatment service is available here. The wristband guide covers a separate device.

## Explore

- Scroll to turn a device and see an example at home. Scroll back, tap the buttons or use the [gallery](https://olomedical.com/devices/notes) for stills, films and 3D controls.
- On the wristband page, tap a number for an explanation. Print the page to keep all three explanations.
- View the [at-home screenshots, phone timing and live checks](reports/at-home.md).
- See the [design research](reports/design-research.md), [rendering process](site/render) and [Band development checks](band).

## Check the site

With Node 24 run these commands.

```sh
cd site
npm test
```

The build checks 17 public pages, including the tour and gallery. The original public pages and setup worker are pinned in [the input manifest](site/edition/pages.json). A change to a source or a redirect stops the build. To use a saved copy set `OLO_PUBLIC_INPUT` to the source document root. The original publisher continues to serve the existing guide scripts, styles and media.

This repository contains the new website and Band work. The 3D viewer and fonts have license files alongside the assets. Account infrastructure, restricted areas, personal records, restricted vendor material and internal project history are outside this release.
