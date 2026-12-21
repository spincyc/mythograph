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
  "pirate-freedom-board",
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
  assert.equal(geography.events.length, 37, "37 cold-room events across all 36 units (Preface, Ch. 1–34, Glossary)");
  assert.ok(byId.get("pf-preface"), "Preface Saturday penitent confession modeled on modern track");
  assert.ok(byId.get("pf-summers-recall"), "Ch. 1 retrospective correction about the summers");
  assert.ok(byId.get("pf-scully-study"), "Modern parish frame covers Bishop Scully and parish-name slip");
  assert.ok(byId.get("pf-capt-cos-web"), "Modern parish frame covers Capt. Cos web lore and Fr. Wahl");
  assert.ok(
    byId.get("pf-tortuga-ogeron").t < byId.get("pf-valentin-dead").t &&
      byId.get("pf-valentin-dead").t < byId.get("pf-portobello").t,
    "Ch. 21 Valentin's cave return sits after Ch. 21 Tortuga and before Ch. 24 Portobello"
  );
  assert.match(byId.get("pf-valentin-dead").note, /musket present and empty/i);
  assert.match(byId.get("pf-priest-miami").note, /Miami/);
  assert.match(byId.get("pf-ignacio-plan").note, /unnarrated/);
  assert.match(byId.get("pf-ignacio-plan").locator, /312/);
  assert.equal(readJSON("data/collection.json").aliases["pirate-freedom-forks"], "pirate-freedom-timeline");

  // Companion routes keep 0% duplicated visit notes
  const routes = tl.books[0].routes;
  assert.equal(routes.length, 8);
  const allNotes = routes.flatMap((r) => r.visits.map((v) => v.note));
  assert.equal(new Set(allNotes).size, allNotes.length, "0% duplicate visit notes across timeline routes");
});

test("Caribbean & Spanish Main map has organic islands, open SW Pacific cartography, full 36-unit geography, and exact Nicaragua Pearl Islands", () => {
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

  // Exact Natural Earth projected Nicaragua Pearl Islands off eastern Pearl Coast (not Gulf of Panama)
  const pearls = pf.places.settlements["Pearl Islands"];
  assert.ok(pearls, "Pearl Islands settlement exists");
  assert.ok(pearls[0] >= 540 && pearls[0] <= 575 && pearls[1] >= 645 && pearls[1] <= 680,
    `Pearl Islands projected off eastern Nicaragua (${pearls})`);

  // Expanded visited ports from 36-unit extraction
  for (const port of ["San Domingo", "Cow Island", "Long Bay", "Curaçao", "Gibraltar", "Santa Maria", "Puntarenas", "Managua"]) {
    assert.ok(pf.places.settlements[port], `visited settlement ${port} present`);
  }

  const routes = pf.books[0].routes;
  assert.equal(routes.length, 22, "22 active full-arc routes with zero empty duplicate routes");
  assert.ok(routes.every((r) => Array.isArray(r.visits) && r.visits.length > 0));

  const chris = routes.find((r) => r.name === "Chris");
  for (const stop of ["San Domingo", "Cow Island", "Gulf of Saint Blaise", "Portobelo", "Santa Maria", "Curaçao", "Pigeon Island Fort", "Maracaibo", "Gibraltar", "Puntarenas", "Managua", "Veracruz"]) {
    assert.ok(chris.stops.includes(stop), `Chris route includes ${stop}`);
  }
  const miami = chris.visits.find((v) => v.id === "chris/miami-flight");
  assert.match(miami.locator, /312/);

  // Brother Ignacio stays off Valentin's cave / Hispaniola
  const ignacio = routes.find((r) => r.name === "Brother Ignacio");
  assert.deepEqual(ignacio.stops, ["Our Lady of Bethlehem", "Havana", "Veracruz"]);
  assert.ok(!ignacio.stops.includes("Valentin’s Cave"));

  // Mahu's 28-chapter arc (Ch. 6 -> Ch. 34) and Willy's Ch. 26 drowning
  const mahu = routes.find((r) => r.name.includes("Mahu"));
  assert.ok(mahu && mahu.stops.includes("Puntarenas"), "Mahu's arc reaches Puntarenas in Ch. 34");
  const willy = routes.find((r) => r.name.includes("Willy"));
  assert.ok(willy && willy.stops.includes("Santa Maria"), "Willy's arc continues to Darien / Santa Maria");

  const rawJson = fs.readFileSync(path.join(ROOT, "data/pirate-freedom/pirate-freedom.json"), "utf8");
  assert.doesNotMatch(rawJson, /Magdalena/, "canonical Wolfe Magdelena spelling");
  assert.doesNotMatch(rawJson, /WolfeWiki\.PirateFreedom|us\.macmillan\.com|en\.wikipedia\.org|books\.google\.com/);
});

test("pirate-freedom-genealogy models 46 real human characters across 4 bands, 62 edges, 2 childless unions, and strict epistemic separation", () => {
  const geo = worldOf("pirate-freedom-genealogy").geography;
  assert.equal(geo.nodes.length, 46);
  assert.equal(geo.edges.length, 62);
  assert.equal(geo.unions.length, 2);
  assert.equal(geo.bands.length, 4);
  assert.ok(geo.unions.every((u) => !u.children || u.children.length === 0), "neither union carries confirmed children");
  assert.deepEqual(geo.unions.map((u) => u.partners), [["jaime", "novia"], ["chris", "novia"]]);

  const nodeById = new Map(geo.nodes.map((n) => [n.id, n]));
  // Real named cast from all 36 units (zero meta/placeholder boxes)
  for (const id of ["chris", "ignacio", "dad", "abbot", "luis", "patrizio", "scully", "houdek", "phil", "wahl", "penitent",
    "novia", "jaime", "estrellita", "jose", "pilar", "ojeda", "alvarez", "senor", "vanderhorst",
    "rombeau", "jarden", "azuka", "willy", "michet", "bouton", "boucher", "redjack", "ben", "pete", "mahu", "bigneed", "oleary", "hoodahs",
    "burt", "ogeron", "harker", "gosling", "lesage", "valentin", "melind", "gagne", "dobkin", "cox", "pinkie", "yancy"]) {
    assert.ok(nodeById.has(id), `expected real cast member ${id}`);
  }
  // Distinct identity locks
  assert.notEqual(nodeById.get("estrellita").id, nodeById.get("novia").id, "Estrellita never merges with Sabina");
  assert.notEqual(nodeById.get("chris").id, nodeById.get("ignacio").id, "Brother Ignacio stays separate from Father Chris");
  assert.notEqual(nodeById.get("bouton").id, nodeById.get("boucher").id, "Bouton and Boucher remain distinct mates");
  assert.ok(nodeById.get("chris").forms.length === 4, "Father Chris tracks four attested identity forms");
  assert.match(nodeById.get("lesage").note, /rital/i);
  assert.match(nodeById.get("azuka").note, /rital/i);

  // Epistemic tier invariants
  assert.ok(geo.edges.some((e) => e.from === "chris" && e.to === "estrellita" && e.certainty === "false-belief"));
  assert.ok(geo.edges.some((e) => e.from === "chris" && e.to === "ignacio" && e.certainty === "inferred"));
  assert.ok(geo.edges.some((e) => e.from === "burt" && e.to === "dad" && e.certainty === "disputed"));
  assert.ok(geo.edges.some((e) => e.from === "lesage" && e.to === "dad" && e.certainty === "disputed"));
});

test("pirate-freedom-board board tracks all vessel custody chains, narrator contradictions, time-seam riddles, and open vs. closed-loop toggle", () => {
  const ledger = worldOf("pirate-freedom-board");
  assert.ok(ledger, "expected pirate-freedom-board sheet");
  const geo = ledger.geography;
  assert.equal(geo.chart, "diagram");
  assert.equal(geo.archetype, "board");
  assert.ok(geo.hypotheses.some((h) => h.id === "closed-loop" && h.default === false), "closed-loop reading stays off by default");

  const cardById = new Map(geo.spec.filter((m) => m.mark === "card").map((m) => [m.id, m]));
  for (const id of [
    "sh-santa-charita", "sh-new-ark", "sh-windward", "sh-magdelena", "sh-castillo",
    "sh-vincente-sabina", "sh-snow-lady", "sh-pacific-seven", "sh-solo-sloop",
    "cl-preface-michet", "cl-sabina-swap", "cl-jaime-stowaway", "cl-dobkin-vote", "cl-azuka-papers", "cl-capo-casuistry",
    "cl-chicken-loop", "cl-parish-name-slip", "cl-lesage-hole", "cl-valentin-musket", "cl-hoodahs-slip", "cl-anachronisms",
    "hyp-banner-open", "hyp-banner-closed", "cl-burt-pearls",
  ]) {
    assert.ok(cardById.has(id), `expected ledger card ${id}`);
  }
  assert.match(cardById.get("cl-parish-name-slip").note, /Our Lady of Bethlehem.*Holy Family/);
  assert.match(cardById.get("cl-valentin-musket").note, /present and empty/i);
  assert.match(cardById.get("cl-lesage-hole").note, /four ships/i);
});

test("cold-room Pirate Freedom generators contain zero reads from legacy data or pre-crawl dossiers", () => {
  const genFiles = [
    "tools/generators/pirate-freedom.js",
    "tools/generators/pirate-freedom/common.js",
    "tools/generators/pirate-freedom/land.js",
    "tools/generators/pirate-freedom/genealogy.js",
    "tools/generators/pirate-freedom/timeline.js",
    "tools/generators/pirate-freedom/ledger.js",
  ];
  for (const rel of genFiles) {
    const src = fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\/\/.*$/gm, "");
    assert.doesNotMatch(src, /companions-v3|readJSON\([^)]*data\/pirate-freedom/i, `zero legacy reads in ${rel}`);
  }
});

test("all four Pirate Freedom sheets pass review with zero findings and zero blocking tasks", () => {
  assert.equal(worlds.length, 4);
  for (const w of worlds) {
    assert.deepEqual(review(w), [], `expected 0 review findings for ${w.id}`);
  }
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
