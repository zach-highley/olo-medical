// TEST the live film with a network delay confined to this signed-out tab.
// No simulated media events, rewrites of the page, forced play or seeking.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const host = "https://olomedical.com";
const cut = "?cut=cbc7acfd595a";
const movie = "/devices/media/film/coffee-phone.mp4";
const retry = cut + "&retry=1";

async function run(engine, mode) {
  const browser = await pw[engine].launch();
  const device = engine === "webkit" ? "iPhone 13" : "Pixel 7";
  const log = { type: "TEST", engine, version: browser.version(), device, mode };
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  try {
    const page = await browser.newPage({
      ...pw.devices[device], reducedMotion: "reduce", serviceWorkers: "block",
    });
    const issues = [], hits = [];
    let delay = false, start;
    page.setDefaultTimeout(22000);
    page.on("pageerror", e => issues.push(e.name));
    page.on("response", r => { if (r.status() >= 400) issues.push(r.status()); });
    await page.route("**/*", async route => {
      const request = route.request(), url = new URL(request.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      if (request.method() !== "GET" || url.origin !== host ||
          !/^\/(devices(?:$|\/)|edition\/|nav\.js$|favicon\.ico$)/.test(url.pathname)) {
        issues.push("unexpected request");
        return route.abort();
      }
      if (delay && url.pathname === movie) {
        hits.push({ query: url.search, ms: Math.round(performance.now() - start) });
        if (url.search === cut || mode === "direct") {
          await hold;
          // A later load replaces the stalled request.
          return route.abort().catch(() => {});
        }
      }
      return route.continue();
    });
    await page.goto(host + "/devices");
    const play = page.locator("[data-watch][role=button]");
    const direct = page.locator(".cinema .direct");
    await play.waitFor();
    assert.equal(await play.getAttribute("href"), movie + cut);
    start = performance.now();
    delay = true;
    await play.tap();
    const player = page.locator(".cinema video");
    await page.waitForFunction(query =>
      document.querySelector(".cinema video").src.endsWith(query), retry);
    let element;
    if (mode === "retry") {
      await page.waitForFunction(() => document.querySelector(".cinema video").currentTime > .5);
      assert.equal(await direct.isVisible(), false);
      element = await player.elementHandle();
      log.track = await player.evaluate(v => [v.textTracks[0].mode, v.textTracks[0].cues.length]);
      assert.deepEqual(log.track, ["showing", 34]);
    } else {
      await direct.waitFor();
      assert.equal(await direct.getAttribute("href"), movie + cut);
      assert.ok(hits.some(r => r.query === retry));
      log.linkMs = Math.round(performance.now() - start);
      delay = false;
      await direct.tap({ noWaitAfter: true });
      await page.waitForURL(host + movie + cut, { waitUntil: "commit" });
      element = await page.waitForFunction(() => {
        const v = document.querySelector("video");
        if (v?.readyState >= 1 && v.currentSrc === location.href) return v;
      });
    }
    assert.equal(hits[0].query, cut);
    log.retryMs = hits.find(r => r.query === retry).ms;
    assert.ok(hits.every(r => [cut, retry].includes(r.query)));
    assert.equal(await element.evaluate(v => v.controls), true);
    await page.waitForFunction(v => v.ended || v.error, element, { timeout: 95000 });
    log.result = await element.evaluate(v => ({
      file: v.currentSrc.split("/").pop(), ended: v.ended, error: v.error?.code || 0,
      time: v.currentTime, size: [v.videoWidth, v.videoHeight],
      seconds: v.played.length === 1 ? v.played.end(0) - v.played.start(0) : 0,
      frames: v.getVideoPlaybackQuality().totalVideoFrames,
      dropped: v.getVideoPlaybackQuality().droppedVideoFrames,
    }));
    assert.ok(log.result.ended && !log.result.error && log.result.seconds >= 59.9);
    assert.equal(log.result.file, "coffee-phone.mp4" + (mode === "retry" ? retry : cut));
    assert.deepEqual(log.result.size, [1080, 1920]);
    assert.deepEqual(issues, []);
    assert.deepEqual(await page.context().cookies(), []);
    console.log(JSON.stringify(log));
  } catch (error) {
    console.error("TEST paused", engine, mode, log);
    throw error;
  } finally {
    release();
    await browser.close();
  }
}

for (const mode of ["retry", "direct"]) {
  for (const engine of ["chromium", "webkit"]) await run(engine, mode);
}
