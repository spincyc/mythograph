// node tools/generators/elder-race.js [data/elder-race-VIEW]
// Separate cross-sections, a sequence of disclosures and a comparison of speakers.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const { person } = require("../kit/figures");
const { box, ring, shape, line, group, times } = K;

const groupId = "elder-race";
const novels = ["Elder Race", "Engines of Reason"];
const shared = { companion: groupId, title: novels[0], author: "Adrian Tchaikovsky",
  category: "Science fiction", preview: [0, 0, 1400, 960] };
const sample = "https://bingebooks.com/book/elder-race";
const excerpt = "https://us.macmillan.com/books/9781250388308/enginesofreason/";
const publisher = "https://us.macmillan.com/books/9781250768711/elderrace/";
const review = "https://www.eyrie.org/~eagle/reviews/books/1-250-76871-3.html";
const limits = [
  "The BingeBooks sample ends at the door. Macmillan supplies the ban on intervention. Russ Allbery’s possible exception belongs to his review.",
  "Macmillan’s opening switches from Sendra to Nyr without dating the lesson. The figure in the half-light and the party’s fate remain unknown.",
];
function book(i, sources, routes = []) {
  return { title: novels[i], limits: limits[i], sources, routes };
}
function publish(sheet) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, { ...shared, ...sheet });
  if (sheet.anchors) {
    // The kit measures numerical points. Restore anchor references after its checks.
    const { anchors, places } = sheet;
    const settlements = Object.fromEntries(Object.entries(places.settlements).map(([name, spot]) => {
      const key = Object.keys(anchors).find(k => anchors[k] === spot.at);
      assert.ok(key, name);
      return [name, { ...spot, at: key }];
    }));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), { ...places, settlements });
  }
  const { bytes, limit } = weigh(spec);
  assert.ok(bytes < limit, sheet.id);
  console.log(sheet.id, bytes, limit);
}

const cut = (from, to, reason) => ({ from, to, directed: true, break: reason });
const dawn = "Lynesse · The scene breaks between making camp and setting out at dawn.";
const descent = "Sendra · The scene breaks at the rim. It resumes below with the door already withdrawn.";
const foot = 48, top = 260, left = 940, right = left + 4 * foot, base = top + 10 * foot;
const anchors = {
  camp: [87, 691], pass: [275, 548], door: [535, 372],
  barrows: [774, 206], rim: [left, top], slot: [right, base - 177], light: [1260, 691],
};
const slope = [[16, 744], [87, 709], [145, 665], [132, 623], [202, 578], [279, 574],
  [361, 555], [424, 476], [474, 414], [535, 388], [682, 388]];
function mountain() {
  const [cx, sill] = anchors.door;
  const cy = sill - 110;
  // Lynesse rejects the pointed roof and the bricks in the tapestries.
  // A single unbroken stone face rises beyond the two speakers.
  const high = K.rough([[16, 516], [84, 430], [141, 467], [253, 348], [303, 390], [414, 243], [682, 228]],
    { seed: 26, amp: 15, closed: false });
  const rock = [[401, 16], [682, 16], [682, 777], [514, 777], [574, 641], [569, 537], [428, 440], [401, 394]];
  return group(
    K.ground(high, 777, { hatch: null, tint: "#b4c0ba", kind: "interior" }),
    K.hachures(high.filter(([x]) => x < 400), { length: 24, gap: 11 }),
    shape(rock, "foundation", "#94aaa6"),
    shape([[401, 16], [432, 16], [429, 291], [438, 405], [401, 394]], "interior", "#647a79"),
    shape([[655, 16], [682, 16], [682, 388], [655, 388]], "interior", "#c3cbc0"),
    shape(ring(cx, cy, 110, 110, 72), "metal", "#47575b"),
    line(K.arc(cx, cy, 115, 115, 114, 304, 40), 2.5),
    K.ground(slope, 777, { tint: "#cbb897", hatch: null }),
    K.hachures(slope, { length: 22, gap: 8 }),
    K.ground(K.rough([[16, 768], [103, 721], [138, 675], [174, 636], [310, 624],
      [393, 590], [489, 468], [567, 422], [682, 419]], { closed: false, amp: 9, seed: 10 }),
      777, { tint: "#e6d5b1", kind: "interior", hatch: null }),
    K.ground(K.rough([[370, 775], [534, 606], [590, 497], [682, 456]],
      { closed: false, amp: 14, seed: 11 }), 777, { tint: "#958365", kind: "foundation" }),
    K.ground(K.rough([[478, 774], [534, 734], [610, 624], [682, 582]],
      { closed: false, amp: 18, seed: 12 }), 777, { tint: "#bfa884", kind: "interior", hatch: null }),
    person(202, 577, { scale: 7.3, pose: "hold", hair: "#c4a46a", skin: "#dde0c5", tint: "#28605b" }),
    person(340, 559, { scale: 8, pose: "hold", flip: true, dress: "cloak", tint: "#b54432" }),
    // Sound travels back down the pass to Esha, short of the tower.
    [10, 19, 30].map(r => line(K.arc(314, 442, r, r, 159, 218, 9), 2.2)),
  );
}
function shaft() {
  const rnd = K.dice(19);
  const lower = top + foot;
  const ledge = right + 16;
  const face = [[716, top], [left, top], [left, base], [1384, base], [1384, 777], [716, 777]];
  const upper = [[right, top], [1384, top], [1384, 439], [right, 439]];
  const roots = (x, w, side) => group(
    shape(box(x, top, w, foot), "interior", "#99825e", "diagonal"),
    times(26, i => {
      const a = x + w * (i + 0.5) / 26;
      return line([[a, top - 1], [a + rnd(-3, 3), top + 12], [a + rnd(-5, 5), rnd(top + 14, lower - 2)]], 0.7);
    }),
    times(5, i => {
      const a = side > 0 ? left : right, y = top + 3 + 7 * i;
      return line([[a, y], [a + side * rnd(4, 8), y + 1], [a + side * rnd(8, 16), y + rnd(4, 10)]], 1.1);
    }));
  // The scale stops at the shaft. Six emblems count the shapes in the
  // chamber without specifying their size, spacing or order in the room.
  function shell(x, y) {
    return group(shape(ring(x, y, 21, 14, 18), "metal", "#939e9a"),
      shape(K.arc(x, y + 3, 18, 14, 162, 345, 12), "glass", "#c3ccbe"),
      shape(ring(x + 13, y + 2, 4, 4, 10), "interior", "#282934"),
      times(3, i => line([[x - 21 + i * 6, y], [x - 17 + i * 6, y + 12], [x - 11 + i * 6, y + 15]], 1.7)));
  }
  const scale = 16;
  const hand = 0.16 * scale;
  return group(
    K.ground(K.smooth([[716, 239], [756, 214], [818, 211], [882, 249], [left, top]], 12), top + 1, { tint: "#788767" }),
    K.ground(K.smooth([[right, top], [1187, 245], [1262, 212], [1310, 209], [1384, 235]], 10), top + 1, { tint: "#788767" }),
    shape(face, "foundation", "#bfab88"), shape(upper, "foundation", "#bfab88"),
    shape(box(left, top, right - left, base - top), "interior", "#8aa39d"),
    shape(box(ledge, 439, 1384 - ledge, base - 439), "interior", "#d7cba4"),
    roots(716, left - 716, 1), roots(right, 1384 - right, -1),
    times(11, i => line([[left - 18, top + i * foot], [left - (i % 5 ? 7 : 0), top + i * foot]], i % 5 ? 1 : 2)),
    line([[left - 18, top], [left - 18, base]], 1.5),
    line([[left, top - 13], [left, top - 22], [right, top - 22], [right, top - 13]], 1.2),
    line([[left + 32, base - 25], [left + 32, top + 78]], 3.5, "cable"),
    line([[left + 24, top + 89], [left + 32, top + 75], [left + 40, top + 89]], 2),
    shape(box(right, 439, ledge - right, base - 439), "metal", "#d79a5c", "horizontal"),
    line([[right, 438], [right, base]], 3),
    [15, 24, 34].map(r => line(K.arc(right, anchors.slot[1], r, r, -60, 60, 12), 2.8)),
    person(right - 30 * hand, base, { scale, pose: "reach", tint: "#994537", hose: "#333e51" }),
    times(6, i => shell(1203 + (i % 3) * 61, 574 + Math.floor(i / 3) * 50)),
  );
}
function sections() {
  const locations = {
    camp: ["Evening camp", [0, 41]], pass: ["The pass", [0, 55]], door: ["Round door", [0, -87]],
    barrows: ["Barrow country", [26, -10]], rim: ["Shaft rim", [0, -73]],
    slot: ["Metal lip", [-34, -110]], light: ["Chamber", [0, 30]],
  };
  const visit = (id, key, label, locator, note, event, item, refs = [0]) => ({
    id, place: locations[key][0], label, locator, note, refs,
    links: [
      { label: "In reading order", hash: "#elder-race-timeline?event=" + event },
      ...(item ? [{ label: "Who speaks?", hash: "#elder-race-voices?item=" + item }] : []),
    ],
  });
  const path = (name, note, ...visits) => [{ name, major: true, note, visits, stops: visits.map(v => v.place),
    refs: [...new Set(visits.flatMap(v => v.refs))] }];
  return {
    id: groupId, name: "Two thresholds", sources: [sample, excerpt, publisher], anchors,
    note: "On the left, Lynesse turns to Esha before reaching Nyr’s door. On the right, follow the dashed call up to the rim. Only after a break in the telling can Sendra put a hand to the slot. The scenes have separate scales. The ticks mark feet, using Sendra’s rough dimensions for the shaft alone. The tower’s proportions, path bends, poses, clothes and chamber are schematic. The six emblems count shapes, without fixing their positions.",
    geography: { chart: "elevation", cartouche: [185, 69], horizon: 952, allEstimated: true,
      scale: { label: "THE SHAFT ALONE IS IN FEET" } },
    scene: group(mountain(), shaft(), line([[699, 22], [699, 937]], 2),
      [16, 716].map(x => line([[x, 788], [x + 666, 788]], 1.5))),
    places: {
      settlements: Object.fromEntries(Object.entries(locations).map(([key, [name, offset]]) =>
        [name, { at: anchors[key], offset, major: true, kind: "illustrated" }])),
      titles: {
        "Elder Race": [190, 232, 0, 22, "polity"], "Before the door": [190, 279, 0, 29, "chamber"],
        "Lynesse answers Esha": [190, 323, 0, 23, "warning"],
        "Esha": [200, 435, 0, 16, "region"], "Lynesse": [335, 403, 0, 16, "region"],
        "“The ancient compact still stands.”": [312, 684, 0, 20, "chamber"],
        "Engines of Reason": [1048, 76, 0, 24, "polity"],
        "Sendra hears a voice from below": [1048, 126, 0, 26, "chamber"],
        "About four feet": [1036, 218, 0, 17, "chamber"],
        "Roots · top foot": [1259, 352, 0, 17, "chamber"], "Smooth walls": [1259, 398, 0, 17, "region"],
        "Irkon": [819, 383, 0, 19, "region"], "A door": [819, 415, 0, 19, "chamber"],
        "Blennardt": [819, 491, 0, 18, "region"], "Metal and open": [819, 523, 0, 19, "chamber"],
        "About ten feet": [819, 692, 0, 17, "chamber"],
        "After the break": [1268, 481, 0, 17, "region"], "Sendra feels metal": [1268, 518, 0, 21, "warning"],
        "An Elder’s duties": [347, 840, 0, 23, "polity"],
        "Her family counts on Nyr’s help.": [347, 883, 0, 22, "chamber"],
        "His orders forbid it.": [347, 920, 0, 22, "warning"],
        "Six motionless shapes": [1048, 840, 0, 23, "polity"],
        "Kaille names them from legend.": [1048, 883, 0, 22, "chamber"],
        "Something else moves.": [1048, 920, 0, 22, "warning"],
      },
      details: { "Zigzag ascent": { at: [437, 473], minZoom: 2.2, offset: [0, 24] },
        "A voice reaches the rim": { at: [972, 346], minZoom: 2.1, offset: [23, 15] } },
      regions: { "Lynesse and Esha": [15, 15, 670, 930], "Sendra below the moor": [715, 15, 670, 930] },
    },
    passages: [cut("Evening camp", "The pass", dawn),
      { from: "The pass", to: "Round door", via: [[360, 535], [418, 468], [466, 404]], mode: "land" },
      { from: "Barrow country", to: "Shaft rim", via: [[819, 201], [882, 237]], mode: "land" },
      cut("Shaft rim", "Metal lip", descent),
      { from: "Metal lip", to: "Chamber", via: [[1151, 652], [1176, 687]], mode: "land" }],
    books: [
      book(0, [sample, publisher], path("Lynesse and Esha", "Lynesse · Evening to dawn. The climb stops at a door without a handle.",
        visit("climb/camp", "camp", "A second look", "Lynesse · Evening before the scene break",
          "Lynesse sees the tower again. She wonders whether she stood here as a child. Esha would prefer a bell to summon the Elder.", "bell"),
        visit("climb/compact", "pass", "Esha hears the pact", "Lynesse · Dawn, the question in the silent pass",
          "Esha doubts the Elder will even let them in. Lynesse replies that her family can still call on his promise. The two women have yet to reach him.", "compact", "esha"),
        visit("climb/door", "door", "No answer yet", "Lynesse · Final sentence of the sample · Macmillan, Book Details",
          "The sample ends at a plain round door. Macmillan identifies the Elder as Nyr, an anthropologist under orders to stay out of local affairs.", "door", "nyr", [0, 1]))),
      book(1, [excerpt], path("Sendra and Kaille", "Sendra · From the collapse of the turf to the first light underground. The descent falls in a scene break.",
        visit("moor/call", "barrows", "A voice in the dark", "Sendra · Irkon’s disappearance",
          "Irkon disappears and calls up about a hole, then a door. Blennardt looks down and confirms both. Sendra is still some way off.", "call", "irkon"),
        visit("moor/rim", "rim", "Sendra looks down", "Sendra · Kaille brings him to the shaft, before Blennardt descends",
          "The shaft looks square, roughly four feet across and ten deep. Roots show in the top foot of this collapse. Blennardt climbs down and calls back that the door is metal and open.", "rim", "blennardt"),
        visit("moor/slot", "slot", "Metal under his hand", "Sendra · First paragraph after the scene break",
          "The door has slid away. Sendra feels metal around the slot it left. Kaille lends him a shoulder to walk through.", "touch", "sendra"),
        visit("moor/light", "light", "Six shapes", "Sendra · Irkon’s fingers and the last movement",
          "Irkon touches something and light spreads. Kaille recognises the servants of Lucef Half-Elder. The six shapes stay still when something moves at the edge of the light.", "legend", "kaille"))),
    ],
  };
}
publish(sections());

// The two excerpts are read in publication order. All coordinates on this
// axis count selected passages, including recalled scenes and reported speech.
function chronicle() {
  const events = [], segments = [], eras = [], ticks = [];
  function chapter(i, id, label, where, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: id !== "lesson" });
    eras.push({ id, t0, t1, segment: id, label });
    ticks.push({ t: (t0 + t1) / 2, segment: id, label: where, major: true });
    for (const [key, track, name, date, scene, note, kind = "milestone"] of rows) {
      const speaker = i === 0 ? "Lynesse" : id === "lesson" ? "Nyr" : "Sendra";
      events.push({ id: key, track, name, date, note, kind, locator: speaker + " · " + scene,
        major: true, t: events.length + 0.5, readingOrder: events.length + 1, segment: id, era: id,
        books: [novels[i]], refs: [i] });
    }
  }
  chapter(0, "memory", "Elder Race · Two climbs", "Childhood to evening camp", [
    ["pursuit", "thought", "The pursuit", "Childhood", "War-shrine pilgrimage",
      "Lynesse recalls the cerkitts tracking her up the landslip. The court had come to honour earlier victories. She slipped away to climb."],
    ["tower", "sight", "A single rock", "First climb", "The tapestries and the overhang",
      "She stopped when she saw the tower. Artists gave it bricks and a pointed roof. The building she remembers seems carved out of the mountainside.", "discovery"],
    ["again", "sight", "Here again?", "Evening", "Second sight of the tower",
      "This time Lynesse is grown. She may be standing where she stopped as a child, but she cannot be sure."],
    ["bell", "voice", "Esha’s bell", "Camping", "Before the scene break",
      "Esha proposes a bell that would summon the Elder. Lynesse thinks she would have rung it as a child out of sheer curiosity."],
  ]);
  chapter(0, "climb", "Elder Race · The ascent", "At dawn", [
    ["quiet", "sense", "Unease", "The pass", "Dawn after the scene break",
      "No animal calls reach Lynesse. She feels something almost like a sound beyond her hearing. The silence leaves the cause of her unease open."],
    ["question", "voice", "Will he open?", "Uphill", "Esha’s question",
      "Esha Free Mark wonders whether the Elder would even open his door. Getting his help seems still less certain."],
    ["compact", "voice", "Lynesse replies", "The pact", "Reply to Esha",
      "Lynesse insists that the old compact holds. Esha hears her answer while they are still climbing."],
    ["door", "sight", "Round door", "Arrival", "Last sentence in the sample",
      "The two women stand at a round door without fittings. The sample ends before the Elder replies."],
  ]);
  chapter(1, "moor", "Engines of Reason · Sendra", "Above the shaft", [
    ["count", "thought", "Four left?", "The flight", "The wounded leader counts survivors",
      "Sendra, once Sendr of the Enclave and now Sendreth Brand-Mark, thinks as few as four of his sixty-eight survived the attack."],
    ["barrows", "thought", "Burials?", "The moor", "Blennardt names the barrow country",
      "Two stories put regents or the servants of Lucef Half-Elder below the mounds. Earlier attempts to dig turned up soil."],
    ["call", "voice", "Irkon calls", "The fall", "Irkon disappears",
      "His companions hear him announce a hole, then a door. Sendra props himself up on his elbows."],
    ["look", "voice", "Both there", "From above", "Blennardt peers down",
      "Blennardt confirms both discoveries from the rim. Sendra asks Kaille to help him get there."],
    ["rim", "sight", "Roots", "At the rim", "Kaille brings Sendra to the edge",
      "Sendra can see a square shaft, the roots at the top and smooth earth below. The shaft looks about four feet across and ten deep.", "discovery"],
    ["metal", "voice", "Metal and open", "From below", "Blennardt climbs down",
      "Now Blennardt calls up from below. She reports metal, then an open doorway. Sendra is still above."],
  ]);
  chapter(1, "below", "Engines of Reason · Below", "After the break", [
    ["touch", "sense", "A metal edge", "The slot", "First paragraph after the scene break",
      "Sendra can feel the metal surround of the slot in the wall. This is his first direct evidence for the material. The door itself has withdrawn.", "discovery"],
    ["shoulder", "sense", "Kaille’s help", "Crossing", "Sendra volunteers to go first",
      "Sendra goes first with his weight on Kaille’s shoulder. His bravado depends on her strength."],
    ["glow", "sight", "A slow light", "Inside", "Irkon touches something",
      "Irkon’s touch brings a crackle and the chamber grows lighter. He has burnt his fingers. Six curled forms become visible."],
    ["legend", "voice", "Kaille names six", "The legend", "After Irkon’s touch",
      "Kaille calls the motionless forms the servants of Lucef Half-Elder. The name comes from the story about the barrows."],
    ["move", "sight", "Movement", "Half-light", "Last lines before Nyr",
      "The six remain still. Something at the edge of the light moves into view. Sendra entertains both disaster and rescue."],
  ]);
  chapter(1, "lesson", "Engines of Reason · Nyr", "In the classroom", [
    ["pupils", "sight", "Three pupils", "Roll call", "The Regent’s children",
      "Osteg works at sums. Allenesse adds a border to her equations and Erinesse turns to her correspondence. Nyr has one more pupil to visit."],
    ["weight", "sense", "A buried response", "The drawing", "Allenesse’s interwoven animals",
      "The drawing stirs an old distress in Nyr. He can postpone feeling it and smile for the children."],
    ["sara", "thought", "Two logics", "Sara’s board", "The last pupil’s incantations",
      "Nyr reads the incantations of Lyn’s daughter as instructions for ancestral machines. She has started on the distinct logic of his own people."],
    ["motion", "voice", "Motion", "The lesson", "Nyr takes his place",
      "Nyr draws his lesson on motion from his tower’s database. Much of his work lies in finding words that his pupils can understand."],
  ]);

  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  function link(from, to, kind, label, note) {
    const a = byId[from], b = byId[to];
    return { from, to, kind, label, note, shortLabel: label, certainty: "inferred",
      locator: a.locator + " · " + b.locator, books: a.books, refs: a.refs };
  }
  const links = [
    link("tower", "again", "foreshadow", "The same view?", "The second sight of the tower recalls the first. The two viewing points may differ."),
    link("question", "compact", "causal", "A reply to Esha", "The compact answers Esha’s question before either woman reaches the door."),
    link("call", "rim", "causal", "A closer look", "After hearing about a door Sendra wants to see for himself."),
    link("metal", "touch", "convergence", "Metal by touch", "The report and the sensation agree about the metal. The break between them conceals the descent."),
    link("barrows", "legend", "foreshadow", "An old story", "One story about the mounds gives Kaille a name for what she sees below."),
    link("glow", "legend", "causal", "Light on six", "Increasing light lets Kaille see the six shapes that she identifies."),
    link("pupils", "weight", "causal", "The border", "The animals Allenesse draws around her work remind Nyr of things he would rather forget."),
  ];
  const basis = "Read the Lynesse sample first, then Sendra and Nyr in Macmillan’s excerpt. Each step counts one selected passage. Lynesse remembers her first climb two Storm-seasons earlier.";
  const uncertainty = "Sendra sees the shaft before Blennardt calls up about the metal. A scene break conceals the descent. The change of narrator gives no time for Nyr’s lesson relative to the chamber.";
  const routes = novels.map((title, i) => book(i, [i ? excerpt : sample], [{
    name: i ? "From Sendra to Nyr" : "Two climbs",
    note: i ? "Sendra · A report becomes a sensation. Nyr · A change of narrator brings a new use of the word magic."
      : "Lynesse · A memory, an evening camp and a morning exchange precede the arrival at the tower.",
    stops: events.filter(e => e.books.includes(title)).map(e => e.name), refs: [0], major: true,
  }]));
  return {
    id: "elder-race-timeline", name: "Before the answer", sources: [sample, excerpt], note: basis + " " + uncertainty,
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Selected passages in reading order", cartouche: [285, 38],
      chronology: { basis, uncertainty, refs: [0, 1] },
      scale: { segments, unit: "passage", xLeft: 162, xRight: 1354, breakGap: 20 },
      eras, axis: { ticks }, events, links,
      tracks: [
        { id: "thought", label: "In mind", sublabel: "Memory and belief", tint: "#6a456d" },
        { id: "voice", label: "Aloud", sublabel: "Questions and claims", tint: "#8c5d2a" },
        { id: "sight", label: "In sight", sublabel: "What the eye finds", tint: "#166260" },
        { id: "sense", label: "Felt", sublabel: "Body and feeling", tint: "#a03128" },
      ],
      annotations: [
        { at: [170, 775], width: 177, title: "Two visits", text: "The child stops on the landslip. The grown woman goes on to the door." },
        { at: [383, 182], width: 175, title: "Who hears?", text: "Esha hears the compact. The sample gives no reply from the Elder." },
        { at: [628, 771], width: 220, title: "Who feels?", text: "Blennardt reports metal. Only across the break does Sendra feel the edge." },
        { at: [907, 178], width: 220, title: "Who moves?", text: "Kaille names six servants. All six stay still when something steps into the light." },
      ],
    },
    passages: [
      cut(byId.tower.name, byId.again.name, "Lynesse · The memory of the first ascent gives way to an evening two Storm-seasons later."),
      cut(byId.bell.name, byId.quiet.name, dawn),
      cut(byId.metal.name, byId.touch.name, descent),
      cut(byId.move.name, byId.pupils.name, "The excerpt cuts from Sendra to Nyr. The lesson has no stated time relative to the chamber."),
    ],
    books: routes,
  };
}
publish(chronicle());

function voices() {
  const spec = [], references = {};
  let volume = 0;
  const mark = (mark, options) => spec.push({ mark, books: [novels[volume]], ...options });
  const caption = (x, y, text, size, style = "caption", tint = "ink") =>
    mark("text", { at: [x, y], text, size, style, tint });
  const rule = (points, tint, weight = 1, style = "solid") =>
    mark("rule", { points: points.map(p => p.map(K.round)), tint, weight, line: style });
  function card(id, box, title, text, size, tint, locator, note, refs = [volume], options = {}) {
    references[id] = { id, title, locator, note, refs };
    mark("card", { ...references[id], box, text, size, tint, ...options });
  }
  function connect(from, to, name, note, options = {}) {
    const a = references[from], b = references[to];
    mark("link", { id: from + "-" + to, from, to, name, note, arrow: "end", weight: 2,
      refs: [...new Set([...a.refs, ...b.refs])], locator: a.locator + " · " + b.locator, ...options });
  }
  const plain = { shape: "plain" };
  caption(269, 80, novels[0], 29, "heading", "red");
  caption(269, 122, "Who can call on the Elder?", 26);
  rule([[42, 158], [476, 158]], "red", 1.6);
  caption(174, 217, "The climb", 18, "heading");
  card("lyn", [58, 249, 232, 85], "Lynesse", "The compact holds", 32, "red",
    "Lynesse · Reply to Esha in the pass", "The queen’s fourth daughter invokes her family’s old agreement. The argument begins on the path, while the tower is still ahead.", [0, 2], { weight: 2.5 });
  card("esha", [58, 464, 232, 93], "Esha", "Will he let us in?", 36, "red",
    "Lynesse · The question at dawn", "Esha Free Mark asks the question that prompts the appeal to the compact. She hears Lynesse’s reply before they reach the door.", [0], { weight: 4 });
  connect("lyn", "esha", "An answer on the path", "Lynesse answers her companion. The BingeBooks sample reaches the door without giving Nyr any reply.",
    { tint: "red", weight: 5, label: "answers", size: 23 });
  // Two obligations converge on the same person. Leave the circle open at
  // the poles so that neither arrow runs across a word or over the rim.
  for (const [start, tint] of [[-75, "teal"], [105, "gold"]]) {
    for (const r of [124, 134]) rule(K.arc(498, 428, r, r, start, start + 150, 35), tint, r === 124 ? 3 : 1);
  }
  card("nyr", [384, 367, 228, 118], "Nyr", "Elder and anthropologist", 38, "ink",
    "Macmillan · Elder Race, Book Details, last two paragraphs", "Lynesse turns to a sorcerer for help against a demon. Nyr’s understanding of nature leaves no room for that explanation.", [2], plain);
  card("pact", [362, 205, 272, 73], "A family promise", "Help Lynesse’s people", 26, "gold",
    "Macmillan · Elder Race, Book Details, Lynesse", "The family pact gives Lynesse a reason to seek help from the Elder in the tower.", [2]);
  card("orders", [362, 585, 272, 84], "His orders", "Stay out of local affairs", 28, "teal",
    "Macmillan · Elder Race, Book Details, final paragraph", "As an anthropologist Nyr has orders against intervention. They make the promise difficult to keep.", [2]);
  connect("pact", "nyr", "The family’s claim", "The tower’s occupant owes help under the agreement Lynesse invokes.", { tint: "gold", weight: 4 });
  connect("orders", "nyr", "The ban", "The same man is under orders to abstain.", { tint: "teal", weight: 4 });
  card("exception", [44, 598, 259, 72], "A critic’s question", "Could help prevent interference?", 21, "violet",
    "Russ Allbery · Review, discussion of Nyr’s justification", "Allbery reads Nyr’s hope of stopping another misuse of machinery as a possible way to honour his orders. The account of the climb gives us no such answer.", [3], { line: "dashed" });
  connect("exception", "orders", "A possible exception", "Preventing outside interference could count as observing the rule. This is the reviewer’s reading.",
    { tint: "violet", line: "dashed" });

  volume = 1;
  caption(1125, 80, novels[1], 29, "heading", "teal");
  caption(1125, 122, "Who can vouch for the metal?", 26);
  rule([[924, 158], [1358, 158]], "teal", 1.6);
  rule([[700, 208], [700, 680]], "ink");
  caption(856, 217, "Voices", 18, "heading");
  caption(1210, 217, "Sendra", 18, "heading");
  card("irkon", [743, 249, 228, 85], "Irkon", "A hole, then a door", 28, "teal",
    "Sendra · Irkon’s disappearance", "Irkon’s words reach Sendra before Sendra reaches the rim. Blennardt looks down to confirm them.");
  card("rim", [1089, 249, 242, 85], "At the rim", "Roots and smooth walls", 27, "ink",
    "Sendra · Kaille brings him to the rim", "Sendra can now see the shaft. He estimates its size and sees where the turf gave way. Blennardt has yet to climb down.");
  connect("irkon", "rim", "A reason to look", "The announcement gets Sendra up on his elbows. Kaille helps him to the rim.",
    { line: "dashed", weight: 2.8, tint: "teal", label: "Door", size: 19, side: "above" });
  card("blennardt", [743, 360, 228, 85], "Blennardt", "From below, metal and open", 28, "teal",
    "Sendra · Blennardt’s second report", "Only after Sendra sees the shaft does Blennardt descend. From below she calls up that the door is metal and that it stands open.");
  card("sendra", [1089, 448, 242, 85], "By touch", "Metal at the slot", 32, "red",
    "Sendra · First paragraph after the scene break", "Sendra, Sendreth Brand-Mark and the former Sendr of the Enclave are one man. He can now feel the metal edge for himself. The door has already slid away.", [1], { weight: 4 });
  connect("blennardt", "sendra", "A report tested", "Blennardt gives the material first. Sendra’s hand confirms it after the break.",
    { tint: "teal", line: "dashed", weight: 2.8, via: [[1000, 490]], bend: "elbow" });
  caption(1210, 416, "Scene break", 18, "heading", "red");
  for (const x of [1090, 1319]) rule([[x - 6, 423], [x + 5, 396]], "red", 2.6);
  for (const s of [-1, 1]) {
    const x = 1210 + 140 * s;
    rule([[x - 21 * s, 437], [x, 437], [x, 451]], "red", 3.5);
    rule([[x, 508], [x, 544], [x - 21 * s, 544]], "red", 3.5);
  }
  caption(852, 501, "Sendra feels it later", 21, "caption", "red");
  rule([[744, 569], [1350, 569]], "ink");
  card("kaille", [739, 587, 239, 86], "Kaille", "Servants of Lucef?", 28, "teal",
    "Sendra · The legend in the illuminated chamber", "Kaille recognises the servants of Lucef Half-Elder in the curled forms. An old story has supplied a name.", [1], plain);
  card("six", [1089, 587, 242, 86], "Six still forms", "Something else moves", 25, "ink",
    "Sendra · Closing movement in the half-light", "The six remain still after a groan. The figure that steps into view remains unidentified when the story changes hands.", [1], plain);
  connect("kaille", "six", "The name from legend", "Kaille offers a name for the six. The movement in the half-light belongs to another presence.",
    { tint: "teal", label: "names", size: 20, line: "dashed", side: "above" });

  // A new narrator, with no synchrony claimed between class and chamber.
  rule([[42, 707], [1358, 707]], "violet", 2.4);
  caption(279, 758, "Nyr’s classroom on Sophos IV", 20, "heading", "violet");
  card("children", [43, 791, 441, 107], "The Regent’s three children", "Osteg does sums, Allenesse draws, Erinesse writes", 25, "ink",
    "Nyr · Opening roll call and Allenesse’s border", "Osteg does sums. Allenesse surrounds equations with elaborate pictures. Erinesse answers letters. Nyr smiles, though the drawings disturb him.", [1], { shape: "page" });
  caption(731, 758, "The fourth pupil", 20, "heading", "violet");
  card("sara", [558, 791, 346, 107], "Sara, Lyn’s daughter", "She calls them incantations", 29, "violet",
    "Nyr · Last pupil and final paragraph", "Saraesse Cousin-kin is eight by Earth reckoning. Nyr teaches her and compares his feelings to a parent’s. He gives no name for her father.", [1], { weight: 2.7 });
  card("ancestral", [1050, 736, 298, 80], "Ancestral machines", "Instructions in a chain", 24, "teal",
    "Nyr · Sara’s board, first system", "Nyr reads the girl’s incantations as logical steps for directing machinery her ancestors brought to Sophos IV.");
  card("second", [1050, 846, 298, 80], "Nyr’s people", "A second system of logic", 24, "gold",
    "Nyr · Sara’s board, second system", "Sara has also begun a harder, more flexible way to give instructions. Nyr attributes this one to his own people.");
  connect("sara", "ancestral", "What Sara writes", "The machines can follow the chains of instructions Sara is writing.", { tint: "teal", weight: 2.5 });
  connect("sara", "second", "What Sara has begun", "Nyr distinguishes the newer course of study from Sara’s work with ancestral machinery.", { tint: "gold", weight: 2.5 });
  return {
    id: "elder-race-voices", name: "Who hears?", sources: [sample, excerpt, publisher, review],
    note: "Follow the reply down to Esha. The circle beside her holds the man bound by two contrary duties. The dashed box gives a critic’s suggestion. On the right, dashed arrows carry other people’s words to the edge of what Sendra can verify. The last band changes narrator. Nyr tells us what Sara means by magic.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 106], spec,
      subtitle: "The pact, the metal and the incantations" },
    books: [book(0, [sample, publisher, review]), book(1, [excerpt])],
  };
}
publish(voices());
