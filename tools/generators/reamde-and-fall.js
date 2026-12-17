// node tools/generators/reamde-and-fall.js [data/reamde-and-fall-VIEW]
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const M = require("../kit/map");
const { person } = require("../kit/figures");
const { fitProjection } = require("../fit-projection");
const plates = require("../../data/plates/stephenson.json");
const locations = require("../../data/volume-locations.json");

const group = "reamde-and-fall";
const common = { companion: group, title: "Reamde and Fall", author: "Neal Stephenson",
  category: "Science fiction", preview: [0, 0, 1400, 960] };
const titles = ["Reamde", "Fall; or, Dodge in Hell"];
const [farm, novel, mcfarlane, edition, reunion, schoensee, family] = plates.reamde.sources.map(s => s[1]);
const [terrace, , , chalk, , project, , martin] = plates["fall-or-dodge-in-hell"].sources.map(s => s[1]);
const flash = martin.replace("#page=204", "#page=209");
const sources = [novel, edition, mcfarlane, terrace, chalk, project, martin, flash];
const books = (limits, urls = [sources.slice(0, 3), sources.slice(3)], routes = [[], []]) =>
  titles.map((title, i) => ({ title, limits: limits[i], sources: urls[i], routes: routes[i] }));
const cut = (from, to, why) => ({ from, to, directed: true, break: why });

function publish(sheet) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, { ...common, ...sheet });
  if (sheet.anchors) {
    // The kit checks distances with points. Give the reader the anchor names.
    const { anchors, places } = sheet;
    const settlements = Object.fromEntries(Object.entries(places.settlements).map(([name, spot]) => {
      const key = Object.keys(anchors).find(k => anchors[k] === spot.at);
      assert.ok(key, name);
      return [name, { ...spot, at: key }];
    }));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), { ...places, settlements });
  }
  const { bytes, limit } = weigh(spec);
  assert.ok(bytes < limit, sheet.id);
  console.log(sheet.id, bytes, limit);
}

function recognitions() {
  const spec = [];
  const add = mark => spec.push(mark);
  const text = (x, y, text, size, style = "label", tint = "ink") =>
    add({ mark: "text", text, at: [x, y], size, style, tint });
  const rule = (points, tint = "ink", weight = 1, line = "solid") =>
    add({ mark: "rule", points, tint, weight, line });
  const claim = (id, name, refs, locator, note) =>
    ({ id, name, refs, locator, note, books: [titles[Number(refs[0] >= 3)]] });
  const card = (box, title, size, tint, shape, source, line = "solid") =>
    add({ mark: "card", box, title, size, tint, shape, line, ...source });
  const arrow = (from, to, tint, weight, source, line = "solid") =>
    add({ mark: "link", from, to, tint, weight, line, arrow: "end", ...source });
  // One person with two adoptive households above, one name with two
  // referents below. The mirror runs through the player, not the scan.
  text(871, 66, "Reamde   ·   What Richard learns", 18, "heading", "teal");
  text(871, 117, "He knows she was alive.", 48, "title");
  text(871, 162, "Where is Zula now?", 27, "caption", "red");
  text(159, 236, "Two adoptions", 16, "heading");
  card([39, 260, 240, 60], "Patricia and Bob", 24, "ink", "round",
    claim("first", "Zula’s first household", [0], "Thanksgiving · Richard remembers his sister",
      "Richard’s sister Patricia and her husband Bob adopt Zula. Bob leaves and Patricia dies."));
  card([39, 370, 240, 60], "John and Alice", 24, "ink", "round",
    claim("second", "Zula’s second household", [0], "Thanksgiving · Richard remembers his brother",
      "Richard’s older brother John and his wife Alice subsequently adopt the same child."));
  card([365, 301, 150, 88], "Zula", 45, "teal", "round",
    claim("zula", "Sue becomes Zula", [0], "Thanksgiving · Forthrast Farm",
      "Richard begins with Sue and corrects himself. Zula introduces Peter to her uncle in northwest Iowa."));
  for (const [id, names] of [["first", "Patricia and Bob"], ["second", "John and Alice"]]) {
    arrow(id, "zula", "teal", 2.7, claim("adopt-" + id, names + " adopt Zula", [0],
      "Thanksgiving · family recollection", names + " are Zula’s " + id + " adoptive parents."));
  }
  text(438, 263, "Thanksgiving", 19, "caption");
  text(438, 428, "First he says “Sue”", 21, "caption", "red");
  rule([[558, 220], [558, 464]], "ink", 1.4, "dashed");
  text(712, 240, "The search", 16, "heading");
  card([605, 305, 205, 80], "Seen alive", 31, "teal", "round",
    claim("sighting", "An earlier sighting", [1, 2], "Reamde · reconstructed sighting",
      "McFarlane describes Richard tracing Zula’s last known whereabouts in T’Rain. This reconstruction separates a sighting from its later report."));
  card([1117, 305, 223, 80], "Richard reads", 29, "red", "page",
    claim("note", "The note reaches Richard", [1], "Reamde · reconstructed message",
      "If the message is already days old, Richard knows Zula survived then. He still lacks a present location."));
  arrow("sighting", "note", "red", 7, claim("delay", "Days pass before the news arrives", [1],
    "Reamde · reconstructed search with Corvallis", "The gap measures how old the news may be. The delay and the means of delivery need checking in the novel."));
  text(965, 309, "Days later?", 40, "title", "red");
  text(965, 393, "A possible delay", 22, "caption");
  text(1228, 240, "A flight forgone", 16, "heading");
  card([970, 422, 389, 45], "Olivia suggests North America", 23, "red", "plain",
    claim("olivia", "A hypothesis changes the search", [1], "Reamde · proposed change of plan",
      "In this reading Olivia persuades Richard to abandon the China trip. Her theory about Jones cannot supply a fresh sighting of Zula."));
  rule([[35, 493], [1365, 493]], "ink", 1.7);
  text(700, 535, "Fall   ·   Whose name is it?", 18, "heading", "violet");
  // The rainbow of the sidewalk portrait faces a burst of light at p. 491.
  const ring = (cx, r, tint, width, line) => rule(
    K.arc(cx, 719, r, r, 0, 360, 80).map(p => p.map(K.round)), tint, width, line);
  ["violet", "blue", "teal", "gold", "red"].forEach((tint, i) => ring(235, 136 + 7 * i, tint, 4));
  ring(1165, 136, "red", 3);
  K.times(40, i => {
    const a = i * Math.PI / 20;
    const ray = r => [1165 + r * Math.cos(a), 719 + r * Math.sin(a)].map(K.round);
    rule([ray(142), ray(i % 2 ? 153 : 175)], "red", i % 2 ? 1.8 : 3.4);
  });
  text(235, 649, "T’Rain", 17, "heading", "violet");
  text(1165, 649, "Bitworld", 17, "heading", "red");
  card([120, 680, 230, 78], "Egdod", 54, "violet", "plain",
    claim("avatar", "Egdod in T’Rain", [4, 2], "Fall · ch. 5, chalk portrait. McFarlane, p. 4 · the search in T’Rain",
      "The rainbow surrounds a portrait outside the medical practice. Corvallis recognises Dodge’s avatar. McFarlane describes Dodge using the game to trace Zula."));
  card([1050, 680, 230, 78], "Egdod", 54, "red", "plain",
    claim("maker", "Egdod in Bitworld", [7], "Martín, ch. 13, p. 201 · Fall, p. 491",
      "El’s attack brings a flash of recognition. Egdod remembers being Dodge, the person who imagined a character with the name he now uses."));
  text(235, 795, "A character", 23, "caption", "violet");
  text(1165, 795, "He remembers", 23, "caption", "red");
  card([568, 670, 264, 98], "Dodge", 43, "ink", "round",
    claim("dodge", "Richard Forthrast", [3, 4], "Fall · chs. 1 and 5, the terrace and the chalk portrait",
      "Sophia’s great-uncle Richard once played Egdod. Read the letters of Dodge backwards to find the name of the character."));
  arrow([568, 719], [409, 719], "violet", 4,
    claim("played", "Dodge played Egdod", [4], "Fall · ch. 5, Corvallis on the sidewalk",
      "The chalk name points to the game persona. Someone leaves flowers wound with a controller cord."));
  arrow([978, 719], [832, 719], "red", 4,
    claim("memory", "Does remembering make him Dodge?", [7], "Martín, ch. 13, p. 201 · Fall, p. 491",
      "The dotted line marks a question about personal continuity. The distinction Egdod draws between himself and the avatar is clear."), "dotted");
  text(489, 691, "played", 22, "caption", "violet");
  text(903, 691, "recalls", 22, "caption", "red");
  card([494, 570, 412, 57], "Sophia runs the scan", 27, "teal", "plain",
    claim("scan", "Sophia’s senior project", [5, 6], "Martín, ch. 13, p. 196 · Sophia’s thesis",
      "Sophia’s project activates Dodge’s preserved scan. At first, very little comes back to the new mind."));
  card([500, 821, 400, 50], "Daisy names herself Sophia", 26, "teal", "plain",
    claim("daisy", "Sophia speaks as Daisy", [6], "Martín, ch. 13, p. 196 · Fall, p. 486",
      "After her own arrival in Bitworld, Daisy gives Sophia as her name. El has yet to drive Egdod out."));
  text(235, 921, "Corvallis reads the chalk", 21);
  text(700, 912, "p. 486   ·   Before the attack", 19, "caption");
  text(1165, 921, "p. 491   ·   El’s light", 21);
  return {
    id: group, name: "Late recognition", sources,
    note: "Two families adopt one Zula. How old is the news Richard gets? The diagram tests a delay of several days. Now read Dodge backwards. A rainbow frames the chalk character Corvallis knows. Rays mark the light in which the other Egdod remembers imagining that character. The dots leave open whether remembering a life makes it one’s own.",
    geography: { chart: "diagram", archetype: "board", cartouche: [220, 107], spec },
    books: books([
      "The Thanksgiving sample supplies the adoptions and the correction. McFarlane confirms the search in T’Rain. The note and change of plan are reconstructions to check in the Atlantic edition.",
      "The English preview supplies the rainbow portrait. The page numbers follow Sara Martín’s translated passages. A shared name alone cannot settle personal identity.",
    ]),
  };
}
publish(recognitions());

function chronicle() {
  const references = [...sources, farm, reunion, schoensee, family];
  const events = [], segments = [], eras = [], ticks = [];
  function section(book, id, label, tick, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: id !== "exile" });
    eras.push({ id, t0, t1, segment: id, label });
    ticks.push({ t: (t0 + t1) / 2, label: tick, segment: id, major: true });
    for (const [key, track, name, date, locator, note, refs, kind = "milestone"] of rows) {
      events.push({ id: key, track, name, date, note, locator, refs, kind, books: [titles[book]],
        ...(refs.every(ref => references[ref] === edition) && { certainty: "inferred" }),
        major: true, t: events.length + 0.5, readingOrder: events.length + 1, era: id, segment: id });
    }
  }
  section(0, "reunion", "Reamde · Iowa", "Thanksgiving", [
    ["fence", "memory", "The old fence", "Forthrast Farm", "Forthrast Farm · the pasture",
      "Richard remembers building the stock fence with John about forty years ago. It kept cattle away from the steep creek banks.", [8]],
    ["correction", "speech", "Sue, then Zula", "Face to face", "Thanksgiving · Zula’s introduction",
      "Richard corrects himself and hugs Zula. He thinks he may have last seen her when she was still in college.", [9], "discovery"],
    ["first", "family", "Patricia and Bob", "Remembered", "Thanksgiving · first adoption",
      "Richard’s sister Patricia and her husband Bob adopt Zula.", [0, 11]],
    ["second", "family", "John and Alice", "Remembered", "Thanksgiving · second adoption",
      "After Bob leaves and Patricia dies, John and Alice adopt Zula. Richard is still her uncle.", [0, 11]],
    ["peter", "speech", "Meet Peter", "Introductions", "Thanksgiving · Peter and Richard",
      "Zula introduces her boyfriend to her uncle after the embrace. Richard has more to learn than a name.", [0]],
  ]);
  section(0, "day", "Day 0", "Four months later", [
    ["drive", "family", "The drive", "Elphinstone", "Day 0 · Schloss Hundschüttler",
      "At the British Columbia resort Peter borrows Richard’s drive for the exchange with Wallace.", [0]],
    ["gold", "digital", "1,000 gold pieces", "T’Rain", "Day 0 · the payment instruction",
      "The demand names a sum in the game. The physical handover took place at the resort.", [0, 10]],
  ]);
  section(0, "search", "The search", "A note in transit", [
    ["missing", "family", "Xiamen", "China", "McFarlane, p. 1 · Schönsee on the hackers in Xiamen",
      "Peter and Zula are taken to China to trace the hackers. Schönsee places the hackers in Xiamen. Jones later takes Zula hostage.", [2, 10]],
    ["avatar", "digital", "Egdod searches", "T’Rain", "McFarlane, p. 4 · Martín, p. 194",
      "Richard uses T’Rain to trace Zula’s last known whereabouts. Martín identifies Egdod as his avatar. The timing relative to the sighting is open.", [2, 11]],
    ["seen", "family", "Zula seen alive", "Earlier", "Reamde · reconstructed message",
      "This reconstruction places a reported sighting before the message reaches Richard.", [1]],
    ["news", "speech", "Richard hears", "Days later", "Reamde · reconstructed search with Corvallis",
      "Even if the sighting was only days ago, Zula’s position when Richard hears of it remains unknown.", [1], "revelation"],
    ["flight", "speech", "China trip off", "Before boarding", "Reamde · reconstructed change of plan",
      "In this reading Olivia’s theory that Jones went to North America leads Richard to cancel the flight.", [1]],
  ]);
  section(1, "window", "Fall · Seattle", "The terrace and the street", [
    ["wave", "family", "A timed wave", "Departure", "Ch. 1 · the binoculars",
      "Zula and Csongor wave to their daughter on the terrace. Text messages let Sophia see them at just the right moment.", [3]],
    ["sunday", "family", "Back in port", "Sunday evening", "Ch. 1 · the return",
      "After two nights with Richard, Sophia watches her parents come back through the same binoculars.", [3]],
    ["myths", "memory", "Gods in a book", "After the visit", "Ch. 1 · the grocery sack and the index",
      "Richard reopens the picture books. In the Greek myths he finds another ferry and a spring that takes away memory.", [3]],
    ["will", "speech", "Dodge’s wishes", "After the procedure", "Alice and Corvallis · the family conference",
      "Alice puts her trust in Corvallis as executor of Richard’s will. His instructions about preservation will matter years later.", [4, 6]],
    ["chalk", "digital", "Egdod in chalk", "On the sidewalk", "Ch. 5 · the chalk portrait",
      "The picture is on Earth. The character Corvallis recognises belongs in T’Rain.", [4], "discovery"],
  ]);
  section(1, "exile", "Bitworld", "The two names", [
    ["run", "digital", "Sophia’s project", "Senior thesis", "Martín, ch. 13, p. 196 · Sophia’s thesis",
      "Sophia activates Dodge’s scan. The mind that wakes remembers little of its previous life.", [5, 6]],
    ["leaf", "memory", "A maple leaf", "Early memory", "Martín, ch. 13, p. 196 · the leaf and the apple",
      "Martín identifies the red maple leaf Dodge picked up for Sophia as the first thing remembered in his afterlife.", [6]],
    ["daisy", "speech", "Daisy is Sophia", "p. 486", "Martín, ch. 13, p. 196 · Fall, p. 486",
      "Daisy introduces herself as Sophia. The researcher now speaks from within Bitworld.", [6], "revelation"],
    ["el", "digital", "El drives him out", "pp. 489–491", "Martín, ch. 13, p. 201 · Fall, pp. 489–491",
      "El challenges Egdod’s authority. The light he turns on his rival has an unexpected effect during the attack.", [7]],
    ["light", "memory", "He was Dodge", "p. 491", "Martín, ch. 13, p. 201 · Fall, p. 491",
      "In the glare Egdod recognises himself as Dodge. He can now distinguish the character he once imagined from himself.", [7], "revelation"],
  ]);
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  function link(from, to, kind, label, note, certainty = "canonical") {
    const a = byId[from], b = byId[to];
    return { from, to, kind, label, shortLabel: label, note, locator: a.locator + " · " + b.locator,
      refs: [...new Set([...a.refs, ...b.refs])], books: a.books, certainty };
  }
  const links = [
    link("drive", "gold", "causal", "The demand", "The transaction leaves a demand for payment in game currency."),
    link("seen", "news", "time-jump", "Days later", "The interval is a reconstruction. Its length remains open.", "inferred"),
    link("wave", "sunday", "time-jump", "Two nights", "The two views enclose Sophia’s stay with her great-uncle."),
    link("chalk", "light", "foreshadow", "Whose Egdod?", "The chalk name points to a character. The later speaker can remember having invented him.", "inferred"),
    link("el", "light", "causal", "In the glare", "Martín places the recognition in the light El sends against his rival."),
  ];
  const basis = "Follow selected scenes from the reunion and Day 0 into the search, then from Sophia’s visit to the attack in Bitworld. Martín places Daisy’s introduction on page 486 and Egdod’s recognition on page 491.";
  const uncertainty = "Steps show reading order. The reconstructed report has no exact date relative to the game search. The light and the recognition share a scene. Earth and Bitworld have no common clock here.";
  const tracks = [
    { id: "family", label: "Family", sublabel: "Zula and Sophia", tint: "#176357" },
    { id: "speech", label: "News", sublabel: "Words and names", tint: "#8d4722" },
    { id: "digital", label: "Digital", sublabel: "Game or scan", tint: "#584c89" },
    { id: "memory", label: "Recall", sublabel: "What comes back", tint: "#9a343d" },
  ];
  const urls = [[novel, edition, mcfarlane, farm, reunion, schoensee, family], sources.slice(3)];
  const routes = titles.map((title, i) => [{
    name: i ? "What Egdod recovers" : "What Richard learns",
    note: i ? "Corvallis sees the portrait. Egdod remembers being the player. Daisy’s introduction comes before the flash."
      : "The reconstructed sequence leaves a gap between the sighting and the news. Olivia’s theory would change Richard’s plans.",
    stops: events.filter(e => e.books[0] === title).map(e => e.name), major: true, refs: urls[i].map((_, j) => j),
  }]);
  return {
    id: group + "-timeline", name: "When the news arrives", note: basis + " " + uncertainty, sources: references,
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Selected scenes in reading order",
      chronology: { basis, uncertainty, refs: [0, 1, 2, 3, 6, 7] }, cartouche: [267, 44],
      scale: { segments, unit: "scene", xLeft: 154, xRight: 1360, breakGap: 20 },
      events, links, tracks, eras, axis: { ticks },
      annotations: [
        { at: [164, 185], width: 185, title: "One niece", text: "After he gets her name right, Richard thinks back over Zula’s two adoptions." },
        { at: [437, 782], width: 245, title: "A gap in the news", text: "The sighting would tell Richard that Zula was alive. Olivia offers a guess about the present." },
        { at: [824, 780], width: 213, title: "Another ferry", text: "Sophia sees her parents return. The souls Richard reads about lose their memories after the crossing." },
        { at: [1118, 183], width: 208, title: "The player returns?", text: "The old name belongs to a character. In El’s light Egdod remembers being the player." },
      ] },
    passages: [
      cut(byId.peter.name, byId.drive.name, "Day 0 opens in British Columbia four months after Thanksgiving."),
      cut(byId.gold.name, byId.missing.name, "The payment demand belongs in T’Rain. The search resumes in China after the Seattle kidnapping."),
      cut(byId.chalk.name, byId.run.name, "The sidewalk scene gives way to Sophia’s later project."),
    ],
    books: books(["McFarlane traces the captivity and the search in T’Rain. The earlier sighting, delay and cancelled flight remain provisional.",
      "The English preview fixes the early scenes. Page numbers for the confrontation follow Martín’s study."], urls, routes),
  };
}
publish(chronicle());

function itinerary() {
  const name = "Two nights with Richard";
  const panels = [
    { id: "captivity", label: "Reamde · Zula", unit: "step" },
    { id: "news", label: "The note", unit: "step" },
    { id: "weekend", label: "Fall · The visit", unit: "hour" },
  ];
  const travelers = [
    { id: "zula", name: "Zula", note: "The Thanksgiving reunion, the resort, then captivity." },
    { id: "message", name: "News of Zula", note: "In the reconstructed sequence an old report and a new theory reach Richard." },
    { id: "parents", name: "Zula and Csongor", note: "Sophia sees her parents twice from the terrace." },
    { id: "sophia", name: "Sophia", note: "The two nights are the child’s visit with her great-uncle." },
  ];
  const stations = [
    ["iowa", "Forthrast Farm", "Thanksgiving"],
    ["resort", "Elphinstone", "Four months later"],
    ["loft", "Seattle", "Peter’s loft"],
    ["city", "Xiamen", "China"],
    ["valley", "British Columbia", "The landing"],
    ["unplaced", "Place unknown", "A past sighting"],
    ["search", "With Richard", "The search"],
    ["boat", "Ferry", "Puget Sound"],
    ["home", "Seattle visit", "Great-uncle and child"],
  ].map(([id, name, sublabel], i) => ({ id, name, sublabel, row: i + 1 }));
  const samples = [], references = [novel, edition, terrace, chalk, mcfarlane, schoensee];
  function stop(panel, travelerId, stationId, id, label, kind, position, refs, locator, note, end) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const { name: place, row } = stations.find(s => s.id === stationId);
    const source = references[refs[0]];
    samples.push({ id, place, stationId, row, travelerId, label, order: samples.length + 1,
      kind, position, end, clock, unit, panelId, books: [titles[Number(panel === 2)]], refs, locator, note,
      evidence: source === edition ? "inferred" : source === mcfarlane ? "secondary" : "primary" });
  }
  stop(0, "zula", "iowa", "hug", "The embrace", "stop", 1, [0], "Thanksgiving · Forthrast Farm",
    "Zula hugs her uncle and introduces Peter in northwest Iowa.");
  stop(0, "zula", "resort", "loan", "Day 0", "stop", 2, [0], "Day 0 · Schloss Hundschüttler",
    "Four months pass before the resort scene. Peter borrows a drive for the exchange with Wallace.");
  stop(0, "zula", "loft", "loft-night", "Taken captive", "stop", 3, [1], "Reamde · reconstructed departure from Seattle",
    "The Atlantic catalogue confirms Zula’s abduction by plane. The loft as the point of capture remains provisional.");
  stop(0, "zula", "city", "raid", "The raid", "arrival", 4, [4, 5], "McFarlane, p. 1 · Schönsee on Xiamen",
    "The captives are taken to China. Schönsee puts the hackers in Xiamen. The raid links the two groups in this reconstruction.");
  stop(0, "zula", "valley", "landing", "Back in Canada", "arrival", 5, [4], "McFarlane, p. 1 · the flight to Canada",
    "Jones flies Zula to Canada. The landing in British Columbia is provisional. Richard has no such fix from the note.");
  stop(1, "message", "unplaced", "earlier", "Alive then", "sighting", 1, [1], "Reamde · reconstructed contents of the note",
    "The note may look back several days. Its date relative to the landing remains open.");
  stop(1, "message", "search", "heard", "Days later", "report", 2, [1], "Reamde · reconstructed message",
    "Richard gets the earlier news of survival. No location follows for the present.");
  stop(1, "message", "search", "cancel", "China trip off", "report", 3, [1], "Reamde · reconstructed change of plan",
    "In this reading Olivia persuades Richard that Jones may have gone to North America. His China trip remains a plan.");
  stop(2, "parents", "boat", "outward", "They wave", "sighting", 0, [2, 3], "Ch. 1 · departure from the terminal",
    "Messages let Sophia see her parents wave from the stern.");
  stop(2, "sophia", "home", "stay", "Two nights", "dwell", 0, [2, 3], "Ch. 1 · the weekend with Richard",
    "The excerpt gives Sophia forty-eight hours with Richard. They also go to a bookstore. The stay covers their time together, beyond the terrace.", 48);
  stop(2, "parents", "boat", "inward", "Back in sight", "sighting", 48, [2], "Ch. 1 · Sunday evening",
    "Sophia watches the ferry come in. Her mother wants her to see the return as well as the departure.");
  for (const station of stations) {
    const here = samples.filter(s => s.stationId === station.id);
    station.note = here.map(s => s.locator + " · " + s.note).join(" ");
    station.refs = [...new Set(here.flatMap(s => s.refs))];
  }
  function leg(from, to, label, note, uncertain = false) {
    const [a, b] = [from, to].map(id => samples.find(s => s.id === id));
    return { from, to, label, note, uncertain, books: a.books,
      refs: [...new Set([...a.refs, ...b.refs])], locator: a.locator + " · " + b.locator };
  }
  const legs = [
    leg("hug", "loan", "Four months later", "Day 0 resumes at the resort after a four-month break. No journey is described here.", true),
    leg("loan", "loft-night", "From deal to danger", "The reconstruction puts the couple in Seattle after the resort scene.", true),
    leg("loft-night", "raid", "Forced departure", "The captives are flown to China. The endpoints are approximate."),
    leg("raid", "landing", "Jones takes Zula", "McFarlane traces Zula’s return to Canada with Jones."),
    leg("earlier", "heard", "Old news arrives", "The sighting would precede the news by an uncertain interval.", true),
    leg("heard", "cancel", "A change of plan", "The China flight remains a plan. These steps follow what Richard hears.", true),
    leg("outward", "inward", "Seen from the terrace", "Ch. 1 frames the visit with two views. The line joins sightings, leaving the route to Port Townsend open."),
  ];
  return {
    id: group + "-itinerary", name, sources: references,
    note: "Follow Zula into captivity, then start again with the note. The reconstruction allows days for the news to arrive. In Fall, a message makes a wave visible just in time. The ferry sightings bracket Sophia’s forty-eight hours with Richard. Only her visit has a measured bar.",
    geography: { chart: "diagram", archetype: "itinerary", kicker: common.title, subtitle: "Late news, a wave on cue",
      edition: "Reamde · McFarlane and Schönsee · Fall, ch. 1",
      spec: { title: name, work: common.title, ordinate: "stop-sequence",
        colophon: "Read the two Reamde sequences separately. The hour count begins with Sophia’s visit.",
        notes: ["The report gives no date for the landing.", "Sophia stays with Richard while her parents travel."],
        stations, panels, samples, travelers, legs } },
    books: books([
      "The reunion and resort scenes lie four months apart. The loft, landing site and delayed report are reconstructions. Each track starts its own count.",
      "The opening counts Sophia’s stay. Its endpoints stand for departure and return without exact sailing times. Port Townsend is the holiday destination.",
    ], [[novel, edition, mcfarlane, schoensee], [terrace, chalk]]),
  };
}
publish(itinerary());

// Natural Earth land polygons, 1:10m. Re-cut the two tiny windows with
// node tools/generators/reamde-and-fall.js data/reamde-and-fall-land FILE
// FILE = https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_land.geojson
const coastFile = path.join(__dirname, "../../data/reamde-and-fall-land/shorelines.json");
const bounds = [[117.86, 24.18, 118.58, 24.78], [-123.2, 47.435, -121.9, 48.28]];
function windows(file) {
  const land = JSON.parse(fs.readFileSync(file)).features.flatMap(({ geometry: g }) =>
    (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(poly => poly[0]));
  return bounds.map(box => land.flatMap(ring => {
    const pts = M.clip(ring, box);
    if (pts.length < 3) return [];
    const half = Math.floor(pts.length / 2);
    const thin = p => M.simplify(p, 0.0015).slice(0, -1);
    const result = [...thin(pts.slice(0, half + 1)), ...thin([...pts.slice(half), pts[0]])];
    return result.length < 3 ? [] : [result.map(p => p.map(n => Number(n.toFixed(5))))];
  }));
}
if (process.argv[3] && path.basename(process.argv[2]) === group + "-land") writeJSON(coastFile, windows(process.argv[3]));

// Natural Earth v5.1.2, ne_10m_{lakes,rivers}_north_america.geojson.
// The global layers omit these local waters. Cut to bounds[1], simplify
// at 0.002° and put the Skykomish, Snoqualmie and Snohomish downstream.
const lakeWashington = [
  [-122.34145, 47.64576], [-122.32979, 47.6489], [-122.32291, 47.65474], [-122.27348, 47.65286],
  [-122.24628, 47.67759], [-122.24882, 47.68492], [-122.26912, 47.69019], [-122.27397, 47.69519],
  [-122.28178, 47.72271], [-122.285, 47.74246], [-122.26757, 47.75672], [-122.2595, 47.75706],
  [-122.2639, 47.73262], [-122.26051, 47.71929], [-122.25076, 47.70674], [-122.2361, 47.69913],
  [-122.21696, 47.69981], [-122.20834, 47.66541], [-122.22194, 47.64661], [-122.2375, 47.63814],
  [-122.24086, 47.62591], [-122.22746, 47.61434], [-122.21489, 47.60872], [-122.20841, 47.59156],
  [-122.20249, 47.58313], [-122.194, 47.57932], [-122.19102, 47.56831], [-122.19995, 47.53785],
  [-122.20739, 47.52694], [-122.20944, 47.50386], [-122.24114, 47.51067], [-122.2554, 47.51714],
  [-122.26339, 47.52784], [-122.25939, 47.541], [-122.25089, 47.54918], [-122.24841, 47.55636],
  [-122.26974, 47.56458], [-122.28384, 47.57728], [-122.2866, 47.59219], [-122.2761, 47.63809],
  [-122.28431, 47.64327], [-122.30725, 47.64759], [-122.32627, 47.64297], [-122.32771, 47.63443],
  [-122.33195, 47.63023], [-122.33807, 47.63269], [-122.34404, 47.64205],
];
const snohomishBasin = [
  [
    [-121.9, 47.847], [-121.95232, 47.84791], [-121.97672, 47.84337], [-122.00973, 47.8252],
    [-122.03312, 47.82446], [-122.03296, 47.82076],
  ],
  [
    [-121.92763, 47.66967], [-121.94263, 47.6782],
    [-121.98408, 47.69147], [-121.99529, 47.70474], [-121.99694, 47.72197], [-121.98903, 47.74324],
    [-121.97228, 47.76067], [-121.96724, 47.77619], [-122.0094, 47.80858], [-122.03296, 47.82076],
  ],
  [
    [-122.03296, 47.82076], [-122.07465, 47.8472], [-122.08514, 47.86322], [-122.09414, 47.89783],
    [-122.11299, 47.91383], [-122.17291, 47.93369], [-122.18396, 47.94604], [-122.19999, 47.99365],
    [-122.20913, 47.9997],
  ],
];

// High ground from Mapzen Terrarium z9 elevation tiles
// (USGS via AWS Terrain Tiles, x423–424/y219–220 and x80–82/y177–178).
// The lines join selected local highs to suggest relief.
const uplands = [
  {
    ridges: [
      [[117.949, 24.656], [117.957, 24.671], [117.968, 24.678], [117.987, 24.676]],
    ],
    hills: [
      [[118.041, 24.685], [118.073, 24.671], [118.097, 24.639], [118.1, 24.625]],
      [[118.339, 24.664], [118.345, 24.659], [118.372, 24.654]],
      [[117.946, 24.512], [117.954, 24.504], [118.001, 24.507], [118.009, 24.512]],
      [[118.11, 24.454], [118.135, 24.459], [118.149, 24.467]],
      [[118.395, 24.452], [118.418, 24.464]],
      [[117.962, 24.387], [117.985, 24.364], [118.001, 24.377], [118.037, 24.384]],
      [[118.02, 24.284], [118.039, 24.307], [118.061, 24.332], [118.097, 24.314]],
    ],
  },
  {
    ridges: [
      [[-123.092, 47.949], [-123.072, 47.931], [-123.01, 47.923], [-122.97, 47.901], [-122.965, 47.85]],
      [[-123.105, 47.832], [-123.058, 47.84], [-123.023, 47.811], [-122.987, 47.776], [-122.929, 47.752]],
      [[-123.108, 47.678], [-123.075, 47.663], [-123.085, 47.628]],
    ],
    hills: [
      [[-123.078, 48.01], [-123.064, 47.978], [-123.009, 47.971]],
      [[-122.951, 48.015], [-122.973, 47.996], [-122.921, 47.951]],
      [[-122.855, 47.97], [-122.803, 47.912], [-122.781, 47.85], [-122.77, 47.783]],
      [[-122.852, 47.569], [-122.808, 47.563], [-122.748, 47.545]],
      [[-122.262, 48.145], [-122.24, 48.127], [-122.229, 48.109]],
      [[-122.097, 48.149], [-122.07, 48.116], [-122.05, 48.061]],
      [[-122.267, 47.924], [-122.265, 47.892], [-122.229, 47.864]],
      [[-122.13, 47.554], [-122.108, 47.545], [-122.086, 47.528]],
    ],
  },
];

function coastMap() {
  const { group: draw, line, shape, box, times } = K;
  const shores = JSON.parse(fs.readFileSync(coastFile));
  const anchors = {}, titles = {}, settlements = {};
  const land = { coast: [], lakes: [], rivers: [], ridges: [], hills: [] };
  const title = (label, x, y, size, kind = "chamber", angle = 0) => { titles[label] = [x, y, angle, size, kind]; };
  const kinmen = [118.376111, 24.445833, "GeoNames · Kinmen Island · CC BY 4.0",
    "https://www.geonames.org/advanced-search.html?q=Fukien"];
  const positions = { ...locations.reamde, Kinmen: kinmen, Seattle: locations.spew.Seattle,
    "Port Townsend": locations["fall-or-dodge-in-hell"]["Port Townsend"] };
  const bars = [];
  function panel(i, controls, km) {
    const x = 26 + i * 700, y = 204, w = 648, h = 543;
    const view = M.panel(x, y, x + w, y + h);
    const p = M.flat(view, i ? [-123.11, 47.52, -121.99, 48.195] : [117.93, 24.26, 118.51, 24.70]);
    land.coast.push(...M.shores(p, shores[i], { smallest: 4 }));
    for (const key of ["ridges", "hills"])
      land[key].push(...uplands[i][key].map(line => line.map(([lon, lat]) => p.at(lon, lat))));
    if (i === 1) {
      land.lakes = M.shores(p, [lakeWashington]);
      land.rivers = M.streams(p, snohomishBasin);
    }
    const points = controls.map(([id, name, offset, kind]) => {
      const [lon, lat] = positions[name];
      const at = anchors[id] = p.at(lon, lat);
      settlements[name] = { at, offset, kind, major: true };
      return { id, lon, lat, at };
    });
    const lat = (bounds[i][1] + bounds[i][3]) / 2;
    const fit = fitProjection({ kind: "equirectangular", controls: points,
      barAtLatitude: lat, scale: { distance: km, units: "km" } });
    assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
    const width = fit.scale.width;
    const bx = i ? 1210 : 490, by = 149, nx = i ? 1340 : 635;
    bars.push(line([...box(x, y, w, h), [x, y]], 1.7),
      line([[bx - width / 2, by], [bx + width / 2, by]], 3),
      times(5, j => {
        const dx = bx + width * (j / 4 - 0.5);
        return line([[dx, by - 7], [dx, by + 6]], 1.4);
      }),
      shape([[nx, 84], [nx - 12, 151], [nx, 132], [nx + 12, 151]], "metal", "#514333"),
      line([[nx, 85], [nx, 158]], 1.2));
    title(km + " km", bx, by - 22, 20);
    title(i ? "North" : "N", nx, 69, i ? 15 : 19, "polity");
  }
  panel(0, [["xiamen", "Xiamen", [29, -25], "city"], ["isle", "Gulangyu", [-18, 29], "landmark"],
    ["kinmen", "Kinmen", [-15, -9], "landmark"]], 10);
  panel(1, [["seattle", "Seattle", [-16, -8], "city"], ["town", "Port Townsend", [22, 17], "port"]], 20);
  title("Reamde", 494, 65, 25, "polity");
  title("Fall", 923, 65, 25, "polity");
  title("Sophia watches Zula", 923, 123, 27);
  title("Two views from Seattle", 923, 161, 18, "region");
  title("China", 123, 294, 22, "polity");
  title("Sokolov follows Olivia", 383, 633, 25);
  title("A possible route to Kinmen", 383, 673, 19, "region");
  title("Puget Sound", 1122, 504, 22, "sea", -73);
  title("A weekend away", 853, 239, 18, "region");
  title("The return", 1236, 532, 18, "region");
  title("Snohomish", 1296, 396, 17, "river", 38);
  title("Lake Washington", 1286, 611, 16, "sea");
  title("Above   ·   Jones", 138, 819, 19);
  title("Below   ·   Marlon", 138, 884, 19);
  title("Zula sends the raid upstairs", 463, 817, 26);
  title("The captors change in Xiamen", 463, 864, 18, "region");
  title("How old is Richard’s news?", 463, 904, 19, "warning");
  title("At the stern", 1206, 816, 23);
  title("Zula and Csongor wave", 1206, 858, 20);
  title("A message sets the moment", 1206, 900, 16, "region");
  // Two emblems below the maps. These are never geographic controls.
  const flats = draw(
    shape(box(39, 781, 190, 129), "masonry", "#c09d78"),
    [787, 852].map((y, i) => shape(box(46, y, 176, 51), "interior", i ? "#a9c4af" : "#dcaf98")),
    line([[235, 877], [264, 877], [264, 809], [242, 809]], 2.8),
    line([[253, 801], [242, 809], [253, 817]], 3));
  const ferry = draw(
    shape([[730, 880], [1057, 880], [1020, 911], [758, 911]], "metal", "#3e6967"),
    shape(box(746, 844, 289, 36), "interior", "#e5debd"),
    times(12, i => shape(box(757 + 22 * i, 855, 14, 13), "glass", "#49686d")),
    shape(box(857, 798, 150, 46), "interior", "#d6ddce"),
    times(5, i => shape(box(864 + 28 * i, 810, 21, 18), "glass", "#4c7179")),
    shape(box(851, 792, 162, 7), "metal", "#3e6967"),
    person(772, 844, { scale: 3.2, pose: "cheer", tint: "#be4e44", skin: "#7b4937" }),
    person(805, 844, { scale: 3.2, pose: "cheer", tint: "#314c64" }),
    times(7, i => line([[742 + i * 19, 825], [742 + i * 19, 844]], 1.2)),
    line([[742, 825], [857, 825]], 2),
    line([[733, 914], [1045, 914]], 1.8, "canal"));
  const urls = [[edition, mcfarlane, schoensee], [terrace, chalk]];
  const visit = (id, place, label, locator, note, refs, item) => ({
    id, place, label, locator, note, refs,
    links: [{ label: "In the itinerary", hash: "#" + group + "-itinerary?item=" + item }],
  });
  const journey = (name, note, visits) => ({ name, note, major: true, visits, stops: visits.map(v => v.place),
    refs: [...new Set(visits.flatMap(v => v.refs))] });
  const captives = journey("Zula and Peter", "The reconstruction connects Seattle and Xiamen. The two coastlines are oceans apart.", [
    visit("captives/loft", "Seattle", "Peter’s loft", "Reamde · reconstructed departure",
      "McFarlane confirms that the captives go to China. The location of the loft in Seattle remains provisional.", [0, 1], "loft-night"),
    visit("captives/raid", "Xiamen", "One floor too high", "Reamde · reconstructed raid, Schönsee on Xiamen",
      "Schönsee locates the extortionists in Xiamen. The inset tests how Zula might send the raiders one floor above Marlon’s apartment to Jones.", [0, 2], "raid"),
  ]);
  const pursuit = journey("Sokolov", "The proposed island route follows Sokolov and Olivia after the raid. It leaves Zula’s onward journey open.", [
    visit("pursuit/city", "Xiamen", "After the raid", "Reamde · reconstructed aftermath",
      "Sokolov escapes from the fighting. The island pursuit belongs to him.", [0], "raid"),
    visit("pursuit/isle", "Gulangyu", "He finds Olivia", "Reamde · proposed pursuit on Gulangyu",
      "Sokolov follows Olivia here. The small island is marked at UNESCO’s reference point because the generalised coast omits it.", [0], "raid"),
    visit("pursuit/kinmen", "Kinmen", "Together", "Reamde · proposed escape to Kinmen",
      "The reconstruction ends at Kinmen. Olivia’s later theory about North America would alter Richard’s plans.", [0], "cancel"),
  ]);
  const parents = journey("Zula and Csongor", "Sophia watches her parents depart and return. Their holiday destination leaves their route across the Sound open.", [
    visit("holiday/away", "Seattle", "A wave from the stern", "Ch. 1 · the Seattle terrace",
      "Richard helps Sophia aim the binoculars at the ferry. Zula and Csongor wave from the upper deck.", [0, 1], "outward"),
    visit("holiday/break", "Port Townsend", "The holiday", "Ch. 1 · the two nights away",
      "The parents choose Port Townsend for their break. The excerpt gives no ferry connection all the way from Seattle.", [0], "stay"),
    visit("holiday/back", "Seattle", "Back in view", "Ch. 1 · Sunday evening",
      "The ferry returns and Sophia sees her parents again. The binoculars are still on Richard’s terrace.", [0, 1], "inward"),
  ]);
  return {
    id: group + "-land", name: "Across the water", anchors,
    sources: [edition, mcfarlane, schoensee, terrace, chalk, "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
      positions.Xiamen[3], positions.Gulangyu[3], kinmen[3], positions["Port Townsend"][3],
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
      "https://registry.opendata.aws/terrain-tiles/"],
    note: "The reconstructed route takes Zula from Seattle to Xiamen, then follows Sokolov to two islands. In Fall the Seattle terrace frames a departure and a return. Port Townsend names the holiday destination. No flight path or ferry course is known. The panels use separate north-up scales. Natural Earth supplies the coasts, cities and Washington waters. Mapzen Terrain Tiles guide the illustrative relief, with elevation data courtesy of the U.S. Geological Survey. UNESCO marks Gulangyu and GeoNames supplies Kinmen and Port Townsend under CC BY 4.0. Pins mark places broadly. The floors and ferry below are schematic.",
    geography: { chart: "land", survey: true, climate: "none", panels: { x: [700] }, cartouche: [196, 53],
      symbolScale: 0.9, scale: { label: "Two local scales" } },
    land, scene: draw(bars, flats, ferry), places: { settlements, titles,
      regions: { "Xiamen and Kinmen": [0, 0, 700, 960], "Puget Sound": [700, 0, 700, 960] } },
    books: books(["McFarlane confirms the flight to China and Schönsee places the hackers in Xiamen. The floors and island route remain provisional.",
      "Seattle and Port Townsend are broad references. The terrace and the sailing route have no precise positions here."],
    urls, [[captives, pursuit], [parents]]),
    passages: [
      cut("Seattle", "Xiamen", "The flight connects two widely separated maps. The exact path is unknown."),
      cut("Xiamen", "Gulangyu", "The proposed pursuit resumes on Gulangyu without a detailed crossing."),
      cut("Gulangyu", "Kinmen", "The proposed escape has no fixed course between the islands."),
      cut("Seattle", "Port Townsend", "Chapter 1 · the ferry passes out of sight. Port Townsend names the getaway."),
      cut("Port Townsend", "Seattle", "Chapter 1 · the view resumes on Sunday evening as the ferry comes into port."),
    ],
  };
}
publish(coastMap());
