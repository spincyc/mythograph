// node tools/generators/kebra-nagast.js [data/kebra-nagast[-land|-timeline]]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { group, line, place, ring, round, shape, smooth, times } = require("../kit/shapes");
const { cart } = require("../kit/figures");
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

// The two chapters outside the original selection give Solomon’s order
// and the answer he gets when he asks the people of Gâzâ about Zion.
const chapterURL = { 51: "https://sacred.plzhalp.us/afr/kn/kn059.htm", 58: "https://sacred.plzhalp.us/afr/kn/kn066.htm" };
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

function map() {
  const { sources, claim, books } = reading([34,35,36,39,48,52,53,56,58,59]);
  const cities = { ...locations[companion], Alexandria: locations["the-decameron"].Alexandria,
    "Kâhĕrâ": locations["thousand-and-one-nights"].Cairo };
  const reference = {};
  const frame = {kind:"mercator",kx:200,ky:200,offset:[-5800,6930]};
  const at = (lon,lat) => project(frame,{lon,lat}).map(round);
  const controls = Object.entries(cities).map(([id,[lon,lat,,url]]) => {
    if (!sources.includes(url)) sources.push(url);
    reference[id] = sources.indexOf(url);
    return {id,lon,lat,at:at(lon,lat)};
  });
  const fit = fitProjection({kind:frame.kind,controls,barAtLatitude:31,scale:{distance:100,units:"km"}});
  assert.ok(fit.maxResidual < .1 && fit.inversions.length === 0);
  const anchors = Object.fromEntries(controls.map(c => [c.id,c.at]));
  const projected = {at,box:common.preview};
  const groundSources = [...sources];
  for (const part of ["land","lakes","rivers_lake_centerlines"]) {
    groundSources.push("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_"+part+".geojson");
  }
  const settlements = {};
  for (const [name, kind, offset] of [
    ["Gâzâ","city",[-20,-7]],["Jerusalem","capital",[-17,-21]],
    ["Alexandria","port",[-18,-11]],["Kâhĕrâ","city",[21,6]],
  ]) settlements[name] = { at:anchors[name], major:true, kind, offset };

  // Offset the two directions for legibility. The later pursuit shares
  // the same pair of endpoints as the departure in chapter 52.
  const leg = (from,to,bend) => ({
    from, to, directed:true, via:[.25,.5,.75].map(t => anchors[from].map((v,i) =>
      round(v+(anchors[to][i]-v)*t+bend[i]*Math.sin(Math.PI*t)))),
  });
  const passages = [leg("Gâzâ","Jerusalem",[-2,-13]),leg("Jerusalem","Gâzâ",[10,23]),
    leg("Alexandria","Kâhĕrâ",[-33,17])];
  const roads = passages.map(p => ({ kind:"highway", minZoom:1, points:[anchors[p.from],...p.via,anchors[p.to]] }));
  const land = { coast:shores(projected,terrain.coast), lakes:shores(projected,terrain.lakes),
    rivers:streams(projected,terrain.rivers), roads };
  const scene = group(place(wagon(),1019,651,{scale:1.05}),
    // Arrows distinguish the outward and return crossings in the static view.
    roads.map(({points}) => {
      const [x,y] = points[2], angle = Math.atan2(points[3][1]-points[1][1],points[3][0]-points[1][0]);
      return place(shape([[-10,-6],[9,0],[-10,6],[-6,0]],"roof","#923426"),x,y,{turn:angle*180/Math.PI});
    }));
  const titles = {
    "Mediterranean Sea": [626,202,0,29,"sea"],
    "34 · A son mistaken for his father": [803,75,0,22,"plain"],
    "52–53 · The return with Zion": [803,108,0,22,"warning"],
    "Nile": [415,764,73,21,"river"],
    "Egypt": [239,581,0,23,"polity"],
    "Cairo": [520,654,0,18,"plain"],
    "The envoy’s report": [221,737,0,29,"warning"],
    "He sees the wagons at Cairo": [221,780,0,23,"plain"],
    "Priests tell of Zion · 59": [221,815,0,22,"plain"],
    "58 · What Gâzâ saw": [1023,438,0,29,"warning"],
    "They see the wagons in the air": [1008,747,0,23,"plain"],
    "Did they see Zion?": [1008,789,0,26,"plain"],
    "“We did not see anything.”": [1008,835,0,24,"warning"],
  };
  const event = (id,label) => ({hash:"#kebra-nagast-timeline?event="+id,label});
  const item = (id,label) => ({hash:"#kebra-nagast?item="+id,label});
  const visit = (id,place,label,ch,note,...links) => {
    const cited = claim(ch,note);
    return { id,place,label,...cited,refs:[...cited.refs,reference[place]],links };
  };
  const route = (name,time,note,...visits) => ({name,time,note,visits,major:true,
    stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))]});
  const son = route("Bayna Leḥkem","Chs. 34–53",
    "At Gâzâ some think the visitor is Solomon. On the return he bears the name of Solomon’s father. The two curves separate the directions of travel.",
    visit("son/likeness","Gâzâ","Which king?",34,
      "The youth looks so much like Solomon that people send riders to Jerusalem to see if the king is there.",event("likeness","The dispute")),
    visit("son/cloth","Jerusalem","A gift for David",[35,36,39,48,52],
      "The commander meets Bayna Leḥkem. Solomon recognises his son. Anointed as David, he leaves with a covering while Azâryâs keeps the greater gift secret.",
      item("gift","What David receives"),event("anoint","A king’s name")),
    visit("son/halt","Gâzâ","The wagons halt",[52,53],
      "Michael leads the wagons. From this halt the story gives them one day to Mesrîn. Only by the Takkazî does David learn what travels with him.",
      item("camp","The disclosure"),event("border","The day to Mesrîn")));
  son.aliases = ["David","Menyelek"];
  const king = route("Solomon","Chs. 56–58",
    "After Zadok’s discovery Solomon follows the road his son took. At Gâzâ he asks a question the people cannot answer.",
    visit("king/discovery","Jerusalem","Zadok returns",[56,58],
      "The priest reports what he did with the coverings. Sent back to check, he finds wood. Solomon sets out in pursuit.",item("zadok","The priest looks")),
    visit("king/witnesses","Gâzâ","Wagons in the air",58,
      "The people say David left three days ago. They can describe how the wagons moved. Asked if Zion went with them, they say they saw nothing.",
      event("witnesses","What they tell Solomon")));
  const envoy = route("Pharaoh’s envoy","Ch. 59",
    "After leaving Gâzâ Solomon meets an envoy. Only the envoy’s reported journey appears in Egypt. The meeting place remains unnamed.",
    visit("envoy/start","Alexandria","A gift from Pharaoh",59,
      "The messenger tells Solomon that Pharaoh sent him from Alexandria. He begins his story here."),
    visit("envoy/encounter","Kâhĕrâ","The wagons arrive",59,
      "Budge gives Cairo for Kâhĕrâ. The envoy says he and the Ethiopians arrived together. He reports the priests’ explanation of the broken idols. Zion was with the travellers.",
      event("envoy","The envoy’s story")));
  return {
    name:"Who saw the wagons?", sources:groundSources, anchors, passages, scene, land,
    geography:{chart:"land", climate:"none", cartouche:[231,100], compass:[493,91],
      scale:{ ...fit.scale,label:"100 km at 31° N",width: round(fit.scale.width) }},
    places:{ settlements,titles,regions:{"The crossings at Gâzâ":[768,22,608,440],"The envoy’s way":[22,202,659,658]} },
    note:"Read the journeys at Gâzâ first. Chapters 34 and 58 give two different tests of what people can see. The separate Egyptian line follows the envoy’s report in 59. The floating wagon illustrates the answer Solomon hears at Gâzâ. Its design and the bends between towns are schematic. Modern shores, waters and city points follow Natural Earth v5.1.2. Gâzâ uses the point for Gaza from Pleiades contributors (CC BY 3.0).",
    books:books("Budge, chapters 34–59. The city points give geographical bearings only. The camp by the Takkazî, the border at Mesrîn and the meeting with the envoy remain unplaced. Neither account fixes a historical route.",[son,king,envoy]),
  };
}
write(companion+"-land", map);

function timeline() {
  const chapters = Object.keys(chapterURL).map(Number);
  const { sources, claim, books } = reading(chapters);
  const tracks = [
    ["news","News","Reports and rumours","#265975"],
    ["road","The road","Caravans and wagons","#916334"],
    ["house","The throne","Mother, father and son","#9a382b"],
    ["ark","The sanctuary","Zion and the cloth","#67417d"],
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const parts = [
    ["queen","The queen’s journey",[
      ["merchant",22,"road","Tâmrîn","The merchant Tâmrîn enters the account through Solomon’s building project."],
      ["report",23,"news","A merchant’s tale","Back in Ethiopia Tâmrîn tells the queen about Solomon. What she hears makes her want to meet him."],
      ["set-out",24,"road","797 camels","Mâkĕdâ sets out in search of wisdom. Budge counts 797 loaded camels. The mules and asses also carry loads but go uncounted."],
      ["gifts",25,"house","Gifts in Jerusalem","The queen brings gifts to Jerusalem. Solomon provides lodging for her in the palace."],
      ["sign",31,"house","Solomon’s ring","As Mâkĕdâ leaves, Solomon gives her a ring by which he might recognise a child."],
      ["birth",32,"house","A son is born","Nine months and five days after parting with Solomon the queen reaches Bâlâ Zadîsârĕya. She gives birth there.","birth"],
      ["home",32,"road","Home to Ethiopia","The queen waits until she completes her purification before returning to her country."],
    ]],
    ["son","The son’s journey",[
      ["send",33,"road","A charge to Tâmrîn","The queen charges Tâmrîn with taking her son to his father and bringing him home."],
      ["likeness",34,"news","Two Solomons?","Some in Gâzâ believe they have seen Solomon. Riders go to Jerusalem and find the king there."],
      ["name",35,"house","Bayna Leḥkem","The king’s commander meets the young man. Budge gives his name here as Bayna Leḥkem."],
      ["refuse",36,"house","The ring returns","Solomon acknowledges his son before the ring appears. The young man asks for a fringe of Zion’s covering and resists pressure to stay."],
      ["anoint",39,"house","They call him David","Zadok and Joas pronounce sovereignty over the young man in Jerusalem. He leaves his anointing with a king’s name."],
    ]],
    ["secret","The hidden gift",[
      ["wood",45,"ark","Woodwork","Azâryâs prepares wood for the plan."],
      ["transfer",48,"ark","Zion goes into hiding","An angel directs the four men. They cover the boards in the sanctuary and hide Zion for seven days and nights. The narrator insists that God willed the removal."],
      ["order",51,"ark","Solomon’s order","Solomon sends Zadok to change the covering. He expects Zion to stay in Jerusalem."],
      ["gift",52,"house","Zadok hands over cloth","David delights in the covering. Azâryâs hints at a greater joy."],
      ["lift",52,"road","Michael leads","Under Michael’s guidance the wagons and their company travel above the ground."],
      ["halt",53,"road","Gâzâ","The travellers halt by the city Solomon gave the queen."],
      ["border",53,"road","A day to Mesrîn","From Gâzâ the travellers reach the Egyptian border in one day. The men marvel that the distance would take thirteen days to march."],
      ["camp",53,"news","David learns of Zion","At the Takkazî camp David promises secrecy. His companions tell him Zion has come with him. His joy recalls his grandfather David.","revelation"],
    ]],
    ["search","The pursuit",[
      ["inspection",56,"ark","Zadok finds boards","The priest remembers three coverings. Asked if he checked what lay underneath, he admits he did not. He returns and finds the imitation pedestal.","discovery"],
      ["witnesses",58,"news","What Gâzâ saw","Solomon hears about the wagons from the people of Gâzâ. They cannot tell him whether Zion was aboard."],
      ["envoy",59,"news","Pharaoh’s envoy","After Gâzâ, Solomon hears an envoy describe meeting the travellers in Cairo. The envoy reports that Egyptian priests attributed the fall of their idols to Zion’s presence."],
      ["return",61,"road","Solomon returns","The account brings Solomon back to Jerusalem. The son’s return comes back into view in chapter 84."],
    ]],
    ["capital","The return retold",[
      ["resume",84,"road","A day to Waḳêrôm","The narrator resumes the son’s journey by giving him a single day from Jerusalem to Waḳêrôm."],
      ["messengers",84,"news","Messengers sail","Messengers take ship to bring Mâkĕdâ the news of her son’s kingship and Zion’s arrival. The queen sends a herald through her country."],
      ["road",84,"road","’Azyâbâ road","The account turns from the queen’s preparations back to her son’s approach by road."],
      ["city",84,"road","Waḳêrôm again","The city named at the opening of the chapter appears again in the account of the road to the capital. The repetition need not mean two visits."],
      ["masas",84,"road","Masas","Masas follows the second mention of Waḳêrôm."],
      ["bur",84,"road","Bûr","The travellers ascend to Bûr before reaching the capital."],
      ["capital",84,"house","Dabra Mâkĕdâ","The young king arrives in the capital the queen built and named for herself."],
      ["throne",86,"house","Mâkĕdâ yields power","In Ethiopia the queen transfers her throne and wealth to her son. Here she makes him king in her own country."],
    ]],
  ];
  const events = [], segments = [], eras = [], ticks = [];
  for (const [segment,label,scenes] of parts) {
    const t0 = events.length+.5, t1 = t0 + scenes.length;
    segments.push({ id:segment, t0,t1, mode:"linear", weight:scenes.length, breakAfter:segment==="search" });
    eras.push({ id:segment, t0,t1,segment,label });
    for (const [id,ch,track,name,note,kind="milestone"] of scenes) {
      const t = events.length + 1;
      events.push({ id, track, name, date:"Ch. "+ch, t, readingOrder:t, segment, era:segment, kind,
        major:true, certainty:"canonical", books:[title], ...claim(ch,note) });
    }
    for (const ch of new Set(scenes.map(s=>s[1]))) {
      const times = events.filter(e => e.date==="Ch. "+ch).map(e=>e.t);
      ticks.push({ t:(times[0]+times.at(-1))/2,segment,label:String(ch),major:true });
    }
  }
  const links = [
    ["report","set-out","A reason to go","Tâmrîn’s account moves the queen to seek Solomon’s wisdom."],
    ["birth","home","The queen waits","The birth and purification precede the return to Ethiopia."],
    ["send","likeness","A mistaken identity","The young man travels to see his father. At Gâzâ some take him for his father."],
    ["order","gift","The outer covering","Zadok delivers the covering as Solomon instructed."],
    ["border","camp","The travellers speak","After marvelling at their speed the men take David into their confidence."],
    ["inspection","witnesses","Solomon enquires","After the boards come to light Solomon pursues the company and questions the people of Gâzâ."],
    ["resume","messengers","News goes by sea","On reaching Waḳêrôm the party sends messengers to the queen."],
    ["bur","capital","The last ascent","The king comes to his mother’s capital after the ascent to Bûr."],
  ].map(([from,to,label,note]) => {
    const endpoints = [from,to].map(id => events.find(e=>e.id===id));
    const numbers = [...new Set(endpoints.map(e => Number(e.date.slice(4))))];
    return { from,to,label,shortLabel:label,kind:"causal",books:[title], ...claim(numbers,note) };
  });
  const chronology = {
    basis:"Each step follows a selected scene in Budge’s chapter order. Solomon’s son takes the royal name David at his anointing in 39. Mâkĕdâ hands him the throne of Ethiopia in 86.",
    uncertainty:"The camp disclosure in 53 precedes the priest’s discovery in the telling. Their hours cannot be aligned. The break skips from Solomon’s return in 61 to the son’s journey in 84.",
    travel:"Chapter 53 gives a day from Gâzâ to Mesrîn, a distance compared to thirteen days of marching. Chapter 84 gives a day from Jerusalem to Waḳêrôm. The endpoints differ, so the days cannot be added.",
    refs:[39,53,56,61,84,86].map(ch=>chapters.indexOf(ch)),
  };
  return {
    name:"When the news arrives", sources,
    note:"At the Takkazî the son learns what the priest has yet to discover. Follow the news past Solomon’s questions to the messengers who sail to Mâkĕdâ. The narrator names Waḳêrôm again when the wagons come back into view.",
    geography:{ chart:"timeline",archetype:"chronicle",cartouche:[700,40],calendar:"Budge’s chapters in reading order",
      scale:{unit:"scene",xLeft:163,xRight:1344,breakGap:24,segments},tracks,events,links,eras,axis:{ticks},chronology,
      annotations:[
        { at:[197,816],width:308,title:"A ring for a child",text:"Solomon gives the queen a ring in 31. In 36 he knows his son by sight before the young man can offer the ring." },
        { at:[591,205],width:211,title:"A hint at departure",text:"Azâryâs speaks in front of his father. His words about the Lady of the covering mean more to the reader than to the king. Chapter 52." },
        { at:[1061,815],width:258,title:"Two accounts of a day",text:"Gâzâ to Mesrîn in 53. Jerusalem to Waḳêrôm in 84. The narrative resumes with a different point of departure." },
      ]},
    places:{ regions:{"Mother and son":[140,100,468,770],"The gift and the pursuit":[580,100,480,770],"The return retold":[1037,100,332,770]} },
    books:books("Bayna Leḥkem, the young David and Menyelek name the same son in Budge. His grandfather David enters the camp story by comparison. The chapter sequence supplies no dates for the journeys.",[
      {name:"From report to report",major:true,stops:events.map(e=>e.name),refs:chapters.map((_,i)=>i),
        note:"The merchant’s report brings the queen to Solomon. The news of Zion reaches the queen by ship. The road in chapter 84 belongs to her son."}]),
  };
}
write(companion+"-timeline", timeline);
