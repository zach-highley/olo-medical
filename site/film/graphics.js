// Film titles and motion graphics. This file only runs in the offline renderer.
"use strict";
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const ink = "#081e24", offwhite = "#fffbf5", teal = "#90e6d7", berry = "#7b2747";
let width, height, scene, art;
const clamp = v => Math.min(1, Math.max(0, v));
const fade = (t, start, duration = .4) => {
  const p = clamp((t - start) / duration);
  return p * p * (3 - 2 * p);
};
function group(opacity, fn) {
  if (opacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= opacity;
  fn();
  ctx.restore();
}
function rect(x, y, w, h, fill, r = 0) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
function text(title, x, y, px, weight = 520, fill = offwhite, align = "left", spacing = -.025) {
  ctx.font = weight + " " + px + "px Olo";
  ctx.letterSpacing = spacing * px + "px";
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.fillText(title, x, y);
}
function gradient(top, bottom, ...colors) {
  const ramp = ctx.createLinearGradient(0, top, 0, bottom);
  colors.forEach((c, i) => ramp.addColorStop(i / (colors.length - 1), c));
  return ramp;
}
function cover(img, x = 0, y = 0, w = width, h = height, ax = .5, ay = .5) {
  const ratio = Math.max(w / img.width, h / img.height);
  const sw = w / ratio, sh = h / ratio;
  ctx.drawImage(img, ax * (img.width - sw), ay * (img.height - sh), sw, sh, x, y, w, h);
}
function circle(x, y, r, color, line = 0, fraction = 1) {
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, (fraction * 2 - .5) * Math.PI);
  if (line) {
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.lineCap = "round";
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
  }
}
function path(points, color, size) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = size;
  ctx.strokeStyle = color;
  ctx.stroke();
}
function tick(x, y, size, color) {
  path([[x - size, y], [x - .32 * size, y + size * .65], [x + size, y - size * .78]], color, size * .3);
}
async function loadImage(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}
window.startFilm = async function({ size, shots, name }) {
  [canvas.width, canvas.height] = [width, height] = size;
  scene = name;
  art = {};
  for (const [key, src] of Object.entries(shots)) art[key] = await loadImage(src);
};
window.filmFrame = async function(t, image) {
  const plate = image && await loadImage(image);
  ctx.save();
  rect(0, 0, width, height, ink);
  if (scene === "story") story(t, plate);
  else routine(t, plate);
  ctx.restore();
  return canvas.toDataURL("image/jpeg", .97).split(",")[1];
};
