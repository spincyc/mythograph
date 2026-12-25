// The engraved figures, the emblems and the scene pieces of the kit, and the plates
// that are built with them.
const test = require("node:test");
const assert = require("node:assert/strict");
const K = require("../tools/kit/shapes");
const P = require("../tools/kit/paths");
const S = require("../tools/kit/scene");
const E = require("../tools/kit/emblems");
const F = require("../tools/kit/figures");
const { paletteFor, GROUPS, contrast, PAPERS } = require("../tools/kit/palette");
const { cutawaySheet, misdrawn, beside, titleBox, clearTitle } = require("../tools/kit/sheets/cutaway");
const { loadSourceGroup } = require("../tools/kit/source");
const elevation = require("../atlas/render/elevation");
const labels = require("../atlas/render/labels");
const { structKinds, geometry } = require("../engine/geography");
const styles = require("../engine/styles").loadStyles();
const A = F.engraved;
const names = (choices) => (Array.isArray(choices) ? choices : Object.keys(choices));

const KINDS = ["masonry", "interior", "roof", "water", "glass", "metal", "facet", "shade", "glow", "pen"];
function sound(part, what) {
  assert.ok(part.structures.length > 3, `${what} is hardly drawn`);
  for (const s of part.structures) {
    assert.ok(KINDS.includes(s.kind), `${what}: kind ${s.kind}`);
    assert.ok(s.points.length > 2 && s.points.every((p) => p.length === 2 && p.every(Number.isFinite)), `${what}: bad points in a ${s.kind}`);
    if (s.tint) assert.match(s.tint, /^#[0-9a-f]{6}$/i, `${what}: tint ${s.tint}`);
  }
}
const box = (part) => { const pts = part.structures.flatMap((s) => s.points), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const outline = (part) => JSON.stringify(part.structures.map((s) => s.points.map((p) => p.map(Math.round))));

test("people stand in at least eight ways, and no two alike", () => {
  assert.ok(names(A.STANCES).length >= 8);
  const seen = new Set();
  for (const stance of names(A.STANCES)) { const p = A.cast(200, 300, { stance, scale: 3 }); sound(p, stance); seen.add(outline(p)); }
  assert.equal(seen.size, names(A.STANCES).length);
});

test("build, dress, head and weapon each change the figure", () => {
  const plain = outline(A.cast(0, 0, { scale: 3 }));
  for (const build of names(A.BUILDS).filter((b) => b !== "plain")) assert.notEqual(outline(A.cast(0, 0, { scale: 3, build })), plain, build);
  for (const dress of ["mail", "plate", "leathers", "robe", "gown", "rags", "furs"]) { const p = A.cast(0, 0, { scale: 3, dress }); sound(p, dress); assert.notEqual(outline(p), plain, dress); }
  for (const arm of names(A.ARMS)) sound(A.cast(0, 0, { scale: 3, arm }), arm);
  for (const head of names(A.HEADS)) sound(A.cast(0, 0, { scale: 3, head }), head);
  assert.throws(() => A.cast(0, 0, { stance: "loiter" }), /stand/);
  assert.throws(() => A.dragon(0, 0, { pose: "sulk" }), /soar/);
});

test("every large creature has three poses or more", () => {
  for (const [name, choices, draw] of [["dragon", A.DRAGONS, (pose) => A.dragon(500, 500, { pose })], ["serpent", A.SERPENTS, (pose) => A.serpent(500, 500, { pose })], ["saurian", A.SAURIANS, (pose) => A.saurian(500, 500, { pose })], ["horse", A.STEEDS, (gait) => A.steed(500, 500, { gait, scale: 2 })], ["hound", A.HOUNDS, (pose) => A.hound(500, 500, { pose, scale: 2 })], ["raven", A.RAVENS, (pose) => A.raven(500, 500, { pose })]]) {
    const poses = names(choices);
    assert.ok(poses.length >= 3, name);
    const seen = new Set(poses.map((pose) => { const p = draw(pose); sound(p, `${name} ${pose}`); return outline(p); }));
    assert.equal(seen.size, poses.length, `${name}: two poses are one drawing`);
  }
  sound(A.horseman(0, 0, { gait: "gallop", arm: "spear", scale: 2 }), "horseman");
  sound(A.throng(0, 0, { w: 160, n: 14, arms: "spears" }), "throng");
});

test("there are forty emblems or more, each in three values", () => {
  assert.ok(E.EMBLEMS.length >= 40);
  for (const name of "sword flame moon throne mask card crown raven hound dragon ship tower gate tree coin letter book wheel hand eye".split(" ")) assert.ok(E.EMBLEMS.includes(name), name);
  const renderer = require("../atlas/render/diagram-15-board");
  for (const name of E.EMBLEMS) {
    sound(E.emblem(name, { at: [100, 100], size: 90 }), name);
    const marks = E.emblemMarks(name, { at: [100, 100], size: 90, tint: "red" });
    const values = new Set(marks.map((m) => (m.fill === "ink" ? "ink" : m.line === "solid" ? "pale" : m.weight)));
    assert.ok(values.size >= 3, `${name} has the values ${[...values]}`);
    for (const m of marks) assert.ok(renderer.outline(m.path), `${name}: a board cannot read ${m.path.slice(0, 60)}`);
    const [x0, y0, x1, y1] = box(E.emblem(name, { at: [0, 0], size: 100 }));
    assert.ok(x0 > -60 && y0 > -64 && x1 < 60 && y1 < 64, `${name} leaves its square: ${[x0, y0, x1, y1].map(Math.round)}`);
  }
  assert.throws(() => E.emblem("stapler"), /There is/);
});

test("an emblem turned about its middle keeps its place", () => {
  const [x0, y0, x1, y1] = box(E.emblem("coin", { at: [50, 70], size: 80, turn: 30 }));
  assert.ok(Math.abs((x0 + x1) / 2 - 50) < 5 && Math.abs((y0 + y1) / 2 - 70) < 5);
});

test("a part becomes board marks that keep its light and dark", () => {
  const marks = E.boardFromPart(A.dragon(300, 300, { pose: "rear" }), { tint: "green" });
  assert.ok(marks.every((m) => m.mark === "shape" && ["green", "ink"].includes(m.fill || m.tint)));
  assert.ok(marks.some((m) => m.line === "solid") && marks.some((m) => m.weight === E.VALUE.mid) && marks.some((m) => m.weight === E.VALUE.deep));
});

test("a palette gives one hue to one person on every sheet", () => {
  for (const [name] of Object.entries(GROUPS)) assert.deepEqual(paletteFor(name, loadSourceGroup(name)).check(), [], name);
  // The review found Damien Vryce blue on the map and brown on the timeline.
  const cold = paletteFor("coldfire", loadSourceGroup("coldfire")), own = cold.tint("damien-vryce", { sheet: "coldfire" });
  assert.deepEqual(cold.audit("coldfire-timeline", { "damien-vryce": own }), []);
  assert.match(cold.audit("coldfire-timeline", { "damien-vryce": "#965c24" })[0], /damien-vryce #965c24/);
  assert.throws(() => cold.tint("nobody"), /nobody/);
  for (const o of cold.overrides) assert.ok(o.why, `the override of ${o.id} has no reason`);
  for (const style of Object.keys(PAPERS)) assert.ok(contrast(cold.inStyle("damien-vryce", style), PAPERS[style]) >= 4.5, style);
});

test("the shared outlines are whole", () => {
  for (const path of [P.circlePath(5, 5, 4), P.ellipsePath(5, 5, 4, 2), P.starPath(5, 5, 4, 2, 5), P.diamondPath(5, 5, 3, 4)]) assert.match(path, /^M[\d .\-A-Z]+Z$/);
  assert.ok(P.d(P.circle(10, 10, 5)).startsWith("M") && !/[a-z]/.test(P.d(P.circle(10, 10, 5))), "boards read capitals only");
});

test("strokes that share one shape are drawn apart, without the bridges between them", () => {
  const strokes = P.joined([[[0, 0], [4, 0], [4, 4]], [[10, 10], [14, 10], [14, 14]], [[20, 20], [24, 20], [24, 24]]]);
  const drawn = (standard) => elevation.prepare({ standard, structures: [{ kind: "pen", points: strokes }] }).structures[0].d;
  assert.equal(drawn(3).match(/M/g).length, 3);
  // A sheet that was published before keeps the path that it had.
  assert.equal(drawn(undefined).match(/M/g).length, 1);
  const square = { kind: "masonry", points: [[0, 0], [9, 0], [9, 9], [0, 9]] };
  assert.equal(elevation.prepare({ structures: [square] }).structures[0].d, "M0,0L9,0L9,9L0,9Z");
});

test("the ground, the water and the light of a scene are drawn and not boxed", () => {
  const land = S.terrain([[20, 500], [200, 440], [420, 520]], { foot: 700, tint: "#8a7a52", grass: "#5f7a3a" }), pond = S.pondOn([[20, 500], [120, 560], [260, 505]], 510, {});
  for (const [name, part] of Object.entries({ land, pond, cavern: S.cavern([[20, 300], [400, 290]], [[20, 400], [400, 410]], {}), rays: S.rays(300, 0, 200), pool: S.pool(100, 100, 40), air: S.atmosphere(["#f2dc9c", "#5f638c"]) })) {
    assert.ok(K.group(part).structures.length, name);
    assert.ok(K.group(part).structures.every((s) => s.points.flat().every(Number.isFinite)), name);
  }
  for (const s of K.group(land, pond).structures) assert.ok(s.points.length > 4 || s.kind !== "water", "water is a box");
});

const paper = { pen: "#2b1d12", fade: "#b9a06f", paper: "#f6ead0", stone: "#cbb98f", stoneShade: "#a8946a", interior: "#e8d9b5", sea: "#9fc0c4", layers: { sky: false } };
test("words are light on dark ground and dark on light, with a thin edge", () => {
  const plate = (tint) => ({ horizon: 960, structures: elevation.prepare({ standard: 3, structures: [{ kind: "facet", tint, points: [[0, 0], [900, 0], [900, 900], [0, 900]] }] }).structures });
  const night = elevation.letterTone(paper, plate("#141a2c"), [100, 100, 200, 120]), day = elevation.letterTone(paper, plate("#f2dc9c"), [100, 100, 200, 120]);
  assert.ok(night.dark && !day.dark);
  assert.ok(contrast(night.fill, "#141a2c") > 7 && contrast(day.fill, "#f2dc9c") > 7);
  // The review's complaint was a cream sticker 3.6 wide behind every name.
  for (const tone of [night, day]) assert.ok(tone.haloWidth < 2 && tone.haloOpacity < 1);
  assert.ok(contrast(night.halo, "#141a2c") < 1.5, "the edge of light words is as dark as the ground");
});
test("in ink, words on middle grey are light, and the lines of one caption share a tone", () => {
  const ink = styles.elevation.ink, plate = (...facets) => ({ horizon: 960, structures: elevation.prepare({ standard: 3, structures: facets.map(([tint, y0, y1]) => ({ kind: "facet", tint, points: [[0, y0], [900, y0], [900, y1], [0, y1]] })) }).structures });
  const at = [100, 100, 200, 120], under = (tint) => elevation.letterTone(ink, plate([tint, 0, 900]), at);
  assert.ok(under("#4a4a4a").dark && !under("#ffffff").dark);
  const places = geometry({ standard: 3, geography: { chart: "elevation" }, places: { titles: { "one two three": { at: [300, 300], size: 16, kind: "plain", wrap: 6 } } } }, "tone").places;
  const geom = plate(["#20242c", 0, 303], ["#ffffff", 303, 900]), lines = Object.defineProperty([], "_letter", { value: (c, box) => elevation.letterTone(c, geom, box) });
  const set = labels.layout(ink, places, undefined, 1, { lines }).titles;
  assert.ok(set.length > 1 && new Set(set.map((t) => t.st.fill)).size === 1, `${set.map((t) => t.st.fill)}`);
});

test("a cutaway with the faults of the review is refused", () => {
  const data = { name: "A sheet", title: "A book", author: "Someone" }, rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const wrong = misdrawn({
    data,
    geography: { structures: [{ kind: "water", points: rect(100, 500, 400, 80) }, { kind: "foundation", points: rect(600, 600, 500, 60) }], cartouche: [60, 60], axis: {}, scale: { label: "Not to scale" } },
    places: { settlements: { "The Gate": { at: [310, 310] }, "The Hall": { at: [702, 270] } } }, things: [{ name: "The Gate", box: [300, 300, 40, 60] }],
    figures: [{ name: "Valfather", look: ["horned helm"], at: [700, 304], height: 58 }, { name: "Tiny", look: ["a long sword"], height: 12 }, { name: "Setr", look: ["blue"], height: 60, beast: "dragon", pose: "soar" }, { name: "Grengarm", look: ["black"], height: 60, beast: "dragon", pose: "soar" }],
  }).join("\n");
  for (const fault of [/the water at .* plain rectangle/, /the ground at .* plain rectangle/, /marker of The Gate stands on the thing/, /not to scale and carries a scale bar/, /title box runs through the frame/, /marker of The Hall stands on Valfather/, /Tiny is 12 units high/, /Grengarm and Setr are the same drawing/]) assert.match(wrong, fault);
  // A cellar floor inside a listed building may be a rectangle.
  assert.deepEqual(misdrawn({ geography: { structures: [{ kind: "foundation", points: rect(600, 600, 500, 60) }] }, buildings: [[590, 400, 520, 270]] }), []);
  const { at } = beside([300, 300, 40, 60], "right");
  assert.ok(at[0] > 340, "the marker is beside the thing");
  const [x, y] = titleBox(clearTitle([60, 60], data), data);
  assert.ok(x >= 34 && y >= 34);
});

test("ground that is cut off, bare slabs, stamped icicles and small type are refused", () => {
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], of = (structures, more) => misdrawn({ geography: { structures }, ...more }).join("\n");
  const drawn = (...parts) => K.group(...parts).structures;
  // The shore of the review stopped at x 930 as if cut with a knife.
  const cut = S.terrain([[930, 660], [980, 648], [1034, 636], [1112, 590], [1196, 592]], { foot: [[930, 700], [1090, 694], [1196, 612]] });
  assert.match(of(drawn(cut)), /upright cut \d+ high at 930/);
  // The same shore, running out to a thin edge, or carried on by the next slope, is right.
  assert.equal(of(drawn(S.terrain([[846, 711], [930, 676], [1034, 636], [1112, 590], [1196, 592]], { foot: [[846, 713], [1090, 696], [1196, 604]] }))), "");
  assert.equal(of(drawn(cut, S.terrain([[840, 640], [900, 650], [990, 655]], { foot: [[840, 720], [990, 712]] }))).includes("at 930"), false);
  assert.equal(of(drawn(S.terrain([[14, 600], [700, 560], [1386, 610]], { foot: 940 }))), "", "the edge of the plate may be upright");
  // A great wall is upright too, and stands in buildings.
  assert.match(of([{ kind: "facet", tint: "#8a7a52", points: rect(300, 500, 420, 90) }]), /bare rectangle/);
  assert.equal(of([{ kind: "facet", tint: "#8a7a52", points: rect(300, 500, 420, 90) }], { buildings: [[300, 480, 420, 120]] }), "");
  const stamped = K.times(9, (i) => ({ kind: "facet", tint: "#a9cbe0", points: [[200 + i * 90, 850], [203 + i * 90, 870 + (i % 4) * 5], [206 + i * 90, 850]] }));
  assert.match(of(stamped), /9 spikes hang in a row at 850/);
  const roof = S.broken([[10, 868], [640, 844], [1390, 854]], { rough: 9, seed: 31 }), ice = drawn(S.icicles(roof, { floor: [[10, 930], [1390, 932]], n: 14, keep: [[500, 770]] }));
  assert.ok(ice.length && ice.every((s) => s.points.flat().every(Number.isFinite)));
  assert.ok(ice.flatMap((s) => s.points).every(([x]) => x < 512 || x > 758), "it keeps off the throne");
  assert.equal(of(ice), "");
  assert.match(misdrawn({ geography: { structures: [] }, places: { titles: { "Positions estimated": [1200, 160, 0, 7.9, "plain"] } } }).join(), /set at 7.9; nothing on a plate is smaller than 11/);
});

// The view of a real sheet, for a throwaway one. The captions of the real sheet do not stand on it, so neither does what they tell.
function worldsView() {
  const group = loadSourceGroup("wizard-knight"), view = group.sheets["wizard-knight-worlds"], { tells: _, ...wording } = view.wording;
  return { ...group, sheets: { ...group.sheets, "wizard-knight-worlds": { ...view, wording } } };
}

test("a cutaway takes its names from the sources, and a look that they do not give is refused", () => {
  const group = worldsView(), places = Object.fromEntries(group.sheets["wizard-knight-worlds"].scope.place_ids.map((id, i) => [id, { at: [80 + (i % 9) * 130, 240 + Math.floor(i / 9) * 130] }]));
  const layout = { scene: S.terrain([[14, 600], [700, 560], [1386, 610]], { foot: 940 }), cartouche: [1200, 100], places, scale: "Not to scale" };
  const built = cutawaySheet(group, "wizard-knight-worlds", { ...layout, figures: [{ entity: "valfather", look: ["horned helm"], at: [700, 560], height: 50 }] });
  assert.equal(built.map.standard, 3);
  // The title piece is drawn, in type that can be read on paper.
  assert.equal(built.geography.cartouche, undefined);
  const said = Object.entries(built.places.titles);
  assert.ok(said.some(([t]) => /estimated/i.test(t)) && said.some(([t]) => /not to/i.test(t)));
  for (const [t, { size = 13 }] of said) assert.ok(size >= 11, `${t} is set at ${size}`);
  assert.equal(built.report.places, Object.keys(places).length);
  assert.ok(built.report.figures[0].locator, "the look carries its place in the book");
  assert.throws(() => cutawaySheet(group, "wizard-knight-worlds", { ...layout, figures: [{ entity: "valfather", look: ["purple moustache"], at: [700, 560], height: 50 }] }), /purple moustache/);
  assert.throws(() => cutawaySheet(group, "wizard-knight-worlds", { ...layout, figures: [{ entity: "valfather", look: ["horned helm"] }] }), /needs at, the ground under its feet/);
  const caption = (c) => cutawaySheet(group, "wizard-knight-worlds", { ...layout, captions: [{ at: places["niflheim-ice-throne"].at, ...c }] });
  assert.equal(caption({ text: "Escan kneels and Able stands", source: "wk-w-down-niflheim" }).report.proofs[0].source, "wk-w-down-niflheim");
  assert.throws(() => caption({ text: "Escan kneels" }), /does not say where it comes from/);
  assert.throws(() => caption({ text: "Ninety giants kneel", source: "wk-w-down-niflheim" }), /the number 90/);
  const { [Object.keys(places)[0]]: _, ...fewer } = places;
  assert.throws(() => cutawaySheet(group, "wizard-knight-worlds", { ...layout, places: fewer }), new RegExp(Object.keys(places)[0]));
});

test("a cutaway knows its figures by the drawing, and not by what the layout says of them", () => {
  const { drawnIn, engraved: F } = require("../tools/kit/figures"), K = require("../tools/kit/shapes");
  // Moved and turned round again after it was drawn, as in every real scene.
  const man = K.place(F.cast(0, 0, { scale: 3 }), 700, 500, { flip: true }), [d] = drawnIn(K.group(man)), [x, y, w, h] = d.box, chest = [Math.round(x + w / 2), Math.round(y + h * 0.4)];
  assert.ok(d.what === "person" && h > 20 && !JSON.stringify(man).includes("person"), "nothing of it goes to the file");
  const of = (more) => misdrawn({ geography: { structures: [] }, drawn: [d], ...more }).join("\n"), who = { name: "Sir Michael", look: ["bright armor"], at: [700, 500] };
  // A marker stood on a face, and nothing was said because the figure was not declared.
  assert.match(of({ places: { settlements: { Kleos: { at: chest } } } }), /the marker of Kleos stands on the person drawn at/);
  assert.equal(of({ places: { settlements: { Kleos: { at: [x + w + 20, chest[1]] } } } }), "");
  assert.equal(of({ figures: [{ ...who, height: Math.round(h) }] }), "");
  assert.match(of({ figures: [{ ...who, height: Math.round(h * 0.45) }] }), /Sir Michael is given as \d+ units high, and the person drawn there is/);
  assert.match(of({ figures: [{ ...who, at: [200, 200], height: Math.round(h) }] }), /no figure is drawn there/);
  const spots = { settlements: { "Niflheim Ice Throne": { at: [600, 890] }, "Elysion Zenith": { at: [700, 40] } } };
  assert.equal(of({ places: spots, worlds: { "1 · Elysion": 52, "7 · Niflheim": 900 } }), "");
  assert.match(of({ places: spots, worlds: { "1 · Niflheim": 52, "7 · Elysion": 900 } }), /"1 · Niflheim" stands at 52, and another world is nearer to Niflheim Ice Throne/);
});

test("the words on a cutaway are names of places, or captions beside their own", () => {
  const group = worldsView(), ids = group.sheets["wizard-knight-worlds"].scope.place_ids, places = Object.fromEntries(ids.map((id, i) => [id, { at: [80 + (i % 9) * 130, 240 + Math.floor(i / 9) * 130] }]));
  const build = (more) => cutawaySheet(group, "wizard-knight-worlds", { scene: S.terrain([[14, 600], [700, 560], [1386, 610]], { foot: 940 }), cartouche: [1200, 100], places, ...more });
  assert.throws(() => build({ titles: { "Here Able kills Kulili": [640, 730, 0, 12, "plain"] } }), /no place of the sources is called "Here Able kills Kulili"/);
  assert.ok(build({ titles: { "Aelfrice Sea": [640, 730, 0, 12, "sea"] } }).places.titles["Aelfrice Sea"]);
  const said = { text: "Escan kneels and Able stands", source: "wk-w-down-niflheim" }, [x, y] = places["niflheim-ice-throne"].at;
  assert.throws(() => build({ captions: [{ ...said, at: [x > 700 ? 60 : 1340, y] }] }), /units from Niflheim, where wk-w-down-niflheim happens/);
  const built = build({ captions: [{ ...said, at: [x, y] }] });
  assert.equal(built.places.ids[said.text], said.source, "the judge is asked about it");
  const { [ids[0]]: _, ...fewer } = places;
  assert.throws(() => build({ places: fewer, omit: [ids[0]] }), /layout.omit needs a reason/);
  assert.throws(() => build({ places: fewer, omit: { [ids[0]]: "not needed" } }), /layout.omit needs a reason/);
  assert.ok(build({ places: fewer, omit: { [ids[0]]: "The gate stands on the sheet of the voyage" } }));
});
