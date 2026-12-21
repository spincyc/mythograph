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
  const wRoute = route("wizard-knight-worlds", "Able & Lord Escan — Down to Niflheim");
  const wIdx = wRoute.stops.indexOf("Niflheim Ice Throne");
  assert.ok(wIdx >= 0);
  assert.equal(wRoute.stops.at(-1), "Thortower Upper Hall");
  const lRoute = route("wizard-knight-mythgarthr", "Able — Redhall, Thortower & the River Battle");
  const lIdx = lRoute.stops.indexOf("Thortower");
  assert.ok(lIdx >= 0);
  assert.equal(lRoute.stops[lIdx + 1], "Kingsdoom");
  assert.ok(lRoute.stops.indexOf("Mountain of Fire") > lIdx + 1);
  assert.match(breakBefore(sheet("wizard-knight-mythgarthr"), lRoute, lIdx + 1), /lower worlds/);
});

test("Jahlee's final crossing ends on Lizard before the family continues the manuscript", () => {
  for (const name of ["Jahlee", "Silkhorn"]) {
    const { stops } = route("solar-blue-green", name);
    assert.deepEqual(stops.slice(2, 5), ["New Viron", "Mucor’s Rock", "Lizard"]);
  }
  assert.equal(route("solar-blue-green", "Jahlee").stops.at(-1), "Lizard");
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
