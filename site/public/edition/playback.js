// A few WebKit decoders stop on frame one with the entire file in memory.
// Ask for the next instant once, without downloading or restarting the film.
export function resumeBuffered(video) {
  if (video.paused || video.ended || video.seeking || document.hidden ||
      video.currentTime >= 0.05 || video.readyState < 2 || !Number.isFinite(video.duration)) return false;
  try {
    const ranges = video.buffered;
    if (!ranges?.length || ranges.start(0) > video.currentTime ||
        ranges.end(0) < video.duration - 0.02) return false;
    video.currentTime = Math.max(1 / 60, video.currentTime + 0.001);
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
  document.addEventListener("visibilitychange", arm);
  arm();
}

if (typeof document !== "undefined") {
  // The film dialogs on the scrolling tour have their own retry budget.
  for (const video of document.querySelectorAll("video")) {
    if (!video.closest(".story dialog, .family dialog")) watchStart(video);
  }
}
