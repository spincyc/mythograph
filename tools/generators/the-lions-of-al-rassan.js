// node tools/generators/the-lions-of-al-rassan.js [data/the-lions-of-al-rassan[-timeline|-kin|-testimony]]
// Count nonempty paragraphs after the chapter heading, as in research/kay/the-lions-of-al-rassan.json.
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, box, arc, ring, line, place, times, arrow, smooth, dice, ribbon } = require("../kit/shapes");
const { wood, panel } = require("../kit/map");
const { rider, horse, person } = require("../kit/figures");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");

const companion = "the-lions-of-al-rassan", title = "The Lions of Al-Rassan";
// The HarperVoyager sample includes the cast, prologue and first six chapters.
// Keep chapter citations separate from the numbered Bright Weavings extract.
// Chapter numbers follow the novel. Page numbers follow the edition quoted by each critic.
const print = part => "Guy Gavriel Kay, The Lions of Al-Rassan (1995), " + part;
const sources = [
  "https://brightweavings.com/lions-2/",
  "https://litres.com/book/guy-gavriel-kay/the-lions-of-al-rassan-39798569/read/",
  print("Principal Characters, the courts of Cartada and the three kingdoms, and the household of Ishak"),
  print("Prologue, Ammar in the four gardens of the Al-Fontina"),
  print("Chapter 1, the family flask, Cartada Gate and the tribute paid by Fezana"),
  print("Chapter 2, the two constables in the palace yard and Alvar’s first ride across the tagra"),
  print("Chapter 3, the flight from Husari’s chamber and the birth of Almalik’s fourth son"),
  print("Chapter 4, the burning of Orvilla, Ziri’s sword and the surrender of Garcia"),
  print("Chapter 5, Diego’s warning in the stable and Fernan’s deployment outside the ranch"),
  print("Chapter 6, Ramiro’s hearing in the hunting wood and Ines’s recollection of the partition"),
  "https://brightweavings.com/denalions/",
  "https://brightweavings.com/fantasies-of-history-guy-gavriel-kays-synthesis-of-the-historical-fantasy-novel/",
  "https://brightweavings.com/presentreality/",
  print("Chapter 7, the recital at Cartada, the order of banishment and Zabira’s two sons"),
  print("Chapter 8, the question of a captain’s pay in Badir’s garden and the challenge"),
  print("Chapter 9, Hazem’s appeal to Yazir and the cleric’s audience at Esteren"),
  print("Chapter 10, the tribute of Fibaz and the ambush in the Emin ha’Nazar"),
  print("Chapter 11, the abduction of the physician and the boys watching the shadows"),
  print("Chapter 12, the queen’s physician and the courts at Carcasia and the clothes in Ragosa"),
  print("Chapter 13, the summons at the ranch and Ibero’s letter"),
  print("Chapter 14, the king’s visit, the attack at the barracks and the cost of Carnival"),
  print("Chapter 15, the tannery, the western ride, the Kindath Quarter and the river crossing"),
  print("Chapter 16, the boys with the army, the baggage train, the night raid and Ishak’s operation"),
  print("Chapter 17, Ramiro’s account, the proposals by the river and the two riders at dawn"),
  print("Chapter 18, the siege of Ragosa, the crossing, the three cities and the duel near Silvenes"),
  print("Epilogue, the ship in Sorenica, Miranda’s letter and the evening in the courtyard"),
];
const work = { companion, title, author: "Guy Gavriel Kay", category: "Fantasy", preview: [0, 0, 1400, 960] };
const cite = (paragraphs, note) => ({ locator: "Chapter 5 · ¶" + paragraphs, refs: [0], note });
const evidence = (ref, locator, note) => ({ locator, note, refs: Array.isArray(ref) ? ref : [ref] });
const book = (routes = []) => [{
  title, routes,
  limits: "Paragraphs count the 81 nonempty paragraphs after the chapter heading on Bright Weavings, including fragments. That extract ends as the survivors leave. The HarperVoyager text also gives the preparations earlier in chapter 5 and the king’s hearing in chapter 6.",
}];
// Preserve the same index for the same witness across a sheet and its book.
// The drawing kit takes web addresses at top level. The engine also accepts
// print citations in geography and books.
function references(sheet) {
  const lists = [];
  function collect(value) {
    if (!value || typeof value !== "object") return;
    if (value.refs) lists.push(value);
    Object.values(value).forEach(collect);
  }
  collect(sheet);
  const indices = [...new Set(lists.flatMap(item => item.refs))].sort((a, b) => a - b);
  for (const item of lists) item.refs = item.refs.map(i => indices.indexOf(i));
  sheet.geography.sources = sheet.books[0].sources = indices.map(i => sources[i]);
  sheet.sources = sheet.geography.sources.filter(s => s.startsWith("https://"));
  if (indices.some(i => i >= 13)) {
    sheet.books[0].limits = "Paragraphs count all 81 nonempty paragraphs of the Bright Weavings extract. The HarperVoyager preview ends in chapter 6. Later scenes follow unofficial English and Russian transcriptions. Page numbers belong to the editions cited by the critics.";
  }
}

const guide = (label, companionSuffix, target) => ({ label, hash: "#" + companion + "-" + companionSuffix + "?" + target });

// The figures are vignettes at the same scale. The wooden wall and the grazing
// horses share a meridian. No line connects them.
function palisade(x, y, scale) {
  const beam = (x, y, w) => shape(box(x, y, w, 9), "roof", "#815433");
  const archer = group(
    person(0, 0, { scale, flip: true, pose: "reach", hat: "brim", tint: "#24655d" }),
    line(arc(-16, -64, 31, 54, 270, 90, 19), 3.6),
    line([[-16, -118], [-16, -10]], 1.1),
    line([[-68, -64], [-16, -64]], 2.1),
    shape([[-68, -64], [-57, -68], [-57, -60]], "metal", "#433327"),
  );
  return place(group(
    place(archer, -84, -62),
    person(74, -62, { scale, flip: true, pose: "hold", hold: "spear", tint: "#a14531", hat: "long" }),
    times(17, i => {
      const x = -153 + i * 18, h = 89 + i % 3 * 2;
      return group(
        shape([[x, 0], [x, -h], [x + 8, -h - 15], [x + 18, -h], [x + 18, 0]], "masonry",
          ["#b5784a", "#c69156", "#ba804c", "#d3a365"][i % 4]),
        line([[x + 5, -h + 2], [x + 5, -3]], 0.9, "wall", 1.5),
      );
    }),
    beam(-156, -74, 312), beam(-156, -24, 312),
    times(7, i => [line([[i * 48 - 145, -70], [i * 48 - 143, -70]], 2.4, "wall", 1.5),
      line([[i * 48 - 145, -20], [i * 48 - 143, -20]], 2.4, "wall", 1.5)]),
  ), x, y);
}

function pasture(x, y, scale) {
  const rnd = dice(73);
  return place(group(
    times(13, i => {
      const rx = rnd(160, 222), ry = rnd(47, 109);
      return line(arc(0, -5, rx, ry, 11 + i * 12, 33 + i * 12, 10), 1.2, "wall");
    }),
    times(31, () => {
      const x = rnd(-180, 176), y = rnd(14, 62) * Math.cos(x / 134);
      return line([[x - 8, y - 8], [x, y], [x - 2, y - 13], [x, y], [x + 8, y - 6]], 1.1);
    }),
    horse(-84, 0, { gait: "stand", scale, tint: "#7e492a" }),
    horse(100, 0, { gait: "walk", scale, flip: true, tint: "#bf915e" }),
  ), x, y);
}

// The two hollows are behind Garcia on level ground (¶33–34). Draw their
// near lips over the bowmen's legs, keeping the open line of the charge.
function hollow(x, y, scale, hat) {
  const rnd = dice(x);
  return place(group(
    shape(smooth([[-74, 2], [-33, -15], [13, -13], [42, -16], [76, -5],
      [52, 12], [7, 18], [-53, 12]], 12, true), "interior", "#79714c"),
    person(-14, 13, { pose: "kneel", hat, scale, tint: "#24655d" }),
    line(arc(6, -29, 22, 36, -90, 90, 15), 3),
    line([[6, -65], [6, 7]], 1.3),
    shape([[-79, 1], [-42, 4], [2, 9], [39, 6], [82, -6], [50, 10], [22, 15],
      [2, 20], [-11, 15], [-45, 12]], "metal", "#b4ae6e"),
    times(13, i => {
      const x = i * 13 - 79 + rnd(-4, 4), y = 18 - Math.abs(x) / 7 + rnd(0, 10);
      return line([[x - 5, y - 5], [x, y], [x - 2, y - rnd(6, 13)], [x, y], [x + 4, y - 4]], 1);
    }),
    line([[-90, 1], [-66, -12], [-37, -19]], 1),
    line([[47, -21], [74, -19], [89, -11]], 1),
    line([[35, 23], [60, 18], [85, 8]], 1),
  ), x, y);
}

function land() {
  const a = {
    wood: [86, 524], pool: [254, 500], pit: [429, 354], edge: [557, 359], halt: [856, 359],
    wall: [1172, 359], pasture: [1172, 767],
  };
  // The pool is to the riders’ right. The path then bends north and east (¶20–21).
  const country = wood([[6, 112], [105, 91], [145, 139], [224, 112], [243, 152], [317, 130], [383, 177],
    [463, 147], [495, 209], [553, 247], [554, 312], [535, 383], [552, 469], [487, 517], [528, 613],
    [425, 658], [372, 731], [277, 693], [189, 742], [140, 705], [65, 742], [0, 718]],
    [[405, 340, 94, 89], [249, 570, 105, 79], [254, 457, 52, 28], [84, 573, 57, 30]]);
  const visit = (id, stop, offset, label, paragraphs, note, ...links) => ({
    stop: { at: a[id], offset, major: true, kind: "illustrated" },
    visit: { id: "garcia/" + id, place: stop, label, ...cite(paragraphs, note), ...(links.length && { links }) },
  });
  const trail = [
    visit("wood", "Western wood", [0, 53], "The split boot", "1, 18",
      "Rain gets through Garcia’s boot. When we feel the wet stocking again after the story of Lobar, we are back in this wood.",
      guide("The boot returns", "timeline", "event=rain")),
    visit("pool", "By the pool", [0, -39], "Beneath the trees", "20–21",
      "To the riders’ right the rain dimples a pool. The men have room to ride abreast in places. After the first falls the path turns north, then east."),
    visit("pit", "The pit", [0, 49], "The path gives way", "21–28",
      "Garcia crashes through the path. A man pulls him out. A wire and another pit cost the party more horses before they clear the trees."),
    visit("edge", "Wood’s edge", [24, 55], "An order to the men", "28–31",
      "The wall comes into view. Garcia takes a fresh mount and orders his men to attack the ranch first. He says the horses can wait. Nothing places Miranda among his listeners.",
      guide("What the reader hears", "testimony", "item=reader")),
    visit("halt", "Wet grass", [0, 54], "The charge stops", "31–38, 45, 51–56, 65–68",
      "Garcia reins in as arrows thin the charge. Behind him, bowmen rise from two hollows. Only later does he walk towards the wall under guard. He says he came for horses. Miranda asks why he rode towards her when the pasture lies south.",
      guide("Miranda’s question", "testimony", "item=walls")),
  ];
  const bends = [
    [[136, 497], [196, 512]], [[317, 471], [339, 387], [374, 343]],
    [[482, 348], [515, 356]], [[709, 359]],
  ];
  const visits = trail.map(t => t.visit);
  const passages = bends.map((via, i) => ({ from: visits[i].place, to: visits[i + 1].place, directed: true, via }));
  const track = [a.wood, ...bends.flatMap((b, i) => [...b, trail[i + 1].stop.at])];
  const scale = 5.9, [hx, hy] = a.halt;
  const pool = [a.pool[0] + 4, a.pool[1] + 85];
  const scene = group(
    hollow(726, 158, scale, "hair"), hollow(628, 518, scale, "cap"),
    shape(ribbon(smooth(track), 30, 32), "interior", "#f0dfa5"),
    shape(arrow(track, { tail: 8, neck: 17, head: 45, length: 40 }), "roof", "#a03725"),
    shape(ring(...a.pit, 22, 12), "metal", "#45362d"),
    line([[hx + 2, hy - 29], [hx + 2, hy + 29]], 5),
    times(3, i => line(arc(...pool, 20 + i * 11, 7 + i * 6, 17, 315, 22), 1.2)),
    rider(hx - 137, hy - 4, { gait: "gallop", scale, hold: "sword", tint: "#af4227", horseTint: "#694633" }),
    palisade(...a.wall, scale), pasture(...a.pasture, scale),
  );
  // Keep the original ranch anchors on one scale. Separate panels admit
  // movement at four other scales without inventing links between them.
  const shrink = ([x, y]) => [Math.round(24 + .56 * x), Math.round(34 + .56 * y)];
  const anchors = Object.fromEntries(Object.entries(a).map(([id, p]) => [id, shrink(p)]));
  for (const [i, t] of trail.entries()) {
    t.stop.at = anchors[t.visit.id.split("/")[1]];
    t.stop.offset = [[1, 36], [0, -25], [-7, 45], [15, 31], [0, 36]][i];
  }
  passages.forEach(p => p.via = p.via.map(shrink));
  const settlements = Object.fromEntries(trail.map(({ visit, stop }) => [visit.place, stop]));
  const station = (name, at, offset, kind = "landmark", minZoom = 1, major = false) =>
    settlements[name] = { at, offset, kind, minZoom, major };
  station("Wall-walk", anchors.wall, [0, 25], "illustrated");
  station("The stable", [773, 291], [-9, 20]);
  station("Wet steps", [756, 241], [12, 11], "landmark", 2);
  station("Guard shelter", [736, 178], [5, -21], "illustrated", 2);
  station("The gullies", [426, 125], [0, -57], "illustrated");
  station("By the wall", [580, 235], [6, 37], "illustrated", 1.8);

  // North and south are explicit in Chapters 2 and 5. There is no marked
  // frontier on the plateau. The bend of the Tavares faces north.
  station("Esteren", [988, 141], [-18, -24], "capital", 1, true);
  station("Carcasia", [973, 235], [-52, -7], "city");
  station("The Duric", [1018, 285], [48, -8], "landmark");
  station("Baeza", [1073, 374], [-20, 27], "fortress");
  station("Lobar", [1100, 458], [21, -23], "fortress");
  station("Open plateau", [1141, 552], [-16, 24], "landmark");
  station("Camp above Fezana", [1178, 682], [15, 30], "camp", 1, true);
  station("Isolated farm", [964, 504], [-2, -19]);
  station("The hamlet", [934, 586], [-6, 25]);
  station("Orvilla", [974, 690], [-8, -29], "battlefield", 1, true);
  station("Burning houses", [954, 742], [-5, 22], "ruin", 1.65);
  station("Aram’s house", [889, 708], [2, 24], "ruin", 1.65);
  station("Village green", [942, 693], [0, -24], "landmark", 2);
  station("Gap in the fence", [1002, 730], [26, 21], "landmark", 1.65);
  station("Beyond Orvilla", [1060, 704], [16, -24], "landmark", 1.65);
  station("Fezana", [1188, 844], [-14, 35], "city", 1, true);
  station("Cartada Gate", [486, 888], [0, -20], "fortress");
  station("Husari’s chamber", [519, 753], [3, 25]);
  station("Crowded street", [532, 676], [10, -17]);
  station("Iron gates", [633, 701], [0, 28], "fortress");
  station("The family house", [710, 813], [0, 27]);
  station("Ishak’s study", [748, 773], [-3, -14]);
  station("Eastern rise", [1272, 859], [12, 12]);
  station("Gate of the Moat", [462, 703], [47, 18], "fortress", 1.4);
  station("Outer wall", [774, 681], [-24, 0], "fortress");
  station("Below the wall", [1188, 806], [15, 36]);
  station("Far bank", [1164, 771], [16, -3]);
  station("Muster plain", [1015, 248], [60, -22], "camp", 1.5);
  station("The vanguard", [1169, 380], [56, -20], "landmark", 1.5);
  station("Beech and oak", [1217, 731], [54, 13], "landmark", 1.5);
  station("Slow bend", [928, 846], [0, -21], "landmark", 1.5);
  station("Above the wagons", [926, 723], [-4, 21], "landmark", 2);
  station("Narrow bridge", [891, 635], [13, -21], "landmark", 1.5);
  station("North of Fezana", [1259, 677], [33, 20], "landmark", 1.5);
  station("Ragosa", [1243, 597], [0, 24], "city", 1, true);
  station("Lake Serrana", [1280, 551], [0, 0], "illustrated");
  station("The beach", [1320, 519], [-5, 26], "landmark", 2);
  station("Fishing village", [1336, 503], [-39, -18]);
  station("Jaloñan camp", [1321, 599], [0, 40], "camp");
  station("Ronizza", [1306, 893], [-2, 19], "city");
  station("North of Silvenes", [909, 899], [14, 17], "battlefield");
  station("Gate of the Bells", [86, 892], [13, -18], "fortress");
  station("Court of Lions", [97, 756], [10, 25]);
  station("Oranges", [152, 675], [0, -18]);
  station("Almonds", [278, 666], [0, -16]);
  station("Cypress", [349, 744], [2, 21]);
  station("Desire", [276, 850], [0, 18]);
  const routes = [{
    name: "Garcia de Rada", major: true, time: "Chapter 5 · ¶1, 18–38", tint: "#96301e",
    refs: [0], visits, stops: visits.map(v => v.place),
    note: "Garcia rides east out of the trees towards the ranch wall. Follow him as far as the halt. The horses he says he came to take are grazing to the south.",
  }];
  const roads = [{ name: "Garcia’s approach", points: track.map(shrink), kind: "track" }];
  function journey(key, name, time, tint, note, steps, road) {
    const path = [];
    const visits = steps.map(([id, place, label, ref, locator, detail, via], i) => {
      if (i) {
        const from = steps[i - 1][1];
        if (typeof via === "string") passages.push({ from, to: place, directed: true, break: via });
        else {
          // Chapter 15 repeats the approach to the family house in chapter 3.
          if (via) passages.push({ from, to: place, directed: true, via });
          else via = passages.find(p => p.from === from && p.to === place).via;
          path.push(...via);
        }
      }
      path.push(settlements[place].at);
      return { id: key + "/" + id, place, label, ...evidence(ref, locator, detail) };
    });
    routes.push({ name, time, tint, note, visits, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))] });
    if (road) roads.push({ name: road, points: path, kind: "track", minZoom: 1 });
  }
  journey("tribute", "Rodrigo’s tribute company", "Chapters 2 and 4", "#175b55",
    "Alvar rides south with the Captain. The nearer they come to the city paying for their protection, the less ordinary the errand looks.", [
      ["yard", "Esteren", "The warning", 5, "Chapter 2 · the wagon", "Rodrigo tells Gonzalez that collecting the parias obliges him to stop raiders from Valledo too."],
      ["walls", "Carcasia", "Past the walls", 5, "Chapter 2 · fifth morning", "Alvar looks back on the country already crossed. Carcasia and the river are now well behind them. Their order here is approximate.", [[958, 181], [976, 205]]],
      ["river", "The Duric", "South of the river", 5, "Chapter 2 · dawn invocation", "The river gives Alvar a way of counting his first days in the south.", [[995, 252]]],
      ["fort", "Baeza", "The first stockade", [5, 0], "Chapter 2 · the two garrisons · Chapter 5 · ¶10–13", "The riders stay a single night with each garrison. The order follows Garcia’s description of Lobar as the first fort coming north.", [[1046, 313], [1044, 344]]],
      ["lobar", "Lobar", "Fields around the forts", [5, 0], "Chapter 2 · the settlers · Chapter 5 · ¶10–13", "Rodrigo stops to talk to farmers about rain and crops. Few have risked settling so far from help.", [[1075, 402], [1092, 421]]],
      ["border", "Open plateau", "An invisible frontier", 5, "Chapter 2 · Laín’s announcement", "The plain offers no visible boundary. Laín tells the company when it has entered Al-Rassan.", [[1112, 482], [1105, 511]]],
      ["camp", "Camp above Fezana", "The birds", 5, "Chapter 2 · the bend of the Tavares", "Carrion birds over the river stop the advance. The Captain doubles his guard and makes sure the fire will be seen.", [[1163, 588], [1157, 627], [1163, 660]]],
      ["fire", "Orvilla", "Another fire to the west", 7, "Chapter 4 · Martín’s warning", "Jehane identifies the village. Leaving the merchant guarded in camp, Rodrigo takes his company to stop the raid.", [[1120, 673], [1018, 687]]],
    ], "The tribute ride");
  journey("north", "The walk from Orvilla", "Chapters 4 and 5", "#914624",
    "The men lose their horses as the first payment on a ransom. They take mounts on the road and leave a frontier fort short of supplies.", [
      ["parole", "Orvilla", "Disarmed", 7, "Chapter 4 · terms of ransom", "Rodrigo keeps the raiders’ weapons and horses. They have to begin the return on foot."],
      ["mules", "The hamlet", "Six mules", 0, "Chapter 5 · ¶5–6", "Late the next day the men take mules from a second settlement. Its name and position are unknown.", [[948, 643], [946, 612]]],
      ["horse", "Isolated farm", "Garcia’s mount", 0, "Chapter 5 · ¶6", "Garcia appropriates a farmer’s worn-out horse. The family is left with his men. The farm’s position is conjectural.", [[930, 545], [952, 535]]],
      ["garrison", "Lobar", "The constable’s name", 0, "Chapter 5 · ¶10–17", "Garcia secures horses and weapons on a promise of replacements. He sends four men north with a complaint and forgets the promise.", [[1003, 489], [1041, 465]]],
      ["trees", "Western wood", "Back to the rain", 0, "Chapter 5 · ¶17–19", "Two days after the messengers leave he remembers the garrison. Ten days later he rides through the trees with a wet foot.", "The ranch is enlarged at left. The intermediate stages are unreported."],
    ]);
  journey("market", "The farmers of Orvilla", "Chapter 4 · market day", "#815b27",
    "Twelve farmers go together for safety. Leaving at midday keeps them ignorant of the killings at the castle.", [
      ["mules", "Orvilla", "The weekly load", 7, "Chapter 4 · opening paragraph", "The farmers bring their produce to the city on mules."],
      ["city", "Fezana", "Market closes", [4, 7], "Chapters 1 and 4 · market by the gate", "Some would stay to watch the soldiers, but that would mean travelling back alone.", [[1030, 786], [1104, 805]]],
      ["home", "Orvilla", "Before sundown prayers", 7, "Chapter 4 · before the second moon", "They return unaware of the killings in the city. They will be caught in their own village by the raiders.", [[1104, 805], [1030, 786]]],
    ]);
  journey("refuge", "Jehane and Velaz", "Chapters 1–4", "#225d74",
    "From her father’s market booth to his study, Jehane arranges the escape of the merchant who missed the royal summons.", [
      ["booth", "Cartada Gate", "By the fountain", 4, "Chapter 1 · weekly market", "Jehane opens her father’s booth after sunrise. Abirab’s eggs and her other patients’ coins pass through Velaz’s hands."],
      ["patient", "Husari’s chamber", "Word of the killings", 6, "Chapter 3 · the two messages", "From the merchant’s chamber they hear screaming. A second messenger confirms the deaths of those who went to the castle.", "The narrative resumes with the physician already attending Husari."],
      ["walk", "Crowded street", "A disagreement", 6, "Chapter 3 · the walk home", "Velaz argues against involvement. Jehane stops so suddenly that another woman almost runs into her.", [[499, 716], [531, 705]]],
      ["quarter", "Iron gates", "Entry to the quarter", 6, "Chapter 3 · Shimon and Bakir", "Jehane asks two guards to let in an Asharite patient. She sends Velaz away to bring him.", [[575, 678], [588, 699]]],
      ["mother", "The family house", "Eliane agrees", 6, "Chapter 3 · supper for a guest", "Her mother prepares to receive Husari and pack for her daughter’s departure.", [[656, 708], [684, 776], [713, 783]]],
      ["father", "Ishak’s study", "A harder goodbye", 6, "Chapter 3 · the shuttered room", "Jehane goes upstairs. The light in the corridor reminds her how little time she has.", [[742, 806]]],
      ["camp", "Camp above Fezana", "Three riders", [5, 7], "Chapter 2 · after moonrise · Chapter 4, the campfire", "Jehane, Velaz and Husari arrive on mules. The riders hear why the birds circle Fezana.", "The route out of the city is withheld. Resume at the camp in the regional panel."],
    ]);
  journey("village", "Jehane at Orvilla", "Chapter 4", "#713450",
    "Follow the physician from the edge of the fighting to the two children she wishes she had shielded from the sight of their brother’s revenge.", [
      ["house", "Burning houses", "Out of the fighting", 7, "Chapter 4 · Rodrigo calls a halt", "Jehane takes shelter with Velaz at the side of a house as the captured men are gathered together."],
      ["mill", "Aram’s house", "An appeal", 7, "Chapter 4 · Abirab’s sister", "Abirab leads Jehane to her sister. The raider has attacked the woman inside her home by the mill.", [[919, 740], [899, 731]]],
      ["accusation", "Village green", "The man in red", 7, "Chapter 4 · the circle", "Jehane identifies Parazor and tells Ziri what happened to his parents. After the execution she advises Garcia about his wound.", [[899, 690], [928, 696]]],
      ["exit", "Gap in the fence", "Leaving the village", 7, "Chapter 4 · after the wound", "She turns away, walking between burning houses and passing through the broken fence.", [[973, 716], [992, 714]]],
      ["lift", "Beyond Orvilla", "An offered ride", 7, "Chapter 4 · the sound of hooves", "Rodrigo catches up and offers his horse. We leave them riding together in silence.", [[1034, 727], [1045, 712]]],
    ]);
  journey("gardens", "Ammar in Silvenes", "Prologue", "#875129",
    "Four gardens shrink around the old khalif. After the killing Ammar retraces his steps towards the bribed guards.", [
      ["gate", "Gate of the Bells", "The Al-Fontina", [1, 3], "Prologue · before the third summons", "Ammar passes into the palace shortly after noon."],
      ["doors", "Court of Lions", "Three sets of doors", 3, "Prologue · the guards", "He picks the doors to the gardens. One guard nods while the other looks away.", [[88, 819], [103, 815]]],
      ["oranges", "Oranges", "First garden", 3, "Prologue · the horseshoe arch", "The palace gardens are empty in the heat. Ammar crosses the orange garden in silence.", [[111, 703], [143, 702]]],
      ["almonds", "Almonds", "Through the arch", 3, "Prologue · the shrinking gardens", "A second arch leads out of the almond garden.", [[194, 672], [228, 681]]],
      ["cypress", "Cypress", "Three pools", 3, "Prologue · the reflected tree", "The next garden holds a single tall tree reflected in water.", [[305, 690], [330, 693]]],
      ["fountain", "Desire", "The last khalif", 3, "Prologue · the smallest garden", "Muzafar waits on the fountain rim. Ammar kills him and washes his blade.", [[332, 794], [302, 815]]],
      ["return", "Court of Lions", "The bells begin", 3, "Prologue · return through four gardens", "The guards wait at the doors. The call to prayer begins as Ammar returns.", [[302, 815], [332, 794], [349, 744], [330, 693], [305, 690], [278, 666], [228, 681], [194, 672], [152, 675], [143, 702], [111, 703]]],
    ]);
  journey("diego", "Diego’s warning", "Chapter 5", "#4d6837",
    "The household knows danger is close before the first horse falls. Diego moves between the people inside and the ambush outside.", [
      ["warning", "The stable", "At the open stall", 8, "Chapter 5 · opening exchange", "Diego has already warned his brother when he runs past the stall where Miranda tends a mare."],
      ["gullies", "The gullies", "Rejoining Fernan", 8, "Chapter 5 · waiting in the rain", "Diego rides up to Fernan, reports the message delivered and identifies the man in the trees.", [[790, 224], [778, 102], [557, 89], [456, 118]]],
      ["capture", "Wet grass", "The twins", 0, "Chapter 5 · ¶33–45", "The bowmen surround the riders. Garcia hears a second boy speak and recognizes the likeness between them.", [[362, 170], [448, 197]]],
      ["escort", "By the wall", "The boys answer", 0, "Chapter 5 · ¶42–47, 77–81", "Garcia walks up to the compound under guard. After the shot both boys answer Miranda’s order to collect the weapons and mounts.", [[535, 228]]],
    ]);
  journey("miranda", "Miranda takes the wall", "Chapter 5", "#256557",
    "The woman Garcia expects to find defenceless has work to finish before she takes up her bow.", [
      ["foal", "The stable", "The mare delivers", 8, "Chapter 5 · the foal", "Miranda waits to see whether the mare will accept her foal before taking a spear."],
      ["steps", "Wet steps", "The missing men", 8, "Chapter 5 · news of the ambush", "The women tell her where Fernan took the hands. She climbs the steps in the rain.", [[761, 276], [766, 255]]],
      ["bow", "Guard shelter", "A change of arms", 8, "Chapter 5 · six empty shelters", "She exchanges the spear for a bow and arrows from one of the shelters along the wall.", [[750, 201]]],
      ["wall", "Wall-walk", "Her own line of sight", 0, "Chapter 5 · ¶45–51, 65–68", "Miranda faces the dismounted raider. She knows where the pasture is and can ask why he charged the wall instead.", [[725, 203]]],
    ]);
  journey("westward", "Five riders from Ragosa", "Chapters 15 and 16", "#1e5368",
    "Rodrigo, Jehane, Ammar, Husari and Alvar ride west. Nine people reach the river. The three men guarding the iron gates learn too late that the crowd has found another way in.", [
      ["funerals", "Ragosa", "The day after Carnival", 21, "Chapter 15 · Alvar remembers the ride", "They bury Velaz with Kindath rites and a soldier with Jaddite rites. The five are away as soon as the funerals are over."],
      ["hill", "Eastern rise", "Ten days in six", [21, 22], "Chapters 15 and 16 · the view from the hill and Diego’s report", "They ride on after dark to gain time. As they come within sight of Fezana, the dust of Ramiro’s army is already visible to the north.", "Leave the lake inset for the hill east of Fezana. The intervening stages across the hills and meadows are unnamed."],
      ["entry", "Fezana", "Descending to the moat", 21, "Chapter 15 · Alvar’s first view", "Alvar has never been inside the walls. He comes down towards the moat with two people coming home, the physician and the silk merchant.", [[1246, 858], [1223, 846]]],
      ["moat", "Gate of the Moat", "The crowd at the moat", 21, "Chapter 15 · the last approach", "Ammar and Husari take the lead. Guards overwhelmed by the rush of people from the countryside let the five through.", "Change scale at the moat for the streets of Fezana. The gate positions are schematic."],
      ["iron", "Iron gates", "A party divides", 21, "Chapter 15 · the lane outside the quarter", "The guards know Jehane. Rodrigo goes on with her. Ammar, Alvar and Husari turn to face the crowd with the gates locked behind them.", [[499, 687], [557, 686], [591, 698]]],
      ["doorway", "The family house", "The whip at the window", 21, "Chapter 15 · the children in the street", "Alvar climbs the gate, jumps from the platform and runs towards the fires. Rodrigo’s whip reaches the men threatening the children before Alvar can get across. At the doorway the riders find each other again."],
      ["key", "Outer wall", "Two keys", 21, "Chapter 15 · the dead end and the raspberry bushes", "Alvar leads with his sword, following Jehane’s signals. She pulls a key from behind a stone. He goes first into the wall and finds a second key to release the outer door.", [[734, 819], [762, 814], [766, 737], [760, 706]]],
      ["stones", "Below the wall", "Between stone and water", 21, "Chapter 15 · outside the passage", "Alvar helps the others through the wall one by one. The five riders have Ishak, Eliane and both children with them.", "Return to the regional view at the Tavares. The precise position of the door in the wall is unknown."],
      ["water", "Far bank", "In the reeds", 21, "Chapter 15 · the cold crossing", "Swimmers help the others across. In the dark Rodrigo challenges an unseen stranger. The reply comes from his king.", [[1176, 793], [1169, 785]]],
      ["west", "Orvilla", "Where is Diego?", [21, 22], "Chapters 15 and 16 · Fernan’s answer and Rodrigo’s arrival", "Fernan can describe the place where the supply wagons are parked. The older men know the village and its dangers. Rodrigo races west but the fires are ahead of him again.", [[1116, 748], [1034, 714]]],
    ]);
  journey("brothers", "Diego with the vanguard", "Chapters 13 and 16", "#60416b",
    "The same gift that saved the household now sends its sons into war. Fernan goes with Ramiro towards the city walls. Diego is sent away for safety.", [
      ["banner", "By the wall", "A summons for one", 19, "Chapter 13 · a company arrives at the ranch", "The banner is the king’s. The request for Diego comes from a cleric. Both brothers ride west before their mother returns."],
      ["tents", "Muster plain", "The tutor catches up", 22, "Chapter 16 · the tents south of Carcasia", "Ibero arrives seven days after setting out. Despite their initial reluctance, the twins are to be in his charge again.", "Leave the enlarged ranch for the encampment. Ibero joins men from the horse country on the way west."],
      ["march", "The vanguard", "The boys near the king", 22, "Chapter 16 · south through the tagra", "The brothers go through the disputed country in the advance party. Gonzalez de Rada keeps close to both of them. The fort stops of the earlier tribute ride are not specified for this army.", [[1086, 300], [1139, 333]]],
      ["sight", "Beech and oak", "Looking down on Fezana", 22, "Chapter 16 · the trees at sunset", "An outrider brings them to a wood within sight of the Tavares. Diego steadies himself against a tree as he tries to tell Ramiro where the fugitives will come out.", [[1172, 474], [1186, 587], [1217, 688]]],
      ["wagons", "Orvilla", "Along the river", [9, 22], "Chapter 16 · the mill and the new houses · Chapter 6, the oath", "Gonzalez and Ibero take Diego west to the supply train. The boy knows Fernan put this village on one of their maps. For the moment he has forgotten its name.", [[1141, 727], [1070, 705]]],
      ["green", "Village green", "The constable’s last charge", 22, "Chapter 16 · after the raiders leave", "Gonzalez has fallen over the child he swore to protect. Here Ishak operates by torchlight with Jehane and the queen’s physician assisting.", [[960, 683]]],
    ]);
  journey("aziz", "Aziz ibn Dabir’s sortie", "Chapter 16", "#973b27",
    "The king who planned for a siege is dead. The men of Fezana still know where a besieging army is likely to leave its wagons. Follow the sortie as far as the bridge, then resume at the southern gate.", [
      ["garrison", "Fezana", "A hundred horsemen", 22, "Chapter 16 · the view shifts to Aziz", "Aziz takes a hundred Muwardis west from the city. He has been serving in Fezana on orders from the king of Cartada."],
      ["ford", "Slow bend", "Along the south bank", 22, "Chapter 16 · the ford and the prayers", "The men keep to the south bank of the Tavares until the river bends and slows. They ford it and wait for twilight. The bend is placed schematically.", [[1136, 831], [1062, 862], [986, 854]]],
      ["scouts", "Above the wagons", "Three scouts", 22, "Chapter 16 · the last approach on foot", "Aziz and two outriders leave their horses out of sight. From the grass they can see the riders of a fresh escort dismounting.", [[912, 811], [926, 760]]],
      ["fence", "Orvilla", "Fire in the train", 22, "Chapter 16 · the low fence", "They clear the fence on horseback. A Valledan nearly kills Aziz. The food and wagons are burning when a scout spots more riders coming from Fezana.", [[949, 703]]],
      ["bridge", "Narrow bridge", "Withdrawal north", 22, "Chapter 16 · the order to withdraw", "The last men over the bridge cut it down. The text gives the direction out of the village without naming the water here. The bridge marks a stage of the retreat. Its position is approximate.", [[941, 654]]],
      ["return", "Fezana", "The southern gate", 22, "Chapter 16 · the report to the governor", "The guards recognize the returning men. Before Aziz can rest, the governor sends them to help fight the fires inside Fezana.", "The way back from the bridge is unreported. The men reappear at the south gate."],
    ]);
  journey("boats", "The boats of Ragosa", "Chapters 17 and 18", "#286251",
    "Jehane and Ammar turn east again. Follow Ammar’s last mission for Ragosa on the lake. His men intend to catch a raiding party but have no idea who is riding with it.", [
      ["parting", "Orvilla", "Daybreak", 23, "Chapter 17 · beside the river", "After the long vigil over Diego, Jehane says goodbye. Orvilla is out of sight when she looks back. Last summer she took this path with Alvar and Velaz."],
      ["smoke", "North of Fezana", "Past the city", 23, "Chapter 17 · the smoke at dawn", "The riders stay well north of the river, watching the smoke from the city. Ten days later they intercept the Ragosans marching towards Cartada.", [[1065, 649], [1165, 647]]],
      ["service", "Ragosa", "A last expedition", 24, "Chapter 18 · Badir and Mazur recall the spring", "Before entering Cartada’s service, Ammar takes twelve men from Ragosa. They leave the city by night in two small boats.", "The next scene on this route is on Lake Serrana. No itinerary from the meeting with the army is given here."],
      ["boats", "Lake Serrana", "A moonless night", 24, "Chapter 18 · the two boats", "They head east and north along the lake. The Jaloñans coming south around it have been burning villages and farms.", [[1264, 579], [1270, 562]]],
      ["wait", "The beach", "Hidden by the boats", 24, "Chapter 18 · twilight at the fishing village", "The Ragosans find the raiders at twilight and have to wait out of sight while the villagers are attacked.", [[1300, 534], [1314, 534]]],
      ["raid", "Fishing village", "Up from the shore", 24, "Chapter 18 · the raid in darkness", "Thirteen men come up from the beach. They kill the thirty in the raiding party, including the king of Jaloña. No one has recognized him in time.", [[1335, 511]]],
      ["body", "Ragosa", "Bermudo brought back", 24, "Chapter 18 · the body on the walls", "Ammar orders the king’s body brought back. When Fruela and her son besiege the city, Badir shows it on the walls to stop the torture of captives outside.", [[1283, 521], [1256, 547], [1234, 580]]],
    ]);
  journey("jalona", "Jaloña’s army in the south", "Chapter 18", "#725221",
    "The invaders have a new king. Their first siege fails to take Ragosa. By spring, the three northern armies can act under one commander.", [
      ["camp", "Jaloñan camp", "Fruela and Benedo", 24, "Chapter 18 · the siege begins", "The queen and her eldest son take command after Bermudo’s disappearance. At Ragosa the new king prevails over his mother when Badir threatens to desecrate his father’s body."],
      ["east", "Ronizza", "Another siege", 24, "Chapter 18 · the city on the Larrios", "Jaloñan forces have bypassed Ragosa. Ronizza offers to surrender as soon as it hears that Lonza has fallen but waits for Rodrigo’s herald to open its gates.", "Return to the wider view the following spring. Ragosa is still holding out. The road to Ronizza is unspecified."],
      ["join", "North of Silvenes", "A joint advance", 24, "Chapter 18 · west after the surrenders", "The forces of Jaloña and Valledo combine and head back west towards the army of Ruenda. Ammar has already broken that force. Its survivors rejoin the others near Silvenes.", [[1254, 910], [1182, 909], [1060, 889], [982, 901]]],
    ]);
  const serrana = [[1220, 543], [1235, 511], [1248, 505], [1263, 521], [1283, 519], [1311, 503], [1321, 516],
    [1322, 546], [1313, 567], [1296, 576], [1278, 580], [1262, 598], [1241, 596], [1236, 560]];
  const duric = [[1144, 228], [1125, 236], [1110, 258], [1070, 245], [1046, 265], [1018, 285],
    [975, 281], [937, 297], [911, 284], [863, 306], [842, 297]];
  const tavares = [[842, 850], [935, 846], [997, 824], [1041, 840], [1104, 805], [1169, 785],
    [1226, 796], [1288, 842], [1329, 840], [1361, 869]];
  const mill = [[848, 656], [862, 679], [853, 708], [874, 732], [871, 752], [897, 769], [879, 797]];
  const hills = [[[1211, 182], [1216, 211], [1205, 237], [1217, 280]], [[1257, 251], [1250, 295], [1271, 325], [1260, 363]]];
  const ridges = [[[1312, 115], [1281, 146], [1296, 188], [1288, 204], [1313, 247], [1304, 281], [1337, 333]]];
  const frame = (x, y, w, h) => group(...[0, 4].map(d => {
    const corners = box(x + d, y + d, w - 2 * d, h - 2 * d);
    return line([...corners, corners[0]], d ? .65 : 1.65);
  }));
  const drawing = group(
    frame(26, 25, 782, 536), frame(26, 578, 383, 354), frame(426, 578, 382, 354), frame(825, 25, 548, 907),
    // The lake has its own scale. The two boats move east and north.
    frame(1205, 451, 157, 202),
    place(scene, 24, 34, { scale: .56 }),
    shape(ring(...duric[0], 4), "glass", "#54848b"),
    // Garcia goes north and the farmers go to market in Fezana.
    line([[974, 690], [948, 643], [946, 612], [934, 586], [930, 545], [952, 535], [964, 504],
      [1003, 489], [1041, 465], [1100, 458]], 2.2, "wall"),
    line([[974, 690], [1030, 786], [1104, 805], [1188, 844]], 1.3, "wall"),
    times(3, i => horse(1104 + i * 52, 183 - (i % 2) * 12,
      { gait: "gallop", scale: 1.35, tint: ["#754322", "#bc8547", "#594033"][i] })),
    line([[944, 462], [949, 445], [954, 462]], 2.0),
    line([[949, 446], [949, 476]], 2.0),
    // Two shallow boats on the approach to the fishing village.
    ...[[1253, 565], [1270, 524]].map(([x, y]) => group(
      shape([[x - 8, y], [x + 10, y - 2], [x + 5, y + 4], [x - 5, y + 4]], "interior", "#7d4c25"),
      line([[x - 5, y - 6], [x + 4, y + 9]], 1.2),
    )),
    // An opening in the outer wall and the lane leading to it.
    line([[783, 644], [783, 673], [773, 673], [773, 665]], 2.5),
    line([[783, 691], [773, 691], [773, 698]], 2.5),
    line([[783, 691], [783, 854]], 2.5),
    line([[710, 813], [734, 819], [762, 814], [766, 737], [760, 706], [774, 681]], 1.5),
    // From the hill to Fezana, then across the river north of the walls.
    line([[1272, 859], [1246, 858], [1223, 846], [1188, 844]], 1.3, "wall"),
    line([[1188, 806], [1176, 793], [1169, 785], [1164, 771]], 1.3, "wall"),
    times(4, i => shape(ring(754 + i * 4, 668 + (i % 2) * 5, 3, 4), "interior", "#688052")),
    // Palace progression and the iron gates of the Kindath quarter.
    ...[[152, 675, 50], [278, 666, 40], [349, 744, 34], [276, 850, 26]].map(([x, y, r]) => frame(x - r, y - r, r * 2, r * 2)),
    line([[86, 892], [88, 819], [103, 815], [97, 756], [111, 703], [143, 702], [152, 675], [194, 672],
      [228, 681], [278, 666], [305, 690], [330, 693], [349, 744], [332, 794], [302, 815], [276, 850]], 1.35),
    line([[519, 753], [499, 716], [531, 705], [532, 676], [575, 678], [588, 699], [633, 701],
      [656, 708], [684, 776], [713, 783], [710, 813], [742, 806], [748, 773]], 1.5),
    // The one cypress and its three pools, the garden fountain and
    // the fountain beside the physician’s market booth.
    shape([[325, 745], [320, 734], [326, 713], [330, 733]], "interior", "#46674e"),
    line([[325, 736], [325, 748]], 1.4),
    times(3, i => shape(ring(338 + i * 14, 733, 5, 3), "glass", "#689ca9")),
    shape(ring(276, 850, 12, 7), "glass", "#689ca9"),
    shape(ring(528, 830, 24, 13), "masonry", "#aa8963"),
    shape(ring(528, 828, 21, 11), "glass", "#65939f"),
    shape(ring(528, 826, 5, 3), "masonry", "#afa37d"),
    line([[528, 825], [528, 804]], 3.5),
    line(arc(537, 814, 9, 12, 180, 360, 12), 1.15),
    line(arc(519, 814, 9, 12, 180, 360, 12), 1.15),
    line([[605, 901], [619, 733], [627, 704]], 2.5), line([[637, 696], [643, 645], [783, 644]], 2.5),
  );
  return {
    ...work, id: companion, name: "The road Garcia chose", anchors,
    note: "The charge stops on the wet grass. The walk under guard comes later. The horses graze due south of the wall. The hollows flank the wood’s exit. Other panels follow the tribute collectors, the two attacks on Orvilla, the escapes from Fezana, the palace at Silvenes and the boats on Lake Serrana. Each inset has its own scale. The figures show different moments. Town spacing, waterways and local paths are schematic. No marker stood on the frontier.",
    geography: { chart: "land", compass: [237, 459], cartouche: [204, 74], climate: "none", symbolScale: 1.08 },
    scene: drawing,
    land: {
      coast: [], forests: [country.map(shrink)], lakes: [ring(...pool, 85, 43, 18).map(shrink), serrana],
      rivers: [duric, tavares, mill], hills, ridges, roads,
    },
    places: {
      settlements,
      titles: {
        "Rancho Belmonte": [671, 79, 0, 21, "plain"],
        "The southern pasture": [680, 526, 0, 17, "plain"],
        "Garcia’s claim": [406, 416, 0, 15, "plain"],
        "He came for horses.": [406, 449, 0, 23, "warning"],
        "Miranda’s question": [406, 490, 0, 15, "plain"],
        "Why ride at the wall?": [406, 521, 0, 23, "warning"],
        "The roads to Fezana": [1105, 70, 0, 26, "plain"],
        "Grasslands of Valledo": [1147, 123, 0, 17, "plain"],
        "Source of the Duric": [1121, 209, 0, 13, "river"],
        "Jaloña foothills": [1318, 370, 0, 12, "plain"],
        "The tagra": [1212, 416, 0, 21, "plain"],
        "Garcia heads north": [940, 430, 0, 15, "plain"],
        "Al-Rassan": [1073, 632, 0, 21, "plain"],
        "Mill stream": [932, 801, 0, 14, "river"],
        "Tavares": [1032, 869, 0, 18, "river"],
        "Silvenes · Al-Fontina": [216, 613, 0, 19, "plain"],
        "Four gardens": [208, 758, 0, 15, "plain"],
        "Fezana · two escapes": [617, 613, 0, 19, "plain"],
        "Kindath Quarter": [705, 878, 0, 15, "plain"],
      },
      regions: {
        "Through the wood": panel(25, 31, 360, 460), "Wall and pasture": panel(315, 28, 810, 560),
        "Valledo": panel(825, 26, 1373, 398), "The tagra": panel(825, 330, 1373, 634),
        "Orvilla and Fezana": panel(825, 603, 1373, 931), "The Al-Fontina": panel(26, 578, 409, 932),
        "The Kindath Quarter": panel(426, 578, 808, 932),
        "Ragosa and Lake Serrana": panel(1205, 451, 1362, 653),
      },
    }, passages, books: book(routes),
  };
}

// Reading steps run across the page. Story steps measure relative order,
// with room between the groups for undated intervals. They are not years.
function timeline() {
  const events = [];
  // At page scale leave the longer excursions clear of secondary leader lines.
  const details = new Set([
    "flask", "wagon", "farmers", "terms", "lesson", "four", "orvilla", "claim", "hunt",
    "appeal", "defile", "hostage", "brawl", "summons", "shirts", "delay", "muster", "division",
    "aziz", "besieged", "benedo", "lonza", "onehand", "grandson", "chapel",
  ]);
  const chapter = (id, name, t, date, track, ref, episode, note, narrativeRole = "main") => {
    const order = events.length + 1;
    const major = ["khalif", "moat", "sword", "boot", "rain", "question", "exile", "court", "poison", "velaz", "torch", "straits", "duel", "glasses"].includes(id);
    events.push({
      id, name, t, order, readingOrder: order, narrativeRole, track, date, ...(details.has(id) && { minZoom: 1.35 }),
      kind: major ? "revelation" : "milestone", major, books: [title], ...evidence(ref, episode, note),
    });
  };
  const add = (id, name, t, paragraphs, note, role = "main", track = "journey") =>
    chapter(id, name, t + 14, "¶" + paragraphs, track, 0, cite(paragraphs).locator, note, role);
  chapter("khalif", "The last khalif", 1, "Prologue", "court", [1, 3, 4], "Prologue · Garden of Desire · Chapter 1, the past fifteen years",
    "Ammar kills Muzafar in Silvenes and wonders if he will ever escape the name this act will give him. The fall of the khalifate lies fifteen years before the market day.", "prologue");
  chapter("market", "First patients", 7, "I", "medicine", 4, "Chapter 1 · Cartada Gate",
    "Jehane works the booth once kept by her father. Her patients include a woman who brings eggs each week.");
  chapter("flask", "The flask", 2, "I", "medicine", 4, "Chapter 1 · glass from Lonza",
    "The sight of the flask takes us back six years. After the delivery of his third son Almalik commissioned a gift for Ishak.", "flashback");
  chapter("soldiers", "Troops in town", 7, "I", "court", 4, "Chapter 1 · soldiers at the market",
    "The merchant stalls fill with soldiers. Jehane remembers the arrival of Almalik’s heir for the dedication at the castle.");
  chapter("south", "The forts", 5, "II", "journey", 5, "Chapter 2 · fifth morning south of the Duric",
    "We meet Alvar looking back at the two outposts as the company crosses the high plains.", "flashback");
  chapter("wagon", "The wagon", 4, "II", "word", 5, "Chapter 2 · the palace yard",
    "The ride retreats further to its beginning in Esteren. Alvar overhears Gonzalez threaten Rodrigo’s family if the Captain interferes with Garcia.", "flashback");
  chapter("witness", "Alvar exposed", 4.2, "II", "word", 5, "Chapter 2 · Alvar explains his use",
    "Rodrigo calls Alvar out of hiding. The constable must now reckon with the son of a man he remembers as discreet.", "flashback");
  chapter("birds", "Birds over water", 9, "II", "journey", 5, "Chapter 2 · approaching the Tavares",
    "Near sundown the company sees carrion birds by Fezana’s northern wall. Rodrigo orders a halt outside the city and a conspicuous fire.");
  chapter("mules", "Riders arrive", 11, "II", "journey", 5, "Chapter 2 · the white moon",
    "Three riders arrive after moonrise. Only now does the company hear what happened inside Fezana.");
  chapter("moat", "Day of the Moat", 8, "III", "court", 6, "Chapter 3 · news in Husari’s chamber",
    "The account turns back to the afternoon. Husari learns from two messengers what happened to the men who attended the castle ceremony.", "flashback");
  chapter("refuge", "The iron gates", 8.3, "III", "medicine", 6, "Chapter 3 · Shimon and Bakir",
    "Jehane persuades Husari to accept her help. She goes ahead with Velaz to secure admission for an Asharite patient to the Kindath quarter.");
  chapter("study", "At Ishak’s door", 9, "III", "medicine", 6, "Chapter 3 · the light in the corridor",
    "At sunset Eliane is willing to help her daughter leave Fezana. Jehane still has to open the door to her father’s room.");
  chapter("birth", "Zabira survives", 3, "III", "medicine", [4, 6], "Chapter 3 · the operation in Cartada",
    "Four years earlier Ishak saved Zabira and her son. The king who once gave him a flask had him blinded and his tongue cut out.", "flashback");
  chapter("farmers", "Home by dusk", 7.8, "IV", "journey", 7, "Chapter 4 · the return from market",
    "The farmers left Fezana at midday, before learning of the massacre. By sundown their mules were back in Orvilla.", "flashback");
  chapter("raid", "The blue moon", 12, "IV", "journey", 7, "Chapter 4 · the village fence",
    "The second moon rises as the raiders enter Orvilla. Aram dies defending his home. His son Ziri escapes the burning barn.");
  chapter("fire", "Fire in the west", 12.1, "IV", "journey", 7, "Chapter 4 · Martín sees the flames",
    "At the campfire Jehane recognizes which village is burning. Rodrigo orders her to ride with Laín.");
  chapter("sword", "Ziri takes a sword", 15, "IV", "medicine", 7, "Chapter 4 · Jehane’s accusation",
    "Jehane identifies the man who killed Ziri’s parents. At Rodrigo’s order Alvar gives Ziri his sword. Both sisters watch their brother kill Parazor.");
  chapter("terms", "Mounts for ransom", 15.5, "IV", "word", 7, "Chapter 4 · terms of release",
    "After accusing Garcia of poisoning Raimundo, Rodrigo takes the raiders’ mounts and weapons as a first payment. Their oath lets them leave.");
  chapter("wound", "A doctor’s advice", 15.6, "IV", "medicine", 7, "Chapter 4 · at the edge of the circle",
    "Jehane wants Garcia dead. Instead she tells him how to care for the wound on his cheek, then leaves the village on foot.");
  chapter("warning", "Diego at the stall", 19.6, "V", "home", 8, "Chapter 5 · the opening exchange",
    "A boy interrupts his mother while a mare is giving birth. He has warned his brother already. The family trust his visions.");
  chapter("lesson", "A father’s lesson", 3.5, "V", "home", 8, "Chapter 5 · Fernan remembers learning to ride",
    "Years before the attack Rodrigo taught Fernan why a defender might preserve the wood. Its height on this page marks the past. The year is unknown.", "flashback");
  chapter("gullies", "A hidden watch", 19.9, "V", "home", 8, "Chapter 5 · the two gullies",
    "Fernan now waits with the bowmen beside the expected exit. Diego recognizes the younger de Rada as the riders enter the trees.");
  add("boot", "A wet stocking", 6, "1",
    "Garcia rides through the western wood. His boot split on an earlier walk. For the moment the wet foot is all we know of that journey.");
  add("parazor", "Parazor dies", 1, "2–4",
    "The narrative goes back to the death of Garcia’s cousin near Fezana. Garcia is sure the king will let the family take revenge.", "flashback");
  add("orvilla", "Leaving Orvilla", 2, "5–7",
    "Walking north, Garcia imagines an attack on Miranda. He knows from his brother where Rodrigo’s men are quartered.", "flashback");
  add("lobar", "Mounts at Lobar", 3, "10–16",
    "At the fort Garcia gets mounts and swords from a reluctant commander. He rests his party for one day before setting off again.", "flashback");
  add("four", "Four men sent", 4, "16",
    "Garcia sends four men north to his brother. Their commission includes making a formal complaint to the king in Esteren. We see them leave the party.", "flashback", "word");
  add("two", "Two days later", 5, "17",
    "Garcia remembers that he promised replacements for the garrison. He considers sending another pair of men to Esteren and decides against it.", "flashback", "word");
  add("rain", "The same boot", 6, "18–19",
    "Ten days after that second thought, the rain comes through Garcia’s boot in the wood. We have caught up with the opening paragraph.", "recap");
  add("order", "Horses can wait", 7, "28–30",
    "The rain stops. At the edge of the trees Garcia takes another man’s mount and orders an assault on the ranch before anyone goes after horses.");
  add("halt", "Reined in", 8, "31–38",
    "Garcia stops on the grass as his men fall. He is still on horseback when he tries to pass the party off as visitors.");
  add("claim", "Only horses", 9, "45–56, 58–65",
    "Garcia walks towards the wall under guard. He admits his earlier parole and brings up his cousin’s death. Pressed to say what he meant to do, he comes back to horses.");
  add("question", "Why the wall?", 10, "66–75",
    "Miranda locates the grazing horses south of the ranch. She asks what price Garcia meant to exact from her and the boys. His answer concerns her husband.");
  add("report", "Leave to report", 11, "76–77",
    "Miranda shoots Garcia. She tells the survivors what they may report in Esteren and offers to answer the king herself.", "main", "word");
  add("west", "West on foot", 12, "78–81",
    "Fernan questions his mother’s decision. The boys obey her order to collect the mounts and arms. The survivors start walking west. The Bright Weavings extract ends here.");
  chapter("hunt", "The king sits", 27, "VI", "court", 9, "Chapter 6 · after the boar hunt",
    "Before the scheduled assizes Ramiro seats himself on a fallen log. Officials are ready with the depositions. His audience includes the surprised lords of the countryside.");
  chapter("verdict", "The same direction", 28, "VI", "word", 9, "Chapter 6 · Ibero’s deposition",
    "Gonzalez challenges the cleric’s independence. Ramiro cites the survivors’ lack of contradiction and the riders’ direction, then clears Miranda of blame.");
  chapter("exile", "Two years away", 29, "VI", "court", 9, "Chapter 6 · sentence on Rodrigo",
    "Ramiro accepts the Captain’s intervention at Orvilla. He condemns the wound given after surrender and the accusation about Raimundo. Rodrigo must leave Valledo.");
  chapter("oath", "A rival’s promise", 30, "VI", "home", 9, "Chapter 6 · the last oath in the clearing",
    "Gonzalez swears to guard the family his brother attacked. Rodrigo has persuaded him to put his word in place of the original guarantee of his life.");
  chapter("basket", "The oranges", 32, "VII", "court", 13, "Chapter 7 · the interrupted recital at Cartada",
    "Almalik orders another reading of the poem that mocks him. As he collapses, the slave who has been bringing him oranges identifies himself by commenting on his own verses. Ammar is already inside the guards’ cordon.");
  chapter("banished", "The first star", 33, "VII", "court", 13, "Chapter 7 · the new king addresses his former guardian",
    "The heir has the room bowing to him. He gives the man who killed his father until the first star to leave Cartada and seven more nights to quit his lands. Ammar had expected to help govern them.");
  chapter("foster", "Two fosterlings", 31, "VII", "home", 13, "Chapter 7 · Zabira speaks before sunrise",
    "Zabira tells Ammar where her sons have gone. His poem gave her warning enough to place the two younger princes in Badir’s care in Ragosa at summer’s end, before the change of ruler.", "flashback");
  chapter("court", "Badir’s court", 34, "VIII", "court", [11, 14], "Chapter 8 · the terms of service · Rettino, Penguin p. 220",
    "A dispute about pay prompts a suggestion that the two exiles fight one another. Ammar, Rodrigo and Chancellor Mazur reject it in the same breath. Rodrigo proposes a different trial.");
  chapter("fight", "Back to back", 35, "VIII", "journey", [12, 14], "Chapter 8 · the challenge recalled · Kleander, Earthlight p. 226",
    "Ammar remembers fighting five men beside a man he had never met. Rodrigo’s movements seemed to answer his own. The captains who refused to fight for an audience have demonstrated what they can do together.");
  chapter("guest", "Winter guest", 36, "IX", "court", 15, "Chapter 9 · the prince in Yazir’s camp",
    "Hazem wants the Muwardis to seize Cartada. Yazir orders him to stay through the winter. When the prince catches at his sleeve, Ghalib cuts off the offending hand. The brothers still have a use for their guest.");
  chapter("appeal", "A spring war", 36.5, "IX", "word", 15, "Chapter 9 · Ramiro and Gonzalez after the audience",
    "Ramiro has plans of his own for advancing south. Gonzalez warns that if the army overseas sails for the east, the clergy in all three kingdoms will press for a campaign in Al-Rassan by spring.");
  chapter("tribute", "Six mules", 37, "X", "journey", 16, "Chapter 10 · Nino’s column in the Emin ha’Nazar",
    "Nino brings the tribute of Fibaz through the pass. Outlaws attack the Jaloñan company. The men watching from above have counted on that attack and let the two sides wear each other down.");
  chapter("defile", "The exit closed", 38, "X", "journey", 16, "Chapter 10 · Alvar at the south entrance",
    "Alvar’s party comes on foot to block the mouth of the valley. Fresh riders enter the fight. With both escorts and raiders overcome, the gold that would have armed Jaloña can be put to another use.");
  chapter("amputation", "A bandit’s son", 39, "X", "medicine", 16, "Chapter 10 · the brothers in the temporary camp",
    "Jehane prepares to amputate Abir ibn Tarif’s leg on open ground. Alvar takes Abir’s brother Idar aside with a flask of wine. Abir will return to Ragosa as her patient.");
  chapter("hostage", "Under escort", 40, "XI", "medicine", 17, "Chapter 11 · the two knives and the change of dress",
    "Two men take Jehane and Velaz under guard in full view of passers-by. Each person’s silence is bought with a threat against the other. Leaving Velaz behind, the men pass themselves off as colleagues on a visit to the princes.");
  chapter("shadows", "The wolf", 41, "XI", "home", [13, 17], "Chapter 11 · upstairs with Zabira’s sons",
    "An arrow stops an attacker. In the boys’ room Jehane finds the children absorbed in Ammar’s shadow play. Ziri has told the soldiers where to find Velaz. Husari is already on his way to free him.");
  chapter("poison", "A borrowed cure", 42, "XII", "medicine", 18, "Chapter 12 · Ramiro questions the doctor at Ines’s bedside",
    "The physician who saves the queen from poisoning has taught himself to read Kindath script. In the frontier forts he obtained the work of a doctor of Fezana. Only later will Ramiro learn how close the author is.");
  chapter("brawl", "Empty places", 42.5, "XII", "court", 18, "Chapter 12 · the quarrel at supper in Carcasia",
    "Seventeen men die when courtiers from Valledo and Ruenda draw swords. The party from Jaloña ate separately. By morning two kings have left Ramiro’s court and there are grounds for new accusations.");
  chapter("clothes", "Borrowed clothes", 43, "XII", "home", [11, 18], "Chapter 12 · Alvar and Husari · Rettino, Penguin p. 382",
    "Alvar dresses in Asharite clothes. The silk merchant chooses the plain shirt and leather vest of a northern soldier.");
  chapter("summons", "Both boys go", 44, "XIII", "home", 19, "Chapter 13 · the royal banner at the ranch",
    "On the morning Carnival begins in Ragosa, a company arrives for Diego. Fernan insists on coming too. Their mother is out on the estate when the brothers agree to join the army.");
  chapter("letter", "Ibero writes", 39.6, "XIII", "word", [17, 19], "Chapters 11 and 13 · Ibero writes to the High Cleric and recalls the letter",
    "In late autumn the family’s cleric wrote to Geraud de Chervalles in Esteren about Diego’s gift. The soldiers sent for Diego are the reply. Their banner has made the request look like Ramiro’s own.", "flashback");
  chapter("campaign", "Miranda objects", 45, "XIII", "word", [10, 19], "Chapter 13 · Miranda’s reply to Ibero · Taylor, p. 383",
    "Miranda disputes Ibero’s religious account of the coming war. She describes a bid for Fezana and the frontier territory. The gift he has advertised could mark her son for life as a sorcerer.");
  chapter("siege", "A ruler’s lesson", 46, "XIV", "court", [10, 20], "Chapter 14 · Almalik II with Ammar · Taylor, p. 415",
    "Almalik II explains why he courts the wadjis and encourages hostility towards the Kindath. He says his father did the same. Jehane is close enough to hear what this may mean for Fezana.");
  chapter("fall", "Across the square", 47, "XIV", "journey", 20, "Chapter 14 · Alvar looks past the torches",
    "Alvar sees Rodrigo falling down the wall of the barracks. The telling cuts away from Alvar and takes us back inside the room from which the Captain fell.");
  chapter("rope", "A second rope", 46.7, "XIV", "home", 20, "Chapter 14 · the letter to Miranda and the window below",
    "Rodrigo has been trying to write to Miranda when the attackers come. They have seen to his escape rope. The man who taught him the precaution has taken the room below and left his own rope ready.", "flashback");
  chapter("velaz", "Velaz dies", 48, "XIV", "medicine", [11, 20], "Chapter 14 · the attack at Carnival · Rettino, Penguin p. 477",
    "After the attack on Rodrigo, Jehane counts her servant among the dead. She fears that the fighting in the street is only the beginning.");
  chapter("tannery", "The tannery", 51, "XV", "court", 21, "Chapter 15 · the tanners reach the market square",
    "A leather buyer dies trying to help a sick child. Men carrying his body and those of two women they have killed meet a much larger crowd. The governor is receiving word of the northern army as the crowds join.");
  chapter("sixdays", "Six days west", 50, "XV", "journey", 21, "Chapter 15 · back to the morning after Carnival",
    "A day after Carnival five riders leave Ragosa, once Velaz and the soldier have been buried. What should take ten days takes six. From the rise east of Fezana they can see the dust of the Valledan army.", "flashback");
  chapter("shirts", "The same clothes", 51.5, "XV", "home", [11, 21], "Chapter 15 · after Carnival · Rettino, Penguin p. 497",
    "Alvar notices that he and Husari are still wearing the clothes they exchanged across cultures. The festival is over.");
  chapter("delay", "In the lane", 52, "XV", "word", 21, "Chapter 15 · Husari and Ammar before the gates",
    "Husari knows the butcher in the crowd by name. Ammar answers the charge about who escaped the Day of the Moat. While the men in the lane hesitate, others are getting through the houses.");
  chapter("window", "The whip", 53, "XV", "home", 21, "Chapter 15 · the children in the doorway",
    "A girl with a staff stands between a little boy and two men with knives. Alvar cannot reach her in time. Rodrigo can, from a window above. The two children will be among the company that leaves the city.");
  chapter("river", "Through the wall", 54, "XV", "medicine", 21, "Chapter 15 · the key and the river",
    "Jehane finds a hidden key and a way out to the water. Those who can swim help the others. Ramiro’s party is waiting on the far bank with Fernan, who tells them where his brother has been sent.");
  chapter("muster", "The tutor returns", 50.5, "XVI", "home", 22, "Chapter 16 · Ibero recalls the march to Carcasia",
    "Seven days after setting out from the ranch, Ibero catches up with the boys on the plain south of Carcasia. He has persuaded himself he can watch over them in the field. The army takes them south in the vanguard.", "flashback");
  chapter("trees", "Above the river", 53.5, "XVI", "word", 22, "Chapter 16 · Ramiro questions Diego by the trees",
    "Diego has seen his father on the hill and now senses him inside Fezana. Ramiro needs to know how to find him when he comes out. Diego’s answer helps the king lead fifty men to the river.", "flashback");
  chapter("division", "The safer place", 53.8, "XVI", "home", 22, "Chapter 16 · the king’s party divides at twilight",
    "Ramiro lets Fernan go to the walls but sends Diego west along the Tavares with Gonzalez and Ibero. In the village, Diego feels for the whereabouts of his family. All seem safe. Then he hears horses.", "flashback");
  chapter("aziz", "The ford", 52.5, "XVI", "journey", 22, "Chapter 16 · Aziz ibn Dabir recalls the approach",
    "A hundred men have gone west from Fezana on the south bank and crossed at a slow bend. The old king’s advisers foresaw where a besieging army would put its supplies. Aziz and two scouts crawl up to look.", "flashback");
  chapter("shield", "The oath kept", 55, "XVI", "home", [9, 22], "Chapter 16 · Rodrigo on the green · Chapter 6, the pledge",
    "The raiders have gone. Rodrigo finds Diego when he rolls the dead constable off him. Gonzalez had fought to defend the son of his rival. Miranda arrives from the north in time to see her son still alive.");
  chapter("torch", "By torchlight", 56, "XVI", "medicine", 22, "Chapter 16 · the operation in Orvilla",
    "Eliane relays Ishak’s words. The blind surgeon removes a piece of broken skull, then has his daughter check the wound. She finds two smaller fragments. The doctor who saved Ines assists them.");
  chapter("answer", "Ramiro explains", 57, "XVII", "word", [18, 23], "Chapter 17 · Rodrigo asks Alvar to accompany him",
    "Ramiro tells how he wrote to his brother after the physician identified the poison. The Ruendans found matching arrows at a Cartadan spy’s house. The two kings agreed to advance south at the same time.");
  chapter("offer", "Ammar refuses", 58, "XVII", "court", [11, 12, 23], "Chapter 17 · Kleander, Earthlight pp. 527–529 · Rettino, Penguin pp. 576–577",
    "Rodrigo offers Ammar a place on the Valledan side. Ammar’s answer reaches back to his memory of Silvenes. He cannot help conquer Al-Rassan.");
  chapter("choice", "Jehane chooses", 59, "XVII", "medicine", [11, 12, 23], "Chapter 17 · the two departures · Rettino, Penguin p. 585 · Kleander on the offer",
    "Jehane follows Ammar. They ride east past Fezana, well north of the river. After ten days they intercept the army of Ragosa on its way towards Cartada.");
  chapter("besieged", "Three fronts", 60, "XVIII", "court", 24, "Chapter 18 · news reaches Badir in Ragosa",
    "Valledo has taken Fezana. The king of Ruenda has broken into Salos at the river mouth. Ragosa still holds, but Mazur and Badir can see no safe way to surrender to the army outside.");
  chapter("boats", "Two boats", 59.5, "XVIII", "journey", 24, "Chapter 18 · the last raid in Ragosa’s service",
    "The account of the siege turns back to a fishing village on Lake Serrana. Ammar’s party kills the raiders before recognizing the king of Jaloña among them. Ammar has his men carry the body back to Ragosa.", "flashback");
  chapter("benedo", "A new king", 59.8, "XVIII", "court", 24, "Chapter 18 · Badir’s herald and the two commanders",
    "Fruela continues the invasion with her eldest son. Badir displays the king’s body and sends a warning. Benedo, now king himself, prevails on his mother to stop the public torture of prisoners.", "flashback");
  chapter("bargain", "A private letter", 61, "XVIII", "word", 24, "Chapter 18 · Yazir reads Mazur’s terms",
    "Across the straits Mazur’s letter reaches Yazir. The chancellor offers to remove the obstacle of a Kindath holding power over Asharites. Even the news of a landing in the south could lift the siege of his city.");
  chapter("straits", "The crossing", 62, "XVIII", "journey", 24, "Chapter 18 · Yazir and Ghalib at white moonset",
    "Yazir sends his answer ahead and orders the crossing to start next morning. He pictures a relay of horses and a bird carrying word to Ragosa. The autumn seas favour the voyage.");
  chapter("height", "On the hill", 68, "XVIII", "home", 24, "Chapter 18 · cut to a windy summer afternoon",
    "Two women stand above two armies near ruined Silvenes. Almost a year has passed since Yazir sailed. The account now turns back to the campaigns that put these armies below the hill.");
  chapter("ghalib", "A brother lost", 64, "XVIII", "journey", 24, "Chapter 18 · the first spring battle in the west",
    "In spring Rodrigo takes the field at the head of the western force. He kills Ghalib in his first open battle against the Muwardis since Diego was almost killed at Orvilla. The survivors withdraw towards Silvenes.", "flashback");
  chapter("lonza", "Fifteen days", 65, "XVIII", "journey", 24, "Chapter 18 · the ride east to Lonza and Ronizza",
    "Rodrigo leaves the king of Ruenda behind and rides east with his own men. Lonza falls fifteen days after his arrival. Ronizza offers to surrender but keeps its gates shut until Rodrigo’s herald comes.", "flashback");
  chapter("counter", "Two directions", 65.5, "XVIII", "journey", 24, "Chapter 18 · the ruin of the Ruendan force",
    "Yazir has put Ammar in command. Men from Cartada join the regrouped Muwardis and strike the Ruendans from the east and south. Rodrigo has to turn back west. The opposing forces gather near Silvenes.", "flashback");
  chapter("onehand", "One-hand", 62.5, "XVIII", "court", [15, 24], "Chapter 18 · the pardons at Cartada · Chapter 9, the guest",
    "The arrival of reinforcements from Arbastro brings news of an earlier change of ruler. In the autumn Yazir had Almalik II executed. Hazem, the prince who lost his hand in Yazir’s camp, now holds Cartada.", "flashback");
  chapter("termsmet", "Mazur’s price", 62, "XVIII", "word", 24, "Chapter 18 · Jehane’s recollection on waking",
    "Jehane remembers Mazur leaving the walls of Ragosa to die in Queen Fruela’s camp. Only in winter did she learn how his departure and the landing of the Muwardis in the same season were connected.", "flashback");
  chapter("duel", "The duel", 69, "XVIII", "journey", [11, 12, 24], "Chapter 18 · single combat · Rettino, Penguin p. 620 · Kleander, Earthlight p. 577",
    "Jehane sees the stroke. One of the two men falls, and the other kneels beside him at sunset. The telling leaves the survivor unnamed.");
  chapter("rebuilt", "Rebuilding", 73, "Epilogue", "home", [11, 25], "Epilogue · Alvar and his children · Rettino, Penguin pp. 621–623",
    "Alvar, now a physician like his wife Marisa, has made a home for his daughters in the rebuilt Kindath community. The reader still has to discover who survived the duel.", "epilogue");
  chapter("ships", "Harbour news", 74, "Epilogue", "word", 25, "Epilogue · the first ship from Esperaña in a month",
    "At the harbour Alvar hears the captain’s account. Cartada and Aljais have fallen, Tudesca has surrendered and Ramiro has ridden into the sea at the mouth of the Guadiara. Alvar hurries to get home ahead of the news.", "epilogue");
  chapter("survivor", "Ammar spared", 70, "Epilogue", "court", [11, 25], "Epilogue · Yazir’s decision · Rettino, Penguin p. 629",
    "The epilogue looks back. Yazir allowed the man who killed Rodrigo to go into exile. The slayer of the last khalif lived to see Sorenica.", "flashback");
  chapter("grandson", "A second Rodrigo", 74.5, "Epilogue", "home", 25, "Epilogue · Jehane reads Miranda’s letter aloud",
    "Miranda names Fernan as the Belmonte of the captain’s story. Diego is chancellor of the reunited kingdom. There is a new Rodrigo in the family, the son of Diego and his wife.", "epilogue");
  chapter("chapel", "The inscription", 71, "Epilogue", "word", 25, "Epilogue · Miranda recalls the spring ceremony",
    "Before the summer campaign Rodrigo’s remains were moved from the ranch to Esteren. Miranda chose words Ammar had sent her for the base of the statue in the royal chapel. Ramiro translated them himself.", "flashback");
  chapter("lament", "The lament", 75, "Epilogue", "word", [11, 25], "Epilogue · the lament · Rettino, Penguin p. 634",
    "The city of the opening murder returns among the cities Ammar mourns. The sound coming through an open window is children laughing.", "epilogue");
  chapter("glasses", "Three glasses", 75, "Epilogue", "home", [10, 25], "Epilogue · the last paragraph in Sorenica · Taylor, closing paragraph",
    "In the courtyard after dinner, the moon lights three full glasses left on a table, a bench and the rim of the fountain. Taylor reads the garden scene alongside the day’s news of political union.", "epilogue");
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const eras = [
    ["silvenes", "Silvenes and Fezana", "Prologue · I", "khalif"], ["fezana", "The camp", "II–III", "south"],
    ["village", "Orvilla", "IV", "farmers"], ["home", "The ranch", "V", "warning"],
    ["hunt", "The hunt", "VI", "hunt"], ["ragosa", "Two exiles", "VII–IX", "basket"],
    ["tribute", "The pass", "X–XII", "tribute"], ["festival", "Carnival", "XIII–XIV", "summons"],
    ["rescue", "Fezana", "XV–XVI", "tannery"], ["war", "Two armies", "XVII–XVIII", "answer"],
    ["after", "Sorenica", "Epilogue", "rebuilt"],
  ].map(([id, label, dates, first]) => ({ id, label, dates, t0: byId[first].order - .5 }));
  eras[0].t0 = 0;
  eras.forEach((era, i) => era.t1 = eras[i + 1]?.t0 ?? events.length + 1);
  const tick = (t, label) => ({ t, label, major: true });
  const steps = (id, t1) => [{ id, t0: 0, t1, mode: "linear" }];
  const connect = (from, to, kind, label, ref, locator, note, curve) =>
    ({ from, to, kind, label, books: [title], ...evidence(ref, locator, note), ...(curve && { curve }) });
  const links = [
    connect("boot", "rain", "convergence", "One approach", 0, "Chapter 5 · ¶1, 18",
      "The same boot lets us recognize the return to the rainy afternoon."),
    connect("birds", "moat", "retrograde", "The bodies", [5, 6], "Chapter 2 · the river · Chapter 3, the messenger",
      "The explanation of the birds comes after the cut back to Husari’s chamber. Victims of the massacre have drifted downriver.", 32),
    connect("raid", "fire", "causal", "A signal", 7, "Chapter 4 · the barn and the camp",
      "The fires the raiders light in Orvilla reveal them to the company outside Fezana.", -28),
    connect("sword", "parazor", "retrograde", "Same death", [7, 0], "Chapter 4 · Ziri’s sword · Chapter 5 · ¶2–4",
      "The killing Ziri carries out before his sisters returns as a grievance in Garcia’s memory.", -54),
    connect("question", "verdict", "causal", "A test repeated", [0, 9], "Chapter 5 · ¶65–68 · Chapter 6, Ramiro on the pastures",
      "The king draws his own inference from the line of attack. His reasoning echoes Miranda’s question.", 42),
    connect("fall", "rope", "retrograde", "The window", 20, "Chapter 14 · the two views of the barracks",
      "The fall that Alvar sees from across the square takes us back to the unfinished letter and Laín’s rope.", 24),
    connect("river", "trees", "retrograde", "A guide", [21, 22], "Chapters 15–16 · the reception across the Tavares",
      "From Alvar’s surprise at finding the king on the far bank the telling moves back to the boy who helped him find the spot.", -37),
    connect("bargain", "termsmet", "causal", "The agreement", 24, "Chapter 18 · Yazir reads and Jehane remembers",
      "A letter written without Badir’s permission brings an army across the straits. Jehane knows by winter what the rescue cost.", 46),
    connect("duel", "survivor", "convergence", "Who survived?", [11, 24, 25], "Duel and epilogue · Rettino, Penguin pp. 620, 629",
      "The consequences of the encounter in Yazir’s camp supply the name withheld at sunset.", -38),
  ];
  function route(name, time, note, ids) {
    const stops = ids.split(" ").map(id => byId[id]);
    return { name, time, note, stops: stops.map(e => e.name), refs: [...new Set(stops.flatMap(e => e.refs))] };
  }
  return {
    ...work, id: companion + "-timeline", name: "The split boot",
    note: "Read across for the telling and up for the order of events. A wet foot brings Garcia’s memory back to the present. After the duel Kay makes us wait until the epilogue for the survivor’s name. The numbered paragraphs belong only to the chapter 5 extract.",
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Order in the novel", cartouche: [270, 37],
      chronology: {
        basis: "The prologue precedes the market by fifteen years. Chapters 2–4 revisit a single day. Both mentions of the boot share a height. Chapter 16 retraces an evening from the far side of the river.",
        uncertainty: "Steps show sequence. The riding lesson is undated relative to the two births. Parallel scenes follow the telling where necessary. The crossing and Mazur’s departure share a season. Page numbers belong to each critic’s edition.",
        travel: "The walk from Orvilla brings Garcia to the ranch. Five riders leave Ragosa and reach Fezana in six days. Two ride back east. Nearly twenty years separate Ramiro’s ambitions at Orvilla from their fulfilment.",
        refs: [...new Set(events.flatMap(event => event.refs))],
      },
      warp: {
        mode: "narrative",
        readingScale: { unit: "passage", segments: steps("reading", events.length + 1), xLeft: 147, xRight: 1365 },
        storyScale: { unit: "sequence", segments: steps("journey", 84), yTop: 118, yBottom: 862 },
        storyLabel: "Order of events",
        storyTicks: [tick(1, "Silvenes"), tick(4, "Riders depart"), tick(7, "Market"), tick(12, "Orvilla"), tick(15, "Parazor"),
          tick(20, "One wet wood"), tick(24, "The question"), tick(29, "Exile"), tick(34, "Ragosa"),
          tick(39, "The pass"), tick(44, "Carnival"), tick(51, "Fezana"), tick(56, "Operation"),
          tick(62, "The straits"), tick(69, "The duel"), tick(75, "Sorenica")],
      },
      axis: { label: "Reading order", ticks: eras.map(e => tick((e.t0 + e.t1) / 2, e.dates)) },
      eras, events,
      tracks: [
        { id: "journey", label: "The riders", kind: "thread", tint: "#96503a" },
        { id: "word", label: "Testimony", kind: "thread", tint: "#126159" },
        { id: "medicine", label: "The physician", kind: "thread", tint: "#663a66" },
        { id: "home", label: "The households", kind: "thread", tint: "#886329" },
        { id: "court", label: "The courts", kind: "thread", tint: "#354f82" },
      ], links,
      annotations: [
        { at: [362, 263], width: 310, title: "One ride through the wood",
          text: "When the split boot reappears we know why Garcia is here. Miranda has to work it out for herself." },
        { at: [262, 398], width: 272, title: "The king at the river",
          text: "Alvar crosses in darkness to find Ramiro waiting. In the next chapter we go back to the boy whose second sight brought the king there." },
        { at: [1040, 533], width: 278, title: "On the hill at Silvenes",
          text: "Two women stand above the armies. Before we learn their names, Kay turns back to the battles that brought their men together." },
        { at: [914, 695], width: 336, title: "Who reaches the king?",
          text: "The ranch extract ends with the survivors walking west. At the hunt Ramiro has Ibero’s deposition. His own argument turns again on the direction of the charge." },
      ],
    },
    books: book([
      route("The return to the wood", "Chapter 5 · ¶1–81", "The remembered journey catches up with the wet stocking just before the riders discover the traps.",
        "boot parazor orvilla lobar four two rain order halt claim question report west"),
      route("Jehane’s day", "Chapters 1–4", "Begin with an inherited flask. Revisit the reasons for the doctor’s anger before following her out of the city.",
        "market flask soldiers moat refuge study birth farmers mules raid fire sword wound"),
      route("The price of protection", "Chapters 2–6", "What a new recruit heard in the yard bears on two officers’ public promises in the forest.",
        "south wagon witness birds mules fire terms hunt verdict exile oath"),
      route("The household on watch", "Chapters 4–6", "Follow the warning backwards to a lesson in riding and forward to the king’s decision about the family.",
        "warning lesson gullies halt question report west verdict oath"),
      route("What survives Carnival", "Ragosa to Sorenica", "Alvar and Husari keep their borrowed clothes. The choice of sides will force others apart.",
        "court fight clothes campaign siege velaz shirts offer choice duel rebuilt"),
      route("A crown for the guest", "Chapters 7–11 and 18", "Two sons are in fosterage. The eldest rules. Another prince is detained beyond the straits. The death of the Lion sends the other princes in search of protectors.",
        "basket banished foster court guest hostage shadows straits onehand"),
      route("Badir’s captains", "Chapters 8–11 and 18", "Track the company from a public challenge to the pass near Fibaz. The family they spare there will send men to the field near Silvenes.",
        "fight tribute defile amputation hostage shadows counter onehand"),
      route("The queen’s doctor", "Chapters 9, 12 and 16–17", "A reader of Ishak’s treatise changes the course of the northern dispute and gets to assist its author in Orvilla.",
        "appeal poison brawl torch answer offer"),
      route("Two windows", "Chapters 12–15", "Stay with Alvar through two rescues at windows. In Ragosa he sees the Captain fall. In Fezana, looking across a street again, he sees what Rodrigo can do from above.",
        "clothes fall rope velaz sixdays shirts delay window river"),
      route("Both banks of the Tavares", "Chapters 13–17", "The river is crossed before the reader knows why Ramiro has come there. Follow the boys back to the ranch and south with the vanguard until the two accounts meet.",
        "summons letter campaign tannery sixdays delay river muster trees division aziz shield torch answer"),
      route("The campaign in three kingdoms", "Chapters 17–18", "Three kings attack on separate fronts. A landing changes the siege of Ragosa. From a hill above Silvenes, look back to the two commanders’ last campaign.",
        "answer offer choice besieged boats benedo bargain straits height ghalib lonza counter onehand termsmet duel"),
      route("Two accounts of victory", "Epilogue", "One announcement travels in a ship captain’s voice, the other in a mother’s handwriting. Miranda tells her old friends what the campaign and the children have made of the Belmonte name.",
        "rebuilt ships survivor grandson chapel lament glasses"),
      route("Ammar’s two gardens", "Prologue and epilogue", "The man who killed the last khalif remembers his city at the end. Look for the change in what can be heard in the garden.",
        "khalif court fight offer duel survivor lament glasses"),
    ]),
  };
}

// A row of royal marriages and two generations at Orvilla put the two
// threatened households beside the families whose losses start the feud.
function kin() {
  const houses = [
    ["rada", "De Rada", "#8a402e"], ["belmonte", "Belmonte", "#185e5a"],
    ["sancho", "Sancho’s line", "#69416b"], ["jalona", "Bermudo’s court", "#805029"],
    ["ferrieres", "Ferrieres", "#344c73"], ["orvilla", "Ziri’s family", "#735137"],
    ["cartada", "Cartada", "#96382e"], ["fezana", "Ishak’s household", "#2c5561"],
  ].map(([id, name, color]) => ({ id, name, color }));
  const nodes = [], edges = [], unions = [];
  const card = (house, id, x, y, generation, name, epithet, proof, major = false, w = 140) =>
    nodes.push({ id, name, epithet, at: [x, y], generation, house, size: major ? 16 : 15, w, h: 60, major, solid: major, ...proof });
  const tie = (from, to, kind, label, note, options = {}) =>
    edges.push({ from, to, kind, ...(label && { label, pinLabel: true }), note, ...options });
  const marry = (a, b, children, note, options = {}) =>
    unions.push({ partners: [a, b], children, kind: "marriage", note, ...options });

  card("rada", "parazor", 149, 414, 0, "Parazor", "Killed near Fezana",
    cite("2–4, 61–62", "For all his contempt for his cousin in private, Garcia invokes Parazor’s death in public when Miranda reminds him of his oath."));
  card("rada", "garcia", 359, 414, 0, "Garcia de Rada", "Leads the raid",
    cite("1–5, 51–65", "In the wood he has already chosen his revenge. He speaks first of horses when Miranda asks him to explain himself."), true, 166);
  card("rada", "constable", 578, 414, 0, "The constable", "Gonzalez de Rada",
    evidence([0, 1, 5, 9], "Chapter 5 · ¶7, 10–13, 16, 19 · Chapters 2 and 6, the two oaths",
      "Garcia’s brother has taken Rodrigo’s former office. Garcia dispatches four men to report to him and to complain to the king. At the hunt Gonzalez will swear to guard the very household he threatened at Esteren."), false, 164);
  card("belmonte", "miranda", 359, 572, 0, "Miranda", "On the wall",
    cite("45–49, 65–77", "Miranda Belmonte d’Alveda asks why the raiders chose the wall. Then she asks whether she and her sons were to pay for Rodrigo’s actions."), true, 166);
  card("belmonte", "rodrigo", 578, 572, 0, "Rodrigo Belmonte", "Absent from the ranch",
    cite("18–19, 51–62, 78–79", "Garcia blames Rodrigo for Parazor’s death. Miranda says that protecting the territory near Fezana was her husband’s duty as an officer of the king."), false, 174);
  card("belmonte", "fernan", 305, 687, 1, "Fernan", "Identifies Garcia",
    evidence([0, 8], "Chapter 5 · ¶35–38, 42–47, 78–80 · opening, the ambush",
      "Older by fifteen minutes, Fernan positions the bowmen with a lesson of Rodrigo’s in mind. He tells his mother who stands below her. Later he ventures an opinion about what his father would have wanted."), false, 124);
  card("belmonte", "diego", 451, 687, 1, "Diego", "Gives the warning",
    evidence([0, 8], "Chapter 5 · ¶42–45, 77–81 · opening, the stable",
      "His family have learned to trust Diego’s visions. He warns Miranda in the stable, then joins Fernan outside. Miranda names both when she orders them to take the mounts and weapons. Her sons answer together."), false, 129);
  tie("parazor", "garcia", "kin", "Cousins", "Chapter 5 · ¶2–4, 61 · Garcia claims the right to avenge Parazor.");
  tie("garcia", "constable", "kin", "Brothers", "Chapter 5 · ¶10–13, 47 · Fernan identifies the stranger by his brother’s office.");
  tie("miranda", "garcia", "bond", "She questions him", "Chapter 5 · ¶49–76 · Miranda tests Garcia’s explanation and shoots him.");
  tie("constable", "rodrigo", "bond", "An oath of care", "Chapter 6 · End of the hunt · The king accepts the pledge Gonzalez gives his rival.");
  marry("miranda", "rodrigo", ["fernan", "diego"],
    "Chapter 5 · ¶18–19, 42–47, 77–80 · Garcia remembers the marriage. The boys answer Miranda as their mother and Fernan speaks of his father.",
    { label: "Wed", pinLabel: true, weight: 3, busY: 629 });
  card("belmonte", "wife", 605, 687, 1, "Diego’s wife", "Mother of Rodrigo",
    evidence(25, "Epilogue · news from Miranda", "Miranda assures Alvar and Jehane that her daughter-in-law is well after the birth. The letter does not give the mother’s name."), false, 130);
  card("belmonte", "grandson", 528, 839, 2, "Rodrigo", "Miranda’s grandson",
    evidence(25, "Epilogue · Miranda’s first grandchild", "Diego’s son bears his grandfather’s name. In the same letter, Miranda tells of moving the elder Rodrigo’s bones from the ranch to the royal chapel in Esteren."), false, 175);
  marry("diego", "wife", ["grandson"],
    "Epilogue · Miranda’s letter from Esperaña names the child born to Diego and his wife.");

  const partition = note => evidence([2, 9], "Principal Characters · Esperaña · Chapter 6, Ines recalls Sancho’s will", note);
  card("jalona", "fruela", 119, 129, -1, "Fruela", "Queen of Jaloña",
    evidence(2, "Principal Characters · Jaloña", "Fruela is married to Bermudo. The list names Count Nino di Carrera as a favourite of both spouses."));
  card("jalona", "bermudo", 286, 129, -1, "Bermudo", "Sancho’s brother",
    partition("Sancho’s brother takes Jaloña when Ramiro goes west. As king he is the uncle against whom the two brothers must reckon."));
  card("jalona", "benedo", 202, 208, 0, "Benedo", "King after Bermudo",
    evidence(24, "Chapter 18 · Fruela’s army at Ragosa",
      "The eldest son takes command with his mother when the king fails to return. The queen and the new king differ over the threat to his father’s body."));
  card("sancho", "sancho", 505, 144, -1, "Sancho the Fat", "King of Esperaña",
    partition("One ruler leaves three kingdoms. Sancho’s will sets his sons apart, while the marriage he arranges for Ramiro draws a princess across the mountains."), true, 176);
  card("ferrieres", "ferrieres", 790, 144, -1, "King of Ferrieres", "Ines’s father",
    partition("His younger daughter comes west to marry Sancho’s son. Ines remembers the hopes the clerics placed in her influence over him."), false, 162);
  card("sancho", "bearte", 119, 278, 0, "Bearte", "Queen of Ruenda",
    evidence(2, "Principal Characters · Ruenda", "The queen’s marriage identifies the third court in the partition. Sanchez is the youngest of Sancho’s sons."));
  card("sancho", "sanchez", 286, 278, 0, "Sanchez", "Ruenda",
    evidence([2, 5], "Principal Characters · Ruenda · Chapter 2, the warning to Gonzalez",
      "Rodrigo includes Ramiro’s brother in Ruenda among the neighbours against whom the king guarantees Fezana protection."));
  card("sancho", "raimundo", 452, 278, 0, "Raimundo", "Late king of Valledo",
    evidence([2, 5, 7, 9], "Chapters 2, 4 and 6 · the coronation story, the accusation and the verdict",
      "Sancho’s eldest son had Rodrigo as his constable. The king’s sudden death remains unexplained. In Orvilla Rodrigo accuses Garcia of poisoning him. Ramiro calls the accusation slander."));
  card("sancho", "ramiro", 620, 278, 0, "Ramiro", "Jaloña to Valledo",
    partition("Sancho’s will gives him Jaloña. He takes Valledo on Raimundo’s death and loses Jaloña to his uncle."), true);
  card("ferrieres", "ines", 790, 278, 0, "Ines", "Queen of Valledo",
    partition("Ines measures the success of her marriage by Ramiro’s faith. He has brought back from exile a liking for Asharite customs that alarms her."));
  tie("bermudo", "sancho", "kin", "Brothers", "Principal Characters · Jaloña · Sancho’s brother rules a kingdom originally left to a nephew.");
  for (const child of ["raimundo", "ramiro", "sanchez"])
    tie("sancho", child, "parent", "", "Principal Characters · Esperaña and its three kingdoms · Chapter 6, Ines recalls Sancho’s three sons and the will.");
  tie("ferrieres", "ines", "parent", "", "Chapter 6 · Ines is the younger daughter of the king across the mountains.");
  marry("bermudo", "fruela", ["benedo"], "Principal Characters · The royal pair of Jaloña. Chapter 18 identifies their eldest son at Ragosa.");
  marry("sanchez", "bearte", [], "Principal Characters · The royal pair of Ruenda.");
  marry("ramiro", "ines", [], "Chapter 6 · Sancho arranged his son’s marriage to the princess of Ferrieres.");

  const village = note => evidence(7, "Chapter 4 · Abirab calls Jehane and Ziri takes the sword", note);
  card("orvilla", "father", 986, 144, 0, "Aram ibn Dunash", "Ziri’s father",
    village("Aram tries to defend the house by the mill with a bow inherited from his own father. Ziri is on the barn roof across the village. He will learn of both deaths from Jehane."), false, 126);
  card("orvilla", "mother", 1137, 144, 0, "Ziri’s mother", "Abirab’s sister",
    village("Abirab brings the physician to her pregnant sister. Jehane’s inability to save her brings the doctor back into the circle of soldiers."), false, 128);
  card("orvilla", "abirab", 1291, 144, 0, "Abirab", "The children’s aunt",
    village("Jehane knows her from the weekly market by the eggs she brings. The aunt can ask for help because her physician has come with the riders."), false, 126);
  card("orvilla", "ziri", 1028, 256, 1, "Ziri ibn Aram", "Fourteen years old",
    village("Rodrigo lets Ziri take up Alvar’s sword against Parazor. After killing the man who killed both parents, Ziri returns the sword and leads his sisters away."), true, 172);
  card("orvilla", "sisters", 1230, 256, 1, "Ziri’s two sisters", "With Jehane",
    { ...village("The two girls see their brother kill Parazor. Jehane realizes too late that she could have shielded them. She holds them until Ziri returns."), kind: "lineage" }, false, 176);
  marry("father", "mother", ["ziri", "sisters"], "Chapter 4 · Abirab speaks of her sister and her sister’s husband. Ziri leaves with his two sisters.");
  tie("mother", "abirab", "kin", "", "Chapter 4 · Abirab identifies the wounded woman as her sister.");

  card("cartada", "almalik", 966, 414, -1, "King Almalik", "The Lion of Cartada",
    evidence([2, 3, 4, 6], "Prologue · Chapters 1 and 3, the king’s gifts",
      "Almalik disputes the last khalif’s consecration. Fezana falls to his growing kingdom. He rewards the doctor who delivers his sons, then orders that same man blinded and silenced."), true, 172);
  card("cartada", "zabira", 1260, 414, -1, "Zabira", "Musician at court",
    evidence([2, 6, 13], "Chapters 3 and 7 · the operation and the conversation before dawn",
      "The king’s courtesan survives the birth of the fourth son and returns to her music. She sends both her boys to Badir before their father dies. The elder was a possible rival to the heir."), false, 166);
  card("cartada", "prince", 790, 545, 0, "Prince Almalik", "Eldest son and heir",
    evidence([2, 4, 10], "Principal Characters · Chapter 1, the new wing · Taylor, Almalik II, p. 415",
      "The king’s namesake comes to Fezana with troops for the dedication. As ruler himself he invokes his father’s example when explaining how he uses the wadjis against the Kindath."));
  card("cartada", "hazem", 946, 545, 0, "Hazem", "Second son",
    evidence([2, 15, 24], "Principal Characters · Cartada · Chapters 9 and 18, the stay with Yazir and the pardons",
      "The second son appeals to the Muwardis, who hold him through the winter. He succeeds his elder brother when Yazir intervenes."));
  card("cartada", "third", 1103, 545, 0, "Third son", "The glass flask",
    evidence([4, 13], "Chapters 1 and 7 · the gift from Lonza and the question of succession",
      "Ishak directs the midwives from behind a screen. The reward for saving Zabira’s elder son will pass from the doctor to his daughter. The boy is still too young to succeed when his father dies."));
  card("cartada", "fourth", 1281, 545, 0, "Fourth son", "Saved with Zabira",
    evidence([6, 17], "Chapters 3 and 11 · the operation and the boy in Ragosa", "Ishak saves mother and child four years before Jehane’s visit to his room. No screen shields him now. In Ragosa it is his daughter who hears the small boy ask if the men have gone."));
  marry("almalik", "zabira", ["third", "fourth"], "Chapter 3 · Zabira bears the fourth son. Chapter 7 identifies her as mother of both younger princes.",
    { kind: "liaison", label: "Courtesan", pinLabel: true, at: [1135, 414], busY: 485 });
  for (const son of ["prince", "hazem"])
    tie("almalik", son, "parent", "", "Principal Characters · Cartada · Chapter 7 distinguishes the two elder princes from Zabira’s sons.");

  card("fezana", "ishak", 1028, 671, -1, "Ishak", "Physician and teacher",
    evidence([4, 6, 23], "Chapters 1, 3 and 17 · market lessons, the upstairs room and Ramiro’s promise",
      "Jehane inherits the flask and her father’s place by the fountain. Even after his blinding she argues with his lessons. Ishak’s writings help save the queen of Valledo, earning the king’s protection for his family."), false, 170);
  card("fezana", "eliane", 1254, 671, -1, "Eliane bet Danel", "Mother of Jehane",
    evidence([2, 6, 22], "Chapters 3 and 16 · the patient in hiding and the wounded boy", "Eliane married Ishak at twenty. She prepares his remedies and opens the house to her daughter’s patient. In Orvilla she interprets her husband’s directions as the two physicians work on Diego."), false, 183);
  card("fezana", "jehane", 1042, 762, 0, "Jehane bet Ishak", "Physician of Fezana",
    evidence([4, 6, 7], "Chapters 1, 3 and 4 · Cartada Gate, the family house and Orvilla",
      "Her father’s practice puts Jehane among both city merchants and village families. She helps Husari escape, then rides to the burning village where Abirab asks for her."), true, 185);
  card("cartada", "ammar", 815, 762, 0, "Ammar", "Guardian of the heir",
    evidence([2, 3, 11], "Principal Characters · Prologue · Rettino, pp. 585 and 634",
      "Ammar ibn Khairan serves the father and guards the heir. The man who saw Silvenes lose its last khalif survives to lament Al-Rassan in Sorenica."), true, 164);
  card("fezana", "velaz", 1277, 762, 0, "Velaz", "The physician’s aide",
    evidence([6, 20], "Chapters 3 and 14 · the way home and the vigil after the attack",
      "Freed from slavery, Velaz chose to stay with the family. He served father and daughter. He took Ishak’s name on adopting the Kindath faith."), false, 164);
  marry("ishak", "eliane", ["jehane"], "Chapter 3 · Eliane recalls her marriage. Jehane pauses outside her father’s door.");
  card("fezana", "children", 929, 852, 1, "Their children", "Sorenica",
    { ...evidence(25, "Epilogue · after dinner", "The children of Ammar and Jehane join the celebration at Alvar’s house. Late that evening their parents take them home nearby. The passage does not give their names."), kind: "lineage" }, false, 162);
  marry("ammar", "jehane", ["children"], "Epilogue · Ammar joins his wife in the kitchen in Sorenica. They leave together with their children.");
  tie("ammar", "prince", "bond", "", "Principal Characters · Almalik appoints his adviser guardian of his heir.");
  tie("velaz", "jehane", "bond", "Aide", "Chapter 1 · the market · Chapter 3 · Velaz works beside two generations of physicians.");
  tie("fourth", "ishak", "bond", "Delivery", "Chapter 3 · The child and his mother survive Ishak’s operation.",
    { via: [[1281, 602], [1028, 602]] });

  const text = (x, y, words, size, italic = false) => ({ at: [x, y], text: words, size, italic });
  const draw = (points, weight, stroke = "pen", fill) => ({
    path: "M" + points.map(p => p.map(Math.round).join(" ")).join(" L"), weight, stroke, fill,
  });
  const bow = arc(155, 661, 78, 68, 180, 360, 26);
  const vignettes = [{
    name: "The price", ...cite("45, 61–65, 69–76", "Miranda holds a bow as she asks who was to pay for the death of Garcia’s cousin."),
    marks: [
      text(155, 554, "Who was to pay?", 22),
      draw(bow, 5, "trim"), draw([bow[0], [155, 696], bow.at(-1)], 2),
      draw([[155, 716], [155, 580]], 2),
      draw([[155, 574], [148, 591], [155, 588], [162, 591], [155, 574]], 2, "pen", "pen"),
      ...[-1, 1].map(d => draw([[155, 679], [155 + d * 8, 690], [155 + d * 8, 710], [155, 701]], 1, "pen", "trim")),
      text(155, 763, "Garcia invokes a cousin.", 16, true), text(155, 794, "Miranda names her sons.", 16, true),
    ],
  }, {
    name: "A father’s opinion", ...cite("77–81", "The sons answer in unison only after Fernan has spoken up about his father."),
    marks: [text(329, 759, "He questions the shot.", 16, true), text(329, 790, "Both obey their mother.", 16, true)],
  }];
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  function thread(key, name, time, note, steps) {
    const visits = steps.map(([id, label, ref, locator, detail]) => ({
      id: key + "/" + id, place: byId[id].name, label, ...evidence(ref, locator, detail),
    }));
    return { name, time, note, visits, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))] };
  }
  const routes = [
    thread("partition", "Sancho’s three kingdoms", "Principal Characters · Chapters 1, 2 and 6",
      "Follow the will through the displacement of two crowns. The surviving brothers have an uncle for a rival.", [
        ["sancho", "Three shares", 9, "Chapter 6 · Ines remembers the will", "Sancho makes each son a ruler. The division gives no share to his brother."],
        ["raimundo", "The eldest dies", [2, 9], "Chapter 6 · the hearing", "The king’s death opens the question of who will rule Valledo. Its cause is still disputed at the hearing."],
        ["ramiro", "A second crown", 9, "Chapter 6 · Ines recalls the move west", "Already ruler in mountainous Jaloña, Ramiro claims his late brother’s richer kingdom."],
        ["bermudo", "The uncle rises", 9, "Chapter 6 · Ines on Jaloña", "Bermudo seizes the first crown while his nephew holds the second."],
        ["sanchez", "The third neighbour", [2, 4, 5], "Chapter 1 · the three kings · Chapter 2, the parias", "The ruler of Ruenda remains a threat to the territory Ramiro is paid to protect. For Jehane their rivalry is what keeps Cartada safe."],
      ]),
    thread("office", "Who commands Valledo?", "Chapters 2, 4 and 6",
      "The succession changes the constable. A public oath eventually puts the new officer in charge of his predecessor’s safety at home.", [
        ["raimundo", "The old reign", 5, "Chapter 2 · palace yard", "Under Raimundo the royal constable was the Captain."],
        ["rodrigo", "Allegiance", 5, "Chapter 2 · Alvar on the coronation", "Alvar doubts the tavern tale about an oath demanded of the king. What stands is Rodrigo’s own oath."],
        ["ramiro", "A different officer", [1, 5], "Chapter 2 · the appointment", "Ramiro accepts the Captain’s fealty while giving the post to a rival."],
        ["constable", "A brother’s immunity", 5, "Chapter 2 · behind the wagon", "Gonzalez wants the tribute mission to pass over his brother’s raiding. Rodrigo insists the guarantee covers Valledan attacks too."],
        ["garcia", "The cost of disobedience", [7, 9], "Chapters 4 and 6 · surrender and sentence", "Garcia raids the protected village, surrenders and breaks parole. Ramiro refuses to let his brother carry on the quarrel."],
        ["miranda", "A rival for a protector", 9, "Chapter 6 · the accepted oaths", "In Rodrigo’s absence the de Rada constable will guard the family as his own. Rodrigo has declined the guarantee of his rival’s life."],
      ]),
    thread("feud", "The two sets of children", "Chapters 4 and 5",
      "Parazor kills two parents. The vengeance Garcia plans puts another family’s children in danger.", [
        ["abirab", "A call for the doctor", 7, "Chapter 4 · beside the burning house", "The woman from the market leads Jehane to her dying sister."],
        ["mother", "Two deaths in one family", 7, "Chapter 4 · the accusation", "The killer of Ziri’s father has also attacked his mother. Jehane brings the news to Rodrigo."],
        ["ziri", "A borrowed weapon", 7, "Chapter 4 · the sword returned", "Ziri faces the man who killed both his parents while his own sisters look on."],
        ["parazor", "A nobleman executed", [7, 0], "Chapter 4 · the man in red · Chapter 5 · ¶2–4", "A claim to ransom fails to protect Parazor. His cousin first disowns his conduct."],
        ["garcia", "The grievance revived", 0, "Chapter 5 · ¶2–5, 15", "On the road Garcia makes that death grounds for an attack on Rodrigo’s family."],
        ["miranda", "The price named", 0, "Chapter 5 · ¶69–77", "Miranda names herself and her sons as the intended victims before she shoots."],
        ["fernan", "A son objects", [0, 8], "Chapter 5 · ¶78–80 · opening ambush", "After defending the ranch as his father taught him, Fernan invokes his absent father in questioning whether Garcia had to die."],
      ]),
    thread("flask", "The inheritance in the market", "Chapters 1, 3 and 14",
      "One commission connects a royal succession to the passing of a medical practice from father to daughter.", [
        ["third", "A difficult birth", 4, "Chapter 1 · the screen", "Guiding the midwives without seeing the mother, Ishak saves the third son."],
        ["almalik", "The gift from Lonza", 4, "Chapter 1 · the glassblower", "The grateful king commissions a decorated flask. Six years later it identifies the family booth."],
        ["zabira", "Another delivery", 6, "Chapter 3 · Zabira in labour", "The next crisis brings Ishak into the presence of the mother."],
        ["fourth", "Two survivors", 6, "Chapter 3 · the fourth birth", "The child lives and his mother returns to her music."],
        ["ishak", "A price for success", 6, "Chapter 3 · the king’s orders", "After offering lifelong security to the family, the king has the physician mutilated."],
        ["jehane", "The practice continues", 4, "Chapter 1 · the leather worker", "Jehane pours the sample from a poor father’s chipped vessel into her own father’s splendid flask."],
        ["velaz", "The family name", [6, 20], "Chapter 14 · Jehane beside Velaz", "Velaz also carried Ishak’s name. The soldiers pay their respects to the man who served both generations of doctors."],
      ]),
    thread("siege", "The death of Jaloña’s king", "Chapter 18",
      "A chance encounter in a fishing village changes command of the invading army. A son can now overrule his mother.", [
        ["ammar", "The shore at night", 24, "Chapter 18 · the boats", "Ammar leads twelve men up from the shore against a raiding party. They mean to stop the burning of villages."],
        ["bermudo", "An unexpected prize", 24, "Chapter 18 · the body of the raider", "When Ammar recognizes the dead king he insists on bringing him back to Ragosa."],
        ["fruela", "The command continues", 24, "Chapter 18 · the march on Ragosa", "Fruela has insisted on coming with the army. The disappearance of her husband fails to bring the campaign to an end."],
        ["benedo", "Royal authority", 24, "Chapter 18 · the ultimatum from the walls", "Badir threatens to desecrate the late king’s remains if the besiegers continue mutilating captives. Benedo persuades his mother to stop."],
      ]),
    thread("princes", "The princes of Cartada", "Chapters 7–11 and 18",
      "The new king gets rid of his father’s killer. His three brothers survive the change of power under two very different protectors.", [
        ["prince", "Banishment", 13, "Chapter 7 · the new king speaks", "The son who succeeds Almalik orders the man who helped him take the throne to leave his lands."],
        ["ammar", "A failed design", 13, "Chapter 7 · before dawn", "Ammar had thought to guide his pupil through the first days of his reign. He must find another court."],
        ["zabira", "An earlier decision", 13, "Chapter 7 · the destination of the princes", "Zabira has already chosen Ragosa. Badir has taken her sons into fosterage."],
        ["third", "The elder boy speaks", [13, 17], "Chapters 7 and 11 · the older claimant and the shadow play", "The boy who might have contested the throne if the king had lived longer asks for another performance when the danger has passed."],
        ["fourth", "The child Ishak saved", 17, "Chapter 11 · the younger boy speaks", "Jehane recognizes the younger of the two boys by the part her father played in bringing him into the world."],
        ["hazem", "One-hand", [15, 24], "Chapters 9 and 18 · Yazir’s guest and the pardons for Tarif’s family", "Ghalib takes a hand from the prince for laying it on his brother’s sleeve. Yazir has the reigning king executed. The pardons come from Hazem’s court."],
      ]),
    thread("protection", "The pledge at Orvilla", "Chapters 6 and 16–17",
      "The king entrusts Diego to the man sworn to guard the twins. After the attack two families take over that duty on the village green.", [
        ["constable", "A charge accepted", [9, 22], "Chapters 6 and 16 · the oath and the ride along the river", "The constable stays close to both boys on the southern march. He escorts Diego west when Ramiro takes Fernan to the river."],
        ["rodrigo", "The body on the green", 22, "Chapter 16 · Rodrigo finds Diego", "Rodrigo has to lift Gonzalez off his son. The man he confronted in Esteren died protecting Diego."],
        ["eliane", "An interpreter", 22, "Chapter 16 · Eliane stops Jehane", "Eliane understands her husband’s efforts to speak. He wants to examine Diego."],
        ["ishak", "The surgeon returns", 22, "Chapter 16 · the torchlight", "For the first time since his blinding Ishak takes up the instruments himself. Rodrigo holds the child still."],
        ["jehane", "Two fragments", 22, "Chapter 16 · the pincers", "At Ishak’s request Jehane checks for pieces of bone left behind. The queen’s physician assists them both."],
        ["ramiro", "A new guarantee", 23, "Chapter 17 · Rodrigo’s request", "Ramiro promises to protect the household of the doctor who saved Diego and whose writings saved Ines."],
      ]),
    thread("namesake", "The brothers in Esperaña", "Chapter 18 and Epilogue",
      "One son takes on Rodrigo’s work in war. The other holds a new office in the reunited kingdom and gives his child an old name.", [
        ["rodrigo", "Three armies", 24, "Chapter 18 · the spring offensive", "After the death of Gonzalez, Rodrigo is constable again. The forces of all three kingdoms answer to him."],
        ["fernan", "The next constable", 25, "Epilogue · the captain’s announcement and the letter", "The captain names Belmonte. Miranda’s letter makes clear which son took the last three cities with Ramiro. Fernan has inherited his father’s talent for war."],
        ["diego", "The first chancellor", 25, "Epilogue · the new title", "Ramiro creates a new office for Fernan’s twin. Miranda reports her country’s hopes for Diego in peacetime."],
        ["wife", "News of a birth", 25, "Epilogue · Miranda’s news of the mother", "The king’s new chancellor and his wife have made Miranda a grandmother."],
        ["grandson", "A name renewed", 25, "Epilogue · the letter read aloud", "Miranda expects the recipients to have guessed the name of her first grandson before they read it."],
        ["miranda", "A choice of words", 25, "Epilogue · the new tomb in Esteren", "Both sons want Rodrigo buried in the royal chapel. Miranda consents but insists on the words carved there."],
        ["ammar", "The epitaph", 25, "Epilogue · Miranda describes the statue", "Ammar sent her the lines long ago. The king translates them for the monument to the man Ammar killed."],
      ]),
    thread("lion", "The Lion and his heir", "Prologue to the siege debate",
      "The physician’s daughter has reason both to hate the king and to fear what might follow his defeat.", [
        ["ammar", "The last khalif", [3, 11], "Prologue · Garden of Desire · Rettino, p. 634", "Ammar kills Muzafar, remembering Almalik’s argument that the khalif lacked consecration. His final lament returns to Silvenes."],
        ["almalik", "Expansion", 4, "Chapter 1 · Fezana’s six gates", "The Lion’s conquests bring Fezana under his authority. His flagging control brings troops back repeatedly."],
        ["prince", "A lesson taken", [2, 4, 10], "Chapter 1 · the dedication · Taylor, p. 415", "The king sends his heir to Fezana. Later Almalik II explains his use of the wadjis against the Kindath by citing his father."],
        ["jehane", "A dangerous calculation", [4, 6], "Chapters 1 and 3 · the market and the walk home", "Jehane fears northern rule for her people. The deaths at the castle finally push her to act against the man she thought she needed."],
      ]),
  ];
  const band = (id, label, left, right, top, bottom) => ({ id, kind: "house", label, left, right, top, bottom });
  return {
    ...work, id: companion + "-kin", name: "The cost to a family",
    note: "Sancho leaves three crowns. The new king of Valledo changes constables. Follow the consequences down to the bow on the ranch wall. In Orvilla another family had already lost both parents. At right the survival of a king’s fourth child changes the future of a physician’s daughter. Curved bonds mark encounters and service. Zabira’s sons are fostered in Ragosa. The youngest Rodrigo takes his grandfather’s name.",
    geography: {
      chart: "genealogy", cartouche: [700, 43], houses, nodes, edges, unions, vignettes,
      bands: [
        band("sancho", "The partition of Esperaña", 32, 890, 76, 321),
        band("orvilla", "Orvilla · the children left behind", 905, 1368, 76, 310),
        band("rada", "De Rada · the family Garcia invokes", 32, 685, 329, 464),
        band("belmonte", "Belmonte · the household at risk", 32, 685, 516, 900),
        band("cartada", "Cartada · four sons of the Lion", 702, 1368, 329, 587),
        band("fezana", "Fezana", 702, 1368, 619, 900),
      ],
    }, books: book(routes),
  };
}

// Opening the reader’s card reveals a thought and a spoken order. Both
// end at the reader, never at Miranda or at the king.
function testimony() {
  const spec = [];
  const add = mark => spec.push({ ...mark, books: [title] });
  const text = (x, y, words, size, style = "title", tint = "ink") => add({
    mark: "text", at: [x, y], text: words, size, style, tint,
  });
  const rule = points => add({ mark: "rule", points, tint: "gold", weight: 1.4 });
  const card = (id, x, y, width, title, text, paragraphs, note, options = {}) => add({
    mark: "card", id, box: [x - width / 2, y - 34, width, 68], title, text, size: 23, shape: "plain",
    ...cite(paragraphs, note), ...options,
  });
  const link = (from, to, name, paragraphs, note, options = {}) => add({
    mark: "link", id: from + "-" + to, from, to, name, arrow: "end", weight: 2.4, tint: "teal",
    ...cite(paragraphs, note), ...options,
  });
  spec.push({ mark: "key", at: [1031, 50], size: 15, items: [
    { text: "Private knowledge", tint: "red", arrow: true },
    { text: "Argument at the wall", tint: "teal", arrow: true },
    { text: "Accounts and rulings", tint: "gold", arrow: true },
    { text: "No reply in the extract", tint: "gold", line: "dashed" },
  ] });
  text(670, 76, "What can Miranda know?", 41);
  text(670, 116, "Garcia gives her a reason. His direction gives her a question.", 18, "caption");
  rule([[38, 153], [1362, 153]]);
  rule([[327, 172], [327, 520]]);
  rule([[1032, 172], [1032, 520]]);
  rule([[38, 538], [1362, 538]]);
  rule([[38, 675], [1362, 675]]);
  text(177, 187, "Only the reader", 15, "heading", "red");
  card("thought", 177, 239, 260, "Leaving Orvilla", "Garcia’s private plan", "2–5, 15",
    "Garcia imagines an attack on Miranda in front of her children. Later he decides the boys must also die. These are his thoughts.");
  card("reader", 177, 351, 266, "The reader", "Open for the plan and order", "5, 15, 30",
    "We know that Garcia intends revenge on Miranda and her sons. We also hear him order the riders to leave the horses for later. Neither disclosure reaches Miranda in the passage.",
    { shape: "round", size: 25, weight: 2.8, tint: "red" });
  card("order", 177, 465, 260, "At the wood’s edge", "Garcia to his men", "28–31",
    "Garcia names the ranch as the first objective. He can take the horses afterwards. The men charge behind him.");
  link("thought", "reader", "A plan of revenge", "5, 15",
    "The reader follows Garcia’s imaginings on the walk from Orvilla and at Lobar.",
    { tint: "red", onFocus: "reader", side: "right", label: "Revenge", size: 15 });
  link("order", "reader", "The order of attack", "30",
    "Garcia tells his companions to put the horses second. Miranda has to work from the charge itself.",
    { tint: "red", onFocus: "reader", side: "right", label: "Horses can wait", size: 15 });

  const left = 450, mid = 680, right = 910;
  const silhouette = part => part.structures.map(s => "M" + s.points.map(p => p.map(Math.round).join(" ")).join(" L") + " Z").join(" ");
  text(left, 188, "His claim", 15, "heading");
  text(right, 188, "His choice", 15, "heading");
  add({
    mark: "shape", id: "horses", name: "Horses in the south", tint: "gold", fill: "gold", weight: 1.8,
    path: silhouette(horse(left - 8, 326, { scale: 5.2, gait: "stand" })),
    ...cite("51, 65–66", "Garcia says Rodrigo took his horses. The horses he would take in return are grazing south of the ranch, in plain view according to Miranda."),
  });
  add({
    mark: "shape", id: "charge", name: "A charge at the wall", tint: "teal", fill: "teal", weight: 1.8,
    path: silhouette(group(times(9, i => {
      const x = right - 63 + i * 14;
      return shape([[x, 326], [x, 228], [x + 6, 216], [x + 13, 228], [x + 13, 326]]);
    }), shape(box(right - 68, 253, 136, 6)), shape(box(right - 68, 299, 136, 6)))),
    ...cite("28–34, 38, 66–68", "The boy challenges Garcia’s description of the party as visitors. Miranda returns to the choice that Garcia made when he was still free to ride where he pleased."),
  });
  text(left, 364, "Horses to the south", 18, "caption");
  text(right, 364, "Straight at the wall", 18, "caption");
  card("walls", mid, 277, 225, "Why the wall?", "Miranda’s question", "65–68",
    "If horses were all he wanted, why did Garcia gallop towards the enclosure? The pasture lies to the south. The direction of his charge lets Miranda challenge his answer without knowing his private plan.",
    { shape: "round", size: 29, tint: "teal", weight: 4.5 });
  link("horses", "walls", "The visible pasture", "65–66",
    "Miranda knows where the horses graze. She says Garcia could have seen them.", { weight: 3.5 });
  link("charge", "walls", "The line of attack", "31–34, 66–68",
    "She asks about the charge before the halt. The later walk towards her under guard in paragraph 45 would prove little.", { weight: 3.5 });

  card("cousin", left, 458, 190, "A cousin", "Garcia invokes Parazor.", "58–65",
    "Reminded of his parole, Garcia invokes his cousin’s execution. Miranda asks whether judgment of Rodrigo belongs to the king.");
  card("price", mid, 458, 196, "Who pays?", "Miranda and her sons?", "69–75",
    "Miranda asks whether she and her sons were to pay for Rodrigo’s conduct. She puts it as a guess. Garcia never states his plan to her.", { tint: "teal", shape: "box", weight: 2 });
  card("lesson", right, 458, 190, "His answer", "A lesson for Rodrigo", "69–76",
    "Instead of naming what he meant to do to them, Garcia returns to the husband he wants to punish. Miranda shoots him.");
  link("walls", "price", "She presses him", "66–73",
    "When Miranda repeats the question, Garcia says her husband must pay a price. She asks who will bear it.");
  link("cousin", "price", "A family grievance", "61–65, 69–73",
    "Garcia maintains that a de Rada death requires an answer from Rodrigo.");
  link("price", "lesson", "He speaks of Rodrigo", "73–75",
    "Garcia’s answer leaves the particular threat to Miranda and the boys unspoken.");

  text(700, 571, "Esteren at the close of the extract", 15, "heading");
  card("complaint", 264, 617, 330, "A complaint sent", "Garcia’s four messengers", "4, 16–17",
    "Garcia takes the king’s tolerance for granted, yet sends men to lodge a complaint. The passage gives no audience at court.");
  card("judgment", 700, 620, 334, "The king’s reply", "None in this passage", "62, 77–81",
    "Miranda offers to answer the king herself. We see neither an audience nor a judgment.",
    { shape: "box", line: "dashed", weight: 2, tint: "gold" });
  card("leave", 1137, 617, 334, "Leave to report", "Miranda to the survivors", "76–81",
    "Miranda authorizes the men to report her execution of Garcia. They walk away to the west. We never hear them deliver her words.");

  // These statements are outside the excerpt. The knowledge Ibero claims
  // goes beyond the words Garcia actually speaks to Miranda.
  const document = (id, x, y, width, title, text, ref, locator, note, tint = "gold") => add({
    mark: "card", id, box: [x - width / 2, y - 35, width, 70], title, text,
    size: 20, shape: "page", tint, weight: 1.5, ...evidence(ref, locator, note),
  });
  const hearing = (from, to, name, ref, locator, note) => add({
    mark: "link", id: from + "-" + to, from, to, name, arrow: "end", weight: 2.4,
    tint: "gold", ...evidence(ref, locator, note),
  });
  text(1200, 188, "Before she speaks", 15, "heading");
  document("wagon", 1200, 250, 275, "Alvar overhears", "A threat behind a wagon", [1, 5], "Chapter 2 · the palace yard",
    "Gonzalez threatens the Captain’s sons. Rodrigo calls Alvar out of hiding, making it clear that someone else has heard. The threat comes from Garcia’s brother.");
  document("letter", 1200, 356, 275, "A letter arrives", "Miranda and the twins read it", 8, "Chapter 5 · the mare and the ambush",
    "Rodrigo reports an ugly exchange with the constable. We have no transcript of the letter. Both boys have read it by the time they name the approaching raider.");
  document("diego", 1200, 462, 275, "Diego gives warning", "He names Garcia to Fernan", 8, "Chapter 5 · stable and gullies",
    "In the stable Diego tells Miranda only that men are coming. At the ambush he confirms the younger de Rada’s identity to his brother. Fernan later tells his mother.");
  hearing("wagon", "letter", "What Rodrigo writes", [5, 8], "Chapters 2 and 5 · the wagon and the letter",
    "The parting exchange reaches the ranch in Rodrigo’s account. How much of the threat he repeats remains open.");
  hearing("letter", "diego", "What the boys know", 8, "Chapter 5 · the brothers in the rain",
    "The narrative recalls the letter just as Diego confirms Fernan’s guess. The letter and the vision give the twins different kinds of knowledge.");
  text(700, 708, "Chapter 6   ·   A hearing in the hunting wood", 19, "heading", "gold");
  text(700, 737, "The king weighs sworn accounts against the direction of the charge.", 17, "caption");

  const columns = [178, 515, 870, 1214];
  const hearingCard = (id, i, row, title, text, episode, note) =>
    document(id, columns[i], 799 + row * 96, 265, title, text, 9, "Chapter 6 · " + episode, note);
  hearingCard("ibero", 0, 0, "Ibero’s account", "Garcia indicated revenge", "the second parchment",
    "The cleric’s deposition makes revenge on Miranda and the boys explicit as Garcia’s purpose. In the exchange we read, Miranda supplies those names.");
  hearingCard("objection", 1, 0, "Gonzalez objects", "The cleric serves Rodrigo", "the interrupted ruling",
    "The constable attacks the independence of the man making the statement. His objection does not address the charge across the grass.");
  hearingCard("support", 2, 0, "No contradiction", "The direction matters too", "Ramiro answers Gonzalez",
    "The king says no survivor contradicts Ibero. He then notes where the riders went. The first point concerns the men’s reports. The second concerns their actions.");
  hearingCard("acquittal", 3, 0, "Miranda cleared", "The earlier parole was broken", "judgment on the killing",
    "Ramiro accepts that Miranda protected her children and the ranch. He has already said Garcia’s breach would have merited execution.");
  hearingCard("parias", 0, 1, "Rodrigo’s duty", "Protection extends to Orvilla", "the finding on the raid",
    "Husari is among those who have given statements. Ramiro rules that the tribute required Rodrigo to intervene, and accepts the order for Parazor’s death.");
  hearingCard("censure", 1, 1, "Two wrongs", "The wound and the accusation", "the finding on Raimundo",
    "The king censures the injury inflicted after surrender and the charge of poisoning Raimundo. He gives no explanation of his brother’s death.");
  hearingCard("sentence", 2, 1, "Exile", "Rodrigo must leave for two years", "sentence on the Captain",
    "The sentence concerns the Captain’s conduct at Orvilla. He gives the king his word that he will not serve Almalik.");
  hearingCard("surety", 3, 1, "A new obligation", "Gonzalez swears to protect them", "the final exchange",
    "The Captain asks for the constable’s oath in place of a bond on his life. Otherwise an enemy could strike at Valledo by harming his family. The king agrees.");
  const result = (from, to, title, note) => hearing(from, to, title, 9, "Chapter 6 · the hearing after the hunt", note);
  result("ibero", "objection", "Whose servant?", "The cleric’s sworn account prompts the constable to question his allegiance.");
  result("objection", "support", "The king answers", "Ramiro compares Ibero’s account with the surviving men’s statements and the observable direction.");
  result("support", "acquittal", "Grounds for the ruling", "The direction of the charge helps the king accept that Miranda was protecting her household.");
  result("parias", "censure", "Where duty stops", "The king separates protecting a village from what an officer may do to a man who has surrendered.");
  result("censure", "sentence", "The cause of exile", "Ramiro connects the Captain’s wound and words to the trouble that followed in Valledo.");
  result("sentence", "surety", "Who guards the family?", "Rodrigo’s absence makes the terms on which Gonzalez guarantees the family’s safety urgent.");
  return {
    ...work, id: companion + "-testimony", name: "Garcia’s defence",
    note: "Open “The reader” for Garcia’s private plan and his order to the men. Miranda has the direction of the charge, a letter and a warning. The dashed space is the silence at the end of the chapter 5 extract. Read the two rows below it for the separate judgments on Miranda and Rodrigo in chapter 6.",
    geography: { chart: "diagram", archetype: "board", cartouche: [201, 85], spec },
    books: book(),
  };
}

function write({ anchors, ...sheet }) {
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) return;
  const dir = process.argv[2] || path.join("data", sheet.id);
  references(sheet);
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit measures numeric positions before the manifest resolves named anchors.
    const names = new Map(Object.entries(anchors).map(([id, point]) => [point, id]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const place of Object.values(sheet.places.settlements)) place.at = names.get(place.at) || place.at;
    for (const road of sheet.land.roads) road.points = road.points.map(p => names.get(p) || p);
    writeJSON(path.join(dir, "places.json"), sheet.places);
    writeJSON(path.join(dir, "land.json"), sheet.land);
  }
  const { bytes } = weigh(spec);
  const limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  if (bytes >= limit) throw Error(sheet.id + " exceeds its plate budget");
  console.log(sheet.id, bytes, "bytes");
}

for (const view of [land, timeline, kin, testimony]) write(view());
