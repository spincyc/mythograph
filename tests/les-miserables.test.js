const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const { legs, breakBefore } = require("../atlas/journeys");

const [paris] = compile({ spec: path.join(__dirname, "../data/les-miserables/map.json") }).worlds;
const { settlements, estimates } = paris.places;
const route = name => paris.books.flatMap(b => b.routes).find(r => r.name === name);

test("Valjean carries Marius north, turns left into the Grand Sewer and emerges west of Javert’s last bridge", () => {
  const sewer = route("The sewer");
  assert.deepEqual(sewer.stops, ["Corinthe", "The Grand Sewer", "The outlet"]);
  const [north, west] = legs(paris, sewer);
  assert.ok(north.every(([, y], i) => !i || y < north[i - 1][1]));
  assert.deepEqual(north.at(-1), west[0]);
  assert.ok(west[1][0] < west[0][0]);
  assert.ok(west.at(-1)[0] < settlements["Pont Notre-Dame"][0]);
  assert.match(sewer.visits[1].note, /eight feet wide and seven high/);
  assert.match(sewer.visits[2].note, /Thénardier opens it/);
  const javert = route("After the sewer");
  assert.deepEqual(javert.stops, ["The outlet", "6 Rue des Filles-du-Calvaire", "7 Rue de l’Homme Armé", "Pont Notre-Dame"]);
  assert.equal(legs(paris, javert).length, 3);
});

test("The toll is for two people and the convent and hovel are guesses", () => {
  const flight = route("The flight with Cosette");
  assert.deepEqual(flight.stops, ["The Gorbeau house", "14 Rue de Pontoise", "Pont d’Austerlitz", "Petit-Picpus"]);
  assert.equal(legs(paris, flight).length, 3);
  assert.equal(flight.visits[1].locator, "II.5.1");
  assert.equal(flight.visits[2].label, "Two sous for both");
  assert.match(flight.visits[3].note, /eighteen feet/);
  assert.ok(estimates["The Gorbeau house"][1] > settlements["Pont d’Austerlitz"][1]);
  assert.ok(estimates["Petit-Picpus"][1] < settlements["Pont d’Austerlitz"][1]);
  assert.deepEqual(route("Valjean’s homes").stops, ["The Gorbeau house", "Petit-Picpus", "Rue Plumet", "7 Rue de l’Homme Armé"]);
  const walk = route("Marius and his father’s debt");
  assert.deepEqual(walk.stops.slice(2, 4), ["Luxembourg garden", "Rue de l’Ouest"]);
});

test("Cosette brings the water back to Montfermeil before the change to the Paris plan", () => {
  assert.deepEqual(paris.books.map(b => b.title), ["Fantine", "Cosette", "Marius", "Saint-Denis", "Jean Valjean"]);
  const water = route("Cosette and the bucket");
  assert.deepEqual(water.stops, ["Montfermeil", "The spring", "Montfermeil", "The Gorbeau house"]);
  assert.ok(breakBefore(paris, water, 3));
  assert.equal(legs(paris, water).length, 2);
});
