const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const depth = require("../tools/depth");
const { checkCitationEntry } = require("../tools/cite-check");

const ROOT = path.resolve(__dirname, "..");
const REF = JSON.parse(fs.readFileSync(path.join(ROOT, "research/depth-reference.json"), "utf8"));
const LIMITS = depth.thresholds(REF.sheets);
const MALAZAN_WORKS = JSON.parse(fs.readFileSync(path.join(ROOT, "data/works/malazan.json"), "utf8"));
const COLLECTION = JSON.parse(fs.readFileSync(path.join(ROOT, "data/collection.json"), "utf8"));

const kharkanas = compile({ spec: path.join(ROOT, "data/kharkanas/map.json"), reliefTier: "none" }).worlds[0];

test("kharkanas is live Standard 3 while superseded kharkanas-genealogy, kharkanas-schism, and necromancers are retired and aliased", () => {
  assert.equal(fs.readFileSync(path.join(ROOT, "data/kharkanas/STAGE"), "utf8").trim(), "live");
  assert.equal(kharkanas.title, "Malazan");
  assert.equal(kharkanas.geography.standard, 3);

  const khWorks = MALAZAN_WORKS.filter((w) => w.atlas === "kharkanas").map((w) => w.book).sort();
  assert.deepEqual(kharkanas.books.map((b) => b.title).sort(), khWorks);

  for (const [retired, target] of [
    ["kharkanas-genealogy", "malazan-genealogy"],
    ["kharkanas-schism", "kharkanas"],
    ["necromancers", "malazan"],
  ]) {
    assert.equal(fs.readFileSync(path.join(ROOT, "data", retired, "STAGE"), "utf8").trim(), "off", `${retired} retired`);
    assert.equal(COLLECTION.aliases[retired], target, `${retired} alias`);
  }
});

test("kharkanas preserves frontispiece bearings, western Jaghut lands, NE Vitr, and FoL Ch. 26 climax", () => {
  assert.equal(kharkanas.geography.chart, "land");
  assert.equal(kharkanas.geography.allEstimated, true);

  const s = kharkanas.places.settlements;
  const center = s["Citadel of Kharkanas"];
  assert.ok(center, "Citadel of Kharkanas present");
  assert.ok(s["Hust Forge"][0] < center[0] && s["Hust Forge"][1] < center[1], "Hust Forge NW of Citadel");
  assert.ok(s["The Hust Legion Encampment"][1] > center[1], "Hust Legion south of Citadel");
  assert.ok(s["Yedan Monastery"][0] > center[0] && s["Yedan Monastery"][1] < center[1], "Yedan NE of Citadel");
  assert.ok(s["Yannis Monastery"][0] > center[0] && s["Yannis Monastery"][1] < center[1], "Yannis NE of Citadel");

  for (const name of ["Haut’s Tower", "Omtose Phellack of the Jaghut", "The Encampment of Hood’s Army", "The Winter Fort of the Wardens", "The South Shore of the Vitr", "Valley of Tarns"]) {
    assert.ok(s[name], `missing settlement ${name}`);
  }

  const titleKeys = Object.keys(kharkanas.places.titles);
  assert.ok(titleKeys.includes("Forulkan Border"), "Forulkan Border title");
  assert.ok(titleKeys.includes("Sea of Vitr"), "NE Sea of Vitr title");

  const allRoutes = kharkanas.books.flatMap((b) => b.routes);
  let withVisits = 0;
  for (const r of allRoutes) {
    assert.ok(r.stops.length >= 2, `1-stop stub ${r.name}`);
    if (r.visits) {
      assert.equal(r.visits.length, r.stops.length, `mismatched visits on ${r.name}`);
      withVisits++;
    }
  }
  assert.ok(withVisits >= 10, `expected rich visits across kharkanas routes, got ${withVisits}`);
});

test("kharkanas has 0 web URLs, 0 weak links, 0 blocking review findings, and 100% depth.js pass", () => {
  const allSources = [...(kharkanas.geography.sources || []), ...kharkanas.books.flatMap((b) => b.sources || [])];
  assert.ok(allSources.length >= 4, "kharkanas print sources");
  for (const s of allSources) {
    assert.doesNotMatch(s, /https?:\/\//i, `kharkanas web URL: ${s}`);
    assert.deepEqual(checkCitationEntry(s, { sheet: "kharkanas" }), [], `cite-check error on ${s}`);
  }

  const blocking = review(kharkanas).filter((f) => f.level === "must");
  assert.deepEqual(blocking, [], `kharkanas blocking findings: ${JSON.stringify(blocking)}`);

  const row = depth.measure(kharkanas, depth.directoryBytes(path.join(ROOT, "data/kharkanas")));
  assert.deepEqual(row.weak, [], "kharkanas weak links");
  const required = depth.floors(row.archetype, row.metrics);
  const evalRes = depth.evaluate(row.metrics, required);
  evalRes.failed.push(...depth.integrity(kharkanas, row.metrics, required));
  evalRes.failed.push(...depth.craftChecks(kharkanas));
  const cls = depth.classify(row, "orig", LIMITS[row.chart], evalRes);
  assert.equal(cls.status, "pass", `kharkanas depth status: ${cls.status} (${cls.deficits.join("; ")})`);
  assert.deepEqual(cls.deficits, [], "kharkanas depth deficits");
});
