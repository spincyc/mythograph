// node tools/generators/kebra-nagast.js [data/kebra-nagast[-land|-timeline]]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { group, line, place, ring, round, shape, smooth, times } = require("../kit/shapes");
const { altar, candle, cart, rider, throne } = require("../kit/figures");
const { shores, streams } = require("../kit/map");
const { fitProjection, project } = require("../fit-projection");
const { writeJSON, writeSheet } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const companion = "kebra-nagast", title = "Kebra Nagast";
const plate = require("../../data/plates/sacred.json")[companion];
const locations = require("../../data/volume-locations.json");
const common = { title, companion, category: "Classical & mythic",
  author: "Ethiopian Solomonic tradition", preview: [0, 0, 1400, 960] };

// The transcription has eight front-matter files before chapter 1.
// File 126 is the unnumbered colophon, after the 117 chapters.
const chapterURL = Object.fromEntries(times(118, i =>
  [i+1,"https://sacred.plzhalp.us/afr/kn/kn"+String(i+9).padStart(3,"0")+".htm"]));
for (const [where, , , source] of plate.events) chapterURL[where.slice(4)] = plate.sources[source - 1][1];
function reading(chapters) {
  const sources = chapters.map(ch => chapterURL[ch]);
  function claim(ch, note) {
    const numbers = [ch].flat();
    const refs = numbers.map(n => sources.indexOf(chapterURL[n]));
    assert.ok(refs.every(i => i >= 0));
    return { locator: (numbers.length > 1 ? "Chs. " : "Ch. ") + numbers.join(", "), refs, note };
  }
  const books = (limits, routes = []) => [{ title, sources, limits, routes }];
  return { sources, claim, books };
}

function board() {
  const { sources, claim, books } = reading([36, 39, 45, 48, 51, 52, 53, 56]);
  const spec = [];
  const detail = (id, name, chapter, note) => ({ id, name, books: [title], ...claim(chapter, note) });
  const text = (x, y, text, size, style = "label", tint) =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight, tint, line) => spec.push({ mark: "rule", points, weight, tint, line });
  const link = (from, to, tint, more) => spec.push({ mark: "link", from, to, tint, ...more });
  const ink = (points, tint = "ink", weight = 1, fill, more) =>
    spec.push({ mark: "shape", points: points.map(p => p.map(round)), tint, weight, fill, ...more });
  const closed = p => [...p, p[0]];
  const oval = (x, y, r, h = r) => closed(ring(x, y, r, h, 28));
  const diamond = (x, y, r) => [[x-r,y],[x,y-r],[x+r,y],[x,y+r],[x-r,y]];
  const eye = (x, y, tint, info) => {
    const lid = times(25, i => [x-55+i*110/24, y-23*Math.sin(i*Math.PI/24)]);
    ink(closed([...lid, ...lid.slice().reverse().map(([u,v]) => [u,2*y-v])]), tint, 3, "paper", info);
    ink(oval(x, y, 22), tint, 2, tint);
    ink(oval(x, y, 10), tint, 8, tint);
    ink(oval(x-4,y-5,3), tint, 1, "paper");
    ink(lid.map(([u,v]) => [u, v-7]), tint, 1.3);
  };

  // Each cloth has the same top and a rippling hem. The three layers are
  // the priest’s recollection in 56. Only the upper layer carries an arrow.
  function cloth(x, y, tint, scale, fringe, info) {
    const point = (u, v) => [
      x+scale*(u+v*.26), y+scale*(v-.16*u+7*Math.sin(u/31)+4*Math.sin(u/13+v/33)),
    ];
    const hem = v => times(49, i => point(i*6-144, v));
    const top = hem(-50), low = hem(50);
    ink(closed([...top, ...low.reverse()]), tint, 3, tint, info);
    for (const v of [-42, 25, 42]) ink(hem(v), tint, 1.4);
    for (let u = -133; u <= 133; u += 19) {
      ink(closed([[u-8,33],[u,26],[u+8,33],[u,41]].map(([a,b]) => point(a,b))), tint, 1.1, "paper");
      if (fringe) {
        const [a,b] = point(u,50);
        ink([[a-3,b],[a,b+7],[a+3,b]], tint, 1.5);
        ink([[a,b+7],[a-2,b+15],[a+2,b+15],[a,b+7]], tint, 1.8, tint);
      }
    }
    for (let u = -110; u <= 110; u += 55) {
      const star = times(16, i => {
        const a = Math.PI*i/8, r = i%2 ? 9 : 21;
        return point(u+r*Math.sin(a),-8+r*Math.cos(a));
      });
      ink(closed(star), tint, 1.6, "paper");
      ink(diamond(...point(u,-8), 6*scale), tint, 2.3, tint);
    }
  }

  // An open frame, with grain running the length of each board.
  const plank = (a, b, depth) => {
    const along = (t, h) => [a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])+h];
    ink(closed([a,b,along(1,depth),along(0,depth)]), "orange", 2.4, "orange");
    for (let j = 1; j < 7; ++j) {
      ink(times(16, i => along(i/15, j*depth/7 + 2*Math.sin(i*.9+j/2))), "orange", .9);
    }
    for (const f of [.06,.94]) ink(oval(...along(f,depth/2),3), "ink", 2, "paper");
  };
  const left = 230, right = 1160, middle = 700;
  text(left, 95, "48 · The reader", 18, "heading");
  text(left, 147, "Zion leaves the sanctuary", 30);
  text(left, 184, "An angel guides the four men", 23, "caption");

  // The purple cloths and lamps are named in 48. Keep what lies under
  // them out of sight. The rays echo the “sun” of the disclosure in 53.
  const centre = 378;
  for (let i = 0; i < 46; ++i) {
    const a = Math.PI*(1+i/45);
    const ray = r => [left+r*Math.cos(a),centre+r*Math.sin(a)];
    rule([ray(85),ray(i%2 ? 144 : 162)], i%2 ? 1.1 : 2.3, "gold");
  }
  const shroud = [[-120,54],[-91,8],[-84,-47],[-68,-61],[-12,-65],[60,-68],[85,-58],[96,4],[128,53],
    [97,48],[61,57],[4,48],[-47,58],[-86,49],[-120,54]];
  const drape = pairs => pairs.map(([x,y]) => [left+x,centre+y]);
  ink(drape(shroud), "violet", 3.5, "violet", detail("hidden","Zion in hiding",[48,53],
    "Azâryâs and three companions carry the Tabernacle to his house. They set up lamps and spread purple cloths over Zion. The narrator credits God with allowing the removal. At camp the men speak of the sun descending from heaven."));
  for (const [u,v] of [[-75,-96],[-53,-63],[-22,-29],[14,30],[57,66],[77,102]]) {
    ink(drape([[u,-54],[v-7,26],[v,44],[v+5,20],[u,-54]]),"violet",1.6,"paper");
  }
  for (const x of [left-149,left+149]) {
    ink([[x,433],[x,398],[x-13,382],[x+13,382],[x,398]],"gold",3,"gold");
    ink([[x-14,433],[x+14,433]],"gold",3);
    ink([[x,376],[x-6,366],[x+4,349],[x+7,369],[x,376]],"orange",2,"gold");
  }
  text(left, 489, "At the house of Azâryâs", 27);
  text(left, 524, "Seven days and nights", 22, "caption");
  text(middle, 200, "The outer covering", 24, "label", "red");
  cloth(middle, 306, "red", 1.08, true, detail("outer","Only the outermost",[51,56],
    "Solomon orders Zadok to exchange the covering for a finer one. Questioned later, the priest says he saw three layers and took off only the outermost. He laid Solomon’s replacement on top without checking underneath."));
  cloth(middle, 464, "gold", 1, false, detail("second","A second layer",56,
    "Zadok tells Solomon how far he looked. His count of three coverings explains why removing one would still leave the boards out of sight."));
  cloth(middle, 572, "teal", 1, false, detail("third","A third layer",[48,56],
    "Chapter 48 describes the men covering the substitute. The count comes from Zadok in chapter 56. The colours and patterns here distinguish the layers."));
  const a = [555,735], b = [769,693], c = [864,742], d = [652,788];
  ink([a,b,c,d,a], "orange", 2, "paper", detail("boards","The substitute boards",[45,48,56],
    "Azâryâs fastens boards to imitate the sides of the pedestal. The four men set the wood where Zion stood. The shape under the coverings gives Zadok no reason to pause."));
  for (const [p,q] of [[a,b],[b,c],[c,d],[d,a]]) plank(p,q,49);
  text(middle, 888, "Boards in Zion’s place", 31);
  text(middle, 919, "48 · The men cover the wood", 20, "caption");

  text(right, 95, "52 · The gift", 18, "heading");
  text(right, 147, "Zadok gives David cloth", 30);
  text(right, 184, "The son had asked for a fringe", 23, "caption");
  cloth(right, 306, "red", .69, true, detail("gift","The covering for David",[36,39,51,52],
    "Bayna Leḥkem asks for a piece of fringe in Jerusalem. After his anointing he bears the name David. Zadok brings him the covering itself. David rejoices while Azâryâs hints that he has a greater cause for joy."));
  link("outer","gift","red",{arrow:"end",weight:5,
    ...detail("handover","The priest’s gift",[51,52,56],
      "Solomon believes Zion will remain with him. He orders a gift of cloth for his son. Zadok can carry out the order without discovering the substitution.")});
  text(right, 461, "David rejoices", 27);
  text(right, 498, "Azâryâs hints at more", 22, "caption");

  text(left, 639, "53 · At the Takkazî", 18, "heading");
  eye(left, 715, "violet", detail("camp","David hears the secret",53,
    "The men have the wagons lowered and pitch tents. David promises secrecy. They tell him Zion travels with him by God’s will. His dance recalls that of his grandfather David."));
  link("hidden","camp","violet",{via:[[447,502],[447,680]],line:"dashed",weight:2.6,
    ...detail("disclosure","What David learns",[48,53],
      "At the Takkazî the young king catches up with the reader. The men tell him that Zion herself has come with him.")});
  text(left, 807, "David learns of Zion", 30);
  text(left, 847, "The young king dances", 23, "caption");
  text(left, 878, "as his grandfather did", 23, "caption");

  text(right, 639, "56 · Back in Jerusalem", 18, "heading");
  eye(right, 740, "orange", detail("zadok","Zadok looks beneath",[52,56],
    "Solomon asks whether the priest made sure Zion was there. Zadok recalls changing only the outer covering. This time he takes the keys, opens the sanctuary and discovers bare boards."));
  text(right, 825, "Zadok finds the boards", 30);
  text(right, 868, "Now he looks beneath", 23, "caption");
  link("zadok","boards","orange",{line:"dashed",weight:2.6,
    ...detail("inspection","Behind the coverings",[48,56],
      "The boards that the reader saw the men leave in chapter 48 finally come into the priest’s sight in chapter 56.")});
  link("zadok","outer","red",{via:[[947,679],[947,396]],onFocus:"zadok",line:"dotted",weight:3,
    ...detail("recall","What Zadok remembers",56,
      "Solomon’s question takes the priest back to the previous day. The exchange he recalls and the search he makes now are two separate acts.")});
  return {
    name: "What Zadok lifts", sources,
    note: "Look beneath the three coverings Zadok remembers. The arrow follows the outer one into David’s hands. The eyes mark two discoveries. Select the priest’s eye to compare what he took with what he finds. The colours, folds and open wooden frame are schematic. Budge names purple cloths where Zion lies hidden.",
    geography: { chart:"diagram", archetype:"board", cartouche:[700,94], subtitle:"Three coverings hide the boards", spec },
    books: books("Budge, 1922, chapters 36–56. The layers are spread apart to show the substitution. The story makes divine approval the warrant for Ethiopian kingship. It cannot establish a historical transfer or identify a present repository."),
  };
}

function write(id, make) {
  const target = process.argv[2];
  if (target && path.basename(target) !== id) return;
  const dir = target || path.resolve(__dirname, "../../data", id);
  const { anchors, ...sheet } = make();
  const { spec } = writeSheet(dir, { ...common, id, ...sheet });
  if (anchors) {
    // The kit checks numeric positions. Keep the city names as shared
    // vertices in the authored map once those checks have passed.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec,"utf8")), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    for (const [i,road] of sheet.land.roads.entries()) {
      const { from, to } = sheet.passages[i];
      road.points[0] = from;
      road.points[road.points.length-1] = to;
    }
    writeJSON(path.join(dir,"places.json"), sheet.places);
    writeJSON(path.join(dir,"land.json"), sheet.land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes < plateLimit(world));
  console.log(id, bytes, plateLimit(world));
}
write(companion, board);

// Natural Earth v5.1.2 1:10m. kit/map.trace bounds [28.9,28.4,36.1,33.1],
// reach .012, islands .002. Keep the Dead Sea, Jordan, Nile and its
// Rosetta and Damietta branches. These are present-day reference lines.
const terrain = {
  "coast": [
    [
      [28.9,28.4], [28.9,30.89], [29.03,30.83], [29.22,30.84], [29.6,31.01], [29.78,31.15], [29.84,31.15],
      [29.88,31.19], [29.86,31.2], [29.88,31.21], [29.9,31.2], [30.07,31.33], [30.07,31.3], [30.09,31.29],
      [30.17,31.27], [30.14,31.24], [30.17,31.22], [30.21,31.24], [30.22,31.22], [30.27,31.27], [30.29,31.24],
      [30.3,31.27], [30.29,31.28], [30.24,31.27], [30.25,31.28], [30.18,31.28], [30.25,31.3], [30.31,31.35],
      [30.35,31.42], [30.34,31.5], [30.36,31.46], [30.4,31.44], [30.37,31.46], [30.36,31.51], [30.46,31.46],
      [30.54,31.46], [30.97,31.59], [30.63,31.43], [30.56,31.42], [30.54,31.39], [30.56,31.39], [30.65,31.4],
      [30.68,31.42], [30.73,31.39], [30.8,31.45], [30.89,31.42], [30.94,31.46], [30.98,31.44], [31.03,31.52],
      [31.12,31.49], [31.13,31.5], [31.11,31.51], [31.13,31.52], [31.11,31.54], [31.02,31.58], [30.98,31.58],
      [31.1,31.61], [31.22,31.58], [31.56,31.44], [31.75,31.48], [31.87,31.54], [31.94,31.52], [32.02,31.4],
      [32.2,31.3], [31.99,31.39], [31.97,31.44], [31.99,31.44], [31.92,31.52], [31.89,31.53], [31.85,31.52],
      [31.84,31.5], [31.87,31.5], [31.88,31.43], [31.84,31.46], [31.82,31.44], [31.86,31.44], [31.85,31.42],
      [31.88,31.42], [31.83,31.41], [31.84,31.39], [31.83,31.37], [31.86,31.35], [31.8,31.36], [31.8,31.31],
      [31.77,31.28], [31.82,31.28], [31.89,31.22], [31.91,31.25], [31.89,31.22], [31.91,31.22], [31.9,31.2],
      [31.93,31.21], [31.93,31.19], [31.99,31.23], [32.01,31.21], [32.04,31.22], [32.04,31.15], [32.02,31.13],
      [32.05,31.14], [32.07,31.11], [32.04,31.09], [32.08,31.08], [32.11,31.05], [32.13,31.07], [32.1,31.09],
      [32.15,31.08], [32.14,31.09], [32.18,31.11], [32.18,31.12], [32.23,31.1], [32.28,31.14], [32.26,31.17],
      [32.29,31.17], [32.3,31.21], [32.27,31.26], [32.28,31.27], [32.21,31.28], [32.21,31.3], [32.33,31.27],
      [32.34,31.24], [32.39,31.23], [32.57,31.07], [32.65,31.06], [32.76,31.08], [32.92,31.16], [32.84,31.1],
      [32.67,31.05], [32.77,31.05], [32.89,31.1], [32.92,31.08], [32.94,31.09], [32.91,31.1], [32.93,31.11],
      [32.97,31.09], [32.98,31.07], [32.96,31.07], [33.01,31.06], [33.02,31.07], [33.01,31.09], [33.06,31.1],
      [33.06,31.13], [33.03,31.1], [32.95,31.11], [32.98,31.11], [33.03,31.16], [33.11,31.2], [33.13,31.19],
      [33.1,31.18], [33.16,31.12], [33.12,31.11], [33.14,31.08], [33.13,31.05], [33.22,31.06], [33.19,31.07],
      [33.26,31.1], [33.3,31.08], [33.32,31.1], [33.28,31.11], [33.39,31.11], [33.38,31.13], [33.41,31.14],
      [33.41,31.16], [33.59,31.11], [33.85,31.16], [34.05,31.23], [34.22,31.33], [34.35,31.44], [34.51,31.63],
      [34.71,31.95], [34.84,32.28], [34.94,32.72], [34.95,32.81], [34.97,32.84], [35.03,32.83], [35.06,32.86],
      [35.1,33.1], [36.1,33.1], [36.1,28.4], [34.74,28.4], [34.8,28.53], [34.78,28.66], [34.84,28.83],
      [34.84,28.89], [34.83,28.9], [34.86,28.96], [34.85,29.05], [34.91,29.23], [34.94,29.25], [34.93,29.29],
      [34.96,29.31], [34.95,29.34], [35,29.52], [34.96,29.56], [34.91,29.49], [34.86,29.47], [34.81,29.39],
      [34.74,29.31], [34.73,29.2], [34.67,29.11], [34.69,28.99], [34.64,28.95], [34.65,28.86], [34.62,28.85],
      [34.62,28.74], [34.51,28.54], [34.52,28.51], [34.47,28.46], [34.45,28.4], [33.41,28.4], [33.26,28.54],
      [33.27,28.54], [33.26,28.58], [33.24,28.57], [33.26,28.55], [33.23,28.57], [33.19,28.68], [33.23,28.76],
      [33.17,28.84], [33.17,29], [33.08,29.06], [32.96,29.2], [32.89,29.24], [32.87,29.3], [32.82,29.36],
      [32.82,29.41], [32.74,29.46], [32.73,29.48], [32.72,29.46], [32.72,29.54], [32.71,29.58], [32.68,29.6],
      [32.69,29.73], [32.6,29.82], [32.63,29.87], [32.57,29.93], [32.59,29.95], [32.56,29.98], [32.58,30.01],
      [32.56,29.98], [32.57,29.94], [32.55,29.96], [32.51,29.96], [32.48,29.93], [32.47,29.88], [32.51,29.87],
      [32.39,29.73], [32.34,29.59], [32.39,29.53], [32.58,29.37], [32.63,29.24], [32.66,29.11], [32.62,29.05],
      [32.63,28.97], [32.75,28.8], [32.81,28.78], [32.87,28.58], [33,28.49], [33.05,28.4]
    ]
  ],
  "lakes": [
    [
      [35.56,31.77], [35.59,31.75], [35.59,31.73], [35.55,31.54], [35.57,31.47], [35.55,31.33], [35.5,31.31],
      [35.51,31.37], [35.49,31.37], [35.44,31.32], [35.41,31.34], [35.39,31.44], [35.41,31.61], [35.48,31.73]
    ],
    [
      [35.51,31.2], [35.53,31.17], [35.5,31.14], [35.52,31.11], [35.46,31.09], [35.39,31.11], [35.36,31.18],
      [35.37,31.24], [35.4,31.23], [35.42,31.25]
    ]
  ],
  "rivers": [
    [
      [31.24,30.12], [31.07,30.22], [30.99,30.22], [30.97,30.27], [30.93,30.29], [30.92,30.34], [30.83,30.33],
      [30.83,30.36], [30.88,30.37], [30.84,30.4], [30.85,30.45], [30.83,30.5], [30.85,30.55], [30.82,30.55],
      [30.84,30.59], [30.8,30.61], [30.79,30.69], [30.77,30.72], [30.79,30.76], [30.75,30.76], [30.77,30.8],
      [30.82,30.83], [30.76,30.83], [30.79,30.87], [30.76,30.89], [30.78,30.92], [30.75,30.98], [30.76,30.98],
      [30.73,31.02], [30.73,31.05], [30.7,31.09], [30.65,31.11], [30.57,31.2], [30.53,31.2], [30.51,31.24],
      [30.49,31.24], [30.52,31.33], [30.48,31.35], [30.46,31.35], [30.43,31.38], [30.42,31.43], [30.4,31.44]
    ],
    [
      [31.15,30.18], [31.11,30.23], [31.1,30.33], [31.06,30.37], [31.11,30.38], [31.1,30.42], [31.13,30.4],
      [31.14,30.45], [31.23,30.52], [31.23,30.56], [31.26,30.55], [31.27,30.66], [31.21,30.84], [31.25,30.85],
      [31.23,30.88], [31.26,30.89], [31.24,30.9], [31.26,30.92], [31.26,30.96], [31.3,30.98], [31.34,31.04],
      [31.39,31.05], [31.47,31.18], [31.5,31.17], [31.52,31.2], [31.61,31.2], [31.63,31.22], [31.63,31.24],
      [31.68,31.26], [31.66,31.28], [31.69,31.29], [31.72,31.38], [31.81,31.42], [31.8,31.46], [31.84,31.53]
    ],
    [[35.6,32.9], [35.58,32.72]],
    [[35.42,31.33], [35.45,31.4], [35.48,31.64], [35.56,31.77]],
    [[35.59,33.1], [35.6,32.9]],
    [
      [35.58,32.72], [35.56,32.68], [35.58,32.56], [35.56,32.55], [35.57,32.53], [35.55,32.52], [35.58,32.49],
      [35.54,32.41], [35.57,32.37], [35.55,32.37], [35.57,32.25], [35.56,32.24], [35.57,32.24], [35.53,32.11],
      [35.54,32.09], [35.52,32.06], [35.55,31.94], [35.52,31.92], [35.56,31.77]
    ],
    [[35.42,31.32], [35.4,31.23]],
    [
      [30.8,28.4], [30.84,28.45], [30.82,28.51], [30.84,28.63], [30.91,28.76], [30.91,28.83], [31.01,28.94],
      [31.05,29.03], [31.16,29.12], [31.22,29.23], [31.21,29.35], [31.23,29.39], [31.21,29.43], [31.28,29.55],
      [31.27,29.63], [31.3,29.67], [31.27,29.73], [31.3,29.81], [31.29,29.88], [31.22,30.01], [31.24,30.12]
    ]
  ]
};

// A cartouche illustration of the testimony in chapter 58. Keep the
// load covered. No road through Egypt is supplied for the royal party.
function wagon() {
  const purple = "#714081", gold = "#c99439", crimson = "#993a28";
  const cover = smooth([[-99,-82],[-82,-141],[-65,-158],[-3,-163],[71,-152],
    [91,-120],[103,-81],[48,-92],[0,-84],[-52,-90],[-99,-82]], 13);
  const wind = (x,y,w) => line(smooth(times(9, i => [x+w*i/8,y+4*Math.sin(i)]), 9),1.5,"cable");
  return group(
    shape(cover,"roof",purple),
    shape([[-71,-155],[-60,-93],[-89,-84]],"interior","#c399b5"),
    shape([[-18,-158],[-8,-90],[4,-88]],"interior","#c399b5"),
    shape([[49,-154],[70,-87],[87,-84]],"interior","#c399b5"),
    cart(0,0,{scale:6,flip:true,tint:crimson}),
    times(9, i => {
      const x = i*20-80;
      return shape([[x-8,-71],[x,-79],[x+8,-71],[x,-63]],"metal",gold);
    }),
    wind(-157,17,251),wind(-98,30,221),wind(-77,42,120),wind(105,-85,63),wind(107,-99,86),
    shape(ring(0,-40,8),"metal",gold),
  );
}

// The projected map gives bearings for the four city names only. Keep the
// manuscript's sequences in three separate, unscaled panels. Their named
// places are estimates even when the wording of an episode is unambiguous.
function map() {
  const chapters = [19,20,22,23,24,25,28,29,30,31,32,33,34,35,36,39,45,48,50,51,52,53,54,55,56,57,58,59,60,61,62,63,72,73,82,84,85,86,87,92,94,116,117];
  const { sources, claim, books } = reading(chapters);
  const cities = { ...locations[companion], Alexandria: locations["the-decameron"].Alexandria,
    "Kâhĕrâ": locations["thousand-and-one-nights"].Cairo };
  const reference = {};
  const frame = {kind:"mercator",kx:97,ky:97,offset:[-2803,3402]};
  const at = (lon,lat) => project(frame,{lon,lat}).map(round);
  const controls = Object.entries(cities).map(([id,[lon,lat,,url]]) => {
    if (!sources.includes(url)) sources.push(url);
    reference[id] = sources.indexOf(url);
    return {id,lon,lat,at:at(lon,lat)};
  });
  const fit = fitProjection({kind:frame.kind,controls,barAtLatitude:31,scale:{distance:100,units:"km"}});
  assert.ok(fit.maxResidual < .1 && fit.inversions.length === 0);
  const anchors = Object.fromEntries(controls.map(c => [c.id,c.at]));
  const projected = {at,box:[0,0,700,480]};
  const groundSources = [...sources];
  for (const part of ["land","lakes","rivers_lake_centerlines"]) {
    groundSources.push("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_"+part+".geojson");
  }
  const settlements = {};
  for (const [name, kind, offset] of [
    ["Gâzâ","city",[-18,-1]],["Jerusalem","capital",[-15,-22]],
    ["Alexandria","port",[17,19]],["Kâhĕrâ","city",[17,6]],
  ]) settlements[name] = { at:anchors[name], major:true, kind, offset };

  const red = "#923426", gold = "#b67c2c", blue = "#28596e", purple = "#714081";
  const titles = {
    "Mediterranean Sea":[444,192,0,16,"sea"],
    "Nile":[189,403,76,17,"river"],
    "Egypt":[94,305,0,21,"polity"],
    "Cairo":[276,358,0,15,"plain"],
    "58 · What Gâzâ saw":[514,245,0,22,"warning"],
    "Did they see Zion?":[510,420,0,19,"plain"],
    "“We did not see anything.”":[503,448,0,17,"warning"],
    "59 · The envoy":[104,379,0,18,"warning"],
    "Priests tell":[104,408,0,17,"plain"],
    "of Zion":[104,430,0,17,"plain"],
    "At court and on the road":[1050,50,0,26,"warning"],
    "23–59 · Scenes in the narrative":[1050,79,0,17,"plain"],
    "53–55 · From the frontier to Bêlôntôs":[1050,369,0,18,"warning"],
    "The road to Dabra Mâkĕdâ":[350,513,0,26,"warning"],
    "84–92 · The welcome in Ethiopia":[350,540,0,17,"plain"],
    "94 · Camps and conquests":[290,716,0,21,"warning"],
    "Journeys within the story":[1050,514,0,26,"warning"],
    "61 · The elders tell of Zion’s capture":[1050,550,0,18,"plain"],
    "72–73 · ’Adrâmî goes to Rômê":[1050,655,0,18,"plain"],
    "82 · Sârâh and Abraham flee famine":[1050,752,0,18,"plain"],
    "117 · Gregory foretells a disputed throne":[1050,851,0,18,"warning"],
  };
  const estimates = {}, figures = [];
  // Small diamonds serve as stations on these sequences. Their captions
  // remain readable in the overview, before the reader opens a journey.
  function station(name,x,y,tint,size=16,dy=26) {
    estimates[name] = [x,y];
    titles[name] = [x,y+dy,0,size,"plain"];
    figures.push(shape([[x-8,y],[x,y-8],[x+8,y],[x,y+8]],"roof",tint),
      shape([[x-3,y],[x,y-3],[x+3,y],[x,y+3]],"interior","#f6dab2"));
  }
  station("Chamber",791,127,red);
  station("Bâlâ Zadîsârĕya",958,127,red);
  station("Ethiopia",1113,127,red);
  station("Royal lodgings",1284,127,red);
  station("Horse ground",791,216,gold);
  station("King’s Gate",975,216,gold);
  station("King’s throne",1159,216,gold);
  station("Palace",1316,216,gold);
  station("Wagons",791,306,purple);
  station("Azâryâs’s house",972,306,purple);
  station("Sanctuary",1159,306,purple);
  station("Envoy’s audience",1303,306,blue);
  station("Mesrîn",760,407,blue);
  station("Takkazî camp",874,407,blue);
  station("Sea of Eritrea",1002,407,blue);
  station("Ḳâdês",1111,407,blue);
  station("Medyâm",1212,407,blue);
  station("Bêlôntôs",1316,407,blue);

  station("’Azyâbâ road",86,591,red);
  station("Waḳêrôm",214,591,red);
  station("Masas",328,591,red);
  station("Bûr",430,591,red);
  station("Dabra Mâkĕdâ",554,591,red);
  station("Fortress",623,669,purple);
  station("House of Zion",458,669,purple);
  station("Mâya ’Abaw",617,758,gold);
  station("Zâwâ",617,841,gold);
  station("Gêrrâ",495,893,gold);
  station("City of Zion",364,847,gold);
  station("Sâbâ",234,763,red);
  station("Nôbâ",85,763,red);
  station("Egyptian border",104,867,red);
  station("’Ab‘ât",269,847,blue);
  station("India",238,904,blue);

  station("Philistine camp",789,586,purple);
  station("Dagon’s house",946,586,purple);
  station("Judah",1062,586,purple);
  station("Threshing floor",1175,586,purple);
  station("Zion’s house",1314,586,purple);
  station("Sea coast",1020,688,gold);
  station("Rômê",1239,688,gold);
  station("Canaan",818,786,blue);
  station("Pharaoh’s city",1050,786,blue);
  station("Pharaoh’s room",1260,786,blue);
  station("Royal house",827,891,red);
  station("Monastery",987,891,red);
  station("Sea of Lîbâ",1143,891,purple);
  station("Father’s throne",1300,891,purple);

  const event = (id,label) => ({hash:"#kebra-nagast-timeline?event="+id,label});
  const item = (id,label) => ({hash:"#kebra-nagast?item="+id,label});
  const visit = (id,place,label,ch,note,...links) => {
    const cited = claim(ch,note);
    if (reference[place] !== undefined) cited.refs.push(reference[place]);
    return {id,place,label,...cited,links};
  };
  const route = (name,time,note,...visits) => ({name,time,note,visits,major:true,
    stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))]});
  const son = route("Bayna Leḥkem","Chs. 33–55",
    "The queen expects her son back. He reaches Gâzâ in the likeness of Solomon and returns there with the name of Solomon’s father. Beyond Gâzâ the narrator compares two crossings of the sea.",
    visit("son/ring","Ethiopia","His mother’s token",33,
      "Mâkĕdâ gives her son the ring in private. She sends money for the officers and orders them to bring him back to rule. Her message to Solomon asks for fringes from Zion’s covering.",event("send","Orders for Tâmrîn")),
    visit("son/likeness","Gâzâ","Which king?",34,
      "The youth looks so much like Solomon that people send riders to Jerusalem to see if the king is there.",event("likeness","The dispute")),
    visit("son/cloth","Jerusalem","A gift for David",[35,36,39,48,52],
      "The commander meets Bayna Leḥkem. Solomon recognises his son. Anointed as David, he leaves with a covering while Azâryâs keeps the greater gift secret.",
      item("gift","What David receives"),event("anoint","A king’s name")),
    visit("son/halt","Gâzâ","The wagons halt",[52,53],
      "Michael leads the wagons. From this halt the story gives them one day to Mesrîn. Only by the Takkazî does David learn what travels with him.",
      item("camp","The disclosure"),event("border","The day to Mesrîn")),
    visit("son/march","Mesrîn","A border reached too soon",53,
      "Mesrîn names the Egyptian frontier in this passage. The young men reckon the journey from Gâzâ at thirteen days on foot. Neither they nor the animals feel any need for food or water.",event("border","The reckoning")),
    visit("son/confidence","Takkazî camp","A promise of silence",[53,54],
      "The men call this Ethiopia’s water flowing into Egypt. After the wagons come down they clear the camp, ask for secrecy and tell the king. He dances, then stands before Zion to pray.",event("camp","The two Davids")),
    visit("son/waves","Sea of Eritrea","Wheels above the waves",55,
      "The narrator calls the sea Al-Aḥmar. Moses had crossed between walls of water before receiving the Tabernacle. Now the wagons rise three cubits above waves that roar alongside the harps and flutes.",event("waves","The second crossing")),
    visit("son/sinai","Ḳâdês","Opposite Sinai",55,
      "Budge places the pause opposite Mount Sinai. The company stays at Ḳâdês while angels and human singers join in praise. The description gives a relation to a mountain without fixing the landing place."),
    visit("son/medyam","Medyâm","Loads taken up again",55,
      "After the music at Ḳâdês the party loads the wagons again and travels on to Medyâm. The teller names a land here, giving neither a town nor a length of stay."),
    visit("son/frontier","Bêlôntôs","The border of their country",55,
      "They camp in what the chapter calls a country of Ethiopia. Michael and the spiritual wagon receive credit for the safe journey. The next chapter changes the scene to Solomon and Zadok.",event("inspection","Back in Jerusalem")));
  son.aliases = ["David","Menyelek"];
  const king = route("Solomon","Chs. 56–63",
    "Reports reach the king in stages. Riders, townspeople and a foreign envoy give different answers about the departing travellers. Solomon returns to a grieving city and demands silence from its elders.",
    visit("king/discovery","Jerusalem","Zadok returns",[56,57,58],
      "The priest recalls changing the outer covering. Sent to look beneath it, he finds wood and collapses. Benaiah’s cry at the doors reaches the king’s house. Solomon orders a pursuit.",item("zadok","The priest looks")),
    visit("king/witnesses","Gâzâ","Wagons in the air",58,
      "The people say David left three days ago. They can describe how the wagons moved. Asked if Zion went with them, they say they saw nothing.",
      event("witnesses","What they tell Solomon")),
    visit("king/question","Envoy’s audience","An interrupted embassy",[59,60],
      "Solomon stops to question a noble sent by Pharaoh before the man can present his gift. He denies the loss to the envoy, then laments it. The encounter occurs after Gâzâ. Its exact site remains unknown.",event("envoy","The envoy’s account")),
    visit("king/return","Jerusalem","Another pact of silence",[61,62,63],
      "Zadok and Solomon weep together where Zion used to stand. After hearing the elders’ story of an earlier capture, the king persuades them to keep the present loss from other peoples.",event("return","A return without Zion"),event("silence","What the elders agree")));
  const envoy = route("Pharaoh’s envoy","Ch. 59",
    "At his audience the envoy goes back to the start of his journey. His account places the travellers at Cairo. The hearing itself takes place elsewhere along the road.",
    visit("envoy/start","Alexandria","A gift from Pharaoh",59,
      "The messenger tells Solomon that Pharaoh sent him from Alexandria. He begins his story here."),
    visit("envoy/encounter","Kâhĕrâ","The wagons arrive",59,
      "Budge gives Cairo for Kâhĕrâ. The envoy says he and the Ethiopians arrived together. He reports the priests’ explanation of the broken idols. Zion was with the travellers.",
      event("envoy","The envoy’s story")),
    visit("envoy/audience","Envoy’s audience","Who gave Zion away?",59,
      "The envoy counts three days on the Takkazî for the other party. He asks how a man of Solomon’s wisdom could have let Zion go. His question assumes a gift, something the king immediately disputes.",event("witnesses","The limits of testimony")));
  const merchant = route("Tâmrîn","Chs. 22–36",
    "The merchant first comes to trade. He makes a second journey with a charge that rules out leaving the queen’s son in his father’s kingdom.",
    visit("merchant/wood","Jerusalem","Materials for the House",[22,23],
      "Solomon’s message asks for red gold, durable black wood and sapphires from Arabia. Tâmrîn stays after trading to observe the king at work and at table. He later names Judah and Jerusalem in his account.",event("merchant","The building project")),
    visit("merchant/mornings","Ethiopia","A story told each morning",23,
      "After handing over the queen’s property Tâmrîn describes inspectors supervising seven hundred woodmen and eight hundred masons. Mâkĕdâ keeps asking for more until she wants to hear the king herself.",event("report","How Mâkĕdâ decides")),
    visit("merchant/escort","Gâzâ","The second commission",[33,34],
      "The queen puts her son in Tâmrîn’s care. Near Gâzâ the young man’s companions explain that their destination is the king of Judah. The riders reporting to Solomon call his double a merchant."),
    visit("merchant/terms","King’s throne","Terms of the mission",[35,36],
      "Tâmrîn delivers the queen’s request. Her son is to be consecrated and sent home. In the message Mâkĕdâ recalls fearing that her son might fall ill from heat or thirst.",event("refuse","The son’s own answer")));
  const queen = route("Mâkĕdâ","Chs. 23–32",
    "A search for wisdom turns on a promise about water. The narrative counts the interval to the birth from the parting. It gives no bearings for the country where the queen waits before going home.",
    visit("queen/camels","Ethiopia","A caravan for wisdom",[23,24],
      "The distance at first seems too great. Mâkĕdâ tells her people why wisdom is worth more than treasure and sets out with 797 loaded camels and uncounted mules and asses.",event("set-out","Departure")),
    visit("queen/gifts","Jerusalem","Gifts for Solomon",25,
      "The queen’s gifts meet a royal welcome. Solomon gives her rooms near his own and supplies her table morning and evening. The chapter pairs his provisions with the skill he shows his builders.",event("gifts","The royal welcome")),
    visit("queen/rooms","Royal lodgings","Six months",[25,28],
      "After hearing Solomon speak of worship, she goes back to her own house. At the end of six months she asks to take what she has heard home to her people."),
    visit("queen/feast","Palace","An unseen guest",29,
      "Solomon arranges for her to watch his household without being seen. He has peppered food and drinks with vinegar served to make her thirsty. She asks him to swear he will not force her.",event("water","What the water costs")),
    visit("queen/oath","Chamber","The jar",[30,31],
      "Solomon has water left between their beds. He catches her hand at the jar and exploits her thirst to secure release from his oath against force. At parting he gives her his ring.",event("sign","A sign for a child")),
    visit("queen/birth","Bâlâ Zadîsârĕya","A birth on the way",32,
      "Nine months and five days after the separation she reaches this country and gives birth. The text counts from Solomon’s farewell, leaving the intervening road unnamed.",event("birth","The journey interrupted")),
    visit("queen/home","Ethiopia","The officers’ welcome",32,
      "After purification the queen comes home. Officers greet her with gifts and she distributes clothes of honour. As the boy grows, the difficulty of the road fails to put him off asking about his father.",event("home","The queen returns")));
  const captain = route("Joas","Chs. 34–39",
    "The commander whom Budge also calls Benaiah hurries between Solomon and the youth. At the gate the spectators repeat the mistake already made at Gâzâ.",
    visit("joas/orders","Jerusalem","A king who cannot wait",[34,35],
      "News from the spies prompts Solomon to send his commander with provisions and wagons. The young man’s retinue and the commander argue over which country has better water and air. No town is named for that meeting.",event("name","Bayna Leḥkem")),
    visit("joas/horses","Horse ground","The commander goes ahead",35,
      "Near the place where horses are trained, Joas goes ahead of the party. He has just received rich clothing along with fifty followers. His next task is to describe Solomon’s visitor."),
    visit("joas/announce","Palace","A report cut short",35,
      "Joas tells Solomon about the young man’s voice, looks and bearing. The king wants to know only where he is and why the commander has come back without him."),
    visit("joas/gate","King’s Gate","Looking twice",35,
      "Joas brings the visitor up to the gate. Soldiers bow to the supposed Solomon. Men look back inside, see the king on his throne and hurry outside again to compare the two faces.",event("likeness","The earlier confusion")),
    visit("joas/present","King’s throne","An empty audience",[35,36],
      "By the time Joas announces the arrival everyone has gone out to see the visitor. He brings the young man inside. Solomon gets up to greet him and forestalls the need for proof by ring.",event("refuse","Recognition")),
    visit("joas/anoint","Sanctuary","At the horns of the altar",39,
      "In the Holy of Holies Joas joins Zadok in granting sovereignty as the young man takes hold of the altar. The new name David follows on his way out. Solomon’s mule carries him round the city.",event("anoint","A king’s name")));
  const four = route("Azâryâs and his companions","Chs. 45–53",
    "Azâryâs proposes a hole in the ground. The account of the removal names his house instead. Follow the four men back to the sanctuary before returning to the hiding place.",
    visit("four/doors","Sanctuary","Doors already open",[45,48],
      "The companions pay a carpenter for wood from the sanctuary works. At the angel’s bidding Azâryâs wakes three men. They take the wood through open doors all the way to Zion.",item("hidden","The four bearers")),
    visit("four/carry","Azâryâs’s house","An immediate removal",48,
      "The narrator explains the speed and ease of the removal by appealing to God’s will. The four take the Tabernacle to the house, leaving another task unfinished at the sanctuary."),
    visit("four/boards","Sanctuary","The shape left behind",[48,56],
      "They return and cover the wood where Zion stood, then shut the doors. Zadok will find the boards joined to resemble the sides of the pedestal.",item("boards","What Zadok finds")),
    visit("four/lamps","Azâryâs’s house","Seven nights",48,
      "The men put lamps by the hiding place and burn incense. Purple cloths cover the Tabernacle throughout the seven days and nights of concealment.",event("transfer","The hidden week")),
    visit("four/load","Wagons","A load of dirty clothes",[50,52],
      "They load Zion at night amid dirty clothing and ordinary supplies. When Zadok later hands David the covering, Azâryâs dares to hint in front of his father that greater joy awaits.",item("gift","Two meanings for one gift")),
    visit("four/secret","Takkazî camp","Telling the king",53,
      "The men insist that Zion goes where she wills. Even David could not take her back against her wishes. Azâryâs signals for her to be dressed so the king can see her.",item("camp","The young king’s response")));
  const priest = route("Zadok","Chs. 50–57",
    "Solomon’s order, the exchange as the priest remembers it and the return with keys belong to different moments. The second visit to the sanctuary reveals what the first left hidden.",
    visit("priest/command","Palace","A better cloth",[50,51],
      "From the palace roof Solomon watches the grieving crowd. He sends Zadok to put a finer covering on Zion. He still expects his son to face Jerusalem when he prays.",event("order","What Solomon expects")),
    visit("priest/layer","Sanctuary","Only the top comes off",[51,56],
      "The description of the exchange comes later, in Zadok’s answer to the king. He recalls three coverings and remembers taking the outermost. He did not check what lay beneath.",item("outer","The three layers")),
    visit("priest/delivers","Wagons","A covenant for his son",52,
      "Just before the account of loading and travel, Zadok hands over the cloth. David agrees to provide for Azâryâs as priest and teacher. The place of the handover is left unnamed.",item("handover","The priest’s gift")),
    visit("priest/recall","Palace","Solomon’s question",56,
      "Zadok returns to Solomon, who recalls the departing sun and asks if he made sure Zion was present. The palace stands for the king here. The chapter names no room for the question.",item("recall","What Zadok remembers")),
    visit("priest/keys","Sanctuary","Keys and bare wood",[56,57],
      "Zadok examines the place and collapses. Benaiah checks for breath before looking for himself. His cries at the doors carry back to the king’s house.",item("zadok","The search")));
  const elders = route("The elders’ story","Ch. 61",
    "In Jerusalem the elders recall an earlier capture of Zion. A wagon drawn by two new mothers becomes a test of whether Zion will leave her captors.",
    visit("elders/camp","Philistine camp","The battle in Eli’s time",61,
      "The elders go back to the time before Israel asked for a king. The priests have fallen in battle and the Philistines carry Zion into their own camp. The elders never name the battlefield.",event("captivity","What the elders remember")),
    visit("elders/dagon","Dagon’s house","The image falls",61,
      "In the Philistines’ city Dagon breaks apart and mice consume the crops. The diviners advise sending Zion back with gold offerings. In the earlier scene with Solomon the Egyptian envoy reports another fall of images.",event("envoy","An echo in Egypt")),
    visit("elders/camels","Judah","Will they turn back?",61,
      "The priests advise keeping the young behind and yoking two she-camels that have just given birth. The animals go straight to Judah. Jerusalem was the proposed test, while the account of the journey names the country."),
    visit("elders/floor","Threshing floor","A divided reception",61,
      "Solomon’s relatives receive the wagon at a threshing floor. The elders single out the house of Dan for refusing homage. The wagon wood is cut up and the camels are sacrificed."),
    visit("elders/service","Zion’s house","Samuel’s ministry",61,
      "Samuel ministers before Zion after her return. The elders later invoke the older David’s dance on the way from Samaria to Jerusalem. Their story leaves any return from Ethiopia to the will of God and Zion.",event("camp","The younger David dances")));
  const younger = route("’Adrâmî","Chs. 72–73",
    "After telling of Solomon’s death the narrator turns back to another departure. The youngest sons accompany ’Adrâmî where the eldest had accompanied David. A lawsuit will test the new ruler.",
    visit("younger/lot","Jerusalem","A second royal mule ride",72,
      "In the account of Rômê, Solomon asks the counsellors for their youngest sons. ’Adrâmî receives a priest, rides the king’s mule and swears to worship only the God of Israel.",event("youngest","A third kingdom")),
    visit("younger/coast","Sea coast","The limit of the escort",72,
      "The blessing repeats the one given to David. The escort goes with ’Adrâmî as far as the seashore. The text gives no port name. Solomon’s letter describes fourteen nobles on either side of the prince."),
    visit("younger/marriage","Rômê","A marriage and a test",[72,73],
      "Balṭâsâr gives ’Adrâmî his eldest daughter. A dispute over sheep loose in a vineyard then tests his wisdom. He distinguishes damage at the roots from damage to leaves and blossoms. The city welcomes his judgment.",event("vineyard","The disputed damages")));
  const famine = route("Sârâh and Abraham","Ch. 82",
    "An account of the rival inheritances of Ishmael and Isaac begins on a famine road. The gifts that accompany the couple out of Egypt include a woman whose son will be the firstborn.",
    visit("famine/charity","Canaan","No food left",82,
      "Abraham has given his possessions away to the hungry. When the famine worsens he hears that food remains in Egypt and proposes leaving. Sârâh agrees to share his fate."),
    visit("famine/sister","Pharaoh’s city","One story from both",82,
      "On the approach Abraham asks his wife to call him her brother, fearing for his life. Questioned in the city, they give matching answers. The Egyptians report the pair to Pharaoh."),
    visit("famine/sword","Pharaoh’s room","The sword of fire",82,
      "Pharaoh takes Sârâh into his house. An angel with a fiery sword pursues him from one corner of the chamber to another and orders him to restore Abraham’s wife and send the couple home with gifts."),
    visit("famine/heirs","Canaan","Hagar accompanies them",82,
      "Pharaoh sends them away with Hagar, gold, silver and clothing. Hagar bears Ishmael before Sârâh bears Isaac. The account then distinguishes the promise of nations to the firstborn from the covenant with the younger son.",event("heirs","The sons’ portions")));
  const approach = route("David’s return retold","Chs. 84–92",
    "A new account starts in Jerusalem. The city of Waḳêrôm appears on both sides of the news sent by ship. The king’s road belongs to the second mention. No second visit can be inferred from the repetition alone.",
    visit("approach/start","Jerusalem","A fresh point of departure",84,
      "After the catalogue of kings the narrator takes up the wagons again, counting from Jerusalem. Nothing here allows the first day of this account to be added to the day from Gâzâ to Mesrîn.",event("resume","A second reckoning")),
    visit("approach/news","Waḳêrôm","News leaves by ship",84,
      "The company arrives in a single day. Messengers sail to report both the kingship and the presence of Zion. The queen sends a herald throughout her lands. No destination port is named.",event("messengers","A herald follows")),
    visit("approach/road","’Azyâbâ road","The narrative rewinds",84,
      "The queen prepares perfumes in the capital. The next clause shifts attention back to her son coming along this road. The preceding report does not place the wagons on the messengers’ ships.",event("road","The new approach")),
    visit("approach/city","Waḳêrôm","The city named again",84,
      "This time Waḳêrôm is the destination of a named road. The account continues straight to Masas. A break separates the two tellings so the traveller need not double back.",event("city","The repeated name")),
    visit("approach/masas","Masas","Beyond the city",84,
      "Masas separates Waḳêrôm from the climb. No stay is described here. The narrator’s emphasis shifts from the time taken on the first leg to the order of named places.",event("masas","The road resumes")),
    visit("approach/ascent","Bûr","An ascent",84,
      "The verb of ascent attaches to Bûr. The next clause takes David to the seat of government, keeping this climb distinct from his arrival at his mother’s city.",event("bur","The last climb")),
    visit("approach/capital","Dabra Mâkĕdâ","A city with its builder’s name",[84,85],
      "The queen has built the capital and named it for herself. Her son sees Zion shining above him. The queen dances and the people pitch tents on a level plain by water below the city.",event("capital","The capital")),
    visit("approach/fortress","Fortress","Where Zion is set",85,
      "The narrator distinguishes the plain where the tents stand from the fortress where Zion is set. Three hundred sword bearers watch the pavilion alongside its own company.",event("fortress","A watch is set")),
    visit("approach/power","Dabra Mâkĕdâ","The throne and an oath",[86,87],
      "On the third day the queen gives David her throne, horses, mules and wealth. She next has her nobles swear to restrict future rule to his male line, excluding women like herself.",event("throne","The transfer"),event("oath","A change in succession")),
    visit("approach/oil","House of Zion","The kingdom renewed",92,
      "Azariah fills a horn with oil and anoints the king here on Mount Mâkĕdâ. The account traces a boundary from Gâzâ by the Lake of Jericho to the Sea of Darkness, then by the seas of India, Tarsîs and Medyâm back to Gâzâ.",event("renewal","Oil and trumpets")));
  const war = route("David’s first war","Ch. 94",
    "David’s army marches around the Tabernacle. The first circuit shifts to the queen’s movements on the return. The narrator measures a campaign’s success by conquest and by the speed of Zion’s wagon.",
    visit("war/depart","Dabra Mâkĕdâ","An army around the Levites",94,
      "After three months the king, his mother and Zion leave the city of government. Levites carry the Tabernacle, with warriors ahead, behind and on both sides. The narrator compares their procession to Sinai.",event("levites","The marching order")),
    visit("war/camp","Mâya ’Abaw","A camp before the attack",94,
      "The first stop is an encampment. The following morning marks a change from music on the march to killing. The account gives no distance from the capital."),
    visit("war/attack","Zâwâ","The morning assault",94,
      "The text names Zâwâ with Ḥadĕyâ and invokes an old enmity to explain the attack. It describes the killing of the inhabitants. The victory claim belongs to the narrator.",event("destruction","What follows the camp")),
    visit("war/gerra","Gêrrâ","A second devastation",94,
      "At Gêrrâ another camp precedes the destruction of a city whose inhabitants the text depicts as vipers with human faces and asses’ tails. That description belongs to the tale."),
    visit("war/queen","City of Zion","The queen’s return",94,
      "Budge supplies the queen as the subject in brackets. A stay of three months in the city of Zion precedes the next movement of the wagons. The text names the city of government separately."),
    visit("war/back","Dabra Mâkĕdâ","A pause between campaigns",94,
      "The wagons reach the city of government again. A new reckoning begins from here for the advance to Sâbâ. The text gives no day count for the first circuit."));
  const tribute = route("The campaigns for tribute","Ch. 94",
    "Sâbâ occurs twice around the devastation of Nôbâ. Gifts follow the advance to Egypt’s border. The final march goes out from the capital again, to ’Ab‘ât.",
    visit("tribute/army","Dabra Mâkĕdâ","The wagons move again",94,
      "The story resumes with a collective subject after the queen’s return. From the city of government the wagons cover the distance to Sâbâ in one day.",event("gifts-east","The tribute story")),
    visit("tribute/city","Sâbâ","A city reached in a day",94,
      "The first mention marks an arrival. The next place in the account is Nôbâ. Only after describing its destruction does the narrator speak of the camp around Sâbâ."),
    visit("tribute/noba","Nôbâ","What does Nôbâ name?",94,
      "Nôbâ is named as the target of devastation. The chapter calls Sâbâ a city but leaves the extent of Nôbâ open. The next movement is back to the environs of Sâbâ."),
    visit("tribute/camp","Sâbâ","The camp outside",94,
      "This time the army encamps around Sâbâ. The narrative gives the reach of the destruction from here to the border of Egypt without naming intervening places."),
    visit("tribute/border","Egyptian border","Gifts from two kings",94,
      "The kings of Medyâm and Egypt send gifts out of fear. The account reaches an Egyptian frontier without naming Mesrîn or describing a crossing into Egypt."),
    visit("tribute/return","Dabra Mâkĕdâ","A fresh departure",94,
      "The city of government appears between the gifts from two kings and a fresh encampment. The narration gives no list of the bearers and no timetable for the return."),
    visit("tribute/abat","’Ab‘ât","Another encampment",94,
      "The last named camp stands between the return to the city of government and the war on India. No port or intervening sea passage appears in this account."),
    visit("tribute/india","India","A claim of homage",94,
      "The chapter claims that the king of India brings tribute in person. Its concluding comparison gives the wagons a day for three months’ ordinary travel. Neither claim supplies a surveyed itinerary.",event("gifts-east","The closing boast")));
  const kaleb = route("Kâlêb in the prophecy","Chs. 116–117",
    "Gregory’s answer about the chariot includes a prophecy of persecution and a conflict over succession. The division of the earth recalls the book Domitius says he found.",
    visit("kaleb/alliance","Jerusalem","An alliance against Jews",[19,20,116,117],
      "The prophecy brings Justinus and Kâlêb together in Jerusalem. They exchange gifts and divide the earth. Their pact calls for the destruction of Jews. Its division of the world echoes the manuscript Domitius says he found.",event("alliance","The two rulers")),
    visit("kaleb/house","Royal house","The elder son stays behind",117,
      "In the prophecy Kâlêb leaves his firstborn Israel behind and returns to his royal house in Ethiopia. He gives thanks and resolves to offer his own body in praise.",event("withdraw","Kâlêb’s retirement")),
    visit("kaleb/cloister","Monastery","The younger son appointed",117,
      "Kâlêb is to make his youngest son Gabra Masḳal king and withdraw into a monastery. This chapter gives no monastery name. News of the appointment will bring a challenge.",event("brothers","The disputed succession")));
  const brothers = route("Gabra Masḳal in the prophecy","Ch. 117",
    "Kâlêb’s sons contend over Zion. The chariot that once bore her can now be given to a different heir. Their father’s prayer joins theirs in the divine response.",
    visit("brothers/army","Royal house","A rival for Zion",117,
      "Gabra Masḳal, appointed by Kâlêb, raises troops at the challenge from the king of Nâgrân. His journey begins in a chariot. The royal house stands for his appointment. His departure point is unnamed."),
    visit("brothers/sea","Sea of Lîbâ","A night of prayer",117,
      "The brothers meet at the narrow end of the sea. They fight and both pray from sunset until dawn. God hears both sons and the penitent father before separating their inheritances.",event("brothers","The brothers appeal")),
    visit("brothers/choice","Father’s throne","The chariot without Zion",117,
      "God directs the younger son to choose Zion and reign openly on his father’s throne. Israel receives the chariot and a hidden reign. The assembly closes by affirming the prophecy and blessing the hearers.",event("choice","The two inheritances"),event("amen","The assembly answers")));
  const routes = [son,king,envoy,merchant,queen,captain,four,priest,elders,younger,famine,approach,war,tribute,kaleb,brothers];

  // Only the first three legs are projected roads. Keep the last arrow
  // for the audience out of Egypt. Both travellers reach an unnamed site.
  const leg = (from,to,bend) => ({
    from, to, directed:true, via:[.25,.5,.75].map(t => anchors[from].map((v,i) =>
      round(v+(anchors[to][i]-v)*t+bend[i]*Math.sin(Math.PI*t)))),
  });
  const passages = [leg("Gâzâ","Jerusalem",[-1,-12]),leg("Jerusalem","Gâzâ",[4,14]),
    leg("Alexandria","Kâhĕrâ",[-19,11])];
  const roads = passages.map(p => ({ kind:"highway", minZoom:1, points:[anchors[p.from],...p.via,anchors[p.to]] }));
  const land = { coast:shores(projected,terrain.coast), lakes:shores(projected,terrain.lakes),
    rivers:streams(projected,terrain.rivers), roads };
  const arrow = (points,tint,scale=1) => {
    const i = Math.floor(points.length/2), [x,y] = points[i];
    const angle = Math.atan2(points[i+1][1]-points[i-1][1],points[i+1][0]-points[i-1][0]);
    return place(shape([[-8,-5],[7,0],[-8,5],[-5,0]],"roof",tint),x,y,{turn:angle*180/Math.PI,scale});
  };
  const trails = roads.map(r=>arrow(r.points,red));
  function trail(from,to,tint,via,mode="land") {
    const a = estimates[from], b = estimates[to];
    const mids = via || [a.map((n,i)=>(n+b[i])/2 + (i ? -5 : 0))];
    const points = [a,...mids,b];
    passages.push({from,to,directed:true,mode,via:mids});
    trails.push(line(smooth(points,14),1.35,"cable"),arrow(points,tint,.86));
  }
  function row(tint,...names) {
    for (let i=1;i<names.length;i++) trail(names[i-1],names[i],tint);
  }
  function gap(from,to,reason) {
    passages.push({from,to,directed:true,break:reason});
  }
  gap("Ethiopia","Gâzâ","Chapter 33 sends the young man straight to the neighbourhood of Gâzâ without naming intermediate stops.");
  gap("Gâzâ","Mesrîn","The border of chapter 53 has no plotted coordinates. Change from geographic bearings to the company’s own reckoning.");
  row(blue,"Mesrîn","Takkazî camp");
  trail("Takkazî camp","Sea of Eritrea",blue,[[936,398]],"air");
  trail("Sea of Eritrea","Ḳâdês",blue,[[1057,396]],"air");
  row(blue,"Ḳâdês","Medyâm","Bêlôntôs");
  gap("Gâzâ","Envoy’s audience","The place where Solomon meets Pharaoh’s messenger after leaving Gâzâ is unnamed in chapter 59.");
  gap("Kâhĕrâ","Envoy’s audience","The envoy gives Cairo as the place he saw the other travellers, leaving the next stages of his embassy untold.");
  gap("Envoy’s audience","Jerusalem","Solomon goes into his tent to lament in chapter 60. Chapter 61 brings him back to Jerusalem without retracing the outward road.");
  gap("Jerusalem","Ethiopia","Chapter 23 follows Tâmrîn back to his queen without naming any stops between the two courts.");
  gap("Gâzâ","King’s throne","The heading of chapter 35 shifts to the commander sent to meet the party. The merchant speaks again at court in chapter 36.");
  gap("Ethiopia","Jerusalem","The queen travels without a pause in chapter 24. The account gives no course for her caravan.");
  gap("Jerusalem","Royal lodgings","Chapter 25 moves from the city to rooms provided near Solomon. The chambers in this panel have no surveyed positions.");
  trail("Royal lodgings","Palace",red,[[1351,142],[1362,174],[1353,203]]);
  gap("Palace","Chamber","Chapters 29–30 turn from a feast to two beds and a jar of water. There is no plan of the royal rooms.");
  row(red,"Chamber","Bâlâ Zadîsârĕya","Ethiopia");
  gap("Jerusalem","Horse ground","Joas first meets the visitor away from court. Chapter 35 gives no name for their meeting place.");
  trail("Horse ground","Palace",gold,[[890,173],[1074,167],[1248,175]]);
  trail("Palace","King’s Gate",gold,[[1240,258],[1132,267],[1036,258]]);
  row(gold,"King’s Gate","King’s throne");
  gap("King’s throne","Sanctuary","The welcome in chapter 36 gives way to a separate occasion in chapter 39 when Joas and Zadok confer sovereignty.");
  trail("Sanctuary","Azâryâs’s house",purple,[[1063,292]]);
  trail("Azâryâs’s house","Sanctuary",purple,[[1064,319]]);
  row(purple,"Azâryâs’s house","Wagons");
  gap("Wagons","Takkazî camp","The travelling party goes by way of Gâzâ and Mesrîn. The disclosure waits until chapter 53, when the wagons are lowered.");
  gap("Palace","Sanctuary","Zadok’s errand of chapter 51 is described retrospectively in chapter 56. The order gives no street route.");
  gap("Sanctuary","Wagons","The gift occurs before departure in chapter 52. The text leaves the precise place where the priest handed it over unnamed.");
  gap("Wagons","Palace","The account leaves the travelling party and turns back to the king’s questions in chapter 56.");
  row(purple,"Philistine camp","Dagon’s house","Judah","Threshing floor","Zion’s house");
  gap("Jerusalem","Sea coast","The account of ’Adrâmî returns to the lifetime of Solomon and names no port at the end of the escort.");
  row(gold,"Sea coast","Rômê");
  row(blue,"Canaan","Pharaoh’s city","Pharaoh’s room");
  trail("Pharaoh’s room","Canaan",blue,[[1179,822],[1050,828],[910,823]]);
  gap("Jerusalem","Waḳêrôm","Chapter 84 starts again in Jerusalem. Its single day to Waḳêrôm supplies no connecting road from Bêlôntôs in chapter 55.");
  gap("Waḳêrôm","’Azyâbâ road","The narrator sends messengers by ship, turns to Mâkĕdâ and returns to the king approaching the same city. There is no reverse journey along the road.");
  row(red,"’Azyâbâ road","Waḳêrôm","Masas","Bûr","Dabra Mâkĕdâ");
  trail("Dabra Mâkĕdâ","Fortress",purple,[[631,607]]);
  gap("Fortress","Dabra Mâkĕdâ","Attention shifts from the guards at Zion’s pavilion to the queen’s gifts on the third day. The account stays with the celebrations.");
  trail("Dabra Mâkĕdâ","House of Zion",purple,[[477,626]]);
  trail("Dabra Mâkĕdâ","Mâya ’Abaw",gold,[[649,621],[678,677],[660,730]]);
  trail("Mâya ’Abaw","Zâwâ",gold,[[675,797]]);
  trail("Zâwâ","Gêrrâ",gold,[[577,888]]);
  trail("Gêrrâ","City of Zion",gold,[[419,897]]);
  gap("City of Zion","Dabra Mâkĕdâ","After a stay of three months the wagons move on to the city of government. Chapter 94 does not specify the road back.");
  gap("Dabra Mâkĕdâ","Sâbâ","Chapter 94 gives a single day to Sâbâ without naming any intervening stage.");
  trail("Sâbâ","Nôbâ",red,[[151,747]]);
  trail("Nôbâ","Sâbâ",red,[[157,774]]);
  trail("Sâbâ","Egyptian border",red,[[193,816]]);
  gap("Egyptian border","Dabra Mâkĕdâ","Gifts from two kings intervene before the return to the city of government in chapter 94.");
  gap("Dabra Mâkĕdâ","’Ab‘ât","The narrator shifts to a new campaign without specifying the distance to this camp.");
  trail("’Ab‘ât","India",blue,[[229,864]]);
  gap("Jerusalem","Royal house","In the final prophecy Kâlêb returns from the division of the earth. The royal house has no named city.");
  row(red,"Royal house","Monastery");
  trail("Royal house","Sea of Lîbâ",purple,[[902,867],[986,864],[1074,869]]);
  row(purple,"Sea of Lîbâ","Father’s throne");
  // Keep each scene tied to the sequence it illustrates. The carrier
  // beneath the purple folds is never visible, just as on the board.
  const key = group(
    place(wagon(),516,365,{scale:.57}),
    rider(788,204,{scale:1.4,plain:true}),
    throne(1161,206,{scale:1.04,cloth:red}),
    altar(1161,295,{scale:1.27,cloth:purple}),
    candle(940,291,{scale:2.1}),candle(997,291,{scale:2.1}),
    shape([[945,292],[949,267],[984,267],[993,292],[969,288]],"roof",purple),
    shape([[959,268],[968,288],[959,291]],"interior","#c99eba"),
    shape([[975,268],[981,289],[990,291]],"interior","#c99eba"),
    // A single sail to distinguish the messengers from the wagons.
    shape([[46,663],[69,665],[126,663],[146,650],[132,675],[64,675]],"roof","#824639"),
    line([[89,665],[89,624]],1.9),
    shape([[85,626],[85,658],[52,654]],"interior","#ead7ad"),
    shape([[93,626],[128,658],[93,655]],"interior","#ecd5ac"),
    line([[52,683],[72,680],[90,683],[108,680],[127,683]],1.2,"cable"),
    cart(789,577,{scale:2.2,flip:true}),
    throne(1299,879,{scale:.82,cloth:purple}),
    // Solomon sends a written reply to Balṭâsâr.
    shape([[797,665],[858,662],[862,703],[801,705]],"interior","#f4ddb2"),
    line([[797,665],[829,688],[858,662]],1.2),
    shape(ring(830,688,6),"roof",red),
  );
  titles["84 · Messengers sail to Mâkĕdâ"]=[273,668,0,16,"plain"];
  const paper = (x,y) => shape([[x,y],[x+688,y],[x+688,y+468],[x,y+468]],"interior","#eddfbb");
  const tent = (x,y,w,tint) => place(group(
    shape([[-45,2],[-29,-16],[0,-56],[26,-20],[47,2],[19,-1],[0,2],[-18,-1]],"roof",tint),
    shape([[-14,1],[0,-45],[14,1]],"interior","#743b2d"),
    shape([[-34,-9],[0,-53],[-16,-2]],"interior","#e2b776"),
    shape([[0,-53],[33,-13],[16,1]],"interior","#f9e8c8"),
    line([[-47,4],[0,-55],[47,4]],1.15),
    line([[0,-62],[0,-54]],2.4),
  ),x,y,{scale:w/90});
  const camp = group(tent(499,773,60,"#c3a377"),tent(346,781,72,gold),tent(423,807,73,red));
  const scene = group(paper(706,6),paper(6,486),paper(706,486),trails,figures,key,camp);
  return {
    name:"Who saw the wagons?", sources:groundSources, anchors, passages, scene, land,
    geography:{chart:"land", climate:"none", cartouche:[199,62], compass:[463,93], panels:{x:[700],y:[480]},
      scale:{ ...fit.scale,label:"100 km at 31° N · diamonds estimated",width:round(fit.scale.width) }},
    places:{ settlements,estimates,titles,regions:{
      "The crossings at Gâzâ":[316,22,367,435],"The envoy’s way":[19,135,338,321],
      "Mother and son":[711,23,662,446],"David in Ethiopia":[21,488,671,451],"Reports and prophecy":[710,487,671,449],
    }},
    note:"Only the upper left map has a scale. Its shores, waters and city points follow Natural Earth v5.1.2, except Gâzâ from Pleiades contributors (CC BY 3.0). Arrows separate the two directions at Gâzâ. People there saw wagons aloft but could not identify the load. Pharaoh’s envoy reports an encounter at Cairo. The diamonds in the other panels follow scenes in Budge’s text. Read them as sequences, with breaks where the account changes setting. Their positions, the road bends and the illustrations are schematic. Chapter 92’s enormous boundary circuit belongs to a claim of dominion. Select the House of Zion to follow its names.",
    books:books("Budge, 1922. The four city points give bearings only. Neither the location of the camp by the Takkazî nor that of the envoy’s audience can be established here. Chapter 55 brings the wagons to Bêlôntôs. Chapter 84 restarts the return from Jerusalem. Chapter 94 reports conquests within the tale. Gregory’s closing prophecy imagines a later struggle over Zion. None of these passages establishes a historical transfer, a modern frontier or a present repository.",routes),
  };
}
write(companion+"-land", map);

function timeline() {
  const tracks = [
    ["news","News","Reports and rumours","#265975"],
    ["road","The road","Caravans and armies","#916334"],
    ["house","The throne","Rulers and heirs","#9a382b"],
    ["ark","The sanctuary","Zion and the Law","#67417d"],
    ["reading","The assembly","Stories and prophecy","#366449"],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));

  const parts = [
    ["beginnings","Before the queen",[
      ["heaven",1,"ark","Heavenly Zion","The 318 Fathers begin before the creation of angels or humans. They say God made Zion for the divine glory. The later language of a second Zion looks ahead to the birth of Christ."],
      ["adam",3,"house","Adam’s kingdom","God appoints Adam to rule what he has made. The first king’s expulsion from the Garden sets a condition on royal power from the start."],
      ["flood",8,"road","Eight survive","The Flood leaves eight people alive. Even the animals saved from the waters are counted differently according to whether the text classes them as clean or unclean."],
      ["covenant",10,"ark","An oath by Zion","God swears by himself and by the Tabernacle to bring it down to Noah’s descendants. The sign in the clouds answers the fear of another Flood."],
      ["promise",14,"news","Abram hears","God promises Abram a great name and tells him that seven generations later the Tabernacle will descend and travel with his seed."],
      ["reuben",16,"house","Reuben displaced","In the account of Jacob’s sons, Reuben loses the kingdom after sleeping with his father’s wife. It gives power instead to the younger Judah."],
      ["copy",17,"ark","A likeness in gold","God allows Moses to make a likeness of the heavenly dwelling in wood overlaid with gold and to place the two tables of the covenant in it. The chapter distinguishes the spiritual original from the craftsman’s work."],
      ["book",19,"reading","Domitius reads","Domitius says he found a manuscript among the books and royal treasures in the church of Sophia. It assigns the world to the rulers of Rôm and Ethiopia.","discovery"],
      ["division",20,"house","A divided earth","The division starts from the middle of Jerusalem. The manuscript claims descent from Solomon for both rulers and makes the Ethiopian ruler the elder son."],
    ]],
    ["queen","The queen’s journey",[
      ["merchant",22,"road","Tâmrîn","The merchant Tâmrîn enters the account through Solomon’s building project. He stays to learn how the king judges cases, teaches and deals with his household."],
      ["report",23,"news","A merchant’s tale","Back in Ethiopia Tâmrîn tells the queen about Solomon. What she hears makes her want to meet him."],
      ["set-out",24,"road","797 camels","Mâkĕdâ sets out in search of wisdom. Budge counts 797 loaded camels. The mules and asses also carry loads but go uncounted."],
      ["gifts",25,"house","Gifts in Jerusalem","The queen brings gifts to Jerusalem. Solomon provides lodging for her in the palace."],
      ["request",28,"news","Six months","The queen sends Solomon word that she wants to leave after six months. She hopes his teaching will bear fruit among her people."],
      ["feast",29,"house","The feast","Solomon arranges to make the queen thirsty with peppered food and vinegar in her drinks. At night she asks him to swear that he will not take her by force."],
      ["water",30,"reading","Oath and dream","Solomon makes her swear in turn to take nothing by force. He catches her reaching for the water he has left in sight. To drink she releases him from his oath. His dream of a moving sun follows."],
      ["sign",31,"news","Solomon’s ring","As Mâkĕdâ leaves, Solomon gives her a ring by which he might recognise a child. He tells her of the sun moving from Israel to Ethiopia."],
      ["birth",32,"house","A son is born","Nine months and five days after parting with Solomon the queen reaches Bâlâ Zadîsârĕya. She gives birth there.","birth"],
      ["home",32,"road","Home to Ethiopia","The queen waits until she completes her purification before returning to her country."],
    ]],
    ["son","The son’s journey",[
      ["send",33,"road","A charge to Tâmrîn","The queen charges Tâmrîn with taking her son to his father and bringing him home."],
      ["likeness",34,"news","Two Solomons?","Some in Gâzâ believe they have seen Solomon. Riders go to Jerusalem and find the king there."],
      ["name",35,"house","Bayna Leḥkem","The king’s commander meets the young man. Budge gives his name here as Bayna Leḥkem."],
      ["refuse",36,"house","The ring returns","Solomon acknowledges his son before the ring appears. The young man asks for a fringe of Zion’s covering and resists pressure to stay."],
      ["firstborn",38,"news","Eldest sons","Unable to keep his son, Solomon asks the councillors to let their own firstborn accompany him and take corresponding places beside him in Ethiopia."],
      ["anoint",39,"house","They call him David","Zadok and Joas pronounce sovereignty over the young man in Jerusalem. He leaves his anointing with a king’s name."],
      ["commands",42,"ark","The commandments","The instructions to the departing company include the commandments. The speaker recalls the deliverance from Egypt before forbidding other gods."],
    ]],
    ["secret","The hidden gift",[
      ["wood",45,"ark","Woodwork","Azâryâs pays a carpenter out of the money pooled by his companions. He proposes to conceal Zion and keep the secret from the new king until they have travelled far."],
      ["transfer",48,"ark","Zion goes into hiding","An angel directs the four men. They cover the boards in the sanctuary and hide Zion for seven days and nights. The narrator insists that God willed the removal."],
      ["loading",50,"road","The night load","The men put Zion on a wagon with dirty clothes and stores. Solomon sees Jerusalem mourning from the palace roof. The narrator says the city feels its loss before it knows what has happened."],
      ["order",51,"ark","Solomon’s order","Solomon sends Zadok to change the covering. He expects Zion to stay in Jerusalem."],
      ["gift",52,"house","Zadok hands over cloth","David delights in the covering. Azâryâs hints at a greater joy."],
      ["lift",52,"road","Michael leads","Under Michael’s guidance the wagons and their company travel above the ground."],
      ["halt",53,"road","Gâzâ","The travellers halt by the city Solomon gave the queen."],
      ["border",53,"road","A day to Mesrîn","From Gâzâ the travellers reach the Egyptian border in one day. The men marvel that the distance would take thirteen days to march."],
      ["camp",53,"news","David learns of Zion","At the Takkazî camp David promises secrecy. His companions tell him Zion has come with him. His joy recalls his grandfather David.","revelation"],
      ["praise",54,"ark","David salutes Zion","The new king bows in front of Zion. In his prayer God can overrule wise counsellors and raise the poor from the depth."],
      ["waves",55,"road","Over the sea","The wagons rise above the Sea of Eritrea. The company pauses opposite Sinai at Ḳâdês, then passes through Medyâm to camp on the Ethiopian frontier at Bêlôntôs."],
    ]],
    ["search","The pursuit",[
      ["inspection",56,"ark","Zadok finds boards","The priest remembers three coverings. Asked if he checked what lay underneath, he admits he did not. He returns and finds the imitation pedestal.","discovery"],
      ["alarm",57,"house","Benaiah cries out","The commander finds Zadok unconscious, checks for breath and then looks for Zion himself. His cry carries to the royal house. Solomon issues orders to capture his son."],
      ["witnesses",58,"news","What Gâzâ saw","Solomon hears about the wagons from the people of Gâzâ. They cannot tell him whether Zion was aboard."],
      ["envoy",59,"news","Pharaoh’s envoy","After Gâzâ, Solomon hears an envoy describe meeting the travellers in Cairo. The envoy reports that Egyptian priests attributed the fall of their idols to Zion’s presence."],
      ["return",61,"road","Solomon returns","Solomon comes back to Jerusalem and weeps with the elders. The narrative leaves the son’s journey out of view until chapter 84."],
    ]],
    ["other","Solomon’s other sons",[
      ["captivity",61,"reading","An earlier capture","The elders recall the Philistines taking Zion. Dagon falls and the captors send her back with gold offerings on a wagon drawn by camels. The elders invoke this story to console Solomon."],
      ["silence",63,"news","Silence agreed","The elders promise Solomon in the House of God to keep the loss of Zion from other peoples. The account gives eleven years before his heart turns aside."],
      ["thread",64,"ark","A scarlet thread","Pharaoh’s daughter strings a thread across the door of her gods. Bound by an oath to obey her, Solomon bends and kills three locusts. She calls the act a sacrifice."],
      ["mercy",65,"reading","Can he be forgiven?","The archbishops ask whether God has shown mercy to the king for worshipping idols. The reply places his name in the Book of Life."],
      ["pearl",68,"ark","The Pearl","The angel traces the Pearl through a succession of ancestors. It passes from Solomon to Rehoboam, bypassing both the king of Ethiopia and ’Adrâmî. This is the angel’s account of the line leading to Mary.","revelation"],
      ["succession",70,"house","Rehoboam reigns","Zadok anoints Rehoboam. The new king rides the royal mule. Solomon dies before his son can return. They bury Solomon in the tomb of his father David.","death"],
      ["youngest",72,"road","The youngest sons","The account turns back to Solomon arranging a third kingdom. He sends ’Adrâmî and the youngest sons to Rômê. Balṭâsâr gives the young man his eldest daughter."],
      ["vineyard",73,"house","Sheep in the vines","’Adrâmî judges compensation by the extent of the damage to the vines. The king and the city accept him. He directs the kingdom after Balṭâsâr dies."],
      ["babylon",76,"news","A royal substitution","A servant takes the son of Karmîn to the queen of Babylon after she gives birth to a wingless bird. The boy raised as the king’s heir becomes Nebuchadnezzar."],
      ["samson",81,"reading","Samson’s heir","Akamḥêl asks why he is not king, murders his rival and takes the throne. This violent succession serves the narrator’s claim that even the Philistine kingdom belongs to Shem’s line."],
      ["heirs",83,"house","Two inheritances","The narrator assigns realms to Ishmael’s children and to Isaac, then reads Noah’s blessing of Shem as referring to Christ. The list closes the digression before the return to David’s journey."],
    ]],
    ["capital","The return retold",[
      ["resume",84,"road","A day to Waḳêrôm","The narrator resumes the son’s journey by giving him a single day from Jerusalem to Waḳêrôm."],
      ["messengers",84,"news","Messengers sail","Messengers take ship to bring Mâkĕdâ the news of her son’s kingship and Zion’s arrival. The queen sends a herald through her country."],
      ["road",84,"road","’Azyâbâ road","The account turns from the queen’s preparations back to her son’s approach by road."],
      ["city",84,"road","Waḳêrôm again","The city named at the opening of the chapter appears again in the account of the road to the capital. The repetition need not mean two visits."],
      ["masas",84,"road","Masas","Masas follows the second mention of Waḳêrôm."],
      ["bur",84,"road","Bûr","The travellers ascend to Bûr before reaching the capital."],
      ["capital",84,"house","Dabra Mâkĕdâ","The young king arrives in the capital the queen built and named for herself."],
      ["fortress",85,"ark","Zion on the height","The queen dances. Tents are pitched on the plain by water. Zion is set on the fortress of Dabra Mâkĕdâ with a watch of three hundred sword bearers."],
      ["throne",86,"house","The handover","In Ethiopia the queen transfers her throne and wealth to her son. Here she makes him king in her own country."],
      ["oath",87,"news","The nobles swear","Mâkĕdâ makes the nobles swear by Zion to exclude women from the throne and reserve it for the male descendants of David, Solomon’s son."],
      ["teachers",89,"reading","Teachers of the Law","Mâkĕdâ asks the men who guard Zion to teach her people. Their answer will shape the laws of the kingdom."],
      ["renewal",92,"ark","A horn of oil","Azariah anoints David in the House of Zion. The account sets out ordinances for the realm and traces its claimed boundary from Gâzâ all the way round to Gâzâ again."],
    ]],
    ["campaign","The first war",[
      ["memorial",93,"reading","The Law deposited","The narrator records that the people wrote down the Law and names for future generations. The text gives two possible days for Zion’s arrival, then turns to a polemic about the faith of Rômê."],
      ["levites",94,"road","The Levites march","Three months pass before the campaign. The king and his mother leave the capital with Zion. Israelite warriors surround the Levites who carry the Tabernacle."],
      ["destruction",94,"house","Zâwâ and Gêrrâ","The army destroys Zâwâ with Ḥadĕyâ and moves on to Gêrrâ. The tale describes the victims there as vipers with human faces and asses’ tails.","battle"],
      ["gifts-east",94,"news","Tribute claimed","The narrative reports attacks on Nôbâ and Sâbâ and gifts from the kings of Egypt and Medyâm. After a camp at ’Ab‘ât it claims homage from the king of India."],
    ]],
    ["interpretation","Reading the signs",[
      ["cross",95,"reading","Zion and the Cross","The argument ranks the Ethiopian ruler first because of Zion and the ruler of Rômê next because of the wood of the Cross. It then turns to the Pearl and the birth of Christ."],
      ["rods",98,"ark","Twelve rods","The rods of the twelve houses are shut away until morning. Aaron’s bears the name of Levi. Its flowering identifies the priestly house in a passage that goes on to interpret the wood of the Cross."],
      ["servants",99,"house","Two servants","A king sees a strong servant injure a weaker one and comes down to intervene. The parable identifies the aggressor as Satan and the victim as Adam."],
      ["types",103,"reading","Altar and tomb","The Tabernacle is read through the altar and the table placed upon it. The interpreter sees in that table a likeness of the grave of Christ."],
      ["entry",107,"road","Entry into Jerusalem","The narrator gathers prophetic voices around Christ’s entry into Jerusalem. Isaiah’s call for the city to shine opens the sequence."],
      ["accusation",108,"news","A hostile reading","The narrator groups prophetic sayings under an accusation against Jews collectively. This anti-Jewish reading shapes the chapters on the Crucifixion and judgment."],
      ["nails",109,"ark","Wood and nails","The interpreter assembles sayings attributed to Moses, David and others about the Crucifixion. The nails that pierce hands and feet here will figure in the prophecy about Rômê."],
      ["rising",110,"reading","Resurrection","After the sayings about the Crucifixion, the interpreter gathers words ascribed to David and other prophets as forecasts of Christ’s resurrection."],
      ["ascent",111,"news","A foretold return","A gathering of sayings about the Ascension also looks ahead to the Second Coming and the judgment of the living and the dead."],
      ["isaac",112,"house","Isaac and the ram","The interpreter turns from what prophets said to what their own lives are supposed to foreshadow. Isaac survives through the substitution of a ram."],
    ]],
    ["close","Gregory’s prophecy",[
      ["bridle",113,"road","A horse in the sea","Asked how long the rival powers will keep their gifts, Gregory predicts the capture of a king by the Persians. The horse bearing the bridle made with nails of the Cross will perish at sea."],
      ["seals",114,"ark","Three seals","At the foretold return of Zion the seals are opened. The tablets, manna and Aaron’s rod are displayed. The speaker turns the revelation into a polemic against Jews."],
      ["judgment",115,"reading","Judgment","The speech imagines punishment of Jews collectively. For Christians it describes a range of penalties, from a whole day to a single hour, with some absolved after trial."],
      ["chariot",116,"news","Will the chariot stay?","The archbishops ask Gregory to distinguish the fate of the chariot from that of Zion. He says the chariot will remain and introduces a prophecy of persecution in Nâgrân and Armenia."],
      ["alliance",117,"house","Pact","The prophecy brings Justinus and Kâlêb to Jerusalem to divide the world. Their alliance calls for the destruction of Jews. The claim belongs to the book’s antisemitic polemic."],
      ["withdraw",117,"road","Kâlêb withdraws","Kâlêb is to leave his firstborn Israel behind, go back to Ethiopia, appoint his youngest son Gabra Masḳal and enter a monastery."],
      ["brothers",117,"house","A night at Lîbâ","The sons contend at the narrow end of the Sea of Lîbâ. Both pray through the night. God hears their pleas together with their father’s prayer.","battle"],
      ["choice",117,"ark","A divided gift","The prophecy separates the chariot from Zion. Gabra Masḳal receives Zion and rules openly on his father’s throne. Israel chooses the chariot and receives a hidden reign.","divergence"],
      ["amen",117,"reading","The assembly replies","The listeners declare the speaker’s account consistent with the book of Domitius. A blessing and repeated Amen close the prophecy."],
      ["colophon",118,"news","Isaac’s request","In the colophon Isaac asks for prayers for himself and the others who worked on the book. He reports a translation through Arabic from a Coptic manuscript. This is his account of its transmission."],
    ]],
  ];
  const chapters = [...new Set(parts.flatMap(p=>p[2].map(s=>s[1])))];
  const { sources, claim, books } = reading(chapters);
  const events = [], segments = [], eras = [], ticks = [];
  const byId = new Map();
  for (const [segment,label,scenes] of parts) {
    const t0 = events.length+.5, t1 = t0 + scenes.length;
    segments.push({id:segment,t0,t1,mode:"linear",weight:segment==="search" ? 9 : scenes.length,breakAfter:["search","other","campaign"].includes(segment)});
    eras.push({id:segment,t0,t1,segment,label});
    for (const [id,ch,track,name,note,kind="milestone"] of scenes) {
      const t = events.length + 1;
      const cited = claim(ch,note);
      if (id==="colophon") cited.locator = "Colophon";
      const scene = {id,track,name,date:cited.locator,t,readingOrder:t,segment,era:segment,kind,
        major:true,certainty:"canonical",books:[title],...cited};
      events.push(scene);
      byId.set(id,scene);
    }
    for (const ch of new Set(scenes.map(s=>s[1]))) {
      const positions = events.filter(e=>e.segment===segment && e.refs[0]===chapters.indexOf(ch)).map(e=>e.t);
      ticks.push({ t:(positions[0]+positions.at(-1))/2,segment,label:ch===118?"End":String(ch),major:true });
    }
  }
  const links = [
    ["book","division","Two thrones","The manuscript Domitius reports finding explains why the next chapter starts from Jerusalem to divide the earth."],
    ["report","set-out","A reason to go","Tâmrîn’s account moves the queen to seek Solomon’s wisdom."],
    ["birth","home","The queen waits","The birth and purification precede the return to Ethiopia."],
    ["send","likeness","A mistaken identity","The young man travels to see his father. At Gâzâ some take him for his father."],
    ["order","gift","The outer covering","Zadok delivers the covering as Solomon instructed."],
    ["border","camp","The travellers speak","After marvelling at their speed the men take David into their confidence."],
    ["inspection","witnesses","Solomon enquires","After the boards come to light Solomon pursues the company and questions the people of Gâzâ."],
    ["return","captivity","The elders look back","Solomon’s grief prompts the elders to recall an earlier capture of Zion and the test of the two camels.","retrograde"],
    ["thread","mercy","A question of mercy","Solomon’s act at the door prompts the archbishops to ask whether he can be forgiven."],
    ["resume","messengers","News goes by sea","On reaching Waḳêrôm the party sends messengers to the queen."],
    ["bur","capital","The last ascent","The king comes to his mother’s capital after the ascent to Bûr."],
    ["throne","oath","Succession secured","The queen binds the nobles to uphold the new line of kings after yielding her throne."],
    ["brothers","choice","A double answer","The prayers of both sons and their father are heard. The prophecy now gives each son a different sign of rule."],
  ].map(([from,to,label,note,kind="causal"]) => {
    const numbers = [...new Set([from,to].map(id => chapters[byId.get(id).refs[0]]))];
    return {from,to,label,shortLabel:label,kind,books:[title],...claim(numbers,note)};
  });
  // These are separate paths through the chronicle. A visit follows an
  // event by id so the book-local references follow any change of order.
  function thread(key,name,note,steps) {
    const visits = steps.map(([id,label,point]) => {
      const e = byId.get(id);
      return {id:key+"/"+id,place:e.name,label,locator:e.locator,note:point,refs:e.refs};
    });
    return {name,major:true,note,stops:visits.map(v=>v.place),visits,refs:[...new Set(visits.flatMap(v=>v.refs))]};
  }
  const routes = [
    thread("reports","From report to report",
      "The merchant’s report brings the queen to Solomon. The news of Zion reaches the queen by ship. The road in chapter 84 belongs to her son.",[
        ["merchant","A merchant watches","Tâmrîn wants to know how the king answers people. He watches him correct mistakes and give orders even to servants. He will carry home a description of conduct as well as goods."],
        ["report","What the queen can hear","The report comes in instalments every morning. The queen first thinks the way too long and difficult, then repeatedly asks to hear more."],
        ["set-out","What wisdom costs","The queen values wisdom above treasure. The narrator makes the cost of pursuing it visible in the scale of the caravan."],
        ["gifts","A king at work","The king gives instructions about tools and measures to the metalworkers and masons. The building project through which Tâmrîn met him is still under way."],
        ["sign","The dream retold","The ring is for a possible child. Solomon’s account of his dream suggests another possibility, that the country of the queen might be blessed through her."],
        ["birth","Where the count begins","The count of nine months and five days begins at the parting. That interval gets Mâkĕdâ to the country of the birth, still short of home."],
        ["home","The boy’s questions","The boy asks about his father. His mother points to the distance and difficulty of the road, objections much like the ones she had once felt herself."],
        ["send","Two messages","The queen gives her son a private sign and gives the escort a public charge. Only a return will let the young man take up sovereignty in Ethiopia."],
        ["likeness","A question for the watchmen","The mounted spies reach Jerusalem and find Solomon there. Their description of the stranger’s looks tells the king more than they know."],
        ["name","A second crowd","The young man reaches the King’s Gate. Spectators go back inside to check whether Solomon is still on his throne, then come out to look at the visitor again."],
        ["refuse","An unnecessary proof","The visitor offers his mother’s ring along with a request for a fringe of cloth. Solomon insists that resemblance has already proved the relationship."],
        ["anoint","The procession","The name follows the anointing. On the royal mule David goes round Jerusalem while the crowd imagines an Ethiopian realm stretching from Egypt toward India."],
        ["wood","An abandoned proposal","Azâryâs first speaks of digging a hole. He also wants the king kept in ignorance until the party is well away. That second part of the plan survives."],
        ["transfer","Where the men return","After carrying Zion home the men go back to put wood where she stood. They close the doors behind them. The place of concealment is a house."],
        ["order","Which way to pray","Solomon tells Zadok to instruct David to turn toward Jerusalem when praying. His instructions assume that the sanctuary will keep its treasure."],
        ["gift","Two listeners","Azâryâs hints that the Lady herself matters more than her covering. His father hears him and carries on making arrangements for his son’s future office."],
        ["lift","The size of the gap","The account distinguishes the height above ground of beasts and wagons from the smaller interval between riders and their animals. Michael shields the company from heat."],
        ["halt","The mother’s city","On the return the teller calls Gâzâ the city of the king’s mother and recalls Solomon’s gift of the city. She is absent from the scene."],
        ["border","An absence of fatigue","The young men measure the marvel by the condition of the animals too. After so much ground, neither people nor beasts are hungry or thirsty."],
        ["camp","The secret spreads","Only after clearing the camp and obtaining a promise do the men tell David. By the end one neighbour tells another and the whole camp rejoices."],
        ["inspection","A question about yesterday","The king asks about the previous exchange of coverings. The answer tells him how little Zadok had to see to carry out the order."],
        ["witnesses","Two counts in one chapter","Horsemen bring back a report of nine days since the travellers left Egypt. The people of Gâzâ tell Solomon three days. The reports come from different places."],
        ["envoy","A messenger interrupted","Solomon questions the envoy before he can present Pharaoh’s gift. In return the envoy asks why a wise king would give away the Tabernacle."],
        ["return","Grief before argument","The elders weep with Solomon before offering counsel. The king and Zadok embrace and fall silent where Zion had been."],
        ["resume","The party reappears","Singing, pipes and wagons announce the travellers’ return to the foreground. The account starts its measure of a day in Jerusalem."],
        ["messengers","A change of messenger","First a party goes by ship to Mâkĕdâ. Then a herald goes through the lands she rules, asking the people to meet both her son and Zion."],
        ["road","Perfumes before the road","The queen gathers scents from India and other lands in the city of government. Only then does the story give the road by which her son approaches."],
        ["city","Two functions of one name","At the first mention Waḳêrôm marks the end of an extraordinary day. At the second it ties a named road to the remaining approach."],
        ["masas","A change of measure","From Masas onward the account names places and describes a climb. It gives no further day count for the journey."],
        ["bur","The order of arrival","The ascent comes after Masas and before the seat of government. Bûr and the queen’s city have separate names."],
        ["capital","A city named by its builder","The teller calls the capital the city of government, then gives the name the queen chose. The account also looks ahead to the city’s later Christian importance."],
        ["throne","What changes hands","Along with the throne the queen transfers horses for scouting and raiding, mares, mules and measured stores of gold and silver. The handover occurs on the third day."],
      ]),
    thread("fathers","Whose inheritance?", "The Fathers begin with a heavenly dwelling and a human ruler. Oaths, contested inheritances and a book found among treasures bring the account to Jerusalem.",[
      ["heaven","Before Adam","The opening locates the agreement of Father, Son and Holy Spirit in Zion. It gives the Tabernacle a history before earthly kings."],
      ["adam","An heir by appearance","When Abel is born, Adam judges his face favourably and names him heir. The recognition of a promising son begins long before Solomon."],
      ["flood","What is spared","The narrator distinguishes seven of every clean kind from two of every unclean kind. The language of the later dietary law already orders the Flood story."],
      ["covenant","A bow in the clouds","The rainbow crowns the Tabernacle in the account of the covenant. It ties the heavenly dwelling to the promise of safety on earth."],
      ["promise","A travelling sanctuary","Abram hears that the Tabernacle will go about with his seed. Mobility is part of the promise from its first telling."],
      ["reuben","An elder displaced","The argument denies Jacob’s eldest son an automatic right of succession. Reuben loses the kingdom and the account turns to his younger brother Judah."],
      ["copy","Two kinds of workmanship","The command to Moses specifies wood that resists worms and an overlay of gold. The description of the original insists that no human craftsman made it."],
      ["book","A manuscript inside the book","Domitius speaks in the first person about what he found. The claim about the two rulers first reaches the audience as a statement in a manuscript."],
      ["division","One point of departure","Both shares of the earth begin in the middle of Jerusalem. The text grounds the division in common ancestry and gives priority by birth to the Ethiopian ruler."],
    ]),
    thread("pacts","Promises kept and broken", "Follow the queen’s request to leave, Solomon’s oath, the men’s plan to withhold news and the elders’ agreement to conceal what happened.",[
      ["request","An appeal to leave","Mâkĕdâ hopes Solomon’s words will change what happens in her country. Solomon responds to her intended departure by thinking about children."],
      ["feast","Who can see whom?","Solomon places the queen where she can observe the room unseen. Before they are left alone he has already arranged what she will eat and drink."],
      ["water","An unequal bargain","The king pretends to sleep but watches the jar. The queen must choose between her thirst and the promise that was to protect her."],
      ["firstborn","Two kingdoms proposed","Solomon offers the elders a prospect of their children ruling elsewhere as they do beside him. They agree to send them."],
      ["commands","A charge for the journey","The command to worship no other gods is part of the instruction the departing party receives. Later the book subjects Solomon himself to that test."],
      ["loading","What the city senses","The narrator insists that the lament goes beyond the departure of the nobles’ children. The crowd mourns an absence it cannot yet name."],
      ["praise","A reversal in prayer","David’s address to Zion credits God with making the wise forget their wisdom. His own father’s celebrated wisdom has failed to prevent the removal."],
      ["waves","What Moses lacked","The narrator contrasts the wagons raised above the sea with Moses passing between walls of water before he possessed the Tabernacle."],
      ["alarm","From breath to trumpet","Benaiah checks Zadok’s heart and nose, then cries out at the doors. Solomon orders pursuit and tells his men to spare his son."],
      ["captivity","An old test of freedom","The Philistines keep the young camels at home to see whether their mothers will turn back. The animals’ journey serves the elders’ argument about Zion’s freedom to move."],
      ["silence","The king and his elders","The elders make their agreement in the House of God. Their silence commits them to keeping the news from people outside the kingdom."],
    ]),
    thread("brothers","Solomon’s heirs", "Three sons receive different futures. The argument then extends the genealogy of Shem even to kings who make war on Israel.",[
      ["thread","Bound by another oath","A promise to do what Pharaoh’s daughter asks draws Solomon into an act she interprets as worship of her gods. He bends low to avoid breaking the thread."],
      ["mercy","The archbishops intervene","The question about mercy interrupts the royal history. Its answer places Solomon beside Abraham, Isaac, Jacob and David despite his conduct."],
      ["pearl","Two sons passed over","The angel gives neither the king of Ethiopia nor ’Adrâmî the Pearl. Rehoboam receives it. The succession described here concerns the ancestry of the Saviour."],
      ["succession","A name written on wood","Before riding the mule Rehoboam lays a wooden tablet on the Tabernacle and finds the name Solomon on it. His father dies before they meet again."],
      ["youngest","A reply to Balṭâsâr","Solomon fears the ruler of Rômê might turn to the king of the East for an heir. He counters by offering his youngest son and a new escort."],
      ["vineyard","What was eaten?","If the roots have lost all their shoots the entire flock is forfeit. Lesser damage calls for a different award involving wool and young animals."],
      ["babylon","A child exchanged","The account sends Karmîn to Babylon and makes his child the boy brought up as the queen’s son. By this exchange the narrator claims Nebuchadnezzar for Shem."],
      ["samson","A rival disappears","After the murder, the people are told that the king is sick. The replacement established in his place turns out to be permanent."],
      ["heirs","The list closes","Nôbâ appears among the realms of Ishmael’s descendants and Ethiopia among Isaac’s. The teller treats the list as proof that all kingship was entrusted to Shem."],
    ]),
    thread("rule","Making the kingdom", "The welcome at the capital leads to an oath, a law taught in public and a king setting out to war with the Tabernacle.",[
      ["fortress","Two levels of the city","Below the city a plain by good water takes the tents. The fortress receives the Tabernacle and the armed watch over its pavilion."],
      ["oath","A queen excludes queens","The ruler who can confer the kingdom on her son demands a promise never again to put a woman on the throne. Officials and councillors swear with the nobles."],
      ["teachers","An invitation to teach","The queen asks the guardians of the Law to instruct her people. She insists on receiving them with the respect due a father and a teacher."],
      ["renewal","A capital ceremony","Trumpets, dancing and displays with horses and shields accompany the renewed anointing. The ordinances extend from the household to islands, cities and provinces."],
      ["memorial","A written record","The law and names are deposited for later readers. Budge gives two possible days for Zion’s arrival, the sixth or seventh, before the account moves to the two kingdoms’ faith."],
      ["levites","A comparison with Sinai","The account compares Azariah and ’Êlmîyâs carrying Zion with the descent of the sanctuary to Moses and Aaron. Soldiers sing on every side."],
      ["destruction","A change of subject","After Gêrrâ the queen returns to the city of Zion, according to Budge’s bracketed identification. Another three months pass before the wagons move."],
      ["gifts-east","Who can keep up?","In the victory account spies cannot run beside the wagons. David’s soldiers never tire. The narrator gives Zion credit for this difference."],
    ]),
    thread("figures","Reading earlier signs", "The assembly turns from the rank of kings to Christian readings of the Law and prophets. The argument can turn a rod, a grave or an entire life into a sign.",[
      ["cross","Two marks of honour","The treatment of the Ethiopian and Roman kings now foregrounds the objects associated with them. The Pearl provides the transition to the birth of Christ."],
      ["rods","A fragrant answer","Moses brings the rods out before the gathered people in the morning. The one that bears the name of Levi carries almond flowers and fruit."],
      ["servants","A king descends","The king leaves his throne to tend an injured servant, then seats him at his right hand. The interpreter names the servant Adam and the king Christ."],
      ["types","A change of setting","The interpreter moves from the ritual objects at the altar to the grave and then to the body taken from Mary. The association is theological."],
      ["entry","The city addressed","The chapter brings together appeals attributed to Isaiah and Zechariah. Jerusalem is told to shine and the daughter of Zion to rejoice."],
      ["accusation","The heading directs the reading","The chapter’s collective charge against Jews precedes the sayings assembled as evidence. It tells the audience whom to blame before the quotations begin."],
      ["nails","Wood and clothing","The Crucifixion sequence attributes a saying about wood to Moses and brings together the piercing of hands and feet and the division of clothes in David’s voice."],
      ["rising","A repeated summons","The interpreter reads the calls for God to rise in David’s words as anticipations of Christ’s resurrection, then turns to Isaiah."],
      ["ascent","The horizon widens","The opening announces the Ascension and the return to judge the living and the dead. It again summons David among the prophets."],
      ["isaac","A life as prophecy","Isaac offers himself for binding. The speaker lays stress on the intervention of the ram and on the difference between being offered and dying."],
    ]),
    thread("last","Who keeps the chariot?", "The archbishops ask about the gifts held by two kingdoms. The final prophecy makes the separation between a vehicle and its passenger matter for the succession itself.",[
      ["bridle","A light in the sea","According to the prediction, the captured horse dies but the nails of the Cross will shine in the sea until Christ returns. Gregory says the vision came to him in the pit."],
      ["seals","What will be shown","The chapter brings Enoch and Elias alive and Moses and Aaron back from the dead. The opening of Zion discloses the commandments as well as the manna and rod."],
      ["judgment","Whose day?","The chapter measures a divine day as ten thousand years before distinguishing penalties of a day, half a day and shorter intervals. The scheme belongs to the speaker’s account of judgment."],
      ["chariot","A further question","Gregory’s listeners have heard about the faith of Ethiopia and the fate of Zion. They ask separately whether the vehicle itself will last until Christ’s coming."],
      ["alliance","A return to the opening","The speech explicitly recalls the book’s beginning when dividing the earth from the middle of Jerusalem. Its call for anti-Jewish violence accompanies a scene of gifts and greetings."],
      ["withdraw","The younger son chosen","Kâlêb retires after returning to his country. The prophecy treats the withdrawal as a religious offering and the younger son’s appointment as the occasion for rivalry."],
      ["brothers","Three prayers","The account gives both rivals a hearing. It joins their father’s penitent prayer to those of the sons before explaining the merits of each."],
      ["choice","Two ways to reign","The brother given Zion can sit publicly on his father’s throne. The brother given the chariot remains unseen and is sent against transgressors."],
      ["amen","Who has spoken?","The listeners distinguish the telling of what has happened from prophecy about what will happen. They appeal to the book of Domitius in their reply."],
      ["colophon","Who made the book?","Isaac names fellow workers and asks that their names be written in the Book of Life. His plea turns from the book’s rulers to the people who produced it."],
    ]),
  ];
  const chronology = {
    basis:"Each step follows a selected scene or speech in Budge’s reading order. The Fathers’ explanation precedes the manuscript account. At the end Gregory speaks of the future and the assembly answers. Isaac speaks in the colophon.",
    uncertainty:"The camp disclosure precedes the discovery of the boards in the telling. Their hours cannot be aligned. The breaks mark shifts of account. Chapter 117 changes names and tenses. Here the final sequence follows Justinus and Kâlêb.",
    travel:"Chapter 53 gives a day from Gâzâ to Mesrîn, a distance compared to thirteen days of marching. Chapter 84 gives a day from Jerusalem to Waḳêrôm. The endpoints differ, so the days cannot be added.",
    refs:[1,19,39,53,56,61,70,72,84,86,94,95,113,117,118].map(ch=>chapters.indexOf(ch)),
  };
  return {
    name:"When the news arrives", sources,
    note:"Read from the Fathers’ heavenly Zion to the brothers who must choose between Zion and the chariot. At the Takkazî the son learns what the priest has yet to discover. After Solomon’s death the book looks back at another son’s departure and then retells the Ethiopian return. Prophecies appear where they are spoken.",
    geography:{chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Budge’s chapters in reading order",
      scale:{unit:"scene",xLeft:158,xRight:1351,breakGap:16,segments},tracks,events,links,eras,axis:{ticks},chronology},
    places:{regions:{"Mother and son":[242,95,330,780],"The gift and the pursuit":[514,95,264,780],
      "The return retold":[873,95,246,780],"Gregory and the assembly":[1084,95,305,780]}},
    books:books("Bayna Leḥkem, the young David and Menyelek name the same son in Budge. His grandfather David enters the camp story by comparison. The chapter sequence supplies no dates for the journeys. A speech about earlier kings or a prophecy of war gives the speaker’s claim. The final item is the unnumbered colophon.",routes),
  };
}
write(companion+"-timeline", timeline);
