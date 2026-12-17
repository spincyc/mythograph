// node tools/generators/three-kingdoms.js [data/three-kingdoms-...]
// The comparison follows the two terrace passages. The map follows people,
// never a rumour, and the chronicle follows the order in which we hear of them.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { tree } = require("../kit/tree");
const K = require("../kit/shapes");
const { group, box, shape, line, place, times, round } = K;
const { person } = require("../kit/figures");
const { flat, shores, streams } = require("../kit/map");
const { fitProjection } = require("../fit-projection");

const id = "three-kingdoms", work = "romance-of-the-three-kingdoms";
const title = "Romance of the Three Kingdoms";
const sources = ["https://www.gutenberg.org/cache/epub/23950/pg23950.txt"];
const common = {
  title, companion: id, author: "Traditionally attributed to Luo Guanzhong",
  category: "Classical & mythic", preview: [0, 0, 1400, 960], sources,
};
const book = (limits, routes = []) => [{ title, sources, limits, routes }];
const cited = (locator, note) => ({ locator, note, refs: [0] });
const rust = "#a3332a", jade = "#146359", umber = "#855319", ink = "#3d3431";

function write({ anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit needs the numeric points for its distance check.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [key, spot] of Object.entries(sheet.places.settlements)) spot.at = key;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec);
  const limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  if (bytes >= limit) throw Error(sheet.id + " exceeds the plate limit");
  console.log(sheet.id, bytes, "/", limit);
}

// Repeat the mass of the terrace exactly. Only the names above it change.
function terrace() {
  const spec = [];
  const text = (x, y, text, size, style = "heading", tint) =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight = 1) => spec.push({ mark: "rule", points, weight });
  function card(id, x, y, w, h, titleText, text, size, tint, locator, note, shape = "box", line) {
    spec.push({ mark: "card", id, name: titleText, title: titleText, text, size, tint, shape, line,
      box: [x - w / 2, y - h / 2, w, h], books: [title], ...cited(locator, note), weight: size > 30 ? 3 : 1.7 });
  }
  function link(from, to, name, locator, note, options) {
    spec.push({ mark: "link", from, to, id: from + "-" + to, name, books: [title], ...cited(locator, note),
      arrow: "end", weight: 3, ...options });
  }
  function stage(y, tint) {
    const cx = 379;
    const draw = (part, hue, fill) => part.structures.forEach(s =>
      spec.push({ mark: "shape", points: s.points.map(p => p.map(round)), tint: hue, fill, weight: 1.4 }));
    draw(group(times(4, i => shape(box(cx - 140 - 37 * i, y + i * 9, 280 + 74 * i, 9))),
      shape(box(cx - 300, y + 36, 600, 5))), tint, tint);
    for (const side of [-1, 1]) {
      draw(person(cx + side * 50, y, { pose: "reach", dress: "robe", hat: "bun", scale: 3.2, flip: side > 0 }),
        side < 0 ? "ink" : tint, side < 0 ? "gold" : tint);
      for (let i = 0; i < 3; i++) {
        draw(person(cx + side * (174 + 33 * i), y + (i + 1) * 9, {
          dress: "robe", pose: "bow", scale: 3.2, flip: side > 0, hat: "bun",
        }), "ink", "ink");
      }
    }
  }
  text(943, 82, "How can Han end and continue", 36, "title");
  text(943, 128, "in the same chapter?", 36, "title");
  rule([[42, 196], [1358, 196]], 1.7);
  const first = "Chapter 80 · abdication terrace", second = "Chapter 119 · Cao Huan presents the seal";
  const news = "Chapter 80 · news reaches Chengdu", claim = "Chapter 80 · the altar at Chengdu";
  text(379, 238, "80 · The abdication", 18);
  card("xian", 205, 296, 240, 74, "Emperor Xian", "Han yields the throne", 29, "ink", first,
    "Xian invites Cao Pi up onto the terrace. A public ceremony gives the appearance of consent after a succession of threats.", "plain");
  card("wei", 550, 296, 252, 74, "Cao Pi", "Wei begins", 36, "red", first,
    "Cao Pi takes the throne and changes the reign name to Huangchu. The verse here already imagines the Simas watching. In chapter 119 it will be Wei’s turn to yield.");
  link("xian", "wei", "Han to Wei", first, "The new emperor receives the throne from a man who can still hear and obey his orders.", { weight: 5, tint: "red" });
  stage(402, "red");
  card("shanyang", 379, 484, 500, 62, "Xian rides away", "Cao Pi names him Duke of Shanyang", 31, "ink",
    "Chapter 80 · the order to leave", "Xian kneels, hears his new title, thanks Cao Pi in tears and mounts a horse. This is the last sight of him before the account from Chengdu.", "plain");

  text(1070, 238, "80 · Two reports reach Chengdu", 18);
  card("palaces", 905, 296, 244, 74, "A new emperor", "Cao Pi builds at Luoyang", 25, "red", news,
    "The report of Wei’s foundation and the palace building repeats what the reader has just seen.");
  card("rumour", 1211, 296, 279, 74, "Xian killed?", "A rumour travels with the news", 30, "ink", news,
    "The narrator introduces Xian’s violent death as hearsay. His departure as Duke of Shanyang is the last action shown. Nobody here has seen him die.", "box", "dashed");
  link("wei", "palaces", "Word of the new reign", news, "News of the accession reaches the west.", { tint: "red", line: "dotted" });
  card("mourning", 1065, 414, 405, 62, "Liu Bei mourns", "His officials put on mourning too", 29, "ink", news,
    "Liu Bei weeps and orders his officials into mourning. The order tells us that Liu Bei believes the news. Xian’s fate remains open.", "plain");
  link("rumour", "mourning", "A death believed", news, "The rumour moves a whole court to mourn.", { line: "dotted" });
  card("shu", 1065, 520, 459, 82, "Han continues", "Liu Bei takes the throne at Chengdu", 37, "teal", claim,
    "Zhuge Liang argues that a descendant of Han must keep its rites alive. Liu Bei, already king of Hanzhong, assumes imperial rank. The narrative has now begun two reigns in one chapter.");
  link("mourning", "shu", "A place to fill", claim, "The ministers press the claim that the realm cannot spend a day without a ruler.", { tint: "teal" });

  rule([[92, 558], [155, 558]]);
  rule([[603, 558], [668, 558]]);
  card("verse", 379, 558, 430, 61, "Chenliu recalls Shanyang", "A poet pairs the displaced rulers", 28, "gold",
    "Chapter 119 · poem after the transfer", "The poem puts the two titles side by side. Its comparison takes us back to Xian riding away. It tells us nothing about the distance between the terraces.", "plain");
  text(379, 623, "119 · The ceremony returns", 18);
  card("huan", 205, 681, 240, 74, "Cao Huan", "Wei yields the seal", 29, "ink", second,
    "Advisers expressly invoke Xian’s precedent. This time the man carrying the seal up onto the terrace belongs to the house of Cao.", "plain");
  card("jin", 550, 681, 252, 74, "Sima Yan", "Jin begins", 36, "gold", second,
    "Sima Yan takes the throne. The advisers have used Cao Pi’s own example to end Wei. Wu has yet to submit.");
  link("huan", "jin", "Wei to Jin", second, "The seal passes from Cao Huan to Sima Yan.", { weight: 5, tint: "gold" });
  // Selecting either accession traces the paired ceremonies along the right margin.
  for (const [a, b, y, z] of [["wei", "jin", 313, 664], ["jin", "wei", 698, 327]]) {
    const x = a === "wei" ? 718 : 739;
    link(a, b, a === "wei" ? "The Simas watch" : "The example of Wei", "Chapters 80 and 119 · terrace poems",
      "The verse at the first transfer looks forward. The later poem looks back to the two rulers who must leave.",
      { onFocus: a, via: [[x, y], [x, z]], bend: "elbow", line: "dashed", tint: "gold" });
  }
  stage(787, "gold");
  card("chenliu", 379, 869, 500, 62, "Cao Huan must leave", "His new title is Prince of Chenliu", 31, "ink",
    "Chapter 119 · dismissal to Jinyong", "Like Xian, Cao Huan receives a lesser title and an order to depart at once. He may return only when summoned.", "plain");

  rule([[776, 600], [1350, 600]]);
  text(1065, 642, "98 · A third claim", 18);
  card("quan", 908, 701, 240, 73, "Sun Quan", "Emperor at Wuchang", 27, "teal", "Chapter 98 · Wuchang",
    "Wu’s officials invite Sun Quan to take imperial rank south of Wuchang. He has held power in the east since chapter 29.");
  card("wu", 1220, 701, 257, 73, "Wei hears of it", "A report names the new title", 25, "ink",
    "Chapter 98 · report to Wei", "A memorial at the Wei court reports Sun Quan’s imperial title and alliance with Shu.", "plain");
  link("quan", "wu", "News from Wu", "Chapter 98 · memorial to Wei", "One court reports the claim of another.", { line: "dotted" });
  text(1065, 800, "120 · The last submission", 18);
  card("hao", 908, 862, 240, 73, "Sun Hao", "Wu surrenders", 27, "ink", "Chapter 120 · Jianye",
    "Sun Hao comes before Wang Jun with his hands bound. The scene follows the second abdication.", "plain");
  card("end", 1220, 862, 257, 73, "One realm", "Jin receives Wu", 29, "gold", "Chapter 120 · reunion",
    "Only after Wu falls does the narrative bring the three parts together. The ceremonial echo between chapters 80 and 119 cannot date the reunion.");
  link("hao", "end", "Submission to Jin", "Chapter 120 · Wang Jun", "Wang Jun releases Sun Hao’s bonds and burns his coffin.", { tint: "gold" });
  const limits = "The steps and figures illustrate a repeated ceremony. Their arrangement is imagined. Neither terrace has a fixed site here. The titles follow the Chinese text of chapters 80 and 119.";
  write({ ...common, id, name: "Two claims to Han", books: book(limits),
    note: "Read across chapter 80. Solid arrows follow transfers and decisions. Dots carry news, including a rumour. Select Cao Pi or Sima Yan to pair the ceremonies. " + limits,
    geography: { chart: "diagram", archetype: "board", cartouche: [277, 107], spec } });
}
terrace();

// Each step is a scene. The source index distinguishes several scenes under
// the same chapter heading. Keep those locators even where the clocks differ.
function chronicle() {
  const index = require("../../research/expansion-v2/three-kingdoms.json").timeline.events;
  const chapters = new Map(index.map(e => [e.id, e.locator]));
  const sections = [
    ["opening", "The realm divides", "Chapters 1–38", [
      ["whole", "realm", "Division and reunion", "The opening maxim gives the reader a cycle before the first three brothers have even met."],
      ["oath", "liu", "Peach Garden oath", "Liu Bei, Guan Yu and Zhang Fei become brothers by oath. Their number gives no one a kingdom."],
      ["capital", "north", "Luoyang burns", "Dong Zhuo carries the emperor west towards Chang’an while fire consumes Luoyang."],
      ["shift", "north", "The court moves to Xu", "The emperor returns to the ruins at Luoyang. Cao Cao argues that food will be easier to bring to Xu."],
      ["east", "east", "Sun Ce dies", "Sun Quan takes over in the east. His imperial title comes much later.", "death"],
      ["plain", "north", "Guandu", "Cao Cao’s victory over Yuan Shao changes the balance in the north.", "battle"],
      ["plan", "liu", "Longzhong plan", "If Liu Bei can hold Jing and Yi, ally with Sun Quan and wait for change, Zhuge Liang sees a way forward. The provinces are still aims."],
    ]],
    ["river", "An alliance tested", "Chapters 42–51", [
      ["refuge", "liu", "Refuge at Xiakou", "Liu Bei reaches the river after the flight from Changban."],
      ["debate", "east", "An envoy argues", "Zhuge Liang makes the case for resistance among the scholars of the eastern court."],
      ["pledge", "east", "Sun Quan decides", "Zhou Yu’s advice helps secure an alliance against Cao Cao."],
      ["probe", "north", "Jiang Gan visits", "After the first encounter at Sanjiangkou, Jiang Gan goes to see Zhou Yu."],
      ["letter", "east", "A false surrender", "Kan Ze carries word that Huang Gai will submit to Cao Cao. The letter serves a ruse."],
      ["feast", "north", "River banquet", "Cao Cao entertains his officers on the Yangtze."],
      ["wind", "liu", "A change of wind", "Zhuge Liang performs a rite on Nanping hill. Zhou Yu marvels at the wind. Cao Cao thinks the season explains it."],
      ["clash", "realm", "Red Cliffs", "The fire attack turns the river battle against Cao Cao. The altar scene comes first, whatever brought the wind.", "battle"],
      ["mercy", "liu", "Huarong road", "Guan Yu recalls an old debt and sees the distress of the men before him. He lets Cao Cao through."],
      ["switch", "realm", "Rivals at Nanjun", "The allies have beaten a common enemy. Now their claims compete.", "divergence"],
    ]],
    ["crowns", "Who inherits Han?", "Chapters 65–98", [
      ["province", "liu", "Liu Bei gains Yi", "Liu Zhang yields. Chengdu is now in Liu Bei’s hands."],
      ["king", "liu", "King of Hanzhong", "Liu Bei takes a royal title. An imperial one would raise a different question of loyalty."],
      ["loss", "liu", "Guan Yu retreats", "Guan Yu falls back to Maicheng as the struggle for Jing turns against him."],
      ["wei", "north", "Cao Pi takes power", "Cao Pi accepts the throne from Xian and announces Wei. A poem points ahead to the Simas."],
      ["duke", "north", "Xian rides away", "Cao Pi makes Xian Duke of Shanyang and orders him to leave.", "milestone", "Chapter 80 · below the terrace"],
      ["rumour", "liu", "Mourning in Chengdu", "A rumour of Xian’s violent death travels with news of Cao Pi’s reign. Liu Bei orders mourning. We know what he has heard.", "revelation", "Chapter 80 · news from the north"],
      ["shu", "liu", "Liu Bei continues Han", "His ministers urge him to keep the rites of Han alive. Liu Bei takes the throne in Chengdu."],
      ["heir", "liu", "Trust at Baidicheng", "Liu Bei entrusts his son Liu Shan to Zhuge Liang."],
      ["rui", "north", "Cao Rui succeeds", "Cao Pi leaves instructions for the support of his son. Cao Rui becomes emperor of Wei.", "milestone", "Chapter 91 · Cao Pi’s last illness"],
      ["quan", "east", "Emperor at Wuchang", "Sun Quan ascends the altar at Wuchang and takes imperial rank.", "milestone", "Chapter 98 · Wuchang"],
      ["wu", "north", "A memorial to Wei", "A memorial tells the Wei court of Sun Quan’s new title and his alliance with Shu.", "revelation"],
    ]],
    ["endings", "Three endings", "Chapters 104–120", [
      ["star", "liu", "Zhuge Liang dies", "At Wuzhang the chancellor leaves his military teaching to Jiang Wei. Asked who can take up affairs of state, he names Jiang Gongyan.", "death"],
      ["coffin", "liu", "A coffin returns", "When Yang Yi brings Zhuge Liang’s coffin to Chengdu, Liu Shan goes out to meet it. His father once mourned on the strength of a rumour.", "milestone", "Chapter 105 · mourning at Chengdu"],
      ["simas", "north", "The Simas rise", "The Sima family takes control of government in Wei. The Cao emperors still hold the throne.", "milestone", "Chapter 107 · opening heading and coup"],
      ["liang", "east", "Sun Liang succeeds", "Sun Quan dies. Zhuge Ke installs Sun Liang as emperor.", "milestone", "Chapter 108 · the Wu succession"],
      ["surrender", "liu", "Liu Shan submits", "Liu Chen protests at his father’s decision and dies at the ancestral temple."],
      ["jin", "north", "Wei yields to Jin", "Cao Huan presents the seal to Sima Yan. A poem brings back the day Xian became Duke of Shanyang."],
      ["hao", "east", "Sun Hao chosen", "The court of Wu passes over Sun Xiu’s young son and chooses Sun Hao.", "milestone", "Chapter 120 · council in Wu"],
      ["end", "realm", "Wu submits to Jin", "Wang Jun releases Sun Hao from his bonds. The narrator can finally tell of reunion.", "convergence"],
    ]],
  ];
  const events = [], segments = [], eras = [], regions = {};
  let left = 161;
  for (const [segment, label, dates, scenes] of sections) {
    const t0 = events.length + 0.5;
    for (const [key, track, name, note, kind = "milestone", extra] of scenes) {
      const locator = extra || chapters.get(key);
      const t = events.length + 1;
      events.push({ id: key, name, date: locator.split(" · ")[0], ...cited(locator, note), books: [title],
        t, segment, order: t, readingOrder: t, track, kind, era: segment, major: true, certainty: "canonical" });
    }
    const t1 = events.length + 0.5;
    segments.push({ id: segment, t0, t1, weight: scenes.length, mode: "linear", breakAfter: segment !== "endings" });
    eras.push({ id: segment, label, dates, t0, t1, segment, kind: "era" });
  }
  for (const [i, seg] of segments.entries()) {
    const width = (1366 - 161 - 3 * 17) * seg.weight / events.length;
    regions[eras[i].label] = [round(left), 72, round(width), 858];
    left += width + 17;
  }
  const ticks = ["whole", "shift", "plan", "refuge", "letter", "wind", "switch", "province", "wei", "heir", "quan", "star", "surrender", "end"].map(key => {
    const { t, segment, date } = events.find(e => e.id === key);
    return { t, segment, major: true, label: date.replace("Chapter ", "") };
  });
  const links = [
    ["plan", "province", "foreshadow", "Yi within reach", "Chapters 38 and 65", "A place in the adviser’s forecast becomes a possession."],
    ["pledge", "clash", "convergence", "Common cause", "Chapters 44 and 49", "Sun Quan’s decision brings the allies together on the river."],
    ["letter", "clash", "causal", "A fleet in disguise", "Chapters 47 and 49", "The offer of surrender prepares Cao Cao to welcome the approaching vessels."],
    ["wei", "rumour", "divergence", "News to Chengdu", "Chapter 80 · the transfer and its report", "One report gets the reign right. The death comes as a rumour."],
    ["wei", "jin", "foreshadow", "Terrace poems", "Chapters 80 and 119", "The verse after the first transfer looks ahead to the Simas. The second looks back to Shanyang."],
    ["quan", "wu", "causal", "Memorial to Wei", "Chapter 98 · accession and report", "Sun Quan’s imperial claim reaches a rival court."],
  ].map(([from, to, kind, label, locator, note]) =>
    ({ from, to, label, kind, books: [title], ...cited(locator, note), certainty: kind === "foreshadow" ? "inferred" : "canonical" }));
  const tracks = [["realm", "The realm", "Division and reunion", umber], ["north", "The north", "Han, Wei and Jin", rust],
    ["liu", "Liu Bei’s cause", "Oath and heirs", jade], ["east", "The east", "The Sun family", "#474f8b"]]
    .map(([id, label, sublabel, tint]) => ({ id, label, sublabel, kind: "thread", tint }));
  const chronology = {
    basis: "Read the numbered chapters of the Chinese text from the opening maxim to the surrender of Wu. Each step advances one chosen scene. Chapter 80 takes four steps, from the transfer to Cao Pi through Liu Bei’s accession.",
    uncertainty: "The gaps between scenes measure no lapse of time. The narrator shows Xian leaving alive. The report of his death remains a rumour even after Chengdu goes into mourning.",
    travel: "Compare the news that reaches Chengdu in chapter 80 with the memorial that reaches Wei in chapter 98. In each case the reader sees an accession before a rival hears of it.",
    refs: [0],
  };
  write({ ...common, id: id + "-timeline", name: "One chapter, two reigns", note: chronology.basis,
    books: book(chronology.uncertainty, [{ name: "From oath to reunion", stops: events.map(e => e.name), note: chronology.travel, refs: [0] }]),
    places: { regions },
    geography: { chart: "timeline", archetype: "chronicle", cartouche: [280, 40], calendar: "The 120 chapters · selected scenes",
      scale: { unit: "scene", xLeft: 161, xRight: 1366, breakGap: 17, segments }, axis: { label: "Chapter", ticks },
      tracks, events, links, eras, chronology } });
}
chronicle();

// The middle branch starts with an oath and ends with a son who disagrees
// with his father. A fork on each side keeps the last ruler on his own line.
function families() {
  const bands = [], nodes = [], edges = [], vignettes = [], houses = [];
  const text = (x, y, text, size = 21, italic = false) => ({ at: [x, y], text, size, italic });
  function branch(house, name, color, left, right, rows, members, links, gloss) {
    const gap = 16;
    const t = tree({ rows, left: left + 10, right: right - 10, gap });
    houses.push({ id: house, name, color });
    bands.push({ id: house, kind: "house", label: name, left, right, top: 110, bottom: 740 });
    const width = Math.floor((right - left - 2 * gap - 24) / 3);
    for (const [key, row, label, epithet, locator, note, solid] of members) {
      t.person(key, row, label, epithet, { house, size: 17, w: house === "liu" ? 163 : width, h: 75,
        solid: !!solid, major: !!solid, ...cited(locator, note) });
    }
    for (const [a, b, locator, description, kind = "parent", label] of links) {
      // Genealogy edges accept a note only. Cite its passage there, with
      // the numbered source and locator also available on the person.
      t.link(a, b, kind, { note: locator + " · " + description, ...(label && { label, pinLabel: true }) });
    }
    const layout = t.layout();
    if (layout.crossings.length) throw Error(layout.crossings.join("\n"));
    const cx = (left + right) / 2;
    // Centre the two sets of siblings and keep each son under his father.
    const offset = house === "liu" ? 118 : (width + gap);
    layout.nodes.forEach((n, i) => {
      n.at[0] = round(cx + offset * members[i][7]);
      // The oath forms a triangle on paper. It leaves all three men peers.
      if (house === "liu") {
        if (n.id === "liang") delete n.generation;
        else n.generation = Math.max(0, n.generation - 1);
      }
    });
    nodes.push(...layout.nodes);
    edges.push(...layout.edges);
    const [locator, line1, line2, line3] = gloss;
    vignettes.push({ name: line1, ...cited(locator, line2 + " " + line3), marks: [
      text(cx, 791, line1, 26), text(cx, 832, line2, 20, true), text(cx, 862, line3, 20, true),
    ] });
  }
  const brothers = "Chapter 79 · the seven steps", oath = "Chapter 1 · Peach Garden oath";
  const trust = "Chapter 85 · the last instructions", shrine = "Chapter 118 · the ancestral temple";
  const change = "Chapter 114 · the choice of Cao Huan", heirs = "Chapter 108 · the heirs of Wu";
  branch("cao", "The Cao family", rust, 30, 468, [204, 405, 621], [
    ["cao", 0, "Cao Cao", "King of Wei", "Chapters 78–80 · succession",
      "Cao Pi follows his father as king. After taking Xian’s throne he honours Cao Cao as emperor.", false, 0],
    ["zhi", 1, "Cao Zhi", "The poet", brothers,
      "Cao Pi sets his brother the task of composing a poem within seven steps. A second poem brings the elder brother to tears.", false, -1],
    ["pi", 1, "Cao Pi", "Wei begins", "Chapters 79–80 · brothers and abdication",
      "Cao Cao’s son receives the imperial throne from Xian. The succession to his father and the transfer from Han are separate acts.", true, 0],
    ["yu", 1, "Cao Yu", "Prince of Yan", change,
      "The narrator identifies the new emperor by naming both his father Cao Yu and his grandfather Cao Cao.", false, 1],
    ["rui", 2, "Cao Rui", "Pi’s son", "Chapter 91 · the new emperor",
      "Cao Pi’s son succeeds him. The text distinguishes his mother Lady Zhen from Empress Guo, who raises him.", false, 0],
    ["huan", 2, "Cao Huan", "Wei ends", "Chapters 114 and 119 · accession and abdication",
      "The grandson of Cao Cao who yields the seal is a son of Cao Yu. Other emperors have held the throne since Cao Rui.", false, 1],
  ], [
    ["cao", "zhi", brothers, "Cao Zhi and Cao Pi share a father."],
    ["cao", "pi", "Chapter 80 · posthumous honours", "Cao Pi honours his father as emperor."],
    ["cao", "yu", change, "Cao Yu stands between Cao Cao and Cao Huan."],
    ["pi", "rui", "Chapter 91 · succession", "Cao Rui gives Cao Pi a posthumous title as his father."],
    ["yu", "huan", change, "The new ruler is the son of the Prince of Yan."],
  ], ["Chapters 80, 114 and 119", "Two grandsons", "Cao Rui succeeds his father.", "His cousin Cao Huan yields the seal."]);

  branch("liu", "The Peach Garden", jade, 478, 922, [190, 346, 512, 678], [
    ["guan", 0, "Guan Yu", "Sworn brother", oath,
      "Guan Yu joins the other men at Zhang Fei’s home. All three burn incense in the garden.", false, -1],
    ["fei", 0, "Zhang Fei", "Sworn brother", oath,
      "Zhang Fei proposes that the three recruits swear brotherhood among his flowering peach trees.", false, 1],
    ["bei", 1, "Liu Bei", "Han continues", "Chapters 1 and 80 · garden and accession",
      "Liu Bei tells Zhang Fei of his kinship with the imperial house. Later his advisers urge him to preserve the rites of Han.", true, 0],
    ["shan", 2, "Liu Shan", "Son and heir", "Chapters 85 and 118 · accession and submission",
      "The son whom Liu Bei entrusts to his chancellor eventually chooses surrender at Chengdu.", false, -1],
    ["liang", 2, "Zhuge Liang", "The chancellor", trust,
      "Liu Bei asks his sons to serve their chancellor as a father. Liu Bei leaves his heir in the chancellor’s care.", false, 1],
    ["chen", 3, "Liu Chen", "The fifth son", shrine,
      "He protests that father and son should perish together for the dynasty. His father orders him out.", false, -1],
  ], [
    ["guan", "fei", oath, "The same oath binds all three men.", "bond", "Oath"],
    ["guan", "bei", oath, "The men make themselves brothers.", "bond"],
    ["fei", "bei", oath, "Zhang Fei proposes the bond.", "bond"],
    ["bei", "shan", trust, "Liu Bei leaves instructions for his son.", "parent", "Father"],
    ["liang", "shan", trust, "Liu Bei charges the chancellor with his son’s future.", "bond", "Trust"],
    ["shan", "chen", shrine, "Liu Chen is the fifth son of Liu Shan."],
  ], ["Chapters 85 and 118", "A father’s charge", "Liu Shan inherits Han.", "His own son would die to keep it."]);

  branch("sun", "The Sun family", umber, 932, 1370, [204, 405, 621], [
    ["ce", 0, "Sun Ce", "Elder brother", "Chapter 29 · succession in the east",
      "Sun Ce passes authority to his brother. Neither man takes imperial rank in this scene.", false, -0.8],
    ["quan", 0, "Sun Quan", "Emperor of Wu", "Chapters 29 and 98 · succession and accession",
      "Sun Quan follows Sun Ce in the east. His own imperial accession waits until chapter 98.", true, 0.8],
    ["he", 1, "Sun He", "Heir set aside", heirs,
      "Sun Quan strips his son of the place of heir. Sun He dies without taking the throne.", false, -1],
    ["sun-liang", 1, "Sun Liang", "Takes the throne", heirs,
      "Sun Quan names him heir after the fall of Sun He. Zhuge Ke installs him on the death of his father.", false, 0],
    ["xiu", 1, "Sun Xiu", "Liang’s brother", "Chapter 113 · the invitation to Hulin",
      "The prince invited to take the throne after Sun Liang is another son of Sun Quan.", false, 1],
    ["hao", 2, "Sun Hao", "Wu submits", "Chapter 120 · council and surrender",
      "Sun Hao follows Sun Xiu as ruler. His father was Sun He, the heir set aside in chapter 108.", false, -1],
  ], [
    ["ce", "quan", "Chapter 29 · death of Sun Ce", "Sun Quan takes over from his brother.", "kin", "Brothers"],
    ["quan", "he", heirs, "Sun Quan names and then removes his son as heir."],
    ["quan", "sun-liang", heirs, "Sun Quan’s son succeeds him."],
    ["quan", "xiu", "Chapter 113 · the invitation to Hulin", "The narrator identifies Sun Xiu as a son of Sun Quan."],
    ["he", "hao", "Chapter 120 · council in Wu", "The new emperor is Sun He’s son."],
  ], ["Chapters 108 and 120", "A branch restored", "Sun Hao succeeds his uncle.", "His father never reigned."]);
  // The reader otherwise estimates cohorts by height on the page.
  // Use the people in the cited passages to give the scrubber its scope.
  const eras = [
    { id: "brothers", label: "The oath and the east", dates: "1 and 29", order: 0,
      note: "The Peach Garden oath makes one set of brothers. Sun Quan succeeds a brother by birth." },
    { id: "crowns", label: "The imperial claims", dates: "78–98", order: 1,
      note: "Follow Cao Pi and Liu Bei in chapter 80 and Sun Quan in chapter 98." },
    { id: "heirs", label: "The later heirs", dates: "108–120", order: 2,
      note: "Read back up the branches from Sun Hao, Liu Chen and Cao Huan." },
  ];
  const scenes = [
    ["bei", "guan", "fei", "ce", "quan"],
    ["cao", "pi", "zhi", "rui", "bei", "shan", "liang", "guan", "fei", "ce", "quan"],
    ["cao", "yu", "huan", "shan", "chen", "quan", "he", "sun-liang", "xiu", "hao"],
  ];
  for (const n of nodes) n.eraOrders = scenes.flatMap((group, i) => group.includes(n.id) ? [i] : []);
  const limits = "These are selected branches of three families. Each branch begins afresh. The filled names belong to the three men whose imperial claims we read in chapters 80 and 98.";
  write({ ...common, id: id + "-kin", name: "Brothers and heirs", books: book(limits),
    note: "Which son inherits a throne? Follow the fathers down each branch. The men at the top of the middle panel swear brotherhood. Liu Bei later asks his sons to treat Zhuge Liang as a father. " + limits,
    geography: { chart: "genealogy", cartouche: [700, 55], nodes, edges, bands, houses, vignettes, dynamic: { eras } } });
}
families();

// The lower band is a comparison of what the two generations see at
// Chengdu, kept entirely outside the projection.
function riverMap(basin) {
  const points = require("../../data/volume-locations.json")[work];
  const projection = flat([0, 0, 1400, 730], [101, 28, 123, 37.5]);
  const controls = Object.entries(points).map(([id, [lon, lat]]) => ({ id, lon, lat, at: projection.at(lon, lat) }));
  const fit = fitProjection({ controls, kind: "equirectangular", scale: { distance: 300, units: "km" }, barAtLatitude: 32.75 });
  if (fit.maxResidual >= 4 || fit.inversions.length) throw Error("Check the modern city points");
  const anchors = Object.fromEntries(controls.map(({ id, at }) => [id, at]));
  const coast = shores(projection, basin.land);
  const rivers = streams(projection, basin.rivers);
  const settlements = {}, titles = {}, parts = [];
  function caption(name, x, y, size = 17, kind = "chamber", angle = 0) {
    titles[name] = [round(x), round(y), angle, size, kind];
  }
  const stone = "#bfab89", pale = "#f3deb5";
  function hall(tint) {
    const roof = (w, y, height) => group(
      shape([[-w, y - 6], [-w * 0.72, y - 4], [-w * 0.4, y - height], [w * 0.4, y - height],
        [w * 0.72, y - 4], [w, y - 6], [w * 0.82, y], [-w * 0.82, y]], "roof", tint),
      shape(box(-w * 0.44, y - height - 2, w * 0.88, 2), "metal", ink),
      times(13, i => line([[(i - 6) * w / 16, y - height], [(i - 6) * w / 9, y - 1]], 0.6, "wall", 1.6)));
    const storey = (w, y, h) => group(shape(box(-w, y - h, w * 2, h), "cutaway", pale),
      times(5, i => shape(box((i - 2) * w / 2 - 1.4, y - h, 2.8, h), "roof", tint)));
    return group(
      shape(box(-53, -13, 106, 9), "masonry", stone, "brick"),
      storey(34, -13, 24), shape(box(-8, -32, 16, 20), "interior", ink),
      roof(52, -37, 14), storey(24, -48, 12), roof(39, -60, 17),
      times(4, i => shape(box(-12 - i * 3, -12 + i * 3, 24 + i * 6, 3), "foundation", stone)));
  }
  function court(key, tint, scale, note, wings) {
    const at = anchors[key], [x, y] = at;
    settlements[key] = { at, major: true, kind: "illustrated", offset: [0, 25] };
    if (wings) for (const k of [-1, 1]) parts.push(place(hall(tint), x + 75 * k * scale, y - 5, { scale: 0.53 * scale }));
    parts.push(place(hall(tint), x, y, { scale }));
    caption(note, key === "Luoyang" ? x - 27 : x, y + 49, 17);
  }
  court("Luoyang", rust, 1.27, "80 · Cao Pi builds here", true);
  court("Chengdu", jade, 1.08, "80 · Liu Bei claims Han", true);
  court("Jianye", umber, 1, "120 · Sun Hao submits", true);
  settlements.Xu = { at: anchors.Xu, major: true, kind: "city", offset: [18, 7] };
  caption("14 · Han moves to Xu", 901, 301, 16);
  settlements["Wuzhang plains"] = { at: anchors["Wuzhang plains"], major: true, kind: "camp", offset: [0, 29] };
  caption("104 · Zhuge Liang dies", 464, 301, 16);
  caption("Yellow River", 977, 118, 17, "river", -42);
  caption("Wei River", 503, 216, 15, "river", -10);
  caption("Han River", 558, 337, 17, "river", 8);
  caption("Huai River", 921, 372, 17, "river");
  caption("Yangtze", 549, 537, 24, "river", 4);
  caption("East China Sea", 1297, 573, 17, "sea", -26);
  caption("Three courts", 748, 60, 28, "polity");
  caption("Different chapters, different rulers", 748, 87, 17);

  // The same posture and scale on both sides of the divider. In chapter
  // 105 the chancellor’s coffin gives a second mourning a visible object.
  const floor = 903, scale = 6.4;
  const mourner = (x, flip, pose) => person(x, floor, { pose, scale, dress: "robe", tint: "#eee4cf", hat: "bun", flip });
  const { coffin, altar } = require("../kit/figures");
  parts.push(shape(box(0, 730, 1400, 230), "interior", "#f5e4c2"),
    line([[700, 751], [700, 933]], 1.2), line([[377, floor], [667, floor]], 2),
    line([[727, floor], [1020, floor]], 2),
    mourner(411, false, "bow"), mourner(471, false, "kneel"),
    altar(580, floor, { scale, cloth: "#ece1cb" }),
    coffin(925, floor, { scale: scale }), mourner(752, false, "bow"), mourner(806, false, "kneel"));
  caption("80 · A rumour", 209, 796, 25, "polity");
  caption("Liu Bei hears that Xian was killed.", 209, 839, 19);
  caption("Chengdu mourns from afar.", 209, 872, 19);
  caption("105 · A coffin", 1188, 796, 25, "polity");
  caption("Liu Shan goes out to meet", 1188, 839, 19);
  caption("Zhuge Liang’s returning coffin.", 1188, 872, 19);

  const routes = [], passages = [];
  function journey(prefix, name, tint, time, note, scenes) {
    const visits = scenes.map(([key, place, label, locator, explanation, event]) => ({
      id: prefix + "/" + key, place, label, ...cited(locator, explanation),
      links: [{ label: "In reading order", hash: "#three-kingdoms-timeline?event=" + event }],
    }));
    routes.push({ name, stops: visits.map(v => v.place), visits, note, refs: [0], major: true, time, tint });
  }
  // Each bow indicates only the named departure and arrival, irrespective
  // of intermediate places. Do not draw a path for the news of Xian.
  function bow(from, to, height) {
    const [x, y] = anchors[from], [u, v] = anchors[to];
    const via = [0.25, 0.5, 0.75].map(t => [round(x + t * (u - x)), round(y + t * (v - y) + height * 4 * t * (1 - t))]);
    passages.push({ from, to, directed: true, via });
  }
  journey("court", "The court at Xu", "#615288", "Chapter 14",
    "After the flight west in chapter 6, Xian has come back to Luoyang. Follow only the later move from there to Xu.", [
      ["return", "Luoyang", "A ruined capital", "Chapter 14 · the emperor returns", "Xian finds the palace burnt and the streets overgrown. Food is scarce.", "shift"],
      ["move", "Xu", "A new court", "Chapter 14 · Cao Cao’s proposal", "Cao Cao presses Xian to move. At Xu new buildings rise for the court.", "shift"],
    ]);
  bow("Luoyang", "Xu", 17);
  journey("news", "Cao Pi and the news", rust, "Chapter 80",
    "Cao Pi moves from Xu to Luoyang. The chapter then turns west to Liu Bei and the mourners at Chengdu.", [
      ["xu", "Xu", "Cao Pi leaves", "Chapter 80 · after the storm", "Cao Pi suspects uncanny forces in the palace at Xuchang, the city called Xu earlier in the book.", "wei"],
      ["palaces", "Luoyang", "Building for Wei", "Chapter 80 · the new palaces", "Cao Pi goes to Luoyang and builds on a grand scale. News of this work reaches a rival court.", "wei"],
      ["mourning", "Chengdu", "A rumour of death", "Chapter 80 · Liu Bei mourns", "The account of Cao Pi’s reign comes with a rumour that Xian has been killed. Liu Bei orders public mourning. The reader last saw Xian ride away.", "rumour"],
    ]);
  bow("Xu", "Luoyang", -17);
  passages.push({ from: "Luoyang", to: "Chengdu", directed: true,
    break: "Chapter 80 turns to the news in Chengdu. Cao Pi stays behind and the bearers’ road is left untold." });
  journey("coffin", "The chancellor returns", jade, "Chapters 104–105",
    "The army delays its mourning until the withdrawal has begun. Liu Shan later goes out from Chengdu to meet Zhuge Liang’s coffin.", [
      ["camp", "Wuzhang plains", "Silence in the camp", "Chapter 104 · last orders", "Zhuge Liang has ordered his death kept quiet. Yang Yi leads the withdrawal with the coffin.", "star"],
      ["welcome", "Chengdu", "Liu Shan weeps", "Chapter 105 · the coffin arrives", "The officers bring the coffin back after the crisis at Nanzheng. The ruler leads the mourners out of the city and orders the coffin taken to the chancellor’s residence.", "coffin"],
    ]);
  bow("Wuzhang plains", "Chengdu", -31);
  journey("shan", "Liu Shan loses Shu", jade, "Chapters 118–119",
    "After Shu’s surrender Liu Shan is moved to Luoyang. The man who receives him is Sima Zhao.", [
      ["house", "Chengdu", "A family divided", "Chapter 118 · ancestral temple", "Liu Shan decides to submit despite his son’s protests. Fighting continues after the surrender.", "surrender"],
      ["duke", "Luoyang", "Duke of Anle", "Chapter 119 · arrival before Sima Zhao", "Sima Zhao gives Liu Shan a title and a residence. Wei has yet to yield the throne to Jin.", "jin"],
    ]);
  bow("Chengdu", "Luoyang", 98);
  journey("hao", "Sun Hao loses Wu", umber, "Chapter 120",
    "Sun Hao submits to Wang Jun at Jianye and later appears before the Jin emperor in Luoyang.", [
      ["bound", "Jianye", "The last surrender", "Chapter 120 · Jin troops enter Jianye", "The officials remind Sun Hao of Liu Shan’s example. Wang Jun receives the bound ruler of Wu.", "end"],
      ["audience", "Luoyang", "A seat at court", "Chapter 120 · Sun Hao’s audience", "The Jin emperor tells Sun Hao that a seat has long awaited him. Sun Hao replies that he had prepared a seat in the south for the emperor too.", "end"],
    ]);
  bow("Jianye", "Luoyang", -69);
  const limits = "Curves join the named ends of journeys. The roads, distances travelled and sites of the terraces remain open. The city marks and mourning scenes are imagined.";
  write({ ...common, id: id + "-land", name: "Mourning in Chengdu", anchors,
    sources: [...sources, points.Luoyang[3], points["Wuzhang plains"][3],
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/"],
    note: "Compare the two receptions in Chengdu, then follow the defeated rulers to Luoyang. " + limits +
      " North is up. Modern city points, rivers and coast come from Natural Earth 1:10m v5.1.2. Xu uses Xuchang and Jianye uses Nanjing. Wuzhangyuan (GeoNames, CC BY 4.0) gives the region of the camp. The scale applies at 32.75° north on the upper map.",
    geography: { chart: "land", cartouche: [218, 62], compass: [1244, 144], climate: "none", panels: { y: [730] },
      scale: { ...fit.scale, width: round(fit.scale.width), label: "300 km at 32.75° N" } },
    places: { settlements, titles, regions: { "The northern court": [553, 56, 486, 330], "The two mournings": [14, 729, 1372, 217],
      "From camp to Chengdu": [28, 161, 550, 471], "The fall of Wu": [651, 55, 694, 548] } },
    land: { coast, rivers }, scene: group(parts), passages, books: book(limits, routes) });
}

// Cropped public-domain Natural Earth v5.1.2 vectors. Coordinates remain
// in degrees so they can be reprojected along with the city marks.
// kit/map.trace over [100,27,124,38], reach .04° on land (islands .02),
// .06° for the Yangtze, Yellow, Wei, Min, Han, Huai, Gan, Xiang, Jialing,
// Wu and Dadu, including the Jinsha and Chang Jiang sections.
riverMap({
  "land": [
    [
      [100,27], [100,38], [118.97,38], [119.26,37.72], [119.26,37.67], [119.04,37.72], [118.96,37.53],
      [118.96,37.3], [119.29,37.14], [119.77,37.15], [119.9,37.25], [119.86,37.36], [120.3,37.6], [120.31,37.67],
      [120.22,37.68], [120.74,37.83], [120.93,37.82], [121.03,37.71], [121.14,37.7], [121.17,37.58], [121.39,37.62],
      [121.43,37.6], [121.38,37.57], [121.57,37.43], [121.68,37.44], [121.59,37.45], [121.64,37.48], [121.99,37.43],
      [122.03,37.53], [122.12,37.56], [122.18,37.42], [122.25,37.46], [122.68,37.42], [122.57,37.34], [122.59,37.3],
      [122.55,37.32], [122.63,37.19], [122.47,37.11], [122.45,37.15], [122.4,37.02], [122.54,37.03], [122.51,36.9],
      [122.41,36.92], [122.44,36.87], [122.32,36.82], [122.19,36.85], [122.27,36.9], [122.16,36.95], [122.17,37.01],
      [122.03,36.9], [122.05,36.98], [121.93,36.99], [121.95,36.94], [121.64,36.83], [121.63,36.74], [121.5,36.77],
      [121.61,36.84], [121.46,36.83], [121.4,36.71], [121.02,36.58], [120.85,36.65], [120.75,36.62], [120.75,36.54],
      [120.85,36.6], [120.96,36.55], [120.95,36.46], [120.87,36.38], [120.81,36.46], [120.71,36.43], [120.72,36.33],
      [120.64,36.32], [120.7,36.16], [120.63,36.12], [120.35,36.04], [120.29,36.06], [120.36,36.19], [120.31,36.27],
      [120.28,36.18], [120.1,36.23], [120.09,36.11], [120.18,35.99], [120.3,35.97], [120.1,35.9], [120,35.73],
      [119.91,35.74], [119.9,35.62], [119.84,35.66], [119.74,35.58], [119.73,35.62], [119.65,35.58], [119.55,35.38],
      [119.42,35.31], [119.36,35.1], [119.22,35.06], [119.19,35], [119.19,34.72], [119.35,34.78], [119.44,34.75],
      [119.65,34.53], [120.26,34.31], [120.4,33.87], [120.5,33.74], [120.48,33.65], [120.75,33.27], [120.83,33.03],
      [120.9,33.01], [120.9,32.81], [120.83,32.7], [121.1,32.5], [121.39,32.38], [121.42,32.25], [121.36,32.23],
      [121.44,32.11], [121.82,31.95], [121.93,31.73], [121.68,31.72], [121.29,31.89], [121.12,31.8], [120.98,31.81],
      [120.81,32.02], [120.63,32.08], [120.49,32.08], [120.27,31.95], [120.13,31.94], [119.99,32.02], [119.84,32.3],
      [119.64,32.36], [119.68,32.28], [119.61,32.2], [119.78,32.2], [119.78,32.11], [120.13,31.91], [120.47,32.03],
      [120.75,31.98], [120.82,31.83], [120.72,31.86], [120.73,31.81], [121.14,31.68], [121.32,31.5], [121.73,31.28],
      [121.98,30.91], [121.91,30.86], [121.54,30.82], [121.02,30.57], [120.81,30.3], [120.7,30.39], [120.48,30.4],
      [120.38,30.27], [120.26,30.3], [120.15,30.2], [120.27,30.28], [120.38,30.25], [120.45,30.37], [120.62,30.37],
      [120.73,30.23], [120.63,30.12], [120.79,30.07], [120.65,30.13], [120.75,30.23], [120.89,30.17],
      [121.25,30.35], [121.43,30.29], [121.72,29.96], [122.14,29.88], [121.87,29.75], [121.69,29.56],
      [121.44,29.52], [121.44,29.42], [121.5,29.48], [121.48,29.39], [121.71,29.54], [121.81,29.49], [121.84,29.54],
      [121.74,29.54], [121.8,29.6], [121.92,29.64], [121.97,29.59], [121.91,29.52], [121.97,29.45], [121.9,29.3],
      [121.99,29.26], [121.94,29.2], [121.79,29.17], [121.84,29.32], [121.79,29.37], [121.72,29.18], [121.65,29.18],
      [121.64,29.31], [121.63,29.19], [121.57,29.31], [121.5,29.18], [121.41,29.16], [121.46,29.13], [121.4,29.11],
      [121.62,29.11], [121.53,29.02], [121.69,29.02], [121.68,28.91], [121.59,28.96], [121.49,28.93],
      [121.67,28.83], [121.62,28.74], [121.35,28.71], [121.14,28.85], [121.3,28.72], [121.26,28.68], [121.51,28.66],
      [121.58,28.5], [121.51,28.49], [121.61,28.48], [121.66,28.34], [121.62,28.29], [121.41,28.3], [121.33,28.15],
      [121.23,28.24], [121.2,28.33], [121.26,28.37], [121.17,28.38], [121.13,28.31], [121.02,28.3], [121.12,28.24],
      [120.97,27.99], [120.61,28.04], [120.56,28.11], [120.59,28.03], [120.84,27.96], [120.87,27.88],
      [120.72,27.72], [120.64,27.76], [120.68,27.66], [120.6,27.57], [120.68,27.48], [120.64,27.38], [120.55,27.4],
      [120.5,27.34], [120.55,27.32], [120.52,27.2], [120.42,27.22], [120.43,27.17], [120.3,27.24], [120.31,27.32],
      [120.2,27.3], [120.18,27.22], [120.35,27.24], [120.42,27.15], [120.38,27.1], [120.24,27.13], [120.26,27]
    ],
    [[122.33,30.02], [122.29,29.93], [122.01,30], [121.97,30.06], [121.96,30.14], [122.09,30.15]],
    [[121.84,31.61], [121.99,31.5], [121.85,31.44], [121.29,31.7], [121.18,31.78], [121.26,31.84]]
  ],
  "rivers": [
    [
      [100.06,27], [100.06,27.17], [100.24,27.36], [100.19,27.51], [100.3,27.83], [100.4,27.85], [100.45,27.5],
      [100.54,27.44], [100.46,27]
    ],
    [
      [102.9,27], [102.94,27.41], [103.13,27.42], [103.5,27.85], [103.56,27.98], [103.44,28.04], [103.45,28.13],
      [103.88,28.33], [103.79,28.53], [103.85,28.67]
    ],
    [[112.78,29.74], [112.89,29.79], [112.94,29.69], [113.02,29.77], [112.93,29.5], [113.13,29.46]],
    [
      [103.85,28.67], [104.46,28.64], [104.6,28.78], [104.99,28.84], [105.12,28.71], [105.56,28.96], [105.88,28.84],
      [105.82,28.96], [105.88,29.05], [106.14,29.09], [106.16,29.23], [106.52,29.41], [106.6,29.62], [106.84,29.59],
      [107.07,29.82], [107.18,29.69], [107.4,29.73], [107.48,29.9], [107.74,29.9], [108.23,30.45], [108.42,30.83],
      [108.64,30.95], [109.96,31.07], [110.66,31], [111.26,30.76], [111.55,30.27], [111.8,30.43], [112,30.29],
      [112.24,30.3], [112.2,30.09], [112.42,29.99], [112.37,29.73], [112.58,29.85], [112.61,29.71], [112.65,29.82],
      [112.79,29.74]
    ],
    [
      [119.61,32.2], [118.77,32.19], [118.43,31.72], [118.32,31.31], [118.01,31.24], [117.95,31.09], [117.79,31.12],
      [117.7,30.8], [117.23,30.67], [117.21,30.51], [116.89,30.42], [116.81,30.1], [116.27,29.79], [115.89,29.73],
      [115.7,29.86], [115.46,29.87], [115.19,30.21], [115.07,30.24], [115.05,30.37], [114.83,30.44], [114.84,30.61],
      [114.6,30.57], [114.43,30.69], [114.3,30.59]
    ],
    [[116.2,29.75], [116.21,29.78]],
    [[113.13,29.46], [113.66,29.95], [113.79,29.93], [114.06,30.09], [113.86,30.23], [114.05,30.24], [114.3,30.59]],
    [[111.48,32.57], [111,32.74]],
    [
      [106.4,33.07], [106.86,33.14], [107.07,33.01], [107.53,33.22], [107.78,33.16], [107.89,33.24], [107.96,33.08],
      [108.27,33.01], [108.24,32.84], [108.62,32.48], [109.13,32.78], [109.3,32.75], [109.4,32.87], [109.74,32.94]
    ],
    [[109.74,32.93], [110.27,32.79], [110.75,32.86], [111,32.74]],
    [
      [111.48,32.57], [111.83,32.08], [112.19,32.02], [112.18,31.8], [112.37,31.69], [112.45,31.55], [112.4,31.33],
      [112.57,31.22], [112.58,31.09], [112.51,31.06], [112.68,30.83], [112.6,30.68], [112.72,30.65], [112.69,30.55],
      [112.87,30.5], [112.92,30.57], [113.12,30.44], [113.47,30.4], [113.65,30.59], [113.83,30.58], [113.94,30.68],
      [114.29,30.57]
    ],
    [[115.98,29.28], [116.2,29.75]],
    [
      [115.03,27], [114.97,27.11], [115.11,27.23], [115.06,27.45], [115.33,27.7], [115.48,28.06], [115.87,28.28],
      [115.8,28.57], [116.03,28.97], [115.98,29.28]
    ],
    [
      [100.07,33.01], [100.8,32.46], [100.8,32.34], [101.01,32.21], [101.01,31.97], [101.19,31.81], [101.42,31.77],
      [101.83,31.86], [102.03,31.71], [102.05,31.3], [101.88,31.11], [101.88,30.91], [102.05,30.7], [102.2,30.21],
      [102.16,29.54], [102.28,29.28], [102.63,29.35], [102.85,29.22], [102.96,29.3], [103.26,29.25], [103.46,29.32],
      [103.64,29.21], [103.55,29.42], [103.72,29.56]
    ],
    [[103.72,29.56], [104,29.12], [104.24,29.02], [104.31,28.87], [104.6,28.78]],
    [
      [106.73,27.32], [106.91,27.27], [106.99,27.36], [107.19,27.35], [107.14,27.24], [107.5,27.45], [107.67,27.38],
      [107.89,27.64], [108.21,27.79], [108.21,28.24], [108.5,28.61], [108.33,28.69], [108.29,29.14], [108.11,29.39],
      [107.95,29.38], [107.88,29.26], [107.56,29.41], [107.4,29.73]
    ],
    [[106.73,27.32], [106.72,27.32]],
    [[106.44,27], [106.45,27.19], [106.73,27.32]],
    [[112.65,27], [112.71,27]],
    [
      [112.75,27], [112.91,27.42], [113.04,27.4], [113.14,27.52], [113.13,27.84], [112.89,27.81], [112.99,27.96],
      [112.95,28.28], [112.77,28.51], [112.81,28.63], [112.71,28.64], [112.88,28.79], [112.99,29.15]
    ],
    [
      [113.72,32.42], [113.85,32.41], [113.95,32.24], [114.13,32.45], [114.44,32.28], [114.95,32.27],
      [115.56,32.41]
    ],
    [[115.56,32.4], [115.99,32.61], [116.17,32.43], [116.29,32.52], [116.44,32.44], [116.52,32.5]],
    [[117.49,27.87], [117.34,27.54], [117.69,27]],
    [
      [106.88,34.21], [106.64,33.97], [106.22,33.76], [106.02,33.51], [106.14,33.32], [106.05,33.2], [106.1,33.08],
      [105.91,32.88], [105.86,32.49], [105.69,32.15], [105.74,31.94], [105.94,31.8], [105.97,31.57], [106.06,31.57],
      [106.02,31.4], [106.26,31.31], [106.21,31.21], [106.4,31.05], [106.19,30.96], [106.07,30.57], [106.28,30.36],
      [106.2,30.2], [106.32,30.07], [106.27,30], [106.52,29.77], [106.46,29.6], [106.59,29.59]
    ],
    [
      [100,33.67], [100.16,33.57], [100.29,33.69], [100.25,33.76], [100.77,33.93], [101,33.73], [101.03,33.88],
      [101.39,33.68], [101.75,33.68], [102.1,33.34], [102.48,33.46], [102.17,33.95], [101.23,34.3], [101.14,34.5],
      [100.93,34.55], [100.86,34.72], [100.67,34.68], [100.34,34.83], [100.27,35.3], [100.13,35.47], [100.3,35.77],
      [100.45,35.78], [100.84,36.14], [101.39,36.05], [101.7,36.18], [101.96,36.05], [102.1,35.83], [102.44,35.89],
      [103.12,35.78], [103.36,35.91], [103.19,35.99], [103.45,36.19], [104.03,36.08], [104.02,36.18],
      [104.23,36.37], [104.71,36.61], [104.59,36.83], [104.34,36.9], [104.32,37.17], [105,37.47], [105.88,37.59],
      [105.99,37.89], [106.16,38]
    ],
    [
      [110.51,38], [110.74,37.76], [110.79,37.56], [110.64,37.42], [110.66,37.28], [110.37,37.02], [110.39,36.69],
      [110.5,36.52], [110.45,36.14], [110.62,35.6], [110.34,35.2], [110.27,34.64]
    ],
    [
      [104.06,34.99], [104.2,35.13], [104.44,35.11], [104.72,34.98], [104.76,34.83], [104.89,34.76], [105.63,34.71],
      [105.88,34.56], [106.49,34.52], [106.68,34.38], [108.28,34.2], [108.61,34.25], [109.07,34.47], [109.21,34.43],
      [109.33,34.55], [109.6,34.51], [109.98,34.67], [110.29,34.62]
    ],
    [
      [114.84,35.02], [114.85,35.18], [115.07,35.38], [115.34,35.49], [115.5,35.72], [116.03,35.97], [116.08,36.11],
      [116.58,36.41], [116.78,36.7], [117.11,36.8], [117.24,37.03], [117.63,37.25], [118.21,37.38], [118.33,37.6],
      [119.03,37.8]
    ],
    [
      [110.27,34.64], [110.53,34.58], [110.88,34.67], [111.14,34.82], [111.56,34.86], [111.9,35.1], [112.78,34.8],
      [113.35,34.97], [113.87,34.88], [114,34.95], [114.63,34.9], [114.83,35.02]
    ]
  ]
});
