// Run from the repository root with node tools/generators/rizal.js [data/rizal].
// The three views share the order of Derbyshire’s two volumes.
const { join } = require("node:path");
const { readFileSync } = require("node:fs");
const { writeJSON, writeSheet } = require("../kit/write");
const { wood } = require("../kit/map");
const { tree } = require("../kit/tree");
const S = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { times, box, ring, smooth, rough, turned, round } = S;

const titles = ["Noli Me Tángere", "El Filibusterismo"];
const sources = [6737, 10676].map(n => `https://www.gutenberg.org/cache/epub/${n}/pg${n}.txt`);
const common = {
  title: titles.join(" and "), author: "José Rizal", companion: "rizal",
  category: "Classical & mythic", preview: [0, 0, 1400, 960], sources,
};
const books = (limits, routes = []) => titles.map((title, i) => ({ title, sources, limits: limits[i], routes: routes[i] || [] }));
const cite = (refs, locator, note) => ({ refs, locator, note });
const mark = (id, name, refs, locator, note) => ({
  id, name, books: refs.map(i => titles[i]), ...cite(refs, locator, note),
});

function waterline() {
  const spec = [];
  const put = m => spec.push(m);
  const text = (x, y, text, size, style = "label", tint) => put({ mark: "text", at: [x, y], text, size, style, tint });
  const draw = (points, tint = "ink", weight = 1, fill, extra) =>
    put({ mark: "shape", points: points.map(p => p.map(round)), tint, weight, fill, ...extra });
  const panel = (x, width, y, label, bottom) => {
    text(x + width / 2, y - 155, label, 15, "heading");
    // Break the water into separate pools. The paired depths are comparisons, never distances.
    const edge = times(69, i => [x + i * width / 68, y + 2.8 * Math.sin(i * 0.9)]);
    draw([...edge, [x + width, bottom], [x, bottom]], "blue", 1, "blue", { line: "none" });
    draw(edge, "teal", 3);
    for (const h of [8, 17]) draw(edge.map(([a, b]) => [a, b + h]), "teal", h === 8 ? 1.6 : 0.8);
    draw([[x, bottom], [x + width, bottom]], "teal", 1.2);
  };
  const card = (box, title, size, evidence, opts) =>
    put({ mark: "card", box, title, size, shape: "plain", ...evidence, ...opts });
  const arc = (from, via, to, tint, evidence) =>
    put({ mark: "link", bend: "arc", from, via, to, arrow: "end", tint, weight: 4.4, ...evidence });

  text(892, 87, "Ibarra dives to save the pilot.", 43, "title", "red");
  text(892, 136, "In the chase it is Elías who jumps.", 36);
  const top = 359, bottom = 765;
  panel(42, 478, top, "Noli 23 · The fish corral", 504);
  panel(542, 500, top, "Noli 61 · The chase", 504);
  panel(1064, 294, top, "Fili 3 · On the Tabo", 504);
  panel(42, 645, bottom, "Fili 35 · At the wedding", 894);
  panel(713, 645, bottom, "Fili 39 · The Pacific cliff", 894);

  // The second plunge takes the pilot outside the fence. The two arcs end together.
  const fishing = "Noli 23 · Fishing, L7712–7731";
  for (let i = 0; i < 5; i++) {
    const x = 59 + i * 12;
    draw([[x, 425], [x - 2, 316], [x + 1, 310], [x + 4, 316], [x + 4, 425]], "gold", 1.5, "gold");
  }
  draw(box(47, 324, 100, 7), "gold", 2, "gold");
  draw([[54, 336], [110, 416], [110, 336], [54, 416]], "ink", 1.2);
  card([64, 240, 142, 57], "The pilot", 23, mark("pilot", "The pilot and the rope", [0], "Noli 23 · Fishing",
    "The pilot dives inside the corral with a rope and gets the cayman onto the platform. It lashes its tail and pulls him back under, this time outside the fence."), { text: "Dragged under" });
  card([218, 240, 119, 57], "Ibarra", 26, mark("rescue", "Ibarra follows", [0], fishing,
    "The watchers can barely see who has plunged in after the pilot. The narrator supplies Ibarra’s name."), { tint: "red", text: "Dives after him" });
  card([361, 240, 146, 57], "Both rise", 23, mark("surface", "The two men surface", [0], fishing,
    "The two men come up clinging to the dead cayman. The crowd reaches out to pull them from the water."), { text: "With the cayman" });
  arc("pilot", [[168, 400], [288, 463], [403, 407]], [455, 307], "ink",
    mark("drag", "Beyond the corral", [0], fishing, "The cayman carries the pilot off the platform. This is his second descent."));
  arc("rescue", [[302, 375], [353, 397], [388, 366]], [407, 307], "red",
    mark("dive", "The rescue dive", [0], fishing, "Ibarra follows the pilot into the water. Both men reappear together. The curves show their order, with no measure of depth."));

  // Keep the name and the hull together. Only the leap reaches the lake.
  const pursuit = "Noli 61 · The Chase on the Lake, L18657–18661";
  draw([[559, 254], [585, 271], [776, 271], [817, 254], [789, 329], [758, 349], [618, 349], [589, 327], [559, 254]], "red", 4, "gold");
  draw([[566, 271], [589, 284], [779, 284], [809, 269]], "red", 1.6);
  card([600, 287, 174, 52], "Ibarra", 30, mark("aboard", "Ibarra in the banka", [0], pursuit,
    "Elías clasps Ibarra’s hand. Ibarra is still lying in the bottom of the boat when Elías pushes it away with his foot."), { text: "Lies in the banka", tint: "red" });
  card([816, 236, 130, 54], "Elías", 29, mark("elias", "Elías lets go", [0], pursuit,
    "The handclasp fixes both men’s positions at the instant before Elías leaps."), { text: "Leaps out" });
  arc([828, 295], [[903, 318]], [991, 416], "ink",
    mark("leap", "Only Elías jumps", [0], "Noli 61 · The Chase on the Lake",
      "The pursuers follow the swimmer whenever his head breaks the surface. Ibarra’s boat drifts away."));
  text(722, 432, "The pursuers follow the swimmer.", 22);
  text(722, 468, "The boat drifts away.", 22, "caption");

  draw([[1081, 240], [1341, 240], [1341, 317], [1227, 317], [1200, 343], [1207, 317], [1081, 317], [1081, 240]], "violet", 2, "violet", { line: "dashed" });
  card([1087, 246, 248, 65], "Ibarra swam", 27, mark("captain", "The captain’s account", [1, 0],
    "Fili 3 · Legends, L1216–1225 · Noli 61, L18657–18661",
    "Ben-Zayb tries three names. The Tabo’s captain gives Ibarra’s on the authority of the pursuing officer. The captain reckons thirteen years have passed. The earlier scene has Elías jumping."), { text: "The officer’s version", tint: "violet" });
  text(1211, 418, "The captain repeats it", 22);
  text(1211, 451, "thirteen years later", 23, "caption", "violet");
  text(1211, 479, "by his reckoning.", 20, "caption");

  text(700, 563, "Who follows the lamp into the river?   Who sees the chest sink?", 30, "title");

  // The pomegranate lamp and the turning steel box are emblems at enlarged scale.
  const wedding = "Fili 35 · The Fiesta, L11861–11873";
  draw(box(53, 716, 144, 11), "gold", 2, "gold");
  draw(box(54, 655, 142, 7), "gold", 1.5, "gold");
  for (let i = 0; i < 7; i++) draw(box(58 + i * 21, 662, 6, 54), "gold", 1.2, "gold");
  draw(box(59, 727, 16, 36), "gold", 1.5, "gold");
  draw(box(169, 727, 16, 36), "gold", 1.5, "gold");
  arc([207, 705], [[276, 703]], [333, 780], "ink",
    mark("figure", "The unnamed jumper", [1], wedding, "The servants call out and rush to the terrace. Before anyone brings a light, the stranger goes over the balustrade."));
  arc([207, 661], [[363, 658]], [472, 779], "red",
    mark("throw", "The lamp goes first", [1], wedding, "The lamp hits the river before the servants can even cry thief. Its bearer follows with a splash."));
  draw([[343, 645], [338, 631], [349, 639], [358, 627], [364, 640], [378, 633], [370, 648]], "gold", 2.4, "gold");
  draw(ring(358, 663, 30, 25, 24), "red", 2.4, "gold",
    mark("lamp", "Simoun’s lamp", [1], "Fili 33 · La Ultima Razón, L11195–11199",
      "Simoun opens the case for Basilio. The gold lamp looks like a split pomegranate with carnelians for seeds."));
  draw([[345, 643], [340, 659], [357, 682], [371, 661], [366, 642]], "red", 1.3, "paper");
  for (const [x, y] of [[349, 654], [360, 652], [354, 664], [364, 662], [358, 673]]) draw(ring(x, y, 4), "red", 2, "red");
  card([493, 645, 180, 90], "Isagani?", 27,
    mark("isagani", "Isagani’s clue", [1], "Fili 37 · The Mystery, L12297–12324",
      "The accounts disagree about who jumped. Isagani smiles and imagines how the supposed thief might have acted with time to think. His words give readers a clue that the guests lacked."), { text: "His smile in chapter 37", shape: "box", tint: "violet", line: "dashed" });
  text(365, 827, "First the lamp, then its bearer.", 27);
  text(365, 864, "The guests cannot agree on a name.", 22, "caption");

  const cliff = "Fili 39 · Conclusion, L12910–12932";
  const crag = rough([[714, 674], [922, 678], [914, 700], [888, 715], [878, 747], [911, 765]], { amp: 6, closed: false });
  draw([...crag, [714, 765]], "ink", 2, "ink");
  for (let i = 0; i < 8; i++) {
    const x = 750 + i * 19;
    draw([[x, 697], [x - 14, 714], [x - 17, 736], [x - 30, 754]], "ink", 1);
  }
  card([735, 630, 167, 39], "Florentino", 24, mark("priest", "Alone on the cliff", [1], cliff,
    "After Simoun dies, Padre Florentino takes the steel chest down the stairs to the cliff where Isagani used to sit."));
  arc([931, 675], [[1053, 665]], [1180, 778], "red",
    mark("chest", "The steel chest", [1], cliff, "The chest turns in the moonlight as it falls. Florentino sees spray and hears the splash. He waits, but nothing surfaces."));
  const lid = pts => turned(pts, 23, 1054, 666);
  draw(lid(box(1017, 644, 74, 46)), "ink", 2.8, "blue");
  draw(lid([[1017, 660], [1091, 660]]), "ink", 2.4);
  for (const x of [1025, 1077]) draw(lid(box(x, 644, 6, 46)), "ink", 1.3, "paper");
  draw(lid(box(1049, 656, 10, 12)), "ink", 1.5, "gold");
  text(1256, 700, "The steel chest", 23);
  card([762, 805, 546, 37], "Nothing comes back.", 27,
    mark("prayer", "After the splash", [1], "Fili 39 · Conclusion, L12930–12942",
      "Florentino asks Nature to guard the wealth. He imagines God drawing it up if a worthy purpose calls for it. The prayer leaves that day in the future."),
    { tint: "ink" });
  text(1035, 864, "Florentino prays for a worthy use one day.", 22, "caption");
  return {
    ...common, id: "rizal", name: "Who left the boat?",
    note: "Follow the solid arcs across each waterline. The dashed words belong to a report or a guess. Compare Ibarra’s two positions before opening the captain’s story. The scenes share a waterline for comparison only. Heights, depths and the shapes of objects are imagined. Line numbers follow Charles Derbyshire’s English texts, with Noli in the collated copy.",
    geography: { chart: "diagram", archetype: "board", cartouche: [230, 107], spec },
    books: books([
      "Noli 23 and 61 isolate the rescue and the leap. The arrows follow the two men at issue. The pilot’s first dive inside the corral precedes the struggle drawn here.",
      "Fili 3 repeats an officer’s story. Chapters 35 and 37 separate the act from the guesses. Chapter 39 ends with a prayer for a possible future use of the treasure.",
    ]),
  };
}

// A single pair of letters distinguishes four different ties to María Clara.
// Set the two families beside each other at the hinge of Tiago’s household.
function households() {
  const rows = [160, 396, 525, 655, 832];
  const t = tree({ rows, gap: 14 });
  const xs = {};
  function person(id, row, x, name, epithet, house, evidence, extra) {
    xs[id] = x;
    t.person(id, row, name, epithet, { house, w: 163, h: 56, size: 17, ...evidence, ...extra });
  }
  function tie(from, to, kind, label, note, extra) {
    t.link(from, to, kind, { label, note, pinLabel: true, curve: 0, ...extra });
  }
  const main = { w: 196, h: 64, solid: true, major: true, size: 18 };
  const noli = (l, n) => cite([0], "Noli " + l, n);
  const fili = (l, n) => cite([1], "Fili " + l, n);

  person("rafael", 0, 141, "Rafael Ibarra", "The business partner", "ibarra",
    noli("2 and 6 · L2448–2454, L3461–3475", "Ibarra bows when asked whether Rafael was his father. Rafael and Tiago had planned a marriage and a business partnership together."));
  person("isabel", 0, 327, "Isabel", "The aunt", "tiago",
    noli("6 · L3402–3429", "Her niece María Clara grows up in her care after Pía dies."));
  person("damaso", 0, 521, "Padre Dámaso", "The godfather", "tiago",
    cite([0, 1], "Noli 6, 60 and 62 · Fili, Derbyshire’s introduction, L140–148",
      "Dámaso stands sponsor at the baptism. He calls María his daughter in prayer, and she thanks him as her godfather. Derbyshire’s introduction to the sequel names him as her biological father."), { solid: true });
  person("pia", 0, 715, "Pía Alba", "The letter writer", "tiago",
    noli("6 and 60 · L3402–3429, L18337–18359", "Pía dies after María Clara’s birth. Two letters she wrote before it return to her daughter years later."));
  person("tiago", 0, 937, "Capitan Tiago", "The public father", "tiago",
    cite([0, 1], "Noli 6 and 36 · Fili 6, L1940–1951", "He and Rafael agree on the match. Later Tiago reports Dámaso’s order to break it off. The day María enters the nunnery, Tiago takes Basilio into his service."), { solid: true, aliases: ["Don Santiago de los Santos"] });
  person("sisa", 0, 1187, "Sisa", "Waits for both sons", "sisa",
    noli("15–17 · The Sacristans to Basilio", "The boys’ work in the belfry leaves Sisa waiting for two children. Only Basilio comes home."));

  person("ibarra", 1, 141, "Crisóstomo Ibarra", "Later called Simoun", "ibarra",
    cite([0, 1], "Noli 2 and 61 · Fili 7 and 39, L12714–12726",
      "Basilio recognizes Simoun as the man who dug his mother’s grave, but he still wonders which stranger was Ibarra. The confession to Florentino brings together the return from Europe, the lost marriage and the friend who made escape possible."), {
      ...main, aliases: ["Juan Crisostomo Ibarra", "Simoun"],
      forms: [{ name: "Simoun", kind: "alias", certainty: "inferred", refs: [1], context: "The jeweler’s confession in chapter 39 completes the parallel." }],
    });
  person("maria", 1, 549, "María Clara", "Two living fathers", "tiago",
    noli("60 · María Clara Weds, L18337–18359", "She gives up Ibarra’s letter to recover two written by her mother. She speaks of two fathers without naming both. Her explanation leaves open what she could have foreseen about the use of his letter."), main);
  person("basilio", 1, 940, "Basilio", "Student of medicine", "sisa",
    cite([0, 1], "Noli 17 and 63 · Fili 6–7, 23", "He returns alone to Sisa. Years later he works for Tiago, studies medicine and helps Juli out of service. At his mother’s grave he sees Simoun."), main);
  person("crispin", 1, 1232, "Crispín", "Held in the belfry", "sisa",
    noli("15 and 17 · L5292–5307, L5550–5560", "He faces an accusation of theft. His brother arrives home bleeding and without him."));

  person("elias", 2, 141, "Elías", "The leap", undefined,
    noli("61 · L18657–18661", "Elías takes Ibarra’s hand, then pushes the boat away from him as he jumps. Ibarra lies on the bottom."));
  person("selo", 2, 1197, "Tandang Selo", "The woodcutter", "tales",
    fili("4 and 38 · L1258–1274, L12525–12531", "Selo helps clear the land. Much later a soldier recognizes his grandfather in a dying man on a rock."));
  person("tales", 3, 1197, "Cabesang Tales", "Telesforo", "tales",
    fili("4 · L1258–1325", "The first successful crop brings a rent demand of twenty or thirty pesos. A later one brings a demand for fifty. The family moves into a wooden house in Sagpang."), main);
  person("juli", 4, 908, "Juli", "Juliana", "tales",
    fili("4, 6 and 23 · L1564–1578, L2076–2078, L8120–8123", "She agrees to begin work on Christmas to repay a loan. Basilio imagines their marriage and later buys her freedom from service."), { solid: true, aliases: ["Juliana"] });
  person("lucia", 4, 1096, "Lucía", "The eldest daughter", "tales",
    fili("4 · L1258–1274", "Lucía dies along with her mother while the family clears and cultivates the land."));
  person("tano", 4, 1281, "Tano", "The soldier Carolino", "tales",
    fili("38 · L12525–12531", "The account names the soldier Carolino as Tales’s son Tano as he recognizes his dying grandfather."),
    { aliases: ["Carolino"], forms: [{ name: "Carolino", kind: "alias", context: "Fili 38 reveals the soldier’s name.", refs: [1] }] });

  t.marry("pia", "tiago", [], { note: "Noli 6 · Pía and Tiago marry and acquire property at San Diego." });
  tie("rafael", "ibarra", "parent", "Father", "Noli 2 · Ibarra answers the officer’s question with a bow.");
  tie("isabel", "maria", "foster", "Aunt and carer", "Noli 6 · Isabel raises her niece.");
  tie("damaso", "maria", "secret-parent", "Father in the letters", "Noli 60 and 62 · Derbyshire names Dámaso in his introduction to Fili, L140–148.", { certainty: "inferred" });
  tie("pia", "maria", "parent", "Mother", "Noli 6 · Pía dies after the birth.");
  tie("tiago", "maria", "bond", "Acknowledges her", "Noli 6 · Tiago promises his daughter to Rafael’s son.", { dotted: true });
  tie("tiago", "basilio", "bond", "Employs", "Fili 6 · Tiago admits Basilio to his household and allows him to study.");
  tie("ibarra", "maria", "bond", "Broken betrothal", "Noli 6 and 36 · The fathers agree, then Dámaso intervenes.");
  tie("elias", "ibarra", "bond", "Protects", "Noli 61 · Elías leaps away from Ibarra’s boat.");
  tie("sisa", "basilio", "parent", "Mother", "Noli 17 · Basilio reaches home alone.");
  tie("sisa", "crispin", "parent", "Mother", "Noli 15–17 · Sisa waits in vain for her younger boy.");
  tie("basilio", "juli", "bond", "Hopes to marry", "Fili 6 · Basilio imagines the future after graduation.");
  tie("selo", "tales", "parent", "Father", "Fili 4 · Selo helps his son cultivate the land.");
  for (const child of ["juli", "lucia", "tano"]) {
    tie("tales", child, "parent", "Father", "Fili 4 · The family clears the land together. Chapter 38 confirms Tano’s identity.", { pinLabel: false });
  }

  // Leave a wide gap between the betrothed and keep the page vignette free.
  const { nodes, edges, unions } = t.layout();
  // The lower tree starts with a grandfather. Its bottom row belongs to
  // Basilio’s generation even though it sits below his card.
  const cohorts = [1, 2, 0, 1, 2];
  for (const node of nodes) {
    node.at[0] = xs[node.id];
    node.generation = node.eraOrder = node.id === "elias" ? 2 : cohorts[node.generation];
  }
  for (const u of unions) u.at[0] = (xs.pia + xs.tiago) / 2;
  const marks = [];
  const ink = (pts, weight = 1, fill, stroke = "trim") => marks.push({
    path: "M" + pts.map(p => p.map(round).join(" ")).join("L") + (fill ? "Z" : ""), stroke, weight, fill,
  });
  const words = (x, y, text, size, italic = false) => marks.push({ text, at: [x, y], size, italic });
  words(509, 508, "The price of a secret", 34);
  words(509, 546, "Noli 60   ·   María Clara tells Ibarra", 20, true);
  const page = (x, y, a) => {
    const pose = pts => turned(pts, a, x, y);
    ink(pose(box(x - 60, y - 69, 120, 138)), 2, "card");
    for (let i = 0; i < 7; i++) {
      const start = x - 45 + (i === 0 ? 15 : 0);
      ink(pose(times(i === 6 ? 10 : 18, j => [start + j * 4.5, y - 43 + i * 12 + Math.sin(2 * j + i) * 1.6])), 1.3);
    }
    ink(pose([[x - 10, y + 45], [x + 4, y + 49], [x + 10, y + 40], [x + 18, y + 44], [x + 40, y + 42]]), 1.9);
  };
  page(193, 709, -9);
  page(537, 704, -12);
  page(640, 708, 9);
  ink([[298, 712], [445, 712]], 2);
  ink([[324, 699], [298, 712], [324, 725]], 2.5);
  ink([[419, 699], [445, 712], [419, 725]], 2.5);
  words(193, 831, "Ibarra’s letter", 25);
  words(591, 831, "Two letters from Pía", 25);
  words(193, 865, "She gives it up.", 20, true);
  words(591, 865, "She gets them back.", 20, true);
  return {
    ...common, id: "rizal-kin", name: "María Clara’s two fathers",
    note: "Read the lines into María Clara separately. Pía’s husband arranges her marriage. Her godfather blocks it. The letter exchange hints at the second father, whom Derbyshire names in his introduction to the sequel. Ibarra and Simoun share one card in light of the final confession. The letter shapes are imagined. The lower family begins with a grandfather. Juli and Basilio belong to the same generation.",
    geography: {
      chart: "genealogy", cartouche: [700, 52], subtitle: "Two letters and a broken match",
      houses: [
        { id: "ibarra", name: "Ibarra", color: "#31566f" }, { id: "tiago", name: "Tiago’s household", color: "#8b3e31" },
        { id: "sisa", name: "Sisa and her sons", color: "#286159" }, { id: "tales", name: "Selo’s family", color: "#70467a" },
      ],
      nodes, edges, unions,
      dynamic: { eras: [
        { id: "grandfather", label: "Selo the grandfather", order: 0 },
        { id: "parents", label: "Parents and carers", order: 1 },
        { id: "young", label: "The younger generation", order: 2 },
      ] },
      vignettes: [{ name: "An exchange of letters", ...noli("60 · L18337–18359", "María gives up Ibarra’s letter to recover two from her mother."), marks }],
    },
    books: books([
      "Noli 2, 6, 15–17, 36, 60–63. The match is a promise. Tiago’s public role and Dámaso’s sponsorship are both explicit.",
      "Fili 4, 6, 7, 23, 38 and 39. The introduction supplies Derbyshire’s reading of the paternity secret. Basilio’s hope to marry Juli remains a hope.",
    ]),
  };
}

// Two approaches to the same grave. Both pass the brook. Only the boy
// reaches the balete by climbing across another tree.
function christmas() {
  const { group, shape, line, ribbon } = S;
  const settlements = {};
  const point = (name, at, dy, kind, major = false, dx = 0) => {
    settlements[name] = { at, offset: [dx, dy], kind, major };
    return name;
  };
  const plaza = point("The plaza", [146, 376], 31, "landmark");
  const sentry = point("The alférez’s house", [329, 352], 32, "illustrated", true);
  const fields = point("Cultivated fields", [511, 394], -28, "landmark");
  const woodEdge = point("Edge of the wood", [683, 417], -28, "landmark");
  const brook = point("The brook", [832, 492], -40, "illustrated", true);
  const gate = point("The wooden gate", [1040, 613], 7, "illustrated", true, 45);
  const treeFoot = point("The balete", [1160, 506], 46, "illustrated", true);
  const house = point("Tiago’s house", [149, 705], 32, "illustrated", true);
  const streets = point("Side streets", [354, 701], 28, "landmark");
  const road = point("The road to the wood", [554, 627], 35, "landmark");
  const hill = point("The hillock", [960, 453], -35, "landmark");
  const stones = point("Sisa’s grave", [1257, 599], 30, "illustrated", true);
  const a = name => settlements[name].at;
  const visit = (id, place, label, locator, note) => ({
    id, place, label, ...cite([id.startsWith("boy/") ? 0 : 1], locator, note),
  });
  const route = (name, note, visits) => ({ name, major: true, note, refs: visits[0].refs, stops: visits.map(v => v.place), visits });
  const boy = route("Basilio follows Sisa", "Noli 63 · A voice draws the boy through town. In the wood he has to climb over a wall to reach his mother.", [
    visit("boy/song", plaza, "A voice in the plaza", "Noli 63 · Christmas Eve, Sisa’s song", "His home is in ruins. Basilio hears his mother singing and limps toward the plaza."),
    visit("boy/sentinel", sentry, "The sentinel", "Noli 63 · The new alférez", "Basilio waits at a distance. A soldier approaches Sisa and she bolts. The boy runs after her."),
    visit("boy/fields", fields, "Out of town", "Noli 63 · The chase through the fields", "Outside town Sisa slows down until she hears her son calling. She runs again."),
    visit("boy/thorns", woodEdge, "A moving shadow", "Noli 63 · The Ibarra wood", "Past the cultivated fields Basilio follows his mother into the trees. Moonlight shows him her shadow through the vines."),
    visit("boy/crossing", brook, "Bare feet", "Noli 63 · The brook", "The two cross the stream. Bamboo thorns prick his bare feet on the sandy bank."),
    visit("boy/gate", gate, "Sisa holds it shut", "Noli 63 · The old Spaniard’s tomb", "Sisa gets inside the enclosure and holds the gate shut. Basilio tries the wall and finds a tree with a branch that meets the balete."),
    visit("boy/branches", treeFoot, "Across the branches", "Noli 63 · The balete and L19123–19153", "He drops into the enclosure and embraces his mother. When he comes to, she is dead. A wounded stranger later asks him to burn both bodies on one pyre."),
  ]);
  const student = route("Basilio returns", "Fili 5–7 · Thirteen years after Sisa’s death the student returns to her grave. The brook and the tree help him find it in the dark.", [
    visit("student/bells", house, "Bells for midnight mass", "Fili 5–6 · L1830–1835, L1872–1878", "Basilio slips out of Capitan Tiago’s house when the bells begin."),
    visit("student/watch", streets, "Looking back", "Fili 6 · L1872–1878", "He takes turns through the streets to make sure nobody follows. He avoids the usual paths."),
    visit("student/road", road, "A change of owner", "Fili 6 · L1876–1889", "Tiago bought the old Ibarra wood after the confiscation. The moon is waning. Basilio hears waves on the nearby lake."),
    visit("student/crossing", brook, "Stepping stones", "Fili 6 · L1885–1895", "He stumbles and doubles back. After half an hour he reaches the brook and crosses on stones."),
    visit("student/hill", hill, "The climb", "Fili 6 · L1891–1897", "Darkness makes the hillock look like a mountain. He climbs toward the crumbling walls."),
    visit("student/roots", treeFoot, "Inside the walls", "Fili 6 · L1894–1902", "The tree stands in the middle of the enclosure. Its roots rise among its trunks."),
    visit("student/grave", stones, "One pyre, one grave", "Fili 6–7 · L1900–1922, L2127–2157", "At the heap of stones Basilio remembers how the second stranger helped him burn the first and bury Sisa. Through the roots he recognizes his helper as Simoun. He still wonders which man was Ibarra."),
  ]);
  const leg = (from, to, ...via) => ({ from, to, via, directed: true, mode: "land" });
  const passages = [
    leg(plaza, sentry, [195, 347], [232, 341], [277, 356]),
    leg(sentry, fields, [390, 336], [439, 353]),
    leg(fields, woodEdge, [564, 413], [621, 400]),
    leg(woodEdge, brook, [712, 451], [759, 489]),
    leg(brook, gate, [882, 546], [953, 602]),
    leg(gate, treeFoot, [1007, 545], [1035, 471], [1097, 457]),
    leg(house, streets, [211, 691], [239, 634], [305, 646]),
    leg(streets, road, [404, 696], [459, 658]),
    leg(road, brook, [622, 604], [717, 624], [693, 579], [739, 542]),
    leg(brook, hill, [881, 483], [916, 459]),
    leg(hill, treeFoot, [999, 490], [1074, 503]),
    leg(treeFoot, stones, [1230, 541], [1247, 573]),
  ];
  const clean = pts => pts.map(p => p.map(round));
  const coast = rough([[-30, 211], [96, 220], [250, 197], [399, 237], [501, 249], [635, 207], [823, 233], [959, 177], [1187, 184], [1450, 126]], { closed: false, amp: 11, levels: 3 });
  const stream = smooth([[758, 992], [802, 834], [811, 734], [859, 628], a(brook), [862, 398], [833, 327], [867, 212]], 18);
  const grove = rough([[917, 250], [743, 219], [655, 322], [679, 455], [648, 507], [573, 554], [665, 710], [854, 743], [1054, 831], [1305, 809], [1450, 727], [1450, 150], [1176, 196]], { amp: 14 });
  const land = {
    coast: [clean([...coast, [1450, 1020], [-30, 1020]])],
    rivers: [clean(stream)], forests: [clean(wood(grove, [[1133, 502, 245, 186]]))],
    roads: passages.filter(p => p.from !== gate && p.from !== treeFoot).map(p => ({
      points: [a(p.from), ...p.via, a(p.to)], kind: "track",
    })),
  };
  const scene = [];
  for (const road of land.roads) {
    const track = smooth(road.points, 14);
    scene.push(shape(ribbon(track, 6), "interior", "#c9a366"));
  }
  // The tower, the clustering roofs and paddy fields are the view in Noli 10.
  for (const [x, y, w, h] of [[414, 280, 135, 48], [564, 268, 66, 95], [415, 437, 102, 77], [524, 451, 79, 91], [434, 561, 95, 54], [455, 708, 150, 85]]) {
    scene.push(shape(box(x, y, w, h), "interior", "#7f945e", "horizontal"));
    for (let i = 1; i < 4; i++) scene.push(line([[x + i * w / 4, y], [x + i * w / 4, y + h]], 0.75, "rail", 1.25));
  }
  for (const [x, y] of [[57, 331], [228, 319], [199, 459], [329, 468], [89, 513], [115, 527], [190, 560], [234, 533], [301, 583], [369, 621], [71, 694], [271, 776]]) {
    scene.push(B.hut(x, y, { scale: 1.35 }));
  }
  for (const [x, y] of [[179, 323], [267, 327], [276, 472], [144, 546], [361, 536], [63, 634], [395, 800], [636, 790]]) {
    scene.push(F.tree(x, y, { kind: "palm", scale: 1.65, seed: x }));
  }
  scene.push(B.church(117, 331, { spire: false, scale: 1.1 }));
  for (const name of [sentry, house]) scene.push(B.house(...a(name), { scale: 1.85, roofs: "hip", w: 38, floors: name === sentry ? 1 : 2, chimney: false }));
  scene.push(F.person(384, 350, { scale: 1.5 }));
  scene.push(shape(ribbon(stream, 14, 9), "water", "#55889b", "wave"));
  for (let i = -1; i <= 1; i++) scene.push(F.rock(832 + 9 * i, 495 - i, { w: 10, h: 6, seed: 76 + i }));

  // Leave a gap between roots for the lantern light in Fili 7.
  function balete() {
    const limbs = [], bark = "#936445";
    const branch = (pts, from, to) => limbs.push(shape(ribbon(smooth(pts, 17), from, to), "roof", bark));
    for (const sign of [-1, 1]) {
      branch([[0, -48], [sign * 20, -129], [sign * 88, -173], [sign * 155, -169]], 32, 6);
      branch([[sign * 13, -128], [sign * 45, -182], [sign * 67, -229]], 20, 4);
      for (const j of [0, 1, 2]) {
        const dx = 17 + 33 * j;
        branch([[sign * dx, -155], [sign * (dx - 17), -93], [sign * (dx - 12), -25], [sign * (dx + 27), 5]], 10, 4);
      }
    }
    branch([[-61, 8], [-19, -17], [-3, -94], [-18, -154], [-4, -222]], 28, 12);
    branch([[61, 8], [29, -19], [19, -80], [1, -143], [0, -201]], 22, 15);
    for (const [x, y, rx, ry] of [[-133, -176, 68, 50], [116, -170, 58, 61], [71, -203, 91, 55], [-66, -213, 87, 50], [0, -230, 81, 54], [7, -175, 87, 42]]) {
      const crown = rough(ring(x, y, rx, ry), { amp: 10, levels: 2, seed: x + 203 });
      limbs.push(shape(crown, "interior", y < -200 ? "#759369" : "#497467", "diagonal"));
    }
    return group(limbs);
  }
  scene.push(S.place(balete(), ...a(treeFoot)));
  scene.push(line([[956, 564], [978, 578], [1007, 580]], 4), line([[1071, 580], [1124, 587], [1175, 573]], 4));
  const gatePart = group(shape(box(-31, -58, 62, 58), "roof", "#906144"),
    times(8, i => line([[-28 + 8 * i, -55], [-28 + 8 * i, -3]], 1)),
    line([[-28, -53], [28, -5], [-28, -5], [28, -53]], 1.8));
  scene.push(S.place(gatePart, ...a(gate)));
  const mound = group(times(5, i => F.rock((i - 2) * 15, 0, { w: 20, h: 13, seed: i + 2 })),
    times(3, i => F.rock((i - 1) * 15, -10, { w: 17, h: 16, seed: i + 14 })), F.rock(3, -21, { w: 19, h: 12 }));
  scene.push(S.place(mound, ...a(stones)));
  return {
    ...common, id: "rizal-land", name: "Back to the balete",
    note: "Two Christmas Eves in San Diego. The boy runs after Sisa. Thirteen years later the student retraces part of his way to her grave. The field, wood, brook and tree follow Noli 10 and 63 and Fili 6–7. The shared crossing is a reading of the two scenes. Paths, buildings, shoreline and relative positions are imagined. Rizal leaves the town unlocated in note 50 to Noli 10.",
    geography: { chart: "land", climate: "none", night: true, allEstimated: true, cartouche: [232, 80] },
    land, scene: group(scene), passages,
    places: {
      settlements,
      titles: {
        "The lake": [665, 105, -4, 31, "sea"],
        "San Diego": [263, 250, 0, 23, "polity"],
        "The Ibarra wood": [1110, 94, 0, 28, "polity"],
        "Tiago owns it when Basilio returns.": [1110, 132, 0, 18, "chamber"],
        "Noli 63 · A boy follows a song": [365, 856, 0, 24, "chamber"],
        "Fili 6 · A student returns": [365, 898, 0, 24, "chamber"],
        "Thirteen years after Sisa dies": [1118, 856, 0, 25, "chamber"],
        "Basilio remembers a grave and a pyre.": [1118, 898, 0, 20, "chamber"],
      },
      regions: { "San Diego": [30, 184, 600, 630], "The Ibarra wood": [598, 169, 776, 664] },
    },
    books: [
      { title: titles[0], limits: "Noli 10 and 63. The walk starts as Basilio hears his mother’s voice. It ends inside the wall. The stranger asks for a pyre for them both.", sources: [sources[0]], routes: [boy] },
      { title: titles[1], limits: "Fili 5–7. The return takes place thirteen years after Sisa’s death. Burial and cremation belong to Basilio’s memory of that night.", sources, routes: [{ ...student, refs: [1, 0], note: student.note + " Noli 63 gives the dying request he remembers." }] },
    ],
  };
}

function generate(root) {
  for (const sheet of [waterline(), households(), christmas()]) {
    const dir = root + sheet.id.slice("rizal".length);
    const { spec, bytes } = writeSheet(dir, sheet);
    // The kit checks literal points. Fold repeated land vertices into the
    // manifest after that check so stops and track ends share an anchor.
    if (sheet.land) {
      const map = JSON.parse(readFileSync(spec, "utf8"));
      map.anchors = {};
      const { settlements } = sheet.places;
      const repeated = new Map();
      for (const [name, spot] of Object.entries(settlements)) {
        map.anchors[name] = spot.at;
        repeated.set(spot.at, name);
        spot.at = name;
      }
      for (const road of sheet.land.roads) road.points = road.points.map(p => repeated.get(p) || p);
      writeJSON(spec, map);
      writeJSON(join(dir, map.land), sheet.land);
      writeJSON(join(dir, map.places), sheet.places);
    }
    console.log(spec, bytes);
  }
}
if (require.main === module) generate(process.argv[2] || join("data", "rizal"));
