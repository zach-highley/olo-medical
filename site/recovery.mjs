import { bufferedStart, resumeBuffered } from "./public/edition/playback.js";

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
    // The story chooses a new cut between visits if the screen has rotated.
    original = video.getAttribute("src");
    visit++;
    retried = false;
    nudged = false;
    direct.hidden = true;
    dialog.showModal();
    play();
  };
}
