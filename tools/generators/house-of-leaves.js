// node tools/generators/house-of-leaves.js [data/house-of-leaves[-testimony]]
// Two reports use a scale in sixteenths. The third has no stated precision.
// On p. 40 even the things at the two ends of the dimension line change.
const path = require("node:path");
const fs = require("node:fs");
const { shape, line, box, group, times, place, ring, dice } = require("../kit/shapes");
const { writeJSON, writeSheet, weigh } = require("../kit/write");

const id = "house-of-leaves", title = "House of Leaves";
const common = { title, author: "Mark Z. Danielewski", companion: id, category: "Science fiction", preview: [0, 0, 1400, 960] };
const preview = n => "https://insight.randomhouse.com/fullpage.do?pContentType=JPG&pName=fullpage&pISBN=9780375420528&pPageID=" + n;
const belletto = "https://sites.lafayette.edu/belletts/files/2010/07/House-of-Leaves.pdf";
const pressman = "https://www.jessicapressman.com/wp-content/uploads/2012/07/Pressman-House-of-Leaves.pdf";
const chapter = "https://www.supersummary.com/house-of-leaves/chapters-4-8/";
const roostma = "https://dspace.ut.ee/bitstreams/ba279d81-052d-4f1a-ace1-35abdf63b943/download#page=116";
const guide = "https://www.penguinrandomhouse.com/books/36526/house-of-leaves-by-mark-z-danielewski/9780375420528/readers-guide/";

function write({ anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, sheet);
  // The kit checks point pairs. Save the named positions after that check.
  if (anchors) {
    const names = new Map(Object.entries(anchors).map(([key, at]) => [at, key]));
    for (const mark of Object.values(sheet.places.settlements)) mark.at = names.get(mark.at);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error(sheet.id + " exceeds its thumbnail budget");
  console.log(sheet.id, bytes, "of", limit);
}

const red = "#9e3d2d", blue = "#285474", cream = "#f3e8cd", gold = "#d4a969", oak = "#986445";
const block = (x, y, w, h, tint, kind = "interior", hatch) => shape(box(x, y, w, h), kind, tint, hatch);
const caption = (x, y, size, kind = "chamber") => ({ at: [x, y], size, kind });
const cut = (x, y, w, h) => block(x, y, w, h, "#b4a184", "cutaway", "diagonal");

// Each strip magnifies half an inch. Sixteen divisions per inch on both.
const start = 235, step = 65, tick = n => start + n * step;
function rule(y, n, color) {
  const end = tick(8), x = tick(n);
  return [
    block(start - 12, y, end - start + 24, 49, "#ead1a0", "masonry"),
    block(start, y + 36, x - start, 13, color, "roof", "horizontal"),
    times(9, i => line([[tick(i), y], [tick(i), y + (i % 2 ? 15 : i % 4 ? 23 : 34)]], i % 2 ? 1.6 : 2.5)),
    shape([[x - 10, y - 16], [x + 10, y - 16], [x, y]], "roof", color),
    line([[x, y], [x, y + 49]], 4),
  ];
}

// A spine is drawn about its lower right corner, the pivot in the fall.
function volume(x, y, width, height, turn, tint, index) {
  return place(group(
    block(-width, -height, width, height, tint, ["roof", "masonry", "metal", "interior"][index % 4]),
    block(2 - width, 10 - height, width - 4, 14, cream, "glass"),
    [5 - height, 29 - height, -9, -5].map(d => line([[1 - width, d], [-1, d]], 0.95)),
    line([[3 - width, 14 - height], [-3, 14 - height]], 0.5, "wall", 1.8),
    line([[3 - width, 18 - height], [-3, 18 - height]], 0.5, "wall", 1.8),
  ), x, y, { turn });
}
const edge = 1110, plaster = 1308, gap = (edge + plaster) / 2;
const top = 320, floor = 816, pitch = 120;
const row = i => top + pitch * (i + 1);
function shelf() {
  const left = 853, random = dice(40), colors = [blue, "#8e8756", red, "#6a4439", gold, "#407369"];
  const books = times(4, r => {
    const falling = r === 1;
    let x = left + 13, i = 0;
    const spines = [];
    for (;;) {
      const width = Math.floor(random(13, 29));
      if (x + width > edge - (falling ? 133 : 3)) break;
      x += width;
      spines.push(volume(x, row(r), width, Math.floor(random(70, 102)), 0, colors[(r + i) % colors.length], i++));
    }
    return spines;
  });
  // A space on the second shelf for the novel Tom takes down. That shelf
  // must end in the open air. An upright there would stop the books.
  const tip = [[-100, 6], [-78, 12], [-56, 19], [-33, 28], [-8, 38]];
  return [
    cut(plaster, top - 61, 33, floor - top + 61),
    block(plaster, top - 61, 7, floor - top + 61, cream),
    cut(left - 8, floor, plaster - left + 41, 22),
    block(left, top, edge - left, floor - top, "#60503d", "foundation", "horizontal"),
    block(left, top, 12, floor - top, oak, "roof"),
    times(5, i => [
      block(left - 2, row(i - 1), edge - left + 2, 12, "#b37a4e", "masonry"),
      line([[left, row(i - 1) + 8], [edge, row(i - 1) + 8]], 1.2),
    ]),
    books, tip.map(([dx, tilt], i) => volume(edge + dx, row(1), 18, 92, tilt, colors[i], i)),
    volume(edge + 36, row(1) + 38, 23, 94, 62, red, 2),
    volume(edge + 96, row(1) + 78, 20, 81, 114, blue, 0),
    volume(edge + 152, floor - 72, 24, 97, -78, gold, 1),
    volume(edge + 36, floor, 21, 84, 90, red, 2),
    line([[edge, top - 10], [edge, top + 30]], 2.3),
    line([[edge, top + 9], [plaster, top + 9]], 2.7),
    [[edge, 1], [plaster, -1]].map(([x, s]) =>
      shape([[x, top + 9], [x + s * 19, top + 3], [x + s * 19, top + 15]], "roof", red)),
  ];
}

function meter(x, y) {
  return [
    block(x, y, 158, 88, blue, "roof"),
    block(x + 9, y + 9, 94, 70, "#bcc9ad", "glass"),
    [29, 50].map(d => line([[x + 28, y + d], [x + 84, y + d]], 8)),
    [22, 44, 66].map((d, i) => shape(ring(x + 129, y + d, 8), "metal", i ? gold : red)),
    block(x + 158, y + 34, 7, 20, red, "metal"),
    line([[x + 165, y + 44], [x + 280, y + 44]], 2.5, "cable"),
    cut(x + 280, y - 24, 17, 136),
  ];
}

// Introduction xviii. Tape placement is schematic, with no reading imported
// from the survey. Nail heads and close ticks belong only to this inset.
function room(x, y) {
  const w = 281, h = 138;
  function tape(u, v, len, turn) {
    return place(group(block(0, 0, len, 10, "#e1bd70", "metal"),
      times(Math.floor(len / 9), i => line([[i * 9 + 4, 0], [i * 9 + 4, i % 4 ? 3 : 6]], 0.8)),
      [4, len - 4].map(d => shape(ring(d, 6, 1.6), "roof", blue)),
    ), x + u, y + v, { turn });
  }
  return [
    cut(x - 12, y, 12, h), cut(x + w, y, 12, h), cut(x - 12, y + h, w + 24, 14),
    block(x, y, w, h, "#e8dbc2", "interior"),
    tape(8, 5, 265, 0), tape(20, 19, 102, 90), tape(268, 19, 102, 90),
    tape(35, 18, 205, 28), tape(240, 26, 205, 152), tape(6, h - 10, w - 12, 0),
  ];
}

function elevation() {
  const sources = [preview(20), pressman + "#page=5", belletto + "#page=7", chapter, roostma];
  const anchors = {}, settlements = {};
  function stop(key, name, x, y, dx, dy) {
    anchors[key] = [x, y];
    settlements[name] = { at: anchors[key], major: true, offset: [dx, dy], kind: "illustrated" };
    return name;
  }
  const trial = stop("trial", "Will alone", tick(4), 321, -320, 2);
  const repeat = stop("repeat", "Will and Tom", tick(5), 464, -384, 3);
  const match = stop("match", "Reston’s meter", 554, 735, 10, -87);
  const tapes = stop("tapes", "Johnny’s room", 215, 734, 0, -86);
  const opening = stop("opening", "The gap", gap, 382, 0, 44);
  const shelfEnd = stop("shelf", "Audrie’s shelves", edge, row(1), -75, -275);
  const ground = stop("ground", "The floor", edge + 120, floor, 0, 58);
  function visit(key, place, label, locator, refs, note, item) {
    return { id: key, place, label, locator, refs, note,
      ...(item && { links: [{ label: item[1], hash: "#" + id + "-testimony?item=" + item[0] }] }) };
  }
  const steps = [
    visit("survey/tapes", tapes, "A precaution", "Introduction, p. xviii", [0],
      "Johnny nails measuring tapes to the walls and floor of his own room. The introduction gives no width to carry across to Ash Tree Lane.", ["scraps", "What Johnny takes home"]),
    visit("survey/first", trial, "Four sixteenths", "IV, p. 30 · Pressman p. 110", [1, 3],
      "A closet appears between two bedrooms. Will measures the house and finds the inside a quarter inch wider than the outside."),
    visit("survey/second", repeat, "Five sixteenths", "IV, p. 32 · Belletto p. 105", [2],
      "The brothers put the excess at 5/16 inch. Their result differs from Will’s by a single tick. The difference alone cannot establish that the house grew.", ["widths", "Who reports the widths?"]),
    visit("survey/match", match, "The widths agree", "IV, p. 38 and the next trial · Belletto p. 105 and SuperSummary", [2, 3, 4],
      "Billy Reston brings a laser distance meter. The chapter guide says the brothers now get matching widths. The sign on the instrument stands for agreement. The guide gives no precise zero."),
    visit("survey/gap", opening, "At least a foot", "IV, p. 40 · Roostma pp. 115–116", [4, 3],
      "When Tom takes a novel, books tumble into a gap of at least a foot. The two ends of this span are the shelf edge and the plaster. Neither ruler above measures that distance.", ["fall", "How the books fall"]),
  ];
  const drop = [
    visit("books/shelf", shelfEnd, "A prop for the door", "IV, p. 40 · Pressman p. 110", [1, 3],
      "Will wants the closet door held open. Tom reaches for the biggest volume on the shelves Audrie helped Karen build."),
    visit("books/floor", ground, "The wall fails", "IV, p. 40 · Roostma pp. 115–116", [4],
      "The books lean into one another. The wall stopped them before. This time the last ones go over the edge."),
  ];
  const route = (name, time, note, visits) => ({
    name, time, note, major: true, refs: [...new Set(visits.flatMap(v => v.refs))], stops: visits.map(v => v.place), visits,
  });
  const breaks = [
    "The introduction leaves Johnny’s apartment. Chapter IV belongs to the film account.",
    "Chapter IV changes from Will’s first survey to the brothers’ comparison.",
    "Chapter IV brings a new instrument into the survey.",
    "Chapter IV turns from the house’s widths to the end of a bookshelf.",
  ];
  const firstY = anchors.trial[1], secondY = anchors.repeat[1];
  return { ...common, id, name: "Rulers and books", sources, anchors,
    note: "Will’s first mark falls four ticks from the start, the brothers’ five. Both rulers measure the excess inside the house. When the widths agree, look at the space the books fall through. The wall that once held them up is now beyond the shelf. The smaller cutaway belongs to Johnny alone.",
    geography: { chart: "elevation", allEstimated: true, horizon: 958, cartouche: [216, 79], scale: { label: "Separate sections · IV and xviii" } },
    scene: group(
      line([[53, 192], [1347, 192]], 1.8), line([[810, 212], [810, 911]], 1.3),
      line([[57, 594], [780, 594]], 1.3), line([[416, 621], [416, 907]], 0.8),
      rule(firstY, 4, blue), rule(secondY, 5, red),
      line([[tick(4), firstY + 50], [tick(4), secondY - 4]], 1.6, "guide"),
      shelf(), room(75, 679), meter(474, 699),
    ),
    places: { settlements, titles: {
      "Ash Tree Lane · Chapter IV": caption(876, 72, 18, "tier"),
      "Why do the books fall?": caption(876, 139, 49),
      "Inside width minus outside width": caption(415, 233, 21, "polity"),
      "¼ inch": caption(tick(4), firstY - 27, 30, "river"),
      "5/16 inch": caption(tick(5), secondY - 27, 30, "warning"),
      "0": caption(start, secondY + 79, 21),
      "½": caption(tick(8), secondY + 79, 23),
      "Each tick marks 1/16 inch": caption(491, secondY + 81, 20),
      "Introduction · xviii": caption(215, 879, 17, "tier"),
      "The tapes stay in his room": caption(215, 910, 17),
      "The widths agree": caption(613, 855, 24, "polity"),
      "SuperSummary reports a match": caption(614, 893, 17),
      "Shelf end to plaster": caption(1093, 233, 22, "polity"),
      "At least a foot": caption(gap, top - 27, 24, "warning"),
      "Tom lifts a novel": caption(973, 878, 20),
      "The last books topple past the shelf": caption(1090, 915, 18),
    }, details: {
      "One tick apart": { at: [tick(4), 409], minZoom: 1.75, offset: [-15, 0] },
      "A novel removed": { at: [957, 522], minZoom: 2, offset: [-15, -14] },
      "Plaster": { at: [plaster, 499], minZoom: 1.8, offset: [-13, 2] },
    }, regions: {
      "The two surveys": [29, 186, 780, 428], "The books fall": [808, 180, 559, 754],
      "The tapes": [28, 595, 380, 340], "The laser meter": [420, 595, 386, 340],
    } },
    passages: [
      ...breaks.map((reason, i) => ({ from: steps[i].place, to: steps[i + 1].place, directed: true, break: reason })),
      { from: shelfEnd, to: ground, directed: true, via: [[1160, 579], [1206, 648], [1223, 729]], mode: "air" },
    ],
    books: [{ title, sources, limits: "Only the rulers share a scale. The rooms, books, meter and falling path are schematic. The tape scene comes from the Pantheon preview. Page numbers for the later scenes follow the passages quoted by Pressman, Belletto and Roostma.",
      routes: [
        route("The measurements", "Introduction and chapter IV", "Start in Johnny’s apartment, then follow the comparisons at Ash Tree Lane. Each break changes the observer, the instrument or the surfaces.", steps),
        route("The falling books", "Chapter IV, p. 40", "The books leave the open end of the shelf. Follow them down to see what has failed to stop them.", drop),
      ] }],
  };
}
write(elevation());

// The arrows track handling within a document. The two copies share a
// title but there is no demonstrated descent from one copy to the other.
function testimony() {
  const sources = [preview(5), preview(9), preview(19), preview(20), belletto + "#page=4",
    guide, belletto + "#page=7", roostma, pressman + "#page=6"];
  const propositions = [
    { id: "credits", key: "edition", label: "Whose words?", evidence: "primary", locator: "Title leaf and foreword, vii", refs: [0, 1],
      summary: "The title leaf divides the work between Zampanò and Johnny. The foreword introduces another voice, the Editors." },
    { id: "existence", key: "documentary", label: "Was there a film?", evidence: "disputed", locator: "Introduction, xix–xx and pp. 6–7", refs: [4, 6],
      summary: "Johnny denies the film exists. On pages 6–7 Zampanò describes its public reception." },
    { id: "title", key: "books", label: "The same copy?", evidence: "disputed", locator: "XX, p. 465 and XXI, p. 513", refs: [8],
      summary: "Will burns pages in the dark. In Flagstaff a musician hands Johnny a book with the same title. A shared title cannot tell us how a book travelled." },
  ];
  const carriers = [
    { id: "foreword", contentKey: "edition", label: "The foreword", medium: "signed by the Editors", locator: "p. vii", refs: [1], evidence: "primary",
      note: "The Editors say a private first edition lacked chapter XXI, appendices II and III and the index. Their account belongs to the fiction." },
    { id: "papers", contentKey: "edition", label: "Zampanò’s papers", medium: "scattered fragments", locator: "Introduction, xvii–xviii", refs: [2, 3], evidence: "primary",
      note: "Johnny recalls ink on the margins of an envelope and even on a stamp. Some folds have erased whole passages." },
    { id: "text", contentKey: "edition", label: "Johnny’s typescript", medium: "commentary with notes", locator: "Introduction, xvii and p. 12", refs: [4], evidence: "secondary",
      note: "Belletto describes how Johnny arranges and types the papers. On page 12 he admits changing a word." },
    { id: "film", contentKey: "documentary", label: "The Navidson Record", medium: "purported film", locator: "Introduction, xix–xx and pp. 6–7", refs: [4, 6], evidence: "disputed",
      note: "Johnny says his search turned up no film. Zampanò writes as if thousands of people had seen it." },
    { id: "dark", contentKey: "books", label: "Will’s book", medium: "pages in the dark", locator: "XX, p. 465", refs: [8], evidence: "secondary",
      note: "Pressman quotes the title of the book Will burns for light. He is reading House of Leaves." },
    { id: "band", contentKey: "books", label: "The band’s copy", medium: "book in Flagstaff", locator: "XXI, p. 513", refs: [8], evidence: "secondary",
      note: "The copy Johnny encounters credits Zampanò and names Johnny as annotator. How did the musicians come by it?" },
  ];
  const witnesses = [
    { id: "editors", name: "The Editors", locator: "Foreword, vii and p. 4", refs: [1, 5],
      note: "The Editors describe a predecessor on page vii. According to the publisher’s guide, they also say they have never met Johnny in person." },
    { id: "johnny", name: "Johnny Truant", locator: "Title leaf, xvii–xviii and p. 12", refs: [0, 2, 3, 4],
      note: "The title gives Johnny the introduction and notes. The papers he takes home already bear marks of revision." },
    { id: "zampano", name: "Zampanò", locator: "Title leaf and pp. 6–7", refs: [0, 6],
      note: "The title page names Zampanò as author. His claim about the film’s audience rests on his own account." },
    { id: "will", name: "Will Navidson", locator: "IV, pp. 32 and 40 and XX, p. 465", refs: [6, 7, 8],
      note: "Will measures a house in the purported film. Much later its darkness forces him to burn the pages he is reading." },
  ];
  const actions = [];
  function add(key, label, actor, kind, carrier, evidence, transmission, locator, refs, claim, output) {
    actions.push({ id: key, label, order: actions.length + 1, actor, kind, carrier, evidence, transmission, locator, refs, claim, output });
  }
  add("omit", "Omitted chapter", "The Editors", "compose", "foreword", "primary", "direct", "Foreword, vii", [1],
    "The Editors say chapter XXI, both later appendices and the index were missing from a private edition.");
  add("scraps", "Paper scraps", "Johnny Truant", "carry", "papers", "primary", "dispatch", "Introduction, xvii–xviii", [2, 3],
    "Johnny takes the fragments he found in Zampanò’s apartment home.");
  add("hours", "Seven hours", "Johnny Truant", "read", "papers", "primary", "direct", "Introduction, xviii", [3],
    "Johnny loses track of time while reading. One evening he looks up to find that seven hours have passed.");
  add("deny", "Johnny’s search", "Johnny Truant", "report", "film", "secondary", "direct", "Introduction, xix–xx · Belletto p. 103", [4, 5],
    "Johnny says he searched for The Navidson Record and denies that the film exists.");
  add("public", "A public audience", "Zampanò", "report", "film", "disputed", "hearsay", "pp. 6–7 · Belletto p. 107", [6],
    "Zampanò claims a vast audience for the very film Johnny cannot find.");
  add("heater", "One added word", "Johnny Truant", "transcribe", "papers", "secondary", "copy", "p. 12 · Belletto p. 102", [4],
    "Johnny admits adding “water” before “heater” after losing hot water at home.", "text");
  add("widths", "Two excess widths", "Zampanò", "report", "text", "secondary", "hearsay", "IV, p. 32 · Belletto p. 105", [6],
    "In the commentary, the brothers’ 5/16 inch replaces Will’s ¼ inch.");
  add("fall", "Books fall", "Zampanò", "report", "text", "secondary", "hearsay", "IV, p. 40 · Roostma pp. 115–116", [7],
    "Tom removes a novel. The falling books reveal at least a foot between the shelf and the wall.");
  add("burn", "Will reads", "Will Navidson", "read", "dark", "secondary", "hearsay", "XX, p. 465 · Pressman pp. 112–113", [8],
    "The film account has Will reading House of Leaves by the light of its burning pages.");
  add("credit", "Johnny’s credit", "Johnny Truant", "receive", "band", "secondary", "direct", "XXI, p. 513 · Pressman p. 113", [8],
    "In Flagstaff the musicians hand Johnny a copy of House of Leaves that names him as annotator.");
  const attributions = [
    { id: "byline", carrier: "papers", speaker: "Title leaf", label: "Two credits", status: "attested", locator: "Inner title", refs: [0],
      note: "Zampanò gets the byline. Johnny gets the introduction and notes." },
    { id: "addition", carrier: "text", speaker: "Johnny", label: "A change to the heater", status: "attested", locator: "p. 12", refs: [4],
      note: "Johnny adds “water” before “heater”. His admission stops there." },
    { id: "audience", carrier: "film", speaker: "Zampanò", label: "Can Johnny find it?", status: "disputed", locator: "xix–xx and pp. 6–7", refs: [4, 6],
      note: "Zampanò describes an audience for a film Johnny says he cannot find." },
    { id: "transfer", carrier: "band", speaker: "Johnny", label: "A missing journey", status: "disputed", locator: "pp. 465 and 513", refs: [8],
      note: "The titles agree. No one traces a copy from Will to the musicians." },
  ];
  const name = "Who changed the record?";
  return { ...common, id: id + "-testimony", name, sources,
    note: "The title leaf credits two people. Follow Johnny from the scraps in Zampanò’s room to the word he adds to a heater. Then compare the books in the dark and at the bar. A title can recur even when the story gives no route between copies.",
    books: [{ title, sources, routes: [], limits: "Read from left to right in the order the book reveals each act. Johnny’s introduction and the film keep separate time. Direct access concerns what a person says or handles. It cannot settle whether the film exists. Later page numbers follow the cited critics and reading guide." }],
    geography: {
      chart: "diagram", archetype: "testimony", kicker: "House of Leaves · Mark Z. Danielewski",
      subtitle: "The missing film and the added word", edition: "Pantheon · ISBN 9780375420528",
      spec: { title: name, work: title, propositions, carriers, actions, witnesses, attributions,
        colophon: "Reading order only. The double line follows Johnny’s transcription. No line carries Will’s book to Flagstaff." },
      dynamic: {
        defaultMode: "all", clickAction: "trace",
        modes: [{ id: "all", label: "All" }, { id: "firsthand-only", label: "Direct" },
          { id: "disputed-highlight", label: "Reports" }, { id: "channel-trace", label: "Writing" }],
        lenses: [{ id: "all", label: "Everyone" }, ...witnesses.map(w => ({ id: w.id, label: w.name, group: "People" })),
          ...carriers.map(c => ({ id: c.id, label: c.label, group: "Documents" }))],
        scrubber: { kind: "stage", label: "Steps", min: 0, max: actions.length - 1, step: 1, playable: true,
          nullable: true, nullLabel: "All passages", stops: actions.map(({ id, label }, value) => ({ id, value, label })) },
      },
    },
  };
}
write(testimony());
