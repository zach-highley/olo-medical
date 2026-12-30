// The links and native video controls work independently of this module.
// Only an explicit selection of 3D should load the viewer or a model.
const loadLocalViewer = () => import("./vendor/model-viewer.min.js");

// A model can finish loading even when the browser cannot create a WebGL
// context. Wait for the viewer to size a rendering surface as well. Either
// event can arrive first. No second WebGL context is needed to check this.
function whenDrawable(viewer, show, waitForRenderer) {
  let loaded = false;
  let sized = false;
  function size({ detail }) {
    if (!(detail?.pixelWidth > 0 && detail.pixelHeight > 0)) return;
    viewer.removeEventListener("render-scale", size);
    sized = true;
    if (loaded) show();
  }
  viewer.addEventListener("render-scale", size);
  viewer.addEventListener("load", () => {
    loaded = true;
    if (sized) show();
    else waitForRenderer();
  }, { once: true });
}

export function createGallery(figure, loadViewer = loadLocalViewer) {
  const select = (selector) => figure.querySelector(selector);
  const video = select("video");
  const map = select(".map");
  const play = select(".play");
  const turn = select(".turn");
  const back = select(".return");
  const model = select(".model");
  const status = select(".media-status");
  let viewer;
  let pending = false;
  let failed = false;
  let timer;
  let request = 0;

  function syncPlayback() {
    const playing = !video.hidden && !video.paused && !video.ended;
    play.classList.toggle("playing", playing);
    play.querySelector("span").textContent = playing ? "Pause film" : video.ended ? "Replay film" : "Play film";
  }

  function syncModel() {
    if (!model || model.hidden) return;
    const ready = viewer?.loaded && !pending;
    turn.classList.toggle("reset", Boolean(ready));
    turn.querySelector("span").textContent = ready ? "Reset view" : failed ? "Retry 3D" : "Loading 3D";
    status.textContent = ready
      ? "Drag or use the arrow keys to turn. Pinch or scroll to zoom."
      : failed ? "3D unavailable. View the still image or play the film." : "Opening the model…";
  }

  function showFilm(show) {
    if (!show) video.pause();
    video.hidden = !show;
    video.controls = show;
    if (map) {
      map.hidden = show;
      back.hidden = !show;
      select(".map-note").hidden = show;
    }
    if (model) {
      model.hidden = show;
      turn.classList.remove("reset");
      turn.querySelector("span").textContent = "View in 3D";
    }
    status.textContent = "";
    syncPlayback();
    syncModel();
  }

  function unavailable(id) {
    if (id !== request) return;
    request += 1;
    clearTimeout(timer);
    failed = true;
    pending = false;
    viewer?.remove();
    viewer = undefined;
    syncModel();
  }

  async function openModel() {
    if (!model.hidden && viewer?.loaded && !pending) {
      viewer.cameraOrbit = viewer.getAttribute("camera-orbit");
      viewer.cameraTarget = "auto auto auto";
      viewer.fieldOfView = "auto";
      viewer.jumpCameraToGoal();
      return;
    }
    showFilm(false);
    if (pending || viewer) return;
    failed = false;
    pending = true;
    syncModel();
    // Include script loading in the deadline. A detached viewer or
    // late import from the last attempt must never change its replacement.
    const id = ++request;
    const fail = () => unavailable(id);
    timer = setTimeout(fail, 30000);
    try {
      await loadViewer();
      if (id !== request) return;
      viewer = model.querySelector("template").content.firstElementChild.cloneNode(true);
      viewer.inert = true;
      viewer.addEventListener("error", fail, { once: true });
      whenDrawable(viewer, () => {
        if (id !== request) return;
        pending = false;
        clearTimeout(timer);
        viewer.inert = false;
        viewer.classList.add("ready");
        syncModel();
      }, () => {
        if (id !== request || model.hidden) return;
        clearTimeout(timer);
        timer = setTimeout(fail, 3000);
      });
      model.append(viewer);
    } catch {
      fail();
    }
  }

  function filmError() {
    if (video.hidden) return;
    status.textContent = "The film could not play here. Try the original video file.";
    const link = select(".fallback");
    link.href = video.getAttribute("src");
    link.textContent = "Open film";
    link.hidden = false;
  }

  // Leave the native transport on screen once requested. Until then the
  // toolbar gives keyboard access and the poster is also a pointer target.
  video.addEventListener("click", () => {
    if (!video.controls) play.click();
  });
  video.addEventListener("error", filmError);
  for (const event of ["play", "pause", "ended"]) video.addEventListener(event, syncPlayback);
  play.addEventListener("click", () => {
    if (!video.paused) {
      video.pause();
      return;
    }
    showFilm(true);
    video.play().catch((error) => {
      if (error.name !== "AbortError") filmError();
    });
  });
  back?.addEventListener("click", () => {
    showFilm(false);
    play.focus({ preventScroll: true });
  });
  turn?.addEventListener("click", openModel);
  select(".fallback").hidden = true;
  play.hidden = false;
  video.controls = false;
  if (turn) turn.hidden = false;
}

export function setupPage(doc) {
  const films = [...doc.querySelectorAll("video")];
  for (const figure of doc.querySelectorAll("[data-gallery]")) createGallery(figure);
  const stopOthers = (except) => {
    for (const video of films) if (video !== except && !video.paused) video.pause();
  };
  for (const video of films) video.addEventListener("play", () => stopOthers(video));
  doc.addEventListener("visibilitychange", () => { if (doc.hidden) stopOthers(); });

  if (!("IntersectionObserver" in window)) return;
  const offscreen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting && !target.paused) target.pause();
    }
  });
  for (const video of films) offscreen.observe(video);

  const links = doc.querySelectorAll(".map a");
  const sections = doc.querySelectorAll("main > section");
  let here;
  function observeChapter() {
    here?.disconnect();
    const h = window.innerHeight;
    const line = Math.min(200, Math.round(h / 3));
    here = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        for (const link of links) {
          if (link.hash !== "#" + target.id) continue;
          if (isIntersecting) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      }
    }, { rootMargin: "-" + line + "px 0px -" + Math.max(0, h - line - 1) + "px" });
    for (const section of sections) here.observe(section);
  }
  observeChapter();
  window.addEventListener("resize", observeChapter);
}

if (typeof document !== "undefined") setupPage(document);
