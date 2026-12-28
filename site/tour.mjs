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
    headline: "Phone out of reach?",
    lead: "Hold the orange button for a hands-free call.",
    detail: "Talk from your wrist while your phone stays on the table.",
    reveal: "Hands-free calling",
    photo: "A hand reaches for the orange button on a wristband at home.",
    alt: "Olo Band with an orange help button on the wristband",
    action: "The wristband turns to show a glowing call icon.",
    orbit: [52, 56, 40, 56, -21, 21],
    point: "0 0.057 0.0178",
    label: "Help button",
  },
  {
    id: "scale",
    name: "Scale",
    headline: "Hear your weight.",
    lead: "Step on. Listen. No bending down.",
    detail: "You can also read the number in large digits.",
    reveal: "Example · 163.5 pounds",
    photo: "Feet on a scale with a large display reading 163.5 pounds.",
    alt: "Olo Scale with a wide display at the toe",
    action: "A dark glass scale turns to show the same reading in large digits.",
    orbit: [-50, 49, -38, 49, 9, 17],
    point: "0 0.038 0.218",
    label: "Weight display",
  },
  {
    id: "pillbox",
    name: "Pill Box",
    headline: "Which cup is next?",
    lead: "The blue button opens one scheduled cup.",
    detail: "At 8 a.m., only the morning cup comes to the door.",
    reveal: "One cup at a time",
    photo: "A finger hovers over the blue button beside one small cup.",
    alt: "Olo Pill Box with a blue TAKE button and one small door",
    action: "The door lifts at the front of the pill box beside the blue button.",
    orbit: [44, 58, 32, 58, -10, 68],
    point: "0.04 0.1085 0.085",
    label: "TAKE button",
  },
  {
    id: "mirror",
    name: "Mirror",
    headline: "Same spot. Same light.",
    lead: "Take a photo you can compare with yesterday’s.",
    detail: "Tilt to match the angle. Choose who sees it.",
    reveal: "Guided framing",
    photo: "A woman lines up her face with the lit mirror at home.",
    alt: "Olo Mirror photo stand with a tilting head and lens shutter",
    action: "The round light tilts toward the person taking the photo.",
    orbit: [-46, 76, -34, 76, 20, 87],
    point: "0 0.33 0.111",
    normal: "0 0 1",
    label: "Lens shutter",
  },
].map((device) => ({ ...device, ...media(device.id), home: `/edition/at-home-${device.id}.webp`, model: `/devices/media/models/${device.id}.glb` }));

export const mediaPaths = [family, ...devices].flatMap((set) => [
  set.film, set.poster, set.still, set.hero, ...(set.model ? [set.model] : []),
]);
