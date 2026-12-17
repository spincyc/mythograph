// node tools/generators/pillow-book.js [data/pillow-book[-cuckoos]]
// Locators count every line, including blanks, from the Gutenberg header.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { person, horse } = require("../kit/figures");
const { panel } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit } = require("../build");
const companion = "pillow-book";
const title = "The Pillow Book";
const common = { companion, title, author: "Sei Shōnagon", category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const sources = require("../../data/plates/sacred.json")[companion].sources.map(([, url]) => url);
const taikan = "https://dl.ndl.go.jp/pid/991361";
const section = n => "https://kotenlibrary.jp/en/makura/" + String(n).padStart(3, "0") + "/";
const ink = "#273746", jade = "#276160", rust = "#ae4637", gold = "#c38a36", rice = "#fff2c8";
const fill = (points, tint, kind = "interior", hatch) => K.shape(points, kind, tint, hatch);
const bar = (x, y, w, h, tint, kind = "interior", hatch) => fill(K.box(x, y, w, h), tint, kind, hatch);
const disk = (x, y, r, tint) => fill(K.ring(x, y, r, r, 20), tint);
const line = (x, y, end, depth = y, weight = 1) => K.line([[x, y], [end, depth]], weight);

// Curved eaves above the four posts of the east gate, the small north
// opening, the guardhouse and the passage outside the bedroom.
function eaves(x, y, half, rise) {
  const lip = K.smooth([[-half, -12], [-half * .8, -3], [0, 0], [half * .8, -3], [half, -12]], 25);
  const ridge = half * .57;
  return K.place(K.group(
    bar(-half * .84, 0, half * 1.68, 10, rust),
    fill([[-ridge, -rise], ...lip, [ridge, -rise]], jade, "roof"),
    fill(K.ribbon(lip, 4), gold, "metal"),
    bar(-ridge - 7, -rise - 4, ridge * 2 + 14, 6, ink, "roof"),
    K.times(15, i => {
      const f = (i - 7) / 7;
      return line((ridge - 6) * f, -rise + 2, half * .91 * f, -4 - 6 * f * f, .9);
    }),
  ), x, y);
}
function gateway(x, y, gap, h, imperial = false) {
  return K.group(
    [-1, 1].map(sign => (imperial ? [gap + 28, gap] : [gap]).map(dx => {
      const post = x + sign * dx;
      return [bar(post - 8, y - h, 16, h, rust), bar(post - 13, y - 9, 26, 9, ink, "foundation"),
        bar(post - 12, y - h + 13, 24, 7, gold), bar(post - 16, y - h + 7, 32, 6, ink)];
    })),
    eaves(x, y - h, gap + (imperial ? 94 : 52), imperial ? 51 : 37),
  );
}

function litter(x, y) {
  return K.group(
    [-93, 93].map(dx => person(x + dx, y, { pose: "carry", scale: 4.7, dress: "robe", hat: "cap", tint: jade })),
    bar(x - 131, y - 47, 262, 7, ink),
    bar(x - 64, y - 52, 128, 6, gold), bar(x - 57, y - 113, 114, 61, rust),
    bar(x - 48, y - 110, 96, 52, rice, "interior", "horizontal"),
    [-36, 0, 36].map(dx => bar(x + dx - 3, y - 110, 6, 52, jade)),
    fill([[x - 76, y - 110], [x - 62, y - 116], [x - 27, y - 127], [x, y - 132],
      [x + 27, y - 127], [x + 62, y - 116], [x + 76, y - 110]], rust, "roof"),
    disk(x, y - 133, 5, gold), disk(x, y - 84, 13, rust), disk(x, y - 84, 7, gold),
  );
}

function carriage(x, y) {
  const hub = y - 44;
  return K.group(
    bar(x - 97, y - 147, 194, 89, jade), bar(x - 77, y - 139, 154, 67, rice, "interior", "horizontal"),
    [-70, -32, 32, 70].map(dx => bar(x + dx - 3, y - 145, 6, 79, rust)),
    bar(x - 109, y - 66, 240, 9, ink),
    fill([...K.arc(x, y - 146, 119, 37, 180, 360, 20), [x + 116, y - 140], [x - 116, y - 140]], gold, "roof"),
    K.times(9, i => {
      const dx = (i - 4) * 24;
      return line(x + dx, y - 145, x + dx * .9, y - 144 - 36 * Math.sqrt(1 - (dx / 118) ** 2));
    }),
    disk(x, hub, 44, ink), disk(x, hub, 38, rice),
    K.times(8, i => fill(K.turned(K.box(x - 2, hub - 38, 4, 76), i * 22.5, x, hub), jade)),
    disk(x, hub, 11, rust), disk(x, hub, 6, gold),
  );
}

// The same women seen walking and sitting up in bed. The long hair and
// trailing sleeves distinguish them from the men even in monochrome.
function lady(x, y, tint, seated = false) {
  const head = seated ? -53 : -70;
  return K.place(K.group(
    fill([[-7, head + 5], [8, head + 8], [13, head + 23], [25, -4], [34, 0], [-44, 0], [-22, -9]], tint),
    fill([[-6, head + 10], [6, head + 8], [24, head + 23], [18, -8], [-11, -21]], rice),
    fill([[-7, head + 10], [4, head + 13], [19, head + 24], [13, -12], [-17, -20]], tint),
    disk(1, head, 8.6, rice),
    fill(K.smooth([[8, head - 6], [1, head - 10], [-9, head - 7], [-15, head + 10],
      [-22, -20], [-36, -7], [-18, -10], [-7, -31], [-4, head], [2, head - 5]], 7, true), ink, "roof"),
    line(4, head - 1, 7, head - 1, 1.4), line(-30, -3, 24, -3),
  ), x, y);
}
function lamp(x, y) {
  return K.group(bar(x - 3, y - 56, 6, 56, ink), bar(x - 20, y - 5, 40, 5, jade),
    fill([[x - 26, y - 64], [x + 26, y - 64], [x + 14, y - 54], [x - 14, y - 54]], gold),
    fill(K.smooth([[x, y - 64], [x - 10, y - 73], [x + 1, y - 99], [x + 9, y - 76]], 6, true), rust, "glass"),
    fill([[x - 4, y - 66], [x + 1, y - 84], [x + 4, y - 66]], rice, "glass"));
}
function stages(a) {
  const [gate, day] = a.east, [, walk] = a.north, [, night] = a.door;
  const [guard] = a.guard, [hall] = a.house, [coach] = a.coach, [bed] = a.room;
  const look = pts => fill(K.arrow(pts, { tail: 5, neck: 10, head: 25, length: 26 }), rust, "roof");
  // Twin tracks run out below the high canopy. The matting continues
  // through the gate and carries impressions of feet, never wheels.
  const mat = K.smooth([[coach + 113, walk + 14], [gate - 90, walk + 10], [gate + 95, walk + 26],
    [guard - 150, walk + 14], [guard + 115, walk + 16]], 20);
  return K.group(
    line(408, day, 1346, day, 2), line(408, day + 5, 1346, day + 5),
    gateway(gate, day, 143, 155, true), litter(gate, day),
    // The platform and screens mark the house reached by the litter.
    bar(hall - 160, day - 13, 320, 13, jade, "foundation"),
    K.times(5, i => [bar(hall - 143 + 58 * i, day - 108, 54, 95, rice, "interior", "horizontal"),
      bar(hall - 146 + 58 * i, day - 108, 6, 95, rust)]),
    bar(hall + 144, day - 108, 6, 95, rust), eaves(hall, day - 116, 195, 39),
    [0, 10, 20].map((d, i) => bar(hall - 190 + i * 11, day - 6 - d, 59 - 11 * i, 7, gold)),
    fill(K.arrow([[gate + 208, day - 26], [gate + 247, day - 26], [hall - 199, day - 26]],
      { tail: 3, neck: 5, head: 13, length: 12 }), jade),

    [6, 19].map(d => line(64, walk + d, coach + 112, walk + d, 3)),
    fill(K.ribbon(mat, 29, 32), "#d7b775", "interior", "diagonal"),
    K.times(16, i => {
      const x = coach + 135 + i * 35, y = walk + 12 + 11 * Math.exp(-(((x - gate - 80) / 110) ** 2)) + (i % 2 ? 5 : -4);
      return [fill(K.ring(x, y, 7, 4, 8), ink), fill(K.ring(x + 8, y, 3, 5, 8), ink)];
    }),
    K.place(carriage(0, 0), coach, walk, { scale: .925 }), gateway(gate, walk, 68, 108),
    lady(gate - 13, walk + 1, gold), lady(gate + 139, walk + 6, jade), lady(gate + 218, walk + 2, rust),
    bar(guard - 128, walk - 116, 256, 116, "#edcf97", "cutaway"),
    [-1, 1].map(s => bar(guard + s * 130 - 6, walk - 116, 12, 116, rust)),
    eaves(guard, walk - 124, 173, 34),
    K.times(5, i => person(guard - 97 + 48 * i, walk - 17, { flip: true, pose: i % 2 ? "bow" : "stand",
      scale: 4.7, dress: "robe", tint: i % 2 ? jade : ink, hat: "cap" })),
    bar(guard - 143, walk - 27, 286, 27, ink, "foundation"), bar(guard - 151, walk - 29, 302, 6, gold),
    look([[guard - 121, walk - 86], [guard - 194, walk - 111], [gate + 239, walk - 80]]),

    // At night the women and their host exchange sides of the arrow.
    bar(66, night, 1268, 11, jade, "foundation"),
    bar(71, night - 112, 296, 112, "#d6bf91", "interior", "horizontal"),
    [72, 145, 218, 291, 364].map(x => bar(x, night - 116, 6, 116, ink)),
    K.times(3, i => lady(bed - 85 + i * 83, night, [gold, jade, rust][i], true)),
    fill([[397, night - 80], [gate + 51, night - 155], [gate + 51, night - 16]], "#f0cd72", "glass"),
    lamp(403, night),
    // Slit shown wider than life to make the figure legible.
    bar(gate - 21, night - 151, 171, 151, "#f7da8b", "cutaway"),
    person(gate + 10, night - 1, { scale: 6.7, dress: "robe", hat: "cap", pose: "reach", tint: jade, flip: true }),
    bar(gate + 42, night - 146, 152, 146, "#a7b5a0", "interior", "horizontal"),
    K.times(4, i => bar(gate + 42 + i * 49, night - 146, 6, 146, ink)),
    disk(gate + 67, night - 59, 7, gold),
    bar(gate - 36, night - 147, 13, 147, rust),
    eaves(gate + 79, night - 156, 185, 34),
    look([[bed + 102, night - 58], [463, night - 144], [gate - 44, night - 106]]),
    look([[bed + 99, night - 43], [481, night - 32], [gate - 44, night - 84]]),
    bar(916, night - 33, 418, 7, rust), K.times(10, i => bar(925 + 44 * i, night - 26, 5, 26, ink)),
  );
}

// Independent sketches of land and water. Only the capital takes its orientation
// from a city plan. The sheet separates the anonymous ford from the village.
function ground(a) {
  const shore = pts => K.smooth(pts, 12, true).map(p => p.map(K.round));
  const road = (name, kind, points) => ({ name, kind, points, minZoom: 1 });
  return {
    coast: [],
    hills: [
      [[883, 101], [906, 96], [935, 88], [962, 94], [986, 97]], // Funaoka, Koten §219
      [[1084, 714], [1157, 696], [1226, 706], [1267, 694], [1348, 718]], // echoes, L1940–49
    ],
    ridges: [[[51, 833], [105, 805], [158, 820], [222, 800], [287, 822], [353, 803], [431, 823], [493, 809]]],
    rivers: [
      [[1213, 28], [1225, 58], [1269, 87], [1287, 126], [1312, 148], [1315, 193], [1336, 217],
        [1321, 253], [1337, 301], [1329, 352], [1346, 384]], // Kamo, east of the capital
      [[636, 764], [677, 793], [701, 834], [682, 868], [696, 900], [756, 932]], // L2296–97
      [[836, 735], [852, 750], [861, 781], [910, 811], [921, 841], [960, 856],
        [959, 880], [1012, 903], [1034, 935]], // Hatsuse, Koten §309
    ],
    lakes: [
      shore([[410, 117], [449, 78], [498, 75], [548, 56], [610, 64], [694, 54], [749, 79],
        [784, 129], [766, 161], [728, 156], [708, 139], [666, 151], [603, 143], [564, 167],
        [519, 152], [449, 165]]),
      shore([[64, 879], [97, 853], [168, 858], [222, 882], [175, 890], [120, 883], [87, 896]]),
    ],
    roads: [
      road("Ichijō Avenue", "avenue", [[840, 200], [1300, 200]]),
      road("Palace precinct", "wall", [[841, 207], [858, 207], [1036, 207], [1053, 207],
        [1053, 222], [1053, 332], [1053, 347], [1036, 347], [858, 347], [841, 347], [841, 332], [841, 222], [841, 207]]),
      road("Festival road", "road", [a.riding, [1002, 142], a.festival, [1116, 91], a.estate]),
      road("Return to the First Ward", "road", [a.estate, [1195, 112], [1231, 154], a.first]),
      road("Village road", "track", [[38, 866], a.pool, [222, 883], a.hedges, [355, 858], a.wheel, [540, 888]]),
      road("Hatsuse stairway", "track", [a.stair, [1029, 810], a.rail, [1107, 770], a.corridor]),
      road("Noisy ascent", "track", [a.stream, [920, 747], a.causeway, [1181, 733], a.enclosure]),
    ],
    blocks: [
      { kind: "civic", points: K.box(852, 217, 190, 119) },
      ...K.times(4, i => [221, 267, 313].map(y => ({ kind: "district", points: K.box(1072 + i * 56, y, 47, 37) }))).flat(),
    ],
  };
}

function vignettes() {
  const rail = (x, y, w) => K.group(bar(x, y - 17, w, 4, rust),
    K.times(6, i => bar(x + 3 + i * (w - 10) / 5, y - 14, 4, 14, jade)));
  const hull = (x, y) => fill([[x - 36, y - 13], [x - 21, y - 9], [x + 26, y - 9], [x + 39, y - 13],
    [x + 26, y], [x - 24, y]], jade);
  const note = (x, y) => K.group(bar(x, y, 46, 29, rice), line(x, y, x + 23, y + 18),
    line(x + 23, y + 18, x + 46, y), disk(x + 23, y + 15, 4, rust));
  return K.group(
    [195, 370, 542, 724].map(y => line(33, y, 793, y, 1.4)),
    [394, 637].map(y => line(834, y, 1365, y, 1.4)),
    line(563, 743, 563, 928, 1.4),
    // A shuttered cabin, scattered craft and a torch mark the three
    // states of the water. The shore and boats have no claimed bearings.
    hull(477, 133), bar(457, 105, 41, 18, rice, "interior", "horizontal"),
    bar(474, 105, 4, 18, rust), bar(453, 102, 48, 5, gold),
    [[567, 92], [602, 115], [631, 81]].map(([x, y]) => K.place(hull(0, 0), x, y, { scale: .42 })),
    K.times(3, i => K.line(K.smooth([[550, 120], [567, 115], [583, 124], [607, 124], [620, 121]]
      .map(([x, y]) => [x, y + i * 6]), 5), 1.2)),
    hull(722, 127), K.place(lamp(0, 0), 730, 118, { scale: .42 }),
    // The summons outside, then two different messages in the central strip.
    person(510, 299, { pose: "bow", scale: 4, dress: "robe", tint: jade, hat: "cap" }),
    [jade, rust, ink].map((color, i) => K.place(lady(0, 0, color), 1034 + i * 19, 503, { scale: .32 })),
    K.place(gateway(0, 0, 68, 108), 1001, 580, { scale: .26 }),
    note(1090, 454), fill(K.smooth([[1109, 463], [1107, 448], [1121, 438], [1128, 451]], 5, true), rust),
    note(1195, 563), bar(1204, 569, 18, 14, "#d7b775", "interior", "horizontal"),
    K.place(lamp(0, 0), 1120, 580, { scale: .46 }),
    // On the coach ride from home the combs come loose at the gate.
    // The gate of the later rainstorm has no canopy.
    K.place(carriage(0, 0), 902, 313, { scale: .2 }),
    horse(973, 315, { tint: "#fffae5", mane: "#bba177", scale: 1.62 }),
    person(1009, 313, { tint: jade, pose: "reach", dress: "robe", hat: "cap", scale: 2.4, flip: true }),
    K.place(gateway(0, 0, 68, 108), 1151, 332, { scale: .28 }),
    [-1, 1].map(d => [bar(1051 + d * 14, 224, 5, 28, rust), bar(1049 + d * 14, 222, 9, 4, gold)]),
    person(1149, 200, { pose: "run", tint: rust, dress: "robe", hat: "cap", scale: 2.4, flip: true }),
    // The light and shutters on the first night at court. The small
    // manuscript comes into view on the mattress intended for a caller.
    bar(856, 231, 29, 18, jade, "interior", "horizontal"),
    K.times(4, i => bar(856 + i * 9, 231, 2, 19, gold)),
    K.place(lamp(0, 0), 947, 249, { scale: .35 }),
    bar(975, 237, 32, 13, rust), fill([[967, 237], [984, 227], [998, 229], [1016, 237]], "#fffdf1", "roof"),
    bar(1114, 255, 65, 5, gold), bar(1110, 251, 73, 4, jade),
    fill([[1130, 231], [1153, 231], [1166, 251], [1142, 251]], rice),
    K.times(4, i => line(1139 + 4 * i, 235, 1145 + 4 * i, 246, .9)),
    note(1230, 230),
    // On the village road the branch reaches inside the blind.
    K.place(carriage(0, 0), 304, 877, { scale: .36 }),
    K.line([[241, 821], [258, 834], [298, 842]], 2.8),
    [[257, 831], [276, 838], [288, 840]].map(([x, y]) =>
      fill([[x, y], [x + 4, y - 9], [x + 14, y - 11], [x + 10, y - 3]], jade)),
    disk(748, 798, 20, rice),
    K.times(5, i => line(651 + i * 12, 853 + i * 3, 644 + i * 15, 841 + i * 2, 1.6)),
    // The two climbs converge on the same screened enclosure. The
    // competing views through its rail are in the separate visit notes.
    K.times(10, i => bar(963 + i * 12, 849 - i * 6, 14, 6, gold)),
    line(965, 832, 1083, 773, 3), bar(963, 829, 5, 23, rust), bar(1080, 771, 5, 24, rust),
    rail(1251, 783, 94), [1258, 1295, 1332].map(x => K.place(lamp(0, 0), x, 766, { scale: .32 })),
  );
}

function house() {
  const gate = 636;
  const local = {
    east: [gate, 237], approach: [910, 237], house: [1148, 237],
    coach: [235, 529], alight: [403, 538], north: [gate, 529], step: [713, 554], mats: [gate + 170, 552],
    path: [969, 546], guard: [1155, 529],
    room: [222, 850], door: [gate, 850], sill: [902, 849], eaves: [1126, 850],
  };
  const scale = .56, stage = ([x, y]) => [K.round(9 + x * scale), K.round(187 + y * scale)];
  const anchors = Object.fromEntries(Object.entries(local).map(([id, p]) => [id, stage(p)]));
  const stops = {
    east: ["East gate", 23], house: ["Narimasa’s house", 23],
    coach: ["The carriages", 35], north: ["North gate", 35], mats: ["Muddy footpath", 22],
    guard: ["Guardhouse", 35], room: ["East wing", 31], door: ["Sliding door", 31], eaves: ["Under the eaves", 31],
  };
  const settlements = Object.fromEntries(Object.entries(stops).map(([key, [name, dy]]) =>
    [name, { at: anchors[key], kind: "illustrated", major: true, offset: [0, dy] }]));
  const point = (id, name, x, y, dy, kind = "landmark", dx = 0) => {
    anchors[id] = [x, y];
    stops[id] = [name];
    const major = kind !== "landmark" || ["home", "first", "estate", "brother", "small", "hidden"].includes(id);
    settlements[name] = { at: anchors[id], kind, major, offset: [dx, dy] };
  };
  point("outside", "Outside the room", 510, 299, -78, "illustrated", 4);
  point("calm", "Open lake", 477, 133, 24, "illustrated");
  point("gale", "Rough water", 583, 129, 24, "illustrated");
  point("harbour", "Harbour", 722, 127, 25, "illustrated");

  point("home", "Home", 1262, 332, 25);
  point("middle", "Middle Gate", 1151, 332, 25, "illustrated");
  point("guards", "Left Guards", 1009, 313, 23, "illustrated");
  point("back", "Inside the coach", 902, 313, 23, "illustrated");
  point("palace", "Palace", 924, 249, 23, "capital");
  point("shutters", "Shutters", 871, 249, 21, "illustrated");
  point("snow", "Snow", 988, 249, 20, "illustrated");
  point("front", "Front room", 1147, 258, 21, "illustrated");
  point("writing", "Writing at home", 1253, 258, 21, "illustrated");
  point("riding", "Riding ground", 928, 166, 21);
  point("festival", "Road to Kamo", 1050, 121, 22);
  point("estate", "Akinobu’s house", 1135, 76, 21);
  point("first", "First Ward", 1242, 200, -14);
  point("avenue", "Ichijō Avenue", 1149, 200, 22, "illustrated");
  point("eastern", "Eastern Gate", 1053, 251, 25, "illustrated");

  point("brother", "Brother’s house", 890, 468, 23);
  point("quarters", "Her quarters", 988, 450, 22);
  point("whispers", "Whispering ladies", 1053, 503, 20, "illustrated");
  point("petal", "The petal", 1113, 467, 0, "illustrated", 37);
  point("small", "Small Palace", 1293, 468, 23);
  point("hidden", "House on leave", 896, 578, 23);
  point("knock", "Front gate", 1001, 580, 23, "illustrated");
  point("lit", "Hall lamp", 1120, 580, 24, "illustrated");
  point("rag", "The wrapper", 1218, 578, 26, "illustrated");

  point("stair", "Log steps", 966, 848, 22, "illustrated");
  point("rail", "Railing", 1061, 800, 40, "illustrated");
  point("corridor", "Gallery", 1157, 788, 24);
  point("dark", "Dark steps", 1229, 828, 24);
  point("enclosure", "Pilgrims’ enclosure", 1298, 782, 23, "illustrated");
  point("stream", "Riverbank", 873, 786, 24);
  point("causeway", "Causeway", 1033, 731, 23);

  point("pool", "Roadside pools", 143, 874, 33);
  point("hedges", "Hedges", 304, 877, 30, "illustrated");
  point("wheel", "Mugwort", 465, 867, 27);
  const visit = (key, id, label, locator, note, refs = [0]) => ({ id, place: stops[key][0], label, locator, note, refs });
  const route = (name, tint, note, visits) => ({
    name, tint, major: true, note, visits, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))],
  });
  const routes = [
    route("The imperial litter", jade, "L2495–2499 · One gate has been rebuilt for the Empress. Her litter goes straight through.", [
      visit("east", "litter/gate", "Month eight", "Waley · L2495–2499, L2611–2613 · Koten Library §7, notes",
        "Waley prints 998 for the move in month eight. Koten Library dates it to 999. The east gate has four posts and enough room for the Empress’s litter.", [0, 1]),
      visit("house", "litter/house", "Atsuyasu’s birth", "Waley · L2611–2616 · Musashino University, p. 1",
        "Waley places the birth three months later and calls 1000 the following year. Musashino dates the birth here to day seven of month eleven in 999. Both details favour 999 for the move.", [0, 2]),
    ]),
    route("Shōnagon and the women", rust, "L2498–2509, L2533–2553 · Follow the women past the stares. The story resumes in their room, where they have the better view.", [
      { ...visit("coach", "ladies/coach", "No need to tidy up", "Arrival · L2498–2505 · Excursion · L719–730",
        "The women expect to ride right up to the house. In the privacy of their carriages some have let their hair come undone. On a different outing they positively long for an audience."),
        links: [{ label: "Flowers on the carriage", hash: "#pillow-book-cuckoos?item=blossom" }] },
      visit("north", "ladies/gate", "Too high to pass", "Arrival · L2498–2507",
        "The high awnings will never fit through the north gate. Even with matting laid to the house, the women resent having to get out and walk."),
      visit("mats", "ladies/paths", "Two kinds of path", "Arrival · L2505–2507 · Retort · L2515–2533",
        "Later Narimasa brings an inkstand. When Shōnagon asks about a man who raised his gate, he admits to following the paths of scholarship. She takes him back to the muddy paths where the mats sank and the women stumbled."),
      visit("guard", "ladies/guard", "Everyone is watching", "Arrival · L2500–2515",
        "They expected an empty guardhouse. Courtiers and servants pack it and stare at them. The Empress laughs when Shōnagon tells her and points out that people here have eyes too."),
      visit("room", "ladies/room", "Now the women look", "East wing · L2536–2553",
        "Shōnagon wakes to a voice. The lamp behind their screen lights Narimasa in the gap. She wakes her neighbour, the others raise their heads and they all laugh."),
    ]),
    route("Narimasa at night", ink, "L2536–2561 · The householder comes along the passage but never gets inside the bedroom.", [
      visit("eaves", "host/passage", "The missing bolt", "East wing · L2536–2546",
        "The room opens onto a passage under the eaves. No one in the room noticed the missing bolt. Their host slides the door a little way open and keeps asking leave to enter."),
      visit("door", "host/door", "A gate or a door?", "East wing · L2542–2561 · Next day · L2567–2571",
        "Shōnagon reminds him that she complained about the gate. The women refuse him in chorus. He slides the door shut as he leaves. Next day the Empress defends his kindness."),
    ]),
    route("Korenaka’s advice", jade, "L2573–2609 · Shōnagon leaves the Empress, meets her host outside and returns to learn why he wanted her to hear his brother’s opinion.", [
      visit("house", "advice/duty", "A summons on duty", "Waley · L2573–2589 · Koten §8, the princess’s dishes",
        "The Empress has defended Narimasa’s fuss over the princess’s clothes and dishes. On another day she hears that he wants Shōnagon and laughingly sends her out to see him.", [0, 10]),
      visit("outside", "advice/bow", "What he leaves out", "Waley · L2589–2600 · Koten §8, Korenaka",
        "Waley’s Korenaka advises Narimasa to seek an interview about the gate. In Koten the brother wants to hear Shōnagon himself. Shōnagon waits for some mention of the bedroom door. Narimasa merely asks to call at a convenient time and bows himself away.", [0, 10]),
      visit("house", "advice/return", "A compliment in disguise", "Waley · L2602–2609 · Koten §8, final explanation",
        "Back with the Empress she wonders why he interrupted her work. Her mistress thinks he was eager to pass on a compliment. In Narimasa’s eyes Korenaka’s respect for her is news worth hurrying to deliver.", [0, 10]),
    ]),
    route("The first night on duty", rust, "L441–530 · In Waley’s opening scenes, numbered §179 in Koten, Shōnagon worries that the lamp will show every loose hair. At Narimasa’s house another lamp will give the women a clear view of their host.", [
      visit("palace", "service/lamp", "Brighter than daylight", "Waley · L441–458 · Koten §179, first evening",
        "Beside a screen the Empress shows her pictures. The lamp makes Shōnagon painfully aware of her own hair. She cannot take her eyes off the little she can see of her mistress’s pink hand.", [0, 11]),
      visit("shutters", "service/dawn", "The order countermanded", "Waley · L458–467 · Koten §179, lattices",
        "She tries to slip away at dawn. Called back, she lies down at an angle that hides her face. The Empress changes her mind about having the shutters opened, sparing her the full light.", [0, 11]),
      visit("snow", "service/snow", "Too dark to be seen", "Waley · L468–478 · Koten §179, summons in the snow",
        "Her own room is already open to the day. The Empress sends word that snow clouds will hide her if she returns. The summons has to be repeated before a woman sharing the room hustles her out.", [0, 11]),
      visit("palace", "service/fan", "Even a fan gives no cover", "Waley · L478–496, L509–530",
        "Back on duty, she envies the composure of the other women. A cry sends everyone scrambling to the alcove. Korechika comes right up to her curtains and takes the fan she is using to hide her confusion."),
    ]),
    route("A book leaves the house", ink, "L414–432 · Waley puts the account of circulation before the first night at court. Compare Koten’s afterword. Follow the pages from the room where she writes to the readers she never counted on.", [
      visit("writing", "pages/home", "A book meant for one", "Waley · L414–421 · Koten §320, paper and brush · Kokubun taikan IX, scans 195–196",
        "In Koten’s afterword the Empress gives her paper after a joke about making a pillow. Shōnagon recalls writing at home and trying to hide her observations. The writing room here stands for home, with no street address supplied.", [0, 12, 13]),
      visit("front", "pages/mattress", "A seat for Tsunefusa", "Waley · L419–425",
        "Waley includes a telling detail. A mattress is pushed into the front room for a visitor. Her book is lying on it. She cannot recover it in time. Tsunefusa takes it away and keeps it a long time."),
      visit("palace", "pages/court", "Other readers", "Waley · L424–432 · Koten §320, closing reflection · Kokubun taikan IX, scan 196",
        "She remembers this as the start of circulation at court. Waley thinks only part of the work could have travelled then. Koten’s afterword reports readers’ praise and regrets the exposure without recounting the business of the mattress.", [0, 12, 13]),
    ]),
    route("The White Horses", ink, "L594–617 · On day seven of month one a threshold jolts the coach. Look from the officers beside it to the moving shadows far inside.", [
      visit("home", "horses/home", "Dressing the coach", "Waley · L594–599, note 15 · Koten §2, seventh day",
        "Girls living at home set off to see the procession. Waley tentatively places the memory around 986. In Koten the decorated carriages follow the picking of greens from melting snow.", [0, 3]),
      visit("middle", "horses/jolt", "A comb underfoot", "Waley · L599–602 · Koten §2, Central Gate",
        "The wheels carry the passengers across the raised bar. Heads strike one another. A comb that falls out must be picked up at once if it is to survive. This coach does get through.", [0, 3]),
      visit("guards", "horses/bows", "Looking past the bows", "Waley · L602–609 · Koten §2, guardhouse",
        "Officers borrow bows and twang them to startle the horses. The girls peer beyond them to the shutters of the Inner Palace and marvel at the ease of the people moving there. Koten specifies the Left Gate Guards.", [0, 3]),
      visit("back", "horses/retreat", "Too close for comfort", "Waley · L611–617 · Koten §2, end of the procession",
        "Close up the gaps in a soldier’s powder resemble bare patches in melting snow. Then the horses rear. Shōnagon shrinks inside the coach and loses her view of the procession.", [0, 3]),
    ]),
    route("Out for the cuckoo", jade, "L665–773 · Trace the party from the Palace to the country and back. The suggested bridge drops out of the account before the wheels turn.", [
      { ...visit("palace", "outing/palace", "Four seats in the rain", "Waley · L665–680, notes 18–19 · Koten §100, opening",
        "Rain makes an exception possible. Waley’s men suggest a pickup near the women’s quarters and a departure by the Northern Gate. Koten has the carriage brought round by the north guardhouse. The Empress refuses a second carriage.", [0, 4]),
        links: [{ label: "The suggested bridge", hash: "#pillow-book-cuckoos?item=bridge" }] },
      visit("riding", "outing/archery", "The missing officers", "Waley · L680–687 · Koten §100, riding ground · Kokubun taikan IX, scan 127",
        "A crowd prompts the women to stop. They hear that the officers are in attendance, the Left in Waley and the Right in Koten. They can see only men of the Sixth Rank and hurry on.", [0, 4, 13]),
      visit("festival", "outing/road", "A memory of month four", "Waley · L687–690, note 20 · Koten §§100 and 219 · Kyoto City, Urban History 03, capital limits",
        "The road to Kamo brings back the festival. The hill and river orient this sketch. Funaoka heads Shōnagon’s list of hills. Kyoto’s history puts it north of the capital and the Kamo River to the east. Neither is a recorded halt.", [0, 4, 8, 9]),
      { ...visit("estate", "outing/house", "A contrived rusticity", "Waley · L689–717 · Koten §100, Akinobu",
        "Horses painted on the panels, bamboo screens and grass curtains make the cramped house look old-fashioned by design. Cuckoos clamour here. Rice workers sing, Akinobu offers the fern shoots he picked and the weather threatens again.", [0, 4]),
        links: [{ label: "The workers’ song", hash: "#pillow-book-cuckoos?item=song" }] },
      visit("first", "outing/audience", "They want to be seen", "Waley · L719–733 · Koten §100, Ichijō mansion",
        "Even the grooms help cram blossom into gaps in the carriage. The few passers-by hardly seem worth the trouble. Near home the women stop at the First Ward mansion and ask for the Captain.", [0, 4]),
      visit("eastern", "outing/rain", "Caught at the gate", "Waley · L733–754, notes 23–24 · Koten §100, Tsuchimikado · Kokubun taikan IX, scan 128",
        "The women tell the driver to speed up. The Captain catches them just as they reach the gate. Rain pours down. The men have no raincoats and haul the carriage inside. Koten calls this gate Tsuchimikado.", [0, 4, 13]),
      { ...visit("palace", "outing/confession", "A story in place of poems", "Waley · L761–773, L802–826",
        "At court the story of the chase makes even the women left behind laugh. Nobody has a poem for the Empress. Two days later Saishō’s memory of the refreshments brings the party’s quarry into a verse at last."),
        links: [{ label: "The verse about salad", hash: "#pillow-book-cuckoos?item=salad" }] },
    ]),
    route("The Captain and the spray", rust, "L729–779 · A sprint out, a reluctant walk home, then a message. Only the flowers finish the trip to the women.", [
      visit("first", "spray/call", "Off duty", "Waley · L729–733, note 22 · Koten §100, messenger",
        "The messenger finds the Captain out of his formal clothes. Already someone is helping him into his court trousers. Waley calls him Kiminobu. He is Kinnobu, the Chamberlain, in Koten’s note.", [0, 4]),
      visit("avenue", "spray/chase", "A belt still loose", "Waley · L734–739, L763–765 · Koten §100, Ichijō Avenue",
        "The Captain runs after them, fastening his belt as he goes. His attendants follow barefoot. Only when the women tell the story back at court does the road acquire its name.", [0, 4]),
      visit("eastern", "spray/gate", "Nowhere to shelter", "Waley · L739–754 · Koten §100, the gate in the rain",
        "He asks for a poem. Shōnagon claims first hearing for the Empress. The rain exposes a defect in the gate, no arch in Waley, no roof in Koten. His informal cap also puts the Palace out of reach.", [0, 4]),
      visit("first", "spray/home", "A very slow return", "Waley · L754–759 · Koten §100, umbrella",
        "A man brings an umbrella from the mansion. The Captain goes home carrying a spray from the carriage, stopping again and again to look back.", [0, 4]),
      { ...visit("palace", "spray/paper", "The messenger arrives", "Waley · L774–792",
        "A messenger delivers the Captain’s poem. The paper repeats the flowers of the spray tied to it. Saishō and Shōnagon each want the other to answer, and then thunder scatters them."),
        links: [{ label: "The pattern on the letter", hash: "#pillow-book-cuckoos?item=letter" }] },
    ]),
    route("The azalea message", rust, "L944–1016 · A return interrupted by whispers, then a second summons. Read across gaps in time. The room where Shōnagon receives the petal has no address.", [
      visit("brother", "petal/brother", "An invitation refused", "Waley’s framing · L944–948, L966–977",
        "Waley places the Empress in the Second Ward in 996 and Shōnagon at her brother’s house. A captain urges her to go back. He tries to tempt her with a description of peonies at the terrace."),
      visit("quarters", "petal/quarters", "A change of mind", "Waley · L979–981",
        "Waley resumes at the Small Palace. In Shōnagon’s account the first movement is from her own room. The whispered talk is just loud enough for her to catch a few words."),
      visit("whispers", "petal/whispers", "Michinaga’s party", "Waley · L981–988",
        "The other women fall silent and edge away as she comes near. Fearing that they think she has taken sides against her mistress, she stays away from the Empress for weeks."),
      visit("petal", "petal/letter", "Writing on a flower", "Waley · L990–1004, note 30",
        "The messenger’s paper is blank. The Empress has written on the azalea petal inside it. A boy in the room supplies the opening image of a vanishing river when Shōnagon cannot remember the poem."),
      visit("small", "petal/return", "A new lady?", "Waley · L1006–1016",
        "The Empress pretends she has never seen her before, then confesses how much she missed her. Now Shōnagon can tell her just how close the message came to failing."),
    ]),
    route("Norimitsu keeps a secret", ink, "L1200–1273 · A house on leave. Follow what comes and goes through the gate without giving the location away.", [
      visit("hidden", "leave/address", "Very few know", "Waley · L1200–1231, notes 39–41, L2495–2497",
        "Visitors have caused gossip. The few who know her address include Minamoto no Narimasa, a different man from her host Taira no Narimasa. Norimitsu tells her how he stifled a laugh with cloth as Tadanobu pressed him to tell."),
      visit("knock", "leave/guard", "A knock in the night", "Waley · L1233–1238",
        "The noise at the gate could wake people twice as far away. Shōnagon sends someone to investigate. A guardsman has brought a letter from the very man who promised discretion."),
      visit("lit", "leave/light", "A question of permission", "Waley · L1237–1244",
        "With the household asleep, Shōnagon carries the letter to the hall lamp. Tomorrow Tadanobu may ask again in public. May Norimitsu tell him where she is?"),
      visit("rag", "leave/cloth", "A silent answer", "Waley · L1246–1257, note 42",
        "She wraps a tiny scrap in paper. Waley reads it as a reminder to stop his mouth with cloth again. On his next visit Norimitsu takes it for an accident or a poor present. He still thinks she never answered."),
      visit("hidden", "leave/poem", "The diver’s hiding place", "Waley · L1258–1273",
        "She makes the need for secrecy explicit in a poem about a diver. He crumples it unread and strides off. A later letter asks whether their old alliance can survive."),
    ]),
    route("Rowing for shelter", ink, "L1812–1859 · The women sing at the oars until the wind turns a pleasure trip into a race for shelter. Waley supplies no name for this lake.", [
      visit("calm", "lake/silk", "Green silk", "Waley · The Storm, L1812–1820",
        "The water looks stretched smooth. The girls put aside their mantles to help the boys row. They sing and wish the Empress could share the trip."),
      visit("gale", "lake/waves", "How thin the hull", "Waley · The Storm, L1820–1834, L1846–1852",
        "A gale sends waves towering over the rowers as they turn for shore. Even with a fine cabin around her, Shōnagon is frightened by the distant ships. They look as small as boats made from bamboo leaves."),
      visit("harbour", "lake/torches", "Light on the water", "Waley · The Storm, L1852–1859",
        "At last the harbour is full of torches aboard other vessels. Against this welcome sight she notices the labour of the people in the small rowing boats. Land offers at least the reassurance of a footing."),
    ]),
    route("The climb to Hasedera", jade, "L1862–2002 · The women climb slowly, then find themselves swept along by a crowd. From their enclosure they can see the altar and overhear their neighbours.", [
      visit("stair", "temple/carriage", "Oxen unyoked", "Waley · L1862–1872 · Koten §119, opening",
        "The carriage waits at the foot of the stairs while the rooms are made ready. Young priests in tall clogs move easily in both directions, reciting fragments as they go. Waley calls these log steps. Koten stresses their cover.", [0, 5]),
      visit("rail", "temple/rail", "Hands on the rail", "Waley · L1872–1875 · Koten §119, ascent",
        "The women keep to one side and cling to the railing. Watching the young priests, one would think the staircase as easy to walk on as a level wooden floor.", [0, 5]),
      visit("corridor", "temple/shoes", "Shoes in the gallery", "Waley · L1877–1884 · Koten §119, gallery",
        "The party is given overshoes. Some pilgrims wear their linings outside while others flash brocade. It is the shuffle of footwear that reminds Shōnagon of the Emperor’s apartments.", [0, 5]),
      visit("dark", "temple/dark", "Another party presses past", "Waley · L1886–1895",
        "Guides call out each change in floor level in the dark. They try to clear the way by announcing the party’s Palace connections. Some of those behind them hurry past regardless."),
      visit("enclosure", "temple/lamps", "A clear view, confused voices", "Waley · L1895–1911, L1927–1954, L1961–1990 · Koten §119, lamps and neighbours",
        "Offering lamps light the Buddha, yet individual prayers are hard to hear. A quiet sniff comes from next door. Later a messenger’s calls echo in the hills. A newly arrived party stays anonymous even as the women listen for the nurse’s name.", [0, 5]),
    ]),
    route("When the view is blocked", rust, "L2004–2022 · A recurring complaint follows the retreat in Waley. Koten puts this account in §309, far from §119. Read it as a separate approach.", [
      visit("stream", "crowd/water", "A sound to brave", "Waley · L2004–2009 · Koten §309, river",
        "She has to want the pilgrimage badly to face the noise of the water. Koten’s separate account at Hatsuse identifies the sound as a river. The bank marks the sound, with no crossing implied.", [0, 6]),
      visit("causeway", "crowd/ascent", "An ordeal repeated", "Waley · L2007–2010 · Koten §309, covered stairway",
        "Waley describes a dangerous causeway here. Koten has a covered stairway. The second line singles out the effort recalled in this complaint. It need not be a different way into the temple.", [0, 6]),
      visit("enclosure", "crowd/view", "Who gets a clear space?", "Waley · L2010–2022 · Koten §309, priest’s intervention",
        "Rows of backs block her sight of the Buddha. A priest can persuade people to move, but only while he stands there. She envies visitors whose rank ensures a clear space in front.", [0, 6]),
    ]),
    route("At a carriage window", jade, "L2282–2294 · A favourite drive in month five. The scene moves from what the eye mistakes to what the hand misses and the nose catches.", [
      visit("pool", "village/green", "Water under grass", "Waley · L2282–2287 · Koten §202, marsh",
        "A green patch across the road looks solid until the wheels push through. Clear water splashes up. Koten’s men go on foot where Waley has horsemen galloping through the shallows.", [0, 7]),
      visit("hedges", "village/branch", "Too late", "Waley · L2287–2290 and L719–725 · Koten §202, hedge",
        "A branch darts in through the window. The hand that reaches out for it can never close quickly enough. Think of the ease with which the women deck the carriage on the Kamo outing.", [0, 7]),
      visit("wheel", "village/yomogi", "One turn of the wheel", "Waley · L2292–2297 · Koten §202, close",
        "Caught in a wheel, mugwort comes level with the window and leaves its scent. Waley follows this with moonlit water flying from oxen’s hooves. The river at right belongs to that separate observation. Koten ends §202 with the scent.", [0, 7]),
    ]),
  ];
  const leg = (from, to, bend) => ({ from: stops[from][0], to: stops[to][0], directed: true, mode: "land", via: [anchors[bend]] });
  const passages = [leg("east", "house", "approach"), leg("coach", "north", "alight"), leg("north", "mats", "step"),
    leg("mats", "guard", "path"),
    { from: stops.guard[0], to: stops.room[0], directed: true, break: "L2509–2536 · After her complaint and Narimasa’s visit, Shōnagon retires to the east wing. We lose sight of her path." },
    leg("eaves", "door", "sill")];
  const join = (from, to, via, mode = "land") =>
    passages.push({ from: stops[from][0], to: stops[to][0], directed: true, mode, via });
  join("house", "outside", [[583, 329]]);
  join("outside", "house", [[593, 311]]);
  join("palace", "shutters", [[895, 246]]);
  join("shutters", "snow", [[915, 216], [967, 217]]);
  join("snow", "palace", [[959, 245]]);
  join("writing", "front", [[1201, 260]]);
  join("front", "palace", [[1102, 235], [1018, 224], [959, 239]]);
  join("home", "middle", [[1216, 332]]);
  join("middle", "guards", [[1097, 331], [1053, 313]]);
  join("guards", "back", [[963, 305]]);
  join("palace", "riding", [[900, 219], [901, 198]]);
  join("riding", "festival", [[1002, 142]]);
  join("festival", "estate", [[1116, 91]]);
  join("estate", "first", [[1195, 112], [1231, 154]]);
  join("first", "eastern", [anchors.avenue, [1083, 203], [1056, 221]]);
  join("eastern", "palace", [[1007, 251]]);
  join("first", "avenue", [[1192, 200]]);
  join("avenue", "eastern", [[1083, 203], [1056, 221]]);
  join("eastern", "first", [[1129, 243], [1219, 240]]);
  join("first", "palace", [[1217, 223], [1157, 235], [1053, 251], [978, 250]]);
  join("brother", "quarters", [[944, 446]]);
  join("quarters", "whispers", [[1026, 483]]);
  join("whispers", "petal", [[1111, 491]]);
  join("petal", "small", [[1205, 442]]);
  join("hidden", "knock", [[949, 565]]);
  join("knock", "lit", [[1068, 579]]);
  join("lit", "rag", [[1167, 571]]);
  join("rag", "hidden", [[1166, 613], [1021, 618], [960, 610]]);
  join("calm", "gale", [[508, 101], [547, 108]], "sea");
  join("gale", "harbour", [[630, 118], [675, 122]], "sea");
  join("stair", "rail", [[1029, 810]]);
  join("rail", "corridor", [[1107, 770]]);
  join("corridor", "dark", [[1196, 801]]);
  join("dark", "enclosure", [[1260, 821]]);
  join("stream", "causeway", [[920, 747]]);
  join("causeway", "enclosure", [[1181, 733]]);
  join("pool", "hedges", [[222, 883]]);
  join("hedges", "wheel", [[355, 858]]);
  const caption = (x, y, size = 20, kind = "chamber") => [x, y, 0, size, kind];
  const titles = {
    "Shelter on the lake": caption(590, 38, 23),
    "Month eight": caption(128, 240, 19),
    "998 or 999?": caption(128, 277, 29, "warning"),
    "The birth favours 999": caption(128, 311, 17),
    "The litter passes": caption(364, 360, 17),
    "The Empress moves in": caption(652, 360, 17),
    "Awnings too high": caption(141, 384, 16),
    "The women walk": caption(365, 387, 18),
    "The courtiers stare": caption(653, 387, 18, "warning"),
    "The women look back": caption(149, 574, 20, "warning"),
    "A lamp behind the screen": caption(149, 592, 15),
    "Narimasa asks to come in": caption(636, 578, 17),
    "The women refuse": caption(636, 604, 19, "warning"),
    "He slides the door shut": caption(636, 629, 16),
    "From the capital to Kamo": caption(990, 42, 23),
    "Funaoka": caption(930, 121, 16, "range"),
    "Kamo River": [1354, 260, 83, 17, "river"],
    "White Horses": caption(1149, 377, 18, "warning"),
    "A line on an azalea": caption(1096, 420, 22),
    "A hidden address": caption(1291, 545, 18, "warning"),
    "Two views at Hasedera": caption(1104, 667, 24),
    "A clear sight of the altar": caption(1143, 882, 19),
    "A wall of backs": caption(1234, 908, 20, "warning"),
    "Month five · a mountain village": caption(292, 755, 22),
    "Another crossing": caption(680, 750, 19),
    "Moonlit ford": caption(641, 904, 18, "river"),
  };
  const urls = [...sources, section(2), section(100), section(119), section(309), section(202), section(219),
    "https://www2.city.kyoto.lg.jp/somu/rekishi/fm/nenpyou/htmlsheet/toshi03.html", section(8), section(179), section(320), taikan];
  return { ...common, id: companion, name: "Narimasa’s gates", anchors,
    note: "Start below the title. Read down through three thresholds. Wheels stop at the north gate, footprints continue and the red arrows reverse when the women see their host. Select the muddy path for Shōnagon’s reply. The surrounding sketches compare other journeys and messages. Each has its own scale.",
    geography: { chart: "land", climate: "none", allEstimated: true, cartouche: [209, 56], panels: { x: [812] },
      scale: { label: "Separate scenes · schematic" } },
    scene: K.group(K.place(stages(local), 9, 187, { scale }), vignettes()), land: ground(anchors),
    passages, places: { settlements, titles, regions: {
      "The litter": panel(0, 195, 812, 370), "The walk": panel(0, 370, 812, 542), "The visit": panel(0, 542, 812, 724),
      "The lake": panel(395, 0, 812, 195), "Capital and Kamo": panel(812, 0, 1400, 394),
      "Messages": panel(812, 394, 1400, 637), "Hasedera": panel(812, 637, 1400, 960),
      "Village road": panel(0, 724, 563, 960), "River crossing": panel(563, 724, 812, 960),
    } },
    sources: urls, books: [{ title, sources: urls, routes,
      limits: "L numbers count Waley’s 1928 extracts and framing from the Gutenberg header. Section numbers belong to Koten Library. Waley places the house episode near the end. Koten puts it in §§7–8. Month numbers keep the court calendar. The move’s year is disputed. Kyoto City supplies the capital’s orientation. House sites are schematic. Paths trace episodes, including the travel of messages. The buildings, dress, number of figures, enlarged door gap and terrain outlines are illustrative. The lake, village and ford remain unnamed." }],
  };
}
// The bridge, the turning grain and the flowering spray are signs for
// three kinds of hearing. Only the second scene describes the bird in earshot.
function excursion() {
  const spec = [];
  const urls = [sources[0], section(100), "https://koten.blog/makura-no-soshi-genbun-zenbun-6/", section(241), section(101), taikan];
  const claim = (id, name, lines, note, refs = [0]) => ({
    id, name, locator: "Waley · L" + lines, note, refs, books: [title],
  });
  const round = pts => pts.map(([x, y]) => [K.round(x), K.round(y)]);
  const shape = (pts, tint, fill, weight, info) => spec.push({
    mark: "shape", points: round([...pts, pts[0]]), tint, fill, weight, ...info,
  });
  const rule = (pts, tint = "ink", weight = 2, line) => spec.push({ mark: "rule", points: round(pts), tint, weight, line });
  const words = (x, y, text, size = 22, style = "caption", tint) => spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const card = (x, y, width, title, text, tint, info, style = "plain", dash) => spec.push({
    mark: "card", box: [x - width / 2, y - 37, width, 74], title, text, shape: style, size: 24,
    tint, weight: 1.8, line: dash, ...info,
  });
  const link = (from, to, tint, info, options = {}) => spec.push({
    mark: "link", from, to, arrow: "end", tint, weight: 3.5, ...info, ...options,
  });
  const left = 212, mid = 702, right = 1186;
  for (const x of [408, 990]) rule([[x, 49], [x, 908]], "gold", 1.5, "double");
  words(left, 250, "A suggested stop", 18, "heading", "teal");
  words(left, 295, "Behind Kamo Shrine", 29, "label");
  const arc = d => K.arc(left, 418 + d, 178, 70, 198, 342, 30);
  const deck = arc(0);
  for (const [x, y] of deck.filter((_, i) => i % 3 === 0)) rule([[x, y - 29], [x, y + 7]], "red", 4);
  rule(arc(-23), "red", 4);
  shape(K.ribbon(deck, 11), "ink", "gold", 2,
    claim("bridge", "The bridge proposed", "665–673 · Koten Library §100 and Yuku Koten §99, opening",
      "Weary of rain, Shōnagon wants to hear a cuckoo. One woman proposes a bridge behind the shrine. No one says they reached it. The fifth-month abstinence opens §99 in Yuku Koten and §100 in Koten Library.", [0, 1, 2]));
  for (let i = 0; i < 3; i++) rule(K.times(37, j => [left - 88 + 5 * j, 380 + 12 * i + 3 * Math.sin(j * .7 + i)]), "teal", 1.7);
  card(126, 492, 154, "A cuckoo", "Every day", "teal",
    claim("cuckoo", "The first report", "668–671", "One woman insists there is a cuckoo here every day. That is why she suggests the bridge."), "box", "dashed");
  card(300, 492, 154, "A cricket", "A cicada in Koten", "ink",
    claim("cricket", "A rival voice", "670–672 · Koten §100, opening · Kokubun taikan IX, scan 127",
      "Waley gives the rival voice a cricket. The 1903 text reads higurashi. Koten translates this as a cicada. The party sets out without settling what made the sound.", [0, 1, 5]), "box", "dashed");
  words(left, 591, "Month five · day five", 18, "heading", "teal");
  card(left, 659, 288, "A carriage for four", "The Empress refuses a second", "teal",
    claim("departure", "Leaving the Palace", "672–680 · Notes 18–19, L3104–3107",
      "Waley gives the year as 995. The men propose collecting the party by their rooms and leaving by the Northern Gate. We know they set out that morning. Several women stay behind."), "box");
  card(left, 802, 288, "The riding ground", "Few faces worth a look", "teal",
    claim("ground", "Who can they see?", "680–688 · Koten §100, riding ground",
      "People tell them the archers are about to shoot. Officers of the Left in Waley, of the Right in Koten, are said to be there. All the women see are a few gentlemen of the Sixth Rank. Someone wants to move on.", [0, 1]), "box");
  link("departure", "ground", "teal",
    claim("halt", "They pull up", "680–687", "The crowd at the riding ground catches their eye. The party stops to ask what is happening."));
  words(left, 890, "On towards Kamo", 23);

  // Arrows follow the turn of attention. Each pair of grains along
  // the rim shares a stem. Neither count nor angle measures the sound.
  words(mid, 82, "At Akinobu’s house", 20, "heading", "teal");
  words(mid, 139, "What do the visitors forget?", 34, "label");
  const axis = 414;
  const orbit = (radius, from, to, n = 36) => K.arc(mid, axis, radius, radius, from, to, n);
  for (const sign of [-1, 1]) {
    const start = sign === 1 ? -48 : 228;
    const tone = sign === 1 ? "red" : "teal";
    shape(K.arrow(orbit(231, start, start + sign * 96), { head: 34, length: 30, tail: 3, neck: 10 }), tone, tone, 2.5);
    rule(orbit(198, start + sign * 10, start + sign * 86), tone, 2);
    for (let i = 0; i < 11; i++) {
      const t = start + sign * (10 + 7 * i);
      const [x, y] = orbit(198, t, t + 1, 1)[0];
      for (const side of [1, -1]) {
        const grain = K.smooth([[0, 0], [side * 11, 6], [side * 14, 17], [side * 5, 13]], 5, true);
        shape(K.turned(grain, t + (sign === 1 ? 0 : 180)).map(([a, b]) => [x + a, y + b]), "gold", "gold", 1.5);
      }
    }
  }
  card(mid, 238, 265, "Cuckoos", "Almost deafening", "teal",
    claim("heard", "The birds at last", "688–697 · Note 20, L3109",
      "The road recalls the festival of the fourth month. At Akinobu’s house the cuckoos are almost deafening. The women remember the others left behind at court and feel guilty."), "box");
  card(mid, 590, 265, "Two girls sing", "They turn the machine", "red",
    claim("song", "The workers’ song", "698–705 · Koten §§100 and 241, workers’ songs",
      "Five or six girls thresh rice. Two turn the machine and sing. The visitors laugh. Shōnagon never says the birds fall silent. Waley gives no lyrics here. Koten’s cuckoo song in §241 belongs to another scene, with women in a field.", [0, 1, 3]), "box");
  shape(K.ring(mid, axis, 110, 110, 64), "gold", "paper", 4,
    claim("grain", "Grain in motion", "698–705",
      "Shōnagon supposes the grain is husked rice. She sees the machine go round. The rings stand for its motion and the women’s change of attention. She gives no account of its construction."));
  for (let k = 0; k < 8; k++) {
    const petal = K.smooth([[10, -15], [19, -56], [58, -74], [46, -41]], 7, true);
    shape(K.turned(petal, 45 * k).map(([a, b]) => [mid + a, axis + b]), k % 2 ? "red" : "teal",
      k % 2 ? "gold" : "teal", 2.5);
    rule(orbit(100, k * 45, k * 45 + 32, 9), "gold", 3);
  }
  shape(K.ring(mid, axis, 17, 17, 20), "red", "gold", 4);
  words(mid, 669, "The birds may still be calling", 27, "label", "teal");
  card(mid, 721, 460, "Waley’s visitors forget the cuckoos", "In Koten they nearly forget the poem", "teal",
    claim("forgotten", "The unwritten poem", "702–705, L715–719 · Koten §100, rice and bracken · Kokubun taikan IX, scans 127–128",
      "In Waley the laughter drives the birds from the visitors’ minds. In the 1903 text and Koten’s translation they nearly forget the plan to compose. As rain threatens, the question of where to write comes up again.", [0, 1, 5]));
  rule([[466, 773], [940, 773]], "gold", 1);
  card(mid, 834, 352, "The poem can wait", "Write it on the way back", "red",
    claim("later", "No cuckoo poem yet", "715–720",
      "A man warns of rain. Shōnagon wants to write her cuckoo poem before they set out. The others say she can write it in the carriage."));
  words(mid, 894, "Instead they gather flowers", 23, "caption", "red");

  words(right, 82, "On the way home", 18, "heading", "red");
  words(right, 126, "An audience at last", 29, "label");
  // One white-flower spray travels back from the decorated coach to
  // the women. Its pattern is repeated on the Captain’s paper.
  const flower = (x, y, r) => {
    const petals = K.times(40, i => {
      const angle = Math.PI * i / 20, radius = r * (.78 + .22 * Math.cos(angle * 5));
      return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
    });
    shape(petals, "red", "paper", 1.7);
    shape(K.ring(x, y, .23 * r, .23 * r, 10), "gold", "gold", 1.6);
  };
  shape(K.ribbon(K.smooth([[1056, 301], [1103, 268], [1154, 258], [1214, 203], [1304, 179]], 12), 9, 2), "teal", "teal", 2,
    claim("blossom", "White flowers on show", "719–741",
      "The party drapes the carriage in blossom and longs to be seen. They stop to ask for the Captain in the First Ward. He races after them and catches up at the Eastern Gate."));
  for (const [x, y, dx, dy] of [[1103, 268, -23, -49], [1154, 258, -26, -69], [1214, 203, 12, -36],
    [1197, 217, 53, 28], [1240, 194, 58, 25]]) {
    rule([[x, y], [x + dx, y + dy]], "teal", 3);
    const end = x + dx, top = y + dy;
    shape([[x, y], [end + 5, top + 28], [end + 35, top + 21], [end + 9, top + 10]], "teal", "green", 1.6);
    flower(end, top, 19);
    flower(end - 23, top + 12, 12);
  }
  card(right, 347, 305, "The Captain catches up", "He asks to hear the poems", "teal",
    claim("race", "At the Eastern Gate", "734–745 · Kokubun taikan IX, scan 128",
      "The Captain runs so fast that he is still fastening his belt. When he asks to hear the poems Shōnagon says they are saving them for the Empress. The printed Japanese names the gate Tsuchimikado.", [0, 5]));
  card(right, 495, 303, "His poem arrives", "Tied to the same flowers", "teal",
    claim("letter", "A spray returns", "761–780",
      "At the Palace the women admit to the Empress that they have written nothing. A messenger brings the Captain’s poem on flower-patterned paper attached to a spray he took from the carriage."), "page");
  link("race", "letter", "teal", claim("spray", "From carriage to paper", "753–759, L774–779",
    "He goes home under an umbrella carrying white flowers. His note brings the flowers back to the women."));
  card(right, 634, 295, "No answer goes out", "Thunder, then visitors", "red",
    claim("silence", "An excuse to stop", "780–800",
      "Thunder interrupts the argument over who should reply. Later a courtier says that only a poem addressed to a particular person needs an answer. The women let the matter drop."), "box");
  rule([[1045, 702], [1327, 702]], "gold", 1);
  words(right, 730, "Two days later", 18, "heading", "red");
  card(right, 791, 313, "A verse about salad", "Shōnagon supplies the opening", "red",
    claim("salad", "The cuckoo in a verse", "802–817 · Yuku Koten §99 and Koten §100, paired lines",
      "Saishō remembers the fern shoots. The Empress teases her with the end of a verse. Shōnagon adds the beginning about the cuckoo’s song. Where Waley writes of salad, both Japanese texts name the young bracken shoots.", [0, 1, 2]), "page");
  card(right, 884, 337, "Later · a slip of paper", "A poet’s daughter answers in verse", "teal",
    claim("vigil", "A contest without an entry", "812–826, L828–845 · Koten §§100–101, the Kōshin vigil · Kokubun taikan IX, scan 129",
      "Shōnagon fears disgracing her poet father. The Empress promises to stop asking. At the vigil, a new section in Koten, she teases Motosuke’s daughter on a slip of paper. Shōnagon replies in verse without entering Korechika’s contest.", [0, 1, 4, 5]));
  return { ...common, id: "pillow-book-cuckoos", name: "Hearing the cuckoo",
    note: "Read down each column. Dashed boxes give rival reports. Waley’s cricket becomes a cicada in Koten. The women hear cuckoos for themselves at Akinobu’s house. Follow the turn of the grain to hear what distracts them. A flower from the carriage comes back with a poem. Select the two verses at lower right to see who starts each exchange.",
    geography: { chart: "diagram", archetype: "board", cartouche: [left, 118], subtitle: "Day five of the fifth month", spec },
    sources: urls, books: [{ title, sources: urls, routes: [],
      limits: "Waley’s selection, L665–845. The year 995 comes from his note 18. The vigil after the break is a later exchange. Koten Library §§100–101 and Yuku Koten §99 use their own numbering. Compare the opening and the bracken verse to find the same episode. Month numbers follow the text. The bridge, spray and turning grain are emblems. The arrows around the grain show a change of attention. No one times the song or measures its volume." }],
  };
}

function save(sheet, dir) {
  const { spec, bytes } = writeSheet(dir, sheet);
  // The kit checks literal points before the compiler resolves names.
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    const keys = new Map(Object.entries(sheet.anchors).map(([key, xy]) => [xy, key]));
    for (const section of ["places", "passages"]) {
      const named = JSON.stringify(sheet[section], (_, value) => keys.get(value) ?? value);
      writeJSON(path.join(dir, map[section]), JSON.parse(named));
    }
  }
  const [world] = compile({ spec }).worlds;
  if (bytes >= plateLimit(world)) throw Error(sheet.id + " exceeds thumbnail budget");
  console.log(sheet.id, bytes, "of", plateLimit(world));
}
if (require.main === module) {
  const dir = process.argv[2];
  const views = { "pillow-book": house, "pillow-book-cuckoos": excursion };
  if (dir && !Object.hasOwn(views, path.basename(dir))) throw Error("Expected a Pillow Book view directory");
  if (dir) save(views[path.basename(dir)](), dir);
  else for (const [id, make] of Object.entries(views)) save(make(), path.resolve(__dirname, "../../data", id));
}
