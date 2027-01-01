# Olo Medical

[Watch their story](https://olomedical.com/devices) · [How to connect](https://olomedical.com/devices#family) · [Open Olo Family](https://app.olomedical.com/family/) · [Read a wristband screen](https://olomedical.com/wristband/)

Mia and her dad have coffee by phone. It’s eight in North Carolina and five in San Francisco. Four days after Dad gets home from bypass surgery, Mia wakes up to a ping.

**Coffee at eight** runs one minute. [Watch in portrait](site/public/devices/media/film/coffee-phone.mp4) or [landscape](site/public/devices/media/film/coffee.mp4), [read along](https://olomedical.com/devices#transcript) or [see just the setup](site/public/devices/media/film/family-setup.mp4).

**Family alerts are in private testing.** Dad chooses one person, and they both agree. A helper can see why to check in. Dad’s readings stay private. Either person can stop. Alerts can be late or missed. A person makes each call.

This fictional story combines licensed footage, synthetic voices, Olo Heart in the iPhone Simulator and Olo Family in a browser. The screens use TEST accounts and sample data. The calls and notification are staged. The four custom devices are design studies. The wristband guide covers a separate device.

## Explore

- Compare [before and after Olo](https://olomedical.com/devices#message). Watch [four ideas for home](https://olomedical.com/devices#ideas). See the [film credits and editing source](site/film).
- [Practice a call with Thomas](https://olomedical.com/heart/#call) or [read one of Dad’s texts](https://olomedical.com/for/patients/#family).
- Turn a device in the [gallery](https://olomedical.com/devices/notes). If your browser cannot show 3D, you can still see the device and play the film. [See the comparison and browser checks](reports/gallery/).
- On the wristband page, tap a number for an explanation. Print the page to keep all three explanations.
- [See the family alerts walkthrough and TEST results](reports/family-alerts/), including the two consent screens and the Scale playback checks.
- The [previous edition](reports/mornings/) includes timing, caption, phone layout and stall recovery checks.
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
