const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const ids = ["dune-genealogy", "broken-earth-genealogy", "hyperion-genealogy"];
const worlds = compile({ ids }).worlds;
const chart = (id) => worlds.find((w) => w.id === id + "-genealogy").geography;
const node = (g, id) => g.nodes.find((n) => n.id === id);
const forms = (g, id) => node(g, id).forms.map((f) => f.name);
const link = (g, from, to, kind) => g.edges.some((e) => e.from === from && e.to === to && e.kind === kind);
const parents = (g, child) => g.unions.filter((u) => u.children?.includes(child)).flatMap((u) => u.partners).sort();

test("Each identity has a scene locator, source and unambiguous tour stop", () => {
  for (const { id, geography: g, books } of worlds) {
    for (const n of g.nodes) {
      assert.ok(n.locator && n.refs?.length, id + "/" + n.id);
      assert.ok(n.refs.every((index) => g.sources[index]?.startsWith("https://")));
      for (const f of n.forms || []) assert.ok(f.context && f.name && f.kind);
    }
    for (const r of books[0].routes) {
      for (const stop of r.stops) {
        assert.equal(g.nodes.filter((n) => n.name === stop).length, 1, id + "/" + stop);
      }
    }
  }
});

test("Dune gives both parents of the twins and keeps the two sons named Leto separate", () => {
  const g = chart("dune");
  assert.equal(node(g, "faroula").status, "canonical");
  assert.deepEqual(parents(g, "chani"), ["faroula", "liet_kynes"]);
  assert.ok(!node(g, "pardot_kynes").aliases?.includes("Uliet"));
  for (const child of ["leto_firstborn", "leto_ii", "ghanima"]) {
    assert.deepEqual(parents(g, child), ["chani", "paul_atreides"]);
  }
  assert.ok(forms(g, "leto_ii").includes("Sandtrout skin"));
  assert.ok(forms(g, "paul_atreides").includes("The Preacher"));
  assert.ok(link(g, "baron_harkonnen", "alia_atreides", "possession"));
  assert.ok(g.unions.some((u) => u.kind === "marriage" && u.partners.includes("leto_ii") && u.partners.includes("ghanima") && !u.children?.length));
  assert.ok(g.unions.some((u) => u.partners.includes("faradn_corrino") && u.children.includes("golden_path_line")));
});

test("The swordmaster, Hayt and the Gammu ghola occupy distinct bodies", () => {
  const g = chart("dune");
  assert.ok(link(g, "duncan_original", "duncan_hayt", "clone"));
  assert.deepEqual(forms(g, "duncan_hayt"), ["Hayt", "Duncan Idaho"]);
  assert.ok(link(g, "duncan_millennia", "duncan_gammu", "composite"));
  assert.ok(link(g, "miles_teg", "miles_teg_ghola", "clone"));
  assert.ok(link(g, "miles_teg", "darwi_odrade", "parent"));
  assert.ok(!link(g, "miles_teg_ghola", "darwi_odrade", "parent"));
});

test("Broken Earth follows the same people through renaming and transformation", () => {
  const g = chart("broken-earth");
  assert.deepEqual(forms(g, "essun"), ["Damaya", "Syenite", "Essun", "Stone eater"]);
  assert.deepEqual(forms(g, "tonkee"), ["Binof", "Tonkee"]);
  for (const [a, b] of [["houwha", "hoa"], ["remwha", "steel"], ["gaewha", "antimony"]]) {
    assert.ok(link(g, a, b, "identity"));
    assert.deepEqual(forms(g, b), [node(g, a).name, node(g, b).name]);
  }
  assert.ok(link(g, "innon", "corundum", "foster"));
  for (const [a, b] of [["damaya", "syenite"], ["syenite", "essun"]]) assert.ok(link(g, a, b, "identity"));
  for (const child of ["damaya", "nassun"]) assert.ok(link(g, "schaffa", child, "foster"));
  // Gallat's household brought Kelenli up beside him, and he became her lover. He did not raise her.
  assert.ok(link(g, "gallat-parents", "gallat", "parent"));
  assert.ok(link(g, "gallat-parents", "kelenli", "foster"));
  assert.ok(!link(g, "gallat", "kelenli", "foster"));
  // The guides disagree about the paternity of these children.
  assert.equal(node(g, "node-maintainer").status, "inferred");
  assert.equal(node(g, "kelenli-children").status, "inferred");
});

test("Hyperion distinguishes two Alóns, the Keats cybrids and the alternating priests", () => {
  const g = chart("hyperion");
  const children = (first, second) => g.unions.find((u) => u.partners.includes(first) && u.partners.includes(second)).children;
  assert.deepEqual(children("siri", "merin_aspic"), ["alon_aspic", "donel_aspic"]);
  assert.ok(link(g, "donel_aspic", "the_consul", "parent"));
  assert.deepEqual(children("the_consul", "gresha"), ["alon_consul"]);
  assert.ok(link(g, "rachel_merlin", "rachel_weintraub", "identity"));
  assert.ok(link(g, "rachel_weintraub", "rachel_merlin", "time-loop"));
  for (const id of ["johnny_cybrid", "joseph_severn"]) assert.ok(link(g, "john_keats_hist", id, "creation"));
  assert.ok(link(g, "paul_dure", "lenar_hoyt", "composite"));
  assert.ok(link(g, "lenar_hoyt", "pope_julius_xiv", "identity"));
  assert.ok(forms(g, "lenar_hoyt").includes("Pope Urban XVI"));
});
