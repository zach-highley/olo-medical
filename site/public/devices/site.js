// Generated from playback.js, recovery.mjs and tour-player.mjs.
// A few WebKit decoders stop on frame one with the entire file in memory.
// Moving less than a frame can leave the decoder on the identical image.
// Cross the first frame boundary only if the entire film has already arrived.
export function bufferedStart(video) {
  if (video.paused || video.ended || document.hidden || video.readyState < 2 ||
      !Number.isFinite(video.duration) || video.duration < 0.1 || video.currentTime >= 0.15) return false;
  try {
    const ranges = video.buffered;
    return ranges?.length === 1 && ranges.start(0) <= video.currentTime &&
      ranges.end(0) >= video.duration - 0.02;
  } catch {
    return false;
  }
}

export function resumeBuffered(video) {
  if (video.seeking || video.currentTime >= 0.05 || !bufferedStart(video)) return false;
  try {
    video.currentTime = 0.05;
    return true;
  } catch {
    return false;
  }
}

// These downloads normally start only when someone presses Play. A Linux
// WebKit run can report "seeked" and remain at 50 ms indefinitely. Give a
// fully buffered, motionless player one fresh decoder and offer the file if
// it still cannot play. Never restart after a real frame sequence or a pause.
export function watchStart(video) {
  let moved = false, reloaded = false, started = false;
  let timer, link;
  const clear = () => clearTimeout(timer);
  const visible = () => !document.hidden && !video.ended && !video.paused;
  function offerFile() {
    clear();
    const file = video.currentSrc || video.querySelector("source")?.src;
    if (!file || link) return;
    link = document.createElement("a");
    link.href = file;
    link.textContent = "Open the film directly";
    link.className = "direct-film";
    video.after(link);
  }
  function reset() {
    clear();
    link?.remove();
    link = undefined;
    moved = reloaded = started = false;
  }
  function arm() {
    clear();
    if (!started && visible() && video.currentTime < 0.15) {
      timer = setTimeout(recover, bufferedStart(video) ? 1500 : 8000);
    }
  }
  function recover() {
    if (started || !visible() || video.seeking || video.currentTime >= 0.15) return;
    if (!bufferedStart(video)) return offerFile();
    if (!moved && resumeBuffered(video)) {
      moved = true;
    } else if (!reloaded) {
      reloaded = true;
      moved = false;
      video.load();
      video.play().catch(error => {
        if (error.name !== "AbortError" && reloaded && !started) offerFile();
      });
    } else return offerFile();
    arm();
  }
  for (const event of ["play", "playing", "waiting", "loadeddata"]) video.addEventListener(event, arm);
  video.addEventListener("pause", () => { if (video.paused) clear(); });
  video.addEventListener("timeupdate", () => {
    if (!started && video.currentTime >= 0.15) {
      reset();
      started = true;
    }
  });
  video.addEventListener("error", offerFile);
  video.addEventListener("ended", reset);
  video.closest?.("dialog")?.addEventListener("close", reset);
  document.addEventListener("visibilitychange", arm);
  arm();
}

if (typeof document !== "undefined") {
  // The film dialogs on the scrolling tour have their own retry budget.
  for (const video of document.querySelectorAll("video")) {
    if (!video.closest(".story dialog, .family dialog")) watchStart(video);
  }
}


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
  let nudged = false;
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
      // A buffered decoder needs no network grace period. Leave a slower
      // connection time to fetch the first bytes before a single fresh load.
      timer = setTimeout(recover, bufferedStart(video) ? 1500 : 6000);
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
    if (video.currentTime >= 0.15) return fail();

    if (!nudged && resumeBuffered(video)) {
      nudged = true;
      watch();
      return;
    }
    if (retried) return fail();
    retried = true;
    nudged = false;
    // Avoid reusing a stuck partial response in the media loader.
    video.setAttribute("src", original + "?retry=1");
    video.load();
    play();
  }
  video.addEventListener("stalled", () => {
    if (video.readyState < video.HAVE_FUTURE_DATA) recover();
  });
  video.addEventListener("waiting", watch);
  video.addEventListener("loadeddata", watch);
  video.addEventListener("play", watch);
  video.addEventListener("playing", () => { direct.hidden = true; watch(); });
  video.addEventListener("timeupdate", () => {
    if (video.currentTime > 0.15 && video.readyState >= video.HAVE_FUTURE_DATA) {
      direct.hidden = true;
      clear();
    }
  });
  video.addEventListener("pause", () => { if (video.paused) clear(); });
  video.addEventListener("ended", clear);
  video.addEventListener("error", fail);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clear();
    else if (video.readyState < video.HAVE_FUTURE_DATA || video.currentTime < 0.15) watch();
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
    nudged = false;
    direct.hidden = true;
    dialog.showModal();
    play();
  };
}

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
