// TEST the live page, signed out. No responses are replaced. The initial
// scroll timing measures a computed transform, not physical screen latency.
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const host = "https://olomedical.com";
const ids = ["band", "scale", "pillbox", "mirror"];

function observe(ids) {
  const at = () => Math.round(performance.now());
  const shift = () => new DOMMatrixReadOnly(getComputedStyle(
    document.querySelector(".opening-shot img")).transform).m42;
  const result = window.scrollTest = { initial: shift(), films: {} };
  window.addEventListener("scroll", () => {
    if (scrollY <= 0) return;
    result.scroll = at();
    const inspect = () => {
      const next = shift();
      if (next > result.initial) {
        result.shifted = at();
        result.offset = next;
      } else if (at() - result.scroll < 3000) requestAnimationFrame(inspect);
    };
    requestAnimationFrame(inspect);
  }, { once: true, passive: true });
  for (const id of ids) {
    const video = document.querySelector("#" + id + " video");
    const film = result.films[id] = { plays: [] };
    video.addEventListener("play", () => {
      const step = { play: at(), from: video.currentTime };
      film.plays.push(step);
      video.requestVideoFrameCallback(() => { step.frame = at(); });
      const visible = () => {
        if (video.paused || video.error) return;
        if (getComputedStyle(video).opacity >= .5 && video.currentTime > step.from) {
          step.visible = at();
        } else requestAnimationFrame(visible);
      };
      requestAnimationFrame(visible);
    });
  }
}

// Only the first desktop scroll uses the mouse wheel. Use steady steps for the
// journey through all four examples, without tapping a shortcut or a player.
async function move(id) {
  const clip = document.querySelector("#" + id + " .window");
  const top = document.querySelector("header").offsetHeight;
  const center = (top + innerHeight) / 2;
  for (let i = 0; i < 360; i++) {
    const box = clip.getBoundingClientRect();
    const d = box.top + box.height / 2 - center;
    if (Math.abs(d) <= 2) return;
    scrollBy({ top: Math.sign(d) * Math.min(36, Math.abs(d)), behavior: "instant" });
    await new Promise(resolve => requestAnimationFrame(resolve));
  }
  throw new Error("Scroll did not reach " + id);
}

async function trial(engine, device) {
  const browser = await pw[engine].launch();
  const profile = device || "desktop";
  const opts = device ? pw.devices[device] : { viewport: { width: 1280, height: 800 } };
  const context = await browser.newContext({ ...opts, reducedMotion: "no-preference", serviceWorkers: "block" });
  const page = await context.newPage();
  const errors = [];
  let script;
  try {
    page.setDefaultTimeout(16000);
    await context.route("**/*", r => {
      const req = r.request(), url = new URL(req.url());
      if (["data:", "blob:"].includes(url.protocol)) return r.continue();
      if (url.origin === host && req.method() === "GET" &&
          /^\/(devices(?:$|\/)|edition\/|nav\.js$|favicon\.ico$)/.test(url.pathname)) return r.continue();
      errors.push("unexpected request");
      return r.abort();
    });
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", r => {
      if (r.url() === host + "/devices/site.js") script = r.body();
      if (r.status() >= 400) errors.push(r.status());
    });
    await page.goto(host + "/devices");
    await page.locator("[data-watch][role=button]").waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const scriptSHA256 = createHash("sha256").update(await script).digest("hex");
    await page.evaluate(observe, ids);
    if (device) await page.evaluate(() => scrollBy({ top: 96, behavior: "instant" }));
    else {
      await page.mouse.move(640, 470);
      await page.mouse.wheel(0, 96);
    }
    await page.waitForFunction(() => window.scrollTest.shifted);
    const initial = await page.evaluate(() => {
      const t = window.scrollTest;
      return { scrollToTransformMs: t.shifted - t.scroll, shiftPx: t.offset };
    });
    assert.ok(initial.shiftPx > 0 && initial.scrollToTransformMs >= 0);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => scrollY === 0 &&
      document.querySelector("#intro").style.getPropertyValue("--slide") === "0px");
    const checks = [];
    for (const id of [...ids, "pillbox", "scale", "band"]) {
      const back = checks.length >= 4;
      await page.evaluate(move, id);
      await page.waitForFunction(({id, back}) => {
        const moments = window.scrollTest.films[id].plays;
        const video = document.querySelector("#" + id + " video");
        const step = moments.at(-1);
        return moments.length >= (back ? 2 : 1) && step.visible && step.frame &&
          video.currentTime - step.from > .65 && !video.paused;
      }, { id, back });
      const record = await page.evaluate(id => {
        const entry = window.scrollTest.films[id].plays.at(-1);
        const active = [...document.querySelectorAll("video")].filter(v => !v.paused);
        return { id, current: document.querySelector(".chapters [aria-current]")?.hash,
          only: active.length === 1 && active[0].closest("section").id === id,
          playToFrameMs: entry.frame - entry.play,
          playToMotionMs: entry.visible - entry.play, from: entry.from };
      }, id);
      assert.equal(record.current, "#" + id);
      assert.ok(record.only && record.playToFrameMs >= 0 && record.playToMotionMs >= 0);
      if (back) assert.ok(record.from > .6);
      checks.push(record);
    }
    const band = page.locator("#band .toggle");
    if (device) await band.tap();
    else await band.click();
    const stopped = await page.locator("#band video").evaluate(v => v.paused ? v.currentTime : 0);
    assert.ok(stopped > 0 && stopped < 7);
    await page.evaluate(move, "scale");
    await page.waitForFunction(() => {
      const scale = document.querySelector("#scale video");
      const plays = window.scrollTest.films.scale.plays;
      const last = plays.at(-1);
      return plays.length >= 3 && last.visible && last.frame && !scale.paused &&
        scale.currentTime > last.from + .3;
    });
    // A finished clip stays at its end on the next visit, until Replay.
    await page.waitForFunction(() => document.querySelector("#scale video").ended);
    const scale = page.locator("#scale video");
    const scaleTime = await scale.evaluate(v => v.currentTime);
    assert.ok(Math.abs(scaleTime - 7) < .05);
    await page.evaluate(move, "band");
    await page.waitForTimeout(520);
    assert.ok(await page.locator("#band video").evaluate((v, t) =>
      v.paused && Math.abs(t - v.currentTime) < .08, stopped));
    await page.evaluate(move, "scale");
    await page.waitForTimeout(520);
    assert.ok(await scale.evaluate(v => v.paused && v.ended &&
      v.closest("section").querySelector(".toggle").getAttribute("aria-label").startsWith("Replay")));
    const replay = page.locator("#scale .toggle");
    if (device) await replay.tap();
    else await replay.click();
    await page.waitForFunction(() => {
      const v = document.querySelector("#scale video");
      return !v.paused && v.currentTime > .2 && v.currentTime < 3;
    });
    assert.deepEqual(errors, []);
    assert.equal((await context.cookies()).length, 0);
    console.log("TEST", JSON.stringify({ engine, profile, version: browser.version(), scriptSHA256,
      ...initial, returnedToTop: true, checks, stayedPaused: true, scaleTime, replayed: true }));
  } finally {
    await browser.close();
  }
}

for (const engine of ["webkit", "chromium"]) {
  await trial(engine);
  await trial(engine, engine === "webkit" ? "iPhone 13" : "Pixel 7");
}
