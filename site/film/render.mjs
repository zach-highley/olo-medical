// Standalone edit for the published films. No network, raw footage or private app inputs.
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright");
const dir = dirname(fileURLToPath(import.meta.url));
const files = join(dir, "../public");
const catalogue = JSON.parse(readFileSync(join(dir, "sources.json")));
const [input, output, ...names] = process.argv.slice(2);
assert.ok(output && names.length, "node render.mjs INPUT_DIRECTORY OUTPUT_DIRECTORY story [band scale pillbox mirror]");
mkdirSync(output, { recursive: true });
const cache = mkdtempSync(join(tmpdir(), "olo-film-"));
const films = {
  story: { size: [1200, 1000], length: 51, footage: [
    [34024355, 0, 4.96, 0.3, 1.2, "scale=1880:-2,crop=1200:1000:270:0"],
    [17082576, 4.96, 6.64, 3.2, 1, "crop=1080:900:0:435,scale=1200:1000"],
    [4571347, 23.4, 25.32, 3.82, 0.85, "scale=1840:-2,crop=1200:1000:420:12"],
    [8516625, 25.32, 28.36, 1, 1.1, "scale=400:-2,crop=396:330:0:265,boxblur=6"],
    [34024355, 28.36, 30.96, 15, 1.2, "scale=1880:-2,crop=1200:1000:270:0"],
  ] },
  band: { footage: [[9130464, 0, 3.6, 0, 0.57, "scale=2160:1216,crop=1280:1216:508:0"]] },
  scale: { footage: [[7555158, 0, 4.4, 0.72, 0.8, "scale=1472:828,crop=1192:828:90:0"]] },
  pillbox: { footage: [[8088659, 0, 3.8, 0.94, 0.94, "crop=2160:1900:0:341,scale=1200:-2"]] },
  mirror: { footage: [[8625272, 0, 4.3, 31.35, 1, "crop=2160:1960:0:734,scale=1200:-2"]] },
};
const fps = 25;
const asData = (type, path) => "data:" + type + ";base64," + readFileSync(path).toString("base64");
const still = (...path) => asData("image/webp", join(...path));
const plate = (id, n) => join(cache, id + "-" + n + ".jpg");
function decode(footage) {
  const cuts = new Map();
  for (const [id, enter, leave, from, speed, scale] of footage) {
    const file = resolve(input, id + ".mp4");
    assert.equal(createHash("sha256").update(readFileSync(file)).digest("hex"), catalogue[id].sha256, "Source " + id);
    const first = Math.round(enter * fps);
    const end = Math.round(leave * fps);
    execFileSync("ffmpeg", ["-v", "error", "-threads", "4", "-ss", String(from), "-i", file, "-an",
      "-vf", "setpts=(PTS-STARTPTS)/" + speed + ",fps=25," + scale,
      "-frames:v", String(end - first), "-start_number", String(first), "-q:v", "1", plate(id, "%d")]);
    for (let n = first; n < end; n++) cuts.set(n, plate(id, n));
  }
  return cuts;
}

async function render(name, page) {
  const { size = [1080, 960], length = 7, footage } = films[name];
  const clips = decode(footage);
  const isStory = name === "story";
  const path = join(output, isStory ? "five-fifteen.mp4" : name + "-home.mp4");
  const args = ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "pipe:0"];
  if (isStory) {
    args.push("-i", join(dir, "frames/story.flac"), "-c:a", "aac", "-b:a", "112k", "-ar", "48000", "-af",
      "loudnorm=I=-18:TP=-1.5:LRA=7:measured_I=-32.81:measured_TP=-11.84:measured_LRA=5.60:measured_thresh=-43.34:offset=0.89,aresample=48000");
  } else args.push("-an");
  const encode = spawn("ffmpeg", [...args, "-map_metadata", "-1", "-c:v", "libx264", "-preset", "slow", "-crf", isStory ? "22" : "20", "-maxrate", isStory ? "1400k" : "1630k", "-bufsize", "2600k",
    "-threads", "5", "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-g", "50", "-movflags", "+faststart", path],
  { stdio: ["pipe", "ignore", "inherit"] });
  const done = once(encode, "close");
  const shots = isStory ? Object.fromEntries([
    ...["papers", "carolina", "sanfrancisco", "pen"].map(id => [id, still(files, "devices/media/img", id + ".webp")]),
    ...["checkin", "toast"].map(id => [id, still(dir, "frames", id + ".webp")]),
  ]) : { concept: still(files, "edition/at-home-" + name + ".webp") };
  try {
    await page.evaluate(args => window.startFilm(args), { shots, size, name });
    for (let n = 0; n < fps * length; n++) {
      const source = clips.has(n) ? asData("image/jpeg", clips.get(n)) : null;
      const jpg = await page.evaluate(([i, image]) => window.filmFrame(i / 25, image), [n, source]);
      if (!encode.stdin.write(Buffer.from(jpg, "base64"))) await once(encode.stdin, "drain");
    }
  } finally {
    encode.stdin.end();
  }
  assert.equal((await done)[0], 0);
  console.log("Rendered", name, size, length, "seconds");
}

const browser = await chromium.launch({ args: ["--disable-gpu"] });
try {
  const page = await browser.newPage();
  const family = asData("font/woff2", join(files, "devices/brand/type/atkinson-hyperlegible-next.woff2"));
  await page.setContent(`<style>@font-face{font-family:Olo;src:url(` + family + `);font-weight:200 800}</style><canvas></canvas>`);
  await page.evaluate(() => document.fonts.load("500 36px Olo").then(() => true));
  for (const file of ["graphics", ...(names.includes("story") ? ["story"] : []), ...(names.some(name => name !== "story") ? ["routines"] : [])]) await page.addScriptTag({ path: join(dir, file + ".js") });
  for (const name of names) await render(name, page);
} finally {
  await browser.close();
  rmSync(cache, { recursive: true, force: true });
}
