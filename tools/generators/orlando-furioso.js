// node tools/generators/orlando-furioso.js [data/orlando-furioso[-timeline|-kin|-ring]]
// Use Rose's printed headings. His Arguments sometimes anticipate the verse.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const companion = "orlando-furioso", title = "Orlando Furioso";
const sources = ["https://www.gutenberg.org/cache/epub/615/pg615.txt"];
const common = { companion, title, author: "Ludovico Ariosto", category: "Literary & historical", sources, preview: [0, 0, 1400, 960] };
const book = (limits, routes = []) => [{ title, sources, routes,
  limits: "William Stewart Rose’s translation, Project Gutenberg 615. " + limits }];
const cite = (locator, note) => ({ locator, note, refs: [0] });
const scene = (stanzas, note) => cite("XII." + stanzas, note);
const see = (label, view, pick) => ({ label, hash: "#" + companion + "-" + view + "?" + pick });

// All four sheets read the same digital witness. Pair its address with
// the passages used on each sheet, keeping 0 as the edition reference.
function indexPassages(sheet, entries) {
  const index = [...sources, ...entries.map(([, part]) =>
    "Ludovico Ariosto, Orlando Furioso, trans. William Stewart Rose, Gutenberg 615 (1996), " + part)];
  const addRefs = item => {
    if (!item.locator) return;
    const cantos = [...item.locator.matchAll(/\b([IVXL]+)\./g)].map(m => m[1]);
    item.refs = [0, ...entries.flatMap(([list], i) => cantos.some(c => list.split(" ").includes(c)) ? [i + 1] : [])];
    if (item.refs.length === 1) throw Error("Unindexed passage " + item.locator);
  };
  const g = sheet.geography;
  g.sources = index;
  for (const group of [g.events, g.links, g.nodes, g.vignettes, g.spec])
    for (const item of group || []) addRefs(item);
  const b = sheet.books[0];
  b.sources = index;
  for (const route of b.routes) {
    for (const visit of route.visits || []) addRefs(visit);
    const claims = route.visits || route.stops.map(s => g.events.find(e => e.name === s));
    route.refs = [...new Set(claims.flatMap(item => item.refs))];
  }
  return sheet;
}

// Readings through the tree have a particular claim at each person.
// A line of reasoning can follow a rejected match or a feud. Only the
// unions and kinship edges assert relations in the pedigree itself.
function reading(nodes, key, name, note, steps) {
  const visits = steps.map(([id, label, locator, detail]) => ({
    id: key + "/" + id, place: nodes.find(n => n.id === id).name, label, ...cite(locator, detail),
  }));
  return { name, note, visits, stops: visits.map(v => v.place) };
}

const gold = "#e6b340", red = "#9b3b32", teal = "#306664", cream = "#f3e1b3", shadow = "#413744";
function jewel(x, y, r) {
  return K.group([r, r * 0.79].map((s, i) => K.shape(K.ring(x, y, s, s, 32), i ? "interior" : "metal", i ? cream : gold)),
    K.shape([[x, y - r * 1.35], [x + r * .4, y - r], [x, y - r * .7], [x - r * .4, y - r]], "roof", red));
}

// The strokes on either side of the empty lozenge stand for the voice.
// All three wings share a floor. The gate and window are one central axis.
function palace() {
  const marble = "#dbba8d";
  const plinth = (x, y, w) => K.shape(K.box(x, y, w, 11), "masonry", cream);
  const wing = side => {
    const left = side < 0 ? -316 : 100, w = 216;
    return K.group(
      K.roof(left, -161, w, 44, { style: "hip", tint: red }),
      K.arcade(left, -162, w, 81, 5, { tint: cream, open: teal }),
      K.arcade(left, -81, w, 81, 3, { tint: marble, open: shadow }),
      K.times(3, i => F.curtains(left + 36 + 72 * i, -54, { w: 54, h: 54, swags: 2, tint: red })),
      plinth(left - 6, -171, w + 12), plinth(left - 4, -84, w + 8),
      K.times(4, i => K.column(left + 72 * i, -73, 12, 73, cream)));
  };
  return K.group(
    [-1, 1].map(wing),
    K.roof(-112, -238, 224, 71, { style: "dome", tint: teal }),
    [31, 61, 92].map(w => K.line(K.arc(0, -242, w, 66, 180, 360, 20), 1.1, "deck", 1.35)),
    K.shape(K.box(-112, -241, 224, 241), "masonry", marble, "brick"),
    plinth(-121, -242, 242), plinth(-120, -144, 240),
    [-1, 1].map(side => K.group(
      K.column(side * 97, -132, 18, 132),
      K.window(side * 70 - 12, -211, 24, 53, { tint: shadow }),
      [30, 38, 46].map(r => K.line(K.arc(0, -188, r, r, side > 0 ? -29 : 151, side > 0 ? 29 : 209), 2)))),
    [0, 9].map(d => K.shape([[0, -226 + d], [29 - d, -188], [0, -150 - d], [d - 29, -188]],
      d ? "roof" : "metal", d ? cream : gold)),
    K.arch(-77, -129, 154, 129, { kind: "metal", tint: gold }),
    K.arch(-60, -115, 120, 115, { tint: shadow }),
    K.times(13, i => K.line(K.arc(0, -53, 68, 68, 187 + i * 13, 189 + i * 13), 3, "deck", 1.5)),
    jewel(0, -49, 33), plinth(-330, 0, 660));
}

function land() {
  const anchors = { wood: [142, 499], meadow: [386, 564], palace: [700, 519], forest: [1226, 559],
    path: [942, 827], end: [193, 827] };
  const { wood, meadow, palace: gate, forest, path: lane, end } = anchors;
  const stops = ["Greenwood", "Meadow", "Golden gate", "Forest", "Single path", "Overgrown way"];
  const points = Object.values(anchors);
  const passages = [
    [[217, 520], [284, 539]], [[518, 561], [635, 548]], [[830, 552], [1090, 565]],
    [[1285, 668], [1233, 771], [1110, 824]], [[726, 835], [479, 826]],
  ].map((via, i) => ({ from: stops[i], to: stops[i + 1], via, mode: "land" }));
  const pathway = K.smooth([gate, ...passages.slice(2).flatMap((p, i) => [...p.via, points[i + 3]])], 40);
  const grove = side => K.group(
    K.times(7, i => F.tree(side * (348 + 44 * i), -33 + i * 4, {
      kind: "poplar", h: 163 + (i * 73) % 95, seed: 12 + i, tint: ["#627458", "#99a168", "#6c8c72"][i % 3],
    })),
    [405, 512, 584].map((x, i) => F.tree(side * x, 2, { seed: 24 + i, h: 128 + 17 * i })));
  const knight = (x, y, tint, horseTint, hat = "helmet", flip = true) =>
    F.rider(x, y, { gait: "gallop", scale: 5.3, flip, tint, horseTint, hat, hose: shadow });
  const landscape = K.group(
    K.shape(K.ribbon(pathway, 24, 34), "interior", "#e3cf9b"),
    K.place(K.group([-1, 1].map(grove), palace()), ...gate),
    knight(302, 536, red, "#964f32", "helmet", false),
    K.place(K.group(F.tree(-81, -2, { h: 177 }), F.tree(-134, 12, { kind: "poplar", h: 200 }),
      [-101, -48, -10].map((x, i) => F.tree(x, 18 - i * 6, { kind: "bush", h: 57 - i * 8 }))), ...end),
    K.place(K.group(
      knight(-565, -5, teal, "#d3ad72"), knight(-390, -5, red, "#964f32"),
      knight(-215, -5, "#6b4e70", "#524036", "hair"),
      jewel(0, -66, 52)), ...lane),
    K.shape(K.arrow([[1045, 924], [349, 924]], { tail: 3, neck: 4, head: 21, length: 31 }), "roof", red));
  function route(name, note, visits) {
    return { name, note, time: "Canto XII", major: true, refs: [0], stops: visits.map(v => stops[v[0]]),
      visits: visits.map(([i, id, label, where, text, ...links]) => ({
        id: name.toLowerCase() + "/" + id, place: stops[i], label, ...scene(where, text), ...(links.length && { links }),
      })) };
  }
  const orlando = route("Orlando", "From a phantom chase to a real one. The window draws him back inside. Once Angelica shows herself he takes the road again.", [
    [0, "pursuit", "An apparent captive", "IV–VII", "A rider bears off a woman who seems to be Angelica. Orlando spurs after them through the trees."],
    [1, "clearing", "Out of the wood", "VII", "The thicket opens on a broad meadow with a high mansion in it."],
    [2, "empty", "The pair vanish", "VIII–XII", "No trace of rider or captive at the golden gate. Orlando searches below and upstairs. Some of the other searchers have been here for months."],
    [1, "tracks", "Eyes on the grass", "XIII–XV", "Outside again, he looks down for tracks until a cry from a window makes him look up."],
    [2, "voice", "The voice moves", "XVI, XX", "Wherever Orlando stands, the call comes from elsewhere. It sounds like Angelica to him. Rogero hears his own beloved.",
      see("One voice, two names", "ring", "item=lure")],
    [3, "lost", "Three pursuers", "XXVIII–XXXVI", "Orlando, Ferrau and Sacripant all catch sight of the woman herself. They follow her out until the ring hides her again."],
    [4, "mistake", "Only one path", "XXXVII", "The three take the path for granted. They cannot imagine their quarry riding behind them."],
    [5, "halt", "The trail runs out", "XXXVIII", "The path disappears under the growth. They search the grass for footprints and Ferrau turns on the other two."],
  ]);
  const rogero = route("Rogero", "The narrator picks up a second chase. A giant leads this knight to the same golden portal.", [
    [0, "giant", "Behind a giant", "XVII", "Rogero follows a giant and a woman by a dark path out of the wood. His exact path through the trees is unknown."],
    [1, "arrival", "The same meadow", "XVII", "The narrator puts Orlando here first, with a small reservation about his reading."],
    [2, "search", "Under the stair", "XVII–XIX", "Across the threshold the giant is gone. Rogero searches even under the stair."],
    [1, "outside", "Outside again", "XIX", "He goes out to look towards the woods. A voice calls him back."],
    [2, "return", "Bradamant’s voice", "XIX–XXII", "Atlantes would keep his charge here until the danger to his life passes. Rogero takes the apparition for Bradamant.",
      see("Rogero’s view", "ring", "item=rogero"), see("Atlantes names the twins", "timeline", "event=twins")],
  ]);
  const angelica = route("Angelica", "She can see her pursuers searching for her. A second use of the ring in the wood lets her watch them from behind.", [
    [2, "hidden", "She enters unseen", "XXIII–XXVIII", "The narrator turns to Angelica in XXIII. Only in XXVI is she inside, concealed by the ring. She means to show her face to Sacripant alone.",
      see("Inside unseen", "ring", "item=hidden"), see("The narrator turns", "timeline", "event=turn")],
    [3, "lips", "The ring again", "XXXIII–XXXVI", "When she judges them beyond the spell, she slips the ring between her lips again. She can do without an escort."],
    [4, "behind", "Behind the three", "XXXVII", "While the knights gallop on, Angelica reins in and follows them more slowly. The ring here stands for the rider they cannot see."],
  ]);
  // The palace remains a close view. Its bearings relative to the
  // wider journeys are unknown, so its trail stops at the lost path.
  const scale = .391, project = ([x, y]) => [K.round(69 + x * scale), K.round(111 + y * scale)];
  const settlements = {};
  for (const [i, key] of Object.keys(anchors).entries()) {
    anchors[key] = project(anchors[key]);
    settlements[stops[i]] = { at: anchors[key], major: true, kind: "illustrated",
      offset: [i === 3 ? 21 : 0, [34, 20, 38, 13, 18, 23][i]] };
  }
  for (const p of passages) p.via = p.via.map(project);
  const sites = {
    beech: ["The beech", 722, 160, "battlefield", 0, 22],
    fork: ["Two trails", 863, 152, "cross"],
    vale: ["Left vale", 977, 69],
    city: ["First town", 1158, 72, "city", 9, -7],
    paris: ["Outside Paris", 1215, 202, "camp"],
    grot: ["Isabel’s cave", 1270, 331],
    spring: ["Shaded spring", 954, 242, "landmark", 0, 31],
    wounded: ["Medoro’s wood", 1091, 335, "landmark", 0, 21],
    cabin: ["Shepherd’s house", 936, 416],
    trees: ["Names in bark", 731, 340, "landmark", 15, -12],
    writing: ["Medoro’s verses", 738, 454, "landmark", 18, -8],
    night: ["Deep wood", 860, 512],
    rill: ["Pinabel’s rill", 107, 569, "landmark", 0, 37],
    merlin: ["Merlin’s cave", 235, 524],
    glen: ["Hidden glen", 351, 592],
    garonne: ["Bordeaux", 151, 681, "port"],
    inn: ["The hostel", 344, 698],
    summit: ["High pass", 495, 641, "pass"],
    tower: ["Steel castle", 605, 570, "fortress"],
    divide: ["Frontier hills", 824, 625, "pass", 0, 20],
    gerona: ["Below Gerona", 711, 687],
    sands: ["Spanish shore", 599, 746],
    bridge: ["Rodomont’s bridge", 1134, 451, "battlefield", 15, -9],
    steep: ["Pyrenean steep", 1002, 561, "pass"],
    bay: ["Zizera", 262, 786, "port"],
    ceuta: ["Near Ceuta", 265, 883, "landmark", 0, 20],
    siege: ["Siege camp", 606, 879, "camp", 0, 21],
    biserta: ["Biserta", 821, 860, "fortress", 0, 23],
    arles: ["Arles", 1254, 544, "port"],
    ships: ["Dudon’s fleet", 1115, 649, "battlefield"],
    fires: ["Off Biserta", 885, 782],
    haven: ["Storm refuge", 1050, 750, "landmark", 0, -23],
    island: ["Lampedosa", 1232, 813, "battlefield", 0, -34],
  };
  const major = ["beech", "paris", "garonne", "tower", "bridge", "bay", "biserta", "arles", "island"];
  for (const [key, [name, x, y, kind = "landmark", dx = 0, dy = -15]] of Object.entries(sites)) {
    anchors[key] = [x, y];
    settlements[name] = { at: anchors[key], kind, major: major.includes(key), offset: [dx, dy] };
  }
  const roads = [];
  function way(a, b, via, kind = "track") {
    const from = sites[a][0], to = sites[b][0];
    if (typeof via === "string") return passages.push({ from, to, break: via });
    passages.push({ from, to, via, mode: kind === "sealane" ? "sea" : "land" });
    roads.push({ points: [anchors[a], ...via, anchors[b]], kind, minZoom: 1 });
  }
  way("beech", "fork", [[776, 176], [817, 159]]);
  way("fork", "vale", [[897, 128], [907, 94]]);
  way("vale", "city", [[1009, 102], [1040, 82]]);
  way("city", "paris", [[1152, 116], [1150, 152], [1175, 183]], "road");
  way("paris", "grot", [[1284, 222], [1313, 275], [1286, 311]]);
  way("fork", "spring", [[893, 190], [918, 199]]);
  way("spring", "paris", [[1011, 205], [1083, 230], [1137, 209]]);
  way("spring", "wounded", [[973, 284], [1036, 302]]);
  way("wounded", "cabin", [[1068, 366], [997, 381]]);
  way("cabin", "trees", [[872, 400], [815, 356]]);
  way("trees", "writing", [[695, 381], [704, 438]]);
  way("writing", "cabin", [[800, 460], [844, 437]]);
  way("cabin", "night", [[927, 475], [892, 484]]);
  way("night", "writing", [[820, 522], [787, 491]]);
  way("rill", "merlin", [[151, 540], [198, 553]]);
  way("merlin", "glen", [[288, 554], [305, 583]]);
  way("glen", "garonne", [[294, 625], [224, 619], [187, 668]]);
  way("garonne", "inn", [[194, 707], [242, 716], [283, 703]], "road");
  way("inn", "summit", [[369, 672], [431, 666]]);
  way("summit", "tower", [[541, 618], [554, 580]]);
  way("cabin", "divide", [[957, 526], [905, 585]]);
  way("divide", "gerona", [[772, 623], [743, 660]]);
  way("gerona", "sands", [[667, 703], [637, 736]], "road");
  way("bridge", "steep", [[1092, 487], [1082, 532]]);
  way("steep", "sands", [[928, 618], [873, 637], [819, 690], [753, 723], [687, 742]]);
  way("sands", "bay", [[517, 776], [460, 755], [389, 752], [319, 783]]);
  way("bay", "ceuta", [[231, 831], [244, 860]], "sealane");
  way("ceuta", "siege", "XXX.XV sends Orlando west along the strand. XXXIX.XLIV–XLV identifies him at the siege. The intervening coast journey cannot be reconstructed.");
  way("siege", "biserta", [[716, 892], [756, 890]]);
  way("biserta", "island", [[956, 832], [1002, 805], [1122, 846]], "sealane");
  way("arles", "ships", [[1212, 600], [1143, 616]], "sealane");
  way("ships", "fires", [[1041, 686], [938, 694]], "sealane");
  way("fires", "haven", [[966, 750], [1012, 763]], "sealane");
  way("haven", "island", [[1112, 725], [1189, 761]], "sealane");

  const journey = (key, name, time, note, steps) => {
    const visits = steps.map(([stop, label, locator, text, ...links], i) => ({
      id: key + "/" + stop + (steps.slice(0, i).some(([s]) => s === stop) ? "-return" : ""),
      place: sites[stop][0], label, ...cite(locator, text), ...(links.length && { links }),
    }));
    return { name, time, note, stops: visits.map(v => v.place), visits };
  };
  const ferrau = journey("ferrau", "Ferrau and the helmet", "XII.XLII–LXI",
    "The trace that leads to Angelica gives Ferrau the helmet he vowed to win from Orlando. He reads its history on the rim.", [
      ["beech", "Two bare heads", "XII.XLII–XLVI", "When Ferrau names the helmet he wants, Orlando challenges him to take it and hangs it from a beech to even the odds."],
      ["fork", "The wrong suspect", "XII.LIII–LVI", "Both men blame Sacripant for the theft. Where the tracks divide, Ferrau takes the trail closer to the mountain."],
      ["spring", "He reads the prize", "XII.LVIII–LX", "The woman disappears. On returning to the spring he finds Orlando’s helmet on the ground, recognizes the inscription and puts it on."],
      ["paris", "Back to the siege", "XII.LXI–LXII", "He gives up the search for Angelica and returns to the Spanish camp near Paris with the helmet."],
    ]);
  const search = journey("unhelmed", "Orlando follows Sacripant", "XII.XLV–XIII.IV",
    "A false assumption about the helmet puts the count on the wrong trail. The light that draws him into a mountain comes from another captive’s fire.", [
      ["beech", "The missing helmet", "XII.XLV–XLVI, LIII–LV", "Orlando has taken his helmet off to fight. Once Ferrau points out its loss the pair agree to pursue their former companion."],
      ["fork", "Two sets of prints", "XII.LV–LVI", "They find traces of both Sacripant and Angelica on the grass. Orlando leaves the track that could have taken him to her."],
      ["vale", "After the Circassian", "XII.LVI", "He turns left into a valley on Sacripant’s trail. The poem follows Ferrau to the spring."],
      ["city", "A replacement", "XII.LXVI–LXVII", "The narrator returns to Orlando. At the first town he takes another helmet, caring more about concealment than the quality of its metal."],
      ["paris", "Two squadrons", "XII.LXVIII–LXXI", "Passing near Paris at dawn, Orlando meets the companies of Manilardo and Alzirdo."],
      ["grot", "A different prisoner", "XII.LXXXVI–XCII · XIII.II–IV", "Hoping for Angelica, he follows a flickering light through the thorn screen. The young woman beside the fire gives her name as Isabel."],
    ]);
  const lovers = journey("lovers", "Angelica and Medoro", "XII.L–XIX.XLII",
    "She leaves a borrowed helmet behind and later gives away a bracelet of her own. Her chosen companion for the road to Spain is a wounded stranger.", [
      ["beech", "An invisible spectator", "XII.L–LIII", "Only Angelica watches the fight after Sacripant leaves. She takes down the helmet, meaning to return it."],
      ["fork", "A track near the mountain", "XII.LV–LVI", "Her passage leaves marks that an observer can follow even though the rider can hide herself."],
      ["spring", "The helmet falls", "XII.LVI–LIX, LXIII–LXIV", "She hangs the helmet on a branch while she secures her mare. Ferrau’s arrival forces her to flee without it."],
      ["wounded", "A change of purpose", "XII.LXV–LXVI · XIX.XVI–XXV", "She finds a wounded youth beside two bodies. When the poet returns to her she gathers a herb, brings a herdsman and waits while Medoro buries the dead."],
      ["cabin", "A wedding", "XIX.XXV–XXVII, XXXIII–XXXIV", "In a cabin between mountains she stays until her patient recovers. The shepherdess stands beside her as brideswoman.", see("Medoro", "timeline", "event=wedding")],
      ["trees", "Two signatures", "XIX.XXXVI · XXIII.CII", "The lovers carve their names. Orlando’s later visit identifies one of their haunts by the stream."],
      ["writing", "An inscription in the grotto", "XIX.XXXVI · XXIII.CV–CVIII", "The poem later shows a more elaborate mark of their visits here. Medoro has composed verses for the place."],
      ["cabin", "The parting gift", "XIX.XXXVII–XL", "The couple’s stay ends with Angelica giving their hosts Orlando’s jewelled bracelet.", see("The gift", "timeline", "event=leave")],
      ["divide", "Across the frontier", "XIX.XL", "They climb the hills dividing France from Spain. No particular crossing is named."],
      ["gerona", "The sea comes into view", "XIX.XLI", "Coming down below Gerona they see the sea and take the beaten way towards Barcelona, the beach on their left."],
      ["sands", "Interrupted on the shore", "XIX.XLII · XXIX.LVII–LXIV", "Before they reach town the song breaks off at a madman on the beach. When it resumes we recognize Orlando. Angelica uses her ring again.", see("The interruption", "timeline", "event=cut")],
    ]);
  const proof = journey("inscription", "Orlando reads the names", "XXIII.C–CXXXIV",
    "The shepherd’s story links the stream to the house. By daybreak the same spring has become a target.", [
      ["trees", "Familiar writing", "XXIII.C–CIV", "After tracking the Tartar’s horse he seeks shade by a rill. He recognizes Angelica’s writing and imagines that she calls him Medoro."],
      ["writing", "A poem in Arabic", "XXIII.CV–CX", "The entrance to the grotto bears fresh verse. Orlando’s knowledge of the language now works against him."],
      ["cabin", "Proof at supper", "XXIII.CXV–CXX", "Smoke leads him to the very household that nursed Medoro. The host tells the marriage story and produces the bracelet.", see("The jewel", "timeline", "event=proof")],
      ["night", "Out before morning", "XXIII.CXXIII–CXXIX", "Convinced the lovers shared his bed, he takes his arms and horse and wanders in the forest all night."],
      ["writing", "The fountain spoiled", "XXIII.CXXIX–CXXXIV", "Daybreak brings him back to the verses. He splits the rock and chokes the clear water with earth and broken trees."],
    ]);
  const rescue = journey("rescue", "Bradamant seeks Rogero", "II.XXXIII–IV.XXXIX",
    "Three guides lead her in turn. Pinabel tries to kill her, Melissa shows what her marriage will mean, and Brunello unwittingly brings her the means of rescue.", [
      ["rill", "A grieving guide", "II.XXXIII–XXXIX", "Beyond the wood and mountain she stops beside a shaded stream. The knight beneath a beech despairs of reaching a robber’s mountain stronghold."],
      ["merlin", "Through the mountain", "II.LXVIII–LXXVI · III.VII–XVI", "Pinabel lets her fall into the cave. An elm bough saves her. Beyond a second chamber she hears Merlin’s voice from the tomb."],
      ["glen", "Melissa leads", "III.LXIII–LXV", "Leaving the cavern at sunrise they struggle all day through a glen of cliffs and torrents."],
      ["garonne", "A parting", "III.LXXI, LXXV", "The women part at the Garonne near Bordeaux. Melissa’s directions mention three days by the sea, but the journey to the hostel is told in a few lines."],
      ["inn", "An unsuspecting courier", "III.LXXV–LXXVII · IV.IX–X", "Brunello is staying in the same inn. He offers guidance, and she accepts in hopes of gaining his ring."],
      ["summit", "The view both ways", "IV.X–XIV", "The climb reveals France, Spain and the shores on either side. On the descent she spares Brunello, ties him up and takes the ring."],
      ["tower", "A castle unmade", "IV.XV–XIX, XXXVII–XXXIX", "The horn draws Atlantes out. After his defeat he climbs to the gate with Bradamant and breaks the pots beneath the sill. The fortress disappears."],
    ]);
  const madness = journey("crossing", "From madness to the island duel", "XXIX–XLII",
    "Orlando outruns Rodomont, overtakes the lovers and swims to Africa. Once his reason returns he takes command at Biserta and answers the challenge from three kings.", [
      ["bridge", "A crossing by water", "XXIX.XXXIX–XLVIII", "Rodomont bars the bridge beside the unfinished tomb. Both men fall in. Orlando, free of armour, swims to the bank first."],
      ["steep", "Above the ravine", "XXIX.L–LIII", "The poet picks up Orlando near Toulouse in the mountains dividing France from Aragon. A narrow path hangs above a deep valley."],
      ["sands", "The encounter retold", "XXIX.LVII–LXVIII", "He digs in the sand for shelter. He chases Angelica without remembering her. When the ring defeats him he catches her mare instead."],
      ["bay", "The boat moves away", "XXX.X–XIII", "At Zizera in Gibraltar’s bay he calls in vain to a boat and drives his horse into the sea."],
      ["ceuta", "Swimming alone", "XXX.XIII–XV", "The horse drowns. Orlando swims to a beach near Ceuta. The ensuing westward course gives no continuous itinerary to Biserta."],
      ["siege", "His reason restored", "XXXIX.XLII–LVII", "Astolpho recognizes the man scattering the troops. Several knights struggle to bind him so he can inhale his lost reason.", see("The cure", "timeline", "event=cure")],
      ["biserta", "A commander again", "XL.XI–XXI, LV–LVI", "Orlando helps direct the assault by land and sea. Later he hears the three kings’ challenge in the city."],
      ["island", "The eastern camp", "XLI.XXXIV–XXXVI · XLII.VII–XI", "He lands with Olivier and Brandimart on the eastern side. The battle that costs Agramant and Gradasso their lives concludes in XLII."],
    ]);
  const flight = journey("retreat", "Agramant’s retreat", "XXXIX–XLII",
    "The king who sets out to save his capital sees it burning from offshore. A storm sends him to the ally who will join his challenge.", [
      ["arles", "The gates shut", "XXXIX.LXVII–LXXIII", "He flees towards Arles and orders the gate shut and the Rhone bridges broken. He waits two days for the scattered survivors before sailing."],
      ["ships", "An ambush at sea", "XXXIX.LXXVII–LXXX · XL.VIII", "He means to land away from the occupied port. Dudon’s fleet catches him unprepared and he escapes in a small boat."],
      ["fires", "The burning city", "XL.XXXVI–XL", "At the sight of Biserta in flames he despairs. Sobrino argues that as long as the king lives his subjects can hope for rescue."],
      ["haven", "Another ship in shelter", "XL.XLIII–XLVI, LIII–LV", "A bad wind drives him to an uninhabited island where Gradasso has also taken refuge. The kings send a challenge to Orlando."],
      ["island", "Opposite camps", "XL.LV · XLI.XXXVI · XLII.VII–IX", "He reaches Lampedosa on the same day as Orlando but camps opposite him. The battle waits until the next day."],
    ]);
  return indexPassages({
    ...common, id: companion, name: "The chase turns", anchors, passages,
    note: "Start in the palace inset. The hollow diamond marks the call at the window. The ring in the gate enters unseen and later follows the riders. Resume at the beech to see the pursuit divide. The steel castle belongs to an earlier rescue. These are connected scenes, with imagined roads, coastlines, architecture and distances. Left and right inside the inset follow the telling. No site for the palace or the shepherd’s house can be fixed from the text.",
    geography: { chart: "land", climate: "none", cartouche: [344, 58], compass: [1312, 89] },
    scene: K.group(K.place(landscape, 69, 111, { scale }),
      F.ship(1236, 696, { scale: .91, flip: true, flag: red }),
      F.boat(970, 738, { crew: 2, scale: 1.5 }),
      F.tree(727, 153, { h: 67, seed: 33 }),
      F.tree(960, 238, { h: 43, seed: 5 }),
      F.tree(933, 238, { h: 32, seed: 37 }),
      F.tree(1057, 334, { h: 46, seed: 21 }),
      F.tree(1124, 343, { h: 58, seed: 3 }),
      F.rider(511, 579, { scale: 2.1, flip: false, tint: teal, hat: "helmet", hold: "spear" }),
      K.line([[37, 489], [664, 489], [664, 39]], 1.8),
      K.line([[44, 483], [658, 483], [658, 46]], .7)),
    land: {
      coast: [
        [[0,0],[1400,0],[1400,517],[1378,533],[1359,532],[1334,556],[1274,566],[1258,552],[1243,553],[1214,570],[1178,561],[1136,574],[1086,570],[1039,595],[984,602],[926,646],[884,649],[843,675],[819,705],[788,729],[755,745],[703,761],[670,757],[615,769],[565,790],[530,791],[482,777],[450,785],[400,773],[345,798],[304,792],[267,805],[231,786],[195,804],[169,829],[125,823],[87,771],[82,715],[121,703],[151,683],[124,669],[89,674],[51,653],[0,650]],
        [[0,960],[0,882],[108,864],[162,874],[208,863],[246,864],[270,855],[332,866],[393,847],[439,855],[510,845],[551,866],[596,856],[643,842],[687,857],[741,851],[794,844],[828,834],[861,854],[948,858],[1002,889],[1046,885],[1091,900],[1198,897],[1265,909],[1333,889],[1400,903],[1400,960]],
        [[1010,751],[1027,729],[1050,735],[1076,728],[1097,742],[1080,755],[1058,766],[1040,764],[1028,756]],
        [[1185,822],[1193,798],[1211,789],[1233,785],[1246,792],[1271,784],[1293,806],[1271,827],[1244,823],[1214,836]],
      ],
      // Pinabel’s rill, Garonne, helmet spring, lovers’ stream,
      // Rodomont’s river and Rhone. Sources and outlets are schematic.
      rivers: [
        [[199,592],[171,576],[118,584],[108,569],[59,549]],
        [[446,610],[367,638],[303,647],[276,674],[231,658],[193,688],[151,683]],
        [[865,252],[901,261],[954,242],[985,260],[1045,253]],
        [[738,454],[765,407],[757,382],[731,340],[766,289]],
        [[1093,387],[1124,400],[1134,451],[1180,480],[1164,515],[1178,561]],
        [[1344,373],[1287,405],[1275,462],[1228,493],[1254,544],[1243,553]],
      ],
      ridges: [
        [[367,519],[409,551],[424,574],[468,591]],
        [[453,701],[514,682],[568,653],[605,659],[650,636],[726,630],[774,600],[813,610],[863,565],[901,562]],
        [[1127,78],[1078,118],[1020,141],[961,170]],
        [[1334,206],[1350,269],[1329,319],[1285,355]],
      ],
      hills: [[[55,579],[95,531],[125,513]], [[829,372],[855,340],[919,325]], [[974,465],[1019,450],[1022,405]]],
      roads,
    },
    places: { settlements,
      regions: {
        "The palace in XII": [25,25,648,474], "Bradamant’s ascent": [31,486,655,256],
        "The two trails": [655,30,723,389], "The lovers’ inscriptions": [651,265,510,289],
        "France and Spain": [418,414,948,410], "The African campaign": [182,523,1188,423],
      },
      titles: {
        "The voice": [98, 104, 0, 20, "plain"],
        "At the window": [98, 128, 0, 16, "warning"],
        "The ring": [584, 104, 0, 20, "plain"],
        "In her mouth": [584, 128, 0, 16, "warning"],
        "The knights ride on": [262, 373, 0, 16, "plain"],
        "Angelica follows": [478, 373, 0, 16, "warning"],
        "XII · XXXVII": [580, 465, 0, 15, "plain"],
        "The missing helmet": [799, 63, 0, 22, "plain"],
        "France": [1174, 279, 0, 26, "plain"],
        "Spain": [431, 722, 0, 24, "plain"],
        "Garonne": [286, 651, -12, 15, "plain"],
        "Rhone": [1302, 462, -67, 15, "plain"],
        "Africa": [436, 906, 0, 24, "plain"],
        "Mediterranean": [711, 811, -4, 19, "plain"],
      },
    },
    books: book("The three palace routes follow XII. The tracks at the beech resume the action where the inset ends. The cabin and stream show the lovers’ haunts in a possible order. The shelter island of XL remains unnamed. The line from Zizera ends near Ceuta. The next African episode begins at the siege, without an inferred road across the continent.",
      [orlando, rogero, angelica, ferrau, search, lovers, proof, rescue, madness, flight]),
  }, [
    ["II III IV", "II.XXXIII–XXXIX, LXVIII–LXXVI, III.VII–XVI, LXIII–LXXVII and IV.IX–XIX, XXXVII–XXXIX. The guides and the steel fortress."],
    ["XII XIII", "XII.IV–LXXI, LXXXVI–XCII and XIII.II–IV. The palace, divided pursuit and discovery of Isabel."],
    ["XIX", "XIX.XVI–XLII. Medoro’s rescue, the cabin, the Barcelona road and the cut to Marphisa."],
    ["XXIII", "XXIII.C–CXXXIV. The stream, Arabic verse, shepherd’s tale and return to the spring."],
    ["XXIX XXX", "XXIX.XXXIX–LXVIII and XXX.X–XV. The bridge, Spanish beach and swim to Ceuta."],
    ["XXXIX XL", "XXXIX.XLII–LVII, LXVII–LXXX and XL.VIII–XXI, XXXVI–LVI. Orlando’s recovery, the flight from Arles and the fall of Biserta."],
    ["XLI XLII", "XLI.XXXIV–XXXVI and XLII.VII–XI. The landings on Lampedosa and the deaths of two kings."],
  ]);
}

function output({ anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The drawing kit checks numeric positions. Preserve anchor names in the source files.
    const keys = new Map(Object.entries(anchors).map(([key, pair]) => [pair, key]));
    for (const stop of Object.values(sheet.places.settlements)) stop.at = keys.get(stop.at);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  console.log(sheet.id, weigh(spec).bytes, "bytes");
}


// The two sight lines converge on a single hollow form. Lower down one
// disclosure fans out towards the intended witness and the other two.
function ring() {
  const spec = [];
  const add = m => spec.push({ ...m, books: [title] });
  const text = (x, y, words, size, style = "title", tint = "ink") =>
    add({ mark: "text", text: words, at: [x, y], size, style, tint });
  const rule = (points, weight = 1.5, tint = "gold") => add({ mark: "rule", points, weight, tint });
  const card = (id, x, y, w, title, size, where, note, more = {}) =>
    add({ mark: "card", id, box: [x - w / 2, y - 34, w, 68], title, size, shape: "plain", ...scene(where, note), ...more });
  const link = (from, to, name, where, note, more = {}) =>
    add({ mark: "link", id: from + "-" + to, from, to, name, tint: "teal", weight: 3, arrow: "end",
      ...scene(where, note), ...more });
  const oval = (x, y, r, tint, fill, weight, more = {}) => add({ mark: "shape",
    points: K.arc(x, y, r, r, 0, 360, 48).map(p => p.map(K.round)), tint, fill, weight, ...more });

  text(888, 76, "Who sees Angelica?", 50);
  text(888, 117, "Follow the ring, then compare the two sightings.", 25, "caption");
  rule([[453, 150], [1353, 150]]);
  // XI.V looks back to the theft. The short loan for Astolpho in
  // VIII.XVI explains the return to Rogero mentioned in X.CVIII.
  const holders = [
    ["brunello", "Brunello", "XI.V", "Steals it", "The narrator looks back to the theft from Angelica in her own citadel. Brunello took the ring for Agramant."],
    ["bradamant", "Bradamant", "IV.XIV, XX", "Takes it", "She spares Brunello, removes the ring from his finger and ties him to a fir. She can see through the wizard’s feints."],
    ["melissa", "Melissa", "VII.XLVIII–XLIX", "Carries it", "Bradamant slips off the ring and gives it to Melissa for Rogero’s sake. She sends her greetings with it."],
    ["finger", "Rogero", "VII.LXV, LXXII", "Sees clearly", "Melissa puts the ring on his little finger. When he returns to Alcina he sees through the appearance of youth."],
    ["loan", "Melissa", "VIII.XVI–XVIII", "Borrows it", "Rogero lends the ring to help free Astolpho. Melissa restores him to human form and retrieves his armour and lance."],
    ["restored", "Rogero", "X.CVIII", "Wears it again", "The poet retraces the ring’s passage to India. After helping many others with it, Melissa brought it back to Rogero."],
    ["return", "Angelica", "X.CIX · XI.VI", "Recognizes it", "Rogero protects her from the glare of his shield. She sees her own ring on her hand, slips it into her mouth and vanishes from his sight."],
  ];
  holders.forEach(([id, name, where, verb, note], i) => {
    const x = 124 + 192 * i;
    add({ mark: "card", id, title: name, name: name + " · " + where, size: 23, box: [x - 72, 206, 144, 42],
      shape: "round", tint: "gold", weight: 2, ...cite(where, note) });
    text(x, 273, verb, 19, "caption");
    if (i) add({ mark: "link", from: holders[i - 1][0], to: id, name: "Transfer of the ring", tint: "gold", arrow: "end", weight: 2.6 });
  });
  rule([[47, 293], [1353, 293]]);
  const y = 397;
  for (const [x, dir, id, name, face, tint, sight] of [
    [156, 1, "orlando", "Orlando", "Angelica", "red", "He thinks he recognizes the woman whose cry brought him back from the meadow."],
    [1244, -1, "rogero", "Rogero", "Bradamant", "teal", "To Rogero the pleading figure seems to be the lady of Dordogne, Bradamant."],
  ]) {
    add({ mark: "shape", path: "M-99 0 Q0 -107 99 0 Q0 107 -99 0 Z", at: [x, y],
      id, name: name + "’s sight", tint, fill: "paper", weight: 3, ...scene("XX", sight) });
    oval(x + dir * 25, y, 40, tint, tint, 2);
    add({ mark: "dot", r: 22, at: [x + dir * 25, y], tint });
    oval(x + dir * 34, y - 10, 6, "ink", "paper", 1);
    text(x, 485, name, 31, "title", tint);
    const word = x + dir * 269;
    text(word, 366, "He sees", 25, "caption");
    link(id, "lure", name + " sees " + face, "XX", sight,
      { tint, label: face, size: 34, weight: 3, line: "dashed" });
  }
  const diamond = (w, h) => [[700 - w, y], [700, y - h], [700 + w, y], [700, y + h], [700 - w, y]];
  add({ mark: "shape", points: diamond(148, 94), id: "lure", name: "The shared apparition", fill: "gold",
    tint: "gold", weight: 4, ...scene("XX", "One form. One voice. Each man encounters it separately and gives it the name he longs to hear. Neither sighting places the woman in the palace.") });
  add({ mark: "shape", points: diamond(129, 82), fill: "paper", tint: "gold", weight: 1.5 });
  text(700, 371, "XII.XX", 15, "heading");
  text(700, 407, "One lure", 32);
  text(700, 433, "Atlantes", 18, "caption");
  rule([[47, 500], [1353, 500]]);
  card("turn", 220, 540, 345, "XXIII  ·  Angelica", 35, "XXIII",
    "The narrator takes up her story again with the ring and her plans for a guide. The palace entrance comes three stanzas later.");
  text(865, 548, "The poet returns to her. She has yet to enter.", 30, "caption");
  rule([[47, 578], [1353, 578]]);

  // An empty centre marks the hidden arrival. The stone is a
  // visual key shared with the map, not a claim about the ring's design.
  const cy = 697, left = 217, middle = 689;
  oval(left, cy, 75, "gold", "gold", 3, { id: "hidden", name: "A hidden arrival",
    ...scene("XXVI", "Angelica is inside, hidden even from Atlantes. She watches Orlando and Sacripant looking for her as the wizard fools them with her image.") });
  oval(left, cy, 64, "gold", "paper", 2);
  add({ mark: "shape", points: [[left, 602], [left + 24, 623], [left, 642], [left - 24, 623], [left, 602]],
    tint: "red", fill: "red", weight: 3 });
  text(left, 680, "XXVI", 16, "heading");
  text(left, 717, "Unseen", 28);
  text(left, 799, "In her mouth", 24, "caption");
  card("show", middle, cy, 262, "Angelica", 49, "XXVIII",
    "She takes the ring out of her mouth to show herself to the man she has chosen as a guide. The gesture reaches three men.", { shape: "round", tint: "red", weight: 4 });
  text(middle, 640, "XXVIII", 18, "heading");
  text(middle, 768, "She shows her face.", 24, "caption");
  link("hidden", "show", "She removes the ring", "XXVI–XXVIII",
    "She hesitates between Orlando and Sacripant. She settles on Sacripant because she expects to be able to send him away.",
    { tint: "gold", label: "Ring out", weight: 4, size: 27 });
  for (const [id, name, h, note] of [
    ["sacripant", "Sacripant", 620, "He alone is meant to see her. She has chosen him for an escort."],
    ["ferrau", "Ferrau", 697, "Ferrau comes upon her just as she reveals herself to Sacripant."],
    ["roland", "Orlando", 774, "Orlando now sees the woman he sought. The apparition spoke to him long before her entrance."],
  ]) {
    const intended = id === "sacripant", tint = intended ? "teal" : "red";
    card(id, 1210, h, 258, name, 29, "XXVIII", note, { tint, shape: "round", weight: intended ? 4 : 1.8 });
    link("show", id, intended ? "Her choice" : name + " sees her", "XXVIII", note,
      { tint, weight: intended ? 5 : 2, label: intended ? "Her choice" : "Also sees", size: 21 });
  }
  rule([[47, 825], [1353, 825]]);
  const effects = [
    ["hand", "On her hand", "XII.XXIX–XXXIII", "The spell breaks", "When she replaces the ring on her hand the knights can run after her. The horses are already saddled beside the door."],
    ["lips", "Between her lips", "XII.XXXIV–XXXVII", "She follows the three", "Once she thinks them clear of the palace she disappears. The riders take the only path at speed while she follows slowly."],
    ["beach", "On the beach", "XXIX.LXIV–LXV", "She vanishes and falls", "Orlando gives chase again. The ring hides her, yet she loses her stirrups. The narrator cannot decide whether fear, the movement of her hand or a stumble brought her down."],
  ];
  effects.forEach(([id, name, where, effect, note], i) => {
    const x = 251 + i * 449;
    text(x, 856, where, 16, "heading");
    add({ mark: "card", id, title: name, box: [x - 144, 863, 288, 38], size: 26, shape: "plain", ...cite(where, note) });
    text(x, 924, effect, 22, "caption");
    if (i) add({ mark: "link", from: effects[i - 1][0], to: id, name: "Next use", tint: "gold", arrow: "end", weight: 2 });
  });
  return indexPassages({
    ...common, id: companion + "-ring", name: "The borrowed face",
    note: "Gold arrows follow the ring through successive hands, including the loan for Astolpho. The dashed lines meet at a phantom each man sees separately. Below the poet’s interruption, solid lines trace who sees the woman herself. Only the heavy line goes to the man she chose. The eye, diamond and jewel are emblems.",
    geography: { chart: "diagram", archetype: "board", cartouche: [235, 109], subtitle: "Canto XII · The palace", spec },
    books: book("The theft in XI.V is a recollection. The row of holders follows transfers, including the short loan in VIII, in the order they happened. The three names in XII.XXVIII give no separate times for the sightings."),
  }, [
    ["IV", "IV.XIV, XX. Bradamant takes the ring and sees through the wizard’s feints."],
    ["VII VIII", "VII.XLVIII–XLIX, LXV, LXXII and VIII.XVI–XVIII. The two rescues from Alcina."],
    ["X XI", "X.CVIII–CIX and XI.IV–VI. The earlier theft, protection against the shield and recognition."],
    ["XII", "XII.XX–XXXVII. One phantom, the two powers of the ring and the road outside the palace."],
    ["XXIX", "XXIX.LXIV–LXV. Another escape from Orlando and the fall on the sand."],
  ]);
}

// One horizontal step per selected heading. Give the shorter episodes room for labels.
// Stanza order survives cuts. Calendar time across strands is unknowable.
function timeline() {
  const tracks = [
    ["voice", "The narrator", "#70517a"], ["tales", "Other knights", "#774e2f"], ["angelica", "Angelica", "#9a3b37"],
    ["orlando", "Orlando", "#24605c"], ["rogero", "Rogero", "#325787"], ["astolpho", "Astolpho", "#8f5d19"],
    ["bradamant", "Bradamant", "#456634"],
  ].map(([id, label, tint]) => ({ id, label, tint, kind: "thread" }));
  const events = [], eras = [], ticks = [], segments = [];
  let t = 0;
  // A short canto and stanza address fits the first view. Preserve
  // Rose’s printed headings, including the whole span, in the selection.
  function address(locator) {
    const value = { I: 1, V: 5, X: 10, L: 50, C: 100 };
    return locator.split("–")[0].split(".").map(numeral => [...numeral].reduce((n, c, i) =>
      n + (value[c] < value[numeral[i + 1]] ? -value[c] : value[c]), 0)).join(".");
  }
  function passage(id, label, dates, lines) {
    const t0 = t;
    let last;
    for (const [locator, track, id2, name, note, kind = "milestone"] of lines) {
      if (locator !== last) t++;
      last = locator;
      events.push({ id: id2, name, t, date: address(locator), track, kind, segment: id, era: id, major: true,
        books: [title], ...cite(locator, note) });
    }
    const t1 = ++t;
    eras.push({ id, label, t0, t1, segment: id, kind: "era" });
    segments.push({ id, t0, t1, weight: id === "flasks" ? 18 : Math.max(10, t1 - t0), mode: "linear", breakAfter: id !== "helm" });
    ticks.push({ segment: id, t: (t0 + t1) / 2, label: dates, major: true });
  }
  passage("ring", "The ring", "I–XI", [
    ["I.XXXII", "voice", "flight", "Follow her", "Rinaldo runs after his horse. The narrator leaves him there and follows Angelica."],
    ["II.LXXII–LXXVI", "bradamant", "fall", "The fall", "Pinabel lures Bradamant to a cave with a story about a captive. An elm branch breaks her fall."],
    ["III.XVI–XXV", "bradamant", "heirs", "Heirs to come", "Merlin names her future husband from his tomb. Melissa calls up figures of their descendants, including a son and a grandson.", "revelation"],
    ["IV.XIV–XX", "bradamant", "seize", "Brunello", "Bradamant removes Brunello’s ring and binds him to a fir. She sees through Atlantes’ feints and pretends to fight."],
    ["IV.L", "voice", "aloft", "In midair", "Rogero is still in flight on the hippogryph when the narrator turns to Rinaldo."],
    ["V.XXIII–XXVI", "tales", "stairs", "Dalinda", "In the story Rinaldo hears, Dalinda wears the princess’s clothes and lowers a rope ladder. She understands too late what the disguise was for."],
    ["VI.XXXII–XXXIII", "astolpho", "myrtle", "A myrtle speaks", "Rogero hears a tree identify itself as Astolpho. The knight says magic changed him into a myrtle.", "revelation"],
    ["VII.XLVIII–XLIX", "rogero", "gift", "For his sake", "Bradamant slips off the ring and gives it to Melissa to help Rogero."],
    ["VII.LXV", "rogero", "finger", "A finger", "Melissa puts the ring on Rogero’s little finger. His senses return."],
    ["VII.LXXII–LXXIV", "rogero", "alcina", "Alcina", "Through the spell of beauty he can see how old Alcina really is.", "discovery"],
    ["VIII.XVI–XVIII", "astolpho", "released", "Human again", "Rogero has lent Melissa the ring to help Astolpho. She restores him to his own shape and returns his spear."],
    ["VIII.XXIX", "voice", "strings", "A new chord", "The narrator compares his turn from Rinaldo to Angelica to changing strings on a viol."],
    ["VIII.LXXXII", "orlando", "dream", "A dream", "Even in a dream he loses Angelica and hears her crying for help."],
    ["IX.LXXXVIII–XCI", "orlando", "gun", "Overboard", "Orlando takes a single prize from the expedition for Olympia. He drops the firearm in deep water to put it out of use."],
    ["X.CIX", "angelica", "returns", "The ring returns", "Rogero gives her the ring to guard her eyes from the glare of his shield."],
    ["XI.IV–VI", "angelica", "theft", "A theft recalled", "As Angelica recognizes her ring, the story looks back to the theft by Brunello. Now she can hide from the man who returned it."],
  ]);
  passage("hall", "One apparition", "XII–XIII", [
    ["XII.VI", "orlando", "seems", "A likeness", "The narrator checks himself. It only seems to Orlando that the captive is Angelica."],
    ["XII.XIV–XVI", "orlando", "window", "A cry", "He searches outside for tracks until the voice at a window draws him back in."],
    ["XII.XVII", "voice", "resume", "To Rogero", "The narrator resumes Rogero’s pursuit where the wood opens on the meadow."],
    ["XII.XX", "orlando", "image", "Angelica?", "Orlando takes the apparition for Angelica. Every knight recognizes the one he longs for."],
    ["XII.XX", "rogero", "other", "Bradamant?", "Rogero takes the same vision for Bradamant. The comparison belongs to one stanza. The knights see it separately."],
    ["XII.XXI–XXII", "voice", "design", "The spell", "Atlantes hopes to detain Rogero until the danger foretold for him has passed."],
    ["XII.XXIII", "voice", "turn", "Back to her", "The narrator picks up Angelica’s story with the ring and her intended journey. He has yet to bring her into the palace."],
    ["XII.XXVI", "angelica", "hidden", "Inside unseen", "With the ring in her mouth she can watch the searchers looking for her."],
    ["XII.XXVIII", "angelica", "visible", "Three see her", "Sacripant is her choice. Ferrau and Orlando also see her when she takes out the ring.", "revelation"],
    ["XII.XXXIV–XXXVII", "angelica", "reverse", "She follows", "She hides herself again beyond the palace. The three knights ride ahead and she watches them from behind."],
    ["XII.LXV–LXVI", "voice", "stripling", "To Orlando", "After the affair of the helmet she finds a wounded youth between two bodies. The poet suspends her story to go back to Orlando."],
    ["XIII.LXXVIII–LXXIX", "bradamant", "trapped", "Another cry", "A call that seems to be Rogero’s draws Bradamant inside. Her own entrance comes a canto after he mistakes a phantom for her."],
    ["XIII.LXXX–LXXXI", "voice", "web", "Threads", "Promising to free the lovers later, the poet compares his work to a web of threads and returns to Agramant’s army."],
  ]);
  passage("siege", "Paris and Damascus", "XIV–XVIII", [
    ["XIV.LXV–LXVI", "tales", "assault", "A council", "News of English reinforcements gives Agramant’s advisers a reason to hurry. They urge an assault before help arrives."],
    ["XV.IX–XI", "astolpho", "ship", "Homeward", "The duke asks to be remembered in the history. The poet retraces his steps to Astolpho, for whom Logistilla prepares a galley."],
    ["XVI.XVI–XVII", "tales", "gate", "At the gate", "The account leaves Origilla to return to the burning defences of Paris. Charles himself is watching the gate Agramant hoped to find unguarded."],
    ["XVII.XVII–XVIII", "voice", "damascus", "To Gryphon", "The poet breaks off the violence to pick up Gryphon at the gate of Damascus. The supposed brother travelling with Origilla is her lover."],
    ["XVIII.VIII", "voice", "charles", "To Charles", "What happened next must wait. The story returns to Charles looking for Rodomont among his people."],
    ["XVIII.CLXXXV–CLXXXVIII", "tales", "burden", "The moon", "A break in the clouds reveals the body of Medoro’s king. Medoro and his companion lift the body between them just before dawn."],
  ]);
  passage("bracelet", "The bracelet", "XIX–XXIII", [
    ["XIX.XVII", "voice", "retrieve", "After a silence", "Angelica has been out of the song so long that the narrator doubts we know her in these clothes."],
    ["XIX.XXXIII–XXXIV", "angelica", "wedding", "Medoro", "She marries Medoro in the shepherds’ dwelling. The reader knows the bridegroom before Orlando sees the names."],
    ["XIX.XXXVI", "angelica", "names", "Their names", "They cut their names into bark and stone."],
    ["XIX.XXXVII–XL", "angelica", "leave", "A gift", "She leaves Orlando’s jewelled bracelet with the couple who sheltered them."],
    ["XIX.XLII", "voice", "cut", "To Marphisa", "A madman confronts the lovers. The song turns to Marphisa before the arrival in Catay promised in the Argument."],
    ["XX.LXXXVII–LXXXVIII", "astolpho", "bugle", "Panic", "When swords fail, Astolpho sounds his horn. Its power to scatter a crowd will matter again at the palace."],
    ["XXI.LXXII", "tales", "noise", "Blows", "Zerbino and Gabrina turn towards the sounds of a fight at dusk. The canto ends before we learn what they heard."],
    ["XXII.XVII", "astolpho", "book", "The threshold", "Astolpho reads about the spirit under the stone of the enchanted palace.", "discovery"],
    ["XXII.XX–XXII", "astolpho", "horn", "The horn", "The blast scatters the captives. Bradamant appears in this company much later than Rogero’s illusion in XII."],
    ["XXII.XXIII–XXIV", "astolpho", "stone", "Smoke", "Only after the flight does Astolpho lift the threshold and destroy what lies beneath it. As the palace dissolves he finds the hippogryph."],
    ["XXII.XXXII", "bradamant", "reunion", "Face to face", "Bradamant and Rogero now see each other and marvel at the number of days the spell kept them apart.", "convergence"],
    ["XXIII.CIV", "orlando", "guess", "My name?", "He hopes that Medoro is Angelica’s private name for him. The hope is his alone."],
    ["XXIII.CXIX–CXX", "orlando", "proof", "The jewel", "The host tells of the marriage. The bracelet given for lodging comes out as proof.", "revelation"],
    ["XXIII.CXXXIV", "orlando", "pine", "A pine", "In his fury he tears up a pine without the help of a blade."],
  ]);
  passage("bridge", "The delayed crossing", "XXIV–XXXIII", [
    ["XXIV.XIV", "orlando", "pause", "A bridge", "Orlando reaches a tower by a bridge. The poet promises the incident elsewhere because Zerbino needs attention first."],
    ["XXIV.LXXXV–LXXXVI", "tales", "zerbino", "Zerbino", "The Scottish knight dies in Isabel’s arms. The narrator doubts that his last words could be understood.", "death"],
    ["XXV.XXII–XXIV", "rogero", "lookalike", "Her twin", "Richardetto explains why Rogero may mistake him for Bradamant. The twins have become harder to tell apart since her hair was cut."],
    ["XXVI.XXXVIII–XXXIX", "tales", "fountain", "Future names", "Vivian asks Malagigi to explain a sculpture. The names on Merlin’s fountain belong to men whose time has yet to come."],
    ["XXVII.VIII", "orlando", "cousins", "Two absences", "The poet pairs the cousins. Orlando wanders without his wits while Rinaldo has abandoned Charles to look for Angelica."],
    ["XXVIII.XCV–XCVI", "tales", "bier", "The burden", "Rodomont sees a woman, a monk and a laden horse. The narrator asks us to remember Isabel travelling with Zerbino’s body."],
    ["XXIX.XXIV–XXVI", "tales", "isabel", "Isabel", "She persuades Rodomont to test a supposed protection against blades on her own neck. The voice that follows the blow calls Zerbino’s name.", "death"],
    ["XXIX.XL–XLVIII", "orlando", "river", "Both fall", "The poem resumes the encounter at the unfinished tomb. Orlando and Rodomont tumble from the bridge together. The naked man swims more easily than the armoured one."],
    ["XXIX.LVII–LXIV", "angelica", "shore", "The madman", "The stranger on the beach in XIX is Orlando. He pursues her without remembering his former service. The ring conceals her again.", "revelation"],
    ["XXX.XV", "orlando", "ceuta", "Near Ceuta", "After swimming across the strait he lands on the African shore. He travels west until he reaches an army encamped on the beach."],
    ["XXX.XVI–XVII", "voice", "defer", "Another poet", "The narrator leaves Angelica’s voyage and Medoro’s kingship to a possible future singer. He turns to Mandricardo instead."],
    ["XXXI.VII", "voice", "promise", "A digression", "He promises worse news for Bradamant after a digression. First he must tell of Rinaldo’s return to Paris."],
    ["XXXII.I–II", "voice", "forgot", "Forgotten", "The poet admits that Rinaldo and Guido distracted him from the promise. He remembers just in time to postpone Rinaldo again."],
    ["XXXII.XXX–XXXII", "bradamant", "rumour", "A report", "A Gascon repeats the camp belief that Marphisa and Rogero are betrothed. The narrator traces the rumour to public signs of affection."],
    ["XXXIII.CXXV–CXXVIII", "astolpho", "harpies", "Harpies", "The horn drives the Harpies from the feast into a pit. The poet leaves the duke at the entrance when he runs out of paper."],
  ]);
  passage("flasks", "Two flasks", "XXXIV–XXXIX", [
    ["XXXIV.LXVII–LXX", "astolpho", "moon", "John’s plan", "John tells him the remedy is on the moon. They set out in Elijah’s chariot."],
    ["XXXIV.LXXXIII", "astolpho", "flask", "The label", "On the moon, the largest flask bears Orlando’s name and holds his reason.", "discovery"],
    ["XXXIV.LXXXVI", "astolpho", "own", "His own", "With John’s consent Astolpho inhales his own wit. The narrator hints at a later loss without dating it."],
    ["XXXIV.LXXXVII", "astolpho", "carry", "He carries it", "He takes up Orlando’s much heavier flask for later use. John still has more to show him."],
    ["XXXV.XXX", "voice", "leap", "Down to earth", "The narrator leaps down to jealous Bradamant. Astolpho stays with John."],
    ["XXXVI.LIX–LXVII", "rogero", "twins", "His sister", "Atlantes names the twins. The sight of Rogero embracing Marphisa no longer arouses Bradamant’s jealousy.", "revelation"],
    ["XXXVII.CXVI–CXIX", "bradamant", "statute", "A new law", "Marphisa and Bradamant have a new law cut on the pillar that bore Marganor’s decree. Marphisa promises to return to check its enforcement."],
    ["XXXVII.CXXII", "rogero", "roads", "The fork", "At a fork in the road Bradamant and Marphisa make for the camp while Rogero returns to Arles. The farewell closes the canto."],
    ["XXXVIII.XXIII", "tales", "font", "Marphisa", "Turpin baptizes Marphisa. Charles lifts her from the font before the narration turns back to Astolpho."],
    ["XXXVIII.XXIII", "astolpho", "descent", "He descends", "The end of the stanza recalls Astolpho’s actual descent with the flask in Elijah’s chariot. This is a different journey from the poet’s leap in XXXV."],
    ["XXXIX.XV–XVI", "tales", "pact", "A broken pact", "Agramant has broken the treaty at the prompting of someone he took for Rodomont. Now he cannot find that adviser and Sobrino has withdrawn."],
    ["XXXIX.LVII", "orlando", "cure", "Reason returns", "At last Orlando breathes in his own reason from the vessel Astolpho holds to his nose."],
    ["XXXIX.LXV", "voice", "france", "To France", "The narrator postpones the assault on Biserta to take up events in France."],
  ]);
  passage("africa", "Three against three", "XL–XLIV", [
    ["XL.XX–XXI", "astolpho", "walls", "The assault", "The deferred assault begins. Astolpho, Orlando, Brandimart and Olivier lead four divisions against the inland wall of Biserta."],
    ["XL.LIV–LVI", "tales", "challenge", "Three kings", "The messenger invites Orlando to match the three kings on Lampedosa. Orlando hopes to recover his sword from Gradasso."],
    ["XLI.XXXV–XXXVI", "orlando", "camps", "Two camps", "Both parties reach the island on the same day. The setting sun postpones their encounter."],
    ["XLI.LIX–LXV", "rogero", "baptism", "At the spring", "Before returning to the combat the poem gives Rogero’s baptism and the hermit’s vision of a son born near Ateste."],
    ["XLII.VII–XI", "orlando", "kings", "Two deaths", "Orlando kills Agramant and then Gradasso. The Argument of XLI announced both deaths before the verse reached them.", "battle"],
    ["XLIII.CLXIV–CLXVI", "orlando", "rites", "Girgenti", "The poet leaves Flordelice grieving and follows Orlando. The next morning he orders the preparations for Brandimart’s funeral."],
    ["XLIII.CXCVII–CXCVIII", "rogero", "known", "Recognition", "Conversation reveals Rogero’s identity to Orlando and Olivier. Sobrino has recognized him earlier and kept silent for fear of a mistake."],
    ["XLIV.XI–XIII", "tales", "claims", "Rival plans", "Rinaldo promises his sister to Rogero. He has yet to hear that her father favours a marriage to Constantine’s heir Leo."],
  ]);
  passage("helm", "Leo’s arms", "XLV–XLVI", [
    ["XLV.XLIX", "rogero", "debt", "Freed", "Leo rescues Rogero and takes him home in secret."],
    ["XLV.LXIX", "rogero", "proxy", "Disguised", "Wearing Leo’s surcoat, Rogero bears the prince’s eagle on his shield. Leo stays out of sight."],
    ["XLV.LXXXII", "bradamant", "award", "Leo named", "Charles awards Bradamant to Leo. The knight who fought her returns to Leo’s tent with his helmet still on."],
    ["XLVI.LVIII–LXII", "rogero", "unmask", "Rogero", "Leo removes the helmet before the court. Marphisa recognizes her brother.", "revelation"],
    ["XLVI.CI", "bradamant", "feast", "The feast", "The married pair sit on either side of Charles when an armed horseman approaches."],
    ["XLVI.CXL", "voice", "end", "Acheron", "Rogero kills Rodomont. The closing lines follow the defeated man’s spirit."],
  ]);
  const links = [
    ["myrtle", "released", "Reversal", "Rogero’s encounter with the speaking tree gives him a reason to ask Melissa for the rescue of Astolpho.", -64, "causal"],
    ["image", "other", "One apparition", "The shared heading compares the two perceptions without dating either one."],
    ["assault", "gate", "The siege", "Agramant attempts to put the council’s plan into effect before relief can reach Paris.", -68, "causal"],
    ["leave", "proof", "Her bracelet", "The gift left with the hosts confirms the story Orlando resists."],
    ["pause", "river", "The deferred fight", "The scene at the bridge is announced and left pending. Rodomont and Orlando fall together when the narrative finally reaches it.", -84, "foreshadow"],
    ["carry", "cure", "Orlando’s flask", "The vessel the duke carries in XXXIV gives Orlando back his reason in XXXIX.", -85, "causal"],
    ["challenge", "camps", "The appointed field", "The kings designate Lampedosa for their duel. Both parties arrive there on the same day.", 14, "causal"],
  ].map(([from, to, label, note, curve, kind = "convergence"]) => ({ from, to, label, curve, kind, books: [title],
    ...cite([...new Set([from, to].map(id => events.find(e => e.id === id).locator))].join(" · "), note) }));
  const chronology = {
    basis: "Follow selected stanzas of Rose’s verse. In XII.XX one heading holds both views of the apparition. The turn in XXIII comes before Angelica’s concealed arrival in XXVI.",
    uncertainty: "Spacing within each section counts selected passages only. Two glances can share a stanza even when the knights look separately. The Arguments can run ahead of the verse, as Catay does in XIX.",
    travel: "The leap from heaven to earth in XXXV.XXX belongs to the narrator. Astolpho stays with John. Follow the flask to Orlando in XXXIX.LVII.",
    refs: [0, 4, 6, 10, 11],
  };
  const thread = (name, note, order) => ({ name, note,
    stops: order.split(" ").map(key => events.find(e => e.id === key).name) });
  return indexPassages({
    ...common, id: companion + "-timeline", name: "Changing strings",
    note: "Read 8.29 as Canto VIII, stanza XXIX, where the narrator likens his art to playing a viol. Read down from his changes of subject to see who moves and who stays. A bracelet and a flask each wait several cantos to do their work.",
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [700, 40], calendar: "Selected stanzas in reading order",
      chronology, tracks, eras, axis: { ticks }, scale: { unit: "passage", xLeft: 151, xRight: 1364, breakGap: 14, segments },
      events, links, annotations: [
        { at: [343, 741], width: 116, title: "One voice, two names", text: "In XII.XX the two knights answer the same cry separately. In XXVI Angelica watches Orlando and Sacripant search." },
        { at: [964, 400], width: 150, title: "Who came down?", text: "Follow the change of subject in XXXV.XXX. The narrator turns to Bradamant on earth. Astolpho is still with John." },
      ],
    },
    books: book("A label such as 12.20 gives the canto and first stanza. Open the event for Rose’s headings. The intervals follow the telling. No duration or common calendar can be read from them.", [{
      name: "The changing song", stops: events.map(e => e.name), refs: [0],
      note: "From Angelica’s flight in I.XXXII to Rodomont’s death in XLVI.CXL, the narrator keeps leaving one story to pick up another.",
    },
      thread("An owner twice over", "The ring comes back to Angelica before XI lets us see how she lost it. Read both powers through to the Spanish shore.",
        "seize gift finger alcina released returns theft turn hidden visible reverse shore"),
      thread("Whose voice?", "Follow a woman mistaken for another, two answers to a single apparition, Bradamant’s own entrapment and the destruction of the palace.",
        "stairs dream seems window image other design turn hidden visible trapped web book horn stone reunion"),
      thread("The bracelet and the bridge", "Follow the wounded youth through the marriage and the traces that undo Orlando. Two suspended encounters return in XXIX.",
        "stripling burden retrieve wedding names leave cut guess proof pine pause cousins river shore ceuta defer"),
      thread("What the horn can do", "In three episodes the horn clears a path. On the moon the duke finds a different remedy for Orlando in a labelled flask.",
        "myrtle released ship bugle book horn stone harpies moon flask own carry leap descent cure"),
      thread("The price of a promise", "Two families see a future in one marriage. Bradamant must survive a report about Marphisa and the verdict in favour of Leo.",
        "fall heirs seize gift other trapped reunion lookalike promise forgot rumour leap twins roads baptism known claims debt proxy award unmask feast end"),
      thread("Two fronts", "The defence of Paris gives way to a siege in Africa. After the invasion fails the kings send a challenge to be settled on an island.",
        "web assault gate damascus charles burden cousins pact cure france walls challenge camps kings rites"),
    ]),
  }, [
    ["I II III IV V", "I.XXXII, II.LXXII–LXXVI, III.XVI–XXV, IV.XIV–XX and L, V.XXIII–XXVI. Interrupted chases, Merlin, Brunello and Dalinda’s account."],
    ["VI VII VIII", "VI.XXXII–XXXIII, VII.XLVIII–XLIX and LXV–LXXIV, VIII.XVI–XVIII, XXIX and LXXXII. Two rescues, the viol and Orlando’s dream."],
    ["IX X XI", "IX.LXXXVIII–XCI, X.CIX and XI.IV–VI. The gun, the shield and the theft recalled."],
    ["XII XIII", "XII.VI, XIV–XXXVII, LXV–LXVI and XIII.LXXVIII–LXXXI. The apparition and the two women’s separate arrivals."],
    ["XIV XV XVI XVII XVIII", "XIV.LXV–LXVI, XV.IX–XI, XVI.XVI–XVII, XVII.XVII–XVIII, XVIII.VIII and CLXXXV–CLXXXVIII. From Paris to Damascus and back."],
    ["XIX XX XXI", "XIX.Argument, XVII, XXXIII–XLII, XX.LXXXVII–LXXXVIII and XXI.LXXII. The bracelet, beach, horn and a battle heard from a distance."],
    ["XXII XXIII", "XXII.XVII, XX–XXIV and XXXII, XXIII.CIV, CXIX–CXX and CXXXIV. The palace dissolves and Orlando reads the names."],
    ["XXIV XXV XXVI XXVII XXVIII", "XXIV.XIV and LXXXV–LXXXVI, XXV.XXII–XXIV, XXVI.XXXVIII–XXXIX, XXVII.VIII and XXVIII.XCV–XCVI. The promised bridge, twins, fountain and bier."],
    ["XXIX XXX XXXI XXXII XXXIII", "XXIX.XXIV–XXVI, XL–XLVIII and LVII–LXIV, XXX.XV–XVII, XXXI.VII, XXXII.I–II and XXX–XXXII, XXXIII.CXXV–CXXVIII. Two returns, a forgotten promise and the Harpies."],
    ["XXXIV XXXV XXXVI", "XXXIV.LXVII–LXX and LXXXIII–LXXXVII, XXXV.XXX and XXXVI.LIX–LXVII. The two vessels, the poet’s leap and recognition at the tomb."],
    ["XXXVII XXXVIII XXXIX", "XXXVII.CXVI–CXXII, XXXVIII.XXIII–XXIV and XXXIX.XV–XVI, LVII and LXV. The new law, baptism, descent, cure and postponed assault."],
    ["XL XLI XLII XLIII", "XL.XX–XXI, LIV–LVI, XLI.Argument, XXXV–XXXVI and LIX–LXV, XLII.VII–XI, XLIII.CLXIV–CLXVI and CXCVII–CXCVIII. The challenge, island duel, burial and recognition."],
    ["XLIV XLV XLVI", "XLIV.XI–XIII, XLV.XLIX, LXIX and LXXXII, XLVI.LVIII–LXII, CI and CXL. Two pledges, a disguised champion and the final duel."],
  ]);
}

function kin() {
  const houses = [
    { id: "catay", name: "Galaphron", color: red },
    { id: "aymon", name: "Aymon", color: "#365b87" },
    { id: "twins", name: "Galaciella", color: teal },
    { id: "africa", name: "Agolant", color: "#854069" },
    { id: "greek", name: "Constantine", color: "#704f29" },
    { id: "este", name: "Este", color: "#536633" },
    { id: "england", name: "Otho", color: "#5f427b" },
  ];
  const family = tree({ rows: [292, 420], left: 47, right: 1353, gap: 21, couple: 36 });
  const card = (id, row, name, epithet, house, locator, note, major = false) =>
    family.person(id, row, name, epithet, { w: 122, h: 66, size: 17, ...(house && { house }),
      ...cite(locator, note), ...(major && { solid: true, major }) });
  card("galaphron", 0, "Galaphron", "King of Catay", "catay", "VIII.XLIII · XII.XXXV",
    "Angelica names her father in her lament over Agrican’s conquest. She plans to return to his realm in the east.");
  card("aymon", 0, "Aymon", "Duke", "aymon", "XLIV.XI–XIII, XXXV–XXXVI",
    "He wants his daughter to marry Leo. Rinaldo has already promised her to Rogero.");
  card("beatrice", 0, "Beatrice", "The duke’s wife", "aymon", "XLIV.XXXVII–XXXVIII",
    "She reproaches her son and urges her daughter to refuse Rogero.");
  card("elder", 0, "Rogero II", "The twins’ father", "twins", "XXXVI.LX, LXXII–LXXIII",
    "Atlantes and the younger Rogero both call the father the second of his name here.");
  card("galaciella", 0, "Galaciella", "Mother of twins", "twins", "XXXVI.LX–LXII, LXXIII",
    "The mother Atlantes names died after giving birth. The wizard says he buried her and saved the babies.");
  card("almontes", 0, "Almontes", "The lost helm", "africa", "I.XXX · XII.XXXI · XXXVI.LXXIV–LXXVII",
    "Orlando took his helmet at Aspramont. Ferrau vows to wear it. Marphisa places Almontes among the dead men she would hold to account for her parents.");
  card("troyano", 0, "Troyano", "Agramant’s father", "africa", "I.I · XXXVI.XXV, LXXVI–LXXX",
    "Agramant comes to France to avenge his father. The twins must decide what they owe the son of one of their own mother’s persecutors.");
  card("argalia", 1, "Argalia", "Angelica’s brother", "catay", "I.XXV–XXX · XXIII.XV · XLV.LXV",
    "The ghost rises from the river with his helmet and tells Ferrau he is Angelica’s brother. The history of the golden lance later identifies him as Galaphron’s son.");
  card("medoro", 1, "Medoro", "The wounded youth", null, "XIX.XXXIII–XXXVI · XXIII.CXIX–CXX",
    "The man she nursed is the man she married. Their names appear together on trees and rocks.");
  card("angelica", 1, "Angelica", "The king’s daughter", "catay", "XII.XX, XXVI · XIX.XXXIII–XXXIV, XXXVII · XXX.XVI",
    "The apparition takes her name in Orlando’s eyes. Her own choice of husband falls on Medoro. She plans to crown him in Catay, but the poet leaves their voyage to another singer.", true);
  card("rinaldo", 1, "Rinaldo", "A brother’s pledge", "aymon", "XLIV.XI–XIII, XXXV–XXXVII",
    "He defends his promise of Bradamant to Rogero against both parents.");
  card("richardetto", 1, "Richardetto", "Her twin", "aymon", "XXV.XXII–XXIV · XXXVI.XIII",
    "He explains to Rogero that a wound cost his twin sister her long hair. Now even their parents struggle to tell them apart. Ferrau identifies the sister by the strength of her lance.");
  card("bradamant", 1, "Bradamant", "A disputed match", "aymon", "XII.XX · XLIV.XXXV–XXXVIII · XLVI.CI",
    "The lady whom Rogero thought he saw in the palace finally sits with him at their wedding feast.", true);
  card("rogero", 1, "Rogero", "The disguised knight", "twins", "XXXVI.LIX–LXVII · XLV.LXIX · XLVI.LVII–LIX",
    "Rogero learns he has a sister. At court Marphisa defends him even as she fails to recognize him under the helmet.");
  card("marphisa", 1, "Marphisa", "His twin", "twins", "XXXVI.LIX–LXVIII · XLVI.LVII–LIX",
    "Atlantes stops the fight by revealing that she and Rogero are twins. Their embrace no longer arouses Bradamant’s jealousy.");
  card("agramant", 1, "Agramant", "Rogero’s lord", "africa", "I.I · XXXVI.XXV, LXXVI–LXXX",
    "He knighted Rogero. His father’s part in the older feud divides the twins over whether obedience to their cousin would betray their dead parents.");
  family.link("troyano", "agramant", "parent", { note: "XXXVI.XXV and LXXX identify the ruler who knighted Rogero as Troyano’s son." });
  family.link("galaphron", "argalia", "parent", {
    note: "I.XXVII–XXIX identifies Angelica’s brother. XXIII.XV and XLV.LXV identify the original bearer of the lance as Galaphron’s son Argalia." });
  // Kinship edges and unions take notes only. Cite the passage there as
  // well as on the family cards, which have independent numbered sources.
  family.link("galaphron", "angelica", "parent", { note: "VIII.XLIII and XII.XXXV name her father." });
  family.marry("aymon", "beatrice", ["rinaldo", "richardetto", "bradamant"],
    { note: "XXV.XXII–XXIV and XLIV.XXXV–XXXVIII. Richardetto names both siblings. The duke and his wife both oppose their son’s plans for his sister." });
  family.marry("galaciella", "elder", ["rogero", "marphisa"],
    { note: "XXXVI.LIX–LX and LXXII–LXXIII. Atlantes identifies both parents. Rogero tells of their marriage." });
  family.marry("medoro", "angelica", [],
    { note: "XIX.XXXIII–XXXIV. The couple marry under their hosts’ roof." });
  family.marry("bradamant", "rogero", [],
    { note: "III.XXIV and XLI.LXIII–LXIV foretell a son. XLVI.LXIV, LXXIII and CI. Aymon accepts Rogero. Charles prepares the wedding and sits between the couple." });
  const { nodes, unions, edges, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));

  // Put the two courts beside Agolant’s generation. The lower band
  // distinguishes the projected child from a much later pair of brothers.
  const portrait = (id, x, y, name, epithet, house, locator, note) =>
    nodes.push({ id, at: [x, y], name, epithet, ...(house && { house }), w: y === 167 ? 139 : 148, h: 63, size: 17, ...cite(locator, note) });
  portrait("charles", 119, 167, "Charles", "Orlando’s uncle", null, "I.VIII–IX · VIII.LXXXIV–LXXXVII",
    "He means to settle the rivals’ dispute by rewarding service in battle. When Orlando steals away at night he has to face the loss of his nephew’s service.");
  portrait("orlando", 311, 167, "Orlando", "Rinaldo’s cousin", null, "I.VIII · XXIII.CIV, CXIX–CXX",
    "He contests Angelica with another member of his own family. Even her writing can be made to fit his hopes until the shepherd brings out the jewel.");
  portrait("astolpho", 500, 167, "Astolpho", "The English duke", "england", "VI.XXXII–XXXIII · XXIII.XII–XVI · XXXII.XLVIII",
    "The myrtle gives Rogero three clues to its identity. Astolpho is a peer of France, a cousin of Orlando and Rinaldo and heir to England. Another cousin, Bradamant, receives his horse and the golden lance when he takes to the air.");
  portrait("otho", 690, 167, "Otho", "King of England", "england", "VI.XXXIII · VIII.XXVII–XXVIII",
    "Astolpho names Otho as his father when he explains his right to the crown. While Otho endures the siege alongside Charles in Paris, the Prince of Wales receives Rinaldo and helps him muster troops in Britain.");
  portrait("constantine", 866, 167, "Constantine", "Greek emperor", "greek", "XLIV.XII–XIII, LIII",
    "The emperor sends to ask for Bradamant on behalf of his son. Aymon expects Rinaldo to welcome so great an alliance.");
  portrait("leo", 1046, 167, "Leo", "Heir to the empire", "greek", "XLIV.XII · XLV.LXIX, LXXXII · XLVI.LXI–LXIV",
    "He wants to marry a woman he knows only by reputation. His father’s proposed match survives the trial by combat until Leo himself tells the court who fought.");
  portrait("agolant", 1240, 167, "Agolant", "Galaciella’s father", "africa", "XXXVI.LXXII–LXXVII",
    "Rogero tells how Agolant’s warrior daughter abandoned her father’s side to marry his enemy. LXXII names Agramant among those on the expedition. For the two sons in LXXIV the tree follows Marphisa’s account of Almontes and Troyane in LXXVI–LXXVII.");
  edges.push(
    { from: "charles", to: "orlando", kind: "kin", note: "VIII.LXXXVII. Charles learns his nephew has deserted the camp." },
    { from: "otho", to: "astolpho", kind: "parent", note: "VI.XXXIII. The voice from the myrtle claims the English crown by descent from Otho." },
    { from: "orlando", to: "astolpho", kind: "kin", note: "VI.XXXIII. Astolpho names both Orlando and Rinaldo as his cousins." },
    { from: "constantine", to: "leo", kind: "parent", note: "XLIV.XII and LIII. The imperial heir is Constantine’s son." },
    ...["galaciella", "almontes", "troyano"].map(to => ({ from: "agolant", to, kind: "parent",
      note: "XXXVI.LXXII–LXXVII. Rogero tells of the daughter and her two brothers. Marphisa calls the brothers Almontes and Troyane." })));
  const marriage = unions.find(u => u.partners.includes("bradamant"));
  marriage.children = ["son"];
  const birth = marriage.at[0];
  portrait("son", birth, 572, "Young Rogero", "Born near Ateste", "este", "III.XXIV–XXV · XLI.LXIII–LXVI",
    "Melissa shows Bradamant a firstborn who will avenge his father. The hermit’s vision supplies the son’s name, his election and the title that Charles will grant him.");
  portrait("hubert", birth, 683, "Hubert", "The grandson", "este", "III.XXIV–XXV",
    "The next figure in the pageant will defend the Church. Melissa explicitly calls him Bradamant’s grandson without naming his father.");
  portrait("hercules", 343, 572, "Hercules", "At Budrio", "este", "III.XLVI–L",
    "Wounded in the foot, he saves his troops. Melissa says the brothers he fathers will win him more love from his subjects than his own defence of the state.");
  portrait("alphonso", 229, 683, "Alphonso", "Justice and rule", "este", "III.L–LI, LVIII",
    "Melissa compares the devotion of Hercules’ sons to that of Leda’s children. She turns from Alphonso’s rule to his five sons later in the procession.");
  portrait("hippolitus", 457, 683, "Hippolitus", "The cardinal", "este", "I.III–IV · III.L, LVI–LVIII",
    "In the dedication he hears the story of his own ancestor Rogero. In Bradamant’s vision he wears the cardinal’s hat. A younger namesake will follow his uncle’s example.");
  edges.push(
    { from: "son", to: "hubert", kind: "kin", note: "III.XXIV–XXV. Firstborn and grandson follow one another in the vision. Their exact tie is left open." },
    { from: "son", to: "hercules", kind: "ancestor", note: "III.XXIV–XXV, XLVI–L and XLI.LXIII–LXVII. The founder at Este and a later descendant, with many generations omitted." },
    ...["alphonso", "hippolitus"].map(to => ({ from: "hercules", to, kind: "parent",
      note: "III.XLIX–L. Melissa names both brothers together as sons of Hercules." })));
  // Three emblems recall the evidence that displaces a cherished belief.
  const word = (x, y, text, size, italic = false) => ({ text, at: [x, y], size, italic });
  const stroke = (points, fill, weight = 2) => ({ points, stroke: "pen", weight, fill });
  const paint = part => part.structures.map(s => stroke([...s.points, s.points[0]], s.tint, 1.5));
  const token = (x, name, where, note, label, line1, line2, drawing) => ({
    name, ...cite(where, note), marks: [...drawing.map(({ points, ...ink }) => ({
      ...ink, path: "M" + points.map(([a, b]) =>
        K.round(x - 144 + (a - x) * .74) + " " + K.round(830 + (b - 649) * .74)).join(" L"),
    })),
      word(x + 43, 786, label, 24), word(x + 43, 818, line1, 19, true),
      word(x + 43, 844, line2, 19, true), word(x + 43, 882, where, 15)],
  });
  const bracelet = K.group(
    [62, 46].map((r, i) => K.shape(K.ring(249, 649, r, r * .68, 32), "metal", i ? "paper" : gold)),
    K.times(8, i => {
      const a = i * Math.PI / 4;
      return K.shape(K.ring(249 + 54 * Math.cos(a), 649 + 37 * Math.sin(a), 6, 6, 8), "roof", i % 2 ? teal : red);
    }));
  const helmet = K.place(K.group(F.HATS.helmet(0, 0, "#9faaa9")), 700, 667, { scale: 5.25 });
  const tomb = K.group(K.arch(1107, 606, 86, 85, { tint: "#d7c7b2" }),
    K.shape(K.box(1096, 684, 108, 11), "masonry", cream));
  const vignettes = [
    { name: "One apparition in XII", ...cite("XII.XX", "Each man takes the phantom to be his own beloved. Find the two women on the dark cards below."),
      marks: [word(286, 65, "Orlando thinks he sees Angelica.", 26, true),
        word(1114, 65, "Rogero thinks he sees Bradamant.", 26, true),
        word(700, 98, "XII.XX  ·  One apparition", 18)] },
    { name: "Two prophecies", ...cite("III.XXIII–XXV · XLI.LXIII–LXVII",
      "Melissa shows Bradamant her son and grandson as figures in a procession. The hermit also knows their future, but the poet cautions that he tells Rogero only part of the story."),
      marks: [word(1178, 577, "Who knows the future?", 21),
        word(1178, 611, "Melissa shows the heirs.", 18, true), word(1178, 638, "The hermit keeps some", 18, true),
        word(1178, 660, "of his vision to himself.", 18, true), word(1178, 697, "III.XXIII  ·  XLI.LXVII", 15)] },
    token(249, "A gift returned to view", "XIX.XXXVII–XL · XXIII.CIV, CXIX–CXX",
      "Orlando would read Medoro as a name for himself. The bracelet confirms the host’s story.",
      "The bracelet", "Orlando’s gift helps prove", "that she married another.", paint(bracelet)),
    token(700, "Leo lifts the helmet", "XLV.LXIX, LXXXII · XLVI.LVII–LXIV",
      "Rogero fights in Leo’s place. Charles awards the bride to Leo before the substitution comes to light.",
      "The helmet", "Charles names Leo.", "Leo uncovers Rogero.", paint(helmet)),
    token(1150, "The voice from the tomb", "XXXVI.LVIII–LX, LXVI–LXVIII",
      "The wizard’s voice from the monument tells Bradamant why she has nothing to fear from Marphisa.",
      "The tomb", "The woman Bradamant feared", "is Rogero’s sister.", [
        ...paint(tomb), ...[-1, 1].flatMap(s => [61, 73, 85].map(r =>
          stroke(K.arc(1150, 651, r, r, s > 0 ? -23 : 157, s > 0 ? 23 : 203)))),
      ]),
  ];
  const routes = [
    reading(nodes, "choice", "The bride Charles could not award", "The emperor’s attempt to turn desire into military service breaks down with the rout. The surviving token of Orlando’s courtship proves another man’s marriage.", [
      ["orlando", "Rivals within the family", "I.V–VIII", "Orlando brings Angelica west. When he reaches the camp he finds his claim contested by a kinsman."],
      ["rinaldo", "A second claimant", "I.VIII", "The rival in the dispute is Orlando’s cousin. Charles fears that he will lose the help of both men."],
      ["charles", "A prize for service", "I.VIII–X", "Namus is to guard the woman until the battle shows who has served best. His own capture puts an end to that scheme."],
      ["galaphron", "A distant court", "XII.XXXV", "The king’s daughter considers taking one of her admirers to escort her to her father’s country. She decides to travel alone."],
      ["angelica", "She gives the bracelet away", "XIX.XXXIII–XL", "She marries in the shepherds’ house. She can pay for its hospitality with the bracelet Orlando once gave her."],
      ["medoro", "The bridegroom named", "XXIII.CIV, CXIX–CXX", "The shepherd’s account of the wounded youth and the gift he produces leave no room for Orlando’s reading of Medoro as a pet name for himself."],
    ]),
    reading(nodes, "lance", "The king’s gift and the hidden champion", "A father knows why his son’s lance never fails. Its later owners think the victories their own. At Bradamant’s marriage trial the narrator explains why her opponent avoids a joust.", [
      ["galaphron", "A father’s secret", "XLV.LXV", "The king alone knows the magic of the spear he ordered and gave his son. The revelation interrupts the preparations for Bradamant’s trial by combat."],
      ["argalia", "The first bearer", "VIII.XVII · XXIII.XV", "Argalia’s lance passed to Astolpho. The poem confirms the first bearer’s parentage as the second prepares to leave it behind."],
      ["astolpho", "A gift between cousins", "XXIII.XII–XVIII", "To lighten his load for the flight Astolpho keeps his sword and horn and gives up the lance. His cousin Bradamant has to find a way to send his armour and horse to Mount Alban."],
      ["bradamant", "Three kings unhorsed", "XXXII.XLVIII, LXXV–LXXVI", "Bradamant takes her cousin’s horse and lance without knowing the weapon’s power. At the drawbridge she unseats three kings in succession."],
      ["richardetto", "Which twin?", "XXXVI.XIII", "The challenger’s face suggests Richardetto. Ferrau infers from the force of the attack that he has met the stronger twin, Bradamant."],
      ["marphisa", "The limit of strength", "XXXVI.XXIII, XLVI–XLVII", "The poet credits the lance for Marphisa’s repeated falls. When Bradamant means to kill the woman she takes for a rival, she throws it aside and draws her sword."],
      ["rogero", "Why refuse the lance?", "XLV.LXIII–LXVIII", "Rogero has no fear of the weapon’s secret power. He chooses to fight on foot because Bradamant would recognize his horse Frontino, which she herself rode at Montalban."],
      ["leo", "The prince gets the credit", "XLV.LXIX, LXXXI–LXXXII", "The shield and surcoat identify the defender as Leo to Charles and his court. The man who did the fighting withdraws still wearing his helmet."],
    ]),
    reading(nodes, "feud", "Which father should they avenge?", "A war fought for Troyano looks different from the twins’ side of the family. Recognition at the tomb turns a private quarrel into a dispute about allegiance.", [
      ["agolant", "A family at war", "XXXVI.LXXII–LXXIV", "Agolant brings a formidable daughter to war. Her change of sides costs her the protection of her brothers."],
      ["galaciella", "A marriage across the lines", "XXXVI.LX, LXXIII–LXXIV", "She accepts baptism to wed Rogero. Her husband’s brother betrays Risa in the hope of winning her himself."],
      ["elder", "The murdered father", "XXXVI.LIX–LXII", "The widow is sent to sea carrying his children. Atlantes finds them on a desert strand and buries their mother."],
      ["troyano", "The rival debt", "I.I · XXXVI.LXXVI–LXXVII", "For Agramant this death demands a campaign against Charles. For Marphisa the dead Troyano belongs among the men who wronged her family."],
      ["agramant", "The next generation", "XXXVI.LXXVII–LXXX", "Agramant outlives his father. His knighting of Rogero has bound one of the injured children to his service."],
      ["marphisa", "A vow of vengeance", "XXXVI.LXXVII–LXXVIII", "She would hold the children answerable now that the fathers are dead. She vows to take her own father’s faith."],
      ["rogero", "A knight’s objection", "XXXVI.LXXX–LXXXIII", "Killing the man who belted him a knight would make him a traitor. He returns to his lord while awaiting a chance to change sides."],
    ]),
    reading(nodes, "pledge", "Two pledges and one champion", "The alliance that most impresses the parents depends on the man they dismiss as penniless.", [
      ["rinaldo", "At the hermitage", "XLIV.X–XI", "Persuaded by the hermit’s prediction of descendants, the brother agrees to the match. Orlando and Olivier approve."],
      ["constantine", "A rival embassy", "XLIV.XII–XIII", "In the brother’s absence a Greek proposal has put the emperor’s heir in contention."],
      ["aymon", "A father counts estates", "XLIV.XXXV–XXXVI", "Rinaldo has already given his word. The duke complains that Rogero can offer his daughter no kingdom or property."],
      ["beatrice", "An empress in prospect", "XLIV.XXXVII–XXXVIII", "The mother tries persuasion on her daughter after scolding her son. The imperial title seems worth undoing the pledge."],
      ["bradamant", "The combat", "XLV.LXIX–LXXXII", "Her contest seems to have settled the question in favour of Leo. The victor returns to the prince’s tent still wearing his helmet."],
      ["leo", "The successful rival speaks", "XLVI.LVIII–LXIV", "Leo unmasks his champion and describes the debt behind the substitution. He wins the duke over to the match he once opposed."],
      ["rogero", "At Charles’s table", "XLVI.LXIV, CI", "The man refused for his poverty sits as bridegroom beside Charles. The ceremony leaves one more challenger to face."],
    ]),
    reading(nodes, "este", "From the tomb to the dedication", "Read the family forward through two prophecies and back to the patron addressed in the opening lines. The poem selects descendants and skips generations.", [
      ["bradamant", "Merlin’s instruction", "III.XVI–XX", "The voice tells her that a line of rulers depends on her persevering in her pursuit of Rogero. Melissa makes the unborn figures visible."],
      ["rogero", "The hermit’s knowledge", "XLI.LIV, LX–LXVII", "After the shipwreck, a second seer knows both the knight’s early death and the future of his family. He withholds part of what he knows."],
      ["son", "The name of Este", "XLI.LXIII–LXV", "The son will help Charles against the Lombards. The poet derives the name Este from a Latin command spoken when Charles gives him dominion."],
      ["hubert", "The defender", "III.XXV", "Melissa singles out the grandson for his future service to the Church. The account soon accelerates through a succession of captains."],
      ["hercules", "Many generations later", "III.XLVI–L", "His record at Budrio opens the portrait. It closes with the gift of two unusually loyal brothers to his people."],
      ["alphonso", "Mutual protection", "III.L–LI", "The brothers’ attachment is worth more to the town than a double wall. Alphonso receives particular praise for justice."],
      ["hippolitus", "The poem’s listener", "III.LVI · I.III–IV", "The cardinal whom Melissa sees from the past is also the man invited at the outset to hear the deeds of his ancestor."],
    ]),
  ];
  return indexPassages({
    ...common, id: companion + "-kin", name: "Whom they marry",
    note: "Find the women the knights think they see in the palace on the two dark cards. Read the court proposals and the feud through their families. The lowest band shows the future as the poem imagines it. The dotted kin tie to Hubert leaves his father unnamed. The broken line to Hercules spans generations.",
    geography: { chart: "genealogy", cartouche: [700, 56], houses, nodes, unions, edges, vignettes,
      bands: [{ id: "courts", label: "Three courts and the house of Agolant", top: 110, bottom: 213, left: 35, right: 1365 },
        { id: "parents", label: "Parents", top: 235, bottom: 338, left: 35, right: 1365 },
        { id: "matches", label: "Kin", top: 363, bottom: 466, left: 35, right: 1365 },
        { id: "future", label: "Este in prophecy  ·  III and XLI", top: 510, bottom: 732, left: 35, right: 1365 }],
    },
    books: book("Selected kin and marriages in Rose. Leo’s award in XLV gives him no marriage line. The kinship routes follow claims, including failed ones. Este descent follows Ariosto’s prophecies. The three emblems are imagined.", routes),
  }, [
    ["I", "I.I–X, XXV–XXX. The dedication, Charles’s promise and Argalia’s ghost."],
    ["VI VIII", "VI.XXXII–XXXIII and VIII.XVII–XVIII, XXVII–XXVIII, XLIII, LXXXIV–LXXXVII. The English heir, the golden lance, Angelica’s lament and Charles’s absent nephew."],
    ["III", "III.XVI–XXV, XLVI–LVIII. Merlin’s charge and Melissa’s procession of heirs."],
    ["XII", "XII.XX, XXXI–XXXV. The shared image, the oath over the helmet and the decision against an escort."],
    ["XIX XXIII XXX", "XIX.XXXIII–XL, XXIII.XII–XVIII, CIV, CXIX–CXX and XXX.XVI. The marriage, Astolpho’s parting gifts, the bracelet and projected crown."],
    ["XXV XXXII XXXVI", "XXV.XXII–XXIV, XXXII.XLVIII, LXXV–LXXVI and XXXVI.XIII, XXIII–XXV, XLVI–XLVII, LVIII–LXXXIII. The lance, two sets of twins and the feud over Risa."],
    ["XLI", "XLI.LIV, LX–LXVII. The hermit foresees a namesake and the naming of Este."],
    ["XLIV", "XLIV.X–XIII, XXXV–XXXVIII, LIII. Rinaldo’s pledge and Constantine’s embassy."],
    ["XLV XLVI", "XLV.LXIII–LXXXII and XLVI.LVII–LXXIII, CI. Trial by combat, disclosure and feast."],
  ]);
}

for (const compose of [land, timeline, kin, ring]) output(compose());
