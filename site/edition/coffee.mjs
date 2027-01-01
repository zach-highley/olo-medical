// Both entry points share the same two edits, captions, fallback and controls.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { film as wide, portraitFilm as tall, captions as track, images } from "../tour.mjs";

// Media can stay in a browser for an hour. Change all four links together
// when any part of the edit changes. The unversioned files still work.
const hash = createHash("sha256");
for (const path of [wide, tall, track, images.opening]) {
  hash.update(readFileSync(new URL("../public" + path, import.meta.url)));
}
const cut = "?cut=" + hash.digest("hex").slice(0, 12);
const film = wide + cut, portraitFilm = tall + cut, captions = track + cut;
export const poster = images.opening + cut;

export const watch = `href="${film}" data-watch data-portrait="${portraitFilm}"`;

export function cinemaDialog(transcript) {
  return `  <dialog aria-label="Coffee at eight, a fictional story" class="cinema">
    <div class="cinema-bar">
      <a href="${transcript}" data-read>Read story</a>
      <button type="button" data-cc aria-pressed="false" aria-label="English captions" hidden><span aria-hidden="true">CC</span></button>
      <button type="button" aria-label="Close film" data-close-film autofocus>×</button>
    </div>
    <video src="${film}" aria-label="A dad four days home from bypass surgery, his daughter and their morning calls" width="1920" height="1080" controls playsinline preload="none">
      <track kind="captions" src="${captions}" srclang="en" label="English" default>
    </video>
    <a class="direct" href="${film}" hidden>Open film directly</a>
  </dialog>`;
}
