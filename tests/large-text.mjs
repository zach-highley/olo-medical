// TEST signed-out public pages with a text-only browser override.
// Both engines run on a computer. This does not exercise iOS Dynamic Type.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const track = new URL("../site/public/devices/media/film/coffee.vtt", import.meta.url);
const cueCount = readFileSync(track, "utf8").split(" --> ").length - 1;
assert.ok(cueCount > 0);
const { chromium, webkit, devices } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");

async function check(browser, engine, host, path) {
  const page = await browser.newPage({
    ...devices[engine === chromium ? "Pixel 7" : "iPhone 13"],
    viewport: { width: 320, height: 568 },
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
  await page.route("**/*", route => {
    const req = route.request(), url = new URL(req.url());
    if (["data:", "blob:"].includes(url.protocol)) return route.continue();
    if (req.method() === "GET" && url.origin === host && !url.pathname.startsWith("/founders")) {
      return route.continue();
    }
    errors.push("Unexpected request");
    return route.abort();
  });
  try {
    await page.goto(host + path);
    const start = page.locator("[data-watch][role=button]");
    await start.waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const scale of [100, 150, 200]) {
      await page.evaluate(s => document.documentElement.style.setProperty("font-size", s + "%", "important"), scale);
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.equal(overflow, 0, path + " at " + scale + "%");
    }
    if (path === "/devices") {
      const chapters = page.locator(".chapters a");
      assert.equal(await chapters.count(), 6);
      for (const link of await chapters.all()) {
        const id = await link.getAttribute("href");
        await link.tap();
        await page.waitForFunction(id => {
          const h = document.querySelector("header").offsetHeight;
          return Math.abs(document.querySelector(id).getBoundingClientRect().top - h) < 2;
        }, id);
      }
      const mirror = page.locator("#mirror .toggle");
      await mirror.scrollIntoViewIfNeeded();
      const rect = await mirror.boundingBox();
      assert.ok(rect.x >= 0 && rect.x + rect.width <= 320);
    }
    const dialog = page.locator(".cinema");
    async function playing() {
      await page.waitForFunction(() => {
        const v = document.querySelector(".cinema[open] video");
        return v && !v.paused && v.currentTime > .4;
      });
      const fits = await dialog.evaluate(d => {
        const video = d.querySelector("video").getBoundingClientRect();
        const controls = Array.from(d.querySelectorAll(".cinema-bar > *"));
        return d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth + 1 &&
          video.bottom <= innerHeight + 1 && controls.every(el => {
            const b = el.getBoundingClientRect();
            return b.width >= 44 && b.height >= 44 && b.left >= 0 && b.right <= innerWidth;
          });
      });
      assert.ok(fits, "Full video and all controls must fit");
    }
    async function captions() {
      await page.waitForFunction(expected => {
        const track = document.querySelector(".cinema video").textTracks[0];
        return track.mode === "showing" && track.cues?.length === expected;
      }, cueCount);
    }
    const cc = dialog.locator("[data-cc]");
    await start.tap();
    await playing();
    await captions();
    assert.equal(await cc.getAttribute("aria-pressed"), "true");
    await cc.tap();
    await page.waitForFunction(() => document.querySelector(".cinema video").textTracks[0].mode === "disabled");
    await dialog.locator("[data-close-film]").tap();
    await start.tap();
    await playing();
    assert.equal(await cc.getAttribute("aria-pressed"), "false");
    const state = await dialog.locator("video").evaluate(v => ({
      time: v.currentTime, mode: v.textTracks[0].mode, cues: v.textTracks[0].cues?.length ?? null,
    }));
    console.log("TEST reopened", state);
    assert.equal(state.mode, "disabled");
    await cc.tap();
    await captions();
    await dialog.locator("[data-read]").tap();
    await page.locator("#transcript[open]").waitFor();
    assert.deepEqual(errors, []);
    assert.deepEqual(await page.context().cookies(), []);
    console.log("TEST PASS", engine.name(), browser.version(), host + path, "320 × 568 at 200%");
  } finally {
    await page.context().close();
  }
}

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    await check(browser, engine, "https://olomedical.com", "/devices");
    await check(browser, engine, "https://www.olomedical.com", "/#example");
  } finally {
    await browser.close();
  }
}
