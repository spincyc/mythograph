// node tools/generators/seveneves.js [data/seveneves[-VIEW]]
// The lunar fragments, the council and the encounters count different things.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { writeSheet, writeJSON } = require("../kit/write");
const { ring, arc, round } = require("../kit/shapes");
const { seveneves: plate } = require("../../data/plates/stephenson.json");

const title = "Seveneves", companion = "seveneves";
const plateSources = plate.sources.map(([, url]) => url);
const council = "Part Two · Council of the Seven Eves, pp. 548–549";
const opening = "Part One · The Age of the One Moon";
const radio = "Part One · The Seven Sisters";
const landfall = "Part Three · expedition to the buried truck";
const haven = "Part Two · Endurance reaches the Cleft";
const sonars = "Part Three · Donno and Sonar Taxlaw, pp. 757–767";
const beach = "Part Three · Pacific coast";
const future = "Epilogue · Ty speaks to Einstein";
const councilNote = "Luisa takes part in the meeting. The council gets its name from the seven women who might bear children. All eight have survived.";
const proposal = "In the chapter guide Ty imagines thirteen representatives, including Diggers and Pingers. Whether they will govern together remains open.";
const red = "#ad4534", blue = "#376d93", teal = "#357666";

function write({ id, name, sources = plateSources, geography, note, limits, routes = [], anchors, ...rest }) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  const { spec } = writeSheet(dir, {
    id, name, title, companion, author: "Neal Stephenson", category: "Science fiction",
    preview: [0, 0, 1400, 960], sources, geography, note, ...rest,
    books: [{ title, sources, limits, routes }],
  });
  if (anchors) {
    // The kit first checks literal points. Preserve the shared anchors for the reader.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    const key = p => Object.keys(anchors).find(k => anchors[k] === p) || p;
    const anchored = value => {
      if (Array.isArray(value)) return key(value) === value ? value.map(anchored) : key(value);
      if (value && typeof value === "object")
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, anchored(v)]));
      return value;
    };
    writeJSON(path.join(dir, "geography.json"), anchored({ note, sources, ...geography }));
    writeJSON(path.join(dir, "places.json"), anchored(rest.places));
    writeJSON(path.join(dir, "passages.json"), anchored(rest.passages));
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(size < plateLimit(world), id);
  console.log(id, size, plateLimit(world));
}

function sky() {
  const a = {
    earth: [369, 503], brooks: [340, 345], izzy: [531, 287], lunar: [1056, 303],
    outward: [703, 265], crossing: [808, 397], approach: [861, 573], cleft: [1040, 665],
  };
  // The upper cluster belongs to the opening. Revisit the lunar orbit below it
  // for the later refuge, without assigning the Cleft to any initial fragment.
  const pieces = [
    [998, 202, 38], [1118, 179, 21], [1190, 278, 52], [1043, 303, 56],
    [918, 308, 36], [982, 410, 24], [1125, 391, 40],
  ].map(([x, y, r]) => ({ at: [x, y], r, kind: "moon", tint: "#c8c0ae" }));
  const spot = (at, dx, dy, minZoom = 1) => ({ at, offset: [dx, dy], major: true, minZoom });
  const words = (x, y, size, kind = "chamber") => ({ at: [x, y], size, angle: 0, kind });
  const visits = [
    { id: "endurance/departure", place: "Izzy", label: "Earth orbit", locator: radio + " · receiver and Banana meeting, Part Two · departure",
      note: "Dinah recognises her father’s call. Izzy is 260 miles up and 2,000 miles south of Rufus. Later the station leaves as Endurance with the remaining Ark contingent. The Diggers descend from Rufus’s mining community.",
      refs: [0, 1, 3], links: [{ label: "Rufus calls", hash: "#seveneves-timeline?event=signal" }] },
    { id: "endurance/refuge", place: "Cleft", label: "Eight at council", locator: haven + " · pp. 548–549",
      note: "The station reaches a fissure in the Moon’s exposed core. " + councilNote,
      refs: [1, 2], links: [{ label: "Luisa’s seat", hash: "#seveneves-council?item=luisa" }] },
  ];
  write({
    id: companion, name: "Who stayed on Earth?", anchors: a, sources: [0, 2, 3, 6].map(i => plateSources[i]),
    note: "Read the lunar orbit twice. Above, seven large fragments turn in a cloud of smaller debris at Zero. Below, Endurance reaches the Cleft years later. The short dashes carry Rufus’s radio call from the Brooks Range to his daughter. The long curve carries the station. In Part Three his people are still on Earth. So are the Pingers.",
    limits: "The opening supplies the broken Moon and the call. The plot summary gives the three-year transfer, the quoted council passage the count, and the chapter guide the contacts on Earth. Positions, sizes and curves are schematic. The mining and maritime communities appear here by their later names.",
    geography: {
      chart: "stars", allEstimated: true, core: a.earth, arms: [],
      scale: { label: "Three moments · distances schematic" },
      orbits: [
        { name: "Station orbit", r: 270, kind: "planet" },
        { name: "Moon’s path", rx: 724, ry: 459, kind: "planet" },
        { name: "Broken Moon", center: a.lunar, rx: 221, ry: 175, kind: "zone", angle: -13 },
      ],
      belts: [{ name: "Smaller fragments", center: a.lunar, inner: 70, outer: 245, aspect: 0.78, angle: -13, density: 3 }],
      bodies: [
        { name: "Earth", at: a.earth, r: 155, kind: "terrestrial", tint: "#4786ad" },
        ...pieces,
        { name: "Cleft", at: a.cleft, r: 76, kind: "moon", tint: "#be845b" },
      ],
      lanes: [
        { points: [a.brooks, a.izzy], name: "Rufus’s radio signal", kind: "corridor", minZoom: 1 },
        { points: [a.izzy, a.outward, a.crossing, a.approach, a.cleft], name: "Endurance", kind: "hyperlane", minZoom: 1 },
      ],
    },
    places: {
      details: { "Brooks Range": { at: a.brooks, offset: [-15, -7], minZoom: 1, kind: "landmark" } },
      settlements: {
        Izzy: spot(a.izzy, -6, -22), Cleft: spot(a.cleft, 0, 102),
      },
      titles: {
        "At Zero · the Moon breaks": words(1056, 76, 22, "region"),
        "Seven large fragments and dust": words(1056, 509, 22),
        "Rufus calls Dinah": words(356, 253, 20),
        "Endurance": words(730, 222, 23, "polity"),
        "Three years to shelter": words(722, 499, 20),
        "Earth": words(369, 510, 32, "polity"),
        "Five millennia later": words(369, 726, 22, "region"),
        "Diggers below ground": words(369, 815, 29),
        "Pingers under water": words(369, 857, 29),
        "Eight at council": words(1040, 825, 27, "polity"),
        "Luisa and seven prospective mothers": words(1040, 866, 23),
      },
    },
    passages: [{ from: "Izzy", to: "Cleft", mode: "starship", directed: true, via: [a.outward, a.crossing, a.approach] }],
    routes: [{ name: "Endurance", time: "Part Two · three years", major: true, tint: red,
      stops: visits.map(v => v.place), visits, refs: [0, 1, 2, 3],
      note: "Part Two · The surviving Ark contingent leaves Earth orbit with the renamed station. The plot summary gives the crossing three years. Rufus remains on Earth." }],
  });
}

sky();

function chronicle() {
  const events = [];
  // Each plate event points to a one-based source. Key by title so that
  // adding a contact in the plate cannot shift other scenes’ citations.
  const cited = Object.fromEntries(plate.events.map(([, label, , source]) => [label, source - 1]));
  function add(row, id, track, name, locator, kind, note, also = []) {
    const source = cited[row];
    assert.ok(plateSources[source], row);
    const t = events.length + 1;
    events.push({
      id, track, name, t, readingOrder: t, segment: t < 10 ? "ark" : "return",
      books: [title], major: true, kind, locator, refs: [...new Set([source, ...also])], note,
    });
  }
  add("Zero", "zero", "orbit", "Moon in pieces", opening + " · first paragraph and the Agent", "apocalypse",
    "The Moon breaks at 05:03:12 UTC, later called A+0.0.0. Seven large pieces and a multitude of smaller fragments stay together.");
  add("An interrupted observation", "dust", "ground", "Utah observer", opening + " · Reiner Gamma", "discovery",
    "The observer suspects a strike. He looks away from the telescope to secure his claim to the discovery.");
  add("Visibility changes", "clearing", "ground", "Clearer skies", opening + " · dispersal of the dust", "milestone",
    "A blur over Asia gives way to clearer views over Europe and America. The scene in Utah comes first in the telling.");
  add("A call from home", "signal", "voices", "Rufus calls", radio + " · the receiver at Amalthea", "revelation",
    "Dinah knows the sender by his Morse call sign. It takes a second message to tell her that something has happened to the Moon.");
  add("Crew meeting", "banana", "orbit", "Twelve on Izzy", radio + " · meeting in the Banana", "milestone",
    "Four hours after Zero, twelve crew members gather in the rotating section. Ivy still treats the explanation of the catastrophe as provisional.");
  add("Hard Rain", "forecast", "ground", "Hard Rain forecast", "Part One · early projections, as retold in the Sydney Review of Books", "milestone",
    "The forecast allows about two years. Work begins on the Cloud Ark in Earth orbit.");
  add("A long transfer", "flight", "orbit", "Endurance", haven, "milestone",
    "The plot summary gives the station and the remaining Ark contingent three years to reach safety in the Cleft.");
  add("Eight survivors", "council", "voices", "Eight at council", council, "convergence", councilNote);
  add("Choices of descent", "choices", "orbit", "Seven lines", council + " · choices for the children", "divergence",
    "The prospective mothers choose changes for their children. Moira reserves one kind of experiment for her own line.", [3, 4]);

  add("A ring of habitats", "ring", "orbit", "Habitat Ring", "Part Three · opening diagrams and the return to Earth", "jump",
    "Five millennia later, the descendants of the seven women live in orbit and are restoring the surface of Earth.", [1, 6]);
  add("Kath changes", "sighting", "ground", "Kath sees someone", "Part Three · Kath Two on survey", "discovery",
    "The chapter guide describes a figure slipping into the forest. Kath Two is a Moiran working for Blue. Her ancestry and her allegiance answer different questions.", [6]);
  add("Canid possibilities", "canids", "ground", "Canid designs", "Part Three · reseeding New Earth, quoted by Cath Ennis", "milestone",
    "In the plan, one line could give rise to wolves, dogs, coyotes or other forms. Much of the change escapes the notice of the small Survey team.");
  add("A ring of habitats", "luisa", "voices", "Luisa remembered", "Part Three · journey to the Eye, Great Chain", "revelation",
    "The chapter guide describes the Great Chain honouring Luisa as its patron saint. Her name persists outside the list of founding mothers.", [6]);
  add("Underground survivors", "miners", "ground", "Diggers", landfall, "convergence",
    "An expedition meets descendants of the mining community of Dinah’s father Rufus. Their history on Earth reaches back to the Hard Rain.", [1]);
  add("Burial", "burial", "ground", "Buried together", "Part Three · burial, p. 754", "death",
    "In the passage a reader transcribes, the Diggers bury Doc and Memmie together where the two fell.");
  add("Another name", "donno", "voices", "Donno names Pingers", sonars, "revelation",
    "Donno names the Pingers and calls for Sonar Taxlaw. Hearing of the people at sea precedes the encounter on the beach.");
  add("Kath changes", "change", "voices", "Kath Three", "Part Three · Moiran shifts and the descent to the sea", "milestone",
    "The narrator describes the shift from Kath One to Kath Two at thirteen as a death. By the descent from the mountain Kath has changed again. Three names mark successive identities in one Moiran life.", [4, 6]);
  add("A maritime account", "account", "voices", "Sonar’s history", beach + " · the three deluges", "revelation",
    "In the chapter guide Sonar, a Digger, tells how the Pingers weathered successive changes in the oceans.");
  add("A maritime account", "surf", "ground", "Pingers in person", beach + " · Cal’s photograph", "convergence",
    "The Pingers come out of the water to inspect Cal’s last photograph. Ty speaks with one of them and Sonar embraces another.");
  add("A proposal", "seats", "voices", "Thirteen proposed", future, "milestone", proposal);
  const get = id => events.find(e => e.id === id);
  const tie = (from, to, kind, note, opts = {}) => {
    const a = get(from), b = get(to);
    return { from, to, kind, books: [title], refs: [...new Set([...a.refs, ...b.refs])],
      locator: a.locator + " · " + b.locator, note, ...opts };
  };
  const refs = plateSources.map((_, i) => i);
  const track = (id, label, sublabel, tint) => ({ id, label, sublabel, tint, kind: "thread" });
  write({
    id: companion + "-timeline", name: "Whose name survives?",
    note: "Dinah recognises her father’s Morse call sign. Five millennia later the expedition meets his community’s descendants. Find Luisa on both sides of the break. Then follow the name of the Pingers from Donno’s lips to the people on the beach.",
    limits: "The opening and quoted passages fix particular moments. The guide supplies additional scenes of the return and Ty’s proposal. The interval before the Hard Rain is a forecast. Positions count selected passages, including descriptions and recollections.",
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [700, 43], calendar: "Scenes in reading order",
      chronology: {
        basis: "The opening gives Zero in UTC. The council passage counts eight women. Part Three opens five millennia later, when seven maternal lines still shape life in orbit.",
        uncertainty: "Spacing counts scenes. The break spans the change of era. The expedition learns of the Diggers and Pingers long after each community found shelter.",
        travel: "The station reaches the Cleft in Part Two. In Part Three an inland encounter precedes Donno’s report, Sonar’s account and the meeting at the coast.", refs,
      },
      tracks: [track("orbit", "In orbit", "Station and kin", blue), track("voices", "Voices", "Names and seats", red),
        track("ground", "Earth", "Land and sea", teal)],
      scale: { unit: "scene", xLeft: 154, xRight: 1360, breakGap: 39, segments: [
        { id: "ark", t0: 0, t1: 10, mode: "linear", weight: 10, breakAfter: true },
        { id: "return", t0: 9, t1: 21, mode: "linear", weight: 12 },
      ] },
      axis: { ticks: [["zero", "Zero"], ["banana", "Four hours"], ["council", "The Cleft"], ["ring", "5,000 years later"],
        ["miners", "Inland"], ["account", "Coast"], ["seats", "Epilogue"]]
        .map(([id, label]) => ({ t: get(id).t, label, major: true, segment: get(id).segment })) },
      events,
      links: [
        tie("signal", "miners", "foreshadow", "Rufus calls his daughter. Much later, the descendants of the Seven Eves meet the descendants of his mining community.", { certainty: "inferred", curve: 85 }),
        tie("flight", "council", "causal", "The meeting follows the casualties of the long crossing."),
        tie("choices", "ring", "time-jump", "Five millennia separate the founding decisions from the civilisation that remembers them."),
        tie("council", "luisa", "foreshadow", "The woman outside the seven founding lines has a place in public memory.", { certainty: "inferred", curve: -72 }),
        tie("miners", "burial", "causal", "The violence at first contact ends in two deaths."),
        tie("donno", "surf", "foreshadow", "The people whom Donno names appear later at the water’s edge.", { curve: 48 }),
      ],
    },
    routes: [{ name: "The broken Moon to the beach", stops: events.map(e => e.name), refs,
      note: "Parts One to Three and epilogue · Count the women at council before following the two discoveries on Earth." }],
  });
}

chronicle();

function seats() {
  const spec = [];
  const claim = (id, name, locator, refs, note) => ({ id, name, locator, refs, note, books: [title] });
  const text = (x, y, text, size, style = "label", tint = "ink") =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, tint, weight = 1, line = "solid") =>
    spec.push({ mark: "rule", points: points.map(p => p.map(round)), tint, weight, line });
  const card = (x, y, w, h, label, size, tint, shape, evidence, extra) =>
    spec.push({ mark: "card", box: [x - w / 2, y - h / 2, w, h], title: label, size, tint, shape, ...evidence, ...extra });
  const link = (from, to, tint, evidence) =>
    spec.push({ mark: "link", from, to, tint, weight: 2.3, arrow: "end", ...evidence });

  // An unbroken table but a break in the radiating pattern. The arrangement
  // makes the arithmetic visible without implying an actual seating plan.
  const x = 438, y = 471;
  rule(arc(x, y, 218, 218, 0, 360, 104), "gold", 1.6, "double");
  rule(arc(x, y, 146, 146, 0, 360, 88), "gold", 1.2);
  rule(arc(x, y, 136, 136, 0, 360, 88), "gold", 1.1, "dotted");
  text(x, 416, "The Cleft", 16, "heading", "gold");
  text(x, 461, "Eight women", 37);
  rule([[368, 476], [508, 476]], "gold");
  text(x, 511, "Seven lines", 37, "title", "blue");
  text(x, 545, "in orbit", 21, "caption", "blue");
  text(x, 68, "A place in memory", 20, "heading", "red");
  card(x, 125, 305, 71, "The Great Chain", 27, "red", "plain",
    claim("memory", "Luisa remembered", "Part Three · journey to the Eye, Great Chain", [6],
      "In the chapter guide the people of the Great Chain honour Luisa as their patron saint. Her influence reaches them without a line of descent."),
    { text: "Luisa is its patron saint" });
  // Place each name and the line it founds on one spoke.
  const details = {
    dinah: [radio + " · the receiver at Amalthea", [0], "The engineer recognises a call sign from home as she watches robots at work outside Izzy."],
    ivy: [radio + " · opposite ends of Izzy", [0], "The crew take Ivy and Dinah’s different manners and workplaces as signs of a quarrel. In private the two women share a radio shorthand."],
    moira: ["Part Two · choosing the changes", [2, 4], "Moira applies a particularly far-reaching experiment to her own descendants. They may change so radically that the narration speaks of a death."],
    tekla: ["Part One · the Scouts", [2], "A cosmonaut and former athlete, Tekla works on the station as the crew fits it for the Cloud Ark."],
    julia: ["Part Two · the Swarm", [2], "Julia Bliss Flaherty persuades many of the arklets to leave the station. She survives to sit at the same council as women who stayed."],
    aida: ["Part Two · the Swarm", [2], "Aïda leads survivors of the Swarm. She anticipates hostility towards her children and chooses different strengths for them."],
    camila: ["Part Two · choices for the children", [2, 3], "Camila wants to curb aggression in her descendants. Her wish survives in a line that carries her name."],
  };
  const women = [
    ["dinah", "Dinah", "Dinans", "Rufus gets through to Dinah by radio. She founds a line in orbit while her father’s community survives in the mines.", [0, 6]],
    ["ivy", "Ivy", "Ivyns", "Ivy commands Izzy from the torus. The later expedition includes Einstein, an Ivyn.", [0]],
    ["moira", "Moira", "Moirans", "Moira’s descendants can undergo profound changes. Kath’s successive names mark such changes within one life.", [4, 5]],
    ["tekla", "Tekla", "Teklans", "The Russian cosmonaut is among the eight women. The expedition member Beled is a Teklan.", [6]],
    ["julia", "Julia", "Julians", "Red attracts many Julians. The quoted account leaves some outside that bloc.", [5]],
    ["aida", "Aïda", "Aïdans", "Aïda’s choices divide her descendants into several branches. The Neoanders are one of them.", []],
    ["luisa", "Luisa", null, councilNote, []],
    ["camila", "Camila", "Camites", "Camila survives the crossing and chooses a change for her children. Memmie belongs to the line she founds.", []],
  ];
  const around = r => ring(x, y, r, r, 8).map(p => p.map(round));
  const seats = around(218), outer = around(443);
  const names = around(353).map((p, i) => i % 2 ? outer[i] : p);
  for (const [i, [id, woman, line, note, refs]] of women.entries()) {
    const [scene, extra, role] = details[id] || [null, [], note];
    card(...seats[i], 114, 58, woman, 26, line ? "gold" : "red", "round",
      claim(id, woman, scene ? scene + " · " + council : council, [...new Set([3, ...extra])], role),
      line ? {} : { weight: 3, text: "At council" });
    if (!line) continue;
    const child = line.toLowerCase().replace("ï", "i");
    const locator = "Part Three · " + line + " and their founder";
    card(...names[i], 107, 52, line, 24, "blue", "plain", claim(child, line, locator, [2, ...refs], note));
    link(id, child, "blue", claim(id + "-line", woman + " and the " + line, locator, [2, 3],
      "The " + line + " trace their line back to " + woman + ". The intervening generations span five millennia."));
  }
  text(x, 896, "The spokes follow maternal descent", 23, "caption", "blue");

  rule([[870, 63], [870, 903]], "gold", 1.4, "double");
  const mid = 1120;
  text(mid, 245, "Survivors on Earth", 32);
  text(mid, 281, "Two histories reach the expedition", 19, "caption");

  // Rock strata and a submerged hull distinguish the refuges even in Ink.
  const shaft = 1000, sea = 1240;
  for (let i = 0; i < 4; i++) {
    const h = 334 + i * 15;
    rule([[914, h + 2], [968, h - 9], [987, h]], "gold", 2);
    rule([[1013, h], [1045, h + 4], [1086, h - 6]], "gold", 2);
  }
  rule([[987, 314], [987, 390], [1054, 390]], "gold", 3);
  rule([[1013, 314], [1013, 374], [1054, 374]], "gold", 3);
  for (let i = 0; i < 5; i++) rule([[997, 326 + 12 * i], [1003, 326 + 12 * i]], "gold", 1.4);
  for (let i = 0; i < 2; i++) {
    rule(Array.from({ length: 61 }, (_, j) => [sea - 90 + 3 * j, 322 + i * 11 + Math.sin(j * Math.PI / 6) * 4]), "teal", 1.6);
  }
  const hull = arc(sea, 376, 58, 14, 0, 360, 44).map(p => p.map(round));
  spec.push({ mark: "shape", points: hull, fill: "teal", tint: "teal", weight: 2 });
  rule([[1224, 362], [1229, 354], [1248, 354], [1249, 362]], "teal", 2);
  rule([[1184, 374], [1170, 364], [1170, 388], [1184, 378]], "teal", 2);
  rule([[1243, 354], [1243, 346], [1250, 346]], "teal", 1.6);
  card(shaft, 432, 202, 58, "Rufus’s people", 23, "gold", "plain",
    claim("mine", "Rufus’s people", landfall, [1, 6],
      "Dinah’s father and his mining community find shelter underground. The expedition learns what became of them when it meets their descendants."));
  card(sea, 432, 205, 58, "Submarine crews", 23, "teal", "plain",
    claim("submarine", "Survival at sea", beach + " · the maritime history", [1, 2, 6],
      "The maritime community lives through the catastrophe beneath the water. The story of this refuge reaches the expedition by way of a Digger."));

  function contact(x, y, label, report, evidence) {
    spec.push({ mark: "dot", at: [x, y], r: 12, shape: report ? "ring" : "circle",
      label, side: "below", tint: x === shaft ? "gold" : "teal", size: 21, ...evidence });
  }
  rule([[shaft, 463], [shaft, 493]], "gold", 1.5);
  rule([[sea, 463], [sea, 493]], "teal", 1.5);
  contact(shaft, 509, "Diggers inland", false, claim("diggers", "The Diggers", landfall, [6],
    "As the travellers return from the buried truck, armed Diggers confront them. The party learns of the Pingers only after this encounter."));
  card(shaft, 622, 178, 75, "Doc and Memmie", 19, "gold", "plain",
    claim("burial", "Buried together", "Part Three · p. 754", [5], "The quoted passage gives the Diggers the task of burying Doc and Memmie together where they fell."),
    { text: "The Diggers bury them" });
  contact(sea, 509, "Donno names Pingers", true, claim("donno", "Donno names the Pingers", sonars, [5],
    "Donno mentions the Pingers. He calls for Sonar Taxlaw, a member of his own community."));
  contact(sea, 598, "Sonar tells their story", true, claim("sonar", "Sonar’s account", beach + " · the three deluges", [6],
    "The chapter guide credits Sonar with the history of survival at sea. She speaks before the encounter on the beach."));
  contact(sea, 687, "Pingers at the coast", false, claim("pingers", "The Pingers", beach + " · Cal’s photograph", [6],
    "The chapter guide describes the Pingers emerging to inspect the photograph. Ty talks to one and Sonar embraces another."));
  spec.push({ mark: "key", at: [909, 682], items: [{ shape: "ring", text: "Report" }, { shape: "circle", text: "Meeting" }], size: 18 });
  card(mid, 846, 401, 88, "Thirteen representatives", 29, "red", "round",
    claim("proposal", "Ty’s proposal", future, [6], proposal), { text: "Ty’s proposal in the epilogue", line: "dashed", weight: 1.9 });

  write({
    id: companion + "-council", name: "Luisa’s seat",
    note: "Count eight women around the table, then follow the seven spokes. Luisa has a seat and no maternal line. On Earth the expedition meets Diggers inland, hears about Pingers twice and meets them at the coast. Ty’s proposal would give both communities a voice.",
    limits: "The quoted passage supplies the eight names. The seating order is imaginary. Each spoke stands for collective descent across five millennia. The plot summary supplies the family names. The chapter guide describes the Great Chain, the maritime history, the meeting at the coast and Ty’s proposal.",
    geography: { chart: "diagram", archetype: "board", cartouche: [mid, 113], subtitle: "Who counts after the Hard Rain?", spec },
  });
}

seats();
