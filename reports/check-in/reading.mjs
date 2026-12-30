// TEST the space used by the opening text and the two actions on the public Devices page.
// Change root text size only. This does not simulate the iOS accessibility settings.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const output = process.argv[2];
if (output) mkdirSync(output, { recursive: true });

function geometry() {
  const box = s => document.querySelector(s).getBoundingClientRect();
  const photo = box(".opening-shot");
  const r = document.createRange();
  // Measure line fragments. A full-width span box can be much wider than its words.
  const bounds = [...document.querySelectorAll(".opening h1,.opening p,.opening a")].flatMap(el => {
    if (el.matches("a")) return [el.getBoundingClientRect()];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const words = [];
    while (walker.nextNode()) {
      r.selectNodeContents(walker.currentNode);
      words.push(...[...r.getClientRects()].filter(b => b.width > 0));
    }
    return words;
  });
  const bottom = Math.max(...bounds.map(b => b.bottom));
  const top = Math.min(...bounds.map(b => b.top));
  const left = Math.min(...bounds.map(b => b.left));
  const right = Math.max(...bounds.map(b => b.right));
  return {
    textY: Math.round((top - photo.y) / photo.height * 100),
    textX: Math.round((right - photo.x) / photo.width * 100),
    over: Math.round(Math.max(0, -left, right - innerWidth, bottom - box("#intro").bottom,
      document.documentElement.scrollWidth - innerWidth)),
    media: [Math.round(photo.x), Math.round(photo.height)],
    min: Math.round(Math.min(...[...document.querySelectorAll(".opening a")].map(a => a.getBoundingClientRect().height))),
    floor: Math.round(box(".opening .solid").bottom - innerHeight),
  };
}

const screens = [
  [320,568], [360,640], [390,664], [390,844], [412,839], [568,320], [844,390], [667,600],
  [768,1024], [820,1180], [1024,768], [1280,800], [1440,900],
];
for (const engine of ["chromium", "webkit"]) {
  const browser = await pw[engine].launch();
  try {
    const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    await page.route("**/*", route => {
      const req = route.request(), u = new URL(req.url());
      if (["blob:", "data:"].includes(u.protocol)) return route.continue();
      if (req.method() === "GET" && u.origin === origin && !u.search &&
          /^\/(devices(\/|$)|edition\/|nav\.js$|favicon\.ico$)/.test(u.pathname)) {
        return route.continue();
      }
      errors.push("Unexpected request");
      return route.abort();
    });
    await page.goto(origin + "/devices");
    await page.locator('[data-watch][role=button]').waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      for (const scale of [100, 125, 150, 175, 200]) {
        await page.evaluate(s => document.documentElement.style.setProperty("font-size", s + "%", "important"), scale);
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() =>
          requestAnimationFrame(() => requestAnimationFrame(done)))));
        const info = await page.evaluate(geometry);
        console.log("TEST", JSON.stringify({ engine, width, height, scale, ...info }));
        assert.equal(info.over, 0);
        assert.ok(info.media[1] > 0 && info.min >= 44);
        // Keep words in the dark edge of the picture, away from the button shown in the video.
        if (info.media[0] === 0) assert.ok(info.textY >= 80);
        else assert.ok(info.textX <= 28);
        if (scale === 100) assert.ok(info.floor <= 0);
        if (output && [100, 200].includes(scale)) await page.screenshot({
          path: join(output, [engine, width, height, scale].join("-") + ".png"), scale: "css",
        });
      }
    }
    assert.deepEqual(errors, []);
    assert.equal((await page.context().cookies()).length, 0);
  } finally {
    await browser.close();
  }
}
