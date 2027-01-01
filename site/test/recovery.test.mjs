import assert from "node:assert/strict";
import test from "node:test";
import { filmControl } from "../public/edition/playback.js";
import { readSheet } from "../recovery.mjs";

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

test("a delayed close event cannot pause a new visit to the same film", t => {
  const { video, dialog, fire, start, close, direct, original } = fixture(t);
  video.currentTime = 8;
  video.pause();
  dialog.open = false;
  // The browser queues the old close event for the next rendering frame.
  start();
  assert.equal(video.currentTime, 0);
  video.currentTime = .4;
  fire(dialog, "close");
  assert.equal(dialog.open, true);
  assert.equal(video.paused, false);
  assert.equal(video.currentTime, .4);
  assert.equal(video.src, original);
  assert.equal(direct.hidden, true);
  close();
  assert.equal(video.paused, true);
  assert.equal(video.currentTime, 0);
});

test("reopening in portrait retries the new file, including after an earlier retry", t => {
  const { video, start, close, fire } = fixture(t);
  fire(video, "stalled");
  close();
  const portrait = "/devices/media/film/coffee-phone.mp4";
  video.src = portrait;
  start();
  fire(video, "stalled");
  assert.equal(video.src, portrait + "?retry=1");
  close();
  assert.equal(video.src, portrait);
});

test("a retry leaves the selected release intact and a close restores its original URL", t => {
  const { video, direct, fire, start, close } = fixture(t);
  close();
  const portrait = "/devices/media/film/coffee-phone.mp4?cut=abcdef012345";
  video.src = portrait;
  start();
  fire(video, "stalled");
  assert.equal(video.src, portrait + "&retry=1");
  fire(video, "stalled");
  assert.equal(video.loads, 1);
  assert.equal(direct.hidden, false);
  close();
  assert.equal(video.src, portrait);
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

test("the first buffered frame can wake once even after an interrupted WebKit range", t => {
  const { video, direct, fire, close, start } = fixture(t);
  fire(video, "stalled");
  assert.equal(video.loads, 1);
  Object.assign(video, {
    readyState: 2, currentTime: 0.00036, duration: 8,
    buffered: { length: 1, start: () => 0, end: () => 8 },
  });
  fire(video, "stalled");
  assert.equal(video.currentTime, 0.05);
  assert.equal(video.loads, 1);
  assert.ok(direct.hidden);
  fire(video, "stalled");
  assert.equal(video.loads, 1);
  assert.ok(!direct.hidden);
  video.readyState = 4;
  video.currentTime = 0.24;
  fire(video, "timeupdate");
  assert.ok(direct.hidden);
  close();
  start();
  video.readyState = 2;
  video.currentTime = 0;
  fire(video, "loadeddata");
  t.mock.timers.tick(1500);
  assert.equal(video.currentTime, 0.05);
  assert.equal(video.loads, 1);
});

test("partial bytes, disabled seeking and an active user never trigger the buffered seek", t => {
  const { video, direct, fire } = fixture(t);
  Object.assign(video, {
    readyState: 2, currentTime: 0, duration: 8,
    buffered: { length: 1, start: () => 0, end: () => 1.5 },
  });
  fire(video, "stalled");
  assert.equal(video.loads, 1);
  assert.equal(video.currentTime, 0);
  video.buffered.end = () => 8;
  video.seeking = true;
  fire(video, "stalled");
  assert.equal(video.currentTime, 0);
  assert.equal(video.loads, 1);
  assert.equal(direct.hidden, false);
  video.seeking = false;
  video.pause();
  fire(video, "stalled");
  assert.equal(video.currentTime, 0);
});

test("inline films leave successful starts, pauses and background tabs alone", async t => {
  const { video, fire, close } = fixture(t);
  close();
  const { watchStart } = await import("../public/edition/playback.js");
  Object.assign(video, {
    readyState: 2, currentTime: .019, duration: 45, paused: false,
    buffered: { length: 1, start: () => 0, end: () => 45 },
  });
  watchStart(video);
  t.mock.timers.tick(1500);
  assert.equal(video.currentTime, 0.05);
  video.currentTime = 0.2;
  fire(video, "timeupdate");
  fire(video, "waiting");
  t.mock.timers.tick(3000);
  assert.equal(video.currentTime, 0.2);
  fire(video, "ended");
  video.currentTime = .011;
  fire(video, "play");
  video.pause();
  t.mock.timers.tick(3000);
  assert.equal(video.currentTime, .011);
  video.paused = false;
  document.hidden = true;
  fire(video, "play");
  t.mock.timers.tick(3000);
  assert.equal(video.currentTime, .011);
  document.hidden = false;
  fire(document, "visibilitychange");
  t.mock.timers.tick(1500);
  assert.equal(video.currentTime, 0.05);
  fire(video, "ended");
  video.currentTime = 2;
  fire(video, "waiting");
  t.mock.timers.tick(3000);
  assert.equal(video.currentTime, 2);
  assert.equal(video.loads, 0);
});

test("a buffered stall crosses frame one promptly and still has a bounded retry", t => {
  const { video, direct, fire, close } = fixture(t);
  Object.assign(video, {
    readyState: 2, currentTime: 0.001, duration: 12,
    buffered: { length: 1, start: () => 0, end: () => 12 },
  });
  fire(video, "waiting");
  t.mock.timers.tick(1499);
  assert.equal(video.currentTime, 0.001);
  t.mock.timers.tick(1);
  assert.equal(video.currentTime, 0.05);
  assert.equal(video.loads, 0);
  t.mock.timers.tick(1500);
  assert.equal(video.loads, 1);
  assert.equal(video.currentTime, 0);
  fire(video, "loadeddata");
  t.mock.timers.tick(1500);
  assert.equal(video.currentTime, 0.05);
  assert.equal(direct.hidden, true);
  t.mock.timers.tick(1500);
  assert.equal(direct.hidden, false);
  t.mock.timers.tick(60000);
  assert.equal(video.loads, 1);
  close();
});

test("a partial download has the full grace period and gaps are never skipped", t => {
  const { video, fire, close } = fixture(t);
  Object.assign(video, {
    readyState: 2, currentTime: 0, duration: 12,
    buffered: { length: 2, start: i => i ? 6 : 0, end: i => i ? 12 : 5 },
  });
  fire(video, "waiting");
  t.mock.timers.tick(5999);
  assert.equal(video.currentTime, 0);
  assert.equal(video.loads, 0);
  close();
  t.mock.timers.tick(6000);
  assert.equal(video.loads, 0);
});

test("a completed seek stuck on frame one gets one fresh player, then a usable link", async t => {
  const { video, fire, close } = fixture(t);
  close();
  const { watchStart } = await import("../public/edition/playback.js");
  let link;
  document.createElement = () => ({ remove() { link = undefined; } });
  Object.assign(video, {
    readyState: 2, currentTime: .01, duration: 45, paused: false,
    buffered: { length: 1, start: () => 0, end: () => 45 },
    currentSrc: "/assets/the-call.mp4",
    after: a => { link = a; },
    load() {
      this.loads++;
      this.currentTime = 0;
      fire(this, "emptied");
    },
  });
  watchStart(video);
  t.mock.timers.tick(1500);
  assert.equal(video.currentTime, .05);
  fire(video, "seeked");
  t.mock.timers.tick(1500);
  assert.equal(video.loads, 1);
  assert.equal(link, undefined);
  fire(video, "loadeddata");
  t.mock.timers.tick(1500);
  t.mock.timers.tick(1500);
  assert.equal(link.href, video.currentSrc);
  fire(video, "waiting");
  t.mock.timers.tick(15000);
  assert.equal(video.loads, 1);
  video.currentTime = .5;
  fire(video, "timeupdate");
  assert.equal(link, undefined);
  video.currentTime = .01;
  fire(video, "waiting");
  t.mock.timers.tick(15000);
  assert.equal(video.loads, 1);
  assert.equal(video.currentTime, .01);
});

test("a partial inline film offers the file without replacing a slow download", async t => {
  const { video, close } = fixture(t);
  close();
  const { watchStart } = await import("../public/edition/playback.js");
  let link;
  document.createElement = () => ({});
  Object.assign(video, {
    readyState: 2, currentTime: .01, duration: 30, paused: false,
    buffered: { length: 1, start: () => 0, end: () => 4 },
    currentSrc: "/assets/your-wristband.mp4",
    after: a => { link = a; },
  });
  watchStart(video);
  t.mock.timers.tick(7999);
  assert.equal(link, undefined);
  t.mock.timers.tick(1);
  assert.equal(link.href, video.currentSrc);
  assert.equal(video.currentTime, .01);
  assert.equal(video.loads, 0);
});
