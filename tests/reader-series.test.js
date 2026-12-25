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
const { volumeFaults, nameFaults, joinedNames, looksAhead } = require("../atlas/reader/series-check");
const stated = require("../atlas/reader/volumes.json"), ahead = require("../atlas/reader/ahead.json");

const { worlds } = library({
  ids: ["coldfire", "coldfire-genealogy", "coldfire-timeline", "coldfire-phase", "coldfire-east", "coldfire-camp", "coldfire-bond", "coldfire-forest", "coldfire-longmonth",
    "urth", "solar-blue-green", "solar-whorl", "solar-cycle-genealogy", "solar-cycle-timeline", "solar-cycle-epistemic",
    "wizard-knight-mythgarthr", "wizard-knight-worlds", "wizard-knight-genealogy", "wizard-knight-timeline", "wizard-knight-oaths",
    "dune-genealogy", "dune-timeline", "malazan-timeline", "malazan-genealogy", "dark-timeline", "hyperion-timeline",
    "monte-cristo", "monte-cristo-timeline", "foundation-timeline", "foundation-genealogy", "black-company-genealogy", "black-company-timeline"],
  vectorOnly: true, reliefTier: "none",
});
const world = id => worlds.find(w => w.id === id);
const coldfire = worlds.filter(w => w.title === world("coldfire").title);
const solar = worlds.filter(w => w.title === world("urth").title);
const source = file => fs.readFileSync(path.join(__dirname, "../atlas/reader", file), "utf8");

function memory(start = {}) {
  const kept = { ...start };
  return { kept, getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); } };
}

// The reader's own modules, without a page.
function reader(id, { storage = memory(), files = ["state.js", "journeys-ui.js", "visits.js", "dynamic-ui.js"], nodes = {}, ...more } = {}) {
  const $ = key => nodes[key] ??= { style: {}, dataset: {}, classList: { toggle() {}, contains: () => false, add() {}, remove() {} },
    setAttribute() {}, removeAttribute() {}, focus() {}, replaceChildren() {}, querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML() {} };
  const context = vm.createContext({
    Cartography: {}, AtlasCanvas: {}, AtlasLabels: {}, Journeys: require("../atlas/journeys"),
    AtlasTimelineLayout, AtlasGenealogy, AtlasDiagram, URLSearchParams, MythographSeries: series, localStorage: storage, console,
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
});

test("after the first volume no form shows what later volumes tell", () => {
  const order = series.readingOrder(solar);
  const [map, tree, timeline, board] = ["urth", "solar-cycle-genealogy", "solar-cycle-timeline", "solar-cycle-epistemic"]
    .map(id => series.maskWorld(world(id), order, 0));
  assert.deepEqual(map.books.map(b => b.title), ["The Shadow of the Torturer"]);
  assert.ok(Object.hasOwn(world("urth").places.settlements, "Mount Typhon") && !Object.hasOwn(map.places.settlements, "Mount Typhon"));
  const all = world("solar-cycle-timeline").geography, told = new Set(all.events.filter(e => e.reveal === order[0]).map(e => e.id));
  assert.ok(told.size > 3 && told.size < 15, String(told.size));
  assert.deepEqual(new Set(timeline.geography.events.map(e => e.id)), told);
  const severian = tree.geography.nodes.find(n => n.name === "Severian");
  assert.equal(severian.note, "");
  assert.ok(severian._later, "says where more is told");
  const here = new Set(tree.geography.nodes.map(n => n.id));
  assert.ok(tree.geography.edges.every(e => here.has(e.from) && here.has(e.to)));
  assert.ok(board._closed);
  for (const era of timeline.geography.eras) assert.ok(!/Tzadkiel|Long Sun|Short Sun/.test(era.label), era.label);
  const last = Math.max(...timeline.geography.events.map(e => e.t));
  assert.ok(all.axis.ticks.some(t => t.t > last));
  assert.ok(timeline.geography.axis.ticks.every(t => t.t <= last), "the axis stops with the told events");
  // Nothing of a hidden event or person is left in any text of the copies.
  const text = JSON.stringify([map, tree, timeline].map(({ _from, ...w }) => w));
  for (const word of ["Typhon", "Yesod", "Tzadkiel", "Apu-Punchau", "Master Ash", "Silk"]) assert.ok(!text.includes(word), word);
});

test("the original stays whole, and the last volume shows everything", () => {
  const order = series.readingOrder(coldfire), full = world("coldfire-timeline");
  const before = full.geography.events.length;
  series.maskWorld(full, order, 0);
  assert.equal(full.geography.events.length, before);
  assert.equal(series.maskWorld(full, order, order.length - 1).geography.events.length, before);
});

test("a volume that shares its title with the series is offered, and sections of a tree are not", () => {
  const order = series.readingOrder(worlds.filter(w => w.title === "Dune"));
  assert.equal(order[0], "Dune");
  assert.ok(!order.includes("Lineages & Key Threads"), order.join());
  const first = series.maskWorld(world("dune-timeline"), order, 0).geography.events;
  assert.ok(first.length && first.every(e => e.books.includes("Dune")), "the first volume shows its own events");
  assert.ok(!first.some(e => e.books.every(b => b !== "Dune")));
});

test("a source that only names the series does not date a thing", () => {
  const order = ["Dune", "Dune Messiah", "Children of Dune"];
  assert.deepEqual(series.sourceVolumes(["https://en.wikipedia.org/wiki/Dune_(novel)", "https://en.wikipedia.org/wiki/Dune_Messiah",
    "https://www.example.org/dune/why-is-he-in-every-book", "Frank Herbert, Dune, part one"], order, "Dune"), [0, 1, Infinity, 0]);
});

test("one part that two sheets word differently is one volume, and two parts of one day stay two", () => {
  const sheet = titles => ({ books: titles.map(title => ({ title, routes: [] })), geography: {} });
  const one = [sheet(["Days 1–3 · Arrival", "Days 4–5 · Cipher"]), sheet(["Days 1–3 · Arrival", "Days 4–5 · Severinus"])];
  const order = series.readingOrder(one);
  assert.deepEqual(order, ["Days 1–3 · Arrival", "Days 4–5 · Cipher"]);
  assert.equal(series.place(order, "Days 4–5 · Severinus"), 1);
  assert.equal(series.readingOrder([sheet(["Part One · I", "Part One · II"])]).length, 2);
});

test("a journey does not stop at an event of a later volume, or tell a stop with later knowledge", () => {
  for (const [title, ids] of [["Malazan", ["malazan-timeline"]], ["Dune", ["dune-timeline"]], [world("coldfire").title, ["coldfire", "coldfire-timeline"]]]) {
    const order = series.readingOrder(worlds.filter(w => w.title === title));
    for (const w of ids.map(world)) for (let through = 0; through < order.length - 1; through++) {
      const copy = series.maskWorld(w, order, through);
      const shown = new Set((copy.geography.events || []).map(e => e.name));
      const hidden = new Set((w.geography.events || []).map(e => e.name).filter(n => !shown.has(n)));
      const ahead = order.slice(through + 1).filter(t => t.includes(" ") && !order.slice(0, through + 1).some(o => o.includes(t)));
      for (const b of copy.books) for (const r of b.routes) {
        assert.ok(!r.stops.some(s => hidden.has(s)), `${w.id}: ${r.name} up to ${order[through]}`);
        assert.ok(!r.visits || r.visits.length === r.stops.length);
        for (const v of r.visits || []) for (const t of ahead) assert.ok(!`${v.label} ${v.note} ${v.locator}`.includes(t), `${w.id}: ${r.name}, ${v.locator}`);
      }
    }
  }
  // An honest journey of one volume keeps every stop and word.
  const order = series.readingOrder(coldfire), knight = world("wizard-knight-mythgarthr");
  const own = worlds.filter(w => w.title === knight.title);
  assert.deepEqual(series.maskWorld(knight, series.readingOrder(own), 0).books[0].routes[0].stops, knight.books[0].routes[0].stops);
  assert.equal(series.maskWorld(world("coldfire"), order, order.length - 1).books.length, world("coldfire").books.length);
});

test("a saved volume that the series no longer has hides everything and asks again", () => {
  const title = world("coldfire").title;
  const MR = reader("coldfire", { storage: memory({ [series.KEY]: JSON.stringify({ [title]: "The Black Sun" }) }) });
  assert.equal(MR.readThrough().unknown, true);
  for (const w of coldfire) {
    const copy = MR.shown(w);
    assert.ok(copy._closed, w.id);
    assert.deepEqual([copy.books.length, copy.geography.events?.length || 0, copy.geography.nodes?.length || 0], [0, 0, 0], w.id);
  }
  MR.saveReadThrough(title, "Black Sun Rising");
  assert.ok(!MR.readThrough().unknown);
  assert.equal(MR.shown(world("coldfire")).books.length, 1);
});

test("the choice is kept per series, and refused or damaged storage shows everything", () => {
  const storage = memory();
  const MR = reader("coldfire", { storage });
  assert.equal(MR.readThrough(), null);
  assert.equal(MR.shown(MR.data), MR.data);
  MR.saveReadThrough(MR.data.title, "Black Sun Rising");
  assert.equal(MR.readThrough().index, 0);
  assert.equal(MR.readThrough(world("wizard-knight-mythgarthr").title), null);
  const again = reader("coldfire", { storage });
  assert.equal(again.readThrough().volume, "Black Sun Rising");
  assert.equal(again.shown(again.data).books.length, 1);
  assert.equal(reader("coldfire", { storage: memory({ [series.KEY]: "{not json" }) }).readThrough(), null);
  const refused = { getItem() { throw Error("denied"); }, setItem() { throw Error("denied"); } };
  const blocked = reader("coldfire", { storage: refused });
  blocked.saveReadThrough(blocked.data.title, "Black Sun Rising");
  assert.equal(blocked.readThrough().index, 0, "still holds for this visit");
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
  for (const [id, volume, name, person, timeline] of [["urth", "The Urth of the New Sun", "Odilo", "odilo", "solar-cycle-timeline"],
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
  // Somebody whose journey and whose card in the tree bear different names, and who is on the board too.
  const node = world("solar-cycle-genealogy").geography.nodes.find(n => journeys.some(r => holds(r, n.entity_id) && r.name !== n.name) &&
    world("solar-cycle-epistemic").geography.spec.some(m => holds(m, n.entity_id)) && world("solar-cycle-timeline").geography.dynamic.actors.some(a => holds(a, n.entity_id)));
  assert.ok(node, "the series calls one person by two names");
  const route = journeys.find(r => holds(r, node.entity_id) && r.name !== node.name);
  MR.routes = [route];
  const rows = MR.crossSheetActionsForCallout({ kind: "stop", visibleRoutes: [route] }).join("\n");
  assert.match(rows, /data-xref-node="[^"]+"/);
  assert.match(rows, /data-xref-event="[^"]+"/);
  assert.match(rows, /data-xref-world="solar-cycle-epistemic" data-xref-item=/);
  assert.match(rows, /^<button type="button"/, "each one is a button, so the keyboard reaches it");

  // From the tree back to the map.
  MR.data = world("solar-cycle-genealogy");
  assert.match(MR.crossSheetActionsForCallout({ kind: "gnode", node }).join("\n"), /data-xref-world="solar-blue-green"/);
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
    return missing(world("coldfire"), params, strange);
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
  // A later volume is hidden, not unknown, and its title is not repeated.
  MR.saveReadThrough(MR.data.title, "Black Sun Rising");
  MR.data = MR.shown(MR.data);
  assert.equal(ask("/b:crown-of-shadows"), "Later volumes are hidden. Showing what you have read.");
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

test("a place tells what happens there by volume, and only as far as the reader has read", () => {
  const MR = reader("coldfire");
  assert.equal(MR.placeNamed(MR.data, "jaggonath"), "Jaggonath");
  assert.equal(MR.placeNamed(MR.data, "shaitan"), "Shaitan");
  const all = MR.placeCard("Jaggonath");
  assert.match(all, /Black Sun Rising/);
  assert.match(all, /Damien Vryce/);
  MR.saveReadThrough(MR.data.title, "Black Sun Rising");
  MR.shelfItems = MR.shelfItems.map(MR.shown);
  MR.data = MR.shown(MR.data);
  assert.equal(MR.placeNamed(MR.data, "shaitan"), "");
  assert.match(MR.placeCard("Jaggonath"), /class="place-note"/, "what the first volume tells stays");
  assert.doesNotMatch(MR.placeCard("Jaggonath"), /Crown of Shadows|Nightborn/);
});

test("search finds a place once as a place, and leaves out later volumes", async () => {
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
  MR.saveReadThrough(MR.data.title, "The Shadow of the Torturer");
  await MR.search();
  assert.deepEqual(Array.from(MR.searchMatches, h => h.label), []);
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

// One sheet as somebody sees it who has read up to a volume.
const upTo = (id, volume) => {
  const order = series.readingOrder(worlds.filter(w => w.title === world(id).title));
  assert.ok(series.place(order, volume) >= 0, volume);
  return series.maskWorld(world(id), order, series.place(order, volume));
};
const told = copy => JSON.stringify(copy, (key, value) => ["_from", "_name", "sources"].includes(key) ? undefined : value);

test("no button of a timeline names somebody the reader has not met, or a loop that is not closed", () => {
  const buttons = (id, volume) => {
    const { actors, loops } = AtlasTimelineLayout.describeControls(upTo(id, volume).geography);
    return [...actors, ...loops].map(x => x.label).join(" | ");
  };
  const season = series.readingOrder([world("dark-timeline")])[0];
  assert.doesNotMatch(buttons("dark-timeline", season), /Adam|Charlotte|Elisabeth|origin world/i);
  assert.match(buttons("dark-timeline", season), /Jonas/);
  assert.doesNotMatch(buttons("hyperion-timeline", "Hyperion"), /Moneta|Aenea|Raul/);
  assert.match(buttons("hyperion-timeline", "The Fall of Hyperion"), /Rachel \/ Moneta/);
  assert.doesNotMatch(buttons("dune-timeline", "Dune"), /Ghola/);
  assert.match(buttons("foundation-timeline", "Foundation and Empire"), /Bayta/);
  assert.doesNotMatch(buttons("foundation-timeline", "Foundation and Empire"), /Arkady/);
  assert.doesNotMatch(buttons("monte-cristo-timeline", world("monte-cristo").books[0].title), /Morcerf|Albert/);
  // Whatever the limit, a button is a name and never a bare id.
  for (const w of worlds.filter(w => w.geography.events)) for (const volume of series.readingOrder(worlds.filter(x => x.title === w.title)).slice(0, -1))
    for (const { label } of AtlasTimelineLayout.describeControls(upTo(w.id, volume).geography).actors) assert.match(label, /\p{Lu}/u, `${w.id} up to ${volume}`);
});

test("a person has no later name, title, form or kind", () => {
  const part = world("monte-cristo").books[0].title;
  const fernand = upTo("monte-cristo", part).books[0].routes.find(r => r.name === "Fernand Mondego");
  assert.ok(!fernand.aliases?.some(a => /Morcerf/.test(a)), String(fernand.aliases));
  assert.doesNotMatch(told(upTo("monte-cristo", part)), /Morcerf|Andrea Cavalcanti/);
  assert.match(told(upTo("foundation-genealogy", "Prelude to Foundation")), /Hummin/);
  assert.doesNotMatch(told(upTo("foundation-genealogy", "Foundation and Earth")), /Hummin/);
  const kellanved = upTo("malazan-genealogy", "Dancer’s Lament").geography.nodes.find(n => n._name === "Kellanved / Shadowthrone");
  assert.deepEqual([kellanved.name, kellanved.kind], ["Kellanved", "person"]);
  assert.deepEqual(upTo("black-company-genealogy", "Bleak Seasons").geography.dynamic.eras.filter(e => /Sleepy/.test(e.label)), []);
});

test("words that every volume repeats about a journey wait for the last of them", () => {
  const duncan = volume => upTo("dune-timeline", volume).books[0].routes.find(r => r.name === "Duncan Idaho");
  assert.equal(duncan("Dune").note, "");
  assert.match(world("dune-timeline").books[0].routes.find(r => r.name === "Duncan Idaho").note, /Hayt/);
});

test("an address still finds a journey whose name is cut", () => {
  const MR = reader("coldfire");
  const routes = [{ name: "Fernand" }, { name: "Rachel Weintraub", _name: "Rachel Weintraub (Moneta)" }, { name: "Vin / Valette" }];
  assert.equal(MR.routeFor(routes, MR.slug("Rachel Weintraub (Moneta)")), routes[1]);
  assert.equal(MR.routeFor(routes, MR.slug("Rachel Weintraub")), routes[1]);
  assert.equal(MR.routeFor(routes, MR.slug("Vin")), routes[2]);
  assert.equal(MR.routeFor(routes, "nobody"), undefined);
});

test("a sheet that stands alone is not emptied by a limit from the whole series", () => {
  const MR = reader("malazan-genealogy", { storage: memory({ [series.KEY]: JSON.stringify({ Malazan: "Dancer’s Lament" }) }) });
  assert.equal(MR.readThrough().volume, "Dancer’s Lament");
  MR.shelves.set("Malazan", [world("malazan-genealogy")]);
  assert.equal(MR.readThrough(), null);
  assert.equal(MR.shown(MR.data), MR.data);
});

test("a limit set in another tab is read again", () => {
  const storage = memory(), MR = reader("coldfire", { storage });
  assert.equal(MR.readThrough(), null);
  storage.setItem(series.KEY, JSON.stringify({ [MR.data.title]: "Black Sun Rising" }));
  MR.forgetReads();
  assert.equal(MR.readThrough().index, 0);
  assert.match(source("explorer.js"), /addEventListener\("storage", followOtherTabs\)/);
});

test("the chapters of a locator say which part it belongs to", () => {
  const order = series.readingOrder([world("monte-cristo")]);
  const read = series.numbersIn(order, "The Count of Monte Cristo");
  assert.deepEqual(read("Ch. 5"), [0]);
  assert.deepEqual(read("Ch. 44, 67, 110"), [2, 2, 2]);
  assert.deepEqual(read("1838, at the Opera"), []);
});

const shelf = title => worlds.filter(w => w.title === title);
const changed = (list, id, change) => list.map(w => { if (w.id !== id) return w; const copy = structuredClone({ ...w, relief: null }); change(copy); return copy; });

test("a volume title that differs on one sheet is refused", () => {
  const dune = shelf("Dune");
  for (const title of ["Dune", "The Count of Monte Cristo", world("coldfire").title]) assert.deepEqual(volumeFaults(shelf(title), stated), [], title);
  assert.match(volumeFaults(changed(dune, "dune-timeline", w => { w.books[0].title = "Dune (1965)"; }), stated).join(), /“Dune \(1965\)” is not a volume/);
  assert.match(volumeFaults(changed(dune, "dune-timeline", w => { w.books.push({ title: "Key Threads", routes: [] }); }), stated).join(), /“Key Threads” is not a volume/);
  assert.match(volumeFaults(changed(dune, "dune-genealogy", w => { w.geography.nodes[0].reveal = "Dune Mesiah"; }), stated).join(), /reveal “Dune Mesiah”/);
  assert.match(volumeFaults(dune, {}).join(), /does not list its volumes/);
  // The reader of a renamed volume is not shown the whole series.
  const order = series.readingOrder(changed(dune, "dune-timeline", w => { w.books[0].title = "Dune (1965)"; }));
  assert.equal(series.place(order, "Dune (1965)"), 0);
});

test("a note that uses a name before its volume is refused until somebody says why", () => {
  const monte = shelf("The Count of Monte Cristo");
  assert.deepEqual(nameFaults(monte, ahead), []);
  assert.deepEqual(nameFaults(solar, ahead), []);
  const line = changed(solar, "solar-cycle-timeline", w => { w.geography.events.find(e => e.id === "sc-necropolis").note += " Years on he stands before Tzadkiel."; });
  const faults = nameFaults(line, ahead);
  assert.equal(faults.length, 1, faults.join("\n"));
  assert.match(faults[0], /sc-necropolis: “tzadkiel” is first met in/);
  const say = reason => nameFaults(line, { unread: ahead.unread, reasons: { ...ahead.reasons, "solar-cycle-timeline / sc-necropolis": { tzadkiel: reason } } }).length;
  assert.equal(say("The first map already prints this name."), 0);
  assert.equal(say("ok"), 1, "a reason is a sentence");
  const part = monte.find(w => w.id === "monte-cristo").books[0];
  const early = changed(monte, "monte-cristo", w => { w.books[0].routes.find(r => r.name === part.routes.at(-1).name).note += " He outlives the suicide of Morcerf."; });
  assert.match(nameFaults(early, ahead).join(), /“morcerf” is first met in/);
  assert.deepEqual(nameFaults(coldfire, ahead), []);
  // A place tells its note as soon as the volume that it states is read.
  const place = changed(coldfire, "coldfire", w => { w.places.about.Briand.note += " Years on Jenseny sleeps here."; });
  assert.match(nameFaults(place, ahead).join(), /coldfire \/ place Briand: “jenseny” is first met in/);
});

test("what no word can prove is put to a judge", () => {
  // Both names are met in this volume. Only somebody who has read it can say.
  const line = changed(solar, "solar-cycle-timeline", w => { w.geography.events.find(e => e.id === "sc-necropolis").note += " He will send Thecla the knife."; });
  assert.equal(looksAhead(line).length, looksAhead(solar).length + 1);
  assert.ok(joinedNames(shelf(world("hyperion-timeline").title)).some(q => /Rachel \/ Moneta” from The Fall of Hyperion/.test(q)));
});

test("a painting shows what the volumes read so far have told, and keeps the rest dark", () => {
  const { maskWorld } = require("../atlas/reader/progress").series;
  const route = (name, place, more) => ({ name, stops: [place], refs: [], visits: [{ id: name, label: place, place, locator: "Ch. 1", note: "", refs: [], links: [] }], ...more });
  const square = (x, of) => ({ points: [[x, 0], [x + 20, 0], [x + 20, 20]], kind: "facet", ...(of && { of }) });
  const world = {
    id: "w", name: "A Hill", title: "A Saga", places: { settlements: { River: [0, 0], Roof: [500, 0] } },
    geography: { chart: "elevation", standard: 3, owners: ["First night", "Last dawn", "Marel"],
      structures: [square(0), square(100, [0]), square(200, [1]), square(300, [0, 1]), square(400, [1, 2]), square(500, [2])] },
    books: [{ title: "One", unit: "chapter", sources: [], routes: [route("First night", "River"), route("Marel", "River", { entity_id: "marel" })] },
      { title: "Two", unit: "chapter", sources: [], routes: [route("Last dawn", "Roof"), route("Marel", "Roof", { entity_id: "marel" })] }],
  };
  const left = (through) => maskWorld(world, ["One", "Two"], through).geography.structures.map((s) => s.points[0][0]);
  assert.deepEqual(left(0), [0, 100, 300, 500], "a scene of the second tour waits, even when somebody already met stands in it");
  assert.deepEqual(left(1), [0, 100, 200, 300, 400, 500]);
  // A part can name its volume itself, and so can a caption.
  const own = { ...world, author: "A. Writer", places: { ...world.places, titles: { "He sets a trap": [0, 0, 0, 12, "warning"], "She springs it": [9, 0, 0, 12, "warning"], "A Saga, by A. Writer": [5, 5, 0, 12, "plain"], "Of no known volume": [7, 5, 0, 12, "plain"] }, reveal: { "He sets a trap": "One", "She springs it": "Two" } },
    geography: { ...world.geography, owners: ["First night", "Two"], structures: [square(0, [0, 1]), square(100, [0])] } };
  assert.deepEqual(maskWorld(own, ["One", "Two"], 0).geography.structures.map((s) => s.points[0][0]), [100]);
  assert.deepEqual(Object.keys(maskWorld(own, ["One", "Two"], 0).places.titles), ["He sets a trap", "A Saga, by A. Writer"]);
  // On a timeline and a family sheet the drawing goes with its event or person.
  const line = { ...world, geography: { chart: "timeline", standard: 3, sources: ["One, Ch. 1", "Two, Ch. 1"], structures: [square(0), square(400)],
    events: [{ id: "a", name: "River", at: [10, 40], t: 0, refs: [0], locator: "One, Ch. 1" }, { id: "b", name: "Roof", at: [410, 40], t: 1, refs: [1], locator: "Two, Ch. 1" }] } };
  assert.deepEqual(maskWorld(line, ["One", "Two"], 0).geography.structures.map((s) => s.points[0][0]), [0]);
});

test("a printed name tells its stop, its place or its note, and nothing from a volume still unread", () => {
  const order = ["The Knight", "The Wizard"], full = world("wizard-knight-mythgarthr"), stopsOf = w => new Set(w.books.flatMap(b => b.routes.flatMap(r => (r.visits || []).map(v => v.id))));
  const names = p => new Set(["settlements", "estimates", "details", "titles"].flatMap(kind => Object.keys(p[kind] || {})));
  for (const w of [full, series.maskWorld(full, order, 0)]) {
    const stops = stopsOf(w), drawn = names(w.places);
    for (const [name, to] of Object.entries(w.places.about)) {
      assert.ok(drawn.has(name), `${name} is told and not drawn`);
      if (to.stop) assert.ok(stops.has(to.stop), `${name} opens ${to.stop}, which is on no journey`);
      for (const other of [to.place, ...(to.holds || [])].filter(Boolean)) assert.ok(drawn.has(other), `${name} leads to ${other}, which is not drawn`);
      if (w !== full && to.note) assert.equal(to.reveal, "The Knight", `${name} tells what a later volume knows`);
    }
  }
  assert.ok(full.places.about["A man in one night"].stop);
});
