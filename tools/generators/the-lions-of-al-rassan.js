// node tools/generators/the-lions-of-al-rassan.js [data/the-lions-of-al-rassan[-timeline|-kin|-testimony]]
// Count nonempty paragraphs after the chapter heading, as in research/kay/the-lions-of-al-rassan.json.
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, box, arc, ring, line, place, times, arrow, smooth, dice, ribbon } = require("../kit/shapes");
const { wood, panel } = require("../kit/map");
const { rider, horse, person } = require("../kit/figures");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");

const companion = "the-lions-of-al-rassan", title = "The Lions of Al-Rassan";
const sources = ["https://brightweavings.com/lions-2/"];
const work = { companion, title, author: "Guy Gavriel Kay", category: "Fantasy", sources, preview: [0, 0, 1400, 960] };
const cite = (paragraphs, note) => ({ locator: "Chapter 5 · ¶" + paragraphs, refs: [0], note });
const book = (routes = []) => [{
  title, routes, sources,
  limits: "The Rancho Belmonte passage from chapter 5 on Bright Weavings. Count the 81 nonempty paragraphs after the chapter heading, including fragments. The last shows the survivors walking west. Neither a hearing in Esteren nor the king’s decision appears here.",
}];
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

// A separate strip for the country Garcia pictures on the way north (¶6–7).
// The text places the grasslands between two features, without bearings.
function valledo() {
  const region = panel(44, 766, 947, 921);
  const [left, top, width, height] = region;
  const border = (d, weight) => {
    const corners = box(left + d, top + d, width - d * 2, height - d * 2);
    return line([...corners, corners[0]], weight);
  };
  const duric = [[229, 841], [208, 853], [177, 849], [163, 871], [146, 878],
    [119, 867], [105, 866], [91, 886], [72, 891], [left, 884]];
  return {
    region,
    rivers: [duric],
    hills: [[[680, 880], [728, 877], [767, 859], [794, 862], [844, 851], [899, 870]],
      [[746, 890], [809, 882], [864, 890], [895, 885]]],
    frame: group(
      border(0, 2.2), border(5, 0.9),
      shape(ring(...duric[0], 5), "glass", "#54848b"),
      // Leave a low silhouette where the vector-only relief style omits hill glyphs.
      line(smooth([[668, 885], [714, 868], [749, 872], [789, 847], [841, 865], [881, 857], [910, 877]]), 1.3),
      line(smooth([[702, 891], [741, 880], [776, 884], [807, 874], [859, 883], [888, 881], [922, 893]]), 1.1),
      times(3, i => horse(432 + i * 63, 904 - (i % 2) * 9,
        { gait: "gallop", scale: 1.5, tint: ["#754322", "#bc8547", "#594033"][i] })),
    ),
  };
}

function land() {
  const a = {
    wood: [86, 524], pool: [254, 500], pit: [429, 329], edge: [557, 334], halt: [856, 334],
    wall: [1172, 334], pasture: [1172, 767],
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
    [[482, 323], [515, 331]], [[709, 334]],
  ];
  const visits = trail.map(t => t.visit);
  const passages = bends.map((via, i) => ({ from: visits[i].place, to: visits[i + 1].place, directed: true, via }));
  const track = [a.wood, ...bends.flatMap((b, i) => [...b, trail[i + 1].stop.at])];
  const scale = 5.9, [hx, hy] = a.halt;
  const pool = [a.pool[0] + 4, a.pool[1] + 85];
  const { rivers, hills, frame, region } = valledo();
  const scene = group(
    frame, hollow(590, 141, scale, "hair"), hollow(771, 132, scale, "cap"),
    shape(ribbon(smooth(track), 30, 32), "interior", "#f0dfa5"),
    shape(arrow(track, { tail: 8, neck: 17, head: 45, length: 40 }), "roof", "#a03725"),
    shape(ring(...a.pit, 22, 12), "metal", "#45362d"),
    line([[hx + 2, hy - 29], [hx + 2, hy + 29]], 5),
    times(3, i => line(arc(...pool, 20 + i * 11, 7 + i * 6, 17, 315, 22), 1.2)),
    rider(hx - 137, hy - 4, { gait: "gallop", scale, hold: "sword", tint: "#af4227", horseTint: "#694633" }),
    palisade(...a.wall, scale), pasture(...a.pasture, scale),
  );
  return {
    ...work, id: companion, name: "The road Garcia chose", anchors: a,
    note: "Trace Garcia’s charge to its halt in the grass. The pasture lies due south of the wall. That difference gives Miranda her question. Chapter 5, paragraphs 1 and 18–34, give the wood, the pool on the right, the bend, the traps and the halt. Garcia looks back and sees bowmen rise from two hollows. Paragraphs 45 and 65–68 distinguish the later walk under guard from the choice he made on horseback. The ranch sketch keeps the directions. The inset shows the wider grasslands between the Duric’s source and the Jaloña foothills (paragraphs 6–7). Its orientation and the river’s course are imagined, as are distances, outlines, spacing, colours and the design of the stockade. Figures show different moments and give no count of the herd.",
    geography: { chart: "land", compass: [1172, 510], cartouche: [261, 80], climate: "none", symbolScale: 1.55 },
    scene,
    land: {
      coast: [], forests: [country], lakes: [ring(...pool, 85, 43, 18)], rivers, hills,
      roads: [{ name: "Garcia’s approach", points: track, kind: "track" }],
    },
    places: {
      settlements: Object.fromEntries(trail.map(({ visit, stop }) => [visit.place, stop])),
      titles: {
        "Rancho Belmonte": [1172, 386, 0, 24, "plain"],
        "Miranda on the wall": [1172, 83, 0, 21, "plain"],
        "The southern pasture": [1172, 901, 0, 20, "plain"],
        "Garcia’s claim": [736, 502, 0, 19, "plain"],
        "He came for horses.": [736, 551, 0, 32, "warning"],
        "Miranda’s question": [736, 666, 0, 19, "plain"],
        "Why ride at the wall?": [736, 716, 0, 36, "warning"],
        "Bowmen in two hollows": [681, 54, 0, 21, "plain"],
        "Source of the Duric": [182, 818, 0, 22, "river"],
        "Grasslands of Valledo": [495, 846, 0, 28, "plain"],
        "Regional sketch · not to scale": [495, 806, 0, 17, "plain"],
        "Jaloña foothills": [798, 818, 0, 22, "plain"],
      },
      regions: {
        "Through the wood": panel(0, 48, 586, 755), "Wall and pasture": panel(514, 30, 1400, 950),
        "Valledo": region,
      },
    },
    passages,
    books: book([{
      name: "Garcia de Rada", major: true, time: "Chapter 5 · ¶1, 18–38", tint: "#96301e",
      refs: [0], visits, stops: visits.map(v => v.place),
      note: "Garcia rides east out of the trees towards the ranch wall. Follow him as far as the halt. The horses he says he came to take are grazing to the south.",
    }]),
  };
}

// The horizontal axis counts passages in the telling. A repeated height
// is the return to the opening scene, never a second ride or an extra day.
function timeline() {
  const events = [];
  function add(id, name, t, paragraphs, note, narrativeRole = "main", track = "journey") {
    const order = events.length + 1;
    const major = ["boot", "rain", "question"].includes(id);
    events.push({
      id, name, t, order, readingOrder: order, narrativeRole, track, date: "¶" + paragraphs,
      kind: major ? "revelation" : "milestone", major, books: [title], ...cite(paragraphs, note),
    });
  }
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
    "Fernan questions his mother’s decision. The boys obey her order to collect the mounts and arms. The survivors start walking west. The passage ends here.");
  const eras = [
    ["opening", "The wood", "1", 0, 1.5], ["past", "The walk north", "2–15", 1.5, 4.5],
    ["messages", "Two errands", "16–17", 4.5, 6.5], ["ride", "The approach", "18–44", 6.5, 9.5],
    ["wall", "Before Miranda", "45–75", 9.5, 11.5], ["leave", "The survivors", "76–81", 11.5, 14],
  ].map(([id, label, dates, t0, t1]) => ({ id, label, dates, t0, t1 }));
  const tick = (t, label) => ({ t, label, major: true });
  const steps = (id, t1) => [{ id, t0: 0, t1, mode: "linear" }];
  return {
    ...work, id: companion + "-timeline", name: "The split boot",
    note: "The line drops from a wet wood to the reason for a raid. When the rain comes through the boot again, the line has climbed back to its first height. At the end Garcia’s complaint and Miranda’s account both have a destination, but neither has a confirmed audience.",
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Order in chapter 5", cartouche: [290, 37],
      chronology: {
        basis: "In chapter 5 the split boot joins paragraphs 1 and 18. Between them Garcia remembers leaving Orvilla, getting mounts at Lobar and sending four men to Esteren.",
        uncertainty: "The steps show order. Paragraph 17 counts two days from the parting. The ten days in paragraph 18 follow that pause in the story. The whole journey has no stated length.",
        travel: "Follow the charge from the wood to the halt. At the wall Miranda asks why Garcia rode that way. Her permission to report in Esteren comes before the survivors set off west in paragraph 81.",
        refs: [0],
      },
      warp: {
        mode: "narrative",
        readingScale: { unit: "passage", segments: steps("reading", 14), xLeft: 166, xRight: 1365 },
        storyScale: { unit: "sequence", segments: steps("journey", 13), yTop: 118, yBottom: 862 },
        storyLabel: "Order of events",
        storyTicks: [tick(1, "Near Fezana"), tick(3, "Lobar"), tick(6, "One wet wood"), tick(8, "The halt"),
          tick(10, "The question"), tick(12, "Westward")],
      },
      axis: { label: "Reading order", ticks: eras.map(e => tick((e.t0 + e.t1) / 2, "¶" + e.dates)) },
      eras, events,
      tracks: [
        { id: "journey", label: "The raid", kind: "thread", tint: "#96503a" },
        { id: "word", label: "Word for Esteren", kind: "thread", tint: "#126159" },
      ],
      links: [{
        from: "boot", to: "rain", kind: "convergence", label: "One approach", books: [title],
        ...cite("1, 18", "The same boot lets us recognize the return to the rainy afternoon."),
      }],
      annotations: [
        { at: [373, 253], width: 351, title: "One ride through the wood",
          text: "By the time the split boot reappears, we know why Garcia is here. Miranda will have to work it out for herself." },
        { at: [945, 550], width: 347, title: "Who reaches the king?",
          text: "Garcia sends four men to complain. He decides against sending two more. The survivors may tell Miranda’s story. We hear no answer from Esteren." },
      ],
    },
    books: book([{
      name: "The return to the wood", stops: events.map(e => e.name), time: "Chapter 5 · ¶1–81", refs: [0],
      note: "Follow the order of the telling. The remembered journey catches up with the wet stocking just before Garcia’s men discover the traps.",
    }]),
  };
}

// Garcia faces Miranda on a line of confrontation. The two families have
// a shared generation, so that neither is counted as the other’s offspring.
function kin() {
  const houses = [
    { id: "rada", name: "De Rada", color: "#8a402e" },
    { id: "belmonte", name: "Belmonte", color: "#185e5a" },
  ];
  const width = 240, gap = 255;
  const family = tree({ left: 85, right: 1315, rows: [226, 489, 728], gap, couple: gap });
  const card = (id, row, name, epithet, paragraphs, note, major = false) => family.person(id, row, name, epithet, {
    w: width, h: 82, house: houses[row ? 1 : 0].id, size: 18, major, solid: major, ...cite(paragraphs, note),
  });
  card("parazor", 0, "Parazor", "Killed near Fezana", "2–4, 61–62",
    "For all his contempt for his cousin in private, Garcia invokes Parazor’s death in public when Miranda reminds him of his oath.");
  card("garcia", 0, "Garcia de Rada", "Leads the raid", "1–5, 51–65",
    "In the wood he has already chosen his revenge. He speaks first of horses when Miranda asks him to explain himself.", true);
  card("constable", 0, "The constable", "Garcia’s brother", "7, 10–13, 16, 19",
    "Garcia’s brother has taken Rodrigo’s former office. Garcia dispatches four men to report to him and to complain to the king.");
  card("miranda", 1, "Miranda", "On the wall", "45–49, 65–77",
    "Miranda Belmonte d’Alveda asks why the raiders chose the wall. Then she asks whether she and her sons were to pay for Rodrigo’s actions.", true);
  card("rodrigo", 1, "Rodrigo Belmonte", "Absent from the ranch", "18–19, 51–62, 78–79",
    "Garcia blames Rodrigo for Parazor’s death. Miranda says that protecting the territory near Fezana was her husband’s duty as an officer of the king.");
  card("fernan", 2, "Fernan", "Identifies Garcia", "35–38, 42–47, 78–80",
    "Fernan tells his mother who stands below her. Later he ventures an opinion about what his father would have wanted.");
  card("diego", 2, "Diego", "Answers with Fernan", "42–45, 77–81",
    "Miranda names Diego and Fernan when she orders them to take the mounts and weapons. Her sons answer together.");

  // Edges and marriages take only a note. Keep the citation there and
  // give the reader the corresponding URL on both endpoints.
  const tie = (from, to, kind, label, paragraphs, note) =>
    family.link(from, to, kind, { label, pinLabel: true, note: cite(paragraphs).locator + " · " + note });
  tie("parazor", "garcia", "kin", "Cousins", "2–4, 61", "Garcia claims the right to avenge Parazor.");
  tie("garcia", "constable", "kin", "Brothers", "10–13, 47", "Fernan identifies the stranger by his brother’s office.");
  tie("miranda", "garcia", "bond", "She questions him", "49–76",
    "Miranda tests Garcia’s explanation and shoots him. The line marks their encounter at the wall.");
  family.marry("miranda", "rodrigo", ["fernan", "diego"], {
    label: "Married", pinLabel: true, weight: 3,
    note: "Chapter 5 · ¶18–19, 42–47, 77–80 · Garcia remembers the marriage. The boys answer Miranda as their mother and Fernan speaks of his father.",
  });
  const { nodes, edges, unions, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  for (const n of nodes) n.generation = n.generation === 2 ? 1 : 0;
  const at = Object.fromEntries(nodes.map(n => [n.id, n.at]));
  const text = (x, y, words, size, italic = false) => ({ at: [x, y], text: words, size, italic });
  const draw = (points, weight, stroke = "pen", fill) => ({
    path: "M" + points.map(p => p.map(Math.round).join(" ")).join(" L"), weight, stroke, fill,
  });
  // A strung bow in the empty corner, after the bow in ¶45 and ¶76.
  const bowX = 282, bowY = 589;
  const bow = arc(bowX, bowY, 189, 106, 180, 360, 26);
  const vignettes = [{
    name: "The price", ...cite("45, 61–65, 69–76", "Miranda holds a bow as she asks who was to pay for the death of Garcia’s cousin."),
    marks: [
      text(bowX, 422, "Who was to pay?", 38),
      draw(bow, 8, "trim"), draw([bow[0], [bowX, bowY + 61], bow.at(-1)], 2),
      draw([[bowX, bowY + 76], [bowX, bowY - 130]], 3.1),
      draw([[bowX, bowY - 142], [bowX - 10, bowY - 117], [bowX, bowY - 121],
        [bowX + 10, bowY - 117], [bowX, bowY - 142]], 2, "pen", "pen"),
      [-1, 1].map(d => draw([[bowX, bowY + 34], [bowX + d * 10, bowY + 46], [bowX + d * 10, bowY + 72],
        [bowX, bowY + 61]], 1, "pen", "trim")),
      text(bowX, 742, "Garcia invokes his cousin.", 26, true),
      text(bowX, 798, "Miranda names her sons.", 26, true),
    ].flat(),
  }, {
    name: "A father’s opinion", ...cite("77–81", "The sons answer in unison only after Fernan has spoken up about his father."),
    marks: [text(at.fernan[0], 827, "He questions the shot.", 20, true),
      text(at.diego[0], 827, "Both obey their mother.", 20, true)],
  }];
  return {
    ...work, id: companion + "-kin", name: "The cost to a family",
    note: "Garcia invokes a cousin. Miranda asks if she and her sons must therefore pay. The curved line joins them only for their exchange at the wall. The two sons belong to the marriage below.",
    geography: {
      chart: "genealogy", cartouche: [700, 53], houses, nodes, edges, unions, vignettes,
      bands: [
        { id: "rada", kind: "house", label: "The family Garcia invokes", left: 40, right: 1360, top: 109, bottom: 309 },
        { id: "belmonte", kind: "house", label: "The household at risk", left: 514, right: 1360, top: 383, bottom: 865 },
      ],
    },
    books: book(),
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
    mark: "card", id, box: [x - width / 2, y - 45, width, 90], title, text, size: 29, shape: "plain",
    ...cite(paragraphs, note), ...options,
  });
  const link = (from, to, name, paragraphs, note, options = {}) => add({
    mark: "link", id: from + "-" + to, from, to, name, arrow: "end", weight: 3.2, tint: "teal",
    ...cite(paragraphs, note), ...options,
  });
  text(896, 82, "What can Miranda know?", 52);
  text(896, 130, "Garcia gives her a reason. His direction gives her a question.", 23, "caption");
  rule([[55, 167], [1345, 167]]);
  rule([[419, 190], [419, 706]]);
  rule([[55, 734], [1345, 734]]);

  card("thought", 228, 246, 313, "Leaving Orvilla", "Garcia’s private plan", "2–5, 15",
    "Garcia imagines an attack on Miranda in front of her children. Later he decides the boys must also die. These are his thoughts.");
  card("reader", 228, 451, 312, "The reader", "Open for the plan and order", "5, 15, 30",
    "We know that Garcia intends revenge on Miranda and her sons. We also hear him order the riders to leave the horses for later. Neither disclosure reaches Miranda in the passage.",
    { shape: "round", size: 33, weight: 2.8, tint: "red" });
  card("order", 228, 657, 310, "At the wood’s edge", "Garcia to his men", "28–31",
    "Garcia names the ranch as the first objective. He can take the horses afterwards. The men charge behind him.");
  link("thought", "reader", "A plan of revenge", "5, 15",
    "The reader follows Garcia’s imaginings on the walk from Orvilla and at Lobar.",
    { tint: "red", onFocus: "reader", label: "Revenge on the family", size: 22 });
  link("order", "reader", "The order of attack", "30",
    "Garcia tells his companions to put the horses second. Miranda has to work from the charge itself.",
    { tint: "red", onFocus: "reader", label: "Horses can wait", size: 22 });

  const left = 582, mid = 894, right = 1208;
  const silhouette = part => part.structures.map(s => "M" + s.points.map(p => p.map(Math.round).join(" ")).join(" L") + " Z").join(" ");
  text(left, 228, "His claim", 19, "heading");
  text(right, 228, "His choice", 19, "heading");
  add({
    mark: "shape", id: "horses", name: "Horses in the south", tint: "gold", fill: "gold", weight: 1.8,
    path: silhouette(horse(left - 11, 440, { scale: 6.9, gait: "stand" })),
    ...cite("51, 65–66", "Garcia says Rodrigo took his horses. The horses he would take in return are grazing south of the ranch, in plain view according to Miranda."),
  });
  add({
    mark: "shape", id: "charge", name: "A charge at the wall", tint: "teal", fill: "teal", weight: 1.8,
    path: silhouette(group(times(9, i => {
      const x = right - 90 + i * 20;
      return shape([[x, 440], [x, 306], [x + 9, 287], [x + 18, 306], [x + 18, 440]]);
    }), shape(box(right - 96, 332, 190, 9)), shape(box(right - 96, 400, 190, 9)))),
    ...cite("28–34, 38, 66–68", "The boy challenges Garcia’s description of the party as visitors. Miranda returns to the choice that Garcia made when he was still free to ride where he pleased."),
  });
  text(left, 491, "Horses to the south", 25, "caption");
  text(right, 491, "Straight at the wall", 25, "caption");
  card("walls", mid, 363, 320, "Why the wall?", "Miranda’s question", "65–68",
    "If horses were all he wanted, why did Garcia gallop towards the enclosure? The pasture lies to the south. The direction of his charge lets Miranda challenge his answer without knowing his private plan.",
    { shape: "round", size: 40, tint: "teal", weight: 4.5 });
  link("horses", "walls", "The visible pasture", "65–66",
    "Miranda knows where the horses graze. She says Garcia could have seen them.", { weight: 5 });
  link("charge", "walls", "The line of attack", "31–34, 66–68",
    "She asks about the charge before the halt. The later walk towards her under guard in paragraph 45 would prove little.", { weight: 5 });

  card("cousin", left, 617, 249, "A cousin", "Garcia invokes Parazor.", "58–65",
    "Reminded of his parole, Garcia invokes his cousin’s execution. Miranda asks whether judgment of Rodrigo belongs to the king.");
  card("price", mid, 617, 267, "Who pays?", "Miranda and her sons?", "69–75",
    "Miranda asks whether she and her sons were to pay for Rodrigo’s conduct. She puts it as a guess. Garcia never states his plan to her.", { tint: "teal", shape: "box", weight: 2 });
  card("lesson", right, 617, 251, "His answer", "A lesson for Rodrigo", "69–76",
    "Instead of naming what he meant to do to them, Garcia returns to the husband he wants to punish. Miranda shoots him.");
  link("walls", "price", "She presses him", "66–73",
    "When Miranda repeats the question, Garcia says her husband must pay a price. She asks who will bear it.");
  link("cousin", "price", "A family grievance", "61–65, 69–73",
    "Garcia maintains that a de Rada death requires an answer from Rodrigo.");
  link("price", "lesson", "He speaks of Rodrigo", "73–75",
    "Garcia’s answer leaves the particular threat to Miranda and the boys unspoken.");

  text(700, 786, "Esteren", 19, "heading");
  card("complaint", 249, 851, 370, "A complaint sent", "Garcia’s four messengers", "4, 16–17",
    "Garcia takes the king’s tolerance for granted, yet sends men to lodge a complaint. The passage gives no audience at court.");
  card("judgment", 700, 862, 356, "The king’s reply", "None in this passage", "62, 77–81",
    "Miranda offers to answer the king herself. We see neither an audience nor a judgment.",
    { shape: "box", line: "dashed", weight: 2, tint: "gold" });
  card("leave", 1151, 851, 354, "Leave to report", "Miranda to the survivors", "76–81",
    "Miranda authorizes the men to report her execution of Garcia. They walk away to the west. We never hear them deliver her words.");
  return {
    ...work, id: companion + "-testimony", name: "Garcia’s defence",
    note: "Open Miranda’s question to weigh the two destinations. Open “The reader” to reveal the plan Garcia imagines and the order he gives his men. Neither reaches her in this passage. The king has yet to speak.",
    geography: { chart: "diagram", archetype: "board", cartouche: [229, 94], spec },
    books: book(),
  };
}

function write({ anchors, ...sheet }) {
  if (process.argv[2] && path.basename(process.argv[2]) !== sheet.id) return;
  const dir = process.argv[2] || path.join("data", sheet.id);
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit measures numeric positions before the manifest resolves named anchors.
    const names = new Map(Object.entries(anchors).map(([id, point]) => [point, id]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const place of Object.values(sheet.places.settlements)) place.at = names.get(place.at);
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
