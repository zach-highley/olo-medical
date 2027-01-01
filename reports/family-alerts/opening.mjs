// TEST the signed-out opening, its still picture and the return from Family.
// Optional first argument is an empty directory for screenshots of the two screens.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const film = "/devices/media/film/check-on-dad.mp4";
const output = process.argv[2];
if (output) mkdirSync(output, { recursive: true });

async function visit(browser, engine, name, options, mode = "play") {
  const context = await browser.newContext({
    ...options, serviceWorkers: "block", reducedMotion: mode === "reduce" ? "reduce" : "no-preference",
  });
  const errors = [];
  let requested = 0;
  try {
    await context.route("**/*", route => {
      const req = route.request(), url = new URL(req.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      if (req.method() !== "GET" || url.origin !== origin || !(!url.search || (url.search === "?cut=bd9a6289c8a5" && /^\/devices\/media\/(?:img\/together\.webp|film\/coffee(?:-phone)?\.(?:mp4|vtt))$/.test(url.pathname))) ||
          !/^\/(devices(\/|$)|edition\/|nav\.js$|favicon\.ico$)/.test(url.pathname)) {
        errors.push("Unexpected request");
        return route.abort();
      }
      if (url.pathname === film) requested++;
      return route.continue();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    page.on("pageerror", e => errors.push(e.name));
    if (mode === "slow") {
      const session = await context.newCDPSession(page);
      await session.send("Network.enable");
      await session.send("Network.emulateNetworkConditions", {
        offline: false, latency: 80, downloadThroughput: 250000, uploadThroughput: 250000,
        connectionType: "cellular4g",
      });
    }
    await page.addInitScript(mode => {
      if (mode === "save") Object.defineProperty(navigator, "connection", { value: { saveData: true } });
      const events = window.openingTest = { play: 0, ended: 0, waitsAfterStart: 0 };
      for (const type of ["play", "ended", "waiting"]) {
        document.addEventListener(type, e => {
          if (!e.target.matches?.("[data-intro]")) return;
          if (type !== "waiting") events[type]++;
          else if (e.target.currentTime > .2) events.waitsAfterStart++;
        }, true);
      }
    }, mode);
    const path = "/devices" + (mode === "family" ? "#family" : "");
    await page.goto(origin + path, { waitUntil: "domcontentloaded" });
    if (mode === "large") await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await page.locator('[data-watch][role="button"]').waitFor();
    await page.waitForFunction(() => document.querySelector(".opening-shot img").naturalWidth > 0);
    const player = page.locator(".opening-shot [data-intro]");
    const result = { engine, name, mode, viewport: page.viewportSize() };
    const skip = ["family", "save", "reduce"].includes(mode);
    if (!skip) {
      for (const [label, time] of [["call", 1.7], ["pickup", 3.8]]) {
        await page.waitForFunction(t => {
          const v = document.querySelector("[data-intro].visible");
          return v && !v.paused && v.currentTime >= t && getComputedStyle(v).opacity > .95;
        }, time);
        const shot = await player.evaluate(v => ({
          time: v.currentTime, muted: v.muted, width: v.videoWidth, height: v.videoHeight,
        }));
        assert.ok(shot.muted && shot.width === 1280 && shot.height === 1000);
        assert.ok(shot.time < (label === "call" ? 2.88 : 4.8));
        result[label] = Math.round(shot.time * 1000);
        if (output) await page.screenshot({
          path: join(output, [engine, name, mode, label].join("-") + ".png"), scale: "css",
        });
      }
      await page.waitForFunction(() => window.openingTest.ended === 1);
      result.duration = await player.evaluate(v => v.duration);
      assert.ok(Math.abs(result.duration - 4.8) < .01);
      assert.ok(requested > 0);
    }
    await page.waitForFunction(() => {
      const v = document.querySelector("[data-intro]");
      return v.paused && !v.classList.contains("visible") && Number(getComputedStyle(v).opacity) === 0;
    });
    for (const id of ["family", "intro"]) {
      await page.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: "instant" }), id);
      await page.locator('.chapters [aria-current][href="#' + id + '"]').waitFor();
    }
    // Allow a delayed start or a second attempt on return to become observable.
    await page.waitForTimeout(850);
    const still = await page.locator(".opening-shot img").evaluate(i =>
      i.currentSrc.endsWith("/together.webp?cut=bd9a6289c8a5") && i.complete && i.naturalWidth === 1122 &&
      getComputedStyle(i).opacity === "1" && i.getBoundingClientRect().bottom > 0);
    assert.ok(still && await player.evaluate(v => v.paused && getComputedStyle(v).opacity === "0"));
    if (skip) assert.equal(requested, 0);
    const events = await page.evaluate(() => window.openingTest);
    assert.equal(events.play, skip ? 0 : 1);
    assert.equal(events.ended, skip ? 0 : 1);
    assert.equal((await context.cookies()).length, 0);
    assert.deepEqual(errors, []);
    console.log("TEST", JSON.stringify({ ...result, ...events, requested, still }));
  } finally {
    await context.close();
  }
}

for (const engine of ["chromium", "webkit"]) {
  const browser = await pw[engine].launch(engine === "webkit" ? {env:{...process.env,LIBGL_ALWAYS_SOFTWARE:"true", __EGL_VENDOR_LIBRARY_FILENAMES:"/usr/share/glvnd/egl_vendor.d/50_mesa.json", LP_NUM_THREADS:"3"}} : {});
  try {
    const chrome = engine === "chromium";
    const phone = pw.devices[chrome ? "Pixel 7" : "iPhone 13"];
    const viewport = chrome ? { width: 1280, height: 800 } : { width: 1440, height: 900 };
    await visit(browser, engine, "desktop", { viewport });
    await visit(browser, engine, "phone", phone);
    const small = { ...phone, viewport: { width: 320, height: 568 } };
    await visit(browser, engine, "small", small);
    await visit(browser, engine, "small", small, "large");
    for (const mode of ["reduce", "save", "family"]) await visit(browser, engine, "phone", phone, mode);
    if (chrome) await visit(browser, engine, "phone", phone, "slow");
  } finally {
    await browser.close();
  }
}
