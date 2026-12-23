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
  // A colour that the key does not explain is taken off a card, and left on a drawing.
  const [, , plain, drawn] = B.meaning([fire, ship, { mark: "card", box: [1, 1, 9, 9], title: "A letter", tint: "teal" }, { mark: "shape", path: "M0 0L1 1Z", fill: "teal", tint: "teal" }]);
  assert.equal(plain.tint, undefined);
  assert.equal(drawn.tint, "teal");
});

test("headings count right, and the plate never speaks of the screen", () => {
  const faults = (...marks) => B.misprints(marks).faults.join("\n");
  assert.match(faults(heading("Eight oaths")), /gives a number/);
  assert.match(faults(heading("Eight oaths", { counts: 7 })), /counts 8 and the board has 7/);
  assert.match(faults(heading("Two swords", { counts: ["eterne", "sixth"] }), { mark: "dot", id: "eterne", at: [1, 1] }), /counts sixth, which is not on the board/);
  assert.equal(faults(heading("Eight oaths", { counts: 8 })), "");
  assert.match(faults(heading("Switch readings in View to trace hidden threads")), /reader's screen/);
  assert.equal(faults(heading("A view of the harbour")), "");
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

const LAYOUT = {
  structure: "one sword passes along a ribbon", cartouche: [230, 130],
  marks: ({ item, chain }) => [
    ...B.custodyRibbon({ ...chain("cust-eterne", [[520, 160], [700, 150], [880, 170], [1060, 150], [1240, 170]].map((at) => ({ at, text: "" }))), tint: "gold" }),
    key({ text: "Oath", means: "oath", tint: "teal", shape: "circle" }), { mark: "dot", at: [200, 500], r: 6, means: "oath", label: "Alvit", ...item("oath-alvit") },
  ].map((m) => (m.mark === "key" ? { ...m, at: [80, 300] } : m)),
};
const group = loadSourceGroup("wizard-knight"), full = group.sheets["wizard-knight-oaths"];
const sheet = { ...full, tours: [], scope: { ...full.scope, item_ids: ["oath-alvit"], custody_chain_ids: ["cust-eterne"], system_ids: [] } };

test("a board is built from its sources, cited and opened", () => {
  const built = boardSheet(group, sheet, LAYOUT), dir = fs.mkdtempSync(path.join(os.tmpdir(), "board3-"));
  try {
    assert.equal(built.map.standard, 3);
    const oath = built.geography.spec.find((m) => m.id === "oath-alvit");
    assert.ok(oath.note && oath.locator && oath.refs.length && oath.tint === "teal" && !("means" in oath));
    const world = compile({ spec: writeBoard(dir, built) }).worlds[0];
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < 224 * 1024);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("a board that leaves a source out has to say why", () => {
  const more = { ...sheet, scope: { ...sheet.scope, item_ids: ["oath-alvit", "relic-eterne"] } };
  assert.throws(() => boardSheet(group, more, LAYOUT), /relic-eterne: Eterne/);
  assert.equal(boardSheet(group, more, { ...LAYOUT, omit: { "relic-eterne": "told by the ribbon" } }).report.omitted["relic-eterne"], "told by the ribbon");
  assert.throws(() => boardSheet(group, sheet, { ...LAYOUT, structure: undefined }), /which one picture/);
  assert.throws(() => boardSheet(group, sheet, { ...LAYOUT, marks: ({ chain }) => B.custodyRibbon(chain("cust-eterne", [[1, 1]])) }), /5 hands and the layout has 1 spots/);
});
