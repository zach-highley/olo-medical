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
