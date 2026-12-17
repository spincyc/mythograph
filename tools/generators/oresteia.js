// node tools/generators/oresteia.js [data/oresteia-...]
// Verse numbers follow Smyth. Keep the signal in transmission order in both
// pictures, but give the first observation and each later speech its own voice.
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { tree } = require("../kit/tree");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { group, line, shape, box, ring, times, place, arrow, ribbon, smooth } = K;

const groupId = "oresteia";
const plays = ["Agamemnon", "The Libation Bearers", "The Eumenides"];
const sources = [
  "https://www.uh.edu/~cldue/texts/agamemnon.html",
  "https://www.uh.edu/~cldue/texts/libationbearers.html",
  "https://kosmossociety.org/eumenides-aeschylus/",
];
const limits = [
  "The watchman sees the last light. Clytaemestra names the stations. The text breaks off briefly after Athos. Neither sight lines nor a speed for the signal can be recovered.",
  "The nurse quotes her mistress before the women change the summons. Its delivery takes place offstage. Aegisthus confirms a summons without repeating it.",
  "The equal count is final. The division among the human judges remains open. Orestes speaks of a return to Argos. We see the escort of the Erinyes.",
];
const volumes = (routes = []) => plays.map((title, i) => ({
  title, sources: [sources[i]], limits: limits[i], routes: routes[i] || [],
}));
const common = { title: "The Oresteia", companion: groupId, category: "Literary & historical",
  author: "Aeschylus", preview: [0, 0, 1400, 960], sources };
const evidence = (locator, refs, note) => ({ locator, refs, note });
const rust = "#9d3928", teal = "#21635b", ochre = "#96581e";
const pathOf = pts => "M" + pts.map(p => p.map(n => Math.round(10 * n) / 10).join(" ")).join("L") + "Z";
function write({ anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit checks positions numerically. Persist the named anchors once
    // those checks have run, so a retouched point also moves its route.
    const keys = new Map(Object.entries(anchors).map(([key, point]) => [point, key]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const spot of Object.values(sheet.places.settlements)) spot.at = keys.get(spot.at);
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec);
  if (bytes >= plateLimit({ geography: { ...sheet.geography, ...sheet.scene } })) throw Error(sheet.id + " exceeds the plate limit");
  console.log(sheet.id, bytes);
}

// The plain of the Asopus, the Euripus and the water of Gorgopis are crossings.
const fires = [
  ["ida", "Ida", "281–284", "Clytaemestra begins on Ida. She attributes the first blaze to Hephaestus."],
  ["lemnos", "Lemnos", "281–285", "The Hermaean crag on Lemnos receives the fire from Ida."],
  ["athos", "Athos", "284–289", "Athos comes third. The text breaks off briefly as the signal leaps over the sea."],
  ["macistus", "Macistus", "286–292", "The watch at Macistus stays awake and passes on the signal."],
  ["messapion", "Messapion", "291–296", "Across the Euripus the men on Messapion kindle dry heather."],
  ["cithaeron", "Cithaeron", "296–302", "Light crosses the Asopus plain to reach Cithaeron. The plain adds no station."],
  ["aegiplanctus", "Aegiplanctus", "301–306", "The light crosses the water of Gorgopis before reaching Aegiplanctus."],
  ["arachnaeus", "Arachnaeus", "305–310", "The queen names Arachnaeus as the last mountain watch near the city."],
  ["roof", "Palace roof", "1–39, 309–316", "Here the two accounts meet. The watchman sees the fire. Clytaemestra traces it back to Ida."],
];

function choruses() {
  const spec = [];
  let play = 0;
  const put = m => spec.push({ books: [plays[play]], ...m });
  const item = (id, name, verses, note) => ({ id, name, ...evidence(plays[play] + " " + verses, [play], note) });
  const card = (entry, x, y, w, title, text, size = 22, tint = "ink", shape = "plain", h = 66) =>
    put({ mark: "card", ...entry, box: [x - w / 2, y - h / 2, w, h], title, text, size, tint, shape, weight: size > 28 ? 3 : 1.6 });
  const link = (from, to, verses, note, opts = {}) => put({
    mark: "link", from, to, id: from + "-" + to, ...evidence(plays[play] + " " + verses, [play], note),
    arrow: "end", weight: 2.3, ...opts,
  });
  const heading = (x, y) => put({ mark: "text", style: "heading", at: [x, y],
    text: ["I", "II", "III"][play] + " · " + plays[play], size: 18 });
  const lineAcross = y => spec.push({ mark: "rule", points: [[42, y], [1358, y]], weight: 1.1 });
  const drawing = (part, tint, fill) => part.structures.forEach(s => put({
    mark: "shape", path: pathOf(s.points), weight: 1.4, tint, fill,
  }));
  const flame = (x, y, scale) => drawing(F.fire(x, y, { scale, logs: false }), "red", "orange");

  // One filled sight among eight places known to the audience by report.
  heading(260, 63);
  card(item("watchman", "The watchman sees a light", "1–39",
    "He has watched through a year of nights. The blaze tells him to wake his mistress. He cannot see the capture from here."),
  258, 117, 333, "One light at Argos", "The watchman looks out", 30);
  card(item("queen", "The queen traces the fire", "281–316",
    "The elders ask how news can have come so quickly. Clytaemestra answers by naming the stations of her relay, beginning at the far right."),
  1120, 95, 340, "Clytaemestra’s relay", "From Ida to the roof", 28, "orange", "box", 84);
  flame(64, 140, 9);
  flame(1335, 140, 9);
  fires.forEach(([id, label, verses, note], i) => {
    put({ mark: "dot", ...item(id, label, verses, note), at: [1300 - 150 * i, 192],
      r: i === 8 ? 13 : 8, shape: i === 8 ? "circle" : "ring", tint: i === 8 ? "red" : "orange", side: "below", label, size: 19 });
    if (i) link(fires[i - 1][0], id, "281–316", note, { tint: "orange", line: "dashed" });
  });
  link("queen", "ida", "281–284", "Her account begins here.", { tint: "orange" });
  link("watchman", "roof", "1–39", "The light breaks into his opening speech.", { tint: "red" });
  card(item("thanks", "Preparing for thanks", "351–354",
    "The elders first take the queen’s account as proof. They prepare to thank the gods for success after so much labour."),
  178, 295, 248, "The elders believe her", "They prepare to give thanks");
  card(item("doubt", "Second thoughts", "475–500",
    "The same men now ask whether fire can tell the truth. They want to hear from a man who has been there. They can already see a herald approaching."),
  532, 295, 354, "Can fire tell the truth?", "The elders reconsider", 30, "red", "box", 80);
  card(item("herald", "The herald returns", "503–537",
    "A man returning with the army greets Argos and describes the overthrow of Troy. The elders have a second source at last."),
  922, 295, 266, "The herald confirms it", "Troy has fallen", 25, "teal");
  card(item("king", "Agamemnon appears", "782–828",
    "Agamemnon enters with Cassandra. Only now do the elders welcome the commander himself."),
  1227, 295, 217, "The king returns", "Agamemnon speaks");
  link("thanks", "doubt", "351–354, 475–500", "The same chorus changes its mind.", { tint: "red" });
  link("doubt", "herald", "475–537", "A traveller answers a doubt about the fire.", { tint: "teal" });
  link("herald", "king", "503–537, 782–828", "The messenger reaches the elders before his king.");

  // The two versions occupy the same doorway. The last visible instruction
  // has no outgoing arrow across the silence before the summoned man arrives.
  lineAcross(361);
  play = 1;
  heading(236, 406);
  card({ ...item("ward", "A trusted guardian", "674–690", "The queen had named Strophius as Orestes’ protector. The name will make his lie easier to believe."),
    books: plays.slice(0, 2), locator: "Agamemnon 858–886", refs: [0] },
  235, 464, 309, "Orestes is safe", "His mother names Strophius", 24);
  card(item("death", "A false report", "674–690",
    "Disguised as a traveller, Orestes says he met Strophius on the road. He asks what the family wants done with his own remains."),
  235, 582, 320, "He reports himself dead", "Orestes names Strophius", 26, "ink", "box", 81);
  link("ward", "death", "674–690", "The son borrows the authority of the man named by his mother.",
    { books: plays.slice(0, 2), refs: [0, 1], locator: "Agamemnon 858–886 · The Libation Bearers 674–690", line: "dashed" });

  const door = 693;
  for (const side of [-1, 1]) drawing(K.column(door + side * 236, 420, 21, 212), "ink", "gold");
  drawing(group(shape(box(door - 265, 409, 530, 12)), shape([[door - 252, 409], [door, 376], [door + 252, 409]]),
    shape(box(door - 264, 632, 528, 10))), "ink", "ink");
  card(item("retinue", "The queen’s order", "734–740, 766–769",
    "The queen sends the nurse to fetch Aegisthus. Only when the women ask about his guard does the nurse specify the spearmen."),
  door, 464, 385, "Bring the spearmen", "The nurse reports the queen’s order", 24);
  card(item("alone", "The chorus intervenes", "770–779",
    "The women stop the nurse. They tell her to suppress the first message and say that Aegisthus must come alone. The palace door is where the plan changes hands."),
  door, 577, 383, "Come alone", "The chorus instructs the nurse", 39, "red", "box", 92);
  link("retinue", "alone", "766–779", "The women replace the instruction about the escort.", { tint: "red", weight: 4 });
  put({ mark: "text", at: [1158, 427], text: "Delivery offstage", style: "caption", size: 23 });
  put({ mark: "dot", ...item("arrival", "Aegisthus arrives", "838–847",
    "Aegisthus says a messenger called him. He wants to question the strangers. He never repeats what the nurse said about his escort."),
    at: [1158, 506], tint: "teal", r: 15, label: "Aegisthus arrives", side: "below", size: 26 });
  put({ mark: "text", at: [1158, 588], text: "He confirms only a summons", style: "caption", size: 19 });

  lineAcross(663);
  play = 2;
  heading(214, 709);
  card(item("admission", "Orestes admits it", "582–596",
    "The Erinyes put the question directly. Orestes admits the killing at 588. He says he followed the god’s advice."),
  156, 819, 210, "Orestes admits it", "He killed his mother", 26);
  card(item("blood", "The maternal bond", "599–608",
    "For the Erinyes a wife can kill a man outside her bloodline. They insist that Orestes and his mother share blood."),
  419, 766, 231, "The Erinyes", "Mother and son share blood", 23, "red", "round");
  card(item("apollo", "Apollo’s defence", "657–666",
    "Apollo claims the mother only nurtures the child. His argument for acquittal disputes the force of the very tie invoked by the Erinyes."),
  419, 877, 231, "Apollo", "Only the father begets", 23, "blue", "round");
  card(item("tie", "A tie", "734–743, 752",
    "Athena declares for Orestes and says he goes free on a tie. The casts are equal. The text supplies no jury size or separate tally for the human judges."),
  713, 822, 239, "A tie frees him", "Athena announces the result", 28, "teal", "box", 87);
  for (const [side, tint, at] of [["blood", "red", "599–608"], ["apollo", "blue", "657–666"]]) {
    link("admission", side, at, "The argument turns on what the son owes his mother.", { tint });
    link(side, "tie", at + ", 734–752", "The judges hear the argument before Athena announces the verdict.", { tint });
  }
  card(item("pledge", "The Argive oath", "753–776",
    "Orestes promises friendship between Argos and Athens. He speaks of a journey home. The play stays in Athens."),
  1063, 719, 310, "Orestes looks to Argos", "He swears an oath of friendship", 24);
  card(item("blight", "The Erinyes threaten", "777–793",
    "The prosecutors fear the loss of their honours. They threaten to poison the soil of Athens. The vote leaves them with both grievance and power."),
  967, 867, 182, "A threat", "The land may wither", 23, "red", "round", 75);
  card(item("home", "The Erinyes accept", "892–926, 938–948, 1021–end",
    "Athena offers a place of honour in the city. The same powers that threatened the crops now pray for their safety. Torches light their way below ground."),
  1222, 867, 216, "A home here", "The Erinyes bless Athens", 27, "teal", "box", 82);
  flame(1296, 791, 9);
  link("tie", "pledge", "752–776", "The verdict lets Orestes look homeward.", { tint: "teal" });
  link("tie", "blight", "752, 777–793", "Acquittal leaves the anger of the Erinyes unanswered.", { tint: "red" });
  link("blight", "home", "777–793, 892–948", "Athena wins their consent through persuasion.", { tint: "teal", weight: 3.7 });

  return { ...common, id: groupId, name: "Three choruses intervene",
    note: "Read the fires from right to left. Only the last light reaches the watchman. Read the speeches below from left to right. The elders question the news, the women of the house change a summons and the Erinyes demand a place in Athens. The doorway frames two versions of one order. Its shape is imagined. Verse references follow the revised translations of Smyth.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 94], spec }, books: volumes() };
}
write(choruses());

// The two brothers and their sons frame a single vertical pair. The plea
// Apollo makes in court gets a caption of its own, never a disputed edge.
function family() {
  const rows = [166, 391, 622];
  const t = tree({ rows, left: 126, right: 1274, gap: 226, couple: 226 });
  const member = (id, row, name, epithet, house, locator, refs, note, solid = false) =>
    t.person(id, row, name, epithet, { house, size: 18, w: 232, h: 92, major: solid, solid, ...evidence(locator, refs, note) });
  const banquet = "Agamemnon 1583–1611";
  member("atreus", 0, "Atreus", "Host at the feast", "atreus", banquet, [0],
    "Aegisthus begins with two brothers at odds over power. Atreus drives Thyestes out. On his return, Atreus serves him the flesh of his own children.");
  member("thyestes", 0, "Thyestes", "Guest at the feast", "thyestes", banquet, [0],
    "Thyestes returns as a suppliant. Aegisthus says his father only understands what he has eaten after the meal. He kicks the table and curses the family.");
  member("king", 1, "Agamemnon", "Father of Iphigenia", "atreus", "Agamemnon 183–248, 782–828, 1412–1425", [0],
    "The elders tell how the father consented to a sacrifice at Aulis. They stop short of its end. After his return and murder, the queen lays the death of their daughter at his door.");
  member("mother", 1, "Clytaemestra", "Mother of Orestes", "queen",
    "Agamemnon 1372–1392, 1412–1425 · The Libation Bearers 893–903 · The Eumenides 88–139", [0, 1, 2],
    "She claims the blows that killed her husband and invokes her daughter. Facing Orestes, she reminds him of the breast that fed him. Her ghost later calls on the Erinyes to wake.", true);
  member("aegisthus", 1, "Aegisthus", "Son of the guest", "thyestes", banquet + " · The Libation Bearers 838–847, 893–895", [0, 1],
    "Exiled as a baby, he claims to have planned Agamemnon’s death to avenge his father’s feast. In the next play a messenger calls him back to the same house. The queen finds him dead.");
  member("iphigenia", 2, "Iphigenia", "Daughter at Aulis", "atreus", "Agamemnon 1412–1425, 1521–1529", [0],
    "The queen gives the sacrifice a name. She pictures Iphigenia waiting to embrace the father who killed her.");
  member("orestes", 2, "Orestes", "Son on trial", "atreus",
    "Agamemnon 858–886 · The Libation Bearers 674–690, 893–903 · The Eumenides 582–608, 752", [0, 1, 2],
    "His mother explains his absence. He comes back to report his own death. When he hesitates, Pylades recalls Apollo’s command. Orestes admits killing his mother and walks free on a tie.", true);
  member("electra", 2, "Electra", "Sister at the tomb", "atreus", "The Libation Bearers 84–123, 169–245", [1],
    "How can she offer her mother’s gifts to the father her mother killed? At his tomb a lock of hair and the shape of feet give her reason to hope her brother has returned.");
  t.link("atreus", "thyestes", "kin", { label: "Brothers", pinLabel: true, note: banquet + " · Aegisthus identifies their kinship." });
  t.link("atreus", "king", "parent", { note: banquet + " · Aegisthus names Atreus as the dead king’s father." });
  t.link("thyestes", "aegisthus", "parent", { note: banquet + " · The speaker calls Thyestes his father." });
  t.marry("king", "mother", ["iphigenia", "orestes", "electra"], {
    label: "Marriage", pinLabel: true, weight: 3, color: teal,
    note: "Agamemnon 855–886, 1412–1425, 1521–1529 · The Libation Bearers 84–123, 225–245 · The queen names their son and their sacrificed child. Electra speaks of both parents at the tomb.",
  });
  t.marry("mother", "aegisthus", [], { kind: "liaison", label: "Lovers", pinLabel: true,
    note: "Agamemnon 1625–1630 · The Libation Bearers 893–895, 973–979 · The elders taunt Aegisthus. Orestes pairs the lovers in death." });
  const { nodes, unions, edges, crossings } = t.layout();
  // Align the two fathers above their sons to clear the captions of the feast.
  for (const { from, to, kind } of edges) if (kind === "parent")
    nodes.find(n => n.id === from).at[0] = nodes.find(n => n.id === to).at[0];
  if (crossings.length) throw Error(crossings.join("\n"));

  const words = (x, y, text, size = 23, italic = false) => ({ text, at: [x, y], size, italic });
  const figure = (part, fill) => part.structures.map(s => ({ path: pathOf(s.points), fill, stroke: "pen", weight: 1.5 }));
  const serpent = group(shape(ribbon(smooth([[-91, 26], [-56, 13], [-4, 28], [68, 22], [74, 1],
    [9, -10], [-26, -35], [-10, -62], [28, -68]], 7), 2, 15)),
  shape([[22, -78], [52, -76], [67, -65], [49, -59], [24, -60]]));
  const vignettes = [
    { name: "The brothers’ meal", ...evidence(banquet, [0], "The feast as Aegisthus remembers it. The serving dishes and the shape of the table are imagined."),
      marks: [...figure(F.table(700, 306, { scale: 5.2, laid: "meal", w: 33 }), "card"),
        words(500, 263, "Atreus serves", 23), words(500, 294, "his brother’s children.", 21, true),
        words(900, 263, "Thyestes eats", 23), words(900, 294, "before he knows.", 21, true)] },
    { name: "Two avengers", ...evidence("Agamemnon 1372–1425, 1583–1611", [0],
      "Clytaemestra claims the deed for her daughter. Aegisthus claims the plan for his father."),
      marks: [words(239, 486, "Clytaemestra avenges Iphigenia.", 21, true), words(1128, 486, "Aegisthus avenges Thyestes.", 21, true)] },
    { name: "The child in the dream", ...evidence("The Libation Bearers 525–550, 925–930", [1],
      "The queen dreams that she nurses a snake. Orestes sees himself in the creature. His mother recognises it too."),
      marks: [...figure(place(serpent, 700, 795), "trim"), { path: pathOf(ring(743, 726, 3)), fill: "paper" },
        words(700, 870, "The child in the dream", 25), words(700, 901, "She nursed a serpent.", 21, true)] },
    { name: "The Erinyes on kinship", ...evidence("The Eumenides 599–608", [2],
      "The Erinyes pursue the son because he shares his mother’s blood. A husband stands outside that bond."),
      marks: [words(274, 775, "The Erinyes", 32), words(274, 826, "A son shares his mother’s blood.", 23, true),
        words(274, 858, "Her husband does not.", 23, true)] },
    { name: "Apollo on kinship", ...evidence("The Eumenides 657–666", [2],
      "Apollo invokes the birth of Athena to argue for the father’s exclusive claim. His plea leaves the descent above intact."),
      marks: [words(1126, 775, "Apollo", 32), words(1126, 826, "Only the father begets.", 23, true),
        words(1126, 858, "The mother tends the seed.", 23, true)] },
  ];
  return { ...common, id: groupId + "-kin", name: "Whose blood?",
    note: "Aegisthus begins with two brothers. Follow the line from the marriage to the son who kills his mother. The Erinyes and Apollo disagree about the very bond that joins them. Their arguments stand below the family beside a picture of the queen’s dream. The table and serpent are emblems.",
    geography: { chart: "genealogy", cartouche: [700, 59], nodes, unions, edges, vignettes, houses: [
      { id: "atreus", name: "Atreus", color: teal }, { id: "queen", name: "Clytaemestra", color: rust },
      { id: "thyestes", name: "Thyestes", color: ochre },
    ] }, books: volumes() };
}
write(family());

// A stage map in two registers. The heights are emblems for named watches.
// The directions on the ground follow the entrances in Smyth’s revised text.
function scenes() {
  const { panel } = require("../kit/map");
  const divide = 605;
  const anchors = Object.fromEntries(fires.map(([id], i) => [id, i === 8 ? [177, 244] : [1305 - 133 * i, 231 + (i % 2) * 20]]));
  Object.assign(anchors, { house: [177, 517], tomb: [1152, 517], delphi: [182, 823],
    image: [566, 823], hill: [845, 749], below: [1253, 868] });
  const settlements = {}, passages = [];
  const spot = (key, name, dy) => {
    settlements[name] = { at: anchors[key], offset: [0, dy], major: true, kind: "illustrated" };
    return name;
  };
  const stations = fires.map(([id, label], i) => spot(id, label, i === 8 ? 94 : 80 - (i % 2) * 20));
  const house = spot("house", "Palace at Argos", 50), tomb = spot("tomb", "Agamemnon’s tomb", 50);
  const delphi = spot("delphi", "Delphi", 45), image = spot("image", "Athena’s image", 45);
  const hill = spot("hill", "Hill of Ares", 116), below = spot("below", "Home below ground", 46);
  const visit = (place, id, label, locator, note, item) => ({
    id, place, label, ...evidence(locator, [0], note),
    ...(item && { links: [{ label: item[1], hash: "#oresteia?item=" + item[0] }] }),
  });
  const route = (name, time, tint, note, visits) => ({
    name, time, tint, note, major: true, refs: [0], stops: visits.map(v => v.place), visits,
  });
  const relay = route("Clytaemestra’s fires", "Agamemnon 281–316", rust,
    "Start at Ida. The queen’s eight transfers end on the roof where the watchman first saw the light. The elders still wait for a man to speak.",
    fires.map(([key, label, verses, note], i) => visit(stations[i], "relay/" + key, label,
      "Agamemnon " + verses, note, key === "roof" ? ["doubt", "Why the elders hesitate"] : [key, "The queen’s account"])));
  const offerings = route("Electra and the women", "The Libation Bearers 10–84", rust,
    "The women say the palace sent them. They approach with offerings after the queen’s dream.",
    [visit(house, "rites/palace", "A troubled night", "The Libation Bearers 22–48",
      "A cry breaks the night. Warned of anger among the dead, the queen sends the women out with offerings."),
    visit(tomb, "rites/tomb", "An unwilling prayer", "The Libation Bearers 84–123",
      "Electra asks the women how she can speak to her father on behalf of her mother.")]);
  const guests = route("Orestes and Pylades", "The Libation Bearers 554–690", teal,
    "Two visitors plan a deception beside the grave. They next appear at the palace asking for hospitality.",
    [visit(tomb, "guests/plan", "A plan at the grave", "The Libation Bearers 554–584",
      "Orestes tells Electra to go inside. He and Pylades will present themselves as strangers from Phocis."),
    visit(house, "guests/door", "False news at the door", "The Libation Bearers 653–690, 766–779",
      "The queen hears of her son’s death from the son himself. She sends for Aegisthus. The women tell the nurse to change the summons.",
      ["alone", "Who says to come alone?"])]);
  const escape = route("Orestes", "The Eumenides 64–84, 235–244", teal,
    "Apollo tells Orestes to take refuge with Athena. The next scene finds him already in Athens.",
    [visit(delphi, "flight/temple", "A way out", "The Eumenides 34–84",
      "The Pythia reports a suppliant surrounded by sleepers. Apollo gives him his next destination."),
    visit(image, "flight/image", "A second sanctuary", "The Eumenides 235–244",
      "Orestes reaches Athena’s wooden image and speaks of his travels by land and sea.")]);
  const pursuit = route("The Erinyes", "The Eumenides 88–139, 230–255", rust,
    "Clytaemestra’s ghost wakes the sleeping pursuers. They take up the trail and find Orestes in Athens.",
    [visit(delphi, "hunt/ghost", "A mother’s reproach", "The Eumenides 88–139",
      "The ghost calls on the sleeping band. Her killer has slipped away."),
    visit(image, "hunt/blood", "A trail of blood", "The Eumenides 243–255",
      "Like hounds after a wounded fawn, the Erinyes follow the scent to their quarry.")]);
  const torchlight = route("The torchlit escort", "The Eumenides 681–710, 752, 892–926, 1021–end", ochre,
    "Athena names the hill when she establishes the court. After the verdict she must win over the prosecutors. A procession carries the settlement below ground.",
    [visit(hill, "escort/hill", "The equal count", "The Eumenides 681–710, 734–752",
      "The judges cast their ballots and Athena declares Orestes free. His accusers still have a claim on the city.",
      ["tie", "The two outcomes"]),
    visit(below, "escort/home", "Light for the descent", "The Eumenides 892–926, 1021–end",
      "The Erinyes accept a place beside Athena. She promises a torchlit procession to their new home.",
      ["home", "A blessing for Athens"])]);
  const parts = [];
  const stone = (pts, tint = "#c7a777", hatch) => shape(pts, "masonry", tint, hatch);
  const beam = (x, y, w, h, tint) => stone(box(x, y, w, h), tint);
  const pointer = (pts, tint) => shape(arrow(pts, { tail: 5, neck: 6, head: 21, length: 19 }), "metal", tint);
  const pass = (from, to, more) => passages.push({ from, to, directed: true, ...more });
  // The arrows bend over individual ridge symbols. Their varying heights
  // keep the two rows of lettering clear and imply no altitudes.
  for (const [i, [id]] of fires.entries()) {
    const [x, y] = anchors[id];
    if (id !== "roof") {
      const crag = [[x - 65, 285], [x - 41, y + 24], [x - 22, y + 21], [x - 12, y + 8],
        [x + 9, y + 8], [x + 30, y + 22], [x + 40, 275], [x + 63, 285]];
      parts.push(stone(crag, "#b59771", "diagonal"), stone([[x - 62, 284], [x - 12, y + 8],
        [x + 5, y + 8], [x - 11, 277], [x + 12, 284]], "#e5c692"),
      beam(x - 17, y, 34, 8), F.fire(x, y, { scale: 5.2 }));
    }
    if (i) {
      const [px, py] = anchors[fires[i - 1][0]];
      const via = [[(x + px) / 2, Math.min(y, py) - (id === "roof" ? 38 : 45)]];
      pass(stations[i - 1], stations[i], { via, mode: "air" });
      parts.push(pointer([[px - 23, py - 17], ...via, [x + (id === "roof" ? 40 : 24), y - 17]], rust));
    }
  }
  // The same house receives the beacon on its roof and two visitors below.
  const [hx, floor] = anchors.house;
  const roofY = anchors.roof[1] + 26;
  parts.push(beam(hx - 133, floor - 8, 266, 16), beam(hx - 123, floor - 19, 246, 11),
    stone(box(hx - 111, roofY, 222, floor - roofY - 19), "#d4b887", "brick"),
    shape(box(hx - 47, floor - 135, 94, 116), "interior", "#624234"),
    ...[-1, 1].map(s => K.column(hx + s * 72, floor - 134, 24, 114)),
    beam(hx - 100, floor - 146, 200, 13, "#d8b971"), beam(hx - 125, roofY - 9, 250, 17),
    F.person(hx, roofY - 9, { pose: "point", dress: "robe", scale: 4, tint: teal }));
  const [tx] = anchors.tomb;
  const mound = smooth([[tx - 152, floor], [tx - 106, floor - 34], [tx - 61, floor - 72],
    [tx, floor - 81], [tx + 65, floor - 68], [tx + 111, floor - 30], [tx + 159, floor]], 20);
  const procession = [[hx, floor], [336, 498], [595, 490], [899, 494], [tx, floor]];
  pass(house, tomb, { via: procession.slice(1, -1) });
  pass(tomb, house, { break: "The Libation Bearers 584–653 · A song divides the plan at the grave from the strangers’ appearance at the palace." });
  parts.push(stone(mound, "#a99668", "diagonal"), K.hachures(mound, { length: 9, gap: 14 }),
    beam(tx - 31, floor - 103, 62, 23), beam(tx - 42, floor - 113, 84, 10),
    pointer([[331, 498], ...procession.slice(2, 4), [976, 503]], rust),
    times(4, i => F.person(400 + 62 * i, 474, { scale: 4.1, tint: "#544646", dress: "robe", pose: "walk", hold: "cup" })),
    F.person(693, 473, { scale: 4.1, tint: rust, dress: "gown", pose: "hold", hold: "cup" }),
    F.person(830, 473, { scale: 4.1, tint: teal, dress: "cloak", pose: "crouch", flip: true }),
    F.person(894, 473, { scale: 4.1, tint: ochre, dress: "cloak", pose: "crouch", flip: true }));

  // Separate sanctuaries. The blank between them is part of the itinerary.
  pass(delphi, image, { break: "The Eumenides 232–255 · The scene moves to Athens. The journey by land and sea lies outside the action." });
  pass(hill, below, { via: [[958, 760], [1140, 858]] });
  const [dx, base] = anchors.delphi;
  parts.push(beam(dx - 126, base - 5, 252, 10), beam(dx - 115, base - 16, 230, 11),
    shape(box(dx - 102, base - 125, 204, 109), "interior", "#846243"),
    times(4, i => K.column(dx - 90 + i * 60, base - 125, 18, 109)),
    beam(dx - 122, base - 136, 244, 11), stone([[dx - 125, base - 136], [dx, base - 175], [dx + 125, base - 136]], "#98644e"),
    F.person(dx, base - 16, { dress: "robe", pose: "kneel", scale: 4, tint: teal }),
    [-6, 6].map(delta => line([[396 + delta, 736], [396 + delta, 805]], 4)));
  const [ix] = anchors.image;
  parts.push(beam(ix - 69, base - 9, 138, 18), beam(ix - 49, base - 25, 98, 16),
    F.person(ix, base - 25, { scale: 7, pose: "stand", dress: "robe", tint: "#a8693c" }),
    F.person(ix - 86, base, { scale: 4, pose: "kneel", dress: "cloak", tint: teal }));
  const [bx, by] = anchors.below;
  const steps = times(6, i => [[944 + 32 * i, 749 + 20 * i], [976 + 32 * i, 749 + 20 * i]]).flat();
  const ridge = [[715, 828], [752, 791], [779, 774], [791, 749], ...steps, [1140, by], [1353, by]];
  parts.push(K.ground(ridge, 880, { tint: "#b2906d" }), K.hachures(ridge.slice(0, 5)),
    stone([[bx - 79, by], [bx - 62, by - 83], [bx - 13, by - 112], [bx + 59, by - 84], [bx + 81, by]], "#a17d55", "diagonal"),
    shape(K.opening(bx - 43, by - 73, 86, 73), "interior", "#493f3d"),
    [0, 2, 4].map(i => F.person(963 + 32 * i, 748 + 20 * i, { pose: "hold", hold: "torch", dress: "robe", tint: rust, scale: 4 })),
    F.person(865, 749, { scale: 4, pose: "point", dress: "gown", tint: teal }));
  const title = (x, y, size, kind = "plain") => [x, y, 0, size, kind];
  return { ...common, id: groupId + "-land", name: "Fire and torchlight", anchors,
    note: "Read the mountain fires from right to left. The watchman sees only the last light. At the same palace the women set out for the grave. The lower scene cuts from Delphi to Athens and ends with the descent by torchlight. The gap marks travels offstage. All locations, architecture, costumes, numbers of figures and spacing are schematic. The drawing follows the plays without assuming distances or lines of sight.",
    geography: { chart: "land", climate: "none", allEstimated: true, cartouche: [246, 52], panels: { y: [divide] } },
    scene: group(parts), land: { coast: [] }, passages,
    places: { settlements, regions: { "Argos and the fires": panel(22, 22, 1378, divide),
      "Delphi and Athens": panel(22, divide, 1378, 936) }, titles: {
      "Eight relays, one light": title(875, 89, 37, "warning"),
      "Clytaemestra traces the fires back to Ida": title(875, 135, 21),
      "Offerings for a murdered king": title(672, 369, 29, "warning"),
      "The women leave the house": title(665, 556, 20),
      "Athens": title(567, 651, 24),
      "A home for the Erinyes": title(1048, 654, 30, "warning"),
      "Travel offstage": title(397, 914, 19),
    } }, books: volumes([[relay], [offerings, guests], [escape, pursuit, torchlight]]) };
}
write(scenes());
