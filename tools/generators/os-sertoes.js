// node tools/generators/os-sertoes.js [data/os-sertoes[-VIEW]]
// Three readings of Euclides da Cunha. The sketches below take their directions
// from the Portuguese chapters. Neither town in volume-locations fixes a street.
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { group, place, shape, line, ring, box, ribbon, arrow, smooth, rough, times, dice, arch, roof } = require("../kit/shapes");
const { person } = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const { renderThumbSVG, plateLimit } = require("../build");
const { compile } = require("../data");

const companion = "os-sertoes", title = "Os Sertões";
const shared = { companion, title, author: "Euclides da Cunha", category: "Classical & mythic" };
const [earth, people, , , road, walk, end] = require("../../data/plates/sacred.json")[companion].sources.map(s => s[1]);
const criticism = "https://revistarelaciones.colmich.edu.mx/index.php/relaciones/article/view/925/2100";
const paper = "#f8e6bd", clay = "#b15c38", ochre = "#d99d55", earthRed = "#833323";
const slate = "#30414a", water = "#367482", blue = "#225672", red = "#a12617";

function write(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, ...sheet } = make();
  const { spec } = writeSheet(dir, { id, ...shared, ...sheet });
  // The kit checks physical points. Keep their shared names in the editable map.
  if (anchors) {
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  assert(size < plateLimit(world), id);
  console.log(id, size, "bytes");
}

// A Terra II, Do alto da Favella. The wrinkles disappear into low bands
// behind the roofs. An observer on the south ridge looks north.
function panorama() {
  const ridge = (heights, bottom, kind, tint) => {
    const edge = smooth(heights.map((y, i) => [44 + 435 * i / (heights.length - 1), y]), 13);
    return shape([...edge, [479, bottom], [44, bottom]], kind, tint, "horizontal");
  };
  const rnd = dice(1902);
  const tiles = times(4, j => times(9 + j, i => {
    const x = 135 - 9*j + i * 24 + rnd(-5, 5), y = 245 + j*11 + rnd(-3, 3);
    return shape([[x-13, y], [x-5, y-7], [x+11, y-6], [x+15, y+2]], "roof", i % 3 ? clay : ochre);
  }));
  const course = smooth([[46, 234], [76, 277], [210, 305], [382, 304], [443, 270], [423, 237], [477, 224]], 8);
  const ledge = [[44, 320], [88, 310], [126, 337], [167, 343], [210, 385], [274, 411], [370, 429], [479, 433]];
  return group(
    ridge([181, 165, 171, 153, 170, 146, 174, 155, 162, 152, 187], 438, "interior", "#cfbe97"),
    ridge([208, 188, 204, 214, 200, 185, 198, 195, 213], 438, "masonry", "#c79b6a"),
    ridge([242, 230, 233, 221, 226, 234, 228], 438, "interior", "#ebcd91"),
    tiles, shape(ribbon(course, 9, 4), "water", water),
    ridge([350, 342, 357, 329, 321, 332, 310], 438, "foundation", "#bc8957"),
    shape([...rough(ledge, { closed: false, amp: 4 }), [479, 439], [44, 439]], "roof", "#754733", "diagonal"),
    person(146, 341, { scale: 2.15, pose: "stand", dress: "coat", tint: slate }),
  );
}

// Two opposed fronts in an imagined elevation of the square. The distinctive
// pair of towers in O templo must never migrate to the glimpse in Últimos Dias.
function chapel(x, newer) {
  const w = newer ? 116 : 91, h = newer ? 81 : 48;
  const tower = x => group(
    shape(box(x-11, -134, 22, 134), "masonry", paper, "brick"),
    arch(x-5, -123, 10, 26, { tint: slate, style: "pointed" }),
    roof(x-11, -134, 22, 24, { tint: clay, style: "gable" }),
  );
  return place(group(
    shape(box(-w, -h, w, h), "masonry", "#dbb37a", "brick"),
    shape(box(-29, -h, 29, h), "interior", paper),
    roof(-w, -h, w, 19, { tint: clay, style: "hip" }),
    arch(newer ? -24 : -21, -30, 10, 30, { tint: slate, style: "round" }),
    newer && [tower(-36), tower(-3)],
    !newer && [line([[-16, -65], [-16, -85]], 2.5), line([[-24,-78], [-8,-78]], 2.5)],
  ), x, 788, { flip: newer });
}

function square() {
  const bank = smooth([[45,826], [101,842], [226,850], [340,833], [416,822], [474,832]], 14);
  return group(
    line([[44,485], [479,485]], 1.4),
    shape([[44,788], [479,788], ...bank.slice().reverse()], "masonry", "#eac488", "diagonal"),
    shape(ribbon(bank, 12, 8), "water", water, "wave"),
    chapel(167, false), chapel(342, true),
    person(285, 788, { pose: "walk", scale: 1.4 }),
    person(307, 788, { pose: "stand", scale: 1.4 }),
  );
}

// Clay roofs in plan on the return path. Broken outlines mark the rubble
// encountered before the street. The number of houses carries no meaning.
function roofs() {
  const rnd = dice(28);
  function tile(x, y, w, h, angle, broken = false) {
    const r = rnd(0.4, 0.64) * h;
    const edge = [[0, 0], [w, 0], [w, h], [0, h]];
    const gap = [[w*.72, h], [w*.56, h*.63], [w*.4, h*.73], [w*.27, h*.42], [w*.16, h]];
    const walls = broken ? [...edge.slice(0, 3), ...gap, edge[3]] : edge;
    return place(group(
      shape(walls, "masonry", broken ? "#cca374" : "#dbb27a", "diagonal"),
      shape([[0,0], [w,0], [w-6,r], [6,r]], "roof", broken ? "#ab8f6e" : "#b5754e"),
      broken && times(3, i => line([[w*(i+1)/4, 2], [w*(i+1)/4 - 7, h*(0.8+i*0.08)]], 1.1)),
      line([[0,h], [6,r], [w-6,r], [w,h]], 0.85, "wall", 1.8),
    ), x, y, { turn: angle });
  }
  const sides = [575, 665, 759, 995, 1089, 1192, 1285];
  return group(
    sides.flatMap(x => {
      let y = x < 665 ? 317 : 300;
      if (x >= 995) y = 553;
      return times(x < 995 ? 6 : 3, () => {
        const h = rnd(42, 66), a = rnd(-8, 8);
        const clear = x < 995 && y < 477 && y+h > 468 ? Math.max(18, 466 - y) : h;
        const part = tile(x + rnd(-5, 6), y, rnd(64, 79), clear, a);
        y += h + rnd(10, 19);
        return part;
      });
    }),
    // A pair of continuous rooflines flanks the path under the houses.
    times(5, i => tile(994 + i*70, 365 + rnd(-2, 2), 69, 60, 0)),
    times(4, i => tile(993 + i*69, 293, 66, 66, rnd(-4,4))),
    times(3, i => tile(966 + i*90, 111 + rnd(-12, 4), 77, 48, rnd(-11,9), true)),
    times(3, i => tile(1017 + i*96, 226, 68, 43, rnd(-9,9), true)),
  );
}

function fragment(x, y) {
  const broken = [[-63, 0], [-65, -55], [-49, -47], [-40, -76], [-25, -71], [-8, -93],
    [5, -90], [10, -57], [26, -66], [33, -39], [51, -44], [59, -29], [62, 0]];
  return place(group(
    shape(rough(broken, { amp: 3, levels: 1, closed: false }), "masonry", "#bb8a58", "brick"),
    shape([[-25,0],[-25,-58],[-11,-76],[0,-54],[0,0]], "interior", paper),
    arch(-18, -39, 12, 39, { tint: slate, style: "round" }),
    times(7, i => shape(box((i-3)*23, i%2*7-4, 18, 6), "roof", clay)),
  ), x, y);
}

function street() {
  const lane = "The lanes", street = "Rua do Monte Alegre", turn = "The last barricade", houses = "Joined roofs";
  const x = 918, y = 489;
  const anchors = { [lane]: [1310,195], [street]: [x,266], [turn]: [x,y], [houses]: [1257,y] };
  const visits = [
    ["lanes", lane, "Doorways spill over", "The visitors pick their way through ruins. Soldiers have emptied the houses into the lanes. Among the objects lie broken dishes, cradles and little cedar chests."],
    ["street", street, "A straight street", "A left turn brings them onto a street running north to south. Downhill, at the square, they can make out a ruined piece of a church."],
    ["turn", turn, "Where the party turns", "The party stops at a barricade and turns left through the houses. Only the eye reaches the church. The passage leaves open which of the two it is."],
    ["roofs", houses, "Back under one roof", "The return takes the party through houses whose inner walls have come down. Their adjoining clay roofs make a long, dim passage."],
  ].map(([id, place, label, note], i) => ({ id: "walk/" + id, place, label, note,
    locator: "Últimos Dias IV · " + ["Passeio dentro de Canudos", "Rua do Monte Alegre", "Descia-se por ela", "Volvia-se dali"][i], refs: [0] }));
  const via = [[[1216,183], [1160,202], [1080,184], [968,196], [x,196]], [[x,365]], [[1033,y], [1160,y]]];
  const stops = visits.map(v => v.place);
  const passages = stops.slice(1).map((to, i) => ({ from: stops[i], to, directed: true, via: via[i] }));
  const path = [anchors[lane], ...passages.flatMap(p => [...p.via, anchors[p.to]])];
  const scene = group(
    panorama(), square(), roofs(),
    shape(box(x-54, 169, 108, 610), "interior", "#f6dfb4"),
    // Only the sightline continues past the barricade.
    [-1, 1].map(side => shape(box(x + side*50 - 2, y+21, 4, 214), "masonry", ochre)),
    shape(box(x-69, y+19, 138, 14), "roof", slate, "cross"),
    times(10, i => line([[x-60+13*i, y+15], [x-60+13*i, y+38]], 2)),
    times(11, i => shape(ring(x,y+47+i*19,5.2,5.2,12), "roof", blue)),
    fragment(x, 843),
    shape(ribbon(path, 14), "roof", red),
    shape(arrow([[x,350], [x,414]], { tail: 13, neck: 13, head: 36, length: 24 }), "roof", red),
    shape(arrow([[1092,y], [1164,y]], { tail: 13, neck: 13, head: 36, length: 24 }), "roof", red),
    shape(arrow([[1132,196], [1078,184]], { tail: 11, neck: 11, head: 30, length: 17 }), "roof", red),
    stops.map(name => group(shape(ring(...anchors[name], name === turn ? 23 : 12), "roof", red),
      shape(ring(...anchors[name], name === turn ? 14 : 6), "interior", paper))),
    // Key at the foot of the plan.
    shape(box(578,853,74,11), "roof", red),
    times(5, i => shape(ring(1112+i*17,859,5,5,12), "roof", blue)),
  );
  const label = (x, y, size = 18, kind = "chamber") => [x, y, 0, size, kind];
  const settlements = Object.fromEntries(Object.entries(anchors).map(([name, at], i) => [name, {
    at, major: true, kind: "illustrated", offset: [[-10,-54], [-76,2], [-81,5], [-8,46]][i],
  }]));
  return {
    anchors, name: "Short of the square", sources: [earth, people, walk],
    note: "How far into Canudos can the eye travel after the walkers stop? Only the dots reach the church fragment. In A Terra II the hills look smooth from Favella. O Homem V places two churches across a low square by the river. In Últimos Dias IV one damaged wall comes into view, but the walkers turn away. The scenes are schematic. The compass belongs to the street alone.",
    geography: { chart: "land", survey: true, climate: "none", allEstimated: true, panels: { x: [519] },
      compass: [609,146] },
    scene, land: {},
    places: {
      settlements, titles: {
        "From Favella": label(261, 74, 31),
        "Distance smooths the hills": label(261, 115, 18, "warning"),
        "Canudos": label(267, 210, 21),
        "A Terra II": label(262, 464, 16),
        "The low square": label(261, 540, 30),
        "O Homem V · O templo": label(261, 580, 18),
        "Old church": label(120, 676),
        "New church": label(400, 601),
        "Vaza-Barris": label(264, 886, 22, "river"),
        "28 September": label(938, 69, 33),
        "Últimos Dias IV": label(1230,70,18),
        "Downhill": label(749, 768, 20, "warning"),
        "Church fragment": label(1110, 808, 19),
        "They turn left": label(1125, 463, 22, "warning"),
        "On foot": label(730,865,20),
        "In sight": label(1268,865,20),
        "Canudos · schematic views": label(942,917,17),
      }, regions: { "From Favella": [18,18,497,459], "The square": [18,482,497,459], "The walk": [522,18,856,919] },
    }, passages,
    books: [{ title, sources: [walk],
      limits: "The street descends south. The walkers’ left is east, to the right on this plan. Building shapes, lanes, the barricade and the path under the roofs are sketches. The drawing follows the return only as far as the joined roofs. Favella and Favela name one hill.",
      routes: [{ name: "The visitors", time: "28 September", stops, major: true, tint: red,
        note: "Últimos Dias IV · The commanders and their staffs turn off Rua do Monte Alegre before the square.", refs: [0], visits }] }],
  };
}

write("", street);

// The opening of O cadáver do Conselheiro actually turns the page back to
// dawn. Keep the return in readingOrder even if story and text are compared.
function timeline() {
  const sources = [walk, end, criticism], events = [];
  const tracks = [
    ["ground", "On the ground", "How far they get", earthRed],
    ["sight", "The eye", "What comes into view", blue],
    ["voice", "The account", "What can be told", "#366143"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const route = "Passeio dentro de Canudos", last = "Canudos não se rendeu", body = "O cadáver do Conselheiro";
  // Axis ticks are local to each passage. The work index orders both
  // passages together, so their scene numbers must increase across the break.
  const span = 6;
  function add(id, segment, t, track, name, kind, locator, note, refs = [segment === "walk" ? 0 : 1]) {
    const chapter = segment === "walk" ? "IV" : "VI";
    const date = segment === "walk" ? "28 September" : t === 1 ? "Days 3 and 4" :
      t === 2 ? "Day 5 · dusk" : t === 3 ? "Day 6 · dawn" : "Day 6";
    events.push({ id, segment, t: segment === "end" ? t + span : t, track, name, kind, date, major: true, readingOrder: events.length + 1,
      locator: "Últimos Dias " + chapter + " · " + locator, note, refs, books: [title] });
  }
  add("quiet", "walk", 1, "voice", "It seems over", "milestone", route + " · 28 de setembro",
    "The guns salute the holiday. Nobody answers them. The narrator already calls this the end.");
  add("gully", "walk", 1, "ground", "Down the gully", "milestone", route + " · A 28",
    "The commanders and their staffs follow the heights, turn left and descend a twisting gully to the first houses.");
  add("ruins", "walk", 2, "sight", "Cedar chests", "discovery", route + " · A soldadesca",
    "The soldiers have thrown belongings into the lanes. The list runs from chests and cradles to torn prayer books and broken crucifixes.");
  add("sentry", "walk", 2, "voice", "A whispered warning", "revelation", route + " · uma sentinela",
    "A sentry says to be careful. He places the enemy just the other side of the palisade.");
  add("street", "walk", 3, "ground", "Monte Alegre", "milestone", route + " · Transcorridos quinhentos metros",
    "After the narrow lanes the party suddenly has a straight street all the way down to the square.");
  add("glimpse", "walk", 3, "sight", "A broken wall", "discovery", route + " · Descia-se por ela",
    "A ruined part of a church is visible at the end of the street. The passage gives too little detail to say which church it is.");
  add("stop", "walk", 4, "ground", "The barricade", "divergence", route + " · Descia-se por ela",
    "The party can go no farther down the street. The residents still hold the ground ahead and to the right.");
  add("children", "walk", 4, "voice", "Children’s voices", "discovery", route + " · Ouvia-se",
    "What comes through the earthen walls is sound. Among the whispers and the scrape of furniture the visitors hear children laughing and crying.");
  add("turn", "walk", 5, "ground", "Left through houses", "milestone", route + " · Volvia-se dali",
    "They return through the houses. The interior walls have come down but the clay roofs run almost continuously overhead.");
  add("daylight", "walk", 5, "sight", "A glint of daylight", "discovery", route + " · daquela espécie de túnel",
    "The church disappears from the account. Far down the tunnel of houses the party can barely make out the light of day.");
  add("silence", "end", 1, "voice", "Days beyond telling", "milestone", "O fim · opening",
    "The narrator declares himself unable to tell what happened on the third and fourth. He immediately turns to what some soldiers saw.");
  add("redoubt", "end", 1, "sight", "By the new church", "discovery", "O fim · último reduto",
    "Soldiers glimpse the last defenders beside the new church. This later passage names a church. It cannot identify the fragment seen on 28 September.");
  add("fall", "end", 2, "ground", "Canudos falls", "battle", last + " · ao entardecer",
    "Da Cunha places the deaths of the last defenders at dusk on the fifth. He insists that the settlement never surrendered.");
  add("refusal", "end", 2, "voice", "The last moments", "milestone", last + " · Forremo-nos",
    "The narrator gives the number of defenders and then declines to describe their last moments.");
  add("destruction", "end", 5, "ground", "Demolition", "milestone", last + " · No dia 6",
    "Da Cunha separates the fall on the fifth from the completion of the destruction on the sixth, when the houses come down.");
  add("count", "end", 5, "voice", "The house count", "revelation", last + " · No dia 6 · Casas Mendoza, Canudos revisitado",
    "Da Cunha reports 5,200 houses. Casas Mendoza cites Nogueira on a notebook estimate of 2,000. Neither figure counts people.", [1,2]);
  add("dawn", "end", 3, "ground", "A prisoner’s lead", "discovery", body + " · Antes",
    "Having told of the destruction, the narrator returns to dawn on the sixth. A prisoner directs a commission to Conselheiro’s body.");
  add("photograph", "end", 4, "sight", "The photograph", "milestone", body + " · Fotografaram-no",
    "The body is hard to recognize even for those who knew Conselheiro. A photograph follows the exhumation.");
  add("identity", "end", 4, "voice", "Identity in writing", "milestone", body + " · lavrou-se uma ata",
    "An official written record follows the photograph. Its purpose is to convince the country that Conselheiro is dead.");
  const links = [
    { from: "glimpse", to: "redoubt", kind: "foreshadow", label: "Which church?", certainty: "inferred",
      note: "Read the two glimpses together. Only the soldiers’ later view places the defenders beside a named church.",
      locator: "Últimos Dias IV · Rua do Monte Alegre and VI · O fim", refs: [0,1], books: [title] },
    { from: "count", to: "dawn", kind: "retrograde", label: "Earlier that day",
      note: "The house count closes one section. The first word of the next, Antes, sends us back to dawn.",
      locator: "Últimos Dias VI · Canudos não se rendeu and O cadáver do Conselheiro", refs: [1], books: [title] },
  ];
  const ticks = [["28 Sept.", "Lanes", "Street", "Halt", "Return"], ["3 and 4", "5 · dusk", "6 · dawn", "Identity", "6 · ruins"]]
    .flatMap((row, i) => row.map((label, j) => ({ t: i * span + j + 1, label, major: true, segment: i ? "end" : "walk" })));
  const chronology = {
    basis: "Últimos Dias IV follows the walk of 28 September. After the break, VI gives the fall on the fifth and the destruction on the sixth. Spacing follows scenes within each passage.",
    uncertainty: "The last days keep the chapter’s day numbers. The commission finds the body at dawn before the destruction ends. The photograph and written record follow the discovery. Their position relative to the last demolition is uncertain.",
    travel: "Switch to passage order. The count of houses now comes before the discovery of the body, as it does on the page.",
    refs: [0,1],
  };
  return {
    name: "Back to dawn", sources,
    note: "On the walk the visitors can see farther than they can go. At the end the narrator tells us which moments he cannot describe, then gives a precise count of houses.",
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [700,42], calendar: "Últimos Dias · scenes in IV and VI",
      tracks, events, links, chronology, axis: { ticks },
      annotations: [
        { at: [223,188], width: 270, title: "Where the street leads", text: "IV · The lanes force detours. On Rua do Monte Alegre, the first straight street, the party has to turn away." },
        { at: [306,594], width: 275, title: "A church", text: "IV · Downhill the visitors see a piece of ruined wall. The passage leaves the church unnamed." },
        { at: [802,594], width: 275, title: "The new church", text: "VI · Soldiers look into the last redoubt. Only here does the narrator specify which church stands beside it." },
        { at: [929,858], width: 287, title: "Back to dawn", text: "VI · After the house count, the word Antes takes us back to the discovery of the body. Try passage order." },
      ],
      scale: { unit: "scene", xLeft: 154, xRight: 1356, breakGap: 30,
        segments: ["walk", "end"].map((id, i) => ({ id, t0: i * span, t1: (i + 1) * span, mode: "linear", breakAfter: !i })) },
      dynamic: { defaultProjection: "story", projections: ["story", "reading"], bookOrder: [title], timeUnit: "Scene",
        presets: [
          { id: "sequence", label: "By scene", projection: "story" },
          { id: "passages", label: "Passage order", projection: "reading" },
          { id: "view", label: "The two glimpses", projection: "story", trackIds: ["sight"] },
        ] },
    },
    books: [{ title, sources, limits: "Últimos Dias IV and VI. The order of the passages differs from the order of the events. Carlos Alberto Casas Mendoza cites the notebook estimate through Ataliba Nogueira.",
      routes: [{ name: "The narrator", stops: events.map(e => e.name), refs: [0,1,2],
        note: "In Últimos Dias IV and VI the narrator moves from a walk to the last defenders, the count of houses and the earlier discovery of the body. The alternative house estimate comes through Casas Mendoza." }] }],
  };
}

write("-timeline", timeline);

// The mission reaches the square. The September party sees down to it.
// Between the two accounts, the wounded discover how a view of Monte Santo
// can promise more than the town affords. Only the camp gets a stay bar.
function itinerary() {
  const name = "Who reaches the square?", sources = [people, road, walk];
  const travelers = [
    ["friar", "The mission", earthRed, "O Homem V · In May 1895 the Capuchin and his companions descend to the square."],
    ["wounded", "The wounded", blue, "Quarta Expedição VI · The sick and wounded leave in groups. Their journeys take different lengths of time."],
    ["party", "The visitors", "#2b6144", "Últimos Dias IV · A party of officers sees a broken part of a church on 28 September."],
  ].map(([id, name, color, note]) => ({ id, name, color, note }));
  const panels = [
    { id: "descent", label: "May 1895", unit: "step" },
    { id: "escape", label: "Outward", unit: "step" },
    { id: "camp", label: "In town", unit: "night" },
    { id: "crossing", label: "To the train", unit: "step" },
    { id: "walk", label: "28 September", unit: "step" },
  ];
  const stations = [
    ["Church square", "At the foot of the street"],
    ["First houses", "Inside Canudos"],
    ["Vaza-Barris", "River crossing"],
    ["Favela", "The height"],
    ["Juá", "A fork in three roads"],
    ["Caldeirão Grande", "The farm"],
    ["Monte Santo", "The tamarind tree"],
    ["Quirinquinquá", "Granite outcrop"],
    ["Cansanção", "A dusty hamlet"],
    ["Serra Branca", "Palms"],
    ["Jacurici", "Water holes"],
    ["Queimadas", "The railway"],
    ["The lanes", "Household objects"],
    ["Monte Alegre", "The straight street"],
    ["Barricade", "The limit of the walk"],
  ].map(([name, sublabel], i) => ({ id: "place-" + (i+1), name, sublabel, row: i+1 }));
  const samples = [], legs = [];
  function stop(panel, id, row, label, kind, section, note) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const ref = panel === 0 ? 0 : panel === 4 ? 2 : 1;
    const chapter = ["O Homem V", "Quarta Expedição VI", "Últimos Dias IV"][ref];
    const station = stations[row-1], travelerId = travelers[ref].id;
    const prev = samples.at(-1);
    const position = kind === "dwell" ? 0 : prev?.panelId !== panelId ? 1 :
      prev.position + (id === "fragment" ? 0 : 1);
    const citation = { locator: chapter + " · " + section, note, refs: [ref], books: [title] };
    const sample = { id, place: station.name, label, kind, stationId: station.id, row, order: samples.length+1,
      position, panelId, clock, unit, travelerId, evidence: "primary", ...citation };
    if (kind === "dwell") sample.end = 1;
    if (!station.note) station.note = citation.locator + " · " + note;
    if (prev?.travelerId === travelerId) legs.push({ from: prev.id, to: id, ...citation });
    samples.push(sample);
  }
  const mission = "Uma missão abortada", departure = "Pelas estradas. Os feridos";
  const junction = "Os mais ditosos", crossing = "Eram mais dezesseis léguas", stroll = "Passeio dentro de Canudos";
  stop(0, "spur", 4, "The spur", "departure", mission,
    "One morning in May 1895 a Capuchin appears with two companions on a spur of Favela. He looks down before beginning the descent.");
  stop(0, "river", 3, "Across the river", "stop", mission,
    "The friar crosses the river with Frei Caetano and the vicar of Cumbe. The earlier description places the low square by the Vaza-Barris.");
  stop(0, "first", 2, "First houses", "stop", mission,
    "The first houses come after the crossing. The party advances into Canudos.");
  stop(0, "reached", 1, "Into the crowd", "arrival", mission,
    "Frei João Evangelista reaches the crowded square and passes the chapel door. This is the earlier visit that actually takes us there.");
  stop(1, "leaving", 4, "Groups disperse", "departure", departure,
    "The wounded leave Favela in successive groups. Some go in hammocks or on horseback. Most walk. Travellers who start together separate along the road.");
  stop(1, "jua", 5, "Three ways", "stop", junction,
    "Only the more fortunate reach Juá in four days. At this junction the roads lead to Rosário, Monte Santo and Calumbi.");
  stop(1, "farm", 6, "A day farther", "stop", junction,
    "Another day on the road brings those travellers to the farm. Da Cunha gives a duration for the journey to it.");
  stop(1, "promise", 7, "The white chapel", "sighting", "Ao outro dia prosseguiam",
    "The next day, two hours into their walk, the travellers see Monte Santo from a distance. The white chapel seems to beckon.");
  stop(1, "arrival", 7, "Little shelter", "arrival", "Ao alcançarem-na",
    "On arrival the travellers find the town almost deserted. They avoid the abandoned houses.");
  stop(2, "night", 7, "Under the tree", "dwell", "Os caminhantes ao chegarem",
    "The travellers camp in the square, competing for shade beneath an old tamarind. They leave early the next day. The bar counts this one night.");
  stop(3, "granite", 8, "Two houses", "stop", crossing,
    "The onward journey passes water holes. Da Cunha describes two houses and tall cacti on a hump of exposed granite.");
  stop(3, "dust", 9, "Dust", "stop", crossing,
    "The account names a handful of houses in the dust. The length of the pause here goes unrecorded.");
  stop(3, "palms", 10, "Shade", "stop", crossing,
    "Serra Branca looks festive under the palms. The travellers still have Jacurici ahead.");
  stop(3, "pools", 11, "By the pools", "stop", crossing,
    "The passage names Jacurici among the stops near water. Six or eight days describe the crossing from Monte Santo as a whole.");
  stop(3, "rail", 12, "To the trains", "arrival", "Incêndios · Chegavam a Queimadas",
    "The travellers arrive separately, exhausted, and crowd onto the trains. The account also describes attacks on households along the way.");
  stop(4, "lane", 13, "Debris", "stop", stroll,
    "The commanders and their staffs pick their way through scattered household objects. The date is 28 September.");
  stop(4, "street", 14, "Downhill", "stop", stroll + " · Rua do Monte Alegre",
    "A left turn brings the party to the straight street that runs down to the square.");
  stop(4, "barrier", 15, "No farther", "stop", stroll + " · Descia-se por ela",
    "The party halts at a barricade. The visitors turn left through the houses to return. The street continues downhill.");
  stop(4, "fragment", 1, "Only a glimpse", "sighting", stroll + " · Descia-se por ela",
    "Only the eye reaches the square. From the street the party sees part of a damaged church.");
  return {
    name, sources,
    note: "The Capuchin reaches the square. The September visitors see only a ruined part of a church. In between, the wounded see a white chapel at Monte Santo before they discover how little shelter the town can offer.",
    geography: { chart: "diagram", archetype: "itinerary", kicker: "Os Sertões · Canudos",
      subtitle: "A descent, a retreat and a glimpse", edition: "Euclides da Cunha · 1902",
      spec: { title: name, work: title, ordinate: "stop-sequence", panels, travelers, stations, samples, legs,
        notes: ["O Homem V · The mission crosses the square.", "Últimos Dias IV · The party turns away."],
        colophon: "The columns start afresh. Only the night at Monte Santo measures a stay." } },
    books: [{ title, sources, routes: [],
      limits: "The three parties travel at different times. Steps order scenes within each passage. The outward account gives the time to Juá for only some travellers and leaves later stages uneven." }],
  };
}

write("-itinerary", itinerary);
