// TEST in a new signed-out browser. The stall affects one element in this tab.
// The replacement link, MP4, and browser player below are all unmodified.
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const movie = "/devices/media/film/scale-home.mp4";

function freeze(player) {
  const test = window.scaleTest = { position: .012, paused: true, reloads: 0, seeks: [] };
  const send = type => player.dispatchEvent(new Event(type));
  Object.defineProperties(player, {
    currentTime: {
      get: () => test.position,
      set: t => { test.position = t; test.seeks.push(t); send("seeked"); },
    },
    currentSrc: { get: () => player.src }, duration: { get: () => 7 }, readyState: { get: () => 2 },
    paused: { get: () => test.paused }, ended: { get: () => false }, seeking: { get: () => false },
    buffered: { get: () => ({ length: 1, start: () => 0, end: () => 7 }) },
    play: { value: () => { test.paused = false; send("play"); return Promise.resolve(); } },
    pause: { value: () => { test.paused = true; send("pause"); } },
    load: { value: () => { test.reloads++; test.position = .001; send("emptied"); send("loadeddata"); } },
  });
}

async function check(browser, engine, mode) {
  const context = await browser.newContext({
    ...pw.devices[engine === "chromium" ? "Pixel 7" : "iPhone 13"],
    reducedMotion: "reduce", serviceWorkers: "block",
  });
  const record = { engine, version: browser.version(), mode };
  const issues = [];
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(16000);
    page.on("pageerror", () => issues.push("page error"));
    page.on("response", r => { if (r.status() >= 400) issues.push(r.status()); });
    await context.route("**/*", route => {
      const r = route.request();
      const url = new URL(r.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      if (url.origin === origin && r.method() === "GET" &&
        /^\/(devices(?:$|\/)|edition\/|nav\.js$|favicon\.ico$)/.test(url.pathname)) return route.continue();
      issues.push("unexpected request");
      return route.abort();
    });
    await page.goto(origin + "/devices");
    await page.locator("#scale .toggle[role=button]").waitFor();
    await page.locator(".chapters [href='#scale']").tap();
    const play = page.locator("#scale .toggle");
    const elsewhere = page.locator("#scale .details-link");
    await page.locator("#scale video").evaluate(freeze);
    await play.focus();
    assert.equal(await play.evaluate(a => a === document.activeElement), true);
    const start = Date.now();
    await page.keyboard.press("Enter");
    if (mode === "moved") await elsewhere.focus();
    const fallback = page.locator("#scale .toggle.fallback");
    await fallback.waitFor({ timeout: 12000 });
    record.waitMs = Date.now() - start;
    const state = await page.evaluate(() => window.scaleTest);
    assert.equal(state.reloads, 1);
    assert.deepEqual(state.seeks, [.05, .05]);
    assert.equal(state.paused, true);
    assert.equal(await fallback.getAttribute("href"), movie);
    record.focus = await page.evaluate(() => {
      const active = document.activeElement;
      return active.matches("#scale .toggle.fallback") ? "file" :
        active.matches("#scale .details-link") ? "details" : active.tagName;
    });
    if (mode === "moved") {
      assert.equal(record.focus, "details");
    } else {
      if (record.focus === "file") await page.keyboard.press("Enter");
      else await fallback.tap();
      await page.waitForURL(origin + movie, { waitUntil: "commit" });
      // A WebKit standalone video document can keep navigation pending after
      // metadata has arrived. Read the actual video handle once it is ready.
      const native = await page.waitForFunction(() => {
        const v = document.querySelector("video");
        if (v?.readyState >= 1 && v.currentSrc === location.href) return v;
      });
      record.control = await native.evaluate(v => ({ controls: v.controls, paused: v.paused, time: v.currentTime }));
      assert.equal(record.control.controls, true);
      // Observe the default player. Do not start or seek the MP4 from page JavaScript.
      await page.waitForFunction(v => v.ended, native);
      record.media = await native.evaluate(v => ({
        ended: v.ended, width: v.videoWidth, height: v.videoHeight, duration: v.duration,
        secondsPlayed: v.played.length === 1 ? v.played.end(0) - v.played.start(0) : 0,
        frames: v.getVideoPlaybackQuality().totalVideoFrames,
        dropped: v.getVideoPlaybackQuality().droppedVideoFrames,
        error: v.error?.code || 0,
      }));
      assert.equal(record.media.error, 0);
      assert.equal(record.media.duration, 7);
      assert.ok(record.media.secondsPlayed >= 6.9 && record.media.frames > 0);
      assert.deepEqual([record.media.width, record.media.height], [1080, 960]);
    }
    assert.deepEqual(issues, []);
    assert.equal((await context.cookies()).length, 0);
    console.log("TEST", JSON.stringify(record));
    return record;
  } catch (err) {
    console.error("TEST incomplete", record, issues);
    throw err;
  } finally {
    await context.close();
  }
}

const results = [];
for (const engine of ["chromium", "webkit"]) {
  const browser = await pw[engine].launch();
  try {
    for (const mode of ["stay", "moved"]) results.push(await check(browser, engine, mode));
  } finally {
    await browser.close();
  }
}
assert.equal(results.filter(row => row.focus === "file").length, 2, "Keep keyboard focus when Play turns into Open film");
