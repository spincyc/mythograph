// node tools/generators/simplicissimus.js [data/simplicissimus[-timeline|-itinerary]]
// Goodrick's abridgment, PG 33858. Count the header and blanks in line references.
// Roman headings follow the English edition, including gaps in Book V.
// Arabic chapters in VI and the German parallels use the full German text.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { group, place, shape, line, rough, ring, times, round } = require("../kit/shapes");
const { tree, rock, cave, person, ship, grave, bird } = require("../kit/figures");
const { hut } = require("../kit/buildings");
const { wood } = require("../kit/map");
const { writeJSON, writeSheet, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const companion = "simplicissimus", title = "The Adventurous Simplicissimus";
const plate = require("../../data/plates/travel.json")["the-adventurous-simplicissimus"];
const sources = [...plate.sources.map(s => s[1]), "https://www.gutenberg.org/cache/epub/33858/pg33858.txt"];
const refs = [plate.events.find(e => e[1] === "Palm leaves")[3] - 1, sources.length - 1];
const book = (limits, routes = [], sources = narrative) => [{ title, limits, routes, sources }];
const cite = (chapter, span, note) => ({ locator: chapter + " · lines " + span, refs, note });
// Keep the two Goodrick formats first so old references retain their numbers.
// Continuatio references are to the German chapters, including passages wholly
// absent from the translation. A plain chapter citation needs no catalogue URL.
const goodrick = "Grimmelshausen, The Adventurous Simplicissimus, trans. Goodrick (1912), ";
const german = "Grimmelshausen, Continuatio (1669), German, ";
const narrative = [...sources,
  goodrick + "I.i–xiii, xix–xxiii and II.iv–xxviii · from the Spessart raid to Herzbruder’s rescue at Wittstock",
  goodrick + "II.xxx–III.xxiii · service at Soest, the false huntsman, terms at Lippstadt and the missing deposit",
  goodrick + "IV.i–xxiv · the Paris engagement, Rhine crossing, Oliver’s end and the reunion at Villingen",
  goodrick + "V.i–x · Herzbruder’s vow, the courier, the birth record and the two heirs",
  goodrick + "V.xii, xvii–xviii and xx–xxiv · the mineral stone, Moscow, the long return and the second retreat",
  german + "Kap. 10–16, following Simplicissimus Teutsch V.24 · the certificate from Schapbach, a speaking page, the list of arts and the castle stay",
  german + "Kap. 17–19 · the coat lining, voyage to Egypt, the captive on display and the bargain for Portugal",
  goodrick + "Appendix A, xix–xxi · the landing, the chest, Meron’s confession and the three crosses",
  goodrick + "Appendix A, xxii–xxiii · the diverted brook, burial, ducats and palm manuscript",
  german + "Kap. 24–25 · Cornelissen’s first landing party, the inscribed trees and the failed search",
  german + "Kap. 26–27 and Beschluss · the five promises, the sermon, the voyage home and the final attribution",
];
const refsFor = visits => [...new Set(visits.flatMap(v => v.refs))];
// The German chapters interleave with the translation. Do not silently
// convert an episode heading into an English line reference.
function reading(chapter, span, note, index) {
  if (chapter.startsWith("VI.")) return { locator: "German Continuatio " + chapter + " · " + span, refs: [index].flat(), note };
  const row = cite(chapter, span, note);
  return index === undefined ? row : { ...row, refs: [...refs, index] };
}
const green = "#315d42", russet = "#923a25", blue = "#235876";
const early = "Goodrick places the first ending in the Spessart and resumes the voyage midway through chapter xix of the continuation. VI marks passages from the German continuation.";
const leave = "Simplicissimus recovers the book and entrusts it to Cornelissen. He again refuses the voyage back to Europe.";
const stay = "The visitors rebuild the hut and supply tools, cotton clothing, a burning glass and two rabbits. They sail without the writer.";

// The picture is emblematic. A large leaf crosses the space between two pairs
// of hands. Its repeats on the ship and in the hut are successive moments.
function leaves(x, y, scale = 1) {
  const leaf = [[-55, -8], [-32, -17], [7, -19], [35, -15], [56, -6], [35, 6], [4, 9], [-24, 6]];
  return place(group(
    [10, 5, 0].map((d, i) => shape(leaf.map(([a, b]) => [a, b + d]), "interior", ["#768356", "#b3af64", "#e3db8c"][i])),
    line([[-47, -7], [0, -6], [49, -6]], 1.4),
    [-12, -9, -2, 1].map((h, i) => line([[-26 + i, h], [19 + i * 4, h]], 1.1)),
  ), x, y, { scale });
}

function gift(x, y) {
  const s = 10.8, arms = s * 30 * 0.16, feet = y + s * 70 * 0.16;
  return group(
    shape(ring(x, y + 27, 178, 155, 66), "metal", "#b7a264"),
    shape(ring(x, y + 27, 170, 147, 66), "interior", "#f7ead2"),
    line([[x - 124, feet], [x + 124, feet]], 1.7),
    person(x - arms - 42, feet, { pose: "reach", dress: "robe", hat: "hood", tint: green, scale: s }),
    person(x + arms + 42, feet, { pose: "reach", hat: "brim", tint: blue, flip: true, scale: s }),
    leaves(x, y),
  );
}

// Four route strips work like the rows of a register. They have their own
// order, not the island compass. A new row starts a new journey, so no line
// takes the traveller from the Spessart straight to the shipwreck.
function register() {
  const rows = [
    ["fortune", "I–III · The name", "A succession of masters", green,
      "The boy runs from soldiers and ends by serving them. The places follow his story, including an unexplained flight to Magdeburg and a destination he calls Cologne for convenience.", [
        ["Spessart", "A shepherd’s palace", "I.i, iv", "1193–1199, 1498–1509", 2, "The palace of the opening boast is a farm. A woman injured in the raid warns the shepherd boy to save himself before the soldiers come for him.", "raid"],
        ["Forest hut", "A name in the forest", "I.viii–x", "1707–1712, 1912–1919, 1956–1977", 2, "He can answer the hermit only with what people call him. His host supplies a name, then an alphabet that the child can copy.", "bark"],
        ["Hanau", "In the garrison’s books", "I.xix, xxiii and II.iv", "2674–2679, 3063–3071, 4121–4136", 2, "Seized on arrival, he wins a place with the governor through the memory of his teacher. On the muster roll the hermit’s extravagant name becomes a surname.", "roll"],
        ["Büdingen", "A market for captives", "II.xiv–xv", "5135–5150, 5159–5169", 2, "The Croats escape the pursuit from Hanau. The burghers take charge of wealthy boys for ransom while the troopers sell horses. The fool goes on with them towards Fulda.", "troopers"],
        ["Magdeburg", "A disputed flight", "II.xviii–xix", "5492–5499, 5518–5536", 2, "His listeners in the siege camp can check the story of the commandant’s calf. They have more trouble with the witches. The line gives no ground route for his arrival.", "camp"],
        ["Wittstock", "Herzbruder cuts him free", "II.xxvii–xxviii", "6435–6450, 6459–6468", 2, "Herzbruder sees the bound prisoner as the provost flees. He orders him put on horseback and sent to safety. The rescuer himself falls into enemy hands.", "rescue"],
        ["Soest", "The huntsman’s colours", "II.xxx and III.ii", "6696–6704, 7141–7159", 3, "The stable lad has turned himself into a huntsman. His very success makes it profitable for a partisan at Wesel to dress in green and raid under his name.", "double"],
        ["Sheepfold", "The counterfeit caught", "III.ii", "7196–7226, 7235–7257", 3, "He brings two swords and assistants in devil costumes. The frightened rival cannot fight. When the story circulates, the genuine huntsman acquires a more alarming reputation.", "fold"],
        ["Lippstadt", "A prisoner becomes a husband", "III.xiv–xv, xxi–xxii", "8538–8554, 8681–8698, 9324–9334, 9369–9375, 14759–14760", 3, "The editor identifies the fortress in footnote 25. Terms agreed with its commandant leave the prisoner free inside it. A clergyman marries him there before he can arrange a feast.", "marriage"],
        ["‘Cologne’", "A missing merchant", "III.xxiii", "9454–9465, 9485–9491", 3, "Within a week he rides to Deutz to collect his savings. Across the river lies the town he has chosen to call Cologne. Jupiter says the merchant is gone.", "credit"],
      ]],
    ["purse", "IV–V · In disguise", "From Orpheus to the messenger", russet,
      "After the false start for home, the two friends cross paths at Villingen. One purse pays for their travels until Griesbach, where Simplicissimus leaves his friend to carry his own letters.", [
        ["Paris", "A postilion abroad", "IV.i–iii", "9738–9750, 9824–9838, 9931–9939", 4, "The host’s horses are seized for a debt on the day after the postilion arrives. He later sends his news home in duplicate and takes the role of Orpheus on stage.", "orpheus"],
        ["Lorraine", "The medicine runs out", "IV.vi–vii", "10189–10198, 10282–10295", 4, "He means to sell his wares until he can travel with the Rhine traders. In Lorraine he has to improvise a new remedy. A search for little glasses leads him into a picket.", "bill"],
        ["Philippsburg", "Doctor or soldier", "IV.vii", "10291–10311", 4, "His captors hear that he is a doctor. Even an account given under oath leaves him a choice between imprisonment as a doctor and starvation rations as a musketeer.", "draft"],
        ["Strassburg", "A false profession ashore", "IV.viii", "10393–10414, 10434–10468", 4, "An ambush leaves him in the Rhine. Clinging to a tree saves him until a boat comes by. He passes himself off as an organist and lands at the customs house.", "rhine"],
        ["Breisach", "A road ambush", "IV.xii–xiii", "10814–10842, 10891–10907", 4, "He wants to quit the siege and return to Lippstadt. On the way he finds Oliver, whose trade will keep him in the woods instead.", "oliver"],
        ["Villingen", "The beggar’s request", "IV.xxiii", "11783–11800, 11834–11861", 4, "A frightened guide brings him through the wood by daybreak. At an inn, a ragged stranger asks for food in Herzbruder’s name. He recognizes his friend.", "inn"],
        ["Einsiedeln", "A shared penance", "V.i–ii", "11982–11998, 12058–12078, 12139–12165", 5, "Herzbruder has made a vow. His companion cheats on the way by softening the peas in his shoes, then makes a confession at the abbey. They stay fourteen days.", "vow"],
        ["Vienna", "A common purse", "V.iii–v", "12254–12259, 12327–12352, 12361–12364", 5, "After Baden they take ship at Ulm. Both return to Vienna wounded. Simplicissimus gives up his command so he can travel with Herzbruder to the baths.", "will"],
        ["Griesbach", "Two errands", "V.iv–v", "12340–12352, 12361–12390", 5, "The bathers have a lodging. He rides to Strassburg for doctors and money. On the second visit to the city he wants a safe way back to his family.", "courier"],
        ["Son’s house", "A visit in another name", "V.v", "12444–12461, 12489–12506", 5, "At Lippstadt he hears that his wife died. Posing as a messenger, he kisses their son for the absent father. It will take him a fortnight to get back to the spa.", "courier"],
      ]],
    ["abroad", "V · The return", "An inheritance and a passage home", blue,
      "A mineral spring and a promised regiment both disappoint him. The eastern stages follow the narrative’s rapid changes of captor. The time abroad applies to the whole absence.", [
        ["The farm", "A second Simplicissimus", "V.viii–x", "12739–12747, 12875–12884, 12922–12931", 5, "His foster father has reappeared. At the Black Forest farm the narrator provides for another boy bearing his name, the baby left at the door with a written claim.", "door"],
        ["Mummelsee", "A way back to the air", "V.xii, xvii", "13173–13185, 13264–13284", 6, "A green stone lets him go down among the sylphs. At the surface he must relinquish it to breathe. He keeps the king’s separate gift for a projected spa.", "plan"],
        ["Muckenloch", "Water in the wrong wood", "V.xviii", "13351–13369, 13389–13408", 6, "Instead of a profitable spring on his farm, he finds himself lying in a pool in the forest. Some of the locals foresee compulsory work on the approach road.", "spring"],
        ["Wismar", "The colonel’s orders", "V.xx", "13494–13504, 13510–13519", 6, "After settling the estate on the foster couple and the child, he follows his colonel into service. Forged letters send them to sea from Wismar for Livonia.", "orders"],
        ["Moscow", "Letters he cannot check", "V.xx–xxi", "13519–13540, 13589–13601", 6, "The colonel interprets new letters as an offer of command. In Moscow his dealings with churchmen arouse suspicion. The narrator begins to fear he will never be allowed to leave.", "orders"],
        ["Astrachan", "A broken promise", "V.xxii", "13767–13776, 13785–13797", 6, "Sent down the Volga to work outside the fortifications, he expects to be allowed home by way of Holland. A night seizure at the mill ends that prospect.", "mill"],
        ["Corea", "A gift between rulers", "V.xxii", "13787–13802", 6, "Beyond the country of the fabulous sheep-plant he is traded for goods and given to the king. He wins release with a display of skill and leaves by Japonia.", "king"],
        ["Macao", "A year with corsairs", "V.xxii", "13801–13809", 6, "The Portuguese have little use for him. Taken by corsairs, he spends a year among the islands before merchants from Alexandria buy him and carry him to Constantinople.", "oars"],
        ["Venice", "A pilgrim’s passport", "V.xxii", "13809–13827", 6, "The Venetians capture his galley in the Levant and free the rowers. At Venice he obtains papers and money for a pilgrimage through Rome and Loretto.", "home"],
        ["Spessart again", "The uncertain ending", "V.xxii–xxiv", "13824–13838, 13897–13907", 6, "He crosses the Saint Gotthard and finds his foster father still keeping the farm. The peasants resist his proposed retreat at the spring. Goodrick places his new solitude in the Spessart.", "spessart"],
      ]],
    ["pilgrim", "VI · German text", "A pilgrimage in the German continuation", "#675134",
      "In German V.24 he resumes his Spessart way of life in another wilderness. The pastor in VI.10 knows him as a hermit near Schapbach. The intervening road is unknown. A plan for Jerusalem becomes an agreement for Portugal. Neither destination is reached.", [
        ["Schapbach", "The hermit asks for papers", "VI.10", "the pastor’s certificate", 7, "Reading the life of Alexius makes him a pilgrim. In Schapbach he asks the pastor for written evidence of his former life as a hermit nearby.", "pass"],
        ["Schaffhausen", "Up the Gutach", "VI.10–13", "up the Gutach and the lodging", 7, "He goes by Villingen towards Switzerland. A host at Schaffhausen finds his list of curious arts. Goodrick prints a selection from that encounter separately in Appendix C.", "list"],
        ["The castle", "A gift he did not accept", "VI.15–17", "the rainy evening and the lined coat", [7, 8], "An answer to a servant’s question wins him shelter in a storm. He refuses help on leaving. A hint from a messenger makes him inspect the lining of his coat for the hidden ducats.", "coat"],
        ["Loretto", "A pilgrimage made possible", "VI.17", "the decision to go to Jerusalem", 8, "He considers taking back the money and even setting up house. Instead he decides that he can now afford to visit Jerusalem and goes first to Loretto.", "coat"],
        ["Rome", "Company for the voyage", "VI.17", "the Genoese pilgrim", 8, "In Rome he meets others bent on seeing the Holy Land. He accompanies a Genoese pilgrim home to seek a Mediterranean passage.", "egypt"],
        ["Alexandria", "An unwelcome landfall", "VI.17", "flight from pirates and the epidemic", 8, "Showing a handful of gold has changed the shipmaster’s mind about this passenger. The fast ship eludes pirates only to arrive at Alexandria during an outbreak of disease.", "egypt"],
        ["Rosseten", "An inland transfer", "VI.17", "the merchants on the Nile", 8, "He leaves the infected port overland with merchants. At Rosseten they take a vessel up the Nile, leaving it near midnight at Old Cairo.", "egypt"],
        ["Cairo", "A guide to the tombs", "VI.17", "the last excursion beyond the Nile", 8, "He cannot afford to wait indefinitely for the Jerusalem road to become safe. After visiting the tombs he begins to lead strangers there. On the last trip raiders seize the group.", "captivity"],
        ["Red Sea", "A man on display", "VI.18", "the audience with the pasha", 8, "Four captors exhibit him for money in settlements on both shores. Representatives of European nations intervene. He regains his coat and freedom in an unnamed trading city.", "captivity"],
        ["Carrack", "A different shrine", "VI.19", "the Portuguese merchant’s bargain", 8, "He substitutes Compostela for Jerusalem and commits his money to the merchant in exchange for shipboard maintenance and repayment in Portugal. Goodrick picks up the voyage as they leave the Red Sea.", "bargain"],
      ]],
  ];
  const drawings = [], titles = {}, settlements = {}, passages = [], routes = [];
  drawings.push(shape([[41, 697], [1359, 697], [1359, 930], [41, 930]], "interior", "#f4e6c8"),
    line([[47, 702], [1353, 702]], 1.2), line([[47, 925], [1353, 925]], 1.2));
  rows.forEach(([prefix, time, name, tint, note, stages], i) => {
    const y = 720 + i * 55, visits = [];
    titles[time] = [129, y + 16, 0, 17, "chamber"];
    if (i) drawings.push(line([[47, y - 18], [1353, y - 18]], 0.5));
    drawings.push(line([[242, y], [1304, y]], 1.1), line([[1296, y - 4], [1304, y], [1296, y + 4]], 1.3));
    stages.forEach(([place, label, chapter, span, index, note, event], j) => {
      const x = 242 + 116 * j;
      settlements[place] = { at: [x, y], offset: [0, 23], major: true, kind: "illustrated" };
      drawings.push(shape(ring(x, y, 5, 5, 12), "interior", tint));
      visits.push({ id: prefix + "/" + place.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""), place,
        label, ...reading(chapter, span, note, index), links: [{ label: "In the telling", hash: "#simplicissimus-timeline?event=" + event }] });
      if (j) passages.push({ from: stages[j - 1][0], to: place, directed: true, via: [[x - 58, y]] });
    });
    routes.push({ name, tint, time, note, refs: refsFor(visits), visits, stops: visits.map(v => v.place) });
  });
  return { drawings, titles, settlements, passages, routes };
}

function island() {
  const log = register();
  const anchors = {
    grave: [351, 514], cleft: [555, 342], garden: [342, 401], clay: [688, 425],
    cut: [804, 379], salt: [922, 530], camp: [774, 601], trees: [673, 664],
    shore: [870, 675], plain: [531, 666], top: [554, 222], spring: [654, 379],
    mouth: [966, 444], hut: [499, 465], cave: [236, 435], ship: [1170, 715],
  };
  const { shore, plain, top, spring, mouth, hut: home, cave: grotto, ship: vessel } = anchors;
  const pins = {
    grave: ["Meron’s grave", [-12, 30]], cleft: ["Cleft", [19, -8]], garden: ["Garden", [9, -54]],
    clay: ["Clay bank", [-12, 32]], cut: ["Fish channel", [17, -22]], salt: ["Salt pans", [15, 19]],
    camp: ["Plum camp", [-12, 34]], trees: ["Inscribed trees", [21, 25]],
    shore: ["Landing", [17, 14]], plain: ["Palm plain", [18, 24]], top: ["Summit", [22, -18]],
    spring: ["Spring", [23, -9]], mouth: ["Brook mouth", [-22, -20]], hut: ["The hut", [-26, 31]],
    cave: ["Cavern", [-24, 34]], ship: ["Cornelissen’s ship", [-25, 55]],
  };
  const settlements = Object.fromEntries(Object.entries(pins).map(([key, [name, offset]]) =>
    [name, { at: anchors[key], offset, major: true, kind: "illustrated" }]));
  const coast = rough([
    [106, 540], [151, 483], [126, 418], [188, 366], [215, 312], [333, 289], [381, 252],
    [440, 213], [462, 115], [541, 92], [599, 64], [716, 100], [764, 165], [831, 142],
    [875, 223], [863, 292], [915, 360], [1000, 382], mouth, [1001, 485], [985, 556],
    [902, 567], [876, 615], shore, [776, 727], [661, 746], [593, 808], [512, 838],
    [420, 786], [389, 716], [302, 702], [244, 638], [130, 635],
  ], { amp: 18, seed: 70, levels: 3 }).map(p => p.map(round));
  const brook = [spring, [706, 387], [749, 442], [805, 437], [858, 464], [926, 460], mouth];
  const brush = [
    [[166, 535], [217, 518], [328, 606], [355, 668], [298, 662], [251, 612], [166, 601]],
    [[683, 149], [718, 174], [743, 205], [801, 187], [845, 259], [842, 322], [716, 274]],
    [[737, 555], [790, 512], [877, 525], [842, 610], [796, 644], [763, 625]],
    [[445, 747], [515, 718], [596, 744], [530, 797], [462, 779]],
  ];
  // The extra courses are the castaways’ cut and brine trenches (A xxii).
  // The crest, spur and cave rock all belong to the same northern mountain.
  const land = {
    coast: [coast], forests: brush.map(p => wood(p)),
    rivers: [brook, [[706, 387], [747, 371], anchors.cut, [858, 403], [887, 438], [926, 460]]],
    ridges: [
      [[458, 166], [482, 128], [542, 118], [592, 101], [624, 128]],
      [[588, 166], [634, 178], [674, 227], [686, 277]],
      [[449, 263], [399, 285], [344, 296], [302, 315], [243, 349]],
      [[497, 281], [508, 328], [494, 349], [531, 372]],
    ],
    roads: [
      { kind: "track", name: "Cavern footpath", minZoom: 1, points: [home, [416, 447], [353, 423], grotto] },
      { kind: "track", name: "Along the brook", minZoom: 1, points: [spring, [701, 402], [745, 455], [814, 448], [863, 478], mouth] },
      { kind: "canal", name: "Intake", points: [[987, 530], anchors.salt, [893, 530]] },
      { kind: "canal", name: "Salt trenches", points: [[944, 530], [944, 506], [897, 506], [897, 517], [930, 517], anchors.salt] },
    ],
  };
  const cross = (x, y) => grave(x, y, { kind: "cross", scale: 3.8, tint: "#763c26" });
  const rocks = group(...[[-111, 77, 104, 65], [103, 93, 113, 103], [-54, 38, 139, 110], [12, 51, 137, 116],
    [37, 93, 173, 81], [-54, 111, 107, 64], [111, 139, 92, 68]].map(([dx, dy, w, h], seed) =>
    rock(top[0] + dx, top[1] + dy, { w, h, seed, tint: "#a89b7f" })));
  const palms = [[-121, -52, 61], [31, -21, 77], [-72, 21, 84], [120, -53, 58], [-29, -12, 63],
    [-113, 9, 51], [81, -17, 46]].map(([dx, dy, h]) => tree(plain[0] + dx, plain[1] + dy, { kind: "palm", h }));
  const scene = group(
    // A planting grid, a jar built of coils and a shadowed rock seam.
    times(4, i => {
      const x = 309 + i * 21;
      return group(shape([[x, 401], [x + 8, 366], [x + 23, 366], [x + 15, 401]], "interior", "#b78257"),
        times(3, j => shape(ring(x + 10 + j * 2, 395 - j * 11, 6, 4, 7), "interior", "#70804d")));
    }),
    grave(...anchors.grave, { scale: 2.8, tint: "#a1987c" }),
    shape([[673, 399], [703, 399], [710, 412], [705, 427], [671, 427], [666, 412]], "interior", "#bc6d41"),
    shape(ring(688, 399, 15, 4), "interior", "#653b2c"),
    times(3, i => line([[670, 407 + 6 * i], [689, 410 + 6 * i], [705, 407 + 6 * i]], 1.2)),
    tree(...anchors.trees, { kind: "palm", h: 71 }),
    tree(...anchors.camp, { h: 65 }),
    [[763, 560], [780, 560], [771, 552], [768, 571], [782, 574]].map(([x, y]) =>
      shape(ring(x, y, 4, 5, 9), "interior", "#6f4266")),
    times(3, i => line([[664, 633 + i * 5], [679, 631 + i * 5]], 1.4)),
    rocks, line([[538, 267], [563, 303], [551, 316], anchors.cleft], 3.2),
    times(4, i => shape(ring(535 + i * 7, 332 - i, 4, 3, 9), "metal", "#f4ce61")),
    cross(top[0] - 66, top[1] - 59), cross(top[0] + 1, top[1] - 61),
    cross(shore[0] - 12, shore[1] - 12), palms,
    [[305, 250], [418, 135], [752, 103]].map(([x, y]) => bird(x, y, { scale: 2.2 })),
    cave(...grotto, { w: 130, h: 72, tint: "#343331" }),
    times(11, i => shape(ring(grotto[0] + 39 * Math.cos(i * 2.4), grotto[1] - 24 + 15 * Math.sin(i * 1.8), 2.6), "glass", "#f8d560")),
    hut(...home, { scale: 3.7, thatch: "#b87c3c" }),
    person(home[0] + 79, home[1], { scale: 3.7, tint: green, hat: "hood", dress: "robe" }),
    leaves(home[0] - 14, home[1] + 13, 0.37),
    gift(1167, 218),
    ship(...vessel, { scale: 2.5, tint: blue }), leaves(vessel[0] + 49, vessel[1] - 53, 0.49),
    Object.values(anchors).map(p => shape(ring(...p, 6), "interior", "#fff9dd")),
  );
  const titles = {
    "Appendix B · Synopsis": [1167, 63, 0, 19, "chamber"],
    "He entrusts the book": [1167, 432, 0, 21, "chamber"],
    "to Cornelissen": [1167, 463, 0, 25, "warning"],
    "The hermit stays": [534, 542, 0, 22, "warning"],
    "His history sails": [1170, 839, 0, 34, "warning"],
    "Their lights go out": [123, 320, 0, 18, "chamber"],
    "His fireflies shine": [123, 351, 0, 19, "chamber"],
    "Appendix A · By firefly light": [500, 872, 0, 17, "chamber"],
    "He writes his life on palm leaves": [500, 911, 0, 21, "warning"],
    "Fresh water runs east": [778, 502, 0, 16, "river"],
  };
  const visits = (prefix, rows) => rows.map(([id, key, label, chapter, span, note, event]) => ({
    id: prefix + "/" + id, place: pins[key][0], label, ...cite(chapter, span, note),
    ...(event && { links: [{ label: "In the telling", hash: "#simplicissimus-timeline?event=" + event }] }),
  }));
  const a = "Appendix A · xix", b = "Appendix B · English synopsis";
  const first = visits("ashore", [
    ["land", "shore", "From a broken ship", a, "13951–13997", "Simplicissimus and the carpenter drift on a timber. At daybreak they wade ashore. The ship’s company could only guess at Madagascar before the storm.", "wreck"],
    ["palms", "plain", "A tree for wine", a, "13999–14016", "The men push through bushes. On the plain they hang their clothes out to dry and the carpenter cuts into a palm for its wine."],
    ["lookout", "top", "Sea on every side", a, "14018–14035", "From a mountain to the north, between the plain and the sea, they discover they are on an island. They find eggs here and take some down with them."],
    ["water", "spring", "A place to live", a, "14034–14043, 14054–14060", "A spring on the slope flows east to the sea. They choose it for their home. A way to kindle a fire would be worth all the carpenter’s ducats."],
    ["fish", "mouth", "Into fresh water", "Appendix A · xx", "14069–14084", "After a night’s sleep they follow the water to its mouth. Fish crowd into the stream from the sea."],
    ["chest", "shore", "A woman on a chest", "Appendix A · xx–xxi", "14086–14098, 14267–14279", "Walking the shore they see a woman clinging to a chest. The carpenter later sets a cross at their common landing and two on the summit.", "crosses"],
    ["house", "hut", "From chest to table", "Appendix A · xx, xxiii", "14125–14133, 14147–14153, 14452–14456", "They drag the chest home. By supper it serves as their table. The narrator later locates his hut under a spur, near the spring."],
  ]);
  const second = visits("visitors", [
    ["theft", "hut", "The crew plunder", b, "14559–14569", "Short of fresh water, the ship finds the island. Cornelissen only learns later what his men have done to the dwelling.", "theft"],
    ["refusal", "cave", "The first refusal", b, "14566–14578", "The captain and his companions follow the sailors into the cavern. Their lights go out. The hermit refuses a passage to Europe and shows himself by the light of glow-worms.", "refusal"],
    ["gift", "hut", "The book changes hands", b, "14578–14582", "At his ruined hut the hermit tells of the theft of book and ducats. " + leave, "gift"],
    ["sail", "ship", "Without the author", b, "14581–14585", stay + " The synopsis names no later port for the manuscript.", "sail"],
  ]);
  function journey(name, tint, time, note, stops) {
    return { name, tint, time, note, major: true, refs: refsFor(stops), visits: stops, stops: stops.map(v => v.place) };
  }
  const extra = [
    ["compact", "The carpenter’s bargain", russet, "Appendix A · xx–xxi",
      "The cook’s apparent offer of security turns the two men against one another. Simplicissimus tells the private part of the story only because Meron later confesses.", [
        ["rescue", "shore", "A voice Meron knows", "xx", "14095–14111", "The revived stranger speaks Portuguese and recognizes the carpenter. He thinks she served a passenger from Macao. Everything that follows unsettles that identification."],
        ["meal", "hut", "A chestful of promises", "xx", "14112–14132", "Porcelain, clothes and weapons seem to solve their household problems. She helps spread the contents to dry while the companions divide the work of finding supper."],
        ["wine", "plain", "Meron goes for wine", "xx", "14129–14134, 14155–14166", "Simplicissimus goes up for eggs. His account sends the carpenter for palm wine and then recalls a conversation about marriage during the absence. Its exact site goes unrecorded."],
        ["clay", "clay", "A future in earthenware", "xx", "14191–14208", "Once Meron has agreed to kill his friend, she shows him clay near their dwelling. From it she promises vessels for a new household. The pin groups this clay with the later find by the brook."],
        ["grace", "hut", "Grace before supper", "xx–xxi", "14209–14214, 14236–14249", "The sign of the cross over supper makes the woman and the entire chest vanish. Meron faints. Only after he revives does his companion learn about the axe.", "grace"],
      ]],
    ["atonement", "Meron’s penance", "#71512b", "Appendix A · xix–xxi",
      "Two climbs separate a promise from its repair. The gathering of eggs on the second climb is told before the narrator discloses what was happening in his absence.", [
        ["pledge", "top", "An oath between prisoners", "xix", "14018–14029", "Seeing only sea from the summit, the men abandon hope of meeting anyone else and promise one another lifelong fidelity."],
        ["shelter", "spring", "The first division of labour", "xix", "14034–14043, 14054–14060", "They choose a home at the spring. Simplicissimus makes fire and cooks the birds while the carpenter brings wood and builds a shelter."],
        ["eggs", "top", "A solitary prayer", "xx", "14131–14150", "Back on the mountain for eggs, Simplicissimus prays that the two may put their gifts to good use. He does not yet know how close Meron is to breaking their oath."],
        ["confession", "hut", "The carpenter asks for work", "xxi", "14241–14255, 14264–14274", "After his confession he still wants a penance. His friend suggests using the axe meant for the killing to make a cross.", "penance"],
        ["one", "shore", "A mark against another landing", "xxi", "14267–14279", "They raise a cross at the spot where all three castaways came to land. The narrator means it to keep the tempter from returning."],
        ["two", "top", "Two names on the height", "xxi", "14273–14285", "Meron adds two crosses at the high point. The inscription names the Lisbon carpenter and credits his German friend with help and advice.", "crosses"],
      ]],
    ["works", "The works along the brook", green, "Appendix A · xxii",
      "Follow the list of tasks in the order he numbers them. The shoreline trenches and garden are placed for comparison. No distances between works survive.", [
        ["dig", "top", "Tools for the crosses", "xxii", "14323–14326", "Meron makes shovels and mattocks from exceptionally hard black wood. Their first task in this retrospective list is digging holes for the crosses."],
        ["salt", "salt", "An Egyptian memory", "xxii", "14326–14329, 14344–14349", "He remembers salt production at Alexandria. The companions lead seawater into trenches and wait. The success of this experiment comes later in the account.", "salt"],
        ["beds", "garden", "A task against idleness", "xxii", "14328–14331", "Their third undertaking is a garden. Plenty of wild food leaves them with the problem of finding useful work. The same beds stand for the later hermit’s planting."],
        ["catch", "cut", "A channel they can switch", "xxii", "14330–14334", "They dig a second course for the brook. By turning the water into it they can gather crayfish and fish from the exposed bed without getting wet."],
        ["pots", "clay", "Pots without a wheel", "xxii", "14333–14343", "The fifth discovery is clay beside the stream. The men build vessels out of coils and fire them successfully. Their own pots take the place of the lost porcelain."],
        ["ferment", "plain", "The cost of abundance", "xxii", "14351–14362, 14397–14404", "The great pots give Meron an ample supply of fermented wine. He defends frequent tapping as a kindness to the tree. Simplicissimus blames his death on the drinking.", "meron"],
      ]],
    ["money", "A dead man’s deposit", "#65507a", "Appendix A · xxii–xxiii",
      "The ducats have two hiding places. Only the first is described precisely. The site of the later deposit near the hut is a reading of the plunder in Appendix B.", [
        ["epitaph", "grave", "A voice for the dead man", "xxii", "14401–14416", "Simplicissimus buries Meron. His epitaph lets the carpenter tell how he escaped the sea and the devil but finally succumbed to palm wine. The grave site is conjectural.", "meron"],
        ["noise", "hut", "Less than a week alone", "xxiii", "14436–14456", "The survivor first takes the strange noises for a fresh attack by the devil. Preparing for a confrontation, he steps outside the hut under the spur."],
        ["ghost", "cleft", "The useless fare", "xxiii", "14456–14473", "At the rock he sees Meron’s fingers working at a crack. The dead man explains how much he counted on this money to take him home and asks that it be taken out.", "coins"],
        ["labour", "garden", "A substitute for books", "xxiii", "14481–14502, 14509–14515", "He combats his own thoughts with planting. Unable to find the devotional books he longs for, he reads the garden itself as a reminder of Gethsemane and the Resurrection.", "garden"],
        ["leaves", "hut", "A new use for the coins", "xxiii", "14517–14538", "He lays the history beside Meron’s money. A future finder may now learn who lived here. The writer cannot know whether he will be alive to meet that reader.", "deposit"],
      ]],
  ].map(([prefix, name, tint, time, note, stops]) => {
    const items = visits(prefix, stops.map(([id, key, label, n, ...rest]) => [id, key, label, "Appendix A · " + n, ...rest]));
    items.forEach(v => v.refs = [...refs, v.locator.startsWith("Appendix A · xxii") ? 10 : 9]);
    return journey(name, tint, time, note, items);
  });
  const landing = [
    ["anchor", "ship", "A sandy anchorage", "24", "the boat of eight", "The northern rock seems inaccessible until the captain spots the pair of crosses. He sails around, anchors in ten fathoms and sends eight men ashore. The anchorage is schematic."],
    ["trees", "trees", "The chaplain takes notes", "24", "writing on the smooth bark", "Boatloads follow when the scouts report fresh water. The captain and the chaplain find words in several languages cut into trees. The chaplain copies some as they walk."],
    ["grave", "grave", "A companion remembered", "24", "the tomb and the third cross", "They find the grave mentioned in the island history. The letter brings an independent observer to the monument whose words the survivor quoted."],
    ["cross", "shore", "Kreuz-Insel", "24", "the crew’s name for the island", "The crosses cut into trees and the one on the shore suggest a name for the island. The place was absent from their charts when they sighted it."],
    ["cave", "cave", "Five conditions in the dark", "25–26", "the officers’ search and the fifth promise", "After the sailors fail, the officers enter. To secure a guide out, they promise among other things never to reveal the site, even by map. The hermit gives each a luminous beetle.", "pact"],
    ["hut", "hut", "The leaves could be replaced", "26", "on reaching the plundered dwelling", "The hermit says he could make another book if the men spare his life and leave him palms. He urges them on to help the crew."],
    ["cure", "camp", "Under the plum trees", "26–27", "the gunner and the chaplain’s sermon", "The gunner regains his senses after eating kernels. A trumpet gathers the scattered men. After the sermon the thief lays down book and coins. The meeting place is inferred from the camp.", "alms"],
    ["home", "ship", "Six days ashore", "27", "departure for St Helena", "The vessel takes on water and leaves on the seventh day. Cornelissen reports a meeting with fleet ships at St Helena and a safe arrival in Holland.", "holland"],
  ].map(([id, key, label, n, scene, note, event]) => ({
    id: "captain/" + id, place: pins[key][0], label, ...reading("VI." + n, scene, note, n === "24" ? 11 : 12),
    ...(event && { links: [{ label: "In the German account", hash: "#simplicissimus-timeline?event=" + event }] }),
  }));
  landing[4].refs = [11, 12];
  extra.push(journey("Cornelissen and the chaplain", blue, "German Continuatio · 24–27",
    "The captain describes the signs they read and the men they save. He asks about the hermit’s past. The answer is the very book that accompanies this letter.", landing));
  const passages = [
    ["hut", "plain", [[544, 578]]],
    ["plain", "clay", [[612, 609], [694, 525]]],
    ["clay", "hut", [[608, 459]]],
    ["top", "spring", [[596, 308]]],
    ["top", "hut", [[477, 311], [446, 399]]],
    ["shore", "top", [[754, 601], [682, 511], [592, 385]]],
    ["top", "salt", [[739, 325], [857, 439]]],
    ["salt", "garden", [[759, 536], [588, 507], [409, 462]]],
    ["garden", "cut", [[419, 358], [634, 401], [738, 381]]],
    ["cut", "clay", [[749, 407]]],
    ["grave", "hut", [[399, 488]]],
    ["hut", "cleft", [[569, 395]]],
    ["cleft", "garden", [[448, 346]]],
    ["garden", "hut", [[415, 422]]],
    ["ship", "trees", [[1004, 721], [802, 678]]],
    ["trees", "grave", [[556, 656], [422, 558]]],
    ["grave", "shore", [[490, 559], [725, 614]]],
    ["shore", "cave", [[659, 572], [460, 478], [353, 423]]],
    ["hut", "camp", [[670, 525]]],
    ["camp", "ship", [[868, 657], [1004, 695]]],
    ["shore", "plain", [[769, 690], [679, 676]]],
    ["plain", "top", [[419, 574], [367, 466], [393, 345], [479, 286]]],
    ["spring", "mouth", [[701, 402], [745, 455], [814, 448], [863, 478]]],
    ["mouth", "shore", [[976, 523], [894, 575]]],
    ["shore", "hut", [[740, 599], [640, 499]]],
    ["hut", "cave", [[353, 423]]],
    ["hut", "ship", "Appendix B, lines 14581–14585. The synopsis moves from the gifts at the hut to departure without giving a path to the ship."],
  ].map(([from, to, path]) => ({ from: pins[from][0], to: pins[to][0],
    ...(typeof path === "string" ? { directed: true, break: path } : { ...(![from, to].includes("ship") && { mode: "land" }), via: path }) }));
  // Compress the picture vertically to leave room for the route register.
  const fit = ([x, y]) => [x, round(y * 0.74)];
  for (const [k, p] of Object.entries(anchors)) settlements[pins[k][0]].at = anchors[k] = fit(p);
  for (const key of ["coast", "rivers", "ridges", "forests"]) land[key] = land[key].map(row => row.map(fit));
  for (const road of land.roads) road.points = road.points.map(fit);
  for (const p of passages) if (p.via) p.via = p.via.map(fit);
  for (const s of [...scene.structures, ...scene.lines]) s.points = s.points.map(fit);
  for (const value of Object.values(titles)) value[1] = fit(value)[1];
  Object.assign(titles, log.titles);
  Object.assign(settlements, log.settlements);
  const limits = early + " The island has no secure position. Its coast, paths, cavern site, ship, garden, grave and the pictured handover are conjectural. The register gives selected places in narrative order only. VI.26 forbids a chart of the island. Cornelissen’s German letter supplies details the English synopsis omits.";
  return {
    name: "The book at sea", anchors, land, scene: group(scene, log.drawings), passages: [...passages, ...log.passages],
    geography: { chart: "land", climate: "none", sources: narrative, allEstimated: true, cartouche: [210, 79], compass: [127, 582] },
    note: "The hermit and Simon Meron find a spring. The captain’s men come looking for water and leave with a history. The northern height and eastward brook follow Appendix A xix. The three crosses and writing light come from xxi. The leaves mark successive moments in A xxiii and B. The four rows below the island trace the earlier voyages in reading order. " + limits,
    places: { settlements, titles, regions: { "The hermitage": [60, 27, 962, 643], "The gift": [962, 17, 424, 335], "Before the wreck": [32, 691, 1336, 248] } },
    books: book(limits, [
      journey("The two castaways", green, "Appendix A · xix–xx", "From the landing to the summit and back to the same shore. Simon Meron makes the hut a home.", first),
      journey("The visitors", blue, "Appendix B · English synopsis", "The men plunder the hut. Their captain goes into the cave and comes out with the hermit. Only the captain carries the manuscript away.", second),
      ...extra, ...log.routes,
    ]),
  };
}

function draw(id, build) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = build();
  const { spec } = writeSheet(dir, { id, title, companion, sources, category: "Literary & historical",
    author: "Hans Jakob Christoph von Grimmelshausen", preview: [0, 0, 1400, 960], ...sheet });
  if (anchors) {
    const keys = new Map(Object.entries(anchors).map(([k, p]) => [p, k]));
    for (const v of Object.values(sheet.places.settlements)) v.at = keys.get(v.at) || v.at;
    const bind = p => Object.keys(anchors).find(k => anchors[k][0] === p[0] && anchors[k][1] === p[1]) || p;
    for (const layer of ["coast", "rivers"]) sheet.land[layer] = sheet.land[layer].map(l => l.map(bind));
    writeJSON(path.join(dir, "land.json"), sheet.land);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec);
  const limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
draw(companion, island);

// Events follow the episodes. Set Appendix C back into the pilgrimage and
// compare Appendix B with the full German letter. Neither gap measures time.
function timeline() {
  const tracks = [
    ["writer", "Simplicissimus", "The man", green],
    ["text", "The writing", "Mark and material", russet],
    ["others", "Other hands", "Carrier or reader", blue],
    ["road", "On the road", "Captivity and release", "#3c6870"],
    ["family", "Households", "Heirs and friends", "#65507a"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const rows = [
    ["books", "Books I–V", [
      ["job", "writer", "A woodcut of Job", "I.x", "1932–1952", "The boy sees the hermit’s lips move over the Bible. Left alone with the picture, he thinks its figures can answer him."],
      ["bark", "text", "Birchbark", "I.x", "1956–1977", "His teacher points to the marks that make speech possible. He sets out the alphabet on bark. By imitating print the boy comes to write better than his teacher."],
      ["roll", "others", "The governor", "II.iv", "4121–4136", "At Hanau the governor adds Simplicissimus as a surname on the muster roll. The hermit has already used the name (I.ix, lines 1912–1916)."],
      ["packets", "text", "Letters in duplicate", "IV.ii", "9824–9838", "From Paris he sends two copies of a packet for Lippstadt. Canard takes one and the post the other. The family letters go inside the commandant’s."],
      ["courier", "writer", "His own messenger", "V.v", "12392–12398, 12444–12460, 12498–12503", "He carries letters to Lippstadt in disguise and asks to kiss his son on behalf of the absent father. Schönstein keeps the secret."],
      ["notary", "others", "A notary", "V.viii–ix", "12832–12847, 12856–12865", "Only now does he identify his first teacher as his father. He collects the baptismal record and the priest’s testimony. A notary writes his life down from what others can tell of it.", "revelation"],
      ["spessart", "writer", "The first ending", "V.xxiv", "13888–13909", "Denied his choice of a spring, he withdraws to the Spessart. He wonders whether he can persevere there as his father did."],
    ]],
    ["isle", "Appendix A · His account", [
      ["wreck", "writer", "After the wreck", "Appendix A · xix", "13938–13939, 13951–13996", "The continuation opens here at sea. Wrecked on a reef, he and the carpenter reach an island by clinging to a timber."],
      ["crosses", "text", "Three crosses", "Appendix A · xxi", "14267–14285", "The inscription names Simon Meron of Lisbon and Simplicius Simplicissimus. They raise one cross at the shore and two on the height."],
      ["notches", "writer", "Sundays marked", "Appendix A · xxi", "14287–14293", "Lacking ink and paper, he cuts a daily notch into a post. Sunday gets a cross."],
      ["light", "text", "Living light", "Appendix A · xxi", "14295–14313", "The narrator looks ahead to the book he says he wrote mostly by firefly light. He attributes the insects to rotting wood without identifying a species."],
      ["meron", "others", "Simon Meron dies", "Appendix A · xxii", "14397–14418", "The writer buries his comrade and gives him an epitaph. He takes up a hermit’s life again.", "death"],
      ["coins", "writer", "Coins in a cleft", "Appendix A · xxiii", "14452–14473", "He tells of Meron’s ghost, who reveals where he hid his ducats in hope of a passage home. The hermit takes them from the rock."],
      ["ink", "text", "Ink and palm leaves", "Appendix A · xxiii", "14517–14526", "He mixes Brazil juice with lemon juice to write prayers. Looking back on his misdeeds he begins a history."],
      ["deposit", "text", "Beside the ducats", "Appendix A · xxiii", "14526–14530", "He puts the history with Meron’s money for whoever may come upon it on the island."],
      ["finder", "others", "An unknown reader", "Appendix A · xxiii", "14530–14545", "The writer imagines a reader before or after his death. He asks for indulgence over the language his adventures demand."],
    ]],
    ["report", "Appendix B · Synopsis", [
      ["theft", "others", "Plunder", "Appendix B", "14553–14569", "The English synopsis turns to Cornelissen’s account. The captain learns after the fact that his men plundered the dwelling."],
      ["refusal", "writer", "First refusal", "Appendix B", "14570–14578", "The officers’ lights fail in the cave. Offered passage to Europe, he declines. The hermit appears by the light of glow-worms."],
      ["loss", "text", "Theft disclosed", "Appendix B", "14578–14580", "Back at the hut the hermit reports the loss of both book and ducats."],
      ["recovery", "text", "Recovered", "Appendix B", "14579–14581", "The hermit gets his history back. The English synopsis supplies no corresponding recovery of the coins."],
      ["gift", "others", "Cornelissen", "Appendix B", "14580–14582", leave, "convergence"],
      ["again", "writer", "Second refusal", "Appendix B", "14581–14585", "He turns down the return to Europe again. The men rebuild his hut and leave supplies."],
      ["sail", "others", "The visitors sail", "Appendix B", "14582–14585", stay + " The book’s last named custodian is Cornelissen.", "divergence"],
    ]],
  ];
  // Insert by event id to keep cross-sheet references independent of row
  // numbers. Separate sections compare the translation with the Continuatio.
  const editions = [...narrative,
    german + "Kap. 1–9 · temptations, the dream of Julus and Avarus, and the inscription by Baldanders",
    goodrick + "Appendix C, Continuatio xiii · the host and the lost catalogue, lines 14601–14697",
    "Grimmelshausen, Simplicissimus Teutsch, German IV.4–5 · the note delivered at Canard’s and the return in the closed coach",
    "Grimmelshausen, Simplicissimus Teutsch, German V.13–16, 19 · the audience below the lake and plans for a common household",
  ];
  const before = (target, ...additions) => {
    const section = rows.find(([, , entries]) => entries.some(e => e[0] === target))[2];
    section.splice(section.findIndex(e => e[0] === target), 0, ...additions);
  };
  before("job",
    ["raid", "family", "The farm emptied", "I.iii–iv", "1409–1418, 1503–1509", "The boy expects his parents to welcome the riders who are driving the sheep home. They have fled with Ursula. An injured servant urges him to escape.", "divergence", 2],
    ["name", "others", "A name in the woods", "I.viii–ix", "1707–1712, 1912–1919", "He knows how people summon him but cannot give his name. The hermit calls him Simplicissimus. They build him a little hut.", "milestone", 2]);
  before("roll",
    ["burial", "family", "The teacher buried", "I.xi–xiii", "1986–1990, 2155–2162, 2171–2183", "The boy stays in the forest after the hermit’s death. Summer discipline falters in winter. Curiosity about the world brings him back to the question of leaving.", "death", 2],
    ["guard", "road", "Hanau guardroom", "I.xix, xxiii", "2674–2679, 3063–3071", "Taken into custody on arrival, he later gains the governor’s protection through his teacher. The governor remembers the fate of the missing, pregnant wife.", "milestone", 2]);
  before("packets",
    ["calf", "writer", "The calfskin suit", "II.vi", "4293–4306", "He wakes in a goose pen dressed in calfskins, with ass’s ears attached to a cowl. He laughs at the part the household has devised and decides to play it to the full.", "milestone", 2],
    ["troopers", "road", "The Croats ride", "II.xiv–xv", "5135–5150, 5159–5168", "The raiders decide the fool will amuse their colonel. They leave Hanau’s pursuit behind and dispose of their spoils at Büdingen before riding through the forest.", "milestone", 2],
    ["camp", "others", "A doubtful tale", "II.xviii–xix", "5492–5499, 5518–5536", "The story of a flight with witches brings him to the camp before Magdeburg. Recognition as the calf of Hanau lends him a history the soldiers can believe.", "milestone", 2],
    ["loan", "family", "A hundred ducats", "II.xxiii", "5973–5989, 5990–6006", "Accused through Oliver’s device, young Herzbruder needs money to leave his regiment. The fool cuts open an ear of his costume and refuses a written acknowledgment for the money.", "milestone", 2],
    ["forecast", "text", "Two predictions", "II.xxiv", "6045–6054", "Old Herzbruder says that Simplicissimus will kill Oliver’s killer. To the narrator himself he gives a warning about water. The narrator remembers the predictions after the events.", "milestone", 2],
    ["rescue", "road", "Wittstock", "II.xxvii–xxviii", "6435–6450, 6459–6468", "Young Herzbruder rides up to the provost and has the prisoner freed. Pursuing his advantage too far, the rescuer is captured in turn. His friend becomes a horse-boy.", "battle", 2],
    ["double", "others", "Two huntsmen", "II.xxx and III.ii", "6696–6704, 7141–7163", "A man at Wesel wears the Soest huntsman’s colours and uses his name while committing crimes. The original challenges his double and resolves to burn his own green livery in public.", "milestone", 3],
    ["fold", "writer", "A staged duel", "III.ii", "7218–7237, 7248–7257", "Two swords and two men dressed as devils settle the quarrel at a sheepfold. The impostor disappears. His companion spreads a terrifying new story about the real huntsman.", "milestone", 3],
    ["cellar", "road", "The ruined cellar", "III.xii", "8238–8263, 8273–8296", "His horse balks at a corner of the ruin. The rider notices a patch of different masonry and takes the animal’s terror as a clue. Beyond it he finds a hoard.", "discovery", 3],
    ["terms", "text", "Terms in duplicate", "III.xiv–xv", "8538–8555, 8681–8698, 14759–14760", "Captured near his own garrison, he signs two copies of an agreement. He will abstain from fighting the Swedes and Hessians for six months and help defend the fortress. Goodrick identifies it as Lippstadt.", "milestone", 3],
    ["marriage", "family", "Married in bed", "III.xxi–xxii", "9314–9334, 9369–9375", "The colonel demands an immediate wedding. The priest marries the couple sitting up in bed. The new husband has to enlist his brother-in-law to arrange a wedding supper.", "convergence", 3],
    ["credit", "others", "Jupiter’s news", "III.xxiii", "9454–9465, 9485–9491", "He goes to collect his property. Jupiter tells him the merchant has fled. The chapter heading warns that the narrator uses Cologne as a convenient name for the town.", "milestone", 3],
    ["post", "road", "Postilion to Paris", "IV.i", "9731–9751", "A ride he accepts as a postilion brings him into Paris. Arrest the next day gives him urgent reason to explain his absence to the people at Lippstadt.", "milestone", 4]);
  before("courier",
    ["orpheus", "writer", "Orpheus", "IV.iii", "9928–9944", "Singing in French, the huntsman plays Orpheus mourning Eurydice. His success in another man’s part wins him a Paris audience while his own wife waits.", "milestone", 4],
    ["coach", "others", "A closed coach", "IV.iii · editor’s note", "10007–10014", "Goodrick cuts German IV.4–5. In those chapters a note comes to Canard’s lodger. Eight days in a secret household end with a blindfolded ride home and payment of two hundred pistoles.", "milestone", 15],
    ["flight", "text", "A false dateline", "IV.iv", "10030–10064, 10091–10101", "He dates his farewell to Canard from Maestricht to suggest a return by Cologne. Two nights out of Paris he falls ill. The officers who agreed to take him along abandon him.", "milestone", 4],
    ["bill", "writer", "The printed bill", "IV.vi", "10184–10198", "He pays for a French handbill to lend authority to his medicines. He reckons on selling his way to Alsace and boarding a Rhine boat with the merchants.", "milestone", 4],
    ["draft", "road", "A forced recruit", "IV.vii", "10282–10311", "A guide calls him a doctor when troops seize him. His captors at Philippsburg offer military service as the only way out of continued confinement.", "milestone", 4],
    ["rhine", "writer", "The tree in the Rhine", "IV.viii", "10393–10415, 10434–10468", "Swept into the Rhine, he holds on to a tree until a boat appears. He reaches Strassburg under yet another borrowed identity, that of an organist.", "milestone", 4],
    ["oliver", "others", "Oliver’s gold", "IV.xii–xiii, xxii", "10825–10842, 10891–10907, 11689–11701, 11727–11745", "A pass out of the siege of Breisach leads to an encounter with Oliver. The reluctant partners share their spoils. In a sudden fight Simplicissimus kills the man who kills Oliver and takes the dead robber’s gold.", "death", 4],
    ["inn", "family", "An old friend", "IV.xxiii–xxiv", "11834–11861, 11874–11895", "A beggar at the Villingen inn asks for food for Herzbruder’s sake. The request identifies him. Oliver’s spoils now pay for the care of the man Oliver had disgraced.", "revelation", 4],
    ["vow", "road", "A vow on foot", "V.i–ii", "11982–11999, 12058–12078, 12139–12165", "Herzbruder refuses the offer of horses. The narrator softens the peas in his shoes to keep up. At Einsiedeln he confesses under the pressure of fear and stays a fortnight.", "milestone", 5],
    ["will", "text", "Herzbruder’s will", "V.iv", "12327–12352", "Defeat sends the wounded friends back to Vienna. Simplicissimus gives up his company to accompany the patient to Griesbach. Herzbruder makes him his heir.", "milestone", 5],
    ["adoption", "family", "The adopted boy", "V.v", "12448–12454, 12461–12484", "His wife’s sister tells the supposed messenger that she and her husband have adopted the child and recovered the money at Cologne. They say they would refuse even the father a claim to the boy.", "milestone", 5]);
  before("notary",
    ["lossfriend", "others", "Herzbruder dies", "V.vi–vii", "12514–12526, 12605–12623", "The patient has deteriorated during the courier’s absence. He confirms his will before dying. Simplicissimus buries him and seeks relief from mourning alone among the trees.", "death", 5],
    ["second", "family", "A second wife", "V.vii–viii", "12676–12690, 12715–12725", "The thought of farming in a country spared the worst of the war takes hold. A peasant girl accepts his proposal. Disorder in the new household follows close upon the wedding.", "milestone", 5],
    ["birth", "text", "Melchior’s story", "V.viii", "12739–12747, 12813–12838", "The foster father describes how Susanna Ramsay asked him to arrange baptism. Her boy received the godfather’s name, Melchior, and the surname Sternfels. She died before the couple could find a priest.", "revelation", 5]);
  before("spessart",
    ["door", "family", "A child at the door", "V.ix–x", "12875–12884, 12903–12911, 12922–12931", "The wife and the maid give birth and a third infant arrives with a written claim of paternity. After his second wife dies he names the doorstep child heir and gives the foster couple charge of his farm.", "birth", 5],
    ["lake", "road", "Below the lake", "V.xii · editorial bridge", "13173–13185, 13211–13216", "A green stone lets him breathe under water. Where Goodrick summarizes four chapters, German V.13–16 gives the prince’s account of springs, the king’s interrogation and an excursion into the sea.", "milestone", 16],
    ["plan", "text", "An imaginary plan", "V.xvii", "13250–13284", "On his way up from Mummelsee he imagines paying physicians to praise a new spa in print. A plate would show the farm and a ground plan. He even imagines bringing the children from Lippstadt.", "milestone", 6],
    ["spring", "others", "A road nobody wants", "V.xviii", "13351–13369, 13389–13408", "He discovers the mineral water pooling under him at Muckenloch. The locals argue about keeping the spring. Its fame could oblige them to build a road, while an innkeeper takes the profits.", "milestone", 6],
    ["common", "writer", "A shared farm", "V.xix · editor’s note", "13444–13445", "The English note gives only the subject. In German V.19 the reader of accounts about Hungarian Anabaptists would give his farm to such a community. His foster father doubts he could gather the members.", "milestone", 16],
    ["orders", "text", "Forged orders", "V.xx", "13494–13504, 13510–13540", "The foster couple receive the estate with remainder to the child left at the door. A colonel uses forged letters to draw the narrator to Livonia and interprets more letters as promises of commands in Moscow.", "milestone", 6],
    ["mill", "road", "Down the Volga", "V.xxi–xxii", "13589–13601, 13767–13789", "Fear of detention in Moscow gives way to hopes of release through Holland. Instead, the assignment to Astrachan ends in capture at a mill outside the walls.", "milestone", 6],
    ["king", "others", "A royal present", "V.xxii", "13787–13802", "In a country where he claims to have eaten the sheep-plant, his captors trade him away. The King of Corea receives him as a gift and grants him freedom after a demonstration of skill.", "milestone", 6],
    ["oars", "writer", "The galley bench", "V.xxii", "13801–13816", "He reaches Macao by way of Japonia. Corsairs seize him and a year passes among islands before his sale to merchants. From Constantinople he goes to the oar until a Venetian victory frees him.", "milestone", 6],
    ["home", "family", "The farm kept safe", "V.xxii", "13815–13838", "Venice, Rome, Loretto and the Saint Gotthard bring him back to his foster father. Over three years have passed and the peace treaty has intervened. Dad manages the farm while the traveller reads.", "milestone", 6],
    ["oracle", "text", "The oracle", "V.xxiii", "13847–13861, 13878–13883", "A command to know himself makes the traveller review the uses he has made of his years. Writings by the Franciscan whom Goodrick calls Quevara reach him in the midst of this reckoning.", "milestone", 6]);
  rows.splice(1, 0, ["continuation", "VI · The pilgrim", [
    ["dream", "others", "Two young men", "VI.1–8", "Lucifer’s council and the waking after England", "The new hermit struggles with distracting thoughts. In a dream he watches the infernal contest between avarice and extravagance play out in the careers of Julus and Avarus. He sees Paris in his sleep.", "milestone", 13],
    ["baldanders", "text", "Baldanders", "VI.9", "Baldanders takes the book", "A stone figure becomes a succession of creatures and things. Asked to teach the language of objects, Baldanders assumes a scribe’s form and writes an obscure lesson in the hermit’s book.", "milestone", 13],
    ["pass", "road", "A pilgrim’s papers", "VI.10", "the life of Alexius and the Schapbach pastor", "Reading about a saint who left his father’s house prompts another departure. The pilgrim asks for a certificate, takes the Gutach road towards Villingen and finds a bed in Schaffhausen.", "milestone", 7],
    ["page", "writer", "Paper speaks", "VI.11–12", "the account of the shirt and the ledger", "A scrap of paper tells him how cloth became a maid’s shirt, then paper in a book. When the heirs tore up the volume, the sheet became wrapping. Its history outlives the writing it carried.", "milestone", 7],
    ["list", "others", "The lost list", "Appendix C · xiii", "14601–14611, 14646–14654, 14678–14697", "The host finds a list of remarkable skills the traveller wrote for himself. He asks for a demonstration. Goodrick places this extract after the captain’s story, but the encounter belongs to the earlier pilgrimage.", "milestone", 14],
    ["coat", "family", "Coins in the seam", "VI.14–17", "travellers’ tales, the castle and the parting message", "After boasting his way along the road, the pilgrim finds shelter with a family he has encountered before. He declines money on departing. A messenger’s hint reveals that the lining of his coat is full of ducats.", "discovery", [7, 8]],
    ["egypt", "road", "Up the Nile", "VI.17", "from Loretto to the city of Cairo", "The new funds put Jerusalem within reach. He goes by Loretto and Rome, crosses to Alexandria, then escapes an epidemic by travelling with merchants via Rosseten and Old Cairo.", "milestone", 8],
    ["captivity", "writer", "The wild man", "VI.17–18", "the raid by the tombs and the Red Sea exhibition", "Raiders seize the party near the tombs and take him to the Red Sea. They exhibit him for a fee until merchants and a local ruler secure his release.", "milestone", 8],
    ["bargain", "others", "Portugal instead", "VI.19", "the opening bargain before embarkation", "With the road to Jerusalem still unsafe, he decides to make for Compostela. A merchant takes his money for use on the voyage and promises to return it in Portugal. The ship will never arrive.", "milestone", 8],
  ]]);
  before("crosses",
    ["chest", "road", "A chest afloat", "Appendix A · xx", "14074–14099, 14110–14133", "Walking along the shore after seeing fish enter the stream, the two men find a woman clinging to a chest. The promised porcelain would solve the problem of collecting palm wine.", "milestone", 9],
    ["grace", "writer", "Gone at grace", "Appendix A · xx", "14148–14165, 14188–14214", "They have made a table of the chest. The blessing over supper makes table, goods and cook disappear. Only later will the narrator know about the murderous bargain made during his absence.", "milestone", 9],
    ["penance", "others", "A penance", "Appendix A · xxi", "14232–14249, 14264–14279", "Meron tells how he agreed to kill his companion. He begs for a penance. Asked to make a single cross for the shore, the carpenter volunteers to make two more for the mountain.", "milestone", 9]);
  before("meron",
    ["salt", "road", "An altered stream", "Appendix A · xxii", "14323–14346", "The two men cut salt trenches and divert the brook to harvest fish from its bed. The clay nearby lets them build pots in coils. They can now store liquid in quantity.", "milestone", 10],
    ["wine", "family", "The full pots", "Appendix A · xxii", "14351–14362, 14397–14404", "The carpenter ferments wine until he has more than he can reasonably drink. He argues that it would otherwise turn to vinegar and that regular tapping benefits the trees.", "milestone", 10]);
  before("ink",
    ["garden", "road", "A garden to read", "Appendix A · xxiii", "14481–14515", "Planting keeps his body busy. For lack of devotional books he makes the whole island a text. Palm wine now recalls the blood of Christ and walking among the plants evokes the garden on the Mount of Olives.", "milestone", 10]);
  rows.push(["letter", "VI · The letter", [
    ["signs", "road", "Marked trees", "VI.24", "the chaplain’s copies and the shore cross", "In the German letter, the first party takes the stranger for a convict or fool. The captain revises this judgment after seeing the tree inscriptions. His chaplain copies what he can.", "milestone", 11],
    ["pact", "writer", "No chart", "VI.25–26", "the fifth condition in the cavern", "Before the hermit leads the officers out, they promise to leave him free, leave nobody behind and never reveal the position in words, writing or on a map. He puts a glowing beetle in each man’s hand.", "milestone", [11, 12]],
    ["alms", "family", "Thirty ducats", "VI.27", "the sermon and the sailor’s restitution", "The thief gives back both book and money. The hermit asks Cornelissen to take the coins to Holland for the poor in memory of Meron. Goodrick’s summary records only the recovery of the book.", "milestone", 12],
    ["holland", "others", "St Helena", "VI.27", "the seventh day, the report from Holland and Beschluss", "The captain reports sailing on the seventh day, rejoining part of the fleet at St Helena and arriving home in Holland. He sends his friend the book and a pair of luminous beetles.", "milestone", 12],
  ]]);
  const events = [], segments = [], eras = [];
  let t = 0;
  for (const [id, label, section] of rows) {
    const t0 = t;
    for (const [key, track, name, chapter, span, note, kind = "milestone", index] of section) {
      events.push({ id: key, track, name, kind, major: true, t: ++t, readingOrder: events.length + 1,
        date: chapter === "Appendix B" ? "Line " + span.split("–")[0] : chapter === "Appendix C · xiii" ? "C.xiii" : chapter.split(" · editor")[0].replace("Appendix A · ", "A."),
        segment: id, era: id, books: [title], ...reading(chapter, span, note, index) });
    }
    eras.push({ id, label, t0, t1: ++t, segment: id });
    segments.push({ id, t0, t1: t, weight: Math.max(t - t0, 7), mode: "linear", breakAfter: ["books", "isle"].includes(id) });
  }
  const named = id => events.find(e => e.id === id);
  const links = [
    ["job", "bark", "A first lesson", "causal", "The boy’s question about the woodcut prompts the lesson on bark."],
    ["double", "fold", "An answer in costume", "causal", "Crimes committed under the huntsman’s name prompt him to arrange a theatrical confrontation."],
    ["oliver", "inn", "Spoils put to use", "causal", "The dead man’s gold pays for the care of the victim of his intrigues."],
    ["plan", "spring", "An unbuilt spa", "divergence", "The water breaks out in the wrong place before his plans can leave the page."],
    ["grace", "penance", "The carpenter speaks", "causal", "The disappearance of the cook and her goods prompts Meron to confess."],
    ["packets", "courier", "He goes himself", "divergence", "Two ways of getting letters to Lippstadt. The visit brings the father to his own son."],
    ["meron", "coins", "Meron’s return", "causal", "The dead man reappears in his companion’s story and points him to the ducats."],
    ["ink", "finder", "For a stranger", "foreshadow", "Materials at hand allow the writer to address someone who may arrive long after his death."],
    ["recovery", "gift", "A gift", "convergence", "Only after recovering his book can he give it away."],
    ["gift", "again", "He stays", "divergence", "The captain may take the book. The man who wrote it declines passage."],
  ].map(([from, to, label, kind, note]) => ({
    from, to, label, kind, note, refs, books: [title], locator: named(from).locator + " · " + named(to).locator,
  }));
  // The original tour retains its selection and order. The other readings
  // bring individual transactions into focus without duplicating event copy.
  function tour(id, name, tint, note, steps) {
    const visits = steps.map(([key, text, item]) => {
      const e = named(key);
      return {
        id: id + "/" + key, place: e.name, label: e.name, locator: e.locator, note: text, refs: e.refs,
        ...(item && { links: [{ label: "On the road", hash: "#simplicissimus-itinerary?item=" + item }] }),
      };
    });
    return { name, note, tint, refs: refsFor(visits), stops: visits.map(v => v.place), visits };
  }
  const routes = [
    tour("writing", "A life in writing", russet,
      "Follow Goodrick’s selection. Each change of material changes who can make, keep or carry a record of this life.", [
        ["job", "At first he thinks the picture has a voice. The lesson begins with the silence that follows when he tries to make the figures speak to him."],
        ["bark", "His teacher copies the shape of type onto bark. The child’s fidelity to the printed model finally lets him outwrite his teacher."],
        ["roll", "The name coined in the woods has become a usable entry in a military register. The child still has no baptismal name to offer the governor."],
        ["packets", "Three addressees, two copies and two carriers protect a single request. The commandant is asked to act on a written inventory of the missing wealth."],
        ["courier", "The sender can now see his own letters delivered. He relies on the household’s acceptance of a uniform and the discretion of one man.", "livery"],
        ["notary", "Several people tell his life for him. He commissions the instrument in case he should ever have to prove who he is."],
        ["spessart", "The narrator ends the fifth book with a doubt about the future. His father’s perseverance supplies the test by which his own choice might be judged."],
        ["wreck", "The next translated narrative already has him at sea. Goodrick states exactly where he has resumed the continuation."],
        ["crosses", "Their inscription joins the names of two friends. Meron’s trade and his origins in Lisbon survive on the island after his death."],
        ["notches", "A calendar can be made with a knife. One extra stroke sets the seventh day apart from the rest."],
        ["light", "Here the narrator briefly shows how he will work on the book we are reading. The discovery of light precedes the discovery of suitable ink."],
        ["meron", "In the epitaph the carpenter counts three adversaries. The sea and the devil spared him, but the wine overcame him."],
        ["coins", "The hiding place preserves an intention. Meron kept his money in case a ship should one day take him away."],
        ["ink", "He first needs a writing surface for prayers. The decision to examine his own life gives the same materials a second purpose."],
        ["deposit", "The writer gives up custody before he knows of any reader. He puts the leaves where a search for valuables might also turn them up."],
        ["finder", "The address reaches beyond the author’s death. He asks the unknown reader to judge the language of the book in light of the things it recounts."],
        ["theft", "Goodrick now summarizes the captain’s letter. Some of the men who land in search of water also strip the dwelling of its valuables."],
        ["refusal", "Offered the chance to leave, the author makes a bargain that lets him stay. The living lights make his presence visible to the visitors."],
        ["loss", "At the ruin the writer can list the things taken from him. Cornelissen first hears that the plunder included a written life."],
        ["recovery", "Recovery reverses the first transfer of the manuscript. The synopsis gives the author control over its destination again."],
        ["gift", "The captain can take away by consent the very object his crew took without asking. The history now has a named carrier."],
        ["again", "The second invitation concerns the author’s person. His answer keeps the two journeys separate."],
        ["sail", "The English account leaves the book aboard ship and the writer with a restored household. Read the German letter for the subsequent landfalls."],
      ]),
    tour("identity", "A name worth copying", green,
      "The roles other people find for the boy become roles he can use, lose to a rival or assume by choice.", [
        ["raid", "The child can describe a household but cannot identify the armoured riders for what they are. Their arrival breaks up that household."],
        ["name", "A practical question becomes a problem of identity. The hermit’s solution is a name drawn from the boy’s own apparent simplicity."],
        ["guard", "The governor protects a stranger because of a connection he recognizes with the dead hermit. The full extent of the kinship is still unknown."],
        ["calf", "The household controls his costume. He decides how to play the fool and how to wait until he can change his circumstances."],
        ["troopers", "The same costume now makes him worth carrying away alive for the entertainment of another master."],
        ["camp", "In a strange army, a remembered costume can corroborate part of a seemingly impossible story."],
        ["double", "The green outfit operates as a signature. Its imitation makes the huntsman answerable in public for acts committed in his absence."],
        ["fold", "His assistants put on disguises to expose a disguise. The resulting legend gives him supernatural servants he never had."],
        ["post", "For the journey to Paris he acts as postilion to two young noblemen. The horses he has agreed to bring back are seized for a debt his host allegedly owes."],
        ["orpheus", "A new audience rewards the mimicry that once made him a court fool. The foreign language is part of this performance."],
        ["coach", "A role onstage leads to an engagement whose patrons keep their faces obscured. The German narrative makes the trip home equally secret."],
        ["flight", "Now he borrows the standing of an ensign returning to his regiment. That story secures companions on the road but gives him little protection when illness strikes."],
        ["bill", "A printed advertisement creates the appearance of professional standing. The guide who calls him a doctor will soon put that reputation to the test."],
        ["draft", "The captors control the meaning of his professional name. They can keep him imprisoned under it until he agrees to be a soldier."],
        ["rhine", "While being rescued he constructs another biography to account for his lost clothes. The supposed organist needs a new position."],
        ["captivity", "In the German continuation he earns money for others merely by appearing in public. The disguise comes with orders to keep silent."],
      ]),
    tour("brothers", "What the friends owe", blue,
      "A refused receipt, an old prophecy and a deathbed will connect the two Herzbruders, Oliver and the man who survives them.", [
        ["loan", "The proposed document would make the fool a co-heir or guarantee repayment with interest. He chooses to have neither security."],
        ["forecast", "The elder Herzbruder’s prediction places his son’s enemy under a strange obligation to the future avenger."],
        ["rescue", "The friend who received the gold has a chance to repay the gift in kind by saving the captive’s life. The battle separates them again."],
        ["oliver", "Taking Oliver’s money is possible because the narrator has survived the fight in which he avenges the robber. The prediction is now recognizable."],
        ["inn", "He puts the doubloons on the table in the host’s hearing. A ruby serves as the inducement for a surgeon to help the friend he has found."],
        ["vow", "The origin of the money troubles Herzbruder. He fears that accepting the offered help might compromise his pilgrimage.", "conversion"],
        ["will", "The earlier offer of a share in an inheritance returns in a different form. A testament now acknowledges the time his friend gives up to nurse him.", "wounds"],
        ["lossfriend", "The final confirmation concerns what remains due from the elder Herzbruder’s estate. A funeral and payments to the servants fall to the survivor."],
      ]),
    tour("inheritance", "Which boy inherits?", "#65507a",
      "Follow the two households separately. The narrator’s later statement about legitimate heirs leaves the earlier adoption unresolved.", [
        ["burial", "Neither teacher nor pupil has discovered that they are father and son. The boy tries to continue the solitary routine."],
        ["terms", "The signed agreement gives the captured huntsman the freedom of a garrison town. Its duration shapes the courtship that follows."],
        ["marriage", "An immediate marriage answers the colonel’s concern for his daughter’s honour and establishes a family at Lippstadt."],
        ["credit", "The errand for the money cuts short the couple’s time together. The money itself will surface later in the account of their son."],
        ["adoption", "The aunt and her husband claim the child as their own heir. Her account says the recovered money will protect him against poverty.", "kiss"],
        ["second", "A household near the baths takes shape before the traveller has taken his first child home. The narrator has learned he is free to remarry."],
        ["birth", "The foster father supplies the names that a mother asked to have recorded. His own given name is the one he chose for the infant."],
        ["notary", "A birthmark persuades the couple who raised him. The document drawn up for other readers must connect the register with the later name."],
        ["door", "The writer of a notice has named the alleged father, and he accepts that child as heir."],
        ["plan", "Fetching the children from Lippstadt belongs to a fantasy about training them in the spa business. There is no journey to reunite the households here."],
        ["orders", "The written disposition names the child of the doorstep after the foster couple. The narrator’s assertion that he has no legitimate heirs sits uneasily beside the aunt’s account."],
        ["home", "He finds a farm still in the hands of the man who raised him. His return answers the question of stewardship while leaving the claims of the two boys open."],
      ]),
    tour("water", "Promises made on water", "#3c6870",
      "A story about a profitable spring turns into a sequence of passages in which the traveller has little control over his destination.", [
        ["cellar", "The patch of masonry conceals coins and precious stones. Among the gold pieces are hundreds whose inscription nobody can read."],
        ["lake", "The breathing stone gives him access to the underworld. Four chapters of dialogue separate the descent from the return in German."],
        ["spring", "A spring the traveller intended to exploit has appeared elsewhere. The people who would have to maintain the road dispute whether it should remain."],
        ["common", "Another imagined use for the farm follows his return. The obstacle this time is finding companions willing to share the proposed life."],
        ["mill", "He follows an order downriver on the strength of a promise to send him home. The place of employment instead becomes the scene of his abduction."],
        ["king", "The king’s gift of freedom restores a degree of choice to a man previously handed over as a present."],
        ["oars", "On the next sea journey the promise of freedom fails. The captive is sold once more and can now be made to propel the vessel himself."],
        ["oracle", "Long after his release the traveller asks himself what this pilgrimage has gained him. The sequence of reversals begins to look like a record of wasted time."],
        ["spessart", "The project for a road still troubles the neighbours of the spring. Their refusal deflects his choice of a hermitage."],
        ["coat", "The pilgrim’s hidden travelling money changes the range of places he can imagine visiting. A route to the Holy Land seems possible."],
        ["egypt", "The Mediterranean crossing succeeds. An epidemic changes the route after landing, and his money begins to run out in Cairo."],
        ["bargain", "He now entrusts the money to a Portuguese merchant. At sea there will be no independent means of getting his capital back."],
        ["wreck", "A timber with crosspieces proves more useful than the lost ship. The carpenter sounds the shallows with his axe before they risk leaving it."],
      ]),
    tour("materials", "Who reads the island?", "#835a2f",
      "The objects that tell a story range from a scrap of used paper to the captain’s own letter. The last four visits revisit the landing from the German chapters.", [
        ["dream", "Julus spends and Avarus hoards. When he wakes the hermit considers how easily virtues pass into their corresponding excesses."],
        ["baldanders", "The changing teacher demonstrates the instability of objects even while writing down the means of learning their language."],
        ["pass", "A pastor’s paper can tell strangers what the traveller has been doing in solitude. The pastor himself questions the sudden departure."],
        ["page", "The sheet can give an account of its existence as cloth before it ever became paper. Its own travels continue after the destruction of the book."],
        ["list", "A private memory aid finds a reader by accident. Unlike the future finder of his island history, this host can immediately question the author."],
        ["chest", "The woman identifies the cargo before anyone has opened the chest. Her inventory matches the castaways’ most pressing needs."],
        ["grace", "The apparent solution to scarcity disappears in an instant. A vanished chest leaves the household without its table and utensils."],
        ["penance", "A carpenter has both the implement and the knowledge to make durable marks of a repaired friendship."],
        ["salt", "The companions recover household vessels by their own work. Their list of improvements describes how simply changing a watercourse can supply a meal."],
        ["wine", "The use Meron makes of the great pots proves fatal in his companion’s telling. An argument over waste becomes an argument about self-control."],
        ["garden", "The plants acquire meanings as their gardener works among them. Everyday sights can recall episodes in a book he cannot obtain."],
        ["signs", "The chaplain copies a second kind of writing. The inhabited landscape itself corrects the crew’s first judgment of the islander."],
        ["pact", "The bargain limits the use that the visitors may make of what they know. The captain may transmit the history but must keep the location secret."],
        ["alms", "The author separates the two deposits. His history is a personal gift to the captain, while the recovered gold is intended for strangers in need."],
        ["holland", "The closing address to the reader, signed H. I. C. V. G., adds a last twist. The writer claims to have found the work among a dead man’s papers and treats the name on the title page as an anagram."],
      ]),
  ];
  const limits = early + " Appendix C returns to xiii and appears here in episode order. The last four events revisit the captain’s report in German. The book and the thirty ducats have different destinations.";
  return {
    name: "Birchbark to palm leaves",
    note: "The boy’s father writes out an alphabet for him. Years later the hermit writes a book for a reader he cannot name. Stop with his address to that reader, then follow the story into the captain’s hands. " + limits,
    geography: {
      chart: "timeline", sources: editions, archetype: "chronicle", calendar: "Episode order · two accounts", cartouche: [700, 43],
      chronology: {
        basis: "Each step selects one passage. VI follows the German Continuatio. Appendix C belongs to the pilgrim’s stay in Schaffhausen. Line numbers count from the header of Gutenberg 33858. The breaks mark the end of Book V and the shift from hermit to captain.",
        uncertainty: "The captain learns about the plunder later. The theft and its disclosure refer to one loss (Appendix B, lines 14559–14581).",
        travel: early + " The editor questions where the island tale belongs (Appendix B, lines 14587–14592).",
        refs: [0, 1, 7, 8, 11, 12, 14],
      },
      tracks, events, links, eras, scale: { unit: "passage", xLeft: 161, xRight: 1362, breakGap: 22, segments },
      axis: { ticks: ["job", "roll", "rescue", "terms", "packets", "rhine", "vow", "notary", "spring", "mill", "spessart", "pass", "egypt", "wreck", "crosses", "meron", "ink", "theft", "gift", "holland"]
        .map(id => { const { t, segment, date } = named(id); return { t, segment, label: date, major: true }; }) },
      annotations: [
        { at: [185, 160], width: 220, title: "The first hermit", text: "A teacher in I.x becomes a father in V.viii. The son learns their kinship too late to tell him." },
        { at: [740, 160], width: 239, title: "Before the book", text: "Two men mark the island with their names. Only one will leave a history here. Appendix A, xxi–xxiii." },
        { at: [1082, 160], width: 260, title: "From a hope to a name", text: "A ends with a reader yet to come. B ends with a captain who can take the book away.", kind: "warning" },
      ],
      dynamic: {
        defaultProjection: "reading", projections: ["reading"], timeUnit: "Passage", bookOrder: [title],
        presets: [
          { id: "complete", label: "Both accounts", projection: "reading" },
          { id: "masters", label: "Two huntsmen", projection: "reading", domain: [0, named("credit").t], fitAxes: true },
          { id: "family", label: "The households", projection: "reading", domain: [named("post").t, named("spessart").t], fitAxes: true },
          { id: "continuation", label: "The pilgrim", projection: "reading", domain: [named("dream").t, named("wreck").t], fitAxes: true },
          { id: "island", label: "Castaways", projection: "reading", domain: [named("wreck").t, named("finder").t], fitAxes: true },
          { id: "letter", label: "The German letter", projection: "reading", domain: [named("signs").t, named("holland").t], fitAxes: true },
          { id: "alone", label: "Through Appendix A", projection: "reading", domain: [0, named("finder").t], fitAxes: true },
          { id: "captain", label: "The captain", projection: "reading", domain: [named("theft").t, named("sail").t], fitAxes: true },
        ],
      },
    },
    books: book(limits, routes, editions),
  };
}
draw(companion + "-timeline", timeline);

// Put the two fortnights at opposite ends. Only the first measures a stay.
// The intermediate slopes have no time value except for the Danube crossing.
function itinerary() {
  const name = "Two fortnights";
  const comparison = "Grimmelshausen, Simplicissimus Teutsch, German Book V, ";
  const readings = [...sources,
    comparison + "Kap. 1–2 · Schaffhausen, Zurich and the fourteen days at Einsiedeln",
    comparison + "Kap. 3–4 · the eight days from Ulm and the wounded men’s return to Vienna",
    comparison + "Kap. 5–7 · the messenger’s disguise, fourteen days back to the baths and Herzbruder’s death",
  ];
  const panels = [
    { id: "pilgrims", label: "On foot", unit: "step" },
    { id: "abbey", label: "The abbey", unit: "day" },
    { id: "winter", label: "After winter", unit: "step" },
    { id: "danube", label: "Downstream", unit: "day" },
    { id: "courier", label: "The messenger", unit: "step" },
    { id: "home", label: "Back to the spa", unit: "day" },
  ];
  const stations = [
    ["gate", "Villingen", "A military pass"],
    ["border", "Swiss village", "Pilgrims’ dress"],
    ["peas", "Schaffhausen", "A night’s rest"],
    ["zurich", "Zurich", "The reprimand"],
    ["abbey", "Einsiedeln", "With Herzbruder"],
    ["baden", "Baden", "Winter quarters"],
    ["lake", "Constance", "On horseback"],
    ["ulm", "Ulm", "Downstream and back"],
    ["vienna", "Vienna", "A command"],
    ["field", "The battle", "Both wounded"],
    ["spa", "The spa", "Griesbach"],
    ["strassburg", "Strassburg", "A pass and letters"],
    ["cologne", "Cologne", "A city under an alias"],
    ["family", "Lippstadt", "His son"],
  ].map(([id, name, sublabel], i) => ({ id, name, sublabel, row: i + 1 }));
  const stop = (stationId, id, label, kind, chapter, span, note, extra = {}) =>
    ({ stationId, id, label, kind, ...cite(chapter, span, note), ...extra });
  const journeys = [
    [
      stop("gate", "pass", "At dusk", "departure", "IV.xxiii–xxiv and V.i", "11793–11802, 11889–11900, 12027–12038",
        "The pass mentions the regiment. Herzbruder hesitates to use it for a pilgrimage. They leave the town as the gates close, following a guide who initially takes the road towards Rotweil."),
      stop("border", "change", "Black cloaks", "stop", "V.i", "12036–12048",
        "A byway brings the pair across the Swiss boundary overnight. They send the guide away next morning, having acquired the cloaks, staves and rosaries of pilgrims in a village whose name the narrator omits."),
      stop("peas", "boil", "Sore feet", "stop", "V.i", "11993–12000, 12058–12065",
        "After walking on hard peas he has them boiled at the overnight stop. This is a night in the story, with no departure hour or measured stay from which to start a day count."),
      stop("zurich", "rebuke", "Found out", "arrival", "V.i", "12058–12079",
        "Herzbruder is still suffering. Asked how he manages to walk so comfortably, the narrator admits what he has done. His friend fears that the show of penance will jeopardize them both."),
    ],
    [
      stop("abbey", "conversion", "Fourteen days", "dwell", "V.ii", "12099–12105, 12139–12165",
        "The friends reach the abbey together. Simplicissimus confesses and goes to mass. He dates his change of heart to fear and grants it little staying power.", { position: 0, end: 14 }),
    ],
    [
      stop("baden", "winter", "No answer", "stop", "V.ii–iii", "12163–12178, 12250–12256",
        "They winter at Baden. Repeated letters to Lippstadt bring no answer, so Simplicissimus decides to go with Herzbruder to Vienna."),
      stop("lake", "constance", "Two cavaliers", "stop", "V.iii", "12250–12258",
        "Simplicissimus pays for their horses, arms and servants. Constance comes before their embarkation at Ulm."),
    ],
    [
      stop("ulm", "embark", "Onto the Danube", "departure", "V.iii", "12255–12259",
        "They embark at Ulm. The count of eight days starts here.", { position: 0, visit: 1 }),
      stop("vienna", "arrive", "Eight days by river", "arrival", "V.iii–iv", "12257–12259, 12276–12280, 12319–12327",
        "The journey to Vienna takes eight days. About eight days there pass before his opportunity for advancement. He takes command of a company.", { position: 8, visit: 1 }),
    ],
    [
      stop("field", "battle", "A wound in the leg", "stop", "V.iv", "12326–12336",
        "They suffer defeat. He takes a leg wound. Herzbruder is badly hurt. The battle has no name in this passage."),
      stop("vienna", "wounds", "Treatment", "arrival", "V.iv", "12333–12352",
        "They come back to Vienna where they left their property. Simplicissimus gives up his command to go with Herzbruder to the baths.", { visit: 2 }),
      stop("ulm", "upstream", "Upriver in May", "stop", "V.v", "12361–12365",
        "They travel up the Danube as far as Ulm. The money travels by draft to Basel.", { visit: 2 }),
      stop("spa", "lodge", "A lodging", "arrival", "V.iv–v", "12340–12342, 12361–12366",
        "They rent rooms at the recommended spa in the Black Forest. He leaves Herzbruder to seek help.", { visit: 1 }),
      stop("strassburg", "doctors", "The doctors", "stop", "V.v", "12365–12380",
        "He seeks money and doctors in Strassburg. They propose a course of about eight weeks. The estimate gives no length for Simplicissimus’s stay.", { visit: 1 }),
      stop("strassburg", "livery", "Red and white", "departure", "V.v", "12382–12398",
        "After planning a visit to his wife, he rides to Strassburg again. He takes back a messenger’s pass and wears a courier’s colours.", { visit: 2 }),
      stop("cologne", "jupiter", "Jupiter again", "arrival", "V.v", "12396–12405, 12444–12448",
        "He arrives by ship, but Jupiter can tell him little of his property. The earlier chapter heading (III.xxiii, lines 9454–9455) makes Cologne a convenient name for a town."),
    ],
    [
      stop("family", "kiss", "A father in disguise", "departure", "V.v", "12444–12461, 12489–12504",
        "He takes the byways to Lippstadt. The family accepts him as a messenger. He delivers the writings, leaves the gifts and kisses his own son in the father’s name before hurrying away.", { position: 0 }),
      stop("spa", "return", "In rags", "arrival", "V.v–vi", "12503–12506, 12514–12521",
        "Robbed and stripped on the way, he returns to the spa after fourteen days. The time measures the return journey. Herzbruder is worse.", { position: 14, visit: 2 }),
    ],
  ];
  // Each leg explains the change in the travelling party, the means of
  // transport or the limits of the clock. None repeats the destination card.
  const transitions = {
    change: "Their guide sets out as if for Rotweil, then turns aside. Rotweil is the apparent destination on the road, never an arrival. The night crossing precedes the purchase of pilgrims’ clothes.",
    boil: "The village is unnamed. The narrator recalls the safe Swiss roads and the crowded inns before looking back from Zurich to a specific night at Schaffhausen.",
    rebuke: "The peas explain why the walkers arrive in such different condition. The switch to a softer penance took place the previous night. At Zurich the narrator first tells his companion about it.",
    conversion: "On the way to Einsiedeln the friends fall almost silent. The episode in the church changes the narrator’s mind about confession. The first measured interval starts at the abbey.",
    winter: "The pair leave after looking at relics and vestments. Winter at Baden is a season, with no dates connecting it to day fourteen of the abbey stay.",
    constance: "They had planned to part in spring. Count Götz replies to Herzbruder from Vienna while the duplicate letters to Lippstadt go unanswered. The two men therefore set out together.",
    embark: "Constance belongs to the overland journey. The river passage begins only when they go aboard at Ulm. The narrative supplies no count of travelling days from Baden to the boat.",
    arrive: "The German passage in V.3 starts its count at Ulm too. The second interval of about eight days begins after landing, before Simplicissimus has any prospect of a command.",
    battle: "Only seven privates in his new company can stand guard. Defeat follows soon, but the narrator gives neither the battlefield’s name nor a count of days since he took command.",
    wounds: "Returning to the same city lets them reclaim what they left there. The battle wounds heal before anyone understands the additional symptoms that keep Herzbruder from moving freely.",
    upstream: "The friends wait until Herzbruder can ride. They obtain horses and servants in May. Their banker’s draft goes to Basel while the two travellers follow the Danube upstream.",
    lodge: "They leave the Danube at Ulm and rent lodgings at the recommended baths. Griesbach is identified from the earlier advice in V.iv. The account supplies no intervening stages.",
    doctors: "Simplicissimus leaves his friend at the baths. His money has reached Strassburg by way of Basel. The financial transaction gives no reason to put either traveller in Basel.",
    livery: "The doctors advise treatment, Herzbruder decides to remain at the spa and the friends discuss the projected visit. A second ride to Strassburg follows, with no dated return from the first.",
    jupiter: "Parties from rival garrisons make the roads unsafe for a lone rider. He sends back his horse and servant, takes the pass from the messenger and embarks in red and white.",
    kiss: "After an unproductive inquiry in the nominally neutral town he goes by the side roads. His wife’s sister says the commandant helped recover the Cologne money for the adopted boy.",
    return: "The father leaves at once when both noses bleed. German V.5 and Goodrick both put the fourteen days between this departure and the return in rags. There is no count for the outward visit.",
  };
  const samples = [], legs = [];
  for (const [i, panel] of panels.entries()) {
    for (const [j, item] of journeys[i].entries()) {
      const station = stations.find(s => s.id === item.stationId);
      const sample = {
        panelId: panel.id, clock: panel.label, unit: panel.unit, place: station.name, row: station.row,
        order: samples.length + 1, position: j + 1, travelerId: "simplicissimus", books: [title], evidence: "primary", ...item,
      };
      const parallel = { conversion: 2, arrive: 3, return: 4 }[sample.id];
      if (parallel) sample.refs = [...refs, parallel];
      station.note ||= sample.locator + " · " + sample.note;
      const prev = samples.at(-1);
      if (prev) legs.push({ from: prev.id, to: sample.id, refs, locator: prev.locator + " · " + sample.locator,
        note: transitions[sample.id], ...(sample.id === "livery" && { uncertain: true }) });
      samples.push(sample);
    }
  }
  const limits = "Each count begins separately. Steps give order alone. The time between rides to Strassburg is unknown. The proposed cure and the reported length of the marriage do not measure travel. German V.2, V.3 and V.5 give the same three counts. After the final arrival Herzbruder confirms his will and dies at the spa (V.vii, lines 12605–12612).";
  return {
    name, note: "One fortnight belongs to the abbey and the other to the journey back from his son. Between them the father takes a messenger’s pass into his own hands. " + limits,
    geography: { chart: "diagram", sources: readings, archetype: "itinerary", kicker: "Grimmelshausen · Book V",
      subtitle: "One at rest, one on the road", edition: "Goodrick · V.i–vi",
      spec: {
        title: name, work: title, ordinate: "stop-sequence", panels, stations, samples, legs,
        travelers: [{ id: "simplicissimus", name: "Simplicissimus", color: blue, note: "He travels with Herzbruder, then goes to his family disguised as a courier." }],
        colophon: "Only the abbey bar measures a stay. Each new count of days starts from zero.",
        notes: ["V.ii–iii · Fourteen days at the abbey and eight down the Danube.", "V.v · Fourteen days back from his son."],
      },
    },
    books: book(limits, [], readings),
  };
}
draw(companion + "-itinerary", itinerary);
