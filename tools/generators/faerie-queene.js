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
passage("weaving", "Love on the walls", "III.xi.27–30", [0, 4],
  "Thread of gold glints in the silk. The figures woven into the arras show the gods themselves subject to desire.");
passage("bold", "A command to advance", "III.xi.50–53", [0, 4],
  "Britomart cannot solve the inscription urging boldness, but she acts on it. In the next room gold covers the walls. Broken weapons hang there as spoils.");
passage("warning", "A limit to boldness", "III.xi.54–55", [0, 4],
  "The call to be bold recurs in the gold chamber. An iron door at the far end warns against too much boldness. Britomart takes up a watch in her armour.");
passage("wicket", "The iron wicket", "III.xii.3–5", [1, 5],
  "A whirlwind flings open the iron wicket. Ease steps out like an actor giving the prologue. The musicians and the masque follow.");
passage("circuits", "Three circuits", "III.xii.26", [1, 5],
  "The company circles the chamber three times. Britomart watches from the shadows as they pass.");
passage("withdraw", "The company returns", "III.xii.26–27", [1, 5],
  "The performers return to the room they came from. As soon as they are inside, the blast that opened the door locks it.");
passage("locked", "Too late to follow", "III.xii.26–28", [1, 5],
  "Britomart comes out of hiding after the masquers withdraw. The blast that let them through has locked the door. Force seems useless against a charm, so she stays to catch the next opening.");
passage("wait", "A day in one room", "III.xii.28–29", [1, 5],
  "She spends the next day pacing and studying the ornament of the chamber. The evening comes round again.");
passage("brass", "Through at last", "III.xii.29", [1, 5],
  "Near the end of the second watch a door described as brass flies open. This time Britomart goes straight in. Whether this is the earlier iron wicket remains uncertain.");
passage("pillar", "Amoret at the pillar", "III.xii.30–31", [1, 5],
  "The masquers have vanished. Amoret stands bound to a brass pillar. Busirane writes characters in her blood to compel her love.");
passage("mercy", "Amoret stays the blow", "III.xii.34–38", [1, 5],
  "Amoret calls to Britomart to spare the only man who can cure her. At sword point Busirane reverses his spell. The chain falls, the pillar breaks and the wound closes.");
passage("return", "The rooms vanish", "III.xii.41–43", [1, 5],
  "Britomart binds the enchanter with Amoret’s chain. On the way back she finds the splendid rooms gone and the fire at the porch extinguished.");
passage("cold", "The cold porch", "III.xii.42–43", [1, 5],
  "No flames bar the way out. Beyond the porch Britomart expects to find Scudamour where she left him.")
passage("embrace", "The embrace", "1590 · III.xii · scan leaves 590–591", [2],
  "Scudamour hears Britomart call, rises from the ground and embraces Amoret. Britomart envies their happiness. The 1590 reading ends here.");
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
const first = 367, next = 656, outside = 866, gate = 1006;
const tall = 182, opening = 132, sill = 15;
const left = 46, right = 1354;
const pen = (x, y, size = 16) => ({ at: [x, y], size, kind: "chamber" });
const pin = (x, floor, major = false) => ({ at: [x, floor - 5], offset: [0, 43], major });

// A single opening printed twice. The two leaves and their sliding bar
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

function masque(y) {
  const dress = ["hood", "horns", "plume", "long", "cap"];
  return [
    knight(572, y, "stand"),
    dress.map((hat, i) => costume(652 + i * 57, y, [wine, blue, jade, plum, wine][i], hat, "walk",
      { mask: true, dress: i % 2 ? "gown" : "robe" })),
    // These loops count the turns. Their shape and direction carry no bearings.
    K.times(3, i => K.shape(K.arrow(K.arc(763, y - 136, 83 + i * 23, 10 + i * 10, 16, 344, 32),
      { tail: 2.4, neck: 3.6, head: 8, length: 7 }), "roof", plum)),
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
    K.column(1280, next - 144, 29, 144, brass),
    amoret(1249, next),
    [next - 38, next - 44].map(y => field(1236, y, 60, 5, blue)),
    costume(1143, next, plum, "hood", "sit", { dress: "robe", hold: "book" }),
  ];
  const traces = [
    // The outer walls dissolve in the direction of the return.
    [left + 18, 281].map(x => K.line(K.opening(x, next - 150, 196, 150, "pointed"), 1.1, "guide")),
    K.times(12, i => K.line([[58 + 36 * i, next - 174], [77 + 36 * i, next - 174]], 1.25, "guide")),
    knight(136, next, "walk", { flip: true }), amoret(220, next, "walk"),
    costume(349, next, plum, "hood", "walk", { dress: "robe", flip: true }),
    K.times(9, i => K.line(K.arc(332 - 9 * i, next - 43 + 12 * Math.sin(i * Math.PI / 8), 5, 3, 0, 360, 8), 1.3)),
    // Broken swords stand for the spoils, III.xi.52.
    [627, 734, 841].map(x => [
      K.place(K.group(
        K.shape([[-6, -8], [-6, -35], [-1, -30], [4, -38], [6, -35], [6, -8]], "metal", ash),
        field(-3, -7, 6, 19, wine), field(-16, -9, 32, 6, blue),
        plate(0, 14, 5, 5, brass),
        K.shape([[-6, -44], [-1, -39], [4, -47], [6, -44], [6, -58], [0, -70], [-6, -58]], "metal", ash),
      ), x, next - 99, { turn: 38 }),
      K.place(K.group(F.HELD.sword(0, 0)), x - 24, next - 91, { turn: -54, scale: 1.25 }),
    ]),
  ];
  const ends = [
    field(39, 758, 630, 138, "#e6c599", "horizontal"),
    field(731, 758, 630, 138, "#d6d4b9", "horizontal"),
    [left, 738].map(x => [
      K.arch(x, 764, 186, 115, { style: "vault", tint: cream }),
      field(x, outside, 186, 10, shadow),
    ]),
    costume(120, outside, blue, "helmet", "reach"), amoret(151, outside, "reach"),
    K.line([[700, 754], [700, 905]], 1.3),
  ];
  const scene = K.group(porch, goldRoom(first), masque(first), goldRoom(next), inner, traces, ends);
  const places = {
    settlements: {
      Porch: pin(92, first), Fire: pin(224, first), Arras: pin(374, first),
      "Gold chamber": pin(594, first), "The masque": pin(776, first),
      "Iron wicket": pin(916, first, true), "Inner room": pin(1202, first),
      "Cold porch": pin(139, next), "Vanished rooms": pin(383, next),
      "The watch": pin(723, next), "Brass door": pin(gate, next, true), Pillar: pin(1230, next),
      "1590 · The lovers": pin(139, outside), "Revision · No one": pin(831, outside),
    },
    titles: {
      "First evening": pen(730, 62, 26), "Three turns, then the door shuts": pen(730, 99, 18),
      "III.xii.26–27": pen(730, 129, 14),
      "The masquers pass": pen(1214, 275, 17), "Britomart cannot": pen(1214, 311, 17),
      "On the return": pen(267, 450, 18), "The next evening": pen(721, 450, 20),
      "Britomart goes in": pen(1184, 450, 20),
      "The second watch draws to a close": pen(722, 605, 15),
      "1590 · The embrace": pen(445, 806, 21), "Britomart envies the pair": pen(445, 844, 16),
      "Scan leaves 590–591": pen(445, 871, 13),
      "Revision · Gone for help": pen(1146, 806, 21), "Book IV recalls the wedding": pen(1146, 844, 16),
      "III.xii.44–45": pen(1146, 871, 13),
      "One threshold?": pen(1175, 69, 18), "Iron in III.xi.54, brass in III.xii.29": pen(1175, 104, 14),
    },
    details: {
      "Scudamour turns back": { at: [121, 250], minZoom: 2 },
      "Britomart in hiding": { at: [573, 235], minZoom: 2.25 },
      "Busirane writes": { at: [1140, 540], minZoom: 2 },
      "Amoret": { at: [1244, 544], minZoom: 2 },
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
    route("first", "The 1590 ending", "III.xii · Scan leaves 590–591 end with the lovers together.", [
      ["Cold porch", "cold", "return"], ["1590 · The lovers", "embrace", "embrace"],
    ]),
    route("later", "The revised ending", "III.xii.44–45 to IV.i.1–3 · Only this reading leads to the account of the wedding.", [
      ["Cold porch", "cold", "return"], ["Revision · No one", "absence", "absence"],
    ]),
  ];
  const walk = (from, to, x, y) => ({ from, to, via: [[x, y - 6]], mode: "land" });
  const cut = (from, to, reason) => ({ from, to, directed: true, break: reason });
  const passages = [
    walk("Porch", "Fire", 150, first), walk("Fire", "Arras", 285, first), walk("Arras", "Gold chamber", 510, first),
    walk("Gold chamber", "Iron wicket", 792, first), walk("Inner room", "The masque", gate, first),
    cut("Iron wicket", "The watch", "III.xii.28–29 · Day passes. The lower scene repeats the gold chamber on the second evening."),
    walk("The watch", "Brass door", 907, next), walk("Brass door", "Pillar", 1100, next),
    cut("Pillar", "Vanished rooms", "III.xii.41–42 · The chambers disappear. The outlines at left show what the women find missing."),
    walk("Vanished rooms", "Cold porch", 268, next),
    cut("Cold porch", "1590 · The lovers", "1590 · Leaves 590–591 supply the first of two alternative scenes outside."),
    cut("Cold porch", "Revision · No one", "III.xii.44–45 · The revision replaces the embrace with an absence."),
  ];
  return view("", "The house of Busirane",
    "Read the top scene from the fire to the iron wicket. The masks make three turns and pass inside before Britomart can follow. Below, the gold chamber stands empty the next evening. Britomart enters at once. Follow the outlines back to the cold porch and choose one of the two endings.",
    "III.xi–xii · The upper rows repeat a chamber at different times. The first compresses the arrival, masque and closing of the door. The middle row puts the return beside the rescue. Rooms, colours, emblems and costumes are imagined. Aligning the iron and brass doors is a conjecture. The dungeon Scudamour describes has no fixed place here.",
    sources.slice(0, 6), { chart: "elevation", horizon: 958, allEstimated: true, cartouche: [239, 67], scale: { label: "Two evenings in Book III" } },
    routes, { scene, places, passages });
}

// Each axis counts scenes. The fall from Book III to IV runs back to
// the wedding. The smaller fall at IV.vii returns to the second abduction.
function timeline() {
  const chapters = [
    ["birth", "The twins", "III.vi", ["twins"]],
    ["arrival", "Beyond the fire", "III.xi", ["report", "porch", "fire", "repulse", "weaving", "bold", "warning"]],
    ["masque", "First evening", "III.xii.3–27", ["wicket", "circuits", "withdraw", "locked"]],
    ["rescue", "Second evening", "III.xii.28–43", ["wait", "brass", "pillar", "mercy", "return", "cold"]],
    ["after", "The missing pair", "III.xii.44–IV.i", ["absence", "wedding"]],
    ["loss", "A second loss", "IV.vi–vii", ["search", "forest"]],
  ];
  const order = chapters.flatMap(c => c[3]);
  const story = ["twins", "wedding", ...order.slice(1, order.indexOf("wedding")), "forest", "search"];
  const trackDefs = [
    ["watch", "Britomart", jade, ["porch", "fire", "weaving", "bold", "warning", "locked", "wait", "brass", "return", "cold"]],
    ["husband", "Scudamour", blue, ["report", "repulse", "absence", "search"]],
    ["masquers", "The masque", "#9b6516", ["wicket", "circuits", "withdraw"]],
    ["bride", "Amoret", wine, ["twins", "pillar", "mercy", "wedding", "forest"]],
  ];
  const eras = chapters.map(([id, label, dates, ids]) => ({
    id, label, dates, segment: id, t0: order.indexOf(ids[0]) + .5, t1: order.indexOf(ids.at(-1)) + 1.5,
  }));
  const scale = eras.map(({ id, t0, t1 }) => ({ id, t0, t1, mode: "linear", weight: Math.max(2.7, t1 - t0) }));
  const when = {
    twins: "At birth", report: "Before the rescue", porch: "At the approach",
    fire: "First attempt", repulse: "After Britomart", weaving: "Inside the house", bold: "Before the watch",
    warning: "Until evening", wait: "Next day", brass: "Second watch", return: "After the rescue",
    cold: "On the return", absence: "Outside", wedding: "Before captivity", search: "After the rescue", forest: "Before the search",
  };
  const events = order.map((id, i) => {
    const e = evidence[id], track = trackDefs.find(d => d[3].includes(id))[0];
    const era = eras[chapters.findIndex(c => c[3].includes(id))];
    const flash = ["wedding", "forest"].includes(id);
    return {
      ...e, track, books: [title], order: i + 1, readingOrder: i + 1, readingSegment: era.dates, orderSegment: era.id,
      t: story.indexOf(id) + 1, segment: "story", date: when[id] || era.label, narrativeRole: flash ? "flashback" : "main",
      kind: flash ? "revelation" : id === "twins" ? "birth" : "milestone",
      major: !["porch", "weaving", "wicket", "return", "cold"].includes(id),
    };
  });
  const links = [
    ["absence", "wedding", "The wedding", "Book IV turns back to the trick that made Amoret a prisoner."],
    ["search", "forest", "The forest", "An explanation held over to the next canto takes us back to the cause of the search."],
  ].map(([from, to, label, note]) => ({
    from, to, kind: "retrograde", label, shortLabel: label, note, books: [title],
    locator: evidence[from].locator + " · " + evidence[to].locator, refs: unique([...evidence[from].refs, ...evidence[to].refs]),
  }));
  const basis = "Read across for the order of Spenser’s stanzas and up for the order of events. After the empty porch, IV.i.1–3 takes us back to the wedding. After the search in IV.vi.46–47, IV.vii.2–4 explains a second disappearance.";
  const uncertainty = "The steps count selected scenes. Two evenings and the day between fix Britomart’s wait. The 1590 embrace ends a separate reading and falls outside this sequence.";
  const ticks = ["twins", "wedding", "report", "repulse", "warning", "withdraw", "wait", "pillar", "return", "absence", "forest", "search"];
  const chronology = {
    basis, uncertainty, refs: [0, 1, 2, 3, 6, 7, 8],
    travel: "Follow the first plunge to the wedding masque. It precedes Scudamour’s account of the dungeon. The smaller plunge returns only as far as the forest.",
  };
  const geography = {
    chart: "timeline", archetype: "warp", cartouche: [288, 37],
    calendar: "Amoret in Books III and IV", chronology,
    warp: {
      mode: "narrative", readingScale: { unit: "passage", segments: scale },
      storyScale: { unit: "scene", yTop: 118, yBottom: 862,
        segments: [{ id: "story", t0: 0, t1: story.length + 1, weight: 1, mode: "linear" }] },
      storyLabel: "Earlier to later",
      storyTicks: ticks.map((key, i) => ({ segment: "story", t: story.indexOf(key) + 1, major: true,
        label: ["Birth", "Marriage", "Report", "The fire", "Warning", "Masque", "Daylight", "Captivity", "Return", "Outside", "Forest", "Search"][i] })),
    },
    axis: { label: "Order of telling", ticks: eras.map(({ segment, t0, t1, dates }) =>
      ({ segment, label: dates, t: (t0 + t1) / 2, major: true })) },
    annotations: [
      { at: [268, 272], width: 282, title: "Two evenings at one door?",
        text: "III.xii.3, 26–29 · The masquers complete three turns before Britomart reaches the locked wicket. When the door opens again she acts at once. The poem first says iron and then brass." },
      { at: [741, 664], width: 282, title: "Why the line falls twice",
        text: "IV.i.1–3 and IV.vii.2–4 · Each time Amoret disappears, Spenser gives us the loss before the cause. The first fall takes us to the wedding masque and the second to the forest." },
    ],
    tracks: trackDefs.map(([id, label, tint]) => ({ id, label, tint, kind: "thread" })), eras, events, links,
    dynamic: { defaultProjection: "curve-2d", projections: ["curve-2d", "story", "reading"],
      timeUnit: "Scene", playheadLabel: "Passage", bookOrder: [title] },
  };
  return view("-timeline", "Twice taken", basis, uncertainty, sources, geography, [{
    name: "Amoret’s story", note: "III.vi–IV.vii · Follow the passages in reading order. Both abductions come to light after their consequences. The 1590 ending stops at the embrace.",
    stops: events.map(e => e.name), refs: unique([...events.flatMap(e => e.refs), 2]),
  }], { places: { regions: { "The two evenings": [657, 120, 442, 496] } } });
}

// The 1590 account names both of the women to whom the goddesses
// entrusted the infants. Only the revised continuation supplies the wedding.
function family() {
  const bibliography = [early + "VI", standard + "4-1", standard + "3-12", early + "XII#pageindex_590"];
  const rows = [243, 461, 675];
  const t = tree({ rows, left: 90, right: 1310, gap: 135, couple: 58 });
  function person(id, row, name, epithet, house, stanza, note, more = {}) {
    t.person(id, row, name, epithet, {
      w: 196, h: 68, size: 18, house, locator: "1590 · III.vi." + stanza, refs: [0], note, ...more,
    });
  }
  person("phoebe", 0, "Phoebe", "Names Belphoebe", "forest", "26–28",
    "The goddess and Venus find the twins while looking for the missing god of love. Phoebe gives the elder child to a nymph.", { kind: "god" });
  person("amphisa", 0, "Amphisa", "Of Faerie descent", "sisters", "4",
    "In the midst of Belphoebe’s story Spenser reaches back another generation to name Chrysogonee’s mother.", { major: true });
  person("venus", 0, "Venus", "Seeks her son", "garden", "26–29, 50–51",
    "Searching for Cupid, Venus takes the younger twin to the Garden of Adonis. There she gives the infant into Psyche’s care.", { kind: "god" });

  person("nymph", 1, "A nymph", "Belphoebe’s fosterer", "forest", "28",
    "Phoebe chooses a nymph to raise the child in maidenhood. The stanza leaves her unnamed.");
  person("chrysogonee", 1, "Chrysogonee", "Bears the twins", "sisters", "4–6, 26–27",
    "Chrysogonee gives birth in her sleep. When the goddesses find her they decide to carry off the infants without waking her.", { solid: true });
  person("psyche", 1, "Psyche", "Raises two girls", "garden", "50–51",
    "Psyche shows the child entrusted to her the same care as her own daughter, Pleasure. She makes them companions.", { major: true });
  person("cupid", 1, "Cupid", "Venus’s son", "garden", "49–50",
    "The winged boy and Psyche are reconciled. Spenser names their daughter Pleasure.", { kind: "god" });

  person("belphoebe", 2, "Belphoebe", "Elder twin", "sisters", "4, 28",
    "The story begins by asking how a child of the forest came by such grace. The answer brings her twin into view.", { solid: true });
  person("amoret", 2, "Amoret", "Younger twin", "sisters", "4, 28–29, 51–53",
    "Called Amoretta in the birth story, she grows up beside Pleasure. At court she gives her love to Scudamour.", { solid: true, aliases: ["Amoretta"] });
  person("scudamour", 2, "Scudamour", "Amoret’s husband", "vow", "53",
    "The 1590 ending gives the lovers their embrace. In the revision the knight has gone. Book IV looks back to their wedding and the abduction.",
    { locator: "1590 · III.vi.53, III.xii · leaves 590–591 · Revised III.xii.44–45, IV.i.1–3", refs: [0, 3, 2, 1] });
  person("pleasure", 2, "Pleasure", "Amoret’s companion", "garden", "50–51",
    "Psyche and Cupid’s daughter shares Amoret’s upbringing in the garden. Their common life begins after the twins have parted.");

  // Union and edge notes carry their own stanza because the corresponding
  // link types have no separate locator and refs fields.
  t.link("amphisa", "chrysogonee", "parent", { note: "III.vi.4 · Chrysogonee is Amphisa’s daughter." });
  for (const child of ["belphoebe", "amoret"]) {
    t.link("chrysogonee", child, "parent", { note: "III.vi.4 · Chrysogonee gives birth to both girls." });
  }
  t.link("venus", "cupid", "parent", { note: "III.vi.50 · Venus is Cupid’s mother." });
  t.link("phoebe", "nymph", "bond", { label: "Entrusts the child", pinLabel: true, note: "III.vi.28 · Phoebe chooses the nymph to raise Belphoebe." });
  t.link("nymph", "belphoebe", "foster", { label: "Fosters", pinLabel: true, note: "III.vi.28 · A nymph brings up the elder girl." });
  t.link("psyche", "amoret", "foster", { label: "Fosters", pinLabel: true, note: "III.vi.51 · Psyche cares for Amoret and her own daughter alike." });
  t.marry("psyche", "cupid", ["pleasure"], { kind: "liaison", note: "III.vi.50 · The lovers have a daughter named Pleasure." });
  t.marry("amoret", "scudamour", [], { weight: 4, color: wine, note: "IV.i.1–3 · The wedding feast is the occasion for Busyran’s trick." });

  const { nodes, unions, edges, crossings } = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  // Use the stages of the twins’ story instead of dating the goddesses.
  const eras = [
    { id: "birth", order: 0, label: "Birth", dates: "III.vi.4–5" },
    { id: "care", order: 1, label: "Foster care", dates: "III.vi.26–29, 50–51" },
    { id: "court", order: 2, label: "Love at court", dates: "III.vi.52–53" },
  ];
  const stages = {
    amphisa: [0], chrysogonee: [0, 1], belphoebe: [0, 1], amoret: [0, 1, 2], scudamour: [2],
  };
  for (const node of nodes) node.eraOrders = stages[node.id] || [1];
  const strips = bands(rows, ["Goddesses and grandmother", "Carers and kin", "Twins and companions"], { half: 68 });
  const word = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const vignettes = [
    { name: "Where the sisters grow up", locator: "1590 · III.vi.1, 28–29, 51", refs: [0],
      note: "Spenser opens with the forest where Belphoebe grew up, then leads the reader into the Garden of Adonis with Amoret.",
      marks: [
        word(212, 75, "The forest", 26, true), word(212, 107, "III.vi.1, 28", 15),
        word(1188, 75, "The Garden of Adonis", 26, true), word(1188, 107, "III.vi.29, 51", 15),
      ] },
    { name: "The parted twins", locator: "1590 · III.vi.4, 26–29, 50–51", refs: [0],
      note: "The twins share their birth. Amoret and Pleasure grow up together in the garden.",
      marks: [
        word(700, 72, "One birth, two households", 37),
        word(700, 114, "Phoebe and Venus find the sleeping mother and take one child apiece.", 21, true),
      ] },
    { name: "The choice at court", locator: "1590 · III.vi.51–53 · IV.i.1–3", refs: [0, 1],
      note: "Amoret grows up beside Pleasure, then chooses Scudamour. The later account places her loss at the wedding itself.",
      marks: [
        word(700, 799, "Amoret grows up with Pleasure, far from her twin.", 24),
        word(700, 839, "At court she chooses Scudamour. A wedding masque parts the bride and groom.", 19, true),
        word(700, 877, "III.vi.51–53   ·   IV.i.1–3", 14),
      ] },
  ];
  const geography = {
    chart: "genealogy", houses: [
      { id: "forest", name: "Phoebe’s care", color: jade }, { id: "sisters", name: "Amphisa’s line", color: plum },
      { id: "garden", name: "Garden of Adonis", color: "#905621" }, { id: "vow", name: "Marriage", color: blue },
    ],
    bands: strips, nodes, unions, edges, vignettes, dynamic: { eras },
  };
  return view("-kin", "The parted twins",
    "Amoret at the pillar has two family stories. Follow Chrysogonee to both daughters. Then follow the dotted lines to see who raised each child. Psyche’s daughter Pleasure grows up alongside Amoret.",
    "The rows set blood relations beside the people who care for the children. They give no ages to the gods. III.vi supplies the family story and Amoret’s choice. The marriage comes from IV.i in the revised continuation.",
    bibliography, geography, [
      { name: "Amphisa’s line", stops: ["Amphisa", "Chrysogonee", "Belphoebe", "Amoret"], refs: [0],
        note: "III.vi.4 · The sisters are twins. Belphoebe is born first." },
      { name: "In the garden", stops: ["Venus", "Psyche", "Amoret", "Pleasure"], refs: [0],
        note: "III.vi.28–29, 50–51 · Venus brings the younger twin to the garden. Psyche raises her alongside Pleasure." },
      { name: "The wedding", stops: ["Amoret", "Scudamour"], refs: [0, 3, 2, 1],
        note: "III.vi.53, III.xii and IV.i.1–3 · Her choice endures in both endings. Only the revision leads to the account of their wedding." },
    ], { places: { regions: regions(strips) } });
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
    marks.push({ mark: "card", ...evidence[id], refs: local(evidence[id].refs), title: heading, text, shape,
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
  passage("envy", "Britomart’s wish", "1590 · III.xii · scan leaves 590–591", [2],
    "The lovers seem a single figure to anyone looking on. Britomart, who has brought them together, wishes for the same happiness herself.");
  card("mercy", 647, 124, 298, "Amoret stays the blow", "Busirane must undo his spell", ink, "round", 22);
  card("return", 1098, 124, 338, "The rooms vanish", "At the porch the fire is out", ink, "round", 22);
  card("embrace", a, 403, 480, "1590 · The embrace", "He hears Britomart and rises", red, "plain", 32);
  card("absence", b, 403, 480, "Revision · The absence", "He and the squire seek help", teal, "plain", 32);
  card("envy", a, 756, 466, "Britomart envies them", "The lovers seem a single figure", red);
  card("wedding", b, 756, 466, "Book IV looks back", "The wedding masque hid an abduction", teal);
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
    "The facing pages compare two endings of Book III. They are an imagined opening of a book. The rings stand for the lovers. The 1590 text ends without the backward glance at the wedding in IV.i.",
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
