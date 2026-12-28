import { devices } from "../tour.mjs";
import { arrow, play } from "./navigation.mjs";
import { render, sections, fold } from "./parts.mjs";

const kit = `<div class="studio">
  <a class="worn" href="/wristband/#readings" aria-label="Explore the example wristband screen">
    <span class="strap"></span><span class="dial">
      <img src="/assets/reading.png" alt="Example wristband screen with heart rate, estimated oxygen and time" width="212" height="520" fetchpriority="high">
    </span>
  </a>
  <section class="handset" aria-labelledby="try-title">
    <div class="phone-screen">
      <div class="phone-time" aria-hidden="true">10:09<span></span></div>
      <p class="day"><img src="/heart/mark.svg" width="30" height="30" alt=""> Day 7 at home</p>
      <h2 id="try-title">How do I feel since leaving the hospital?</h2>
      <div class="try-options" role="group" aria-label="Change the example note" hidden>
        <button type="button" aria-pressed="false" data-answer="somewhat worse">Worse</button>
        <button type="button" aria-pressed="false" data-answer="about the same">Same</button>
        <button type="button" aria-pressed="true" data-answer="somewhat better">Better</button>
      </div>
      <div class="slip">
        <p>Note for my call</p>
        <p aria-live="polite" aria-atomic="true">I feel <strong>somewhat better</strong>. Yesterday I got dressed mostly on my own.</p>
      </div>
      <a class="full-check" href="/heart/#check-in">Try both questions ${arrow}</a>
      <span class="example-stamp">Example · Nothing is sent</span>
    </div>
  </section>
</div>`;

const start = `<section class="opening" aria-labelledby="headline">
  <div class="launch">
    <div class="promise">
      <p class="label">Olo Heart</p>
      <h1 id="headline">Home after <br>bypass.</h1>
      <p class="intro-line">Your band counts steps. Two questions help you explain how you feel.</p>
      <div class="routes-home">
        <a class="solid" href="#example-call">${play} Hear a call</a>
        <a href="#example-chat">Try a chat ${arrow}</a>
      </div>
      <p class="honest">Fictional examples · No live care</p>
    </div>
    ${kit}
  </div>
</section>`;

const story = `<section id="example" class="patient-film">
  <img loading="lazy" src="/assets/heart.webp" alt="Thomas fastening his shirt in the morning" width="1921" height="819">
  <div class="story-words">
    <p class="label">Thomas’s story</p>
    <h2>More steps.<br>Still tired.</h2>
    <a class="solid" data-story href="/heart/#call">${play} Watch 45 seconds</a>
  </div>
  <dialog class="top-film" aria-label="Thomas’s fictional call">
    <button type="button" data-close-film aria-label="Close film" autofocus>×</button>
    <video width="1200" height="1500" controls playsinline preload="none" aria-label="Thomas’s check-in and his call to the surgery team">
      <source src="/assets/the-call.mp4" type="video/mp4">
      <track kind="descriptions" src="/assets/the-call.vtt" srclang="en" label="English">
    </video>
    <a href="/heart/#call">Read the five steps ${arrow}</a>
  </dialog>
</section>`;

const showroom = `<section id="designs" class="horizon" aria-labelledby="designs-title">
  <div>
    <p class="label">In development</p>
    <h2 id="designs-title">Life at home.</h2>
  </div>
  <a class="solid" href="/devices#band">See the four ideas ${arrow}</a>
  <nav aria-label="Device chapters">
    ${devices.map(d => `<a href="/devices#${d.id}" id="design-${d.id}">
      <img src="${d.home}" alt="" width="1254" height="1254" loading="lazy">
      <span>${d.name} ${arrow}</span>
    </a>`).join("")}
  </nav>
  <p class="honest">Concept illustrations · No sales or call service</p>
</section>`;

// Preserve old hospital bookmarks and route them to the original case.
const oldLinks = `<aside class="moved" id="readmissions"><a id="case-question" href="/for/hospitals/#readmissions">Hospital example ${arrow}</a></aside>`;

export function home(html) {
  const [, , , familyGuide, , voice, room] = sections(html);
  if (!voice?.includes("data-static-voice") || !room?.includes("<dialog")) throw Error("Voice panels moved");
  return render(html, [start, story, showroom, oldLinks, fold("For family and friends", familyGuide), voice, room])
    .replace(/  <(?:link|script) [^>]*\/for\/hospitals\/value\.(?:css|mjs)">(?:<\/script>)?\n/g, "");
}
