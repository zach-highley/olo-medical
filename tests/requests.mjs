// TEST. Follow the public family link and read one anonymous example at a time.
// A fresh browser has no login. Only signed-out same-origin GET requests are allowed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { poster } from "../site/edition/coffee.mjs";
import { film, portraitFilm, captions } from "../site/tour.mjs";
import { requests } from "../site/edition/requests.mjs";
const { chromium, webkit, devices } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
// A browser may request the default caption track or probe a source before play.
const cut = new URL(poster, "https://olomedical.com").search;
const media = new Set([poster, film + cut, portraitFilm + cut, captions + cut]);
const cases = [
  [chromium, "olomedical.com", null, true],
  [webkit, "www.olomedical.com", "iPhone 13", true],
  [chromium, "olomedical.com", "Pixel 7", false],
  [webkit, "www.olomedical.com", "iPhone SE", false],
];
for (const [engine, host, device, js] of cases) {
  const browser = await engine.launch();
  const origin = "https://" + host;
  try {
    const context = await browser.newContext({
      ...(device ? devices[device] : { viewport: { width: 1280, height: 800 } }),
      reducedMotion: "reduce", javaScriptEnabled: js, serviceWorkers: "block",
    });
    const errors = [];
    await context.route("**/*", route => {
      const req = route.request(), u = new URL(req.url());
      if (["data:", "blob:"].includes(u.protocol)) return route.continue();
      if (req.method() === "GET" && u.origin === origin && !/^\/founders/i.test(u.pathname) &&
          (!u.search || media.has(u.pathname + u.search))) {
        return route.continue();
      }
      errors.push("Unexpected request");
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12500);
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    const press = async selector => {
      const item = page.locator(selector);
      if (device) await item.tap();
      else await item.press("Enter");
    };
    await page.goto(origin + "/devices#family");
    const clip = page.locator(".app-recording video");
    assert.equal(await clip.evaluate(v => v.paused && !v.autoplay), true);
    if (!js) assert.equal(await clip.evaluate(v => v.controls), true);
    assert.equal(await page.locator("#family .connect").getAttribute("href"), "https://app.olomedical.com/family/");
    const texts = "#family details:has(a[href='/for/patients/#family'])";
    await press(texts + " > summary");
    assert.match(await page.locator(texts).innerText(), /Messages/);
    await press('#family a[href="/for/patients/#family"]');
    await page.waitForURL(origin + "/for/patients/#family");
    const active = page.locator('#family .family-example:not([aria-hidden="true"])');
    if (!js && !await active.isVisible()) await press("details:has(> #family) > summary");
    await active.waitFor();
    const container = page.locator("#family");
    assert.match(await container.innerText(), /Nothing is sent/);
    assert.equal(await container.locator('form,input,textarea,a[href^="sms:"],a[href^="tel:"]').count(), 0);
    const verify = async ([title, text]) => {
      assert.equal(await active.count(), 1);
      assert.equal(await active.locator(".draft-title").innerText(), title);
      assert.equal(await active.locator(".draft-text").innerText(), text);
      assert.ok(text.split(" ").length <= 12);
    };
    const first = [...requests][0];
    await verify(first);
    if (js) {
      for (const entry of [...requests].slice(1).concat([first])) {
        await press("[data-draft]");
        await verify(entry);
      }
    } else {
      assert.equal(await page.locator("[data-draft]").isVisible(), false);
    }
    await press("#family .detail-list details:first-child summary");
    const answer = await page.locator("#family .detail-list details:first-child .answer").innerText();
    for (const part of ["Ask family or a friend", "Messages", "911"]) assert.ok(answer.includes(part));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    assert.deepEqual(await context.cookies(), []);
    assert.deepEqual(errors, []);
    console.log("TEST", engine.name(), device || "keyboard", host, js ? "4 drafts and return" : "no JS first draft", "PASS");
  } finally {
    await browser.close();
  }
}
