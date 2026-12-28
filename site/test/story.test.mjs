import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";

const bytes = path => readFileSync(new URL("../public/" + path, import.meta.url));
const html = bytes("devices.html").toString();
const stem = "devices/media/film/five-fifteen";

test("the story connects two homes and compares both stages of care", () => {
  for (const phrase of ["North Carolina", "San Francisco", "8:15", "5:15", "Before Olo", "After Olo",
    "Before surgery", "Two days home", "heart bypass", "Help me follow up", "Messages",
    "Olo Heart is in private testing", "Only his text", "No remote monitoring", "Family view", "Concept only"]) {
    assert.ok(html.includes(phrase), phrase);
  }
  assert.ok(html.indexOf("San Francisco") < html.indexOf('id="band"'));
  const ask = "Could you help me follow up on a call and make sure I have the next step written down?";
  assert.ok(html.includes(ask));
  assert.match(html, /Her phone · San Francisco/);
  assert.match(html, /Dad · North Carolina/);
  assert.ok(bytes("for/patients/index.html").toString().includes(ask));
  assert.match(html, /href="\/heart\/#check-in"/);
  assert.match(html, /href="\/for\/patients\/#family"/);
});

test("a visitor can read the entire narrated story without audio or scripts", () => {
  const cues = bytes(stem + ".vtt").toString().trim().split("\n\n");
  assert.equal(cues.shift(), "WEBVTT");
  const text = html.replace(/\s+/g, " ");
  assert.ok(cues.length >= 20);
  let at = 0;
  for (const cue of cues) {
    const [line, ...words] = cue.split("\n");
    const [start, end] = line.split(" --> ").map(t => Number(t.replace(/^00:00:/, "")));
    assert.ok(start >= at && end > start && end <= 51);
    at = end;
    assert.ok(text.includes(words.join(" ")), words.join(" "));
  }
  assert.ok(at >= 50);
  assert.match(html, /<track kind="captions"[^>]+ default>/);
  assert.match(html, /data-cc aria-pressed="false" aria-label="English captions"/);
  assert.ok(html.includes('href="/' + stem + '.mp4"'));
  const video = bytes(stem + ".mp4");
  assert.ok(video.length < 8_000_000);
  assert.ok(video.indexOf("moov") > 0 && video.indexOf("moov") < video.indexOf("mdat"));
  assert.ok(video.includes("mp4a") && video.includes("avc1"));
});

test("the comparison and the fictional family view keep personal information off this page", () => {
  const code = bytes("devices/site.js").toString();
  assert.doesNotMatch(html + code, /tel:|sms:|<input|<textarea|postMessage|fetch\(|localStorage|sessionStorage|document\.cookie|sendBeacon|getUserMedia|XMLHttpRequest|WebSocket/i);
  assert.doesNotMatch(bytes("index.html").toString(), /See all four in 3D/);
  assert.doesNotMatch(bytes("wristband/index.html").toString(), /Turn the model/);
  assert.match(bytes("about/index.html").toString(), /footage/i);
});
