// node tools/generators/genji.js [data/genji[-kin|-gardens]]
// Direct links use paragraph numbers specific to the Reiwa edition.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit } = require("../build");
const { sources: editions } = require("../../data/plates/asia.json")["tale-of-genji"];
const title = "The Tale of Genji";
const autumn = "https://kotenlibrary.jp/en/genji/21-otome/s18/";
const garden = "https://kotenlibrary.jp/en/genji/21-otome/s17/";
const unique = items => [...new Set(items)];
const rounded = pts => pts.map(([x, y]) => [K.round(x), K.round(y)]);
function source(key) {
  if (key === garden || key === autumn) return key;
  const number = String(key), paragraph = number.length === 8;
  const chapter = paragraph ? number.slice(0, 2) : number;
  const [, url] = editions.find(([, url]) => url.endsWith("/volume_" + chapter + "/"));
  return paragraph ? url + "#" + number : url;
}
function view(suffix, name, note, limits, geography) {
  const sources = [], cite = (locator, keys, note) => {
    const refs = [].concat(keys).map(key => {
      const url = source(key);
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    });
    return { locator, refs, note };
  };
  const book = { title, sources, limits, routes: [] };
  const sheet = {
    id: "genji" + suffix, companion: "genji", title, author: "Murasaki Shikibu", category: "Classical & mythic",
    preview: [0, 0, 1400, 960], name, note, geography, sources, books: [book],
  };
  return { sheet, book, cite };
}

// A single needle fan can be drawn both on the artificial branch and on the
// living pines at the dividing fence. Keep its arcs open at the base.
function fan(x, y, r, turn, n = 9) {
  return K.group(K.times(n, i => {
    const angle = turn + (i / (n - 1) - .5) * 138;
    const tip = K.turned([[x, y - r * (i % 2 ? .88 : 1)]], angle, x, y)[0];
    return K.line([[x, y], tip], 1.9);
  }));
}
function exchange() {
  const spec = [];
  const { sheet, cite } = view("", "The warbler’s reply",
    "Who can prompt a reply, and who can withhold one? Read down the two households at Rokujō. The pine goes one way and a poem comes back. Select the bird to follow the warbler through three verses. The hollow circle keeps Genji’s spoken intervention in sight. At Ono the letter goes only one way.",
    "The arrows follow messages. The dotted threads around the bird compare words. The bird and artificial pine are imagined from chapter 23. Paragraph numbers follow the Reiwa edition. No one traces Ukifune’s path from her disappearance to the tree.",
    { chart: "diagram", archetype: "board", cartouche: [222, 109], subtitle: "Who can withhold an answer?", spec });
  const mark = (id, name, ...args) => ({ id, name, books: [title], ...cite(...args) });
  const text = (at, text, size, style = "label", tint) => spec.push({ mark: "text", at, text, size, style, tint });
  const rule = (points, tint, weight = 1, line = "solid") => spec.push({ mark: "rule", points: rounded(points), tint, weight, line });
  const shape = (pts, tint, fill, weight = 1.6, claim) =>
    spec.push({ mark: "shape", points: rounded([...pts, pts[0]]), tint, fill, weight, ...claim });
  const card = (x, y, width, title, text, tint, claim, shape = "page", size = 25) =>
    spec.push({ mark: "card", box: [x - width / 2, y - 39, width, 78], title, text, size, tint, shape, weight: 2, ...claim });
  const link = (from, to, tint, claim, options) =>
    spec.push({ mark: "link", from, to, arrow: "end", weight: 4, tint, ...options, ...claim });

  rule([[849, 48], [849, 912]], "gold", 2, "double");
  text([619, 76], "23 · New Year at Rokujō", 17, "heading", "teal");
  text([619, 122], "A mother waits for a song", 30);
  text([619, 157], "Genji has kept them apart for years", 20, "caption");
  const winter = 182, spring = 663, start = 313, finish = 651;
  for (const [x, label] of [[winter, "Winter quarter"], [spring, "Spring quarter"]]) {
    text([x, 228], label, 17, "heading");
    rule([[x - 122, 244], [x + 122, 244]], "gold");
  }
  const pine = "Chapter 23 · 23010201–02", prompt = "Chapter 23 · 23010205–06";
  const answer = "Chapter 23 · 23010207", echo = "Chapter 23 · 23010501–04";
  card(winter, start, 250, "The Akashi lady", "She asks for the first call", "teal",
    mark("send", "The mother’s verse", pine, [23010201, 23010202],
      "A warbler perches on an artificial pine sent with the New Year delicacies. The Akashi lady asks to hear the bird sing. The voice she longs for is her daughter’s."));
  card(spring, start, 250, "Her daughter", "Murasaki raises her", "teal",
    mark("receive", "The gift reaches Spring", "Chapters 19, 23 · 23010201", [19, 23010201],
      "Murasaki took charge of the girl after she left her mother at Ōi. When Genji comes to his daughter’s rooms he finds a pine from the mother in Winter."), "plain");
  link("send", "receive", "teal", mark("pine", "The pine crosses to Spring", pine, 23010201,
    "The young attendants pull up little pines outdoors. A crafted branch comes from the Akashi lady."), { label: "An artificial pine", side: "above", size: 20 });

  // The focus target is the body of the warbler itself. Its flight feathers,
  // folded wing and eye follow the same local outline at every zoom.
  const bough = [[72, 551], [152, 504], [221, 503], [283, 481], [343, 495], [416, 467], [514, 473]];
  shape(K.ribbon(K.smooth(bough, 15), 18, 2), "ink", "gold");
  for (const [x, y, dx, dy, r] of [
    [134, 515, -16, -59, 53], [166, 503, 30, -55, 63], [220, 503, 50, -64, 55],
    [198, 500, 12, 56, 37], [253, 490, 56, 38, 48], [420, 469, 64, -10, 33], [448, 470, 48, 30, 40],
  ]) {
    rule([[x, y], [x + dx * .6, y + dy * .36], [x + dx, y + dy]], "ink", 3);
    for (const l of fan(x + dx, y + dy, r, dy < 0 ? dx * .7 : 137, 13).lines) rule(l.points, "teal", 2.6);
  }
  const bird = (pts, ...opts) => shape(pts.map(([x, y]) => [x + 381, y + 418]), ...opts);
  bird([[-32, 4], [-110, 12], [-128, 4], [-115, 27], [-47, 22]], "teal", "green");
  for (const x of [367, 387]) rule([[x, 447], [x - 2, 462], [x + 7, 479], [x + 13, 478]], "ink", 2.5);
  bird([[52, -25], [83, -35], [51, -35]], "ink", "gold");
  bird(K.smooth([[-68, 16], [-23, -9], [18, -28], [30, -46], [50, -49], [61, -37], [55, -21],
    [48, 13], [24, 32], [-7, 34], [-39, 23]], 6, true), "teal", "gold", 3,
    mark("warbler", "The warbler in three poems", "Chapter 23 · 23010202, 23010205, 23010207, 23010503",
      [23010202, 23010205, 23010207, 23010503],
      "The character 鴬 links the Akashi lady’s request, her daughter’s answer and a verse the mother writes for herself. Genji’s spoken prompt comes between the first two poems."));
  bird([[-61, 16], [-22, -5], [20, -9], [-3, 15], [-29, 20]], "teal", "green", 2);
  bird(K.ring(44, -34, 4), "ink", "ink", 3);
  for (const s of [0, 6, 12]) rule([[338 + s, 433], [361 + s, 425], [380 + s, 415]], "teal", 1.3);

  spec.push({ mark: "dot", at: [spring, 466], r: 16, shape: "ring", tint: "gold",
    ...mark("prompt", "Genji prompts the reply", prompt, [23010205, 23010206],
      "Genji asks the child to answer in her own hand and brings writing materials. He feels the weight of the years he has kept mother and daughter apart.") });
  text([spring, 426], "Genji intervenes", 25);
  text([spring, 523], "He asks her to write herself", 20, "caption");
  text([spring, 552], "and brings ink and brush", 20, "caption");
  card(spring, finish, 270, "The child answers", "She remembers the pine’s roots", "red",
    mark("reply", "The daughter’s verse", answer, 23010207,
      "The warbler has left the nest but remembers the roots of its pine. In the poem the word for pine also suggests waiting. The child answers her mother in the mother’s own images."));
  card(winter, finish, 250, "Her mother reads", "The old nest hears a voice", "red",
    mark("read", "A reply reaches Winter", echo, 23010502,
      "Genji visits the Akashi lady at dusk. He finds scraps of writing among her things. She has been copying old poems in her delight at receiving the answer."), "plain");
  link("reply", "read", "red", mark("roots", "The verse returns to Winter", "Chapter 23 · 23010207, 23010502", [23010207, 23010502],
    "The mother asked for the warbler’s voice and the daughter has answered in that voice."), { label: "The first call", side: "below", size: 21 });
  card(winter, 808, 268, "A private echo", "The bird calls at its old nest", "teal",
    mark("echo", "The mother’s own verse", echo, 23010503,
      "Among the borrowed words Genji finds a poem by the Akashi lady herself. The warbler visits its old nest. The mother writes this verse for herself. No second message goes out."));
  text([594, 787], "The warbler sings again", 30, "label", "teal");
  text([594, 828], "Only on the mother’s papers", 22, "caption");
  text([427, 903], "Select the bird for three poems", 18, "caption");
  for (const [to, name, locator, key] of [
    ["send", "The warbler requested", pine, 23010202], ["prompt", "A spoken request", prompt, 23010205],
    ["reply", "The warbler answers", answer, 23010207], ["echo", "A warbler among the blossoms", echo, 23010503],
  ]) link("warbler", to, to === "prompt" ? "gold" : "teal",
    mark("trace-" + to, name, locator, key, to === "prompt" ? "Genji prompts the child in prose." : "The warbler appears in this verse."),
    { onFocus: "warbler", line: "dotted", arrow: "none", weight: 2.5, ...(to === "echo" && { via: [[354, 711]] }) });

  const right = 1110;
  text([right, 76], "52–54 · Uji and Ono", 17, "heading", "red");
  text([right, 122], "A messenger waits", 30);
  card(981, 213, 184, "At Uji", "They mourn Ukifune", "ink",
    mark("missing", "Ukifune disappears", "Chapter 52 · aftermath", 52,
      "Ukifune has vanished. Those left behind believe her dead. Their grief tells us what they believe happened."), "plain");
  card(1240, 213, 216, "By a tree", "A monk finds her alive", "teal",
    mark("found", "A light among the roots", "Chapter 53 · 53010209, later care at Ono", [53010209, 53],
      "A monk with a light comes closer and sees a woman weeping against the roots. She later receives care at Ono. Her survival leaves the interval after her disappearance unexplained."), "plain");
  for (const x of [1096, 1109]) rule([[x, 232], [x + 14, 194]], "gold", 2.8);
  text([right, 280], "How she reached the tree remains unknown", 20, "caption");
  rule([[902, 319], [1318, 319]], "gold");
  text([right, 367], "54 · At Ono", 17, "heading");
  card(right, 463, 280, "Kaoru’s letter", "Kogimi brings it to Ukifune", "teal",
    mark("letter", "Kogimi carries the letter", "Chapter 54 · 54020412–18", [54020412, 54020414],
      "Kogimi wants to take an answer back. A nun opens the letter and shows it to Ukifune. The familiar hand and the smell of the paper belong to Kaoru."));
  card(right, 698, 255, "Ukifune refuses", "She sends no reply", "red",
    mark("refusal", "Ukifune’s refusal", "Chapter 54 · 54020505–06, 54020602–08", [54020505, 54020602, 54020608],
      "Ukifune hands the open letter back to the nun. Kogimi leaves with no reply. Her future stays open."), "box", 27);
  link("letter", "refusal", "teal", mark("wait", "The boy waits", "Chapter 54 · 54020412, 54020602", [54020412, 54020602],
    "Kogimi asks to be sent back with an answer, however short."), { label: "He asks for one word", side: "on", size: 19 });
  rule([[983, 752], [1237, 752]], "red", 5);
  card(right, 843, 406, "Kaoru can only guess", "He wonders if someone has hidden her", "ink",
    mark("guess", "Kaoru’s conjecture", "Chapter 54 · 54020608", 54020608,
      "When the boy comes back, Kaoru imagines someone concealing Ukifune as he once did. His suspicion cannot tell us who is with her."), "plain", 23);
  return sheet;
}

// Public fatherhood survives each private disclosure. A bond names the
// publicly recognised father. Only the secret line belongs to the overlay.
function family() {
  const { sheet, cite } = view("-kin", "Whose child?",
    "Read the two outer households together. Genji is the father named in private on the left and the father named in public on the right. Hide the secret ties to see the public lines of descent. Between them, his daughter can name her mother and still grow up in another woman’s care.",
    "This selection follows three children. The long dashes mark public fatherhood. The question marks indicate a secret revealed to the child. The diamond marks fostering. The quarters name the women’s later homes. Vertical spacing carries no measure of age.",
    { chart: "genealogy" });
  const rows = [181, 354, 478, 657];
  const t = tree({ rows });
  const positions = new Map();
  function put(id, name, row, x, house, epithet, locator, keys, note, major = false) {
    positions.set(id, x);
    t.person(id, row, name, epithet, {
      house, major, solid: major, w: major ? 225 : 181, h: major ? 78 : 67, size: major ? 18 : 17,
      ...cite(locator, keys, note),
    });
  }
  put("emperor", "The emperor", 0, 254, "palace", "Genji’s father", "Chapters 1, 19 · the imperial household", [1, 19],
    "Genji is the emperor’s son by the Kiritsubo lady. The court also knows Reizei as the emperor’s son.");
  put("kiritsubo", "Kiritsubo lady", 0, 700, "palace", "Genji’s mother", "Chapter 1 · Kiritsubo’s child", 1,
    "The emperor favours Genji’s mother. After her death the new consort Fujitsubo reminds him of her.");
  put("fujitsubo", "Fujitsubo", 1, 186, "palace", "Reizei’s mother", "Chapters 7, 19 · resemblance and disclosure", [7, 19],
    "Reizei is her child. His likeness to Genji endangers the secret of his birth.");
  put("genji", "Genji", 1, 700, "palace", "Father in both stories", "Chapters 19, 23, 36 · three children", [19, 23010205, 36],
    "He is Reizei’s father in secret. He urges his daughter to answer her mother. His household later receives Kaoru as his son.", true);
  put("akashi", "Akashi lady", 2, 548, "winter", "Mother in Winter", "Chapters 18–19, 23 · 23010202", [18, 19, 23010202],
    "She lives with her daughter at Ōi until the child goes to Murasaki. Years later the Akashi lady asks her to sing like a warbler.");
  put("murasaki", "Murasaki", 2, 823, "spring", "Foster mother in Spring", "Chapters 19, 23 · separation and New Year", [19, 23010102],
    "Murasaki receives the little girl at Nijō. Years later at Rokujō, the pine from the Akashi lady reaches the Spring quarter.");
  put("princess", "Third Princess", 2, 1070, "house", "Kaoru’s mother", "Chapters 34–36 · the princess and her son", [34, 35, 36],
    "Suzaku’s daughter marries Genji. Her encounter with Kashiwagi becomes the secret of her son’s birth.");
  put("kashiwagi", "Kashiwagi", 2, 1268, "house", "A trembling hand", "Chapters 35, 45 · the old letters", [35, 45],
    "Ben’s account connects Kashiwagi to the Third Princess. In the papers Kaoru reads later, the replies on coloured paper stand apart from the shaky script of Kashiwagi’s last illness.");
  put("reizei", "Reizei", 3, 235, "palace", "The emperor’s son in public", "Chapter 19 · the disclosure", 19,
    "Reizei learns that his father is Genji. The emperor the court has known as his father is also Genji’s own father.", true);
  put("daughter", "Akashi daughter", 3, 700, "spring", "The warbler answers", "Chapters 19, 23 · 23010207", [19, 23010207],
    "The daughter of Genji and the Akashi lady grows up with Murasaki. Her first call answers her mother from across the estate.", true);
  put("kaoru", "Kaoru", 3, 1165, "house", "Genji’s son in public", "Chapters 36, 45 · birth and letters", [36, 45],
    "Ben tells him at Uji that Kashiwagi is his father. Only later does he read the letters.", true);

  const link = (a, b, kind, note, label, via) => t.link(a, b, kind, {
    note, label, via, ...(label && { pinLabel: true }), ...(kind === "secret-parent" && { layer: "overlay" }),
  });
  link("emperor", "genji", "parent", "Chapter 1 · The emperor is Genji’s father.", undefined, [[430, 354]]);
  link("kiritsubo", "genji", "parent", "Chapter 1 · The Kiritsubo lady bears Genji.");
  link("emperor", "reizei", "bond", "Chapter 19 · The court knows Reizei as the emperor’s son.", "Public father", [[50, rows[0]], [50, rows[3]]]);
  link("fujitsubo", "reizei", "parent", "Chapter 19 · Fujitsubo is Reizei’s mother.");
  link("genji", "reizei", "secret-parent", "Chapter 19 · Reizei learns that Genji is his father.", "Private disclosure", [[387, 415]]);
  link("genji", "daughter", "parent", "Chapters 19, 23 · Genji asks his daughter to write.");
  link("akashi", "daughter", "parent", "Chapters 19, 23 · Her daughter remembers the roots of the pine.");
  link("murasaki", "daughter", "foster", "Chapter 19 · Murasaki raises the Akashi lady’s daughter.", "Raises her");
  link("genji", "kaoru", "bond", "Chapters 36, 45 · The household accepts Kaoru as Genji’s son.", "Public father", [[947, 359], [947, 576]]);
  link("princess", "kaoru", "parent", "Chapters 36, 45 · The Third Princess bears Kaoru.");
  link("kashiwagi", "kaoru", "secret-parent", "Chapter 45 · Ben and the letters identify Kashiwagi as Kaoru’s father.", "The letters");
  const { nodes, edges } = t.layout();
  for (const node of nodes) {
    node.at[0] = positions.get(node.id);
    // The princess is Suzaku’s daughter. Her son belongs one generation below the Akashi girl.
    if (node.id === "fujitsubo") node.generation = 0;
    if (["akashi", "murasaki", "reizei", "daughter"].includes(node.id)) node.generation--;
  }
  const word = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const vignettes = [{
    name: "Genji’s two roles", ...cite("Chapters 1, 19, 36, 45", [1, 19, 36, 45], "The old emperor fathers Genji, who fathers Reizei in secret. Kaoru has a different secret."),
    marks: [
      word(700, 73, "Whose child?", 37), word(1113, 163, "Two fathers for each boy", 26),
      word(1113, 199, "One named at court, one in private", 19, true),
    ],
  }];
  for (const [x, name, locator, keys, lines] of [
    [235, "A secret at court", "Chapter 19 · Reizei’s father", 19, ["Reizei’s two fathers are", "themselves father and son."]],
    [700, "Care and kinship", "Chapters 19, 23 · the reply", [19, 23010207], ["Her mother sends the pine.", "Her foster mother raises her."]],
    [1165, "A secret at Uji", "Chapter 45 · Ben’s account", 45, ["First Ben tells him.", "Later he reads the letters."]],
  ]) vignettes.push({
    name, ...cite(locator, keys, lines.join(" ")),
    marks: [word(x, 764, name, 26), word(x, 803, lines[0], 21, true), word(x, 832, lines[1], 21, true)],
  });
  Object.assign(sheet.geography, {
    nodes, edges, vignettes, houses: [
      { id: "palace", name: "Imperial court", color: "#674575" },
      { id: "spring", name: "Spring quarter", color: "#176961" },
      { id: "winter", name: "Winter quarter", color: "#375a83" },
      { id: "house", name: "Kaoru’s family", color: "#993f33" },
    ],
  });
  return sheet;
}

// Chapter 21 fixes the four corners. The reader follows two exchanges at
// different dates, with Spring at the receiving end of both invitations.
const fir = "#21554a", blue = "#39485e", ochre = "#c48b3b", red = "#a23732", ivory = "#fff2cc";
const fill = (points, tint, kind = "metal", hatch) => K.shape(points, kind, tint, hatch);
const bar = (x, y, w, h, tint, kind, hatch) => fill(K.box(x, y, w, h), tint, kind, hatch);
const branch = (points, thick, tint = blue) => fill(K.ribbon(points, thick, 2), tint);
function pavilion(x, y, tint, scale) {
  const blind = i => {
    const x = -88 + i * 36;
    return [
      bar(x, -55, 32, 40, i === 2 ? tint : ivory, "masonry", "horizontal"),
      bar(x - 3, -56, 4, 51, red), bar(x, -50, 32, 3, ochre),
    ];
  };
  return K.place(K.group(
    bar(-99, -13, 198, 10, blue), bar(-109, -17, 218, 5, ochre),
    bar(-91, -63, 182, 45, tint), K.times(5, blind), bar(89, -56, 4, 51, red),
    K.times(3, i => bar(-23 - i * 3, -13 + 5 * i, 46 + i * 6, 5, ivory)),
    bar(-107, -64, 214, 10, tint), bar(-103, -56, 206, 4, ochre),
    fill([[-129, -71], [-104, -72], [-71, -90], [-52, -109], [52, -109],
      [71, -90], [104, -72], [129, -71], [102, -61], [-102, -61]], tint, "roof", "diagonal"),
    bar(-58, -112, 116, 6, blue),
    [-1, 1].map(sign => K.line([[sign * 52, -106], [sign * 64, -82], [sign * 82, -62]], 1.4)),
  ), x, y, { scale });
}
function pine(x, y, scale) {
  return K.place(K.group(
    branch([[0, 0], [10, -47], [-12, -84], [-7, -126]], 13),
    [[10, -47, 45, -74], [-3, -70, -50, -91], [-11, -90, 21, -105], [-7, -126, -13, -132]].map(([u, v, a, b]) => [
      branch([[u, v], [a, v - 6], [a, b]], 6),
      fill([[a, b], ...K.arc(a, b, 32, 18, 194, 346)], fir, "roof"),
      fan(a, b, 25, 0, 8),
    ]),
  ), x, y, { scale });
}
function snow(x, y, r) {
  return K.group(K.times(6, i => {
    const turn = i * 60, pts = [[-r * .15, -r * .24], [-r * .15, -r * .86],
      [0, -r], [r * .15, -r * .86], [r * .15, -r * .24]];
    return K.line(K.turned(pts, turn).map(([u, v]) => [x + u, y + v]), 1.6);
  }));
}
function bamboo(x, y, scale) {
  const stem = bar(-3, -167, 6, 167, blue);
  const leaves = K.times(4, i => {
    const s = i % 2 ? -1 : 1, top = -44 - i * 34;
    return [bar(-4, top, 8, 3, ochre),
      fill([[0, top], [26 * s, top - 26], [48 * s, top - 28], [31 * s, top - 15]], fir),
      fill([[0, top], [16 * s, top - 32], [13 * s, top - 11]], fir)];
  });
  return K.place(K.group(stem, leaves), x, y, { scale });
}
function blossom(x, y, size, tint) {
  // One closed, five-lobed flower. The autumn meadow is already in bloom.
  const outline = K.times(20, i => {
    const r = size * [1, .93, .47, .93][i % 4];
    return K.turned([[x, y - r]], i * 18, x, y)[0];
  });
  return fill(outline, tint, "roof");
}

// Four screens separate the seasonal plantings from the passage arrows.
// Their borders are graphic rules, not walls or stretches of coast.
function screen(x, y, tint) {
  const w = 364, h = 414;
  return K.group(
    K.line([...K.box(x, y, w, h), [x, y]], 1.6),
    K.line([...K.box(x + 6, y + 6, w - 12, h - 12), [x + 6, y + 6]], .8),
    K.box(x + 3, y + 3, w - 6, h - 6).map(([u, v], i) => K.place(K.group(
      fill([[0, 0], [41, 0], [32, 6], [10, 6], [6, 10], [6, 32], [0, 41]], tint),
      fill([[8, 8], [20, 13], [15, 15], [13, 20]], ochre),
    ), u, v, { turn: 90 * i })),
  );
}

// Scene 18 names the arched bridge. Draw its rail beneath the exchange
// as a vignette, leaving the messenger's actual course undetermined.
function bridge() {
  const arch = x => 906 - 31 * (1 - (x / 168) ** 2);
  const points = K.times(33, i => [532 + i * 10.5, arch(i * 10.5 - 168)]);
  return K.group(
    fill(K.ribbon(points, 9), blue),
    fill(K.ribbon(points.map(([x, y]) => [x, y - 16]), 4), red),
    K.times(17, i => {
      const [x, y] = points[2 * i];
      return i % 2 ? bar(x - 1, y - 14, 2, 10, ochre) : [
        bar(x - 2, y - 21, 4, 20, red), fill(K.ring(x, y - 23, 3, 3, 8), ochre),
      ];
    }),
    [-1, 1].map(sign => K.place(K.group(
      bar(0, -4, 90, 9, blue), bar(0, -18, 90, 4, red),
      K.times(4, i => bar(20 * i + 16, -17, 4, 22, red)),
    ), 700 + sign * 168, arch(168), { flip: sign < 0 })),
  );
}

function gardens() {
  const { sheet, book, cite } = view("-gardens", "Pines at Rokujō",
    "Who decides when to answer? In the ninth month the empress sends autumn leaves to Spring. Murasaki sends back a pine. Genji suggests waiting for the blossoms. At New Year another pine reaches Spring from Winter, and he urges his daughter to write straight away.",
    "North is up. Chapter 21 fixes the quarters and their plantings. The four frames show the gardens in miniature. The pavilions, sizes, paths, contours, watercourses and colours are schematic. The meadow is already in bloom in the eighth month. The blossoms by the pond and the snow on the pines are still to come. The Akashi lady moves in during the tenth month.",
    { chart: "land", climate: "none", survey: true, allEstimated: true, cartouche: [700, 126], compass: [1273, 134] });
  const a = {
    winter: [450, 330], summer: [950, 330], autumn: [450, 635], spring: [950, 635],
    leaves: [700, 702], box: [700, 814], song: [746, 389], answer: [655, 561], visit: [969, 477],
  };
  const label = { winter: "Winter quarter", spring: "Spring quarter", autumn: "Autumn quarter", summer: "Summer quarter" };
  const route = (name, tint, note, visits) => ({
    name, tint, major: true, note, visits, stops: visits.map(v => v.place), refs: unique(visits.flatMap(v => v.refs)),
  });
  const stop = (id, quarter, tag, locator, keys, note, item) => ({
    id, place: label[quarter], label: tag, ...cite(locator, keys, note),
    links: item ? [{ label: "Read the exchange", hash: "#genji?item=" + item }] : [],
  });
  const month = "Chapter 21 · Otome, scenes 17–18", box = "Chapter 21 · Otome, scene 18";
  book.routes = [
    route("Leaves for a pine", ochre, "Chapter 21 · In the ninth month a girl crosses the galleries and an arched bridge. Murasaki’s reply delights the empress.", [
      stop("leaves/gift", "autumn", "Leaves in a box lid", month, [garden, autumn],
        "The empress’s southwest garden has old hills, a stream and a waterfall. The meadow is already in flower in the eighth month. In the ninth the empress sends Murasaki a box lid full of leaves and flowers. Her poem teases the woman who prefers spring."),
      stop("leaves/pine", "spring", "Murasaki’s answer", box, autumn,
        "Murasaki makes a tiny landscape with rocks and moss. Her reply invokes the constant colour of a pine rooted in stone. The little pine is artificial."),
      stop("leaves/return", "autumn", "Too quick for Genji?", box, autumn,
        "The empress admires the speed of the reply. Only then do we hear Genji suggest that Murasaki wait to answer until spring blooms."),
    ]),
    route("The first call", fir, "Chapter 23 · The New Year message crosses the estate from Winter to Spring. This time Genji wants an immediate answer.", [
      stop("call/pine", "winter", "The artificial branch", "Chapter 21 · scenes 17–18 and chapter 23 · 23010201–02",
        [garden, autumn, 23010201, 23010202],
        "The pines by the fence were planted for snow. The Akashi lady moves in after the other women. Her New Year pine carries a warbler and a request for her daughter’s voice.", "send"),
      stop("call/reply", "spring", "The child answers", "Chapter 21 · scene 17 and chapter 23 · 23010205–07", [garden, 23010205, 23010207],
        "Spring has raised hills, a fine pond and flowering trees. Here Genji brings writing materials to his daughter. Her verse remembers the pine’s roots.", "reply"),
      stop("call/echo", "winter", "The old nest", "Chapter 23 · 23010502–03", [23010502, 23010503],
        "The mother reads the poem. Her own verse about the bird visiting its old nest will turn up among her private papers.", "echo"),
    ]),
    route("Genji leaves Spring", blue, "Chapter 23 · After the child answers, Genji visits Hanachirusato. The short walk stops at Summer.", [
      stop("visit/genji", "spring", "A father at New Year", "Chapter 23 · 23010205–07", [23010205, 23010206, 23010207],
        "Genji presses for a reply and remembers how long he has kept mother and child apart.", "prompt"),
      stop("visit/summer", "summer", "A quiet garden", "Chapter 21 · scene 17 and chapter 23 · 23010301", [garden, 23010301],
        "A cool spring, shade trees and black bamboo suit Hanachirusato’s garden to summer. At New Year, when Genji visits, the garden is out of season."),
    ]),
  ];
  const paths = [
    ["autumn", "spring", "leaves", ochre], ["spring", "autumn", "box", ochre],
    ["winter", "spring", "song", fir], ["spring", "winter", "answer", red], ["spring", "summer", "visit", blue],
  ];
  const passages = paths.map(([from, to, bend]) => ({ from: label[from], to: label[to], via: [a[bend]], directed: true, mode: "land" }));
  const arrows = paths.map(([from, to, bend, tint]) => {
    const poem = bend === "song" || bend === "answer";
    const path = K.smooth([a[from], a[bend], a[to]], 12).slice(1, -2);
    return fill(K.arrow(path, { tail: poem ? 8 : 4, neck: poem ? 10 : 5, length: 25, head: poem ? 31 : 21 }), tint, "roof");
  });
  const markers = Object.keys(label).map(key => {
    const [x, y] = a[key];
    return [fill(K.ring(x, y, 16, 16, 24), blue), fill(K.ring(x, y, 10, 10, 24), ivory)];
  });
  // Otome, scene 17 distinguishes the old hills, stream and falls of
  // Autumn from Spring's raised hills and pond, and Summer's cool spring.
  const hills = [
    [[86, 756], [139, 743], [198, 753], [256, 744], [306, 751], [366, 738]],
    [[1025, 757], [1072, 742], [1130, 752], [1197, 734], [1247, 751], [1318, 740]],
    [[1059, 767], [1108, 772], [1157, 760], [1224, 769]],
  ];
  const stream = K.smooth([[106, 805], [123, 815], [101, 826], [104, 843], [170, 853],
    [232, 848], [279, 862], [350, 852], [387, 853]], 9);
  const rock = (x, y, scale) => K.place(K.group(
    fill([[-17, 0], [-12, -12], [-3, -17], [11, -14], [19, 0]], blue),
    fill([[-17, 0], [-12, -12], [-3, -17], [3, -12], [-6, 0]], "#9a9882"),
  ), x, y, { scale });
  const cascade = K.group(
    fill(K.ribbon(stream, 9, 5), "#94bfc2"),
    rock(104, 788, 1.45), rock(81, 809, 1.2), rock(133, 807, 1),
    fill([[98, 779], [114, 779], [115, 793], [122, 807], [91, 807], [97, 795]], "#94bfc2"),
    K.times(3, i => K.line([[101 + i * 5, 781], [101 + i * 5, 794], [99 + i * 7, 802]], 1, "canal")),
    K.times(3, i => K.line(K.arc(106, 804, 18 + i * 5, 3 + i * 3, 0, 180), 1.1, "canal")),
    rock(137, 836, .61), rock(151, 841, .41), rock(78, 850, .8),
  );
  const meadow = K.times(11, i => {
    const x = 163 + 20 * i, base = 838 - (i % 3) * 5, y = base - [51, 32, 44, 54, 39][i % 5];
    return [K.line([[x + 9, base], [x, y]], 1.7),
      fill([[x + 7, base], [x - 7, base - 9], [x - 10, base - 19], [x + 3, base - 12]], fir),
      blossom(x, y, 10 + (i % 3), [red, ochre, red][i % 3])];
  });
  const pond = K.smooth([[1026, 818], [1064, 790], [1192, 796], [1247, 776], [1321, 781], [1328, 808],
    [1272, 822], [1240, 852], [1174, 863], [1119, 841], [1070, 843]], 16, true);
  const spring = K.smooth([[1019, 189], [1041, 168], [1109, 164], [1151, 173], [1191, 193],
    [1162, 208], [1103, 204], [1048, 211]], 13, true);
  const floweringTree = K.group(
    branch([[1316, 845], [1309, 810], [1282, 783], [1247, 780], [1224, 787]], 10),
    branch([[1282, 783], [1295, 752], [1286, 734]], 6),
    branch([[1309, 810], [1321, 798], [1328, 769]], 5),
    rock(1309, 851, .9), rock(1324, 853, .58),
    [[1224, 787], [1247, 780], [1266, 785], [1286, 734], [1295, 753], [1282, 769], [1328, 769], [1322, 789]]
      .map(([x, y]) => [blossom(x, y, 11, ivory), fill(K.ring(x, y, 3), red)]),
  );
  const west = 226, east = 1174;
  const scene = K.group(
    screen(44, 42, blue), screen(992, 42, fir), screen(44, 504, red), screen(992, 504, ochre),
    // Evergreen screen. The snow is still to come.
    [168, 190].map(y => bar(73, y, 306, 4, ochre)),
    K.times(11, i => bar(79 + i * 29, 157, 5, 45, blue)),
    K.times(3, i => pine(118 + i * 108, 207, [.68, .82, .69][i])),
    snow(163, 85, 20), snow(281, 97, 16), snow(372, 78, 13),
    // Bamboo above the cool spring.
    K.times(3, i => K.line(K.arc(1108, 183, 33 + i * 13, 3 + 4 * i, -15, 161), 1, "canal")),
    [1041, 1084, 1126, 1161].map((x, i) => bamboo(x, 176, [.49, .68, .53, .58][i])),
    // The four roofs are signs for the residences.
    pavilion(west, 350, blue, 1.15), pavilion(east, 350, fir, 1.15),
    pavilion(west, 655, red, 1.15), pavilion(east, 655, ochre, 1.15),
    cascade, meadow, floweringTree,
    K.times(4, i => K.line(K.arc(1173 - 7 * i, 818, 56 + i * 14, 4 + 5 * i, -16, 151, 15), 1.1, "canal")),
    bridge(), arrows, markers,
  );
  const offsets = { winter: [16, -39], summer: [-16, -39], autumn: [18, -45], spring: [-12, 119] };
  const settlements = Object.fromEntries(Object.entries(label).map(([key, name]) =>
    [name, { at: a[key], offset: offsets[key], kind: "illustrated", major: true }]));
  const caption = (x, y, size, kind = "chamber") => [x, y, 0, size, kind];
  const titles = {
    "The Akashi lady": caption(west, 393, 25), "Pines planted for snow": caption(west, 427, 19),
    "Hanachirusato": caption(east, 393, 25), "Black bamboo for shade": caption(east, 427, 19),
    "The empress": caption(west, 701, 25), "Meadow in bloom": caption(west, 895, 19),
    "Murasaki and the child": caption(east, 701, 24), "The spring pond": caption(east, 895, 19),
    "23 · New Year": caption(702, 458, 25, "warning"),
    "The first call": caption(702, 500, 20),
    "21 · Ninth month": caption(700, 746, 23, "warning"),
    "A pine for leaves": caption(700, 780, 19),
    "A visit to Summer": [945, 466, -90, 17, "chamber"],
  };
  return { ...sheet, anchors: a, scene, land: { hills, rivers: [rounded(stream)], lakes: [rounded(pond), rounded(spring)] },
    places: { settlements, titles }, passages };
}

// The kit checks all coordinates before the compiler resolves named points.
function save(dir, sheet) {
  const { bytes, spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const names = new Map(Object.entries(sheet.anchors).map(([name, point]) => [point, name]));
    const vertex = p => names.get(p) || p;
    for (const v of Object.values(sheet.places.settlements)) v.at = vertex(v.at);
    for (const p of sheet.passages) p.via = p.via.map(vertex);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors: sheet.anchors });
    writeJSON(path.join(dir, "places.json"), sheet.places);
    writeJSON(path.join(dir, "passages.json"), sheet.passages);
  }
  const [world] = compile({ spec }).worlds;
  if (bytes >= plateLimit(world)) throw Error(sheet.id + " is too large");
  console.log(sheet.id, bytes, "of", plateLimit(world));
}
if (require.main === module) {
  const views = { genji: exchange, "genji-kin": family, "genji-gardens": gardens };
  const dir = process.argv[2];
  if (dir && !Object.hasOwn(views, path.basename(dir))) throw Error("Expected a Genji view directory");
  if (dir) save(dir, views[path.basename(dir)]());
  else for (const [id, make] of Object.entries(views)) save(path.join(__dirname, "../../data", id), make());
}
