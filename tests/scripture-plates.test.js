const test = require("node:test");
const assert = require("node:assert/strict");
const { shelve } = require("../atlas/reader/volume-figure");
const { collection } = require("../tools/bible");
const { scripturePlates } = require("../tools/scripture-plates");

const plates = scripturePlates();
// Records too few for a figure remain in the notes, so check both.
const views = Object.fromEntries(Object.entries(plates).map(([code, aid]) => {
  const { data, notes } = shelve(aid);
  return [code, { ...data, ...notes }];
}));

function edge(code, cv, a, b, kind) {
  const { genealogy = [], network = [] } = views[code];
  const row = [...genealogy, ...network].find(r =>
    r.detail.includes(code + " " + cv + " ·") && r.a.startsWith(a) && r.b.startsWith(b) && r.kind === kind);
  assert.ok(row, [code, cv, a, b, kind].join(" "));
  return row;
}

test("shared spellings cannot splice unrelated priestly, royal or household lines", () => {
  const distinct = (...names) => assert.equal(new Set(names).size, names.length, names.join(", "));
  distinct(edge("NEH", "8:17", "Nun", "Josue", "parent").b,
    edge("NEH", "12:10", "Josue", "Joacim", "parent").a,
    edge("NEH", "12:24", "Cedmihel", "Josue", "parent").b);
  distinct(edge("NEH", "12:11", "Joiada", "Jonathan", "parent").b,
    edge("NEH", "12:34", "Jonathan", "Zacharias", "parent").a);
  distinct(edge("2SA", "4:4", "Jonathan", "Miphiboseth", "parent").a,
    edge("2SA", "15:36", "Abiathar", "Jonathan", "parent").b,
    edge("2SA", "21:21", "Jonathan", "David", "kin").a);
  const ancestor = edge("BAR", "1:1", "Sedei", "Sedecias", "parent").b;
  assert.equal(ancestor, edge("BAR", "1:1", "Sedecias", "Maasias", "parent").a);
  distinct(ancestor, edge("BAR", "1:8", "Josias", "Sedecias", "parent").b);
  distinct(edge("BAR", "1:1", "Helcias", "Sedei", "parent").a,
    edge("BAR", "1:7", "Salom", "Helcias", "parent").b);
  distinct(edge("2CH", "21:17", "Joram", "Joachaz", "parent").b,
    edge("2CH", "36:1", "Josias", "Joachaz", "parent").b);
  distinct(edge("1MA", "2:1", "John", "Mathathias", "parent").a,
    edge("1MA", "9:38", "John", "Jonathan and Simon", "kin").a,
    edge("1MA", "16:24", "Simon", "John", "parent").b);
  distinct(edge("LUK", "2:7", "Mary", "Jesus", "parent").a,
    edge("LUK", "10:39", "Mary", "Martha", "kin").a);
});

test("older-to-younger descent keeps shortened lists, disputed attributions and role language visible", () => {
  assert.match(edge("2CH", "22:7", "Namsi", "Jehu", "descent").detail, /2KI 9:2/);
  edge("2KI", "9:2", "Namsi", "Jehu", "descent");
  edge("EZR", "5:1", "Addo", "Zacharias", "descent");
  edge("ZEC", "1:1", "Addo", "Barachias", "parent");
  edge("RUT", "4:21", "Salmon", "Booz", "descent");
  assert.match(edge("MAT", "1:8", "Joram", "Ozias", "descent").detail, /Ochozias, Joas and Amasias/);
  assert.match(edge("MAT", "1:11", "Josias", "Jechonias", "descent").detail, /Joakim/);
  edge("LUK", "3:23", "Heli", "Joseph", "descent");
  edge("LUK", "3:23", "Joseph", "Jesus", "kin");
  for (const code of ["MAT", "LUK", "JOH"])
    assert.ok(![...views[code].genealogy || [], ...views[code].network || []].some(r => r.a.startsWith("Joseph") && r.b.startsWith("Jesus") && r.kind === "parent"));
  edge("1MA", "10:1", "Alexander", "Antiochus", "claim");
  edge("LUK", "1:5", "Zachary", "Elizabeth", "union");
  edge("GEN", "21:3", "Abraham and Sara", "Isaac", "parent");
  edge("2TI", "1:5", "Lois", "Timothy", "descent");
  edge("EXO", "28:12", "Aaron", "the children", "bond");
  edge("REV", "12:5", "The woman", "A son", "bond");
  edge("ISA", "66:8", "Sion", "Her children", "bond");
});

test("only consecutive passage stops supply legs, including gaps, plans and changes of viewpoint", () => {
  const { books, entities } = collection();
  for (const { code, journeys, stations } of books) {
    const { atlas = [], routes = [] } = views[code];
    const byLabel = new Map(atlas.map(r => [r.label, r]));
    let next = 0;
    for (const [j, [traveler, note, stops]] of journeys.entries()) {
      for (let k = 1; k < stops.length; k++) {
        const leg = routes[next++];
        assert.equal(leg.meta, traveler);
        assert.equal(leg.detail, code + " " + stops[k - 1][0] + " → " + stops[k][0] + " · " + note);
        for (const [label, i] of [[leg.a, k - 1], [leg.b, k]]) {
          const point = byLabel.get(label), entity = entities[stations[j][i]];
          assert.ok(point.label.startsWith(stops[i][1]));
          assert.deepEqual([point.lon, point.lat], entity?.at || [undefined, undefined]);
          assert.deepEqual(point.refs, entity ? [1, 2] : [1]);
        }
      }
    }
    assert.equal(routes.length, next, code);
  }
  const jordan = views["2KI"].atlas.filter(r => r.label.startsWith("Jordan"));
  assert.deepEqual(jordan.map(r => r.meta), ["Unplaced", "Proposed site"]);
  assert.match(views.ACT.atlas.find(r => r.label === "Lystra in Lycia").detail, /Myra/);
  assert.match(views.ROM.atlas.find(r => r.label === "Spain").detail, /intended journey/);
  assert.match(views.EZE.atlas.find(r => r.label === "Chaldea").detail, /in vision/);
});
