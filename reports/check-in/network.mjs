// TEST signed out. Chromium limits the bandwidth in a new, empty context per visit.
// Observe real navigation and playback. No response is substituted or warmed up.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const route = "/devices";
const profile = "Pixel 7";
const mbps = 2, latencyMs = 80;

function observe({id, mode}) {
  if (mode === "saver") Object.defineProperty(navigator.connection, "saveData", {value:true});
  const times = window.eventsForClip = [];
  const paints = window.visibleFrames = [];
  const time = () => Math.round(performance.now());
  for (const kind of ["play", "playing", "waiting", "ended"]) {
    document.addEventListener(kind, event => {
      const video = event.target;
      if (!video.matches?.("#" + id + " video")) return;
      times.push([kind, time(), Math.round(1000 * video.currentTime)]);
      if (kind !== "play") return;
      function frame(_time, info) {
        if (!window.firstFrameAt) window.firstFrameAt = time();
        if (video.classList.contains("show") && info.mediaTime > .15) paints.push(time());
        if (!video.ended) video.requestVideoFrameCallback(frame);
      }
      video.requestVideoFrameCallback(frame);
    }, true);
  }
}

function measure(video) {
  const events = window.eventsForClip;
  const paints = window.visibleFrames;
  const quality = video.getVideoPlaybackQuality();
  const first = name => events.find(e => e[0] === name)[1];
  const gaps = paints.slice(1).map((ms, i) => ms - paints[i]);
  const transfers = performance.getEntriesByType("resource")
    .filter(item => /at-home-|[-]home[.]mp4/.test(item.name));
  const files = [...new Set(transfers.map(item => item.name.split("/").pop()))].sort();
  const waits = [];
  for (const [i, event] of events.entries()) {
    if (event[0] !== "waiting" || event[2] <= 200) continue;
    const resume = events.slice(i + 1).find(e => ["playing", "ended"].includes(e[0]));
    waits.push(resume[1] - event[1]);
  }
  return {
    files, bytes: transfers.reduce((n, r) => n + r.transferSize, 0),
    playToFirstFrameMs: window.firstFrameAt - first("play"),
    playToPlayingMs: first("playing") - first("play"),
    playToEndMs: first("ended") - first("play"),
    waitsMs: waits, longestFrameGapMs: Math.max(...gaps),
    frames: quality.totalVideoFrames, dropped: quality.droppedVideoFrames,
    duration: video.duration, ended: video.ended, error: video.error?.code || 0,
  };
}

async function visit(browser, id, mode = "normal") {
  const ctx = await browser.newContext({ ...pw.devices[profile], serviceWorkers: "block" });
  const page = await ctx.newPage();
  const issues = [];
  let script;
  try {
    page.setDefaultTimeout(24000);
    await ctx.route("**/*", route => {
      const request = route.request(), u = new URL(request.url());
      if (["data:", "blob:"].includes(u.protocol)) return route.continue();
      if (u.origin === origin && request.method() === "GET" &&
          /^\/(devices(?:$|\/)|edition\/|nav\.js$|favicon\.ico$)/.test(u.pathname)) return route.continue();
      issues.push("other request");
      return route.abort();
    });
    page.on("pageerror", e => issues.push(e.name));
    page.on("response", response => {
      if (response.status() >= 400) issues.push(response.status());
      if (response.url() === origin + route + "/site.js") script = response.body();
    });
    const session = await ctx.newCDPSession(page);
    await session.send("Network.enable");
    await session.send("Network.emulateNetworkConditions", {
      offline: false, latency: latencyMs, connectionType: "cellular3g",
      downloadThroughput: 125000 * mbps, uploadThroughput: 250000,
    });
    await page.addInitScript(observe, {id, mode});
    await page.goto(origin + route + (mode === "hash" ? "#" + id : ""), { waitUntil: "commit" });
    await page.waitForFunction(() => document.querySelector("[data-watch][role=button]") &&
      document.querySelector(".opening-shot img")?.naturalWidth);
    const scriptSHA256 = createHash("sha256").update(await script).digest("hex");
    const player = page.locator("#" + id + " video");
    if (mode !== "hash") {
      await page.waitForTimeout(450);
      await page.evaluate(() => scrollBy({top:60, behavior:"instant"}));
      await page.waitForTimeout(130);
      await page.locator(".chapters [href='#" + id + "']").tap();
    }
    if (mode === "saver") {
      await page.waitForTimeout(845);
      assert.ok(await player.evaluate(v => v.paused && v.currentTime === 0));
      await page.locator("#" + id + " .toggle").tap();
    }
    await page.waitForFunction(v => v.ended || v.error, await player.elementHandle(), {timeout:30000});
    const data = await player.evaluate(measure);
    assert.ok(data.ended && !data.error && data.duration === 7 && data.frames > 0);
    assert.ok(data.bytes > 0 && data.playToFirstFrameMs >= 0 && data.longestFrameGapMs > 0);
    assert.ok(data.files.includes(id + "-home.mp4"));
    assert.deepEqual(issues, []);
    assert.equal((await ctx.cookies()).length, 0);
    console.log("TEST", JSON.stringify({
      id, mode, profile, mbps, latencyMs, version: browser.version(), scriptSHA256, ...data,
    }));
  } finally {
    await ctx.close();
  }
}

const browser = await pw.chromium.launch();
try {
  for (const id of ["scale", "band", "scale", "pillbox", "mirror", "scale"]) await visit(browser, id);
  await visit(browser, "scale", "saver");
  await visit(browser, "scale", "hash");
} finally {
  await browser.close();
}
