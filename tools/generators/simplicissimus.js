// node tools/generators/simplicissimus.js [data/simplicissimus[-timeline|-itinerary]]
// Goodrick's abridgment, PG 33858. Count the header and blanks in line references.
// The chapter numbers below are the printed headings, including the gaps in Book V.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { group, place, shape, line, rough, ring, times, round } = require("../kit/shapes");
const { tree, rock, cave, person, ship, grave, bird } = require("../kit/figures");
const { hut } = require("../kit/buildings");
const { wood } = require("../kit/map");
const { writeJSON, writeSheet, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const companion = "simplicissimus", title = "The Adventurous Simplicissimus";
const plate = require("../../data/plates/travel.json")["the-adventurous-simplicissimus"];
const sources = [...plate.sources.map(s => s[1]), "https://www.gutenberg.org/cache/epub/33858/pg33858.txt"];
const refs = [plate.events.find(e => e[1] === "Palm leaves")[3] - 1, sources.length - 1];
const book = (limits, routes = []) => [{ title, limits, routes, sources }];
const cite = (chapter, span, note) => ({ locator: chapter + " · lines " + span, refs, note });
const green = "#315d42", russet = "#923a25", blue = "#235876";
const early = "Book V closes in the Spessart. Goodrick resumes midway through chapter xix of the continuation. The journey between the two retreats is missing.";
const leave = "Simplicissimus recovers the book and entrusts it to Cornelissen. He again refuses the voyage back to Europe.";
const stay = "The visitors rebuild the hut and supply tools, cotton clothing, a burning glass and two rabbits. They sail without the writer.";

// The picture is emblematic. A large leaf crosses the space between two pairs
// of hands. Its repeats on the ship and in the hut are successive moments.
function leaves(x, y, scale = 1) {
  const leaf = [[-55, -8], [-32, -17], [7, -19], [35, -15], [56, -6], [35, 6], [4, 9], [-24, 6]];
  return place(group(
    [10, 5, 0].map((d, i) => shape(leaf.map(([a, b]) => [a, b + d]), "interior", ["#768356", "#b3af64", "#e3db8c"][i])),
    line([[-47, -7], [0, -6], [49, -6]], 1.4),
    [-12, -9, -2, 1].map((h, i) => line([[-26 + i, h], [19 + i * 4, h]], 1.1)),
  ), x, y, { scale });
}

function gift(x, y) {
  const s = 10.8, arms = s * 30 * 0.16, feet = y + s * 70 * 0.16;
  return group(
    shape(ring(x, y + 27, 178, 155, 66), "metal", "#b7a264"),
    shape(ring(x, y + 27, 170, 147, 66), "interior", "#f7ead2"),
    line([[x - 124, feet], [x + 124, feet]], 1.7),
    person(x - arms - 42, feet, { pose: "reach", dress: "robe", hat: "hood", tint: green, scale: s }),
    person(x + arms + 42, feet, { pose: "reach", hat: "brim", tint: blue, flip: true, scale: s }),
    leaves(x, y),
  );
}

function island() {
  const anchors = {
    shore: [870, 675], plain: [531, 666], top: [554, 222], spring: [654, 379],
    mouth: [966, 444], hut: [499, 465], cave: [236, 435], ship: [1170, 715],
  };
  const { shore, plain, top, spring, mouth, hut: home, cave: grotto, ship: vessel } = anchors;
  const pins = {
    shore: ["Landing", [17, 14]], plain: ["Palm plain", [18, 24]], top: ["Summit", [22, -18]],
    spring: ["Spring", [23, -9]], mouth: ["Brook mouth", [-22, -20]], hut: ["The hut", [-26, 31]],
    cave: ["Cavern", [-24, 34]], ship: ["Cornelissen’s ship", [-25, 55]],
  };
  const settlements = Object.fromEntries(Object.entries(pins).map(([key, [name, offset]]) =>
    [name, { at: anchors[key], offset, major: true, kind: "illustrated" }]));
  const coast = rough([
    [106, 540], [151, 483], [126, 418], [188, 366], [215, 312], [333, 289], [381, 252],
    [440, 213], [462, 115], [541, 92], [599, 64], [716, 100], [764, 165], [831, 142],
    [875, 223], [863, 292], [915, 360], [1000, 382], mouth, [1001, 485], [985, 556],
    [902, 567], [876, 615], shore, [776, 727], [661, 746], [593, 808], [512, 838],
    [420, 786], [389, 716], [302, 702], [244, 638], [130, 635],
  ], { amp: 18, seed: 70, levels: 3 }).map(p => p.map(round));
  const brook = [spring, [706, 387], [749, 442], [805, 437], [858, 464], [926, 460], mouth];
  const brush = [
    [[166, 535], [217, 518], [328, 606], [355, 668], [298, 662], [251, 612], [166, 601]],
    [[683, 149], [718, 174], [743, 205], [801, 187], [845, 259], [842, 322], [716, 274]],
    [[737, 555], [790, 512], [877, 525], [842, 610], [796, 644], [763, 625]],
    [[445, 747], [515, 718], [596, 744], [530, 797], [462, 779]],
  ];
  const land = { coast: [coast], rivers: [brook], forests: brush.map(p => wood(p)) };
  const cross = (x, y) => grave(x, y, { kind: "cross", scale: 3.8, tint: "#763c26" });
  const rocks = group(...[[-111, 77, 104, 65], [103, 93, 113, 103], [-54, 38, 139, 110], [12, 51, 137, 116],
    [37, 93, 173, 81], [-54, 111, 107, 64], [111, 139, 92, 68]].map(([dx, dy, w, h], seed) =>
    rock(top[0] + dx, top[1] + dy, { w, h, seed, tint: "#a89b7f" })));
  const palms = [[-121, -52, 61], [31, -21, 77], [-72, 21, 84], [120, -53, 58], [-29, -12, 63],
    [-113, 9, 51], [81, -17, 46]].map(([dx, dy, h]) => tree(plain[0] + dx, plain[1] + dy, { kind: "palm", h }));
  const scene = group(
    rocks, cross(top[0] - 66, top[1] - 59), cross(top[0] + 1, top[1] - 61),
    cross(shore[0] - 12, shore[1] - 12), palms,
    [[305, 250], [418, 135], [752, 103]].map(([x, y]) => bird(x, y, { scale: 2.2 })),
    cave(...grotto, { w: 130, h: 72, tint: "#343331" }),
    times(11, i => shape(ring(grotto[0] + 39 * Math.cos(i * 2.4), grotto[1] - 24 + 15 * Math.sin(i * 1.8), 2.6), "glass", "#f8d560")),
    hut(...home, { scale: 3.7, thatch: "#b87c3c" }),
    person(home[0] + 79, home[1], { scale: 3.7, tint: green, hat: "hood", dress: "robe" }),
    leaves(home[0] - 14, home[1] + 13, 0.37),
    gift(1167, 218),
    ship(...vessel, { scale: 2.5, tint: blue }), leaves(vessel[0] + 49, vessel[1] - 53, 0.49),
    Object.values(anchors).map(p => shape(ring(...p, 6), "interior", "#fff9dd")),
  );
  const titles = {
    "Appendix B · Synopsis": [1167, 63, 0, 19, "chamber"],
    "He entrusts the book": [1167, 432, 0, 21, "chamber"],
    "to Cornelissen": [1167, 463, 0, 25, "warning"],
    "The hermit stays": [513, 549, 0, 26, "warning"],
    "His history sails": [1170, 839, 0, 34, "warning"],
    "Their lights go out": [158, 270, 0, 18, "chamber"],
    "His fireflies shine": [158, 296, 0, 19, "chamber"],
    "Appendix A · By firefly light": [500, 875, 0, 19, "chamber"],
    "He writes his life on palm leaves": [500, 913, 0, 25, "warning"],
    "Fresh water runs east": [815, 506, 0, 17, "river"],
  };
  const visits = (prefix, rows) => rows.map(([id, key, label, chapter, span, note, event]) => ({
    id: prefix + "/" + id, place: pins[key][0], label, ...cite(chapter, span, note),
    ...(event && { links: [{ label: "In the telling", hash: "#simplicissimus-timeline?event=" + event }] }),
  }));
  const a = "Appendix A · xix", b = "Appendix B · English synopsis";
  const first = visits("ashore", [
    ["land", "shore", "From a broken ship", a, "13951–13997", "Simplicissimus and the carpenter drift on a timber. At daybreak they wade ashore. The ship’s company could only guess at Madagascar before the storm.", "wreck"],
    ["palms", "plain", "A tree for wine", a, "13999–14016", "The men push through bushes. On the plain they hang their clothes out to dry and the carpenter cuts into a palm for its wine."],
    ["lookout", "top", "Sea on every side", a, "14018–14035", "From a mountain to the north, between the plain and the sea, they discover they are on an island. They find eggs here and take some down with them."],
    ["water", "spring", "A place to live", a, "14034–14043, 14054–14060", "A spring on the slope flows east to the sea. They choose it for their home. A way to kindle a fire would be worth all the carpenter’s ducats."],
    ["fish", "mouth", "Into fresh water", "Appendix A · xx", "14069–14084", "After a night’s sleep they follow the water to its mouth. Fish crowd into the stream from the sea."],
    ["chest", "shore", "A woman on a chest", "Appendix A · xx–xxi", "14086–14098, 14267–14279", "Walking the shore they see a woman clinging to a chest. The carpenter later sets a cross at their common landing and two on the summit.", "crosses"],
    ["house", "hut", "From chest to table", "Appendix A · xx, xxiii", "14125–14133, 14147–14153, 14452–14456", "They drag the chest home. By supper it serves as their table. The narrator later locates his hut under a spur, near the spring."],
  ]);
  const second = visits("visitors", [
    ["theft", "hut", "The crew plunder", b, "14559–14569", "Short of fresh water, the ship finds the island. Cornelissen only learns later what his men have done to the dwelling.", "theft"],
    ["refusal", "cave", "The first refusal", b, "14566–14578", "The captain and his companions follow the sailors into the cavern. Their lights go out. The hermit refuses a passage to Europe and shows himself by the light of glow-worms.", "refusal"],
    ["gift", "hut", "The book changes hands", b, "14578–14582", "At his ruined hut the hermit tells of the theft of book and ducats. " + leave, "gift"],
    ["sail", "ship", "Without the author", b, "14581–14585", stay + " The synopsis names no later port for the manuscript.", "sail"],
  ]);
  function journey(name, tint, time, note, stops) {
    return { name, tint, time, note, major: true, refs, visits: stops, stops: stops.map(v => v.place) };
  }
  const passages = [
    ["shore", "plain", [[769, 690], [679, 676]]],
    ["plain", "top", [[419, 574], [367, 466], [393, 345], [479, 286]]],
    ["top", "spring", [[596, 308]]],
    ["spring", "mouth", [[701, 402], [745, 455], [814, 448], [863, 478]]],
    ["mouth", "shore", [[976, 523], [894, 575]]],
    ["shore", "hut", [[740, 599], [640, 499]]],
    ["hut", "cave", [[353, 423]]],
    ["hut", "ship", "Appendix B, lines 14581–14585. The synopsis moves from the gifts at the hut to departure without giving a path to the ship."],
  ].map(([from, to, path]) => ({ from: pins[from][0], to: pins[to][0],
    ...(typeof path === "string" ? { directed: true, break: path } : { mode: "land", via: path }) }));
  const limits = early + " The island has no secure position. The coast, paths, cavern site, ship and details of the handover are imagined. The English editor gives only an abstract of the captain’s account.";
  return {
    name: "The book at sea", anchors, land, scene, passages,
    geography: { chart: "land", climate: "none", allEstimated: true, cartouche: [220, 79], compass: [131, 792] },
    note: "The hermit and Simon Meron find a spring. The captain’s men come looking for water and leave with a history. The northern height and eastward brook follow Appendix A xix. The three crosses and writing light come from xxi. The leaves mark successive moments in A xxiii and B. " + limits,
    places: { settlements, titles, regions: { "The hermitage": [60, 43, 962, 827], "The gift": [962, 17, 424, 457] } },
    books: book(limits, [
      journey("The two castaways", green, "Appendix A · xix–xx", "From the landing to the summit and back to the same shore. Simon Meron makes the hut a home.", first),
      journey("The visitors", blue, "Appendix B · English synopsis", "The men plunder the hut. Their captain goes into the cave and comes out with the hermit. Only the captain carries the manuscript away.", second),
    ]),
  };
}

function draw(id, build) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = build();
  const { spec } = writeSheet(dir, { id, title, companion, sources, category: "Literary & historical",
    author: "Hans Jakob Christoph von Grimmelshausen", preview: [0, 0, 1400, 960], ...sheet });
  if (anchors) {
    const keys = new Map(Object.entries(anchors).map(([k, p]) => [p, k]));
    for (const v of Object.values(sheet.places.settlements)) v.at = keys.get(v.at);
    const bind = p => Object.keys(anchors).find(k => anchors[k][0] === p[0] && anchors[k][1] === p[1]) || p;
    for (const layer of ["coast", "rivers"]) sheet.land[layer] = sheet.land[layer].map(l => l.map(bind));
    writeJSON(path.join(dir, "land.json"), sheet.land);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec);
  const limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
draw(companion, island);

// Events are steps in the order of the edition. Neither gap measures time.
function timeline() {
  const tracks = [
    ["writer", "Simplicissimus", "The man", green],
    ["text", "The writing", "Mark and material", russet],
    ["others", "Other hands", "Carrier or reader", blue],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const rows = [
    ["books", "Books I–V", [
      ["job", "writer", "A woodcut of Job", "I.x", "1932–1952", "The boy sees the hermit’s lips move over the Bible. Left alone with the picture, he thinks its figures can answer him."],
      ["bark", "text", "Birchbark", "I.x", "1956–1977", "His teacher points to the marks that make speech possible. He sets out the alphabet on bark. By imitating print the boy comes to write better than his teacher."],
      ["roll", "others", "The governor", "II.iv", "4121–4136", "At Hanau the governor adds Simplicissimus as a surname on the muster roll. The hermit has already used the name (I.ix, lines 1912–1916)."],
      ["packets", "text", "Letters in duplicate", "IV.ii", "9824–9838", "From Paris he sends two copies of a packet for Lippstadt. Canard takes one and the post the other. The family letters go inside the commandant’s."],
      ["courier", "writer", "His own messenger", "V.v", "12392–12398, 12444–12460, 12498–12503", "He carries letters to Lippstadt in disguise and asks to kiss his son on behalf of the absent father. Schönstein keeps the secret."],
      ["notary", "others", "A notary", "V.viii–ix", "12832–12847, 12856–12865", "Only now does he identify his first teacher as his father. He collects the baptismal record and the priest’s testimony. A notary writes his life down from what others can tell of it.", "revelation"],
      ["spessart", "writer", "The first ending", "V.xxiv", "13888–13909", "Denied his choice of a spring, he withdraws to the Spessart. He wonders whether he can persevere there as his father did."],
    ]],
    ["isle", "Appendix A · His account", [
      ["wreck", "writer", "After the wreck", "Appendix A · xix", "13938–13939, 13951–13996", "The continuation opens here at sea. Wrecked on a reef, he and the carpenter reach an island by clinging to a timber."],
      ["crosses", "text", "Three crosses", "Appendix A · xxi", "14267–14285", "The inscription names Simon Meron of Lisbon and Simplicius Simplicissimus. They raise one cross at the shore and two on the height."],
      ["notches", "writer", "Sundays marked", "Appendix A · xxi", "14287–14293", "Lacking ink and paper, he cuts a daily notch into a post. Sunday gets a cross."],
      ["light", "text", "Living light", "Appendix A · xxi", "14295–14313", "The narrator looks ahead to the book he says he wrote mostly by firefly light. He attributes the insects to rotting wood without identifying a species."],
      ["meron", "others", "Simon Meron dies", "Appendix A · xxii", "14397–14418", "The writer buries his comrade and gives him an epitaph. He takes up a hermit’s life again.", "death"],
      ["coins", "writer", "Coins in a cleft", "Appendix A · xxiii", "14452–14473", "He tells of Meron’s ghost, who reveals where he hid his ducats in hope of a passage home. The hermit takes them from the rock."],
      ["ink", "text", "Ink and palm leaves", "Appendix A · xxiii", "14517–14526", "He mixes Brazil juice with lemon juice to write prayers. Looking back on his misdeeds he begins a history."],
      ["deposit", "text", "Beside the ducats", "Appendix A · xxiii", "14526–14530", "He puts the history with Meron’s money for whoever may come upon it on the island."],
      ["finder", "others", "An unknown reader", "Appendix A · xxiii", "14530–14545", "The writer imagines a reader before or after his death. He asks for indulgence over the language his adventures demand."],
    ]],
    ["report", "Appendix B · Synopsis", [
      ["theft", "others", "Plunder", "Appendix B", "14553–14569", "The English synopsis turns to Cornelissen’s account. The captain learns after the fact that his men plundered the dwelling."],
      ["refusal", "writer", "First refusal", "Appendix B", "14570–14578", "The officers’ lights fail in the cave. Offered passage to Europe, he declines. The hermit appears by the light of glow-worms."],
      ["loss", "text", "Theft disclosed", "Appendix B", "14578–14580", "Back at the hut the hermit reports the loss of both book and ducats."],
      ["recovery", "text", "Recovered", "Appendix B", "14579–14581", "The hermit gets his history back. The English synopsis supplies no corresponding recovery of the coins."],
      ["gift", "others", "Cornelissen", "Appendix B", "14580–14582", leave, "convergence"],
      ["again", "writer", "Second refusal", "Appendix B", "14581–14585", "He turns down the return to Europe again. The men rebuild his hut and leave supplies."],
      ["sail", "others", "The visitors sail", "Appendix B", "14582–14585", stay + " The book’s last named custodian is Cornelissen.", "divergence"],
    ]],
  ];
  const events = [], segments = [], eras = [];
  let t = 0;
  for (const [id, label, section] of rows) {
    const t0 = t;
    for (const [key, track, name, chapter, span, note, kind = "milestone"] of section) {
      events.push({ id: key, track, name, kind, major: true, t: ++t, readingOrder: events.length + 1,
        date: chapter === "Appendix B" ? "Line " + span.split("–")[0] : chapter.replace("Appendix A · ", "A."),
        segment: id, era: id, books: [title], ...cite(chapter, span, note) });
    }
    eras.push({ id, label, t0, t1: ++t, segment: id });
    segments.push({ id, t0, t1: t, weight: t - t0, mode: "linear", breakAfter: id !== "report" });
  }
  const named = id => events.find(e => e.id === id);
  const links = [
    ["job", "bark", "A first lesson", "causal", "The boy’s question about the woodcut prompts the lesson on bark."],
    ["packets", "courier", "He goes himself", "divergence", "Two ways of getting letters to Lippstadt. The visit brings the father to his own son."],
    ["meron", "coins", "Meron’s return", "causal", "The dead man reappears in his companion’s story and points him to the ducats."],
    ["ink", "finder", "For a stranger", "foreshadow", "Materials at hand allow the writer to address someone who may arrive long after his death."],
    ["recovery", "gift", "A gift", "convergence", "Only after recovering his book can he give it away."],
    ["gift", "again", "He stays", "divergence", "The captain may take the book. The man who wrote it declines passage."],
  ].map(([from, to, label, kind, note]) => ({
    from, to, label, kind, note, refs, books: [title], locator: named(from).locator + " · " + named(to).locator,
  }));
  const limits = early + " The last seven scenes follow the English synopsis of Cornelissen’s account.";
  return {
    name: "Birchbark to palm leaves",
    note: "The boy’s father writes out an alphabet for him. Years later the hermit writes a book for a reader he cannot name. Stop with his address to that reader, then follow the story into the captain’s hands. " + limits,
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Order in Goodrick’s edition", cartouche: [700, 43],
      chronology: {
        basis: "Each step follows a selected passage in the 1912 English abridgment. Line numbers count from the header of Gutenberg 33858. The first break follows Book V. The second marks the change from the hermit’s words to a synopsis of the captain’s account.",
        uncertainty: "The captain learns about the plunder later. The theft and its disclosure at the hut are two mentions of the same loss (Appendix B, lines 14559–14581).",
        travel: early + " The editor questions where the island tale belongs (Appendix B, lines 14587–14592).",
        refs,
      },
      tracks, events, links, eras, scale: { unit: "passage", xLeft: 161, xRight: 1362, breakGap: 22, segments },
      axis: { ticks: ["job", "roll", "packets", "courier", "spessart", "wreck", "crosses", "meron", "ink", "theft", "loss", "gift", "sail"]
        .map(id => { const { t, segment, date } = named(id); return { t, segment, label: date, major: true }; }) },
      annotations: [
        { at: [195, 173], width: 251, title: "The first hermit", text: "A teacher in I.x becomes a father in V.viii. The son learns their kinship too late to tell him." },
        { at: [584, 173], width: 268, title: "Before the book", text: "Two men mark the island with their names. Only one will leave a history here. Appendix A, xxi–xxiii." },
        { at: [1033, 173], width: 290, title: "From a hope to a name", text: "A ends with a reader yet to come. B ends with a captain who can take the book away.", kind: "warning" },
      ],
      dynamic: {
        defaultProjection: "reading", projections: ["reading"], timeUnit: "Passage", bookOrder: [title],
        presets: [
          { id: "complete", label: "With the synopsis", projection: "reading" },
          { id: "alone", label: "Through Appendix A", projection: "reading", domain: [0, named("finder").t], fitAxes: true },
          { id: "captain", label: "The captain", projection: "reading", domain: [named("theft").t, named("sail").t], fitAxes: true },
        ],
      },
    },
    books: book(limits, [{ name: "A life in writing", stops: events.map(e => e.name), refs,
      note: "Follow the pages of Goodrick’s translation, from the alphabet in I.x to the departure in Appendix B." }]),
  };
}
draw(companion + "-timeline", timeline);

// Put the two fortnights at opposite ends. Only the first measures a stay.
// The intermediate slopes have no time value except for the Danube crossing.
function itinerary() {
  const name = "Two fortnights";
  const panels = [
    { id: "abbey", label: "The abbey", unit: "day" },
    { id: "winter", label: "After winter", unit: "step" },
    { id: "danube", label: "Downstream", unit: "day" },
    { id: "courier", label: "The messenger", unit: "step" },
    { id: "home", label: "Back to the spa", unit: "day" },
  ];
  const stations = [
    ["abbey", "Einsiedeln", "With Herzbruder"],
    ["baden", "Baden", "Winter quarters"],
    ["lake", "Constance", "On horseback"],
    ["ulm", "Ulm", "Downstream and back"],
    ["vienna", "Vienna", "A command"],
    ["field", "The battle", "Both wounded"],
    ["spa", "The spa", "Griesbach"],
    ["strassburg", "Strassburg", "A pass and letters"],
    ["cologne", "Cologne", "The narrator’s name"],
    ["family", "Lippstadt", "His son"],
  ].map(([id, name, sublabel], i) => ({ id, name, sublabel, row: i + 1 }));
  const stop = (stationId, id, label, kind, chapter, span, note, extra = {}) =>
    ({ stationId, id, label, kind, ...cite(chapter, span, note), ...extra });
  const journeys = [
    [
      stop("abbey", "conversion", "Fourteen days", "dwell", "V.ii", "12099–12105, 12139–12165",
        "The friends reach the abbey together. Simplicissimus confesses and goes to mass. He dates his change of heart to fear and grants it little staying power.", { position: 0, end: 14 }),
    ],
    [
      stop("baden", "winter", "No answer", "stop", "V.ii–iii", "12163–12178, 12250–12256",
        "They winter at Baden. Repeated letters to Lippstadt bring no answer, so Simplicissimus decides to go with Herzbruder to Vienna."),
      stop("lake", "constance", "Two cavaliers", "stop", "V.iii", "12250–12258",
        "Simplicissimus pays for their horses, arms and servants. Constance comes before their embarkation at Ulm."),
    ],
    [
      stop("ulm", "embark", "Onto the Danube", "departure", "V.iii", "12255–12259",
        "They embark at Ulm. The count of eight days starts here.", { position: 0, visit: 1 }),
      stop("vienna", "arrive", "Eight days by river", "arrival", "V.iii–iv", "12257–12259, 12276–12280, 12319–12327",
        "The journey to Vienna takes eight days. About eight days there pass before his opportunity for advancement. He takes command of a company.", { position: 8, visit: 1 }),
    ],
    [
      stop("field", "battle", "A wound in the leg", "stop", "V.iv", "12326–12336",
        "They suffer defeat. He takes a leg wound. Herzbruder is badly hurt. The battle has no name in this passage."),
      stop("vienna", "wounds", "Treatment", "arrival", "V.iv", "12333–12352",
        "They come back to Vienna where they left their property. Simplicissimus gives up his command to go with Herzbruder to the baths.", { visit: 2 }),
      stop("ulm", "upstream", "Upriver in May", "stop", "V.v", "12361–12365",
        "They travel up the Danube as far as Ulm. The money travels by draft to Basel.", { visit: 2 }),
      stop("spa", "lodge", "A lodging", "arrival", "V.iv–v", "12340–12342, 12361–12366",
        "They rent rooms at the recommended spa in the Black Forest. He leaves Herzbruder to seek help.", { visit: 1 }),
      stop("strassburg", "doctors", "The doctors", "stop", "V.v", "12365–12380",
        "He seeks money and doctors in Strassburg. They propose a course of about eight weeks. The estimate gives no length for Simplicissimus’s stay.", { visit: 1 }),
      stop("strassburg", "livery", "Red and white", "departure", "V.v", "12382–12398",
        "After planning a visit to his wife, he rides to Strassburg again. He takes back a messenger’s pass and wears a courier’s colours.", { visit: 2 }),
      stop("cologne", "jupiter", "Jupiter again", "arrival", "V.v", "12396–12405, 12444–12448",
        "He arrives by ship, but Jupiter can tell him little of his property. The earlier chapter heading (III.xxiii, lines 9454–9455) makes Cologne a convenient name for a town."),
    ],
    [
      stop("family", "kiss", "A father in disguise", "departure", "V.v", "12444–12461, 12489–12504",
        "He takes the byways to Lippstadt. The family accepts him as a messenger. He delivers the writings, leaves the gifts and kisses his own son in the father’s name before hurrying away.", { position: 0 }),
      stop("spa", "return", "In rags", "arrival", "V.v–vi", "12503–12506, 12514–12521",
        "Robbed and stripped on the way, he returns to the spa after fourteen days. The time measures the return journey. Herzbruder is worse.", { position: 14, visit: 2 }),
    ],
  ];
  const samples = [], legs = [];
  for (const [i, panel] of panels.entries()) {
    for (const [j, item] of journeys[i].entries()) {
      const station = stations.find(s => s.id === item.stationId);
      const sample = {
        panelId: panel.id, clock: panel.label, unit: panel.unit, place: station.name, row: station.row,
        order: samples.length + 1, position: j + 1, travelerId: "simplicissimus", books: [title], evidence: "primary", ...item,
      };
      station.note ||= sample.locator + " · " + sample.note;
      const prev = samples.at(-1);
      if (prev) legs.push({ from: prev.id, to: sample.id, refs, locator: prev.locator + " · " + sample.locator,
        note: sample.note, ...(sample.id === "livery" && { uncertain: true }) });
      samples.push(sample);
    }
  }
  const limits = "The three day counts begin separately. The steps give order alone. The two rides to Strassburg leave an unnamed interval between them. Neither the proposed cure nor the weeks of marriage measure a stop here.";
  return {
    name, note: "One fortnight belongs to the abbey and the other to the journey back from his son. Between them the father takes a messenger’s pass into his own hands. " + limits,
    geography: { chart: "diagram", archetype: "itinerary", kicker: "Grimmelshausen · Book V",
      subtitle: "One at rest, one on the road", edition: "Goodrick · V.ii–vi",
      spec: {
        title: name, work: title, ordinate: "stop-sequence", panels, stations, samples, legs,
        travelers: [{ id: "simplicissimus", name: "Simplicissimus", color: blue, note: "He travels with Herzbruder, then goes to his family disguised as a courier." }],
        colophon: "Only the abbey bar measures a stay. Each new count of days starts from zero.",
        notes: ["V.iii · Eight days down the Danube to Vienna.", "V.v · Fourteen days back from his son."],
      },
    },
    books: book(limits),
  };
}
draw(companion + "-itinerary", itinerary);
