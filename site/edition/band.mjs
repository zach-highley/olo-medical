import { fold, menu, render, sections, swap } from "./parts.mjs";
import { arrow } from "./navigation.mjs";
// The face, values and explanations are the existing public patient guide.
// Keep every paragraph available to screen readers, print and no-script readers.
const markers = [
  ["pulse", "Heart rate"],
  ["oxygen", "Oxygen estimate"],
  ["clock", "Clock"],
];

function diagram(figure) {
  const image = figure.match(/<img [^>]*>/)?.[0];
  if (!image) throw Error("Expected the existing example screen");
  return `<figure class="screen-figure">
    <div class="demo-case">
      <div class="demo-face">
        ${image}
        ${markers.map(([id, label]) => `<a href="#read-${id}" aria-label="Explain ${label.toLowerCase()}" class="explain ${id}"></a>`).join("")}
      </div>
    </div>
    <figcaption>Example screen · Select a number</figcaption>
  </figure>`;
}

export function band(html) {
  const [intro, plate, clock, alerts, messages, help, week] = sections(html);
  const cuts = intro
    .replace("What do the numbers mean? And how old are they? Take a closer look at the screen.", "See what the numbers mean and how to find a message.")
    .replace("Patient guide", "Olo Heart")
    .replace("Reading your wristband", "Your wristband.")
    .replace("Set up my wristband", "Read the screen")
    .replace('href="/join/"', 'href="#readings"')
    .replace('href="#alarms">About alerts', 'href="#messages">Find a message');
  let index = 0;
  const interactive = swap(plate, "<figure>", diagram)
    .replace('<div class="measure band-plate">', '<div class="measure band-plate" id="readings">')
    .replace(/<li><h3>/g, () => `<li id="read-${markers[index++][0]}" tabindex="-1"><h3>`)
    .replace(/<\/h3>/g, '<span class="reading-marker" aria-hidden="true"></span></h3>')
    .replace("The wristband estimates heart rate in beats per minute. Olo shows a separate estimate of your heart rate at rest using readings across the day.",
      "Estimated heartbeats per minute. Resting heart rate is a separate estimate.")
    .replace("This is the clock. A reading shown above it could be older. Open Olo to see dated readings.",
      "The clock shows the time now. Open Olo to see when a reading was taken.");
  if (index !== markers.length || !messages.includes('data-practice')) throw Error("Wristband example changed");
  const questions = help.replace('<details><summary>How accurate is the oxygen number?',
    '<details id="accuracy"><summary>How accurate is the oxygen number?');
  return render(html, [
    cuts, interactive, menu([["#alarms", "Alerts"], ["#accuracy", "Reading accuracy"], ["/join/", "Set up"]]),
    messages, fold("When was it measured?", clock), fold("When the band buzzes", alerts),
    fold("Messages and missing readings", questions), fold("A week with Olo Heart", week),
    `<aside class="next-band measure screen-only">
      <div><p class="kicker">Separate concept</p><h2>Olo Band.</h2>
      <p>This design is still in development. It has no working call service.</p>
      <a class="action" href="/devices#band">Turn the model ${arrow}</a></div>
      <img width="864" height="864" loading="lazy" decoding="async" src="/devices/media/motion/band-poster.webp" alt="Olo Band concept with a coral button">
    </aside>`,
  ]);
}
