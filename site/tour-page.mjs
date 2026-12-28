// Build the public device page from the published models and CAD films.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mast, footer } from "./edition/navigation.mjs";
import { devices, exposure, family, studioFov } from "./tour.mjs";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const esc = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16m-7-7 7 7 7-7"/></svg>';
const play = '<svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 3a1 1 0 0 1 1.5-.9l12 7a1 1 0 0 1 0 1.8l-12 7A1 1 0 0 1 4 17Z"/></svg>';
const turn = '<svg width="26" height="18" viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13c5-1 8-2 8-5 0-3-5-5-12-5S2 5 2 8s5 5 11 5m-3-3 3 3-3 3"/></svg>';

const watch = (set, title, label = "Play film") => `<a class="watch" href="${set.film}" aria-label="Play ${title} film">${play}${label}</a>`;
const film = (set, title) => `<dialog aria-label="${title} film">
  <form method="dialog"><button aria-label="Close film" autofocus>×</button></form>
  <a class="direct" href="${set.film}" hidden>Open film directly</a>
  <video src="${set.film}" data-poster="${set.poster}" aria-label="${title} film" width="${set === family ? 1600 : 1080}" height="${set === family ? 1000 : 1080}" muted playsinline preload="none" controls></video>
</dialog>`;

const readout = `<button class="readout" type="button" aria-label="Hear an example, 163.5 pounds" hidden>
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">
    <path d="M3 9h4l5-4v14l-5-4H3zM15.5 8Q19 12 15.5 16M19 5Q25 12 19 19"/>
  </svg><span>Hear an example</span>
</button><audio src="/edition/scale-example.mp3" preload="none"></audio>`;

function chapter(device, i) {
  const { id, name, model, orbit, point, normal, label, alt, hero, aim, distance, arc } = device;
  const title = "Olo " + name;
  return `<section class="story" id="${id}" aria-labelledby="${id}-name" data-orbit="${orbit.join(" ")}" data-arc="${arc}" data-distance="${distance}">
  <div class="pin">
    <div class="scene">
      <div class="copy">
        <div class="index"><span>${title}</span><i aria-hidden="true"></i><a href="/devices/notes#${id}" aria-label="${i ? title + ' concept' : 'Concept · No call service'}">${i ? "Concept" : "Concept · No call service"} ↗</a></div>
        <h2 id="${id}-name"><span class="sr">${title}. </span>${esc(device.headline)}</h2>
        <div class="lines" aria-live="polite" aria-atomic="true">
          <p class="lead">${esc(device.lead)}</p>
          <p class="detail" aria-hidden="true">${esc(device.detail)}</p>
        </div>
      </div>
      <figure class="visual">
        <div class="stage">
          <model-viewer src="${model}" alt="${esc(alt)}" poster="${hero}" loading="${i ? "lazy" : "eager"}"
            camera-controls disable-zoom disable-pan touch-action="pan-y" interaction-prompt="none"
            camera-orbit="${orbit[0]}deg ${orbit[1]}deg ${distance}m" interpolation-decay="15"
            camera-target="${aim.map(t => t + "m").join(" ")}" field-of-view="${studioFov.toFixed(6)}deg"
            max-camera-orbit="auto auto ${(distance * 1.2).toFixed(6)}m"
            environment-image="neutral" exposure="${exposure[id]}">
            <img slot="poster" src="${hero}" alt="${esc(alt)}" width="864" height="864" loading="${i ? "lazy" : "eager"}" fetchpriority="${i ? "auto" : "high"}">
            <span slot="hotspot-feature" class="point" data-visibility-attribute="visible"
              data-position="${point}" data-normal="${normal || "0 1 0"}" aria-hidden="true"></span>
          </model-viewer>
        </div>
        <div class="demo" hidden>
          <canvas width="864" height="864" role="img" hidden aria-label="${esc(device.action)}"></canvas>
        </div>
        <div class="at-home">
          <img src="${device.home}" alt="${esc(device.photo)}" width="1254" height="1254" loading="lazy" decoding="async" aria-hidden="true">
        </div>
        <figcaption>
          ${id === "scale" ? readout : ""}
          <span class="drag">${turn} Drag to turn</span>
          <span class="feature">${esc(label)}</span>
          <span class="inside">${esc(device.reveal)}</span>
        </figcaption>
      </figure>
      <div class="actions">
        <button class="jump" type="button"><span>See it at home</span>${arrow}</button>
        ${watch(device, title)}
      </div>
      <div class="cue" aria-hidden="true">${arrow} Scroll to explore</div>
    </div>
  </div>
  ${film(device, title)}
</section>`;
}

const chapters = `
  <nav class="chapters" aria-label="Olo devices"><div class="menu">${devices.map(({ id, name }, i) => `<a href="#${id}"${i === 0 ? ' aria-current="location"' : ''}>${name}</a>`).join("")}</div></nav>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#ffffff">
<meta name="robots" content="noindex, nofollow">
<title>Olo devices · A day at home</title>
<meta name="description" content="See how four Olo concepts could help you make a call, hear your weight, find the next pill cup and take a photo at home.">
<link rel="canonical" href="https://olomedical.com/devices">
<link rel="icon" href="/devices/brand/olo.svg">
<link rel="preload" href="/devices/brand/type/atkinson-hyperlegible-next.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/devices/site.css">
<link rel="modulepreload" href="/devices/vendor/model-viewer.min.js">
<link rel="stylesheet" href="/edition/site.css">
<script defer src="/nav.js"></script>
</head>
<body>
<a class="skip" href="/devices/notes">Skip to the still gallery</a>
${mast("/devices", chapters)}
<main id="intro">
  <h1 class="sr">Olo devices for home</h1>
  ${devices.map(chapter).join("\n")}
  <section class="family" aria-labelledby="set">
    <h2 id="set">Olo at home</h2>
    <img src="${family.hero}" alt="The scale, mirror, band and pill box shown together at the same scale" width="1600" height="1000" loading="lazy">
    ${watch(family, "Olo family", "Watch all four")}
    ${film(family, "Olo family")}
    <div class="links">
      <a href="/devices/notes#status" id="status">About the designs</a>
      <a href="/devices/notes#record" id="record">Sharing</a>
      <a href="/devices/notes#help" id="help">Call limits</a>
      <a href="/wristband/">Wristband guide</a>
    </div>
  </section>
</main>
<div class="disclosure">
  <p>Illustrations of earlier designs. Example screens and voice. Nothing on this page has been built, tested or offered for sale.</p>
  <a href="#band">Back to top ${arrow}</a>
</div>
${footer}
<script type="module" src="/devices/site.js"></script>
<script type="module" src="/devices/vendor/model-viewer.min.js"></script>
</body>
</html>
`;

// The site's existing missing-device response keeps its 404 status and policy.
const missing = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Page not found · Olo Medical</title>
<link rel="icon" href="/devices/brand/olo.svg">
<link rel="stylesheet" href="/devices/site.css">
<link rel="stylesheet" href="/edition/site.css">
<script defer src="/nav.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${mast("/devices/404")}
<main id="main" class="wrap missing" tabindex="-1">
  <div>
    <h1>We can’t find that page.</h1>
    <a href="/devices">See the devices ${turn}</a>
  </div>
  <img width="1600" height="1000" src="${family.still}" alt="Olo Scale, Mirror, Band and Pill Box concepts">
</main>
${footer}
</body>
</html>
`;
writeFileSync(here("public/devices/404.html"), missing);
writeFileSync(here("public/devices.html"), html);
console.log(`wrote public/devices.html (${html.length} characters)`);

// Build one small client file so a page cannot mix two releases during a rollout.
const player = ["public/edition/playback.js", "recovery.mjs", "tour-player.mjs"]
  .map(path => readFileSync(here(path), "utf8").replace('import { bufferedStart, resumeBuffered } from "./public/edition/playback.js";\n', ''));
writeFileSync(here("public/devices/site.js"), "// Generated from playback.js, recovery.mjs and tour-player.mjs.\n" + player.join("\n"));
