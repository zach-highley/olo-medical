import { element, fold, menu, render, sections, swap } from "./parts.mjs";
import { arrow } from "./navigation.mjs";
import { forFamily } from "./requests.mjs";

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
    fold("Asking family to help", forFamily(family)),
    backup, dialog,
  ];
}

function doctor([hero, labs, record, patient, contact, backup, dialog]) {
  const start = edit(hero, "A week after bypass.", "Thomas feels better. What changed since discharge?")
    .replace("For doctors · After CABG", "For doctors")
    .replace('<div class="actions speak-actions">', `<div class="actions speak-actions"><a class="action" href="/heart/#check-in">Show a patient ${arrow}</a>`)
    .replace('<a class="action" href="#example-call">', '<a class="line" href="#example-call">');
  // Keep attribution and the daily table together when expanded or printed.
  const readings = record
    .replace('<table role="table" class="record-grid number">', '<details class="chart-sources"><summary>Daily readings and sources</summary>$&')
    .replace('<div class="ask">', '</details><div class="ask">')
    .replace("Review the prompts and all three calls", "Review the three calls")
    .replace("This fictional handout combines the visit note, log and trends. The patient decides what to share. Entries don’t go to a clinician inbox.",
      "Fictional example. Patients choose what to share. Entries don’t go to a clinician inbox.");
  if (!readings.includes("chart-sources")) throw Error("Visit note table changed");
  return [
    start,
    menu([["#record", "Read his note"], ["/heart/record/", "See all seven days"]]),
    readings, fold("Review the lab result", labs),
    fold("What Thomas sees", patient), fold("Talk with Olo", contact),
    backup, dialog,
  ];
}

function heart([hero, film, timeline, check, next, start, backup, dialog]) {
  const copy = element(edit(hero, "What do I say when I call?", "Listen to Thomas explain how he feels a week after bypass."), '<div class="hero-copy">')
    .replace('<div class="hero-copy">', '<div class="stack"><p class="kicker">Olo Heart</p>');
  const intro = `<section class="measure everyday" aria-labelledby="headline">
    ${copy}
    <img class="photo call" alt="Thomas listens on the phone at home." width="1536" height="1024" fetchpriority="high"
      src="/assets/call.webp" srcset="/assets/call-800.webp 800w, /assets/call.webp 1536w" sizes="(max-width:47em) 94vw, 44vw">
  </section>`;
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
  let short = edit(hero, "The first 30 days home.", "A wristband and two daily questions help patients prepare for a call after bypass.");
  const contract = element(short, "<p>We propose");
  short = short.replace(contract, "");
  medicare = medicare.replace("<p>We propose a direct hospital contract.", contract + "<p>We propose a direct hospital contract.");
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

function rehearsal([intro, exercise, repeat]) {
  const head = edit(intro, "Rehearse a call.", "Two people. Three minutes. What changed at home?");
  // Also useful when the exercise script is still in flight or was blocked.
  const setup = swap(exercise, "<noscript>", `<section class="without-cases stack">
      <h2>Try it aloud.</h2>
      <p>One person plays the caller. Make up a change you noticed at home. Leave out any real patient details.</p>
      <p>The other person plays the nurse.</p>
      <a class="line" href="#nurse">Use the four questions ${arrow}</a>
    </section>`)
    .replace("Choose a round", "Choose a case")
    .replace("It’s 8:14 AM on Nov 17, 2026. In this exercise, a nurse picks up on the first try. Use only these fictional details.",
      "Nov 17, 2026 · 8:14 AM. A nurse answers. Use only these fictional details.")
    .replace("The wristband is required for Olo Heart. Here you choose which notes the caller can see.",
      "Olo Heart requires the wristband. Choose what the caller can see.");
  const more = repeat
    .replace("<h2>Try a different round</h2>", "<h2>Compare two calls.</h2>");
  return [head, setup, fold("Try another round", more)];
}

function about([hero, people, heart, privacy, images, contact]) {
  const credit = `<p>Coffee at eight uses licensed footage and synthetic voices. The people play fictional roles. App scenes use the iPhone Simulator and a browser with isolated TEST accounts and sample data. The notification and phone calls are staged. The four device designs are concepts. Other films use AI illustrations and a synthetic Scale voice.</p>
      <p><a href="https://github.com/zach-highley/olo-medical/tree/main/site/film" rel="noreferrer">Film credits</a></p>`;
  return [
    edit(hero, "Between visits.", "We’re building Olo Heart to help people explain what changed after bypass surgery."),
    people, fold("Why start with the heart?", heart),
    fold("Privacy and sharing", privacy.replace("No one is watching for a change in your readings.",
      'No clinic receives alerts. In Olo Family on the web, you and one person you trust can turn on <a href="/devices#family">family alerts</a>. They see the reason. Your readings stay private.')), fold("About the images", images.replace(/<p>The scenes on this site[\s\S]*?<\/p>/, credit)), contact,
  ];
}

function evidence([hero, , returns, activity, care, medicare, cases]) {
  return [
    edit(hero, "Recovery after bypass.", "Seven studies on life after surgery."),
    fold("Readmissions", returns), fold("Life at home", activity),
    fold("Follow-up calls and visits", care), fold("Medicare measures", medicare),
    fold("Research on Olo Heart", cases),
  ];
}

function companion([hero, family, intro, week]) {
  const photo = family.match(/<img class="photo morning"[^>]+>/)[0];
  const words = edit(hero, "Pair your band.", "Start in Olo. Use Olo Heart for your recovery after bypass.")
    .replace('<section class="measure teach">', '<section class="measure origin"><div class="stack">')
    .replace('</section>', `</div>${photo}</section>`);
  const text = family.replace(photo, "").replace("measure block morning-story", "measure block family-copy")
    .replace("There are no automatic texts.", 'Texts are separate from <a href="/devices#family">family alerts</a>. Both people must agree to alerts.');
  return [
    words, fold("Sharing with family", text),
    swap(intro, '<p class="lead"', '<p class="lead">Explore a fictional week in the Olo app, separate from Olo Heart.</p>'),
    swap(week, '<p class="small context"', '<p class="small context">You enter how you feel. The band counts steps and estimates sleep. Olo estimates resting heart rate across the day. Daily changes can have many causes.</p>'),
  ];
}

function record([hero, limits, calls, daily, readings, more, next]) {
  return [
    edit(hero, "Seven days at home.", "Thomas struggled to eat on Tuesday. By Sunday he felt better."),
    limits.replace("This walkthrough brings several iPhone screens together. Calls reflect the patient’s recollection. He chooses what to show. Olo Heart doesn’t monitor calls, send entries to a clinic or confirm the advice someone received.",
      "Thomas records calls from memory. He chooses what to show. Olo Heart doesn’t monitor calls, verify advice or send entries to a clinic."),
    daily.replace("Each morning he compared how he felt with the day he left the hospital. Activities refer to the day before.",
      "He compares each morning with discharge day. Activities are from yesterday."),
    fold("Calls and alerts", calls), fold("All seven days", readings),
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
  "/for/hospitals/rehearsal/": [3, rehearsal],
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
