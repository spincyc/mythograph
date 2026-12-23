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
const layout = { bands: [{ id: "all", label: "Two houses" }], heroes: ["odo"], effort: 0.1, runs: 2 };
const build = (extra) => genealogySheet(group(), "holm-genealogy", { ...layout, ...extra });
function compiled(t, built) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-tree-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return compile({ spec: writeGenealogy(path.join(dir, built.id), built) }).worlds[0];
}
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
  assert.ok(built.report.dropped.people.some((p) => p.id === "friend"));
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
  const cut = build({ scope: { houses: ["holm"], people: ["ada"] } });
  assert.deepEqual(cut.geography.nodes.map((n) => n.id).sort(), ["ada", "bela", "carl", "odo"]);
  assert.deepEqual(cut.report.dropped.people.find((p) => p.id === "dora"), { id: "dora", why: "another lineage" });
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
