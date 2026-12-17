// node tools/generators/ysabel.js [data/ysabel[-aix|-timeline|-kin]]
// The novel's time scales have no common epoch. Equal width here asks
// what can be lost, while the chronicle follows the order of discovery.
const path = require("node:path");
const {writeSheet, writeJSON, weigh} = require("../kit/write");
const {times, group, place, shape, line, box, arc, ring, moon, arrow, ground, hachures, skyline, smooth, arch} = require("../kit/shapes");
const {tree, person, dog, chair, table} = require("../kit/figures");
const {tower, house} = require("../kit/buildings");
const {panel} = require("../kit/map");
const {tree: family} = require("../kit/tree");
const {sources} = require("../../data/plates/kay.json").ysabel;
const [prologue, overview, author, cafe, , gobble, publisher] = sources.map(s => s[1]);
const title = "Ysabel";
const common = {title, author: "Guy Gavriel Kay", category: "Fantasy", companion: "ysabel", preview: [0, 0, 1400, 960]};
const cite = (locator, note, ...refs) => ({locator, note, refs});
const guide = (locator, note) => cite("Gobble · " + locator, note, 0);
const atTime = "Question on time · p. 287";
const together = "Question on the two stories";
const ending = "Question on whose story it is · ending";
const summary = "Summary · the search";
const stakes = "Ned can count the years his mother and aunt spent apart. Neither sister can live those years again.";
const boardLimits = "Page 287 comes through MaryAnne M. Gobble’s quotation. Both estimates in centuries are hers. Her account of the ending gives no line of descent and identifies neither rival as Ned’s ancestor.";

function clocks() {
  const spec = [];
  const add = mark => spec.push(mark);
  function card(id, box, title, text, size, tint, source, shape = "plain") {
    add({mark: "card", id, box, title, text, shape, size, tint, ...source});
  }
  const label = (x, y, text, size, style = "caption", tint = "ink") =>
    add({mark: "text", at: [x, y], text, size, style, tint});
  const link = (from, to, tint, name, source, extra = {}) =>
    add({mark: "link", id: from + "-" + to, from, to, name, tint, weight: 2, ...extra, ...source});
  const years = guide(atTime, stakes + " Each stroke takes one year from both lives.");
  const centuries = cite("Chapter 5 · Phelan on previous lives · Gobble’s questions on the two stories and time",
    "Phelan and Cadell fight for Ysabel over and over. Gobble counts the same rivalry two ways. The loop carries neither a starting year nor a fixed interval between encounters.", 1, 0);
  const days = guide(summary,
    "Ysabel allows Phelan and Cadell three days to find her. Each box stands for one day of the time allowed. The guide gives no daily itinerary.");
  const kin = guide(ending,
    "Gobble reports that Ned descends from Ysabel. She reasons that one of the rivals must also be his ancestor, but leaves the man unnamed. The closing passage is outside the published selections.");
  const rescue = guide("Summary · the call from Entremont",
    "Melanie comes because Ned asked her for a lift. When Ysabel takes her body, finding Ysabel before the two men do becomes Ned’s chance to save Melanie.");

  label(242, 90, "Ned · page 287", 18, "heading");
  label(242, 129, "Two lives diminished by silence.", 26);
  label(1158, 90, "Phelan · chapter 5", 18, "heading");
  label(1158, 129, "Many lives in one long contest.", 26);

  // Group the twenty-five years in fives, with a breathing space between
  // each set. A single selectable path keeps the years indivisible.
  const strokes = times(25, i => {
    const x = 430 + i * 20 + Math.floor(i / 5) * 15;
    return "M" + (x + 5) + " 219L" + (x - 5) + " 333";
  });
  add({mark: "shape", id: "silence", path: strokes.join(" "), name: "One stroke per year", tint: "red", weight: 8, ...years});
  card("sisters", [51, 225, 293, 102], "25 years", "Meghan and Kim", 43, "red", years);
  label(700, 202, "The sisters fall silent", 23, "label");
  label(700, 371, "Neither can recover a single year.", 24);
  link("sisters", "silence", "red", "Two lives", years);

  // The two estimates feed a single loop. Its arrows are a recurrence,
  // never a count of contests.
  const loop = "M-270 0C-270 -86 211 -94 266 -16L243 -24M266 -16L266 -39 " +
    "M270 0C270 86 -211 94 -266 16L-243 24M-266 16L-266 39";
  add({mark: "shape", id: "rivals", name: "The returning rivals", at: [700, 532], path: loop,
    tint: "blue", weight: 6, ...centuries});
  label(700, 528, "Phelan and Cadell", 31, "label", "blue");
  label(700, 560, "Again they seek Ysabel.", 22);
  label(198, 422, "Gobble’s estimates", 18, "heading");
  const shorter = guide(together + " · the past",
    "In comparing the sisters’ silence with the old contest, Gobble puts the contest at about twenty-five centuries. Her later discussion gives twenty-six. Neither estimate dates the beginning or names a male ancestor.");
  const longer = guide("Question on time · before the quotation from p. 287",
    "Gobble writes of twenty-six centuries here. The passage she then quotes concerns the sisters’ twenty-five years. It gives neither the rivals’ starting year nor the name of a male ancestor.");
  card("twenty-five", [46, 448, 304, 76], "25 centuries", "The two stories", 29, "blue", shorter, "round");
  card("twenty-six", [46, 542, 304, 76], "26 centuries", "The question on time", 29, "blue", longer, "round");
  link("twenty-five", "rivals", "blue", "The earlier estimate", shorter, {line: "dashed"});
  link("twenty-six", "rivals", "blue", "The later estimate", longer, {line: "dashed"});

  const boxes = [430, 620, 810].map(x => "M" + x + " 731H" + (x + 160) + "V845H" + x + "Z");
  add({mark: "shape", id: "deadline", path: boxes.join(" "), name: "Time allowed", tint: "teal", weight: 4, ...days});
  ["I", "II", "III"].forEach((n, i) => label(510 + 190 * i, 802, n, 47, "label", "teal"));
  card("search", [51, 737, 293, 102], "3 days", "Ysabel’s terms", 43, "teal", days);
  label(700, 706, "The rivals have a deadline", 23, "label");
  label(700, 885, "Ned must reach her first to save Melanie.", 24);
  link("search", "deadline", "teal", "A new contest", days);

  card("ned", [1108, 484, 243, 96], "Ned Marriner", "What he stands to lose", 29, "red",
    guide(atTime + " · " + ending + " · " + summary,
      stakes + " Gobble also traces him back to Ysabel. Now someone else’s time is running out. Melanie came when Ned called."), "page");
  link("silence", "ned", "red", "His mother and aunt", years, {via: [[1178, 289]], bend: "arc", weight: 3});
  link("rivals", "ned", "blue", "Descent through Ysabel", kin, {line: "dashed", weight: 3});
  link("deadline", "ned", "teal", "His debt to Melanie", rescue, {via: [[1178, 775]], bend: "arc", weight: 3});
  return {
    ...common, id: "ysabel", name: "What a year costs", sources: [gobble, cafe],
    note: "Why do the sisters’ lost years weigh as heavily on Ned as centuries of rivalry? " + stakes +
      " Read each row in its own units. Follow all three to Ned. The broken lines carry the guide’s estimates and its account of his ancestry.",
    geography: {chart: "diagram", archetype: "board", cartouche: [700, 99],
      subtitle: "Three measures of time", spec},
    books: [{title, limits: boardLimits, sources: [gobble, cafe], routes: []}],
  };
}

function timeline() {
  const sources = [prologue, overview, cafe, author, gobble];
  const basis = "Follow the order in which the reader learns things. Phelan sees Ned blocking his way before Ned tells him about the square. The last section follows Gobble’s summary, her quotation from page 287 and her account of the ending.";
  const limits = "A step is a change of attention. Thursday’s full moon supplies no year. The guide gives the search three days, but its two estimates of the rivalry supply no date for the first contest.";
  const sections = [
    ["aix", "Looking west", "Prologue and chapter 1", [
      ["east", "signs", "Hidden sunrise", "Spring", "Prologue · the eastern trees",
        "The cypresses show the dawn before anyone can see the sun.", 0],
      ["bells", "signs", "The bells", "Aix", "Prologue · the western moon",
        "The tower stands clear in the west. Its bells carry back up the valley.", 0],
      ["grate", "ned", "The grate", "Chapter 1", "BrightWeavings overview · the baptistery",
        "The overview places Edward outside with the camera. Inside, Ned and Kate encounter the man at a grate. Ned goes down later.", 1],
    ]],
    ["table", "The watcher loses sight of Ned", "Chapter 5 · late April", [
      ["followed", "man", "He followed", "Yesterday", "Chapter 5 · after the cloister",
        "Phelan remembers watching the pair walk to the café the day before. Kay names the viewpoint in his introduction to the reading.", 2, 3],
      ["paper", "signs", "Le Monde", "Today", "Chapter 5 · the newspaper and the coins",
        "Phelan guessed that Ned and Kate would return. He has listened behind a newspaper. He now puts it down and gets up.", 2],
      ["door", "ned", "Ned comes back", "Doorway", "Chapter 5 · the blocked exit",
        "Phelan is startled. He sees Ned standing between the table and the door. We have to wait to hear why Ned came back.", 2],
      ["moon", "signs", "Folded paper", "Forecast", "Chapter 5 · the weather",
        "The newspaper now lies between them. It predicts a full moon on Thursday.", 2],
      ["screen", "man", "A lapse", "Confession", "Chapter 5 · Phelan’s admission",
        "He had concealed himself from Ned and stopped as soon as he thought the boy had gone.", 2],
      ["square", "ned", "The square", "Earlier", "Chapter 5 · Ned answers",
        "Only now does Ned say he was halfway across the market square. Even he cannot explain what made him check the café again.", 2],
      ["column", "man", "A column", "The carving", "Chapter 5 · Phelan on fear",
        "Phelan says he carved a column eight hundred years ago. Ned’s knowledge of it has startled him.", 2],
      ["woman", "ned", "A woman", "Ned objects", "Chapter 5 · the disputed shape",
        "Ned calls the carving a woman. Phelan’s anger tells us how private that difference is.", 2],
      ["past", "man", "A lost date", "Memory", "Chapter 5 · the earlier voice",
        "Phelan cannot tell how long ago he heard a similar voice. Then he sees how close Ned is to tears and revises the comparison.", 2],
      ["warning", "signs", "A warning", "Beltaine", "Chapter 5 · the warning to Ned",
        "Still in the café, Phelan advises Ned to avoid Entremont on the eve of Beltaine. Ned wonders whether Kate’s remark prompted this.", 2],
      ["dogs", "man", "The dogs", "Street", "Chapter 5 · departure",
        "Phelan steps outside. The dogs attack him in the street. The selection ends here.", 2],
    ]],
    ["guide", "The cost of answering", "Gobble’s reading guide", [
      ["call", "ned", "A call for help", "Entremont", "Gobble · summary · Beltaine",
        "In Gobble’s account Ned and Kate visit the site. When the ceremony starts Ned asks Melanie to pick them up.", 4],
      ["host", "signs", "Melanie arrives", "The ceremony", "Gobble · summary · Melanie’s arrival",
        "Ysabel takes Melanie’s body. For Ned the purpose of the search will be to save the person who came to his aid.", 4],
      ["terms", "man", "Three days", "The search", "Gobble · summary · the new terms",
        "Ysabel gives Phelan and Cadell three days to find her. She has changed the terms of the recurring fight.", 4],
      ["years", "ned", "Two lives", "Page 287", "Gobble · question on time · quotation from p. 287", stakes, 4],
      ["ancestry", "signs", "An ancestor", "Ending", "Gobble · question on whose story it is · ending",
        "Gobble reports Ned’s descent from Ysabel. The idea that one of the rivals is also his ancestor is the critic’s deduction.", 4],
    ]],
  ];
  const events = [], segments = [], eras = [];
  for (const [id, label, dates, rows] of sections) {
    const t0 = events.length;
    for (const [key, track, name, date, locator, note, ...refs] of rows) {
      events.push({id: key, track, name, date, t: events.length + .5, readingOrder: events.length + 1,
        segment: id, era: id, major: true, books: [title], ...cite(locator, note, ...refs)});
    }
    const t1 = events.length;
    segments.push({id, t0, t1, weight: t1 - t0, mode: "linear", breakAfter: id !== "guide"});
    eras.push({id, segment: id, t0, t1, label, dates});
  }
  const event = id => events.find(e => e.id === id);
  const ticks = ["east", "grate", "followed", "paper", "door", "square", "past", "dogs", "call", "terms", "years"]
    .map(id => {
      const {t, segment, date: label} = event(id);
      return {t, segment, label, major: true};
    });
  function link(from, to, kind, label, note) {
    const a = event(from), b = event(to);
    return {from, to, kind, label, books: [title], certainty: "inferred", note,
      locator: a.locator + " · " + b.locator, refs: [...new Set([...a.refs, ...b.refs])]};
  }
  return {
    ...common, id: "ysabel-timeline", name: "The boy comes back", sources, note: basis,
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [312, 44], calendar: "Scenes in reading order",
      chronology: {basis, uncertainty: limits, refs: [0, 1, 2, 3, 4],
        travel: "In chapter 5 Entremont is a warning. Gobble’s account supplies the visit. Nothing here traces a journey from the street to the ceremony."},
      scale: {unit: "scene", xLeft: 164, xRight: 1354, breakGap: 30, segments},
      tracks: [
        {id: "signs", label: "Clues", sublabel: "Seen or heard", tint: "#31685e"},
        {id: "man", label: "Phelan", sublabel: "The watcher", tint: "#2e547e"},
        {id: "ned", label: "Ned", sublabel: "The boy", tint: "#8a332c"},
      ], axis: {ticks}, eras, events,
      annotations: [
        {at: [623, 189], width: 244, title: "Two uses for a newspaper",
          text: "First it hides the watcher. When Ned comes back it lies between them, folded to the weather forecast."},
        {at: [180, 454], width: 148, title: "Inside and out",
          text: "Ned’s father has a camera trained on the façade. His son finds something stirring under the floor."},
        {at: [395, 698], width: 271, title: "An absence explained",
          text: "Follow the arrow back. The surprise at the door makes sense once Ned tells Phelan just how far he had gone."},
        {at: [1090, 852], width: 244, title: "Time he cannot give back",
          text: "He can try to save Melanie. He cannot restore the years his mother and aunt lost."},
      ],
      links: [
        link("followed", "paper", "causal", "A wager", "Yesterday’s pursuit tells Phelan where to wait today."),
        link("square", "door", "retrograde", "His return", "Ned fills in the moment Phelan missed. Only the telling doubles back."),
        link("column", "woman", "convergence", "One carving", "Phelan names the stone. Ned names the figure he sees in it."),
        link("warning", "call", "foreshadow", "The visit", "Phelan supplies the place and occasion. Gobble’s summary tells us Ned goes anyway."),
        link("call", "host", "causal", "She answers", "Ned asks for help. His call brings Melanie into the ceremony."),
      ],
    },
    books: [{title, sources, limits, routes: [{name: "What the reader learns", major: true,
      refs: [0, 1, 2, 3, 4], stops: events.map(e => e.name), note: basis}]}],
  };
}

function kin() {
  const sources = [gobble, publisher, overview];
  const t = family({rows: [268, 572], left: 66, right: 1334, gap: 92});
  const homes = [
    {id: "family", name: "Ned’s family", color: "#743933"},
    {id: "old", name: "The old story", color: "#265d62"},
  ];
  const relatives = "Penguin · family history and Fionavar questions";
  const names = "Penguin · question on names";
  const parents = "BrightWeavings overview · the Marriners";
  const sisters = cite("Gobble · " + together + " · " + relatives,
    "Danger to Ned brings Kim and Meghan together after twenty-five years of silence. Penguin connects the breach to Kim and Dave’s history in Kay’s Fionavar trilogy.", 0, 1);
  const son = cite("Gobble · " + atTime + " · " + names,
    stakes + " He shares his father’s first name, Edward. Ned is the son’s familiar name.", 0, 1);
  const revelation = guide(ending,
    "Gobble says the ending reveals Ned’s descent from Ysabel. She supplies neither intervening names nor a line through a particular parent. The old story stands apart from Ned’s parents’ generation.");
  const add = (id, name, epithet, evidence, more) => t.person(id, id === "ned" ? 1 : 0, name, epithet,
    {house: "family", w: 180, h: 76, size: 17, ...evidence, ...more});
  add("dave", "Dave", "Ned’s uncle", cite(relatives,
    "The publisher names Dave as Ned’s uncle and points to his earlier travels with Kim. The journey belongs to Kay’s Fionavar trilogy.", 1));
  add("kim", "Kim", "Ned’s aunt", sisters, {major: true, solid: true});
  add("meghan", "Meghan", "Ned’s mother", cite(parents + " · " + relatives,
    "Meghan is working in Sudan when Ned goes to Provence with his father. Danger to Ned brings her back into contact with her sister Kim.", 2, 1),
    {major: true, solid: true});
  add("father", "Edward Marriner", "Ned’s father", cite(parents + " · " + names,
    "The photographer takes his son to Provence. Penguin points out that father and son are both called Edward.", 2, 1));
  add("ysabel", "Ysabel", "Reported ancestor", revelation, {house: "old", major: true});
  add("ned", "Ned Marriner", "Edward, the son", son, {major: true, w: 220, h: 90, size: 18, aliases: ["Edward"]});

  // Edges take a note only. Give its source number and locator explicitly.
  const tie = (from, to, kind, label, source, more = {}) => t.link(from, to, kind, {
    label, pinLabel: true, note: source.refs.map(n => "[" + (n + 1) + "]").join(" ") + " " + source.locator + " · " + source.note,
    ...more,
  });
  tie("kim", "meghan", "kin", "Sisters", sisters);
  tie("dave", "ned", "kin", "Uncle", cite(relatives, "Penguin names Dave as Ned’s uncle.", 1));
  tie("kim", "ned", "kin", "Aunt", cite(relatives, "Kim is his mother’s sister.", 1));
  tie("meghan", "ned", "parent", "Mother", cite(parents, "Meghan is Ned’s mother.", 2));
  tie("father", "ned", "parent", "Father", cite(parents, "Edward is Ned’s father.", 2));
  tie("ysabel", "ned", "ancestor", "Gobble’s account", revelation, {dotted: true});
  const {nodes, edges, crossings} = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));

  const words = (text, x, y, size = 20, italic = false) => ({text, at: [x, y], size, italic});
  const path = points => "M" + points.map(p => p.map(n => +n.toFixed(1)).join(" ")).join("L");
  const stroke = (points, weight = 2, stroke = "trim") => ({path: path(points), weight, stroke});
  const [kx, mx] = ["kim", "meghan"].map(id => nodes.find(n => n.id === id).at[0]);
  const bars = times(25, i => stroke([[kx + i * (mx - kx) / 24, 169], [kx + i * (mx - kx) / 24, 209]], 4, "pen"));
  const vignettes = [
    {name: "The breach", ...sisters, marks: [
      words("Twenty-five years apart", (kx + mx) / 2, 152, 23), ...bars,
      words("The sisters meet again", 700, 723, 30),
      words("Danger to Ned brings them together.", 700, 765, 21, true),
      words("Who can give them those years back?", 700, 798, 21, true),
    ]},
    {name: "The two Edwards", ...guide("Coming of age · Arles · pp. 130–131",
      "The frame recalls Edward gauging a view with his hands. In Gobble’s account Ned looks at his father and sees the grey in his hair."), marks: [
      ...[-1, 1].flatMap(a => [-1, 1].map(b => stroke([[238 + a * 61, 603 + b * 64],
        [238 + a * 105, 603 + b * 64], [238 + a * 105, 603 + b * 28]], 4))),
      ...[45, 36, 19].map(r => stroke([...ring(238, 603, r, r, 40), [238 + r, 603]], 1.7, "pen")),
      ...times(6, i => stroke([arc(238, 603, 19, 19, i * 60, i * 60)[0], arc(238, 603, 36, 36, i * 60 - 58, i * 60 - 58)[0]])),
      words("Arles", 238, 723, 27),
      words("Edward frames a picture.", 238, 765, 20, true),
      words("Ned sees his father going grey.", 238, 798, 20, true),
    ]},
    {name: "The wine cup", ...guide("Summary · the cup · " + ending,
      "Ysabel’s choice of the visitor starts the contest in Gobble’s account. Gobble reasons that one of the rivals must be Ned’s ancestor. The cup cannot tell us which one. The cup is symbolic."), marks: [
      stroke(arc(1162, 565, 85, 13, 0, 360, 40), 2.5, "pen"),
      stroke(arc(1162, 565, 85, 60, 0, 180, 30), 3, "pen"),
      stroke(arc(1162, 570, 75, 45, 10, 170, 30)),
      stroke([[1162, 625], [1162, 659]], 6, "pen"),
      stroke(arc(1162, 665, 47, 7, 0, 360, 32), 2.5, "pen"),
      words("The wine cup", 1162, 723, 27),
      words("Ysabel chooses Phelan.", 1162, 765, 20, true),
      words("Gobble thinks one rival is kin.", 1162, 798, 20, true),
    ]},
  ];
  return {
    ...common, id: "ysabel-kin", name: "The two Edwards", sources,
    note: "Ned shares his father’s name. His mother and aunt share a silence. Gobble traces Ned’s ancestry farther back to Ysabel. The dotted line skips unnamed generations. She reasons that one rival must also be his ancestor without saying which one.",
    geography: {chart: "genealogy", cartouche: [700, 54], subtitle: "Ned’s family and the old story",
      houses: homes, nodes, unions: [], edges, vignettes, bands: [
        {id: "home", label: "Aunt and uncle · mother and father", left: 34, top: 100, right: 1091, bottom: 339},
        {id: "past", label: "Distant ancestry", left: 1115, top: 100, right: 1366, bottom: 339},
      ]},
    books: [{title, sources, limits: boardLimits, routes: []}],
  };
}

function aix() {
  const sources = [prologue, overview, cafe, author, publisher];
  const cut = 476, floor = 816, lawn = 337, scale = 11;
  const anchors = {
    villa: [755, lawn], tower: [224, 388],
    table: [306, floor], door: [641, floor], street: [809, floor], square: [1218, floor],
  };
  const {villa, tower: bell, table: desk, door, square, street} = anchors;
  const shift = ([x, y], dx, dy) => [x + dx, y + dy];

  // Two framed illustrations at independent scales. The valley is a
  // profile under the villa, so map relief would also cover the café.
  function frame(top, bottom) {
    return line([[48, top], [1352, top], [1372, top + 20], [1372, bottom - 20],
      [1352, bottom], [48, bottom], [28, bottom - 20], [28, top + 20], [48, top]], 1.2);
  }

  // A section looking across the valley. The only arrows in it describe
  // sight and sound. The eastern tree screen hides the sun completely.
  function cypress(x, h, tint) {
    const top = lawn - h;
    const crown = smooth([[x, top], [x + 11, top + 55], [x + 15, lawn - 56],
      [x, lawn - 19], [x - 16, lawn - 58], [x - 9, top + 49]], 11, true);
    // The upper branches emerge from the dark first.
    const dawn = crown.filter(([u, y]) => u >= x && y < top + h * .53);
    return group(shape(box(x - 3, lawn - 28, 6, 28), "roof", "#755034"), shape(crown, "interior", tint),
      shape([...dawn, [x + 5, top + h * .31], [x + 4, top + h * .36], [x - 1, top + 18]], "interior", "#849252"),
      line([[x, top + 55], [x + 2, lawn - 37]], .8, "wall", 1.6));
  }
  const woods = group(
    tree(1185, lawn, {h: 160, seed: 5}), tree(1262, lawn, {h: 201, seed: 9, tint: "#647953"}),
    tree(1322, lawn, {h: 112, seed: 2}), tree(1120, lawn, {h: 128, seed: 4, tint: "#647953"}),
    times(5, i => shape(box(1008 + 33 * i, lawn - 56, 4, 56), "metal", "#415d49")),
    shape(box(1008, lawn - 50, 136, 49), "scaffold", "#93a47d", "cross"),
    cypress(870, 152, "#3c6454"), cypress(913, 179, "#375245"), cypress(950, 140, "#476b4f"),
  );
  const slope = [[350, 406], [437, 397], [514, 373], [581, 345], [645, lawn]];
  const valley = group(
    moon(94, 237, 34, .65),
    ground(smooth([[42, 290], [122, 304], [215, 323], [385, 341], [530, 335], [645, lawn]], 24), 415,
      {kind: "interior", tint: "#b3b7a0", hatch: null}),
    skyline(42, 376, 410, {low: 18, high: 42, depth: 26, tint: "#c4b99f"}),
    tower(...bell, {h: 144, w: 41, top: "flat", lit: false, gate: false}),
    place(group(
      shape(box(-23, -148, 46, 5), "masonry", "#d8bd91"),
      shape(box(-23, -103, 46, 5), "masonry", "#d8bd91"),
      arch(-13, -138, 26, 34, {tint: "#64513e"}),
      shape(ring(0, -109, 2.6), "metal", "#e8b453"),
      shape([[-10, -111], [-6, -118], [-5, -127], [0, -131], [5, -127], [6, -118], [10, -111]], "metal", "#e8b453"),
    ), ...bell),
    skyline(42, 402, 443, {low: 10, high: 36, depth: 8, seed: 25, tint: "#bc8366"}),
    [[90, 2], [131, 3], [170, 2], [271, 3], [311, 2]].map(([x, floors]) =>
      house(x, 406, {scale: .85, w: 41, floor: 17, pitch: 9, roofs: "hip", floors, lit: false,
        tint: floors === 3 ? "#e3cb9f" : "#d6a276", roofTint: "#ac5941"})),
    ground([[42, 406], ...smooth(slope, 18), villa, [1360, lawn]], 450,
      {kind: "foundation", tint: "#e4cda1", hatch: "diagonal"}),
    hachures(slope, {gap: 8, length: 18, weight: .9}),
    house(...villa, {scale: 2.45, w: 62, floors: 2, floor: 19, pitch: 13, roofs: "hip", tint: "#e3cba1"}),
    woods,
    shape(arrow([shift(villa, -89, -81), [476, 198], shift(bell, 44, -140)], {tail: 2, neck: 3, head: 16, length: 16}), "roof", "#943e33"),
    shape(arrow([shift(bell, 45, -114), [485, 318], shift(villa, -98, -41)], {tail: 2, neck: 3, head: 16, length: 16}), "roof", "#41656a"),
    times(3, i => line(arc(...shift(bell, 0, -118), 39 + i * 9, 42 + i * 9, 148, 212, 9), 1.6, "cable")),
  );
  const seat = (side, tint) => {
    const x = desk[0] + side * scale * 14;
    return group(chair(x, floor, {scale, flip: side === 1}),
      person(x, floor, {pose: "sit", flip: side === 1, hat: side === 1 ? "hair" : "none", tint, scale}),
      shape(ring(x - side * 3, floor - 126, 1.65), "metal", "#2f251c"));
  };
  // The cutaway stops at the threshold. The folded newspaper now
  // lies between Phelan and Ned.
  const paper = place(group(
    shape(box(-57, -10, 114, 10), "interior", "#f3e7c9"),
    shape([[-57, -10], [-39, -50], [74, -50], [57, -10]], "interior", "#fff8de"),
    line([[-56, -5], [57, -5]], 1),
    times(3, i => line([[-49 + 2 * i, -15 - 4 * i], [55 + 2 * i, -15 - 4 * i]], .8)),
  ), ...shift(desk, 0, -9.2 * scale));
  const cafeScene = group(
    shape(box(42, 569, 530, 247), "interior", "#f5e2bf"),
    shape(box(42, 725, 530, 91), "masonry", "#c89772", "horizontal"),
    shape(box(42, 719, 530, 7), "roof", "#905439"),
    shape(box(42, 569, 668, 9), "roof", "#825139"),
    shape(box(42, 578, 16, 238), "masonry", "#c4ae88", "brick"),
    shape(box(42, floor, 1318, 24), "masonry", "#c9b79b", "brick"),
    seat(-1, "#606568"), seat(1, "#984636"),
    table(...desk, {scale, w: 21, tint: "#ae8459"}),
    paper,
    place(group(
      shape([[-8, -9.2], [-8.4, -10.7], [-6, -10.7], [-6.5, -9.2]], "interior", "#fbf2d8"),
      shape(box(7.2, -12.6, 1.9, 3.4), "glass", "#df9b33"),
    ), ...desk, {scale}),
    shape(box(door[0] - 69, floor - 247, 138, 247), "masonry", "#b69b71", "brick"),
    shape(box(door[0] - 47, floor - 220, 94, 220), "interior", "#f9edc9"),
    shape(box(door[0] - 53, floor - 228, 106, 9), "roof", "#785439"),
    place(group(
      shape([[47, -220], [12, -199], [12, -9], [47, 0]], "roof", "#80523a"),
      shape([[42, -206], [17, -192], [17, -84], [42, -87]], "glass", "#bcd2c7"),
      shape([[42, -74], [17, -73], [17, -17], [42, -11]], "interior", "#ab7c58"),
      shape(ring(17, -79, 3), "metal", "#e8b453"),
    ), ...door),
    dog(...shift(street, 44, 4), {scale, flip: true, gait: "gallop", tint: "#654e43"}),
    dog(...shift(street, 223, 0), {scale, flip: true, gait: "walk", tint: "#9b784c"}),
    // The curving arrow repeats Ned’s account of his decision, outside
    // the scene at the table. No second Ned stands in the street.
    shape(arrow([shift(square, 10, -72), shift(square, 60, -160), shift(square, -59, -183),
      shift(door, 98, -180)], {tail: 3, neck: 6, head: 24, length: 32}), "roof", "#943e33"),
    times(3, i => line(arc(...shift(square, 0, -17), 36 + i * 23, 7 + i * 4, -35, 195, 20), 1.2, "guide")),
  );
  function stop(at, dy) { return {at, kind: "illustrated", offset: [0, dy], major: true}; }
  function visit(id, place, label, evidence, event) {
    return {id, place, label, ...evidence, links: [{label: "Read the scene", hash: "#ysabel-timeline?event=" + event}]};
  }
  const route = (name, time, note, visits) => ({
    name, time, note, visits, major: true, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))],
  });
  const sourcesNote = "The prologue gives east and west. The two drawings have independent scales. The buildings, terrain, poses and bends are schematic. Chapter 5 gives no street plan. The café view puts the conversation beside Ned’s earlier turn and the later attack.";
  return {
    ...common, id: "ysabel-aix", name: "Looking back", sources, anchors,
    note: "From the villa the eye travels west and the bells answer. In the café the boy Phelan thought had gone turns back to look for him. " + sourcesNote,
    geography: {chart: "land", climate: "none", survey: true, cartouche: [231, 61], panels: {y: [cut]}},
    land: {coast: []},
    scene: group(frame(25, cut - 14), valley, frame(cut + 14, 935), cafeScene),
    places: {
      settlements: {
        "The villa": stop(villa, 49), "Aix cathedral": stop(bell, 49),
        "Market square": stop(square, 56), "Café door": stop(door, 56),
        "Café table": stop(desk, 56), "The street": stop(street, 56),
      },
      titles: {
        "West · Aix": [537, 91, 0, 23, "polity"], "East · spring dawn": [1112, 91, 0, 23, "polity"],
        "Prologue": [755, 91, 0, 20, "plain"],
        "A clear view": [480, 174, 0, 17, "warning"], "The bells carry back": [476, 277, 0, 16, "plain"],
        "Cypresses": [908, 131, 0, 16, "forest"], "Oak woods": [1237, 379, 0, 17, "forest"],
        "Wire fence": [1056, 380, 0, 16, "plain"], "Boars forage outside, especially in winter": [1125, 426, 0, 16, "plain"],
        "Chapter 5 · face to face": [300, 546, 0, 20, "polity"],
        "Phelan": [156, 641, 0, 18, "plain"], "Ned": [458, 641, 0, 18, "plain"],
        "Le Monde": [314, 686, 0, 17, "plain"],
        "Earlier · halfway across the square": [1028, 546, 0, 18, "polity"],
        "Ned turns back": [1028, 592, 0, 23, "warning"],
        "Later, the dogs attack Phelan": [923, 702, 0, 18, "plain"],
      },
      regions: {"Spring dawn": panel(0, 0, 1400, cut), "Late April": panel(0, cut, 1400, 960)},
    },
    passages: [
      {from: "The villa", to: "Aix cathedral", directed: true, break: "The prologue looks across the valley. The photographers plan to leave a little later."},
      {from: "Aix cathedral", to: "Market square", directed: true, break: "From the account of chapter 1 to Ned’s memory in chapter 5. No path through Aix is given."},
      {from: "Market square", to: "Café door", directed: true, via: [shift(square, -155, -151), shift(door, 174, -141)]},
      {from: "Café door", to: "Café table", directed: true, via: [shift(door, -112, -37)]},
      {from: "Café table", to: "The street", directed: true, via: [shift(door, -94, -10), door, shift(street, -53, -8)]},
    ],
    books: [{title, sources, limits: sourcesNote + " Boars forage outside the fence especially in winter. None appears at this spring dawn. The visit to Entremont falls beyond the café selection.", routes: [
      route("Across the valley", "Prologue", "The arrows show sight and sound. The photographers have yet to leave.", [
        visit("dawn/woods", "The villa", "The eastern trees",
          cite("Prologue · opening paragraphs", "The oaks reach the wire fence. Boars forage outside, especially in winter. This morning is spring. Light picks out the tops of the cypresses first.", 0), "east"),
        visit("dawn/west", "Aix cathedral", "The bell tower",
          cite("Prologue · valley view and waxing moon", "Nothing hides Aix to the west. The cathedral tower stands out, and its bells carry back to the villa.", 0), "bells"),
      ]),
      route("Ned", "Chapters 1 and 5", "The chapter 1 overview places Ned inside the cathedral. Chapter 5 lets him tell us where he turned back.", [
        visit("ned/grate", "Aix cathedral", "At the grate", cite("BrightWeavings overview · chapter 1",
          "Edward photographs the outside. Ned and Kate find a man at the grate by the baptistery. The drawing leaves the exact spot inside the cathedral open.", 1), "grate"),
        visit("ned/square", "Market square", "Halfway across", cite("Chapter 5 · Ned answers Phelan",
          "Ned says later that he was halfway across when he checked the café again. He cannot account for the impulse.", 2), "square"),
        visit("ned/return", "Café door", "A surprise", cite("Chapter 5 · the blocked exit",
          "He stands between the table and the door. The man who thought him gone is startled.", 2), "door"),
        visit("ned/seat", "Café table", "Across the paper", cite("Chapter 5 · the folded newspaper and the warning",
          "The paper lies between them. When Phelan warns him away from Entremont on the eve of Beltaine, Ned connects the place with something Kate said.", 2), "warning"),
      ]),
      route("Phelan", "Chapter 5", "He followed the pair yesterday. Today he waits behind Le Monde. The street is his last position in this passage.", [
        visit("man/table", "Café table", "A lapse", cite("Chapter 5 · the newspaper and the admission · Kay’s introduction · Penguin’s café question",
          "Kay names Phelan as the observer. Penguin describes him as bald. He has stopped hiding himself from Ned too soon.", 2, 3, 4), "screen"),
        visit("man/street", "The street", "Outside at last", cite("Chapter 5 · final paragraphs",
          "Phelan walks through the door. Dogs waiting near the market attack him as he reaches the street.", 2), "dogs"),
      ]),
    ]}],
  };
}

const sheets = {ysabel: clocks, "ysabel-aix": aix, "ysabel-timeline": timeline, "ysabel-kin": kin};
if (require.main === module) {
  const dir = process.argv[2];
  for (const id of dir ? [path.basename(dir)] : Object.keys(sheets)) {
    const {anchors, ...sheet} = sheets[id]();
    const output = dir || path.join("data", id);
    const {spec} = writeSheet(output, sheet);
    if (anchors) {
      // The kit checks concrete positions. Retain named anchors in the
      // portable spec, including the doorway on the way out of the café.
      const names = new Map(Object.entries(anchors).map(([k, at]) => [at, k]));
      writeJSON(spec, {...JSON.parse(require("node:fs").readFileSync(spec, "utf8")), anchors});
      for (const spot of Object.values(sheet.places.settlements)) spot.at = names.get(spot.at);
      for (const passage of sheet.passages) if (passage.via) passage.via = passage.via.map(p => names.get(p) ?? p);
      writeJSON(path.join(output, "places.json"), sheet.places);
      writeJSON(path.join(output, "passages.json"), sheet.passages);
    }
    console.log(spec, weigh(spec).bytes);
  }
}
