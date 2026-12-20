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
  for (const id of ["wk-glennidam", "wk-well-eterne", "wk-grengarm"]) {
    const { actors } = events.find(e => e.id === id);
    assert.equal(actors.includes("toug"), id !== "wk-glennidam");
    assert.equal(actors.includes("old-toug"), id === "wk-glennidam");
  }
});

test("Able and Escan return to Kingsdoom after the descent on both sheets", () => {
  for (const [id, start, city] of [
    ["wizard-knight-worlds", "Threshold of the Most Low God", "Kingsdoom & Thortower"],
    ["wizard-knight-mythgarthr", "Thortower", "Kingsdoom"],
  ]) {
    for (const name of ["Sir Able of the High Heart", "Lord Escan", "Descent into Aelfrice"]) {
      const r = route(id, name);
      const i = r.stops.indexOf(start);
      assert.ok(i >= 0);
      assert.equal(r.stops[i + 1], city);
      if (name !== "Descent into Aelfrice") assert.ok(r.stops.indexOf("Mountain of Fire (Burning Mountain)") > i + 1);
      if (start === "Thortower") assert.match(breakBefore(sheet(id), r, i + 1), /lower worlds/);
    }
  }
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
