// node tools/generators/pillow-book.js [data/pillow-book[-cuckoos]]
// Locators count every line, including blanks, from the Gutenberg header.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { person } = require("../kit/figures");
const { panel } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit } = require("../build");
const companion = "pillow-book";
const title = "The Pillow Book";
const common = { companion, title, author: "Sei Shōnagon", category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const sources = require("../../data/plates/sacred.json")[companion].sources.map(([, url]) => url);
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

function house() {
  const gate = 636;
  const anchors = {
    east: [gate, 237], approach: [910, 237], house: [1148, 237],
    coach: [235, 529], alight: [403, 538], north: [gate, 529], step: [713, 554], mats: [gate + 170, 552],
    path: [969, 546], guard: [1155, 529],
    room: [222, 850], door: [gate, 850], sill: [902, 849], eaves: [1126, 850],
  };
  const stops = {
    east: ["East gate", 29], house: ["Narimasa’s house", 29],
    coach: ["The carriages", 56], north: ["North gate", 56], mats: ["Muddy footpath", 33],
    guard: ["Guardhouse", 56], room: ["East wing", 44], door: ["Sliding door", 44], eaves: ["Under the eaves", 44],
  };
  const settlements = Object.fromEntries(Object.entries(stops).map(([key, [name, dy]]) =>
    [name, { at: anchors[key], kind: "illustrated", major: true, offset: [0, dy] }]));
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
  ];
  const leg = (from, to, bend) => ({ from: stops[from][0], to: stops[to][0], directed: true, mode: "land", via: [anchors[bend]] });
  const passages = [leg("east", "house", "approach"), leg("coach", "north", "alight"), leg("north", "mats", "step"),
    leg("mats", "guard", "path"),
    { from: stops.guard[0], to: stops.room[0], directed: true, break: "L2509–2536 · After her complaint and Narimasa’s visit, Shōnagon retires to the east wing. We lose sight of her path." },
    leg("eaves", "door", "sill")];
  const caption = (x, y, size = 23, kind = "chamber") => [x, y, 0, size, kind];
  const titles = {
    "Month eight · 998 or 999?": caption(222, 239, 24, "warning"),
    "The birth favours 999": caption(222, 272, 20),
    "The litter passes": caption(gate, 297, 23),
    "The Empress moves in": caption(1148, 297, 23),
    "The awnings are too high": caption(236, 340, 23),
    "The women walk": caption(gate, 369, 24),
    "The courtiers stare": caption(1156, 352, 27, "warning"),
    "The women look back": caption(235, 683, 30, "warning"),
    "A lamp behind the screen": caption(233, 716, 21),
    "Narimasa asks to come in": caption(1114, 702, 25),
    "The women refuse": caption(1114, 744, 27, "warning"),
    "He slides the door shut": caption(1114, 783, 20),
  };
  return { ...common, id: companion, name: "Narimasa’s gates", anchors,
    note: "Read three scenes from top to bottom. The wheels stop at the north gate. Footprints continue past the guardhouse. The straight arrow follows the litter. The curved arrows follow the watchers’ eyes. By the bedroom door it is the women who can see. Select the muddy footpath for Shōnagon’s reply.",
    geography: { chart: "land", climate: "none", allEstimated: true, cartouche: [222, 62], panels: { y: [316, 614] },
      scale: { label: "Three scenes · schematic" } },
    scene: stages(anchors), land: { coast: [] }, passages, places: { settlements, titles, regions: {
      "The litter": panel(0, 0, 1400, 316), "The walk": panel(0, 316, 1400, 614), "The visit": panel(0, 614, 1400, 960),
    } },
    sources, books: [{ title, sources, routes,
      limits: "Waley’s 1928 selections, L2495–2571 and L2611–2616. These are separate views of thresholds at one house. The buildings, dress, numbers of figures and paths are imagined. The door gap is enlarged for a clear view. Month and day numbers keep the source calendar. The year of the move is disputed." }],
  };
}
// The bridge, the turning grain and the flowering spray are signs for
// three kinds of hearing. Only the second scene describes the bird in earshot.
function excursion() {
  const spec = [];
  const claim = (id, name, lines, note) => ({ id, name, locator: "Excursion · L" + lines, note, refs: [0], books: [title] });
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
    claim("bridge", "The bridge proposed", "665–673",
      "Rain has kept everyone indoors. Shōnagon wants to go out to hear a cuckoo. One woman proposes a bridge behind the shrine. No one says they reached it."));
  for (let i = 0; i < 3; i++) rule(K.times(37, j => [left - 88 + 5 * j, 380 + 12 * i + 3 * Math.sin(j * .7 + i)]), "teal", 1.7);
  card(126, 492, 154, "A cuckoo", "Every day", "teal",
    claim("cuckoo", "The first report", "668–671", "One woman insists there is a cuckoo here every day. That is why she suggests the bridge."), "box", "dashed");
  card(300, 492, 154, "A cricket", "Another guess", "ink",
    claim("cricket", "A rival voice", "670–672", "Another woman identifies the sound as a cricket. The group sets out without settling what sings at the bridge."), "box", "dashed");
  words(left, 591, "Month five · day five", 18, "heading", "teal");
  card(left, 659, 288, "A carriage for four", "The Empress refuses a second", "teal",
    claim("departure", "Leaving the Palace", "672–680 · Notes 18–19, L3104–3107",
      "Waley gives the year as 995. The men propose collecting the party by their rooms and leaving by the Northern Gate. We know they set out that morning. Several women stay behind."), "box");
  card(left, 802, 288, "The riding ground", "Few faces worth a look", "teal",
    claim("ground", "Who can they see?", "680–688",
      "People tell them the archers are about to shoot and the officers are here. The women see only a few gentlemen of the Sixth Rank wandering about. Someone wants to move on."), "box");
  link("departure", "ground", "teal",
    claim("halt", "They pull up", "680–687", "The crowd at the riding ground catches their eye. The party stops to ask what is happening."));
  words(left, 890, "On towards Kamo", 23);

  // Arrows follow the turn of attention. Each pair of grains along
  // the rim shares a stem. Neither count nor angle measures the sound.
  words(mid, 82, "At Akinobu’s house", 20, "heading", "teal");
  words(mid, 139, "Who makes them forget the birds?", 34, "label");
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
    claim("song", "The workers’ song", "698–705",
      "Five or six girls show how they thresh rice. Two turn the machine and sing. The visitors laugh and forget the cuckoos. Shōnagon never says the birds fall silent."), "box");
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
  words(mid, 698, "The birds may still be calling", 29, "label", "teal");
  words(mid, 740, "The visitors have stopped listening", 23);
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
    claim("race", "At the Eastern Gate", "734–745",
      "The Captain runs so fast that he is still fastening his belt. When he asks to hear the poems Shōnagon says they are saving them for the Empress."));
  card(right, 495, 303, "His poem arrives", "Tied to the same flowers", "teal",
    claim("letter", "A spray returns", "761–780",
      "At the Palace the women admit to the Empress that they have written nothing. A messenger brings the Captain’s poem on flower-patterned paper attached to a spray he took from the carriage."), "page");
  link("race", "letter", "teal", claim("spray", "From carriage to paper", "753–759, L774–779",
    "He goes home under an umbrella carrying white flowers. His note brings the flowers back to the women."));
  card(right, 634, 295, "No answer goes out", "Thunder, then visitors", "red",
    claim("silence", "An excuse to stop", "780–800",
      "Thunder interrupts the argument over who should reply. Later a courtier says that only a poem addressed to a particular person needs an answer. The women let the matter drop."), "box");
  rule([[1045, 702], [1327, 702]], "gold", 1);
  words(right, 751, "Two days later", 18, "heading", "red");
  card(right, 822, 313, "A verse about salad", "Shōnagon supplies the opening", "red",
    claim("salad", "The cuckoo in a verse", "802–817",
      "Saishō remembers the fern shoots. The Empress writes the end of a verse about salad. Shōnagon adds the beginning about the cuckoo’s song. It takes a joke about food to bring the cuckoo back."), "page");
  words(right, 901, "The cuckoo sings on paper", 23);
  const urls = sources.slice(0, 1);
  return { ...common, id: "pillow-book-cuckoos", name: "Hearing the cuckoo",
    note: "Read down each column. The dashed boxes offer rival accounts of a sound at the bridge. The women hear cuckoos for themselves at Akinobu’s house. Follow the turn of the grain to hear what distracts them. A flower from the carriage comes back with a poem.",
    geography: { chart: "diagram", archetype: "board", cartouche: [left, 118], subtitle: "Day five of the fifth month", spec },
    sources: urls, books: [{ title, sources: urls, routes: [],
      limits: "Waley’s selection, L665–817. The year 995 comes from his note 18. Month numbers follow the text. The bridge, spray and turning grain are emblems. The arrows around the grain show a change of attention. No one times the song or measures its volume." }],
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
