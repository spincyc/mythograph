const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../engine/spec");
const { renderThumbSVG } = require("../tools/build");

const ids = ["piranesi", "suttree", "moby-dick"].map(id => id + "-concordance");
const { worlds } = compile({ ids });
const world = id => worlds.find(w => w.id === id + "-concordance");

function draw(w, dynamicView) {
  const g = w.geography;
  return diagram.buildScene(w.styles.parchment, g, diagram.prepare(g, dynamicView), w, { dynamicView });
}

test("unmeasured concordances offer scenes without counts, token modes or density rankings", () => {
  for (const [id, count] of [["piranesi", 7], ["suttree", 8]]) {
    const w = world(id);
    const g = w.geography;
    const controls = diagram.describeControls(g);
    assert.deepEqual(controls.modes.map(m => m.id), ["all"]);
    assert.equal(controls.scrubber.stops.length, count);
    assert.equal(controls.scrubber.stops.length, g.spec.units.length);
    assert.equal(g.spec.cells.length, count * 7);
    assert.ok(g.spec.cells.every(cell => cell.unavailable));
    const forbidden = /\b(?:tokens?|hits?|density|densities|frequenc\w*|rates?|per1k|count)\b|‰|\/\s*1k/i;
    const labels = [...controls.presets, ...controls.lenses].map(p => [p.label, p.note].join(" "));
    assert.doesNotMatch(labels.join(" "), forbidden);
    assert.doesNotMatch(renderThumbSVG(w), /NaN|undefined/);

    for (const view of [null, ...controls.presets, ...controls.lenses.map(l => ({ lens: l.id })),
      { mode: "density-sort" }, { step: 3 }]) {
      const { hits, cmds, meta } = draw(w, view);
      const scenes = hits.filter(h => h.meta.kind === "scene");
      assert.deepEqual(scenes.map(h => h.id), g.spec.units.map(u => u.id));
      assert.equal(meta.geometry.kind, "scene-index");
      assert.doesNotMatch(JSON.stringify([cmds.map(c => c.text), hits, meta.readout]), forbidden);
      for (const hit of hits) {
        assert.ok(hit.note && hit.subtitle && hit.badges.length, hit.id);
        assert.ok(cmds.some(c => c.op === "rect" && c.x === hit.x && c.y === hit.y && c.w === hit.w && c.h === hit.h), hit.id);
        assert.ok(cmds.some(c => c.op === "text" && c.text === hit.title && c.x > hit.x && c.x < hit.x + hit.w &&
          c.y > hit.y && c.y < hit.y + hit.h), hit.id);
        assert.ok(!hits.some(h => h !== hit && h.x < hit.x + hit.w && hit.x < h.x + h.w &&
          h.y < hit.y + hit.h && hit.y < h.y + h.h), hit.id);
      }
    }
  }
});

test("Piranesi separates the damaged journal from publication order and links three distinct events", () => {
  const w = world("piranesi");
  const { events } = require("../data/piranesi-timeline/geography.json");
  const { scrubber } = diagram.describeControls(w.geography);
  assert.deepEqual(scrubber.stops.map(s => s.id), Array.from({ length: 7 }, (_, i) => "part-" + (i + 1)));
  for (const { value, id } of scrubber.stops) {
    const { hits, meta, cmds } = draw(w, { step: value });
    assert.equal(meta.readout.title, hits.find(h => h.id === id).title);
    assert.equal(hits.find(h => h.id === "j2-excised").meta.kind, "inset");
    const steps = hits.filter(h => h.meta.kind === "event");
    assert.deepEqual(steps.map(h => h.meta.eventId), ["pir-part4-fragments", "pir-part5-truth", "pir-battersea-trap"]);
    for (const h of steps) assert.ok(events.some(e => e.id === h.meta.eventId));
    const text = cmds.map(c => c.text).filter(Boolean).join(" ");
    assert.match(text, /79 scraps/);
    assert.match(text, /15 November 2012/);
  }
  const legacy = draw(w, { focusId: "cell:journal:part-4" });
  assert.match(legacy.meta.readout.title, /Part 4/);
});

test("Suttree preserves the page range and evidence of an individual scene", () => {
  const { hits } = draw(world("suttree"), { lens: "river" });
  const opening = hits.find(h => h.id === "u-opening");
  assert.match(opening.subtitle, /pp\. 7–29/);
  assert.match(opening.note, /drowned man/);
  assert.match(opening.badges.join(" "), /secondary/i);
});

test("selected cards stay in frame and link only the sources for the displayed passage", () => {
  const reader = fs.readFileSync(require.resolve("../atlas/reader/journeys-ui"), "utf8");
  for (const [viewW, viewH] of [[320, 489], [1360, 820]]) {
    const elements = {};
    const $ = id => elements[id] ||= { style: {}, focus() {} };
    const mr = {
      $, viewW, viewH, world: [0, 0, 1400, 960], dom: { drawer: { classList: { toggle() {} } } },
      style: "parchment", esc: String, clamp: Math.max, x: 0, y: 0, scale: 1,
      link: src => `<a href="${src}">Source</a>`, drawerInsetLeft: () => 0,
      clampBoxToWorldAndPanel: b => b, roomyBox: b => b, fit(box) { this.focused = box; },
    };
    vm.runInNewContext(reader, { _MR: mr, document: {}, window: { innerWidth: viewW } });
    const events = { "pir-part4-fragments": 5, "pir-part5-truth": 6, "pir-battersea-trap": 6 };
    for (const [id, lens, refs] of [["piranesi", null, events], ["suttree", "river", { "u-opening": 1 }],
      ["suttree", "death", {}], ["suttree", null, {}]]) {
      const w = world(id);
      mr.data = w;
      const geom = diagram.prepare(w.geography);
      diagram.buildScene(w.styles.parchment, w.geography, geom, w, { dynamicView: { lens } });
      mr.getCurrentGeom = () => geom;
      for (const card of geom.hits) {
        assert.ok(mr.focusDiagramEntry({ diagItem: card.id }));
        const [x, y, width, height] = mr.focused;
        assert.ok(x <= card.x && y <= card.y && x + width >= card.x + card.w && y + height >= card.y + card.h, card.id);
        const html = $("visits").innerHTML;
        const links = Array.from(html.matchAll(/href="([^"]+)"/g), m => m[1]);
        const ref = refs[card.id];
        assert.deepEqual(links, ref == null ? [] : [w.geography.sources[ref]], card.id);
        if (ref != null) assert.ok(html.includes("Sources for " + card.title));
      }
    }
  }
});

test("a measured zero stays beside the coin scene and still participates in density sorting", () => {
  const w = world("moby-dick");
  assert.ok(diagram.describeControls(w.geography).modes.some(m => m.id === "density-sort"));
  for (const mode of ["all", "density-sort"]) {
    const { hits, cmds } = draw(w, { mode });
    const cell = hits.find(h => h.id === "cell:doubloon:ch-36");
    assert.equal(cell.meta.count, 0);
    assert.match(cell.subtitle, /0 hits in 2,846 tokens/);
    assert.equal(hits.find(h => h.id === "cell:coin:ch-36").meta.count, 1);
    assert.ok(cmds.some(c => c.text === "0" && c.x > cell.x && c.x < cell.x + cell.w &&
      c.y > cell.y && c.y < cell.y + cell.h));
  }
});
