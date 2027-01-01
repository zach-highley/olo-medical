import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const bytes = path => readFileSync(new URL("../public/" + path, import.meta.url));
const html = bytes("devices.html").toString();
const stem = "devices/media/film/coffee";

test("the story connects two homes and compares both stages of care", () => {
  for (const phrase of ["North Carolina", "San Francisco", "8:15", "5:15", "Before Olo", "After Olo",
    "Before surgery", "Four days home", "heart bypass", "Help me follow up", "Messages",
    "Olo Heart is in private testing", "Only his text", "No remote monitoring", "Family view", "Concept only"]) {
    assert.ok(html.includes(phrase), phrase);
  }
  assert.ok(html.indexOf("San Francisco") < html.indexOf('id="band"'));
  const ask = "Can you help me follow up on my call?";
  assert.ok(html.includes(ask));
  assert.match(html, /Her phone · San Francisco/);
  assert.match(html, /Dad · North Carolina/);
  assert.match(bytes("for/patients/index.html").toString(), /id="family"/);
  assert.match(html, /href="\/heart\/#check-in"/);
  assert.match(html, /href="\/for\/patients\/#family"/);
});

test("the homepage offers the same film and keeps the practice call on Heart", () => {
  const home = bytes("index.html").toString();
  const once = page => page.match(/<dialog [^>]*class="cinema">[\s\S]*?<\/dialog>/)[0];
  assert.equal(once(home).replace("/devices#transcript", "#transcript"), once(html));
  assert.match(home, /data-watch data-portrait="\/devices\/media\/film\/coffee-phone\.mp4\?cut=[0-9a-f]{12}"/);
  assert.match(home, /href="\/devices\/media\/film\/coffee\.mp4\?cut=[0-9a-f]{12}" data-watch/);
  assert.match(home, /5:15 am[.]<br>Coffee[?]/);
  assert.match(home, /Fictional story · Family alerts are a concept/);
  assert.match(html.split('id="headline"')[0], /Fictional story · Family alerts are a concept/);
  assert.match(html, /No remote monitoring or automatic alerts/);
  assert.doesNotMatch(html, /Mia picks up|Share once|check-in in the film/);
  assert.doesNotMatch(once(home), /autoplay|preload="auto"/);
  assert.match(bytes("heart/index.html").toString(), /src="\/assets\/the-call.mp4"/);
  assert.match(home, /href="#example-call"/);
  assert.match(home, /href="#example-chat"/);
});

test("both videos, the dialogue, poster and direct links share a content version", () => {
  const parts = [stem + ".mp4", stem + "-phone.mp4", stem + ".vtt", "devices/media/img/together.webp"];
  const hash = createHash("sha256");
  for (const asset of parts) hash.update(bytes(asset));
  const cut = "?cut=" + hash.digest("hex").slice(0, 12);
  for (const page of [html, bytes("index.html").toString()]) {
    const found = Array.from(page.matchAll(/(?:href|src|data-portrait)="\/(devices\/media\/(?:film\/coffee|img\/together)[^"]*)"/g), m => m[1]);
    assert.equal(found.length, 6);
    assert.deepEqual(new Set(found), new Set(parts.map(part => part + cut)));
  }
});

test("readers can follow the calls, the missed coffee and the visit without sound", () => {
  const scene = html.split('<details id="transcript">')[1].split("</details>")[0];
  const beats = ["Before his heart bypass", "Five fifteen.", "You want me getting these alerts?",
    "Allow alerts", "Yeah. I do.", "Day four at home", "Somewhat worse", "Tired",
    "3.5 pounds", "higher pulse", "[Mia’s phone pings]", "Call Dad", "Hey, hon.",
    "I just got a ping", "I don’t hear your grinder.", "Had to sit down.", "Want me to call your team?",
    "Could you call him?", "I’ll call him now.", "Can you come in this morning?", "Save call",
    "I can get a ride.", "The next morning", "How are you feeling?", "Better.",
    "They changed one of my pills yesterday.", "[Coffee grinder whirs]", "Coffee’s on me."];
  let previous = -1;
  for (const line of beats) {
    const next = scene.indexOf(line, previous + 1);
    assert.ok(next > previous, line);
    previous = next;
  }
  for (const page of [scene, bytes("about/index.html").toString()]) {
    assert.match(page, /licensed footage/);
    assert.match(page, /synthetic voices/);
    assert.doesNotMatch(page, /AI-generated characters/);
  }
});

test("all four patient requests are short and the same follow-up appears in the story", () => {
  const patients = bytes("for/patients/index.html").toString();
  const drafts = Array.from(patients.matchAll(/<p class="draft-text">([^<]+)<\/p>/g), match => match[1]);
  assert.deepEqual(drafts, [
    "Can we make a call together? I need help taking notes.",
    "Can you help me follow up on my call?",
    "Can you help me connect my wristband to my phone?",
    "Could you call me? I’d like some company.",
  ]);
  assert.ok(html.includes(drafts[1]));
  assert.equal(patients.match(/class="family-example">/g).length, 1);
  assert.match(patients, /Nothing is sent/);
  assert.match(patients, /Call or ask for help/);
  assert.match(patients, /Ask family or a friend/);
  assert.match(patients, /In a US emergency, call 911/);
  assert.doesNotMatch(patients, /sit with me while I make|make sure I have the next step/);
});

test("a visitor can read the entire narrated story without audio or scripts", () => {
  const cues = bytes(stem + ".vtt").toString().trim().split("\n\n");
  assert.equal(cues.shift(), "WEBVTT");
  const text = html.replace(/\s+/g, " ");
  assert.equal(cues.length, 34);
  let at = 0;
  const upper = [];
  for (const cue of cues) {
    const [line, ...words] = cue.split("\n");
    const [from, to, ...settings] = line.split(/ --> | /);
    const [start, end] = [from, to].map(t => Number(t.replace(/^00:00:/, "")));
    if (settings.length) {
      assert.deepEqual(settings, ["line:2%", "position:94%", "align:end"]);
      upper.push([start, words.join(" ")]);
    }
    assert.ok(start >= at && end > start && end <= 60);
    at = end;
    const said = words.join(" ").replace(/^<v [A-Z][a-z]+>/, "");
    assert.ok(said && !said.includes("<") && text.includes(said), said);
  }
  assert.deepEqual(upper, [[11.95, "[Soft music]"], [16.2, "[Birds chirp]"]]);
  assert.ok(at >= 57);
  assert.match(html, /<track kind="captions"[^>]+ default>/);
  assert.match(html, /data-cc aria-pressed="false" aria-label="English captions"/);
  assert.ok(html.includes('href="/' + stem + '.mp4?cut='));
  assert.ok(html.includes('data-portrait="/' + stem + '-phone.mp4?cut='));
  for (const variant of ["", "-phone"]) {
    const video = bytes(stem + variant + ".mp4");
    assert.ok(video.length < 12 * 1024 ** 2);
    assert.ok(video.indexOf("moov") > 0 && video.indexOf("moov") < video.indexOf("mdat"));
    assert.ok(video.includes("mp4a") && video.includes("avc1"));
    const box = video.indexOf("avc1", video.indexOf("stsd"));
    assert.ok(box > 0);
    const dimensions = [video.readUInt16BE(box + 28), video.readUInt16BE(box + 30)];
    assert.deepEqual(dimensions, variant ? [1080, 1920] : [1920, 1080]);
  }
});

test("the transcript follows Dad’s choices in all three app scenes", () => {
  const story = html.split('<details id="transcript">')[1].split("</details>")[0];
  const choices = ["Get ready for surgery", "Allow alerts", "Somewhat worse", "Tired", "Save",
    "Dad’s readings changed", "Call Dad", "I got the call", "Save call"];
  let previous = -1;
  for (const label of choices) {
    const where = story.indexOf(label, previous + 1);
    assert.ok(where > previous, label);
    previous = where;
  }
  assert.doesNotMatch(story, /the second button on the dial/);
  assert.match(story, /future concept, Dad taps “Allow alerts/);
  assert.match(story, /Mia taps “Call Dad/);
  assert.match(html, /Dad reviews the text in Messages/);
  assert.match(story, /sample data/);
});

test("the filmed opening is separate from the uninterrupted app recording", () => {
  assert.match(html, /together\.webp\?cut=[0-9a-f]{12}" width="1122" height="1402" fetchpriority="high"/);
  assert.ok(bytes("devices/media/img/together.webp").length < 135_000);
  assert.match(html, /iPhone Simulator · Sample data/);
  assert.match(html, /<video muted playsinline aria-hidden="true" preload="none" data-intro="[^"]+morning.mp4"/);
  assert.match(html, /<details class="idea">\s*<summary>Family view · Concept only/);
  assert.match(html, /<video width="804" height="1748"[^>]+controls muted playsinline/);
  assert.doesNotMatch(html, /five-fifteen|(?:papers|pen|carolina|sanfrancisco)\.webp|illustrated scenes|Two days home/);
  for (const name of ["morning", "his-request"]) {
    const data = bytes("devices/media/film/" + name + ".mp4");
    assert.ok(data.length < 850_000 && data.includes("avc1") && !data.includes("mp4a"));
    assert.ok(data.indexOf("moov") < data.indexOf("mdat"));
    assert.ok(bytes("devices/media/img/" + name + ".webp").length < 80_000);
  }
});

test("the comparison and the fictional family view keep personal information off this page", () => {
  const code = bytes("devices/site.js").toString();
  assert.doesNotMatch(html + code, /tel:|sms:|<input|<textarea|postMessage|fetch\(|localStorage|sessionStorage|document\.cookie|sendBeacon|getUserMedia|XMLHttpRequest|WebSocket/i);
  assert.doesNotMatch(bytes("index.html").toString(), /See all four in 3D/);
  assert.doesNotMatch(bytes("wristband/index.html").toString(), /Turn the model/);
  assert.match(bytes("about/index.html").toString(), /footage/i);
});
