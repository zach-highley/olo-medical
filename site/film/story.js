// A fictional daughter in San Francisco. Locations refer to the story clock.
"use strict";

function clock(t, at, hour, place, x = 600) {
  const p = fade(t, at, .46);
  group(p, () => {
    ctx.translate(0, 18 * (1 - p));
    text(place, x, 137, 42, 540, offwhite, "center");
    text(hour, x, 274, 140, 490, offwhite, "center", -.05);
    text("AM", x, 327, 29, 630, offwhite, "center", .06);
  });
}

function message(t, at, detail) {
  const p = fade(t, at, .47);
  group(p, () => {
    const y = (detail ? 348 : 494) + 45 * (1 - p);
    rect(135, y, 930, detail ? 307 : 185, "#fffcf7f5", 48);
    circle(228, y + 92, 57, "#136864");
    text("D", 228, y + 113, 62, 500, "#fff", "center");
    text("Dad", 322, y + 76, 43, 650, ink);
    text("5:15 AM", 1009, y + 76, 33, 510, "#526664", "right");
    const rows = detail
      ? ["Could you help me follow up on", "a call and make sure I have the", "next step written down?"]
      : ["Could you help me follow up…"];
    rows.forEach((s, i) => text(s, 322, y + 139 + i * 58, 46, 480, ink));
  });
}

function split() {
  cover(art.carolina, 0, 0, 600, 1000, .49);
  cover(art.sanfrancisco, 600, 0, 600, 1000, .48);
  rect(0, 395, 1200, 605, gradient(395, 920, "#08101200", "#08101250", "#081012e6"));
  rect(599, 0, 2, 1000, "#fffcfa80");
}

function choice(t, delay, x, y, label, w = 302) {
  const p = fade(t, delay, .2);
  rect(x, y, w, 74, "#f1e6e5", 24);
  group(p, () => rect(x, y, w, 74, berry, 24));
  text(label, x + 18, y + 47, 29, 560, p > .5 ? "#fff" : berry);
  circle(x + w - 32, y + 36, 14, p > .5 ? "#fff" : "#ae8e9b", p > .5 ? 0 : 2);
  if (p > .5) tick(x + w - 32, y + 36, 8, berry);
  group(fade(t, delay - .25, .19) * (1 - fade(t, delay, .6)), () => {
    circle(x + w - 32, y + 36, 22 + 60 * fade(t, delay - .24, .82),
      "#ffffff", 5);
  });
}

function checkIn(t) {
  ctx.drawImage(art.checkin, -178, 0, 1585, 992);
  ctx.translate(421, 34);
  rect(0, 0, 352, 740, "#fffaf7", 47);
  rect(124, 12, 104, 25, "#171616", 16);
  text("8:08", 34, 33, 18, 570, ink);
  text("Olo Heart", 26, 105, 33, 650, berry);
  text("Day 2 at home", 26, 143, 26, 500, "#725661");
  text("How are you", 26, 222, 47, 550, ink);
  text("feeling?", 26, 272, 47, 550, ink);
  choice(t, 33.1, 25, 315, "Trouble eating");
  choice(t, 34.2, 25, 408, "Trouble sleeping");
  text("Example check-in", 26, 664, 23, 500, "#765667");
  rect(108, 715, 135, 5, "#282126", 4);
}

function story(t, plate) {
  if (t < 4.96) {
    cover(plate);
    rect(0, 0, width, height, gradient(0, 1000, "#0712209c", "#07122006", "#0712208e"));
    clock(t, .15, "5:15", "San Francisco");
    message(t, 2.63, false);
  } else if (t < 9.46) {
    cover(t < 6.64 ? plate : art.carolina);
    rect(0, 0, width, height, gradient(0, 645, "#14210f88", "#12200900"));
    if (t < 6.64) clock(t, 4.96, "8:15", "North Carolina");
    else {
      rect(0, 516, 1200, 484, gradient(516, 950, "#111b1c00", "#101d20df"));
      text("Dad   /   North Carolina", 64, 730, 46, 525);
    }
  } else if (t < 17.18) {
    split();
    group(fade(t, 9.46), () => {
      rect(440, 608, 320, 86, "#ffffffed", 44);
      text("Before Olo", 600, 665, 44, 570, ink, "center");
    });
    const x = t < 14 || t > 15.65 ? 900 : 300;
    group(fade(t, 10.9) * (1 - fade(t, 16.52)), () => {
      for (let i = -9; i <= 9; i++) {
        const h = 11 + (9 - Math.abs(i)) * (6.5 + Math.sin(i * 3 + 8 * t) * 3.4);
        rect(x + i * 13 - 4, 653 - h / 2, 8, h, "#baf7eb", 4);
      }
    });
  } else if (t < 23.4) {
    cover(art.papers, 0, 0, 1200, 1000, .65);
    rect(0, 0, width, 200, gradient(0, 200, "#17131499", "#17131400"));
    text("The night before surgery", 600, 146, 44, 570, offwhite, "center");
    const p = fade(t, 19.25, .5);
    group(p, () => {
      const y = 498 + 30 * (1 - p);
      rect(160, y, 880, 204, "#fffaf7f7", 40);
      text("Olo Heart", 219, y + 67, 38, 600, berry);
      text("Care team number", 219, y + 145, 58, 520, ink);
      circle(932, y + 101, 52, "#006b64", 7, fade(t, 19.8));
      group(fade(t, 20.2), () => tick(932, y + 101, 25, "#006b64"));
    });
  } else if (t < 25.32) {
    cover(plate);
    rect(0, 0, width, height, "#8b530f25");
    rect(0, 0, width, 350, gradient(0, 350, "#24170bc9", "#24170b00"));
    text("Day 2 at home", 600, 125, 56, 540, offwhite, "center");
  } else if (t < 28.36) {
    cover(art.toast);
    group(.46, () => { ctx.globalCompositeOperation = "multiply"; cover(plate); });
  } else if (t < 30.96) {
    cover(plate);
    rect(0, 0, width, height, "#0a14263b");
    text("Three hours behind", 600, 164, 66, 520, offwhite, "center");
  } else if (t < 34.96) {
    group(1, () => {
      if (t >= 32.17) {
        ctx.translate(600, 424);
        ctx.scale(1.95, 1.95);
        ctx.translate(-597, -357);
      }
      checkIn(t);
    });
  } else if (t < 38.78) {
    rect(0, 0, 1200, 1000, "#fff4eb");
    text("Olo Heart    /    Note for my call", 105, 149, 44, 605, berry);
    const words = ["I’m having trouble", "eating and sleeping.", "What should I do?"];
    words.forEach((s, i) => {
      const p = fade(t, 35 + i * .47);
      group(p, () => text(s, 102, 350 + i * 114 + 12 * (1 - p), 100, 505, ink));
    });
    text("Example", 105, 709, 36, 520, berry);
  } else if (t < 41.67) {
    rect(0, 0, width, height, "#fff4eb");
    text("Olo Heart    /    Dad’s phone", 105, 149, 44, 605, berry);
    text("Ask someone you trust", 104, 310, 82, 520, ink);
    group(1, () => {
      ctx.translate(105, 407);
      ctx.scale(1.88, 1.88);
      choice(t, 39.78, 0, 0, "Help me follow up", 527);
    });
    group(fade(t, 40.25), () => text("Review in Messages   →", 108, 676, 54, 580, berry));
  } else if (t < 44.45) {
    cover(art.sanfrancisco);
    rect(0, 0, width, height, "#05172359");
    message(t, 41.67, true);
    text("Only his message is shared", 600, 716, 40, 580, "#fff", "center");
  } else if (t < 45.9) {
    cover(art.sanfrancisco);
  } else if (t < 47.7) {
    cover(art.pen, 0, 0, width, height, .26);
  } else {
    split();
    group(fade(t, 47.7), () => {
      rect(447, 607, 306, 86, "#ffffffed", 44);
      text("After Olo", 600, 665, 44, 570, ink, "center");
      text("8:15 AM", 287, 665, 51, 520, offwhite, "center");
      text("5:15 AM", 915, 665, 51, 520, offwhite, "center");
    });
  }
  group(fade(t, 50.22, .76), () => rect(0, 0, width, height, "#061a1f"));
  rect(35, 29, 205, 52, "#091417b3", 26);
  text("Fictional story", 138, 64, 28, 550, "#fff", "center", 0);
}
