const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { library } = require("../tools/data");
const { loadSourceGroup } = require("../tools/kit/source");
const { series } = require("../atlas/reader/progress");
const AtlasTimelineLayout = require("../atlas/render/timeline-layout");
const AtlasGenealogy = require("../atlas/render/genealogy");
const AtlasDiagram = require("../atlas/render/diagram");
const { volumeFaults } = require("../atlas/reader/series-check");
const stated = require("../atlas/reader/volumes.json");

const { worlds } = library({
  ids: ["coldfire", "coldfire-genealogy", "coldfire-timeline", "coldfire-phase", "coldfire-east", "coldfire-camp", "coldfire-bond", "coldfire-forest", "coldfire-longmonth",
    "urth", "solar-blue-green", "solar-whorl", "solar-cycle-genealogy", "solar-cycle-timeline",
    "wizard-knight-mythgarthr", "wizard-knight-utgard", "wizard-knight-worlds", "wizard-knight-genealogy", "wizard-knight-timeline", "wizard-knight-oaths",
    "dune-genealogy", "dune-timeline", "malazan-timeline", "monte-cristo", "monte-cristo-timeline"],
  vectorOnly: true, reliefTier: "none",
});
const world = id => worlds.find(w => w.id === id);
const coldfire = worlds.filter(w => w.title === world("coldfire").title);
const solar = worlds.filter(w => w.title === world("urth").title);
const source = file => fs.readFileSync(path.join(__dirname, "../atlas/reader", file), "utf8");

// The reader's own modules, without a page.
function reader(id, { files = ["state.js", "journeys-ui.js", "visits.js", "dynamic-ui.js"], nodes = {}, ...more } = {}) {
  const $ = key => nodes[key] ??= { style: {}, dataset: {}, classList: { toggle() {}, contains: () => false, add() {}, remove() {} },
    setAttribute() {}, removeAttribute() {}, focus() {}, replaceChildren() {}, querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML() {} };
  const context = vm.createContext({
    Cartography: {}, AtlasCanvas: {}, AtlasLabels: {}, Journeys: require("../atlas/journeys"),
    AtlasTimelineLayout, AtlasGenealogy, AtlasDiagram, URLSearchParams, MythographSeries: series, console,
    window: { innerWidth: 1360, innerHeight: 900 }, setTimeout, clearTimeout,
    document: { getElementById: $, querySelector: () => null, addEventListener() {} }, ...more,
  });
  for (const file of files) vm.runInContext(source(file), context);
  const MR = context._MR;
  for (const w of worlds) {
    MR.shelves.set(w.title, [...(MR.shelves.get(w.title) || []), w]);
    MR.worldsById.set(w.id, w);
  }
  MR.data = world(id);
  MR.shelfItems = MR.shelves.get(MR.data.title);
  MR.chartKeyFor = w => w.geography.chart || "land";
  MR.indexPeople?.(MR.shelfItems);
  return MR;
}

test("the reading order is the one the volumes came out in, not the order of events", () => {
  const { volumes } = loadSourceGroup("coldfire").manifest;
  const by = key => [...volumes].sort((a, b) => a[key] - b[key]).map(v => v.title);
  assert.notDeepEqual(by("order"), by("story_order"));
  assert.deepEqual(world("coldfire-timeline").books.map(b => b.title), by("story_order"), "the timeline lists its volumes as the story runs");
  assert.deepEqual(series.readingOrder(coldfire), by("order"));
  // A timeline that states an order has the last word.
  const own = by("order").reverse();
  assert.deepEqual(series.readingOrder(changed(coldfire, "coldfire-timeline", w => { w.geography.dynamic = { ...w.geography.dynamic, bookOrder: own }; })), own);
  // Where the sheets only know the story's order, the reader has the other one.
  assert.notEqual(world("malazan-timeline").books[0].title, "Gardens of the Moon");
  assert.equal(series.readingOrder([world("malazan-timeline")])[0], "Gardens of the Moon");
});

test("a volume that shares its title with the series counts, and sections of a tree are not", () => {
  const order = series.readingOrder(worlds.filter(w => w.title === "Dune"));
  assert.equal(order[0], "Dune");
  assert.ok(!order.includes("Lineages & Key Threads"), order.join());
});

test("one part that two sheets word differently is one volume, and two parts of one day stay two", () => {
  const sheet = titles => ({ books: titles.map(title => ({ title, routes: [] })), geography: {} });
  const one = [sheet(["Days 1–3 · Arrival", "Days 4–5 · Cipher"]), sheet(["Days 1–3 · Arrival", "Days 4–5 · Severinus"])];
  const order = series.readingOrder(one);
  assert.deepEqual(order, ["Days 1–3 · Arrival", "Days 4–5 · Cipher"]);
  assert.equal(series.place(order, "Days 4–5 · Severinus"), 1);
  assert.equal(series.readingOrder([sheet(["Part One · I", "Part One · II"])]).length, 2);
});

test("a person is followed only to events where they are present", () => {
  const follow = (id, volume, name, timeline) => {
    const MR = reader(id), route = MR.data.books.find(b => b.title === volume).routes.find(r => r.name === name);
    MR.routes = [route];
    return MR.presentEvents({ entity_id: [route.entity_id].flat(), names: new Set([MR.fold(name)]), label: name }, world(timeline)).map(e => e.id);
  };
  const { events, dynamic } = world("solar-cycle-timeline").geography;
  const severian = dynamic.actors.find(a => a.entity_id === "severian").id;
  const his = follow("urth", "The Citadel of the Autarch", "Severian", "solar-cycle-timeline");
  assert.ok(his.length > 5);
  assert.deepEqual([...his].sort(), events.filter(e => e.actors?.includes(severian)).map(e => e.id).sort());
  // To be told about, or only named, is not to be there.
  for (const [id, volume, name, person, timeline] of [["urth", "The Urth of the New Sun", "Valeria", "valeria", "solar-cycle-timeline"],
    ["coldfire", "Black Sun Rising", "Gerald Tarrant", "gerald-tarrant", "coldfire-timeline"]]) {
    const absent = world(timeline).geography.events.filter(e => e.roles?.[person]).map(e => e.id), found = follow(id, volume, name, timeline);
    assert.ok(absent.length, `${name} is spoken of somewhere`);
    for (const e of absent) assert.ok(!found.includes(e), `${name} is not present at ${e}`);
  }
});

test("one person is found on every other sheet by id, whatever each sheet calls them", () => {
  const MR = reader("solar-blue-green");
  const journeys = world("solar-blue-green").books.flatMap(b => b.routes);
  const holds = (x, id) => [x.entity_id || []].flat().includes(id);
  // Somebody whose journey and whose card in the tree bear different names, and who appears on the timeline too.
  const node = world("solar-cycle-genealogy").geography.nodes.find(n => journeys.some(r => holds(r, n.entity_id) && r.name !== n.name) &&
    world("solar-cycle-timeline").geography.dynamic.actors.some(a => holds(a, n.entity_id)));
  assert.ok(node, "the series calls one person by two names");
  const route = journeys.find(r => holds(r, node.entity_id) && r.name !== node.name);
  MR.routes = [route];
  const rows = MR.crossSheetActionsForCallout({ kind: "stop", visibleRoutes: [route] }).join("\n");
  assert.match(rows, /data-xref-node="[^"]+"/);
  assert.match(rows, /data-xref-event="[^"]+"/);
  assert.match(rows, /^<button type="button"/, "each one is a button, so the keyboard reaches it");

  // From the tree back to the map.
  MR.data = world("solar-cycle-genealogy");
  assert.match(MR.crossSheetActionsForCallout({ kind: "gnode", node }).join("\n"), /data-xref-world="solar-blue-green"/);

  // A person on a journey also links to a canonical diagram item when the shelf has one with spec[].
  const diagShelf = [
    ...solar,
    {
      id: "solar-test-structure",
      name: "Test Structure",
      title: world("urth").title,
      books: [],
      places: {},
      geography: { chart: "diagram", spec: [{ id: "node-silkhorn", label: "SilkHorn Structure", entity_id: node.entity_id }] },
    },
  ];
  MR.data = world("solar-blue-green");
  MR.shelfItems = diagShelf;
  MR.indexPeople(diagShelf);
  MR.routes = [route];
  assert.match(MR.crossSheetActionsForCallout({ kind: "stop", visibleRoutes: [route] }).join("\n"), /data-xref-world="solar-test-structure" data-xref-item="node-silkhorn"/);
});

test("an event opens its main place first", () => {
  const MR = reader("solar-cycle-timeline");
  const named = (w, id) => Object.keys(w.places.ids || {}).find(n => w.places.ids[n] === id && ["settlements", "estimates", "details"].some(kind => w.places[kind]?.[n]));
  let asked = 0;
  for (const shelf of [solar, coldfire]) {
    MR.data = shelf.find(w => w.geography.events);
    MR.shelfItems = shelf;
    // The sources name the main place of an event first. A map of the volume that tells it comes before the others.
    for (const event of MR.data.geography.events) {
      const main = shelf.filter(w => !MR.isDynamicChart(w) && w.books.some(b => event.books?.includes(b.title))).map(w => named(w, event.place_ids?.[0])).filter(Boolean);
      if (!main.length) continue;
      asked++;
      const [first] = MR.crossSheetActionsForCallout({ kind: "tevent", event }).filter(r => r.includes('"map-place"')).map(r => /<span>([^<]+)/.exec(r)[1]);
      assert.ok(main.map(MR.esc).includes(first), `${event.name} opens ${first}, and its main place is ${main[0]}`);
    }
  }
  assert.ok(asked > 40, String(asked));
});

test("everybody with an id on two sheets has a link in both directions", () => {
  const MR = reader("coldfire");
  const ids = x => [x.entity_id || []].flat();
  // Where each id is on a sheet, as something a reader can open.
  const holds = w => {
    const g = w.geography, found = new Map();
    const add = (x, open) => ids(x).forEach(id => found.set(id, [...(found.get(id) || []), open]));
    if (g.nodes) for (const node of g.nodes) add(node, { kind: "gnode", node });
    else if (g.events) {
      const actors = new Map([...(g.dynamic?.actors || []), ...(g.ribbons || [])].map(a => [a.id, a]));
      for (const event of g.events) for (const x of [...(event.actors || []).map(a => actors.get(a) || {}), ...Object.keys(event.roles || {}).map(entity_id => ({ entity_id }))])
        add(x, { kind: "tevent", event });
    } else if (Array.isArray(g.spec)) for (const item of g.spec) add(item, { kind: "ditem", item });
    else for (const route of w.books.flatMap(b => b.routes)) if (!route.members) add(route, { kind: "stop", visibleRoutes: [route] });
    return found;
  };
  let pairs = 0;
  for (const shelf of [coldfire, solar, worlds.filter(w => w.title === world("wizard-knight-mythgarthr").title)]) {
    MR.shelfItems = shelf;
    MR.indexPeople(shelf);
    for (const from of shelf) for (const [id, opens] of holds(from)) for (const to of shelf) {
      // An event leads to the tree. The tree leads on to the rest.
      if (to === from || !holds(to).has(id) || (from.geography.events && !to.geography.nodes)) continue;
      pairs++;
      MR.data = from;
      assert.ok(opens.some(open => {
        MR.routes = open.visibleRoutes || [];
        return MR.crossSheetActionsForCallout(open).some(row => row.includes(`data-xref-world="${to.id}"`));
      }), `${id}: ${from.id} to ${to.id}`);
    }
  }
  assert.ok(pairs > 100, String(pairs));
});

test("an address that names something unknown says so, and an honest one is silent", () => {
  const MR = reader("coldfire");
  const main = source("main.js");
  const at = main.indexOf("function missing(");
  const missing = vm.runInNewContext(main.slice(at, main.indexOf("\n  }\n", at) + 4) + "; missing", { MR });
  MR.isDynamicChart = () => false;
  const ask = (hash, stop = -1) => {
    MR.current = stop;
    const { params, strange } = MR.parseHashRoute("#coldfire" + hash);
    return missing(params, strange);
  };
  assert.match(ask("/b:nonsense"), /volume “nonsense”/);
  assert.match(ask("/b:black-sun-rising..nonsense"), /volume “nonsense”/);
  assert.match(ask("/b99"), /number 100/);
  // An old address counts in the volumes that the sheet once had. The one that has moved to another sheet is named.
  const { former } = world("coldfire"), stays = former.findIndex(t => world("coldfire").books.some(b => b.title === t)), gone = former.findIndex(t => !world("coldfire").books.some(b => b.title === t));
  assert.equal(ask(`/b${stays}`), "");
  assert.equal(ask(`/b${stays},${gone}`), `This sheet does not have the volume “${former[gone]}”.`);
  assert.match(ask("/j:nobody"), /journey “nobody”/);
  assert.match(ask("/b:black-sun-rising/j:damien-vryce/at:jaggonath~99"), /stop “jaggonath”, visit 99/);
  assert.match(ask("/r:nowhere"), /region “nowhere”/);
  assert.match(ask("/event:cf-rakh-131"), /means nothing here/);
  for (const honest of ["", "/b:black-sun-rising", "/b:black-sun-rising..crown-of-shadows", "/b:black-sun-rising/j:damien-vryce", "/pl:jaggonath"]) assert.equal(ask(honest), "", honest);
  assert.equal(ask("/b:black-sun-rising/j:damien-vryce/at:jaggonath", 1), "");
});

test("a sheet without ids still links by name", () => {
  const MR = reader("urth");
  const strip = w => ({ ...w, books: w.books.map(b => ({ ...b, routes: b.routes.map(({ entity_id, ...r }) => r) })),
    geography: { ...w.geography, nodes: w.geography.nodes?.map(({ entity_id, ...n }) => n) } });
  const old = solar.map(strip);
  MR.shelves.set(MR.data.title, old);
  MR.shelfItems = old;
  MR.data = old.find(w => w.id === "urth");
  const severian = MR.data.books.flatMap(b => b.routes).find(r => r.name === "Severian");
  assert.match(MR.crossSheetActionsForCallout({ kind: "stop", visibleRoutes: [severian] }).join(), /data-xref-node="severian"/);
});

test("a place tells what happens there by volume", () => {
  const MR = reader("coldfire");
  assert.equal(MR.placeNamed(MR.data, "jaggonath"), "Jaggonath");
  assert.equal(MR.placeNamed(MR.data, "shaitan"), "Shaitan");
  const all = MR.placeCard("Jaggonath");
  assert.match(all, /Black Sun Rising/);
  assert.match(all, /Damien Vryce/);
  assert.match(all, /class="place-note"/);
});

test("search finds a place once as a place", async () => {
  const nodes = { query: { value: "stone town", removeAttribute() {}, setAttribute() {} } };
  const MR = reader("urth", { nodes, files: ["state.js", "journeys-ui.js", "visits.js", "dynamic-ui.js", "search.js"] });
  Object.assign(MR, { worlds, atlasData: {}, searchFilterTitle: MR.data.title, ensureWorldLoaded: async w => w });
  MR.document = null;
  nodes["tours-data"] = null;
  MR.searchIndex = solar.flatMap(item => [
    ...item.books.flatMap(b => b.routes.flatMap(r => [...new Set(r.stops)].map(stop =>
      ({ item, label: stop, type: "Visit", b, r, stop, term: MR.fold(stop) })))),
    ...(item.geography.events || []).map(e => ({ item, label: e.name, type: "Event", term: MR.fold(e.name) })),
  ]);
  await MR.search();
  const places = MR.searchMatches.filter(h => h.type === "Place" && h.label === "Stone Town");
  assert.equal(places.length, 1);
  assert.ok(MR.searchMatches.some(h => h.type === "Event" && h.label.includes("Stone Town")));
  nodes.query.value = "house azure";
  await MR.search();
  assert.ok(MR.searchMatches.some(h => h.type === "Place" && h.label === "House Azure"));
});

test("a relationship card gives its passage and sources", () => {
  const nodes = {};
  const MR = reader("solar-cycle-genealogy", { nodes });
  Object.assign(MR, { viewW: 1360, viewH: 800, x: 0, y: 0, scale: 1, drawerInsetLeft: () => 0, style: Object.keys(world("solar-cycle-genealogy").styles)[0], updateUrlHash() {} });
  const g = MR.data.geography;
  const edge = g.edges.find(e => e.refs?.length && e.locator && g.nodes.some(n => n.id === e.from));
  assert.ok(edge, "the sheet carries sources on its lines");
  const geom = { nodes: g.nodes, edges: g.edges, unions: g.unions };
  MR.openDiagramCallout({ kind: "gedge", edge: { ...edge, _idx: 0, mid: [100, 100] }, geom }, { announce: false });
  const html = nodes.visits.innerHTML;
  assert.ok(html.includes(MR.esc(edge.locator)), html);
  assert.match(html, /Source/);
});

test("both text faces are asked for, and their arrival measures and paints again", async () => {
  const main = source("main.js");
  const body = main.slice(main.indexOf("const fonts = document.fonts;"), main.indexOf("}\n", main.indexOf('fonts.addEventListener?.("loadingdone"')) + 2);
  assert.ok(body.length > 200);
  const asked = [], calls = [];
  let arrive, later;
  const fonts = { load: face => { asked.push(face); return new Promise(r => { arrive = r; }); }, addEventListener: (type, f) => { later = f; } };
  const waits = [];
  const MR = { dom: { main: { hidden: false } }, data: {}, rendered: { valid: true }, lastLabelKey: "old", clearPlateCache: () => calls.push("plate"), schedule: () => calls.push("paint") };
  vm.runInNewContext(body, { MR, document: { fonts }, AtlasCanvas: { clearCaches: () => calls.push("text") }, Cartography: {}, Promise, setTimeout: (f, ms) => { waits.push(ms); f(); } });
  assert.ok(asked.some(f => /italic/.test(f)) && asked.some(f => /^700/.test(f)), asked.join());
  await MR.facesIn;
  assert.ok(waits.length === 1 && waits[0] <= 500, "a face that never comes holds the first sheet back only for a moment");
  assert.match(main, /await MR\.facesIn;\s+await syncFromHash\(\)/);
  assert.deepEqual(calls, []);
  later();
  assert.deepEqual(calls, ["text", "plate", "paint"]);
  assert.equal(MR.lastLabelKey, "");
  assert.equal(MR.rendered.valid, false);
  arrive();
});

test("an address finds a journey by any of its names, and by the first part of a double one", () => {
  const MR = reader("coldfire");
  const routes = [{ name: "Fernand" }, { name: "Rachel Weintraub", aliases: ["Moneta"] }, { name: "Vin / Valette" }];
  assert.equal(MR.routeFor(routes, "moneta"), routes[1]);
  assert.equal(MR.routeFor(routes, MR.slug("Rachel Weintraub")), routes[1]);
  assert.equal(MR.routeFor(routes, MR.slug("Vin")), routes[2]);
  assert.equal(MR.routeFor(routes, "nobody"), undefined);
});

const shelf = title => worlds.filter(w => w.title === title);
const changed = (list, id, change) => list.map(w => { if (w.id !== id) return w; const copy = structuredClone({ ...w, relief: null }); change(copy); return copy; });

test("a volume title that differs on one sheet is refused", () => {
  const dune = shelf("Dune");
  for (const title of ["Dune", "The Count of Monte Cristo", world("coldfire").title]) assert.deepEqual(volumeFaults(shelf(title), stated), [], title);
  assert.match(volumeFaults(changed(dune, "dune-timeline", w => { w.books[0].title = "Dune (1965)"; }), stated).join(), /“Dune \(1965\)” is not a volume/);
  assert.match(volumeFaults(changed(dune, "dune-timeline", w => { w.books.push({ title: "Key Threads", routes: [] }); }), stated).join(), /“Key Threads” is not a volume/);
  assert.match(volumeFaults(dune, {}).join(), /does not list its volumes/);
  // A year in brackets does not make another volume.
  const order = series.readingOrder(changed(dune, "dune-timeline", w => { w.books[0].title = "Dune (1965)"; }));
  assert.equal(series.place(order, "Dune (1965)"), 0);
});

test("a printed name tells its stop, its place or its note", () => {
  for (const id of ["wizard-knight-mythgarthr", "wizard-knight-utgard"]) {
    const { books, places } = world(id), stops = new Set(books.flatMap(b => b.routes.flatMap(r => (r.visits || []).map(v => v.id))));
    const drawn = new Set(["settlements", "estimates", "details", "titles"].flatMap(kind => Object.keys(places[kind] || {})));
    for (const [name, to] of Object.entries(places.about)) {
      assert.ok(drawn.has(name), `${id}: ${name} is told and not drawn`);
      if (to.stop) assert.ok(stops.has(to.stop), `${id}: ${name} opens ${to.stop}, which is on no journey`);
      for (const other of [to.place, ...(to.holds || [])].filter(Boolean)) assert.ok(drawn.has(other), `${id}: ${name} leads to ${other}, which is not drawn`);
    }
  }
  const utgardAbout = world("wizard-knight-utgard").places.about;
  assert.ok(utgardAbout && Object.keys(utgardAbout).length > 0, "wizard-knight-utgard has clickable reference notes");
});

test("a choice that an older edition saved in the browser is never read", () => {
  // Any touch of the storage would throw here.
  const localStorage = new Proxy({}, { get() { throw Error("the reader asked for a saved choice"); } });
  const MR = reader("coldfire", { localStorage });
  assert.deepEqual(Array.from(MR.readingOrder()), series.readingOrder(coldfire));
  assert.match(MR.placeCard("Jaggonath"), /Crown of Shadows/);
  for (const file of fs.readdirSync(path.join(__dirname, "../atlas/reader")).filter(f => f.endsWith(".js"))) assert.doesNotMatch(source(file), /mythograph\.read\b/, file);
});

test("a sheet opens on a tour, but not on an aside when somebody's own way is the main one", () => {
  const MR = reader("coldfire"), visits = [{}], chris = { name: "Chris", entity_id: "chris", major: true, visits }, aside = { name: "What really happened here", visits };
  assert.equal(MR.opening([chris, aside]), chris);
  assert.equal(MR.opening([{ ...chris, major: false }, aside]), aside);
  assert.equal(MR.opening([chris, aside, { ...aside, name: "The main tour", major: true }]), aside, "the tours stand in their own order");
  assert.equal(MR.opening([{ name: "Told nowhere" }]), undefined);
});
