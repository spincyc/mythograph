const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { validateSubject } = require("../engine/plates");
const { tables, shelve, families, figure, locator } = require("../atlas/reader/volume-figure");
const cite = require("../atlas/reader/cite");
const { library } = require("../tools/data");

const { corpus, worlds } = library({ vectorOnly: true });
const { entries } = corpus.index;
const books = entries.map(({ id, subject }) => corpus.sections[subject].records[id]);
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

test("every work read here has browsable source-linked views, and each view holds enough to show", () => {
  assert.equal(books.length, 694);
  for (const [k, w] of books.entries()) {
    const { aid } = w;
    const { data, notes } = shelve(aid, w.basis);
    assert.ok(aid.focus && aid.limit && (w.basis ? !Object.keys(data).length : data.timeline?.length), w.id);
    const kept = [...Object.values(data), ...Object.values(notes)].flat();
    for (const [field, test] of [["events", r => r.form !== undefined || r.place !== undefined || !r.a], ["routes", r => r.a && !r.verb], ["links", r => r.verb]])
      assert.ok(kept.filter(test).length >= (aid[field]?.length || 0), w.id + " lost " + field);
    for (const { label } of (aid.places || []).map(([label]) => ({ label })))
      assert.ok(kept.some(r => r.label === label), w.id + " lost " + label);
    if (data.atlas) assert.ok(new Set(data.atlas.filter(p => p.lon !== undefined).map(p => p.lon + "," + p.lat)).size >= 3, w.id);
    if (data.genealogy) assert.ok(families(data.genealogy)[0].length >= 5, w.id);
    if (data.routes) assert.ok(data.routes.length >= 3, w.id);
    if (data.network) assert.ok(data.network.length >= 4, w.id);
    const inventory = new Set(Object.keys(data));
    if (w.atlas) inventory.add("atlas");
    assert.deepEqual(new Set(entries[k].aids), inventory, w.id);
    for (const [view, rows] of Object.entries(data)) {
      assert.equal(new Set(rows.map(r => r.key)).size, rows.length, w.id);
      for (const r of rows) {
        assert.ok(r.label && r.meta && r.detail && r.refs.length, w.id + " " + view);
        for (const n of r.refs) assert.match(aid.sources[n - 1].at(-1), /^https?:\/\/|; checked against an unofficial /i, w.id);
        if (view === "genealogy") assert.ok(["parent", "union", "kin", "descent", "claim"].includes(r.kind), w.id);
        if (view === "routes") for (const name of [r.a, r.b])
          assert.ok((data.atlas || notes.atlas).some(p => p.label === name), w.id + " " + name);
        const route = "#work/" + w.id + "?view=" + view + "&point=" + r.key;
        const citation = cite({ id: w.id, revision: "e".repeat(40), title: w.title,
          locator: locator(view, r), route });
        assert.ok(citation.permalink.endsWith(route));
      }
    }
  }
});

test("chronology jumps return to the exact dated witness on the matching shelf", () => {
  const sheets = new Map(worlds.map(w => [w.id, w]));
  for (const w of books.filter(w => w.atlas)) {
    const { timeline, chronology, sources, sheets: list } = w.aid;
    assert.ok(list.some(([id]) => id === w.atlas));
    assert.ok(list.every(([id]) => sheets.get(id).title === sheets.get(w.atlas).title));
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

test("portable diagrams cover both ends of every index at desktop and phone widths", () => {
  for (const w of books) {
    const data = tables(w.aid);
    for (const [view, rows] of Object.entries(data)) {
      for (const small of [false, true]) {
        const i = small ? rows.length - 1 : 0;
        const svg = figure(w, data, view, i, { small });
        assert.doesNotMatch(svg, /\b(?:NaN|undefined|Infinity)\b|<script\b/, w.id + " " + view);
        assert.ok(svg.includes('tabindex="0"'), w.id + " " + view);
        assert.ok(svg.includes('data-point="' + i + '"'), w.id + " " + view);
      }
    }
  }
});

test("a family tree shows everyone in the selected family, with whole names, at both widths", () => {
  const plain = svg => [...svg.matchAll(/<g data-person="[^"]*">(.*?)<\/g>/gs)].map(m =>
    [...m[1].matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(t => t[1]).join("").replace(/\s/g, ""));
  const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
  let trees = 0;
  for (const w of books) {
    const data = tables(w.aid), rows = data.genealogy;
    if (!rows || w.basis) continue;
    for (const names of families(rows)) {
      const i = rows.findIndex(r => names.includes(r.a));
      for (const small of [false, true]) {
        const svg = figure(w, data, "genealogy", i, { small });
        assert.deepEqual(plain(svg).sort(), names.map(n => escape(n).replace(" · ", "").replace(/\s/g, "")).sort(), w.id);
        assert.equal(svg.match(/tabindex="0"/g).length, 1, w.id);
      }
      trees++;
    }
  }
  assert.ok(trees > 130);
  const pride = figure(book("pride-and-prejudice"), tables(book("pride-and-prejudice").aid), "genealogy", 0, { small: true });
  for (const name of ["Jane", "Elizabeth", "Mary", "Catherine", "Lydia"]) assert.match(pride, new RegExp(">" + name + "\\b"));
});

test("kinship keeps contested parents beside accepted ones and leaves false claims among the connections", () => {
  const has = (id, view, a, b, kind) => tables(book(id).aid)[view]?.some(r => r.a === a && r.b === b && r.kind === kind);
  assert.ok(has("tale-of-genji", "genealogy", "Genji", "Kaoru", "claim"));
  assert.ok(has("tale-of-genji", "network", "Genji", "Tamakazura", "claim"));
  assert.ok(has("tain-bo-cuailnge", "genealogy", "Lug Mac Ethlend", "Cuchulainn / Setanta", "claim") ||
    has("tain-bo-cuailnge", "network", "Lug Mac Ethlend", "Cuchulainn / Setanta", "claim"));
  assert.ok(has("les-miserables", "network", "Father Fauchelevent", "Cosette", "claim"));
  assert.ok(has("wuthering-heights", "network", "Catherine Earnshaw", "Heathcliff", "bond") ||
    shelve(book("wuthering-heights").aid).notes.network.some(r => r.a === "Catherine Earnshaw" && r.b === "Heathcliff"));
});

test("works known only from notices or records stay on the reading list without figures", () => {
  const listed = books.filter(w => w.basis);
  assert.equal(listed.length, 43);
  for (const w of listed) {
    const entry = entries.find(e => e.id === w.id);
    assert.deepEqual([entry.form, entry.aids], ["listed", []], w.id);
    assert.ok(w.aid.sources.length && w.marks.length, w.id);
  }
  assert.ok(entries.every(e => (e.form === "listed") === listed.some(w => w.id === e.id)));
});

test("geographic insets wrap the meridian, preserve gaps, and escape XML in the downloaded SVG", () => {
  const work = { title: "A & <B>", aid: { sources: [["A & B", "https://example.org/"]], limit: "A gap",
    events: [["I", "Passage", "First", 1]],
    places: [["West", "Town", "One", 1, 179, 2], ["Off chart", "Sea", "Two", 1], ["East", "Town", "Three", 1, -179, 1], ["Farther east", "Town", "Four", 1, -178, 1]],
    routes: [["Traveller", "West", "Off chart", "I", 1], ["Traveller", "Off chart", "East", "II", 1], ["Traveller", "Off chart", "Farther east", "III", 1]] } };
  const data = tables(work.aid);
  const svg = figure(work, data, "atlas", 0, { land: corpus.land });
  assert.match(svg, /A &amp; &lt;B&gt;/);
  assert.match(svg, /Natural Earth/);
  assert.doesNotMatch(svg, /stroke-dasharray|NaN|undefined|Infinity/);
  assert.match(figure(work, data, "atlas", 1, { land: corpus.land }), /Route matrix/);
  work.aid.events.unshift(["Prologue", "Start", "New", 1]);
  assert.equal(tables(work.aid).timeline[1].key, data.timeline[0].key);
});

test("the map index partitions every spatial record, preserving stop order, sources and breaks", () => {
  const trips = require("../atlas/journeys");
  const spatial = new Map(worlds.filter(w => ["land", "stars", "elevation"].includes(w.geography.chart))
    .map(w => [w.id, w]));
  const seen = new Set();
  for (const w of books.filter(w => w.atlas || w.sheet)) {
    for (const row of tables(w.aid).paths) {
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

test("the two published Malazan stop links resolve to the intended book, person and site", () => {
  const guide = fs.readFileSync(path.join(__dirname, "../docs/volume-plates.md"), "utf8");
  for (const [id, name, target] of [["stonewielder", "Blues", "Sky Tower"], ["deadhouse-gates", "Fiddler", "Karakarang"]]) {
    const row = tables(book(id).aid).paths.find(r => r.label === name);
    const position = row.stops.indexOf(target) + 1;
    assert.ok(position > 0);
    const route = "#work/" + id + "?view=paths&point=" + row.key + "&stop=" + position;
    assert.ok(guide.includes(route), route);
    const record = { id, route, locator: target, revision: "0".repeat(40), title: book(id).title };
    assert.ok(cite(record).permalink.endsWith(route));
    assert.throws(() => cite({ ...record, route: route.replace("paths", "atlas") }), /citation route/);
    assert.throws(() => cite({ ...record, route: route + "&stop=3" }), /citation route/);
  }
});
