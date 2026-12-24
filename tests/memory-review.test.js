const test = require("node:test");
const assert = require("node:assert/strict");
const { library } = require("../tools/data");
const { loadSourceGroup } = require("../tools/kit/source");
const { breakBefore } = require("../atlas/journeys");

const ids = [
  "wizard-knight-worlds", "wizard-knight-mythgarthr", "wizard-knight-timeline",
  "firefall", "solar-blue-green", "dark-winden", "zafon", "pirate-freedom",
];
const { worlds } = library({ ids, reliefTier: "none" });
const sheet = id => worlds.find(w => w.id === id);
const route = (id, name, book = -1) => sheet(id).books.at(book).routes.find(r => r.name === name);

test("the elder guides Able while the younger Toug waits at the grotto and rides the Griffin", () => {
  const { byId } = loadSourceGroup("wizard-knight");
  const present = id => byId.events.get(id).people.filter(p => p.role !== "subject").map(p => p.entity_id);
  for (const [id, elder] of [["wk-k-old-toug-guide", true], ["wk-k-to-the-cave", true], ["wk-k-white-griffin", false], ["wk-k-grengarm-skai", false]]) {
    assert.equal(present(id).includes("old_man_toug"), elder, id);
    assert.equal(present(id).includes("toug"), !elder, id);
  }
  const toug = route("wizard-knight-mythgarthr", "Toug", 0);
  assert.equal(toug.entity_id, "toug");
  assert.match(toug.visits.find(v => v.locator === byId.events.get("wk-k-tougs-voice").locator).note, /stays with the horse/);
});

test("Able returns to Kingsdoom after the descent on both sheets, and the Earl Marshal’s return stays in doubt", () => {
  const { byId } = loadSourceGroup("wizard-knight");
  const descent = route("wizard-knight-worlds", "To the most low god and back").stops;
  const deepest = descent.indexOf("Niflheim");
  assert.ok(deepest > 0);
  assert.equal(descent.at(-1), "Thortower");

  // The map of the coast shows nothing of the way down. Able is in the city before it, and in its ruins after it.
  const coast = route("wizard-knight-mythgarthr", "Sir Able of the High Heart");
  const at = id => coast.visits.findIndex(v => v.locator === byId.events.get(id).locator);
  const before = at("w-escan-at-swords-point"), after = at("w-kingsdoom-has-fallen");
  assert.ok(before >= 0 && after === before + 1);
  assert.deepEqual([coast.stops[before], coast.stops[after]], ["Kingsdoom", "Kingsdoom"]);
  assert.ok(byId.events.get("wk-w-down-niflheim").story_order > byId.events.get("w-escan-at-swords-point").story_order);
  assert.ok(byId.events.get("wk-w-down-niflheim").story_order < byId.events.get("w-kingsdoom-has-fallen").story_order);

  // Escan walks beside him, and yet Able sees him still sitting by the sea.
  const escan = byId.itineraries.get("the-wizard/escan").visits;
  assert.match(escan.findLast(v => v.place_id === "aelfrice-shore").note, /sits there still/);
  assert.notEqual(byId.epistemic_threads.get("ep-13-escan-aelfrice-double").certainty, "canonical");
});

test("Jahlee's final crossing ends on Lizard before the family continues the manuscript", () => {
  for (const name of ["Jahlee", "SilkHorn"]) {
    const { stops } = route("solar-blue-green", name);
    const iNewViron = stops.indexOf("New Viron");
    const iMucor = stops.indexOf("Mucor’s Rock", iNewViron + 1);
    const iLizard = stops.indexOf("Lizard Island", iMucor + 1);
    assert.ok(iNewViron >= 0 && iMucor > iNewViron && iLizard > iMucor, `${name} crosses New Viron -> Mucor’s Rock -> Lizard Island`);
  }
  assert.equal(route("solar-blue-green", "Jahlee").stops.at(-1), "Lizard Island");
});

test("the scrambler route stays inside Rorschach while Bates takes two captives aboard", () => {
  const r = route("firefall", "Rorschach Scramblers", 0);
  assert.deepEqual(r.stops, ["Rorschach", "Rorschach Interior Spire"]);
  assert.match(r.note, /two captives aboard Theseus/);
});

test("the Erit Lux death and the origin-world intervention occupy different branches", () => {
  for (const name of ["Jonas Kahnwald", "Alt-Martha (Eva)"]) {
    const r = route("dark-winden", name);
    assert.match(breakBefore(sheet("dark-winden"), r, r.stops.indexOf("Sic Mundus Passage")), /another outcome/);
    assert.equal(breakBefore(sheet("dark-winden"), r, r.stops.length - 1), null);
  }
});

test("years of growing up do not become travel segments for Elisabeth or Alicia", () => {
  const elisabeth = route("dark-winden", "Elisabeth Doppler", 1);
  assert.match(breakBefore(sheet("dark-winden"), elisabeth, 2), /2020.*2053/);
  const alicia = route("zafon", "Alicia Gris");
  assert.match(breakBefore(sheet("zafon"), alicia, 3), /1938/);
  assert.equal(breakBefore(sheet("zafon"), alicia, alicia.stops.indexOf("Estació de França")), null);
});

test("an unproven suspicion never places Ignacio at the site of Valentin's death", () => {
  const r = route("pirate-freedom", "Brother Ignacio");
  assert.deepEqual(r.stops, ["Our Lady of Bethlehem", "Havana", "Veracruz"]);
  assert.ok(route("pirate-freedom", "Chris").stops.includes("Valentin’s cave"));
  // How he came from Havana to Veracruz the book does not show, and the sheet says so.
  assert.match(breakBefore(sheet("pirate-freedom"), r, 2), /no scene of the voyage/);
});
