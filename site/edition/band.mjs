import { element, fold, menu, render, sections } from "./parts.mjs";
import { arrow, play } from "./navigation.mjs";

// Preserve the actual face and the limitations from the patient guide.
// Without scripting, all three explanations are ordinary anchor destinations.
const markers = [
  ["pulse", "Heart rate"],
  ["oxygen", "Oxygen"],
  ["clock", "Time"],
];

function instrument(plate) {
  const screen = element(plate, "<figure>").match(/<img [^>]*>/)?.[0];
  if (!screen) throw Error("Expected an example wristband face");
  let index = 0;
  const readings = element(plate, '<ul class="readings listing"')
    .replace(/<li><h3>/g, () => `<li id="read-${markers[index++][0]}" tabindex="-1"><h3>`)
    .replace("The wristband estimates heart rate in beats per minute. Olo shows a separate estimate of your heart rate at rest using readings across the day.",
      "Estimated heartbeats per minute. Resting heart rate is a separate estimate.")
    .replace("This is the clock. A reading shown above it could be older. Open Olo to see dated readings.",
      "The clock shows the time now. Open Olo to see when a reading was taken.");
  if (index !== markers.length) throw Error("Unexpected example readings");
  return `<section class="instrument" id="readings" aria-labelledby="wrist-name">
    <div class="face-grid">
      <div class="face-intro">
        <h1 id="wrist-name">Your wristband.</h1>
        <p>Tap a number on the example screen.</p>
      </div>
      <figure class="screen-figure">
        <div class="demo-case">
          <div class="demo-face">
            ${screen}
            ${markers.map(([id, label]) => `<a href="#read-${id}" aria-label="Explain ${label.toLowerCase()}" class="explain ${id}"></a>`).join("")}
          </div>
        </div>
      </figure>
      <div class="screen-answer">
        <nav aria-label="Example readings">
          ${markers.map(([id, label]) => `<a href="#read-${id}">${label}</a>`).join("")}
        </nav>
        <div aria-live="polite" aria-atomic="true">${readings.replaceAll("<h3>", "<h2>").replaceAll("</h3>", "</h2>")}</div>
      </div>
      <div class="face-next">
        <a href="#band-guide">${play} Watch 30 seconds</a>
        <a href="#messages">Find a message ${arrow}</a>
      </div>
    </div>
  </section>`;
}

export function band(html) {
  const [intro, plate, clock, alerts, messages, help, week] = sections(html);
  if (!messages.includes("data-practice")) throw Error("Wristband practice moved");
  const guide = `<section class="measure teach band-intro">
    <div>
      <h2>Reading the screen.</h2>
      ${element(intro, '<div class="listen screen-only"')}
    </div>
    ${element(intro, '<figure id="band-guide"')}
  </section>`;
  const questions = help.replace('<details><summary>How accurate is the oxygen number?',
    '<details id="accuracy"><summary>How accurate is the oxygen number?');
  return render(html, [
    instrument(plate), fold("Watch or listen to the 30-second guide", guide),
    messages, menu([["#alarms", "Alerts"], ["#accuracy", "Reading accuracy"], ["/join/", "Set up"]]),
    fold("When was it measured?", clock), fold("When the band buzzes", alerts),
    fold("Messages and missing readings", questions), fold("A week with Olo Heart", week),
    `<aside class="next-band measure screen-only">
      <div><p class="kicker">Separate concept</p><h2>Olo Band.</h2>
      <p>This design is still in development. It has no working call service.</p>
      <a class="action" href="/devices#band">See the idea at home ${arrow}</a></div>
      <img width="864" height="864" loading="lazy" decoding="async" src="/devices/media/motion/band-poster.webp" alt="Olo Band concept with a coral button">
    </aside>`,
  ]);
}
