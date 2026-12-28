// The face, values and explanations are the existing public patient guide.
// Keep every paragraph available to screen readers, print and no-script readers.
const markers = [
  ["pulse", "Heart rate"],
  ["oxygen", "Oxygen estimate"],
  ["clock", "Clock"],
];

function diagram(figure) {
  const image = figure.match(/<img [^>]*>/)?.[0];
  if (!image) throw Error("Expected the existing example screen");
  return `<figure class="screen-figure">
    <div class="demo-case">
      <div class="demo-face">
        ${image}
        ${markers.map(([id, label]) => `<a href="#read-${id}" aria-label="Explain ${label.toLowerCase()}" class="explain ${id}"></a>`).join("")}
      </div>
    </div>
    <figcaption>Example screen · Select a number</figcaption>
  </figure>`;
}

export function band(html) {
  const begin = html.indexOf('<div class="measure band-plate">');
  const end = html.indexOf("</section>", begin);
  if (begin < 0 || end < begin) throw Error("Expected the wristband reading guide");
  let index = 0;
  const plate = html.slice(begin, end)
    .replace('<div class="measure band-plate">', '<div class="measure band-plate" id="readings">')
    .replace(/<figure>[\s\S]*?<\/figure>/, diagram)
    .replace(/<li><h3>/g, () => `<li id="read-${markers[index++][0]}" tabindex="-1"><h3>`)
    .replace(/<\/h3>/g, '<span class="reading-marker" aria-hidden="true"></span></h3>');
  if (index !== markers.length) throw Error("Example screen changed");
  return (html.slice(0, begin) + plate + html.slice(end))
    .replace("What do the numbers mean? And how old are they? Take a closer look at the screen.",
      "Explore the screen, find a message and check when a reading was taken.")
    .replace('<p class="kicker">Patient guide</p>', '<p class="kicker">Olo Heart · Patient guide</p>')
    .replace('<section class="tinted">', `<nav class="guide-links measure screen-only" aria-label="Wristband guide">
      <a href="#readings">Read the screen</a><a href="#messages">Find a message</a>
      <a href="#your-band">Missing readings</a>
    </nav>
    <section class="tinted">`)
    .replace("</main>", `<aside class="next-band measure screen-only">
      <div><p class="kicker">In development</p>
      <h2>A different band.</h2>
      <p>The Olo Band is a separate design for hands-free calls. It has no working call service.</p>
      <a class="action" href="/devices#band">Turn the 3D model <span aria-hidden="true">↗</span></a></div>
      <img width="864" height="864" loading="lazy" decoding="async" src="/devices/media/motion/band-poster.webp" alt="Olo Band concept with a coral button">
    </aside>
  </main>`);
}
