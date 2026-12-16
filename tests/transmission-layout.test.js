const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const diagram = require("../atlas/render/diagram");
const { normalizeSpec } = require("../atlas/render/diagram-11-testimony");
const { AtlasScene } = require("../atlas/render/diagram-00-scene");
const { hitSummary } = require("../atlas/reader/a11y");
const { compile } = require("../tools/data");

const counts = {
  "dracula-testimony": 12,
  "name-of-the-rose-testimony": 8,
  "outer-dark-testimony": 5,
  "sorcerers-house-testimony": 5,
  "vineland-testimony": 5,
};
const { worlds } = compile({ ids: Object.keys(counts) });
const contains = (outer, inner) => outer.x <= inner.x && outer.y <= inner.y &&
  outer.x + outer.w >= inner.x + inner.w && outer.y + outer.h >= inner.y + inner.h;

function bounds(hit) {
  if (hit.shape !== "circle") return hit;
  return { x: hit.cx - hit.r, y: hit.cy - hit.r, w: hit.r * 2, h: hit.r * 2 };
}

function checkLayout(world, scene) {
  const spec = world.geography.spec;
  const cards = scene.hits.filter(h => ["carrier", "witness"].includes(h.meta.kind));
  for (const kind of ["carrier", "witness"]) {
    const expected = kind === "witness" ? normalizeSpec(spec).witnesses : spec.carriers;
    assert.deepEqual(cards.filter(h => h.meta.kind === kind).map(h => h.id), expected.map(r => r.id));
  }
  const rects = scene.cmds.filter(c => c.op === "rect");
  const panels = rects.filter(c => c.layer === "bg" && c.stroke && c.stroke !== "none");
  assert.equal(panels.length, 3);
  for (const [i, h] of scene.hits.entries()) {
    const a = bounds(h);
    assert.equal(panels.filter(p => contains(p, a)).length, 1, h.id);
    for (const other of scene.hits.slice(i + 1)) {
      const b = bounds(other);
      assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y,
        world.id + " collision " + h.id + " / " + other.id);
    }
  }
  for (const h of cards) {
    assert.ok(contains(panels[0], h), h.id);
    assert.ok(rects.some(r => r.layer === "nodes" && contains(r, h) && contains(h, r)), h.id);
    const labels = scene.cmds.filter(c => c.op === "text" && contains(h, { x: c.x, y: c.y, w: 0, h: 0 }));
    const title = labels.filter(c => c.layer === "labels").map(c => c.text).join(" ");
    if (h.meta.kind === "carrier") {
      const cr = spec.carriers.find(c => c.id === h.id);
      assert.equal(title, cr.label);
      assert.ok(labels.some(c => c.text === cr.medium));
    } else {
      assert.equal(title, h.title);
      assert.ok(labels.some(c => c.text === h.subtitle));
    }
    for (const t of labels) {
      const w = AtlasScene.estWidth(t.text, t.size, t) * 1.13;
      const x = t.anchor === "middle" ? t.x - w / 2 : t.x;
      assert.ok(contains(h, { x, y: t.y - t.size, w, h: t.size * 1.3 }), h.id + " / " + t.text);
      assert.doesNotMatch(t.text, /…/);
    }
  }
}

test("all five sheets keep every carrier, witness, label and hit in separate panel space", () => {
  assert.equal(worlds.length, 5);
  for (const w of worlds) {
    const g = w.geography;
    assert.equal(g.spec.carriers.length, counts[w.id]);
    for (const view of [null, ...g.dynamic.presets]) {
      const geom = diagram.prepare(g, view);
      checkLayout(w, diagram.buildScene(w.styles.parchment, g, geom, w));
    }
  }
});

test("a missing carrier, a shifted hit or a clipped word cannot pass as a layout fix", () => {
  const w = worlds.find(w => w.id === "dracula-testimony");
  const scene = diagram.buildScene(w.styles.ink, w.geography, null, w);
  const first = scene.hits.find(h => h.meta.kind === "carrier");
  assert.throws(() => checkLayout(w, { ...scene, hits: scene.hits.filter(h => h !== first) }));
  assert.throws(() => checkLayout(w, { ...scene, hits: scene.hits.map(h => h === first ? { ...h, x: h.x + 1 } : h) }));
  const title = w.geography.spec.carriers[0].label;
  assert.throws(() => checkLayout(w, { ...scene, cmds: scene.cmds.map(c => c.text === title ? { ...c, text: "…" } : c) }));
});

test("the plate index and Canvas select the same witness and trace, including Adso", () => {
  const canvas = { finalize() { return this; } };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/hit"), "utf8"), { _AtlasCanvasInternals: canvas });
  const elements = {};
  const $ = id => elements[id] ||= { style: {}, contains: () => true, focus() {}, addEventListener() {} };
  let trace;
  const mr = {
    $, style: "parchment", esc: String, clamp: Math.max, viewW: 1400, viewH: 960, scale: 1, x: 0, y: 0,
    drawerInsetLeft: () => 0, fit() {}, clampBoxToWorldAndPanel: b => b,
    handleDynamicHit(hit) { trace = hit.item.meta.clickPatch; },
  };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/journeys-ui"), "utf8"),
    { _MR: mr, window: { innerWidth: 1400 } });
  mr.bindJourneyEvents();
  for (const w of worlds) {
    mr.data = w;
    const g = w.geography;
    const geom = diagram.prepare(g);
    mr.getCurrentGeom = () => geom;
    diagram.buildScene(w.styles.parchment, g, geom, w);
    for (const witness of normalizeSpec(g.spec).witnesses) {
      const card = geom.hitById.get(witness.id);
      const hit = canvas.hitTest(w, ...card.at, 1, { geom });
      assert.equal(hit.item.id, witness.id);
      trace = null;
      $("indexItems").onclick({ target: { closest: () => ({ dataset: { diagItem: witness.id } }) } });
      assert.equal(mr.selectedDiagHit.item, hit.item);
      assert.equal($("visitName").textContent, witness.name);
      assert.equal(trace.focusId, witness.id);
      if (witness.id === "w-adso") assert.match(hitSummary(g, hit), /Adso copies signs onto a tablet/);
      trace = null;
      mr.focusDiagramEntry({ diagItem: witness.id });
      assert.equal(trace, null, "restoring a link should keep its view");
    }
  }
});

function trace(worldId, focusId) {
  const w = worlds.find(w => w.id === worldId);
  const scene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView: { focusId } });
  const hit = scene.hits.find(h => h.id === focusId);
  const text = scene.cmds.filter(c => c.op === "text").map(c => c.text);
  const start = text.indexOf("PROVENANCE TRACE");
  const end = text.indexOf("#", start);
  assert.ok(start >= 0 && end > start);
  return { inspector: text.slice(start + 1, end).join(" "), card: [hit.subtitle, ...hit.badges].join(" ") };
}

test("hearing the wax cylinders does not give the typescript a listener", () => {
  assert.match(trace("dracula-testimony", "phonograph").inspector, /Heard by Mina Harker/);
  const copy = trace("dracula-testimony", "typescript").inspector;
  assert.match(copy, /Copied from Dr. Seward's Phonograph Cylinders/);
  assert.match(copy, /Copy made by Mina Harker/);
  assert.doesNotMatch(copy, /Heard by Mina Harker/);
});

test("the Whitby report includes both sources and credits its correspondent once", () => {
  for (const text of Object.values(trace("dracula-testimony", "demeter-digest"))) {
    assert.match(text, /Includes Demeter Ship's Log/);
    assert.match(text, /Includes Bottled Addendum/);
    assert.equal(text.match(/Whitby correspondent/g)?.length, 1);
    assert.doesNotMatch(text, /Copied from|Copy made by|Derived Copy/);
  }
});

test("a disputed signature and inferred connections cannot establish copyists", () => {
  const letter = trace("sorcerers-house-testimony", "letter-44");
  assert.match(letter.inspector, /Signed George/);
  for (const text of Object.values(letter)) {
    assert.match(text, /Authorship disputed/);
    assert.doesNotMatch(text, /Millie Packet|Copied from|Copy made by|Derived Copy/);
  }
  for (const id of ["cr-mob-hearsay", "cr-clearing-echo"]) {
    for (const text of Object.values(trace("outer-dark-testimony", id))) {
      assert.match(text, /Inferred connection/);
      assert.doesNotMatch(text, /Copied from|Copy made by|Derived Copy/);
    }
  }
});
