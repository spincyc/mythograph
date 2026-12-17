// node tools/generators/winesburg.js [data/winesburg[-land|-timeline]]
// Line numbers include the header of Project Gutenberg 416, 30 January 2026.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { box, group, line, times, ring, shape, wall, door, smooth, ribbon, round, dice } = require("../kit/shapes");
const { house, church } = require("../kit/buildings");
const { person, tree, fire } = require("../kit/figures");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const plate = require("../../data/plates/stories.json")["winesburg-ohio"];

const companion = "winesburg";
const title = "Winesburg, Ohio";
const sources = [plate.sources[0][1]];
const first = "The Strength of God", second = "The Teacher";
const question = "Why does Hartman’s certainty about Kate leave George more bewildered the second time we read his entrance?";
const paired = [24, 28];
function cite(where, note) {
  const rows = [where].flat().map(n => typeof n === "number" ? plate.events[n - 1] : ["ll. " + n, Number(n.split("–")[0]) < 4291 ? first : second, "", 1]);
  const locator = rows.map(([lines, story]) => story.replace("Of God", "of God") + " · " + lines).join(" / ");
  return { locator, refs: [...new Set(rows.map(r => r[3] - 1))], note };
}

function generate(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { routes = [], limits, anchors, ...sheet } = make();
  const { spec } = writeSheet(dir, {
    id, companion, title, author: "Sherwood Anderson", category: "Literary & historical", preview: [0, 0, 1400, 960],
    sources, books: [{ title, sources, limits: "Lines count from the header of Project Gutenberg 416. " + limits, routes }], ...sheet,
  });
  if (anchors) {
    // The kit checks points before the compiler can resolve anchor names.
    const key = new Map(Object.entries(anchors).map(([name, point]) => [point, name]));
    const named = point => key.get(point) || point;
    for (const stop of Object.values(sheet.places.settlements)) stop.at = named(stop.at);
    for (const road of sheet.land.roads) road.points = road.points.map(named);
    for (const leg of sheet.passages) if (leg.via) leg.via = leg.via.map(named);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const file of ["places", "land", "passages"]) writeJSON(path.join(dir, file + ".json"), sheet[file]);
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(size < plateLimit(world), id);
  console.log(id, size, plateLimit(world));
}

// The two halves of the window stop at the same breach. The vertical
// comparison stays unbroken even where its two flanks splinter.
function glass(x, y) {
  const pane = (points, fill, weight = 1.4) =>
    ({ mark: "shape", points: [...points, points[0]], fill, tint: "ink", weight });
  const pieces = [];
  const random = dice(416);
  for (const side of [-1, 1]) {
    const p = (a, b) => [x + a * side, y + b];
    const end = 137;
    const edge = [-140, -104, -75, -42, -9, 31, 74, 106, 140];
    const torn = edge.map((b, i) => p(round(random(19, 52) + (4 - Math.abs(i - 4)) * 11), b));
    const rim = edge.map((b, i) => p(end, i && i < 8 ? round(b + random(-14, 14)) : b));
    const glints = ["blue", "ink", "red", "gold", "blue", "gold", "ink", "teal"];
    for (let i = 0; i < 8; ++i) {
      const cut = p(round(random(96, 116)), round(edge[i] + random(8, 27)));
      pieces.push(pane([rim[i], rim[i + 1], cut, torn[i]], glints[i]));
      pieces.push(pane([torn[i], cut, rim[i + 1], torn[i + 1]], i % 3 ? "paper" : "blue"));
    }
    for (const sign of [-1, 1]) {
      const pt = (a, b) => p(a, b * sign);
      for (let i = 0; i < 3; i++) {
        const a = i * 42 + 11;
        pieces.push(pane([pt(a, 259), pt(a + 42, 259), pt(a + 21, 296)], i === 1 ? "red" : "gold", 2));
        pieces.push(pane([pt(a, 259), pt(a + 21, 296), pt(a, 316)], "blue"));
        pieces.push(pane([pt(a + 42, 259), pt(a + 21, 296), pt(a, 316), pt(a + 42, 316)], "teal"));
      }
    }
    for (const sign of [-1, 1]) {
      pieces.push({ mark: "rule", points: [p(0, sign * 316), p(145, sign * 316), p(145, sign * 258)], weight: 2.1, line: "double" });
    }
    pieces.push({ mark: "rule", points: [p(145, -140), p(145, 140)], weight: 2.1, line: "double" });
  }
  return pieces;
}

function entrance() {
  const x = 800, mid = 490, high = 290, low = 690;
  const text = (x, y, text, size, style = "label", tint) => ({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (x1, x2, y) => ({ mark: "rule", points: [[x1, y], [x2, y]], weight: 1.4 });
  const card = (id, cx, cy, w, title, text, where, note, extra = {}) => ({
    mark: "card", id, box: [cx - w / 2, cy - 48, w, 96], title, text, size: 25, shape: "plain", ...cite(where, note), ...extra,
  });
  const link = (id, from, to, name, where, note, extra = {}) => ({
    mark: "link", id, from, to, name, arrow: "end", weight: 2.1, ...cite(where, note), ...extra,
  });
  const same = "Both stories tell of one visit. The bleeding fist and the message to George match. Kate has already fled.";
  const spec = [
    ...glass(x, mid),
    text(x, 84, first, 37), text(x, 122, "Hartman tells George what he saw.", 22, "caption"),
    rule(465, 594, 75), rule(1006, 1331, 75),
    text(x, 875, second, 37), text(x, 912, "Now we know what George has just felt.", 22, "caption"),
    rule(68, 644, 866), rule(956, 1331, 866),
    text(174, 230, "The bell tower", 16, "heading"), text(469, 230, "Next door", 16, "heading"),
    text(174, 765, "The printshop", 16, "heading"), text(469, 765, "By the door", 16, "heading"),
    card("window", 174, high, 222, "A broken corner", "Hartman waits for a light", ["4113–4117", "4215–4222"],
      "On an earlier Sunday Hartman used a stone to break a corner of the window. Now he waits in the freezing tower, intent on looking through the hole."),
    card("prayer", 469, high, 220, "Kate prays", "She resembles the child in glass", "4250–4260",
      "From the tower Hartman watches Kate beat her pillow and then pray. In the lamplight she resembles the child in the design of his window."),
    card("hartman", x, high, 274, "Hartman runs in", "The bleeding fist · 4262–4286", paired,
      "Hartman sees God in Kate. At the door he shows George his wound. " + same,
      { shape: "box", size: 28, weight: 3.5, tint: "red" }),
    card("delivered", 1180, high, 330, "“I am delivered.”", "Hartman at the door", 24,
      "He thinks his trial is over. To show George why the whole window must be replaced, he raises his injured hand.", { size: 36 }),
    card("lesson", 174, low, 222, "Kate teaches", "An hour beside the stove", 26,
      "While Hartman waits in church, Kate talks about life with her former pupil. She thinks he has a gift for understanding it."),
    card("flight", 469, low, 220, "Kate runs out", "George paces alone", 27,
      "Kate accepts George’s embrace, stiffens and strikes him. He paces the same floor on which Hartman finds him in the earlier story."),
    card("george", x, low, 274, "George hears him", "The bleeding fist · 4540–4544", paired,
      "George thinks the town has gone mad. Hartman calls the woman George just held a divine messenger. " + same,
      { shape: "box", size: 28, weight: 3.5, tint: "red" }),
    card("four", 1180, low, 334, "“I have missed\nsomething.”", "George at four", 29,
      "George goes home to the hotel. The minister’s words still ring in his ears, but what he wants to recover as he falls asleep is what Kate was trying to tell him.", { size: 32 }),
    text(1180, 230, "At the Eagle", 16, "heading"), text(1180, 765, "At the hotel", 16, "heading"),
    card("fists", 469, mid, 248, "Kate’s fists", "On his face, then on her pillow", [27, "4250–4260"],
      "The order in the book reverses the blows. We read first of Kate striking her pillow at home. Only in the next story do we learn that she has struck George’s face.", { shape: "round", tint: "blue" }),
    text(175, 456, "One gesture", 25, "label", "blue"),
    text(175, 496, "Read upward here.", 20, "caption"),
    text(175, 528, "Who saw both?", 20, "caption"),
    rule(1030, 1330, 391), rule(1030, 1330, 589),
    text(1180, 432, "Hartman asks George", 16, "heading"),
    card("question", 1180, mid, 365, "“Do you know\nKate Swift?”", undefined, [24, 27, 29],
      "Hartman asks if George knows Kate. We already know that George is struggling. Only the next story lets us hear how much the word “know” asks of him.", { size: 35 }),
    text(1180, 565, "The Strength of God · 4277", 17, "caption"),
    link("watch", "window", "prayer", "A view through glass", ["4239–4248", "4250–4260"], "The opening frames only the bed. Hartman cannot see what happened at the printshop."),
    link("rush", "prayer", "hartman", "From church to office", "4250–4268", "When the lamp next door goes out, Hartman rushes down the stairs and along the street."),
    link("voice", "hartman", "delivered", "The minister’s conclusion", 24, "Hartman takes his broken window as proof of the strength of God."),
    link("counter", "lesson", "flight", "At the low counter", "4517–4538", "Hands that turned George to face her now strike him."),
    link("alone", "flight", "george", "Alone before the visit", [27, 28], "The teacher has gone. Hartman interrupts George’s angry pacing."),
    link("echo", "george", "four", "Words that linger", [28, 29], "George hears the minister’s words again in bed. He goes on trying to make sense of Kate’s."),
    link("face", "flight", "fists", "What George feels", 27, "George can feel the blows on his face.", { line: "dashed", tint: "blue" }),
    link("pillow", "fists", "prayer", "What Hartman sees", "4250–4260", "Later Hartman watches Kate’s fists strike her pillow.", { line: "dashed", tint: "blue" }),
    link("one-visit", "hartman", "george", "One visit to the Eagle", paired, same,
      { arrow: "none", tint: "red", weight: 7, label: "One visit", size: 28 }),
  ];
  return {
    name: "The bleeding fist", note: question + " Read across each story. The broken window joins the accounts. Follow Kate’s fists upward to put the two blows back in order.",
    geography: { chart: "diagram", archetype: "board", cartouche: [242, 117], subtitle: "Two accounts of one visit", spec },
    limits: "The broken pane stands for a single visit told twice. Its pattern is decorative. The blue dashes compare gestures in their likely order. Neither man sees both scenes.",
  };
}
generate("", entrance);

function night() {
  // Horizontal positions count passages in reading order. Equal heights
  // identify the same episode even when its two tellings are pages apart.
  const events = [];
  function scene(id, name, t, date, where, note, narrativeRole = "main") {
    const order = events.length + 1;
    const meeting = t === 10;
    events.push({ id, name, t, date, order, readingOrder: order, track: "telling", segment: "night", orderSegment: "page",
      kind: meeting ? "convergence" : "milestone", major: meeting || ["walk", "lesson", "prayer", "four", "flight"].includes(id),
      narrativeRole, books: [title], ...cite(where, note) });
  }
  scene("church", "To the tower", 4, "Past nine", "4196–4206",
    "Hartman sets out for church through deep January snow. George is at work in the Eagle office.");
  scene("wait", "The cold vigil", 5, "Hours in the tower", "4215–4237",
    "The room next door stays dark. Hartman grips his desk and waits until his teeth chatter. The Teacher will put Kate outside in the snow during this wait.");
  scene("prayer", "Kate at prayer", 9, "When the lamp burns", "4250–4260",
    "Hartman sees Kate’s fists strike the pillow. As she prays, her figure recalls the child in the leaded window.");
  scene("arrival", "Hartman runs in", 10, "At the Eagle", paired,
    "George is already pacing. Hartman proclaims Kate a messenger of God, then shows George his bleeding fist. The Teacher returns to this visit at lines 4540–4544.");
  scene("walk", "Skates in a pocket", 3, "Thursday at eight", 25,
    "Turn the page and it is morning again. George passes Waterworks Pond and goes along Wine Creek to build a fire. His skates stay in his pocket.", "flashback");
  scene("book", "A book to borrow", 2, "Wednesday evening", "4318–4324",
    "By the fire George remembers the evening before. Kate talked for an hour, and he wonders if she loves him.", "flashback");
  scene("three", "Three awake", 5, "Past ten", "4373–4395",
    "With the watchman in his chair by the stove, the narrator picks out George in the office, Hartman in the tower and Kate setting out. This scene falls within the vigil.");
  scene("hill", "Over Gospel Hill", 6, "During the walk", "4409–4418",
    "Kate turns east at Ned Winters’ barn. A street of frame houses takes her over the hill.");
  scene("lesson", "A writer’s task", 1, "One summer day", "4467–4484",
    "The walk gives way to a summer conversation at the fairground. Kate urges George to learn to read people’s thoughts behind their words.", "flashback");
  scene("cheek", "A kiss on the cheek", 2, "Wednesday evening", "4486–4502",
    "We return to the visit George recalled that morning. Now the narration follows Kate’s wish to teach him and the sudden touch of her lips on his cheek.", "recap");
  scene("stove", "By the stove", 7, "An hour in the office", 26,
    "Back in the storm, Kate spots the light of the office on the snow. She talks to George while Hartman is still waiting.");
  scene("flight", "Kate runs out", 8, "Before the minister", 27,
    "After the embrace she strikes his face and flees. Now we can account for the pacing that Hartman interrupted.");
  scene("replay", "The same fist", 10, "At the Eagle", [28, 24],
    "George hears the proclamation about the woman he has just held. The bleeding fist, the message and the listener bring us back to a single visit. Kate has left.", "recap");
  scene("hotel", "An unlit stove", 11, "Back at the hotel", "4547–4551",
    "George locks the printshop and passes Hop Higgins by the hotel stove. The fire in his own room has gone out.");
  scene("four", "George’s doubt", 12, "Four in the morning", "4553–4565",
    "The minister’s words keep sounding in George’s ears. As he finally falls asleep he reaches out a hand and mutters about what he missed in Kate’s words.");
  function join(from, to, label, where, note) {
    return { from, to, label, kind: "convergence", books: [title], ...cite(where, note) };
  }
  const links = [
    join("arrival", "replay", "One visit", paired, "The second story comes back to the same entrance through George’s bewilderment."),
    join("book", "cheek", "One book", ["4318–4324", "4486–4502"], "The book under George’s arm brings us back to his Wednesday visit to Kate."),
    join("wait", "three", "During the vigil", ["4215–4237", "4378–4388"], "Kate leaves home while Hartman is in the tower. The waiting lasts for hours."),
  ];
  const ticks = (segment, pairs) => pairs.map(([t, label]) => ({ t, label, segment, major: true }));
  return {
    name: "The hour by the stove",
    note: "Read across the stories and up through the night. Twice the line reaches the Eagle at the same height. In between, Kate teaches George how much a listener can miss.",
    limits: "The shared visit ties these two stories to one winter night. It cannot date the rest of the cycle. In Departure George has been awake since two when he gets up at four on an April morning (lines 6790–6803).",
    geography: {
      chart: "timeline", archetype: "warp", calendar: "From the summer lesson to four on a winter morning", cartouche: [310, 43],
      chronology: {
        basis: "The Strength of God ends at the Eagle. The Teacher returns to Thursday morning, recalls an earlier lesson and brings us through the same door with George listening. Read across for the order of telling and up for the order of scenes.",
        uncertainty: "The two accounts share one visit, marked by Hartman’s injury and message. The vigil lasts for hours. Kate sets out during it. Heights show sequence alone, and the entrance has no stated hour.",
        refs: [0],
      },
      tracks: [{ id: "telling", label: "The two stories", kind: "thread", tint: "#9a3928" }],
      events, links,
      annotations: [
        { at: [571, 154], width: 359, title: "One doorway · 4262–4286 and 4540–4544",
          text: "Follow the upper arc from fist to fist. Hartman’s account leaves George pacing for reasons we can only guess. When we catch up to that moment again, we have seen Kate run out." },
        { at: [1110, 447], width: 226, title: "A hand in the dark · 4560–4565",
          text: "The last hand raised that night belongs to George. He reaches out as he falls asleep. He hears the minister’s words clearly and still wonders about Kate’s meaning." },
        { at: [1065, 741], width: 264, title: "A lesson in listening · 4467–4484",
          text: "In summer Kate asks the aspiring writer to learn how people think. He can hear quite plainly what they say. Following another person’s thoughts is harder." },
        { at: [245, 744], width: 243, title: "The evening before · 4318–4324 and 4486–4502",
          text: "The book in George’s hands dates the kiss on the cheek to their earlier hour together at Kate’s house. The embrace in the printshop comes the next night." },
      ],
      axis: { label: "Order of telling", ticks: ticks("page", [[2.5, first], [10, second]]) },
      warp: {
        mode: "narrative", readingScale: { unit: "passage", segments: [{ id: "page", t0: 0, t1: events.length + 1 }] },
        storyScale: { unit: "scene", segments: [{ id: "night", t0: 0, t1: 13 }] }, storyLabel: "Order of scenes",
        storyTicks: ticks("night", [[1, "Summer"], [2, "Wednesday"], [3, "Thursday"], [5, "The vigil"], [7, "The lesson"], [9, "The prayer"], [10, "The fist"], [12, "Four"]]),
      },
    },
    routes: [{ name: "The two stories", note: "Follow the order of telling from the minister’s walk to George’s last words in bed.", major: true,
      refs: [0], stops: events.map(e => e.name) }],
  };
}
generate("-timeline", night);

// The office is enlarged so the street light and the single occupant
// can be seen together. All figures in this vignette use scale 4.
function printshop([x, y]) {
  const ash = "#374654", brass = "#cc9032", wood = "#90563e";
  const left = x - 199, top = y - 150;
  return group(
    shape([[left + 15, y - 34], [left + 91, y - 34], [left + 93, y + 90], [left - 136, y + 90]], "glass", "#f5d67b"),
    wall(left, top, 258, 150, { stuff: "brick", tint: "#b56d45" }),
    shape(box(left - 8, top - 8, 274, 12), "roof", ash),
    shape(box(left - 12, top - 12, 282, 6), "interior", "#f4eee0"),
    shape(box(left + 9, top + 11, 240, 33), "interior", "#ecd7ae"),
    shape(box(left + 14, top + 54, 159, 84), "cutaway", "#f7cb77"),
    shape(box(left + 23, top + 60, 141, 72), "interior", "#f5dea7"),
    // The stove and its flue, the lamp at the window and George pacing.
    shape(box(left + 142, y - 88, 7, 43), "metal", ash),
    shape(box(left + 131, y - 58, 29, 40), "metal", ash),
    shape(box(left + 136, y - 45, 19, 17), "glass", brass),
    line([[left + 127, y - 58], [left + 164, y - 58]], 2.8),
    person(left + 90, y - 18, { pose: "walk", scale: 4, tint: ash, flip: true }),
    shape(box(left + 33, y - 32, 25, 14), "interior", wood),
    shape(ring(left + 45, y - 38, 9, 6), "metal", brass),
    shape([[left + 41, y - 43], [left + 39, y - 54], [left + 42, y - 65], [left + 48, y - 65],
      [left + 51, y - 54], [left + 49, y - 43]], "glass", "#fff8dc"),
    line([[left + 45, y - 44], [left + 44, y - 55]], 2),
    line([[left + 65, top + 54], [left + 65, y - 12]], 2),
    line([[left + 119, top + 54], [left + 119, y - 12]], 2),
    door(x - 14, y - 90, 48, 90, { style: "flat", open: true }),
    shape([[x - 14, y - 90], [x + 2, y - 81], [x + 2, y - 9], [x - 14, y]], "interior", wood),
    line([[x - 14, y - 76], [x + 34, y - 76]], 2.4),
    shape(box(left - 9, y, 278, 7), "foundation", ash),
  );
}

function storm() {
  const anchors = {
    swift: [559, 252], church: [845, 252], scales: [289, 332], pike: [53, 393], bend: [53, 560], barn: [116, 560],
    hill: [368, 514], road: [522, 608], pond: [410, 745], grove: [124, 821],
    main: [657, 689], eagle: [943, 620], hotel: [1213, 786],
    street: [943, 689], turn: [1072, 325], corner: [1072, 689],
  };
  const { swift, church: tower, scales, pike, bend, barn, hill, road, pond, grove, main, eagle, hotel, street, turn, corner } = anchors;
  const streetTint = "#e7e0c9", iron = "#3b4b57", rust = "#ad462b";
  const roofs = { snow: true, lit: false, roofTint: iron };
  const part = (at, floor, ...drawing) => group(line([[at[0] - floor, at[1]], [at[0] + floor, at[1]]], 1.6), ...drawing);
  const pathToOffice = [tower, [845, 325], turn, corner, street, eagle];
  const track = [
    ["Kate’s house", swift, [490, 332]], ["Hay scales", scales, [164, 332]], ["Trunion Pike", pike, bend],
    ["Ned Winters’ barn", barn, [220, 542]], ["Gospel Hill", hill, [451, 534]], ["Sucker Road", road],
  ];
  const out = track.flatMap(([, ...points]) => points);
  const valley = smooth([road, [564, 662], [534, 719], pond], 20);
  const brook = smooth([[49, 904], [146, 898], [247, 876], [337, 822], [444, 842], [530, 886], [685, 910]], 21);
  const home = [eagle, street, corner, [1072, 824], [1213, 824], hotel];
  const groveWalk = [pond, [343, 757], [240, 824], grove];
  const walk = (points, w) => shape(ribbon(points.flatMap((a, i) => {
    // Keep both sides of the snowy street the same width round a corner.
    const near = p => a.map((n, j) => n + (p[j] - n) * 0.12);
    return i && i < points.length - 1 ? [near(points[i-1]), a, near(points[i+1])] : [a];
  }), w), "interior", streetTint);
  const drift = (x, y, w, height) => shape(smooth([
    [x - w/2, y], [x - w/5, y - height], [x + w/5, y - height * 0.6], [x + w/2, y],
    [x, y + height * 0.2]], 14, true), "interior", "#e2e9e9");
  const feedBarn = (x, y, scale) => house(x, y, { ...roofs, scale, w: 37, chimney: false, tint: "#b8735a", stuff: "timber" });
  const [cx, cy] = tower;
  const scene = group(
    drift(343, 491, 279, 27), drift(937, 260, 311, 16), drift(518, 262, 211, 21),
    drift(1197, 789, 283, 18), drift(278, 312, 168, 10), drift(142, 548, 168, 13),
    drift(475, 694, 112, 10), drift(858, 625, 202, 16),
    walk(groveWalk, 6), walk(pathToOffice, 12), walk(out, 11), walk(home.slice(2), 11), walk(valley, 7), walk([main, street], 12),
    part(swift, 80, house(...swift, { ...roofs, w: 42, floors: 2, scale: 3, lit: false, tint: "#d9c4ab" })),
    part(tower, 43, church(cx + 70, cy, { scale: 1.9, w: 98, roofTint: iron })),
    // A dotted line joins the window of the tower to the room next door.
    times(16, i => shape(ring(627 + i * 12, 158 + i * 0.1, 2.6, 2.6, 6), "metal", rust)),
    feedBarn(scales[0], scales[1] - 20, 2), feedBarn(barn[0], barn[1] - 17, 2.3),
    shape(box(scales[0] - 41, scales[1] - 8, 82, 16), "metal", "#99845f", "diagonal"),
    line([[scales[0] - 41, scales[1]], [scales[0] + 41, scales[1]]], 1.1),
    [[217, 511], [284, 487], [358, 472], [439, 489]].map(([x, y], i) =>
      house(x, y, { ...roofs, scale: 1.75, w: 30, tint: i % 2 ? "#b98d65" : "#d8c2a7" })),
    house(476, 691, { ...roofs, scale: 1.75, w: 41, chimney: false, tint: "#b17b57" }),
    // Morning. The grove, the log and the fire follow The Teacher, 4311–4316.
    [[82, 817], [126, 768], [201, 781], [238, 815]].map(([x, y], i) =>
      tree(x, y, { kind: "bare", seed: i + 27, scale: 2.7 })),
    shape(box(99, 808, 60, 13), "roof", "#794830"),
    fire(171, 815, { scale: 4.7 }),
    // Evening. Kate is still outside and Hartman has yet to leave church.
    printshop(eagle),
    times(6, i => shape(ring(618 + 11*i, 668 - i*2 + 3*(i%2), 3.5, 1.3, 8), "metal", iron)),
    person(694, 656, { scale: 4, dress: "cloak", pose: "walk", hat: "bun", tint: rust }),
    house(...hotel, { ...roofs, w: 79, floors: 3, roofs: "hip", pitch: 16, scale: 2.4, tint: "#c39c7a" }),
  );
  const settlement = (at, dx, dy) => ({ at, offset: [dx, dy], major: true, kind: "illustrated" });
  const places = {
    settlements: {
      "Kate’s house": settlement(swift, -76, -14), "Church": settlement(tower, 193, -15),
      "Hay scales": settlement(scales, 0, 45), "Trunion Pike": settlement(pike, 31, 8),
      "Ned Winters’ barn": settlement(barn, 0, 42), "Gospel Hill": settlement(hill, 0, 47),
      "Sucker Road": settlement(road, -58, -4), "Waterworks Pond": settlement(pond, 50, 74),
      "Beech grove": settlement(grove, 0, 42), "Main Street": settlement(main, 55, 48),
      "Eagle office": settlement(eagle, -36, -118), "New Willard House": settlement(hotel, 0, 85),
    },
    titles: {
      "Kate sees a light": [879, 417, 0, 23, "warning"],
      "Tower to window": [715, 118, 0, 16, "plain"],
      "After ten at night": [558, 382, 0, 19, "warning"],
      "At eight that morning": [309, 650, 0, 20, "warning"],
      "Chicken farm": [453, 722, 0, 16, "plain"],
      "Wine Creek": [373, 889, 9, 17, "river"],
      "Kate leaves first": [862, 800, 0, 25, "warning"],
      "Hartman finds George alone": [862, 837, 0, 18, "chamber"],
      "At four": [1263, 560, 0, 21, "warning"],
      "George still wonders": [1263, 590, 0, 17, "chamber"],
    },
  };
  const time = (label, id) => ({ label, hash: "#winesburg-timeline?event=" + id });
  const board = (label, id) => ({ label, hash: "#winesburg?item=" + id });
  function route(name, note, tint, rows) {
    const visits = rows.map(([id, place, label, where, note, ...links]) =>
      ({ id, place, label, ...cite(where, note), ...(links.length && { links }) }));
    return { name, note, major: true, tint, refs: [0], stops: visits.map(v => v.place), visits };
  }
  const routes = [
    route("Curtis Hartman", "The Strength of God · While Kate is out Hartman waits in the tower. Her prayer sends him running to George.", "#b1392c", [
      ["hartman/tower", "Church", "The tower window", ["4215–4222", "4250–4260"],
        "The room next door stays dark for hours. When the lamp comes on, Hartman sees Kate weep and pray.", board("What he sees", "prayer")],
      ["hartman/door", "Eagle office", "The bleeding fist", paired,
        "Hartman runs in and declares that Kate carries a message from God. The Teacher returns to this entrance after Kate has left.", board("One visit", "one-visit"), time("The second telling", "replay")],
    ]),
    route("George Willard in the morning", "The Teacher · Before the heavy snow George walks past the pond. He thinks about an earlier visit to Kate.", "#146884", [
      ["george/pond", "Waterworks Pond", "Skates in his pocket", 25,
        "George walks up after the morning train passes. He goes on without skating.", time("Back to morning", "walk")],
      ["george/fire", "Beech grove", "A fire by a log", "4311–4324",
        "He follows Wine Creek and stops to build a fire. He thinks Kate may be in love with him.", time("What he remembers", "book")],
    ]),
    route("Kate Swift", "The Teacher · Follow the walk after ten. The story leaves the road to recall Kate’s lessons, then finds her on Main Street.", "#ab6424", [
      ["kate/home", "Kate’s house", "Into the snow", ["4378–4395", "4079–4083"],
        "Kate takes a cloak and goes out. George is at the printshop. Hartman waits in the church beside Kate’s house.", time("Three awake", "three")],
      ["kate/scales", "Hay scales", "The feed barn", "4409–4414",
        "At the end of her street Kate crosses the hay scales in front of a feed barn."],
      ["kate/pike", "Trunion Pike", "Out on the pike", "4411–4414", "The scales bring her onto Trunion Pike."],
      ["kate/barn", "Ned Winters’ barn", "The turn east", "4413–4415", "She follows the pike as far as Ned Winters’ barn and turns east."],
      ["kate/hill", "Gospel Hill", "Frame houses", "4414–4417", "Low frame houses line the street leading over the hill.", time("On the hill", "hill")],
      ["kate/road", "Sucker Road", "Toward the pond", "4414–4418",
        "The street leads into Sucker Road. The road goes past the chicken farm to the pond. How far Kate follows it stays open."],
      ["kate/main", "Main Street", "Light on the snow", 26,
        "After memories of teaching and of George, the story finds Kate on Main Street. She sees lamplight on the snow."],
      ["kate/office", "Eagle office", "Beside the stove", [26, 27],
        "Kate comes in from the cold and talks with George for an hour. When she runs out, he is alone.", board("Kate’s fists", "fists")],
    ]),
    route("George Willard at night", "The Teacher · After Hartman’s visit George locks the office and goes home. The text gives no street names on his way back.", "#376641", [
      ["george/lamp", "Eagle office", "The lamp goes out", [28, 29],
        "The minister’s announcement leaves George bewildered. He puts out the lamp by the window and locks the door.", board("What George hears", "george")],
      ["george/room", "New Willard House", "The last to sleep", ["4331–4334", "4547–4565"],
        "Upstairs in the hotel, George lies awake hearing the minister’s words. At four he is still trying to understand Kate.", time("At four", "four")],
    ]),
  ];
  const leg = (from, to, via) => ({ from, to, directed: true, via });
  const passages = [
    leg("Church", "Eagle office", pathToOffice.slice(1, -1)),
    leg("Waterworks Pond", "Beech grove", groveWalk.slice(1, -1)),
    ...track.slice(0, -1).map(([name, , via], i) => leg(name, track[i + 1][0], [via])),
    { from: "Sucker Road", to: "Main Street", directed: true,
      break: "The Teacher · Lines 4414–4510 leave the walk for memories. The next glimpse of Kate on Main Street gives no intervening streets." },
    leg("Main Street", "Eagle office", [street]), leg("Eagle office", "New Willard House", home.slice(1, -1)),
  ];
  return {
    name: "Light on the snow",
    note: "The enlarged window shows the printshop as Kate approaches. Hartman is still waiting in the tower. Follow his walk later to see why he finds only George. The dotted line is a view from the tower to Kate’s room. Street bends and distances are schematic.",
    geography: { chart: "land", night: true, survey: true, climate: "none", allEstimated: true, cartouche: [222, 83], compass: [1283, 105] },
    anchors, routes, scene, passages, places,
    land: {
      roads: [out, valley, pathToOffice, [main, street], home.slice(2), groveWalk].map((points, i) =>
        ({ kind: i === 5 ? "track" : "street", points })),
      rivers: [brook],
      lakes: [ring(442, 774, 77, 24, 22).map(p => p.map(round))],
    },
    limits: "The winter walks follow the two stories. The town is schematic. Only Kate’s turn east at the barn fixes a bearing. Buildings, street lengths and the form of Wine Creek are imagined. George visits the pond in the morning. Sucker Road leads there, but the story leaves Kate’s path back to Main Street open.",
  };
}
generate("-land", storm);
