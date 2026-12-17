// node tools/generators/tigana.js [data/tigana[-timeline|-kin|-faces]]
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { tree } = require("../kit/tree");
const { panel, town } = require("../kit/map");
const { person, crowd, bird } = require("../kit/figures");
const { arc, arch, arrow, box, group, hachures, heightAt, line, place, ribbon, ring, roof, shape, smooth, times } = require("../kit/shapes");

const companion = "tigana", title = "Tigana", books = [title];
const [extract, introduction, toyryla, webb] = require("../../data/plates/kay.json").tigana.sources.map(s => s[1]);
const chapter = (p, note) => ({ locator: "Chapter 8 · ¶" + p, refs: [0], note });
const limits = "Count the 52 nonempty paragraphs after the chapter heading in Kay’s extract, including fragments. Dianora’s brother goes unnamed there.";
const critical = "Webb supplies the brother’s name. The Ring Dive and the ending come through Töyrylä and Webb.";
function sheet(id, name, note, geography, routes = [], sources = [extract], extra = "") {
  return {
    id: companion + id, name, title, author: "Guy Gavriel Kay", category: "Fantasy", companion,
    preview: [0, 0, 1400, 960], note, geography, sources,
    books: [{ title, routes, sources, limits: [limits, extra].filter(Boolean).join(" ") }],
  };
}

function write({ anchors, ...view }) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", view.id);
  if (path.basename(dir) !== view.id) return;
  const { spec } = writeSheet(dir, view);
  // The kit checks numeric positions before the compiler resolves names.
  if (anchors) {
    const names = new Map(Object.entries(anchors).map(([id, p]) => [p, id]));
    const resolve = v => names.get(v) ?? (Array.isArray(v) ? v.map(resolve)
      : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, p]) => [k, resolve(p)])) : v);
    writeJSON(spec, { ...JSON.parse(readFileSync(spec, "utf8")), anchors });
    for (const key of ["land", "places", "passages"]) writeJSON(path.join(dir, key + ".json"), resolve(view[key]));
  }
  const { bytes } = weigh(spec);
  const limit = plateLimit({ geography: { ...view.geography, ...view.scene } });
  if (bytes >= limit) throw Error(view.id + " exceeds the plate budget");
  console.log(view.id, bytes, "bytes");
}

// The eye has the same pupil as the affirmative mark. Follow the diagonal
// from what the people hold to what the soldiers can see.
function faces() {
  const spec = [];
  const text = (x, y, text, size, style = "label", tint = "ink") =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const speech = (id, x, title, text, p, note) => spec.push({
    mark: "card", id, title, text, size: 26, shape: "plain", box: [x - 196, 180, 392, 80],
    books, ...chapter(p, note),
  });
  text(914, 80, "One window, two names", 37);
  text(914, 116, "Dianora hears both boys from upstairs.", 23, "caption");
  speech("morning", 243, "Lower Corte", "Morning · Both boys",
    "7–17", "The boy can name the square and the streets. The soldier wants the town. Naddo gives the new name twice before Dianora’s brother manages it.");
  speech("naddo", 700, "Tigana", "Holiday afternoon · Naddo",
    "23–32", "The soldiers bring four men from Asoli before the boys. A reward of twenty gold ygras rides on the first correct repetition. Naddo says the name clearly.");
  speech("cries", 1157, "Tigana, three times", "Dianora’s brother",
    "34–45", "He objects that the men cannot hear the name. The blade draws blood. He obeys, shouting it with pride. The test has acquired an audience.");
  spec.push({ mark: "rule", points: [[65, 275], [1335, 275]], line: "double", weight: 1 });
  const x = [450, 827, 1204], y = [422, 567, 728];
  ["Merchants", "Soldiers", "Residents"].forEach((s, i) => text(x[i], 331, s, 29, "heading"));
  ["Repeat the name", "Keep the name", "Read the faces"].forEach((s, i) => text(201, y[i] + 8, s, 29));
  for (const v of [494, 643, 809]) spec.push({ mark: "rule", points: [[65, v], [1335, v]], line: "dotted" });
  const response = (id, i, j, result, name, p, note) => {
    const [shape, tint, r] = result === null ? ["ring", "ink", 16] :
      result ? ["circle", "teal", 31] : ["cross", "red", 25];
    spec.push({ mark: "dot", id, at: [x[i], y[j]], r, shape, tint, name, books, ...chapter(p, note) });
  };
  response("wager", 0, 0, false, "No one wins", "27–32", "Each merchant has the same chance. None can tell the soldier what Naddo said.");
  response("command", 1, 0, null, "Who has to repeat it?", "27–32", "The soldier offers the reward. Nobody asks him to try.");
  response("bystanders", 2, 0, null, "Outside the wager", "27, 35–37", "The wager covers only the traders. More people gather after Naddo speaks.");
  response("traders", 0, 1, false, "The four from Asoli", "45–46", "Even after the three cries, the merchants lose the word.");
  response("forget", 1, 1, false, "The soldiers lose it", "45–47", "The soldiers have got exactly what they ordered. They cannot keep the name in mind.");
  response("keep", 2, 1, true, "The residents keep it", "45–46", "The listeners in the street and at the windows hear both the name and the pride in the cry. They can carry that memory away.");
  response("aside", 0, 2, null, "Out of reach", "41, 46–47", "The four men move away from the sword. Dianora never tells us what they make of the faces around them.");
  response("see", 1, 2, true, "What the soldiers see", "46–47", "The soldiers can read the pride on the faces turned towards the boy. They understand that much, even if they can barely explain how their game went wrong.");
  response("windows", 2, 2, null, "The watching crowd", "35–37, 46–47", "Dianora notices onlookers. We hear what the crowd remembers, but how any one neighbour reads another’s face stays open.");
  spec.push({
    mark: "link", id: "pride", from: "keep", to: "see", arrow: "end", weight: 4.5,
    tint: "teal", via: [[1100, 606], [976, 728]], name: "Pride travels by sight", books,
    ...chapter("46–47", "The people who can hold the word give the soldiers a way to know what it means to them."),
  });
  spec.push({
    mark: "shape", at: [x[1], y[2]], tint: "teal", weight: 5,
    path: "M-128 0 Q0 -112 128 0 Q0 112 -128 0 Z",
  });
  text(216, 857, "Chapter 8 · Paragraphs 46–47", 23, "caption");
  text(827, 857, "The soldiers see what the word means.", 33, "label", "teal");
  for (const [i, [shape, tint, label]] of [["cross", "red", "Cannot"], ["circle", "teal", "Can"], ["ring", "ink", "Unanswered"]].entries())
    spec.push({ mark: "dot", at: [x[i] - 57, 905], shape, r: 10, tint, label, size: 20 });
  return sheet("-faces", "The name on their faces",
    "Read down the soldiers’ column. The cross belongs to a word they cannot keep. The eye belongs to the reaction they can read. Follow its line back to the residents. Open circles leave questions unanswered in this scene.",
    { chart: "diagram", archetype: "board", cartouche: [232, 98], spec });
}

// The first run follows the order of the recollection. The second takes
// three later scenes from criticism, including the two sides of one night.
function timeline() {
  const tracks = [
    ["dianora", "Dianora", "Older sister", "#21645c"],
    ["brother", "Her brother", "From the square", "#2e5478"],
    ["pressure", "Authority", "King and soldiers", "#994032"],
    ["witness", "Onlookers", "What they know", "#754c22"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const events = [], eras = [], ticks = [];
  function beat(t, track, id, name, date, evidence, kind = "milestone") {
    const segment = t > 15 ? "later" : "memory";
    events.push({ id, track, t, segment, name, date, books, major: true, kind, ...evidence });
  }
  beat(1, "dianora", "name", "Lower Corte", "A first time",
    chapter("1", "The opening asks when Dianora first used the new name. Her memory of saying it comes before the story of her brother saying it."));
  beat(2, "brother", "birthday", "Fifteen", "Autumn",
    chapter("2–3", "Dianora has turned sixteen. When her brother turns fifteen she makes a cake to share among the five at home."));
  beat(3, "dianora", "signal", "A noise at night", "Before sleep",
    chapter("6", "He lets her hear him coming in. Only then can she sleep. This first sound is meant for her alone."));
  beat(4, "dianora", "open", "An open window", "Spring morning",
    chapter("7–8", "Airing the room puts her in a position to hear the soldiers too."));
  beat(5, "pressure", "town", "Which town?", "In the square",
    chapter("9–12", "A soldier insists on the town’s name after the boy has given him the square and the streets."));
  beat(6, "brother", "lower", "The new name", "After Naddo",
    chapter("13–19", "Naddo answers twice. The other boy gives in and says Lower Corte. For this morning they can go."));
  beat(7, "brother", "detours", "Earlier starts", "Through spring",
    chapter("20–22", "The boys vary their way to work. They seldom escape the patrol."));
  beat(8, "dianora", "same", "The same window", "Holiday afternoon",
    chapter("22–23", "Dianora watches whenever they take the way across the square. One holiday they set out after lunch."));
  beat(8, "brother", "lunch", "After lunch", "A half day",
    chapter("23–24", "The boys cross the square to work on a holiday afternoon. The patrol surrounds them in the middle."));
  beat(9, "pressure", "price", "Twenty gold ygras", "A soldier’s offer",
    chapter("24–27", "Four men from Asoli arrive. A soldier promises the first to repeat the name a small fortune."));
  beat(10, "witness", "failure", "No reply", "Four merchants",
    chapter("29–32", "Naddo answers the demand for the old name. No trader can repeat it."));
  beat(11, "dianora", "watchers", "More faces", "Other windows",
    chapter("34–37", "Her brother refuses. Now that others are watching, Dianora fears the soldiers will feel obliged to assert their authority."));
  beat(12, "pressure", "blade", "The sword", "An order",
    chapter("38–43", "The men from Asoli step clear. The soldier wounds the boy and again demands the name."));
  beat(13, "brother", "cry", "Three cries", "Tigana",
    chapter("44–45", "His sister hears him give the old name three times. His obedience has become a public act of defiance."));
  beat(13, "witness", "retain", "A name to keep", "Residents",
    chapter("45–46", "As the cry carries across the square, the residents can hold the name and the pride in it."), "discovery");
  beat(14, "pressure", "faces", "They read faces", "Soldiers",
    chapter("46–47", "The soldiers look around. They cannot keep the name, yet they see what their demand has stirred in the crowd."), "revelation");
  beat(15, "dianora", "curtains", "Curtains drawn", "The corner",
    chapter("48–52", "The soldiers beat both boys. Dianora waits for them to turn out of sight before she lets herself cry."));
  const night = "Webb · The first spring Ember Day and the Night of the Dead";
  beat(16, "dianora", "rescue", "Alone that night", "After the rescue",
    { locator: night, refs: [2], note: "On a much later spring Ember Day, Dianora saves Brandin’s life. Webb places her alone that night." });
  beat(16, "brother", "baerd", "Night Walkers", "Baerd",
    { locator: night, refs: [2], note: "Webb names Baerd as Dianora’s brother. That night he fights for the Night Walkers and wins aid against Brandin." });
  beat(17, "witness", "affinity", "A likeness felt", "Ring Dive",
    { locator: "Töyrylä · Multiple Focalization · Ring Dive, p. 661", refs: [1],
      note: "In the passage Töyrylä quotes, Alessan feels a connection with Rhun. He cannot explain it." });
  beat(18, "witness", "reader", "The reader learns", "Rhun’s viewpoint",
    { locator: "Töyrylä · Multiple Focalization · Rhun’s viewpoint · Webb · Three strands of action", refs: [1, 2],
      note: "The late change of viewpoint identifies Rhun as Valentin. Webb stresses that Alessan never learns that this man was his father." }, "revelation");
  for (const [id, label, dates, first, last] of [
    ["home", "At home", "The first year", 1, 3],
    ["spring", "A spring morning", "Lower Corte", 4, 6],
    ["games", "Detours", "Spring", 7, 7],
    ["holiday", "A holiday afternoon", "Tigana", 8, 15],
    ["later", "Later scenes", "Through criticism", 16, 18],
  ]) {
    const segment = last <= 15 ? "memory" : "later";
    eras.push({ id, segment, t0: first - .5, t1: last + .5, label, dates });
    ticks.push({ segment, t: (first + last) / 2, label: ["¶1–6", "¶7–19", "¶20–22", "¶23–52", "Webb · Töyrylä"][ticks.length], major: true });
  }
  const links = [
    { from: "town", to: "lower", kind: "causal", books, label: "A demand",
      ...chapter("9–17", "The soldier will settle for nothing less than Lower Corte.") },
    { from: "price", to: "failure", kind: "causal", books, label: "The wager",
      ...chapter("27–32", "The offered gold gives the four men every reason to try.") },
    { from: "retain", to: "faces", kind: "causal", books, label: "Pride",
      ...chapter("46–47", "The crowd makes the effect of the cry legible to the soldiers.") },
  ];
  const chronology = {
    basis: "Chapter 8 moves from an autumn naming day through a hungry winter to repeated spring encounters. The first comes in the morning. The wager comes after the spring Ember Days.",
    uncertainty: "Steps follow the telling. The break leaves the intervening years unmeasured. Webb pairs the siblings on a later Ember Day. Töyrylä places Alessan’s sense of kinship before the reader’s discovery.",
    travel: "Follow the boys to the corner in paragraph 52. Dianora can still hear and see them in the square. Their work site lies outside her view.",
    refs: [0, 1, 2],
  };
  return sheet("-timeline", "What reaches the window",
    "A private sound lets Dianora sleep. A public cry keeps the old name alive. Read down from the three cries, then back up from the crowd to the soldiers. After the break, compare what Alessan feels with what the reader learns.",
    { chart: "timeline", archetype: "chronicle", calendar: "Dianora’s memory and later scenes", cartouche: [330, 39],
      scale: { unit: "passage", xLeft: 165, xRight: 1364, breakGap: 30,
        segments: [
          { id: "memory", t0: .5, t1: 15.5, mode: "linear", weight: 15, breakAfter: true },
          { id: "later", t0: 15.5, t1: 18.5, mode: "linear", weight: 4 },
        ] },
      chronology, axis: { ticks }, eras, tracks, events, links,
      annotations: [
        { at: [231, 802], width: 342, title: "Two audiences", text: "By night her brother makes a sound for Dianora. In the square she shares his cry with a whole street. Chapter 8 · ¶6, 45–46" },
        { at: [1135, 347], width: 208, title: "One night apart", text: "Webb pairs the siblings on a later Ember Day. Dianora has saved the very man Baerd needs help to overthrow." },
        { at: [1135, 613], width: 208, title: "Brandin’s fool", text: "Töyrylä draws attention to Rhun at the Ring Dive. Webb contrasts the king’s composure with the fool’s anxiety." },
      ] },
    [{ name: "Dianora’s recollection", refs: [0], stops: events.filter(e => e.segment === "memory").map(e => e.name),
      note: "Chapter 8 · ¶1–52 · Return to the same window as the demand changes from the new name to the old one." },
    { name: "At the Ring Dive and after", refs: [1, 2], stops: ["A likeness felt", "The reader learns"],
      note: "Töyrylä · Multiple Focalization, p. 661 and the change of viewpoint. Webb · Three strands of action. The reader learns more than Alessan." }],
    [extract, toyryla, webb], critical);
}

// A west–east strip through the district. The window fronts face out of the
// page. The two small emblems below the Triad stand for the lost sculptures.
const teal = "#235f59", red = "#963f29", stone = "#e1c392", blue = "#315b83";
const scale = 6;
function ledge(x, y, central) {
  const w = central ? 176 : 120, h = central ? 158 : 115;
  const masonry = (a, b, width, depth) => shape(box(a, b, width, depth), "masonry", stone);
  const figure = (dx, flip, hat) => {
    const watcher = person(dx, 38, { scale, dress: "robe", hat, flip, tint: teal });
    // Detail strokes render above masonry. Keep robe folds behind the sill.
    watcher.lines = watcher.lines.filter(l => l.points.every(([, y]) => y < -3));
    return watcher;
  };
  return place(group(
    arch(-w/2, -h, w, h, { tint: stone, kind: "masonry" }),
    arch(12-w/2, 12-h, w-24, h-12, { tint: "#fff0c6", kind: "glass" }),
    times(9, i => {
      const point = r => [Math.cos(Math.PI*i/8)*r, -h+w/2-Math.sin(Math.PI*i/8)*r];
      return line([point(w/2-12), point(w/2)], 1.1);
    }),
    central ? figure(-2, false, "long") : [figure(-20, false, "bun"), figure(20, true, "hair")],
    [-1, 1].map(sign => {
      const p = (dx, v) => [sign*(w/2-12-dx), v];
      return shape([p(0, 0), p(0, -h+w/2), p(11, 24-h), p(30, 19-h), p(15, -35), p(23, 0)], "roof", red);
    }),
    masonry(-w/2, 0, w, 44), masonry(-w/2-9, -3, w+18, 11), masonry(-w/2-5, 37, w+10, 7),
    times(7, i => line([[w*(i-3)/8, 11], [w*(i-3)/8, 34]], 1, "wall", 1.5)),
  ), x, y);
}
function temples(x, y) {
  const temple = group(
    shape(box(-37, -60, 74, 60), "interior", "#997955"),
    times(4, i => shape(box(-38+i*22, -60, 10, 60), "masonry", "#f1d6a5")),
    shape(box(-44, -65, 88, 9), "masonry", stone),
    shape([[-47, -65], [0, -97], [47, -65]], "roof", red),
    shape(box(-43, -6, 86, 8), "masonry", stone),
    shape(box(-48, 2, 96, 7), "masonry", stone),
  );
  return place(group(
    [-1, 0, 1].map(d => place(temple, 102*d, d ? 0 : -29)),
    [-1, 1].map(s => place(group(
      shape(box(-31, 32, 62, 7), "masonry", stone),
      shape(box(-24, 39, 48, 28), "masonry", stone),
      shape(box(-34, 67, 68, 8), "masonry", stone),
      line([[-9, 41], [-2, 48], [-7, 52], [6, 66]], 1.8),
    ), 50*s, 0)),
  ), x, y);
}
function square(x, y) {
  return place(group(
    // The three fans of sound point to the open windows.
    [-1, 0, 1].map(d => place(group(
      [-1, 0, 1].map(k => shape(ribbon([[k*7, -31], [k*31, k ? -91 : -119]], 2, 9), "roof", red))
    ), 0, -158, { turn: 61*d, scale: d ? 1.6 : 1 })),
    person(-152, -58, { scale, dress: "cloak", tint: red, flip: true, hold: "sword" }),
    person(152, -58, { scale, dress: "cloak", tint: red, hold: "sword" }),
    person(-68, -58, { scale, tint: "#906934" }),
    person(0, -58, { scale, hat: "long", tint: blue }),
    crowd(0, 187, { scale, w: 95, n: 13, rows: 1, tint: teal }),
  ), x, y);
}
// The cry travels over the roofs in both directions (¶46).
function rooftops(blocks) {
  return blocks.map(({ points: [a, , c] }, i) => {
    const h = [17, 21, 19][i % 3];
    return place(group(
      shape(box(-16, 16-h, 32, h), "masonry", stone),
      roof(-16, 16-h, 32, 12, { style: i % 3 ? "hip" : "gable", tint: "#b66c48" }),
      [-8, 8].map(x => arch(x-3, 21-h, 6, 9, { tint: "#71543d" })),
    ), (a[0]+c[0])/2, (a[1]+c[1])/2);
  });
}
function land() {
  const anchors = {
    harbour: [239, 673], hill: [454, 605], square: [700, 579], exit: [989, 579],
    corner: [1190, 605], ledge: [700, 205], temples: [1190, 203],
  };
  const { harbour, hill, square: centre, exit, corner, ledge: sill, temples: triad } = anchors;
  const [cx, cy] = centre;
  const uphill = [harbour, [353, 651], hill, [554, 579], centre];
  const east = [centre, exit, [1108, 587], corner];
  // Chapter 8 ¶23–26. The merchants walk on the upper verge of the hill.
  // Its seaward end wraps around the quay. The square stays level.
  const slope = [[284, 625], [340, 610], [415, 585], [463, 570], [514, 561]];
  const northBank = [[244, 539], [259, 517], [266, 493], [284, 474], [313, 462]];
  const southBank = [[291, 693], [347, 681], [391, 663], [435, 636], [484, 625], [532, 606]];
  const foot = [[288, 744], [311, 737], [342, 734], [371, 716], [396, 695]];
  const verge = slope.map(([x, y]) => [x, y-17]);
  const coast = [
    [309, -50], [314, 190], [286, 237], [279, 271], [298, 307], [293, 363],
    [263, 388], [257, 412], [242, 425], [243, 472], [236, 489], [207, 515],
    [202, 531], [172, 556], [185, 569], [202, 574], [228, 560], [269, 577],
    [269, 640], harbour, [176, 667], [183, 698], [262, 729], [254, 761],
    [238, 791], [234, 814], [242, 830], [234, 867], [246, 903], [225, 933],
    [207, 943], [195, 990], [1450, 990], [1450, -50],
  ];
  const blocks = [
    ...town([1213, 466], { cols: 4, rows: 2, block: [51, 49], street: 15 }).blocks,
    ...town([1302, 641], { cols: 2, rows: 2, block: [47, 55], street: 13 }).blocks,
    ...town([323, 830], { cols: 2, rows: 2, block: [49, 45], street: 12, turn: 9 }).blocks,
  ];
  const scenery = group(
    rooftops(blocks),
    line(smooth(verge), 1), hachures(verge, { length: 8, gap: 6, weight: .6 }),
    // Keep the western approach and the last sight of the boys separate.
    shape(arrow(uphill.slice(0, -1), { tail: 6, neck: 11, head: 30 }), "roof", "#865326"),
    shape(arrow([[cx+89, cy], ...east.slice(1)], { tail: 7, neck: 12, head: 33 }), "interior", blue),
    times(4, i => {
      const x = 305+i*49;
      return person(x, heightAt(slope, x)-27, {
        scale, pose: "walk", hat: "brim", tint: ["#935f35", "#b47d32", "#895133", "#c18846"][i],
      });
    }),
    times(9, i => {
      const x = [48, 77, 61][i % 3], y = 510+i*42;
      return group(
        line(smooth([[x, y], [x+24, y-5], [x+55, y+2], [x+78, y-3]], 9), 1.2, "canal"),
        line([[x+7, y+6], [x+24, y+2], [x+38, y+5]], .8, "canal"),
      );
    }),
    ledge(...sill, true),
    [-1, 1].map(d => ledge(cx+262*d, 302, false)),
    [[485, 127, -12], [528, 94, 10], [881, 111, 9], [928, 67, -15]].map(([x, y, turn]) =>
      bird(x, y, { scale: 2.15, turn, tint: "#634735" })),
    temples(...triad), square(...centre),
    // A turn past the corner cuts off Dianora’s view.
    line([[corner[0]-116, 555], [corner[0]+33, 555], [corner[0]+33, 725]], 4),
    // Repeat the pair as a separate scene beside the label for the turn.
    person(1108, 835, { scale, pose: "walk", tint: "#906934" }),
    person(1155, 835, { scale, pose: "walk", hat: "long", tint: blue }),
  );
  const link = (label, suffix) => ({ label, hash: "#tigana-" + suffix });
  const visit = (id, place, label, p, note, ...links) => ({
    id, place, label, ...chapter(p, note), ...(links.length ? { links } : {}),
  });
  function route(name, time, tint, note, visits) {
    return { name, time: "Chapter 8 · ¶" + time, major: true, refs: [0], tint, note, visits, stops: visits.map(v => v.place) };
  }
  const routes = [
    route("Dianora", "7–22, 35–37, 52", teal, "She watches both encounters from the same upstairs room.", [
      visit("window/ledge", "Dianora’s window", "A place to listen", "7–22, 35–37, 52",
        "An open window lets Dianora hear the boys say Lower Corte one morning. She returns to watch as often as they cross this way. On the holiday she sees other faces at other windows.",
        link("The morning demand", "timeline?event=town"), link("The afternoon crowd", "timeline?event=watchers")),
    ]),
    route("Merchants from Asoli", "23–32", "#865326", "The men approach from below. A soldier calls them into the square.", [
      visit("asoli/harbour", "Harbour", "Four men uphill", "23–26",
        "Four traders climb from the harbour as the soldiers surround the boys. The soldier stops all four."),
      visit("asoli/wager", "The square", "A fortune on offer", "26–32",
        "The traders stand before the boys. Twenty gold ygras await the first who can say the old name back. Naddo speaks. No one wins.",
        link("The wager", "faces?item=wager")),
    ]),
    route("Dianora’s brother and Naddo", "44–52", blue, "The boys leave together after the beating. Dianora stays upstairs.", [
      visit("boys/cry", "The square", "Faces around the boys", "44–50",
        "Her brother’s cry carries towards the sea and the temples. The soldiers cannot hold the word. They can see what it does to the people at the windows and in the street.",
        link("What the soldiers see", "faces?item=see"), link("Who keeps the word?", "faces?item=keep")),
      visit("boys/corner", "Street corner", "The last turn", "50–52",
        "Dianora’s brother helps Naddo to his feet. He leads him east towards work. They disappear at the corner. Only now does she leave the window.",
        link("Curtains drawn", "timeline?event=curtains")),
    ]),
  ];
  const stop = (at, dy, kind = "illustrated") => ({ at, offset: [0, dy], major: true, kind });
  return {
    ...sheet("", "Dianora’s window",
      "Chapter 8 · Paragraphs 7–22, 23–32 and 44–52. Through one upstairs window Dianora hears the new name and then the old one. Follow the four traders uphill, then the two boys east. The blue tunic marks the boy who cries out. Three fans carry his voice towards the people at the windows. The soldiers read their faces. Below the turn the two figures show the same boys leaving. The birds recall paragraph 50. The sea lies west and the three temples east. Paragraph 20 distinguishes the buildings from the two works by Dianora’s father that were smashed. The two empty bases stand for those losses.",
      { chart: "land", survey: true, climate: "none", symbolScale: .7, compass: [138, 335], cartouche: [220, 78] },
      routes, [extract], "A schematic of one district. Paragraphs 23–26 place the traders on the hill above the harbour. The shape of the hill, shore, street bends, window positions, architecture, spacing and costumes are imagined. Only the four merchants, the two boys and the three temples are counted. The traders are shown on approach and the boys’ route shows their departure. Their arrival at work lies beyond the passage."),
    anchors, scene: scenery,
    land: {
      coast: [coast], hills: [slope, northBank, southBank, foot],
      roads: [{ name: "Uphill from the harbour", points: uphill, kind: "street", minZoom: 1.75 },
        { name: "East to the corner", points: east, kind: "street", minZoom: 1.75 }],
      blocks,
    },
    places: {
      settlements: {
        "Dianora’s window": stop(sill, 74),
        "Harbour": stop(harbour, 49, "port"),
        "The square": stop(centre, 43),
        "Street corner": { ...stop(corner, 50, "landmark"), offset: [-16, 49] },
      },
      titles: {
        "The three temples": [1190, 50, 0, 22, "plain"],
        "Out of sight": [1137, 886, 0, 23, "warning"],
        "West to the sea": [145, 468, 0, 20, "sea"],
        "Four from Asoli": [373, 434, 0, 23, "plain"],
        "East towards work": [941, 639, 0, 21, "plain"],
        "Two statues lost": [1190, 317, 0, 22, "warning"],
        "Three cries": [989, 399, 0, 26, "warning"],
        "Tigana": [cx, 832, 0, 48, "warning"],
        "The people keep the name.": [cx, 877, 0, 24, "plain"],
        "The soldiers read their faces.": [cx, 917, 0, 25, "plain"],
      },
      regions: {
        "Uphill from the harbour": panel(17, 230, 769, 934),
        "Between the windows": panel(278, 16, 1106, 944),
        "Eastward": panel(624, 21, 1386, 871),
      },
    },
    passages: [
      { from: "Harbour", to: "The square", directed: true, via: uphill.slice(1, -1) },
      { from: "The square", to: "Street corner", directed: true, via: east.slice(1, -1) },
    ],
  };
}

// One father and his children per panel. The bond to Naddo occupies
// the same space as the two descents so the broken line matters.
function kin() {
  const houses = [
    { id: "king", name: "Ygrath", color: red },
    { id: "home", name: "The sculptor’s family", color: teal },
    { id: "prince", name: "Tigana", color: blue },
  ];
  const nodes = [], edges = [], vignettes = [];
  const cite = (locator, refs, note) => ({ locator, refs, note });
  const side = 172, mid = 700, right = 1400 - side;
  const father = 247, children = 505;
  const card = (family, house, id, row, name, epithet, evidence, more) =>
    family.person(id, row, name, epithet, { w: 194, h: 80, size: 18, major: true, solid: !row, house, ...evidence, ...more });
  const tie = (family, from, to, label, locator, kind = "parent") =>
    family.link(from, to, kind, { label, pinLabel: true, note: locator + " · " + label });
  function panel(x, w, house, fill) {
    const family = tree({ rows: [father, children], left: x-w/2, right: x+w/2, gap: 68 });
    fill((...args) => card(family, house, ...args), (...args) => tie(family, ...args));
    const drawn = family.layout();
    if (drawn.crossings.length) throw Error(drawn.crossings.join("\n"));
    nodes.push(...drawn.nodes);
    edges.push(...drawn.edges);
  }
  const setup = "Bright Weavings · Reading Passages · Tigana";
  const spring = "Webb · The first spring Ember Day";
  const tavern = "Töyrylä · Communal Viewpoints · Senzio, pp. 675–76";
  const reveal = "Töyrylä · Multiple Focalization · Rhun’s viewpoint";
  const limit = "Webb · Three strands of action";
  panel(side, 194, "king", (add, link) => {
    add("brandin", 0, "Brandin", "King of Ygrath",
      cite(setup, [1], "The king wants a realm for his younger son. Stevan’s death turns conquest into personal revenge."));
    add("stevan", 1, "Stevan", "Killed in battle",
      cite(setup, [1], "His death prompts Brandin to take the province’s name from it. Its people must call it Lower Corte."));
    link("brandin", "stevan", "Younger son", setup);
  });
  panel(mid, 718, "home", (add, link) => {
    add("sculptor", 0, "The sculptor", "Two statues lost",
      cite("Chapter 8 · ¶20, 28, 36 · " + tavern, [0, 2],
        "Dianora longs for her father while her brother faces the soldiers. The temples survive, but the figures of Morian and Eanna that he made are gone."));
    add("dianora", 1, "Dianora", "At the window",
      chapter("2–3, 7–8, 35–37", "She makes a cake for her brother’s naming day. Their mother and the apprentice share it. By spring she is watching the boys from her window."));
    add("baerd", 1, "Her brother", "Three cries",
      cite("Chapter 8 · ¶34–46 · " + spring, [0, 3], "The extract never names him. Webb identifies him as Baerd when she pairs the siblings’ actions on a later spring Ember Day."),
      { forms: [{ name: "Baerd", kind: "name", context: "Webb names Dianora’s brother in the account of the spring Ember Days.", refs: [3] }] });
    add("naddo", 1, "Naddo", "The former apprentice",
      cite("Chapter 8 · ¶8, 29–32, 51 · " + tavern, [0, 2], "The first boy to say Tigana worked under the sculptor. When the two men meet years later, the people in the tavern misread their embrace."), { house: undefined });
    link("sculptor", "dianora", "Daughter", "Chapter 8 · ¶20, 28");
    link("sculptor", "baerd", "Son", tavern);
    link("sculptor", "naddo", "Apprentice", tavern, "bond");
  });
  panel(right, 194, "prince", (add, link) => {
    add("rhun", 0, "Rhun", "Brandin’s fool",
      cite(reveal + " · " + limit, [2, 3], "A late shift into Rhun’s thoughts discloses his identity to readers. As Webb points out, the discovery never reaches his son."),
      { forms: [{ name: "Valentin", kind: "identity", context: "Töyrylä identifies him as the Prince of Tigana and Alessan’s father.", refs: [2, 3] }] });
    add("alessan", 1, "Alessan", "At the Ring Dive",
      cite("Töyrylä · Multiple Focalization · p. 661 · " + limit, [2, 3], "Alessan feels an affinity with the man he sees. He never learns that Rhun is his father."));
    link("rhun", "alessan", "Son", reveal + " · " + limit);
  });

  const text = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const draw = (pts, weight = 2, stroke = "trim", fill) =>
    ({ path: "M" + pts.map(p => p.map(Math.round).join(" ")).join(" L"), weight, stroke, fill });
  // Echo the arcs of the eye in the hearing diagram.
  const eye = (x, y, r) => [
    draw([...arc(x, y+r*.74, r*1.2, r*1.3, 213, 327, 14), ...arc(x, y-r*.74, r*1.2, r*1.3, 33, 147, 14)], 4),
    draw(ring(x, y, r*.39, r*.39, 18), 2, "pen", "pen"),
  ];
  vignettes.push({
    name: "A name imposed", ...cite(setup, [1], "Brandin’s response to his son’s death gives the town the name the soldiers insist on."),
    marks: [
      text(side, 143, "A king’s loss", 29),
      text(side, 651, "Lower Corte", 36),
      draw([[54, 680], [290, 680]], 4),
      text(side, 742, "A father takes away", 23, true),
      text(side, 776, "the name of a province.", 23, true),
    ],
  }, {
    name: "The name returns", ...chapter("13–17, 29–32, 44–47", "Dianora hears the two boys say the old and new names from the window. Only the people of the town keep the old one."),
    marks: [
      text(mid, 143, "One household, two boys in the square", 29),
      text(mid-262, 606, "She listens.", 22, true), text(mid, 606, "He cries out.", 22, true),
      text(mid+262, 606, "He speaks first.", 22, true),
      ...[-1, 1].flatMap(d => times(3, i =>
        draw([[mid+d*153, 722+(i-1)*12], [mid+d*(282-i%2*16), 722+(i-1)*53]], 5))),
      text(mid, 746, "Tigana", 48),
      text(mid, 830, "Webb calls her brother Baerd.", 26),
      text(mid, 869, "At the window he is still unnamed.", 23, true),
    ],
  }, {
    name: "A father unseen", ...cite(reveal + " · " + limit, [2, 3], "The ending changes what a reader can make of the earlier look at Rhun."),
    marks: [
      text(right, 143, "A son’s look", 29),
      ...eye(right, 658, 76),
      text(right, 765, "Valentin", 36),
      text(right, 816, "The reader knows.", 23, true),
      text(right, 851, "His son never does.", 23, true),
    ],
  });
  return sheet("-kin", "Three fathers",
    "A bereaved king, a dead sculptor and a father hidden in plain sight. Read from Brandin’s revenge to the two boys he has made afraid to speak. The broken line to Naddo marks his apprenticeship. At the Ring Dive Alessan feels drawn to Rhun. Only the reader gets the explanation.",
    { chart: "genealogy", houses, nodes, edges, unions: [], vignettes, cartouche: [700, 48] },
    [], [extract, introduction, toyryla, webb], critical + " The introduction to Kay’s extract gives Stevan’s death. Töyrylä identifies Naddo’s master in the Senzio reunion.");
}

for (const build of [land, timeline, kin, faces]) write(build());
