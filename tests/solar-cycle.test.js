const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const depth = require("../tools/depth");
const fitness = require("../tools/check-fitness");
const { plate } = require("../atlas/cartography");
const timeline = require("../atlas/render/timeline-layout");
const genealogy = require("../atlas/render/genealogy");

const ROOT = path.join(__dirname, "..");
const ids = [
  "solar-cycle-timeline",
  "urth",
  "solar-blue-green",
  "solar-whorl",
  "solar-nessus",
  "solar-viron",
  "solar-house-absolute",
  "solar-tzadkiel-ship",
  "solar-cycle-genealogy",
];
const RETIRED_SPECULATIVE = [
  "solar-cycle-epistemic",
  "solar-new-sun-loops",
  "solar-whorl-pantheon",
];
const { worlds } = compile({ ids });
const byWorld = new Map(worlds.map(w => [w.id, w]));
const urth = byWorld.get("urth");

test("Viron lies between Blood’s Villa in the north and Lake Limna in the south", () => {
  const { loadGround, WAY } = require("../tools/kit/ground");
  const at = Object.values(loadGround("solar-cycle")).find(g => g.at.viron).at;
  const names = ["Blood’s Villa", "Viron", "Lake Limna"];
  const ordered = ([a, b, c]) => a < b && b < c;
  assert.ok(ordered(["bloods-villa", "viron", "lake-limna"].map(id => -at[id][1])));
  for (const sheet of ["solar-viron", "solar-whorl"]) {
    const { axes } = require(`../sources/solar-cycle/sheets/${sheet}.json`);
    const places = byWorld.get(sheet).places;
    const points = names.map(n => places.settlements[n] || places.estimates[n] || places.details[n]);
    const north = WAY[axes.across][1];
    if (axes.down === "depth") {
      assert.ok(north && ordered(points.map(p => -north * p[0])), "the section must show the north–south order");
    } else {
      assert.ok(ordered(points.map(p => -north * p[0] - WAY[axes.down][1] * p[1])), "the plan must show the north–south order");
    }
  }
});

test("the Whorl inset on Blue & Green uses the Long Sun sites under their Short Sun names", () => {
  const all = Object.values(require("../tools/kit/ground").loadGround("solar-cycle"));
  const at = Object.assign({}, ...all.map(frame => frame.at));
  const inset = require("../sources/solar-cycle/sheets/solar-blue-green.json").axes.insets
    .find(frame => frame.place_ids.includes("old-viron-whorl"));
  const names = {
    "old-viron-whorl": "viron", "bloods-villa-whorl": "bloods-villa", "endroad-whorl": "endroad",
    "ermines-whorl": "ermines", "west-pole-whorl": "west-pole", "blue-green-trivigaunte": "trivigaunte",
    mainframe: "mainframe-pylon",
  };
  for (const [short, long] of Object.entries(names)) {
    assert.ok(inset.place_ids.includes(short) && at[long], short);
    assert.deepEqual(at[short], at[long], short);
  }
});

test("from the Blue Dimarchi barracks the Field lies southwest and the northern Wall northeast", () => {
  const group = require("../tools/kit/source").loadSourceGroup("solar-cycle");
  assert.equal(group.byId.places.get("blue-dimarchi-fortress").within_id, "nessus");
  for (const sheet of ["solar-nessus", "urth"]) {
    const p = byWorld.get(sheet).places;
    const point = id => {
      const name = Object.keys(p.ids).find(n => p.ids[n] === id);
      return p.settlements[name] || p.details[name] || p.estimates[name];
    };
    const [field, fort, wall] = ["sanguinary-field", "blue-dimarchi-fortress", "wall-of-nessus"].map(point);
    assert.ok(field[0] < fort[0] && field[1] > fort[1], sheet);
    assert.ok(wall[0] > fort[0] && wall[1] < fort[1], sheet);
  }
});

test("every event on the Solar Cycle plate keeps the shared time and its scene’s places", () => {
  const group = require("../tools/kit/source").loadSourceGroup("solar-cycle");
  const { eras, events, spans } = group.chronology;
  const view = require("../sources/solar-cycle/sheets/solar-cycle-timeline.json");
  const { axis, events: drawn, spans: bars } = byWorld.get("solar-cycle-timeline").geography;
  assert.ok(eras.every(e => e.clock === "order"));
  assert.ok(spans.every(s => s.duration));
  for (const bar of bars) assert.equal(bar.duration, group.byId.spans.get(bar.id).duration, bar.id);
  assert.equal(axis.measures, view.axis_title);
  assert.ok(axis.ticks.length);
  for (const tick of axis.ticks) {
    assert.ok(view.axis_marks.some(m => m.t === tick.t && m.label === tick.label && m.refs.length), tick.label);
  }
  assert.equal(drawn.length, events.length);
  assert.equal(new Set(drawn.map(e => e.id)).size, events.length);
  for (const event of drawn) {
    const record = group.byId.events.get(event.id);
    assert.equal(event.t, record.t, event.id);
    assert.ok(require("../tools/review/joins").sameDate(event.date, record.calendar_date), event.id);
    assert.deepEqual(event.place_ids || [], record.place_ids || [], event.id);
    if (!record.place_ids?.length) {
      const scene = group.byId.scenes.get(record.scene_id);
      assert.ok(scene.no_place || scene.other_places?.length, event.id);
    }
  }
});

test("Incanto recounts meeting Hide after describing his walk around the sleeping camp", () => {
  const events = byWorld.get("solar-cycle-timeline").geography.events;
  const event = name => events.find(e => e.id === "igj-ch19-" + name);
  const meeting = event("cuoio-revealed-as-hide");
  const camp = event("night-camp-truer-whorl-frame");
  const hill = event("baletiger-favas-grave-news");
  assert.ok(meeting.t < hill.t && hill.t < camp.t);
  assert.ok(camp.readingOrder < meeting.readingOrder);
});

test("Severian reaches Stone Town as a ruin before he lives there as Apu-Punchau", () => {
  assert.match(require("../data/questions.json")["solar-cycle"], /Severian.*own history/);
  const g = byWorld.get("solar-cycle-timeline").geography;
  const { eventById } = timeline.prepare(g);
  const ritual = eventById.get("sc-stone-town-ruin");
  const returnVisit = eventById.get("sc-apu-punchau-reign");
  assert.ok(ritual.readingOrder < returnVisit.readingOrder && ritual.t > returnVisit.t);
  assert.ok(g.links.some(l => l.from === ritual.id && l.to === returnVisit.id && l.kind === "time-loop"));
  const stops = (event, name) => urth.books.find(b => b.title === event.books[0]).routes.find(r => r.name === name).stops;
  assert.equal(stops(ritual, "Severian").at(-1), "Stone Town");
  const codaStops = stops(returnVisit, "Severian");
  const stoneIdx = codaStops.indexOf("Stone Town");
  assert.ok(stoneIdx > 0 && codaStops[stoneIdx + 1] === "Brook Madregot", "Coda Severian walks Stone Town and returns via Brook Madregot");
});

test("the Citadel stays visible as smaller landmarks appear on zooming into Nessus", () => {
  const labels = layout => new Set(layout.settlements.filter(s => s.label).map(s => s.name));
  for (const style of Object.keys(urth.styles)) {
    const map = plate({ ...urth, assets: { grain: "", font: "" } }, style);
    const overview = labels(map.labelsLayout());
    const city = labels(map.labelsLayout(urth.places.regions["Nessus & Gyoll"], 0.4, { zoomRatio: 2.5 }));
    assert.ok(overview.has("Citadel of Nessus") && city.has("Citadel of Nessus"), style);
    for (const name of ["House Azure", "Citadel Library & Pinakotheken", "Matachin Tower"]) {
      assert.ok(!overview.has(name) && city.has(name), style + " " + name);
    }
  }
});

test("all nine canonical Solar Cycle sheets are standard 3, follow the 4-tier taxonomy, and clear review, depth, and weak links", () => {
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
  const expectedTiers = {
    "solar-cycle-timeline": "timeline",
    urth: "atlas",
    "solar-blue-green": "atlas",
    "solar-whorl": "atlas",
    "solar-nessus": "atlas",
    "solar-viron": "atlas",
    "solar-house-absolute": "atlas",
    "solar-tzadkiel-ship": "atlas",
    "solar-cycle-genealogy": "relations",
  };
  const dataDir = path.join(ROOT, "data");
  for (const w of worlds) {
    assert.equal(w.title, "The Solar Cycle", `${w.id} preserves exact collection title`);
    assert.equal(w.tier, expectedTiers[w.id], `${w.id} declares canonical 4-tier value`);
    assert.equal(w.geography.standard, 3, `${w.id} is standard 3`);
    assert.deepEqual(review(w).filter(blocking), [], `${w.id} clears all blocking review checks (0 MUST FIX)`);
    const row = depth.measure(w);
    row.metrics.dirBytes = depth.directoryBytes(path.join(dataDir, w.id));
    const req = depth.floors(row.archetype, row.metrics);
    const ev = depth.evaluate(row.metrics, req);
    const integ = depth.integrity(w, row.metrics, req);
    const craft = depth.craftChecks(w);
    const unloc = depth.unlocated(w);
    const { status, deficits } = depth.classify(row, "new", null, {
      failed: [...ev.failed, ...integ, ...craft, ...unloc],
      depthScore: ev.depthScore,
    });
    assert.equal(status, "pass", `${w.id} passes depth audit (${deficits.join("; ")})`);
    assert.deepEqual([...integ, ...craft, ...unloc], [], `${w.id} passes integrity, craft, and locator checks`);
    assert.deepEqual(row.weak, [], `${w.id} has zero weak citations`);
  }
  for (const retiredId of RETIRED_SPECULATIVE) {
    const stage = fs.readFileSync(path.join(dataDir, retiredId, "STAGE"), "utf8").trim();
    assert.equal(stage, "off", `${retiredId} is retired (STAGE=off)`);
    const rawMap = JSON.parse(fs.readFileSync(path.join(dataDir, retiredId, "map.json"), "utf8"));
    assert.notEqual(rawMap.tier, "speculative", `${retiredId}/map.json omits disallowed tier "speculative"`);
    assert.doesNotThrow(() => compile({ spec: path.join(dataDir, retiredId, "map.json"), reliefTier: "none" }), `${retiredId} compiles without throwing on disallowed tier`);
  }
  const fit = fitness.check("solar-cycle");
  assert.deepEqual(fit.errors, [], `fitness.json clears check-fitness (${fit.errors.join("; ")})`);
  assert.equal(fit.candidates.filter(c => c.decision === "admitted").length, 9);
});

test("geographic and urban base maps stay reference-only at rest with dynamic character paths and toggleable overlays on urth", () => {
  for (const id of ["urth", "solar-blue-green", "solar-nessus", "solar-viron"]) {
    const w = byWorld.get(id);
    assert.equal(w.geography.chart, "land", `${id} renders as land/survey reference base map`);
    assert.equal((w.geography.vignettes || []).length, 0, `${id} keeps story vignettes off the reference base map`);
    assert.ok(w.books.flatMap(b => b.routes).length >= 10, `${id} carries dynamic character paths`);
  }
  assert.equal(byWorld.get("solar-nessus").geography.survey, true);
  assert.equal(byWorld.get("solar-viron").geography.survey, true);

  // Urth carries strictly canonical toggleable overlays (defaultOn: false to keep resting plate uncluttered)
  const overlays = urth.geography.overlays || [];
  assert.equal(overlays.length, 2);
  assert.deepEqual(overlays.map(o => o.id), ["ascian-war-theater", "commonwealth-gyoll-corridor"]);
  assert.ok(overlays.every(o => o.defaultOn === false), "urth overlays default off at rest");
  for (const style of Object.keys(urth.styles)) {
    const resting = plate({ ...urth, assets: { grain: "", font: "" } }, style);
    assert.doesNotMatch(resting.ground, /data-overlay=/, `${style} resting plate omits defaultOn:false overlays`);
    const active = plate(
      {
        ...urth,
        assets: { grain: "", font: "" },
        geography: { ...urth.geography, overlays: overlays.map(o => ({ ...o, defaultOn: true })) },
      },
      style,
    );
    assert.match(active.ground, /data-overlay="ascian-war-theater"/, `${style} renders Ascian frontier overlay when enabled`);
    assert.match(active.ground, /data-overlay="commonwealth-gyoll-corridor"/, `${style} renders Gyoll corridor overlay when enabled`);
    assert.doesNotMatch(active.ground + active.labels, /\bNaN\b/, `${style} overlays render without NaN`);
  }
});

test("Urth, Whorl, and Blue & Green uphold primary-text canon repairs and reading contracts #171–#182", () => {
  const urthText = JSON.stringify([urth.geography, urth.books]);
  assert.doesNotMatch(urthText, /treetop inn|poisonous (?:avern )?blossoms/i, "Inn of Lost Loves and avern errors stay gone");
  assert.equal(urth.geography.climate, "south", "Urth sets southern-hemisphere polarity");
  assert.ok(urth.places.settlements["Brook Madregot"], "Urth includes Brook Madregot");
  const shadow = urth.books.find(b => b.title === "The Shadow of the Torturer");
  const sevShadow = shadow.routes.find(r => r.name === "Severian");
  assert.ok(sevShadow.stops.indexOf("Botanic Gardens") < sevShadow.stops.indexOf("Inn of Lost Loves"));

  const whorl = byWorld.get("solar-whorl");
  const whorlText = JSON.stringify([whorl.geography, whorl.places, whorl.books]);
  assert.equal(whorl.geography.chart, "elevation", "solar-whorl renders as museum-print architectural cutaway elevation");
  assert.notEqual(whorl.geography.horizon, 958, "solar-whorl retires dark-ground horizon: 958");
  assert.equal((whorl.geography.structures || []).filter(s => s.of).length, 0, "solar-whorl base cutaway has sOf = 0");
  assert.equal((whorl.geography.lines || []).filter(l => l.of).length, 0, "solar-whorl base cutaway has zero of-owned lines");
  assert.equal(Object.values(whorl.places.titles || {}).filter(t => Array.isArray(t) ? t[5] : t.of).length, 0, "solar-whorl base cutaway has tOf = 0");
  assert.ok(
    Object.values(whorl.places.titles || {}).every(t => (Array.isArray(t) ? t[3] : t.size) >= 16),
    "solar-whorl resting cutaway titles stay >= 16u (>= 15u after style titleScale)",
  );
  const whorlOverlays = whorl.geography.overlays || [];
  assert.deepEqual(whorlOverlays.map(o => o.id), ["long-sun-shade", "mainframe-tunnel-network"]);
  assert.ok(whorlOverlays.every(o => o.defaultOn === false), "solar-whorl overlays default off at rest");
  for (const style of Object.keys(whorl.styles)) {
    const resting = plate({ ...whorl, assets: { grain: "", font: "" } }, style);
    assert.doesNotMatch(resting.ground, /data-overlay=/, `solar-whorl ${style} omits defaultOn:false overlays at rest`);
    const active = plate(
      {
        ...whorl,
        assets: { grain: "", font: "" },
        geography: { ...whorl.geography, overlays: whorlOverlays.map(o => ({ ...o, defaultOn: true })) },
      },
      style,
    );
    assert.match(active.ground, /data-overlay="long-sun-shade"/, `solar-whorl ${style} renders long-sun-shade overlay`);
    assert.match(active.ground, /data-overlay="mainframe-tunnel-network"/, `solar-whorl ${style} renders mainframe-tunnel-network overlay`);
    assert.doesNotMatch(active.ground + active.labels, /\bNaN\b/, `solar-whorl ${style} renders without NaN`);
  }
  const gyollTitle = urth.places.titles?.Gyoll;
  assert.equal(Array.isArray(gyollTitle) ? gyollTitle[4] : gyollTitle?.kind, "river", "urth labels the River Gyoll");
  const wobEst = urth.places.estimates?.["Western Ocean Beach"];
  assert.ok((Array.isArray(wobEst) ? wobEst[2] : wobEst?.minZoom || 0) >= 1.5, "urth gates Western Ocean Beach estimate marker with its zoom label");
  assert.doesNotMatch(whorlText, /"Stop \d+"/, "no placeholder Stop N locators remain");
  assert.doesNotMatch(whorlText, /Sphigx’s Shrine|Sphigx's Shrine/, "Sphigx’s Shrine error stays gone");
  assert.ok(whorl.places.settlements["Shrine of Scylla"], "Shrine of Scylla is placed on Lake Limna");
  // A north–south section cannot put the East Pole to the right of Limna by fiat.
  const mountain = whorl.places.settlements["Mountains That Look at Mountains"];
  const pylon = whorl.places.settlements["Mainframe & The Pylon"];
  assert.ok(mountain[1] > pylon[1], "Mainframe rises above the mountain rings (Exodus ch. 16)");
  const ground = Object.values(require("../tools/kit/ground").loadGround("solar-cycle")).find(g => g.at.viron).at;
  assert.ok(ground["mainframe-pylon"][0] > ground.viron[0], "Mainframe at the East Pole lies east of Viron");
  const lake = whorl.books.find(b => b.title === "Lake of the Long Sun");
  const calde = whorl.books.find(b => b.title === "Caldé of the Long Sun");
  const silkLake = lake.routes.find(r => r.name === "Patera Silk");
  assert.ok(
    silkLake.stops.indexOf("Limna") < silkLake.stops.indexOf("Shrine of Scylla") &&
    silkLake.stops.indexOf("Shrine of Scylla") < silkLake.stops.indexOf("Mainframe Tunnels"),
    "#177: Silk travels via Limna to Shrine of Scylla before descending into Mainframe Tunnels",
  );
  assert.doesNotMatch(JSON.stringify(lake), /Blood.*killed|kills Blood/i, "Blood is not killed in Lake");
  assert.match(JSON.stringify(calde), /Blood/i, "Blood’s arc concludes in Caldé");

  const bg = byWorld.get("solar-blue-green");
  assert.ok(bg.places.settlements["Mucor’s Rock"], "typographic curly apostrophe used for Mucor’s Rock");
  assert.equal(bg.places.settlements["Mucor's Rock"], undefined, "no straight apostrophe Mucor's Rock remains");
  for (const place of ["Qarya (Sinew’s Village)", "The Land of Fires", "Lizard Island", "New Viron", "Blanko", "Dorp", "Gaon", "City of the Inhumi"]) {
    assert.ok(bg.places.settlements[place], `solar-blue-green includes ${place}`);
  }
  const greenBook = bg.books.find(b => b.title === "In Green’s Jungles");
  assert.match(JSON.stringify(greenBook), /dream-travel/i, "#181 tracks Green/Urth dream-travel");
  const returnBg = bg.books.find(b => b.title === "Return to the Whorl");
  assert.match(JSON.stringify(returnBg), /Hoof.*Hide.*Daisy|Hoof.*Daisy.*Hide|Vadsig/i, "Return credits Hoof, Hide, Daisy, and Vadsig");
});

test("solar-cycle-genealogy holds 100% canonical lineage, fixes male Caldé Tussah, and has zero crossings", () => {
  const gen = byWorld.get("solar-cycle-genealogy");
  const g = gen.geography;
  assert.equal(g.bands.length, 4);
  const nodeIds = new Set(g.nodes.map(n => n.id));
  for (const id of [
    "piaton", "maytera-rose", "maytera-mint", "maytera-marble",
    "auk", "cilinia", "calde-tussah", "corporal-hammerstone",
  ]) {
    assert.ok(nodeIds.has(id), `genealogy includes ${id}`);
  }
  const tussah = g.nodes.find(n => n.id === "calde-tussah");
  assert.equal(tussah.name, "Caldé Tussah");
  assert.doesNotMatch(JSON.stringify(tussah), /Viron Donor & Mother|Viron woman|gave birth to Chenille/i, "Caldé Tussah is male, Chenille’s biological father");
  assert.match(tussah.note, /Chenille/i, "Caldé Tussah note records Chenille’s biological paternity");
  assert.ok(g.edges.some(e => e.from === "pas" && e.to === "patera-silk" && e.kind === "eugenics"));
  const theclaEdge = g.edges.find(e => e.from === "thecla" && e.to === "severian" && e.kind === "memory-transfer");
  assert.ok(theclaEdge && /alzabo/i.test(theclaEdge.label + " " + theclaEdge.note));
  assert.ok(!g.edges.some(e => e.kind === "possession"), "genealogy contains zero non-lineage possession edges");
  assert.ok(g.edges.some(e => e.from === "sinew" && e.to === "jahlee" && e.kind === "blood-imprint"));
  assert.ok(g.edges.some(e => e.from === "jahlee" && e.to === "krait" && e.kind === "parent"));
  assert.ok(!g.edges.some(e => e.from === "sinew" && e.to === "krait"), "blood-imprinting never skips Jahlee");
  assert.ok(g.dynamic.presets.some(p => p.id === "blue-green-silkhorn-panel"), "preserves deep-link preset");
  assert.ok(gen.books[0].routes.every(r => Array.isArray(r.visits) && r.visits.length === r.stops.length), "lineages.json routes have full visits");
  const geom = genealogy.prepare(g);
  assert.equal(geom.nodes.length, 57);
});

test("solar-cycle-timeline uses unified museum style with 1,721 zoom-LOD events, multi-axis 2D views, and place linkage", () => {
  const tlWorld = byWorld.get("solar-cycle-timeline");
  const tl = tlWorld.geography;
  assert.equal(tl.horizon, undefined, "no bespoke painted horizon remains");
  assert.equal(tl.structures, undefined, "no bespoke painted structures backdrop remains");
  const geom = timeline.prepare(tl);
  assert.deepEqual(geom.engraving.filter(i => i.layer === "axis" && i.text).map(i => i.text),
    tl.axis.ticks.map(t => t.label), "all sourced ticks fit the engraved ruler");
  assert.ok(geom.engraving.some(i => i.text === tl.axis.measures), "the plate prints its measure");
  const { eventById } = geom;
  assert.equal(tl.scale.segments.length, 5);
  assert.equal(tl.scale.segments.filter(s => s.breakAfter).length, 3);
  assert.equal(tl.spans.length, 13);
  assert.ok(tl.spans.every(s => s.locator && Array.isArray(s.refs) && s.refs.length > 0), "every span carries locator and refs");

  // 3-tier semantic zoom LOD: 58 resting spine milestones + 1,663 chapter/scene events = 1,721 total
  assert.equal(tl.events.length, 1721);
  const tier0 = tl.events.filter(e => e.lod === 0 && (e.minZoom ?? 1) === 1);
  const tier1 = tl.events.filter(e => e.lod === 1 && e.minZoom === 1.6);
  const tier2 = tl.events.filter(e => e.lod === 2 && e.minZoom === 2.8);
  assert.equal(tier0.length, 58, "58 resting Tier-0 spine milestones at 1x");
  assert.ok(tier1.length >= 200 && tier1.length <= 280, `Tier-1 chapter beats balanced across 12 volumes (${tier1.length})`);
  assert.equal(tier0.length + tier1.length + tier2.length, 1721);
  assert.equal(geom.restingEventCount, 58);
  assert.equal(geom.lodEvents.length, 1663);
  assert.equal(geom.lodLinks.length, 12);

  // Place linkage (including within_id ancestor expansion), present_ids, plain ruler ticks & multi-axis 2D projections
  const placeLinked = tl.events.filter(e => Array.isArray(e.place_ids) && e.place_ids.length > 0).length;
  assert.ok(placeLinked >= 1675, `place_ids linked across Solar Cycle maps (${placeLinked}/1721)`);
  assert.equal(tl.events.filter(e => Array.isArray(e.present_ids)).length, 1721, "all 1,721 events emit present_ids for timeline->genealogy links");
  assert.equal(eventById.get("sc-green-pit-silkhorn").theater, "blue-green", "Horn Dies on Green belongs to Blue & Green theater");
  assert.equal(eventById.get("sc-quadrifons-viron").theater, "whorl", "Quadrifons' Door belongs to The Whorl theater");
  assert.equal(eventById.get("sc-severian-cilinia").theater, "urth", "Dream-Travel to Severian belongs to Urth theater");
  const tickLabels = (tl.axis?.ticks || []).map(t => t.label);
  assert.ok(tickLabels.includes("Viron") && tickLabels.includes("Blue & Green") && tickLabels.includes("Yesod"), "temporal ruler uses plain book landmarks");
  for (const jargon of ["Whorl drift", "Mint slips", "Dorp oral", "G.W. stars", "Dilation"]) {
    assert.ok(!tickLabels.includes(jargon), `temporal ruler omits internal workshop shorthand "${jargon}"`);
  }
  const crossSandbox = {
    window: {
      _MR: {
        shelfItems: worlds,
        fold: s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
      },
    },
    console, Map, Set, Array, Object, String, Boolean, Math, Number,
  };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "atlas/reader/crosslink.js"), "utf8"), crossSandbox);
  const crossIdx = crossSandbox.window._MR.buildShelfCrossIndex(worlds);
  for (const event of tier0) assert.ok(event.place_ids.some(id => crossIdx.placeIdToTargets.has(id)), event.id);
  const resolvedCount = tl.events.filter(ev => (ev.place_ids || []).some(pid => crossIdx.placeIdToTargets.has(pid))).length;
  assert.ok(resolvedCount / tl.events.length >= 0.85, `crosslink map resolution >= 85% via within_id expansion (got ${resolvedCount}/${tl.events.length} = ${(resolvedCount / tl.events.length * 100).toFixed(1)}%)`);
  assert.deepEqual(tl.dynamic.projections, ["calendar-worlds", "reading-2d", "theaters", "volumes", "characters"]);
  assert.equal(tl.dynamic.bookOrder.length, 12);
  const expectedTrackCounts = { "calendar-worlds": 4, "reading-2d": 12, theaters: 3, volumes: 12 };
  for (const proj of tl.dynamic.projections) {
    const pGeom = timeline.prepare(tl, { projection: proj });
    assert.ok(pGeom && pGeom.events.length > 0, `projection ${proj} lays out cleanly`);
    if (proj in expectedTrackCounts) {
      assert.equal(pGeom.tracks.length, expectedTrackCounts[proj], `projection ${proj} renders ${expectedTrackCounts[proj]} tracks`);
    } else if (proj === "characters") {
      assert.ok(pGeom.tracks.length >= 5, `projection characters renders >=5 protagonist tracks (${pGeom.tracks.length})`);
    }
    if (proj === "reading-2d") {
      assert.equal(pGeom.axis?.label, "Story Time × Reading Order", "reading-2d renders 2D Story Time × Reading Order matrix");
    }
  }

  for (const deepId of ["sc-tzadkiel-ship", "sc-necropolis", "sc-autarch-memoir", "sc-stone-town-ruin", "sc-apu-punchau-reign"]) {
    assert.ok(eventById.has(deepId), `preserves immutable deep-link event ${deepId}`);
  }
  assert.ok(eventById.get("sc-whorl-launch").t < eventById.get("sc-ushas-flood").t, "Typhon’s Whorl launch strictly precedes Ushas flood");
  assert.ok(eventById.get("sc-stone-town-ruin").t > eventById.get("sc-apu-punchau-reign").t, "Apu-Punchau reign strictly precedes Stone Town ruin in story time");
  const retrograde = tl.links.filter(l => l.kind === "retrograde");
  assert.ok(retrograde.length >= 3, "retrograde links mark backward temporal leaps");
  const transfer = eventById.get("sc-green-pit-silkhorn");
  assert.ok(eventById.get("obw-ch08-circular-valley-pit-fall").t < transfer.t);
  assert.equal(transfer.tAlt, undefined, "the earlier fall on Blue is a different scene");
  assert.equal(transfer.altDate, undefined);
  assert.equal(transfer.place_ids[0], "ruined-lander-green");
  assert.ok(!transfer.place_ids.includes("city-of-the-inhumi"));
  assert.doesNotMatch(eventById.get("sc-book-of-silk").date, /fifteen|15/i);
});

test("canonical elevations, source hygiene, Track B print citations, and chapter bounds hold across all nine sheets", () => {
  const ha = byWorld.get("solar-house-absolute");
  assert.equal(ha.geography.chart, "elevation");
  assert.ok(Object.keys(ha.places.settlements).length >= 12);

  const ship = byWorld.get("solar-tzadkiel-ship");
  assert.equal(ship.geography.chart, "elevation");
  assert.ok(Object.keys(ship.places.settlements).length >= 15);

  // Source hygiene invariants: manifest story_order aligns with chronology.json (1..12) & zero null certainty
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "sources/solar-cycle/manifest.json"), "utf8"));
  assert.deepEqual(manifest.volumes.map(v => v.story_order), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(manifest.sheets.length, 9);
  const chrono = JSON.parse(fs.readFileSync(path.join(ROOT, "sources/solar-cycle/chronology.json"), "utf8"));
  assert.equal(chrono.events.filter(e => !e.certainty).length, 0, "zero events have null/missing certainty");
  assert.equal(
    chrono.events.find(e => e.id === "nls-assembly-sermon-and-chrasmologic-oracle").certainty,
    "canonical",
  );

  // solar-viron Exodus preserves Hyacinth’s final flight into the snow and zero stage-1 boilerplate stubs
  const viron = byWorld.get("solar-viron");
  const exodusBook = viron.books.find(b => b.title === "Exodus from the Long Sun");
  const hyacinthRoute = exodusBook.routes.find(r => r.name === "Hyacinth");
  assert.equal(hyacinthRoute.visits.at(-1).id, "hyacinth/ch16-viron", "Hyacinth’s Exodus route ends with her flight into the snow");
  assert.match(hyacinthRoute.visits.at(-1).note, /refuses to leave Viron|swirling snow/i);
  for (const bk of viron.books) {
    for (const r of bk.routes) {
      for (const v of r.visits || []) {
        assert.doesNotMatch(v.note, /\bat\s+[^:]{2,70}:/, `${bk.title} ${v.id} has no stage-1 boilerplate "<Character> at <Place>:" stub`);
        assert.doesNotMatch(v.note, /\([^)]+\)\.$/, `${bk.title} ${v.id} has no parenthetical scene-title stub`);
      }
    }
  }

  // Verify 100% Track B print citations (zero web/Google Books/blog URLs) and real chapter bounds across all 9 sheets
  const badChapters = /Caldé\s*(?:·\s*)?(?:chs?\.?\s*)?(?:1[1-9]|1–1[1-9]|4–1[1-9])|Exodus\s*(?:·\s*)?(?:chs?\.?\s*)?(?:1[7-9]|1–1[7-9])|Ex\.\s*1[5-8]–1[7-8]|Blue\s*(?:·\s*)?(?:chs?\.?\s*)?(?:1[7-9]|2[0-9]|1–2[0-9])|Return\s*(?:·\s*)?(?:chs?\.?\s*)?(?:2[1-9]|1–2[1-9])/i;
  for (const id of ids) {
    const dir = path.join(ROOT, "data", id);
    const files = fs.readdirSync(dir, { recursive: true }).filter(f => String(f).endsWith(".json"));
    for (const rel of files) {
      const raw = fs.readFileSync(path.join(dir, String(rel)), "utf8");
      assert.doesNotMatch(raw, /https?:\/\//i, `${id}/${rel} uses 100% Track B citations (zero web URLs)`);
      assert.doesNotMatch(raw, badChapters, `${id}/${rel} has no nonexistent chapter bounds`);
    }
  }
});

test("Severian returns to the same steps and sees the Wall before reaching it", () => {
  const [shadow, citadel] = require("../data/solar-nessus/map.json").books
    .map(file => require("../data/solar-nessus/" + file));
  const stops = book => book.routes.find(r => r.name === "Severian").stops;
  const away = stops(shadow), back = stops(citadel);
  assert.equal(away[0], "Citadel River Steps");
  assert.ok(back.includes(away[0]));
  assert.ok(back.some(s => /barbican/i.test(s)));
  const tower = away.indexOf("Western Bartizan"), hill = away.indexOf("Moonlit Hill inside the Wall");
  assert.ok(tower > 0 && hill > tower);
  assert.match(away[tower - 1], /illuminated bridge/i);
  assert.match(away.at(-1), /piteous gate/i);
  assert.ok(require("../data/solar-nessus/passages.json").some(p => p.names?.includes("Agia") && p.break));
});
