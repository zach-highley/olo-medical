// The main tour works as an ordinary document. Interactive controls are optional.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mast, footer, arrow, play } from "./edition/navigation.mjs";
import { esc, icon } from "./media.mjs";
import { requests } from "./edition/requests.mjs";
import { cinemaDialog, poster, watch } from "./edition/coffee.mjs";
import { devices, family, preview, setupFilm, captions, images } from "./tour.mjs";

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
    const [, who, words] = lines.join(" ").match(/^(?:<v ([^>]+)>)?(.*)$/);
    // A visible name helps when the other person is on camera. The transcript
    // already groups each person's lines under their name.
    const name = who && who + " — ";
    return [start, who, name && words.startsWith(name) ? words.slice(name.length) : words];
  });
// Place each action before the first caption it accompanies. Keep names and
// spoken words in the VTT so both versions and the transcript stay in sync.
const notes = new Map([
  [0.09, "Before his heart bypass, Tom calls his daughter. He’s in North Carolina. Mia’s in San Francisco."],
  [6.92, "Mia has tested alerts on her phone. Dad enters her private code in Olo Heart and taps “Check code.”"],
  [10.13, "Dad checks her email and taps “Allow family alerts.”"],
  [12.4, "Mia checks his email and taps “Accept alerts.” Both see “Family alerts are on.”"],
  [14.31, "Day four at home. It’s just after five in San Francisco and eight in North Carolina."],
  [16.12, "Two device concepts. Dad steps on a scale. It shows 163.5 pounds. His band shows a higher pulse than usual."],
  [20.97, "A notification reads “Time to check in. Open Olo for details.”"],
  [27.85, "In Olo Family, Mia sees “Check on Dad” and “A pulse change.” Mia taps “Call Dad.”"],
  [38.19, "Mia calls Dad’s surgery team herself."],
  [43.97, "An incoming call from the surgery team."],
  [47.17, "Dad chooses “I got the call” in Olo Heart. He taps “Save call” and sees “Call saved in your recovery log.”"],
  [49.91, "The next morning, Mia calls again."],
  [57.23, "Two cups of coffee, three hours apart. It’s 5 am for Mia and 8 am for Dad."],
]);
for (const time of notes.keys()) {
  if (!cues.some(([start]) => time === start)) throw Error("Unmatched film action at " + time);
}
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
    <img src="${poster}" width="1122" height="1402" fetchpriority="high" alt="Mia in San Francisco and her dad in North Carolina on a phone call.">
    <video muted playsinline aria-hidden="true" preload="none" data-intro="${preview}"></video>
  </div>
  <div class="opening">
    <p class="eyebrow">Fictional story · Olo Heart</p>
    <h1 id="headline">Coffee <span>at eight.</span></h1>
    <p>It’s 5 am in San Francisco. Dad’s home from bypass surgery in North Carolina. Mia’s phone lights up.</p>
    <div class="actions">
      <a class="solid" ${watch}>${play} Watch their story <span>1:00</span></a>
      <a href="#family">Family alerts ${icon("down")}</a>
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
    <p>“Call me if you need anything.”</p>
    <h3>Four days home</h3>
    <p>Mia wonders what “fine” means.</p>
  </div>
</div>`;

const after = `<div data-version="after" class="moment">
  <div class="conversation">
    <img src="${images.after}" width="1248" height="994" loading="lazy" alt="Mia checks her phone and takes notes">
    <div class="messages"><p><strong>Olo</strong>Time to check in. Open Olo for details.</p></div>
  </div>
  <div class="steps">
    <h3>Before surgery</h3>
    <p>Dad chooses Mia for alerts. She says yes.</p>
    <h3>Four days home</h3>
    <p>Mia sees “A pulse change.” She calls Dad, then his nurse.</p>
    <a class="more" href="/heart/#check-in">Try the check-in ${arrow}</a>
  </div>
</div>`;

const comparison = `<section class="difference wrap" id="message" aria-labelledby="changed">
  <div class="heading">
    <h2 id="changed">What changes?</h2>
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
      <h3>Coffee at eight</h3>
      ${transcript}
      <p class="fine">A fictional story about heart bypass surgery (CABG), made with licensed footage and synthetic voices. The Olo Heart iPhone Simulator and Olo Family browser scenes use TEST accounts and sample data. We staged the calls and notification. The scale and band are concepts. Olo Heart is in private testing. No one in the film is a patient giving a testimonial.</p>
    </div>
  </details>
</section>`;

const familyStory = `<section id="family" class="distance" aria-labelledby="near">
  <div class="wrap connection">
    <div>
      <p class="eyebrow">Family alerts · Private testing</p>
      <h2 id="near">A reason to call.</h2>
      <p>With Dad’s permission, Mia can get a ping if he feels worse at check-in or Olo Heart flags a change in weight or pulse.</p>
      <p class="reason">She sees the reason. His readings stay private.</p>
      <a class="more connect" href="https://app.olomedical.com/family/" rel="noreferrer">Open Family alerts ${arrow}</a>
      <p class="fine limit">Alerts can be late or missed. Your care team won’t get them.</p>
      <details class="idea">
        <summary>How to connect</summary>
        <ol>
          <li>Use separate Olo accounts. On iPhone, Mia adds Olo Family to her Home Screen in Safari and opens it there.</li>
          <li>Mia signs in, taps <strong>Get alerts</strong>, then <strong>Allow a test alert</strong>. After the test, she reads Dad her private code.</li>
          <li>In Olo Heart, Dad opens <strong>Settings → Family and visits → Family alerts</strong>. On the web, he taps <strong>Share my alerts</strong>.</li>
          <li>He enters the code and taps <strong>Check code</strong>. If the email is Mia’s, he taps <strong>Allow family alerts</strong>.</li>
          <li>Mia checks his email and taps <strong>Accept alerts</strong>. She can add a call button on her phone.</li>
        </ol>
        <p>Both see <strong>Family alerts are on</strong>. Either can stop at any time. Sharing lasts up to 90 days.</p>
        <p>Only the signed-in helper can see the reason. Call directly if you need help. In an emergency, call your local emergency number.</p>
      </details>
      <details class="idea">
        <summary>Prefer a text?</summary>
        <p>Dad can choose <strong>Help me follow up</strong> instead. He reviews “${request}” in Messages and decides whether to send it.</p>
        <a href="/for/patients/#family" class="more">Try a sample text ${arrow}</a>
      </details>
    </div>
    <figure class="app-recording">
      <div class="sample-screen">
        <video width="804" height="1748" src="${setupFilm}" poster="${images.setup}"
          controls muted playsinline preload="none" aria-label="Mia tests notifications. Dad checks her email and allows alerts. Mia accepts. Later, a pulse alert lets her call Dad."></video>
        <button type="button" data-request hidden aria-label="Play app recording">
          ${icon("play")}${icon("pause")}<span>Play</span>
        </button>
      </div>
      <figcaption class="fine">17 seconds · TEST accounts</figcaption>
      <a href="${setupFilm}">Open full size ${arrow}</a>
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
<title>Coffee at eight · Olo Heart and devices for home</title>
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
