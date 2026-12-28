// Scroll turns an assembled design and leads to an illustrated scene at home.
// A visitor can take over the real model at any point during the turn.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const short = matchMedia("(max-height: 559px)");
const header = document.querySelector("header");
const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (p) => p * p * (3 - 2 * p);
let motion = false;
let scheduled = false;
let lastDraw = 0;

function requestDraw() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(draw);
}

function frames(section) {
  const canvas = section.querySelector("canvas");
  const context = canvas.getContext("2d");
  const size = canvas.width;
  const images = new Map();
  let shown = -1;
  let last = 0;
  let direction = 1;
  if (!context) section.classList.add("no-frames");

  function load(index) {
    if (index < 0 || index >= 8 || images.has(index)) return;
    const image = new Image();
    images.set(index, image);
    readSheet(image, `/devices/media/motion/${section.id}-turn-${index}.webp`,
      () => images.get(index) === image, requestDraw, () => {
        section.classList.add("no-frames");
        requestDraw();
      });
  }

  return {
    draw(frame, nearReveal, begin) {
      // A shortcut can use the live camera alone. Once a scrub has started,
      // keep its frames visible until the next scene has faded in.
      if (!begin && shown < 0) return false;
      const index = Math.floor(frame / 8);
      if (frame !== last) direction = Math.sign(frame - last);
      last = frame;
      // Keep only the current sheet and one in the direction of travel.
      const next = motion && nearReveal ? index + direction : index;
      for (const n of images.keys()) if (n !== index && n !== next) images.delete(n);
      load(index);
      // Wait for the current frame before looking ahead on a slow connection.
      if (!nearReveal) return false;
      const image = images.get(index);
      if (image?.complete && image.naturalWidth) load(next);
      if (shown !== frame && image?.complete && image.naturalWidth) {
        const x = (frame % 4) * size;
        const y = (Math.floor(frame / 4) % 2) * size;
        context.clearRect(0, 0, size, size);
        context.drawImage(image, x, y, size, size, 0, 0, size, size);
        shown = frame;
      }
      return shown >= 0;
    },
    release() {
      images.clear();
      shown = -1;
    },
  };
}

function story(section) {
  const pin = section.querySelector(".pin");
  const viewer = section.querySelector("model-viewer");
  const button = section.querySelector(".jump");
  const label = button.querySelector("span");
  const jump = label.textContent;
  const link = header.querySelector(`[href="#${section.id}"]`);
  const [from, elevation, first, high, to, end] = section.dataset.orbit.split(" ").map(Number);
  // A tab opened during rollout may still have the previous HTML.
  const arc = Number(section.dataset.arc || 0);
  const distance = section.dataset.distance ? section.dataset.distance + "m" : "auto";
  const sequence = frames(section);
  const photo = section.querySelector(".at-home img");
  const lead = section.querySelector(".lead");
  const detail = section.querySelector(".detail");
  const canvas = section.querySelector("canvas");
  const view = section.querySelector(".demo");
  let userOrbit = false;
  let manualAt = 0;
  let target = 0;
  photo.addEventListener("load", requestDraw);
  photo.addEventListener("error", requestDraw);
  function takeOver() {
    if (!viewer.loaded || revealed) return;
    userOrbit = true;
    manualAt = target;
    section.classList.add("turning");
  }
  viewer.addEventListener("camera-change", event => {
    if (event.detail?.source === "user-interaction") takeOver();
  });
  viewer.addEventListener("keydown", event => {
    if (event.key.startsWith("Arrow")) takeOver();
  });
  let shortcut;
  let resume;
  let manual = false;
  let previous = -1;
  let revealed = false;
  let current;

  function ready() {
    section.classList.toggle("ready", !!viewer.loaded);
    if (viewer.loaded) section.classList.remove("unavailable");
    if (revealed && viewer.loaded) label.textContent = "Back to 3D";
    requestDraw();
  }
  viewer.addEventListener("load", ready);
  viewer.addEventListener("error", () => {
    section.classList.add("unavailable");
    section.classList.remove("turning");
    userOrbit = false;
    viewer.showPoster?.();
    if (revealed) label.textContent = "Back to view";
  });
  ready();

  button.addEventListener("click", () => {
    photo.fetchPriority = "high";
    photo.loading = "eager";
    if (!motion) {
      manual = !manual;
      requestDraw();
      return;
    }
    const start = scrollY + section.getBoundingClientRect().top - header.offsetHeight;
    const travel = section.offsetHeight - pin.offsetHeight;
    // A tap can cross all 64 frames in a fraction of a second. Avoid
    // competing with the requested photo and 3D model for those bytes.
    shortcut = revealed ? 0 : 0.97;
    clearTimeout(resume);
    resume = setTimeout(() => { shortcut = undefined; requestDraw(); }, 900);
    scrollTo({ top: Math.round(start + shortcut * travel), behavior: "smooth" });
  });

  function paint(p) {
    if (userOrbit && Math.abs(target - manualAt) > 0.004) {
      section.classList.remove("turning");
      userOrbit = false;
      previous = -1;
    }
    // Lead with a real GLB turn on the first swipe. Match the camera
    // in the high-resolution sequence as its first frames become available.
    const turn = motion ? clamp(p / .08) : 0;
    const step = motion ? clamp((p - .08) / .58) : 0;
    const frame = Math.round(63 * step);
    const failed = section.classList.contains("no-frames");
    if (shortcut != null && Math.abs(shortcut - p) < .004) shortcut = undefined;
    if (p > .12 && photo.loading === "lazy") photo.loading = "eager";
    const scrubbing = shortcut == null && target > .005 && target < .745;
    const hasFrame = !failed && motion && p > .005 && sequence.draw(frame, p > .06, scrubbing);
    // Scrub the actual motion. Let CSS finish each dissolve even if the
    // reader stops between scenes, so there is never a double image at rest.
    const open = p >= (revealed ? .723 : .745);
    const hasPhoto = photo.complete && photo.naturalWidth > 0;
    const studio = hasFrame && p >= .092;
    view.ariaHidden = String(!studio || open || userOrbit);
    view.hidden = canvas.hidden = !hasFrame;
    section.style.setProperty("--studio", studio ? "1" : "0");
    section.style.setProperty("--home", hasPhoto && open ? "1" : "0");
    if (!userOrbit && turn + step !== previous) {
      previous = turn + step;
      const path = .7 * ease(step) + .3 * step;
      const angle = from + (first - from) * turn + (to - first) * path;
      const polar = elevation + (high - elevation) * turn + (end - high) * path - arc * Math.sin(Math.PI * path);
      viewer.setAttribute("camera-orbit", `${angle.toFixed(2)}deg ${polar.toFixed(2)}deg ${distance}`);
    }
    // Keep manual rotation available between scrolls, including on touchscreens.
    if (revealed !== open) {
      revealed = open;
      section.classList.toggle("revealed", revealed);
      viewer.inert = revealed;
      lead.setAttribute("aria-hidden", String(revealed));
      detail.setAttribute("aria-hidden", String(!revealed));
      photo.setAttribute("aria-hidden", String(!revealed));
      label.textContent = revealed ? (viewer.loaded ? "Back to 3D" : "Back to view") : jump;
    }
    section.classList.toggle("focus", p > .022 && p < .55 && (userOrbit || !studio));
    section.style.setProperty("--progress", p.toFixed(3));
    section.style.setProperty("--zoom", (1 + (turn+step) * .02).toFixed(3));
    section.style.setProperty("--float", `${motion ? -Math.sin(p * Math.PI) * 9 : 0}px`);
  }

  return (top, height, follow) => {
    const rect = section.getBoundingClientRect();
    const active = rect.top <= top + height / 2 && rect.bottom > top + height / 2;
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
    // Anchor jumps can leave a fraction of the previous section in view.
    // Do not download its entire sequence behind the next device.
    if (rect.top >= top + height - 1 || rect.bottom <= top + 1) {
      if (current != null) section.querySelector("audio")?.pause();
      sequence.release();
      current = undefined;
      return;
    }
    target = motion ? clamp((top - rect.top) / Math.max(1, rect.height - pin.offsetHeight)) : Number(manual);
    // Respond on the first scroll. Interpolate larger jumps in wall time.
    if (motion && current != null && Math.abs(target - current) > 0.002) {
      current += (target - current) * follow;
      requestDraw();
    } else current = target;
    paint(current);
  };
}

function setupFilm(dialog) {
  const video = dialog.querySelector("video");
  const watch = dialog.parentElement.querySelector(".watch");
  const direct = dialog.querySelector(".direct");
  if (!dialog.showModal || !direct) return;
  const start = filmControl(dialog, video, direct);
  watch.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (video.dataset.poster && !video.poster) video.poster = video.dataset.poster;
    start();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", requestDraw);
}

function setupReading(button) {
  const audio = button.nextElementSibling;
  const text = button.querySelector("span");
  const idle = text.textContent;
  button.hidden = false;
  button.addEventListener("click", () => {
    if (!audio.paused) return audio.pause();
    audio.currentTime = 0;
    audio.play().catch(() => { text.textContent = "163.5 pounds"; });
  });
  audio.addEventListener("play", () => {
    button.setAttribute("aria-label", "Stop example");
    text.textContent = "Stop example";
    button.classList.add("speaking");
  });
  const reset = () => {
    button.setAttribute("aria-label", "Hear an example, 163.5 pounds");
    text.textContent = idle;
    button.classList.remove("speaking");
  };
  audio.addEventListener("pause", reset);
  audio.addEventListener("ended", reset);
  document.addEventListener("visibilitychange", () => { if (document.hidden) audio.pause(); });
  document.addEventListener("play", event => { if (event.target !== audio) audio.pause(); }, true);
}

for (const button of document.querySelectorAll(".readout")) setupReading(button);
for (const dialog of document.querySelectorAll("dialog")) setupFilm(dialog);
const stories = Array.from(document.querySelectorAll(".story"), story);

function draw(now) {
  scheduled = false;
  if (document.querySelector("dialog[open]")) return;
  // Ease wheel steps while keeping the first scroll responsive.
  // A slow frame should catch up in wall time instead of delaying the turn.
  const follow = 1 - Math.exp(-(now - lastDraw) / 38);
  lastDraw = now;
  const top = header.offsetHeight;
  for (const update of stories) update(top, innerHeight - top, follow);
}

function setMode() {
  motion = !reduced.matches && !short.matches;
  document.documentElement.classList.toggle("motion", motion);
  document.documentElement.classList.add("enhanced");
  requestDraw();
}

addEventListener("scroll", requestDraw, { passive: true });
addEventListener("resize", requestDraw);
addEventListener("pageshow", requestDraw);
reduced.addEventListener("change", setMode);
short.addEventListener("change", setMode);
setMode();

// Preserve saved links to device questions.
function openNotes() {
  if (["#record", "#status", "#help"].includes(location.hash)) {
    location.replace("/devices/notes" + location.hash);
  }
}
addEventListener("hashchange", openNotes);
openNotes();
