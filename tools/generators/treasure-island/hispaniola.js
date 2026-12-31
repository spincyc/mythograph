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

const SOLO_ROUTES = [
  {
    itinerary_id: "treasure-island/jim-hawkins",
    major: true,
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-jim-1-lbl", noteKey: "v-jim-1-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-deck", lblKey: "v-jim-2-lbl", noteKey: "v-jim-2-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-galley", lblKey: "v-jim-3-lbl", noteKey: "v-jim-3-note", refs: ["ti-u0011"] },
      { pid: "apple-barrel", lblKey: "v-jim-4-lbl", noteKey: "v-jim-4-note", refs: ["ti-u0011", "ti-u0012"] },
      { visit: "u0013-weather-bow", pid: "weather" },
      { pid: "hispaniola-cabin", lblKey: "v-jim-5-lbl", noteKey: "v-jim-5-note", refs: ["ti-u0013", "ti-u0014"] },
      { pid: "hispaniolas-gigs", lblKey: "v-jim-6-lbl", noteKey: "v-jim-6-note", refs: ["ti-u0014"] },
      { pid: "ben-gunns-handmade-boat", lblKey: "v-jim-7-lbl", noteKey: "v-jim-7-note", refs: ["ti-u0024"] },
      { visit: "u0024-ben-gunns-handmade-boat-3", pid: "astern", lblKey: "v-stern-lbl", noteKey: "v-stern-note" },
      { visit: "u0025-ben-gunns-handmade-boat", pid: "swell", lblKey: "v-swell-lbl", noteKey: "v-swell-note",
        refs: ["ti-u0024", "ti-u0025"] },
      { pid: "hispaniola-bowsprit", lblKey: "v-jim-8-lbl", noteKey: "v-jim-8-note", refs: ["ti-u0025", "ti-u0026"] },
      { visit: "u0026-forecastle", pid: "foredeck" },
      { visit: "u0026-main-mast" },
      { pid: "hispaniola-cabin", lblKey: "v-jim-9-lbl", noteKey: "v-jim-9-note", refs: ["ti-u0026"] },
      { visit: "u0026-deck" },
      { visit: "u0027-companion" },
      { pid: "hispaniola-sparred-gallery", lblKey: "v-jim-10-lbl", noteKey: "v-jim-10-note", refs: ["ti-u0027"] },
      { visit: "u0027-forecastle", pid: "ladder-foot" },
      { visit: "u0027-fore-companion" },
      { visit: "u0027-cabin" },
      { visit: "u0027-deck" },
      { pid: "hispaniola-main-mast", lblKey: "v-jim-11-lbl", noteKey: "v-jim-11-note", refs: ["ti-u0027"] },
      { pid: "hispaniola-mizzen-cross-trees", lblKey: "v-jim-12-lbl", noteKey: "v-jim-12-note", refs: ["ti-u0027", "ti-u0028"] },
      { pid: "hispaniola-deck", lblKey: "v-jim-13-lbl", noteKey: "v-jim-13-note", refs: ["ti-u0028"] },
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
      { pid: "hispaniolas-gigs", lblKey: "v-silver-5-lbl", noteKey: "v-silver-5-note", refs: ["ti-u0014", "ti-u0023"] },
    ],
  },
  {
    itinerary_id: "treasure-island/israel-hands",
    major: true,
    stops: [
      { pid: "apple-barrel", lblKey: "v-hands-1-lbl", noteKey: "v-hands-1-note", refs: ["ti-u0012"] },
      { visit: "u0017-fore-companion" },
      { pid: "rush", lblKey: "v-hands-2-lbl", noteKey: "v-hands-2-note", refs: ["ti-u0017"] },
      { pid: "hispaniola-deck", lblKey: "v-hands-3-lbl", noteKey: "v-hands-3-note", refs: ["ti-u0018"] },
      { pid: "hispaniola-cabin", lblKey: "v-hands-4-lbl", noteKey: "v-hands-4-note", refs: ["ti-u0024"] },
      { visit: "u0026-hispaniola" },
      { pid: "hispaniola-deck", lblKey: "v-hands-5-lbl", noteKey: "v-hands-5-note", refs: ["ti-u0026", "ti-u0027"] },
      { visit: "u0027-hispaniola" },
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
      { pid: "hispaniola-deck", lblKey: "v-smollett-5-lbl", noteKey: "v-smollett-5-note", refs: ["ti-u0017"] },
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
      { pid: "space-under-the-cabin", lblKey: "v-livesey-3-lbl", noteKey: "v-livesey-3-note", refs: ["ti-u0017"] },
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
      { pid: "hispaniola-deck", lblKey: "v-trelawney-3-lbl", noteKey: "v-trelawney-3-note", refs: ["ti-u0011", "ti-u0017"] },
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
      { pid: "hispaniola-deck", lblKey: "v-gray-2-lbl", noteKey: "v-gray-2-note", refs: ["ti-u0017"] },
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
  "hisp-mutiny/shift-powder": { pid: "space-under-the-cabin", lbl: "t1-s2-lbl" },
  "hisp-mutiny/apple-barrel": { pid: "apple-barrel", lbl: "t1-s3-lbl" },
  "hisp-mutiny/cabin-council": { pid: "hispaniola-cabin", lbl: "t1-s4-lbl" },
  "hisp-mutiny/gray-rallies": { pid: "hispaniola-sparred-gallery", lbl: "t1-s5-lbl" },
  "hisp-duel/cut-hawser": { pid: "ben-gunns-handmade-boat", lbl: "t2-s1-lbl" },
  "hisp-duel/stern-window": { pid: "astern", lbl: "v-stern-lbl" },
  "hisp-duel/next-day": { pid: "swell", lbl: "v-swell-lbl" },
  "hisp-duel/board-jib": { pid: "hispaniola-bowsprit", lbl: "t2-s2-lbl" },
  "hisp-duel/strike-flag": { pid: "hispaniola-deck", lbl: "t2-s3-lbl" },
  "hisp-duel/hidden-dirk": { pid: "hispaniola-fore-companion", lbl: "t2-s4-lbl" },
  "hisp-duel/cross-trees": { pid: "hispaniola-mizzen-cross-trees", lbl: "t2-s5-lbl" },
};

const round = p => p.map(x => Math.round(x * 100) / 100);
const unique = arr => [...new Set(arr)];
const cabin = "hispaniola-cabin", powder = "space-under-the-cabin", berths = "six-stern-berths";
const gallery = "hispaniola-sparred-gallery", galley = "hispaniola-galley", forecastle = "hispaniola-forecastle";
const hold = "fore-hold", companion = "companion", ladder = "hispaniola-fore-companion";
const deck = "hispaniola-deck", aft = "hispaniola-after-deck", barrel = "apple-barrel";
const gigs = "hispaniolas-gigs", boat = "jolly-boat", coracle = "ben-gunns-handmade-boat";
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
  const shroud = z => {
    const chain = main.chains[1], toe = rail(chain) + 1.27;
    const x = chain + (main.at(main.head) - chain) * (z - toe) / (main.head - toe);
    return p(x, z <= low ? z : aloft(z));
  };
  // Jim's first arrival is above the forward quarters, and Hands never
  // reaches the cross-trees. The omitted part of the rig contains his stop.
  const extra = {
    astern: [coracle, round(plan(-7.95, -2.95))],
    swell: [coracle, p(93.06, structure.water + 4.26)],
    weather: [deck, top(66.41)],
    foredeck: [forecastle, top(63.17)],
    "ladder-foot": [forecastle, lower(c)],
    rush: [gallery, lower(spaces.gallery[1])],
    shrouds: [mast, shroud(low)],
  };
  const ascent = [p(main.chains[1], rail(main.chains[1]) + 1.27), shroud(low), shroud(high)];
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
  const escape = [top(22.62), top(13.55), top(4.91), p(-2.88, 19.6), p(-5.94, 17.61)];
  const track = new Map();
  const connect = (x, y, ...via) => track.set(x + "/" + y, via);
  connect(cabin, deck, ...up, ...work);
  connect(deck, galley, top(42.07), ...descend);
  connect(galley, barrel, ...forward, top(48.23));
  connect(barrel, "weather", top(53), top(60));
  connect("weather", cabin, top(54), top(42), top(28), ...down);
  connect(cabin, gigs, ...up, ...work, top(36));
  connect("weather", deck, top(53.86), top(45));
  connect(deck, gigs, top(39.12));
  connect(gigs, coracle, "brk-jim-ashore");
  connect(coracle, "astern", ...along);
  connect("astern", "swell", "brk-drift");
  connect("swell", jib, ...board);
  connect(jib, "foredeck", ...spar);
  connect("foredeck", mast, top(52.5), top(39), top(32));
  connect(mast, cabin, top(19.45), ...down);
  connect(deck, companion, ...[...work].reverse());
  connect(companion, gallery, lower(a), ...aisle);
  connect(gallery, "ladder-foot", lower(42.25), lower(46));
  connect("ladder-foot", ladder, p((c + d)/2, (spaces.forwardSole + sheer(d))/2 + 1.62));
  connect(ladder, cabin, lower(c), lower(42.25), lower(30), lower(21.7), lower(14));
  connect(deck, mast, top(29.12));
  connect(mast, trees, ...ascent);
  connect(trees, deck, ...[...ascent].reverse(), top(21.25), top(29.37));
  connect(barrel, ladder, top(48.33));
  connect("rush", deck, ...forward, top(43));
  connect("foredeck", deck, top(53), top(44));
  connect(deck, cabin, "brk-hands-watch");
  connect(cabin, aft, ...up, top(11.73));
  connect(aft, deck, top(15.25), top(24.25), top(31.12));
  connect(mast, "shrouds", ascent[0]);
  connect(cabin, hold, ...up, ...work, top(42.43), ...descend,
    lower((c + d) / 2), p((c + d) / 2, spaces.forwardSole - 0.31));
  connect(hold, powder, ...cargo);
  connect(powder, companion, ...[...unlock].reverse(), lower(a));
  connect(companion, deck, ...work);
  connect(deck, boat, ...escape);
  connect(cabin, berths, lower(10.7), lower(15.71));
  connect(berths, powder, lower(a), ...unlock);
  connect(powder, boat, ...[...unlock].reverse(), ...stern);
  connect(berths, deck, ...up, ...work);
  connect(boat, gigs, "brk-gray-return");
  connect(berths, gallery, ...aisle);
  connect(gallery, boat, lower(26), lower(21.7), lower(12), ...stern);
  connect(aft, cabin, top(12.91), ...down);
  connect(cabin, boat, ...stern);
  connect(cabin, powder, ...unlock);
  connect(powder, barrel, ...[...unlock].reverse(), ...up, ...work, top(35));
  connect(barrel, cabin, top(32), top(24), ...down);
  connect(cabin, gallery, lower(16), ...aisle);
  connect(jib, deck, ...spar, top(53), top(44));
  connect(deck, ladder, ...[...work].reverse(), ...down, ...aisle, lower(42.25), lower(c));
  connect(ladder, trees, lower(c), lower(42.25), lower(26), lower(21.7), ...up, top(23.64), ...ascent);
  connect(ladder, "rush", lower(c));

  const passage = (from, to) => {
    const via = track.get(from + "/" + to);
    if (!via?.length) throw Error("Missing passage " + from + " to " + to);
    if (typeof via[0] === "string") return { break: via[0] };
    const embarking = [boat, gigs, coracle, "swell"].some(id => from === id || to === id);
    return { mode: embarking ? "sea" : "land", via };
  };
  return { extra, passage, along, board, spar, ascent, cargo, top, lower };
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
  const foreStore = p(spaces.ladderFore[0], spaces.forwardSole - 1.19);
  const aftStore = p((structure.beamStations[2] + structure.beamStations[3]) / 2, sole(8.65) - 1.34);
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
  const title = key => sheet.wording.captions[key];
  // Show the crest under the estimated point of the leap. Keep the
  // offshore interval empty between the night and daylight tracks.
  const [sx, sy] = at("swell");
  const wave = (w, h, fall) => ({
    ...line([[sx - w, sy + h + fall], [sx, sy + h], [sx + w, sy + h + fall]], 1.19, [44, 1]),
    smooth: true,
  });
  const fight = {
    ...header("sea-adventure-combat-stations"), kind: "current",
    lines: [
      line([plan(plate.L - structure.railBreadth, -2.04), at(coracle)], 2.9),
      line([at(coracle), ...along, at("astern")], 2.55, [10, 4]),
      wave(20, 5.4, 4.02), wave(12, 9.67, 2.36),
      line([at("swell"), ...board, at(jib), ...spar, across(59), across(52), across(42), across(35), across(26), at(mast)], 2.55, [13, 2]),
      line([lower(6.3), lower(spaces.ladderAft[0]), lower(spaces.gallery[0]), lower(33.6),
        lower(spaces.gallery[1]), lower(spaces.ladderFore[0] - 0.96), p(spaces.ladderFore[1] - 1.33, sheer(spaces.ladderFore[1]) + 0.33), at(ladder)], 2.2, [2, 3]),
      line([at(aft), across(15), across(20), at(mast), ascent[0], ascent[1]], 2.65),
      line([ascent[2], at(trees)], 2.65),
    ],
    markers: [
      ...[coracle, jib, aft, mast, trees, ladder].map(id => mark(at(id), "ring")),
      { ...mark(at("astern"), "ring"), label: title("night") },
      { ...mark(at("swell"), "ring"), label: title("day") },
    ],
  };
  return [refit, fight];
}

// Party selections expose the named members' individual paths. The stops
// here are their common stations, in reading order.
const parties = {
  "hispaniola-afterguard": [cabin, berths, gallery, boat],
  "hispaniola-mutineers": [deck, galley, barrel, ladder, "rush", deck, cabin, aft],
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
        id: record?.id || slug + "/hisp-" + String(++number).padStart(2,"0"),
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
  for (const tour of sheetTours(group, SHEET_ID)) {
    const ids = [];
    const visits = tour.stops.map(st => {
      const {pid, lbl} = TOUR_STOP_SPEC[st.id];
      ids.push(pid);
      const ev = group.byId.events.get(st.event_id), refs = st.refs || ev.refs;
      return {
        id: st.id, place: place(pid), label: say(lbl),
        locator: st.locator || ev?.locator || locator(refs),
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
