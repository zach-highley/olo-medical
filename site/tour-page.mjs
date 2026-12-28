// The main tour works as an ordinary document. Interactive controls are optional.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mast, footer, arrow, play } from "./edition/navigation.mjs";
import { esc, icon } from "./media.mjs";
import { devices, family, film, captions, images } from "./tour.mjs";

const here = path => fileURLToPath(new URL(path, import.meta.url));
const request = "Could you help me follow up on a call and make sure I have the next step written down?";
const chapters = `<nav class="chapters" aria-label="Story and devices">
  <a href="#intro">Story</a><a href="#family">Family</a>
  ${devices.map(d => `<a href="#${d.id}">${d.name}</a>`).join("")}
</nav>`;

function portrait(place, time, src, alt) {
  return `<figure>
    <img src="${src}" width="1586" height="992" fetchpriority="high" alt="${alt}">
    <figcaption><span>${place}</span><span>${time}</span></figcaption>
  </figure>`;
}

const lines = readFileSync(here("public" + captions), "utf8").trim().split("\n\n").slice(1)
  .map(cue => cue.split("\n").slice(1).join(" "));
const transcript = [0, 4, 7, 11, 16, 19].map((start, i, all) =>
  `<p>${esc(lines.slice(start, all[i + 1]).join(" "))}</p>`).join("\n");

const intro = `<section class="feature story" id="intro" aria-labelledby="headline">
  <div class="pair">
    ${portrait("North Carolina", "8:15 am", images.carolina, "Dad on the phone at breakfast in North Carolina")}
    ${portrait("San Francisco", "5:15 am", images.sanfrancisco, "His daughter picking up in San Francisco before sunrise")}
  </div>
  <div class="opening">
    <p class="eyebrow">Olo Heart · Fictional story</p>
    <h1 id="headline">“I’m fine, honey.”</h1>
    <p>Dad’s home after heart bypass. His daughter’s across the country.</p>
    <div class="actions">
      <a class="solid" href="${film}" data-watch>${play} Watch their story <span>0:51</span></a>
      <a href="#message">See his text ${icon("down")}</a>
    </div>
  </div>
  <dialog aria-label="Dad’s text, a fictional story" class="cinema">
    <div class="cinema-bar">
      <a href="#transcript" data-read>Read the story</a>
      <button type="button" data-cc aria-pressed="false" aria-label="English captions" hidden><span aria-hidden="true">CC</span></button>
      <button type="button" aria-label="Close film" autofocus>×</button>
    </div>
    <video src="${film}" aria-label="A daughter tells the story of her dad’s call after bypass surgery" width="1200" height="1000" controls playsinline preload="none">
      <track kind="captions" src="${captions}" srclang="en" label="English" default>
    </video>
    <a class="direct" href="${film}" hidden>Open film directly</a>
  </dialog>
</section>`;

const before = `<div data-version="before" class="moment">
  <div class="conversation">
    <img src="${images.papers}" width="1586" height="992" loading="lazy" alt="Dad and his daughter look through his paperwork before surgery">
    <div class="messages">
      <p class="sent">How are you, Dad?</p><p>I’m fine, honey.</p>
    </div>
  </div>
  <div class="steps">
    <h3>Before surgery</h3>
    <p>His team’s phone number is somewhere in that stack of papers.</p>
    <h3>Two days home</h3>
    <p>She hears “I’m fine.” She can’t see the toast he’s barely touched.</p>
  </div>
</div>`;

const after = `<div data-version="after" class="moment">
  <div class="conversation">
    <img src="${images.pen}" width="1586" height="992" loading="lazy" alt="A pen in his daughter’s hand as she calls him back">
    <div class="messages"><p><strong>Dad · 5:15 am</strong>${request}</p></div>
  </div>
  <div class="steps">
    <h3>Before surgery</h3>
    <p>Dad saves his surgery team’s number in Olo Heart.</p>
    <h3>Two days home</h3>
    <p>Dad’s barely eating or sleeping. His check-in helps him find the words to call his team.</p>
    <p>He chooses “Help me follow up” and texts her. She calls back, pen in hand.</p>
    <a class="more" href="/heart/#check-in">Try the check-in ${arrow}</a>
  </div>
</div>`;

const comparison = `<section class="difference wrap" id="message" aria-labelledby="changed">
  <div class="heading">
    <h2 id="changed">What changed?</h2>
    <div class="switch" role="group" aria-label="Compare their experience" hidden>
      <button data-compare="before" aria-pressed="false">Before Olo</button>
      <button data-compare="after" aria-pressed="true">After Olo</button>
    </div>
  </div>
  <div class="versions" aria-live="polite">
    <h3 class="plain">Before Olo</h3>${before}
    <h3 class="plain">After Olo</h3>${after}
  </div>
  <details id="transcript">
    <summary>Read the story</summary>
    <div class="script">
      <h3>As told by his daughter</h3>
      ${transcript}
      <p class="fine">This fictional story about coronary artery bypass grafting (CABG) uses illustrated scenes and a computer voice. Olo Heart is in private testing.</p>
    </div>
  </details>
</section>`;

const familyStory = `<section id="family" class="distance" aria-labelledby="near">
  <div class="wrap future">
    <div>
      <p class="eyebrow">Today · Olo Heart private beta</p>
      <h2 id="near">What can she see?</h2>
      <p>Only his text. Dad reviews it in Messages and decides whether to send it. No remote monitoring or automatic alerts.</p>
      <a class="more" href="/for/patients/#family">See Dad’s choices ${arrow}</a>
    </div>
    <div class="idea">
      <p class="eyebrow">Family view · Concept only</p>
      <h3>What if Dad could share a check-in?</h3>
      <div class="phone">
        <p>Her phone · San Francisco</p>
        <p class="clock">5:06 am</p>
        <div class="preview" aria-live="polite" aria-atomic="true">
          <div class="initial" aria-hidden="true"></div>
          <p data-note="8:06 am · “Could you join my call with the nurse?”">
            <strong>Dad · North Carolina</strong><span data-sample>Checked in at 8:06 am.</span>
          </p>
        </div>
      </div>
      <div class="switch" role="group" aria-label="Imagine what Dad would choose to share" hidden>
        <button data-share="time" aria-pressed="true">Time only</button>
        <button data-share="note" aria-pressed="false">Add his note</button>
      </div>
      <p class="fine">Dad would decide what she sees. This isn’t in the app.</p>
    </div>
  </div>
</section>`;

const readout = `<button class="readout" type="button" aria-label="Hear an example, 163.5 pounds" hidden>
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">
    <path d="M3 9h4l5-4v14l-5-4H3zM15.5 8Q19 12 15.5 16M19 5Q25 12 19 19"/>
  </svg><span>Hear an example</span>
</button><audio src="/edition/scale-example.mp3" preload="none"></audio>`;


function chapter(device) {
  const { id, name, home, routine, description, photo, headline, lead } = device;
  return `<section id="${id}" class="routine" aria-labelledby="${id}-name" data-routine="${id}">
    <div class="wrap film-pair">
      <div class="copy">
        <p class="eyebrow">Olo ${name}</p>
        <h2 id="${id}-name">${esc(headline)}</h2>
        <p>${esc(lead)}</p>
        ${id === "scale" ? readout : ""}
        <a class="fine details-link" href="/devices/notes#${id}" aria-label="Olo ${name} design and limits">
          ${id === "band" ? "Concept · No call service" : "Concept"} ${icon("link")}
        </a>
      </div>
      <figure class="clip">
        <div class="window">
          <img src="${home}" width="1254" height="1254" alt="${esc(photo)}" loading="lazy" fetchpriority="low" decoding="async">
          <video src="${routine}" width="1080" height="960" muted playsinline preload="none" aria-label="${esc(description)}"></video>
        </div>
        <figcaption class="sr">${esc(description)}</figcaption>
        <a class="toggle" href="${routine}" aria-label="Play Olo ${name} example">${icon("play")}${icon("pause")}<span class="sr">Play</span></a>
      </figure>
    </div>
  </section>`;
}

const designs = `<section class="designs" aria-labelledby="ideas">
  <div class="wrap label">
    <h2 id="ideas">Four ideas for home.</h2>
    <p>These four designs haven’t been built or tested. They’re not for sale.</p>
  </div>
  ${devices.map(chapter).join("\n")}
  <div class="links wrap">
    <a href="/devices/notes" class="more">Design gallery ${arrow}</a>
    <a href="/devices/notes#status" id="status">About the designs</a>
    <a href="/devices/notes#record" id="record">Sharing</a>
    <a href="/devices/notes#help" id="help">Call limits</a>
    <a href="/wristband/">Wristband guide</a>
    <a href="#intro">Back to top ↑</a>
  </div>
</section>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#ffffff">
<meta name="robots" content="noindex, nofollow">
<title>Dad’s text · Olo Heart and devices for home</title>
<meta name="description" content="A daughter in San Francisco helps her dad after heart bypass in North Carolina. Watch their fictional story and see four ideas for life at home.">
<link rel="canonical" href="https://olomedical.com/devices">
<link rel="icon" href="/devices/brand/olo.svg">
<link rel="preload" href="/devices/brand/type/atkinson-hyperlegible-next.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/devices/site.css">
<link rel="stylesheet" href="/edition/site.css">
<script defer src="/nav.js"></script>
</head>
<body>
<a class="skip" href="#intro">Skip to story</a>
${mast("/devices", chapters)}
<main>
${intro}
${comparison}
${familyStory}
${designs}
</main>
${footer}
<script type="module" src="/devices/site.js"></script>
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
    <a href="/devices">See the devices ${arrow}</a>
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
