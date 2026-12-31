// A longitudinal section carries the journeys. The two aligned half-plans
// and the body plan use the same feet and offsets as the section.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const { faults, weigh, writeJSON: writeKitJSON } = require("../../kit/write");
const { loadSheetSource, resolveCitations, buildSourceIndex, sheetTours, tagSheet, outBase } = require("../../kit/source");
const { engravedPlaces } = require("../../kit/engraving");
const { ship } = require("./ship");
const { model, spaces, structure, fittings, rig } = require("./base/hispaniola.json");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "treasure-island";
const SHEET_ID = "treasure-island-hispaniola";

const TEXT_KEYS = new Set([
  "note", "label", "name", "title", "basis", "uncertainty", "travel",
  "limits", "text", "break", "heading", "shortLabel", "sublabel", "date", "time", "subtitle",
]);

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function curlyTree(v) {
  if (Array.isArray(v)) return v.map(curlyTree);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      out[k] = typeof val === "string" && TEXT_KEYS.has(k) ? curly(val) : curlyTree(val);
    }
    return out;
  }
  return v;
}

function writeCompactJSON(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  writeKitJSON(filePath, curlyTree(data));
}

function writeStage(dir, stage = "live") {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
}

// Additional stations keep their own links, leaving previously published visits intact.
const station = (pid, key, ref) => ({
  pid, key, lblKey: "v-" + key + "-lbl", noteKey: "v-" + key + "-note", refs: [ref],
});
const SOLO_ROUTES = [
  {
    itinerary_id: "treasure-island/jim-hawkins",
    major: true,
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-jim-1-lbl", noteKey: "v-jim-1-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-deck", lblKey: "v-jim-2-lbl", noteKey: "v-jim-2-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-galley", lblKey: "v-jim-3-lbl", noteKey: "v-jim-3-note", refs: ["ti-u0011"] },
      { pid: "apple-barrel", lblKey: "v-jim-4-lbl", noteKey: "v-jim-4-note", refs: ["ti-u0011", "ti-u0012"] },
      { visit: "u0013-weather-bow", pid: "weather", noteKey: "v-weather-note" },
      { pid: "hispaniola-cabin", lblKey: "v-jim-5-lbl", noteKey: "v-jim-5-note", refs: ["ti-u0013", "ti-u0014"] },
      { pid: "hispaniolas-gigs", lblKey: "v-jim-6-lbl", noteKey: "v-jim-6-note", refs: ["ti-u0014"] },
      { pid: "ben-gunns-handmade-boat", lblKey: "v-jim-7-lbl", noteKey: "v-jim-7-note", refs: ["ti-u0024"] },
      { visit: "u0024-ben-gunns-handmade-boat-3", pid: "coracle-at-stern-window", lblKey: "v-stern-lbl", noteKey: "v-stern-note" },
      { visit: "u0025-ben-gunns-handmade-boat", pid: "coracle-on-swell", lblKey: "v-swell-lbl", noteKey: "v-swell-note",
        refs: ["ti-u0024", "ti-u0025"] },
      { pid: "hispaniola-bowsprit", lblKey: "v-jim-8-lbl", noteKey: "v-jim-8-note", refs: ["ti-u0025", "ti-u0026"] },
      { visit: "u0026-forecastle", pid: "foredeck" },
      { visit: "u0026-main-mast" },
      { pid: "hispaniola-cabin", lblKey: "v-jim-9-lbl", noteKey: "v-jim-9-note", refs: ["ti-u0026"] },
      station("rudder-head", "food", "ti-u0026"),
      station("water", "water", "ti-u0026"),
      station("hispaniola-after-deck", "brandy", "ti-u0026"),
      { visit: "u0026-deck", pid: "colours" },
      station("hispaniola-tiller", "lash", "ti-u0026"),
      station("six-stern-berths", "chest", "ti-u0026"),
      station("hispaniola-after-deck", "bandage", "ti-u0026"),
      { visit: "u0027-companion" },
      { pid: "hispaniola-sparred-gallery", lblKey: "v-jim-10-lbl", noteKey: "v-jim-10-note", refs: ["ti-u0027"] },
      { visit: "u0027-forecastle", pid: "ladder-foot" },
      { visit: "u0027-fore-companion" },
      { visit: "u0027-cabin" },
      { visit: "u0027-deck", pid: "hispaniola-after-deck" },
      station("hispaniola-tiller", "helm", "ti-u0027"),
      { pid: "hispaniola-main-mast", lblKey: "v-jim-11-lbl", noteKey: "v-jim-11-note", refs: ["ti-u0027"] },
      station("roll", "ground", "ti-u0027"),
      { pid: "hispaniola-mizzen-cross-trees", lblKey: "v-jim-12-lbl", noteKey: "v-jim-12-note", refs: ["ti-u0027", "ti-u0028"] },
      station("starboard", "descent", "ti-u0028"),
      station("hispaniola-cabin", "wound", "ti-u0028"),
      station("roll", "red-cap", "ti-u0028"),
      station("foremast", "jibs", "ti-u0028"),
      station("hispaniola-main-mast", "halyards", "ti-u0028"),
      { pid: "hispaniola-cut-hawser", lblKey: "v-jim-13-lbl", noteKey: "v-jim-13-note", refs: ["ti-u0028"] },
    ],
  },
  {
    itinerary_id: "treasure-island/long-john-silver",
    major: true,
    stops: [
      { pid: "hispaniola-deck", lblKey: "v-silver-1-lbl", noteKey: "v-silver-1-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-galley", lblKey: "v-silver-2-lbl", noteKey: "v-silver-2-note", refs: ["ti-u0011"] },
      { pid: "apple-barrel", lblKey: "v-silver-3-lbl", noteKey: "v-silver-3-note", refs: ["ti-u0011", "ti-u0012"] },
      { pid: "weather", lblKey: "v-silver-4-lbl", noteKey: "v-silver-4-note", refs: ["ti-u0013"] },
      { visit: "u0014-hispaniola" },
      { pid: "other-gig", lblKey: "v-silver-5-lbl", noteKey: "v-silver-5-note", refs: ["ti-u0014"] },
      station("silver-gig", "gig", "ti-u0023"),
    ],
  },
  {
    itinerary_id: "treasure-island/israel-hands",
    major: true,
    stops: [
      { pid: "apple-barrel", lblKey: "v-hands-1-lbl", noteKey: "v-hands-1-note", refs: ["ti-u0012"] },
      station("foredeck", "forward", "ti-u0017"),
      { visit: "u0017-fore-companion" },
      { pid: "rush", lblKey: "v-hands-2-lbl", noteKey: "v-hands-2-note", refs: ["ti-u0017"] },
      { pid: "hispaniola-deck", lblKey: "v-hands-3-lbl", noteKey: "v-hands-3-note", refs: ["ti-u0018"] },
      station("hispaniola-after-deck", "watch", "ti-u0023"),
      { pid: "hispaniola-cabin", lblKey: "v-hands-4-lbl", noteKey: "v-hands-4-note", refs: ["ti-u0024"] },
      { visit: "u0026-hispaniola" },
      { pid: "scuppers", lblKey: "v-hands-5-lbl", noteKey: "v-hands-5-note", refs: ["ti-u0026", "ti-u0027"] },
      station("hispaniola-after-deck", "return", "ti-u0027"),
      station("hispaniola-tiller", "charge", "ti-u0027"),
      { visit: "u0027-hispaniola" },
      station("roll", "tumble", "ti-u0027"),
      { pid: "shrouds", lblKey: "v-hands-6-lbl", noteKey: "v-hands-6-note", refs: ["ti-u0027"] },
    ],
  },
  {
    itinerary_id: "treasure-island/captain-smollett",
    major: false,
    timeKey: "rt-smollett-time",
    noteKey: "rt-smollett-note",
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-smollett-1-lbl", noteKey: "v-smollett-1-note", refs: ["ti-u0010"] },
      { pid: "fore-hold", lblKey: "v-smollett-2-lbl", noteKey: "v-smollett-2-note", refs: ["ti-u0010"] },
      { pid: "space-under-the-cabin", lblKey: "v-smollett-3-lbl", noteKey: "v-smollett-3-note", refs: ["ti-u0010"] },
      { pid: "companion", lblKey: "v-smollett-4-lbl", noteKey: "v-smollett-4-note", refs: ["ti-u0010", "ti-u0011"] },
      { pid: "hispaniola-after-deck", lblKey: "v-smollett-5-lbl", noteKey: "v-smollett-5-note", refs: ["ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-smollett-6-lbl", noteKey: "v-smollett-6-note", refs: ["ti-u0017", "ti-u0018"] },
    ],
  },
  {
    itinerary_id: "treasure-island/dr-livesey",
    major: false,
    timeKey: "rt-livesey-time",
    noteKey: "rt-livesey-note",
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-livesey-1-lbl", noteKey: "v-livesey-1-note", refs: ["ti-u0010", "ti-u0013"] },
      { pid: "six-stern-berths", lblKey: "v-livesey-2-lbl", noteKey: "v-livesey-2-note", refs: ["ti-u0010", "ti-u0017"] },
      { pid: "stern-port", lblKey: "v-livesey-3-lbl", noteKey: "v-livesey-3-note", refs: ["ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-livesey-4-lbl", noteKey: "v-livesey-4-note", refs: ["ti-u0017", "ti-u0018"] },
    ],
  },
  {
    itinerary_id: "treasure-island/squire-trelawney",
    major: false,
    timeKey: "rt-trelawney-time",
    noteKey: "rt-trelawney-note",
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-trelawney-1-lbl", noteKey: "v-trelawney-1-note", refs: ["ti-u0010", "ti-u0013"] },
      { pid: "six-stern-berths", lblKey: "v-trelawney-2-lbl", noteKey: "v-trelawney-2-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-after-deck", lblKey: "v-trelawney-3-lbl", noteKey: "v-trelawney-3-note", refs: ["ti-u0011", "ti-u0017"] },
      station("stern-port", "painter", "ti-u0017"),
      { pid: "jolly-boat", lblKey: "v-trelawney-4-lbl", noteKey: "v-trelawney-4-note", refs: ["ti-u0017", "ti-u0018"] },
    ],
  },
  {
    itinerary_id: "treasure-island/abraham-gray",
    major: false,
    timeKey: "rt-gray-time",
    noteKey: "rt-gray-note",
    stops: [
      { pid: "foredeck", lblKey: "v-gray-1-lbl", noteKey: "v-gray-1-note", refs: ["ti-u0017"] },
      { pid: "hispaniola-after-deck", lblKey: "v-gray-2-lbl", noteKey: "v-gray-2-note", refs: ["ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-gray-3-lbl", noteKey: "v-gray-3-note", refs: ["ti-u0017", "ti-u0018"] },
      { pid: "hispaniolas-gigs", lblKey: "v-gray-4-lbl", noteKey: "v-gray-4-note", refs: ["ti-u0034", "ti-u0035"] },
    ],
  },
  {
    itinerary_id: "treasure-island/tom-redruth",
    major: false,
    timeKey: "rt-redruth-time",
    noteKey: "rt-redruth-note",
    stops: [
      { pid: "six-stern-berths", lblKey: "v-redruth-1-lbl", noteKey: "v-redruth-1-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-sparred-gallery", lblKey: "v-redruth-2-lbl", noteKey: "v-redruth-2-note", refs: ["ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-redruth-3-lbl", noteKey: "v-redruth-3-note", refs: ["ti-u0017", "ti-u0018"] },
    ],
  },
  {
    itinerary_id: "treasure-island/obrien",
    major: false,
    timeKey: "rt-obrien-time",
    noteKey: "rt-obrien-note",
    stops: [
      { pid: "hispaniola-after-deck", lblKey: "v-obrien-1-lbl", noteKey: "v-obrien-1-note", refs: ["ti-u0023"] },
      { pid: "hispaniola-cabin", lblKey: "v-obrien-2-lbl", noteKey: "v-obrien-2-note", refs: ["ti-u0024"] },
      { pid: "hispaniola-after-deck", lblKey: "v-obrien-3-lbl", noteKey: "v-obrien-3-note", refs: ["ti-u0026"] },
    ],
  },
  {
    itinerary_id: "treasure-island/john-hunter",
    stops: [
      { visit: "u0013-hispaniola", pid: "weather", lblKey: "hunter-bow", noteKey: "hunter-bow-note" },
      { visit: "u0014-hispaniola", pid: "hispaniola-cabin", lblKey: "hunter-cabin", noteKey: "hunter-cabin-note" },
      { visit: "u0017-hispaniola", pid: "jolly-boat", lblKey: "hunter-boat", noteKey: "hunter-boat-note" },
    ],
  },
  {
    itinerary_id: "treasure-island/job-anderson",
    stops: [
      { visit: "u0011-hispaniola", pid: "hispaniola-deck", lblKey: "anderson-deck", noteKey: "anderson-deck-note" },
      station("hispaniolas-gigs", "warp", "ti-u0014"),
    ],
  },
  {
    itinerary_id: "treasure-island/dick-johnson",
    stops: [
      { visit: "u0012-hispaniola", pid: "apple-barrel", lblKey: "dick-barrel", noteKey: "dick-barrel-note" },
    ],
  },
];

// Stops with permanent links in the two reading tours.
const TOUR_STOP_SPEC = {
  "hisp-mutiny/smollett-inspects": { pid: "hispaniola-cabin", lbl: "t1-s1-lbl" },
  "hisp-mutiny/fore-hold": { pid: "fore-hold", lbl: "v-smollett-2-lbl" },
  "hisp-mutiny/shift-powder": { pid: "space-under-the-cabin", lbl: "t1-s2-lbl" },
  "hisp-mutiny/apple-barrel": { pid: "apple-barrel", lbl: "t1-s3-lbl" },
  "hisp-mutiny/cabin-council": { pid: "hispaniola-cabin", lbl: "t1-s4-lbl" },
  "hisp-mutiny/gallery": { pid: "hispaniola-sparred-gallery", lbl: "v-redruth-2-lbl" },
  "hisp-mutiny/forecastle": { pid: "foredeck", lbl: "v-gray-1-lbl" },
  "hisp-mutiny/gray-rallies": { pid: "hispaniola-after-deck", lbl: "t1-s5-lbl" },
  "hisp-duel/cut-hawser": { pid: "ben-gunns-handmade-boat", lbl: "t2-s1-lbl" },
  "hisp-duel/stern-window": { pid: "coracle-at-stern-window", lbl: "v-stern-lbl" },
  "hisp-duel/next-day": { pid: "coracle-on-swell", lbl: "v-swell-lbl" },
  "hisp-duel/board-jib": { pid: "hispaniola-bowsprit", lbl: "t2-s2-lbl" },
  "hisp-duel/strike-flag": { pid: "colours", lbl: "t2-s3-lbl" },
  "hisp-duel/hidden-dirk": { pid: "hispaniola-fore-companion", lbl: "t2-s4-lbl" },
  "hisp-duel/tiller": { pid: "hispaniola-tiller", lbl: "v-helm-lbl" },
  "hisp-duel/misfire": { pid: "hispaniola-main-mast", lbl: "v-jim-11-lbl" },
  "hisp-duel/grounding": { pid: "roll", lbl: "v-ground-lbl" },
  "hisp-duel/cross-trees": { pid: "hispaniola-mizzen-cross-trees", lbl: "t2-s5-lbl" },
};

const round = p => p.map(x => Math.round(x * 100) / 100);
const unique = arr => [...new Set(arr)];
const cabin = "hispaniola-cabin", powder = "space-under-the-cabin", berths = "six-stern-berths";
const gallery = "hispaniola-sparred-gallery", galley = "hispaniola-galley", forecastle = "hispaniola-forecastle";
const hold = "fore-hold", companion = "companion", ladder = "hispaniola-fore-companion";
const deck = "hispaniola-deck", aft = "hispaniola-after-deck", barrel = "apple-barrel";
const gigs = "hispaniolas-gigs", boat = "jolly-boat", coracle = "ben-gunns-handmade-boat";
const helm = "hispaniola-tiller", hawser = "hispaniola-cut-hawser";
const astern = "coracle-at-stern-window", swell = "coracle-on-swell";
const mast = "hispaniola-main-mast", trees = "hispaniola-mizzen-cross-trees", jib = "hispaniola-bowsprit";

// Keep the side of the ship and the real landings of the two ladders in
// feet until the last projection. A passage that leaves the page is broken.
function connections(plate) {
  const { point, plan, beam, deck: sheer, sole, rail, masts: [main], aloft } = plate;
  const p = (x, z) => round(point(x, z));
  const top = x => p(x, sheer(x) + 1.47);
  const lower = x => p(x, (x < spaces.gallery[1] ? sole(x) : spaces.forwardSole) + 1.62);
  const [a,b] = spaces.ladderAft, [c,d] = spaces.ladderFore;
  const [low, high] = rig.gap;
  const shroud = (z, chain = main.chains[1]) => {
    const toe = rail(chain) + 1.27 + (chain < spaces.companion[1] ? 0.93 : 0);
    const x = chain + (main.at(main.head) - chain) * (z - toe) / (main.head - toe);
    return p(x, z <= low ? z : aloft(z));
  };
  // Jim's first arrival is above the forward quarters, and Hands never
  // reaches the cross-trees. The omitted part of the rig contains his stop.
  const extra = {
    "rudder-head": [aft, top(-1.51)],
    "stern-port": [cabin, p(1.82, 13.8)],
    water: [deck, p(fittings.water[0], sheer(fittings.water[0]) + 1.33)],
    scuppers: [aft, p(8.58, sheer(8.58) + 0.56)],
    roll: [deck, p(main.chains[1], sheer(main.chains[1]) + 0.68)],
    starboard: [deck, top(main.chains[2])],
    colours: [aft, p(-3.44, 21.1)],
    foremast: [deck, top(plate.masts[1].station)],
    "other-gig": [gigs, p(fittings.hawser[0] + 4, structure.water)],
    "silver-gig": [gigs, p(-6.48, structure.water)],
    weather: [deck, top(66.41)],
    foredeck: [forecastle, top(63.17)],
    "ladder-foot": [forecastle, lower(c)],
    rush: [gallery, lower(spaces.gallery[1])],
    shrouds: [mast, shroud(low)],
  };
  const ascent = [p(main.chains[1], rail(main.chains[1]) + 2.2), shroud(low), shroud(high)];
  const descent = [shroud(high, main.chains[2]), shroud(low, main.chains[2]),
    p(main.chains[2], rail(main.chains[2]) + 1.27)];
  // The ebb takes the coracle down the outside of the ship. Plan is
  // the only view that shows this turn without crossing the hold.
  const along = [68, 65, 61, 56, 51, 45, 40, 35, 30, 25, 20, 15, 10, 5, 0, -4.7]
    .map(x => round(plan(x, -beam(x) - 1.73)));
  along.push(round(plan(-6.68, -5.25)), round(plan(-7.73, -4.13)));
  // Only the capture of the spar is projected in profile. The intervening
  // drift at sea has neither station nor bearing on this sheet.
  const board = [p(89.43, 14.86), p(88.52, 20.61)];
  const spar = [p(...rig.jibBoom[0]), p(71.6, 18.04), top(66.39)];
  const stern = [p(1.65, 13.77), p(-2.92, 13.68)];
  const locker = (structure.beamStations[2] + structure.beamStations[3]) / 2;
  const unlock = [lower(locker), p(locker, sole(locker) - 0.32)];
  const up = [lower(a), top(b)], forward = [lower(c), top(d)];
  const down = [...up].reverse(), descend = [...forward].reverse();
  const cargo = [p((c + d) / 2, spaces.forwardSole - 0.31), lower((c + d) / 2), ...forward,
    top(39), top(27), ...down, ...unlock];
  const work = [top(19.7), top(26.5)];
  const aisle = [lower(spaces.gallery[0]), lower(26)];
  const escape = [top(-0.26), p(-2.88, 19.6), p(-5.94, 17.61)];
  const toHelm = [top(12.35), top(17.15), top(21.34)];
  const fromBow = [top(49), top(37), top(26), top(16), top(9.7)];
  const toFore = [top(34), top(45), top(53)];
  const fromLadder = [lower(c), lower(42.25), lower(30), lower(21.7), lower(14)];
  const track = new Map();
  const connect = (x, y, ...via) => track.set(x + "/" + y, via);
  // The fore-sail hides Jim on his way aft. Separate the return stroke
  // from the rush forward. The distance of his double is not given.
  const run = (x, rise) => p(x, sheer(x) + rise);
  const double = [run(46, 2.25), run(48, 2.12), run(48.7, 1.35), run(47.8, 0.61),
    run(35.2, 0.6), run(33.7, 1.2), run(33.4, 2.71), run(34.7, 3.65),
    run(46, 3.63), run(55, 3.54), run(61, 2.76)];
  // Assume the boats lie off the bow. Project the climb over the rail
  // and down the outside of the stem, clear of the open hold.
  const overSide = [top(45), top(54), top(63), top(68), p(70.1, rail(70.1) + 0.41),
    p(plate.L + 0.91, rail(plate.L) + 0.41), p(plate.L + 2.21, structure.water + 0.42)];
  connect(cabin, deck, ...up, ...work);
  connect(deck, galley, top(42.07), ...descend);
  connect(galley, barrel, ...forward, top(48.23));
  connect(barrel, "weather", top(53), top(60));
  connect("weather", cabin, top(54), top(42), top(28), ...down);
  connect(cabin, gigs, ...up, ...work, top(36), ...overSide);
  connect("weather", deck, top(53.86), top(45));
  connect(deck, gigs, ...overSide);
  connect(deck, "other-gig", ...overSide, p(plate.L + 5, structure.water));
  connect(gigs, coracle, "brk-jim-ashore");
  connect(coracle, astern, ...along);
  connect(astern, swell, "brk-drift");
  connect(swell, jib, ...board);
  connect("other-gig", "silver-gig", "brk-silver");
  connect(jib, "foredeck", ...spar);
  connect("foredeck", mast, top(52.5), top(39), top(32));
  connect(mast, cabin, top(19.45), ...down);
  connect(cabin, "rudder-head", ...up, top(11.2), top(2.6));
  connect("rudder-head", "water", ...[...fromBow].reverse(), top(56));
  connect("water", aft, ...fromBow);
  connect(aft, "colours", top(-0.65));
  connect("colours", helm, top(0.58));
  connect(helm, berths, top(11), ...down);
  connect(aft, companion, top(9.37));
  connect(companion, gallery, lower(a), ...aisle);
  connect(gallery, "ladder-foot", lower(42.25), lower(46));
  connect("ladder-foot", ladder, p((c + d)/2, (spaces.forwardSole + sheer(d))/2 + 1.62));
  connect(ladder, cabin, ...fromLadder);
  connect(aft, "scuppers", p(5.4, sheer(5.4) + 0.62));
  connect("scuppers", aft, top(5.4));
  connect(aft, helm, top(3.84));
  connect(helm, mast, ...toHelm, top(25.34));
  connect(mast, "roll", p(22.65, sheer(22.65) + 0.52));
  connect("roll", trees, ...ascent);
  connect("roll", "shrouds", ascent[0]);
  connect(trees, "starboard", ...descent);
  connect("starboard", cabin, ...down);
  connect(cabin, "roll", ...up);
  connect("roll", "foremast", ...toFore);
  connect("foremast", mast, ...[...toFore].reverse());
  connect(mast, hawser, ...toFore, top(60), top(66));
  connect(barrel, "foredeck", top(50.57), top(58.45));
  connect("foredeck", ladder, top(58.57));
  connect("rush", deck, ...forward, top(43));
  connect("foredeck", aft, ...fromBow);
  connect(deck, aft, "brk-hands-watch");
  connect(cabin, aft, ...up, top(11.73));
  connect(aft, boat, ...escape);
  connect(aft, "stern-port", top(11.73), ...down, lower(7.42));
  connect(berths, "stern-port", lower(13), lower(7.42));
  connect("stern-port", boat, stern[1]);
  connect(companion, aft, top(11.43), top(7.55));
  connect(berths, aft, ...up, top(11.73));
  connect(cabin, hold, ...up, ...work, top(42.43), ...descend,
    lower((c + d) / 2), p((c + d) / 2, spaces.forwardSole - 0.31));
  connect(hold, powder, ...cargo);
  connect(powder, companion, ...[...unlock].reverse(), lower(a));
  connect(cabin, berths, lower(10.7), lower(15.71));
  connect(boat, gigs, "brk-gray-return");
  connect(berths, gallery, ...aisle);
  connect(gallery, boat, lower(26), lower(21.7), lower(12), ...stern);
  connect(aft, cabin, top(12.91), ...down);
  connect(cabin, boat, ...stern);
  connect(powder, barrel, ...[...unlock].reverse(), ...up, ...work, top(35));
  connect(barrel, cabin, top(32), top(24), ...down);
  connect(cabin, gallery, lower(16), ...aisle);
  connect(gallery, "foredeck", "brk-gray-call");
  connect(gallery, "stern-port", lower(26), lower(21.7), lower(12), lower(6.32));
  connect(jib, "colours", ...spar, ...fromBow, ...down, lower(6.32), ...up, top(8.26), top(0.04));
  connect("colours", ladder, top(4.92), top(11.56), ...down, ...aisle, lower(42.25), lower(c));
  connect(ladder, helm, ...fromLadder, lower(6.31), ...up, top(11.21), top(2.36));
  connect(ladder, "rush", lower(c));

  const passage = (from, to) => {
    const via = track.get(from + "/" + to);
    if (!via?.length) throw Error("Missing passage " + from + " to " + to);
    if (typeof via[0] === "string") return { break: via[0] };
    const embarking = [boat, gigs, "other-gig", coracle, swell].some(id => from === id || to === id);
    return { mode: embarking ? "sea" : "land", via };
  };
  return { extra, passage, double, along, board, spar, ascent, cargo, top, lower };
}

function layers(sheet, plate, paths) {
  const { point, plan, positions, sole, bottom, deck: sheer } = plate;
  const { along, board, spar, ascent, cargo, top, lower, extra } = paths;
  const { locker, berths: beds, berthInboard, berthLength, galleryInner, galleryBreadth } = spaces;
  const p = (x, z) => round(point(x, z));
  const at = id => round(positions[id] || extra[id][1]);
  const area = (points, hatch = "diag") => ({ points: points.map(round), hatch, opacity: 0.24 });
  const line = (points, width, dash) => ({ points: points.map(round), width, ...(dash ? { dash } : {}) });
  const mark = (at, kind) => ({ at: round(at), r: 4.1, kind });
  const [left, right] = locker, floor = bottom + spaces.lockerRise;
  const [a,b] = spaces.gallery;
  const bed = (x, end) => area([plan(x, berthInboard), plan(x, berthInboard + berthLength),
    plan(end, berthInboard + berthLength), plan(end, berthInboard)]);
  const header = id => {
    const { label, note } = sheet.plate.layers.find(l => l.id === id);
    return { id, label, note, defaultOn: false };
  };
  // Keep the overlay endpoints clear of the two locker names. Preserve
  // the hatch stations and the walks to the rooms' actual visit points.
  const foreStore = at(hold), aftStore = at(powder);
  const refit = {
    ...header("smollett-security-refit"), kind: "zone",
    polygons: [
      area([p(left, floor), p(right, floor), p(right, sole(right)), p(left, sole(left))]),
      area([p(beds[0], sole(beds[0])), p(beds[3], sole(beds[3])),
        p(beds[3], sole(beds[3]) + 2.2), p(beds[0], sole(beds[0]) + 2.2)]),
      ...beds.slice(1).map((x,i) => bed(beds[i],x)),
      area([plan(a,galleryInner), plan(b,galleryInner), plan(b,galleryInner+galleryBreadth),
        plan(a,galleryInner+galleryBreadth)], "cross"),
    ],
    lines: [
      line([foreStore, ...cargo, aftStore], 2.25, [6, 3]),
      line([p(a, sole(a) + 2.63), p(33.6, 10.85), p(b, spaces.forwardSole + 2.63)], 2.2),
      line([plan(a+0.35, galleryInner), plan(a+0.35, galleryInner+galleryBreadth)], 3.8),
    ],
    markers: [mark(at(companion), "diamond"), mark(foreStore, "diamond"), mark(aftStore, "diamond")],
  };
  // Give the long deck routes two distinct heights and separate their
  // returns at the foot of the fore ladder, even in a monochrome impression.
  const across = x => p(x, sheer(x) + 2.86);
  const leave = x => p(x, sheer(x) + 0.51);
  const title = key => sheet.wording.captions[key];
  // Show the crest under the estimated point of the leap. Keep the
  // offshore interval empty between the night and daylight tracks.
  const [sx, sy] = at(swell);
  const wave = (w, h, fall) => ({
    ...line([[sx - w, sy + h + fall], [sx, sy + h], [sx + w, sy + h + fall]], 1.19, [44, 1]),
    smooth: true,
  });
  const fight = {
    ...header("sea-adventure-combat-stations"), kind: "current",
    lines: [
      line([plan(plate.L - structure.railBreadth, -2.04), at(coracle)], 2.9),
      line([at(coracle), ...along, at(astern)], 2.55, [10, 4]),
      wave(20, 5.4, 4.02), wave(12, 9.67, 2.36),
      line([at(swell), ...board, at(jib), ...spar, across(59), across(52), across(42), across(35), across(26), at(mast)], 2.55, [13, 2]),
      line([lower(6.3), lower(spaces.ladderAft[0]), lower(spaces.gallery[0]), lower(33.6),
        lower(spaces.gallery[1]), lower(spaces.ladderFore[0] - 0.96), p(spaces.ladderFore[1] - 1.33, sheer(spaces.ladderFore[1]) + 0.33), at(ladder)], 2.2, [2, 3]),
      line([at(aft), at(helm), across(15), across(20), at(mast), at("roll"), ascent[0], ascent[1]], 2.65),
      line([ascent[2], at(trees)], 2.65),
      line([leave(24.1), leave(33.6), leave(44), leave(53), leave(61), leave(66.5), at(hawser)], 1.83, [2, 3]),
    ],
    markers: [
      ...[coracle, jib, aft, helm, mast, trees, ladder, hawser].map(id => mark(at(id), "ring")),
      { ...mark(at(astern), "ring"), label: title("night") },
      { ...mark(at(swell), "ring"), label: title("day") },
    ],
  };
  return [refit, fight];
}

// Party selections expose the named members' individual paths. The stops
// here are their common stations, in reading order.
const parties = {
  "hispaniola-afterguard": [cabin, berths, gallery, "stern-port", boat],
  "hispaniola-mutineers": [deck, galley, barrel, "foredeck", ladder, "rush", deck, aft, cabin, aft, "scuppers", aft, helm, mast, "roll", "shrouds"],
};

function generate(outBaseDir) {
  const { group, sheet } = loadSheetSource(GROUP, SHEET_ID);
  const dir = path.join(path.resolve(outBaseDir || DATA), SHEET_ID);
  const plate = ship(), paths = connections(plate);
  const say = key => {
    const text = sheet.wording.captions[key];
    if (!text) throw Error("Missing caption " + key);
    return curly(text);
  };
  const place = id => paths.extra[id] ? say(id) : curly(group.byId.places.get(id).name);
  const places = engravedPlaces(group, sheet, plate, place);
  for (const [id, [parent, at]] of Object.entries(paths.extra)) {
    places.estimates[place(id)] = at;
    places.within[place(id)] = place(parent);
  }
  const overlays = layers(sheet, plate, paths);
  const geography = {
    chart: "elevation", horizon: 960, allEstimated: true,
    note: curly(sheet.note),
    sources: resolveCitations(group, unique([...sheet.sources, ...model.refs, ...fittings.refs])),
    scale: plate.scale, engraving: plate.rows, overlays, sets: sheet.plate.sets,
  };
  const book = sheet.books[0], routes = [];
  const src = buildSourceIndex(group, [], { autoAdd: true });
  const locator = ids => unique(ids.map(id => group.unitOf.get(id)?.label).filter(Boolean)).join(" · ");
  const cited = (rows, refs = []) => unique([...src.refs(refs), ...rows.flatMap(v => v.refs)]).sort((a,b) => a-b);
  const passages = [], walked = new Set();
  const stops = ids => {
    for (let i = 1; i < ids.length; i++) {
      const a = ids[i-1], b = ids[i], key = a + "/" + b;
      if (walked.has(key)) continue;
      walked.add(key);
      const leg = paths.passage(a,b);
      passages.push({ from: place(a), to: place(b), directed: true, ...(leg.break ? { break: say(leg.break) } : leg) });
    }
    return ids.map(place);
  };
  const solo = new Map();
  for (const { itinerary_id, major, timeKey, noteKey, stops: itinerary } of SOLO_ROUTES) {
    const person = group.byId.itineraries.get(itinerary_id);
    const spec = book.routes.find(r => r.itinerary_id === itinerary_id);
    const slug = itinerary_id.split("/")[1];
    const ids = [];
    // Preserve links to earlier stops when adding more precise source visits.
    let number = 0;
    const visits = itinerary.map(st => {
      const record = st.visit && person.visits.find(v => v.id === slug + "/" + st.visit);
      if (st.visit && !record) throw Error("Missing visit " + slug + "/" + st.visit);
      const pid = st.pid || record.place_id, refs = st.refs || record.refs;
      ids.push(pid);
      return {
        id: record?.id || slug + "/hisp-" + (st.key || String(++number).padStart(2, "0")),
        place: place(pid),
        label: st.lblKey ? say(st.lblKey) : curly(record.label),
        locator: record?.locator || locator(refs),
        note: st.noteKey ? say(st.noteKey) : curly(record.note),
        refs: src.refs(refs),
      };
    });
    const route = {
      name: curly(person.name), ...(major && { major }),
      time: spec.time ? curly(spec.time) : say(timeKey),
      note: spec.note ? curly(spec.note) : say(noteKey),
      refs: cited(visits, spec.refs), stops: stops(ids), visits,
    };
    routes.push(route);
    solo.set(itinerary_id, route);
  }
  // The ordinary passage from the barrel to the weather bow is Silver’s.
  passages.push({ from: place(barrel), to: place("weather"), directed: true, mode: "land",
    names: [solo.get("treasure-island/jim-hawkins").name], via: paths.double });
  for (const tour of sheetTours(group, SHEET_ID)) {
    const ids = [];
    const visits = tour.stops.map(st => {
      const {pid, lbl} = TOUR_STOP_SPEC[st.id];
      ids.push(pid);
      const ev = group.byId.events.get(st.event_id), refs = st.refs || ev.refs;
      const scene = group.byId.scenes.get(ev.scene_id);
      return {
        id: st.id, place: place(pid), label: say(lbl),
        locator: st.locator || scene?.locator || ev.locator || locator(refs),
        note: curly(st.note || ev.note), refs: src.refs(refs),
      };
    });
    routes.push({
      name: curly(tour.name), ...(tour.major && { major: true }),
      note: curly(tour.note), refs: cited(visits), stops: stops(ids), visits,
    });
  }
  const { title, unit, series, limits } = book;
  const bookDoc = { title, unit, series, limits, sources: src.list, routes };
  const books = [bookDoc];
  tagSheet(group, SHEET_ID, { geography, places, books });
  for (const party of sheet.character_groups) {
    const members = party.itinerary_ids.map(id => solo.get(id));
    routes.push({
      name: curly(party.label), entity_id: party.entity_id, note: curly(party.note),
      refs: cited(members), stops: stops(parties[party.id]), members: members.map(m => m.name),
    });
  }
  const errors = faults({ id: SHEET_ID, name: sheet.name, note: geography.note, geography, places, passages, books });
  if (errors.length) throw Error(errors.join("\n"));

  const mapDoc = {
    version: 1,
    standard: 4,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: sheet.category,
    kind: sheet.kind,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  writeCompactJSON(path.join(dir, "book-01.json"), bookDoc);
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  const totalStops = bookDoc.routes.reduce((n, r) => n + r.stops.length, 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | engraving=${plate.rows.length} overlays=${overlays.length} passages=${passages.length} routes=${bookDoc.routes.length} stops=${totalStops} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return { dir, spec: mapPath, ...stats, gzipBytes };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate, SHEET: SHEET_ID };
