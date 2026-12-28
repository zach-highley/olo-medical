import assert from "node:assert/strict";
import test from "node:test";
import { filmControl, readSheet } from "../recovery.mjs";

function fixture(t) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const original = "/devices/media/film/scale.mp4";
  const dialog = Object.assign(new EventTarget(), { open: false, showModal() { this.open = true; } });
  const direct = { hidden: true };
  const fire = (obj, name) => obj.dispatchEvent(new Event(name));
  const video = Object.assign(new EventTarget(), {
    HAVE_FUTURE_DATA: 3, paused: true, ended: false, currentTime: 0, readyState: 0, loads: 0,
    src: original, getAttribute(k) { return this[k]; }, setAttribute(k, v) { this[k] = v; },
    play() { this.paused = false; fire(this, "play"); return Promise.resolve(); },
    pause() { this.paused = true; fire(this, "pause"); },
    load() { this.loads++; this.currentTime = 0; },
  });
  globalThis.document = Object.assign(new EventTarget(), { hidden: false });
  t.after(() => { delete globalThis.document; });
  const start = filmControl(dialog, video, direct);
  const close = () => { dialog.open = false; fire(dialog, "close"); };
  start();
  return { dialog, video, direct, start, close, original, fire };
}

test("silent startup stall gets one fresh range request and a direct fallback", t => {
  const { video, direct, start, close, original } = fixture(t);
  t.mock.timers.tick(6000);
  assert.equal(video.src, original + "?retry=1");
  assert.equal(direct.hidden, true);
  t.mock.timers.tick(6000);
  assert.equal(video.loads, 1);
  assert.equal(direct.hidden, false);
  close();
  assert.equal(video.src, original);
  start();
  assert.equal(direct.hidden, true);
  close();
  t.mock.timers.tick(6000);
  assert.equal(video.loads, 1);
});

test("a second stalled event never loops and a successful start clears the link", t => {
  const { video, direct, fire } = fixture(t);
  fire(video, "stalled");
  fire(video, "stalled");
  assert.equal(video.loads, 1);
  assert.equal(direct.hidden, false);
  video.readyState = 4;
  fire(video, "playing");
  video.currentTime = 1.2;
  fire(video, "timeupdate");
  t.mock.timers.tick(12000);
  assert.equal(direct.hidden, true);
});

test("pausing, backgrounding and interruptions after playback starts cannot rewind the film", t => {
  const { video, direct, fire } = fixture(t);
  document.hidden = true;
  fire(document, "visibilitychange");
  t.mock.timers.tick(6500);
  document.hidden = false;
  fire(document, "visibilitychange");
  video.pause();
  t.mock.timers.tick(6500);
  video.play();
  video.currentTime = 3;
  fire(video, "waiting");
  t.mock.timers.tick(6500);
  assert.equal(video.loads, 0);
  assert.equal(video.currentTime, 3);
  assert.equal(direct.hidden, false);
});

test("a failed sheet has one retry and never reloads an abandoned view", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const img = {};
  let current = true, loaded = 0, failed = 0;
  const load = () => readSheet(img, "frame.webp", () => current, () => loaded++, () => failed++);
  load();
  img.onerror();
  t.mock.timers.tick(360);
  assert.equal(img.src, "frame.webp?retry=1");
  img.onload();
  assert.deepEqual([loaded, failed], [1, 0]);
  load();
  img.onerror();
  current = false;
  t.mock.timers.tick(400);
  assert.equal(img.src, "frame.webp");
  current = true;
  load();
  img.onerror();
  t.mock.timers.tick(400);
  img.onerror();
  assert.deepEqual([loaded, failed], [1, 1]);
});
