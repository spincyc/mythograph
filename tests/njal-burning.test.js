const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { volumePlates } = require("../tools/volume-plates");
const journeys = require("../atlas/journeys");

const { worlds } = compile({ spec: require.resolve("../data/njal-burning/map.json") });
const [sheet] = worlds;
const [saga] = sheet.books;
const trip = name => saga.routes.find(route => route.name === name);
const at = place => journeys.position(sheet, place);

test("Burnt Njal keeps the silver figure beside the six journeys on the night of the burning", () => {
  const work = require("../data/works/legends.json").find(w => w.id === "burnt-njal");
  assert.equal(work.book, saga.title);
  const aid = volumePlates(worlds)({ ...work, subject: "legends" });
  assert.ok(aid.feud.quarrels.length);
  assert.equal(aid.paths.length, 6);
  assert.deepEqual(trip("Njal and Bergthora").stops, ["The table", "The door", "The bed"]);
  assert.match(trip("Njal and Bergthora").visits.at(-1).note, /Kari and Helga/);
  assert.deepEqual(trip("Helgi").stops, ["The table", "The yard"]);
  const captions = Object.keys(sheet.places.titles).filter(name => /^\d+ · /.test(name));
  assert.deepEqual(captions.map(name => parseInt(name, 10)).sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test("the first fire goes out before Kol has the vetches lit above the household", () => {
  const fire = trip("The fire");
  assert.deepEqual(fire.stops, ["The door", "The vetch-stack", "The loft", "The whole hall"]);
  assert.match(journeys.breakBefore(sheet, fire, 1), /women put the fire out/);
  assert.ok(at("The vetch-stack")[1] < at("The loft")[1]);
  assert.ok(at("The loft")[1] < at("The bed")[1]);
});

test("Kari gets out over the gable while Skarphedinn comes back to Grim", () => {
  const kari = trip("Kari"), brother = trip("Skarphedinn");
  assert.deepEqual(kari.stops, ["The table", "The door", "The fallen beam", "The stream", "Kari’s Hollow"]);
  assert.deepEqual(brother.stops.slice(2), ["The fallen beam", "The middle of the hall", "The right gable"]);
  const escape = journeys.legs(sheet, kari)[2];
  const [wall] = at("The right gable");
  assert.ok(escape.some(([x, y]) => x > wall && y < at("The whole hall")[1]));
  assert.ok(journeys.legs(sheet, brother).flat().every(([x]) => x <= wall));
  assert.ok(wall < at("The stream")[0] && at("The stream")[0] < at("Kari’s Hollow")[0]);
});

test("Flosi rides west, leaves the inset at Threecorner and returns to the ridge after the burning", () => {
  const band = trip("Flosi");
  assert.deepEqual(band.stops, ["Swinefell", "Kirkby", "Threecorner", "The dell", "The door", "Threecorner"]);
  assert.ok(at("Swinefell")[0] > at("Kirkby")[0] && at("Kirkby")[0] > at("Threecorner")[0]);
  assert.deepEqual(band.stops.map((_, i) => !!journeys.breakBefore(sheet, band, i)),
    [false, false, false, true, false, true]);
  assert.match(band.visits.at(-1).note, /three days/);
});
