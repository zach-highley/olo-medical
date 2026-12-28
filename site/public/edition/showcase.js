// These controls only choose a design. All four destinations work without JavaScript.
const section = document.querySelector("#designs");
if (section) {
  const buttons = Array.from(section.querySelectorAll("button[aria-controls]"));
  const objects = buttons.map(button => document.getElementById(button.getAttribute("aria-controls")));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let active = -1;
  function show(index) {
    if (active === index) return;
    const previous = active;
    active = index;
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", (i === active).toString());
      objects[i].hidden = i !== active;
    });
    section.dataset.design = objects[index].id.slice(7);
    const visual = objects[index].querySelector("img");
    if (previous !== -1 && !reduced.matches) {
      visual.animate?.([
        { opacity: .4, translate: (index > previous ? "18px" : "-18px") + " 0" },
        { opacity: 1, translate: "0 0" }
      ], { duration: 270, easing: "ease-out" });
    }
  }
  buttons.forEach((button, i) => {
    button.addEventListener("click", () => show(i));
    button.addEventListener("keydown", event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const total = buttons.length;
      const index = { ArrowLeft: (i + total - 1) % total, ArrowRight: (i + 1) % total, Home: 0, End: total - 1 }[event.key];
      if (index === undefined) return;
      event.preventDefault();
      show(index);
      buttons[index].focus({ preventScroll: true });
    });
  });
  const initial = objects.findIndex(node => "#" + node.id === location.hash);
  show(Math.max(0, initial));
  section.querySelector(".switches").hidden = false;
  addEventListener("hashchange", () => {
    const i = objects.findIndex(node => "#" + node.id === location.hash);
    if (i >= 0) show(i);
  });
}
