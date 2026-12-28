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
