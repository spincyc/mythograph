// "One Street, from Noon to True Night": the four powers of Erna in one street of Jaggonath. It is noon at the left edge and
// true night at the right one, and the earth-fae runs under the paving all the way and leaps up where the ground shakes.
// Names, notes, tours and citations come from sources/coldfire through the cutaway builder.
//
// The street is ours. The book has these hours on different days, Narilka meets the stranger on a road outside the city, and
// the tidal fae is seen on the way to Morgot; the sheet says so. Nobody names the stranger here, for she does not learn who he
// is. The man who Works the quake is only heard, so he is a window. What the dark becomes is never told of true night in
// Jaggonath, since the streets are empty: the shapes stand for fear in general, and each of them is left unfinished.
"use strict";

const path = require("node:path");
const { cutawaySheet, writeCutaway } = require("../../kit/sheets/cutaway");
const { loadSourceGroup, sheetWords } = require("../../kit/source");
const { weigh } = require("../../kit/write");
const { resolveSheetDir, writeStage } = require("./common");
const { scene } = require("./phase-scene");

const SHEET = "coldfire-phase", STREET = 626;

function buildPhase(out) {
  const group = loadSourceGroup("coldfire"), { say } = sheetWords(group, SHEET), dir = resolveSheetDir(SHEET, out);
  const at = (p, name, offset = [9, 4]) => ({ at: p, offset, tier: "settlement", major: false, minZoom: 1.7, ...(name && { name }) }), told = (key, source, p, more) => ({ text: say(key), source, at: p, size: 19, ...more });
  const places = {
    jaggonath: at([210, 332]), "the-core": at([372, 150]), "det-fae-shoppe": { ...at([443, 548], undefined, [-9, 4]), minZoom: 3.4 }, "jaggonath-plaza": at([700, 596], "The central plaza"), "det-senzeis-house": at([802, 520]), "patriarchs-chambers": at([958, 474], undefined, [0, 14]), "det-jaggonath-cathedral": at([1035, 340], "The cathedral"),
    "cathedral-relic-chamber": at([866, 890], "The relic chamber"), "three-moons": at([1093, 62]), "narilkas-home": at([1132, 470]), annex: at([1278, 434], undefined, [-9, 4]),
  }, tours = {
    "street/noon": "jaggonath", "street/shop": "det-fae-shoppe", "street/siren": "jaggonath-plaza", "street/burned": "det-senzeis-house", "street/windows": "patriarchs-chambers", "street/violet": "narilkas-home", "street/dark": "annex",
    "four/sun": "cathedral-relic-chamber", "four/earth": "jaggonath-plaza", "four/tide": "three-moons", "four/night": "annex",
  };
  // Every way goes to the paving and along it, so that a tour is one walk down the street.
  const stops = Object.keys(tours), ways = stops.slice(1).map((id, i) => [stops[i], id]).filter(([a, b]) => a.split("/")[0] === b.split("/")[0]).map(([a, b]) => [tours[a], tours[b], [a, b].map((id) => [places[tours[id]].at[0], STREET])]);
  const power = (id, p) => ({ text: group.byId.items.get(id).name, source: id, at: p, size: 24 });
  const built = cutawaySheet(group, SHEET, {
    scene: scene(), cartouche: [396, 850], block: { kind: "open", width: 400, small: 13, size: 36 }, allEstimated: true,
    buildings: [[0, 80, 1400, 880]],
    places, tours, ways,
    titles: { "The Fae Shoppe": [327, 480, 0, 20, "region"] },
    // Each stands against its own scene: the tide under its name, the wards beside the spire, the dark over the two in it.
    captions: [
      power("fae-solar", [140, 254]), power("fae-earth", [190, 710]), power("fae-tidal", [1000, 58]), power("fae-dark", [1284, 874]),
      told("noon", "fae-solar", [140, 280]), told("siren", "cf-bsr-quake", [426, 323], { wrap: 10, size: 21 }), told("windows", "cf-bsr-patriarch-window", [1082, 290], { wrap: 13 }), told("tide", "cf-bsr-tides-and-death", [1000, 81]), told("violet", "narilka-lessing", [1130, 428], { wrap: 12 }), told("dark", "cf-bsr-true-night", [1322, 318], { size: 20, wrap: 14 }), told("flask", "cf-bsr-fire", [776, 866], { wrap: 11 }),
    ],
    figures: [],
    tints: { "fae-street": "#e6a552", "fae-four": "#5aa9dc" },
  });
  const titles = built.places.titles, set = (key, more) => { if (!titles[key]) throw new Error(`${SHEET}: no line says "${key}"`); titles[key] = Array.isArray(titles[key]) ? { at: titles[key].slice(0, 2), size: titles[key][3], kind: titles[key][4], ...more } : { ...titles[key], ...more }; };
  // The four powers are names and not captions, and the title stands in the dark rock beside the leap.
  for (const id of ["fae-solar", "fae-earth", "fae-tidal", "fae-dark"]) set(group.byId.items.get(id).name, { kind: "region", size: { "fae-earth": 28, "fae-dark": 26 }[id] || 23 });
  set("One Street, from Noon to True Night", { at: [396, 830], wrap: 13 }); set("The Coldfire Trilogy", { at: [396, 914], size: 19 }); set("C. S. Friedman", { at: [396, 938], size: 18 }); set("Positions are estimated", { at: [770, 940], size: 16 });
  if (group.sheets[SHEET]?.tier) built.map.tier = group.sheets[SHEET].tier;
  if (built.report.unwalked.length) throw new Error(`${SHEET}: ${built.report.unwalked.join("; ")}`);
  writeCutaway(dir, built, { draft: Boolean(out) });
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")), report: built.report };
}

module.exports = { buildPhase };

if (require.main === module) {
  const { report, ...size } = buildPhase(process.argv[2] && path.resolve(process.argv[2]));
  console.log(`${SHEET}: ${(size.bytes / 1024).toFixed(0)} of ${(size.limit / 1024).toFixed(0)} KiB, ${report.places} places`);
}
