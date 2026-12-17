// node tools/generators/lusiads.js [data/lusiads[-timeline|-itinerary]]
// Physical lines of Gutenberg 32528, counted from the first line of the file.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { fitProjection, project } = require("../fit-projection");
const { shores } = require("../kit/map");
const { shape, group, ring, arc, line, ribbon, smooth, round, times, place, box } = require("../kit/shapes");
const { person } = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");

const { "the-lusiads": plate } = require("../../data/plates/poetry.json");
const { gazetteer, chronology } = require("../../research/expansion-v4/lusiads.json");
const title = "The Lusiads", companion = "lusiads";
const common = { title, author: "Luís de Camões", category: "Literary & historical", companion, preview: [0, 0, 1400, 960] };
const english = plate.sources[0][1];
const pt = "https://pt.wikisource.org/wiki/Os_Lus%C3%ADadas_%28grafia_atualizada%29/";
const red = "#a73b29", blue = "#155978", violet = "#734269", gold = "#dfa343", ivory = "#fff1ca";
const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const cite = (locator, note, refs = [0]) => ({ books: [title], locator, note, refs });
const source = (id, note) => {
  const { lines, book } = chronology.find(e => e.id === id);
  const [loc, , gloss, n] = plate.events.find(row => row[0] === "L" + lines.join("–"));
  assert.equal(plate.sources[n - 1][1], english);
  return cite(roman[book] + " · " + loc.slice(1), note || gloss, [n - 1]);
};

// II 4571–4614 gives the dress for the meeting. The king steps into Vasco’s
// barge at 4629. The oars come to rest at 4675–4676. This is one boat.
function barge() {
  const hull = [
    [-277, -32], [-249, -28], [-207, -5], [-113, 3], [83, 3], [177, -1], [219, -17],
    [251, -55], [267, -52], [250, -21], [213, 29], [159, 55], [-181, 55], [-232, 32],
  ];
  const trim = [[-253, -15], [-198, 6], [-130, 12], [87, 12], [185, 7], [236, -15]];
  // The bower of silk on the king’s approach supplies the fan of colours.
  const apex = [93, -176], canopy = arc(93, -138, 110, 38, 180, 360, 24);
  const costume = (x, pose, hat, tint, more) => person(x, 6, { scale: 7, pose, hat, tint, ...more });
  return group(
    shape(box(146, -152, 5, 163), "metal", gold),
    shape(canopy, "roof", violet),
    times(8, i => shape([apex, [i * 27.5 - 17, -138], [(i + 1) * 27.5 - 17, -138]],
      "roof", [red, gold, violet, ivory][i % 4])),
    shape(ring(93, -180, 6), "metal", gold),
    times(8, i => shape(arc(i * 27.5 - 3.25, -138, 13.75, 8, 0, 180, 8), "metal", gold)),
    costume(-164, "sit", "cap", blue),
    costume(-52, "point", "plume", red, { hatTint: blue }),
    costume(82, "stand", "crown", violet, { flip: true, dress: "robe", skin: "#925e3c" }),
    shape(hull, "roof", blue),
    shape(ribbon(trim, 8, 5), "metal", gold),
    shape([[-219, 14], [-148, 23], [156, 23], [211, 13], [169, 42], [-171, 42]], "roof", red),
    times(12, i => {
      const x = -162 + 29 * i;
      return shape([[x - 9, 32], [x, 25], [x + 9, 32], [x, 39]], "metal", gold);
    }),
    times(2, i => place(group(
      shape([[-2,-10], [2,-10], [43,46], [57,53], [68,71], [57,75], [39,51]], "masonry", "#b8824a"),
      shape(ring(7, 1, 5), "metal", gold)), -178 + i * 51, -10)),
    line(smooth([[246, -11], [261, 18], [272, 68], [275, 110]]), 2.5, "cable"),
    shape(ring(275, 116, 7), "metal", gold),
    line([[275, 120], [275, 158]], 5),
    line([[258, 129], [292, 129]], 3),
    line([[250, 139], [255, 151], [275, 158], [295, 151], [300, 139]], 4),
    times(4, j => line(smooth(times(26, i => [-305 + 24*i + 10*j, 61 + 9*j + Math.sin(i*1.6 + j)*3]), 11), 1.9, "canal")),
    times(2, j => line(smooth(times(15, i => [-147 + 24*i, 103 + 10*j + Math.sin(i*1.6 + j)*3]), 11), 1, "canal", 1.4)));
}

// Natural Earth 5.1.2. Degrees from kit/map.trace(ne_10m_land,
// [33,-17,45,1],{reach:.025,islands:.001}).land. The coordinates are
// public-domain coast geometry, independent of the illustrated course.
const shore =
[
  [
    [45,-17], [44.23,-17], [44.43,-16.7], [44.41,-16.57], [44.46,-16.49], [44.4,-16.34], [44.45,-16.19],
    [44.79,-16.19], [44.85,-16.23], [45,-16.14]
  ],
  [
    [40.47,-11.45], [40.43,-11.65], [40.48,-11.82], [40.52,-11.84], [40.49,-11.9], [40.54,-12.01], [40.5,-12.13],
    [40.52,-12.2], [40.45,-12.26], [40.51,-12.3], [40.51,-12.38], [40.56,-12.39], [40.48,-12.5], [40.56,-12.53],
    [40.56,-12.61], [40.62,-12.65], [40.57,-12.65], [40.58,-12.71], [40.65,-12.76], [40.63,-12.79], [40.57,-12.78],
    [40.53,-12.81], [40.55,-12.85], [40.52,-12.91], [40.48,-12.88], [40.41,-12.94], [40.48,-13.02], [40.5,-12.95],
    [40.6,-12.98], [40.57,-13.24], [40.53,-13.3], [40.57,-13.28], [40.59,-13.36], [40.53,-13.51], [40.6,-13.57],
    [40.54,-13.64], [40.65,-14.03], [40.6,-14.09], [40.62,-14.13], [40.54,-14.16], [40.55,-14.23], [40.59,-14.21],
    [40.59,-14.26], [40.65,-14.2], [40.72,-14.2], [40.73,-14.34], [40.68,-14.37], [40.64,-14.34], [40.63,-14.57],
    [40.7,-14.43], [40.77,-14.4], [40.83,-14.43], [40.83,-14.49], [40.76,-14.53], [40.83,-14.54], [40.84,-14.79],
    [40.71,-14.9], [40.64,-14.85], [40.67,-14.92], [40.75,-14.92], [40.77,-15], [40.67,-14.98], [40.71,-15.07],
    [40.53,-15.13], [40.51,-15.18], [40.58,-15.2], [40.64,-15.16], [40.68,-15.23], [40.58,-15.49], [40.5,-15.53],
    [40.36,-15.71], [40.06,-15.99], [40.13,-15.99], [39.99,-16.22], [39.78,-16.3], [39.86,-16.43], [39.79,-16.46],
    [39.75,-16.44], [39.77,-16.46], [39.68,-16.55], [39.13,-16.87], [39.08,-16.92], [39.12,-16.92], [39.1,-16.97],
    [39.04,-17], [33,-17], [33,1], [43.91,1], [43.78,0.92], [43.47,0.62], [42.58,-0.3], [42.48,-0.47],
    [42.41,-0.49], [42.19,-0.78], [42.06,-0.84], [42.08,-0.86], [42.02,-0.97], [41.97,-1], [41.95,-0.89],
    [41.97,-1.02], [41.89,-1.21], [41.83,-1.17], [41.84,-1.26], [41.65,-1.57], [41.42,-1.85], [41.28,-1.97],
    [41.22,-1.92], [41.19,-1.99], [41.11,-1.98], [41.03,-2.04], [40.98,-2], [41.01,-1.9], [40.95,-2.07],
    [40.86,-1.96], [40.91,-2.19], [40.98,-2.24], [40.97,-2.28], [40.92,-2.31], [40.95,-2.29], [40.86,-2.23],
    [40.77,-2.28], [40.82,-2.4], [40.65,-2.54], [40.49,-2.53], [40.23,-2.67], [40.17,-2.76], [40.16,-2.93],
    [40.19,-2.99], [40.23,-2.98], [40.16,-3.07], [40.12,-3.27], [40.03,-3.33], [39.97,-3.38], [39.99,-3.31],
    [39.97,-3.32], [39.88,-3.61], [39.78,-3.57], [39.8,-3.63], [39.86,-3.63], [39.87,-3.69], [39.79,-3.92],
    [39.73,-3.95], [39.71,-3.9], [39.68,-3.92], [39.74,-3.99], [39.69,-4.05], [39.66,-3.97], [39.61,-3.97],
    [39.64,-4.02], [39.56,-4.04], [39.57,-4.08], [39.65,-4.07], [39.67,-4.11], [39.45,-4.58], [39.44,-4.52],
    [39.39,-4.57], [39.4,-4.63], [39.3,-4.59], [39.19,-4.68], [39.22,-4.75], [39.17,-4.78], [39.22,-4.8],
    [39.21,-4.86], [39.16,-4.94], [39.16,-4.85], [39.11,-4.92], [39.13,-5.01], [39.08,-5.06], [39.13,-5.05],
    [39.14,-5.1], [39.04,-5.23], [39.08,-5.23], [38.98,-5.42], [38.99,-5.5], [38.89,-5.64], [38.78,-6.05],
    [38.86,-6.16], [38.85,-6.35], [38.92,-6.44], [39.04,-6.47], [39.21,-6.64], [39.25,-6.73], [39.28,-6.73],
    [39.28,-6.83], [39.46,-6.86], [39.55,-7], [39.55,-7.12], [39.5,-7.18], [39.48,-7.15], [39.44,-7.18],
    [39.37,-7.31], [39.33,-7.31], [39.35,-7.37], [39.29,-7.49], [39.3,-7.75], [39.25,-7.82], [39.33,-7.73],
    [39.34,-7.78], [39.44,-7.82], [39.42,-7.9], [39.46,-7.98], [39.34,-8.21], [39.35,-8.28], [39.29,-8.27],
    [39.28,-8.31], [39.3,-8.51], [39.36,-8.59], [39.35,-8.71], [39.44,-8.76], [39.55,-8.92], [39.45,-8.86],
    [39.39,-8.9], [39.46,-8.9], [39.45,-8.93], [39.49,-8.94], [39.5,-9.12], [39.57,-9.09], [39.64,-9.19],
    [39.64,-9.37], [39.57,-9.4], [39.57,-9.45], [39.65,-9.44], [39.74,-9.67], [39.7,-9.74], [39.75,-9.75],
    [39.81,-9.85], [39.75,-9.88], [39.79,-9.92], [39.71,-9.95], [39.69,-10.04], [39.76,-9.98], [39.83,-9.99],
    [39.91,-10.03], [39.99,-10.22], [39.99,-10.13], [40.02,-10.13], [40.13,-10.17], [40.12,-10.27], [40.17,-10.26],
    [40.23,-10.3], [40.27,-10.27], [40.2,-10.24], [40.23,-10.2], [40.35,-10.36], [40.42,-10.36], [40.39,-10.31],
    [40.43,-10.3], [40.44,-10.47], [40.53,-10.49], [40.51,-10.57], [40.65,-10.69], [40.57,-10.7], [40.49,-10.76],
    [40.49,-10.8], [40.51,-10.77], [40.62,-10.84], [40.5,-10.96], [40.51,-11.04], [40.57,-11.01], [40.51,-11.19],
    [40.4,-11.31], [40.35,-11.32], [40.47,-11.39]
  ],
  [[39.91,-16.28], [39.95,-16.3], [39.88,-16.42], [39.83,-16.39], [39.82,-16.32]],
  [[39.74,-7.99], [39.8,-8.01], [39.72,-8.09], [39.7,-8.05]],
  [[43.79,-12.31], [43.84,-12.37], [43.68,-12.36], [43.66,-12.32], [43.64,-12.24]],
  [
    [44.53,-12.23], [44.51,-12.38], [44.39,-12.25], [44.22,-12.17], [44.28,-12.18], [44.37,-12.18], [44.41,-12.09],
    [44.47,-12.06]
  ],
  [
    [39.9,-7.64], [39.89,-7.75], [39.82,-7.91], [39.75,-7.92], [39.67,-7.99], [39.59,-7.95], [39.63,-7.92],
    [39.7,-7.82], [39.81,-7.79], [39.77,-7.78], [39.84,-7.74]
  ],
  [[41.05,-2.05], [41.12,-2.05], [41.16,-2.09], [41.05,-2.13], [40.99,-2.15], [41.01,-2.2], [40.96,-2.15]],
  [
    [43.47,-11.82], [43.5,-11.88], [43.44,-11.93], [43.27,-11.83], [43.22,-11.7], [43.25,-11.44], [43.28,-11.38],
    [43.37,-11.37], [43.38,-11.61]
  ],
  [
    [39.54,-6.32], [39.57,-6.42], [39.51,-6.46], [39.44,-6.42], [39.42,-6.3], [39.4,-6.37], [39.3,-6.24],
    [39.28,-6.31], [39.21,-6.24], [39.18,-6.16], [39.21,-6.11], [39.2,-5.9], [39.21,-5.92], [39.28,-5.84],
    [39.31,-5.72], [39.37,-5.97], [39.43,-6.05], [39.42,-6.19], [39.5,-6.2], [39.5,-6.12]
  ],
  [
    [39.64,-5.41], [39.65,-5.34], [39.7,-5.34], [39.66,-5.29], [39.78,-5.24], [39.65,-5.19], [39.75,-5.21],
    [39.69,-5.14], [39.73,-5.08], [39.68,-5.04], [39.68,-4.99], [39.72,-4.98], [39.68,-4.95], [39.7,-4.91],
    [39.82,-4.99], [39.87,-4.91], [39.88,-4.99], [39.83,-5.1], [39.84,-5.14], [39.86,-5.11], [39.86,-5.25],
    [39.75,-5.44]
  ],
  [[39.56,-9.03], [39.61,-9.06], [39.59,-9.08]]
];

function map() {
  const frame = { kind: "mercator", kx: 55, ky: 55, offset: [-1850, 36] };
  const at = (lon, lat) => project(frame, {lon, lat}).map(round);
  const sources = [english, "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_land.geojson",
    "https://whc.unesco.org/en/list/144/maps", "https://whc.unesco.org/document/224851#page=12",
    "https://museums.or.ke/the-portuguese-chapel/"];
  const anchors = {}, settlements = {}, controls = [], credit = {};
  for (const id of ["mozambique", "mombasa", "malindi"]) {
    const {form, lon, lat, url} = gazetteer.find(p => p.id === id);
    anchors[form] = at(lon, lat);
    controls.push({id, lon, lat, at: anchors[form]});
    credit[form] = sources.push(url) - 1;
    settlements[form] = {at: anchors[form], major: true, offset: [-21, 4], kind: "port"};
  }
  // UNESCO 144-001 is a point on the island. It does not locate any ship.
  const lon = 39 + 31/60 + 22/3600, lat = -8 - 57/60 - 28/3600;
  anchors.Quiloa = at(lon, lat);
  controls.push({id: "quiloa", lon, lat, at: anchors.Quiloa});
  const fit = fitProjection({kind: frame.kind, controls, barAtLatitude: -9, scale: {distance: 200, units: "km"}});
  assert.ok(fit.maxResidual < .1 && !fit.inversions.length);
  const coast = shores({at, box: [0, 0, 580, 960]}, shore);
  const [qx, qy] = anchors.Quiloa;
  const turn = [qx + 89, qy + 54];
  const passages = [
    {from: "Mozambique", to: "Mombas", directed: true, mode: "sea",
      via: [[444,837],[466,740],[464,654],turn,[391,520],[423,452],[407,368],[384,318]]},
    {from: "Mombas", to: "Melinda", directed: true, mode: "sea", via: [[367,251],[378,231]]},
  ];
  const roads = passages.map(p => ({kind:"sealane", points:[anchors[p.from], ...p.via, anchors[p.to]]}));
  const spur = times(6, i => line([i / 7, (i + .56) / 7].map(t =>
    [turn[0] + (qx-turn[0])*t, turn[1] + (qy-turn[1])*t]), 3, "wall"));
  const titles = {
    "East Africa": [145, 384, 0, 22, "region"],
    "Quiloa": [235, qy-5, 0, 26, "warning"],
    "A missed turn": [191, qy+29, 0, 19, "plain"],
    "I · 3743–3775": [191, qy+55, 0, 16, "plain"],
    "I · 3384–3389": [257, 903, 0, 17, "plain"],
    "I · 3797–3804": [228, 291, 0, 17, "plain"],
    "II · 4431–4434": [132, 216, 0, 17, "plain"],
    "The fleet sails north": [167, 705, 0, 22, "plain"],
    "Dashes lead to Quiloa": [167, 738, 0, 17, "warning"],
    "The king listens at Melinda": [989, 70, 0, 33, "plain"],
    "Vasco’s barge · II, 4629–4631 and 4674–4685": [989, 102, 0, 18, "plain"],
    "“What danger threaten’d at Quiloa’s isle,": [990, 501, 0, 26, "warning"],
    "Mozambique’s treason, and Mombassa’s guile”": [990, 540, 0, 26, "warning"],
    "Mickle · V, 7629–7630": [1055, 577, 0, 18, "plain"],
    "Quiloa comes first": [1100, 651, 0, 28, "plain"],
    "Venus drives the ships past": [1100, 686, 0, 20, "warning"],
    "Mozambique comes second": [1100, 754, 0, 28, "plain"],
    "The pilot had come aboard here": [1100, 789, 0, 20, "warning"],
    "Mombas becomes Mombassa": [1100, 857, 0, 28, "plain"],
    "The heralds had trusted a false priest": [1100, 892, 0, 20, "warning"],
  };
  // The three fine, unarrowed lines read from the coast to the words.
  // Each leaves the blue course at the latitude of the corresponding danger.
  function echo(start, middle, y, tint, sides) {
    const end = [855, y];
    const knot = ([x,yy], r) => shape(ring(x,yy,r,r,sides), "roof", tint);
    return group(shape(ribbon(smooth([start,...middle,end],20), 2, 3), "roof", tint),
      knot(start, 6), knot(end, 12), knot(end, 4));
  }
  const scene = group(
    roads.map(road => shape(ribbon(smooth(road.points, 12), 6, 5), "roof", blue)),
    shape([[450,718],[466,685],[478,718],[465,711]],"roof",blue),
    shape([[404,410],[414,376],[430,408],[417,402]],"roof",blue),
    spur, shape(ring(qx,qy,9,9,4), "interior", ivory),
    echo([qx+14,qy], [[506,538],[663,620]], 657, gold, 4),
    echo([410,873], [[577,858],[726,790]], 760, red, 16),
    echo([367,269], [[550,338],[622,567],[709,803]], 863, violet, 3),
    place(barge(), 988, 318),
    line([[765,603],[1310,603]], 1.2, "guide"));
  const link = (id,label) => ({hash:"#lusiads-timeline?event="+id,label});
  const visits = [
    {id:"fleet/pilot",place:"Mozambique",label:"A pilot for India",locator:"I · 3339–3350, 3384–3389, 3712–3726",
      refs:[0,credit.Mozambique],links:[link("harbour","The first offer"),link("again-mozambique","The second name")],
      note:"The newcomers name their home port and offer a pilot. As Vasco takes the pilot’s hand, the narrator reveals the orders he carries. He is to steer the ships to destruction."},
    {id:"fleet/bar",place:"Mombas",label:"Beyond Quiloa",locator:"I · 3743–3789, 3797–3804 · II · 3949–3988, 4023–4042",
      refs:[0,2,3,credit.Mombas],links:[link("miss","The missed island"),link("mombas","Town and island")],
      note:"Venus blows the fleet past Quiloa, the island of Kilwa Kisiwani. At Mombas the heralds go ashore and mistake Bacchus for a priest. The ship draws back from the bar."},
    {id:"fleet/listener",place:"Melinda",label:"The king listens",locator:"II · 4406–4434, 4571–4614, 4629–4631, 4674–4685 · V · 7629–7641",
      refs:[0,4,credit.Melinda],links:[link("again-quiloa","Quiloa first"),link("again-mozambique","Mozambique second"),
        link("again-mombas","Mombassa last"),{hash:"#lusiads-itinerary?item=question",label:"At anchor"}],
      note:"The king joins Vasco on his barge. The boatmen rest their oars. Vasco says the king has heard about all three dangers already. In two lines he reverses the first two names."},
  ];
  return {
    name:"Three dangers in two lines", anchors, sources, scene, land:{coast,roads}, passages,
    geography:{chart:"land",cartouche:[209,56],compass:[484,124],climate:"none",panels:{x:[580]},
      scale:{...fit.scale,label:"200 km at 9° S",width:round(fit.scale.width)}},
    places:{settlements,titles,regions:{"The passage north":[0,0,580,960],"Vasco’s couplet":[580,0,820,960]}},
    note:"Read up the coast along the heavy stroke. Dashes point to the island the storm keeps the ships from reaching. Follow the fine lines across to Vasco’s words in Book V. The king has boarded Vasco’s barge. The drawing borrows his canopy and the colours of the meeting from II, 4571–4614. Only the coast at left has a scale. Natural Earth shores and GeoNames town centres (CC BY 4.0) orient the passage. UNESCO’s point for Kilwa Kisiwani marks Quiloa. The sailing bends and the barge are schematic.",
    books:[{title,sources,limits:"Mickle, Books I–II and V. Physical line numbers count from the Gutenberg 32528 header. Mombas and Mombassa refer to the same encounter. The ports stand for approaches and anchorages off the modern towns.",
      routes:[{name:"Vasco’s fleet",major:true,stops:visits.map(v=>v.place),visits,refs:sources.map((_,i)=>i),
        note:"From Mozambique to Mombas in Book I, then on to Melinda in II. The finer lines trace the couplet in V. Only in VI, 7800–7818, do the ships leave Melinda for India."}]}],
  };
}

function write(id, make) {
  const target = process.argv[2];
  if (target && path.basename(target) !== id) return;
  const dir = target || path.resolve(__dirname, "../../data", id);
  const {anchors, ...sheet} = make();
  const {spec} = writeSheet(dir, {...common, id, ...sheet});
  if (anchors) {
    // Let the kit check pairs first, then give the reader named vertices.
    const names = new Map(Object.entries(anchors).map(([k,v]) => [v,k]));
    writeJSON(spec, {...JSON.parse(fs.readFileSync(spec, "utf8")), anchors});
    for (const p of Object.values(sheet.places.settlements)) p.at = names.get(p.at);
    for (const road of sheet.land.roads) road.points = road.points.map(p => names.get(p) || p);
    writeJSON(path.join(dir,"places.json"),sheet.places);
    writeJSON(path.join(dir,"land.json"),sheet.land);
  }
  const [world] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  console.log(id,bytes,plateLimit(world));
  assert.ok(bytes < plateLimit(world));
}
write(companion, map);

function timeline() {
  const sources = [english, pt + "VIII", pt + "IX"];
  const events = [];
  const mark = (id, t, name, evidence, narrativeRole = "main", major) => {
    const order = events.length + 1;
    events.push({id, t, order, readingOrder:order, name, track:"voyage", segment:"story", orderSegment:"telling",
      narrativeRole, kind:major ? "revelation" : "milestone", major, date:"Book " + evidence.locator.split(" ")[0], ...evidence});
  };
  // Repeating a vertical rank brings the same episode into view again.
  // The three words are separate selections even where they share a line.
  mark("harbour",6,"Mozambique",source("harbour","Traders call Mozambique their home port. They promise a guide to India."),"main",true);
  mark("miss",7,"Past Quiloa",cite("I · 3743–3775","The pilot claims Christians live on the island. Vasco asks him to turn. Venus sends a storm that carries the ships past."),"main",true);
  mark("mombas",8,"Mombas",cite("I · 3797–3804 · II · 3949–3988, 4023–4042","Town and island share a name. Two heralds trust a priest who is really Bacchus. The nymphs push the flagship back."),"main",true);
  mark("anchor",9,"Melinda",cite("II · 4406–4434","The sun rises in Taurus. The sailors see the coast and drop anchor."),"main",true);
  mark("reply",10,"The king asks",cite("II · 4674–4693 · III · 4774–4789","The king asks about Vasco’s country and the dangers of the voyage. Vasco wonders how he can speak of his people without seeming to boast."));
  mark("ourique",1,"Ourique",source("ourique","The captain begins with the past of his country. He takes his listeners to a battle at Ourique."),"flashback");
  mark("commission",2,"The commission",source("commission","The monarch asks Vasco to lead the voyage that has brought him to Melinda."),"flashback");
  mark("departure",3,"The Tagus fades",source("departure","The sun is in Leo. We hear of the departure only after we have seen the fleet at Melinda under Taurus."),"flashback");
  mark("spirit",4,"Cape of Tempests",source("spirit","The giant identifies himself with the cape. He soon tells a story of his own inside Vasco’s account (7356–7376)."),"flashback");
  mark("river",5,"Good signs",cite("V · 7583–7609, 7625–7628","Fernando hears of ships trading with India. The men name the river for this good news. Disease strikes as they clean the keels."),"flashback");
  mark("again-quiloa",7,"Quiloa named first",cite("V · 7629","In line 7629 Vasco reaches back to the island he missed. The pilot came aboard at Mozambique, which Vasco has yet to name."),"recap",true);
  mark("again-mozambique",6,"Then Mozambique",cite("V · 7630","The first half of the line names the port where the pilot joined the fleet. Listen for the backward step from Quiloa."),"recap",true);
  mark("again-mombas",8,"Last · Mombassa",cite("V · 7630","Vasco closes the line with Mombassa. The extra syllable gives the place called Mombas in Book I a new sound."),"recap",true);
  mark("catchup",11,"The listener",source("catchup","Vasco says that the king already knows these dangers. He can turn straight to the welcome he received in this very port."),"main",true);
  mark("parting",12,"Pilots aboard",source("parting","With pilots from Melinda aboard, the fleet now leaves its host and sails east."));
  mark("india",13,"Land in sight",source("india","The lookout calls out. The pilot recognises India before local boats direct the ships to port."));
  mark("calicut",14,"Calicut",source("calicut","The towers come into view. Local boats guide the fleet to the port that the lookout’s cry anticipated."));
  mark("detention",15,"A captive",cite("VIII · 10134–10139 · Portuguese VIII.93–96","Mickle leaves Vasco under guard as night falls. In Portuguese, the Catual releases him when the goods arrive with Álvaro and Diogo.",[0,1]));
  mark("release",16,"The standard",cite("IX · 10463–10476, note 550 · Portuguese IX.8–14","In Mickle, Vasco’s flag flies above the palace and he returns to his ships. In Portuguese he is aboard before he hears the factors have been seized. He detains gem merchants in reprisal.",[0,2]),"main",true);
  mark("island",17,"A floating island",source("island","Venus fixes the floating island in place. The fleet sails into its bay. The poem gives it no lasting position."));
  mark("ascent",18,"On the summit",cite("X · 12155–12177, 12340–12359","Suez, Jidda and Aden appear on the globe. The company sees them from the summit of the island."));
  mark("return",19,"Home by the Tagus",source("return","The goddess bids the company sail. The Tagus receives the fleet at the end of the poem."),"main",true);
  const tick = (t,label,segment = "story") => ({t, label, segment, major:true});
  const links = [
    ["miss","again-quiloa","Quiloa","I · 3743–3775 · V · 7629","A place the ships sailed past comes first in the telling."],
    ["harbour","again-mozambique","Mozambique","I · 3384–3389, 3712–3726 · V · 7630","The first danger of the three slips to second place."],
    ["mombas","again-mombas","Mombassa","I · 3797–3804 · II · 3949–3988 · V · 7630","The last danger keeps its place under a longer name."],
  ].map(([from,to,label,locator,note]) => ({from,to,label,kind:"convergence",...cite(locator,note)}));
  return {
    name:"Where the tale catches up",sources,
    note:"Read across Mickle’s ten books and up through the events Vasco recalls. Find the little dip in Book V. Quiloa comes before Mozambique as he speaks. The fleet remains at Melinda until Book VI.",
    geography:{chart:"timeline",archetype:"warp",calendar:"Mickle’s ten books · Scenes in order",cartouche:[303,51],
      chronology:{
        basis:"The king asks for the voyage in II, 4674–4693. Vasco recalls Ourique in III, his commission in IV and the departure in V. The dangers in V, 7629–7630 repeat three episodes from I–II.",
        uncertainty:"The steps mark selected scenes. They give no duration. The standard marks Mickle’s release scene (IX, 10463–10476). In Portuguese VIII.93–96 and IX.8–14 Vasco goes free before his factors are detained.",
        travel:"The ships leave Melinda in VI, 7800–7818. The lookout’s cry comes before the approach to Calicut in VII. The ports on the globe in X belong to a vision.", refs:[0,1,2]},
      warp:{mode:"narrative",readingScale:{unit:"passage",segments:[{id:"telling",t0:0,t1:events.length+1}]},
        storyScale:{unit:"scene",segments:[{id:"story",t0:0,t1:20}]},storyLabel:"Order of events",
        storyTicks:[tick(1,"Ourique"),tick(3,"Tagus"),tick(6,"Mozambique"),tick(7,"Quiloa"),tick(8,"Mombas"),
          tick(10,"Melinda"),tick(14,"Calicut"),tick(17,"Island"),tick(19,"Home")]},
      axis:{label:"Books in reading order",ticks:[2,4,6,7,11,15.5,17,18,19.5,21.5].map((t,i)=>tick(t,roman[i+1],"telling"))},
      tracks:[{id:"voyage",label:"The voyage",tint:blue,kind:"thread"}],events,links,
      annotations:[
        {at:[231,138],width:347,title:"Whose story?",text:"The king asks about the dangers of the passage. Vasco answers with the history of his country before he comes to his own departure."},
        {at:[665,138],width:310,title:"Two lines at anchor",text:"Look down from Quiloa to Mozambique, then up to Mombassa. The first two names have traded places. The third keeps its place."},
        {at:[298,301],width:351,title:"Leo before Taurus",text:"The sun rises in Taurus when the fleet sees Melinda in II. Leo appears three books later, but it belongs to the earlier day when Vasco sailed from the Tagus."},
        {at:[1028,545],width:309,title:"A different release",text:"In Mickle, Vasco returns under his flag. In Portuguese VIII.94–96 the goods buy his freedom. The factors are still ashore."},
        {at:[1028,684],width:309,title:"A view from the island",text:"In X, 12340–12359, whole coasts pass before the sailors’ eyes. They stand on the summit looking at the globe. They have yet to leave for home."},
      ]},
    books:[{title,sources,limits:"Mickle’s English verse supplies the sequence and the physical line numbers. Portuguese stanza numbers mark a comparison at Calicut. The curve follows the telling through each change of scene.",
      routes:[{name:"Vasco’s account",stops:events.map(e=>e.name),major:true,refs:[0,1,2],
        note:"The two appearances of each danger occupy one height. At Melinda the listener’s question in II and Vasco’s thanks in V enclose a national history and the earlier voyage."}]}],
  };
}
write(companion + "-timeline", timeline);

function itinerary() {
  const sources = [english], name = "Who goes ashore?";
  const stations = [
    ["port","Mozambique","The pilot’s home"],
    ["isle","Quiloa","An island missed"],
    ["bay","Mombas","In the roadstead"],
    ["city","The shrine","On shore at Mombas"],
    ["bar","The bar","A ship recoils"],
    ["host","Melinda","The fleet at anchor"],
    ["boat","Vasco’s barge","A king comes aboard"],
    ["ocean","Indian Ocean","Pilots from Melinda"],
  ].map(([id,name,sublabel],i) => ({id,name,sublabel,row:i+1}));
  const panels = [
    ["approach","I–II · The pilot","step"],["dark","Mombas","night"],["coast","II · North","step"],
    ["lights","Melinda","night"],["words","II–VI · The king listens","step"],
  ].map(([id,label,unit]) => ({id,label,unit}));
  const samples = [];
  function step(which, stationId, id, position, label, kind, evidence, travelerId = "fleet") {
    const {row,name:place} = stations.find(s => s.id === stationId);
    const {unit,label:clock,id:panelId} = panels[which];
    samples.push({id,place,row,stationId,order:samples.length+1,travelerId,clock,panelId,unit,kind,label,position,
      ...(kind === "dwell" && {end:1}),evidence:"primary",...evidence});
  }
  step(0,"port","offer",1,"A pilot","stop",source("harbour","The traders name their port and promise Vasco a guide."));
  step(0,"port","sail",2,"Weigh anchor","departure",cite("I · 3712–3726","Vasco accepts the regent’s pilot and sets sail."));
  step(0,"isle","swerve",3,"Beyond reach","sighting",cite("I · 3743–3775","The pilot points to an island like a cloud. Vasco orders a change of course. Venus sends a storm that takes the ships past Quiloa."));
  step(0,"bay","road",4,"At anchor","arrival",cite("I · 3784–3804","The fleet anchors in the roadstead. The narrator supplies the name Mombas."));
  step(0,"bay","evening",5,"Wait for light","stop",source("evening","Vasco cannot see the rocks in the evening light. He defers the approach until morning."));
  step(0,"bay","heralds",6,"Two sent","departure",cite("II · 3933–3948","Vasco sends two men to inspect the city. They carry gifts for the king."),"scouts");
  step(1,"bay","offshore",0,"Offshore","dwell",cite("II · 3902–3911, 3971–3988","The fleet waits through the night. The heralds come back aboard at sunrise. This is one night within the stay at Mombas."));
  step(1,"city","shrine",0,"Till dawn","dwell",cite("II · 3933–3977","The two heralds leave the ships in the evening and stay ashore until dawn. Bacchus poses as a priest. Count the night they pass ashore, with no estimate of hours."),"scouts");
  step(2,"bay","news",1,"Back aboard","arrival",source("report","The heralds praise their reception and say they have seen familiar rites. Vasco trusts them."),"scouts");
  step(2,"bar","recoil",2,"Driven back","elapsed",source("bar","Venus and the nymphs press against the prow and turn the flagship away from danger."));
  step(2,"bay","away",3,"Night alarm","departure",cite("II · 4070–4074, 4352–4378","Vasco drops anchor again. Later he wakes from his dream and orders sail. As the anchors rise, the sailors discover swimmers cutting their cables."));
  step(2,"host","welcome",4,"Welcome","arrival",cite("II · 4406–4434","The fleet reaches Melinda at dawn and anchors off the cheering crowd."));
  step(3,"host","fire",0,"Fireworks","dwell",cite("II · 4537–4564","Sea and shore answer one another with fireworks from evening until the morning star appears. This single night of celebration comes before the king’s visit."));
  step(4,"host","waiting",1,"The fleet","stop",cite("II · 4595–4602, 4668–4676","Vasco leaves his ships by barge. The fleet stays at anchor during the meeting."));
  step(4,"boat","question",2,"The king asks","stop",cite("II · 4629–4631, 4674–4693","The king boards Vasco’s barge. Once the barges moor, he asks his guest to tell him how he came here."),"voice");
  step(4,"isle","first",3,"Quiloa","report",cite("V · 7629","The captain recalls the island the pilot meant to reach. He is still with the king at Melinda."),"voice");
  step(4,"port","second",4,"Mozambique","report",cite("V · 7630","The pilot’s home port comes second when Vasco lists the dangers."),"voice");
  step(4,"bay","third",5,"Mombassa","report",cite("V · 7630","The end of this line recalls Mombas. Only the two heralds went to the shrine."),"voice");
  step(4,"boat","thanks",6,"His thanks","report",cite("V · 7631–7641","The king has already heard of these dangers. Vasco turns to the relief the king gave his sick and weary men."),"voice");
  step(4,"host","leave",7,"Farewell","departure",source("parting","Vasco renews his friendship with the king. The pilots from Melinda are aboard."));
  step(4,"ocean","east",8,"Eastward","elapsed",cite("VI · 7813–7818","The pilot steers towards sunrise and takes the fleet out into the open ocean."));
  const captions = {
    port:"I · 3384–3389, 3712–3726. The pilot’s home comes first on the voyage and second in the couplet (V · 7630).",
    isle:"I · 3743–3775. The pilot points it out. The storm drives the ships past. Vasco remembers the danger first (V · 7629).",
    bay:"I · 3784–3804 and II · 3902–3948. The fleet anchors. In the gathering dark the captain sends two men ashore.",
    host:"II · 4431–4459, 4537–4564. The king and the fleet exchange gifts and celebrate into the night. The pilots embark before the ships leave in VI · 7800–7818.",
    boat:"II · 4629–4631, 4674–4693. The king joins Vasco and asks about the voyage. Vasco returns to this very encounter in V · 7631–7641.",
  };
  for (const station of stations) {
    const call = samples.find(s => s.stationId === station.id);
    station.note = captions[station.id] || call.locator + " · " + call.note;
  }
  // Identify the names as speech even on the leg hit targets.
  const reports = samples.filter(s=>s.travelerId === "voice");
  const legs = reports.slice(1).map((s,i) => ({from:reports[i].id,to:s.id,dashed:true,label:"Vasco speaks at Melinda",
    ...cite(s.locator,s.note)}));
  return {
    name, sources,
    note:"At Mombas, follow the two heralds inland while the fleet waits. At Melinda the king comes out to the ships. The next three names take Vasco’s listeners back along the coast while the ships stay put.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"The Lusiads · East Africa",
      edition:"Mickle · Gutenberg 32528",subtitle:"Heralds ashore, a king aboard",
      spec:{title:name,work:title,ordinate:"stop-sequence",stations,panels,samples,legs,
        travelers:[
          {id:"fleet",name:"The fleet",color:blue,note:"The fleet waits while the heralds go ashore and again as Vasco tells his story."},
          {id:"scouts",name:"Two heralds",color:red,note:"Vasco sends two men ashore and hears their report next morning (II, 3933–3988)."},
          {id:"voice",name:"Vasco’s words",color:violet,note:"Follow the three names in V, 7629–7630. The captain speaks to the king at Melinda."},
        ],
        colophon:"The two bars at Mombas share one night. The fireworks mark another, at Melinda.",
        notes:["Steps follow the telling. Each night runs from evening to dawn within a longer stay.",
          "The dotted line joins names spoken in the barge. The fleet sails again in VI."]}},
    books:[{title,sources,routes:[],limits:"Books I–II, V and VI in Mickle’s translation. The bars count nights within the stays. Their widths give no total for either port. The names in the couplet mark speech alone."}],
  };
}
write(companion + "-itinerary", itinerary);
