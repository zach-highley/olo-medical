// TEST only. Visit public pages in a new browser. Never choose a sign-in method.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const app = "https://app.olomedical.com";
const pages = ["/family/", "/signin", "/privacy", "/about"];
const assets = ["/app.css", "/signin.css", "/google-g.svg", "/info.css"];
const screens = [[390, 760, 100], [320, 568, 200], [568, 320, 150]];

async function measure(page, scale) {
  return page.evaluate(async percent => {
    const root = document.documentElement;
    root.style.fontSize = percent + "%";
    await document.fonts.ready;
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    const controls = [...document.querySelectorAll("a,button,summary")]
      .map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
    const heading = document.querySelector("h1").firstChild;
    const word = /Welcome/.exec(heading.textContent);
    const range = document.createRange();
    if (word) {
      range.setStart(heading, word.index);
      range.setEnd(heading, word.index + word[0].length);
    }
    return {
      count: controls.length,
      shortest: Math.floor(Math.min(...controls.map(r => r.height))),
      fits: root.scrollWidth <= innerWidth + 1 && controls.every(r => r.left >= -0.5 && r.right <= innerWidth + 1),
      body: parseFloat(getComputedStyle(document.body).fontSize),
      welcomeLines: word ? range.getClientRects().length : 0,
    };
  }, scale);
}

for (const [engine, profile] of [["webkit", "iPhone 13"], ["chromium", "Pixel 7"]]) {
  const browser = await pw[engine].launch();
  try {
    const page = await browser.newPage({ ...pw.devices[profile], serviceWorkers: "block" });
    const errors = [], signedOut = [];
    page.setDefaultTimeout(16000);
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", res => {
      if (res.url() === app + "/v1/family") signedOut.push(res.status());
      else if (res.status() >= 400) errors.push(res.status());
    });
    await page.route("**/*", route => {
      const req = route.request(), url = new URL(req.url());
      const file = req.method() === "GET" && (pages.includes(url.pathname) ||
        assets.includes(url.pathname) || /^\/(family|brand)\//.test(url.pathname));
      const status = req.method() === "POST" && url.pathname === "/v1/family" &&
        req.postData() === JSON.stringify({ op: "state" });
      if (url.origin === app && !url.search && (file || status)) return route.continue();
      errors.push("Unexpected request");
      return route.abort();
    });
    await page.goto(app + pages[0]);
    const signIn = page.getByRole("link", { name: /^Sign in/ });
    await signIn.waitFor();
    const links = [signIn, ...["Privacy", "About Olo"].map(name => page.getByRole("link", { name, exact: true }))];
    for (const [i, path] of pages.entries()) {
      await page.waitForURL(app + path);
      await page.locator("h1").waitFor();
      for (const [width, height, scale] of screens) {
        await page.setViewportSize({ width, height });
        const m = await measure(page, scale);
        console.log(JSON.stringify({ type: "TEST", engine, version: browser.version(), profile, path, width, height, scale, ...m }));
        assert.ok(m.fits && m.count && m.shortest >= 48 && m.body >= 16 * scale / 100);
        if (path === "/signin") assert.equal(m.welcomeLines, 1);
        if (i === 0 && engine === "webkit") assert.ok((await signIn.boundingBox()).height >= 54);
      }
      if (links[i]) await links[i].tap();
    }
    for (const path of pages.slice(0, -1).reverse()) {
      await page.goBack();
      await page.waitForURL(app + path);
    }
    await signIn.waitFor();
    assert.ok(signedOut.length && signedOut.every(status => status === 401));
    assert.deepEqual(errors, []);
    console.log("TEST", profile, "returned to Family while signed out");
  } finally {
    await browser.close();
  }
}
