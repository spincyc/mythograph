// node tools/generators/hierarchy.js [data/hierarchy[-timeline|-kin|-witnesses]]
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, line, ring, box, rough, times, place, arch, arcade, column, roof } = require("../kit/shapes");
const { panel, wood } = require("../kit/map");
const { gatehouse, tower } = require("../kit/buildings");
const { fire, person, coffin } = require("../kit/figures");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON } = require("../kit/write");
const plates = require("../../data/plates/series.json");
const companion = "hierarchy", titles = ["The Will of the Many", "The Strength of the Few"];
const sourcesOf = id => plates[id].sources.map(s => s[1]);
const [prison, first, epilogue, glossary] = sourcesOf("the-will-of-the-many");
const [ridge, second, funeral, recap, close] = sourcesOf("the-strength-of-the-few");
const challenge = "https://www.supersummary.com/the-will-of-the-many/part-3-chapters-52-60-summary/";
const draw = "https://www.bookseriesrecaps.com/the-will-of-the-many-summary-recap/";
const listeners = "https://www.reddit.com/r/HierarchySeries/comments/1romw2y/finished_sotf/";
const readers = "https://www.reddit.com/r/HierarchySeries/comments/1p2pfbd/sotf_very_last_line_discussion_spoilers/";
const republic = "https://jamesislington.com/hierarchy_map_labelled.png";
const island = "https://jamesislington.com/solivagus_map_labelled.png";
const unique = xs => [...new Set(xs)];
const wager = "LIX–LX · Foundation";
const last = "LXXX · the greeting";
const caveats = [
  "Chapter Summaries and Book Series Recaps describe an offer to draw. The account based on SuperSummary gives a concession. Vis’s rebuke on page 509 concerns betrayal. It leaves the exact terms open.",
  "The chapter III preview places the body in the crypt. Guides supply Emissa’s visit and the Cascade. The greeting itself gives no name.",
];

function series(byBook, limits) {
  const sources = unique(byBook.flat());
  const index = (urls, ref) => {
    const i = urls.indexOf(ref);
    if (i < 0) throw Error(ref);
    return i;
  };
  const cite = (urls, locator, note) => ({ locator, note, refs: urls.map(u => index(sources, u)) });
  const read = (suffix, name, note, geography, routes = [[], []]) => ({
    id: companion + suffix, companion, title: "Hierarchy", author: "James Islington", category: "Fantasy",
    preview: [0, 0, 1400, 960], name, geography, sources, note,
    books: titles.map((title, i) => ({ title, sources: byBook[i], limits: limits[i], routes: routes[i] })),
  });
  return { sources, byBook, read, cite };
}

function write(sheet) {
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) return;
  const dir = process.argv[2] || path.join("data", sheet.id);
  const { spec, bytes } = writeSheet(dir, sheet);
  // Keep named points in the JSON after the kit checks the resolved geometry.
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    const names = new Map(Object.entries(sheet.anchors).map(([id, p]) => [p, id]));
    for (const field of ["land", "places", "passages"]) {
      const json = JSON.stringify(sheet[field], (_, p) => names.get(p) || p);
      writeJSON(path.join(dir, map[field]), JSON.parse(json));
    }
  }
  console.log(sheet.id, bytes, "bytes");
}

const red = "#a33625", teal = "#226564", cream = "#fff5d7", slate = "#514e5a";
const masonry = (x, y, w, h, tint = "#c3a372") => shape(box(x, y, w, h), "masonry", tint);
const walk = (x, y, width, n) => group(
  masonry(x - width / 2, y - 36, width, 36, slate),
  times(n, i => column(x - width * .46 + .92 * width * i / (n - 1), y - 35, 8, 35)),
  masonry(x - width / 2 - 6, y - 41, width + 12, 6),
  roof(x - width / 2, y - 41, width, 24, { tint: red }),
  masonry(x - width / 2 - 5, y, width + 10, 6),
  masonry(x - width / 2 - 9, y + 6, width + 18, 5)
);
function mourners(x, y) {
  return group(
    walk(x + 38, y, 139, 7),
    arch(x + 20, y - 32, 36, 32, { tint: "#201f24" }),
    coffin(x + 38, y - 5, { scale: 1.13, stone: true }),
    [-121, -95].map((dx, i) => person(x + dx, y + 12, { scale: 3.2, tint: i ? red : teal, dress: "cloak" })),
    masonry(x - 63, y, 47, 10, "#805031"), fire(x - 39, y - 3, { scale: 8 }),
  );
}
function foundation(x, y) {
  const tile = color => group(
    shape([[-39, 26], [0, -37], [39, 26], [37, 32], [-37, 32]], "metal", slate),
    shape([[-39, 26], [0, -37], [39, 26]], "roof", color),
    line([[-26, 19], [0, -23], [26, 19], [-26, 19]], 1.5, "rail")
  );
  return group(
    place(tile(red), x - 49, y - 11, { turn: -15 }),
    place(tile(cream), x + 41, y - 7, { turn: 21 }),
    times(3, i => masonry(x - 58 + i * 6, y + 44 - i * 5, 104, 53, cream)),
    times(4, i => line([[x - 33, y + 46 + 9 * i], [x + (i === 3 ? 9 : 42), y + 46 + 9 * i]], 1.5)),
  );
}

function land() {
  const { read } = series([[glossary, republic, island, first, challenge, draw], [glossary, republic, island, funeral, recap, second, close]], [
    "Islington’s maps place the Academy on the south shore and Caten to the west. Solivagus is enlarged. The coasts, buildings, rivers and tracks are sketches. " + caveats[0],
    "The journeys follow Vis in Res. The island and capital share the Sea of Quus. The order of scenes fixes neither a distance nor a street plan. " + caveats[1],
  ]);
  const anchors = {
    caten: [249, 359], southPrison: [213, 437], eastPrison: [460, 372], villa: [198, 243], arena: [364, 294], necropolis: [566, 189],
    academy: [1030, 794], start: [1025, 208], west: [895, 424], fortress: [1100, 464],
    east: [1210, 699], south: [970, 833], bay: [354, 455], arrival: [905, 762],
  };
  const { caten, southPrison, eastPrison, villa, arena, necropolis, academy, start, west, fortress, east, south, bay, arrival } = anchors;
  const spot = (at, dx, dy, kind = "illustrated") => ({ at, offset: [dx, dy], major: true, kind });
  const places = {
    settlements: {
      "South Caten Prison": spot(southPrison, -17, 6, "fortress"),
      "East Caten Prison": spot(eastPrison, 17, 7, "fortress"), "Caten": spot(caten, -16, 25, "capital"), "Villa Telimus": spot(villa, 0, 34),
      "Arena": spot(arena, 0, 30), "Necropolis": spot(necropolis, 0, 43),
      "Academy": spot(academy, 0, 34), "Iudicium start": spot(start, 18, 8, "landmark"),
    },
    details: {
      "Western ruins": { at: west, kind: "ruin", minZoom: 1.3 },
    },
    titles: {
      "Fortress": [1100, 503, 0, 21, "plain"],
      "Deditia": [206, 126, 0, 34, "region"], "Agerus": [583, 79, 0, 25, "region"],
      "Sea of Quus": [505, 622, -21, 42, "sea"], "Solivagus": [1060, 319, 0, 31, "region"],
      "II · A symbolic pyre": [591, 271, 0, 24, "warning"], "Vis and Eidhin return": [591, 304, 0, 21, "plain"],
      "I · A broken promise": [300, 716, 0, 29, "warning"], "Callidus gets his papers": [300, 755, 0, 24, "plain"],
      "before Belli concedes.": [300, 789, 0, 24, "plain"], "Island enlarged": [1027, 892, 0, 21, "sea"],
    },
    regions: { "Caten and Agerus": panel(40, 25, 766, 507), Solivagus: panel(694, 127, 1380, 929) },
  };
  const land = {
    coast: [
      [[0, 0], [918, 0], ...rough([[910, 65], [830, 42], [759, 126], [738, 206], [789, 261], [758, 350],
        [682, 342], [625, 393], [570, 384], [538, 429], [491, 408], [422, 452], bay, [288, 445],
        [235, 486], [184, 476], [123, 494], [105, 555], [0, 513]], { amp: 12, seed: 5, closed: false })],
      rough([[838, 339], [875, 277], [960, 281], [981, 212], [1053, 177], [1167, 197], [1216, 259],
        [1297, 243], [1273, 383], [1307, 416], [1267, 498], [1286, 581], [1239, 618], east,
        [1119, 718], [1107, 784], [996, 845], south, arrival, [818, 696], [856, 580], [817, 508]],
        { amp: 11, seed: 8 }),
    ],
    rivers: [
      [[956, 344], [972, 402], [1001, 437], [973, 504], [998, 569], [969, 654], [973, 718], south],
      [[1211, 348], [1193, 402], [1210, 465], [1180, 538], [1204, 591], east],
    ],
    forests: [
      wood([[832, 535], [916, 467], [984, 544], [937, 670], [845, 676]]),
      wood([[1060, 367], [1300, 342], [1281, 597], [1212, 644], [1050, 599]], [[1110, 457, 72, 62]]),
    ],
  };
  const scene = group(
    gatehouse(...fortress, { w: 55, h: 47 }),
    [-1, 1].map(s => tower(fortress[0] + s * 35, fortress[1], { w: 22, h: 64, windows: 1, gate: false, stuff: "plain" })),
    walk(...villa, 84, 5), mourners(...necropolis),
    arcade(arena[0] - 50, arena[1] - 41, 100, 41, 6, { open: slate }),
    shape(ring(arena[0], arena[1] - 42, 52, 10, 20), "masonry", cream),
    shape(ring(arena[0], arena[1] - 42, 42, 6, 20), "roof", teal),
    walk(...academy, 162, 9), foundation(299, 586),
  );
  const cut = (from, to, why) => ({ from, to, directed: true, break: why });
  const passages = [
    { from: "Academy", to: "Villa Telimus", directed: true, via: [[891, 757], [734, 637], [570, 512], bay, [298, 381], [270, 313]] },
    { from: "Villa Telimus", to: "Arena", directed: true, via: [[262, 241], [322, 244]] },
    cut("Arena", "Academy", "XXV returns to school after the spectacle in Caten."),
    cut("Academy", "Necropolis", "XXXVII jumps ahead to Caeror’s commemoration."),
    { ...cut("Necropolis", "Academy", "The Suus visit intervenes before the challenge in LX."), names: ["Vis at school"] },
    cut("Necropolis", "East Caten Prison", "XIV–XV moves to the prison after the interrupted rite."),
    cut("East Caten Prison", "Necropolis", "XXXIII opens by Belli’s grave."),
    { from: "Necropolis", to: "Academy", names: ["Vis in Res"], directed: true, via: [[706, 218], [805, 377], [760, 610], arrival] },
    cut("Academy", "Iudicium start", "LXII–LXIV opens a new contest after the match."),
    cut("Academy", "Caten", "XLIII ends aboard the Transvect. LVII returns to the capital after Ostius takes Vis through Luceum."),
    cut("Caten", "South Caten Prison", "LXXI opens above the prison after the intelligence in LXVIII."),
    cut("South Caten Prison", "Caten", "LXXX finds Vis with Eidhin in the burning capital after the rescue and the docks."),
    { from: "Caten", to: "Necropolis", directed: true, via: [[334, 370], [422, 333], [449, 237]] },
  ];
  const visit = (id, place, label, locator, note, refs, ...links) =>
    ({ id, place, label, locator, note, refs, ...(links.length && { links }) });
  const link = (label, suffix) => ({ label, hash: "#hierarchy-" + suffix });
  const route = (name, note, visits) => ({
    name, note, major: true, visits, stops: visits.map(v => v.place), refs: unique(visits.flatMap(v => v.refs)),
  });
  const routes = [
    [route("Vis at school", "The first crossing precedes term. The next return brings Vis into conflict with Eidhin. The last brings him to the match.", [
      visit("school/first", "Academy", "Before term", "IX–X · infirmary",
        "After the attack on the Transvect, Vis meets Emissa and Indol during an early stay on Solivagus.", [0, 2, 3]),
      visit("school/villa", "Villa Telimus", "A crossing", "XI–XIII · Sea of Quus",
        "Across the water, Kadmos runs the Telimus household. Lanistia tutors Vis here. The line shows the crossing in outline.", [0, 1, 3]),
      visit("school/games", "Arena", "With Aequa", "XIX–XXI · naumachia",
        "Vis recognises the Anguis leader as Estevan, his old teacher. The naval spectacle takes place on an artificial lake.", [0, 3]),
      visit("school/fight", "Academy", "Defending Callidus", "XXV–XXVIII · dispute and stables",
        "Vis confronts Eidhin over Callidus. Stable duty brings Vis into Emissa’s company.", [3]),
      visit("school/tomb", "Necropolis", "Caeror’s tomb", "XXXVII–XXXVIII · commemoration",
        "At the Telimus tomb Vis discovers who Sedotia is. His adoptive father’s wife has a plan of her own for him.", [0, 1, 3],
        link("The team at school", "timeline?event=team")),
      visit("school/belli", "Academy", "Two promises", wager,
        "Back from Suus, Vis offers Belli a draw in the chapter account. She gives back the papers during the break. When Vis goes on playing, the seat in Three is still hers.", [3, 4, 5],
        link("At recess", "witnesses?item=papers")),
      visit("school/team", "Iudicium start", "The support team", "LXII–LXIV · Heart of Jovan",
        "Aequa and Callidus join Vis for the test. The author’s map places the start near the northern shore. The route ends before Vis breaks away.", [0, 2, 3]),
    ])],
    [route("Vis in Res", "Return to the Necropolis three times. Eidhin attends the first and last scenes. Emissa leads Vis into Military’s facility between them.", [
      visit("res/pyre", "Necropolis", "The funeral", "III · Ericius’s eulogy",
        "The flames stand for Callidus. His body already lies in the family crypt when Vis and Eidhin hear Ericius speak.", [0, 1, 3],
        link("Where the body lies", "witnesses?item=crypt")),
      visit("res/prison", "East Caten Prison", "Lanistia’s report", "XIV–XV · the first prison visit",
        "Lanistia says someone else controlled her. Later Vis will see Military extracting testimony from a dead man.", [5]),
      visit("res/emissa", "Necropolis", "The hidden work", "XXXIII · with Emissa",
        "From Belli’s grave Emissa leads Vis to a prisoner sustained after death. He says Callidus gave his life for Vis. In XXXIV Vis boards the Transvect for Solivagus.", [4, 5]),
      visit("res/papers", "Academy", "Papers left behind", "XXXVI–XXXVII, XXXIX, XLII–XLIII · Solivagus",
        "Back at school Vis and Aequa follow Diago to a ruin. After waking in the infirmary Vis learns more from Veridius. The guide mentions Callidus’s papers again without establishing that these are the very pages Belli returned.", [2, 4, 5]),
      visit("res/caten", "Caten", "A return with Diago", "XLIII, LI–LII, LVII · Transvect and Forum",
        "Diago boards the Transvect for Caten. After Ostius takes Vis through Luceum, this same Vis is back in the capital as violence erupts.", [0, 1, 4],
        link("Through Luceum", "timeline?event=ostius")),
      visit("res/rescue", "South Caten Prison", "Another prison", "LXVIII, LXXI–LXXII · rooftop and cells",
        "After Aequa’s death Vis enters South Caten Prison and frees Lanistia and Ulciscor. He first heard Lanistia’s story in East Caten Prison.", [4, 5],
        link("Two prisons", "timeline?event=rescue")),
      visit("res/fire", "Caten", "A signal", "LXXX · the burning streets",
        "Vis draws Ka’s attention as he and Eidhin move through the burning capital. A man under Ka’s control answers.", [5]),
      visit("res/cascade", "Necropolis", "The last voice", last,
        "Ka’s messenger leads Vis and Eidhin from burning Caten to the Necropolis. Eidhin objects to the Cascade. When the dead begin to wake, a familiar voice addresses Vis. SuperSummary names Callidus. The words leave room for doubt.", [4, 5, 6],
        link("Who speaks?", "witnesses?item=greeting")),
    ])],
  ];
  return { ...read("", "From the Academy to the crypt",
    "Follow Callidus’s friends across the Sea of Quus. On Solivagus, a game wins back his papers. At the Necropolis the two mourners see a pyre that holds no body. The game stones and pyre are emblems. Islington’s maps give the bearings. Solivagus fills the eastern half at a larger scale.",
    { chart: "land", climate: "none", compass: [1234, 110], cartouche: [631, 736] }, routes),
    anchors, places, land, passages, scene };
}
write(land());

// Book order determines the horizontal coordinate. The rows follow people,
// so the traveller with Ostius stays in the middle row even in Luceum.
function timeline() {
  const { sources, byBook, read, cite } = series([[prison, first, challenge, epilogue, draw], [ridge, funeral, second, recap, close]], [
    caveats[0] + " The first novel’s closing scenes come from the guides.",
    caveats[1] + " Caeror explains the split. The three versions share a past and subsequently learn different things.",
  ]);
  const tracks = [
    ["obiteum", "Obiteum", "Siamun", "#714172"],
    ["res", "Res", "Vis · Catenicus", red],
    ["luceum", "Luceum", "Deaglán", teal],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], links = [], eras = [], segments = [], routes = [];
  function novel(id, label, name, note, scenes) {
    const v = eras.length, t0 = events.length, t1 = t0 + scenes.length;
    segments.push({ id, t0, t1, mode: "linear", weight: v ? 7 : 3, breakAfter: !v });
    eras.push({ id, label, dates: titles[v], segment: id, t0, t1 });
    const stops = [];
    for (const [key, track, title, date, urls, detail, kind = "milestone"] of scenes) {
      const readingOrder = events.length + 1;
      events.push({ id: key, track, name: title, date, kind, readingOrder, t: readingOrder - .5,
        era: id, segment: id, major: true, books: [titles[v]], ...cite(urls, titles[v] + " · " + date, detail) });
      stops.push(title);
    }
    routes.push([{ name, note, stops, refs: byBook[v].map((_, i) => i) }]);
  }
  novel("school", "I · One past", "Vis and Callidus", "Read the promises in the order they are made. Only after the recess does the class list change.", [
    ["feint", "res", "Hrolf’s feint", "I · Letens", [prison], "Vis spots the ruse in Hrolf’s red formation. A visitor interrupts this first game of Foundation."],
    ["terms", "res", "Two offers", wager, [first, challenge, draw], "Two Praeceptors hear the public terms. Vis quietly offers Belli a different bargain. Chapter Summaries and Book Series Recaps describe a draw in exchange for Callidus’s papers."],
    ["recess", "res", "Papers back", "LX · recess", [challenge, first], "Callidus gets the papers back. Belli’s seat has yet to change hands."],
    ["win", "res", "Belli yields", "LX · resumed play", [first, challenge], "Vis breaks his private promise. Belli concedes and Vis takes her place in Three."],
    ["team", "res", "The team", "LXII–LXIV · Iudicium", [first], "Callidus and Aequa support Vis in the test."],
    ["gate", "res", "The Gate", "LXVI–LXVIII · Labyrinth", [first, epilogue], "Vis finds Belli dead before reaching the Gate. The closing passages reveal two more awakenings.", "divergence"],
    ["loss", "res", "Callidus dies", "LXXIII–LXXIV", [first], "The account of the loss follows the Gate in the telling. In Res, Vis survives and chooses Governance.", "death"],
  ]);
  novel("worlds", "II · Three lives", "The three versions", "Read in chapter order. Each new name belongs to one continuation of Vis’s life.", [
    ["wall", "obiteum", "The Seawall", "I · red glass", [ridge], "Vis recognises Solivagus by the way the white pillars tame the waves. The forests and rivers he remembers have disappeared. Caeror says two other versions of Vis exist.", "discovery"],
    ["cian", "luceum", "Cian helps", "II · Bhailcnoc", [second], "Cian helps the injured newcomer escape."],
    ["pyre", "res", "Symbolic pyre", "III · funeral", [funeral], "Vis and Eidhin hear Ericius speak. Callidus already lies in the family crypt."],
    ["djedef", "obiteum", "Djedef restored", "IV–VI · Qabr", [second], "After restoring Djedef, Caeror comes to doubt that he acts freely."],
    ["farm", "luceum", "Farm work", "XIII · Gráinne’s home", [recap], "The household gives Vis work while he recovers."],
    ["lanistia", "res", "East Caten Prison", "XIV–XV", [second], "Lanistia reports that someone else made her attack."],
    ["duat", "obiteum", "Duat", "XXI · pyramid", [recap], "Siamun gets into the city with a Gleaner and frees Ahmose."],
    ["oath", "luceum", "An oath", "XXIV, XXVII · court and training", [recap], "Vis swears to Rónán. A place at a training lake follows."],
    ["grave", "res", "Belli’s grave", "XXXIII · Necropolis", [second, recap], "From Belli’s grave Emissa leads Vis to a hidden chamber. A dead prisoner says Callidus claimed to be Catenicus to protect Vis.", "revelation"],
    ["dog", "res", "Diago leads", "XXXVI–XXXVII · Solivagus", [recap], "Vis and Aequa return to the island. The alupi leads them to another encounter with preserved bodies."],
    ["temple", "obiteum", "The dance", "XLVI, L · Temple of Ka", [recap], "A ceremonial performance takes Siamun past the guards."],
    ["ostius", "res", "With Ostius", "LI–LII · through Luceum", [recap, close], "Ostius takes the Vis from Res through Luceum. His counterpart has sworn an oath to Rónán elsewhere.", "jump"],
    ["forum", "res", "Back in Caten", "LVII · Forum", [recap], "The traveller returns to Res as the accusations against Military ignite violence."],
    ["father", "luceum", "Cristoval", "LVIII–LX · road to Fornax", [recap], "After seeing the burned farm, Vis meets his restored father."],
    ["water", "obiteum", "The well", "LXIX–LXX · Qabr", [recap], "Siamun learns how the settlement purifies its water."],
    ["rescue", "res", "South Caten Prison", "LXXI–LXXII", [second, recap], "After Aequa dies, Vis makes his way into a different prison to free Lanistia and Ulciscor."],
    ["lake", "luceum", "A father’s gift", "LXXIV–LXXV · Lake Áras", [recap], "Cristoval gives up his vitaerium for his son."],
    ["blow", "obiteum", "The sleeper", "LXXVIII · pyramid", [second], "Siamun strikes the sleeping man he takes for Ka. What passes between worlds remains open."],
    ["ruarc", "luceum", "Ruarc’s warning", "LXXIX · surrender", [second], "Ruarc says he is this world’s Caeror. He leaves the counterpart responsible for a mistake unnamed.", "revelation"],
    ["cascade", "res", "The Cascade", "LXXX · Necropolis", [second], "Vis begins the awakening despite Eidhin’s objections. His mother and Ysa recognise him."],
    ["greeting", "res", "A voice", last, [second, close, recap], "Eidhin smiles beyond Vis. SuperSummary includes Callidus in the reunion. The greeting leaves the speaker unnamed.", "revelation"],
  ]);
  function link(from, to, kind, label, note, certainty = "canonical") {
    const pair = [from, to].map(id => events.find(e => e.id === id));
    links.push({ from, to, kind, label, shortLabel: label, note, certainty, ...(kind === "foreshadow" && { curve: -168 }),
      books: unique(pair.flatMap(e => e.books)), refs: unique(pair.flatMap(e => e.refs)), locator: pair.map(e => e.locator).join(" · ") });
  }
  link("gate", "wall", "divergence", "With Caeror", "Caeror explains the Obiteum awakening as a consequence of the Gate.");
  link("gate", "cian", "divergence", "With Cian", "The second awakening opens onto a separate life in Luceum.");
  link("loss", "pyre", "causal", "In mourning", "Ericius eulogises the son lost in the Iudicium.");
  link("ostius", "forum", "world-hop", "Back to Res", "The visitor passes through Luceum and returns to the capital.");
  link("pyre", "greeting", "foreshadow", "Two mourners", "Vis and Eidhin share a loss. Their return makes Callidus a plausible speaker.", "inferred");
  const chronology = {
    basis: "Follow the chapters across the break between novels. After the Gate, three lives unfold in separate rows. The traveller with Ostius belongs to Res even while he visits Luceum.",
    uncertainty: "Spacing gives reading order. No common clock ties the blow at the pyramid to the voice in Res. Chapter III places both men at the funeral. The guides leave the final identification open to argument.",
    travel: "Follow the two mourners from the symbolic pyre to the greeting. Between their visits, Emissa shows Vis what Military can do with a dead prisoner.",
    refs: sources.map((_, i) => i),
  };
  return read("-timeline", "Three lives after the Gate", chronology.basis, {
    chart: "timeline", archetype: "chronicle", calendar: "Selected scenes in chapter order",
    cartouche: [348, 43], tracks, eras, events, links, chronology,
    scale: { unit: "scene", xLeft: 163, xRight: 1360, breakGap: 23, segments },
    axis: { ticks: [
      { t: 2.5, segment: "school", label: "The match", major: true },
      { t: 9.5, segment: "worlds", label: "III · Funeral", major: true },
      { t: 15.5, segment: "worlds", label: "XXXIII · With Emissa", major: true },
      { t: 18.5, segment: "worlds", label: "LI · Detour", major: true },
      { t: 26, segment: "worlds", label: "LXXX · Return", major: true },
    ] },
    annotations: [
      { at: [203, 238], width: 227, title: "What changes first?", text: "Callidus gets the papers at recess. Belli still holds her seat when play resumes." },
      { at: [203, 790], width: 227, title: "A life in common", text: "Each Vis can remember the match. Only the one in Res hears Ericius speak at the pyre." },
      { at: [630, 395], width: 225, title: "What Emissa shows him", text: "A dead man can still speak. A prisoner gives Vis an account of Callidus’s sacrifice." },
      { at: [1083, 395], width: 242, title: "The same two mourners", text: "Vis hears a familiar voice. Eidhin looks past him and smiles. Could their friend be among the awakened?" },
    ],
  }, routes);
}
write(timeline());

function family() {
  const { cite, read } = series([[glossary, first, challenge], [ridge, funeral, second, recap, close]], [
    "Islington’s glossary gives the birth names and the Telimus family. The adoption and school friendship follow the guides.",
    "Caeror gives his account on the ridge in chapter I. Each branch carries the same family history to the Gate. Only the Vis in Res hears the final greeting.",
  ]);
  const houses = [
    { id: "telimus", name: "Telimus", color: "#5c4573" }, { id: "suus", name: "Suus", color: red },
    { id: "ericius", name: "Ericius", color: teal },
  ];
  const pedigree = tree({ rows: [142, 311, 519, 768], left: 75, right: 1325, gap: 88, couple: 58 });
  function member(id, row, house, name, epithet, record, more) {
    pedigree.person(id, row, name, epithet, { ...record, house, major: true, size: 18, w: 183, h: 68, solid: row === 2, ...more });
  }
  const relatives = note => cite([glossary], "The Will of the Many · glossary · Lerius, Ulciscor and Caeror", note);
  const split = note => cite([ridge, close], "The Strength of the Few · I, ridge conversation and plot summary", note);
  member("lerius", 0, "telimus", "Lerius", "Father of two sons", relatives("Lerius is father to Caeror and Ulciscor. The investigation of one brother will determine whom the other adopts."));
  member("caeror", 1, "telimus", "Caeror", "Reported dead",
    cite([glossary, ridge], "Glossary · Caeror and The Strength of the Few · I",
      "The first novel’s glossary reports Caeror’s death at the Academy. Vis meets him in Obiteum. His brother’s investigation began in Res."));
  member("relucia", 1, "telimus", "Relucia", "Also Sedotia", cite([glossary, first], "Glossary · Relucia and XXXVII–XXXVIII",
    "The Anguis agent and Ulciscor’s wife turn out to be one person. Vis learns this at Caeror’s commemoration."), { aliases: ["Sedotia"] });
  member("ulciscor", 1, "telimus", "Ulciscor", "Adopts Vis", cite([glossary, first], "Glossary · Hospius and V–VI · orphanage",
    "The visitor to Letens Prison is the senator Ulciscor. He offers Vis a place in his household to learn what happened to Caeror."), { aliases: ["Hospius"] });
  member("cristoval", 1, "suus", "Cristoval", "King of Suus", cite([glossary, recap], "Glossary · Cristoval and The Strength of the Few · LVIII–LX, LXXV",
    "The king is Diago’s father. In Luceum the restored Cristoval gives up his vitaerium to save his son."));
  member("father", 1, "ericius", "Ericius", "Gives the eulogy", cite([funeral], "The Strength of the Few · III · symbolic pyre",
    "Vis and Eidhin stand together as Ericius speaks of the son who already lies in the family crypt."));
  member("vis", 2, "suus", "Vis", "Born Diago", cite([glossary, first, challenge], "Glossary · Vis and Diago, V–VI, LIX–LX",
    "Diago of Suus takes the name Vis. The Telimus adoption opens the Academy to him. There he plays for a class seat and for his friend’s papers under different terms."), { aliases: ["Diago"], w: 217 });
  member("callidus", 2, "ericius", "Callidus", "The friend in Seven", cite([glossary, challenge, first, funeral], "Glossary · Callidus, LIX–LX, LXII–LXIV and The Strength of the Few · III",
    "Callidus took his father’s census papers. Vis gets them back during the match. Callidus supports Vis in the Iudicium, and his father later delivers the eulogy."), { w: 217 });
  member("siamun", 3, "suus", "Vis in Obiteum", "Siamun", split("Here Vis follows Caeror outside and learns that he has counterparts in two other worlds."));
  member("catenicus", 3, "suus", "Vis in Res", "Catenicus", cite([ridge, funeral, second, close], "The Strength of the Few · I, III and LXXX",
    "This Vis stands beside Eidhin twice at the Necropolis. SuperSummary includes Callidus among those restored. The familiar voice that greets Vis gives no name."));
  member("deaglan", 3, "suus", "Vis in Luceum", "Deaglán", cite([ridge, recap, close], "The Strength of the Few · I, LVIII–LX and LXXV",
    "This Vis meets Cristoval again and receives his gift. The Vis who comes through Luceum with Ostius has a different history."));
  const tie = (a, b, kind, label, note) => pedigree.link(a, b, kind, { label, note, pinLabel: true });
  for (const child of ["caeror", "ulciscor"]) tie("lerius", child, "parent", "Father", "Glossary · Lerius is father to both Telimus brothers.");
  pedigree.marry("relucia", "ulciscor", [], { note: "Glossary · Relucia is Ulciscor’s wife." });
  tie("ulciscor", "vis", "adoptive", "Adoption", "V–VI · Ulciscor adopts Vis to investigate Caeror’s reported death.");
  tie("cristoval", "vis", "parent", "Father", "Glossary · Cristoval is Vis’s father.");
  tie("father", "callidus", "parent", "Father", "III · Ericius speaks at the funeral of his son.");
  tie("vis", "callidus", "bond", "Friends", "LIX–LX and LXII–LXIV · First Vis gets the census papers back for Callidus. Then Callidus joins his team.");
  for (const id of ["siamun", "catenicus", "deaglan"]) {
    tie("vis", id, "world-split", "The Gate", "The Strength of the Few · I · Caeror describes three continuations of one life.");
  }
  const { nodes, edges, unions, crossings } = pedigree.layout();
  if (crossings.length) throw Error(crossings.join(", "));
  const words = (x, y, text, size = 24) => ({ at: [x, y], text, size, italic: true });
  const vignettes = [
    { name: "Two fathers", ...cite([glossary, first], "Glossary · Cristoval, Diago and Vis, V–VI · orphanage",
      "Birth and adoption lead to the same student at school."), marks: [
      words(1053, 141, "Cristoval’s son leaves Suus.", 32),
      words(1053, 185, "Ulciscor’s son enters the Academy.", 30),
    ] },
    { name: "The papers", ...cite([glossary, challenge, first], "Glossary · Foundation, LIX–LX and LXII–LXIV",
      "The red and white stones recall the game in which Vis recovers Callidus’s papers."), marks: [
      { path: "M155 486 L213 396 L271 486 Z", stroke: "pen", weight: 2, fill: red },
      { path: "M257 396 L373 396 L315 486 Z", stroke: "pen", weight: 2, fill: "card" },
      words(264, 536, "Vis recovers the papers."),
      words(264, 574, "Callidus joins his team."),
    ] },
    { name: "One past", ...split("Each version remembers the same early life. Caeror’s conversation with Vis belongs to Obiteum."), marks: [
      words(242, 750, "Three lives follow", 28), words(242, 792, "from one past.", 28),
    ] },
  ];
  return read("-kin", "Two fathers and a friend",
    "Follow the two lines into Vis. The diamond marks the adoption. A third household gives him a friend. Below the Gate the three cards represent continuations of the same young man. Only one stands beside Eidhin when Ericius speaks.",
    { chart: "genealogy", houses, nodes, edges, unions, vignettes, cartouche: [700, 46],
      bands: [
        { id: "family", kind: "house", label: "The Telimus brothers", top: 82, bottom: 366, left: 40, right: 777 },
        { id: "school", kind: "house", label: "Two schoolfriends", top: 452, bottom: 591, left: 607, right: 1355 },
        { id: "after", kind: "world", label: "After the Gate", top: 685, bottom: 861, left: 40, right: 1355 },
      ] });
}
write(family());

// The arrow ends at recess. The torn red line ends separately, at the
// unkept promise. Below, two pairs of dots stand for the same two mourners.
function witnesses() {
  const { read, cite } = series([[glossary, challenge, first, draw], [funeral, second, recap, close, listeners, readers]], caveats);
  const spec = [];
  let volume = 0;
  const put = mark => spec.push({ ...mark, books: [titles[volume]] });
  const words = (x, y, text, size = 24, style = "caption", tint = "ink") => put({ mark: "text", at: [x, y], text, style, size, tint });
  const rule = (points, tint = "gold", weight = 2, line = "solid") => put({ mark: "rule", points, tint, weight, line });
  const plaque = (id, x, y, w, title, tint, size, info, shape = "plain") => put({
    id, mark: "card", box: [x - w / 2, y - 35, w, 70], title, shape, size, tint, ...info,
  });
  const sketch = (id, name, at, path, tint, fill, info) => put({
    mark: "shape", id, name, at, path, tint, fill, weight: 4, ...info,
  });
  const pact = (scene, note) => cite([challenge, first], wager + " · " + scene, note);
  words(882, 77, "I · Who gives way at Foundation?", 42, "title");
  words(882, 117, "Two promises run through a single match.", 25);
  rule([[429, 141], [1350, 141]]);
  words(204, 207, "The stakes", 22, "heading");
  sketch("stones", "Two kinds of stone", [204, 288], "M-137 59 L-67 -63 L3 59 Z", "red", "red",
    cite([glossary], "Glossary · Foundation", "The red and white triangles recall the game pieces. Their positions here carry no claim about the moves or the players’ colours."));
  sketch("pledge", "The pledge", [204, 288], "M-4 -63 L136 -63 L66 59 Z", "ink", "paper",
    pact("the public wager", "Vis risks a pledge to Governance against Belli’s seat in Class Three. Two Praeceptors hear the terms."));
  words(204, 399, "Governance pledge", 29);
  words(204, 437, "against a seat in Three", 27);
  rule([[384, 164], [384, 443]]);
  words(560, 188, "At the start", 19, "heading");
  words(869, 188, "At recess", 19, "heading", "teal");
  words(1195, 188, "Play resumes", 19, "heading");
  rule([[421, 276], [421, 208], [1331, 208], [1331, 276]], "gold", 3);
  plaque("public", 564, 253, 266, "Two Praeceptors", "ink", 31, pact("the public terms",
    "The two teachers can attest to the wager. The later offer to Belli is private."));
  plaque("seat", 869, 253, 278, "Belli holds her seat", "teal", 31, pact("the break",
    "The handoff during the recess settles custody of the papers. Play has yet to decide who will sit in Three."));
  plaque("result", 1195, 253, 252, "Belli concedes", "ink", 34, pact("the result",
    "Only when Belli concedes does Vis take her seat. This is the outcome that the public wager recognises."));
  words(565, 329, "To Belli alone", 23);
  plaque("promise", 565, 382, 266, "Vis offers a draw", "red", 31,
    cite([first, draw, challenge], wager + " · the private terms", "Callidus took census papers from his father. Chapter Summaries and Book Series Recaps say Vis offers a draw if Belli returns them. Another account gives a concession. Both readings leave Belli in Three if Vis keeps his word."), "round");
  sketch("papers", "Papers to Callidus", [869, 361],
    "M-64 -24 V45 H50 V35 H62 V-44 H-44 V-34 H-54 V-24 Z M-44 -34 V34 H50 M-54 -24 V39 H39", "teal", "paper",
    pact("the recess", "Belli returns the census papers to Callidus. Vis has secured what he wanted for his friend before he breaks his word. Belli still holds her seat."));
  for (const [i, end] of [45, 28, 43, 9].entries()) rule([[842, 337 + 14 * i], [869 + end, 337 + 14 * i]], "teal", 3);
  put({ mark: "link", id: "handoff", from: "promise", to: "papers", arrow: "end", weight: 6, tint: "teal",
    name: "Belli keeps her part", ...pact("the handoff", "Belli acts on the private bargain while play is suspended.") });
  words(869, 441, "Callidus has the papers.", 27, "caption", "teal");
  rule([[947, 370], [984, 370], [997, 350]], "red", 5);
  rule([[1010, 389], [1023, 370], [1053, 370]], "red", 5);
  plaque("broken", 1195, 370, 263, "Vis plays on", "red", 37, pact("page 509 and the resumed match",
    "Vis’s rebuke invokes the betrayal of a confidence. In the chapter account, he keeps faith with Callidus by refusing to keep his word to Belli."), "round");
  words(1195, 441, "A promise broken", 25, "caption", "red");
  rule([[49, 470], [1350, 470]], "gold", 2.4, "double");

  volume = 1;
  words(700, 535, "II · Whose voice do they know?", 42, "title");
  words(267, 590, "III · The funeral", 21, "heading");
  words(700, 590, "XXXIII · Emissa", 21, "heading");
  words(1129, 590, "LXXX · The Cascade", 21, "heading");
  const pyre = note => cite([funeral], "III · Ericius’s eulogy", note);
  sketch("pyre", "A symbolic pyre", [143, 681],
    "M-44 29 Q-63 3 -29 -35 Q-29 -13 -17 -9 Q-2 -25 1 -65 Q32 -36 22 -11 Q33 -12 42 -30 Q57 5 43 29 Z",
    "red", "orange", pyre("Vis and Eidhin stand together while Ericius speaks. The pyre is symbolic. The body of his son lies elsewhere in the Necropolis."));
  rule([[87, 724], [199, 718], [88, 716], [200, 727]], "gold", 4);
  words(143, 766, "An empty pyre", 22);
  sketch("crypt", "The family crypt", [386, 682],
    "M-81 41 H81 V-8 C81 -79 -81 -79 -81 -8 Z M-62 41 V-8 C-62 -58 62 -58 62 -8 V41 M-43 23 H43 L48 0 H-48 Z M-48 0 L-39 -10 H39 L48 0",
    "teal", "teal", pyre("Callidus’s body already lies in the family crypt. The chapter gives a reason to ask about him when other dead people here begin to wake."));
  words(386, 766, "Callidus lies here.", 22, "caption", "teal");
  plaque("chamber", 700, 669, 322, "A prisoner speaks", "ink", 32, cite([second, recap], "XXXIII · from Belli’s grave",
    "Emissa takes Vis to a hidden chamber. Military sustains a dead prisoner who says Callidus claimed Vis’s identity to save him. This is the prisoner’s account."), "round");
  words(700, 742, "Emissa shows Vis how Military", 22);
  words(700, 772, "keeps the dead in service.", 22);
  const greeting = cite([second, close, recap, listeners, readers], last,
    "Eidhin smiles at someone beyond Vis. Both men mourned Callidus here and SuperSummary includes him among the awakened. He is the strongest possibility. A listener hears Aequa. Miscellany mentions Ulciscor without giving him the greeting. The speaker remains unnamed.");
  plaque("greeting", 1129, 670, 240, "Callidus?", "teal", 51, greeting);
  for (const sign of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = 1129 + sign * (125 + i * 23), height = 32 + i * 15;
    put({ mark: "shape", at: [x, 670], path: "M0 -" + height + " Q" + (sign * 36) + " 0 0 " + height, tint: "teal", weight: 4 });
  }
  words(1129, 745, "Eidhin smiles. Vis hears a voice.", 23);
  words(1129, 778, "The greeting gives no name.", 23);
  const pair = (prefix, x, note) => {
    for (const [who, dx, tint] of [["Vis", -21, "teal"], ["Eidhin", 21, "red"]]) {
      put({ mark: "dot", id: prefix + "-" + who.toLowerCase(), name: who + (prefix === "before" ? " at the pyre" : " at the Cascade"),
        at: [x + dx, 841], r: 14, tint, shape: "circle", ...note });
    }
    words(x, 893, "Vis and Eidhin", 27, "label");
  };
  pair("before", 267, pyre("Both men hear Ericius speak of Callidus."));
  pair("after", 1129, cite([second], "LXXX · objections and awakening",
    "Eidhin urges Vis to stop. He is still with Vis when a familiar voice calls out."));
  put({ mark: "link", id: "mourners", name: "The same two mourners", from: "before-eidhin", to: "after-vis",
    tint: "teal", arrow: "none", weight: 3.5, line: "dashed", ...cite([funeral, second], "III and LXXX · Necropolis",
      "The two men stand together at both scenes. Their shared loss helps explain Eidhin’s reaction.") });
  words(700, 893, "The same two mourners return.", 29, "caption", "teal");
  return read("-witnesses", "Vis and Callidus",
    "Read across the recess twice. The papers move first. Only later does the seat change hands. Below, follow Vis and Eidhin from the pyre to the Cascade. Open the greeting to compare the accounts.",
    { chart: "diagram", archetype: "board", spec, cartouche: [214, 100], subtitle: "A promise and a voice" });
}
write(witnesses());
