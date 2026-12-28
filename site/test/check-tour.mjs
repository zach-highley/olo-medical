// Signed-out TEST on the public page. Use the Playwright installation resolved from site/.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { devices } from "../tour.mjs";

const web = createRequire(import.meta.url);
const { chromium, webkit, devices: profiles } = web(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";

async function go(page, id, position) {
  await page.evaluate(([id, position]) => {
    const story = document.getElementById(id);
    const first = scrollY + story.getBoundingClientRect().top - document.querySelector("header").offsetHeight;
    const distance = story.offsetHeight - story.querySelector(".pin").offsetHeight;
    scrollTo({ top: first + distance * position, behavior: "instant" });
  }, [id, position]);
  await page.waitForFunction(([id, target]) => {
    const p = document.getElementById(id).style.getPropertyValue("--progress");
    return p && Math.abs(Number(p) - target) < 0.004;
  }, [id, position]);
}

async function checkShortcut(page) {
  const requested = [];
  const record = request => {
    if (request.url().includes("-turn-")) requested.push(request.url());
  };
  page.on("request", record);
  const jump = page.locator("#band .jump");
  await jump.focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => {
    const band = document.getElementById("band");
    const photo = band.querySelector(".at-home img");
    return photo.complete && photo.naturalWidth && getComputedStyle(photo.parentElement).opacity === "1" &&
      Number(band.style.getPropertyValue("--progress")) > .965;
  });
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => {
    const band = document.getElementById("band");
    return getComputedStyle(band.querySelector(".stage")).opacity === "1" &&
      Number(band.style.getPropertyValue("--progress")) < .004;
  });
  page.off("request", record);
  assert.deepEqual(requested, [], "opening the photo directly should skip scroll frames");
}

async function checkStory(page, device) {
  const { id, orbit } = device;
  // The original check skipped lazy viewers on narrow screens by visiting only
  // the films. Require a visible canvas and a changed camera for each device.
  await go(page, id, 0);
  const story = page.locator("#" + id);
  const v = await story.locator("model-viewer").elementHandle();
  await page.waitForFunction((m) => m.loaded && m.modelIsVisible &&
    [...m.shadowRoot.querySelectorAll("canvas")].some(c => c.width && c.height && c.clientWidth) &&
    !m.querySelector('img[slot="poster"]').getClientRects().length, v);
  const start = await v.evaluate(m => m.getCameraOrbit().theta);
  // Even a short first scroll should turn the product by several degrees.
  await go(page, id, 0.034);
  await page.waitForFunction(([m, start]) => Math.abs(m.getCameraOrbit().theta - start) > 0.07, [v, start]);
  // Pausing halfway through either handoff must leave a single clear image.
  await go(page, id, 0.104);
  await page.waitForFunction(id => {
    const chapter = document.getElementById(id);
    const opacity = selector => getComputedStyle(chapter.querySelector(selector)).opacity;
    return opacity(".demo") === "1" && opacity(".stage") === "0";
  }, id);
  await go(page, id, 0.225);
  await page.waitForFunction(([m, start]) => Math.abs(m.getCameraOrbit().theta - start) > 0.25, [v, start]);
  const canvas = await story.locator(".demo canvas").elementHandle();
  await page.waitForFunction(c => {
    const pixels = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    return pixels[3] === 0 && pixels.some((v, i) => i % 4 === 3 && v === 255);
  }, canvas);
  await go(page, id, 0.75);
  await page.waitForFunction(id => {
    const chapter = document.getElementById(id);
    const opacity = selector => getComputedStyle(chapter.querySelector(selector)).opacity;
    return opacity(".at-home") === "1" && opacity(".demo") === "0" && opacity(".stage") === "0";
  }, id);
  await go(page, id, 0.97);
  await page.waitForFunction(id => {
    const chapter = document.getElementById(id);
    return chapter.classList.contains("revealed") && chapter.querySelector(".at-home img").naturalWidth &&
      parseFloat(getComputedStyle(chapter.querySelector(".at-home")).opacity) > .98;
  }, id);
  assert.equal(await story.locator(".detail").innerText(), device.detail);
  await go(page, id, 0);
  await page.waitForFunction(([m, angle]) => !m.inert &&
    Math.abs(m.getCameraOrbit().theta - angle) < 0.02, [v, orbit[0] * Math.PI / 180]);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, id);
}

async function checkFilm(page, selector) {
  const section = page.locator(selector);
  const button = section.locator(".watch");
  await button.focus();
  await page.keyboard.press("Enter");
  const video = await section.locator("dialog[open] video").elementHandle();
  await page.waitForFunction(v => v.currentTime > 0.2 && !v.paused, video);
  await page.keyboard.press("Escape");
  await page.waitForFunction(v => v.paused && !v.closest("dialog").open, video);
  assert.ok(await button.evaluate(b => b === document.activeElement), selector);
}

async function run(engine, options) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ ...options, reducedMotion: "no-preference", serviceWorkers: "block" });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(20_000);
    await page.route("**/*", route => {
      const request = route.request();
      const url = new URL(request.url());
      const files = ["/nav.js", "/edition/site.css", "/edition/scale-example.mp3", ...devices.map(d => d.home)];
      const allowed = url.origin === origin && (/^\/devices(\/|$)/.test(url.pathname) ||
        files.includes(url.pathname)) && request.method() === "GET";
      if (allowed || ["data:", "blob:"].includes(url.protocol)) return route.continue();
      errors.push("Unexpected request outside the public tour");
      return route.abort();
    });
    await page.goto(origin + "/devices");
    await checkShortcut(page);
    for (const device of devices) {
      await checkStory(page, device);
      await checkFilm(page, "#" + device.id);
    }
    await page.locator(".family").scrollIntoViewIfNeeded();
    await checkFilm(page, ".family");
    assert.deepEqual(errors, []);
    console.log("TEST", engine.name(), page.viewportSize(), "4 turns, at-home scenes, reversals and 5 film controls passed");
  } finally {
    await browser.close();
  }
}

if (import.meta.main) {
  await run(webkit, profiles["iPhone 13"]);
  await run(chromium, { viewport: { width: 1440, height: 900 } });
}
