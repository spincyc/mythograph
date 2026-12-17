const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { validateSubject } = require("../engine/plates");
const { tables } = require("../tools/volume-tables");
const { compile } = require("../tools/data");
const { packWorks } = require("../tools/works");

const { works, worlds } = compile();
const { index, sections } = packWorks(works, { worlds });
const books = index.entries.map(({ id, subject }) => sections[subject].records[id]);
const sheetById = new Map(worlds.map(w => [w.id, w]));
const book = id => books.find(w => w.id === id);

test("volume evidence has exact membership, source bounds and directed movement endpoints", () => {
  const plate = { focus: "One room", limit: "Unlocated", sources: [["Source", "https://example.org/"]],
    events: [["I", "Meeting", "An encounter", 1, "Home"]],
    places: [["Home", "Room", "Unplaced", 1]], links: [["A", "knows", "B", "I", 1, "bond"]] };
  const check = fields => validateSubject({ room: { ...plate, ...fields } }, [{ id: "room" }], "one");
  check({});
  assert.throws(() => check({ sources: [["Source", "javascript:alert(1)"]] }), /HTTP source/);
  assert.throws(() => check({ events: [["I", "Scene", "Text", 0]] }), /unknown source/);
  assert.throws(() => check({ places: [["Home", "Room", "Text", 1, 3]] }), /latitude/);
  assert.throws(() => check({ places: [["Home", "Room", "Text", 1, 181, 56]] }), /longitude/);
  assert.throws(() => check({ routes: [["A", "Home", "C", "I", 1]] }), /unknown stop/);
  assert.throws(() => check({ links: [["A", "knows", "B", "I", 1, "person"]] }), /unknown relationship/);
  assert.throws(() => check({ places: [] }), /unknown scene/);
  assert.throws(() => validateSubject({}, [{ id: "room" }], "one"), /one.room/);
  assert.throws(() => validateSubject({ room: plate }, [], "one"), /unknown field/);
});

test("every work keeps its scope, sources and every recorded scene, leg and relation", () => {
  assert.equal(books.length, 694);
  for (const w of books) {
    const { aid } = w, data = tables(aid);
    assert.ok(aid.focus && aid.limit && aid.sources.length, w.id);
    if (!w.basis) assert.ok(data.timeline?.length, w.id);
    assert.equal(data.timeline?.length || 0, aid.events.length, w.id);
    assert.equal(data.routes?.length || 0, aid.routes?.length || 0, w.id);
    assert.equal((data.genealogy?.length || 0) + (data.network?.length || 0), aid.links?.length || 0, w.id);
    for (const [view, rows] of Object.entries(data)) {
      assert.equal(new Set(rows.map(r => r.key)).size, rows.length, w.id);
      for (const r of rows) {
        assert.ok(r.label && r.meta && r.detail && r.refs.length, w.id + " " + view);
        for (const n of r.refs) {
          const source = aid.sources[n - 1];
          if (source.length === 1 && (view === "paths" || view === "chronology")) {
            // Unlinked edition locators on the sheet must survive packing
            // exactly, attached to the corresponding event or journey.
            const owner = view === "paths" ? sheetById.get(r.sheet).books[r.bi] : sheetById.get(aid.timeline).geography;
            const item = view === "paths" ? owner.routes[r.ri] : owner.events.find(e => e.id === r.event);
            assert.ok(item.refs.some(i => owner.sources[i] === source[0]), w.id);
            assert.match(source[0], /; checked against an unofficial |^[^,]+, .+[,·] .+/i, w.id);
          } else if (source.length === 1) {
            assert.match(source[0], /; checked against an unofficial |^[^,]+, .+ \([^)]+\), .+ · checked against (?:an unofficial|the unofficial [a-z]+) transcription$/i, w.id);
          } else assert.match(source[1], /^https?:\/\//i, w.id);
        }
        if (view === "genealogy") assert.ok(["parent", "union", "kin", "descent", "claim"].includes(r.kind), w.id);
        if (view === "routes") for (const name of [r.a, r.b])
          assert.ok(data.atlas.some(p => p.label === name), w.id + " " + name);
      }
    }
  }
});

test("an undated scene uses its locator and keeps its address when a date is supplied", () => {
  const row = date => tables({ events: [], chronology: [
    [date, "Another farewell", "He takes leave.", [1], "middle", "XXV · pp. 230–231"],
  ] }).chronology[0];
  const event = row(undefined);
  assert.equal(event.meta, "XXV · pp. 230–231");
  assert.equal(event.detail, "He takes leave.");
  assert.deepEqual(row(null), event);
  assert.equal(row("After the crossing").key, event.key);
});

test("chronology jumps return to the exact dated witness on the matching shelf", () => {
  const sheets = new Map(worlds.map(w => [w.id, w]));
  for (const w of books.filter(w => w.atlas || (w.sheet && w.aid.timeline))) {
    const { timeline, chronology, sources, sheets: list } = w.aid;
    const primary = w.atlas || w.sheet;
    assert.ok(list.some(([id]) => id === primary));
    assert.ok(list.every(([id]) => sheets.get(id).title === sheets.get(primary).title));
    const g = sheets.get(timeline).geography;
    const scoped = g.events.filter(e => !w.book || e.books?.includes(w.book)).sort((a, b) => a.t - b.t);
    assert.deepEqual(chronology.map(row => row[4]), scoped.map(e => e.id), w.id);
    for (const [i, [date, name, note, refs, , locator]] of chronology.entries()) {
      const e = scoped[i];
      assert.deepEqual([date, name, note, locator], [e.date, e.name, e.note, e.locator]);
      assert.deepEqual(refs.map(n => sources[n - 1].at(-1)), e.refs.map(n => g.sources[n]));
    }
  }
});

test("73 collated books and ten separately segmented texts retain their own denominators", () => {
  const report = require("../research/volume-review/scripture.json");
  const text = fs.readFileSync(path.join(__dirname, "../data/bible/dra.txt"));
  assert.equal(report.localSha256, createHash("sha256").update(text).digest("hex"));
  assert.equal(books.filter(w => w.aid.frequency).length, 10);
  assert.equal(books.filter(w => w.aid.words).length, 73);
  for (const { aid, bible } of books) {
    if (bible) {
      const audit = report.books[bible];
      assert.equal(aid.verseCount, audit.matches);
      assert.equal(aid.chapterStarts.length, audit.chapters);
      assert.deepEqual(audit.differences, []);
      assert.equal(aid.words.length, 4);
      for (const [, hits] of aid.words) for (const [j, ref] of hits) {
        const [c, v] = ref.split(":").map(Number);
        assert.equal(aid.chapterStarts[c - 1] + v - 1, j);
      }
    } else if (aid.frequency) {
      const values = Object.values(aid.frequency.counts);
      assert.equal(values.length, 4);
      assert.equal(new Set(values.map(a => a.length)).size, 1);
      assert.ok(values.every(a => Math.max(...a) > 0));
    }
  }
  const peak = a => a.indexOf(Math.max(...a)) + 1;
  const { body, armour } = book("the-iliad").aid.frequency.counts;
  assert.deepEqual([peak(body), peak(armour)], [17, 17]);
  const family = tables(book("bible-gen").aid).genealogy;
  assert.ok(family.some(r => r.kind === "descent" && r.a === "Noe · Genesis 10"));
  assert.ok(family.some(r => r.kind === "parent" && r.a === "Eve" && r.b === "Seth"));
});

test("kinship keeps contested parents beside accepted ones and leaves false claims among the connections", () => {
  const has = (id, view, a, b, kind) => tables(book(id).aid)[view]?.some(r => r.a === a && r.b === b && r.kind === kind);
  assert.ok(has("tale-of-genji", "genealogy", "Genji", "Kaoru", "claim"));
  assert.ok(has("tale-of-genji", "network", "Genji", "Tamakazura", "claim"));
  assert.ok(["genealogy", "network"].some(view => has("tain-bo-cuailnge", view, "Lug Mac Ethlend", "Cuchulainn / Setanta", "claim")));
  assert.ok(has("les-miserables", "network", "Father Fauchelevent", "Cosette", "claim"));
  assert.ok(has("wuthering-heights", "network", "Catherine Earnshaw", "Heathcliff", "bond"));
});

test("works known only from notices or records say so and keep their sources", () => {
  assert.deepEqual(book("crunch").aid.places.map(place => place[0]), ["London"]);
  assert.equal(book("crunch").basis, "register");
  const listed = books.filter(w => w.basis);
  assert.equal(listed.length, 15);
  for (const w of listed) {
    assert.equal(index.entries.find(e => e.id === w.id).form, "listed", w.id);
    assert.ok(w.aid.sources.length && w.marks.length, w.id);
  }
});

test("the map index partitions every spatial record, preserving stop order, sources and breaks", () => {
  const trips = require("../atlas/journeys");
  const spatial = new Map(worlds.filter(w => ["land", "stars", "elevation"].includes(w.geography.chart))
    .map(w => [w.id, w]));
  const seen = new Set();
  for (const w of books.filter(w => w.atlas || w.sheet)) {
    const { paths } = tables(w.aid);
    if (!w.aid.sheets.some(([id]) => spatial.has(id))) {
      assert.ok(w.sheet && !paths, w.id);
      continue;
    }
    for (const row of paths) {
      const chart = spatial.get(row.sheet);
      const volume = chart.books[row.bi], trip = volume.routes[row.ri];
      if (w.book) assert.equal(volume.title, w.book);
      assert.equal(trip.name, row.label);
      assert.deepEqual(row.refs.map(n => w.aid.sources[n - 1].at(-1)), trip.refs.map(n => volume.sources[n]));
      assert.deepEqual(trip.stops, row.stops);
      for (const k of trip.stops.keys())
        assert.equal(row.breaks[k] || null, trips.breakBefore(chart, trip, k));
      const key = [row.sheet, row.bi, row.ri].join("/");
      assert.ok(!seen.has(key), key);
      seen.add(key);
    }
  }
  const size = [...spatial.values()].flatMap(w => w.books.flatMap(b => b.routes)).length;
  assert.equal(seen.size, size);
  const rescue = tables(book("stonewielder").aid).paths.find(r => r.label === "Blues");
  assert.deepEqual(rescue.stops, ["Stratem", "Stormwall", "Sky Tower"]);
  assert.match(rescue.breaks[1], /Shelter/);
  const way = tables(book("deadhouse-gates").aid).paths.find(r => r.label === "Fiddler");
  assert.deepEqual(way.stops.slice(0, 2), ["Karakarang", "Rutu Jelba"]);
});

test("the embassy leaves Jiangxia while Guan Yu defends Xiakou", () => {
  const dossier = require("../research/expansion-v2/three-kingdoms.json");
  const { aid } = book("romance-of-the-three-kingdoms");
  const places = new Map(dossier.gazetteer.map(p => [p.id, p.name]));
  const refuge = dossier.timeline.events.find(e => e.id === "refuge");
  const mission = dossier.topology.find(r => r.relation === "mission");
  assert.equal(places.get(refuge.place), "Jiangxia");
  assert.equal(mission.start, refuge.place);
  assert.equal(places.get(mission.end), "Chaisang");
  assert.ok(aid.places.some(([site, , note]) => site === "Xiakou" && note.includes("Guan Yu")));
  assert.ok(aid.routes.some(([who, from, to]) =>
    who === "Zhuge Liang" && from === places.get(mission.start) && to === places.get(mission.end)));
});

test("Les Misérables keeps its reading on its own and indexes all five parts with the map", () => {
  const { volumePlates } = require("../tools/volume-plates");
  const work = works.entries.find(w => w.id === "les-miserables");
  const reading = volumePlates()(work);
  assert.ok(reading.sources.length && !reading.sheets && !reading.paths);
  const full = book(work.id).aid;
  assert.deepEqual(full.sources.slice(0, reading.sources.length), reading.sources);
  assert.deepEqual(full.sheets, [["les-miserables", "Paris above and below"]]);
  assert.deepEqual([...new Set(tables(full).paths.map(p => p.bi))], [0, 1, 2, 3, 4]);
});
