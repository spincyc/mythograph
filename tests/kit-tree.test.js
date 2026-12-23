const test = require("node:test");
const assert = require("node:assert/strict");
const { arrange, findRoom } = require("../tools/kit/tree");
const { auditLinks, routeGutter } = require("../tools/kit/route-links");
const { prepare, plateKind } = require("../atlas/render/genealogy");

// A royal house of three generations with a rival house beside it.
const people = [
  ["odo", "Odo the Elder", "a"], ["ada", "Ada of Holm", "a"], ["rolf", "Rolf", "b"], ["ingrid", "Ingrid", "b"],
  ["bela", "Bela", "a"], ["carl", "Carl", "a"], ["dora", "Dora", "a"], ["edda", "Edda", "b"], ["finn", "Finn", "b"],
  ["gerd", "Gerd", "a"], ["hugo", "Hugo", "b"], ["ivo", "Ivo", "b"],
].map(([id, name, house]) => ({ id, name, house, epithet: `Of the house of ${house}` }));
const unions = [
  { id: "u1", partners: ["odo", "ada"], children: ["bela", "carl", "dora"], kind: "marriage" },
  { id: "u2", partners: ["rolf", "ingrid"], children: ["edda", "finn"], kind: "marriage" },
  { id: "u3", partners: ["carl", "edda"], children: ["gerd", "hugo"], kind: "marriage" },
];
const links = [
  { id: "l1", from: "odo", to: "hugo", kind: "clone" },
  { id: "l2", from: "finn", to: "ivo", kind: "parent" },
  { id: "l3", from: "dora", to: "ivo", kind: "adoptive" },
];
const bands = [{ id: "all", label: "Three generations" }];
const lay = (extra = {}) => arrange({ people, unions, links, bands, effort: 0.15, runs: 2, ...extra });

function audit(laid) {
  const geom = prepare({ standard: 3, houses: [], nodes: laid.nodes.map((n) => ({ ...n, house: undefined })), unions: laid.unions, edges: laid.edges, bands: laid.bands });
  const lines = [
    ...geom.unions.flatMap((u) => [...u.partnerSegs, ...u.childSegs].map((s) => ({ key: u._key, name: u.id, own: [...u.partners, ...(u.children || [])], pts: s.pts }))),
    ...geom.edges.map((e) => ({ key: [e.from, plateKind(e.kind), e.certainty || "canonical"].join("|"), name: e.id, own: [e.from, e.to], pts: e.pts })),
  ];
  return { geom, ...auditLinks(lines, geom.nodes.map((n) => ({ id: n.id, name: n.name, x: n._rect.x, y: n._rect.y, w: n._rect.w, h: n._rect.h }))) };
}

test("the audit finds a link that lies on a line of descent", () => {
  // The review's case: a guest's link came down on the son's own line for 78 units,
  // so the son read as the guest's child.
  const descent = { key: "union", name: "the line of Martha and Zwart", own: ["martha", "zwart", "baxter"], pts: [[700, 300], [776, 300], [776, 398]] };
  const guest = { key: "ambrosius|bond", name: "the line from Ambrosius to Baxter", own: ["ambrosius", "baxter"], pts: [[860, 320], [776, 320], [776, 398]] };
  const found = auditLinks([descent, guest]);
  assert.equal(found.overlaps.length, 1);
  assert.match(found.overlaps[0], /Martha and Zwart and the line from Ambrosius/);
  // Brothers and sisters share a stem on purpose.
  assert.deepEqual(auditLinks([descent, { ...guest, key: "union" }]).overlaps, []);
});

test("the audit finds a link behind a stranger's card, and not one at its own", () => {
  const box = { id: "tory", name: "Tory", x: 100, y: 100, w: 80, h: 40 };
  const line = { key: "k", name: "the line", own: ["eric"], pts: [[140, 40], [140, 220]] };
  assert.equal(auditLinks([line], [box]).pierced.length, 1);
  assert.equal(auditLinks([{ ...line, own: ["tory"] }], [box]).pierced.length, 0);
});

test("a gutter orders its lanes so that nested links do not cross", () => {
  const at = (side, x) => ({ side, x });
  const nets = [
    { id: "outer", pins: [at("foot", 100), at("head", 500)] },
    { id: "inner", pins: [at("foot", 200), at("head", 600)] },
  ];
  const got = routeGutter(nets);
  assert.equal(got.lanes, 2);
  assert.equal(got.crossings, 0);
  assert.ok(nets[1].lane < nets[0].lane, "the one that starts further right turns first");
});

test("two links in one gutter never share an upright", () => {
  const card = { id: "c", x: 300, w: 120 };
  const nets = [
    { id: "a", pins: [{ side: "foot", x: 300, card }, { side: "head", x: 120 }] },
    { id: "b", pins: [{ side: "foot", x: 300, card }, { side: "head", x: 480 }] },
    { id: "c", pins: [{ side: "foot", x: 300, card }, { side: "head", x: 700 }] },
  ];
  assert.equal(routeGutter(nets).clashes, 0);
  const x = nets.map((n) => n.pins[0].x);
  assert.ok(x[0] <= x[1] - 9 && x[1] <= x[2] - 9, "ports keep apart and in order: " + x);
});

test("arrange draws a tree in which no line misleads", () => {
  const laid = lay(), got = audit(laid), at = new Map(got.geom.nodes.map((n) => [n.id, n._rect]));
  assert.deepEqual(got.overlaps, []);
  assert.deepEqual(got.pierced, []);
  assert.ok(got.crossings.length <= 2, got.crossings.join("\n"));
  for (const u of unions) {
    const [a, b] = u.partners.map((id) => at.get(id));
    assert.equal(a.cy, b.cy, "a couple stands on one row");
    const [l, r] = a.x < b.x ? [a, b] : [b, a];
    assert.ok(got.geom.nodes.every((n) => n._rect.cy !== l.cy || n._rect.cx <= l.cx || n._rect.cx >= r.cx), "no one stands between a couple");
    for (const c of u.children) assert.ok(at.get(c).y > a.y + a.h, `${c} stands below their parents`);
  }
  const boxes = got.geom.nodes.map((n) => n._rect);
  for (const a of boxes) {
    assert.ok(a.x >= 40 && a.x + a.w <= 1360 && a.y >= 78 && a.y + a.h <= 890, "every card is on the sheet");
    for (const b of boxes) if (a !== b) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, "no two cards touch");
  }
  assert.ok(got.geom.bands.every((b) => b._title.clear));
});

test("the same facts always give the same sheet", () => {
  assert.deepEqual(lay(), lay());
});

test("a pin and an order of families are kept", () => {
  const x = (laid, id) => laid.nodes.find((n) => n.id === id).at[0];
  const a = lay({ pins: { ivo: { x: 0.95 } } });
  assert.ok(x(a, "ivo") > 900, "ivo is at " + x(a, "ivo"));
  const roots = { people: people.filter((p) => ["odo", "ada", "rolf", "ingrid"].includes(p.id)), unions: unions.slice(0, 2).map((u) => ({ ...u, children: [] })), links: [] };
  const west = lay({ ...roots, families: ["b", "a"] });
  assert.ok(Math.max(x(west, "rolf"), x(west, "ingrid")) < Math.min(x(west, "odo"), x(west, "ada")));
});

test("a tree too large for a sheet is refused with advice", () => {
  const line = Array.from({ length: 24 }, (_, i) => ({ id: "p" + i, name: "Person " + i, epithet: "Heir" }));
  const heirs = line.slice(1).map((p, i) => ({ id: "h" + i, from: line[i].id, to: p.id, kind: "parent" }));
  assert.throws(() => arrange({ people: line, links: heirs, bands, effort: 0.02, runs: 1 }), /too tall\. Split it by lineage/);
  assert.throws(() => arrange({ people: line.slice(0, 2), links: [{ from: "p0", to: "nobody", kind: "parent" }], bands }), /nobody, who is not on the sheet/);
});

test("a note finds the emptiest place, or none", () => {
  const area = { x: 0, y: 0, w: 400, h: 200 };
  const spot = findRoom(100, 60, [{ x: 0, y: 0, w: 200, h: 200 }], [], area);
  assert.ok(spot.x >= 212);
  assert.equal(findRoom(100, 60, [{ x: 0, y: 0, w: 400, h: 200 }], [], area), null);
});
