import { home } from "./home.mjs";
import { band } from "./band.mjs";
import { shell } from "./navigation.mjs";
import { simplify } from "./audiences.mjs";

export function present(route, raw, originalHome) {
  const styles = ["site.css", "pages.css"];
  if (route === "/") styles.push("home.css");
  if (route === "/wristband/") styles.push("guide.css");
  const extras = styles.map(name => `<link rel="stylesheet" href="/edition/${name}">`);
  if (["/", "/heart/", "/wristband/"].includes(route)) extras.push('<script type="module" src="/edition/playback.js"></script>');
  let html = shell(raw, route)
    .replace(/(<meta property="og:(?:url|image)" content="https:\/\/)preview\.olomedical\.com/g, "$1olomedical.com")
    .replace(/<meta name="theme-color" content="#[a-f0-9]+">/i, '<meta name="theme-color" content="#ffffff">')
    .replace(/  <link rel="preload" href="\/assets\/type\/source-serif-[^>]+>\n/, "")
    .replace('</head>', `  <link rel="canonical" href="https://olomedical.com${route}">
  ${extras.join("\n  ")}
  <script type="module" src="/edition/showcase.js"></script>
</head>`);
  if (route === "/") return home(html);
  if (route === "/wristband/") return band(html);
  return simplify(html, route, originalHome);
}
