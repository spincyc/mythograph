const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ROOT = path.resolve(__dirname, "..");
const readJSON = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const ids = [
  "pirate-freedom",
  "pirate-freedom-genealogy",
  "pirate-freedom-timeline",
];
const { worlds } = compile({ ids });
const worldOf = (id) => worlds.find((w) => w.id === id);

test("the priest plans to return as Ignacio, but his account ends on the flight to Miami", () => {
  const tl = worldOf("pirate-freedom-timeline");
  assert.ok(tl, "expected pirate-freedom-timeline");
  const { geography } = tl;
  assert.equal(geography.archetype, "cycle");
  assert.equal(Boolean(geography.cycle.closedLoop), false);
  assert.equal(geography.cycle.loops[0].closed, false);

  const byId = new Map(geography.events.map((e) => [e.id, e]));
  assert.equal(geography.events.length, 31, "30 canonical beats + Ch. 1 recovered-summers check");
  assert.ok(byId.get("pf-summers-recall"), "Ch. 1 retrospective correction about the summers");
  assert.ok(
    byId.get("pf-tortuga-ogeron").t < byId.get("pf-valentin-dead").t &&
      byId.get("pf-valentin-dead").t < byId.get("pf-portobello").t,
    "Ch. 21 Valentin's cave return sits after Ch. 21 Tortuga and before Ch. 24 Portobello"
  );
  assert.match(byId.get("pf-priest-miami").note, /Miami/);
  assert.match(byId.get("pf-ignacio-plan").note, /unnarrated/);
  assert.match(byId.get("pf-ignacio-plan").locator, /312/);
  assert.equal(readJSON("data/collection.json").aliases["pirate-freedom-forks"], "pirate-freedom-timeline");
});

test("Caribbean & Spanish Main map has organic islands, open SW Pacific cartography, complete Spanish Main campaign, and no duplicate routes", () => {
  const pf = worldOf("pirate-freedom");
  assert.equal(pf.geography.chart, "land");
  assert.equal((pf.geography.structures || []).length, 0, "keeps SW Pacific open without cartoon inset structures");
  assert.equal(
    pf.land.coast.filter((ring) => ring.length === 8).length,
    0,
    "no 8-vertex mechanical octagon islets remain"
  );
  assert.ok(pf.places.details["Panama City"], "Panama City kept as historical reference ruin detail");
  assert.equal(pf.places.settlements["Panama City"], undefined);

  const routes = pf.books[0].routes;
  assert.equal(routes.length, 16, "dropped the 10 zero-visit duplicate routes");
  assert.ok(routes.every((r) => Array.isArray(r.visits) && r.visits.length > 0));

  const chris = routes.find((r) => r.name === "Chris");
  for (const stop of ["Gulf of Saint Blaise", "Portobelo", "Darien", "Maracaibo"]) {
    assert.ok(chris.stops.includes(stop), `Chris route includes ${stop}`);
  }
  const miami = chris.visits.find((v) => v.id === "chris/miami-flight");
  assert.match(miami.locator, /312/);

  const rawJson = fs.readFileSync(path.join(ROOT, "data/pirate-freedom/pirate-freedom.json"), "utf8");
  assert.doesNotMatch(rawJson, /Magdalena/, "canonical Wolfe Magdelena spelling");
  assert.doesNotMatch(rawJson, /WolfeWiki\.PirateFreedom|us\.macmillan\.com|en\.wikipedia\.org|books\.google\.com/);
});

test("pirate-freedom-genealogy materializes all 40 dossier nodes, 69 edges, 2 childless unions, and rejects all 12 selfCheck mutations", () => {
  const geo = worldOf("pirate-freedom-genealogy").geography;
  assert.equal(geo.nodes.length, 40);
  assert.equal(geo.edges.length, 69);
  assert.equal(geo.unions.length, 2);
  assert.equal(geo.bands.length, 4);
  assert.equal(geo.dynamic.eras.length, 9);
  assert.equal(geo.dynamic.presets.length, 8);
  assert.ok(geo.unions.every((u) => !u.children || u.children.length === 0), "neither union carries confirmed children");

  const nodeById = new Map(geo.nodes.map((n) => [n.id, n]));
  for (const role of ["novice", "sailor", "captain", "priest", "writer"]) {
    assert.equal(nodeById.get(role).capsule, "chris-roles");
  }
  assert.equal(nodeById.get("ignacio").capsule, undefined, "Brother Ignacio stays outside Chris's role capsule");
  assert.notEqual(nodeById.get("maid").id, nodeById.get("novia").id, "Estrellita never merges with Novia");
  assert.match(nodeById.get("ignacio").note, /watch.*height/i);
  assert.match(nodeById.get("lesage").note, /rital/i);
  assert.match(nodeById.get("azuka").note, /rital/i);
  assert.ok(geo.edges.some((e) => e.from === "captain" && e.to === "maid" && e.certainty === "false-belief"));
  assert.ok(geo.edges.some((e) => e.from === "future" && e.to === "ignacio" && e.certainty === "inferred"));

  // Port of all 12 dossier selfCheck mutations from research/companions-v3/lineages/pirate-freedom-genealogy.json
  const dossier = readJSON("research/companions-v3/lineages/pirate-freedom-genealogy.json");
  const verify = (x) => {
    for (const key of ["nodes", "edges", "presets", "citations", "eras", "unions"]) {
      assert.equal(x[key].length, new Set(x[key].map((v) => v.id)).size, `duplicate id in ${key}`);
    }
    const n = new Map(x.nodes.map((a) => [a.id, a]));
    const e = new Map(x.edges.map((a) => [a.id, a]));
    const w = x.witnesses;
    for (const a of Object.values(w)) {
      assert.ok(x.citations.some((c) => c.id === a.source && c.type === a.evidence));
    }
    assert.equal(n.size, 40);
    assert.equal(e.size, 69);
    for (const a of n.values()) {
      assert.ok(a.witness in w);
      const [i, j] = a.at;
      assert.ok(i >= 104 && i <= 1296 && j >= 33 && j <= 927);
      for (const b of n.values()) {
        if (b !== a && a.panel === b.panel) {
          assert.ok(Math.abs(i - b.at[0]) >= 208 || Math.abs(j - b.at[1]) >= 66);
        }
      }
    }
    assert.deepEqual(
      x.crosswalk.slice(0, 26).map((a) => a.step),
      Array.from({ length: 26 }, (_, idx) => idx + 1)
    );
    const liveEventIds = new Set(worldOf("pirate-freedom-timeline").geography.events.map((ev) => ev.id));
    for (const cw of x.crosswalk.slice(0, 26)) {
      assert.ok(liveEventIds.has(cw.value), `missing timeline event ${cw.value}`);
    }
    for (const a of e.values()) {
      assert.equal(a.id, `${a.from}-${a.kind}-${a.to}`);
      assert.notEqual(a.from, a.to);
      assert.ok(n.has(a.from) && n.has(a.to));
      assert.ok(Math.max(n.get(a.from).first, n.get(a.to).first) <= a.first && a.first <= a.last && a.last <= 26);
      assert.ok(x.eras.some((r) => r.id === a.era && r.first <= a.first && a.first <= r.last));
      assert.ok([w[a.witness].evidence, "disputed", "inferred"].includes(a.evidence));
    }
    assert.deepEqual(
      new Set([...e.values()].filter((q) => q.kind === "parent").map((q) => q.id)),
      new Set(["dad-parent-chris", "cobbler-parent-abbot"])
    );
    assert.deepEqual(
      new Set([...e.values()].filter((q) => q.kind === "uses-guise").map((q) => q.id)),
      new Set(["novia-uses-guise-boy", "maid-uses-guise-senora"])
    );
    assert.deepEqual(
      x.unions.map((q) => q.partners),
      [["jaime", "novia"], ["chris", "novia"]]
    );
    assert.ok(x.unions.every((q) => !q.children || q.children.length === 0));
    assert.deepEqual(
      new Set([...e.values()].filter((v) => v.from === "chris" && v.kind === "has-facet").map((v) => v.to)),
      new Set(["novice", "sailor", "captain", "priest", "writer"])
    );
    assert.equal(n.get("future").kind, "projection");
    assert.equal(n.get("future").first, 26);
    assert.deepEqual(
      new Set([...e.values()].filter((v) => v.kind === "precedes").map((v) => v.id)),
      new Set(["novice-precedes-sailor", "sailor-precedes-captain", "captain-precedes-priest"])
    );
    assert.notEqual(e.get("burt-gives-maps").to, "loot");
    assert.equal(e.get("chris-recognizes-self-ignacio").first, 26);
    assert.equal(e.get("future-would-repeat-ignacio").evidence, "inferred");
    assert.ok([...e.values()].filter((v) => v.kind === "candidate-identity").every((v) => v.evidence === "disputed"));
    const covered = new Set(x.presets.flatMap((pr) => pr.edgeIds));
    assert.equal(covered.size, e.size);
    const p = new Map(x.presets.map((q) => [q.id, q]));
    assert.ok(p.get("kin").edgeIds.every((k) => ["parent", "spouse", "marries"].includes(e.get(k).kind)));
    assert.ok(!p.get("tests").edgeIds.some((k) => p.get("reading").edgeIds.includes(k)));
    for (const step of [0, 13, 14, 15, 26]) {
      const shown = new Set([...e.values()].filter((q) => q.first <= step && step <= q.last).map((q) => q.id));
      assert.equal(shown.has("captain-mistakes-for-maid"), step >= 13 && step <= 14);
      assert.equal(shown.has("maid-uses-guise-senora"), step >= 15);
    }
    const chrisRoute = worldOf("pirate-freedom").books[0].routes[0];
    assert.equal(x.nodes[0].live.pointer, "/routes/0/name");
    assert.equal(chrisRoute.name, x.nodes[0].live.value);
  };

  verify(dossier);
  for (const name of [
    "return", "timeline", "union", "maid", "label", "kin",
    "dispute", "future", "link", "coord", "step", "child",
  ]) {
    const x = structuredClone(dossier);
    const edge = (k) => x.edges.find((a) => a.id === k);
    if (name === "return") edge("future-would-repeat-ignacio").evidence = "secondary";
    if (name === "timeline") x.crosswalk[0].value = "pf-invalid";
    if (name === "union") x.unions[0].partners[1] = "maid";
    if (name === "maid") edge("captain-mistakes-for-maid").last = 26;
    if (name === "label") edge("maid-uses-guise-senora").first = 16;
    if (name === "kin") x.presets[0].edgeIds.push("luis-teaches-math-novice");
    if (name === "dispute") edge("burt-candidate-identity-dad").evidence = "secondary";
    if (name === "future") x.nodes.find((nd) => nd.id === "future").kind = "person";
    if (name === "link") x.nodes[0].live.pointer = "/routes/1/name";
    if (name === "coord") x.nodes[0].at = [...x.nodes[1].at];
    if (name === "step") x.crosswalk[3].step = 7;
    if (name === "child") x.unions[1].children = ["child"];
    assert.throws(() => verify(x), `expected selfCheck mutation '${name}' to fail`);
  }
});

test("all Pirate Freedom sheets pass review with zero findings and zero blocking tasks", () => {
  assert.equal(worlds.length, 3);
  for (const w of worlds) {
    assert.deepEqual(review(w), [], `expected 0 review findings for ${w.id}`);
  }
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
