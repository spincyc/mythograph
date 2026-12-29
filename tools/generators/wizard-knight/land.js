// From the Ice to the Fire: the coast of Mythgarthr as one sees it from high over the western sea.
// The north is on the left, and the sun rises at the top of the sheet and sets at its foot.
// The resting plate is a clean geographic reference map; character journeys and reading tours
// are layered dynamically in the reader from books[] and passages.json.
// Facts and words come from sources/wizard-knight by id. This file says where things stand; what
// is drawn there is in the files beside it that begin with land-.
//
// The book has no map. This is what it says, and what the ground follows (I is The Knight, II The Wizard):
//   Celidon is longer than wide and lies on the west coast. Forest goes on for hundreds of miles from
//     the Mountains of the Sun to the sea, and from the northern mountains to ploughed land (I p. 95).
//   One road, the War Way, leads north over the mountains (I pp. 24, 284). The pass is seen for an hour
//     from below, and the far side drops in many bends (II ch. 14). South of it come a valley with a
//     swift river, the gorge of the Mice, rocky hills and downs, and from a hill there one sees the
//     dark forest and the thread of the Griffin (I p. 307).
//   North of the pass lie brown hills without wood (I p. 381) and then a plain of dry grass (I p. 385).
//     Bymir's farm is half a mile north of the hill with one tree (I p. 406). Utgard is north of it on
//     the plain and is seen a day before one is there (I p. 374), past a low defile (II p. 710).
//   The Irring runs west to the sea at Irringsmouth, with the River Road on its north bank (I ch. 2).
//     Bluestone Island is a quarter of a mile off (I pp. 28-29), and the hut some days inland. From
//     there it is a day to Griffinsford and two to Glennidam, and past Glennidam a bald hill shows the
//     snow in the north (I p. 96). The Griffin springs from a stone griffin in the mountains (I ch. 69).
//   Forcetti is a port down the coast, and Sheerwall stands inland of it (I pp. 224-225). Goldenlawn is a
//     league and a half north of Redhall, and Redhall a week's slow ride north of Kingsdoom (II ch. 27).
//     Sevengates is five days east of the city.
//   South of the city is a desert, more than two weeks of it, before the snowy peak with smoke over it
//     (II ch. 37). It stands on the coast (I ch. 28). The army goes down the coast from there and bridges
//     the Greenflood after six days, comes to a road on cliffs, turns inland to the east and so to two
//     fords with the enemy on the north bank (II chs. 38-40).
//   The sea fight is three days out of Irringsmouth (I ch. 18). The Isle of Glas is seen towards sunset
//     by a ship that goes up the coast from the Mountain to Forcetti (I ch. 31).
// Nothing is told of the land beyond Utgard or east of the War Way, so nothing stands there. Jotunhome
// is left out, for its people keep the place secret. All distances are guesses.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { weigh, writeJSON: writeText } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const { MADDER, loadWKGroup, buildSourceIndex, scopeFilter, sheetBooks, sheetTours, resolveSheetDir, writeStage } = require("./common");
const G = require("./land-ground");
const H = require("./land-heights");
const W = require("./land-woods");
const B = require("./land-places");
const Y = require("./land-way");

const { group, round, dist, times } = K;
const ID = "wizard-knight-mythgarthr";

// ---- where everything stands: the spot, and where its name is set. A fifth number is the zoom the name waits for ----
const SPOT = {
  utgard: [126, 306, -46, 34], "low-defile": [208, 362, 0, 18, 5], "plain-of-jotunland": [286, 338, 0, -12, 5], "bymirs-farm": [262, 442, -78, 6], "meeting-hill": [314, 482, 12, 6, 5], "high-pass": [390, 311, -18, -24], "garvaons-cairn": [432, 336, 0, 14, 5],
  "defile-of-the-mice": [500, 314, 0, 14, 5], "lord-beels-camp": [610, 342, 0, -16, 3.2], "hulds-cottage": [654, 386, 0, -24, 3.2], "michaels-pool": [714, 412, 0, 18, 3.2], "grotto-of-the-griffin": [512, 496, 60, 10],
  griffinsford: [592, 538, -12, 16, 1.7], "griffin-river": [626, 548, 0, -14, 3.2], "bold-bertholds-hut": [664, 550, 48, 14], glennidam: [614, 444, 10, 22], "disiris-cave": [706, 474, 0, 14, 1.7], "outlaws-cave": [597, 398, -14, -18, 5],
  irringsmouth: [624, 654, -84, -2], "bluestone-island": [606, 742, 98, 8], forcetti: [836, 590, 12, -38], sheerwall: [852, 514, 0, -84], "nukaras-farm": [758, 524, 0, -20, 3.2],
  goldenlawn: [838, 330, -4, 25], redhall: [936, 368, 66, -2], kingsdoom: [946, 612, 4, 21], sevengates: [990, 420, 0, 14, 1.7],
  "desert-south-of-thortower": [1014, 566, 8, -54], "burning-mountain-camp": [1034, 586, 0, 14, 5], "round-tower": [1066, 556, 16, 0, 3.2], "port-by-the-mountain-of-fire": [1038, 674, -20, 36, 2.5], "mountain-of-fire": [1112, 330, 20, 244],
  greenflood: [1260, 578, 70, -274], "camp-at-the-greenflood": [1332, 532, 14, 10, 3.2], "inland-of-the-greenflood": [1368, 594, 0, 14, 3.2], "east-ford": [1296, 374, 14, -14, 3.2], "west-ford": [1278, 486, -18, 12, 3.2], "coastal-cliff-road": [1306, 648, 0, -24, 1.7], "forest-fight": [1048, 224, 0, 16, 5],
  "western-sea-battle": [522, 868, 0, 0, 3.2], "isle-of-glas": [868, 880, 0, 36], "open-sea-return": [1044, 832, 14, 8, 3.2],
};
// The names that carry the sheet, and those that need two lines. Nobody comes to these on the sheet.
const LARGE = ["utgard", "irringsmouth", "kingsdoom", "mountain-of-fire"], WRAP = { "mountain-of-fire": 9, "grotto-of-the-griffin": 12, "bold-bertholds-hut": 15 }, UNVISITED = ["sevengates", "forest-fight"];
const spot = (id) => SPOT[id].slice(0, 2);
// Rooms, camps and paths that this sheet does not show are at the place beside them.
const BESIDE = {
  "path-to-griffinsford": "griffin-river", "captains-cabin": "western-sea-battle", "detail-western-trader": "western-sea-battle", "cable-tier": "western-sea-battle", "winged-mans-pool-camp": "michaels-pool",
  "camp-after-the-ambush": "defile-of-the-mice", "camp-beyond-the-pass": "high-pass", "gorge-below-the-griffin": "grotto-of-the-griffin", "carved-griffin": "grotto-of-the-griffin", "morcaines-pavilion": "coastal-cliff-road", "greenflood-fords": "west-ford",
};
// Where a tour stops for its scene.
const STOP = { "ice/island": "bluestone-island", "ice/mice": "defile-of-the-mice", "pass/idnn": "high-pass", "war/fords": "east-ford" };
const TINT = { able_art: "#17803f", pouk: "#8a5a12", idnn: "#a8386a", bold_berthold: "#6b4a2c", toug: "#5a4aa0", svon: "#2f5fa6", arnthor: "#8c2430", marder: "#3c3f4c", "wk-road-ice": "#17803f", "wk-road-fire": "#0d5230", "wk-road-pass": "#2f5fa6", "wk-road-war": "#a3271f" };

// ---- the roads as a net, so that every journey keeps to what is drawn ----
const back = (line) => line.slice().reverse(), mid = (line) => M.simplify(line, 1.6).slice(1, -1);
const WAR_WAY = [...back(Y.TWO.utgard), ...back(Y.ONE.pass), [680, 350], [760, 340], [800, 366], [806, 410], [812, 474], [812, 514]].filter((p, i, all) => !i || dist(p, all[i - 1]) > 1);
// Only from these does anyone go by ship.
const PORTS = ["bluestone-island", "western-sea-battle", "open-sea-return", "port-by-the-mountain-of-fire", "forcetti"];
const SEA = ["boat", "fight", "sail", "north"], AWAY = ["below", "aelfrice", "down", "over", "fall", "up", "fords", "glennidam"];
const MOUNT_CLIMB = [[1038, 674], [1046, 622], [1066, 556], [1072, 496], [1082, 434], [1096, 380], [1110, 334]];
const JOTUN_WAY = [[410, 310], [362, 334], [336, 382], [322, 436], [314, 482], [286, 472], [262, 442]];
// Curved east-side forest track from Bold Berthold's Hut to Glennidam clear of the "Glennidam" title.
const GLENNIDAM_WAY = [[664, 550], [666, 508], [660, 466], [642, 448], [614, 444]];
// Dry-land coastal march above Forcetti Bay and Kingsdoom, and Redhall->Irringsmouth march clear of Sheerwall and Bold Berthold's Hut.
const MARCH_WAY = [[926, 388], [886, 378], [834, 388], [790, 424], [768, 492], [758, 560], [744, 608], [714, 636], [684, 642]];
const COAST_INLAND = [[684, 642], [712, 638], [742, 622], [766, 594], [798, 598], [836, 590]];
const FORCETTI_INLAND = [[836, 590], [868, 596], [906, 606], [946, 612], [978, 606], [1002, 594]];
const NORTH_SEA = [[1038, 674], [1028, 728], [984, 766], [918, 774], [858, 742], [830, 692], [826, 644], [824, 612]];
// Greenflood campaign ways: inland march from cliff road to camp, north-east along the east bank to the two fords, and direct short walk from camp to riverbank.
const GREENFLOOD_INLAND = [[1306, 648], [1346, 634], [1368, 594], [1356, 556], [1332, 532]];
const GREENFLOOD_FORDS = [[1332, 532], [1334, 462], [1326, 412], [1296, 374], [1268, 418], [1278, 486], [1306, 514], [1332, 532]];
const GREENFLOOD_BANK = [[1332, 532], [1296, 558], [1260, 578]];
function walker() {
  // Every place has a path to the nearest road, at the cliff one goes on along the edge, and in Irringsmouth from one road to the other.
  const legs = Object.entries({ ...Y.ONE, glennidamWay: GLENNIDAM_WAY, climb: MOUNT_CLIMB, jotunland: JOTUN_WAY, north: NORTH_SEA, ...Y.TWO, march: MARCH_WAY, coast: COAST_INLAND, forcetti: FORCETTI_INLAND, gfInland: GREENFLOOD_INLAND, gfFords: GREENFLOOD_FORDS, gfBank: GREENFLOOD_BANK }).filter(([id]) => !AWAY.includes(id)), all = legs.flatMap(([, l]) => l), nearest = (p) => all.reduce((a, b) => (dist(b, p) < dist(a, p) ? b : a));
  const lines = [
    ...legs.map(([id, l]) => [l, SEA.includes(id), 1]),
    [WAR_WAY, false, 0.72],
    [[spot("plain-of-jotunland"), spot("bymirs-farm")], false, 1],
    [[spot("forcetti"), Y.ONE.sheerwall[0]], false, 1],
    [[Y.ONE.river[0], COAST_INLAND[0]], false, 1],
    ...Object.keys(SPOT).filter((id) => !UNVISITED.includes(id)).map((id) => [[spot(id), nearest(spot(id))], false, 1]),
  ], nodes = [], links = [];
  const link = (a, b, wet, rate = 1) => { const d = dist(nodes[a].at, nodes[b].at) * rate; links[a].push([b, d, wet]); links[b].push([a, d, wet]); };
  lines.forEach(([line, wet, rate], n) => line.forEach((q, i) => { const steps = i ? Math.max(1, Math.ceil(dist(line[i - 1], q) / 7)) : 1; times(steps, (k) => { nodes.push({ at: i ? P.lerp(line[i - 1], q, (k + 1) / steps) : q, n, wet }); links.push([]); if (i) link(nodes.length - 2, nodes.length - 1, wet, rate); }); }));
  nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j > i && a.n !== b.n && a.wet === b.wet && dist(a.at, b.at) < 7) link(i, j, a.wet); else if (j > i && a.n !== b.n && a.wet !== b.wet && dist(a.at, b.at) < 5) link(i, j, false); }));
  const near = (p) => nodes.reduce((best, q, i) => (dist(p, q.at) < dist(p, nodes[best].at) ? i : best), 0);
  return (from, to, sail) => {
    const a = near(from), b = near(to), far = nodes.map(() => Infinity), back = [], open = new Set([a]); far[a] = 0;
    while (open.size) { const i = [...open].reduce((m, k) => (far[k] < far[m] ? k : m)); if (i === b) break; open.delete(i); for (const [j, d, wet] of links[i]) if ((sail || !wet) && far[i] + d < far[j]) { far[j] = far[i] + d; back[j] = i; open.add(j); } }
    if (far[b] === Infinity) throw Error(`${ID}: no road from ${from} to ${to}`);
    const way = []; let wet = 0; for (let i = b; i !== undefined; i = back[i]) { way.unshift(nodes[i].at); if (nodes[i].wet) wet++; }
    const via = M.simplify(way, 1.6).filter((p) => dist(p, from) > 6 && dist(p, to) > 6);
    return { via: (via.length ? via : [P.lerp(from, to, 0.5)]).map((p) => p.map(round)), mode: wet > way.length * 0.2 ? "sea" : "land" };
  };
}
// Ways that no road takes: through the air on Cloud, and through Aelfrice.
const FLIGHT_OVER = [[450, 294], [500, 232], [572, 178], [678, 152], [790, 174], [858, 220], [886, 278], [890, 336]];
const FLIGHT_NORTH = [[190, 240], [310, 198], [450, 182], [550, 242], [606, 344]];
const FLIGHTS = { "high-pass>goldenlawn": FLIGHT_OVER, "garvaons-cairn>goldenlawn": FLIGHT_OVER, "utgard>glennidam": FLIGHT_NORTH, "glennidam>utgard": back(FLIGHT_NORTH) };
const UT_GLAS = [[66, 410], [56, 560], [120, 726], [380, 836], [680, 892]];
const DEEPS = { "western-sea-battle>isle-of-glas": [[566, 922], [666, 934], [782, 920]], "isle-of-glas>open-sea-return": [[950, 886], [1016, 862]], "bymirs-farm>grotto-of-the-griffin": mid(Y.ONE.aelfrice).map((p) => p.map(round)), "glennidam>grotto-of-the-griffin": [[590, 474], [548, 488]], "utgard>isle-of-glas": UT_GLAS, "isle-of-glas>utgard": back(UT_GLAS) };
// Pure sea voyages and direct short bank walk. Composite tour breaks are attached dynamically from canonical itinerary notes.
const SAILS = {
  "western-sea-battle>open-sea-return": { mode: "sea", via: mid(Y.ONE.below).map((p) => p.map(round)) },
  "open-sea-return>port-by-the-mountain-of-fire": { mode: "sea", via: mid(Y.ONE.sail).map((p) => p.map(round)) },
  "port-by-the-mountain-of-fire>forcetti": { mode: "sea", via: mid(NORTH_SEA).map((p) => p.map(round)) },
  "forcetti>sheerwall": { mode: "land", via: mid([[836, 590], ...Y.ONE.sheerwall]).map((p) => p.map(round)) },
  "camp-at-the-greenflood>greenflood": { mode: "land", via: [[1296, 558]] },
};
// ---- geographic features and words on the resting reference plate ----
const TITLE = [182, 56], ROSE = [156, 858, 38];
const GLADES = [[614, 432, 34, 16], [588, 530, 36, 15], [672, 545, 34, 20], [706, 474, 34, 22], [654, 384, 28, 18], [714, 412, 38, 22], [610, 330, 40, 22], [634, 650, 60, 26], [597, 394, 22, 13], [752, 518, 38, 22]];
const at = (id, f, ...more) => f(...spot(id), ...more);
const broad = (t) => ({ ...t, part: G.whole(G.lighter(t.part, { small: 0, off: 1.1 })) });
const stage = (list) => list.slice().sort((a, b) => a.y - b.y).map((t) => t.part);
// River stepping-stone fords (without opposing banners).
const riverFord = (x, y) => B.on(y + 6, G.flat(P.joined(times(5, (i) => K.ring(x - 15 + i * 7.6, y + (i % 2) * 3, 4, 2.4, 6))), "#e6d9bd"));
const PLACES = [
  ["utgard", B.utgard], ["bymirs-farm", B.farm], ["meeting-hill", B.hill], ["grotto-of-the-griffin", B.grotto], ["griffinsford", B.ruinedVillage], ["glennidam", B.village], ["disiris-cave", B.cave], ["outlaws-cave", B.cave, "#a3ab6c"],
  ["hulds-cottage", B.cottage], ["michaels-pool", B.pool], ["sheerwall", B.sheerwall], ["nukaras-farm", B.nukara], ["forcetti", B.forcetti], ["irringsmouth", B.burned], ["goldenlawn", B.goldenlawn], ["redhall", B.redhall], ["kingsdoom", B.kingsdoom],
  ["sevengates", B.sevengates], ["east-ford", riverFord], ["west-ford", riverFord],
];
const things = () => [
  ...PLACES.map(([id, draw, ...more]) => at(id, draw, ...more)),
  B.berthold(668, 548),
];
const roadTrack = (points, w) => group(G.soft(K.ribbon(points, w + 1.8), "#8f7a58"), G.soft(K.ribbon(points, w), "#d7c59c"));
const NORTH_ROADS = [[WAR_WAY, 3.2], [Y.ONE.river, 2.4], [Y.ONE.sheerwall, 2.4], [Y.TWO.city, 2.4]];

function plate() {
  const ground = G.whole(group(H.sky(), G.lighter(H.sunrise(), { small: 5, off: 1.1 }), G.land(), ["irring", "griffin", "wulfkil", "small"].map(G.river), NORTH_ROADS.map(([pts, w]) => roadTrack(pts, w)), H.smoke(), H.volcano(), roadTrack(Y.TWO.greenflood, 2.6), G.river("greenflood")));
  return group(ground, B.mountainWalls(1080, 560).part, stage([...H.mice().map(broad), ...W.forest(GLADES).map(broad), ...things()]), G.sea(), G.sunset(), at("isle-of-glas", G.glas), at("bluestone-island", B.bluestone).part, M.rose(...ROSE, { tint: MADDER.red, turn: -90 }));
}

// Every colour costs the plate as much as a small house. Shades that no eye tells apart become
// one: on broad ground only the nearest, on a small thing also a neighbour. Dark stone shadow
// is held from the start, or it would turn brown.
function fewer(structures) {
  const rgb = (t) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16)); return [r * 0.5 + g + b * 0.4, (r - g) * 1.9, (b - g) * 1.7]; }, kept = ["#3b3640"], as = new Map(), wide = ({ points }) => Math.max(...points.map((p) => p[0])) - Math.min(...points.map((p) => p[0])) > 90;
  const count = (list) => { const n = new Map(); for (const s of list) if (s.tint) n.set(s.tint, (n.get(s.tint) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([t]) => t); };
  for (const [list, near] of [[structures.filter(wide), 12], [structures.filter((s) => !wide(s)), 60]]) for (const t of count(list)) {
    if (as.has(t)) continue;
    const c = rgb(t), far = (k) => Math.hypot(...rgb(k).map((v, i) => v - c[i])), like = kept.reduce((m, k) => (far(k) < near && (!m || far(k) < far(m)) ? k : m), null);
    if (!like) kept.push(t);
    as.set(t, like || t);
  }
  return structures.map((s) => (s.tint ? { ...s, tint: as.get(s.tint) } : s));
}

function buildLand(out) {
  const dir = resolveSheetDir(ID, out), g = loadWKGroup(), sheet = g.sheets[ID], words = sheetWords(g, ID), here = new Set(sheet.scope.place_ids);
  const scoped = scopeFilter(g.geography.places, sheet.scope.place_ids), nameOf = new Map(scoped.map((p) => [p.id, p.name])), strayed = [...scoped.filter((p) => !SPOT[p.id]).map((p) => p.id), ...Object.keys(SPOT).filter((id) => !here.has(id))];
  if (strayed.length) throw Error(`${ID}: the view and the plate differ on ${strayed.join(", ")}`);
  const titles = {}, tell = (text, spec) => { if (titles[text]) throw Error(`${ID}: "${text}" would stand twice`); titles[text] = spec; }, say = words.say, place = (id) => g.byId.places.get(id).name;
  // Every place is a guess. The names that are seen at once are set by hand, the others come nearer in.
  const settlements = {}, estimates = {}, details = {};
  for (const { id, name } of scoped) {
    const [x, y, dx, dy, zoom] = SPOT[id];
    if (zoom && UNVISITED.includes(id)) details[name] = { at: [x, y], minZoom: zoom, kind: "landmark", offset: [dx, dy] };
    else if (zoom) settlements[name] = { at: [x, y], offset: [dx, dy], kind: "illustrated", minZoom: zoom };
    else { estimates[name] = [x, y]; tell(name, { at: [x + dx, y + dy], size: LARGE.includes(id) ? 17 : 15, kind: "chamber", ...(WRAP[id] && { wrap: WRAP[id] }) }); }
  }

  // Journeys and tours, and the ways between their stops.
  const walk = walker(), legs = new Map();
  const ableVisits = new Map(g.byId.itineraries.get("the-knight/able_art").visits.map((v) => [v.id, v.note]));
  const TOUR_BREAKS = {
    "bluestone-island>bold-bertholds-hut": ableVisits.get("able_art/scaur"),
    "bold-bertholds-hut>western-sea-battle": ableVisits.get("able_art/aelf-writing"),
    "western-sea-battle>mountain-of-fire": ableVisits.get("able_art/fire-port"),
    "mountain-of-fire>sheerwall": ableVisits.get("able_art/north-in-winter"),
  };
  const home = (id, visitId) => {
    if (id === "sterncastle-deck") return visitId && visitId.endsWith("/north-in-winter") ? "forcetti" : "western-sea-battle";
    if (BESIDE[id]) return BESIDE[id];
    for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) if (here.has(p.id)) return p.id;
    return null;
  };
  const route = (index, name, tint, visits, more) => {
    visits.slice(1).forEach((v, i) => {
      const a = visits[i].at, b = v.at, key = `${a}>${b}`; if (a === b || legs.has(key)) return;
      const fly = FLIGHTS[key] || (FLIGHTS[`${b}>${a}`] && back(FLIGHTS[`${b}>${a}`])), deep = DEEPS[key], sail = SAILS[key], gap = TOUR_BREAKS[key];
      legs.set(key, { from: nameOf.get(a), to: nameOf.get(b), directed: true, ...(gap ? { break: gap } : fly ? { mode: "air", via: fly.map((p) => p.map(round)) } : deep ? { mode: "portal", via: deep } : sail ? sail : walk(spot(a), spot(b), PORTS.some((id) => id === a || id === b))) });
    });
    return { name, tint, ...(more.major && { major: true }), ...(more.time && { time: more.time }), note: more.note, stops: visits.map((v) => nameOf.get(v.at)), refs: [...new Set(visits.flatMap((v) => index.refs(v.refs)))], visits: visits.map((v) => ({ id: v.id.replaceAll("_", "-"), place: nameOf.get(v.at), label: v.label, locator: v.locator, note: v.note, refs: index.refs(v.refs), ...(v.links && { links: v.links }) })) };
  };
  const tours = sheetTours(g, ID), booksMeta = [], books = sheetBooks(g, ID).map((volume) => {
    const index = buildSourceIndex(g), soloByItId = new Map();
    const soloRoutes = volume.routes.map((r) => {
      const built = route(index, r.name, TINT[r.key], g.byId.itineraries.get(r.id).visits.flatMap((v) => { const at = home(v.place_id, v.id); return at ? [{ ...v, at }] : []; }), r);
      soloByItId.set(r.id, built);
      return built;
    });
    const routes = [
      ...soloRoutes,
      ...tours.filter((t) => t.work_id === volume.work_id).map((t) => route(index, t.name, TINT[t.id], t.stops.map((s) => { const e = g.byId.events.get(s.event_id); return { ...e, id: s.id, label: e.name, at: STOP[s.id] || home(e.place_id, s.id) }; }), t)),
    ];
    booksMeta.push({ soloByItId });
    return { title: volume.title, unit: volume.unit, series: volume.series, limits: volume.limits, sources: index.list, routes };
  });
  const passages = [...legs.values()];

  // The words of the plate.
  tell(sheet.name, { at: TITLE, size: 30, kind: "polity", wrap: 13 });
  tell(`${sheet.title}, by ${sheet.author}`, { at: [TITLE[0], TITLE[1] + 45], size: 16, kind: "plain" });
  tell(sheet.subtitle, { at: [TITLE[0], TITLE[1] + 66], size: 15, kind: "plain" });
  const drawn = plate();
  for (const [id, spec] of Object.entries({
    "mountains-of-the-sun": { at: [950, 178], size: 15 }, osterland: { at: [1010, 104], size: 15 }, "mountains-of-the-mice": { at: [414, 640], size: 15, wrap: 14 }, jotunland: { at: [148, 514], size: 20 }, celidon: { at: [938, 236], size: 20 },
  })) tell(place(id), { kind: "polity", ...spec });
  const [nx, ny] = M.north(...ROSE, -90);
  tell(say("north"), { at: [nx - 22, ny + 5], size: 15, kind: "plain" });

  // Split P.joined multi-ring polygons into individual rings so no invisible cross-canvas jump edges remain.
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const apart = (pts) => { const rings = []; for (let i = 0, k; i < pts.length && (k = pts.findIndex((p, j) => j > i + 1 && same(p, pts[i]))) > 0; i = k + 1) rings.push(pts.slice(i, k)); return rings.length > 1 ? rings : [pts]; };
  // Topographic ridges & rolling hills feed the Swiss shaded-relief generator (engine/relief.js) while
  // ridges tuck inside our illustrated peaks (zero river crossings).
  const RIDGES = [
    [[412, 212], [430, 248], [418, 282]],
    [[416, 434], [408, 520], [420, 608], [418, 696]],
    [[540, 198], [625, 194], [712, 196]],
    [[802, 196], [925, 194], [1055, 198]],
    [[1132, 368], [1136, 512], [1144, 650]],
  ];
  const HILLS = [
    [[68, 418], [154, 428], [224, 416]],
    [[264, 546], [308, 568], [344, 588]],
    [[558, 256], [642, 248], [714, 260]],
    [[826, 256], [928, 272], [1024, 286]],
    [[976, 476], [1018, 496], [1046, 516]],
    [[1192, 268], [1234, 282], [1268, 272]],
    [[1184, 434], [1218, 446], [1246, 438]],
    [[1322, 356], [1358, 368], [1382, 358]],
    [[1316, 478], [1354, 488], [1380, 476]],
  ];
  const DESERTS = [
    [[964, 462], [1004, 448], [1046, 476], [1062, 524], [1048, 578], [1024, 618], [986, 606], [972, 558], [958, 504]],
  ];
  const index = buildSourceIndex(g, sheet.sources), land = { coast: [G.LAND, G.ISLE].map((o) => M.simplify([...o, o[0]], 2).slice(0, -1).map((p) => p.map(Math.round))), rivers: Object.keys(G.RIVERS).map((id) => G.RIVERS[id].points), ridges: RIDGES, hills: HILLS, deserts: DESERTS, roads: [{ name: words.road("road-war-way"), kind: "highway", points: WAR_WAY }, { name: words.road("road-river"), kind: "road", points: Y.ONE.river }, { name: words.road("road-forcetti"), kind: "road", points: Y.ONE.sheerwall }, { name: words.road("road-kingsdoom"), kind: "road", points: Y.TWO.city }, { name: words.road("road-southern-coast"), kind: "road", points: Y.TWO.greenflood }] };
  const box = (r) => { const pts = [...new Set(r.place_ids.map(home).filter(Boolean))].map(spot), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(16, Math.min(...xs) - 70), y0 = Math.max(16, Math.min(...ys) - 80); return [round(x0), round(y0), round(Math.min(1384, Math.max(...xs) + 70) - x0), round(Math.min(944, Math.max(...ys) + 40) - y0)]; };
  const structures = fewer(drawn.structures).flatMap((s) => apart(s.points).map((r) => r.map((p) => p.map(round))).filter((r) => r.length > 2).map((points) => ({ ...s, points })));
  const geography = { chart: "land", climate: "none", allEstimated: true, symbolScale: 0.5, note: sheet.note, sources: index.list, structures, ...(drawn.lines.length && { lines: drawn.lines }) };
  const places = { settlements, estimates, details, titles, regions: Object.fromEntries(scopeFilter(g.geography.regions, sheet.scope.region_ids).map((r) => [r.name, box(r)])) };
  tagSheet(g, ID, { geography, places, books });
  const GROUP_TINT = { "wk-able-companions": "#17803f", "wk-celidon-host": "#a3271f" };
  for (let i = 0; i < books.length; i++) {
    const { soloByItId } = booksMeta[i];
    for (const cg of sheet.character_groups || []) {
      const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
      if (!matched.length) continue;
      const lead = matched[0];
      books[i].routes.push({
        name: cg.label,
        tint: GROUP_TINT[cg.id] || lead.tint,
        ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
        note: cg.note,
        stops: lead.stops,
        refs: [...new Set(matched.flatMap((m) => m.refs))],
        members: [...new Set(matched.map((m) => m.name))],
      });
    }
  }
  const files = ["books/wk-01.json", "books/wk-02.json"], map = { version: 1, standard: 3, id: ID, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), layout: "dense", companion: sheet.companion, preview: [0, 0, 1400, 960], geography: "geography.json", land: "land.json", places: "places.json", passages: "passages.json", books: files };
  for (const [file, doc] of Object.entries({ "map.json": map, "geography.json": geography, "land.json": land, "places.json": places, "passages.json": passages, [files[0]]: books[0], [files[1]]: books[1] })) writeText(path.join(dir, file), doc);
  writeStage(dir);
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildLand, SPOT };

if (require.main === module) {
  const { bytes, limit } = buildLand(process.argv[2]);
  console.log(`${ID}: ${(bytes / 1024).toFixed(1)} of ${limit / 1024} KiB`);
}
