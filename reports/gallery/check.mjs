// Signed-out TEST on the public gallery. Use Playwright with Chromium installed.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium, devices } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const ids = ["scale", "pillbox", "mirror", "band"];

async function turnAndReset(page, block, turn) {
  const viewer = block.locator("model-viewer.ready");
  await viewer.waitFor();
  assert.equal(await viewer.evaluate(v => v.loaded && v.modelIsVisible && !v.inert), true);
  const el = await viewer.elementHandle();
  const initial = await viewer.evaluate(v => v.getCameraOrbit().theta);
  const angle = async (changed) => page.waitForFunction(([v, start, moved]) => {
    const difference = Math.abs(v.getCameraOrbit().theta - start);
    return moved ? difference > .06 : difference < .02;
  }, [el, initial, changed]);
  const reset = async () => {
    assert.equal((await turn.innerText()).trim(), "Reset view");
    await turn.press("Enter");
    await angle(false);
  };

  // Starting at Reset view, move past Play film and onto the viewer.
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  assert.ok(await viewer.evaluate(v => document.activeElement === v));
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await angle(true);
  await reset();
  await viewer.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await viewer.boundingBox();
  await page.mouse.move(x + .65 * width, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + .35 * width, y + height / 2, { steps: 10 });
  await page.mouse.up();
  await angle(true);
  await reset();
}

async function keepStill(page, block, turn, id) {
  await page.waitForFunction(b => b.textContent.includes("Retry 3D"), await turn.elementHandle());
  const still = block.locator(".model img");
  assert.ok(await still.isVisible());
  assert.ok(await still.evaluate(i => i.complete && i.naturalWidth > 0));
  assert.equal(await block.locator("model-viewer").count(), 0);
  assert.match(await block.locator("[role=status]").innerText(), /3D unavailable.*film/i);
  if (id !== "scale") return;
  await turn.tap();
  await block.locator("model-viewer").waitFor({ state: "attached" });
  await block.locator(".play").tap();
  const film = block.locator("video");
  await page.waitForFunction(v => v.ended || v.error, await film.elementHandle());
  assert.ok(await film.evaluate(v => v.ended && !v.error && v.currentTime === v.duration));
  assert.equal(await block.locator("[role=status]").innerText(), "");
}

async function visit(disabled) {
  const browser = await chromium.launch(disabled ? { args: ["--disable-webgl"] } : {});
  try {
    const options = disabled ? devices["Pixel 7"] : { viewport: { width: 1280, height: 900 } };
    const ctx = await browser.newContext({ ...options, serviceWorkers: "block", reducedMotion: "reduce" });
    const errors = [];
    await ctx.route("**/*", route => {
      const req = route.request();
      const url = new URL(req.url());
      if (["blob:", "data:"].includes(url.protocol)) return route.continue();
      if (url.origin === origin && ["GET", "HEAD"].includes(req.method())) return route.continue();
      errors.push("unexpected request");
      return route.abort();
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(35000);
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    await page.goto(origin + "/devices/notes");
    assert.equal(await page.locator("model-viewer").count(), 0);
    assert.equal(await page.evaluate(() => performance.getEntriesByType("resource")
      .some(e => /model-viewer|\.glb$/.test(e.name))), false);
    if (disabled) assert.equal(await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2")), false);
    for (const id of ids) {
      const block = page.locator("#" + id + " [data-gallery]");
      const turn = block.locator(".turn");
      await page.locator('.map a[href="#' + id + '"]').press("Enter");
      await page.waitForURL("**/devices/notes#" + id);
      if (disabled) {
        await turn.tap();
        await keepStill(page, block, turn, id);
      } else {
        await turn.press("Enter");
        await turnAndReset(page, block, turn);
      }
      console.log("TEST", browser.version(), disabled ? "still" : "keyboard and mouse", id, "pass");
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(await ctx.cookies(), []);
  } finally {
    await browser.close();
  }
}

await visit(true);
await visit(false);
