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
    filmAlt: "The scale turns to show the example weight, 163.5 pounds.",
    orbit: "-35deg 58deg auto",
    intent: "Step on. Read the large digits or hear your weight aloud.",
    limit: "The scale would record weight without interpreting it.",
  },
  {
    id: "pillbox",
    short: "Pill Box",
    kind: "Pill organizer",
    alt: "Olo Pill Box with a recessed cup opening and blue TAKE button.",
    filmAlt: "A blue button sits beside a door that lifts to reveal one cup.",
    orbit: "20deg 58deg auto",
    intent: "A caregiver fills the cups. At the scheduled time, the blue button would open one.",
    limit: "An empty cup cannot tell us whether someone took the pills.",
  },
  {
    id: "mirror",
    short: "Mirror",
    kind: "Photo stand",
    alt: "Olo Mirror with a tilting round light, central lens and screen on the base.",
    filmAlt: "The light tilts to frame a photo and returns upright.",
    orbit: "-28deg 76deg auto",
    intent: "Tilt the light to frame the same spot again. Choose who sees the photo.",
    limit: "The shutter would turn off the camera. The stand would make no assessment.",
  },
  {
    id: "band",
    short: "Band",
    kind: "Cellular wristband",
    alt: "Olo Band with an orange help button below the display and a grey strap.",
    filmAlt: "The band turns to show a call symbol and the orange button.",
    orbit: "45deg 60deg auto",
    intent: "One button for a hands-free call.",
    limit: "There is no working call service here.",
  },
].map((d) => ({
  ...d,
  name: `Olo ${d.short}`,
  ...media(d.id, 8),
  model: `/devices/media/models/${d.id}.glb`,
}));

export const helpPath =
  "The call path is a proposal. Holding the help button through the countdown calls 911 directly, with the wearer on the line. Automatic events never dial 911. After a possible fall, the band would ask if you’re OK. If you don’t cancel, it would send an alert with location, call a staffed monitoring centre, then call your named contacts in order.";

export const mediaPaths = [family, ...devices].flatMap((set) => [
  set.film, set.poster, set.still, ...(set.model ? [set.model] : []),
]);
