#!/usr/bin/env node
// Stevenson’s island, register of landfalls and voyages.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { weigh, writeJSON: writeKitJSON } = require("../../kit/write");
const {
  loadSourceGroup,
  buildSourceIndex,
  sheetBooks,
  sheetTours,
  sheetWords,
  tagSheet,
  entityTag,
  outBase,
} = require("../../kit/source");

const { engravedPlaces } = require("../../kit/engraving");
const { island } = require("./island");

const GROUP = "treasure-island";
const SHEET_ID = GROUP;
const DATA = path.resolve(__dirname, "../../../data");
const BOOK_FILE = "books/treasure-island.json";

// The printed crosses can be registered. The reported E.S.E. and by E.
// does not strike Skeleton Island when laid off from the estimated pine.
function layers(sheet, { base, project, chartPoint, positions, rows }, marshes) {
  const { clearRuns } = require("./island");
  const labels = rows.filter(r => r.text);
  const pine = positions["foot-of-the-big-pine"];
  // XXXI–XXXII. Transfer the readings to chart north with no assumed
  // magnetic correction. The shoulder is distinct from the summit.
  const tree = positions["third-tall-tree"];
  function sight(from, points, length, dash) {
    const a = points * Math.PI / 16;
    const to = [from[0] + length * Math.sin(a), from[1] - length * Math.cos(a)];
    return clearRuns(from, to, labels).map(points => ({ points, dash, width: 1.3 }));
  }
  // Keep both banks of the marsh legible through the lettering.
  // A closed polygon would stroke across the type a second time.
  const fever = [];
  for (const ring of marshes) {
    const edges = ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);
    for (const [a, b] of edges) {
      for (const points of clearRuns(a, b, labels)) fever.push({ points, width: 0.94, dash: [3, 2] });
    }
    // Clip rising diagonal hatching to the intervening channels and names.
    const intercepts = ring.map(([x, y]) => x + y);
    for (let k = Math.ceil(Math.min(...intercepts)); k < Math.max(...intercepts); k += 6) {
      const cuts = [];
      for (const [[x, y], [u, v]] of edges) {
        if ((x + y > k) === (u + v > k)) continue;
        const a = x + (k - x - y) * (u - x) / (u + v - x - y);
        cuts.push([a, k - a]);
      }
      cuts.sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < cuts.length; i += 2) {
        for (const points of clearRuns(cuts[i - 1], cuts[i], labels)) fever.push({ points, width: 0.4, opacity: 0.34 });
      }
    }
  }
  const marks = {
    "flints-bearings": {
      kind: "annotation", color: "#9c2824",
      markers: base.crosses.map((p) => ({ at: project(p), r: 12, kind: "cross" })),
      lines: [...sight(pine, 9, 107, [2, 2]), ...sight(tree, 1, 136, [6, 2]), ...sight(tree, 9, 159, [6, 2])],
    },
    "currents-tides": {
      kind: "current",
      lines: [
        // Leave the clearing line open, and swing west of the casts and the strait name.
        { points: [[839, 625], [807, 625], [782, 626], [767, 623]].map(chartPoint), smooth: true },
        { points: [[743, 611], [726, 609], [710, 615], [701, 639], [703, 671], [707, 704], [697, 734]].map(chartPoint), smooth: true },
        { points: [[555, 706], [539, 674], [511, 636], [490, 598], [478, 565]].map(chartPoint), smooth: true },
        { points: [[444, 487], [446, 514], [452, 535], [454, 542]].map(chartPoint), smooth: true },
        { points: [[812, 207], [789, 225], [767, 245], [756, 255], [745, 259], [730, 270], [707, 292]].map(chartPoint), smooth: true },
      ],
    },
    "fever-swamps": {
      kind: "zone",
      lines: fever,
      markers: [{ at: positions["camp-among-the-swamps"], r: 4, kind: "ring" }],
    },
  };
  return sheet.plate.layers.map(({ id, label, note }) => ({ id, label, note, defaultOn: false, ...marks[id] }));
}

// Waypoints follow the plotting grid of the chart. These are plausible courses between recorded
// fixes, shared by every voyage through a given channel in either direction.
function crossings(places, routes, say, { positions, chartPoint }) {
  const track = new Map();
  const key = (a, b) => a + "/" + b;
  function register(a, b, mode, via) {
    track.set(key(a, b), { mode, via });
    track.set(key(b, a), { mode, via: via.slice().reverse() });
  }
  const sail = (a, b, ...points) => register(a, b, "sea", points);
  const walk = (a, b, ...points) => register(a, b, "land", points);
  const anchorage = "capt-kidds-anchorage", inlet = "north-inlet", cave = "ben-gunns-cave";
  const hollow = "hollow-beneath-the-white-rock", boarding = "coracle-on-swell";
  const plateau = "spy-glass-plateau", sea = "west-coast-sea";
  const fix = (x, y) => chartPoint([x, y]);
  const ebb = [fix(715, 625), fix(705, 644), fix(708, 680), fix(707, 711), fix(686, 759), fix(632, 772), fix(596, 762)];
  // XXIV. Jim misses the pines at close quarters. On the next reach
  // both vessels set south. The unsteered schooner repeatedly falls
  // into the wind. The curves represent the drift, not individual tacks.
  const west = [fix(548, 687), fix(509, 640), fix(487, 608), fix(481, 594), fix(488, 577)];
  const chase = [fix(479, 535), fix(475, 515), fix(466, 512), fix(453, 527)];
  const north = [fix(436, 530), fix(450, 482), fix(477, 450), fix(508, 404), fix(518, 330), fix(508, 241), fix(511, 160),
    fix(509, 109), fix(541, 78), fix(613, 51), fix(708, 49), fix(789, 68), fix(845, 144), fix(838, 191), fix(820, 221),
    fix(790, 229), fix(769, 245), fix(760, 261), fix(752, 275), fix(734, 285)];
  const mouth = "north-inlet-narrows";
  const east = [fix(925, 316), fix(916, 287), fix(871, 277), fix(809, 256), fix(771, 251)];
  const ferry = [fix(776, 603), fix(793, 595)];

  sail(anchorage, "stockade", ...ferry, fix(798, 583));
  sail(anchorage, "proper-landing-place", ...ferry);
  sail(anchorage, "second-river-mouth", fix(737, 599));
  sail(anchorage, "shore-side-thicket", fix(737, 599));
  sail(hollow, anchorage, fix(850, 630), fix(829, 616), fix(788, 609));
  sail(anchorage, "fairway", fix(742, 612));
  sail(anchorage, sea, fix(737, 613), fix(727, 619), ...ebb);
  sail("fairway", sea, ...ebb);
  // The tour covers the chase in one step. Jim’s itinerary also has
  // his first sight of the schooner, before she bears down on him.
  const reach = "reach-beyond-the-cape";
  sail(sea, reach, ...west, fix(484, 554));
  sail(reach, boarding, ...chase.slice(1));
  sail(sea, boarding, ...west, fix(484, 554), ...chase);
  // Hands is aboard the schooner. His track reaches the same swell
  // without giving him a stop in the coracle.
  sail("fairway", inlet, ...ebb, fix(570, 732), fix(530, 672), fix(497, 621), fix(474, 561),
    fix(463, 527), fix(452, 518), fix(449, 534), positions[boarding], ...north);
  sail(boarding, inlet, ...north);
  // XXXIII. The schooner floats off her first beach. The gig takes
  // the western strait, clears the foul ground and rounds the east coast.
  sail("beach-with-the-gigs", mouth, fix(711, 605), fix(702, 640), fix(710, 694), fix(725, 717), fix(769, 753),
    fix(814, 749), fix(841, 722), fix(866, 698), fix(877, 653), fix(888, 579), fix(904, 504), fix(908, 436), fix(929, 377), ...east);
  sail("rum-cove", mouth, fix(886, 347), fix(902, 338), fix(919, 325), ...east);
  sail(anchorage, "river-mouth", fix(745, 597));
  walk("river-mouth", "camp-among-the-swamps", fix(753, 567));
  walk("stockade", "trees", fix(798, 580.63));

  walk("live-oak-thicket", "two-peaked-hill", fix(765, 473), fix(772, 430), fix(786, 405));
  walk("two-peaked-hill", "cemetery", fix(805, 407), fix(793, 430));
  walk("cemetery", "flag-sighting", fix(805, 482), fix(799, 518), fix(796, 547));
  walk("flag-sighting", "sandy-spit", fix(819, 541), fix(840, 547), fix(855, 576), fix(857, 614));
  // XIX. Work back along the inside of the spit, then through
  // the trees between the landing and the southern palisade.
  walk("sandy-spit", "stockade", fix(854, 614), fix(846, 599), fix(828, 588), fix(812, 583),
    fix(802, 582), fix(798.5, 581.9), fix(798, 581.75));
  walk("stockade", "east-coast", fix(827, 563), fix(844, 560));
  walk("east-coast", "spit-lookout", fix(862, 594), fix(859, 626));
  walk("stockade", hollow, fix(827, 563), fix(844, 560), fix(877, 567), fix(862, 594), fix(859, 626), fix(859, 638));
  // XXVII. Round the spur and ford the stream just below its head,
  // returning close to the meeting place on the east bank.
  walk(inlet, "north-east-island-woods", fix(729, 314), fix(745, 339), fix(757, 376), fix(776, 390), fix(803, 392));
  walk("north-east-island-woods", "stockade", fix(780, 435), fix(791, 485), fix(809, 523), fix(802, 560));
  walk("shore-side-thicket", "little-green-dell", fix(729, 568), fix(737, 546));
  track.set(key("little-green-dell", "stockade-tidal-shore"), { break: say("break-stores") });
  track.set(key("stockade-tidal-shore", "trees"), { break: say("break-truce") });
  walk("second-river-mouth", "camp-among-the-swamps", fix(745, 564));
  walk("second-river-mouth", "foot-of-the-big-pine", fix(715, 573));
  walk("foot-of-the-big-pine", plateau, fix(677, 562));
  walk(plateau, "beach-with-the-gigs", fix(676, 564), fix(703, 575));
  walk("rum-cove", cave, fix(844, 349));
  walk(cave, "stockade", fix(820, 415), fix(808, 483), fix(811, 545));
  walk(cave, "excavation", fix(765, 403), fix(734, 470), fix(686, 507));
  track.set(key("excavation", "final-sand-spit"), { break: say("break-flight") });
  track.set(key("two-peaked-hill", "camp-among-the-swamps"), { break: say("break-livesey") });
  track.set(key("flag-sighting", cave), { break: say("break-gunn") });
  track.set(key("trees", anchorage), { break: say("break-silver") });

  walk("shore-side-thicket", "marshy-tract", fix(726, 574));
  walk("marshy-tract", "live-oak-thicket", fix(738, 546), fix(739, 535));
  walk("stockade", "two-peaked-hill", fix(801, 542), fix(808, 486), fix(803, 425));
  walk("spit-lookout", hollow, fix(859, 644));
  // XXXII. From the halt the last stretch runs nearly north-west.
  // Share this course with the tour that passes the halt without a stop.
  const tree = "third-tall-tree";
  const fall = positions[plateau].map((v, i) => (v + positions[tree][i]) / 2);
  walk(plateau, tree, fall);
  walk("excavation", plateau, fall);
  walk("stockade", "camp-among-the-swamps", fix(782, 561));
  walk("foot-of-the-big-pine", tree, fix(677, 562), positions[plateau], fall);
  walk("proper-landing-place", "stockade", fix(798, 582));
  walk("stockade-tidal-shore", "stockade", fix(798, 582));
  walk("third-tall-tree", "excavation", fix(643.53, 544.67));

  const passages = [], used = new Set();
  for (const { stops } of routes) {
    for (let i = 1; i < stops.length; ++i) {
      const from = stops[i - 1], to = stops[i], a = places.ids[from], b = places.ids[to];
      if (used.has(key(a, b))) continue;
      used.add(key(a, b));
      used.add(key(b, a));
      const leg = track.get(key(a, b));
      if (!leg) throw Error("Missing island passage " + key(a, b));
      passages.push({ from, to, ...leg });
      // A mouth inside an anchorage, for instance, is a separate landfall.
      // Do not let automatic area containment absorb either recorded stop.
      if (places.within[from] === to) delete places.within[from];
      if (places.within[to] === from) delete places.within[to];
    }
  }
  return passages;
}

const TEXT_KEYS = new Set([
  "note", "label", "name", "title", "limits", "text", "break", "heading", "time", "subtitle",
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

const SOLO_FALLBACK_NOTE = {
  "captain-smollett": ["route-smollett-note", "time-island"],
  "squire-trelawney": ["route-trelawney-note", "time-island"],
  "abraham-gray": ["route-gray-note", "time-island"],
  "ben-gunn": ["route-gunn-note", "time-three-years"],
  "israel-hands": ["route-hands-note", "time-hands"],
  "george-merry": ["route-merry-note", "time-merry"],
  "tom-morgan": ["route-morgan-note", "time-morgan"],
};

// Bespoke rich visits on the three major protagonists (+ both reading tours); companions carry full stops & route summaries.
const WITH_VISITS = new Set([
  "jim-hawkins",
  "long-john-silver",
  "dr-livesey",
]);

// Plain-English, perspective-distinct sourced captions from wording.captions replacing any raw Title-Case or duplicated visit note.
const VISIT_NOTE_KEY = {
  "jim-hawkins": {
    "XIV:marshy-tract": "v-jim-marsh",
    "XIV:live-oak-thicket": "v-jim-dell",
    "XIV:two-peaked-hill": "v-jim-meeting",
    "XV; XIX:flag-sighting": "v-jim-flag",
    "XIX:sandy-spit": "v-jim-spit",
    "XIX:stockade": "v-jim-return",
    "XXII:east-coast": "v-jim-east",
    "XXII:hollow-beneath-the-white-rock": "v-jim-hollow",
    "XXII:capt-kidds-anchorage": "v-jim-launch",
    "XXVII:stockade": "v-jim-capture",
    "XXXIII:north-inlet-narrows": "v-jim-berth",
    "XXIII:fairway": "v-jim-fairway",
    "XXIV:west-coast-sea": "v-jim-haulbowline",
    "XXIV:coracle-on-swell": "v-jim-cape",
    "XXVI:north-inlet": "v-jim-beach",
    "XXVII:north-inlet": "v-jim-beach",
    "XXVII:north-east-island-woods": "v-jim-two-peaked-night",
    "XXXI:capt-kidds-anchorage": "v-jim-anchorage-31",
    "XXXI:second-river-mouth": "v-jim-river",
    "XXXI:foot-of-the-big-pine": "v-jim-bones",
    "XXXII:spy-glass-plateau": "v-jim-plateau-32",
    "XXXII:third-tall-tree": "v-jim-third-pine",
    "XXXIII:excavation": "v-jim-excavation",
    "XXXIII:spy-glass-plateau": "v-jim-plateau-33",
    "XXXIII:beach-with-the-gigs": "v-jim-gigs",
    "XXXIII:rum-cove": "v-jim-cove",
    "XXXIII:ben-gunns-cave": "v-jim-cave",
    "XXXIV:rum-cove": "v-jim-rum-cove-34",
    "XXXIV:north-inlet-narrows": "v-jim-embark",
  },
  "long-john-silver": {
    "XIII:capt-kidds-anchorage": "v-sil-anchorage-13",
    "XIII:shore-side-thicket": "v-sil-second-river-13",
    "XIV:little-green-dell": "v-sil-dell",
    "XVIII:stockade-tidal-shore": "v-sil-tidal-shore",
    "XX:stockade": "v-sil-stockade-20",
    "XX:trees": "v-sil-trees",
    "XXII:capt-kidds-anchorage": "v-sil-gig",
    "XXII:river-mouth": "v-sil-river",
    "XXII:camp-among-the-swamps": "v-sil-swamp-camp",
    "XXVII:stockade": "v-sil-stockade-27",
    "XXX:stockade": "v-sil-stockade-27",
    "XXXI:capt-kidds-anchorage": "v-sil-anchorage-31",
    "XXXI:second-river-mouth": "v-sil-second-river-31",
    "XXXI:foot-of-the-big-pine": "v-sil-big-pine",
    "XXXII:spy-glass-plateau": "v-sil-plateau-32",
    "XXXII:third-tall-tree": "v-sil-third-pine",
    "XXXIII:excavation": "v-sil-excavation",
    "XXXIII:spy-glass-plateau": "v-sil-plateau-33",
    "XXXIII:beach-with-the-gigs": "v-sil-gigs",
    "XXXIII:north-inlet-narrows": "v-sil-north-inlet-33",
    "XXXIII:rum-cove": "v-sil-rum-cove",
    "XXXIII:ben-gunns-cave": "v-sil-cave",
    "XXXIV:rum-cove": "v-sil-rum-cove-34",
    "XXXIV:north-inlet-narrows": "v-sil-embark",
  },
  "dr-livesey": {
    "XIII:capt-kidds-anchorage": "v-liv-anchorage-13",
    "XVI:stockade": "v-liv-stockade-16",
    "XVI:capt-kidds-anchorage": "v-liv-anchorage-16",
    "XVII:proper-landing-place": "v-liv-landing",
    "XVIII:stockade": "v-liv-stockade-18",
    "XXI:stockade": "v-liv-stockade-18",
    "XXII:two-peaked-hill": "v-liv-parley",
    "XXVIII:camp-among-the-swamps": "v-liv-bargain",
    "XXVIII:stockade": "v-liv-retreat",
    "XXVIII:ben-gunns-cave": "v-liv-shelter",
    "XXX:stockade": "v-liv-stockade-30",
    "XXX:ben-gunns-cave": "v-liv-cave-30",
    "XXXIII:excavation": "v-liv-excavation",
    "XXXIII:spy-glass-plateau": "v-liv-plateau-33",
    "XXXIII:beach-with-the-gigs": "v-liv-gigs",
    "XXXIII:north-inlet-narrows": "v-liv-north-inlet-33",
    "XXXIII:rum-cove": "v-liv-rum-cove",
    "XXXIII:ben-gunns-cave": "v-liv-cave-33",
    "XXXIV:rum-cove": "v-liv-rum-cove-34",
    "XXXIV:north-inlet-narrows": "v-liv-embark",
  },
};

function stripBoilerplatePrefix(note) {
  return String(note || "")
    .replace(/^[^:]{2,56} at [^:]{2,56}:\s*/, "")
    .replace(/^[^:]{2,48} \([^)]{4,64}\):\s*/, "")
    .trim();
}

function looksTitleCaseHeadline(s) {
  const words = String(s || "").replace(/[^A-Za-z’'\s-]/g, "").split(/\s+/).filter((w) => w.length >= 4);
  if (words.length < 3) return false;
  const caps = words.filter((w) => /^[A-Z]/.test(w)).length;
  return caps / words.length >= 0.72;
}

const PROPER_WORDS = new Set([
  "Jim", "Hawkins", "Silver", "Silver’s", "Livesey", "Livesey’s", "Smollett", "Trelawney",
  "Ben", "Gunn", "Gunn’s", "Flint", "Flint’s", "Israel", "Hands", "Allardyce", "Allardyce’s",
  "Abraham", "Gray", "George", "Merry", "Tom", "Morgan", "Kidd’s", "Skeleton", "Island",
  "Spy-glass", "North", "Inlet", "Rum", "Cove", "White", "Rock", "Haulbowline", "Head",
  "Cape", "Woods", "Stockade", "Block", "House", "Union", "Jack", "Hispaniola", "Hispaniola’s",
  "Mizzenmast", "Foremast", "Two-Peaked", "Hill", "Plateau", "Walrus", "Captain", "Squire", "Dr.",
]);

function sentenceCaseCaption(raw, fallback) {
  const s = curly(String(raw || fallback || "").replace(/^(?:To|From)\s+/i, "").trim());
  const words = s.split(/\s+/).map((w, i) => {
    const clean = w.replace(/[,;:.]+$/, "");
    if (i === 0) return w.charAt(0).toUpperCase() + w.slice(1);
    if (PROPER_WORDS.has(clean)) return w;
    return w.toLowerCase();
  });
  return words.join(" ").replace(/[,;:\s]+$/, "");
}

function safeNote(raw, maxWords = 44) {
  const text = curly(stripBoilerplatePrefix(raw));
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return text;
  const sents = text.split(/(?<=[.!?])\s+/);
  let out = "";
  for (const s of sents) {
    const cand = out ? `${out} ${s}` : s;
    if (cand.split(/\s+/).length <= maxWords) out = cand;
    else break;
  }
  return out || words.slice(0, maxWords).join(" ").replace(/[,;:\s]+$/, "") + ".";
}

function buildSpec() {
  const groupData = loadSourceGroup(GROUP);
  const sheet = groupData.sheets[SHEET_ID];
  const { say } = sheetWords(groupData, SHEET_ID);
  const chart = island();
  const nameOf = (id) => curly(groupData.byId.places.get(id).name);
  const places = engravedPlaces(groupData, sheet, chart, nameOf);
  // The ground records the coracle where Jim finds it. The chart names
  // the hollow and the waters separately, since the boat moves between them.
  const nameById = new Map(Object.keys(chart.positions).map((id) => [id, nameOf(id)]));
  const land = {
    coast: chart.coast, rivers: chart.rivers, marshes: chart.base.marshes.map((ring) => ring.map(chart.project)),
    lakes: [], ridges: [], hills: [], forests: [], deserts: [], roads: [],
  };
  const geography = {
    chart: "land", allEstimated: true, note: curly(sheet.note),
    sources: buildSourceIndex(groupData, [...new Set([...sheet.sources, ...chart.base.refs])]).list,
    measuredRelief: { base: "island", origin: chart.project([0, 0]), scale: chart.scale.width / (3 * chart.base.mileFeet) },
    scale: chart.scale, engraving: chart.rows, overlays: layers(sheet, chart, land.marshes), sets: sheet.plate.sets,
  };

  // Project source itineraries onto plotted stops cleanly (eliminating same-chapter A->B->A micro-bounces).
  const srcBooks = sheetBooks(groupData, SHEET_ID);
  const bookSrc = buildSourceIndex(groupData, [], { autoAdd: true });
  const soloByItId = new Map();

  function projectStopId(visit, slug) {
    const pid = visit.place_id;
    if (pid === "treasure-island-isle") return null;
    // The three men run south across the plateau. The chart’s station
    // at the brow is east of the pit, where the rescuers stop instead.
    if (slug === "tom-morgan" && pid === "spy-glass-plateau" && visit.locator === "XXXIII") return null;
    // In Ch. XVI Captain Smollett stays continuously aboard Hispaniola until the fifth jolly-boat evacuation (Ch. XVII).
    if (slug === "captain-smollett" && visit.locator === "XVI" && pid === "stockade") return null;
    if (pid === "north-inlet" && ["XXXIII", "XXXIV"].includes(visit.locator)) return "north-inlet-narrows";
    if (pid === "trees" && /^To /i.test(visit.label)) return "trees";
    if (pid === "hispaniola") {
      // Ch. XXXIV weighing anchor out of North Inlet past the marooned mutineers.
      if (visit.locator === "XXXIV" && !/^From\b/i.test(visit.label || "")) return "north-inlet-narrows";
      return null;
    }
    if (pid === "stockade-woods") {
      // The first interview is by appointment where Jim found Gunn
      // (XIX). Only the later flight to the cave is explicit (XXXIII).
      if (slug === "dr-livesey" && visit.locator === "XXII") return "two-peaked-hill";
      if (slug === "dr-livesey" && visit.locator === "XXX" && !/^From\b/i.test(visit.label || "")) return "ben-gunns-cave";
      return null;
    }
    if (pid === "ben-gunns-handmade-boat") return visit.locator === "XXIV" ? null : "fairway";
    if (pid === "sandy-spit" && visit.locator === "XXII") return null;
    if (pid === "block-house" || pid === "trees") return "stockade";
    if (pid === "strip-of-wood") return "proper-landing-place";
    if (pid === "island-marshes") return "camp-among-the-swamps";
    return nameById.has(pid) ? pid : null;
  }

  function preferVisit(cur, cand) {
    const curClean = stripBoilerplatePrefix(cur.note);
    const candClean = stripBoilerplatePrefix(cand.note);
    const curTitle = looksTitleCaseHeadline(curClean);
    const candTitle = looksTitleCaseHeadline(candClean);
    if (curTitle && !candTitle) return cand;
    if (!curTitle && candTitle) return cur;
    return candClean.length > curClean.length ? cand : cur;
  }

  const routes = [];
  for (const rt of srcBooks[0].routes) {
    const slug = rt.key;
    const fullJourney = groupData.byId.itineraries.get(rt.id);
    const rawProjected = [];
    const station = (pid, v) => ({ pid, v, place: nameById.get(pid) });
    for (const v of rt.visits) {
      let pid = projectStopId(v, slug);
      if (!pid) {
        if (slug === "israel-hands" && v.place_id === "treasure-island-isle" && rawProjected.length === 0) {
          pid = "capt-kidds-anchorage";
        } else {
          continue;
        }
      }
      const prev = rawProjected.at(-1);
      if (slug === "long-john-silver" && pid === "camp-among-the-swamps") {
        // The gig belongs to the ship sheet. Jim sees Silver in her
        // alongside the anchored schooner, then she pulls for shore.
        const gig = fullJourney.visits.find((s) => s.locator === "XXII" && s.place_id === "gig");
        rawProjected.push(station("capt-kidds-anchorage", gig));
        rawProjected.push(station("river-mouth", { ...v, label: nameOf("river-mouth"),
          refs: [...v.refs, ...groupData.byId.places.get("river-mouth").refs] }));
      }
      if (prev && prev.pid === pid) {
        prev.v = preferVisit(prev.v, v);
        continue;
      }
      // Collapse same-chapter A -> B -> A scene-boundary bounce (e.g. Ch. XV Cemetery -> "From Two-Peaked Hill" -> "To Cemetery").
      if (
        rawProjected.length >= 2 &&
        rawProjected.at(-2).pid === pid &&
        rawProjected.at(-1).v.locator === v.locator &&
        rawProjected.at(-2).v.locator === v.locator
      ) {
        const mid = rawProjected.pop();
        if (/^From\b/i.test(mid.v.label || "")) {
          // Mid was a misordered departure marker; merge destination v cleanly into A.
          rawProjected.at(-1).v = preferVisit(rawProjected.at(-1).v, v);
        } else {
          rawProjected.at(-1).v = preferVisit(rawProjected.at(-1).v, v);
          rawProjected.push(mid);
        }
        continue;
      }
      // XXXIII. All three rescuers set out from the cave.
      if (pid === "excavation" && ((slug === "abraham-gray" && prev?.pid === "stockade") ||
          (slug === "ben-gunn" && prev?.pid === "flag-sighting"))) {
        rawProjected.push(station("ben-gunns-cave", v));
      }
      rawProjected.push({ pid, place: nameById.get(pid), v });
    }

    // Final consecutive dedup pass (merges adjacent visits mapped onto the same plotted place, e.g. Ch. XIX + XVIII Stockade).
    const collapsed = [];
    for (const item of rawProjected) {
      if (collapsed.length && collapsed.at(-1).place === item.place) {
        collapsed.at(-1).v = preferVisit(collapsed.at(-1).v, item.v);
        continue;
      }
      collapsed.push(item);
    }

    if (slug === "jim-hawkins") {
      const arrival = collapsed.find((s) => s.pid === "stockade");
      arrival.v = fullJourney.visits.find((v) => v.place_id === "stockade" && v.locator === "XIX");
    }
    if (slug === "long-john-silver") {
      // The ship sheet follows the two gigs. On the island sheet mark their
      // destination on the beach. Silver calls out from the boat behind Jim.
      const gig = fullJourney.visits.find(v => v.locator === "XIII" && v.place_id === "hispaniolas-gigs");
      const landing = groupData.byId.scenes.get(gig?.scene_id)?.place_id;
      const dell = collapsed.findIndex(s => s.pid === "little-green-dell");
      if (!landing || dell < 1) throw new Error("Silver’s first landing needs the gigs and the dell");
      collapsed.splice(dell, 0, station(landing, gig));
      const start = fullJourney.visits.find((v) => v.place_id === "trees" && v.locator === "XX");
      collapsed.splice(collapsed.findIndex((s) => s.pid === "stockade"), 0, station("trees", start));
    }
    if (slug === "dr-livesey") {
      // XXVIII reports the truce retrospectively. XXXIII distinguishes
      // the ensuing move to the cave from the later dawn call on Jim.
      const truce = fullJourney.visits.find((v) => v.locator === "XXVIII");
      const dawn = fullJourney.visits.find((v) => v.locator === "XXX" && v.place_id === "block-house");
      const morning = collapsed.findIndex((s) => s.pid === "two-peaked-hill") + 1;
      collapsed.splice(morning, 1, station("camp-among-the-swamps", truce), station("stockade", truce),
        station("ben-gunns-cave", truce), station("stockade", dawn));
    }
    // Gray alone takes the gig back to stand guard overnight.
    if (slug === "abraham-gray") {
      const watch = fullJourney.visits.find((v) => v.place_id === "hispaniola" && v.locator === "XXXIII");
      const cove = collapsed.findIndex((s) => s.pid === "rum-cove");
      collapsed.splice(cove + 1, 0, station("north-inlet-narrows", watch), station("rum-cove", watch));
    }
    // Include Ch. XXXIV boat embarkation via Rum Cove -> North Inlet (carrying bullion & wounded Smollett by gig, NOT overland!).
    const embarkVisit = fullJourney?.visits.find(
      (v) => v.locator === "XXXIV" && v.place_id === "hispaniola" && !/^From\b/i.test(v.label || ""),
    );
    if (embarkVisit && collapsed.at(-1)?.pid !== "north-inlet-narrows") {
      if (collapsed.at(-1)?.pid === "ben-gunns-cave") {
        collapsed.push({ pid: "rum-cove", place: nameById.get("rum-cove"), v: embarkVisit });
      }
      collapsed.push(station("north-inlet-narrows", embarkVisit));
    } else if (
      slug === "long-john-silver" &&
      collapsed.length >= 2 &&
      collapsed.at(-1).pid === "north-inlet-narrows" &&
      collapsed.at(-2).pid === "ben-gunns-cave"
    ) {
      // Silver's own Ch. XXXIV North Inlet visit also embarks by boat from Rum Cove, not overland across Two-Peaked Hill!
      const finalStop = collapsed.pop();
      collapsed.push({ pid: "rum-cove", place: nameById.get("rum-cove"), v: finalStop.v });
      collapsed.push(finalStop);
    }

    const fb = SOLO_FALLBACK_NOTE[slug];
    const routeNote = curly(rt.note || (fb ? say(fb[0]) : ""));
    const routeTime = curly(rt.time || (fb ? say(fb[1]) : say("time-island")));

    let visits;
    if (WITH_VISITS.has(slug)) {
      const noteMap = VISIT_NOTE_KEY[slug] || {};
      visits = collapsed.map((c, idx) => {
        const key = `${c.v.locator}:${c.pid}`;
        const atTruce = key === "XX:trees" && collapsed[idx - 1].pid === "stockade-tidal-shore";
        const noteKey = atTruce ? "v-sil-approach" : noteMap[key];
        const noteText = noteKey ? curly(say(noteKey)) : safeNote(c.v.note, 44);
        // Use plotted place name when raw label refers to a vessel/sub-feature (e.g. Ben Gunn's handmade boat at Cape of the Woods, Hispaniola at North Inlet, Block House/trees at Stockade).
        const usePlaceLabel =
          c.v.place_id === "ben-gunns-handmade-boat" ||
          c.v.place_id === "hispaniola" ||
          c.v.place_id === "stockade-woods" ||
          c.v.place_id === "block-house" ||
          c.v.place_id === "trees" ||
          (c.pid === "rum-cove" && c.v.locator === "XXXIV");
        const heading = c.pid === "camp-among-the-swamps" ? say("v-sil-camp-heading")
          : c.pid === "two-peaked-hill" ? say("v-jim-meeting-heading")
          : c.pid === "flag-sighting" ? say("v-jim-flag-heading")
          : c.pid === "coracle-on-swell" ? say("v-jim-cape-heading")
          : c.pid === "little-green-dell" ? say("label-little-green-dell")
          : c.pid === "north-inlet" ? say("v-jim-beach-heading")
          : c.pid === "north-inlet-narrows" ? say("v-berth")
          : sentenceCaseCaption(usePlaceLabel ? c.place : c.v.label, c.place);
        const sources = c.v.refs || rt.refs || [];
        const refs = key === "XXII:two-peaked-hill" ? [...sources, "ti-u0020", "ti-u0034"]
          : c.pid === "two-peaked-hill" || c.pid === "flag-sighting" ? [...sources, "ti-u0016"]
          : c.pid === "coracle-on-swell" ? [...sources, "ti-u0026"]
          : key === "XXVII:north-inlet" ? [...sources, "ti-u0027"]
          : c.v.locator === "XXVIII" ? [...sources, "ti-u0034"]
          : key === "XXX:stockade" && slug === "long-john-silver" ? [...sources, "ti-u0028", "ti-u0029", "ti-u0030"]
          : key === "XXI:stockade" ? [...sources, "ti-u0019", "ti-u0021"]
          : key === "XXII:river-mouth" ? [...sources, "ti-u0020"]
          : c.pid === "north-inlet-narrows" || key === "XXX:ben-gunns-cave" ? [...sources, "ti-u0034"]
          : sources;
        return {
          id: `${slug}/s${idx + 1}-${c.pid}`,
          place: c.place,
          label: heading,
          locator: curly(c.v.locator),
          note: noteText,
          refs: bookSrc.refs([...new Set(refs)]),
        };
      });
    }

    const routeRefs = visits
      ? [...new Set(visits.flatMap((v) => v.refs))]
      : bookSrc.refs([...new Set([...collapsed.flatMap((c) => c.v.refs || rt.refs || []),
        ...(slug === "israel-hands" ? ["ti-u0025", "ti-u0026"] : [])])]);

    const built = {
      name: curly(rt.name),
      ...(rt.major ? { major: true } : {}),
      entity_id: entityTag(rt.traveler_ids || []),
      time: routeTime,
      note: routeNote,
      stops: collapsed.map((c) => c.place),
      refs: routeRefs,
      ...(visits ? { visits } : {}),
    };
    routes.push(built);
    soloByItId.set(rt.id, built);
  }

  // Wire the two canonical reading tours (`ti-three-crosses` & `ti-coracle-run`) with complete handcrafted headings
  const TOUR_PLACE_MAP = {
    "ti-crosses/anchorage": "capt-kidds-anchorage",
    "ti-crosses/landing": "second-river-mouth",
    "ti-crosses/pointer": "foot-of-the-big-pine",
    "ti-crosses/empty-pit": "third-tall-tree",
    "ti-crosses/ambush": "excavation",
    "ti-crosses/plateau": "spy-glass-plateau",
    "ti-crosses/gigs": "beach-with-the-gigs",
    "ti-crosses/narrows": "north-inlet-narrows",
    "ti-crosses/rum-cove": "rum-cove",
    "ti-crosses/cave": "ben-gunns-cave",
    "ti-coracle/slip-out": "stockade",
    "ti-coracle/white-rock": "hollow-beneath-the-white-rock",
    "ti-coracle/hawser": "capt-kidds-anchorage",
    "ti-coracle/haulbowline": "west-coast-sea",
    "ti-coracle/board-ship": "coracle-on-swell",
    "ti-coracle/north-inlet": "north-inlet",
  };
  const tours = sheetTours(groupData, SHEET_ID);
  for (const tour of tours) {
    const visits = tour.stops.map((st) => {
      const pid = TOUR_PLACE_MAP[st.id];
      if (!pid || !nameById.has(pid)) throw Error(`${SHEET_ID}: tour stop ${st.id} has no plotted place`);
      const place = nameById.get(pid);
      const ev = groupData.byId.events.get(st.event_id);
      return {
        id: st.id,
        place,
        label: curly(st.heading || sentenceCaseCaption(ev?.name || place, place)),
        locator: curly(ev?.locator || ""),
        note: safeNote(st.note || ev?.note || "", 44),
        refs: bookSrc.refs(ev?.refs || []),
      };
    });
    routes.push({
      name: curly(tour.name),
      ...(tour.id === "ti-three-crosses" ? { layer_ids: ["flints-bearings"], tint: "#155749" } : {}),
      ...(tour.major ? { major: true } : {}),
      note: curly(tour.note),
      stops: visits.map((v) => v.place),
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      visits,
    });
  }

  // Canonical collective stops for character_groups (no solo Jim coracle on Loyalists, no Cave/North Inlet on Mutineers!).
  const GROUP_STOP_IDS = {
    "faithful-party": [
      "capt-kidds-anchorage",
      "proper-landing-place",
      "stockade",
      "ben-gunns-cave",
      "rum-cove",
      "north-inlet-narrows",
    ],
    "mutineers": [
      "capt-kidds-anchorage",
      "second-river-mouth",
      "camp-among-the-swamps",
      "stockade",
      "capt-kidds-anchorage",
      "second-river-mouth",
      "foot-of-the-big-pine",
      "spy-glass-plateau",
      "third-tall-tree",
      "excavation",
      "final-sand-spit",
    ],
  };

  const book = {
    title: curly(srcBooks[0].title),
    unit: srcBooks[0].unit || "book",
    series: curly(srcBooks[0].series || srcBooks[0].title),
    limits: curly(srcBooks[0].limits),
    sources: bookSrc.list,
    routes,
  };

  // Tag every drawn place & route against sources/treasure-island/ (populates places.ids, places.about, places.told)
  tagSheet(groupData, SHEET_ID, { geography, places, books: [book] });

  // Append members-backed canonical character_groups with faithful collective stops (no solo detours!)
  for (const cg of sheet.character_groups || []) {
    const matched = (cg.itinerary_ids || []).map((id) => soloByItId.get(id)).filter(Boolean);
    if (matched.length < 2) continue;
    const lead = matched[0];
    const groupStops = (GROUP_STOP_IDS[cg.id] || []).map((id) => nameById.get(id)).filter(Boolean);
    book.routes.push({
      name: curly(cg.label),
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      time: say("time-island"),
      note: curly(cg.note),
      stops: groupStops.length ? groupStops : lead.stops,
      refs: [...new Set(matched.flatMap((m) => m.refs))],
      members: [...new Set(matched.map((m) => m.name))],
    });
  }

  const passages = crossings(places, book.routes, say, chart);
  return {
    id: sheet.sheet_id,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    companion: sheet.companion,
    tier: sheet.tier || "atlas",
    layout: "dense",
    preview: [0, 0, 1400, 960],
    geography,
    land,
    places,
    passages,
    book,
  };
}

function resolveSheetDir(sheetId, outDir) {
  return outDir ? path.join(path.resolve(outDir), sheetId) : path.join(DATA, sheetId);
}

function generate(outDir) {
  const spec = buildSpec();
  const dir = resolveSheetDir(SHEET_ID, outDir);

  const mapDoc = {
    version: 1,
    standard: 4,
    tier: spec.tier,
    id: spec.id,
    name: spec.name,
    title: spec.title,
    author: spec.author,
    category: spec.category,
    layout: spec.layout,
    companion: spec.companion,
    preview: spec.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: [BOOK_FILE],
  };

  writeKitJSON(path.join(dir, "map.json"), curlyTree(mapDoc));
  writeKitJSON(path.join(dir, "geography.json"), curlyTree(spec.geography));
  writeKitJSON(path.join(dir, "land.json"), spec.land);
  writeKitJSON(path.join(dir, "places.json"), curlyTree(spec.places));
  writeKitJSON(path.join(dir, "passages.json"), curlyTree(spec.passages));
  writeKitJSON(path.join(dir, BOOK_FILE), curlyTree(spec.book));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), "live\n", "utf8");

  const { bytes, limit } = weigh(path.join(dir, "map.json"));
  const kib = (bytes / 1024).toFixed(1);
  const limKib = (limit / 1024).toFixed(0);
  if (bytes >= limit) {
    throw Error(`${SHEET_ID}: built plate is ${kib} KiB (>= ${limKib} KiB limit)`);
  }
  return { dir, bytes, limit };
}

if (require.main === module) {
  const res = generate(outBase());
  console.log(`${SHEET_ID} -> ${res.dir} (${(res.bytes / 1024).toFixed(1)} KiB / ${(res.limit / 1024).toFixed(0)} KiB)`);
}

module.exports = { generate, buildSpec };
