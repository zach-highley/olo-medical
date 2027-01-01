// TEST the space used by the opening text and the two actions on the public Devices page.
// Change root text size only. This does not simulate the iOS accessibility settings.
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const matrix = process.argv.includes("--matrix");
const cssAt = process.argv.indexOf("--css");
const css = cssAt === -1 ? null : readFileSync(process.argv[cssAt + 1]);
const output = !process.argv[2]?.startsWith("--") ? process.argv[2] : null;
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
    second: Math.round(box(".actions a:last-child").bottom - innerHeight),
  };
}

const screens = [
  [320,568], [360,640], [390,664], [390,844], [412,839], [568,320], [844,390], [667,600],
  [768,1024], [820,1180], [1024,768], [1280,800], [1440,900],
];
// Add square windows and unusually short, wide windows around both layout changes.
if (matrix) {
  const group = (w, ...hs) => { for (const h of hs) screens.push([w,h]); };
  group(320, 480, 548);
  group(360, 560);
  group(375, 600, 667);
  group(393, 660);
  group(412, 650);
  group(480, 320, 640);
  group(540, 360, 540);
  group(568, 545, 568);
  group(600, 575, 600);
  group(640, 360, 545, 561, 620, 640);
  group(667, 375, 540, 545, 560, 561, 576, 624, 625, 650, 667);
  group(690, 570);
  group(720, 545, 560, 561, 575, 590, 600, 624, 625, 641, 656, 657, 680, 720);
  group(721, 545, 561, 576, 600, 624, 660);
  group(768, 560, 576, 600, 720);
  group(900, 560, 600);
  group(960, 600);
  group(961, 600);
  group(1024, 576);
  group(1200, 600);
  group(1280, 720);
  group(1366, 768);
  group(1440, 720);
  group(1512, 945);
  group(1920, 1080);
  for (const w of [730,801,899,960,970,1024,1250,1280,1440,1536,1680,1800,1920,2150,2560]) {
    for (const h of [545,560,561,600,640,705,750,801,856,882,915]) {
      if (!screens.some(([x,y]) => x === w && y === h)) group(w,h);
    }
  }
}
for (const engine of ["chromium", "webkit"]) {
  const browser = await pw[engine].launch(engine === "webkit" ? {env:{...process.env,LIBGL_ALWAYS_SOFTWARE:"true", __EGL_VENDOR_LIBRARY_FILENAMES:"/usr/share/glvnd/egl_vendor.d/50_mesa.json", LP_NUM_THREADS:"3"}} : {});
  try {
    const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    await page.route("**/*", route => {
      const req = route.request(), u = new URL(req.url());
      if (["blob:", "data:"].includes(u.protocol)) return route.continue();
      if (req.method() === "GET" && u.origin === origin && (!u.search || (u.search === "?cut=bd9a6289c8a5" && /^\/devices\/media\/(?:img\/together\.webp|film\/coffee(?:-phone)?\.(?:mp4|vtt))$/.test(u.pathname))) &&
          /^\/(devices(\/|$)|edition\/|nav\.js$|favicon\.ico$)/.test(u.pathname)) {
        if (css && u.pathname === "/devices/site.css") return route.fulfill({ contentType: "text/css", body: css });
        return route.continue();
      }
      errors.push("Unexpected request");
      return route.abort();
    });
    const sheet = page.waitForResponse(origin + "/devices/site.css");
    await page.goto(origin + "/devices");
    const stylesheet = createHash("sha256").update(await (await sheet).body()).digest("hex");
    console.log("CSS", css ? "file" : "published", engine, stylesheet);
    await page.locator('[data-watch][role=button]').waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      for (const scale of (matrix ? [100] : [100, 125, 150, 175, 200])) {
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
        if (scale === 100) assert.ok(info.floor <= 0 && info.second <= 0);
        if (matrix && ![[667,600],[720,561],[768,576],[1280,600],[1536,705],[1920,600]].some(([x,y]) =>
          width === x && height === y)) continue;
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
