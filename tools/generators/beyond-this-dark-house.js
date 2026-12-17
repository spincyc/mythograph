// node tools/generators/beyond-this-dark-house.js [output root]
// Count the nonempty verse paragraphs of Kay’s 2016 posting after the title.
// All line numbers on both boards belong to that witness.
const path = require("node:path");
const { arc, ring, turned, round, times } = require("../kit/shapes");
const { writeSheet } = require("../kit/write");

const group = "beyond-this-dark-house";
const title = "Beyond This Dark House";
const sources = ["https://brightweavings.com/journal/2016/06/19/fathers-day/"];
const limits = "Night Drive only. Stanzas and lines follow Kay’s Father’s Day posting with Penguin’s permission. The line count starts after the title and leaves out blank lines. The drawings are schematic.";
const root = process.argv[2] || path.resolve(__dirname, "../../data");

function board(id, name, subtitle, cartouche, note, spec) {
  const { bytes, limit } = writeSheet(path.join(root, id), {
    id, name, title, companion: group, author: "Guy Gavriel Kay", category: "Fantasy",
    preview: [0, 0, 1400, 960], sources, note,
    geography: { chart: "diagram", archetype: "board", cartouche, subtitle, preferDark: true, spec },
    books: [{ title, sources, limits, routes: [] }],
  });
  if (bytes >= limit) throw Error(id + " exceeds the diagram budget");
  console.log(id, bytes, "/", limit);
}

const evidence = (id, name, lines, note) => ({
  id, name, locator: "Night Drive · " + lines, refs: [0], note,
});
const label = (x, y, text, size, style = "label", tint, anchor) =>
  ({ mark: "text", at: [x, y], text, size, style, tint, anchor });
const rule = (points, weight = 1, tint, line) => ({ mark: "rule", points, weight, tint, line });
const stroke = points => "M" + points.map(p => p.map(round).join(" ")).join("L");
const circle = (x, y, r, n = 48) => stroke(ring(x, y, r, r, n)) + "Z";

// Leave the top of the rim open for the grip. One outline gives the whole
// wheel one hit target. Both impressions use exactly the same drawing.
function steeringWheel() {
  const rim = (r, start, end) => stroke(arc(0, 0, r, r, start, end, 64));
  const spokes = [-4, 90, 184].map(deg =>
    stroke(turned([[20, -6], [66, -12], [66, 10], [20, 6]], deg)) + "Z");
  const fingers = times(4, i => {
    const x = -22 + 10 * i, y = [-63, -59, -60, -64][i];
    return `M${x} -79V${y}Q${x + 5} ${y + 7} ${x + 10} ${y}V-79`;
  });
  return [
    rim(78, -71, 254), rim(67, -69, 251), circle(0, 0, 21), circle(0, 0, 14), ...spokes,
    "M-22 -78Q-22 -87 -15 -88Q-11 -92 -5 -90Q0 -93 6 -90Q11 -91 16 -87Q21 -86 26 -74",
    ...fingers, "M24 -63Q22 -54 7 -50Q1 -49 1 -55",
  ].join("");
}

function score() {
  const spec = [], add = (...items) => spec.push(...items);
  const x = n => 210 + 79 * (n - 1);
  const middle = (x(8) + x(13)) / 2;
  const rows = [
    [424, "Tonight", "blue", "circle"],
    [541, "Memory", "green", "ring"],
    [658, "Family story", "violet", "square"],
    [775, "Conjecture", "orange", "diamond"],
  ];
  for (const n of [8, 13]) add({ mark: "band", box: [x(n) - 37, 280, 74, 552], tint: "red" });
  for (const [y] of rows) {
    add({ mark: "band", box: [37, y - 35, 1326, 95], tint: "ink" });
  }

  const contrast = "The son’s hand rests at the top of the wheel. His elbow sticks out of the window. Only five stanzas later does the reader see his father driving the same way.";
  for (const [n, id, name, caption, lines, note] of [
    [8, "son", "The son steers", "Son · 96–98", "96–98",
      "The grown son heads north through Winnipeg on an autumn night. " + contrast],
    [13, "father", "His father steers", "Father · 157–159", "157–159",
      "The boy rides home beside his father after work. The hand at the top of the wheel and the elbow out the window recall the son’s own pose in stanza 8."],
  ]) {
    add({ mark: "shape", path: steeringWheel(), at: [x(n), 137], weight: 3.6, tint: "red",
      ...evidence(id, name, "stanza " + n + " · lines " + lines, note) },
    label(x(n), 252, caption, 27, "label", "red"));
  }
  add(label(middle, 119, "Hand at the top", 25),
    label(middle, 155, "Elbow outside", 25),
    label(521, 112, "Night Drive", 29, "caption"),
    label(521, 154, "Select a wheel", 22),
    label(521, 182, "to compare.", 22),
    { mark: "link", from: "father", to: "son", bend: "arc", via: [[middle, 42]],
      onFocus: "father", tint: "red", weight: 5, arrow: "end",
      ...evidence("recognition", "A look back to stanza 8", "lines 96–98 and 157–159", contrast) },
    { mark: "link", from: "son", to: "father", bend: "arc", via: [[middle, 211]],
      onFocus: "son", tint: "red", weight: 5, arrow: "end",
      ...evidence("anticipation", "Five stanzas later", "lines 96–98 and 157–159",
        "The reader encounters the son’s gesture first. Nothing yet says that he learned it from his father.") });

  const lengths = [10, 7, 10, 10, 18, 15, 15, 13, 17, 10, 11, 10, 16, 9, 12];
  add(rule([[42, 273], [1358, 273]], 1.5),
    label(94, 308, "Stanza", 23), label(94, 338, "Lines", 19, "caption"));
  let first = 1;
  for (const [i, len] of lengths.entries()) {
    const n = i + 1, end = first + len - 1, special = n === 8 || n === 13;
    add(label(x(n), 308, String(n), special ? 34 : 26, "label", special ? "red" : undefined),
      label(x(n), 338, first + "–" + end, 18, "caption"));
    first = end + 1;
  }
  for (const [y, text, tint] of rows) {
    add(label(101, y + 13, text, 23, "label", tint));
  }
  function tick(n, row, id, short, name, lines, note) {
    const [y, , tint, shape] = rows[row];
    const echo = id === "north" || id === "home";
    add({ mark: "dot", at: [x(n), y], shape, r: echo ? 14 : 10, tint: echo ? "red" : tint,
      label: short, size: 20, side: "below", ...evidence(id, name, "stanza " + n + " · lines " + lines, note) });
  }

  tick(1, 0, "weight", "Weight", "Light and heavy", "1–10",
    "A sensation of weight and lightness draws the driver back through the years. He can barely locate it in his body.");
  tick(2, 0, "willow", "Willow", "The grown willow", "11–17",
    "He stops on Waterloo. The tree his parents planted in front of their first house has grown tall.");
  tick(3, 1, "sapling", "Sapling", "A cut across the lawn", "18–25",
    "The boys darted in front of the willow to lose a defender. Their mother called out to protect the young tree.");
  tick(3, 0, "car", "Car", "Someone looks in", "25–27",
    "A passing car slows. Someone looks at the speaker, then the car moves on.");
  tick(4, 0, "bay", "Bay", "On to Mathers Bay", "28–29",
    "The speaker moves on too. Mathers Bay brings back the races.");
  tick(4, 1, "bikes", "Bikes", "Braking at the finish", "29–37",
    "The intersection was the finish line. Remembering the skid, the driver says he would never allow his sons to race there.");
  tick(5, 0, "house", "House", "The second house", "46–55",
    "The rented car stops at the home his parents built when he was nine. The sensations of the opening return together.");
  tick(5, 3, "ghosts", "Ghosts", "The neighbours return", "38–48",
    "The addresses become graves in his imagination. The dead tend their lawns and look up as he passes.");
  tick(6, 1, "meal", "Lunch", "An order timed to the minute", "56–68",
    "After Saturday rounds at the hospital, his father arrived just as the food did. The boy had ordered at the appointed minute.");
  tick(6, 3, "window", "Window", "How did he manage it?", "69–70",
    "Perhaps his father watched from the door or window. The son can only guess how he timed his entrance.");
  tick(7, 0, "turn", "South", "The Waverley turn", "71–73",
    "The driver heads east on Mathers and south on Waverley.");
  tick(7, 1, "campus", "Campus", "Winter mornings", "73–76",
    "He used to hitchhike this way to campus, longing to get away.");
  tick(7, 3, "riders", "Riders", "Bicycles in his path", "71–73",
    "The driver imagines the racers of forty years ago crossing his path. He does not encounter them tonight.");
  tick(7, 2, "date", "Date", "His mother’s first date", "76–85",
    "His mother told her sons how she woke their grandmother after a date on Pembina Highway. Despite her reservations about his speech, she could imagine loving him.");
  tick(8, 2, "retelling", "Sons", "Hearing it again", "86–90",
    "The sons never tired of hearing how quickly their mother made up her mind.");
  tick(8, 0, "north", "North", "North on Thursday night", "91–98",
    "The sky has stayed clear. The drive has taken shape without a plan, and the speaker notices the position of his arm.");
  tick(9, 1, "jack", "Jack", "Uncle Jack’s white hair", "99–105",
    "The lost downtown Y recalls Sunday swims with his uncle. His father joked about envying Jack’s white hair.");
  tick(9, 2, "breakfast", "Hair", "The breakfast story", "105–110",
    "The speaker reports his mother’s remark in Florida on the morning his father died. His father’s hair had finally turned as white as Jack’s.");
  tick(9, 3, "walk", "Walk", "Whom did he think of?", "111–115",
    "The son imagines his father thinking of Jack as he walked the dog for the last time.");
  tick(10, 0, "west", "West", "Wellington Crescent", "116–120",
    "He drives west towards the park. Each crossing seems to bring him face to face with himself or his father.");
  tick(10, 1, "park", "Park", "A boy longing to leave", "118–121",
    "The park recalls youthful kisses, partings and a wish to leave Winnipeg.");
  tick(10, 2, "war", "War", "His father goes away", "121–125",
    "His father went overseas, spent five years in Scotland and returned. The speaker recounts family history without naming a teller here.");
  tick(11, 1, "games", "Games", "Three boys at play", "126–132",
    "Their father taught them to catch a football and lost to each son at table tennis. None of the boys believed the defeats were accidental.");
  tick(12, 0, "wince", "Wince", "A pang tonight", "137–140",
    "He winces at the certainty with which the boys once counted on their father always having time for them.");
  tick(12, 3, "likeness", "Likeness", "Did he see himself in them?", "140–146",
    "The son wonders whether his father looked for traces of himself in his sons. The steering gesture follows this question.");
  tick(13, 1, "home", "Ride", "A ride home together", "147–162",
    "The son remembers waiting for his father after work and riding home beside him. The memory of his hands extends to the birth of a son named for him.");
  tick(14, 3, "visors", "Season?", "Two possible twilights", "163–171",
    "In the summer version the boy lowers his visor to copy his father, even though he is too short for it to help. The ride might instead have been in autumn.");
  tick(15, 0, "answer", "City", "Where the feeling lives", "172–183",
    "He can now locate the two sensations together. They extend through the city wherever his father was, and through the speaker himself.");
  // Keep empty stanzas countable even where a row pauses.
  for (const [y, , tint] of rows) {
    const used = spec.filter(m => m.mark === "dot" && m.at[1] === y).map(m => m.at[0]);
    for (let n = 1; n <= 15; n++) {
      if (!used.includes(x(n))) add(rule([[x(n), y - 5], [x(n), y + 5]], 1.2, tint));
    }
  }
  add({ mark: "link", from: "answer", to: "weight", via: [[x(8), 362]], bend: "arc",
    tint: "blue", weight: 2.4, arrow: "end",
    ...evidence("return", "The close answers the opening", "lines 1–10, 52–55 and 172–183",
      "The opening’s weight and lightness return at the second house. Only at the close does the speaker locate them everywhere his father has been.") },
  label(348, 881, "Tonight is autumn.", 30),
  label(348, 913, "The season of the earlier ride stays open.", 22, "caption"),
  label(1034, 881, "Only in summer", 30, "label", "orange"),
  label(1034, 913, "The boy copies his father and lowers the visor.", 22, "caption"),
  rule([[700, 856], [700, 920]], 1.5));

  board(group, "At the wheel", "Winnipeg · Fifteen stanzas", [216, 140],
    "Read across in stanza order. Each large mark opens a passage. Select either wheel to compare the two drivers. The blue arc joins the last stanza to the first. Rows distinguish tonight’s drive from recollection, family accounts and guesswork. The wheels illustrate a gesture. Kay leaves the cars’ appearance and the choice of hand open.", spec);
}

score();

// Two emblems for the changed point of view on Mathers. The poem names
// neither a bicycle design nor a make of car. No dimensions are to scale.
function bicycle() {
  const wire = x => [
    circle(x, 0, 52),
    ...times(16, i => stroke(turned([[x + 6, 0], [x + 52, 0]], 22.5 * i, x, 0))),
  ];
  const frame = [
    ...[-102, 106].flatMap(x => [circle(x, 0, 58), circle(x, 0, 6, 12)]),
    "M-102 0L-50 -84L-21 0ZM-50 -84H62L-21 0M62 -84L91 -12Q94 0 106 0",
    "M-50 -84L-56 -102M-80 -109Q-44 -110 -34 -105Q-33 -100 -74 -100Z",
    "M62 -84L53 -108L81 -125H28M69 -88L57 -84",
    circle(-21, 0, 14, 24), "M-102 -5L-23 -14M-102 5L-23 14M-21 0L-5 19H5M-5 19H-15",
  ];
  return { frame: frame.join(""), spokes: [...wire(-102), ...wire(106)].join("") };
}

function car() {
  const wheels = [-94, 91].map(x => circle(x, 0, 28) + circle(x, 0, 20) + circle(x, 0, 6, 12));
  return [
    ...wheels,
    "M-129 0H-160V-40L-128 -52L-92 -89Q-86 -96 -69 -96H12Q32 -96 44 -83L82 -51L147 -40Q159 -39 160 -26V0H126",
    "M-129 0C-129 -46 -59 -46 -59 0H56C56 -46 126 -46 126 0",
    "M-114 -51L-84 -86H-45V-51ZM-34 -86H14Q24 -86 37 -76L65 -51H-34Z",
    "M-151 -41H136M-39 -41V-6M56 -41V-6M-61 -34H-51M-29 -34H-19",
    "M-160 -15H-130M128 -15H160M160 -32H143L147 -21H160M-160 -33H-144V-24H-160",
  ].join("");
}

function streets() {
  const spec = [], add = (...items) => spec.push(...items);
  const route = [
    [304, "waterloo", "Waterloo", "The first house", "11–17",
      "On Waterloo he stops outside his first home. A grown willow brings back the football games of his childhood."],
    [385, "mathers-bay", "Mathers Bay", "The bicycle races", "25–37",
      "When the passing car moves on, so does the speaker. He reaches Mathers Bay and remembers the speed of the bicycles."],
    [466, "second", "The second house", "The car stops again", "38–55",
      "The car coasts past the homes of old friends, then stops at the speaker’s second home. The poem gives no house number."],
    [567, "mathers", "East on Mathers", "Now he is the driver", "71–73",
      "Where a car once threatened to cut across a race, he can now imagine bicycles in front of his car. Forty years separate the two views."],
    [648, "waverley", "South on Waverley", "The old way to campus", "73–76",
      "He turns south. He used to hitchhike this way on winter mornings. Campus belongs to that memory."],
    [758, "northward", "Back north", "No street named", "91–98",
      "The poem resumes the drive after his mother’s story. He is heading north. It gives no street for the turn."],
    [868, "crescent", "Wellington Crescent", "West towards the park", "116–121",
      "He heads west. Memories of the park rise before we learn whether he reaches it."],
  ];
  add({ mark: "band", box: [429, 40, 931, 337], tint: "ink" },
    { mark: "band", box: [429, 389, 931, 266], tint: "ink" },
    rule([[410, 45], [410, 916]], 1.5),
    label(219, 230, "Tonight’s drive", 30, "label", "blue"),
    label(219, 260, "A gap leaves the turn untold.", 19, "caption"));
  for (const [y, id, name, subtitle, lines, note] of route) {
    const tint = id === "mathers" ? "red" : "blue";
    add({ mark: "dot", at: [80, y], r: id === "mathers" ? 15 : 10, tint,
      label: name, side: "right", size: 26, ...evidence(id, name, "lines " + lines, note) },
    label(103, y + 29, subtitle, 20, "caption", tint, "start"));
  }
  for (const [a, b, id, name, lines, note] of [
    ["waterloo", "mathers-bay", "onward", "Two cars move on", "25–29",
      "The departing car breaks into the football memory. The speaker moves on to the bay."],
    ["mathers-bay", "second", "circuit", "Around the bay", "38–51",
      "The houses follow the bend of the bay. The car stops again outside the house his parents built."],
    ["mathers", "waverley", "south", "From Mathers to Waverley", "71–73",
      "The direction changes from east to south. Neither the distance nor the driving time is given."],
  ]) add({ mark: "link", from: a, to: b, weight: 3, arrow: "end", tint: "blue",
    ...evidence(id, name, "lines " + lines, note) });

  const bike = bicycle(), bicycleAt = [1082, 252];
  add(label(643, 114, "Mathers Bay", 35, "label", "green"),
    label(643, 151, "The race · lines 28–37", 22, "caption"),
    label(643, 222, "The intersection is", 28),
    label(643, 256, "the finish line.", 28),
    label(643, 321, "A car heading east?", 23, "caption"),
    label(643, 350, "Brake and skid.", 23, "caption"),
    { mark: "shape", at: bicycleAt, path: bike.spokes, weight: 1.5, tint: "green", scale: 1.4 },
    { mark: "shape", at: bicycleAt, path: bike.frame, weight: 3.9, tint: "green", scale: 1.4,
      ...evidence("race", "The boy on his bicycle", "stanza 4 · lines 28–37",
        "He remembers racing to an intersection. An eastbound car could make the boys skid. As a father, he would keep his own sons from taking that risk.") },
    { mark: "shape", path: "M795 339Q830 325 857 333Q906 349 949 333M795 346Q830 332 857 340Q906 356 949 340",
      weight: 2, tint: "ink" },
    { mark: "shape", at: [659, 563], path: car(), tint: "red", weight: 3.5, scale: 1.13,
      ...evidence("driver", "The grown driver", "stanza 7 · lines 71–73",
        "He is driving east on Mathers. Now he sees the crossing from inside the car. The racing children in his path belong to his imagination.") },
    label(659, 634, "East on Mathers", 25, "label", "red"),
    label(1103, 484, "Forty years later", 35, "label", "red"),
    label(1103, 521, "The drive · lines 71–73", 22, "caption"),
    label(1103, 578, "He imagines the boys", 28),
    label(1103, 612, "in the path of his car.", 28),
    { mark: "link", from: "driver", to: "race", onFocus: "driver", bend: "arc", via: [[897, 416]], arrow: "end",
      tint: "red", line: "dotted", weight: 4,
      ...evidence("crossing", "The imagined crossing", "lines 28–37 and 71–73",
        "The dotted line connects the two passages. No collision takes place. The speaker imagines meeting the racers of his boyhood.") },
    { mark: "link", from: "race", to: "driver", onFocus: "race", bend: "arc", via: [[870, 383]],
      tint: "red", line: "dotted", weight: 4, arrow: "end",
      ...evidence("reversal", "The view changes sides", "lines 28–37 and 71–73",
        "The boy had to watch for eastbound cars. He grows up to drive one himself.") });

  add(label(893, 715, "Places the drive brings to mind", 31),
    label(893, 751, "None is a stated stop tonight.", 22, "caption"));
  for (const [x, id, name, detail, lines, note] of [
    [582, "pembina", "Pembina Highway", "His parents’ first date", "76–85",
      "His mother told the sons about her date at a nightclub on Pembina Highway and her return home to Enniskillen Avenue."],
    [894, "florida", "Florida", "The last walk", "99–115",
      "Uncle Jack’s hair leads to his mother’s comparison over breakfast in Florida, then to what the speaker imagines his father thinking on his walk."],
    [1206, "grant", "Grant", "If it was summer", "163–171",
      "The westward turn and the lowered visors belong to one possible version of the ride with his father. An autumn version remains possible."],
  ]) add({ mark: "card", box: [x - 139, 789, 278, 98], title: name, text: detail, size: 25,
    line: id === "grant" ? "dotted" : "dashed", weight: 2, tint: id === "grant" ? "orange" : "violet",
    ...evidence(id, name, "lines " + lines, note) });

  board(group + "-mathers", "The finish line", "Night Drive · Winnipeg", [219, 118],
    "Follow the named turns down the left in reading order. The arrows join continuous passages and gaps leave out unstated connections. Select the bicycle or car to connect two views of the race, forty years apart. The bicycle and car are emblems. Their shapes and positions are illustrative. The diagram gives no street bearings beyond the words of the poem.", spec);
}

streets();
