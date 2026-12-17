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
const [farm, novel, game, search] = plates.reamde.sources.map(s => s[1]);
const [terrace, , , chalk, , project, , martin] = plates["fall-or-dodge-in-hell"].sources.map(s => s[1]);
const flash = martin.replace("#page=204", "#page=209");
const reunion = "https://www.everand.com/book/163633429/Reamde-A-Novel";
const sources = [novel, search, game, terrace, chalk, project, martin, flash];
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
    claim("sighting", "An earlier sighting", [1], "Plot summary · Richard and Corvallis",
      "The guide reports a sighting through a smuggled note. It gives Richard evidence of survival at that earlier moment."));
  card([1117, 305, 223, 80], "Richard reads", 29, "red", "page",
    claim("note", "The note reaches Richard", [1], "Plot summary · the smuggled note",
      "The information is already days old. Richard can learn from it that Zula survived without knowing where to find her."));
  arrow("sighting", "note", "red", 7, claim("delay", "Days pass before the news arrives", [1],
    "Plot summary · the search with Corvallis", "The interval belongs to the news. The guide supplies no exact count of days."));
  text(965, 309, "Days later", 44, "title", "red");
  text(965, 393, "A smuggled note", 22, "caption");
  text(1228, 240, "A flight forgone", 16, "heading");
  card([970, 422, 389, 45], "Olivia suggests North America", 23, "red", "plain",
    claim("olivia", "A hypothesis changes the search", [1], "Plot summary · before departure",
      "Olivia persuades Richard to abandon the China trip. Her theory about Jones cannot supply a fresh sighting of Zula."));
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
    claim("avatar", "Egdod in T’Rain", [4, 2], "Fall · ch. 5, chalk portrait. Reamde · plot summary, the search in T’Rain",
      "The rainbow surrounds a portrait outside the medical practice. Corvallis recognises Dodge’s avatar, the character the plot summary of Reamde puts on Zula’s trail."));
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
    note: "Two families adopt one Zula. Days separate a sighting from the news Richard gets. Now read Dodge backwards. A rainbow frames the chalk character Corvallis knows. Rays mark the light in which the other Egdod remembers imagining that character. The dots leave open whether remembering a life makes it one’s own.",
    geography: { chart: "diagram", archetype: "board", cartouche: [220, 107], spec },
    books: books([
      "The Thanksgiving sample supplies the adoptions and the correction. The search and the delayed note follow plot summaries.",
      "The English preview supplies the rainbow portrait. The page numbers follow Sara Martín’s translated passages. A shared name alone cannot settle personal identity.",
    ]),
  };
}
publish(recognitions());

function chronicle() {
  const events = [], segments = [], eras = [], ticks = [];
  function section(book, id, label, tick, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: id !== "exile" });
    eras.push({ id, t0, t1, segment: id, label });
    ticks.push({ t: (t0 + t1) / 2, label: tick, segment: id, major: true });
    for (const [key, track, name, date, locator, note, refs, kind = "milestone"] of rows) {
      events.push({ id: key, track, name, date, note, locator, refs, kind, books: [titles[book]],
        major: true, t: events.length + 0.5, readingOrder: events.length + 1, era: id, segment: id });
    }
  }
  section(0, "reunion", "Reamde · Iowa", "Thanksgiving", [
    ["fence", "memory", "The old fence", "Forthrast Farm", "Forthrast Farm · the pasture",
      "Richard remembers building the stock fence with John about forty years ago. It kept cattle away from the steep creek banks.", [8]],
    ["correction", "speech", "Sue, then Zula", "Face to face", "Thanksgiving · Zula’s introduction",
      "Richard corrects himself and hugs Zula. He thinks he may have last seen her when she was still in college.", [9], "discovery"],
    ["first", "family", "Patricia and Bob", "Remembered", "Thanksgiving · first adoption",
      "Richard’s sister Patricia and her husband Bob adopt Zula.", [0]],
    ["second", "family", "John and Alice", "Remembered", "Thanksgiving · second adoption",
      "After Bob leaves and Patricia dies, John and Alice adopt Zula. Richard is still her uncle.", [0]],
    ["peter", "speech", "Meet Peter", "Introductions", "Thanksgiving · Peter and Richard",
      "Zula introduces her boyfriend to her uncle after the embrace. Richard has more to learn than a name.", [0]],
  ]);
  section(0, "day", "Day 0", "Four months later", [
    ["drive", "family", "The drive", "Elphinstone", "Day 0 · Schloss Hundschüttler",
      "At the British Columbia resort Peter borrows Richard’s drive for the exchange with Wallace.", [0]],
    ["gold", "digital", "1,000 gold pieces", "T’Rain", "Day 0 · the payment instruction",
      "The demand names a sum in the game. The physical handover took place at the resort.", [0]],
  ]);
  section(0, "search", "The search", "A note in transit", [
    ["missing", "family", "Xiamen", "China", "Plot summary · the apartment building",
      "Peter and Zula reach Xiamen under duress. During the fighting Jones takes Zula hostage.", [1, 2]],
    ["avatar", "digital", "Egdod searches", "T’Rain", "Plot summary · Dodge and T’Rain",
      "The plot account has Richard use his avatar Egdod to look for clues. The summary leaves the timing relative to the sighting open.", [2]],
    ["seen", "family", "Zula seen alive", "Earlier", "Plot summary · the smuggled note",
      "The guide reports a sighting in retrospect. This mark belongs to its contents, before the news arrives.", [1]],
    ["news", "speech", "Richard hears", "Days later", "Plot summary · the search with Corvallis",
      "Richard learns that Zula was alive days earlier. Her position when the message reaches him remains unknown.", [1], "revelation"],
    ["flight", "speech", "China trip off", "Before boarding", "Plot summary · Olivia’s intervention",
      "Olivia argues that Jones went to North America. Richard gives up his proposed flight to China.", [1]],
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
    link("seen", "news", "time-jump", "Days later", "The guide gives the order but leaves the number of days open."),
    link("wave", "sunday", "time-jump", "Two nights", "The two views enclose Sophia’s stay with her great-uncle."),
    link("chalk", "light", "foreshadow", "Whose Egdod?", "The chalk name points to a character. The later speaker can remember having invented him.", "inferred"),
    link("el", "light", "causal", "In the glare", "Martín places the recognition in the light El sends against his rival."),
  ];
  const basis = "Follow selected scenes from the reunion and Day 0 into the search, then from Sophia’s visit to the attack in Bitworld. Martín places Daisy’s introduction on page 486 and Egdod’s recognition on page 491.";
  const uncertainty = "Steps show reading order. The earlier sighting belongs to the report and has no exact date relative to the game search. The light and the recognition share a scene. Earth and Bitworld have no common clock here.";
  const tracks = [
    { id: "family", label: "Family", sublabel: "Zula and Sophia", tint: "#176357" },
    { id: "speech", label: "News", sublabel: "Words and names", tint: "#8d4722" },
    { id: "digital", label: "Digital", sublabel: "Game or scan", tint: "#584c89" },
    { id: "memory", label: "Recall", sublabel: "What comes back", tint: "#9a343d" },
  ];
  const urls = [[novel, search, game, farm, reunion], sources.slice(3)];
  const routes = titles.map((title, i) => [{
    name: i ? "What Egdod recovers" : "What Richard learns",
    note: i ? "Corvallis sees the portrait. Egdod remembers being the player. Daisy’s introduction comes before the flash."
      : "The news reaches Richard days after the sighting. Olivia persuades him to cancel the flight.",
    stops: events.filter(e => e.books[0] === title).map(e => e.name), major: true, refs: urls[i].map((_, j) => j),
  }]);
  return {
    id: group + "-timeline", name: "When the news arrives", note: basis + " " + uncertainty, sources: [...sources, farm, reunion],
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Selected scenes in reading order",
      chronology: { basis, uncertainty, refs: [0, 1, 3, 6, 7] }, cartouche: [267, 44],
      scale: { segments, unit: "scene", xLeft: 154, xRight: 1360, breakGap: 20 },
      events, links, tracks, eras, axis: { ticks },
      annotations: [
        { at: [164, 185], width: 185, title: "One niece", text: "After he gets her name right, Richard thinks back over Zula’s two adoptions." },
        { at: [437, 782], width: 245, title: "A gap in the news", text: "The smuggled note puts Zula alive in the past. Olivia offers Richard a guess about the present." },
        { at: [824, 780], width: 213, title: "Another ferry", text: "Sophia sees her parents return. The souls Richard reads about lose their memories after the crossing." },
        { at: [1118, 183], width: 208, title: "The player returns?", text: "The old name belongs to a character. In El’s light Egdod remembers being the player." },
      ] },
    passages: [
      cut(byId.peter.name, byId.drive.name, "Day 0 opens in British Columbia four months after Thanksgiving."),
      cut(byId.gold.name, byId.missing.name, "The payment demand belongs in T’Rain. The search resumes in China after the Seattle kidnapping."),
      cut(byId.chalk.name, byId.run.name, "The sidewalk scene gives way to Sophia’s later project."),
    ],
    books: books(["The later search follows summaries. The guide describes the sighting only through a message.",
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
    { id: "message", name: "News of Zula", note: "A smuggled note goes to Richard. A theory changes his plans." },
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
  const samples = [];
  function stop(panel, travelerId, stationId, id, label, kind, position, refs, locator, note, end) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const { name: place, row } = stations.find(s => s.id === stationId);
    samples.push({ id, place, stationId, row, travelerId, label, order: samples.length + 1,
      kind, position, end, clock, unit, panelId, books: [titles[Number(panel === 2)]], refs, locator, note,
      evidence: refs[0] === 1 ? "secondary" : "primary" });
  }
  stop(0, "zula", "iowa", "hug", "The embrace", "stop", 1, [0], "Thanksgiving · Forthrast Farm",
    "Zula hugs her uncle and introduces Peter in northwest Iowa.");
  stop(0, "zula", "resort", "loan", "Day 0", "stop", 2, [0], "Day 0 · Schloss Hundschüttler",
    "Four months pass before the resort scene. Peter borrows a drive for the exchange with Wallace.");
  stop(0, "zula", "loft", "loft-night", "Taken captive", "stop", 3, [1], "Plot summary · the Seattle loft",
    "The guide puts Zula at Peter’s loft when Ivanov arrives. The captives are forced to help find the extortionists.");
  stop(0, "zula", "city", "raid", "The raid", "arrival", 4, [1], "Plot summary · the Xiamen apartments",
    "Ivanov flies the group to China. Jones captures Zula during the raid.");
  stop(0, "zula", "valley", "landing", "Back in Canada", "arrival", 5, [1], "Plot summary · Jones’s forced landing",
    "Jones lands in a valley in British Columbia. This is where the guide puts the aircraft. Richard has no such fix from the note.");
  stop(1, "message", "unplaced", "earlier", "Alive then", "sighting", 1, [1], "Plot summary · the contents of the note",
    "The note looks back to a sighting days earlier. Its date relative to the landing is left open here.");
  stop(1, "message", "search", "heard", "Days later", "report", 2, [1], "Plot summary · the smuggled note",
    "Richard gets the earlier news of survival. No location follows for the present.");
  stop(1, "message", "search", "cancel", "China trip off", "report", 3, [1], "Plot summary · Olivia’s theory",
    "Olivia persuades Richard that Jones may have gone to North America. Richard abandons the proposed flight to China.");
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
    leg("loan", "loft-night", "From deal to danger", "The guide next puts the couple in Seattle after the resort scene.", true),
    leg("loft-night", "raid", "Forced departure", "The plot summary takes the captives to China in Ivanov’s jet."),
    leg("raid", "landing", "Jones takes Zula", "The guide puts Zula with Jones on the return to Canada."),
    leg("earlier", "heard", "Old news arrives", "The note reports Zula alive days earlier. Its trip has no precise duration.", true),
    leg("heard", "cancel", "A change of plan", "The China flight remains a plan. These steps follow what Richard hears.", true),
    leg("outward", "inward", "Seen from the terrace", "Ch. 1 frames the visit with two views. The line joins sightings, leaving the route to Port Townsend open."),
  ];
  return {
    id: group + "-itinerary", name, sources: [novel, search, terrace, chalk],
    note: "Follow Zula into captivity, then start again with the note. Its news arrives days late. In Fall, a message makes a wave visible just in time. The ferry sightings bracket Sophia’s forty-eight hours with Richard. Only her visit has a measured bar.",
    geography: { chart: "diagram", archetype: "itinerary", kicker: common.title, subtitle: "Late news, a wave on cue",
      edition: "Thanksgiving and Day 0 · Plot summary · Fall, ch. 1",
      spec: { title: name, work: common.title, ordinate: "stop-sequence",
        colophon: "Read the two Reamde sequences separately. The hour count begins with Sophia’s visit.",
        notes: ["The report gives no date for the landing.", "Sophia stays with Richard while her parents travel."],
        stations, panels, samples, travelers, legs } },
    books: books([
      "The resort and the reunion have a four-month gap. The plot summary supplies the loft, the flights and the delayed news. Each track starts its own count.",
      "The opening counts Sophia’s stay. Its endpoints stand for departure and return without exact sailing times. Port Townsend is the holiday destination.",
    ], [[novel, search], [terrace, chalk]]),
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

function coastMap() {
  const { group: draw, line, shape, box, times } = K;
  const shores = JSON.parse(fs.readFileSync(coastFile));
  const anchors = {}, coast = [], titles = {}, settlements = {};
  const title = (label, x, y, size, kind = "chamber") => { titles[label] = [x, y, 0, size, kind]; };
  const kinmen = [118.376111, 24.445833, "GeoNames · Kinmen Island · CC BY 4.0",
    "https://www.geonames.org/advanced-search.html?q=Fukien"];
  const positions = { ...locations.reamde, Kinmen: kinmen, Seattle: locations.spew.Seattle,
    "Port Townsend": locations["fall-or-dodge-in-hell"]["Port Townsend"] };
  const bars = [];
  function panel(i, controls, km) {
    const x = 26 + i * 700, y = 204, w = 648, h = 543;
    const view = M.panel(x, y, x + w, y + h);
    const p = M.flat(view, i ? [-123.11, 47.52, -121.99, 48.195] : [117.93, 24.26, 118.51, 24.70]);
    coast.push(...M.shores(p, shores[i], { smallest: 4 }));
    const points = controls.map(([id, name, offset, kind]) => {
      const [lon, lat] = positions[name];
      const at = anchors[id] = p.at(lon, lat);
      settlements[name] = { at, offset, kind, major: true };
      return { id, lon, lat, at };
    });
    const lat = (bounds[i][1] + bounds[i][3]) / 2;
    const fit = fitProjection({ kind: "equirectangular", controls: points,
      barAtLatitude: lat, scale: { distance: km, units: "km" } });
    assert.ok(fit.maxResidual < 4 && !fit.inversions.length);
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
  panel(0, [["xiamen", "Xiamen", [19, -18], "city"], ["isle", "Gulangyu", [-18, 29], "landmark"],
    ["kinmen", "Kinmen", [0, 28], "landmark"]], 10);
  panel(1, [["seattle", "Seattle", [20, -8], "city"], ["town", "Port Townsend", [22, 17], "port"]], 20);
  title("Reamde", 494, 65, 25, "polity");
  title("Fall", 923, 65, 25, "polity");
  title("Sophia watches Zula", 923, 123, 27);
  title("Two views from Seattle", 923, 161, 18, "region");
  title("China", 219, 290, 24, "polity");
  title("Sokolov follows Olivia", 340, 617, 25);
  title("They escape to Kinmen", 340, 657, 19, "region");
  title("Puget Sound", 1013, 499, 23, "sea");
  title("A weekend away", 864, 385, 19, "region");
  title("The return", 1210, 571, 19, "region");
  title("505   ·   Jones", 138, 819, 19);
  title("405   ·   Marlon", 138, 884, 19);
  title("Zula sends the raid upstairs", 463, 817, 26);
  title("The captors change in Xiamen", 463, 864, 18, "region");
  title("Richard’s news comes days late", 463, 904, 19, "warning");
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
  const urls = [[search], [terrace, chalk]];
  const visit = (id, place, label, locator, note, refs, item) => ({
    id, place, label, locator, note, refs,
    links: [{ label: "In the itinerary", hash: "#" + group + "-itinerary?item=" + item }],
  });
  const journey = (name, note, visits) => ({ name, note, major: true, visits, stops: visits.map(v => v.place),
    refs: [...new Set(visits.flatMap(v => v.refs))] });
  const captives = journey("Zula and Peter", "The captives leave Seattle for Xiamen. The two coastlines are oceans apart.", [
    visit("captives/loft", "Seattle", "Peter’s loft", "Plot summary · after the deal",
      "Ivanov seizes Peter and Zula here, before the charter flight. Seattle marks the city only.", [0], "loft-night"),
    visit("captives/raid", "Xiamen", "One floor too high", "Plot summary · apartments 405 and 505",
      "Zula sends the raiders to Jones’s apartment above Marlon’s. Jones escapes with Zula. The two floors below the map show their relation.", [0], "raid"),
  ]);
  const pursuit = journey("Sokolov", "Sokolov follows Olivia, then escapes with her. Zula leaves the picture after the raid.", [
    visit("pursuit/city", "Xiamen", "After the raid", "Plot summary · the survivors scatter",
      "Sokolov escapes from the fighting. The island pursuit belongs to him.", [0], "raid"),
    visit("pursuit/isle", "Gulangyu", "He finds Olivia", "Plot summary · Gulangyu Island",
      "Sokolov follows Olivia here. The small island is marked at UNESCO’s reference point because the generalised coast omits it.", [0], "raid"),
    visit("pursuit/kinmen", "Kinmen", "Together", "Plot summary · escape to Kinmen",
      "The two reach Kinmen. Olivia later suggests that Jones took Zula to North America. Richard abandons his China trip.", [0], "cancel"),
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
    sources: [search, terrace, chalk, "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
      positions.Xiamen[3], positions.Gulangyu[3], kinmen[3], positions["Port Townsend"][3]],
    note: "The guide takes Zula from Seattle to Xiamen, then follows Sokolov to two islands. In Fall the Seattle terrace frames a departure and a return. Port Townsend names the holiday destination. No flight path or ferry course is known. The panels use separate north-up scales. Natural Earth supplies coasts and cities, UNESCO marks Gulangyu and GeoNames supplies Kinmen and Port Townsend under CC BY 4.0. Pins mark places broadly. The floors and ferry below are schematic.",
    geography: { chart: "land", survey: true, climate: "none", panels: { x: [700] }, cartouche: [196, 53],
      symbolScale: 0.9, scale: { label: "Two local scales" } },
    land: { coast }, scene: draw(bars, flats, ferry), places: { settlements, titles,
      regions: { "Xiamen and Kinmen": [0, 0, 700, 960], "Puget Sound": [700, 0, 700, 960] } },
    books: books(["A guide supplies the transpacific flight and island pursuit. The map leaves the exact buildings, landing and tracks open.",
      "Seattle and Port Townsend are broad references. The terrace and the sailing route have no precise positions here."],
    urls, [[captives, pursuit], [parents]]),
    passages: [
      cut("Seattle", "Xiamen", "Plot summary · the charter flight crosses between the two maps."),
      cut("Xiamen", "Gulangyu", "Plot summary · the pursuit resumes on the island without a detailed crossing."),
      cut("Gulangyu", "Kinmen", "Plot summary · the escape has no fixed course between the islands."),
      cut("Seattle", "Port Townsend", "Chapter 1 · the ferry passes out of sight. Port Townsend names the getaway."),
      cut("Port Townsend", "Seattle", "Chapter 1 · the view resumes on Sunday evening as the ferry comes into port."),
    ],
  };
}
publish(coastMap());
