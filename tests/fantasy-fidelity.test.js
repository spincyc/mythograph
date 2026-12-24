const test = require("node:test");
const assert = require("node:assert/strict");
const { loadSourceGroup } = require("../tools/kit/source");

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

test("Gylf and old man Toug join Able before his ascent to Skai", () => {
  const { byId } = loadSourceGroup("wizard-knight");
  const scene = (id) => byId.events.get(id);
  const people = (id) => scene(id).people.map((p) => p.entity_id);
  const guide = scene("wk-k-old-toug-guide"), dog = scene("wk-k-gylf-trade"), ascent = scene("wk-k-grengarm-skai");
  assert.ok(people(dog.id).includes("gylf") && people(dog.id).includes("bodachan_spokesman"));
  assert.ok(people(guide.id).includes("old_man_toug"));
  for (const e of [dog, guide]) {
    assert.ok(e.story_order < ascent.story_order, e.name);
    assert.ok(!people(ascent.id).includes(e === dog ? "gylf" : "old_man_toug"), e.name);
  }
  const land = data("wizard-knight-mythgarthr/books/wk-01");
  const { visits } = route(land, "Sir Able of the High Heart");
  const cave = visits.find((v) => /frees old man Toug/i.test(v.note));
  assert.ok(cave, "Able’s journey tells how he frees old man Toug");
  cited(land, cave, "Chapter 14");
  precedes(visits.map((v) => v.locator), cave.locator, scene("wk-k-griffin-offers").locator);
  assert.doesNotMatch(event(timeline("wizard-knight"), "wk-w-20yr-skai").note, /Gylf/);
});

test("the Sorcerer's House sheets separate the correspondence from the time of the events", () => {
  const { structures, byId } = loadSourceGroup("sorcerers-house");
  const doc = data("sorcerers-house-letters/book-01"), tl = timeline("sorcerers-house");
  assert.doesNotMatch(JSON.stringify([doc, tl, data("sorcerers-house/book-01")]), /sixty-five|65[- ]letter|LXV|letters? [IVXL]+\b/i);
  const order = route(doc, "In the compiler’s order").visits;
  const letters = structures.items.filter((x) => x.ext?.letter_number).sort((a, b) => a.ext.letter_number - b.ext.letter_number);
  assert.equal(letters.length, 44);
  assert.equal(order.length, letters.length);
  letters.forEach((letter, i) => {
    assert.match(order[i].locator, new RegExp("^Letter " + (i + 1) + ","), letter.name);
    assert.ok(order[i].refs.length, letter.name + " is cited");
  });
  // George writes one letter to Bax that nobody disputes. The last letter carries his name and goes to Millie.
  const from = (pair) => letters.filter((x) => x.name.includes(pair));
  assert.ok(from("Bax to George").length > 1);
  assert.deepEqual(from("George to Bax").map((x) => x.ext.letter_number), [37]);
  assert.match(letters.at(-1).name, /Signed George to Millie/);

  // Some letters look back: what Letter 24 and Letter 34 tell lies before what the letter in front of each has told.
  for (const [first, later] of [["sh-warped-lakeshore", "sh-iron-mike-greek"], ["sh-millie-photo", "sh-geas-motherhood"]]) {
    const [a, b] = [first, later].map((id) => byId.events.get(id));
    assert.ok(b.story_order < a.story_order && b.reading_order > a.reading_order, b.name);
    assert.ok(event(tl, later).readingOrder > event(tl, "sh-riverman-arrival").readingOrder, b.name);
  }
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
