import { devices } from "../tour.mjs";

const note = {
  band: "A large button, a speaker and two microphones for a hands-free call.",
  scale: "Four corner sensors and a display designed to read your weight aloud.",
  pillbox: "A carousel brings one of 28 cups to the door.",
  mirror: "A tilting light and a sliding shutter help frame the same photo again.",
};
const designs = devices.map(({ id, name, hero, alt }) => `
  <article id="design-${id}" class="object" aria-labelledby="name-${id}">
    <div class="object-copy">
      <h3 id="name-${id}">Olo ${name}</h3>
      <p>${note[id]}</p>
      <a class="action" href="/devices#${id}">Explore in 3D <span aria-hidden="true">↗</span><span class="sr"> · Olo ${name}</span></a>
    </div>
    <a class="object-photo" href="/devices#${id}" tabindex="-1" aria-hidden="true">
      <img src="${hero}" alt="${alt}" width="864" height="864" loading="lazy" decoding="async">
    </a>
  </article>`).join("");

export const showroom = `<section id="designs" class="display-case screen-only" aria-labelledby="designs-title">
  <div class="measure showcase">
    <div class="shelf-header">
      <h2 id="designs-title">Designs for home</h2>
      <a href="/devices/notes#status">Prototype plan <span aria-hidden="true">↗</span></a>
    </div>
    <div class="switches" aria-label="Choose a design" role="group" hidden>
      ${devices.map(({ id, name }, i) => `<button type="button" aria-controls="design-${id}" aria-pressed="${i === 0}">${name}</button>`).join("")}
    </div>
    <div class="objects">${designs}</div>
    <p class="disclosure">Concepts only. No devices for sale or active call service.</p>
  </div>
</section>`;

export function home(html) {
  return html
    .replace("When something feels different, it can be hard to know what to say. Olo Heart helps you find the words to call your surgery team.",
      "Practice describing how you feel before you call your surgery team.")
    .replace('  <section class="measure block field" id="example">', `  ${showroom}
  <section class="measure block field" id="example">`);
}
