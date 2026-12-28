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
  for (const path of ["/join/", "/join/heart/", "/join/olo/", "/edition/site.css"]) {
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
