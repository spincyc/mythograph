// node tools/generators/spoon-river.js [data/spoon-river[-voices]]
// Line numbers count UTF-8 splitlines, including Gutenberg’s header and
// form feeds. The index pins the digest of the text from which they come.
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { arc, turned, round, smooth } = require("../kit/shapes");
const { measure } = require("../../atlas/render/diagram-15-board");
const { source, readingIndex } = require("../../research/expansion-v6/spoon-river.json");
const plate = require("../../data/plates/stories.json")["spoon-river-anthology"];

const companion = "spoon-river", title = "Spoon River Anthology";
const sources = [source.url];
const book = { title, sources, routes: [],
  limits: "Line numbers include the header and page breaks in Project Gutenberg 1280. The voices speak for themselves. A heading alone tells us nothing about a stone. The pictures imagine the poems and give no burial locations." };

function board(id, name, subtitle, cartouche, note) {
  const spec = [];
  const sheet = { id, name, title, companion, author: "Edgar Lee Masters", category: "Literary & historical",
    preview: [0, 0, 1400, 960], note, sources, books: [book],
    geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec } };
  function text(x, y, text, size, style = "label", tint = "ink") {
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  }
  function shape(points, tint, weight = 1.5, fill) {
    spec.push({ mark: "shape", points: points.map(p => p.map(round)), tint, weight, fill });
  }
  function rule(points, tint = "ink", weight = 1, line = "solid") {
    spec.push({ mark: "rule", points: points.map(p => p.map(round)), tint, weight, line });
  }
  function claim(id, name, locator, note) {
    return { id, name, locator, note, refs: [0], books: [title] };
  }
  function card(id, box, title, size, locator, note, more = {}) {
    spec.push({ mark: "card", box, title, size, shape: "plain", ...claim(id, title, locator, note), ...more });
  }
  function link(id, from, to, name, locator, note, more = {}) {
    spec.push({ mark: "link", from, to, weight: 2.5, ...claim(id, name, locator, note), ...more });
  }
  return { sheet, spec, text, shape, rule, card, link };
}

function stones() {
  const { sheet, text, shape, rule, card, link } = board(companion, "The words on the stone",
    "Who chooses an epitaph?", [700, 117],
    "Cassius Hueffer quotes the inscription his neighbours read. Across from it he tries out a different opening. Follow the underlines to hear what a change of subject does to the rest of the sentence. Richard Bone explains his trade elsewhere in the book. Neither speaker names Hueffer’s engraver. Below, two graves lack a marker and one man imagines a living epitaph.");
  text(262, 62, "The hill · opening chorus", 16, "heading");
  card("chorus", [54, 72, 416, 51], "Who sleeps here?", 37, "The Hill · ll. 362–384",
    "The opening voice calls for two groups of the dead by name, then gathers them under a single refrain on the hill. We hear of deaths and burials. The poem leaves the inscriptions to other voices.");
  text(262, 149, "Many names, no epitaph quoted", 23, "caption");
  rule([[68,178],[456,178]], "gold", 1.5);

  // The engraver stands apart. There is no line to Hueffer’s commission.
  text(1128, 62, "In the engraver’s shop", 16, "heading");
  card("bone", [944, 72, 368, 51], "Richard Bone", 37, "Richard Bone · ll. 4426–4443",
    "At first Bone had no way to check a family’s praise. Even when he knew the town well enough to catch a lie, he kept carving whatever brought him a fee. He never says he cut Hueffer’s stone.");
  text(1128, 149, "Clients paid him to carve their praise", 23, "caption");
  rule([[934,178],[1322,178]], "gold", 1.5);
  text(1128, 204, "Hueffer’s engraver remains unnamed", 19);

  // A recessed tablet on the left. Its dimensions and profile are illustrative.
  for (const [inset, weight, fill] of [[0,3.4,"ink"],[12,1.4,"paper"],[20,1.2]]) {
    const top = arc(350, 294, 285-inset, 84-inset, 180, 360, 44);
    shape([[65+inset,551-inset], ...top, [635-inset,551-inset], [65+inset,551-inset]], "ink", weight, fill);
  }
  shape([[50,551],[650,551],[661,571],[39,571],[50,551]], "ink", 2.6, "ink");
  text(350, 263, "Cassius Hueffer", 21, "heading");
  text(350, 302, "On his stone", 26);
  text(1046, 263, "Cassius Hueffer", 21, "heading", "red");
  text(1046, 302, "What he would have written", 26, "label", "red");
  card("inscription", [110,314,480,69], "“His life was gentle”", 52, "Cassius Hueffer · ll. 511–516",
    "Hueffer quotes the inscription. It makes a virtue of the way he lived, then calls on nature to declare his worth. He says people who knew him smile when they read it.",
    { name: "Hueffer’s inscription" });
  card("revision", [743,314,606,69], "“Life was not gentle to him”", 52, "Cassius Hueffer · ll. 517–524",
    "Hueffer remembers life as harsh. In his version he fought back and died in the struggle. This is the epitaph he wanted. His closing protest leaves the old words in place.",
    { name: "Hueffer’s revision" });
  for (const [x, w, tint] of [[350,210,"ink"],[1046,287,"red"]]) {
    rule([[x-w,388],[x+w,388]], tint, 3.5);
    text(x, 438, "“the elements so mixed in him”", 30, "caption", tint);
  }
  text(350, 494, "Nature proclaims his worth", 28);
  text(1046, 494, "He dies at war with life", 28, "label", "red");
  text(1046, 550, "A proposal in the poem", 21, "caption", "red");
  link("gentle", "inscription", "revision", "The turn in “gentle”", "Cassius Hueffer · ll. 512–521",
    "The stone asks what kind of life Hueffer led. He asks how life treated him. After that reversal, the same words about his nature introduce a declaration of war.",
    { line: "dashed", tint: "red", weight: 4, arrow: "end" });

  rule([[48,603],[1352,603]], "gold", 1.5);
  rule([[690,628],[690,913]], "gold");
  text(201, 649, "Unmarked graves", 20, "heading");
  card("unknown", [49,669,304,52], "The Unknown", 34, "The Unknown · ll. 3204–3218",
    "The speaker explicitly says there is no stone. What survives is a story of shooting and caging a hawk, and a wish to find the bird again in Hades.",
    { name: "The Unknown · unmarked grave" });
  text(201, 746, "No stone marks the spot", 21, "caption");
  card("somers", [86,822,230,45], "Judge Somers", 34, "Judge Somers · ll. 630–641",
    "Somers rehearses his legal triumphs and calls his own grave unmarked. His comparison with Chase Henry tells us nothing about the distance between them.");
  text(201, 897, "The lawyer lies forgotten", 21, "caption");
  card("chase", [432,822,200,45], "Chase Henry", 30, "Chase Henry · ll. 580–590",
    "Chase says a priest denied him burial in holy ground. The Protestants bought a lot for him near the banker Nicholas and his wife Priscilla. We learn of the urn from Somers.");
  text(532, 897, "An urn above a marble block", 20, "caption");
  link("urn", "somers", "chase", "Somers compares graves", "Judge Somers · ll. 636–641",
    "Somers wants to know how a man the town remembers for drinking got so grand a memorial. A weed flowers in the urn.",
    { tint: "gold", line: "dashed", label: "compares", size: 18, side: "above", arrow: "end" });

  // The flowering weed makes Somers’s comparison visible.
  const urn = pts => pts.map(([x,y]) => [532+x, y]);
  for (const flip of [1, -1]) {
    const side = pts => urn(pts.map(([x,y]) => [flip*x, y-106]));
    shape(side([[0,889],[26,889],[17,876],[11,871],[11,866],[33,844],[34,831],[25,816],[30,808],[0,808]]), "gold", 2, "gold");
    shape(side([[29,823],[44,814],[52,821],[46,838],[29,847]]), "gold", 3);
    shape(side([[14,815],[22,832],[19,841],[8,859]]), "gold", 1.3);
    shape(side([[17,796],[22,788],[42,785],[32,795],[17,796],[17,808]]), "green", 1.8, "green");
  }
  shape(urn([[-35,701],[35,701],[35,708],[-35,708],[-35,701]]), "gold", 2, "gold");
  shape(urn([[-50,784],[50,784],[50,804],[-50,804],[-50,784]]), "ink", 1.7, "ink");
  rule(urn([[0,701],[2,683],[-4,671]]), "green", 2.4);
  for (let i=0; i<6; i++) shape(urn(turned(arc(-4,663,3,6,0,360,14), i*60,-4,671)), "red", 1.4, "red");

  text(1027, 649, "Conrad Siever’s vision", 20, "heading", "green");
  text(845, 721, "The apple tree", 32, "label", "green");
  text(845, 753, "he pruned for years", 24, "caption");
  text(845, 803, "A living epitaph", 27, "caption", "red");
  // Gnarled trunk, roots and fruit of the Northern Spy.
  shape(smooth([[1030,820],[1121,811],[1140,789],[1139,770],[1113,750],[1111,724],[1118,739],
    [1143,751],[1158,730],[1155,747],[1163,774],[1180,753],[1182,727],[1189,748],[1228,727],
    [1201,751],[1169,791],[1181,808],[1255,822],[1182,818],[1151,812],[1107,822],[1030,820]]), "ink", 2.3, "gold");
  for (const points of [[[1146,787],[1149,767],[1135,754]],[[1151,812],[1158,789],[1174,768]],
    [[1166,811],[1164,798],[1170,785]],[[1151,796],[1141,810],[1119,817]]]) shape(smooth(points), "ink", 1.5);
  const boughs = [[1058,737,-8],[1106,707,-22],[1157,691,8],[1209,702,-9],[1253,722,20],[1293,748,9]];
  for (const [x,y,angle] of boughs) {
    shape(turned(arc(x,y,48,23,0,360,22),angle,x,y), "green", 1.8, "green");
    for (const side of [-1,1]) {
      shape(turned([[x,y],[x-15,y-7],[x-32,y-6],[x-20,y+1],[x,y]], angle+side*23,x,y), "green", 1.2, "paper");
    }
  }
  for (const [x,y] of boughs) {
    shape([[x+6,y+22],[x+4,y+9],[x+9,y+2]], "ink", 1.7);
    shape(smooth([[x+6,y+17],[x-3,y+16],[x-7,y+25],[x-2,y+36],[x+6,y+37],[x+14,y+36],[x+19,y+25],[x+15,y+16],[x+6,y+17]], 4), "red", 2.4, "red");
    shape([[x-2,y+25],[x,y+21]], "red", 2.1);
  }
  const tree = "Conrad Siever · ll. 1059–1067";
  card("soil", [717,848,114,52], "Soil", 29, "Conrad Siever · ll. 1051–1065",
    "Siever rejects the cemetery garden where even the grass seems wasted. He imagines his body passing into soil beneath the roots of the tree he tended.", { name: "Siever in the soil" });
  card("roots", [876,848,186,52], "Northern Spy", 28, tree,
    "Siever remembers watching the apple tree for years and pruning it with his own hands. He imagines entering the tree itself.", { name: "The Northern Spy" });
  card("fruit", [1127,848,222,52], "Redder apples", 29, tree,
    "For Siever, a deeper colour in the apples could speak for him after death. He calls the fruit his epitaphs.", { name: "Siever’s apples" });
  link("under", "soil", "roots", "Under the roots", tree,
    "Siever imagines a passage from soil into the living tree. The arrows follow his wish.", { tint: "green", line: "dotted", arrow: "end" });
  link("ripen", "roots", "fruit", "Into the fruit", tree,
    "The imagined change ends in the fruit. The poem gives neither a rate nor a harvest date.", { tint: "green", line: "dotted", arrow: "end" });
  return sheet;
}

// A printed contents page separates two consecutive speakers. Keep the
// keyboard order of the poems while placing each by its line in that page.
function index({ spec, text, card, rule }) {
  const sorted = readingIndex.toSorted((a, b) => a.contentsLine - b.contentsLine);
  const positions = new Map();
  const short = { sr015: "Mrs. B. Pantier", sr018: "Trainor", sr047: "M. Fuller Slack",
    sr078: "Attorney Fallas", sr106: "Penniwit", sr122: "A. Throckmorton", sr123: "Jonathan S. Somers",
    sr129: "W. L. G. Standard", sr165: "Schrœder", sr178: "Dippold", sr214: "T. Claflin Shope",
    sr236: "Captain O. Killion" };
  text(253, 420, "246 headings · A to Z", 21, "heading");
  text(910, 420, "Numbers give reading order. Find 41 and 42 under M.", 23, "caption");
  // Nine columns run down the page in the edition’s own order, including
  // Kinsey Keene after King and The Town Marshal under Marshal.
  for (let c = 0, i = 0; c < 9; c++) {
    const x = 41 + 147*c;
    const count = Math.floor((sorted.length + 8 - c) / 9);
    if (c) rule([[x-6,445],[x-6,918]], "gold", 0.8);
    for (let r = 0; r < count; r++,i++) {
      const { id } = sorted[i];
      const y = 444 + r*17;
      positions.set(id, { x, y, order: i+1 });
      if (id === "sr041" || id === "sr042") {
        spec.push({ mark: "band", box: [x-3,y,140,17], tint: id === "sr041" ? "blue" : "red" });
      }
    }
  }
  for (const [i, { id, heading, contentsLine, lines }] of readingIndex.entries()) {
    const { x, y, order } = positions.get(id);
    const label = (i+1) + ". " + (short[id] || heading);
    const size = Math.min(15, Math.floor(1330 / measure(label, 1))/10);
    const locator = "Contents l. " + contentsLine + " · " + heading + " · ll. " + lines.join("–");
    const event = plate.events.find(e => e[1] === heading && e[3] === 1);
    const note = event ? event[2] + " (" + event[0] + ")" :
      "In reading order, " + readingIndex[i-1].heading + " comes before this poem and " + readingIndex[i+1].heading + " follows it.";
    card(id, [x,y,136,17], label, size, locator, "No. " + (i+1) + " in the book, " + order + " in the contents. " + note,
      { name: heading.split(" (")[0], align: "left" });
  }
}

function voices() {
  const page = board("spoon-river-voices", "Who spared Jack?", "Two accounts of one sentence", [700,105],
    "Two consecutive poems agree on the blow, the gunshot and the sentence. The marshal and Jack McGuire each claim to know what kept Jack from the gallows. The unfinished Spooniad takes us back to the crowd. Below, the alphabetical contents put five other headings between speakers who follow one another in the book. Read down each column and open a name for the poems on either side or a passage from that voice.");
  const { sheet, text, shape, card, link, rule } = page;
  text(264, 62, "41 · The town marshal", 20, "heading", "blue");
  card("cane", [59,73,410,51], "The marshal strikes Jack", 37, "The Town Marshal · ll. 1296–1307",
    "The marshal credits his appointment to the Prohibitionists. They armed him with a loaded cane. He says he hit Jack before Jack drew the gun that killed him.", { name: "The marshal’s cane" });
  text(264, 154, "By his own account he strikes first", 21, "caption", "blue");
  text(1136, 62, "42 · Jack McGuire", 20, "heading", "red");
  card("shot", [931,73,410,51], "Jack shoots Logan", 37, "Jack McGuire · ll. 1320–1329",
    "Jack supplies the name Logan. He remembers the marshal’s insult and the cane blow before he shot him. He opens with the danger of lynching and his removal to the Peoria jail.", { name: "Jack names Logan" });
  text(1136, 154, "Jack puts the cane before the gun", 21, "caption", "red");

  // The two explanations approach one verdict. The broken strip below
  // stops with the fragment, before either account of the sentence.
  card("dream", [63,205,402,62], "A juror’s dream", 36, "The Town Marshal · ll. 1308–1312",
    "The marshal says he visited one of the jurors in a dream and told him the whole story. He thinks that saved Jack from hanging. He accepts the length of the sentence.",
    { name: "The marshal’s dream story", shape: "box", line: "dashed", tint: "blue", weight: 2 });
  card("bargain", [935,205,402,62], "A lawyer’s bargain", 36, "Jack McGuire · ll. 1330–1339",
    "Jack says Kinsey Keene offered to drop the case against Thomas Rhodes in return for fourteen years for his client. Jack says he served his term and learned to read and write.",
    { name: "Jack’s account of the bargain", shape: "page", line: "dashed", tint: "red", weight: 2 });
  card("term", [543,196,314,77], "Fourteen years", 49, "The Town Marshal · ll. 1308–1312 · Jack McGuire · ll. 1330–1339",
    "The two men agree on the prison term. Neither explains the other man’s story. Both influences might have mattered, and neither poem gives us a juror’s own testimony.");
  for (const [id, tint, who, where, note] of [
    ["dream","blue","The marshal","The Town Marshal · ll. 1308–1312","He credits a visit to one of twelve jurors."],
    ["bargain","red","Jack","Jack McGuire · ll. 1330–1337","Jack says the judge wanted to protect his friend Rhodes."]]) {
    link(id+"-term", id, "term", who+" explains the sentence", where, note, { arrow:"end", line:"dashed", tint, weight:3 });
  }
  text(700, 294, "Both give this term", 19, "caption");
  shape([[48,315],[1342,315],[1352,327],[1340,337],[1350,348],[1341,362],[1353,377],[48,377],[48,315]], "gold", 1.5, "gold");
  text(211, 353, "245 · The Spooniad", 17, "heading");
  card("fragment", [380,322,673,49], "Cries for lynching", 31, "The Spooniad · ll. 6617–6621, 6920–6926",
    "The introductory note credits Jonathan Swift Somers. In the fragment four men carry the marshal to Trainor’s drug store. The crowd cries out and the poem breaks off mid-sentence, well before a verdict.",
    { name: "Where the fragment stops" });
  text(1177, 353, "The poem breaks off", 21, "caption");
  index(page);
  return sheet;
}

function write(sheet) {
  const { dir, bytes, limit } = writeSheet(process.argv[2] || path.join("data", sheet.id), sheet);
  if (bytes >= limit) throw Error(dir + " thumbnail exceeds the diagram budget");
  console.log(dir, bytes, "of", limit, "bytes");
}
const target = process.argv[2] && path.basename(process.argv[2]);
if (!target || target === companion) write(stones());
if (!target || target === "spoon-river-voices") write(voices());
