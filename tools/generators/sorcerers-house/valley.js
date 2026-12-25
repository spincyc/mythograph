// The River and the Far Bank: a map on letter paper. The town lies on the paper by day. One
// great night comes from the far bank over the river and stops at the porch of the Black House,
// and two small pools of it lie farther off. Two ways join the banks. One is short, and a leg
// takes it. The other is long and round, and the car takes it.
// Facts and words come from sources/sorcerers-house by id. This file says where things stand;
// what is drawn there is in the files beside it that begin with valley-.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { weigh, writeJSON: writeText } = require("../../kit/write");
const labels = require("../../../atlas/render/labels");
const { sheetWords, sheetBooks, sheetTours, placeTier, tagSheet } = require("../../kit/source");
const { NIGHT, ICE, getSourceGroup, buildSourceIndex, scopeFilter, resolveSheetDir, writeStage } = require("./common");
const G = require("./valley-ground");
const W = require("./valley-woods");
const H = require("./valley-house");
const F = require("./valley-far");
const S = require("./valley-streets");
const T = require("./valley-town");
const L = require("./valley-lake");

const { group, place, round, dist, times } = K;
const { flat } = G;
const ID = "sorcerers-house-medicine-man";

// ---- where everything stands: the spot, and its name beside it ----
const BANK = [774, round(G.water(774, 1))];
const SPOT = {
  "mm-black-house": [614, 744, 0, 17], "mm-mrs-nabers": [930, 660, 0, -46], "mm-martha-star": [1104, 758, 0, 14], "mm-two-miles-downriver": [1040, 598, 0, 14],
  "mm-hospital": [318, 526, 0, 12], "mm-finn-house": [342, 588, 0, 12], "mm-hilton": [168, 616, 0, -11], "mm-police-hq": [224, 648, 0, -13], "mm-library-courthouse": [130, 801, 0, 14], "mm-riverman-inn": [350, 714, 0, 14],
  "mm-broad-street": [98, 562, 0, 14], "mm-country-hill": [278, 680, 0, -15], "mm-garden-happiness": [282, 784, 0, 14], "mm-doris-apartment": [262, 876, 0, 14], "mm-trelawny-office": [216, 790, 0, 14],
  "mm-port-saint-jude": [1290, 648, 0, 15], "mm-det-psj-bridge": [1308, 480, 14, 4], "mm-lakeshore-inn": [1236, 926, 0, 15], "mm-skotos-strip": [858, 334, -322, -172],
  "mm-kiki-woods": [770, 893, 0, 16], "mm-ruined-church": [1000, 893, 0, 16], "mm-wolf-pack-road": [1130, 906, 0, 16],
  "mm-det-greenwood-road": [1174, 230, 0, 0], "mm-det-old-willow": [268, 226, 0, 0], "mm-det-little-wood": [572, 474, 0, 0], "bh-river": [...BANK, 14, 3], "bh-front-porch": [...H.DECK, -37, 31],
};
const UNVISITED = ["mm-det-psj-bridge", "mm-det-little-wood"];
// The names that are read at rest, where something happens or the wood begins and ends: at, size.
const NAMES = {
  "mm-black-house": [512, 781, 18.5, "polity"], "mm-martha-star": [1140, 778], "mm-port-saint-jude": [1290, 717, 17.5, "polity"], "mm-lakeshore-inn": [1240, 945],
  "mm-det-greenwood-road": [1254, 226, 18.5, "plain", 9], "mm-det-old-willow": [186, 248],
};
// Footpaths, which join the roads: from the porch round the house and through the wood, and from
// Route 37 down among the oaks to the clearing. The car stops in front of a house.
const LEG = [H.DECK, [561, 712], [606, 718], [690, 718], [768, 710], [810, 674], [819, 612], [802, 538], BANK, [778, 400], [778, 362], [784, 344]], SHORE = LEG.indexOf(BANK);
const LANES = [[[930, 660], [930, 688]], [[1040, 598], [1040, 668]], [[318, 526], [312, 544]], [[342, 588], [308, 578], [288, 566]], [...M.simplify(L.WAY, 1), [1236, 926]]];
const PATHS = [...LANES, LEG, [[614, 744], [586, 728], [561, 712]], [[784, 344], [858, 334]], [[744, 29], [740, 140], [752, 230], [784, 304], [858, 334]], [[226, 226], [268, 226]]];

// ---- the roads as a net, so that every journey keeps to what is drawn ----
function walker() {
  const lines = [...Object.values(T.ROADS).map((r) => K.smooth(r, 12)), ...Object.values(S.LINES), T.SPAN, ...PATHS.map((p) => (p === LEG ? p.slice(0, SHORE + 1) : p))], nodes = [], links = [];
  const link = (a, b) => { const d = dist(nodes[a].at, nodes[b].at); links[a].push([b, d]); links[b].push([a, d]); };
  lines.forEach((line, n) => line.forEach((q, i) => { const steps = i ? Math.ceil(dist(line[i - 1], q) / 7) : 1; times(steps, (k) => { nodes.push({ at: i ? P.lerp(line[i - 1], q, (k + 1) / steps) : q, n }); links.push([]); if (i) link(nodes.length - 2, nodes.length - 1); }); }));
  nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j > i && a.n !== b.n && dist(a.at, b.at) < 7) link(i, j); }));
  const near = (p) => nodes.reduce((best, q, i) => (dist(p, q.at) < dist(p, nodes[best].at) ? i : best), 0);
  return (from, to) => {
    const a = near(from), b = near(to), far = nodes.map(() => Infinity), back = [], open = new Set([a]); far[a] = 0;
    while (open.size) { const i = [...open].reduce((m, k) => (far[k] < far[m] ? k : m)); if (i === b) break; open.delete(i); for (const [j, d] of links[i]) if (far[i] + d < far[j]) { far[j] = far[i] + d; back[j] = i; open.add(j); } }
    if (far[b] === Infinity) throw Error(`${ID}: no road from ${from} to ${to}`);
    const way = []; for (let i = b; i !== undefined; i = back[i]) way.unshift(nodes[i].at);
    const bends = M.simplify(way, 1.4).filter((p) => dist(p, from) > 5 && dist(p, to) > 5);
    return (bends.length ? bends : [P.lerp(from, to, 0.5)]).map((p) => p.map(round));
  };
}

// ---- the journeys ----
// What is only told of somebody's youth is no step on this road.
const PAST = ["martha_murrey/letter38-mm-black-house"];
const HOUSE = "mm-black-house", PORCH = "bh-front-porch", RIVER = "bh-river", STRIP = "mm-skotos-strip";
/** The visits of one traveller that this map can show. What goes on inside the house is one stop. */
function visitsOf(g, sheet, journey) {
  const here = new Set(sheet.scope.place_ids), indoors = (id) => { for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) if (p.id === HOUSE) return true; return false; };
  const all = g.byId.itineraries.get(journey.id).visits.filter((v) => !PAST.includes(v.id)).flatMap((v) => {
    const at = g.byId.scenes.get(v.scene_id)?.place_ids || [], leg = v.place_id === PORCH && (!v.scene_id || at.includes(RIVER));
    const spot = v.place_id === RIVER && at.includes(STRIP) ? STRIP : v.place_id === PORCH ? (leg ? PORCH : HOUSE) : here.has(v.place_id) ? v.place_id : indoors(v.place_id) && v.place_id !== RIVER ? HOUSE : null;
    return spot ? [{ ...v, at: spot }] : [];
  });
  const rank = (v) => (v.place_id === HOUSE ? 0 : v.place_id === "bh-garage" ? 1 : 2);
  const run = all.reduce((out, v) => { const last = out[out.length - 1]; if (v.at !== HOUSE || last?.at !== HOUSE) out.push(v); else if (rank(v) < rank(last)) out[out.length - 1] = v; return out; }, []);
  // Who comes and goes as often as Bax is not called home between two outings, if he is only in a
  // room or on the drive there. Those scenes are told on the sheet of the house.
  return run.length < 30 ? run : run.filter((v, i) => v.at !== HOUSE || rank(v) < 2 || !i || i === run.length - 1);
}
// A tour stops where its event happens, but for three: Nick is to sink the head in the river, Bax
// meets Lupine on the far side of it, and Kiki leaves the car on the road to the lake.
const STOP = { "river/head-on-tray": RIVER, "river/strip-lupine": STRIP, "lake/kiki": "mm-kiki-woods" };
const TINT = { bax_dunn: "#8a2f1d", lupine: "#6b3a78", doris_griffin: "#1f6660", martha_murrey: "#7a2a5c", george_dunn: "#2f4f86", cathy_ruth: "#8a5a12", rivermen: "#6d4c2c", nicholas_butler: "#4a4650", zwart_black: "#1f4a5c", "river-back": "#b3202f", "river-fight": "#1d6b4a", "river-lake": "#34508c", "river-town": "#7d5a16" };

// ---- words on the plate ----
// In the night a name stands on a slip of letter paper.
const slip = (text, x, y, size) => { const w = labels.typeWidth(text, size) + 13, h = size + 6; return group(flat([[x - w / 2, y - h + 4.6], [x + w / 2 - 2, y - h + 3.6], [x + w / 2, y + 4.4], [x - w / 2 + 2, y + 5.4]], ICE.white)); };
// What happens in the night is told on a strip of it, in the colour of the page, so that no edge shows round the letters.
const note = (lines, x, y, size) => { const lead = size * 1.14, w = Math.max(...lines.map((l) => labels.typeWidth(l, size, true, size * 0.04))) + 16, top = y - ((lines.length - 1) * lead) / 2 - size * 0.92, h = (lines.length - 1) * lead + size * 1.36; return flat([[x - w / 2, top + 1], [x + w / 2 - 2, top], [x + w / 2, top + h - 1], [x - w / 2 + 2, top + h]], "#f7e9c4"); };
// Where the letters do not say where a thing stands, its edge is broken.
const broken = (points, { open = false, on = 8, off = 6, w = 1.8, tint = NIGHT.ash } = {}) => { const loop = open ? points : [...points, points[0]], l = loop.slice(1).reduce((s, p, i) => s + dist(loop[i], p), 0), n = Math.round(l / (on + off)); return flat(P.joined(times(n, (i) => K.ribbon([P.along(loop, i / n).at, P.along(loop, (i + on / (on + off)) / n).at], w))), tint); };
const about = (x, y, rx, ry) => { const full = (v) => Math.sign(v) * Math.abs(v) ** 0.62; return broken(times(36, (i) => [x + rx * full(Math.cos((i * Math.PI) / 18)), y + ry * full(Math.sin((i * Math.PI) / 18))])); };
const BLOCK = [[24, 464], [200, 470], [366, 480], [372, 560], [374, 660], [388, 700], [410, 734], [412, 800], [410, 926], [56, 930], [24, 900]];
const NEXT_DOOR = K.smooth([[804, 772], [814, 742], [854, 720], [930, 699], [1010, 687], [1120, 682], [1180, 686], [1191, 712], [1194, 742], [1228, 758], [1231, 782], [1170, 790], [1060, 789], [1012, 803], [920, 809], [832, 806], [808, 792], [804, 772]], 7);
const ACROSS = K.smooth([[244, 306], [240, 180], [250, 90], [330, 48], [700, 46], [1090, 47], [1184, 66], [1196, 180], [1188, 380]], 7);
const KEY = [36, 58];

function plate({ say, tell, own }) {
  const [kx, ky] = KEY, rows = [], leg = K.smooth(LEG, 6);
  // The leg's own steps, red on white. thin leaves out every other one.
  const steps = (line, { thin = 1, w = 12, long = 21 } = {}) => { const l = line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0), n = Math.round(l / long), dash = (k, a, b, tint) => flat(P.joined(times(n, (i) => i).filter((i) => i % thin === 0).map((i) => K.ribbon([P.along(line, (i + a) / n).at, P.along(line, (i + (a + b) / 2) / n).at, P.along(line, (i + b) / n).at], k))), tint); return group(dash(w, 0.02, 0.78, ICE.white), dash(w - 4.4, 0.12, 0.68, H.BLOOD)); };
  rows.push(["key-leg", (y) => steps([[kx, y], [kx + 21, y], [kx + 42, y]], { w: 10 })], ["key-car", (y) => T.carWay([[kx, y], [kx + 34, y]], [0.96])], ["key-night", (y) => place(G.pool([[-17, -7], [0, -9], [17, -6], [18, 5], [2, 8], [-18, 6]]), kx + 19, y)], ["key-guess", (y) => about(kx + 19, y, 17, 8)]);
  const key = group(rows.map(([word, draw], i) => { const y = ky + i * 26, text = say(word); tell(text, { at: [round(kx + 52 + labels.typeWidth(text, 16.5, true, 0.66) / 2), y + 5], size: 16.5, kind: "plain" }); return draw(y); }));
  const bank = leg.findIndex(([, y], i) => i > 20 && y <= BANK[1] + 8), round_ = leg.slice(leg.findIndex(([, y]) => y > 711), bank), over = leg.slice(bank - 1, leg.findIndex(([, y]) => y < 374));
  const fighters = ["river-fight", "rivermen", "bax_dunn", "martha_murrey", "lupine", "zwart_black"];
  return group(
    G.paper(), G.block(BLOCK), broken(BLOCK), S.streets(), T.roads(), G.river(), broken(ACROSS, { open: true }), broken(NEXT_DOOR, { open: true }), G.night("great"), G.darkRiver(), G.night("lawn"), G.night("lake"),
    T.bridge(), T.carWay(), T.bridgeFront(), T.willow(), T.roadside(), own(["nicholas_butler"], T.downriver()), own(["bax_dunn", "doris_griffin"], T.port()), own(["martha_murrey"], place(T.marthas(), -27, -5)), own(["nicholas_butler", "river-back"], F.drowned(1176, 418)), S.town(own), own(["river-fight", "bax_dunn", "doris_griffin"], place(T.limousine(), 1056, 678, { scale: 0.72 })),
    W.oaks(), own(["rivermen"], F.watcher(548, 330, 0.74)), W.brush([[690, 1050]]), own([...fighters, "river-back"], group(place(F.fight(), -178, -26, { scale: 1.16 }), F.lupineOnHerLog(728, 338))), own(["river-fight", "river-back"], F.called(884, 366)),
    W.littleWood(), H.trail(leg.slice(leg.findIndex(([, y], i) => i > 20 && y < 640), bank)), own(["bax_dunn", "nicholas_butler", "cathy_ruth", "george_dunn", "zwart_black"], H.blackHouse()),
    own(["river-back", "lupine", "bax_dunn"], group(steps(K.smooth([[826, 762], [770, 766], [690, 765], [610, 757], [552, 744], [530, 716]], 8), { thin: 2, w: 9, long: 17 }), steps(round_), flat([[749, BANK[1] - 42], [752, 393], [806, 397]], "#5f6a60"), H.splash(778, 396), steps(over), F.thrower(738, BANK[1] + 5), H.strayLeg(H.DECK[0] - 22, H.DECK[1] + 1, 1.4), H.strayLeg(764, 360, 1.5, -38))),
    L.lakeNight(own), own(["river-back", "lupine", "martha_murrey", "bax_dunn"], place(L.lawn(), -80, 26)), key);
}

function buildValley(out) {
  const dir = resolveSheetDir(ID, out), g = getSourceGroup(), sheet = g.sheets[ID], { say, road } = sheetWords(g, ID), tier = (id) => placeTier(sheet, id);
  const scoped = scopeFilter(g.geography.places, sheet.scope.place_ids), nameOf = new Map(scoped.map((p) => [p.id, p.name])), strayed = [...scoped.filter((p) => !SPOT[p.id]).map((p) => p.id), ...Object.keys(SPOT).filter((id) => !nameOf.has(id))];
  if (strayed.length) throw Error(`${ID}: the view and the plate differ on ${strayed.join(", ")}`);
  const settlements = {}, estimates = {}, details = {}, titles = {}, tell = (text, spec) => { if (titles[text]) throw Error(`${ID}: "${text}" would stand twice`); titles[text] = spec; };
  const night = []; // the words that stand in the night, each on its own slip
  for (const { id, name } of scoped) {
    const [x, y, dx, dy] = SPOT[id];
    if (tier(id) === "estimate") estimates[name] = [x, y];
    else if (UNVISITED.includes(id)) details[name] = { at: [x, y], minZoom: 1.7, kind: "landmark", offset: [dx || 9, dy || 4] };
    else settlements[name] = { at: [x, y], offset: [dx, dy], kind: "illustrated", ...(id === HOUSE && { major: true }), ...(NAMES[id] || ["mm-riverman-inn", "mm-library-courthouse"].includes(id) ? { minZoom: 16 } : { minZoom: 1.7 }) };
  }

  // Tours and journeys, and the ways between their stops. The way of the leg comes first, for
  // there a new reader begins.
  const src = buildSourceIndex(g), walk = walker(), legs = new Map(), ways = scopeFilter(g.geography.connections, sheet.scope.connection_ids), used = new Set(), home = (id) => (id === PORCH ? HOUSE : id);
  const route = (name, tint, visits, more, travelers = []) => {
    visits.slice(1).forEach((v, i) => {
      const a = visits[i].at, b = v.at; if (a === b) return;
      const fit = ways.filter((c) => (c.from_id === home(a) && c.to_id === home(b)) || (!c.directed && c.from_id === home(b) && c.to_id === home(a))), way = fit.find((c) => c.traveler_ids?.some((id) => travelers.includes(id))) || (more.tour && fit.find((c) => c.break && a === "mm-martha-star")) || fit.find((c) => !c.traveler_ids);
      if (way) used.add(way.id);
      const wet = more.tour && a === RIVER && b === STRIP, key = way?.break || wet ? `${a}>${b}>${way?.break || "water"}` : [a, b].sort().join(">");
      if (!legs.has(key)) legs.set(key, { from: nameOf.get(a), to: nameOf.get(b), ...(way?.break ? { directed: true, break: way.break } : { mode: wet ? "river" : "land", via: wet ? LEG.slice(SHORE + 1) : walk(SPOT[a].slice(0, 2), SPOT[b].slice(0, 2)) }), names: new Set() });
      legs.get(key).names.add(name);
    });
    return { name, tint, ...(more.major && { major: true }), ...(more.time && { time: more.time }), note: more.note, stops: visits.map((v) => nameOf.get(v.at)), refs: [...new Set(visits.flatMap((v) => src.refs(v.refs)))], visits: visits.map((v) => ({ id: v.id.replaceAll("_", "-"), place: nameOf.get(v.at), label: v.label, locator: v.locator, note: v.note, refs: src.refs(v.refs), ...(v.links && { links: v.links }) })) };
  };
  const [volume] = sheetBooks(g, ID), routes = [
    ...sheetTours(g, ID).map((t) => route(t.name, TINT[t.id], t.stops.map((s) => { const e = g.byId.events.get(s.event_id) || g.byId.entities.get(s.entity_id); return { ...e, ...(s.note && { note: s.note }), ...(s.refs && { refs: s.refs }), ...(s.locator && { locator: s.locator }), id: s.id, label: s.label || e.name, at: STOP[s.id] || e.place_id }; }), { ...t, tour: true })),
    ...volume.routes.map((r) => route(r.name, TINT[r.key], visitsOf(g, sheet, r), r, r.traveler_ids)),
  ];
  const passages = [...legs.values()].map(({ names, ...p }) => ({ ...p, ...(p.break || p.mode === "river" ? { names: [...names] } : {}) }));
  const idle = ways.filter((c) => !used.has(c.id)).map((c) => c.id);

  // Whose a part is: it keeps its colour when a reader chooses that journey or that tour.
  const called = new Map([...volume.routes.map((r) => [r.key, r.name]), ...sheetTours(g, ID).map((t) => [t.id, t.name])]), own = (keys, part) => K.belongs(keys.map((k) => { if (!called.has(k)) throw Error(`${ID}: no journey ${k}`); return called.get(k); }), part);
  // The words of the plate.
  const estimate = (id, text = nameOf.get(id), size = 13.5) => { const [x, y, dx, dy] = SPOT[id]; tell(text, { at: [x + dx, y + dy], size, kind: "plain" }); return slip(text, x + dx, y + dy, size); };
  tell(sheet.name, { at: [182, 378], size: 31, kind: "polity", wrap: 13 });
  tell(`${sheet.title}, by ${sheet.author}`, { at: [182, 420], size: 16, kind: "plain" });
  const scene = group(plate({ say, tell, own })), strip = estimate(STRIP, undefined, 26);
  for (const [id, [x, y, size = 18.5, kind = "plain", wrap]] of Object.entries(NAMES)) tell(nameOf.get(id), { at: [x, y], size, kind, ...(wrap && { wrap }) });
  tell(say("town"), { at: [128, 914], size: 18.5, kind: "polity" }); tell(nameOf.get("mm-riverman-inn"), { at: [347, 634], size: 18.5, kind: "plain", wrap: 9 }); tell(say("town-library"), { at: [122, 824], size: 18.5, kind: "plain" }); tell(say("town-courthouse"), { at: [108, 748], size: 18.5, kind: "plain" });
  tell(say("paxton"), { at: [1066, 720], size: 18.5, kind: "warning", wrap: 13 }); tell(road("road-state-route-37"), { at: [1254, 104], size: 18.5, kind: "plain", wrap: 9 });
  for (const [word, x, y, wrap] of [["porch", 723, 677, 13], ["river", 590, 428], ["strip", 584, 366], ["fight", 944, 408, 23]]) {
    const text = say(word), lines = wrap ? labels.wrapped(text, wrap) : [text];
    tell(text, { at: [x, y], size: 18.5, kind: "warning", ...(wrap && { wrap }) }); night.push(note(lines, x, y, 18.5));
  }
  const slips = group(strip, night);
  const named = { riverpath: "road-riverpath", broad: "road-broad", wilson: "road-wilson", railway: "road-railway", walnut: "road-walnut" };
  const land = { coast: [], roads: [...Object.entries({ ...T.ROADS, ...S.LINES }).map(([key, points]) => ({ ...(named[key] && { name: road(named[key]) }), kind: "road", points: M.simplify(K.smooth(points, 12), 0.8).map((p) => p.map(round)) })), { kind: "road", points: T.SPAN }, ...PATHS.map((points) => ({ kind: "road", points: points.map((p) => p.map(round)), minZoom: 2.4 }))] };

  const drawn = group(scene, slips), geoSrc = buildSourceIndex(g, sheet.sources);
  const box = (r) => { const pts = r.place_ids.filter((id) => SPOT[id]).map((id) => SPOT[id]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(16, Math.min(...xs) - 70), y0 = Math.max(16, Math.min(...ys) - 80); return [round(x0), round(y0), round(Math.min(1384, Math.max(...xs) + 70) - x0), round(Math.min(944, Math.max(...ys) + 40) - y0)]; };
  const geography = { chart: "land", climate: "none", symbolScale: 0.5, note: sheet.note, sources: geoSrc.list, structures: drawn.structures.map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) })).filter((s) => s.points.length > 2), ...(drawn.lines.length && { lines: drawn.lines }) };
  const places = { settlements, estimates, details, titles, regions: Object.fromEntries(scopeFilter(g.geography.regions, sheet.scope.region_ids).map((r) => [r.name, box(r)])) };
  const book = { title: volume.title, unit: volume.unit, series: volume.series, limits: volume.limits, sources: src.list, routes };
  tagSheet(g, ID, { geography, places, books: [book] });
  const map = { version: 1, standard: 3, id: ID, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), layout: "dense", companion: sheet.companion, preview: [0, 0, 1400, 960], geography: "geography.json", land: "land.json", places: "places.json", passages: "passages.json", books: ["book-01.json"] };
  for (const [file, doc] of Object.entries({ map, geography, land, places, passages, "book-01": book })) writeText(path.join(dir, `${file}.json`), doc);
  writeStage(dir);
  return { ...weigh(path.join(dir, "map.json")), idle };
}

module.exports = { buildValley };

if (require.main === module) {
  const { bytes, limit, idle } = buildValley(process.argv[2]);
  console.log(`${ID}: ${(bytes / 1024).toFixed(1)} of ${limit / 1024} KiB${idle.length ? `, ways that nobody takes: ${idle.join(", ")}` : ""}`);
}
