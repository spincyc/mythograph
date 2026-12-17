// Rebuild all four views with node tools/generators/empty-throne.js [data directory].
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { tree } = require("../kit/tree");
const { writeSheet } = require("../kit/write");
const { scenes, readingIndex } = require("../../research/scenes-v2/empty-throne.json");
const group = "empty-throne";
const [above, below] = readingIndex.map(b => b.title);
const titles = [above, below];
// Verification v7, empty-throne 4. The quoted exchange has a different source
// from the campaign synopsis and no known location within the Roost.
const evidence = { ...scenes, warning: {
  volume: 2, locator: "Those Below · p. 276, quoted in Reactor’s Paradise Regained",
  url: "https://reactormag.com/book-reviews-those-below-by-daniel-polansky/",
} };
const unique = xs => [...new Set(xs)];
function view(suffix, name, note) {
  const sources = [];
  const books = titles.map((title, i) => ({ title, sources: [], limits: [
    "Hodder UK preview, prologue and chapter 1. PT numbers identify digital leaves. Bas predicts settlement. Only the refusal takes place here.",
    "Hodder UK preview, chapters 1–2 and opening of chapter 3. The two visits to the Fifth Rung have no common date. The embassy warning survives here in a later quotation.",
  ][i], routes: [] }));
  function refs(...keys) {
    return unique(keys.map(key => {
      const { url, volume } = evidence[key];
      const local = books[volume - 1].sources;
      if (!local.includes(url)) local.push(url);
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    }));
  }
  function cite(key, ...more) {
    const sc = evidence[key];
    return { locator: sc.locator, refs: refs(key, ...more) };
  }
  function route(volume, name, time, note, rows) {
    const book = books[volume - 1];
    const visits = rows.map(([id, place, label, keys, note, links]) => {
      refs(...keys);
      const refsHere = unique(keys.map(k => book.sources.indexOf(evidence[k].url)));
      const locator = keys.map(k => evidence[k].locator).reduce((acc, value) => {
        const start = value.slice(0, value.lastIndexOf("PT"));
        return acc.startsWith(start) && value.includes("PT") ? acc + ", " + value.slice(start.length) : acc + " · " + value;
      });
      return { id, place, label, locator,
        note, refs: refsHere, links };
    });
    book.routes.push({ name, time, note, stops: visits.map(v => v.place), visits, major: true,
      refs: unique(visits.flatMap(v => v.refs)) });
  }
  const sheet = { id: group + suffix, companion: group, title: "The Empty Throne",
    name, author: "Daniel Polansky", category: "Science fiction", preview: [0, 0, 1400, 960], note, sources, books };
  return { sheet, refs, cite, route };
}

const link = (label, view, dest) => ({ label, hash: "#" + group + "-" + view + "?" + dest });
const spot = (x, y, dx, dy) => ({ at: [x, y], offset: [dx, dy], major: true, kind: "illustrated" });
const caption = (x, y, size = 19, kind = "chamber") => ({ at: [x, y], size, kind });
const brick = (x, y, w, h, tint) => K.shape(K.box(x, y, w, h), "masonry", tint, "brick");
const teal = "#297572", russet = "#9c4f38", brass = "#cca153";

// The road is seen from overhead. The facing riders enlarge the moment
// of refusal. There is no ground connection from the March to the city.
function march() {
  const road = K.smooth([[218, 295], [225, 409], [213, 480], [241, 532], [231, 660]]);
  return K.group(
    K.shape(K.box(22, 174, 410, 759), "interior", "#eee0bb"),
    K.shape(K.ribbon(road, 58, 30), "interior", "#cfb588"),
    [-1, 1].map(s => K.times(4, i => K.times(3, j => B.tent(225 + s * (60 + j * 48),
      260 + i * 50, { w: 44, h: 30, stripe: i % 2 ? "#ab7e52" : "#996142" })))),
    B.tent(225, 322, { w: 78, h: 54, flag: russet, stripe: russet }),
    F.fire(225, 391, { scale: 2.2 }),
    F.rider(130, 714, { scale: 4.4, horseTint: "#704831", tint: russet, dress: "cloak" }),
    F.rider(323, 714, { scale: 4.4, flip: true, horseTint: "#948476", tint: teal, dress: "cloak" }),
    K.line([[57, 714], [391, 714]], 2),
    K.line([[69, 802], [383, 802]], 1.2, "guide"),
    K.line([[69, 821], [69, 785]], 1.4), K.line([[383, 821], [383, 785]], 1.4));
}

// Two dials stand for Calla’s memory. The hands are emblems, not times.
function dial(x, y) {
  return K.group(K.shape(K.ring(x, y, 39, 39, 48), "metal", brass),
    K.shape(K.ring(x, y, 33, 33, 48), "interior", "#f1e2ba"),
    K.times(12, i => K.line(K.turned([[x, y - 31], [x, y - 25]], i * 30, x, y), 1.8)),
    K.line([[x - 13, y - 8], [x, y], [x + 15, y - 16]], 3),
    K.shape(K.ring(x, y, 3.5), "metal", russet));
}
const floors = [140, 240, 340, 440, 650];
const widths = [285, 402, 512, 637, 826];
const left = 514;
const rungs = ["First", "Second", "Third", "Fourth", "Fifth"];
function roost() {
  const shore = 1247, chamber = 825;
  const pump = 1000;
  const pipe = K.smooth([[1278, 712], [1212, 696], [1120, 676], [1020, 657],
    [950, 627], [896, 527], [767, 456], [666, 431]]);
  const lift = [[1212, 696], [1120, 676], [1020, 657], [950, 627], [896, 527], [767, 456], [666, 431]];
  return K.group(
    // The steps are an index to the rungs, with a larger scale at street level.
    floors.slice(0, 4).map((y, i) => [
      brick(left, y, widths[i], floors[i + 1] - y, i < 2 ? "#d2bf91" : "#b8a988"),
      K.shape(K.box(left - 4, y, widths[i] + 10, 10), "metal", "#9b7956"),
      i < 2 && dial(left + 52 + i * 112, y - 42),
    ]),
    K.shape(K.box(left, 445, 637, 205), "interior", "#dcc399"),
    K.shape(K.box(left, 644, shore - left, 292), "foundation", "#87765f", "diagonal"),
    K.shape(K.box(left, 695, 675, 185), "cutaway", "#d4b98b"),
    K.shape(K.box(pump - 24, 617, 48, 110), "cutaway", "#d4b98b"),
    K.wall(left + 24, 504, 43, 140, { stuff: "stone", tint: "#655e56" }),
    K.times(3, i => B.house(650 + i * 67, 573, { w: 63, floors: 3, floor: 25,
      roofs: "hip", pitch: 21, chimney: false, tint: "#c2ab84", roofTint: "#906048" })),
    K.wall(pump - 48, 520, 96, 124, { stuff: "brick", tint: "#ad805f" }),
    K.roof(pump - 52, 520, 104, 40, { style: "gable" }),
    K.door(pump - 21, 577, 42, 67, { open: true }),
    K.line([[left, 644], [881, 644]], 3.5, "deck"),
    K.line([[pump + 24, 644], [shore, 644]], 3.5, "deck"),
    F.person(600, 644, { scale: 2.7, dress: "cloak", hat: "hood", tint: teal, pose: "walk" }),
    [1100, 1153].map(x => [F.person(x, 644, { scale: 2.7, flip: true, pose: "walk", tint: russet }),
      F.crate(x + 18, 622, { scale: 1.85 })]),
    F.person(820, chamber, { scale: 2.7, pose: "point", tint: russet }),
    [917, 954, 989].map((x, i) => F.person(x, chamber, { scale: 2.7, flip: true,
      tint: i ? "#766445" : teal })),
    K.line([[785, chamber], [1040, chamber]], 2.3, "deck"),
    K.water(shore, 664, 133, 272, { tint: "#83b5ba", waves: 18 }),
    K.water(770, 834, 414, 44, { tint: "#83b5ba" }),
    K.shape(K.ribbon(pipe, 34), "metal", "#8f7347"),
    K.shape(K.arrow(lift, { tail: 15, neck: 19, head: 60, length: 59 }), "metal", "#145e65"),
    K.shape(K.arrow([[797, 854], [1011, 854], [1168, 854]],
      { tail: 15, neck: 19, head: 36, length: 42 }), "metal", "#145e65"));
}
function section() {
  const { sheet, refs, route } = view("", "The plain and the Roost",
    "Bas rides south to meet a man who can refuse his terms. Seed follows a guide below the Fifth. Calla has to find her own bearings. Read the plain from above, north up, and the Roost in section, east at right. These are separate sketches. The buildings, costumes, rung spacing and paths are illustrative. The two arrows give directions seen at different places. No one traces a circuit.");
  const settlements = {
    "Western Army camp": spot(225, 335, 0, 25), "South road": spot(237, 530, -24, 1),
    "Plain between camps": spot(224, 678, 0, 64),
    "Near the docks": spot(757, 626, -5, -19), "Pumphouse": spot(1000, 612, 0, -50),
    "Meeting chamber": spot(1000, 757, -18, -9),
    "Basalt walls": spot(559, 603, 19, -10), "Eastern quay": spot(1224, 623, 12, -17),
  };
  const titles = {
    "Those Above · the March": caption(227, 206, 17, "tier"),
    "Bas and Hamilcar": caption(126, 492, 16),
    "Bas": caption(130, 578, 23), "Mykhailo": caption(323, 578, 23),
    "Salt Flats": caption(103, 784), "Pau": caption(360, 784),
    "Mykhailo recalls free passage": caption(224, 845, 21),
    "He refuses Bas’s terms": caption(224, 896, 25, "warning"),
    "Those Below · the Roost": caption(1103, 94, 22, "polity"),
    "Calla remembers clocks": caption(1116, 169, 23),
    "Below the Third": caption(1185, 280, 21, "tier"),
    "Calla loses her bearings": caption(1185, 322, 22),
    "Water climbs uphill": caption(1210, 405, 23, "river"),
    "Porters climb": caption(1193, 515, 19),
    "Fifth Rung": caption(633, 680, 19, "tier"),
    "Seed sees the current": caption(641, 752, 19),
    "flow towards the bay": caption(641, 786, 19),
    "The bay": caption(1313, 830, 21, "sea"),
    "Thistle speaks as Pyre": caption(911, 916, 22, "chamber"),
    ...Object.fromEntries(rungs.slice(0, 4).map((name, i) => [name + " Rung",
      caption(left + [177, 284, 284, 356][i], floors[i] - 33, 18, "tier")])),
  };
  refs("city", "handover", "south", "greeting", "grant", "riverclaim", "refusal",
    "east", "pump", "opening", "chamber", "names", "crossing", "lost", "quay");
  route(1, "Bas and Hamilcar", "Chapter 1 · Late summer", "Isaac keeps command in camp. The others ride south, but Bas cannot secure Mykhailo’s agreement.", [
    ["bas/camp", "Western Army camp", "Isaac holds command", ["city", "handover"], "Bas stands at the centre of the Western Army’s temporary city. He leaves Isaac in charge."],
    ["bas/south", "South road", "A ride to the parley", ["south"], "Hamilcar rides with Bas to the meeting between camps."],
    ["bas/parley", "Plain between camps", "Terms refused", ["greeting", "grant", "riverclaim", "refusal"], "Mykhailo recalls moving freely between the Salt Flats and the Pau. He rejects Bas’s terms. Bas expects settlers even after a defeat.",
      [link("Hear Bas’s forecast", "claims", "item=settlers"), link("The parley in sequence", "timeline", "event=refusal")]],
  ]);
  route(2, "Seed", "Chapter 1 · The Fifth Rung", "Seed follows Thistle east, then down. He knows his old enemy by one name and hears another.", [
    ["seed/docks", "Near the docks", "A rumour of Pyre", ["watch", "east"], "Seed, Dray and Quail follow Thistle east. Seed remembers what he has heard about Pyre."],
    ["seed/pumps", "Pumphouse", "Water goes up", ["pump", "opening"], "The pumps lift water from the bay. Thistle uncovers an opening and leads the others down."],
    ["seed/chamber", "Meeting chamber", "The current runs back", ["chamber", "names"], "Water rushes towards the bay. The speaker for the Five-Fingers is Thistle to Seed and Pyre to the narrator.",
      [link("One speaker, two names", "claims", "item=thistle")]],
  ]);
  route(2, "Calla", "Chapter 3 · Opening", "Calla enters the Fifth in disguise. Her old guides fail her. She locates the quay by the eastern base.", [
    ["calla/walls", "Basalt walls", "Below the Third", ["crossing", "lost"], "Pipes run among the tenements. Calla remembers the clocks above her, but the signs here leave her lost.",
      [link("The previous evening", "timeline", "event=summons")]],
    ["calla/quay", "Eastern quay", "Goods climb uphill", ["quay"], "At the eastern base Calla sees porters carrying goods uphill. Her account distinguishes plantation food from tribute and trade."],
  ]);
  const levels = rungs.map((name, i) => ({ level: i + 1, code: String(i + 1), name: name + " Rung", canonical: true,
    xLeft: left, xRight: left + widths[i], yTop: i ? floors[i - 1] : 40, yBottom: floors[i] }));
  const leg = (from, to, via) => ({ from, to, directed: true, via, mode: "land" });
  return { ...sheet, geography: { chart: "elevation", horizon: 956, cartouche: [227, 68],
    panels: { x: [455] }, scale: { label: "Two sketches · no common scale" }, allLevels: false,
    levels: { label: "The five rungs", description: "The lower cut exposes the chamber beneath the Fifth.", levels } },
    scene: K.group(march(), roost()), places: { settlements, titles,
      regions: { "The March": [18, 164, 418, 768], "The Roost": [470, 20, 910, 910], "Beneath the Fifth": [495, 447, 882, 483] },
      details: { "Bas’s fire": { at: [225, 387], minZoom: 2.5, offset: [0, 32] },
        "Five-Fingers": { at: [820, 799], minZoom: 2, offset: [-18, 16] } } },
    passages: [
      leg("Western Army camp", "South road", [[225, 409], [213, 480]]),
      leg("South road", "Plain between camps", [[241, 584]]),
      leg("Near the docks", "Pumphouse", [[858, 625], [973, 627]]),
      leg("Pumphouse", "Meeting chamber", [[1000, 664], [1000, 717]]),
      leg("Basalt walls", "Eastern quay", [[605, 595], [730, 592], [866, 603], [1092, 588]]),
    ] };
}

function claims() {
  const { sheet, cite } = view("-claims", "Who gets the last word?",
    "Mykhailo answers Bas’s offer. He cannot settle the question of who will work the fields. Follow the dashed lines through the two possible outcomes of a battle. On the Fifth Rung Seed can correct a name in his own mind, but the narrator gets the next word. Calla recognizes a trade route when she can scarcely read the streets.");
  const spec = [];
  const add = (book, mark) => spec.push({ ...mark, books: [book] });
  const text = (book, x, y, words, size, style = "label", tint = "ink") =>
    add(book, { mark: "text", text: words, at: [x, y], style, size, tint });
  const card = (id, key, box, title, words, note, opts = {}) =>
    add(titles[evidence[key].volume - 1], { mark: "card", id, box, title, text: words,
      shape: "plain", size: 25, note, ...cite(key), ...opts });
  const join = (id, key, from, to, note, opts = {}) =>
    add(titles[evidence[key].volume - 1], { mark: "link", id, from, to, arrow: "end", weight: 2.5,
      note, ...cite(key), ...opts });

  spec.push({ mark: "rule", points: [[865, 48], [865, 912]], weight: 1.3 });
  text(above, 621, 76, "Those Above · PT20–22", 15, "heading");
  text(above, 621, 128, "Who can promise the fields?", 31);
  text(above, 216, 225, "Bas", 31, "title", "red");
  text(above, 632, 225, "Mykhailo", 31, "title", "teal");
  card("grant", "grant", [55, 249, 322, 86], "Longinus’s grant", "Bas invokes an earlier promise.",
    "Bas invokes Longinus’s grant as a reason to accept Aeleria’s claims.", { shape: "page", tint: "red" });
  card("ride", "grant", [465, 249, 335, 86], "One season together", "Riding together bound him to nothing.",
    "Mykhailo denies that a season of riding together committed him to the terms Bas sets out.", { tint: "teal" });
  join("objection", "grant", "grant", "ride", "Mykhailo rejects the obligation that Bas reads into their past.");
  text(above, 125, 389, "Salt Flats", 23);
  text(above, 732, 389, "Pau", 23);
  join("passage", "riverclaim", [205, 382], [664, 382],
    "Mykhailo remembers moving freely between these two places. His memory leaves the bounds of ownership open. The river in the prologue remains unnamed.",
    { ...cite("riverclaim", "river"), arrow: "both", label: "He remembers free passage", size: 20, width: 330, tint: "teal" });
  card("expectation", "refusal", [49, 442, 344, 89], "Bas looks ahead", "The army could lose.", "Bas separates the fate of the Western Army from the future of settlement.", { tint: "red" });
  card("refused", "refusal", [449, 442, 366, 89], "Mykhailo refuses", "The parley ends here.",
    "Mykhailo rejects Bas’s offer on the plain. No land changes hands in this exchange.", { size: 31, shape: "box", tint: "teal", weight: 3 });
  text(above, 436, 595, "Two possible outcomes", 17, "heading");
  for (const [id, x, label] of [["victory", 211, "If Bas wins"], ["defeat", 641, "Even if Bas loses"]]) {
    card(id, "refusal", [x - 168, 614, 336, 68], label, undefined,
      "A possible result of battle in Bas’s argument. The encounter between the camps supplies no result.",
      { size: 29, shape: "round", line: "dashed", tint: "red" });
    join(id + "-claim", "refusal", id, "settlers", "Bas expects the same movement into the fields either way.",
      { line: "dashed", weight: 4.5, tint: "red" });
  }
  // Parallel furrows taper into the two lines of Bas’s prediction.
  for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
    const x = 426 + side * (266 + 13 * i);
    add(above, { mark: "rule", points: [[x, 911], [x - side * (62 - 5 * i), 713]], tint: "gold", weight: i % 2 ? 1.2 : 3.1 });
  }
  card("settlers", "refusal", [212, 764, 428, 138], "Aelerian settlers", "Bas expects them in the fields.",
    "The army can lose a battle, yet Bas expects Aeleria to keep expanding. In his forecast the settlers do the lasting work. The preview ends before that prediction can be tested.",
    { size: 34, shape: "box", line: "dashed", tint: "red", weight: 3.4 });

  text(below, 1112, 70, "Those Below · PT14", 16, "heading");
  text(below, 1112, 122, "One man speaks", 36, "title");
  card("pyre", "names", [976, 154, 272, 84], "Pyre", "Seed thinks of the leader.",
    "The name of the militant leader comes to Seed first.", { size: 29 });
  // An eye encloses the name Seed insists on seeing.
  for (const side of [-1, 1]) {
    const rim = K.smooth([[897, 379], [1010, 379 + side * 79], [1112, 379 + side * 97],
      [1214, 379 + side * 79], [1327, 379]]);
    add(below, { mark: "shape", points: K.ribbon(rim, 2, 8).map(p => p.map(K.round)), tint: "teal", fill: "teal", weight: 2 });
  }
  add(below, { mark: "dot", shape: "ring", at: [1112, 379], r: 86, tint: "teal" });
  card("thistle", "names", [1039, 344, 146, 70], "Thistle", undefined,
    "Seed corrects Pyre to Thistle in his thoughts. His old antagonist still stands before him.", { size: 39, tint: "teal" });
  text(below, 1112, 266, "Seed corrects himself", 21, "caption", "teal");
  card("reply", "names", [922, 521, 380, 86], "Pyre", "The narrator names him again.",
    "The same man now challenges the permanence of Seed’s own name. The narration calls him Pyre again.", { name: "Pyre replies", size: 30 });
  text(below, 1112, 657, "Calla · PT20–22", 16, "heading");
  card("clocks", "lost", [897, 684, 430, 96], "Which way?", "She remembers clocks on two rungs.",
    "Below the Third, signs fail Calla. Clocks mark her memories of the First and Second. Her confusion cannot tell us whether the Fifth has clocks.", { tint: "teal", size: 27 });
  card("quay", "quay", [922, 826, 380, 82], "The eastern quay", "Porters carry goods uphill.",
    "Calla can locate the quay along the eastern base. She can also distinguish plantation food from tribute and trade.",
    { size: 26, shape: "round", tint: "teal" });
  join("recognition", "quay", "clocks", "quay", "Calla finds a point of reference in the work of the porters.", { tint: "teal" });
  return { ...sheet, geography: { chart: "diagram", archetype: "board", cartouche: [223, 107], spec } };
}

function chronology() {
  const { sheet, cite, refs } = view("-timeline", "The limits of victory",
    "Read across in the order Polansky tells it. Read down from a claim to the answer it gets. Mykhailo refuses Bas’s terms and the narrator questions the victory at Bod’s Wake. A review supplies Bas’s later commission.");
  sheet.books[0].limits += " Reader Dad reports the later levy against the Eternals.";
  const tracks = [
    ["past", "Recollection", "Earlier events", "#8b6036"],
    ["scene", "In the scene", "What happens", "#166f70"],
    ["claim", "Claims", "A name or promise", "#a93d39"],
    ["answer", "Replies", "What holds up", "#445c91"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], links = [], segments = [], eras = [], ticks = [];
  function sequence(volume, id, label, list) {
    const t0 = events.length, t1 = t0 + list.length;
    const book = sheet.books[volume - 1];
    segments.push({ id, t0, t1, mode: "linear", weight: list.length, breakAfter: id !== "quay" });
    const dates = list[0][0] === "legion" ? "Review" : "PT" + evidence[list[0][0]].pt + "–" + evidence[list.at(-1)[0]].pt;
    eras.push({ id, label, dates, segment: id, t0, t1 });
    const section = list.map(([key, track, name, note, more = [], major = false]) => {
      const sc = evidence[key], date = sc.pt ? "PT" + sc.pt : "Reader Dad";
      const e = { id: key, name, date, t: events.length + 0.5, track, segment: id, era: id,
        readingOrder: events.length + 1, readingSegment: book.title, books: [book.title],
        kind: track === "answer" ? "revelation" : "milestone", major, note, ...cite(key, ...more) };
      if (track === "past") e.narrativeRole = "flashback";
      events.push(e);
      return e;
    });
    section.forEach(({ t, date }, i) => {
      if (i === 0 || i === section.length - 1 && i >= 2) ticks.push({ t, label: date, segment: id, major: true });
    });
  }
  sequence(1, "march", "Those Above · Prologue and camp", [
    ["river", "scene", "River east of the host", "A river runs southwest to the bay in early summer. The prologue gives no name for it."],
    ["rout", "scene", "The infantry breaks", "A charge breaks the infantry below the imagined vulture and god."],
    ["wake", "past", "Dycia wound", "Bas wakes remembering an injury nearer twenty years ago than fifteen. The date stays uncertain."],
    ["deputy", "scene", "News of a messenger", "Bas wants news. His second has worked with him for nearly fifteen years."],
    ["city", "claim", "20,000 soldiers", "The Western Army counts twenty thousand men. Its temporary city also houses a crowd of followers outside that figure."],
    ["birth", "answer", "Born in a yurt", "The minstrels give Bas a battlefield birth. The narrator places it in a yurt instead.", [], true],
    ["rounds", "scene", "Cheers in camp", "Soldiers acclaim Bas in the southeast of the camp."],
    ["return", "scene", "Back at the fire", "The commander’s return to his fire reassures his officers."],
    ["invitation", "claim", "In half an hour", "The emissary announces the time of a meeting between camps. No one measures the ride by that appointment."],
    ["dycia", "past", "Dycians pressed", "After five years of conquest Aeleria pressed three thousand Dycians into service. The memory bears on Hamilcar’s auxiliaries."],
    ["handover", "scene", "Isaac takes command", "Bas entrusts the army to Isaac for the duration of the parley."],
  ]);
  sequence(1, "parley", "The parley", [
    ["south", "scene", "South road", "In late summer Bas and Hamilcar ride out on the south road."],
    ["greeting", "scene", "Bohdan’s son", "Hamilcar spots the Hetman five minutes before Bas does. The greeting gives Mykhailo’s father’s name."],
    ["grant", "claim", "Longinus’s grant", "Bas invokes the grant. Mykhailo denies that riding together bound him to it.", [], true],
    ["riverclaim", "past", "Free passage", "Mykhailo remembers going freely between the Salt Flats and the Pau."],
    ["refusal", "answer", "Terms refused", "Bas expects Aelerian settlers even if his army loses. Mykhailo rejects the offer. Settlement remains a prediction.", [], true],
    ["rideback", "scene", "The turn home", "As Bas turns towards camp Hamilcar makes a forecast of his own. The outcome remains open."],
  ]);
  sequence(1, "levy", "Later", [
    ["legion", "claim", "A new legion", "Reader Dad reports Bas’s promotion and the levy for war against the Eternals. This is a different campaign from the Marcher parley."],
  ]);
  sequence(2, "seed", "Those Below · Seed", [
    ["watch", "past", "Seed’s injury", "Seed dates his eye injury to two and a half years before this encounter."],
    ["east", "claim", "Rumours of Pyre", "Near the docks Thistle leads the way east. Seed remembers reports of a leader called Pyre."],
    ["pump", "scene", "Water uphill", "The pumphouse lifts water from the bay."],
    ["opening", "scene", "The opening", "Thistle uncovers an opening. Seed, Dray and Quail follow him down."],
    ["chamber", "claim", "Five-Fingers", "In the chamber water rushes towards the bay. Thistle names the group he speaks for."],
    ["speech", "past", "An earlier life", "Thistle contrasts his old conduct with what he now intends."],
    ["names", "answer", "Pyre speaks", "Seed corrects Pyre to Thistle in his own mind. The narrator calls the speaker Pyre again.", [], true],
  ]);
  sequence(2, "front", "Salucia", [
    ["departure", "past", "Eighteen months", "Eudokia last saw her stepson leading the army north from the capital eighteen months ago."],
    ["consent", "past", "Six months waiting", "The army waited six months at the frontier for consent from the Roost. Winter imposed a separate delay."],
    ["bod", "answer", "A qualified victory", "The Salucians withdrew north from Bod’s Wake. The narrator qualifies the victory Eudokia’s publicists claim.", [], true],
    ["visit", "scene", "Outside Oscan", "Nearly four months after Bod’s Wake the army still faces Oscan. Konstantinos reports ten deaths from disease a day. The report gives no total."],
    ["peace", "claim", "A free city?", "Konstantinos reports a proposal. Eudokia doubts that peace would last."],
    ["senate", "past", "The Marcher revolt", "Two of three themas in the Senate vote come from the Marches. Eudokia recalls her part in the earlier revolt."],
    ["power", "answer", "Who commands?", "Eudokia promises glory while reserving power for herself."],
  ]);
  sequence(2, "quay", "Calla", [
    ["crossing", "scene", "Basalt walls", "In disguise Calla enters the Fifth Rung. Pipes run among the tenements."],
    ["lost", "answer", "The signs fail", "Calla remembers clocks on the First and Second. Below the Third she loses her bearings."],
    ["summons", "past", "The night before", "Calla recalls the Aubade’s commission the previous evening. The order to investigate came before the crossing.", [], true],
    ["quay", "scene", "Eastern quay", "Calla locates the quay at the eastern base and sees porters climbing with goods."],
  ]);
  function connect(from, to, kind, label, note) {
    links.push({ from, to, kind, label, shortLabel: label, note, books: [titles[evidence[from].volume - 1]],
      locator: [evidence[from].locator, evidence[to].locator].join(" · "), refs: refs(from, to) });
  }
  connect("invitation", "south", "causal", "Appointment", "The invitation brings Bas out onto the plain.");
  connect("grant", "refusal", "causal", "His answer", "Mykhailo rejects the terms Bas offers.");
  connect("east", "names", "foreshadow", "Pyre again", "The name Seed recalls at the docks returns in the chamber.");
  connect("visit", "departure", "retrograde", "Eighteen months back", "Count back from the visit to the departure. The wait at the frontier falls inside the interval.");
  connect("summons", "crossing", "causal", "The Prime sends her", "The commission explains the disguised visit, although the reader learns of it later.");

  const chronology = {
    basis: "The Hodder preview leaves order the scenes within each opening. Each step follows a passage. Reader Dad supplies a separate account of Bas’s later levy.",
    uncertainty: "The gap between books is unknown. Seed, Eudokia and Calla have separate clocks. Six months waiting and nearly four months since Bod’s Wake fall within the eighteen months since departure.",
    travel: "Read from the basalt walls to Calla’s memory of the night before. The commission explains why she is already on the Fifth.",
    refs: refs("grant", "refusal", "legion", "names", "departure", "visit", "crossing", "summons") };
  // A timeline cites every event globally. Only sources for the selected
  // tours belong to the routes in the volume navigator.
  sheet.books.forEach(b => { b.sources = []; });
  function tour(volume, name, ids, note) {
    const book = sheet.books[volume - 1], rows = ids.map(id => events.find(e => e.id === id));
    const local = unique(rows.flatMap(e => e.refs)).map(index => {
      const url = sheet.sources[index];
      if (!book.sources.includes(url)) book.sources.push(url);
      return book.sources.indexOf(url);
    });
    book.routes.push({ name, major: true, stops: rows.map(e => e.name), note, refs: local });
  }
  tour(1, "The Western Army", ["wake", "deputy", "city", "birth", "rounds", "return", "invitation", "dycia", "handover"],
    "Chapter 1 · PT9–17. The messenger returns to the camp and Bas leaves his deputy in charge.");
  tour(1, "Bas and Mykhailo", ["handover", "south", "greeting", "grant", "riverclaim", "refusal", "rideback"],
    "Chapter 1 · PT17–23. The two men give different accounts of the past before Mykhailo refuses.");
  tour(2, "Seed", ["watch", "east", "pump", "opening", "chamber", "speech", "names"], "Chapter 1 · PT8–14. Pyre’s name returns when the man Seed knows as Thistle speaks.");
  tour(2, "Eudokia", ["departure", "consent", "bod", "visit", "peace", "senate", "power"], "Chapter 2 · PT15–19. Eudokia’s visit frames the recollection of a long campaign.");
  tour(2, "Calla", ["crossing", "lost", "summons", "quay"], "Chapter 3 · PT20–22. The preceding evening comes back to Calla after the crossing.");
  return { ...sheet, geography: { chart: "timeline", archetype: "chronicle", cartouche: [290, 36],
    calendar: "Passages in reading order", chronology, tracks, eras, events, links,
    scale: { unit: "passage", xLeft: 160, xRight: 1368, breakGap: 16, segments }, axis: { ticks } } };
}

// These are two small pedigrees in a much larger field of obligations.
// The same people can be described by more than one kin term.
function kin() {
  const { sheet, cite, refs } = view("-kin", "Kinship and command",
    "The greeting gives Mykhailo a father. Two names for Konstantinos’s relation to Eudokia survive in a single chapter. Read both lines between them. The other ties follow an order, an introduction or a warning. Their placement carries no claim about age.");
  sheet.books[1].limits += " The kin terms come from chapter 2. Reactor quotes the warning on page 276 without a secure rung or campaign date.";
  const rows = [214, 458, 672, 840];
  const t = tree({ rows });
  const positions = new Map();
  function person(id, row, x, name, epithet, keys, note, extra) {
    positions.set(id, x);
    t.person(id, row, name, epithet, { ...cite(...keys), note, major: true, size: 18, w: 155, h: 60, ...extra });
  }
  person("bohdan", 0, 161, "Bohdan", "Named in greeting", ["greeting"],
    "The salutation gives the name of Mykhailo’s father.");
  person("hetman", 1, 161, "Mykhailo", "Hetman", ["greeting", "refusal"],
    "The son of Bohdan rejects Bas’s terms on the plain.", { solid: true });
  person("bas", 1, 525, "Bas Alyates", "Western Army", ["grant", "handover"],
    "Bas entrusts the army to Isaac before riding out with Hamilcar. Mykhailo disputes the grant he invokes.", { solid: true });
  person("isaac", 2, 181, "Isaac", "Deputy", ["deputy", "handover"],
    "After nearly fifteen years with Bas, Isaac has temporary command of the camp.");
  person("hamilcar", 2, 525, "Hamilcar", "Rides with Bas", ["handover", "greeting"],
    "Hamilcar sights Mykhailo five minutes before Bas does.");
  person("eudokia", 0, 860, "Eudokia", "Reserves authority", ["power", "departure", "peace", "senate", "warning"],
    "She promises Konstantinos glory and keeps power. A later quotation has her warning Calla.", { solid: true });
  person("general", 1, 860, "Konstantinos Aurelia", "Before Oscan", ["departure", "peace", "senate", "visit"],
    "The same man is Eudokia’s stepson on PT15 and PT17 and her nephew on PT18. Neither term supplies another named parent or a marriage.", { w: 240, solid: true });
  person("calla", 0, 1221, "Calla", "Chief seneschal", ["summons", "warning"],
    "In the opening of chapter 3, Calla recalls the Aubade’s order. In the later passage quoted by Reactor, Eudokia speaks to her directly.");
  person("aubade", 1, 1221, "The Aubade", "Holds the office of Prime", ["summons"],
    "He sends Calla to investigate. Prime is his office.", { forms: [
      { name: "Prime", kind: "title", context: "The office he holds when he sends Calla", refs: refs("summons") },
    ] });
  person("thistle", 2, 816, "Thistle", "Pyre · Five-Fingers", ["names", "chamber"],
    "Seed calls him Thistle in his thoughts. The narrator calls the same speaker Pyre. He speaks for the Five-Fingers.", { aliases: ["Pyre"], solid: true,
      forms: [{ name: "Pyre", kind: "alias", context: "The narrator’s name for the speaker", refs: refs("names") }] });
  person("seed", 2, 1161, "Seed", "Recognizes Thistle", ["names", "opening"],
    "Seed follows his former enemy into the chamber. The man with two names questions whether Seed will keep his own.");
  for (const [id, x, name] of [["dray", 1000, "Dray"], ["quail", 1265, "Quail"]])
    person(id, 3, x, name, "With Seed", ["opening"], name + " follows Thistle below with Seed.");

  // Edges do not take refs in the genealogy grammar. Put the locator on
  // each tie and the numbered evidence on the people and engravings.
  function tie(from, to, kind, label, key, extra = {}) {
    t.link(from, to, kind, { label, note: evidence[key].locator + " · " + label, pinLabel: true, ...extra });
  }
  tie("bohdan", "hetman", "parent", "father", "greeting");
  tie("bas", "hetman", "bond", "offers terms", "grant");
  tie("isaac", "bas", "bond", "deputy", "deputy");
  tie("hamilcar", "bas", "bond", "accompanies", "handover");
  tie("eudokia", "general", "kin", "stepson", "departure", { via: [[673, 336]], pinLabel: false });
  tie("eudokia", "general", "kin", "nephew", "senate", { via: [[1047, 336]], pinLabel: false, dotted: true });
  tie("eudokia", "calla", "bond", "warns · p. 276", "warning");
  tie("aubade", "calla", "bond", "commissions", "summons");
  tie("seed", "thistle", "bond", "recognizes", "names");
  tie("dray", "seed", "bond", "accompanies", "opening");
  tie("quail", "seed", "bond", "accompanies", "opening");

  // Pin the two pairs on their own axes, leaving room between them for
  // the disputed kin labels. Only Bohdan and Mykhailo have a descent.
  const layout = t.layout();
  const nodes = layout.nodes.map(({ generation, ...p }) => ({ ...p, at: [positions.get(p.id), p.at[1]],
    ...(["bohdan", "hetman"].includes(p.id) && { generation }) }));
  const text = (x, y, words, size, italic = false) => ({ text: words, at: [x, y], size, italic });
  const rule = (x, y, width) => ({ path: "M" + x + " " + y + "H" + (x + width), stroke: "trim", weight: 1.3 });
  function vignette(name, keys, note, ...marks) {
    return { name, ...cite(...keys), note, marks: marks.flat(Infinity) };
  }
  function silhouette(part) {
    return part.structures.map(({ points }) => ({ fill: "pen",
      path: "M" + points.map(p => p.map(K.round).join(" ")).join("L") + "Z" }));
  }
  const vignettes = [
    vignette("The greeting", ["greeting", "grant", "refusal"], "Mykhailo’s father can be named. The grant can be refused.",
      text(335, 135, "Whose son?", 34), text(431, 210, "A greeting on the plain", 23, true),
      text(432, 245, "Those Above · PT19–22", 16),
      silhouette(F.rider(344, 393, { scale: 4.4 })),
      silhouette(F.rider(517, 393, { scale: 4.4, flip: true })), rule(264, 394, 335),
      text(319, 758, "Isaac stays. Hamilcar rides.", 26, true),
      K.times(7, i => {
        const tent = silhouette(B.tent(110 + 71 * i, 859, { w: 59, h: 47, stripe: brass }));
        return tent.map((m, j) => j ? { ...m, fill: "paper" } : m);
      }),
      text(330, 896, "Western Army · PT17", 17)),
    vignette("Two kin terms", ["departure", "peace", "senate", "power"], "The description changes in the conversation outside Oscan.",
      text(853, 84, "Whose stepson?", 34), text(854, 132, "Those Below · PT15–19", 17),
      text(860, 339, "one man", 24, true),
      text(652, 328, "stepson", 26), text(652, 361, "PT15 and PT17", 15, true),
      text(1069, 328, "nephew", 26), text(1069, 361, "PT18", 15, true)),
    vignette("The warning", ["warning", "summons"], "Only the two women take part in the reported warning. Its rung and campaign date remain unknown.",
      text(1221, 119, "The embassy", 24, true), text(1221, 153, "Rung unknown", 17)),
    vignette("Two names", ["names", "chamber", "opening"], "The speaker in the chamber speaks for a group. The name of the group tells us nothing about descent.",
      rule(674, 537, 652), text(1000, 595, "Whom does Seed recognize?", 31),
      text(794, 771, "One speaker", 26, true), text(794, 807, "Two names", 23, true),
      text(794, 873, "Chamber · PT12–14", 17)),
  ];
  return { ...sheet, geography: { chart: "genealogy", subtitle: "The Empty Throne · Kin and service",
    cartouche: [330, 56], nodes, edges: layout.edges, vignettes } };
}

if (require.main === module) {
  const dir = process.argv[2] || path.resolve(__dirname, "../../data");
  for (const author of [section, chronology, kin, claims]) {
    const sheet = author();
    const { spec, bytes, limit } = writeSheet(path.join(dir, sheet.id), sheet);
    if (bytes > limit) throw Error(spec + " exceeds the plate limit");
    console.log(spec, bytes, "bytes");
  }
}
