// Captain Flint’s Stockade. A–A′ is the common axis of the plan and profile.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { round } = require("../../kit/shapes");
const { faults, weigh, writeJSON } = require("../../kit/write");
const { loadSheetSource, resolveCitations, buildSourceIndex, sheetTours, tagSheet, toldOf, outBase } = require("../../kit/source");
const { engravedPlaces } = require("../../kit/engraving");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");
const { fort } = require("./fort");
const { comparison, fence } = require("./base/stockade.json");

const GROUP = "treasure-island";
const SHEET = "treasure-island-stockade";
const ROOT = path.resolve(__dirname, "../../..");

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function writeStage(dir, stage = "live") {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
}

function resolveSheetDir(sheetId, outDir) {
  return outDir ? path.join(path.resolve(outDir), sheetId) : path.join(ROOT, "data", sheetId);
}

const SOLO_ROUTES = [
  {
    itinerary_id: "treasure-island/jim-hawkins",
    major: true,
    stops: [
      { id: "jim-hawkins/u0020-stockade-woods", place_id: "stockade-woods", labelKey: "vl-woods-roundshot", noteKey: "v-jim-woods", refs: ["ti-u0020"] },
      { id: "jim-hawkins/shoreward", place_id: "east-approach", labelKey: "vl-approach", noteKey: "v-jim-approach", refs: ["ti-u0020"] },
      { id: "jim-hawkins/u0020-stockade", place_id: "stockade", labelKey: "vl-climb-in", noteKey: "v-jim-climb", refs: ["ti-u0019", "ti-u0020"] },
      { id: "jim-hawkins/u0020-block-house", place_id: "block-house", labelKey: "vl-survey-house", noteKey: "v-jim-survey", refs: ["ti-u0020", "ti-u0021"] },
      { id: "jim-hawkins/u0022-stockade-2", place_id: "east-of-house", labelKey: "vl-sortie-open", noteKey: "v-jim-sortie", refs: ["ti-u0022"] },
      { id: "jim-hawkins/u0022-block-house-3", place_id: "block-house", labelKey: "vl-return-cover", noteKey: "v-jim-cover", refs: ["ti-u0022"] },
      { id: "jim-hawkins/u0023-stockade", place_id: "east-fence", labelKey: "vl-slip-east", noteKey: "v-jim-slip", refs: ["ti-u0023"] },
      { id: "jim-hawkins/u0028-stockade", place_id: "east-return", labelKey: "vl-return-east", noteKey: "v-jim-return", refs: ["ti-u0028"] },
      { id: "jim-hawkins/u0028-block-house", place_id: "block-house", labelKey: "vl-night-ambush", noteKey: "v-jim-ambush", refs: ["ti-u0028", "ti-u0029", "ti-u0030"] },
      { id: "jim-hawkins/u0031-stockade", place_id: "stockade", labelKey: "vl-parole-fence", noteKey: "v-jim-parole", refs: ["ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/dr-livesey",
    major: true,
    stops: [
      { id: "dr-livesey/u0017-stockade", place_id: "stockade", labelKey: "vl-scout-fort", noteKey: "v-liv-scout", refs: ["ti-u0017"] },
      { id: "dr-livesey/u0018-proper-landing-place-2", place_id: "proper-landing-place", labelKey: "vl-wade", noteKey: "v-liv-wade", refs: ["ti-u0018"] },
      { id: "dr-livesey/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-liv-strip", refs: ["ti-u0019"] },
      { id: "dr-livesey/u0019-block-house", place_id: "block-house", labelKey: "vl-guard-door", noteKey: "v-liv-house", refs: ["ti-u0019", "ti-u0020", "ti-u0022"] },
      { id: "dr-livesey/u0022-stockade-2", place_id: "knoll", labelKey: "vl-cutlass-charge", noteKey: "v-liv-sortie", refs: ["ti-u0022"] },
      { id: "dr-livesey/u0022-block-house-3", place_id: "block-house", labelKey: "vl-return-cover", noteKey: "v-liv-back", refs: ["ti-u0022", "ti-u0023"] },
      { id: "dr-livesey/u0023-stockade-woods", place_id: "stockade-woods", labelKey: "vl-north-chart", noteKey: "v-liv-north", refs: ["ti-u0023"] },
      { id: "dr-livesey/u0031-block-house", place_id: "block-house", labelKey: "vl-dawn-medicine", noteKey: "v-liv-treat", refs: ["ti-u0031"] },
      { id: "dr-livesey/u0031-stockade", place_id: "stockade", labelKey: "vl-parole-call", noteKey: "v-liv-fence", refs: ["ti-u0031"] },
      { id: "dr-livesey/u0031-stockade-woods-2", place_id: "trees", labelKey: "vl-brisk-return", noteKey: "v-liv-depart", refs: ["ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/captain-smollett",
    major: true,
    stops: [
      { id: "captain-smollett/u0018-proper-landing-place-2", place_id: "proper-landing-place", labelKey: "vl-wade", noteKey: "v-smo-wade", refs: ["ti-u0018"] },
      { id: "captain-smollett/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-smo-strip", refs: ["ti-u0018", "ti-u0019"] },
      { id: "captain-smollett/u0019-stockade", place_id: "stockade", labelKey: "vl-volley-corner", noteKey: "v-smo-volley", refs: ["ti-u0019"] },
      { id: "captain-smollett/u0019-block-house", place_id: "block-house", labelKey: "vl-hoist-colours", noteKey: "v-smo-flag", refs: ["ti-u0019"] },
      { id: "captain-smollett/u0021-block-house", place_id: "south-door", labelKey: "vl-parley", noteKey: "v-smo-parley", refs: ["ti-u0021"] },
      { id: "captain-smollett/u0022-block-house-2", place_id: "block-house", labelKey: "vl-direct-sortie", noteKey: "v-smo-order", refs: ["ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/long-john-silver",
    major: true,
    stops: [
      { id: "long-john-silver/u0019-stockade-tidal-shore", place_id: "stockade-tidal-shore", labelKey: "vl-tide-salvage", noteKey: "v-sil-tide", refs: ["ti-u0019"] },
      { id: "long-john-silver/u0021-trees", place_id: "trees", labelKey: "vl-truce-trees", noteKey: "v-sil-truce", refs: ["ti-u0021"] },
      { id: "long-john-silver/u0021-stockade-2", place_id: "stockade", labelKey: "vl-crutch-vault", noteKey: "v-sil-vault", refs: ["ti-u0021"] },
      { id: "long-john-silver/u0021-block-house-2", place_id: "truce-porch", labelKey: "vl-porch-parley", noteKey: "v-sil-parley", refs: ["ti-u0021"] },
      { id: "long-john-silver/u0021-trees-2", place_id: "trees", labelKey: "vl-stumbles-out", noteKey: "v-sil-retreat", refs: ["ti-u0021"] },
      { id: "long-john-silver/u0028-block-house", place_id: "block-house", labelKey: "vl-black-spot", noteKey: "v-sil-occupy", refs: ["ti-u0028", "ti-u0029", "ti-u0030"] },
      { id: "long-john-silver/u0031-stockade", place_id: "stockade", labelKey: "vl-slope-parole", noteKey: "v-sil-parole", refs: ["ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/abraham-gray",
    noteKey: "rt-gray",
    stops: [
      { id: "abraham-gray/u0018-proper-landing-place-2", place_id: "proper-landing-place", labelKey: "vl-wade", noteKey: "v-gra-wade", refs: ["ti-u0018"] },
      { id: "abraham-gray/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-gra-strip", refs: ["ti-u0019"] },
      { id: "abraham-gray/u0019-stockade", place_id: "stockade", labelKey: "vl-gray-fence", noteKey: "v-gra-fence", refs: ["ti-u0019"] },
      { id: "abraham-gray/u0019-block-house", place_id: "block-house", labelKey: "vl-gray-fort", noteKey: "v-gra-fort", refs: ["ti-u0019"] },
      { id: "abraham-gray/u0019-stockade-tidal-shore-2", place_id: "stockade-tidal-shore", labelKey: "vl-tide-scout", noteKey: "v-gra-tide", refs: ["ti-u0019"] },
      { id: "abraham-gray/u0022-block-house", place_id: "block-house", labelKey: "vl-north-ports", noteKey: "v-gra-north", refs: ["ti-u0021", "ti-u0022"] },
      { id: "abraham-gray/u0022-stockade-2", place_id: "east-of-house", labelKey: "vl-fells-anderson", noteKey: "v-gra-anderson", refs: ["ti-u0022"] },
      { id: "abraham-gray/u0022-block-house-3", place_id: "block-house", labelKey: "vl-return-cover", noteKey: "v-gra-back", refs: ["ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/squire-trelawney",
    noteKey: "rt-trelawney",
    stops: [
      { id: "squire-trelawney/u0018-proper-landing-place-2", place_id: "proper-landing-place", labelKey: "vl-wade", noteKey: "v-tre-wade", refs: ["ti-u0018"] },
      { id: "squire-trelawney/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-tre-strip", refs: ["ti-u0019"] },
      { id: "squire-trelawney/u0019-block-house", place_id: "block-house", labelKey: "vl-tre-watch", noteKey: "v-tre-watch", refs: ["ti-u0019", "ti-u0020"] },
      { id: "squire-trelawney/u0022-stockade", place_id: "knoll", labelKey: "vl-fire-basket", noteKey: "v-tre-fire", refs: ["ti-u0022"] },
      { id: "squire-trelawney/u0022-block-house", place_id: "block-house", labelKey: "vl-north-marksman", noteKey: "v-tre-north", refs: ["ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/job-anderson",
    noteKey: "rt-anderson",
    stops: [
      { id: "job-anderson/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-sw-rush", noteKey: "v-and-strip", refs: ["ti-u0019"] },
      { id: "job-anderson/u0019-stockade-2", place_id: "southwest-corner", labelKey: "vl-repulsed", noteKey: "v-and-repulse", refs: ["ti-u0019"] },
      { id: "job-anderson/u0022-stockade-woods", place_id: "stockade-woods", labelKey: "vl-north-rally", noteKey: "v-and-woods", refs: ["ti-u0022"] },
      { id: "job-anderson/u0022-block-house", place_id: "middle-slit", labelKey: "vl-mid-loophole", noteKey: "v-and-breach", refs: ["ti-u0022", "ti-u0023"] },
      { id: "job-anderson/east-of-house", place_id: "east-of-house", labelKey: "vl-fall", noteKey: "v-fall", refs: ["ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/george-merry",
    noteKey: "rt-merry",
    stops: [
      { id: "george-merry/u0029-block-house", place_id: "block-house", labelKey: "vl-dark-hold", noteKey: "v-mer-occupy", refs: ["ti-u0029", "ti-u0030"] },
      { id: "george-merry/u0030-stockade", place_id: "knoll", labelKey: "vl-slope-council", noteKey: "v-mer-council", refs: ["ti-u0029", "ti-u0030"] },
      { id: "george-merry/u0030-block-house", place_id: "block-house", labelKey: "vl-serves-spot", noteKey: "v-mer-spot", refs: ["ti-u0030", "ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/tom-morgan",
    noteKey: "rt-morgan",
    stops: [
      { id: "tom-morgan/u0029-block-house", place_id: "block-house", labelKey: "vl-draws-knife", noteKey: "v-mor-knife", refs: ["ti-u0029"] },
      { id: "tom-morgan/u0030-stockade", place_id: "knoll", labelKey: "vl-slope-council", noteKey: "v-mor-council", refs: ["ti-u0029", "ti-u0030"] },
      { id: "tom-morgan/u0030-block-house", place_id: "block-house", labelKey: "vl-return-council", noteKey: "v-mor-return", refs: ["ti-u0030"] },
    ],
  },
  {
    itinerary_id: "treasure-island/richard-joyce",
    noteKey: "rt-joyce",
    stops: [
      { id: "richard-joyce/u0017-stockade", place_id: "stockade", labelKey: "vl-first-cargo", noteKey: "v-joy-stores", refs: ["ti-u0017"] },
      { id: "richard-joyce/u0019-block-house", place_id: "block-house", labelKey: "vl-west-ports", noteKey: "v-joy-west", refs: ["ti-u0019", "ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/john-hunter",
    noteKey: "rt-hunter",
    stops: [
      { id: "john-hunter/u0017-stockade-3", place_id: "stockade", labelKey: "vl-first-cargo", noteKey: "v-hun-stores", refs: ["ti-u0017"] },
      { id: "john-hunter/u0019-block-house", place_id: "block-house", labelKey: "vl-hunter-flag", noteKey: "v-hun-flag", refs: ["ti-u0019"] },
      { id: "john-hunter/u0019-stockade-tidal-shore-2", place_id: "stockade-tidal-shore", labelKey: "vl-tide-scout", noteKey: "v-hun-tide", refs: ["ti-u0019"] },
      { id: "john-hunter/u0019-block-house-2", place_id: "block-house", labelKey: "vl-east-ports", noteKey: "v-hun-east", refs: ["ti-u0022", "ti-u0023"] },
    ],
  },
  {
    itinerary_id: "treasure-island/tom-redruth",
    noteKey: "rt-redruth",
    stops: [
      { id: "tom-redruth/u0018-proper-landing-place-2", place_id: "proper-landing-place", labelKey: "vl-wade", noteKey: "v-red-wade", refs: ["ti-u0018"] },
      { id: "tom-redruth/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-red-strip", refs: ["ti-u0018", "ti-u0019"] },
      { id: "tom-redruth/u0019-stockade", place_id: "outside-south", labelKey: "vl-falls-fence", noteKey: "v-red-shot", refs: ["ti-u0019"] },
      { id: "tom-redruth/u0019-block-house", place_id: "block-house", labelKey: "vl-dies-colours", noteKey: "v-red-dies", refs: ["ti-u0019"] },
    ],
  },
];

// Curated reading tour stop -> canonical place anchors & concise sentence-case labels
const TOUR_STOP_SPEC = {
  "stk-siege/redruth-flag": { place_id: "block-house", labelKey: "tl-redruth-flag" },
  "stk-siege/survey": { place_id: "stockade", labelKey: "tl-survey" },
  "stk-siege/parley": { place_id: "truce-porch", labelKey: "tl-parley" },
  "stk-siege/stations": { place_id: "block-house", labelKey: "tl-stations" },
  "stk-siege/volley": { place_id: "stockade-woods", labelKey: "tl-volley" },
  "stk-siege/breach": { place_id: "north-fence", labelKey: "tl-breach" },
  "stk-siege/middle": { place_id: "middle-slit", labelKey: "tl-middle" },
  "stk-siege/door": { place_id: "south-door", labelKey: "tl-door" },
  "stk-siege/sortie": { place_id: "east-of-house", labelKey: "tl-sortie" },
  "stk-camp/captured": { place_id: "south-door", labelKey: "tl-captured" },
  "stk-camp/morgans-knife": { place_id: "block-house", labelKey: "tl-knife" },
  "stk-camp/council": { place_id: "knoll", labelKey: "tl-council" },
  "stk-camp/black-spot": { place_id: "block-house", labelKey: "tl-black-spot" },
  "stk-camp/dawn-parole": { place_id: "stockade", labelKey: "tl-parole" },
};

const GROUP_STOPS = {
  "stockade-garrison": [
    { place_id: "strip-of-wood", labelKey: "gl-gar-strip", noteKey: "cg-gar-strip", refs: ["ti-u0018", "ti-u0019"] },
    { place_id: "stockade", labelKey: "gl-gar-palisade", noteKey: "cg-gar-palisade", refs: ["ti-u0019"] },
    { place_id: "block-house", labelKey: "gl-gar-house", noteKey: "cg-gar-house", refs: ["ti-u0019"] },
    { place_id: "knoll", labelKey: "gl-gar-knoll", noteKey: "cg-gar-knoll", refs: ["ti-u0020"] },
  ],
  "stockade-besiegers": [
    { place_id: "stockade-tidal-shore", labelKey: "gl-mut-tide", noteKey: "cg-mut-tide", refs: ["ti-u0019"] },
    { place_id: "trees", labelKey: "gl-mut-trees", noteKey: "cg-mut-trees", refs: ["ti-u0021"] },
    { place_id: "stockade", labelKey: "gl-mut-palisade", noteKey: "cg-mut-palisade", refs: ["ti-u0021"] },
    { place_id: "stockade-woods", labelKey: "gl-mut-woods", noteKey: "cg-mut-woods", refs: ["ti-u0022"] },
    { place_id: "middle-slit", labelKey: "gl-mut-middle", noteKey: "cg-mut-middle", refs: ["ti-u0022"] },
    { place_id: "block-house", labelKey: "gl-mut-house", noteKey: "cg-mut-house", refs: ["ti-u0029", "ti-u0030"] },
  ],
};

// A change of viewpoint can interrupt a tour even when somebody else's
// continuous walk joins exactly the same two stations.
const BREAK_BEFORE = {
  "jim-hawkins/shoreward": "gap-spit",
  "jim-hawkins/u0028-stockade": "gap-voyage",
  "dr-livesey/u0018-proper-landing-place-2": "gap-boat",
  "dr-livesey/u0031-block-house": "gap-doctor",
  "long-john-silver/u0021-trees": "gap-truce",
  "long-john-silver/u0028-block-house": "gap-occupation",
  "job-anderson/u0022-stockade-woods": "gap-anderson",
  "stk-siege/survey": "gap-jim",
  "stk-siege/volley": "gap-attack",
  "stk-siege/door": "gap-sortie",
  "stockade-garrison/knoll": "gap-burial",
  "stockade-besiegers/trees": "gap-truce",
  "stockade-besiegers/stockade-woods": "gap-attack",
  "stockade-besiegers/block-house": "gap-occupation",
};

// The walks and the assault follow the plan. The house cut and the long
// profile are other projections of these stations, never separate stops.
function connections({ measures: m, plan }) {
  const p = (s, e) => plan(s, e).map(round);
  const house = "block-house", wood = "stockade-woods", shore = "stockade-tidal-shore";
  const strip = "strip-of-wood", landing = "proper-landing-place";
  const extra = {
    "east-of-house": ["stockade", p(m.mid, m.E + 5)],
    "truce-porch": [house, p(m.S + 3, -2.5)],
    "outside-south": ["stockade", p(m.south + 3, -m.east + 4)],
    "southwest-corner": ["stockade", p(m.south, -m.east)],
    "middle-slit": [house, p(m.N, 0)],
    "east-fence": ["stockade", p(7, m.east)],
    "east-return": ["stockade", p(-3, m.east)],
    "east-approach": ["strip-of-wood", p(78, m.east)],
    "south-door": [house, p(m.S, -1.45)],
    "north-fence": ["stockade", p(m.north, 9)],
  };
  const legs = new Map();
  const link = (a, b, ...via) => legs.set(a + "/" + b, via);
  const passage = (a, b) => {
    const via = legs.get(a + "/" + b) || legs.get(b + "/" + a)?.slice().reverse();
    if (!via) throw Error("Missing stockade passage " + a + "/" + b);
    return via;
  };
  // Keep clear of the kettle on the centre line and the stream below it.
  const door = [p(-5, -1), extra["south-door"][1]];
  const porch = [...door, p(0, -2), p(4, -2.5)];
  const slope = [p(10, -4), p(16, -3), p(24, -4.5), p(32, -2)];
  const up = [...porch, ...slope].reverse();
  const crest = [p(3, -18), p(-4, -23), p(-19, -21), p(-28, -17)];
  const copse = [p(49, 5), p(56, 11)];
  const track = [p(48, -4), p(66, -6), p(71, -10), p(96, -7), p(117, -2)];
  const path = [p(149, 2), p(165, -5), p(176, -6), p(191, -2), p(212, -5), p(232, -3)];
  const beach = [p(244, 3), p(249, 5)];
  link("east-approach", "stockade", p(72, 36), p(63, 26), p(55, 18), p(51, 9), p(43, 4));
  link("stockade", house, ...up);
  const eastTurn = [...porch.slice(2), p(5, 9), p(4, 17), p(-2, 20)];
  link("south-door", "east-of-house", ...eastTurn);
  link(house, "east-of-house", ...door, ...eastTurn);
  link(house, "east-fence", ...porch, p(6, 15), p(4, 26), p(5, 38));
  link("east-return", house, p(-2, 34), p(-3, 25), p(1, 18), p(2, 7), p(2, 2), p(1, -1.7),
    p(0, -1.8), ...door.slice().reverse());
  link(landing, strip, ...path.slice().reverse());
  link(strip, house, ...track.slice().reverse(), p(m.south, 0), ...up);
  link(house, "knoll", ...porch, p(12, -3), p(16, -2));
  link(house, wood, ...porch, ...crest, p(m.north, -7), p(-62, -3));
  link(strip, "stockade", ...track.slice().reverse());
  // The party first reaches the middle of the fence, then follows
  // its outer face towards the fallen man at the southwest corner.
  link(strip, "outside-south", ...track.slice().reverse(), p(m.south + 1, 0), p(m.south + 2, -20));
  link("outside-south", house, p(m.south, -m.east + 4), p(25, -28), p(12, -9), ...porch.slice().reverse());
  link(house, "south-door", door[0]);
  link("truce-porch", house, p(0, -2), ...door.slice().reverse());
  link("trees", "stockade", ...copse.slice().reverse());
  link("stockade", "truce-porch", ...slope.slice().reverse(), p(4, -2.5));
  link("truce-porch", "trees", ...slope, p(m.south, 0), ...copse);
  link("stockade", shore, ...track, p(132, 0), ...path, ...beach);
  link(shore, house, ...beach.slice().reverse(), ...path.slice().reverse(), p(132, 0),
    ...track.slice().reverse(), p(m.south, 0), ...up);
  link(strip, "southwest-corner", p(104, -7), p(85, -18), p(68, -35), p(49, -43));
  const rush = [p(-67, 15), p(-55, 12)];
  const climb = [p(-36, 6), p(-28, 1)];
  link(wood, "north-fence", ...rush);
  link("north-fence", "middle-slit", ...climb);
  link(wood, "middle-slit", ...rush, extra["north-fence"][1], ...climb);
  link("middle-slit", "east-of-house", p(m.N - 3, 3), p(m.N - 3, 16), p(-19, 20));
  return { extra, passage, p, porch };
}

function layers(sheet, { measures: m, section }, { extra, p, porch, passage }) {
  const header = id => {
    const { label, note } = sheet.plate.layers.find(row => row.id === id);
    return { id, label, note, defaultOn: false };
  };
  // These are lines of sight through the actual openings at the plan cut.
  // In the elevation only the middle north loophole lies in the plane A–A′.
  const sight = points => ({ points, width: 1.65, dash: [1.1, 3], opacity: 0.92 });
  const lines = [];
  for (const [side, wall, limit] of [["north", m.N, m.north], ["south", m.S, m.south]]) {
    for (const offset of m.slit[side]) {
      for (const spread of [-0.36, 0.36]) {
        lines.push(sight([p(wall, offset), p(limit, offset * 2 + spread * Math.abs(limit - wall))]));
      }
    }
  }
  for (const [side, wall, limit] of [["east", m.E, m.east], ["west", m.W, -m.east]]) {
    for (const station of m.slit[side]) {
      for (const spread of [-0.36, 0.36]) {
        lines.push(sight([p(station, wall), p(2 * station - m.mid + spread * Math.abs(limit - wall), limit)]));
      }
    }
  }
  lines.push(sight([section(m.N, m.top + (m.port + 0.5) * m.rise).map(round),
    section(m.north, m.grade(m.north) + fence.height).map(round)]));
  const watch = { ...header("loophole-firing-sectors"), kind: "zone", lines };
  const assault = { ...header("northern-breach-sortie"), kind: "front", lines: [],
    markers: [{ at: p(m.north, -16), kind: "diamond", r: 5 }] };
  const solid = [72, 0.2];
  const arrow = (points, dash = solid) => {
    const [a,b] = points.at(-2), [x,y] = points.at(-1);
    const len = Math.hypot(x-a, y-b), dx = (x-a)/len, dy = (y-b)/len;
    const tip = d => [round(x - 9*dx - d*dy), round(y - 9*dy + d*dx)];
    assault.lines.push({ points, width: 2.1, dash },
      { points: [tip(-4), [x,y], tip(4)], width: 2.1, dash: solid });
  };
  arrow([...passage("stockade-woods", "middle-slit"), extra["middle-slit"][1]]);
  arrow([p(-64, -7), p(m.north, -9), p(-34, -12), p(-27, -14), p(m.N - 2, -19.5),
    p(-16, -21), p(-9, -21.5), p(-2, -20.5), p(1, -18), p(2, -7), extra["south-door"][1]]);
  arrow([p(-62, 31), p(m.north, 25), p(-33, 23), p(-24, 19), p(-19, 18), p(m.slit.east[0], m.E)]);
  arrow([...passage("block-house", "east-of-house"), extra["east-of-house"][1]], [6, 3]);
  arrow([...porch, p(8, -7), p(15, -11)], [6, 3]);
  return [watch, assault];
}

function generate(outDir) {
  const { group: groupData, sheet } = loadSheetSource(GROUP, SHEET);
  const plate = fort(), paths = connections(plate);
  const dir = resolveSheetDir(SHEET, outDir);
  const cap = (sheet.wording && sheet.wording.captions) || {};

  const placeName = (pid) => {
    if (paths.extra[pid]) return curly(cap[pid]);
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`${SHEET}: unknown place "${pid}"`);
    return curly(p.name);
  };

  const locatorFromRefs = (refIds) =>
    [...new Set((refIds || []).map((id) => groupData.unitOf.get(id)?.label).filter(Boolean))].join("; ");

  // Keep the canonical visit ids, including on the smaller plan stations.
  const bookSrc = buildSourceIndex(groupData, [], { autoAdd: true });
  const sheetRouteMeta = new Map((sheet.books?.[0]?.routes || []).map((r) => [r.itinerary_id, r]));
  const soloByItId = new Map();
  const routes = [];

  for (const cfg of SOLO_ROUTES) {
    const it = groupData.byId.itineraries.get(cfg.itinerary_id);
    if (!it) throw new Error(`${SHEET}: unknown itinerary "${cfg.itinerary_id}"`);
    const meta = sheetRouteMeta.get(cfg.itinerary_id) || {};
    const visits = cfg.stops.map((st) => ({
      id: st.id,
      place: placeName(st.place_id),
      label: curly(cap[st.labelKey]),
      locator: locatorFromRefs(st.refs),
      note: curly(cap[st.noteKey]),
      refs: bookSrc.refs(st.refs),
    }));
    const note = curly(meta.note || cap[cfg.noteKey]);
    if (!note) throw new Error(`${SHEET}: missing route note for "${cfg.itinerary_id}"`);
    const routeObj = {
      name: curly(it.name),
      ...(cfg.major ? { major: true } : {}),
      ...(meta.time ? { time: curly(meta.time) } : {}),
      note,
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
    soloByItId.set(cfg.itinerary_id, routeObj);
    routes.push(routeObj);
  }

  // Curated tours use the same stations as character journeys.
  const rawTours = sheetTours(groupData, SHEET);
  for (const t of rawTours) {
    const visits = t.stops.map((st) => {
      const spec = TOUR_STOP_SPEC[st.id];
      if (!spec) throw new Error(`${SHEET}: unmapped tour stop "${st.id}"`);
      const rec = groupData.byId.events.get(st.event_id) || {};
      return {
        id: st.id,
        place: placeName(spec.place_id),
        label: curly(cap[spec.labelKey] || st.label || placeName(spec.place_id)),
        locator: curly(st.locator || rec.locator),
        note: curly(st.note || rec.note),
        refs: bookSrc.refs(st.refs || rec.refs || []),
      };
    });
    routes.push({
      name: curly(t.name),
      ...(t.major ? { major: true } : {}),
      note: curly(t.note),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const volSpec = (sheet.books && sheet.books[0]) || {};
  const bookDoc = {
    title: curly(volSpec.title || sheet.title),
    series: curly(volSpec.series || sheet.title),
    limits: curly(volSpec.limits),
    sources: bookSrc.list,
    routes,
  };

  const places = engravedPlaces(groupData, sheet, plate, placeName);
  // Neither the distant beach nor the wood behind the colours has a visit.
  for (const id of ["beach-near-the-stockade", "wood-under-the-union-jack"]) {
    const name = placeName(id);
    const { at, minZoom } = places.settlements[name];
    places.details[name] = { at, minZoom };
    delete places.settlements[name];
    delete places.within[name];
  }
  for (const [id, [parent, at]] of Object.entries(paths.extra)) {
    places.estimates[placeName(id)] = at;
    places.within[placeName(id)] = placeName(parent);
  }
  const overlays = layers(sheet, plate, paths);
  const geography = {
    chart: "elevation", horizon: 960, allEstimated: true,
    note: curly(sheet.note),
    sources: resolveCitations(groupData, [...new Set([...sheet.sources, ...comparison.refs])]),
    scale: plate.scale, engraving: plate.rows, overlays, sets: sheet.plate.sets,
  };
  tagSheet(groupData, SHEET, { geography, places, books: [bookDoc] });

  // The two parties cite the visits of their members.
  for (const cg of sheet.character_groups || []) {
    const matched = (cg.itinerary_ids || []).map((id) => soloByItId.get(id)).filter(Boolean);
    const stopSpecs = GROUP_STOPS[cg.id] || [];
    if (!matched.length || stopSpecs.length < 2) continue;
    const visits = stopSpecs.map((st) => {
      const told = toldOf(groupData, { refs: st.refs });
      return {
        id: `${cg.id}/${st.place_id}`,
        place: placeName(st.place_id),
        label: curly(cap[st.labelKey] || placeName(st.place_id)),
        locator: locatorFromRefs(st.refs),
        note: curly(cap[st.noteKey]),
        refs: bookSrc.refs(st.refs),
        ...(told ? { told } : {}),
      };
    });
    bookDoc.routes.push({
      name: curly(cg.label),
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      note: curly(cg.note),
      refs: [...new Set([...matched.flatMap((m) => m.refs), ...visits.flatMap((v) => v.refs)])].sort((a, b) => a - b),
      members: [...new Set(matched.map((m) => m.name))],
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const ids = { ...places.ids };
  for (const id of Object.keys(paths.extra)) ids[placeName(id)] = id;
  const passages = [], walked = new Set();
  for (const { name, stops, visits } of routes) {
    for (let i = 1; i < stops.length; i++) {
      const from = stops[i-1], to = stops[i], key = ids[from] + "/" + ids[to];
      const gap = BREAK_BEFORE[visits[i].id];
      if (gap) {
        passages.push({ from, to, directed: true, names: [name], break: curly(cap[gap]) });
        continue;
      }
      if (walked.has(key)) continue;
      walked.add(key);
      const via = paths.passage(ids[from], ids[to]);
      passages.push({ from, to, directed: true, mode: "land", via });
    }
  }

  const errs = faults({
    id: SHEET,
    name: curly(sheet.name),
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [bookDoc],
  });
  if (errs.length) throw new Error(`${SHEET} faults:\n  - ${errs.join("\n  - ")}`);

  const mapDoc = {
    version: 1,
    standard: 4,
    tier: sheet.tier || "atlas",
    id: SHEET,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    kind: curly(sheet.kind),
    companion: sheet.companion,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "book-01.json"), bookDoc);
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  console.log(
    `[${SHEET}] engraving=${plate.rows.length} overlays=${overlays.length} passages=${passages.length} routes=${bookDoc.routes.length} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip`,
  );
  return { dir, spec: mapPath, ...stats, gzipBytes };
}

module.exports = { generate, SHEET };

if (require.main === module) generate(outBase());
