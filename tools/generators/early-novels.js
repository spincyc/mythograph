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
const { shores, streams } = require("../kit/map");
const { fitProjection, project } = require("../fit-projection");
const plates = require("../../data/plates/stephenson.json");
const locations = require("../../data/volume-locations.json").zodiac;

const group = "early-novels", ride = group + "-zodiac";
const U = "The Big U", Z = "Zodiac";
const [sample, transcription, index] = plates["the-big-u"].sources.map(([credit, url]) => url || credit);
const [grove] = plates.zodiac.sources[0].slice(1);
const red = "#b04b2d", blue = "#416470", gold = "#b68238", paper = "#efdfba";
const { line, box, shape, times, ring } = K;

function write({ id, title, name, sources, mapSources = [], note, limits, geography, routes = [], anchors, ...rest }) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  // The kit checks web links. Also retain the printed citation, in order,
  // where the chronology cites a passage with no public link.
  const { spec } = writeSheet(dir, {
    id, name, title, category: "Science fiction", author: "Neal Stephenson",
    companion: group, preview: [0, 0, 1400, 960], note,
    sources: sources.filter(s => s.startsWith("https://")), geography: { ...geography, sources: [...sources, ...mapSources] },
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

// WGS84 traces clipped to [-71.256, 42.315, -70.915, 42.381]. Natural Earth
// v5.1.2 10m land supplies the mainland and the southern edge of Dorchester
// Bay. At this scale its river layer omits the Charles, and the shore closes
// off its mouth. Fill in Boston Harbor and islands from MassGIS OUTLINE25K_POLY
// (simplified to 0.0018°, smaller polygons to 0.00075°), then trace the river
// downstream from HYDRONET_RTE_SARISRT 7239050 (0.00045°). Both state layers
// were reprojected from EPSG:26986. Keep five decimals for the bridge crossing.
const harborShore = [
  [
    [-71.04278,42.315], [-71.256,42.315], [-71.256,42.381], [-71.04823,42.37933], [-71.05081,42.3712],
    [-71.05446,42.37432], [-71.05247,42.37203], [-71.05577,42.37361], [-71.05414,42.37179],
    [-71.05694,42.37264], [-71.06091,42.3688], [-71.06509,42.36941], [-71.06893,42.36814], [-71.0721,42.36877],
    [-71.06995,42.36609], [-71.06501,42.3689], [-71.0605,42.3671], [-71.05013,42.36877], [-71.04894,42.36486],
    [-71.05087,42.36481], [-71.04835,42.36272], [-71.05085,42.36258], [-71.04805,42.36172],
    [-71.05072,42.36082], [-71.04773,42.36016], [-71.05065,42.35968], [-71.04841,42.35929],
    [-71.05047,42.35474], [-71.05562,42.34692], [-71.0601,42.34529], [-71.06115,42.3428], [-71.05477,42.34574],
    [-71.04545,42.35508], [-71.04099,42.35374], [-71.04214,42.35046], [-71.03875,42.35279],
    [-71.0399,42.34946], [-71.03775,42.35245], [-71.0376,42.34863], [-71.03422,42.35118], [-71.03494,42.34849],
    [-71.02942,42.34927], [-71.03069,42.34683], [-71.02322,42.34691], [-71.03095,42.34527],
    [-71.0219,42.34455], [-71.0388,42.34369], [-71.04147,42.33913], [-71.03912,42.34156], [-71.01418,42.34201],
    [-71.00927,42.33727], [-71.01273,42.33404], [-71.0133,42.33828], [-71.02275,42.33665], [-71.0219,42.33316],
    [-71.01467,42.33133], [-71.01545,42.33045], [-71.02438,42.33282], [-71.03599,42.32855],
    [-71.04604,42.32887], [-71.04774,42.32416],
  ],
  [
    [-71.01224,42.3807], [-71.01966,42.37731], [-71.01132,42.37145], [-71.00675,42.37872],
    [-70.99883,42.37757], [-71.00188,42.36922], [-70.99957,42.367], [-71.00384,42.3655], [-70.99715,42.36054],
    [-70.98823,42.3619], [-70.98631,42.35769], [-70.99173,42.35394], [-70.99901,42.35697],
    [-71.00594,42.35583], [-71.00359,42.35486], [-71.00498,42.34731], [-71.00779,42.34682],
    [-71.02806,42.35805], [-71.02669,42.36445], [-71.03386,42.36066], [-71.03446,42.36407],
    [-71.04185,42.3644], [-71.04564,42.3715], [-71.04121,42.37425], [-71.04328,42.37582], [-71.04134,42.37596],
    [-71.04343,42.37698], [-71.04221,42.381],
  ],
  [
    [-70.97229,42.37888], [-70.96887,42.3743], [-70.96681,42.36802], [-70.9696,42.36328], [-70.96885,42.35867],
    [-70.96673,42.35653], [-70.96254,42.35506], [-70.95939,42.35586], [-70.9559,42.35366],
    [-70.95334,42.34971], [-70.95332,42.34394], [-70.95597,42.34433], [-70.95946,42.34846],
    [-70.96867,42.35469], [-70.96791,42.35554], [-70.97495,42.35946], [-70.97475,42.36372],
    [-70.97239,42.36379], [-70.97308,42.36176], [-70.97161,42.36151], [-70.96953,42.36604],
    [-70.97044,42.36714], [-70.97234,42.3668], [-70.9709,42.37168], [-70.97302,42.3708], [-70.97211,42.37227],
    [-70.98062,42.37158], [-70.987,42.36825], [-70.99647,42.3721], [-70.99608,42.37538], [-70.99245,42.37707],
    [-70.9922,42.381], [-70.97256,42.381],
  ],
  [
    [-70.95391,42.33027], [-70.9592,42.32658], [-70.96602,42.315], [-70.97135,42.315], [-70.96867,42.32129],
    [-70.9648,42.32487], [-70.96541,42.3256], [-70.96061,42.32743], [-70.9578,42.3309],
  ],
  [
    [-70.98792,42.32338], [-70.99111,42.32613], [-70.99068,42.32739], [-70.98755,42.32847],
    [-70.98351,42.32786], [-70.98508,42.32575], [-70.98431,42.32126], [-70.98614,42.31905],
    [-70.98771,42.31962],
  ],
  [
    [-70.99917,42.31917], [-71.00394,42.31908], [-71.0069,42.315], [-71.01408,42.315], [-71.00655,42.3209],
    [-71.00009,42.32116],
  ],
  [
    [-70.92638,42.32689], [-70.93153,42.32878], [-70.93074,42.33142], [-70.93213,42.33285],
    [-70.92974,42.33365], [-70.92324,42.32595], [-70.9257,42.32555],
  ],
  [
    [-70.9305,42.32174], [-70.92607,42.32134], [-70.92621,42.31799], [-70.9291,42.31791],
  ],
  [
    [-70.94004,42.32454], [-70.94176,42.32663], [-70.9409,42.32773], [-70.93386,42.32641],
  ],
];
// MassGIS HYDRO100K_POLY, Charles River (USGS 100k, feature 1899,
// simplified to 0.00035°). The atlas paints inland water above the line.
const lowerBasin = [
  [-71.07004,42.36605], [-71.07045,42.36513], [-71.07304,42.36388], [-71.07295,42.35901],
  [-71.07325,42.35802], [-71.07544,42.35607], [-71.08383,42.35348], [-71.09447,42.35125],
  [-71.11217,42.35222], [-71.116,42.35406], [-71.11779,42.35615], [-71.11696,42.35942], [-71.11742,42.36607],
  [-71.11804,42.36758], [-71.11897,42.3682], [-71.12236,42.36827], [-71.12521,42.36924],
  [-71.12611,42.36991], [-71.12644,42.37144], [-71.12762,42.37295], [-71.1299,42.37359],
  [-71.13224,42.37272], [-71.13123,42.36966], [-71.13172,42.36902], [-71.13823,42.3647],
  [-71.13996,42.36418], [-71.14391,42.36447], [-71.14755,42.36116], [-71.15449,42.35949],
  [-71.15896,42.35974], [-71.16313,42.3583], [-71.16455,42.3583], [-71.16757,42.35951], [-71.17482,42.35872],
  [-71.17944,42.35954], [-71.18277,42.36105], [-71.17833,42.35986], [-71.1734,42.3597], [-71.16735,42.36162],
  [-71.16575,42.36089], [-71.16387,42.35899], [-71.16257,42.35883], [-71.15964,42.35995],
  [-71.15499,42.36001], [-71.14857,42.36125], [-71.14669,42.36244], [-71.14635,42.36374],
  [-71.14474,42.36502], [-71.13959,42.36479], [-71.1374,42.36671], [-71.13283,42.36927], [-71.13249,42.3706],
  [-71.1332,42.37286], [-71.13153,42.37391], [-71.1299,42.37407], [-71.12672,42.37307], [-71.1232,42.36927],
  [-71.11977,42.36921], [-71.11746,42.36847], [-71.11647,42.3672], [-71.11628,42.35665], [-71.1155,42.35521],
  [-71.11365,42.35395], [-71.10955,42.35272], [-71.10388,42.35316], [-71.08146,42.36046],
  [-71.07896,42.36069], [-71.07323,42.36744], [-71.07378,42.36817], [-71.07572,42.36883],
  [-71.07588,42.3695], [-71.07079,42.36705],
];
const charles = [
  [-71.256,42.35385], [-71.25319,42.3552], [-71.25238,42.35917], [-71.24919,42.36194], [-71.24576,42.36235],
  [-71.24524,42.36686], [-71.24426,42.3685], [-71.24023,42.37209], [-71.23689,42.37321],
  [-71.23513,42.37247], [-71.23004,42.37326], [-71.22548,42.37113], [-71.22347,42.36918],
  [-71.22036,42.36851], [-71.21631,42.36587], [-71.21106,42.36421], [-71.20714,42.3642],
  [-71.20512,42.36569], [-71.20113,42.36611], [-71.19839,42.36747], [-71.19669,42.36714],
  [-71.19552,42.36791], [-71.19159,42.3652], [-71.18471,42.36464], [-71.18285,42.36112],
  [-71.17889,42.35979], [-71.17368,42.35931], [-71.16638,42.36019], [-71.16326,42.35864],
  [-71.15965,42.35995], [-71.14832,42.36124], [-71.14438,42.36507], [-71.13964,42.36467],
  [-71.13214,42.3692], [-71.13171,42.37016], [-71.13325,42.37267], [-71.13234,42.37365], [-71.1296,42.37402],
  [-71.1265,42.37258], [-71.124,42.36934], [-71.1223,42.36873], [-71.11926,42.36894], [-71.11757,42.36794],
  [-71.11691,42.36652], [-71.11705,42.35631], [-71.11639,42.35488], [-71.11285,42.353], [-71.10671,42.35249],
  [-71.09642,42.35327], [-71.08691,42.35603], [-71.07692,42.35967], [-71.07355,42.36543],
  [-71.07082,42.36579], [-71.06753,42.36843], [-71.06442,42.36907], [-71.05972,42.36886],
  [-71.05253,42.37078],
];

// The five points are on the locator only. The ride below unfolds in profile.
function boston() {
  const split = 354;
  const controls = [
    ["Brighton", 403, 162], ["Mass Ave Bridge", 676.3, 138.5], ["MIT", 672.9, 108.7],
    ["Southie", 849, 256], ["Boston Harbor", 1196.5, 209.1],
  ].map(([id, x, y]) => ({ id, lon: locations[id][0], lat: locations[id][1], at: [x, y] }));
  const projection = fitProjection({
    kind: "mercator", controls, tolerance: 0.1,
    barAtLatitude: controls[0].lat, scale: { distance: 2, units: "km" },
  });
  assert.ok(projection.maxResidual < 0.1);
  assert.deepEqual(projection.inversions, []);
  const frame = { box: [0, 0, 1400, split], at: (lon, lat) => project(projection, { lon, lat }) };
  const [home, bridge, campus, news, harbor] = controls.map(point => project(projection, point).map(K.round));
  const [hx, hy] = home, [nx, ny] = news;
  const arc = K.smooth([[nx - 7, ny + 4], [nx - 110, ny + 34], [hx + 72, hy + 115], [hx + 13, hy + 33]], 10);
  const locator = [
    line(arc, 3.3, "guide"),
    line([[nx - 6, ny - 5], [nx - 111, ny - 32]], 1.2),
    line([[bridge[0], bridge[1] + 8], [bridge[0] + 20, bridge[1] + 24]], 1.2),
    shape([[hx + 5, hy + 9], [hx + 27, hy + 26], [hx + 5, hy + 37]], "roof", red),
    [home, bridge, campus, news, harbor].map(([x, y], i) => [
      shape(ring(x, y, 8), "metal", i === 3 ? red : blue),
      shape(ring(x, y, 3), "interior", paper),
    ]),
  ];
  const street = 679, stair = 949, run = 76, rise = 60, landing = stair + run * 4;
  const a = {
    garden: [103, street], traffic: [326, street], river: [585, street], college: [841, street],
    foot: [stair, street], top: [landing, street - 4 * rise], radiator: [1312, street - 4 * rise],
  };
  const bike = bicycle(a.river[0], street - 12);
  const sky = [
    // Paper for the profile covers the sea beneath this panel in every style.
    shape(box(0, split, 1400, 960 - split), "cutaway"),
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
    id: ride, title: Z, name: "News travels farther",
    sources: [grove, ...controls.map(({ id }) => locations[id][3])],
    mapSources: [
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
      "https://www.mass.gov/info-details/massgis-data-state-outlines",
      "https://www.mass.gov/info-details/massgis-data-networked-hydro-centerlines",
      "https://www.mass.gov/info-details/massgis-data-hydrography-1100000",
    ],
    note: "In chapter one the Globe brings news of a Southie fire to Brighton. The dashed arrow follows the report west. Above, GeoNames localities (CC BY 4.0) sit on a Mercator map of the Charles and Boston Harbor drawn from Natural Earth and MassGIS. Below, follow the solid line along the ride and up four flights. The spacing, bridge and stairs are schematic.",
    limits: "Grove Atlantic, chapter 1. The scale applies only to the upper map near Brighton. The shoreline and riverbanks are simplified. Neither the house nor the fire has a precise address here. Taylor links Fotex to Boston Harbor. The source of the smell over the Charles stays open.",
    geography: { ...survey, cartouche: [204, 184], compass: [1294, 108], panels: { y: [split] },
      scale: { ...projection.scale, label: "Boston above · 2 km" } },
    land: { coast: shores(frame, harborShore), rivers: streams(frame, [charles]), lakes: shores(frame, [lowerBasin]) },
    anchors: a, scene: K.group(locator, sky),
    places: {
      regions: { "Boston references": [0,0,1400,split], "Ride in profile": [0,split,1400,960 - split] },
      settlements: { Brighton: spot(a.garden, 17, 35), "Charlesgate West": spot(a.traffic, -18, 37),
        "Mass Ave Bridge": spot(a.river, 18, 37), MIT: spot(a.college, -16, 37), "GEE office": spot(a.radiator, -18, 63) },
      titles: {
        "Brighton · reader": caption(hx + 48, hy - 26, 19),
        "Charles River": caption(360, 61, 21, "river"),
        "Harvard Bridge": caption(bridge[0] + 57, bridge[1] + 44, 19),
        "MIT campus": caption(campus[0] - 43, campus[1] - 25, 19),
        "Southie · oil fire": caption(nx - 140, ny - 42, 20, "warning"),
        "Boston Harbor": caption(harbor[0] - 31, harbor[1] + 38, 21, "river"),
        "The Globe": caption(610, 253, 32), "A report travels west": caption(610, 328, 18, "tier"),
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
