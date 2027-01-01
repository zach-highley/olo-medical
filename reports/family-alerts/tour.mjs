// TEST the complete public tour, including the scale's spoken example.
// No login, playspeed adjustment, seeking, response substitution or form submission.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const cut = "?cut=bd9a6289c8a5";
const cases = [["chromium", "Pixel 7"], ["webkit", "iPhone 13"], ["chromium", null], ["webkit", null]];

async function check(engine, profile) {
  const browser = await pw[engine].launch();
  try {
    const page = await browser.newPage({
      ...(profile ? pw.devices[profile] : { viewport: { width: 1280, height: 800 } }),
      serviceWorkers: "block", reducedMotion: "no-preference",
    });
    page.setDefaultTimeout(18000);
    const errors = [], plays = [];
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    await page.route("**/*", route => {
      const request = route.request(), url = new URL(request.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      if (request.method() === "GET" && url.origin === origin &&
        /^\/(devices($|\/)|edition\/|nav\.js$|favicon\.ico$)/.test(url.pathname)) return route.continue();
      errors.push("Unexpected request");
      return route.abort();
    });
    await page.addInitScript(() => {
      for (const type of ["play", "timeupdate", "waiting", "stalled", "ended"]) {
        document.addEventListener(type, e => {
          const item = e.target;
          if (!(item instanceof HTMLMediaElement)) return;
          item.sample ??= { starts: 0, waiting: 0, stalled: 0, cues: new Set() };
          const stat = item.sample;
          for (const c of item.textTracks[0]?.activeCues || []) stat.cues.add(c.startTime);
          if (type === "play") stat.starts++;
          if (item.currentTime > .15 && (type === "waiting" || type === "stalled")) stat[type]++;
        }, true);
      }
    });
    await page.goto(origin + "/devices");
    await page.locator("[data-watch][role=button]").waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    async function press(selector) {
      const control = page.locator(selector);
      if (profile) return control.tap();
      await control.focus();
      await page.keyboard.press("Enter");
    }
    async function finish(selector, file, seconds, muted) {
      const media = await page.locator(selector).elementHandle();
      await page.waitForFunction(m => m.ended || m.error, media, { timeout: (seconds + 25) * 1000 });
      const sample = await media.evaluate(m => {
        const quality = m.getVideoPlaybackQuality?.();
        return {
          file: m.currentSrc.split("/").pop(), end: m.currentTime, duration: m.duration,
          ended: m.ended, error: m.error?.code || 0, rate: m.playbackRate, muted: m.muted,
          frames: quality?.totalVideoFrames, dropped: quality?.droppedVideoFrames,
          ...m.sample, cues: m.sample?.cues.size, mode: m.textTracks[0]?.mode,
        };
      });
      assert.equal(sample.file, file);
      assert.ok(!sample.error && sample.ended && sample.starts >= 1);
      assert.ok(Math.abs(sample.end - sample.duration) < .15 && sample.rate === 1);
      assert.equal(sample.muted, muted);
      if (file.endsWith(".mp3")) assert.ok(sample.duration > .5);
      else assert.ok(Math.abs(sample.duration - seconds) < .1 && sample.frames > 0);
      if (file.endsWith(cut)) {
        assert.equal(sample.cues, 33);
        assert.equal(sample.mode, "showing");
      }
      plays.push(sample);
    }
    await press("[data-watch]");
    await finish("dialog video", (profile ? "coffee-phone.mp4" : "coffee.mp4") + cut, 60, false);
    await press("dialog [autofocus]");
    await page.waitForFunction(() => !document.querySelector(".cinema").open && !document.querySelector(".cinema video").currentTime);
    await press('.chapters a[href="#family"]');
    await press("[data-request]");
    await finish(".app-recording video", "family-setup.mp4", 17, true);
    await page.locator('[data-request][aria-label="Replay app recording"]').waitFor();
    for (const id of ["band", "scale", "pillbox", "mirror"]) {
      await press('.chapters a[href="#' + id + '"]');
      await page.locator("#" + id + " .clip").evaluate(el => el.scrollIntoView({block:"center",behavior:"instant"}));
      await finish("#" + id + " video", id + "-home.mp4", 7, true);
      if (id === "scale") {
        await press(".readout");
        await finish(".readout + audio", "scale-example.mp3", 5, false);
      }
    }
    assert.deepEqual(await page.context().cookies(), []);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ type:"TEST", engine, profile:profile || "desktop", version:browser.version(), plays }));
  } finally {
    await browser.close();
  }
}

for (const [engine, profile] of cases) await check(engine, profile);
