const { test } = require("node:test");
const assert = require("node:assert/strict");
const [house, calendar, family, board] = require("./companion")(
  "terra-ignota", "terra-ignota", "terra-ignota-timeline", "terra-ignota-kin", "terra-ignota-witnesses",
);

test("Guildbreaker scans upstairs and Canner descends only after the call", () => {
  const [carlyle, martin, canner] = house.books[0].routes;
  assert.equal(carlyle.stops.at(-1), "Thisbe’s table");
  assert.equal(martin.stops.at(-1), "Delivery bin");
  assert.deepEqual(canner.stops, ["Delivery bin", "Thisbe’s table"]);
  assert.ok(house.places.settlements["Delivery bin"][1] < house.places.settlements["Thisbe’s table"][1]);
  const [cry] = canner.visits;
  assert.equal(cry.id, "canner/cry");
  assert.equal(cry.links[0].hash, "#terra-ignota-witnesses?item=cry");
  assert.match(cry.note, /earpiece and up the stairs/);
  const items = board.geography.spec.filter(m => m.note);
  for (const b of house.books) for (const r of b.routes) for (const v of r.visits) {
    assert.ok(v.locator && v.refs.length);
    for (const { hash } of v.links || []) {
      const target = items.find(m => hash === "#" + board.id + "?item=" + m.id);
      assert.deepEqual(target?.books, [b.title], hash);
    }
  }
});

test("the notch belongs to the box alone and the Chilean scene stays remote", () => {
  const marks = board.geography.spec;
  const touches = marks.filter(m => m.mark === "link" && [m.from,m.to].includes("tooth"));
  assert.deepEqual(touches.map(m => [m.from,m.to]), [["tooth","box"]]);
  const attacker = marks.find(m => m.id === "assailant");
  assert.equal(attacker.line, "dashed");
  assert.match(attacker.text, /No dental check/);
  assert.ok(attacker.refs.some(i => board.geography.sources[i].includes("strangehorizons")));
  assert.deepEqual(house.books[3].routes[0].stops, ["Romanova"]);
  assert.match(marks.find(m => m.id === "coat").note, /embrace the writer in Romanova/);
});

test("the recording yields to a visitor in April, months before the writing", () => {
  const g = calendar.geography;
  const event = id => g.events.find(e => e.id === id);
  for (const e of [...g.events, ...g.links]) {
    assert.equal(e.books.length, 1);
    assert.ok(e.locator && e.refs.length && e.refs.every(i => g.sources[i]));
  }
  assert.equal(event("screen").t, event("visitor").t);
  assert.deepEqual([event("screen").track, event("visitor").track], ["voice","body"]);
  assert.match(event("screen").note, /nineteen hours/);
  assert.match(event("visitor").note, /four hours and seventeen minutes measure turnout/);
  assert.ok(event("compose").t > event("visitor").t);
  assert.equal(event("writing").t - event("chile").t, 8);
  assert.equal(event("vial").t, event("echo").t);
  assert.equal(event("echo").certainty, "inferred");
  assert.ok(event("six").t < event("signature").t);
});

test("one prisoner has two names and a successor in office", () => {
  const { nodes, edges } = family.geography;
  const prisoner = nodes.find(n => n.id === "prospero");
  assert.equal(prisoner.name, "Ockham Saneer");
  assert.ok(prisoner.aliases.includes("Prospero Saneer"));
  assert.equal(edges.find(e => e.to === "prospero").kind, "parent");
  assert.equal(edges.find(e => e.from === "prospero" && e.to === "sniper").kind, "substitution");
  assert.deepEqual(edges.filter(e => e.to === "bridger").map(e => e.kind), ["bond","bond"]);
  assert.deepEqual(edges.filter(e => e.to === "children").map(e => e.kind), ["adoptive","adoptive"]);
});
