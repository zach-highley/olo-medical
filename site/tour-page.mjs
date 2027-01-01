// The main tour works as an ordinary document. Interactive controls are optional.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mast, footer, arrow, play } from "./edition/navigation.mjs";
import { esc, icon } from "./media.mjs";
import { requests } from "./edition/requests.mjs";
import { cinemaDialog, poster, watch } from "./edition/coffee.mjs";
import { devices, family, preview, requestFilm, captions, images } from "./tour.mjs";

const here = path => fileURLToPath(new URL(path, import.meta.url));
const request = requests.get("Help me follow up");
const chapters = `<nav class="chapters" aria-label="Story and devices">
  <a href="#intro">Story</a><a href="#family">Family</a>
  ${devices.map(d => `<a href="#${d.id}">${d.name}</a>`).join("")}
</nav>`;

const cues = readFileSync(here("public" + captions), "utf8").trim().split("\n\n").slice(1)
  .map(cue => {
    const [timing, ...lines] = cue.split("\n");
    const start = Number(timing.split(" --> ")[0].slice(6));
    return [start, ...lines.join(" ").match(/^(?:<v ([^>]+)>)?(.*)$/).slice(1)];
  });
// Place each action before the first caption it accompanies. Keep names and
// spoken words in the VTT so both versions and the transcript stay in sync.
const notes = new Map([
  [0.06, "Before his heart bypass, Tom talks to his daughter, Mia."],
  [2.64, "Dad opens “Get ready for surgery” in Olo Heart."],
  [6.04, "It’s 5:15 am in San Francisco and 8:15 am in North Carolina."],
  [10.53, "In a future concept, Dad taps “Allow alerts” so Mia can hear about changes in his weight or pulse."],
  [11.95, "Day four at home. In Olo Heart, Dad picks “Somewhat worse,” chooses “Tired” and taps Save."],
  [18.62, "Two device concepts. The scale shows 3.5 pounds more than yesterday. His wristband shows a higher pulse."],
  [26.36, "The alert reads “Dad’s readings changed.” Mia taps “Call Dad” in San Francisco."],
  [38.74, "Mia calls Dad’s surgery team."],
  [45.02, "Dad’s phone rings."],
  [48.30, "In Olo Heart, Dad chooses “I got the call” and taps “Save call.” He sees that it’s saved."],
  [49.95, "The next morning, Mia calls again. Dad makes coffee."],
  [57.92, "Two cups of coffee. It’s 5:15 am for Mia and 8:15 am for Dad."],
]);
const script = [];
cues.forEach(([time, who, words]) => {
  if (notes.has(time)) script.push({ note: notes.get(time) });
  const last = script.at(-1);
  if (who && last?.who === who) last.said.push(words);
  else script.push(who ? { who, said: [words] } : { note: words });
});
const transcript = script.map(part => part.note ? `<p>${esc(part.note)}</p>`
  : `<p><strong>${esc(part.who)}</strong> “${esc(part.said.join(" "))}”</p>`).join("\n  ");

const intro = `<section class="feature story" id="intro" aria-labelledby="headline">
  <div class="opening-shot">
    <img src="${poster}" width="1122" height="1402" fetchpriority="high" alt="Mia laughs on the phone. Her dad smiles at the window.">
    <video muted playsinline aria-hidden="true" preload="none" data-intro="${preview}"></video>
  </div>
  <div class="opening">
    <p class="eyebrow">Fictional story · Family alerts are a concept</p>
    <h1 id="headline">“Coffee’s <span>on me.”</span></h1>
    <p>It’s 5:15 am in San Francisco. Mia’s phone lights up. Dad’s home after bypass in North Carolina.</p>
    <div class="actions">
      <a class="solid" ${watch}>${play} Watch their story <span>1:00</span></a>
      <a href="#message">What works today? ${icon("down")}</a>
    </div>
  </div>
  ${cinemaDialog("#transcript")}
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
    <p>Who’s driving Dad home? She forgot to ask.</p>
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
    <p>They open Dad’s plan. Her brother will drive. Mia will call each morning.</p>
    <h3>Four days home</h3>
    <p>Dad reviews the text in Messages. He decides whether to send it.</p>
    <a class="more" href="/heart/#check-in">Try the check-in ${arrow}</a>
  </div>
</div>`;

const comparison = `<section class="difference wrap" id="message" aria-labelledby="changed">
  <div class="heading">
    <h2 id="changed">In the app today</h2>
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
      <p class="fine">This fictional story about heart bypass surgery (CABG) uses licensed footage and synthetic voices. The people on screen play fictional roles. The app scenes show Olo Heart in the iPhone Simulator with sample data. The wristband, scale and automatic family alerts are future concepts. Olo Heart is in private testing. Sample mode can’t send a message.</p>
    </div>
  </details>
</section>`;

const familyStory = `<section id="family" class="distance" aria-labelledby="near">
  <div class="wrap future">
    <div>
      <p class="eyebrow">Olo Heart · Private testing</p>
      <h2 id="near">What can Mia see?</h2>
      <p>Only his text, if Dad sends it in Messages. No remote monitoring or automatic alerts.</p>
      <a class="more" href="/for/patients/#family">Try a sample text ${arrow}</a>
      <details class="idea">
      <summary>Family view · Concept only</summary>
      <h3>What if Dad could share a check-in?</h3>
      <div class="phone">
        <p>Her phone · San Francisco</p>
        <p class="clock">5:15 am</p>
        <div class="preview" aria-live="polite" aria-atomic="true">
          <div class="initial" aria-hidden="true"></div>
          <p data-note="8:15 am · “Could you join my call with the nurse?”">
            <strong>Dad · North Carolina</strong><span data-sample>Checked in at 8:15 am.</span>
          </p>
        </div>
      </div>
      <div class="switch" role="group" aria-label="Imagine what Dad would choose to share" hidden>
        <button data-share="time" aria-pressed="true">Time only</button>
        <button data-share="note" aria-pressed="false">Add his note</button>
      </div>
      <p class="fine">This view and the alert in the film are ideas for the future.</p>
      </details>
    </div>
    <figure class="app-recording">
      <div class="sample-screen">
        <video width="804" height="1748" src="${requestFilm}" poster="${images.request}"
          controls muted playsinline preload="none" aria-label="Dad selects Help me follow up and reads his draft in Olo Heart. No message is sent."></video>
        <button type="button" data-request hidden aria-label="Play app recording">
          ${icon("play")}${icon("pause")}<span>Play</span>
        </button>
      </div>
      <figcaption class="fine">iPhone Simulator · Sample data</figcaption>
      <a href="${requestFilm}">Open full size ${arrow}</a>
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
const player = ["public/edition/playback.js", "tour-player.mjs"].map(path => readFileSync(here(path), "utf8"));
writeFileSync(here("public/devices/site.js"), "// Generated from playback.js and tour-player.mjs.\n" + player.join("\n"));
