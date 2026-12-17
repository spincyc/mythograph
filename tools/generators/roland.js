// node tools/generators/roland.js [data/roland[-timeline|-itinerary]]
// Scott-Moncrieff, Gutenberg 391. Keep repeated Roman headings as printed.
// Lines count the entire file, including the Gutenberg header.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { writeSheet, writeJSON } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { flat, shores, streams } = require("../kit/map");
const { group, times, shape, line, ring, arc, box, turned, round, place, arch, arcade, sun } = require("../kit/shapes");
const { altar } = require("../kit/figures");
const companion = "roland", work = "song-of-roland", title = "The Song of Roland";
const plate = require("../../data/plates/stories.json")[work];
const record = require("../../research/expansion-v6/roland.json");
const pg = record.source.url;
const places = require("../../data/volume-locations.json")[work];
const red = "#973724", blue = "#235474", green = "#1e5f54", gold = "#cb923b", bone = "#fff5d8";
const books = (limits, routes = [], sources = [pg]) => [{ title, limits, routes, sources }];
const anchors = new Map(record.anchors.map(a => [a.id, a]));
const sources = new Map(plate.events.map(([loc, , , ref]) => [loc, plate.sources[ref - 1][1]]));

function cite(id) {
  const { laisse, lines, claim } = anchors.get(id);
  const n = Number(laisse.slice(1));
  const loc = "Laisse " + n + " · ll. " + lines.join("–");
  assert.equal(sources.get(loc), pg);
  return { locator: loc.replace(" ·", " · " + record.laisses[n - 1].heading + " ·"), refs: [0], note: claim };
}

// Cite the heading as it actually appears in this file. Several headings
// recur, so both the reading ordinal and the raw file lines matter.
function locus(a, b = a) {
  const first = record.laisses[a - 1], last = record.laisses[b - 1];
  const span = a === b ? "Laisse " + a + " · " + first.heading :
    "Laisses " + a + "–" + b + " · " + first.heading + "–" + last.heading;
  return span + " · ll. " + first.lines[0] + "–" + last.lines[1];
}
const sourceFor = ([a, b, subject]) =>
  "The Song of Roland, trans. C. K. Scott-Moncrieff, Gutenberg 391 · " + locus(a, b) + " · " + subject;

// Natural Earth v5.1.2, public domain. Degree pairs cut to the box below
// with kit/map.trace, reach 0.04 (0.009 for the four small islands)
// for ne_50m_land and 0.05 for the Ebro,
// Garonne, Loire, Rhône, Seine and Rhine in ne_50m_rivers_lake_centerlines.
const bounds = [-6.4, 40.3, 8.6, 52];
const shore = [
  [[8.6,40.3], [8.41,40.35], [8.35,40.5], [8.19,40.65], [8.18,40.77], [8.22,40.91], [8.36,40.85], [8.6,40.86]],
  [
    [1.42,52], [1.23,51.97], [1.27,51.85], [1.19,51.8], [0.96,51.81], [0.75,51.73], [0.9,51.69], [0.89,51.57],
    [0.42,51.47], [0.53,51.48], [0.69,51.39], [0.89,51.36], [1.41,51.36], [1.4,51.18], [1.04,51.05], [0.96,50.93],
    [0.77,50.93], [0.21,50.76], [-0.2,50.81], [-0.79,50.77], [-1.42,50.9], [-1.33,50.82], [-1.52,50.75],
    [-2.03,50.73], [-2,50.61], [-2.43,50.6], [-2.9,50.72], [-3.4,50.63], [-3.68,50.24], [-3.79,50.23],
    [-4.17,50.39], [-4.73,50.29], [-5.01,50.16], [-5.12,50.04], [-5.43,50.1], [-5.62,50.05], [-5.66,50.13],
    [-5.34,50.25], [-4.89,50.53], [-4.58,50.78], [-4.52,50.98], [-4.3,51.03], [-4.19,51.19], [-3.14,51.21],
    [-2.43,51.74], [-3.26,51.4], [-3.56,51.41], [-3.89,51.59], [-4.23,51.57], [-4.09,51.66], [-4.39,51.74],
    [-4.6,51.74], [-4.9,51.63], [-5.12,51.71], [-5.26,51.88], [-5.09,52]
  ],
  [[-2.02,49.23], [-2.01,49.18], [-2.05,49.17], [-2.09,49.19], [-2.17,49.19], [-2.24,49.18], [-2.22,49.27], [-2.08,49.26]],
  [[-1.18,45.9], [-1.21,45.82], [-1.28,45.9], [-1.37,45.97], [-1.39,46.03], [-1.39,46.05], [-1.29,46]],
  [[-1.07,50.69], [-1.15,50.66], [-1.2,50.6], [-1.25,50.59], [-1.31,50.59], [-1.52,50.67],
    [-1.56,50.67], [-1.52,50.7], [-1.39,50.73], [-1.31,50.77], [-1.14,50.73]],
  [[3.95,51.74], [4.05,51.68], [4.08,51.65], [3.95,51.63], [3.82,51.69], [3.73,51.68], [3.7,51.71], [3.7,51.73], [3.79,51.75]],
  [
    [8.6,52], [8.6,44.36], [8,43.88], [7.26,43.7], [6.72,43.37], [6.57,43.2], [6.12,43.07], [5.81,43.1],
    [5.41,43.23], [5.32,43.34], [5.07,43.37], [5.06,43.44], [4.71,43.37], [4.22,43.48], [4.05,43.59], [3.91,43.56],
    [3.26,43.19], [3.05,42.92], [3.09,42.59], [3.31,42.29], [3.17,42.26], [3.15,42.16], [3.24,42.08], [3.25,41.94],
    [3,41.77], [2.31,41.47], [2.08,41.29], [1.03,41.06], [0.71,40.82], [0.89,40.72], [0.86,40.69], [0.6,40.61],
    [0.35,40.3], [-6.4,40.3], [-6.4,43.59], [-5.85,43.65], [-4.52,43.42], [-3.6,43.52], [-3.05,43.37],
    [-2.88,43.45], [-2.34,43.33], [-1.99,43.35], [-1.63,43.44], [-1.48,43.56], [-1.25,44.56], [-1.08,44.69],
    [-1.15,44.76], [-1.25,44.67], [-1.08,45.53], [-0.83,45.38], [-0.69,45.09], [-0.55,45], [-0.64,45.09],
    [-0.79,45.47], [-1.2,45.71], [-1.21,45.77], [-1.03,45.74], [-1.15,46.31], [-1.79,46.51], [-2.09,46.87],
    [-2.02,47.04], [-2.2,47.16], [-2.11,47.26], [-1.74,47.22], [-1.98,47.31], [-2.5,47.31], [-2.53,47.38],
    [-2.43,47.47], [-2.77,47.51], [-2.73,47.6], [-2.79,47.63], [-2.96,47.6], [-3.16,47.69], [-3.9,47.84],
    [-4.31,47.82], [-4.43,47.97], [-4.68,48.04], [-4.33,48.17], [-4.58,48.29], [-4.24,48.3], [-4.39,48.37],
    [-4.72,48.36], [-4.76,48.45], [-4.72,48.54], [-4.53,48.62], [-3.71,48.71], [-3.23,48.84], [-3,48.79],
    [-2.69,48.54], [-2.45,48.65], [-2.08,48.65], [-2,48.58], [-1.91,48.7], [-1.82,48.63], [-1.38,48.65],
    [-1.57,48.81], [-1.58,49.2], [-1.81,49.49], [-1.86,49.68], [-1.26,49.68], [-1.23,49.49], [-1.14,49.39],
    [-0.16,49.3], [0.42,49.45], [0.13,49.51], [0.19,49.7], [1.41,50.09], [1.59,50.25], [1.55,50.29], [1.58,50.74],
    [1.77,50.94], [2.45,51.07], [3.43,51.39], [4.23,51.39], [3.59,51.45], [3.45,51.54], [3.74,51.6], [4.14,51.46],
    [4.27,51.47], [4,51.6], [4.18,51.61], [3.95,51.81], [4.1,52]
  ]
];
const waters = [
  [[6.13,46.2], [6.43,46.43], [6.87,46.4]],
  [
    [-4.19,43.01], [-3.96,42.83], [-3.76,42.82], [-3.63,42.9], [-3.01,42.76], [-2.64,42.52], [-1.99,42.39],
    [-0.3,41.31], [-0.1,41.28], [0.26,41.4], [0.36,41.26], [0.63,41.16], [0.65,41.08], [0.52,40.9], [0.55,40.8],
    [0.89,40.72]
  ],
  [[8.6,47.63], [7.7,47.57], [7.53,47.67], [7.58,48.06], [7.84,48.64], [8.23,48.97]],
  [
    [8.23,48.97], [8.5,49.4], [8.38,49.61], [8.44,49.77], [8.36,49.91], [8.24,50.02], [7.8,50.04], [7.61,50.22],
    [7.61,50.37], [7.26,50.56], [6.76,51.19], [6.6,51.64], [6.08,51.87], [4.99,51.82]
  ],
  [[4.62,43.71], [4.44,43.65], [4.37,43.53], [4.41,43.45]],
  [
    [6.13,46.2], [5.9,46.12], [5.68,45.68], [5.35,45.85], [4.95,45.81], [4.82,45.71], [4.79,45.29], [4.86,44.91],
    [4.67,44.35], [4.71,44.13], [4.84,44.01], [4.69,43.91], [4.62,43.72], [4.79,43.4]
  ],
  [[8.25,46.48], [7.96,46.33], [7.65,46.33], [7.09,46.15], [6.87,46.4]],
  [
    [4.71,47.58], [4.41,48.08], [3.86,48.52], [2.82,48.41], [2.5,48.58], [2.4,48.81], [2.25,48.91], [1.72,48.99],
    [0.78,49.47], [0.44,49.47]
  ],
  [
    [1.45,43.42], [1.36,43.69], [1.08,44.03], [0.32,44.3], [0.26,44.42], [0,44.56], [-0.34,44.64], [-0.56,44.83],
    [-0.55,45]
  ],
  [
    [3.08,46.99], [2.79,47.59], [2.36,47.8], [1.97,47.89], [1.77,47.87], [1.16,47.47], [0.08,47.22], [-0.42,47.4],
    [-1.06,47.37], [-1.74,47.22]
  ],
  [
    [3.08,46.99], [3.49,46.83], [3.75,46.56], [3.98,46.46], [4.1,46.17], [4.03,45.98], [4.21,45.74], [4.26,45.48],
    [4.08,45.24], [3.95,45.2], [3.9,44.97], [3.93,44.87], [4.17,44.77], [4.2,44.82]
  ]
];

// A tapering arc. The engraved rings, bands and flared bell all take
// their bearings from the same tangent to the centre of the horn.
function olifant() {
  function point(t, side) {
    const dx = 406 - 92 * t, dy = 482 - 914 * t;
    const w = side * (9 + 66 * t * t) / Math.hypot(dx, dy);
    return [81 + t * (406 - 46 * t) - w * dy, 584 + t * (482 - 457 * t) + w * dx];
  }
  const band = (a, b, lo, hi, tint, kind = "metal", n = 5) => {
    const edge = s => times(n + 1, i => point(a + (b - a) * i / n, s));
    return shape([...edge(lo), ...edge(hi).reverse()], kind, tint);
  };
  const turn = Math.atan2(-432, 314) * 180 / Math.PI;
  const bell = (width, height, tint, kind) =>
    shape(turned(ring(441, 609, width, height, 36), turn, 441, 609), kind, tint);
  return group(
    band(0, 1, -1, 1, bone, "interior", 40),
    band(0, 1, 0.68, 1, "#d0af77", "masonry", 40),
    [0, 0.18, 0.68, 0.94].map(t => group(
      band(t, t + 0.05, -1.12, 1.12, gold),
      band(t + 0.015, t + 0.035, -1.12, 1.12, red, "roof"),
      times(t < 0.3 ? 1 : 5, i => shape(ring(...point(t + 0.025, t < 0.3 ? 0 : (i - 2) * 0.41), 3), "metal", bone)),
    )),
    times(6, i => {
      const t = 0.74 + i * 0.031;
      return line([point(t, -0.88), point(t + 0.015, -0.13), point(t, 0.63)], 1.1, "rail");
    }),
    times(7, i => {
      const t = 0.25 + i * 0.057;
      return shape([point(t, 0), point(t + 0.026, -0.57), point(t + 0.052, 0), point(t + 0.026, 0.57)], "metal", gold);
    }),
    bell(25, 83, gold, "metal"), bell(19, 72, "#5a2b21", "cutaway"),
    bell(13, 60, "#322326", "cutaway"),
  );
}

function coffers() {
  return group([-1, 0, 1].map(i => {
    const x = 275 + i * 138;
    const slab = (w, h) => [[x - w, 334 - h], [x + w, 334 - h], [x + w - 7, 334 + h], [x - w + 7, 334 + h]];
    return group(
      shape([...arc(x, 309, 61, 61, 180, 360, 18), [x + 61, 423], [x - 61, 423]], "roof", blue),
      shape(slab(47, 76), "masonry", "#d4bc8e"), shape(slab(43, 72), "interior", bone),
      shape(slab(37, 65), "interior", "#f2e8ce"),
      shape(box(x - 3, 291, 6, 78), "metal", gold), shape(box(x - 18, 309, 36, 6), "metal", gold),
      shape(ring(x, 312, 5), "roof", red),
    );
  }));
}

// The stations in the illustrated strips are estimates. A change of strip
// breaks the line whenever a continuous track would claim a false location.
function campaigns(urls, gazetteer, routes) {
  const route = (key, name, tint, note, rows) => {
    const visits = rows.map(([id, place, label, episode, detail, target, item]) => {
      const locator = Array.isArray(episode) ? locus(...episode) : locus(episode);
      const refs = gazetteer[place] ? [0, urls.indexOf(gazetteer[place][3])] : [0];
      const links = target && [item ? { label: "On the road", hash: "#roland-itinerary?item=" + target } :
        { label: "In the poem", hash: "#roland-timeline?event=" + target }];
      return { id: key + "/" + id, place, label, locator, note: detail, refs, links };
    });
    routes.push({ name, tint, note, stops: visits.map(v => v.place), visits,
      refs: [...new Set(visits.flatMap(v => v.refs))] });
  };

  route("olive", "Blancandrin", green,
    "Two orchards frame the embassy. The offer made in public at Cordres hides a bargain that takes shape on the ride back.", [
    ["plan", "Marsile’s orchard", "A price for Spain", [2, 5],
      "At Sarraguce the king sits on blue marble and asks how to save his land. Blancandrin offers even his own son as a hostage. In private he predicts that Marsile will miss the promised meeting and the boys will die.", "proposal"],
    ["truce", "Cordres", "The ten dismount", [7, 11],
      "The envoys bring olive branches to a city whose walls Charles has already broken. Blancandrin promises a visit to Aix at Michaelmas. The embassy spends the night in a tent among the trees."],
    ["wait", "Roadside tree", "A question for Ganelon", [28, 30],
      "Under a tree the returning envoys wait for the man Charles has chosen. Blancandrin asks what keeps Charles fighting in Spain. The talk turns to Roland and the loyalty he commands."],
    ["pact", "Below the cliff", "Hand in hand", [31, 32],
      "By the time the two riders reach the cliff at Sarraguce they have agreed to seek Roland’s death. Blancandrin takes Ganelon’s hand and introduces him as the richest of the Franks."],
    ["recall", "Marsile’s orchard", "The smaller council", 38,
      "After the king’s show of anger, Blancandrin tells a smaller company that Ganelon has pledged his aid. The summons brings the Frank back through the orchard to Marsile."],
  ]);
  route("keys", "Ganelon", red,
    "Roland names his stepfather to carry Charles’s answer. Ganelon repays the choice at the pass. The trial tests his defence that the feud was public.", [
    ["choice", "Cordres", "The dropped glove", [20, 26],
      "Ganelon defies Roland, Oliver and the peers in front of Charles. The glove falls as he receives the commission. He leaves his honours to his son Baldwin in case he never returns.", "envoy"],
    ["alone", "Roadside tree", "His men stay behind", [27, 28],
      "Ganelon takes his sword Murgles and mounts Tachebrun. He refuses the escort his men offer. At the tree he finds the company of Blancandrin instead."],
    ["letter", "Below the cliff", "Charles’s letter", [31, 37],
      "At the first audience Ganelon threatens Marsile with chains and judgment at Aix. The brief recalls two murdered envoys and demands Marsile’s uncle. Ganelon draws his sword and backs against the pine."],
    ["oath", "Marsile’s orchard", "Two oaths", [43, 47],
      "Ganelon advises a first attack on the rear guard and then a second. He swears on the relics in Murgles, Marsile on a book. The pass of Size figures in the plan and later in a dream.", "plot"],
    ["report", "Gailne", "Tribute and a false report", [52, 54],
      "Ganelon brings the city keys and twenty men to Charles’s camp at the ruined city. He claims the king’s uncle drowned in a storm. The uncle will ride against Oliver in laisse 145.", "keys"],
    ["choice-returned", "Rear guard", "His stepson’s turn", 58,
      "At the approach to the narrow valleys Charles asks who should hold the rear. Ganelon names Roland, then recommends Oger for the front. The two appointments would put the width of the army between them.", "rear"],
    ["custody", "The pass", "A prisoner on a mule", [134, 137],
      "Where Charles hears battle, Ganelon insists on a hunter’s horn. Once the army turns, Charles has him seized and gives him to Besgun and the kitchen servants. They shave his face and put an iron chain around his neck.", "arrest"],
    ["chains", "Palace stake", "Before the palace", 270,
      "When the story catches up with the prisoner at Aix he is in chains outside the palace. Bound at the stake and beaten, he awaits trial. The poem passes over the stages of his transport."],
    ["defence", "Aix chapel", "A wrong avenged", [271, 273],
      "Led before Charles, Ganelon admits that he wanted Roland dead. He invokes his open defiance of the peers as his defence against treason. His retelling gives the embassy a new audience.", "feud"],
    ["sentence", "Stream at Aix", "Four horses", 289,
      "The Franks vote for Ganelon’s death. Four sergeants lead the horses towards a stream. He dies on the grass as the horses pull him apart. The stream gives direction only.", "sentence"],
  ]);
  route("watch", "Oliver", blue,
    "Oliver’s view changes from a high lookout over the valley to a last encounter in which he can recognise Roland only by his voice.", [
    ["court", "Cordres", "Beside Roland", [8, 9],
      "Oliver and Roland stand near Charles as Marsile’s embassy arrives. The pine, the games and the golden seat mark an orchard court inside a conquered city."],
    ["camp", "Gailne", "Waiting for the envoy", [53, 54],
      "The companions stand together again on the grass before the royal tent. This time they hear Ganelon announce the tribute that sets the host in motion."],
    ["stay", "Rear guard", "He joins his friend", 64,
      "Roland mounts and Oliver comes to his side. The other peers join them. The unit that will stay behind numbers twenty thousand knights."],
    ["look", "Oliver’s peak", "Light in the valley", [79, 81],
      "First the Franks hear a thousand enemy horns. Oliver climbs and looks along a green valley. Reflections from armour and rank upon rank of standards convince him of the danger.", "look"],
    ["warning", "Rear guard", "Down from the lookout", [81, 87],
      "He hurries down to the Franks and gives his estimate of the enemy. He repeatedly asks Roland to call Charles. Even after the narrator weighs the two friends’ characters, Oliver asks once more.", "renew"],
    ["attack", "Battlefield", "Following the standard", [91, 94],
      "Roland rides towards the Spanish pass with Oliver behind him. Oliver defends the absent king against blame, calls for the royal battle cry and kills Falfarun in the press.", "silence"],
    ["wound", "Oliver’s fall", "A voice he knows", [145, 150],
      "Struck through the back by Marsile’s uncle, Oliver kills him in turn. He cuts into Roland’s helmet before he knows whom he has hit. Hearing his friend speak, he asks pardon. They lean together before Oliver dies.", "oliver"],
  ]);
  route("mitre", "Turpin", "#7d4824",
    "The archbishop prepares the living to fight and blesses the dead. His final walk gives the olifant a different purpose.", [
    ["vow", "Rear guard", "A volunteer", 64,
      "The archbishop swears he will go with the companions as they gather around Roland. He joins the force Charles will leave behind."],
    ["hill", "Sermon hill", "Confession before battle", [89, 90],
      "Turpin spurs uphill and addresses the Franks. They dismount for his blessing. He prescribes blows in battle as their penance and they climb back into their saddles.", "prelate"],
    ["combat", "Battlefield", "A fighter gives counsel", [125, 132],
      "Turpin attacks Abisme. After the fifth assault he hears Roland and Oliver quarrel over the horn. Even if Charles can only avenge them, Turpin says, the returning Franks can bury them.", "purpose"],
    ["wounds", "Last stand", "Unhorsed", [153, 155],
      "Only three defenders fight on. The missiles that kill Gualter leave Turpin wounded in the head and body. His horse dies beneath him. He gets up to fight on foot."],
    ["blessing", "Green grass", "A congregation of the dead", [161, 163],
      "Roland binds the archbishop’s wounds and lays him on grass. Turpin gives leave to fetch the fallen. When the companions lie before him he lifts his hand in blessing."],
    ["water", "Stream path", "Water for Roland", [165, 166],
      "Seeing Roland faint, Turpin takes the horn to fetch water. He falls on grass beyond the companions before he can reach the little river. Roland wakes to find him dying.", "turpin"],
  ]);
  route("crags", "Gualter del Hum", green,
    "The detachment sent up among the crags disappears from view until its wounded commander calls out below.", [
    ["order", "Rear guard", "Roland’s man", [64, 65],
      "Gualter declares that he cannot abandon his lord. Roland immediately sends him away with a thousand Franks to protect the emperor’s passage."],
    ["defile", "Gualter’s crags", "The separate fight", 65,
      "His men search the ravines and crags. King Almaris meets them in battle. The poem leaves this fight to follow the main body through the mountains."],
    ["descent", "The vales", "A single voice", 152,
      "After Oliver’s death the narrative picks Gualter up again. Alone and wounded, he rushes down from the mountains along the valleys. His spear and shield are broken. Roland rides towards his call.", "gualter"],
    ["volley", "Last stand", "Three hold the line", [153, 154],
      "Gualter kills six as the three men resist a new attack. Their enemies keep their distance and hurl weapons. The first volley kills him."],
  ]);
  route("nephew", "Marsile’s twelve peers", red,
    "Marsile’s nephew asks for the first blow. Follow the advance party into contact before Marsile brings in the main force.", [
    ["grant", "Certeine", "A glove for the first blow", [68, 69],
      "The host passes through Certeine within sight of the Frankish standards. Marsile’s nephew asks for the right to strike Roland. His uncle gives him a glove. The poem leaves the spot of this exchange open."],
    ["arm", "Fir wood", "From mules to chargers", [78, 79],
      "The twelve take their force ahead and prepare in the fir wood. Armour fastened, they leave their riding animals, mount warhorses and sound the horns that Oliver hears."],
    ["first", "Battlefield", "Aelroth rides out", [91, 93],
      "Aelroth rides in front and tells the Franks that Charles has betrayed them. Roland answers with his lance and kills the nephew who claimed the right to kill him.", "aelroth"],
  ]);
  route("marsile", "Marsile", "#984723",
    "A king who promised to follow Charles to France instead leads a second force down the valley. His flight ends back in the city.", [
    ["drums", "Sarraguce", "War drums", 68,
      "Marsile summons his lords. The city drums sound and the gathering host sets out. The narrator now turns from Charles’s grief to the army that Ganelon helped prepare."],
    ["march", "Certeine", "The standards ahead", [68, 69],
      "The army crosses valleys and mountains and sees the standards of the rear guard. Certeine is the poem’s name for the country they traverse. The strip leaves its modern identification open."],
    ["columns", "King’s valley", "Twenty columns", [111, 112],
      "The Franks are already searching for their friends among the fallen when Marsile appears. He leads twenty columns along a valley. Seven thousand trumpets announce this new force.", "columns"],
    ["wound", "Battlefield", "The king loses his hand", [141, 143],
      "Marsile kills several companions. Roland severs his right hand and kills his son Jursaleu. The king flees, leaving his uncle behind to press the attack.", "hand"],
    ["olive", "Olive tree", "Back at Sarraguce", [187, 188],
      "The poem returns to the wounded king after Charles has made camp. Marsile dismounts under an olive and strips off his armour. Bramimunde laments as he faints from loss of blood."],
    ["transfer", "Palace vault", "The remaining hand", [201, 202],
      "Carried into the palace in laisse 188, Marsile has to be lifted to greet Baligant. He takes a glove in his left hand and yields his claim to Spain and Sarraguce."],
  ]);
  route("durendal", "Roland on foot", red,
    "Once Veillantif falls, Roland can no longer give chase. He brings the companions back to Turpin. Only then does he carry the sword and horn towards Spain.", [
    ["horse", "Last stand", "Veillantif falls", [159, 161],
      "Roland promises to stand beside the dismounted archbishop. A shower of missiles misses Roland but kills his horse. The enemy withdraws and he stays on foot."],
    ["bandages", "Green grass", "A request for leave", 161,
      "He unlaces Turpin’s helmet and cuts a garment into strips for bandages. After laying the archbishop down, he asks leave to put the dead in ranks before him."],
    ["seek", "The vales", "Across the field alone", 162,
      "Roland searches the valleys and mountains for the fallen. Among those he finds are the two companions Gerin and Gerers. The account groups the discoveries without giving each man a position."],
    ["return", "Green grass", "One by one", 162,
      "Roland brings the barons back individually and sets each before Turpin’s knees. Here the repeated trips share a single stop. Turpin weeps and blesses them."],
    ["friend", "Oliver’s fall", "A search apart", 163,
      "The story begins another search, this time for Oliver alone. When he finds him Roland clasps his friend to his breast. The poem gives no distance from the others."],
    ["shield", "Green grass", "A place on a shield", [163, 164],
      "He carries Oliver back and lays him on a shield beside the others. After Turpin’s blessing Roland praises his friend’s counsel and prowess. Overcome by grief, he faints."],
    ["hands", "Stream path", "Turpin’s hands", [166, 167],
      "Roland wakes and looks down the valley and up at the hills. Beyond the companions lies the archbishop. Roland folds the dead man’s hands across his chest."],
    ["crossbow", "Fallow field", "Towards Spain", 168,
      "With olifant and sword he goes farther towards Spain than a crossbow could shoot. A fallow field leads to a climb. The comparison supplies no surveyed distance."],
    ["stone", "Marble terraces", "The horn breaks", [168, 170],
      "On the cliff he sees four terraces beneath two trees. He falls beside them. When a man tries to steal Durendal, Roland strikes with the olifant, breaking it and losing gold and crystal.", "damage"],
    ["end", "The pine", "Facing Spain", [174, 176],
      "Unable to break the sword, Roland runs under a pine and lies over both objects. He wants Charles to find him facing the enemy. Gabriel takes his glove and the angels receive his soul.", "pine"],
  ]);
  route("pursuit", "Charles at Rencesvals", blue,
    "Twice Charles reaches the battlefield. On the first visit he hears no reply. On the second, marks on stone answer his search.", [
    ["turn", "The pass", "Turn the host", [134, 136],
      "Charles hears Roland while standing in the pass. Neimes recognises distress and advises immediate aid. Charles gives the order to sound the answering horns and the host rides back.", "turn", true],
    ["call", "Battlefield", "Where are the peers?", [177, 178],
      "Bodies cover the paths at Rencesvals. The king calls names and no one answers. Neimes sees dust on the highways. Charles leaves a thousand men to protect the field and forbids them to move the dead.", "calls", true],
    ["sun", "Valley of Shadows", "Borrowed daylight", [179, 180],
      "Charles prays as the light fades. The sun stands still and the Franks chase the fleeing force through the valley towards Sarraguce. They block the roads and paths.", "daylight", true],
    ["river", "Sebre bank", "A river without boats", 180,
      "The fugitives find a deep current and no vessels. Their armour drags them under. This first pursuit stops at the river. The chase after Baligant’s death will reach the gates.", "sebre", true],
    ["halt", "Meadow", "Too late to return", [181, 183],
      "At sunset Charles decides the exhausted horses must graze. No sentries stand watch. Marsile will put the camp seven leagues from him in laisse 198, a distance reported in dialogue.", "camp", true],
    ["return", "Battlefield", "Back by broad roads", [203, 204],
      "At dawn the army rides back to Rencesvals. Charles asks the others to hold back. He remembers Roland boasting at Aix that he would die ahead of his men with his face turned towards the enemy.", "search"],
    ["traces", "Marble terraces", "Three marked surfaces", 205,
      "The king climbs under two trees and recognises sword strokes on three terraces. Roland had seen four in laisse 168. Charles finds the body lying on the grass and faints over it.", "finds", true],
  ]);
  route("fleet", "Baligant", green,
    "A summons from the first year of the war interrupts the night in camp. Follow the admiral’s fleet to Sarraguce, then his ride to the open field.", [
    ["ships", "Alexandre", "A fleet gathered in May", 189,
      "The narrator looks back to Marsile’s letter to Babilonie. The vessels actually assemble at the haven below Alexandre. The fleet puts to sea in May after a long delay.", "fleet"],
    ["lights", "Sebre channel", "Lanterns upstream", [190, 191],
      "Light from the masts falls across the water as the ships reach Spain. Leaving Marbris and Marbrus behind, the navy turns from the sea into fresh water and travels up the Sebre."],
    ["land", "Laurel field", "A court ashore", 192,
      "The admiral leaves his barge with Espaneliz. A white silk cloth and ivory seat mark his court in a field with a laurel. He vows to pursue Charles into France."],
    ["visit", "Palace vault", "The queen meets him", [201, 202],
      "Baligant leaves Gemalfin in command and rides with four dukes to Sarraguce. Bramimunde meets him on the way up to Marsile’s room. He accepts a glove and runs back down the steps.", "transfer"],
    ["advance", "March plain", "Both armies in sight", [237, 238],
      "Back with his force since laisse 202, Baligant can now see all ten Frankish companies. Neither woodland nor ridge conceals the armies. He rides out ahead, aiming his spear towards Charles.", "plain"],
    ["fall", "Duel", "Two battle cries", [258, 262],
      "At evening the two leaders recognise one another by their cries in the middle of the field. Both lose their saddles. The fight continues on foot until Charles kills Baligant.", "defeat"],
  ]);
  route("messengers", "Clarifan and Clarien", "#714a77",
    "Two brothers carry an invitation to a king who cannot ride out to perform homage. They return with the keys of the city.", [
    ["charge", "Laurel field", "A glove for the right hand", [192, 193],
      "Baligant chooses two sons of Maltraien as his messengers. They must give Marsile a gold wand and a glove for the hand he has just lost. They are to bring him out to the admiral."],
    ["bridges", "Four bridges", "A crowded approach", 194,
      "On the way into Sarraguce the messengers pass ten gates and cross four bridges. The streets are full. They hear the cries from the palace as they approach the citadel."],
    ["horses", "Terrace", "Dismounting", [194, 195],
      "They dismount on the terrace, leave their horses under an olive and climb the last steep approach. The lament they have just heard already names the loss of the king’s hand."],
    ["gift", "Palace vault", "A different errand", [195, 198],
      "Bramimunde tells them they need not go to France to find Charles. Marsile asks Baligant to come to him, gives up his claim to the kingdom and hands them the city keys."],
    ["answer", "Laurel field", "Back to the waiting admiral", [199, 200],
      "The brothers ride out with the keys. Clarien recounts the battle and reports a Frankish camp beside the river. His account moves the admiral to order his men ashore.", "report"],
  ]);
  route("march", "Charles against Baligant", blue,
    "The challenge catches Charles before he can take the three wagons away. A second battle unfolds in the open and a second chase goes all the way to Sarraguce.", [
    ["challenge", "Battlefield", "A departure interrupted", [213, 214],
      "After the common burial, the Franks prepare the three bodies for travel. Two messengers from the approaching vanguard challenge Charles. He orders his men back into the saddle.", "challenge", true],
    ["open", "March plain", "Out of the mountains", [226, 227],
      "The host rides out to the sound of the olifant. The Franks pass through rocks, narrows and deep valleys before halting in the middle of a plain in the March of Spain.", "resound"],
    ["help", "Naimes’s rescue", "Help in time", [247, 249],
      "Naimes kills Malprimes, the admiral’s son. Canabeus breaks the duke’s helmet and leaves him clinging to his horse. This time Charles can intervene before a second blow. He kills Canabeus.", "rescue"],
    ["combat", "Duel", "The leaders meet", [258, 262],
      "The voices of the leaders carry across the fighting. Baligant wounds Charles, but Gabriel’s voice restores the king’s courage. Naimes brings the horse back after Charles wins.", "defeat"],
    ["chase", "Sarraguce", "At the gates", [263, 265],
      "Charles joins the chase in heat and dust. The Franks reach Sarraguce, break the gates and occupy the city. The walls give this pursuit an endpoint distinct from the earlier river bank.", "chase", true],
  ]);
  route("queen", "Bramimunde", "#714a77",
    "The queen speaks for the defeated city before she becomes its captive. The poem distinguishes her baptism at Aix from the mass baptism in Sarraguce.", [
    ["brooches", "Marsile’s orchard", "Gifts for a wife", 50,
      "Bramimunde comes forward with two jewelled brooches for Ganelon’s wife. He puts them away. The gift joins the helmet and sword the other members of the court have given him."],
    ["mourning", "Olive tree", "The wounded king", 187,
      "The queen cries out in front of Marsile when he returns from battle. Thousands gather around him. The scene goes on to describe the crowd turning on its own gods.", "queen"],
    ["reply", "Palace vault", "She answers the envoys", [195, 196],
      "Under the painted vault where Marsile was carried, the queen interrupts the messengers’ greeting. She warns Clarien that Charles has fought here for seven years and will stand his ground."],
    ["watch", "High tower", "The pursuit in view", 264,
      "Bramimunde climbs the tower. She sees the rout and cries out that the admiral has fallen. Marsile looks towards the wall and dies of grief.", "tower"],
    ["captivity", "Sarraguce", "The towers yielded", [265, 267],
      "She surrenders the towers and leaves the captured city bound as a prisoner. Charles has imposed baptism under threat of death on the inhabitants. He plans to win the queen over separately.", "surrender", true],
    ["name", "Baths at Aix", "A new name", 290,
      "Only after the executions does Charles tell his bishops the queen has asked for baptism. The narrative gives her the name Juliane at the baths. It supplies no separate itinerary for her journey to Aix.", "juliane"],
  ]);
  route("champion", "Tierri", green,
    "One dissenter puts his judgment to the test. The ride out is on a warhorse, the return on a mule.", [
    ["challenge", "Aix chapel", "Service to Charles", [277, 279],
      "Tierri comes forward when the other barons have failed Charles. He argues that royal service protected Roland even if Ganelon had a grievance. Pinabel challenges him. Each offers a glove.", "service"],
    ["pasture", "Pasture", "Both saddles slip", [280, 281],
      "After confession and Mass the champions mount for the marked ground below Aix. The first charge throws both from the saddle. The image recalls the leaders’ duel on the plain."],
    ["welcome", "Aix", "The victor rides in", 287,
      "Charles embraces the wounded Tierri and wipes his face with fur. The knights disarm him, put him on a mule and bring him back into Aix. Punishment begins as the company dismounts."],
  ]);
  route("justice", "Charles at Aix", blue,
    "The king comes home to face Alde, his judges and a final command. His chamber is the last place the poem shows him.", [
    ["alde", "Aix", "A question in the hall", [268, 269],
      "Alde asks for the man who promised to marry her. Charles offers his son Loewis in Roland’s place. Alde dies at his feet. Four countesses take her to a convent and keep vigil.", "alde"],
    ["charge", "Aix chapel", "A capital charge", [271, 272],
      "Charles gathers the barons in his chapel and has the prisoner brought in. The charge covers the deaths of the other peers and all the Frankish men entrusted to the rear guard."],
    ["greeting", "Pasture", "The king goes out", [286, 287],
      "After Tierri kills Pinabel, Charles comes to him with forty barons. His greeting takes the place of the combatants’ attempts to negotiate an end to the fight.", "proof"],
    ["judgment", "Aix", "The pledges die", [287, 288],
      "Back in Aix the king asks what to do with the thirty kinsmen held for Pinabel. The Franks demand that none survive. Charles gives the order to Basbrun.", "pledges"],
    ["last", "Royal chamber", "A fresh summons", 291,
      "After judgment and the queen’s baptism Gabriel comes to Charles at night. He orders him to relieve Vivien at Imphe in Bire. The poem closes with Charles weeping and tearing his beard, before he sets out.", "commission"],
  ]);
}

// Shape the local rides between illustrations. The breaks below leave
// unlocated marches, narrative cuts and changes of scale off the page.
function movements(passages) {
  const via = (from, to, points, mode = "land") => passages.push({ from, to, via: points, mode });
  const gap = (from, to, why) => passages.push({ from, to, directed: true, break: why });
  via("Marsile’s orchard","Cordres",[[426,241],[295,232],[125,242]]);
  via("Cordres","Roadside tree",[[143,264]]);
  via("Roadside tree","Below the cliff",[[271,265]]);
  via("Below the cliff","Marsile’s orchard",[[378,268]]);
  via("Marsile’s orchard","Gailne",[[527,259]]);
  gap("Cordres","Gailne","Laisses 12–53. The poem follows the embassy and next shows Charles’s court at Gailne.");
  gap("Gailne","Rear guard","Laisses 54–58. A night and two dreams separate the departure from the choice of the rear guard.");
  via("Rear guard","The pass",[[129,452],[73,436]]);
  gap("The pass","Palace stake","Laisses 137 and 270. The prisoner disappears into the custody of the cooks. The next scene with him is at Aix.");
  via("Palace stake","Aix chapel",[[790,888]]);
  gap("Aix chapel","Stream at Aix","Laisses 273–289. The duel and the execution of the pledges intervene before the sentence is carried out.");
  via("Rear guard","Oliver’s peak",[[162,437],[165,417]]);
  via("Rear guard","Battlefield",[[243,452]]);
  via("Battlefield","Oliver’s fall",[[257,503],[174,508]]);
  via("Rear guard","Sermon hill",[[140,450]]);
  via("Sermon hill","Battlefield",[[129,434],[230,429]]);
  via("Battlefield","Last stand",[[279,499]]);
  via("Last stand","Green grass",[[321,511],[423,503]]);
  via("Green grass","Stream path",[[546,521]]);
  via("Rear guard","Gualter’s crags",[[248,436],[288,420]]);
  via("Gualter’s crags","The vales",[[373,434],[391,479]]);
  via("The vales","Last stand",[[315,526]]);
  via("Certeine","Fir wood",[[532,383]]);
  via("Fir wood","Battlefield",[[550,427],[399,429]]);
  gap("Sarraguce","Certeine","Laisse 68 takes the army out of the city into a country the strip leaves unplaced.");
  via("Certeine","King’s valley",[[516,426],[512,447]]);
  via("King’s valley","Battlefield",[[400,460]]);
  gap("Battlefield","Olive tree","Laisses 143 and 187. The story leaves the wounded king and resumes his flight at Sarraguce.");
  via("Olive tree","Palace vault",[[441,899]]);
  via("Green grass","The vales",[[438,520]]);
  via("Green grass","Oliver’s fall",[[437,578],[252,574],[146,568]]);
  via("Stream path","Fallow field",[[558,585]]);
  via("Fallow field","Marble terraces",[[383,600]]);
  via("Marble terraces","The pine",[[233,598]]);
  via("The pass","Battlefield",[[114,430],[244,435]]);
  gap("Battlefield","Valley of Shadows","Laisses 178–180. After leaving a guard Charles takes the army in pursuit. The next strip follows the fugitives.");
  via("Valley of Shadows","Sebre bank",[[159,711]]);
  via("Sebre bank","Meadow",[[265,709]]);
  gap("Meadow","Battlefield","Laisse 203 mentions the broad roads of the return at dawn without naming intermediate places.");
  via("Battlefield","Marble terraces",[[327,503],[319,568]]);
  via("Alexandre","Sebre channel",[[122,826]],"sea");
  via("Sebre channel","Laurel field",[[242,843]],"river");
  via("Laurel field","Palace vault",[[342,880],[470,883]]);
  gap("Palace vault","March plain","Laisses 202–237. The admiral rejoins his men. The poem follows Charles back to the field and describes both musters.");
  via("March plain","Duel",[[467,686],[571,689]]);
  via("Laurel field","Four bridges",[[347,827]]);
  via("Four bridges","Terrace",[[476,833]]);
  via("Terrace","Palace vault",[[478,878]]);
  gap("Battlefield","March plain","Laisses 214–227. A new host forms and marches through the narrows to the open plain.");
  via("March plain","Naimes’s rescue",[[481,712]]);
  via("Naimes’s rescue","Duel",[[575,709]]);
  gap("Duel","Sarraguce","Laisses 262–265. The chase leaves the unplaced plain and reaches the city on the map.");
  gap("Marsile’s orchard","Olive tree","Laisses 50 and 187. The queen next appears as the king returns wounded.");
  via("Palace vault","High tower",[[563,889]]);
  gap("High tower","Sarraguce","Laisses 264–267. The city on the main map marks the departure of the captive queen.");
  gap("Sarraguce","Baths at Aix","Laisses 267 and 290. The narrator leaves the prisoner travelling with Charles and takes up her story again at the baths.");
  via("Aix chapel","Pasture",[[911,888]]);
  gap("Pasture","Aix","Laisse 287 brings the party back to the town. The pasture below it has no precise position.");
  gap("Aix","Aix chapel","Laisse 271 places the assembly in the chapel. The inset gives the scenes at Aix in order.");
  gap("Aix","Royal chamber","Laisse 291 finds the king indoors at night after the queen’s baptism.");
}

// Narrative strips. None of these coordinates enter the projection fit.
// The left half distinguishes the three fronts in the first battle, the
// river chase and the later meeting in the open. The last strip is at Aix.
function strips(estimates, titles) {
  const paper = "#fbf0d4", sand = "#d8b47d", hill = "#b49b6c", grass = "#97a878";
  const tree = (x, y, fir = false) => group(
    shape(box(x - 1.7, y - 17, 3.4, 17), "masonry", "#794829"),
    fir ? shape([[x,y - 32],[x + 9,y - 17],[x + 5,y - 17],[x + 13,y - 6],[x - 13,y - 6],
      [x - 5,y - 17],[x - 9,y - 17]], "roof", green) :
      group(shape(ring(x,y - 18,12,11), "roof", grass), line([[x - 5,y - 19],[x,y - 13],[x + 6,y - 21]])),
  );
  const peak = (x, y, size) => place(group(
    shape([[-34,0],[-17,-12],[-8,-28],[1,-34],[9,-19],[15,-16],[32,0]], "masonry", hill, "diagonal"),
    shape([[1,-34],[9,-19],[15,-16],[32,0],[15,0],[6,-9],[0,-22],[-5,-19]], "roof", sand),
    shape([[-14,-18],[-8,-28],[1,-34],[9,-19],[2,-22],[-1,-17],[-6,-22]], "interior", bone),
  ), x, y, { scale: size });
  const flag = tint => group(
    line([[0,2],[0,-35]], 1.8), shape([[0,-33],[24,-30],[15,-23],[24,-16],[0,-19]], "roof", tint),
    shape(ring(0,-36,2.7), "metal", gold),
  );
  const shields = (a, b) => group([a,b].map((t,i) => place(group(
    shape([[-10,-21],[10,-21],[9,-9],[4,-2],[0,1],[-6,-4],[-10,-10]], "roof", t),
    shape([[0,-20],[5,-15],[0,-10],[-5,-15]], "metal", gold),
  ), i ? 12 : -11, 0, { turn: i ? 15 : -15 })));
  const tower = (height = 29) => group(
    shape(box(-13,-height,26,height), "masonry", sand, "brick"),
    shape([[-16,-height + 5],[-16,-height - 4],[-10,-height - 4],[-10,-height],[ -3,-height],
      [-3,-height - 4],[3,-height - 4],[3,-height],[10,-height],[10,-height - 4],[16,-height - 4],[16,-height + 5]], "roof", red),
    arch(-5,-16,10,16,{ tint: "#643f2a" }),
  );
  const reed = (x, y) => line([[x - 4,y - 7],[x,y],[x + 1,y - 11],[x,y],[x + 6,y - 6]], 0.9);
  const turf = group(reed(-20,0), reed(12,-4), reed(23,-1), reed(-7,-6), line([[-28,1],[29,1]]));
  const stream = group(shape([[-37,-11],[-11,-20],[11,-15],[31,-22],[37,-13],[13,-3],[-9,-6],[-32,0]], "water", "#73999b"),
    reed(-22,-15),reed(27,-6));
  const tent = group(shape([[-30,0],[-12,-20],[0,-33],[13,-19],[27,0]], "interior", bone),
    shape([[-13,0],[0,-24],[14,0]], "cutaway", red),line([[-21,0],[-9,-17],[0,-33],[9,-17],[21,0]]));
  const archway = group(shape(box(-22,-26,44,26),"masonry",sand), arch(-16,-23,32,23,{tint:blue}),
    shape(box(-13,-6,26,6),"masonry",red));
  const ship = group(shape([[-36,-13],[-16,-10],[19,-11],[34,-17],[22,-1],[-20,-1]],"masonry",red),
    line([[0,-10],[0,-41]],1.4),shape([[-14,-35],[17,-35],[22,-27],[19,-16],[-13,-17],[-10,-25]],"interior",bone),
    shape(ring(0,-41,3.5),"metal",gold));
  const marks = [
    ["Cordres",79,279,group(tree(-24,0),tree(22,0),tree(0,0,true))],
    ["Roadside tree",202,279,tree(0,0)],
    ["Below the cliff",324,279,group(peak(-11,0,1),tree(16,0,true))],
    ["Marsile’s orchard",461,279,group(tree(-22,0),tree(22,0),shape(box(-10,-14,20,13),"masonry",blue))],
    ["Gailne",596,279,group(shape([[-25,0],[-25,-23],[-20,-23],[-16,-9],[-10,-15],[10,0]], "masonry",hill,"brick"),
      place(tent,11,0,{scale:0.78}))],
    ["The pass",78,394,group(peak(-27,0,0.75),peak(26,0,0.84))],
    ["Oliver’s peak",195,394,peak(0,0,1.16)],
    ["Gualter’s crags",332,394,group(peak(-17,0,0.91),peak(11,0,1.21))],
    ["Certeine",471,394,group(peak(-23,0,0.8),peak(24,0,0.57),flag(red))],
    ["Fir wood",593,394,group(tree(-21,2,true),tree(20,0,true),tree(0,-7,true))],
    ["Sermon hill",76,468,group(peak(0,0,0.68),line([[0,-38],[0,-22],[0,-34],[-6,-34],[6,-34]],1.6))],
    ["Rear guard",192,468,flag(bone)],
    ["Battlefield",310,468,shields(blue,red)],
    ["King’s valley",471,468,group(peak(-31,0,0.77),peak(31,0,0.72),place(flag(red),0,0,{scale:0.65}))],
    ["Oliver’s fall",112,541,group(reed(-23,-2),reed(25,-2),place(shields(blue,blue),-4,-5,{scale:0.7,turn:30}))],
    ["Last stand",255,541,group(shields(blue,blue),place(flag(bone),0,0,{scale:0.9}))],
    ["The vales",377,541,group(peak(-24,0,0.75),peak(25,0,0.55))],
    ["Green grass",491,541,turf], ["Stream path",601,541,stream],
    ["The pine",164,613,place(tree(0,0,true),0,0,{scale:1.2})],
    ["Marble terraces",306,613,group(tree(-17,-11),tree(17,-11),times(4,i => shape(box(-34 + 4*i,-5*i - 4,68 - 8*i,5),"masonry",bone)))],
    ["Fallow field",464,613,group(shape([[-44,0],[-16,-19],[42,-19],[28,0]],"masonry",sand,"diagonal"),reed(-29,0))],
    ["Valley of Shadows",99,724,group(peak(-23,0,0.94),peak(24,0,0.83),sun(0,-21,8,gold))],
    ["Sebre bank",224,724,stream], ["Meadow",314,724,group(tent,reed(33,-3))],
    ["March plain",418,724,group(flag(blue),reed(-24,-2))],
    ["Naimes’s rescue",529,724,shields(red,blue)], ["Duel",620,724,group(flag(red),place(flag(blue),0,0,{flip:true}))],
    ["Alexandre",73,846,ship], ["Sebre channel",185,846,stream],
    ["Laurel field",292,846,group(tree(0,0),shape(box(-10,-9,20,9),"interior",bone))],
    ["Four bridges",411,846,group(shape(box(-42,-10,84,10),"water","#719ba1"),arcade(-40,-17,80,17,4,{tint:sand,open:"#719ba1"}))],
    ["Terrace",524,846,group(tree(0,0),shape(box(-24,-4,48,5),"masonry",bone))],
    ["Olive tree",385,915,tree(0,0)], ["Palace vault",516,915,archway], ["High tower",606,889,tower(53)],
    ["Palace stake",735,906,group(shape(box(-3,-34,6,34),"masonry",hill),line([[-7,-24],[7,-26],[-6,-30],[6,-32]],1.5))],
    ["Aix chapel",851,906,group(archway,shape([[-26,-26],[0,-42],[26,-26]],"roof",red),line([[0,-52],[0,-42],[0,-48],[-5,-48],[5,-48]],1.4))],
    ["Pasture",966,906,group(shields(blue,red),reed(-31,-2),reed(29,-1))], ["Stream at Aix",1086,906,stream],
    ["Baths at Aix",1201,906,group(arcade(-28,-31,56,28,3,{tint:sand,open:blue}),shape(box(-31,-9,62,9),"water","#73999b","wave"))],
    ["Royal chamber",1307,903,group(archway,shape([[-23,-26],[0,-39],[23,-26]],"roof",blue))],
  ];
  for (const [name,x,y] of marks) {
    estimates[name] = [x,y];
    titles[name] = [x,y + 22,0,16,"chamber"];
  }
  const rules = [
    [220,335,"I · The embassies",185],
    [341,335,"II · Rencesvals",179],
    [666,173,"III · The chase",142],
    [666,492,"IV · Baligant’s battle",222],
    [788,335,"V · The fleet and the city",271],
    [850,1034,"VI · The judgment at Aix",261],
  ];
  for (const [y,x,label] of rules) titles[label] = [x,y,0,21,"warning"];
  return group(
    shape(box(12,12,655,936),"interior",paper),shape(box(671,823,717,125),"interior",paper),
    shape(box(16,317,646,322),"interior","#f4e4bc"),
    shape(box(16,765,646,180),"interior","#f4e4bc"),
    rules.map(([y,x,,w],i) => {
      const [a,b] = [[35,635],[35,635],[35,341],[364,644],[35,635],[690,1371]][i];
      return [line([[a,y - 7],[x - w/2,y - 7]],1.2),line([[x + w/2,y - 7],[b,y - 7]],1.2)];
    }),
    line([[360,679],[360,752]],1.2),
    line([[54,885],[97,889],[133,883],[186,891],[213,886],[245,884],[266,876]],1.4,"canal"),
    line([[62,892],[104,897],[156,890],[195,899],[225,892],[253,893],[265,885]],0.8,"canal"),
    marks.map(([,x,y,figure]) => place(figure,x,y)),
    place(coffers(),-2,-23,{scale:0.33}),
    place(olifant(),510,-90,{scale:0.255}),
    altar(581,138,{ w:42,scale:2.15,cloth:red }),
  );
}

function land() {
  const nerbone = record.places.find(p => p.label === "Nerbone");
  const gazetteer = { ...places, Nerbone: [...nerbone.xy, nerbone.modern, nerbone.url] };
  const urls = [
    pg, "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/",
    ...Object.values(gazetteer).map(p => p[3]),
  ];
  const projection = flat([670, 0, 730, 826], bounds);
  const controls = Object.entries(gazetteer).map(([id, [lon, lat]]) => ({ id, lon, lat, at: projection.at(lon, lat) }));
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 46, scale: { distance: 200, units: "km" } });
  assert.ok(fit.maxResidual < 4 && !fit.inversions.length);
  const anchors = Object.fromEntries(controls.map(c => [c.id, c.at]));
  const settlements = {}, estimates = { Rencesvals: anchors.Rencesvals };
  for (const [id, kind, offset] of [
    ["Sarraguce", "fortress", [-22, 5]], ["Nerbone", "city", [19, -10]],
    ["Burdele", "illustrated", [19, 6]], ["Blaive", "illustrated", [23, -9]], ["Aix", "capital", [-20, 6]],
  ]) {
    settlements[id] = { at: anchors[id], major: true, kind, offset };
  }
  const scenes = [
    ["found", "Rencesvals", "The second return",
      "On the first return Charles calls out in vain (177, lines 3084–3100). After pursuit and a night in camp he finds Roland. The three bodies will travel in wagons (213, lines 3773–3784). Orreaga marks the region of the pass."],
    ["surrender", "Sarraguce", "Bramimunde’s towers",
      "The later pursuit reaches Sarraguce (264, lines 4636–4638). Charles occupies the city. He takes Bramimunde captive while the people face baptism under threat of death (266, lines 4677–4683). Modern Zaragoza locates the city."],
    ["nerbone", "Nerbone", "The army passes",
      "Charles leaves a garrison at Sarraguce. The army rides out with the queen as prisoner and passes Nerbone. The pin marks modern Narbonne."],
    ["display", "Burdele", "Above the altar",
      "At Saint Sevrin the pilgrims can see Roland’s horn, bound with gold. Its last appearance comes just before the crossing. Burdele corresponds to modern Bordeaux."],
    ["burial", "Blaive", "Three white coffers",
      "Charles crosses the Girunde by ship. He has Roland, Oliver and Turpin laid in white coffers at Saint Romain. Their hearts had separate containers (213, lines 3773–3777). Blaive marks modern Blaye."],
    ["court", "Aix", "The judges summoned",
      "Charles rides on to his court at Aix, here marked by modern Aachen. The judges must decide whether Ganelon’s open feud can excuse his part in Roland’s death (272–277, lines 4779–4883)."],
  ].map(([key, place, label, note]) => ({
    id: "charles/" + key, place, label, locator: key === "nerbone" ? "Laisse 267 · CCLXVII · ll. 4687–4696" : cite(key).locator,
    note, refs: [0, urls.indexOf(gazetteer[place][3])],
    links: [key === "nerbone" || key === "surrender"
      ? { hash: "#roland-itinerary?item=" + key, label: "On the road" }
      : { hash: "#roland-timeline?event=" + key, label: "In the poem" }],
  }));
  const routes = [{
    name: "Charles", major: true, stops: scenes.map(s => s.place), visits: scenes, refs: urls.map((_, i) => i),
    time: "Laisses 205–267", note: "Ride home after the king finds Roland. A second battle interrupts the removal of the dead. At Burdele the poem leaves the horn behind. The companions cross the Girunde.",
  }];
  const passages = [
    { from: "Rencesvals", to: "Sarraguce", directed: true,
      break: "Laisses 214–264. Baligant’s challenge interrupts the departure. A second battle and chase intervene." },
    { from: "Sarraguce", to: "Nerbone", mode: "land", via: [[1003, 687], [1082, 660]] },
    { from: "Nerbone", to: "Burdele", mode: "land", via: [[1072, 595], [1002, 557]] },
    { from: "Burdele", to: "Blaive", mode: "river", via: [[948, 495]] },
    { from: "Blaive", to: "Aix", mode: "land", via: [[1028, 362], [1107, 270], [1204, 164]] },
  ];
  campaigns(urls, gazetteer, routes);
  movements(passages);
  const [px, py] = anchors.Rencesvals;
  const titles = {
    "Saint Romain": [88,46,0,18,"chamber"], "Blaive": [88,161,0,18,"warning"],
    "Saint Sevrin": [580,46,0,18,"chamber"], "Burdele": [580,161,0,18,"warning"],
    "France": [1030,271,-14,32,"region"], "Spain": [783,694,0,23,"region"],
    "Bay of Biscay": [785,409,0,18,"sea"], "The Girunde": [890,458,20,16,"river"],
    "The king calls his judges": [1137,123,0,19,"warning"],
    "Rencesvals": [789,628,0,22,"chamber"],
    "Charles finds his nephew": [789,652,0,16,"warning"],
    "Bramimunde yields the towers": [838,772,0,17,"warning"],
    "The queen rides captive": [1235,664,0,17,"warning"],
    "The Pyrenees": [1021,617,7,15,"region"],
    "The Sebre": [981,732,26,15,"river"],
    "The Loire": [984,357,-15,15,"river"],
    "The Rhône": [1236,498,-82,15,"river"],
    "The Seine": [1139,233,15,15,"river"],
    "The Rhine": [1339,242,-73,15,"river"],
    "The Garonne": [1062,526,29,15,"river"],
    "By ship to Blaive": [818,502,0,17,"warning"],
    "The horn stays here": [818,531,0,17,"warning"],
    "No halt until Aix": [1088,412,-14,19,"warning"],
    "The Mediterranean": [1206,766,-10,19,"sea"],
  };
  const scene = group(
    strips(estimates, titles),
    shape(ring(px,py,6),"roof",red),
    ["Blaive","Burdele"].map((id, i) => {
      const [x,y] = anchors[id];
      return group(line([[891,i ? 526 : 495],[x - 14,y]],1.5,"guide"),
        shape(ring(x,y,8,8,18),"interior",bone),shape(ring(x,y,5),"roof",i ? red : blue));
    }),
  );
  const roads = passages.slice(1,3).concat(passages[4]).map(({from,to,via}) => ({
    name: from + " to " + to, kind: "road", minZoom: 1, points: [anchors[from], ...via, anchors[to]],
  }));
  return {
    name: "The horn and the graves", anchors, sources: urls, scene, passages,
    note: "Turpin hopes Charles will avenge and bury the dead (132, lines 2268–2283). Pilgrims can still see the horn at Burdele. Three bodies cross to Blaive (267, lines 4696–4706). Read the modern town references on the right. The six illustrated strips group scenes by place and episode, outside the map scale. Their spacing, buildings, banners and the ornament of the horn and coffers are imagined.",
    geography: { chart: "land", climate: "none", panels: { x: [670] }, cartouche: [335,57], compass: [793,138],
      scale: { ...fit.scale, width: round(fit.scale.width), label: "200 km at 46° N · Insets estimated" } },
    land: { coast: shores(projection, shore), rivers: streams(projection, waters), roads,
      // Schematic crest from the western pass towards the eastern sea.
      ridges: streams(projection, [[[-1.59,43.2],[-1.35,43.06],[-0.89,42.93],[-0.55,42.81],
        [-0.12,42.7],[0.55,42.72],[1.06,42.7],[1.59,42.6],[2.13,42.45],[2.71,42.46]]]) },
    places: { settlements, estimates, titles, regions: {
      "The embassies": [14,191,649,125], "Rencesvals and the rear guard": [14,317,649,322],
      "The two pursuits": [14,640,649,121], "Sarraguce and the fleet": [14,764,649,181],
      "The king’s return": [670,0,730,823], "Judgment at Aix": [670,823,730,130],
    } },
    books: books("Scott-Moncrieff, Gutenberg 391. Count the laisses in reading order and file lines from the header. GeoNames (CC BY 4.0) and Natural Earth give modern bearings. Natural Earth supplies the coast and rivers. The Pyrenean crest, the pass and the links between towns are approximate. The poem fixes neither a historical road nor the positions of the battles. The strips put nearby scenes together without assigning distances.", routes, urls),
  };
}

function write(id, make) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = make();
  const { spec, bytes } = writeSheet(dir, { id, title, companion, author: "Anonymous", category: "Literary & historical",
    preview: [0, 0, 1400, 960], sources: [pg], ...sheet });
  if (anchors) {
    // Check the numbers in the kit before switching to named positions.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const [key, pin] of Object.entries(sheet.places.settlements)) pin.at = key;
    sheet.places.estimates.Rencesvals = "Rencesvals";
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
write(companion, land);

function timeline() {
  const tracks = [
    ["field", "Combat and loss", "Who is left?", "#864719"],
    ["voices", "Counsel", "Who asks?", green],
    ["horn", "The olifant", "Who calls?", red],
    ["host", "Charles", "Who answers?", blue],
    ["city", "Two courts", "Who holds the city?", "#783e66"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));

  // Expand the close exchanges. A double slash marks a change of scale.
  const groups = [
    ["plot", "The ambush", 0, 75, 9, [1, 20, 44, 64], "Marsile’s embassy, Ganelon’s oath and the choice of rear guard"],
    ["appeals", "Four appeals", 78, 94, 10, [80, 83, 87, 93], "The lookout, Oliver’s requests and Aelroth’s charge"],
    ["assaults", "Fresh attacks", 110, 127, 5, [112, 124], "Marsile’s main force and the fifth assault"],
    ["reversal", "Changing sides", 128, 139, 10, [129, 133, 138], "The reversal, Turpin’s counsel and the contested signal"],
    ["too-late", "The faint call", 140, 183, 8, [142, 156, 166, 180], "Deaths in the rear guard and Charles’s pursuit to the Sebre"],
    ["remember", "In other hands", 185, 220, 8, [187, 200, 213], "The delayed fleet, the search and the appointment of successors"],
    ["open", "An open field", 225, 263, 7, [226, 237, 249, 262], "The battle with Baligant and the second pursuit"],
    ["home", "What Charles owes", 264, 293, 11, [267, 277, 286, 291], "Captivity, graves, judgment at Aix and Gabriel’s summons"],
  ];
  const bibliography = [pg, ...groups.map(([, , a, b, , , label]) => sourceFor([Math.max(1,a), Math.min(b,291), label]))];
  const segments = groups.map(([id, , t0, t1, weight], i) => ({ id, t0, t1, weight, breakAfter: i < groups.length - 1, mode: "linear" }));
  const eras = groups.map(([id, label, t0, t1]) => ({ id, label, t0, t1, segment: id }));
  const ticks = groups.flatMap(([segment, , , , , ns]) => ns.map(t => ({ t, segment, label: String(t), major: true })));
  const passages = [
    ["look", "field", "From the peak"],
    ["ask-one", "voices", "1 · Renown", "At line 1409 Oliver asks Roland to call Charles back. Roland says his reputation in France would perish. The horn stays silent."],
    ["ask-two", "voices", "2 · France", "Oliver asks again. Roland now fears that his kin and all France will bear the blame."],
    ["ask-three", "voices", "3 · The clan", "Oliver promises that the Franks will turn back. Roland imagines the story men would tell against his family."],
    ["renew", "voices", "4 · Charles is far", "The narrator gives Roland pride and Oliver wisdom, then praises the courage of both. Oliver asks again because the enemy is close and Charles is far away. Roland calls it cowardice."],
    ["contact", "field", "First clash", null, "battle"],
    ["silence", "host", "No word reaches him", "Oliver absolves Charles and the absent host of blame. No one has sounded the horn for them."],
    ["withdraw", "field", "CXXIV · Retreat", "The Franks drive their opponents from the field here. The same heading appears ten laisses later, this time over Ganelon’s hunting story.", "battle"],
    ["sixty", "field", "Sixty spared", "The narrator counts sixty left after the fifth assault. Oliver’s earlier hope of reinforcements gives way to a quarrel over blame."],
    ["reverse", "voices", "Roland asks", "Roland proposes sounding. Oliver turns Roland’s own fear of shame against him."],
    ["conditional", "voices", "Oliver’s lost victory", "Oliver imagines what would have happened had Roland listened. Charles would have been there, the battle won and Marsile taken or killed."],
    ["purpose", "voices", "Vengeance and burial", "Turpin hopes for vengeance. The Franks can bury the dead and keep wolves, swine and dogs from their bones."],
    ["blast", "horn", "Roland sounds", "At line 2288 Roland puts the horn to his mouth. Charles hears battle. Ganelon contradicts him. The poem gives the echoes thirty leagues, without locating the listeners on a measured road."],
    ["battle", "host", "Charles hears battle", "The king and his companions hear the horn. Charles immediately identifies the sound as a sign that his counts are in battle."],
    ["again", "horn", "Blood and pain", "The telling returns to Roland’s effort. Blood runs from his mouth. Charles and Neimes hear him."],
    ["dismiss", "host", "CXXIV · A hare", "Charles says Roland would only call in combat. Ganelon, here called Guenes, claims Roland carries the horn even when hunting a hare. He urges Charles to ride on."],
    ["third", "voices", "Neimes hears pain", "Another account describes the sound and Roland’s injuries. Neimes hears a man in distress and suspects betrayal."],
    ["answer", "host", "The army turns", "Charles orders horns sounded. The Franks ride through the pass hoping to fight beside Roland. The narrator says they have waited too long."],
    ["echo", "host", "Trumpets answer"],
    ["oliver", "field", "Oliver dies", null, "death"],
    ["faint", "horn", "Is Charles coming?", "Roland can barely blow. Now he wants to find out if Charles is on his way. The emperor hears how little breath his nephew has left."],
    ["reply", "host", "A massed reply", "Charles orders the whole company to sound. The opposing army hears the answer too."],
    ["turpin", "field", "Turpin dies", null, "death"],
    ["damage", "horn", "Gold falls away", "Roland strikes the man who tries to take his sword. He laments the broken olifant and the loss of its crystal and gold."],
    ["pine", "field", "Under the pine", "Roland lies over his horn and sword. He turns his head so Charles will think he died conquering."],
    ["arrival", "host", "No one answers", "Charles comes to Rencesvals calling for his nephew and the others. Roland is dead. The king grieves that he missed the first assault."],
    ["found", "host", "He finds Roland", "After the pursuit Charles returns to Rencesvals. This time he finds his nephew and falls across the body."],
    ["wagons", "field", "Three wagons", "Charles sets Roland, Oliver and Turpin apart. Their hearts go into marble coffers. The men wrap their bodies in hides and prepare wagons."],
    ["replacements", "horn", "Two successors", "Charles appoints Rabel and Guineman to take the places of Oliver and Roland. One will carry the sword, the other the olifant. The order leaves the pairing open."],
    ["resound", "horn", "The Franks weep", "The olifant sounds above the trumpets in the advance. The Franks weep at the memory of Roland."],
    ["yesterday", "voices", "Baligant’s report", "Baligant dates the deaths to the previous evening. He praises the man who now rallies the Franks with the horn."],
    ["display", "horn", "Saint Sevrin", "At Burdele the gold-bound olifant stands above the altar where pilgrims can see it."],
    ["burial", "field", "Saint Romain", "After crossing the Girunde Charles has Roland, Oliver and Turpin laid in white coffers at Blaive."],
    ["court", "host", "Court at Aix", "The king summons judges. The charge of treason concerns Ganelon’s conduct."],
    ["feud", "voices", "A public feud", "Ganelon admits seeking Roland’s death. He claims a public feud and denies treason."],
    ["service", "voices", "Tierri objects", "Tierri argues that Roland’s service to the king protected him whatever grievance Ganelon had against him."],
    ["proof", "host", "Trial by combat", "Tierri defeats Pinabel. The Franks take this as divine proof against Ganelon."],
    ["commission", "host", "Gabriel calls", "A fresh call for help finds Charles in his chamber. Gabriel orders him to relieve Vivien. The king weeps at the prospect."],
  ];
  const extra = {
    withdraw: { locator: "Laisse 124 · CXXIV · ll. 2120–2127", refs: [0] },
    battle: cite("blast"),
    dismiss: { ...cite("dismiss"), locator: "Laisse 134 · CXXIV · ll. 2307–2324" },
    damage: { ...cite("damage"), locator: "Laisse 170 · CLXX · ll. 2948–2960" },
    feud: { ...cite("feud"), locator: "Laisses 272–273 · CCLXXII–CCLXXIII · ll. 4786–4811" },
  };
  // Supplemental scenes outside the existing horn dossier. Keep the
  // belated telling of the fleet in its narrative position.
  const episodes = [
    ["opening","host","Seven years",1,"The narrator looks back over Charles’s seven years in Spain. Sarraguce alone remains to Marsile. Its king has little faith that he can hold off the Frankish host."],
    ["proposal","voices","Hostages",3,"Blancandrin proposes a submission at Aix. He will risk his own son among the hostages. In the next laisse he explains that the date will pass without the promised submission."],
    ["olive","city","Olive branches",8,"The ten envoys find Cordres already taken, its walls down. They dismount in the orchard before Charles while the Franks play board games and practise fencing."],
    ["envoy","voices","Roland chooses",20,"When Roland names his stepfather to carry the answer, Ganelon says the choice puts his life at risk. He promises lasting enmity if he ever comes back."],
    ["glove","city","A glove falls",25,"Charles holds out his right glove. It falls as Ganelon should take it. The Franks read loss in this accident before the embassy has even started."],
    ["plot","voices","Two attacks",44,"Ganelon predicts the route and strength of the rear guard. He advises Marsile to attack it twice in quick succession. The prediction precedes the actual choice of troops."],
    ["oaths","field","Sword and book",46,"Ganelon swears on the relics in his sword. In the next laisse Marsile takes an oath on a book to kill Roland if he can find him in the rear."],
    ["keys","host","Keys of the city",54,"At Gailne, Charles receives keys, tribute and a story about a drowned army. He has a thousand trumpets sounded and the Franks break camp for home."],
    ["rear","voices","Ganelon chooses",58,"At dawn Charles asks whom to leave behind. Ganelon returns the favour of a nomination. He names his stepson Roland for the rear and Oger for the front."],
    ["offer","field","Half refused",63,"Charles offers half the army for safety. Roland insists twenty thousand will do. The number Ganelon had offered in the orchard as a prediction becomes Roland’s own choice."],
    ["crags","field","A separate guard",65,"Roland sends Gualter and a thousand men to scour the crags. They encounter Almaris. Their fate drops from view until Gualter returns alone."],
    ["enemy","horn","A thousand horns",79,"The first massed horn call belongs to the approaching force. Even before he climbs, Oliver tells Roland they are likely to meet the enemy."],
    ["prelate","field","Absolution",89,"From a hill Turpin promises the Franks martyrdom. They get down from their horses to receive his blessing. He prescribes blows in battle as their penance."],
    ["aelroth","city","A nephew dies",93,"Marsile’s nephew Aelroth rides out first and taunts the Franks with abandonment. Charles’s nephew kills him and insists that the king had every right to leave him there.","death"],
    ["columns","field","New columns",112,"As the Franks search the field for friends, the king himself brings a fresh force down the valley. Roland tells Oliver that Ganelon has sworn to kill them.","battle"],
    ["trumpets","horn","Seven thousand",112,"Seven thousand trumpets sound the charge of Marsile’s columns. The valley fills with noise while the horn Oliver wants Roland to blow remains silent."],
    ["abisme","city","Under the dragon",125,"Marsile sounds his horns and presses on with the great army. Abisme goes ahead carrying the dragon that rallies his followers. Turpin picks him out."],
    ["arrest","city","Besgun takes him",137,"Charles orders the kitchen servants to keep Ganelon. The master cook takes charge, and Ganelon rides in chains on a pack mule while the Franks hurry back."],
    ["hand","city","A hand lost",142,"Marsile kills several Franks. Roland severs the king’s right hand and kills his son. After the king flees, the uncle Ganelon had declared drowned takes up the fight.","battle"],
    ["gualter","field","Down the vales",152,"Gualter runs down from the mountains with eight wounds and no surviving men. When he calls, Roland hears him and rides to help."],
    ["water","horn","Water",165,"The archbishop takes Roland’s horn. He wants to fetch water from a little river for his unconscious friend. He staggers and falls before reaching it."],
    ["daylight","host","The sun stands",180,"The light holds while Charles pursues the fugitives to the Sebre. The river has no boats for them. The drowning ends this chase short of Sarraguce."],
    ["queen","city","Under an olive",187,"The poem turns from the sleeping army to Marsile’s return. The wounded king faints under an olive. Bramimunde cries out before the crowd."],
    ["fleet","voices","An old appeal",189,"The narrator returns to a letter of the first year of the war. Marsile asked Baligant for aid. After a long delay the admiral gathered his fleet below Alexandre."],
    ["report","voices","News at the river",200,"Clarien tells Baligant that the peers died yesterday and the Franks have pitched camp by the river. Baligant leaps up and gives orders to disembark."],
    ["transfer","city","A left hand",202,"Marsile gives up his land and Sarraguce to Baligant, taking a glove in his remaining hand. The admiral accepts and hurries back to his men."],
    ["search","voices","A Christmas boast",204,"On his return to Rencesvals, Charles recalls a boast at Aix. Roland had said he would die facing the enemy and farther forward than his men. Charles goes ahead alone."],
    ["challenge","host","Two messengers",214,"The wagons are ready when two men from the vanguard announce Baligant’s challenge. Charles breaks off the departure and orders the Franks to arm."],
    ["plain","horn","A clear field",237,"No peak, wood or hidden force stands between the armies. Each can see the other. The olifant rises over Charles’s trumpets as the hosts advance."],
    ["successors","field","Rabel rides first",241,"In the opening clash Rabel strikes Torleu. Guineman kills Leutice in the next laisse. The Franks cry out in support of the two men appointed to replace the lost companions.","battle"],
    ["rescue","host","Naimes saved",249,"Charles kills Canabeus as he closes on the stricken Naimes. The king’s intervention comes in time for the duke who urged him to hurry to Roland."],
    ["dragon","city","The banner falls",257,"Oger strikes the bearer of the dragon standard. The narrator gives Baligant a moment of recognition when he sees the fallen banner. The armies still fight on."],
    ["cries","horn","Two cries",258,"Each leader knows the other by his battle cry. Amid the noise, their voices bring the two together. Their saddles slip and they continue on foot."],
    ["defeat","host","Baligant falls",262,"Gabriel’s voice gives Charles the courage to strike again. He kills the admiral and calls out. Naimes comes with his horse. The rout has begun.","battle"],
    ["tower","city","From the tower",264,"Bramimunde sees the fleeing troops and calls out the news of defeat. Marsile turns towards the wall and dies. The pursuit has reached the city."],
    ["captivity","city","The captive",266,"Charles orders the city’s religious images destroyed and threatens death for resistance to baptism. Bramimunde alone is set apart for a journey to France."],
    ["alde","field","Alde refuses",268,"Alde asks Charles for the man who swore to marry her. The king offers his son Loewis. Alde refuses to live after Roland and falls dead at the king’s feet.","death"],
    ["dissent","voices","One dissenter",275,"The barons draw away from Pinabel. They want Ganelon restored to service since no wealth can bring Roland back. Tierri alone objects."],
    ["pledges","field","Thirty pledges",288,"Charles asks what is to become of Pinabel’s pledges. The Franks demand death for them all. Basbrun takes a hundred sergeants and the thirty are hanged."],
    ["sentence","field","Four horses",289,"After several groups leave, the Franks vote for a painful death. Four horses tear Ganelon apart as their handlers lead them towards a stream.","death"],
    ["juliane","city","Juliane",290,"Charles says the captive has asked for baptism. At the baths in Aix she receives a new name. The narrative gives Charles the account of her wishes."],
  ];
  const extended = new Map([
    ["proposal",4], ["olive",9], ["oaths",47], ["hand",143], ["successors",242],
  ]);
  const events = passages.map(([id, track, name, note, kind = "milestone"]) => {
    const evidence = extra[id] || cite(id);
    const t = id === "withdraw" ? 124 : Number(anchors.get(id === "battle" ? "blast" : id).laisse.slice(1));
    return { id, track, name, kind, t, locator: evidence.locator, note: note || evidence.note };
  }).concat(episodes.map(([id, track, name, t, note, kind = "milestone"]) => ({
    id, track, name, kind, t, locator: locus(t, extended.get(id)), note,
    ...(["fleet","search"].includes(id) && { narrativeRole: "flashback" }),
  }))).sort((a,b) => a.t - b.t).map((event, i) => {
    const index = segments.findIndex(s => event.t >= s.t0 && event.t <= s.t1);
    const segment = segments[index].id;
    return { ...event, date: "Laisse " + event.t, segment, era: segment,
      books: [title], readingOrder: i + 1, major: true, refs: [0, index + 1] };
  });
  const event = key => events.find(e => e.id === key);
  // Each reading picks out a thread through the poem. These stops visit
  // events, including speeches, rather than asserting physical travel.
  const routes = [];
  function reading(key, name, note, rows) {
    const visits = rows.map(([id, gloss]) => {
      const { name: place, locator, refs } = event(id);
      return { id: key + "/" + id, place, label: place, note: gloss, locator, refs };
    });
    routes.push({ name, note, stops: visits.map(v => v.place), visits,
      refs: [...new Set(visits.flatMap(v => v.refs))] });
  }
  reading("appeal", "From appeal to burial",
    "Follow a change of purpose. A call that could once have brought help comes to mean revenge and a grave.", [
    ["look", "Oliver’s accusation comes as he looks down the valley. Roland stops him from speaking against his stepfather."],
    ["ask-one", "Oliver’s request assumes that Charles can hear and return. Roland’s answer puts his own name in France at risk."],
    ["ask-two", "The same request now threatens to expose the whole family and France to blame."],
    ["ask-three", "Oliver pictures the Franks turning about. Roland hears in advance what men would say of his kin."],
    ["renew", "Oliver measures the danger in distance. The enemy is near and Charles far away."],
    ["silence", "For Oliver silence absolves the king of blame. Charles has received no signal that would tell him to return."],
    ["sixty", "The fifth attack leaves only sixty after four successful defences. The friends resume their argument with most of their force gone."],
    ["reverse", "The men exchange positions. Roland now proposes the very action he thought shameful."],
    ["conditional", "Oliver describes a victory and the capture or death of Marsile as possibilities lost through delay."],
    ["purpose", "Turpin introduces a reason that can survive the loss of the entire rear guard. The king could keep animals from the bodies."],
    ["blast", "Roland finally raises the instrument. The distance from the first request measures the space the poet gives the delay."],
    ["wagons", "The men put the hearts in marble coffers and prepare the bodies for the road. These three companions stand apart from those buried on the field."],
    ["burial", "The archbishop’s hope reaches its fulfilment for the three in the white coffers. He is one of them."],
  ]);
  reading("pledge", "Promises and betrayal",
    "An offer of hostages leads to a false peace. Track the two nominations, the sworn plan and the man who later tries to explain the horn away.", [
    ["opening", "Seven years of conquest leave Charles with a final city still to take."],
    ["proposal", "Listen to the difference between the promised submission and the timetable Blancandrin privately predicts."],
    ["olive", "The envoys arrive bearing signs of peace after Charles’s engines have broken the walls."],
    ["envoy", "Roland invokes a family connection when he proposes Ganelon. Ganelon invokes it to reproach him."],
    ["glove", "The Franks fear a loss when the sign of authority falls. The commission proceeds."],
    ["plot", "Ganelon names the rear guard and gives its strength before Charles has made either decision."],
    ["oaths", "The two parties use different sacred objects to bind themselves to one plan."],
    ["keys", "With physical tokens of surrender in hand, Ganelon offers a story of a threat already removed."],
    ["rear", "Charles recognises hatred in the answer to his question. Ganelon still gets the choice he wanted."],
    ["offer", "The king tries to leave a much larger force. Roland’s refusal brings the total down to Ganelon’s prediction."],
    ["dismiss", "A story about a hunt would make it safe for the king to keep going."],
    ["arrest", "The man entrusted with a royal message is now himself entrusted to the master cook."],
  ]);
  reading("defence", "Three against the volleys",
    "Return to the isolated detachment, follow the waves of attack and find what happens to the last defenders.", [
    ["crags", "The order splits the defenders. It takes eighty-seven laisses for Gualter to reappear in the main action."],
    ["enemy", "The approaching army can make itself heard across the valley before its strength can be counted."],
    ["prelate", "Turpin gives the men a way to understand a death in this fight before the lines touch."],
    ["contact", "The two armies actually meet after the debate over summoning help."],
    ["aelroth", "The two nephews face each other. One calls the king’s conduct betrayal, the other defends it."],
    ["columns", "The arrival of the king’s main force reopens a battle the Franks seemed to be winning."],
    ["trumpets", "The sound carries across the country from an army whose columns have been counted."],
    ["withdraw", "The Franks can still drive their attackers away at the first appearance of the heading CXXIV."],
    ["abisme", "A fresh advance follows the retreat. Abisme carries a rallying sign into Turpin’s sight."],
    ["hand", "Marsile’s flight leaves his uncle on the field. The uncle will give Oliver his mortal wound."],
    ["oliver", "Roland outlives the companion who first read the danger from the peak."],
    ["gualter", "The survivor from the heights calls for help and Roland hears. The lost detachment has shrunk to a single man."],
    ["turpin", "The warrior who blessed the Franks asks for Paradise himself."],
    ["pine", "Roland arranges the objects under him and turns his head. He anticipates how Charles will read the scene."],
  ]);
  reading("sound", "Who can hear?",
    "Compare successive listeners. An interpretation changes the army’s direction, and a sound outlives its first caller.", [
    ["battle", "The king distinguishes a battle from the mere sound of his nephew’s instrument."],
    ["again", "The second account takes the listener back to the bodily effort of blowing."],
    ["third", "Neimes hears pain and draws a further conclusion about betrayal."],
    ["answer", "The order to sound comes before the host dismounts to arm for the return."],
    ["echo", "Trumpets at the front and rear turn the whole column into an answer."],
    ["faint", "Roland’s question has changed. Now he wants to know whether Charles is already coming."],
    ["reply", "The answer carries far enough to reach the opposing force as well."],
    ["water", "The horn could hold a drink. Turpin tries to use it to revive the man who blew it."],
    ["damage", "Its force as a weapon costs the horn its ornament. Roland notices the damage at once."],
    ["replacements", "Charles assigns two objects to two men without specifying which man carries which."],
    ["resound", "The Franks recognise what they hear. Their tears tell us what they remember."],
    ["yesterday", "Baligant hears competence in the new caller as he recalls the losses of the preceding evening."],
    ["plain", "Here the entire opposing force can be seen. The sound rises above an army in full view."],
    ["cries", "In the final duel the voices of the two leaders allow each to pick the other out of the press."],
    ["display", "A pilgrim can see the gold-bound object above an altar. How the horn acquired its new appearance remains open."],
  ]);
  reading("relief", "Two armies come to help",
    "Set Charles’s belated return beside the much earlier request for Baligant. The two rescuers finally meet.", [
    ["arrival", "The list of names brings the missing men back into the poem one by one. No living voice answers."],
    ["daylight", "The king can obtain time for vengeance even though the chance of rescue has passed."],
    ["queen", "The poem leaves the army in camp and returns to the wounded king. The queen sees what he has lost."],
    ["fleet", "Marsile’s own request for help goes back to the first year. The account of the fleet reaches us much later."],
    ["report", "A second message makes the distance to Charles seem much shorter. The admiral gives the order to land."],
    ["transfer", "The hand that can still hold a glove yields the city that began the war’s last episode."],
    ["search", "Charles uses a memory of Christmas at home to decide where to search abroad."],
    ["found", "The king can read the sword marks on the terraces even though the man he sought could give no answer."],
    ["challenge", "The challenge changes a funeral procession about to leave into the beginning of another battle."],
    ["successors", "The men who replace the two companions lead the charge. Their separate blows open the account of individual combats."],
    ["rescue", "The duke who first identified the need for help now receives it himself."],
    ["dragon", "The fall of a standard convinces Baligant of the meaning of the battle before the duel settles it."],
    ["defeat", "The heavenly intervention that lets Charles prevail comes as an immediate question about what he is doing."],
    ["tower", "Bramimunde has a view of the routed army. Through her cry Marsile learns the result."],
  ]);
  reading("aix", "What the king brings home",
    "A prisoner, a case to judge and a broken promise of marriage all reach the king at Aix. Even the end of vengeance brings no rest.", [
    ["captivity", "The poem treats the queen as an exception when Charles imposes baptism by force on the city."],
    ["court", "Charles calls in judges from many lands. The closing business of the campaign requires more than the soldiers who fought it."],
    ["alde", "Loewis may take his father’s marches. In Alde’s eyes he cannot take Roland’s place."],
    ["feud", "The defence rests on the claim that Charles and his barons heard Ganelon openly challenge the men who died."],
    ["dissent", "The majority want to preserve the service of a living man since the dead one cannot be restored."],
    ["service", "Tierri makes the duty owed to Charles more important than the quarrel between the two men."],
    ["proof", "The killing of Pinabel becomes proof in the eyes of the watching Franks."],
    ["pledges", "The king asks his barons to judge the people held for the champion before he deals with the defendant."],
    ["sentence", "Punishment falls on Ganelon after his supporters. The narrator closes the account with a warning about betrayal."],
    ["juliane", "The queen receives a new name at the baths. The next laisse immediately calls her Bramimunde again."],
    ["commission", "A new appeal reaches Charles in his sleep. The final lines show his reluctance. They leave the relief of Imphe untold."],
  ]);
  assert.deepEqual(new Set(routes.flatMap(r => r.stops)), new Set(events.map(e => e.name)));
  const links = [
    ["envoy", "rear", "Reciprocal nominations", "causal", "The embassy Roland proposes for his stepfather gives Ganelon a chance to arrange the choice of the rear guard."],
    ["defeat", "tower", "News from the tower", "causal", "Charles kills Baligant and the army breaks. The queen sees the flight and announces the loss of the admiral."],
    ["ask-one", "blast", "50 laisses", "divergence", "The distance from Oliver’s request to Roland’s first sounding is 50 places in the poem, or 879 lines from 1409 to 2288."],
    ["ask-three", "reverse", "The same shame", "divergence", "Oliver returns Roland’s language of family shame when Roland proposes using the horn."],
    ["dismiss", "answer", "Ganelon overruled", "divergence", "The king turns the army back despite Ganelon’s insistence on the hunt."],
    ["faint", "reply", "An answer", "causal", "The weaker Roland’s breath, the louder the answer Charles orders."],
    ["purpose", "burial", "Turpin’s hope", "foreshadow", "The archbishop imagines the Franks burying them. He is one of the three laid to rest beyond the Girunde."],
    ["damage", "display", "Bound in gold", "convergence", "The poem describes gold falling from Roland’s horn, then shows the olifant bound with gold. It leaves the interval unexplained."],
  ].map(([from, to, label, kind, note]) => ({
    from, to, label, kind, note, books: [title], refs: [0],
    curve: { "ask-one": -15, faint: 0 }[from],
    locator: event(from).locator + " · " + event(to).locator,
  }));
  const chronology = {
    basis: "Count the 291 laisses in the order of Scott-Moncrieff’s translation. Oliver’s request at line 1409 and the first sounding at 2288 stand 50 laisses and 879 file lines apart. Lines start with the Gutenberg header.",
    uncertainty: "The breaks change the scale. Laisses 133–135 give overlapping accounts, leaving the number of blasts and the elapsed time open. Oliver imagines an earlier victory in 131.",
    travel: "Charles comes to the field in 177. Pursuit and a night in camp intervene before he returns to find Roland in 204–205. In 267 the horn stays at Burdele and the bodies cross to Blaive.",
    refs: [0],
  };
  return {
    name: "Too late for rescue",
    note: "What can Roland’s horn still accomplish when rescue is out of reach? Oliver wants the army back in time to fight. Turpin asks for vengeance and burial. After Roland dies the same sound makes the Franks weep.",
    geography: {
      chart: "timeline", archetype: "chronicle", sources: bibliography, calendar: "Laisses in reading order", cartouche: [700, 45],
      tracks, events, links, chronology, eras, axis: { ticks },
      scale: { unit: "laisse", xLeft: 155, xRight: 1355, breakGap: 16, segments },
      annotations: [
        { at: [164, 491], width: 145, title: "The silent horn", text: "Oliver asks at line 1409. Roland waits until 2288. The gap measures 879 file lines." },
        { at: [900, 477], width: 124, title: "Whose voice?", text: "The olifant will sound again after Roland dies. The Franks know whom they have lost." },
        { at: [594, 207], width: 136, title: "A separate burial", text: "The Franks bury the others in 212. Charles sets three bodies apart in 213." },
      ],
    },
    books: books(chronology.uncertainty, routes, bibliography),
  };
}
write(companion + "-timeline", timeline);

function itinerary() {
  const name = "Twice at Rencesvals";
  const panels = [
    ["pursuit", "The first chase", "step"], ["meadow", "Camp", "night"],
    ["return", "Search and battle", "step"], ["city", "The towers", "night"], ["burial", "Homeward", "step"],
  ].map(([id, label, unit]) => ({ id, label, unit }));
  const stations = [
    ["pass", "In the pass", "The horn reaches him"],
    ["field", "Rencesvals", "Calls, then finds", "Laisses 177–179, 203–205, 212–213. Charles calls for his men, leaves them under guard and pursues the enemy. He returns to find his nephew and prepares three wagons."],
    ["valley", "Valley of Shadows", "Daylight prolonged"],
    ["river", "The Sebre", "The flight ends"],
    ["camp", "The meadow", "Horses worn out"],
    ["host", "The vanguard", "Still at Rencesvals"],
    ["march", "March of Spain", "A halt on the plain"],
    ["rescue", "Beside Naimes", "Canabeus strikes"],
    ["duel", "Midfield", "The leaders meet"],
    ["town", "Sarraguce", "Bramimunde captive", "Laisses 264–267. The second pursuit ends here. Charles occupies the city and leaves a garrison when he departs with Bramimunde as a prisoner."],
    ["nerbone", "Nerbone", "On the way home"],
    ["altar", "Burdele", "Saint Sevrin"],
    ["ships", "The Girunde", "Aboard ship"],
    ["graves", "Blaive", "Saint Romain"],
    ["court", "Aix", "Judges summoned", "Laisses 267, 281, 287 and 291. The ride home ends at Aix. Charles later brings Tierri back from the pasture below the town. The king hears Gabriel’s call to relieve Imphe in his chamber. The poem ends there."],
  ].map(([key, name, sublabel, note], i) => ({ id: "at-" + key, name, sublabel, note, row: i + 1 }));
  const sections = [
    [134, 180, "The signal, the unanswering field and the first pursuit"],
    [181, 203, "The meadow, reports from Sarraguce and the dawn departure"],
    [203, 265, "The second search, Baligant’s challenge and the chase to the gates"],
    [265, 267, "The night in the city and the garrison"],
    [267, 267, "The passage of Nerbone, the horn, the crossing and the return to Aix"],
    [281, 291, "The pasture below Aix, the return from the duel and the last summons"],
  ];
  const bibliography = [pg, ...sections.map(sourceFor)];
  const legsByDestination = {
    calls: "The road back through the pass spans the deaths of the companions. The army can hear the horn long before it reaches its owner.",
    guard: "Charles is still at Rencesvals. The dust on the road changes the king’s order from a roll call to a pursuit.",
    daylight: "On leaving the guarded field Charles sees the light failing, dismounts to pray and gets back on his horse at the angel’s word.",
    sebre: "Sarraguce gives the direction of the flight. The first body of fugitives never completes that journey.",
    camp: "Charles gives thanks and rises to find the sun has set. The first night starts here, after the marvel of extended daylight.",
    finds: "The army retraces the road at dawn. A scene in the palace and an account of Baligant’s fleet intervene in the telling while the Franks sleep.",
    wagons: "The search and the funeral preparations belong to one return. The army dismounts at the sound of Gefreid’s trumpet.",
    challenge: "Charles wants to leave with the dead. Two messengers arrive first, so the next step still belongs to the field of the rear guard.",
    march: "The host rides through peaks, rocky narrows and deep valleys before coming out on level ground in the March of Spain.",
    rescue: "The open view gives way to individual combats. Charles reaches the wounded duke before Canabeus can strike him again.",
    duel: "Naimes rejoins Charles. As the light fails, the two leaders of the armies recognise each other by their war cries.",
    chase: "Naimes holds the horse for Charles after the admiral’s death. This pursuit continues through the dust until the Franks reach the city.",
    surrender: "The breached gates allow the army into Sarraguce. The stay in the captured city now has its own night on the chart.",
    depart: "Daylight opens the last panel. Charles leaves a thousand knights at the towers and rides with the army.",
    nerbone: "The poem places no measured stages between the city and Nerbone. The army passes the town without a stated halt.",
    display: "After Nerbone the account changes from the army in motion to an object still visible to pilgrims at Burdele.",
    ships: "The vessels on the Girunde carry the three bodies. The earlier pursuit at the Sebre ended for want of boats.",
    burial: "The crossing ends at Blaive. Charles’s last order for the travelling companions places them in white coffers at Saint Romain.",
    court: "The king rides on through valleys and mountains. The poem compresses the distance into a few lines before he dismounts at Aix.",
  };
  const samples = [], legs = [];
  function step(panel, key, id, kind, label, locus, note, extra) {
    const station = stations.find(s => s.id === "at-" + key);
    const { id: panelId, label: clock, unit } = panels[panel];
    const locator = anchors.has(locus) ? cite(locus).locator : locus;
    const position = samples.filter(s => s.panelId === panelId).length + 1;
    const sample = {
      id, place: station.name, stationId: station.id, row: station.row, travelerId: "charles",
      panelId, clock, unit, kind, label, locator, note, order: samples.length + 1,
      books: [title], refs: [0, panel + 1, ...(id === "court" ? [6] : [])], evidence: "primary", position, ...extra,
    };
    station.note ||= locator + " · " + note;
    const previous = samples.at(-1);
    if (previous) legs.push({
      from: previous.id, to: id, locator: previous.locator + " · " + locator,
      refs: [...new Set([...previous.refs, ...sample.refs])], note: legsByDestination[id],
      ...(previous.panelId !== panelId && { uncertain: true }),
    });
    samples.push(sample);
  }
  step(0, "pass", "turn", "departure", "Turn back", "Laisses 134–136 · ll. 2305–2309, 2329–2353",
    "Charles hears the horn in the pass. Neimes hears distress and urges him to turn back. The Franks ride in hope of reaching Roland alive.");
  step(0, "field", "calls", "arrival", "No reply", "arrival",
    "Roland has died. Charles calls the names of his missing men. The first visit ends before he finds his nephew.", { visit: 1 });
  step(0, "field", "guard", "departure", "Guard the dead", "Laisses 178–179 · ll. 3114–3140",
    "Neimes points out the dust of the fleeing army. Before the chase Charles posts a guard over the dead. He forbids anyone to move the bodies.", { visit: 1 });
  step(0, "valley", "daylight", "stop", "The sun stands", "Laisses 179–180 · ll. 3141–3162",
    "Charles asks God for more light. The sun stands still as the Franks pursue the fugitives through the valley towards Sarraguce.");
  step(0, "river", "sebre", "arrival", "At the river", "Laisse 180 · ll. 3163–3173",
    "The fleeing army finds no boats at the Sebre. The first pursuit ends in drowning. The poem gives no crossing place for Charles.");
  step(1, "camp", "camp", "dwell", "No sentries", "Laisses 181–183, 203 · ll. 3182–3208, 3620–3629",
    "Charles camps at sunset. His men sleep unguarded. At dawn he wakes. Marsile puts him seven leagues away (198, lines 3512–3518). Clarien reports tents by the river (200, lines 3554–3564).",
    { position: 0, end: 1, breakLabel: "Sunset" });
  step(2, "field", "finds", "arrival", "He finds Roland", "Laisses 203–205 · ll. 3620–3662",
    "Charles rides back at dawn and searches ahead of his men. He recognises Roland’s sword strokes and finds his body.", { visit: 2, breakLabel: "Dawn" });
  step(2, "field", "wagons", "stop", "Three wagons", "Laisses 212–213 · ll. 3758–3784",
    "The Franks bury the others. Charles orders three wagons for the bodies of Roland, Oliver and Turpin. Their hearts go separately into marble coffers.", { visit: 2 });
  step(2, "host", "challenge", "stop", "To arms again", "Laisses 214–217, 226 · ll. 3789–3801, 3841–3849, 3980–3983",
    "Baligant’s men present their challenge before Charles can leave. Charles names successors to Roland and Oliver. When the olifant sounds in the advance the Franks weep for Roland.");
  step(2, "march", "march", "stop", "Open ground", "Laisses 227, 237 · ll. 3987–3995, 4194–4205",
    "Charles halts his companies on a plain in the March of Spain. Each army can see the other across open country. The country gives no cover for an ambush.");
  step(2, "rescue", "rescue", "stop", "Help arrives", "Laisses 247–250 · ll. 4363–4415",
    "Naimes kills Malprimes. Canabeus breaks the duke’s helmet and Charles comes to his aid. The rescue takes place on the plain. The poet gives no bearing from the earlier halt.");
  step(2, "duel", "duel", "stop", "At evening", "Laisses 258, 261–262 · ll. 4542–4559, 4596–4621",
    "Towards vespers Charles and Baligant meet in the middle of the field. They fall from their horses and draw swords. Gabriel calls to the wounded king and Charles kills his opponent.");
  step(2, "town", "chase", "arrival", "Second pursuit", "Laisses 262–265 · ll. 4612–4638, 4656–4659",
    "After the fall of Baligant, Charles joins the pursuit. This time it reaches Sarraguce. The Franks break through the gates.");
  step(3, "town", "surrender", "dwell", "The towers fall", "Laisses 265–267 · ll. 4656–4663, 4687–4691",
    "The Franks spend the night in the captured city. Bramimunde yields the towers. The bar measures the night named in 265. The poem returns to the fall of darkness in 266.",
    { position: 0, end: 1, breakLabel: "Night" });
  step(4, "town", "depart", "departure", "A prisoner", "Laisse 267 · ll. 4687–4694",
    "Day breaks. Charles leaves a garrison in Sarraguce. The army rides out with Bramimunde bound as a prisoner.", { breakLabel: "Daybreak" });
  step(4, "nerbone", "nerbone", "stop", "Through Nerbone", "Laisse 267 · ll. 4694–4696",
    "The poem gives a single line to the passage of Nerbone and brings the army straight on to Burdele.");
  step(4, "altar", "display", "stop", "The horn stays", "display",
    "The poem leaves the olifant above the altar of Saint Sevrin at Burdele. Pilgrims can see it there.");
  step(4, "ships", "ships", "stop", "By ship", "Laisse 267 · ll. 4700–4703",
    "Charles takes the bodies of his nephew, Oliver and the archbishop across the Girunde in ships.");
  step(4, "graves", "burial", "stop", "The three rest", "burial",
    "White coffers at Saint Romain receive the three bodies. Charles continues on horseback.");
  step(4, "court", "court", "arrival", "The trial begins", "court",
    "The king presses on without a further stay until Aix. There he summons his judges to consider the case against Ganelon. The later summons in his chamber (291, lines 5084–5097) leads to no further departure in the poem.");
  const limits = "The bars mark the night in the meadow and a night at Sarraguce. Each starts from its own evening. Steps between them give the order of scenes. The sun stands still during the first pursuit. Nothing fixes its duration.";
  return {
    name, note: "Charles first calls for Roland, then leaves the field under guard. He finds his nephew on the second visit. The olifant and the three bodies come to rest in different towns. " + limits,
    geography: {
      chart: "diagram", archetype: "itinerary", kicker: title, sources: bibliography,
      subtitle: "The king calls, gives chase and returns", edition: "Gutenberg 391 · Laisses 134–267",
      spec: {
        title: name, work: title, ordinate: "stop-sequence", stations, panels, samples, legs,
        travelers: [{ id: "charles", name: "Charles", color: red, note: "The king hears the olifant and turns back through the pass." }],
        colophon: "Read the steps in order. The two nights measure separate stops.",
        notes: ["Laisses 177 and 205 · Charles calls before he finds Roland.", "Laisse 267 · The bodies cross the Girunde after the horn stays behind."],
      },
    },
    books: books(limits),
  };
}
write(companion + "-itinerary", itinerary);
