import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { routes, speech } from "../edition/prepare.mjs";

function file(path) {
  return new URL("../public" + path + (path.endsWith("/") ? "index.html" : ""), import.meta.url);
}
const read = path => readFileSync(file(path), "utf8");

test("only the reviewed public documents receive the common navigation", () => {
  assert.equal(routes.length, 15);
  assert.ok(!existsSync(file("/founders/")));
  for (const path of routes) {
    assert.doesNotMatch(path, /founder/i);
    const html = read(path);
    assert.equal(html.match(/<h1\b/g)?.length, 1, path);
    assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
    assert.ok(html.includes(`rel="canonical" href="https://olomedical.com${path}"`));
    assert.ok(!html.includes('property="og:url" content="https://preview.'));
    assert.equal(html.match(/href="\/edition\/site.css"/g)?.length, 1, path);
    assert.ok(html.includes('href="https://github.com/zach-highley/olo-medical"'));
    assert.ok(html.includes('href="/devices"'));
    assert.ok(html.includes('href="/wristband/"'));
    assert.equal(html.includes("data-speak>") || html.includes("data-speak "), speech.has(path), path);
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), path);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size, path);
  }
});

test("microphone access stays limited to the four existing voice practice documents", () => {
  const rules = read("/_headers").trim().split(/\n\n+/);
  for (const path of routes) {
    const rule = rules.find(block => block.startsWith(path + "\n"));
    assert.ok(rule, path);
    assert.ok(rule.includes("microphone=" + (speech.has(path) ? "(self)" : "()")), path);
    assert.match(rule, /camera=\(\)/);
    assert.match(rule, /geolocation=\(\)/);
    assert.match(rule, /form-action 'none'/);
    assert.match(rule, /script-src 'self';/);
  }
});

test("the offline setup worker pins the actual setup pages and stylesheet", () => {
  const worker = read("/join/offline.js");
  const files = JSON.parse(worker.match(/const fingerprints = (\{[\s\S]*?\n\})/)[1]);
  for (const path of ["/join/", "/join/heart/", "/join/olo/", "/edition/site.css", "/edition/pages.css", "/edition/showcase.js"]) {
    assert.equal(createHash("sha256").update(readFileSync(file(path))).digest("hex"), files[path]);
  }
  assert.ok(Object.keys(files).every(path => !/founder|devices|voice|\?/.test(path)));
});

test("designs and wristband explanations stay accessible as plain links", () => {
  const home = read("/");
  const guide = read("/wristband/");
  for (const id of ["band", "scale", "pillbox", "mirror"]) {
    assert.ok(home.includes(`href="/devices#${id}"`));
    assert.ok(home.includes(`id="design-${id}"`));
  }
  for (const field of ["pulse", "oxygen", "clock"]) {
    assert.ok(guide.includes(`href="#read-${field}"`));
    assert.ok(guide.includes(`id="read-${field}"`));
  }
  assert.match(guide, /no working call service/);
  assert.match(guide, /It can be inaccurate/);
  assert.match(guide, /id="messages"/);
});

test("each public document and asset has exactly one policy rule even on a merging CDN", async () => {
  const { readdirSync } = await import("node:fs");
  const { join, relative } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const root = new URL("../public/", import.meta.url);
  const blocks = read("/_headers").trim().split(/\n\n+/);
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || entry.name === "_headers") continue;
    const path = ("/" + relative(fileURLToPath(root), join(entry.parentPath, entry.name)))
      .replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    const rules = blocks.filter(rule => {
      const key = rule.split("\n")[0];
      return key.endsWith("*") ? path.startsWith(key.slice(0, -1)) : path === key;
    });
    assert.equal(rules.length, 1, path);
    for (const field of ["Permissions-Policy", "Content-Security-Policy", "X-Robots-Tag"]) {
      assert.equal(rules[0].split(field + ":").length, 2, path);
    }
    assert.equal(rules[0].includes("microphone=(self)"), speech.has(path), path);
  }
});

const published = [...routes, "/devices", "/devices/notes", "/devices/404"];
const idsOn = route => [...read(route.endsWith("/") ? route : route + ".html").matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);

test("the main menu, wordmark, setup action and footer stay in the same order on all 17 routes and the error page", () => {
  const frame = html => {
    const mast = html.match(/<div class="olo-bar">[\s\S]+?<\/div>/)[0];
    const footer = html.match(/<footer class="olo-foot">[\s\S]+?<\/footer>/)[0];
    assert.ok(mast.includes('aria-controls="menu"'));
    assert.equal(mast.match(/<a /g).length, 7);
    return [mast.replaceAll(/ aria-current="[^"]+"/g, ""), footer];
  };
  const expected = frame(read("/heart/"));
  for (const path of published) {
    const source = read(path.endsWith("/") ? path : path + ".html");
    assert.deepEqual(frame(source), expected, path);
    assert.equal(source.match(/<script defer src="\/nav.js"/g)?.length, 1);
    assert.equal(idsOn(path).length, new Set(idsOn(path)).size);
  }
});

test("links to reading explanations, films, print steps and resources all have targets", () => {
  const pages = new Map(published.map(p => [p, idsOn(p)]));
  for (const path of published) {
    const source = read(path.endsWith("/") ? path : path + ".html");
    for (const [, href] of source.matchAll(/href="([\/#][^"]*#[^"]+|#[^"]+)"/g)) {
      const target = new URL(href, "https://olomedical.com" + path);
      if (pages.has(target.pathname)) assert.ok(pages.get(target.pathname).includes(target.hash.slice(1)), href);
    }
  }
});

test("home offers voice and example interaction, with institutional modeling on its own page", () => {
  const start = read("/");
  assert.ok(start.includes('class="try-options"'));
  for (const key of ["example-call", "example-chat", "practice", "listen-home"]) assert.ok(idsOn("/").includes(key));
  assert.match(start, /Nothing is sent/);
  assert.doesNotMatch(start, /data-budget|data-example-case|value\.mjs|circuit board|readmitted in/i);
  assert.match(read("/for/hospitals/"), /data-example-case/);
  assert.match(read("/for/hospitals/"), /data-budget/);
  assert.match(read("/wristband/"), /id="accuracy"/);
  assert.doesNotMatch(read("/edition/showcase.js"), /fetch\(|XMLHttpRequest|sendBeacon|localStorage|document\.cookie/);
});

test("the hospital exercise has a spoken alternative when scripts are unavailable", () => {
  const exercise = read("/for/hospitals/rehearsal/");
  assert.ok(exercise.includes('<section class="without-cases stack">'));
  assert.ok(exercise.includes('href="#nurse">Use the four questions'));
  assert.ok(exercise.includes("Leave out any real patient details."));
  assert.ok(read("/edition/pages.css").includes("[data-workbench][hidden] + .without-cases"));
});
