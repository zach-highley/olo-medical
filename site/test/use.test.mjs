import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { devices, exposure, family, studioFov } from "../tour.mjs";

const read = source => readFileSync(new URL("../public" + source, import.meta.url));
const html = read("/devices.html").toString();
const gallery = read("/devices/notes.html").toString();

test("four patient actions connect the home page, tour, and gallery", () => {
  const home = read("/index.html").toString();
  for (const device of devices) {
    for (const page of [html, home, gallery]) assert.ok(page.includes('src="' + device.home + '"'));
    const photo = read(device.home);
    assert.equal(photo.subarray(8, 12).toString(), "WEBP");
    assert.ok(photo.length < 275 * 1024, device.home);
    assert.ok(html.includes(device.headline));
    assert.ok(html.includes(device.photo));
    assert.ok(html.includes(device.detail));
    assert.ok(html.includes(device.lead));
    assert.ok(device.detail.split(" ").length <= 13);
    assert.ok(device.lead.split(" ").length <= 12);
  }
  assert.doesNotMatch(html + gallery, /see inside|cutaway|circuit board|components|exploded|sensors|electronics|carousel/i);
  assert.equal(html.match(/See it at home/g)?.length, 4);
  assert.match(html, /Concept · No call service/);
  assert.match(gallery, /An empty cup cannot tell us/);
  assert.match(html, /Example screens and voice/);
  assert.match(read("/about/index.html").toString(), /synthetic Scale voice/);
});

test("the sample reading requires a user action and matches the example shown", () => {
  assert.equal(html.match(/<audio /g)?.length, 1);
  assert.match(html, /<audio src="\/edition\/scale-example.mp3" preload="none"><\/audio>/);
  assert.match(html, /Hear an example, 163.5 pounds/);
  assert.match(html, /163.5 pounds/);
  assert.doesNotMatch(html, /autoplay|tel:|microphone|sendBeacon/i);
  const mp3 = read("/edition/scale-example.mp3");
  assert.ok(mp3.length < 60000 && mp3.length > 20000);
});

test("display overlays are local meshes with valid buffer ranges and indices", () => {
  for (const device of devices) {
    const glb = read(device.model);
    const size = glb.readUInt32LE(12);
    const doc = JSON.parse(glb.toString("utf8", 20, 20 + size));
    const surface = doc.nodes.filter(o => o.name === "Example display");
    assert.equal(surface.length, 1);
    const parts = doc.meshes[surface[0].mesh].primitives;
    assert.ok(parts.length >= 2);
    for (const part of parts) {
      const positions = doc.accessors[part.attributes.POSITION];
      const normals = doc.accessors[part.attributes.NORMAL];
      const indices = doc.accessors[part.indices];
      assert.equal(positions.count, normals.count);
      assert.ok(indices.max[0] < positions.count);
      assert.equal(indices.count % 3, 0);
      assert.equal(doc.materials[part.material].name, "Example pixels");
      for (const type of [positions, normals, indices]) {
        const span = doc.bufferViews[type.bufferView];
        assert.ok(span.byteOffset % 4 === 0 && span.byteOffset + span.byteLength <= glb.length - size - 28);
      }
    }
  }
});

test("camera fits every vertex at every rotation, including portrait screens", () => {
  for (const { id, model, aim, distance } of devices) {
    const glb = read(model);
    const size = glb.readUInt32LE(12);
    const doc = JSON.parse(glb.toString("utf8", 20, 20 + size));
    // The cone from the eye to the image edges contains this sphere.
    const radius = distance * Math.sin(studioFov * Math.PI / 360);
    let furthest = 0;
    for (const node of doc.nodes) {
      assert.ok(!node.matrix && !node.rotation && !node.scale && !node.translation);
      for (const part of doc.meshes[node.mesh].primitives) {
        const positions = doc.accessors[part.attributes.POSITION];
        const view = doc.bufferViews[positions.bufferView];
        assert.equal(positions.componentType, 5126);
        assert.equal(positions.type, "VEC3");
        const start = 28 + size + (view.byteOffset || 0) + (positions.byteOffset || 0);
        for (let i = 0; i < positions.count; i++) {
          const p = start + i * (view.byteStride || 12);
          furthest = Math.max(furthest, Math.hypot(
            glb.readFloatLE(p) - aim[0], glb.readFloatLE(p + 4) - aim[1], glb.readFloatLE(p + 8) - aim[2],
          ));
        }
      }
    }
    assert.ok(furthest > radius * 0.8 && furthest < radius * 0.99, id);
    assert.ok(html.includes(`camera-target="${aim.map(t => t + "m").join(" ")}"`));
    for (const page of [html, gallery]) assert.ok(page.includes(`exposure="${exposure[id]}"`));
  }
});

test("each film starts with metadata and fits within two megabytes", () => {
  for (const { film } of [family, ...devices]) {
    const bytes = read(film);
    const header = bytes.indexOf("moov");
    assert.ok(header > 0 && header < bytes.indexOf("mdat"), film);
    assert.ok(bytes.length < 2_000_000, film);
  }
});

test("the missing device page still offers a way home and stays out of search", () => {
  const page = read("/devices/404.html").toString();
  assert.match(page, /<meta name="robots" content="noindex, nofollow">/);
  assert.ok(page.includes('href="/"') && page.includes('href="/devices"'));
  assert.ok(page.includes('src="' + family.still + '"'));
  assert.doesNotMatch(page, /<model-viewer|<video/);
});
