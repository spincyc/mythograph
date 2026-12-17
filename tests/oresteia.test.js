const { test } = require("node:test");
const assert = require("node:assert/strict");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [board, kin, land] = require("./companion")("oresteia", "oresteia", "oresteia-kin", "oresteia-land");
const marks = board.geography.spec.filter(m => m.id);
const byId = Object.fromEntries(marks.map(m => [m.id, m]));
const linksFrom = id => marks.filter(m => m.from === id).map(m => m.to);
const [agn, lib, eum] = land.books;

test("Agamemnon · the roof alone receives the light before the elders change their minds", () => {
  const [relay] = agn.routes;
  assert.deepEqual(relay.stops, ["Ida", "Lemnos", "Athos", "Macistus", "Messapion",
    "Cithaeron", "Aegiplanctus", "Arachnaeus", "Palace roof"]);
  assert.equal(land.passages.filter(p => p.mode === "air").length, 8);
  assert.match(byId.cithaeron.note, /crosses the Asopus plain/);
  const series = relay.visits.map(v => byId[v.id.split("/")[1]]);
  assert.ok(series.slice(0, -1).every(m => m.shape === "ring"));
  assert.equal(series.at(-1).shape, "circle");
  assert.deepEqual(linksFrom("watchman"), ["roof"]);
  assert.deepEqual(["thanks", "doubt", "herald"].flatMap(linksFrom), ["doubt", "herald", "king"]);
  assert.equal(relay.visits.at(-1).links[0].hash, "#oresteia?item=doubt");
});

test("The Libation Bearers · the chorus changes the order and delivery remains offstage", () => {
  const guests = lib.routes.find(r => r.name === "Orestes and Pylades");
  assert.equal(guests.visits.at(-1).links[0].hash, "#oresteia?item=alone");
  assert.match(byId.retinue.note, /spearmen/);
  assert.match(byId.retinue.locator, /769/);
  assert.deepEqual(linksFrom("retinue"), ["alone"]);
  assert.match(byId.alone.name, /chorus/);
  assert.match(byId.alone.locator, /770–779/);
  assert.deepEqual(linksFrom("alone"), []);
  assert.match(byId.arrival.note, /never repeats/);
  assert.deepEqual(byId["ward-death"].books, [agn.title, lib.title]);
  assert.ok(land.passages.find(p => p.from === guests.stops[0] && p.to === guests.stops[1]).break);
});

test("The Eumenides · the maternal line survives Apollo’s plea and acquittal leaves a second task", () => {
  const marriage = kin.geography.unions.find(u => u.kind === "marriage");
  assert.deepEqual(marriage.partners, ["king", "mother"]);
  assert.deepEqual(marriage.children, ["iphigenia", "orestes", "electra"]);
  assert.equal(marriage.certainty, "canonical");
  assert.deepEqual(linksFrom("admission"), ["blood", "apollo"]);
  assert.deepEqual(linksFrom("tie"), ["pledge", "blight"]);
  assert.deepEqual(linksFrom("blight"), ["home"]);
  assert.match(byId.tie.note, /casts are equal/);
  assert.ok(land.passages.find(p => p.from === "Delphi" && p.to === "Athena’s image").break);
  assert.deepEqual(eum.routes.at(-1).stops, ["Hill of Ares", "Home below ground"]);
  assert.ok(!eum.routes.flatMap(r => r.stops).includes("Palace at Argos"));
});

test("Oresteia · each address resolves within its play and each view fits the reader", () => {
  const check = (claim, sources) => {
    assert.ok(claim.locator && claim.note && claim.refs.length);
    for (const ref of claim.refs) assert.match(sources[ref], /^https:\/\//);
  };
  for (const view of [board, kin, land]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view), view.id);
    const g = view.geography;
    for (const claim of g.spec?.filter(m => m.id) || [...(g.nodes || []), ...(g.vignettes || [])]) check(claim, g.sources);
  }
  for (const book of land.books) for (const route of book.routes) for (const visit of route.visits) {
    check(visit, book.sources);
    for (const link of visit.links) {
      const [, target] = link.hash.match(/^#oresteia\?item=(.+)$/);
      assert.ok(byId[target].books.includes(book.title), link.hash);
    }
  }
});
