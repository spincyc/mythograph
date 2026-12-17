// Run from the root with node tools/generators/faerie-queene.js [data/<view-id>].
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { tree, bands, regions } = require("../kit/tree");
const { writeSheet } = require("../kit/write");

const group = "faerie-queene", title = "The Faerie Queene";
const standard = "https://standardebooks.org/ebooks/edmund-spenser/the-faerie-queene/text/single-page#canto-";
const early = "https://en.wikisource.org/wiki/The_Faerie_Queene_(1590/1596)/Books_1_to_3_(1590)/Book_III/Canto_";
const sources = [
  standard + "3-11", standard + "3-12", early + "XII#pageindex_590", standard + "4-1",
  early + "XI", early + "XII", standard + "3-6", standard + "4-6", standard + "4-7",
];
const unique = a => [...new Set(a)];
function view(suffix, name, note, limits, bibliography, geography, routes, other) {
  return {
    id: group + suffix, companion: group, title, name, author: "Edmund Spenser", category: "Literary & historical",
    preview: [0, 0, 1400, 960], note, sources: bibliography, geography,
    books: [{ title, sources: bibliography, limits, routes }], ...other,
  };
}

// A visit, a point on the story curve and a reading on the two endings
// can all open on the same stanza. Keep the witness with the scene.
const evidence = {};
function passage(id, name, locator, refs, note) {
  evidence[id] = { id, name, locator, refs, note };
}
passage("twins", "The twins", "III.vi.4–5", [6],
  "The narrator goes back to the birth of Chrysogonee’s daughters. The younger twin Amoretta is the Amoret whom Britomart will rescue.");
passage("report", "A dungeon in the telling", "III.xi.16–17", [0],
  "Scudamour describes Amoret’s imprisonment. His account gives Britomart a reason to enter. She has yet to see where the enchanter holds Amoret.");
passage("porch", "Before the flames", "III.xi.25–26", [0, 4],
  "Britomart ventures first. Scudamour sees her cross unharmed and attempts the same passage.")
passage("fire", "The flames part", "III.xi.25–26", [0, 4],
  "Britomart sets her shield before her face and points her sword ahead. The flames divide as she advances.");
passage("repulse", "Scudamour retreats", "III.xi.26–27", [0, 4],
  "Scudamour tries to follow. His threats only feed the fire. Burnt, he throws himself down on the grass.");
passage("weaving", "Love on the walls", "III.xi.27–49", [0, 4],
  "Thread of gold glints in the silk. The figures woven into the arras show the gods themselves subject to desire.");
passage("bold", "A command to advance", "III.xi.50–53", [0, 4],
  "Britomart cannot solve the inscription urging boldness, but she acts on it. In the next room gold covers the walls. Broken weapons hang there as spoils.");
passage("warning", "A limit to boldness", "III.xi.54–55", [0, 4],
  "The call to be bold recurs in the gold chamber. An iron door at the far end warns against too much boldness. Britomart takes up a watch in her armour.");
passage("wicket", "The iron wicket", "III.xii.1–6", [1, 5],
  "A whirlwind flings open the iron wicket. Ease steps out like an actor giving the prologue. The musicians and the masque follow.");
passage("circuits", "Three circuits", "III.xii.7–26", [1, 5],
  "The company circles the chamber three times. Britomart watches from the shadows as they pass.");
passage("withdraw", "The company returns", "III.xii.26–27", [1, 5],
  "The performers return to the room they came from. As soon as they are inside, the blast that opened the door locks it.");
passage("locked", "Too late to follow", "III.xii.26–28", [1, 5],
  "Britomart comes out of hiding after the masquers withdraw. The blast that let them through has locked the door. Force seems useless against a charm, so she stays to catch the next opening.");
passage("wait", "A day in one room", "III.xii.28–29", [1, 5],
  "She spends the next day pacing and studying the ornament of the chamber. The evening comes round again.");
passage("brass", "Through at last", "III.xii.29", [1, 5],
  "Near the end of the second watch a door described as brass flies open. This time Britomart goes straight in. Whether this is the earlier iron wicket remains uncertain.");
passage("pillar", "Amoret at the pillar", "III.xii.30–33", [1, 5],
  "The masquers have vanished. Amoret stands bound to a brass pillar. Busirane writes characters in her blood to compel her love.");
passage("mercy", "Amoret stays the blow", "III.xii.34–40", [1, 5],
  "Amoret calls to Britomart to spare the only man who can cure her. At sword point Busirane reverses his spell. The chain falls, the pillar breaks and the wound closes.");
passage("return", "The rooms vanish", "III.xii.41–43", [1, 5],
  "Britomart binds the enchanter with Amoret’s chain. On the way back she finds the splendid rooms gone and the fire at the porch extinguished.");
passage("cold", "The cold porch", "III.xii.42–43", [1, 5],
  "No flames bar the way out. Beyond the porch Britomart expects to find Scudamour where she left him.")
passage("embrace", "The embrace", "1590 · III.xii · scan leaves 590–591", [2],
  "Scudamour hears Britomart call, rises from the ground and embraces Amoret. Britomart envies their happiness. The speaker unyokes his weary team at the end of a furrow.");
passage("absence", "No one waiting", "Revised III.xii.44–45", [1],
  "Scudamour has feared that Britomart is lost. He and the squire have gone for help. Amoret comes out to find her husband gone.");
passage("wedding", "The wedding masque", "IV.i.1–3", [3],
  "Only now does the poem return to the wedding. Busyran used the festivities to carry off Scudamour’s bride. The performance concealed the abduction.");
passage("search", "Two seek Amoret", "IV.vi.46–47", [7],
  "Britomart and Scudamour are looking for Amoret together. The narrator breaks off before saying how she disappeared.");
passage("forest", "Taken in the forest", "IV.vii.2–4", [8],
  "The next canto turns back. Amoret was taken while Britomart slept. This is a second loss, after the rescue and before the search.");

const cream = "#f3e4c0", plum = "#592d45", wine = "#a3433a", jade = "#216361", blue = "#344967";
const brass = "#d69c39", gold = "#eac36b", shadow = "#292338", ash = "#b7b2a6";
const field = (x, y, w, h, tint, hatch, kind = "interior") => K.shape(K.box(x, y, w, h), kind, tint, hatch);
const plate = (x, y, w, h, tint) => K.shape(K.ring(x, y, w, h, 26), "metal", tint);
const costume = (x, y, tint, hat, pose, extra) => F.person(x, y, { scale: 5.3, dress: "cloak", tint, hat, pose, ...extra });
const knight = (x, y, pose, extra) => costume(x, y, jade, "helmet", pose, extra);
const amoret = (x, y, pose = "stand") => costume(x, y, wine, "long", pose, { dress: "gown", flip: true });
const first = 432, next = 698, outside = 889, gate = 1006;
const tall = 182, opening = 132, sill = 15;
const left = 46, right = 1354;
const pen = (x, y, size = 16) => ({ at: [x, y], size, kind: "chamber" });
const pin = (x, floor, major = false) => ({ at: [x, floor - 5], offset: [0, 43], major });

// One possible alignment of the two openings. The two leaves and their sliding bar
// give way to the knight's silhouette in the lower impression.
function threshold(y, shut) {
  const w = opening, h = tall + 12, x = gate - w / 2;
  const metal = shut ? "#677483" : brass;
  const arch = (margin, tint) => K.arch(x - margin, y - h - margin, w + 2 * margin, h + margin, { style: "pointed", tint });
  return [
    arch(14, shadow), arch(10, metal), arch(3, gold), arch(0, shut ? blue : shadow),
    shut ? [
      K.times(7, i => {
        const dx = (i - 3) * 16;
        return field(gate + dx - 4, y - h + 18 + Math.abs(dx), 8, h - 18 - Math.abs(dx), metal);
      }),
      [y - 118, y - 34].map(v => field(x, v, w, 8, ash)),
      field(x - 14, y - 87, w + 28, 24, wine, "diagonal", "roof"),
      [x, x + w].map(p => field(p - 7, y - 95, 14, 40, shadow)),
      plate(gate, y - 75, 16, 16, gold), plate(gate, y - 78, 5, 5, shadow),
      field(gate - 2, y - 76, 4, 10, shadow),
    ] : [
      [x, x + w].map((p, i) => K.shape([[p, y - 121], [p + (i ? 19 : -19), y - 119],
        [p + (i ? 19 : -19), y], [p, y]], "metal", brass, "diagonal")),
      knight(gate + 18, y, "walk", { hold: "sword" }),
    ],
  ];
}

// Gold-and-silk hanging with a heart as the emblem of the woven loves.
function arras(x, y) {
  const crown = y - tall + 18;
  return [
    field(x - 84, crown, 168, 147, plum, "cross"),
    K.times(4, i => field(x - 84 + i * 42, crown + 10, 4, 127, wine)),
    [crown + 8, crown + 139].map(top => K.times(12, i => {
      const p = x - 77 + i * 14;
      return K.shape([[p - 6, top], [p, top - 5], [p + 6, top], [p, top + 5]], "metal", gold);
    })),
    plate(x, y - 91, 57, 54, brass), plate(x, y - 91, 51, 48, cream),
    K.shape(K.smooth([[x, y - 62], [x - 35, y - 103], [x - 22, y - 121],
      [x, y - 111], [x + 22, y - 121], [x + 35, y - 103]], 8, true), "roof", wine),
    K.shape(K.arrow([[x - 44, y - 58], [x, y - 90], [x + 48, y - 122]],
      { tail: 4, neck: 4, head: 14, length: 12 }), "metal", shadow),
    K.line(K.comb([x - 83, crown + 147], [x + 83, crown + 147], 26, [0, 9]), .65),
  ];
}

// III.xi.28–49. The five insets enlarge details of the first room.
// The first four are pictures in silk. The last looks beyond the cloth
// to the idol, with the other image of Cupid on the floor below.
const pattern = (points, tint) => K.shape(points, "metal", tint);
const stroke = (points, width, tint) => pattern(K.ribbon(points, width), tint);
function feathers(x, y, side, size) {
  const colors = [blue, jade, wine, brass, plum];
  return K.place(K.group(colors.map((color, i) => {
    const d = 3 * i;
    return pattern(K.smooth([[0, 0], [9, -7 + d], [31 - d, -23 + 2 * d], [25 - d, -8 + d], [12, 3 + d], [1, 5]], 4, true), color);
  })), x, y, { scale: size, flip: side < 0 });
}
function frieze() {
  const y = 139;
  const person = (x, pose, tint, hat, hold, scale = 3.4) =>
    F.person(x, y - 9, { pose, tint, hat, hold, scale, dress: hat === "long" ? "gown" : "cloak" });
  const waves = (x, yy, width) => [
    [gold, jade, cream].map((c, j) => stroke(K.times(29, i =>
      [x + width * i / 28, yy + 4 * j + 2.7 * Math.sin(i * Math.PI / 3 + j)]), j === 1 ? 4 : 2.2, c)),
  ];
  const rain = 493, sun = 682, sea = 871, war = 1060, cupid = 1249;
  const tower = [
    K.battlement(rain - 25, 52, 87, { h: 10, n: 6, tint: brass }),
    field(rain - 25, 55, 87, 78, gold, "brick"),
    K.arch(rain - 20, 62, 76, 70, { style: "vault", tint: plum }),
    K.door(rain - 17, 86, 24, 45, { tint: blue }),
    [99, 120].map(v => field(rain - 18, v, 26, 4, ash)),
    person(rain - 48, "hold", blue, "helmet", "spear", 3),
    person(rain + 31, "kneel", jade, "long"),
    K.times(7, i => K.times(3, j => {
      const x = rain + 13 + i * 6, v = 47 + (i % 3) * 4 + j * 15;
      return pattern([[x, v - 4], [x + 2, v], [x, v + 3], [x - 2, v]], cream);
    })),
  ];
  const chariot = [
    plate(sun - 25, 76, 34, 34, brass), plate(sun - 25, 76, 24, 24, gold),
    K.times(10, i => {
      const a = i * Math.PI / 5, polar = (r, delta) => [sun - 25 + r * Math.cos(a + delta), 76 + r * Math.sin(a + delta)];
      return pattern([polar(25, -.13), polar(40, 0), polar(25, .13)], cream);
    }),
    K.place(F.person(0, 0, { scale: 3.5, hat: "hair", pose: "spread", tint: wine }), sun + 57, 90, { turn: -58 }),
    [2.2, 3.3, 4.5, 4, 2.6].map((scale, i) => F.fire(sun - 56 + i * 28, 134, { scale, logs: false })),
    F.wheel(sun - 6, 104, 15), F.wheel(sun + 50, 115, 12),
    pattern([[sun - 14, 82], [sun + 13, 94], [sun + 10, 103], [sun - 20, 93]], blue),
  ];
  const neptune = [
    person(sea - 51, "stand", jade, "crown", null, 4.5),
    field(sea - 39, 55, 3, 61, gold), field(sea - 49, 64, 23, 3, gold),
    [-47, -38, -29].map(d => pattern([[sea + d - 3, 57], [sea + d, 44], [sea + d + 3, 57], [sea + d + 1, 65], [sea + d - 1, 65]], gold)),
    pattern([[sea - 73, 98], [sea - 22, 89], [sea - 27, 116], [sea - 64, 116]], wine),
    stroke([[sea - 38, 94], [sea + 48, 79]], 2, gold),
    F.wheel(sea - 49, 117, 12),
    // Two teams of two, seen slightly offset in profile.
    K.times(4, i => F.horse(sea - 7 + (i % 2) * 16 + Math.floor(i / 2) * 43, 114 + (i % 2) * 6,
      { gait: "gallop", scale: 1.55, tint: i % 2 ? cream : "#92b5c0" })),
    waves(sea - 77, 121, 154),
  ];
  const mars = [
    person(war, "stand", blue, "helmet", null, 4.8),
    K.times(3, i => pattern(K.arrow([[war - 52 + 10 * i, 56 + i * 24], [war, 78 + i * 11]],
      { tail: 2, neck: 2, head: 7, length: 6 }), gold)),
    [0, 1].map(i => [
      stroke(K.arc(war + 39, 88, 22, 34, i ? 8 : -90, i ? 90 : -6, 10), 3, cream),
      stroke([[war + 39, i ? 123 : 54], [war + 39, i ? 93 : 81]], 1.5, gold),
    ]),
    stroke(K.smooth([[war - 78, 126], [war - 35, 119], [war, 132], [war + 65, 129]], 6), 6, wine),
  ];
  const idol = [
    field(cupid - 67, 128, 134, 8, ash), field(cupid - 60, 117, 120, 11, "#cb9e8a", "brick"),
    field(cupid - 65, 112, 130, 6, gold), feathers(cupid, 67, -1, 1.45), feathers(cupid, 67, 1, 1.45),
    F.person(cupid, 108, { dress: "coat", scale: 3.3, hat: "hair", hair: gold, skin: gold, mask: shadow, tint: brass, hose: brass, pose: "spread" }),
    stroke(K.arc(cupid + 17, 77, 11, 23, -90, 90, 16), 2, cream),
    stroke([[cupid + 17, 54], [cupid + 17, 100]], 1.2, ash),
    [-5, 3].map((dx, i) => pattern(K.arrow([[cupid - 13 + dx, 90], [cupid - 25 + dx, 57]],
      { tail: 1.5, neck: 2, head: 5, length: 5 }), i ? gold : ash)),
    // The dragon’s tail coils around a foot below the winged figure.
    pattern(K.smooth([[cupid - 34, 104], [cupid - 16, 92], [cupid + 10, 102], [cupid + 45, 95],
      [cupid + 25, 108], [cupid - 6, 112]], 4, true), jade),
    stroke(K.smooth([[cupid + 40, 97], [cupid + 22, 84], [cupid + 7, 98], [cupid - 8, 101]], 4), 3, jade),
    pattern([[cupid - 22, 102], [cupid - 42, 85], [cupid - 40, 96], [cupid - 57, 99], [cupid - 51, 108], [cupid - 28, 111]], jade),
    stroke([[cupid - 50, 83], [cupid - 38, 107]], 2.5, gold),
  ];
  return [
    [rain, sun, sea, war, cupid].map((x, i) => [
      field(x - 94, 27, 188, 119, shadow),
      field(x - 91, 31, 182, 112, gold),
      field(x - 88, 34, 176, 106, [jade, plum, blue, jade, plum][i], i !== 4 ? "diagonal" : "brick"),
      [-82, 82].map(dx => field(x + dx - 1, 40, 2, 94, brass)),
    ]),
    tower, chariot, neptune, mars, idol,
    K.line(K.comb([400, 146], [1153, 146], 90, [0, 6]), .6),
  ];
}

function lion(x, y) {
  return K.place(K.group(
    stroke(K.smooth([[21, -26], [37, -40], [34, -56], [26, -46]], 3), 3, brass),
    pattern([[23, -45], [29, -52], [30, -41], [20, -38]], plum),
    [-21, -12, 10, 20].map((v, i) => pattern([[v - 4, -22], [v + 1, -22], [v + 7, -7],
      [v + 4, -2], [v - 5, -2], [v - 4, -6], [v, -7]], i % 2 ? brass : gold)),
    plate(1, -23, 27, 12, gold),
    pattern(K.times(26, i => {
      const a = Math.PI * i / 13, r = i % 2 ? 15 : 19;
      return [-24 + r * Math.cos(a), -29 + r * Math.sin(a)];
    }), "#924828"),
    plate(-28, -28, 11, 11, gold), plate(-33, -30, 1.4, 1.4, shadow),
    pattern([[-35, -27], [-42, -26], [-39, -21], [-30, -22]], brass),
    feathers(8, -50, 1, .84),
    F.person(2, -31, { pose: "ride", scale: 3.4, flip: true, tint: wine, hat: "hair", hair: brass }),
    [-2, 4].map(d => pattern(K.arrow([[-10, -34], [-18 + d, -63]], { tail: 1, neck: 2, head: 6, length: 4 }), brass)),
  ), x, y);
}

// A close view of the company. The first six pairs follow the order
// of the text from left to right. Each pair carries different evidence.
const pairs = [606, 663, 720, 777, 834, 891];
function masque(y) {
  const actor = (x, tint, hat, pose, extra) => F.person(x, y, { scale: 3.2, dress: "robe", tint, hat, pose, flip: true, ...extra });
  const rank = (i, ...pair) => pair.map(([tint, hat, pose, extra], j) =>
    actor(pairs[i] + (j ? 12 : -13), tint, hat, pose, { ...extra, mask: true }));
  const [fan, reed, fear, silk, fire, jars] = pairs;
  const jar = (x, color) => [
    field(x - 3, y - 38, 6, 7, ash),
    plate(x, y - 27, 6, 8, cream), plate(x, y - 28, 2, 3, color),
    K.line([[x - 3, y - 31], [x, y - 28], [x + 4, y - 30]], .8),
  ];
  const root = y - 93;
  return [
    knight(550, y, "stand"),
    F.person(612, root, { scale: 3, tint: wine, dress: "robe", pose: "point", hat: "brim" }),
    K.times(5, i => pattern([[636, root - 43 + 3 * i], [630 + (i % 2) * 12, root - 48 + 3 * i], [635, root - 47 + 3 * i]], jade)),
    F.person(875, root, { scale: 3, tint: blue, pose: "hold", hold: "lute", hat: "cap" }),
    F.person(903, root, { scale: 3, tint: plum, pose: "reach", hat: "brim" }),
    pattern([[914, root - 33], [931, root - 40], [931, root - 29], [914, root - 31]], brass),
    K.times(3, i => K.shape(K.arrow(K.arc(753, y - 129, 59 + i * 20, 8 + i * 10, 16, 344, 32),
      { tail: 2.3, neck: 3.5, head: 8, length: 7 }), "roof", plum)),
    rank(0, [wine, "plume", "dance", { dress: "coat" }], [blue, "bonnet", "reach"]),
    K.times(5, i => pattern([[fan - 25, y - 31], [fan - 38 + 4 * i, y - 47], [fan - 34 + 4 * i, y - 48]], [jade, wine, gold, jade, blue][i])),
    F.fire(fan, y - 34, { scale: 2.1, logs: false }),
    rank(1, [plum, "hood", "hold"], ["#825239", "hood", "walk", { hold: "sword" }]),
    stroke([[reed - 25, y - 41], [reed - 21, y - 23], [reed - 26, y - 21], [reed - 20, y - 3]], 2.2, brass),
    pattern([[reed + 13, y - 31], [reed + 26, y - 36], [reed + 28, y - 12], [reed + 20, y - 15]], ash),
    K.times(3, i => K.line([[reed + 17 + i * 3, y - 32], [reed + 23 + i * 2, y - 16]], .8)),
    rank(2, [blue, "helmet", "run", { dress: "coat" }], [jade, "long", "walk", { dress: "gown", hair: brass }]),
    plate(fear - 23, y - 26, 7, 11, brass), plate(fear - 23, y - 26, 2, 3, gold),
    stroke([[fear + 3, y - 32], [fear - 1, y - 44]], 1.6, ash), plate(fear - 1, y - 45, 3, 3, blue),
    rank(3, [wine, "bun", "carry", { dress: "gown" }], [blue, "hood", "stand"]),
    [0, 1].map(i => plate(silk - 26 + i * 7, y - 31, 4, 4, i ? cream : gold)),
    K.times(3, i => [field(silk + 1 + i * 4, y - 52, 1, 13, brass), field(silk, y - 51 + i * 4, 12, 1, brass)]),
    rank(4, [shadow, "hood", "bow"], [wine, "hair", "twirl", { hold: "torch" }]),
    [-1, 1].map(d => K.line([[fire - 24, y - 16], [fire - 24 + 4 * d, y - 22], [fire - 24 - d * 2, y - 29]], 1.5)),
    rank(5, [plum, "brim", "stand"], [jade, "bun", "dance", { dress: "gown" }]),
    jar(jars - 22, shadow), jar(jars + 3, brass),
    actor(1105, shadow, "hood", "walk"), actor(1131, wine, "long", "walk", { dress: "gown" }), actor(1157, blue, "hood", "walk"),
    plate(1121, y - 29, 11, 4, ash), plate(1121, y - 32, 4, 4, wine),
    stroke([[1115, y - 43], [1125, y - 28]], 1.7, shadow),
    lion(1215, y),
    actor(1271, wine, "hood", "hold", { hold: "dagger" }),
    actor(1296, plum, "hood", "hold", { hold: "torch" }),
    actor(1322, blue, "hood", "bow"),
  ];
}
function house() {
  const beam = y => [
    field(left - 9, y, right - left + 18, sill, shadow, "diagonal", "foundation"),
    field(left - 9, y + 4, right - left + 18, 4, gold),
  ];
  const goldRoom = y => [
    field(509, y - tall, gate - 509, tall, gold, "diagonal", "cutaway"),
    K.arch(510, y - tall + 4, 438, tall - 4, { style: "vault", tint: "#f0d698" }),
    K.column(509, y - tall, 19, tall, brass),
    field(gate, y - tall, right - gate, tall, "#bc9888", "brick"),
    K.arch(gate + 11, y - tall + 4, right - gate - 18, tall - 4, { style: "vault", tint: cream }),
    field(497, y - tall - 10, right - 497, 10, plum), K.column(right - 8, y - tall, 16, tall, brass),
    threshold(y, y === first), beam(y),
  ];
  const porch = [
    field(left, first - tall, 460, tall, blue),
    K.arch(left + 10, first - tall + 6, 215, tall - 6, { style: "pointed", tint: ash }),
    K.column(left, first - tall, 18, tall, ash),
    costume(122, first, blue, "helmet", "kneel", { flip: true }),
    [12, 19, 15].map((scale, i) => F.fire(202 + i * 35, first, { scale, logs: false })),
    arras(377, first),
    field(left - 8, first - tall - 10, 466, 10, plum),
  ];
  const inner = [
    // Small pictures above the two figures give successive stages
    // of the confrontation, before and after the spell is read back.
    F.chair(1141, next, { scale: 4 }),
    F.table(1184, next, { scale: 3, w: 22 }),
    field(1166, next - 33, 32, 6, wine),
    field(1164, next - 37, 35, 5, cream),
    field(1162, next - 39, 37, 2, blue),
    K.place(K.group(F.HELD.book(0, 0)), 1177, next - 45, { scale: 2.8 }),
    [1164, 1180].map(x => [0, 1, 2].map(i =>
      stroke([[x, next - 52 + i * 4], [x + 11, next - 48 + i * 4]], 1, wine))),
    K.place(K.group(F.HELD.dagger(0, 0)), 1146, next - 98, { scale: 2.4, turn: 60 }),
    K.place(K.group(F.HELD.sword(0, 0)), 1184, next - 102, { scale: 1.18, flip: true, turn: -37 }),
    field(1145, next - 100, 8, 18, plum), field(1181, next - 105, 6, 19, brass),
    [0, 1, 2].map(i => K.place(K.group(field(-7, -13, 14, 26, brass, "diagonal", "metal"),
      field(-8, -13, 16, 4, gold)), 1214 + i * 17, next - 134 + (i % 2) * 16, { turn: [24, -25, 35][i] })),
    K.times(7, i => K.line(K.arc(1207 + 8 * i, next - 95 + Math.sin(i * .7) * 4, 5, 3.5, 0, 360), 1)),
    K.column(1280, next - 144, 29, 144, brass),
    amoret(1249, next),
    [next - 38, next - 44].map(y => field(1236, y, 60, 5, blue)),
    costume(1143, next, plum, "hood", "sit", { dress: "robe" }),
  ];
  const traces = [
    // The outer walls dissolve in the direction of the return.
    [left + 18, 281].map(x => K.line(K.opening(x, next - 150, 196, 150, "pointed"), 1.1, "guide")),
    K.times(12, i => K.line([[58 + 36 * i, next - 174], [77 + 36 * i, next - 174]], 1.25, "guide")),
    knight(136, next, "walk", { flip: true }), amoret(220, next, "walk"),
    costume(349, next, plum, "hood", "walk", { dress: "robe", flip: true }),
    K.times(9, i => K.line(K.arc(332 - 9 * i, next - 43 + 12 * Math.sin(i * Math.PI / 8), 5, 3, 0, 360, 8), 1.3)),
    // The trophies in III.xi.52 survive only until the reversal.
    // A torn hauberk, a broken sword, splintered spears and fallen bay.
    K.place(K.group(
      K.shape([[-42, -20], [-19, -38], [-10, -40], [-6, -28], [5, -28], [11, -40], [19, -37],
        [42, -18], [34, -5], [27, -11], [21, -7], [15, 27], [4, 32], [5, 10], [0, 18], [-6, 0],
        [-10, 14], [-7, 31], [-22, 30], [-20, -12], [-33, -4]], "metal", ash, "cross"),
      stroke([[-12, -38], [-7, -27], [6, -27], [10, -39]], 3, blue),
      [-1, 1].map(d => K.line([[d * 21, -11], [d * 15, -15], [d * 15, 22]], 1)),
    ), 621, next - 117),
    [826, 846].map((x, i) => K.place(K.group(
      pattern([[-2, -26], [0, -43], [4, -27], [1, -23], [-1, -23]], ash),
      field(-1, -24, 3, 16, plum), field(-1, 3, 3, 38, plum),
      pattern([[-1, 3], [0, -2], [2, 4]], gold), pattern([[-1, -9], [2, -10], [0, -6]], gold),
    ), x, next - 121, { turn: i ? -41 : 41 })),
    [593, 810].map((x, i) => K.place(K.group(
      stroke(K.arc(0, 0, 39, 6, 30, 326, 14), 2, jade),
      K.times(7, j => pattern(K.turned([[j * 9 - 27, 5], [j * 9 - 24, -1], [j * 9 - 18, -4],
        [j * 9 - 20, 3]], 8, j * 9 - 24, 4), j % 2 ? jade : "#7e894b")),
    ), x, next - 15, { flip: !!i })),
    K.place(K.group(
      K.shape([[-6, -8], [-6, -35], [-1, -30], [4, -38], [6, -35], [6, -8]], "metal", ash),
      field(-3, -7, 6, 19, wine), field(-16, -9, 32, 6, blue),
      plate(0, 14, 5, 5, brass),
      K.shape([[-6, -44], [-1, -39], [4, -47], [6, -44], [6, -58], [0, -70], [-6, -58]], "metal", ash),
    ), 734, next - 99, { turn: 38 }),
    K.place(K.group(F.HELD.sword(0, 0)), 710, next - 91, { turn: -54, scale: 1.25 }),
  ];
  const ends = [
    field(39, 768, 630, 147, "#e6c599", "horizontal"),
    field(731, 768, 630, 147, "#d6d4b9", "horizontal"),
    [left, 738].map(x => [
      K.arch(x, 775, 186, 115, { style: "vault", tint: cream }),
      field(x, outside, 186, 10, shadow),
    ]),
    costume(120, outside, blue, "helmet", "reach"), amoret(151, outside, "reach"),
    K.line([[700, 754], [700, 905]], 1.3),
  ];
  const scene = K.group(frieze(), porch, goldRoom(first), masque(first), goldRoom(next), inner, traces, ends);
  const close = (x, floor, offset = [0, 20]) => ({ at: [x, floor - 4], offset, minZoom: 2.25 });
  const inset = x => ({ at: [x, 143], offset: [0, 25] });
  const places = {
    settlements: {
      "Danaë’s tower": inset(493), "The sun chariot": inset(682), "Neptune’s team": inset(871),
      "Mars and the darts": inset(1060), "Cupid’s altar": inset(1249),
      Ease: close(612, first - 93), Minstrels: close(895, first - 93),
      "Fancy and Desire": close(pairs[0], first - 1, [0, -70]),
      "Doubt and Danger": close(pairs[1], first - 1, [0, -86]),
      "Fear and Hope": close(pairs[2], first - 1, [0, -70]),
      "Dissemblance and Suspect": close(pairs[3], first - 1, [0, -86]),
      "Grief and Fury": close(pairs[4], first - 1, [0, -70]),
      "Displeasure and Pleasaunce": close(pairs[5], first - 1, [0, -86]),
      "The lady": close(1131, first), "The lion": close(1216, first), "The last three": close(1298, first),
      "The book": close(1178, next), "The knife": close(1167, next - 94, [-37, -14]),
      "The broken pillar": close(1238, next - 94, [0, -59]),
      Porch: pin(92, first), Fire: pin(224, first), Arras: pin(374, first),
      "Gold chamber": pin(594, first), "The masque": pin(750, first),
      "Iron wicket": pin(916, first, true), "Inner room": pin(1202, first),
      "Cold porch": pin(139, next), "Vanished rooms": pin(383, next),
      "The watch": pin(723, next), "Brass door": pin(gate, next, true), Pillar: pin(1230, next),
      "1590 · The lovers": pin(139, outside), "Revision · No one": pin(831, outside),
    },
    titles: {
      "The arras and the altar": pen(222, 186, 18),
      "First evening": pen(725, 203, 23), "Three turns, then the door shuts": pen(726, 349, 14),
      "III.xii.26–27": pen(726, 369, 12),
      "The masquers pass": pen(1207, 306, 17), "Britomart cannot": pen(1207, 334, 17),
      "On the return": pen(267, 494, 18), "The next evening": pen(721, 494, 20),
      "Britomart goes in": pen(1184, 494, 20),
      "The second watch draws to a close": pen(722, next - 52, 15),
      "1590 · The embrace": pen(445, 817, 21), "Britomart envies the pair": pen(445, 854, 16),
      "Scan leaves 590–591": pen(445, 885, 13),
      "Revision · Gone for help": pen(1146, 817, 21), "Book IV recalls the wedding": pen(1146, 854, 16),
      "III.xii.44–45": pen(1146, 885, 13),
      "One threshold?": pen(1204, 197, 16), "Iron in III.xi.54, brass in III.xii.29": pen(1204, 219, 13),
    },
    details: {
      "Scudamour turns back": { at: [121, 315], minZoom: 2 },
      "Britomart in hiding": { at: [550, 319], minZoom: 2.25 },
      "Busirane writes": { at: [1125, 614], minZoom: 2 },
      "Amoret": { at: [1254, 603], minZoom: 2 },
    },
  };
  const route = (prefix, name, note, stops) => {
    const visits = stops.map(([place, key, item]) => {
      const { name: label, note, locator, refs } = evidence[key];
      const links = [];
      if (prefix !== "first") links.push({ label, hash: "#" + group + "-timeline?event=" + key });
      if (item) links.push({ label: "Compare the endings", hash: "#" + group + "-endings?item=" + item });
      if (prefix === "first" && key === "cold") {
        return { id: "first/cold", place, label, note, locator: "1590 · III.xii.42", refs: [5], links };
      }
      return { id: prefix + "/" + key, place, label, note, locator, refs, links };
    });
    const refs = unique(visits.flatMap(v => v.refs));
    if (prefix === "later") refs.push(3);
    return { name, note, major: true, stops: visits.map(v => v.place), visits, refs };
  };
  // Detail visits belong to the episode in the timeline. Clicking
  // through keeps that event while a visit narrows its printed locator.
  const readings = [
    ["cloth", "The woven victories", "III.xi.28–50 · In the first chamber, follow the thread from the gods’ humiliations to the image at the altar. The frieze enlarges details of this one room.", [
      ["Arras", "silk", "weaving", "Gold in silk", "III.xi.28–29", "The gold thread seems to hide, then flashes like a snake in grass. Figures in the hangings repeat Cupid’s campaigns against the gods, kings and emperors."],
      ["Danaë’s tower", "roof", "weaving", "An iron door guarded in vain", "III.xi.30–31", "After the bull carrying Europa across the sea comes a tower of brass. Its guards bar the iron door. Jove enters through the roof in the form of golden rain."],
      ["The sun chariot", "sun", "weaving", "Fire in the cloth", "III.xi.36–39", "The woven Phoebus grieves for the son who undertook to drive the chariot of the Sun. The workmanship makes the walls appear to burn, recalling the fire Britomart has just crossed."],
      ["Neptune’s team", "sea", "weaving", "A passage through waves", "III.xi.40–42", "Four sea horses draw the chariot through a channel opened by the trident. Gold flashes in the water, silver in the foam. The god driving the team hangs his head for love of Bisaltis."],
      ["Mars and the darts", "mars", "weaving", "A border of broken weapons", "III.xi.44–46", "Even Mars weeps, his body full of darts. A border of broken bows and arrows surrounds the crowd of victims. A red river threads the scene."],
      ["Cupid’s altar", "idol", "weaving", "The victor in gold", "III.xi.47–49", "A blindfold figure stands on precious stone. Its arrows carry gold or lead, and a wounded dragon curls its tail about one foot. Britomart stares until the brightness dazzles her."],
      ["Gold chamber", "command", "bold", "What she reads on looking back", "III.xi.50–53", "Britomart turns her gaze back towards the door and sees the call to be bold. She cannot explain it. She steps through into a room where solid gold has replaced the woven gold."],
      ["Iron wicket", "warning", "warning", "Two imperatives", "III.xi.54–55", "The repeated command gives way to a warning against excess on a second door. Britomart keeps her armour on, finds a place aside and arranges her weapons."],
    ]],
    ["ranks", "Six pairs in the masque", "III.xii.1–18 · The order of the performance runs from the laurel to two small vials. Each pair has attributes to identify it in the close view.", [
      ["Iron wicket", "storm", "wicket", "The first trumpet", "III.xii.1–3", "Britomart expects an enemy at the trumpet call. Smoke and sulphur fill the place from the fourth to the sixth hour of night before a whirlwind flings open the wicket."],
      ["Ease", "laurel", "wicket", "The unspoken prologue", "III.xii.3–4", "A grave figure carries laurel to the middle of the room. He signals for silence, acts out an argument and retires. Golden writing on his robe gives his name as Ease."],
      ["Minstrels", "music", "wicket", "Music changes", "III.xii.5–6", "Minstrels, bards and rhymers sing together. Trumpets interrupt the music and the harmony resumes as the ordered company comes out."],
      ["Fancy and Desire", "fan", "circuits", "Air and sparks", "III.xii.7–9", "Fancy dances in painted feathers, moving a fan through the air. Beside him Desire blows sparks into flame. The younger-looking figure is described as the other’s father."],
      ["Doubt and Danger", "reed", "circuits", "An unsteady prop", "III.xii.10–11", "Doubt steps as if the floor itself might give way, leaning on a reed that buckles. Danger carries a rusty blade to threaten enemies and a net in which to catch friends."],
      ["Fear and Hope", "shield", "circuits", "Shield and sprinkler", "III.xii.12–13", "Fear turns a brass shield towards Danger, startled even by the sound of his own armour. Hope dispenses favours with a sprinkler dipped in dew."],
      ["Dissemblance and Suspect", "screen", "circuits", "Silk and lattice", "III.xii.14–15", "Dissemblance winds two balls of silk together. Her companion looks out from behind a lattice, rolling his eyes in search of concealed dangers."],
      ["Grief and Fury", "pincers", "circuits", "Pincers and fire", "III.xii.16–17", "Grief bends his head, dressed in black, and carries pincers that reach the heart. Fury tears at her hair and swings a firebrand above her head."],
      ["Displeasure and Pleasaunce", "vials", "circuits", "The last pair", "III.xii.18", "Each carries a vial. The sullen figure has a wasp, the cheerful one a bee laden with honey. The narrator closes the count at six couples."],
    ]],
    ["train", "Cupid’s train", "III.xii.19–27 · The wounded lady and the god who looks at her follow the couples. Read the last group separately from those who led the procession.", [
      ["The lady", "captors", "circuits", "Despight and Cruelty", "III.xii.19–21", "Two attendants force a weakened woman forward. The heart transfixed by a dart lies in a silver basin. The narrator has yet to show Britomart the captive inside the chamber."],
      ["The lion", "lion", "circuits", "The blindfold lifted", "III.xii.22–23", "The winged rider calls for his eyes to be uncovered so that he can look at the woman. He shakes his darts and beats his wings before resuming the blindfold."],
      ["The last three", "shame", "circuits", "Who follows whom?", "III.xii.24–25", "The first list puts Repentance second. The next line places Shame between Reproach and Repentance. This drawing follows that second ordering. A less legible crowd comes after them."],
      ["The masque", "turns", "circuits", "Three times round", "III.xii.25–26", "Even the narrator cannot decipher every name in the crowd that ends with Death. All pass the hidden watcher three times. The arrows count the turns without specifying their direction."],
      ["Inner room", "blast", "withdraw", "The door closes", "III.xii.26–27", "The whole procession returns through the opening. The same wind that let the company out locks the door once it is inside. The observer has missed her chance."],
    ]],
    ["spell", "The enchanter’s book", "III.xii.29–43 · Watch which objects change hands. The prisoner keeps her captor alive long enough to reverse his work, and the chain finally binds him.", [
      ["Brass door", "empty", "brass", "An opening without a show", "III.xii.29–30", "Britomart acts on her plan as the second watch ends. On entering she looks round for last night’s procession. Every member of the company has vanished."],
      ["Pillar", "bands", "pillar", "Two metals together", "III.xii.30", "The woman has both hands bound. Bands of iron encircle her waist against a pillar of brass. Here the two metals that distinguished the doors appear together."],
      ["The book", "ink", "pillar", "Characters in blood", "III.xii.31–32", "The enchanter sits writing in the captive’s blood. The characters are supposed to compel her love. When he sees the knight he overturns his books."],
      ["The knife", "knife", "pillar", "A second wound", "III.xii.32–33", "When he draws a knife against the captive, Britomart checks his hand. He turns the blade on her instead. The wound is shallow but brings the knight’s sword out."],
      ["Pillar", "stay", "mercy", "The prisoner speaks", "III.xii.34–35", "The first blow fells the enchanter. The woman calls to Britomart to stop the second. Only the man responsible can heal her, so the knight makes his life conditional on the cure."],
      ["The book", "reverse", "mercy", "The reading reversed", "III.xii.36", "He returns to the leaves he cast away. As he recites the lines to reverse his charms, Britomart keeps her sword raised over him despite the horror of the sounds."],
      ["The broken pillar", "cure", "mercy", "The chain drops first", "III.xii.37–40", "The house shakes and its doors rattle. The chain falls, brass breaks and the steel comes away. Now whole, Amoret kneels in gratitude. Britomart raises her with news of Scudamour."],
      ["Vanished rooms", "chain", "return", "An exchange of prisoners", "III.xii.41–42", "The very chain that held the woman now secures the enchanter. Leading him away, Britomart discovers that the rooms she inspected on her way in have disappeared."],
      ["Cold porch", "ash", "cold", "The maker sees his ruin", "III.xii.42–43", "The fire that kept Scudamour outside has gone out like a spent torch. Its maker is there to see his work destroyed and grieves as they pass."],
    ]],
  ];
  const detailRoutes = readings.map(([prefix, name, note, stops]) => {
    const visits = stops.map(([place, id, scene, label, locator, note]) => ({
      id: prefix + "/" + id, place, label, locator, note, refs: evidence[scene].refs,
      links: [{ label: evidence[scene].name, hash: "#" + group + "-timeline?event=" + scene }],
    }));
    return { name, note, stops: visits.map(v => v.place), visits, refs: unique(visits.flatMap(v => v.refs)) };
  });
  const routes = [
    route("knight", "Britomart", "III.xi.25–III.xii.43 · She crosses the fire at once. At the iron door she loses an entire day.", [
      ["Porch", "porch"], ["Fire", "fire"], ["Arras", "weaving"], ["Gold chamber", "warning"],
      ["Iron wicket", "locked"], ["The watch", "wait"], ["Brass door", "brass"],
      ["Pillar", "mercy", "mercy"], ["Vanished rooms", "return", "return"], ["Cold porch", "cold", "return"],
    ]),
    route("repulse", "Scudamour", "III.xi.25–27 · His attempt ends short of the hall.", [
      ["Porch", "porch"], ["Fire", "repulse"],
    ]),
    route("company", "The masquers", "III.xii.3–5, 26–27 · The iron wicket admits the procession before it closes against the watcher.", [
      ["Inner room", "wicket"], ["The masque", "circuits"], ["Inner room", "withdraw"],
    ]),
    ...detailRoutes,
    route("first", "The 1590 ending", "III.xii · Scan leaves 590–591 leave the lovers together as the speaker gives his team a rest.", [
      ["Cold porch", "cold", "return"], ["1590 · The lovers", "embrace", "embrace"],
    ]),
    route("later", "The revised ending", "III.xii.44–45 to IV.i.1–3 · Only this reading leads to the account of the wedding.", [
      ["Cold porch", "cold", "return"], ["Revision · No one", "absence", "absence"],
    ]),
  ];
  const walk = (from, to, x, y) => ({ from, to, via: [[x, y - 6]], mode: "land" });
  const cut = (from, to, reason) => ({ from, to, directed: true, break: reason });
  const along = (names, y) => names.slice(1).map((to, i) => {
    const from = names[i], a = places.settlements[from].at, b = places.settlements[to].at;
    return walk(from, to, (a[0] + b[0]) / 2, y);
  });
  const passages = [
    walk("Porch", "Fire", 150, first), walk("Fire", "Arras", 285, first), walk("Arras", "Gold chamber", 510, first),
    walk("Gold chamber", "Iron wicket", 792, first), walk("Inner room", "The masque", gate, first),
    cut("Iron wicket", "The watch", "III.xii.28–29 · Day passes. The lower scene repeats the gold chamber on the second evening."),
    walk("The watch", "Brass door", 907, next), walk("Brass door", "Pillar", 1100, next),
    cut("Pillar", "Vanished rooms", "III.xii.41–42 · The chambers disappear. The outlines at left show what the women find missing."),
    walk("Vanished rooms", "Cold porch", 268, next),
    cut("Cold porch", "1590 · The lovers", "1590 · Leaves 590–591 supply the first of two alternative scenes outside."),
    cut("Cold porch", "Revision · No one", "III.xii.44–45 · The revision replaces the embrace with an absence."),
    cut("Arras", "Danaë’s tower", "III.xi.28–31 · Look up to the first enlarged picture woven into the walls."),
    ...along(detailRoutes[0].stops.slice(1, 6), 148),
    cut("Cupid’s altar", "Gold chamber", "III.xi.49–51 · Return to Britomart’s eye as she turns from the altar to the door."),
    cut("Iron wicket", "Ease", "III.xii.3–4 · The figures above the couples replay the moment before the procession."),
    walk("Ease", "Minstrels", 742, first - 88),
    cut("Minstrels", "Fancy and Desire", "III.xii.5–7 · The couples follow the musicians. Read the ranks below from left to right."),
    ...along(detailRoutes[1].stops.slice(3), first),
    ...along(detailRoutes[2].stops.slice(0, 3), first),
    cut("The last three", "The masque", "III.xii.24–26 · After the final ranks, turn back to see the whole company circle the chamber."),
    walk("Pillar", "The book", 1205, next), walk("The book", "The knife", 1164, next - 49),
    walk("The knife", "Pillar", 1222, next - 78), walk("The book", "The broken pillar", 1213, next - 61),
    cut("The broken pillar", "Vanished rooms", "III.xii.37–42 · Amoret stands free. Across the lower scene her former captor now wears her chain."),
  ];
  return view("", "The house of Busirane",
    "The frieze enlarges the first room’s woven gods and golden idol. Below it, read from the fire to the iron wicket. The masks make three turns and pass inside before Britomart can follow. On the second evening the gold chamber stands empty. Britomart enters at once. Follow the outlines back to the cold porch and choose one of the two endings.",
    "III.xi–xii · The two main rows repeat a chamber at different times. The first compresses the arrival, masque and closing of the door. The lower row puts the return beside the rescue. The crossed blades and fragments above the figures show successive stages of the struggle. Rooms, colours, emblems and costumes are imagined. Aligning the iron and brass doors is a conjecture. The dungeon Scudamour describes has no fixed place here.",
    sources.slice(0, 6), { chart: "elevation", horizon: 958, allEstimated: true, cartouche: [209, 57], scale: { label: "Two evenings in Book III" } },
    routes, { scene, places, passages });
}

// The vertical scale orders events within each story. Adjacent episodes
// elsewhere in the poem need not have happened in the same year.
function timeline() {
  const bib = sources.slice();
  function scene(id, name, chapter, locator, note, ref2) {
    const refs = [chapter.startsWith("m") ? standard.replace(/canto-$/, "mutability-canto-") + chapter.slice(1) : standard + chapter];
    if (ref2) refs.push(ref2);
    for (const url of refs) if (!bib.includes(url)) bib.push(url);
    passage(id, name, locator, refs.map(url => bib.indexOf(url)), note);
  }
  scene("error", "Error’s den", "1-1", "I.i.13–14, 24–26",
    "Una knows the wood and warns the knight while there is time to turn back. Redcrosse goes on, kills Error and watches her young destroy themselves feeding on her blood.");
  scene("giant", "Orgoglio’s captive", "1-7", "I.vii.11–15",
    "Weakened at the fountain, Redcrosse collapses even though the giant’s stroke misses. Duessa persuades Orgoglio to spare him as a slave. He reaches the dungeon unconscious.");
  scene("grate", "Three moons", "1-8", "I.viii.37–40",
    "Arthur calls through a grate. The prisoner counts three changes of the moon since he saw the sky. Arthur tears the door away and must still find a way down into the darkness.");
  scene("knife", "Una intervenes", "1-9", "I.ix.52–54",
    "Una takes the knife out of the knight’s hand. She recalls the dragon he promised to fight, counters Despair’s argument with mercy and urges Redcrosse away.");
  scene("child", "The furrow", "1-10", "I.x.63–66",
    "When Redcrosse asks about his English birth the old man goes back to the stolen baby. A ploughman found him in a furrow, named him Georgos and raised him.");
  scene("dragon", "The dragon falls", "1-11", "I.xi.52–55",
    "The dragon tries to swallow the restored knight. Redcrosse strikes through its mouth. Even after the fall Una waits for proof that the creature has stopped moving.");
  scene("service", "Six years owed", "1-12", "I.xii.18–19, 36–38, 41",
    "Una’s father allows for six years of promised service. He binds the pair with rites and vows. Even after a long stay the knight remembers the pledge and returns to the Queen, leaving Una behind.");
  scene("vow", "The grave oath", "2-1", "II.i.49–55, 60–61",
    "Guyon hears of Acrasia’s parting cup and the knight who died at the well. Mixing hair with earth and blood at the grave, he binds himself and the orphan to vengeance.");
  scene("mammon", "Three days below", "2-7", "II.vii.63–66",
    "Guyon refuses the fruit and the silver seat. Three days without food or sleep bring him to the limit for living visitors. Back in the air he collapses.");
  scene("library", "Two histories", "2-9", "II.ix.58–60",
    "In the room where Anamnestes retrieves what Eumnestes needs, Arthur opens British history and Guyon finds the ancestry of Faerie. They ask to read on.");
  scene("supper", "Alma calls time", "2-10", "II.x.68, 76–77",
    "Arthur’s history breaks off at Uther. Guyon’s reaches the succession of Tanaquill. Neither reader has noticed how late it is when Alma interrupts them for supper.");
  scene("boat", "Out of sight", "2-11", "II.xi.3–4",
    "At dawn Guyon and the Palmer find the boat waiting at the ford. The moment it passes out of sight the narrator stays on land for Arthur’s battle.");
  scene("lake", "Maleger in the lake", "2-11", "II.xi.44–49",
    "Earth restores her son whenever he falls. Arthur carries Maleger to a lake and holds out for the end of his resistance. The exhausted victor needs his own squire’s help to ride back.");
  scene("morning", "Third morning", "2-12", "II.xii.1–2",
    "The account returns to the voyagers after forty-six intervening stanzas. They have sailed for two days without sight of land. A roar greets the third morning.");
  scene("net", "Acrasia caught", "2-12", "II.xii.81–87",
    "The Palmer’s net takes Acrasia and Verdant together. Guyon releases Verdant and destroys the Bower. The Palmer gives the transformed men their human shapes again, to Grylle’s disgust.");
  scene("fork", "The chase divides", "3-1", "III.i.15–19",
    "A lady on a white palfrey flashes by. Arthur and Guyon ride after her while Timias goes after her pursuer. Britomart waits to see whether the party will return.");
  scene("glass", "A face in glass", "3-2", "III.ii.22–25",
    "Before taking up the quest Britomart looked into the mirror in her father’s closet. Her thought of a future husband brought up an armed man with his visor raised.");
  scene("merlin", "Merlin’s answer", "3-3", "III.iii.26–29",
    "Merlin names Artegall as Britomart’s destined spouse. He also looks further ahead to the memory the knight will leave her. The point here marks the prediction itself.");
  scene("scarf", "The scarf", "3-5", "III.v.25–26, 31–38",
    "Timias survives the ford only to fall bleeding from his horse. Belphoebe treats the wound with a herb and her scarf. The next canto turns from the rescuer’s skill to her own origins.");
  scene("cup", "The golden cup", "4-3", "IV.iii.42–46",
    "Cambina stills the fighters with her wand. A drink brings an exchange of blows to an end. Triamond marries Canacee, Cambel marries Cambina.");
  scene("recognise", "The visor lifted", "4-6", "IV.vi.24–28",
    "Glauce asks for a truce. When the knights lift their visors Britomart sees the face she remembers from the glass. Scudamour’s fear of a rival gives way.");
  scene("arrow", "The arrow held", "4-7", "IV.vii.29–37",
    "Belphoebe kills Amoret’s captor at the den. Returning to find Timias tending the injured woman, she almost uses the arrow again. A single question about his faith precedes her flight.");
  scene("ruby", "The dove’s ruby", "4-8", "IV.viii.6–12, 16–17",
    "A grieving Timias hangs a ruby on the dove that shares his meals. The bird leads Belphoebe back. Only after the squire breaks his silence does she receive him again.");
  scene("drops", "A few drops", "4-8", "IV.viii.18–22",
    "Still searching for his squire, Arthur comes upon Amoret and Aemylia. He revives Amoret with a few drops of liquid, puts both women on his horse and walks beside them.");
  scene("warrant", "Neptune’s warrant", "4-12", "IV.xii.30–35",
    "Neptune orders Proteus to release Florimell. Marinell revives at the sight of her, though he cannot immediately stand. The voice defers the rest of their story.");
  scene("petition", "Irena petitions", "5-1", "V.i.3–4",
    "Grantorto withholds Irena’s inheritance. She asks the Faerie Queene for redress. The choice of Artegall prompts a backward glance at the education that equipped him to judge.");
  scene("balance", "Astraea’s pupil", "5-1", "V.i.5–8",
    "Astraea once led a boy away from his playmates. She taught him how to weigh right and wrong and when conscience calls for a relaxation of strict justice.");
  scene("bride", "Florimell’s feast", "5-3", "V.iii.1–4",
    "After captivity and betrothal Florimell becomes Marinell’s bride. The narrator leaves the full description to a herald and turns to the jousts after the meal.");
  scene("distaff", "The distaff", "5-5", "V.v.17, 20–23",
    "Artegall’s own word binds him to the Amazon after he yields. She has him disarmed and gives him a distaff. The champion who came to restore another’s rights must now spin.");
  scene("talus", "Talus hesitates", "5-6", "V.vi.9–11",
    "Britomart demands news of Artegall. Even the iron man hesitates. His distinction between the expected tyrant and the woman holding his master feeds her suspicion.");
  scene("prison", "The iron prison", "5-7", "V.vii.34–38",
    "After defeating the Amazon, Britomart stops Talus’s slaughter. She breaks into the prison, finds Artegall among the captives and turns her face aside.");
  scene("irena", "Irena restored", "5-12", "V.xii.20–27",
    "Grantorto’s axe sticks in the shield Artegall lets go. Victorious, Artegall restores Irena to her palace. A summons to court cuts short his attempt to reform the realm.");
  scene("bark", "The Beast bays", "5-12", "V.xii.39–43",
    "The Blatant Beast joins the abuse directed at the returning knight. Talus wants to answer a slanderer with his flail. Artegall forbids it.");
  scene("meeting", "One knight to another", "6-1", "VI.i.4–10",
    "Artegall meets Calidore on the road. What ended one adventure gives the next knight his first useful news of the Beast. Calidore recognises the description of its many tongues.");
  scene("garland", "A wreath for Coridon", "6-9", "VI.ix.38–44",
    "Calidore has turned aside to court a shepherdess. He lets a jealous Coridon lead the dance and gives him the crown even after winning the wrestling match himself.");
  scene("graces", "The dance dissolves", "6-10", "VI.x.10–18",
    "From cover Calidore watches the Graces dance to Colin Clout’s pipe. He steps forward to discover what he is seeing. The dancers vanish and the shepherd breaks his instrument.");
  scene("brigands", "A household taken", "6-10", "VI.x.39–43",
    "While Calidore is hunting, brigands raid the shepherds’ houses. Pastorella and Coridon are among the captives carried to a concealed island.");
  scene("flocks", "The lost flocks", "6-11", "VI.xi.18, 35–41, 51",
    "Coridon escapes the slaughter of the foster parents and guides Calidore back. They find Pastorella alive. The knight takes her away and returns the captured flocks to Coridon.");
  scene("belgard", "A guest at Belgard", "6-12", "VI.xii.2–3",
    "Just as the narrator promises to resume the hunt for the Beast, Calidore brings Pastorella to Bellamour’s castle. This homecoming needs a family history to explain it.");
  scene("foundling", "The hidden infant", "6-12", "VI.xii.4–10",
    "The tale goes back to a secret marriage and a child born in prison. Claribell’s maid saw a mark like a rose before leaving the infant in the field where a shepherd found her.");
  scene("rose", "The rose again", "6-12", "VI.xii.13–22",
    "Calidore leaves to pursue the Beast. Melissa sees the rose again. Claribell compares the times and circumstances before she and Bellamour acknowledge their daughter.");
  scene("muzzle", "An iron muzzle", "6-12", "VI.xii.33–37",
    "The Beast resorts to abuse when force fails. Calidore shuts its mouth in an iron muzzle and leads it through Faery land. Crowds come out of the towns to look.");
  scene("escape", "The chain breaks", "6-12", "VI.xii.38–41",
    "Long afterwards the Beast breaks free. The voice leaves two causes open, wicked fate or human fault. Even the verse we are reading lies within reach of the Beast’s tongue.");
  scene("moon", "The moon stands still", "m6", "Mutabilitie VI.1–2, 8–13",
    "The new argument begins with Change and her Titan ancestry. She passes Time at the silver gates and demands Cynthia’s throne. Even the moon’s wagon stops in astonishment.");
  scene("appeal", "The appeal", "m6", "Mutabilitie VI.35–36",
    "Mutabilitie challenges Jove’s fitness to judge his own cause. The appeal is sealed. The naming of Arlo Hill as the place of trial opens a story about the hill itself.");
  scene("arlo", "Diana leaves Arlo", "m6", "Mutabilitie VI.37, 42–46, 51–55",
    "Faunus betrays his hiding place with laughter and gives up Molanna’s name. The nymph’s stream joins the Fanchin. Diana abandons the woods, cursing them with wolves and thieves.");
  scene("months", "March to February", "m7", "Mutabilitie VII.28–43",
    "After the four seasons come the months. March rides a ram and sows from a bag. February comes last in a wagon drawn by two fish, his plough at his side.");
  scene("silence", "A disputed silence", "m7", "Mutabilitie VII.56–57 · Grosart text, VII.57.2",
    "Change claims the rule of all. Standard Ebooks omits the opening Ne in the second line of the next stanza. The parallel reading fits the silence that Nature finally breaks.",
    "https://www.luminarium.org/renascence-editions/queeneM.html");
  scene("verdict", "Nature decides", "m7", "Mutabilitie VII.58–59",
    "Things change, yet in changing they bring their own being to fulfilment. Nature denies sovereignty to Change, confirms Jove and dismisses the assembly.");
  scene("rest", "A prayer for rest", "m8", "Mutabilitie VIII.1–2 · Unperfite",
    "The speaker still feels the force of Change’s argument. Turning to Nature’s promise of a time beyond change, he asks to see eternal rest. The unfinished canto consists of these two stanzas.");

  const chapters = [
    ["holiness", "Holiness", "I", ["error", "giant", "grate", "knife", "child", "dragon", "service"]],
    ["temperance", "Temperance", "II", ["vow", "mammon", "library", "supper", "boat", "lake", "morning", "net"]],
    ["chastity", "Chastity", "III.i–v", ["fork", "glass", "merlin", "scarf"]],
    ["birth", "Twins", "III.vi", ["twins"]],
    ["arrival", "Beyond the fire", "III.xi", ["report", "porch", "fire", "repulse", "weaving", "bold", "warning"]],
    ["masque", "Masque", "III.xii.3–27", ["wicket", "circuits", "withdraw", "locked"]],
    ["rescue", "Rescue", "III.xii.28–43", ["wait", "brass", "pillar", "mercy", "return", "cold"]],
    ["after", "Feast", "III–IV", ["absence", "wedding"]],
    ["loss", "Friendship", "IV.iii–xii", ["cup", "recognise", "search", "forest", "arrow", "ruby", "drops", "warrant"]],
    ["justice", "Justice", "V", ["petition", "balance", "bride", "distaff", "talus", "prison", "irena", "bark"]],
    ["courtesy", "Courtesy", "VI", ["meeting", "garland", "graces", "brigands", "flocks", "belgard", "foundling", "rose", "muzzle", "escape"]],
    ["change", "Mutabilitie", "VI–VIII", ["moon", "appeal", "arlo", "months", "silence", "verdict", "rest"]],
  ];
  const order = chapters.flatMap(c => c[3]);
  const story = order.slice();
  // Move retrospective scenes before the actions that disclose them.
  const flash = { child: "error", glass: "fork", merlin: "fork", twins: "glass", wedding: "report", forest: "recognise",
    balance: "petition", foundling: "garland", arlo: "moon" };
  for (const [id, before] of Object.entries(flash)) {
    story.splice(story.indexOf(id), 1);
    story.splice(story.indexOf(before), 0, id);
  }
  const trackDefs = [
    ["watch", "Britomart", jade, ["fork", "glass", "merlin", "porch", "fire", "weaving", "bold", "warning", "locked", "wait", "brass", "return", "cold", "recognise", "talus", "prison"]],
    ["husband", "Scudamour", blue, ["report", "repulse", "absence", "search"]],
    ["masquers", "The masque", "#9b6516", ["wicket", "circuits", "withdraw"]],
    ["bride", "Amoret", wine, ["twins", "pillar", "mercy", "wedding", "forest", "arrow", "drops"]],
    ["redcrosse", "Redcrosse", wine, chapters[0][3].filter(k => k !== "grate")],
    ["prince", "Arthur and Timias", plum, ["grate", "library", "supper", "lake", "scarf", "ruby"]],
    ["guyon", "Guyon", jade, ["vow", "mammon", "boat", "morning", "net"]],
    ["alliances", "Alliances", "#8a6127", ["cup", "warrant", "bride"]],
    ["artegall", "Artegall", blue, ["petition", "balance", "distaff", "irena", "bark"]],
    ["calidore", "Calidore", "#6f503a", ["meeting", "garland", "graces", "muzzle", "escape"]],
    ["shepherdess", "Pastorella", wine, ["brigands", "flocks", "belgard", "foundling", "rose"]],
    ["change", "Nature and Change", plum, chapters.at(-1)[3]],
  ];
  const eras = chapters.map(([id, label, dates, ids]) => ({
    id, label, dates, segment: id, t0: order.indexOf(ids[0]) + .5, t1: order.indexOf(ids.at(-1)) + 1.5,
  }));
  const scale = eras.map(({ id, t0, t1 }) => ({ id, t0, t1, mode: "linear", weight: Math.max(3, t1 - t0) }));
  const when = {
    twins: "At birth", report: "Before the rescue", porch: "At the approach",
    fire: "First attempt", repulse: "After Britomart", weaving: "Inside the house", bold: "Before the watch",
    warning: "Until evening", wait: "Next day", brass: "Second watch", return: "After the rescue",
    cold: "On the return", absence: "Outside", wedding: "Before captivity", search: "After the rescue", forest: "Before the search",
    child: "In infancy", glass: "Before the quest", merlin: "Before the quest", boat: "Early morning", morning: "Third day",
    balance: "In childhood", foundling: "In infancy", escape: "Long afterwards", arlo: "Before the hearing", rest: "After the ruling",
  };
  const landmarks = new Set(["error", "child", "service", "library", "boat", "morning", "net", "glass", "twins", "fire", "warning",
    "locked", "brass", "mercy", "absence", "wedding", "forest", "search", "warrant", "distaff", "prison", "bark", "foundling", "rose",
    "escape", "arlo", "verdict", "rest"]);
  const supporting = new Set(["giant", "knife", "lake", "fork", "scarf", "merlin", "weaving", "repulse", "circuits", "wait",
    "pillar", "return", "cup", "recognise", "ruby", "talus", "meeting", "graces", "belgard", "muzzle", "appeal", "months"]);
  const events = order.map((id, i) => {
    const e = evidence[id], track = trackDefs.find(d => d[3].includes(id))[0];
    const era = eras[chapters.findIndex(c => c[3].includes(id))];
    return {
      ...e, track, books: [title], order: i + 1, readingOrder: i + 1, readingSegment: era.dates, orderSegment: era.id,
      t: story.indexOf(id) + 1, segment: "story",
      date: when[id] || e.locator.replace("Mutabilitie ", "").split(" · ")[0].split(",")[0],
      narrativeRole: flash[id] ? "flashback" : id === "rest" ? "epilogue" : "main",
      minZoom: landmarks.has(id) || supporting.has(id) ? 1 : 1.4,
      kind: id === "twins" ? "birth" : flash[id] ? "revelation" : "milestone", major: landmarks.has(id),
    };
  });
  const links = [
    ["knife", "child", "The foundling", "After the escape from Despair the story reaches back to the birth of Georgos."],
    ["boat", "morning", "At sea", "The intervening battle belongs to Arthur. Guyon’s passage of two days continues out of view.", "time-jump"],
    ["scarf", "twins", "Her birth", "The narrator goes back to the childhood of the woman who saved Timias."],
    ["absence", "wedding", "The wedding", "Book IV turns back to the trick that made Amoret a prisoner."],
    ["search", "forest", "The forest", "An explanation held over to the next canto takes us back to the cause of the search."],
    ["bark", "meeting", "First news", "Artegall’s encounter supplies the first news of the Beast on Calidore’s quest.", "causal"],
    ["belgard", "foundling", "The child", "At the castle we first learn who left the baby in the field and why."],
    ["appeal", "arlo", "The hill", "Naming the hill for the trial prompts a return to Diana’s abandonment of it."],
  ].map(([from, to, label, note, kind = "retrograde"]) => ({
    from, to, kind, label, shortLabel: label, note, books: [title],
    locator: evidence[from].locator + " · " + evidence[to].locator, refs: unique([...evidence[from].refs, ...evidence[to].refs]),
  }));
  const basis = "Read across in stanza order. Each rise follows a local story forward. Each fall goes back to an earlier scene, from the knight’s childhood to Diana’s departure from Arlo. At the heart of the curve Amoret disappears twice.";
  const uncertainty = "Heights count scenes within each adventure. Separate quests follow book order without a common calendar. The 1590 embrace ends a separate reading. Mutabilitie begins a fresh sequence and stops at the unfinished eighth canto.";
  const ticks = [["child", "Infancy"], ["dragon", "Dragon"], ["library", "Library"], ["morning", "At sea"], ["twins", "Birth"],
    ["wedding", "Marriage"], ["fire", "The fire"], ["circuits", "Masque"], ["brass", "Entry"], ["absence", "Outside"],
    ["search", "Search"], ["warrant", "Release"], ["prison", "Prison"], ["bark", "Abuse"], ["belgard", "Belgard"],
    ["escape", "Escape"], ["appeal", "Appeal"], ["rest", "Prayer"]];
  const chronology = {
    basis, uncertainty, refs: unique([...events.flatMap(e => e.refs), 2]),
    travel: "The boat vanishes during Arthur’s fight. The knight’s return to the porch sends us back to the wedding. At Belgard the story falls back by a lifetime before Melissa sees the rose again.",
  };
  const geography = {
    chart: "timeline", archetype: "warp", cartouche: [288, 37],
    calendar: "Six books and the unfinished cantos", chronology,
    warp: {
      mode: "narrative", readingScale: { unit: "passage", segments: scale },
      storyScale: { unit: "scene", yTop: 118, yBottom: 862,
        segments: [{ id: "story", t0: -3, t1: story.length + 5, weight: 1, mode: "linear" }] },
      storyLabel: "Earlier to later",
      storyTicks: ticks.map(([key, label]) => ({ segment: "story", t: story.indexOf(key) + 1, major: true, label })),
    },
    axis: { label: "Order of telling", ticks: eras.map(({ segment, t0, t1, dates }) =>
      ({ segment, label: dates, t: (t0 + t1) / 2, major: true })) },
    annotations: [
      { at: [233, 238], width: 282, title: "The boat out of sight",
        text: "II.xi.4 to II.xii.2 · Forty-six stanzas pass between departure and the third morning. While Guyon sails, Arthur fights Maleger on land." },
      { at: [555, 278], width: 282, title: "Two evenings at one door?",
        text: "III.xii.3, 26–29 · The masquers complete three turns before Britomart reaches the locked wicket. The next evening she acts at once. The poem first says iron and then brass." },
      { at: [820, 707], width: 282, title: "Why the line falls twice",
        text: "IV.i.1–3 and IV.vii.2–4 · Each time Amoret disappears, Spenser gives us the loss before the cause. The first fall takes us to the wedding masque and the second to the forest." },
      { at: [1108, 575], width: 242, title: "A new argument",
        text: "Mutabilitie VI–VIII · The gods assemble on Arlo Hill. Nature’s judgement and the speaker’s prayer sound two different endings." },
    ],
    tracks: trackDefs.map(([id, label, tint]) => ({ id, label, tint, kind: "thread" })), eras, events, links,
    dynamic: { defaultProjection: "curve-2d", projections: ["curve-2d", "story", "reading"],
      timeUnit: "Scene", playheadLabel: "Passage", bookOrder: [title] },
  };
  // At the four scenes shared by two routes, let the second reading
  // explain the connection from this traveller’s point of view.
  const readings = {
    "squire/twins": "The story of the huntress who saved Timias turns back to a birth in the woods. His rescuer and Amoretta inherit the same store of grace.",
    "squire/forest": "Amoret leaves the resting place on foot. The account gives two possible reasons for her walk. Her cry is too faint to wake the knight beside whom she had stopped.",
    "vows/wedding": "Scudamour fights twenty knights and wins a shield as well as a bride. His wedding guests take a real abduction for part of the entertainment.",
    "beast/bark": "The woods echo the barking. The Beast attacks with its voice, and even the iron man with his flail must stand by while the abuse continues.",
  };
  function thread(prefix, name, note, ids, more = []) {
    const visits = ids.map(id => {
      const { name: place, locator, note, refs } = evidence[id];
      const key = prefix + "/" + id;
      return { id: key, place, label: place, locator, note: readings[key] || note, refs };
    });
    return { name, note, stops: visits.map(v => v.place), visits, refs: unique([...visits.flatMap(v => v.refs), ...more]) };
  }
  const routes = [
    thread("amoret", "Amoret’s story", "III.vi–IV.vii · Follow both abductions in reading order. The 1590 ending stops at the embrace. Only the revision leads to the wedding account.",
      [...chapters.slice(3, 8).flatMap(c => c[3]), "search", "forest"], [2]),
    thread("redcrosse", "Una and Redcrosse", "I.i–xii · See how often the knight needs rescuing before he can deliver Una’s parents. The claim of an earlier vow survives even the victory over the dragon.", chapters[0][3]),
    thread("guyon", "The oath at the grave", "II.i–xii · Travel with Guyon from the enchanted cup to Acrasia’s capture. In Alma’s house and again at the ford the poem shares his time with Arthur.", chapters[1][3]),
    thread("mirror", "A face remembered", "III.i–IV.vi · A rider who lets others pursue a stranger has a face of her own to seek. Follow Britomart from the division of the chase to recognition at the truce.", ["fork", "glass", "merlin", "recognise"]),
    thread("squire", "Who knows Timias?", "III.v–IV.viii · The squire owes Belphoebe his life. His attempt to save her sister nearly costs him the huntress’s favour and separates him from Arthur.", ["scarf", "twins", "forest", "arrow", "ruby", "drops"]),
    thread("vows", "Alliances deferred", "IV.i–V.iii · Compare a wedding interrupted by a masque with the marriages after Cambina’s intervention and the conclusion deferred for Florimell.",
      ["wedding", "cup", "warrant", "bride"]),
    thread("justice", "The interrupted judgement", "V.i–xii · The judge becomes a captive. Even after he recovers his freedom and restores Irena, a summons leaves his work unfinished.", chapters[9][3].filter(k => k !== "bride")),
    thread("beast", "Calidore’s detour", "V.xii–VI.xii · The Beast passes from one knight’s story to the next. A shepherd’s household delays the pursuit. Even the final capture has a term.", ["bark", ...chapters[10][3]]),
    thread("change", "The claim of Change", "Mutabilitie VI–VIII · Follow the challenge from the moon’s throne to Arlo, the procession of time, the ruling and the speaker’s two-stanza reflection.", chapters[11][3]),
  ];
  return view("-timeline", "Twice taken", basis, uncertainty, bib, geography, routes,
    { places: { regions: { "The two evenings": [480, 300, 402, 365] } } });
}

// The younger twin’s foster mother is named. Her sister’s is known
// only as a nymph. Only the revised continuation supplies the wedding.
function family() {
  const bibliography = [early + "VI", standard + "4-1", standard + "3-12", early + "XII#pageindex_590",
    ...["3-5", "4-6", "4-7", "4-8", "6-9", "6-10", "6-11", "6-12"].map(id => standard + id)];
  const rows = [151, 285, 419, 579, 714, 849];
  const t = tree({ rows, left: 78, right: 1322, gap: 73, couple: 48 });
  function person(id, row, name, epithet, house, stanza, note, more = {}) {
    t.person(id, row, name, epithet, {
      w: 187, h: 61, size: 17, house, locator: "1590 · III.vi." + stanza, refs: [0], note, ...more,
    });
  }
  person("phoebe", 0, "Phoebe", "Names Belphoebe", "forest", "26–28",
    "The goddess and Venus find the twins while looking for the missing god of love. Phoebe gives the elder child to a nymph.", { kind: "god" });
  person("amphisa", 0, "Amphisa", "Of Faerie descent", "sisters", "4",
    "In the midst of Belphoebe’s story Spenser reaches back another generation to name Chrysogonee’s mother.", { major: true });
  person("venus", 0, "Venus", "Seeks her son", "garden", "26–29, 50–51",
    "Searching for Cupid, Venus takes the younger twin to the Garden of Adonis. There she gives the infant into Psyche’s care.", { kind: "god" });

  person("adonis", 0, "Adonis", "Hidden in flowers", "garden", "46–49",
    "The voice hesitates over reports that Venus hides her lover here. Adonis can die and yet persist by succession through changing forms. Cupid plays with him when he lays his darts aside.");
  person("arthur", 1, "Arthur", "Seeks his squire", "forest", null,
    "The prince knows his squire for his loyalty. When he finds him after a long separation, the wasting effects of grief make Timias unrecognisable even to Arthur.",
    { locator: "III.v.12 · IV.vii.42–46", refs: [4, 6] });
  person("nymph", 1, "A nymph", "Belphoebe’s fosterer", "forest", "28",
    "Phoebe chooses a nymph to raise the child in maidenhood. The stanza leaves her unnamed.");
  person("chrysogonee", 1, "Chrysogonee", "Bears the twins", "sisters", "4–6, 26–27",
    "Chrysogonee gives birth in her sleep. When the goddesses find her they decide to carry off the infants without waking her.", { solid: true });
  person("psyche", 1, "Psyche", "Raises two girls", "garden", "50–51",
    "Psyche shows the child entrusted to her the same care as her own daughter, Pleasure. She makes them companions.", { major: true });
  person("cupid", 1, "Cupid", "Venus’s son", "garden", "49–50",
    "The winged boy and Psyche are reconciled. Spenser names their daughter Pleasure.", { kind: "god" });

  person("timias", 2, "Timias", "Arthur’s squire", "forest", null,
    "Saved by Belphoebe at the ford, he goes hunting with her. When she sees him nursing Amoret’s wounds she questions his fidelity. Only after a dove carries the ruby back to her does Belphoebe relent.",
    { locator: "III.v.25–39 · IV.vii.23–26, 35–37 · IV.viii.6–17", refs: [4, 6, 7] });
  person("belphoebe", 2, "Belphoebe", "Elder twin", "sisters", "4, 28",
    "The story begins by asking how a child of the forest came by such grace. The answer brings her twin into view.", { solid: true });
  person("amoret", 2, "Amoret", "Younger twin", "sisters", "4, 28–29, 51–53",
    "Called Amoretta in the birth story, she grows up beside Pleasure. At court she gives her love to Scudamour.", { solid: true, aliases: ["Amoretta"] });
  person("scudamour", 2, "Scudamour", "Amoret’s husband", "vow", "53",
    "The 1590 ending gives the lovers their embrace. In the revision the knight has gone. Book IV looks back to their wedding and the abduction.",
    { locator: "1590 · III.vi.53, III.xii · leaves 590–591 · Revised III.xii.44–45, IV.i.1–3, IV.vi.34–37, 46", refs: [0, 3, 2, 1, 5] });
  person("pleasure", 2, "Pleasure", "Amoret’s companion", "garden", "50–51",
    "Psyche and Cupid’s daughter shares Amoret’s upbringing in the garden. Their common life begins after the twins have parted.");

  // In VI.xii the prince is a proposed match only. The inheritance
  // passes to the imprisoned couple before the daughter comes home.
  function belgard(id, row, name, epithet, house, locator, refs, note, extra = {}) {
    person(id, row, name, epithet, house, null, note, { locator, refs, ...extra });
  }
  belgard("islands", 3, "Lord of Many Isles", "Claribell’s father", "islands", "VI.xii.4–6, 10", [11],
    "The Lord of Many Ilands tries to choose his daughter’s husband and jails the couple when he discovers their secret. His death leaves everything to the two prisoners.",
    { aliases: ["Lord of Many Ilands"], major: true });
  belgard("picteland", 3, "Prince of Picteland", "Proposed match", "islands", "VI.xii.4–5", [11],
    "A neighbouring prince enters the family history only as the bridegroom Claribell’s father intends for her. Claribell already loves Bellamour.");
  belgard("melissa", 3, "Melissa", "Remembers the rose", "islands", "VI.xii.6–9, 14–18", [11],
    "Trusted with the infant, the handmaid hides near the place where she leaves the child. Years later she sees the same mark while dressing a young visitor and hurries to tell Claribell.");
  belgard("bellamour", 4, "Bellamour", "Lord of Belgard", "islands", "VI.xii.3–6, 11, 22", [11],
    "He finds means of visiting his wife in prison. Much later his old acquaintance Calidore brings home the child of those visits. Bellamour hears the news from Claribell and acknowledges Pastorella.",
    { aliases: ["Bellamoure"] });
  belgard("claribell", 4, "Claribell", "Mother in prison", "islands", "VI.xii.4–8, 18–21", [11],
    "She fears that her father would kill her baby. When Melissa brings news of the girl she thought dead, Claribell first sees the mark, then tests the story against the times of remembered events.",
    { solid: true });
  belgard("meliboe", 4, "Meliboe", "Finds the child", "fold", "VI.ix.14–16 · VI.xi.18 · VI.xii.9", [8, 10, 11],
    "The old shepherd has no other child. Even Pastorella believes herself his daughter. His death in the brigands’ quarrel leaves the shepherd unable to tell her story.",
    { aliases: ["Melibœe", "Melibee"] });
  belgard("wife", 4, "Meliboe’s wife", "Nurses the foundling", "fold", "VI.ix.18 · VI.xi.18, 31 · VI.xii.9", [8, 10, 11],
    "The shepherd brings home a child wrapped in his mantle. His wife nurses the girl as her own. Coridon reports the deaths of both foster parents to Calidore.");
  belgard("calidore", 5, "Calidore", "Leads her home", "fold", "VI.x.34–37 · VI.xi.51 · VI.xii.3, 11–13", [9, 10, 11],
    "Courting the shepherdess, he saves her from a tiger and later from the brigands. He leaves her with Claribell and resumes his own quest before the handmaid recognises her.");
  belgard("pastorella", 5, "Pastorella", "The rose mark", "islands", "VI.ix.14 · VI.xii.7–9, 15–22", [8, 11],
    "The narrator tells us that the shepherd found her long before revealing her parentage. A mark shaped like an opening rose carries the memory of her birth from the field to Belgard.",
    { solid: true, aliases: ["Pastorell"] });
  belgard("coridon", 5, "Coridon", "Rival and guide", "fold", "VI.ix.38–44 · VI.xi.27, 35–37, 51", [8, 10],
    "He resents the stranger competing for Pastorella. After the raid he guides Calidore to the island. Calidore entrusts him with the flocks taken from her foster parents.");

  // Union and edge notes carry their own stanza because the corresponding
  // link types have no separate locator and refs fields.
  t.link("amphisa", "chrysogonee", "parent", { note: "III.vi.4 · Chrysogonee is Amphisa’s daughter." });
  for (const child of ["belphoebe", "amoret"]) {
    t.link("chrysogonee", child, "parent", { note: "III.vi.4 · Chrysogonee gives birth to both girls." });
  }
  t.link("venus", "cupid", "parent", { note: "III.vi.50 · Venus is Cupid’s mother." });
  t.link("phoebe", "nymph", "bond", { label: "Entrusts the child", pinLabel: true, note: "III.vi.28 · Phoebe chooses the nymph to raise Belphoebe." });
  t.link("nymph", "belphoebe", "foster", { via: [[373, 352]], label: "Fosters", pinLabel: true, note: "III.vi.28 · A nymph brings up the elder girl." });
  t.link("psyche", "amoret", "foster", { label: "Fosters", pinLabel: true, note: "III.vi.51 · Psyche cares for Amoret and her own daughter alike." });
  t.marry("psyche", "cupid", ["pleasure"], { kind: "liaison", note: "III.vi.50 · The lovers have a daughter named Pleasure." });
  t.marry("amoret", "scudamour", [], { weight: 4, color: wine, note: "IV.i.1–3 · The wedding feast is the occasion for Busyran’s trick." });

  t.marry("venus", "adonis", [], { kind: "liaison", note: "III.vi.46–48 · The garden bears the name of Venus’s beloved. No descent from him to Cupid is asserted here." });
  t.link("arthur", "timias", "bond", { label: "Squire", pinLabel: true, note: "IV.vii.42–44 · Timias bows to Arthur even though Arthur fails to know him." });
  t.link("timias", "belphoebe", "bond", { note: "III.v.31–39 · IV.viii.16–17 · The huntress keeps him alive. After their quarrel she restores him to favour." });

  t.link("islands", "picteland", "bond", { note: "VI.xii.4 · Claribell’s father plans to marry his daughter to this neighbour." });
  t.link("islands", "claribell", "parent", { note: "VI.xii.4–5 · The rich lord has his daughter imprisoned." });
  t.link("claribell", "melissa", "bond", { note: "VI.xii.6, 14–17 · Claribell gives her handmaid charge of her baby." });
  t.marry("bellamour", "claribell", ["pastorella"], { kind: "secret", note: "VI.xii.5–6, 22 · The secret marriage precedes imprisonment and the birth of the child." });
  t.marry("meliboe", "wife", [], { note: "VI.xii.9 · Both take in the abandoned baby." });
  for (const carer of ["meliboe", "wife"]) t.link(carer, "pastorella", "foster", {
    note: "VI.ix.14–16 · VI.xii.9 · One shepherd finds and brings her home, his wife nurses her as their own.",
  });
  t.link("calidore", "pastorella", "bond", { note: "VI.xii.11–13 · He takes leave of his love at Belgard before the recognition." });
  t.link("coridon", "pastorella", "bond", { note: "VI.ix.10, 38–40 · Coridon’s presents fail to win her affections." });
  const { nodes, unions, edges, crossings } = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const eras = [
    { id: "birth", order: 0, label: "Birth", dates: "III.vi.4–5" },
    { id: "care", order: 1, label: "Foster care", dates: "III.vi.26–29, 50–51" },
    { id: "court", order: 2, label: "Love at court", dates: "III.vi.52–53" },
    { id: "mistake", order: 3, label: "The wounded squire", dates: "III.v · IV.vii–viii" },
    { id: "fields", order: 4, label: "The shepherds", dates: "VI.ix–xi" },
    { id: "recognition", order: 5, label: "Belgard", dates: "VI.xii" },
  ];
  const stages = {
    amphisa: [0], chrysogonee: [0, 1], belphoebe: [0, 1, 3], amoret: [0, 1, 2], scudamour: [2],
    nymph: [1, 3], arthur: [3], timias: [3], calidore: [4, 5], coridon: [4],
    pastorella: [4, 5], meliboe: [4, 5], wife: [4, 5],
  };
  for (const node of nodes) node.eraOrders = stages[node.id] || [node.generation < 3 ? 1 : 5];
  const strips = bands(rows, ["Goddesses and grandmother", "Carers and kin", "Twins and companions",
    "The planned match", "Two households", "Daughter and suitors"], { half: 49 });
  const word = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const vignettes = [
    { name: "Where the sisters grow up", locator: "1590 · III.vi.1, 28–29, 51", refs: [0],
      note: "Spenser opens with the forest where Belphoebe grew up, then leads the reader into the Garden of Adonis with Amoret.",
      marks: [word(179, 70, "The forest", 21, true), word(1206, 70, "The Garden of Adonis", 21, true)] },
    { name: "The parted twins", locator: "1590 · III.vi.4, 26–29, 50–51", refs: [0],
      note: "The twins share their birth. Amoret and Pleasure grow up together in the garden.",
      marks: [word(700, 57, "One birth, two households", 30),
        word(700, 84, "III.vi   ·   Phoebe and Venus take one child apiece.", 17, true)] },
    { name: "The choice at court", locator: "1590 · III.vi.51–53 · IV.i.1–3", refs: [0, 1],
      note: "Amoret grows up beside Pleasure, then chooses Scudamour. The later account places her loss at the wedding itself.",
      marks: [word(700, 484, "III.vi–IV.i   ·   Amoret chooses Scudamour. A wedding masque parts the pair.", 16, true)] },
    { name: "A sign remembered", locator: "VI.xii.7, 15–20", refs: [11],
      note: "The open petals recall the purple rose on the child’s breast. Melissa saw the mark in the field and sees it again at Belgard.",
      marks: [
        word(183, 581, "A mark like a rose", 21, true), word(183, 609, "VI.xii.7, 15–20", 14),
        { path: "M183 685 C149 653 124 708 150 715 C108 733 166 767 182 739 C203 770 250 729 217 715 C246 686 195 659 183 685 Z", stroke: plum, fill: "#d18b94", weight: 2 },
        { path: "M183 725 C155 695 204 678 206 708 C212 732 160 744 158 711 C156 694 189 690 191 705 C197 724 166 721 176 707", stroke: plum, weight: 2 },
        word(183, 839, "Melissa sees it twice", 18), word(183, 866, "Claribell checks the years", 16, true),
      ] },
    { name: "The child in the field", locator: "VI.ix.14 · VI.xii.6–10, 15–22", refs: [8, 11],
      note: "Here the poem lets a child know both sets of parents. The mark remembered by Melissa joins the two accounts of her infancy.",
      marks: [word(700, 517, "VI.xii   ·   A daughter returns to Belgard", 23),
        word(700, 920, "The shepherds have died. Melissa can still testify to the rose she saw on the infant’s breast.", 17, true)] },
  ];
  const geography = {
    chart: "genealogy", houses: [
      { id: "forest", name: "Phoebe’s care", color: jade }, { id: "sisters", name: "Amphisa’s line", color: plum },
      { id: "garden", name: "Garden of Adonis", color: "#905621" }, { id: "vow", name: "Marriage", color: blue },
      { id: "islands", name: "Belgard", color: wine }, { id: "fold", name: "Shepherds", color: "#30595d" },
    ],
    bands: strips, nodes, unions, edges, vignettes, dynamic: { eras },
  };
  function trace(key, name, note, steps) {
    const visits = steps.map(([who, label, locator, ref, note, id = who]) => ({
      id: key + "/" + id, place: nodes.find(n => n.id === who).name, label, locator,
      refs: Array.isArray(ref) ? ref : [ref], note,
    }));
    return { name, note, stops: visits.map(v => v.place), refs: unique(visits.flatMap(v => v.refs)), visits };
  }
  const routes = [
    trace("sisters", "Amphisa’s line", "III.vi.4–10, 26–28 · A daughter of Faerie bears twins in the woods. The narrator names each child before he tells us how either came to be.", [
      ["amphisa", "The Faerie grandmother", "1590 · III.vi.4", 0, "One stanza gives three generations in quick succession. The phrase about high birth belongs to the account of Amphisa, the twins’ grandmother."],
      ["chrysogonee", "Twice asleep", "1590 · III.vi.5–10, 26–27", 0, "First sunlight reaches Chrysogonee as she sleeps after bathing. Nine months later sleep overtakes her in the wilderness and she bears the children unawares."],
      ["belphoebe", "The first child named", "1590 · III.vi.1–4, 28", 0, "The question that opens the canto concerns Belphoebe’s grace. Only after tracing her birth does Spenser explain how a goddess gave her a share of her own name."],
      ["amoret", "Second in birth", "1590 · III.vi.4, 28, 51", 0, "Amoretta shares the inheritance of grace with the elder twin. Venus names her for the love she has lost and takes her far from the nymph who will train her sister."],
    ]),
    trace("herbs", "What the nymph teaches", "III.v.25–39, III.vi.28 · A skill passes from the foster mother through her pupil to a stranger hurt in the ford.", [
      ["phoebe", "The charge", "1590 · III.vi.27–28", 0, "Phoebe chooses a nymph to rear the child in maidenhood. The reader has already met that pupil in action, looking after a fallen squire."],
      ["nymph", "Knowledge of plants", "III.v.32, 36", 4, "Belphoebe calls herself a woodland nymph’s daughter. She knows where to look for a remedy because the nymph who nursed her taught her about herbs."],
      ["belphoebe", "A scarf for a bandage", "III.v.31–33", 4, "A pulse tells the huntress that the squire lives. She pounds a plant between stones, presses out its juice and wraps the wound. The narrator offers several possible plant names."],
      ["timias", "The patient answers", "III.v.25–26, 34–38", 4, "Timias has survived three opponents only to collapse from loss of blood. He wakes to the sight of a bow and a golden quiver beside his rescuer and takes her for a heavenly being."],
    ]),
    trace("garden", "In the garden", "III.vi.28–29, 50–51 · The girl grows up alongside the daughter of the household. Their common education begins after the twins part.", [
      ["venus", "Another child to carry", "1590 · III.vi.11–14, 26–29", 0, "Venus leaves home in search of a runaway son. Court and city offer complaints about his arrows. A search of the forest brings her a baby instead."],
      ["psyche", "A trusted foster mother", "1590 · III.vi.50–51", 0, "Venus once reviled Psyche. Now she trusts her with the child. The poem shifts from Psyche’s reconciliation with Cupid to her readiness to care for a second girl."],
      ["amoret", "Lesson in love", "1590 · III.vi.51–52", 0, "The lesson prepares Amoret to enter the public world as an example to other women. At Faery court her own conduct promptly wins admirers."],
      ["pleasure", "Two sorts of kin", "1590 · III.vi.50–51", 0, "Pleasure is Cupid and Psyche’s child. With Psyche’s equal care for the fosterling, the garden gives Amoret a companion who shares her upbringing."],
    ]),
    trace("succession", "The name of Adonis", "III.vi.29, 46–51 · Spenser places succession by changing form and the birth of a child together in the garden.", [
      ["adonis", "Perpetual succession", "1590 · III.vi.46–48", 0, "Adonis lies hidden among flowers, according to the account Spenser reports. Mortality need not end his power to generate forms. Change itself keeps that power alive."],
      ["venus", "A place kept safe", "1590 · III.vi.29, 48", 0, "The narrator hesitates between possible sites, yet gives the garden its lover’s name. Venus has shut the boar that once hurt Adonis in a cave under the mount."],
      ["cupid", "When the arrows rest", "1590 · III.vi.49–50", 0, "At the end of his visits to the world Cupid lays down his darts to play with Adonis and Psyche. Here the god hunted by his mother appears as a father."],
      ["psyche", "After exile", "1590 · III.vi.50", 0, "Psyche once suffered exclusion at Cupid’s hands. The birth of their daughter follows the account of how they came to live together again."],
      ["pleasure", "A child with a public name", "1590 · III.vi.50–51", 0, "The narrator twice names the daughter whose influence reaches gods and mortals alike. The next stanza gives her an intimate task as the new infant’s companion."],
    ]),
    trace("wedding", "The wedding", "III.vi.53, III.xii and IV.i.1–4 · Amoret’s choice endures in both endings. Only the revision leads to the account of her wedding.", [
      ["amoret", "A choice at court", "1590 · III.vi.52–53", 0, "Many admire her. She binds herself to one knight alone. The close of the episode looks ahead to an enemy who will try to force her to abandon that choice."],
      ["scudamour", "Two answers at the porch", "1590 · III.xii, leaves 590–591 · Revised III.xii.44–45", [3, 2], "In the first ending he rises and embraces Amoret. In the revision he fears Britomart dead and has already consulted her squire about going for help."],
      ["amoret", "A bride for one day", "IV.i.2–4", 1, "The new book discloses how Busyran used a performance at the feast to remove the bride. Seven months of captivity separate that day from Britomart’s intervention.", "feast"],
      ["scudamour", "The question after the duel", "IV.vi.28, 34–37, 46", 5, "Jealousy subsides when Scudamour learns who the armoured stranger is. Britomart can tell him about a halt in the shade and waking alone. Together they go in search of his wife.", "search"],
    ]),
    trace("doubt", "The sisters at the hunt", "IV.vii.23–47, IV.viii.6–22 · Belphoebe questions the squire’s faith. Neither sister speaks of their shared descent.", [
      ["amoret", "A human shield", "IV.vii.24–27, 35", 6, "Her pursuer holds Amoret between himself and Timias’s spear. Some of her hurts come from the very hand trying to rescue her."],
      ["timias", "An interrupted pursuit", "IV.vii.29–35", 6, "As Belphoebe pursues the fleeing captor, Timias turns to the injured woman. He wipes her eyes and kisses them. This is what Belphoebe sees on her return."],
      ["belphoebe", "One question", "IV.vii.35–37", 6, "The arrow that killed the captor nearly serves the huntress again. She stays her hand, challenges Timias’s fidelity and flees before he can explain."],
      ["arthur", "A name on the trees", "IV.vii.42–46", 6, "Arthur finds a man silently bowing to him in a lonely glade. The prince can read Belphoebe’s name carved on the trees but fails to recognise his squire."],
      ["timias", "A ruby and a voice", "IV.viii.6–12, 16–17", 7, "A dove carries the heart-shaped jewel back to Belphoebe and draws her after it. She first pities a stranger. When he speaks she relents and receives him again.", "ruby"],
      ["amoret", "The prince’s remedy", "IV.viii.18–22", 7, "Arthur is still looking for his squire when he finds the wounded Amoret. A few drops restore her strength. He gives the women his mount and walks beside them.", "remedy"],
    ]),
    trace("estate", "Who inherits the islands?", "VI.xii.3–10 · The match arranged by Claribell’s father fails. The estate eventually goes to the couple he locked away.", [
      ["islands", "A neighbouring alliance", "VI.xii.4", 11, "Great wealth and power give Claribell’s father the means to propose a marriage abroad. Geography enters his calculation with the proximity of Picteland."],
      ["picteland", "The intended prince", "VI.xii.4–5", 11, "The account gives no wedding to the prince. Before her father can secure this alliance, Claribell has already given her heart to Bellamour."],
      ["claribell", "A marriage known to few", "VI.xii.5–6", 11, "Once her father discovers the secret, he keeps the spouses apart in a dungeon. Claribell must conceal even the birth of her daughter."],
      ["bellamour", "Prisoners become heirs", "VI.xii.6, 10", 11, "The narrator cannot say whether gifts or favour won access to his wife. Her father’s death ends the confinement and leaves the whole estate to the couple."],
    ]),
    trace("foundling", "Who names the child?", "VI.ix.14–16, VI.xii.6–9, 18 · A child believed to be the shepherd’s daughter has passed between two households.", [
      ["claribell", "An order to foster", "VI.xii.6", 11, "Fearing what her father will do, Claribell gives the newborn to her handmaid with instructions to arrange for care away from the prison."],
      ["melissa", "Behind the bushes", "VI.xii.7–8, 14–15", 11, "She opens the bundle, sees a purple mark like an unfolding rose and wraps the infant up again. From cover she watches to see who will answer the cries."],
      ["meliboe", "The shepherd’s mantle", "VI.ix.14–16 · VI.xii.9", [8, 11], "The shepherd goes towards the noise, uncovers the baby and carries her home in his mantle. Earlier in the poem the reader knew only that he had found her in the field."],
      ["wife", "A second naming", "VI.xii.9, 18", 11, "The shepherd’s wife nurses and names her. In Melissa’s account Claribell too once named her daughter after the rose. The passage leaves that first name unstated."],
      ["pastorella", "What everyone believes", "VI.ix.14, 16–18", 8, "Even the girl thinks herself Meliboe’s daughter. She tends her little flock and waits on the guest her father has invited to the cottage."],
    ]),
    trace("contest", "From rival to guide", "VI.ix–xi · Coridon competes with the stranger for Pastorella, then leads him to the place of her captivity.", [
      ["coridon", "Gifts refused", "VI.ix.38–40", 8, "The shepherd fears a newcomer will reap the reward of his long courtship. Gifts of little birds and squirrels bring no change in Pastorella’s affections."],
      ["calidore", "Two garlands", "VI.ix.41–44", 8, "He yields the lead in the dance and gives Coridon the flower garland. After throwing his rival in a wrestling match he passes him the oak crown as well."],
      ["pastorella", "The tiger", "VI.x.34–37", 9, "While they gather strawberries a tiger rushes at her. Coridon turns and runs. Calidore fights with a shepherd’s hook. Pastorella now openly favours him."],
      ["meliboe", "The flock and household lost", "VI.x.39–43 · VI.xi.18", [9, 10], "The brigands strike while Calidore is hunting. They carry away Meliboe’s people and flocks. Both foster parents die when the captors quarrel."],
      ["coridon", "The way back", "VI.xi.27–35, 41", 10, "Having escaped the killing, Coridon reluctantly agrees to guide Calidore. The two men learn together that Coridon was mistaken about Pastorella’s death.", "guide"],
      ["calidore", "The flocks restored", "VI.xi.51", 10, "Calidore reserves the best spoils for Pastorella and gives Coridon the flocks stolen from Meliboe and his wife. The rival leaves the episode with an unexpected charge.", "flocks"],
    ]),
    trace("rose", "Recognition at Belgard", "VI.xii.11–22 · A host’s kindness turns into a family reunion after the guest who brought the girl has gone.", [
      ["calidore", "An old acquaintance", "VI.xii.3, 11–13", 11, "Bellamour remembers Calidore’s prowess in the field. Once the visitor sees Pastorella recovering he entrusts her to Claribell and resumes the hunt for the Beast."],
      ["melissa", "A morning discovery", "VI.xii.14–17", 11, "Claribell sets her handmaid to attend the guest. While dressing her, Melissa sees again the same rose she saw before leaving the child in the field."],
      ["pastorella", "Other signs", "VI.xii.18", 11, "The rose is only the first of Melissa’s proofs. She asks Claribell to consider the girl’s looks, complexion and age together."],
      ["claribell", "Checking the years", "VI.xii.19–21", 11, "An embrace follows the sight of the rose. Claribell then asks about the past, matching the times and circumstances before embracing her daughter again."],
      ["bellamour", "Acknowledgement", "VI.xii.22", 11, "Claribell runs to report her discovery. Her husband acknowledges Pastorella as his child. The narrator leaves the family together to pick up Calidore’s pursuit."],
    ]),
  ];
  return view("-kin", "The parted twins",
    "Above, the sisters grow up apart. A nymph’s knowledge passes to Belphoebe, while Psyche teaches Amoret beside her own daughter. Below, the two accounts of a shepherd’s foundling meet at Belgard. Dotted ties trace care outside the birth family.",
    "The two families illustrate different outcomes of fostering. Each group uses its own generations. The gods have no assigned ages. The wedding comes from IV.i in the revised continuation. No marriage to a suitor or inheritance by Pastorella is assumed.",
    bibliography, geography, routes, { places: { regions: regions(strips) } });
}

// A pair of leaves, joined only above the gutter. Readings have separate
// page edges, even where the two versions supply corresponding positions.
function endings() {
  const marks = [];
  const witnesses = [1, 2, 3, 5];
  const local = refs => refs.map(i => witnesses.indexOf(i));
  const a = 376, b = 1024, middle = (a + b) / 2;
  const ink = "ink", red = "red", teal = "teal";
  function card(id, x, y, w, heading, text, tint, shape = "plain", size = 24) {
    marks.push({ mark: "card", ...evidence[id], refs: local(evidence[id].refs), title: heading, ...(text && { text }), shape,
      box: [x - w / 2, y - 40, w, 80], tint, size });
  }
  function link(from, to, tint, name, note, opts = {}) {
    const e = evidence[from], f = evidence[to];
    marks.push({ mark: "link", from, to, id: from + "-" + to, name, note, tint,
      locator: e.locator + " · " + f.locator, refs: local(unique([...e.refs, ...f.refs])), weight: 2, arrow: "end", ...opts });
  }
  const words = (x, y, text, size, style = "caption", tint = ink) => marks.push({ mark: "text", at: [x, y], text, size, style, tint });
  const stroke = (points, tint, weight, line = "solid") => marks.push({ mark: "rule", points, tint, weight, line });
  for (const direction of [-1, 1]) {
    const x = dir => middle + direction * dir;
    const border = inset => [[x(0), 355 + inset], [x(90), 324 + inset], [x(260), 298 + inset],
      [x(488), 287 + inset], [x(635), 289 + inset], [x(635), 850 + inset],
      [x(487), 846 + inset], [x(256), 858 + inset], [x(90), 884 + inset], [x(0), 911 + inset]];
    for (const dy of [18, 9, 0]) {
      stroke(K.smooth(border(dy).slice(0, 5), 22), dy ? "gold" : ink, dy ? .7 : 1.8);
      stroke(K.smooth(border(dy).slice(5), 22), dy ? "gold" : ink, dy ? .7 : 1.8);
    }
    stroke([[x(635), 289], [x(635), 868]], ink, 1.8);
    stroke([[x(652), 312], [x(652), 887], [x(505), 887]], direction === -1 ? red : teal, 4);
    stroke([[x(17), 378], [x(17), 885]], "gold", .9);
  }
  stroke([[middle, 355], [middle, 929]], ink, 2);
  // Interlaced and parted rings stand for the same lovers. They are
  // emblems of proximity, not objects added to the scene.
  for (const [cx, dx] of [[a, 65], [b, 143]]) {
    for (const d of [-1, 1]) {
      const tint = d < 0 ? red : teal;
      const center = cx + d * dx;
      stroke(K.arc(center, 575, 87, 87, 0, 360, 72), tint, 6);
      stroke(K.arc(center, 575, 77, 77, 0, 360, 72), tint, 1.35);
      words(cx + d * Math.max(dx, 83), 580, d < 0 ? "Amoret" : "Scudamour", 17, "label", tint);
    }
  }
  // The book has a second scale. Each ring opens a short reading of
  // what one lover sees or imagines at the moment of the return.
  const inside = (id, x, d, heading, caption, locator, ref, note) => {
    const color = d < 0 ? red : teal;
    passage(id, heading, locator, [ref], note);
    card(id, x, 523, 124, heading, "", color, "plain", 15);
    stroke([[x - 23, 549], [x + 23, 549]], "gold", 1.3);
    stroke([[x - 23, 598], [x + 23, 598]], "gold", 1.3);
    marks.push({ mark: "text", at: [x, 623], text: caption, size: 13, style: "caption", tint: color });
  };
  const leaf = "1590 · III.xii · scan leaves 590–591";
  inside("silent", a - 83, -1, "No words", "She melts", leaf, 2,
    "Amoret’s body held pain while the enchanter ruled it. At the embrace it becomes the dwelling of delight. Neither lover speaks.");
  inside("sound", a + 83, 1, "The call", "He runs", leaf, 2,
    "Britomart calls. The sound brings Scudamour off the ground before he sees Amoret. His rush to her recalls a hunted deer reaching cool water.");
  inside("hope", b - 143, -1, "A rising hope", "She fears", "Revised III.xii.44", 1,
    "On emerging Amoret has begun to hope she will see her knight. That very expectation makes the empty place a new cause for fear.");
  inside("despair", b + 143, 1, "A long delay", "He despairs", "Revised III.xii.45", 1,
    "Scudamour has waited without a sign. He and the squire fear the flames killed Britomart. Their departure explains the absence the women have just discovered.");
  passage("envy", "Britomart’s wish", "1590 · III.xii · scan leaves 590–591", [2],
    "The lovers seem a single figure to anyone looking on. Britomart, who has brought them together, wishes for the same happiness herself.");
  card("mercy", 647, 124, 298, "Amoret stays the blow", "Busirane must undo his spell", ink, "round", 22);
  card("return", 1098, 124, 338, "The rooms vanish", "At the porch the fire is out", ink, "round", 22);
  card("embrace", a, 403, 480, "1590 · The embrace", "He hears Britomart and rises", red, "plain", 32);
  card("absence", b, 403, 480, "Revision · The absence", "He and the squire seek help", teal, "plain", 32);
  card("envy", a, 756, 466, "Britomart envies them", "The lovers seem a single figure", red);
  card("wedding", b, 756, 466, "Book IV looks back", "The wedding masque hid an abduction", teal);
  words(a, 694, "A final stanza gives the plough team rest", 16, "caption", red);
  words(b - 143, 694, "The broken arrow", 16, "caption", teal);
  words(b + 143, 694, "An earlier day", 16, "caption", teal);
  words(696, 257, "The fire is out in both readings", 18, "label");
  words(a, 825, "III.xii   ·   scan leaves 590–591", 16);
  words(b, 825, "III.xii.44–45   ·   IV.i.1–3", 16);
  link("mercy", "return", ink, "The rescue holds", "The captive’s intervention makes it possible to leave the house.");
  link("return", "embrace", red, "Scudamour waits", "In the 1590 ending Scudamour is still where Britomart left him.",
    { via: [[997, 224], [a, 224]], bend: "elbow" });
  link("return", "absence", teal, "Scudamour has left", "The later text has already sent the knight away by the time Britomart returns.",
    { via: [[b, 275]], bend: "elbow" });
  link("embrace", "envy", red, "The onlooker", "The lovers are absorbed in one another. The poem gives the last wish to the solitary onlooker.",
    { via: [[146, 403], [146, 756]], bend: "elbow" });
  link("absence", "wedding", teal, "Back to the feast", "Book IV opens with the marriage that came before Amoret’s captivity.",
    { via: [[b, 570]], bend: "elbow", line: "dashed" });
  return view("-endings", "At the porch",
    "Britomart brings Amoret out in both readings. The joined rings show the embrace in 1590. The separated rings show the revision. Only the latter leads into Book IV, which looks back to the wedding.",
    "The facing pages compare two endings of Book III. They are an imagined opening of a book. The rings stand for the lovers. A solid arrow continues the scene. A broken arrow looks back to the wedding in IV.i, beyond the scope of 1590.",
    witnesses.map(i => sources[i]), { chart: "diagram", archetype: "board", cartouche: [235, 130], subtitle: "A rescue with two endings", spec: marks },
    [], { places: {} });
}

if (require.main === module) {
  const target = process.argv[2];
  for (const build of [house, timeline, family, endings]) {
    const sheet = build();
    if (target && path.basename(target) !== sheet.id) continue;
    const { bytes, limit } = writeSheet(target || path.join(__dirname, "../../data", sheet.id), sheet);
    if (bytes > limit) throw Error(sheet.id + " exceeds its plate limit");
    console.log(sheet.id, bytes, "of", limit);
  }
}
