import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { devices, family, mediaPaths } from "../tour.mjs";

const pub = (path) => fileURLToPath(new URL(`../public${path}`, import.meta.url));
const html = readFileSync(pub("/devices.html"), "utf8");
const gallery = readFileSync(pub("/devices/notes.html"), "utf8");
const count = (dir, ext) => readdirSync(pub(dir)).filter((name) => name.endsWith(ext)).length;

test("every film, still and model on the page is in the folder, and nothing extra", () => {
  assert.equal(new Set(mediaPaths).size, mediaPaths.length);
  for (const path of mediaPaths) assert.ok(existsSync(pub(path)), path);
  const on = (ext) => mediaPaths.filter((path) => path.endsWith(ext)).length;
  assert.equal(count("/devices/media/models", ".glb"), on(".glb"));
  assert.equal(count("/devices/media/film", ".mp4"), on(".mp4"));
  assert.equal(count("/devices/media/film", ".vtt"), on(".vtt"));
  assert.equal(count("/devices/media/film", ".jpg"), on(".jpg"));
  assert.equal(count("/devices/media/img", ".webp"), mediaPaths.filter(s => s.startsWith("/devices/media/img/")).length);
  assert.equal(count("/devices/media/motion", ".webp"), devices.length * 9 + 1);
});

test("the story shows each routine and leaves every model and original film in the gallery", () => {
  for (const device of devices) {
    assert.ok(html.includes(`id="${device.id}"`), device.id);
    assert.ok(html.includes('src="' + device.routine + '"'), device.routine);
    assert.ok(gallery.includes('src="' + device.model + '"'), device.model);
    assert.ok(gallery.includes('src="' + device.film + '"'), device.film);
  }
});

test("every file the page loads is on this site and exists", () => {
  const refs = [...html.matchAll(/\b(?:src|poster)="([^"]+)"/g), ...html.matchAll(/<link[^>]+href="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((ref) => ref !== "https://olomedical.com/devices");
  assert.ok(refs.length > 20);
  for (const ref of refs) {
    if (ref === "/nav.js") continue; // Same-origin navigation shared by every signed-out route.
    assert.ok(ref.startsWith("/devices/") || ref === "/edition/site.css" || ref === "/edition/scale-example.mp3" || devices.some(d => d.home === ref), `unexpected asset: ${ref}`);
    assert.ok(existsSync(pub(ref)), `missing: ${ref}`);
  }
});

test("the story separates the app and the unbuilt concepts and asks search engines to skip it", () => {
  assert.ok(html.includes("These four designs haven’t been built or tested. They’re not for sale."));
  assert.ok(html.includes('<meta name="robots" content="noindex, nofollow">'));
  assert.match(readFileSync(pub("/_headers"), "utf8"), /X-Robots-Tag: noindex, nofollow/);
  // No crawler file of our own: the Olo Medical site's answer is passed through,
  // so crawlers can fetch a page and read the noindex header on it.
  assert.ok(!existsSync(pub("/robots.txt")));
});

test("a film request for part of the file gets the right bytes", async () => {
  const { byteRange } = await import("../range.mjs");
  assert.deepEqual(byteRange("bytes=0-1", 100), { start: 0, end: 1 });
  assert.deepEqual(byteRange("bytes=90-", 100), { start: 90, end: 99 });
  assert.deepEqual(byteRange("bytes=-10", 100), { start: 90, end: 99 });
  assert.deepEqual(byteRange("bytes=50-500", 100), { start: 50, end: 99 });
  assert.equal(byteRange("bytes=100-", 100), "unsatisfiable");
  assert.equal(byteRange("bytes=-0", 100), "unsatisfiable");
  assert.equal(byteRange("bytes=0-1,5-6", 100), null);
  assert.equal(byteRange(null, 100), null);
});

function transparentWebP(path, width, height) {
  const bytes = readFileSync(pub(path));
  assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8X", path);
  assert.ok(bytes[20] & 0x10, `${path} needs alpha`);
  assert.equal(bytes.readUIntLE(24, 3) + 1, width, path);
  assert.equal(bytes.readUIntLE(27, 3) + 1, height, path);
}

test("each device has a film and 64 transparent square frames, eight to a sheet", () => {
  transparentWebP(family.hero, 1600, 1000);
  for (const d of devices) {
    assert.ok(html.includes(`href="#${d.id}"`));
    assert.ok(gallery.includes(`href="${d.film}"`));
    assert.ok(d.orbit.length === 6 && d.orbit.every(Number.isFinite));
    transparentWebP(d.hero, 864, 864);
    for (let i = 0; i < 8; i++) {
      transparentWebP(`/devices/media/motion/${d.id}-turn-${i}.webp`, 4 * 864, 2 * 864);
    }
  }
});

test("the family film has no model dependency and each short has a fallback", () => {
  assert.doesNotMatch(html, /model-viewer|\.glb|media\/motion|<canvas|Drag to turn|Play 3D/);
  assert.equal(html.match(/<dialog /g)?.length, 1);
  assert.equal(html.match(/muted playsinline preload="none"/g)?.length, devices.length + 1);
  assert.equal(html.match(/<video /g)?.length, devices.length + 3);
  for (const { home, routine } of devices) {
    assert.ok(html.includes('src="' + home + '"'));
    assert.ok(html.includes('href="' + routine + '"'));
  }
});

test("tour keeps every prototype chapter, status link and a non-scrolling alternative", () => {
  const notes = readFileSync(pub("/devices/notes.html"), "utf8");
  for (const id of ["record", "status", "help", ...devices.map(d => d.id)]) {
    assert.ok(html.includes(`href="/devices/notes#${id}"`));
    assert.ok(notes.includes(`id="${id}"`));
  }
  assert.ok(notes.includes('href="/devices"'));
  assert.ok(html.includes("Concept · No call service"));
  assert.doesNotMatch(html, /call 911|no phone needed|emergency service/i);
  assert.ok(html.includes('href="/wristband/"'));
});
