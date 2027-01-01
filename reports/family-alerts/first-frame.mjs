// TEST the public page, signed out. Watch actual frame timestamps after a pause.
// Play events alone can report the old position even when a decoder starts over.
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const host = "https://olomedical.com";
const ids = ["band", "scale", "pillbox", "mirror"];

function observe(id) {
  const video = document.querySelector("#" + id + " video");
  const ms = t => Math.round(t * 1000);
  const records = window.visits = [];
  video.addEventListener("play", () => {
    records.push({ at: performance.now(), entered: window.lastJump, from: ms(video.currentTime), frames: [], hidden: 0 });
  });
  video.addEventListener("pause", () => {
    if (records.length) records.at(-1).stopped = ms(video.currentTime);
  });
  function frame(now, info) {
    const r = records.at(-1);
    if (r && !video.paused && !video.ended) {
      const visible = getComputedStyle(video).opacity >= .5;
      if (visible) r.frames.push([Math.round(now - r.at), ms(info.mediaTime)]);
      else r.hidden++;
    }
    video.requestVideoFrameCallback(frame);
  }
  video.requestVideoFrameCallback(frame);
}

async function move({ id, jump }) {
  const clip = document.querySelector("#" + id + " .window");
  if (jump) window.lastJump = performance.now();
  if (jump) return clip.scrollIntoView({ block: "center", behavior: "instant" });
  const center = (document.querySelector("header").offsetHeight + innerHeight) / 2;
  for (let i = 0; i < 360; i++) {
    const box = clip.getBoundingClientRect();
    const d = box.top + box.height / 2 - center;
    if (Math.abs(d) <= 2) return;
    scrollBy({ top: Math.sign(d) * Math.min(36, Math.abs(d)), behavior: "instant" });
    await new Promise(resolve => requestAnimationFrame(resolve));
  }
  throw new Error("Scroll did not reach " + id);
}

function sample(id) {
  const v = document.querySelector("#" + id + " video");
  return {
    id, selected: document.querySelector(".chapters [aria-current]")?.hash,
    playing: !v.paused && !v.ended, label: v.closest("section").querySelector(".toggle").innerText,
    active: [...document.querySelectorAll(".routine video")].filter(clip => !clip.paused).length,
  };
}

function describe(visit, i, records) {
  const pauseMs = i ? records[i - 1].stopped : 0;
  const frames = visit.frames;
  const times = frames.map(f => f[1]);
  const next = frames.find(f => f[1] > pauseMs);
  return {
    afterPlayMs: frames[0]?.[0], afterJumpMs: Math.round(visit.at - visit.entered + frames[0]?.[0]),
    pauseMs, playMs: visit.from, firstMs: times[0], lastMs: times.at(-1),
    minimumMs: Math.min(...times), count: times.length, belowHalfOpacity: visit.hidden,
    advanceMs: next ? next[0] : null,
  };
}

async function trial(browser, engine, device, target, mode) {
  const profile = device || "desktop";
  const opts = device ? pw.devices[device] : { viewport: { width: 1280, height: 800 } };
  const context = await browser.newContext({ ...opts, reducedMotion: "no-preference", serviceWorkers: "block" });
  const page = await context.newPage();
  const other = target === "band" ? "scale" : ids[ids.indexOf(target) - 1];
  const jump = mode === "jump" || mode === "pause";
  const errors = [];
  try {
    page.setDefaultTimeout(16000);
    await context.route("**/*", route => {
      const req = route.request(), url = new URL(req.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      if (url.origin === host && req.method() === "GET" &&
          /^\/(devices(?:$|\/)|edition\/|nav\.js$|favicon\.ico$)/.test(url.pathname)) return route.continue();
      errors.push("unexpected request");
      return route.abort();
    });
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    const script = page.waitForResponse(host + "/devices/site.js");
    await page.goto(host + "/devices");
    const scriptSHA256 = createHash("sha256").update(await (await script).body()).digest("hex");
    await page.locator("[data-watch][role=button]").waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    // Visit a neighbor first. Band is the first section, so we approach it from below.
    await page.evaluate(move, { id: other, jump });
    await page.waitForTimeout(540);
    await page.evaluate(observe, target);
    for (const [i, id] of [target, other, target, other, target].entries()) {
      await page.evaluate(move, { id, jump });
      // Isolate startup from the separate 540 ms return test. Require three visible frames.
      if (i===0) await page.waitForFunction(() => window.visits?.[0]?.frames.length >= 3, null, {timeout: 6000});
      await page.waitForTimeout(mode === "long" && i === 0 ? 3100 : 540);
      if (mode === "pause" && i === 1) {
        const pause = page.locator("#band .toggle");
        if (device) await pause.tap();
        else await pause.click();
        await page.waitForTimeout(100);
      }
      const state = await page.evaluate(sample, id);
      const playing = !(mode === "pause" && id === "band");
      assert.deepEqual(state, { id, selected: "#" + id, playing,
        label: playing ? "Pause" : "Play", active: Number(playing) });
    }
    const visits = (await page.evaluate(() => window.visits)).map(describe);
    assert.deepEqual(errors, []);
    assert.equal((await context.cookies()).length, 0);
    console.log("TEST", JSON.stringify({ engine, profile, target, mode, scriptSHA256, visits }));
    assert.equal(visits.length, 3);
    if (mode === "long") assert.ok(visits[1].pauseMs > 2500);
    for (const v of visits.slice(1)) {
      // Allow two 25 fps frames for sampling near the pause boundary.
      assert.ok(v.count >= 2 && v.pauseMs > 0 && v.minimumMs >= v.pauseMs - 80);
      assert.ok(v.advanceMs !== null && v.lastMs > v.pauseMs + 120);
    }
  } finally {
    await context.close();
  }
}

const browser = await pw.webkit.launch();
try {
  for (let i=0; i<8; i++) await trial(browser, "webkit", "iPhone 13", "scale", "jump");
} finally {
  await browser.close();
}
