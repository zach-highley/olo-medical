// TEST the public journey using accessible roles and names. This does not run VoiceOver.
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const origin = "https://olomedical.com";
const examples = ["Band", "Scale", "Pill Box", "Mirror"];
const titles = ["Help with a call", "Help me follow up", "Help with my wristband", "Keep me company"];

async function visit(browser, engine, device) {
  const context = await browser.newContext({
    ...(device ? pw.devices[device] : { viewport: { width: 1280, height: 800 } }),
    reducedMotion: "reduce", serviceWorkers: "block",
  });
  const errors = [];
  try {
    await context.route("**/*", route => {
      const req = route.request(), url = new URL(req.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      const pagePath = ["/devices", "/for/patients/"].includes(url.pathname);
      const asset = /^\/(?:devices|assets|heart|voice|edition)\/.+\.(?:webp|jpg|png|svg|woff2|css|m?js|mp3|mp4|vtt)$/.test(url.pathname);
      const shared = /^\/(?:(?:site|nav|care|journey|band-tour)\.css|(?:nav|listen|patient)\.js)$/.test(url.pathname);
      if (req.method() === "GET" && url.origin === origin && (!url.search || (url.search === "?cut=bd9a6289c8a5" && /^\/devices\/media\/(?:img\/together\.webp|film\/coffee(?:-phone)?\.(?:mp4|vtt))$/.test(url.pathname))) &&
          (pagePath || asset || shared)) return route.continue();
      errors.push("Unexpected request");
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(13500);
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.status()); });
    const find = (name, role = "button") => page.getByRole(role, { name, exact: true });
    const use = async control => {
      if (device) await control.tap();
      else {
        await control.scrollIntoViewIfNeeded();
        await control.press("Enter");
      }
    };
    const response = page.waitForResponse(origin + "/devices/site.js");
    await page.goto(origin + "/devices");
    const scriptSHA256 = createHash("sha256").update(await (await response).body()).digest("hex");
    const watch = find("Watch their story 1:00");
    await use(watch);
    const film = find("Coffee at eight, a fictional story", "dialog");
    await film.waitFor();
    const captions = find("English captions");
    await page.getByRole("button", { name: "English captions", pressed: true }).waitFor();
    for (const pressed of [false, true]) {
      await use(captions);
      await page.getByRole("button", { name: "English captions", pressed }).waitFor();
    }
    await use(find("Close film"));
    await film.waitFor({ state: "hidden" });
    if (!device) assert.ok(await watch.evaluate(el => el === document.activeElement));

    for (const name of ["Before Olo", "After Olo"]) {
      await use(find(name));
      await page.getByRole("button", { name, pressed: true }).waitFor();
    }
    const family = find("A reason to call.", "region");
    await family.waitFor();
    assert.match(await family.innerText(), /His readings stay private/);
    assert.equal(await find("Open Family alerts", "link").getAttribute("href"), "https://app.olomedical.com/family/");
    const guide = family.locator("summary", { hasText: "How to connect" });
    await use(guide);
    assert.match(await family.innerText(), /Allow family alerts/);
    assert.match(await family.innerText(), /Accept alerts/);
    await use(guide);
    await use(find("Play app recording"));
    await page.waitForFunction(() => document.querySelector("#family video").currentTime > .2);
    await use(find("Pause app recording"));
    await find("Play app recording").waitFor();

    for (const item of examples) {
      const play = find("Play Olo " + item + " example");
      await use(play);
      await page.waitForFunction(() => [...document.querySelectorAll(".routine video")]
        .some(v => !v.paused && v.currentTime > .2));
      await use(find("Pause Olo " + item + " example"));
      await play.waitFor();
      if (!device) assert.ok(await play.evaluate(el => el === document.activeElement));
      await find("Olo " + item + " design and limits", "link").waitFor();
    }
    await use(family.locator("summary", { hasText: "Prefer a text?" }));
    await use(find("Try a sample text", "link"));
    await page.waitForURL(origin + "/for/patients/#family");
    const next = find("Another example");
    await next.waitFor();
    const box = page.locator("#family [aria-live=polite]");
    const initial = await box.ariaSnapshot();
    assert.deepEqual(titles.filter(label => initial.includes(label)), [titles[0]]);
    for (const title of [...titles.slice(1), titles[0]]) {
      await use(next);
      const text = await box.ariaSnapshot();
      assert.deepEqual(titles.filter(label => text.includes(label)), [title]);
    }
    assert.equal((await context.cookies()).length, 0);
    assert.deepEqual(errors, []);
    console.log("TEST", JSON.stringify({ engine, profile: device || "desktop", scriptSHA256,
      input: device ? "tap" : "Enter", captions: true, examples, draftOrder: [...titles, titles[0]] }));
  } finally {
    await context.close();
  }
}

for (const engine of ["webkit", "chromium"]) {
  const browser = await pw[engine].launch();
  try {
    await visit(browser, engine, null);
    await visit(browser, engine, engine === "webkit" ? "iPhone 13" : "Pixel 7");
  } finally {
    await browser.close();
  }
}
