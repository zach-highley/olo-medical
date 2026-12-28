import { home } from "./home.mjs";
import { band } from "./band.mjs";

const icon = '<span aria-hidden="true">↗</span>';
const resources = {
  "/": ['<link rel="stylesheet" href="/edition/home.css">', '<script type="module" src="/edition/showcase.js"></script>'],
  "/wristband/": ['<link rel="stylesheet" href="/edition/guide.css">'],
};

function navigation(html, route) {
  const menu = html.match(/<nav aria-label="Main" id="menu">([\s\S]*?)<\/nav>/);
  if (!menu) throw Error("Missing navigation at " + route);
  const links = [
    ["/heart/", "Olo Heart"], ["/devices", "Devices"], ["/wristband/", "Wristband"],
    ["/for/patients/", "Patients"], ["/for/doctors/", "Doctors"], ["/for/hospitals/", "Hospitals"],
    ["/about/", "About"],
  ];
  const all = new Map(links);
  const other = [];
  for (const [,href,title] of menu[1].matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)) {
    if (!all.has(href)) other.push([href,title]);
  }
  const link = ([url,title],secondary) => {
    const style = secondary ? ' class="small-only"' : '';
    const here = url === route ? ' aria-current="page"' : '';
    return `<a href="${url}"${here}${style}>${title}</a>`;
  };
  const body = links.map(item => link(item, false)).concat(other.map(item => link(item, true))).join("\n");
  return html
    .replace(menu[0], `<nav aria-label="Main" id="menu">
${body}
</nav>
<a class="device-link" href="/devices">Devices</a>`)
    .replace('<button type="button" data-menu ', '<button type="button" aria-label="Menu" data-menu ')
    .replace('<div class="fine">', `<div class="fine">
        <a href="https://github.com/zach-highley/olo-medical" rel="noreferrer">Source on GitHub ${icon}</a>`)
    .replace('<a href="/wristband/">Reading the band</a>',
      '<a href="/wristband/">Reading the band</a>\n          <a href="/devices">Device designs</a>');
}

export function present(route, raw) {
  const extras = ['<link rel="stylesheet" href="/edition/site.css">', ...(resources[route] || [])];
  let html = navigation(raw, route)
    .replace(/(<meta property="og:(?:url|image)" content="https:\/\/)preview\.olomedical\.com/g, "$1olomedical.com")
    .replace('</head>', `  <link rel="canonical" href="https://olomedical.com${route}">
  ${extras.join("\n  ")}
</head>`);
  if (route === "/") html = home(html);
  if (route === "/wristband/") html = band(html);
  return html;
}
