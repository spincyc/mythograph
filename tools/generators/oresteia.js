// node tools/generators/oresteia.js [data/oresteia-...]
// Verse numbers follow Smyth. Keep the signal in transmission order in both
// pictures, but give the first observation and each later speech its own voice.
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { group, line, shape, box, ring, times, place, arrow, ribbon, smooth } = K;

const groupId = "oresteia";
const plays = ["Agamemnon", "The Libation Bearers", "The Eumenides"];
const sources = [
  "https://www.uh.edu/~cldue/texts/agamemnon.html",
  "https://www.uh.edu/~cldue/texts/libationbearers.html",
  "https://kosmossociety.org/eumenides-aeschylus/",
  "https://www.theoi.com/Text/AeschylusAgamemnon.html",
  "https://www.theoi.com/Text/AeschylusLibation.html",
  "https://www.theoi.com/Text/AeschylusEumenides.html",
];
const limits = [
  "The watchman sees the last light. Clytaemestra names the stations. The Houston revision marks a gap at Athos. Neither sight lines nor a speed for the signal can be recovered.",
  "The nurse reports her mistress’s order before the women change the summons. Its delivery takes place offstage. Aegisthus confirms a summons without repeating it.",
  "The equal count is final. The division among the human judges remains open. Orestes speaks of a return to Argos. We see the escort of the Erinyes.",
];
const volumes = (routes = []) => plays.map((title, i) => ({
  title, sources: [sources[i], sources[i + 3]], limits: limits[i], routes: routes[i] || [],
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
  ["athos", "Athos", "284–289", "Athos comes third. The Houston revision marks a gap as the signal leaps over the sea."],
  ["macistus", "Macistus", "286–292", "The watch at Macistus stays awake and passes on the signal."],
  ["messapion", "Messapion", "291–296", "Across the Euripus the men on Messapion kindle dry heather."],
  ["cithaeron", "Cithaeron", "296–302", "Light crosses the Asopus plain to reach Cithaeron. The plain adds no station."],
  ["aegiplanctus", "Aegiplanctus", "301–306", "The light crosses the water of Gorgopis before reaching Aegiplanctus. Smyth prints Gorgopus here."],
  ["arachnaeus", "Arachnaeus", "305–310", "The light passes a headland above the Saronic Gulf. The queen names Arachnaeus as the last mountain watch near the city."],
  ["roof", "Palace roof", "1–39, 309–316", "Here the two accounts meet. The watchman sees the fire. Clytaemestra traces it back to Ida."],
];

function choruses() {
  const spec = [];
  let play = 0;
  const put = m => spec.push({ books: [plays[play]], ...m });
  const item = (id, name, verses, note) => ({ id, name, ...evidence(plays[play] + " " + verses, [play, play + 3], note) });
  const card = (entry, x, y, w, title, text, size = 22, tint = "ink", shape = "plain", h = 66) =>
    put({ mark: "card", ...entry, box: [x - w / 2, y - h / 2, w, h], title, text, size, tint, shape, weight: size > 28 ? 3 : 1.6 });
  const link = (from, to, verses, note, opts = {}) => put({
    mark: "link", from, to, id: from + "-" + to, ...evidence(plays[play] + " " + verses, [play, play + 3], note),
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
  spec.push({ mark: "key", at: [248, 157], columns: 2, width: 243, size: 15, items: [
    { shape: "circle", tint: "red", text: "Seen by the watchman" },
    { shape: "ring", tint: "orange", text: "Reported by the queen" },
  ] });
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
  922, 284, 266, "The herald confirms it", "Troy has fallen", 25, "teal");
  card(item("king", "Agamemnon appears", "782–828",
    "Agamemnon enters with Cassandra. Only now do the elders welcome the commander himself."),
  1227, 284, 217, "The king returns", "Agamemnon speaks");
  link("thanks", "doubt", "351–354, 475–500", "The same chorus changes its mind.", { tint: "red" });
  link("doubt", "herald", "475–537", "A traveller answers a doubt about the fire.", { tint: "teal" });
  link("herald", "king", "503–537, 782–828", "The messenger reaches the elders before his king.");

  card(item("cries", "The elders hear the death cries", "1242–1255, 1343–1372",
    "Cassandra tells them the king will die. The elders hear him cry out twice but divide over whether to intervene. One wants assurance of his fate just before the bodies come into view."),
  1040, 334, 572, "Two cries. Should the elders go in?", undefined, 19, "red", "plain", 33);

  // The two versions occupy the same doorway. The last visible instruction
  // has no outgoing arrow across the silence before the summoned man arrives.
  lineAcross(361);
  play = 1;
  heading(236, 406);
  card({ ...item("ward", "A trusted guardian", "674–690", "The queen had named Strophius as Orestes’ protector. The name will make his lie easier to believe."),
    books: plays.slice(0, 2), locator: "Agamemnon 858–886", refs: [0, 3] },
  235, 464, 309, "Orestes is safe", "His mother names Strophius", 24);
  card(item("death", "A false report", "674–690",
    "Disguised as a traveller, Orestes says he met Strophius on the road. He asks what the family wants done with his own remains."),
  235, 582, 320, "He reports himself dead", "Orestes names Strophius", 26, "ink", "box", 81);
  link("ward", "death", "674–690", "The son borrows the authority of the man named by his mother.",
    { books: plays.slice(0, 2), refs: [0, 1, 3, 4], locator: "Agamemnon 858–886 · The Libation Bearers 674–690", line: "dashed" });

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

  card(item("vision", "The women cannot see the pursuers", "1048–1064",
    "Orestes appeals to the women who helped him. This time the son and his allies disagree about what is in front of them. They blame the fresh blood on his hands."),
  1158, 629, 359, "Only Orestes sees the pursuers", undefined, 18, "red", "plain", 34);

  lineAcross(663);
  play = 2;
  heading(214, 709);
  card(item("ghost", "The ghost rouses her avengers", "94–140, 198–212",
    "At Delphi the dead Clytaemestra rebukes the sleepers for letting her killer slip away. The Erinyes wake and charge Apollo with responsibility. Before the trial he has already heard their distinction between a spouse and a relative by blood."),
  599, 699, 474, "The queen’s ghost wakes the Erinyes", undefined, 19, "red", "plain", 39);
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
    note: "Read the fires from right to left. Only the last light reaches the watchman. Read the speeches below from left to right. The elders question the news, the women of the house change a summons and the Erinyes demand a place in Athens. The doorway frames two versions of one order. Its shape is imagined. Three further exchanges connect the elders’ hesitation at the killing, the women’s doubts about the pursuers and the Erinyes’ awakening. Verse references follow Smyth and the revised translations.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 94], spec }, books: volumes() };
}
write(choruses());

// The divine groups below the children are separate from the human rows. A broken
// line from Phoebe to Apollo is the gift of an office, never descent.
function family() {
  const nodes = [], edges = [], unions = [];
  const member = (id, at, generation, name, epithet, house, locator, refs, note, w = 158, kind = "person") => {
    const solid = id === "mother" || id === "orestes";
    nodes.push({ id, name, epithet, at, generation, house, kind, size: 18, w, h: solid ? 74 : 64,
      major: solid, solid, ...evidence(locator, refs, note) });
  };
  const tie = (from, to, kind, note, label) => edges.push({ from, to, kind, note, ...(label && { label, pinLabel: true }) });
  const banquet = "Agamemnon 1583–1611";
  member("atreus", [711, 134], 0, "Atreus", "Host at the feast", "atreus", banquet, [0, 3],
    "Aegisthus begins with two brothers at odds over power. Atreus drives Thyestes out. When his brother returns, Atreus serves him the flesh of his own children.", 140);
  member("thyestes", [1100, 134], 0, "Thyestes", "Guest at the feast", "thyestes", banquet, [0, 3],
    "Thyestes returns as a suppliant. Aegisthus says his father only understands what he has eaten after the meal. He kicks the table and curses the family.", 140);
  member("king", [851, 307], 1, "Agamemnon", "Father of Iphigenia", "atreus", "Agamemnon 183–248, 782–828, 1412–1425", [0, 3],
    "The elders tell how the father consented to a sacrifice at Aulis. They stop short of its end. After his return and murder, the queen lays the death of their daughter at his door.");
  member("mother", [1060, 307], 1, "Clytaemestra", "Mother of Orestes", "queen",
    "Agamemnon 1372–1392, 1412–1425 · The Libation Bearers 893–903 · The Eumenides 94–139", [0, 1, 2, 3, 4, 5],
    "She claims the blows that killed her husband and invokes her daughter. Facing Orestes, she reminds him of the breast that fed him. Her ghost later calls on the Erinyes to wake.", 171);
  member("aegisthus", [1269, 307], 1, "Aegisthus", "Son of the guest", "thyestes", banquet + " · The Libation Bearers 838–847, 875–895", [0, 1, 3, 4],
    "Exiled as a baby, he claims to have planned Agamemnon’s death to avenge his father’s feast. In the next play a messenger calls him back to the same house. The queen finds him dead.");
  member("iphigenia", [180, 465], 2, "Iphigenia", "Daughter at Aulis", "atreus",
    "Agamemnon 1412–1425, 1521–1529, 1551–1559 · The Libation Bearers 235–245", [0, 1, 3, 4],
    "The queen gives the sacrifice a name. She pictures Iphigenia waiting to embrace the father who killed her. Electra counts her dead sister among the loved ones she must find again in her brother.", 198);
  member("orestes", [700, 465], 2, "Orestes", "Son on trial", "atreus",
    "Agamemnon 858–886 · The Libation Bearers 674–690, 893–903 · The Eumenides 582–608, 752", [0, 1, 2, 3, 4, 5],
    "His mother explains his absence. He comes back to report his own death. When he hesitates, Pylades recalls Apollo’s command. Orestes admits killing his mother and walks free on a tie.", 204);
  member("electra", [1200, 465], 2, "Electra", "Sister at the tomb", "atreus", "The Libation Bearers 84–123, 169–245, 445–450, 486–488", [1, 4],
    "How can she offer her mother’s gifts to the father her mother killed? A lock of hair and the shape of feet suggest her brother has returned. Once shut away to grieve alone, she now promises offerings at the tomb from her own inheritance.", 198);
  member("aerope", [907, 61], 0, "Aerope", "Wife of Atreus", "atreus", "Agamemnon 1178–1197, 1583–1589, Smyth’s note 42 and Argument", [3],
    "Cassandra hears a song about the violation of a brother’s bed. Smyth’s note identifies the woman as Aerope and the brother who wronged her husband as Thyestes. Aegisthus begins his story with a struggle over power.", 132);
  member("children", [1285, 134], 1, "The children", "Victims at the feast", "thyestes",
    "Agamemnon 1090–1097, 1214–1222, 1583–1611 · The Libation Bearers 1065–end", [0, 1, 3, 4],
    "Cassandra sees children displaying the flesh their father tasted. Aegisthus, the third child, says he went into exile in infancy. The women at the end of the second play count the feast as the first of three disasters.", 158, "lineage");
  member("priam", [203, 134], 0, "Priam", "King of fallen Troy", "troy", "Agamemnon, Smyth’s Argument and 40–46, 699–715, 1167–1172", [3],
    "Smyth names both Paris and Cassandra as Priam’s children. Her father’s sacrifices could not save the towers of the city that sang for her brother’s marriage.");
  member("paris", [288, 307], 1, "Paris", "Guest and bridegroom", "troy", "Agamemnon, Smyth’s Argument and 54–67, 399–408, 699–715", [3],
    "The elders call Helen’s companion Alexander and Paris. A guest violates his host’s marriage. The wedding song at Troy becomes the lament for its sons.", 138);
  member("cassandra", [112, 307], 1, "Cassandra", "Captive prophet", "troy",
    "Agamemnon, Smyth’s Argument and 950–955, 1156–1172, 1202–1214, 1266–1294, 1370–1372", [3],
    "Priam’s daughter remembers the Scamander and explains why no one believes her prophecies after she broke her word to Apollo. Enslaved in the victor’s train, she foresees a returning son who will avenge both deaths.");
  member("helen", [470, 307], 1, "Helen", "Bride at Troy", "queen", "Agamemnon, Smyth’s Argument and 399–419, 681–715, 1455–1467", [3],
    "Smyth’s introduction calls her Clytaemestra’s sister and makes Zeus her father. The elders picture the husband she leaves and the bridegroom’s family singing at Troy. Clytaemestra objects when the elders lay every death at Helen’s door.", 138);
  member("menelaus", [658, 307], 1, "Menelaus", "The missing king", "atreus",
    "Agamemnon 40–67, 615–635, 646–680", [0, 3],
    "The sons of Atreus share the sceptre and command the fleet. The herald has seen the wreckage of the homeward voyage. He cannot certify whether the younger brother lives or dies.", 148);
  member("tyndareos", [1060, 219], 0, "Tyndareos", "The elders name him", "queen", "Agamemnon 83–103", [0, 3],
    "The elders address the queen as his daughter when they ask why she has ordered sacrifices throughout the city.", 144);
  member("leda", [894, 219], 0, "Leda", "The king names her", "queen", "Agamemnon, Smyth’s Argument and 914–930", [3],
    "Agamemnon calls his wife Leda’s child as he resists the purple cloths. Smyth’s prefatory account supplies the sisterhood with Helen. The play gives the queen’s paternal and maternal names to different speakers.", 144);
  member("women", [146, 575], 2, "Libation bearers", "Captives in the house", "household",
    "The Libation Bearers 75–83, 106–123, 719–733, 766–779, 1048–1064", [1, 4],
    "Captivity forces them to serve the palace. They tell Electra to pray for an avenger and instruct the nurse to change her message. At the end they question what the fleeing Orestes sees.", 190, "lineage");
  member("nurse", [390, 575], 2, "Cilissa", "Orestes’ nurse", "household", "The Libation Bearers 729–779", [1, 4],
    "She recalls the infant who could not tell her whether he was thirsty or hungry, the soiled clothes and her double labour as nurse and laundress. She is carrying the queen’s summons when the women stop her.", 172);
  member("pylades", [700, 575], 2, "Pylades", "Companion under oath", "phocis",
    "The Libation Bearers, Smyth’s Argument and 1–19, 560–570, 899–903, 929–930", [4],
    "Smyth calls him Orestes’ cousin. The plan requires two travellers with a Phocian accent. Pylades speaks at the point of greatest doubt to remind Orestes of their oath and the oracle.", 180);
  member("strophius", [994, 575], 2, "Strophius", "Guardian in Phocis", "phocis",
    "Agamemnon 858–886 · The Libation Bearers, Smyth’s Argument and 674–690, 912–917", [3, 4],
    "The queen names an ally who keeps Orestes safe. Smyth calls the guardian his uncle. The supposed chance meeting with him belongs to the son’s deception. In their last exchange the son calls his absence a sale and the queen demands to see the price.", 180);
  const god = (id, x, row, name, epithet, house, verses, note) =>
    member(id, [x, row ? 793 : 687], row, name, epithet, house, plays[2] + " " + verses, [2, 5], note, 154, "god");
  god("night", 200, 0, "Night", "Mother of the accusers", "night", "321–327, 415–417, 745, 837–846",
    "The Erinyes invoke their own mother when they claim the son for a mother’s blood. When the counting begins, it is Night whom they call to look on.");
  god("fates", 112, 1, "The Fates", "Sisters of the Erinyes", "night", "956–967",
    "In their prayer for Athenian marriages the Erinyes appeal to the powers who apportion each household’s lot. They explicitly call the Fates sisters born of the same mother.");
  god("erinyes", 302, 1, "The Erinyes", "Avengers of kindred", "night", "307–340, 415–423, 599–608, 916–926, 1032–end",
    "They name themselves children of Night and describe the pursuit of kindred blood as their allotted task. At the end the escort still calls them children of Night as it welcomes them below.");
  god("earth", 575, 0, "Earth", "First at Delphi", "earth", "1–8",
    "The Pythia opens her prayer with the first possessor of the oracle. The next two holders of the office are both daughters of Earth.");
  god("themis", 490, 1, "Themis", "Second at Delphi", "earth", "1–6",
    "She succeeds her mother. The Pythia is careful to say that Themis consented to the transfer that followed.");
  god("phoebe", 670, 1, "Phoebe", "Third at Delphi", "earth", "4–8",
    "The third prophet gives the seat as a birthday gift. The Pythia hears the giver’s name in the name Phoebus.");
  god("leto", 807, 0, "Leto", "Mother of Apollo", "olympus", "307–327, 657–666",
    "When they complain to their mother about the god who took their prey, the Erinyes call him Leto’s son. In the courtroom he will argue that only the father counts as a parent.");
  god("cronus", 1277, 0, "Cronus", "The father in chains", "olympus", "640–651",
    "The Erinyes recall the bondage of Cronus at the hands of his son Zeus. They ask the judges to hear the contradiction in Apollo’s appeal to a father.");
  god("zeus", 1054, 0, "Zeus", "Source of the oracle", "olympus", "14–19, 614–624, 640–651",
    "Apollo appeals to his father’s authority for the command. The prosecutors ask how that father can favour fathers when he once bound his own. Apollo insists that binding can be undone.");
  god("apollo", 866, 1, "Apollo", "Fourth at Delphi", "olympus", "7–19, 88–93, 576–581, 657–666",
    "The Pythia credits Phoebe with the gift of the seat and Zeus with the gift of prophecy. Apollo testifies to his own responsibility for the killing and invokes Athena’s birth in defence of Orestes.");
  god("hermes", 1060, 1, "Hermes", "Guide for the flight", "olympus", "88–93",
    "Apollo invokes their shared father as he entrusts the suppliant to Hermes. In Smyth’s stage direction the two travellers depart together just before the murdered mother appears.");
  god("athena", 1263, 1, "Athena", "Founder of the court", "olympus", "415–417, 470–489, 681–710, 734–752, 1003–1031",
    "She says that no mother bore her and sides with the father. The tied vote releases Orestes. The goddess who appointed the jurors must then lead the escort for the losing side.");

  tie("atreus", "thyestes", "kin", banquet + " · Aegisthus identifies their kinship.", "Brothers");
  tie("atreus", "king", "parent", banquet + " · Aegisthus names Atreus as the dead king’s father.");
  tie("thyestes", "aegisthus", "parent", banquet + " · The speaker calls Thyestes his father.");
  tie("thyestes", "children", "parent", banquet + " · Thyestes learns what he ate. Aegisthus distinguishes himself from the children who died.");
  tie("atreus", "menelaus", "parent", "Agamemnon 40–46 · The elders name the two sons who went to Troy together.");
  tie("tyndareos", "mother", "parent", "Agamemnon 83–86 · The queen’s father in the elders’ address.");
  tie("leda", "mother", "parent", "Agamemnon 914–915 · Her husband addresses her by her mother’s name.");
  tie("priam", "paris", "parent", "Agamemnon, Smyth’s Argument and 699–715 · Smyth identifies the son of Priam whose wedding brought grief to Troy.");
  tie("priam", "cassandra", "parent", "Agamemnon, Smyth’s Argument and 1167–1172 · Smyth identifies the father whose sacrifices Cassandra recalls.");
  tie("nurse", "orestes", "foster", "The Libation Bearers 734–765 · Cilissa took charge of him at birth.", "Nurse");
  tie("strophius", "orestes", "foster", "Agamemnon 858–886 · The queen explains the boy’s absence.", "Guardian");
  tie("pylades", "orestes", "bond", "The Libation Bearers 899–903 · Pylades reminds him of their oath.");
  tie("women", "nurse", "bond", "The Libation Bearers 766–779 · The women ask Cilissa to change the summons.", "Summons");
  tie("night", "erinyes", "divine", "The Eumenides 321–327, 415–417 · The accusers name their mother.");
  tie("night", "fates", "divine", "The Eumenides 415–417, 956–967 · The daughters of Night name the Fates as their sisters by the same mother.");
  tie("earth", "themis", "divine", "The Eumenides 1–4 · Themis takes her mother’s oracular seat.");
  tie("earth", "phoebe", "divine", "The Eumenides 4–7 · Another daughter of Earth takes the seat with her sister’s consent.");
  tie("phoebe", "apollo", "bond", "The Eumenides 6–8 · Phoebe gives him the office as a birthday present.", "Gift");
  tie("leto", "apollo", "divine", "The Eumenides 321–327 · The Erinyes identify Apollo through his mother.");
  tie("cronus", "zeus", "divine", "The Eumenides 640–644 · The accusers identify the father Zeus bound.");
  tie("zeus", "apollo", "divine", "The Eumenides 14–19, 614–621 · The prophet claims to speak for his father.");
  tie("zeus", "hermes", "divine", "The Eumenides 14–19, 88–93 · Apollo calls Hermes his brother by the same father.");
  tie("zeus", "athena", "divine", "The Eumenides 415–417, 657–666 · Both sides name her as the child of Zeus.");
  unions.push({
    partners: ["king", "mother"], children: ["iphigenia", "orestes", "electra"], kind: "marriage",
    at: [952, 307], busY: 398, label: "Marriage", pinLabel: true, weight: 3, color: teal,
    note: "Agamemnon 855–886, 1412–1425, 1521–1529 · The Libation Bearers 84–123, 225–245 · The queen names their son and their sacrificed child. Electra speaks of both parents at the tomb.",
  }, {
    partners: ["mother", "aegisthus"], kind: "liaison", label: "Lovers", pinLabel: true,
    note: "Agamemnon 1625–1630 · The Libation Bearers 893–895, 973–979 · The elders taunt Aegisthus. Orestes pairs the lovers in death.",
  }, {
    partners: ["helen", "menelaus"], kind: "marriage", label: "Argos", pinLabel: true,
    note: "Agamemnon, Smyth’s Argument and 399–419 · The elders imagine the husband longing for the wife who sailed away.",
  }, {
    partners: ["paris", "helen"], kind: "marriage", label: "Troy", pinLabel: true,
    note: "Agamemnon 681–715, 1156–1158 · The city sang at their wedding. Cassandra mourns the marriage.",
  }, {
    partners: ["atreus", "aerope"], kind: "marriage", at: [811, 97],
    note: "Agamemnon 1178–1197, Smyth’s note 42 · Smyth identifies the wife of Atreus in Cassandra’s account of the oldest wrong in the house.",
  }, {
    partners: ["aerope", "thyestes"], kind: "liaison", at: [997, 97],
    note: "Agamemnon 1178–1197, Smyth’s note 42 and Argument · Smyth connects the song of the Furies to the early betrayal by Thyestes.",
  });
  const books = volumes();
  function trace(play, id, name, tint, note, readings) {
    const visits = readings.map(([key, verses, label, detail, step = key]) => {
      const place = nodes.find(n => n.id === key).name;
      return { id: id + "/" + step, place, label, ...evidence(plays[play] + " " + verses, [1], detail) };
    });
    books[play].routes.push({ name, tint, note, refs: [0, 1], stops: visits.map(v => v.place), visits });
  }
  trace(0, "wedding", "The cost of a wedding", ochre,
    "The elders begin with two brothers in arms. Follow their account back to the marriage that brought both kings to Troy.", [
      ["menelaus", "40–67, 399–419", "A king without his wife", "The man with a share in the sceptre is also the man left with a silent house. The elders imagine how little pleasure the statues of beautiful women now give him."],
      ["helen", "681–698", "The bride sails", "The chorus hears destruction in Helen’s name. She leaves her chamber and sets sail. An army follows the vanished track of the oars."],
      ["paris", "699–715", "The second wedding", "The groom’s family sang at the marriage. Now the same city sings for its dead and the elders put a bitter epithet on the bridegroom."],
      ["priam", "737–749, 810–828", "An inheritance in ashes", "The song follows the bride to the children of Priam. When the victor speaks, smoke is still carrying away the wealth of the captured city."],
      ["cassandra", "1156–1172", "A daughter answers", "The captive names Paris’ marriage as a disaster for those closest to him. Her father’s herds have gone to sacrifice without saving a single tower."],
    ]);
  trace(0, "reckoning", "A wife or a family curse?", rust,
    "Cassandra, the elders and the queen propose different beginnings for the trouble. Follow the movement from a violated marriage to the queen’s claim that an avenger wore her face.", [
      ["cassandra", "1178–1197", "What the captive hears", "She hears a band of kindred Furies sing of a wrong that survives in the house. To test her knowledge of the past she asks for the elders’ judgment."],
      ["aerope", "1185–1197 and Smyth’s note 42", "A brother’s bed", "The vision concerns a brother who violated a marriage. Smyth identifies the wife as Aerope. The speaker leaves her unnamed."],
      ["helen", "1455–1467", "One woman blamed", "The elders lay the losses at Troy at Helen’s door. Clytaemestra challenges them for making a single woman responsible for all those deaths."],
      ["mother", "1468–1480, 1497–1504", "An older agent", "When they turn to the destructive power haunting the family, the queen approves. She now asks the elders to imagine a spirit in the likeness of the dead man’s wife."],
      ["atreus", "1497–1512", "The debt of the banquet", "The spirit she invokes takes an adult victim for the children killed at the feast. The elders allow the possibility of an accomplice but refuse to clear the queen."],
    ]);
  trace(0, "feast", "The surviving son’s account", ochre,
    "Aegisthus reruns the banquet after the king is dead. The grievance changes hands twice before he can call the corpse a payment.", [
      ["atreus", "1583–1590", "Power in dispute", "The ruler expels his brother in a quarrel over sovereignty. A return to the hearth under protection gives the defeated man a guarantee about his own life."],
      ["thyestes", "1587–1595", "A suppliant fed", "Personal safety leaves his children exposed. He accepts what looks like a generous meal laid on for a day of celebration."],
      ["children", "1590–1602", "The discovery", "The father recognises what he has swallowed, kicks the table and calls down ruin on the line of Pelops."],
      ["aegisthus", "1603–1611", "A different childhood", "The speaker identifies himself as the third child. Too small even to have left his swaddling clothes when driven out, he returns as the designer of a death."],
      ["king", "1577–1585, 1612–1616", "The other brother’s son", "Aegisthus points to the slain king as payment for what the king’s father did. The elders predict that the planner now faces a penalty of his own."],
    ]);
  trace(0, "sacrifice", "Who will mourn the father?", rust,
    "Follow the queen’s answer to the elders. At Aulis the child calls out to a parent. In the queen’s imagined funeral the same child welcomes him.", [
      ["king", "183–227", "The commander chooses", "As the wind holds the ships, the commander weighs what abandoning the allies would mean against the blood he would bring on his own hands."],
      ["iphigenia", "227–248", "The interrupted song", "The girl once sang at her father’s table. Now she is lifted above the altar with her voice restrained. The elders expressly stop at the limit of what they saw."],
      ["mother", "1412–1425, 1521–1529", "Unequal penalties", "Threatened with exile, the queen asks why the same men never called for her husband’s banishment. She names the lost child and makes the sword the price of the sacrifice."],
      ["aegisthus", "1431–1440", "The hearth has a protector", "The queen invokes justice for her daughter and names the living defender on whom she relies. His presence at the hearth is her security against fear."],
      ["iphigenia", "1536–1559", "Welcome at the ford", "The elders want to know who will lament the king at his grave. The queen transfers the family welcome to the dead daughter on the far side of death.", "welcome"],
    ]);
  trace(0, "exiles", "Two exiles and one throne", teal,
    "Cassandra’s prophecy and the elders’ last challenge give the absent heir a place in the struggle for power.", [
      ["cassandra", "1266–1294", "Another avenger", "Stripping off the signs of Apollo, she predicts that an exile will come back, avenge his father and kill his mother."],
      ["aegisthus", "1633–1642", "Rule by the king’s gold", "He says his open enmity made the ambush a woman’s work. For the future he proposes to use the dead man’s money to control the people."],
      ["orestes", "1643–1648, 1667–1669", "An exile’s hope", "The elders answer the threat of coercion by naming the possible slayer of the pair. Aegisthus can speak from experience of how a banished man lives on hope."],
      ["mother", "1654–1661, 1672–end", "The last word", "She checks a new outbreak of violence and sends the elders home. Her final claim to government couples her own authority with her lover’s."],
    ]);
  trace(1, "shares", "Electra’s four shares of love", teal,
    "At the grave Electra counts four kinds of love now concentrated in one returning man. Her list gives the recognition its stakes.", [
      ["electra", "205–224", "The missing person appears", "The footprints make her tremble. The arrival of a speaking stranger does not settle her doubts. She suspects he is taking pleasure in her grief."],
      ["king", "225–240", "A father recovered", "The lock can be fitted to a head and the weaving recognised. Electra calls on her brother to recover their father’s house and gives him the place of a father."],
      ["mother", "238–243", "Love withdrawn", "The next share should have gone to the woman who bore her. Electra says plainly that she hates her and gives the love she owed her to Orestes."],
      ["iphigenia", "240–244", "A sister lost", "Electra includes the love she gave the sister who was sacrificed. The speech identifies her by the way she died."],
      ["orestes", "242–263", "A brother still", "The last claim is his own. Orestes replies with an image of a father eagle trapped by a snake and two young birds unable to sustain themselves."],
    ]);
  trace(1, "inheritance", "Claims against the occupants", ochre,
    "The two children’s pleas at the grave specify what a recovery of the house would change for the dead as well as for the living.", [
      ["mother", "124–147", "An exchange of children", "Electra describes her mother’s alliance as a bargain that leaves the daughter in servitude and the son outside his home. The prayer for their good includes a prayer for their enemies’ deaths."],
      ["orestes", "269–305", "Several motives", "He considers the threat attached to disobedience. Even apart from the oracle he has his own losses to reckon with, including poverty and the rule imposed on the Argives."],
      ["king", "479–485", "A petition for power", "The heir asks his dead father for lordship of the halls. In return, the father could again receive his portion at the customary funeral feasts."],
      ["electra", "481–488", "A daughter’s share", "She asks to escape after bringing Aegisthus down. From her inheritance she promises a wedding offering to the father whose tomb she would honour first."],
      ["aegisthus", "560–578", "Imagining the throne", "Orestes rehearses what he would do if he found the man sitting on his father’s seat. In the actual encounter the target has to be summoned."],
    ]);
  trace(1, "summons", "A report that clears the way", rust,
    "The story of the heir’s death passes through people who knew him as a child. The change to the guard order takes place in a conversation at the door.", [
      ["strophius", "674–690", "Authority borrowed", "In the stranger’s account a Phocian met on the road asks the family to choose between repatriation and burial abroad. Even the bronze urn exists only in that account."],
      ["mother", "691–718", "Hospitality survives the news", "The queen laments the loss of the house’s hope of a cure. She orders a welcome for the travellers in the men’s guest rooms."],
      ["nurse", "729–765", "Two responses to loss", "The nurse suspects laughter behind her mistress’s display of grief. Her own memory goes to the sleepless work of caring for a child before he could speak."],
      ["women", "766–782", "A revised summons", "They elicit the order about the spearmen and tell the nurse to summon the master alone. Their hints offer her reason to believe the report might be mistaken."],
      ["aegisthus", "838–853, 869–879", "A test of hearsay", "He confirms a summons and wants to test whether the visitor saw Orestes die. A cry from within and a servant’s announcement make the next death his own."],
    ]);
  trace(1, "hounds", "The choice between two pursuers", rust,
    "The queen’s serpent dream becomes a dispute about which parent’s vengeance a child can survive.", [
      ["women", "523–539", "Testimony to a dream", "The women distinguish the queen’s account of the serpent from the household’s experience of her scream and the sudden blaze of lamps."],
      ["orestes", "540–550", "The son interprets", "He matches the serpent’s birthplace, wrapping and food to his own. Blood in the milk means to him that the child will kill the mother."],
      ["mother", "893–899", "The appeal to pity", "At the sight of her dead lover she turns to her son. The breast on which the dream depended now gives the living son a reason to stop."],
      ["pylades", "899–903", "A competing obligation", "Asked for a decision, the companion invokes the oracle and their oath. Orestes accepts his advice."],
      ["king", "924–930", "The other parent’s hounds", "The queen warns of pursuers who avenge mothers. Her son asks how to escape his father’s if he spares her. She recognises the serpent."],
      ["orestes", "1021–1064", "Only Orestes sees them", "The killer invokes the god’s promise of acquittal, then sees the avengers of his mother. He rushes out still insisting the women cannot see what he sees.", "flight"],
    ]);
  trace(2, "succession", "The office at Delphi", teal,
    "The Pythia counts four occupants of one seat. Her account separates succession to an office from the descent of its holders.", [
      ["earth", "1–3", "The first seer", "Her first prayer honours Earth. She introduces the history of the shrine as a story handed down."],
      ["themis", "2–5", "A daughter succeeds", "The second holder takes her mother’s seat. The transition from her own tenure to the next rests on her willingness to give way."],
      ["phoebe", "4–8", "A sister succeeds", "Another child of Earth takes the office without force. In her hands the seat becomes a present for the birth of a new god."],
      ["apollo", "7–17", "The recipient travels", "The recipient carries a form of the giver’s name. From Delos he comes by the shores of Pallas to Parnassus, where the people welcome him."],
      ["zeus", "16–19", "The fourth seer confirmed", "His father gives the new occupant prophetic skill. When Apollo claims at the hearing to speak for his father, he draws on the authority the Pythia has already described."],
    ]);
  trace(2, "ghost", "The mother’s advocates", rust,
    "After the Delphic escape two sets of divine kin take opposing responsibilities for one mortal.", [
      ["apollo", "64–84", "The command admitted", "He promises continuing protection and sends the fugitive to Athens. He expressly acknowledges that he persuaded the man to take his mother’s life."],
      ["hermes", "88–93", "A brother entrusted", "The guide receives his charge in the name of the father he shares with Apollo. Smyth marks their departure before the next voice is heard."],
      ["mother", "94–119", "A dead claimant", "The dead she killed reproach her while the gods have yet to punish her own killer. She reminds the sleepers of the offerings she made at hours set apart for them."],
      ["erinyes", "198–212", "Another definition of murder", "The pursuers charge the giver of the oracle with full responsibility. He asks why they spared a wife who killed her husband. For them the couple lacked a blood tie."],
      ["night", "321–340", "A maternal appeal", "The daughters address their mother as they sing over the fugitive. They claim that Fate gave them the pursuit of violence within a family."],
    ]);
  trace(2, "trial", "A father’s claim in court", ochre,
    "The argument moves from a human marriage to the family of the gods. Acquittal restores the heir’s prospects without undoing his admission.", [
      ["orestes", "585–602", "One act, two losses", "He admits the killing. The woman who killed her husband also deprived her son of a father. He counts that as a double offence."],
      ["erinyes", "603–608", "The blood test", "A married pair need not share blood. To prove the closer tie in question, the accusers appeal to the son’s life inside his mother’s body."],
      ["zeus", "614–624, 640–651", "A father challenged", "The prosecutors answer Apollo’s appeal to paternal authority with the case of Cronus. Zeus himself bound his father. Apollo distinguishes a removable chain from an irreversible death."],
      ["apollo", "652–666", "Who is a parent?", "Asked how a matricide could live in his father’s house, the advocate reduces the mother’s part to nurture and calls on the presiding goddess as his example."],
      ["athena", "734–752", "The daughter votes", "She invokes her own birth, declares for Orestes and states what a tie will mean. The final count is equal. No separate tally of the mortal judges is given."],
      ["orestes", "753–776", "A recovered patrimony", "He sees himself as an Argive again. His sworn guarantee to Athens is meant to bind future commanders even when he can enforce it only from his grave.", "oath"],
    ]);
  trace(2, "future", "From the threatened children to the weddings", teal,
    "The final negotiations measure the future of the city in the survival of its families.", [
      ["erinyes", "777–793, 808–823", "A blight in prospect", "Denied the result they wanted, the prosecutors threaten a poison that would strike unborn life and growing leaves. They repeat the threat after Athena’s first answer."],
      ["athena", "892–915", "Honour in residence", "Asked what the new place will bring, she offers lasting worship. She asks for gifts that will let the earth, herds and households flourish."],
      ["fates", "956–967", "A prayer to sisters", "The Erinyes call on their sisters to give young women married lives and ward off untimely death. Their blessing depends on powers with a share in every home."],
      ["night", "1003–end", "Kinship in the closing song", "The women accompanying the torchlit descent address the newcomers by their old maternal name. A place in the city can coexist with descent from Night."],
    ]);
  const words = (x, y, text, size = 21, italic = false) => ({ text, at: [x, y], size, italic });
  const figure = (part, fill) => part.structures.map(s => ({ path: pathOf(s.points), fill, stroke: "pen", weight: 1.5 }));
  const serpent = group(shape(ribbon(smooth([[-91, 26], [-56, 13], [-4, 28], [68, 22], [74, 1],
    [9, -10], [-26, -35], [-10, -62], [28, -68]], 7), 2, 15)),
  shape([[22, -78], [52, -76], [67, -65], [49, -59], [24, -60]]));
  const vignettes = [
    { name: "The brothers’ meal", ...evidence(banquet, [0, 3], "The feast in the account of Aegisthus. The serving dishes and the shape of the table are imagined."),
      marks: [...figure(F.table(477, 185, { scale: 5, laid: "meal", w: 33 }), "card"),
        words(467, 91, "Atreus serves the children.", 20),
        words(477, 220, "Thyestes eats before he knows.", 19, true)] },
    { name: "Two avengers", ...evidence("Agamemnon 1372–1425, 1583–1611", [0, 3],
      "Clytaemestra claims the deed for her daughter. Aegisthus claims the plan for his father."),
      marks: [words(356, 379, "Clytaemestra avenges Iphigenia.", 21, true), words(1160, 379, "Aegisthus avenges Thyestes.", 21, true)] },
    { name: "The child in the dream", ...evidence("The Libation Bearers 525–550, 925–930", [1, 4],
      "The queen dreams that she nurses a snake. Orestes sees himself in the creature. His mother recognises it too."),
      marks: [...figure(place(serpent, 1220, 574, { scale: 0.7 }), "trim"), { path: pathOf(ring(1250, 526, 2.5)), fill: "paper" },
        words(1220, 619, "She nursed a serpent.", 19, true)] },
    { name: "The Erinyes on kinship", ...evidence("The Eumenides 599–608", [2, 5],
      "The Erinyes pursue the son because he shares his mother’s blood. A husband stands outside that bond."),
      marks: [words(224, 861, "The Erinyes on kinship", 23), words(224, 890, "A son shares his mother’s blood.", 19, true),
        words(224, 913, "Her husband does not.", 19, true)] },
    { name: "The seat at Delphi", ...evidence("The Eumenides 1–19", [2, 5],
      "Earth and her daughters hold office in turn. Apollo gets the seat from Phoebe and the power of prophecy from his father."),
      marks: [words(685, 861, "The gift of an oracle", 23), words(685, 890, "Phoebe gives Apollo the seat.", 19, true),
        words(685, 913, "Zeus gives him his voice.", 19, true)] },
    { name: "Apollo on kinship", ...evidence("The Eumenides 657–666", [2, 5],
      "Apollo invokes the birth of Athena to argue for the father’s exclusive claim. His plea leaves the descent above intact."),
      marks: [words(1127, 861, "Apollo on kinship", 23), words(1127, 890, "Only the father begets.", 19, true),
        words(1127, 913, "The mother tends the seed.", 19, true)] },
  ];
  return { ...common, id: groupId + "-kin", name: "Whose blood?",
    note: "Follow the two brothers and the children of the marriage at Argos. The row beneath Orestes groups those who care for him or assist his return. The three divine families below stand apart from the mortal generations. The Erinyes name Leto as Apollo’s mother before Apollo defends the claims of fathers alone. Phoebe gives Apollo an office. The Erinyes and Apollo dispute the maternal bond above them. The table and serpent are emblems. The routes follow arguments and claims on the house. Family details from Smyth’s prefatory Arguments are identified separately.",
    geography: { chart: "genealogy", cartouche: [700, 57], nodes, unions, edges, vignettes, houses: [
      { id: "atreus", name: "Atreus", color: teal }, { id: "queen", name: "Clytaemestra", color: rust },
      { id: "thyestes", name: "Thyestes", color: ochre }, { id: "troy", name: "Priam", color: "#5a3f72" },
      { id: "household", name: "Household", color: "#74553d" }, { id: "phocis", name: "Phocis", color: "#5a692c" },
      { id: "night", name: "Night", color: "#313755" }, { id: "earth", name: "Earth", color: "#455e3c" },
      { id: "olympus", name: "Zeus", color: "#2e6385" },
    ] }, books };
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
  // The inset puts remembered sea crossings above the spoken chain of fires.
  // Its places are distinct from those of the palace scene.
  Object.assign(anchors, {
    shore: [543, 100], aulis: [634, 48], sea: [822, 77], simois: [1160, 68], troy: [1282, 96],
    scamander: [1112, 136], delos: [917, 114], attic: [674, 121],
    gate: [176, 485], guest: [242, 391], chamber: [90, 391], aside: [865, 459],
    phocis: [478, 59], omphalos: [184, 777], cliffs: [330, 687],
  });
  const locality = (key, name, kind, dx, dy, minZoom = 1) => {
    settlements[name] = { at: anchors[key], offset: [dx, dy], kind, major: true, minZoom };
    return name;
  };
  const shore = locality("shore", "Argive shore", "port", -12, 26);
  const aulis = locality("aulis", "Aulis", "port", -15, 5);
  const sea = spot("sea", "Aegean Sea", 5);
  const simois = locality("simois", "Simois", "illustrated", 0, -12);
  const troy = locality("troy", "Troy", "fortress", 0, 29);
  const scamander = locality("scamander", "Scamander", "illustrated", 0, -17);
  const delos = locality("delos", "Delos", "illustrated", 0, 15);
  const attic = locality("attic", "Attic shore", "port", -12, 23);
  const gate = spot("gate", "Palace gate", -33);
  const guest = locality("guest", "Guest rooms", "illustrated", 0, -34, 1.7);
  const chamber = locality("chamber", "Women’s door", "illustrated", 0, -34, 1.7);
  const aside = locality("aside", "In hiding", "illustrated", 0, -52, 1.5);
  const phocis = locality("phocis", "Phocis", "landmark", 17, 4);
  const omphalos = locality("omphalos", "Omphalos", "illustrated", 0, -50, 1.5);
  const cliffs = locality("cliffs", "Parnassus", "illustrated", 0, -34);
  const visit = (place, id, label, locator, note, item) => ({
    id, place, label, ...evidence(locator, [0, 1], note),
    ...(item && { links: [{ label: item[1], hash: "#oresteia?item=" + item[0] }] }),
  });
  const route = (name, time, tint, note, visits) => ({
    name, time, tint, note, major: true, refs: [0, 1], stops: visits.map(v => v.place), visits,
  });
  const relay = route("Clytaemestra’s fires", "Agamemnon 281–316", rust,
    "Start at Ida. The queen’s eight transfers end on the roof where the watchman first saw the light. The elders still wait for a man to speak.",
    fires.map(([key, label, verses, note], i) => visit(stations[i], "relay/" + key, label,
      "Agamemnon " + verses, note, key === "roof" ? ["doubt", "Why the elders hesitate"] : [key, "The queen’s account"])));
  const sceneRoute = (play, name, id, tint, verses, note, points) => route(name, plays[play] + " " + verses, tint, note,
    points.map(([place, step, label, at, detail, link]) => visit(place, id + "/" + step, label, plays[play] + " " + at, detail, link)));
  const bride = sceneRoute(0, "Helen and Paris", "bride", ochre, "399–419, 681–715",
    "The elders follow the lost bride from the house of the sons of Atreus to the wedding song and the mourning at Troy.", [
      [house, "departure", "A guest takes a wife", "399–419", "The chorus imagines her passing through the gates and leaving behind a husband whose house is full of reminders of her."],
      [sea, "sailing", "A following wind", "681–692", "Helen sails away on a west wind. Her pursuers must follow a wake that the sea has already erased."],
      [simois, "landing", "A boat drawn up", "692–698", "The elders place the quarry’s boat at the leafy banks of the Simois."],
      [troy, "song", "The wedding song changes", "699–715", "The kin who sang for the marriage now belong to a city mourning its sons."],
    ]);
  const expedition = sceneRoute(0, "The sons of Atreus", "fleet", teal, "40–67, 104–248, 782–974, 1343–1392",
    "The elders give the departure and the crisis at Aulis. Agamemnon speaks for the victorious host when he returns alone of the two commanders.", [
      [house, "kings", "The kings set out", "40–67, 104–138", "Menelaus and Agamemnon leave their country together. Calchas reads the pair of eagles near the palace as the two leaders."],
      [aulis, "wind", "The wind holds", "183–248", "Across from Chalcis provisions fail. The father agrees to the sacrifice. The elders stop before the final act."],
      [troy, "sack", "The city taken", "810–828", "The king recalls the fighting men pouring over the walls and the smoke still rising from the spoils."],
      [gate, "cloth", "The purple path", "905–957", "The king initially objects to trampling the costly cloths. He yields, asks for his sandals to be removed and commends his captive to the queen.", ["king", "The victor’s welcome"]],
      [house, "cry", "Death inside", "1343–1392", "The cries come from within. The elders debate what to do. When the bodies are revealed, Clytaemestra describes the net and the blows.", ["cries", "How the elders respond"]],
    ]);
  const herald = sceneRoute(0, "The returning herald", "survivor", ochre, "489–680",
    "Follow the man who confirms the victory and then has to tell the elders what he cannot confirm about Menelaus.", [
      [troy, "campaign", "The ruin he reports", "519–537, 551–582", "He reports the destruction of sanctuaries and remembers how the men endured the cold of Ida and the heat by the sea."],
      [sea, "wrecks", "The missing ship", "615–635, 646–680", "The storm scattered the fleet. The day broke on wreckage and bodies. Neither the missing king nor his ship remained in sight."],
      [shore, "dust", "Dust on the road", "489–500", "The elders spot an olive-crowned man coming from the shore. Now they can ask for news in words.", ["doubt", "What a light cannot tell"]],
      [house, "home", "A greeting to the roofs", "503–537, 615–635", "At the royal halls he can announce Agamemnon’s return. When pressed about the other commander he refuses to offer pleasant news that might prove false.", ["herald", "What the herald confirms"]],
    ]);
  const captive = sceneRoute(0, "Cassandra", "captive", rust, "950–955, 1035–1372",
    "Her childhood river, her city and the doorway she calls the gates of death all appear in her last speech and song.", [
      [scamander, "river", "Memories of childhood", "1156–1161", "The prophet recalls growing up beside her native river. She expects soon to be singing beside the rivers of the dead."],
      [troy, "towers", "Her father’s sacrifices", "1167–1172, 1266–1294", "She remembers the slaughter of her father’s cattle in a vain effort to save the city. She has seen the fall herself."],
      [gate, "prophecy", "The captive waits", "1035–1050, 1242–1255, 1295–1321", "Ordered out of the car, she remains outside long enough to predict the king’s death and recoil at the smell of the house.", ["cries", "From warning to cries"]],
      [house, "death", "The second body", "1322–1332, 1370–1372, 1431–1447", "She calls for the murder of a slave to be avenged too. After she enters, her body is shown beside Agamemnon’s."],
    ]);
  const recognition = sceneRoute(1, "The brother in hiding", "recognition", teal, "1–19, 169–245",
    "Smyth’s introduction places the exile in Phocis. His opening movement at the grave lets Electra find evidence of him before she can question him.", [
      [phocis, "exile", "The years away", "· Smyth’s Argument and 1–10", "Smyth’s introduction places Orestes with Strophius in Phocis before the murder of Agamemnon. The play opens with him already back in Argos."],
      [tomb, "locks", "A lock for his father", "1–10", "One lock is for the Inachus, another for the man whose funeral he missed. The opening has a gap."],
      [aside, "watching", "The dark procession", "10–20", "Believing he sees Electra among the mourners, Orestes asks Pylades to stand apart with him. Their exact hiding place is unspecified."],
      [tomb, "weaving", "A test for the stranger", "169–245", "After the hair and footprints comes a voice. The stranger invites his sister to compare the lock with his head and recognise her own weaving."],
    ]);
  const summons = sceneRoute(1, "The visitors and the summons", "summons", ochre, "653–854",
    "The queen assigns rooms to her guests. At the gate the women intervene. We hear from Aegisthus only after he arrives.", [
      [gate, "knock", "The third call", "653–668", "Orestes calls three times at the outer door. The servant fetches the mistress, although the stranger would prefer to tell his news to a man."],
      [guest, "welcome", "A place for strangers", "691–718", "The queen directs an attendant to lodge the travellers in the men’s guest rooms. She herself will send word to the master.", ["death", "The stranger’s story"]],
      [gate, "cilissa", "A messenger intercepted", "729–740, 766–782", "The women see the nurse at the gate. Their questions bring out the order about the spearmen. They ask for a different message.", ["alone", "The changed summons"]],
      [house, "test", "Aegisthus goes in", "838–853", "He wants to see whether his informant actually saw the heir die. The women invite him inside to find out.", ["arrival", "What Aegisthus says"]],
    ]);
  const ambush = sceneRoute(1, "The two deaths", "ambush", rust, "869–1064",
    "Follow the alarms at the house and the changes at the doorway as Smyth stages them. The final destination is announced before Orestes flees.", [
      [house, "shout", "A cry inside", "869–879", "The cry comes from within and the women withdraw. A servant announces his master’s death."],
      [chamber, "alarm", "A call to unbar the door", "875–891", "The servant calls desperately for the women’s door to be opened. His riddle about the dead killing the living prompts the queen to demand an axe."],
      [gate, "pity", "The door opens", "887–903", "With Aegisthus dead the mother asks for mercy. Orestes appeals to Pylades, who recalls the oracle and their oath."],
      [house, "within", "The second victim", "924–930", "Clytaemestra recognises the serpent of her dream. Orestes forces her inside and Pylades follows."],
      [gate, "display", "Two bodies and a robe", "961–989, 1048–1064", "Orestes displays the lovers and the garment that bound his father. Soon he is calling attention to figures the women cannot see.", ["vision", "Who sees the pursuers?"]],
      [delphi, "goal", "A destination named", "1034–1042, 1061–1064", "He has named Apollo’s temple as the one place he is to seek as a suppliant. He runs out. His arrival belongs to the next play."],
    ]);
  const foundation = sceneRoute(2, "Apollo comes to Delphi", "oracle", ochre, "1–33",
    "In the Pythia’s opening prayer an older journey leads to the very shrine from which she will recoil.", [
      [delos, "gift", "The gift and the island", "1–10", "Phoebe gives the oracular seat to Phoebus. The new holder leaves Delos."],
      [attic, "landing", "A landing on Pallas’ shore", "9–12", "The Pythia names the busy shores of Pallas on the way to Parnassus. She gives no harbour name."],
      [cliffs, "builders", "An escort of road builders", "10–15", "The children of Hephaestus accompany him on the way to the dwellings of Parnassus. The people and Delphus receive him."],
      [delphi, "seat", "Fourth on the seat", "14–33", "Zeus establishes the fourth prophet. After recalling this succession the Pythia calls on the Pleistus and the local gods before taking her own seat."],
    ]);
  const goddess = sceneRoute(2, "Athena answers the call", "pallas", teal, "287–298, 397–489, 566–710, 1003–end",
    "Orestes speculates about where she might be. Athena herself names the river from which she heard him.", [
      [scamander, "river", "A share in the spoils", "397–405, Smyth’s note 16", "Athena says she was taking possession of an allotment won by the Achaeans. The Kosmos text has a chariot at 405. Smyth brackets that line and discusses the uncertainty in note 16."],
      [image, "hearing", "Both sides heard", "405–489", "She finds a stranger at her image. After hearing both parties she decides to choose sworn judges from among her citizens."],
      [hill, "tribunal", "A court for future cases", "566–581, 681–710", "A herald and trumpet call for silence. Athena names the hill and establishes a court that will endure beyond this first case."],
      [below, "guide", "The escort’s leader", "1003–1013, 1021–end", "The goddess undertakes to show the new residents where they will live. Women who keep watch over her image go with her.", ["home", "A city for the prosecutors"]],
    ]);
  const offerings = route("Electra and the women", "The Libation Bearers 10–123", rust,
    "The women say the palace sent them. They approach with offerings after the queen’s dream.",
    [visit(house, "rites/palace", "A troubled night", "The Libation Bearers 22–48, 523–539",
      "A cry breaks the night. Warned of anger among the dead, the queen sends the women out with offerings."),
    visit(tomb, "rites/tomb", "An unwilling prayer", "The Libation Bearers 84–123",
      "Electra asks the women how she can speak to her father on behalf of her mother.")]);
  const guests = route("Orestes and Pylades", "The Libation Bearers 554–690, 766–779", teal,
    "Two visitors plan a deception beside the grave. They next appear at the palace asking for hospitality.",
    [visit(tomb, "guests/plan", "A plan at the grave", "The Libation Bearers 554–584",
      "Orestes tells Electra to go inside. He and Pylades will present themselves as strangers from Phocis."),
    visit(house, "guests/door", "False news at the door", "The Libation Bearers 653–690, 766–779",
      "The queen hears of her son’s death from the son himself. She sends for Aegisthus. The women tell the nurse to change the summons.",
      ["alone", "Who says to come alone?"])]);
  const escape = route("Orestes", "The Eumenides 34–93, 235–244, 585–608, 752–776", teal,
    "Apollo tells Orestes to take refuge with Athena. The next scene finds him already in Athens.",
    [visit(omphalos, "flight/stone", "Blood at the centre-stone", "The Eumenides 34–60",
      "The Pythia comes back terrified. She describes a bloody sword and a branch bound with wool in the hands of the suppliant seated on the stone."),
    visit(delphi, "flight/temple", "A way out", "The Eumenides 34–84",
      "The Pythia reports a suppliant surrounded by sleepers. Apollo gives him his next destination."),
    visit(image, "flight/image", "A second sanctuary", "The Eumenides 235–244",
      "Orestes reaches Athena’s ancient image and speaks of his travels by land and sea."),
    visit(hill, "flight/trial", "An Argive again", "The Eumenides 585–608, 734–776",
      "Orestes admits the deed, wins release on a tie and swears an oath for the future of Argos and Athens. His return remains a promise.",
      ["pledge", "The Argive oath"])]);
  const pursuit = route("The Erinyes", "The Eumenides 94–139, 230–260, 582–608, 752–793", rust,
    "Clytaemestra’s ghost wakes the sleeping pursuers. They take up the trail and find Orestes in Athens.",
    [visit(delphi, "hunt/ghost", "A mother’s reproach", "The Eumenides 94–139",
      "The ghost calls on the sleeping band. Her killer has slipped away.", ["ghost", "The summons from the dead"]),
    visit(image, "hunt/blood", "A trail of blood", "The Eumenides 245–260",
      "Like hounds after a wounded fawn, the Erinyes follow the scent to their quarry."),
    visit(hill, "hunt/charge", "Blood kin and strangers", "The Eumenides 582–608, 752–793",
      "The accusers insist on the mother’s blood claim. After the tie they threaten to visit their anger on the land.",
      ["blight", "The threat after acquittal"])]);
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
  // The Aegean inset occupies the paper above the row of fires. Each
  // crossing from that inset to a stage is a change of scene.
  const crossing = (from, to, gap) => pass(from, to, { break: gap });
  const run = (from, to, ...via) => pass(from, to, { via });
  crossing(house, sea, "Agamemnon 399–419, 681–698 · A later song takes Helen from the house to the sea.");
  run(sea, simois, [907, 53], [1025, 75]);
  run(simois, troy, [1192, 87], [1240, 90]);
  crossing(house, aulis, "Agamemnon 40–67, 183–204 · The chorus moves from the departure to the stranding at Aulis.");
  crossing(aulis, troy, "Agamemnon 248, 810–828 · The chorus breaks off at the sacrifice. The king recalls the capture.");
  crossing(troy, gate, "Agamemnon 782–828, 905–957 · The king reaches the palace with Cassandra. Their crossing is not staged.");
  run(gate, house, [173, 497]);
  run(troy, sea, [1180, 101], [1043, 79], [964, 54]);
  run(sea, shore, [741, 77], [633, 96]);
  crossing(shore, house, "Agamemnon 489–537 · The approaching herald is next heard at the palace.");
  run(scamander, troy, [1159, 143], [1217, 118]);
  crossing(phocis, tomb, "The Libation Bearers, Smyth’s Argument and 1–10 · The return journey precedes the opening.");
  run(tomb, aside, [991, 500]);
  run(aside, tomb, [976, 476]);
  run(gate, guest, [198, 424]);
  crossing(guest, gate, "The Libation Bearers 707–734 · The guests withdraw. The women see the nurse emerging.");
  run(house, chamber, [113, 468]);
  run(chamber, gate, [145, 441]);
  run(house, gate, [183, 501]);
  crossing(gate, delphi, "The Libation Bearers 1034–1042, 1061–1064 · This destination is a declaration of intent. The Eumenides opens there.");
  run(omphalos, delphi, [203, 808]);
  crossing(image, hill, "The Eumenides 480–489, 559–581, 681–710 · The court assembles after Athena leaves to choose jurors. No street route is given.");
  run(delos, attic, [830, 109], [767, 115]);
  crossing(attic, cliffs, "The Eumenides 9–15 · The Pythia gives the landing and the mountain without an intervening itinerary.");
  run(cliffs, delphi, [289, 720], [266, 787], [237, 825]);
  crossing(scamander, image, "The Eumenides 397–414 · Athena describes coming from the Scamander without stops on the way.");
  // Aegean voyages, the two Trojan rivers and the ridges under the eight
  // beacon emblems. The temple stands below Parnassus and by the Pleistus.
  const coast = [
    [[-80,-90],[628,-90],[706,-31],[689,29],[647,36],[636,49],[656,58],[645,72],[591,69],[546,88],[538,112],
      [581,104],[637,112],[666,124],[693,115],[727,132],[746,157],[841,161],[941,157],[1015,148],[1072,158],
      [1092,128],[1066,119],[1074,89],[1127,84],[1138,65],[1096,39],[1111,10],[1060,-77],
      [1480,-80],[1480,1030],[-75,1035]],
    [[887,111],[902,104],[934,98],[946,106],[931,110],[939,120],[918,123],[903,118],[878,120]],
  ];
  const rivers = [
    [[1338,50],[1300,47],[1266,55],[1247,47],[1222,67],[1196,61],[1160,68],[1134,74]],
    [[1363,145],[1311,142],[1286,150],[1245,139],[1195,144],[1160,131],[1112,136],[1094,139]],
    [[341,756],[327,781],[337,815],[318,846],[288,872],[238,883],[183,894],[120,885],[61,904],[18,893]],
  ];
  const ridges = [
    [[306,687],[321,673],[339,684],[353,678],[376,704]],
    [[1257,279],[1275,258],[1298,255],[1317,244],[1351,272]],
    [[1128,276],[1149,263],[1170,270],[1211,275]],
    [[990,271],[1007,254],[1036,245],[1065,250],[1086,276]],
    [[863,272],[892,265],[917,257],[952,277]],
    [[717,281],[731,253],[758,254],[792,245],[819,273]],
    [[592,274],[625,269],[648,256],[686,271]],
    [[459,269],[493,251],[526,250],[560,272]],
    [[324,280],[353,260],[386,266],[405,277]],
  ];
  const roads = [
    { name: "The outward passage from Aulis", kind: "sealane", points: [[634,48],[783,40],[889,53],[1036,42],[1125,63]] },
    { name: "The herald’s return", kind: "sealane", points: [[1073,84],[970,66],[822,77],[741,77],[633,96],[543,100]] },
    { name: "The approach to Delphi", kind: "track", points: [[330,687],[289,720],[266,787],[237,825],[182,823]] },
    { name: "The grave procession", kind: "track", points: procession },
  ];
  parts.push(F.boat(980, 77, { crew: 3, scale: 1.5 }), F.boat(718, 78, { crew: 2, scale: 1.35, flip: true }),
    line([[24, divide], [1376, divide]], 2));
  const title = (x, y, size, kind = "plain") => [x, y, 0, size, kind];
  return { ...common, id: groupId + "-land", name: "Fire and torchlight", anchors,
    note: "At the top, ships cross the Aegean. Below, follow the fires from Ida to the roof, right to left. The watchman sees only the last light. At the same palace the women set out for the grave. The lower scene cuts from Delphi to Athens. A double bar marks travels offstage. The descent by torchlight belongs to the Erinyes. The coast, rivers and paths group places named in the plays. They show no measured tracks or sight lines. Buildings, figures, shorelines and spacing are schematic. The drawings of the palace and the shrines follow Smyth’s stage directions.",
    geography: { chart: "land", climate: "none", allEstimated: true, cartouche: [246, 52] },
    scene: group(parts), land: { coast, ridges, rivers, roads }, passages,
    places: { settlements, regions: { "The voyage to Troy": panel(422, 22, 1378, 166),
      "Argos and the fires": panel(22, 22, 1378, divide),
      "Delphi and Athens": panel(22, divide, 1378, 936) }, titles: {
      "Eight relays to the roof": title(1221, 173, 19),
      "Pleistus": title(320, 883, 17),
      "Offerings for a murdered king": title(672, 369, 29, "warning"),
      "The women leave the house": title(665, 556, 20),
      "Athens": title(567, 651, 24),
      "A home for the Erinyes": title(1048, 654, 30, "warning"),
      "Travel offstage": title(397, 914, 19),
    } }, books: volumes([[relay, bride, expedition, herald, captive],
      [offerings, recognition, guests, summons, ambush], [foundation, escape, pursuit, goddess, torchlight]]) };
}
write(scenes());
