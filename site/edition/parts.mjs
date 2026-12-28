// Only work on the exact public templates pinned in pages.json.
// Slice complete, balanced elements so guides and dialogs retain their native behavior.
export function element(html, opening, offset = 0) {
  const start = html.indexOf(opening, offset);
  if (start < 0) throw Error("Missing " + opening);
  const tag = opening.match(/^<([a-z0-9]+)/)[1];
  const tokens = new RegExp("<(/?)" + tag + "(?:\\s[^>]*|)>", "g");
  let depth = 0;
  tokens.lastIndex = start;
  let token;
  while ((token = tokens.exec(html))) {
    depth += token[1] ? -1 : 1;
    if (!depth) return html.slice(start, tokens.lastIndex);
  }
  throw Error("Unbalanced " + opening);
}

export function swap(html, opening, replacement) {
  const value = element(html, opening);
  return html.replace(value, () => typeof replacement === "function" ? replacement(value) : replacement);
}

export function sections(html) {
  const main = element(html, "<main");
  const out = [];
  let rest = main.slice(main.indexOf(">") + 1, -7).trim();
  while (rest) {
    if (rest.startsWith("<!--")) { rest = rest.slice(rest.indexOf("-->") + 3).trim(); continue; }
    const item = element(rest, rest.slice(0, rest.indexOf(">") + 1));
    out.push(item);
    rest = rest.slice(item.length).trim();
  }
  return out;
}

export function render(html, contents) {
  const main = element(html, "<main");
  return html.replace(main, () => main.slice(0, main.indexOf(">") + 1) + "\n" + contents.join("\n") + "\n</main>");
}

export function fold(label, body) {
  return `<details class="read-more"><summary>${label}</summary>${body}</details>`;
}

export function menu(pairs) {
  return `<div class="quick-links">${pairs.map(([url, title]) => `<a href="${url}">${title}</a>`).join("")}</div>`;
}
