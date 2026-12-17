const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plate } = require("../atlas/cartography");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [sky, time, board] = require("./companion")("locked-tomb", "locked-tomb", "locked-tomb-timeline", "locked-tomb-voices");

const index = rows => Object.fromEntries(rows.filter(m => m.id).map(m => [m.id, m]));
const events = index(time.geography.events);
const marks = index(board.geography.spec);

test("The three journeys keep the reconstructed Canaan and the dream off the chart", () => {
  assert.deepEqual(sky.books.map(b => b.title), ["Gideon the Ninth", "Harrow the Ninth", "Nona the Ninth"]);
  const routes = sky.books.map(b => b.routes[0]);
  assert.deepEqual(routes.map(r => r.stops), [
    ["Ninth House", "First House"],
    ["Erebos", "Shuttle in the River", "Mithraeum"],
    ["Refugee city", "Truck in the River", "Ninth House"],
  ]);
  assert.equal(sky.geography.allEstimated, true);
  assert.equal(routes[1].visits.at(-1).links[0].hash, "#locked-tomb-voices?item=control");
  for (const [i, volume] of sky.books.entries()) for (const route of volume.routes) {
    assert.ok(route.refs.length && route.note);
    for (const v of route.visits) {
      assert.ok(v.refs.length && v.locator && v.note);
      for (const ref of v.refs) assert.match(sky.books[i].sources[ref], /^https:/);
      for (const link of v.links) {
        const [, sheet, target] = link.hash.match(/^#(locked-tomb-voices\?item|locked-tomb-timeline\?event)=([a-z-]+)$/);
        const row = (sheet.endsWith("item") ? marks : events)[target];
        assert.ok(row.note);
        assert.deepEqual(row.books, [sky.books[i].title]);
      }
    }
  }
});

test("Ortus vacates a post, while opening the impostor’s card reveals a stolen name", () => {
  assert.equal(marks["ortus-offer"].to, "offer");
  assert.equal(marks.offer.title, "Gideon Nav");
  for (const heir of ["ianthe", "corona"]) assert.equal(marks[heir + "-tern"].to, "tern");
  assert.ok(events.letters.t < events.mask.t);
  assert.match(events.letters.note, /twelve years/);
  assert.doesNotMatch(events.letters.note, /Cytherea/);
  for (const style of Object.keys(board.styles)) {
    const hits = focusId => index(plate({ ...board, assets: { font: "" } }, style, { dynamicView: { focusId } }).geom.hits);
    const first = hits("letters");
    assert.equal(first["letters-mask"], undefined);
    assert.equal(first.mask.meta.clickPatch.focusId, "mask");
    assert.deepEqual(hits("mask")["letters-mask"].relatedIds, ["letters", "mask"]);
    assert.equal(marks["letters-mask"].label, "Cytherea");
  }
});

test("The name in 43 precedes Gideon’s hand in 44, the Lyctor in 45 and the poet in 49", () => {
  assert.equal(events.coffee.certainty, "disputed");
  for (const version of ["nova", "ball", "coffee"]) assert.equal(marks[version + "-voice"].line, "dashed");
  assert.equal(marks["voice-hand"].to, "hand");
  assert.equal(marks["hand-control"].to, "control");
  assert.equal(marks["saint-initials"].to, "initials");
  assert.deepEqual(["voice", "control", "initials", "poem"].map(id => events[id].date), ["Ch. 43", "Ch. 44", "Ch. 45", "Ch. 49"]);
  assert.ok(time.passages.find(p => p.from === events.voice.name && p.to === events.control.name).break);
  assert.match(events.control.locator, /Mithraeum/);
  assert.match(events.initials.note, /Pyrrha Dve/);
  assert.match(events.poem.note, /Matthias Nonius/);
});

test("The pencil sounds between the second reading of the hands and the answer about the arms", () => {
  const nona = time.geography.events.filter(e => e.books.includes("Nona the Ninth"));
  assert.deepEqual(nona.map(e => e.id), [
    "record", "hands", "own", "paper", "arms", "click", "message", "swim", "screen",
    "shared", "duel", "prince", "salt", "earth", "paul", "steer", "crux", "ice", "iron",
  ]);
  assert.equal(events.own.certainty, "disputed");
  assert.equal(marks["own-paper"].to, "paper");
  assert.ok(marks.message.box[0] > marks.click.at[0]);
  for (const row of nona.filter(e => e.date === "Ch. 1"))
    assert.deepEqual(row.refs.map(i => time.geography.sources[i]), ["https://bingebooks.com/book/nona-the-ninth"]);
});

test("The six readings account for every event once with local citations through the endings", () => {
  const ids = new Set();
  for (const book of time.books) {
    const read = time.geography.events.filter(e => e.books.includes(book.title));
    assert.equal(book.routes.length, 2);
    const visits = book.routes.flatMap(r => r.visits);
    assert.deepEqual(visits.map(v => v.place).sort(), read.map(e => e.name).sort());
    for (const visit of visits) {
      assert.ok(!ids.has(visit.id) && visit.note, visit.id);
      ids.add(visit.id);
      const e = read.find(e => e.name === visit.place);
      assert.equal(visit.locator, e.locator);
      assert.deepEqual(visit.refs.map(i => book.sources[i]), e.refs.map(i => time.geography.sources[i]));
    }
  }
  assert.deepEqual(time.books.map(b => time.geography.events.filter(e => e.books.includes(b.title)).at(-1).id),
    ["missing", "test", "iron"]);
  assert.match(events.initials.locator, /PT698/);
  assert.match(events.stoma.note, /Pyrrha/);
  assert.match(events.steer.note, /Nona/);
  assert.match(events.iron.note, /John/);
  const ending = sky.books[2].routes.at(-1);
  assert.deepEqual(ending.stops, ["Convoy", "Truck in the River", "Tower", "Ninth House", "Lift gate", "Locked Tomb"]);
  assert.match(ending.visits[1].note, /Paul yields/);
});

test("Each selectable passage has a locator and sources, and the three thumbnails fit", () => {
  for (const view of [sky, time, board]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    assert.ok(view.books.every(b => b.limits));
    const g = view.geography;
    for (const row of [...(g.events || []), ...(g.links || []), ...(g.spec || []).filter(m => m.id)]) {
      assert.ok(row.locator && row.note && row.refs.length && row.books.length, row.id);
      for (const ref of row.refs) assert.match(g.sources[ref], /^https:/);
    }
  }
});
