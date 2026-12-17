const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const companion = require("./companion");
const diagram = require("../atlas/render/diagram");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const records = require("../data/works/shorter.json");

function reading(title, hash, verify) {
  describe(title, () => {
    const [id, focusId] = hash.slice(1).split("?item=");
    const [world] = companion("collaborations", id);
    const g = world.geography;
    const work = records.find(w => w.title === title);
    test("the chapter stands alone and each claim has a source", () => {
      assert.deepEqual(world.books.map(b => b.title), [title]);
      assert.equal(world.author, work.author);
      assert.equal(world.title, title);
      assert.ok(g.note.includes(work.question));
      assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
      assert.deepEqual(world.books[0].routes, []);
      for (const m of g.spec.filter(s => s.id || ["card", "link"].includes(s.mark))) {
        assert.ok(m.note && m.locator && m.refs?.length, m.id);
        assert.ok(m.refs.every(i => world.books[0].sources.includes(g.sources[i])), m.id);
      }
    });
    test(hash + " opens the passage in every style", () => {
      const view = { focusId };
      for (const style of Object.values(world.styles)) {
        const scene = diagram.buildScene(style, g, diagram.prepare(g, view), world, { dynamicView: view });
        const selected = scene.hits.find(hit => hit.id === focusId);
        assert.ok(selected?.note && selected.locator);
        assert.equal(scene.meta.readout.note, selected.note);
      }
      const marks = Object.fromEntries(g.spec.filter(m => m.id).map(m => [m.id, m]));
      verify(marks, g.spec.filter(m => m.mark === "link"));
    });
  });
}

reading("Interface", "#collaborations?item=candidate", (m, links) => {
  assert.deepEqual(links.map(l => [l.from, l.to]), [["sample", "poll"], ["poll", "chip"], ["chip", "candidate"]]);
  assert.match(m.governor.locator, /Chapter 1/);
  assert.match(m.selection.title, /Who chose/);
  assert.match(m.candidate.note, /voters the poll leaves out/);
});

reading("The Cobweb", "#collaborations-cobweb?item=gulf", (m, links) => {
  assert.deepEqual(links.filter(l => l.line === "dashed").map(l => l.from), ["desiree", "campus"]);
  assert.equal(m.orders.to, "gulf");
  assert.equal(m.funding.to, "federal");
  assert.match(m.pledge.title, /Deputy/);
  assert.match(m.pledge.locator, /1 March 1990/);
  assert.ok(links.every(l => l.arrow === "none" && ![l.from, l.to].includes("paris")));
});

reading("The Mongoliad: Book One", "#collaborations-garden?item=wives", (m, links) => {
  assert.deepEqual(links.filter(l => l.to === "khan").map(l => l.from), ["generals", "advisers", "wives"]);
  assert.match(m.wives.note, /more time/);
  assert.match(m.heirs.title, /return\?/);
  assert.equal(m.heirs.line, "dashed");
  assert.ok(links.every(l => l.from !== "heirs"));
});

reading("The Mongoliad: Book Two", "#collaborations-cage?item=reply", (m, links) => {
  const order = ["forest", "stone", "grass", "cage", "pasture"].map(k => m[k].box[0]);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.equal(m.fear.line, "dashed");
  assert.equal(m.reply.title, "Kara-kora-hoom");
  assert.match(m.reply.locator, /returns for the bowl/);
  assert.match(m.rome.note, /Delivery .* unconfirmed/);
  assert.deepEqual(links, []);
});

reading("The Mongoliad: Book Three", "#collaborations-journal?item=directions", (m, links) => {
  assert.match(m.hill.note, /without ever taking their oath/);
  assert.match(m.drawing.note, /wait before covering/);
  assert.match(m.bark.title, /Cnán/);
  assert.match(m.directions.note, /south and east for six days/);
  assert.equal(m.directions.line, "dotted");
  assert.deepEqual(links, []);
});

reading("The Rise and Fall of D.O.D.O.", "#collaborations-crest?item=crest", m => {
  assert.equal(m.collection.line, "dashed");
  assert.match(m.count.note, /four objects including the tablet/);
  assert.match(m.crest.note, /collection/);
  const items = Object.values(m).filter(t => t.locator.includes("first translations"));
  assert.deepEqual(items.map(m => m.id), ["clay", "paper", "vellum", "fragment"]);
  assert.match(m.clay.note, /compensation/);
  assert.match(m.paper.note, /recipe/);
  assert.match(m.vellum.note, /Two languages/);
  assert.match(m.fragment.note, /Nothing identifies/);
});
