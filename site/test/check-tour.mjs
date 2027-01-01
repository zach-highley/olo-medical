// Signed-out TEST on the public page. Use the Playwright installation resolved from site/.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { devices, captions } from "../tour.mjs";
const web = createRequire(import.meta.url);
const { chromium, webkit, devices: profiles } = web(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const cueCount = readFileSync(new URL("../public" + captions, import.meta.url), "utf8").split(" --> ").length - 1;
const files = ["/nav.js", "/edition/site.css", "/edition/scale-example.mp3", ...devices.map(d => d.home)];

async function film(page, interact) {
  const story = page.locator(".cinema video");
  assert.equal(await story.evaluate(v => v.paused && !v.autoplay), true);
  await page.evaluate(() => {
    document.querySelector("[data-watch]").addEventListener("click", () => {
      const caption = document.querySelector(".cinema [data-cc]");
      window.firstCC = [document.querySelector(".cinema track").track.mode, caption.getAttribute("aria-pressed")];
    }, { once: true });
  });
  await interact("[data-watch]");
  assert.deepEqual(await page.evaluate(() => window.firstCC), ["showing", "true"]);
  await page.waitForFunction(() => {
    const v = document.querySelector(".cinema video");
    return v.closest("dialog").open && v.currentTime > .2 && !v.paused;
  });
  const cc = page.locator("[data-cc]");
  await cc.waitFor();
  assert.equal(await cc.getAttribute("aria-pressed"), "true");
  await page.waitForFunction(() => document.querySelector("track").readyState === 2 &&
    document.querySelector("track").track.mode === "showing");
  const result = await story.evaluate(v => {
    const track = v.textTracks[0];
    return [v.videoWidth, v.videoHeight, Math.round(v.duration), track.kind, track.language, track.cues.length];
  });
  const tall = await page.evaluate(() => matchMedia("(orientation: portrait)").matches);
  assert.deepEqual(result, [...(tall ? [1080, 1920] : [1920, 1080]), 60, "captions", "en", cueCount]);
  if (tall) {
    const initial = page.viewportSize();
    const elapsed = await story.evaluate(v => v.currentTime);
    await page.setViewportSize({ width: 568, height: 320 });
    await page.waitForFunction(t => document.querySelector(".cinema video").currentTime > t + .4, elapsed);
    const layout = await story.evaluate(v => {
      const dialog = v.closest("dialog");
      return {
        sameCut: new URL(v.currentSrc).pathname.endsWith("/coffee-phone.mp4"),
        fits: dialog.scrollHeight <= dialog.clientHeight + 1 && v.getBoundingClientRect().bottom <= innerHeight + 1,
        buttons: [...dialog.querySelectorAll("button")].every(button => button.getBoundingClientRect().width >= 44),
      };
    });
    assert.deepEqual(layout, { sameCut: true, fits: true, buttons: true });
    await page.setViewportSize(initial);
    await page.waitForFunction(() => new URL(document.querySelector("[data-watch]").href).pathname.endsWith("/coffee-phone.mp4"));
  }
  await interact("[data-cc]");
  await page.waitForFunction(() => document.querySelector("track").track.mode === "disabled");
  await interact("[data-cc]");
  await page.evaluate(() => {
    document.querySelector("[data-read]").addEventListener("click", () => {
      window.pausedOnRead = document.querySelector(".cinema video").paused;
    }, { once: true });
  });
  await interact(".cinema [data-read]");
  assert.ok(await page.evaluate(() => window.pausedOnRead));
  await page.waitForFunction(() => !document.querySelector("dialog").open &&
    document.querySelector(".cinema video").paused && document.querySelector("#transcript").open);
  assert.match(await page.locator("#transcript").innerText(), /Coffee at eight/);
}

async function compare(page, interact) {
  for (const side of ["before", "after"]) {
    await interact("[data-compare=" + side + "]");
    assert.equal(await page.locator("[data-version=" + side + "]").isVisible(), true);
    assert.equal(await page.locator("[data-version]:visible").count(), 1);
  }
  await interact('.chapters [href="#family"]');
  const clip = page.locator(".app-recording video");
  assert.equal(await clip.evaluate(v => v.paused && !v.autoplay), true);
  const control = page.locator("[data-request]");
  assert.equal(await control.getAttribute("aria-label"), "Play app recording");
  assert.ok((await control.boundingBox()).height >= 48);
  await interact("[data-request]");
  await page.waitForFunction(() => document.querySelector(".app-recording video").currentTime > 2.5);
  assert.deepEqual(await clip.evaluate(v => [v.videoWidth, v.videoHeight]), [804, 1748]);
  assert.equal(await control.getAttribute("aria-label"), "Pause app recording");
  await interact("[data-request]");
  // The media property changes before Chromium dispatches its pause event.
  await page.waitForFunction(() => document.querySelector(".app-recording video").paused &&
    document.querySelector("[data-request]").textContent.trim() === "Play", undefined, { timeout: 1000 });
  assert.equal(await control.getAttribute("aria-label"), "Play app recording");
  assert.ok(await clip.evaluate(v => Math.abs(v.duration - 17) < .05));
  assert.ok(await control.evaluate(b => {
    const button = b.getBoundingClientRect();
    const screen = b.parentElement.querySelector("video").getBoundingClientRect();
    return button.top >= screen.bottom || button.left >= screen.right;
  }));
  assert.equal(await page.locator("#family .connect").getAttribute("href"), "https://app.olomedical.com/family/");
  for (const [i, words] of [[1, /Accept alerts/], [2, /Messages/]]) {
    const item = "#family details:nth-of-type(" + i + ")";
    assert.equal(await page.locator(item).evaluate(d => d.open), false);
    await interact(item + " summary");
    assert.equal(await page.locator(item).evaluate(d => d.open), true);
    assert.match(await page.locator(item).innerText(), words);
    await interact(item + " summary");
    assert.equal(await page.locator(item).evaluate(d => d.open), false);
  }
  assert.match(await page.locator("#family").innerText(), /His readings stay private/);
}

async function routines(page, interact) {
  for (const { id } of devices) {
    const selector = "#" + id;
    await interact('.chapters [href="' + selector + '"]');
    await page.locator(selector + " .clip").evaluate(e => e.scrollIntoView({ block: "center" }));
    const v = await page.locator(selector + " video").elementHandle();
    await page.waitForFunction(m => m.classList.contains("show") && m.currentTime > .2 && !m.paused, v);
    assert.equal(await v.evaluate(m => m.revealedOnStart), true, id + " visible on playback");
    assert.deepEqual(await v.evaluate(m => [m.videoWidth, m.videoHeight, m.muted, m.loop]), [1080, 960, true, false]);
    await interact(selector + " .toggle");
    await page.waitForFunction(m => m.paused && !m.ended, v);
    const t = await v.evaluate(m => m.currentTime);
    await interact(selector + " .toggle");
    await page.waitForFunction(([m, t]) => !m.paused && m.currentTime > t + .18, [v, t]);
    assert.equal(await page.locator(".routine video").evaluateAll(all => all.filter(m => !m.paused).length), 1);
  }
}

// WebKit can scroll a newly focused link below the sticky header on the
// next frame. Separate that movement from a jump caused by replacing Play.
async function settledScroll(page) {
  return page.evaluate(async () => {
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    await frame();
    await frame();
    return window.scrollY;
  });
}

// Simulate a failed clip in this tab only. A keyboard user should still be
// able to press Enter on the direct link unless they already moved on.
async function filmLinks(page) {
  for (const [index, { id, routine }] of devices.entries()) {
    const section = page.locator("#" + id);
    const control = section.locator(".toggle");
    const details = section.locator(".details-link");
    const moved = index % 2 !== 0;
    await control.focus();
    if (moved) await details.focus();
    const before = await settledScroll(page);
    const focused = moved ? details : control;
    assert.ok(await focused.evaluate(el => el === document.activeElement), id + " focused before error");
    await section.locator("video").dispatchEvent("error");
    const direct = section.locator(".toggle.fallback");
    assert.equal(await direct.getAttribute("href"), routine);
    assert.equal(await direct.getAttribute("role"), null);
    const expected = moved ? details : direct;
    assert.ok(await expected.evaluate(el => el === document.activeElement), id + " retained focus");
    assert.equal(await settledScroll(page), before, id + " retained scroll position");
  }
}

async function run(engine, profile) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ ...profile, reducedMotion: "no-preference", serviceWorkers: "block" });
    const errors = [], requests = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    page.setDefaultTimeout(20_000);
    await page.route("**/*", route => {
      const r = route.request(), url = new URL(r.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      const allowed = url.origin === origin && (/^\/devices(\/|$)/.test(url.pathname) ||
        files.includes(url.pathname)) && r.method() === "GET";
      if (allowed) {
        requests.push(url.pathname);
        return route.continue();
      }
      errors.push("Unexpected request outside the public tour");
      return route.abort();
    });
    await page.goto(origin + "/devices");
    await page.waitForSelector("[data-compare=after]", {state: "attached"});
    await page.locator(".routine video").evaluateAll(list => {
      for (const video of list) {
        video.addEventListener("playing", () => {
          video.revealedOnStart = video.classList.contains("show") &&
            video.parentElement.querySelector("img").getAttribute("aria-hidden") === "true";
        }, { once: true });
      }
    });
    assert.equal(requests.some(p => p.endsWith(".mp4") && !p.endsWith("/check-on-dad.mp4")), false,
      "only the brief muted introduction may play without a gesture");
    const interact = async selector => {
      const node = page.locator(selector);
      if (profile.hasTouch) await node.tap();
      else {
        await node.focus();
        await page.keyboard.press("Enter");
      }
    };
    await film(page, interact);
    await compare(page, interact);
    await routines(page, interact);
    await filmLinks(page);
    assert.equal(requests.some(p => /\.glb$|model-viewer|-turn-/.test(p)), false);
    assert.deepEqual(await page.context().cookies(), []);
    assert.deepEqual(errors, []);
    console.log("TEST", engine.name(), browser.version(), page.viewportSize(),
      "caption track, transcript, before/after, family choices and four play/pause controls passed");
  } finally {
    await browser.close();
  }
}

if (import.meta.main) {
  await run(webkit, profiles["iPhone 13"]);
  await run(chromium, { viewport: { width: 1440, height: 900 } });
}
