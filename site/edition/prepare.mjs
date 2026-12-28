import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { present } from "./present.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const origin = "https://preview.olomedical.com";
const output = join(here, "../public");
const pins = JSON.parse(readFileSync(join(here, "pages.json"), "utf8"));
const digest = data => createHash("sha256").update(data).digest("hex");
const filename = path => path.slice(1) + (path.endsWith("/") ? "index.html" : "");
const publicPath = path => join(output, filename(path));
const save = (path, data) => {
  mkdirSync(dirname(publicPath(path)), { recursive: true });
  writeFileSync(publicPath(path), data);
};

export const routes = Object.keys(pins).filter(path => path.endsWith("/"));
export const speech = new Set(["/", "/heart/", "/for/doctors/", "/for/patients/"]);
const setupWorker = "/join/offline.js";

async function source(base, path) {
  assert.ok(Object.hasOwn(pins, path) && /^\/(?:[a-z-]+\/)*(?:offline\.js)?$/.test(path));
  assert.ok(!path.includes("founder"));
  if (base) return readFileSync(join(base, filename(path)));
  // Opt-in, anonymous and pinned. No redirect, private response or unreviewed input.
  const response = await fetch(new URL(path, origin), {
    credentials: "omit", redirect: "error", signal: AbortSignal.timeout(20000),
  });
  assert.equal(response.status, 200);
  assert.ok(!response.headers.has("set-cookie"));
  assert.doesNotMatch(response.headers.get("cache-control") || "", /private/i);
  return Buffer.from(await response.arrayBuffer());
}

function offline(input) {
  const match = input.match(/const fingerprints = (\{[\s\S]*?\n\})\n\n([\s\S]+)$/);
  assert.ok(match, "Unexpected offline guide revision");
  const [, table, worker] = match;
  const files = JSON.parse(table);
  for (const path of routes.filter(path => path.startsWith("/join/"))) {
    assert.equal(files[path], pins[path], "Offline and web inputs must match");
    files[path] = digest(readFileSync(publicPath(path)));
  }
  for (const name of ["site.css", "pages.css", "showcase.js"]) {
    const path = "/edition/" + name;
    files[path] = digest(readFileSync(publicPath(path)));
  }
  const list = JSON.stringify(files, null, 2);
  const rev = digest(list + worker).slice(0, 24);
  save(setupWorker, `// Generated from the public setup worker by edition/prepare.mjs.
const revision = "${rev}"
const fingerprints = ${list}

${worker}`);
}

export async function prepare(base) {
  const input = new Map();
  for (const path of [...routes, setupWorker]) {
    const bytes = await source(base, path);
    assert.equal(digest(bytes), pins[path], "Review the new public page before building " + path);
    input.set(path, bytes.toString());
  }
  for (const path of routes) save(path, present(path, input.get(path), input.get("/")));
  offline(input.get(setupWorker));
  console.log("Built", routes.length, "verified public documents and the offline guide.");
}

if (import.meta.main) {
  const option = process.argv[2];
  assert.ok(option === "--online" || option, "Pass an input directory or --online");
  await prepare(option === "--online" ? null : option);
}
