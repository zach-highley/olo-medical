// TEST the real path from the two public websites to the signed-out Family screen.
// Empty contexts only. Stop before sign-in. No accounts, notifications or personal details.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "@playwright/test");
const app = "https://app.olomedical.com";
const begin = app + "/family/";
const steps = ["Get alerts", "Allow a test alert", "Olo Family on the web", "Share my alerts",
               "Check code", "Allow family alerts", "Accept alerts", "Family alerts are on",
               "My record", "Olo Heart", "Save check-in"];
const scenarios = [
  ["chromium", "Pixel 7", "olomedical.com"],
  ["webkit", "iPhone 13", "www.olomedical.com"],
  ["chromium", null, "www.olomedical.com"],
  ["webkit", null, "olomedical.com"],
];

for (const [engine, profile, host] of scenarios) {
  const origin = "https://" + host;
  const browser = await pw[engine].launch();
  try {
    const settings = profile ? pw.devices[profile] : { viewport: { width: 1280, height: 800 } };
    const page = await browser.newPage({ ...settings, reducedMotion: "reduce", serviceWorkers: "block" });
    const ios = profile === "iPhone 13";
    const act = async link => profile ? link.tap() : link.press("Enter");
    const errors = [], replies = [];
    page.setDefaultTimeout(16000);
    page.on("pageerror", e => errors.push(e.name));
    page.on("response", r => {
      if (r.url() === app + "/v1/family") replies.push(r.status());
      else if (r.status() >= 400) errors.push(r.status());
    });
    await page.route("**/*", route => {
      const r = route.request(), url = new URL(r.url());
      if (["data:", "blob:"].includes(url.protocol)) return route.continue();
      const publicPage = url.origin === origin && !url.pathname.startsWith("/founders");
      const entry = url.origin === app && !url.search &&
          (/^\/(family|brand)\//.test(url.pathname) || url.pathname === "/app.css");
      const status = r.url() === app + "/v1/family" && r.method() === "POST" &&
          r.postData() === JSON.stringify({ op: "state" });
      if ((r.method() === "GET" && (publicPage || entry)) || status) return route.continue();
      errors.push("Unexpected request");
      return route.abort();
    });
    await page.goto(origin + "/#example");
    assert.equal(await page.locator("h2", { hasText: "Coffee" }).count(), 1);
    await act(page.getByRole("link", { name: "How family alerts work" }));
    await page.waitForURL(origin + "/devices#family");
    await page.locator("#family").waitFor();
    await act(page.locator("#family summary", { hasText: "How to connect" }));
    const instructions = await page.locator("#family details[open]").innerText();
    assert.doesNotMatch(instructions, /Family and visits/);
    let last = -1;
    for (const step of steps) {
      last = instructions.indexOf(step, last + 1);
      assert.ok(last >= 0, step);
    }
    const link = page.getByRole("link", { name: "Open Family alerts" });
    assert.equal(await link.getAttribute("href"), begin);
    assert.equal(await link.getAttribute("rel"), "noreferrer");
    await act(link);
    await page.waitForURL(begin);
    const heading = ios ? "Add Olo to your Home Screen" : "Stay close from afar";
    await page.getByRole("heading", { name: heading }).waitFor();
    if (ios) assert.match(await page.locator("main").innerText(), /Share, then Add to Home Screen/);
    assert.equal(await page.getByRole("link", { name: /^Sign in/ }).getAttribute("href"), "/signin");
    assert.equal(await page.evaluate(() => document.referrer), "");
    assert.equal(await page.locator("link[rel=manifest]").getAttribute("href"), "/family/app.webmanifest");
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.deepEqual(replies, [401]);
    assert.deepEqual(errors, []);
    assert.deepEqual(await page.context().cookies(), []);
    console.log(JSON.stringify({ type: "TEST", engine, version: browser.version(), profile: profile || "desktop",
      host, steps: steps.length, heading, signedOut: replies[0], emptyReferrer: true, stoppedBeforeLogin: true }));
  } finally {
    await browser.close();
  }
}
