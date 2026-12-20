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
  for (const id of ["wizard-knight-worlds", "wizard-knight-mythgarthr"]) {
    const d = data(id + "/books/wk-01");
    const hound = route(d, "Gylf");
    assert.match(hound.note, /hound/);
    assert.match(route(d, "Old Man Toug").note, /guide/);
    assert.ok(!route(d, "Glennidam Household").members.includes("Gylf"));
    cited(d, hound, "The Knight (Tor Books, 2004), Chs. 10–14");
  }
  const g = timeline("wizard-knight");
  assert.ok(event(g, "wk-gylf").t < event(g, "wk-griffin-ascent").t);
  assert.doesNotMatch(event(g, "wk-skai-battles").note, /winning.*Gylf/);
});

test("the 2010 Sorcerer's House letters wheel and chronology separate correspondence from event time", () => {
  const g = data("sorcerers-house-letters/geography");
  const tl = timeline("sorcerers-house");
  const house = data("sorcerers-house/book-01");
  assert.doesNotMatch(JSON.stringify([g, tl, house]), /sixty-five|65[- ]letter|LXV|letters? [IVXL]+\b/i);
  const seal = g.spec.find((m) => m.id === "bax-seal");
  assert.ok(seal && seal.mark === "dot", "Bax stands at the center of the correspondence wheel");
  const letters = g.spec.filter((m) => /^l\d\d$/.test(m.id || ""));
  assert.equal(letters.length, 44);
  // Letters 1..43 sit radially around Bax’s central seal; Letter 44 stands outside the rim at 12 o'clock.
  for (const m of letters) {
    const n = Number(m.id.slice(1));
    assert.equal(m.locator, "Letter " + n);
    assert.equal(m.label, String(n), m.id + " carries its printed letter number on the badge");
    assert.ok(m.name.startsWith("Letter " + n + " · "), m.id + " name carries its number");
    assert.ok(m.refs.includes(0), m.id + " cites the edition");
    const dist = Math.hypot(m.at[0] - seal.at[0], m.at[1] - seal.at[1]);
    if (n <= 43) assert.ok(Math.abs(dist - 230) < 2, m.id + " lies on the correspondent rim");
    else assert.ok(dist > 280 && m.at[1] < seal.at[1] - 280, "Letter 44 stands outside the rim at 12 o'clock");
  }
  const georgeCords = g.spec.filter((m) => m.mark === "link" && Array.isArray(m.lens) && m.lens.includes("george") && (Array.isArray(m.from) || Array.isArray(m.to)));
  assert.equal(georgeCords.filter((l) => Array.isArray(l.from) && /^l\d\d$/.test(String(l.to))).length, 14, "14 outgoing cords from Bax to George");
  assert.equal(georgeCords.filter((l) => l.from === "l37" && Array.isArray(l.to)).length, 1, "1 lone incoming cord from George (#37) to Bax");
  // The deed chain and the duel keep their own letters; the trunk call is kept apart from the deed.
  assert.deepEqual(["deed-chain", "duel-chain", "who-signs"].map(id => {
    const { from, to } = g.spec.find((m) => m.id === id);
    return [from, to];
  }), [["l02", "l34"], ["l37", "l44"], ["l41", "l44"]]);
  assert.ok(g.spec.find((m) => m.id === "l02").refs.some(i => /Black House deed/.test(g.sources[i])), "the deed letter cites the deed page");
  assert.ok(g.spec.find((m) => m.id === "l24").refs.some(i => /Iron Mike/.test(g.sources[i])), "Shell’s report cites Iron Mike");
  assert.match(g.spec.find((m) => m.id === "silence").text, /challenge.*#?37/);
  // The closing letter stays disputed, and the Compiler’s Note is kept apart from it.
  const l44 = letters.find((m) => m.id === "l44");
  assert.match(l44.name, /Home! · Signed George/);
  assert.match(l44.note, /disputed/);
  const compiler = g.spec.find((m) => m.id === "compiler");
  assert.match(compiler.text, /p\. 299/);
  assert.match(compiler.note, /leaves Letter 44 open/);
  assert.ok(compiler.refs.some(i => /Compiler’s Note/.test(g.sources[i])));
  assert.match(g.spec.find((m) => m.id === "as-printed").text, /p\. 295 · the compiler prints it as George’s/);
  // Event chronology lives cleanly on the companion sorcerers-house-timeline sheet:
  // Lakeshore dinner (L23/25/26) clusters in story time before Shell’s L24 report, and L42 looks back to siege night L41.
  assert.ok(tl.events.length >= 44, "chronology covers all 44 letters and simultaneous nights");
  const e23 = event(tl, "sh-lakeshore"), e24 = event(tl, "sh-shell"), e25 = event(tl, "sh-mary"), e26 = event(tl, "sh-wolves");
  assert.ok(e24.t < e23.t && e23.t < e25.t && e25.t < e26.t, "Shell’s L24 flashback (−6 mos) precedes Lakeshore Night A (L23/25/26) in story time");
  assert.ok(e23.order < e24.order && e24.order < e25.order && e25.order < e26.order, "printed order preserves L23 < L24 < L25 < L26");
  const siege = event(tl, "sh-midnight-siege"), doris = event(tl, "sh-doris-return");
  assert.ok(doris.t < siege.t && doris.order > siege.order, "Doris’s L42 retrograde postscript precedes L41 in story time while printed after it");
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
