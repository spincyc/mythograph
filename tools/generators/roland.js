// node tools/generators/roland.js [data/roland[-timeline|-itinerary]]
// Scott-Moncrieff, Gutenberg 391. Keep repeated Roman headings as printed.
// Lines count the entire file, including the Gutenberg header.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { writeSheet, writeJSON } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { flat, shores, streams } = require("../kit/map");
const { group, times, shape, line, ring, arc, box, turned, round } = require("../kit/shapes");
const { altar } = require("../kit/figures");
const companion = "roland", work = "song-of-roland", title = "The Song of Roland";
const plate = require("../../data/plates/stories.json")[work];
const record = require("../../research/expansion-v6/roland.json");
const pg = record.source.url;
const places = require("../../data/volume-locations.json")[work];
const red = "#973724", blue = "#235474", green = "#1e5f54", gold = "#cb923b", bone = "#fff5d8";
const books = (limits, routes = [], sources = [pg]) => [{ title, limits, routes, sources }];
const anchors = new Map(record.anchors.map(a => [a.id, a]));
const sources = new Map(plate.events.map(([loc, , , ref]) => [loc, plate.sources[ref - 1][1]]));

function cite(id) {
  const { laisse, lines, claim } = anchors.get(id);
  const n = Number(laisse.slice(1));
  const loc = "Laisse " + n + " · ll. " + lines.join("–");
  assert.equal(sources.get(loc), pg);
  return { locator: loc.replace(" ·", " · " + record.laisses[n - 1].heading + " ·"), refs: [0], note: claim };
}

// Natural Earth v5.1.2, public domain. Degree pairs cut to the box below
// with kit/map.trace, reach 0.04 for ne_50m_land and 0.05 for the Ebro,
// Garonne, Loire, Rhône, Seine and Rhine in ne_50m_rivers_lake_centerlines.
const bounds = [-6.4, 40.3, 8.6, 52];
const shore = [
  [[8.6,40.3], [8.41,40.35], [8.35,40.5], [8.19,40.65], [8.18,40.77], [8.22,40.91], [8.36,40.85], [8.6,40.86]],
  [
    [1.42,52], [1.23,51.97], [1.27,51.85], [1.19,51.8], [0.96,51.81], [0.75,51.73], [0.9,51.69], [0.89,51.57],
    [0.42,51.47], [0.53,51.48], [0.69,51.39], [0.89,51.36], [1.41,51.36], [1.4,51.18], [1.04,51.05], [0.96,50.93],
    [0.77,50.93], [0.21,50.76], [-0.2,50.81], [-0.79,50.77], [-1.42,50.9], [-1.33,50.82], [-1.52,50.75],
    [-2.03,50.73], [-2,50.61], [-2.43,50.6], [-2.9,50.72], [-3.4,50.63], [-3.68,50.24], [-3.79,50.23],
    [-4.17,50.39], [-4.73,50.29], [-5.01,50.16], [-5.12,50.04], [-5.43,50.1], [-5.62,50.05], [-5.66,50.13],
    [-5.34,50.25], [-4.89,50.53], [-4.58,50.78], [-4.52,50.98], [-4.3,51.03], [-4.19,51.19], [-3.14,51.21],
    [-2.43,51.74], [-3.26,51.4], [-3.56,51.41], [-3.89,51.59], [-4.23,51.57], [-4.09,51.66], [-4.39,51.74],
    [-4.6,51.74], [-4.9,51.63], [-5.12,51.71], [-5.26,51.88], [-5.09,52]
  ],
  [[-2.02,49.23], [-2.01,49.18], [-2.17,49.19], [-2.24,49.18], [-2.22,49.27]],
  [[-1.18,45.9], [-1.21,45.82], [-1.39,46.03]],
  [[-1.07,50.69], [-1.25,50.59], [-1.52,50.67], [-1.31,50.77]],
  [[3.95,51.74], [4.08,51.65], [3.95,51.63], [3.82,51.69], [3.7,51.73]],
  [
    [8.6,52], [8.6,44.36], [8,43.88], [7.26,43.7], [6.72,43.37], [6.57,43.2], [6.12,43.07], [5.81,43.1],
    [5.41,43.23], [5.32,43.34], [5.07,43.37], [5.06,43.44], [4.71,43.37], [4.22,43.48], [4.05,43.59], [3.91,43.56],
    [3.26,43.19], [3.05,42.92], [3.09,42.59], [3.31,42.29], [3.17,42.26], [3.15,42.16], [3.24,42.08], [3.25,41.94],
    [3,41.77], [2.31,41.47], [2.08,41.29], [1.03,41.06], [0.71,40.82], [0.89,40.72], [0.86,40.69], [0.6,40.61],
    [0.35,40.3], [-6.4,40.3], [-6.4,43.59], [-5.85,43.65], [-4.52,43.42], [-3.6,43.52], [-3.05,43.37],
    [-2.88,43.45], [-2.34,43.33], [-1.99,43.35], [-1.63,43.44], [-1.48,43.56], [-1.25,44.56], [-1.08,44.69],
    [-1.15,44.76], [-1.25,44.67], [-1.08,45.53], [-0.83,45.38], [-0.69,45.09], [-0.55,45], [-0.64,45.09],
    [-0.79,45.47], [-1.2,45.71], [-1.21,45.77], [-1.03,45.74], [-1.15,46.31], [-1.79,46.51], [-2.09,46.87],
    [-2.02,47.04], [-2.2,47.16], [-2.11,47.26], [-1.74,47.22], [-1.98,47.31], [-2.5,47.31], [-2.53,47.38],
    [-2.43,47.47], [-2.77,47.51], [-2.73,47.6], [-2.79,47.63], [-2.96,47.6], [-3.16,47.69], [-3.9,47.84],
    [-4.31,47.82], [-4.43,47.97], [-4.68,48.04], [-4.33,48.17], [-4.58,48.29], [-4.24,48.3], [-4.39,48.37],
    [-4.72,48.36], [-4.76,48.45], [-4.72,48.54], [-4.53,48.62], [-3.71,48.71], [-3.23,48.84], [-3,48.79],
    [-2.69,48.54], [-2.45,48.65], [-2.08,48.65], [-2,48.58], [-1.91,48.7], [-1.82,48.63], [-1.38,48.65],
    [-1.57,48.81], [-1.58,49.2], [-1.81,49.49], [-1.86,49.68], [-1.26,49.68], [-1.23,49.49], [-1.14,49.39],
    [-0.16,49.3], [0.42,49.45], [0.13,49.51], [0.19,49.7], [1.41,50.09], [1.59,50.25], [1.55,50.29], [1.58,50.74],
    [1.77,50.94], [2.45,51.07], [3.43,51.39], [4.23,51.39], [3.59,51.45], [3.45,51.54], [3.74,51.6], [4.14,51.46],
    [4.27,51.47], [4,51.6], [4.18,51.61], [3.95,51.81], [4.1,52]
  ]
];
const waters = [
  [[6.13,46.2], [6.43,46.43], [6.87,46.4]],
  [
    [-4.19,43.01], [-3.96,42.83], [-3.76,42.82], [-3.63,42.9], [-3.01,42.76], [-2.64,42.52], [-1.99,42.39],
    [-0.3,41.31], [-0.1,41.28], [0.26,41.4], [0.36,41.26], [0.63,41.16], [0.65,41.08], [0.52,40.9], [0.55,40.8],
    [0.89,40.72]
  ],
  [[8.6,47.63], [7.7,47.57], [7.53,47.67], [7.58,48.06], [7.84,48.64], [8.23,48.97]],
  [
    [8.23,48.97], [8.5,49.4], [8.38,49.61], [8.44,49.77], [8.36,49.91], [8.24,50.02], [7.8,50.04], [7.61,50.22],
    [7.61,50.37], [7.26,50.56], [6.76,51.19], [6.6,51.64], [6.08,51.87], [4.99,51.82]
  ],
  [[4.62,43.71], [4.44,43.65], [4.37,43.53], [4.41,43.45]],
  [
    [6.13,46.2], [5.9,46.12], [5.68,45.68], [5.35,45.85], [4.95,45.81], [4.82,45.71], [4.79,45.29], [4.86,44.91],
    [4.67,44.35], [4.71,44.13], [4.84,44.01], [4.69,43.91], [4.62,43.72], [4.79,43.4]
  ],
  [[8.25,46.48], [7.96,46.33], [7.65,46.33], [7.09,46.15], [6.87,46.4]],
  [
    [4.71,47.58], [4.41,48.08], [3.86,48.52], [2.82,48.41], [2.5,48.58], [2.4,48.81], [2.25,48.91], [1.72,48.99],
    [0.78,49.47], [0.44,49.47]
  ],
  [
    [1.45,43.42], [1.36,43.69], [1.08,44.03], [0.32,44.3], [0.26,44.42], [0,44.56], [-0.34,44.64], [-0.56,44.83],
    [-0.55,45]
  ],
  [
    [3.08,46.99], [2.79,47.59], [2.36,47.8], [1.97,47.89], [1.77,47.87], [1.16,47.47], [0.08,47.22], [-0.42,47.4],
    [-1.06,47.37], [-1.74,47.22]
  ],
  [
    [3.08,46.99], [3.49,46.83], [3.75,46.56], [3.98,46.46], [4.1,46.17], [4.03,45.98], [4.21,45.74], [4.26,45.48],
    [4.08,45.24], [3.95,45.2], [3.9,44.97], [3.93,44.87], [4.17,44.77], [4.2,44.82]
  ]
];

// A tapering arc. The engraved rings, bands and flared bell all take
// their bearings from the same tangent to the centre of the horn.
function olifant() {
  function point(t, side) {
    const dx = 406 - 92 * t, dy = 482 - 914 * t;
    const w = side * (9 + 66 * t * t) / Math.hypot(dx, dy);
    return [81 + t * (406 - 46 * t) - w * dy, 584 + t * (482 - 457 * t) + w * dx];
  }
  const band = (a, b, lo, hi, tint, kind = "metal", n = 5) => {
    const edge = s => times(n + 1, i => point(a + (b - a) * i / n, s));
    return shape([...edge(lo), ...edge(hi).reverse()], kind, tint);
  };
  const turn = Math.atan2(-432, 314) * 180 / Math.PI;
  const bell = (width, height, tint, kind) =>
    shape(turned(ring(441, 609, width, height, 36), turn, 441, 609), kind, tint);
  return group(
    band(0, 1, -1, 1, bone, "interior", 40),
    band(0, 1, 0.68, 1, "#d0af77", "masonry", 40),
    [0, 0.18, 0.68, 0.94].map(t => group(
      band(t, t + 0.05, -1.12, 1.12, gold),
      band(t + 0.015, t + 0.035, -1.12, 1.12, red, "roof"),
      times(t < 0.3 ? 1 : 5, i => shape(ring(...point(t + 0.025, t < 0.3 ? 0 : (i - 2) * 0.41), 3), "metal", bone)),
    )),
    times(6, i => {
      const t = 0.74 + i * 0.031;
      return line([point(t, -0.88), point(t + 0.015, -0.13), point(t, 0.63)], 1.1, "rail");
    }),
    times(7, i => {
      const t = 0.25 + i * 0.057;
      return shape([point(t, 0), point(t + 0.026, -0.57), point(t + 0.052, 0), point(t + 0.026, 0.57)], "metal", gold);
    }),
    bell(25, 83, gold, "metal"), bell(19, 72, "#5a2b21", "cutaway"),
    bell(13, 60, "#322326", "cutaway"),
  );
}

function coffers() {
  return group([-1, 0, 1].map(i => {
    const x = 275 + i * 138;
    const slab = (w, h) => [[x - w, 334 - h], [x + w, 334 - h], [x + w - 7, 334 + h], [x - w + 7, 334 + h]];
    return group(
      shape([...arc(x, 309, 61, 61, 180, 360, 18), [x + 61, 423], [x - 61, 423]], "roof", blue),
      shape(slab(47, 76), "masonry", "#d4bc8e"), shape(slab(43, 72), "interior", bone),
      shape(slab(37, 65), "interior", "#f2e8ce"),
      shape(box(x - 3, 291, 6, 78), "metal", gold), shape(box(x - 18, 309, 36, 6), "metal", gold),
      shape(ring(x, 312, 5), "roof", red),
    );
  }));
}

function land() {
  const nerbone = record.places.find(p => p.label === "Nerbone");
  const gazetteer = { ...places, Nerbone: [...nerbone.xy, nerbone.modern, nerbone.url] };
  const urls = [
    pg, "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/",
    ...Object.values(gazetteer).map(p => p[3]),
  ];
  const projection = flat([550, 0, 850, 960], bounds);
  const controls = Object.entries(gazetteer).map(([id, [lon, lat]]) => ({ id, lon, lat, at: projection.at(lon, lat) }));
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 46, scale: { distance: 200, units: "km" } });
  assert.ok(fit.maxResidual < 4 && !fit.inversions.length);
  const anchors = Object.fromEntries(controls.map(c => [c.id, c.at]));
  const settlements = {}, estimates = { Rencesvals: anchors.Rencesvals };
  for (const [id, kind, offset] of [
    ["Sarraguce", "fortress", [-22, 5]], ["Nerbone", "city", [19, -10]],
    ["Burdele", "illustrated", [23, 21]], ["Blaive", "illustrated", [23, -9]], ["Aix", "capital", [-20, 6]],
  ]) {
    settlements[id] = { at: anchors[id], major: true, kind, offset };
  }
  const scenes = [
    ["found", "Rencesvals", "The second return",
      "On the first return Charles calls out in vain (177, lines 3084–3100). After pursuit and a night in camp he finds Roland. The three bodies will travel in wagons (213, lines 3773–3784). Orreaga marks the region of the pass."],
    ["surrender", "Sarraguce", "Bramimunde’s towers",
      "The later pursuit reaches Sarraguce (264, lines 4636–4638). Charles occupies the city. He takes Bramimunde captive while the people face baptism under threat of death (266, lines 4677–4683). Modern Zaragoza locates the city."],
    ["nerbone", "Nerbone", "The army passes",
      "Charles leaves a garrison at Sarraguce. The army rides out with the queen as prisoner and passes Nerbone. The pin marks modern Narbonne."],
    ["display", "Burdele", "Above the altar",
      "At Saint Sevrin the pilgrims can see Roland’s horn, bound with gold. Its last appearance comes just before the crossing. Burdele corresponds to modern Bordeaux."],
    ["burial", "Blaive", "Three white coffers",
      "Charles crosses the Girunde by ship. He has Roland, Oliver and Turpin laid in white coffers at Saint Romain. Their hearts had separate containers (213, lines 3773–3777). Blaive marks modern Blaye."],
    ["court", "Aix", "The judges summoned",
      "Charles rides on to his court at Aix, here marked by modern Aachen. The judges must decide whether Ganelon’s open feud can excuse his part in Roland’s death (272–277, lines 4779–4883)."],
  ].map(([key, place, label, note]) => ({
    id: "charles/" + key, place, label, locator: key === "nerbone" ? "Laisse 267 · CCLXVII · ll. 4687–4696" : cite(key).locator,
    note, refs: [0, urls.indexOf(gazetteer[place][3])],
    links: [key === "nerbone" || key === "surrender"
      ? { hash: "#roland-itinerary?item=" + key, label: "On the road" }
      : { hash: "#roland-timeline?event=" + key, label: "In the poem" }],
  }));
  const routes = [{
    name: "Charles", major: true, stops: scenes.map(s => s.place), visits: scenes, refs: urls.map((_, i) => i),
    time: "Laisses 205–267", note: "Ride home after the king finds Roland. A second battle interrupts the removal of the dead. At Burdele the poem leaves the horn behind. The companions cross the Girunde.",
  }];
  const passages = [
    { from: "Rencesvals", to: "Sarraguce", directed: true,
      break: "Laisses 214–264. Baligant’s challenge interrupts the departure. A second battle and chase intervene." },
    { from: "Sarraguce", to: "Nerbone", mode: "land", via: [[956, 798], [1020, 743]] },
    { from: "Nerbone", to: "Burdele", mode: "land", via: [[1021, 696], [947, 643]] },
    { from: "Burdele", to: "Blaive", mode: "river", via: [[872, 576]] },
    { from: "Blaive", to: "Aix", mode: "land", via: [[967, 418], [1068, 310], [1178, 197]] },
  ];
  const [px, py] = anchors.Rencesvals;
  const scene = group(
    [-1, 1].map(i => shape([[px + 6*i, py + 4], [px + 23*i, py - 27], [px + 44*i, py + 4]], "masonry", "#a68c57", "diagonal")),
    shape(ring(px, py, 5), "roof", red),
    shape(box(14, 14, 534, 932), "interior", "#fbf0d4"), coffers(),
    line([[60, 474], [490, 474]], 1.5), olifant(), altar(275, 868, { w: 42, scale: 7.5, cloth: red }),
    line([[75, 868], [475, 868]], 1.7),
    ["Blaive", "Burdele"].map((id, i) => {
      const [x, y] = anchors[id];
      return group(line([[508, i ? 690 : 392], [570, i ? 690 : 392], [x - 14, y]], 1.5, "guide"),
        shape(ring(x, y, 9, 9, 24), "interior", bone), shape(ring(x, y, 6), "roof", i ? red : blue));
    }),
  );
  return {
    name: "The horn and the graves", anchors, sources: urls, scene, passages,
    note: "Turpin hopes Charles will avenge and bury the dead (132, lines 2268–2283). At Burdele the pilgrim can still see the olifant. At Blaive the bodies disappear into the earth (267, lines 4696–4706). The left margin imagines the shapes, colours and ornament of the horn, altar and coffers. The lines point to towns. GeoNames (CC BY 4.0) and Natural Earth supply modern reference points. The coast and rivers come from Natural Earth.",
    geography: { chart: "land", climate: "none", panels: { x: [550] }, cartouche: [275, 63], compass: [700, 148],
      scale: { ...fit.scale, width: round(fit.scale.width), label: "200 km at 46° N" } },
    land: { coast: shores(projection, shore), rivers: streams(projection, waters) },
    places: {
      settlements, estimates,
      titles: {
        "Saint Romain · Blaive": [275, 230, 0, 26, "chamber"],
        "Roland": [137, 454, 0, 21, "warning"], "Oliver": [275, 454, 0, 21, "warning"],
        "Turpin": [413, 454, 0, 21, "warning"],
        "Saint Sevrin · Burdele": [275, 521, 0, 26, "chamber"],
        "The olifant above the altar": [275, 912, 0, 24, "warning"],
        "France": [1020, 270, -14, 30, "region"], "Spain": [679, 793, 0, 24, "region"],
        "Bay of Biscay": [698, 532, 0, 20, "sea"], "The Girunde": [803, 505, 24, 16, "river"],
        "The king calls his judges": [1150, 147, 0, 20, "warning"],
        "Rencesvals": [682, 719, 0, 23, "chamber"],
        "Charles finds his nephew": [682, 744, 0, 17, "warning"],
        "Bramimunde yields the towers": [726, 896, 0, 18, "warning"],
        "The queen rides captive": [1198, 773, 0, 18, "warning"],
      },
      regions: { "Saint Romain and Saint Sevrin": [0, 0, 550, 960], "The king’s return": [550, 0, 850, 960] },
    },
    books: books("Modern towns give the bearings. The pass is approximate. The bends between towns are schematic. No church, battlefield or historical road has been located.", routes, urls),
  };
}

function write(id, make) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = make();
  const { spec, bytes } = writeSheet(dir, { id, title, companion, author: "Anonymous", category: "Literary & historical",
    preview: [0, 0, 1400, 960], sources: [pg], ...sheet });
  if (anchors) {
    // Check the numbers in the kit before switching to named positions.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const [key, pin] of Object.entries(sheet.places.settlements)) pin.at = key;
    sheet.places.estimates.Rencesvals = "Rencesvals";
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
write(companion, land);

function timeline() {
  const tracks = [
    ["voices", "Counsel", "Who asks?", green],
    ["field", "The rear guard", "Who is left?", "#864719"],
    ["horn", "The olifant", "Who calls?", red],
    ["host", "Charles", "Who answers?", blue],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));

  // Expand the close exchanges. A double slash marks a change of scale.
  const groups = [
    ["appeals", "Four appeals", 79, 93, 8, [80, 83, 87, 92]],
    ["reversal", "The voices change sides", 123, 139, 12, [124, 129, 133, 138]],
    ["too-late", "The faint call", 148, 180, 8, [150, 156, 166, 177]],
    ["remember", "In other hands", 203, 231, 6, [205, 213, 226]],
    ["home", "What Charles owes", 265, 293, 8, [267, 277, 291]],
  ];
  const segments = groups.map(([id, , t0, t1, weight], i) => ({ id, t0, t1, weight, breakAfter: i < groups.length - 1, mode: "linear" }));
  const eras = groups.map(([id, label, t0, t1]) => ({ id, label, t0, t1, segment: id }));
  const ticks = groups.flatMap(([segment, , , , , ns]) => ns.map(t => ({ t, segment, label: String(t), major: true })));
  const passages = [
    ["look", "field", "From the peak"],
    ["ask-one", "voices", "1 · Renown", "At line 1409 Oliver asks Roland to call Charles back. Roland says his reputation in France would perish. The horn stays silent."],
    ["ask-two", "voices", "2 · France", "Oliver asks again. Roland now fears that his kin and all France will bear the blame."],
    ["ask-three", "voices", "3 · The clan", "Oliver promises that the Franks will turn back. Roland imagines the story men would tell against his family."],
    ["renew", "voices", "4 · Charles is far", "The narrator gives Roland pride and Oliver wisdom, then praises the courage of both. Oliver asks again because the enemy is close and Charles is far away. Roland calls it cowardice."],
    ["contact", "field", "First clash", null, "battle"],
    ["silence", "host", "No word reaches him", "Oliver absolves Charles and the absent host of blame. No one has sounded the horn for them."],
    ["withdraw", "field", "CXXIV · Retreat", "The Franks drive their opponents from the field here. The same heading appears ten laisses later, this time over Ganelon’s hunting story.", "battle"],
    ["sixty", "field", "Sixty spared", "The narrator counts sixty left after the fifth assault. Oliver’s earlier hope of reinforcements gives way to a quarrel over blame."],
    ["reverse", "voices", "Roland asks", "Roland proposes sounding. Oliver turns Roland’s own fear of shame against him."],
    ["conditional", "voices", "Oliver’s lost victory", "Oliver imagines what would have happened had Roland listened. Charles would have been there, the battle won and Marsile taken or killed."],
    ["purpose", "voices", "Vengeance and burial", "Turpin hopes for vengeance. The Franks can bury the dead and keep wolves, swine and dogs from their bones."],
    ["blast", "horn", "Roland sounds", "At line 2288 Roland puts the horn to his mouth. Charles hears battle. Ganelon contradicts him. The poem gives the echoes thirty leagues, without locating the listeners on a measured road."],
    ["battle", "host", "Charles hears battle", "The king and his companions hear the horn. Charles immediately identifies the sound as a sign that his counts are in battle."],
    ["again", "horn", "Blood and pain", "The telling returns to Roland’s effort. Blood runs from his mouth. Charles and Neimes hear him."],
    ["dismiss", "host", "CXXIV · A hare", "Charles says Roland would only call in combat. Ganelon, here called Guenes, claims Roland carries the horn even when hunting a hare. He urges Charles to ride on."],
    ["third", "horn", "Neimes hears pain", "Another account describes the sound and Roland’s injuries. Neimes hears a man in distress and suspects betrayal."],
    ["answer", "host", "The army turns", "Charles orders horns sounded. The Franks ride through the pass hoping to fight beside Roland. The narrator says they have waited too long."],
    ["echo", "host", "Trumpets answer"],
    ["oliver", "field", "Oliver dies", null, "death"],
    ["faint", "horn", "Is Charles coming?", "Roland can barely blow. Now he wants to find out if Charles is on his way. The emperor hears how little breath his nephew has left."],
    ["reply", "host", "A massed reply", "Charles orders the whole company to sound. The opposing army hears the answer too."],
    ["turpin", "field", "Turpin dies", null, "death"],
    ["damage", "horn", "Gold falls away", "Roland strikes the man who tries to take his sword. He laments the broken olifant and the loss of its crystal and gold."],
    ["pine", "field", "Under the pine", "Roland lies over his horn and sword. He turns his head so Charles will think he died conquering."],
    ["arrival", "host", "No one answers", "Charles comes to Rencesvals calling for his nephew and the others. Roland is dead. The king grieves that he missed the first assault."],
    ["found", "host", "He finds Roland", "After the pursuit Charles returns to Rencesvals. This time he finds his nephew and falls across the body."],
    ["wagons", "field", "Three wagons", "Charles sets Roland, Oliver and Turpin apart. Their hearts go into marble coffers. The men wrap their bodies in hides and prepare wagons."],
    ["replacements", "horn", "Two successors", "Charles appoints Rabel and Guineman to take the places of Oliver and Roland. One will carry the sword, the other the olifant. The order leaves the pairing open."],
    ["resound", "horn", "The Franks weep", "The olifant sounds above the trumpets in the advance. The Franks weep at the memory of Roland."],
    ["yesterday", "voices", "Baligant’s report", "Baligant dates the deaths to the previous evening. He praises the man who now rallies the Franks with the horn."],
    ["display", "horn", "Saint Sevrin", "At Burdele the gold-bound olifant stands above the altar where pilgrims can see it."],
    ["burial", "field", "Saint Romain", "After crossing the Girunde Charles has Roland, Oliver and Turpin laid in white coffers at Blaive."],
    ["court", "host", "Court at Aix", "The king summons judges. The charge of treason concerns Ganelon’s conduct."],
    ["feud", "voices", "A public feud", "Ganelon admits seeking Roland’s death. He claims a public feud and denies treason."],
    ["service", "voices", "Tierri objects", "Tierri argues that Roland’s service to the king protected him whatever grievance Ganelon had against him."],
    ["proof", "host", "Trial by combat", "Tierri defeats Pinabel. The Franks take this as divine proof against Ganelon."],
    ["commission", "host", "Gabriel calls", "A fresh call for help finds Charles in his chamber. Gabriel orders him to relieve Vivien. The king weeps at the prospect."],
  ];
  const extra = {
    withdraw: { locator: "Laisse 124 · CXXIV · ll. 2120–2127", refs: [0] },
    battle: cite("blast"),
    dismiss: { ...cite("dismiss"), locator: "Laisse 134 · CXXIV · ll. 2307–2324" },
    damage: { ...cite("damage"), locator: "Laisse 170 · CLXX · ll. 2948–2960" },
    feud: { ...cite("feud"), locator: "Laisses 272–273 · CCLXXII–CCLXXIII · ll. 4786–4811" },
  };
  const events = passages.map(([id, track, name, note, kind = "milestone"], i) => {
    const evidence = extra[id] || cite(id);
    const t = id === "withdraw" ? 124 : Number(anchors.get(id === "battle" ? "blast" : id).laisse.slice(1));
    const { id: segment } = segments.find(s => t >= s.t0 && t <= s.t1);
    return { id, track, name, kind, t, date: "Laisse " + t, segment, era: segment,
      books: [title], readingOrder: i + 1, major: true, ...evidence, note: note || evidence.note };
  });
  const event = key => events.find(e => e.id === key);
  const links = [
    ["ask-one", "blast", "50 laisses", "divergence", "The distance from Oliver’s request to Roland’s first sounding is 50 places in the poem, or 879 lines from 1409 to 2288."],
    ["ask-three", "reverse", "The same shame", "divergence", "Oliver returns Roland’s language of family shame when Roland proposes using the horn."],
    ["dismiss", "answer", "Ganelon overruled", "divergence", "The king turns the army back despite Ganelon’s insistence on the hunt."],
    ["faint", "reply", "An answer", "causal", "The weaker Roland’s breath, the louder the answer Charles orders."],
    ["purpose", "burial", "Turpin’s hope", "foreshadow", "The archbishop imagines the Franks burying them. He is one of the three laid to rest beyond the Girunde."],
    ["damage", "display", "Bound in gold", "convergence", "The poem describes gold falling from Roland’s horn, then shows the olifant bound with gold. It leaves the interval unexplained."],
  ].map(([from, to, label, kind, note]) => ({
    from, to, label, kind, note, books: [title], refs: [0], locator: event(from).locator + " · " + event(to).locator,
  }));
  const chronology = {
    basis: "Count the 291 laisses in the order of Scott-Moncrieff’s translation. Oliver’s request at line 1409 and the first sounding at 2288 stand 50 laisses and 879 file lines apart. Lines start with the Gutenberg header.",
    uncertainty: "The breaks change the scale. Laisses 133–135 give overlapping accounts, leaving the number of blasts and the elapsed time open. Oliver imagines an earlier victory in 131.",
    travel: "Charles comes to the field in 177. Pursuit and a night in camp intervene before he returns to find Roland in 204–205. In 267 the horn stays at Burdele and the bodies cross to Blaive.",
    refs: [0],
  };
  return {
    name: "Too late for rescue",
    note: "What can Roland’s horn still accomplish when rescue is out of reach? Oliver wants the army back in time to fight. Turpin asks for vengeance and burial. After Roland dies the same sound makes the Franks weep.",
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Laisses in reading order", cartouche: [700, 45],
      tracks, events, links, chronology, eras, axis: { ticks },
      scale: { unit: "laisse", xLeft: 155, xRight: 1355, breakGap: 22, segments },
      annotations: [
        { at: [170, 568], width: 172, title: "The silent horn", text: "Oliver asks at line 1409. Roland waits until 2288. The gap measures 879 file lines." },
        { at: [726, 204], width: 176, title: "Whose voice?", text: "The olifant will sound again after Roland dies. The Franks know whom they have lost." },
        { at: [1182, 374], width: 160, title: "A separate burial", text: "The Franks bury the others in 212. Charles sets three bodies apart in 213." },
      ],
    },
    books: books(chronology.uncertainty, [{
      name: "From appeal to burial", refs: [0], stops: events.map(e => e.name),
      note: "Follow the words of the two friends, the sound of the olifant and the journeys it sets in motion, from laisse 80 to the new summons in 291.",
    }]),
  };
}
write(companion + "-timeline", timeline);

function itinerary() {
  const name = "Twice at Rencesvals";
  const panels = [
    ["pursuit", "The first chase", "step"], ["meadow", "Camp", "night"],
    ["return", "The search", "step"], ["city", "The towers", "night"], ["burial", "Homeward", "step"],
  ].map(([id, label, unit]) => ({ id, label, unit }));
  const stations = [
    ["pass", "In the pass", "The horn reaches him"],
    ["field", "Rencesvals", "Calls, then finds", "Laisses 177–179, 203–205, 212–213. Charles calls for his men, leaves them under guard and pursues the enemy. He returns to find his nephew and prepares three wagons."],
    ["valley", "Valley of Shadows", "Daylight prolonged"],
    ["river", "The Sebre", "The flight ends"],
    ["camp", "The meadow", "Horses worn out"],
    ["host", "Facing Baligant", "A fresh challenge"],
    ["town", "Sarraguce", "Bramimunde captive", "Laisses 264–267. The second pursuit ends here. Charles occupies the city and leaves a garrison when he departs with Bramimunde as a prisoner."],
    ["nerbone", "Nerbone", "On the way home"],
    ["altar", "Burdele", "Saint Sevrin"],
    ["ships", "The Girunde", "Aboard ship"],
    ["graves", "Blaive", "Saint Romain"],
    ["court", "Aix", "Judges summoned"],
  ].map(([key, name, sublabel, note], i) => ({ id: "at-" + key, name, sublabel, note, row: i + 1 }));
  const samples = [], legs = [];
  function step(panel, key, id, kind, label, locus, note, extra) {
    const station = stations.find(s => s.id === "at-" + key);
    const { id: panelId, label: clock, unit } = panels[panel];
    const locator = anchors.has(locus) ? cite(locus).locator : locus;
    const position = samples.filter(s => s.panelId === panelId).length + 1;
    const sample = {
      id, place: station.name, stationId: station.id, row: station.row, travelerId: "charles",
      panelId, clock, unit, kind, label, locator, note, order: samples.length + 1,
      books: [title], refs: [0], evidence: "primary", position, ...extra,
    };
    station.note ||= locator + " · " + note;
    const previous = samples.at(-1);
    if (previous) legs.push({
      from: previous.id, to: id, locator: previous.locator + " · " + locator, refs: [0], note,
      ...(previous.panelId !== panelId && { uncertain: true }),
    });
    samples.push(sample);
  }
  step(0, "pass", "turn", "departure", "Turn back", "Laisses 134–136 · ll. 2305–2309, 2329–2353",
    "Charles hears the horn in the pass. Neimes hears distress and urges him to turn back. The Franks ride in hope of reaching Roland alive.");
  step(0, "field", "calls", "arrival", "No reply", "arrival",
    "Roland has died. Charles calls the names of his missing men. The first visit ends before he finds his nephew.", { visit: 1 });
  step(0, "field", "guard", "departure", "Guard the dead", "Laisses 178–179 · ll. 3114–3140",
    "Neimes points out the dust of the fleeing army. Before the chase Charles posts a guard over the dead. He forbids anyone to move the bodies.", { visit: 1 });
  step(0, "valley", "daylight", "stop", "The sun stands", "Laisses 179–180 · ll. 3141–3162",
    "Charles asks God for more light. The sun stands still as the Franks pursue the fugitives through the valley towards Sarraguce.");
  step(0, "river", "sebre", "arrival", "At the river", "Laisse 180 · ll. 3163–3173",
    "The fleeing army finds no boats at the Sebre. The first pursuit ends in drowning. The poem gives no crossing place for Charles.");
  step(1, "camp", "camp", "dwell", "No sentries", "Laisses 181–183, 203 · ll. 3182–3208, 3620–3629",
    "The sun sets. Charles judges it too late for the return to Rencesvals. His men sleep without a guard and he wakes at dawn. The place is an unnamed meadow.",
    { position: 0, end: 1, breakLabel: "Sunset" });
  step(2, "field", "finds", "arrival", "He finds Roland", "Laisses 203–205 · ll. 3620–3662",
    "Charles rides back at dawn and searches ahead of his men. He recognises Roland’s sword strokes and finds his body.", { visit: 2, breakLabel: "Dawn" });
  step(2, "field", "wagons", "stop", "Three wagons", "Laisses 212–213 · ll. 3758–3784",
    "The Franks bury the others. Charles orders three wagons for the bodies of Roland, Oliver and Turpin. Their hearts go separately into marble coffers.", { visit: 2 });
  step(2, "host", "challenge", "stop", "To arms again", "Laisses 214–217, 226 · ll. 3789–3801, 3841–3849, 3980–3983",
    "Baligant’s men present their challenge before Charles can leave. Charles names successors to Roland and Oliver. When the olifant sounds in the advance the Franks weep for Roland.");
  step(2, "town", "chase", "arrival", "Second pursuit", "Laisses 262–265 · ll. 4612–4638, 4656–4659",
    "After the fall of Baligant, Charles joins the pursuit. This time it reaches Sarraguce. The Franks break through the gates.");
  step(3, "town", "surrender", "dwell", "The towers fall", "Laisses 265–267 · ll. 4656–4663, 4687–4691",
    "The Franks spend the night in the captured city. Bramimunde yields the towers. The bar measures the night named in 265. The poem returns to the fall of darkness in 266.",
    { position: 0, end: 1, breakLabel: "Night" });
  step(4, "town", "depart", "departure", "A prisoner", "Laisse 267 · ll. 4687–4694",
    "Day breaks. Charles leaves a garrison in Sarraguce. The army rides out with Bramimunde bound as a prisoner.", { breakLabel: "Daybreak" });
  step(4, "nerbone", "nerbone", "stop", "Through Nerbone", "Laisse 267 · ll. 4694–4696",
    "The poem gives a single line to the passage of Nerbone and brings the army straight on to Burdele.");
  step(4, "altar", "display", "stop", "The horn stays", "display",
    "The poem leaves the olifant above the altar of Saint Sevrin at Burdele. Pilgrims can see it there.");
  step(4, "ships", "ships", "stop", "By ship", "Laisse 267 · ll. 4700–4703",
    "Charles takes the bodies of his nephew, Oliver and the archbishop across the Girunde in ships.");
  step(4, "graves", "burial", "stop", "The three rest", "burial",
    "White coffers at Saint Romain receive the three bodies. Charles continues on horseback.");
  step(4, "court", "court", "arrival", "The trial begins", "court",
    "The king presses on without a further stay until Aix. There he summons his judges to consider the case against Ganelon.");
  const limits = "The bars mark the night in the meadow and a night at Sarraguce. Each starts from its own evening. Steps between them give the order of scenes. The sun stands still during the first pursuit. Nothing fixes its duration.";
  return {
    name, note: "Charles first calls for Roland, then leaves the field under guard. He finds his nephew on the second visit. The olifant and the three bodies come to rest in different towns. " + limits,
    geography: {
      chart: "diagram", archetype: "itinerary", kicker: title,
      subtitle: "The king calls, gives chase and returns", edition: "Gutenberg 391 · Laisses 134–267",
      spec: {
        title: name, work: title, ordinate: "stop-sequence", stations, panels, samples, legs,
        travelers: [{ id: "charles", name: "Charles", color: red, note: "The king hears the olifant and turns back through the pass." }],
        colophon: "Read the steps in order. The two nights measure separate stops.",
        notes: ["Laisses 177 and 205 · Charles calls before he finds Roland.", "Laisse 267 · The bodies cross the Girunde after the horn stays behind."],
      },
    },
    books: books(limits),
  };
}
write(companion + "-itinerary", itinerary);
