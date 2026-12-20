const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const depth = require("../tools/depth");
const { checkCitationEntry } = require("../tools/cite-check");
const map = require("../atlas/cartography");
const trips = require("../atlas/journeys");

const ROOT = path.resolve(__dirname, "..");
const IDS = ["kharkanas", "kharkanas-genealogy", "kharkanas-schism", "necromancers"];

const REF = JSON.parse(fs.readFileSync(path.join(ROOT, "research/depth-reference.json"), "utf8"));
const LIMITS = depth.thresholds(REF.sheets);
const MALAZAN_WORKS = JSON.parse(fs.readFileSync(path.join(ROOT, "data/works/malazan.json"), "utf8"));

const worlds = Object.fromEntries(
  IDS.map((id) => {
    const spec = path.join(ROOT, "data", id, "map.json");
    return [id, compile({ spec, reliefTier: "none" }).worlds[0]];
  }),
);

function exactGenealogyCrossings(world) {
  const plate = map.plate({ ...world, assets: { grain: "", font: "" } }, "parchment");
  const { geom } = plate;
  function segCross([a, b], [c, d]) {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999 ? [a[0] + t * rx, a[1] + t * ry] : null;
  }
  const lines = [
    ...geom.unions.map((u) => ({
      name: "U:" + u.partnerNodes.map((n) => n.id).join("+"),
      parts: [...u.partnerSegs, ...u.childSegs].map((s) => s.pts),
    })),
    ...geom.edges.map((e) => ({ name: "E:" + e.from + "->" + e.to, parts: [e.pts] })),
  ];
  const found = [];
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      for (const p of lines[i].parts) {
        for (const q of lines[j].parts) {
          for (let a = 1; a < p.length; a++) {
            for (let b = 1; b < q.length; b++) {
              const hit = segCross([p[a - 1], p[a]], [q[b - 1], q[b]]);
              if (hit) found.push(`${lines[i].name} x ${lines[j].name}`);
            }
          }
        }
      }
    }
  }
  return found;
}

test("all four sheets belong to Malazan, are live, and match data/works/malazan.json titles", () => {
  for (const id of IDS) {
    const stage = fs.readFileSync(path.join(ROOT, "data", id, "STAGE"), "utf8").trim();
    assert.equal(stage, "live", `${id} STAGE must be live`);
    assert.equal(worlds[id].title, "Malazan", `${id} collection title must stay Malazan`);
    assert.equal(worlds[id].category, "Fantasy", `${id} category must stay Fantasy`);
  }

  const khWorks = MALAZAN_WORKS.filter((w) => w.atlas === "kharkanas").map((w) => w.book).sort();
  for (const id of ["kharkanas", "kharkanas-genealogy", "kharkanas-schism"]) {
    assert.deepEqual(worlds[id].books.map((b) => b.title).sort(), khWorks, `${id} book titles`);
  }

  const bkbWorks = MALAZAN_WORKS.filter((w) => w.atlas === "necromancers").map((w) => w.book).sort();
  assert.deepEqual(worlds.necromancers.books.map((b) => b.title).sort(), bkbWorks, "necromancers book titles");
});

test("kharkanas preserves frontispiece bearings, western Jaghut lands, NE Vitr, and FoL Ch. 26 climax", () => {
  const w = worlds.kharkanas;
  assert.equal(w.geography.chart, "land");
  assert.equal(w.geography.allEstimated, true);

  const s = w.places.settlements;
  // Frontispiece bearings: Hust Hold NW of Kharkanas, Mines & Hust Legion south, Yedan/Yannis NE
  assert.ok(s["Hust Hold"][0] < s["Kharkanas"][0] && s["Hust Hold"][1] < s["Kharkanas"][1], "Hust Hold NW of Kharkanas");
  assert.ok(s["The Mines"][1] > s["Kharkanas"][1], "The Mines south of Kharkanas");
  assert.ok(s["Hust Legion Camp"][1] > s["The Mines"][1], "Hust Legion Camp south of The Mines");
  assert.ok(s["Yedan"][0] > s["Kharkanas"][0] && s["Yedan"][1] < s["Kharkanas"][1], "Yedan NE of Kharkanas");
  assert.ok(s["Yannis"][0] > s["Kharkanas"][0] && s["Yannis"][1] < s["Kharkanas"][1], "Yannis NE of Kharkanas");

  // Zoom-1 western Jaghut lands & NE Vitr landmarks
  for (const name of ["Haut’s Keep", "Omtose Phellack", "Tower of Hate", "Hood’s Camp", "Wardens’ Fort", "Vitr Shore", "Ruined Temple", "Valley of Tarns"]) {
    assert.ok(s[name], `missing zoom-1 settlement ${name}`);
    assert.ok((s[name][5] ?? 1) <= 1, `${name} must be visible at zoom 1`);
  }

  // Margin pointer titles instead of bilateral invented coastlines
  const titleKeys = Object.keys(w.places.titles);
  assert.ok(titleKeys.some((k) => /Western Sea/i.test(k)), "Western Sea margin pointer");
  assert.ok(titleKeys.some((k) => /Grey Shore/i.test(k)), "Grey Shore margin pointer");
  assert.ok(titleKeys.some((k) => /Forulkan Border/i.test(k)), "Forulkan Border margin pointer");
  assert.ok(titleKeys.includes("Sea of Vitr"), "NE Sea of Vitr title");

  // Zero unvisited settlements, zero 1-stop routes, rich visits on all routes
  const allRoutes = w.books.flatMap((b) => b.routes);
  const visited = new Set(allRoutes.flatMap((r) => r.stops));
  for (const name of Object.keys(s)) assert.ok(visited.has(name), `unvisited settlement ${name}`);
  for (const r of allRoutes) {
    assert.ok(r.stops.length >= 2, `1-stop stub ${r.name}`);
    assert.equal(r.visits?.length, r.stops.length, `missing visits on ${r.name}`);
  }

  // FoL Ch. 26 Citadel marriage + Renarr’s assassination of Urusander
  const fol = w.books.find((b) => b.title === "Fall of Light");
  const uru = fol.routes.find((r) => r.name === "Vatha Urusander");
  const ren = fol.routes.find((r) => r.name === "Renarr");
  assert.equal(uru.stops.at(-1), "Kharkanas");
  assert.equal(ren.stops.at(-1), "Kharkanas");
  assert.match(uru.note, /Renarr.*dagger/i);
  assert.match(ren.note, /kills him.*dagger/i);
  assert.match(ren.visits.at(-1).locator, /Ch\. 26/);
  assert.match(ren.visits.at(-1).note, /shoulder blade/i);
});

test("kharkanas-genealogy fixes Grizzin Farl parentage, promotes Andarist to Row 2, and has 0 crossings", () => {
  const w = worlds["kharkanas-genealogy"];
  const g = w.geography;
  assert.equal(g.chart, "genealogy");
  assert.ok(g.nodes.length >= 50 && g.nodes.length <= 52, `node count ${g.nodes.length}`);
  assert.equal(depth.genealogyOrphans(g).length, 0, "zero genealogy orphans");
  assert.equal(depth.genealogyComponents(g), 1, "single connected component");

  // Grizzin Farl x Kilmandaros -> Sechul Lath ONLY; Errastas descends from Grizzin Farl alone (FoD Ch. 8 & 16)
  const gkUnion = g.unions.find((u) => u.partners.includes("grizzin") && u.partners.includes("kilmandaros"));
  assert.ok(gkUnion, "Grizzin Farl x Kilmandaros union exists");
  assert.deepEqual(gkUnion.children, ["sechul"], "only Sechul Lath descends from Kilmandaros");
  assert.ok(!gkUnion.children.includes("errastas"), "Errastas must NOT be child of Kilmandaros");
  assert.ok(
    g.edges.some((e) => e.from === "grizzin" && e.to === "errastas" && e.kind === "parent"),
    "Errastas descends directly from Grizzin Farl",
  );

  // Andarist promoted to Row 2 beside Anomander & Silchas Ruin with direct Nimander + Mother Dark ties
  for (const id of ["anomander", "silchas", "andarist"]) {
    const node = g.nodes.find((n) => n.id === id);
    assert.equal(node.generation, 2, `${id} must stand on Row 2`);
    assert.ok(g.edges.some((e) => e.from === "nimander" && e.to === id && e.kind === "parent"), `Nimander -> ${id}`);
    assert.ok(g.edges.some((e) => e.from === "mother-dark" && e.to === id && e.kind === "adoptive"), `Mother Dark -> ${id}`);
  }

  // Omitted canon kin restored
  for (const id of ["tathe", "sheltatha", "korya", "hish", "syntara", "emral"]) {
    assert.ok(g.nodes.some((n) => n.id === id), `missing kin node ${id}`);
  }
  assert.ok(g.edges.some((e) => e.from === "tathe" && e.to === "sheltatha" && e.kind === "parent"));
  assert.ok(g.edges.some((e) => e.from === "haut" && e.to === "korya" && e.kind === "foster"));

  // Exact zero crossings across all unions and edges
  assert.deepEqual(exactGenealogyCrossings(w), [], "must have 0 exact crossings");

  // Routes & visits check + clean badge placement clear of cards
  const allRoutes = w.books.flatMap((b) => b.routes);
  assert.ok(allRoutes.length >= 10 && allRoutes.length <= 12, `lineage route count ${allRoutes.length}`);
  const data = { ...w, assets: { grain: "", font: "" } };
  const cards = map.prepareWorld(data).nodes.map(({ _rect: r }) => [r.x, r.y, r.x + r.w, r.y + r.h]);
  const intersects = (b, [l, t, r, bt]) => b.u + b.halfW > l && b.u - b.halfW < r && b.v + b.halfH > t && b.v - b.halfH < bt;
  for (const r of allRoutes) {
    assert.equal(r.visits?.length, r.stops.length, `visits on ${r.name}`);
    const box = trips.bounds(data, [r]);
    const layout = trips.compute(data, [r], data.styles.parchment, Math.max(box[2], box[3]) / 1100, { box });
    for (const b of layout.badges) {
      assert.ok(!cards.some((rect) => intersects(b, rect)), `badge overlaps card on ${r.name} / ${b.name}`);
    }
  }
});

test("kharkanas-schism is a 65-95 mark tapered schism plate with FoL Ch. 26 climax and walkthrough routes", () => {
  const w = worlds["kharkanas-schism"];
  const g = w.geography;
  assert.equal(g.chart, "diagram");
  assert.equal(g.archetype, "board");
  assert.ok(g.spec.length >= 65 && g.spec.length <= 95, `spec mark count ${g.spec.length}`);

  // Tapered diverging ribbons (3 shape polygons) + labeled red shock pills + climax pill
  assert.ok(g.spec.filter((m) => m.mark === "shape").length >= 3, "tapered diverging ribbons");
  const allText = JSON.stringify(g.spec);
  assert.match(allText, /3,000 Hust poisoned/);
  assert.match(allText, /Terondai/);
  assert.match(allText, /Vengeance \/ Grief/);
  assert.match(allText, /Renarr kills Father Light/);

  const allRoutes = w.books.flatMap((b) => b.routes);
  assert.ok(allRoutes.length >= 4 && allRoutes.length <= 6, `walkthrough route count ${allRoutes.length}`);
  for (const r of allRoutes) assert.equal(r.visits?.length, r.stops.length, `visits on ${r.name}`);
});

test("necromancers preserves flagship art, story order (Wurms before Healthy Dead), Palace/Temple split, vignettes, and Tale 7 boundary", () => {
  const w = worlds.necromancers;
  const g = w.geography;
  assert.equal(g.chart, "elevation");
  assert.ok(g.structures.length >= 715, `structures ${g.structures.length} < 715`);
  assert.ok(g.lines.length >= 1014, `lines ${g.lines.length} < 1014`);

  // Exact story order in BOTH compiled books array AND Panel 8 chronological key AND Panel 1..7 positions!
  const expectedOrder = [
    "Blood Follows",
    "The Lees of Laughter’s End",
    "The Wurms of Blearmouth",
    "The Healthy Dead",
    "Crack’d Pot Trail",
    "The Fiends of Nightmaria",
    "Upon a Dark of Evil Overlords",
  ];
  assert.deepEqual(w.books.map((b) => b.title), expectedOrder, "books must follow story order");

  // Panel top-row x coordinates: Moll < Suncurl < Blearmouth < Quaint (Wurms before Healthy Dead!)
  const t = w.places.titles;
  assert.ok(t["Lamentable Moll"][0] < t["The Suncurl"][0]);
  assert.ok(t["The Suncurl"][0] < t["Blearmouth"][0]);
  assert.ok(t["Blearmouth"][0] < t["Quaint"][0], "Blearmouth (Wurms) precedes Quaint (Healthy Dead)");
  assert.ok(t["The Wurms of Blearmouth, 2012"][1] < t["Then Memories of Ice (main series)"][1]);
  assert.ok(t["Then Memories of Ice (main series)"][1] < t["The Healthy Dead, 2004"][1]);

  // Accurate Palace vs Temple split in The Healthy Dead
  assert.ok(w.places.settlements["Palace colonnade"], "Palace colonnade present");
  assert.ok(w.places.settlements["Temple"], "Temple present");

  // Four grafted architectural vignettes
  assert.ok(w.places.details["Subterranean lich"], "Sekarand lich vault detail");
  assert.ok(w.places.details["Wreckers’ sea cave"], "Blearmouth sea cave detail");
  assert.ok(w.places.details["King Necrotus"], "Quaint impaled Necrotus detail");
  assert.equal(w.places.settlements["Nightmarian embassy"][5] ?? 1, 1, "Nightmarian embassy visible at zoom 1");

  // Rich visits on Tales 1–6 & clean PS Publishing 2020 boundary on Tale 7
  for (const b of w.books.slice(0, 6)) {
    const withVisits = b.routes.filter((r) => r.visits?.length === r.stops.length);
    assert.ok(withVisits.length >= 4, `${b.title} needs >= 4 routes with visits`);
  }
  const tale7 = w.books.find((b) => b.title === "Upon a Dark of Evil Overlords");
  assert.ok(tale7.sources.every((s) => /PS Publishing, 2020/.test(s)), "Tale 7 uses PS Publishing 2020 citation");
  assert.match(tale7.limits, /Secondary-summary/i, "Tale 7 discloses secondary-summary boundary");
});

test("all four sheets have 0 web URLs, 0 weak links, 0/0 review findings, and 100% depth.js pass", () => {
  for (const id of IDS) {
    const w = worlds[id];
    const allSources = [...(w.geography.sources || []), ...w.books.flatMap((b) => b.sources || [])];
    assert.ok(allSources.length >= 6, `${id} needs rich print sources`);
    for (const s of allSources) {
      assert.doesNotMatch(s, /https?:\/\//i, `${id} must have zero web URLs: ${s}`);
      assert.deepEqual(checkCitationEntry(s, { sheet: id }), [], `${id} cite-check error on ${s}`);
    }

    // 0 MUST FIX, 0 LOOK AT in review.js
    const findings = review(w);
    assert.deepEqual(findings, [], `${id} review findings: ${JSON.stringify(findings)}`);

    // 100% depth.js pass
    const row = depth.measure(w, depth.directoryBytes(path.join(ROOT, "data", id)));
    assert.deepEqual(row.weak, [], `${id} weak links`);
    const required = depth.floors(row.archetype, row.metrics);
    const evalRes = depth.evaluate(row.metrics, required);
    evalRes.failed.push(...depth.integrity(w, row.metrics, required));
    evalRes.failed.push(...depth.craftChecks(w));
    const origin = id === "kharkanas" || id === "necromancers" ? "orig" : "new";
    const cls = depth.classify(row, origin, LIMITS[row.chart], evalRes);
    assert.equal(cls.status, "pass", `${id} depth status: ${cls.status} (${cls.deficits.join("; ")})`);
    assert.deepEqual(cls.deficits, [], `${id} depth deficits`);
  }
});
