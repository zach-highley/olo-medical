import { strict as assert } from "node:assert";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";

import { createGallery, setupPage } from "../public/devices/notes.js";

function renderer(viewer, pixelWidth = 750, pixelHeight = 750) {
  const detail = { pixelWidth, pixelHeight };
  viewer.dispatchEvent(new CustomEvent("render-scale", { detail }));
}

class Element extends EventTarget {
  hidden = true;
  classes = new Set();
  classList = {
    add: (s) => this.classes.add(s),
    toggle: (s, on) => on ? this.classes.add(s) : this.classes.delete(s),
    remove: (s) => this.classes.delete(s),
  };
  querySelector(s) { return this[s]; }
  getAttribute(s) { return this[s]; }
  focus() { this.focused = true; }
  click() { this.dispatchEvent(new Event("click")); }
  remove() { this.removed = true; }
}

class Video extends Element {
  paused = true;
  ended = false;
  controls = true;
  src = "/devices/media/film/band.mp4";
  async play() {
    if (this.reject) throw new Error();
    this.paused = this.ended = false;
    this.dispatchEvent(new Event("play"));
  }
  pause() {
    this.paused = true;
    this.dispatchEvent(new Event("pause"));
  }
}

function fixture(family = false) {
  const figure = new Element();
  const play = figure[".play"] = new Element();
  const status = figure[".media-status"] = new Element();
  const video = figure.video = new Video();
  const fallback = figure[".fallback"] = new Element();
  play.span = new Element();
  if (family) {
    const back = figure[".return"] = new Element();
    const map = figure[".map"] = new Element();
    figure[".map-note"] = new Element();
    map.hidden = false;
    return { figure, video, status, play, back, map, fallback };
  }
  video.hidden = false;
  const turn = figure[".turn"] = new Element();
  const model = figure[".model"] = new Element();
  turn.span = new Element();
  const clones = [];
  const cloneNode = () => {
    const viewer = new Element();
    viewer["camera-orbit"] = "45deg 60deg auto";
    viewer.jumpCameraToGoal = () => { viewer.reset = true; };
    return viewer;
  };
  model.template = { content: { firstElementChild: { cloneNode } } };
  model.append = (viewer) => clones.push(viewer);
  return { figure, video, status, play, turn, model, clones, fallback };
}

test("family labels stay available, including after a failed play", async () => {
  const { figure, video, status, play, back, map, fallback } = fixture(true);
  createGallery(figure);
  assert.equal(video.hidden, true);
  assert.equal(play.hidden, false);
  assert.equal(map.hidden, false);
  play.click();
  assert.equal(map.hidden, true);
  assert.equal(video.hidden, false);
  assert.equal(video.controls, true);
  assert.equal(play.span.textContent, "Pause film");
  play.click();
  assert.equal(video.paused, true);
  play.click();
  back.click();
  assert.equal(video.paused, true);
  assert.equal(play.focused, true);
  assert.equal(map.hidden, false);
  video.reject = true;
  play.click();
  await setImmediate();
  assert.match(status.textContent, /could not play/);
  assert.equal(fallback.hidden, false);
  assert.equal(fallback.href, video.src);
  back.click();
  assert.equal(map.hidden, false);
});

test("load at first request only, pause on switch, reset, return and reuse", async () => {
  const { figure, video, status, play, turn, model, clones } = fixture();
  let imports = 0;
  createGallery(figure, async () => imports++);
  assert.equal(imports, 0);
  assert.equal(video.controls, false);
  video.click();
  assert.equal(video.controls, true);
  assert.equal(video.paused, false);
  turn.click();
  turn.click();
  await setImmediate();
  assert.equal(video.paused, true);
  assert.equal(video.hidden, true);
  assert.equal(clones.length, 1);
  const viewer = clones[0];
  renderer(viewer);
  assert.ok(viewer.inert);
  assert.equal(viewer.classes.has("ready"), false);
  viewer.loaded = true;
  viewer.dispatchEvent(new Event("load"));
  assert.equal(viewer.inert, false);
  assert.equal(model.hidden, false);
  assert.ok(viewer.classes.has("ready"));
  assert.match(status.textContent, /arrow keys/);
  turn.click();
  assert.equal(viewer.cameraOrbit, viewer["camera-orbit"]);
  assert.equal(viewer.reset, true);
  play.click();
  assert.equal(model.hidden, true);
  assert.equal(video.paused, false);
  assert.equal(status.textContent, "");
  turn.click();
  assert.equal(model.hidden, false);
  assert.equal(imports, 1);
  assert.equal(turn.span.textContent, "Reset view");
});

test("loading a file without a renderer keeps the still and film available", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { figure, status, turn, play, video, model, clones } = fixture();
  createGallery(figure, async () => {});
  turn.click();
  await setImmediate();
  const first = clones[0];
  first.loaded = true;
  first.dispatchEvent(new Event("load"));
  renderer(first, 0, 720);
  renderer(first, 720, 0);
  turn.click();
  assert.ok(first.inert);
  assert.equal(first.reset, undefined);
  assert.equal(first.classes.has("ready"), false);
  assert.equal(turn.span.textContent, "Loading 3D");
  assert.equal(model.hidden, false);
  t.mock.timers.tick(3001);
  assert.ok(first.removed);
  assert.equal(turn.span.textContent, "Retry 3D");
  assert.match(status.textContent, /play the film/);
  turn.click();
  await setImmediate();
  const retry = clones[1];
  retry.loaded = true;
  retry.dispatchEvent(new Event("load"));
  renderer(first);
  assert.equal(turn.span.textContent, "Loading 3D");
  assert.equal(retry.classes.has("ready"), false);
  renderer(retry);
  t.mock.timers.tick(31000);
  assert.equal(turn.span.textContent, "Reset view");
  play.click();
  assert.equal(model.hidden, true);
  assert.equal(video.paused, false);
});

test("a missing renderer cannot interrupt a film or replace its controls", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { figure, play, video, turn, status, clones } = fixture();
  createGallery(figure, async () => {});
  turn.click();
  await setImmediate();
  clones[0].loaded = true;
  clones[0].dispatchEvent(new Event("load"));
  play.click();
  t.mock.timers.tick(31000);
  assert.equal(video.paused, false);
  assert.equal(video.hidden, false);
  assert.equal(status.textContent, "");
  assert.equal(play.span.textContent, "Pause film");
});

test("a loading failure, a late event and a context loss keep a still or film", async () => {
  const { figure, status, play, turn, model, clones } = fixture();
  let attempt = 0;
  createGallery(figure, async () => {
    if (attempt++ === 0) throw new Error();
  });
  turn.click();
  await setImmediate();
  assert.match(status.textContent, /still image/);
  assert.equal(turn.span.textContent, "Retry 3D");
  assert.equal(model.hidden, false);
  turn.click();
  await setImmediate();
  play.click();
  clones[0].loaded = true;
  renderer(clones[0]);
  clones[0].dispatchEvent(new Event("load"));
  assert.equal(model.hidden, true);
  assert.equal(status.textContent, "");
  turn.click();
  clones[0].dispatchEvent(new Event("error"));
  assert.equal(clones[0].removed, true);
  assert.match(status.textContent, /still image/);
});

test("only the active film plays, even without intersection observation", () => {
  const a = fixture(), b = fixture();
  const doc = new Element();
  doc.querySelectorAll = (s) => s === "video" ? [a.video, b.video] : [a.figure, b.figure];
  doc[".compact"] = new Element();
  globalThis.window = {};
  try {
    setupPage(doc);
    a.play.click();
    b.play.click();
    assert.equal(a.video.paused, true);
    assert.equal(b.video.paused, false);
    doc.hidden = true;
    doc.dispatchEvent(new Event("visibilitychange"));
    assert.equal(b.video.paused, true);
  } finally {
    delete globalThis.window;
  }
});

test("a late model event cannot complete a second request", async () => {
  const { figure, turn, model, clones } = fixture();
  createGallery(figure, async () => {});
  turn.click();
  await setImmediate();
  const first = clones[0];
  first.dispatchEvent(new Event("error"));
  assert.ok(first.removed);
  turn.click();
  await setImmediate();
  const second = clones[1];
  first.dispatchEvent(new Event("load"));
  assert.equal(second.classes.has("ready"), false);
  assert.equal(turn.span.textContent, "Loading 3D");
  second.loaded = true;
  second.dispatchEvent(new Event("load"));
  assert.equal(turn.span.textContent, "Loading 3D");
  renderer(second);
  assert.equal(turn.span.textContent, "Reset view");
  assert.equal(model.hidden, false);
});

test("a stalled viewer script can time out before the model exists", async () => {
  const { figure, turn, clones } = fixture();
  let expire, finish, calls = 0;
  const original = globalThis.setTimeout;
  try {
    globalThis.setTimeout = (fn) => { expire = fn; };
    createGallery(figure, () => calls++ ? Promise.resolve() : new Promise(resolve => { finish = resolve; }));
    turn.click();
    expire();
    assert.equal(turn.span.textContent, "Retry 3D");
    turn.click();
    finish();
    await setImmediate();
    assert.equal(clones.length, 1);
    clones[0].loaded = true;
    renderer(clones[0]);
    clones[0].dispatchEvent(new Event("load"));
    assert.equal(turn.span.textContent, "Reset view");
  } finally {
    globalThis.setTimeout = original;
  }
});
