// Words and real CAD media for /devices. Camera angles are in degrees.
// Hotspots use metres in the published GLBs' coordinate system.
const media = (id) => ({
  film: `/devices/media/film/${id}.mp4`,
  poster: `/devices/media/film/${id}.jpg`,
  still: `/devices/media/img/${id}.webp`,
  hero: `/devices/media/motion/${id}-poster.webp`,
});

export const family = media("family");

export const devices = [
  {
    id: "band",
    name: "Band",
    lead: "One button for a hands-free call.",
    detail: "A speaker and two microphones, right on your wrist.",
    reveal: "Inside the cellular design",
    alt: "Olo Band with a coral help button on the wristband",
    action: "The display, help button and case lift apart to reveal the circuit board.",
    orbit: [40, 56, -26, 35],
    point: "0 0.057 0.0178",
    label: "Help button",
  },
  {
    id: "scale",
    name: "Scale",
    lead: "Your weight, in large digits or read aloud.",
    detail: "Four sensors work together, one at each corner.",
    reveal: "Cellular radio under the glass",
    alt: "Olo Scale with a wide display at the toe",
    action: "The glass lifts off to reveal the frame, electronics and four corner sensors.",
    orbit: [-38, 49, 33, 68],
    point: "0 0.038 0.218",
    label: "Weight display",
  },
  {
    id: "pillbox",
    name: "Pill Box",
    lead: "A week of doses. One cup at a time.",
    detail: "The carousel lines up one cup. TAKE unlocks the door.",
    reveal: "28 cups · 7 days",
    alt: "Olo Pill Box with a blue TAKE button and one small door",
    action: "A cutaway shows the carousel turning, then the single dose door opens.",
    orbit: [32, 58, -24, 31],
    point: "0.04 0.1085 0.085",
    label: "TAKE button",
  },
  {
    id: "mirror",
    name: "Mirror",
    lead: "Frame the same photo, day after day.",
    detail: "Slide the shutter. Tilt the light and lens.",
    jump: "See it tilt",
    reveal: "A 65° tilt",
    alt: "Olo Mirror photo stand with a tilting head and lens shutter",
    action: "The lens shutter slides open and the head tilts down on its hinges.",
    orbit: [-34, 76, 27, 83],
    point: "0 0.33 0.111",
    normal: "0 0 1",
    label: "Lens shutter",
  },
].map((device) => ({ ...device, ...media(device.id), model: `/devices/media/models/${device.id}.glb` }));

export const mediaPaths = [family, ...devices].flatMap((set) => [
  set.film, set.poster, set.still, set.hero, ...(set.model ? [set.model] : []),
]);
