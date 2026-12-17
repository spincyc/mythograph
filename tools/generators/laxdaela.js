// node tools/generators/laxdaela.js [data/laxdaela[-kin|-land]]
// One-based lines of the Press translation, counting blanks and the Gutenberg header.
// Witness and passage hashes are in research/expansion-v6/laxdaela.json.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { tree } = require("../kit/tree");
const { panel } = require("../kit/map");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");

const title = "Laxdæla Saga", companion = "laxdaela";
const sources = ["https://www.gutenberg.org/cache/epub/17803/pg17803.txt"];
const common = { title, companion, author: "Anonymous · Icelandic saga", category: "Literary & historical",
  sources, preview: [0, 0, 1400, 960] };
const cite = (locator, note) => ({ locator: "Press · " + locator, note, refs: [0] });
const books = (limits, routes = []) => [{ title, sources, limits, routes }];
const rounded = points => points.map(p => p.map(K.round));

function debts() {
  const spec = [];
  const add = mark => spec.push(mark);
  const rule = (points, weight, tint = "ink") => add({ mark: "rule", points: rounded(points), weight, tint });
  const text = (at, text, size, style, tint) => add({ mark: "text", at, text, size, style, tint });
  const card = (id, x, y, w, size, title, text, loc, note, style) => add({
    mark: "card", id, box: [x - w / 2, y - 38, w, 76], title, text, shape: "plain", size, ...cite(loc, note), ...style,
  });
  const link = (from, to, name, loc, note, style) => add({
    mark: "link", id: from + "-" + to, name, from, to, weight: 2, arrow: "end", ...cite(loc, note), ...style,
  });

  // The three killings share a line, the two accounts share a question.
  text([890, 56], "Three deaths", 19, "heading", "ink");
  rule([[463, 50], [757, 50]], 1.4);
  rule([[1023, 50], [1345, 50]], 1.4);
  card("kjartan", 559, 120, 238, 30, "Kjartan", "His foster brother kills him", "XLIX–LI · 4411–4423, 4508–4518, 4552–4565",
    "Kjartan drops his weapons. Bolli kills him and holds him as he dies. Olaf sends men to guard his son’s killer at Laugar and orders Bolli to pay a fine. We hear the order but never see him pay.");
  card("father", 889, 120, 265, 30, "The elder Bolli", "Helgi wounds him, Steinthor kills him", "LIV–LV · 4740–4751, 4832–4849",
    "Thorgerd wants a life for Kjartan. At the dairy Helgi drives a spear through Bolli’s shield and body. Steinthor Olafson strikes the last blow with an axe.");
  card("helgi", 1222, 120, 237, 30, "Helgi", "Young Bolli kills him", "LVI, LIX, LXIV · 4904–4913, 5078–5084, 5560–5571",
    "Gudrun’s son Bolli is born the winter after the raid. He bears his father’s name and carries his sword. He kills Helgi at Sarp and stops Thord from harming Helgi’s son Hardbien.");
  link("kjartan", "father", "Thorgerd demands revenge", "LIV · 4737–4751",
    "Kjartan’s mother joins the raid from Herdholt. For her, the loss of Kjartan calls for Bolli’s life.");
  link("father", "helgi", "Snorri suggests Helgi", "LIX · 5094–5118",
    "Gudrun wants revenge on Olaf’s sons. Snorri steers her away from such close kin and names Helgi among the men who dealt her husband his death.");

  // Two rims with rivets, enclosing the opposing statements at Tongue.
  for (const [x, tint, speaker] of [[346, "teal", "Snorri"], [1054, "red", "Bolli the son"]]) {
    const y = 468;
    for (const [r, weight] of [[274, 4], [264, 1], [242, 1], [237, 2]]) {
      rule(K.arc(x, y, r, r, 0, 360, 100), weight, tint);
    }
    for (const at of rounded(K.ring(x, y, 253, 253, 28))) {
      add({ mark: "dot", at, r: 4.2, shape: "diamond", tint });
    }
    text([x, 310], speaker, 24, "heading", tint);
    rule([[x - 143, 330], [x + 143, 330]], 1.5, tint);
    text([x, 650], "Tongue · LXXI", 19, "caption", tint);
  }

  // A single blade divides the readings. Its name recurs in both generations.
  const metal = (points, fill, more) => add({ mark: "shape", points, fill, tint: "ink", weight: 2, ...more });
  metal([[677, 312], [723, 312], [716, 676], [700, 744], [684, 676], [677, 312]], "teal", {
    id: "footbiter", name: "Footbiter", ...cite("XXX, XLIX, LIX, LXIV · 2448–2450, 4411–4420, 5078–5084, 5560–5562",
      "Thured gives this sword to her cousin Bolli. He draws it against Kjartan. When we see Bolli’s twelve-year-old son on the crag he already carries Footbiter. With it he kills Helgi."),
  });
  rule([[691, 320], [696, 667], [700, 690], [704, 667], [709, 320]], 1.8, "teal");
  metal(K.box(684, 220, 32, 84), "red");
  for (let y = 224; y < 298; y += 12) rule([[684, y + 8], [716, y]], 2);
  metal([[662, 219], [671, 199], [700, 185], [729, 199], [738, 219], [662, 219]], "gold");
  metal([[620, 320], [627, 299], [700, 291], [773, 299], [780, 320], [700, 313], [620, 320]], "gold");
  text([740, 502], "Footbiter", 20, "caption", "teal");
  spec.at(-1).angle = -90;

  card("snorri", 346, 396, 362, 36, "Helgi’s life", "Snorri counts the killing", "LXXI · 6064–6073",
    "Thorleik tells Snorri that the brothers mean to attack the sons of Olaf. Snorri counts the life of Helgi against the life of their father.");
  card("enough", 346, 552, 378, 36, "Bolli avenged", "Snorri wants the feud to end", "LXXI · 6070–6073",
    "Snorri says the family has suffered enough. In his reckoning the brothers already have their return for Bolli’s death.", { tint: "teal", shape: "box", line: "dashed", weight: 2.5 });
  link("snorri", "enough", "Snorri’s reckoning", "LXXI · 6070–6073",
    "Snorri treats Helgi’s life as the price already paid for the elder Bolli.", { tint: "teal", label: "pays for Bolli", size: 21 });
  card("fine", 1054, 396, 382, 36, "Helgi’s own fine", "Bolli says it was paid", "LXVII, LXXI · 5717–5723, 5748–5756, 6073–6079",
    "Thorstein pays two shares. Audgisl kills Thorgils as he counts out the third to Helgi’s sons. The scene breaks off there. Later Bolli describes the fine as paid.");
  card("reply", 1054, 552, 314, 36, "“unatoned for”", "Bolli speaks of his father", "LXXI · 6076–6082",
    "Bolli says the fine settled Helgi’s death alone. His father’s claim still stands. Snorri offers to make peace.", { tint: "red", shape: "round", weight: 5 });
  link("fine", "reply", "Two different debts", "LXXI · 6076–6079",
    "Bolli puts the fine for Helgi beside the unpaid claim for his father.", { tint: "red", label: "pays for Helgi alone", size: 21, weight: 4 });

  text([700, 798], "Peace for the elder Bolli  ·  LXXI", 19, "heading", "ink");
  rule([[60, 791], [452, 791]], 1.4);
  rule([[948, 791], [1340, 791]], 1.4);
  card("offer", 253, 874, 354, 31, "Halldor’s offer", "Money, with land and office safe", "LXXI · 6083–6089, 6102–6112",
    "At Herdholt Halldor offers to pay whatever the arbiters award if his brothers agree. He asks for protection against outlawry, loss of his chieftainship and forfeiture of their estates.");
  card("award", 700, 874, 343, 31, "Drangar", "Two arbiters fix the sum", "LXXI · 6112–6127",
    "Bolli chooses Snorri. Halldor chooses Steinthor Thorlakson of Eyr. This Steinthor is a different man from Steinthor Olafson, who killed the elder Bolli.");
  card("paid", 1140, 874, 402, 33, "Thorness Thing", "Paid · the sum goes untold", "LXXI · 6125–6131",
    "The narrator confirms that the money was paid and the peace held, but withholds the amount. Halldor gives Bolli a sword and Steinthor Olafson gives Thorleik a shield. These are gifts.", { shape: "box", tint: "gold", weight: 3 });
  link("offer", "award", "Each side chooses", "LXXI · 6112–6119", "Snorri brings the terms home to the brothers. Both sides name arbiters.");
  link("award", "paid", "The award takes effect", "LXXI · 6121–6131", "The narrator gives the place of payment but leaves the size of the award untold.");
  return { ...common, id: companion, name: "Two Bollis, two debts",
    note: "Read the three deaths across the top. The sword between the shields is Footbiter, carried by both Bollis. Open either shield’s claims to compare Snorri’s reckoning with the son’s. The bottom line follows the father’s case from offer to payment. The shields frame the speakers’ arguments. Their designs are imagined.",
    geography: { chart: "diagram", archetype: "board", cartouche: [226, 110], subtitle: "Whose death did Helgi’s fine settle?", spec },
    books: books("Muriel A. C. Press, chapters XXX–LXXI. Chapter and line numbers follow Gutenberg 17803. This is a dispute within the saga. In LXVII the counting of Helgi’s fine breaks off. Bolli calls it paid in LXXI. The narrator confirms payment for Bolli’s father.") };
}

function family() {
  const rows = [178, 378, 594, 793];
  const t = tree({ rows, gap: 90, couple: 90, left: 50, right: 1350 });
  const person = (id, row, name, epithet, house, locator, note, solid = false) =>
    t.person(id, row, name, epithet, { house, ...cite(locator, note), solid, major: solid, size: solid ? 18 : 16 });
  const tie = (from, to, kind, label, loc, note) =>
    t.link(from, to, kind, { label, pinLabel: true, note: "Press · " + loc + " · " + note });

  person("thorgerd", 0, "Thorgerd", "Joins the raid", "olaf", "XXVII, LIV · 2237–2240, 4740–4751",
    "Thorgerd welcomes the three-year-old Bolli to Herdholt. Later she rides with her sons against him to avenge Kjartan.");
  person("olaf", 0, "Olaf Peacock", "Fosters Bolli", "olaf", "XXVII, L–LI · 2230–2240, 4508–4518, 4575–4580",
    "Olaf offers to foster his brother’s son. Even after the boy kills Kjartan, Olaf’s men have orders to protect him.");
  person("thorliek", 0, "Thorliek", "Olaf’s brother", "bolli", "XXV, XXVII · 2124–2129, 2230–2240",
    "Thorliek accepts Olaf’s offer after a dispute over their father’s heirlooms. His little son goes home with Olaf.");

  person("halldor", 1, "Halldor", "Offers peace", "olaf", "LIV, LXXI · 4730–4747, 6102–6112, 6127–6131",
    "He recruits men for the raid against the elder Bolli. When the younger Bolli presses his claim, Halldor offers money and later gives him a sword.");
  person("steinthor", 1, "Steinthor", "Kills the father", "olaf", "LV, LXXI · 4844–4849, 6117–6119, 6127–6131",
    "Steinthor Olafson kills his foster brother with an axe. At Thorness he gives Thorleik a shield. The arbiter with his first name is Steinthor Thorlakson.");
  person("kjartan", 1, "Kjartan", "Dies in Bolli’s lap", "olaf", "XXVIII, XLIX · 2290–2295, 4411–4423",
    "Kjartan puts down his weapons when his foster brother turns on him. He would sooner die at Bolli’s hands than kill him.");
  person("gudrun", 1, "Gudrun", "Bolli’s widow", "bolli", "LVI, LIX, LXXVIII · 4904–4913, 5085–5098, 6614–6622",
    "Gudrun brings up the brothers at Holyfell and seeks Snorri’s help in avenging their father. She never names the man she loved best, even when her son asks.");
  person("father", 1, "Bolli Thorliekson", "Kjartan’s killer", "bolli", "XLIII, XLIX, LV · 3714–3716, 4411–4423, 4832–4849",
    "The foster son strikes Kjartan with Footbiter and immediately regrets it. He dies in the dairy with his foster mother Thorgerd looking on.", true);
  person("snorri", 1, "Snorri", "Bolli’s arbiter", "tongue", "LXX–LXXI · 5988–6005, 6064–6082, 6112–6119",
    "The brothers count on Snorri’s support through his daughter’s marriage. He disputes their claim at first, then takes their side as arbiter.");
  person("helgi", 1, "Helgi", "Hardbien’s son", "sarp", "LV, LXIV · 4832–4839, 5553–5562",
    "This is Helgi son of Hardbien, who pierces the elder Bolli’s shield. The younger Bolli kills him as he emerges from his dairy.");
  person("thorleik", 2, "Thorleik", "The elder son", "bolli", "LVI, LXXI · 4911–4913, 6064–6069",
    "Four years old when his father dies, Thorleik grows up with his brother at Holyfell. He tells Snorri what they plan to do to the sons of Olaf.");
  person("son", 2, "Bolli Bollison", "Kills Helgi", "bolli", "LVI, LIX, LXIV, LXXI · 4904–4913, 5078–5084, 5560–5571, 6073–6079",
    "Born after his father dies, he carries Footbiter at twelve. After he kills Helgi he argues that Helgi’s own fine leaves his father’s case open.", true);
  person("thordis", 2, "Thordis", "Snorri’s daughter", "tongue", "LXX · 5990–6007, 6015–6020",
    "Snorri leaves the choice to Thordis. She accepts the match, and after the wedding Bolli stays at Tongue.");
  person("hardbien", 2, "Hardbien", "Spared by Bolli", "sarp", "LXIV · 5541–5552, 5562–5571",
    "Helgi’s twelve-year-old son wounds Thorstein in the doorway. When Thord goes after Hardbien, Bolli intervenes.");
  person("herdis", 3, "Herdis", "At Holyfell", "bolli", "LXXII, LXXVIII · 6160–6163, 6580–6584",
    "Gudrun asks to bring up her son’s daughter. Herdis goes to Holyfell at one year old and grows up there.");

  t.marry("thorgerd", "olaf", ["halldor", "steinthor", "kjartan"], {
    note: "Press · XXIII, XXVIII · 1950–1970, 2250–2256 · Three of their sons. The couple also raise Thorliek’s boy.",
  });
  t.marry("gudrun", "father", ["thorleik", "son"], {
    note: "Press · XLIII, LVI · 3725–3738, 4904–4913 · The wedding is at Laugar. The second son is born the winter after Bolli’s death.",
    color: "#a03828", weight: 4,
  });
  t.marry("son", "thordis", ["herdis"], {
    note: "Press · LXX, LXXII · 6000–6017, 6160–6163 · Their daughter Herdis grows up with Gudrun.",
  });
  tie("olaf", "thorliek", "kin", "Brothers", "XXVII · 2230–2238", "Olaf offers his brother a way to end their quarrel.");
  tie("thorliek", "father", "parent", "Father", "XXV · 2124–2129", "Thorliek gives his son the name Bolli.");
  tie("olaf", "father", "foster", "Fosters", "XXVII · 2230–2240", "Bolli moves to Herdholt with Olaf.");
  tie("snorri", "thordis", "parent", "Father", "LXX · 5988–6005", "Snorri asks his daughter’s wishes.");
  tie("helgi", "hardbien", "parent", "Father", "LXIV · 5541–5544", "Hardbien is twelve at the attack on Sarp.");
  tie("gudrun", "herdis", "foster", "Fosters", "LXXII · 6160–6163", "Herdis goes to her grandmother at Holyfell.");
  const frame = t.layout();
  const gap = frame.box("thorleik")[0] - 48;
  frame.edges.find(e => e.to === "herdis").via = [[gap, 478], [gap, 730]];
  const { nodes, unions, edges, crossings } = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const text = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const path = (pts, weight = 1.5, fill) => ({
    path: "M" + rounded(pts).map(p => p.join(" ")).join(" L"), stroke: "trim", weight, fill,
  });
  const vignette = (name, loc, note, ...marks) => ({ name, ...cite(loc, note), marks });
  const x = nodes.find(n => n.id === "steinthor").at[0], y = 644;
  const blade = nodes.find(n => n.id === "halldor").at[0];
  const circle = (r, weight, fill) => path(K.arc(x, y, r, r, 0, 360, 50), weight, fill);
  const vignettes = [
    vignette("At Herdholt", "XXVII · 2230–2240",
      "Three-year-old Bolli leaves his father to grow up with his uncle.",
      text(165, 117, "Herdholt", 30), text(165, 154, "Bolli goes to his uncle", 21, true), text(165, 184, "at three years old.", 21, true)),
    vignette("At Holyfell", "LXXII · 6160–6163",
      "Gudrun takes in her granddaughter. Thordis also spends much time with Gudrun.",
      text(1195, 775, "Holyfell", 30), text(1195, 811, "Herdis goes to Gudrun", 21, true), text(1195, 841, "at one year old.", 21, true)),
    vignette("Two gifts", "LXXI · 6125–6131",
      "Halldor gives a sword to Bolli, Steinthor a shield to Thorleik. The narrator never tells us how much money changed hands. The shapes of the gifts are imagined.",
      text(302, 478, "After they pay the fines", 32),
      text(302, 510, "Thorness Thing · LXXI", 20, true),
      path([[blade - 14, 586], [blade, 752], [blade + 14, 586], [blade - 14, 586]], 2, "card"),
      path([[blade, 586], [blade, 733]], 2),
      path(K.box(blade - 7, 543, 14, 40), 2, "trim"),
      path([...K.box(blade - 38, 578, 76, 9), [blade - 38, 578]], 2, "trim"),
      path([[blade - 15, 548], [blade, 534], [blade + 15, 548], [blade - 15, 548]], 2, "card"),
      circle(92, 3, "card"), circle(87, 1), circle(75, 2), circle(18, 3), circle(12, 1, "trim"),
      ...K.ring(x, y, 81, 81, 20).map(([a, b]) => path(K.arc(a, b, 2, 2, 0, 360), 1, "trim")),
      ...K.ring(0, 0, 1, 1, 8).map(([a, b]) => path([[x + a * 18, y + b * 18], [x + a * 75, y + b * 75]])),
      text(blade, 789, "A sword", 25), text(blade, 817, "for Bolli", 20, true),
      text(x, 789, "A shield", 25), text(x, 817, "for Thorleik", 20, true)),
    vignette("Two sons at Sarp", "LXIV · 5541–5544, 5560–5571",
      "Bolli kills the man who wounded his father, then saves that man’s son.",
      text(1090, 134, "Two sons at Sarp", 30),
      text(1090, 170, "Bolli kills Helgi.", 23, true),
      text(1090, 199, "He spares Helgi’s son Hardbien.", 23, true)),
  ];

  return { ...common, id: companion + "-kin", name: "A name twice given",
    note: "Start at the two dark cards. Olaf raises the elder Bolli alongside his own sons. Gudrun later takes the younger Bolli’s daughter to Holyfell. The broken lines marked Fosters show these changes of household. Each row groups kin around the two families in the feud.",
    geography: { chart: "genealogy", cartouche: [700, 56], subtitle: "His father dies before his birth",
      houses: [
        { id: "olaf", name: "Olaf’s family", color: "#25625f" },
        { id: "bolli", name: "Bolli’s family", color: "#953820" },
        { id: "tongue", name: "Snorri’s family", color: "#82541a" },
        { id: "sarp", name: "Helgi’s family", color: "#344b77" },
      ], nodes, unions, edges, vignettes,
    },
    books: books("Selected relatives only, from Press’s translation. The rows show family relationships. Gudrun’s final answer in LXXVIII leaves her greatest love unnamed.") };
}
// Parallel itineraries in the order of the named places, with the two
// out-dairies one above the other. No geographical interpolation.
function rides() {
  const { shape, box, group, line, smooth, ribbon, arrow, ring, times } = K;
  const rust = "#963728", blue = "#246063", turf = "#777442", earth = "#ad8554";
  const anchors = {
    start: [161, 267], shore: [468, 241], grove: [816, 216], dairy: [1194, 248],
    dale: [111, 548], north: [371, 501], white: [604, 536], wood: [833, 519], sarp: [1194, 548],
    tongue: [136, 849], offer: [524, 849], drangar: [819, 849], payment: [1180, 849],
  };
  const settlements = {}, passages = [], traces = [];
  function stop(key, name) {
    settlements[name] = { at: anchors[key], major: true, kind: "illustrated", offset: [0, key === "north" || key === "white" ? 44 : 35] };
    return name;
  }
  const start = stop("start", "Herdholt · LV"), shore = stop("shore", "Lea-shaws");
  const grove = stop("grove", "Oxgrove"), dairy = stop("dairy", "Bolli’s dairy");
  const dale = stop("dale", "Hord-Dale"), north = stop("north", "Isleford"), white = stop("white", "Bankford");
  const wood = stop("wood", "Water-Nook wood"), sarp = stop("sarp", "Sarp");
  const tongue = stop("tongue", "Tongue"), offer = stop("offer", "Herdholt · LXXI");
  const drangar = stop("drangar", "Drangar"), payment = stop("payment", "Thorness Thing");
  function ride(from, to, via, tint) {
    passages.push({ from, to, via, directed: true });
    const pts = [settlements[from].at, ...via, settlements[to].at];
    traces.push(shape(arrow(pts, { tail: 5, neck: 8, head: 23, length: 23 }), "roof", tint));
  }
  ride(start, shore, [[242, 248], [373, 221]], rust);
  ride(shore, grove, [[561, 229], [691, 191]], rust);
  ride(grove, dairy, [[920, 249], [1079, 234]], rust);
  ride(dale, north, [[184, 527], [283, 526]], blue);
  ride(north, white, [[446, 506], [526, 543]], blue);
  ride(white, wood, [[689, 518], [761, 515]], blue);
  ride(wood, sarp, [[951, 546], [1094, 531]], blue);
  ride(tongue, offer, [[240, 815], [400, 815]], blue);
  ride(offer, tongue, [[399, 878], [245, 878]], blue);
  passages.push(
    { from: tongue, to: drangar, directed: true, break: "LXXI · 6115–6125 · The brothers accept. Winter passes before the meeting at Drangar. No road there is described." },
    { from: drangar, to: payment, directed: true, break: "LXXI · 6125–6131 · The narrator turns from the award to payment at the Thing without following either party there." },
  );

  // The same building for both appearances of Herdholt. At Sarp two
  // halves of the supporting beam part over the damaged door (LXIV).
  function farm([x, y], scale = 1, broken = false) {
    const eaves = [-1, 1].map(side => K.place(group(
      shape([[0, -61], [0, -50], [60, -50], [60, -61]], "roof", "#674729"),
      shape([[0, -58], [0, -81], [30, -77], [66, -54], [68, -42], [27, -63]], "roof", turf, "diagonal"),
      line([[6, -58], [61, -50]], 2),
    ), 0, 0, { flip: side < 0, turn: broken ? -21 * side : 0 }));
    return K.place(group(
      shape([[-53, 0], [-53, -48], [0, -74], [53, -48], [53, 0]], "masonry", earth, "horizontal"),
      [-41, -24, 24, 41].map(a => shape(box(a - 3, -50, 6, 50), "roof", "#71502d")),
      shape(box(-15, -41, 30, 41), "cutaway", "#2e261c"),
      shape(box(-19, -43, 38, 6), "roof", "#785339"), eaves,
      broken && shape([[15, -32], [37, -5], [27, 0], [17, -8], [8, -5], [5, -12]], "roof", "#9d7043", "diagonal"),
      line([[-63, 0], [63, 0]], 2),
    ), x, y - 12, { scale });
  }
  const mounted = (x, y, tint) => F.rider(x, y, { scale: 3.4, dress: "cloak", tint, horseTint: "#855432" });
  const groveAt = ([x, y]) => times(6, i => F.tree(x - 88 + 33 * i, y - 30 - (i % 3) * 8,
    { h: [49, 71, 93, 60, 76, 52][i], seed: i + 7, tint: "#657649" }));
  const stream = ([x, y], dir) => shape(ribbon(smooth([[x + dir * 18, y - 58], [x, y - 29],
    [x, y], [x - dir * 19, y + 12]], 8), 13, 33), "water", "#6398a4", "wave");
  const hillside = smooth([[39, 500], [129, 414], [204, 456], [270, 418], [332, 464]], 14);
  const sea = smooth([[328, 197], [402, 186], [507, 196], [597, 175], [652, 177]], 12);
  const dais = (x, y, flip, tint, pose, hold) =>
    F.person(x, y, { scale: 6, pose, hold, dress: "cloak", flip, tint });
  const pause = x => [-8, 8].map(d => shape(ribbon([[x + d - 8, 856], [x + d + 8, 806]], 6), "roof", "#594733"));
  const [px, py] = anchors.payment;
  const scene = group(
    farm(anchors.start, .78), shape(ribbon(sea, 6, 24), "water", "#55878c", "wave"),
    mounted(511, 167, rust), groveAt(anchors.grove), farm(anchors.dairy, 1.5),
    stream([1327, 239], -1),
    F.person(1048, 219, { scale: 4.5, pose: "hold", hold: "spear", dress: "cloak", tint: rust }),
    K.ground(hillside, 511, { tint: "#a5a36c" }), K.strata(hillside.slice(4), 511, [19, 31]), K.hachures(hillside.slice(3), { length: 9 }),
    stream(anchors.north, 1), stream(anchors.white, 1), mounted(476, 495, blue),
    groveAt(anchors.wood), farm(anchors.sarp, 1.5, true),
    F.person(1048, 514, { scale: 4.5, pose: "hold", hold: "sword", dress: "cloak", tint: blue }),
    farm(anchors.tongue), mounted(329, 805, blue), farm(anchors.offer), pause(660),
    dais(772, 837, false, rust, "point"), dais(859, 837, true, blue, "stand"), pause(963),
    dais(px - 110, py - 12, false, rust, "hold", "sword"), dais(px - 37, py - 12, true, blue, "reach"),
    dais(px + 52, py - 12, false, rust, "reach"), dais(px + 122, py - 12, true, blue, "stand"),
    shape(ring(px + 83, py - 66, 34, 34, 32), "interior", "#a1492e", "diagonal"),
    shape(ring(px + 83, py - 66, 27, 27, 32), "interior", "#d3a456"),
    shape(ring(px + 83, py - 66, 9, 9, 16), "metal", "#705544"),
    [[699, 943], [1021, 1345]].map(([a, b]) => line([[a, 839], [b, 839]], 2)), traces,
  );
  const visit = (id, place, label, loc, note, item) => ({ id, place, label, ...cite(loc, note),
    ...(item && { links: [{ label: item[1], hash: "#laxdaela?item=" + item[0] }] }) });
  const route = (name, time, note, tint, visits) => ({
    name, time, note, tint, major: true, refs: [0], stops: visits.map(v => v.place), visits,
  });
  const raids = [
    route("Thorgerd and the raiders", "LIV–LV",
      "The party leaves Herdholt to avenge Kjartan. At the dairy it encounters the man Thorgerd once welcomed as a child.", rust, [
        visit("raid/start", start, "Thorgerd joins", "LIV–LV · 4740–4751, 4761–4763",
          "Thorgerd makes ten riders. She insists on going because she thinks her sons need urging."),
        visit("raid/shore", shore, "Along the shore", "LV · 4761–4766",
          "The riders pass Lea-shaws early in the night and reach the woods of Saelingsdale in the morning."),
        visit("raid/wood", grove, "Horses in the wood", "LV · 4771–4788",
          "After crossing Ran-meads they reach Oxgrove and ride above Hammer-Meadow. A shepherd sees the horses. The raiders stop him before he can warn Bolli."),
        visit("raid/dairy", dairy, "A pierced shield", "LV · 4765–4768, 4788–4793, 4832–4849",
          "At the dairy by the river Helgi thrusts his spear through the shield and into Bolli. Steinthor Olafson strikes with an axe.", ["father", "Who killed the elder Bolli?"]),
      ]),
    route("Bolli’s sons with Thorgils", "LXII–LXIV",
      "Thorleik and Bolli ride together. Another dairy stands at the end of this road. This time the shepherd brings the warning home.", blue, [
        visit("sons/dale", dale, "Thorgils leads", "LXII · 5316–5323",
          "The brothers ride up Hord-Dale with Thorgils, then over Sweeping-Pass and across Long-waterdale."),
        visit("sons/north", north, "The first ford", "LXII · 5322–5325", "The party crosses North-river at Isleford."),
        visit("sons/white", white, "The second ford", "LXII · 5324–5327", "They ford White-river below By and ride on through Reekdale."),
        visit("sons/wood", wood, "An overnight halt", "LXII–LXIII · 5326–5337, 5355–5370, 5380–5388",
          "Thorgils learns that Helgi is at Sarp. The party spends the night in the wood. In the morning Helgi’s shepherd goes out and reports back."),
        visit("sons/sarp", sarp, "Footbiter strikes", "LXIV · 5511–5526, 5535–5562, 5568–5571",
          "The riders surround the dairy and break its roof beam. When Helgi comes out, Thorgils wounds him and young Bolli kills him. Bolli spares Helgi’s son.", ["footbiter", "The sword of both Bollis"]),
      ]),
    route("Snorri and the brothers’ claim", "LXXI",
      "Snorri rides out and back to negotiate. The two breaks separate his errand, the award and payment of the fines.", blue, [
        visit("peace/tongue", tongue, "A fine for Helgi", "LXXI · 6043–6049, 6064–6082",
          "At Tongue the brothers speak of attacking Olaf’s sons. Snorri thinks Helgi’s death was enough. Bolli answers that Helgi’s death drew its own fine.", ["reply", "Bolli’s answer"]),
        visit("peace/offer", offer, "The same farm", "LXXI · 6083–6096, 6102–6112",
          "Snorri rides to the farm the first raiders left. Halldor offers money for the father’s death if his terms are met.", ["offer", "Halldor’s conditions"]),
        visit("peace/return", tongue, "Terms brought home", "LVI, LXXI · 4908–4911, 6112–6119",
          "Snorri rides home to Tongue and brings the brothers Halldor’s terms. Bolli asks Snorri to serve as their arbiter."),
        visit("peace/award", drangar, "Two arbiters", "LXXI · 6115–6127",
          "After the winter the parties meet on Shawstrand. Snorri and Steinthor Thorlakson announce their award. Its value goes untold.", ["award", "The two Steinthors"]),
        visit("peace/payment", payment, "The fines paid", "LXXI · 6125–6131",
          "The narrator confirms payment. Halldor gives Bolli a sword and Steinthor Olafson gives Thorleik a shield. The peace holds.", ["paid", "What the narrator tells us"]),
      ]),
  ];

  return { ...common, id: companion + "-land", name: "Two dairies", anchors, passages, scene,
    note: "Read each ride from left to right. Herdholt appears twice, first as the starting point for a raid and later as the place where Halldor offers compensation. Double bars mark changes of scene. Paths, clothing, buildings and the spacing of the places are imagined. The strips share no distance scale or compass bearings.",
    geography: { chart: "land", allEstimated: true, climate: "none", panels: { y: [315, 616] }, cartouche: [188, 51] },
    land: {},
    places: { settlements, titles: {
      "Kjartan’s mother rides out": [697, 60, 0, 25, "region"],
      "Helgi wounds Bolli": [1188, 63, 0, 24, "warning"],
      "Steinthor kills him": [1188, 95, 0, 20, "plain"],
      "Bolli’s sons cross two rivers": [646, 366, 0, 24, "region"],
      "Young Bolli kills Helgi": [1180, 369, 0, 24, "warning"],
      "Snorri rides for peace": [323, 670, 0, 24, "region"],
      "The award": [819, 681, 0, 24, "plain"],
      "Payment for the father": [1179, 672, 0, 24, "warning"],
      "The sum goes untold": [1179, 706, 0, 20, "plain"],
    }, regions: {
      "The raid on Bolli": panel(0, 0, 1400, 315),
      "The raid on Helgi": panel(0, 315, 1400, 616),
      "The peace": panel(0, 616, 1400, 960),
    } },
    books: books("Press, chapters LIV–LV, LXII–LXIV and LXXI. Each route follows selected places in reading order. The first two end at separate dairies. The third follows the claim across two changes of scene. No modern farm locations are assumed.", raids) };
}
function write(sheet, dir) {
  const { spec } = writeSheet(dir, sheet);
  // The kit checks literal point pairs before the map compiler resolves anchors.
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    const names = new Map(Object.entries(sheet.anchors).map(([key, xy]) => [xy, key]));
    for (const field of ["places", "land", "passages"]) {
      const anchored = JSON.stringify(sheet[field], (_, value) => names.get(value) ?? value);
      writeJSON(path.join(dir, map[field]), JSON.parse(anchored));
    }
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  if (size >= plateLimit(world)) throw Error(sheet.id + " exceeds the plate budget");
  console.log(sheet.id, size, "/", plateLimit(world), "bytes");
}

for (const make of [debts, family, rides]) {
  const sheet = make();
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id) {
    write(sheet, process.argv[2] || path.join("data", sheet.id));
  }
}
