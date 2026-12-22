const test = require("node:test");
const assert = require("node:assert/strict");
const { library } = require("../tools/data");
const { breakBefore } = require("../atlas/journeys");

const ids = [
  "wizard-knight-worlds", "wizard-knight-mythgarthr", "wizard-knight-timeline",
  "firefall", "solar-blue-green", "dark-winden", "zafon", "pirate-freedom",
];
const { worlds } = library({ ids, reliefTier: "none" });
const sheet = id => worlds.find(w => w.id === id);
const route = (id, name, book = -1) => sheet(id).books.at(book).routes.find(r => r.name === name);

test("the elder guides Able while the younger Toug waits at the grotto and rides the Griffin", () => {
  const { events, dynamic } = sheet("wizard-knight-timeline").geography;
  assert.ok(dynamic.actors.some(a => a.id === "old-toug" && a.label === "Old Man Toug"));
  for (const id of ["wk-k-gylf-trade", "wk-k-eterne-grotto", "wk-k-grengarm-skai"]) {
    const { actors } = events.find(e => e.id === id);
    assert.equal(actors.includes("toug"), id !== "wk-k-gylf-trade");
    assert.equal(actors.includes("old-toug"), id === "wk-k-gylf-trade");
  }
});

test("Able and Escan return to Kingsdoom after the descent on both sheets", () => {
  const wEscan = route("wizard-knight-worlds", "Lord Escan");
  const wEscanIdx = wEscan.stops.indexOf("Niflheim Ice Throne");
  assert.ok(wEscanIdx >= 0);
  assert.equal(wEscan.stops.at(-1), "Thortower Upper Hall");
  const wAble = route("wizard-knight-worlds", "Sir Able of the High Heart");
  const wAbleIdx = wAble.stops.indexOf("Niflheim Ice Throne");
  assert.ok(wAbleIdx >= 0);
  assert.ok(wAble.stops.indexOf("Thortower Upper Hall", wAbleIdx) > wAbleIdx);
  const lRoute = route("wizard-knight-mythgarthr", "Sir Able of the High Heart");
  const lIdx = lRoute.stops.indexOf("Thortower");
  assert.ok(lIdx >= 0);
  assert.equal(lRoute.stops[lIdx + 1], "Kingsdoom");
  assert.ok(lRoute.stops.indexOf("Mountain of Fire") > lIdx + 1);
  assert.match(breakBefore(sheet("wizard-knight-mythgarthr"), lRoute, lIdx + 1), /lower worlds/);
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
  assert.ok(!r.stops.includes("Valentin’s Cave"));
  assert.match(breakBefore(sheet("pirate-freedom"), r, 2), /intervening itinerary/);
});
