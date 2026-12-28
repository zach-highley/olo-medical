// A fictional check-in. No form fields, cookies, analytics, storage or requests.
const phone = document.querySelector(".handset");
if (phone) {
  const choices = phone.querySelector(".try-options");
  const value = phone.querySelector(".slip strong");
  choices.addEventListener("click", event => {
    const selected = event.target.closest("button");
    if (!selected) return;
    for (const option of choices.children) option.setAttribute("aria-pressed", String(option === selected));
    value.textContent = selected.dataset.answer;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      value.parentElement.animate?.([{ opacity: .7, transform: "translateY(3px)" }, { opacity: 1 }], { duration: 250 });
    }
  });
  choices.hidden = false;

  // Only the studio objects move. Track the document, never capture a scroll or pointer.
  const studio = phone.closest(".studio");
  const opening = studio.closest(".opening");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  function position() {
    frame = undefined;
    const { y, height } = opening.getBoundingClientRect();
    const progress = reduce.matches ? 0 : Math.min(1, Math.max(0, -y / height));
    studio.style.setProperty("--travel", progress.toFixed(4));
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(position);
  }
  function follow() {
    if (reduce.matches) removeEventListener("scroll", schedule);
    else addEventListener("scroll", schedule, { passive: true });
    schedule();
  }
  reduce.addEventListener?.("change", follow);
  follow();
  addEventListener("resize", schedule);

  const film = document.querySelector(".top-film");
  if (film?.showModal) {
    const player = film.querySelector("video");
    const link = document.querySelector("[data-story]");
    link.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      film.showModal();
      player.currentTime = 0;
      player.play().catch(() => { player.controls = true; });
    });
    film.addEventListener("click", e => {
      if (e.target === film || e.target.closest("[data-close-film]")) film.close();
    });
    film.addEventListener("close", () => player.pause());
    addEventListener("pagehide", () => film.close());
    document.addEventListener("visibilitychange", () => { if (document.hidden) player.pause(); });
  }
}

// Open the correct section on direct, in-page and history navigation.
function reveal() {
  if (phone && ["#case-question", "#readmissions"].includes(location.hash)) {
    location.replace("/for/hospitals/" + location.hash);
    return;
  }
  const el = document.getElementById(location.hash.slice(1));
  if (!el) return;
  let changed = false;
  for (let parent = el; parent; parent = parent.parentElement) {
    if (parent.tagName === "DETAILS" && !parent.open) { parent.open = true; changed = true; }
  }
  if (changed) el.scrollIntoView({ block: "start" });
}
addEventListener("hashchange", reveal);
reveal();

// Use the same durable links for the picture and text controls. Retain focus
// on the selected control and let assistive tech announce the new explanation.
const watch = document.querySelector("#readings.instrument");
if (watch) {
  const fields = [...watch.querySelectorAll(".readings > li")];
  const links = [...watch.querySelectorAll('a[href^="#read-"]')];
  function select(hash) {
    const field = fields.find(item => "#" + item.id === hash) || fields[0];
    watch.dataset.field = field.id;
    fields.forEach(item => { item.hidden = item !== field; });
    for (const link of links) {
      if (link.hash === "#" + field.id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }
  for (const link of links) {
    link.addEventListener("click", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.replaceState(history.state, "", link.hash);
      select(link.hash);
      const chosen = watch.querySelector(".readings > li:not([hidden])");
      const box = chosen.getBoundingClientRect();
      if (box.bottom > innerHeight || box.top < 70) chosen.scrollIntoView({ block: "nearest" });
    });
  }
  addEventListener("hashchange", () => select(location.hash));
  select(location.hash);
}
