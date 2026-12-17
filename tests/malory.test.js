const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [books, shores, time, kin] = require("./companion")(
  "malory", "malory", "malory-shores", "malory-timeline", "malory-kin",
);

const index = rows => Object.fromEntries(rows.map(row => [row.id, row]));
const marks = index(books.geography.spec.filter(m => m.id));
const events = index(time.geography.events);
const visits = index(shores.books[0].routes.flatMap(route => route.visits));
const linksTo = (items, id) => items.filter(m => m.to === id).map(m => m.from);

test("Launcelot reports what he read and heard before the clerks record what he saw", () => {
  const items = Object.values(marks);
  assert.deepEqual(linksTo(items, "first"), ["letter", "son"]);
  assert.deepEqual(linksTo(items, "clerks"), ["seen", "bors"]);
  assert.deepEqual(linksTo(items, "salisbury"), ["clerks"]);
  assert.equal(marks["letter-first"].line, "dotted");
  assert.equal(marks["seen-clerks"].line, "solid");
  assert.match(marks.letter.note, /Percivale/);
  assert.match(marks.first.locator, /XVII\.17/);
  assert.match(marks.clerks.locator, /XVII\.23/);
  assert.equal(visits["father/home"].links[0].hash, "#malory?item=first");
  assert.equal(visits["bors/home"].links[0].hash, "#malory?item=clerks");
});

test("The second Carbonek group reaches Sarras and only Bors returns from there", () => {
  assert.deepEqual(events.sleep.actors, ["launcelot"]);
  assert.ok(events.sleep.t < events.home.t && events.home.t < events.castle.t);
  assert.deepEqual(events.castle.actors, ["galahad", "percivale", "bors"]);
  assert.deepEqual(events.sarras.actors, events.castle.actors);
  assert.deepEqual(events.home.actors, ["launcelot"]);
  assert.deepEqual(events.archive.actors, ["bors", "launcelot"]);
  assert.ok(events.burial.t < events.archive.t && events.archive.t < events.greeting.t);
  assert.deepEqual(linksTo(time.geography.links, "home"), ["read", "father"]);
  assert.deepEqual(linksTo(time.geography.links, "greeting"), ["salute"]);
  for (const scene of time.geography.sessions) {
    assert.deepEqual(scene.members, events[scene.eventId].actors);
    assert.equal((scene.t0 + scene.t1) / 2, events[scene.eventId].t);
  }
  const [father, three, bors, written] = shores.books[0].routes;
  assert.ok(!father.stops.includes("Sarras"));
  assert.equal(three.stops.at(-1), "Sarras");
  assert.deepEqual(bors.stops, ["Sarras", "Logris", "Camelot"]);
  assert.deepEqual(written.stops, ["Camelot", "Salisbury"]);
  assert.deepEqual(shores.passages.filter(p => p.break).map(p => [p.from, p.to]),
    [["Vagon", "Mortoise"], ["Vagon", "Carbonek"], ["Camelot", "Salisbury"]]);
  assert.ok(shores.passages.every(p => p.directed && (p.break ? !p.via && !p.mode : p.via && p.mode)));
  assert.equal(visits["father/castle"].links[0].hash, "#malory-timeline?event=sleep");
  assert.equal(visits["three/castle"].links[0].hash, "#malory-timeline?event=castle");
});

test("The mountain river reaches Mortoise by inference, apart from Camelot’s river", () => {
  const { rivers, ridges, coast } = shores.land;
  const { Mortoise, Camelot } = shores.places.settlements;
  const atLanding = ([x, y]) => x === Mortoise[0] && y === Mortoise[1];
  const river = rivers.find(points => atLanding(points.at(-1)));
  assert.ok(river && coast.some(bank => bank.some(atLanding)));
  assert.ok(rivers.some(other => other !== river && other.some(([x, y]) =>
    Math.hypot(x - Camelot[0], y - Camelot[1]) < 150)));
  const [x, y] = river[0];
  assert.ok(ridges.some(ridge => ridge.some(([u, v]) => Math.hypot(u - x, v - y) < 60)));
  assert.equal(shores.geography.allEstimated, true);
  assert.match(shores.books[0].limits, /XV\.6.*Mortoise.*inference/);
});

test("Bors carries greetings from both families", () => {
  const { edges, unions } = kin.geography;
  assert.deepEqual(unions.map(({ partners, children = [], kind }) => [partners, children, kind]), [
    [["uther", "igraine"], ["arthur"], "marriage"],
    [["guenever", "arthur"], [], "marriage"],
    [["arthur", "margawse"], ["mordred"], "incest"],
    [["margawse", "lot"], ["gawaine", "agravaine", "gaheris", "gareth"], "marriage"],
    [["garlot", "nentres"], [], "marriage"],
    [["morgan", "uriens"], ["uwaine"], "marriage"],
  ]);
  const byKind = kind => edges.filter(e => e.kind === kind);
  assert.deepEqual(linksTo(byKind("parent"), "galahad"), ["elaine", "launcelot"]);
  assert.deepEqual(linksTo(byKind("parent"), "sister"), ["pellinore"]);
  assert.deepEqual(linksTo(byKind("kin"), "bors"), ["launcelot"]);
  assert.deepEqual(linksTo(byKind("bond"), "bors"), ["galahad", "percivale"]);
  assert.deepEqual(linksTo(byKind("foster"), "arthur"), ["ector"]);
  assert.deepEqual(linksTo(byKind("parent"), "bors"), ["elder"]);
  assert.deepEqual(linksTo(byKind("parent"), "lionel"), ["elder"]);
  assert.deepEqual(linksTo(byKind("parent"), "launcelot"), ["ban"]);
  assert.ok(edges.filter(e => ["galahad", "sister", "bors"].includes(e.to)).every(e => e.note.includes("Volume II")));
  for (const tie of [...edges, ...unions]) assert.match(tie.note, /^Volume II? · [IVX]+\.\d+.* · L\d+–\d+.* · .+/);
});

test("The two accounts of Lot’s death stay distinct and Mordred’s appointment is temporary", () => {
  const steps = index(kin.books[0].routes.flatMap(r => r.visits));
  assert.match(steps["feud/lot"].note, /Pellinore/);
  assert.match(steps["feud/denial"].note, /Balin/);
  assert.match(steps["rule/departure"].locator, /XX\.19/);
  assert.match(steps["rule/election"].note, /Launcelot’s burial/);
  assert.equal(steps["rule/election"].place, "Constantine");
  assert.deepEqual(kin.geography.nodes.filter(n => n.solid).map(n => n.id), ["launcelot", "percivale", "bors"]);
});

test("The braid spans both volumes and the shield passes across their break", () => {
  const chapters = require("../research/expansion-v5/malory.json").books.map(b => b.printed);
  assert.deepEqual([...new Set(time.geography.events.map(e => e.date.split(".")[0]))], chapters);
  assert.equal(events.challenge.t, events.shield.t + 1);
  assert.match(events.shield.locator, /Volume I · IX\.43/);
  assert.match(events.challenge.locator, /Volume II · X\.1/);
  assert.deepEqual(events.vagon.actors, ["gawaine", "launcelot", "galahad", "percivale", "bors"]);
  assert.deepEqual(linksTo(time.geography.links, "dover"), ["walls"]);
  assert.deepEqual(linksTo(time.geography.links, "vengeance"), ["fire"]);
  assert.match(events.barge.note, /cannot confirm/);
  assert.match(events.last.note, /Some English.*French/);
  for (const ribbon of time.geography.ribbons) {
    const scenes = time.geography.events.filter(e => e.actors.includes(ribbon.id));
    const route = time.books[0].routes.find(r => r.name === ribbon.label);
    assert.deepEqual(route.stops, scenes.map(e => e.name));
    assert.deepEqual(route.refs, [...new Set(scenes.flatMap(e => e.refs))]);
  }
});

test("The pursuing knights take different roads and the two accounts meet at sea", () => {
  assert.match(visits["shield/keys"].note, /drives seven brothers/);
  assert.match(visits["pursuit/castle"].note, /kill them all/);
  assert.equal(visits["shield/keys"].place, visits["pursuit/castle"].place);
  assert.equal(visits["rock/ship"].place, visits["brother/dawn"].place);
  assert.match(visits["rock/ship"].note, /inferred/);
  for (const route of shores.books[0].routes) {
    for (const [i, from] of route.stops.slice(0, -1).entries()) {
      assert.ok(shores.passages.some(p => p.from === from && p.to === route.stops[i + 1]));
    }
  }
});

test("Every chapter reference opens the right Gutenberg volume and every visit link resolves", () => {
  const { books: parts, chapters } = require("../research/expansion-v5/malory.json");
  const pg = n => `https://www.gutenberg.org/cache/epub/${n}/pg${n}`;
  function checkEntry(item, sources, leaf = false) {
    const { locator, refs, note } = item;
    assert.match(locator, /^Volume II? · [IVX]+\.\d+.* · L\d+–\d+/);
    const [volume, passage, lines] = locator.split(" · ");
    const num = volume === "Volume I" ? 1251 : 1252;
    const partsUsed = [...passage.matchAll(/([IVX]+)\./g)].map(m => parts.find(b => b.printed === m[1]));
    const anchors = leaf ? passage.match(/\d+/g).map(n => "chap" + (169 + Number(n))) :
      partsUsed.map(b => "part" + b.id.slice(1));
    assert.deepEqual(refs.map(r => sources[r]), [pg(num) + ".txt", ...anchors.map(a => pg(num) + "-images.html#" + a)]);
    assert.ok(partsUsed.every(b => b.source === "pg" + num));
    // A passage may carry several disjoint line ranges, even across books.
    let part;
    const cited = passage.split(", ").flatMap(piece => {
      if (piece.includes(".")) part = parts.find(b => b.printed === piece.split(".")[0]);
      const [a, b = a] = piece.split(".").at(-1).split("–").map(Number);
      return chapters.filter(c => c.book === part.id && Number(c.id.slice(-2)) >= a && Number(c.id.slice(-2)) <= b);
    });
    for (const line of lines.match(/\d+/g).map(Number)) {
      assert.ok(cited.some(c => line >= c.lines[0] && line <= c.lines[1]), locator + " at " + line);
    }
    assert.ok(note);
  }
  for (const view of [books, shores, time, kin]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    const { sources, routes, limits } = view.books[0];
    assert.equal(view.geography.sources[0], pg(1252) + ".txt");
    assert.equal(sources[0], pg(1252) + ".txt");
    if (view === kin) {
      // Only the pedigree needs these five collateral branches.
      const extra = ["04", "07", "12", "16", "19"].map(n => pg(Number(n) < 10 ? 1251 : 1252) + "-images.html#part" + n);
      assert.deepEqual([...sources, ...extra].sort(), [...view.geography.sources].sort());
    } else assert.deepEqual(sources, view.geography.sources);
    assert.ok(limits);
    for (const r of routes) {
      if (view === time) continue;
      assert.deepEqual(r.visits.map(v => v.place), r.stops);
      assert.deepEqual(r.refs, [...new Set(r.visits.flatMap(v => v.refs))]);
      for (const visit of r.visits) checkEntry(visit, sources);
    }
  }
  for (const item of Object.values(marks)) checkEntry(item, books.geography.sources, true);
  for (const item of [...time.geography.events, ...time.geography.links]) {
    checkEntry(item, time.geography.sources);
    assert.deepEqual(item.books, [books.title]);
  }
  for (const item of [...kin.geography.nodes, ...kin.geography.vignettes]) checkEntry(item, kin.geography.sources);
  for (const visit of Object.values(visits)) {
    for (const { hash } of visit.links || []) {
      const [sheet, kind, id] = hash.slice(1).split(/[?=]/);
      assert.equal(sheet, kind === "event" ? time.id : books.id);
      assert.ok((kind === "event" ? events : marks)[id]);
    }
  }
});
