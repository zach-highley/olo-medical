// TEST the public player with isolated browser preferences and feature availability.
// These cases use the media clock. A missing frame callback precludes timestamp checks.
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const host = "https://olomedical.com";

async function check(browser, engine, mode) {
  const profile = engine === "webkit" ? "iPhone 13" : "Pixel 7";
  const context = await browser.newContext({
    ...pw.devices[profile], serviceWorkers: "block",
    reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  try {
    const errors = [];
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
    await page.addInitScript(mode => {
      if (mode === "noFrameAPI") {
        Object.defineProperty(HTMLVideoElement.prototype, "requestVideoFrameCallback", { value: undefined });
      }
      if (mode === "saver") Object.defineProperty(navigator.connection, "saveData", { value: true });
    }, mode);
    const script = page.waitForResponse(host + "/devices/site.js");
    await page.goto(host + "/devices");
    const scriptSHA256 = createHash("sha256").update(await (await script).body()).digest("hex");
    await page.locator("[data-watch][role=button]").waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const scale = page.locator("#scale video");
    const play = page.locator("#scale .toggle");
    const step = async id => {
      await page.locator("#" + id + " .window").evaluate(el =>
        el.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForFunction(id => document.querySelector(".chapters [aria-current]")?.hash === "#" + id, id);
    };
    const playingPast = seconds => page.waitForFunction(t => {
      const v = document.querySelector("#scale video");
      return !v.paused && !v.ended && v.currentTime > t && !v.seeking &&
        !v.error && getComputedStyle(v).opacity >= .95;
    }, seconds);
    const automatic = mode === "noFrameAPI" || mode === "switch";
    assert.equal(await scale.evaluate(v => !v.requestVideoFrameCallback), mode === "noFrameAPI");
    assert.equal(await page.evaluate(() => !!navigator.connection?.saveData), mode === "saver");
    assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches),
      mode === "reduced");
    await step("scale");
    if (!automatic) {
      await page.waitForTimeout(800);
      assert.ok(await scale.evaluate(v => v.paused && v.currentTime === 0));
      await play.tap();
    }
    await playingPast(1.5);
    if (mode === "switch") {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForFunction(() => document.querySelector("#scale video").paused);
    }
    await step("band");
    await page.waitForFunction(() => document.querySelector("#scale video").paused);
    const pause = await scale.evaluate(v => v.currentTime);
    assert.ok(pause > 1.4 && pause < 6);
    await page.waitForTimeout(560);
    await step("scale");
    if (mode !== "noFrameAPI") {
      await page.waitForTimeout(800);
      assert.ok(await scale.evaluate(v => v.paused));
      assert.equal(await play.innerText(), "Play");
      await play.tap();
    }
    await playingPast(pause + .4);
    const resumed = await scale.evaluate(v => v.currentTime);
    await play.tap();
    await page.waitForFunction(() => document.querySelector("#scale video").paused);
    await step("band");
    await page.waitForTimeout(550);
    await step("scale");
    await page.waitForTimeout(800);
    assert.ok(await scale.evaluate(v => v.paused && !v.error && !v.ended));
    assert.equal(await play.innerText(), "Play");
    assert.deepEqual(errors, []);
    assert.equal((await context.cookies()).length, 0);
    console.log("TEST", JSON.stringify({ engine, profile, mode, scriptSHA256, pause, resumed,
      manualReturn: mode !== "noFrameAPI", stayedPaused: true }));
  } finally {
    await context.close();
  }
}
for (const engine of ["webkit", "chromium"]) {
  const browser = await pw[engine].launch();
  try {
    for (const mode of ["noFrameAPI", "reduced", "switch"]) await check(browser, engine, mode);
    if (engine === "chromium") await check(browser, engine, "saver");
  } finally {
    await browser.close();
  }
}
