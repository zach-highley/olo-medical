// TEST cold signed-out visits. Only the browser is throttled.
// Check the public site, the two consent steps and actual media.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium, webkit, devices } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const captions = new URL("../site/public/devices/media/film/coffee.vtt", import.meta.url);
const cues = readFileSync(captions, "utf8").split(" --> ").length - 1;
const hosts = ["https://olomedical.com", "https://www.olomedical.com"];
const cases = [
  [chromium, "Pixel 7", hosts[0], 8],
  [webkit, "iPhone 13", hosts[1], 0],
  [chromium, "Pixel 7", hosts[0], 2],
];
async function visit([engine, profile, origin, mbps]) {
  const browser = await engine.launch();
  const latency = mbps === 2 ? 110 : 80;
  const report = { engine: engine.name(), version: browser.version(), profile, origin,
    network: mbps ? { mbps, addedLatencyMs: latency } : "ordinary" };
  try {
    const page = await browser.newPage({
      ...devices[profile], reducedMotion: "no-preference", serviceWorkers: "block",
    });
    const paths = [], errors = [];
    await page.route("**/*", route => {
      const req = route.request(), u = new URL(req.url());
      if (["data:", "blob:"].includes(u.protocol)) return route.continue();
      if (req.method() === "GET" && u.origin === origin &&
          /^\/(devices(\/|$)|edition\/|nav\.js$)/.test(u.pathname)) {
        paths.push(u.pathname);
        return route.continue();
      }
      errors.push("Unexpected request outside public tour");
      return route.abort();
    });
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    page.on("pageerror", error => errors.push(error.message));
    if (mbps) {
      const session = await page.context().newCDPSession(page);
      await session.send("Network.enable");
      await session.send("Network.emulateNetworkConditions", {
        offline: false, latency, downloadThroughput: mbps * 125000,
        uploadThroughput: 250000, connectionType: "cellular4g",
      });
    }
    await page.addInitScript(() => {
      const trace = window.oloTest = { waitsAfterStart: 0 };
      const stamp = key => { trace[key] ??= Math.round(performance.now()); };
      const observe = () => {
        const photos = [...document.querySelectorAll(".opening-shot img")];
        if (photos.length === 1 && photos.every(i => i.complete && i.naturalWidth)) stamp("openingFrame");
        if (document.querySelector("[data-watch][role=button]")) stamp("controls");
        if (!trace.openingFrame || !trace.controls) requestAnimationFrame(observe);
      };
      requestAnimationFrame(observe);
      document.addEventListener("click", event => {
        if (event.target.closest("[data-watch]")) {
          stamp("storyTap");
          const preview = document.querySelector("[data-intro]");
          trace.loadingAtTap = preview.networkState === preview.NETWORK_LOADING;
        }
        if (event.target.closest('.chapters a[href="#scale"]')) stamp("scaleTap");
      }, true);
      document.addEventListener("waiting", event => {
        const v = event.target;
        if (v.closest?.("dialog") && v.currentTime > .15) trace.waitsAfterStart++;
      }, true);
      document.addEventListener("play", event => {
        const video = event.target;
        if (!(video instanceof HTMLVideoElement)) return;
        const which = video.closest("dialog") ? "story" : video.closest("section").id;
        video.requestVideoFrameCallback(() => stamp(which + "Frame"));
      }, true);
    });
    await page.goto(origin + "/devices", { waitUntil: "commit" });
    await page.waitForFunction(() => window.oloTest.controls && window.oloTest.openingFrame);
    assert.ok(!paths.some(p => /\.(mp3|mp4|glb)$|model-viewer/.test(p) && !p.endsWith("/check-on-dad.mp4")), "Media on initial view");
    await page.locator("[data-watch]").tap();
    await page.waitForFunction(() => document.querySelector("dialog video").currentTime >= .25);
    const cc = page.locator("[data-cc]");
    if (await cc.getAttribute("aria-pressed") === "false") await cc.tap();
    await page.waitForFunction(() => document.querySelector("track").track.activeCues?.length);
    await page.waitForFunction(seconds => window.oloTest.storyFrame &&
      document.querySelector("dialog video").currentTime > seconds, mbps === 2 ? 9 : 2);
    const released = await page.locator("[data-intro]").evaluate(v => !v.hasAttribute("src"));
    if (await page.evaluate(() => window.oloTest.loadingAtTap)) {
      assert.ok(released, "A paused preview must not compete with the selected film");
    }
    const actual = await page.locator("dialog video").evaluate(v => [v.videoWidth, v.videoHeight, v.duration, v.textTracks[0].cues.length]);
    assert.deepEqual(actual, [1080, 1920, 60, cues]);
    await page.locator("dialog [autofocus]").tap();
    await page.waitForFunction(() => document.querySelector("dialog video").paused);
    await page.locator('.chapters [href="#family"]').tap();
    const family = page.locator("#family");
    assert.match(await family.innerText(), /His readings stay private/);
    assert.equal(await family.locator(".connect").getAttribute("href"), "https://app.olomedical.com/family/");
    const guide = family.locator("details").first();
    assert.equal(await guide.evaluate(el => el.open), false);
    await guide.locator("summary").tap();
    const steps = await guide.innerText();
    assert.doesNotMatch(steps, /Family and visits/);
    for (const step of ["Olo Family on the web", "Share my alerts", "Allow family alerts", "Accept alerts",
      "Either can stop", "My record", "Save check-in"]) {
      assert.ok(steps.includes(step), step);
    }
    assert.ok(steps.indexOf("Allow family alerts") < steps.indexOf("Accept alerts"));
    assert.ok(!paths.some(p => p.endsWith("/family-setup.mp4")), "no automatic setup recording");
    await page.locator('.chapters [href="#scale"]').tap();
    await page.waitForFunction(() => document.querySelector("#scale video").ended, null, { timeout: 25000 });
    const trace = await page.evaluate(() => window.oloTest);
    const [frames, dropped] = await page.locator("#scale video").evaluate(v => {
      const q = v.getVideoPlaybackQuality();
      return [q.totalVideoFrames, q.droppedVideoFrames];
    });
    assert.ok(trace.storyFrame >= trace.storyTap && trace.scaleFrame >= trace.scaleTap && frames > 150);
    assert.ok(!paths.some(p => /\.glb$|model-viewer|-turn-/.test(p)));
    assert.deepEqual(errors, []);
    assert.deepEqual(await page.context().cookies(), []);
    console.log("TEST", JSON.stringify({ ...report, controlsMs: trace.controls, openingFrameMs: trace.openingFrame,
      storyTapToFrameMs: trace.storyFrame - trace.storyTap, waitsAfterStart: trace.waitsAfterStart,
      previewLoadingAtTap: trace.loadingAtTap, previewReleased: released,
      scaleTapToFrameMs: trace.scaleFrame - trace.scaleTap, scaleVideoFrames: frames, scaleDroppedFrames: dropped }));
  } finally {
    await browser.close();
  }
}
for (const run of cases) await visit(run);
