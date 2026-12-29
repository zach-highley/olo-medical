import { swap } from "./parts.mjs";

// Same four generic drafts as Olo Heart. No personal details are interpolated.
export const requests = new Map([
  ["Help with a call", "Can we make a call together? I need help taking notes."],
  ["Help me follow up", "Can you help me follow up on my call?"],
  ["Help with my wristband", "Can you help me connect my wristband to my phone?"],
  ["Keep me company", "Could you call me? I’d like some company."],
]);

// Keep the pinned patient guide's controls and keyboard behavior.
export function forFamily(section) {
  const found = new Set();
  const short = section.replace(/(<\/svg>([^<]+)<\/p><p class="draft-text">)[^<]+/g, (_, head, title) => {
    if (!requests.has(title) || found.has(title)) throw Error("Review the family request " + title);
    found.add(title);
    return head + requests.get(title);
  });
  if (found.size !== requests.size) throw Error("Review the patient guide's family examples");
  return swap(short, '<div class="answer">', `<div class="answer">
    <p>In Olo Heart, tap <strong>Call or ask for help</strong>, then <strong>Ask family or a friend</strong>.</p>
    <p>Check the name and text. You decide whether to send. The draft leaves out readings and photos. Check Messages for delivery.</p>
    <p>Need help now? Call directly. In a US emergency, call 911. Don’t wait for a reply.</p>
    <p><a href="/companion/#family">How families use Olo</a></p>
  </div>`).replace("<details open>", "<details>")
    .replace("These are examples. This page can’t send messages.", "Example only. Nothing is sent.");
}
