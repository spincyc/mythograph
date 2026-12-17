const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["piranesi", "piranesi-concordance", "piranesi-epistemic", "piranesi-timeline"];
const { worlds } = compile({ ids });

test("the torn pages return to the same hall and reveal an earlier interview", () => {
  const house = worlds.find(w => w.id === "piranesi");
  const { events } = worlds.find(w => w.id === "piranesi-timeline").geography;
  const route = house.books[0].routes.find(r => r.visits?.[0].id === "pages/departure");
  const [departure, nest, home] = route.visits;
  assert.deepEqual(route.stops, ["Second Northern Hall", "Eighty-Eighth Western Hall", "Second Northern Hall"]);
  assert.match(departure.note, /never sees the gulls/);
  assert.match(nest.note, /79 scraps.*35 nests/);
  const linked = (visit, id) => events.find(e => e.id === id &&
    visit.links.some(link => link.hash === `#piranesi-timeline?event=${e.id}`));
  assert.equal(linked(nest, "pir-part4-fragments").date, "Albatross · Part Four");
  assert.equal(linked(home, "pir-battersea-trap").date, "15 November 2012");
});

test("all four Piranesi sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
