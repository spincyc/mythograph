// node tools/generators/early-novels.js [data/early-novels-VIEW]
// Two different scales of movement through an institution.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { writeSheet, writeJSON } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { fitProjection, project } = require("../fit-projection");
const plates = require("../../data/plates/stephenson.json");
const locations = require("../../data/volume-locations.json").zodiac;

const group = "early-novels", ride = group + "-zodiac";
const U = "The Big U", Z = "Zodiac";
const [sample, transcription, index] = plates["the-big-u"].sources.map(([credit, url]) => url || credit);
const [grove] = plates.zodiac.sources[0].slice(1);
const red = "#b04b2d", blue = "#416470", gold = "#b68238", paper = "#efdfba";
const { line, box, shape, times, ring } = K;

function write({ id, title, name, sources, note, limits, geography, routes = [], anchors, ...rest }) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  // The kit checks web links. Also retain the printed citation, in order,
  // where the chronology cites a passage with no public link.
  const { spec } = writeSheet(dir, {
    id, name, title, category: "Science fiction", author: "Neal Stephenson",
    companion: group, preview: [0, 0, 1400, 960], note,
    sources: sources.filter(s => s.startsWith("https://")), geography: { ...geography, sources },
    books: [{ title, sources, limits, routes }], ...rest,
  });
  if (anchors) {
    // Restore symbolic points after the kit checks literal coordinates.
    const at = p => Object.keys(anchors).find(key => anchors[key] === p) || p;
    const settlements = Object.fromEntries(Object.entries(rest.places.settlements)
      .map(([name, spot]) => [name, { ...spot, at: at(spot.at) }]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), { ...rest.places, settlements });
    writeJSON(path.join(dir, "passages.json"), rest.passages.map(p => ({ ...p, via: p.via.map(at) })));
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes < plateLimit(world), id);
  console.log(id, bytes, plateLimit(world));
}

function walk(name, note, refs, visits) {
  return { name, major: true, tint: red, note, refs, stops: visits.map(v => v.place), visits };
}
function visit(id, place, label, locator, note, links, refs = [0]) {
  return { id, place, label, locator, note, refs, links: links.map(([label, hash]) => ({ label, hash })) };
}
const leg = (from, to, ...via) => ({ from, to, via, directed: true });
const spot = (at, ...offset) => ({ at, offset, major: true });
const caption = (x, y, size, kind = "chamber", angle = 0) => ({ at: [x, y], size, kind, angle });
const cross = (a, w) => [[-w,-a],[w,-a],[w,-w],[a,-w],[a,w],[w,w],[w,a],[-w,a],[-w,w],[-a,w],[-a,-w],[-w,-w]];
const survey = { chart: "land", survey: true, climate: "none" };
const sept = "First semester · September · ";
const toTime = (id, event) => "#" + id + "-timeline?event=" + event;

function plex() {
  // The roof in plan. No assignment of a letter to a compass point.
  const x = 134, y = 150, side = 660, c = x + side / 2, mid = y + side / 2;
  const door = c + 126, gutter = 64, east = x + side + gutter;
  const a = {
    north: [door, y], out: [door, y - gutter], ne: [east, y - gutter],
    east: [east, mid], se: [east, y + side + gutter],
    around: [door, y + side + gutter], south: [door, y + side],
  };
  const plan = [
    shape(box(x, y, side, side), "masonry", "#d0bb95", "diagonal"),
    shape(box(x + 11, y + 11, side - 22, side - 22), "cutaway", paper),
    // Three block intervals, shown on a dimension line rather than as streets.
    line([[x - 51, y], [x - 51, y + side]], 1.7),
    times(4, i => line([[x - 61, y + side * i / 3], [x - 41, y + side * i / 3]], 2.2)),
    times(9, i => {
      if (i === 4) return null;
      const px = x + 94 + (i % 3) * (side / 2 - 94), py = y + 94 + Math.floor(i / 3) * (side / 2 - 94);
      return K.place(K.group(
        shape(cross(76, 20), "foundation", blue),
        shape(cross(69, 13), "roof", "#7b9b9c", "horizontal"),
        shape(box(-13, -13, 26, 26), "interior", paper),
        [0, 90, 180, 270].map(turn => K.place(line([[0, 18], [0, 64]], 1, "guide", 1.5), 0, 0, { turn })),
      ), px, py);
    }),
    // At full extent the two right angles matter more than a line indoors.
    shape(K.ribbon(Object.values(a), 12, 12), "roof", red),
    [[east, mid - 90, 0], [708, y - gutter, -90], [708, y + side + gutter, 90]]
      .map(([px, py, turn]) => K.place(shape([[-19,-18],[0,13],[19,-18]], "roof", red), px, py, { turn })),
    [y, y + side].map(py => shape(box(door - 16, py - 6, 32, 12), "metal", gold)),
    [mid - 80, mid + 75].map(py => line([[c - 135, py], [c + 135, py]], 1.3)),
  ];
  // A section through one of the eight. Only the number of storeys is scaled.
  const top = 222, pitch = 17, deck = top + 25 * pitch, grade = deck + 6 * pitch, bottom = grade + 3 * pitch;
  const section = [
    line([[937, 145], [937, 900]], 1, "guide"),
    shape(box(1003, top, 148, deck - top), "masonry", "#8ba4a0"),
    shape(box(1050, top, 54, deck - top), "foundation", blue, "diagonal"),
    times(25, i => {
      const py = top + i * pitch;
      return [line([[1003, py], [1151, py]], i % 5 === 0 ? 2 : 0.9),
        [1008, 1110].map(px => shape(box(px, py + 5, 36, 7), "glass", "#dfcfab"))];
    }),
    shape(box(962, deck, 230, grade - deck), "masonry", "#c49051"),
    shape(box(962, grade, 230, bottom - grade), "foundation", "#836548", "diagonal"),
    times(10, i => line([[962, deck + i * pitch], [1192, deck + i * pitch]], i % 3 ? 0.9 : 1.7)),
    line([[949, grade], [1350, grade]], 2.8),
    [[top, deck, 1170], [deck, grade, 1205], [grade, bottom, 1205]].map(([y1, y2, px]) =>
      line([[px, y1], [px + 9, y1], [px + 9, y2], [px, y2]], 1.4)),
  ];
  const visits = [
    visit("casimir/north", "North exits", "Out through the north", sept + "the exits",
      "Casimir Radon, a junior physics transfer, wants D Tower. A crowd at the elevators and locked doors in the stairwell send him outside.",
      [["Why the stairs fail", toTime(group, "locked")]]),
    visit("casimir/east", "East face", "Around the east face", sept + "outside the Plex",
      "The long wall gives the scale of his walk. Three blocks separate the north and south sides. The roof stays out of his sight.",
      [["What lives on the roof", toTime(group, "roof")]]),
    visit("casimir/south", "South entrance", "Back indoors", sept + "the south entrance",
      "Casimir comes in on the opposite side. His destination gives the detour its point, but this walk ends at the door.",
      [["Who later holds D Tower", "#" + group + "-towers?item=gasf"]]),
  ];
  write({
    id: group, title: U, name: "Outside the Plex", sources: [sample],
    note: "September puts eight housing towers around a square base. Read the cross shapes from above and the single tower at right in section. Each of the four wings runs 160 feet. The outline follows Casimir from north to south along the east face. Door positions and proportions are schematic.",
    limits: "First semester, September. D Tower is the goal. The walk fixes no tower letters on the plan or route through the interior. The separate mention of the Administration Bloc leaves its size open.",
    geography: { ...survey, cartouche: [1132, 80], compass: [100, 96] },
    anchors: a, scene: K.group(plan, section),
    places: {
      settlements: { "North exits": spot(a.north, -20, -25), "East face": spot(a.east, 18, 6), "South entrance": spot(a.south, -20, 35) },
      titles: {
        "Three blocks": caption(57, mid, 20, "tier", -90), "September": caption(c, mid - 105, 19, "tier"),
        "Bound for D Tower": caption(c, mid - 27, 31), "Crowded elevators": caption(c, mid + 14, 21, "warning"),
        "Locked stair doors": caption(c, mid + 48, 21, "warning"), "Eight residences": caption(c, mid + 115, 18, "tier"),
        "25 storeys": caption(1265, 419, 24),
        "Four wings": caption(1265, 486, 19), "160 ft each": caption(1265, 517, 19),
        "6 above": caption(1282, 705, 22), "3 below": caption(1282, 786, 22),
        "One tower and base in section": caption(1150, 861, 20),
      },
    },
    routes: [walk("Casimir Radon", "September · The north exits offer a way to the south entrance when the elevators and stairs fail him.", [0], visits)],
    passages: [leg("North exits", "East face", a.out, [door + 26, a.out[1]], [east - 26, a.ne[1]], a.ne,
      [east, a.ne[1] + 26]), leg("East face", "South entrance", [east, a.se[1] - 26],
      a.se, [east - 26, a.se[1]], [door + 26, a.around[1]], a.around)],
  });
}
plex();

const track = (id, label, sublabel, tint) => ({ id, label, sublabel, tint, kind: "thread" });
const tick = (t, label, segment) => ({ t, label, segment, major: true });
const scale = (id, n, unit) => ({ unit, segments: [{ id, mode: "linear", t0: 0, t1: n + 1, weight: 1 }] });
function series(title, rows) {
  return rows.map(([id, track, name, locator, note, ref = 0, kind = "milestone"], i) =>
    ({ id, track, name, locator, note, refs: [ref], kind, major: true, readingOrder: i + 1, books: [title] }));
}
const page = p => "Steve’s The Big U Page · reader’s index, p. " + p;
function semester() {
  const events = series(U, [
    ["line", "student", "Two strangers", sept + "registration line and Monitor caption",
      "Sarah Jane Johnson, the student president, waits with Casimir. He gives his year as junior and his subject as physics."],
    ["goal", "building", "D Tower", sept + "the housing towers",
      "Casimir has a letter to aim for among eight residences. Each rises twenty-five storeys above the base."],
    ["crowd", "student", "Crowded lifts", sept + "the elevators",
      "The wait looks long enough to make the stairs worth trying."],
    ["locked", "student", "Locked doors", sept + "the stairwell",
      "A different obstacle rules out Casimir’s next choice. The doors block the way through.", 0, "divergence"],
    ["north", "student", "North exits", sept + "the north side",
      "The transfer student steps outside to get across the university."],
    ["roof", "building", "Tar City", sept + "the exterior walk, roof description",
      "While Casimir walks below, the narrator describes rats and roaches up on the roof. Casimir cannot see them from here.", 1, "revelation"],
    ["south", "student", "South entrance", sept + "after the east face",
      "Casimir reenters on the far side. The walk supplies no indoor shortcut."],
    ["pipes", "building", "E Tower’s pipes", page(137),
      "In the reader’s account Klein targets Fenrick. Shared plumbing spreads the effects of the prank through E Tower.", 2],
    ["rats", "below", "Rats at a junction", "January · Virgil in the tunnels, junction",
      "Virgil encounters rats underground. Nothing here identifies them with the animals the narrator described in September.", 1, "discovery"],
    ["bats", "below", "Bats overhead", "January · tunnel chase, side passage",
      "The side passage brings Virgil under bats. The change of scene gives us a second encounter.", 1, "discovery"],
    ["party", "student", "Project Spike", page(201),
      "At Bud’s party, according to the reader’s index, Virgil asks Casimir about Project Spike.", 2],
    ["partition", "building", "Who holds D?", page(271),
      "By the division described in the reader’s index GASF holds D. Casimir’s destination has become a political stake.", 2, "revelation"],
  ]).map(e => ({ ...e, t: e.readingOrder, segment: "scenes" }));
  const refs = [0, 1, 2];
  write({
    id: group + "-timeline", title: U, name: "D Tower, twice", sources: [sample, transcription, index],
    note: "D Tower first matters to one student. By the later division of the Plex, holding it matters to a faction. Along the way, compare what the narrator knows about the roof with what Virgil finds below.",
    limits: "The September sample fixes Casimir’s obstacles. The roof and tunnel accounts follow an unofficial transcription of uncertain edition. The later page numbers belong to a reader’s index.",
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [700, 44], calendar: "Scenes in reading order",
      chronology: {
        basis: "September’s walk opens the sequence. The roof description interrupts the detour. The reader’s index places the prank after finals and the division of the towers much later.",
        travel: "Follow Casimir down to the street, then compare Tar City above him with Virgil’s January encounters below.",
        uncertainty: "Spacing counts selected passages. The roof description dates no sighting by Casimir. The unofficial transcription leaves the edition uncertain and the index supplies page references for its own copy.", refs,
      },
      tracks: [track("student", "Casimir", "Access", red), track("building", "Plex", "Above ground", blue),
        track("below", "Virgil", "Underground", "#73502f")],
      scale: { ...scale("scenes", events.length - 0.4, "scene"), xLeft: 159, xRight: 1360 },
      axis: { ticks: [[1, "September"], [4, "Stairwell"], [6, "Outside"], [8, "After finals"], [9, "January"],
        [11, "Party"], [12, "Division"]].map(([t, label]) => tick(t, label, "scenes")) },
      events,
      links: [
        { from: "crowd", to: "locked", kind: "causal", locator: sept + "elevators and stairwell",
          books: [U], refs: [0], note: "The crowd at the elevators sends Casimir to the stairs." },
        { from: "locked", to: "north", kind: "causal", locator: sept + "stairs and exits",
          books: [U], refs: [0], note: "After the locked doors, Casimir tries going outside." },
        { from: "north", to: "south", kind: "causal", curve: -127, label: "Around the east face",
          books: [U], refs: [0], locator: sept + "walk outside", note: "Casimir gets to the far entrance by walking around the building." },
        { from: "goal", to: "partition", kind: "foreshadow", certainty: "inferred",
          via: [[392, 461], [1220, 461]], label: "The same D Tower", books: [U], refs: [0, 2],
          locator: sept + "the elevators · " + page(271),
          note: "The place Casimir needs to reach in September becomes one of the prizes in the struggle for control." },
        { from: "roof", to: "rats", kind: "foreshadow", certainty: "inferred", label: "Rats above and below",
          books: [U], refs: [1], locator: "September · exterior walk · January · tunnel junction",
          note: "The rooftop animals anticipate Virgil’s encounter. No account traces their movement underground." },
      ],
    },
    routes: [{ name: "From registration to division", refs, stops: events.map(e => e.name),
      note: "Read from September’s registration line through Virgil’s January chase to the later division of the towers." }],
  });
}
semester();

const text = (x, y, text, size, style = "label", tint = "ink") => ({ mark: "text", at: [x, y], text, size, style, tint });
const rule = (points, tint = "ink", weight = 1, line = "solid") => ({ mark: "rule", points, tint, weight, line });
const claim = (id, name, locator, note, refs = [0]) => ({ id, name, locator, note, refs });
const card = (box, title, text, size, tint, shape, source) => ({ mark: "card", box, title, text, size, tint, shape, ...source });

function towers() {
  const spec = [
    text(885, 76, "September   ·   student housing", 17, "heading"),
    text(885, 140, "Which tower is D?", 51, "title", "red"),
    card([60, 237, 336, 103], "Administration Bloc", "A name in the account", 28, "ink", "plain",
      claim("bloc", "Administration Bloc", sept + "the base and eight towers",
        "The description identifies the Administration Bloc separately. Its name alone tells us too little to set aside a whole tower for it.")),
    card([531, 216, 264, 121], "Casimir’s goal", "He wants D Tower", 30, "red", "round",
      claim("goal", "Casimir’s destination", sept + "the crowded lifts",
        "Casimir’s first problem is getting across the building. D Tower is the residence he wants to reach.")),
    card([970, 237, 355, 103], "Eight residences", "Four wings apiece", 29, "teal", "plain",
      claim("eight", "How to count the towers", sept + "the Plex in plan",
        "The account places towers at the corners and sides of the base. Count the crosses below by holder. Their order gives no bearings.")),
    rule([[54, 401], [524, 401]]), rule([[851, 401], [1346, 401]]),
    text(690, 406, "Later in the novel", 18, "heading"),
    text(700, 471, "Who holds D?", 44, "title", "red"),
  ];
  // The group widths count towers. There is no implied campus geography.
  const holdings = [
    ["admin", "Administration", ["B", "C"], "blue", "The index gives B and C to the administration. This later occupation cannot settle where the Administration Bloc stood in September."],
    ["gasf", "GASF", ["D"], "red", "The reader’s index puts D Tower in GASF hands. It supplies no transfer from Casimir."],
    ["axis", "SUB Axis", ["E", "F"], "teal", "SUB Axis holds both E and F in this account. The earlier plumbing prank affected E."],
    ["tug", "TUG", ["", "", ""], "gold", "The index assigns the remaining three towers to TUG. Their letters are left open here."],
  ];
  let n = 0;
  for (const [id, name, letters, tint, note] of holdings) {
    const start = 140 + n * 160, end = start + (letters.length - 1) * 160, middle = (start + end) / 2;
    for (const letter of letters) {
      const x = 140 + 160 * n++;
      spec.push({ mark: "shape", points: [...cross(65, 21), [-21,-65]], at: [x, 580], tint, fill: tint, weight: 2 });
      if (letter) spec.push(text(x, 590, letter, 30, "title", tint));
    }
    spec.push(rule([[start - 61, 665], [start - 61, 680], [end + 61, 680], [end + 61, 665]], tint, 2.3),
      card([middle - (end - start) / 2 - 75, 703, end - start + 150, 89], name,
        ["", "One tower", "Two towers", "Three towers"][letters.length], 26, tint, "round",
        claim(id, name, page(271), note, [1])));
  }
  spec.push(text(700, 851, "A reader’s account of the division", 19, "heading"),
    rule([[63, 845], [422, 845]]), rule([[977, 845], [1337, 845]]),
    text(700, 896, "The names sort the towers by allegiance. Their positions remain open.", 24, "caption"));
  write({
    id: group + "-towers", title: U, name: "Eight towers divided", sources: [sample, index],
    note: "The letters below name towers held by each group in a reader’s account. The gap between the two questions matters. The student wants to get to D. The later factions want to hold it.",
    limits: "September describes the residences. The political division follows Steve’s index at page 271. Neither the arrangement here nor the later occupations locate the Administration Bloc.",
    geography: { chart: "diagram", archetype: "board", cartouche: [225, 111], subtitle: "A reading of the Plex", spec },
  });
}
towers();

const ch1 = "Chapter 1 · ";
const paperId = ride + "-press";
function bicycle(x, ground) {
  return K.place(K.group(
    [-35, 35].map(wheel => F.wheel(wheel, -21, 21, 12)),
    line([[-35,-21],[-15,-49],[22,-49],[35,-21],[22,-49],[18,-60],[28,-60]], 3.4),
    line([[-35,-21],[0,-21],[22,-49],[-15,-49],[0,-21],[-18,-56],[-28,-56],[-11,-56]], 3),
    shape(ring(0, -21, 6), "metal", gold), line([[0,-21],[6,-32],[11,-32]], 1.7),
  ), x, ground);
}

// An independent north-up locator above the unfolded street scene. The two
// outermost place references set a Mercator window. Only the locator has a scale.
function boston() {
  const names = ["Brighton", "Mass Ave Bridge", "MIT", "Southie", "Boston Harbor"];
  const coord = id => ({ id, lon: locations[id][0], lat: locations[id][1] });
  const projection = fitProjection({
    kind: "mercator", controls: [{ ...coord("Brighton"), at: [424, 162] }, { ...coord("Boston Harbor"), at: [1260, 212] }],
    barAtLatitude: coord("Brighton").lat, scale: { distance: 2, units: "km" },
  });
  assert.ok(projection.maxResidual < 4);
  const [home, bridge, campus, news, harbor] = names.map(id => project(projection, coord(id)).map(K.round));
  const [hx, hy] = home, [nx, ny] = news;
  const arc = K.smooth([news, [nx - 110, ny + 34], [hx + 72, hy + 115], [hx + 9, hy + 20]], 10);
  const locator = [
    line(arc, 3.3, "guide"),
    shape([[hx + 5, hy + 9], [hx + 27, hy + 26], [hx + 5, hy + 37]], "roof", red),
    [home, bridge, campus, news, harbor].map(([x, y], i) => [
      shape(ring(x, y, 8), "metal", i === 3 ? red : blue),
      shape(ring(x, y, 3), "interior", paper),
    ]),
  ];
  const split = 354, street = 679, stair = 949, run = 76, rise = 60, landing = stair + run * 4;
  const a = {
    garden: [103, street], traffic: [326, street], river: [585, street], college: [841, street],
    foot: [stair, street], top: [landing, street - 4 * rise], radiator: [1312, street - 4 * rise],
  };
  const bike = bicycle(a.river[0], street - 12);
  const sky = [
    // A broadside printed twice folded beside the garden.
    K.place(K.group(shape(box(-45,-66,90,115), "cutaway", paper),
      shape(box(-35,-51,70,13), "roof", blue),
      line([[-36,-30],[36,-30]], 2),
      shape(box(-35,-20,30,28), "masonry", "#bca375", "diagonal"),
      times(5, i => line([[3,-20 + i * 6],[35,-20 + i * 6]], 1)),
      times(4, i => line([[-35,16 + i * 6],[35,16 + i * 6]], 1))), 101, 541, { turn: -9 }),
    // The broken signal over Charlesgate West.
    line([[258, street - 8], [258, 490], [318, 490], [318, 511]], 4),
    shape(box(296, 507, 44, 111), "foundation", blue),
    times(3, i => shape(ring(318, 529 + i * 33, 12), "interior", "#b69f73")),
    line([[290, 625], [347, 500]], 3.5),
    // The bridge is a symbol for a crossing. Its spans are unmeasured.
    K.water(377, 784, 416, 101, { tint: "#87b7bf", waves: 0 }),
    [448, 726].map(px => [shape(box(px, 685, 22, 101), "masonry", "#bcaa8b", "horizontal"),
      shape(box(px - 9, 773, 40, 14), "foundation", blue)]),
    line([[371, 691], [799, 691]], 6, "deck"),
    line([[379, 649], [511, 649]], 2.1), line([[661, 649], [790, 649]], 2.1),
    [379, 661].map(start => times(7, i => line([[start + 21*i, 649], [start + 21*i, street]], 1.3))),
    [415, 713].map(px => [809, 834, 859].map(y =>
      line([[px - 14, y], [px, y - 4], [px + 15, y + 2], [px + 35, y - 3]], 1, "canal"))),
    F.crowd(857, street - 8, { scale: 4.5, rows: 1, w: 25, n: 4, seed: 7 }),
    bike, F.person(510, street - 9, { scale: 4.5, pose: "stand", tint: blue }),
    // Steps and railings identify the climb to the office.
    times(4, i => {
      const x = stair + i * run, y = street - i * rise;
      return [K.stairs(x, y + 16, run - 12, rise, 8, { solid: false, tint: "#bd945b" }),
        shape(box(x + run - 12, y + 16 - rise, 12, 8), "masonry", gold),
        line([[x, y + 10], [x, y - 42], [x + run - 12, y - 42 - rise], [x + run, y - 42 - rise]], 1.8),
        line([[x, y + 28], [x + run - 12, y + 28 - rise]], 3.5, "deck")];
    }),
    shape(box(landing, a.top[1] + 12, 115, 14), "masonry", gold),
    times(7, i => shape(box(landing + 18 + i*12, a.top[1] - 66, 9, 57), "metal", "#92674e")),
    line([[landing + 7, a.top[1] - 54], [landing + 111, a.top[1] - 54]], 2.6),
    line([[landing + 7, a.top[1] - 18], [landing + 111, a.top[1] - 18]], 2.6),
    // The solid band carries the bicycle. The newspaper arc stays above it.
    shape(K.ribbon([a.garden, a.foot, a.top, a.radiator], 9, 9), "roof", red),
    [218, 419, 750, 903].map(x => shape([[x, street - 12], [x + 19, street], [x, street + 12]], "roof", red)),
  ];
  const visits = [
    visit("taylor/paper", "Brighton", "The morning Globe", ch1 + "after Roscommon leaves",
      "The landlord crushes the pumpkins. Taylor buys a paper and learns of a waste oil fire across town in Southie.",
      [["News in Brighton", toTime(ride, "paper")]], [0, 1, 4]),
    visit("taylor/traffic", "Charlesgate West", "Four lanes", ch1 + "Commonwealth Avenue",
      "The signal has failed. Taylor works his way into the crossing one lane at a time.", [["The junction", toTime(ride, "traffic")]]),
    visit("taylor/charles", "Mass Ave Bridge", "Halfway across", ch1 + "over the Charles",
      "Taylor stops and sniffs. He wonders what someone might have dumped upstream last night. He has no culprit.",
      [["Yesterday’s call to Fotex", toTime(ride, "fotex")]], [0, 2]),
    visit("taylor/mit", "MIT", "Through campus", ch1 + "students and shops",
      "Taylor rides past the students. The scars on his lock bring back a gate at a toxic site last year.",
      [["The lock and the gate", toTime(ride, "lock")]], [0, 3]),
    visit("taylor/gee", "GEE office", "At the radiator", ch1 + "stairs and Tricia’s desk",
      "Taylor carries his bicycle up four flights past campaign slogans and locks it to the radiator. Tricia has messages from Fotex. Taylor associates that company with Boston Harbor.",
      [["What he sends to Blue Kills", "#" + paperId + "?item=packet"]], [0, 5]),
  ];
  write({
    id: ride, title: Z, name: "News travels farther", sources: [grove, ...names.map(n => locations[n][3])],
    note: "In chapter one the Globe brings news of a Southie fire to Brighton. Dashes show the report. The upper panel uses GeoNames localities (CC BY 4.0) at a Mercator scale near Brighton. Below, follow the solid line along the ride and up four flights. Its spacing and the bridge and staircase are schematic.",
    limits: "Grove Atlantic, chapter 1. The upper scale applies only to the five reference points. Neither the house nor the fire has a precise address here. Taylor links Fotex to Boston Harbor. The source of the smell over the Charles stays open.",
    geography: { ...survey, cartouche: [204, 133], compass: [1071, 111], panels: { y: [split] },
      scale: { ...projection.scale, label: "Boston above · 2 km" } },
    anchors: a, scene: K.group(locator, sky),
    places: {
      regions: { "Boston references": [0,0,1400,split], "Ride in profile": [0,split,1400,960 - split] },
      settlements: { Brighton: spot(a.garden, 17, 35), "Charlesgate West": spot(a.traffic, -18, 37),
        "Mass Ave Bridge": spot(a.river, 18, 37), MIT: spot(a.college, -16, 37), "GEE office": spot(a.radiator, -18, 63) },
      titles: {
        "Brighton · reader": caption(hx + 48, hy - 26, 19),
        "Harvard Bridge": caption(bridge[0] + 108, bridge[1] + 6, 19),
        "MIT campus": caption(campus[0] - 78, campus[1], 19),
        "Southie · oil fire": caption(nx + 103, ny + 7, 20, "warning"),
        "Boston Harbor": caption(harbor[0] - 11, harbor[1] - 27, 21, "river"),
        "The Globe": caption(654, 253, 32), "A report travels west": caption(654, 328, 18, "tier"),
        "At the bridge": caption(590, 448, 23, "tier"), "Dumping upstream?": caption(590, 508, 33, "warning"),
        "Students": caption(853, 550, 20), "The Charles": caption(587, 841, 30, "river"),
        "Morning paper": caption(134, 423, 19), "Signal out": caption(311, 464, 18, "warning"),
        "On the bicycle": caption(209, 823, 25), "The ride in profile": caption(204, 856, 16, "tier"),
        "Four flights": caption(1140, 657, 27, "chamber", -38), "Carrying the bike": caption(1131, 824, 25),
        "The office stairs": caption(1131, 856, 16, "tier"), "Radiator": caption(1160, 394, 18),
      },
    },
    routes: [walk("Sangamon Taylor", "Chapter 1 · From Brighton to the GEE radiator. The paper carries the fire across town before Taylor starts pedalling.", [0,1,2,3,4,5], visits)],
    passages: [leg("Brighton", "Charlesgate West", [213, street]), leg("Charlesgate West", "Mass Ave Bridge", [420, street]),
      leg("Mass Ave Bridge", "MIT", [745, street]), leg("MIT", "GEE office", a.foot, a.top)],
  });
}
boston();

function returns() {
  // The dates sort mentions into bins. A shared height expresses a shared
  // description of time, never the simultaneity of two acts.
  const events = series(Z, [
    ["garden", "today", "Roscommon’s car", ch1 + "an hour after dawn",
      "Roscommon drives over the young pumpkins. Taylor hears the damage before he goes outside."],
    ["years", "past", "Earlier visits", ch1 + "the annual pattern",
      "Taylor remembers the landlord doing this in other years. Water for the garden comes out of Roscommon’s pocket."],
    ["paper", "today", "Fire in the Globe", ch1 + "buying the paper",
      "A reader in Brighton learns of a fire involving contaminated oil in Southie. This point dates the reading."],
    ["cable", "today", "A river on TV", ch1 + "the kitchen",
      "Taylor changes channels. A southern river appears on the kitchen television."],
    ["soil", "past", "Sifting rubble", ch1 + "the backyard",
      "The ruined garden prompts a memory of preparing the plot with Bartholomew and Ike."],
    ["ride", "today", "After breakfast", ch1 + "leaving for work",
      "Taylor sets off by bicycle after coffee and the comics."],
    ["storm", "past", "Hurricane Alison", ch1 + "the wet streets",
      "The storm passed two days earlier. Taylor describes its aftermath on his way to work."],
    ["traffic", "today", "Charlesgate", ch1 + "the broken signal",
      "The jam on Commonwealth Avenue leaves a narrow way through for bicycles."],
    ["bridge", "today", "Air off the Charles", ch1 + "midway over the river",
      "The sniff takes place now. An upstream release the previous night is only a possibility."],
    ["lock", "past", "Scars on the lock", ch1 + "riding through MIT",
      "Taylor recalls padlocking a gate the previous year. The owners tried to cut through the lock."],
    ["desk", "today", "Tricia’s desk", ch1 + "the GEE stairs",
      "The bicycle stays at the radiator. Tricia tells Taylor about the van and the calls."],
    ["fotex", "call", "Fotex", ch1 + "the previous conversation",
      "Yesterday Taylor hinted at a shutdown. The company wants to know whether to close today. This conversation identifies no source on the Charles."],
    ["jersey", "plan", "Jersey planned", ch1 + "the assignment",
      "Taylor intends to go to New Jersey tomorrow to pursue a different company. The plan surfaces while he is still in the office."],
    ["pond", "past", "Sweetvale pond", ch1 + "the runner and his sample",
      "Before joining GEE, Taylor investigated a pond and asked Esmerelda to look up the history of the site."],
    ["copies", "today", "Sports pages", ch1 + "microfilm copies",
      "Now Esmerelda’s copies show Taylor where a Blue Kills newspaper runs environmental coverage."],
    ["kills", "past", "Blue Kills visit", ch1 + "the earlier press release",
      "Taylor recalls investigating a discharge on his previous trip. He draws on his findings while writing the article."],
    ["post", "today", "The envelope", ch1 + "the mailing",
      "Taylor sends his article and stock photographs to the senior sports editor’s home."],
  ]).map(e => ({
    ...e, order: e.readingOrder, orderSegment: "reading", segment: "time",
    t: { past: 1, call: 2, today: 3, plan: 4 }[e.track],
    narrativeRole: e.track === "past" || e.track === "call" ? "flashback" : "main",
  }));
  write({
    id: ride + "-timeline", title: Z, name: "The lock remembers", sources: [grove],
    note: "Follow the chapter from left to right. Marks on a bicycle lock pull Taylor back a year. A message from Fotex sends him into yesterday’s conversation and forward to tomorrow’s plan.",
    limits: "Chapter 1 in the Grove Atlantic excerpt. The morning markers date Taylor’s actions, including the act of reading. His plans and recollections add no stops to the ride.",
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Chapter 1 in reading order", cartouche: [600, 65],
      chronology: {
        basis: "The order across the page follows chapter one. Height sorts each scene by its relation to the ride. Points on the same line share a time category and may be far apart.",
        travel: "Trace the lock back to the gate, then follow the messages at Tricia’s desk. The planned return to New Jersey surfaces before the account of the earlier Blue Kills trip.",
        uncertainty: "The lowest band gathers scenes before yesterday, from the hurricane two days ago to the gate last year. No date fixes the Blue Kills visit relative to the storm. The uppermost point is a plan.",
        refs: [0],
      },
      tracks: [track("past", "Earlier", "Memories", blue), track("call", "Yesterday", "Fotex", "#895639"),
        track("today", "Morning", "Taylor", red), track("plan", "Tomorrow", "Plan only", "#476b46")],
      warp: {
        mode: "narrative", readingScale: { ...scale("reading", events.length, "scene"), xLeft: 158, xRight: 1365 },
        storyScale: { unit: "period", segments: [{ id: "time", mode: "linear", t0: 0.5, t1: 4.22, weight: 1 }] },
        storyLabel: "Time in Taylor’s account",
        storyTicks: ["Earlier", "Yesterday", "Morning", "Tomorrow"].map((label, i) => tick(i + 1, label, "time")),
      },
      axis: { ticks: [[1,"Dawn"],[5,"Yard"],[7,"Streets"],[9,"Bridge"],[11,"Office"],[13,"Plans"],[15,"Files"],[17,"Mail"]]
        .map(([t, label]) => tick(t, label, "reading")) },
      events,
    },
    routes: [{ name: "Taylor’s account", refs: [0], stops: events.map(e => e.name),
      note: "Chapter 1 · Each turn follows a change in Taylor’s subject, from the sound of the pumpkins to the dispatch of the article." }],
  });
}
returns();

function article() {
  const evidence = (id, name, where, note) => claim(id, name, ch1 + where, note);
  const mail = (id, name, note) => evidence(id, name, "Blue Kills mailing", note);
  const arrow = (from, to, tint, source, more) =>
    ({ mark: "link", from, to, arrow: "end", tint, weight: 3.3, ...source, ...more });
  // The inverted pyramid belongs to the article. The photographs enter
  // through the envelope only, leaving their locations unresolved.
  const fish = F.fish(1175, 323, { scale: 6.5 });
  const spec = [
    text(883, 73, "Blue Kills   ·   New Jersey", 20, "heading", "teal"),
    text(883, 136, "What goes to the sports editor?", 44, "title"),
    rule([[47, 197], [1353, 197]], "ink", 1.7),
    text(209, 253, "On Taylor’s desk", 18, "heading"),
    card([66, 300, 293, 101], "Newspaper copies", "Four sports stories", 27, "blue", "page",
      evidence("copies", "Esmerelda’s copies", "microfilm and masthead",
        "Esmerelda supplies examples of local reporting. Taylor borrows the sports section’s style for his pollution story.")),
    card([66, 441, 293, 101], "Solvent research", "General effects", 27, "blue", "page",
      evidence("studies", "General research", "files on fish and waterfowl",
        "Taylor draws on his old summaries about organic solvents. Those paragraphs address possible effects across many waters.")),
    card([66, 582, 293, 101], "His press release", "An earlier visit", 27, "teal", "page",
      evidence("release", "Taylor’s local finding", "previous Blue Kills trip",
        "Taylor’s earlier investigation identified a discharge into local waters. He inserts this material into the middle of the story.")),
    text(206, 782, "At Blue Kills", 20, "heading", "teal"),
    text(206, 839, "A discharge", 36, "title", "teal"),
    text(206, 876, "Taylor’s own finding", 21, "caption"),
    text(688, 253, "The inverted pyramid", 18, "heading"),
    card([459, 296, 459, 96], "A risk to sportsmen", "Who might feel the effects first?", 32, "red", "box",
      evidence("lead", "The opening claim", "topic sentence",
        "The story warns sportsmen of possible harm. Taylor frames the risk as a prediction.")),
    card([506, 439, 365, 103], "The body", "Research and a local finding", 29, "teal", "box",
      evidence("body", "What supports the warning", "press release and old files",
        "Taylor blends his own findings with general research. Only his press release concerns what he found in Blue Kills water.")),
    card([565, 584, 247, 95], "Last paragraph", "GEE may visit", 25, "ink", "box",
      evidence("close", "A hint of a visit", "last paragraph",
        "The final paragraph suggests GEE could come to town soon. It leaves the visit open.")),
    arrow("copies", "lead", "blue", evidence("style", "The local style", "four newspaper articles",
      "Taylor studies the paper’s habits before composing the opening sentence.")),
    arrow("studies", "body", "blue", evidence("research", "Reused material", "solvent files",
      "Taylor recycles his summaries about fish and waterfowl.")),
    arrow("release", "body", "teal", evidence("local", "The central finding", "earlier press release",
      "His press release supplies the local evidence."), { via: [[431, 614]], bend: "arc" }),
    text(1167, 253, "In the photographs", 18, "heading"),
    rule([[1020,271],[1314,271],[1314,379],[1020,379],[1020,271]], "blue", 1.8),
    ...fish.structures.map((s, i) => ({ mark: "shape", points: [...s.points, s.points[0]], tint: "blue", fill: i ? "ink" : "blue" })),
    rule(fish.lines[0].points, "blue", 2),
    card([990, 413, 355, 100], "Stock photographs", "Dead flounder and two-headed ducks", 28, "blue", "page",
      mail("photos", "GEE stock photographs", "The standard pictures fit the newspaper columns. Taylor gives no location for either scene.")),
    text(1167, 578, "Where?", 37, "title", "red"),
    rule([[1000,609],[1334,609]], "red", 2, "dashed"),
    text(1167, 654, "No site given", 24, "caption", "red"),
    card([501, 768, 374, 115], "One envelope", "To Red Grooten at home", 35, "red", "page",
      mail("packet", "The editor’s envelope", "Taylor sends the article and the photographs to the senior sports editor’s home. The chapter leaves publication open.")),
    arrow("close", "packet", "red", mail("article", "The finished story", "Taylor prints the article and puts it in the envelope.")),
    arrow("photos", "packet", "blue", mail("enclosed", "Enclosed separately",
      "The photos travel with the story. This does not establish that the animals came from Blue Kills."), {
        bend: "elbow", via: [[953,463],[953,827]], label: "Enclosed", side: "left", labelAt: 0.72, size: 19,
      }),
    text(1166, 782, "Still open", 20, "heading", "red"),
    text(1166, 839, "Local harm?", 36, "title", "red"),
    text(1166, 876, "The photographs cannot say", 21, "caption"),
  ];
  write({
    id: paperId, title: Z, name: "One envelope", sources: [grove],
    note: "In chapter one Taylor studies local sports coverage, reuses general research and inserts a finding from Blue Kills. The article narrows to a hint of a visit. Follow the photographs separately to the envelope.",
    limits: "Grove Atlantic, chapter 1, sports story and mailing. The fish serves as a sign for a photograph. No location accompanies the pictures. The width of the pyramid shows the order of the article, with no word counts assigned to its parts.",
    geography: { chart: "diagram", archetype: "board", cartouche: [212, 105], subtitle: "The sports page", spec },
  });
}
article();
