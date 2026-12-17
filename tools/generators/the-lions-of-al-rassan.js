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
// Later pages belong to the print editions quoted by the named critics.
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
  // movement at three other scales without inventing links between them.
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
  station("Open plateau", [1141, 552], [25, -20], "landmark");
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
  station("The family house", [710, 813], [5, 27]);
  station("Ishak’s study", [748, 773], [-6, -17]);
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
          passages.push({ from, to: place, directed: true, via });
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
    note: "The charge stops on the wet grass. The walk under guard comes later. The horses graze due south of the wall. The other panels follow the parias collectors, the return from Orvilla, Jehane’s escape and Ammar’s earlier visit to Silvenes. Each has its own scale. The palace plan, local paths, river courses and the two unnamed stops north of Orvilla are schematic. No frontier marker stood on the plateau. At the ranch the hollows flank the wood’s exit. The figures show different moments.",
    geography: { chart: "land", compass: [237, 459], cartouche: [204, 74], climate: "none", symbolScale: 1.08 },
    scene: drawing,
    land: {
      coast: [], forests: [country.map(shrink)], lakes: [ring(...pool, 85, 43, 18).map(shrink)],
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
        "The tribute road": [1105, 70, 0, 26, "plain"],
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
        "Fezana · the escape": [617, 613, 0, 19, "plain"],
        "Kindath Quarter": [705, 878, 0, 15, "plain"],
      },
      regions: {
        "Through the wood": panel(25, 31, 360, 460), "Wall and pasture": panel(315, 28, 810, 560),
        "Valledo": panel(825, 26, 1373, 398), "The tagra": panel(825, 330, 1373, 634),
        "Orvilla and Fezana": panel(825, 603, 1373, 931), "The Al-Fontina": panel(26, 578, 409, 932),
        "The Kindath Quarter": panel(426, 578, 808, 932),
      },
    }, passages, books: book(routes),
  };
}

// Reading steps run across the page. Story steps measure relative order,
// with room between the groups for undated intervals. They are not years.
function timeline() {
  const events = [];
  const chapter = (id, name, t, date, track, ref, episode, note, narrativeRole = "main") => {
    const order = events.length + 1;
    const major = ["khalif", "moat", "sword", "boot", "rain", "question", "exile", "court", "duel", "glasses"].includes(id);
    events.push({
      id, name, t, order, readingOrder: order, narrativeRole, track, date,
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
  chapter("court", "Badir’s court", 31, "Ragosa", "court", 11, "Ragosa · first meeting · Rettino, Penguin p. 220",
    "Ammar and Rodrigo recognize a likeness in one another at Badir’s court. Their encounter follows Rodrigo’s exile.");
  chapter("fight", "Back to back", 32, "Ragosa", "journey", 12, "Ragosa · first combat together · Kleander, Earthlight p. 226",
    "Ammar remembers fighting five men beside a man he had never met. Rodrigo’s movements seemed to answer his own.");
  chapter("clothes", "Borrowed clothes", 33, "Carnival", "home", 11, "Carnival · Alvar and Husari · Rettino, Penguin p. 382",
    "Alvar dresses in Asharite clothes. The silk merchant chooses the plain shirt and leather vest of a northern soldier.");
  chapter("campaign", "Miranda objects", 34, "Ibero", "word", 10, "Miranda’s reply to Ibero · Taylor, p. 383",
    "Miranda disputes Ibero’s religious account of the coming war. She describes a bid for Fezana and the frontier territory.");
  chapter("siege", "A ruler’s lesson", 35, "Siege", "court", 10, "Almalik II on withstanding a siege · Taylor, p. 415",
    "Almalik II explains why he courts the wadjis and encourages hostility towards the Kindath. He says his father did the same.");
  chapter("velaz", "Velaz dies", 36, "Carnival", "medicine", 11, "The attack at Carnival · Rettino, Penguin p. 477",
    "After the attack on Rodrigo, Jehane counts her servant among the dead. She fears that the fighting in the street is only the beginning.");
  chapter("shirts", "The same clothes", 37, "Afterwards", "home", 11, "After Carnival · Rettino, Penguin p. 497",
    "Alvar notices that he and Husari are still wearing the clothes they exchanged across cultures. The festival is over.");
  chapter("offer", "Ammar refuses", 38, "War", "court", [11, 12], "The parting · Kleander, Earthlight pp. 527–529 · Rettino, Penguin pp. 576–577",
    "Rodrigo offers Ammar a place on the Valledan side. Ammar’s answer reaches back to his memory of Silvenes. He cannot help conquer Al-Rassan.");
  chapter("choice", "Jehane chooses", 39, "War", "medicine", [11, 12], "The two departures · Rettino, Penguin p. 585 · Kleander on the offer",
    "Jehane follows Ammar. She knows what Miranda means to Rodrigo, who returns to the Valledan side.");
  chapter("duel", "The duel", 40, "Battle", "journey", [11, 12], "Single combat · Rettino, Penguin p. 620 · Kleander, Earthlight p. 577",
    "Jehane sees the stroke. One of the two men falls, and the other kneels beside him at sunset. The telling leaves the survivor unnamed.");
  chapter("rebuilt", "Rebuilding", 43, "Epilogue", "home", 11, "Epilogue · Alvar and his children · Rettino, Penguin pp. 621–623",
    "Alvar regards the rebuilding of a Kindath community as a chance to make a home for his children. The reader still has to discover who survived the duel.", "epilogue");
  chapter("survivor", "Ammar spared", 41, "Epilogue", "court", 11, "Epilogue · Yazir’s decision · Rettino, Penguin p. 629",
    "The epilogue looks back. Yazir allowed the man who killed Rodrigo to go into exile. The slayer of the last khalif lived to see Sorenica.", "flashback");
  chapter("lament", "The lament", 44, "Epilogue", "word", 11, "Epilogue · the lament · Rettino, Penguin p. 634",
    "The city of the opening murder returns among the cities Ammar mourns. The sound coming through an open window is children laughing.", "epilogue");
  chapter("glasses", "Three glasses", 44, "Epilogue", "home", 10, "Epilogue · the garden in rebuilt Sorenica · Taylor, closing paragraph",
    "On the day news of political union arrives, three glasses of wine remain together in a garden. The private company represents all three traditions.", "epilogue");
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const eras = [
    ["silvenes", "Silvenes and Fezana", "Prologue · I", "khalif"], ["fezana", "The camp", "II–III", "south"],
    ["village", "Orvilla", "IV", "farmers"], ["home", "The ranch", "V", "warning"],
    ["hunt", "The hunt", "VI", "hunt"], ["ragosa", "Ragosa and Fezana", "Carnival", "court"],
    ["war", "War", "Parting", "offer"], ["after", "Sorenica", "Epilogue", "rebuilt"],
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
    connect("duel", "survivor", "convergence", "Who survived?", 11, "Duel and epilogue · Rettino, Penguin pp. 620, 629",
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
        basis: "The prologue precedes the market by fifteen years. Chapters 2–4 revisit a single day. The two mentions of the boot in the chapter 5 extract share a height. Later episodes use the passages cited by Taylor, Rettino and Kleander.",
        uncertainty: "Steps indicate sequence. Fernan’s riding lesson took place years before the attack, with no date relative to the two births. The late political conversations are placed by narrative context. Page numbers belong to each critic’s edition.",
        travel: "The walk from Orvilla leads to the ranch. Two days after the messengers leave Garcia thinks of the unfulfilled promise. The next ten days take him to the wet wood. The last war and the epilogue occupy a shorter stretch of the telling here.",
        refs: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      },
      warp: {
        mode: "narrative",
        readingScale: { unit: "passage", segments: steps("reading", events.length + 1), xLeft: 147, xRight: 1365 },
        storyScale: { unit: "sequence", segments: steps("journey", 46), yTop: 118, yBottom: 862 },
        storyLabel: "Order of events",
        storyTicks: [tick(1, "Silvenes"), tick(4, "Riders depart"), tick(7, "Market"), tick(12, "Orvilla"), tick(15, "Parazor"),
          tick(20, "One wet wood"), tick(24, "The question"), tick(29, "Exile"), tick(33, "Carnival"), tick(40, "The duel"), tick(44, "Sorenica")],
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
  card("belmonte", "miranda", 359, 593, 0, "Miranda", "On the wall",
    cite("45–49, 65–77", "Miranda Belmonte d’Alveda asks why the raiders chose the wall. Then she asks whether she and her sons were to pay for Rodrigo’s actions."), true, 166);
  card("belmonte", "rodrigo", 578, 593, 0, "Rodrigo Belmonte", "Absent from the ranch",
    cite("18–19, 51–62, 78–79", "Garcia blames Rodrigo for Parazor’s death. Miranda says that protecting the territory near Fezana was her husband’s duty as an officer of the king."), false, 174);
  card("belmonte", "fernan", 359, 755, 1, "Fernan", "Identifies Garcia",
    evidence([0, 8], "Chapter 5 · ¶35–38, 42–47, 78–80 · opening, the ambush",
      "Older by fifteen minutes, Fernan positions the bowmen with a lesson of Rodrigo’s in mind. He tells his mother who stands below her. Later he ventures an opinion about what his father would have wanted."));
  card("belmonte", "diego", 578, 755, 1, "Diego", "Gives the warning",
    evidence([0, 8], "Chapter 5 · ¶42–45, 77–81 · opening, the stable",
      "His family have learned to trust Diego’s visions. He warns Miranda in the stable, then joins Fernan outside. Miranda names both when she orders them to take the mounts and weapons. Her sons answer together."));
  tie("parazor", "garcia", "kin", "Cousins", "Chapter 5 · ¶2–4, 61 · Garcia claims the right to avenge Parazor.");
  tie("garcia", "constable", "kin", "Brothers", "Chapter 5 · ¶10–13, 47 · Fernan identifies the stranger by his brother’s office.");
  tie("miranda", "garcia", "bond", "She questions him", "Chapter 5 · ¶49–76 · Miranda tests Garcia’s explanation and shoots him.");
  tie("constable", "rodrigo", "bond", "An oath of care", "Chapter 6 · End of the hunt · The king accepts the pledge Gonzalez gives his rival.");
  marry("miranda", "rodrigo", ["fernan", "diego"],
    "Chapter 5 · ¶18–19, 42–47, 77–80 · Garcia remembers the marriage. The boys answer Miranda as their mother and Fernan speaks of his father.",
    { label: "Wed", pinLabel: true, weight: 3, busY: 681 });

  const partition = note => evidence([2, 9], "Principal Characters · Esperaña · Chapter 6, Ines recalls Sancho’s will", note);
  card("jalona", "fruela", 119, 144, -1, "Fruela", "Queen of Jaloña",
    evidence(2, "Principal Characters · Jaloña", "Fruela is married to Bermudo. The list names Count Nino di Carrera as a favourite of both spouses."));
  card("jalona", "bermudo", 286, 144, -1, "Bermudo", "Sancho’s brother",
    partition("Sancho’s brother takes Jaloña when Ramiro goes west. As king he is the uncle against whom the two brothers must reckon."));
  card("sancho", "sancho", 505, 144, -1, "Sancho the Fat", "King of Esperaña",
    partition("One ruler leaves three kingdoms. Sancho’s will sets his sons apart, while the marriage he arranges for Ramiro draws a princess across the mountains."), true, 176);
  card("ferrieres", "ferrieres", 790, 144, -1, "King of Ferrieres", "Ines’s father",
    partition("His younger daughter comes west to marry Sancho’s son. Ines remembers the hopes the clerics placed in her influence over him."), false, 162);
  card("sancho", "bearte", 119, 256, 0, "Bearte", "Queen of Ruenda",
    evidence(2, "Principal Characters · Ruenda", "The queen’s marriage identifies the third court in the partition. Sanchez is the youngest of Sancho’s sons."));
  card("sancho", "sanchez", 286, 256, 0, "Sanchez", "Ruenda",
    evidence([2, 5], "Principal Characters · Ruenda · Chapter 2, the warning to Gonzalez",
      "Rodrigo includes Ramiro’s brother in Ruenda among the neighbours against whom the king guarantees Fezana protection."));
  card("sancho", "raimundo", 452, 256, 0, "Raimundo", "Late king of Valledo",
    evidence([2, 5, 7, 9], "Chapters 2, 4 and 6 · the coronation story, the accusation and the verdict",
      "Sancho’s eldest son had Rodrigo as his constable. The king’s sudden death remains unexplained. In Orvilla Rodrigo accuses Garcia of poisoning him. Ramiro calls the accusation slander."));
  card("sancho", "ramiro", 620, 256, 0, "Ramiro", "Jaloña to Valledo",
    partition("Sancho’s will gives him Jaloña. He takes Valledo on Raimundo’s death and loses Jaloña to his uncle."), true);
  card("ferrieres", "ines", 790, 256, 0, "Ines", "Queen of Valledo",
    partition("Ines measures the success of her marriage by Ramiro’s faith. He has brought back from exile a liking for Asharite customs that alarms her."));
  tie("bermudo", "sancho", "kin", "Brothers", "Principal Characters · Jaloña · Sancho’s brother rules a kingdom originally left to a nephew.");
  for (const child of ["raimundo", "ramiro", "sanchez"])
    tie("sancho", child, "parent", "", "Principal Characters · Esperaña and its three kingdoms · Chapter 6, Ines recalls Sancho’s three sons and the will.");
  tie("ferrieres", "ines", "parent", "", "Chapter 6 · Ines is the younger daughter of the king across the mountains.");
  marry("bermudo", "fruela", [], "Principal Characters · The royal pair of Jaloña.");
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
    evidence([2, 6], "Chapter 3 · the interrupted birth at Cartada",
      "The king’s courtesan survives the operation, resumes her music and returns to his company. The diagram gives her only the child whose birth the scene identifies."), false, 166);
  card("cartada", "prince", 790, 545, 0, "Prince Almalik", "Eldest son and heir",
    evidence([2, 4, 10], "Principal Characters · Chapter 1, the new wing · Taylor, Almalik II, p. 415",
      "The king’s namesake comes to Fezana with troops for the dedication. As ruler himself he invokes his father’s example when explaining how he uses the wadjis against the Kindath."));
  card("cartada", "hazem", 946, 545, 0, "Hazem", "Second son",
    evidence(2, "Principal Characters · Cartada", "Kay places Hazem after the namesake heir. The two difficult births Jehane recalls are of still younger brothers."));
  card("cartada", "third", 1103, 545, 0, "Third son", "The glass flask",
    evidence(4, "Chapter 1 · the gift from Lonza", "Ishak directs the midwives from behind a screen. Almalik commissions the flask that will pass from the doctor to his daughter."));
  card("cartada", "fourth", 1281, 545, 0, "Fourth son", "Saved with Zabira",
    evidence(6, "Chapter 3 · the operation in Cartada", "Four years before Jehane’s visit to her father’s room, Ishak saves mother and son. The screen that protected him at the earlier delivery is no longer an option."));
  marry("almalik", "zabira", ["fourth"], "Chapter 3 · Zabira bears the king’s fourth son. The court list describes her as his courtesan.",
    { kind: "liaison", label: "Courtesan", pinLabel: true, at: [1135, 414], busY: 485 });
  for (const son of ["prince", "hazem", "third"])
    tie("almalik", son, "parent", "", "Principal Characters · Cartada · Chapter 1, the family flask · The king’s first three sons appear by name or birth order.");

  card("fezana", "ishak", 1028, 693, -1, "Ishak", "Physician and teacher",
    evidence([4, 6], "Chapter 1 · market lessons · Chapter 3, the upstairs room",
      "His daughter inherits both the flask and his place by the fountain. Even after Almalik takes his sight and speech, Jehane finds herself arguing with the lessons he taught her."), false, 170);
  card("fezana", "eliane", 1254, 693, -1, "Eliane bet Danel", "Mother of Jehane",
    evidence([2, 6], "Chapter 3 · the patient in hiding", "Eliane married Ishak at twenty. She prepares his remedies, opens the family home to her daughter’s patient and finds no reason to prevent Jehane leaving that night."), false, 183);
  card("fezana", "jehane", 1140, 813, 0, "Jehane bet Ishak", "Physician of Fezana",
    evidence([4, 6, 7], "Chapters 1, 3 and 4 · Cartada Gate, the family house and Orvilla",
      "Her father’s practice puts Jehane among both city merchants and village families. She helps Husari escape, then rides to the burning village where Abirab asks for her."), true, 185);
  card("cartada", "ammar", 815, 693, 0, "Ammar", "Guardian of the heir",
    evidence([2, 3, 11], "Principal Characters · Prologue · Rettino, pp. 585 and 634",
      "Ammar ibn Khairan serves the father and guards the heir. The man who saw Silvenes lose its last khalif survives to lament Al-Rassan in Sorenica."), true, 164);
  card("fezana", "velaz", 815, 813, 0, "Velaz", "The physician’s aide",
    evidence(6, "Chapter 3 · the argument on the way home", "Freed from slavery, Velaz chose to stay with the family. The man who travelled with Ishak now tries to dissuade Jehane from risking her life for Husari."), false, 164);
  marry("ishak", "eliane", ["jehane"], "Chapter 3 · Eliane recalls her marriage. Jehane pauses outside her father’s door.");
  tie("ammar", "prince", "bond", "", "Principal Characters · Almalik appoints his adviser guardian of his heir.");
  tie("velaz", "jehane", "bond", "Assists her", "Chapter 1 · the market · Chapter 3 · Velaz works beside two generations of physicians.");
  tie("fourth", "ishak", "bond", "Delivery", "Chapter 3 · The child and his mother survive Ishak’s operation.",
    { via: [[1281, 602], [1028, 602]] });

  const text = (x, y, words, size, italic = false) => ({ at: [x, y], text: words, size, italic });
  const draw = (points, weight, stroke = "pen", fill) => ({
    path: "M" + points.map(p => p.map(Math.round).join(" ")).join(" L"), weight, stroke, fill,
  });
  const bow = arc(155, 661, 93, 68, 180, 360, 26);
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
    marks: [text(359, 821, "He questions the shot.", 16, true), text(578, 821, "Both obey their mother.", 16, true)],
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
    thread("flask", "The inheritance in the market", "Chapters 1 and 3",
      "One commission connects a royal succession to the passing of a medical practice from father to daughter.", [
        ["third", "A difficult birth", 4, "Chapter 1 · the screen", "Guiding the midwives without seeing the mother, Ishak saves the third son."],
        ["almalik", "The gift from Lonza", 4, "Chapter 1 · the glassblower", "The grateful king commissions a decorated flask. Six years later it identifies the family booth."],
        ["zabira", "Another delivery", 6, "Chapter 3 · Zabira in labour", "The next crisis brings Ishak into the presence of the mother."],
        ["fourth", "Two survivors", 6, "Chapter 3 · the fourth birth", "The child lives and his mother returns to her music."],
        ["ishak", "A price for success", 6, "Chapter 3 · the king’s orders", "After offering lifelong security to the family, the king has the physician mutilated."],
        ["jehane", "The practice continues", 4, "Chapter 1 · the leather worker", "Jehane pours the sample from a poor father’s chipped vessel into her own father’s splendid flask."],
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
    note: "Sancho leaves three crowns. The new king of Valledo changes constables. Follow the consequences down to the bow on the ranch wall. In Orvilla another family had already lost both parents. At right the survival of a king’s fourth child changes the future of a physician’s daughter. Curved bonds mark encounters and service. The union at Cartada shows only the maternity established by the birth scene.",
    geography: {
      chart: "genealogy", cartouche: [700, 43], houses, nodes, edges, unions, vignettes,
      bands: [
        band("sancho", "The partition of Esperaña", 32, 890, 76, 310),
        band("orvilla", "Orvilla · the children left behind", 905, 1368, 76, 310),
        band("rada", "De Rada · the family Garcia invokes", 32, 685, 329, 464),
        band("belmonte", "Belmonte · the household at risk", 32, 685, 516, 866),
        band("cartada", "Cartada · four sons of the Lion", 702, 1368, 329, 587),
        band("fezana", "Fezana", 702, 1368, 619, 866),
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
