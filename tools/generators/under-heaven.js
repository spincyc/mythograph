// node tools/generators/under-heaven.js [data/under-heaven[-timeline|-kin|-letter]]
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON } = require("../kit/write");
const { group, shape, line, place, box, ring, arc, arrow, rough, roof, window, times, dice } = require("../kit/shapes");
const { cart, boat, hearth, person, bed, tree: pine, horse } = require("../kit/figures");
const { gatehouse, tower } = require("../kit/buildings");
const { panel } = require("../kit/map");

const companion = "under-heaven", title = "Under Heaven", author = "Guy Gavriel Kay";
const plate = require("../../data/plates/kay.json")[companion];
const [novel, publisher] = plate.sources.map(s => s[1]);
const penguin = "https://www.everand.com/book/768304655/Under-Heaven";
const ast = "https://cdn.img-gorod.ru/nomenclature/23/564/2356423.pdf";
const late = scene => "Guy Gavriel Kay, Поднебесная (Under Heaven), trans. N. Ibragimova and K. Torshina, AST, 2013 · " + scene + " · checked in an unofficial transcription of the Russian translation";
const escape = late("II–IV · the arrows, the grave and the report at Iron Gate");
const east = late("V–VIII · the northern campaign remembered on the road to Chenyao");
const witness = late("XI · the contact in Chenyao and Xu Liang’s report to Tai");
const court = late("XII–XIX · letters at court, the offer to An Li and the audience");
const silk = late("XXVI · the steward, the western gate and the caravan from Chenyao");
const steppe = late("IX–XVI · the dance, the wolf camp and the journey south");
const pass = late("XX–XXIII · the Long Wall, An Tsao and the pass");
const coup = late("XXIV–XXV · flight to the post station and abdication");
const transfer = late("XXVII · the frontier, the letter to Shinzu and the proposal");
const after = late("Epilogue · the two heirs, the Shen estate and the treaties");
const red = "#a5412a", jade = "#206563", dark = "#352d38", paper = "#fff2cb";
const evidence = (locator, note, refs = [0]) => ({ locator, note, refs });
const calls = "I · full moon and competing supplies";
const seal = "I · Bytsan’s report and the pale yellow scroll";
const letter = "II · Bytsan’s bow and farewell";
const shen = "Principal Characters · The Shen Family";
const courts = "Principal Characters · Imperial Family and West";
const terms = "Book Description · final paragraph";
const grant = "The White Jade Princess has decreed a gift of 250 Sardian horses with royal approval. Tai holds the letter at Kuala Nor.";
const condition = "The publisher specifies that Tai must claim the horses in person. At the lake the date of collection remains open.";
const sourceIds = items => [...new Set(items.flatMap(i => i.refs))];

function write(suffix, name, note, limits, geography, routes = [], more = {}, sources = [novel]) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.join("data", id);
  const sheet = { id, name, title, companion, author, category: "Fantasy", preview: [0, 0, 1400, 960],
    // The drawing kit validates URLs. Keep the complete, ordered bibliography,
    // including edition citations without links, in both compiled source lists.
    note, geography: { ...geography, sources }, sources: sources.filter(s => s.startsWith("https:")),
    books: [{ title, limits, sources, routes }], ...more };
  const { spec } = writeSheet(dir, sheet);
  // The kit checks numeric points. Restore the shared anchor names for the reader.
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    const keys = new Map(Object.entries(sheet.anchors).map(([key, at]) => [at, key]));
    for (const k of ["places", "land", "passages"]) {
      writeJSON(path.join(dir, map[k]), JSON.parse(JSON.stringify(sheet[k], (_, at) => keys.get(at) ?? at)));
    }
  }
  const { renderThumbSVG, plateLimit } = require("../build");
  const [world] = require("../data").compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error(id + " exceeds its plate allowance");
  console.log(id, bytes);
}

// A cut through the cabin, enlarged over its position on the north shore.
// Both repairs stay in the picture whichever journey the reader follows.
function cabin(x, y) {
  const scale = 6, half = 36, top = -25;
  const board = (x, y, w, h, tint, kind = "roof") => shape(box(x, y, w, h), kind, tint);
  return place(group(
    shape(box(-half, top, half * 2, -top), "cutaway", paper),
    [-half, half - 2].map(x => board(x, top, 2, -top, "#79482f")),
    roof(-half, top, half * 2, 14, { tint: "#694938", over: 5, courses: false }),
    board(-41, top, 82, 1.7, "#96643b"),
    shape(box(-29, -41, 10, 18), "masonry", red, "brick"),
    board(-30, -42, 12, 2, red, "masonry"),
    hearth(-24, 0, { h: 24, w: 16, tint: "#c0694e" }),
    window(10, -20, 13, 10, { style: "flat", tint: "#91b3b0", bars: true }),
    [4, 24].map(x => board(x, -20, 5, 10, "#9e7250")),
    bed(17, 0, { w: 25, blanket: "#a18867" }),
    place(person(0, 0, { scale: 2, pose: "hold", dress: "robe", hat: "bun", tint: dark }), -6, 0, { scale: 0.5 }),
    board(-2.6, -14.2, 4.2, 3.2, paper, "interior"),
    times(12, i => board(-half + i * 6, 0, 6, 2.8, i % 2 ? "#407e77" : jade, "interior")),
    board(-half - 1, 2.8, half * 2 + 2, 1.2, dark)
  ), x, y, { scale });
}

function fort(x, y, tint) {
  return group(
    [-1, 1].map(s => tower(x + s * 39, y, { top: "flat", w: 32, h: 51, tint, gate: false, windows: 1, stuff: "plain" })),
    gatehouse(x, y, { w: 53, h: 68, tint, shut: false }),
    roof(x - 27, y - 71, 54, 15, { over: 9, style: "hip", tint: dark })
  );
}

function lake() {
  const sources = [novel, penguin, ast, escape, east, steppe, court, pass, coup, silk, transfer, after];
  // Enlarge the lake relative to the imperial road. Keep the cabin section
  // and the switchback in their own drawing coordinates until final assembly.
  const scale = 0.59, dy = 219;
  const project = ([x, y]) => [Math.round(x * scale * 10) / 10, Math.round((y * scale + dy) * 10) / 10];
  const anchors = {
    cabin: [602, 390], gate: [1232, 488], ravine: [976, 466], south: [740, 850],
    bend: [648, 648], shore: [522, 538], island: [277, 696], water: [270, 796],
  };
  const { cabin: home, gate, ravine, south, bend, shore, island, water } = anchors;
  const coast = [
    ...rough([[531, 926], [482, 837], [559, 785], [537, 732], [584, 633], [561, 581], shore,
      [444, 521], [368, 486], [279, 504], [213, 476], [106, 499], [0, 471]], { amp: 9, seed: 19, closed: false })];
  const extend = {
    jade: [836, 340], capital: [1184, 510], post: [1051, 494], inn: [1118, 507],
    farm: [1046, 569], mao: [1108, 393], hill: [1151, 466], chenyao: [916, 514],
    estate: [1028, 709], orchard: [1006, 685], trail: [862, 622],
    camp: [856, 85], cave: [974, 128], empty: [1107, 111], wall: [1210, 205],
    drum: [1273, 305], teng: [1313, 487], field: [1361, 465], desert: [651, 133],
    sardia: [455, 68], border: [781, 846], station: [855, 830],
  };
  const isle = rough([[161, 684], [223, 635], [303, 650], [391, 699], [333, 737], [223, 735], [186, 718]], { amp: 7, seed: 7 });
  // I · the cabin against the pine slope and the two supply routes.
  // II · Bytsan looks north across the bowl from the southern switchback.
  // Leave passes through the ridges for both carts and the meadow open.
  const land = {
    coast: [[[0, 0], [1400, 0], [1400, 960], [297, 960], [303, 930], [282, 883], [303, 841], [297, 802],
      ...coast.map(project)], isle.map(project)],
    ridges: [
      [[419, 68], [461, 53], [524, 61], [581, 50], [667, 58], [763, 51], [826, 71], [934, 59], [1024, 88]],
      [[709, 136], [765, 109], [833, 130], [907, 124], [962, 149], [1023, 143]],
      [[954, 426], [996, 416], [1047, 425], [1115, 389], [1183, 382], [1242, 365], [1309, 380], [1340, 366]],
      [[849, 563], [921, 552], [971, 561], [1030, 545], [1134, 552], [1213, 560], [1292, 591], [1340, 579]],
      [[559, 901], [603, 867], [609, 824], [624, 790], [601, 750]],
      [[806, 746], [842, 794], [851, 836], [909, 874], [997, 894], [1082, 879], [1153, 904], [1232, 886], [1311, 913]],
    ],
    hills: [
      [[754, 170], [816, 179], [876, 169], [935, 189]],
      [[766, 710], [822, 702], [864, 725]],
    ],
  };
  land.ridges = land.ridges.map(line => line.map(project));
  land.hills = land.hills.map(line => line.map(project));
  // AST map, p. 4, and II · the northern highway. The two rivers are
  // independent of the lake. Only the Wall and guarded crossings are known.
  const { capital, post, inn, chenyao, estate, orchard, trail, camp, cave, empty, wall, drum, teng, field,
    desert, sardia, border, station, mao, hill, farm } = extend;
  const passWest = extend.jade;
  const highway = [capital, inn, [1097, 496], post, [1016, 490], [970, 510], chenyao,
    [878, 479], [889, 441], [849, 400], passWest, [736, 296], [718, 243], desert, [569, 107], [531, 70], sardia];
  land.roads = [
    { name: "Long Wall", kind: "wall", minZoom: 1, points: [[676, 188], [710, 191], [769, 184], [816, 205],
      [903, 229], [967, 218], [1014, 190], [1074, 178], [1154, 188], wall, [1275, 199], [1367, 169]] },
    { name: "Imperial road and Silk Roads", kind: "highway", minZoom: 1, points: highway },
    { name: "River road", kind: "road", minZoom: 1, points: [inn, [1088, 533], [1083, 591], [1059, 651], estate] },
    { name: "Track to Iron Gate", kind: "track", minZoom: 1, points: [
      estate, [971, 671], [935, 645], trail, [808, 551], [770, 515], project(gate)] },
    { name: "Eastern road", kind: "highway", minZoom: 1, points: [capital, [1236, 487], [1281, 493], teng, field] },
    { name: "Ma-wai road", kind: "road", minZoom: 1, points: [capital, [1165, 431], mao] },
    { name: "Pass road", kind: "track", minZoom: 1, points: [project(gate), [779, 475], [817, 458], [868, 466], chenyao] },
  ];
  land.rivers = [
    [[777, 715], [820, 702], [846, 722], [923, 735], [970, 728], [997, 738], [1036, 742],
      [1091, 736], [1152, 714], [1183, 717], [1240, 760], [1322, 747], [1356, 727], [1400, 741]],
    [[809, 280], [857, 306], [929, 312], [959, 344], [1020, 332], [1070, 280], [1138, 277],
      [1168, 306], [1180, 359], [1216, 383], [1279, 372], [1338, 349], [1400, 361]],
  ];
  land.ridges.push(
    [[401, 161], [446, 130], [464, 141], [499, 124], [550, 145], [572, 128]],
    [[539, 52], [570, 73], [598, 64], [679, 74], [726, 58]],
    [[995, 99], [1019, 90], [1043, 105], [1089, 84]],
    [[1203, 268], [1248, 254], [1273, 260], [1291, 236], [1352, 258]],
    [[1239, 461], [1290, 443], [1327, 451], [1352, 425]],
    [[1214, 538], [1261, 546], [1321, 534], [1363, 540]],
    [[371, 879], [441, 854], [486, 868], [518, 849], [570, 879], [630, 871], [694, 856], [727, 839]],
    [[810, 891], [867, 869], [893, 878], [963, 865], [981, 884]]);
  land.hills.push([[906, 162], [931, 172], [955, 162], [983, 154]], [[953, 619], [996, 611], [1046, 617]]);
  land.deserts = [rough([[574, 105], [642, 82], [679, 100], [707, 153], [673, 177], [605, 159]], { seed: 22, amp: 4 })];
  const spot = (at, dy = 32, kind = "illustrated") => ({ at, kind, major: true, offset: [0, dy] });
  const places = {
    settlements: {
      "Tai’s cabin": { ...spot(home), offset: [-27, 60] }, "Taguran fort": spot(south), "Iron Gate": spot(gate, 39),
      "Lakeshore": { at: bend, offset: [54, 43], kind: "illustrated", major: true }, "Ravine": spot(ravine, 36),
      "Water’s edge": { at: shore, offset: [-14, 29], kind: "landmark", minZoom: 1.3 },
      "Island": spot(island, 24), "Open water": { ...spot(water, -41), minZoom: 1.45 },
    },
    titles: {
      "Chimney · Tagur": [574, 108, 0, 27, "warning"],
      "Floorboards · Kitai": [816, 444, 0, 25, "sea"],
      "Three rows of graves": [195, 410, 0, 24, "plain"],
      "Both armies lie here": [195, 444, 0, 22, "warning"],
      "Tai’s own horse": [957, 377, 0, 23, "plain"],
      "Kuala Nor": [245, 590, 0, 45, "sea"],
      "First winter · ice": [260, 841, 0, 24, "sea"],
      "Second winter · by boat": [260, 882, 0, 24, "sea"],
      "Full moon": [1097, 731, 0, 35, "warning"],
      "Tagurans from the south": [1097, 779, 0, 27, "plain"],
      "They repair the chimney.": [1097, 822, 0, 24, "plain"],
      "Morning after new moon": [1192, 238, 0, 27, "sea"],
      "Kitan from the east": [1198, 281, 0, 26, "plain"],
      "They lay the floor.": [1198, 322, 0, 24, "plain"],
    },
    regions: { "The cabin and graves": panel(30, 70, 1092, 512), "Kuala Nor": panel(10, 400, 798, 940) },
  };
  for (const rec of Object.values(places.settlements)) {
    rec.at = project(rec.at);
    rec.offset = rec.offset.map(x => Math.round(x * scale));
  }
  for (const [name, [x, y, angle, size, kind]] of Object.entries(places.titles)) {
    places.titles[name] = [...project([x, y]), angle, Math.max(15, Math.round(size * scale)), kind];
  }
  places.settlements["Iron Gate"].offset = [44, 15];
  places.settlements.Ravine.offset = [-33, 29];
  const mark = (at, kind, offset = [0, 22], minZoom = 1) => ({ at, kind, offset, major: true, minZoom });
  Object.assign(places.settlements, {
    "Xinan": mark(capital, "capital", [0, 24]), "Chenyao": mark(chenyao, "city"),
    "Willow Inn": mark(inn, "landmark", [0, 20], 1.3), "Post inn": mark(post, "camp", [0, 26]),
    "Silk farm": mark(farm, "landmark"), "Ma-wai": mark(mao, "city", [-10, -24]),
    "Overlook": mark(hill, "landmark", [21, -4], 1.4),
    "Shen estate": mark(estate, "landmark", [48, -3]), "Orchard": mark(orchard, "landmark", [-27, -15], 1.35),
    "Western track": mark(trail, "camp"), "Jade Gate": mark(passWest, "fortress"),
    "Kanshu Corridor": mark([756, 265], "fortress", [20, -8], 1.3),
    "Sardia": mark(sardia, "landmark", [0, 23]), "Desert crossing": mark(desert, "pass", [0, 24]),
    "Bridal camp": mark(camp, "camp"), "Painted cave": mark(cave, "landmark"),
    "Empty fort": mark(empty, "fortress"), "Wall gate": mark(wall, "fortress", [0, -28]),
    "Stone Drum": mark(drum, "temple"), "Teng Pass": mark(teng, "pass", [0, 19]),
    "Battlefield": mark(field, "battlefield", [-17, -17], 1.4),
    "Taguran border": mark(border, "pass", [-42, -20]), "Trading post": mark(station, "landmark", [10, -22]),
    "Third row": mark(project([296, 368]), "illustrated", [0, 11], 1.7),
    "Switchback": mark(project([695, 715]), "landmark", [18, 0], 1.6),
  });
  Object.assign(places.titles, {
    "Bogü steppe": [922, 66, 0, 27, "polity"], "Shuoki": [1130, 69, 0, 20, "region"],
    "Long Wall": [872, 253, 7, 19, "plain"], "Silk Roads": [777, 274, 49, 17, "plain"],
    "Imperial road": [997, 471, -9, 18, "plain"], "Kitai": [1201, 620, 0, 39, "polity"],
    "Wai River": [1174, 752, 3, 21, "river"], "Tagur": [544, 913, 0, 33, "polity"],
    "The lake is enlarged.": [167, 838, 0, 19, "sea"],
    "The western road": [1183, 823, 0, 23, "warning"],
    "Tai rides east from the lake.": [1183, 859, 0, 18, "plain"],
    "Spring Rain leaves for Sardia.": [1183, 890, 0, 18, "plain"],
  });
  places.regions = {
    "The cabin and graves": panel(20, 245, 641, 531), "Kuala Nor": panel(15, 230, 813, 781),
    "Bogü and Shuoki": panel(733, 27, 1360, 273), "Kitai": panel(751, 235, 1380, 780),
    "Road to Sardia": panel(396, 25, 1228, 569), "Taguran frontier": panel(354, 691, 932, 929),
  };
  const rng = dice(19);
  const pines = times(10, i => {
    const x = 59 + 32 * i, y = 292 - 12 * Math.sin(i / 4);
    return pine(x, y, { kind: "pine", h: rng(32, 54), tint: i % 2 ? "#557667" : "#7a8969" });
  });
  const graves = times(3, j => times(8, i => {
    const x = 65 + i * 37 + j * 5, y = 314 + j * 32;
    return shape(arc(x, y, 17, 11, 180, 360), "foundation", "#967b50");
  }));
  const shed = group(
    shape(box(-20, -24, 40, 24), "cutaway", paper), roof(-20, -24, 40, 9, { tint: jade }),
    [-20, 18].map(x => shape(box(x, -24, 2, 24), "roof", dark)),
    horse(0, 0, { gait: "stand", flip: true }), line([[-22, 0], [22, 0]], 1.2)
  );
  const descent = [[714, 760], [657, 742], [702, 716]];
  const lakeside = [[638, 584], [616, 491]];
  const fromSouth = [...descent, bend, ...lakeside];
  const fromEast = [[1161, 496], [1089, 483], ravine, [863, 483], [726, 479]];
  const approach = (pts, tint) => shape(arrow(pts, { tail: 7, neck: 13, head: 36, length: 35 }), "roof", tint);
  const phase = (x, y, full) => group(
    shape(ring(x, y, 48, 48, 48), "masonry", full ? red : jade),
    shape(ring(x, y, 40, 40, 48), full ? "glass" : "roof", full ? paper : dark, full ? undefined : "diagonal")
  );
  const detail = group(
    pines, graves, cabin(...home), place(shed, 957, 341, { scale: 3.7 }),
    line([[462, 134], [462, 102], [476, 102]], 1.4),
    line([[772, 406], [772, 422]], 1.4),
    approach(fromSouth, red), approach(fromEast, jade),
    fort(...south, "#cc8a65"), fort(...gate, "#84a696"),
    phase(1097, 632, true), phase(1115, 139, false),
    cart(814, 653, { draw: "ox", flip: true, scale: 2.5, tint: red }),
    boat(...water, { scale: 2.4 }),
    times(3, i => shape(box(236 + 27 * i, 676 + 4 * i, 23, 12 - 3 * i), "foundation", "#926855"))
  );
  const scene = place(detail, 0, dy, { scale });
  const visit = (id, place, label, locator, note, links, refs = [0]) => ({ id, place, label, ...evidence(locator, note, refs), ...(links && { links }) });
  const route = (name, tint, time, note, visits) => ({ name, tint, time, note, visits, major: true, stops: visits.map(v => v.place), refs: sourceIds(visits) });
  const southern = "Tagurans", eastern = "Kitan", pair = "Chou Yan and Wan-si";
  const routes = [
    route(southern, red, "Full moon", "I · The southern fort sends its cart when the moon is full. In II, Bytsan brings an extraordinary gift on paper.", [
      visit("tagur/fort", "Taguran fort", "Full moon", calls, "South of the lake the Tagurans have their own fort. They take the full moon turn so the two parties can avoid each other."),
      visit("tagur/shore", "Lakeshore", "The bullock cart", calls + " and II · Bytsan looks back", "The men descend a slope and come around the shore. Tai expects them by late morning. On the way back, Bytsan pauses at the switchback and looks north across the meadow to the mountains."),
      visit("tagur/chimney", "Tai’s cabin", "Chimney and letter", "I · repairs and II · farewell", "The Tagurans take on the stone chimney and bring a brazier. Bytsan brings news from court. " + grant,
        [{ label: "Open the letter", hash: "#under-heaven-letter?item=letter" }], [0, 1]),
    ]),
    route(eastern, jade, "Morning after new moon", "I · The men from Iron Gate bring the planks in the first summer. Both forts chop wood on their visits.", [
      visit("kitai/fort", "Iron Gate", "The eastern fort", calls, "Tai’s countrymen wait for the morning after the new moon to make their visit."),
      visit("kitai/ravine", "Ravine", "Through the mountains", calls, "The ravine opens on the meadow from the east. The direction alone will prove a poor guide to a visitor’s identity."),
      visit("kitai/planks", "Tai’s cabin", "Sanded planks", calls, "The Kitan soldiers have laid the flooring. They also build a shed for Tai’s own horse and supply ink, pens and paper."),
    ]),
    route(pair, "#70416f", "Third afternoon from Iron Gate", "II · Two unexpected riders use the eastern approach after the Taguran visit. The trip begins farther east in Xinan.", [
      visit("yan/capital", "Xinan", "A short errand", "II · ten days expected", "Yan leaves the capital believing Tai still lives at home near the Wai. A journey he expects to last about ten days will take him far beyond the empire."),
      visit("yan/willow", "Willow Inn", "A second farewell", "II · two departures from the western gate", "Two years after the friends gave Tai willow twigs for a safe return, Yan receives the same token from them. None of the friends join his journey."),
      visit("yan/home", "Shen estate", "The river road", "II · the encounter in the rain and Chao’s news", "Three men leave the road when they see Wan-si armed. At the estate Chao tells Yan that Tai went to Kuala Nor two years ago."),
      visit("yan/orchard", "Orchard", "At Gao’s tomb", "II · ancestor rites and the stream", "Yan pours a libation at the general’s grave and walks with Chao. His news still belongs to Tai alone."),
      visit("yan/track", "Western track", "The tiger", "II · the choice of road and the tiger", "The road runs northwest and then west. Yan forgoes the imperial highway farther north. Wan-si’s arrows save him from a tiger.", [], [0, 2]),
      visit("yan/gate", "Iron Gate", "Two nights", "II · orchard, imperial highway and commander’s hospitality", "After learning Tai’s whereabouts from Shen Chao near the Wai, Yan and Wan-si take the direct western track. Iron Gate hosts them for two nights. Jade Gate lies on the alternative northern road.",
        [{ label: "Shen Chao", hash: "#under-heaven-timeline?event=estate" }]),
      visit("yan/ravine", "Ravine", "Third afternoon", "II · last defile", "The commander’s proposed three overnight stops would bring them in the morning. They press on and emerge on the third afternoon."),
      visit("yan/greeting", "Tai’s cabin", "A poem answered", "II · mounted greeting", "Yan’s greeting names both passes in a poem about the absence of old friends. Tai has an answer standing before him.",
        [{ label: "The reunion", hash: "#under-heaven-timeline?event=greeting" }]),
    ]),
    ...["ice", "boat"].map((key, i) => {
      const winter = i ? "Second winter" : "First winter";
      const locator = i ? "I · milder winter, waves and offerings" : "I · weeks of hard ice at the island";
      return route("Shen Tai · " + key, i ? "#364b72" : "#826645", winter, "I · " + winter + " at Kuala Nor. The crossing is schematic.", [
        visit(key + "/shore", "Water’s edge", winter, "I · the island and the limits of digging", i ? "In the milder winter, open water makes a boat necessary." : "Tai can cross on the frozen lake. Hard ground limits the work of digging."),
        i ? visit("boat/offering", "Open water", "By boat", locator, "When weather permits, Tai takes the boat out and offers the dead to the water. The account leaves his exact position open.")
          : visit("ice/island", "Island", "Over ice", locator, "For a few weeks he can walk to the island where he began his work in spring. The fort there lies in ruins."),
      ]);
    }),
  ];
  const journey = (id, name, tint, time, note, scenes) => {
    routes.push(route(name, tint, time, note, scenes.map(([key, location, label, locator, detail, refs, event]) =>
      visit(id + "/" + key, location, label, locator, detail,
        event ? [{ label: "In the chronicle", hash: "#under-heaven-timeline?event=" + event }] : [], refs))));
  };
  journey("return", "Bytsan and Gnam", "#8a442a", "Late afternoon",
    "II–III · Two soldiers turn back after spotting the strangers. The third row receives two more dead.", [
      ["start", "Tai’s cabin", "Wine before leaving", letter, "Tai shares warmed wine with Bytsan. The men are eager to get clear of the dead while the sun is high.", [0]],
      ["cart", "Lakeshore", "A lighter cart", "II · the departing cart", "The bullock goes faster on the return trip. Three soldiers start a song as the path climbs away from the meadow.", [0]],
      ["turn", "Switchback", "Gnam points east", "II · the look back", "Gnam draws his captain’s attention to movement on the eastern approach. The two men come back down to the lake.", [0, 3], "look"],
      ["shots", "Tai’s cabin", "The arrows", "II · the wind at the cabin", "Wan-si has killed Yan. Gnam’s arrows reach her while the wind holds her against the cabin.", [3], "arrows"],
      ["pit", "Third row", "The open grave", "II · Tai digging · III · recalled burial", "Tai has been working at the end of the third row. Bytsan passes him Yan’s body. They put the assassin in the same grave.", [0, 3], "grave"],
    ]);
  journey("east", "Shen Tai · east", "#344f7c", "After Yan’s death",
    "III–XXI · Follow the single rider from the lake. The grant travels with him while the herd stays west.", [
      ["cabin", "Tai’s cabin", "The officer stays", "III · cups and plans", "Over wine at the cabin Bytsan and Tai discuss what Iron Gate will learn when the visitors fail to return.", [3]],
      ["defile", "Ravine", "Night ride", "II · Bytsan’s view of the valley · III · dawn at Iron Gate", "Bytsan identifies this valley as Tai’s route back. Tai sleeps the first night and rides the second on Dynlal.", [0, 3]],
      ["gate", "Iron Gate", "A second Kanlin", "III–IV · the gate, courtyard and guest room", "A sentry notices the Sardian. Inside Tai confronts an armed woman in black. Wei Song will protect him on the road.", [0, 3], "song"],
      ["city", "Chenyao", "Before the walls", "VI · the road widens · VII · the reception", "A courier has prepared the way. Wei Song explains why a party has dismounted beside the road to greet him.", [4], "welcome"],
      ["post", "Post inn", "A summons", "XIV–XV · the carriage and the next morning’s visit", "A meeting with An Li on the road precedes another interruption at the inn. Wen Jian has sent for Tai before he can enter Xinan.", [6]],
      ["court", "Ma-wai", "The offer disclosed", "XV · the audience with Wen Jian", "Tai tells Wen Jian that he offered An Li his horses in return for getting Li-Mei back. The governor could not do it.", [6], "offer"],
      ["capital", "Xinan", "Tai at court", "XXI · summoned to Ta-Ming", "With rebellion in the northeast, the council needs to know who can obtain the horses. Tai is summoned to the palace.", [7], "summons"],
    ]);
  journey("mei", "Li-Mei and Meshag", "#4d6435", "From the steppe",
    "IX–XXIII · From the two bridal litters to a place among the Kanlin between opposing forces.", [
      ["tent", "Bridal camp", "Wolves in sight", "IX · lake by the encampment · XII · fires receding", "Guards see wolves behaving strangely. Li-Mei leaves the tents with a man she will recognise from her brother’s stories.", [5], "wolves"],
      ["cave", "Painted cave", "The wrong face", "XIII · concealed entrance and the intruder", "A narrow opening leads to a chamber with animals on its walls. Meshag warns of his brother’s pursuit. A second apparent Meshag enters.", [5], "cave"],
      ["fort", "Empty fort", "No watch", "XX · the gate and the unguarded pasture", "The riders find an abandoned fort before sunrise. A Shuoki attack follows as they leave the valley. They continue with spare horses.", [7]],
      ["wall", "Wall gate", "An order for horses", "XX · Tazek Karad on the gate", "Two travellers approach the Wall as traders. A Kanlin order for horses helps them through. Something grey slips inside the gate.", [0, 7]],
      ["mountain", "Stone Drum", "The sanctuary", "XX · after the pavilion supper · XXII · departure", "A Kanlin escort joins them south of the Wall. They reach the flat summit on the fourth evening. Later Li-Mei leaves for the south among the warriors.", [7], "wall"],
      ["pass", "Teng Pass", "Between two armies", "XXIII · the meeting on the pass", "Dressed as a Kanlin, she comes close to An Li himself. She rides west from the pass with her escort.", [7], "parley"],
      ["home", "Shen estate", "At the stream", "Epilogue · reunion on the stone bench", "She reaches the estate before Tai. She tells him about Meshag and her attempt to stay at Stone Drum. The road home from the pass is left open.", [11], "home"],
    ]);
  journey("xu", "Xu Bihai’s army", "#7b4030", "Rebellion",
    "XXI–XXIII and Epilogue · The imperial army gives up a defensive position. Years of fighting follow.", [
      ["gate", "Teng Pass", "Holding ground", "XXI–XXIII · strategy and the parley", "Xu’s army bars the way to the capital. An Li faces him across ground the defenders have chosen.", [7]],
      ["battle", "Battlefield", "An order obeyed", "XXIII · the advance and the chronicles", "Xu takes most of his troops east through the pass at night. The army loses the battle on the other side.", [7], "defeat"],
      ["recover", "Teng Pass", "Later defence", "Epilogue · retaking Xinan", "After the capital changes hands, Xu holds the pass again against attacks from the east. The intervening retreat is uncharted.", [11]],
    ]);
  journey("flight", "Shen Tai · flight", "#784068", "After the defeat",
    "XXIV–XXVII · A change of emperor, a last look at Xinan and the journey for the horses.", [
      ["capital", "Xinan", "Midnight summons", "XXIV · the call to Ta-Ming", "Wei Song wakes Tai. By the time he catches up with the imperial party he can see how few people the emperor has taken with him.", [8]],
      ["yard", "Ma-wai", "A change of reign", "XXIV–XXV · the post station yard", "The soldiers have heard about the pass. Wen Zhou, Wen Jian and Shen Liu die. Shinzu gives Tai orders to secure the horses.", [8], "heir"],
      ["view", "Overlook", "Above the road", "XXV · looking down from the hill", "Tai turns south with Song, Lu Chen and Sima Zian. Refugees choke the highway. By sunset the party sees fire inside Xinan.", [8], "flames"],
      ["post", "Post inn", "At the rendezvous", "XXV · at the inn after dark", "They overtake refugees on side roads and reach the post inn where sixty Kanlin are waiting. Tai sits in the garden with the poet.", [8]],
      ["border", "Taguran border", "The handover arranged", "XXVII · Tai meets Bytsan", "The frontier meeting takes place away from Kuala Nor. Bytsan has kept the horses outside Dosmad. The men agree to move them into Kitai in the morning.", [10], "dosmad"],
      ["station", "Trading post", "Who goes north?", "XXVII · the roadside inn", "Tai plans to go home. Song argues the case for leading the horses north himself. He asks her for the information his mother needs to arrange their marriage.", [10], "choice"],
      ["estate", "Shen estate", "Home at last", "Epilogue · the steward, pond and stream", "His mothers are away shopping. Tai finds Li-Mei at home and tells her about Song’s journey with the herd.", [11], "home"],
    ]);
  journey("rain", "Spring Rain", "#774e2d", "Before the gates fill",
    "XXVI · A note gets her out of Xinan. Avoiding one inn separates her path from Tai’s.", [
      ["city", "Xinan", "Over the garden wall", "XXVI · Hwan’s errand and the elm", "Warned by Tai, she retrieves her jewels and climbs down to the street. Two Kanlin wait outside. They cross the city and leave as the western gate opens.", [9], "note"],
      ["farm", "Silk farm", "A different inn", "XXVI · first night off the highway", "She avoids the large post inn where someone might recognise her. A small inn by a silk farm keeps her safe and costs her a chance of meeting Tai.", [9], "silk"],
      ["caravan", "Chenyao", "A house and a caravan", "XXVI · rented house and departure", "Hwan rents a house. Spring Rain prepares to slip out to join a caravan, only to find that her protectors mean to accompany her.", [9]],
      ["corridor", "Kanshu Corridor", "The third garrison", "XXVI · leaving the last outpost", "Ssu Tan and Zhong Ma shed their Kanlin black after passing the third and last garrison of the corridor. The singers and spices of Tai’s recollection travel in the opposite direction.", [1, 9]],
      ["sand", "Desert crossing", "The desert storms", "XXVI · the two storms", "The overland route crosses desert before climbing the mountain passes. A sandstorm costs Ssu Tan the sight of one eye. This line leaves the choice of desert branch open.", [2, 9]],
      ["home", "Sardia", "Pasture country", "I · horse trade · XXVI · the family reunion", "The party reaches the green breeding country from which the Tagurans obtain Sardians. Here Spring Rain finds her family again. Ssu Tan stays.", [1, 2, 9], "sardia"],
    ]);
  journey("courier", "The lost letter", "#554365", "The following spring",
    "Epilogue · The pass that Yan missed becomes a real stage in the letter carrier’s last journey.", [
      ["west", "Sardia", "Returning east", "Epilogue · the young Kanlin", "A young warrior returns from Sardia with a woman’s letter for a man in Kitai.", [11]],
      ["pass", "Jade Gate", "The desert behind", "Epilogue · the road from the fortress", "He survives the deserts and passes through Jade Gate. This is the northern route Yan had considered on his own errand.", [0, 2, 11]],
      ["end", "Ambush", "Northwest of Chenyao", "Epilogue · rifled saddlebags", "Bandits kill him for his weapons, horse and saddle. They discard the letter. The direction from Chenyao is known, the spot is approximate.", [11], "lost"],
    ]);
  places.settlements.Ambush = mark([856, 409], "landmark", [-17, 12], 1.45);
  const passages = [
    { from: "Taguran fort", to: "Lakeshore", via: descent.map(project) },
    { from: "Lakeshore", to: "Tai’s cabin", via: lakeside.map(project) },
    { from: "Iron Gate", to: "Ravine", via: fromEast.slice(0, 2).map(project) },
    { from: "Ravine", to: "Tai’s cabin", via: fromEast.slice(3).map(project) },
    { from: "Water’s edge", to: "Island", names: ["Shen Tai · ice"], via: [[432, 581], [353, 649]].map(project) },
    { from: "Water’s edge", to: "Open water", names: ["Shen Tai · boat"], via: [[474, 647], [445, 743], [358, 793]].map(project), mode: "sea" },
  ];
  const path = (from, to, via) => passages.push(via ? { from, to, via } : { from, to, break: from === "Teng Pass" ? "Li-Mei’s later journey home is uncharted." : "Years of war intervene before Xu holds the pass again." });
  path("Xinan", "Willow Inn", [[1158, 515]]);
  path("Willow Inn", "Shen estate", [[1088, 533], [1083, 591], [1059, 651]]);
  path("Shen estate", "Orchard", [[1013, 705]]);
  path("Orchard", "Western track", [[970, 671], [935, 645]]);
  path("Western track", "Iron Gate", [[808, 551], [770, 515]]);
  path("Tai’s cabin", "Lakeshore", lakeside.map(project).reverse());
  path("Lakeshore", "Switchback", [[388, 628], [411, 638]]);
  path("Switchback", "Tai’s cabin", [[391, 627], project(bend), ...lakeside.map(project)]);
  path("Tai’s cabin", "Third row", [[296, 477], [204, 462]]);
  path("Tai’s cabin", "Ravine", fromEast.slice(3).map(project).reverse());
  path("Ravine", "Iron Gate", fromEast.slice(0, 2).map(project).reverse());
  path("Iron Gate", "Chenyao", [[779, 475], [817, 458], [868, 466]]);
  path("Chenyao", "Post inn", [[970, 510], [1016, 490]]);
  path("Post inn", "Ma-wai", [[1071, 448], [1092, 426]]);
  path("Ma-wai", "Xinan", [[1165, 431]]);
  path("Bridal camp", "Painted cave", [[889, 113], [927, 123]]);
  path("Painted cave", "Empty fort", [[1006, 140], [1047, 132]]);
  path("Empty fort", "Wall gate", [[1111, 151], [1172, 152]]);
  path("Wall gate", "Stone Drum", [[1208, 233], [1241, 288]]);
  path("Stone Drum", "Teng Pass", [[1298, 359], [1318, 414], [1304, 466]]);
  path("Teng Pass", "Shen estate");
  path("Teng Pass", "Battlefield", [[1334, 478]]);
  path("Battlefield", "Teng Pass");
  path("Xinan", "Ma-wai", [[1165, 431]]);
  path("Ma-wai", "Overlook", [[1101, 419], [1123, 448]]);
  path("Overlook", "Post inn", [[1105, 474], [1083, 489]]);
  path("Post inn", "Taguran border", [[980, 506], chenyao, [921, 612], [855, 709], [818, 769]]);
  path("Taguran border", "Trading post", [[818, 847]]);
  path("Trading post", "Shen estate", [[893, 785], [942, 772], [1009, 731]]);
  path("Xinan", "Silk farm", [inn, [1094, 523], [1057, 539]]);
  path("Silk farm", "Chenyao", [[992, 557], [947, 531]]);
  path("Chenyao", "Kanshu Corridor", highway.slice(7, 11));
  path("Kanshu Corridor", "Desert crossing", [[718, 243], [691, 183]]);
  path("Desert crossing", "Sardia", highway.slice(14, 16));
  path("Sardia", "Jade Gate", highway.slice(11, 16).reverse());
  path("Jade Gate", "Ambush", [[845, 372], [849, 400]]);
  for (const p of passages) p.directed = true;
  // Preserve actual shared points in the authored JSON, including the
  // shoreline point at which the winter crossings begin.
  const points = Object.fromEntries([...Object.entries(anchors).map(([k, v]) => [k, project(v)]), ...Object.entries(extend)]);
  const byPoint = new Map(Object.values(points).map(v => [v.join(","), v]));
  for (const loc of Object.values(places.settlements)) loc.at = byPoint.get(loc.at.join(",")) || loc.at;
  land.coast[0] = land.coast[0].map(v => byPoint.get(v.join(",")) || v);
  write("", "Two forts, one cabin",
    "Follow the two parties that keep Tai alive at Kuala Nor. Beyond the ravine, Yan’s western track, Tai’s road east and Spring Rain’s escape all connect the capital to different gates. Li-Mei comes home by way of the Wall.",
    "The lake and cabin are enlarged. The AST map on p. 4 supplies the relative positions of the roads, rivers, Wall and passes. Paths between named scenes are schematic. The cave, battle and ambush have no exact positions. The rows count no graves. Later episodes follow the Russian translation.",
    { chart: "land", cartouche: [199, 90], compass: [1300, 105], climate: "none" },
    routes, { anchors: points, places, land, passages, scene }, sources);
}
lake();

// Chapter II shows us the riders before telling us their route.
// Slots count disclosures. This keeps the two recollections off a shared calendar.
function timeline() {
  const sources = [novel, penguin, escape, east, steppe, court, pass, coup, silk, transfer, after, witness];
  const tracks = [["yan", "Friends", "Poems and messages", jade], ["tai", "Shen Tai", "Work and mourning", "#5f4455"],
    ["forts", "Frontiers", "Garrisons and horses", red], ["state", "The throne", "Kitai at war", "#475882"],
    ["mei", "Li-Mei", "Treaties and travel", "#59743c"]].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], segments = [], eras = [], links = [];
  function episode(id, label, dates, scenes) {
    const t0 = events.length, t1 = t0 + scenes.length;
    segments.push({ id, t0, t1, weight: scenes.length, mode: "linear", breakAfter: id === "arrival" || id === "crisis" });
    eras.push({ id, label, dates, t0, t1, segment: id });
    for (const [key, track, name, date, locator, note, kind = "milestone", refs = [0]] of scenes) {
      events.push({ id: key, track, name, date, kind, segment: id, era: id, books: [title], major: true,
        t: events.length + 0.5, readingOrder: events.length + 1, ...evidence(locator, note, refs) });
    }
  }
  const winters = "I · island fort and two winters", journey = "II · commander and last defile";
  episode("visits", "I · Kuala Nor", "The visits Tai expects", [
    ["drums", "yan", "The drums", "Past dawns", "I · North District", "The sound of the drums at dawn once told Tai in Xinan when he could go home. Dawn by the lake brings the beginning of work."],
    ["voices", "tai", "The voices", "All seasons", "I · dawn and dusk", "In spring and summer birds awaken Tai at dawn. Winter silences them. At sunset he hears the ghosts in every season."],
    ["sash", "state", "Purple sash", "After the battle", "I · the audience in the Hall of Brilliance", "The public reward for the general’s victory includes jade from the emperor’s hand. His family burn incense in gratitude. The number of dead belongs to this battle alone.", "milestone", [0]],
    ["wine", "tai", "By the Wai", "In retirement", "I · Shen Gao asks for more wine", "Gao lets his two younger sons hear his misgivings. The memory of these conversations sends the second son to the battlefield for his mourning.", "revelation", [0]],
    ["isle", "tai", "Island graves", "First spring", "I · mixed bones and the island", "Tai rows a repaired boat to the island. He can imagine finishing this one small piece of ground. He buries the dead of both armies together."],
    ["ice", "tai", "On foot", "First winter", winters, "For a few weeks the ice carries him to the island, though the ground has frozen too hard to dig."],
    ["boat", "tai", "By boat", "Second winter", winters, "Open water lets Tai perform rites from his boat when waves and weather permit."],
    ["full", "forts", "From Tagur", "Full moon", calls, "The full moon wakes Tai in the spring night. He expects a cart from the south by late morning. The Tagurans have helped with the chimney."],
    ["new", "forts", "From Iron Gate", "After new moon", calls, "The men who laid the planks take the morning after the new moon. Both parties chop wood, each on its own visit."],
    ["poem", "yan", "Light like frost", "A remembered friend", "I · the frost poem", "A friend in Xinan would have appreciated Tai’s mistake. The light he has taken for ice or frost is moonlight."],
    ["sister", "mei", "Ninety days", "Women’s mourning", "I · the orchard, the empress and the absent sister", "Tai imagines Li-Mei back in the empress’s retinue. His sister’s mourning ended much sooner than his own. He cannot even be sure the empress is still at court.", "milestone", [0]],
    ["end", "tai", "Mourning’s end", "In prospect", "I · Li-Mei and the examinations", "Tai looks ahead to the full moon of the seventh month. His own mourning will then be over. He can only guess where his sister is."],
    ["bay", "forts", "A bay", "Morning", "I · a glint on the southern descent", "The captain trots ahead on the only Sardian in his company. Seeing it draws Tai into the history of Kitai’s trade for inferior mounts north of the Wall.", "milestone", [1]],
    ["seal", "forts", "Lion in wax", "That morning", seal, "Bytsan has reported on Tai to Rygyal. At the lake Tai breaks the red seal and finds the princess has granted him horses in his own right.", "discovery", [1]],
    ["bride", "state", "Treaty bride", "Twenty years back", "I · Tai rereads the name on the letter", "At fourteen Cheng-wan went west under the treaty that followed the battle. The sight of her name recalls the poems lamenting her fate and the punishment of one poet who called the marriage a wrong.", "milestone", [1]],
  ]);
  episode("arrival", "II · Two riders", "The road remembered", [
    ["letter", "forts", "A new posting", "Before farewell", letter, grant + " Bytsan expects the next stage of his service to take him to Dosmad."],
    ["look", "forts", "The switchback", "Afternoon", "II · Bytsan looks back", "Looking down from the switchback, Bytsan sees Tai digging in the third row. Gnam points to movement in the distance."],
    ["strangers", "tai", "Riders in sight", "After the cart", "II · Tai sees the arrivals", "He has little reason to watch the eastern approach now. The strangers are already on the meadow when he sees them."],
    ["news", "forts", "News for Yan", "Recollection", "II · Iron Gate remembers the last supply visit", "On his way west, Yan learns at Iron Gate that Tai was still alive when the men last took him supplies. Yan remembers hearing this before he tells us how he got there."],
    ["estate", "yan", "The estate", "Two nights", "II · recollection of Shen Chao", "Yan left Xinan to see Tai at home. At the estate, Chao tells him where his friend has gone. After two nights he continues west."],
    ["gate", "yan", "Iron Gate", "Two more nights", journey, "Yan and Wan-si take the direct track. The northern road to Jade Gate offers comfortable inns, but their destination lies beyond Iron Gate."],
    ["advice", "forts", "A plan declined", "Three nights advised", journey, "The commander suggests stops that would bring them to the lake in the morning. Wan-si wants to avoid an extra night in the canyon."],
    ["meadow", "yan", "Past the cliffs", "Third afternoon", journey, "They pass the proposed overnight stops. At the end of the defile, Yan sees Tai waiting for them at the door."],
    ["greeting", "tai", "An old friend", "Reunion", "II · mounted greeting", "Yan quotes verse about the absence of old friends beyond Iron Gate and Jade Gate. His presence gives Tai the perfect reply.", "convergence"],
    ["swords", "yan", "Yan killed", "Inside", "II · Xin Lun’s name", "Wan-si draws both swords on Tai. Yan identifies the man who suggested hiring a Kanlin guard. She cuts him down.", "death", [0, 2]],
    ["arrows", "forts", "Two arrows", "Near dusk", "II · wind at the cabin", "A wind pins the assassin against the cabin. The two Tagurans have turned back. Gnam’s arrows kill her.", "battle", [2]],
  ]);
  episode("road", "III–VIII · East", "Protection", [
    ["grave", "tai", "One grave", "Recollection", "III · the open pit", "Tai remembers lowering his friend into the same grave that will take the assassin. The pit had been open before he saw the approaching riders.", "milestone", [2]],
    ["song", "forts", "Wei Song", "Iron Gate", "III–IV · before the commander and in the guest room", "A second warrior in black unnerves Tai. He learns her name and accepts her protection on the way east.", "discovery", [2]],
    ["north", "tai", "Meshag rises", "Years earlier", "V–VI · the northern campaign recalled on horseback", "The road east prompts a memory of the steppe. Tai’s men interrupt a ritual. Meshag, motionless on his litter for weeks, gets up and walks away.", "revelation", [3]],
    ["welcome", "forts", "Chenyao", "On the road", "VI–VII · the reception outside the walls", "The courier from Iron Gate gets there before Tai and his escort. Song recognises the honour of a reception outside the city.", "milestone", [3]],
    ["poet", "yan", "Sima Zian", "At Chenyao", "VIII · wine with the Banished Immortal", "The poet knows Tai’s name. He also notices two men in the crowded room. Soldiers intervene and disarm one. A night of wine and poetry has become dangerous.", "discovery", [3]],
  ]);
  episode("steppe", "IX–XV · Two rescues", "Beyond the Wall and in Kitai", [
    ["brides", "mei", "Two brides", "Fourth day out", "IX · the litters on the steppe", "Xue is bound for Hurok, Li-Mei for his heir. Li-Mei recalls how differently her two elder brothers treated her when she fell during a dance.", "milestone", [4]],
    ["wolves", "mei", "Wolves", "After sunset", "IX–XII · at the lake, then the fires behind", "Wolves let the escort see them. A stranger leads Li-Mei away from the tents with wolves running beside them.", "divergence", [4]],
    ["message", "forts", "Xu’s daughter", "That night", "XI · Xu Liang explains her visit", "Her father has sent news from the interrogation. The two men named a contact in Chenyao. Under questioning he gave a second name, Xin Lun, the friend Yan named at the lake.", "revelation", [11]],
    ["letters", "state", "Three letters", "At court", "XII · Liu reports to Zhou", "Liu explains that his brother must return in person to claim the horses. The first minister has to consider the cost of killing a man the court needs alive.", "revelation", [5]],
    ["fight", "tai", "An ambush", "One morning", "XIII · fighting in the courtyard", "Song and Tai fight for their lives. Tai kills a man. Only the storyteller can see what is happening far away to his sister.", "battle", [4]],
    ["cave", "mei", "False face", "The same morning", "XIII · the cave with painted horses", "Meshag warns her of pursuit. When a man who looks like him enters the cave, Li-Mei strikes. The likeness vanishes when the intruder dies.", "death", [4]],
    ["carriage", "yan", "Sima pauses", "The carriage", "XIV · the great carriage beside the road", "Riding beside Tai, Sima Zian checks his horse at the sight of a carriage. Roshan summons Tai and tells him Xin Lun sought protection and was killed.", "discovery", [5]],
    ["guard", "forts", "Ning named", "Next morning", "XV · confrontation with the steward in the courtyard", "Tai insists on giving a name to the soldier who guarded Dynlal. Wujen Ning had ridden with him from Iron Gate, quietly enough for Tai to struggle to recall him speaking.", "milestone", [5]],
    ["offer", "tai", "A bargain", "Reported later", "XV · Tai recounts his offer to An Li", "Tai has offered all 250 horses for his sister’s return. An Li has told him it cannot be done.", "milestone", [5]],
  ]);
  episode("crisis", "XVI–XXIII · Revolt", "Two armies at the pass", [
    ["thanks", "mei", "A debt to Tai", "On the steppe", "XVI · Li-Mei thanks the son of Hurok", "She thanks Meshag in her own name, her father’s and her brother’s. Protecting the sister has become a way of honouring Tai.", "milestone", [4]],
    ["screen", "state", "An argument", "At Ma-wai", "XVII · conversation overheard from concealment", "Shinzu challenges Wen Zhou about the arrest of two of An Li’s advisers. The cousins speak of the danger their rivalry with Roshan poses to Kitai. Tai listens out of sight.", "milestone", [5]],
    ["accuse", "tai", "Yan named", "At Ma-wai", "XVII · the letter and the dead student", "Before the first minister Tai recalls Yan’s death at the lake. He insists that Lun’s fears were justified and that guards saw the killing.", "milestone", [5]],
    ["empty", "forts", "Empty fort", "Before dawn", "XX · open gate and empty pasture", "Meshag notices the lack of torches and guards at a Kitan fort. The riders come under attack as they leave the valley. The wolves help them survive.", "discovery", [6]],
    ["wall", "mei", "The Wall", "At the gate", "XX · the fort, supper with the Kanlin and the climb", "Meshag brings Li-Mei to the frontier. Warriors who knew Tai take charge. Three more nights on the road bring her to the sanctuary on the mountain.", "convergence", [6]],
    ["revolt", "state", "A rival throne", "News in Xinan", "XXI · An Tsao at Ta-Ming", "An Li proclaims himself emperor in the northeast. Wen Zhou kills the rebel’s son An Tsao, who has remained in the capital.", "death", [6]],
    ["summons", "tai", "Summoned", "After the news", "XXI · order to attend the palace", "The court calls for the second son of Shen Gao. The council has to reckon with a gift still on the far side of the border.", "milestone", [6]],
    ["south", "mei", "In black", "After the sanctuary", "XXII · last talk with Meshag and departure", "Meshag tells her she will not be sent back. Dressed in black among the Kanlin, she goes south.", "milestone", [6]],
    ["parley", "mei", "Teng Pass", "Between armies", "XXIII · the meeting of the generals", "Under Kanlin protection Li-Mei sees An Li at close quarters. She considers what his death would change and leaves the pass with her escort.", "milestone", [6]],
    ["defeat", "forts", "Xu defeated", "After the order", "XXIII · the seal and the advance", "Xu Bihai has been holding the pass. His army moves out in obedience to an order and loses the battle to the east. The road to Xinan lies open.", "battle", [6]],
  ]);
  episode("flight", "XXIV–XXVII · Flight", "The court and the caravan", [
    ["escape", "state", "Court in flight", "Night", "XXIV · small procession outside Xinan", "Tai catches up with a much smaller procession than the emperor usually takes to the springs. Shinzu tells him Xu was ordered out of position.", "milestone", [7]],
    ["chronicles", "forts", "Official blame", "Centuries on", "XXIV · later accounts before Zhou steps outside", "Historians will praise the first minister and blame the officers for letting the army lose the pass. Then the story returns to soldiers who have a different account of the order.", "milestone", [7]],
    ["mutiny", "state", "The archers", "At the station", "XXIV–XXV · accusation in the yard", "Soldiers blame Wen Zhou for the order. They kill the minister and demand the death of Wen Jian.", "death", [7]],
    ["liu", "tai", "Eldest son", "Morning", "XXV · the dagger and arrows", "Liu stabs the Precious Consort and calls for the archers to shoot him. Tai kneels in the dust as the eldest surviving son of Shen Gao.", "death", [7]],
    ["heir", "state", "Shinzu rules", "Same morning", "XXV · a ring and new orders", "The new emperor orders his father taken to safety. Tai must go to the border for the horses.", "milestone", [7]],
    ["flames", "tai", "Xinan burns", "Sunset", "XXV · outside the walls", "Tai can see the flames but cannot reach Spring Rain. He turns back. Sima Zian joins him with wine in the garden.", "milestone", [7]],
    ["house", "tai", "Ye Lao stays", "In occupied Xinan", "XXVI · the steward, the water buckets and the letter", "In the burning city, Tai’s steward gives orders to fill containers with water. He sends advice to the palace but never learns if the message arrived. The household holds together.", "milestone", [8]],
    ["note", "yan", "Tai’s warning", "Previous night", "XXVI · Spring Rain in Chenyao remembers a note", "Tai’s message reached Spring Rain before the panic. She climbed out over the garden wall. Two Kanlin were waiting for her.", "discovery", [8]],
    ["silk", "yan", "West gate", "At the drums", "XXVI · the dawn escape and the silk farm", "Spring Rain leaves at dawn. She avoids the post inn for fear of recognition. Her choice of a smaller inn costs her a chance to meet Tai.", "divergence", [8]],
    ["sardia", "yan", "Her own name", "Half a year later", "XXVI · the caravan and the pastures", "Two Kanlin escort her across the desert from Chenyao. Back in Sardia she gives them her own name. Ssu Tan stays and marries her.", "revelation", [8]],
    ["dosmad", "forts", "At Dosmad", "Back at the border", "XXVII · the pens and the meeting", "Bytsan is serving under his father. When Tai arrives in person the men agree on a crossing the next morning.", "convergence", [9]],
    ["choice", "tai", "Two roads", "Before parting", "XXVII · the argument at the inn and the request", "Song wants Tai to escort the horses to Shinzu first. Tai chooses to go home and asks where his mother can write to Song’s parents.", "divergence", [9]],
  ]);
  episode("after", "Epilogue", "History and memory", [
    ["heirs", "state", "At the baths", "One day", "Epilogue · death at the springs", "An Rong has a servant kill his father, Roshan. The war outlasts its instigator.", "death", [10]],
    ["hunt", "mei", "A wolf strikes", "That same day", "Epilogue · hunting camp", "A wolf kills Tarduk in his tent. The last treaty will name Hurok’s successor only as the Wolf.", "death", [10]],
    ["home", "mei", "The reunion", "At the stream", "Epilogue · the siblings on the bench", "Tai finds his sister home before him. She tells him of Meshag. He tells her the woman he wants to marry is taking his horses north.", "convergence", [10]],
    ["receipt", "forts", "Receipt", "Winter", "Epilogue · the emperor’s letter", "Shinzu confirms the arrival of nearly 250 horses. Tai left three to Bytsan. Seven come back to the estate.", "milestone", [10]],
    ["bridge", "tai", "The bridge", "Spring full moon", "Epilogue · Song’s letter and the meeting", "Her father has consented. Song has obtained release from her sanctuary. Tai meets her on an arched bridge by the imperial road.", "convergence", [10]],
    ["lost", "yan", "Lost letter", "That spring", "Epilogue · ambush northwest of Chenyao", "A young Kanlin carries a letter from Sardia. Robbers kill him for his gear on the road from Jade Gate and throw away the letter.", "death", [10]],
    ["recovery", "state", "Xinan retaken", "Twice", "Epilogue · military reversals and restoration", "Shinzu briefly loses Xinan after taking it back. He recovers it again. The palace is rebuilt on a diminished scale and the road through the desert is still dangerous.", "milestone", [10]],
    ["charge", "forts", "The charge", "Later wars", "Epilogue · battle below the mountain", "After An Rong’s death his generals divide the northeast. One accepts an amnesty. In battle against the other, two hundred cavalrymen on Sardians cross the field and ride back.", "battle", [10]],
    ["treaty", "mei", "Lost records", "The treaties", "Epilogue · treaties with Tagur and the Bogü", "Stories credit Shinzu’s wife with an unusual knowledge of the Bogü. Documents have disappeared. The chronicler will not decide whether someone removed them or whether war alone explains the loss.", "milestone", [10]],
    ["silence", "tai", "Silence", "Years later", "Epilogue · the last springs at Kuala Nor", "Two men come to bury the dead, then one, then none. They remain unnamed. Eventually a moonlit night passes at the lake without a ghost crying.", "milestone", [10]],
  ]);
  function link(from, to, label, note, kind, curve, certainty = "canonical") {
    const ends = [from, to].map(id => events.find(e => e.id === id));
    links.push({ from, to, label, shortLabel: label, kind, books: [title], curve, certainty,
      ...evidence(ends.map(e => e.locator).join(" · "), note, sourceIds(ends)) });
  }
  link("drums", "voices", "Two dawns", "The sounds at first light in Xinan and at the lake call Tai to opposite ends of his day.", "foreshadow", 0, "inferred");
  link("new", "news", "The last supply run", "The Kitan visitors know that Tai lives. They can pass that news to the friend coming west.", "causal", -190);
  link("full", "letter", "The southern call", "Tai expects the Tagurans. Chapter II finds their officer already with him.", "convergence");
  link("meadow", "greeting", "At the door", "The travelling friend answers the question raised by the two riders on the meadow.", "convergence");
  link("fight", "cave", "One morning", "The narrator sets two killings on the same morning while questioning the pattern a historian might infer.", "convergence");
  link("defeat", "escape", "The road opens", "News of the defeat forces the imperial party to leave the capital.", "causal");
  link("mutiny", "liu", "The demand", "The crowd demands Jian’s death. Liu steps forward to use the dagger.", "causal");
  link("heirs", "hunt", "One day", "The deaths in the south and north share a date. The narrator asks what a chronicler would do with the coincidence.", "convergence");
  link("sash", "wine", "Public and private", "The emperor’s honours give no hint of what the same victory costs Gao in retirement. Tai’s memory supplies the other account.", "foreshadow", 0, "inferred");
  link("seal", "bride", "The signature", "Tai reads the name a second time and recalls the imperial bride who went west under the treaty.", "retrograde");
  link("poet", "message", "Two men", "The two men seized in the crowded room name a contact in the city. His testimony supplies the name that Xu Liang brings to Tai.", "causal");
  link("screen", "accuse", "From concealment", "Tai listens to Shinzu question the first minister before joining the exchange himself. The student’s death becomes a matter for the court.", "convergence");
  link("empty", "wall", "A second gate", "The first fort is deserted. Farther on, a reassigned officer at the Wall accepts the travellers as horse dealers.", "causal");
  link("chronicles", "mutiny", "Whose order?", "The narrator turns back from the later histories to the soldiers who identify the source of their orders in the yard.", "retrograde");
  const chronology = {
    basis: "The spring moon at Kuala Nor opens a story that ends there years later. Read across in order of disclosure. Yan’s ride west, the northern campaign and Spring Rain’s escape all reach us in retrospect.",
    uncertainty: "A slot is a scene or a recollection. Width does not measure duration. The northern campaign predates Tai’s mourning. The narrative follows Spring Rain home before it returns to the transfer of the horses.",
    travel: "Yan spends two nights near the Wai and two at Iron Gate. His third afternoon ends in disaster. Later Tai travels east, Li-Mei comes south, and Spring Rain escapes west. Two letters reach the estate in winter. A third never comes.",
    refs: [0, 1, 2, 3, 4, 8, 9, 10],
  };
  const route = (name, note, ids) => {
    const chosen = ids ? ids.split(" ").map(id => events.find(e => e.id === id)) : events;
    return { name, note, stops: chosen.map(e => e.name), refs: sourceIds(chosen) };
  };
  write("-timeline", "Two riders out of turn", chronology.basis,
    chronology.uncertainty + " Chapters after the preview follow the Russian translation. The closing burial party is unnamed.",
    { chart: "timeline", archetype: "chronicle", calendar: "I–XXVII and epilogue · reading order", cartouche: [313, 45],
      chronology, events, links, eras, tracks, scale: { unit: "scene", xLeft: 175, xRight: 1355, breakGap: 14, segments },
      axis: { ticks: ["voices", "full", "strangers", "meadow", "song", "fight", "empty", "escape", "flames", "receipt", "silence"].map(key => {
        const { t, segment, date } = events.find(e => e.id === key);
        return { t, segment, label: date, major: true };
      }) },
      annotations: [
        { at: [440, 698], width: 173, title: "Why wait for the moon?", text: "The forts avoid a meeting. The southern visitors repair the chimney. The eastern party lays the planks." },
        { at: [391, 820], width: 195, title: "A missing sister", text: "While Tai counts the moons left in mourning he can only guess where Li-Mei is." },
        { at: [840, 204], width: 175, title: "The dawn drums", text: "As a student Tai went home at the drums. Spring Rain will need them to get out of Xinan." },
      ] },
    [
      route("The cabin and the road", chronology.basis),
      route("Yan’s journey", "II–III · Put the recalled stages in travel order before returning to the pit.", "estate gate news advice meadow greeting swords grave"),
      route("The princess’s horses", "I–Epilogue · From the first seal to the cavalry at the Wall.", "full seal letter letters offer summons heir dosmad choice receipt charge"),
      route("A debt on the steppe", "V–Epilogue · Tai’s memory finds a sequel when the wolves appear.", "north brides wolves cave thanks wall south parley home"),
      route("The two dynasties", "XXI–Epilogue · The pass falls, the court flees and each throne changes hands.", "revolt defeat escape mutiny liu heir heirs charge"),
      route("The letters", "XXV–Epilogue · A delivered warning and the reply that never reaches Tai.", "flames note silk sardia lost"),
      route("The name Yan gives", "II–XVII · The name Yan gives Tai resurfaces through the two men questioned in Chenyao, then in Roshan’s news and Tai’s accusation.", "swords poet message carriage screen accuse"),
      route("Who records a defeat?", "XXIII–Epilogue · Follow the accounts that survive, the official allocation of blame and the missing evidence after the wars.", "defeat chronicles mutiny house lost recovery treaty"),
      route("The lake at night", "I–Epilogue · From the first voices to the last unrecorded night.", "voices isle ice boat arrows grave silence"),
    ], {}, sources);
}
timeline();

function family() {
  const sources = [novel, penguin, steppe, pass, coup, transfer, after, court, silk, witness];
  const houses = [
    ["shen", "Shen", "#694056"], ["kitai", "Kitai", jade], ["tagur", "Tagur", red],
    ["wen", "Wen", "#924c39"], ["wei", "Wei", "#445876"], ["bogu", "Bogü", "#576b3f"],
    ["an", "An", "#86415f"], ["xu", "Xu", "#296773"],
    ["sardia", "Sardia", "#75592d"],
  ].map(([id, name, color]) => ({ id, name, color }));
  const nodes = [], edges = [], unions = [];
  const person = (id, x, y, w, name, epithet, house, locator, note, refs = [0], more) =>
    nodes.push({ id, at: [x, y], w, h: 61, major: true, size: 16, name, epithet, house, ...evidence(locator, note, refs), ...more });
  const find = id => nodes.find(n => n.id === id);
  const union = (a, b, note, kind = "marriage") =>
    unions.push({ partners: [a, b], kind, note, weight: 3, color: kind === "marriage" ? red : "#765784" });
  const descent = (from, children, source) => {
    for (const to of children) edges.push({ from, to, kind: "parent",
      note: source + " · " + find(from).name + " is the father of " + find(to).name + "." });
  };
  const confidence = "I · Shen Gao’s retirement by the Wai", dance = "IX · Li-Mei remembers the dance and the two visits in the orchard";
  const north = "Principal Characters · North", army = "Principal Characters · The Army";
  const station = "XXV · Wen Jian steps into the yard", winter = "Epilogue · two replies in winter";
  const sons = 282, elders = 134, chiefs = 542, heirs = 681;
  person("gao", 310, elders, 147, "Shen Gao", "General of Kitai", "shen", shen + " · " + confidence,
    "The emperor gives Gao a sash and jade for the battle at the lake. In retirement he shares the sorrow behind those honours only with his younger sons. The eldest inherits standing in the family without hearing this confession.");
  person("liu", 100, sons, 126, "Shen Liu", "Eldest son", "shen", shen + " · " + confidence + " · IX · northern party · " + station,
    "Liu advises Wen Zhou. He can offer his sister for a marriage alliance as head of the family. At the post station he kills Wen Jian with a dagger, then calls on the archers to shoot him. Tai is now the eldest surviving son.", [0, 2, 4]);
  person("tai", 525, sons, 130, "Shen Tai", "Second son", "shen", shen + " · " + confidence + " · I · seal · XXV · new orders",
    "His father’s voice takes Tai west to bury both armies. Cheng-wan names him individually in her grant. After his brother dies and the throne changes hands, the new emperor orders him back to the frontier to secure the horses.", [0, 1, 4], { solid: true });
  person("chao", 381, sons, 125, "Shen Chao", "Third son", "shen", shen + " · " + confidence + " · II · orchard · " + dance,
    "A toddler when Li-Mei dances, Chao is old enough to hear his father’s doubts before Gao dies. He is the only sibling still at the estate when Chou Yan calls. His directions send Yan west.", [0, 2]);
  person("mei", 240, sons, 134, "Shen Li-Mei", "Daughter", "shen", shen + " · I · after the frost poem · " + dance,
    "Tai loses track of his sister after her ninety days of mourning. The list gives no birth order. She remembers herself at six, Liu at nineteen, Tai at seventeen and Chao a toddler.", [0, 2]);
  person("second", 115, elders, 153, "Second Mother", "Concubine", "shen", "I · the orchard · " + dance,
    "The children use this title for Gao’s concubine. Li-Mei recalls that she had no children herself. She and Tai’s mother hired the dance teacher together.", [0, 2]);
  person("mother", 487, elders, 143, "Tai’s mother", "At the estate", "shen", "I · incense and the orchard · " + winter,
    "She and Second Mother give thanks for Gao’s honours together. Long after the campaign, the reply to the marriage offer for Tai comes to her at home.", [0, 6]);
  person("father", 662, elders, 136, "Song’s father", "Letter of consent", "wei", winter + " · Epilogue · three men on the mountain",
    "He sends his consent to the Shen household. Much later a man watching the Sardian charge from the mountain remembers Tai as the man who married his daughter.", [6]);
  person("song", 694, sons, 134, "Wei Song", "Kanlin warrior", "wei", "Principal Characters · Kanlin Warriors · XXVII · proposal · Epilogue · arrival at the estate",
    "Song argues that Tai should escort the horses to the emperor himself. He asks for her parents’ names and address. She later obtains leave from her sanctuary and rides to meet him.", [0, 5, 6]);
  person("empress", 805, elders, 104, "Empress", "In exile", "kitai", "I · Tai thinks of his sister · IX · the caravan · Epilogue · tomb near the springs",
    "Tai wonders whether Li-Mei is still attending the empress. Li-Mei’s account confirms her mistress’s exile. The epilogue places the empress and Wen Jian in the same tomb before Taizu joins them.", [0, 2, 6]);
  person("taizu", 955, elders, 125, "Taizu", "Emperor", "kitai", courts + " · IX · two brides · " + station,
    "Taizu sends one daughter west after the battle at Kuala Nor. A second mission later takes another north. At the post station it is his third son who emerges with the throne.", [0, 1, 2, 4]);
  person("shinzu", 839, sons, 120, "Shinzu", "Third son", "kitai", courts + " · XXV · first commands · Epilogue · recovery of Xinan",
    "Already the designated heir, Shinzu takes power during the flight. His father goes into retirement. After losing the capital again, Shinzu recaptures it for good.", [0, 4, 6]);
  person("xue", 968, sons, 113, "Xue", "31st daughter", "kitai", courts + " · IX · two litters beyond the border",
    "The list supplies her name. Xue travels as the intended bride of Hurok. Beside her goes a second princess whose title comes from an act of state.", [0, 2]);
  person("cheng", 1117, sons, 151, "Cheng-wan", "White Jade Princess", "kitai", courts + " · " + seal + " · " + letter,
    "Taizu’s seventeenth daughter was fourteen when the treaty sent her to Sangrama. Twenty years later her name stands at the foot of the order giving Tai the horses. Her husband has approved it.", [0, 1], { solid: true, aliases: ["White Jade Princess"] });
  person("lion", 1293, sons, 155, "Sangrama the Lion", "Ruler of Tagur", "tagur", courts + " · I · Bytsan claims credit for the king · " + letter,
    "Tai marvels that the king at Rygyal knows his name. Bytsan insists the generosity is the king’s, even as Tai reads the signature of one of Sangrama’s wives.", [0, 1]);
  person("jian", 1117, elders, 150, "Wen Jian", "Precious Consort", "wen", courts + " · XV · the palace dance · " + station,
    "The emperor’s favourite, once married to his eighteenth son, is the first minister’s cousin. She steps past Zhou’s body to face the soldiers. The man who ends her life is the adviser who served her cousin.", [0, 7, 4], { aliases: ["Beloved Companion"] });
  person("zhou", 1293, elders, 148, "Wen Zhou", "First minister", "wen", courts + " · XXI · An Tsao · XXIV–XXV · archers at the post station",
    "He hears Tai’s accusation concerning the death of Xin Lun. He personally kills An Li’s younger son when rebellion breaks out. After the defeat at the pass, soldiers hold him responsible for sending Xu’s army out to fight. He falls to their arrows.", [0, 7, 3, 4]);
  person("dulan", 98, chiefs, 116, "Dulan", "Kaghan", "bogu", north,
    "The cast list describes the next holder of his office through Dulan’s sister. It supplies no father-to-son link between these rulers.");
  person("sister", 255, chiefs, 155, "Dulan’s sister", "Wife of Hurok", "bogu", north,
    "Her marriage makes the two kaghans brothers-in-law. The list names Hurok as father of two sons without specifying their mother.");
  person("hurok", 425, chiefs, 128, "Hurok", "Next kaghan", "bogu", north + " · IX · beyond the Wall",
    "When Xue and Li-Mei come north he is already kaghan. The two marriage agreements distinguish his own intended bride from the one destined for his heir.", [0, 2]);
  person("meshag", 270, heirs, 137, "Meshag", "Older son", "bogu", north + " · XIII · the cave · XX · the escort",
    "Meshag shelters the woman intended for his brother. She recognises him from Tai’s stories. He stays with her after the Kanlin take charge of her party south of the Wall.", [0, 2, 3]);
  person("tarduk", 425, heirs, 128, "Tarduk", "Heir", "bogu", north + " · XIII · Meshag’s warning · Epilogue · dawn in the hunting camp",
    "Hurok’s second son is the heir. His older brother warns Li-Mei to expect pursuit. A wolf kills Tarduk in his tent on the day Roshan dies.", [0, 2, 6]);
  person("wolf", 100, heirs, 128, "The Wolf", "Later kaghan", "bogu", "Epilogue · last treaties and missing records",
    "The chronicle gives Hurok’s successor this name. It leaves the name unexplained. Identifying the ruler with Meshag would be an inference.", [6]);
  person("an", 674, chiefs, 141, "An Li", "Roshan", "an", army + " · XXI · declaration · Epilogue · hot springs",
    "Governor of the Seventh, Eighth and Ninth Districts, he proclaims a rival dynasty. One son pays in Xinan for that decision. Another orders the killing of his father at the baths.", [0, 3, 6], { aliases: ["Roshan"] });
  person("rong", 592, heirs, 134, "An Rong", "Eldest son", "an", army + " · Epilogue · servant at the baths and two generals",
    "Rong arms the servant who kills Roshan. He continues the claim of the Tenth Dynasty until two of his own generals kill him and divide the northeast.", [0, 6]);
  person("tsao", 751, heirs, 135, "An Tsao", "Younger son", "an", army + " · XXI · news reaches Ta-Ming",
    "A palace guard in name, he spends his time hunting and playing polo. Wen Zhou kills him in the capital after his father rebels.", [0, 3]);
  person("bihai", 957, chiefs, 165, "Xu Bihai", "Governor", "xu", army + " · XXIII · meeting at the pass · Epilogue · defence",
    "His Second and Third Districts give him the force that holds the pass. Ordered out of his position, he loses the battle. In the later wars he holds that ground again.", [0, 3, 6]);
  person("liang", 957, heirs, 165, "Xu Liang", "Older daughter", "xu", army + " · XI · the message in Tai’s room",
    "Liang says her father sent her. After Song interrupts the visit, Liang explains that two men named a contact in the city. The governor’s men learned Xin Lun’s name from this third man.", [0, 9]);
  person("nespo", 1225, chiefs, 200, "Nespo sri Mgar", "Dosmad commander", "tagur", courts + " · XXVII · the pens outside Dosmad",
    "The senior officer objects to giving cavalry horses to a possible future enemy. His own son has proposed the arrangement that leaves the horses at his fort.", [0, 5]);
  person("bytsan", 1225, heirs, 200, "Bytsan sri Nespo", "Custodian of the herd", "tagur", courts + " · " + letter + " · XXVII · new command",
    "At the lake Bytsan imagines his father’s rebuke for bowing to Tai. His next posting makes that disapproval very real. The new commander at Dosmad puts his son in charge of the animals.", [0, 5]);

  const danceHall = "XV · the palanquin and the story of the palace dance";
  person("prince", 1027, 55, 158, "Eighteenth son", "Jian’s first husband", "kitai", danceHall,
    "Wen Jian came to Xinan to marry him at sixteen. After the emperor saw her dance, the prince agreed to take a different wife. An enlarged residence was part of the settlement.", [7]);
  person("rain", 545, 790, 164, "Spring Rain", "Lin Chang", "sardia", "Principal Characters · In Xinan · XXVI · the caravan and the return",
    "The cast list preserves two names from her life in Kitai. Crossing the frontier she gives her companions the name she bore before either. She recognises her homeland by its horses and finds her parents alive.", [0, 8], { aliases: ["Lin Chang"] });
  person("ssu", 842, 790, 164, "Ssu Tan", "Kanlin escort", "sardia", "Principal Characters · Kanlin Warriors · XXVI · the second storm and Sardia",
    "Two warriors cross the desert with her. Ssu Tan loses the sight of an eye to a sandstorm, survives the journey and stays in Sardia. His place in the Sardian household comes through marriage to Spring Rain.", [0, 8]);
  person("child", 695, 878, 193, "Their daughter", "The pipa player", "sardia", "XXVI · last paragraph before the change to Dosmad",
    "The narration moves years ahead to a child of Spring Rain and Ssu Tan. While still under twelve she masters all twenty-eight tunings of the pipa. Her musical gift is how the reader meets the next generation.", [8]);
  descent("gao", ["liu", "tai", "chao", "mei"], shen);
  descent("taizu", ["cheng", "shinzu", "xue"], courts);
  descent("hurok", ["meshag", "tarduk"], north);
  descent("an", ["rong", "tsao"], army);
  descent("bihai", ["liang"], army);
  descent("nespo", ["bytsan"], courts);
  descent("father", ["song"], winter);
  union("cheng", "lion", courts + " · Cheng-wan is one of Sangrama’s wives.");
  union("prince", "jian", danceHall + " · Marriage before Jian became the Precious Consort.");
  union("rain", "ssu", "XXVI · Of the two escorts, Ssu Tan settles in Sardia and marries Spring Rain.");
  unions.at(-1).children = ["child"];
  union("second", "gao", dance + " · Gao’s only concubine.", "liaison");
  union("gao", "mother", "I · the two women at the estate · IX · the dance teacher.");
  union("tai", "song", "Epilogue · letters, betrothal and the conversation during the cavalry charge.");
  union("empress", "taizu", "IX · the exiled empress · Epilogue · the imperial tomb.");
  union("taizu", "jian", "Principal Characters · Imperial Family · Wen Jian is the Precious Consort.", "liaison");
  union("sister", "hurok", north + " · Hurok marries Dulan’s sister.");
  edges.push(
    { from: "taizu", to: "prince", kind: "parent", note: danceHall + " · The emperor is the father of Jian’s first husband." },
    { from: "meshag", to: "wolf", kind: "identity", dotted: true, certainty: "inferred", note: "Epilogue · Tarduk’s death, the message and the treaty suggest a possible identity. The final reference is by title only." },
    { from: "jian", to: "zhou", kind: "kin", note: courts + " · The two Wens are cousins." },
    { from: "dulan", to: "sister", kind: "kin", note: north + " · Siblings." },
    { from: "cheng", to: "tai", kind: "bond", via: [[1117, 372], [525, 372]],
      label: "The grant", pinLabel: true, note: seal + " · " + grant });
  const words = (x, y, text, size = 22) => ({ text, at: [x, y], size, italic: true });
  const outline = points => "M" + points.map(p => p.join(" ")).join(" L") + " Z";
  const vignettes = [
    { name: "In confidence", ...evidence(confidence, "Gao tells his two younger sons about his misgivings."), marks: [
      words(270, 54, "Which sons hear Gao’s doubts?", 26), words(267, 381, "Only Tai and Chao hear his doubts."),
    ] },
    { name: "Two courts", ...evidence(courts, "The list identifies the princess by both marriage and descent."), marks: [
      words(1236, 64, "Who gives the horses?", 22), words(1130, 416, "Taizu’s daughter, Sangrama’s wife."),
    ] },
    { name: "At the graves", ...evidence("II · the switchback", "Bytsan sees the three rows where Tai buries the dead of both armies."), marks: [
      { path: times(3, j => times(6, i => outline(arc(112 + 46 * i, 786 + j * 22, 21, 12, 180, 360)))).flat().join(" "), fill: "trim" },
      words(228, 871, "Tai buries the dead of both sides."),
    ] },
    { name: "A grant across the border", ...evidence(seal, grant, [1]), marks: [
      words(741, 416, "250 Sardian horses", 29), words(267, 414, "A letter reaches the general’s son.", 20),
      ...horse(1165, 861, { gait: "stand", flip: true, scale: 5.1 }).structures.map(s => ({
        path: outline(s.points.map(pt => pt.map(v => +v.toFixed(1)))), fill: "pen",
      })),
    ] },
  ];
  const thread = (name, tint, ids, note) => {
    const chain = ids.split(" ").map(find);
    return { name, tint, stops: chain.map(n => n.name), refs: sourceIds(chain), note };
  };
  const routes = [
    thread("The eldest surviving son", "#694056", "gao liu zhou jian tai mother",
      "I and XXIV–XXV · Gao’s eldest son advises Zhou and dies after killing Zhou’s cousin. Tai becomes the eldest surviving son. At home his mother will receive the answer to the match he proposes."),
    thread("Two imperial brides", jade, "taizu cheng lion xue hurok",
      "I and IX · Compare two treaties. The seventeenth daughter marries in the west. A later caravan takes the thirty-first daughter north to Hurok."),
    thread("A marriage prevented", "#576b3f", "dulan sister hurok tarduk mei meshag",
      "North, IX, XIII and XX · Dulan’s brother-in-law becomes kaghan. His second son is heir and should receive Li-Mei. The elder son intervenes and brings her back across the Wall."),
    thread("The rival thrones", red, "tsao zhou an rong shinzu",
      "XXI–XXV and Epilogue · Zhou kills Roshan’s younger son. The elder arranges his father’s murder and takes his claim. The other line survives under Shinzu, the third son."),
    thread("A prince’s marriage", "#924c39", "prince jian taizu empress mei",
      "XV · Wen Jian arrives as a bride for a prince. The emperor sees her dance. When the empress withdraws to a convent, Li-Mei goes with her. What looks like a story about the Wens displaces a Shen as well."),
    thread("The inheritance in Sardia", "#75592d", "tai rain ssu child",
      "XXVI · Tai’s warning lets Spring Rain escape. Her escort Ssu Tan stays and marries her. The musician’s daughter learns the instrument that sustained her mother in Kitai."),
    thread("A name before the minister", "#296773", "bihai liang song tai zhou",
      "XI and XVII · The governor sends his daughter to Tai. When Song interrupts, Liang explains how her father learned Xin Lun’s name. Tai later confronts the first minister with the student’s death."),
    thread("Three successions", "#86415f", "hurok tarduk an rong shinzu",
      "Epilogue · While a wolf kills Hurok’s heir on a hunt, Roshan’s eldest brings about his own father’s death. Neither northern succession matches Shinzu’s accession by abdication at the post station."),
    thread("Whose horses?", "#445876", "cheng bytsan nespo tai song shinzu",
      "I, II, XXVII and Epilogue · The grant passes through Bytsan. His father commands the fort that holds the herd. Tai meets Bytsan at the frontier. Song takes the horses north and the new emperor acknowledges receipt."),
  ];
  const history = "Epilogue · the histories of the last treaties";
  vignettes.push({ name: "The unnamed wife", ...evidence(history,
    "The chronicle mentions a princess who became Shinzu’s second wife and knew a great deal about the Bogü. Lost records leave the identification with Li-Mei uncertain. Her marriage to Shinzu therefore remains a reading of the clues.", [6]), marks: [
    words(1104, 902, "The last treaty leaves a wife unnamed.", 19),
  ] });
  write("-kin", "The general and the princess",
    "When Shen Liu falls, Tai becomes the eldest surviving son. On the same morning a third son becomes emperor. Compare the two inheritances with the fates of brothers north of the Wall and in the east.",
    "The Shen sons’ titles give their order. IX places Li-Mei between Tai and Chao. The line crossing courts marks a gift. Sardia groups the household formed there by Spring Rain and Ssu Tan. Intended marriages remain in the notes. The last chronicle withholds the names behind two titles. Later episodes follow the Russian translation.",
    { chart: "genealogy", cartouche: [700, 45], houses, nodes, edges, unions, vignettes,
      bands: [
        { id: "shen", label: "The Shen family", kind: "house", left: 30, right: 600, top: 178, bottom: 328 },
        { id: "court", label: "Kitai and Tagur", kind: "house", left: 766, right: 1370, top: 178, bottom: 328 },
        ...[["bogu", "Bogü succession", 30, 503], ["an", "The rival dynasty", 513, 829],
          ["xu", "Chenyao", 839, 1076], ["tagur", "Dosmad", 1086, 1370]].map(([id, label, left, right]) =>
          ({ id, label, kind: "house", left, right, top: 448, bottom: 730 })),
      ] }, routes, {}, sources);
}
family();

// Ten rows of twenty-five are a count, not an arrangement in the field.
// A single path gives all 250 signs one selectable explanation.
function ledger() {
  const spec = [];
  const put = mark => spec.push({ ...mark, books: [title] });
  const words = (x, y, text, size = 26, style = "caption", tint = "ink") =>
    put({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight = 2, tint = "gold", line = "solid") => put({ mark: "rule", points, weight, tint, line });
  const caption = (id, x, y, w, title, tint, size, info) => put({
    mark: "card", box: [x - w / 2, y - 29, w, 58], id, title, shape: "plain", tint, size, ...info,
  });
  words(880, 78, "What reaches Kuala Nor?", 48, "title");
  words(880, 121, "A captain brings the princess’s order to a man with one horse.", 27);
  rule([[390, 153], [1350, 153]], 2, "gold", "double");
  rule([[790, 174], [790, 717]], 2);
  caption("decree", 411, 224, 560, "250 Sardian horses", "red", 47, evidence(courts + " · " + seal + " · " + letter,
    "Cheng-wan, daughter of Taizu and wife of Sangrama, makes the gift. The king of Tagur approves it. Bytsan wonders what it will mean for a man to travel with so many horses.", [0, 2]));
  words(411, 271, "Each arch represents one promised horse.", 24);
  // Group the tally in squares of 25. The headings give cumulative totals
  // across a pair of squares so the reader can check the count in either direction.
  for (let col = 0; col < 5; col++) {
    const x = 71 + 139 * col;
    for (const y of [294, 427]) put({ mark: "band", box: [x, y, 124, 121], tint: "red", weight: 1 });
    rule([[x, 559], [x, 567], [x + 124, 567], [x + 124, 559]], 1.7, "red");
    words(x + 62, 605, String(50 + 50 * col), 28, "label", "red");
  }
  const tally = times(10, row => times(25, col => {
    const x = 87 + 23 * col + 24 * Math.floor(col / 5), y = 309 + row * 23 + (row >= 5 ? 18 : 0);
    return "M" + (x - 6) + " " + (y + 7) + " V" + y + " C" + (x - 6) + " " + (y - 11) + " " + (x + 6) + " " + (y - 11) + " " + (x + 6) + " " + y + " V" + (y + 7);
  })).flat().join(" ");
  put({ mark: "shape", path: tally, weight: 3.4, tint: "red", id: "count", name: "The promised horses",
    ...evidence(seal, "Tai reads the number again. A single Sardian would be a great reward. Four or five might earn deadly envy. Each square here counts 25. The figures give the running total across both rows of squares.", [2]) });
  words(411, 643, "Two squares add 50 to the running total.", 23);
  caption("terms", 411, 691, 679, "Tai must claim them in person", "red", 33, evidence(terms, condition, [1]));

  words(1070, 196, "In Tai’s hands", 20, "heading", "teal");
  const roll = "M-94 -52 H87 Q109 -52 109 -31 V35 H89 V55 H-90 Q-107 55 -107 38 V-35 Q-107 -52 -94 -52 Z " +
    "M-87 -52 V29 H89 V-31 Q89 -52 103 -48 M-87 29 Q-106 29 -106 41 M88 35 H109";
  put({ mark: "shape", at: [936, 293], path: roll, tint: "teal", fill: "paper", weight: 3.2, id: "letter",
    name: "The scroll", ...evidence(seal + " · " + letter, grant + " A Taguran scribe writes in Kitan on pale yellow paper. The grant names Tai personally. He may dispose of the horses.", [2, 0]) });
  for (const [i, end] of [1000, 978, 983, 925].entries()) rule([[869, 262 + 13 * i], [end, 262 + 13 * i]], 3, "teal");
  put({ mark: "dot", at: [986, 304], r: 12, tint: "red", id: "seal", name: "Royal wax",
    ...evidence(seal, "The seal bears a red lion’s head. Tai breaks it and reads. Bytsan credits the king with the gift, although the princess’s name is on the document.", [2]) });
  caption("bytsan", 1200, 248, 290, "Bytsan delivers it", "teal", 30, evidence(seal + " · " + letter,
    "The princess’s name is on the order. The officer who brings it to Tai expects a posting to Dosmad to put his proposal into effect.", [2, 0]));
  words(1200, 297, "Written in Kitan", 24);
  words(1200, 336, "Sealed in red", 24, "caption", "red");
  rule([[827, 379], [1330, 379]]);
  words(1070, 422, "The mounts at the lake", 20, "heading");
  const mount = (x, y, scale, tint, id, name, details) => {
    const animal = horse(x, y, { scale, gait: "stand", flip: id === "horse" });
    const path = animal.structures.map(s => "M" + s.points.map(p => p.map(v => +v.toFixed(1)).join(" ")).join(" L") + " Z").join(" ");
    put({ mark: "shape", path, fill: tint, tint, weight: 2, id, name, ...details });
  };
  mount(936, 594, 5.4, "red", "bay", "The captain’s Sardian", evidence("I · glint on the southern slope",
    "Bytsan rides a bay, the sole Sardian in his company. His mount gives Tai a living example of the breed Kitai longs for. The caravan route across the desert is too hard on these horses.", [2]));
  rule([[1070, 464], [1070, 676]], 1.6);
  rule([[1088, 497], [1113, 497], [1113, 594], [1315, 594], [1315, 497], [1340, 497], [1214, 461], [1088, 497]], 4, "ink");
  mount(1214, 592, 3.9, "ink", "horse", "Tai’s horse", evidence(calls,
    "The men from Iron Gate make a small shelter for the horse Tai already owns. No herd arrives with the scroll."));
  words(936, 643, "Bytsan’s bay", 29, "label", "red");
  words(936, 684, "One Sardian", 23);
  words(1214, 643, "Tai’s own horse", 29, "label");
  words(1214, 684, "A shed from Iron Gate", 23);
  rule([[50, 737], [1350, 737]], 2, "gold", "double");
  words(700, 779, "Who handles the herd after the letter?", 26, "heading", "teal");
  const stages = [
    ["pens", "Dosmad", "Bytsan keeps watch", "XXVII · pens outside the walls", "Bytsan’s father assigns him the feeding, exercise and care of the horses held outside Dosmad.", 3],
    ["claim", "Frontier", "Tai meets Bytsan", "XXVII · border meeting", "Tai comes to the border in person. The two men agree that the horses will cross into Kitai the next morning.", 3],
    ["escort", "Northbound", "Song leads the escort", "XXVII · at the inn · Epilogue · reunion by the stream", "Song wants Tai to lead the horses to the emperor himself. At the estate Tai tells Li-Mei that Song is taking them north.", 4],
    ["receipt", "Winter reply", "Shinzu confirms arrival", "Epilogue · imperial letter to the estate", "The emperor acknowledges nearly 250 horses. Tai has left three for Bytsan. The grant at the lake gives the original number.", 4],
  ];
  for (const [i, [id, label, text, locator, note, ref]] of stages.entries()) {
    const x = 206 + 330 * i;
    put({ mark: "card", box: [x - 136, 805, 272, 100], title: label, text, shape: "round", size: 31, tint: "teal",
      id, ...evidence(locator, note, i === 2 ? [3, 4] : [ref]) });
    if (i) put({ mark: "link", from: stages[i - 1][0], to: id, arrow: "end", weight: 3, tint: "teal" });
  }
  write("-letter", "The gift on paper", "Count the horses promised to Tai. Compare the captain’s mount with the horse in Tai’s shed, then follow the gift to the new emperor.",
    "The tally and scroll are symbols. " + condition + " The lower row follows XXVII and the epilogue in Russian translation.",
    { chart: "diagram", archetype: "board", cartouche: [208, 109], subtitle: "A letter and a horse", spec }, [], {},
    [novel, publisher, penguin, transfer, after]);
}
ledger();
