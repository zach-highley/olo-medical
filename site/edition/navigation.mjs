// One navigation row and footer for all public documents, including both tours.
const destinations = [
  ["/heart/", "Olo Heart"], ["/wristband/", "Wristband"], ["/devices", "Devices"],
  ["/for/patients/", "Patients"], ["/for/doctors/", "Doctors"],
];
const wordmark = `<svg width="76" height="26" viewBox="0 0 102 35" fill="none" stroke="currentColor" stroke-width="5.4" aria-hidden="true">
  <circle cx="17.5" cy="17.5" r="14.6"/><path d="M44 3v14.5a14.6 14.6 0 0 0 14.6 14.6H63" stroke-linecap="round"/>
  <circle cx="84.5" cy="17.5" r="14.6"/></svg>`;
export const arrow = `<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>`;
export const play = `<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor"><path d="M4 3q0-2 2-1l12 7q2 1 0 2L6 18q-2 1-2-1Z"/></svg>`;

export function mast(route, subnav = "") {
  const link = ([path, title], cls = "") => {
    const active = route === path ? ' aria-current="page"' : route.startsWith(path) ? ' aria-current="location"' : "";
    return `<a href="${path}"${active}${cls ? ` class="${cls}"` : ""}>${title}</a>`;
  };
  return `<header class="mast olo-top" id="top">
    <div class="olo-bar">
      <a class="olo-logo" href="/" aria-label="Olo Medical home">${wordmark}</a>
      <button type="button" data-menu hidden aria-controls="menu" aria-expanded="false" aria-label="Menu">
        <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M3 8h18"/><path d="M3 16h18"/></svg>
      </button>
      <nav id="menu" aria-label="Main">${destinations.map(item => link(item)).join("")}</nav>
      ${link(["/join/", "Set up"], "olo-setup")}
    </div>${subnav}
  </header>`;
}

export const footer = `<footer class="olo-foot">
  <div class="olo-end">
    <div class="olo-limits">
      <a class="olo-logo" href="/" aria-label="Olo Medical home">${wordmark}</a>
      <p>Olo and Olo Heart are in private testing. They don’t diagnose conditions or automatically call for help.</p>
      <p>For emergencies, call your local emergency number.</p>
    </div>
    <nav aria-label="Support">
      <a href="/join/">Set up your kit</a>
      <a href="/join/#help">Get help</a>
      <a href="/companion/">For families</a>
      <a href="/wristband/#readings">Read the band</a>
    </nav>
    <nav aria-label="Olo Medical">
      <a href="/about/">About Olo</a>
      <a href="/for/hospitals/">Hospitals</a>
      <a href="/for/investors/">Investors</a>
      <a href="/evidence/">Research</a>
    </nav>
    <div class="olo-fine">
      <a href="/about/#privacy">Privacy</a>
      <a href="/wristband/#accuracy">Accuracy &amp; FDA guidance</a>
      <a href="/about/#art">Images</a>
      <a href="https://github.com/zach-highley/olo-medical" rel="noreferrer">GitHub</a>
      <a href="/founders/workspace/">Founder sign-in</a>
    </div>
  </div>
</footer>`;

export function shell(raw, route) {
  const old = raw.match(/<header class="mast" id="top">[\s\S]*?<\/header>/);
  const end = raw.match(/<footer class="foot">[\s\S]*?<\/footer>/);
  if (!old || !end) throw Error("Unexpected navigation in " + route);
  return raw.replace(old[0], mast(route)).replace(end[0], footer);
}
