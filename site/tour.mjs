// Short films for the tour and the geometry behind the optional gallery.
// The studio uses a square 36 mm sensor and 82 mm lens. Aim and distance
// are the first Blender camera pose in glTF metres, in X, Z, -Y order.
export const studioFov = 2 * Math.atan(18 / 82) * 180 / Math.PI;
export const exposure = { band: 0.52, scale: 0.87, pillbox: 0.45, mirror: 0.53 };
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
    aim: [-0.00027291756, 0.031838596, 0.0011969088],
    distance: 0.1808602,
    arc: -18,
    name: "Band",
    headline: "Phone out of reach?",
    lead: "Hold one button to call for help from your wrist.",
    description: "A finger presses an illustrated orange button on a band. A call symbol lights up.",
    photo: "A hand reaches for the orange button on a wristband at home.",
    alt: "Olo Band with an orange help button on the wristband",
    action: "The wristband turns to show a glowing call icon.",
    orbit: [52, 56, 40, 56, -21, 21],
    point: "0 0.057 0.0178",
    label: "Help button",
  },
  {
    id: "scale",
    aim: [-0.003533185, -0.003895171, 0.023110582],
    distance: 1.6759765,
    arc: -15,
    name: "Scale",
    headline: "Hear your weight.",
    lead: "Step on and hear the number without bending down.",
    description: "A person steps onto a scale. An example display reads 163.5 pounds.",
    photo: "Feet on a scale with a large display reading 163.5 pounds.",
    alt: "Olo Scale with a wide display at the toe",
    action: "A dark glass scale turns to show the same reading in large digits.",
    orbit: [-50, 49, -38, 49, 9, 17],
    point: "0 0.038 0.218",
    label: "Weight display",
  },
  {
    id: "pillbox",
    aim: [0.006611117, 0.03933116, 0.010906883],
    distance: 0.7619215,
    arc: 20,
    name: "Pill Box",
    headline: "Just the morning cup.",
    lead: "One button would open only the cup that’s due.",
    description: "Hands sort a weekly organizer. At 8 a.m., the blue button would open the morning cup.",
    photo: "A finger hovers over the blue button beside one small cup.",
    alt: "Olo Pill Box with a blue TAKE button and one small door",
    action: "The door lifts at the front of the pill box beside the blue button.",
    orbit: [44, 58, 32, 58, -10, 68],
    point: "0.04 0.1085 0.085",
    label: "TAKE button",
  },
  {
    id: "mirror",
    aim: [0.013852365, 0.1994197, 0.01659863],
    distance: 1.2429006,
    arc: -4,
    name: "Mirror",
    headline: "What changed since yesterday?",
    lead: "Match the angle and light for two photos you can compare.",
    description: "A woman turns toward her mirror. Guides line up the next photo.",
    photo: "A woman lines up her face with the lit mirror at home.",
    alt: "Olo Mirror photo stand with a tilting head and lens shutter",
    action: "The round light tilts toward the person taking the photo.",
    orbit: [-46, 76, -34, 76, 20, 87],
    point: "0 0.33 0.111",
    normal: "0 0 1",
    label: "Lens shutter",
  },
].map((device) => ({ ...device, ...media(device.id), routine: `/devices/media/film/${device.id}-home.mp4`, home: `/edition/at-home-${device.id}.webp`, model: `/devices/media/models/${device.id}.glb` }));

const galleryPaths = [family, ...devices].flatMap((set) => [
  set.film, set.poster, set.still, set.hero, ...(set.model ? [set.model] : []),
]);

const feature = name => `/devices/media/film/${name}.mp4`;
export const film = feature("coffee");
export const portraitFilm = feature("coffee-phone");
export const preview = feature("check-on-dad");
export const setupFilm = feature("family-setup");
export const captions = film.replace(/mp4$/, "vtt");
const picture = name => `/devices/media/img/${name}.webp`;
export const images = {
  opening: picture("together"), before: picture("first-call"),
  after: picture("written-down"), setup: picture("family-setup"),
};

// Earlier films remain available at their original URLs for older links.
const earlier = [picture("morning"), feature("morning"), picture("check-on-dad"),
  feature("his-request"), picture("his-request"), feature("five-fifteen"), "/devices/media/film/five-fifteen.vtt",
  feature("their-call"), feature("their-call-phone"), "/devices/media/film/their-call.vtt",
  ...["carolina", "sanfrancisco", "papers", "pen"].map(picture)];
export const mediaPaths = [
  ...galleryPaths, ...earlier, film, portraitFilm, preview, setupFilm, captions,
  ...Object.values(images), ...devices.map(d => d.routine),
];
