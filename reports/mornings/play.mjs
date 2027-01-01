// TEST full plays on the published site. No logins, form submissions or speed changes.
// Writes a single JSON record to stdout per run. Every visit uses a new browser.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const edition = "?cut=cbc7acfd595a";
const pages = [
  ["chromium", "Pixel 7", "www.olomedical.com", "/#example"],
  ["webkit", null, "olomedical.com", "/#example"],
  ["webkit", "iPhone 13", "www.olomedical.com", "/devices"],
  ["chromium", null, "olomedical.com", "/devices"],
];

function observe(v) {
  let click, first, last, longest = 0, waits = 0, stalls = 0, muted = false;
  const seen = new Set();
  const capture = () => {
    if (v.muted || v.volume === 0) muted = true;
    const captions = v.textTracks[0];
    if (captions.mode !== "showing") return;
    for (const cue of captions.activeCues || []) seen.add(cue.startTime);
  };
  document.querySelector("[data-watch]").addEventListener("click", () => {
    click = performance.now();
  }, { once: true, capture: true });
  v.textTracks[0].addEventListener("cuechange", capture);
  v.addEventListener("timeupdate", () => {
    const now = performance.now();
    if (v.currentTime > .15 && !first) first = now;
    if (last && v.currentTime > .15) longest = Math.max(longest, now - last);
    last = now;
    capture();
  });
  v.addEventListener("waiting", () => { if (v.currentTime > .15) waits++; });
  v.addEventListener("stalled", () => { stalls++; });
  v.readTest = () => {
    const quality = v.getVideoPlaybackQuality?.();
    return {
      file: v.currentSrc.split("/").pop(),
      track: v.querySelector("track").src.split("/").pop(),
      video: [v.videoWidth, v.videoHeight], rate: v.playbackRate,
      end: v.currentTime, ended: v.ended, error: v.error?.code || 0, muted,
      played: Array.from({ length: v.played.length }, (_, i) => [v.played.start(i), v.played.end(i)]),
      cueCount: v.textTracks[0].cues.length, active: seen.size, mode: v.textTracks[0].mode,
      frames: quality?.totalVideoFrames, dropped: quality?.droppedVideoFrames,
      firstUpdateAfter150ms: Math.round(first - click), longestUpdateGapMs: Math.round(longest),
      midPlayWaitingEvents: waits, stalledEvents: stalls,
    };
  };
}

async function play([engine, profile, host, path]) {
  const origin = "https://" + host;
  const browser = await pw[engine].launch();
  try {
    const page = await browser.newPage({
      ...(profile ? pw.devices[profile] : { viewport: { width: 1366, height: 768 } }),
      serviceWorkers: "block", reducedMotion: "no-preference",
    });
    const issues = [], media = [];
    page.on("pageerror", reason => issues.push(reason.name));
    page.on("response", r => { if (r.status() >= 400) issues.push(r.status()); });
    await page.route("**/*", route => {
      const request = route.request(), url = new URL(request.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      if (request.method() === "GET" && url.origin === origin && !/^\/founders/i.test(url.pathname)
          && (!url.search || url.search === edition)) {
        if (/\/coffee[^/]*\.(mp4|vtt)$/.test(url.pathname)) media.push(url.pathname + url.search);
        return route.continue();
      }
      issues.push("unexpected request");
      return route.abort();
    });
    await page.goto(origin + path);
    const open = page.locator("[data-watch][role=button]");
    await open.waitFor();
    const cinema = page.locator(".cinema video");
    await cinema.evaluate(observe);
    // WebKit can start and cancel a probe even when preload is none.
    const probes = media.filter(p => p.includes(".mp4")).length;
    const bytesBeforePlay = await page.evaluate(() =>
      performance.getEntriesByType("resource")
        .filter(e => /\/coffee(-phone)?\.mp4$/.test(new URL(e.name).pathname))
        .reduce((n, e) => n + e.encodedBodySize, 0));
    assert.equal(bytesBeforePlay, 0);
    const act = async locator => profile ? locator.tap() : locator.press("Enter");
    await act(open);
    await page.waitForFunction(() => {
      const v = document.querySelector(".cinema[open] video");
      return v && (v.ended || v.error);
    }, null, { timeout: 105000 });
    const result = await cinema.evaluate(v => v.readTest());
    const film = (profile ? "coffee-phone.mp4" : "coffee.mp4") + edition;
    assert.equal(result.file, film);
    assert.equal(result.track, "coffee.vtt" + edition);
    assert.ok(media.includes("/devices/media/film/" + film));
    assert.ok(media.includes("/devices/media/film/" + result.track));
    assert.deepEqual(result.video, profile ? [1080, 1920] : [1920, 1080]);
    assert.ok(result.ended && !result.error && !result.muted && result.rate === 1);
    assert.equal(result.end, 60);
    assert.ok(result.firstUpdateAfter150ms > 0);
    assert.equal(result.mode, "showing");
    assert.equal(result.cueCount, 34);
    assert.equal(result.active, 34);
    assert.ok(result.played[0][0] < .1 && result.played.at(-1)[1] > 59.9);
    await act(page.locator("[data-close-film]"));
    await page.waitForFunction(() => {
      const v = document.querySelector(".cinema video");
      return !v.closest("dialog").open && v.paused && v.currentTime === 0;
    });
    assert.deepEqual(issues, []);
    assert.deepEqual(await page.context().cookies(), []);
    console.log(JSON.stringify({ type: "TEST", engine, version: browser.version(),
      profile: profile || "desktop", host, path, probes, bytesBeforePlay, ...result, closedAndReset: true }));
  } finally {
    await browser.close();
  }
}

for (const item of pages) await play(item);
