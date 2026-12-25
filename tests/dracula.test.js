const { test } = require("node:test");
const assert = require("node:assert/strict");
const { facts, sheet, event, person, stops, printed } = require("./painted")("dracula", { title: "Dracula", count: 5, companion: null });

const item = (id) => facts.structures.items.find((i) => i.id === id);
const note = (id) => event(id).note;
const inOrder = (...ids) => ids.slice(1).forEach((id, i) => assert.ok(event(ids[i]).t < event(id).t, `${ids[i]} comes before ${id}`));

test("fifty boxes come over the sea, forty-nine are cleansed, and one goes home", () => {
  assert.match(note("ev-demeter-sails"), /Nine men .*Varna.* fifty boxes/);
  assert.match(note("ev-carfax-29"), /Twenty-nine of fifty/);
  const [carfax, piccadilly, mileEnd, bermondsey] = ["Carfax", "Piccadilly", "Mile End", "Bermondsey"].map((place) => Number(new RegExp(`${place} \\((\\d+)\\)`).exec(note("ev-sweep-49"))[1]));
  assert.deepEqual([carfax, piccadilly, mileEnd, bermondsey], [29, 8, 6, 6]);
  assert.equal(carfax + piccadilly + mileEnd + bermondsey + 1, 50);
  // Bloxam drove nine to Piccadilly, and one of them is gone when the men come.
  assert.match(item("box-piccadilly-9").title, /Bloxam.*5 \+ 4/);
  assert.match(item("box-mile-end-6").note, /Smollet/);
  assert.match(item("box-bermondsey-6").note, /Smollet/);
  assert.match(note("ev-galatz-bypass"), /Galatz/);
});

test("Jonathan asks the carriers and does not go with the boxes to the east and the south", () => {
  const walked = sheet("dracula").books.flatMap((b) => b.routes).filter((r) => /Jonathan/.test(r.name)).flatMap((r) => r.stops);
  assert.ok(!walked.includes("Mile End") && !walked.includes("Bermondsey"));
});

test("the year runs from the castle to the sea, to London, and back to the castle", () => {
  inOrder("ev-munich-depart", "ev-borgo-caleche", "ev-three-sisters", "ev-shovel-escape", "ev-demeter-sails", "ev-demeter-wreck", "ev-lucy-cliff",
    "ev-harker-wedding", "ev-lucy-dies", "ev-lucy-staked", "ev-carfax-29", "ev-fire-and-blood", "ev-sweep-49", "ev-czarina-escape", "ev-orient-varna", "ev-galatz-bypass", "ev-borgo-sunset", "ev-closing-note");
  assert.match(note("ev-borgo-sunset"), /Quincey dies/);
  assert.match(event("ev-demeter-sails").locator, /7/);
  for (const id of ["dracula-castle", "dracula-whitby", "dracula-dossier"]) assert.ok(printed(id).length >= 6, id);
});

test("every voice of the book is kept apart until Mina types them all", () => {
  assert.match(item("doc-seward-cylinders").note, /wax/i);
  assert.match(item("doc-mina-manifold").note, /three copies/);
  assert.match(item("doc-demeter-log").note, /captain/);
  assert.deepEqual(stops("dracula-dossier", "How the papers come through the fire").map((v) => v.place).slice(-3), ["The study fire", "The safe", "The typed papers"]);
});

test("one person has one record, whatever name the journals use", () => {
  assert.ok(person("mina-harker").aliases.some((a) => /Murray/.test(a)));
  assert.ok(person("arthur-holmwood").aliases.some((a) => /Lord Godalming/.test(a)));
});
