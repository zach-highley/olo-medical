import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { devices, family } from "../content.mjs";

const file = (p) => readFileSync(new URL("../public/" + p, import.meta.url));
const html = file("devices/notes.html").toString();
const css = ["notes", "gallery"].map(name => file("devices/" + name + ".css")).join("\n");
const script = file("devices/notes.js").toString();

test("all chapter, menu, skip and return links have a unique target", () => {
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), ([, id]) => id);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(target), target);
  for (const [, target] of html.matchAll(/aria-labelledby="([^"]+)"/g)) assert.ok(ids.includes(target), target);
  assert.equal(html.match(/<h1 /g)?.length, 1);
  for (const { id, status, figures, question } of devices) {
    assert.ok(html.includes(`class="pin pin-${id}" href="#${id}"`));
    assert.ok(html.includes(status));
    assert.ok(html.includes(question));
    for (const [value, label] of figures) assert.ok(html.includes(`<dt>${label}</dt><dd>${value}</dd>`));
  }
});

test("local fonts, scripts and media only, with no submission, storage or motion on entry", () => {
  assert.doesNotMatch(html, /<(form|input|textarea|iframe|object|embed)\b|\b(autoplay|loop|auto-rotate|srcset)=?/i);
  assert.doesNotMatch(script, /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|cookie|sessionStorage|localStorage|indexedDB)\b/);
  assert.doesNotMatch(css, /@import|https?:|animation:/);
  const fonts = Array.from(css.matchAll(/url\(([^)]+)\)/g), ([, path]) => path);
  assert.equal(fonts.length, 2);
  for (const path of fonts) {
    assert.match(path, /^brand\/type\/[a-z\d-]+\.woff2$/);
    assert.ok(file("devices/" + path).length);
  }
  assert.equal(html.match(/<script\b/g)?.length, 1);
  assert.match(html, /<script type="module" src="\/devices\/notes\.js"><\/script>/);
  assert.match(script, /import\("\.\/vendor\/model-viewer\.min\.js"\)/);
  assert.ok(file("devices/vendor/model-viewer.min.js").length);
  assert.equal(html.match(/<template>\s*<model-viewer /g)?.length, devices.length);
  for (const d of [family, ...devices]) {
    assert.ok(html.includes(`src="${d.still}"`));
    assert.ok(html.includes(`preload="none" src="${d.film}" poster="${d.poster}"`));
    assert.ok(html.includes(d.filmAlt));
  }
});

test("every supplied model is self-contained and needs no external decoder", () => {
  for (const { model } of devices) {
    const b = file(model.slice(1));
    assert.equal(b.toString("ascii", 0, 4), "glTF");
    assert.equal(b.readUInt32LE(4), 2);
    assert.equal(b.readUInt32LE(8), b.length);
    assert.equal(b.toString("ascii", 16, 20), "JSON");
    const info = JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12)));
    for (const r of [...info.buffers, ...(info.images || [])]) assert.equal(r.uri, undefined, model);
    for (const e of info.extensionsUsed || []) assert.equal(e, "KHR_materials_transmission", model);
  }
});

test("disclosures, call limits, cup and photo limits stay with the relevant designs", () => {
  const body = html.split("<body>")[1];
  assert.equal(body.match(/Nothing on this page has been built, tested or offered for sale\./g)?.length, 2);
  assert.match(body, /computer renders of earlier designs/);
  assert.match(body, /No custom circuit board is ready to order/);
  const paths = body.match(/<p>[^<]*(?:monitoring centre|help line)[^<]*<\/p>/gi);
  assert.ok(paths?.length);
  for (const p of paths) {
    assert.match(p, /Holding the help button through the countdown calls 911 directly/);
    assert.match(p, /Automatic events never dial 911/);
    assert.match(p, /cancel.*location.*monitoring centre.*named contacts/);
  }
  assert.match(body, /empty cup cannot tell us whether someone took the pills/);
  assert.match(body, /stand would make no assessment/);
  assert.doesNotMatch(html, /surgery|post[- ]?discharge|recovery/i);
  assert.match(body, /The call path is a proposal/);
  assert.match(body, /pill box and proposed calling features need separate review/);
  assert.equal(body.match(/<\/figcaption>\s*<\/figure>/g)?.length, devices.length + 1);
  const band = body.split('id="band"')[1].split("</section>")[0];
  assert.doesNotMatch(band, /surgery|recovery|blood pressure|patient|\d+ h(?:ours?)?\b/i);
});
