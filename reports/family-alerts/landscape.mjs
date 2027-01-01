// TEST both actions in a short window, including a keyboard round trip.
// Checks the signed-out, published page by default. The optional --css value
// previews a stylesheet in memory in this test browser only.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const path = "/devices/site.css";
const supplied = process.argv[2] === "--css" ? await readFile(process.argv[3]) : null;
const sizes = [[480, 320], [512, 320], [533, 320], [540, 320], [560, 320], [561, 320],
  [568, 300], [568, 320], [568, 351], [640, 320], [640, 360], [667, 375], [812, 375], [844, 390]];

function testBox(el) {
  const r = el.getBoundingClientRect();
  const header = document.querySelector(".mast").getBoundingClientRect().bottom;
  const middle = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { top: r.top, width: r.width, height: r.height, bottom: r.bottom,
    room: innerHeight - r.bottom, inside: r.top >= header && r.right <= innerWidth && r.left >= 0,
    hit: el.contains(middle), focused: document.activeElement === el };
}

for (const engine of ["chromium", "webkit"]) {
  const device = engine === "webkit" ? "iPhone 13" : "Pixel 7";
  const browser = await pw[engine].launch();
  try {
    const page = await browser.newPage({ ...pw.devices[device], reducedMotion: "reduce", serviceWorkers: "block" });
    page.setDefaultTimeout(12000);
    const issues = [], results = [];
    page.on("pageerror", e => issues.push(e.name));
    await page.route("**/*", route => {
      const req = route.request(), url = new URL(req.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      if (req.method() === "GET" && url.origin === origin && !url.pathname.startsWith("/founders")) {
        if (supplied && url.pathname === path) return route.fulfill({ contentType: "text/css", body: supplied });
        return route.continue();
      }
      issues.push("Unexpected request");
      return route.abort();
    });
    page.on("response", r => { if (r.status() >= 400) issues.push(r.status()); });
    const response = page.waitForResponse(origin + path);
    await page.goto(origin + "/devices");
    const css = createHash("sha256").update(await (await response).body()).digest("hex");
    await page.locator("[data-watch][role=button]").waitFor();
    const family = page.locator('.actions a[href="#family"]');
    const watch = page.locator(".actions [data-watch]");
    const settle = () => page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))));
    });
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await settle();
      const [a, b] = await Promise.all([watch.evaluate(testBox), family.evaluate(testBox)]);
      const ok = x => x.inside && x.hit && x.height >= 44 && x.width >= 44 && x.room >= 0;
      if (!ok(a) || !ok(b)) issues.push({ width, height, watch: a, family: b });
      results.push({ width, height, sameRow: a.top === b.top, minHeight: Math.min(a.height, b.height),
        spaceBelow: Math.round(Math.min(a.room, b.room)) });
    }
    await page.setViewportSize({ width: 568, height: 320 });
    await settle();
    await family.press("Enter");
    await page.waitForURL(origin + "/devices#family");
    await page.locator("[data-compare=before]").press("Enter");
    await page.keyboard.press("Shift+Tab");
    await settle();
    const back = await family.evaluate(testBox);
    if (!back.inside || !back.hit || !back.focused || back.room < 0) issues.push({ back });
    await page.keyboard.press("Enter");
    await page.waitForURL(origin + "/devices#family");
    await page.locator('.chapters a[href="#intro"]').tap();
    await page.waitForURL(origin + "/devices#intro");
    await settle();
    const again = await family.evaluate(testBox);
    if (!again.inside || !again.hit || again.room < 0) issues.push({ again });
    await family.tap();
    await page.waitForURL(origin + "/devices#family");
    assert.deepEqual(await page.context().cookies(), []);
    console.log(JSON.stringify({ type: "TEST", engine, version: browser.version(), css,
      source: supplied ? "file" : "live", results, back, again, issues }));
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
}
