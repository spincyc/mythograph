const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const diagram = require("../atlas/render/diagram");

const { worlds: [sheet] } = compile({ spec: path.join(__dirname, "../data/handkerchief/map.json") });
const { geography: g } = sheet;
const items = Object.fromEntries(g.spec.filter(m => m.id).map(m => [m.id, m]));
const bands = g.spec.filter(m => m.mark === "band");
function holder({ box: [, y, , h] }) {
  return bands.find(({ box: [, top, , height] }) => y >= top && y + h <= top + height)?.label;
}

test("the cloth passes through Iago’s hands before Cassio’s, then comes back from Bianca", () => {
  const cards = g.spec.filter(m => m.mark === "card" && m.tint === "red").sort((a, b) => a.box[0] - b.box[0]);
  assert.deepEqual(cards.map(holder), ["Desdemona", "Emilia", "Iago", "Cassio", "Bianca", "Cassio"]);
  const transfers = g.spec.filter(m => m.mark === "link" && m.tint === "red");
  assert.deepEqual(new Set(transfers.map(m => [m.from, m.to])),
    new Set(cards.slice(1).map((m, i) => [cards[i].id, m.id])));
  assert.equal(items.beard.from, cards[2].id);
  assert.equal(items.beard.line, "dashed");
  assert.match(items.beard.locator, /3\.3\..*493–499/);
  assert.match(cards[3].note, /offstage/);
  assert.match(cards.at(-1).locator, /^4\.1\./);
  assert.match(items.unknown.note, /never tells us/);
});

test("Othello gives two accounts of the gift to his mother", () => {
  assert.deepEqual([items.charm.from, items.token.from], ["charmer", "father"]);
  assert.equal(items.charm.to, "mother");
  assert.equal(items.token.to, "mother");
  assert.match(items.charm.locator, /^3\.4\.65/);
  assert.match(items.token.locator, /^5\.2\.255/);
  assert.equal(items.antique.to, "father");
  assert.equal(items.antique.line, "dashed");
});

test("Othello misses the fall and later asks if the cloth he saw was his", () => {
  for (const m of g.spec.filter(m => m.mark === "card" || m.mark === "link")) {
    assert.ok(m.note && m.refs.length, m.id);
    assert.match(m.locator, /^\d\.\d\.\d+/, m.id);
  }
  assert.match(items["closed-eye"].note, /unnoticed/);
  const view = { focusId: "sight" };
  const scene = diagram.buildScene(sheet.styles.parchment, g, diagram.prepare(g, view), sheet, { dynamicView: view });
  const sight = scene.hits.find(h => h.id === view.focusId);
  assert.deepEqual(sight.relatedIds, ["watch", "return"]);
  assert.equal(scene.meta.readout.note, sight.note);
  assert.match(sight.note, /Bianca.*Desdemona.*asks Iago/);
  assert.match(sight.locator, /194–195/);
  assert.ok(sight.refs.some(i => g.sources[i].endsWith("/read/4/1/")));
});
