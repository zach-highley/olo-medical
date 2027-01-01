// Signed-out TEST on olomedical.com. Save paired frames only to a new, user-specified directory.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const tests = {
  "chromium-pixel": pw.devices["Pixel 7"],
  "webkit-phone": pw.devices["iPhone 13"],
  "chromium-narrow": { ...pw.devices["iPhone SE"], viewport: { width: 320, height: 568 } },
  "chromium-laptop": { viewport: { width: 1280, height: 800 } },
  "webkit-desktop": { viewport: { width: 1440, height: 900 } },
};
// Seven touch markers, setup and call confirmations, device concepts,
// the private reason, Mia's manual call and the two clocks.
const frames = [207, 282, 313, 342, 435, 490, 549, 574, 603, 648, 947, 1179, 1218, 1236, 1469];
const quiet = new Set([490, 574, 603, 648, 947]);

async function record(browser, key, folder) {
  const [engine, profile] = key.split("-");
  const touch = tests[key].hasTouch;
  const context = await browser.newContext({
    ...tests[key], serviceWorkers: "block", reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const file = join(folder, key);
  const issues = [];
  page.setDefaultTimeout(20000);
  page.on("crash", () => console.error("TEST page crashed", key));
  page.on("pageerror", () => issues.push("page error"));
  page.on("response", r => { if (r.status() >= 400) issues.push(r.status()); });
  await context.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    if (["data:", "blob:"].includes(url.protocol)) return route.continue();
    if (url.origin === origin && request.method() === "GET" &&
      /^\/(devices(?:$|\/)|edition\/|nav\.js$)/.test(url.pathname)) return route.continue();
    issues.push("unexpected request");
    return route.abort();
  });

  await page.goto(origin + "/devices");
  const open = page.locator("[data-watch][role=button]");
  const cc = page.locator(".cinema [data-cc]");
  const player = page.locator(".cinema video");
  const press = control => touch ? control.tap() : control.press("Enter");
  await press(open);
  await page.waitForFunction(() => document.querySelector(".cinema video").currentTime > .16);
  const state = await player.evaluate(v => {
    v.pause();
    const box = v.getBoundingClientRect();
    return { width: box.width, height: box.height, media: new URL(v.currentSrc).pathname.split("/").pop(), cut: new URL(v.currentSrc).search, time: v.duration };
  });
  assert.equal(state.time, 60);
  assert.equal(state.cut, "?cut=bd9a6289c8a5");
  assert.equal(state.media, touch ? "coffee-phone.mp4" : "coffee.mp4");
  const result = { engine, profile, version: browser.version(), frames: [], state };
  const capture = async (n, active) => {
    assert.equal(await cc.getAttribute("aria-pressed"), String(active));
    assert.equal(await player.evaluate(v => v.textTracks[0].mode), active ? "showing" : "disabled");
    await page.waitForTimeout(170);
    // Capture the visible video rectangle without scrolling the paused media into view.
    const clip = await player.boundingBox();
    const viewport = page.viewportSize();
    assert.ok(clip.x >= -.5 && clip.y >= -.5 && clip.x + clip.width <= viewport.width + .5 &&
      clip.y + clip.height <= viewport.height + .5);
    await page.screenshot({ clip, path: file + "-" + n + "-" + Number(active) + ".png", scale: "css" });
  };
  // The native progress bar can keep filling while the film is paused.
  // Wait for a full file or a quiet second after the seek. Keep all the
  // controls in the picture and compare the same pixels in both shots.
  const waitForBuffer = async v => {
    const start = performance.now();
    let previous = "", changed = start;
    while (performance.now() - start < 25000) {
      const ranges = v.buffered;
      const key = Array.from({ length: ranges.length }, (_, i) =>
        [ranges.start(i), ranges.end(i)].join("-")).join(",");
      const now = performance.now();
      if (key !== previous) {
        previous = key;
        changed = now;
      }
      if (ranges.length === 1 && ranges.start(0) < .02 && ranges.end(0) >= v.duration - .02) return;
      if (now - changed >= 1000) return;
      await new Promise(resolve => setTimeout(resolve, 125));
    }
    throw new Error("The player kept buffering during the paired check");
  };
  for (const n of frames) {
    const time = (n + .18) / 25;
    await player.evaluate((v, t) => { v.currentTime = t; }, time);
    await page.waitForFunction(t => {
      const v = document.querySelector(".cinema video");
      return v.paused && !v.seeking && v.readyState >= 2 && Math.abs(v.currentTime - t) < .041;
    }, time);
    await player.evaluate(waitForBuffer);
    assert.ok(await player.evaluate((v, t) =>
      v.paused && !v.seeking && Math.abs(v.currentTime - t) < .041, time));
    const info = await player.evaluate(v => ({
      t: v.currentTime, n: v.textTracks[0].activeCues.length,
    }));
    assert.equal(info.n, quiet.has(n) ? 0 : 1);
    await capture(n, true);
    await press(cc);
    await capture(n, false);
    await press(cc);
    result.frames.push({ frame: n, ...info });
  }
  await press(page.locator("[data-close-film]"));
  await page.waitForFunction(() => !document.querySelector(".cinema").open);
  assert.deepEqual(await context.cookies(), []);
  assert.deepEqual(issues, []);
  await context.close();
  await writeFile(file + ".json", JSON.stringify(result, null, 2) + "\n", { flag: "wx" });
  console.log("TEST", key, result.frames.length, "pairs");
}

const folder = process.argv[2];
assert.ok(folder, "Supply a new output directory");
await mkdir(folder, { mode: 0o700 });
for (const key of Object.keys(tests)) {
  const browser = await pw[key.split("-")[0]].launch();
  try {
    await record(browser, key, folder);
  } finally {
    await browser.close();
  }
}
