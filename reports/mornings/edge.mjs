// TEST the lower edge of the opening at two resolutions. Collect a reference with only the picture hidden.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const folder = process.argv[2];
assert.ok(folder, "Give an unused output directory");
mkdirSync(folder, { recursive: true });
const sizes = [[320, 568, 200], [320, 568, 100], [390, 664, 100], [390, 844, 100], [412, 839, 150], [360, 640, 200]];
const visits = [];
for (const engine of ["webkit", "chromium"]) {
  const browser = await pw[engine].launch(engine === "webkit" ? {env:{...process.env,LIBGL_ALWAYS_SOFTWARE:"true", __EGL_VENDOR_LIBRARY_FILENAMES:"/usr/share/glvnd/egl_vendor.d/50_mesa.json", LP_NUM_THREADS:"3"}} : {});
  try {
    for (const [width, height, percent] of sizes) {
      const name = [engine, width, height, percent].join("-");
      const ctx = await browser.newContext({
        ...pw.devices[engine === "webkit" ? "iPhone 13" : "Pixel 7"],
        serviceWorkers: "block", viewport: { width, height }, reducedMotion: "no-preference",
      });
      try {
        const page = await ctx.newPage();
        const errors = [];
        page.setDefaultTimeout(14000);
        page.on("pageerror", e => errors.push(e.name));
        page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
        await ctx.route("**/*", route => {
          const req = route.request(), u = new URL(req.url());
          if (["blob:", "data:"].includes(u.protocol)) return route.continue();
          if (req.method() === "GET" && u.origin === origin && (!u.search || (u.search === "?cut=cbc7acfd595a" && /^\/devices\/media\/(?:img\/together\.webp|film\/coffee(?:-phone)?\.(?:mp4|vtt))$/.test(u.pathname))) &&
              /^\/(devices(\/|$)|edition\/|nav\.js$|favicon\.ico$)/.test(u.pathname)) {
            return route.continue();
          }
          errors.push("Unexpected request");
          return route.abort();
        });
        await page.goto(origin + "/devices", { waitUntil: "domcontentloaded" });
        if (percent !== 100) await page.addStyleTag({ content: "html { font-size:" + percent + "% !important }" });
        await page.evaluate(() => document.fonts.ready.then(() => true));
        await page.waitForFunction(() => {
          const v = document.querySelector("[data-intro].visible");
          return v && v.currentTime > 1.55 && Number(getComputedStyle(v).opacity) > .99;
        });
        const record = await page.evaluate(() => {
          const box = document.querySelector(".opening-shot").getBoundingClientRect();
          return { bottom: box.bottom, ratio: devicePixelRatio, scrollY, video: document.querySelector("[data-intro]").currentTime };
        });
        assert.equal(record.scrollY, 0);
        for (const scale of ["device", "css"]) {
          await page.screenshot({ scale, path: join(folder, name + "-" + scale + ".png") });
        }
        assert.ok(await page.evaluate(() => document.querySelector("[data-intro]").currentTime < 4.6));
        // Measure the text pixels independently. Only these two reference shots hide the video box.
        await page.addStyleTag({ content: ".opening-shot { visibility:hidden !important }" });
        assert.equal(await page.evaluate(() => document.querySelector(".opening-shot").getBoundingClientRect().bottom), record.bottom);
        for (const scale of ["device", "css"]) {
          await page.screenshot({ scale, path: join(folder, name + "-" + scale + "-reference.png") });
        }
        assert.deepEqual(errors, []);
        assert.equal((await ctx.cookies()).length, 0);
        visits.push({ name, width, height, percent, ...record });
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
}
writeFileSync(join(folder, "screens.json"), JSON.stringify(visits, null, 2), { flag: "wx" });
console.log("TEST", visits.length, "visits, two screenshots each");
