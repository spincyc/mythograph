const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { compile } = require("../engine/spec");
const map = require("../atlas/cartography");
const genealogy = require("../atlas/render/genealogy");
const { genealogySheet, writeGenealogy } = require("../tools/kit/sheets/genealogy");

// A small group in the form loadSourceGroup gives, with two volumes.
function group() {
  const person = (id, name, house_id, refs, more) => ({ id, name, house_id, epithet: `Of ${house_id} hall`, kind: "person", certainty: "canonical", note: `${name} is known.`, locator: "Ch. 1", refs, ...more });
  const g = {
    group: "holm",
    manifest: { volumes: [{ work_id: "one", title: "One", order: 1 }, { work_id: "two", title: "Two", order: 2 }] },
    citations: { sources: { "c1": "https://example.org/1", "c2": "https://example.org/2" } },
    unitOf: new Map([["c1", { work_id: "one" }], ["c2", { work_id: "two" }]]),
    entities: {
      houses: [{ id: "holm", name: "House Holm", note: "The old house." }, { id: "vik", name: "House Vik", note: "The new house." }],
      entities: [
        person("odo", "Odo", "holm", ["c1"], { major: true }), person("ada", "Ada", "vik", ["c1"]), person("bela", "Bela", "holm", ["c1", "c2"]),
        person("carl", "Carl", "holm", ["c2"]), person("dora", "Dora", "vik", ["c2"]), person("erik", "Erik", "vik", ["c2"]), person("friend", "A Friend", "vik", ["c1"]),
      ],
      unions: [{ id: "u1", partner_ids: ["odo", "ada"], child_ids: ["bela", "carl"], kind: "marriage", certainty: "canonical", note: "They wed.", refs: ["c1"] }],
      relationships: [
        { id: "copy", from_id: "bela", to_id: "dora", kind: "clone", certainty: "canonical", note: "A copy.", refs: ["c2"] },
        { id: "made", from_id: "dora", to_id: "erik", kind: "creation", certainty: "inferred", note: "Made him.", refs: ["c2"] },
        { id: "kin", from_id: "bela", to_id: "carl", kind: "kin", certainty: "canonical", note: "Brothers.", refs: ["c2"] },
        { id: "bond", from_id: "erik", to_id: "odo", kind: "bond", certainty: "canonical", label: "Old comrades", note: "They fought side by side.", refs: ["c2"] },
        { id: "oath", from_id: "friend", to_id: "odo", kind: "oath", certainty: "canonical", note: "An oath.", refs: ["c1"] },
      ],
    },
    structures: {},
    sheets: {
      "holm-genealogy": {
        sheet_id: "holm-genealogy", group: "holm", title: "Holm", name: "The House of Holm", subtitle: "Two volumes", author: "A Writer", category: "Saga", scope: {},
        annotations: [{ id: "n", kind: "note", title: "The copy", text: "Dora is a copy of Bela, and Erik is her work." }],
        tours: [{ id: "tour", work_id: "one", name: "The founders", note: "From Odo to Bela.", refs: ["c1"], stops: ["odo", "bela"].map((id, i) => ({ id: "s" + i, entity_id: id, label: "Seen", locator: "Ch. 1", note: "Seen here.", refs: ["c1"] })) }],
      },
    },
  };
  const index = (l) => new Map((l || []).map((r) => [r.id, r]));
  g.byId = { volumes: new Map(g.manifest.volumes.map((v) => [v.work_id, v])), entities: index(g.entities.entities), systems_and_motifs: new Map(), events: new Map(), items: new Map() };
  return g;
}
const layout = { bands: [{ id: "all", label: "Two houses" }], heroes: ["odo"], omit: { friend: "Bound by an oath, and no kin of anyone" }, effort: 0.1, runs: 2 };
const build = (extra, change = () => {}) => {
  const g = group();
  change(g.entities, g);
  g.byId.entities = new Map(g.entities.entities.map((p) => [p.id, p]));
  return genealogySheet(g, "holm-genealogy", { ...layout, ...extra });
};
function compiled(t, built) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-tree-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  // Six people leave most of a plate bare, so the review would send this tree back.
  return compile({ spec: draft(path.join(dir, built.id), built) }).worlds[0];
}
const draft = (dir, built) => { const say = console.error; console.error = () => {}; try { return writeGenealogy(dir, built, { draft: true }); } finally { console.error = say; } };
const draw = (world, style = "parchment", opts = {}) => {
  const p = map.plate({ ...world, assets: { grain: "", font: "" } }, style, opts);
  return { ...p, svg: p.ground + p.labels };
};
const sizes = (svg) => [...svg.matchAll(/font-size="([\d.]+)"/g)].map((m) => +m[1]);

test("a sheet built from sources compiles and holds the type floor in every style", (t) => {
  const world = compiled(t, build());
  assert.equal(world.geography.standard, 3);
  for (const style of Object.keys(world.styles).filter((s) => s !== "relief")) {
    const { svg } = draw(world, style);
    assert.ok(sizes(svg).length > 12);
    assert.ok(Math.min(...sizes(svg)) >= 11, `${style} sets type at ${Math.min(...sizes(svg))}`);
    assert.doesNotMatch(svg, /NaN|undefined/);
  }
  const odo = draw(world).geom.nodes.find((n) => n.id === "odo");
  assert.ok(odo._rect.nameSize >= 13, "a major name is 13 or more");
});

test("company waits for focus, and says there what it is", (t) => {
  const built = build(), world = compiled(t, built), { geom, c, svg } = draw(world);
  const bond = geom.edges.find((e) => e.kind === "bond");
  assert.equal(bond.minZoom, 16);
  assert.ok(!svg.includes(bond.d), "the bond is not on the resting plate");
  const words = (node) => genealogy.buildPlateFocus(c, { geom, node: geom.nodes.find((n) => n.id === node) }).cmds;
  assert.ok(JSON.stringify(words("erik")).includes("Old comrades"));
  assert.ok(!JSON.stringify(words("bela")).includes("Old comrades"));
  // A tie the couple's own line shows is not drawn twice, and an oath alone puts no one on a tree.
  assert.equal(geom.edges.find((e) => e.kind === "kin").minZoom, 16);
  assert.deepEqual(built.report.dropped.people, [{ id: "friend", why: layout.omit.friend }]);
  assert.equal(built.report.people, 6);
});

test("the key explains each kind that is drawn, and no two kinds share a sign", (t) => {
  const { c, geom } = draw(compiled(t, build({ rest: ["bond"] })));
  const key = genealogy.activeLegendItems(c, geom), kinds = key.map((k) => k.kind || k.id);
  for (const label of ["child of", "married", "copy", "made by", "inferred"]) assert.ok(key.some((k) => k.label === label), `the key lacks ${label}: ${key.map((k) => k.label)}`);
  // The review found 12 bonds on one sheet with no sign and no entry.
  assert.ok(kinds.some((k) => String(k).includes("bond")) || key.some((k) => /bond|friend|compan/i.test(k.label)), key.map((k) => k.label).join());
  const signs = Object.entries(genealogy.PLATE_SIGN).map(([kind, s]) => [kind, s.s || s.t]).filter(([, s]) => s);
  assert.equal(new Set(signs.map(([, s]) => s)).size, signs.length, "every sign is its own");
  assert.equal(new Set(key.map((k) => k.label)).size, key.length);
});

test("the volume lens holds back what a later volume brings", (t) => {
  const world = compiled(t, build());
  assert.deepEqual(world.geography.dynamic.eras.map((e) => e.label), ["One", "Two"]);
  const { geom, svg } = draw(world, "parchment", { dynamicView: { mode: "era", era: "one", eraMode: "cumulative" } });
  const seen = (id) => geom.nodes.find((n) => n.id === id)._opacity ?? 1;
  assert.ok(seen("odo") > 0.9 && seen("dora") < 0.4);
  assert.ok(Math.min(...sizes(svg)) >= 11);
});

test("a tree can be cut by lineage or by volume, and says what it left out", () => {
  const cut = build({ omit: {}, scope: { houses: ["holm"], people: ["ada"], why: "Follows the house of Holm alone" } });
  assert.deepEqual(cut.geography.nodes.map((n) => n.id).sort(), ["ada", "bela", "carl", "odo"]);
  assert.deepEqual(cut.report.dropped.people.find((p) => p.id === "dora"), { id: "dora", why: "another lineage" });
  // 36 of 44 people once went this way without a word.
  assert.throws(() => build({ omit: {}, scope: { people: ["odo", "ada", "bela"] } }), /scope.people alone leaves out everybody else without a reason/);
  assert.throws(() => build({ omit: {}, scope: { houses: ["holm"] } }), /say in scope.why which lineage/);
  const first = build({ scope: { volumes: ["one"] } });
  assert.ok(first.geography.nodes.every((n) => ["odo", "ada", "bela"].includes(n.id)));
});

test("a title that a line would strike is refused, not printed", () => {
  const long = "A title so very long that it leaves no clear stretch of the rule anywhere between the many lines that come down through it to the row below, whatever is tried";
  assert.throws(() => build({ bands: [{ id: "a", label: "Elders", people: ["odo", "ada"] }, { id: "b", label: long, people: ["bela", "carl", "dora", "erik"] }] }), /runs through the title/);
});

test("the bends of a union are checked against its people", (t) => {
  const built = build(), u = built.geography.unions[0];
  assert.equal(u.drops.length, 2);
  u.drops.pop();
  assert.throws(() => compiled(t, built), /drops/);
});

test("a sheet without the standard keeps the renderer it had", (t) => {
  const built = build();
  delete built.map.standard;
  const { geom } = draw(compiled(t, built));
  assert.notEqual(geom.standard, 3);
});

// ── What the review of the first trees got past the builder ──────────────────

test("a name in the layout that the sources do not hold is refused", () => {
  // The skeptic put a ghost among the people of a band and among the heroes, and both were accepted.
  const slips = [
    { bands: [{ id: "all", label: "All", people: ["odo", "nobody"] }] }, { bands: [{ id: "all", label: "All", houses: ["nowhere"] }] }, { heroes: ["nobody"] }, { keep: ["nobody"] },
    { pins: { nobody: { x: 0.5 } } }, { families: ["nowhere"] }, { colors: { nowhere: "#112233" } }, { houseNames: { nowhere: "No House" } }, { scope: { people: ["nobody"] } },
    { scope: { houses: ["nowhere"] } }, { scope: { volumes: ["nine"] } }, { rest: ["friendship"] }, { focus: ["friendship"] }, { via: { nothing: [[1, 1]] } }, { join: { "made by": ["maker"] } },
    { omit: { ...layout.omit, nobody: "not in this book at all" } }, { composition: "fan", hub: "nobody" },
  ];
  for (const slip of slips) assert.throws(() => build(slip), /the layout names what the sources do not hold/, JSON.stringify(slip));
  assert.throws(() => build({ heroes: ["odo", "nobody"] }), /heroes: nobody/);
  assert.throws(() => build({ composition: "spiral" }), /there is no composition spiral/);
  assert.throws(() => build({ bands: [] }), /needs layout.bands/);
});

test("nobody is left out without a reason", () => {
  // 15 of 44 people once vanished from a tree, among them a main character, and only a report said so.
  assert.throws(() => build({ omit: {} }), /1 of 7 people have no tie at rest[\s\S]*friend: A Friend, who has only oath/);
  assert.throws(() => build({ omit: { friend: "minor" } }), /needs a reason for each person/);
  assert.throws(() => build({ omit: { friend: "not needed here" } }), /say something of the person\n  friend: "not needed here"/);
  assert.deepEqual(build().report.leftOut, [{ why: layout.omit.friend, n: 1, of: ["A Friend"] }]);
  assert.throws(() => build({ scope: { without: ["friend"] } }), /use layout.omit/);
  // Three honest ways out: a reason, a tie drawn at rest, or a place without a tie.
  assert.equal(build().report.people, 6);
  assert.equal(build({ omit: {}, rest: ["oath"] }).report.people, 7);
  assert.equal(build({ omit: {}, keep: ["friend"] }).report.people, 7);
});

test("descent that cannot be is refused, and doubt about it is not", () => {
  const born = (partner_ids, child_ids, more) => ({ id: "u2", partner_ids, child_ids, kind: "marriage", certainty: "canonical", note: "They wed.", refs: ["c1"], ...more });
  const tie = (kind, from_id, to_id, more) => ({ id: "more-" + from_id, from_id, to_id, kind, certainty: "canonical", note: "So it is told.", refs: ["c2"], ...more });
  assert.throws(() => build({}, (E) => E.unions[0].child_ids.push("odo")), /Odo is a child of his or her own marriage/);
  assert.throws(() => build({}, (E) => E.unions.push(born(["dora", "erik"], ["bela"]))), /Bela is born to Odo and Ada, and again to Dora and Erik/);
  assert.throws(() => build({}, (E) => E.relationships.push(tie("parent", "erik", "bela"))), /Bela has 3 parents by birth/);
  assert.throws(() => build({}, (E) => E.relationships.push(tie("parent", "bela", "odo"))), /is among his or her own forebears/);
  // Foster parents, a second story about a birth, and a loop in time are told, not refused.
  for (const honest of [tie("foster", "erik", "bela"), tie("parent", "erik", "bela", { certainty: "disputed" }), tie("time-loop", "bela", "odo")]) assert.ok(build({}, (E) => E.relationships.push(honest)));
});

test("the sign of a tie stands on the common trunk or on every arm", () => {
  // The review found one sign on one of two arms, so that the other arm told of a son.
  const card = (id, x, y) => ({ id, name: id, at: [x, y], w: 90, h: 34 });
  const plate = (stem) => genealogy.prepare({ standard: 3, houses: [], bands: [], unions: [], nodes: [card("a", 700, 200), card("b", 500, 400), card("c", 900, 400)],
    edges: [["b", 500], ["c", 900]].map(([to, x]) => ({ from: "a", to, kind: "ancestor", via: [[700, 217 + stem], [x, 217 + stem]] })) });
  const long = plate(60), short = plate(8), spots = (g) => new Set(g.edges.map((e) => String(e.mid)));
  assert.equal(spots(long).size, 1, "one sign where both still run together");
  assert.ok(long.edges[0].mid[0] === 700 && long.edges[0].mid[1] < 277, `the sign is at ${long.edges[0].mid}`);
  assert.equal(spots(short).size, 2, "a stem too short for a sign leaves one to each arm");
  assert.ok(Math.sign(short.edges[0].mid[0] - 700) !== Math.sign(short.edges[1].mid[0] - 700));
  for (const g of [long, short]) assert.deepEqual(genealogy.unsigned(g), []);
  for (const e of short.edges) e.mid = short.edges[0].mid;
  assert.deepEqual(genealogy.unsigned(short).map((e) => e.to), ["c"], "an arm that no sign stands on is found");
});

test("one function says which links are one figure", () => {
  const link = (from, to, kind, certainty) => ({ from, to, kind, certainty });
  assert.ok(genealogy.oneFigure(link("horn", "babbie", "foster"), link("horn", "krait", "adoptive")), "foster and adoptive are one sign");
  assert.ok(genealogy.oneFigure(link("a", "c", "parent"), link("b", "c", "biological")), "two parents of one child");
  assert.ok(!genealogy.oneFigure(link("a", "b", "parent"), link("a", "c", "ancestor")));
  assert.ok(!genealogy.oneFigure(link("a", "b", "parent"), link("a", "c", "parent", "disputed")));
  assert.ok(!genealogy.oneFigure(link("a", "b", "parent"), link("c", "d", "parent")));
});

const many = (E) => {
  const kinds = ["ancestor", "secret-parent", "divine", "composite", "reincarnation", "memory-transfer", "blood-imprint"];
  kinds.forEach((kind, i) => {
    E.entities.push({ ...E.entities[2], id: "p" + i, name: "Person " + "ABCDEFG"[i] });
    E.relationships.push({ id: "k" + i, from_id: "dora", to_id: "p" + i, kind, certainty: "canonical", note: "So it is told.", refs: ["c2"] });
  });
};
test("at most seven kinds of tie rest on the plate, and nobody is cut off for it", (t) => {
  // Two of the first four trees had keys of 13 and 17 entries.
  assert.throws(() => build({}, many), /the key would have 11 kinds of tie, and a reader can hold about 7/);
  const join = { "forebear or kin": ["ancestor", "kin"], "made by": ["creation", "eugenics"] }, alike = (E) => { many(E); for (const [i, kind] of ["ancestor", "ancestor", "divine", "eugenics", "eugenics"].entries()) E.relationships.find((r) => r.id === "k" + (i + 2)).kind = kind; };
  const built = build({ join }, alike), world = compiled(t, built), { c, geom } = draw(world);
  assert.ok(built.report.kinds.length <= 7, built.report.kinds.join());
  const key = genealogy.activeLegendItems(c, geom);
  assert.equal(key.filter((k) => k.label === "made by").length, 1);
  assert.equal(new Set(geom.edges.filter((e) => ["creation", "eugenics"].includes(e.kind)).map((e) => e._sign)).size, 1, "one word, one sign");
  assert.ok(built.report.joined.some((j) => j.line === "Dora, made by, Erik" && j.source === "Made him."), "each line under a shared word is set beside its source");
  // A kind that nobody depends on goes to focus by itself, and is told of there.
  const spare = build({ join }, (E) => { alike(E); E.relationships.push({ id: "extra", from_id: "p0", to_id: "p1", kind: "substitution", certainty: "canonical", note: "Took the place.", refs: ["c2"] }); });
  assert.deepEqual(spare.report.onFocus, ["substitution"]);
  assert.equal(spare.geography.edges.find((e) => e.kind === "substitution").minZoom, 16);
});

test("a tree whose ties mostly wait for a click is refused", () => {
  const company = (n) => (E) => { for (let i = 0; i < n; i++) E.relationships.push({ id: "company" + i, from_id: ["odo", "ada", "bela"][i % 3], to_id: ["carl", "dora", "erik"][i % 2 + 1], kind: "bond", certainty: "canonical", note: "Friends.", refs: ["c2"] }); };
  assert.throws(() => build({}, company(9)), /11 of 16 ties would not be on the plate until someone asks/);
  assert.equal(build({}, company(2)).report.inFocus, 4);
});

test("one work can be stacked, set face to face, or spread about one person", (t) => {
  const forms = {
    bands: {}, fan: { composition: "fan", hub: "bela", bands: undefined },
    facing: { composition: "facing", bands: [{ id: "holm", side: "left", label: "House Holm", people: ["odo", "ada", "bela", "carl"] }, { id: "vik", side: "right", label: "House Vik", people: ["dora", "erik"] }] },
  };
  const seen = {};
  for (const [form, extra] of Object.entries(forms)) {
    const built = build(extra), world = compiled(t, built), { geom, svg } = draw(world);
    assert.equal(world.geography.form.kind, form);
    assert.deepEqual(genealogy.unsigned(geom), []);
    assert.ok(Math.min(...sizes(svg)) >= 11 && !/NaN|undefined/.test(svg), form);
    assert.equal(built.report.crossings.length, 0, built.report.crossings.join());
    seen[form] = new Map(geom.nodes.map((n) => [n.id, n._rect]));
  }
  const { fan, facing } = seen, mid = fan.get("bela");
  assert.ok(Math.abs(mid.cx - 700) < 2, "the hub stands in the middle");
  assert.ok(facing.get("odo").cx < facing.get("bela").cx && facing.get("bela").cx < facing.get("dora").cx, "generations stand in columns");
  assert.ok(facing.get("dora").cx > 700 && facing.get("odo").cx < 700, "each house keeps its side");
  assert.throws(() => build({ composition: "facing" }), /side "left"/);
  assert.throws(() => build({ composition: "fan" }), /a fan needs a hub/);
});

test("in a fan the children of a couple hang from between the two", (t) => {
  const { geom } = draw(compiled(t, build({ composition: "fan", hub: "bela" }))), [u] = geom.unions;
  for (const s of u.childSegs) for (const p of u.partnerNodes) for (const [x, y] of s.pts.slice(1)) assert.ok(!(x > p._rect.x && x < p._rect.x + p._rect.w && y > p._rect.y && y < p._rect.y + p._rect.h));
  const [a, b] = u.partnerNodes.map((p) => p._rect);
  assert.ok(Math.hypot(u.at[0] - (a.cx + b.cx) / 2, u.at[1] - (a.cy + b.cy) / 2) < 60, "the knot is tied between them");
});

test("a word in the key is true of every kind it stands for", () => {
  // Both were built and written: "married or lovers" over a blood pact, and "tied to" over everything.
  assert.throws(() => build({ join: { "married or lovers": ["marriage", "blood-imprint"] } }, many), /“married or lovers” stands for .*which are not the same tie/);
  assert.throws(() => build({ join: { "tied to": ["marriage", "clone", "creation"] } }), /“tied to” stands for/);
  assert.throws(() => build({ join: { "lives on in": ["composite", "memory-transfer"] } }, many), /“lives on in” stands for/);
  assert.throws(() => build({ join: { "murdered by": ["creation"] } }), /“creation” is called “murdered by”/);
});

test("the key words that each group gives its own ties are honest", () => {
  // Five of six honest trees and timelines were refused for them.
  const { keyFaults } = require("../tools/review/joins"), { loadRegistry, loadSourceGroup } = require("../tools/kit/source");
  let seen = 0;
  for (const g of Object.keys(loadRegistry().groups)) for (const s of Object.values(loadSourceGroup(g).sheets)) if (s.key_labels) {
    seen++;
    assert.deepEqual(keyFaults(s.key_labels, { used: new Set(Object.keys(s.key_labels)), table: () => "", own: [s.key_labels] }), [], s.sheet_id);
  }
  assert.ok(seen > 0, "some group still names its ties in words of its own");
});

test("houses and titles say what the sources say", () => {
  assert.throws(() => build({ houseNames: { holm: "House Stark of Winterfell" } }), /holm: "House Stark of Winterfell", which the sources call "House Holm"/);
  assert.equal(build({ houseNames: { holm: "Holm" } }).geography.houses[0].name, "Holm");
  assert.throws(() => build({ name: "Dora, Daughter of Odo" }), /a title says who is whose kin/);
  assert.equal(build({ name: "Two Houses and a Copy" }).map.name, "Two Houses and a Copy");
});

test("a forebear lives before his heir, as far as the dates can tell", () => {
  const dated = (odo, bela) => (E) => { E.entities[0].dates = odo; E.entities[2].dates = bela; };
  assert.throws(() => build({}, dated("d. ~1243 A.S.", "b. ~336 A.S.")), /Odo \(d. ~1243 A.S.\) comes before Bela/);
  for (const [a, b] of [["~318–1248 A.S.", "b. ~336 A.S."], ["Late 17th c.", "Letters 17–41"], ["1240", "Late 20th–21st c."], ["d. ~347 A.S.", "b. ~336 A.S."], ["Age 41 (L1–44)", "300 yrs prior"], ["Year 0–2+ A.S.", "Year 1 A.S."]]) assert.ok(build({}, dated(a, b)), `${a} and ${b}`);
});

test("a tour that only names people is written, and a refused tree leaves nothing behind", (t) => {
  // The tours of two groups hold bare stops, so their trees could be built and never written.
  const bare = build({}, (E, g) => { g.sheets["holm-genealogy"].tours[0].stops = [{ entity_id: "odo" }, { entity_id: "bela" }]; }), [route] = Object.values(bare.books)[0].routes;
  assert.deepEqual([route.stops, route.visits], [["Odo", "Bela"], undefined]);
  assert.equal(compiled(t, bare).books[0].routes[0].stops.length, 2);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-tree-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  assert.throws(() => writeGenealogy(path.join(dir, "holm"), build()), /holm-genealogy was not written/);
  assert.deepEqual(fs.readdirSync(dir), []);
});

test("a note about someone who is not on the sheet is not printed", () => {
  const told = (text) => build({}, (E, g) => { g.sheets["holm-genealogy"].annotations[0].text = text; });
  assert.ok(told("Dora is a copy of Bela.").geography.annotations);
  assert.deepEqual(told("Dora is a copy of Bela, as A Friend swears.").report.unplaced, ["n"]);
});

test("the review finds a false belief in the key under its own sign", (t) => {
  // Two honest trees were refused: the key said "believed, but false" and the review looked for "kin".
  const { review } = require("../tools/review"), of = (certainty) => review(compiled(t, build({}, (E) => { Object.assign(E.relationships.find((r) => r.kind === "clone"), { certainty }); })), { full: true }).filter((f) => f.kind === "Not in the key");
  assert.deepEqual(of("canonical"), []);
  assert.deepEqual(of("false-belief"), []);
});
