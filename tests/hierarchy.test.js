const { test } = require("node:test");
const assert = require("node:assert/strict");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [land, time, family, board] = require("./companion")("hierarchy",
  "hierarchy", "hierarchy-timeline", "hierarchy-kin", "hierarchy-witnesses");
const index = rows => Object.fromEntries(rows.filter(row => row.id).map(row => [row.id, row]));
const events = index(time.geography.events);
const claims = index(board.geography.spec);
const visits = index(land.books.flatMap(b => b.routes[0].visits));

test("Hierarchy · each passage links to the same novel and its cited scene", () => {
  assert.deepEqual(land.books.map(b => b.title), ["The Will of the Many", "The Strength of the Few"]);
  for (const sheet of [land, time, family, board]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(sheet)) < plateLimit(sheet), sheet.id);
    const g = sheet.geography;
    for (const record of [...g.events || [], ...g.links || [], ...g.nodes || [], ...g.vignettes || [],
      ...(g.spec || []).filter(m => m.id)]) {
      assert.ok(record.note && record.locator && record.refs.length, record.name || record.id);
      for (const ref of record.refs) assert.match(g.sources[ref], /^https:\/\//);
    }
  }
  for (const [i, book] of land.books.entries()) {
    assert.deepEqual(time.books[i].routes[0].stops, time.geography.events.filter(e => e.books.includes(book.title)).map(e => e.name));
  }
  for (const sheet of [land, family, time]) for (const book of sheet.books) for (const trail of book.routes) {
    assert.deepEqual(trail.stops, trail.visits.map(v => v.place));
    for (const visit of trail.visits) {
      assert.ok(visit.locator && visit.note && visit.refs.length);
      for (const ref of visit.refs) {
        assert.match(sheet.geography.sources[ref], /^https:\/\//);
        assert.match(book.sources[ref], /^https:\/\//);
      }
      if (sheet === time) {
        const e = events[visit.id.split("/")[1]];
        assert.equal(e.name, visit.place);
        assert.deepEqual(visit.refs.map(i => book.sources[i]), e.refs.map(i => sheet.geography.sources[i]));
      }
      for (const { hash } of visit.links) {
        const [, target, id] = hash.match(/^#hierarchy-(timeline\?event|witnesses\?item)=([a-z-]+)$/);
        assert.deepEqual((target.startsWith("timeline") ? events : claims)[id].books, [book.title], hash);
      }
    }
  }
});

test("Hierarchy · the papers move before the seat does", () => {
  assert.equal(visits["school/belli"].links[0].hash, "#hierarchy-witnesses?item=papers");
  assert.equal(claims.handoff.to, "papers");
  assert.match(claims.promise.note, /conceded to Emissa.*offers Belli a draw/);
  assert.match(claims.papers.note, /Belli still holds her seat/);
  assert.ok(events.terms.t < events.recess.t && events.recess.t < events.win.t);
  const plate = require("../data/plates/series.json")["the-will-of-the-many"];
  const offer = plate.events.find(([when]) => when === "LX · during play");
  const edition = plate.sources[offer[3] - 1][1];
  assert.match(edition, /simonandschuster\.com.*The-Will-of-the-Many/);
  for (const mark of [claims.promise, claims.papers, claims.broken]) {
    assert.match(mark.locator, /^LX · Foundation/);
    assert.deepEqual(mark.refs.map(i => board.geography.sources[i]), [edition]);
  }
  const incoming = family.geography.edges.filter(e => e.to === "vis");
  assert.deepEqual(incoming.map(e => [e.from, e.kind]), [["ulciscor", "adoptive"], ["cristoval", "parent"]]);
  assert.equal(family.geography.edges.find(e => e.to === "callidus" && e.from === "vis").kind, "bond");
});

test("Hierarchy · both mourners return, but the greeting gives no name", () => {
  const calls = land.books[1].routes[0].visits.filter(v => v.place === "Necropolis");
  assert.deepEqual(calls.map(v => v.id), ["res/pyre", "res/emissa", "res/cascade"]);
  assert.match(claims.crypt.note, /family crypt/);
  assert.match(claims.chamber.locator, /Belli’s grave/);
  assert.equal(calls[2].links[0].hash, "#hierarchy-witnesses?item=greeting");
  assert.match(claims.greeting.note, /Callidus.*Aequa.*Ulciscor.*unnamed/);
  assert.equal(time.geography.links.find(l => l.from === "pyre" && l.to === "greeting").certainty, "inferred");
  assert.deepEqual([visits["res/prison"].place, visits["res/rescue"].place], ["East Caten Prison", "South Caten Prison"]);
});

test("Hierarchy · Luceum is a detour for one Vis and a home for another", () => {
  assert.equal(visits["res/caten"].links[0].hash, "#hierarchy-timeline?event=ostius");
  assert.equal(events.ostius.track, "res");
  assert.equal(events.oath.track, "luceum");
  assert.equal(events.wall.track, "obiteum");
  assert.equal(family.geography.edges.filter(e => e.kind === "world-split" && e.from === "vis").length, 3);
  assert.match(time.geography.chronology.uncertainty, /No common clock/);
  const legs = land.passages.filter(p => p.from === "Necropolis" && p.to === "Academy");
  assert.match(legs.find(p => p.names.includes("Vis at school")).break, /Suus/);
  assert.ok(legs.find(p => p.names.includes("Vis in Res")).via.length);
});

test("Hierarchy · the papers and each counterpart can be followed to the end", () => {
  assert.ok(events.win.t < events.records.t && events.records.t < events.team.t);
  assert.match(events.cache.locator, /378/);
  const last = Object.fromEntries(land.books[1].routes.map(r => {
    const stop = r.visits.at(-1);
    return [stop.id, stop.links[0]?.hash];
  }));
  for (const [id, scene, chapter] of [
    ["siamun/table", "blow", "LXXVIII"], ["deaglan/hut", "ruarc", "LXXIX"], ["res/cascade", "greeting", "LXXX"],
  ]) {
    assert.equal(last[id], "#hierarchy-" + (scene === "greeting" ? "witnesses?item=" : "timeline?event=") + scene);
    assert.equal(events[scene].date, chapter);
  }
  assert.match(events.greeting.locator, /707/);
});

test("Hierarchy · the prison, lake and torc follow the witnesses in each world", () => {
  const late = ["stairs", "winch", "rescue", "domus", "lake", "silver", "survivors", "cairns", "ruarc"];
  assert.deepEqual(time.geography.events.filter(e => late.includes(e.id)).map(e => e.id), late);
  for (const key of late) {
    for (const ref of events[key].refs) assert.match(time.geography.sources[ref], /^https:\/\/books\.google\.com\//);
  }
  assert.match(events.winch.note, /Relucia/);
  assert.match(events.lake.note, /medallion.*neck/);
  assert.match(events.ruarc.note, /unnamed counterpart.*torc.*draoi/);
  assert.equal(visits["res/home"].place, "Domus Telimus");
  assert.equal(visits["school/villa"].place, "Villa Telimus");
  const telimus = family.books[1].routes.find(r => r.visits[0].id === "telimus/lanistia");
  assert.deepEqual(telimus.stops, ["Lanistia", "Relucia", "Ulciscor", "Vis in Res", "Ulciscor"]);
});
