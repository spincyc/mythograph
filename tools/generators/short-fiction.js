// node tools/generators/short-fiction.js [data/short-fiction[-bedsides]]
// Count the story bodies in BrightWeavings, 4 October 2025. See the text
// digests and paragraph counts in research/kay/short-fiction.json.
const path = require("node:path");
const { arc, ring, round, smooth, times } = require("../kit/shapes");
const { bed } = require("../kit/figures");
const { writeSheet } = require("../kit/write");

const group = "short-fiction";
const sources = [
  "https://brightweavings.com/drabbles/",
  "https://brightweavings.com/journal/2014/05/02/against-violence-against-women/",
];
const name = "A Name", west = "Aliana in the West";
const paragraphs = {
  [name]: [9, 10, 2, 8, 1, 9, 7, 8, 10, 20, 16],
  [west]: [10, 65, 25],
};
const books = [
  { title: name, sources, routes: [],
    limits: "Kay places this exchange before The Summer Tree. The mother goes unnamed. Her pregnancy is certain, the child’s future still open. The count follows the 2025 posting, with the hyphenated adjective in paragraph ten counted once. No 2014 donor copy was compared." },
  { title: west, sources, routes: [],
    limits: "Spoilers for Lord of Emperors. Sarantium returns in memory. The household has no named town, and only one daughter is certain. The count includes the dash standing alone in the 2025 posting. No 2014 donor copy was compared." },
];

function view(suffix, heading, subtitle, note, spec) {
  return {
    id: group + suffix, companion: group, name: heading, title: "Two Pixel Project drabbles",
    author: "Guy Gavriel Kay", category: "Fantasy", preview: [0, 0, 1400, 960],
    sources, note, books, geography: { chart: "diagram", archetype: "board", cartouche: [700, 103], subtitle, spec },
  };
}
const text = (x, y, text, size, style = "label", tint) => ({ mark: "text", at: [x, y], text, style, size, tint });
const rule = (points, weight = 1, tint = "ink") => ({ mark: "rule", points, weight, tint });
const outline = (points, tint, weight, fill) => ({
  mark: "shape", points: points.map(p => p.map(round)), tint, weight, fill,
});
const cite = (story, id, name, place, note, refs = [0]) => ({
  id, name, books: [story], locator: story + " · " + place, refs, note,
});
const speech = (...args) => cite(name, ...args);
const dream = (...args) => cite(west, ...args);

// Put the prelude first for readers avoiding the Sarantine ending.
// Each row starts again at 1. Neither axis measures elapsed time.
function words() {
  const spec = [], upper = 340, lower = 730, x = i => 94 + 12 * i;
  const add = (story, ...marks) => marks.forEach(m => spec.push({ books: [story], ...m }));
  function strip(story, y, tint, exceptions) {
    let count = 0;
    paragraphs[story].forEach((n, j) => {
      add(story, { mark: "band", box: [x(count + 0.5) + 1, y - 17, 12 * n - 2, 34], tint: j % 2 ? "ink" : tint });
      count += n;
    });
    // A foreground symbol replaces the tick at exactly its own position.
    for (let i = 1; i <= count; i++) {
      if (exceptions.includes(i)) continue;
      const h = i % 10 ? 6 : 13;
      add(story, rule([[x(i), y - h], [x(i), y + h]], h === 6 ? 1.35 : 2.5));
    }
    for (const i of [1, count]) add(story, text(x(i) + (i === 1 ? -37 : 37), y + 7, String(i), 22));
  }
  strip(name, upper, "teal", [6, 29, 36, 57, 96]);
  strip(west, lower, "blue", [6, 10, 16, 34, 39, 42, 54, 60, 76, 84, 95]);

  add(name,
    { mark: "card", shape: "plain", box: [64, 49, 370, 58], title: name, size: 50,
      ...speech("prelude", "Before The Summer Tree", "2014 announcement · second story",
        "Kay wrote this scene second so donors could read it without learning the end of Lord of Emperors.", [1]) },
    text(249, 140, "Before The Summer Tree", 24, "caption"),
    text(1148, 87, "Eleven paragraphs", 31),
    text(1148, 125, "Each band holds one paragraph", 21, "caption"),
    { mark: "dot", at: [x(6), upper], r: 11, shape: "ring", tint: "teal",
      ...speech("proposal", "Her first Jennifer", "¶1 · word 6",
        "Jennifer comes into the room as a suggestion. Neither of the two people who can answer has a name yet.") },
    { mark: "dot", at: [x(29), upper], r: 8, shape: "diamond", tint: "gold",
      ...speech("prediction", "A girl?", "¶¶4–5 · words 22–30",
        "He checks how sure she is about the baby. Her answer takes a whole paragraph and just one word.") },
    { mark: "dot", at: [x(36), upper], r: 10, shape: "cross", tint: "red",
      ...speech("jenny", "A rule against Jenny", "¶¶6–8 · word 36",
        "The nickname is his objection. She shares it and proposes a ban. He doubts they could make the rule stick.") },
    { mark: "dot", at: [x(57), upper], r: 10, shape: "square", tint: "ink",
      ...speech("pause", "A pause in the talk", "¶9 · words 55–64",
        "The mother falls silent. What began as a question about one nickname becomes a question about the reach of parental power.") },
    { mark: "shape", points: [[x(65) - 5, 355], [x(65) - 5, 366], [x(66) + 5, 366], [x(66) + 5, 355]],
      tint: "gold", weight: 3,
      ...speech("lowell", "The father’s name", "¶10 · words 65–66",
        "James Lowell receives a name as the narration takes over. He reaches for his pregnant wife’s hand. She remains unnamed.") },
    { mark: "dot", at: [x(96), upper], r: 10, tint: "teal",
      ...speech("promise", "His last Jennifer", "¶11 · word 96",
        "The father takes up Jennifer in his reply. The choice of a life, he hopes, will rest with her.") },
    { mark: "link", from: "proposal", to: "promise", arrow: "end", bend: "arc", via: [[x(51), 212]],
      label: "Who gets to choose?", size: 35, tint: "teal", weight: 5,
      ...speech("echo", "The name changes hands", "¶¶1, 11 · words 6 and 96",
        "The mother asks what to call their child. Ninety words later the father uses that same name to promise his help with the child’s own choices.") },
    text(x(6), 404, "Jennifer?", 39, "title", "teal"), text(x(6), 438, "6 · Her question", 23, "caption"),
    text(x(29), 306, "29 · A girl?", 23, "caption"),
    text(x(36), 404, "Jenny", 33, "title", "red"), text(x(36), 438, "36 · A proposed ban", 23, "caption"),
    text(x(57), 306, "57 · Silence", 23, "caption"),
    text(x(65.5), 404, "James Lowell", 32), text(x(65.5), 438, "65–66 · The father", 23, "caption"),
    text(x(96), 404, "Jennifer", 39, "title", "teal"), text(x(96), 438, "96 · His promise", 23, "caption"),
  );

  spec.push(rule([[60, 472], [1340, 472]], 1.5));
  add(west,
    { mark: "card", shape: "plain", box: [50, 496, 440, 55], title: west, size: 44,
      ...dream("aftermath", "After Lord of Emperors", "2014 announcement · first story",
        "Kay wrote the Sarantine scene first. It takes place after Lord of Emperors. The two circles at the opening carry the same endearment.", [1, 0]) },
    text(270, 577, "After Lord of Emperors", 24, "caption"),
    text(700, 534, "Three paragraphs", 30), text(700, 570, "10, 65 and 25 words", 23, "caption"),
    text(1130, 531, "Sarantine spoilers", 29, "label", "red"),
    text(1130, 569, "Select 54 or 60 for names", 23, "caption"),
    { mark: "dot", at: [x(6), lower], r: 11, shape: "ring", tint: "blue",
      ...dream("first-love", "The first endearment", "¶1 · word 6",
        "The first use places a beloved within reach of the sleeping woman.") },
    { mark: "dot", at: [x(10), lower], r: 11, shape: "ring", tint: "blue",
      ...dream("next-love", "The second endearment", "¶1 · word 10",
        "The dream seems to carry the person beside her into sleep. The second use need not mean the same person.") },
    { mark: "dot", at: [x(16), lower], r: 8, shape: "square", tint: "ink",
      ...dream("death", "How far away is death?", "¶2 · word 16",
        "The thought of death interrupts the repeated endearment. A memory can make someone who has died present again.") },
    { mark: "dot", at: [x(34), lower], r: 8, shape: "diamond", tint: "blue",
      ...dream("river-image", "Time as a river", "¶2 · word 34",
        "The first river is an image of time flowing past. A parenthesis briefly interrupts that flow.") },
    { mark: "dot", at: [x(39), lower], r: 8, shape: "diamond", tint: "blue",
      ...dream("river-home", "The river by the house", "¶2 · word 39",
        "The second river belongs to the landscape beside the home. It has no name here.") },
    { mark: "dot", at: [x(42), lower], r: 9, shape: "diamond", tint: "gold",
      ...dream("stars", "Time as stars", "¶2 · word 42",
        "Stars suggest moments she might revisit separately. The next sentence gives her the freedom to live a moment again.") },
    { mark: "dot", at: [x(54), lower], r: 11, tint: "blue",
      ...dream("bedside", "Word 54 · At her side", "¶2 · word 54",
        "Crispin lies beside her. The first name settles the question of who shares the bed. The dream is still open.") },
    { mark: "dot", at: [x(60), lower], r: 10, shape: "diamond", tint: "violet",
      ...dream("memory", "Word 60 · In memory", "¶2 · word 60",
        "Petrus belongs to remembered Sarantium. Six words separate the names. The sentence lets Aliana love both men at once.") },
    { mark: "link", from: "first-love", to: "bedside", bend: "arc", via: [[x(30), 618]], arrow: "end",
      tint: "blue", weight: 4, label: "Beside her", size: 31,
      ...dream("here", "One love in the room", "¶¶1–2 · words 6 and 54",
        "The position of the sleeper beside another person gives the first endearment its meaning when the first name arrives.") },
    { mark: "link", from: "next-love", to: "memory", bend: "arc", via: [[x(35), 851]], arrow: "end",
      tint: "violet", line: "dashed", weight: 4, label: "In the dream", size: 31,
      ...dream("there", "One love in the city", "¶¶1–2 · words 10 and 60",
        "The second name makes a second love possible. She can be in the city again in memory without leaving the bed.") },
    { mark: "link", from: "bedside", to: [x(54), 592], onFocus: "bedside", weight: 3, tint: "blue",
      label: "Crispin", size: 30, ...dream("first-name", "The first name", "¶2 · word 54",
        "Crispin answers the question raised by the first use of the endearment.") },
    { mark: "link", from: "memory", to: [1034, 887], onFocus: "memory", weight: 3, line: "dashed", tint: "violet",
      label: "Petrus", size: 30, ...dream("second-name", "The second name", "¶2 · word 60",
        "The second endearment reaches back to Petrus in Sarantium.") },
    { mark: "dot", at: [x(76), lower], r: 9, shape: "square", tint: "red",
      ...dream("waking", "Crying wakes her", "¶3 · word 76",
        "The third paragraph opens with a sound. For a moment we know only that she wakes.") },
    { mark: "dot", at: [x(84), lower], r: 11, shape: "ring", tint: "red",
      ...dream("within", "A child within?", "¶3 · word 84",
        "The inward cry might express her own grief or suggest a pregnancy. This passage alone cannot establish a second child.") },
    { mark: "dot", at: [x(95), lower], r: 11, tint: "red",
      ...dream("daughter", "A daughter needs her", "¶3 · word 95",
        "A voice down the hall gives the waking woman a reason to act now. Only this daughter is certain.") },
    text(x(6) - 26, 784, "6 · Love", 26, "label", "blue"), text(x(10) - 20, 652, "10 · Love", 26, "label", "blue"),
    text(x(16) + 23, 704, "16 · Loss", 20, "caption"),
    text(x(34) - 25, 698, "34 · River", 21, "caption"), text(x(39), 782, "39 · River", 21, "caption"),
    text(x(42) + 22, 698, "42 · Stars", 21, "caption"),
    text(x(54) - 11, 767, "54", 26, "label", "blue"), text(x(60), 697, "60", 30, "label", "violet"),
    text(x(76), 697, "76 · Waking", 23, "caption"),
    text(x(84), 787, "84 · Within?", 24, "caption"),
    text(x(95), 687, "95 · Daughter", 29, "label", "red"),
    text(1177, 841, "Down the hall", 31), text(1177, 875, "A child needs her now", 23, "caption"),
  );
  return view("", "At the sixth word", "One mark for every word",
    "Start with A Name. Opening words 54 and 60 in Aliana in the West reveals spoilers for Lord of Emperors. Each strip counts its own hundred words from the first line of the story in BrightWeavings, 4 October 2025. Spaces divide the words. The arcs connect readings of a phrase, and the bands show paragraph breaks.", spec);
}

// Use one piece of furniture as a sign for each of the two listening
// positions. The mattress carries the passage, the woodwork has no hit area.
function bedside(x, y, tint, reading) {
  const parts = bed(x, y, { scale: 7.6, blanket: "#436071" }).structures;
  return parts.map(({ points, kind, tint: color }, i) => ({
    ...outline([...points, points[0]], "ink", 1.7, color === "#436071" ? tint : kind === "roof" ? "gold" : "paper"),
    ...(i === 0 ? reading : {}),
  }));
}

function bedsides() {
  const spec = [rule([[700, 205], [700, 914]], 1.3)];
  const left = (...marks) => marks.forEach(m => spec.push({ books: [name], ...m }));
  const right = (...marks) => marks.forEach(m => spec.push({ books: [west], ...m }));
  left(text(256, 96, name, 44), text(256, 138, "Who speaks for the child?", 26, "caption"),
    text(190, 201, "Mother", 22, "heading", "teal"), text(529, 201, "Father", 22, "heading", "gold"));
  // The alternating speakers share no measured tempo. One paragraph to a turn.
  const turns = [
    ["offer", "Jennifer?", "Her suggestion", "The mother invites a reply about a possible name. The child cannot answer for herself."],
    ["hour", "Five in the morning", "He gives the hour", "She has stirred him into speech. His first reply tells us when they are talking, leaving the name unanswered."],
    ["awake", "She knows", "Already awake", "She knows how early it is. That closes off the objection about the hour."],
    ["girl", "Is she sure?", "He asks about a girl", "He tests the assumption behind the suggestion. How sure can she be that the child is a girl?"],
    ["yes", "She is sure", "One word from her", "She gives the shortest answer in the exchange. The certainty here belongs to the mother."],
    ["nickname", "He dislikes Jenny", "His objection", "He can hear a shorter name inside Jennifer. The possibility of other people using it bothers him."],
    ["ban", "She would forbid it", "A proposed ban", "In a few words she moves from agreement with him to a rule she imagines they can enforce together."],
    ["doubt", "He doubts it", "He doubts the rule", "He sees a limit to how long they can control what other people call their child."],
    ["silence", "She pauses", "How much can they do?", "She falls silent before asking a larger question. How much of anything can the two of them control?"],
  ];
  const replies = [
    ["A name and an hour", "The mother asks him to consider Jennifer. His answer gives a time instead of an opinion."],
    ["An excuse falls away", "He reminds her of the hour. She knows it already and the conversation continues."],
    ["Another question", "After her short reply he sighs, then asks about the baby."],
    ["A quick answer", "The father’s doubt about a girl draws an unhesitating reply."],
    ["A smaller name", "Once she confirms her prediction, his concern shifts from Jennifer to Jenny."],
    ["Agreement and a rule", "He says what he dislikes. She goes further and proposes what they should do."],
    ["The limit of a ban", "She imagines the two of them making a rule. He imagines a time when it may fail."],
    ["A wider doubt", "He questions their power over a nickname. After the silence, she questions their power over anything."],
  ];
  turns.forEach(([id, title, label, note], i) => {
    const father = i % 2, x = father ? 432 : 288, y = 242 + i * 43, tint = father ? "gold" : "teal";
    left({ mark: "dot", at: [x, y], r: 10, shape: i === 8 ? "ring" : father ? "diamond" : "circle",
      label: (i + 1) + " · " + title, side: father ? "right" : "left", size: 23, tint,
      ...speech(id, label, "¶" + (i + 1), note) });
    if (i) {
      const [previous] = turns[i - 1], [change, reply] = replies[i - 1];
      left({ mark: "link", from: previous, to: id, arrow: "end", weight: 2.8,
        tint: father ? "teal" : "gold",
        ...speech(previous + "-reply", change, "¶¶" + i + "–" + (i + 1), reply) });
    }
  });
  left(...bedside(360, 740, "teal",
      speech("touch", "The reach across the bed", "¶10 · words 65–84",
        "For one paragraph neither parent speaks. The narrator names James Lowell, shows his wife’s pregnancy and lets a hand answer her question.")),
    text(359, 626, "10 · Neither speaks", 24, "caption"),
    text(145, 689, "James Lowell", 25), text(145, 720, "reaches for her", 21, "caption"),
    text(565, 689, "His wife", 25), text(565, 720, "pregnant, unnamed", 21, "caption"),
    { mark: "card", shape: "plain", box: [106, 795, 508, 58], title: "11 · He offers help", size: 41,
      ...speech("help", "A future for Jennifer", "¶11 · words 85–100",
        "James can speak about his daughter’s future. He wants her to decide it for herself. Nothing here tells us how she will respond.") },
    { mark: "link", from: "touch", to: "help", weight: 3, tint: "teal", arrow: "end",
      ...speech("answer", "Touch before the answer", "¶¶10–11",
        "His hand finds hers before he gives a quiet answer. The two parents can still offer help.") },
    text(360, 890, "The unborn child has no speaking turn.", 26, "caption"),
  );

  right(text(1132, 96, west, 41), text(1132, 138, "Where does the crying come from?", 26, "caption"),
    text(1041, 201, "Two images of time", 22, "heading"));
  // The river and scattered stars are comparisons, never a measured skyline.
  const ripple = (x, y) => smooth(times(7, i => [x + i * 37, y + (i % 2 ? -12 : 12)]), 6);
  right(...[-10, 0, 10].map((dy, i) => ({
    ...outline(ripple(775, 260 + dy), "blue", i === 1 ? 4 : 1.6),
    ...(i === 1 ? dream("current", "Passing time", "¶2 · word 34",
      "The current offers one way to imagine time. This first river is a comparison.") : {}),
  })), text(886, 333, "A river flows past", 25));
  for (const [u, v, r] of [[1094, 271, 11], [1129, 235, 8], [1174, 282, 13], [1211, 251, 25], [1268, 274, 8], [1311, 243, 13]]) {
    const tips = ring(u, v, r * 0.72, r, 8), core = ring(u, v, r * 0.23, r * 0.23, 8);
    const rays = tips.map((point, i) => i % 2 ? core[i] : point);
    right({ ...outline([...rays, rays[0]], "gold", 2.2, "gold"),
      ...(r === 25 ? dream("moments", "Time among the stars", "¶2 · words 42–48",
        "Stars suggest many accessible points of time. The next sentence lets the dreamer return to separate moments.") : {}) });
  }
  right(text(1203, 333, "A moment returns", 25),
    { mark: "card", box: [772, 379, 236, 51], shape: "plain", title: "A river nearby", size: 31,
      ...dream("actual-river", "Living by the water", "¶2 · word 39",
        "A parenthesis places the household beside a river. The second mention briefly takes the reader out of the comparison.") },
    text(890, 463, "Beside the house", 22, "caption"),
    { mark: "card", box: [1095, 379, 229, 51], shape: "plain", title: "Sarantium", size: 31,
      ...dream("city", "Sarantium in memory", "¶2 · words 49–60",
        "The city enters the bedroom through a remembered love. No journey back to Sarantium takes place.") },
    text(1210, 463, "In memory", 22, "caption"),
    ...bedside(902, 653, "blue",
      dream("sleeper", "The sleeper", "¶¶1–2 · words 6, 10, 54 and 60",
        "One love shares the bed. Another returns in a dream. The narration can hold those two experiences together.")),
    { mark: "link", from: "sleeper", to: "city", via: [[1050, 496]], bend: "arc", tint: "violet", line: "dashed", weight: 3,
      ...dream("recollection", "Two moments at once", "¶2 · words 49–70",
        "She can be beside her present companion and experience a moment with her absent love at the same time.") },
    text(898, 542, "At the bedside", 24),
    { mark: "dot", at: [1268, 621], r: 12, tint: "red",
      ...dream("hall", "Down the hallway", "¶3 · words 95–100",
        "The daughter has a place apart from the woman. She is down the hall and needs her mother.") },
    text(1230, 548, "Down the hall", 25),
    { mark: "link", from: "hall", to: "sleeper", arrow: "end", tint: "red", weight: 4,
      ...dream("call", "The sound reaches her", "¶3 · words 76–100",
        "Crying wakes the woman. The paragraph distinguishes two cries before it places a daughter down the hall. It gives no order in which she hears them.") },
    ...[44, 79, 114, 149].flatMap(r => [-1, 1].map(sign =>
      outline(arc(1268, 621, r, r * 0.6, 180 + sign * 15, 180 + sign * 50, 10), "red", 2))),
    { mark: "card", shape: "box", line: "dotted", tint: "violet", weight: 2.5, box: [760, 733, 281, 78],
      title: "A cry within", size: 32,
      ...dream("inward", "Grief or pregnancy?", "¶3 · words 84–91",
        "A child within her grieves. The words can suggest pregnancy or give a voice to her own grief. They leave the question open.") },
    { mark: "link", from: "inward", to: "sleeper", line: "dotted", weight: 3, tint: "violet",
      ...dream("uncertain", "An inward voice", "¶3 · words 80–91 · 2014 announcement, donor terms",
        "Kay hints at a shared theme. The pregnancy in A Name invites the same reading here, but Aliana’s inward cry could also express grief.", [0, 1]) },
    { mark: "card", shape: "round", tint: "red", weight: 2.5, box: [1070, 733, 269, 78],
      title: "Her daughter", size: 32,
      ...dream("needed", "A demand in the present", "¶3 · words 95–100",
        "The last words turn the mother toward a need outside herself. The story leaves her response unwritten.") },
    { mark: "link", from: "needed", to: "hall", weight: 2.5, tint: "red",
      ...dream("one-child", "One certain daughter", "¶3 · words 92–100",
        "After the dash, the daughter has both a location and a need. She is the one child we can place with certainty.") },
    text(901, 851, "Grief or pregnancy?", 22, "caption"), text(1204, 851, "She needs her mother", 22, "caption"),
    text(1049, 900, "A child calls in the present.", 27),
  );
  return view("-bedsides", "Two bedsides", "Speech, touch and a cry",
    "The numbers follow paragraphs of A Name. The exchange pauses for a gesture. In Aliana in the West, follow the solid arrow from the hall. Dashes carry a memory and dots leave the inward cry open to two readings. The beds stand for listening positions. No distance or duration is known. The pictures of river and stars show the dreamer’s comparisons.", spec);
}

const sheets = [words(), bedsides()];
for (const sheet of sheets) {
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) continue;
  const { bytes, limit } = writeSheet(process.argv[2] || path.join("data", sheet.id), sheet);
  console.log(sheet.id, bytes, "/", limit);
}
