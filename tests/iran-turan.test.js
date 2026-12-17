const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { library } = require("../tools/data");
const { board } = require("../engine/board");
const Board = require("../atlas/render/diagram-15-board");
const Diagram = require("../atlas/render/diagram");

const { worlds: [world] } = library({ spec: path.join(__dirname, "../data/iran-turan/map.json"), vectorOnly: true });
const { geography: g } = world;
const { marks, byId } = Board.layout(g.spec, Board.about(g, world));
const links = marks.filter(m => m.kind === "link");
const cards = marks.filter(m => m.kind === "card");
const mark = id => byId.get(id);

test("Iraj’s daughter, two Pashangs and two Rostams keep their separate lines", () => {
  assert.equal(world.companion, "shahnameh");
  assert.deepEqual(cards.filter(m => m.title === "Pashang").map(m => m.text), ["Fereydun’s nephew", "king of Turan"]);
  assert.deepEqual(cards.filter(m => m.title === "Rostam").map(m => m.text), ["Zal’s son", "son of Hormozd"]);
  assert.equal(mark("iran-pashang-and-daughter").to, "daughter");
  assert.equal(mark("born-manuchehr").to, "manuchehr");
  assert.equal(mark("born-turan-pashang").from, "zadsham");
  assert.equal(mark("born-rostam-hormozd").from, "hormozd");
  assert.deepEqual(links.filter(m => m.ends.includes(mark("rostam-hormozd"))).map(l => l.from).sort(), ["hormozd", "yazdegerd"]);
  for (const pair of [["iran-pashang", "turan-pashang"], ["rostam", "rostam-hormozd"]])
    assert.ok(!links.some(l => pair.every(id => l.ends.includes(mark(id)))));
  assert.equal(mark("kay-khosrow").text, "vanished");
  assert.equal(mark("crown").from, "kay-khosrow");
  assert.equal(mark("crown").to, "lohrasp");
  assert.equal(mark("crown").line, "double");
  assert.match(mark("born-kay-khosrow").note, /Farangis and Giv follow/);
});

test("Rostam’s marriage and the wound span the two banks, the later feud turns inward", () => {
  const long = links.filter(m => !m.onFocus).sort((a, b) => b.long - a.long);
  assert.deepEqual(long.slice(0, 2).map(m => [m.id, m.tint]), [
    ["rostam-and-tahmineh", "gold"], ["rostam-kills-sohrab", "red"],
  ]);
  for (const [m, y] of [[long[0], 455], [long[1], 540], [mark("bizhan-and-manizheh"), 640]])
    assert.ok(m.pts.every(p => p[1] === y), m.id);
  const deaths = links.filter(l => l.tint === "red");
  // Salm and Tur act together, as do Ruhham and Bizhan. Jarira takes her own life.
  assert.equal(deaths.length, 24);
  assert.deepEqual(deaths.filter(l => l.to === "iraj").map(l => l.from).sort(), ["salm", "tur"]);
  assert.deepEqual(deaths.filter(l => l.to === "forud").map(l => l.from).sort(), ["bizhan", "ruhham"]);
  assert.equal(mark("jarira-dies").from, "jarira");
  for (const l of deaths) {
    assert.equal(l.arrow, "end", l.id);
    assert.match(l.locator, /v(?:v)?\. \d+/, l.id);
    if (l.pts.some(p => p[1] > 665)) {
      assert.ok(l.pts.every(([x]) => x < 740) || l.pts.every(([x]) => x > 800), l.id);
    }
  }
  assert.deepEqual(deaths.filter(l => l.from === "kay-khosrow").map(l => l.to).sort(), ["afrasiyab", "garsivaz", "shideh"]);
  assert.equal(mark("zavareh-kills-nushazar").to, "nushazar");
  assert.equal(mark("faramarz-kills-mehrnush").to, "mehrnush");
  for (const m of [...cards, ...links]) {
    assert.ok(m.note && m.locator && m.refs.length, m.id);
    assert.ok(m.note.split(/\s+/).length < 45, m.id);
    assert.ok(m.refs.every(i => g.sources[i]?.startsWith("https://")), m.id);
  }
});

test("the three refusals and Atkinson’s variant appear only with their own selection", () => {
  function scene(focusId) {
    const dynamicView = { focusId };
    return Diagram.buildScene(world.styles.parchment, g, Diagram.prepare(g, dynamicView), world, { dynamicView });
  }
  const off = scene(null), questions = scene("sohrab"), variant = scene("tahmineh");
  const overlays = scene => scene.hits.filter(h => mark(h.id).onFocus).map(h => h.id);
  assert.deepEqual(overlays(off), []);
  assert.deepEqual(overlays(questions), ["order", "silence", "denial"]);
  assert.deepEqual(overlays(variant), ["report"]);
  assert.deepEqual(overlays(scene("report")), ["report"]);
  assert.deepEqual(overlays(scene("rostam")), []);
  for (const id of ["sohrab", "tahmineh"]) {
    const trigger = off.hits.find(h => h.id === id);
    assert.equal(trigger.meta.clickPatch.focusId, id);
    const selected = id === "sohrab" ? questions : variant;
    const related = selected.hits.find(h => h.id === id).relatedIds;
    for (const link of overlays(selected)) {
      assert.ok(!trigger.relatedIds.includes(link));
      assert.ok(related.includes(link));
    }
  }
  const caption = scene => scene.cmds.some(c => c.op === "text" && (c.text ?? c.str ?? c.t) === "reports a daughter");
  assert.ok(!caption(off) && !caption(questions) && caption(variant));
  assert.equal(mark("report").from, "tahmineh");
  assert.equal(mark("report").to, "rostam");
  assert.ok(mark("report").refs.some(i => g.sources[i].includes("gutenberg.org")));
  assert.equal(cards.filter(m => m.title === "Sohrab").length, 1);
  const invalid = g.spec.map(m => m.id === "report" ? { ...m, onFocus: "sohrab" } : m);
  assert.throws(() => board(invalid, "spec", g.sources.length), /onFocus must name an endpoint/);
});
