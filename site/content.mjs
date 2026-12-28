// See DESIGN-SOURCES.md for the engineering inputs to this preview.
const media = (id, seconds) => ({
  film: `/devices/media/film/${id}.mp4`,
  poster: `/devices/media/film/${id}.jpg`,
  still: `/devices/media/img/${id}.webp`,
  duration: `0:${String(seconds).padStart(2, "0")}`,
});

export const family = {
  ...media("family", 12),
  name: "Olo devices",
  alt: "The scale on the left, the Mirror behind the wristband, and the pill box on the right.",
  filmAlt: "A slow view around the four device designs together.",
};

export const devices = [
  {
    id: "scale",
    short: "Scale",
    kind: "Bathroom scale",
    alt: "Olo Scale from above, with a wide display at the toe.",
    filmAlt: "The scale separates into layers, showing the platform, frame and feet.",
    orbit: "-35deg 58deg auto",
    intent: "Four sensors under the platform would work together to give one reading. The scale is designed to show your weight in large digits near your toes and say it aloud.",
    limit: "The scale would record weight without interpreting a change.",
    figures: [["48 mm", "Digit height"], ["2.45 s", "Averaging time"]],
    status: "Both circuit boards have layouts. The sensors specify at least 5 V, but the design supplies 3.3 V. The battery model also falls short under heavy use.",
    connection: ["Cellular (LTE‑M)", "Weight"],
    trial: "Fit one corner",
    question: "Can the sensor sit flat without pinching the cable?",
  },
  {
    id: "pillbox",
    short: "Pill Box",
    kind: "Locked carousel",
    alt: "Olo Pill Box with a recessed cup opening and blue TAKE button.",
    filmAlt: "A cutaway shows the cups around the tray and the door opening.",
    orbit: "20deg 58deg auto",
    intent: "A caregiver would fill a week of cups. At the scheduled time the tray would bring one cup to the door. Pressing TAKE would unlock it.",
    limit: "A camera would look into that cup. An empty cup cannot tell us whether someone took the pills.",
    figures: [["28", "Removable cups"], ["4", "Cups per day"]],
    status: "In the model, the door catches the cup when it lifts straight up. Access during a power cut is unresolved. We still need to verify the 85 dBA tone target at one metre.",
    connection: ["Wi‑Fi or LTE‑M", "Cup and door activity"],
    trial: "Make a three-cup section",
    question: "Can someone lift one empty cup while the others stay out of reach?",
  },
  {
    id: "mirror",
    short: "Mirror",
    kind: "Photo stand",
    alt: "Olo Mirror with a tilting round light, central lens and screen on the base.",
    filmAlt: "The round head tilts on its supports and the shutter slides over the lens.",
    orbit: "-28deg 76deg auto",
    intent: "To photograph the same spot again, you could tilt the head and use the ring of lights to frame the shot. You would choose who gets the photo.",
    limit: "A sliding shutter would cover the lens and cut camera power. A person would need to look at each photo. The stand would make no assessment.",
    figures: [["48", "White LEDs"], ["−10° to 65°", "Head tilt"]],
    status: "The base now has two board layouts. If the guiding lights stay on, the model predicts a temperature rise of 21.2 °C against a limit of 16 °C. The camera fit also needs checking.",
    connection: ["Wi‑Fi", "Photos you choose to share"],
    trial: "Fit the shutter and window",
    question: "Is there room for the camera? A separate fixture would check heat with the lights on.",
  },
  {
    id: "band",
    short: "Band",
    kind: "Cellular wristband",
    alt: "Olo Band with a coral help button above the display and a grey strap.",
    filmAlt: "The wristband opens into a view of the display, case and electronics.",
    orbit: "45deg 60deg auto",
    intent: "One large button on the wrist, with a speaker and two microphones for a hands-free call. The design also includes step counts, pulse trends and a charging cradle.",
    limit: "Calling would need battery power and a cellular signal. There is no working call service here.",
    figures: [["38 × 44 mm", "Case body"], ["2", "Microphones"]],
    status: "The speaker clears the board parts in the model. The display cable still collides and the board has 113 open connections. The battery estimate falls short under heavy use. The fall model missed most staged falls.",
    connection: ["Cellular (LTE‑M)", "Activity summaries"],
    trial: "Fit the display and speaker",
    question: "Can the cable fold into the case and leave room for the speaker and strap?",
  },
].map((d) => ({
  ...d,
  name: `Olo ${d.short}`,
  ...media(d.id, 8),
  model: `/devices/media/models/${d.id}.glb`,
}));

export const helpPath =
  "The call path is a proposal. Holding the help button through the countdown calls 911 directly, with the wearer on the line. Automatic events never dial 911. After a possible fall, the band would ask if you’re OK. If you don’t cancel, it would send an alert with location, call a staffed monitoring centre, then call your named contacts in order.";

export const cuff = {
  name: "Upper-arm cuff",
  connection: ["Bluetooth to the phone app", "Blood pressure reading"],
};

export const mediaPaths = [family, ...devices].flatMap((set) => [
  set.film, set.poster, set.still, ...(set.model ? [set.model] : []),
]);
