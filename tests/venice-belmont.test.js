const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { library } = require("../tools/data");
const diagram = require("../atlas/render/diagram");

const { worlds: [play] } = library({ ids: ["venice-belmont"], vectorOnly: true });
const g = play.geography;
const item = id => g.spec.find(m => m.id === id);
const draw = dynamicView => diagram.buildScene(play.styles.parchment, g, diagram.prepare(g, dynamicView), play, { dynamicView });

test("the three choices, the forfeited bond and the conditional gift have distinct outcomes", () => {
  for (const [id, locator, result] of [
    ["bond", "1.3.", /three months.*3,000 ducats.*pound of flesh/],
    ["morocco-gold", "2.7.", /skull/],
    ["arragon-silver", "2.9.", /fool/],
    ["lead-open", "3.2.", /Portia’s portrait/],
    ["court", "4.1.", /rejects six thousand.*one drop of blood/],
    ["gift", "5.1.", /when he dies/],
  ]) {
    assert.ok(item(id).locator.includes(locator), id);
    assert.match(item(id).note, result);
  }
  assert.match(item("wreck").note, /rumour/);
  assert.match(item("three").note, /three.*ships.*harbour/);
  assert.match(item("turquoise").note, /monkey.*Leah/);
  assert.ok(g.spec.filter(m => m.note).every(m => m.refs.every(ref => g.sources[ref])));
});

test("each act picks out its own band and its departing pledges, leaving Venice empty in Act 5", () => {
  const acts = ["Act 1", "Act 2", "Act 3", "Act 4", "Act 5"];
  assert.deepEqual(play.books.map(b => b.title), acts);
  for (const act of acts) {
    const labels = draw({ activeBooks: [act] }).cmds.filter(c => c.op === "text" && /^ACT [1-5]$/.test(c.text));
    assert.deepEqual(labels.filter(c => (c.opacity ?? 1) === 1).map(c => c.text), [act.toUpperCase()]);
  }
  for (const link of g.spec.filter(m => m.mark === "link" && typeof m.from === "string")) {
    assert.deepEqual(link.books, item(link.from).books);
  }
  assert.ok(g.spec.filter(m => m.note && m.books?.includes("Act 5")).every(m => m.at[0] >= 860));
});

test("the two rings go to court and return through Antonio", () => {
  const stops = ["portia-ring", "rings", "return"];
  assert.deepEqual(stops.map(id => item(id).books[0]), ["Act 3", "Act 4", "Act 5"]);
  assert.deepEqual(stops.map(id => item(id).at[0] < 520), [false, true, false]);
  assert.match(item("rings").note, /Bassanio.*doctor.*Gratiano.*clerk/);
  assert.match(item("return").note, /Portia gives Antonio.*Bassanio/);
  for (const [from, to] of [["portia-ring", "rings"], ["rings", "return"]]) {
    assert.ok(g.spec.some(m => m.from === from && m.to === to && m.arrow === "end" && m.line === "double"));
  }
});

test("the board fits each revealed path clear of the open note and the explorer", () => {
  const compositor = fs.readFileSync(require.resolve("../atlas/reader/compositor"), "utf8");
  const paths = {
    ducats: ["bond", "sail", "lead-open"],
    jessica: ["toss", "eighties", "garden"],
    rings: ["portia-ring", "return"],
    portia: ["caskets", "ferry", "court", "return"],
    shylock: ["bond", "turquoise", "court", "stripped"],
  };
  assert.equal(draw({ focusId: "court" }).meta.geometry.focusBox, undefined);
  for (const [focusId, stops] of Object.entries(paths)) {
    const scene = draw({ focusId });
    const trigger = scene.hits.find(h => h.id === focusId);
    assert.equal(trigger.meta.clickPatch.focusId, focusId);
    assert.deepEqual(trigger.relatedIds, stops, focusId);
    for (const [viewW, viewH] of [[1360, 846], [390, 765]]) {
      const mobile = viewW === 390;
      const callout = { offsetWidth: 290, offsetHeight: 325, style: {} };
      const ui = {
        callout, dock: { hidden: true }, dynamicBar: { offsetHeight: 42 },
        drawerToggle: { hidden: !mobile, offsetTop: 8, offsetHeight: 34 },
      };
      const reader = {
        viewW, viewH, world: [0, 0, 1400, 960], $: id => ui[id], clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
        dom: { main: {}, drawer: { classList: { contains: () => mobile } } },
      };
      vm.runInNewContext(compositor, { _MR: reader, window: { innerWidth: viewW }, requestAnimationFrame: () => 1 });
      reader.fit(scene.meta.geometry.focusBox, false, callout);
      const cardX = parseFloat(callout.style.left), cardY = parseFloat(callout.style.top);
      assert.ok(cardX >= reader.drawerInsetLeft() && cardX + callout.offsetWidth <= viewW);
      assert.ok(cardY >= 0 && cardY + callout.offsetHeight <= viewH);
      for (const id of [focusId, ...stops]) {
        const h = scene.hits.find(h => h.id === id);
        const x = reader.x + h.at[0] * reader.scale, y = reader.y + h.at[1] * reader.scale;
        assert.ok(x >= reader.drawerInsetLeft() && x <= viewW && y >= 0 && y <= viewH, id);
        assert.ok(x < cardX || y < cardY, id);
      }
    }
  }
});
