// The main tour works as an ordinary document. Interactive controls are optional.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mast, footer, arrow, play } from "./edition/navigation.mjs";
import { esc, icon } from "./media.mjs";
import { devices, family, film, portraitFilm, preview, requestFilm, captions, images } from "./tour.mjs";

const here = path => fileURLToPath(new URL(path, import.meta.url));
const request = "Can you help me follow up on my call?";
const chapters = `<nav class="chapters" aria-label="Story and devices">
  <a href="#intro">Story</a><a href="#family">Family</a>
  ${devices.map(d => `<a href="#${d.id}">${d.name}</a>`).join("")}
</nav>`;

const cues = readFileSync(here("public" + captions), "utf8").trim().split("\n\n").slice(1)
  .map(cue => cue.split("\n").slice(1).join(" ").match(/^(?:<v ([^>]+)>)?(.*)$/).slice(1));
// Each note sits before the caption with that number. The rest is the film’s own dialogue.
const notes = {
  0: "It’s 5:15 am in San Francisco and 8:15 am in North Carolina. Before her dad’s heart bypass, Mia asks for one thing.",
  3: "Day four at home. Tom steps on a scale and looks at a wristband. Both are future concepts.",
  5: "In Olo Heart, he traces the dial to “Somewhat worse” and checks “Tired.”",
  6: "In a concept view, he shares the check-in.",
  7: "Mia reads it on her phone.",
  9: "She calls the number on his going-home papers.",
  15: "That evening.",
};
const script = [];
cues.forEach(([who, words], at) => {
  if (notes[at]) script.push({ note: notes[at] });
  const last = script.at(-1);
  if (who && last?.who === who) last.said.push(words);
  else script.push(who ? { who, said: [words] } : { note: words });
});
const transcript = script.map(part => part.note ? `<p>${esc(part.note)}</p>`
  : `<p><strong>${esc(part.who)}</strong> “${esc(part.said.join(" "))}”</p>`).join("\n  ");

const intro = `<section class="feature story" id="intro" aria-labelledby="headline">
  <div class="opening-shot">
    <img src="${images.opening}" width="1280" height="1000" fetchpriority="high" alt="A hand holds a phone showing Thomas’s plan in Olo Heart">
    <video muted playsinline aria-hidden="true" preload="none" data-intro="${preview}"></video>
  </div>
  <div class="opening">
    <p class="eyebrow">Olo Heart · Fictional story</p>
    <h1 id="headline">“Coffee’s <span>on me.”</span></h1>
    <p>Dad’s home after heart bypass in North Carolina. His daughter picks up in San Francisco at 5:15 am.</p>
    <div class="actions">
      <a class="solid" href="${film}" data-watch data-portrait="${portraitFilm}">${play} Watch their story <span>1:00</span></a>
      <a href="#message">See his text ${icon("down")}</a>
    </div>
  </div>
  <dialog aria-label="Coffee’s on me, a fictional story" class="cinema">
    <div class="cinema-bar">
      <a href="#transcript" data-read>Read the story</a>
      <button type="button" data-cc aria-pressed="false" aria-label="English captions" hidden><span aria-hidden="true">CC</span></button>
      <button type="button" aria-label="Close film" autofocus>×</button>
    </div>
    <video src="${film}" aria-label="A dad four days home from bypass surgery, his daughter and their morning calls" width="1920" height="1080" controls playsinline preload="none">
      <track kind="captions" src="${captions}" srclang="en" label="English" default>
    </video>
    <a class="direct" href="${film}" hidden>Open film directly</a>
  </dialog>
</section>`;

const before = `<div data-version="before" class="moment">
  <div class="conversation">
    <img src="${images.before}" width="1248" height="994" loading="lazy" alt="The Golden Gate Bridge before sunrise and tea pouring into a cup in the morning light">
    <div class="messages">
      <p class="sent">How are you, Dad?</p><p>I’m fine, honey.</p>
    </div>
  </div>
  <div class="steps">
    <h3>Before surgery</h3>
    <p>She keeps meaning to ask who’ll drive Dad home.</p>
    <h3>Four days home</h3>
    <p>She hangs up wondering what “fine” means.</p>
  </div>
</div>`;

const after = `<div data-version="after" class="moment">
  <div class="conversation">
    <img src="${images.after}" width="1248" height="994" loading="lazy" alt="His daughter reads her phone, then picks up a pen">
    <div class="messages"><p><strong>Dad · 5:15 am</strong>${request}</p></div>
  </div>
  <div class="steps">
    <h3>Before surgery</h3>
    <p>They go through Dad’s plan together. Her brother will drive. She’ll take the morning calls.</p>
    <h3>Four days home</h3>
    <p>Dad checks “Tired.” He asks his daughter to help him follow up, and she calls his surgery team.</p>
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
      <h3>Coffee’s on me</h3>
      ${transcript}
      <p class="fine">This is a fictional story about heart bypass surgery (CABG). It shows one invented family, not a result to expect. The app scenes are recordings of Olo Heart running in the iPhone Simulator with sample data. The wristband, scale and shared check-in are future concepts. They aren’t in the app. Tom, Mia and Jo are AI-generated characters with synthetic voices. Olo Heart is in private testing. Sample mode can’t send a message.</p>
    </div>
  </details>
</section>`;

const familyStory = `<section id="family" class="distance" aria-labelledby="near">
  <div class="wrap future">
    <div>
      <p class="eyebrow">Olo Heart · Private testing</p>
      <h2 id="near">What can she see?</h2>
      <p>Only his text. Dad reviews it in Messages and decides whether to send it. No remote monitoring or automatic alerts. The shared check-in in the film is a concept.</p>
      <a class="more" href="/for/patients/#family">See Dad’s choices ${arrow}</a>
      <details class="idea">
      <summary>Family view · Concept only</summary>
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
      </details>
    </div>
    <figure class="app-recording">
      <video width="804" height="1748" src="${requestFilm}" poster="${images.request}"
        controls muted playsinline preload="none" aria-label="Dad selects Help me follow up and reads his draft in Olo Heart. No message is sent."></video>
      <figcaption class="fine">iPhone Simulator · Sample data</figcaption>
      <a href="${requestFilm}">Open the app recording ${arrow}</a>
    </figure>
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
<title>Coffee’s on me · Olo Heart and devices for home</title>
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
