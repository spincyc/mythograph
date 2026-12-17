// node tools/generators/laxdaela.js [data/laxdaela[-kin|-land]]
// One-based lines of the Press translation, counting blanks and the Gutenberg header.
// Witness and passage hashes are in research/expansion-v6/laxdaela.json.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { crosses, pierces } = require("../kit/tree");
const { prepare, cardRect } = require("../../atlas/render/genealogy");
const { panel } = require("../kit/map");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");

const title = "Laxdæla Saga", companion = "laxdaela";
const sources = ["https://www.gutenberg.org/cache/epub/17803/pg17803.txt"];
const common = { title, companion, author: "Anonymous · Icelandic saga", category: "Literary & historical",
  sources, preview: [0, 0, 1400, 960] };
const cite = (locator, note) => ({ locator: "Press · " + locator, note, refs: [0] });
const books = (limits, routes = []) => [{ title, sources, limits, routes }];
const rounded = points => points.map(p => p.map(K.round));

// Line numbers always point to the plain-text witness. Chapter links give the
// reader a direct way into the corresponding scenes in the HTML edition.
function withChapters(sheet, chapters, comparison) {
  const links = [...sources, ...chapters.map(ch => "https://www.gutenberg.org/files/17803/17803-h/17803-h.htm#Chap_" + ch)];
  if (comparison) links.push("https://sagadb.org/laxdaela_saga.is#78");
  const attach = record => {
    if (!record.locator) return;
    const locs = record.locator.split(" · ")[1].split(/, |–/);
    for (const [i, ch] of chapters.entries()) if (locs.includes(ch)) record.refs.push(i + 1);
    if (comparison && record.locator.includes("Icelandic 78")) record.refs.push(links.length - 1);
  };
  const { nodes = [], spec = [], vignettes = [] } = sheet.geography;
  [...nodes, ...spec, ...vignettes].forEach(attach);
  for (const book of sheet.books) {
    for (const route of book.routes) {
      route.visits.forEach(attach);
      route.refs = [...new Set(route.visits.flatMap(v => v.refs))];
    }
    book.sources = links;
  }
  sheet.sources = links;
  return sheet;
}

function debts() {
  const spec = [];
  const add = mark => spec.push(mark);
  const rule = (points, weight, tint = "ink") => add({ mark: "rule", points: rounded(points), weight, tint });
  const text = (at, text, size, style, tint) => add({ mark: "text", at, text, size, style, tint });
  const card = (id, x, y, w, size, title, text, loc, note, style) => add({
    mark: "card", id, box: [x - w / 2, y - 38, w, 76], title, text, shape: "plain", size, ...cite(loc, note), ...style,
  });
  const link = (from, to, name, loc, note, style) => add({
    mark: "link", id: from + "-" + to, name, from, to, weight: 2, arrow: "end", ...cite(loc, note), ...style,
  });

  // The three killings share a line, the two accounts share a question.
  text([890, 44], "Three deaths", 19, "heading", "ink");
  rule([[463, 38], [757, 38]], 1.4);
  rule([[1023, 38], [1345, 38]], 1.4);
  for (const [x, chapter] of [[559, "XLIX"], [889, "LV"], [1222, "LXIV"]]) {
    text([x, 76], chapter, 15, "caption", "ink");
  }
  card("kjartan", 559, 120, 238, 30, "Kjartan", "His foster brother kills him", "XLIX–LI · 4411–4423, 4508–4518, 4552–4565",
    "Kjartan drops his weapons. Bolli kills him and holds him as he dies. Olaf sends men to guard his son’s killer at Laugar and orders Bolli to pay a fine. We hear the order but never see him pay.");
  card("father", 889, 120, 265, 30, "The elder Bolli", "Helgi wounds him, Steinthor kills him", "LIV–LV · 4740–4751, 4832–4849",
    "Thorgerd wants a life for Kjartan. At the dairy Helgi drives a spear through Bolli’s shield and body. Steinthor Olafson strikes the last blow with an axe.");
  card("helgi", 1222, 120, 237, 30, "Helgi", "Young Bolli kills him", "LVI, LIX, LXIV · 4904–4913, 5078–5084, 5560–5571",
    "Gudrun’s son Bolli is born the winter after the raid. He bears his father’s name and carries his sword. He kills Helgi at Sarp and stops Thord from harming Helgi’s son Hardbien.");
  link("kjartan", "father", "Thorgerd demands revenge", "LIII–LIV · 4650–4675, 4737–4751",
    "Thorgerd tells her sons to turn back at Tongue once she has reminded them who lives there. She joins the raid from Herdholt. For her, the loss of Kjartan calls for Bolli’s life.", { label: "Thorgerd", size: 15, side: "above" });
  link("father", "helgi", "Snorri suggests Helgi", "LIX · 5094–5118",
    "Gudrun wants revenge on Olaf’s sons. Snorri steers her away from such close kin and names Helgi among the men who dealt her husband his death.", { label: "Snorri", size: 15, side: "above" });

  text([716, 141], "urges", 15, "caption", "ink");
  text([1063, 141], "advises", 15, "caption", "ink");

  // Below each argument is an earlier scene bearing on its premise.
  for (const [x, tint, speaker] of [[346, "teal", "Snorri"], [1054, "red", "Bolli the son"]]) {
    const y = 468;
    for (const [r, weight] of [[274, 4], [264, 1], [242, 1], [237, 2]]) {
      rule(K.arc(x, y, r, r, 0, 360, 100), weight, tint);
    }
    text([x, 310], speaker, 24, "heading", tint);
    rule([[x - 143, 330], [x + 143, 330]], 1.5, tint);
    text([x, 269], "Tongue · LXXI", 17, "caption", tint);
  }

  card("pledge", 346, 640, 250, 21, "Spare Olaf’s sons", "LXI · Lambi’s condition", "LV, LIX, LXI–LXII · 4825–4832, 5120–5124, 5289–5304, 5316–5322",
    "Lambi wounded Bolli at the dairy. Snorri proposes that he and Thorstein join the sons’ expedition. Lambi asks that Olaf’s sons be left in peace if Helgi is killed. Thorgils agrees on the brothers’ behalf.", { tint: "teal" });
  card("count", 1054, 640, 252, 21, "Ten counted", "LXVII · Audgisl strikes", "LXVII · 5707–5717, 5748–5757",
    "Snorri gives Audgisl an inlaid axe after hearing his grievance against Thorgils. At the Thing Thorgils counts to ten before Audgisl strikes. Those present think they hear eleven from the severed head. The story leaves the last payment in doubt.", { tint: "red" });

  // A single blade divides the readings. Its name recurs in both generations.
  const metal = (points, fill, more) => add({ mark: "shape", points, fill, tint: "ink", weight: 2, ...more });
  metal([[677, 312], [723, 312], [716, 676], [700, 744], [684, 676], [677, 312]], "teal", {
    id: "footbiter", name: "Footbiter", ...cite("XXX, XLIX, LIX, LXIV · 2423–2429, 2440–2450, 4411–4420, 5078–5084, 5560–5562",
      "Thured takes the sword from Giermund’s ship. He puts a curse on it. She gives it to her cousin Bolli. He draws it against Kjartan. When we see Bolli’s twelve-year-old son on the crag he already carries Footbiter. With it he kills Helgi."),
  });
  rule([[691, 320], [696, 667], [700, 690], [704, 667], [709, 320]], 1.8, "teal");
  metal(K.box(684, 220, 32, 84), "gold", {
    id: "grip", name: "The gold grip on the return", ...cite("LXXI, LXXVII · 6127–6131, 6541–6546",
      "Halldor gives the younger Bolli a sword when the fines are paid. The text does not name that gift. On his return from abroad Bolli is wearing Footbiter, with gold worked around the grip."),
  });
  for (let y = 224; y < 298; y += 12) rule([[684, y + 8], [716, y]], 2);
  metal([[662, 219], [671, 199], [700, 185], [729, 199], [738, 219], [662, 219]], "gold");
  metal([[620, 320], [627, 299], [700, 291], [773, 299], [780, 320], [700, 313], [620, 320]], "gold");
  text([740, 502], "Footbiter", 20, "caption", "teal");
  spec.at(-1).angle = -90;

  card("snorri", 346, 396, 362, 36, "Helgi’s life", "Snorri counts the killing", "LXXI · 6064–6073",
    "Thorleik tells Snorri that the brothers mean to attack the sons of Olaf. Snorri counts the life of Helgi against the life of their father.");
  card("enough", 346, 552, 378, 36, "Bolli avenged", "Snorri wants the feud to end", "LXXI · 6070–6073",
    "Snorri says the family has suffered enough. In his reckoning the brothers already have their return for Bolli’s death.", { tint: "teal", shape: "box", line: "dashed", weight: 2.5 });
  link("snorri", "enough", "Snorri’s reckoning", "LXXI · 6070–6073",
    "Snorri treats Helgi’s life as the price already paid for the elder Bolli.", { tint: "teal", label: "pays for Bolli", size: 21 });
  card("fine", 1054, 396, 382, 36, "Helgi’s own fine", "Bolli says it was paid", "LXVII, LXXI · 5717–5723, 5748–5756, 6073–6079",
    "Thorstein pays two shares. Audgisl kills Thorgils as he counts out the third to Helgi’s sons. The scene breaks off there. Later Bolli describes the fine as paid.");
  card("reply", 1054, 552, 314, 36, "“unatoned for”", "Bolli speaks of his father", "LXXI · 6076–6082",
    "Bolli says the fine settled Helgi’s death alone. His father’s claim still stands. Snorri offers to make peace.", { tint: "red", shape: "round", weight: 5 });
  link("fine", "reply", "Two different debts", "LXXI · 6076–6079",
    "Bolli puts the fine for Helgi beside the unpaid claim for his father.", { tint: "red", label: "pays for Helgi alone", size: 21, weight: 4 });

  text([700, 798], "Peace for the elder Bolli  ·  LXXI", 19, "heading", "ink");
  rule([[60, 791], [452, 791]], 1.4);
  rule([[948, 791], [1340, 791]], 1.4);
  card("offer", 253, 874, 354, 31, "Halldor’s offer", "Money, with land and office safe", "LXXI · 6083–6089, 6102–6112",
    "At Herdholt Halldor offers to pay whatever the arbiters award if his brothers agree. He asks for protection against outlawry, loss of his chieftainship and forfeiture of their estates.");
  card("award", 700, 874, 343, 31, "Drangar", "Two arbiters fix the sum", "LXXI · 6112–6127",
    "Bolli chooses Snorri. Halldor chooses Steinthor Thorlakson of Eyr. This Steinthor is a different man from Steinthor Olafson, who killed the elder Bolli.");
  card("paid", 1140, 874, 402, 33, "Thorness Thing", "Paid · the sum goes untold", "LXXI, LXXV · 6125–6131, 6352–6357, 6409–6421",
    "The money was paid and peace held. The narrator withholds the amount. Gifts follow. Halldor gives Bolli a sword and Steinthor Olafson gives Thorleik a shield. Thorstein thinks the fine left Halldor short, but Halldor refuses to sell Herdholt.", { shape: "box", tint: "gold", weight: 3 });
  link("offer", "award", "Each side chooses", "LXXI · 6112–6119", "Snorri warns the brothers he will withdraw if they refuse these terms. Bolli agrees and names Snorri to represent them. Halldor names his man. They set the meeting for four weeks into summer.");
  link("award", "paid", "The award takes effect", "LXXI · 6121–6131", "The meeting waits until after winter. The two sides each arrive fifteen strong. Snorri and Steinthor confer before they announce the award. The narrator gives the place of payment but leaves the size of the award untold.");
  return { ...common, id: companion, name: "Two Bollis, two debts",
    note: "Read the three deaths across the top. Names on the arrows identify who urges or advises the next attack. The sword between the shields is Footbiter, carried by both Bollis. Each shield pairs an argument at Tongue with an earlier scene below. Select the blade for the killings and the grip for Bolli’s return. The bottom line follows the father’s case from offer to payment. The shield designs are imagined.",
    geography: { chart: "diagram", archetype: "board", cartouche: [226, 110], subtitle: "Whose death did Helgi’s fine settle?", spec },
    books: books("Muriel A. C. Press, chapters XXX–LXXVII. Chapter and line numbers follow Gutenberg 17803. This is a dispute within the saga. In LXVII the counting of Helgi’s fine breaks off. Bolli calls it paid in LXXI. The narrator confirms payment for Bolli’s father.") };
}

// Give the children of remarried parents room for their other branches.
// The two early marriages above Gudrun and the estates below her require
// different amounts of space, so check the actual paths after placing them.
function family() {
  const rows = [57, 146, 235, 326, 421, 543, 660, 774, 871];
  const nodes = [], unions = [], edges = [];
  const person = (id, generation, x, name, epithet, house, loc, note, solid = false) =>
    nodes.push({ id, name, epithet, house, ...cite(loc, note), solid, major: solid, size: solid ? 18 : 16,
      at: [x, rows[generation]], generation });
  const who = id => nodes.find(n => n.id === id);
  const join = (a, b, children, loc, note, extra) => {
    const left = cardRect(who(a)), right = cardRect(who(b));
    const at = [K.round((left.x + left.w + right.x) / 2), left.cy];
    unions.push({ partners: [a, b], kind: "marriage", at, ...(children.length && { children }),
      note: "Press · " + loc + " · " + note, ...extra });
  };
  const tie = (from, to, kind, label, loc, note, via) =>
    edges.push({ from, to, kind, ...(label && { label, pinLabel: true }), via, note: "Press · " + loc + " · " + note });

  person("white", 0, 293, "Olaf the White", "Unn’s husband", "hvamm", "I · 255–257",
    "The opening account names Unn’s husband and traces his father Ingjald back to Frodi. His grandson Olaf Feilan will receive Unn’s home.");
  person("unn", 0, 458, "Unn", "Settles Hvamm", "hvamm", "I, IV–V, VII · 255–256, 365–373, 414–429, 509–529",
    "After the deaths of her father Ketill and her son Thorstein, Unn takes her kin out of Scotland. She gives her granddaughter land at marriage and hands over her own farm to her grandson before the guests.");
  person("bjorn", 0, 1040, "Bjorn the Eastman", "Winter host", "laugar", "I, III, V · 251–255, 321–336, 405–413",
    "Ketill’s son welcomes his sister Unn and her entire party to Broadfirth. Her other brother Helgi had offered to take only ten of the twenty people with her.");
  person("red", 1, 393, "Thorstein the Red", "Dies in Scotland", "hvamm", "IV–V, VII · 358–366, 379–386, 398–400, 424–429, 475–478",
    "Unn survives her son. She arranges marriages for his daughters Gro in the Orkneys, Olof in the Faroes and Thorgerd in Iceland. Olaf Feilan is the youngest of his children.");
  person("thurid", 1, 567, "Thurid", "Eyvind’s daughter", "hvamm", "IV · 358–363",
    "Thorstein marries Thurid, sister of Helgi the Lean. Their children’s grandmother Unn assumes charge of the family’s passage west.");
  person("ottar", 1, 1040, "Ottar", "Bjorn’s son", "laugar", "III, XXXII · 333–339, 2514–2517",
    "The account of Bjorn’s household starts down his son Kjallak’s branch toward Steinthor of Eyr. The genealogy at Laugar turns back to his other son Ottar.");
  person("king", 2, 117, "Myrkjartan", "King in Ireland", "ireland", "XIII, XXI · 897–904, 1728–1746, 1766–1778",
    "The king recognises the ring he gave his daughter and sees her family’s features in Olaf. He later offers that grandson the kingdom over his own sons.");
  person("koll", 2, 269, "Koll", "South of the river", "hvamm", "IV–V, VII · 374–377, 424–429, 545–553",
    "Koll accompanies Unn from Scotland and marries into her family. Their farm takes the name Hoskuldstead from the son who takes it over.");
  person("dowry", 2, 434, "Thorgerd the elder", "Hoskuld’s mother", "hvamm", "V, VII–VIII · 424–429, 553–575, 588–605",
    "Thorstein’s daughter takes her share to Norway after Koll dies and chooses Herjolf there. Widowed again, she returns to Hoskuld in Iceland, leaving Hoskuld’s half-brother Hrut with his Norwegian kin.");
  person("herjolf", 2, 596, "Herjolf", "Hrut’s father", "hvamm", "VII–VIII · 567–578, 588–601",
    "Thorgerd accepts his proposal in Norway. After his death her separate sons on the two sides of the sea have claims on her wealth.");
  person("feilan", 2, 766, "Olaf Feilan", "Inherits Hvamm", "hvamm", "VII, XIII · 475–491, 509–538, 879–883",
    "His grandmother’s last feast joins his wedding to her funeral. Hoskuld later names the child of Melkorka after this recently deceased uncle.");
  person("alfdis", 2, 914, "Alfdis", "Bride at Hvamm", "hvamm", "VII · 489–497, 533–544",
    "The account of her wedding leads to a catalogue of the couple’s children. Through their daughter Thora the family reaches Snorri the Priest.");
  person("ottar-son", 2, 1068, "Helgi Ottarson", "Osvif’s father", "laugar", "XXXII · 2514–2518",
    "Osvif’s pedigree gives the chain from Ketill through Bjorn and Ottar to this Helgi. The man at Sarp is the son of Hardbien.");
  person("thorbjorn", 3, 87, "Thorbjorn", "Provides goods", "ireland", "XX · 1512–1519, 1535–1552",
    "Melkorka once refused him. When Olaf wants goods for his voyage, Thorbjorn makes his help contingent on their marriage. The wedding takes place while Hoskuld is away.");
  person("melkorka", 3, 230, "Melkorka", "Gives Olaf a ring", "ireland", "XII–XIII, XX · 791–813, 877–904, 1552–1560",
    "Hoskuld buys her from Gilli. Only when he hears her talking to Olaf does she tell him about her capture in Ireland at fifteen. She teaches her son Irish and gives him two sets of tokens for her family.");
  person("hoskuld", 3, 406, "Hoskuld", "Koll’s heir", "hvamm", "VII–IX, XXVI · 545–553, 603–605, 645–657, 2139–2158",
    "Hoskuld takes his father’s household and keeps his mother’s money, including Hrut’s share. At the end of his own life he wants the two sons of his marriage to share with Olaf.");
  person("jorunn", 3, 560, "Jorunn", "Urges peace", "hvamm", "IX, XIX · 630–646, 652–657, 1431–1467",
    "Jorunn takes charge of Hoskuldstead alongside Hoskuld. When he prepares to retaliate against Hrut she asks him to weigh his brother’s claim and the support he might command.");
  person("hrut", 3, 689, "Hrut", "Claims his half", "hvamm", "VIII, XIX · 598–605, 1378–1395, 1458–1468",
    "Only after returning from Norway can Hrut press his claim in person. His brother initially refuses. Friends eventually carry peace proposals between them.");
  person("yeller", 3, 828, "Thord Yeller", "Feilan’s son", "hvamm", "VII, XVI, XIX · 533–536, 1187–1194, 1442–1454",
    "When Thord Goddi makes Olaf his foster son and heir, Hoskuld sends presents to Thord Yeller. Jorunn later warns Hoskuld about a possible alliance between Yeller and Hrut.");
  person("osvif", 3, 950, "Osvif", "Father at Laugar", "laugar", "XXXII, XXXIV, XLIII, LXVI · 2522–2533, 2711–2724, 3711–3729, 5672–5674, 5688–5692",
    "His wife is Thordis, daughter of Thjodolf. Their five sons are Ospak, Helgi, Vandrad, Jorrad and Thorolf. He arranges Gudrun’s first marriage and presses her to marry Bolli. He shares a grave with Gest at Holyfell.");
  person("lambi", 4, 78, "Lambi", "On both raids", "ireland", "XXII, XXXVIII, LV, LXI · 1852–1853, 3181–3186, 4825–4832, 5289–5304",
    "Olaf’s half-brother through Melkorka wounds the elder Bolli at the dairy. Before he agrees to ride with Bolli’s sons against Helgi he asks that Olaf’s sons be left in peace.");
  person("bard", 4, 681, "Bard", "Keeps the land", "hvamm", "IX, XXV–XXVI · 653–665, 2094–2100, 2144–2153, 2182–2185",
    "Bard, Astrid’s husband and father to Thorarin and Gudney, agrees to the proposed three-way division. When only two brothers inherit, he takes the farm and land. Thorliek takes more of the movables.");
  person("thorvald", 4, 839, "Thorvald", "First husband", "laugar", "XXXIV · 2709–2726, 2733–2748",
    "Osvif negotiates the contract without asking his fifteen-year-old daughter. After Thorvald strikes her she consults Thord. She leaves with half the wealth after two winters.");
  person("ingun", 4, 1050, "Thord Ingunson", "Second husband", "laugar", "XXXIV–XXXV · 2738–2745, 2793–2807, 2881–2893",
    "He advises Gudrun how to separate from Thorvald, divorces Aud at the Law Rock and brings cattle to Laugar. His marriage to Gudrun ends when a breaker overturns his ship.");
  person("cat", 6, 1322, "Thord Cat", "Snorri’s ward", "laugar", "XXXVI, LXII, LXIV · 2905–2917, 5316–5322, 5568–5571",
    "Gudrun gives birth after the drowning and accepts Snorri’s offer to foster the child. Thord joins his half-brothers on the raid. Young Bolli stops him from attacking Hardbien.");
  // Keep Thord Cat below Gudrun and clear of Valgerd’s marriage line.
  who("cat").at[1] = 595;
  person("giermund", 5, 84, "Giermund", "Leaves Groa", "olaf", "XXIX–XXX · 2373–2382, 2392–2407, 2435–2454",
    "He leaves his wife and daughter without provision. When Thured takes Footbiter he offers whatever money she wants for its return and then puts a curse on it.");
  person("thured", 5, 217, "Thured", "Takes Footbiter", "olaf", "XXIV, XXX–XXXI · 1997–1998, 2408–2428, 2443–2450, 2464–2470",
    "Olaf’s daughter, also spelled Thurid, leaves Groa on board her father’s ship and takes his sword for her cousin Bolli. She later marries Gudmund of Asbjornness.");
  person("hrefna", 5, 675, "Hrefna", "Receives the coif", "olaf", "XLIV–XLVII · 3821–3846, 3981–3987, 4082–4094, 4174–4175",
    "Kalf’s sister tries on the head-dress when Kjartan comes home. It becomes his wedding present to her. She discovers its loss at Laugar and gives birth to their son that winter.");
  person("thorkell", 5, 1196, "Thorkell", "Fourth husband", "holy", "LXVIII–LXX, LXXVI · 5833–5848, 5858–5893, 5933–5943, 5954–5958, 5983–5989, 6468–6499",
    "Thorkell Eyjolfson quarrels with Gudrun over Gunnar at their wedding. He rebuilds Holyfell, buys Thorleik a share in a ship and helps Bolli seek a wife. He drowns bringing home church timber.");
  person("groa", 6, 150, "Groa", "One year old", "olaf", "XXX · 2392–2398, 2422–2431, 2450–2454",
    "Thured leaves her in Giermund’s hammock. Her crying wakes him in time to see the boat pulling away. The account of the later wreck does not separately name her.");
  person("asgeir", 6, 503, "Asgeir", "Kjartan’s son", "olaf", "XLVII, LI · 4174–4175, 4552–4558",
    "Press gives Asgier at his birth and Asgeir at Thorness. The award bars Osvif’s sons from returning while this child or any son of Olaf lives.");
  person("gellir", 6, 1182, "Gellir", "Holds Holyfell", "holy", "LXX, LXXVI, LXXVIII · 5933–5939, 6494–6500, 6594–6599, 6622–6640 · Icelandic 78, Gellir Þorkelsson",
    "Gellir takes charge alongside Gudrun at fourteen. Press calls him Thorleik’s son once in the marriage list, but names Thorkell at his birth and at the close. The Icelandic text reads Þorkelsson in both final passages.");
  person("valgerd", 6, 1311, "Valgerd", "Of Reekness", "holy", "LXXVIII · 6594–6599 · Icelandic 78, Gellir Þorkelsson",
    "Daughter of Thorgils Arison, Valgerd marries Gellir. The same entry names his sons and takes one branch forward to Ari.");
  person("snorri-son", 7, 598, "Halldor Snorrason", "Away at succession", "tongue", "LXXVIII · 6571–6582",
    "Snorri singles out Halldor as the most promising of his sons and mentions his absence when asking Bolli to take over. The sons accept the succession at Tongue.");
  person("ospak", 7, 749, "Ospak", "Bolli’s son", "bolli", "LXXVIII · 6591–6594",
    "The genealogy turns from Herdis to her brother Ospak, whose grandson Brand establishes a benefice at Housefell.");
  person("orm", 7, 1061, "Orm", "Hermund’s son", "bolli", "LXXVIII · 6582–6591",
    "Orm marries Herdis. Through their son Kodran and his son Hermund this branch leads to an abbot at the very place where Herdis grew up.");
  person("heir", 7, 1183, "Thorkell Gellirson", "The learned heir", "holy", "LXXVIII · 6597–6599, 6637–6641",
    "The last transfer of a farm happens when news of his father’s death reaches Iceland. Thorkell takes the inheritance at Holyfell. The narrator closes on his learning.");
  person("thorgils", 7, 1313, "Thorgils", "Gellir’s son", "holy", "LXXVIII · 6597–6600, 6637–6641",
    "Gellir’s other son drowns young in Broadfirth with everyone aboard. His line continues through his son Ari.");
  person("ospak-daughter", 8, 750, "Gudrun Ospaksdottir", "Brand’s mother", "bolli", "LXXVIII · 6591–6594",
    "A second Gudrun in this branch marries Thorarin Brandson. Their son is the founder at Housefell.");
  person("kodran", 8, 995, "Kodran", "Herdis’s son", "bolli", "LXXVIII · 6584–6591",
    "Kodran marries Gudrun, daughter of Sigmund. The next generation includes Hermund, father of Kelill, abbot of Holyfell in Press’s spelling.");
  person("ari", 8, 1288, "Ari", "Deep-in-lore", "holy", "LXXVIII · 6577–6579, 6597–6600",
    "The narrator has just cited Ari for the time of Snorri’s death. The family list supplies Ari’s own place in the succession of names, between two men named Thorgils.");

  person("thorgerd", 4, 187, "Thorgerd", "Joins the raid", "olaf", "XXVII, LIV · 2237–2240, 4740–4751",
    "Thorgerd welcomes the three-year-old Bolli to Herdholt. Later she rides with her sons against him to avenge Kjartan.");
  person("olaf", 4, 346, "Olaf Peacock", "Fosters Bolli", "olaf", "XVI, XXIV, XXVII, L–LI · 1173–1188, 1984–1991, 2230–2240, 4508–4518, 4575–4580",
    "Once fostered by Thord Goddi, Olaf takes charge of his foster father’s household and later offers to foster his brother’s son. Even after the boy kills Kjartan, Olaf’s men have orders to protect him.");
  person("thorliek", 4, 540, "Thorliek", "Olaf’s brother", "bolli", "XX, XXV, XXVII · 1493–1499, 2124–2129, 2230–2240",
    "Thorliek marries Gjaflaug. He accepts Olaf’s offer after a dispute over their father’s heirlooms. His little son goes home with Olaf.");

  person("halldor", 5, 341, "Halldor", "Offers peace", "olaf", "LIV, LXXI · 4730–4747, 6102–6112, 6127–6131",
    "He recruits men for the raid against the elder Bolli. When the younger Bolli presses his claim, Halldor offers money and later gives him a sword.");
  person("steinthor", 5, 448, "Steinthor", "Kills the father", "olaf", "LV, LXXI · 4844–4849, 6117–6119, 6127–6131",
    "Steinthor Olafson kills his foster brother with an axe. At Thorness he gives Thorleik a shield. The arbiter with his first name is Steinthor Thorlakson.");
  person("kjartan", 5, 560, "Kjartan", "Dies in Bolli’s lap", "olaf", "XXVIII, XLIX · 2290–2295, 4411–4423",
    "Kjartan puts down his weapons when his foster brother turns on him. He would sooner die at Bolli’s hands than kill him.");
  person("gudrun", 5, 1004, "Gudrun", "Bolli’s widow", "bolli", "XXXIII, LVI, LIX, LXXVIII · 2623–2652, 4904–4913, 5085–5098, 6614–6622",
    "Gest predicts four marriages for Gudrun. She brings up the brothers at Holyfell and seeks Snorri’s help in avenging their father. She never names the man she loved best, even when her son asks.");
  person("father", 5, 831, "Bolli Thorliekson", "Kjartan’s killer", "bolli", "XLIII, XLIX, LV · 3714–3716, 4411–4423, 4832–4849",
    "The foster son strikes Kjartan with Footbiter and immediately regrets it. He dies in the dairy with his foster mother Thorgerd looking on.", true);
  person("snorri", 6, 629, "Snorri", "Bolli’s arbiter", "tongue", "VII, LXX–LXXI, LXXVIII · 536–538, 5988–6005, 6064–6082, 6112–6119, 6571–6582",
    "Feilan’s daughter Thora is Snorri’s grandmother through her son Thorgrim. The brothers count on Snorri’s support through his daughter’s marriage. He disputes their claim at first, then takes their side as arbiter.");
  person("helgi", 1, 1220, "Helgi", "Hardbien’s son", "sarp", "LV, LXIV · 4832–4839, 5553–5562",
    "This is Helgi son of Hardbien, who pierces the elder Bolli’s shield. The younger Bolli kills him as he emerges from his dairy.");
  person("thorleik", 6, 1047, "Thorleik", "The elder son", "bolli", "LVI, LXXI · 4911–4913, 6064–6069",
    "Four years old when his father dies, Thorleik grows up with his brother at Holyfell. He tells Snorri what they plan to do to the sons of Olaf.");
  person("son", 6, 911, "Bolli Bollison", "Kills Helgi", "bolli", "LVI, LIX, LXIV, LXXI · 4904–4913, 5078–5084, 5560–5571, 6073–6079",
    "Born after his father dies, he carries Footbiter at twelve. After he kills Helgi he argues that Helgi’s own fine leaves his father’s case open.", true);
  person("thordis", 6, 752, "Thordis", "Snorri’s daughter", "tongue", "LXX · 5990–6007, 6015–6020",
    "Snorri leaves the choice to Thordis. She accepts the match, and after the wedding Bolli stays at Tongue.");
  person("hardbien", 2, 1187, "Hardbien", "Spared by Bolli", "sarp", "LXIV · 5541–5552, 5562–5571",
    "Helgi’s twelve-year-old son wounds Thorstein in the doorway. When Thord goes after Hardbien, Bolli intervenes.");
  person("herdis", 7, 923, "Herdis", "At Holyfell", "bolli", "LXXII, LXXVIII · 6160–6163, 6580–6584",
    "Gudrun asks to bring up her son’s daughter. Herdis goes to Holyfell at one year old and grows up there.");

  person("skorri", 2, 1311, "Skorri", "At Gugland", "sarp", "LXIV, LXVII · 5572–5573, 5718–5723",
    "Helgi’s other son grows up at Gugland. When Thorgils and Thorstein offer compensation the narrative names the sons collectively with their other kin.");

  join("white", "unn", ["red"], "I, IV · 255–256, 358–366", "Unn survives her son in Caithness.");
  join("red", "thurid", ["dowry", "feilan"], "IV–VII · 361–366, 379–387, 398–400, 424–429, 457–465, 475–478",
    "Two of Thorstein’s children. Press also names Gro, Olof, Osk, Thorhild and Vigdis.");
  join("koll", "dowry", ["hoskuld"], "V · 424–429", "The dowry is Salmonriver-Dale. Their son takes over the farm.");
  join("dowry", "herjolf", ["hrut"], "VII–VIII · 568–590", "The second marriage and the birth of Hrut take place in Norway.");
  join("feilan", "alfdis", ["yeller"], "VII · 489–491, 533–544", "Their daughters include Thora, grandmother of Snorri the Priest.");
  join("thorbjorn", "melkorka", ["lambi"], "XX, XXII · 1535–1552, 1852–1853", "The marriage enables Olaf to sail in search of his mother’s family.");
  join("melkorka", "hoskuld", ["olaf"], "XII–XIII, XXVI · 807–813, 877–883, 2144–2148",
    "The broken union line marks parentage outside marriage. Hoskuld bought Melkorka from a slave trader.", { kind: "liaison" });
  join("hoskuld", "jorunn", ["thorliek", "bard"], "IX · 645–657", "Their daughters are Hallgerd Long-Breeks and Thurid.");
  join("thorgerd", "olaf", ["thured", "halldor", "steinthor", "kjartan"], "XXIII–XXIV, XXVIII · 1950–1970, 1997–1998, 2250–2256",
    "They also have Helgi, Hoskuld, Bergthora, Thorgerd and Thorbjorg, and raise Thorliek’s son.", { busY: 498 });
  join("giermund", "thured", ["groa"], "XXIX–XXX · 2373–2382, 2392–2397", "The parents separate while their daughter is still an infant.");
  join("kjartan", "hrefna", ["asgeir"], "XLV, XLVII, LI · 3981–3995, 4174–4175, 4552–4558", "Asgeir is named in the settlement of his father’s death.");
  join("thorvald", "gudrun", [], "XXXIV · 2716–2726, 2744–2748", "The first marriage lasts two winters.", { at: [884, 471] });
  join("ingun", "gudrun", ["cat"], "XXXV–XXXVI · 2802–2807, 2881–2893, 2905–2917", "Their son Thord Cat is born after the shipwreck.", { at: [1050, 476], busY: 500 });
  join("gudrun", "father", ["thorleik", "son"], "XLIII, LVI · 3725–3738, 4904–4913",
    "The wedding is at Laugar. The second son is born the winter after Bolli’s death.", { at: [940, 543], color: "#a03828", weight: 4 });
  join("gudrun", "thorkell", ["gellir"], "LXVIII, LXX · 5833–5848, 5933–5939", "The couple rebuild the household at Holyfell.");
  join("son", "thordis", ["herdis", "ospak"], "LXX, LXXII, LXXVIII · 6000–6017, 6160–6163, 6591–6594",
    "Their daughter Herdis grows up with Gudrun. Their son Ospak appears in the final genealogies.", { at: [810, 660] });
  join("herdis", "orm", ["kodran"], "LXXVIII · 6583–6588", "One of Kodran’s grandsons becomes abbot of Holyfell.");
  join("gellir", "valgerd", ["heir", "thorgils"], "LXXVIII · 6594–6599, 6637–6641",
    "The sons are named in both passages. For Gellir’s patronymic see his card and the Icelandic text of chapter 78.");

  tie("unn", "bjorn", "kin", "Siblings", "I, V · 251–257, 407–414", "Bjorn offers winter lodging to Unn’s entire party.", [[506, 99], [991, 99]]);
  tie("bjorn", "ottar", "parent", null, "III · 333–336", "Ottar is the brother of Kjallak.");
  tie("ottar", "ottar-son", "parent", null, "XXXII · 2514–2516", "Osvif’s paternal grandfather.");
  tie("ottar-son", "osvif", "parent", null, "XXXII · 2514–2516", "The Laugar line descends from Unn’s brother.");
  tie("king", "melkorka", "parent", null, "XIII, XXI · 898–901, 1730–1737", "The ring given to Melkorka confirms her son’s story.");
  tie("osvif", "gudrun", "parent", "Father", "XXXII · 2522–2533", "His only named daughter is Gudrun.", [[950, 458], [986, 488]]);
  tie("olaf", "thorliek", "kin", "Brothers", "XXVII · 2230–2238", "Olaf offers his half-brother a way to end their quarrel.");
  tie("thorliek", "father", "parent", "Father", "XXV · 2124–2129", "Thorliek gives his son the name Bolli.", [[540, 463], [774, 463]]);
  tie("olaf", "father", "foster", "Fosters", "XXVII · 2230–2240", "Bolli moves to Herdholt with Olaf.", [[424, 481], [674, 481]]);
  tie("snorri", "thordis", "parent", "Father", "LXX · 5988–6005", "Snorri asks his daughter’s wishes.");
  tie("snorri", "snorri-son", "parent", null, "LXXVIII · 6571–6577", "His son Halldor is abroad.");
  tie("helgi", "hardbien", "parent", "Father", "LXIV · 5541–5544", "Hardbien is twelve at the attack on Sarp.", [[1187, 185]]);
  tie("helgi", "skorri", "parent", null, "LXIV · 5572–5573", "Helgi’s other son grows up away from Sarp.", [[1311, 171]]);
  tie("gudrun", "herdis", "foster", "Fosters", "LXXII · 6160–6163", "Herdis goes to her grandmother at Holyfell.", [[1101, 599], [1101, 716]]);
  tie("ospak", "ospak-daughter", "parent", null, "LXXVIII · 6591–6594", "Ospak’s daughter marries Thorarin.");
  tie("thorgils", "ari", "parent", null, "LXXVIII · 6597–6600", "Ari’s son is also called Thorgils.");

  // Keep the artwork clear of the two new family branches in the lower corners.
  const text = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const fit = ([x, y]) => [145 + x * .64, 360 + y * .64];
  const gift = (x, y, label, size, italic) => text(...fit([x, y]), label, size * .67, italic);
  const path = (pts, weight = 1.5, fill) => ({
    path: "M" + rounded(pts.map(fit)).map(p => p.join(" ")).join(" L"), stroke: "trim", weight, fill,
  });
  const vignette = (name, loc, note, ...marks) => ({ name, ...cite(loc, note), marks });
  const x = 443, y = 644;
  const blade = 196;
  const circle = (r, weight, fill) => path(K.arc(x, y, r, r, 0, 360, 50), weight, fill);
  const vignettes = [
    vignette("At Herdholt", "XXVII · 2230–2240",
      "Three-year-old Bolli leaves his father to grow up with his uncle.",
      text(130, 81, "Herdholt", 26), text(130, 113, "Bolli goes to his uncle", 19, true), text(130, 137, "at three years old.", 19, true)),
    vignette("At Holyfell", "LXXII · 6160–6163",
      "Gudrun takes in her granddaughter. Thordis also spends much time with Gudrun.",
      text(125, 774, "Holyfell", 26), text(125, 806, "Herdis goes to Gudrun", 18, true), text(125, 830, "at one year old.", 18, true)),
    vignette("Two gifts", "LXXI · 6125–6131",
      "Halldor gives a sword to Bolli, Steinthor a shield to Thorleik. The narrator never tells us how much money changed hands. The shapes of the gifts are imagined.",
      gift(302, 478, "The gifts at Thorness", 32),
      gift(302, 510, "Thorness Thing · LXXI", 20, true),
      path([[blade - 14, 586], [blade, 752], [blade + 14, 586], [blade - 14, 586]], 2, "card"),
      path([[blade, 586], [blade, 733]], 2),
      path(K.box(blade - 7, 543, 14, 40), 2, "trim"),
      path([...K.box(blade - 38, 578, 76, 9), [blade - 38, 578]], 2, "trim"),
      path([[blade - 15, 548], [blade, 534], [blade + 15, 548], [blade - 15, 548]], 2, "card"),
      circle(92, 3, "card"), circle(87, 1), circle(75, 2), circle(18, 3), circle(12, 1, "trim"),
      ...K.ring(x, y, 81, 81, 20).map(([a, b]) => path(K.arc(a, b, 2, 2, 0, 360), 1, "trim")),
      ...K.ring(0, 0, 1, 1, 8).map(([a, b]) => path([[x + a * 18, y + b * 18], [x + a * 75, y + b * 75]])),
      gift(blade, 789, "A sword", 25), gift(blade, 817, "for Bolli", 20, true),
      gift(x, 789, "A shield", 25), gift(x, 817, "for Thorleik", 20, true)),
    vignette("Two sons at Sarp", "LXIV · 5541–5544, 5560–5571",
      "Bolli kills the man who wounded his father, then saves that man’s son.",
      text(1230, 66, "Two sons at Sarp", 22),
      text(1230, 94, "Bolli spares Hardbien.", 18, true)),
  ];

  const geography = { chart: "genealogy", cartouche: [733, 56], subtitle: "His father dies before his birth",
    houses: [
      { id: "hvamm", name: "Unn and her heirs", color: "#69527e" },
      { id: "ireland", name: "Melkorka’s family", color: "#7e4920" },
      { id: "laugar", name: "Laugar", color: "#657135" },
      { id: "olaf", name: "Olaf’s family", color: "#25625f" },
      { id: "bolli", name: "Bolli’s family", color: "#953820" },
      { id: "tongue", name: "Snorri’s family", color: "#82541a" },
      { id: "sarp", name: "Helgi’s family", color: "#344b77" },
      { id: "holy", name: "Holyfell", color: "#6e3860" },
    ], nodes, unions, edges, vignettes,
  };
  const geometry = prepare(geography);
  const paths = [
    ...geometry.edges.map(edge => [edge.from + "–" + edge.to, edge.pts]),
    ...geometry.unions.flatMap(u => [...u.partnerSegs, ...u.childSegs].map(seg => [u.partners.join("–"), seg.pts])),
  ];
  const segments = paths.flatMap(([owner, pts]) => pts.slice(1).map((p, i) => [owner, [pts[i], p]]));
  for (const [owner, line] of segments) {
    for (const { id, _rect: { x, y, w, h } } of geometry.nodes) {
      if (pierces(line, [x, y, w, h])) throw Error(owner + " runs through " + id);
    }
    for (const [other, second] of segments) {
      if (owner !== other && crosses(line, second)) throw Error(owner + " crosses " + other);
    }
  }
  function trail(key, name, time, note, tint, steps) {
    const visits = steps.map(([node, label, loc, detail]) => ({
      id: key + "/" + node, place: who(node).name, label, ...cite(loc, detail),
    }));
    return { name, time, note, tint, major: true, stops: visits.map(v => v.place), visits };
  }
  const trails = [
    trail("land", "What Unn gives away", "IV–XIX",
      "Two grandchildren receive land. Follow the branch where a second marriage opens a dispute over the widow’s own property.", "#69527e", [
        ["red", "The Scottish settlement breaks", "IV · 358–370", "Thorstein wins a share of Scotland but is killed. His mother has a ship built in secret to take the surviving family away."],
        ["unn", "The pillars wash up", "V · 414–424", "Unn claims land in the dales and builds at the head of the bay where she finds the pillars of her high seat."],
        ["dowry", "A wedding portion", "V · 424–429", "Unn pays for the wedding and gives the entire dale as Thorgerd’s dowry. The couple make their home south of the Salmon-river."],
        ["feilan", "A wedding and a funeral", "VII · 509–530", "Unn announces the transfer in the hall. The next morning her grandson finds her dead. The same guests now honour both events."],
        ["hoskuld", "Two inheritances", "VII–VIII · 545–553, 598–605", "The son who takes over Koll’s estate also keeps the whole sum his mother leaves on returning from Norway."],
        ["hrut", "A half-share withheld", "VIII, XIX · 603–605, 1383–1398", "The narrator says half belongs to Hrut. His brother questions the second marriage, which Thorgerd arranged without consulting him."],
        ["jorunn", "A warning at home", "XIX · 1431–1467", "Jorunn urges Hoskuld to make an honourable offer while he can. Their friends bring the half-brothers to terms. No final figure is given."],
      ]),
    trail("gifts", "Two rings and a foster son", "XIII–XXVIII",
      "Olaf’s standing changes twice. In Ireland his mother’s ring proves descent. In Iceland a different ring provokes his half-brother.", "#7e4920", [
        ["melkorka", "A language and three objects", "XIII, XX · 890–901, 1551–1560", "Melkorka sends her Irish-speaking son away carrying a ring for the king and a knife and belt for the woman who raised her."],
        ["king", "An offer at the assembly", "XXI · 1728–1739, 1766–1779", "The ring and family likeness convince Myrkjartan. Olaf declines the succession, fearing how his uncles would react after the king dies."],
        ["hoskuld", "A proposed third", "XXVI · 2139–2149", "Hoskuld asks the sons born in wedlock to let Olaf share equally in their inheritance."],
        ["bard", "One brother agrees", "XXVI · 2148–2151, 2166–2169", "Bard expects honour from a wealthier Olaf. Even after the argument he repeats that he will follow his father’s wishes."],
        ["thorliek", "Consent with a limit", "XXVI · 2150–2165", "Thorliek rejects the equal division but accepts a gift of twelve ounces. Hoskuld produces Hakon’s ring and the sword with gold on it."],
        ["olaf", "The counteroffer", "XXVII · 2230–2236", "Olaf keeps the heirlooms but offers to raise Thorliek’s son. He invokes the saying that the fosterer takes the lesser position."],
        ["father", "Herdholt at three", "XXVII–XXVIII · 2236–2240, 2250–2253, 2290–2295", "Bolli enters his uncle’s house on affectionate terms. The boys whose fathers disputed the gifts become close companions."],
      ]),
    trail("marriages", "Gudrun’s four dreams", "XXXIII–LXXVIII",
      "Read the marriages against Gest’s predictions. The resemblance is a reading of the sequence. Gest does not name the husbands.", "#657135", [
        ["gudrun", "Coif, silver, gold and helmet", "XXXIII · 2590–2626", "A coif comes off by choice. A silver ring slips away, a gold one breaks and bleeds, and a heavy helmet falls into the firth. Gest sees four marriages."],
        ["thorvald", "A coif discarded", "XXXIII–XXXIV · 2626–2634, 2716–2725, 2733–2748", "The first bride has no say in the match but leaves Thorvald after two winters, taking the half her father negotiated."],
        ["ingun", "Silver in the water", "XXXIII, XXXV · 2633–2636, 2802–2808, 2881–2893", "Gudrun and Thord live happily until the wreck off Skalmness. His shield, keel and body wash ashore in different places."],
        ["father", "A broken gold ring", "XXXIII, XLIII, LV · 2636–2645, 3714–3738, 4832–4853", "Her brothers press the third match. Years later Gudrun comes back from the brook to learn what the raiders have done to Bolli."],
        ["thorkell", "The helmet in the firth", "XXXIII, LXXVI · 2646–2652, 6465–6475, 6492–6499", "The powerful fourth husband drowns within sight of land. Gudrun and their fourteen-year-old son take charge of the household."],
        ["son", "An unanswered name", "LXXVIII · 6603–6622", "Bolli hears his mother assess the four men in reverse order. He presses her further, but her reply still leaves the beloved unnamed."],
      ]),
    trail("blade", "Footbiter in two generations", "XXX–LXXVII",
      "The first transfer is narrated. We see the sword in the next generation without being told who handed it over.", "#953820", [
        ["groa", "Left without support", "XXX · 2392–2402", "Giermund prepares to leave his one-year-old daughter and her mother behind without money."],
        ["thured", "The exchange", "XXX · 2415–2431", "Thured has a hole bored in the small pursuit boat, puts the child where her husband sleeps and takes the sword from its peg."],
        ["giermund", "A curse from the ship", "XXX · 2431–2446", "The leaking boat turns back. His offer of money fails and he predicts that the sword will kill the relative whose loss matters most."],
        ["father", "A cousin’s gift", "XXX · 2446–2450", "Thured gives the weapon to Bolli. The narrator puts her love for this cousin on a level with her love for her brothers."],
        ["kjartan", "The foster brothers part", "XLIX · 4411–4423", "When Bolli draws Footbiter the exhausted Kjartan lets his own weapons fall. Bolli holds him as he dies."],
        ["son", "Gold on the hilt", "LIX, LXIV, LXXVII · 5078–5084, 5560–5562, 6540–6546", "The younger Bolli carries the blade at twelve and uses it against Helgi. It reappears on his return from abroad with gold on the hilt and grip."],
      ]),
    trail("reprisal", "Whom does kinship protect?", "XLVI–LXIV",
      "The first judgment treats members of the same ambush differently. Later each generation chooses someone to spare.", "#25625f", [
        ["hrefna", "An accusation after the feast", "XLVI · 4082–4098, 4102–4116, 4129–4131", "When her coif vanishes, Kjartan accuses Bolli and Bolli denies theft. The account of its burning is hearsay."],
        ["kjartan", "A sale bound in public", "XLVII · 4180–4215", "Bolli and Gudrun agree on terms at Tongue without enough people present. Kjartan forces a second sale to himself at the same price."],
        ["osvif", "Five sons ride out", "XLVIII, L · 4308–4323, 4497–4506", "All five sons join the ambush. Ospak, already outlawed, is the exception when Olaf brings charges."],
        ["asgeir", "A child in the sentence", "LI · 4552–4558, 4575–4579", "The exile of Osvif’s sons depends on who remains alive in Kjartan’s family, including this infant. None returns."],
        ["olaf", "An armed guard", "L–LI · 4508–4518, 4560–4565, 4577–4585", "Olaf protects his foster son, orders a fine and counts on keeping the peace himself. He lives three winters longer."],
        ["thorgerd", "A turn at Tongue", "LIII · 4650–4675", "Kjartan’s mother takes her sons past the killer’s home. She turns back once she has called their failure to avenge him shameful."],
        ["helgi", "The blood on the scarf", "LV · 4832–4839, 4850–4861", "Helgi wipes the spear on Gudrun’s scarf and speaks of the one who will undo him. Even Halldor protests."],
        ["hardbien", "Another son spared", "LXIV · 5541–5552, 5560–5571", "After killing Helgi, young Bolli restrains his half-brother Thord Cat. Hardbien survives despite having wounded one of the attackers."],
      ]),
    trail("tongue", "Who keeps Tongue?", "LI–LXXVIII",
      "The same estate passes out of the family of Bolli and eventually returns to the household of his son.", "#82541a", [
        ["father", "Purchase after the suit", "LI · 4575–4586", "After the settlement for Kjartan, Bolli buys Tongue on his foster father’s advice."],
        ["gudrun", "A move instead of a payment", "LVI · 4890–4913", "Gudrun wants distance from the Herdholtings. She and Snorri exchange farms the following spring. She moves to Holyfell with Osvif."],
        ["thordis", "A match at home", "LXX · 5990–6006, 6010–6020", "Thordis prefers someone from her own district. Her husband stays at Tongue after the wedding and Snorri shows him exceptional favour."],
        ["thorleik", "A new advantage", "LXXI · 6064–6069", "Thorleik weighs his own service to King Olaf alongside his brother’s marriage. Together they think these ties will let them confront Olaf Peacock’s sons."],
        ["snorri", "A choice before the family", "LXXVIII · 6569–6577", "The dying chieftain summons his relations and asks his son-in-law to take the manor and chieftainship."],
        ["snorri-son", "The absent son", "LXXVIII · 6574–6582", "Halldor, the son Snorri especially esteems, is out of the country. The sons accept their father’s choice."],
        ["son", "The couple takes over", "LXXVIII · 6579–6583", "The narrator expressly confirms that Bolli and Thordis take over the manor after Snorri’s burial at Tongue."],
      ]),
    trail("holy", "The churches at Holyfell", "XXXIII, LXVI–LXXVIII",
      "Gudrun has a church built. Thorkell loses a cargo for his own project, Gellir builds a church and his son takes over the estate.", "#6e3860", [
        ["osvif", "One grave for two friends", "XXXIII, LXVI · 2658–2664, 5672–5697", "Gest predicted that he and Osvif would one day live closer. When the ice briefly clears, a ship brings Gest to share Osvif’s grave at Holyfell. Gudrun has already had a church built here."],
        ["thorkell", "A building site", "LXX, LXXVI · 5933–5938, 6465–6475, 6495–6498", "Thorkell marks out the site and fetches timber from Norway. Very little of the cargo can be salvaged from the wreck."],
        ["gudrun", "A household shared", "LXXVI · 6495–6504", "Gudrun shares responsibility with Gellir. The narrative turns from her loss to her nights of prayer."],
        ["herdis", "Beneath the boards", "LXXII, LXXVI · 6160–6163, 6504–6520", "The granddaughter Gudrun has raised dreams of a woman troubled by hot drops. Beneath the place where Gudrun kneels they find bones, a brooch and a wand."],
        ["gellir", "What the poet records", "LXXVIII · 6622–6635 · Icelandic 78, Gellir Þorkelsson", "The saga cites Arnor’s funeral song for Gellir’s church. The narrator then describes Gellir’s death in Denmark on the way back from Rome."],
        ["heir", "Word reaches Iceland", "LXXVIII · 6635–6641", "The sword Skofnung disappears on the journey. The land at Holyfell passes to Thorkell, whom the narrator praises for his learning."],
        ["thorgils", "A brother lost at sea", "LXXVIII · 6597–6600, 6637–6640", "Thorgils dies young in Broadfirth. The text names his descendants before it tells of the drowning."],
        ["ari", "A source within the family", "LXXVIII · 6577–6579, 6597–6600", "The son of Thorgils in the family list is also the authority cited for dating Snorri’s death."],
      ]),
  ];
  return { ...common, id: companion + "-kin", name: "A name twice given",
    note: "Start at the two dark cards. Olaf raises the elder Bolli alongside his own sons. Gudrun later takes the younger Bolli’s daughter to Holyfell. The broken lines marked Fosters show these changes of household. Follow the other branches to compare inheritance at Hvamm, Herdholt, Tongue and Holyfell. The rows group families and do not give birth dates.",
    geography, books: books("Selected kin in Press, chapters I–LXXVIII. A route follows a claim or a family story across the cards. Gudrun’s final answer leaves her greatest love unnamed. The Icelandic text of chapter 78 clarifies Gellir’s patronymic.", trails) };
}

// Parallel itineraries in the order of the named places, with the two
// out-dairies one above the other. No geographical interpolation.
function rides() {
  const { shape, box, group, line, smooth, ribbon, arrow, ring, times } = K;
  const rust = "#963728", blue = "#246063", turf = "#777442", earth = "#ad8554";
  const anchors = {
    start: [161, 267], shore: [468, 241], grove: [816, 216], dairy: [1194, 248],
    dale: [111, 548], north: [371, 501], white: [604, 536], wood: [833, 519], sarp: [1194, 548],
    tongue: [136, 849], offer: [524, 849], drangar: [819, 849], payment: [1180, 849],
  };
  const settlements = {}, passages = [], traces = [];
  function stop(key, name) {
    settlements[name] = { at: anchors[key], major: true, kind: "illustrated", offset: [0, key === "north" || key === "white" ? 44 : 35] };
    return name;
  }
  const start = stop("start", "Herdholt · LV"), shore = stop("shore", "Lea-shaws");
  const grove = stop("grove", "Oxgrove"), dairy = stop("dairy", "Bolli’s dairy");
  const dale = stop("dale", "Hord-Dale"), north = stop("north", "Isleford"), white = stop("white", "Bankford");
  const wood = stop("wood", "Water-Nook wood"), sarp = stop("sarp", "Sarp");
  const tongue = stop("tongue", "Tongue"), offer = stop("offer", "Herdholt · LXXI");
  const drangar = stop("drangar", "Drangar"), payment = stop("payment", "Thorness Thing");
  function ride(from, to, via, tint) {
    passages.push({ from, to, via, directed: true });
    const pts = [settlements[from].at, ...via, settlements[to].at];
    traces.push(shape(arrow(pts, { tail: 5, neck: 8, head: 23, length: 23 }), "roof", tint));
  }
  ride(start, shore, [[242, 248], [373, 221]], rust);
  ride(shore, grove, [[561, 229], [691, 191]], rust);
  ride(grove, dairy, [[920, 249], [1079, 234]], rust);
  ride(dale, north, [[184, 527], [283, 526]], blue);
  ride(north, white, [[446, 506], [526, 543]], blue);
  ride(white, wood, [[689, 518], [761, 515]], blue);
  ride(wood, sarp, [[951, 546], [1094, 531]], blue);
  ride(tongue, offer, [[240, 815], [400, 815]], blue);
  ride(offer, tongue, [[399, 878], [245, 878]], blue);
  passages.push(
    { from: tongue, to: drangar, directed: true, break: "LXXI · 6115–6125 · The brothers accept. Winter passes before the meeting at Drangar. No road there is described." },
    { from: drangar, to: payment, directed: true, break: "LXXI · 6125–6131 · The narrator turns from the award to payment at the Thing without following either party there." },
  );

  // The same building for both appearances of Herdholt. At Sarp two
  // halves of the supporting beam part over the damaged door (LXIV).
  function farm([x, y], scale = 1, broken = false) {
    const eaves = [-1, 1].map(side => K.place(group(
      shape([[0, -61], [0, -50], [60, -50], [60, -61]], "roof", "#674729"),
      shape([[0, -58], [0, -81], [30, -77], [66, -54], [68, -42], [27, -63]], "roof", turf, "diagonal"),
      line([[6, -58], [61, -50]], 2),
    ), 0, 0, { flip: side < 0, turn: broken ? -21 * side : 0 }));
    return K.place(group(
      shape([[-53, 0], [-53, -48], [0, -74], [53, -48], [53, 0]], "masonry", earth, "horizontal"),
      [-41, -24, 24, 41].map(a => shape(box(a - 3, -50, 6, 50), "roof", "#71502d")),
      shape(box(-15, -41, 30, 41), "cutaway", "#2e261c"),
      shape(box(-19, -43, 38, 6), "roof", "#785339"), eaves,
      broken && shape([[15, -32], [37, -5], [27, 0], [17, -8], [8, -5], [5, -12]], "roof", "#9d7043", "diagonal"),
      line([[-63, 0], [63, 0]], 2),
    ), x, y - 12, { scale });
  }
  const mounted = (x, y, tint) => F.rider(x, y, { scale: 3.4, dress: "cloak", tint, horseTint: "#855432" });
  const groveAt = ([x, y]) => times(6, i => F.tree(x - 88 + 33 * i, y - 30 - (i % 3) * 8,
    { h: [49, 71, 93, 60, 76, 52][i], seed: i + 7, tint: "#657649" }));
  const hillside = smooth([[39, 500], [129, 414], [204, 456], [270, 418], [332, 464]], 14);
  const sea = smooth([[328, 209], [402, 206], [507, 214], [597, 202], [652, 204]], 12);
  const dais = (x, y, flip, tint, pose, hold) =>
    F.person(x, y, { scale: hold ? 5.65 : 6, pose, hold, dress: "cloak", flip, tint });
  const pause = x => [-8, 8].map(d => shape(ribbon([[x + d - 8, 856], [x + d + 8, 806]], 6), "roof", "#594733"));
  const [px, py] = anchors.payment;
  const scene = group(
    farm(anchors.start, .78), shape(ribbon(sea, 6, 24), "water", "#55878c", "wave"),
    mounted(511, 192, rust), groveAt(anchors.grove), farm(anchors.dairy, 1.22),
    F.person(1048, 222, { scale: 4.1, pose: "hold", hold: "spear", dress: "cloak", tint: rust }),
    K.ground(hillside, 511, { tint: "#a5a36c" }), K.strata(hillside.slice(4), 511, [19, 31]), K.hachures(hillside.slice(3), { length: 9 }),
    mounted(476, 495, blue),
    groveAt(anchors.wood), farm(anchors.sarp, 1.3, true),
    F.person(1048, 514, { scale: 4.5, pose: "hold", hold: "sword", dress: "cloak", tint: blue }),
    farm(anchors.tongue), mounted(329, 810, blue), farm(anchors.offer), pause(660),
    dais(772, 837, false, rust, "point"), dais(859, 837, true, blue, "stand"), pause(963),
    dais(px - 110, py - 12, false, rust, "hold", "sword"), dais(px - 37, py - 12, true, blue, "reach"),
    dais(px + 52, py - 12, false, rust, "reach"), dais(px + 122, py - 12, true, blue, "stand"),
    shape(ring(px + 83, py - 66, 34, 34, 32), "interior", "#a1492e", "diagonal"),
    shape(ring(px + 83, py - 66, 27, 27, 32), "interior", "#d3a456"),
    shape(ring(px + 83, py - 66, 9, 9, 16), "metal", "#705544"),
    [[699, 943], [1021, 1345]].map(([a, b]) => line([[a, 839], [b, 839]], 2)), traces,
  );
  const visit = (id, place, label, loc, note, item) => ({ id, place, label, ...cite(loc, note),
    ...(item && { links: [{ label: item[1], hash: "#laxdaela?item=" + item[0] }] }) });
  const route = (name, time, note, tint, visits) => ({
    name, time, note, tint, major: true, refs: [0], stops: visits.map(v => v.place), visits,
  });
  const raids = [
    route("Thorgerd and the raiders", "LIV–LV",
      "The party leaves Herdholt to avenge Kjartan. At the dairy it encounters the man Thorgerd once welcomed as a child.", rust, [
        visit("raid/start", start, "Thorgerd joins", "LIV–LV · 4740–4751, 4761–4763",
          "Thorgerd makes ten riders. She insists on going because she thinks her sons need urging."),
        visit("raid/shore", shore, "Along the shore", "LV · 4761–4766",
          "The riders pass Lea-shaws early in the night and reach the woods of Saelingsdale in the morning."),
        visit("raid/wood", grove, "Horses in the wood", "LV · 4771–4788",
          "After crossing Ran-meads they reach Oxgrove and ride above Hammer-Meadow. A shepherd sees the horses. The raiders stop him before he can warn Bolli."),
        visit("raid/dairy", dairy, "A pierced shield", "LV · 4765–4771, 4788–4793, 4800–4805, 4832–4849",
          "The workers are at Barni between the slope and the rise. Gudrun goes to the brook. At the dairy by the river Helgi thrusts his spear through the shield and into Bolli. Steinthor Olafson strikes with an axe.", ["father", "Who killed the elder Bolli?"]),
      ]),
    route("Bolli’s sons with Thorgils", "LXII–LXIV",
      "Thorleik and Bolli ride together. Another dairy stands at the end of this road. This time the shepherd brings the warning home.", blue, [
        visit("sons/dale", dale, "Thorgils leads", "LXI–LXII · 5296–5304, 5316–5323",
          "The brothers leave Tongue in Hord-Dale with Thorgils, then cross Sweeping-Pass and Long-waterdale. This is a different Tongue from Snorri’s farm in Saelingsdale.", ["pledge", "Lambi’s condition"]),
        visit("sons/north", north, "The first ford", "LXII · 5322–5325", "The party crosses North-river at Isleford."),
        visit("sons/white", white, "The second ford", "LXII · 5324–5327", "They ford White-river below By and ride on through Reekdale."),
        visit("sons/wood", wood, "An overnight halt", "LXII–LXIII · 5326–5337, 5348–5370, 5380–5388",
          "Beside a lake, Thorgils poses as an outlaw and learns that Helgi is at Sarp. The party spends the night in the wood. In the morning Helgi’s shepherd goes out and reports back."),
        visit("sons/sarp", sarp, "Footbiter strikes", "LXIV · 5511–5526, 5535–5562, 5568–5571",
          "The riders surround the dairy and break its roof beam. When Helgi comes out, Thorgils wounds him and young Bolli kills him. Bolli spares Helgi’s son.", ["footbiter", "The sword of both Bollis"]),
      ]),
    route("Snorri and the brothers’ claim", "LXXI",
      "Snorri rides out and back to negotiate. The two breaks separate his errand, the award and payment of the fines.", blue, [
        visit("peace/tongue", tongue, "A fine for Helgi", "LXXI · 6043–6049, 6064–6082",
          "At Tongue the brothers speak of attacking Olaf’s sons. Snorri thinks Helgi’s death was enough. Bolli answers that Helgi’s death drew its own fine.", ["reply", "Bolli’s answer"]),
        visit("peace/offer", offer, "The same farm", "LXXI · 6083–6096, 6102–6112",
          "Snorri rides to the farm the first raiders left. Halldor offers money for the father’s death if his terms are met.", ["offer", "Halldor’s conditions"]),
        visit("peace/return", tongue, "Terms brought home", "LVI, LXXI · 4908–4911, 6112–6119",
          "Snorri rides home to Tongue and brings the brothers Halldor’s terms. Bolli asks Snorri to serve as their arbiter."),
        visit("peace/award", drangar, "Two arbiters", "LXXI · 6115–6127",
          "After the winter the parties meet on Shawstrand. Snorri and Steinthor Thorlakson announce their award. Its value goes untold.", ["award", "The two Steinthors"]),
        visit("peace/payment", payment, "The fines paid", "LXXI · 6125–6131",
          "The narrator confirms payment. Halldor gives Bolli a sword and Steinthor Olafson gives Thorleik a shield. The peace holds.", ["paid", "What the narrator tells us"]),
      ]),
  ];

  // Two columns follow different strands. Chapter numbers let a reader
  // cross between the overseas voyages and the households back in Iceland.
  const scenes = [], titles = {}, regions = {};
  const shelf = [0, 188, 342, 496, 650, 804, 960];
  function heading(col, row, region, name, x, size = 17) {
    titles[name] = [x, shelf[row] + (row ? 27 : 42), 0, size, "region"];
    regions[region] = panel(col * 700, shelf[row], (col + 1) * 700, shelf[row + 1]);
  }
  // Fit the two dairy rides and the negotiations into the right column.
  const fit = ([x, y]) => [K.round(720 + x * .47), K.round(324 + y * .49)];
  // Arrow tips still share point references with their destinations.
  const moved = new Map(Object.values(anchors).map(p => [p, fit(p)]));
  for (const key of Object.keys(anchors)) anchors[key] = moved.get(anchors[key]);
  for (const record of Object.values(settlements)) {
    record.at = moved.get(record.at);
    record.offset[1] = 23;
  }
  for (const passage of passages) if (passage.via) passage.via = passage.via.map(fit);
  const fitMark = mark => ({ ...mark, points: mark.points.map(fit),
    ...(mark.weight && { weight: Math.max(.3, mark.weight * .6) }) });
  scenes.push({ structures: scene.structures.map(fitMark), lines: scene.lines.map(fitMark) });
  heading(1, 2, "The raid on Bolli", "LV · Thorgerd rides out", 906);
  heading(1, 3, "The raid on Helgi", "LXII–LXIV · Two fords", 903);
  heading(1, 4, "The peace", "LXXI · Snorri rides for peace", 904, 16);
  titles["Helgi wounds Bolli"] = [1234, 362, 0, 17, "warning"];
  titles["Steinthor kills him"] = [1234, 380, 0, 14, "plain"];
  titles["Young Bolli kills Helgi"] = [1234, 523, 0, 17, "warning"];
  titles["The award"] = [1106, 679, 0, 16, "plain"];
  titles["The sum goes untold"] = [1282, 675, 0, 16, "warning"];

  const land = {
    // A schematic shoreline behind the Icelandic rides. The left
    // silhouettes mark landfall, with paired skerries at the Irish reefs.
    coast: [
      [[711, 0], [1400, 0], [1400, 960], [736, 960], [718, 929], [751, 916], [723, 893], [742, 869],
        [723, 856], [731, 803], [750, 761], [710, 721], [730, 698], [712, 664], [726, 609], [713, 577],
        [740, 529], [727, 501], [748, 473], [725, 461], [752, 431], [713, 416], [731, 372],
        [718, 315], [747, 288], [715, 248], [737, 205], [720, 175], [751, 137], [727, 118], [764, 89], [715, 73]],
      [[373, 116], [396, 102], [421, 105], [442, 118], [435, 135], [411, 131], [395, 140], [375, 132]],
      [[491, 125], [509, 105], [525, 109], [534, 97], [560, 114], [549, 132], [525, 130], [502, 138]],
      [[598, 120], [622, 109], [637, 98], [650, 106], [671, 122], [658, 134], [639, 128], [612, 133]],
      [[302, 258], [319, 245], [337, 256], [331, 265], [314, 262]],
      [[344, 264], [358, 245], [370, 251], [377, 266], [368, 262], [356, 269]],
      [[401, 249], [441, 242], [491, 253], [513, 282], [478, 294], [450, 284], [414, 298], [376, 273]],
      [[42, 419], [78, 394], [98, 413], [126, 418], [148, 455], [112, 451], [86, 462], [62, 447], [32, 449]],
      [[283, 426], [296, 418], [307, 426], [328, 419], [336, 436], [316, 443], [306, 439], [285, 451]],
      [[23, 559], [88, 541], [171, 552], [218, 539], [258, 557], [319, 541], [379, 557], [398, 585],
        [378, 610], [332, 594], [297, 606], [260, 598], [210, 623], [173, 603], [120, 612], [53, 600]],
      [[539, 583], [569, 554], [596, 552], [649, 565], [664, 591], [634, 601], [588, 594], [559, 613]],
      [[88, 719], [130, 700], [191, 714], [215, 704], [248, 718], [235, 750], [187, 740], [151, 754], [97, 746]],
      [[430, 723], [448, 707], [507, 719], [548, 694], [611, 706], [664, 695], [678, 728], [667, 747],
        [604, 758], [583, 741], [541, 754], [510, 734], [481, 749], [452, 745]],
      [[33, 875], [67, 862], [91, 870], [113, 859], [133, 873], [121, 898], [75, 905], [47, 899]],
      [[266, 872], [332, 854], [377, 879], [420, 860], [444, 870], [490, 856], [533, 876], [583, 859],
        [657, 874], [669, 893], [645, 896], [614, 912], [563, 899], [543, 913], [484, 898], [433, 915],
        [398, 901], [339, 914], [310, 891], [283, 901]],
    ],
    // LV (4764–4770, 4802–4803), LXII (5322–5330). The rise and the mountain slope frame Barni.
    rivers: [
      [[1380, 392], [1349, 428], [1353, 451], [1329, 479]],
      [[1332, 396], [1330, 427], [1328, 459], [1329, 479]],
      [[902, 540], [892, 556], [894, 574], [855, 587], [847, 612]],
      [[1016, 542], [994, 559], [1004, 585], [1044, 597], [1053, 623]],
      [[1142, 560], [1160, 573], [1187, 571], [1206, 586]],
    ],
    hills: [[[1096, 409], [1126, 404], [1167, 412]]],
    ridges: [[[1102, 391], [1126, 386], [1154, 395]], [[770, 551], [809, 545], [830, 551]]],
    lakes: [[[1142, 560], [1150, 551], [1159, 555], [1163, 548], [1173, 557], [1155, 566]]],
    roads: [],
  };
  // A small square-sailed ship for these crossings. The tilt on the final
  // ferry is from the squall at Bjorn’s isle. No modern harbour positions.
  function vessel(x, y, tint, scale = 1, turn = 0, loaded = false) {
    const hull = "#875233";
    return K.place(group(
      shape(box(-2, -64, 4, 57), "roof", hull),
      line([[-46, -16], [0, -61], [43, -16]], 1.2),
      shape([[-26, -53], [25, -53], [17, -36], [25, -20], [-26, -20], [-31, -36]], "interior", "#efdcb7"),
      [-21, -8, 5, 18].map(a => shape([[a - 3, -53], [a + 2, -53], [a - 4, -36],
        [a + 2, -20], [a - 3, -20], [a - 9, -36]], "interior", tint)),
      line([[-31, -54], [32, -54]], 2),
      loaded && times(3, i => shape(box(-34 + 5 * i, -14 - i * 4, 65, 5), "roof", "#af7845")),
      shape([[-54, -19], [-38, -11], [-19, -8], [28, -8], [46, -18], [50, -29], [57, -28],
        [52, -13], [39, -3], [27, 1], [-27, 1], [-41, -3]], "roof", hull),
      line([[-43, -9], [-26, -5], [25, -5], [45, -12]], 1),
      line([[-38, 3], [35, 3]], 1.5),
    ), x, y, { scale, turn });
  }
  const steps = (x, y, tint, pose = "stand", hold, flip = false) =>
    F.person(x, y, { scale: 2.5, pose, hold, flip, dress: "cloak", tint });
  const horse = (x, y, tint, flip = false) =>
    F.rider(x, y, { scale: 1.9, flip, dress: "cloak", tint, horseTint: "#855432" });
  const church = (x, y) => group(farm([x, y], .57),
    line([[x, y - 52], [x, y - 72]], 3), line([[x - 7, y - 66], [x + 7, y - 66]], 3));
  const town = (x, y, seed) => K.skyline(x - 33, y - 24, 66, { low: 7, high: 22, seed, depth: 12, tint: earth });
  const tracks = [];
  const seaTint = "#724131";
  function episode(key, name, time, note, tint, stops) {
    const visits = stops.map(([id, place, xy, label, loc, detail, item]) => {
      if (xy) {
        if (settlements[place]) throw Error("Duplicate place " + place);
        anchors[id] = xy;
        stop(id, place);
        settlements[place].offset = [0, 23];
      }
      return visit(key + "/" + id, place, label, loc, detail, item);
    });
    tracks.push(route(name, time, note, tint, visits));
  }
  function leg(a, b, via, mode, tint = seaTint) {
    const from = Object.keys(settlements).find(k => settlements[k].at === anchors[a]);
    const to = Object.keys(settlements).find(k => settlements[k].at === anchors[b]);
    passages.push({ from, to, via, directed: true });
    const pts = [anchors[a], ...via, anchors[b]];
    if (mode) land.roads.push({ name: from + " to " + to, points: pts, kind: mode, minZoom: 1 });
    scenes.push(shape(arrow(pts, { tail: 2, neck: 3, head: 10, length: 9 }), "roof", tint));
  }

  heading(0, 0, "Unn in the islands", "IV · Unn takes ship", 523, 18);
  episode("islands", "Unn and her grandchildren", "IV",
    "Unn leaves Scotland after her father and son die. Two granddaughters remain in the island communities where she arranges their marriages.", seaTint, [
      ["caithness", "Caithness", [405, 133], "A ship in the wood", "IV · 363–378",
        "Unn has a ship built secretly. She takes her surviving kin, her wealth and companions including Koll and Hord."],
      ["orkneys", "Orkneys", [521, 128], "Gro marries", "IV · 378–384",
        "Unn arranges a marriage for Gro, daughter of Thorstein the Red. The narrator traces the family forward through the earls."],
      ["faroes", "Faroe Isles", [640, 130], "Olof stays behind", "IV–V · 384–387, 397–400",
        "A second granddaughter marries here. Olaf Feilan and the unmarried sisters continue with Unn towards Iceland."],
    ]);
  leg("caithness", "orkneys", [[443, 132], [485, 139]], "sealane");
  leg("orkneys", "faroes", [[566, 139], [605, 135]], "sealane");
  scenes.push(F.tree(393, 112, { h: 41, seed: 7, tint: "#657649" }),
    F.tree(417, 116, { h: 47, seed: 3, tint: "#657649" }), vessel(503, 112, rust, .81), farm([638, 128], .53));

  heading(1, 0, "The settlement at Hvamm", "V · Unn takes land", 1050, 19);
  episode("landing", "From the wreck to Hvamm", "III, V",
    "Press names the brothers but leaves their doors unnamed in V. Esjuberg and Bjornhaven stand for the homes described in III.", blue, [
      ["pumice", "Pumice-Course", [791, 134], "The ship breaks up", "V · 397–404",
        "The crossing ends on the south coast. Everyone and all the goods survive even though the ship breaks to pieces."],
      ["helgi-home", "Esjuberg", [900, 128], "Ten welcome", "III, V · 339–341, 403–408",
        "Helgi offers room for Unn and ten of the twenty people who follow her. She leaves in anger."],
      ["bjorn-home", "Bjornhaven", [1002, 131], "The entire party", "III, V · 321–335, 407–414",
        "Bjorn welcomes all of them. Unn winters with him before crossing Broadfirth in spring."],
      ["meal", "Daymealness", [1115, 127], "A meal names a headland", "V · 414–417",
        "The company’s midday meal accounts for the name of the ness in this telling."],
      ["comb", "Combness", [1223, 132], "A missing comb", "V · 417–420",
        "Unn steers up Hvammsfirth and loses her comb at the next stop. Here too an object leaves a place-name."],
      ["hvamm", "Hvamm", [1333, 129], "The high seat", "V, VII · 421–429, 509–512, 525–530",
        "The pillars of Unn’s seat wash ashore at the head of the bay. Her grandson will take the house and its contents here."],
    ]);
  leg("pumice", "helgi-home", [[830, 129], [863, 136]], "track", blue);
  leg("helgi-home", "bjorn-home", [[945, 120]], "track", blue);
  leg("bjorn-home", "meal", [[1048, 137]], null, blue);
  leg("meal", "comb", [[1164, 139]], null, blue);
  leg("comb", "hvamm", [[1270, 123]], null, blue);
  scenes.push(shape([[748, 103], [774, 109], [790, 102], [778, 119], [757, 118]], "roof", "#825436"),
    line([[803, 82], [769, 118]], 3), line([[791, 119], [815, 108]], 3),
    farm([899, 126], .54), farm([1002, 127], .7), vessel(1117, 114, blue, .75),
    shape(box(1207, 87, 39, 6), "roof", "#b68647"),
    times(9, i => line([[1209 + 4 * i, 92], [1209 + 4 * i, 105]], 1.7)),
    farm([1328, 128], .73));

  heading(0, 1, "Olaf in Ireland", "XX–XXII · Olaf seeks his mother’s kin", 349);
  episode("ireland", "Olaf proves his descent", "XX–XXII",
    "The shipmaster chooses the course. On land Olaf’s Irish and the objects his mother sent secure a welcome. The Irish landing place remains unnamed.", seaTint, [
      ["board", "Board-Ere", [78, 279], "Orn takes Olaf aboard", "XX · 1515–1522, 1547–1562",
        "After his mother’s wedding Olaf takes passage with Orn. Melkorka has taught him Irish and given him her ring, a belt and a knife."],
      ["norway", "Norway · XXI", [219, 286], "An escort of sixty", "XXI · 1577–1585, 1598–1607",
        "Gunnhild supplies a vessel and asks how many men he wants. Olaf asks for sixty men who look like warriors."],
      ["reefs", "Irish reefs", [343, 279], "An anchor in the dark", "XXI · 1618–1645",
        "Fog and weak winds divide the crew over the heading. Olaf backs Orn. With rocks astern they anchor and recognise Ireland at daybreak."],
      ["dublin", "Dublin", [483, 284], "Two kinds of proof", "XXI · 1730–1757, 1766–1779",
        "Myrkjartan recognises the ring at the shore. They ride to Dublin where Melkorka’s nurse knows the belt and knife. Olaf later declines the kingdom."],
      ["home", "Hoskuldstead", [621, 280], "Questions for Olaf", "XXI–XXII · 1780–1789, 1819–1837, 1843–1851",
        "Olaf returns through Norway to Board-Ere and rides home. His mother learns that the king would not let him take her old nurse back with him."],
    ]);
  leg("board", "norway", [[145, 291]], "sealane");
  leg("norway", "reefs", [[269, 277]], "sealane");
  leg("reefs", "dublin", [[395, 292], [452, 281]], null);
  leg("dublin", "home", [[538, 293], [578, 287]], null);
  scenes.push(vessel(85, 266, rust, .75), steps(192, 271, blue, "point"), steps(234, 271, rust, "stand"),
    town(460, 276, 1), shape(ring(510, 247, 14, 14, 20), "metal", "#e8aa43"),
    shape(ring(510, 247, 9, 9, 20), "interior", "#d7bf98"), farm([621, 281], .61));

  heading(1, 1, "The ambush", "XLVIII–XLIX · Kjartan sends the escort back", 1048);
  episode("ambush", "Kjartan’s last ride", "XLVIII–XLIX",
    "An’s warning dream frames the journey. At Hol he dreams of a wound. At Tongue he dreams of its healing as the dead are being watched.", rust, [
      ["hol", "Hol", [786, 288], "Aud sends help", "XLVIII · 4266–4287",
        "Kjartan laughs at An’s dream of the woman with a short sword. Aud persuades her sons to ride with him."],
      ["whitedale", "Whitedale", [903, 281], "A promised errand", "XLVIII · 4285–4289",
        "Twelve ride together. Kjartan collects Thorhalla’s homespun before turning south through Swinedale."],
      ["narrow", "Narrowsound", [1031, 286], "The first dismissal", "XLVIII · 4324–4328",
        "As the dale opens Kjartan tells his escort to go home. Thorkell Whelp wants to see him through to the end of the dale."],
      ["north-dairies", "Northdairies", [1162, 282], "Three ride on", "XLVIII–XLIX · 4327–4337, 4349–4355",
        "Beyond the summer dairies the brothers turn back. Kjartan trusts Bolli. Only An and Thorarin continue beside him."],
      ["gill", "Goat-gill", [1302, 288], "The great stone", "XLIX · 4367–4379, 4411–4426, 4449–4459",
        "They see the ambush from the south side and make a stand by a stone. Kjartan drops his weapons before Bolli. At Tongue the watchers discover that An still lives.", ["kjartan", "The foster brothers"]],
    ]);
  leg("hol", "whitedale", [[825, 282], [866, 289]], "track", rust);
  leg("whitedale", "narrow", [[942, 276], [987, 289]], "track", rust);
  leg("narrow", "north-dairies", [[1077, 278], [1113, 287]], "track", rust);
  leg("north-dairies", "gill", [[1210, 291], [1260, 282]], "track", rust);
  scenes.push(farm([788, 287], .61), horse(897, 269, rust), horse(967, 270, rust, true),
    horse(1031, 275, blue), farm([1161, 286], .56), farm([1117, 286], .43),
    shape([[1291, 270], [1296, 241], [1311, 231], [1334, 236], [1345, 259], [1342, 271]], "masonry", "#988f72", "diagonal"),
    steps(1264, 273, blue, "hold", "sword"), steps(1300, 276, rust, "reach", undefined, true));

  heading(0, 2, "Footbiter changes hands", "XXX · Thured takes the sword", 350);
  episode("ship", "Thured’s pursuit", "XXX",
    "Two small boats matter. Thured takes the one from her father’s ferry. Giermund’s men pursue her in the boat she has had disabled.", seaTint, [
      ["herd", "Herdholt · XXX", [85, 438], "A daughter left behind", "XXX · 2392–2412, 2446–2449",
        "Giermund leaves Thured and Groa without money. While Olaf is away Thured orders his men to help her put out in his ferry."],
      ["firth", "Hvamfirth", [235, 443], "Sail and oars", "XXX · 2410–2416",
        "The party numbers ten with the child. They sail and row down the firth until they come to the islands."],
      ["ferry", "The ferry", [382, 439], "A smaller craft", "XXX · 2414–2422",
        "Thured takes Groa and two men in the small boat. She gives one man a gimlet and orders him to bore through the boat belonging to the merchant ship."],
      ["oxe", "Oxe-isle", [517, 441], "The hammock", "XXX · 2404–2407, 2422–2439",
        "Giermund’s ship has been waiting for wind. Thured leaves the child beside him and seizes Footbiter. By the time he wakes she is rowing away."],
      ["gift", "Herdholt · gift", [636, 436], "A sword for Bolli", "XXX · 2440–2450",
        "Giermund curses the weapon. At home Thured gives the blade to her cousin, the elder Bolli.", ["footbiter", "The sword at Sarp"]],
    ]);
  leg("herd", "firth", [[148, 447]], null);
  leg("firth", "ferry", [[300, 447]], "sealane");
  leg("ferry", "oxe", [[439, 432]], "sealane");
  leg("oxe", "gift", [[565, 447]], null);
  scenes.push(farm([86, 434], .61), vessel(231, 427, rust, .75), F.boat(376, 418, { crew: 3, scale: 1.65 }),
    vessel(517, 421, blue, .71), steps(632, 429, rust, "hold", "sword"));

  heading(0, 3, "The foster brothers in Norway", "XL · Kjartan and Bolli sail together", 349);
  episode("partners", "The foster brothers leave", "XL–XLII",
    "Kjartan’s initial errand concerns half a ship. In Norway the king’s conditions keep him behind when Bolli comes home.", seaTint, [
      ["burg", "Burg", [62, 593], "A partnership", "XL · 3287–3309",
        "The foster brothers stay with Kjartan’s uncle Thorstein. Kjartan buys a half share in Kalf’s ship."],
      ["laugar", "Laugar", [169, 587], "Three winters", "XL · 3310–3326",
        "Gudrun asks to sail too. Kjartan asks her to wait for three winters and gets no promise."],
      ["hh", "Herdholt · XL", [285, 594], "The parting", "XL · 3325–3333",
        "Kjartan leaves home with Olaf and parts from his father in North-river-Dale. Bolli rides with him to the ship."],
      ["burgfirth", "Burgfirth", [404, 592], "A fair wind", "XL · 3332–3338",
        "Kalf welcomes them aboard with their goods. A light breeze takes the ship out along the firth."],
      ["thrand", "Thrandhome", [514, 597], "Another ruler", "XL · 3336–3343",
        "The Icelanders learn that Earl Hakon is dead. King Olaf Tryggvason now presses for conversion."],
      ["nidaross", "Nidaross", [634, 590], "Baptism and detention", "XL–XLII · 3341–3347, 3488–3496, 3525–3535, 3613–3627, 3643–3659",
        "The brothers and crew are baptised at Yule. Kjartan becomes a hostage. Back at Laugar, Bolli tells Gudrun about Kjartan’s friendship with the king’s sister."],
    ]);
  leg("burg", "laugar", [[132, 601]], null);
  leg("laugar", "hh", [[226, 582]], "track");
  leg("hh", "burgfirth", [[341, 605]], "track");
  leg("burgfirth", "thrand", [[457, 601]], "sealane");
  leg("thrand", "nidaross", [[584, 601]], "sealane");
  scenes.push(farm([70, 592], .58), steps(150, 576, rust, "point"), steps(186, 576, blue, "stand"),
    farm([287, 593], .58), vessel(403, 578, blue, .72), K.skyline(496, 567, 47, { depth: 6, high: 16, tint: earth }),
    church(625, 598));

  heading(0, 4, "Bolli comes home", "LXXIII–LXXVII · Bolli joins the Guard", 348);
  episode("varangian", "Bolli’s service and return", "LXXII–LXXVII",
    "The brothers first share a ship. Thorleik stays with King Olaf, while Bolli seeks service abroad. The passage back to Iceland is left out.", blue, [
      ["ship", "White-river", [66, 751], "Joint owners", "LXXII–LXXIII · 6157–6163, 6173–6178",
        "Bolli buys the other half of the ship his brother owns in part. His daughter Herdis goes to live with Gudrun."],
      ["winter", "Thrandheim", [166, 747], "A winter in town", "LXXIII · 6177–6199",
        "Bolli prefers waiting to following the king along the coast in autumn. He pays for his companions at the guild halls."],
      ["court", "Sarpsborg", [269, 753], "A title deferred", "LXXIII · 6197–6219, 6220–6236",
        "The brothers find the king in spring. Bolli offers the ship to Thorleik and asks to defer entering the king’s service until he returns."],
      ["south", "Denmark", [359, 746], "A second winter", "LXXIII · 6230–6241",
        "Bolli boards a round ship with money and some of his following. He spends a winter in Denmark before travelling on."],
      ["guard", "Micklegarth", [461, 751], "The Varangian Guard", "LXXIII · 6239–6247",
        "Bolli serves for many winters at Constantinople. The narrator qualifies the claim that no Northman before him had drawn the emperor’s pay."],
      ["return", "Islefirth", [558, 750], "A ship from abroad", "LXXVII · 6530–6546",
        "Four winters after Thorkell’s drowning, Bolli’s vessel reaches Iceland. He leaves the cargo with the crew and rides west wearing Footbiter.", ["grip", "The sword with the gold grip"]],
      ["wife", "Tongue · return", [638, 750], "The winter reunion", "LXXVII–LXXVIII · 6549–6559, 6569–6582",
        "After a visit to Gudrun at Holyfell he joins Thordis and Snorri at Tongue. The couple take over the manor after Snorri’s death."],
    ]);
  leg("ship", "winter", [[112, 739]], "sealane", blue);
  leg("winter", "court", [[211, 758]], null, blue);
  leg("court", "south", [[312, 741]], "sealane", blue);
  leg("south", "guard", [[409, 754]], null, blue);
  passages.push({ from: "Micklegarth", to: "Islefirth", directed: true,
    break: "LXXIII, LXXVII · 6241–6247, 6530–6539 · The saga resumes Bolli’s story with his ship already in Islefirth. It gives no return itinerary." });
  leg("return", "wife", [[599, 740]], "track", blue);
  scenes.push(vessel(66, 737, blue, .76), town(168, 738, 16), steps(253, 741, blue, "point"),
    steps(285, 741, rust, "stand"), vessel(363, 735, rust, .64), steps(452, 744, blue, "hold", "spear"),
    [-4, 4].map(d => shape(ribbon([[501 + d, 757], [512 + d, 730]], 3), "roof", "#594733")),
    horse(555, 736, rust), farm([637, 749], .58));

  heading(1, 5, "The church timber", "LXXV–LXXVI · Thorkell never gets home", 1052);
  episode("timber", "Thorkell and the church timber", "LXXIV–LXXVI",
    "Thorkell has measured the king’s new church in Norway. Almost none of the timber destined for Holyfell reaches it.", rust, [
      ["lea", "Lea-shaws · Lent", [795, 888], "Men and horses", "LXXIV–LXXV · 6280–6308, 6312–6319, 6338–6343",
        "The timber stays in the north after the return voyage. After Yule Thorkell rides to his kinsman Thorstein to recruit a hauling party."],
      ["ram", "Ramfirth", [927, 889], "One haul", "LXXV · 6341–6347",
        "Thorkell gathers horses around the firth. His insistence on bringing everything in one journey delays the expedition until Lent."],
      ["stack", "Lea-Eyr", [1046, 891], "A stack by the water", "LXXV · 6346–6352",
        "More than twenty horses haul the timber. Here the men stack it ready for transport in Thorstein’s ferry."],
      ["manor", "Herdholt · LXXV", [1186, 887], "An unwanted offer", "LXXV · 6351–6368, 6407–6426",
        "Thorstein thinks payment of the fines has left Halldor short of money. Halldor refuses to sell and predicts that Thorkell will embrace seaweed in Broadfirth."],
      ["launch", "Lea-shaws · Lent", null, "Trying to stop the boat", "LXXV–LXXVI · 6434–6435, 6445–6457",
        "They return to Lea-shaws. On Maundy Thursday Thorstein tries to delay departure by unloading the cargo as fast as the others load it."],
      ["wreck", "Bjorn’s isle", [1322, 890], "The squall", "LXXVI · 6463–6475, 6492–6500",
        "All ten drown. The corner posts wash up on Staff-isle. Skofnung is recovered elsewhere, still caught in the timbers of the boat."],
    ]);
  leg("lea", "ram", [[861, 887]], "track", rust);
  leg("ram", "stack", [[992, 903]], "track", rust);
  leg("stack", "manor", [[1120, 893]], null, rust);
  leg("manor", "lea", [[1131, 906], [879, 906]], null, rust);
  leg("lea", "wreck", [[847, 915], [890, 939], [1224, 939], [1270, 923]], null, rust);
  for (const id of ["lea", "ram", "stack", "manor", "wreck"]) {
    const pin = Object.values(settlements).find(rec => rec.at === anchors[id]);
    pin.offset[1] = 38;
  }
  scenes.push(farm([787, 901], .58), horse(922, 883, rust),
    times(4, i => shape(box(1008 + 5 * i, 881 - 6 * i, 76 - 9 * i, 6), "roof", "#ab7345")),
    farm([1187, 892], .58), vessel(1317, 880, rust, .64, 21, true));

  heading(0, 5, "Gellir’s last journey", "LXXVIII · Gellir dies in Denmark", 351);
  episode("pilgrim", "Gellir’s last journey", "LXXVIII",
    "The father’s sword had survived the wreck in Broadfirth. No one recovers it after the son’s pilgrimage.", seaTint, [
      ["holy", "Holyfell", [80, 898], "Gellir’s church", "LXXVI, LXXVIII · 6497–6500, 6622–6628",
        "Gellir first shares responsibility with Gudrun at fourteen. At the close the saga credits him with a fine church here and cites Arnor’s funeral song."],
      ["way", "Norway · LXXVIII", [222, 902], "A short stay", "LXXVIII · 6628–6631",
        "Gellir leaves Iceland in old age. The saga names Norway as the first stop without naming a port."],
      ["rome", "Rome", [359, 895], "Peter’s shrine", "LXXVIII · 6629–6632",
        "He travels south on pilgrimage to the apostle Peter. The journey takes a long time and the intervening stages are left out."],
      ["denmark", "Denmark · LXXVIII", [501, 901], "Ill on the way back", "LXXVIII · 6631–6635",
        "On the return from the south Gellir falls ill in Denmark. He receives the last rites after a long illness."],
      ["burial", "Roskild", [629, 896], "Burial abroad", "LXXVIII · 6634–6642",
        "The narrator identifies Gellir’s resting place. His son Thorkell takes over Holyfell when the news arrives in Iceland. Skofnung is lost."],
    ]);
  leg("holy", "way", [[128, 905], [181, 894]], "sealane");
  leg("way", "rome", [[303, 906]], null);
  leg("rome", "denmark", [[435, 889]], null);
  leg("denmark", "burial", [[576, 902]], null);
  scenes.push(church(80, 907), vessel(224, 891, blue, .67), town(326, 891, 7), church(380, 905),
    steps(495, 889, rust), farm([628, 893], .47),
    line([[598, 887], [598, 860]], 3), line([[591, 868], [605, 868]], 3));
  titles["North-river"] = [848, 627, -5, 13, "river"];
  titles["White-river"] = [1054, 635, 4, 13, "river"];
  titles["Barni"] = [1152, 421, 0, 13, "plain"];
  for (const y of shelf.slice(1, -1)) scenes.push(line([[13, y], [1387, y]], 2));

  return { ...common, id: companion + "-land", name: "Two dairies", anchors, passages, scene: group(scenes),
    note: "Read across each strip, then down its column. Voyages fill the left column and Icelandic episodes the right. Chapter numbers locate the strands in the story. Double bars mark gaps in travel. The arrows give reading order. Shores, tracks, buildings, ships, dress and distances are imagined. The strips share no scale or bearings.",
    geography: { chart: "land", allEstimated: true, climate: "none", symbolScale: .66, panels: { x: [700] }, cartouche: [188, 51] },
    land, places: { settlements, titles, regions },
    books: books("Press, chapters III–LXXVIII. Begin with the two attacks at separate dairies and the interrupted journey towards payment. The other routes follow the households before and after the feud. Repeated places carry episode labels. The drawing gives neither surveyed farm positions nor reconstructed courses.", [...raids, ...tracks]) };
}

function write(sheet, dir) {
  const { spec } = writeSheet(dir, sheet);
  // The kit checks literal point pairs before the map compiler resolves anchors.
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    const names = new Map(Object.entries(sheet.anchors).map(([key, xy]) => [xy, key]));
    for (const field of ["places", "land", "passages"]) {
      const anchored = JSON.stringify(sheet[field], (_, value) => names.get(value) ?? value);
      writeJSON(path.join(dir, map[field]), JSON.parse(anchored));
    }
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  if (size >= plateLimit(world)) throw Error(sheet.id + " exceeds the plate budget");
  console.log(sheet.id, size, "/", plateLimit(world), "bytes");
}

for (const make of [debts, family, rides]) {
  const sheet = withChapters(make(), make === family ? ["V", "VII", "XIX", "XXI", "XXVI", "XXXIII", "LI", "LXVI", "LXXVIII"]
    : make === debts ? ["XXX", "XLIX", "LIV", "LV", "LIX", "LXI", "LXIV", "LXVII", "LXXI", "LXXV", "LXXVII"]
    : ["IV", "V", "XXI", "XXX", "XL", "XLIX", "LV", "LXII", "LXIV", "LXXI", "LXXIII", "LXXVI", "LXXVIII"], make === family);
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id) {
    write(sheet, process.argv[2] || path.join("data", sheet.id));
  }
}
