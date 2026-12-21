const test = require("node:test");
const assert = require("node:assert/strict");

const data = (path) => require("../data/" + path + ".json");
const timeline = (id) => data(id + "-timeline/geography");
function volume(id, number) {
  const dir = id + "-timeline/";
  return data(dir + data(dir + "map").books[number - 1].replace(/\.json$/, ""));
}
const route = (doc, name) => doc.routes.find((r) => r.name === name);
const event = (doc, id) => doc.events.find((e) => e.id === id);
function cited(doc, record, fragment) {
  assert.ok(record.refs?.some((i) => doc.sources[i]?.includes(fragment)), record.name + " should cite " + fragment);
}
function precedes(stops, before, after) {
  assert.ok(stops.includes(before) && stops.indexOf(before) < stops.indexOf(after), before + " should precede " + after);
}

test("Kellhus leaves before the proclamation, in the prologue's second dated section", () => {
  const g = timeline("second-apocalypse");
  const start = event(g, "sa-kellhus-leaves");
  assert.match(start.date, /4109/);
  assert.ok(start.t < event(g, "sa-holy-war-called").t);
  assert.ok(g.links.some((l) => l.from === "sa-moenghus-exile" && l.to === start.id));
  const book = data("second-apocalypse/prince-01");
  const r = route(book, "Anasûrimbor Kellhus");
  assert.equal(r.stops[0], "Ishuäl");
  assert.match(r.time, /4109/);
  cited(book, r, "second-apocalypse.com");
  assert.equal(route(volume("second-apocalypse", 1), r.name).stops[0], start.name);
});

test("Linden recovers the Staff before her separate visit to Berek", () => {
  const g = timeline("covenant");
  const staff = event(g, "tc-staff-recovered");
  const visit = event(g, "tc-caesure-jump");
  assert.ok(staff.t < visit.t);
  assert.match(staff.date, /3,000/);
  assert.match(visit.note, /10,000/);
  cited(g, staff, "FatalRevenantWHGB");
  for (const [n, e] of [[7, staff], [8, visit]]) {
    const v = volume("covenant", n);
    assert.deepEqual(e.books, [v.title]);
    assert.ok(v.routes[0].stops.includes(e.name));
    assert.ok(route(v, "Linden Avery").stops.includes(e.name));
  }
  assert.doesNotMatch(JSON.stringify(volume("covenant", 8)), /Berek.*to recover the Staff/);
});

test("Saxif precedes the Duke’s voyage to the ancestral city", () => {
  const d = data("elric/elric-02");
  assert.match(d.limits, /Sailing to the Past adapts The Jade Man/);
  const city = "R'lin K'ren A'a";
  const party = route(d, "Voyage to R’lin K’ren A’a");
  assert.ok(party.members.includes("Duke Avan Astran"));
  for (const name of party.members) assert.ok(route(d, name).stops.includes(city));
  const g = timeline("elric");
  const gate = event(g, "el-saxif-gate");
  const jade = event(g, "el-jade-mans-eyes");
  assert.ok(gate.t < jade.t);
  cited(g, jade, "moorcography.org");
  precedes(volume("elric", 2).routes[0].stops, gate.name, jade.name);
});

test("Shiang distinguishes the published direction from the estimated intermediate stops", () => {
  const d = data("empire-of-salt/book-2-shiang");
  const party = route(d, "The Shiang Masters");
  assert.equal(party.members.length, 4);
  precedes(party.stops, "Shiang", "Darien");
  assert.match(d.limits, /intermediate stops.*estimates/);
  cited(d, party, "penguin.co.uk/books/");
});

test("The eve of Sen’s burial opens Jade War, sixteen months after Lan’s burial", () => {
  const g = timeline("green-bone");
  const funeral = event(g, "gb-kaul-sen-dies");
  const session = g.sessions.find((s) => s.eventId === funeral.id);
  assert.ok(session.t0 <= funeral.t && session.t1 >= funeral.t);
  assert.equal(session.name, funeral.name);
  assert.match(funeral.date, /16 months after Lan’s burial/);
  assert.match(funeral.note, /Heaven Awaiting Cemetery.*Widow’s Park.*next day/);
  assert.equal(volume("green-bone", 2).routes[0].stops[0], funeral.name);
  assert.equal(g.events.find((e) => e.books.includes("Jade War")).id, funeral.id);
  const tree = data("green-bone-genealogy/geography");
  const sen = tree.nodes.find((n) => n.name === "Kaul Sen");
  assert.match(sen.note, /eve of his funeral, sixteen months after Lan’s burial/);
  for (const [d, r] of [[tree, sen], [g, funeral]]) {
    cited(d, r, "bingebooks.com/book/jade-war");
  }
});

test("Gylf and Old Man Toug join Able before his ascent to Skai", () => {
  const landB1 = data("wizard-knight-mythgarthr/books/wk-01");
  const comp = route(landB1, "Gylf & Pouk — Trail of the Companion");
  assert.match(comp.note, /hound/);
  const gylfVisit = comp.visits.find((v) => /Gylf/.test(v.label) && /Bodachan|hound/i.test(v.note));
  assert.ok(gylfVisit, "Gylf’s Bodachan trade appears in Book 1");
  cited(landB1, gylfVisit, "The Knight (Tor Essentials omnibus, 2020), Chapter 11");
  const ableB1 = route(landB1, "Able — Bluestone to the Western Sea");
  const oldTougVisit = ableB1.visits.find((v) => /Old Man Toug/.test(v.note));
  assert.ok(oldTougVisit, "Old Man Toug appears before sea departure in Book 1");
  cited(landB1, oldTougVisit, "The Knight (Tor Essentials omnibus, 2020), Chapter 12");
  const g = timeline("wizard-knight");
  assert.ok(event(g, "wk-k-gylf-trade").t < event(g, "wk-k-grengarm-skai").t);
  assert.doesNotMatch(event(g, "wk-w-20yr-skai").note, /winning.*Gylf/);
});

test("the 2010 Sorcerer's House letters dossier and chronology separate correspondence from event time", () => {
  const g = data("sorcerers-house-letters/geography");
  const tl = timeline("sorcerers-house");
  const house = data("sorcerers-house/book-01");
  assert.doesNotMatch(JSON.stringify([g, tl, house]), /sixty-five|65[- ]letter|LXV|letters? [IVXL]+\b/i);
  const letters = g.spec.filter((m) => /^l\d\d$/.test(m.id || ""));
  assert.equal(letters.length, 44);
  for (const m of letters) {
    const n = Number(m.id.slice(1));
    assert.match(m.locator, new RegExp(`^Letter ${n},`), m.id + " carries its verified locator");
    assert.equal(m.title, "L" + n, m.id + " carries its printed letter number");
    assert.ok(m.name.startsWith("Letter " + n + " · "), m.id + " name carries its number");
    assert.ok(m.refs.length >= 1, m.id + " cites its Tor 2010 letter");
  }
  // Exact epistolary sender breakdown: 14 outgoing Bax->George letters vs. 1 lone uncontested incoming George->Bax (#37).
  const baxToGeorge = letters.filter((m) => m.name.includes("Bax to George"));
  assert.equal(baxToGeorge.length, 14, "14 outgoing letters from Bax to George");
  const georgeToBax = letters.filter((m) => m.name.includes("George to Bax"));
  assert.deepEqual(georgeToBax.map((m) => m.id), ["l37"], "only Letter 37 is indisputably from George to Bax");
  assert.match(g.spec.find((m) => m.id === "l02").note, /deed/);
  assert.match(g.spec.find((m) => m.id === "l24").note, /Iron Mike/);
  assert.match(g.spec.find((m) => m.id === "l37").note, /duel/);
  // The closing letter stays signed George & disputed, and the Compiler's Note stays separate from it.
  const l44 = letters.find((m) => m.id === "l44");
  assert.match(l44.name, /“Home” · Signed George/);
  assert.match(l44.note, /authorship is disputed/);
  const compiler = g.spec.find((m) => m.id === "u45-compiler");
  assert.match(compiler.locator, /pp\. 299–300/);
  assert.ok(compiler.refs.some((i) => /Compiler’s Note/.test(g.sources[i])));
  assert.ok(g.spec.some((m) => m.id === "u46-names"), "Significant Names glossary card is indexed separately");
  // Companion chronicle timeline separates Shell's L24 flashback, exposes L34 before L33, and synchronizes L41 & L42.
  assert.equal(tl.events.length, 40, "chronicle spans all 40 canonical events across 46 units");
  const e23 = event(tl, "sh-warped-lakeshore"), e24 = event(tl, "sh-iron-mike-greek"), eSplits = event(tl, "sh-return-splits");
  assert.ok(e24.t < e23.t && e23.t < eSplits.t, "Shell’s L24 flashback (−6 mos) precedes Lakeshore drive & split reports in story time");
  assert.ok(e23.readingOrder < e24.readingOrder && e24.readingOrder < eSplits.readingOrder, "readingOrder preserves L23 < L24 < L25–27");
  const e33 = event(tl, "sh-millie-photo"), e34 = event(tl, "sh-geas-motherhood");
  assert.ok(e34.t < e33.t && e34.readingOrder > e33.readingOrder, "L34 morning precedes L33 mail lag in story time while printed after it");
  const siege = event(tl, "sh-riverman-battle"), capture = event(tl, "sh-nicholas-capture");
  assert.ok(Math.abs(capture.t - siege.t) <= 2 && capture.readingOrder > siege.readingOrder, "Doris’s L42 postscript converges with L41’s battle while printed after it");
});

test("Flay returns from exile to face Swelter", () => {
  const g = timeline("gormenghast");
  const ban = event(g, "gh-flay-exiled");
  const duel = event(g, "gh-flay-swelter");
  assert.ok(ban.t < duel.t);
  precedes(route(volume("gormenghast", 1), "Mr. Flay").stops, ban.name, duel.name);
  const inner = route(data("gormenghast/gh-01"), "Mr. Flay");
  const outer = route(data("gormenghast-outer/out-01"), "Mr. Flay");
  precedes(inner.stops, "South-East Postern Gate", "Hall of Spiders");
  assert.equal(outer.stops.filter((x) => x === "Gormenghast Castle").length, 2);
});

test("Babel’s directory distinguishes the ringdom names from imagined architecture", () => {
  const d = data("babel/ringdoms-64");
  const levels = new Map(d.levels.map((r) => [r.level, r]));
  assert.equal(levels.size, 64);
  assert.equal(levels.get(9).name, "Euphydia");
  assert.equal(levels.get(50).name, "Norwid");
  assert.match(levels.get(50).summary, /Shipyard/);
  assert.equal(levels.get(55).name, "Chaffsward");
  assert.match(levels.get(55).summary, /55A/);
  assert.match(d.description, /Brahe/);
  assert.doesNotMatch(d.description, /27 canon/);
});
