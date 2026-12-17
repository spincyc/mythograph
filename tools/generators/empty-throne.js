// Rebuild all four views with node tools/generators/empty-throne.js [data directory].
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { writeSheet } = require("../kit/write");
const { scenes, readingIndex } = require("../../research/scenes-v2/empty-throne.json");
const group = "empty-throne";
const [above, below] = readingIndex.map(b => b.title);
const titles = [above, below];
// Verification v7, empty-throne 4. The quoted exchange has a different source
// from the campaign synopsis and no known location within the Roost.
const evidence = { ...scenes, warning: {
  volume: 2, locator: "Those Below · p. 276, quoted in Reactor’s Paradise Regained",
  url: "https://reactormag.com/book-reviews-those-below-by-daniel-polansky/",
} };
// Each leaf below is an indexed passage of the same Hodder e-book as
// the opening in the dossier. Keep the search term in the address so
// the reader can locate the passage even beyond the continuous preview.
function indexed(volume, entries) {
  const { title, preview } = readingIndex[volume - 1];
  for (const [id, pt, term, episode] of entries) {
    evidence[id] = { volume, pt, locator: title + " · PT" + pt + " · " + episode,
      url: preview + pt + "&vq=" + encodeURIComponent(term).replace(/%20/g, "+") };
  }
}
indexed(1, [
  ["earned", 19, "Mykhailo", "Thirty years as Hetman"],
  ["widow", 27, "married", "The house after Phocas"],
  ["breakfast", 28, "Leon", "Aunt and nephew at breakfast"],
  ["keep", 46, "Red Keep", "Ascent from the human kitchens"],
  ["narrow", 47, "First Rung", "Calla’s knowledge of the lower city"],
  ["coop", 52, "mother", "Thistle’s roof and the family flat"],
  ["barrow", 53, "Roost", "Thistle’s neighbourhood"],
  ["brick", 53, "Fifth Rung", "Brick tenement above the docks"],
  ["sisters", 54, "sister", "Thyme, Shrub, Ivy and Apple"],
  ["illness", 54, "Apple", "The cough in the next room"],
  ["granite", 171, "Granite", "Rhythm asks who Thistle is"],
  ["elder", 173, "Granite", "The younger brother"],
  ["medicine", 339, "Apple", "What Thistle pays for"],
  ["waterways", 54, "top of", "From the summit to the bay"],
  ["pikes", 69, "Marcher", "Riders caught on the pikes"],
  ["fork", 70, "Mykhailo", "The split charge"],
  ["fallen", 97, "Mykhailo", "End of the confederation"],
  ["scar", 97, "Theophilus", "Battle of the Western Reaches"],
  ["stakes", 103, "Theophilus", "An order to find Isaac"],
  ["message", 105, "Legatus", "A message from the Senate"],
  ["petition", 111, "Prisca", "A position for Galerius"],
  ["likeness", 112, "son", "Eudokia sees Phocas in his son"],
  ["persuasion", 114, "Konstantinos", "Piracy and the necessity of war"],
  ["intercept", 116, "Galerius", "Eudokia leaves her stepson"],
  ["dowry", 118, "Galerius", "A negotiation over the dowry"],
  ["festival", 119, "Anamnesis", "The Founding feast"],
  ["ball", 121, "Calla", "A child at the ball"],
  ["courtship", 124, "Red Keep", "Bulan greets Calla"],
  ["crest", 126, "First Rung", "Who may live at the crest"],
  ["piers", 135, "Anamnesis", "The guild pavilions"],
  ["pageant", 137, "child", "The children and the false Prime"],
  ["panic", 138, "blood", "A wound on stage"],
  ["prior", 140, "family", "The widower and young Konstantinos"],
  ["scarlet", 142, "Phocas", "The lance at Scarlet Fields"],
  ["reserve", 143, "Konstantinos", "Waiting to bring Konstantinos forward"],
  ["marble", 149, "Conclave", "The building around the Source"],
  ["parentage", 165, "son", "Phocas the Beloved"],
  ["junction", 190, "city", "Rendezvous at the south canal"],
  ["lock", 190, "First Rung", "The first lock"],
  ["inspection", 190, "Aubade", "The unannounced inspection"],
  ["bench", 191, "Fifth Rung", "Finding seats for the humans"],
  ["prints", 192, "Fifth Rung", "Five-fingered graffiti"],
  ["boats", 194, "canal", "The fleet waits"],
  ["lag", 194, "Aubade", "The Aubade stays behind"],
  ["wedding", 233, "Galerius", "The bridal pair"],
  ["only", 233, "Andronikos", "The senator’s only child"],
  ["daughter", 233, "daughter", "Prisca beside her husband"],
  ["table", 234, "Prisca", "Manuel at the far end"],
  ["humiliation", 239, "Andronikos", "An unwelcome joke"],
  ["recruits", 241, "themas", "The Sentinel’s visit to camp"],
  ["sentinel", 242, "new thema", "An inspection of the new thema"],
  ["indemnity", 152, "Oscan", "The price of the previous war"],
  ["patriots", 271, "Oscan", "A plea for war"],
  ["count", 244, "themas", "A projected fifteenth thema"],
  ["chaplain", 257, "Edom", "The chaplain shows his hand"],
  ["convert", 258, "Edom", "An appeal to Thistle"],
  ["priest", 269, "Andronikos", "The choice of high priest"],
  ["break", 271, "Andronikos", "Manuel defects"],
  ["accusation", 272, "daughter", "The charge of arranging the match"],
  ["training", 280, "Konstantinos", "The Caracal and his recruits"],
  ["judgment", 281, "Phocas", "Bas weighs father against son"],
  ["memory", 281, "Konstantinos", "Isaac knew the father"],
  ["charcoal", 309, "Edom", "A question about the Fourth"],
  ["slope", 311, "Edom", "The watchman greets Edom"],
  ["grade", 311, "Fifth Rung", "The uphill approach"],
  ["boundary", 311, "Fourth", "Basalt and locks"],
  ["stairs", 312, "Edom", "The stone stair into the Fourth"],
  ["dispute", 314, "Edom", "Thistle challenges the preacher"],
  ["opos", 318, "Theophilus", "Eudokia identifies his line"],
  ["protest", 325, "Red Keep", "The proposed emissary"],
  ["challenge", 326, "Roost", "Charges in the Conclave"],
  ["hold", 326, "Prime", "The demand to retract"],
  ["parting", 339, "mother", "Thistle leaves his mother"],
  ["salucia", 359, "enemy", "Bas on the Salucian cause"],
  ["keg", 359, "Hamilcar", "Hamilcar watches the exercises"],
  ["bulancase", 369, "Roost", "The danger of First Rung privilege"],
  ["permanence", 369, "Calla", "Bulan disputes eternity"],
  ["kiss", 369, "family", "Calla and Bulan part"],
  ["lances", 372, "Prime", "The Prime’s broken shield"],
  ["duel", 374, "Prime", "Calla sees the Prime’s wound"],
  ["kneeling", 376, "knees", "Chapter 38 · The vigil"],
  ["lights", 376, "light", "The lights at the initiation"],
  ["rite", 376, "Edom", "A question of consent"],
  ["initiate", 377, "Edom", "Thistle’s old name"],
  ["oath", 377, "First of", "Chapter 38 · Pyre’s open hand"],
]);
indexed(2, [
  ["word", 24, "sister", "A password at the meeting"],
  ["platform", 25, "sister", "Steadfast on the stage"],
  ["listeners", 26, "sister", "The crowd falls silent"],
  ["preacher", 27, "child", "Edom’s call to the gathering"],
  ["arrival", 48, "First Rung", "The deputation sees the heights"],
  ["ward", 51, "son", "A cousin’s son taken in"],
  ["education", 51, "child", "Leon’s place on the mission"],
  ["office", 52, "Aubade", "Eudokia studies the new Prime"],
  ["honour", 54, "Andronikos", "The senator as peace envoy"],
  ["submission", 70, "father", "Pyre submits to Edom"],
  ["fire", 71, "ash", "Fire and plague after the capture"],
  ["orders", 76, "themas", "Three themas for Oscan"],
  ["capture", 72, "Oscan", "Two months after the capture"],
  ["funeral", 79, "Apple", "A body carried to the water"],
  ["mourning", 80, "brother", "Pyre’s little brother"],
  ["kindling", 80, "sea", "The boat and the torch"],
  ["home", 80, "family", "Returning with his mother"],
  ["guard", 81, "mother", "A guard in the tenement"],
  ["protocol", 93, "mother", "Leon presented as nephew"],
  ["draft", 100, "Aeleria", "Steadfast accepts the draft"],
  ["actria", 165, "battle", "Illness after Actria"],
  ["cot", 165, "Theophilus", "At Theophilus’s bedside"],
  ["delay", 166, "enemy", "The two-week halt"],
  ["paternity", 194, "Marcher", "Bas’s father"],
  ["orphan", 195, "Marcher", "A childhood with the Thirteenth"],
  ["argument", 208, "father", "Pyre presses for attacks"],
  ["flirt", 220, "Leon", "An evening with Calla"],
  ["danger", 225, "blood", "Blood among the blossoms"],
  ["rescue", 226, "Aubade", "The Aubade promises help"],
  ["lesson", 247, "First Rung", "The father’s first lesson"],
  ["fealty", 247, "Aurelia", "Seven generations of service"],
  ["enemy", 247, "family", "Allegiance to the Red Keep"],
  ["scouts", 262, "human", "A scout on the plantations"],
  ["quarters", 262, "gates", "Troops inside the Fifth Rung"],
  ["questions", 265, "Pyre", "Hamilcar interprets for Bas"],
  ["cage", 266, "Roost", "Pyre disowns the city"],
  ["plea", 267, "Leon", "Leon seeks Steadfast"],
  ["collapse", 269, "Steadfast", "The plan has failed"],
  ["shelter", 271, "Leon", "A locked door for Calla"],
  ["continuity", 290, "family", "Hope for an eighth generation"],
  ["officepast", 290, "Seneschal", "The office of mother and grandfather"],
  ["speechstart", 290, "Calla had", "Calla addresses the assembly"],
  ["proposal", 291, "city", "A city built by two species"],
  ["vision", 292, "alone", "The undivided city"],
  ["blow", 292, "splendours", "The death of Calla"],
  ["killer", 292, "first strike", "Chapter 38 · The Prime’s first blow"],
  ["pulse", 293, "Source", "From the Source to the gates"],
  ["upslope", 293, "blood", "The Dead Pigeons advance"],
  ["meeting", 294, "mother", "The Second Rung mansion"],
  ["disillusion", 300, "enemy", "Would slaughter redeem humanity?"],
  ["fame", 302, "battle", "The battle becomes a legend"],
  ["price", 302, "victory", "The butcher’s bill"],
  ["canvas", 303, "Konstantinos", "A tent for the wounded"],
  ["loss", 305, "Konstantinos", "The general’s condolences"],
  ["ruin", 308, "Pyre", "Pyre in the gutted city"],
  ["knock", 308, "final", "Redemption opens the door"],
  ["decoy", 308, "the general", "Orders to leave for the Fourth"],
  ["backstairs", 309, "Edom", "Steadfast at the door"],
  ["watchfall", 309, "died", "Death at Edom’s door"],
  ["cell", 309, "throne-room", "The window over the Third"],
  ["rival", 311, "Edom", "Pyre accuses Edom"],
  ["blade", 311, "First of His Line", "Steadfast’s blood"],
  ["edomfall", 312, "last", "Edom’s last breath before chapter 42"],
  ["unburied", 313, "Isaac", "The unburied adjutant"],
  ["charge", 315, "Eternal", "The charge breaks the line"],
  ["pursuit", 316, "Eternal", "Bas rides for the standard"],
  ["pennant", 317, "blood", "A white pennant beneath the standard"],
  ["axe", 318, "Bas", "An axe brings Bas down"],
  ["retort", 318, "blood", "A premature assumption"],
  ["fragment", 319, "final", "Bas rises with half a sword"],
  ["einnes", 320, "knees", "Chapter 42 · Bas’s last breath"],
  ["mothername", 320, "Einnes", "The name of mother and sword"],
  ["refuge", 321, "Aurelia", "Leaving the Five-Fingers’ refuge"],
  ["absence", 322, "Eudokia walked", "A nephew leaves the garden"],
  ["reckoning", 322, "last", "Leon’s uncertain fate"],
  ["unguarded", 322, "First Rung", "The gate without guards"],
  ["dogwoods", 322, "stepped", "Memories among the trees"],
  ["cane", 323, "fallen", "Cobblestones and a cane"],
  ["north", 324, "sliver", "North to the Cliffs of Silence"],
  ["headland", 324, "mountain", "A promontory over the bay"],
  ["remnant", 324, "summit", "Those left at the summit"],
  ["avoid", 324, "Conclave", "The road Eudokia declines"],
  ["cliffs", 324, "last", "Forty minutes to the cliffs"],
  ["robes", 325, "Eudokia stood", "The gathering in ceremonial dress"],
  ["extinction", 325, "sea", "Extinction on the cliffs"],
  ["fall", 325, "flying", "The fall in sequence"],
  ["foam", 325, "white", "At the water’s edge"],
  ["throne", 325, "acknowledgements", "Chapter 43 · Closing lines before the acknowledgements"],
]);

const unique = xs => [...new Set(xs)];
function view(suffix, name, note) {
  const sources = [];
  const books = titles.map((title, i) => ({ title, sources: [], limits: [
    "Hodder UK e-book, preview and indexed passages. PT identifies digital leaves. The closing rite is on PT377. The victory on the plain does not itself prove settlement.",
    "Hodder UK e-book, preview and indexed passages through the cliff scene on PT325. No common date for Seed’s and Calla’s visits to the Fifth Rung. The embassy warning is separately quoted in Reactor.",
  ][i], routes: [] }));
  // The board has no journeys. Its book lists follow the board itself.
  // In the other views the local register follows the order of visits.
  function refs(...keys) {
    return unique(keys.map(key => {
      const { url, volume } = evidence[key];
      const local = books[volume - 1].sources;
      if (suffix === "-claims" && !local.includes(url)) local.push(url);
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    }));
  }
  function cite(key, ...more) {
    const sc = evidence[key];
    return { locator: sc.locator, refs: refs(key, ...more) };
  }
  function route(volume, name, time, note, rows) {
    const book = books[volume - 1];
    const visits = rows.map(([id, place, label, keys, note, links]) => {
      for (const key of keys) {
        const { url, volume: cited } = evidence[key];
        if (cited !== volume) throw Error(id + " cites the wrong book");
        if (!book.sources.includes(url)) book.sources.push(url);
      }
      const refsHere = unique(keys.map(k => book.sources.indexOf(evidence[k].url)));
      const locator = keys.map((key, i) => {
        const text = evidence[key].locator;
        return i && text.startsWith(book.title + " · ") ? text.slice(book.title.length + 3) : text;
      }).join(" · ");
      return { id, place, label, locator,
        note, refs: refsHere, links };
    });
    book.routes.push({ name, time, note, stops: visits.map(v => v.place), visits, major: true,
      refs: unique(visits.flatMap(v => v.refs)) });
  }
  const sheet = { id: group + suffix, companion: group, title: "The Empty Throne",
    name, author: "Daniel Polansky", category: "Science fiction", preview: [0, 0, 1400, 960], note, sources, books };
  return { sheet, refs, cite, route };
}

const link = (label, view, dest) => ({ label, hash: "#" + group + "-" + view + "?" + dest });
const spot = (x, y, dx, dy) => ({ at: [x, y], offset: [dx, dy], major: true, kind: "illustrated" });
const caption = (x, y, size = 19, kind = "chamber") => ({ at: [x, y], size, kind });
const brick = (x, y, w, h, tint) => K.shape(K.box(x, y, w, h), "masonry", tint, "brick");
const teal = "#297572", russet = "#9c4f38", brass = "#cca153";

// The road is seen from overhead. The facing riders enlarge the moment
// of refusal. There is no ground connection from the March to the city.
function march() {
  const road = K.smooth([[218, 295], [225, 409], [213, 480], [241, 532], [231, 660]]);
  return K.group(
    K.shape(K.box(22, 174, 410, 759), "interior", "#eee0bb"),
    K.shape(K.ribbon(road, 58, 30), "interior", "#cfb588"),
    [-1, 1].map(s => K.times(4, i => K.times(3, j => B.tent(225 + s * (60 + j * 48),
      260 + i * 50, { w: 44, h: 30, stripe: i % 2 ? "#ab7e52" : "#996142" })))),
    B.tent(225, 322, { w: 78, h: 54, flag: russet, stripe: russet }),
    F.fire(225, 391, { scale: 2.2 }),
    F.rider(130, 714, { scale: 4.4, horseTint: "#704831", tint: russet, dress: "cloak" }),
    F.rider(323, 714, { scale: 4.4, flip: true, horseTint: "#948476", tint: teal, dress: "cloak" }),
    K.line([[57, 714], [391, 714]], 2),
    K.line([[67, 542], [166, 542]], 1.2, "guide"),
    K.line([[67, 533], [67, 552]], 1.2), K.line([[166, 533], [166, 552]], 1.2),
    K.shape(K.box(258, 433, 157, 126), "interior", "#dac090"),
    F.person(316, 524, { scale: 3, pose: "kneel", tint: russet }),
    F.person(365, 524, { scale: 3, pose: "point", dress: "robe", flip: true, tint: teal }),
    F.candle(285, 524, { scale: 2.1 }), F.candle(393, 524, { scale: 2.1 }),
    K.line([[269, 524], [405, 524]], 1.5));
}

// Two dials stand for Calla’s memory. The hands are emblems, not times.
function dial(x, y) {
  return K.group(K.shape(K.ring(x, y, 39, 39, 48), "metal", brass),
    K.shape(K.ring(x, y, 33, 33, 48), "interior", "#f1e2ba"),
    K.times(12, i => K.line(K.turned([[x, y - 31], [x, y - 25]], i * 30, x, y), 1.8)),
    K.line([[x - 13, y - 8], [x, y], [x + 15, y - 16]], 3),
    K.shape(K.ring(x, y, 3.5), "metal", russet));
}
const floors = [140, 240, 340, 440, 650];
const widths = [535, 555, 600, 637, 826];
const left = 514;
const rungs = ["First", "Second", "Third", "Fourth", "Fifth"];
function roost() {
  const shore = 1247, chamber = 825;
  const pump = 1000;
  const pipe = K.smooth([[1278, 712], [1212, 696], [1120, 676], [1020, 657],
    [950, 627], [896, 527], [767, 456], [666, 431]]);
  const lift = [[1212, 696], [1120, 676], [1020, 657], [950, 627], [896, 527], [767, 456], [666, 431]];
  return K.group(
    // The steps are an index to the rungs, with a larger scale at street level.
    floors.slice(0, 4).map((y, i) => [
      brick(left, y, widths[i], floors[i + 1] - y, i < 2 ? "#d2bf91" : "#b8a988"),
      K.shape(K.box(left - 4, y, widths[i] + 10, 10), "metal", "#9b7956"),
    ]),
    K.shape(K.box(left, 445, 637, 205), "interior", "#dcc399"),
    K.shape(K.box(left, 644, shore - left, 292), "foundation", "#87765f", "diagonal"),
    K.shape(K.box(left, 695, 675, 185), "cutaway", "#d4b98b"),
    K.shape(K.box(pump - 24, 617, 48, 110), "cutaway", "#d4b98b"),
    K.wall(left + 24, 504, 43, 140, { stuff: "stone", tint: "#655e56" }),
    K.times(2, i => B.house(666 + i * 68, 573, { w: 63, floors: 5, floor: 16,
      roofs: "hip", pitch: 21, chimney: false, tint: "#c2ab84", roofTint: "#906048" })),
    K.wall(pump - 48, 520, 96, 124, { stuff: "brick", tint: "#ad805f" }),
    K.roof(pump - 52, 520, 104, 40, { style: "gable" }),
    K.door(pump - 21, 577, 42, 67, { open: true }),
    K.line([[left, 644], [881, 644]], 3.5, "deck"),
    K.line([[pump + 24, 644], [shore, 644]], 3.5, "deck"),
    F.person(600, 644, { scale: 2.7, dress: "cloak", hat: "hood", tint: teal, pose: "walk" }),
    [1100, 1153].map(x => [F.person(x, 644, { scale: 2.7, flip: true, pose: "walk", tint: russet }),
      F.crate(x + 18, 622, { scale: 1.85 })]),
    F.person(820, chamber, { scale: 2.7, pose: "point", tint: russet }),
    [917, 954, 989].map((x, i) => F.person(x, chamber, { scale: 2.7, flip: true,
      tint: i ? "#766445" : teal })),
    K.line([[785, chamber], [1040, chamber]], 2.3, "deck"),
    K.water(shore, 664, 133, 272, { tint: "#83b5ba", waves: 18 }),
    K.water(770, 834, 414, 44, { tint: "#83b5ba" }),
    K.shape(K.ribbon(pipe, 34), "metal", "#8f7347"),
    K.shape(K.arrow(lift, { tail: 15, neck: 19, head: 60, length: 59 }), "metal", "#145e65"),
    K.shape(K.arrow([[797, 854], [1011, 854], [1168, 854]],
      { tail: 15, neck: 19, head: 36, length: 42 }), "metal", "#145e65"));
}
// The last battle is a strip below the parley. As on a frieze the
// commander appears twice, mounted and on his knees.
function battlefield() {
  return K.group(
    K.shape(K.box(22, 764, 410, 169), "interior", "#d7c095"),
    K.times(5, i => F.person(43 + i * 17, 896, { scale: 2.05 - i * 0.08,
      hat: "helmet", hold: "spear", pose: i % 2 ? "walk" : "stand", tint: i % 2 ? teal : "#794e34" })),
    F.rider(166, 892, { scale: 2.5, gait: "gallop", hold: "sword", tint: russet, dress: "cloak", horseTint: "#704831" }),
    K.line([[241, 897], [241, 805]], 2.4),
    K.shape([[241, 808], [279, 804], [292, 811], [308, 812], [296, 820], [281, 822], [241, 829]], "interior", "#356b73"),
    K.shape([[241, 832], [270, 837], [241, 843]], "interior", "#f7edd0"),
    F.person(284, 896, { scale: 2.9, flip: true, hat: "helmet", pose: "strike", tint: "#56686f", hold: "sword" }),
    F.person(370, 896, { scale: 2.9, pose: "kneel", dress: "cloak", tint: russet }),
    K.shape([[377, 875], [392, 849], [395, 852], [392, 855], [393, 857], [380, 876]], "metal", "#9a4139"),
    K.line([[374, 870], [384, 875]], 1.6), K.line([[37, 897], [417, 897]], 1.7, "deck"));
}

// The boats are repeated to show the height lost at the locks. The
// elevation compresses the intervening canals, whose courses are unknown.
function canal() {
  return K.group(
    K.times(4, i => {
      const y = floors[i] - 8, x = 479 + 11 * i;
      return [K.water(x, y, 119, 18, { tint: "#7fb1b2", seed: 4 + i, waves: 2 }),
        K.wall(x + 1, y - 24, 8, 42, { tint: "#94704a" }),
        K.wall(x + 109, y - 24, 8, 42, { tint: "#94704a" }),
        [x + 10, x + 104].map(a => F.wheel(a, y - 18, 5)),
        i < 3 && [K.shape(K.box(x + 18, y + 19, 9, 80), "metal", "#4e736e"),
          K.times(5, k => K.line([[x + 15, y + 25 + 15 * k], [x + 30, y + 25 + 15 * k]], 1))],
        i % 2 === 0 ? F.boat(x + 56, y - 1, { scale: 1.65, crew: 3 }) : K.arcade(x + 31, y - 32, 64, 29, 3, { tint: "#cab88e", open: "#72654d" })];
    }),
    K.shape(K.box(478, 447, 33, 179), "metal", "#83aba9"),
    K.times(7, i => K.line([[481, 456 + i * 26], [508, 456 + i * 26]], 1.2)),
    K.line([[491, 448], [491, 624]], 1.1, "guide"));
}

// The high terraces show the administrative buildings behind the
// waterway. Slightly irregular roof lines distinguish them from the
// repeated floors of the big tenement over the docks.
function terraces() {
  return K.group(
    K.skyline(626, 138, 373, { high: 36, low: 18, tint: "#bcad91", seed: 25 }),
    B.castle(717, 140, { scale: 0.86, tint: "#bd7457", roofTint: "#874737" }),
    F.tree(813, 138, { h: 38, seed: 9 }),
    F.tree(840, 138, { h: 47, seed: 31 }),
    B.gatehouse(887, 139, { h: 50, w: 52, shut: false }),
    K.arcade(931, 96, 96, 42, 4, { open: "#a58b60", tint: "#eee1bc" }),
    K.roof(932, 96, 94, 33, { style: "dome", tint: "#d0a552" }),
    F.person(925, 140, { dress: "gown", pose: "walk", scale: 1.6, tint: "#864139" }),
    K.place(dial(0, 0), 628, 87, { scale: 0.64 }),
    K.place(dial(0, 0), 641, 195, { scale: 0.64 }),
    K.arcade(675, 197, 109, 41, 5, { open: "#836448" }),
    B.house(851, 240, { w: 87, floor: 23, floors: 2, roofs: "hip", pitch: 23, roofTint: "#697c79" }),
    F.tree(913, 239, { kind: "poplar", h: 54 }),
    B.house(968, 239, { w: 78, floor: 22, floors: 2, pitch: 18, chimney: false }),
    B.tower(1031, 239, { top: "dome", w: 25, h: 59, windows: 2 }),
    K.skyline(645, 338, 440, { low: 22, high: 54, tint: "#938668", seed: 23 }),
    [664, 708, 751, 795, 838, 885, 929, 972, 1019, 1063].map((x, i) => B.house(x, 339, {
      stuff: i % 3 === 1 ? "brick" : "plain", w: 37, floor: 16 + i % 4, floors: i % 3 ? 2 : 1, pitch: 9 + i % 5,
      roofs: i % 3 ? "gable" : "hip", lit: i % 2 === 0, tint: i % 2 ? "#b49d79" : "#d0b287", chimney: i % 2 === 0 })),
    K.wall(664, 389, 103, 50, { stuff: "stone", tint: "#a28569", seed: 31 }),
    K.times(4, i => K.window(675 + i * 23, 400, 8, 22, { tint: "#776145", bars: true })),
    K.roof(664, 389, 103, 17, { style: "hip", tint: "#844a3c" }),
    [801, 826, 859].map((x, i) => F.person(x, 438, { tint: i === 1 ? russet : teal, pose: "walk", scale: 1.65 })),
    B.gatehouse(967, 439, { h: 58, w: 52, shut: false, tint: "#a69677" }),
    [932, 1001].map(x => B.tower(x, 439, { h: 60, w: 18, tint: "#ae9b78", windows: 1, gate: false })),
    K.stairs(1011, 439, 72, 41, 9, { tint: "#b6a280", flip: true }),
    [1097, 1116].map(x => F.person(x, 439, { scale: 1.65, tint: "#875841", flip: true, pose: "walk" })),
    canal());
}

function fifth() {
  return K.group(
    K.stairs(540, 595, 76, 147, 22, { flip: true, tint: "#af9b79" }),
    F.person(572, 502, { scale: 1.9, pose: "walk", flip: true, tint: teal }),
    F.person(593, 549, { scale: 1.8, pose: "walk", flip: true, tint: russet }),
    F.person(617, 612, { scale: 1.9, hat: "brim", tint: "#274f66", hold: "staff" }),
    B.cutaway(850, 572, { w: 94, floors: 1, pitch: 14, roofs: "hip", floor: 40, chimney: false }),
    F.chair(819, 571, { scale: 1.6 }), F.table(842, 572, { scale: 1.6 }),
    F.person(819, 571, { scale: 1.7, pose: "sit", tint: teal }),
    F.person(880, 571, { scale: 2, pose: "point", flip: true, tint: russet }),
    K.wall(1078, 531, 138, 14, { tint: "#a4754e" }),
    K.roof(1080, 480, 134, 26, { tint: "#884e3f", style: "hip" }),
    [1085, 1207].map(x => K.shape(K.box(x, 480, 5, 52), "roof", "#8d6344")),
    F.person(1144, 531, { scale: 2.1, pose: "spread", tint: "#874737" }),
    [1098, 1113, 1129, 1159, 1173, 1188].map((x, i) => F.person(x, 548, { scale: 1.18,
      tint: i % 2 ? "#5d5244" : teal, flip: i >= 3, pose: i === 1 ? "cheer" : "stand" })),
    [1272, 1310, 1347].map((x, i) => B.tent(x, 554, { w: 38, h: 34 + 5 * i, stripe: i === 1 ? teal : russet })),
    B.jetty(1300, 642, { w: 141, h: 44 }),
    [1210, 1234, 1254].map((x, i) => F.barrel(x, 642, { scale: 2.1 + i / 6 })),
    [1284, 1308, 1332].map(x => F.crate(x, 642, { scale: 2.3 })),
    F.sack(1360, 642, { scale: 2.1 }),
    F.boat(1319, 757, { scale: 2.2, crew: 0, oars: false, tint: "#8b6745", flip: true }),
    F.fire(1319, 750, { scale: 3.1 }),
    K.times(6, i => K.line([[989, 690 + 11 * i], [1010, 690 + 11 * i]], 1.3)),
    [989, 1010].map(x => K.line([[x, 683], [x, 766]], 1.9)));
}

// A northern promontory and a house of uncertain rung are enlarged
// separately from the east-facing cut. Neither is a sixth terrace.
function lastWalks() {
  const edge = [[1080, 144], [1154, 144], [1200, 149], [1258, 144], [1252, 158], [1233, 165],
    [1240, 178], [1221, 183], [1211, 203], [1198, 210], [1080, 210]];
  return K.group(
    K.shape(K.box(1080, 26, 294, 184), "interior", "#edd4a1"),
    K.shape(K.ring(1306, 117, 40, 40, 48), "glass", "#d4924d"),
    K.cloud(1144, 79, 88, 8), K.cloud(1316, 83, 47, 7),
    K.water(1080, 174, 294, 36, { tint: "#74a4ab", waves: 7, seed: 41 }),
    K.shape(edge, "foundation", "#886d59", "diagonal"),
    K.shape([[1080, 144], [1146, 142], [1193, 144], [1258, 142], [1253, 151], [1080, 154]], "masonry", "#cbbb94"),
    F.person(1106, 143, { scale: 1.87, pose: "walk", hold: "staff", dress: "gown", tint: "#6d3c2e" }),
    [1161, 1182, 1203, 1224, 1245].map((x, i) => F.person(x, 143, { scale: 2.7 - (i % 3) / 4,
      pose: i === 4 ? "spread" : "walk", dress: "robe", tint: ["#27716e", "#844d5a", "#b17d3b", "#496179", "#61433c"][i] })),
    K.shape(K.box(1149, 237, 225, 202), "interior", "#e7d4ae"),
    B.cutaway(1262, 413, { w: 176, floors: 2, floor: 60, pitch: 25, roofs: "hip", chimney: false, skin: "#a37952" }),
    K.door(1181, 373, 24, 40, { open: true }),
    K.stairs(1208, 413, 78, 59, 10, { tint: "#ab8658" }),
    K.window(1312, 298, 27, 38, { style: "round", tint: "#be8861" }),
    K.door(1266, 313, 18, 40, { open: true }),
    F.person(1220, 401, { pose: "walk", scale: 1.6, tint: russet }),
    F.person(1245, 352, { pose: "stand", scale: 1.9, tint: teal }),
    F.person(1311, 352, { pose: "sit", scale: 2.2, dress: "robe", flip: true, tint: "#714937" }),
    F.chair(1318, 352, { scale: 1.8, flip: true }));
}

function section() {
  const { sheet, refs, route } = view("", "The plain and the Roost",
    "The parley and the last charge are separate episodes. The small vigil is an unlocated scene from chapter 38. In the eastern section of the Roost, follow the locks down, the stair up and the two water arrows in opposite directions. The cliffs face north. The rooms at right show Pyre’s last encounter with Edom. Buildings, dress, distances and paths between the named stops are illustrative.");
  const detail = (...args) => ({ ...spot(...args), major: false, minZoom: 1.8 });
  const settlements = {
    "Western Army camp": spot(225, 335, 0, 25), "South road": spot(222, 456, -40, -9),
    "Plain between camps": spot(224, 678, 0, 64),
    "Near the docks": spot(757, 626, -5, -19), "Pumphouse": spot(1000, 612, 0, -50),
    "Meeting chamber": spot(1000, 775, -18, -9),
    "Basalt walls": spot(559, 603, -12, -10), "Eastern quay": spot(1224, 623, 12, -17),
    "South canal": spot(537, 126, 0, -44), "First lock": detail(580, 162, 8, 27),
    "Second Rung canal": detail(549, 231, 5, 28), "Fifth Rung landing": detail(494, 621, 16, 13),
    "Marshal’s office": spot(854, 552, 0, 34),
    "Upper Fifth": detail(725, 579, 3, -16), "Guard post": detail(617, 612, 15, 20),
    "Stone stair": detail(578, 514, 31, -2), "Lower Fourth": detail(604, 423, 25, -19),
    "Family tenement": detail(666, 548, -5, -27), "Funeral quay": detail(1258, 659, 3, 31),
    "Apple’s boat": detail(1319, 762, 0, 27),
    "Thistle’s vigil": spot(336, 504, 0, 43),
    "Password check": detail(1196, 563, 18, -14), "Steadfast’s platform": spot(1144, 513, 0, 61),
    "Upper Fourth": detail(967, 416, -10, -23), "Embassy mansion": spot(850, 224, 0, 10),
    "Redemption’s door": detail(1192, 402, -10, 19), "Back stair": detail(1243, 385, 22, 10),
    "Steadfast’s post": detail(1245, 344, 2, -32), "Edom’s cell": detail(1316, 336, 2, -26),
    "Broken ranks": spot(79, 880, 0, 41), "Prime’s standard": detail(241, 827, 0, -30),
    "White pennant": detail(266, 837, 19, -2), "Axe blow": detail(309, 877, 5, 20),
    "Bas’s last stand": spot(370, 881, 0, 40),
    "First Rung gate": detail(886, 130, 0, -51), "Cobblestone walk": detail(922, 132, 12, -16),
    "Northward turn": detail(1043, 123, 2, -32), "Cliffs of Silence": spot(1111, 141, 18, 45),
  };
  const titles = {
    "Those Above · the March": caption(227, 206, 17, "tier"),
    "Bas and Hamilcar": caption(120, 485, 17),
    "Bas": caption(130, 578, 23), "Mykhailo": caption(323, 578, 23),
    "Salt Flats": caption(83, 530, 15), "Pau": caption(147, 530, 15),
    "Chapter 38 · the rite": caption(343, 454, 14),
    "Those Below · the last charge": caption(227, 792, 17, "tier"),
    "The standard": caption(222, 919, 15),
    "The Roost": caption(839, 48, 23, "polity"),
    "First Rung": caption(985, 49, 14, "tier"), "Second Rung": caption(732, 180, 14, "tier"),
    "Third Rung": caption(849, 276, 15, "tier"), "Fourth Rung": caption(852, 378, 15, "tier"),
    "Fifth Rung": caption(633, 680, 19, "tier"),
    "Chapter 43 · facing north": caption(1227, 55, 17, "tier"),
    "Pyre finds Edom": caption(1261, 260, 18),
    "Rung unknown": caption(1260, 432, 14),
    "Porters climb": caption(1299, 460, 18),
    "Water climbs uphill": caption(1108, 710, 17, "river"),
    "Seed sees the current": caption(641, 752, 19),
    "flow towards the bay": caption(641, 786, 19),
    "The bay": caption(1313, 830, 21, "sea"),
    "Thistle speaks as Pyre": caption(911, 916, 22, "chamber"),
  };
  refs("city", "handover", "south", "greeting", "grant", "riverclaim", "refusal",
    "east", "pump", "opening", "chamber", "names", "crossing", "lost", "quay",
    "brick", "waterways", "keep", "marble", "piers", "arrival", "meeting", "north", "cliffs", "headland",
    "knock", "backstairs", "robes", "cane", "charge", "pennant", "einnes", "kneeling", "oath");
  route(1, "Bas and Hamilcar", "Chapter 1 · Late summer", "Isaac keeps command in camp. The others ride south, but Bas cannot secure Mykhailo’s agreement.", [
    ["bas/camp", "Western Army camp", "Isaac holds command", ["city", "handover"], "Bas stands at the centre of the Western Army’s temporary city. He leaves Isaac in charge."],
    ["bas/south", "South road", "A ride to the parley", ["south"], "Hamilcar rides with Bas to the meeting between camps."],
    ["bas/parley", "Plain between camps", "Terms refused", ["greeting", "grant", "riverclaim", "refusal"], "Mykhailo recalls moving freely between the Salt Flats and the Pau. He rejects Bas’s terms. Bas expects settlers even after a defeat.",
      [link("Hear Bas’s forecast", "claims", "item=settlers"), link("The parley in sequence", "timeline", "event=refusal")]],
  ]);
  route(2, "Seed", "Chapter 1 · The Fifth Rung", "Seed follows Thistle east, then down. He knows his old enemy by one name and hears another.", [
    ["seed/docks", "Near the docks", "A rumour of Pyre", ["watch", "east"], "Seed, Dray and Quail follow Thistle east. Seed remembers what he has heard about Pyre."],
    ["seed/pumps", "Pumphouse", "Water goes up", ["pump", "opening"], "The pumps lift water from the bay. Thistle uncovers an opening and leads the others down."],
    ["seed/chamber", "Meeting chamber", "The current runs back", ["chamber", "names"], "Water rushes towards the bay. The speaker for the Five-Fingers is Thistle to Seed and Pyre to the narrator.",
      [link("One speaker, two names", "claims", "item=thistle")]],
  ]);
  route(2, "Calla", "Chapter 3 · PT20–27", "Calla enters the Fifth in disguise. Her old guides fail her. She locates the quay by the eastern base.", [
    ["calla/walls", "Basalt walls", "Below the Third", ["crossing", "lost"], "Pipes run among the tenements. Calla remembers the clocks above her, but the signs here leave her lost.",
      [link("The previous evening", "timeline", "event=summons")]],
    ["calla/quay", "Eastern quay", "Goods climb uphill", ["quay"], "At the eastern base Calla sees porters carrying goods uphill. Her account distinguishes plantation food from tribute and trade."],
    ["calla/password", "Password check", "At the meeting", ["word"], "Addressed as a sister, the visitor has to admit that she did not know a word was needed for entry."],
    ["calla/meeting", "Steadfast’s platform", "Memorizing a face", ["platform", "listeners", "preacher"], "Calla studies Steadfast on the stage as he describes his rebirth. The cheering crowd quiets at his raised hands. Edom also speaks.",
      [link("The seneschal’s last appeal", "timeline", "event=proposal")]],
  ]);
  route(1, "The inspection party", "PT190–194", "The human attendants travel with their lords. Each lock makes the vertical distance unmistakable. The oarsmen face a harder return against the current.", [
    ["inspect/south", "South canal", "The party gathers", ["junction", "waterways"], "The party meets at the junction with the south canal. The waterways through the city are reserved for Those Above."],
    ["inspect/lock", "First lock", "Down twenty links", ["lock"], "At the first boundary the old machinery lowers the travellers twenty links. The repeated gates below suggest how a return trip works."],
    ["inspect/second", "Second Rung canal", "An unusual sight", ["lock", "inspection"], "The passage into the Second takes the party beyond the usual range of the Eternal. People notice their descent."],
    ["inspect/fifth", "Fifth Rung landing", "The waiting vessels", ["inspection", "bench", "boats"], "The visitors reach the Fifth. The account of the vessels waiting for their return places the landing on the canal. Its distance from the interview is unknown."],
    ["inspect/marshal", "Marshal’s office", "An unsatisfactory account", ["bench", "prints", "lag"], "The humans need an extra bench. The marshal dismisses the handprints as commonplace graffiti. When others turn back, the Aubade stays behind and Calla follows his lead.",
      [link("What happened on the stage?", "timeline", "event=panic")]],
  ]);
  route(1, "Thistle and Edom", "PT309–314 and chapter 38", "Edom uses the crossing into the Fourth to challenge Thistle’s view of the guards. The separate lamp-lit scene shows the later choice of a name. Its rung is unknown.", [
    ["initiate/slope", "Upper Fifth", "A question about charcoal", ["charcoal", "grade"], "Edom asks if Thistle knows the charcoal workers’ district. The long slope of the Fifth takes them towards the boundary."],
    ["initiate/post", "Guard post", "A respectful greeting", ["slope", "boundary"], "The wall of basalt carries the Fourth above the Fifth. The courtesy a guard shows Edom astonishes Thistle."],
    ["initiate/ascent", "Stone stair", "A crossing on foot", ["stairs", "boundary"], "The pleasure boats have their locks. These two climb a stone staircase into the next rung."],
    ["initiate/fourth", "Lower Fourth", "A dispute over loyalty", ["stairs", "dispute"], "There is little change in the streets just above the wall. Thistle is much less willing to accept the preacher’s familiarity with a guard."],
    ["initiate/vigil", "Thistle’s vigil", "The end of Those Above", ["kneeling", "lights", "rite", "initiate", "oath"], "Much later a fasting Thistle kneels by the flickering lights before his initiation. Edom asks for his name. The answer is Pyre, accompanied by an open hand.",
      [link("How Seed remembers him", "claims", "item=thistle")]],
  ]);
  route(2, "Pyre and the Dead Pigeons", "PT293–312", "Pyre climbs with companions to the embassy. Later he dismisses the men guarding his mentor and goes up alone. The second interior is enlarged separately.", [
    ["pyre/fourth", "Upper Fourth", "An open rebellion", ["upslope"], "Pyre and a handful of Dead Pigeons march upslope from their base at the top of the Fourth."],
    ["pyre/mansion", "Embassy mansion", "An absent companion", ["meeting"], "Pyre meets the Revered Mother high on the Second and asks after a missing young man. The view places the reception in the antechamber."],
    ["pyre/entrance", "Redemption’s door", "A false errand", ["ruin", "knock", "decoy"], "In the ravaged city Pyre knocks. Redemption tells him where to find Edom. Pyre sends the guards off to the Fourth."],
    ["pyre/stair", "Back stair", "The guards depart", ["backstairs"], "The door has barely closed before Pyre starts up the rear staircase. The drawing compresses the storeys."],
    ["pyre/post", "Steadfast’s post", "One guard remains", ["backstairs", "watchfall"], "Steadfast stands outside Edom’s room. Pyre kills the man Calla had watched on the platform."],
    ["pyre/cell", "Edom’s cell", "A window over the Third", ["cell", "rival", "edomfall"], "Edom sits beside a window looking over the Third Rung. Pyre accuses him of betraying a potential rival. Edom dies as day breaks.",
      [link("The first morning", "timeline", "event=edomfall")]],
  ]);
  route(2, "Bas’s last charge", "Chapter 42 · PT315–320", "A battle strip follows the standard and the smaller pennant. The horizontal positions indicate successive moments in the fighting.", [
    ["charge/line", "Broken ranks", "An interrupted volley", ["charge"], "The attack comes too fast for an effective volley. The hoplitai cannot hold their formation."],
    ["charge/flag", "Prime’s standard", "A target above the host", ["pursuit"], "Bas drives his mount towards the Prime’s great standard."],
    ["charge/pennant", "White pennant", "A smaller signal", ["pennant"], "Below the standard he makes out a white pennant and runs towards it."],
    ["charge/axe", "Axe blow", "Down on one knee", ["axe", "retort"], "The axe wounds him before he feels pain. The Eternal who turns away pays for assuming the blow has killed him."],
    ["charge/end", "Bas’s last stand", "Mother and sword", ["fragment", "einnes", "mothername"], "Bas rises with half a sword, then falls to his knees again. His last word names the weapon and his mother.",
      [link("The name he remembers", "timeline", "event=einnes")]],
  ]);
  route(2, "Eudokia at the summit", "Chapter 43 · PT321–325", "She has left the protection of the Five-Fingers. The enlarged view faces north at the edge of the First. It shows the gathering before the fall.", [
    ["cliff/gate", "First Rung gate", "No one bars the way", ["refuge", "unguarded"], "Eudokia’s walk takes her to an unguarded gate. The old custodians have disappeared from their post."],
    ["cliff/walk", "Cobblestone walk", "The sound of her cane", ["dogwoods", "absence", "cane"], "Dogwoods recall Leon as a child. As afternoon gives way to evening the sound of her cane carries through the quiet of the First."],
    ["cliff/turn", "Northward turn", "A sacred precinct", ["avoid", "north"], "She turns north towards a place reserved for the Eternal, passing up a second visit to the Conclave."],
    ["cliff/silence", "Cliffs of Silence", "The last gathering", ["cliffs", "headland", "remnant", "robes", "fall", "foam", "throne"], "After forty minutes she reaches the stone promontory over the bay. Figures in ceremonial robes go over the edge one after another. She watches the sea close over them. No rival remains.",
      [link("What victory leaves", "timeline", "event=throne")]],
  ]);
  route(2, "Apple’s funeral", "PT79–81", "The family carries Apple down to a quay reserved for funerals. The shore is enlarged to keep it separate from the trading quay. Its precise location on the bay is unknown.", [
    ["apple/house", "Family tenement", "Leaving home", ["funeral"], "The family prepares Apple’s body at home and wraps it in white cloth. The Roost has no graveyards."],
    ["apple/quay", "Funeral quay", "A place for this purpose", ["funeral", "mourning"], "Pyre brings his little brother downslope to the small quay where earlier generations have been given to the water."],
    ["apple/boat", "Apple’s boat", "A funeral at sea", ["kindling"], "A purchased boat carries the body on wood and kindling. Pyre throws the torch as the craft drifts out. This leg follows the boat."],
    ["apple/return", "Family tenement", "A hand on the way home", ["home", "guard"], "Pyre and his mother walk back together. He has placed two men elsewhere in the tenement to give warning if the guards discover who she is."],
  ]);
  const levels = rungs.map((name, i) => ({ level: i + 1, code: String(i + 1), name: name + " Rung", canonical: true,
    xLeft: left, xRight: left + widths[i], yTop: i ? floors[i - 1] : 40, yBottom: floors[i] }));
  const gap = (from, to, reason) => ({ from, to, directed: true, break: reason });
  const waterLeg = (from, to, via) => ({ from, to, directed: true, via, mode: "river" });
  const leg = (from, to, via) => ({ from, to, directed: true, via, mode: "land" });
  return { ...sheet, geography: { chart: "elevation", horizon: 956, cartouche: [227, 68],
    panels: { x: [455] }, scale: { label: "Scenes at different scales" }, allLevels: false,
    levels: { label: "The five rungs", description: "The lower cut exposes the chamber beneath the Fifth.", levels } },
    scene: K.group(march(), battlefield(), roost(), terraces(), fifth(), lastWalks()), places: { settlements, titles,
      regions: { "The March": [18, 164, 418, 591], "The final charge": [18, 760, 418, 176],
        "The cliffs": [1076, 22, 303, 192], "Edom’s rooms": [1145, 234, 235, 212], "The Roost": [470, 20, 910, 910], "Beneath the Fifth": [495, 447, 882, 483] },
      details: { "Bas’s fire": { at: [225, 387], minZoom: 2.5, offset: [0, 32] },
        "Five-Fingers": { at: [820, 799], minZoom: 2, offset: [-18, 16] } } },
    passages: [
      leg("Western Army camp", "South road", [[225, 409], [213, 480]]),
      leg("South road", "Plain between camps", [[241, 584]]),
      leg("Near the docks", "Pumphouse", [[858, 625], [973, 627]]),
      leg("Pumphouse", "Meeting chamber", [[1000, 664], [1000, 717]]),
      leg("Basalt walls", "Eastern quay", [[605, 595], [730, 592], [866, 603], [1092, 588]]),
      leg("Eastern quay", "Password check", [[1235, 583]]),
      leg("Password check", "Steadfast’s platform", [[1167, 549]]),
      waterLeg("South canal", "First lock", [[577, 128]]),
      waterLeg("First lock", "Second Rung canal", [[580, 230]]),
      waterLeg("Second Rung canal", "Fifth Rung landing", [[523, 234], [523, 334], [542, 334], [542, 435], [493, 435]]),
      leg("Fifth Rung landing", "Marshal’s office", [[547, 634], [862, 634], [862, 576]]),
      leg("Upper Fifth", "Guard post", [[698, 613], [650, 613]]),
      leg("Guard post", "Stone stair", [[617, 586]]),
      leg("Stone stair", "Lower Fourth", [[543, 446], [543, 423]]),
      gap("Lower Fourth", "Thistle’s vigil", "Later rite in an unlocated room"),
      leg("Upper Fourth", "Embassy mansion", [[973, 347], [912, 346], [912, 230]]),
      gap("Embassy mansion", "Redemption’s door", "Later in the revolt, building of uncertain rung"),
      leg("Redemption’s door", "Back stair", [[1209, 406]]),
      leg("Back stair", "Steadfast’s post", [[1286, 346]]),
      leg("Steadfast’s post", "Edom’s cell", [[1273, 346]]),
      leg("Broken ranks", "Prime’s standard", [[170, 872]]),
      leg("Prime’s standard", "White pennant", [[249, 835]]),
      leg("White pennant", "Axe blow", [[294, 850]]),
      leg("Axe blow", "Bas’s last stand", [[328, 889]]),
      leg("First Rung gate", "Cobblestone walk", [[891, 136]]),
      leg("Cobblestone walk", "Northward turn", [[1008, 134]]),
      gap("Northward turn", "Cliffs of Silence", "The view turns north and enlarges the headland"),
      leg("Family tenement", "Funeral quay", [[665, 591], [791, 623], [991, 632], [1245, 637]]),
      { from: "Funeral quay", to: "Apple’s boat", via: [[1285, 689], [1313, 731]], mode: "sea", directed: true },
      gap("Apple’s boat", "Family tenement", "The story turns from the boat to the mourners walking home"),
    ] };
}

function claims() {
  const { sheet, cite } = view("-claims", "Who gets the last word?",
    "Mykhailo answers Bas’s offer. He cannot settle the question of who will work the fields. Follow the dashed lines through the two possible outcomes of a battle. On the Fifth Rung Seed can correct a name in his own mind, but the narrator gets the next word. Calla recognizes the labour of the porters and later imagines a different city. The lower strip pairs the naming at the end of the first book with the deaths and succession question that close the second.");
  const spec = [];
  const add = (book, mark) => spec.push({ ...mark, books: [book] });
  const text = (book, x, y, words, size, style = "label", tint = "ink") =>
    add(book, { mark: "text", text: words, at: [x, y], style, size, tint });
  const card = (id, key, box, title, words, note, opts = {}) =>
    add(titles[evidence[key].volume - 1], { mark: "card", id, box, title, text: words,
      shape: "plain", size: 25, note, ...cite(key), ...opts });
  const join = (id, key, from, to, note, opts = {}) =>
    add(titles[evidence[key].volume - 1], { mark: "link", id, from, to, arrow: "end", weight: 2.5,
      note, ...cite(key), ...opts });

  spec.push({ mark: "rule", points: [[865, 45], [865, 784]], weight: 1.4 });
  text(above, 621, 76, "Those Above · PT20–22", 15, "heading");
  text(above, 621, 128, "Who can promise the fields?", 31);
  text(above, 216, 193, "Bas", 27, "title", "red");
  text(above, 632, 193, "Mykhailo", 27, "title", "teal");
  card("grant", "grant", [55, 208, 322, 72], "Longinus’s grant", "Bas invokes an earlier promise.",
    "Bas invokes Longinus’s grant as a reason to accept Aeleria’s claims.", { shape: "page", tint: "red" });
  card("ride", "grant", [465, 208, 335, 72], "One season together", "Riding together bound him to nothing.",
    "Mykhailo denies that a season of riding together committed him to the terms Bas sets out.", { tint: "teal" });
  join("objection", "grant", "grant", "ride", "Mykhailo rejects the obligation that Bas reads into their past.");
  text(above, 125, 317, "Salt Flats", 21);
  text(above, 732, 317, "Pau", 21);
  join("passage", "riverclaim", [205, 311], [664, 311],
    "Mykhailo remembers moving freely between these two places. His memory leaves the bounds of ownership open. The river in the prologue remains unnamed.",
    { ...cite("riverclaim", "river"), arrow: "both", label: "He remembers free passage", size: 19, width: 330, tint: "teal" });
  card("expectation", "refusal", [49, 343, 344, 79], "Bas looks ahead", "The army could lose.", "Bas separates the fate of the Western Army from the future of settlement.", { tint: "red" });
  card("refused", "refusal", [449, 343, 366, 79], "Mykhailo refuses", "The parley ends here.",
    "Mykhailo rejects Bas’s offer on the plain. No land changes hands in this exchange.", { size: 28, shape: "box", tint: "teal", weight: 3 });
  text(above, 436, 454, "Dashed lines · two predictions", 15, "heading");
  for (const [id, x, label] of [["victory", 211, "If Bas wins"], ["defeat", 641, "Even if Bas loses"]]) {
    card(id, "refusal", [x - 168, 469, 336, 59], label, undefined,
      "A possible result of battle in Bas’s argument. The encounter between the camps supplies no result.",
      { size: 27, shape: "round", line: "dashed", tint: "red" });
    join(id + "-claim", "refusal", id, "settlers", "Bas expects the same movement into the fields either way.",
      { line: "dashed", weight: 3.6, tint: "red" });
  }
  for (const side of [-1, 1]) for (let i = 0; i < 8; i++) {
    const x = 426 + side * (266 + 13 * i);
    add(above, { mark: "rule", points: [[x, 656], [x - side * (62 - 5 * i), 546]], tint: "gold", weight: i % 2 ? 1.2 : 3.1 });
  }
  card("settlers", "refusal", [212, 576, 428, 79], "Aelerian settlers", "Bas expects them in the fields.",
    "The army can lose a battle, yet Bas expects Aeleria to keep expanding. In his forecast the settlers do the lasting work. The later account of the victory settles only the military question.",
    { size: 29, shape: "box", line: "dashed", tint: "red", weight: 3 });
  text(above, 427, 688, "Solid line · what happened", 15, "heading");
  card("split", "fork", [47, 703, 324, 77], "The riders divide", "One force pins down Bas’s left.",
    "Mykhailo divides the riders as they move across the valley. The first contingent pins the Aelerian left. The pikes have already done considerable damage.", { ...cite("fork", "pikes"), tint: "teal", shape: "box" });
  card("loss", "fallen", [469, 703, 346, 77], "The Hetman falls", "His confederation breaks up.",
    "The retrospective account at PT97 dates both deaths, that of Mykhailo and that of his confederation, to the last charge. It leaves the ownership of the farmland open.", { shape: "box", tint: "teal" });
  join("fight", "fallen", "split", "loss", "The manoeuvre fails to save the Hetman. The charge ends his life and his coalition.", { ...cite("fork", "fallen"), tint: "teal" });

  text(below, 1112, 54, "Those Below · PT14", 16, "heading");
  text(below, 1112, 98, "One man speaks", 32, "title");
  card("pyre", "names", [976, 111, 272, 65], "Pyre", "Seed thinks of the leader.",
    "The name of the militant leader comes to Seed first.", { size: 27 });
  // A lens over the word Seed substitutes for the public name.
  for (const side of [-1, 1]) {
    const rim = K.smooth([[911, 269], [1010, 269 + side * 52], [1112, 269 + side * 65],
      [1214, 269 + side * 52], [1313, 269]]);
    add(below, { mark: "shape", points: K.ribbon(rim, 2, 7).map(p => p.map(K.round)), tint: "teal", fill: "teal", weight: 2 });
  }
  add(below, { mark: "dot", shape: "ring", at: [1112, 269], r: 58, tint: "teal" });
  card("thistle", "names", [1059, 233, 106, 72], "Thistle", undefined,
    "Seed corrects Pyre to Thistle in his thoughts. His old antagonist still stands before him.", { size: 30, tint: "teal" });
  text(below, 1112, 191, "Seed corrects himself", 18, "caption", "teal");
  card("reply", "names", [922, 343, 380, 65], "Pyre", "The narrator names him again.",
    "The same man now challenges the permanence of Seed’s own name. The narration calls him Pyre again.", { name: "Pyre replies", size: 27 });
  text(below, 1112, 432, "Calla · PT20–22 and PT290–292", 14, "heading");
  card("clocks", "lost", [919, 445, 386, 64], "Which way?", "She remembers clocks on two rungs.",
    "Below the Third, signs fail Calla. Clocks mark her memories of the First and Second. Her confusion cannot tell us whether the Fifth has clocks.", { tint: "teal", size: 24 });
  card("quay", "quay", [940, 536, 344, 62], "The eastern quay", "Porters carry goods uphill.",
    "Calla can locate the quay along the eastern base. She can also distinguish plantation food from tribute and trade.",
    { size: 22, shape: "round", tint: "teal" });
  join("recognition", "quay", "clocks", "quay", "Calla finds a point of reference in the work of the porters.", { tint: "teal" });
  card("shared", "proposal", [915, 624, 394, 66], "A city held in common", "Two species might work together.",
    "Calla can picture a different Roost. The speech that began with seven generations of service ends with the imagined circulation of wealth from the crest to the lower city.", { ...cite("proposal", "continuity", "vision"), size: 23, shape: "box", line: "dashed", tint: "teal" });
  card("last", "blow", [933, 716, 358, 64], "Calla dies", "The shared city remains a dream.",
    "The city of her speech is still before Calla when the Prime strikes. She dies without knowing whose hand cut short her hope for an eighth generation.", { ...cite("blow", "killer", "continuity"), tint: "red", size: 24 });
  join("unrealised", "blow", "shared", "last", "The speech ends. The blow comes before the proposed future can be tested.", { ...cite("vision", "blow"), tint: "red" });

  spec.push({ mark: "rule", points: [[43, 797], [1350, 797]], weight: 1.3 });
  text(above, 193, 830, "The last name · PT377", 14, "heading");
  card("oath", "oath", [42, 847, 308, 71], "Pyre’s open hand", "He begins a line of his own.",
    "The first book ends with a reply to Edom. The initiate turns the old name Thistle into the past tense, names himself Pyre and raises five fingers. This is how the second book’s speaker obtained his name.", { ...cite("oath", "initiate", "rite"), size: 23, shape: "page", tint: "teal" });
  text(below, 885, 830, "Who inherits the victory? · PT311–325", 15, "heading");
  card("teacher", "edomfall", [392, 847, 273, 71], "The chaplain dies", "Pyre has accused his teacher.",
    "The man once addressed as Father now faces a charge of betraying his pupil. With Edom’s death the first morning of the new age looks much like the old.", { ...cite("edomfall", "rival", "submission"), size: 22, tint: "red" });
  card("procession", "fall", [706, 847, 275, 71], "Cliffs of Silence", "Eudokia watches the fall.",
    "The figures on the northern promontory move over its edge one after another. The last gathering of the Eternal becomes a procession into the sea.", { ...cite("fall", "north", "headland", "foam"), size: 23, tint: "red" });
  card("throne", "throne", [1040, 847, 310, 71], "The empty throne", "No one disputes her triumph.",
    "At the close Eudokia has what she sought. Leon is absent and the title of Revered Mother now has the bleakest possible echo. The text leaves Leon’s fate uncertain.", { ...cite("throne", "absence", "reckoning"), shape: "box", size: 24, tint: "red" });
  join("silence", "throne", "procession", "throne", "The sight of the sea closing over the fallen figures precedes the final reckoning of Eudokia’s power.", { ...cite("foam", "throne"), tint: "red" });
  return { ...sheet, geography: { chart: "diagram", archetype: "board", cartouche: [223, 107], spec } };
}

function chronology() {
  const { sheet, cite, refs, route } = view("-timeline", "The limits of victory",
    "Read from the opening rout to Pyre’s naming and from Seed’s recognition to Eudokia at the cliffs. Each column steps forward through the telling. Read between the tracks to compare a public victory with the recollections and losses that complicate it.");
  sheet.books[0].limits += " Reader Dad reports the later levy against the Eternals.";
  const tracks = [
    ["past", "Recollection", "Earlier events", "#8b6036"],
    ["scene", "In the scene", "What happens", "#166f70"],
    ["claim", "Claims", "A name or promise", "#a93d39"],
    ["answer", "Replies", "What holds up", "#445c91"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], links = [], segments = [], eras = [], ticks = [];
  function sequence(volume, id, label, list) {
    const t0 = events.length, t1 = t0 + list.length;
    const book = sheet.books[volume - 1];
    segments.push({ id, t0, t1, mode: "linear", weight: list.length, breakAfter: id !== "end" });
    const dates = "PT" + evidence[list[0][0] === "legion" ? list[1][0] : list[0][0]].pt + "–" + evidence[list.at(-1)[0]].pt;
    eras.push({ id, label, dates, segment: id, t0, t1 });
    const section = list.map(([key, track, name, note, more = [], major = false]) => {
      const sc = evidence[key], date = sc.pt ? "PT" + sc.pt : "Reader Dad";
      const e = { id: key, name, date, t: events.length + 0.5, track, segment: id, era: id,
        readingOrder: events.length + 1, readingSegment: book.title, books: [book.title],
        kind: track === "answer" ? "revelation" : "milestone", major, note, ...cite(key, ...more) };
      if (track === "past") e.narrativeRole = "flashback";
      events.push(e);
      return e;
    });
    section.forEach(({ t, date }, i) => {
      if (i === 0 || i === section.length - 1 && i >= 2) ticks.push({ t, label: date, segment: id, major: true });
    });
  }
  sequence(1, "march", "Those Above", [
    ["river", "scene", "River east of the host", "A river runs southwest to the bay in early summer. The prologue gives no name for it."],
    ["rout", "scene", "The infantry breaks", "A charge breaks the infantry below the imagined vulture and god."],
    ["wake", "past", "Dycia wound", "Bas wakes remembering an injury nearer twenty years ago than fifteen. The date stays uncertain."],
    ["deputy", "scene", "News of a messenger", "Bas wants news. His second has worked with him for nearly fifteen years."],
    ["city", "claim", "20,000 soldiers", "The Western Army counts twenty thousand men. Its temporary city also houses a crowd of followers outside that figure."],
    ["birth", "answer", "Born in a yurt", "The minstrels give Bas a battlefield birth. The narrator places it in a yurt instead.", [], true],
    ["rounds", "scene", "Cheers in camp", "Soldiers acclaim Bas in the southeast of the camp."],
    ["return", "scene", "Back at the fire", "The commander’s return to his fire reassures his officers."],
    ["invitation", "claim", "In half an hour", "The emissary announces the time of a meeting between camps. No one measures the ride by that appointment."],
    ["dycia", "past", "Dycians pressed", "After five years of conquest Aeleria pressed three thousand Dycians into service. The memory bears on Hamilcar’s auxiliaries."],
    ["handover", "scene", "Isaac takes command", "Bas entrusts the army to Isaac for the duration of the parley."],
  ]);
  sequence(1, "parley", "The parley", [
    ["south", "scene", "South road", "In late summer Bas and Hamilcar ride out on the south road."],
    ["greeting", "scene", "Bohdan’s son", "Hamilcar spots the Hetman five minutes before Bas does. The greeting gives Mykhailo’s father’s name."],
    ["grant", "claim", "Longinus’s grant", "Bas invokes the grant. Mykhailo denies that riding together bound him to it.", [], true],
    ["riverclaim", "past", "Free passage", "Mykhailo remembers going freely between the Salt Flats and the Pau."],
    ["refusal", "answer", "Terms refused", "Bas expects Aelerian settlers even if his army loses. Mykhailo rejects the offer. Settlement remains a prediction.", [], true],
    ["rideback", "scene", "The turn home", "As Bas turns towards camp Hamilcar makes a forecast of his own. The outcome remains open."],
  ]);
  sequence(1, "household", "The charge", [
    ["widow", "past", "Phocas’s widow", "The house still belongs to Eudokia. She kept it after her husband’s death."],
    ["breakfast", "scene", "Aunt and nephew", "Leon answers the greeting from behind his reading at breakfast. The words they use will follow them on the embassy."],
    ["narrow", "claim", "The limit of Calla’s city", "Calla knows the First in detail. At this point she has never gone below the Third.", ["keep"]],
    ["barrow", "answer", "The Barrow", "For Thistle the Fifth contracts to his neighbourhood. His familiar landmarks are the pumps, the harbour and the Points.", ["brick"]],
    ["fork", "scene", "Riders divide", "The pikes have taken a terrible toll, but Mykhailo still has a manoeuvre in reserve. Part of his force pins down Bas’s left.", ["pikes"]],
    ["fallen", "answer", "The Hetman falls", "The final charge kills Mykhailo. His confederation dies on the same field. Whether settlers occupy the fields remains a separate question.", ["scar"], true],
    ["stakes", "scene", "Away from the killing", "Theophilus is sick. Bas sends him to help Isaac, an order the younger man has to obey."],
    ["message", "claim", "News from the Senate", "A messenger salutes Bas and announces the source of the communication. Its contents are separate from the rider’s arrival."],
  ]);
  sequence(1, "levy", "The levy", [
    ["legion", "claim", "A new legion", "Reader Dad describes Bas’s new command. Later the Sentinel finds his force still below strength. The exchange about troop numbers calls the unit a thema.", ["recruits", "sentinel", "count"]],
    ["petition", "scene", "Prisca’s request", "A position for Galerius might satisfy her father. Eudokia helps Prisca put the request into words."],
    ["dowry", "answer", "Terms for the groom", "In private with Galerius, Eudokia urges him to stand firm with Andronikos about the dowry."],
    ["ball", "past", "A first ball", "The anniversary of the Founding recalls a childhood evening at her mother’s side for Calla.", ["festival"]],
    ["panic", "scene", "Blood on stage", "Down on the Fifth the festival brings the guilds to the piers. Children file up before a false Prime. When she is wounded the crowd panics.", ["piers", "pageant"], true],
    ["scarlet", "past", "Scarlet Fields", "Phocas had married Eudokia as a widower with a son. A lance at Scarlet Fields ended his promise of a return before winter.", ["prior"]],
    ["reserve", "claim", "Years of preparation", "While waiting for Konstantinos to come of age politically, Eudokia has been accumulating favours and placing allies."],
    ["indemnity", "past", "The price of Oscan", "The Conclave recalls demanding Oscan as the price of the Aelerian advance against Salucia twenty-five years before."],
    ["inspection", "scene", "A surprise descent", "The Prime and the Aubade are among the party that descends by water to inspect the administration of the Fifth.", ["junction", "lock"]],
    ["prints", "answer", "Marks of five fingers", "The marshal treats the prints as graffiti and cannot account for the events at the festival to his visitors’ satisfaction."],
    ["wedding", "scene", "An only child marries", "The senator celebrates his daughter’s marriage to Galerius. Eudokia notices the distance between Prisca’s position and Manuel’s.", ["only", "table"]],
    ["count", "claim", "A fifteenth thema", "The Sentinel’s question produces two figures. Aeleria counts fourteen themas, with a fifteenth contingent on filling the new ranks.", ["recruits"]],
  ]);
  sequence(1, "contest", "Who will lead?", [
    ["chaplain", "claim", "Edom’s open hand", "Edom calls himself first of his line and holds up a spread hand. He looks straight at Thistle during his appeal.", ["convert"]],
    ["break", "answer", "A coalition breaks", "Eudokia arranged a high priesthood for Andronikos to divide his bloc. News of Manuel’s defection and accusations about the marriage follow. The status of Oscan has become a rallying cry for war.", ["priest", "accusation", "patriots"]],
    ["judgment", "past", "Resembling Phocas", "The sight of Konstantinos recalls the father to both soldiers. Isaac remembers him from service. Bas hopes the son has better judgment.", ["memory"]],
    ["stairs", "scene", "Into the Fourth", "The guard greets Edom with extraordinary respect. Thistle climbs in his company but openly questions his motives.", ["slope", "dispute"]],
    ["challenge", "claim", "The Aubade accuses", "After argument over a Salucian mission, the Lord refuses to withdraw his words and accuses the Prime of letting danger grow.", ["protest", "hold"]],
    ["salucia", "answer", "No personal grievance", "The Salucians are to be the enemy. Bas, watching the bustle of the troops, feels little about them either way.", ["keg"]],
    ["permanence", "claim", "Will the Roost last?", "Calla insists the city will endure. Bulan fears an invasion would turn the First Rung’s privileges against her.", ["bulancase"]],
    ["duel", "scene", "The Prime’s sword falls", "The Aubade’s lance shatters her shield. Later Calla sees the broken breastbone and the sword falling from the Prime’s hand.", ["lances"], true],
    ["rite", "claim", "Does he consent?", "Edom asks whether the initiate agrees to join his brothers. Thistle has spent hours on his knees without food.", ["kneeling"]],
    ["oath", "answer", "Thistle becomes Pyre", "Edom elicits the old name. The initiate gives the new one and lifts five fingers. His companions acclaim him as the first book ends.", ["initiate"], true],
  ]);
  sequence(2, "seed", "Those Below", [
    ["watch", "past", "Seed’s injury", "Seed dates his eye injury to two and a half years before this encounter."],
    ["east", "claim", "Rumours of Pyre", "Near the docks Thistle leads the way east. Seed remembers reports of a leader called Pyre."],
    ["pump", "scene", "Water uphill", "The pumphouse lifts water from the bay."],
    ["opening", "scene", "The opening", "Thistle uncovers an opening. Seed, Dray and Quail follow him down."],
    ["chamber", "claim", "Five-Fingers", "In the chamber water rushes towards the bay. Thistle names the group he speaks for."],
    ["speech", "past", "An earlier life", "Thistle contrasts his old conduct with what he now intends."],
    ["names", "answer", "Pyre speaks", "Seed corrects Pyre to Thistle in his own mind. The narrator calls the speaker Pyre again.", [], true],
  ]);
  sequence(2, "front", "Salucia", [
    ["departure", "past", "Eighteen months", "Eudokia last saw her stepson leading the army north from the capital eighteen months ago."],
    ["consent", "past", "Six months waiting", "The army waited six months at the frontier for consent from the Roost. Winter imposed a separate delay."],
    ["bod", "answer", "A qualified victory", "The Salucians withdrew north from Bod’s Wake. The narrator qualifies the victory Eudokia’s publicists claim.", [], true],
    ["visit", "scene", "Outside Oscan", "Nearly four months after Bod’s Wake the army still faces Oscan. Konstantinos reports ten deaths from disease a day. The report gives no total."],
    ["peace", "claim", "A free city?", "Konstantinos reports a proposal. Eudokia doubts that peace would last."],
    ["senate", "past", "The Marcher revolt", "Two of three themas in the Senate vote come from the Marches. Eudokia recalls her part in the earlier revolt."],
    ["power", "answer", "Who commands?", "Eudokia promises glory while reserving power for herself."],
  ]);
  sequence(2, "quay", "Calla", [
    ["crossing", "scene", "Basalt walls", "In disguise Calla enters the Fifth Rung. Pipes run among the tenements."],
    ["lost", "answer", "The signs fail", "Calla remembers clocks on the First and Second. Below the Third she loses her bearings."],
    ["summons", "past", "The night before", "Calla recalls the Aubade’s commission the previous evening. The order to investigate came before the crossing.", [], true],
    ["quay", "scene", "Eastern quay", "Calla locates the quay at the eastern base and sees porters climbing with goods."],
  ]);
  sequence(2, "embassy", "Embassy and war", [
    ["platform", "scene", "The speaker on stage", "A password question precedes the meeting. Calla studies the man who retells his rebirth as Steadfast.", ["word", "listeners"]],
    ["ward", "past", "A cousin’s child", "Leon came into Eudokia’s household as a child following the death of a cousin. On the mission he is presented as her nephew.", ["protocol"]],
    ["office", "answer", "A new Prime", "Eudokia studies the Aubade in the company of other Eternals. He now holds the office his opponent defended.", ["arrival"]],
    ["honour", "claim", "An honoured envoy", "Eudokia praises Andronikos’s commitment to peace and describes him as a brother. The account of Manuel’s defection complicates that tribute."],
    ["capture", "past", "Oscan in ashes", "Two months after its capture the city is a shell. Fire, homelessness and disease have followed the fighting.", ["fire"]],
    ["orders", "scene", "Three themas for Oscan", "Orders for reinforcements name the Fifth, Eighth and Thirteenth. Isaac recognizes his old unit."],
    ["kindling", "scene", "Apple’s funeral", "Pyre casts a torch on his little brother’s funeral boat. He walks back to the tenement holding his mother’s hand.", ["funeral", "mourning", "home"]],
    ["draft", "scene", "Aelerian money", "Steadfast accepts a draft offered with the blessings of Aeleria. The financial support gives the embassy another purpose beyond the pursuit of peace."],
    ["cot", "answer", "Theophilus dies", "The cough dates from shortly after the battle at Actria. Bas folds the young man’s hands and sits beside the body.", ["actria", "delay"], true],
    ["orphan", "past", "The Thirteenth", "Bas never knew his father’s name. He pretended to forget his mother’s. Soldiers of the Thirteenth raised him after both died.", ["paternity"]],
    ["argument", "claim", "Pyre wants action", "The man who pledged submission to Edom now urges an unremitting assault.", ["submission"]],
    ["danger", "scene", "Blood on the flowers", "Leon collapses. Calla remains standing. The Aubade asks twice whether she is safe and promises to send help.", ["flirt", "rescue"]],
    ["lesson", "past", "Before letters", "Calla’s father made her learn a list of names before she could read. Seven generations of service underpin the argument she puts to Aurelia.", ["fealty", "enemy"]],
    ["quarters", "scene", "Secret quarters", "A scout of Pyre’s has guided a detachment of soldiers through the plantations. They slip through the gates into quarters on the Fifth.", ["scouts"]],
    ["questions", "claim", "Has Pyre killed an Other?", "Hamilcar relays the Caracal’s question. Pyre confirms it. He describes the Roost as a cage and the Aelerians as liberators.", ["cage"]],
    ["collapse", "answer", "Nothing left to save", "Leon seeks out Steadfast as the person to approach in a crisis and finds him close to panic. Calla later takes shelter behind a locked door.", ["plea", "shelter"]],
  ]);
  sequence(2, "revolt", "The revolt", [
    ["continuity", "past", "Seven generations", "Calla recalls the service of her family and her own expectation of an eighth generation of seneschals.", ["speechstart", "officepast"]],
    ["proposal", "claim", "A shared city", "Calla proposes a city where the two species contribute to a common future. She can almost see it as she finishes speaking.", ["vision"]],
    ["blow", "answer", "Calla dies", "Calla dies envisioning freedom. She never learns that the first blow came from the Prime. Whether he meant to spare her suffering remains open.", ["killer"], true],
    ["pulse", "scene", "A shock down the city", "A pulse travels from the Source to the gates. Crockery rattles off the walls of mansions on the Second and the foundations of tenements shake."],
    ["meeting", "scene", "Pyre meets Eudokia", "Pyre leaves the Fourth with Dead Pigeons and reaches Eudokia’s mansion high on the Second. He had expected another member of the party.", ["upslope"]],
    ["disillusion", "claim", "Who taught men to kill?", "Pyre hears a challenge to the promise of liberation. Will destroying the Eternal end the human capacity for violence?"],
    ["fame", "answer", "A victory in legend", "The battle becomes a legend within hours. The account counts five Aelerians lost for every Other killed. Konstantinos gives up his own tent for the wounded.", ["price", "canvas"]],
    ["watchfall", "scene", "Steadfast dies", "Pyre finds the speaker from the meeting outside Edom’s cell. He kills him and enters the room overlooking the Third.", ["backstairs", "cell"]],
    ["rival", "claim", "An accusation of betrayal", "Pyre accuses Edom of selling him to the enemy for fear of losing his ascendancy. Steadfast’s blood is still on the sword.", ["blade"]],
    ["edomfall", "answer", "The first morning", "Edom dies within reach of Pyre. The dawn through the window looks much like the days that preceded the promised new age.", [], true],
  ]);
  sequence(2, "end", "Chapters 42–43", [
    ["unburied", "past", "Isaac remembered", "The condolences offered by Konstantinos acquire a physical setting. Isaac’s body lies nearby and has yet to be buried.", ["loss"]],
    ["pursuit", "scene", "The Prime’s standard", "The Eternal charge breaks the ranks. Bas rides towards the great standard and sights a small white pennant below it.", ["charge", "pennant"]],
    ["axe", "claim", "An apparent kill", "An Eternal wielding an axe brings Bas down and turns to another soldier, convinced the wound is fatal."],
    ["retort", "answer", "Bas strikes back", "The wounded soldier outlives the opponent who turned away. Even with a broken sword Bas makes another effort to rise.", ["fragment"]],
    ["einnes", "scene", "Einnes", "On his knees, breathing his last, Bas repeats a name that belongs both to his mother and to the sword broken in his hand.", ["mothername"], true],
    ["refuge", "scene", "Out of sanctuary", "Eudokia leaves the shelter offered by the Five-Fingers. There is no guard at the gate to the First.", ["unguarded"]],
    ["absence", "past", "The missing nephew", "Leon walked out of the garden weeping the previous morning. Eudokia imagines several possibilities. Even alive, she thinks, he would never return.", ["reckoning"]],
    ["cliffs", "scene", "Cliffs of Silence", "The Conclave holds no appeal for her. She walks forty minutes to the far corner of the First and finds the remaining Eternal at the cliffs.", ["avoid", "north", "remnant", "cane"]],
    ["fall", "scene", "A line of figures", "In elaborate dress, one after another the figures fall from the cliff. Eudokia watches the white foam in the sea below.", ["robes", "extinction", "foam"], true],
    ["throne", "answer", "The empty throne", "No one remains to dispute Eudokia’s triumph. The final sentence brings the title back as an image of victory without an heir.", [], true],
  ]);
  function connect(from, to, kind, label, note) {
    links.push({ from, to, kind, label, shortLabel: label, note, books: [titles[evidence[from].volume - 1]],
      locator: [evidence[from].locator, evidence[to].locator].join(" · "), refs: refs(from, to) });
  }
  connect("invitation", "south", "causal", "Appointment", "The invitation brings Bas out onto the plain.");
  connect("grant", "refusal", "causal", "His answer", "Mykhailo rejects the terms Bas offers.");
  connect("east", "names", "foreshadow", "Pyre again", "The name Seed recalls at the docks returns in the chamber.");
  connect("visit", "departure", "retrograde", "Eighteen months back", "Count back from the visit to the departure. The wait at the frontier falls inside the interval.");
  connect("summons", "crossing", "causal", "The Prime sends her", "The commission explains the disguised visit, although the reader learns of it later.");

  connect("petition", "wedding", "causal", "Consent", "The request for help precedes a negotiation over money and the marriage it enables.");
  connect("challenge", "duel", "causal", "Contest", "The two who accuse each other before the Conclave meet on the field.");
  connect("chaplain", "oath", "foreshadow", "Five fingers", "Thistle adopts the same gesture and style of naming that Edom used at his sermon.");
  connect("argument", "rival", "foreshadow", "The breach", "The earlier disagreement over tactics becomes a charge of betrayal.");
  connect("einnes", "orphan", "retrograde", "Mother’s name", "The name Bas pretended to forget is the one he speaks as he dies.");
  connect("cliffs", "fall", "causal", "At the edge", "The walk brings Eudokia to a place from which she can see the last procession.");

  const chronology = {
    basis: "PT numbers order the selected Hodder e-book passages. A separate review supplies the bridge from the Senate message to the levy. Thematically related incidents on different fronts need not be simultaneous.",
    uncertainty: "The timeline joins the books in reading order without assigning a length to the gap. Seed, Eudokia and Calla have separate clocks. Six months waiting and nearly four months since Bod’s Wake fall within the eighteen months since departure.",
    travel: "Read from the basalt walls to Calla’s memory of the night before. The commission explains why she is already on the Fifth.",
    refs: refs("grant", "refusal", "legion", "names", "departure", "visit", "crossing", "summons") };
  // A timeline cites every event globally. Only sources for the selected
  // tours belong to the routes in the volume navigator.
  const keyBySource = new Map(Object.entries(evidence).map(([key, value]) => [value.url, key]));
  function tour(volume, name, ids, note) {
    const prefix = "read-" + ids[0];
    const rows = ids.map(id => {
      const event = events.find(e => e.id === id);
      const keys = event.refs.map(i => keyBySource.get(sheet.sources[i]));
      return [prefix + "/" + id, event.name, event.track === "past" ? "Recollection" : event.date, keys, event.note];
    });
    route(volume, name, "Passages in reading order", note, rows);
  }
  tour(1, "The Western Army", ["river", "rout", "wake", "deputy", "city", "birth", "rounds", "return", "invitation", "dycia", "handover"],
    "Prologue and chapter 1 · PT7–17. From the prologue’s rout the view shifts to a busy camp. The messenger returns to the camp and Bas leaves his deputy in charge.");
  tour(1, "Bas and Mykhailo", ["handover", "south", "greeting", "grant", "riverclaim", "refusal", "rideback"],
    "Chapter 1 · PT17–23. The two men give different accounts of the past before Mykhailo refuses.");
  tour(2, "Seed", ["watch", "east", "pump", "opening", "chamber", "speech", "names"], "Chapter 1 · PT8–14. Pyre’s name returns when the man Seed knows as Thistle speaks.");
  tour(2, "Eudokia", ["departure", "consent", "bod", "visit", "peace", "senate", "power"], "Chapter 2 · PT15–19. Eudokia’s visit frames the recollection of a long campaign.");
  tour(2, "Calla", ["crossing", "lost", "summons", "quay"], "Chapter 3 · PT20–22. The preceding evening comes back to Calla after the crossing.");
  tour(1, "A disintegrating alliance", ["widow", "breakfast", "petition", "dowry", "scarlet", "reserve", "wedding", "break"],
    "A family history interrupted by war gives Eudokia the time and allies to intervene in another marriage.");
  tour(1, "Two rulers", ["narrow", "ball", "indemnity", "inspection", "prints", "challenge", "permanence", "duel"],
    "Calla’s education on the crest prepares her to hear an argument about who is protecting the city.");
  tour(1, "First of his line", ["barrow", "panic", "chaplain", "stairs", "rite", "oath"],
    "The Fifth Rung’s public festival and Edom’s private ceremony give Thistle two radically different experiences of belonging.");
  tour(1, "A second campaign", ["fork", "fallen", "stakes", "message", "legion", "count", "judgment", "salucia"],
    "The defeat of Mykhailo frees the narrative to turn to recruitment and the prospect of a war against Salucia.");
  tour(2, "Calla’s last appeal", ["platform", "office", "danger", "lesson", "continuity", "proposal", "blow", "pulse"],
    "The seneschal who went to hear a speaker becomes one herself. Her last appeal asks two species to build a city together.");
  tour(2, "Pyre and the chaplain", ["kindling", "draft", "argument", "questions", "collapse", "meeting", "disillusion", "watchfall", "rival", "edomfall"],
    "Follow Steadfast’s changing fortunes and the growing breach between the initiate and his teacher.");
  tour(2, "The cost of war", ["capture", "orders", "cot", "orphan", "quarters", "fame", "unburied", "pursuit", "axe", "retort", "einnes"],
    "Bas loses comrades and eventually his own life. The name of the blade returns him to a childhood among soldiers.");
  tour(2, "The victor walks alone", ["ward", "honour", "draft", "meeting", "refuge", "absence", "cliffs", "fall", "throne"],
    "The embassy takes Leon to the Roost. At the cliffs the scale of Eudokia’s victory is set against his absence.");
  return { ...sheet, geography: { chart: "timeline", archetype: "chronicle", cartouche: [290, 36],
    calendar: "Passages in reading order", chronology, tracks, eras, events, links,
    scale: { unit: "passage", xLeft: 160, xRight: 1368, breakGap: 16, segments }, axis: { ticks } } };
}

// The branching lines distinguish descent from a title bestowed in a
// ceremony. Coordinates are specified together with the cards because
// political and household connections run between several pedigrees.
function kin() {
  const { sheet, cite, refs, route } = view("-kin", "Kinship and command",
    "Who can hand down an office? Bohdan’s son earns his following, Phocas’s heir has to live up to a name and Calla learns a household tradition before she can read. A marriage can split a voting bloc. Thistle can even start a line by changing his name. Follow the family tours across the two books. The heights separate generations within each family only.");
  sheet.books[0].limits += " The earlier wife of Phocas is unnamed in the passage about Konstantinos. The Prime who faces the Aubade has a separate card from her successor.";
  sheet.books[1].limits += " The stepson and nephew descriptions of Konstantinos both stand. The former explains his position in the marriage history. Neither fixes the degree of any other relationship. Reactor quotes the warning on page 276 without a secure rung or campaign date.";
  const houses = [
    ["march", "Bohdan’s family", "#97522e"], ["aurelia", "Aurelia", "#833746"],
    ["senate", "Andronikos’s household", "#684981"], ["keep", "Red Keep household", "#156869"],
    ["barrow", "Barrow household", "#805722"],
  ].map(([id, name, color]) => ({ id, name, color }));
  const nodes = [], edges = [], unions = [];
  function person(id, x, y, name, epithet, house, keys, note, extra) {
    nodes.push({ id, at: [x, y], name, epithet, house: house || undefined, ...cite(...keys), note,
      major: true, size: 17, w: 151, h: 58, ...extra });
  }
  person("bohdan", 106, 176, "Bohdan", "Named in greeting", "march", ["greeting", "earned"],
    "The greeting on the plain preserves his name as Mykhailo’s father. The account of how Marchers choose leaders gives no reason to make Bohdan a previous Hetman.", { w: 137, generation: 0 });
  person("isaac", 252, 431, "Isaac", "Deputy", null, ["deputy", "handover", "memory", "unburied"],
    "Isaac takes responsibility for the army during the parley and can still remember Phocas from the ranks of the Thirteenth. On the eve of the last charge his body lies unburied.", { w: 117 });
  person("ranker", 389, 176, "A hoplitai", "Name unknown", null, ["paternity", "orphan"],
    "Bas never learned his father’s name. Both parents died while he was young. The men of the Thirteenth took over his upbringing.", { w: 117 });
  person("einnes", 252, 176, "Einnes", "Bas’s mother", null, ["einnes", "mothername", "orphan"],
    "The dying general speaks a name shared by his mother and the broken sword he still holds. The name comes three times before the account turns to Eudokia.", { w: 125 });
  person("hetman", 126, 307, "Mykhailo", "Hetman", "march", ["greeting", "earned", "refusal", "fork", "fallen"],
    "Bohdan’s son has led the Marchers for thirty years. He refuses Bas’s terms, divides his mounted force and dies in the charge that ends his confederation.", { solid: true, generation: 1 });
  person("bas", 346, 307, "Bas Alyates", "Western Army", null, ["grant", "handover", "judgment", "pursuit", "einnes"],
    "Bas leaves the army to Isaac for a parley and later trains men under the eye of Phocas’s son. His final ride is towards the Prime’s standard. As his light fails he speaks the name Einnes.",
    { solid: true, aliases: ["Caracal"], forms: [{ name: "Caracal", kind: "title", context: "Konstantinos praises his ability to train recruits", refs: refs("training") }] });
  person("hamilcar", 106, 431, "Hamilcar", "Dycian rider", null, ["dycia", "south", "greeting", "keg"],
    "Hamilcar rides with Bas and sights the Hetman first. The choice of an auxiliary for this meeting matters in light of the earlier forced levy from Dycia.", { w: 137 });
  person("theophilus", 394, 431, "Theophilus", "Opos line", null, ["birth", "scar", "stakes", "opos", "cot"],
    "The young man who welcomes his first battle comes out of the Western Reaches scarred. Bas sends him to Isaac. Later Eudokia names his family and he nods in acknowledgment. Bas closes his eyes after his death.", { w: 136 });

  person("first", 527, 176, "Earlier wife", "Phocas’s late wife", "aurelia", ["prior", "parentage"],
    "Phocas was a widower when Eudokia was twenty. Konstantinos was already born of the earlier marriage. His mother’s name is absent from this recollection.");
  person("phocas", 710, 176, "Phocas", "The Beloved", "aurelia", ["parentage", "prior", "widow", "scarlet", "judgment"],
    "Phocas brought a son to the marriage with Eudokia. A lance killed him at Scarlet Fields in the Seventh Other War. Eudokia remembers him with affection. Bas has grave doubts about his judgment.");
  person("eudokia", 901, 176, "Eudokia", "Revered Mother", "aurelia",
    ["widow", "reserve", "priest", "power", "departure", "peace", "senate", "warning", "reckoning", "throne"],
    "Phocas’s widow promotes Konstantinos and plays on Andronikos’s ambitions. She reserves power for herself before Oscan, warns Calla and reaches the cliffs without Leon. The closing image leaves her supremacy without a successor.",
    { solid: true, aliases: ["Eudokia Aurelia"] });
  person("general", 618, 327, "Konstantinos Aurelia", "Gentleman Lion", "aurelia",
    ["prior", "intercept", "judgment", "departure", "peace", "senate", "visit", "fame", "canvas"],
    "Phocas’s son by his previous wife is Eudokia’s stepson on PT15 and PT17 of Those Below and her nephew on PT18. His public reputation swells while the wounded need even the commander’s tent.", { w: 224, solid: true });
  person("leon", 884, 423, "Leon", "Ward and nephew", "aurelia", ["breakfast", "ward", "education", "protocol", "shelter", "absence", "reckoning"],
    "He entered Eudokia’s household on the death of a cousin of hers, his parent. The two use aunt and nephew over breakfast. He offers Calla shelter. His disappearance leaves Eudokia imagining incompatible outcomes.");
  person("father", 1083, 176, "Calla’s father", "First teacher", "keep", ["lesson", "officepast"],
    "He set Calla to learn the names of those her family served before she could read or reckon. Her speech imagines an heir following a mother and grandfather in office.");
  person("mother", 1273, 176, "Calla’s mother", "At the ball", "keep", ["ball"],
    "Calla remembers holding her mother’s hand on the first evening she was old enough to attend the ball. This memory alone does not assign her mother the seneschal’s office.");
  person("calla", 1168, 307, "Calla", "Chief seneschal", "keep", ["ball", "summons", "warning", "lesson", "fealty", "continuity", "speechstart", "proposal", "blow"],
    "Eudokia’s interlocutor has served the Aubade since childhood. She invokes seven generations of loyalty and imagines an eighth even as she asks for a different relationship between the species. She dies with the vision of a shared city before her.", { solid: true });
  person("bulan", 1268, 432, "Bulan", "Warns Calla", null, ["courtship", "bulancase", "permanence", "kiss"],
    "Bulan addresses Calla by her household at their meeting. Later he fears precisely that association will mark her for attack. Their kiss leaves their disagreement unresolved.");
  person("aubade", 1051, 566, "The Aubade", "Lord of the Red Keep", "keep", ["challenge", "lances", "duel", "summons", "office", "rescue", "killer"],
    "He opposes the incumbent over the danger to the city. By the investigation on the Fifth he holds her office. He intervenes when Calla and Leon are attacked. After her speech he himself delivers the first blow. His motive remains uncertain.",
    { w: 172, forms: [{ name: "Prime", kind: "title", context: "His office after the contest with the earlier Prime", refs: refs("office") }] });
  person("incumbent", 1268, 566, "Earlier Prime", "Faces the Aubade", null, ["inspection", "hold", "lances", "duel"],
    "She joins the inspection of the Fifth Rung, later insists that the Lord withdraw his remarks and meets him in combat. Calla sees her drop her sword with a broken breastbone.");

  person("senator", 127, 615, "Andronikos", "Senator", "senate", ["only", "daughter", "humiliation", "priest", "break", "honour"],
    "The wedding of his only child is meant to celebrate the future of his family. The joke at Manuel’s expense and a priesthood Eudokia has helped secure instead throw his political future into doubt.");
  person("manuel", 344, 615, "Manuel", "A former ally", null, ["persuasion", "table", "humiliation", "break"],
    "Konstantinos talks war with him. At the wedding he sits a long way from the happy bride and takes the brunt of the senator’s joke. News of his defection reaches Andronikos.");
  person("prisca", 127, 776, "Prisca", "Only child", "senate", ["petition", "only", "daughter", "table", "wedding"],
    "She wants an office for Galerius that would make her father accept him. The wedding puts her in the place of honour. Eudokia measures the distance down the table to Manuel.");
  person("galerius", 344, 776, "Galerius", "Bridegroom", "senate", ["petition", "dowry", "wedding"],
    "In conversation with Galerius, Eudokia turns from the bride’s attractions to her dowry. A few hours into his marriage even the presence of his wife’s attendants tests his attention.");

  person("ma", 539, 617, "Thistle’s mother", "In the tenement", "barrow", ["coop", "sisters", "parting", "guard"],
    "Her son leaves her in tears to attend to his work. As Pyre he will post two watchers elsewhere in the building to protect her without her knowledge.", { w: 164 });
  person("children", 539, 824, "Thistle’s siblings", "Granite, Apple and sisters", "barrow", ["sisters", "coop", "granite", "elder", "illness", "mourning", "kindling"],
    "Rhythm introduces Thistle as Granite’s younger brother. The three sisters are Thyme, Shrub and Ivy. Apple’s cough drives Thistle to the roof. Later it is Pyre who casts the torch onto his little brother’s funeral boat.", { w: 179, aliases: ["Thyme", "Shrub", "Ivy", "Granite", "Apple"] });
  person("edom", 762, 618, "Edom", "Five-Fingers chaplain", null, ["chaplain", "initiate", "submission", "argument", "rival", "edomfall"],
    "Edom presents himself as first in a line and conducts the rite in which Thistle takes a new name. The man who once called him Father later accuses him of selling a rival to the enemy. Edom dies in his presence.", { w: 163 });
  person("thistle", 762, 786, "Thistle", "Pyre · Five-Fingers", "barrow", ["parting", "medicine", "oath", "names", "chamber", "guard", "rival"],
    "The boy who leaves his mother takes the name Pyre with five fingers raised. Seed’s correction in the chamber preserves his old identity. The new name binds him to a preacher whom he comes to distrust.",
    { solid: true, aliases: ["Pyre"], forms: [{ name: "Pyre", kind: "alias", context: "Name chosen at the close of Those Above and heard in the chamber of Those Below", refs: refs("oath", "names") }] });
  person("steadfast", 965, 692, "Steadfast", "Speaker and guard", null, ["platform", "draft", "plea", "backstairs", "watchfall"],
    "Calla sees him speak. He takes the Aelerian draft and later faces Leon’s appeal for help. Pyre finds him on guard before Edom’s room and kills him.");
  person("seed", 1048, 821, "Seed", "Recognizes Thistle", null, ["watch", "east", "names", "opening"],
    "Seed follows a former enemy underground. The name Pyre first comes to him as rumour. The man before him asks how long Seed will keep his own name.");
  for (const [id, y, name] of [["dray", 743, "Dray"], ["quail", 891, "Quail"]])
    person(id, 1268, y, name, "With Seed", null, ["opening"], name + " follows Thistle below with Seed.");

  function tie(from, to, kind, label, key, extra) {
    edges.push({ from, to, kind, label, note: evidence[key].locator + " · " + label, pinLabel: true, ...extra });
  }
  function marriage(id, a, b, x, y, key, note, extra) {
    unions.push({ id, partners: [a, b], kind: "marriage", at: [x, y], note: evidence[key].locator + " · " + note, ...extra });
  }
  marriage("previous", "first", "phocas", 618, 176, "prior", "The earlier union gives Konstantinos his place in the family.", { children: ["general"], busY: 249 });
  marriage("second", "phocas", "eudokia", 805, 176, "widow", "After Phocas dies Eudokia keeps the house.");
  marriage("match", "prisca", "galerius", 235, 776, "wedding", "Andronikos celebrates his only child’s marriage on his country estate.");
  tie("bohdan", "hetman", "parent", "father", "greeting");
  tie("ranker", "bas", "parent", "father", "paternity");
  tie("einnes", "bas", "parent", "mother", "mothername");
  tie("bas", "hetman", "bond", "offers terms", "grant");
  tie("isaac", "bas", "bond", "deputy", "deputy");
  tie("hamilcar", "bas", "bond", "accompanies", "handover");
  tie("bas", "theophilus", "bond", "orders", "stakes");
  tie("eudokia", "general", "kin", "stepson", "departure", { via: [[750, 234]], pinLabel: false });
  tie("eudokia", "general", "kin", "nephew", "senate", { via: [[819, 320]], pinLabel: false, dotted: true });
  tie("eudokia", "leon", "foster", "raises", "ward", { via: [[910, 311]] });
  tie("eudokia", "calla", "bond", "warns · p. 276", "warning");
  tie("aubade", "calla", "bond", "commissions", "summons");
  tie("father", "calla", "parent", "father", "lesson");
  tie("mother", "calla", "parent", "mother", "ball");
  tie("bulan", "calla", "bond", "warns", "permanence");
  tie("leon", "calla", "bond", "shelters", "shelter");
  tie("incumbent", "aubade", "substitution", "office", "office");
  tie("senator", "prisca", "parent", "father", "only");
  tie("senator", "manuel", "bond", "split", "break");
  tie("ma", "thistle", "parent", "mother", "parting");
  tie("ma", "children", "parent", "mother", "sisters");
  tie("edom", "thistle", "bond", "initiates", "initiate", { via: [[818, 700]] });
  tie("edom", "steadfast", "bond", "guard", "backstairs");
  tie("thistle", "steadfast", "bond", "kills", "watchfall");
  tie("seed", "thistle", "bond", "recognizes", "names", { via: [[905, 823]] });
  tie("dray", "seed", "bond", "accompanies", "opening");
  tie("quail", "seed", "bond", "accompanies", "opening");

  function line(volume, id, name, time, note, entries) {
    route(volume, name, time, note, entries.map(([who, label, keys, detail]) => {
      const person = nodes.find(n => n.id === who);
      person.refs = unique([...person.refs, ...refs(...keys)]);
      return [id + "/" + who, person.name, label, keys, detail];
    }));
  }
  line(1, "marchers", "The right to lead", "PT17–103", "Trace the challenge to Aelerian rule from the camp to the human cost of the charge.", [
    ["isaac", "A temporary successor", ["handover"], "A reliable deputy remains behind in case the truce fails. Bas has made provision for his own absence."],
    ["hamilcar", "A conquered ally", ["dycia", "south"], "The rider who accompanies Bas represents men impressed after a five-year conquest."],
    ["bohdan", "A father’s name", ["greeting"], "The opening salute identifies the opposing leader by descent."],
    ["hetman", "A following earned", ["earned", "refusal", "fork"], "Thirty years at the head of the Marchers count for more than birth. Mykhailo stakes that authority on resistance and a divided attack."],
    ["bas", "An army survives its leader’s risk", ["pikes", "fallen"], "The pikes hold. The final charge kills the Hetman and dissolves his confederation."],
    ["theophilus", "War after victory", ["scar", "stakes"], "The young officer bears the scar of his first battle. Bas sends him away from the slaughter to find Isaac."],
  ]);
  line(1, "aurelia", "The son Phocas leaves", "PT27–281", "A marriage into an old family gives Eudokia a stepson. Men who knew his father disagree about the worth of that inheritance.", [
    ["first", "A child of an earlier marriage", ["prior"], "The widower already has young Konstantinos when Eudokia enters the story of his family."],
    ["phocas", "The lost commander", ["parentage", "scarlet"], "The great charge at Scarlet Fields leaves the boy with a famous name and no living father."],
    ["eudokia", "Years of preparation", ["likeness", "reserve"], "The resemblance catches her breath. The older woman has spent the intervening years building support for his advancement."],
    ["general", "An audience for the son", ["persuasion", "training"], "Konstantinos argues the case for the pirate war before Manuel and later praises the training of the new recruits."],
    ["isaac", "A soldier remembers", ["memory"], "Isaac can claim a limited acquaintance with the father when he meets the son."],
    ["bas", "The risk of resemblance", ["judgment"], "In Bas’s assessment confidence and physique have come down intact. He hopes folly has skipped a generation."],
  ]);
  line(1, "match", "The price of a marriage", "PT111–272", "Track a petition for marriage through the wedding to the collapse of an alliance.", [
    ["prisca", "An office might persuade him", ["petition"], "Prisca hopes to secure her father’s consent by finding an official position for the man she loves."],
    ["eudokia", "The intermediary", ["intercept", "dowry"], "Eudokia crosses from her stepson to the prospective groom. The conversation she engineers concerns money."],
    ["galerius", "The successful suitor", ["wedding", "daughter"], "He sits beside his new wife on a night when Andronikos can celebrate a future for his house."],
    ["manuel", "The cost of the joke", ["table", "humiliation"], "The seating places Manuel far from the bride. He is conspicuously absent from the laughter at his expense."],
    ["senator", "The father suspects a design", ["priest", "break", "accusation"], "The high priest has lost an ally. He asks how far back Eudokia’s planning goes, all the way to his daughter’s match."],
  ]);
  line(1, "prime", "A succession at the summit", "PT121–374", "A child’s memory of the ball leads into two disputes about the survival of the Roost.", [
    ["mother", "Admission to the ball", ["ball"], "Calla once needed a guiding hand to see the festivities of the First."],
    ["calla", "A household name", ["courtship", "crest"], "Bulan addresses her by the name of the Keep. Serving the Eternal gives a human a place on the crest."],
    ["bulan", "A dangerous distinction", ["bulancase", "permanence"], "Bulan predicts that the same privileges will expose her if the inhabitants below join the Aelerians."],
    ["aubade", "The challenger", ["challenge", "lances"], "He charges the incumbent with neglecting threats to the city. His lance breaks her shield."],
    ["incumbent", "The fallen sword", ["duel"], "Calla sees blood on the breastplate and the weapon fall from the Prime’s hand. The sequel identifies her successor."],
  ]);
  line(2, "house", "The education of Leon", "PT51–271", "The embassy takes a relative into danger. The boy she once took in is now able to extend protection to another.", [
    ["eudokia", "A place in the delegation", ["ward", "education"], "She includes the son of a dead cousin in the embassy for his education and because she enjoys his company."],
    ["leon", "Introduced as nephew", ["protocol", "flirt"], "The formal greeting uses the title familiar from home. Leon finds time to tease Calla over an evening together."],
    ["aubade", "Intervention", ["danger", "rescue"], "Leon collapses amid blood and flowers. The Prime demands to know whether Calla is safe."],
    ["steadfast", "A failed recourse", ["plea", "collapse"], "Leon had looked to this man in case of disaster. Even Steadfast has lost faith in the plan."],
    ["calla", "Behind a locked door", ["shelter"], "Later Leon himself is able to offer a small measure of protection in his rooms."],
  ]);
  line(2, "line", "Who may call himself Father?", "PT8–312", "Household obligations and the chosen kinship of the Five-Fingers pull Pyre in different directions.", [
    ["seed", "An old name persists", ["east", "names"], "Seed has heard the public name Pyre, but privately insists on Thistle."],
    ["children", "His little brother", ["funeral", "mourning", "kindling", "home"], "Pyre throws the torch on Apple’s funeral boat. On the short walk home he holds his mother’s hand."],
    ["ma", "A secret guard", ["guard"], "The new leader’s resources extend to two watchers for the mother who still lives in a tenement."],
    ["thistle", "From submission to dissent", ["submission", "argument"], "Pyre promises obedience to the man he calls Father, then argues for action when his superior would hold back."],
    ["steadfast", "Across the threshold", ["backstairs", "watchfall"], "Pyre takes the back stairs and cuts down the man posted outside the chaplain’s cell."],
    ["edom", "A rival for command", ["rival", "edomfall"], "Pyre accuses his mentor of fearing displacement. The encounter ends with Edom’s death as the new day begins."],
  ]);
  line(2, "service", "A seneschal’s inheritance", "PT21–292", "The authority Calla invokes has two histories, her family’s service and a change of Prime.", [
    ["aubade", "A new Prime", ["summons", "office"], "The lord who commissions the disguised visit now holds the office once contested in the Conclave."],
    ["eudokia", "Allegiance questioned", ["fealty", "enemy"], "Before Aurelia, the speaker equates the interests of the Prime with her own."],
    ["father", "An oral pedigree", ["lesson"], "The first lesson given by her father was to master a list of names before learning letters or numbers."],
    ["calla", "A possible eighth generation", ["speechstart", "continuity", "officepast", "proposal", "blow", "killer"], "Calla imagines someone succeeding her as she succeeded earlier generations. Her appeal for a city shared by the two species would change the conditions of that service. The Prime delivers the fatal blow."],
  ]);
  line(2, "command", "The lion and the Caracal", "PT15–320", "Follow the difference between prestige at home and survival in the field.", [
    ["eudokia", "A division of rewards", ["power"], "She concedes military glory to her stepson while keeping authority in her own hands."],
    ["general", "Public triumph", ["fame", "price", "canvas"], "The battle quickly enters legend. Its cost is visible in the requisition of even the general’s tent for those needing treatment."],
    ["isaac", "The missing deputy", ["loss", "unburied"], "The general offers condolences for the adjutant. The narrative later returns to Isaac lying unburied."],
    ["bas", "Last charge", ["pursuit", "fragment", "einnes"], "Bas rides towards the Prime’s standard. He rises with a broken sword and finally sinks to his knees."],
    ["einnes", "A name survives", ["mothername"], "His last word belongs to his mother. It also names what remains of the weapon in his hands."],
  ]);

  const text = (x, y, words, size, italic = false) => ({ text: words, at: [x, y], size, italic });
  const rule = (x, y, width) => ({ path: "M" + x + " " + y + "H" + (x + width), stroke: "trim", weight: 1.3 });
  function vignette(name, keys, note, ...marks) {
    return { name, ...cite(...keys), note, marks: marks.flat(Infinity) };
  }
  function silhouette(part) {
    return part.structures.map(({ points }) => ({ fill: "pen",
      path: "M" + points.map(p => p.map(K.round).join(" ")).join("L") + "Z" }));
  }
  const vignettes = [
    vignette("The greeting", ["greeting", "earned", "fallen"], "The greeting identifies a father. The power to lead has to be earned.",
      text(233, 116, "The Western Reaches", 25), rule(46, 488, 390),
      silhouette(F.rider(114, 920, { scale: 2.4 })), silhouette(F.rider(350, 920, { scale: 2.4, flip: true })),
      text(232, 874, "From a match", 21, true), text(232, 902, "to a split", 21, true), rule(60, 922, 343)),
    vignette("Two kin terms", ["prior", "departure", "peace", "senate", "power"], "The earlier marriage accounts for the stepson. The description changes during the conversation outside Oscan.",
      text(718, 116, "Two marriages", 25), text(723, 227, "stepson", 19, true), text(783, 345, "nephew", 19, true),
      text(614, 437, "The army at Oscan", 21, true),
      K.times(4, i => silhouette(B.tent(519 + 64 * i, 410, { w: 52, h: 38, stripe: brass })).map((m, j) => j ? { ...m, fill: "paper" } : m))),
    vignette("The warning", ["warning", "summons", "lesson", "continuity"], "Eudokia speaks directly to Calla in the reported warning. Elsewhere Calla defends her family’s record of service.",
      text(1177, 116, "A family in service", 25), rule(462, 488, 587), rule(1160, 488, 182)),
    vignette("Two names", ["chaplain", "initiate", "oath", "names", "rival"], "The gesture that accompanies Pyre’s new name was already Edom’s. The language of descent survives even their rivalry.",
      text(236, 542, "A senator’s wedding feast", 24), text(648, 542, "A name of his own", 24),
      text(1157, 659, "Who follows Pyre?", 22, true), text(757, 897, "One speaker, two names", 22, true),
      text(756, 926, "Those Above · PT377   /   Those Below · PT14", 16)),
  ];
  return { ...sheet, geography: { chart: "genealogy", subtitle: "The Empty Throne · Kin and service",
    cartouche: [700, 48], houses, nodes, edges, unions, vignettes } };
}

if (require.main === module) {
  const dir = process.argv[2] || path.resolve(__dirname, "../../data");
  for (const author of [section, chronology, kin, claims]) {
    const sheet = author();
    const { spec, bytes, limit } = writeSheet(path.join(dir, sheet.id), sheet);
    if (bytes > limit) throw Error(spec + " exceeds the plate limit");
    console.log(spec, bytes, "bytes");
  }
}
