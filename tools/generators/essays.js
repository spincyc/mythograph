// node tools/generators/essays.js [data/essays]
// Paragraphs follow the numbered archive blocks (including the introductory
// notice) and the two text digests in research/kay/essays.json.
const path = require("node:path");
const { arc, ring, round, smooth, turned } = require("../kit/shapes");
const { writeSheet } = require("../kit/write");

const book = "Guy Gavriel Kay’s essays, afterwords and journals";
const sources = [
  "https://brightweavings.com/tiganaafterword/",
  "https://brightweavings.com/bibliography-for-tigana/",
  "https://brightweavings.com/books/last-light-of-the-sun-tour-journal/",
  "https://brightweavings.com/books/under-heaven-tour-journal/",
];
const spec = [];
function text(x, y, text, size, style = "label", tint) {
  spec.push({ mark: "text", at: [x, y], text, style, size, tint });
}
function trace(points, weight, tint = "ink", fill) {
  spec.push({ mark: "shape", points: (fill ? [...points, points[0]] : points).map(p => p.map(round)), weight, tint, fill });
}
function claim(id, name, locator, refs, note) {
  return { id, name, locator, refs, note, books: [book] };
}

// Two leaves of an imaginary edition. Keep the fold open at the two
// threads, so a name stays legible as the reader follows it across.
for (const sign of [-1, 1]) {
  const curve = (height, pts) => smooth(pts.map(([x, y]) => [700 + sign * x, height + y]), 40);
  for (const offset of [0, 7, 14]) {
    const end = 638 + offset;
    trace([...curve(762 + offset, [[0, 36], [151, 0], [380, -18], [end, 0]]),
      [700 + sign * end, 168 + offset]], offset ? 1.5 : 2.5, offset ? "gold" : "ink");
  }
  trace(curve(165, [[0, 36], [155, 0], [380, -18], [638, 3]]), 2.5);
  for (const x of [700 + 4 * sign, 700 + 9 * sign]) {
    trace([[x, 201], [x, 420]], 1.2, "gold");
    trace([[x, 674], [x, 796]], 1.2, "gold");
  }
}

// The olive and the vine are marginal drawings of the two cultivated
// landscapes Kay wants for the Palm (afterword, paragraph 10).
function olive(x, y) {
  trace(smooth([[x - 45, y + 58], [x - 20, y + 22], [x + 21, y - 15], [x + 47, y - 59]]), 3, "green");
  for (const [dx, dy, angle, length] of [
    [-37, 46, -104, 54], [-31, 36, 11, 64], [-15, 17, -93, 66], [-5, 9, 6, 67],
    [11, -7, -110, 49], [26, -23, -12, 54], [37, -39, -94, 43], [42, -49, -41, 39],
  ]) {
    const a = x + dx, b = y + dy;
    const leaf = [[a, b], [a + length * 0.45, b - 7], [a + length, b - 3], [a + length * 0.5, b + 6]];
    trace(smooth(turned(leaf, angle, a, b), 6, true), 1.6, "green", "green");
    trace(turned([[a, b], [a + length * 0.89, b - 2]], angle, a, b), 1, "green");
  }
  for (const [dx, dy] of [[-28, 52], [-2, 31], [13, 23], [44, -13]]) {
    const a = x + dx, b = y + dy;
    trace([[a - 5, b - 18], [a, b]], 1.2, "green");
    trace(turned(ring(a, b, 7, 12), 24, a, b), 2.4, "green", "gold");
  }
}
function grapes(x, y) {
  trace(smooth([[x + 47, y - 68], [x + 17, y - 60], [x, y - 39], [x + 2, y - 17]]), 3, "green");
  trace(smooth([[x + 12, y - 54], [x + 44, y - 48], [x + 63, y - 24],
    ...arc(x + 52, y - 25, 11, 11, 0, 260), [x + 55, y - 24]], 4), 1.8, "green");
  const leaf = [[5,-43],[-32,-65],[-26,-51],[-60,-58],[-52,-41],[-70,-24],[-50,-22],[-46,-12],[-27,-30],[-30,-20],[5,-43]];
  trace(leaf.map(([a, b]) => [a + x, b + y]), 2, "green", "green");
  trace([[x, y - 43], [x - 38, y - 41], [x - 57, y - 31]], 1.4, "green");
  for (let row = 0; row < 5; row++) {
    for (let j = 0; j < 5 - row; j++) {
      const a = x + 5 + (j + row * 0.5 - 2) * 19, b = y - 14 + row * 17 + (j % 2) * 3;
      trace(ring(a, b, 11), 1.8, "violet", "violet");
      trace(arc(a, b, 7, 7, 200, 268, 4), 1.3, "violet");
    }
  }
}
olive(566, 274);
grapes(827, 272);

const left = 286, right = 1114;
text(left, 83, "Afterword", 52);
text(left, 121, "Signed in Toronto, 1999", 26, "caption");
text(right, 83, "Bibliography", 52);
text(right, 121, "Kay’s personal selection", 26, "caption");
function passage(side, y, id, name, title, caption, blocks, note, tint) {
  const first = side === left, lead = tint === "red", size = lead ? 51 : tint ? 37 : 32;
  const h = lead ? 67 : 44;
  spec.push({ mark: "card", box: [side - 190, y - h / 2, 380, h], title, size,
    shape: lead ? "page" : "plain", ...(lead && { tint, weight: 3.5 }),
    ...claim(id, name, (first ? "Tigana Afterword" : "Bibliography for Tigana") + " · " + blocks, [first ? 0 : 1], note) });
  text(side, y + (lead ? 61 : 36), caption, 23, "caption", tint);
}
passage(left, 195, "cabin", "A figure in the window", "A hunting cabin", "5 · An unexpected visitor", "¶5",
  "Kay can picture someone in the window before he knows who it is. The cabin belongs to the story he imagines.");
passage(left, 276, "photo", "A figure disappears", "Two photographs", "6–7 · One man goes missing", "¶¶6–7",
  "Kay remembers two versions of a photograph. In the second, a plant may have taken a man’s place. The detail is uncertain. What stayed with him was the erasure.");
passage(left, 370, "friel", "Friel in the afterword", "Translations", "8–9 · Friel and the Gaelic names", "¶¶8–9",
  "Kay recalls English surveyors replacing Gaelic place names. In Tigana he uses magic to strip a people of its name and its history.", "red");
passage(left, 477, "palm", "Italy becomes the Palm", "Italy and the Palm", "10 · Olive groves and vineyards", "¶10",
  "Rival cities invite foreign troops into Italy. For his invented peninsula Kay wants the rivalries and also the look of cultivated land.", "green");
passage(left, 567, "kundera", "Kundera in the afterword", "Milan Kundera", "11 · Rebellion in private", "¶11",
  "After the Palm comes Kundera. Kay imagines how the damage conquest does to self-respect might reach lovers in bed.", "blue");
passage(left, 677, "memory", "Kay qualifies his account", "Can memory be trusted?", "15–17 · Kay qualifies his account", "¶¶15–17",
  "Kay ends by admitting a preference for this version of events. Its order cannot settle which idea came first.");

passage(right, 195, "italy", "Rival cities in Italy", "Renaissance Italy", "2–4 · Cities open to invasion", "¶¶2–4",
  "Kay draws on Lauro Martines for the vulnerability that comes with rivalry. His other histories of warfare supply atmosphere more often than exact detail.", "green");
passage(right, 277, "commerce", "The merchants’ diaries", "Florentine merchants", "5–6 · Lives outside the palaces", "¶¶5–6",
  "A pair of diaries in Gene Brucker’s work lets Kay look beyond the lives of the famous to everyday trade.");
passage(right, 358, "braudel", "Braudel on ordinary life", "Fernand Braudel", "7 · How people lived", "¶7",
  "Kay delights in the illustrations and fine detail he finds alongside the sweep of Braudel’s history of commerce.");
passage(right, 439, "walkers", "Where the Night Walkers enter", "Night Battles", "8 · The Night Walkers", "¶8",
  "Kay credits his last historical source with bringing the Night Walkers into a novel he otherwise meant to keep on a human scale.");
passage(right, 537, "novels", "Kundera in the bibliography", "Milan Kundera", "9 · Conquest and self-respect", "¶9",
  "Three early works draw Kay from the effects of conquest on intimate life to the connections between language, history and identity.", "blue");
passage(right, 668, "return", "Friel at the end of the list", "Translations", "10 · Friel’s play, seen then read", "¶10",
  "Kay cannot say why he thought of the play again. He gives it the greatest credit for the magic that erases Tigana’s name.", "red");

// Follow the shared sources, without arrows. Only the relative order
// on each page matters. The crossing is the reversal of the two writers.
spec.push({
  mark: "link", from: "kundera", to: "novels", bend: "arc", via: [[520, 567], [677, 620], [880, 537]],
  line: "dashed", weight: 4.5, tint: "blue", label: "Intimacy", labelAt: 0.25, size: 32,
  ...claim("private", "Conquest at home", "Afterword ¶11 · Bibliography ¶9", [0, 1],
    "Kundera links conquest to private life in both accounts. Here the novelist follows Friel on the left and precedes him on the right."),
}, {
  mark: "link", from: "friel", to: "return", bend: "arc", via: [[505, 370], [648, 455], [752, 583], [895, 668]],
  line: "double", weight: 5.5, tint: "red", label: "A name erased", size: 43,
  ...claim("erasure", "The name of Tigana", "Afterword ¶¶8–9 · Bibliography ¶10", [0, 1],
    "In the afterword Kay moves from a missing face to Friel’s altered place names. Only at the very end of the bibliography does he single out the play as the strongest impulse behind his spell."),
});

text(700, 857, "Tour journals", 24, "heading");
text(700, 895, "Both open with a farewell", 27, "caption");
for (const [x, title, date, start, id, ref, note] of [
  [left, "The Last Light of the Sun", "19 March 2004", "25 February 2004", "last-light", 2,
    "The first post on the page thanks readers for their company. At the bottom Kay starts out by wondering how a tour might reach people who could never attend."],
  [right, "Under Heaven", "1 July 2010", "14 September 2009", "under-heaven", 3,
    "At the top Kay signs off on his return from China. At the bottom he still has to finish a revision before the manuscript can go to his copy editor."],
]) {
  spec.push({ mark: "card", shape: "plain", box: [x - 214, 827, 428, 46], title, size: 32,
    ...claim(id, title + " journal", "Top · " + date + " / Bottom · " + start, [ref], note) });
  text(x, 895, date, 25, "caption");
}

const view = {
  id: "essays", companion: "essays", name: "Friel changes places", title: "Two accounts of Tigana",
  author: "Guy Gavriel Kay", category: "Fantasy", preview: [0, 0, 1400, 960], sources,
  note: "Read down each page. The numbers count paragraphs in the BrightWeavings texts, including the introductory notice with the opening paragraph of the afterword. Follow the double line for Friel and the broken line for Kundera. The olive and vine come from Kay’s description of the Palm. Below, two tour journals put their last posts first.",
  books: [{ title: book, routes: [], sources,
    limits: "This comparison follows Kay’s 1999 anniversary afterword and selective bibliography for Tigana as published on BrightWeavings. Neither gives a timetable of composition. Only the first and last posts of two tour journals appear in the margin." }],
  geography: { chart: "diagram", archetype: "board", cartouche: [700, 103], subtitle: "Read each page from top to bottom", spec },
};
const result = writeSheet(process.argv[2] || path.resolve(__dirname, "../../data/essays"), view);
console.log(result.spec, result.bytes, "bytes of", result.limit);
