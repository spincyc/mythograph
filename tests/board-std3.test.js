// Boards drawn to standard 3: what their colours say, the structures they are built
// from, and a whole board made from its sources.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const B = require("../tools/kit/board");
const { emblemMarks } = require("../tools/kit/emblems");
const { boardSheet, writeBoard } = require("../tools/kit/sheets/board");
const { loadSourceGroup } = require("../tools/kit/source");
const engine = require("../engine/board");
const { compile } = require("../tools/data");
const { renderThumbSVG } = require("../tools/build");
const map = require("../atlas/cartography");

const key = (...items) => ({ mark: "key", at: [60, 60], items });
const heading = (text, more = {}) => ({ mark: "text", at: [700, 60], text, style: "heading", ...more });
const clean = (marks, about = {}) => assert.deepEqual(engine.faults(engine.read(marks, "board", 1).marks, about), []);
const opened = (id) => ({ id, name: id, note: "A note.", locator: "chapter 1" });

test("a colour follows what the key says it means", () => {
  const [, card] = B.meaning([key({ text: "Fire or wreck", means: "fire", tint: "red" }), { mark: "card", box: [100, 200, 200, 60], title: "The burning ship", means: "fire" }]);
  assert.equal(card.tint, "red");
  assert.equal(card.means, undefined, "the board never sees the field");
  const [drawnKey] = B.meaning([key({ text: "Fire", means: "fire", tint: "red" }), { mark: "dot", at: [1, 1], means: "fire" }]);
  assert.deepEqual(drawnKey.items, [{ text: "Fire", tint: "red" }]);
});

test("a colour that contradicts the key is refused", () => {
  // The review found a murder in the red that the key gave to fire and wreck.
  const fire = key({ text: "Fire or wreck", means: "fire", tint: "red" }), ship = { mark: "card", box: [1, 1, 90, 40], title: "The ship", means: "fire" };
  assert.throws(() => B.meaning([fire, ship, { mark: "card", box: [100, 200, 200, 60], title: "The murder", tint: "red" }]), /The murder is red, which the key reads as "Fire or wreck"/);
  assert.throws(() => B.meaning([fire, { ...ship, tint: "blue" }]), /is blue and means "Fire or wreck", which is red/);
  assert.throws(() => B.meaning([fire, ship, { mark: "card", box: [1, 1, 9, 9], title: "The fever", means: "sickness" }]), /"sickness", which the key does not have/);
  assert.throws(() => B.meaning([fire]), /nothing on the board means it/);
});

test("every coloured mark has a meaning, whatever kind of mark it is", () => {
  const fire = key({ text: "Fire or wreck", means: "fire", tint: "red" }), ship = { mark: "dot", at: [1, 1], means: "fire" };
  // The review coloured a drawing, a dot, a link and a sign, and all four passed.
  const stray = { shape: { mark: "shape", path: "M0 0L1 1Z", fill: "teal", tint: "teal", line: "none" }, dot: { mark: "dot", at: [9, 9], tint: "teal" }, link: { mark: "link", from: "a", to: "b", tint: "teal", label: "gave" }, text: { mark: "text", at: [9, 9], text: "The swap", tint: "teal" }, card: { mark: "card", box: [1, 1, 9, 9], title: "A letter", tint: "teal" } };
  for (const [name, m] of Object.entries(stray)) assert.throws(() => B.meaning([fire, ship, m]), /nothing says what teal means/, name);
  assert.throws(() => B.meaning([fire, ship, ...emblemMarks("sword", { at: [200, 200], size: 60, tint: "gold" })]), /nothing says what gold means/);
  // The oath dots stood in the colour of what was lost.
  assert.throws(() => B.meaning([fire, ship, { mark: "dot", at: [9, 9], tint: "red", name: "Alvit’s oath" }]), /Alvit’s oath is red, which the key reads as "Fire or wreck"/);
  assert.throws(() => B.meaning([key({ text: "Lost", means: "a", tint: "red" }, { text: "Blood", means: "b", tint: "red" }), { ...ship, means: "a" }, { ...ship, means: "b" }]), /gives red to both "Lost" and "Blood"/);
  // Ink is neutral, and a drawn part takes one meaning, or one for each of its colours.
  B.meaning([fire, ship, ...Object.values(stray).map((m) => ({ ...m, tint: "ink", ...(m.fill && { fill: "ink" }) }))]);
  const sword = B.meaning([fire, ship, key({ text: "Eterne", means: "eterne", tint: "gold" }), ...B.meant(emblemMarks("sword", { at: [200, 200], size: 60, tint: "gold" }), "eterne")]);
  assert.ok(sword.some((m) => m.tint === "gold") && sword.every((m) => !("means" in m)));
  B.meaning([key({ text: "Alive", means: "alive", tint: "blue" }, { text: "Dead", means: "dead", tint: "red" }), ...B.meant(B.roster({ volumes: [{ id: "one", title: "First" }], members: [{ title: "Aramis" }, { title: "Milady", leaves: "one", text: "at the block" }] }), { blue: "alive", red: "dead" })]);
  // A name printed in the colour explains it as well as a key does.
  const [name] = B.meaning([{ mark: "text", at: [9, 9], text: "Eterne", tint: "gold", explains: "eterne" }, { mark: "dot", at: [1, 1], means: "eterne" }]);
  assert.deepEqual(name, { mark: "text", at: [9, 9], text: "Eterne", tint: "gold" });
});

test("arrows that close a ring need a source that says it is one", () => {
  const cup = (from, to) => ({ mark: "link", from, to, label: "then" }), faults = (marks, more) => B.misprints(marks, more).faults.join("\n");
  const arc = [cup("able", "baki"), cup("baki", "svon"), cup("svon", "disiri")], closed = [...arc, cup("disiri", "able")];
  assert.equal(faults(arc), "");
  assert.match(faults(closed), /able to baki to svon to disiri to able close a ring/);
  assert.equal(faults(closed).split("\n").length, 1);
  assert.equal(faults(closed, { cycles: { able: "motif-round" } }), "");
  assert.equal(faults([{ ...cup("a", "b"), arrow: "both" }]), "");
});

test("headings count right, and the plate never speaks of the screen", () => {
  const faults = (...marks) => B.misprints(marks).faults.join("\n");
  assert.match(faults(heading("Eight oaths")), /gives a number/);
  // A bare number was only ever compared with the words beside it.
  assert.match(faults(heading("Eight oaths", { counts: 8 })), /bare number 8 in counts/);
  const dots = (...ids) => ids.map((id, i) => ({ mark: "dot", id, at: [i, 1] })), five = ["a", "b", "c", "d", "e"], gates = ["Skai", "Kleos"].map((text) => ({ mark: "text", at: [1, 1], text }));
  assert.match(faults(heading("Six relics", { counts: five }), ...dots(...five)), /counts 6 and the board has 5/);
  assert.match(faults(heading("Five relics", { counts: ["a", "a", "b", "c", "d"] }), ...dots(...five)), /counts a twice/);
  assert.equal(faults(heading("Five relics", { counts: five }), ...dots(...five)), "");
  // Both numbers of a heading are counted. The review printed eleven oaths at six gates.
  assert.match(faults(heading("Five oaths at six gates", { counts: five }), ...dots(...five), ...gates), /gives 2 numbers, and counts lists one of them/);
  assert.match(faults(heading("Five oaths at six gates", { counts: [five, ["Skai", "Kleos"]] }), ...dots(...five), ...gates), /counts 6 and the board has 2 for "six"/);
  assert.equal(faults(heading("Five oaths at two gates", { counts: [five, ["Skai", "Kleos"]] }), ...dots(...five), ...gates), "");
  assert.match(faults(heading("Two swords", { counts: ["eterne", "sixth"] }), { mark: "dot", id: "eterne", at: [1, 1] }), /counts sixth, which is not on the board/);
  assert.match(faults(heading("Switch readings in View to trace hidden threads")), /reader's screen/);
  assert.match(faults(heading("Pick a lens above to compare")), /reader's screen/);
  for (const plain of ["A view of the harbour", "The moon above the tower", "He grinds a lens"]) assert.equal(faults(heading(plain)), "", plain);
  assert.match(faults({ mark: "link", from: "a", to: "b" }), /does not say what it is/);
  assert.equal(faults(key({ text: "Handed on", line: "solid", tint: "gold", arrow: true }), { mark: "link", from: "a", to: "b", tint: "gold" }), "");
});

test("the title box keeps off the frame and its corners, and no card covers a sign", () => {
  const box = (title) => B.misprints([], { title }).faults.join("\n");
  assert.match(box([8, 60, 300, 120]), /runs through the left of the frame/);
  assert.match(box([24, 24, 300, 120]), /corner ornament/);
  assert.equal(box([60, 60, 300, 120]), "");
  const sign = Object.assign(emblemMarks("shield", { at: [200, 200], size: 60 })[0], opened("arms")), card = { mark: "card", box: [180, 180, 160, 60], title: "Over it" };
  assert.match(B.misprints([sign, card]).faults.join("\n"), /Over it is drawn over the sign of arms/);
  assert.deepEqual(B.misprints([card, sign]).faults, []);
});

test("a wall of like boxes is worth a look, and a true sequence is not", () => {
  const cards = Array.from({ length: 9 }, (_, i) => ({ mark: "card", id: `c${i}`, box: [60 + i * 130, 200, 120, 50], title: `Card ${i}` }));
  assert.match(B.misprints(cards).looks[0], /9 boxes of 120 by 50/);
  assert.deepEqual(B.misprints(cards, { sequences: cards.map((c) => c.id) }).looks, []);
});

test("each drawn structure prints cleanly", () => {
  clean(B.cardSpread({ at: [700, 200], cards: [{ title: "The Tower", emblem: "tower", ...opened("tower") }, { title: "Unturned", hidden: true }, { title: "The Moon", emblem: "moon" }] }));
  clean(B.gateRing({ gates: [{ title: "Skai", emblem: "crown", ...opened("skai") }, { title: "Kleos", emblem: "sun" }, { title: "Muspel", emblem: "flame", closed: true }], core: { title: "The Wood", emblem: "tree" } }));
  clean(B.custodyRibbon({ emblem: "sword", end: "lost", stops: [{ at: [200, 400], title: "The smith", ...opened("smith") }, { at: [500, 380], title: "The knight", text: "won at arms" }, { at: [800, 420], title: "The river" }] }));
  clean(B.tornTrunk({ halves: [{ title: "York", boughs: [{ title: "Edmund", emblem: "crown", ...opened("edmund") }, { title: "Anne", text: "died 1411" }] }, { title: "Lancaster", boughs: [{ title: "Harry", withered: true }] }] }));
  assert.throws(() => B.custodyRibbon({ stops: [{ at: [1, 1], title: "Alone" }] }), /two stops/);
  assert.throws(() => B.custodyRibbon({ end: "eaten", stops: [{ at: [1, 1], title: "a" }, { at: [90, 1], title: "b" }] }), /held, lost or given/);
  assert.throws(() => B.tornTrunk({ halves: [{ title: "York" }] }), /two halves/);
});

test("a roster counts its own dead", () => {
  const volumes = [{ id: "one", title: "First" }, { id: "two", title: "Second" }], members = [{ title: "Aramis", ...opened("aramis") }, { title: "Porthos", leaves: "two", text: "in the cave" }, { title: "Milady", leaves: "one" }];
  const marks = B.roster({ volumes, members }), words = marks.filter((m) => m.mark === "text").map((m) => m.text);
  clean(marks);
  assert.ok(words.includes("3 set out, 2 go on") && words.includes("2 set out, 1 go on"), words.join(", "));
  // Those who go first walk lowest, so that no one falls across another.
  const y = (name) => marks.find((m) => m.text === name).at[1];
  assert.ok(y("Milady") > y("Porthos") && y("Porthos") > y("Aramis"));
  assert.throws(() => B.roster({ volumes, members: [{ title: "Athos", leaves: "three" }] }), /not one of the volumes: one, two/);
});

test("a filled shape has three values in every style, and ink prints as ink", () => {
  const square = (x, more) => ({ mark: "shape", path: `M${x} 300L${x + 60} 300L${x + 60} 360L${x} 360Z`, ...more });
  const spec = [{ ...square(100, { fill: "red", tint: "red" }), ...opened("a") }, square(200, { fill: "red", line: "none", weight: 1 }), square(300, { fill: "red", line: "none", weight: 2 }), { mark: "rule", points: [[100, 500], [900, 500]], tint: "ink", weight: 2 }];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "board3-")), file = path.join(dir, "map.json");
  fs.writeFileSync(file, JSON.stringify({ version: 1, standard: 3, id: "values", title: "Values", name: "Values", author: "Nobody", category: "Literary & historical", geography: { chart: "diagram", archetype: "board", subtitle: "Three", cartouche: [1100, 800], sources: ["https://example.org/"], spec } }));
  try {
    const world = compile({ spec: file }).worlds[0];
    for (const style of ["parchment", "relief", "ink"]) {
      const { ground } = map.plate({ ...world, assets: { grain: "", font: "" } }, style), fills = [100, 200, 300].map((x) => ground.match(new RegExp(`<path d="M${x} 300[^>]*?fill="(#[^"]+)"`))?.[1]);
      assert.ok(fills.every(Boolean) && new Set(fills).size === 3, `${style}: ${fills}`);
      // The tint called ink once came out as the word true, which prints nothing.
      assert.match(ground.match(/<path d="M100 500[^>]*>/)[0], /stroke="#[0-9a-f]{3,6}"/i, style);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

const group = loadSourceGroup("wizard-knight"), full = group.sheets["wizard-knight-oaths"];
// The ribbon has a spot for each hand that the sources name, however many they come to be.
const hands = group.byId.custody_chains.get("cust-eterne").transitions.length + 1;
const spots = Array.from({ length: hands }, (_, i) => ({ at: [520 + (i * 720) / (hands - 1), i % 2 ? 150 : 170], text: "" }));
const LAYOUT = {
  structure: "one sword passes along a ribbon", cartouche: [230, 130],
  marks: ({ item, chain }) => [
    ...B.custodyRibbon({ ...chain("cust-eterne", spots), tint: "gold" }).map((m) => (m.tint === "gold" ? { ...m, means: "eterne" } : m)),
    { mark: "text", at: [440, 190], text: "Eterne", tint: "gold", explains: "eterne" }, key({ text: "Oath", means: "oath", tint: "teal", shape: "circle" }), { mark: "dot", at: [200, 500], r: 6, means: "oath", label: "Alvit", ...item("oath-alvit") },
  ].map((m) => (m.mark === "key" ? { ...m, at: [80, 300] } : m)),
};
const sheet = { ...full, tours: [], scope: { ...full.scope, item_ids: ["oath-alvit"], custody_chain_ids: ["cust-eterne"], system_ids: [] } };

test("a board is built from its sources, cited and opened", () => {
  const built = boardSheet(group, sheet, LAYOUT), dir = fs.mkdtempSync(path.join(os.tmpdir(), "board3-"));
  try {
    assert.equal(built.map.standard, 3);
    const oath = built.geography.spec.find((m) => m.id === "oath-alvit");
    assert.ok(oath.note && oath.locator && oath.refs.length && oath.tint === "teal");
    // The meaning stays in the file, so a colour changed there by hand no longer compiles.
    assert.equal(oath.means, "oath");
    const recoloured = structuredClone(built.geography.spec).map(({ entity_id: _, reveal: __, ...m }) => m); recoloured.find((m) => m.id === "oath-alvit").tint = "red";
    assert.throws(() => engine.read(recoloured, "board", built.geography.sources.length), /is red and means "Oath", which is teal in the key/);
    // One ribbon and one dot leave most of the plate bare, and the review will not have that.
    assert.throws(() => writeBoard(path.join(dir, "refused"), built), /was not written:[\s\S]*Bare ground/);
    assert.ok(!fs.existsSync(path.join(dir, "refused")));
    const say = console.error; let file; console.error = () => {};
    try { file = writeBoard(dir, built, { draft: true }); } finally { console.error = say; }
    const world = compile({ spec: file }).worlds[0];
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < 224 * 1024);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("a board that leaves a source out has to say why", () => {
  const more = { ...sheet, scope: { ...sheet.scope, item_ids: ["oath-alvit", "relic-eterne"] } };
  assert.throws(() => boardSheet(group, more, LAYOUT), /relic-eterne: Eterne/);
  assert.equal(boardSheet(group, more, { ...LAYOUT, omit: { "relic-eterne": "told by the ribbon" } }).report.omitted["relic-eterne"], "told by the ribbon");
  assert.throws(() => boardSheet(group, sheet, { ...LAYOUT, structure: undefined }), /which one picture/);
  assert.throws(() => boardSheet(group, sheet, { ...LAYOUT, marks: ({ chain }) => B.custodyRibbon(chain("cust-eterne", [[1, 1]])) }), new RegExp(`${hands} hands and the layout has 1 spots`));
});

test("a board says only what its sources say", () => {
  const said = (text, more = {}) => ({ ...LAYOUT, marks: (makers) => [...LAYOUT.marks(makers), { mark: "text", at: [700, 600], text, style: "caption", ...more }] }), build = (l) => boardSheet(group, sheet, l);
  // Each of these was printed.
  assert.throws(() => build(said("Able murders Disiri at the well")), /speaks of Disiri and has no source/);
  assert.throws(() => build(said("Able murders Disiri at the well", { source: "oath-alvit" })), /gives .*, which oath-alvit does not/);
  assert.throws(() => build(said("Alvit swears", { source: "oath-nobody" })), /which the sources do not have/);
  const changed = (change) => ({ ...LAYOUT, marks: ({ item, chain }) => LAYOUT.marks({ item, chain: (k, s) => chain(k, s.map((spot, i) => ({ ...spot, ...change[i] }))) }) });
  assert.throws(() => build(changed({ 2: { text: "murders his brother" } })), /stop 3 says "murders his brother", with words of which none is in it/);
  assert.throws(() => build(changed({ 2: { title: "Queen Disiri" } })), /stop 3 is called "Queen Disiri", and the sources call it/);
  // Plain words of the board's own pass, and the judge gets the list.
  const built = build(said("sworn and kept"));
  assert.ok(built.report.ownWords.includes("sworn and kept"));
  assert.ok(built.report.means.some((m) => m.means === "Oath" && m.source));
  assert.ok(build(said(group.byId.entities.values().next().value.name)));
});

test("a reason for leaving a thing out says something of it", () => {
  const more = { ...sheet, scope: { ...sheet.scope, item_ids: ["oath-alvit", "relic-eterne"] } };
  for (const why of ["x", "not needed here", "a minor item"]) assert.throws(() => boardSheet(group, more, { ...LAYOUT, omit: { "relic-eterne": why } }), /layout.omit needs a reason for each/, why);
  assert.deepEqual(boardSheet(group, more, { ...LAYOUT, omit: { "relic-eterne": "told by the ribbon" } }).report.leftOut, [{ why: "told by the ribbon", n: 1, of: ["Eterne"] }]);
});

test("a heading counts all of the kind that it names", () => {
  const ids = ["oath-alvit", "oath-able", "oath-idnn"], dots = ids.map((id, i) => ({ mark: "dot", id, at: [i, 1] })), faults = (text, counts) => B.misprints([heading(text, { counts }), ...dots]).faults.join("\n");
  assert.match(faults("Two oaths", ids.slice(0, 2)), /leaves oath-idnn uncounted/);
  assert.equal(faults("Three oaths", ids), "");
  assert.equal(faults("Two oaths of blood", ids.slice(0, 2)), "");
});
