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
    K.shape(K.arrow([[1030, 885], [268, 885]], { tail: 3, neck: 4, head: 21, length: 31 }), "roof", red));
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
  return {
    ...common, id: companion, name: "The chase turns", anchors,
    note: "Read across the meadow, then back along the path below. The empty diamond at the window stands for the voice that each knight knows. The ring in the gateway marks Angelica’s unseen entrance. Below, the same ring follows three riders. Canto XII gives the marble palace, its golden gate, the surrounding meadow and the single path. The building, colours, bends, rider order and distances are imagined. Left and right follow the telling and give no compass bearings.",
    geography: { chart: "land", climate: "none", cartouche: [700, 63], compass: [1301, 102] },
    scene: landscape, land: { coast: [] }, passages,
    places: {
      settlements: Object.fromEntries(stops.map((s, i) => [s, { at: points[i], major: true, kind: "illustrated",
        offset: [0, [82, 38, 87, 58, 34, 63][i]] }])),
      titles: {
        "A voice at the window": [278, 104, 0, 25, "plain"],
        "It sounds like Angelica": [278, 149, 0, 22, "warning"],
        "A ring in her mouth": [1050, 104, 0, 25, "plain"],
        "She slips in unseen": [1050, 149, 0, 22, "warning"],
        "The knights ride on": [552, 651, 0, 27, "plain"],
        "Angelica follows": [942, 651, 0, 27, "warning"],
        "XII · XXXVII": [654, 917, 0, 19, "plain"],
      },
    },
    books: book("The three routes follow Canto XII. The knights’ paths converge at the palace. Nothing in their first sightings puts Angelica or Bradamant there.", [orlando, rogero, angelica]),
  };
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

  text(888, 84, "Who sees Angelica?", 53);
  text(888, 127, "A phantom first. A woman later.", 28, "caption");
  rule([[453, 166], [1353, 166]]);
  const y = 316;
  for (const [x, dir, id, name, face, tint, sight] of [
    [156, 1, "orlando", "Orlando", "Angelica", "red", "He thinks he recognizes the woman whose cry brought him back from the meadow."],
    [1244, -1, "rogero", "Rogero", "Bradamant", "teal", "To Rogero the pleading figure seems to be the lady of Dordogne, Bradamant."],
  ]) {
    add({ mark: "shape", path: "M-99 0 Q0 -107 99 0 Q0 107 -99 0 Z", at: [x, y],
      id, name: name + "’s sight", tint, fill: "paper", weight: 3, ...scene("XX", sight) });
    oval(x + dir * 25, y, 40, tint, tint, 2);
    add({ mark: "dot", r: 22, at: [x + dir * 25, y], tint });
    oval(x + dir * 34, y - 10, 6, "ink", "paper", 1);
    text(x, 420, name, 38, "title", tint);
    const word = x + dir * 269;
    text(word, 281, "He sees", 25, "caption");
    link(id, "lure", name + " sees " + face, "XX", sight,
      { tint, label: face, size: 39, weight: 3, line: "dashed" });
  }
  const diamond = (w, h) => [[700 - w, y], [700, y - h], [700 + w, y], [700, y + h], [700 - w, y]];
  add({ mark: "shape", points: diamond(148, 126), id: "lure", name: "The shared apparition", fill: "gold",
    tint: "gold", weight: 4, ...scene("XX", "One form. One voice. Each man encounters it separately and gives it the name he longs to hear. Neither sighting places the woman in the palace.") });
  add({ mark: "shape", points: diamond(131, 110), fill: "paper", tint: "gold", weight: 1.5 });
  text(700, 275, "XX", 20, "heading");
  text(700, 320, "One lure", 39);
  text(700, 356, "Atlantes", 22, "caption");
  rule([[47, 467], [1353, 467]]);
  card("turn", 220, 517, 345, "XXIII  ·  Angelica", 35, "XXIII",
    "The narrator takes up her story again with the ring and her plans for a guide. The palace entrance comes three stanzas later.");
  text(865, 528, "The poet returns to her. She has yet to enter.", 34, "caption");
  rule([[47, 568], [1353, 568]]);

  // An empty centre marks the hidden arrival. The stone is a
  // visual key shared with the map, not a claim about the ring's design.
  const cy = 740, left = 217, middle = 689;
  oval(left, cy, 103, "gold", "gold", 3, { id: "hidden", name: "A hidden arrival",
    ...scene("XXVI", "Angelica is inside, hidden even from Atlantes. She watches Orlando and Sacripant looking for her as the wizard fools them with her image.") });
  oval(left, cy, 87, "gold", "paper", 2);
  add({ mark: "shape", points: [[left, 607], [left + 34, 637], [left, 663], [left - 34, 637], [left, 607]],
    tint: "red", fill: "red", weight: 3 });
  text(left, 716, "XXVI", 19, "heading");
  text(left, 761, "Unseen", 37);
  text(left, 899, "In her mouth", 31, "caption");
  card("show", middle, cy, 262, "Angelica", 49, "XXVIII",
    "She takes the ring out of her mouth to show herself to the man she has chosen as a guide. The gesture reaches three men.", { shape: "round", tint: "red", weight: 4 });
  text(middle, 664, "XXVIII", 21, "heading");
  text(middle, 828, "She shows her face.", 28, "caption");
  link("hidden", "show", "She removes the ring", "XXVI–XXVIII",
    "She hesitates between Orlando and Sacripant. She settles on Sacripant because she expects to be able to send him away.",
    { tint: "gold", label: "Ring out", weight: 4, size: 27 });
  for (const [id, name, h, note] of [
    ["sacripant", "Sacripant", 640, "He alone is meant to see her. She has chosen him for an escort."],
    ["ferrau", "Ferrau", 740, "Ferrau comes upon her just as she reveals herself to Sacripant."],
    ["roland", "Orlando", 840, "Orlando now sees the woman he sought. The apparition spoke to him long before her entrance."],
  ]) {
    const intended = id === "sacripant", tint = intended ? "teal" : "red";
    card(id, 1210, h, 258, name, 34, "XXVIII", note, { tint, shape: "round", weight: intended ? 4 : 1.8 });
    link("show", id, intended ? "Her choice" : name + " sees her", "XXVIII", note,
      { tint, weight: intended ? 5 : 2, label: intended ? "Her choice" : "Also sees", size: 21 });
  }
  text(838, 912, "XXIX  ·  On her finger the ring defeats the spell.", 24, "caption");
  return {
    ...common, id: companion + "-ring", name: "The borrowed face",
    note: "Follow the two glances inwards. In XX the knights see the same shape separately and call it by different names. In XXVI Angelica watches Orlando and Sacripant. In XXVIII follow the lines outwards. Only the heavy line goes to the man she meant to reach. The gem and hollow diamond are emblems.",
    geography: { chart: "diagram", archetype: "board", cartouche: [235, 109], subtitle: "Canto XII · The palace", spec },
    books: book("The stanzas measure changes in what each person knows. The order of the three names in XXVIII gives no separate times for the three sightings."),
  };
}

// One horizontal step per selected heading, including just one for XII.XX.
// Stanza order survives cuts. Calendar time across strands is unknowable.
function timeline() {
  const tracks = [
    ["voice", "The narrator", "#70517a"], ["angelica", "Angelica", "#9a3b37"],
    ["orlando", "Orlando", "#24605c"], ["rogero", "Rogero", "#325787"], ["astolpho", "Astolpho", "#8f5d19"],
  ].map(([id, label, tint]) => ({ id, label, tint, kind: "thread" }));
  const events = [], eras = [], ticks = [], segments = [];
  let t = 0;
  function passage(id, label, dates, lines) {
    const t0 = t;
    let last;
    for (const [locator, track, id2, name, note, kind = "milestone"] of lines) {
      if (locator !== last) t++;
      last = locator;
      events.push({ id: id2, name, t, date: locator, track, kind, segment: id, era: id, major: true,
        books: [title], ...cite(locator, note) });
    }
    const t1 = ++t;
    eras.push({ id, label, t0, t1, segment: id, kind: "era" });
    segments.push({ id, t0, t1, weight: t1 - t0, mode: "linear", breakAfter: id !== "helm" });
    ticks.push({ segment: id, t: (t0 + t1) / 2, label: dates, major: true });
  }
  passage("ring", "The ring", "I–X", [
    ["I.XXXII", "voice", "flight", "Follow her", "Rinaldo runs after his horse. The narrator leaves him there and follows Angelica."],
    ["IV.L", "voice", "aloft", "In midair", "Rogero is still in flight on the hippogryph when the narrator turns to Rinaldo."],
    ["VI.XXXII–XXXIII", "astolpho", "myrtle", "A myrtle speaks", "Rogero hears a tree identify itself as Astolpho. The knight says magic changed him into a myrtle.", "revelation"],
    ["VII.XLVIII–XLIX", "rogero", "gift", "For his sake", "Bradamant slips off the ring and gives it to Melissa to help Rogero."],
    ["VII.LXV", "rogero", "finger", "A finger", "Melissa puts the ring on Rogero’s little finger. His senses return."],
    ["VII.LXXII–LXXIV", "rogero", "alcina", "Alcina", "Through the spell of beauty he can see how old Alcina really is.", "discovery"],
    ["VIII.XXIX", "voice", "strings", "A new chord", "The narrator compares his turn from Rinaldo to Angelica to changing strings on a viol."],
    ["VIII.LXXXII", "orlando", "dream", "A dream", "Even in a dream he loses Angelica and hears her crying for help."],
    ["X.CIX", "angelica", "returns", "The ring returns", "Rogero gives her the ring to guard her eyes from the glare of his shield."],
  ]);
  passage("hall", "One apparition", "XII", [
    ["XII.VI", "orlando", "seems", "A likeness", "The narrator checks himself. It only seems to Orlando that the captive is Angelica."],
    ["XII.XIV–XVI", "orlando", "window", "A cry", "He searches outside for tracks until the voice at a window draws him back in."],
    ["XII.XVII", "voice", "resume", "To Rogero", "The narrator resumes Rogero’s pursuit where the wood opens on the meadow."],
    ["XII.XX", "orlando", "image", "Angelica?", "Orlando takes the apparition for Angelica. Every knight recognizes the one he longs for."],
    ["XII.XX", "rogero", "other", "Bradamant?", "Rogero takes the same vision for Bradamant. The comparison belongs to one stanza. The knights see it separately."],
    ["XII.XXI–XXII", "voice", "design", "The spell", "Atlantes hopes to detain Rogero until the danger foretold for him has passed."],
    ["XII.XXIII", "voice", "turn", "Back to her", "The narrator picks up Angelica’s story with the ring and her intended journey. He has yet to bring her into the palace."],
    ["XII.XXVI", "angelica", "hidden", "Inside unseen", "With the ring in her mouth she can watch the searchers looking for her."],
    ["XII.XXVIII", "angelica", "visible", "Three see her", "Sacripant is her choice. Ferrau and Orlando also see her when she takes out the ring.", "revelation"],
  ]);
  passage("bracelet", "The bracelet", "XIX–XXIII", [
    ["XIX.XVII", "voice", "retrieve", "After a silence", "Angelica has been out of the song so long that the narrator doubts we know her in these clothes."],
    ["XIX.XXXIII–XXXIV", "angelica", "wedding", "Medoro", "She marries Medoro in the shepherds’ dwelling. The reader knows the bridegroom before Orlando sees the names."],
    ["XIX.XXXVI", "angelica", "names", "Their names", "They cut their names into bark and stone."],
    ["XIX.XXXVII–XL", "angelica", "leave", "A gift", "She leaves Orlando’s jewelled bracelet with the couple who sheltered them."],
    ["XIX.XLII", "voice", "cut", "To Marphisa", "A madman confronts the lovers. The song turns to Marphisa before the arrival in Catay promised in the Argument."],
    ["XXII.XVII", "astolpho", "book", "The threshold", "Astolpho reads about the spirit under the stone of the enchanted palace.", "discovery"],
    ["XXII.XX–XXII", "astolpho", "horn", "The horn", "The blast scatters the captives. Bradamant appears in this company much later than Rogero’s illusion in XII."],
    ["XXIII.CIV", "orlando", "guess", "My name?", "He hopes that Medoro is Angelica’s private name for him. The hope is his alone."],
    ["XXIII.CXIX–CXX", "orlando", "proof", "The jewel", "The host tells of the marriage. The bracelet given for lodging comes out as proof.", "revelation"],
    ["XXIII.CXXXIV", "orlando", "pine", "A pine", "In his fury he tears up a pine without the help of a blade."],
  ]);
  passage("flasks", "Two flasks", "XXXIV–XXXIX", [
    ["XXXIV.LXVII–LXX", "astolpho", "moon", "John’s plan", "John tells him the remedy is on the moon. They set out in Elijah’s chariot."],
    ["XXXIV.LXXXIII", "astolpho", "flask", "The label", "On the moon, the largest flask bears Orlando’s name and holds his reason.", "discovery"],
    ["XXXIV.LXXXVI", "astolpho", "own", "His own", "With John’s consent Astolpho inhales his own wit. The narrator hints at a later loss without dating it."],
    ["XXXIV.LXXXVII", "astolpho", "carry", "He carries it", "He takes up Orlando’s much heavier flask for later use. John still has more to show him."],
    ["XXXV.XXX", "voice", "leap", "Down to earth", "The narrator leaps down to jealous Bradamant. Astolpho stays with John."],
    ["XXXVI.LIX–LXVII", "rogero", "twins", "His sister", "Atlantes names the twins. The sight of Rogero embracing Marphisa no longer arouses Bradamant’s jealousy.", "revelation"],
    ["XXXIX.LVII", "orlando", "cure", "Reason returns", "At last Orlando breathes in his own reason from the vessel Astolpho holds to his nose."],
    ["XXXIX.LXV", "voice", "france", "To France", "The narrator postpones the assault on Biserta to take up events in France."],
  ]);
  passage("helm", "Leo’s arms", "XLV–XLVI", [
    ["XLV.XLIX", "rogero", "debt", "Freed", "Leo rescues Rogero and takes him home in secret."],
    ["XLV.LXIX", "rogero", "proxy", "Disguised", "Wearing Leo’s surcoat, Rogero bears the prince’s eagle on his shield. Leo stays out of sight."],
    ["XLV.LXXXII", "rogero", "award", "Leo named", "Charles awards Bradamant to Leo. The knight who fought her returns to Leo’s tent with his helmet still on."],
    ["XLVI.LVIII–LXII", "rogero", "unmask", "Rogero", "Leo removes the helmet before the court. Marphisa recognizes her brother.", "revelation"],
    ["XLVI.CI", "rogero", "feast", "The feast", "The married pair sit on either side of Charles when an armed horseman approaches."],
    ["XLVI.CXL", "voice", "end", "Acheron", "Rogero kills Rodomont. The closing lines follow the defeated man’s spirit."],
  ]);
  const links = [
    ["image", "other", "One apparition", "The shared heading compares the two perceptions without dating either one."],
    ["leave", "proof", "Her bracelet", "The gift left with the hosts confirms the story Orlando resists."],
    ["carry", "cure", "Orlando’s flask", "The vessel the duke carries in XXXIV gives Orlando back his reason in XXXIX.", -110],
  ].map(([from, to, label, note, curve]) => ({ from, to, label, curve, kind: "convergence", books: [title],
    ...cite([...new Set([from, to].map(id => events.find(e => e.id === id).locator))].join(" · "), note) }));
  const chronology = {
    basis: "Follow selected stanzas of Rose’s verse. In XII.XX one heading holds both views of the apparition. The turn in XXIII comes before Angelica’s concealed arrival in XXVI.",
    uncertainty: "Spacing counts selected passages only. Two glances can share a stanza even when the knights look separately. The Arguments can run ahead of the verse, as Catay does in XIX.",
    travel: "The leap from heaven to earth in XXXV.XXX belongs to the narrator. Astolpho stays with John. Follow the flask to Orlando in XXXIX.LVII.",
    refs: [0],
  };
  return {
    ...common, id: companion + "-timeline", name: "Changing strings",
    note: "The narrator likens his art to playing a viol in VIII.XXIX. Read down from his changes of subject to see who moves and who stays. A bracelet and a flask each wait several cantos to do their work.",
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [700, 40], calendar: "Selected stanzas in reading order",
      chronology, tracks, eras, axis: { ticks }, scale: { unit: "passage", xLeft: 151, xRight: 1364, breakGap: 14, segments },
      events, links, annotations: [
        { at: [417, 818], width: 215, title: "One voice, two names", text: "In XII.XX the two knights answer the same cry separately. In XXVI Angelica watches Orlando and Sacripant search." },
        { at: [962, 353], width: 195, title: "Who came down?", text: "Follow the change of subject in XXXV.XXX. The narrator turns to Bradamant on earth. Astolpho is still with John." },
      ],
    },
    books: book("The intervals follow the telling. No duration or common calendar can be read from them.", [{
      name: "The changing song", stops: events.map(e => e.name), refs: [0],
      note: "From Angelica’s flight in I.XXXII to Rodomont’s death in XLVI.CXL, the narrator keeps leaving one story to pick up another.",
    }]),
  };
}

function kin() {
  const houses = [
    { id: "catay", name: "Galaphron", color: red },
    { id: "aymon", name: "Aymon", color: "#365b87" },
    { id: "twins", name: "Galaciella", color: teal },
  ];
  const family = tree({ rows: [237, 494], left: 62, right: 1338, gap: 73, couple: 46 });
  const card = (id, row, name, epithet, house, locator, note, major = false) =>
    family.person(id, row, name, epithet, { w: 159, h: 76, size: 18, ...(house && { house }),
      ...cite(locator, note), ...(major && { solid: true, major }) });
  card("galaphron", 0, "Galaphron", "King of Catay", "catay", "VIII.XLIII · XII.XXXV",
    "Angelica names her father in her lament. He rules in the east, where she plans to go.");
  card("aymon", 0, "Aymon", "Duke", "aymon", "XLIV.XI–XIII, XXXV–XXXVI",
    "He wants his daughter to marry Leo. Rinaldo has already promised her to Rogero.");
  card("beatrice", 0, "Beatrice", "The duke’s wife", "aymon", "XLIV.XXXVII–XXXVIII",
    "She reproaches her son and urges her daughter to refuse Rogero.");
  card("galaciella", 0, "Galaciella", "Mother of twins", "twins", "XXXVI.LX–LXII, LXXIII",
    "The mother Atlantes names died after giving birth. The wizard says he buried her and saved the babies.");
  card("elder", 0, "Rogero II", "The twins’ father", "twins", "XXXVI.LX, LXXII–LXXIII",
    "Atlantes and the younger Rogero both call the father the second of his name here.");
  card("medoro", 1, "Medoro", "The wounded youth", null, "XIX.XXXIII–XXXVI · XXIII.CXIX–CXX",
    "The man she nursed is the man she married. Their names appear together on trees and rocks.");
  card("angelica", 1, "Angelica", "The king’s daughter", "catay", "XII.XX, XXVI · XIX.XXXIII–XXXIV",
    "The apparition takes her name in Orlando’s eyes. Her own choice of husband falls on Medoro.", true);
  card("rinaldo", 1, "Rinaldo", "A brother’s pledge", "aymon", "XLIV.XI–XIII, XXXV–XXXVII",
    "He defends his promise of Bradamant to Rogero against both parents.");
  card("bradamant", 1, "Bradamant", "A disputed match", "aymon", "XII.XX · XLIV.XXXV–XXXVIII · XLVI.CI",
    "The lady whom Rogero thought he saw in the palace finally sits with him at their wedding feast.", true);
  card("rogero", 1, "Rogero", "The disguised knight", "twins", "XXXVI.LIX–LXVII · XLV.LXIX · XLVI.LVII–LIX",
    "Rogero learns he has a sister. At court Marphisa defends him even as she fails to recognize him under the helmet.");
  card("marphisa", 1, "Marphisa", "His twin", "twins", "XXXVI.LIX–LXVIII · XLVI.LVII–LIX",
    "Atlantes stops the fight by revealing that she and Rogero are twins. Their embrace no longer arouses Bradamant’s jealousy.");
  // Kinship edges and unions take notes only. Cite the passage there as
  // well as on the family cards, which have independent numbered sources.
  family.link("galaphron", "angelica", "parent", { note: "VIII.XLIII and XII.XXXV name her father." });
  family.marry("aymon", "beatrice", ["rinaldo", "bradamant"],
    { note: "XLIV.XXXV–XXXVIII. The duke and his wife both oppose their son’s plans for his sister." });
  family.marry("galaciella", "elder", ["rogero", "marphisa"],
    { note: "XXXVI.LIX–LX and LXXII–LXXIII. Atlantes identifies both parents. Rogero tells of their marriage." });
  family.marry("medoro", "angelica", [],
    { note: "XIX.XXXIII–XXXIV. The couple marry under their hosts’ roof." });
  family.marry("bradamant", "rogero", [],
    { note: "XLVI.LXIV, LXXIII and CI. Aymon accepts Rogero. Charles prepares the wedding and sits between the couple." });
  const { nodes, unions, edges, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));

  // Three emblems recall the evidence that displaces a cherished belief.
  const word = (x, y, text, size, italic = false) => ({ text, at: [x, y], size, italic });
  const stroke = (points, fill, weight = 2) => ({
    path: "M" + points.map(p => p.map(K.round).join(" ")).join(" L"), stroke: "pen", weight, fill,
  });
  const paint = part => part.structures.map(s => stroke([...s.points, s.points[0]], s.tint, 1.5));
  const token = (x, name, where, note, label, line1, line2, drawing) => ({
    name, ...cite(where, note), marks: [...drawing, word(x, 736, label, 26),
      word(x, 777, line1, 21, true), word(x, 806, line2, 21, true), word(x, 859, where, 16)],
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
        word(700, 108, "XII.XX  ·  One apparition", 18)] },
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
  return {
    ...common, id: companion + "-kin", name: "Whom they marry",
    note: "Find the two women the knights imagine in the palace. The marriage beside Angelica overturns Orlando’s hope. The one beside Bradamant survives her jealousy and a public award to another man. Below, the bracelet, helmet and speaking tomb stand for the disclosures that settle the question in each case.",
    geography: { chart: "genealogy", cartouche: [700, 56], houses, nodes, unions, edges, vignettes,
      bands: [{ id: "parents", label: "Parents", top: 127, bottom: 311, left: 35, right: 1365 },
        { id: "matches", label: "Siblings and spouses", top: 386, bottom: 568, left: 35, right: 1365 }],
    },
    books: book("Selected kin and marriages. The phantom’s two names establish no family tie. Leo’s award in XLV is distinct from the wedding in XLVI. The three emblems are imagined."),
  };
}

for (const compose of [land, timeline, kin, ring]) output(compose());
