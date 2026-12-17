// node tools/generators/three-kingdoms.js [data/three-kingdoms-...]
// The comparison follows the two terrace passages. The map follows people,
// never a rumour, and the chronicle follows the order in which we hear of them.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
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
// The full Chinese text stays at index zero on every view. The shorter
// witnesses open the passages where a second reading matters to the argument.
function witnesses(...numbers) {
  const chapters = numbers.map(n =>
    "https://zh.wikisource.org/wiki/" + encodeURIComponent("三國演義") + "/" +
    encodeURIComponent("第" + String(n).padStart(3, "0") + "回"));
  const list = [...sources, ...chapters];
  const references = (...selection) => [0, ...selection.map(n => numbers.indexOf(n) + 1)];
  const edition = (limits, routes = []) => [{ title, sources: list, limits, routes }];
  function reading(locator, note) {
    const citedChapters = locator.split(" · ")[0].match(/\d+/g).map(Number);
    return { locator, note, refs: references(...numbers.filter(n => citedChapters.includes(n))) };
  }
  return { list, references, edition, reading };
}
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
  const { list, edition, reading } = witnesses(80, 98, 119, 120);
  const spec = [];
  const text = (x, y, text, size, style = "heading", tint) =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight = 1) => spec.push({ mark: "rule", points, weight });
  function card(id, x, y, w, h, titleText, text, size, tint, locator, note, shape = "box", line) {
    spec.push({ mark: "card", id, name: titleText, title: titleText, text, size, tint, shape, line,
      box: [x - w / 2, y - h / 2, w, h], books: [title], ...reading(locator, note), weight: size > 30 ? 3 : 1.7 });
  }
  function link(from, to, name, locator, note, options) {
    spec.push({ mark: "link", from, to, id: from + "-" + to, name, books: [title], ...reading(locator, note),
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
  text(943, 168, "Solid arrows trace actions   ·   Dots carry news   ·   A broken frame marks hearsay", 16, "label");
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
  write({ ...common, sources: list, id, name: "Two claims to Han", books: edition(limits),
    note: "Read across chapter 80. Solid arrows follow transfers and decisions. Dots carry news, including a rumour. Select Cao Pi or Sima Yan to pair the ceremonies. " + limits,
    geography: { chart: "diagram", archetype: "board", cartouche: [277, 107], spec } });
}
terrace();

// Each step is a scene. The source index distinguishes several scenes under
// the same chapter heading. Keep those locators even where the clocks differ.
function chronicle() {
  const { list, references, edition } = witnesses(29, 80, 85, 91, 98, 108, 119, 120);
  const index = require("../../research/expansion-v2/three-kingdoms.json").timeline.events;
  const chapters = new Map(index.map(e => [e.id, e.locator]));
  const sections = [
    ["opening", "The realm divides", "Chapters 1–38", [
      ["whole", "realm", "Division and reunion", "The opening maxim gives the reader a cycle before the first three brothers have even met."],
      ["oath", "liu", "Peach Garden oath", "Liu Bei, Guan Yu and Zhang Fei become brothers by oath. Their number gives no one a kingdom."],
      ["deposition", "north", "Xian enthroned", "Dong Zhuo has the reigning emperor reduced to Prince of Hongnong. The new ruler is the Prince of Chenliu, the same title Cao Huan will receive when he loses Wei.", "milestone", "Chapter 4 · the change of ruler"],
      ["capital", "north", "Luoyang burns", "Dong Zhuo carries the emperor west towards Chang’an while fire consumes Luoyang."],
      ["chang-an", "north", "Dong Zhuo killed", "In Chang’an Lü Bu strikes down the man who drove the court west. The conspirators’ victory gives the emperor little respite. Dong Zhuo’s former officers turn back on the city.", "death", "Chapter 9 · the ambush at court"],
      ["shift", "north", "The court moves to Xu", "The emperor returns to the ruins at Luoyang. Cao Cao argues that food will be easier to bring to Xu."],
      ["uncle", "realm", "An imperial uncle", "Xian has the family record read at Xu. He recognises Liu Bei as his uncle. Cao Cao’s advisers can already see the danger of giving his rival that standing.", "revelation", "Chapter 20 · the imperial genealogy"],
      ["escape", "liu", "Out of Cao Cao’s reach", "Liu Bei offers to intercept Yuan Shu. Command of an expedition to Xuzhou gives him a way out of Xu.", "milestone", "Chapter 21 · after the talk of heroes"],
      ["terms", "liu", "Guan Yu’s terms", "Surrounded, Guan Yu bargains through Zhang Liao. He will serve Han and leave once he knows where Liu Bei is. Cao Cao accepts the risk.", "milestone", "Chapter 25 · the three conditions"],
      ["passes", "liu", "Through five passes", "Guan Yu leaves Cao Cao to rejoin his sworn brother. His new horse carries him through the fighting. At Huarong the memory of these killings will weigh against killing Cao Cao.", "battle", "Chapter 27 · the five passes"],
      ["east", "east", "Sun Ce dies", "Sun Quan takes over in the east. His imperial title comes much later.", "death"],
      ["plain", "north", "Guandu", "Cao Cao’s victory over Yuan Shao changes the balance in the north.", "battle"],
      ["banquet", "liu", "Flight from a feast", "Liu Biao asks Liu Bei to preside at Xiangyang. Warned of danger, the guest slips out by the west gate. The city will soon see him refuse to enter from the east.", "milestone", "Chapter 34 · Cai Mao’s plot"],
      ["plan", "liu", "Longzhong plan", "If Liu Bei can hold Jing and Yi, ally with Sun Quan and wait for change, Zhuge Liang sees a way forward. The provinces are still aims."],
    ]],
    ["river", "An alliance tested", "Chapters 40–55", [
      ["muster", "north", "Cao Cao marches", "Xiahou Dun brings news of defeat back to Xu. Cao Cao takes command of the expedition south. The death of Liu Biao leaves the succession in Jing in dispute.", "milestone", "Chapter 40 · preparations at Xu"],
      ["flight", "liu", "A gate refused", "Liu Bei turns away from Xiangyang when men fight over admitting him. Civilians continue with him towards Jiangling. Cao Cao’s pursuit overtakes them near Dangyang.", "milestone", "Chapter 41 · the east gate of Xiangyang"],
      ["refuge", "liu", "Refuge at Jiangxia", "Zhuge Liang proposes defending Xiakou. Guan Yu stays to hold it while Liu Bei accepts Liu Qi’s invitation to regroup at Jiangxia. Lu Su finds him there."],
      ["jiangling", "north", "Jiangling yields", "Cao Cao hurries to forestall Liu Bei at Jiangling. Officials deliver the city. He sends a challenge east just as Sun Quan’s court is considering how to respond.", "milestone", "Chapter 42 · the surrender at Jiangling"],
      ["mission", "east", "Lu Su’s invitation", "Sun Quan sends Lu Su to offer condolences. He leaves Jiangxia with the very adviser who proposed a partnership in the east.", "milestone", "Chapter 42 · the boat for Chaisang"],
      ["debate", "east", "An envoy argues", "Zhuge Liang makes the case for resistance among the scholars of the eastern court."],
      ["pledge", "east", "Sun Quan decides", "Zhou Yu’s advice helps secure an alliance against Cao Cao."],
      ["probe", "north", "Jiang Gan visits", "Jiang Gan visits Zhou Yu after the encounter at Sanjiangkou. His prize is a letter implicating two naval commanders. Only when their heads arrive does Cao Cao realise that he has been tricked."],
      ["wounds", "east", "Huang Gai beaten", "Huang Gai and Zhou Yu agree in private on a public beating. Lu Su’s distress shows how well it works. Zhuge Liang has already guessed what the apparent victim will offer Cao Cao.", "milestone", "Chapter 46 · the punishment and Lu Su’s protest"],
      ["letter", "east", "A false surrender", "Kan Ze carries word that Huang Gai will submit. Why is there no date? The messenger argues that a defector must wait for an opening. Leaving the time unspecified makes the deception more credible."],
      ["chain", "north", "The fleet linked", "Pang Tong prescribes iron rings and broad planks to steady the ships for northern soldiers. Cao Cao orders his smiths to work. A burning ship will now endanger its neighbours.", "milestone", "Chapter 47 · Pang Tong’s advice"],
      ["feast", "north", "River banquet", "Cao Cao kills Liu Fu for objecting to the words of his song at the river banquet. Later Cheng Yu warns of the danger of fire among the chained ships. This time Cao Cao laughs."],
      ["wind", "liu", "A change of wind", "Zhuge Liang performs a rite on Nanping hill. Zhou Yu marvels at the wind. Cao Cao thinks the season explains it."],
      ["clash", "realm", "Red Cliffs", "Cheng Yu sees the approaching ships riding high in the water. A cargo of grain would weigh them down. Cao Cao finally heeds the warning, too late to stop the fire attack.", "battle"],
      ["mercy", "liu", "Huarong road", "Cao Cao appeals to Guan Yu’s sense of obligation. Guan Yu recalls his gifts and the five passes, sees the distress of the men before him and lets them through. In camp Zhuge Liang produces the written pledge."],
      ["switch", "realm", "Rivals at Nanjun", "Zhou Yu rides up to Nanjun to find Zhao Yun already holding it. The reports that follow give Jingzhou and Xiangyang to the same supposed ally. The river victory has left possession undecided.", "divergence"],
      ["changsha", "liu", "Guan Yu at Changsha", "Guan Yu spares Huang Zhong when his horse falls. In the next encounter an arrow finds Guan Yu’s helmet. Suspicion of collusion throws Changsha into revolt.", "battle", "Chapter 53 · the duels with Huang Zhong"],
      ["hefei", "east", "Retreat from Hefei", "Sun Quan gives up the siege and returns to Nanxu. Taishi Ci, wounded in the attempt to get inside, dies soon afterwards.", "battle", "Chapter 53 · Taishi Ci’s stratagem"],
      ["wedding", "east", "Marriage at Nanxu", "Zhou Yu hoped to hold Liu Bei hostage for Jing. Instead Sun Quan’s sister marries him and helps him get away.", "divergence", "Chapters 54–55 · the wedding and escape"],
    ]],
    ["crowns", "Who inherits Han?", "Chapters 56–98", [
      ["pledge-jing", "east", "Jing on loan", "The debt survives the wedding. Once more Lu Su comes for Jing. When Liu Bei objects to taking the west from a kinsman, Zhou Yu offers to do it for him. The offer conceals a plan to seize Jing.", "milestone", "Chapter 56 · a fresh demand for Jing"],
      ["invitation", "liu", "Guest in Yi", "Liu Zhang goes to Fu to welcome the man he wants to defend his province. Liu Bei refuses to kill his host at the feast.", "milestone", "Chapters 60–61 · the banquet at Fu"],
      ["child", "east", "A child on the river", "The scheme is to exchange Liu Bei’s child for Jing. His wife takes A Dou aboard. Zhao Yun and Zhang Fei recover the boy while allowing Sun Quan’s sister to sail on.", "milestone", "Chapter 61 · the intercepted boat"],
      ["ambush", "liu", "A false farewell", "Liu Bei uses his intended departure as an excuse to summon the guardians of the pass. The way to Fu now opens by force. An invited guest has turned against his host.", "milestone", "Chapter 62 · the plan at Jiameng"],
      ["charge", "liu", "Jing in trust", "After Pang Tong’s death Liu Bei calls Zhuge Liang west. The adviser charges Guan Yu to resist Cao Cao in the north and make peace with Sun Quan in the east.", "milestone", "Chapter 63 · instructions for Guan Yu"],
      ["province", "liu", "Liu Bei gains Yi", "Liu Zhang yields. Chengdu is now in Liu Bei’s hands."],
      ["king", "realm", "King of Hanzhong", "Liu Bei takes a royal title. An imperial one would raise a different question of loyalty."],
      ["xiangyang", "liu", "Xiangyang falls", "Guan Yu captures Xiangyang and presses on towards Fan. The advance draws him away from Jing just as Sun Quan weighs how to take it.", "battle", "Chapter 73 · victory outside Xiangyang"],
      ["boats", "east", "Boats in disguise", "Lü Meng’s men wear white and pass for traders. The guards on the riverbank lose their chance to light the warning fires. The defence on which Guan Yu counted has failed.", "milestone", "Chapter 75 · the river crossing"],
      ["loss", "liu", "Guan Yu retreats", "Guan Yu falls back to Maicheng as the struggle for Jing turns against him."],
      ["brother", "liu", "Death of Guan Yu", "Captured with his son, Guan Yu refuses to serve Sun Quan. A severed head sent north will draw Cao Cao into the question of who bears responsibility.", "death", "Chapter 77 · the captives and the gift"],
      ["poet", "north", "A poem for a brother", "Cao Pi first tests Cao Zhi on a picture. Then he asks for a poem on brothers that must never use the word. The poet turns to beans and the stalks burning under them.", "milestone", "Chapter 79 · the second challenge"],
      ["wei", "north", "Cao Pi takes power", "Cao Pi accepts the throne from Xian and announces Wei. A poem points ahead to the Simas."],
      ["duke", "realm", "Xian rides away", "Cao Pi makes Xian Duke of Shanyang and orders him to leave.", "milestone", "Chapter 80 · below the terrace"],
      ["rumour", "liu", "Mourning in Chengdu", "A rumour of Xian’s violent death travels with news of Cao Pi’s reign. Liu Bei orders mourning. We know what he has heard.", "revelation", "Chapter 80 · news from the north"],
      ["shu", "realm", "Liu Bei continues Han", "Liu Bei fears looking like a usurper himself. Zhuge Liang feigns illness and warns that disappointed officers will desert him. Assured that he can keep Han’s rites alive, Liu Bei takes the throne in Chengdu."],
      ["revenge", "liu", "War for a brother", "Liu Bei prepares to avenge Guan Yu despite objections. Zhang Fei dies before the armies can join. The expedition must now answer for two brothers.", "milestone", "Chapter 81 · preparations to attack Wu"],
      ["xiaoting", "east", "Fire at Xiaoting", "Lu Xun burns the camps. Liu Bei escapes to Baidicheng. Across the river his wife hears a false report of his death and takes her own life.", "battle", "Chapter 84 · the burning camps and the rumour in Wu"],
      ["heir", "liu", "Trust at Baidicheng", "Liu Shan has stayed behind in Chengdu. His younger brothers hear their father’s charge in person. Zhuge Liang must sustain the heir, and all three are to serve the chancellor as a father."],
      ["south", "liu", "Meng Huo yields", "After the seventh capture Zhuge Liang offers to release his opponent again. Meng Huo comes with his household to submit. The chancellor restores his lands.", "milestone", "Chapter 90 · the seventh release"],
      ["rui", "north", "Cao Rui succeeds", "Cao Pi leaves instructions for the support of his son. Cao Rui becomes emperor of Wei.", "milestone", "Chapter 91 · Cao Pi’s last illness"],
      ["memorial", "liu", "The northern march", "In his memorial Zhuge Liang reminds Liu Shan of the trust placed in him at the death of Liu Bei. The chancellor leaves for Hanzhong to carry out that charge.", "milestone", "Chapter 91 · memorial before departure"],
      ["jieting", "liu", "Loss of Jieting", "Ma Su takes the high ground against orders. The loss of the road forces Zhuge Liang back towards Hanzhong. In camp the chancellor enforces the sentence against his own choice of commander.", "battle", "Chapters 95–96 · the hill and the reckoning"],
      ["quan", "east", "Emperor at Wuchang", "Zhang Zhao reports a phoenix and a yellow dragon. Sun Quan ascends the altar south of Wuchang, takes imperial rank and names Sun Deng heir. His first act of succession reaches back to honour his parents.", "milestone", "Chapter 98 · Wuchang"],
      ["wu", "north", "A memorial to Wei", "A memorial reports Sun Quan’s title and his alliance with Shu. Cao Rui fears attack on two fronts. Sima Yi questions whether the eastern ally will actually march.", "revelation"],
    ]],
    ["endings", "Three endings", "Chapters 104–120", [
      ["star", "liu", "Zhuge Liang dies", "At Wuzhang the chancellor leaves his military teaching to Jiang Wei. Asked who can take up affairs of state, he names Jiang Gongyan.", "death"],
      ["coffin", "liu", "A coffin returns", "When Yang Yi brings Zhuge Liang’s coffin to Chengdu, Liu Shan goes out to meet it. His father once mourned on the strength of a rumour.", "milestone", "Chapter 105 · mourning at Chengdu"],
      ["fang", "north", "A regency in Wei", "Cao Rui cites Liu Bei’s example when he entrusts Cao Fang to Sima Yi and Cao Shuang. The narrator identifies Fang as an adopted son only after he has taken the throne.", "milestone", "Chapter 106 · Cao Rui’s last charge"],
      ["simas", "north", "The Simas rise", "While Cao Fang is away at the imperial tomb, Sima Yi moves against his fellow regent. Cao Shuang loses his life. The Cao emperor survives under a government now controlled by the Simas.", "milestone", "Chapter 107 · opening heading and coup"],
      ["liang", "east", "Sun Liang succeeds", "The account pauses over the heirs who never ruled. Sun Deng died and Sun He lost his place. Zhuge Ke installs Sun Liang, then becomes the target of a plot at the very court he helped preserve.", "milestone", "Chapter 108 · the Wu succession"],
      ["mao", "north", "Cao Fang deposed", "Sima Shi forces out the young ruler. The dowager’s choice falls on Cao Mao, a grandson of Cao Pi.", "milestone", "Chapter 109 · the dowager’s nomination"],
      ["xiu", "east", "Sun Xiu summoned", "Sun Chen deposes Sun Liang. Envoys bring his brother Sun Xiu from Hulin. The new emperor soon turns against the man who installed him.", "milestone", "Chapter 113 · the summons to Hulin"],
      ["huan", "north", "Cao Mao killed", "An attempt to confront Sima Zhao costs Cao Mao his life. Zhao declines to take the throne and installs Cao Huan.", "death", "Chapter 114 · the southern gate"],
      ["mianzhu", "liu", "Mianzhu falls", "Deng Ai takes the mountain route by Yinping. Zhuge Liang’s son Zhuge Zhan dies trying to bar his way to Chengdu.", "battle", "Chapter 117 · the defence of Mianzhu"],
      ["surrender", "liu", "Liu Shan submits", "Liu Chen protests at his father’s decision and dies at the ancestral temple. The next day Liu Shan goes out through the north gate bound, with a coffin. Deng Ai unties him and burns it."],
      ["anle", "north", "A seat at a feast", "Sima Zhao gives the defeated Liu Shan a title. At a banquet the music of Shu brings the courtiers to tears. Zhao studies the one face that shows no grief.", "milestone", "Chapter 119 · the banquet for the Duke of Anle"],
      ["jin", "north", "Wei yields to Jin", "Cao Huan presents the seal to Sima Yan. A poem brings back the day Xian became Duke of Shanyang."],
      ["hao", "east", "Sun Hao chosen", "The court of Wu passes over Sun Xiu’s young son and chooses Sun Hao.", "milestone", "Chapter 120 · council in Wu"],
      ["fleet", "realm", "A fleet from Yi", "Wang Jun argues that the warships have taken seven years to build and are already deteriorating. A change of ruler in Wu might make the conquest harder. Delay has a cost on both banks.", "milestone", "Chapter 120 · Wang Jun’s memorial"],
      ["end", "realm", "Wu submits to Jin", "The ministers remind Sun Hao of Liu Shan’s surrender. Wang Jun receives another bound ruler and burns another coffin. The narrator can finally tell of reunion.", "convergence"],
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
  const ticks = ["whole", "uncle", "plain", "flight", "probe", "clash", "changsha", "province", "loss", "wei", "heir", "quan", "coffin", "liang", "surrender", "end"].map(key => {
    const { t, segment, date } = events.find(e => e.id === key);
    return { t, segment, major: true, label: date.replace("Chapter ", "") };
  });
  const links = [
    ["mission", "debate", "causal", "Aboard with Lu Su", "Chapters 42 and 43", "A visit of condolence brings the envoy who will make the case against surrender."],
    ["plan", "province", "foreshadow", "Yi within reach", "Chapters 38 and 65", "A place in the adviser’s forecast becomes a possession."],
    ["pledge", "clash", "convergence", "Common cause", "Chapters 44 and 49", "Sun Quan’s decision brings the allies together on the river."],
    ["letter", "clash", "causal", "A fleet in disguise", "Chapters 47 and 49", "The offer of surrender prepares Cao Cao to welcome the approaching vessels."],
    ["wei", "rumour", "divergence", "News to Chengdu", "Chapter 80 · the transfer and its report", "One report gets the reign right. The death comes as a rumour."],
    ["wei", "jin", "foreshadow", "Terrace poems", "Chapters 80 and 119", "The verse after the first transfer looks ahead to the Simas. The second looks back to Shanyang."],
    ["brother", "revenge", "causal", "The oath remembered", "Chapters 77 and 81", "A sworn brother’s death sends Liu Bei to war against his former allies."],
    ["xiaoting", "heir", "causal", "The court in exile", "Chapters 84 and 85", "The fugitive emperor stays in Baidicheng and summons the chancellor to his bedside."],
    ["mianzhu", "surrender", "causal", "The road lies open", "Chapters 117 and 118", "News of the death of Zhuge Zhan and his son brings Liu Shan’s ministers together to decide what remains possible."],
    ["quan", "wu", "causal", "Memorial to Wei", "Chapter 98 · accession and report", "Sun Quan’s imperial claim reaches a rival court."],
  ].map(([from, to, kind, label, locator, note]) =>
    ({ from, to, label, kind, books: [title], ...cited(locator, note), certainty: kind === "foreshadow" ? "inferred" : "canonical" }));
  const tracks = [["realm", "The realm", "Claims and contests", umber], ["north", "The north", "Han, Wei and Jin", rust],
    ["liu", "Liu Bei’s cause", "Oath and heirs", jade], ["east", "The east", "The Sun family", "#474f8b"]]
    .map(([id, label, sublabel, tint]) => ({ id, label, sublabel, kind: "thread", tint }));
  const chronology = {
    basis: "Count scenes in reading order. Chapter 80 takes four steps. Compare the fathers’ charges in 85 and 91, the eastern succession in 29, 98 and 108, then the transfer and final surrender in 119 and 120.",
    uncertainty: "The gaps between scenes measure no lapse of time. The narrator shows Xian leaving alive. The report of his death remains a rumour even after Chengdu goes into mourning.",
    travel: "Compare the news that reaches Chengdu in chapter 80 with the memorial that reaches Wei in chapter 98. In each case the reader sees an accession before a rival hears of it.",
    refs: references(29, 80, 85, 91, 98, 108, 119, 120),
  };
  const routes = [{ name: "From oath to reunion", stops: events.map(e => e.name), note: chronology.travel, refs: [0] }];
  function thread(name, ids, note, ...chapters) {
    routes.push({ name, stops: ids.map(id => events.find(e => e.id === id).name), note, refs: references(...chapters) });
  }
  thread("An emperor’s kin", ["shift", "uncle", "escape", "banquet", "plan", "invitation", "ambush", "province", "king", "rumour", "shu"],
    "The family record gives Liu Bei standing in Han long before he has land of his own. By chapter 80 the imperial uncle can claim to preserve the dynasty.", 80);
  thread("Believing a messenger", ["mission", "debate", "pledge", "probe", "wounds", "letter", "chain", "feast", "wind", "clash", "mercy"],
    "A real embassy brings allies together. A forged letter and a feigned surrender exploit the enemy’s readiness to believe. Follow the consequences all the way to the fugitive Cao Cao.");
  thread("The price of the oath", ["oath", "terms", "passes", "mercy", "changsha", "charge", "xiangyang", "boats", "loss", "brother", "revenge", "xiaoting", "heir"],
    "Guan Yu spares two opponents and loses his own refuge. By the time Liu Bei meets his chancellor at Baidicheng, loyalty to the dead has cost him an army.", 85);
  thread("Sons and guardians", ["heir", "south", "rui", "memorial", "jieting", "star", "coffin", "fang", "simas", "mao", "huan", "jin"],
    "Compare the deathbed charges in chapters 85, 91 and 106. Sima Yi accepts responsibility for two successive Wei emperors. His son deposes one and his grandson receives the seal of another.", 85, 91, 119);
  thread("Who speaks for Wu?", ["east", "mission", "pledge", "switch", "hefei", "wedding", "pledge-jing", "child", "boats", "xiaoting", "quan", "wu", "liang", "xiu", "hao", "end"],
    "Sun Quan accepts his brother’s command long before he claims imperial rank. The court outlasts two rivals and passes over a child just before its final reign.", 29, 98, 108, 120);
  thread("How reports change a court", ["wei", "duke", "rumour", "shu", "xiaoting", "quan", "wu", "star", "coffin"],
    "One emperor rides away and another survives a rout. Reports of death reach Chengdu and Wu. Compare what the reader has seen with the later ceremonies around Zhuge Liang’s coffin.", 80, 98);
  thread("What is Jing worth?", ["plan", "jiangling", "switch", "wedding", "pledge-jing", "child", "charge", "boats", "loss"],
    "Trace one province through a proposal, a race for stores, a written promise, a marriage, an attempted exchange for a child and a surprise attack. Each party acts on a different understanding of possession.");
  thread("What a defeated ruler carries", ["deposition", "wei", "duke", "mao", "surrender", "anle", "jin", "fleet", "end"],
    "Look for the seal at a change of dynasty and the coffin at a capitulation. The court of Wu explicitly recalls Liu Shan’s fate. His treatment at Luoyang becomes an argument for surrender.", 80, 119, 120);
  write({ ...common, sources: list, id: id + "-timeline", name: "One chapter, two reigns", note: chronology.basis,
    books: edition(chronology.uncertainty, routes),
    places: { regions },
    geography: { chart: "timeline", archetype: "chronicle", cartouche: [280, 40], calendar: "The 120 chapters · selected scenes",
      scale: { unit: "scene", xLeft: 161, xRight: 1366, breakGap: 17, segments }, axis: { label: "Chapter", ticks },
      tracks, events, links, eras, chronology } });
}
chronicle();

// Four independent pedigrees. Keep oath and adoption separate from descent.
// A row is a drawing aid, not necessarily a generation.
function families() {
  const { list, references, edition, reading } = witnesses(29, 80, 85, 91, 98, 106, 108, 114, 119, 120);
  const bands = [], nodes = [], edges = [], unions = [], vignettes = [], houses = [];
  function branch(house, name, color, left, top, members, links, pairs, gloss) {
    const right = left + 662;
    houses.push({ id: house, name, color });
    bands.push({ id: house, kind: "house", label: name, left, right, top, bottom: top + 400 });
    for (const [key, column, row, generation, label, epithet, locator, note, solid] of members) {
      const at = [left + [89, 250, 412, 573][column], top + 57 + row * (house === "sima" ? 120 : 83)];
      nodes.push({ id: key, name: label, epithet, house, size: 17, w: 125, h: 53, at,
        ...(generation !== null && { generation }), solid: !!solid, major: !!solid, ...reading(locator, note) });
    }
    for (const [from, to, locator, description, kind = "parent", label] of links) {
      edges.push({ from, to, kind, note: locator + " · " + description, ...(label && { label, pinLabel: true }) });
    }
    for (const [a, b, children, note] of pairs) {
      unions.push({ id: a + "-" + b, partners: [a, b], kind: "marriage", children, note });
    }
    const [locator, line1, line2, line3] = gloss;
    vignettes.push({ name: line1, ...reading(locator, line2 + " " + line3), marks: [
      { at: [left + 331, top + 361], text: line1, size: 20 },
      { at: [left + 331, top + 385], text: line2 + " " + line3, size: 17, italic: true },
    ] });
  }
  const brothers = "Chapter 79 · the seven steps", oath = "Chapter 1 · Peach Garden oath";
  const trust = "Chapter 85 · the last instructions", shrine = "Chapter 118 · the ancestral temple";
  const change = "Chapter 114 · the choice of Cao Huan", heirs = "Chapter 108 · the heirs of Wu";
  branch("cao", "The Cao family", rust, 30, 89, [
    ["cao", 1, 0, 0, "Cao Cao", "King of Wei", "Chapters 78–80 · succession",
      "Cao Pi follows his father as king. After taking Xian’s throne he honours Cao Cao as emperor."],
    ["zhi", 0, 1, 1, "Cao Zhi", "The poet", brothers,
      "Cao Pi sets his brother the task of composing a poem within seven steps. A second poem brings the elder brother to tears."],
    ["pi", 1, 1, 1, "Cao Pi", "Wei begins", "Chapters 79–80 · brothers and abdication",
      "Cao Cao’s son receives the imperial throne from Xian. The succession to his father and the transfer from Han are separate acts.", true],
    ["zhen", 2, 1, 1, "Lady Zhen", "Rui’s mother", "Chapter 91 · the wooden figure",
      "Once the wife of Yuan Xi, she bears Cao Pi a son. A false accusation costs her life. Her son honours her as empress after he takes the throne."],
    ["yu", 3, 1, 1, "Cao Yu", "Prince of Yan", "Chapters 106 and 114 · two accounts of Cao Yu",
      "The accession passage calls him a son of Cao Cao. In chapter 106, when he declines the regency, this text calls the Prince of Yan a son of Emperor Wen, Cao Pi. This branch follows chapter 114."],
    ["lin", 0, 2, 2, "Cao Lin", "Prince of Donghai", "Chapter 109 · the new ruler’s descent",
      "After the dowager proposes a grandson of Cao Pi, the narrator names the intervening generation. Lin is the father of Cao Mao."],
    ["rui", 1, 2, 2, "Cao Rui", "Pi’s son", "Chapter 91 · the new emperor",
      "Cao Pi’s son succeeds him. The text distinguishes his mother Lady Zhen from Empress Guo, who raises him."],
    ["guo", 2, 2, 1, "Empress Guo", "Raises Rui", "Chapter 91 · Lady Zhen’s fall",
      "Guo gains the title of empress after plotting against Zhen. Childless herself, she brings up Zhen’s son as her own. Her place here beside Rui shows that act of care."],
    ["huan", 3, 2, 2, "Cao Huan", "Wei ends", "Chapters 114 and 119 · accession and abdication",
      "The grandson of Cao Cao who yields the seal is a son of Cao Yu. Other emperors have held the throne since Cao Rui."],
    ["mao", 0, 3, 3, "Cao Mao", "Takes up arms", "Chapters 109 and 114 · invitation and attack",
      "The dowager proposes him after Cao Fang’s fall. His attempt to confront Sima Zhao ends when Cheng Ji strikes him down."],
    ["fang", 1, 3, 3, "Cao Fang", "Adopted heir", "Chapters 106 and 109 · regency and removal",
      "Cao Rui calls Fang his young son. Only after the accession does the narrator say he was adopted and his origins kept secret. Sima Shi later forces him out."],
  ], [
    ["cao", "zhi", brothers, "Cao Zhi and Cao Pi share a father."],
    ["cao", "pi", "Chapter 80 · posthumous honours", "Cao Pi honours his father as emperor."],
    ["cao", "yu", change, "Cao Yu stands between Cao Cao and Cao Huan."],
    ["pi", "lin", "Chapter 109 · the new ruler’s descent", "Cao Mao’s father is a son of Cao Pi."],
    ["lin", "mao", "Chapter 109 · the invitation", "The new ruler comes from Cao Lin’s branch."],
    ["guo", "rui", "Chapter 91 · the new empress", "Empress Guo brings up Lady Zhen’s child.", "foster"],
    ["rui", "fang", "Chapter 106 · the accession", "The narrator leaves the identity of Fang’s birth parents open.", "adoptive"],
    ["yu", "huan", change, "The new ruler is the son of the Prince of Yan."],
  ], [
    ["pi", "zhen", ["rui"], "Chapter 91 · The account of Cao Pi’s household names Zhen as Rui’s mother. The new emperor gives both parents posthumous titles."],
  ], ["Chapters 80, 114 and 119", "Two grandsons", "Cao Rui succeeds his father.", "His cousin Cao Huan yields the seal."]);

  branch("liu", "The Peach Garden", jade, 708, 89, [
    ["guan", 1, 0, 0, "Guan Yu", "Sworn brother", oath,
      "Guan Yu joins the other men at Zhang Fei’s home. All three burn incense in the garden."],
    ["fei", 3, 0, 0, "Zhang Fei", "Sworn brother", oath,
      "Zhang Fei proposes that the three recruits swear brotherhood among his flowering peach trees."],
    ["gan", 1, 1, 0, "Lady Gan", "Shan’s mother", "Chapters 34 and 85 · birth and honours",
      "At Xinye she gives birth to Liu Shan. The narrator traces his childhood name A Dou to her dream of swallowing the Northern Dipper. The new reign honours her as empress."],
    ["bei", 2, 1, 0, "Liu Bei", "Han continues", "Chapters 1 and 80 · garden and accession",
      "Liu Bei tells Zhang Fei of his kinship with the imperial house. Later his advisers urge him to preserve the rites of Han.", true],
    ["feng", 0, 2, 1, "Liu Feng", "Adopted son", "Chapters 36 and 79 · adoption and execution",
      "Kou Feng takes Liu Bei’s surname. Guan Yu questions the adoption. Years later failure to rescue that same sworn uncle costs Liu Feng his life."],
    ["shan", 2, 2, 1, "Liu Shan", "Son and heir", "Chapters 85 and 118 · accession and submission",
      "The son whom Liu Bei entrusts to his chancellor eventually chooses surrender at Chengdu."],
    ["liang", 1, 2, null, "Zhuge Liang", "The chancellor", trust,
      "Liu Bei asks his sons to serve their chancellor as a father. Liu Bei leaves his heir in the chancellor’s care."],
    ["zhang", 3, 2, 1, "Empress Zhang", "Zhang Fei’s child", "Chapter 85 · proposal at court",
      "On Zhuge Liang’s recommendation Liu Shan takes Zhang Fei’s daughter as empress. The new marriage joins two households already bound by her father’s oath."],
    ["chen", 2, 3, 2, "Liu Chen", "The fifth son", shrine,
      "He protests that father and son should perish together for the dynasty. His father orders him out."],
    ["cui", 3, 3, 2, "Lady Cui", "Chen’s wife", shrine,
      "As Liu Chen prepares to die, she compares his duty to his father with hers to her husband. Her death precedes his visit to the temple."],
  ], [
    ["guan", "fei", oath, "The same oath binds all three men.", "bond", "Oath"],
    ["guan", "bei", oath, "The men make themselves brothers.", "bond"],
    ["fei", "bei", oath, "Zhang Fei proposes the bond.", "bond"],
    ["bei", "feng", "Chapter 36 · Kou Feng bows to Liu Bei", "Guan Yu already sees a problem for the family’s future.", "adoptive"],
    ["fei", "zhang", "Chapter 85 · the new empress", "The court names the late general as her father."],
    ["bei", "shan", trust, "Liu Bei leaves instructions for his son.", "parent", "Father"],
    ["liang", "shan", trust, "Liu Bei charges the chancellor with his son’s future.", "bond", "Trust"],
    ["shan", "chen", shrine, "Liu Chen is the fifth son of Liu Shan."],
  ], [
    ["gan", "bei", [], "Chapters 34 and 85 · Lady Gan bears Liu Bei’s son at Xinye and receives her imperial title after Liu Bei dies."],
    ["shan", "zhang", [], "Chapter 85 · Zhuge Liang proposes Zhang Fei’s daughter as empress. The account of Liu Chen in chapter 118 does not name his mother."],
    ["chen", "cui", [], "Chapter 118 · Husband and wife argue over who should die first after the decision to surrender."],
  ], ["Chapters 85 and 118", "A father’s charge", "Liu Shan inherits Han.", "His own son would die to keep it."]);

  branch("sun", "The Sun family", umber, 30, 508, [
    ["jian", 1, 0, 0, "Sun Jian", "Father of Ce", "Chapters 7 and 98 · campaign and honours",
      "His eldest son Sun Ce accompanies him on the campaign against Liu Biao. The imperial title comes only when his son Sun Quan takes the throne."],
    ["lady-wu", 2, 0, 0, "Lady Wu", "Honoured at court", "Chapter 98 · honours at Wuchang",
      "Sun Quan honours his mother as empress alongside his father. His brother Sun Ce receives a princely title in the same ceremony."],
    ["qiao", 0, 1, 1, "Lady Qiao", "Sun Ce’s wife", "Chapter 29 · Sun Ce’s farewell",
      "Sun Ce asks his wife to send word through her sister. He wants Zhou Yu to give his younger brother unwavering help."],
    ["ce", 1, 1, 1, "Sun Ce", "Elder brother", "Chapter 29 · succession in the east",
      "Sun Ce passes authority to his brother. Neither man takes imperial rank in this scene."],
    ["quan", 2, 1, 1, "Sun Quan", "Emperor of Wu", "Chapters 29 and 98 · succession and accession",
      "Sun Quan follows Sun Ce in the east. His own imperial accession waits until chapter 98.", true],
    ["deng", 0, 2, 2, "Sun Deng", "First heir", "Chapters 98 and 108 · the first crown prince",
      "When Sun Quan becomes emperor he names Deng heir and appoints two assistants. Lady Xu’s son dies before he can succeed."],
    ["he", 1, 2, 2, "Sun He", "Heir set aside", "Chapters 108 and 120 · removal and honours",
      "Sun Quan disinherits his son by Lady Wang of Langya. Sun He dies without taking the throne. When his own son succeeds, He receives a posthumous imperial title."],
    ["sun-liang", 2, 2, 2, "Sun Liang", "Takes the throne", heirs,
      "Sun Quan names Lady Pan’s son heir after the fall of Sun He. Zhuge Ke installs him on the death of his father."],
    ["xiu", 3, 2, 2, "Sun Xiu", "Liang’s brother", "Chapter 113 · the invitation to Hulin",
      "The prince invited to take the throne after Sun Liang is another son of Sun Quan."],
    ["hao", 1, 3, 3, "Sun Hao", "Wu submits", "Chapter 120 · council and surrender",
      "Sun Hao follows Sun Xiu as ruler. His father was Sun He, the heir set aside in chapter 108."],
    ["wu-heir", 3, 3, 3, "Xiu’s son", "Passed over", "Chapter 120 · the succession debate",
      "Sun Xiu entrusts the young prince to Puyang Xing. The ministers doubt a child can govern. Sun Hao takes the throne and gives the boy the title Prince of Yuzhang."],
  ], [
    ["ce", "quan", "Chapter 29 · death of Sun Ce", "Sun Quan takes over from his brother.", "kin", "Brothers"],
    ["quan", "deng", "Chapter 98 · Wuchang", "Sun Quan designates his son as crown prince."],
    ["xiu", "wu-heir", "Chapter 120 · deathbed charge", "The ministers pass over the child their ruler has entrusted to them."],
    ["quan", "he", heirs, "Sun Quan names and then removes his son as heir."],
    ["quan", "sun-liang", heirs, "Sun Quan’s son succeeds him."],
    ["quan", "xiu", "Chapter 113 · the invitation to Hulin", "The narrator identifies Sun Xiu as a son of Sun Quan."],
    ["he", "hao", "Chapter 120 · council in Wu", "The new emperor is Sun He’s son."],
  ], [
    ["jian", "lady-wu", ["ce", "quan"], "Chapters 7, 29 and 98 · Sun Ce campaigns with his father and later entrusts his brother to their mother. Sun Quan honours both parents at his accession."],
    ["qiao", "ce", [], "Chapter 29 · The dying Sun Ce asks his wife to take care of his mother and carry a message for Zhou Yu."],
  ], ["Chapters 108 and 120", "A branch restored", "Sun Hao succeeds his uncle.", "His father never reigned."]);
  const choice = "Chapter 119 · the heir to Jin";
  branch("sima", "The Sima family", "#474f8b", 708, 508, [
    ["fu", 0, 0, 0, "Sima Fu", "A minister of Wei", "Chapters 109, 114 and 119 · three emperors",
      "Sima Shi’s kinsman supports the choice of Cao Mao and later seeks a princely funeral for him. When Cao Huan leaves the terrace, Fu weeps and refuses the new dynasty’s title."],
    ["wang-su", 3, 0, 0, "Wang Su", "Father of Lady Wang", choice,
      "The choice between Zhao’s sons opens with a reminder of their maternal line. Their mother is identified here through Wang Su."],
    ["yi", 1, 0, 0, "Sima Yi", "Regent", "Chapters 106–107 and 119 · regency and ancestral rites",
      "Cao Rui commends his adopted son to Sima Yi. The regent overthrows Cao Shuang. At Jin’s foundation the list of ancestors names both of Yi’s sons."],
    ["shi", 0, 1, 1, "Sima Shi", "Elder brother", "Chapters 109 and 119 · removal and adoption",
      "He deposes Cao Fang. Though he leaves no son of his own, his brother gives him an heir. Jin later accords him imperial honours."],
    ["zhao", 2, 1, 1, "Sima Zhao", "King of Jin", choice,
      "Cao Huan confers the kingship of Jin. Zhao wants the younger of his two sons to inherit out of regard for his own elder brother."],
    ["wang", 3, 1, 1, "Lady Wang", "Wang Su’s child", choice,
      "The account of Sima Zhao’s household begins with his wife, the daughter of Wang Su. Her elder son and her younger son are rivals for a single title."],
    ["you", 1, 2, 2, "Sima You", "Carries Shi’s line", choice,
      "Zhao’s second son continues the line of the childless Sima Shi. The king favours him but his advisers warn of the danger of passing over the elder son."],
    ["yan", 3, 2, 2, "Sima Yan", "King, then emperor", "Chapter 119 · the king’s last gesture",
      "His father can only point to his chosen heir. Yan becomes king before the funeral. To become emperor he asks his ministers about the example of Cao Pi."],
  ], [
    ["fu", "shi", "Chapter 109 · the dowager’s proposal", "The narrator introduces the speaker in favour of Cao Mao as an uncle of Sima Shi’s clan.", "kin"],
    ["wang-su", "wang", choice, "The account of Zhao’s marriage identifies his wife by her father."],
    ["yi", "shi", "Chapter 119 · seven temples", "Shi is one of the two sons named in the closing genealogy."],
    ["yi", "zhao", "Chapter 119 · seven temples", "The new emperor honours his father and grandfather."],
    ["shi", "you", choice, "You continues his uncle’s branch by adoption.", "adoptive"],
  ], [
    ["zhao", "wang", ["you", "yan"], "Chapter 119 · The elder son Yan and younger son You are both children of Zhao and the daughter of Wang Su."],
  ], ["Chapter 119", "Two sons, one title", "Sima You continues his uncle’s line.", "Sima Yan takes his father’s crown."]);
  // Turn in the lane between generations, clear of the adjacent spouses.
  for (const [to, via] of [
    ["feng", [[1120, 272], [797, 272]]],
    ["deng", [[442, 682], [119, 682]]],
    ["lin", [[221, 267], [119, 267]]],
  ]) edges.find(e => e.to === to).via = via;
  edges.find(e => e.from === "fu").via = [[751, 615], [751, 642]];
  // The reader otherwise estimates cohorts by height on the page.
  // Use the people in the cited passages to give the scrubber its scope.
  const eras = [
    { id: "brothers", label: "The oath and the east", dates: "1–36", order: 0,
      note: "The Peach Garden oath makes one set of brothers. Sun Quan succeeds a brother by birth." },
    { id: "crowns", label: "The imperial claims", dates: "78–98", order: 1,
      note: "Follow Cao Pi and Liu Bei in chapter 80 and Sun Quan in chapter 98." },
    { id: "heirs", label: "The later heirs", dates: "106–120", order: 2,
      note: "Read back up the branches from Sun Hao, Liu Chen and Cao Huan." },
  ];
  const scenes = [
    ["bei", "guan", "fei", "gan", "shan", "feng", "jian", "lady-wu", "ce", "qiao", "quan"],
    ["cao", "pi", "zhi", "rui", "zhen", "guo", "yi", "bei", "shan", "liang", "feng", "guan", "fei", "gan", "zhang",
      "ce", "quan", "jian", "lady-wu", "deng"],
    ["cao", "yu", "pi", "rui", "fang", "lin", "mao", "huan", "shan", "chen", "cui", "quan", "deng", "he", "sun-liang",
      "xiu", "hao", "wu-heir", "fu", "wang-su", "yi", "shi", "zhao", "wang", "you", "yan"],
  ];
  for (const n of nodes) n.eraOrders = scenes.flatMap((group, i) => group.includes(n.id) ? [i] : []);
  function path(name, ids, time, note, ...chapters) {
    return { name, stops: ids.map(key => nodes.find(n => n.id === key).name), time, note, refs: references(...chapters) };
  }
  const routes = [
    path("Five emperors of Wei", ["pi", "rui", "fang", "mao", "huan"], "Chapters 80, 91, 106, 109, 114 and 119",
      "Follow the throne across the branches. A son succeeds Cao Pi and an adopted son succeeds Cao Rui. The dowager names a grandson of Cao Pi to replace Fang. After Mao’s death the choice goes back a generation to Cao Yu’s son.", 80, 91, 106, 114, 119),
    path("Who raises the heir?", ["zhen", "pi", "guo", "rui", "fang"], "Chapters 91 and 106",
      "A false charge costs Zhen her life. The new empress raises her child. Rui spares a fawn after his father kills its mother. The boy becomes heir and later entrusts his adopted son to two ministers.", 91, 106),
    path("Who owes an uncle aid?", ["guan", "bei", "feng", "guan", "bei"], "Chapters 1, 36, 76 and 79",
      "The garden oath makes Guan Yu an uncle when Liu Bei adopts Liu Feng. Guan Yu questions the adoption. When the appeal for troops comes, Liu Feng withholds help. Back at Chengdu he faces the father who gave him his new name."),
    path("From oath to marriage", ["guan", "fei", "bei", "liang", "shan", "zhang"], "Chapters 1 and 85",
      "The brothers bind themselves before heaven. At Baidicheng Liu Bei asks his sons to honour the chancellor as a father. In the new court the chancellor helps turn one of the sworn ties into a marriage.", 85),
    path("Who must die for Han?", ["bei", "shan", "chen", "cui", "chen"], "Chapters 80, 85 and 118",
      "The father takes the throne to preserve Han. The heir decides to surrender. His fifth son would die with him. In their own household Lady Cui insists on dying before her husband, who then goes to the temple of his grandfather.", 80, 85),
    path("The seals of the east", ["jian", "ce", "quan", "deng", "he", "sun-liang", "xiu", "hao"], "Chapters 7, 29, 98, 108, 113 and 120",
      "Sun Jian’s eldest son gives his brother the insignia of command. Sun Quan’s first two crown princes never reign. Sun Liang does, then loses the throne to his brother. The court reaches back to the discarded line of Sun He for its last ruler.", 29, 98, 108, 120),
    path("Two younger sons", ["yi", "shi", "zhao", "you", "yan"], "Chapters 108–109 and 119",
      "The brothers inherit power in Wei. Zhao credits his elder brother and wants to favour the young man carrying on Shi’s line. The ministers object. Yan, the elder son, inherits Jin and then demands the realm from Wei.", 108, 119),
    path("A father points", ["zhao", "yan", "xiu", "wu-heir", "hao"], "Chapters 119–120",
      "Two fathers can only point to their heirs. The ministers of Jin act on the gesture immediately. Those of Wu reopen the question as soon as they leave their ruler’s bedside.", 119, 120),
    path("Loyal to which house?", ["shi", "fu", "mao", "huan", "yan", "fu"], "Chapters 109, 114 and 119",
      "Sima Fu helps select one Cao emperor, pleads for his funeral and weeps before his successor. His kinsman Sima Yan, having taken Wei, offers him a title in Jin. Fu declines.", 119),
  ];
  // A name can recur in a tour. Pin the particular claim to its own scene,
  // especially where a character reports another man’s views on the succession.
  function trace(name, prefix, scenes) {
    const route = routes.find(r => r.name === name);
    route.visits = scenes.map(([key, label, locator, note, event], i) => ({
      id: prefix + "/" + key, place: route.stops[i], label, ...reading(locator, note),
      links: event ? [{ label: "Open the scene", hash: "#three-kingdoms-timeline?event=" + event }] : [],
    }));
  }
  trace("Who owes an uncle aid?", "adoption", [
    ["oath", "The first brotherhood", oath,
      "Guan Yu gives Liu Bei a younger brother by oath. That choice later gives an adopted child an uncle.", "oath"],
    ["father", "A father by choice", "Chapter 36 · Kou Feng’s change of name",
      "Liu Bei answers the fear of rivalry with a promise. If he treats the boy as a son, the boy will serve him as a father."],
    ["appeal", "An argument against rescue", "Chapter 76 · Liao Hua waits at Shangyong",
      "Liu Feng calls Guan Yu his uncle. Meng Da counters that Guan Yu opposed his succession and wanted him posted far away. This is Meng Da’s account of the advice.", "loss"],
    ["uncle", "Another pair of brothers", "Chapter 76 · the visit of Zhuge Jin",
      "At Maicheng Guan Yu restrains his own son. Killing the envoy from Wu would wound the bond between the envoy and his brother Zhuge Liang.", "loss"],
    ["judgment", "News arrives too late", "Chapter 79 · the sentence at Chengdu",
      "Liu Bei refuses to excuse his adopted son for listening to Meng Da. Only after the execution does he learn that Liu Feng tore up Meng Da’s invitation to defect."],
  ]);
  trace("A father points", "gesture", [
    ["zhao", "An heir already named", "Chapter 119 · Sima Zhao’s illness",
      "After the ministers oppose his preference for the younger son, Zhao designates Yan. His final gesture confirms that decision in front of the men who will carry it out."],
    ["yan", "A king before the funeral", "Chapter 119 · He Zeng speaks",
      "He Zeng wants the new king installed before the funeral. Yet the hereditary crown of Jin still leaves the throne of Wei to be won.", "jin"],
    ["xiu", "A finger on the future", "Chapter 120 · Puyang Xing at the bedside",
      "Fearing invasion after Jin’s accession, Sun Xiu falls ill. He has his heir bow, takes his minister by the arm and points to the child.", "hao"],
    ["child", "Too young to govern", "Chapter 120 · Wan Yu’s objection",
      "Puyang Xing goes out intending to make the boy emperor. Wan Yu argues that a child could not govern alone and proposes another branch.", "hao"],
    ["hao", "The title travels backwards", "Chapter 120 · first honours of the new reign",
      "The new emperor makes the displaced heir Prince of Yuzhang. For his own father, who never reigned, he reserves an emperor’s posthumous title.", "hao"],
  ]);
  trace("Five emperors of Wei", "wei", [
    ["founder", "A precedent at Fanyang", "Chapter 80 · Jia Xu proposes a public transfer",
      "Cao Pi fears a reputation for usurpation. Jia Xu proposes an audience so that the reigning emperor can be seen handing over the seal.", "wei"],
    ["son", "Rui and the ministers", "Chapter 91 · the sickroom",
      "Cao Pi points out his son to Cao Zhen, Chen Qun and Sima Yi. Cao Xiu comes in afterwards. Those four men raise Rui to the throne.", "rui"],
    ["adoption", "Age before origin", "Chapter 106 · the eight-year-old heir",
      "At the bedside, what matters to Cao Rui is Fang’s youth. The narrator postpones the question of his origins until it is too late to affect the choice.", "fang"],
    ["grandson", "The dowager counts generations", "Chapter 109 · an uncle or a grandson",
      "The dowager objects that the Prince of Pengcheng is her uncle. She can keep her place if the new emperor is a grandson of Cao Pi.", "mao"],
    ["cousin", "A change of name", "Chapter 114 · the new emperor",
      "The man Sima Zhao installs changes his written name from Huang to Huan. The narrative takes us back to Cao Cao through the Prince of Yan.", "huan"],
  ]);
  const limits = "The panels trace four ruling houses in the novel. Heirs passed over appear alongside rulers. Each family starts its own generations. Filled names mark the claims in chapters 80 and 98. Cao Yu’s position follows chapter 114 despite the conflicting parentage in chapter 106.";
  write({ ...common, sources: list, id: id + "-kin", name: "Brothers and heirs", books: edition(limits, routes),
    note: "Which son inherits a throne? Follow the fathers down each branch. The three men at the Peach Garden swear brotherhood. Liu Bei later asks his sons to treat Zhuge Liang as a father. " + limits,
    geography: { chart: "genealogy", cartouche: [700, 55], nodes, edges, unions, bands, houses, vignettes, dynamic: { eras } } });
}
families();

// The lower band is a comparison of what the two generations see at
// Chengdu, kept entirely outside the projection.
function riverMap(basin) {
  // Natural Earth v5.1.2 10m populated places. These are regional controls.
  // The strongholds of Jing and the shifting camps have no individual coordinates.
  const points = {
    ...require("../../data/volume-locations.json")[work],
    "Chang’an": [108.89305, 34.27697], // Xi’an
    Xuzhou: [117.17807, 34.28196],
    Xiangyang: [112.1281, 32.02194],
    "Jing region": [112.22999, 30.32002], // Jingzhou
    Changsha: [112.96805, 28.20192],
    Chaisang: [115.98004, 29.72998], // Jiujiang
    Hefei: [117.27807, 31.85198],
    Nanxu: [119.43048, 32.17573], // Zhenjiang
    Hanzhong: [107.02999, 33.12998],
    Fu: [104.68999, 31.46483], // Mianyang
    Jiameng: [105.87001, 32.43], // Guangyuan
    Baidicheng: [109.51666, 31.05044], // Fengjie
    Xiaoting: [111.27807, 30.70192], // Yichang
  };
  const projection = flat([0, 0, 1400, 730], [101, 28, 123, 37.5]);
  const controls = Object.entries(points).map(([id, [lon, lat]]) => ({ id, lon, lat, at: projection.at(lon, lat) }));
  const fit = fitProjection({ controls, kind: "equirectangular", scale: { distance: 300, units: "km" }, barAtLatitude: 32.75 });
  if (fit.maxResidual >= 4 || fit.inversions.length) throw Error("Check the modern city points");
  const anchors = Object.fromEntries(controls.map(({ id, at }) => [id, at]));
  const coast = shores(projection, basin.land);
  const rivers = streams(projection, basin.rivers);
  // Linked localities only, like Jupp’s figure 4. No inference about which
  // road the funeral column used from any one pass to the next.
  const roads = [
    { name: "Golden Ox Road", kind: "road", minZoom: 1,
      points: [anchors.Chengdu, projection.at(104.39997, 31.13333), // Deyang
        anchors.Fu, anchors.Jiameng, anchors.Hanzhong] },
    { name: "Northern Plank Road", kind: "road", minZoom: 1,
      points: [projection.at(107.14999, 34.38001), // Baoji
        projection.at(106.64, 33.97), projection.at(106.88, 33.62), anchors.Hanzhong] },
  ];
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
  court("Chengdu", jade, 0.8, "80 · Liu Bei claims Han", true);
  court("Jianye", umber, 0.61, "120 · Sun Hao submits", false);
  for (const [key, kind, offset] of [
    ["Chang’an", "city", [22, 5]], ["Xuzhou", "city", [18, 5]],
    ["Xiangyang", "city", [20, 4]], ["Jing region", "fortress", [16, 7]], ["Changsha", "city", [17, -8]],
    ["Chaisang", "port", [0, 26]], ["Hefei", "fortress", [-18, 4]], ["Nanxu", "port", [9, -20]],
    ["Hanzhong", "city", [19, -7]], ["Fu", "city", [16, 4]], ["Jiameng", "pass", [-16, 4]],
    ["Baidicheng", "fortress", [0, -16]], ["Xiaoting", "battlefield", [0, -18]],
  ]) settlements[key] = { at: anchors[key], kind, major: true, offset };
  caption("Golden Ox Road", 253, 379, 16, "chamber", -42);
  caption("Northern Plank Road", 271, 276, 16, "chamber", -12);
  caption("Yi", 144, 385, 29, "polity");
  caption("Jing", 630, 615, 27, "polity");
  caption("Jiangdong", 1115, 578, 24, "polity", -16);
  settlements.Xu = { at: anchors.Xu, major: true, kind: "city", offset: [18, 7] };
  caption("14 · Han moves to Xu", 901, 301, 16);
  settlements["Wuzhang plains"] = { at: anchors["Wuzhang plains"], major: true, kind: "camp", offset: [0, 29] };
  caption("104 · Zhuge Liang dies", 483, 301, 16);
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
  journey("court", "The court at Xu", "#615288", "Chapters 6–14",
    "Xian’s court goes west under compulsion, returns to a ruined capital, then moves again at Cao Cao’s urging. The long return includes the flight through Hongnong and Anyi in chapter 13.", [
      ["burning", "Luoyang", "A capital emptied", "Chapter 6 · Dong Zhuo’s order", "People are driven out before the palaces burn. Dong Zhuo takes the emperor and the palace women west.", "capital"],
      ["ambush", "Chang’an", "The court survives its captor", "Chapter 9 · Lü Bu draws his weapon", "Dong Zhuo dies on his way into court. His former officers bring the fight back to Chang’an.", "chang-an"],
      ["return", "Luoyang", "A ruined capital", "Chapter 14 · the emperor returns", "Xian finds the palace burnt and the streets overgrown. Food is scarce.", "shift"],
      ["move", "Xu", "A new court", "Chapter 14 · Cao Cao’s proposal", "Cao Cao presses Xian to move. At Xu new buildings rise for the court.", "shift"],
    ]);
  bow("Luoyang", "Chang’an", 28);
  bow("Chang’an", "Luoyang", -26);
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
  journey("coffin", "The chancellor returns", jade, "Chapters 91–105",
    "The army delays its mourning until the withdrawal has begun. Liu Shan later goes out from Chengdu to meet Zhuge Liang’s coffin.", [
      ["memorial", "Chengdu", "The northern expedition", "Chapter 91 · the memorial before departure", "Having returned from the south, Zhuge Liang urges Liu Shan to listen to good counsel while he takes the army north.", "memorial"],
      ["base", "Hanzhong", "A base for repeated attacks", "Chapters 91 and 96 · army at Hanzhong", "The army assembles here. When it returns after the loss at Jieting, the chancellor takes responsibility for choosing Ma Su. Further campaigns separate this return from Wuzhang.", "jieting"],
      ["camp", "Wuzhang plains", "Silence in the camp", "Chapter 104 · last orders", "Zhuge Liang has ordered his death kept quiet. Yang Yi leads the withdrawal with the coffin.", "star"],
      ["welcome", "Chengdu", "Liu Shan weeps", "Chapter 105 · the coffin arrives", "The officers bring the coffin back after the crisis at Nanzheng. The ruler leads the mourners out of the city and orders the coffin taken to the chancellor’s residence.", "coffin"],
    ]);
  bow("Chengdu", "Hanzhong", -15);
  bow("Hanzhong", "Wuzhang plains", -14);
  bow("Wuzhang plains", "Chengdu", -31);
  journey("shan", "Liu Shan loses Shu", jade, "Chapters 118–119",
    "After Shu’s surrender Liu Shan is moved to Luoyang. The man who receives him is Sima Zhao.", [
      ["house", "Chengdu", "A family divided", "Chapter 118 · ancestral temple", "Liu Shan decides to submit despite his son’s protests. Fighting continues after the surrender.", "surrender"],
      ["duke", "Luoyang", "Duke of Anle", "Chapter 119 · arrival before Sima Zhao", "Sima Zhao gives Liu Shan a title and a residence. Wei has yet to yield the throne to Jin.", "jin"],
    ]);
  routes.at(-1).visits.at(-1).links.unshift({ label: "The feast at Luoyang", hash: "#three-kingdoms-timeline?event=anle" });
  bow("Chengdu", "Luoyang", 98);
  journey("hao", "Sun Hao loses Wu", umber, "Chapter 120",
    "Sun Hao submits to Wang Jun at Jianye and later appears before the Jin emperor in Luoyang.", [
      ["bound", "Jianye", "The last surrender", "Chapter 120 · Jin troops enter Jianye", "The officials remind Sun Hao of Liu Shan’s example. Wang Jun receives the bound ruler of Wu.", "end"],
      ["audience", "Luoyang", "A seat at court", "Chapter 120 · Sun Hao’s audience", "The Jin emperor tells Sun Hao that a seat has long awaited him. Sun Hao replies that he had prepared a seat in the south for the emperor too.", "end"],
    ]);
  bow("Jianye", "Luoyang", -69);
  journey("uncle", "Liu Bei escapes Cao Cao", jade, "Chapters 20–34",
    "Cao Cao wants the emperor’s newly acknowledged kinsman under his eye. First an expedition, then a series of reverses and changes of patron take Liu Bei out of reach.", [
      ["kin", "Xu", "The family record", "Chapter 20 · Xian consults the genealogy", "Xian recognises an uncle. Cao Cao tells his advisers he can keep the man under control so long as he stays at Xu.", "uncle"],
      ["command", "Xuzhou", "Command at a distance", "Chapter 21 · the mission against Yuan Shu", "Che Zhou receives Liu Bei. After the threat from Yuan Shu passes, Liu Bei sends Cao Cao’s officers back and keeps the troops.", "escape"],
      ["feast", "Xiangyang", "An invitation to preside", "Chapter 34 · the feast at Xiangyang", "Long after losing his northern position and taking refuge with Liu Biao, Liu Bei rides here from Xinye. A warning sends him out through the west gate.", "banquet"],
    ]);
  bow("Xu", "Xuzhou", -21);
  bow("Xuzhou", "Xiangyang", 54);
  journey("southern", "Cao Cao comes south", rust, "Chapters 40–50",
    "An army that takes one city after another cannot hold the river. The Jing pin covers Jiangling here. The last curve resumes after the flight from Red Cliffs.", [
      ["forces", "Xu", "The southern levy", "Chapter 40 · after Xiahou Dun’s defeat", "Cao Cao summons forces for the expedition and leaves Xun Yu and others to guard Xu.", "muster"],
      ["welcome", "Xiangyang", "Outside the walls", "Chapter 41 · after Liu Bei has turned away", "Liu Bei has turned away to spare the civilians. Cao Cao now takes his station outside the same city and receives its welcome.", "flight"],
      ["store", "Jing region", "The race for Jiangling", "Chapter 42 · Deng Yi and Liu Xian come out", "Cao Cao hurries on for fear Liu Bei will arrive by water. The officials surrender. After the river defeat he finds shelter in Nanjun in chapter 50.", "jiangling"],
      ["orders", "Xu", "Cao Ren stays behind", "Chapter 50 · instructions for Nanjun", "Cao Cao leaves a sealed plan with Cao Ren and rides back to Xu with the officials who had yielded Jing.", "mercy"],
    ]);
  bow("Xu", "Xiangyang", -13);
  bow("Xiangyang", "Jing region", 13);
  bow("Jing region", "Xu", 44);
  journey("guan", "Guan Yu’s charge", jade, "Chapters 53–73",
    "First relieved of the guard in Jing for a southern campaign, Guan Yu later takes responsibility for holding it. His next great advance is north.", [
      ["relief", "Jing region", "Change of guard", "Chapter 53 · Zhang Fei is sent overnight", "Zhang Fei takes the watch in Jing so that Guan Yu can lead the attack on Changsha.", "changsha"],
      ["duel", "Changsha", "An arrow and a debt", "Chapter 53 · Huang Zhong aims at the plume", "Guan Yu once allowed his opponent to remount. The return of that mercy costs Huang Zhong the trust of the governor.", "changsha"],
      ["trust", "Jing region", "Eight words to remember", "Chapter 63 · Zhuge Liang leaves Jing", "Guan Yu accepts a double responsibility. Hold off Cao Cao and stay on terms with Sun Quan.", "charge"],
      ["advance", "Xiangyang", "The way to Fan", "Chapter 73 · Cao Ren falls back", "Guan Yu rewards his soldiers and reassures the townspeople. Wang Fu asks who will guard the country behind him.", "xiangyang"],
    ]);
  bow("Jing region", "Changsha", 16);
  bow("Changsha", "Jing region", -25);
  bow("Jing region", "Xiangyang", -13);
  journey("eastern", "Sun Quan’s command", umber, "Chapters 42–53",
    "The ruler who agrees to resist Cao Cao at Chaisang later has to decide when to stop fighting at Hefei.", [
      ["council", "Chaisang", "Before the alliance", "Chapters 42–44 · the council in the east", "From Chaisang Sun Quan sends Lu Su to Liu Bei. He eventually gives Zhou Yu command against Cao Cao.", "pledge"],
      ["siege", "Hefei", "A gate that will not open", "Chapter 53 · the failed inside plot", "The plan depends on men inside Hefei. Zhang Liao learns of it and turns the opening of the gates into an ambush.", "hefei"],
      ["retreat", "Nanxu", "A costly return", "Chapter 53 · Zhang Zhao advises withdrawal", "Sun Quan withdraws by boat. The wounded Taishi Ci dies and Sun Quan orders his burial beneath Beigu Hill.", "hefei"],
    ]);
  bow("Chaisang", "Hefei", -23);
  bow("Hefei", "Nanxu", -70);
  journey("bargain", "Lu Su carries a pledge", "#615288", "Chapter 54",
    "Lu Su hopes to bring back the province of Jing. Instead he brings a written promise to return it later and then a proposal for a marriage.", [
      ["claim", "Jing region", "Condolences for Liu Qi", "Chapter 54 · the question over wine", "Lu Su reminds his hosts that they promised to return Jing after Liu Qi died. Zhuge Liang persuades him to sign a fresh undertaking.", "wedding"],
      ["letter", "Chaisang", "Zhou Yu proposes a trap", "Chapter 54 · Zhou Yu reads the paper", "The commander expects little from a pledge. He wants to use a wedding to get Liu Bei into his power.", "wedding"],
      ["proposal", "Nanxu", "A letter for Sun Quan", "Chapter 54 · Lu Su makes his report", "Lu Su first reports the loan of Jing. He then presents the alternative in Zhou Yu’s letter.", "wedding"],
    ]);
  bow("Jing region", "Chaisang", 34);
  bow("Chaisang", "Nanxu", 48);
  journey("bride", "A bride leaves the east", "#923767", "Chapters 54–56",
    "The same marriage that was meant to detain Liu Bei provides the means of escape. His bride can command men sent by her brother.", [
      ["boats", "Jing region", "A reluctant bridegroom", "Chapter 54 · ten boats", "Liu Bei leaves Zhuge Liang in charge of Jing. Zhao Yun travels with him carrying three instructions to open in turn.", "wedding"],
      ["union", "Nanxu", "A public wedding", "Chapters 54–55 · the match becomes known", "The escort buys wedding provisions in town. Once the marriage is real, Zhou Yu tries to keep Liu Bei in comfort far from Jing.", "wedding"],
      ["pursuit", "Chaisang", "The pursuers catch up", "Chapter 55 · the edge of Chaisang", "Near the boundary, dust betrays the pursuit. Sun Quan’s sister faces down the men sent to fetch the couple back.", "wedding"],
      ["home", "Jing region", "The claim persists", "Chapter 56 · Lu Su returns", "Liu Bei and Zhuge Liang are again in Jing, storing grain and training troops when Lu Su comes to demand the place once more.", "wedding"],
    ]);
  bow("Jing region", "Nanxu", -59);
  bow("Nanxu", "Chaisang", 26);
  bow("Chaisang", "Jing region", 19);
  journey("guest", "Liu Bei enters Yi", jade, "Chapters 60–65",
    "Read the two visits to Fu together. The invited defender goes north on his host’s behalf and comes back with an army of his own.", [
      ["invited", "Jing region", "A request from the west", "Chapter 60 · Fa Zheng visits Liu Bei", "Liu Zhang asks for help against Zhang Lu. Liu Bei must arrange for the defence of Jing before he can accept.", "invitation"],
      ["welcome", "Fu", "The two Lius meet", "Chapters 60–61 · banquet at Fu", "Both armies camp along the Fu River. Liu Bei meets his host in the city but refuses the suggestion that he have Liu Zhang killed.", "invitation"],
      ["garrison", "Jiameng", "The northern guard", "Chapter 61 · orders at Jiameng Pass", "Sent to face the threat from Hanzhong, Liu Bei instead wins over the local people and keeps his soldiers under strict discipline.", "invitation"],
      ["return", "Fu", "An ally turns on his host", "Chapter 62 · the pretended farewell", "Liu Bei uses his announced return to Jing to disarm the guardians of the pass. He is back in Fu when fresh reports come to him.", "ambush"],
      ["seal", "Chengdu", "A host gives way", "Chapter 65 · Liu Zhang hands over the records", "The two men ride into the city together after the surrender. It is Liu Bei who now sits in the hall and makes appointments.", "province"],
    ]);
  bow("Jing region", "Fu", -57);
  bow("Fu", "Jiameng", -21);
  bow("Jiameng", "Fu", 16);
  bow("Fu", "Chengdu", 8);
  journey("last", "The emperor’s last expedition", "#923767", "Chapters 81–85",
    "The same stop at Baidicheng marks an advance and a refuge. The final leg follows the emperor’s coffin, the first one Liu Shan goes out to meet.", [
      ["resolve", "Chengdu", "War for Guan Yu", "Chapter 81 · objections to the campaign", "The new emperor rejects advice to make Wei his first enemy. His army will march east to avenge Guan Yu.", "revenge"],
      ["forward", "Baidicheng", "With the advance guard ahead", "Chapter 82 · arrival at Kui Pass", "Liu Bei takes up quarters in Baidicheng. The leading forces have already moved on.", "revenge"],
      ["fire", "Xiaoting", "Camps on fire", "Chapter 84 · Lu Xun’s attack", "Liu Bei sends his sailors downstream at Xiaoting. Lu Xun’s fire attack destroys the line of camps. The pin gives the district, leaving the individual camps open.", "xiaoting"],
      ["refuge", "Baidicheng", "A palace in a lodging house", "Chapters 84–85 · retreat and last illness", "Zhao Yun helps the emperor escape. Liu Bei will not face his ministers in Chengdu. He turns the station into Yong’an Palace and summons Zhuge Liang.", "heir"],
      ["home", "Chengdu", "The son meets the coffin", "Chapter 85 · the return and the will", "Zhuge Liang leads the funeral party. Liu Shan comes outside the city to meet his father’s coffin. The will is read after the rites.", "heir"],
    ]);
  bow("Chengdu", "Baidicheng", 47);
  bow("Baidicheng", "Xiaoting", -18);
  bow("Xiaoting", "Baidicheng", 20);
  bow("Baidicheng", "Chengdu", 74);
  const limits = "Curves join selected episodes across intervening journeys. The Jing pin groups Jiangling and Jingzhou for orientation. Chapter 51 distinguishes their strongholds. The roads show broad corridors. The terraces, camps and individual tracks remain unplaced.";
  write({ ...common, id: id + "-land", name: "Mourning in Chengdu", anchors,
    sources: [...sources, points.Luoyang[3], points["Wuzhang plains"][3],
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
      "https://qinshuroads.org/docs/html/Shu_Roads_Introduction.htm",
      "https://www.forestry.gov.cn/c/www/szxx/515054.jhtml"],
    note: "Compare the two receptions in Chengdu, then follow the defeated rulers to Luoyang. " + limits +
      " The halls and figures are imagined. Regional labels mark no fixed borders. North is up. City points, rivers and coast use Natural Earth 1:10m v5.1.2. The road corridors follow Jupp’s figure 4 and the account of the Golden Ox road at Jianmen. Wuzhangyuan (GeoNames, CC BY 4.0) locates the plains. The scale applies at 32.75° north on the upper map.",
    geography: { chart: "land", cartouche: [218, 62], compass: [1244, 144], climate: "none", panels: { y: [730] },
      scale: { ...fit.scale, width: round(fit.scale.width), label: "300 km at 32.75° N" } },
    places: { settlements, titles, regions: { "The northern court": [553, 56, 486, 330], "The two mournings": [14, 729, 1372, 217],
      "From camp to Chengdu": [28, 161, 550, 471], "The fall of Wu": [651, 55, 694, 548],
      "The passes into Yi": [68, 207, 518, 409], "The contest for Jing": [488, 339, 442, 388],
      "The eastern alliance": [778, 289, 559, 388] } },
    land: { coast, rivers, roads }, scene: group(parts), passages,
    books: book(limits + " Modern references for Chang’an, Xu, Jianye and Nanxu are Xi’an, Xuchang, Nanjing and Zhenjiang. Fu and Jiameng use Mianyang and Guangyuan. Baidicheng, Xiaoting and Chaisang use Fengjie, Yichang and Jiujiang.", routes) });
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
