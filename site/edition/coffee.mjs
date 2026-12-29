// Both entry points share the same two edits, captions, fallback and controls.
import { film, portraitFilm, captions } from "../tour.mjs";

export const watch = `href="${film}" data-watch data-portrait="${portraitFilm}"`;

export function cinemaDialog(transcript) {
  return `  <dialog aria-label="Coffee’s on me, a fictional story" class="cinema">
    <div class="cinema-bar">
      <a href="${transcript}" data-read>Read the story</a>
      <button type="button" data-cc aria-pressed="false" aria-label="English captions" hidden><span aria-hidden="true">CC</span></button>
      <button type="button" aria-label="Close film" data-close-film autofocus>×</button>
    </div>
    <video src="${film}" aria-label="A dad four days home from bypass surgery, his daughter and their morning calls" width="1920" height="1080" controls playsinline preload="none">
      <track kind="captions" src="${captions}" srclang="en" label="English" default>
    </video>
    <a class="direct" href="${film}" hidden>Open film directly</a>
  </dialog>`;
}
