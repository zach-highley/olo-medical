// Licensed daily gestures cut to original Olo design illustrations.
// No audio, readings or photographs are captured from the visitor.
"use strict";
const studies = {
  band: ["Band", 3.6, "Hold the button", "Hands-free call"],
  scale: ["Scale", 4.4, "Step on", "163.5 pounds"],
  pillbox: ["Pill Box", 3.8, "Sort the week", "One morning cup"],
  mirror: ["Mirror", 4.3, "Find the same angle", "Compare two days"],
};

// Camera track in the wrist shot. Give the whole face a new housing
// and a pressable button. The moving fingertip stays in front of it.
function bandPlate(image, t) {
  const buffer = document.createElement("canvas");
  buffer.width = 1280;
  buffer.height = 1216;
  const layer = buffer.getContext("2d", { willReadFrequently: true });
  layer.drawImage(image, 0, 0);
  const skin = layer.getImageData(450, 460, 226, 220);
  const bezel = document.createElement("canvas");
  bezel.width = 508;
  bezel.height = 330;
  const b = bezel.getContext("2d");
  const track = fade(t, 0, 2.7);
  const press = fade(t, 1.87, .58);
  const color = (a, z, lights) => {
    const grad = b.createLinearGradient(0, a, 0, z);
    lights.forEach((s, i) => grad.addColorStop(i / (lights.length - 1), s));
    return grad;
  };
  b.translate(220 + track * 12, 45 + track * 7);
  b.transform(1, .055, -.97, .92, 0, 0);
  function shape(x, y, w, h, r, paint) {
    b.fillStyle = paint;
    b.beginPath();
    b.roundRect(x, y, w, h, r);
    b.fill();
  }
  for (let i = 42; i >= 0; i--) {
    const v = Math.round(34 - i / 2.5 + 5 * Math.cos(i / 6));
    shape(i * 1.11, i, 211, 184, 35, "rgb(" + v + "," + (v + 7) + "," + (v + 14) + ")");
  }
  shape(0, 0, 211, 184, 35, color(0, 190, ["#657888", "#435569", "#203044", "#384d60"]));
  shape(10, 8, 191, 122, 29, color(0, 136, ["#5c6a75", "#172b36", "#101923", "#223542"]));
  b.fillStyle = "#f9fdff25";
  b.beginPath();
  b.roundRect(12, 9, 186, 42, 22);
  b.fill();
  shape(28, 130, 148, 42, 21, "#121f2b");
  shape(32, 128 + press * 5, 140, 38, 19, color(134, 169, ["#ff9c78", "#f76e53", "#d8462e"]));
  b.globalAlpha = .12 + .88 * press;
  b.strokeStyle = "#a0ffea";
  b.lineCap = "round";
  b.lineWidth = 11;
  b.beginPath();
  b.moveTo(85, 43);
  b.bezierCurveTo(64, 46, 105, 99, 128, 83);
  b.lineTo(119, 74);
  b.lineTo(113, 80);
  b.moveTo(85, 43);
  b.lineTo(92, 53);
  b.stroke();
  layer.filter = "blur(3px)";
  layer.drawImage(bezel, 450, 460);
  layer.filter = "none";
  const data = layer.getImageData(450, 460, 226, 220);
  for (let i = 0; i < skin.data.length; i += 4) {
    const y = Math.floor(i / 904);
    const [r, green, blue] = [skin.data[i], skin.data[i + 1], skin.data[i + 2]];
    const mask = clamp((r - green - 14) / 19) * clamp((r - blue - 13) / 17) *
      clamp((210 - y) / 12) * clamp((216 - r) / 19);
    for (let k = 0; k < 3; k++) data.data[i + k] += mask * (skin.data[i + k] - data.data[i + k]);
  }
  layer.putImageData(data, 450, 460);
  cover(buffer);
}

function guide(t) {
  const p = fade(t, .45, 2.15);
  const w = 350 - 92 * p;
  group(fade(t, .15) * (1 - fade(t, 3.8)), () => {
    ctx.translate(562, 438);
    const tone = p < 1 ? "#fff" : "#99ffdd";
    for (let i = 0; i < 4; i++) {
      path([[w - 89, w], [w, w], [w, w - 89]], tone, 8);
      ctx.rotate(Math.PI / 2);
    }
    if (p === 1) {
      circle(0, -w, 36, "#03584a");
      tick(0, -w, 18, offwhite);
    }
  });
}

function effect(t) {
  if (scene === "band") {
    for (let i = 0; i < 2; i++) {
      const r = (t + i * .75) % 1.5 / 1.5;
      group((1 - r) * .86, () => circle(523, 395, 77 + 125 * r, "#fff", 6));
    }
  }
  if (scene === "pillbox") {
    const p = fade(t, 0, 1);
    group(p, () => {
      const move = fade(t, 1.13, .64);
      circle(490 - move * 187, 520 + move * 61, 86 + move * 35, "#fff", 5, p);
      rect(337, 210, 248, 81, "#052733ed", 41);
      text("8:00 AM", 461, 267, 47, 540, offwhite, "center");
    });
  }
  if (scene === "mirror") {
    circle(709, 270, 179, "#d5fff6", 7, fade(t, .2, .8));
    group(fade(t, .95), () => {
      const p = fade(t, 1.05);
      group(1 - fade(t, 1.74), () => circle(709, 270, 12 + 68 * p, "#fafffe", 6));
    });
  }
}

function routine(t, plate) {
  const [name, edit, action, answer] = studies[scene];
  if (plate) {
    if (scene === "band") bandPlate(plate, t);
    else {
      if (scene === "scale") cover(plate, 0, 0, width, height, .39);
      else cover(plate);
      if (scene === "mirror") guide(t);
    }
  } else {
    cover(art.concept);
    effect(t - edit);
  }
  rect(0, 0, width, 234, gradient(0, 234, "#041017df", "#081d2100"));
  rect(0, 623, width, 337, gradient(623, 960, "#061a1f00", "#041118fa"));
  text("Olo " + name + "     /     Concept", 56, 90, 40, 540);
  const into = fade(t, edit, .38);
  const out = 1 - fade(t, edit - .36, .36);
  group(out + into, () => {
    const line = plate ? action : answer;
    text(line, 55, 864 + (plate ? out - 1 : 1 - into) * 20, 74, 525, "#fff");
    if (scene === "scale" && !plate) {
      for (let i = 0; i < 12; i++) {
        const a = Math.abs(Math.sin(t * 6 + i * .8)) * Math.sin(i * Math.PI / 12);
        rect(552 + 14 * i, 833 - a * 47, 8, 12 + a * 94, "#98f1df", 4);
      }
    }
  });
}
