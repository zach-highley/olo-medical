// Render one static page. No client templating or remote asset requests.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { mast, footer } from "./edition/navigation.mjs";
import { devices, helpPath } from "./content.mjs";
import { esc, gallery, icon, overview } from "./media.mjs";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const index = (i) => String(i + 1).padStart(2, "0");
const notice = "Nothing on this page has been built, tested or offered for sale.";
const masthead = `<a class="skip" href="#intro">Skip to devices</a>
${mast("/devices/notes")}`;

const hero = `<section class="hero wrap" id="intro" aria-labelledby="headline">
  <div class="intro">
    <a class="kicker" href="/devices">← Back to the tour</a>
    <h1 id="headline">At home.</h1>
    <p class="lead">Choose a design to see how it could help.</p>
    <p class="notice">${notice}</p>
    <a class="explore" href="#scale">See the Scale ${icon("down")}</a>
  </div>
  ${overview}
  <p class="legend">These are computer renders of earlier designs. Screens and readings are examples.</p>
</section>`;

const device = (d, i) => `<section class="chapter wrap" id="${d.id}" aria-labelledby="${d.id}-title">
  <div class="chapter-heading">
    <p class="kicker"><span class="number">${index(i)}</span> ${esc(d.kind)}</p>
    <h2 id="${d.id}-title">${esc(d.name)}</h2>
  </div>
  ${gallery(d)}
  <div class="description">
    <p>${esc(d.intent)}</p>
    <p>${esc(d.limit)}</p>
    <a class="home-link" href="/devices#${d.id}"><img src="/edition/at-home-${d.id}.webp" alt="" loading="lazy" width="80" height="80">See ${esc(d.short)} at home ${icon("link")}</a>
    ${d.id === "band" ? `<div id="help"><details>
      <summary>How would a call work?</summary><p>${esc(helpPath)}</p>
    </details></div>` : ""}
  </div>
</section>`;

const limits = `<div class="limitations wrap" id="status">
  <p>${notice} The pill box and proposed calling features need separate review.</p>
  <p id="record">The images show concepts. No readings, photos or calls are sent from this gallery.</p>
  <a class="back" href="#top">Back to top ${icon("up")}</a>
</div>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#ffffff">
<meta name="robots" content="noindex, nofollow">
<title>Device gallery · Olo Medical</title>
<meta name="description" content="Four Olo designs for everyday routines at home. ${notice}">
<link rel="canonical" href="https://olomedical.com/devices/notes">
<link rel="icon" href="/devices/brand/olo.svg">
<link rel="preload" href="/devices/brand/type/atkinson-hyperlegible-next.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/devices/notes.css">
<link rel="stylesheet" href="/devices/gallery.css">
<link rel="stylesheet" href="/edition/site.css">
<script defer src="/nav.js"></script>
</head>
<body>
${masthead}
<main>
${hero}
${devices.map(device).join("\n")}
${limits}
</main>
${footer}
<script type="module" src="/edition/playback.js"></script>
<script type="module" src="/devices/notes.js"></script>
</body>
</html>
`;

writeFileSync(here("public/devices/notes.html"), html);
console.log(`wrote public/devices/notes.html (${html.length} characters)`);
