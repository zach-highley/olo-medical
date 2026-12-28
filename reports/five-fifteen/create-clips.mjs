// Optional standalone copies of the published films. No network or stock files.
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const root = fileURLToPath(new URL("../../site/public/devices/", import.meta.url));
const src = join(root, "media/film");
const output = resolve(process.argv[2] || ".");
const scratch = mkdtempSync(join(tmpdir(), "olo-copy-"));
const story = join(output, "Olo-Five-Fifteen.mp4");
const devices = join(output, "Olo-Four-Ideas.mp4");
function ffmpeg(...args) {
  execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-n", ...args], { cwd: scratch, stdio: "inherit" });
}
function verify(file, frames, sound) {
  const doc = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-of", "json", file]));
  assert.equal(Number(doc.streams.find(s => s.codec_type === "video").nb_frames), frames);
  assert.equal(doc.streams.some(s => s.codec_type === "audio"), sound);
  ffmpeg("-xerror", "-i", file, "-f", "null", "-");
}
try {
  mkdirSync(output, { recursive: true });
  mkdirSync(join(scratch, "type"));
  copyFileSync(join(root, "brand/type/atkinson-hyperlegible-next.woff2"), join(scratch, "type/family.woff2"));
  copyFileSync(join(src, "five-fifteen.vtt"), join(scratch, "captions.vtt"));
  const style = "FontName=Atkinson Hyperlegible Next,Fontsize=18,Outline=1.25,BorderStyle=3,OutlineColour=&H00181108,BackColour=&H00181108,Shadow=0,MarginV=11";
  ffmpeg("-i", join(src, "five-fifteen.mp4"), "-vf", "subtitles=captions.vtt:fontsdir=type:force_style='" + style + "'",
    "-map_metadata", "-1", "-c:v", "libx264", "-threads", "5", "-preset", "slow", "-crf", "20", "-maxrate", "1700k", "-bufsize", "3200k",
    "-c:a", "copy", "-movflags", "+faststart", story);
  verify(story, 1275, true);
  const shots = ["band", "scale", "pillbox", "mirror"];
  for (const id of shots) copyFileSync(join(src, id + "-home.mp4"), join(scratch, id + ".mp4"));
  writeFileSync(join(scratch, "clips.txt"), shots.map(id => "file " + id + ".mp4\n").join(""));
  ffmpeg("-f", "concat", "-i", "clips.txt", "-c", "copy", "-map_metadata", "-1", "-movflags", "+faststart", devices);
  verify(devices, 700, false);
  console.log("TEST decoded captioned story and four silent examples");
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
