// Generated from recovery.mjs and tour-player.mjs.
// Keep the poster and the original film URL usable even on a bad connection.
// Discard callbacks when the visitor scrolls away or changes direction.
export function readSheet(image, url, current, ready, fail) {
  let retried = false;
  image.decoding = "async";
  image.onload = () => { if (current()) ready(); };
  image.onerror = () => {
    if (!current()) return;
    if (retried) return fail();
    retried = true;
    setTimeout(() => {
      if (current()) image.src = url + "?retry=1";
    }, 360);
  };
  image.src = url;
}

// Some browsers stop requesting bytes without a stalled or error event.
// Give the player a fresh request once at startup. A mid-film interruption
// must never rewind playback. Always keep a direct link after a failed retry.
export function filmControl(dialog, video, direct) {
  let retried = false;
  let timer;
  let visit = 0;
  const original = video.getAttribute("src");
  const clear = () => clearTimeout(timer);
  function fail() {
    clear();
    if (dialog.open) direct.hidden = false;
  }
  function watch() {
    clear();
    if (dialog.open && !document.hidden && !video.paused && !video.ended) {
      timer = setTimeout(recover, 6000);
    }
  }
  function play() {
    const id = visit;
    video.play().catch(error => {
      if (id === visit && error.name !== "AbortError") fail();
    });
    watch();
  }
  function recover() {
    clear();
    if (!dialog.open || document.hidden || video.paused || video.ended) return;
    if (video.currentTime >= 0.15 || retried) return fail();
    retried = true;
    // Avoid reusing a stuck partial response in the media loader.
    video.setAttribute("src", original + "?retry=1");
    video.load();
    play();
  }
  video.addEventListener("stalled", () => {
    if (video.readyState < video.HAVE_FUTURE_DATA) recover();
  });
  video.addEventListener("waiting", watch);
  video.addEventListener("play", watch);
  video.addEventListener("playing", () => { direct.hidden = true; watch(); });
  video.addEventListener("timeupdate", () => {
    if (video.currentTime > 0.15 && video.readyState >= video.HAVE_FUTURE_DATA) clear();
  });
  video.addEventListener("pause", () => { if (video.paused) clear(); });
  video.addEventListener("ended", clear);
  video.addEventListener("error", fail);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clear();
    else if (video.readyState < video.HAVE_FUTURE_DATA) watch();
  });
  dialog.addEventListener("close", () => {
    visit++;
    clear();
    video.pause();
    if (retried) video.setAttribute("src", original);
    else video.currentTime = 0;
  });
  return () => {
    visit++;
    retried = false;
    direct.hidden = true;
    dialog.showModal();
    play();
  };
}

// The exterior is an interactive GLB. The internal movement uses transparent
// frames from the CAD rig, so a backward swipe never needs an MP4 seek.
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
    draw(frame, nearReveal) {
      const index = Math.floor(frame / 8);
      if (frame !== last) direction = Math.sign(frame - last);
      last = frame;
      // Keep only the current sheet and one in the direction of travel.
      const next = motion && nearReveal ? index + direction : index;
      for (const n of images.keys()) if (n !== index && n !== next) images.delete(n);
      load(index);
      // Fetch the first sheet during the turn. Leave the GPU to the model
      // until the cutaway is about to become visible.
      if (!nearReveal) return false;
      load(next);
      const image = images.get(index);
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
  const [from, elevation, to, end] = section.dataset.orbit.split(" ").map(Number);
  const sequence = frames(section);
  let manual = false;
  let previous = -1;
  let revealed = false;
  let current;

  function ready() {
    section.classList.toggle("ready", !!viewer.loaded);
    if (revealed && viewer.loaded) label.textContent = "Back to 3D";
  }
  viewer.addEventListener("load", ready);
  viewer.addEventListener("error", () => {
    section.classList.add("unavailable");
    viewer.showPoster?.();
    if (revealed) label.textContent = "Back to view";
  });
  ready();

  button.addEventListener("click", () => {
    if (!motion) {
      manual = !manual;
      requestDraw();
      return;
    }
    const start = scrollY + section.getBoundingClientRect().top - header.offsetHeight;
    const travel = section.offsetHeight - pin.offsetHeight;
    scrollTo({ top: start + (revealed ? 0 : 0.97 * travel), behavior: "smooth" });
  });

  function paint(p) {
    // Respond to the first scroll, then ease to rest at the cutaway pose.
    const t = motion ? clamp(p / 0.37) : 0;
    const turn = t + t * t * (1 - t);
    const frame = Math.round(63 * clamp((p - 0.415) / 0.54));
    const failed = section.classList.contains("no-frames");
    const hasFrame = !failed && p > 0.05 && sequence.draw(frame, p > 0.30);
    const open = hasFrame ? ease(clamp((p - 0.35) / 0.065)) : 0;
    if (turn !== previous) {
      previous = turn;
      const angle = from + (to - from) * turn;
      const polar = elevation + (end - elevation) * turn;
      viewer.setAttribute("camera-orbit", `${angle.toFixed(2)}deg ${polar.toFixed(2)}deg auto`);
    }
    // Keep manual rotation available between scrolls, including on touchscreens.
    if (revealed !== (open > 0.5)) {
      revealed = open > 0.5;
      section.classList.toggle("revealed", revealed);
      viewer.inert = revealed;
      label.textContent = revealed ? (viewer.loaded ? "Back to 3D" : "Back to view") : jump;
    }
    section.classList.toggle("focus", p > 0.095 && p < 0.34);
    section.style.setProperty("--open", open.toFixed(3));
    section.style.setProperty("--progress", p.toFixed(3));
    section.style.setProperty("--zoom", (1 + turn * 0.045).toFixed(3));
    section.style.setProperty("--float", `${motion ? -Math.sin(p * Math.PI) * 9 : 0}px`);
  }

  return (top, height, follow) => {
    const rect = section.getBoundingClientRect();
    const active = rect.top <= top + height / 2 && rect.bottom > top + height / 2;
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
    // Anchor jumps can leave a fraction of the previous section in view.
    // Do not download its whole cutaway behind the next device.
    if (rect.top >= top + height - 1 || rect.bottom <= top + 1) {
      sequence.release();
      current = undefined;
      return;
    }
    const target = motion ? clamp((top - rect.top) / Math.max(1, rect.height - pin.offsetHeight)) : Number(manual);
    // The 3D viewer already interpolates camera changes. Only the frame
    // sequence needs extra smoothing between scroll events.
    if (motion && current != null && Math.max(target, current) > 0.34 && Math.abs(target - current) > 0.002) {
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

for (const dialog of document.querySelectorAll("dialog")) setupFilm(dialog);
const stories = Array.from(document.querySelectorAll(".story"), story);

function draw(now) {
  scheduled = false;
  if (document.querySelector("dialog[open]")) return;
  // At 60 Hz follow about a quarter of the remaining distance each frame.
  // A slow frame should catch up in wall time instead of delaying the turn.
  const follow = 1 - Math.exp(-(now - lastDraw) / 52);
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

// Older links to the engineering tables retain their original destination.
function openNotes() {
  if (["#record", "#status", "#help"].includes(location.hash)) {
    location.replace("/devices/notes" + location.hash);
  }
}
addEventListener("hashchange", openNotes);
openNotes();
