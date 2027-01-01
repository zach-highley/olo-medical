// Generated from playback.js and tour-player.mjs.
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

// Some browsers stop requesting bytes without a stalled or error event.
// Give the player a fresh request once at startup. A mid-film interruption
// must never rewind playback. Always keep a direct link after a failed retry.
export function filmControl(dialog, video, direct) {
  let retried = false;
  let nudged = false;
  let timer;
  let visit = 0;
  let original = video.getAttribute("src");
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
    video.setAttribute("src", original + (original.includes("?") ? "&" : "?") + "retry=1");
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
    // A rapid reopen can beat the previous close event by a frame.
    if (dialog.open) return;
    visit++;
    clear();
    video.pause();
    if (retried) video.setAttribute("src", original);
    else video.currentTime = 0;
  });
  return () => {
    // The story chooses a new cut between visits if the screen has rotated.
    original = video.getAttribute("src");
    if (video.currentTime > 0) video.currentTime = 0;
    visit++;
    retried = false;
    nudged = false;
    direct.hidden = true;
    dialog.showModal();
    play();
  };
}

function action(anchor, control) {
  anchor.setAttribute("role", "button");
  anchor.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    control();
  });
  anchor.addEventListener("keydown", event => {
    if (event.key === " ") {
      event.preventDefault();
      control();
    }
  });
}

// Some browsers wait for a viewer to choose captions, even with a default track.
function captionsFor(dialog, video) {
  const cc = dialog.querySelector("[data-cc]");
  const source = video.querySelector("track");
  if (!cc || !source?.track) return;
  const sync = () => cc.setAttribute("aria-pressed", String(source.track.mode === "showing"));
  cc.addEventListener("click", () => {
    source.track.mode = source.track.mode === "showing" ? "disabled" : "showing";
    sync();
  });
  video.textTracks.addEventListener("change", sync);
  video.addEventListener("loadedmetadata", sync);
  source.addEventListener("error", () => { cc.hidden = true; });
  sync();
  cc.hidden = source.readyState === source.ERROR;
  return () => {
    if (source.default) source.track.mode = "showing";
    // WebKit dispatches change later. Expose the right choice on this click.
    sync();
  };
}

function cinema(dialog, onOpen, onClose) {
  if (!dialog.showModal) return;
  const button = document.querySelector("[data-watch]");
  const video = dialog.querySelector("video");
  const direct = dialog.querySelector(".direct");
  const wide = button.getAttribute("href");
  const portrait = matchMedia("(orientation: portrait)");
  const open = filmControl(dialog, video, direct);
  let initialCaptions = captionsFor(dialog, video);
  const choose = () => button.setAttribute("href", portrait.matches ? button.dataset.portrait : wide);
  choose();
  portrait.addEventListener("change", choose);
  action(button, () => {
    if (dialog.open) return;
    const url = button.getAttribute("href");
    dialog.toggleAttribute("data-tall", portrait.matches);
    if (video.getAttribute("src") !== url) video.setAttribute("src", url);
    direct.setAttribute("href", url);
    open();
    // Begin with captions even when WebKit defers its default track.
    // Leave later visits alone so someone can choose to turn them off.
    initialCaptions?.();
    initialCaptions = undefined;
    onOpen?.();
  });
  function closeFilm() {
    // The close event can arrive a frame after the transcript is visible.
    video.pause();
    dialog.close();
  }
  dialog.querySelector("[autofocus]").addEventListener("click", closeFilm);
  dialog.addEventListener("cancel", () => video.pause());
  dialog.querySelector("[data-read]").addEventListener("click", () => {
    closeFilm();
    const transcript = document.querySelector("#transcript");
    if (transcript) transcript.open = true;
  });
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeFilm();
  });
  if (onClose) dialog.addEventListener("close", onClose);
  addEventListener("pagehide", () => { if (dialog.open) closeFilm(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) video.pause();
  });
}

if (typeof document !== "undefined") {
  // The large film handles its own startup, captions and retries.
  for (const video of document.querySelectorAll("video")) {
    if (!video.closest(".cinema, .family dialog")) watchStart(video);
  }
  const featured = document.querySelector(".patient-film .cinema");
  if (featured) cinema(featured);
}

// The story and device clips have direct links until enhancement succeeds.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const saver = Boolean(navigator.connection?.saveData);
const header = document.querySelector("header");
const introPanel = document.querySelector("#intro");
const dialog = document.querySelector(".cinema");
const clips = [...document.querySelectorAll(".routine")];
const sections = [introPanel, document.querySelector("#family"), ...clips];
const chapters = [...document.querySelectorAll(".chapters a")];

function switches() {
  const groups = document.querySelectorAll(".switch");
  const versions = document.querySelectorAll("[data-version]");
  const answer = document.querySelector("[data-sample]");
  const time = answer.textContent;
  const note = answer.parentElement.dataset.note || time;
  for (const group of groups) {
    const options = group.querySelectorAll("button");
    const select = current => {
      for (const item of options) item.setAttribute("aria-pressed", String(item === current));
      if (current.dataset.compare) {
        for (const panel of versions) panel.hidden = panel.dataset.version !== current.dataset.compare;
      } else {
        answer.textContent = current.dataset.share === "note" ? note : time;
      }
    };
    select(group.querySelector('[aria-pressed="true"]'));
    for (const item of options) item.addEventListener("click", () => select(item));
    group.hidden = false;
  }
  document.querySelectorAll(".plain").forEach(heading => { heading.hidden = true; });
}

// Play one seven-second example on first sight, then hold its final frame.
// Never turn a pause into a restart. A rejected play leaves the photo and link.
function routine(section) {
  const video = section.querySelector("video");
  const trigger = section.querySelector(".toggle");
  const name = section.querySelector(".eyebrow").textContent;
  const photo = section.querySelector("img");
  const reading = section.querySelector("audio");
  const anchor = trigger.cloneNode(true);
  let started = false, resumeAt = null, manual = false, failed = false, inView = false, playingArea = false;
  function state(label, active) {
    trigger.setAttribute("aria-label", label + " " + name + " example");
    trigger.querySelector("span").textContent = label;
    trigger.classList.toggle("playing", active);
  }
  function fallback() {
    if (failed) return;
    failed = true;
    showPhoto(section);
    anchor.classList.add("fallback");
    anchor.textContent = "Open film";
    anchor.setAttribute("aria-label", "Open " + name + " film directly");
    const focused = document.activeElement === trigger;
    trigger.replaceWith(anchor);
    if (focused) anchor.focus({ preventScroll: true });
    video.pause();
    video.classList.remove("show");
    photo.removeAttribute("aria-hidden");
  }
  // A seek can finish before the restored picture arrives. Leave the
  // photo up through the first frame if the decoder sends its opening shot.
  let waiting = null;
  function restore(at) {
    video.currentTime = at;
    if (!video.requestVideoFrameCallback) return;
    const ready = () => {
      if (waiting !== ready) return;
      waiting = null;
      reveal();
    };
    waiting = ready;
    video.requestVideoFrameCallback((_, frame) => {
      if (frame.mediaTime + .08 < at) video.requestVideoFrameCallback(ready);
      else ready();
    });
  }
  function play(fromButton = false) {
    started = true;
    manual = fromButton;
    video.muted = true;
    for (const other of clips) {
      if (other !== section) other.querySelector("video").pause();
    }
    // An offscreen decoder can restart at zero even when the browser
    // reports the previous time and a full buffer. Restore that time on play.
    waiting = null;
    if (video.ended) video.currentTime = 0;
    else if (resumeAt > 0) restore(resumeAt);
    resumeAt = null;
    video.play().catch(error => {
      if (error.name === "AbortError") return;
      if (fromButton || error.name !== "NotAllowedError") fallback();
      else state("Play", false);
    });
  }
  action(trigger, () => {
    if (video.paused) play(true);
    else video.pause();
  });
  video.addEventListener("error", fallback);
  video.addEventListener("play", () => {
    // A browser may start an offscreen clip by itself on return. Only a
    // requested play above clears the saved pause, including in Reduce Motion.
    if (resumeAt !== null) return video.pause();
    state("Pause", true);
  });
  // The first timeupdate can arrive several frames into a seven-second clip.
  function reveal() {
    if (failed || video.paused || video.seeking || waiting) return;
    video.classList.add("show");
    photo.setAttribute("aria-hidden", "true");
  }
  video.addEventListener("playing", reveal);
  video.addEventListener("seeked", reveal);
  video.addEventListener("timeupdate", () => {
    if (video.duration > 0 && !failed) {
      trigger.style.setProperty("--arc", 360 * video.currentTime / video.duration + "deg");
    }
  });
  video.addEventListener("pause", () => state(video.ended ? "Replay" : "Play", false));
  video.addEventListener("ended", () => state("Replay", false));
  new MutationObserver((_, observer) => {
    if (video.parentNode.querySelector(".direct-film")) {
      observer.disconnect();
      fallback();
    }
  }).observe(video.parentNode, { childList: true });

  return (visible, active, changed) => {
    if (inView === visible && playingArea === active && !changed) return;
    inView = visible;
    playingArea = active;
    if (!visible || !active || (changed && reduced.matches)) {
      if (!video.paused) {
        // Zero is a valid starting position. A deliberate pause stays paused.
        resumeAt = video.ended ? null : video.currentTime;
        video.pause();
        if (resumeAt > 0 && !changed && photo.naturalWidth) {
          video.classList.remove("show");
          photo.removeAttribute("aria-hidden");
        }
      }
      if (!visible || !active) reading?.pause();
    } else if (!failed && !reduced.matches && !saver && !manual && (!started || resumeAt !== null)) {
      play();
    }
  };
}

// Play the 4.8-second silent opening once. Use the still for slow connections,
// visitors who prefer less motion, and direct links to other chapters.
const openingShot = introPanel.querySelector("[data-intro]");
const picker = document.querySelector(".app-recording video");

// This eight-second, silent screen recording starts only on request. The
// full-size file remains available with native transport controls throughout.
function requestPlayback() {
  const screen = picker.parentElement;
  const button = screen.querySelector("[data-request]");
  const link = screen.parentElement.querySelector("a[href]");
  if (!button || picker.error || screen.querySelector(".direct-film")) return;
  function sync() {
    const label = picker.ended ? "Replay" : picker.paused ? "Play" : "Pause";
    button.classList.toggle("playing", label === "Pause");
    button.querySelector("span").textContent = label;
    button.setAttribute("aria-label", label + " app recording");
  }
  function fallback() {
    observer.disconnect();
    picker.controls = true;
    if (document.activeElement === button) link.focus();
    button.hidden = true;
  }
  const observer = new MutationObserver(() => {
    if (screen.querySelector(".direct-film")) fallback();
  });
  observer.observe(screen, { childList: true });
  button.addEventListener("click", () => {
    if (!picker.paused) return picker.pause();
    const rect = screen.getBoundingClientRect();
    if (rect.top < header.offsetHeight || rect.bottom > innerHeight) {
      screen.scrollIntoView({ block: "center", behavior: "instant" });
    }
    if (picker.ended) picker.currentTime = 0;
    picker.play().catch(error => { if (error.name !== "AbortError") fallback(); });
  });
  for (const event of ["play", "pause", "ended"]) picker.addEventListener(event, sync);
  picker.addEventListener("error", fallback);
  sync();
  picker.controls = false;
  button.hidden = false;
}

let canStart = !saver && !reduced.matches && ["", "#intro"].includes(location.hash);
openingShot.addEventListener("playing", () => openingShot.classList.add("visible"));
for (const event of ["ended", "error", "pause"]) {
  openingShot.addEventListener(event, () => openingShot.classList.remove("visible"));
}
function opening(visible) {
  if (!visible || reduced.matches) {
    openingShot.pause();
    // This preview plays once. Pausing alone can leave it downloading over
    // the first lines of dialogue on a slow connection.
    if (openingShot.networkState === openingShot.NETWORK_LOADING && openingShot.hasAttribute("src")) {
      openingShot.classList.remove("visible");
      openingShot.removeAttribute("src");
      openingShot.load();
    }
  } else if (canStart) {
    canStart = false;
    openingShot.src = openingShot.dataset.intro;
    openingShot.play().catch(() => {});
  }
}

const players = clips.map(routine);
const pendingPhotos = new Map();
function showPhoto(section) {
  const next = pendingPhotos.get(section);
  if (!next) return;
  next.image.src = next.src;
  pendingPhotos.delete(section);
}
let queued = false, lastSection = null;
function update(changed = false) {
  queued = false;
  const top = header.offsetHeight;
  const available = Math.max(innerHeight - top, 1);
  // On tall tablets two complete films fit. Keep the first anchored one selected.
  const center = top + Math.min(available * .48, clips[0].offsetHeight * .65);
  const active = !document.hidden && !dialog.open;
  let chosen = introPanel;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= center) chosen = section;
  }
  if (lastSection !== chosen) {
    lastSection = chosen;
    for (const link of chapters) {
      if (link.hash === "#" + chosen.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  const { top: offset, bottom } = introPanel.getBoundingClientRect();
  opening(active && bottom > top + 32);
  if (!picker.paused) {
    const bounds = picker.getBoundingClientRect();
    if (!active || bounds.bottom < top || bounds.top > innerHeight) picker.pause();
  }
  if (!reduced.matches && offset > -innerHeight) {
    introPanel.style.setProperty("--slide", Math.max(0, top - offset) * .14 + "px");
  }
  // Starting an earlier clip can pause a later one before it remembers to
  // resume. Let every outgoing clip handle its own pause first.
  let selected;
  clips.forEach((section, i) => {
    const rect = section.querySelector(".clip").getBoundingClientRect();
    if (rect.bottom > top && rect.top < innerHeight + 120) showPhoto(section);
    const pixels = Math.min(innerHeight, rect.bottom) - Math.max(top, rect.top);
    const visible = pixels >= Math.min(rect.height, available) * .51;
    if (active && chosen === section) selected = () => players[i](visible, true, changed);
    else players[i](visible, false, changed || !active);
  });
  selected?.();
}
function queueUpdate() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => update());
}

// Text enlargement can put the chapters on two rows. Keep anchor targets
// and keyboard focus below the full sticky header at either height.
function measureHeader() {
  document.documentElement.style.setProperty("--nav", header.offsetHeight + "px");
  queueUpdate();
}
measureHeader();
if (window.ResizeObserver) new ResizeObserver(measureHeader).observe(header);

switches();
cinema(dialog, update, queueUpdate);
requestPlayback();
addEventListener("scroll", queueUpdate, { passive: true });
addEventListener("resize", queueUpdate);
addEventListener("pageshow", queueUpdate);
document.addEventListener("visibilitychange", () => update(true));
reduced.addEventListener("change", () => update(true));

function bookmark() {
  if (["#record", "#status", "#help"].includes(location.hash)) {
    location.replace("/devices/notes" + location.hash);
  } else if (location.hash === "#transcript") {
    document.querySelector("#transcript").open = true;
  }
}
addEventListener("hashchange", bookmark);
bookmark();
// Some browsers fetch all four lazy images on a jump to Scale, stalling
// the first seconds of playback. Keep the alt text and space in the page.
// The HTML still has normal images if scripts are unavailable.
document.addEventListener("toggle", queueUpdate, true);
document.fonts?.ready.then(queueUpdate);
addEventListener("beforeprint", () => {
  for (const section of clips) {
    section.querySelector("img").loading = "eager";
    showPhoto(section);
  }
});
for (const section of clips) {
  const image = section.querySelector("img");
  if (image.complete || image.currentSrc) continue;
  pendingPhotos.set(section, { image, src: image.getAttribute("src") });
  image.removeAttribute("src");
}
update();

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
  document.addEventListener("play", event => { if (event.target !== audio && !event.target.muted) audio.pause(); }, true);
}

for (const button of document.querySelectorAll(".readout")) setupReading(button);
