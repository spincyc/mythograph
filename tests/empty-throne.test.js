const assert = require("node:assert/strict");
const { test } = require("node:test");
const [section, timeline, kin, claims] = require("./companion")(
  "empty-throne", "empty-throne", "empty-throne-timeline", "empty-throne-kin", "empty-throne-claims",
);
const [bas] = section.books[0].routes;
const [seed, calla] = section.books[1].routes;
const mark = id => claims.geography.spec.find(m => m.id === id);
const event = id => timeline.geography.events.find(e => e.id === id);

test("Bas predicts settlement after either outcome, while Mykhailo refuses", () => {
  const predictions = claims.geography.spec.filter(m => m.to === "settlers");
  assert.deepEqual(predictions.map(m => m.from), ["victory", "defeat"]);
  for (const m of predictions) {
    assert.equal(m.line, "dashed");
    assert.match(claims.geography.sources[m.refs[0]], /LyjLBgAAQBAJ&pg=PT22$/);
  }
  assert.equal(mark("passage").arrow, "both");
  assert.match(mark("refused").note, /rejects/);
  assert.deepEqual(bas.stops, ["Western Army camp", "South road", "Plain between camps"]);
  assert.equal(bas.visits.at(-1).links[0].hash, "#empty-throne-claims?item=settlers");
  assert.equal(mark("settlers").title, "Aelerian settlers");
});

test("the chamber is below the Fifth and the two currents face opposite ways", () => {
  const levels = section.geography.levels.levels;
  assert.deepEqual(levels.map(l => l.level), [1, 2, 3, 4, 5]);
  assert.ok(section.places.settlements["Meeting chamber"][1] > levels.at(-1).yBottom);
  assert.deepEqual(seed.stops, ["Near the docks", "Pumphouse", "Meeting chamber"]);
  assert.deepEqual(calla.stops, ["Basalt walls", "Eastern quay", "Password check", "Steadfast’s platform"]);
  assert.match(seed.visits[1].note, /lift water from the bay/);
  const chamber = seed.visits.at(-1);
  assert.equal(chamber.id, "seed/chamber");
  assert.match(chamber.note, /towards the bay/);
  assert.equal(chamber.links[0].hash, "#empty-throne-claims?item=thistle");
  assert.deepEqual(["pyre", "thistle", "reply"].map(id => mark(id).title), ["Pyre", "Thistle", "Pyre"]);
  assert.match(section.books[1].sources[chamber.refs[1]], /WKPDCQAAQBAJ&pg=PT14$/);
});

test("the visit comes before the memory of the commission in reading order", () => {
  assert.ok(event("crossing").t < event("summons").t);
  assert.equal(event("summons").narrativeRole, "flashback");
  assert.equal(calla.visits[0].links[0].hash, "#empty-throne-timeline?event=summons");
  assert.match(timeline.geography.chronology.uncertainty, /within the eighteen months/);
  assert.notEqual(event("refusal").segment, event("legion").segment);
  for (const row of [...timeline.geography.events, ...timeline.geography.links]) {
    assert.ok(row.locator && row.refs.length);
    assert.ok(row.refs.every(i => timeline.geography.sources[i]));
    assert.equal(row.books.length, 1);
  }
});

test("one speaker, two kin terms, and only two participants in the warning", () => {
  const { nodes, edges, sources } = kin.geography;
  assert.deepEqual(nodes.filter(n => n.name === "Pyre" || n.aliases?.includes("Pyre")).map(n => n.id), ["thistle"]);
  assert.deepEqual(edges.filter(e => e.kind === "parent").map(e => [e.from, e.to]), [
    ["bohdan", "hetman"], ["ranker", "bas"], ["einnes", "bas"], ["father", "calla"],
    ["mother", "calla"], ["senator", "prisca"], ["ma", "thistle"], ["ma", "children"],
  ]);
  assert.deepEqual(edges.filter(e => e.kind === "kin").map(e => [e.from, e.to, e.label]), [
    ["eudokia", "general", "stepson"], ["eudokia", "general", "nephew"],
  ]);
  const warning = edges.filter(e => e.note.includes("276"));
  assert.deepEqual(warning.map(e => [e.from, e.to]), [["eudokia", "calla"]]);
  const source = sources.findIndex(s => s.includes("reactormag.com/book-reviews-those-below"));
  assert.deepEqual(nodes.filter(n => n.refs.includes(source)).map(n => n.id), ["eudokia", "calla"]);
});

test("Konstantinos descends from the earlier marriage, distinct from Eudokia’s stepson and nephew labels", () => {
  const { nodes, unions } = kin.geography;
  assert.deepEqual(unions.map(u => [u.partners, u.children || []]), [
    [["first", "phocas"], ["general"]], [["phocas", "eudokia"], []], [["prisca", "galerius"], []],
  ]);
  assert.match(nodes.find(n => n.id === "first").locator, /PT140/);
  assert.match(nodes.find(n => n.id === "ranker").locator, /PT194/);
  assert.match(nodes.find(n => n.id === "einnes").locator, /PT320/);
  assert.deepEqual(nodes.find(n => n.id === "children").aliases, ["Thyme", "Shrub", "Ivy", "Granite", "Apple"]);
});

test("family journeys trace distinct questions, and visits in every view cite the correct edition", () => {
  const routes = kin.books.flatMap(b => b.routes);
  assert.equal(new Set(routes.map(r => JSON.stringify(r.stops))).size, routes.length);
  assert.ok(routes.some(r => r.stops.includes("Phocas") && r.stops.includes("Konstantinos Aurelia")));
  assert.ok(routes.some(r => r.stops.includes("Prisca") && r.stops.includes("Galerius") && r.stops.includes("Manuel")));
  assert.ok(routes.some(r => r.stops.includes("The Aubade") && r.stops.includes("Earlier Prime")));
  assert.ok(routes.some(r => r.stops.includes("Thistle") && r.stops.includes("Edom")));
  for (const w of [kin, timeline, section]) for (const [i, book] of w.books.entries()) {
    for (const r of book.routes) {
      assert.ok(r.stops.length >= 3);
      assert.deepEqual(r.visits.map(v => v.place), r.stops);
      assert.deepEqual(r.refs, [...new Set(r.visits.flatMap(v => v.refs))]);
      for (const v of r.visits) {
        assert.ok(v.note && v.locator && v.refs.length, v.id);
        const edition = i ? "WKPDCQAAQBAJ" : "LyjLBgAAQBAJ";
        assert.ok(v.refs.some(n => book.sources[n].includes(edition)), v.id);
        for (const n of v.refs) {
          const url = new URL(book.sources[n]);
          if (url.hostname !== "books.google.com") continue;
          assert.equal(url.searchParams.get("id"), edition, v.id);
          assert.ok(v.locator.includes(url.searchParams.get("pg")), v.id);
        }
      }
    }
  }
});

test("the closing rite and the cliffs survive on the chronology, the section and the board", () => {
  const closing = timeline.books.map(b => timeline.geography.events.filter(e => e.books.includes(b.title)).at(-1));
  assert.deepEqual(closing.map(e => e.id), ["oath", "throne"]);
  assert.ok(event("duel").t < event("oath").t);
  assert.ok(event("oath").t < event("watch").t);
  assert.match(event("blow").note, /first blow came from the Prime/);
  assert.ok(event("blow").t < event("edomfall").t && event("edomfall").t < event("einnes").t);
  assert.ok(event("einnes").t < event("fall").t && event("fall").t < event("throne").t);
  for (const [i, id, page, visit] of [[0, "oath", "PT377", "initiate/vigil"], [1, "throne", "PT325", "cliff/silence"]]) {
    assert.ok(mark(id).locator.includes(page));
    assert.ok(event(id).locator.includes(page));
    const scene = section.books[i].routes.flatMap(r => r.visits).find(v => v.id === visit);
    assert.ok(scene.locator.includes(page));
  }
  const { passages } = section;
  assert.ok(passages.some(p => p.to === "Thistle’s vigil" && p.break));
  assert.ok(passages.some(p => p.to === "Redemption’s door" && p.break));
  assert.ok(passages.some(p => p.from === "Funeral quay" && p.to === "Apple’s boat" && p.mode === "sea"));
});
