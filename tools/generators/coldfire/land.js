// The Black Sun in the North: the west of Erna by moonlight, on the plan of the map that Ciani
// draws in the first volume. The power of the earth runs over it in pale threads, bends north,
// passes under the Serpent and winds into the Forest, which is black.
// Facts and words come from sources/coldfire by id. This file says where things stand; what is
// drawn there is in the files beside it that begin with land-.
//
// The books have no map. This is what they say, and what the ground follows (I is Black Sun
// Rising, II Crown of Shadows, D Dominion):
//   Damien comes from Ganji in the west over the Dividers (I ch. 1). Merentha is five days west of
//     Jaggonath. The road to Kale takes five days north along the west bank of the Stekkis, with a
//     dae for every night (I chs. 14-19, II ch. 29). Lasta is two hours east of the city on that bank,
//     and Naigra Falls a hundred miles north of it. Kale and Seth face each other over the river.
//   Morgot lies just north of Kale, Mordreth across a mere channel (I ch. 21). From there it is some
//     hours over dead grass to the trees. Mountains stand on the north side of the Forest, and the keep
//     breaks through its roof. The farmhouse is less than twelve miles west of it (D). Sheva is five
//     miles east of its edge; then come the Raksha Valley and the Lethe, which runs southeast to Sattin (I ch. 28).
//   From west to east the north shore has Mordreth, Asmody, the landing, Hade and Sattin; the order of the
//     two in the middle is inferred (II ch. 31). Gastine Pass is north and a little east of the landing,
//     Black Ridge Pass a hundred miles west of that and close to the Forest. Shaitan is behind it (II ch. 33).
//   The Worldsend is the western wall of the rakhlands. The landing beach is east of the mouth of the
//     Achron, which comes from the south through a canyon. The camp is above it on the plain, the low pass
//     southeast of that, and the House of Storms some three hundred miles east of the beach (I chs. 30-44).
//   Faraday is on the eastern ocean, east of Sattin (I ch. 46, II ch. 3).
// All distances are guesses. The south of both countries is not told, so the sheet ends there.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const K = require("../../kit/shapes");
const M = require("../../kit/map");
const { weigh } = require("../../kit/write");
const labels = require("../../../atlas/render/labels");
const { sheetWords, tagSheet } = require("../../kit/source");
const { loadColdfireGroup, buildSourceIndex, scopeFilter, sheetBooks, sheetTours, resolveSheetDir, writeCompactJSON: writeText, writeStage } = require("./common");
const G = require("./land-ground");
const F = require("./land-fae");
const H = require("./land-heights");
const C = require("./land-canopy");
const B = require("./land-places");
const Y = require("./land-way");

const { group, round, times } = K;
const ID = "coldfire";

// ---- where everything stands: the spot, and where its name is set. A fifth number is the zoom the name waits for ----
const SPOT = {
  "ganji-on-the-cliffs": [66, 744, 4, 16, 2], "the-dividers": [130, 800, 0, 14, 1.5], merentha: [230, 748, 0, 26], "merentha-town": [172, 704, -8, -42], jaggonath: [392, 806, 0, 44], briand: [428, 744, 26, 2, 2], "trade-road-daes": [412, 688, -18, -2, 2.2], "stekkis-river": [502, 890, 26, -4], lasta: [478, 808, 16, 12, 2.4], "det-naigra-falls": [474, 702, -12, 4, 1.5],
  seth: [494, 590, -10, -27], kale: [386, 594, -67, 12], "serpent-straits": [576, 516, 16, -6], morgot: [348, 512, -74, 6], mordreth: [404, 438, 80, -10], "forest-camp-of-the-church": [424, 404, 0, 0, 4],
  "forbidden-forest": [382, 328, 0, 0], "hunters-keep": [338, 268, -18, 42], "hunters-mountain": [370, 290, 0, 0, 5], yamas: [612, 218, 0, 16], "rural-farmhouse": [118, 298, -14, -4, 2.2], "forest-borderlands": [196, 412, -14, 14, 2.4], sheva: [566, 262, 0, 16], "raksha-valley": [742, 342, 112, 6, 1.7], "river-lethe": [476, 264, 0, 0], sattin: [904, 426, 6, -26],
  "det-hade": [704, 460, 0, -14, 1.5], "det-asmody": [540, 462, 0, -14, 1.5], "landing-between-hade-and-asmody": [626, 458, 0, -10, 4], "black-ridge": [592, 106, 194, 76], "black-ridge-pass": [600, 134, 18, 8, 2], "det-gastine-pass": [796, 134, 0, -16, 1.5], "shaitans-valley": [646, 100, 0, 0, 5], "mount-shaitan": [664, 66, -72, -18, 1.7], "tunnel-under-tarrants-keep": [476, 128, 0, 0, 5],
  "worldsend-mountains": [646, 740, 76, -12], canopy: [908, 506, -12, 358], rakhlands: [1004, 712, 0, -10], "rakhland-shore": [892, 552, 0, 16, 3], "achron-river": [806, 584, 22, 190], "hesseths-camp": [866, 692, -10, -14, 2.2], "rakhland-plains": [852, 754, 0, 18, 2.2], "lowland-pass-of-the-east": [1124, 804, -18, 12, 2.4], "eastern-range": [1142, 762, -16, -12, 2.2], "forest-camp-in-the-east": [1186, 786, 14, 14, 5], lema: [1236, 726, 12, 4, 2.4], "citadel-of-lema": [1190, 632, -78, -30],
  faraday: [1282, 366, 48, 42],
};
const LARGE = ["jaggonath"];
const spot = (id) => SPOT[id].slice(0, 2);
// A line that keeps to the right bank of a river, for its name.
const beside = (river, d) => { const line = K.smooth(river, 6); return line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [round(p[0] - ((b[1] - a[1]) / l) * d), round(p[1] + ((b[0] - a[0]) / l) * d)]; }); };
// Rooms, camps and paths that this sheet does not show are at the place beside them.
const BESIDE = {
  "stream-camp": "eastern-range", "parting-point": "lowland-pass-of-the-east", "winter-camps-in-the-east": "forest-camp-in-the-east", "hunting-pit": "lema", "lost-ones-caverns": "lema", "granite-ridge-in-lema": "lema", "dark-ones-warren": "citadel-of-lema", "cave-of-recovery": "lema", "lema-escape-tunnel": "citadel-of-lema",
  "det-southern-pass": "worldsend-mountains", "underground-shelter-by-the-stekkis": "lasta", "raksha-hills": "raksha-valley", "gods-mercy": "faraday",
};
// Where a tour stops for its scene.
const STOP = { "round/kale": "kale" };
const TINT = { "damien-vryce": "#ffc24d", "gerald-tarrant": "#e69df5", "west-round": "#ffc24d", "west-first": "#e69df5", "west-mountain": "#ff8a5c", "west-army": "#f4ead2" };
const FIELD = "#181526"; // the ground of the key

const TITLE = [114, 92], KEY = [1114, 36, 230, 82], ROSE = [1352, 902, 24];
// Low ground: swells of the plain, tilled land by the Lethe, hills south of the valley, grass.
const swellsAndFields = () => group(
  G.swells([[640, 330, 120, 34], [980, 300, 190, 40, 30], [1190, 300, 90, 30], [760, 250, 90, 22], [300, 900, 120, 40], [540, 760, 60, 70], [246, 700, 70, 40], [900, 640, 150, 34], [1010, 790, 170, 40, 40], [760, 860, 80, 30]], G.LAND.mid),
  G.fields(K.smooth(G.RIVERS.lethe.slice(4), 9), 9), H.hills([[590, 446, 34, 13], [648, 440, 38, 15], [716, 446, 40, 14], [780, 436, 34, 12], [560, 436, 24, 10], [1010, 250, 36, 12], [1120, 262, 30, 11], [1200, 340, 34, 12], [1140, 350, 28, 10], [230, 640, 30, 10], [540, 700, 24, 12], [560, 640, 26, 13], [728, 640, 22, 10], [742, 780, 26, 10], [1060, 700, 30, 12], [1040, 850, 34, 12], [330, 936, 32, 11], [430, 900, 28, 10]]),
  G.grass([[444, 396], [880, 742], [946, 716], [1016, 742], [896, 812], [984, 832], [828, 812], [1030, 668], [736, 716], [930, 660], [1064, 838]], G.LAND.lit),
);
function plate({ say, tell }) {
  const at = (id, f, ...more) => f(...spot(id), ...more);
  const t = F.threads(), whole = (part) => ({ ...part, structures: part.structures.map((s) => ({ ...s, points: s.points.map((p) => p.map(Math.round)) })) });
  const [kx, ky, kw, kh] = KEY, rows = [
    ["key-fae", (y) => G.flat(G.band(K.smooth(times(5, (i) => [kx + 12 + i * 9, y + (i % 2 ? -2 : 2)]), 5), (u) => 1.6 + 3 * u), F.FAE.light)],
    ["key-broken", (y) => K.group(times(3, (i) => G.flat(G.band([[kx + 12 + i * 13, y], [kx + 17 + i * 13, y - 1.4], [kx + 22 + i * 13, y]], () => 2.2), F.FAE.blue)))],
    ["key-rifts", (y) => {
      const seg = [[kx + 12, y + 1], [kx + 23, y - 2.4], [kx + 35, y + 1.8], [kx + 48, y - 1.2]];
      const bars = [[kx + 18, y - 0.5], [kx + 27, y - 1], [kx + 36, y + 1.2], [kx + 44, y - 0.4]].map(([x, cy], k) => {
        const s = k % 2 ? 1 : -1;
        return [[x - 0.9, cy - 3.2 * s], [x + 0.9, cy - 3.2 * s], [x + 0.9, cy + 5.8 * s], [x - 0.9, cy + 5.8 * s]];
      });
      return K.group(G.jet(G.band(seg, () => 5.2)), ...bars.map((b) => G.jet(b)), G.flat(G.band(seg, () => 2.2), "#c22822"));
    }],
  ];
  const key = group(G.flat(K.box(kx, ky, kw, kh), FIELD), rows.map(([word, draw], i) => { const y = ky + 17 + i * 24, text = say(word); tell(text, { at: [round(kx + 65 + labels.typeWidth(text, 14.5, true) / 2), y + 4.2], size: 14.5, kind: "plain" }); return draw(y); }));
  return group(
    whole(G.sea()), G.shelf(G.SOUTH, 8), G.shelf(G.NORTH, 9), swellsAndFields(), G.river("stekkis", 2.2, 8.2), G.river("achron", 1.6, 4), F.gloom(), at("mount-shaitan", H.shaitan), H.ridge(), whole(H.behind()),
    t.under, G.river("lethe", 1.8, 4.4), t.over, F.forest(), t.inner, F.faults([[880, 676, 1108, 712], [1070, 580, 1156, 626]]), H.crags([[694, 562], [716, 552], [740, 540], [764, 545], [822, 556], [846, 548], [872, 549], [930, 530], [956, 536], [980, 544], [1006, 534], [1030, 522], [1090, 534], [1116, 522], [1142, 512], [1168, 516], [1196, 526], [1222, 542]]), C.curtain(0, 0.42, { seed: 3 }), whole(H.dividers()), whole(H.worldsend()), whole(H.east()), F.rifts(),
    at("hunters-keep", B.keep), at("citadel-of-lema", B.storms), B.morgot(G.MORGOT), at("mordreth", B.mordreth), at("sheva", B.town, 6, { n: 5 }), B.hamlets([[596, 284], [642, 268], [634, 322], [690, 316], [682, 356], [726, 362], [752, 326], [790, 372], [778, 408], [838, 424], [848, 384]]), at("sattin", B.town, 4, { n: 6 }), at("ganji-on-the-cliffs", B.town, 8, { n: 5 }), at("faraday", B.faraday), at("hesseths-camp", B.tents),
    at("kale", B.kale), at("seth", B.town, 3), at("trade-road-daes", B.dae, 0.8), at("briand", B.dae), at("merentha", B.castle, 0.62, { body: "#b9ab98", lit: "#f7efdc", pane: "#4b4157" }), B.farm(120, 304), at("forest-borderlands", B.dead), at("yamas", B.dead), at("lasta", B.town, 2, { n: 2, rows: 1 }), at("merentha-town", B.town, 9, { n: 4 }), at("jaggonath", B.jaggonath),
    C.curtain(0.42, 1, { seed: 4 }), M.rose(...ROSE, { tint: "#c9bfe6" }), key,
  );
}

function buildLand(out) {
  const dir = resolveSheetDir(ID, out), g = loadColdfireGroup(), sheet = g.sheets[ID], { say } = sheetWords(g, ID), here = new Set(sheet.scope.place_ids);
  const scoped = scopeFilter(g.geography.places, sheet.scope.place_ids), nameOf = new Map(scoped.map((p) => [p.id, p.name])), strayed = [...scoped.filter((p) => !SPOT[p.id]).map((p) => p.id), ...Object.keys(SPOT).filter((id) => !here.has(id))];
  if (strayed.length) throw Error(`${ID}: the view and the plate differ on ${strayed.join(", ")}`);
  const titles = {}, tell = (text, spec) => { if (titles[text]) throw Error(`${ID}: "${text}" would stand twice`); titles[text] = spec; };
  // Journeys and tours, and the ways between their stops.
  const walk = Y.network(spot), legs = new Map(), tours = sheetTours(g, ID);
  const tunnelBreak = g.byId.itineraries.get("crown-of-shadows/damien-vryce").visits.at(-1).note;
  const volumeBreak = `${tours.find((t) => t.id === "west-first").note.split(". ")[0]}.`;
  const home = (id) => { if (BESIDE[id]) return BESIDE[id]; for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) if (here.has(p.id)) return p.id; return null; };
  const route = (index, name, tint, visits, more) => {
    visits.slice(1).forEach((v, i) => {
      const a = visits[i].at, b = v.at, key = `${a}>${b}`;
      if (a !== b && !legs.has(key)) {
        if (a === "tunnel-under-tarrants-keep" && b === "black-ridge-pass") {
          legs.set(key, { from: nameOf.get(a), to: nameOf.get(b), directed: true, break: tunnelBreak });
        } else {
          const step = walk(a, b);
          legs.set(key, step.crossStrait ? { from: nameOf.get(a), to: nameOf.get(b), directed: true, break: say("break-straits") } : { from: nameOf.get(a), to: nameOf.get(b), directed: true, ...step });
        }
      }
    });
    return { name, ...(tint && { tint }), ...(more.major && { major: true }), ...(more.time && { time: more.time }), note: more.note, stops: visits.map((v) => nameOf.get(v.at)), refs: [...new Set(visits.flatMap((v) => index.refs(v.refs)))], visits: visits.map((v) => ({ id: v.id.replaceAll("_", "-"), place: nameOf.get(v.at), label: v.label, locator: v.locator, note: v.note, refs: index.refs(v.refs), ...(v.links && { links: v.links }) })) };
  };
  // Avoid routing short strait crossings out to the distant mid-strait centroid and back.
  const direct = (list) => list.map((v, i) => {
    if (v.at !== "serpent-straits") return v;
    const prev = list[i - 1]?.at, next = list[i + 1]?.at;
    if (prev === "kale" && next === "morgot") return { ...v, at: "morgot" };
    if (prev === "morgot" && next === "mordreth") return { ...v, at: "mordreth" };
    if (prev === "sattin" && next === "rakhland-shore") return { ...v, at: "canopy" };
    return v;
  });
  const booksMeta = [];
  const books = sheetBooks(g, ID).map((volume) => {
    const index = buildSourceIndex(g);
    const soloByItId = new Map();
    const soloRoutes = volume.routes.map((r) => {
      const built = route(index, r.name, TINT[r.key], direct(g.byId.itineraries.get(r.id).visits.flatMap((v) => { const at = home(v.place_id); return at ? [{ ...v, at }] : []; })), r);
      soloByItId.set(r.id, built);
      return built;
    });
    const routes = [
      ...soloRoutes,
      ...tours.filter((t) => t.work_id === volume.work_id).map((t) => route(index, t.name, TINT[t.id], direct(t.stops.map((s) => { const e = g.byId.events.get(s.event_id); return { ...e, id: s.id, label: e.name, ...(s.note && { note: s.note }), ...(s.refs && { refs: s.refs }), ...(s.locator && { locator: s.locator }), at: STOP[s.id] || home(e.place_id) }; })), t)),
    ];
    booksMeta.push({ soloByItId });
    return { title: volume.title, unit: volume.unit, series: volume.series, limits: volume.limits, sources: index.list, routes };
  });
  // Break merged multi-volume character routes whenever a character resumes in a different place across volumes.
  const lastStop = new Map();
  for (const b of books) for (const r of b.routes) {
    const first = r.stops[0], last = r.stops.at(-1), prev = lastStop.get(r.name);
    if (prev && first && prev !== first) {
      const pair = `${prev}>${first}`;
      if (!legs.has(pair)) legs.set(pair, { from: prev, to: first, directed: true, break: volumeBreak });
    }
    if (last) lastStop.set(r.name, last);
  }
  const passages = [...legs.values()], visited = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));

  // Every place is a guess. The names that are seen at once are set by hand, the others come nearer in.
  const settlements = {}, estimates = {}, details = {}, DETAIL_KIND = { "det-hade": "port", "det-asmody": "port" };
  const SET = { "serpent-straits": { kind: "sea", size: 18, wrap: 11 }, "worldsend-mountains": { kind: "range", size: 16, angle: -90 }, canopy: { size: 17 }, rakhlands: { kind: "polity", size: 21 }, "citadel-of-lema": { size: 16, wrap: 9 }, "black-ridge": { size: 17 }, merentha: { wrap: 10 }, "merentha-town": { wrap: 12 }, "stekkis-river": { kind: "river", along: beside(G.RIVERS.stekkis.slice(0, 5), 13) }, "river-lethe": { kind: "river", along: K.smooth([[666, 308], [724, 326], [788, 358]], 6).map((p) => p.map(round)) }, "achron-river": { kind: "river", along: K.smooth([[804, 834], [818, 788], [809, 740]], 6).map((p) => p.map(round)) }, "forbidden-forest": { size: 17, along: times(19, (i) => F.about(F.R - 25, 196 + i * 8.2).map(round)) } };
  for (const { id, name } of scoped) {
    const [x, y, dx, dy, zoom] = SPOT[id];
    if (!visited.has(name) && zoom) details[name] = { at: [x, y], minZoom: zoom, kind: DETAIL_KIND[id] || "landmark", offset: [dx, dy] };
    else if (zoom) settlements[name] = { at: [x, y], offset: [dx, dy], kind: "illustrated", minZoom: zoom };
    else { estimates[name] = [x, y]; tell(name, { at: [x + dx, y + dy], size: LARGE.includes(id) ? 21 : 16, kind: "chamber", ...SET[id] }); }
  }

  // The words of the plate.
  tell(sheet.name, { at: TITLE, size: 24.5, kind: "polity", wrap: 10 });
  tell(`${sheet.title}, by ${sheet.author.replaceAll(" ", "\u00a0")}`, { at: [TITLE[0] - 16, TITLE[1] + 68], size: 14.3, kind: "polity", wrap: 14 });
  const drawn = plate({ say, tell });

  const index = buildSourceIndex(g, sheet.sources);
  const land = { coast: [G.NORTH, G.SOUTH].map((o) => M.simplify([...o, o[0]], 3).slice(0, -1).map((p) => p.map(Math.round))), rivers: Object.values(G.RIVERS), roads: [{ kind: "road", points: [[410, 682], [401, 650], [394, 622]] }, { kind: "road", points: [[426, 424], [428, 404], [420, 386]] }] };
  const box = (r) => { const pts = [...new Set(r.place_ids.map(home).filter(Boolean))].map(spot), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.max(16, Math.min(...xs) - 70), y0 = Math.max(16, Math.min(...ys) - 80); return [round(x0), round(y0), round(Math.min(1384, Math.max(...xs) + 70) - x0), round(Math.min(944, Math.max(...ys) + 40) - y0)]; };
  const geography = { chart: "land", climate: "none", night: true, allEstimated: true, symbolScale: 0.5, note: sheet.note, sources: index.list, structures: drawn.structures.map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) })).filter((s) => s.points.length > 2), ...(drawn.lines.length && { lines: drawn.lines }) };
  const places = { settlements, estimates, details, titles, regions: Object.fromEntries(scopeFilter(g.geography.regions, sheet.scope.region_ids).map((r) => [r.name, box(r)])) };
  tagSheet(g, ID, { geography, places, books });
  const GROUP_TINT = { "cf-bsr-quest": "#ffc24d", "cf-dom-keep": "#e69df5", "cf-cos-campaign": "#ff8a5c" };
  for (let i = 0; i < books.length; i++) {
    const { soloByItId } = booksMeta[i];
    for (const cg of sheet.character_groups || []) {
      const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
      if (!matched.length) continue;
      const lead = matched[0];
      books[i].routes.push({
        name: cg.label,
        ...(GROUP_TINT[cg.id] || lead.tint ? { tint: GROUP_TINT[cg.id] || lead.tint } : {}),
        ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
        note: cg.note,
        stops: lead.stops,
        refs: [...new Set(matched.flatMap((m) => m.refs))],
        members: [...new Set(matched.map((m) => m.name))],
      });
    }
  }
  const files = books.map((_, i) => `coldfire-0${i + 1}.json`), map = { version: 1, standard: 3, id: ID, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), ...(sheet.former && { former: sheet.former }), layout: "dense", ...(sheet.companion !== ID && { companion: sheet.companion }), ...(sheet.lead && { lead: true }), preview: [0, 0, 1400, 960], geography: "geography.json", land: "land.json", places: "places.json", passages: "passages.json", books: files };
  for (const [file, doc] of Object.entries({ "map.json": map, "geography.json": geography, "land.json": land, "places.json": places, "passages.json": passages, ...Object.fromEntries(files.map((f, i) => [f, books[i]])) })) writeText(path.join(dir, file), doc);
  for (const f of fs.readdirSync(dir)) if (/\.json$/.test(f) && !["map.json", "geography.json", "land.json", "places.json", "passages.json", ...files].includes(f)) fs.rmSync(path.join(dir, f));
  writeStage(dir);
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")) };
}

module.exports = { buildLand, SPOT };

if (require.main === module) {
  const { bytes, limit } = buildLand(process.argv[2]);
  console.log(`${ID}: ${(bytes / 1024).toFixed(1)} of ${limit / 1024} KiB`);
}
