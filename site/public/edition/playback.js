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

export function watchStart(video) {
  let tried = false;
  let timer;
  const clear = () => clearTimeout(timer);
  const arm = () => {
    clear();
    if (!tried && video.currentTime < 0.05 && !video.paused && !video.ended && !document.hidden) {
      timer = setTimeout(() => { tried = resumeBuffered(video); }, 1500);
    }
  };
  const reset = () => { clear(); tried = false; };
  video.addEventListener("play", arm);
  video.addEventListener("playing", arm);
  video.addEventListener("waiting", arm);
  video.addEventListener("loadeddata", arm);
  video.addEventListener("pause", clear);
  video.addEventListener("error", clear);
  video.addEventListener("ended", reset);
  video.addEventListener("emptied", reset);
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
