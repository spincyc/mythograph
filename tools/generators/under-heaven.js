// node tools/generators/under-heaven.js [data/under-heaven[-timeline|-kin|-letter]]
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON } = require("../kit/write");
const { group, shape, line, place, box, ring, arc, arrow, rough, roof, window, times, dice } = require("../kit/shapes");
const { cart, boat, hearth, person, bed, tree: pine, horse } = require("../kit/figures");
const { gatehouse, tower } = require("../kit/buildings");
const { panel } = require("../kit/map");
const { tree } = require("../kit/tree");

const companion = "under-heaven", title = "Under Heaven", author = "Guy Gavriel Kay";
const plate = require("../../data/plates/kay.json")[companion];
const [novel, publisher] = plate.sources.map(s => s[1]);
const red = "#a5412a", jade = "#206563", dark = "#352d38", paper = "#fff2cb";
const evidence = (locator, note, refs = [0]) => ({ locator, note, refs });
const calls = "I · full moon and competing supplies";
const letter = "II · Bytsan’s bow and farewell";
const shen = "Principal Characters · The Shen Family";
const courts = "Principal Characters · Imperial Family and West";
const terms = "Book Description · final paragraph";
const grant = "The White Jade Princess has decreed a gift of 250 Sardian horses with royal approval. Tai holds the letter at Kuala Nor.";
const condition = "The publisher specifies that Tai must claim the horses in person. The date of collection remains open.";

function write(suffix, name, note, limits, geography, routes = [], more = {}, sources = [novel]) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.join("data", id);
  const sheet = { id, name, title, companion, author, category: "Fantasy", preview: [0, 0, 1400, 960],
    note, geography, sources, books: [{ title, limits, sources, routes }], ...more };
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
  const anchors = {
    cabin: [602, 390], gate: [1232, 488], ravine: [976, 466], south: [740, 850],
    bend: [648, 648], shore: [522, 538], island: [277, 696], water: [270, 796],
  };
  const { cabin: home, gate, ravine, south, bend, shore, island, water } = anchors;
  const coast = [[0, 0], [1400, 0], [1400, 960], [515, 960],
    ...rough([[531, 926], [482, 837], [559, 785], [537, 732], [584, 633], [561, 581], shore,
      [444, 521], [368, 486], [279, 504], [213, 476], [106, 499], [0, 471]], { amp: 9, seed: 19, closed: false })];
  const isle = rough([[161, 684], [223, 635], [303, 650], [391, 699], [333, 737], [223, 735], [186, 718]], { amp: 7, seed: 7 });
  // I · the cabin against the pine slope and the two supply routes.
  // II · Bytsan looks north across the bowl from the southern switchback.
  // Leave passes through the ridges for both carts and the meadow open.
  const land = {
    coast: [coast, isle],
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
  const spot = (at, dy = 32, kind = "illustrated") => ({ at, kind, major: true, offset: [0, dy] });
  const places = {
    settlements: {
      "Tai’s cabin": { ...spot(home), offset: [-27, 60] }, "Taguran fort": spot(south), "Iron Gate": spot(gate),
      "Lakeshore": { at: bend, offset: [54, 43], kind: "illustrated", major: true }, "Ravine": spot(ravine, 32),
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
      "Morning after new moon": [1202, 238, 0, 27, "sea"],
      "Kitan from the east": [1198, 281, 0, 26, "plain"],
      "They lay the floor.": [1198, 322, 0, 24, "plain"],
    },
    regions: { "The cabin and graves": panel(30, 70, 1092, 512), "Kuala Nor": panel(10, 400, 798, 940) },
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
  const scene = group(
    pines, graves, cabin(...home), place(shed, 957, 341, { scale: 3.7 }),
    line([[462, 134], [462, 102], [476, 102]], 1.4),
    line([[772, 406], [772, 422]], 1.4),
    approach(fromSouth, red), approach(fromEast, jade),
    fort(...south, "#cc8a65"), fort(...gate, "#84a696"),
    phase(1097, 632, true), phase(1132, 139, false),
    cart(814, 653, { draw: "ox", flip: true, scale: 2.5, tint: red }),
    boat(...water, { scale: 2.4 }),
    times(3, i => shape(box(236 + 27 * i, 676 + 4 * i, 23, 12 - 3 * i), "foundation", "#926855"))
  );
  const visit = (id, place, label, locator, note, links) => ({ id, place, label, ...evidence(locator, note), ...(links && { links }) });
  const route = (name, tint, time, note, visits) => ({ name, tint, time, note, visits, major: true, stops: visits.map(v => v.place), refs: [0] });
  const southern = "Tagurans", eastern = "Kitan", pair = "Chou Yan and Wan-si";
  const routes = [
    route(southern, red, "Full moon", "I · The southern fort sends its cart when the moon is full. In II, Bytsan brings an extraordinary gift on paper.", [
      visit("tagur/fort", "Taguran fort", "Full moon", calls, "South of the lake the Tagurans have their own fort. They take the full moon turn so the two parties can avoid each other."),
      visit("tagur/shore", "Lakeshore", "The bullock cart", calls + " and II · Bytsan looks back", "The men descend a slope and come around the shore. Tai expects them by late morning. On the way back, Bytsan pauses at the switchback and looks north across the meadow to the mountains."),
      visit("tagur/chimney", "Tai’s cabin", "Chimney and letter", "I · repairs and II · farewell", "The Tagurans take on the stone chimney and bring a brazier. Bytsan brings news from court. " + grant,
        [{ label: "Open the letter", hash: "#under-heaven-letter?item=letter" }]),
    ]),
    route(eastern, jade, "Morning after new moon", "I · The men from Iron Gate bring the planks in the first summer. Both forts chop wood on their visits.", [
      visit("kitai/fort", "Iron Gate", "The eastern fort", calls, "Tai’s countrymen wait for the morning after the new moon to make their visit."),
      visit("kitai/ravine", "Ravine", "Through the mountains", calls, "The ravine opens on the meadow from the east. The direction alone will prove a poor guide to a visitor’s identity."),
      visit("kitai/planks", "Tai’s cabin", "Sanded planks", calls, "The Kitan soldiers have laid the flooring. They also build a shed for Tai’s own horse and supply ink, pens and paper."),
    ]),
    route(pair, "#70416f", "Third afternoon from Iron Gate", "II · Two unexpected riders use the eastern approach after the Taguran visit. The trip begins farther east in Xinan.", [
      visit("yan/gate", "Iron Gate", "Two nights", "II · orchard, imperial highway and commander’s hospitality", "After learning Tai’s whereabouts from Shen Chao near the Wai, Yan and Wan-si take the direct western track. Iron Gate hosts them for two nights. Jade Gate lies on the alternative northern road.",
        [{ label: "Shen Chao", hash: "#under-heaven-timeline?event=estate" }]),
      visit("yan/ravine", "Ravine", "Third afternoon", "II · last defile", "The commander’s proposed three overnight stops would bring them in the morning. They press on and emerge on the third afternoon."),
      visit("yan/greeting", "Tai’s cabin", "A poem answered", "II · mounted greeting", "Yan’s greeting names both passes in a poem about the absence of old friends. Tai has an answer standing before him.",
        [{ label: "The reunion", hash: "#under-heaven-timeline?event=greeting" }]),
    ]),
    ...["ice", "boat"].map((key, i) => {
      const winter = i ? "Second winter" : "First winter";
      const locator = "I · ruined fort and two winters";
      return route("Shen Tai · " + key, i ? "#364b72" : "#826645", winter, "I · " + winter + " at Kuala Nor. The crossing is schematic.", [
        visit(key + "/shore", "Water’s edge", winter, locator, i ? "In the milder winter, open water makes a boat necessary." : "Tai can cross on the frozen lake. Hard ground limits the work of digging."),
        i ? visit("boat/offering", "Open water", "By boat", locator, "When weather permits, Tai takes the boat out and offers the dead to the water. The account leaves his exact position open.")
          : visit("ice/island", "Island", "Over ice", locator, "For a few weeks he can walk to the island where he began his work in spring. The fort there lies in ruins."),
      ]);
    }),
  ];
  const passages = [
    { from: "Taguran fort", to: "Lakeshore", via: descent },
    { from: "Lakeshore", to: "Tai’s cabin", via: lakeside },
    { from: "Iron Gate", to: "Ravine", via: fromEast.slice(0, 2) },
    { from: "Ravine", to: "Tai’s cabin", via: fromEast.slice(3) },
    { from: "Water’s edge", to: "Island", names: ["Shen Tai · ice"], via: [[432, 581], [353, 649]] },
    { from: "Water’s edge", to: "Open water", names: ["Shen Tai · boat"], via: [[474, 647], [445, 743], [358, 793]], mode: "sea" },
  ].map(p => ({ ...p, directed: true }));
  write("", "Two forts, one cabin",
    "How can two rival forts share the upkeep of Shen Tai’s cabin without ever calling together? Follow the full moon cart, then the party from Iron Gate. The chimney and the planks stay in place. The newcomers in chapter II arrive from the east on a different errand.",
    "Chapters I–II. North is up. The forts lie days away. The shoreline, ranges, paths and island position are schematic. The enlarged cabin, letter, shed, forts and cart are emblems. The three rows show where both armies lie, without counting the graves.",
    { chart: "land", cartouche: [211, 94], compass: [1300, 105], climate: "none" },
    routes, { anchors, places, land, passages, scene });
}
lake();

// Chapter II shows us the riders before telling us their route.
// Slots count disclosures. This keeps the two recollections off a shared calendar.
function timeline() {
  const tracks = [["tai", "Shen Tai", "Kuala Nor", "#5f4455"], ["forts", "Two forts", "Supply visits", red],
    ["yan", "From Xinan", "Tai and Yan", jade]].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], segments = [], eras = [], links = [];
  function episode(id, label, dates, scenes) {
    const t0 = events.length, t1 = t0 + scenes.length;
    segments.push({ id, t0, t1, weight: scenes.length, mode: "linear", breakAfter: id === "visits" });
    eras.push({ id, label, dates, t0, t1, segment: id });
    for (const [key, track, name, date, locator, note, kind = "milestone"] of scenes) {
      events.push({ id: key, track, name, date, kind, segment: id, era: id, books: [title], major: true,
        t: events.length + 0.5, readingOrder: events.length + 1, ...evidence(locator, note) });
    }
  }
  const winters = "I · island fort and two winters", journey = "II · commander and last defile";
  episode("visits", "I · The visits Tai expects", "Memory and routine", [
    ["drums", "yan", "The drums", "Past dawns", "I · North District", "The sound of the drums at dawn once told Tai in Xinan when he could go home. Dawn by the lake brings the beginning of work."],
    ["voices", "tai", "The voices", "All seasons", "I · dawn and dusk", "In spring and summer birds awaken Tai at dawn. Winter silences them. At sunset he hears the ghosts in every season."],
    ["isle", "tai", "Island graves", "First spring", "I · mixed bones and the island", "Tai rows a repaired boat to the island. He can imagine finishing this one small piece of ground. He buries the dead of both armies together."],
    ["ice", "tai", "On foot", "First winter", winters, "For a few weeks the ice carries him to the island, though the ground has frozen too hard to dig."],
    ["boat", "tai", "By boat", "Second winter", winters, "Open water lets Tai perform rites from his boat when waves and weather permit."],
    ["full", "forts", "From Tagur", "Full moon", calls, "The full moon wakes Tai in the spring night. He expects a cart from the south by late morning. The Tagurans have helped with the chimney."],
    ["new", "forts", "From Iron Gate", "After new moon", calls, "The men who laid the planks take the morning after the new moon. Both parties chop wood, each on its own visit."],
    ["poem", "yan", "Light like frost", "A remembered friend", "I · the frost poem", "A friend in Xinan would have appreciated Tai’s mistake. The light he has taken for ice or frost is moonlight."],
    ["end", "tai", "Mourning’s end", "In prospect", "I · Li-Mei and the examinations", "Tai looks ahead to the full moon of the seventh month. His own mourning will then be over. He can only guess where his sister is."],
  ]);
  episode("arrival", "II · Two riders out of turn", "At the lake, then back along the road", [
    ["letter", "forts", "Bytsan’s letter", "Before farewell", letter, grant],
    ["look", "forts", "The switchback", "Afternoon", "II · Bytsan looks back", "Looking down from the switchback, Bytsan sees Tai digging in the third row. Gnam points to movement in the distance."],
    ["strangers", "tai", "Riders in sight", "After the cart", "II · Tai sees the arrivals", "He has little reason to watch the eastern approach now. The strangers are already on the meadow when he sees them."],
    ["news", "forts", "News for Yan", "Recollection", "II · Iron Gate remembers the last supply visit", "On his way west, Yan learns at Iron Gate that Tai was still alive when the men last took him supplies. Yan remembers hearing this before he tells us how he got there."],
    ["estate", "yan", "At the Wai", "Two nights", "II · recollection of Shen Chao", "Yan left Xinan to see Tai at home. At the estate, Chao tells him where his friend has gone. After two nights he continues west."],
    ["gate", "yan", "Iron Gate", "Two more nights", journey, "Yan and Wan-si take the direct track. The northern road to Jade Gate offers comfortable inns, but their destination lies beyond Iron Gate."],
    ["advice", "yan", "A plan declined", "Three nights advised", journey, "The commander suggests stops that would bring them to the lake in the morning. Wan-si wants to avoid an extra night in the canyon."],
    ["meadow", "yan", "Past the cliffs", "Third afternoon", journey, "They pass the proposed overnight stops. At the end of the defile, Yan sees Tai waiting for them at the door."],
    ["greeting", "tai", "An old friend", "Reunion", "II · mounted greeting", "Yan quotes verse about the absence of old friends beyond Iron Gate and Jade Gate. His presence gives Tai the perfect reply.", "convergence"],
  ]);
  function link(from, to, label, note, kind, curve, certainty = "canonical") {
    const ends = [from, to].map(id => events.find(e => e.id === id));
    links.push({ from, to, label, shortLabel: label, kind, books: [title], curve, certainty,
      ...evidence(ends.map(e => e.locator).join(" · "), note) });
  }
  link("drums", "voices", "Two dawns", "The sounds at first light in Xinan and at the lake call Tai to opposite ends of his day.", "foreshadow", 0, "inferred");
  link("new", "news", "The last supply run", "The Kitan visitors know that Tai lives. They can pass that news to the friend coming west.", "causal", -190);
  link("full", "letter", "The southern call", "Tai expects the Tagurans. Chapter II finds their officer already with him.", "convergence");
  link("meadow", "greeting", "At the door", "The travelling friend answers the question raised by the two riders on the meadow.", "convergence");
  const chronology = {
    basis: "Chapters I and II give the order of discovery. Tai recalls two winters before he thinks of the rival forts. The next chapter shows riders at the lake before Yan looks back along the road.",
    uncertainty: "Read the scenes in chapter order. Their spacing gives no measure of elapsed time. The two forts alternate by lunar phase. Tai’s seventh-month full moon still lies ahead. The travellers pass the commander’s suggested stops.",
    travel: "Yan spends two nights near the Wai and two at Iron Gate. He and Wan-si emerge on the third afternoon beyond the fort. Only the poem and the road they passed up take us to Jade Gate.",
    refs: [0],
  };
  write("-timeline", "Two riders out of turn", chronology.basis, chronology.uncertainty,
    { chart: "timeline", archetype: "chronicle", calendar: "Chapters I–II · in reading order", cartouche: [313, 45],
      chronology, events, links, eras, tracks, scale: { unit: "scene", xLeft: 175, xRight: 1355, breakGap: 25, segments },
      axis: { ticks: ["voices", "ice", "full", "end", "strangers", "gate", "meadow"].map(key => {
        const { t, segment, date } = events.find(e => e.id === key);
        return { t, segment, label: date, major: true };
      }) },
      annotations: [
        { at: [293, 496], width: 202, title: "Two turns", text: "The men from the south repair the chimney. The men from the east lay planks." },
        { at: [293, 794], width: 275, title: "Why wait for the moon?", text: "A peace holds between the two empires. Tai fears what young soldiers might do if the supply parties met." },
        { at: [1010, 208], width: 242, title: "A misleading direction", text: "The arrivals come from Iron Gate, but the garrison’s turn has yet to come." },
      ] },
    [{ name: "The cabin and the road", refs: [0], stops: events.map(e => e.name), note: chronology.basis }]);
}
timeline();

function family() {
  const houses = [
    { id: "shen", name: "Shen", color: "#694056" },
    { id: "kitai", name: "Kitai", color: jade }, { id: "tagur", name: "Tagur", color: red },
  ];
  const rows = [239, 494], a = tree({ rows, left: 49, right: 829, gap: 34 }),
    b = tree({ rows, left: 881, right: 1351, couple: 70 });
  function member(branch, id, row, name, epithet, house, locator, note, more) {
    branch.person(id, row, name, epithet, { major: true, size: 18, w: branch === a ? 168 : 193, h: 76,
      house, ...evidence(locator, note), ...more });
  }
  const confidence = "I · Shen Gao’s retirement by the Wai";
  member(a, "gao", 0, "Shen Gao", "General of Kitai", "shen", shen + " · " + confidence,
    "A victory earns the general great honours. In retirement he can speak of his sorrow and guilt only to his younger sons.");
  member(a, "liu", 1, "Shen Liu", "Eldest son", "shen", shen + " · " + confidence,
    "Liu advises the first minister. His father leaves him out of the conversations he has with Tai and Chao.");
  member(a, "tai", 1, "Shen Tai", "Second son", "shen", shen + " · I · mixed bones and II · letter",
    "Tai chooses to mourn his father where Shen Gao once fought. He gives the dead of the two armies the same rites. The princess singles him out for her gift.", { solid: true });
  member(a, "chao", 1, "Shen Chao", "Third son", "shen", shen + " · " + confidence + " · II · orchard",
    "Chao and Tai hear their father’s doubts. When Chou Yan comes looking for Tai near the Wai, Chao tells him where his brother went.");
  member(a, "mei", 1, "Shen Li-Mei", "Daughter", "shen", shen + " · I · after the frost poem",
    "Women observe ninety days of mourning. Tai cannot say with certainty where his sister is. The list gives no birth order for her relative to the three sons.");
  for (const id of ["liu", "tai", "chao", "mei"]) a.link("gao", id, "parent", {
    note: shen + " · Shen Gao is the father of " + a.people.find(p => p.id === id).name + ".",
  });
  member(b, "taizu", 0, "Taizu", "Emperor of Kitai", "kitai", courts,
    "The list names the emperor of Kitai and identifies Cheng-wan as his seventeenth daughter.");
  member(b, "cheng", 1, "Cheng-wan", "White Jade Princess", "kitai", courts + " · " + letter,
    "A daughter of Taizu and one of Sangrama’s wives, Cheng-wan decrees the gift to Shen Tai. Her family ties reach both courts.", { solid: true, aliases: ["White Jade Princess"] });
  member(b, "lion", 1, "Sangrama the Lion", "Ruler of Tagur", "tagur", courts + " · " + letter,
    "Sangrama approves his wife’s gift. Tai expresses wonder that the king knows his name.");
  b.link("taizu", "cheng", "parent", { note: courts + " · Taizu is Cheng-wan’s father." });
  b.marry("cheng", "lion", [], { note: courts + " · Cheng-wan is one of Sangrama’s wives.", color: red, weight: 3 });
  const first = a.layout(), second = b.layout();
  for (const branch of [first, second]) if (branch.crossings.length) throw Error(branch.crossings.join(", "));
  const nodes = first.nodes.concat(second.nodes), edges = first.edges.concat(second.edges);
  const x = id => nodes.find(n => n.id === id).at[0];
  edges.push({ from: "cheng", to: "tai", kind: "bond", via: [[x("cheng"), 649], [x("tai"), 649]],
    label: "The grant", pinLabel: true, note: letter + " · " + grant });
  const words = (x, y, text, size = 25) => ({ text, at: [x, y], size, italic: true });
  const outline = points => "M" + points.map(p => p.join(" ")).join(" L") + " Z";
  const vignettes = [
    { name: "In confidence", ...evidence(confidence, "Gao tells his two younger sons about his misgivings."), marks: [
      words(432, 123, "Whom does the general trust?", 34), words(432, 165, "Only his younger sons hear his doubts."),
    ] },
    { name: "Two courts", ...evidence(courts, "The list identifies the princess by both marriage and descent."), marks: [
      words(1114, 123, "Who gives the horses?", 34), words(1114, 165, "Taizu’s daughter, Sangrama’s wife."),
    ] },
    { name: "At the graves", ...evidence("II · the switchback", "Bytsan sees the three rows where Tai buries the dead of both armies."), marks: [
      { path: times(3, j => times(6, i => outline(arc(112 + 46 * i, 740 + j * 27, 21, 16, 180, 360)))).flat().join(" "), fill: "trim" },
      words(228, 844, "Tai buries the dead of both sides."),
    ] },
    { name: "A grant across the border", ...evidence(letter, grant), marks: [
      words(695, 761, "250 Sardian horses", 44), words(695, 818, "A letter reaches the general’s son.", 28),
      ...horse(1152, 812, { gait: "stand", flip: true, scale: 5.8 }).structures.map(s => ({
        path: outline(s.points.map(pt => pt.map(v => +v.toFixed(1)))), fill: "pen",
      })),
    ] },
  ];
  write("-kin", "The general and the princess",
    "Who trusted the second son? Shen Gao shared his doubts with Tai and Chao. Two years after Gao’s death, a princess from Tai’s own empire rewards his work among the dead with the consent of her husband in Tagur.",
    "Principal Characters and chapters I–II. The sons’ titles give their order. Li-Mei’s place among them remains open. The line across the two families marks a gift.",
    { chart: "genealogy", cartouche: [700, 45], houses, nodes, edges, unions: second.unions, vignettes,
      bands: [
        { id: "shen", label: "The Shen family", kind: "house", left: 34, right: 841, top: 307, bottom: 575 },
        { id: "court", label: "Kitai and Tagur", kind: "house", left: 858, right: 1366, top: 307, bottom: 575 },
      ] });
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
    mark: "card", box: [x - w / 2, y - 38, w, 76], id, title, shape: "plain", tint, size, ...info,
  });
  const tally = times(10, row => times(25, col => {
    const x = 93 + 26 * col + 16 * Math.floor(col / 5), y = 378 + row * 34 + (row >= 5 ? 19 : 0);
    return "M" + (x - 7) + " " + (y + 8) + " V" + y + " C" + (x - 7) + " " + (y - 13) + " " + (x + 7) + " " + (y - 13) + " " + (x + 7) + " " + y + " V" + (y + 8);
  })).flat().join(" ");
  words(890, 94, "What reaches Kuala Nor?", 52, "title");
  words(903, 142, "The White Jade Princess sends word to Shen Tai.", 29);
  rule([[53, 202], [1347, 202]], 2, "gold", "double");
  rule([[835, 233], [835, 794]], 2);
  words(435, 256, "In the decree", 21, "heading", "red");
  caption("decree", 435, 308, 536, "250 Sardian horses", "red", 49, evidence(courts + " · " + letter,
    "Cheng-wan, daughter of Taizu and wife of Sangrama, makes the gift. The king of Tagur approves it. Bytsan wonders what it will mean for a man to travel with so many horses."));
  put({ mark: "shape", path: tally, weight: 4, tint: "red", id: "count", name: "The promised horses",
    ...evidence(letter, "Each sign stands for one horse in the grant. The ten rows let us count them by eye. They say nothing about the position of the horses.") });
  words(435, 773, "Each mark stands for one promised horse.", 25);
  words(1095, 256, "In Tai’s hands", 21, "heading", "teal");
  const roll = "M-94 -52 H87 Q109 -52 109 -31 V35 H89 V55 H-90 Q-107 55 -107 38 V-35 Q-107 -52 -94 -52 Z " +
    "M-87 -52 V29 H89 V-31 Q89 -52 103 -48 M-87 29 Q-106 29 -106 41 M88 35 H109";
  put({ mark: "shape", at: [1095, 347], path: roll, tint: "teal", fill: "paper", weight: 3.2, id: "letter",
    name: "The scroll", ...evidence(letter, grant + " He reads the scroll again while Bytsan considers how to keep him alive.") });
  for (const [i, end] of [1159, 1133, 1164, 1099].entries()) rule([[1030, 318 + 13 * i], [end, 318 + 13 * i]], 3, "teal");
  caption("bytsan", 1095, 453, 390, "Bytsan’s letter", "teal", 35, evidence(letter,
    "The officer leaves the letter with Tai. He expects a posting to Dosmad to put his proposal into effect after Tai leaves the lake."));
  rule([[861, 501], [1341, 501]]);
  words(1095, 549, "The shed from Iron Gate", 21, "heading");
  rule([[943, 603], [976, 603], [976, 706], [1214, 706], [1214, 603], [1247, 603], [1095, 565], [943, 603]], 4, "ink");
  const mount = horse(1095, 705, { scale: 4.6, gait: "stand", flip: true });
  const path = mount.structures.map(s => "M" + s.points.map(p => p.map(v => +v.toFixed(1)).join(" ")).join(" L") + " Z").join(" ");
  put({ mark: "shape", path, fill: "ink", tint: "ink", weight: 2.8, id: "horse", name: "Tai’s horse",
    ...evidence(calls, "The men from Iron Gate make a small shelter for the horse Tai already owns. No herd arrives with the scroll.") });
  words(1095, 768, "Tai’s own horse", 34, "label");
  rule([[53, 808], [1347, 808]], 2, "gold", "double");
  caption("terms", 387, 870, 646, "Tai must claim them in person", "red", 35,
    evidence(terms, condition, [1]));
  words(1054, 882, "The collection date remains open.", 36);
  write("-letter", "The gift on paper", "A man who has one horse can hold a grant for 250. Count the promise on the left, then look at what the rival forts have actually brought to the lake.",
    "Chapters I–II establish the shed and the gift. The tally and scroll are symbols. " + condition,
    { chart: "diagram", archetype: "board", cartouche: [220, 109], subtitle: "A letter and a horse", spec }, [], {}, [novel, publisher]);
}
ledger();
