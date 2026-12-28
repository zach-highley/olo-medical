// The stills, films and GLBs are the original design renders.
import { devices, family } from "./content.mjs";

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const paths = {
  down: "M12 3v17m-7-7 7 7 7-7",
  up: "M12 21V4m-7 7 7-7 7 7",
  link: "M5 5l14 14M6 19h13V6",
  play: "M7 4l12 8-12 8Z",
  pause: "M7 4h3v16H7zM14 4h3v16h-3z",
  cube: "M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10",
  reset: "M4 11a8 8 0 1 1 3 7M4 4v7h7",
  menu: "M3 8h18M3 16h18",
};
export const icon = (name) =>
  `<svg class="icon icon-${name}" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

const film = (set, hidden = false) => `<video class="film" ${hidden ? "hidden " : ""}controls playsinline muted
    width="${set === family ? 1600 : 1080}" height="${set === family ? 1000 : 1080}" preload="none" src="${set.film}" poster="${set.poster}"
    aria-label="${esc(set.name)} design film. ${esc(set.filmAlt)}">
    <a href="${set.film}">Open the ${esc(set.name)} film</a>
  </video>`;

const playback = (set) => `<button class="tool play" type="button" hidden>
    ${icon("play")}${icon("pause")}<span>Play film</span>
    <span class="duration">${set.duration}</span>
  </button>`;

export const overview = `<figure class="gallery family" data-gallery aria-label="Device selector and family film">
  <div class="stage">
    <div class="map">
      <img width="1600" height="1000" fetchpriority="high" src="${family.still}" alt="${esc(family.alt)}">
      ${devices.map((d) => `<a class="pin pin-${d.id}" href="#${d.id}"><span>${esc(d.short)}${icon("link")}</span></a>`).join("\n      ")}
    </div>
    ${film(family, true)}
  </div>
  <figcaption>
    <div class="tools">
      ${playback(family)}
      <a class="tool fallback" href="${family.film}">${icon("play")}Watch the film (${family.duration})</a>
      <span class="map-note">Select a device</span>
      <button class="tool return" type="button" hidden>Show devices ${icon("reset")}</button>
    </div>
    <p class="media-status" role="status"></p>
  </figcaption>
</figure>`;

export const gallery = (d) => `<figure class="gallery device-media" data-gallery aria-label="${esc(d.name)} renders">
  <div class="stage">
    ${film(d)}
    <div class="model" hidden>
      <img src="${d.still}" alt="${esc(d.alt)}" width="1280" height="1280" loading="lazy">
      <template>
        <model-viewer src="${d.model}" alt="${esc(d.alt)}" loading="eager" camera-controls
          touch-action="pan-y" interaction-prompt="none" camera-orbit="${d.orbit}"
          environment-image="neutral" exposure="0.85" shadow-intensity="0.8" shadow-softness="0.9">
        </model-viewer>
      </template>
    </div>
  </div>
  <figcaption>
    <div class="tools">
      ${playback(d)}
      <a href="${d.still}" class="tool fallback">See still image</a>
      <button class="tool turn" type="button" hidden>${icon("cube")}${icon("reset")}<span>View in 3D</span></button>
    </div>
    <p class="media-status" role="status"></p>
  </figcaption>
</figure>`;
