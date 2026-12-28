import { element, fold, menu, render, sections, swap } from "./parts.mjs";
import { arrow } from "./navigation.mjs";

const edit = (panel, title, copy) => {
  const head = swap(panel, "<h1", old => old.replace(/>[\s\S]*</, ">" + title + "<"));
  return swap(head, '<p class="lead"', `<p class="lead">${copy}</p>`);
};

const links = (items) => `<div class="actions screen-only">${items.map(([url, title], i) =>
  `<a class="${i ? "line" : "action"}" href="${url}">${title} ${arrow}</a>`).join("")}</div>`;

function patient([hero, safety, night, weight, wrist, activities, call, week, family, backup, dialog]) {
  const start = edit(hero, "What if I forget what to ask?", "After bypass surgery, practice the call with someone you trust.");
  return [
    start, safety,
    menu([["#on-your-wrist", "Read your band"], ["/heart/#check-in", "Try a check-in"], ["/heart/record/", "See a week"]]),
    wrist,
    fold("Getting ready to go home", night),
    fold("Checking your weight", weight),
    fold("Making a note for your call", activities + call),
    fold("Taking your week to a visit", week),
    fold("Asking family to help", family),
    backup, dialog,
  ];
}

function doctor([hero, labs, record, patient, contact, backup, dialog]) {
  const start = edit(hero, "A week after bypass.", "Thomas feels better. Is he eating again? Did he get his prescription?")
    .replace("For doctors · After CABG", "For doctors");
  return [
    start,
    menu([["/heart/#check-in", "Show a patient"], ["#record", "Read his note"], ["/heart/record/", "See all seven days"]]),
    record, fold("Review the lab result", labs),
    fold("What Thomas sees", patient), fold("Talk with Olo", contact),
    backup, dialog,
  ];
}

function heart([hero, film, timeline, check, next, start, backup, dialog]) {
  const intro = edit(hero, "What do I say<br>when I call?", "Thomas feels worse after bypass surgery. Hear how he describes it.")
    .replace('<h1 id="headline">', '<p class="kicker">Olo Heart</p><h1 id="headline">');
  const questions = check
    .replace("A morning in Olo Heart", "Try a check-in")
    .replace("Two questions from today’s check-in", "Two questions")
    .replace("Choose two answers to change the practice note. This page doesn’t save your answers or tell you when to call.",
      "Change the answers to update the note. Nothing is sent or saved.");
  const shortFilm = film.replace("What do I say when I call?", "Thomas’s call.")
    .replace("Thomas feels worse for a second morning. Olo Heart helps him describe his symptoms when he calls.",
      "Watch the check-in become a phone call.");
  return [
    intro,
    menu([["#check-in", "Try a check-in"], ["#call", "Watch the film"], ["/heart/record/", "Explore a week"]]),
    questions, fold("Watch Thomas’s story · 45 seconds", shortFilm),
    fold("From surgery to home", timeline),
    fold("After a check-in", next), fold("Using Olo Heart", start), backup, dialog,
  ];
}

function investor([hero, medicare, study, company, contact]) {
  let short = edit(hero, "The first 30 days home.", "After bypass surgery, a wristband and an iPhone check-in help patients prepare for a call.");
  short = swap(short, '<div class="actions"', links([["/heart/#check-in", "Try the check-in"], ["#evaluation", "What we’re testing"]]));
  return [
    short, fold("What we’re testing", study), fold("The hospital model", medicare),
    fold("The company and the research", company), contact,
  ];
}

function hospital([hero, pathway, value, practice, roles, month, contact], home) {
  const example = element(home, '<section class="measure block rule quick-case"');
  const intro = edit(hero, "The first call home.", "Practice a follow-up call with a fictional patient after bypass surgery.");
  return [
    swap(intro, '<div class="actions"', links([["/for/hospitals/rehearsal/", "Try the call"], ["#value", "Estimate costs"]])),
    fold("From discharge to follow-up", pathway),
    fold("Practice with your team", practice),
    fold("Who is responsible for care?", roles), fold("Why the first month matters", month),
    fold("A hypothetical hospital example", example), fold("Hospital calculator", value), contact,
  ];
}

function about([hero, people, heart, privacy, images, contact]) {
  return [
    edit(hero, "Between visits.", "We’re building Olo Heart to help people explain what changed after bypass surgery."),
    people, fold("Why start with the heart?", heart),
    fold("Privacy and sharing", privacy), fold("About the images", images), contact,
  ];
}

function evidence([hero, , returns, activity, care, medicare, cases]) {
  return [
    edit(hero, "Recovery after bypass.", "Seven studies on life after surgery. None tested Olo Heart."),
    fold("Readmissions", returns), fold("Life at home", activity),
    fold("Follow-up calls and visits", care), fold("Medicare measures", medicare),
    fold("Research on Olo Heart", cases),
  ];
}

function companion([hero, family, intro, week]) {
  return [
    edit(hero, "Pair your band.", "Start in Olo. Then use Olo Heart for your recovery after bypass surgery."),
    fold("Sharing with family", family), intro, week,
  ];
}

function record([hero, limits, calls, daily, readings, more, next]) {
  return [
    edit(hero, "Seven days at home.", "Thomas struggled to eat on Tuesday. By Sunday he felt better."),
    limits, daily, fold("Calls and alerts", calls), fold("All seven days", readings),
    fold("Beyond the readings", more), next,
  ];
}

function setup(parts) {
  const [header, ...content] = parts;
  if (!header.includes("saved-indicator")) throw Error("Missing offline indicator");
  const help = content.pop();
  const offline = content.pop();
  if (!help.includes('id="help"') || !offline.includes('id="offline"')) throw Error("Guide moved");
  return [header, ...content, fold("Save the guides offline", offline), fold("Get help with setup", help)];
}

const plans = {
  "/for/patients/": [11, patient], "/for/doctors/": [7, doctor],
  "/heart/": [8, heart], "/heart/record/": [7, record],
  "/for/investors/": [5, investor], "/for/hospitals/": [7, hospital],
  "/about/": [6, about], "/companion/": [4, companion], "/evidence/": [7, evidence],
  "/join/": [5, setup], "/join/heart/": [4, setup], "/join/olo/": [4, setup],
};
export function simplify(html, route, source) {
  if (!plans[route]) return html;
  const [count, transform] = plans[route];
  const panels = sections(html);
  if (panels.length !== count) throw Error("Unexpected section count at " + route + " " + panels.length);
  return render(html, transform(panels, source));
}
