const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { plate } = require("../atlas/cartography");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ROOT = path.resolve(__dirname, "..");
const readJSON = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const ids = [
  "wizard-knight-genealogy",
  "wizard-knight-mythgarthr",
  "wizard-knight-timeline",
  "wizard-knight-worlds",
];
const { worlds } = compile({ ids });

function worldOf(id) {
  return worlds.find((w) => w.id === id);
}
function geometry(id) {
  const world = worldOf(id);
  return plate({ ...world, assets: { font: "", grain: "" } }, "parchment").geom;
}

test("Mythgarthr separates three higher worlds from three lower ones on the organic cutaway", () => {
  assert.match(require("../data/questions.json")["wizard-knight"], /above Mythgarthr.*beneath/);
  const { geography, places } = worldOf("wizard-knight-worlds");
  assert.equal(geography.chart, "elevation");
  const ticks = geography.axis.ticks.slice().sort((a, b) => a.y - b.y).map((t) => t.label);
  assert.equal(ticks.length, 7);
  assert.match(ticks[0], /^Elysion/);
  assert.match(ticks[1], /^Kleos/);
  assert.match(ticks[2], /^Skai/);
  assert.match(ticks[3], /^Mythgarthr/);
  assert.match(ticks[4], /^Aelfrice/);
  assert.match(ticks[5], /^Muspel/);
  assert.match(ticks[6], /^Niflheim/);
  assert.ok(places.settlements["Parka’s Presence"], "expected Parka’s Presence");
  assert.equal(places.settlements["Parka’s Loom"], undefined, "must not fabricate Parka’s Loom");
  assert.equal(readJSON("data/collection.json").aliases["wizard-knight-cosmology"], "wizard-knight-genealogy");
});

test("Mythgarthr separates offshore Mountain of Fire from Burning Mountain and strips fabricated overlays", () => {
  const { geography, land, places, passages } = worldOf("wizard-knight-mythgarthr");
  assert.equal(geography.compass, undefined);
  assert.equal(geography.scale, undefined);
  assert.deepEqual(land.blocks, []);
  assert.equal(land.coast.length, 4, "mainland + Bluestone + Isle of Glas + offshore Mountain of Fire");
  assert.ok(places.settlements["Mountain of Fire (Island)"]);
  assert.ok(places.settlements["Burning Mountain"]);
  assert.equal(places.settlements["Osterland"], undefined, "Osterland is a region, not a city");
  assert.ok(places.titles["Osterland"]);
  const descentBreak = passages.find((p) => p.from === "Thortower" && p.to === "Kingsdoom" && p.break);
  assert.ok(descentBreak && /lower worlds/.test(descentBreak.break));
});

test("the dual-clock timeline compares Skai years to Mythgarthr days, separates both Book 1 sea returns, and orders Ch. 7/9 & 68/69", () => {
  const { geography } = worldOf("wizard-knight-timeline");
  const trackAxis = new Map(geography.tracks.map((t) => [t.id, t.axisId]));
  assert.equal(trackAxis.get("aelfrice-niflheim"), "A");
  assert.equal(trackAxis.get("mythgarthr"), "B");
  const ev = (id) => geography.events.find((e) => e.id === id);
  assert.ok(ev("wk-disiri-gift").t < ev("wk-eterne-pledge").t, "Ch. 7 Disiri gift precedes Ch. 9 Eterne pledge");
  assert.ok(ev("wk-well-eterne").t < ev("wk-grengarm").t, "Ch. 68 Well of Eterne precedes Ch. 69 Grengarm pursuit");
  assert.ok(ev("wk-muspel-return"), "separate Book 1 Return #2 from Muspel (Ch. 31, p. 231)");
  assert.ok(ev("wk-western-trader").t < ev("wk-muspel-return").t && ev("wk-muspel-return").t < ev("wk-sheerwall").t);
  assert.match(ev("wk-niflheim").name, /Aelfrice/);
  const service = geometry("wizard-knight-timeline").eventById.get("wk-skai-battles");
  assert.match(service.properLabel, /Skai.*about 20 years/);
  assert.match(service.worldLabel, /Mythgarthr.*few days/);
  assert.equal(service.certainty, "inferred");
});

test("wizard-knight-genealogy materializes the 102-node dossier plus Prince Smiler and rejects all 7 selfCheck mutations", () => {
  const geo = worldOf("wizard-knight-genealogy").geography;
  assert.equal(geo.nodes.length, 103, "102 dossier nodes + Prince Smiler");
  assert.equal(geo.edges.length, 149, "147 dossier edges + 2 Smiler edges");
  assert.equal(geo.unions.length, 6);
  assert.equal(geo.dynamic.eras.length, 9);
  assert.equal(geo.dynamic.presets.length, 7);
  const byId = new Map(geo.nodes.map((n) => [n.id, n]));
  assert.ok(byId.get("smiler") && /Ch\. 38/.test(byId.get("smiler").locator));
  assert.notEqual(byId.get("old").name, byId.get("toug").name, "Old Man Toug distinct from young Toug");
  assert.notEqual(byId.get("disira").name, byId.get("disiri").name, "Disira distinct from Queen Disiri");
  assert.equal(byId.get("setr").capsule, "setr-garsecg");
  assert.equal(byId.get("gar").capsule, "setr-garsecg");

  // Port of the dossier's 7-mutation selfCheck (research/companions-v3/lineages/wizard-knight-genealogy.json)
  const dossier = readJSON("research/companions-v3/lineages/wizard-knight-genealogy.json");
  const index = (arr) => {
    const map = new Map();
    for (const item of arr) {
      assert.ok(!map.has(item.id), `duplicate id ${item.id}`);
      map.set(item.id, item);
    }
    return map;
  };
  const verify = (d) => {
    const [n, e, u, t, c, p] = ["nodes", "edges", "unions", "eras", "citations", "presets"].map((k) => index(d[k]));
    const w = d.witnesses;
    assert.deepEqual([n.size, e.size, u.size, t.size, p.size], [102, 147, 6, 9, 7]);
    for (const x of Object.values(w)) {
      assert.equal(c.get(x.source).type, x.evidence);
      assert.ok(x.locator);
    }
    assert.deepEqual([...t.values()].map((x) => x.order), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    const liveTl = index(readJSON("data/wizard-knight-timeline/geography.json").events);
    for (const x of t.values()) assert.ok(liveTl.has(x.liveEvent));
    assert.equal(t.get("end").liveEvent, "wk-letter");
    assert.equal([...e.values()].filter((x) => x.evidence === "primary").length, 90);
    assert.equal([...e.values()].filter((x) => x.evidence === "secondary").length, 52);
    assert.equal([...e.values()].filter((x) => x.evidence === "inferred").length, 2);
    assert.equal([...e.values()].filter((x) => x.evidence === "disputed").length, 3);
    const order = (k) => t.get(k).order;
    for (const [k, x] of e.entries()) {
      assert.equal(k, `${x.from}-${x.kind}-${x.to}`);
      assert.ok([w[x.witness].evidence, "inferred", "disputed"].includes(x.evidence));
      assert.ok(Math.max(order(n.get(x.from).era), order(n.get(x.to).era)) <= order(x.era));
      if (x.kind === "parent") {
        assert.ok(["person", "dragon"].includes(n.get(x.from).kind) && ["person", "dragon"].includes(n.get(x.to).kind));
      }
    }
    const visible = (view, stage) =>
      new Set(
        p.get(view).edgeIds.filter((k) => {
          const x = e.get(k);
          return (
            order(x.era) <= order(stage) &&
            (!x.untilExclusive || order(x.untilExclusive) > order(stage)) &&
            x.evidence !== "inferred" &&
            x.evidence !== "disputed"
          );
        }),
      );
    assert.ok(visible("embassy", "north").has("idnn-intended-match-gil") && !visible("embassy", "queen").has("idnn-intended-match-gil"));
    assert.ok(visible("embassy", "queen").has("idnn-marries-gil") && !visible("embassy", "north").has("idnn-marries-gil"));
    assert.ok(visible("descent", "queen").has("mag-parent-lost") && !visible("descent", "ascent").has("mag-parent-lost"));
    assert.ok(!visible("names", "end").has("lost-possible-exchange-able"));
    assert.ok(visible("crown", "ascent").has("setr-uses-name-gar") && !visible("crown", "glas").has("setr-uses-name-gar"));
    assert.equal(e.get("mag-parent-lost").era, "queen");
    assert.ok(!e.has("mag-parent-able"));
    assert.equal(e.get("setr-uses-name-gar").era, "ascent");
    assert.equal(n.get("gar").kind, "name");
    assert.equal(e.get("uri-claims-sister-baki").witness, "fire");
    assert.equal(e.get("uri-friend-baki").kind, "friend");
    assert.equal(e.get("idnn-intended-match-gil").untilExclusive, "queen");
    assert.equal(e.get("idnn-marries-gil").era, "queen");
    assert.deepEqual(
      new Set([...e.entries()].filter(([, x]) => x.kind === "possible-abductor" && x.evidence === "disputed").map(([k]) => k)),
      new Set(d.review.variants[1].alternatives),
    );
    assert.deepEqual(u.get("glenn").children, []);
    assert.ok(!e.has("seax-parent-ossar"));
    assert.ok(!e.has("old-parent-toug") && e.has("old-parent-ulfa"));
    assert.notEqual(n.get("old").label, n.get("toug").label);
    for (const x of u.values()) {
      for (const a of x.partners) {
        assert.ok(n.has(a));
        assert.ok(order(n.get(a).era) <= order(x.era));
        for (const b of x.children) assert.ok(e.has(`${a}-parent-${b}`));
      }
    }
    const descentWanted = new Set(
      [...e.entries()].filter(([, x]) => ["parent", "grandparent", "sibling", "older-brother"].includes(x.kind)).map(([k]) => k),
    );
    assert.deepEqual(new Set(p.get("descent").edgeIds), descentWanted);
  };

  verify(dossier);
  const mutations = [
    ["edges", "mag-parent-lost", "era", "village"],
    ["edges", "setr-possible-abductor-mag", "evidence", "secondary"],
    ["nodes", "gar", "kind", "person"],
    ["edges", "idnn-intended-match-gil", "untilExclusive", "end"],
    ["unions", "glenn", "children", ["ossar"]],
    ["nodes", "old", "label", "Toug"],
    ["presets", "descent", "edgeIds", ["uri-claims-sister-baki"]],
  ];
  for (const [table, k, field, value] of mutations) {
    const mutated = structuredClone(dossier);
    mutated[table].find((x) => x.id === k)[field] = value;
    assert.throws(() => verify(mutated), `mutation ${table}.${k}.${field} must be rejected`);
  }
});

test("all four Wizard Knight sheets pass mandatory and look-at visual checks", () => {
  assert.deepEqual(worlds.map((w) => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
  assert.deepEqual(worlds.flatMap(review), []);
});
