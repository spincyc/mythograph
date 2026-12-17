// node tools/generators/shorter-works.js [data/shorter-works[-VIEW]]
// Each title is independent. A name shared across two views means the same book.
const { join, basename } = require("node:path");
const { readFileSync } = require("node:fs");
const { writeJSON, writeSheet } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit } = require("../build");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const plates = require("../../data/plates/shorter.json");
const readings = require("../../data/works/shorter.json");
const group = "shorter-works";

const claim = (id, name, locator, note, refs = [0]) => ({ id, name, locator, note, refs });
const round = points => points.map(p => p.map(K.round));
const rect = (x, y, w, h) => K.box(x, y, w, h);
const oval = (x, y, rx, ry = rx) => K.ring(x, y, rx, ry, 48);

function board() {
  const spec = [];
  const mark = m => spec.push(m);
  const text = (x, y, text, size, style = "label", tint, anchor) =>
    mark({ mark: "text", at: [x, y], text, size, style, tint, anchor });
  const line = (points, weight = 1.5, tint, line) => mark({ mark: "rule", points: round(points), tint, weight, line });
  const shape = (points, fill, tint, weight = 1.5, extra) =>
    mark({ mark: "shape", points: round([...points, points[0]]), fill, tint, weight, ...extra });
  function drawing(part, fill) {
    for (const s of part.structures) shape(s.points, s.kind === "roof" ? "ink" : fill, "ink", 1.6);
    for (const l of part.lines) line(l.points, Math.min(4, Math.max(1.2, l.weight)));
  }
  const card = (box, title, size, evidence, tint, shape = "plain", text) =>
    mark({ mark: "card", box, title, size, shape, tint, text, ...evidence });
  const dot = (at, r, evidence, tint, shape = "circle") => mark({ mark: "dot", at, r, shape, tint, ...evidence });
  const link = (from, to, evidence, tint, opt = {}) =>
    mark({ mark: "link", from, to, weight: 3, arrow: "end", tint, ...evidence, ...opt });
  return { spec, mark, text, line, shape, drawing, card, dot, link };
}

// A transaction has two answers. The later glimpse across the desk belongs
// below the break, without any line from the city records to the hotel.
function spew() {
  const { spec, text, line, shape, drawing, card, link } = board();
  text(844, 93, "A design has a history.", 51, "title");
  text(844, 145, "Where is the wearer?", 33, "caption", "red");
  text(212, 292, "Demosphere", 20, "heading");
  text(565, 292, "BodyMod", 20, "heading");
  for (const i of [2, 1, 0]) {
    const x = 69 + i * 9, y = 353 - i * 9;
    shape(rect(x, y, 270, 144), "paper", "ink", 1.5);
    for (const dy of [18, 27, 118, 127]) line([[x + 18, y + dy], [x + 251, y + dy]], 1, "ink", "dotted");
  }
  card([83, 385, 244, 78], "One tattoo", 39, claim("profile", "Stark reads a profile",
    "Demosphere · late in the cubicle", "Stark scans the wearer’s past purchases. Among the visits to BodyMod he finds a tattoo and a design number."));
  shape(oval(565, 425, 117), "gold", "ink", 3);
  shape(oval(565, 425, 104), "paper", "gold", 2);
  card([472, 378, 186, 94], "P879", 60, claim("number", "Design P879", "BodyMod · graphical database",
    "Stark can look up the same number twice, once for a credit and once for the story of its success. He has yet to leave his cubicle."));
  link("profile", "number", claim("lookup", "A number to look up", "Demosphere · profile and BodyMod",
    "The transaction points to a design available through the Spew."), "ink", { weight: 4 });
  for (const [y, town, question, detail, id, note, tint] of [
    [285, "Ketchikan", "Who drew it?", "Ray Troll · 1991", "credit",
      "The copyright credit names Ray Troll of Ketchikan, Alaska. The town belongs to the artist.", "teal"],
    [520, "Seattle", "Where did it catch on?", "The music scene", "market",
      "BodyMod traces the first wave of enthusiasm to Seattle’s music scene. That leaves the place of purchase open.", "red"],
  ]) {
    const loc = "BodyMod · " + (id === "credit" ? "artist credit" : "market research");
    text(1110, y - 77, question, 28, "caption", tint);
    card([907, y - 55, 406, 110], town, 53, claim(id, town, loc, note), tint, "page", detail);
    link("number", id, claim(id + "-search", "P879 · " + detail, loc, note), tint,
      { bend: "elbow", via: [[790, 425], [790, y]], weight: 4 });
  }
  line([[68, 647], [1332, 647]], 2, "ink", "dashed");
  text(307, 715, "After the lookup", 20, "heading");
  card([98, 759, 418, 74], "Stark rolls up a sleeve", 37, claim("desk", "Stark at reception",
    "Hotel · forearm on the counter", "Stark lets the clerk see the skull and crossed fish, then hides how fresh his own tattoo is."));
  shape(rect(562, 671, 275, 226), "ink", "ink", 4);
  for (const turn of [-28, 28]) drawing(F.fish(700, 820, { scale: 7.1, turn, flip: turn > 0 }), "paper");
  shape(K.smooth([[654, 727], [671, 699], [727, 699], [746, 727], [737, 756], [724, 762],
    [721, 780], [679, 780], [676, 762], [663, 756]], 5, true), "paper", "ink", 3);
  for (const x of [680, 720]) shape(oval(x, 737, 11, 9), "ink", "ink", 4);
  line([[695, 757], [700, 748], [705, 757]], 3);
  for (const x of [690, 700, 710]) line([[x, 769], [x, 780]], 2);
  text(1085, 715, "Room 707", 20, "heading");
  card([884, 759, 402, 74], "The clerk’s slogan", 37, claim("clerk", "The tattoo close up",
    "Room 707 · comparison of tattoos", "Stark can now read the spawning slogan on the clerk’s tattoo. What seemed a spontaneous sign of kinship took preparation."));
  return { name: "Two cities in the ink", subtitle: "From a cubicle to room 707",
    note: "Follow P879 out to its two records. Neither city locates the wearer. Below the dashed line, Stark has gone undercover. The emblem is a sketch of his gesture at reception, with the fish left unidentified.", spec };
}

function caper() {
  const { spec, text, line, shape, card, link } = board();
  text(893, 95, "Which number got out?", 60, "title");
  text(885, 147, "Three extra jelly beans identify the answer.", 26, "caption");
  line([[449, 198], [449, 758]], 1.5);
  text(246, 239, "Soldier Field", 21, "heading");
  // One of eight half-foot cubes, exploded just enough to count all the faces.
  const point = (i, j, k) => [245 + (i - j) * 81, 267 + (i + j) * 34 + k * 79];
  for (const i of [0, 1]) for (const j of [0, 1]) {
    const x = i + 0.95, y = j + 0.95;
    shape([point(i, j, 0), point(x, j, 0), point(x, y, 0), point(i, y, 0)], i + j === 2 ? "red" : "paper");
    shape([point(i, 2, j), point(x, 2, j), point(x, 2, y), point(i, 2, y)], i === 1 && j === 0 ? "red" : "gold");
    shape([point(2, i, j), point(2, x, j), point(2, x, y), point(2, i, y)], i === 1 && j === 0 ? "red" : "ink");
  }
  card([61, 570, 370, 74], "3,101 beans", 41, claim("cube", "Cardboard measure",
    "Grocery store · bulk jelly beans", "Joe wants to fill Soldier Field in imagination. The narrator fills a real six-inch cube and counts the jelly beans at home."), "red", "plain", "One six-inch cube");
  card([61, 672, 370, 74], "24,808 per cubic foot", 32, claim("density", "Eight measures to a cubic foot",
    "Home · count before the stadium estimate", "Two measures fit along each edge. Eight times 3,101 gives 24,808. Every whole cubic foot adds a multiple of eight."), "gold", "plain", "Eight cubes");
  const bean = [[-19, -6], [-12, -14], [2, -15], [15, -8], [20, 6], [12, 15], [0, 10], [-15, 8]];
  for (const i of [-1, 0, 1]) shape(K.smooth(bean.map(([x, y]) => [x + 981 + i * 52, y + 402]), 4, true), "red", "red", 2);
  text(723, 412, "Add three", 29, "caption", "red");
  const figures = [
    [273, "Raster · first", "537,824,167,717", "estimate", "Stadium calculation · first answer",
      "The narrator expects a multiple of eight. Divide the first answer by eight and five beans remain."],
    [511, "Raster · again", "537,824,167,720", "revision", "Stadium calculation · second answer",
      "The voice of Raster has changed. The second figure adds three beans and leaves no remainder on division by eight."],
    [704, "Club · sloth", "537,824,167,720", "sloth", "Metaverse · club off the main street",
      "The sloth opens with 537,824,167,720. The exact match shows that Joe’s secret has escaped, even down to the correction."],
  ];
  text(1203, 216, "Divide by eight", 17, "heading");
  for (const [y, who, number, id, loc, note] of figures) {
    text(533, y - 57, who, 18, "heading", "ink", "start");
    card([518, y - 37, 524, 76], number, 60, claim(id, who, loc, note), id === "estimate" ? "ink" : "red", id === "sloth" ? "box" : "plain");
    text(1203, y + 12, id === "estimate" ? "5 left over" : "None left", 34, "caption", id === "estimate" ? "ink" : "red");
    if (id !== "estimate") line([[877, y + 51], [951, y + 51]], 6, "red");
  }
  link("revision", "sloth", claim("match", "The same last three digits",
    "Second answer and virtual club", "Only the revised answer ends in 720."), "red", { weight: 4, label: "exact match", side: "right", size: 22 });
  line([[64, 794], [1336, 794]], 1.5, "ink", "dashed");
  card([66, 817, 489, 75], "Codex in the skybox", 35, claim("codex", "A broker at the Superdome",
    "Superdome · skybox conversation", "The human behind the sloth explains how the answer reached him. This part of the story depends on the broker’s account."));
  card([648, 817, 670, 75], "Private replacements", 46, claim("paper", "The handwritten replacements",
    "Conversation with Joe · accounting firm", "The narrator reports replacing the compromised calculation on paper. The replacement figures stay outside this comparison."));
  return { name: "Three beans more", subtitle: "Joe’s secret sweepstakes",
    note: "Compare the last three digits of Raster’s answers with the sloth’s greeting. The stadium fill is hypothetical. The club is virtual. The break below separates a broker’s explanation and the later report of a replacement.", spec };
}

function jipi() {
  const { spec, text, line, shape, card, link } = board();
  const loc = "Transcribed excerpt · towers outside Intramuros";
  text(875, 91, "One address does double duty", 44, "title");
  text(875, 139, "Only the home gets a number.", 24, "caption");
  // The green ring gives a relation, without imposing a plan of old Manila.
  for (const [r, fill, tint] of [[183, "green", "green"], [114, "paper", "ink"], [101, "paper", "ink"]])
    shape(oval(252, 482, r), fill, tint, 2);
  for (let i = 0; i < 12; i++) shape(K.turned(rect(243, 356, 18, 18), 30 * i, 252, 482), "ink");
  card([155, 443, 194, 78], "Intramuros", 33, claim("wall", "The old wall", loc,
    "The district lies inside the wall. The skyline belongs beyond the ring of green."), "ink", "plain", "Inside the wall");
  card([115, 680, 275, 62], "Golf course", 33, claim("green", "The green ring", loc,
    "The golf course circles the wall. The towers rise outside the course."), "green");
  text(904, 218, "Beyond the golf course", 19, "heading");
  for (const x of [537, 1058]) {
    shape(rect(x, 270, 246, 447), "ink", "ink", 3);
    shape(rect(x + 17, 253, 212, 17), "paper");
    for (let i = 1; i < 10; i++) {
      const u = x + i * 24.6;
      if (u > 570 && u < 750) {
        line([[u, 270], [u, 322]], 0.8);
        line([[u, 435], [u, 716]], 0.8);
      } else line([[u, 270], [u, 716]], 0.8);
    }
  }
  // One selectable window, two uses, no implied office height.
  card([570, 323, 180, 111], "50", 60, claim("apartment", "Teeb’s family apartment",
    loc, "Teeb’s family hosts Jipi on the fiftieth floor. The family uses this very apartment as an informal Yapese consulate."), "red", "box", "Teeb’s family");
  for (const [id, y, title, note] of [
    ["lodging", 495, "Jipi stays here", "Jipi lodges with Teeb’s family. The guest she observes on a hotel screen is someone else."],
    ["consulate", 609, "Yapese consulate", "One domestic address also serves as an informal consulate."],
  ]) {
    card([799, y - 34, 245, 68], title, 26, claim(id, title, loc, note), "teal", "box");
    link("apartment", id, claim(id + "-use", "Floor 50 · " + title, loc, note), "red",
      { bend: "elbow", arrow: "none", via: [[id === "lodging" ? 717 : 626, y]] });
  }
  line([[1284, 286], [1328, 286], [1328, 702], [1284, 702]], 4, "teal");
  card([1016, 735, 330, 70], "Mindshare", 38, claim("office", "Mindshare’s tower", loc,
    "The company occupies another tower. The excerpt leaves the office floor unspecified."), "teal", "plain", "Office floor unknown");
  text(656, 773, "Residence", 32, "label");
  line([[68, 828], [1332, 828]]);
  card([68, 843, 402, 66], "A conflicting index", 28, claim("index", "Two readings of the address",
    "Intramuros passage and plot index", "The plot index gives the number to Mindshare. The excerpt attaches it to Teeb’s family. Comparison with the printed Forbes issue remains open.", [0, 1]), "ink", "page");
  text(891, 886, "The printed Forbes issue remains unchecked.", 25, "caption");
  return { name: "The fiftieth floor", subtitle: "An excerpt credited to Forbes", spec,
    extraSources: ["https://en.wikipedia.org/wiki/Jipi_and_the_Paranoid_Chip"],
    note: "Read from the wall out to the two towers. Their shapes, relative positions and heights are schematic. The red window serves both uses of the apartment. The bracket identifies a building and gives no office floor. The printed Forbes issue awaits comparison." };
}

// The kit checks web sources. The reader also accepts printed citations, so
// keep the unlinked Jipi transcription in geography and in the book itself.
const views = [
  ["spew", "", spew],
  ["great-simoleon-caper", "-beans", caper],
  ["jipi-and-the-paranoid-chip", "-jipi", jipi],
  ["atmosphaera-incognita", "-tower", tower],
  ["smileys-people", "-smile", smile],
  ["in-the-kingdom-of-mao-bell", "-lounge", mao],
  ["global-neighborhood-watch", "-watch", watch],
  ["mother-earth-mother-board", "-gardens", gardens],
  ["mother-earth-mother-board", "-cable", cable],
  ["in-the-beginning-was-the-command-line", "-crossroads", cars],
  ["stephenson-responds-with-wit-and-humor", "-slashdot", interview],
  ["innovation-starvation", "-search", innovation],
  ["some-remarks", "-remarks", remarks],
  ["why-i-am-a-bad-correspondent", "-mail", writing],
  ["graphomane", "-graphomane", graphomane],
];

function build([key, suffix, draw]) {
  const { title, author, question, limit } = readings.find(w => w.id === key);
  const id = group + suffix;
  const { name, subtitle, spec, note, limits = limit, extraSources = [], cartouche = [241, 114], preferDark, ...more } = draw();
  // A newly verified source may already be registered in the plate.
  const sources = [...new Set([...plates[key].sources.map(([label, url]) => url || label), ...extraSources])];
  return {
    id, name, title, author, category: "Science fiction", companion: group, preview: [0, 0, 1400, 960],
    note: question + " " + note, sources: sources.filter(s => /^https?:/.test(s)),
    geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec, sources, preferDark },
    books: [{ title, sources, limits, routes: [] }],
    ...more,
  };
}

module.exports = { views, build };
if (require.main === module) {
  const dir = process.argv[2];
  for (const view of views) {
    if (dir && basename(dir) !== group + view[1]) continue;
    const sheet = build(view);
    const { bytes, spec } = writeSheet(dir || join(__dirname, "../../data", sheet.id), sheet);
    if (sheet.anchors) {
      // Keep the same anchor on the shore and each line touching that point.
      const read = file => JSON.parse(readFileSync(file, "utf8"));
      const { anchors, places, geography } = sheet;
      const key = new Map(Object.entries(anchors).map(([name, xy]) => [xy, name]));
      for (const [name, spot] of Object.entries(places.settlements)) spot.at = name;
      for (const line of geography.lines) line.points = line.points.map(p => key.get(p) ?? p);
      writeJSON(spec, { ...read(spec), anchors });
      writeJSON(join(spec, "../places.json"), places);
      const file = join(spec, "../geography.json");
      writeJSON(file, { ...read(file), lines: geography.lines });
    }
    const limit = plateLimit(compile({ spec }).worlds[0]);
    if (bytes >= limit) throw Error(sheet.id + " exceeds the thumbnail budget");
    console.log(sheet.id, bytes, "of", limit);
  }
}

function tower() {
  const { spec, mark, line, text, shape, card } = board();
  const bar = (id, name, note, loc = "First Bar in Space") =>
    claim(id, name, "Hieroglyph · " + loc, note, [1]);
  const y = km => 875 - 35 * km;
  const left = 594, right = 724;
  text(887, 84, "Tess keeps the same platform", 43, "title");
  text(887, 128, "New trusses go in at the bottom.", 26, "caption");
  mark({ mark: "axis", from: [533, y(0)], to: [533, y(20)], range: [0, 20],
    size: 21, ticks: K.times(21, i => i % 2 ? [i] : [i, i + " km"]) });
  // X bracing is schematic. The labels use a constant 35 units per km.
  for (let i = 0; i < 10; i++) {
    const top = y(2 * i + 2), bottom = y(2 * i);
    const tint = i ? "ink" : "red";
    shape(rect(left, top, right - left, bottom - top), i ? "paper" : "red", tint, 2);
    for (const x of [left, (left + right) / 2]) {
      line([[x, top], [x + 65, bottom]], 2, tint);
      line([[x + 65, top], [x, bottom]], 2, tint);
    }
  }
  line([[left, y(0)], [left, y(20)]], 5);
  line([[right, y(0)], [right, y(20)]], 5);
  line([[568, y(0)], [750, y(0)]], 8);
  line([[560, y(20)], [787, y(20)]], 8, "teal");
  line([[787, y(20)], [787, 215]], 2.5, "teal");
  card([792, 171, 515, 84], "20 km · Stockpile", 40, bar("stock", "The Top Click at 20 km",
    "The Top Click carries stockpiled construction material to this height. The account puts the supplies here without placing the bar in orbit.", "Top Click · stored materials"), "teal", "box");
  text(1049, 295, "The platform carries construction supplies.", 23, "caption");
  for (const [height, title, id, note] of [
    [10, "First Bar in Space", "nickname", "Customers give the bar its new name after it passes 10,000 metres. The name makes a joke of the height."],
    [4, "Continuous oxygen", "oxygen", "Once the platform climbs above four kilometres, staying there means using oxygen continuously."],
  ]) {
    const h = y(height);
    line([[730, h], [804, h], [804, h - 80]], 3.5, "red");
    line([[794, h - 67], [804, h - 80], [814, h - 67]], 3.5, "red");
    text(1076, h - 77, "Above " + height + " km", 20, "heading", "red");
    card([830, h - 63, 492, 72], title, 40, bar(id, title, note));
  }
  shape(rect(540, y(2) - 10, 211, 20), "gold", "gold", 1, { line: "dotted" });
  text(248, 748, "About 2 km", 20, "heading", "gold");
  card([62, 765, 373, 83], "Shipping container", 35,
    claim("container", "A container on the platform", "Publishers Weekly · top floor and Hieroglyph · First Bar in Space", "The review puts Tess on the top floor. In the excerpt she starts serving customers a couple of thousand metres up. The gold band marks a rough starting height.", [0, 1]), "gold", "box");
  line([[444, y(2)], [472, y(2)]], 3, "gold", "dotted");
  // A detail deliberately kept off the scale. The narrator uses a comparison.
  text(247, 285, "A change of shelter", 19, "heading");
  shape([[94, 494], [94, 393], ...K.arc(247, 393, 153, 76, 180, 360, 32), [400, 494]], "teal", "teal", 4);
  shape([[111, 478], [111, 393], ...K.arc(247, 393, 136, 58, 180, 360, 32), [383, 478]], "paper", "teal");
  line([[55, 494], [433, 494]], 6);
  for (const x of [181, 247, 313]) {
    shape(oval(x, 409, 22), "blue", "ink", 2);
    shape(oval(x, 409, 29), undefined, "ink", 1);
  }
  card([59, 527, 376, 74], "Pressurized hut", 41, bar("hut", "Beyond Everest’s height",
    "Once the platform rises higher than Everest, Tess moves the bar into a hut that can hold its air pressure. The comparison supplies no exact moving day or altitude."));
  text(247, 630, "After passing Everest’s height", 24, "caption", "teal");
  line([[87, 677], [407, 677]], 1, "teal", "dotted");
  card([812, 798, 496, 90], "Add steel here", 39, bar("base", "Building at ground level",
    "Builders fit new trusses below. The Square Kilometer and the Top Click are two names for the same rising platform.", "Top Click · trusses at the base"), "red", "box");
  line([[734, 842], [800, 842]], 4, "red");
  return { name: "A rising bar", subtitle: "The Square Kilometer · Top Click", spec,
    note: "Read up from the base. The gold band marks an estimate. Open arrows mean above that height. The solid cap records how high the supplies go. The hut detail sits off the scale because the narrator uses Everest as a comparison. The shell and bracing are schematic." };
}

function smile() {
  const { spec, text, line, shape, card, link, dot } = board();
  const essay = (id, name, passage, note) => claim(id, name, "The New Republic · " + passage, note);
  text(896, 88, "Who gets to decide what’s funny?", 54, "title");
  text(887, 137, "Stephenson reads the same sign two ways.", 26, "caption");
  // Rotate each printed example a quarter turn. The eyes and nose stay
  // fixed so the reader can see exactly what the zero and brace change.
  line([[60, 212], [586, 212]], 1.5, "teal");
  text(700, 218, "Turn to read", 19, "heading", "teal");
  line([[814, 212], [1340, 212]], 1.5, "teal");
  for (const [x, title, id, label, note] of [
    [248, ":-)", "original", "The original", "A sideways glance turns the colon, dash and parenthesis into a face."],
    [700, ":-0", "mouth", "A new mouth", "The opening list changes a parenthesis to a zero. Stephenson gives no history of this variant."],
    [1152, ":-{)", "brace", "A brace", "The inserted brace adds a feature. Stephenson says small changes can suggest facial hair or mood."],
  ]) {
    card([x - 181, 264, 164, 103], title, 60, essay(id, label, "opening examples", note), "ink", "page");
    line(K.arc(x + 8, 316, 66, 56, -90, 0, 15), 3, "teal");
    line([[x + 61, 297], [x + 74, 316], [x + 87, 297]], 3, "teal");
    const cx = x + 133;
    for (const dx of [-28, 28]) dot([cx + dx, 264], 9, undefined, "teal");
    line([[cx, 282], [cx, 307]], 6, "teal");
    if (id === "mouth") shape(oval(cx, 346, 35, 20), undefined, "violet", 5);
    else line(K.arc(cx, 337, 53, 31, 15, 165, 22), 5, "teal");
    if (id === "brace") {
      for (const s of [-1, 1]) {
        line(K.smooth([[0, 314], [11, 322], [32, 323], [43, 331]].map(([dx, y]) => [cx + s * dx, y]), 4), 5, "violet");
      }
    }
    text(x, 418, label, 27, "caption");
  }
  for (const x of [474, 926]) line([[x, 249], [x, 420]], 1.5, "teal", "dotted");
  line([[60, 450], [1340, 450]], 1.5, "teal");
  // Reactions belong to Stephenson, never to a reconstructed WELL message.
  text(306, 500, "The writer", 19, "heading");
  text(1071, 500, "Stephenson", 19, "heading");
  for (const [y, id, title, result, note, loc, tint] of [
    [573, "directive", "A cue to laugh", "A straight face", "A writer tries to settle how a joke should land. Stephenson resists the instruction.", "defence of punctuation and objections", "ink"],
    [712, "well", "Irony on the WELL", "He laughs aloud", "Stephenson remembers laughing when a writer could make the sign itself funny. He supplies no message to reproduce.", "WELL recollection", "red"],
  ]) {
    card([82, y - 50, 448, 100], title, 37, essay(id, title, loc, note), tint, "round");
    card([870, y - 53, 323, 106], result, id === "well" ? 44 : 39, essay(id + "-response", result, loc, note), tint);
    link(id, id + "-response", essay(id + "-reading", "Reading the mark · " + title, loc, note), tint,
      { weight: id === "well" ? 5 : 2, label: id === "well" ? "part of the joke" : "tells him how to react", size: 23, side: "above" });
    const cx = 1271;
    shape(oval(cx, y, 53), "paper", tint, 2);
    if (id === "directive") {
      for (const dx of [-17, 17]) dot([cx + dx, y - 14], 5, undefined, tint);
      line([[cx - 24, y + 18], [cx + 24, y + 18]], 4, tint);
    } else {
      for (const dx of [-17, 17]) line(K.arc(cx + dx, y - 10, 10, 9, 190, 350), 4, tint);
      shape(K.arc(cx, y + 5, 28, 28, 0, 180, 20), tint, tint, 3);
      line(K.arc(cx, y + 32, 18, 10, 194, 346), 2, tint);
    }
  }
  line([[60, 798], [1340, 798]], 1.3, "ink", "dotted");
  card([88, 819, 435, 86], "Fahlman’s last mark?", 36, essay("fahlman", "The quotation from Fahlman",
    "Boston Globe anecdote", "Did Fahlman end his remark with a smiley? Stephenson says the Globe leaves this point open."), "ink", "plain");
  // A torn clipping marks the gap in the account.
  shape([[572, 823], [788, 823], [788, 905], [748, 898], [725, 906], [670, 900], [646, 909], [611, 901],
    [572, 905]], "paper", "ink");
  text(680, 854, "Boston Globe", 24);
  line([[587, 863], [773, 863]], 2);
  for (const x of [587, 684]) {
    line([[x, 873], [x + 87, 873]], 1.5);
    line([[x, 883], [x + 74, 883]], 1.5);
  }
  text(1079, 872, "The newspaper leaves the ending open.", 27, "caption");
  return { name: "A sideways joke", subtitle: "13 September 1993", spec,
    note: "Turn each of the three signs from the essay’s opening list upright. The two faces below show Stephenson’s reactions. He recalls laughing at a joke on the WELL but supplies no transcript of the exchange." };
}

function mao() {
  const { spec, text, shape, line, dot, card, link } = board();
  const wired = (id, name, where, note) => claim(id, name, "Wired · " + where, note);
  text(887, 89, "Visible phone, invisible lines", 46, "title");
  text(887, 141, "A revolving lounge in Shenzhen", 25, "caption");
  // A handset on the table, with a magnified antenna and a boxy base.
  const x = 232;
  line([[x + 46, 356], [x + 46, 230]], 8);
  line([[x + 46, 356], [x + 46, 308]], 8, "teal");
  shape(rect(x - 64, 345, 128, 235), "teal", "teal", 3);
  shape(rect(x - 50, 366, 100, 53), "paper", "ink");
  for (const y of [378, 389, 400]) line([[x - 39, y], [x + 39, y]], 2);
  for (const i of [-1, 0, 1]) for (let j = 0; j < 4; j++) shape(rect(x + 32 * i - 9, 449 + 27 * j, 18, 12), "paper");
  line([[77, 583], [387, 583]], 6);
  card([72, 593, 320, 74], "A phone on display", 30, wired("phone", "The large handset", "businessman at the Shangri-La",
    "The chunky phone stands upright on a restaurant table, antenna extended. This is why the businessman might prefer it to a smaller one."));
  card([434, 360, 315, 123], "A man in demand?", 35, wired("prestige", "The reporter reads the display",
    "Shangri-La · phone on the table", "Stephenson reads the display as a way to advertise connections. He cannot count the callers from the shape of the phone."), "teal", "page", "Stephenson’s interpretation");
  line([[306, 421], [423, 421]], 2, "teal", "dotted");
  // The reporter stays put. The view turns around the seat.
  shape(oval(1060, 409, 220, 157), "gold", "gold", 2);
  shape(oval(1060, 409, 174, 119), "paper", "gold", 2);
  for (const angle of [-80, 100]) {
    line(K.arc(1060, 409, 198, 138, angle, angle + 130, 40), 3);
    const [a, b] = K.arc(1060, 409, 198, 138, angle + 130, angle + 130, 1)[0];
    line(K.turned([[a - 10, b - 10], [a, b], [a + 10, b - 10]], angle + 130, a, b), 3);
  }
  card([927, 363, 266, 86], "One seat", 43, claim("seat", "A revolving lounge", "Wired · opening at the Shangri-La and Some Remarks · introduction",
    "The room turns. From one seat Stephenson can look down at the river thirty-one floors below. The introduction to Some Remarks says he later selects anecdotes from the report.", [0, 1]), "gold", "plain", "Shangri-La · Shenzhen");
  text(1060, 620, "Construction here, wetlands beyond", 22, "caption");
  shape(K.ribbon(K.smooth([[50, 692], [354, 706], [609, 812], [846, 860], [870, 922]], 20), 25), "blue", "blue", 1.5);
  text(639, 906, "River border", 18, "heading", "blue");
  card([61, 816, 377, 87], "Hong Kong offices", 35, wired("offices", "Offices in Hong Kong", "leased lines at the border",
    "Private lines allow the offices to communicate with the factories across the border."), "teal", "box");
  card([968, 816, 371, 87], "Shenzhen factories", 35, wired("factory", "Factories in Shenzhen", "leased lines at the border",
    "The report pairs factories on this bank with Hong Kong offices on the other."), "teal", "box");
  link("factory", "offices", wired("lines", "What crosses the river", "leased lines below the lounge",
    "A leased connection links the two operations. The reporter gives no specific circuit, path or crossing by the traveller."), "red",
    { bend: "arc", via: [[760, 648]], arrow: "none", line: "dashed", weight: 6, label: "Leased lines", size: 37, labelAt: 0.37 });
  return { name: "Across the river", subtitle: "September 1993 · reported in 1994", spec,
    note: "The handset suggests a social network. The reported leased lines connect offices to factories. The dashed arc pairs their endpoints schematically. The traveller stays in his seat. The account draws on the full Wired feature, later excerpted in Some Remarks." };
}

function watch() {
  const { spec, mark, text, line, shape, dot, card, drawing } = board();
  const log = (id, title, loc, note) => claim(id, title, "Wired · " + loc, note);
  text(850, 100, "The long wait at the window", 46, "title");
  text(850, 145, "Only two arrivals make the log.", 26, "caption");
  card([77, 241, 336, 94], "Attempted theft", 36, claim("theft", "An earlier weekend",
    "Wired · opening incident and byline, public bibliography · nonfiction", "A group tries to steal a neighbour’s car in daylight. The incident prompts a rota on an unnamed West Coast block. Wired dates the column to 1996. The public bibliography gives 1998.", [0, 1]), "ink", "page", "Daylight · the weekend before");
  line([[448, 226], [448, 370]], 2, "ink", "dashed");
  text(880, 307, "The following weekend", 25, "heading");
  // A constant 6 units per minute. Leave 155 minutes of blank line intact.
  const at = minutes => 160 + 6 * minutes;
  shape(rect(at(0), 459, 180 * 6, 80), "ink");
  mark({ mark: "axis", from: [at(0), 499], to: [at(180), 499], range: [0, 180], ticks: K.times(37, i => [5 * i]) });
  for (const [minute, label, id, title, note, lift] of [
    [0, "1 am", "start", "The watch begins", "Stephenson takes his place at a front window for a three-hour shift.", 1],
    [15, "1:15", "car", "A passing car", "A car goes by fifteen minutes into the watch. No connection to the attempted theft appears.", -1],
    [25, "1:25", "papers", "Paper carrier", "Ten minutes after the car, the paper carrier comes through. The next timed line records bedtime.", 1],
    [180, "4 am", "end", "Bedtime", "His shift ends. The space after the paper delivery measures the silence of the log.", 1],
  ]) {
    const x = at(minute);
    line([[x, 499], [x, 499 + lift * 77]], 2);
    dot([x, 499], 12, log(id, title, "window log · " + label, note), lift === -1 || id === "papers" ? "red" : "ink");
    text(x, lift === 1 ? 611 : 412, label, 30);
    text(x, lift === 1 ? 643 : 378, id === "start" ? "Start" : title, 21, "caption");
  }
  line([[at(25), 446], [at(25), 428], [at(180), 428], [at(180), 446]], 2, "red");
  text(775, 398, "155 minutes without another arrival in print", 31, "caption", "red");
  line([[72, 681], [1328, 681]], 1.2);
  drawing(F.dog(168, 845, { scale: 13 }), "gold");
  card([287, 769, 302, 88], "A stray dog", 37, log("dog", "A stray without a time",
    "memory after the log", "He remembers a dog crossing the block. The observation comes after the list in the column but has no time of its own."), "ink", "plain", "A memory outside the log");
  shape(rect(689, 733, 626, 155), "red", "red", 3);
  for (const y of [741, 867]) for (let j = 0; j < 16; j++) shape(rect(704 + 38 * j, y, 25, 12), "paper", "red");
  card([725, 770, 555, 86], "Crime on every channel", 40, log("broadcast", "A broadcaster’s choice",
    "closing satire", "Imagine cutting the branches and dogs from view. A programme assembled from many quiet blocks could keep the screen full of crime."), "red", "plain", "Imagined broadcast");
  return { name: "Three hours on watch", subtitle: "Wired · 27 November 1996", spec, preferDark: true,
    extraSources: ["https://en.wikipedia.org/wiki/Neal_Stephenson"],
    note: "The strip follows the front-window log in five-minute ticks. The daylight incident comes earlier. The dog has no timestamp. The film below represents the closing satire. Wired dates the column to 1996. The public bibliography’s 1998 date is disputed." };
}

function gardens() {
  const { spec, text, line, shape, card, link } = board();
  const source = (id, name, passage, note) => claim(id, name, "Wired · " + passage, note);
  text(686, 82, "England", 24, "heading", "ink", "end");
  text(1154, 82, "Japan", 24, "heading", "ink", "start");
  line([[706, 74], [1134, 74]], 3, "teal", "dashed");
  card([505, 105, 804, 80], "FLAG · 28,000 km planned", 39, source("flag", "England to Japan",
    "George Town · projected span", "The 1996 report anticipates completion in September 1997. The expedition misses more than half the countries on the proposed route."), "teal");
  line([[69, 221], [1331, 221]]);
  // Leaf and the section of an insulated conductor share one axis.
  const leaf = [[703, 546], [621, 512], [591, 415], [639, 331], [704, 279], [781, 371], [784, 475]];
  shape(K.smooth(leaf, 9, true), "green", "green", 3);
  line([[705, 293], [703, 546], [687, 572]], 4, "green");
  for (let j = 0; j < 5; j++) for (const d of [-1, 1]) {
    const y = 397 + 32 * j, spread = [36, 57, 69, 70, 54][j];
    line([[704, y], [704 + d * spread, y - 62]], 1.6, "green");
  }
  card([390, 578, 620, 86], "Penang Botanical Gardens", 41, source("gardens", "The gardens as a reporting stop",
    "Penang Botanical Gardens · caption", "The caption gives 5°26.325′ N, 100°17.417′ E. Dividing minutes by sixty puts the gardens at 5.43875° N, 100.29028° E. These are the reporter’s coordinates. The George Town caption is garbled."), "green", "box", "5.43875° N · 100.29028° E");
  text(304, 296, "1876 · Amazon to Kew", 19, "heading");
  card([94, 323, 415, 86], "70,000 seeds", 48, source("seeds", "From the Amazon",
    "gardens · 1876 shipment", "Stephenson recounts the shipment of rubber seeds to Kew in Britain, where they were planted in a greenhouse."));
  card([96, 468, 413, 85], "About 2,800 sprout", 39, source("kew", "Germination at Kew",
    "gardens · greenhouse", "The reported germinations amount to roughly four percent of the shipment. The report does not apportion the surviving plants by destination."), "green", "box");
  link("seeds", "kew", source("germinate", "From seeds to seedlings", "gardens · Kew", "Only a fraction of the seeds germinate."), "green");
  card([84, 605, 232, 61], "Sri Lanka", 32, source("sri-lanka", "Plants to Sri Lanka",
    "gardens · onward shipment", "The account names botanical gardens in Sri Lanka as one destination."));
  for (const [id, place] of [["sri-lanka", "Sri Lanka"], ["gardens", "Penang"]])
    link("kew", id, source("to-" + id, "Kew to " + place, "gardens · onward shipment",
      "People send young plants onward to " + place + ". Neither arrow represents a measured share."), "green", { weight: 2.5 });
  text(1117, 296, "Early wire insulation", 19, "heading");
  card([898, 326, 438, 96], "Rubber", 47, source("rubber", "Rubber for land lines",
    "gardens · telegraph insulation", "Stephenson describes rubber becoming the usual covering for wires over land and in the air."), "green", "plain", "Land and overhead lines");
  card([898, 469, 438, 96], "Gutta-percha", 47, source("gum", "A second tree product",
    "gardens · a gum from Malaya", "For early submarine cables the crucial insulation came from a different tree product, gutta-percha. The earlier seed shipment concerns rubber."), "teal", "plain", "Submarine cables");
  text(1182, 632, "A gum from Malaya", 27, "caption", "teal");
  line([[104, 710], [1296, 710]]);
  for (const [r, fill] of [[83, "teal"], [41, "paper"], [26, "gold"]]) shape(oval(703, 824, r), fill, "ink", 2);
  text(322, 814, "Insulation keeps", 37, "title");
  text(322, 860, "water out", 37, "title");
  line([[519, 826], [643, 826]], 2, "teal");
  line([[703, 826], [855, 826]], 2, "gold");
  text(1090, 814, "Wire carries", 37, "title");
  text(1090, 860, "the signal", 37, "title");
  return { name: "Trees and telegraphs", subtitle: "A stop in Penang", spec,
    note: "A botanical detour explains how early wires stayed insulated. The arrows track cultivation and have equal weight because the shipment split is unknown. The cable section is schematic and historical. The gardens mark a reporting stop. FLAG’s route appears separately." };
}

function cars() {
  const { spec, text, line, shape, card } = board();
  const offer = (id, name, loc, note) => claim(id, name, "Feep · MGBs, Tanks, and Batmobiles · " + loc, note);
  text(905, 83, "The price of a familiar sight", 56, "title");
  text(874, 133, "Four offers at an imaginary crossroads", 25, "caption");
  // One side of the road gives a long roof, the other a continuous track.
  function vehicle(x, y, shapeName, tint) {
    const hull = {
      wagon: [[-118, -20], [-113, -85], [30, -85], [70, -53], [111, -48], [116, -20]],
      sedan: [[-116, -20], [-102, -45], [-59, -52], [-32, -78], [35, -75], [68, -52], [110, -44], [117, -20]],
      fins: [[-114, -20], [-116, -86], [-69, -47], [20, -60], [61, -44], [118, -28], [118, -20]],
      tank: [[-120, -31], [-105, -58], [-50, -58], [-33, -83], [28, -83], [40, -70], [129, -70], [129, -61], [48, -61], [52, -56], [103, -56], [117, -31]],
    }[shapeName];
    shape(hull.map(([dx, dy]) => [x + dx, y + dy]), tint, tint, 3);
    if (shapeName === "tank") shape([[x - 117, y - 31], [x + 114, y - 31], [x + 86, y], [x - 86, y]], "paper", "ink", 2);
    else if (shapeName !== "fins") {
      const a = x - (shapeName === "wagon" ? 92 : 21);
      shape([[a, y - 70], [x + 27, y - 70], [x + 49, y - 52], [a, y - 52]], "paper");
      if (shapeName === "wagon") line([[x - 27, y - 70], [x - 27, y - 52]]);
    }
    const track = shapeName === "tank";
    for (const dx of track ? [-74, -37, 0, 37, 74] : [-72, 72]) {
      shape(oval(x + dx, y - 16, track ? 12 : 19), "paper", "ink", 3);
      shape(oval(x + dx, y - 16, 6), "ink", "ink", 2);
    }
  }
  for (const [x, y, kind, id, name, subtitle, note, tint] of [
    [233, 331, "wagon", "microsoft", "Microsoft", "Windows 95 · station wagon", "The bicycle stands for MS-DOS. A moped kit adds Windows. The station wagon comes later, with Windows 95.", "red"],
    [574, 331, "sedan", "apple", "Apple", "A sealed sedan", "The neighbouring firm offers sleek cars with the mechanism sealed inside.", "ink"],
    [233, 636, "tank", "linux", "Linux volunteers", "A free tank", "Volunteers run a camp where a fourth dealership might have stood. Anyone can drive off in a tank.", "teal"],
    [574, 636, "fins", "be", "Be", "BeOS · Batmobile", "Be sells a flamboyant vehicle. The volunteers next door depart from the original dealership analogy.", "ink"],
  ]) {
    vehicle(x, y, kind, tint);
    card([x - 152, y + 10, 304, 75], name, 31, offer(id, name, "the four corners", note), tint, "plain", subtitle);
  }
  for (const dx of [-28, 28]) for (const [a, b] of [[216, 448], [520, 748]]) line([[402 + dx, a], [402 + dx, b]], 2);
  for (const dy of [-36, 36]) for (const [a, b] of [[66, 374], [430, 753]]) line([[a, 484 + dy], [b, 484 + dy]], 2);
  line([[66, 484], [753, 484]], 2, "ink", "dashed");
  line([[402, 216], [402, 748]], 2, "ink", "dashed");
  line([[780, 200], [780, 748]], 1);
  for (const [i, [id, speaker, turn, note]] of [
    ["price", "Volunteer", "Take one free", "The volunteer offers the tank for nothing and praises its performance."],
    ["service", "Buyer", "Who will fix it?", "The buyer worries about maintenance and points to the mechanics at the station wagon dealership."],
    ["repairs", "Volunteer", "Free repairs at home", "Volunteers will come to the buyer’s house and fix the tank free of charge."],
    ["reply", "Buyer", "Look at all the wagons", "Even after the promise of free service, the buyer points to the vehicles other people buy."],
  ].entries()) {
    const y = 229 + i * 141;
    text(1063, y, (i + 1) + " · " + speaker, 17, "heading");
    card([814, y + 12, 506, 78], turn, 35, offer(id, speaker + " · " + turn, "bullhorn dialogue", note), i % 2 ? "red" : "teal", i === 3 || i === 0 ? "box" : "plain");
  }
  line([[82, 783], [1318, 783]], 1.2);
  text(263, 855, "Free tank", 32, "caption", "teal");
  text(700, 865, "Other drivers make the sale.", 46, "title", "red");
  text(1146, 855, "Familiar wagon", 32, "caption", "red");
  return { name: "A sale at the crossroads", subtitle: "MGBs, Tanks, and Batmobiles", spec,
    note: "The shops and camp belong to a fable. Vehicle sketches distinguish the offers. The numbered turns condense the exchange. At the end the buyer points to other drivers. The Feep transcription has yet to be compared with the Avon book." };
}

function interview() {
  const { spec, text, line, shape, card, link } = board();
  const post = (id, name, loc, note) => claim(id, name, "Slashdot · 20 October 2004 · " + loc, note);
  card([522, 52, 796, 106], "Roblimo’s contest of wit", 40,
    post("editor", "Roblimo’s introduction", "introduction", "The editor applauds both the readers’ questions and Stephenson’s ability to answer in kind."), "gold", "page");
  line([[84, 219], [1316, 219]], 1.3);
  text(278, 264, "Readers", 19, "heading");
  text(962, 264, "Stephenson", 19, "heading");
  // Align by printed number, underline the change in stance. Each prompt
  // makes a different kind of invitation. None borrows the next reply.
  const pairs = [
    ["arashiakari", "A right to bear code?", "Take it seriously", "The reader asks about a right to code.", "Stephenson suspects a provocation, then chooses to take the question in good faith. He points to freedom of speech. The reader’s intent remains open.", "Accept"],
    ["MosesJones", "Respect for writers", "Change the question", "MosesJones asks about the literary standing of popular writers.", "He refuses the final premise and asks instead why genre writers get so little respect. His answer contrasts accountability to readers with accountability to patrons and critics.", "Reframe"],
    ["randalx", "A new species?", "Explain a reservation", "The reader wonders what would become of humans after the Singularity.", "He compares the prediction to a religious apocalypse and calls this his own mental block. The species conjecture belongs to the question.", "Qualify"],
    ["Call Me Black Cloud", "A fight with Gibson?", "Invent a past", "The question asks who would win a fight with William Gibson.", "Stephenson pretends they fought three times. In the first story he turns into locusts to escape Vancouver and flies to Seattle. This is a comic memoir.", "Play along"],
  ];
  pairs.forEach(([handle, prompt, reply, q, a, move], i) => {
    const n = i + 1, y = 340 + i * 140;
    const tint = i === 3 ? "red" : "teal";
    card([76, y - 43, 396, 86], prompt, 29, post("q" + n, handle, "question " + n, q), "ink", "page", n + " · " + handle);
    card([783, y - 43, 430, 86], reply, i === 3 ? 43 : 34, post("a" + n, reply, "answer " + n, a), tint, i === 3 ? "box" : "plain");
    link("q" + n, "a" + n, post("turn" + n, move, "exchange " + n, q + " " + a), tint, { label: move, size: 23, weight: i === 3 ? 5 : 2 });
    line([[889, y + 52], [1106, y + 52]], i === 3 ? 5 : 2, tint);
  });
  // A little swarm leaves the final answer. Its size has no numerical meaning.
  const rand = K.dice(2004);
  for (let i = 0; i < 19; i++) {
    const x = rand(1233, 1342), y = rand(550, 785);
    shape(K.turned([[x - 8, y - 6], [x + 2, y - 2], [x + 8, y], [x - 8, y + 3], [x - 2, y]], rand(-78, 10), x, y), "gold", "ink", 1);
  }
  text(700, 897, "One hypothetical fight becomes three remembered battles.", 28, "caption", "red");
  return { name: "Four kinds of answer", subtitle: "Slashdot · 20 October 2004", spec, cartouche: [242, 119],
    note: "Read from a named contributor to the reply. The verbs offer a reading of Stephenson’s choices. The final swarm belongs to an invented encounter. Roblimo’s preface and the later comment thread have different speakers." };
}

function innovation() {
  const { spec, line, text, shape, card, link, dot } = board();
  const found = "Executing the Big Stuff";
  const essay = (id, name, note, loc = found) => claim(id, name, "Wired · " + loc, note);
  text(903, 86, "What holds a team together?", 56, "title");
  text(887, 145, "One shared image and two discouraging discoveries", 26, "caption");
  line([[571, 207], [571, 884]], 1.2);
  text(307, 254, "A common image", 19, "heading");
  text(976, 254, "A meeting Stephenson imagines", 24, "heading");
  card([74, 301, 455, 76], "Crow challenges writers", 33,
    essay("crow", "Michael Crow’s challenge", "When Stephenson asks about stalled innovation, Michael Crow asks what futures speculative fiction has given engineers to build.", "opening exchange"));
  // Several sight lines meet a single imaginary robot. Their number carries
  // no claim about the size or makeup of an engineering team.
  const head = [306, 542];
  for (const a of [-158, -116, -64, -22]) {
    const p = r => [head[0] + Math.cos(K.rad(a)) * r, head[1] + Math.sin(K.rad(a)) * r * 0.68];
    line([p(222), p(83)], 2.5, "teal");
    dot(round([p(222)])[0], 10, undefined, "teal", "ring");
  }
  shape(rect(207, 516, 196, 41), "gold", "ink", 3);
  shape(rect(224, 472, 164, 140), "teal", "teal", 4);
  for (const x of [272, 340]) shape(oval(x, 525, 17), "paper", "ink", 3);
  for (let x = 272; x <= 340; x += 17) line([[x, 565], [x, 584]], 4);
  card([80, 648, 451, 83], "Asimov’s robots", 44, essay("robot", "A shared image",
    "One image of a future machine gives people in different fields something they can discuss together.", "Hieroglyph Theory"), "teal", "box");
  card([79, 767, 455, 82], "Karkanias’s hieroglyph", 31, essay("hieroglyph", "Jim Karkanias’s metaphor",
    "Stephenson credits Jim Karkanias with the word for the way a familiar image can gather potential collaborators.", "Hieroglyph Theory"));
  card([820, 312, 318, 86], "Search now", 36, essay("search", "A laptop at the meeting",
    "An engineer looks up a proposal while colleagues are still discussing it. Stephenson supplies two alternative results."), "gold", "box");
  for (const [x, id, title, consequence, note] of [
    [793, "failure", "It failed", "Who will fund it?", "A previous attempt failed. The engineers can imagine the difficulty of raising money for another try."],
    [1163, "success", "It worked", "Who owns it?", "A successful attempt raises the possibility that someone else already holds the patents."],
  ]) {
    card([x - 157, 507, 314, 81], title, 41, essay(id, title, note), "red", "box");
    link("search", id, essay("find-" + id, "Earlier " + id, note), "red", { weight: 4 });
    text(x, 642, consequence, 28, "caption");
    line([[x - 142, 680], [x + 142, 680]], 8, "red");
  }
  text(977, 503, "or", 22, "caption");
  line([[658, 810], [825, 810]], 3.5, "teal", "dotted");
  dot([659, 810], 9, undefined, "teal", "ring");
  card([848, 764, 455, 93], "Search later?", 39, essay("delay", "An interval to think",
    "Following Tim Harford’s account of Darwin, Stephenson compares an idea to an isolated population. A delay might give the team time to think about the precedent differently. Approval remains uncertain."), "teal", "plain", "Time to rethink the precedent");
  return { name: "Before the search", subtitle: "Hieroglyph Theory · Executing the Big Stuff", spec,
    note: "A robot stands for the image multiple specialists can share. In the imagined meeting either kind of search result can stop work at the red bar. The dotted alternative is a possibility, with no prediction of an award." };
}

// The facing pages compare editorial decisions, not page counts or the
// pagination of either edition. Only the two new pieces get a star.
function remarks() {
  const { spec, text, line, shape, card } = board();
  const intro = (id, name, loc, note, refs) => claim(id, name, "UK introduction · " + loc, note, refs);
  text(891, 89, "Two reports, two decisions", 55, "title");
  text(891, 144, "Stephenson rereads his work for Wired.", 29, "caption");
  // A shallow arch across each leaf, a few page edges and a cloth binding.
  for (const side of [-1, 1]) {
    for (let i = 3; i >= 0; i--) {
      const x = 601 + i * 12;
      const edge = y => K.times(21, k => {
        const t = k / 20;
        return [700 + side * t * x, y + 7 * i - t * 25 - Math.sin(Math.PI * t) * 22];
      });
      shape([...edge(244 + i * 2), ...edge(736 + i * 3).reverse()], i === 3 ? "teal" : "paper", "ink", i === 3 ? 3 : 1.6);
    }
    const x = 700 + side * 310;
    line([[700 + side * 13, 273], [700 + side * 13, 719]], 1.5, "gold");
    line([[x - 240, 475], [x + 240, 475]], 1.3, "gold");
    line([[x - 240, 589], [x + 240, 589]], 1.3, "gold");
    const star = K.times(16, i => {
      const a = Math.PI * i / 8, r = i % 2 ? 9 : 21;
      return [x - 182 + r * Math.cos(a), 634 + r * Math.sin(a)];
    });
    shape(star, "gold", "gold", 2.6);
  }
  shape([[674, 716], [701, 728], [727, 716], [727, 810], [700, 791], [674, 810]], "red", "red", 2);
  text(390, 286, "In the Kingdom of Mao Bell", 34, "title");
  text(1010, 286, "Mother Earth, Mother Board", 34, "title");

  // Scissors interrupt one rule. The other runs from terminal to terminal.
  for (const sign of [-1, 1]) {
    const y = 353 + sign * 16;
    shape(oval(344, y, 17, 12), "paper", "red", 4);
    shape([[358, y - sign * 3], [388, 353 - sign * 5], [450, 353 - sign * 28],
      [446, 353 - sign * 19], [390, 353 + sign * 4], [360, y + sign * 5]], "gold", "ink", 2);
  }
  shape(oval(390, 353, 5), "paper", "ink", 2);
  for (const [a, b] of [[160, 309], [468, 620]]) line([[a, 353], [b, 353]], 5, "red", "dashed");
  line([[780, 353], [1240, 353]], 5, "teal");
  for (const x of [780, 1240]) shape(oval(x, 353, 9), "gold", "teal", 3);

  card([138, 392, 504, 70], "Anecdotes only", 53, intro("mao", "Mao Bell in pieces", "two Wired reports",
    "Some old insights now strike Stephenson as obvious or wrong. He rescues anecdotes. Both contents lists flag the selection.", [0, 1]), "red", "box");
  card([758, 392, 504, 70], "Kept intact", 53, intro("cable", "The cable report survives", "two Wired reports",
    "Stephenson thinks his later report has aged better and says he kept it whole. The US preview preserves the digression on rubber seeds at Kew.", [0, 1]), "teal", "box");
  text(390, 511, "Other cuts", 19, "heading", "red");
  text(1010, 511, "Stories retained", 19, "heading", "teal");
  card([146, 523, 239, 52], "Slashdot replies", 30, intro("slashdot", "The shorter interview", "Slashdot",
    "Replies that Stephenson thinks mattered only to the site’s readers eight years earlier disappear from the collected interview."));
  card([405, 523, 226, 52], "All of Jipi", 30, intro("jipi", "One story goes", "short fiction",
    "Stephenson finds Jipi and the Paranoid Chip laboured when he rereads it. He omits the story altogether."));
  for (const [x, w, id, title, item] of [[757, 102, "spew", "Spew", 11], [878, 396, "caper", "The Great Simoleon Caper", 19]]) {
    card([x, 523, w, 52], title, 31, claim(id, title, "UK introduction · short fiction and US contents · item " + item,
      "Stephenson names " + title + " as one of two stories to survive his selection. Its place in the contents tells us nothing about cuts within it.", [0, 1]));
  }
  card([244, 607, 340, 53], "Arsebestos", 40, claim("essay", "A new essay on sitting",
    "UK introduction · original pieces and Arsebestos · opening, mailbox and treadmill",
    "A boy watches Scrooge pace while Cratchit sits. Years later a trip to the mailbox shrinks to a twitch of the fingers. Stephenson ends up walking as he types. Publishers Weekly counts this essay among the new pieces.", [0, 2]));
  card([857, 607, 365, 53], "One sentence", 40, intro("sentence", "A new beginning", "original pieces",
    "Stephenson promises an unfinished piece of fiction. In the introduction he withholds its title and says he will leave it at one sentence."));
  text(700, 848, "Stars mark new writing.", 24, "caption", "gold");
  for (const [x, country, year, ref] of [[336, "UK", 2010, 0], [1064, "US", 2012, 1]]) {
    card([x - 232, 788, 464, 54], country + " · 18 contributions", 34,
      claim(country.toLowerCase(), country + " contents", country + " preview · Arsebestos through Why I Am a Bad Correspondent",
        "Count each title after the introduction once, including the fragment. The " + country + " list dates the Royal Society piece to " + year + ". The Guardian counts sixteen pieces without explaining the difference.", [ref, 3]));
    text(x, 882, "Royal Society piece · " + year, 26, "caption");
  }
  return { name: "Making the cut", subtitle: "UK and US previews · 2012", spec,
    limits: "The previews document editorial choices and sample the resulting prose. They cannot establish every cut. The Guardian’s count of sixteen identifies no missing title.",
    note: "The facing pages compare decisions described in the introduction. The broken rule marks excerpts and the continuous one the author’s claim of a complete reprint. Two stars show what he added. Count titles after the introduction in each preview." };
}

// A newsletter can give a month, a day or neither. Date the calendars
// by the post and leave both publication claims in the future tense.
function graphomane() {
  const { spec, text, line, shape, card, link } = board();
  const birthday = (id, name, loc, note) => claim(id, name, "31 October 2025 · " + loc, note, [1]);
  text(895, 89, "When was D: Heavy Water due?", 58, "title");
  text(895, 143, "A tentative month becomes a specific date.", 28, "caption");

  text(235, 253, "Writing D", 22, "heading");
  card([60, 293, 350, 65], "Draft delivered", 39, birthday("draft", "A summer delivery", "D, opening",
    "Stephenson reports handing in the manuscript during the summer. The post supplies no day of delivery."), "teal", "page");
  text(235, 398, "Summer 2025", 26, "caption");
  card([60, 442, 350, 65], "Changes agreed", 39, birthday("changes", "Agreement with Jen Brehl", "D, opening",
    "The author and his editor agree on changes. Stephenson says they spoke the previous week."), "teal", "page");
  card([60, 550, 350, 65], "Revision ahead", 37, birthday("revision", "A draft still to come", "D, opening",
    "He expects to work the changes into a fresh draft over the coming weeks. The post leaves that work ahead of him."), "gold", "plain");
  link("changes", "revision", birthday("plans", "From agreement to intention", "D, revisions",
    "The conversation has taken place. The revised text still lies ahead."), "gold", { line: "dotted" });

  for (const [x, post, tint, label] of [[658, "31 October 2025", "gold", "Probable release"], [1131, "10 October 2026", "teal", "Announced release"]]) {
    for (const shift of [12, 6, 0]) shape(rect(x - 190 + shift, 230 + shift, 380, 327), "paper", "ink", 1.6);
    shape(rect(x - 190, 230, 380, 88), tint, tint, 2.8);
    for (const dx of [-135, -90, 90, 135]) {
      shape(oval(x + dx, 248, 8), "paper", "ink", 2);
      shape(rect(x + dx - 4, 210, 8, 40), "gold", "ink", 2);
    }
    text(x, 294, post + " post", 23, "heading", tint);
    text(x, 364, label, 25, "caption", tint);
    line([[x - 140, 459], [x + 140, 459]], 2, tint, x === 658 ? "dashed" : "solid");
    text(x, 525, "2026", 50, "title", tint);
  }
  card([486, 372, 344, 80], "September", 49, birthday("september", "A probable month", "D, opening",
    "In the birthday update Stephenson offers September 2026 as a probable publication month. He gives no day."));
  card([959, 372, 344, 80], "13 October", 52, claim("october", "Tuesday, 13 October",
    "10 October 2026 · D, first paragraph",
    "Writing from New York, Stephenson now names Tuesday for release of D: Heavy Water and for the start of his book tour. Both still lie ahead as he writes.", [3]));
  link("september", "october", claim("change", "The date changes",
    "31 October 2025 · D, opening and 10 October 2026 · D, first paragraph",
    "The same novel has a different expected publication date in the later post. Neither announcement verifies a completed release.", [1, 3]), "red", { weight: 5, line: "dashed" });
  card([476, 591, 849, 58], "10 October · Comic Con signing planned", 37, claim("signing", "Signing ahead of publication",
    "10 October 2026 · D, opening and archive listing",
    "He plans to sign copies at Comic Con that afternoon, ahead of the Tuesday release. The archive dates this announcement to 10 October.", [2, 3]));
  line([[61, 680], [1339, 680]], 1.6);
  text(700, 731, "Whenere", 25, "heading");
  const stages = [
    [245, "4 July 2024", "Karen Laur’s idea", claim("laur", "Karen Laur’s part", "4 July 2024 · Whenere, opening",
      "Stephenson credits Karen Laur with the idea behind Whenere, a project that grew out of Virj. He promises a future interview with her.")],
    [700, "31 October 2025", "Preparing to test", birthday("testing", "First tests ahead", "Whenere, user testing",
      "He describes the team putting the system in shape for its first user tests and easing off on pitches.")],
    [1155, "4 December 2026", "Volunteers wanted", claim("appeal", "A call for testers", "4 December 2026 · Whenere, call to action and closing plans",
      "Stephenson invites volunteers to write scenes set in Regency England. A contest remains a hope for a later phase.", [4])],
  ];
  for (const [x, post, label, evidence] of stages) {
    text(x, 788, post, 26, "caption");
    card([x - 174, 813, 348, 75], label, 35, evidence, "ink", "box");
  }
  return { name: "Dates in dispatches", subtitle: "Four posts · 2024–26", spec,
    extraSources: ["https://nealstephenson.substack.com/p/d", "https://nealstephenson.substack.com/p/whenere-seeking-intrepid-play-testers"],
    limits: "These posts announce a signing and invite testers. They leave attendance, testing results and the promised interview with Karen Laur open.",
    note: "Each calendar carries the posting date above the expected publication date. The arrow compares announcements. The lower row follows Whenere through three posts, from the original credit to a call for volunteers." };
}

function writing() {
  const { spec, line, text, shape, card, dot } = board();
  const essay = (id, name, loc, note) => claim(id, name, "Web essay · " + loc, note);
  text(901, 85, "The same four hours", 54, "title");
  text(901, 142, "How often must the novelist start again?", 26, "caption");
  const hour = 191, start = 486;
  for (const i of [0, 1]) {
    const y = 301 + i * 251, tint = i ? "red" : "teal";
    const title = i ? "Two hours twice" : "In one stretch";
    const note = i ? "When the block is broken in two, Stephenson has to get back into the novel a second time." : "Stephenson describes four quiet hours as a useful resource for writing fiction.";
    card([63, y + 4, 353, 81], title, 39, essay(i ? "pairs" : "whole", title, "four quiet hours", note));
    text(239, y + 125, i ? "Two starts" : "One start", 28, "heading", tint);
    for (let j = 0; j < 4; j++) {
      const dx = i === 0 ? 0 : j < 2 ? -28 : 28;
      const x = start + hour * j + dx;
      shape(rect(x, y, hour, 89), tint, tint, 2);
      text(x + hour / 2, y + 56, "1 hour", 31);
    }
    for (let j = 0; j <= i; j++) {
      const n = 4 / (1 + i), x = start + j * n * hour + (i === 0 ? 0 : j ? 28 : -28);
      line([[x, y - 17], [x, y - 37], [x + n * hour, y - 37], [x + n * hour, y - 17]], 3, tint);
      dot([x, y - 37], 9, undefined, tint);
      text(x + n * hour / 2, y - 62, j ? "Pick it up again" : "Pick up the thread", 23, "caption", tint);
    }
  }
  const mid = start + hour * 2;
  line([[mid - 12, 569], [mid + 12, 583], [mid - 12, 597], [mid + 12, 611], [mid - 12, 625]], 4, "red");
  line([[79, 695], [1321, 695]], 1.5);
  card([70, 757, 550, 91], "Before the message", 39, essay("anticipation", "The cost of anticipation",
    "four quiet hours · expected interruption", "Even suspecting that someone might interrupt can make it hard for Stephenson to concentrate. All four hours are still on the clock."), "red", "box", "Anticipation alone can break concentration");
  card([672, 757, 638, 91], "A chapter across days", 37, essay("chapter", "The larger pattern",
    "consecutive writing days", "Successive days can sustain a chapter. The same hours scattered across weeks are much less use to him. He gives neither a fixed day count nor a rate in pages."), "teal", "plain", "Consecutive days help him hold the thread");
  text(700, 905, "He denies withdrawing from society.", 22, "caption");
  return { name: "A novelist’s mail", subtitle: "An undated essay collected in 2012", spec,
    limits: "Stephenson describes one working habit. He rejects the idea of social withdrawal. The web essay carries no date to confirm the suggested 1998 appearance.",
    note: "Each rectangle counts an hour. A dot begins a stretch of concentration. The central break divides the second strip without assigning the interruption a duration. The writer describes his own practice and gives no productivity rate." };
}

// Natural Earth v5.1.2, in [longitude, latitude]. The kit's 110m land
// omits islands that carry a landing. Replace only short approaches with
// 50m land arcs (simplified to 0.035–0.1°) and retain those islands at 10m.
// Arc endpoints name their neighbours in the original coastline.
function cableTerrain(M, map, base) {
  const approaches = [
    [[-3.62, 50.23], [-3.79, 50.23], [-4.19, 50.39], [-4.73, 50.29], [-5.01, 50.16], [-5.12, 50.04],
     [-5.23, 50.02], [-5.43, 50.1], [-5.66, 50.08], [-5.57, 50.2], [-5.34, 50.25], [-4.58, 50.78],
     [-4.52, 50.98], [-4.3, 51.03], [-4.31, 51.21]], // Cornwall
    [[129.47, 35.63], [129.21, 35.18], [128.51, 35.1], [128.44, 34.87], [128.04, 35.02], [127.71, 34.95],
     [127.72, 34.72], [127.4, 34.82], [127.48, 34.63], [127.32, 34.46], [127.17, 34.55], [127.25, 34.76],
     [126.9, 34.44], [126.75, 34.51], [126.53, 34.31], [126.26, 34.67], [126.52, 34.7], [126.59, 34.82],
     [126.42, 34.82], [126.29, 35.15], [126.61, 35.57], [126.49, 35.61], [126.56, 35.68]], // Geoje
    [[115.89, 22.78], [115.64, 22.85], [115.38, 22.72], [115.2, 22.82], [114.85, 22.62], [114.65, 22.76],
     [114.55, 22.53], [114.27, 22.54], [114.34, 22.4], [114.27, 22.3], [113.9, 22.4], [114.02, 22.51],
     [113.62, 22.86], [113.62, 23.13], [113.52, 23.1], [113.33, 22.91], [113.55, 22.59], [113.55, 22.22],
     [113.15, 22.07], [113.09, 22.21], [112.95, 21.91], [112.81, 21.94], [112.59, 21.78], [112.36, 21.98],
     [112.39, 21.8], [112.3, 21.74], [111.94, 21.85], [111.6, 21.56], [111.02, 21.51], [111, 21.43],
     [110.79, 21.4]], // Pearl River
    [[99.87, 9.21], [99.99, 8.59], [100.28, 8.27], [100.55, 7.23], [100.28, 7.55], [100.26, 7.77],
     [100.16, 7.6], [100.42, 7.19], [101.02, 6.86], [101.5, 6.87], [103.2, 5.26], [103.45, 4.67],
     [103.36, 3.77], [103.44, 2.93], [103.81, 2.58], [104.22, 1.72], [104.25, 1.39], [103.98, 1.62],
     [103.99, 1.45], [103.48, 1.33], [103.36, 1.55], [102.73, 1.86], [101.3, 2.89], [101.3, 3.25],
     [100.72, 3.97], [100.8, 4.02], [100.61, 4.37], [100.26, 6.18], [99.7, 6.88], [99.6, 7.36], [99.36, 7.37],
     [99.05, 7.89], [98.5, 8.38]], // Malay Peninsula
    [[33.92, 27.65], [33.76, 28.05], [33.25, 28.57], [32.57, 29.97], [32.36, 29.63], [32.9, 28.57],
     [33.55, 27.9], [33.55, 27.61], [33.85, 27.18], [34.1, 26.14]], // Gulf of Suez
    [[39.27, 15.92], [39.79, 15.12], [39.86, 15.47], [40.2, 15.01], [41.18, 14.62], [41.66, 13.98],
     [42.25, 13.59], [42.4, 13.21], [42.8, 12.86], [43.08, 12.82], [43.38, 12.09], [42.72, 11.74]], // Bab el Mandeb
    [[54.01, 24.12], [54.4, 24.28], [54.75, 24.81], [55.94, 25.79], [56.38, 26.36], [56.37, 25.02],
     [56.85, 24.24]], // Strait of Hormuz
    [[-4.37, 36.68], [-4.43, 36.7], [-4.67, 36.51], [-5.17, 36.42], [-5.36, 36.13], [-5.44, 36.15],
     [-5.46, 36.07], [-5.63, 36.03], [-6.04, 36.19], [-6.23, 36.43], [-6.27, 36.6], [-6.38, 36.64],
     [-6.41, 36.73], [-6.22, 36.91], [-6.4, 36.83], [-6.52, 36.94]], // Gibraltar
  ];
  const shores = base.map(ring => ring.slice());
  const matches = point => ([x, y]) => x === point[0] && y === point[1];
  for (const arc of approaches) {
    const ring = shores.find(r => r.some(matches(arc[0])));
    if (!ring) throw Error("Check FLAG shoreline source");
    const first = ring.findIndex(matches(arc[0])), last = ring.findIndex(matches(arc.at(-1)));
    if (last <= first) throw Error("Check FLAG shoreline joins");
    ring.splice(first, last - first + 1, ...arc);
  }
  const islands = [
    [[100.31, 5.45], [100.34, 5.42], [100.29, 5.26], [100.18, 5.27], [100.19, 5.4], [100.18, 5.46],
     [100.21, 5.44], [100.27, 5.47]], // Penang
    [[113.85, 22.2], [113.84, 22.23], [113.89, 22.29], [113.98, 22.3], [114.04, 22.35], [114.05, 22.32],
     [114.01, 22.31], [114, 22.22], [113.95, 22.24], [113.92, 22.21], [113.89, 22.22]], // Lan Tao
    [[128.75, 34.87], [128.72, 34.84], [128.74, 34.79], [128.69, 34.81], [128.66, 34.77], [128.69, 34.74],
     [128.68, 34.72], [128.58, 34.71], [128.62, 34.73], [128.6, 34.77], [128.57, 34.75], [128.56, 34.78],
     [128.59, 34.79], [128.6, 34.84], [128.53, 34.81], [128.49, 34.85], [128.49, 34.88], [128.57, 34.91],
     [128.65, 34.89], [128.61, 34.95], [128.69, 34.99], [128.68, 35], [128.7, 35.03], [128.72, 35.02],
     [128.73, 34.94], [128.71, 34.88], [128.74, 34.89]], // Koje-do
  ];
  // Caspian hole from 110m land. Lake shores from 50m lakes.
  const lakes = [
    [[49.11, 41.28], [50.39, 40.26], [49.57, 40.18], [48.86, 38.82], [49.2, 37.58], [52.26, 36.7],
     [53.92, 37.2], [53.88, 38.95], [53.1, 39.29], [53.36, 39.98], [52.69, 40.03], [52.92, 40.88],
     [54.74, 40.95], [53.72, 42.12], [52.92, 41.87], [52.81, 41.14], [52.5, 42.79], [51.34, 43.13],
     [50.31, 44.61], [51.28, 44.51], [51.32, 45.25], [53.04, 45.26], [53.22, 46.23], [53.04, 46.85],
     [51.19, 47.05], [47.68, 45.64], [46.68, 44.61]], // Caspian Sea
    [[34.72, -0.09], [34.08, -0.58], [33.92, -1.51], [33.3, -1.92], [33.77, -2.24], [32.94, -2.42],
     [32.76, -2.98], [32.81, -2.52], [32.24, -2.28], [31.97, -2.61], [31.66, -2.02], [31.95, -0.13],
     [33.36, 0.47], [34.28, -0.35]], // Lake Victoria
    [[30.81, -8.58], [30.46, -8.5], [30.15, -7.3], [29.19, -6.04], [29.18, -3.35], [29.81, -5.11],
     [29.72, -6.24], [30.53, -6.92], [31.14, -8.45], [31.18, -8.74]], // Lake Tanganyika
    [[35.26, -14.28], [34.88, -14.01], [34.71, -14.26], [34.32, -13.38], [34.19, -10.59], [33.96, -9.53],
     [34.52, -10.03], [34.96, -11.58], [34.87, -13.7]], // Lake Malawi
    [[109.86, 55.54], [109.54, 54.12], [108.53, 53.51], [108.98, 53.39], [106.31, 52.32], [105.97, 51.77],
     [104.66, 51.48], [103.72, 51.71], [105.17, 51.91], [106.54, 52.71], [108.22, 53.98], [109.24, 55.57]], // Lake Baikal
    [[29.84, 61.23], [30.85, 61.78], [32.9, 60.69], [32.58, 60.21], [31.11, 59.93]], // Lake Ladoga
    [[36.42, 61.39], [35.86, 60.87], [34.85, 61.03], [35.61, 61.2], [34.34, 61.83], [34.59, 61.94], [34, 62.52],
     [35.11, 62.05], [35.54, 62.35], [34.49, 62.9], [35.74, 62.52], [35.69, 62.04]], // Lake Onega
    [[78.99, 46.75], [79.24, 46.68], [79.02, 46.45], [78.45, 46.3], [75.46, 46.67], [74.28, 46], [74.09, 45.51],
     [74.06, 44.99], [73.44, 45.81], [74.63, 46.75], [78.3, 46.47]], // Lake Balkhash
  ];
  // Named reaches from 50m rivers_lake_centerlines joined downstream
  // across lake centre lines and simplified to 0.22° before projection.
  const rivers = [
    [[33.19, 0.43], [32.84, 1.4], [32.1, 1.66], [32.3, 2.2], [31.37, 2.19], [31.4, 2.95], [32.02, 3.61],
     [31.52, 4.33], [31.77, 5.7], [30.55, 7.52], [30.2, 8.93], [30.46, 9.49], [31.52, 9.38], [32.27, 10.15],
     [32.11, 10.51], [32.65, 11.1], [32.8, 13], [32.2, 14.64], [32.49, 15.63], [32.63, 16.26], [33.63, 16.82], [33.94, 18.11],
     [33.14, 19.5], [31.3, 18.02], [30.81, 18.15], [30.51, 18.79], [30.37, 20.77], [31.54, 22.25],
     [32.86, 23.21], [32.92, 24.77], [32.5, 25.48], [32.73, 26.13], [32.02, 26.2], [30.87, 27.5],
     [30.74, 28.23], [31.24, 30.12], [30.4, 31.46]], // Nile to Rosetta
    [[31.24, 30.12], [31.24, 30.93], [31.84, 31.53]], // Damietta
    [[37.18, 11.04], [37.2, 11.91], [38.46, 11.04], [38.38, 10.14], [37.66, 9.88], [36.48, 10.47], [35.72, 10],
     [35.35, 10.16], [35.16, 11.14], [34.41, 11.64], [33.57, 14.34], [32.49, 15.63]], // Blue Nile
    [[-10.73, 9.09], [-10.8, 10.29], [-9.66, 10.68], [-6.95, 13.32], [-4.41, 14.31], [-3.03, 16.65],
     [-0.46, 16.96], [0.74, 15.41], [0.68, 14.99], [2.31, 13.3], [2.52, 12.55], [4.69, 10.96], [4.65, 9.31],
     [6.29, 8.71], [6.72, 8.14], [6.71, 5.98], [6.08, 4.29]], // Niger
    [[8.22, 48.05], [9.3, 48.08], [12.03, 49.03], [14.58, 48.22], [16.21, 48.38], [17.76, 47.77],
     [19.07, 47.81], [18.73, 46.01], [19, 45.4], [20.25, 45.15], [20.73, 44.69], [22.64, 44.65], [22.92, 43.83],
     [25.5, 43.67], [28.02, 44.34], [28.08, 45.41], [29.68, 45.15]], // Danube
    [[8.75, 46.68], [9.52, 46.91], [9.63, 47.47], [7.53, 47.67], [8.49, 49.33], [8.3, 49.98], [7.61, 50.22],
     [6.36, 51.78], [3.98, 51.85]], // Rhine
    [[41.46, 40.18], [40.17, 39.89], [40.12, 39.57], [38.49, 39.45], [38.81, 38.87], [38.37, 38.55],
     [39.25, 38.15], [37.85, 37.29], [38.27, 36.56], [38.08, 36.07], [39.83, 35.68], [40.99, 34.43],
     [42.37, 34.33], [42.88, 33.58], [44.12, 33.05], [44.77, 31.48], [46.48, 30.9], [47.44, 31], [48.55, 29.96]], // Euphrates to the Gulf
    [[39.64, 38.42], [40.43, 37.83], [41.8, 37.71], [42.9, 36.69], [43.85, 34.19], [44.4, 33.97], [44.4, 33.29],
     [45.38, 32.6], [46.69, 32.44], [47.44, 31]], // Tigris
    [[81.64, 31.45], [81.19, 31.67], [81.19, 32.32], [79.73, 32.44], [75.79, 35.33], [74.7, 35.84],
     [74.34, 35.41], [73.42, 35.54], [72.89, 35], [72.84, 34.2], [72.04, 33.76], [70.86, 31.57], [70.61, 29.02],
     [68.34, 27.6], [67.91, 26.91], [68.35, 25.14], [67.45, 24.04]], // Indus
    [[79.84, 30.89], [79.74, 30.54], [78.2, 30], [78.02, 29.49], [78.43, 28.15], [79.52, 27.57], [80.65, 26.14],
     [82.23, 25.24], [82.88, 25.14], [83.17, 25.51], [84.43, 25.75], [87.52, 25.37], [88.86, 23.86],
     [89.35, 21.72]], // Ganges
    [[82.4, 30.41], [84.85, 29.21], [90.08, 29.36], [93.25, 29.01], [95.29, 29.85], [95.39, 29.41],
     [94.81, 28.85], [95.44, 27.88], [94.44, 27.01], [89.89, 25.9], [89.71, 23.96], [90.27, 23.46],
     [90.44, 22.75]], // Brahmaputra
    [[73.65, 20.01], [76.71, 18.99], [78.95, 19.06], [80.32, 18.69], [80.99, 17.62], [82.34, 16.71]], // Godavari
    [[97.98, 28.42], [98.34, 28.01], [98.04, 27.71], [98.37, 26.85], [98.1, 25.87], [97.29, 25.31],
     [97.18, 24.21], [96.33, 24.15], [96.01, 21.91], [95.48, 21.87], [94.74, 20.85], [95.17, 19.71],
     [95.07, 18.59], [95.65, 17.39], [94.89, 16.18]], // Irrawaddy
    [[96.94, 31.97], [97.38, 30.78], [98.62, 29.13], [99.34, 25.32], [100.51, 24.54], [100.07, 23.28],
     [101.15, 21.58], [100.11, 20.26], [100.32, 20.39], [100.65, 19.83], [102.2, 20.06], [101.46, 17.9],
     [102.1, 18.21], [102.66, 17.82], [103.29, 18.41], [103.95, 18.32], [104.82, 17.3], [104.82, 16.47],
     [105.64, 15.66], [106.02, 12.43], [104.95, 11.59], [105.38, 10.64], [106.14, 10.22]], // Mekong
    [[103.92, 25.88], [103.81, 25.13], [103.06, 24.68], [103.23, 23.8], [104.54, 24.74], [105.21, 24.99],
     [105.99, 24.66], [106.96, 25.22], [107.9, 23.72], [108.45, 24.03], [109.9, 23.43], [111.3, 23.48],
     [111.71, 23.16], [112.8, 23.15], [113.55, 22.59]], // Pearl River system
    [[90.79, 34.3], [92.99, 34.1], [94.66, 34.74], [97.01, 33.31], [98.86, 31.32], [98.61, 31.21],
     [99.6, 27.43], [100, 26.9], [100.39, 27.84], [100.46, 26.24], [101.73, 26.6], [101.91, 25.98],
     [102.99, 26.4], [102.9, 27.31], [103.85, 28.67], [105.86, 28.84], [106.57, 29.59], [107.63, 29.87],
     [108.5, 30.89], [111.16, 30.83], [111.54, 30.29], [112.25, 30.28], [112.41, 29.74], [113.1, 29.46],
     [114.4, 30.66], [115.5, 29.88], [116.33, 29.82], [118.31, 31.34], [118.69, 32.07], [119.64, 32.24],
     [120.07, 31.96]], // Yangtze
    [[96.16, 35.13], [97.29, 34.84], [97.93, 35.08], [98.47, 34.44], [99, 34.43], [99.32, 33.75],
     [100.19, 33.6], [100.74, 33.93], [102.39, 33.43], [102.21, 33.9], [100.38, 34.83], [100.25, 35.7],
     [100.9, 36.14], [102.95, 35.81], [104, 36.08], [104.71, 36.63], [104.35, 37.17], [105.91, 37.66],
     [106.87, 39.08], [106.72, 40.02], [107.86, 40.86], [111.41, 40.01], [110.5, 38.11], [110.78, 37.61],
     [110.38, 37.01], [110.58, 35.53], [110.27, 34.64], [111.84, 35.07], [114.68, 34.93], [117.35, 37.08],
     [119.04, 37.81]], // Yellow River
  ];
  // Indicative axes within the 10m geography_regions_polys ranges, except Banthat.
  // They give continental context, with no surveyed peaks or cable fixes.
  const ridges = [
    [[6.3, 44.3], [7.1, 46], [10.6, 46.8], [14.7, 47]], // Alps
    [[39, 44.3], [44.2, 43], [47.9, 41.5]], // Caucasus
    [[47, 34.6], [49.4, 32.5], [52.9, 28.9], [54.9, 27.7]], // Zagros
    [[67.6, 35.9], [71, 36.4], [74.2, 36]], // Hindu Kush
    [[75.8, 36.9], [77.4, 35.2], [79, 34.4]], // Karakoram
    [[76.8, 33], [79.9, 31], [83.9, 28.9], [89, 28], [94.3, 28.3]], // Himalayas
  ];
  const hills = [
    [[-8.5, 30.1], [-5.3, 32.6], [0.5, 34.6], [7.2, 35.5]], // Atlas
    [[36.3, 28.1], [37.6, 26.5], [39.4, 23.8]], // Hejaz
    [[41.5, 20.7], [43.4, 17.4]], // Asir
    [[38.3, 16.5], [38.9, 12], [38.4, 8.4], [39, 5.9]], // Ethiopian Highlands
    [[73.5, 19.5], [74.1, 16.5], [75.4, 13.3], [76.5, 11.3]], // Western Ghats
    // Banthat uplands, from Fig. 1 in Khunweechuay et al. (2023).
    // The mark indicates the range, leaving the two highway cuts unplaced.
    [[99.83, 7.55], [100.02, 7.13]],
    [[104.6, 20.4], [104.3, 18.9], [106.8, 16.2], [108.3, 12.1]], // Annamites
  ];
  // Natural Earth 10m geography_regions_polys desert outlines, simplified to 0.5°.
  const deserts = [
    [[17.9, 29.56], [32.3, 30.63], [35.7, 22.95], [36.87, 22.02], [38.46, 15.16], [37.73, 13.48],
     [36.62, 15.25], [36.07, 15], [35.13, 12.82], [33.75, 12.11], [33.55, 9.96], [29.44, 9.34], [21.3, 10.64],
     [19.99, 9.95], [19.87, 11.11], [17.14, 11.54], [17.61, 10.2], [16.2, 11.55], [15.78, 10.06], [14.77, 9.95],
     [13.33, 12.42], [8.42, 14.09], [-0.43, 13.87], [-3.8, 14.92], [-2.07, 16.18], [-2.9, 16.49],
     [-0.24, 16.71], [-1.23, 17.16], [-4.91, 15.66], [-4.86, 14.75], [-13.98, 14.92], [-16.48, 15.77],
     [-16.12, 20.24], [-17.05, 21.14], [-14.46, 26.18], [-12.62, 28], [-8.24, 28.84], [5.63, 34.61],
     [8.7, 34.21], [12.08, 31.8]], // SAHARA
    [[52.12, 22.62], [55.54, 23.64], [56.19, 21.56], [54.85, 19.35], [53.1, 18.18], [47.22, 16.61],
     [44.86, 17.3], [45.05, 19.2], [49.74, 24.25]], // RUB’ AL KHALI
  ];
  return {
    coast: [...M.shores(map, shores, { smallest: 21 }), ...M.shores(map, islands, { smallest: 0.1 })],
    lakes: M.shores(map, lakes), rivers: M.streams(map, rivers),
    ridges: M.streams(map, ridges), hills: M.streams(map, hills), deserts: M.shores(map, deserts),
  };
}

// The cable has its own scale. Reproject public-domain Natural Earth outlines
// from the kit's local world file. Only markers are surveyed localities.
// Intermediate bends are drawing points in the sea, never geographic fixes.
function cable() {
  const M = require("../kit/map");
  const { fitProjection } = require("../fit-projection");
  const base = require("../../examples/kit/eighty-days-coast.json").world;
  const key = "mother-earth-mother-board";
  const map = M.flat([0, 0, 1400, 960], [-20, -17, 161, 75]);
  const locations = {
    ...require("../../data/volume-locations.json")[key],
    "Ban Pak Bara": [99.72453, 6.85677, "GeoNames · Ban Pak Bara", "https://www.geonames.org/1155474/ban-pak-bara.html"],
    Penang: [100.24963, 5.37292, "GeoNames · island", "https://www.geonames.org/1735107/"],
  };
  const offsets = {
    Porthcurno: [-11, -7], Estepona: [12, -12], Palermo: [10, -14], Alexandria: [-14, 10],
    "Port Said": [12, -8], Suez: [15, 14], Dubai: [8, -12], Bombay: [14, -9],
    "Ban Pak Bara": [0, -38, 2], Songkhla: [0, -16], Penang: [-13, 25],
    "Lan Tao Island": [-14, -7], Shanghai: [-12, -7], "Koje-do Island": [-10, -14],
    Ninomiya: [11, -11], Miura: [11, 14, 4],
  };
  const sources = [plates[key].sources[0][1], "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/"];
  const anchors = {}, settlements = {}, controls = [], siteRefs = {};
  for (const [name, [dx, dy, minZoom]] of Object.entries(offsets)) {
    const [lon, lat, , source] = locations[name];
    if (!sources.includes(source)) sources.push(source);
    siteRefs[name] = sources.indexOf(source);
    const at = anchors[name] = map.at(lon, lat);
    controls.push({ id: name, lon, lat, at });
    settlements[name] = { at, offset: [dx, dy], minZoom, major: ["Penang", "Porthcurno", "Ninomiya", "Dubai"].includes(name) };
  }
  const mapSources = [
    ...sources,
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
    "https://jssm.umt.edu.my/wp-content/uploads/sites/51/2023/03/JSSM-V18N1-ARTIKEL-3-REVISED-RESIZED.pdf",
  ];
  const fit = fitProjection({ controls, kind: "equirectangular", tolerance: 0.1, barAtLatitude: 29, scale: { distance: 2000, units: "km" } });
  if (fit.maxResidual >= fit.tolerance || fit.inversions.length) throw Error("Check FLAG projection");
  const lines = [], passages = [];
  function span(from, to, via, mode = "sea") {
    passages.push({ from, to, via, mode });
    lines.push({ points: [anchors[from], ...via, anchors[to]], weight: mode === "sea" ? 3 : 5, kind: "cable" });
  }
  span("Porthcurno", "Estepona", [[85, 316], [72, 371], [78, 409], [100, 419], [111, 419], [114, 417]]);
  span("Estepona", "Palermo", [[127, 416], [189, 399], [240, 396], [257, 394]]);
  const messina = [[263, 394], [274, 396], [275.5, 399], [275.4, 402], [294, 426]];
  span("Palermo", "Alexandria", [...messina, [356, 449]]);
  span("Palermo", "Port Said", [...messina, [381, 444]]);
  span("Alexandria", "Suez", [[400, 470]], "land");
  span("Port Said", "Suez", [[405, 465]], "land");
  // Both schematic legs pass through Hormuz. Follow the gulf between
  // the projected shores even where the straits narrow to a few pixels.
  const hormuz = [[585, 507], [591, 501], [597, 512], [609, 518]];
  span("Suez", "Dubai", [[407, 475], [410, 483], [416, 492], [460, 573], [486, 615],
    [490, 625], [494, 628], [536, 619], [627, 558], ...hormuz.slice().reverse()]);
  span("Dubai", "Bombay", [...hormuz, [637, 550]]);
  const india = [[713, 627], [753, 698], [815, 694], [860, 648], [892, 655]];
  span("Bombay", "Ban Pak Bara", [...india, [913, 673]]);
  span("Bombay", "Penang", [...india, [918, 696]]);
  span("Ban Pak Bara", "Songkhla", [[929, 674]], "land");
  span("Songkhla", "Lan Tao Island", [[977, 661], [1032, 635], [1052, 582]]);
  const china = [[1044, 542], [1075, 532], [1085, 511], [1118, 476]];
  span("Lan Tao Island", "Shanghai", [...china, [1107, 467]]);
  span("Lan Tao Island", "Koje-do Island", [...china, [1134, 442]]);
  passages.push({ from: "Ninomiya", to: "Miura", directed: true,
    break: "The account compares stations under rival ownership. It gives no cable course between these two landings." });
  const notes = {
    Porthcurno: "Cornwall gives FLAG its English end. Here Stephenson also visits a museum of older cables.",
    Estepona: "The description puts the Spanish landing before the passage through Gibraltar. The bend by the strait is schematic.",
    Palermo: "Two Egyptian approaches follow Sicily in the proposed alignment.",
    Alexandria: "One of the Egyptian approaches. The route continues overland to Suez.",
    "Port Said": "A second northern approach reaches the same gulf by land.",
    Suez: "Both land crossings reach Suez. The account follows the line down the Red Sea, with a possible branch to Jedda.",
    Dubai: "The projected route rounds the Arabian Peninsula. Dubai is to house the operations centre.",
    Bombay: "The report calls the landing Bombay. From here the plan rounds India and crosses the Bay of Bengal.",
    "Ban Pak Bara": "The Andaman Sea approach gives way to an overland crossing of Thailand. Stephenson describes two highway routes, with crews breaking through rock in the mountains. One line here stands for both crossings.",
    Songkhla: "The connection returns to the sea on the eastern side of Thailand.",
    Penang: "The island receives a branch. This pin locates the island. The report leaves the junction offshore and the gardens are a reporting stop.",
    "Lan Tao Island": "Stephenson uses this spelling for the Hong Kong island. Farther north the plan forks in the East China Sea.",
    Shanghai: "One branch of the East China Sea fork goes to the mainland.",
    "Koje-do Island": "The other fork reaches Korea. The account also names two Japanese landings without giving the precise underwater junctions.",
    Ninomiya: "The reporter takes us inside KDD’s station. Japan is to have two landings controlled by different companies.",
    Miura: "IDC’s station has different equipment and a beach below it. The two landings reflect an agreement between competitors.",
  };
  function route(id, name, stops, note) {
    const visits = stops.map(place => ({
      id: id + "/" + place.toLowerCase().replaceAll(" ", "-"), place, label: place,
      locator: id === "japan" ? "Wired · Japanese landing stations, KDD and IDC"
        : place === "Ban Pak Bara" ? "Wired · FLAG system and the two highway routes across Thailand"
          : "Wired · FLAG system, Porthcurno to Japan",
      refs: [0, siteRefs[place]], note: notes[place],
      links: place === "Penang" ? [{ label: "The gardens and the wire", hash: "#shorter-works-gardens?item=gardens" }] : [],
    }));
    return { name, stops, time: "1996 plan", refs: [0, 1], visits, note };
  }
  const routes = [
    route("flag", "FLAG by Alexandria", ["Porthcurno", "Estepona", "Palermo", "Alexandria", "Suez", "Dubai", "Bombay", "Ban Pak Bara", "Songkhla", "Lan Tao Island", "Shanghai"],
      "Wired’s account of the FLAG system, following one Egyptian approach and one Chinese fork. The bends suggest the seas named in the report."),
    route("egypt", "The other Egyptian approach", ["Palermo", "Port Said", "Suez"],
      "The FLAG paragraph sends a second approach from Sicily to Port Said, then overland."),
    route("branch", "The Penang branch", ["Bombay", "Penang"],
      "The FLAG paragraph names Penang as a branch off the Andaman Sea section. The line indicates a destination, with its precise split unknown."),
    route("korea", "The Korean fork", ["Lan Tao Island", "Koje-do Island"],
      "The FLAG paragraph describes an East China Sea fork. Its position here is schematic."),
    route("japan", "Two Japanese landings", ["Ninomiya", "Miura"],
      "Wired compares the stations of KDD and IDC. Japan is the end of the project. The account leaves the final offshore course open."),
  ];
  const titles = {
    "FLAG · 1996": [684, 218, 0, 32, "polity"],
    "28,000 km from England to Japan": [684, 259, 0, 23, "chamber"],
    "September 1997 · projected finish": [684, 291, 0, 17, "chamber"],
    "EUROPE": [316, 272, 0, 17, "region"], "AFRICA": [273, 618, 0, 23, "region"],
    "ASIA": [807, 367, 0, 25, "region"], "INDIA": [785, 531, 0, 14, "polity"],
    "CHINA": [954, 462, 0, 17, "polity"], "JAPAN": [1290, 380, 0, 15, "polity"],
    "EGYPT": [367, 501, 0, 12, "polity"], "THAILAND": [927, 612, 0, 12, "polity"],
    "Indian Ocean": [699, 785, 0, 24, "sea"], "Pacific Ocean": [1219, 616, 0, 21, "sea"],
    "Arabian Sea": [640, 612, 0, 14, "sea"], "Bay of Bengal": [845, 605, 0, 13, "sea"],
    "Two carriers, two landings": [1104, 247, 0, 17, "chamber"],
    "KDD at Ninomiya · IDC at Miura": [1104, 273, 0, 15, "chamber"],
    "The branch serves Penang.": [946, 829, 0, 18, "chamber"],
    "The gardens tell a different story.": [946, 856, 0, 16, "chamber"],
  };
  return {
    name: "The FLAG proposal", anchors, sources: mapSources,
    geography: { chart: "land", lines, symbolScale: 0.7, climate: "none", cartouche: [213, 811],
      compass: [1285, 821], scale: { ...fit.scale, width: K.round(fit.scale.width), label: "2,000 km at 29° N" } },
    note: "The planned 1996 cable links the named localities. Lines and offshore forks are schematic. Japan’s two terminals stand apart where the exact final course is unknown. The reporting team missed over half the countries. Natural Earth supplies coasts, inland waters, terrain regions and city points. Khunweechuay and colleagues map the Banthat uplands. All ranges are approximate. Other locations come from GeoNames (CC BY 4.0). North is up. Zoom to separate close neighbours.",
    land: cableTerrain(M, map, base),
    places: { settlements, titles, regions: { "Across Egypt": [302, 386, 214, 147], "Andaman Sea": [806, 594, 248, 170], "Japanese landings": [1190, 396, 88, 60] } },
    books: [{ title: readings.find(w => w.id === key).title, sources, routes,
      limits: "Wired gives a planned length and a forecast. The map locates towns and islands, leaving individual cable stations and the eventual completion date open." }],
    passages,
  };
}
