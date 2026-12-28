// Render one static page. No client templating or remote asset requests.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { cuff, devices, helpPath } from "./content.mjs";
import { esc, gallery, icon, overview } from "./media.mjs";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const index = (i) => String(i + 1).padStart(2, "0");
const notice = "Nothing on this page has been built, tested or offered for sale.";
const menu = [
  ...devices.map((d) => [d.id, d.short]),
  ["record", "Connections"],
].map(([id, name]) => `<a href="#${id}">${esc(name)}</a>`).join("\n      ");

const masthead = `<a class="skip" href="#intro">Skip to the designs</a>
<header class="masthead">
  <nav class="wrap" aria-label="Explore the page">
    <a class="wordmark" href="/devices" aria-label="Return to the Olo devices tour">
      <img src="/devices/brand/olo.svg" alt="" width="38" height="38">
      Olo <span>Tour</span>
    </a>
    <div class="routes">
      ${menu}
    </div>
    <a href="#status" class="progress-link">Design status ${icon("link")}</a>
    <details class="compact">
      <summary aria-label="Device menu">${icon("menu")}</summary>
      <div>${menu}</div>
    </details>
  </nav>
</header>`;

const hero = `<section class="hero wrap" id="intro" aria-labelledby="headline">
  <div class="intro">
    <a class="kicker" href="/devices">← Back to the tour</a>
    <h1 id="headline">How the designs work.</h1>
    <p class="lead">Four devices designed around everyday routines, from a morning weigh-in to a photo you can share.</p>
    <p class="notice">${notice}</p>
    <a class="explore" href="#scale">Explore the designs ${icon("down")}</a>
  </div>
  ${overview}
  <p class="legend">The images, films and 3D models are computer renders of earlier designs. The notes reflect the latest engineering work.</p>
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
    <dl class="figures" aria-label="Design specifications">
      ${d.figures.map(([value, label]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("\n      ")}
    </dl>
    <div class="status-note">
      <h3>Design status</h3>
      <p>${esc(d.status)}</p>
    </div>
  </div>
  ${d.id === "band" ? `<aside class="calls" id="help" aria-labelledby="help-title">
    <h3 id="help-title">How a call would start</h3>
    <p>${esc(helpPath)}</p>
  </aside>` : ""}
</section>`;

const record = `<section id="record" class="connections" aria-labelledby="record-title">
  <div class="wrap split">
    <div>
      <p class="kicker">Connections</p>
      <h2 id="record-title">One place to look back.</h2>
      <p class="lead">The plan is to bring these records together in the Olo app. A separate upper-arm cuff would take its own readings and pass them to the app unchanged.</p>
      <p>The cuff would come from another maker. Compatibility still needs to be checked.</p>
    </div>
    <table>
      <caption class="sr-only">Examples of the proposed routes to the Olo record</caption>
      <thead><tr><th scope="col">Device</th><th scope="col">Record</th><th scope="col">Connection</th></tr></thead>
      <tbody>
        ${[...devices, cuff].map(({ short, name, connection: [link, record] }) => `<tr>
          <th scope="row">${esc(short || name)}</th><td>${esc(record)}</td><td>${esc(link)}</td>
        </tr>`).join("\n        ")}
      </tbody>
    </table>
  </div>
</section>`;

const work = `<section id="status" class="plan" aria-labelledby="plan-title">
  <div class="wrap split">
    <div>
      <p class="kicker">Prototype plan</p>
      <h2 id="plan-title">First, one corner of the scale.</h2>
      <p class="lead">A single corner holds a weight sensor, its cable and the foot of the scale. We’d fit those parts together before cutting a full glass platform.</p>
      <p>No custom circuit board is ready to order. These are the first physical checks we’d ask a manufacturer to make.</p>
    </div>
    <ol class="trials" role="list">
      ${devices.map((d, i) => `<li>
        <a href="#${d.id}">
          <span class="number">${index(i)}</span>
          <span><strong>${esc(d.short)} · ${esc(d.trial)}</strong>${esc(d.question)}</span>
          ${icon("up")}
        </a>
      </li>`).join("\n      ")}
    </ol>
  </div>
</section>`;

const html = `<!doctype html>
<html lang="en" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f8f9f6">
<meta name="robots" content="noindex, nofollow">
<title>Design notes · Olo Medical</title>
<meta name="description" content="Four Olo designs for everyday routines at home. ${notice}">
<link rel="canonical" href="https://olomedical.com/devices/notes">
<link rel="icon" href="/devices/brand/olo.svg">
<link rel="preload" href="/devices/brand/type/source-serif-4.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/devices/brand/type/atkinson-hyperlegible-next.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/devices/notes.css">
<link rel="stylesheet" href="/devices/gallery.css">
</head>
<body>
${masthead}
<main>
${hero}
${devices.map(device).join("\n")}
${record}
${work}
</main>
<footer class="wrap">
  <div>
    <p><strong>${notice}</strong></p>
    <p>All figures come from design files and calculations. There are no measurements from a physical device.</p>
    <p>Olo plans to start with wellness features. The pill box and proposed calling features need separate review. No design here offers a diagnosis or treatment.</p>
  </div>
  <a class="back" href="#top">Back to top ${icon("up")}</a>
</footer>
<script type="module" src="/devices/notes.js"></script>
</body>
</html>
`;

writeFileSync(here("public/devices/notes.html"), html);
console.log(`wrote public/devices/notes.html (${html.length} characters)`);
