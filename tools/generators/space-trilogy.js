// node tools/generators/space-trilogy.js [data/space-trilogy[-timeline|-signs|-dark-tower]]
// Three completed novels and a separate fragment. The fourth orbit meets the foreground at its
// tangent, following the description of the stone at Meldilorn in XVII.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { round, ring, arc, box, smooth, times, turned } = require("../kit/shapes");
const plates = require("../../data/plates/pilgrims.json");
const records = require("../../data/works/pilgrims.json");
const group = "space-trilogy";
const works = ["out-of-the-silent-planet", "perelandra", "that-hideous-strength"].map(id =>
  records.find(w => w.id === id));
const sources = works.map(w => plates[w.id].sources[0][1]);
const common = {
  title: "The Space Trilogy", author: "C. S. Lewis", category: "Fantasy",
  companion: group, preview: [0, 0, 1400, 960], sources,
};
const title = i => works[i].title;
const books = (routes = []) => works.map((w, i) => ({
  title: w.title, limits: w.edition + ". " + w.limit, sources: [sources[i]], routes: routes[i] || [],
}));
const witness = (i, locator, note) => ({ books: [title(i)], locator, note, refs: [i] });
const linkTo = (label, id) => ({ label, hash: "#" + group + "-signs?item=" + id });
const timeOf = (label, id) => ({ label, hash: "#" + group + "-timeline?event=" + id });

function journey(name, route, note, rows) {
  const visits = rows.map(([id, place, label, locator, note, links]) =>
    ({ id: route + "/" + id, place, label, locator, note, links, refs: [0] }));
  return { name, major: true, stops: visits.map(v => v.place), note, visits, refs: [0] };
}

function worlds() {
  const core = [700, 337], [x, y] = core;
  const radii = [117, 224, 318, 412], foreground = 177;
  const touch = y + radii[3];
  const anchors = {
    sun: core, mercury: [x, y - radii[0]], venus: [x - radii[1], y], earth: [x + radii[2], y],
    mars: [x, touch + foreground], stone: [x, touch - 17],
    rise: [1085, 449], ship: [1034, 551], water: [290, 876], rapids: [385, 828],
    village: [456, 759], cave: [501, 695], road: [567, 660], lake: [640, 710],
    homeward: [857, 752], field: [1036, 714], inn: [1119, 669],
    cottage: [1006, 219], ocean: [378, 257], drift: [265, 299], rock: [168, 392],
    sea: [121, 493], caves: [162, 577], summit: [260, 624],
    town: [1160, 249], college: [1247, 287], institute: [1296, 380], manor: [1166, 415],
    greenhouse: [1176, 493], lodge: [1242, 557],
  };
  const bodies = [
    ["sun", "Sun", 51, "#ffc461"], ["mercury", "Mercury", 22, "#b99271"],
    ["venus", "Perelandra", 78, "#5da897"], ["earth", "Thulcandra", 78, "#548bc5"],
    ["mars", "Malacandra", foreground, "#c35d40"],
  ].map(([key, name, r, tint]) => ({ at: anchors[key], name, r, kind: key === "sun" ? "star" : "terrestrial", tint }));
  const stops = {
    "The Rise": ["rise", 16, 5], "Weston’s ship": ["ship", 15, 5],
    Waterside: ["water", 0, 26], Rapids: ["rapids", -15, 0], "Hrossa village": ["village", -15, 0],
    "Augray’s cave": ["cave", -15, 0], Harandra: ["road", -10, -13], "Hrinha’s boat": ["lake", -14, 9],
    Meldilorn: ["stone", 18, 5], "Homeward ship": ["homeward", 17, 18], "Rainy field": ["field", 0, 26], "Village inn": ["inn", 16, 4],
    "Ransom’s cottage": ["cottage", 11, -10], "Perelandran sea": ["ocean", -16, 0],
    "Floating islands": ["drift", -13, -5], "Fixed Land": ["rock", -16, 5], "Open water": ["sea", 15, 4],
    Caverns: ["caves", -15, 5], "Holy Mountain": ["summit", 14, 4],
    Edgestow: ["town", 0, -15], Bracton: ["college", 15, 4], Belbury: ["institute", 0, 26],
    "St. Anne’s": ["manor", 15, 4], Greenhouse: ["greenhouse", 14, 0, 1.4], Lodge: ["lodge", 15, 4],
  };
  const settlements = Object.fromEntries(Object.entries(stops).map(([name, [key, dx, dy, minZoom]]) =>
    [name, { at: anchors[key], offset: [dx, dy], major: !minZoom, minZoom }]));
  const titles = {
    "The inner worlds": [700, 83, 0, 23, "region"], Mercury: [700, 176, 0, 17, "plain"],
    Sun: [700, 413, 0, 20, "plain"],
    Perelandra: [448, 464, 0, 29, "polity"], "Venus · the second ring": [448, 496, 0, 19, "sea"],
    Thulcandra: [956, 156, 0, 29, "polity"], "Earth · the third ring": [956, 185, 0, 19, "sea"],
    Malacandra: [700, 846, 0, 31, "polity"], "Mars · the fourth ring": [700, 882, 0, 21, "chamber"],
    "A shore that moves": [211, 186, 0, 22, "nebula"], "The Blue Room": [1209, 102, 0, 21, "plain"],
    "Five visitors at St. Anne’s": [1209, 130, 0, 17, "nebula"],
    "A house?": [228, 391, 0, 17, "warning"], "For a mirror": [228, 416, 0, 16, "plain"],
    "Under the sea?": [233, 542, 0, 18, "warning"],
    "After the hunt": [250, 747, 0, 17, "plain"], Handramit: [149, 849, 0, 24, "polity"],
    "Below the rim": [149, 880, 0, 19, "sea"], "The air thins": [474, 603, 0, 18, "plain"],
    "Sunrise?": [700, 543, 0, 26, "warning"], "Look at the foot of the ring": [700, 587, 0, 18, "plain"],
    "A landing in rain": [1169, 827, 0, 23, "region"], "An unnamed English village": [1169, 861, 0, 18, "plain"],
    "The return": [926, 668, -30, 19, "sea"],
  };
  const routes = [
    [journey("Ransom", "carving", "Ransom needs help to climb above the air of the valleys. The country he has crossed gives him the key to a carving on an island.", [
      ["rise", "The Rise", "A schoolfellow", "I–II", "Looking for Harry, Ransom finds Devine. The detour costs him his freedom."],
      ["ship", "Weston’s ship", "An unwilling voyage", "II–V", "Ransom wakes on the ship. Weston predicts about twenty-eight days for the outward voyage."],
      ["water", "Waterside", "A word for a world", "VII–IX", "After the landing Ransom gets away. A hross helps him distinguish the ground beneath him from the world it belongs to."],
      ["carry", "Rapids", "The portage", "X · pp. 97–99", "They carry the boat past the rapids. He learns to hear the difference between handramit, the deep valley, and harandra, the high country."],
      ["village", "Hrossa village", "An invitation delayed", "XI–XIII", "Hnohra names the ruler of this world. A summons to Oyarsa comes during the hunt in which Hyoi is mortally wounded."],
      ["air", "Augray’s cave", "Breath at the rim", "XIV–XVI", "Ransom can hardly breathe on the climb. The sorn Augray shows him his home world and helps him take a supply of air."],
      ["road", "Harandra", "A vanished forest", "XVI · pp. 160–162", "Augray carries Ransom across the upland. The shapes he sees look like stone trees. Augray describes a time when the high country was warm."],
      ["ferry", "Hrinha’s boat", "A crossing by water", "XVII · descent to the lake", "The upland crossing ends in a descent. Hrinha takes Ransom to the island."],
      ["rings", "Meldilorn", "The fourth circle", "XVII · pp. 179–181", "Ransom takes the disk for a sunrise. Then he sees the sun at its centre. Where a fourth little globe should be, a whole landscape meets the ring. He is standing on Mars.", [
        linkTo("Read the carved landscape", "rings"), timeOf("How Ransom recognizes Mars", "fourth-ring")]],
      ["embark", "Homeward ship", "A choice this time", "XX–XXI · pp. 232–235", "Oyarsa lets Ransom decide whether to risk the voyage. He boards next day with the other two men."],
      ["field", "Rainy field", "The sound of home", "XXI · pp. 245–248", "The Moon blocks their approach. Ransom falls asleep aboard ship and wakes to rain. The name of the landing place stays a mystery."],
      ["inn", "Village inn", "Voices in English", "XXI · final walk", "On the road away from the field he sees the flash. At the public house the sound of his own language greets him."],
    ])],
    [journey("Ransom", "waves", "The case carries Ransom from England to an ocean. He can climb onto the first island he meets, though he cannot count on finding it again.", [
      ["case", "Ransom’s cottage", "The case", "I–II", "The narrator closes the case. The account of Ransom’s return comes before the story of the sea crossing.", [timeOf("The heel in chapter II", "return")]],
      ["splash", "Perelandran sea", "The first plunge", "III", "The world takes shape beneath him only as he descends. The first thing to bear him up is water."],
      ["drift", "Floating islands", "Across a moving gap", "III–V", "Hills rise and fall underfoot. The Lady is first visible on a different island. The sea can part the two at any moment."],
      ["rock", "Fixed Land", "A lawful landing", "VI · pp. 82–85 and following", "The Lady and Ransom ride sea creatures to the rock to look for the King. Walking there is permitted. Later the Un-man will ask why she cannot keep a mirror there.", [linkTo("The offer of a house", "mirror")]],
      ["pursuit", "Open water", "In pursuit", "XII–XIII", "Ransom follows the Un-man out over the sea. The struggle takes them below the surface."],
      ["gravel", "Caverns", "The missing passage", "XIII–XV", "When he comes to, he feels gravel. He has to work out afterward how he could have entered the cave."],
      ["summit", "Holy Mountain", "A year at the summit", "XVI–XVII", "Here the visitor called Malacandra is a ruler. Tinidril explains her temptation. Tor says the world has made a circuit since they met on the mountain.", [timeOf("Tor’s reckoning", "circuit")]],
    ])],
    [journey("Jane Studdock", "latch", "Jane can recognize Mark at a distance in her dream. At the end, even with his room just beyond a door, she hesitates.", [
      ["home", "Edgestow", "A troubling picture", "I.1", "A photograph interrupts Jane’s work on Donne. It recalls a dream."],
      ["dream", "St. Anne’s", "A masked man", "IX.1 · p. 222", "She reports the laboratory dream to Ransom here. The walk, shoes and voice of the third man give Mark away.", [linkTo("Read Jane’s evidence", "shoes")]],
      ["garden", "Greenhouse", "Down the garden", "XVII.8", "Jane crosses the wet lawn and passes the seesaw, greenhouse and piggeries."],
      ["sleeve", "Lodge", "The open window", "XVII.8 · last lines", "Mark’s shirt trails outside in the damp. Jane decides to go in. Her hand is still on the latch.", [linkTo("Follow the sleeve", "sleeve"), timeOf("The last decision", "latch")]],
    ]), journey("Mark Studdock", "belbury", "Mark’s way into Belbury and the room he enters at the end belong to two very different invitations.", [
      ["town", "Edgestow", "A new title", "I.2", "Curry identifies Lord Feverstone as Dick Devine on their way to college."],
      ["college", "Bracton", "The sale", "I.3–4", "The college considers the Institute’s bid for Bragdon Wood."],
      ["institute", "Belbury", "Admission", "III.1, VIII", "Feverstone brings Mark to Wither. Much later Filostrato reveals what the Institute means by the Head."],
      ["inside", "Lodge", "The room within", "XVII.7", "After his escape Mark is shown into a room prepared for him. Jane’s approach follows in the next section."],
    ])],
  ];
  const passages = [], lanes = [];
  const leg = (from, to, via, mode = "land") => {
    passages.push({ from, to, via, directed: true, mode });
    lanes.push({ points: [settlements[from].at, ...via, settlements[to].at], kind: mode === "starship" ? "hyperlane" : "corridor", minZoom: 1 });
  };
  const cut = (from, to, why) => passages.push({ from, to, directed: true, break: why });
  cut("The Rise", "Weston’s ship", "II–IV · The drugged Ransom wakes aboard. He never sees them carry him in.");
  leg("Weston’s ship", "Waterside", [[924, 590], [760, 627], [543, 626], [330, 691], [264, 791]], "starship");
  leg("Waterside", "Rapids", [[340, 862]], "river");
  leg("Rapids", "Hrossa village", [[430, 802]], "river");
  leg("Hrossa village", "Augray’s cave", [[485, 733]]);
  leg("Augray’s cave", "Harandra", [[533, 667]]);
  leg("Harandra", "Hrinha’s boat", [[608, 672]]);
  leg("Hrinha’s boat", "Meldilorn", [[670, 728]], "sea");
  cut("Meldilorn", "Homeward ship", "XX–XXI · The hearing ends. Ransom embarks the following day.");
  leg("Homeward ship", "Rainy field", [[943, 716]], "starship");
  leg("Rainy field", "Village inn", [[1082, 701]]);
  leg("Ransom’s cottage", "Perelandran sea", [[870, 120], [691, 103], [506, 153]], "starship");
  leg("Perelandran sea", "Floating islands", [[311, 266]], "sea");
  leg("Floating islands", "Fixed Land", [[206, 333]], "sea");
  cut("Fixed Land", "Open water", "VI–XII · The search for the King gives way to a later pursuit from a floating island.");
  cut("Open water", "Caverns", "XIII · Ransom loses consciousness. The submerged entrance is his reconstruction.");
  leg("Caverns", "Holy Mountain", [[189, 610]]);
  cut("Edgestow", "St. Anne’s", "I.1 to IX.1 · Jane’s first dream and the later account at St. Anne’s are separate scenes.");
  leg("St. Anne’s", "Greenhouse", [[1154, 448]]);
  leg("Greenhouse", "Lodge", [[1200, 532]]);
  leg("Edgestow", "Bracton", [[1205, 254]]);
  leg("Bracton", "Belbury", [[1285, 323]]);
  cut("Belbury", "Lodge", "XVII.7 · The room at the end follows Mark’s escape. The intervening journey is omitted here.");
  return {
    ...common, id: group, name: "The fourth ring", anchors,
    note: "At Meldilorn the fourth ring touches the world under Ransom’s feet. Start at the sun and count outwards as he does in XVII, pp. 179–181. The three novels’ scenes spread out beside their worlds. The positions, sizes, colours and courses are schematic. Long dashes follow voyages and finer dashes follow local journeys. In the third novel the planetary visitors come to St. Anne’s. Jane stays on Earth.",
    geography: {
      chart: "stars", core, arms: [], allEstimated: true,
      scale: { label: "The carving at Meldilorn · XVII" },
      orbits: radii.map((r, i) => ({ name: ["Mercury", "Venus", "Earth", "Mars"][i], r })), bodies, lanes,
    },
    places: { settlements, titles, regions: {
      "The four rings": [233, 0, 940, 952], "The high road": [93, 558, 800, 385],
      "Sea and rock": [37, 160, 555, 530], "From Edgestow to the lodge": [897, 111, 486, 518],
    } },
    passages, books: books(routes),
  };
}

// Equal steps are passages. In the second novel the return occupies position
// 9 on the page and 17 in Ransom’s life. No conversion between clocks.
function chronology() {
  const tracks = [
    { id: "mars", label: "Malacandra", tint: "#b74932", kind: "world" },
    { id: "venus", label: "Perelandra", tint: "#17756e", kind: "world" },
    { id: "earth", label: "Thulcandra", tint: "#37578f", kind: "world" },
  ];
  const rows = [
    [0, "ship", "Aboard", "II–V", "Weston expects the outward voyage to last about twenty-eight days. Ransom learns that he is being taken to Malacandra."],
    [0, "portage", "Portage", "X · pp. 97–99", "Carrying a boat gives Ransom a new verb. The rapids help him distinguish the valley from the high ground."],
    [0, "air", "Air for the climb", "XIV–XVI", "Augray supplies breathable air for the high crossing and carries Ransom."],
    [0, "sunrise", "A sunrise?", "XVII · pp. 179–180", "The segment below the rings seems to be a hill. Its pictures show Ransom the land he has crossed."],
    [0, "fourth-ring", "Mars", "XVII · pp. 180–181", "In the centre of the disk he finds the sun. Counting outwards, he finds the fourth circle touches that familiar landscape.", "discovery"],
    [0, "rain", "Rain", "XXI · pp. 247–248", "Ransom goes to sleep in danger of dying on the ship. The sound of English rain wakes him."],
    [0, "fiction", "In disguise", "XXII and Postscript", "The correspondent explains the decision to publish as fiction. Ransom’s letter regrets the weeks of ordinary life lost in the telling."],
    [1, "case", "The case", "II · departure", "The narrator helps close the case. Ransom can give him no date for a return."],
    [1, "return", "The bleeding heel", "II · return", "A little over a year passes for the man waiting in England. The returning traveller has a wound the reader has yet to see him suffer.", "revelation"],
    [1, "ocean", "Splash", "III", "Now the voyage begins for the reader. Ransom drops into a sea without a visible shore."],
    [1, "islands", "Islands part", "IV–V", "The Lady vanishes behind waves. The two islands can drift apart while she and Ransom try to speak."],
    [1, "walk", "On rock", "VI · pp. 82–85 and following", "They may go ashore. The rule forbids living on the Fixed Land through sleep and waking."],
    [1, "offer", "Mirror", "X · pp. 156–158", "The Un-man tempts the Lady with a possession. How will she always find it unless she settles in a house?"],
    [1, "cavern", "On gravel", "XIII–XIV", "After the underwater struggle his next foothold is inside a cavern. The missing part of the passage has to be imagined."],
    [1, "teeth", "Tooth marks", "XV · pp. 215–216", "Ransom recognizes the marks of human teeth on his heel. He cannot remember the bite. Later he carves a memorial to Weston, using Earth’s calendar.", "discovery"],
    [1, "tomorrow", "Tomorrow", "XVII · pp. 239–240", "Tinidril recalls wanting to command the events of another day."],
    [1, "circuit", "One circuit", "XVII · pp. 253–255", "Tor says Perelandra has circled the sun since the company met. Even when he washes Ransom’s foot, the bleeding continues."],
    [2, "photo", "A photograph", "I.1", "A picture of Alcasan calls a dream back to Jane as she tries to resume her work."],
    [2, "head", "The Head", "VIII", "Filostrato has to correct Mark’s impression that the Head is Jules."],
    [2, "recognition", "The shoes", "IX.1 · p. 222", "When Ransom asks whether she is sure, Jane names Mark’s gait, shoes and voice. This is when she tells the dream.", "revelation"],
    [2, "visitors", "Five arrivals", "XV.1 · pp. 395–405", "Five planetary powers come to the household in succession. Perelandra comes second and Malacandra third."],
    [2, "healing", "A hope of healing", "XVII · Ransom’s farewell", "Ransom expects the place of his wound to be the place of its healing. The approaching vessel gives Jane no sight of his arrival there."],
    [2, "room", "Mark inside", "XVII.7", "Mark obeys his guide. There is a prepared room beyond the door."],
    [2, "latch", "Jane outside", "XVII.8 · last lines", "A shirt sleeve hangs outside the window. Jane decides to enter. The story ends before we see her go in.", "discovery"],
  ];
  const events = rows.map(([i, id, name, locator, note, kind = "milestone"], j) => {
    const order = j + 1;
    const t = order === 9 ? 17 : order >= 10 && order <= 17 ? order - 1 : order;
    return {
      id, name, ...witness(i, locator, note), date: locator.split(" · ")[0], track: tracks[i].id,
      t, order, readingOrder: order, kind, major: true, narrativeRole: order === 10 ? "flashback" : "main",
    };
  });
  const links = [
    { from: "case", to: "return", label: "The wait", kind: "time-jump",
      ...witness(1, "II · departure and return", "The narrator waits a little over a terrestrial year.") },
    { from: "return", to: "ocean", label: "Back to the sea", kind: "retrograde",
      ...witness(1, "II–III", "The story turns back from the blood on Ransom’s heel to his first moments on Venus.") },
    { from: "teeth", to: "return", label: "One wound", kind: "causal",
      ...witness(1, "II, XV and XVII", "The injury he examines after the fight explains what the narrator has already seen in England.") },
    { from: "return", to: "healing", label: "Still waiting", kind: "foreshadow",
      books: [title(1), title(2)], locator: "Perelandra II, XVII · That Hideous Strength XVII", refs: [1, 2],
      note: "Ransom expects to go back to the world where he was wounded. The later novel leaves the healing ahead of him." },
  ];
  const ticks = pairs => pairs.map(([t, label]) => ({ t, label, major: true }));
  const segments = [{ id: "sequence", t0: 0, t1: 25, mode: "linear" }];
  const geography = {
    chart: "timeline", archetype: "warp", calendar: "Chapters and sections in the three novels",
    cartouche: [305, 39],
    chronology: {
      basis: "Read across in chapter order. Height follows the order of events. In Perelandra II the narrator sees the wound before III takes us back to the ocean. XV supplies the tooth marks.",
      uncertainty: "A step stands for a selected passage. The wait in England spans the whole absence. Tor’s single circuit in XVII covers only the gathering. Lewis gives the last novel a loose postwar setting.",
      travel: "Jane’s dream appears when she reports it in IX.1. In XVII the prospect of Ransom’s healing is still a hope.",
      refs: [0, 1, 2],
    },
    warp: {
      mode: "narrative", readingScale: { unit: "passage", segments, xLeft: 175, xRight: 1365 },
      storyScale: { unit: "sequence", segments, yBottom: 872, yTop: 130 },
      storyLabel: "Order of events",
      storyTicks: ticks([[1, "Abduction"], [5, "The carving"], [8, "The case"], [9, "The sea"], [12, "The offer"],
        [14, "The injury"], [17, "Home again"], [20, "Jane’s account"], [24, "Lodge"]]),
    },
    axis: { label: "In reading order", ticks: ticks([[2, "X"], [5, "XVII"], [7, "XXII"], [9, "II"], [12, "VI"], [15, "XV"], [17, "XVII"], [20, "IX.1"], [22, "XVII"], [24, "XVII.8"]]) },
    eras: tracks.map(({id}, i) => ({ id, label: title(i), t0: [0, 7.5, 17.5][i], t1: [7.5, 17.5, 25][i] })),
    annotations: [
      { at: [209, 418], width: 303, title: "A year for whom?", text: "In England a man waits through Ransom’s absence. On the summit Tor counts a circuit of the sun during the gathering alone." },
      { at: [1025, 510], width: 292, title: "Why does the heel bleed?", text: "The wound comes first on the page. Only when Ransom comes out of the caves do we see the marks of teeth." },
      { at: [844, 718], width: 315, title: "Will the wound close?", text: "Ransom expects to return to Perelandra for healing. The last journey we follow is Jane’s walk down the garden." },
    ],
    events, links, tracks,
  };
  return {
    ...common, id: group + "-timeline", name: "The wound before the journey", geography,
    note: "Ransom returns wounded in the second chapter of Perelandra. Follow the dip back to the sea, then climb to the day he examines his heel. What the narrator in England has already seen, the traveller has yet to discover.",
    books: books(works.map((w, i) => [{
      name: ["From the portage to Mars", "The wound and the wait", "Jane at the threshold"][i],
      note: w.opening, stops: events.filter(e => e.books.includes(w.title)).map(e => e.name), refs: [0],
    }])),
  };
}

// Three objects open three arguments. Each engraving is a collection of
// kit contours. One outline may contain several strokes with one hit area.
function signs() {
  const spec = [], red = "red", green = "teal", blue = "blue";
  const add = (i, m) => spec.push({ ...m, books: [title(i)] });
  const fact = (i, id, name, locator, note) => ({ id, name, ...witness(i, locator, note) });
  const draw = (i, paths, tint, weight, extra) => {
    const path = paths.map(pts => "M" + pts.map(p => p.map(round).join(" ")).join("L")).join("");
    add(i, { mark: "shape", path, tint, weight, ...extra });
  };
  const close = pts => [...pts, pts[0]];
  const circle = (x, y, r) => close(ring(x, y, r, r, 64));
  const label = (i, at, text, size, tint, style = "label") =>
    add(i, { mark: "text", at, text, size, tint, style });
  const card = (i, x, y, heading, text, tint, info, shape = "plain") => add(i, {
    mark: "card", box: [x - 188, y - 42, 376, 84], title: heading, text, size: 25, tint, shape, ...info,
  });
  const point = (i, from, to, tint, locator, note) => add(i, {
    mark: "link", from, to, arrow: "end", tint, weight: 2, line: "dotted",
    ...fact(i, from + "-to-" + to, undefined, locator, note),
  });

  // At the bottom of the fourth circle there is no fourth ball.
  const mx = 242, my = 331, outer = 161, tangent = my + outer;
  label(0, [mx, 74], title(0), 17, red, "heading");
  label(0, [mx, 118], "A sunrise over a hill?", 29, "ink");
  draw(0, [circle(mx, my, outer)], red, 4, fact(0, "rings", "Ransom counts the rings", "XVII · pp. 179–181",
    "At first the disk seems to be the rising sun. But there is a sun at its centre. Beyond Mercury, Venus and Earth comes a ring with no little planet on it. Instead it touches the landscape below."));
  draw(0, [55, 90, 125].map(r => circle(mx, my, r)), red, 1.6);
  const polar = (r, a) => arc(mx, my, r, r, a, a, 1)[0];
  draw(0, times(16, i => [polar(28, i * 22.5), polar(i % 2 ? 35 : 43, i * 22.5)]), "gold", 2);
  draw(0, [circle(mx, my, 22)], "gold", 3, {fill: "gold"});
  for (const [r, a] of [[55, -90], [90, 175], [125, -14]]) {
    draw(0, [circle(...polar(r, a), 11)], red, 3, {fill: "paper"});
  }
  const ground = smooth([[48, 576], [125, 529], [189, 503], [mx, tangent], [305, 506], [360, 533], [436, 576]], 12);
  draw(0, [close(ground)], red, 2.8, {fill: "orange", ...fact(0, "landscape", "Familiar ground",
    "X · pp. 97–99, XIV–XVII", "The valley he learned to name beside the rapids and the high ground he crossed with Augray help him read the scenes on the stone.")});
  const ridge = [[81, 576], [139, 552], [166, 552], [175, 541], [184, 541], [189, 526],
    [201, 525], [203, 519], [224, 519], [240, 561], [250, 561], [264, 521], [277, 518],
    [282, 527], [302, 529], [308, 550], [341, 552], [400, 576]];
  draw(0, [ridge, [[176, 576], [215, 543], [225, 576]], [[278, 576], [286, 552], [330, 576]]], red, 1.6);
  draw(0, [smooth([[235, 563], [254, 566], [228, 570], [262, 574]], 5)], "blue", 2.4);
  card(0, mx, 684, "The fourth ring", "Familiar ground tells him it is Mars.", red,
    fact(0, "mars", "The fourth ring", "XVII · pp. 180–181",
      "The fourth ring meets the top of the segment full of Malacandrian scenes. The relief gives him a name for the planet he is on."), "round");
  point(0, "landscape", "mars", red, "XVII · pp. 179–181",
    "The point of contact makes the landscape part of the solar system.");
  card(0, mx, 847, "Who dug the valleys?", "A different carving leaves that open.", red,
    fact(0, "furrow", "A furrow in another stone", "XVII · p. 179",
      "One image shows a furrow. Another shows the pfifltriggi enlarging it. Ransom wonders whether he has seen a myth of origins or a record of excavation."));
  draw(0, [[[104, 775], [217, 775], [234, 791], [250, 791], [267, 775], [380, 775]]], red, 1.7);

  // A fixed roof is the Un-man’s condition for keeping the mirror. It
  // remains an empty outline. The face is an imagined reflection.
  const vx = 700, vy = 469, radius = 113;
  label(1, [vx, 216], title(1), 17, green, "heading");
  const roof = [[518, 633], [518, 364], [vx, 254], [882, 364], [882, 633]];
  draw(1, [roof, [[488, 367], [vx, 237], [912, 367]]], green, 3, {
    line: "dashed", ...fact(1, "house", "A house only in prospect", "X · p. 158",
      "The Un-man offers the Queen exclusive ownership. To find her mirror every time she wants it, she would need a place safe from the weather, beasts and other people. He uses this to argue for settling on the rock."),
  });
  label(1, [vx, 326], "A house?", 26, green);
  draw(1, [circle(vx, vy, radius)], green, 4, {
    fill: "teal", ...fact(1, "mirror", "The pocket mirror", "X · pp. 155–158",
      "The Lady sees her face outside herself. Soon she can compare the effect of wearing a robe and taking it off. The Un-man would have her keep the means of looking again."),
  });
  draw(1, [circle(vx, vy, radius - 10)], green, 1.5, {fill: "paper"});
  // The rim and highlights frame the eye and cheek turned towards the glass.
  const portrait = pts => smooth(pts.map(([x, y]) => [vx + x, vy + y]), 6);
  draw(1, [
    portrait([[-52, 80], [-29, 53], [-50, 21], [-61, -19], [-43, -63], [-9, -80], [33, -62],
      [42, -36], [41, -18], [57, 5], [43, 10], [44, 17], [35, 20], [42, 24], [30, 39], [8, 39], [12, 68], [49, 84]]),
    portrait([[-52, -45], [-21, -38], [7, -48], [20, -60], [42, -42]]),
    portrait([[14, -20], [25, -25], [35, -22]]), portrait([[17, -14], [25, -11], [32, -14]]),
    portrait([[-18, -3], [-31, -14], [-31, 7], [-20, 17]]),
    portrait([[-15, 27], [0, 37], [17, 40]]),
  ], green, 2.6);
  draw(1, [[[-86, 34], [-25, -65]], [[-84, 53], [-52, 1]], [[51, 60], [79, 14]]]
    .map(line => line.map(([x, y]) => [x + vx, y + vy])), "gold", 2);
  label(1, [vx, 618], "To find it again", 21, green, "caption");
  draw(1, [close([[514, 642], [889, 642], [854, 659], [829, 676], [769, 684],
    [753, 713], [781, 726], [633, 726], [648, 702], [626, 678], [556, 667]])], "ink", 1.8, {fill: "ink"});
  draw(1, [[[554, 654], [638, 662], [670, 690]], [[851, 650], [742, 668], [726, 707]],
    [[703, 659], [697, 682], [683, 694]]], "ink", 1.3);
  draw(1, times(3, j => times(65, k => [493 + k * 6.5, 695 + j * 12 + 5 * Math.sin(k / 2 + j)])), green, 1.8);
  card(1, vx, 775, "A visit is allowed", "The rule forbids staying through sleep.", green,
    fact(1, "visit", "The rule on the Fixed Land", "VI · pp. 82–85 and following",
      "The Lady can land and walk on the rock. She and Ransom go there to look for the King. Dwelling through sleep and waking would break the rule."));
  card(1, vx, 886, "To command tomorrow", "Tinidril looks back in chapter XVII.", green,
    fact(1, "tomorrow", "Tinidril names the temptation", "XVII · pp. 239–240",
      "The Lady, now named Tinidril, can say what fixed ground promised her. She could choose today just what would come tomorrow. Tor’s later plans for building also lie ahead of them."), "round");
  add(1, {
    mark: "link", from: "mirror", to: "tomorrow", line: "dotted", weight: 2.4, arrow: "end", tint: green,
    via: [[924, vy], [924, 886]], onFocus: "mirror",
    ...fact(1, "keeping", "A possession for the future", "X · p. 158 and XVII · pp. 239–240",
      "The Un-man promises a place to recover the mirror. Tinidril later understands the larger offer to be mastery over the future."),
  });

  // Jane recognizes Mark by his shoes. Only the sleeve reaches out
  // through the window. The room and the reunion stay out of view.
  const ex = 1158;
  label(2, [ex, 74], title(2), 17, blue, "heading");
  label(2, [ex, 118], "How does Jane know?", 29, "ink");
  const shoe = (x, y, turn) => {
    const move = pts => turned(pts.map(([a, b]) => [x + a, y + b]), turn, x, y);
    return [
      move(close([[0, 0], [3, -32], [30, -24], [54, -43], [86, -18], [124, -11],
        [131, -4], [131, 3], [118, 8], [74, 9], [48, 5], [36, 4], [36, 10], [0, 10]])),
      move([[1, -1], [45, -2], [83, 3], [130, 0]]), move(smooth([[13, -28], [23, -9], [58, -12], [76, -4]], 6)),
      ...times(3, j => move([[48 + 9 * j, -26 + 6 * j], [63 + 9 * j, -34 + 6 * j]])),
    ];
  };
  draw(2, [...shoe(992, 217, 9), ...shoe(1177, 232, -12)], blue, 2.4, {
    fill: "blue", ...fact(2, "shoes", "Mark’s shoes", "IX.1 · p. 222",
      "Three masked men enter the laboratory in the dream. Jane pauses over the third. Asked whether she is uncertain, she names Mark’s gait, his shoes and his voice."),
  });
  card(2, ex, 321, "His walk and voice", "Jane tells the dream at St. Anne’s.", blue,
    fact(2, "dream", "Jane at St. Anne’s", "IX.1 · pp. 220–223",
      "The laboratory is what she describes to Ransom. She has never had to enter it to recognize her husband."));
  point(2, "shoes", "dream", blue, "IX.1 · p. 222", "Her answer to the Director turns a hesitant identification into a firm one.");
  const frame = [close(box(1018, 390, 280, 191)), close(box(1030, 402, 256, 176)),
    close(box(1010, 579, 296, 14)), close(box(1029, 485, 258, 10)),
    [[1155, 402], [1155, 485]], [[1161, 402], [1161, 485]]];
  draw(2, frame, blue, 2.5, fact(2, "window", "An open window", "XVII.7–8",
    "Mark has been led to a room. Jane comes down the lawn and stops at the dark lodge, one hand on the latch. The door is shut, the bedroom window open."));
  draw(2, [close(smooth([[1040, 579], [1050, 553], [1064, 548], [1075, 521], [1133, 537],
    [1167, 529], [1192, 540], [1244, 559], [1266, 578]], 7)),
    smooth([[1056, 577], [1095, 554], [1128, 561], [1164, 547]], 8)], blue, 1.8, {fill: "blue"});
  const sleeve = [[1117, 565], [1128, 540], [1160, 531], [1194, 551], [1191, 574], [1184, 612],
    [1191, 629], [1184, 646], [1192, 671], [1177, 702], [1186, 725], [1139, 739], [1131, 710],
    [1117, 692], [1122, 666], [1112, 630], [1121, 593]];
  draw(2, [close(sleeve)], blue, 3.4, {fill: "paper", ...fact(2, "sleeve", "Mark’s shirt sleeve", "XVII.8 · final paragraph",
    "The clothes are on a chair, spilling over the sill. One sleeve hangs down the wall. The carelessness is so like Mark that Jane finds herself worrying about his shirt in the damp.")});
  draw(2, [
    [[1131, 710], [1177, 702]], [[1132, 714], [1179, 706]], circle(1170, 717, 3),
    [[1120, 687], [1156, 654], [1143, 682]], [[1184, 646], [1155, 623]],
    [[1116, 640], [1145, 608], [1137, 587]], [[1133, 594], [1150, 550]],
    [[1182, 555], [1165, 600], [1172, 625]],
  ], blue, 1.6);
  card(2, ex, 847, "Out in the damp", "She decides to go in.", blue,
    fact(2, "latch", "At the latch", "XVII.8 · last lines",
      "The 1965 unabridged impression ends with her decision. It leaves their reunion beyond the door."), "round");
  point(2, "sleeve", "latch", blue, "XVII.8 · last lines", "A familiar habit settles what a closed door had made Jane doubt.");

  return {
    ...common, id: group + "-signs", name: "Reading the signs",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 105], subtitle: "A carving, a mirror and a shirt", spec },
    note: "A missing globe, a glass one might keep, a sleeve left in the damp. What can each observer make of the thing in front of them? Open the mirror to follow the offer to Tinidril’s later answer. Its dashed house is only a proposal. The colours, face, clothes and shapes of the buildings are imagined.",
    books: books(),
  };
}

// Only the opening dispute, preserved separately from the three novels.
// The two diamonds stand for the same matter under Orfieu’s supposition.
function darkTower() {
  const book = records.find(w => w.id === "lewis-the-dark-tower");
  const excerpt = ["https://www.christianbook.com/the-dark-tower-c-s-lewis/9780062643537/pd/643537"];
  const spec = [];
  const add = m => spec.push({ ...m, books: [book.title] });
  const fact = (id, name, pages, note) =>
    ({ id, name, locator: "HarperOne · I · " + pages, note, refs: [0] });
  const draw = (paths, tint, weight, extra = {}) => add({
    mark: "shape", path: paths.map(pts => "M" + pts.map(p => p.map(round).join(" ")).join("L")).join(""),
    tint, weight, ...extra,
  });
  const close = pts => [...pts, pts[0]];
  const oval = (x, y, rx, ry = rx) => close(ring(x, y, rx, ry, 60));
  const words = (at, text, size, tint, style = "label") => add({ mark: "text", at, text, size, tint, style });
  const heading = (x, y, title, tint, info) =>
    add({ mark: "card", box: [x - 202, y - 26, 404, 52], title, size: 32, tint, shape: "plain", ...info });
  const copper = "red", blue = "blue", brass = "gold", sea = "teal";
  const nose = [425, 386], seat = [975, 386];
  words([255, 66], "The narrator · p. 3", 19, copper, "heading");
  heading(255, 109, "Bring your own body", copper,
    fact("carry", "The traveller’s answer", "pp. 1–3",
      "In the study, Orfieu asks where the particles of a living body might be five centuries hence. The narrator sees no need for a body waiting at the destination. Why can’t he take his own with him?"));
  words([1145, 66], "Orfieu · p. 3", 19, blue, "heading");
  heading(1145, 109, "Suppose there’s a chair", blue,
    fact("chair", "Orfieu’s chair", "p. 3",
      "Imagine that in the year 3000 some of the material in the narrator’s nose belongs to a chair. Orfieu needs only the possibility. Nobody has seen that chair."));

  // An imagined profile. The bridge of the nose comes to the left diamond.
  const profile = [[105, 566], [165, 527], [160, 473], [120, 412], [98, 348], [104, 270],
    [129, 224], [200, 181], [281, 168], [340, 188], [375, 231], [389, 277], [384, 304],
    [389, 320], [409, 356], nose, [407, 397], [389, 402], [390, 420], [399, 435],
    [382, 445], [392, 457], [384, 475], [391, 499], [374, 518], [325, 519], [290, 513],
    [278, 538], [284, 566]];
  draw([close(smooth(profile, 7))], copper, 3.6, { fill: "orange",
    ...fact("nose", "The tip of a nose", "p. 3",
      "The narrator objects that the matter in his nose keeps changing. Orfieu grants that point. The nose would still have to be made of something on arrival.") });
  const hair = [[162, 470], [127, 435], [98, 392], [80, 330], [94, 255], [122, 210],
    [196, 165], [290, 157], [349, 179], [368, 208], [291, 212], [248, 262], [232, 302],
    [236, 356], [213, 362], [188, 344], [163, 364], [176, 421]];
  draw([close(smooth(hair, 9, true))], copper, 2.4, { fill: copper });
  draw(times(9, i => smooth([[116 + 8 * i, 395 - 9 * i], [98 + i * 12, 320 - 5 * i],
    [119 + i * 14, 246 - 3 * i], [180 + i * 13, 198], [242 + i * 11, 173 + i * 3]], 9)), copper, 1.5);
  draw([
    smooth([[210, 369], [196, 345], [166, 351], [159, 384], [177, 416], [202, 420], [210, 403]]),
    smooth([[174, 379], [181, 364], [198, 373], [186, 394], [194, 400]]),
    smooth([[294, 302], [330, 283], [359, 289], [376, 299]]),
    smooth([[307, 324], [337, 310], [358, 312], [372, 319], [350, 332], [318, 327]]),
    smooth([[320, 339], [344, 342], [361, 335]]),
    smooth([[361, 380], [354, 391], [366, 403], [389, 402]]),
    smooth([[369, 397], [376, 393], [388, 396]]),
    smooth([[343, 448], [360, 444], [373, 446], [386, 444]]),
    smooth([[213, 456], [244, 490], [290, 513]]),
    smooth([[181, 516], [228, 538], [258, 563]]),
  ], copper, 2.5);
  draw([oval(351, 321, 6, 8)], copper, 5, { fill: copper });
  draw(times(9, i => [[222 + i * 6, 478 + 5 * i], [195 + i * 6, 510 + 4 * i]]), copper, 1.3);

  // A turned chair, with the front corner of the seat on the other diamond.
  const leg = (x, y, length) => {
    const edge = [[13, 0], [13, 18], [8, 31], [14, 45], [14, 56], [9, 67], [6, length - 25],
      [11, length - 10], [9, length]];
    const side = sign => edge.map(([a, b]) => [x + a * sign, y + b]);
    return close([...side(1), ...side(-1).reverse()]);
  };
  draw([leg(1225, 337, 157), leg(1046, 348, 144), close(box(1050, 459, 168, 10)),
    close([[990, 509], [1050, 462], [1050, 473], [990, 522]])], blue, 2.5, { fill: blue });
  const post = (x, y) => close([[x - 10, y], [x + 10, y], [x - 24, y + 155], [x - 44, y + 155]]);
  draw([post(1095, 178), post(1290, 178), oval(1095, 168, 14), oval(1290, 168, 14),
    ...times(6, i => close([[1114 + i * 28, 205], [1123 + i * 28, 205],
      [1099 + i * 28, 314], [1090 + i * 28, 314]]))], blue, 2.8, { fill: blue });
  const rail = h => smooth([[1089, h], [1143, h - 8], [1194, h - 15], [1240, h - 8], [1283, h]], 10);
  draw([close([...rail(194), ...rail(225).reverse()]), close(box(1053, 314, 210, 18)),
    close(box(987, 502, 200, 10)), close([[1187, 506], [1228, 462], [1232, 471], [1187, 517]]),
    leg(992, 401, 165), leg(1180, 401, 165)], blue, 2.8, { fill: blue });
  draw([rail(207), rail(214), ...[992, 1180].flatMap(x => [447, 454, 469, 542].map(y => [[x - 8, y], [x + 8, y]]))], blue, 1.5);
  draw([close([seat, [1041, 333], [1266, 333], [1266, 353], [1200, 407], [975, 407]])],
    blue, 3.8, { fill: blue, ...fact("seat", "An occupied place", "pp. 3–4",
      "Scudamour compares the universe to a college after you have left. All the rooms are occupied again, this time by other people.") });
  draw([[[975, 386], [1200, 386], [1266, 333]], [[1200, 386], [1200, 407]],
    ...times(5, i => [[1012 + i * 38, 386], [1078 + i * 38, 333]])], blue, 1.7);

  // Both claims are conditional. Neither arm of the argument is a journey.
  const centre = [700, 386], radius = 162;
  draw([oval(...centre, radius), oval(...centre, radius - 9)], copper, 3, { fill: "paper",
    ...fact("collision", "Two places at once?", "p. 3",
      "In Orfieu’s example the same particles would have to occupy the traveller’s nose and the chair at the same moment in 3000. His argument depends on ruling out that double use.") });
  const polar = (r, a) => arc(...centre, r, r, a, a, 1)[0];
  draw(times(48, i => [polar(radius + 5, i * 7.5), polar(radius + (i % 4 ? 9 : 19), i * 7.5)]), brass, 2);
  words([700, 307], "The year 3000", 18, brass, "heading");
  words([700, 372], "One particle", 41, copper);
  words([700, 425], "Two places?", 41, copper);
  draw([close([[685, 469], [700, 455], [715, 469], [700, 483]])], copper, 2.5, { fill: copper });
  for (const [point, id, name, note] of [
    [nose, "carried", "In the nose", "Taking the present body along would carry its particles into the year 3000."],
    [seat, "occupied", "In the chair", "By hypothesis, those very particles already form part of the chair in 3000."],
  ]) {
    add({ mark: "dot", shape: "diamond", tint: copper, at: point, r: 15, ...fact(id, name, "p. 3", note) });
    add({ mark: "link", from: id, to: "collision", tint: copper, weight: 3.2, line: "dashed",
      ...fact(id + "-claim", undefined, "p. 3", note) });
  }
  words([255, 616], "The nose needs particles even in 3000.", 23, copper, "caption");
  words([1145, 616], "The chair needs those very particles.", 23, blue, "caption");
  heading(700, 597, "Could more matter arrive?", brass,
    fact("supply", "MacPhee’s challenge", "p. 4",
      "MacPhee questions the assumption that no new matter enters the universe. Orfieu narrows the claim to the supply reaching Earth fast enough and in just the right arrangement for the journey."));
  words([700, 644], "MacPhee · p. 4", 17, brass, "heading");
  draw([[[55, 671], [1345, 671]]], brass, 1.5);

  // The telescope is Orfieu’s analogy. No chronoscope has yet been shown.
  const rotate = points => turned(points, -23, 700, 794);
  const tube = (x, y, w, h) => rotate(close(box(x, y, w, h)));
  draw([tube(520, 783, 26, 22), tube(560, 773, 71, 42), tube(647, 761, 148, 66),
    tube(508, 777, 12, 34), tube(546, 769, 14, 50), tube(631, 756, 16, 76), tube(795, 754, 17, 80)],
    sea, 3, { fill: sea, ...fact("telescope", "The astronomer stays on Earth", "p. 5",
      "To see the stars an observer need never go there. Orfieu wants an instrument that will let him look at another time in much the same way.") });
  draw([tube(656, 770, 130, 6), tube(569, 781, 54, 4)], sea, 1.6, { fill: "paper" });
  draw([rotate([[825, 794], [890, 794]])], brass, 2.4, { line: "dotted" });
  draw([close(times(16, i => {
    const r = i % 2 ? 5 : i % 4 ? 13 : 23;
    return arc(900, 709, r, r, i * 22.5, i * 22.5, 1)[0];
  }))], brass, 2.3, { fill: brass });
  words([263, 751], "Ransom · p. 5", 19, sea, "heading");
  heading(263, 803, "A chronoscope", sea,
    fact("chronoscope", "Ransom finds a name", "p. 5",
      "Ransom supplies the word for Orfieu’s proposal. The conversation has turned from carrying a body through time to watching another time from here."));
  words([263, 858], "Look elsewhere in time from here.", 23, sea, "caption");
  words([1145, 751], "Orfieu · pp. 5–6", 19, sea, "heading");
  heading(1145, 803, "A false start", sea,
    fact("mystics", "Why set mysticism aside?", "pp. 5–6",
      "Orfieu says he first investigated the accounts of mystics. He concluded that their experience would take him outside time altogether. He wanted to see a different time."));
  words([1145, 858], "The mystic leaves time altogether.", 23, sea, "caption");
  return {
    ...common, id: group + "-dark-tower", title: "The Dark Tower", author: book.author,
    name: "A nose and a chair", sources: excerpt,
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 107],
      subtitle: "HarperOne excerpt · Chapter I · pp. 1–6", spec },
    note: "How could a chair in the year 3000 stop a time traveller? Follow the diamonds to see where Orfieu’s argument puts the same matter twice. Dashes mark his supposition. The profile, chair and telescope illustrate the argument. This excerpt ends before the demonstration.",
    books: [{ title: book.title, sources: excerpt, routes: [],
      limits: "HarperOne 2017, chapter I, pp. 1–6 only. The unfinished fragment has no established place in the trilogy." }],
  };
}

// writeSheet checks literal coordinates. Intern shared places afterwards,
// including the same vertices when a visible trail repeats a journey leg.
function emit(sheet) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", sheet.id);
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const read = file => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    const names = new Map(Object.entries(sheet.anchors).map(([name, p]) => [p.join(), name]));
    const anchor = p => names.get(p.join()) || p;
    const g = read("geography.json"), p = read("places.json");
    g.core = anchor(g.core);
    for (const b of g.bodies) b.at = anchor(b.at);
    for (const l of g.lanes) l.points = l.points.map(anchor);
    for (const s of Object.values(p.settlements)) s.at = anchor(s.at);
    writeJSON(spec, { ...read("map.json"), anchors: sheet.anchors });
    writeJSON(path.join(dir, "geography.json"), g);
    writeJSON(path.join(dir, "places.json"), p);
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error(sheet.id + " exceeds its thumbnail budget");
  console.log(sheet.id, bytes, "/", limit);
}
const build = { [group]: worlds, [group + "-timeline"]: chronology, [group + "-signs"]: signs,
  [group + "-dark-tower"]: darkTower };
if (process.argv[2]) emit(build[path.basename(process.argv[2])]());
else for (const make of Object.values(build)) emit(make());
