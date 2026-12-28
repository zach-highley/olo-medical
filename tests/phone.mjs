// TEST against the signed-out production tour. Requires Chromium with WebGL.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium, devices } = require(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    ...devices["Pixel 7"], reducedMotion: "no-preference", serviceWorkers: "block",
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false, latency: 80, downloadThroughput: 1_000_000,
    uploadThroughput: 250_000, connectionType: "cellular4g",
  });
  const requests = [];
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.status() >= 400) errors.push(response.status());
  });
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.protocol === "blob:" || url.protocol === "data:") return;
    if (request.method() !== "GET" || url.origin !== origin) errors.push("unexpected request");
    requests.push(url.pathname);
  });

  await page.addInitScript(() => {
    const seen = {};
    window.testFirstAppearance = seen;
    function measure(now) {
      const band = document.getElementById("band");
      const model = band?.querySelector("model-viewer");
      const poster = model?.querySelector("img");
      const photo = band?.querySelector(".at-home img");
      if (poster?.complete && poster.naturalWidth && poster.getClientRects().length) {
        seen.posterReadyMs ??= Math.round(now);
      }
      if (document.documentElement?.classList.contains("enhanced")) {
        seen.controlsReadyMs ??= Math.round(now);
      }
      if (model?.loaded && model.modelIsVisible) seen.modelReadyMs ??= Math.round(now);
      if (band?.classList.contains("revealed") && photo?.complete && photo.naturalWidth &&
          getComputedStyle(photo.parentElement).opacity === "1" &&
          getComputedStyle(band.querySelector(".detail")).opacity === "1") {
        seen.photoReadyMs ??= Math.round(now);
      }
      if (now < 40_000 && (!seen.modelReadyMs || !seen.photoReadyMs)) requestAnimationFrame(measure);
    }
    requestAnimationFrame(measure);
  });

  await page.goto(origin + "/devices", { waitUntil: "commit" });
  await page.waitForFunction(() => window.testFirstAppearance.controlsReadyMs);
  const button = page.locator("#band .jump");
  await button.tap();
  await page.waitForFunction(() => window.testFirstAppearance.photoReadyMs);
  assert.equal(await page.locator("#band .detail").getAttribute("aria-hidden"), "false");
  await button.tap();
  await page.waitForFunction(() => {
    const band = document.getElementById("band");
    return window.testFirstAppearance.modelReadyMs && !band.querySelector("model-viewer").inert &&
      getComputedStyle(band.querySelector(".stage")).opacity === "1" &&
      Number(band.style.getPropertyValue("--progress")) < .004;
  });
  await page.waitForTimeout(350);
  const renderer = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unreported";
  });
  const samples = await page.evaluate(() => ({
    ...window.testFirstAppearance,
    resourceBytes: performance.getEntriesByType("resource").reduce((n, row) => n + row.transferSize, 0),
  }));
  const turnSheets = requests.filter(p => p.includes("-turn-"));
  console.log("TEST", JSON.stringify({
    engine: chromium.name(), version: browser.version(), viewport: page.viewportSize(),
    renderer, samples, turnSheets,
  }));
  assert.deepEqual(errors, []);
  assert.deepEqual(turnSheets, []);
  assert.ok(!requests.some(p => /\.(mp3|mp4)$/.test(p)));
} finally {
  await browser.close();
}
