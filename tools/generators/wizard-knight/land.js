// From the Ice to the Fire: the coast of Mythgarthr as one sees it from high over the western sea.
// The north is on the left, the sun rises at the top of the sheet and sets at its foot, and Able
// goes along the whole coast twice, from the sea up into the ice and from the ice down to the fire.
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
const labels = require("../../../atlas/render/labels");
const { sheetWords, tagSheet } = require("../../kit/source");
const { GOLD, GREEN, MADDER, VELLUM, loadWKGroup, buildSourceIndex, scopeFilter, sheetBooks, sheetTours, resolveSheetDir, writeStage } = require("./common");
const G = require("./land-ground");
const H = require("./land-heights");
const W = require("./land-woods");
const B = require("./land-places");
const S = require("./land-scenes");
const Y = require("./land-way");

const { group, round, dist, times } = K;
const ID = "wizard-knight-mythgarthr";

// ---- where everything stands: the spot, and where its name is set. A fifth number is the zoom the name waits for ----
const SPOT = {
  utgard: [126, 306, -46, 34], "low-defile": [208, 362, 0, 18, 5], "plain-of-jotunland": [286, 338, 0, -12, 5], "bymirs-farm": [262, 442, -78, 6], "meeting-hill": [314, 482, 12, 6, 5], "high-pass": [390, 311, 96, -17], "garvaons-cairn": [432, 336, 0, 14, 5],
  "defile-of-the-mice": [500, 314, 0, 14, 5], "lord-beels-camp": [610, 342, 0, 14, 3.2], "hulds-cottage": [656, 398, 0, 14, 3.2], "michaels-pool": [724, 399, 0, 16, 3.2], "grotto-of-the-griffin": [512, 496, 70, 7],
  griffinsford: [592, 538, 0, 18, 1.7], "griffin-river": [560, 522, 0, 0, 3.2], "bold-bertholds-hut": [664, 550, -66, 40], glennidam: [614, 444, 62, -18], "disiris-cave": [682, 462, 0, 16, 1.7], "outlaws-cave": [597, 398, 0, 16, 5],
  irringsmouth: [624, 654, -84, -2], "bluestone-island": [606, 742, 98, 8], forcetti: [836, 590, 16, 44], sheerwall: [852, 514, 0, 21], "nukaras-farm": [778, 540, -14, 4, 3.2],
  goldenlawn: [838, 330, -4, 25], redhall: [936, 368, 66, -2], kingsdoom: [946, 612, 4, 52], sevengates: [990, 420, 0, 14, 1.7],
  "desert-south-of-thortower": [1014, 608, 4, -108], "burning-mountain-camp": [1034, 586, 0, 14, 5], "round-tower": [1066, 556, 16, 0, 3.2], "mountain-of-fire": [1112, 330, 20, 244],
  greenflood: [1268, 588, 0, -8], "camp-at-the-greenflood": [1356, 318, 0, 14, 3.2], "inland-of-the-greenflood": [1370, 520, 0, 14, 3.2], "east-ford": [1318, 264, 12, 20, 3.2], "west-ford": [1296, 374, 12, 20, 3.2], "coastal-cliff-road": [1306, 648, 0, -14, 1.7], "forest-fight": [1052, 232, 0, 27],
  "western-sea-battle": [522, 868, 0, 0, 3.2], "isle-of-glas": [868, 880, 0, 36], "open-sea-return": [1044, 832, 14, 8, 3.2],
};
// The names that carry the sheet, and those that need two lines. Nobody comes to these on the sheet.
const LARGE = ["utgard", "irringsmouth", "kingsdoom", "mountain-of-fire"], WRAP = { "mountain-of-fire": 9, "grotto-of-the-griffin": 12 }, UNVISITED = ["sevengates", "forest-fight"];
const spot = (id) => SPOT[id].slice(0, 2);
// Rooms, camps and paths that this sheet does not show are at the place beside them.
const BESIDE = {
  "path-to-griffinsford": "griffin-river", "captains-cabin": "western-sea-battle", "detail-western-trader": "western-sea-battle", "cable-tier": "western-sea-battle", "port-by-the-mountain-of-fire": "mountain-of-fire", "winged-mans-pool-camp": "michaels-pool",
  "camp-after-the-ambush": "defile-of-the-mice", "camp-beyond-the-pass": "high-pass", "gorge-below-the-griffin": "grotto-of-the-griffin", "carved-griffin": "grotto-of-the-griffin", "morcaines-pavilion": "coastal-cliff-road", "greenflood-fords": "west-ford",
};
// Where a tour stops for its scene.
const STOP = { "ice/mice": "defile-of-the-mice", "pass/idnn": "high-pass", "war/fords": "east-ford" };
const TINT = { able_art: "#17803f", pouk: "#8a5a12", idnn: "#a8386a", bold_berthold: "#6b4a2c", toug: "#5a4aa0", svon: "#2f5fa6", arnthor: "#8c2430", marder: "#3c3f4c", "wk-road-ice": "#17803f", "wk-road-fire": "#0d5230", "wk-road-pass": "#2f5fa6", "wk-road-war": "#a3271f" };

// ---- the roads as a net, so that every journey keeps to what is drawn ----
const back = (line) => line.slice().reverse(), mid = (line) => M.simplify(line, 1.6).slice(1, -1);
const WAR_WAY = [...back(Y.TWO.utgard), ...back(Y.ONE.pass), [680, 350], [760, 340], [800, 366], [806, 410], [812, 474], [812, 514]].filter((p, i, all) => !i || dist(p, all[i - 1]) > 1);
// Only from these does anyone go by ship.
const PORTS = ["bluestone-island", "western-sea-battle", "open-sea-return", "mountain-of-fire"];
const SEA = ["boat", "fight", "sail", "north"], AWAY = ["below", "aelfrice", "down", "over", "fall", "up"];
function walker() {
  // Every place has a path to the nearest road, at the cliff one goes on along the edge, and in Irringsmouth from one road to the other.
  const legs = Object.entries({ ...Y.ONE, ...Y.TWO }).filter(([id]) => !AWAY.includes(id)), all = legs.flatMap(([, l]) => l), nearest = (p) => all.reduce((a, b) => (dist(b, p) < dist(a, p) ? b : a));
  const lines = [...legs.map(([id, l]) => [l, SEA.includes(id)]), [WAR_WAY, false], [[Y.TWO.greenflood.at(-1), Y.TWO.fords[0]], false], [[Y.ONE.river[0], Y.TWO.coast[0]], false], ...Object.keys(SPOT).filter((id) => !UNVISITED.includes(id)).map((id) => [[spot(id), nearest(spot(id))], false])], nodes = [], links = [];
  const link = (a, b, wet) => { const d = dist(nodes[a].at, nodes[b].at); links[a].push([b, d, wet]); links[b].push([a, d, wet]); };
  lines.forEach(([line, wet], n) => line.forEach((q, i) => { const steps = i ? Math.max(1, Math.ceil(dist(line[i - 1], q) / 7)) : 1; times(steps, (k) => { nodes.push({ at: i ? P.lerp(line[i - 1], q, (k + 1) / steps) : q, n, wet }); links.push([]); if (i) link(nodes.length - 2, nodes.length - 1, wet); }); }));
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
const FLIGHTS = { "high-pass>goldenlawn": mid(Y.TWO.over), "garvaons-cairn>goldenlawn": mid(Y.TWO.over), "utgard>glennidam": [[150, 230], [240, 130], [400, 96], [520, 180], [600, 330]], "glennidam>utgard": [[600, 330], [520, 180], [400, 96], [240, 130], [150, 230]] };
const DEEPS = { "western-sea-battle>isle-of-glas": [[560, 914], [660, 920], [780, 908]], "isle-of-glas>open-sea-return": [[950, 886], [1016, 862]], "western-sea-battle>open-sea-return": mid(Y.ONE.below).map((p) => p.map(round)), "bymirs-farm>grotto-of-the-griffin": mid(Y.ONE.aelfrice).map((p) => p.map(round)), "glennidam>grotto-of-the-griffin": [[590, 474], [548, 488]], "utgard>isle-of-glas": [[110, 420], [180, 700], [420, 830], [680, 890]], "isle-of-glas>utgard": [[680, 890], [420, 830], [180, 700], [110, 420]] };
// By ship, with the road up or inland at the end of it.
const SAILS = { "western-sea-battle>mountain-of-fire": mid([...Y.ONE.below, ...Y.ONE.sail.slice(1), ...Y.ONE.climb.slice(1)]).map((p) => p.map(round)), "mountain-of-fire>sheerwall": mid([...back(Y.ONE.climb), ...Y.ONE.north.slice(1), ...Y.ONE.sheerwall.slice(1)]).map((p) => p.map(round)) };
// A tour begins after the island and goes past the isle, and still they are part of its way. Of the
// Forest Fight Able only hears, and yet it belongs to the war.
const ALSO = { "bluestone-island": ["From the sea to the ice"], "isle-of-glas": ["From the sea to the ice"], "forest-fight": ["The war with the Black Caan"] };

// ---- words on the plate ----
const KEY = [28, 786, 226, 140], TITLE = [182, 56], ROSE = [352, 852, 34];
const GLADES = [[614, 432, 34, 16], [588, 530, 36, 15], [684, 543, 32, 20], [682, 456, 24, 13], [650, 384, 20, 12], [724, 392, 30, 14], [610, 330, 40, 22], [634, 650, 60, 26], [597, 394, 22, 13]];
const at = (id, f, ...more) => f(...spot(id), ...more);
const broad = (t) => ({ ...t, part: G.whole(G.lighter(t.part, { small: 0, off: 1.1 })) });
const stage = (list) => list.slice().sort((a, b) => a.y - b.y).map((t) => t.part);
// A picture belongs to everyone whose way leads to it, and lights up when that way is followed.
const PLACES = [
  ["utgard", B.utgard], ["bymirs-farm", B.farm], ["meeting-hill", B.hill], ["garvaons-cairn", B.cairn], ["grotto-of-the-griffin", B.grotto], ["griffinsford", B.ruinedVillage], ["glennidam", B.village], ["disiris-cave", B.cave], ["outlaws-cave", B.cave, "#a3ab6c"],
  ["hulds-cottage", B.cottage], ["michaels-pool", B.pool], ["lord-beels-camp", B.camp], ["sheerwall", B.sheerwall], ["nukaras-farm", B.nukara], ["forcetti", B.forcetti], ["irringsmouth", B.burned], ["goldenlawn", B.goldenlawn], ["redhall", B.redhall], ["kingsdoom", B.kingsdoom],
  ["sevengates", B.sevengates], ["burning-mountain-camp", B.camp, MADDER.red], ["forest-fight", B.forestFight], ["east-ford", B.ford, GREEN.able], ["west-ford", B.ford, GOLD.leaf],
];
const things = (of) => [
  ...PLACES.map(([id, draw, ...more]) => ({ id, ...at(id, draw, ...more) })),
  { id: "bold-bertholds-hut", ...B.berthold(692, 546) }, { id: "grotto-of-the-griffin", y: 491, part: S.grengarm(512, 406, 0.62) },
].map(({ id, y, part }) => ({ y, part: id ? of(id, part) : part }));
// The one who holds the pass and the three who ride against him, in the order in which they come.
const RIDERS = { able_art: [452, 270, S.able], leort: [542, 272, S.leort], woddet: [638, 272, S.woddet], marder: [728, 274, S.marder] };
const knights = () => group(Object.values(RIDERS).reverse().map(([x, y, draw]) => draw(x, y, 0.38)));

const LATER = ["key-two", "key-air"]; // lines of the key that the second volume draws

function plate({ say, tell, visitors }) {
  const of = (id, ...parts) => { const names = visitors(id); return names.length ? K.belongs(names, group(parts)) : group(parts); };
  const ground = G.whole(group(H.sky(), G.lighter(H.sunrise(), { small: 5, off: 1.1 }), G.land(), Object.keys(G.RIVERS).map(G.river), H.smoke(), H.volcano()));
  const [kx, ky, kw, kh] = KEY, sample = times(6, (i) => [kx + 14 + i * 9, i === 2 || i === 3 ? -2 : 0]);
  const rows = [["key-one", (y) => Y.cord(sample.map(([a, b]) => [a, b + y]))], ["key-two", (y) => Y.links(sample.map(([a, b]) => [a, b + y]))], ["key-air", (y) => Y.lifted(sample.map(([a]) => [a, y - 4]), 1, 9)], ["key-under", (y) => Y.stitches(sample.map(([a, b]) => [a, b + y]))]];
  const key = group(M.plaque(kx, ky, kw, kh, { tint: VELLUM.white }), rows.map(([word, draw], i) => { const y = ky + 25 + i * 30, text = say(word); tell(text, { at: [round(kx + 72 + labels.typeWidth(text, 15) / 2), y + 5], size: 15, kind: "plain" }); return LATER.includes(word) ? K.belongs("The Wizard", draw(y)) : draw(y); }));
  const able = "Sir Able of the High Heart";
  return group(ground, of("round-tower", B.mountainWalls(1080, 560).part), stage([...H.mice().map(broad), ...W.forest(GLADES).map(broad), ...things(of)]), G.sea(), G.sunset(), of("isle-of-glas", at("isle-of-glas", G.glas)), of("bluestone-island", at("bluestone-island", B.bluestone).part),
    K.belongs([able, "From the sea to the ice"], Y.knight()), K.belongs([able, "From the ice to the fire"], Y.wizard()),
    K.belongs([able, "Duke Marder", "From the ice to the fire", "The knight who holds the pass"], knights()), of("mountain-of-fire", S.pushed(1130, 322, 0.36)), of("low-defile", S.ambush(208, 348)), of("coastal-cliff-road", S.caught(1326, 772, 0.46)), of("western-sea-battle", S.trader(520, 872, 1), S.osterlings(456, 884, 0.9)), of("bluestone-island", S.boy(606, 716, 0.42)), M.rose(...ROSE, { tint: MADDER.red, turn: -90 }), key);
}

// Every colour costs the plate as much as a small house. Shades that no eye tells apart become
// one: on broad ground only the nearest, on a small thing also a neighbour. The black of the
// dragon and of the Black Knight is held from the start, or it would turn brown.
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
  const home = (id) => { if (BESIDE[id]) return BESIDE[id]; for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) if (here.has(p.id)) return p.id; return null; };
  const route = (index, name, tint, visits, more) => {
    visits.slice(1).forEach((v, i) => {
      const a = visits[i].at, b = v.at, key = `${a}>${b}`; if (a === b || legs.has(key)) return;
      const fly = FLIGHTS[key] || (FLIGHTS[`${b}>${a}`] && back(FLIGHTS[`${b}>${a}`])), deep = DEEPS[key], sail = SAILS[key];
      legs.set(key, { from: nameOf.get(a), to: nameOf.get(b), directed: true, ...(fly ? { mode: "air", via: fly.map((p) => p.map(round)) } : deep ? { mode: "portal", via: deep } : sail ? { mode: "sea", via: sail } : walk(spot(a), spot(b), PORTS.some((id) => id === a || id === b))) });
    });
    return { name, tint, ...(more.major && { major: true }), ...(more.time && { time: more.time }), note: more.note, stops: visits.map((v) => nameOf.get(v.at)), refs: [...new Set(visits.flatMap((v) => index.refs(v.refs)))], visits: visits.map((v) => ({ id: v.id.replaceAll("_", "-"), place: nameOf.get(v.at), label: v.label, locator: v.locator, note: v.note, refs: index.refs(v.refs), ...(v.links && { links: v.links }) })) };
  };
  const tours = sheetTours(g, ID), books = sheetBooks(g, ID).map((volume) => {
    const index = buildSourceIndex(g), routes = [
      ...volume.routes.map((r) => route(index, r.name, TINT[r.key], g.byId.itineraries.get(r.id).visits.flatMap((v) => { const at = home(v.place_id); return at ? [{ ...v, at }] : []; }), r)),
      ...tours.filter((t) => t.work_id === volume.work_id).map((t) => route(index, t.name, TINT[t.id], t.stops.map((s) => { const e = g.byId.events.get(s.event_id); return { ...e, id: s.id, label: e.name, at: STOP[s.id] || home(e.place_id) }; }), t)),
    ];
    return { title: volume.title, unit: volume.unit, series: volume.series, limits: volume.limits, sources: index.list, routes };
  });
  const passages = [...legs.values()];

  // The words of the plate.
  tell(sheet.name, { at: TITLE, size: 30, kind: "polity", wrap: 13 });
  tell(`${sheet.title}, by ${sheet.author}`, { at: [TITLE[0], TITLE[1] + 45], size: 16, kind: "plain" });
  tell(sheet.subtitle, { at: [TITLE[0], TITLE[1] + 66], size: 15, kind: "plain" });
  const visitors = (id) => [...new Set([...books.flatMap((b) => b.routes).filter((r) => r.stops.includes(nameOf.get(id))).map((r) => r.name), ...(ALSO[id] || [])])];
  const drawn = plate({ say, tell, visitors });
  for (const [id, spec] of Object.entries({
    "mountains-of-the-sun": { at: [950, 178], size: 15 }, osterland: { at: [1010, 104], size: 15 }, "mountains-of-the-mice": { at: [414, 640], size: 15, wrap: 14 }, jotunland: { at: [104, 492], size: 20 }, celidon: { at: [938, 236], size: 20 },
  })) tell(place(id), { kind: "polity", ...spec });
  for (const [word, spec] of Object.entries({
    wakes: { at: [606, 778] }, "one-night": { at: [713, 484], wrap: 9 }, "sea-fight": { at: [448, 914] }, pushed: { at: [1032, 298], wrap: 17 }, "three-knights": { at: [672, 293] }, dragon: { at: [426, 530], wrap: 16 }, ambush: { at: [196, 400], wrap: 15 },
    manor: { at: [1012, 384] }, fallen: { at: [950, 693], wrap: 17 }, cliff: { at: [1225, 722], wrap: 11 }, fords: { at: [1212, 330], wrap: 11 }, glas: { at: [868, 934] }, secret: { at: [104, 580], wrap: 16 },
  })) tell(say(word), { size: 15, kind: "warning", ...spec });
  for (const [id, [x, y]] of Object.entries(RIDERS)) tell(g.byId.entities.get(id).name, { at: [x, y - 80], size: 15, kind: "chamber" });
  const [nx, ny] = M.north(...ROSE, -90);
  tell(say("north"), { at: [nx - 18, ny + 5], size: 15, kind: "plain" });

  const index = buildSourceIndex(g, sheet.sources), land = { coast: [G.LAND, G.ISLE].map((o) => M.simplify([...o, o[0]], 2).slice(0, -1).map((p) => p.map(Math.round))), rivers: ["irring", "griffin", "greenflood"].map((id) => G.RIVERS[id].points), roads: [{ name: words.road("road-war-way"), kind: "highway", points: WAR_WAY }, { name: words.road("road-river"), kind: "road", points: Y.ONE.river }, { name: words.road("road-forcetti"), kind: "road", points: Y.ONE.sheerwall }, { name: words.road("road-kingsdoom"), kind: "road", points: Y.TWO.city }, { name: words.road("road-southern-coast"), kind: "road", points: Y.TWO.greenflood }] };
  const box = (r) => { const pts = [...new Set(r.place_ids.map(home).filter(Boolean))].map(spot), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(16, Math.min(...xs) - 70), y0 = Math.max(16, Math.min(...ys) - 80); return [round(x0), round(y0), round(Math.min(1384, Math.max(...xs) + 70) - x0), round(Math.min(944, Math.max(...ys) + 40) - y0)]; };
  const geography = { chart: "land", climate: "none", allEstimated: true, symbolScale: 0.5, note: sheet.note, sources: index.list, structures: fewer(drawn.structures).map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) })).filter((s) => s.points.length > 2), ...(drawn.lines.length && { lines: drawn.lines }) };
  const places = { settlements, estimates, details, titles, regions: Object.fromEntries(scopeFilter(g.geography.regions, sheet.scope.region_ids).map((r) => [r.name, box(r)])) };
  tagSheet(g, ID, { geography, places, books });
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
