// node tools/generators/a-song-for-arbonne.js [data/a-song-for-arbonne[-timeline|-kin|-score]]
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, line, times, ring, box, arc, smooth, dice, roof, ribbon, hachures, shade, arch } = require("../kit/shapes");
const { person, boat, tree, rock } = require("../kit/figures");
const { wood, panel } = require("../kit/map");
const { tree: family } = require("../kit/tree");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const companion = "a-song-for-arbonne";
const title = "A Song for Arbonne";
const base = { title, companion, author: "Guy Gavriel Kay", category: "Fantasy", preview: [0, 0, 1400, 960] };
const [chapter, , allard, webb] = require("../../data/plates/kay.json")[companion].sources.map(s => s[1]);
const excerpt = "Paragraphs count the nonempty paragraphs after the chapter heading in the Bright Weavings extract, including fragments and verse.";
const cite = (range, note) => ({ locator: "Chapter 1 · ¶" + range, refs: [0], note });
function view(suffix, name, note, limits, geography, routes = [], sources = [chapter]) {
  return {
    ...base, id: companion + suffix, name, note, geography, sources,
    books: [{ title, limits, routes, sources }],
  };
}

// The three arcs are revisions of one lyric. Only the top two speakers
// connect to Blaise. The question of who heard the prayer stays open.
function score() {
  const spec = [];
  const add = mark => spec.push({ ...mark, books: [title] });
  const text = (x, y, text, size = 22, style = "caption", tint = "ink") =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (y, from = 58, to = 1342) =>
    add({ mark: "rule", points: [[from, y], [to, y]], weight: 1, tint: "gold" });
  const draw = (path, tint, weight, extra) => add({ mark: "shape", path, tint, weight, ...extra });
  const card = (id, x, y, w, title, size, tint, evidence, shape = "plain") =>
    add({ mark: "card", id, box: [x - w / 2, y - 27, w, 54], title, size, shape, tint, ...evidence });
  const link = (from, to, name, evidence, opts = {}) =>
    add({ mark: "link", id: from + "-" + to, from, to, name, arrow: "end", tint: "teal", weight: 3, ...opts, ...evidence });

  text(875, 89, "A prayer travels farther than a warning", 44, "title");
  text(875, 134, "Rian’s Island · Follow the arrows to the listeners.", 24);
  rule(171);
  card("evrard", 154, 262, 209, "Evrard", 37, "teal",
    cite("2–4", "The joglars usually sing the troubadours’ work. Here the poet must listen to his own voice as he composes."));
  text(154, 313, "By the pool", 20);
  const words = [
    ["sky", "Moonlight above", "The first line leaves the moonlight high in the sky."],
    ["fall", "Moonlight falling", "After a pause Evrard tries giving the light a downward movement."],
    ["foam", "Stars and seafoam", "Another pause. The sky gains stars and the sea catches the light."],
  ];
  words.forEach(([id, label, note], i) => {
    const y = 204 + i * 58;
    card(id, 560, y, 242, label, 25, "ink", cite("5–11", note));
    link("evrard", id, "Draft " + (i + 1), cite("5–11", note), { arrow: "none", weight: 2, tint: "gold" });
    link(id, "blaise", "Blaise hears " + label.toLowerCase(), cite("3–13",
      "Blaise hears the poet before he sees him. The singing continues while the men skirt the wood."),
      { via: [[839, y]], bend: "arc", weight: 2 });
  });
  card("blaise", 1128, 262, 204, "Blaise", 34, "teal",
    cite("3–13, 23–25", "He hears the changes to the song and winces at Maffour’s flattery."), "round");
  rule(368, 58, 956);
  card("maffour", 154, 425, 209, "Maffour", 37, "ink",
    cite("23–30", "Maffour identifies himself, offers to deliver a message and asks for a hearing. Blaise intervenes."));
  text(154, 476, "Beside Evrard", 20);
  card("title", 560, 425, 242, "“Your grace”", 29, "teal",
    cite("23–25", "The title comes from Mallin’s instructions. Blaise thinks it absurd to grant Evrard such rank."), "round");
  link("maffour", "title", "The opening words", cite("23–25", "Maffour manages the required honorific."));
  link("title", "blaise", "Blaise winces", cite("23–25", "Blaise is still hidden when he hears the honorific."),
    { via: [[939, 332]], bend: "arc" });
  card("poet", 1128, 425, 260, "Evrard answers", 27, "teal",
    cite("23–30", "Evrard challenges Maffour’s intrusion and refuses a hearing."), "round");
  link("title", "poet", "A reply", cite("23–30", "Evrard replies to the overtures before the speech can begin."));
  card("speech", 500, 498, 334, "The prepared speech", 26, "red",
    cite("26–30", "Blaise strikes the poet. Maffour can only offer to recite his speech on the way back."));
  draw("M690 498 H782 M780 479 V517 M790 479 V517", "red", 4);
  text(1003, 505, "Blaise cuts the exchange short.", 22, "caption", "red");
  rule(547);

  card("luth", 154, 710, 209, "Luth", 42, "ink", cite("38–45",
    "Luth has every reason to fear the goddess he thanked at sea. Now even his lips seem to have dried up."));
  text(154, 761, "On watch", 21);
  text(487, 592, "Earlier · at sea", 17, "heading", "teal");
  card("prayer", 489, 638, 310, "A quiet prayer", 33, "teal",
    cite("40", "Luth remembers his thanks to Rian carrying much farther than a man from the hills expected. He remembers Hirnan’s painful grip too."));
  link("luth", "prayer", "In memory", cite("40", "The earlier prayer returns to Luth on the plateau."),
    { line: "dashed", arrow: "none", weight: 2 });
  text(993, 598, "His voice carries over water.", 29, "caption", "teal");
  const waves = times(9, i => " Q" + (704 + i * 70) + " 617 " + (739 + i * 70) + " 644").join("");
  for (let i = 0; i < 3; i++) draw("M669 644" + waves, "teal", 3 - i * .7, { at: [0, i * 14] });

  text(487, 732, "Now · the plateau", 17, "heading", "red");
  card("corfe", 489, 784, 310, "A corfe whistle", 33, "red",
    cite("42–45", "Vanne and Luth have agreed to imitate a bird if either needs help. Luth sees the masked figures and purses his lips."));
  link("luth", "corfe", "The attempt", cite("42–45", "Luth tries to call Vanne."), { arrow: "none", tint: "red" });
  add({ mark: "dot", shape: "ring", at: [753, 784], r: 62, tint: "red", id: "silence", name: "No sound",
    ...cite("42–45", "Luth produces no sound. The dagger checks his next impulse, to scream. No warning reaches Vanne.") });
  link("corfe", "silence", "Dry lips", cite("45", "Fear stops the whistle before the blade stops the scream."),
    { arrow: "none", weight: 5, tint: "red" });
  text(950, 796, "No sound", 37, "title", "red");
  card("vanne", 1198, 784, 218, "Vanne", 33, "ink",
    cite("42–45", "Vanne has gone down the rope. He and Luth know the signal, but Luth never makes it."), "round");
  text(1198, 843, "No warning reaches him.", 21);
  rule(865);
  card("coda", 253, 903, 380, "Allard on the ending", 24, "ink", {
    locator: "James Allard · concluding discussion of Luth, quoted p. 513", refs: [1],
    note: "Allard returns to Luth on the road, singing freely. The page belongs to the edition Allard cites.",
  });
  text(893, 910, "At the close Luth sings on an empty road.", 26);
  return view("-score", "Whose voice carries?", "Blaise can hear a poet composing and a messenger flattering him. Luth’s prayer travels farther than he means it to. Follow his next attempt to the empty circle. Vanne is already below.",
    excerpt + " The song on the road comes through James Allard’s essay. The three curves show revisions of a single lyric.",
    { chart: "diagram", archetype: "board", cartouche: [221, 97], spec }, [], [chapter, allard]);
}

// Keep to Luth’s account. The chapter gives no common clock that could
// pin the instant of the failed whistle to a point in the garden exchange.
function timeline() {
  const rows = [
    ["night", 4, "Forest noises", "33–34", "At the change of viewpoint the noises in the wood keep startling Luth."],
    ["alone", 5, "Left alone", "33–34", "Vanne keeps going to check the sailboat and listen in the forest. Luth has to stand watch alone."],
    ["baude", 2, "Above Castle Baude", "35", "Last summer he brought Hirnan and Giresse safely back down the slopes in a storm. Luth remembers leading the very men who might think him a coward."],
    ["return", 6, "Vanne returns", "36–37", "Luth starts at a sound. It is only his partner returning from the trees. Their orders forbid conversation."],
    ["eight", 7, "Eight trespassers", "37", "He counts all eight of them on Rian’s holy ground. For Luth the danger lies in coming here without proper consecration."],
    ["home", 1, "His grandmother", "38–39", "The woman who raised Luth worshipped Rian and Corannos. Her teaching helps explain his particular terror of this island."],
    ["prayer", 3, "Prayer at sea", "40", "He meant his thanks for Rian. He had no idea how far even a murmur would travel over the water."],
    ["grip", 3, "Hirnan’s grip", "40–41", "The pain of Hirnan’s grip belongs to the same recollection. Luth tries to work himself up to indignation."],
    ["pact", 8, "The agreement", "42–45", "Vanne reminds him that either man can whistle like a corfe to summon the other."],
    ["descent", 9, "Down the rope", "42–45", "Luth watches the rope slacken as Vanne reaches the rocks."],
    ["knot", 10, "A sound knot", "42–45", "He knows enough to test the knot at the tree. He straightens and steps back into someone."],
    ["whistle", 11, "Silent whistle", "42–45", "He tries to give the agreed signal. His lips are too dry to make a sound."],
    ["blade", 12, "A second silence", "45–46", "He opens his mouth to scream. A blade at his throat stops him."],
    ["order", 13, "A voice in a mask", "46–49", "The priestess in the wolf mask speaks. The reply Luth longs to make stays in his head."],
    ["forest", 14, "Into the forest", "46–49", "The priestess gestures. Luth moves among the masked figures and loses sight of the moon."],
  ];
  const events = rows.map(([id, t, name, range, note], i) => ({
    id, name, t, order: i + 1, readingOrder: i + 1, track: "watch", date: "¶" + range,
    books: [title], ...cite(range, note), narrativeRole: t < 4 ? "flashback" : "main",
    major: ["baude", "home", "prayer", "whistle", "forest"].includes(id),
  }));
  const routes = [{ name: "Luth’s watch", time: "Chapter 1 · ¶33–49", refs: [0], stops: events.map(e => e.name),
    note: "Follow the watch in reading order. His thoughts take us to the hills, to the woman who raised Luth and to the prayer at sea." }];
  const comparison = (from, to, label, loc, note) => ({
    from, to, label, kind: "retrograde", books: [title], ...cite(loc, note),
  });
  const scale = (unit, count) => ({ unit, segments: [{ id: unit, t0: 0, t1: count + 1, weight: 1, mode: "linear" }] });
  const tick = (t, label) => ({ t, label, major: true });
  return view("-timeline", "Luth remembers", "Read to the right through the last part of the extract. Each dip returns to a time before the watch. In the hills Luth once led two men home. On this island he cannot call even one back.",
    excerpt + " The two accounts of the island have no shared clock.", {
      chart: "timeline", archetype: "warp", cartouche: [290, 36], calendar: "The watch in chapter 1",
      chronology: {
        basis: "Chapter 1, paragraphs 33–49, returns from the plateau to last summer, then to Luth’s upbringing and the earlier prayer at sea. Read right for the telling and up for the sequence of events.",
        uncertainty: "Spacing shows order only. Hirnan’s grip and the prayer share a recollection. The passage gives no interval between them and no way to match the watch to a particular exchange in the garden.",
        travel: "Follow Vanne down the rope. Luth stays above to check the knot, then enters the forest with the priestesses.",
        refs: [0],
      },
      tracks: [{ id: "watch", label: "Luth’s watch", kind: "personal", tint: "#376c67" }],
      axis: { label: "Chapter 1", ticks: [tick(1, "¶33"), tick(3, "¶35"), tick(5, "¶37"), tick(7, "¶40"),
        tick(9, "¶42"), tick(12, "¶45"), tick(15, "¶49")] },
      warp: {
        mode: "narrative",
        readingScale: { ...scale("passage", rows.length), xLeft: 160, xRight: 1368 },
        storyScale: { ...scale("moment", Math.max(...events.map(e => e.t))), yTop: 118, yBottom: 862 },
        storyLabel: "Luth’s past and present",
        storyTicks: [tick(1, "Childhood"), tick(2, "Last summer"), tick(3, "At sea"), tick(5, "On watch"),
          tick(8, "The signal"), tick(11, "The attempt"), tick(14, "The forest")],
      },
      events,
      links: [
        comparison("alone", "baude", "Last summer", "33–35", "The noises seem to accuse him of cowardice. He remembers the rescue above Castle Baude."),
        comparison("eight", "home", "His upbringing", "37–39", "His thoughts turn from the trespass to the beliefs he grew up with."),
      ],
      annotations: [
        { at: [258, 186], width: 320, title: "Who led whom?", text: "Blaise has made up his mind about Luth. At Castle Baude it was Luth who brought Hirnan and Giresse back to safety." },
        { at: [680, 174], width: 320, title: "Why the forest frightens him", text: "A man at home on a crag in a storm finds the sounds of this sacred wood almost unbearable." },
        { at: [1040, 623], width: 330, title: "How far a murmur carries", text: "Only now do we hear about the prayer. Luth meant to thank Rian, and even the memory of Hirnan’s grip still hurts." },
        { at: [1040, 480], width: 335, title: "Two attempts to give warning", text: "The first attempt to make a sound fails on its own. The priestess stops the scream that might have followed." },
      ],
    }, routes);
}

// Bertran has one card. The two lines leaving it belong to different
// children, and to different kinds of declaration in Webb’s account.
function kin() {
  const report = (section, note) => ({
    locator: "Janeen Webb · Post-Romantic Romance · " + section, refs: [0], note,
  });
  const birth = report("Aelis’s deathbed", "Aelis tells Urte that Bertran fathered the son she has just borne.");
  const silence = report("Bertran’s search", "Urte keeps the boy’s fate to himself. Webb sees that silence as a guarantee of his own safety.");
  const claim = report("the heir to Garsenc", "Webb names Ranald as Rosala’s husband and his younger brother Blaise as the father of her child.");
  const sponsors = report("the birth in Arbonne", "Rosala makes Countess Signe and Bertran godparents. Webb reads that choice as a means of securing their protection against Galbert.");
  const t = family({ rows: [255, 552, 774], gap: 85, couple: 65, left: 42, right: 1358 });
  const add = (id, row, name, epithet, source, house, more = {}) =>
    t.person(id, row, name, epithet, { house, w: 144, h: 65, size: 17, ...source, ...more });
  const tie = (label, source) => ({ label, pinLabel: true, note: source.locator + " [1] · " + source.note });
  add("urte", 0, "Urte", "Hears the claim", silence, "miravel");
  add("aelis", 0, "Aelis", "Names a father", birth, "miravel");
  add("bertran", 0, "Bertran", "Two roles",
    report("the two boys", "Aelis names him as the father of her son. Rosala names him as a godparent to hers."),
    "talair", { solid: true, major: true, size: 18, w: 161 });
  add("rosala", 0, "Rosala", "Chooses allies", sponsors, "garsenc");
  add("ranald", 0, "Ranald", "Her husband", claim, "garsenc");
  add("blaise", 0, "Blaise", "His brother", claim, "garsenc");
  const son = { major: true, solid: true, w: 212, h: 85, size: 18 };
  add("first", 1, "Aelis’s son", "Bertran searches", report("Aelis’s declaration and Bertran’s search",
    "In Webb’s account his mother names Bertran as his father. Urte withholds what became of the boy."), "miravel", son);
  add("second", 1, "Rosala’s son", "Two godparents", report("Rosala’s son and the heir to Garsenc",
    "Webb attributes paternity to Blaise. Rosala calls on Signe and Bertran to protect her child by naming them godparents."), "garsenc", son);
  add("signe", 2, "Signe", "Countess of Arbonne", sponsors, "arbonne", { w: 197 });
  t.marry("rosala", "ranald", [], tie("Marriage", claim));
  t.link("aelis", "urte", "bond", tie("Tells", birth));
  t.link("aelis", "first", "parent", { ...tie("Mother", birth), curve: 25 });
  t.link("bertran", "first", "secret-parent", { ...tie("Named father", birth), curve: -25, certainty: "disputed" });
  t.link("bertran", "second", "bond", tie("Godfather", sponsors));
  t.link("rosala", "second", "parent", { ...tie("Mother", sponsors), curve: 0 });
  t.link("ranald", "blaise", "kin", tie("Brothers", claim));
  t.link("blaise", "second", "secret-parent", { ...tie("Reported father", claim), certainty: "disputed" });
  t.link("signe", "second", "bond", tie("Godmother", sponsors));
  const { nodes, edges, unions, crossings } = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  // The countess stands below the child to leave the claims clear.
  // Her position conveys sponsorship and gives no descent.
  delete nodes.find(n => n.id === "signe").generation;
  const houses = [
    { id: "miravel", name: "Miravel", color: "#32556b" },
    { id: "talair", name: "Talair", color: "#973b35" },
    { id: "garsenc", name: "Garsenc", color: "#40644c" },
    { id: "arbonne", name: "Arbonne", color: "#966427" },
  ];
  const label = (x, y, text, size = 22, italic = true) => ({ text, at: [x, y], size, italic });
  const vignettes = [
    {
      name: "Two declarations", ...report("the political fate of children",
        "Webb sets a private disclosure beside a public obligation. The same man appears in both."),
      marks: [
        label(700, 133, "Bertran’s two roles", 34, false),
        label(205, 155, "Who hears the claim?", 27),
        label(1194, 155, "Who protects the heir?", 27),
        label(700, 173, "Janeen Webb on the power of naming", 23),
      ],
    },
    {
      name: "The search", ...silence,
      marks: [
        { path: "M75 650 H673 M75 658 H673", stroke: "trim", weight: 1 },
        label(374, 716, "A father named", 30, false),
        label(374, 757, "Aelis tells Urte who fathered her child."),
        label(374, 787, "Urte can keep Bertran searching"),
        label(374, 817, "by saying nothing of the boy’s fate."),
      ],
    },
    {
      name: "The promise of protection", ...sponsors,
      marks: [
        label(1195, 705, "A promise", 27, false),
        label(1195, 747, "Rosala’s choice binds"),
        label(1195, 777, "two powerful people"),
        label(1195, 807, "to her son’s defence."),
      ],
    },
  ];
  return view("-kin", "Two declarations", "Follow Bertran’s two lines. Aelis names him as a father. Rosala asks him to stand godfather. Janeen Webb reads the second declaration as a way of keeping a child safe.",
    "This comparison follows Janeen Webb’s essay in The New York Review of Science Fiction 77, January 1995. Both accounts of paternity come through Webb. The available chapter 1 extract ends before either disclosure.",
    { chart: "genealogy", cartouche: [700, 47], houses, nodes, edges, unions, vignettes }, [], [webb]);
}

// Chapter 1 ¶33–34, 42–45. Vanne goes over the side of the plateau
// on the rope. Draw the rim and the foot of the drop together so the
// relief, facets of the rock face and landing all share the same section.
function escarpment(divide, rocks) {
  // x, height on the page of the rim, height on the page of the surf.
  const section = [
    [divide, 605, 733], [771, 613, 732], [794, 640, 750], [832, 643, 753],
    [845, 637, 741], [868, 609, 706], [895, 605, 702], [914, 593, 681],
    [944, 603, 698], [957, 623, 717], [983, 621, 706], [1007, 598, 668],
    [1026, 588, 659], [1047, 553, 641], [1079, 548, 644], [1108, 560, 659],
    [1123, 553, 658], [1160, 543, 676], [rocks[0], 549, rocks[1]], [1197, 540, 663],
    [1210, 525, 635], [1238, 522, 627], [1253, 491, 600], [1286, 479, 593],
    [1298, 465, 572], [1317, 433, 525], [1344, 433, 528], [1367, 409, 496], [1400, 395, 484],
  ];
  const rim = section.map(([x, y]) => [x, y]);
  const foot = section.map(([x, , y]) => x === rocks[0] ? rocks : [x, y]);
  // The rim turns inland on both sides of the rope descent. Keep the
  // plateau open between these shoulders. Castle Baude is a memory.
  const brow = rim.slice(2, -1).map(([x, y]) => [x, y - 13]);
  const leftShoulder = [[799, 570], [822, 557], [840, 527], [838, 505], [852, 468], [881, 439]];
  const rightShoulder = [[1252, 409], [1283, 386], [1299, 361], [1328, 355], [1359, 331]];
  const rng = dice(712);
  const seams = section.map(([x, top, base], i) => {
    const drift = () => x === divide || x === 1400 ? 0 : rng(-5, 5);
    return [rim[i], [x + drift(), top + rng(21, 34)], [x + drift(), base - rng(14, 31)], foot[i]];
  });
  const face = group(
    seams.slice(1).map((right, i) => {
      const left = seams[i];
      const tint = rim[i + 1][1] < rim[i][1] ? "#667283" : "#999eaa";
      // Moonlit ledges on the projecting faces, darkened at water level.
      return group(
        shape([...left, ...right.slice().reverse()], "foundation", shade(tint, rng(.9, 1.1))),
        shape([left[0], left[1], right[0]], "interior", shade(tint, 1.24)),
        shape([left[3], left[2], right[3]], "masonry", shade(tint, .73), "diagonal"),
      );
    }),
    hachures(rim, { length: 17, gap: 6, weight: .7 }),
  );
  return { face, foot, hills: [brow, leftShoulder, rightShoulder] };
}

// Facing sketches of the same island at different scales. The plate
// retains the bare gap between the wood and the palm, and the drop
// between the knot and the rocks. Nothing joins the sketches by land.
function island() {
  const divide = 740;
  const anchors = {
    track: [130, 301], bend: [270, 295], wait: [300, 507], palm: [490, 521], bench: [581, 594],
    turn: [535, 764], wood: [247, 687], plateau: [960, 349], knot: [1145, 504], rocks: [1178, 680],
    forest: [948, 193], boat: [1048, 817],
  };
  const { track, bend, wait, palm, bench, turn, wood: back, plateau, knot, rocks, forest, boat: sail } = anchors;
  const at = ([x, y], dx, dy) => [x + dx, y + dy];
  const camp = group(
    // The palisade encloses the three domes only.
    [455, 535, 615].map((x, i) => {
      const y = i === 1 ? 138 : 167;
      return group(shape(box(x - 34, y, 68, 216 - y), "masonry", "#c2c6c6"),
        roof(x - 34, y, 68, 44, { style: "dome", tint: "#c0d2e4" }),
        shape(arc(x, y, 21, 44, 180, 360, 20), "interior", "#ecf3f8"),
        shape(box(x - 36, y, 72, 5), "interior", "#dfe9ef"),
        times(4, j => arch(x - 28 + j * 16, y + 10, 9, 194 - y - 10,
          { tint: j === i ? "#ffdc84" : "#445a73" })));
    }),
    times(29, i => {
      const x = 391 + 10 * i;
      return shape([[x, 232], [x, 204], [x + 5, 196], [x + 10, 204], [x + 10, 232]], "roof", "#9b714d");
    }),
    line([[394, 222], [677, 222]], 2),
  );
  // Dark leaves and flecks of blossom make the garden edge legible
  // without filling the open grass Blaise has to cross (¶13–19).
  const hedge = (x, y, h, seed) => group(
    tree(x, y, { kind: "bush", h, seed, tint: "#557567" }),
    times(3, i => shape(ring(x - 10 + 10 * i, y - h / 2 + 4 * Math.sin(seed + 2 * i), 3, 3, 7),
      "interior", ["#f2c3bb", "#d3888b", "#c7b1eb"][(seed + i) % 3])),
  );
  const garden = group(
    shape(ring(...at(bench, 22, 21), 82, 45, 42), "masonry", "#bead88"),
    shape(ring(...at(bench, 22, 21), 75, 39, 42), "water", "#a9d4d2", "wave"),
    tree(...palm, { kind: "palm", h: 107 }),
    tree(659, 519, { kind: "palm", h: 92 }),
    shape(box(...at(bench, -36, -15), 62, 10), "masonry", "#ddc8a7"),
    shape(box(...at(bench, -30, -5), 8, 12), "masonry"),
    shape(box(...at(bench, 12, -5), 8, 12), "masonry"),
    person(...bench, { pose: "sit", scale: 3.5, tint: "#874342" }),
    person(...at(palm, 18, 7), { scale: 3.5, dress: "robe", flip: true, tint: "#cccacc" }),
    [0, 1].map(i => person(...at(wait, -57 + i * 24, -27), { scale: 3.5, pose: "crouch", tint: "#ad805a" })),
    // Hedges stop short of the palm.
    times(6, i => hedge(460 + 43 * i, 724 + (i % 2) * 3, 28, i)),
    times(5, i => hedge(446, 583 + i * 33, 24, i + 8)),
    times(4, i => line(arc(...at(bench, -13, -42), 43 + 12 * i, 43 + 12 * i, 230, 310, 16), 1.6, "canal")),
  );
  const { face, foot, hills } = escarpment(divide, rocks);
  const rng = dice(470);
  const rope = smooth([at(knot, 9, -24), at(knot, 24, 39), at(rocks, -5, -87), rocks], 10);
  const shore = group(
    face,
    times(6, i => rock(...at(rocks, (i - 2) * 18, rng(4, 18) - Math.max(0, i - 3) * 17),
      { w: 31, h: rng(17, 31), seed: i, tint: "#8897a1" })),
    tree(...knot, { h: 168, seed: 6, tint: "#526e57" }),
    [-29, -24].map(dy => shape(ribbon(arc(...at(knot, 0, dy), 11, 4, -15, 195, 14), 4), "interior", "#e8c48a")),
    shape(ribbon(rope, 6, 4.5), "interior", "#e8c48a"),
    line(rope, 1.4, "cable"),
    // The empty ring recurs in the comparison of voices.
    line(arc(...at(knot, -161, -35), 68, 68, 0, 360, 42), 3.7, "canal"),
    person(...at(knot, -176, -3), { scale: 4.5, tint: "#4b637a" }),
    person(...at(knot, -144, -3), { scale: 4.5, tint: "#9c342a", dress: "robe", flip: true, mask: true, pose: "point", hold: "dagger" }),
    times(3, i => person(...at(forest, -60 + 26 * i, -7 - 4 * i),
      { scale: 3, dress: "robe", mask: true, pose: "walk", tint: i % 2 ? "#a2433e" : "#d5d6d2", flip: true })),
    times(2, i => person(...at(sail, -21 + i * 41, 0), { scale: 2.5, pose: "sit", tint: "#bfbd98", dress: "robe" })),
    boat(...sail, { w: 53, scale: 2.6, crew: 0, oars: false }),
    line([at(sail, 0, -16), at(sail, 0, -107)], 3),
    shape([at(sail, 3, -102), at(sail, 62, -32), at(sail, 3, -31)], "interior", "#f4e8ce"),
    times(6, i => line(arc(...sail, 94 + i * 31, 25 + i * 7, 3, 177, 27), 1.7, "canal")),
  );
  const trees = [
    wood([[25, 260], [322, 257], [371, 274], [310, 408], [338, 490], [199, 576], [219, 702],
      [182, 748], [51, 776], [26, 745]], [[183, 310, 140, 72], [242, 487, 100, 84]]),
    wood([[772, 61], [1320, 62], [1372, 187], [1276, 283], [1195, 225], [1048, 295],
      [928, 246], [817, 392], [777, 531]], [[941, 174, 136, 82]]),
  ];
  const forests = [
    [145, 444, 77], [235, 385, 54], [95, 558, 90], [164, 682, 79],
    [101, 750, 83], [816, 331, 57], [1082, 207, 87], [1169, 251, 105], [1278, 210, 83], [1320, 193, 73],
  ].map(([x, y, h], seed) => tree(x, y, { h, seed, tint: seed % 2 ? "#517864" : "#607d67" }));
  const pathToGarden = [track, bend, [345, 325], [309, 397], wait];
  const scene = group(camp, garden, shore, forests,
    shape(box(divide - 11, 12, 22, 936), "interior", "#95a9bc"),
    shape(ribbon(smooth(pathToGarden.slice(0, 3), 15), 15, 8), "interior", "#b8a995", "diagonal"),
    times(10, i => {
      const x = rng(345, 420), y = rng(543, 653);
      return line([[x - 5, y - 10], [x, y], [x + 3, y - 11]], .65, "guide", 1.5);
    }),
  );
  const stop = (at, x, y) => ({ at, offset: [x, y], major: true, kind: "illustrated" });
  const places = {
    settlements: {
      "Rough track": stop(track, 0, 28), "Two wait": stop(wait, -22, 33),
      "Hedge gap": stop(palm, -22, 19), "Evrard’s bench": stop(bench, 19, 94),
      "South end": stop(turn, 0, 29), "Toward the wood": stop(back, 9, -17),
      "Plateau": stop(plateau, 28, -18), "Rope tree": stop(knot, 43, -45),
      "Forest": stop(forest, 0, 30), "Rocks": stop(rocks, 57, 28),
    },
    titles: {
      "Rian’s sanctuary": [535, 57, 0, 22, "polity"], "Palisade": [534, 261, 0, 16, "plain"],
      "Guest quarters": [529, 331, 0, 18, "plain"], "Open grass": [384, 437, 0, 14, "plain"],
      "The garden": [464, 868, 0, 26, "region"], "Luth’s watch": [1071, 48, 0, 25, "region"],
      "No whistle": [944, 564, 0, 21, "warning"], "Two clerics": [907, 792, 0, 15, "plain"],
      "The earlier prayer": [1049, 912, 0, 22, "sea"],
    },
    regions: { "The garden": panel(0, 0, divide, 960), "Luth’s watch": panel(divide, 0, 1400, 960) },
  };
  const passages = [
    { from: "Rough track", to: "Two wait", via: pathToGarden.slice(1, -1) },
    { from: "Two wait", to: "Hedge gap", via: [at(wait, 97, -10)] },
    { from: "Hedge gap", to: "Evrard’s bench", via: [at(palm, 52, 28)] },
    { from: "Evrard’s bench", to: "South end", via: [at(bench, -80, 71)] },
    { from: "South end", to: "Toward the wood", via: [at(turn, -129, 9)] },
    { from: "Toward the wood", to: "Plateau", directed: true,
      break: "Chapter 1 · ¶31–34 · The telling leaves Blaise and turns to Luth on watch. There is no scene of the two meeting." },
    { from: "Plateau", to: "Rope tree", via: [at(plateau, 112, 14)] },
    { from: "Rope tree", to: "Forest", via: [at(knot, -185, -25), at(plateau, -48, -17)] },
    { from: "Forest", to: "Plateau", via: [at(forest, 34, 69)] },
    { from: "Rope tree", to: "Rocks", via: [at(knot, 24, 39)] },
  ];
  const visit = (id, place, label, range, note, item) => ({
    id, place, label, ...cite(range, note),
    ...(item && { links: [{ label: "Compare the voices", hash: "#" + companion + "-score?item=" + item }] }),
  });
  const route = (name, time, note, visits) => ({ name, time, note, visits, stops: visits.map(v => v.place), major: true, refs: [0] });
  const routes = [
    route("Blaise and Luth", "Chapter 1 · ¶1–49", "Follow the change of viewpoint. The two paths end at different edges of the wood.", [
      visit("garden/track", "Rough track", "A sound overhead", "1–4", "Hirnan leads the way east. Blaise hears wings and will not look up. The bird could be an owl or a corfe. The next sound is human.", "blaise"),
      visit("garden/wait", "Two wait", "Thiers and Giresse", "12–17", "At the south end of the wood Blaise remembers Portezza. He leaves two of the six men here. Four go on across the grass."),
      visit("garden/palm", "Hedge gap", "Guard or admirer?", "18–22", "A priestess stands beside a palm. Blaise cannot tell whether she is guarding the poet or listening for pleasure. He silences her."),
      visit("garden/bench", "Evrard’s bench", "A message cut short", "23–30", "Maffour gets through his flattery. Blaise strikes Evrard before the prepared speech can begin.", "title"),
      visit("garden/south", "South end", "A new burden", "31–32", "Hirnan shoulders the poet. Blaise now leads, heading away from the sanctuary lights."),
      visit("garden/wood", "Toward the wood", "Turning back", "31–32", "They circle toward cover. Blaise thinks ahead to the mainland. The extract leaves them on the island."),
      visit("watch/plateau", "Plateau", "All eight", "33–40", "Luth counts the island party, including both men on watch. Above Castle Baude he once led others to safety. Here he remembers a prayer carrying across the sea.", "prayer"),
      visit("watch/knot", "Rope tree", "A silent warning", "42–45", "Vanne is below. Luth checks the knot and turns to find the masked company behind him. He tries to whistle and makes no sound.", "silence"),
      visit("watch/trees", "Forest", "A gesture suffices", "46–49", "The priestess in the wolf mask speaks. Luth has no reply. At her gesture he stumbles among the trees with the priestesses."),
    ]),
    route("Vanne", "Chapter 1 · ¶33–45", "Vanne repeatedly leaves Luth to check the boat or listen among the trees. Follow his last return and descent in the passage.", [
      visit("vanne/forest", "Forest", "Listening for friends", "33–37", "Vanne has been listening for the returning men. The sounds of the same wood terrify Luth."),
      visit("vanne/return", "Plateau", "Back on watch", "36–37", "Luth starts at the sound of Vanne coming back. Their silence makes matters worse."),
      visit("vanne/rope", "Rope tree", "A signal agreed", "42–45", "Before he leaves again Vanne reminds Luth of the whistle either can use to call the other.", "corfe"),
      visit("vanne/rocks", "Rocks", "The rope goes slack", "42–45", "Luth can tell Vanne has reached the bottom. He cannot make the agreed signal.", "vanne"),
    ]),
  ];
  return {
    ...view("", "Rian’s Island", "Evrard’s voice carries to the wood. Beside the rope tree a ring marks the place where Luth cannot make a sound. The ripples below recall his earlier prayer at sea. Follow the change of viewpoint from the garden to the plateau.",
      excerpt + " These sketches have separate scales. North is up in the garden. The shore, paths and relative positions on the plateau are schematic. The boat marks Vanne’s duty. Luth’s prayer has no fixed position at sea.",
      { chart: "land", climate: "none", night: true, cartouche: [202, 92], compass: [126, 850], panels: { x: [divide] } }, routes),
    anchors, places, scene, passages,
    land: {
      // The left frame is a full-bleed garden plan. Only the watch
      // panel has a shore, and only its plateau carries relief.
      coast: [box(0, 0, divide, 960), [[divide, 0], [1400, 0], ...foot.slice().reverse()]],
      hills,
      forests: trees, roads: [{ kind: "track", minZoom: 1, points: pathToGarden.slice(0, 3) }],
    },
  };
}

// The kit checks numeric points. Save shared vertices by name after it
// has validated the stop list, so edits to the map move the paths too.
function write(dir, sheet) {
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const names = new Map(Object.entries(sheet.anchors).map(([name, point]) => [point, name]));
    const manifest = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...manifest, anchors: sheet.anchors });
    for (const key of ["places", "land", "passages"]) {
      const data = JSON.stringify(sheet[key], (_, value) => names.get(value) ?? value);
      writeJSON(path.join(dir, manifest[key]), JSON.parse(data));
    }
  }
  console.log(sheet.id, weigh(spec).bytes, "bytes");
}

for (const make of [island, timeline, kin, score]) {
  const sheet = make();
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id)
    write(process.argv[2] || path.join("data", sheet.id), sheet);
}
