// TEST signed out, with ordinary motion turned off, on the public page.
// No submissions, service workers or real contacts. Run with Node 24 and Playwright.
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const ids = ["band", "scale", "pillbox", "mirror"];

async function check(browser, engine, mode) {
  const profile = engine === "webkit" ? "iPhone 13" : "Pixel 7";
  const ctx = await browser.newContext({
    ...pw.devices[profile], serviceWorkers: "block", javaScriptEnabled: mode !== "noscript",
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  const issues = [], requests = [];
  const visible = id => page.locator("#" + id + " .window img");
  async function named(id) {
    const label = await visible(id).getAttribute("alt");
    assert.ok(label?.trim());
    const role = page.locator("#" + id).getByRole("img", { name: label, exact: true });
    assert.equal(await role.count(), 1, id + " image description");
  }
  async function ready(id) {
    const image = visible(id);
    await page.waitForFunction(p => p.complete && p.naturalWidth > 0, await image.elementHandle());
    const state = await image.evaluate(p => ({
      file: new URL(p.currentSrc).pathname, size: [p.naturalWidth, p.naturalHeight],
      displayed: p.clientWidth > 0 && !p.hidden && getComputedStyle(p).visibility === "visible",
      showingPhoto: !p.nextElementSibling.classList.contains("show") && p.nextElementSibling.paused,
    }));
    assert.equal(state.file, "/edition/at-home-" + id + ".webp");
    assert.deepEqual(state.size, [1254, 1254]);
    assert.ok(state.displayed && state.showingPhoto, id + " still visible with motion off");
    await named(id);
  }
  try {
    page.setDefaultTimeout(16000);
    page.on("pageerror", () => issues.push("page error"));
    page.on("response", r => { if (r.status() >= 400) issues.push(r.status()); });
    await ctx.route("**/*", route => {
      const r = route.request(), url = new URL(r.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      if (r.method() === "GET" && url.origin === origin &&
          /^\/(devices(?:$|\/)|edition\/|nav\.js$|favicon\.ico$)/.test(url.pathname)) {
        requests.push(url.pathname);
        return route.continue();
      }
      issues.push("unexpected request");
      return route.abort();
    });
    await page.goto(origin + "/devices" + (mode === "anchor" ? "#scale" : ""));
    if (mode !== "noscript") await page.locator("#scale .toggle[role=button]").waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const initial = await page.locator(".window").evaluateAll(list => list.map(p => p.clientHeight));
    assert.equal(initial.length, 4);
    for (const id of ids) await named(id);
    if (mode === "anchor") await ready("scale");
    if (mode === "print") {
      // Exercise beforeprint without opening a system dialog.
      await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
      for (const id of ids) await ready(id);
    } else {
      for (const id of ["mirror", "scale", "band", "pillbox"]) {
        if (mode === "scroll") {
          await page.locator("#" + id + " .clip").evaluate(
            el => el.scrollIntoView({ block: "center", behavior: "instant" }),
          );
        } else {
          await page.locator(".chapters [href='#" + id + "']").tap();
        }
        await ready(id);
        assert.equal(await page.locator("#" + id + " .toggle").getAttribute("href"),
          "/devices/media/film/" + id + "-home.mp4");
      }
    }
    const final = await page.locator(".window").evaluateAll(list => list.map(p => p.clientHeight));
    assert.deepEqual(final, initial);
    assert.equal(requests.some(p => p.endsWith(".mp4")), false);
    assert.deepEqual(issues, []);
    assert.equal((await ctx.cookies()).length, 0);
    console.log("TEST", JSON.stringify({
      engine, profile, version: browser.version(), mode,
      images: ids.length, namedBeforeAndAfter: true, sameHeight: true, movieRequests: 0,
    }));
  } finally {
    await ctx.close();
  }
}

for (const engine of ["chromium", "webkit"]) {
  const browser = await pw[engine].launch();
  try {
    for (const mode of ["scroll", "anchor", "noscript", "print"]) await check(browser, engine, mode);
  } finally {
    await browser.close();
  }
}
