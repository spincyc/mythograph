const assert = require("node:assert/strict");
const { test } = require("node:test");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const { roster } = require("../research/expansion-v7/water-margin.json");
const [board, marsh, succession, family] = require("./companion")(
  "water-margin", "water-margin", "water-margin-land", "water-margin-timeline", "water-margin-kin");
const marks = Object.fromEntries(board.geography.spec.filter(m => m.id).map(m => [m.id, m]));
const ranks = Object.values(marks).filter(m => m.id.startsWith("rank-"));
const { events, links } = succession.geography;
const event = id => events.find(e => e.id === id);

test("Water Margin · from the second chair to the head of the stone", () => {
  assert.equal(ranks.length, 108);
  assert.equal(ranks.filter(r => r.note.startsWith("Front")).length, 36);
  assert.equal(ranks.filter(r => r.note.startsWith("Back")).length, 72);
  for (const { rank, line, face, star, entry } of roster) {
    const m = ranks[rank - 1];
    assert.equal(m.id, "rank-" + rank);
    assert.equal(m.title, String(rank));
    assert.ok(m.note.toLowerCase().startsWith(face + " · " + star + entry + "."), rank);
    assert.ok(m.locator.startsWith("Ch. 70 · L" + line), rank);
    assert.match(m.note, /Appointment · .+\.$/);
    assert.match(m.locator, /Ch\. 70 · L168[2-7]\d(?:–168[2-7]\d)?$/);
    assert.equal(m.refs[0], 0);
    assert.ok(m.refs.slice(1).some(ref => board.geography.sources[ref].includes("Ch. 70 ·")));
  }
  assert.match(marks.second.title, /2 +Song Jiang/);
  assert.equal(marks["rank-1"].name, "Rank 1 · Song Jiang");
  assert.deepEqual(ranks.filter(m => m.line === "double").map(m => m.title), ["1", "3", "4"]);
  assert.equal(ranks.filter(m => m.shape === "round").length, 9);
  assert.equal(ranks.filter(m => m.shape === "box" && m.line !== "double").length, 27);
  assert.ok(!ranks.some(m => /Chao Gai/.test(m.name)));
  assert.match(marks.memorial.note, /main hall/);
  assert.match(marks["rank-45"].note, /神火將軍 to 神火將/);
  assert.match(marks["rank-16"].note, /Cavalry vanguard/);
  assert.match(marks["rank-102"].note, /west inn/);
  assert.equal(marks.change.from, "second");
  assert.equal(marks.change.to, "rank-1");
});

test("Water Margin · one beach, two visits by Song and a separate approach by Lu", () => {
  const reader = loadReader();
  const [lin, guest, returning, lu] = marsh.books[0].routes;
  assert.ok(lin.stops.includes("Jinsha beach") && returning.stops.includes("Jinsha beach"));
  assert.equal(guest.time, "Chapter 35");
  assert.equal(returning.time, "Chapter 40");
  assert.ok(!lu.stops.includes("Jinsha beach") && !lu.stops.includes("Tai’an"));
  assert.deepEqual(lu.stops.slice(-2), ["Below the barriers", "Hall of Loyalty"]);
  const choice = reader.findVisit(marsh, "lu/captive");
  assert.equal(choice.route, lu);
  const stop = choice.route.visits[choice.index];
  assert.equal(stop.place, "Below the barriers");
  assert.equal(stop.links[0].hash, "#water-margin?item=rank-2");
  checkRoute(reader, board, stop.links[0].hash, "rank-2");
  assert.match(marks["rank-2"].note, /Song kneels first.*a captive.*no proof of consent/);
  assert.match(lu.note, /Jinsha Ferry.*opposite shore/);
  const envoys = reader.findVisit(marsh, "envoys/leave").route;
  assert.deepEqual(envoys.stops.slice(-3), ["Gongsun’s home", "Master Luo", "Gongsun’s home"]);
  const jieyang = reader.findVisit(marsh, "jieyang/letter").route;
  assert.deepEqual(jieyang.stops.slice(-3), ["Mu estate", "Second ferry", "Jiangzhou"]);
  for (const route of marsh.books[0].routes) {
    assert.ok(route.stops.length >= 3);
    route.visits.forEach((v, i) => {
      assert.ok(v.locator && v.note && v.refs.length);
      if (i) assert.ok(marsh.passages.some(p => p.from === route.stops[i - 1] && p.to === v.place && p.via.length));
    });
  }
});

test("Water Margin · Chao’s terms come before the order on the stone", () => {
  const order = ["visitor", "second", "chao", "acting", "kneeling", "protest", "offer", "capture",
    "terms", "decline", "count", "reading", "first", "oath", "dream", "waking"];
  order.slice(1).forEach((id, i) => assert.ok(event(order[i]).t < event(id).t));
  assert.equal(event("acting").date, "Ch. 59");
  assert.equal(event("seal").narrativeRole, "prologue");
  assert.ok(event("fourth").t < event("admit").t && event("vacancy").t < event("host").t);
  assert.ok(event("offer").t < event("report").t && event("report").t < event("betrayal").t);
  assert.ok(event("release").t < event("capture").t);
  assert.ok(event("count").t < event("prayer").t && event("prayer").t < event("dig").t);
  assert.ok(links.some(l => l.from === "capture" && l.to === "terms"));
  const evidence = ["gold", "discover", "burn", "poem", "copy", "dispatch", "plaque", "answer", "imprint",
    "porter", "verdict", "rescue", "dictation", "report", "acrostic", "accused", "testimony", "reading"];
  evidence.slice(1).forEach((id, i) => assert.ok(event(evidence[i]).t < event(id).t));
  assert.match(event("dictation").note, /盧/);
  assert.match(event("acrostic").note, /蘆.*盧俊義反/);
  const stops = new Set(succession.books[0].routes.flatMap(r => r.stops));
  assert.deepEqual(stops, new Set(events.map(e => e.name)));
  assert.equal(event("dream").narrativeRole, "vision");
  assert.deepEqual(events.filter(e => e.kind === "death").map(e => e.id), ["chao"]);
  for (const e of [...events, ...links]) {
    assert.ok(e.locator && e.note);
    assert.deepEqual(e.books, ["Water Margin"]);
    assert.equal(e.refs[0], 0);
    const expected = [...new Set(e.locator.match(/Ch\. \d+ ·|Prologue ·/g))];
    assert.deepEqual(e.refs.slice(1).map(i => succession.geography.sources[i].match(/Ch\. \d+ ·|Prologue ·/)[0]), expected);
  }
  checkRoute(loadReader(), succession, "#water-margin-timeline?event=acting", "acting");
});

test("Water Margin · the family and the language of the oath", () => {
  const { nodes, edges, unions, vignettes } = family.geography;
  const children = id => edges.filter(e => e.from === id && e.kind === "parent").map(e => e.to);
  assert.deepEqual(children("father"), ["qing", "jiang"]);
  assert.deepEqual(children("song-mother"), ["jiang"]);
  assert.deepEqual(children("gongsun"), ["sheng"]);
  assert.deepEqual(children("mother"), ["kui", "da"]);
  assert.deepEqual(children("lei-mother"), ["heng"]);
  assert.deepEqual(children("yuqiao"), ["xiuying"]);
  const last = loadReader().findVisit(family, "theatre/heng-3");
  assert.equal(last.route.visits[last.index].place, "Lei Heng");
  assert.deepEqual(children("hu"), ["sanniang", "cheng"]);
  assert.deepEqual(children("zhu"), ["long", "tiger", "biao"]);
  assert.deepEqual(edges.filter(e => e.kind !== "parent").map(e => [e.from, e.kind, e.to]),
    [["father", "adoptive", "sanniang"], ["biao", "bond", "sanniang"]]);
  assert.deepEqual(unions.map(u => [u.kind, ...u.partners]), [["marriage", "sanniang", "wang"]]);
  assert.ok([...edges, ...unions].every(e => e.note.includes("Ch.")));
  for (const route of family.books[0].routes) for (const visit of route.visits) {
    assert.match(visit.locator, /^Ch\. \d+ · L\d+/);
    assert.ok(visit.refs.length > 1 && visit.refs.includes(0));
  }
  assert.match(nodes.find(n => n.id === "qing").epithet, /76/);
  assert.match(vignettes.find(v => v.name === "The oath").note, /Heaven and Earth/);
  checkRoute(loadReader(), family, "#water-margin-kin?node=jiang", "jiang");
  for (const view of [board, marsh, succession, family]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view), view.id);
  }
});
