# Olo Medical

Explore [the devices](https://olomedical.com/devices), read the [engineering notes](https://olomedical.com/devices/notes) or use the [guide for the current wristband](https://olomedical.com/wristband/).

This repository tracks the public website and new Olo Band work. The four custom devices are design studies. None has been built or offered for sale. No emergency call, monitoring service or treatment is provided by these pages.

## Website

The same navigation connects 15 public pages, the tour and the design notes. On the home page choose any model to explore it. On the current band guide, select a number on the face to find its explanation. Each explanation remains visible in print. The offline setup guides use their own pinned list of files.

The site build reads public, anonymous HTML and the existing setup worker from the original content site. `site/edition/pages.json` lists the exact inputs and SHA-256 digests. A changed or redirected source stops the build. Only the paths in this list are requested. To use an existing local copy set `OLO_PUBLIC_INPUT` to its document root. Existing media, guide scripts and styles continue to be served by their original publisher on the live site. They are outside this change set.

## Tour

Scroll to turn each 3D model and open the cutaway. Scroll back to reassemble it. You can also use the buttons or choose the gallery with stills, full films and a separate 3D viewer. The viewer and fonts are served from the same site. Their license files live beside the assets.

With Node 24 run the following in this checkout.

```sh
cd site
npm test
```

This builds all 17 public documents and checks the media, interactions and descriptions. The browser models, films and transparent frames are included. The rendering work illustrates earlier design geometry. For current engineering limitations use the design notes. The site uses extensionless addresses and byte ranges in production.

This public history starts with the website release. It omits account infrastructure, restricted areas, personal records, vendor material under restricted terms and internal project history.
