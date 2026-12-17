// Run from the repository root. An optional argument replaces the data directory.
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { box, ring, times, ribbon, turned, smooth, round } = require("../kit/shapes");

const group = "children-of-time";
const output = path.resolve(process.argv[2] || path.join(__dirname, "../../data"));
const titles = ["Children of Time", "Children of Ruin", "Children of Memory", "Children of Strife", "Marduk’s Long War"];
const limits = [
  "Kern’s forecast concerns the monkeys alone. The preface to Children of Memory confirms the second infection. Whether the humans consented remains open.",
  "The preface to Children of Memory confirms the spread to Damascus. Only Tchaikovsky’s recap puts the crossing after Senkovi’s death.",
  "The opening fixes the toast before arrival. The crash and the explanation of Liff’s origin come from Tchaikovsky’s recap, which compresses that interval.",
  "Orbit’s excerpt covers the door and Pil’s displays. The ark’s arrival and evacuation follow a secondary account. The publisher’s synopsis leaves the missing crew’s fate open.",
  "Tchaikovsky cut these scenes from Children of Strife and published them separately. Generation numbers belong to the deleted chapter. Giorg gives no date for the lifting of the ban."
];
const urls = [
  "https://bingebooks.com/book/children-of-time",
  "https://bingebooks.com/book/children-of-ruin",
  "https://bingebooks.com/book/children-of-memory",
  "https://www.panmacmillan.com/blogs/science-fiction-and-fantasy/children-of-time-recap",
  "https://www.hachettebookgroup.com/orbit-books/excerpt-children-of-strife-by-adrian-tchaikovsky/",
  "https://www.supersummary.com/children-of-strife/summary/",
  "https://adriantchaikovsky.com/marduk_long_war.html",
  "https://www.panmacmillan.com/authors/adrian-tchaikovsky/children-of-strife/9781035057788"
];
const [time, ruin, memory, recap, strife, guide, war, synopsis] = urls.keys();
const codes = ["time", "ruin", "memory", "strife", "war"];
const seq = [
  [
    ["forecast", 1, "Kern’s forecast", "Opening · Brin 2, Sentry Pod", [time], "Kern counts on the biotechs’ estimate of thirty or forty monkey generations before contact. It depends on their safe arrival."],
    ["barrel", 2, "The Barrel burns", "Opening · Kern watches the Barrel", [time], "The blast at Brin 2 has thrown the Barrel off course. Its passengers die in the atmosphere.", "death"],
    ["flask", 2, "The Flask survives", "Opening · Kern locates the Flask", [time], "The smaller canister takes a gentler path. Its virus reaches the surface where the monkeys should have landed.", "divergence"],
    ["portiids", 3, "Portiid generations", "Memory · preface, Kern’s World", [memory], "The virus works on invertebrates. Generations of jumping spiders build a society that uses ant colonies for computation."],
    ["waking", 3, "Waking on Gilgamesh", "Recap · Time, Mason and Lain", [recap], "While Portiids develop on the planet, Mason and Lain wake from cold sleep again and again to a changing society aboard the ark."],
    ["ark", 4, "The ark arrives", "Memory · preface, Gilgamesh", [memory], "The charts led the humans to a habitable world. The Portiids already have a claim to it.", "convergence"],
    ["empathy", 5, "Humans see equals", "Memory · preface, infection aboard Gilgamesh", [memory], "The Portiids give the humans a version of the same virus. The newcomers can now recognise other minds in spider bodies. Their consent remains uncertain.", "revelation"]
  ],
  [
    ["survey", 1, "Nod on screen", "Opening · Aegean, Baltiel’s presentation", [ruin], "Baltiel plays footage of living creatures to the people under orders to replace this world’s ecology.", "discovery"],
    ["projects", 2, "Two projects", "Memory · preface, Senkovi and Lante", [memory], "Lante goes to Nod. Senkovi uses the virus to develop an octopus civilisation on Damascus.", "divergence"],
    ["hosts", 3, "A host remembered", "Memory · preface, Lante’s party", [memory], "The Nodan organism can store experience in its cells. It takes on the people it consumes."],
    ["silence", 4, "Radio silence", "Recap · Ruin, Senkovi in orbit", [recap], "Senkovi cuts communications with Nod. He spends the rest of his life with the octopuses above Damascus."],
    ["crossing", 5, "Life crosses over", "Memory · preface, Damascus · Recap, Ruin", [memory, recap], "The Nodan organism reaches Damascus. The octopuses survive in orbit. Only Tchaikovsky’s recap places the crossing after Senkovi’s death.", "convergence"],
    ["visitors", 6, "The old signals", "Recap · Ruin, human and Portiid expedition", [recap], "Radio traces bring a much later expedition into contact with both peoples."],
    ["curiosity", 7, "Kern’s appeal", "Memory · preface, the uploaded Kern", [memory], "The ship carries an instance of Kern. She persuades the organism that it will have more to discover if it leaves other minds independent.", "revelation"]
  ],
  [
    ["toast", 1, "A toast to Imir", "Opening · Holt remembers the naming", [memory], "Holt names the distant planet over drinks in Command. The crew return to their beds for the last stretch of the flight."],
    ["orbit", 2, "Enkidu in orbit", "Opening · Olf’s damage report", [memory], "Centuries have passed since the toast. For Holt they have taken barely a moment. Despite the damage the ship reaches stable orbit."],
    ["liff", 4, "Liff keeps returning", "Recap · Memory, Miranda’s repeated visits", [recap], "The recap first presents Holt’s village as a settlement in decline. Miranda encounters Liff at different stages in its history. How many times remains open."],
    ["corvids", 5, "The corvids’ clue", "Recap · Memory, Gothi and Gethli", [recap], "With the corvids’ help Miranda recognises a machine rehearsing possible histories. For now a lost colony still seems possible.", "discovery"],
    ["escape", 6, "Liff helps Miranda", "Recap · Memory, final paragraph", [recap], "Liff helps Miranda escape. The girl has lived only in the machine’s imagined village.", "revelation"],
    ["crash", 3, "The shuttles crash", "Recap · Memory, correction after the escape", [recap], "Only after her release does Miranda learn what happened before any village could be founded. The machine drew possible lives from the passengers’ minds.", "death"]
  ],
  [
    ["ring", 3, "Kott hurries round", "Pantheon of Five §1.1 · communications", [strife], "Hartmand has turned off his communications. Kott has to take her news round the ring of the Pancreator on foot."],
    ["domus", 4, "Domus speaks", "Pantheon of Five §1.1 · underseer", [strife], "At the soundproof door Domus tells Kott that Hartmand is in conference with Dorcheson."],
    ["door", 5, "Kott hears a row", "Pantheon of Five §1.1 · the door opens", [strife], "The door opens on a quarrel already in progress. Its opening dates Kott’s first hearing of the argument. We cannot date its beginning.", "discovery"],
    ["soil", 1, "The soil forecast", "Pantheon of Five §1.2 · the paper", [strife], "The original scheme calls for microbes to change together as they transform the soil. Each generation should improve conditions for the next."],
    ["displays", 2, "Pil’s displays", "Pantheon of Five §1.3 · mission hub", [strife], "Local variants compete and mutate again in the next generation. Kott saw this before she rushed to Hartmand. The reader sees it after the door has opened.", "revelation"],
    ["descent", 6, "The ark empties", "SuperSummary · Second Age, evacuation", [guide], "In the plot guide, the Beanstalk invades the ark Marduk. Cosimir sends the settlers down to Hartland, the planet they will also call Marduk."],
    ["missing", 7, "Alis wakes", "Publisher’s synopsis · missing companions", [synopsis], "Alis wakes with Cato and the ship’s intelligence. Their search lies ahead. The synopsis leaves the other crew members’ fate open."]
  ],
  [
    ["graves", 1, "Markers dislodged", "Generations 0–1 · Cosimir remembers burial", [war], "Acceptance chose burial to break with the mass cremations on Earth. Flowers and fungi pushed the markers out of place."],
    ["pyre", 2, "Bartilow’s pyre", "Generations 0–1 · the funeral", [war], "The mourners burn plants with the archivist. To Cosimir the flowers thrown onto the flames are a challenge to the world."],
    ["harvest", 3, "A better harvest", "Generation 2 · Dialine and Jesper", [war], "Dialine wonders if River Fork’s offerings account for its better crops. The comparison leaves cause and effect uncertain."],
    ["ranger", 4, "Nico downstream", "Generation 4 · opening", [war], "Nico Aramantis has walked for three days from Acceptance. He is off the roads on River Fork land."],
    ["allies", 5, "An uneasy alliance", "Generation 7 · River Hook Temple", [war], "Acceptance and Dragon Hill join forces against River Hook Temple. The alliance will prove temporary."],
    ["tribute", 7, "Giorg sets out", "Generation 11 · leaving Dragon Hill", [war], "Dragon Hill places the burden of tribute on the old. Its former Deputy has grown up knowing that this last service will be expected of him."],
    ["ban", 6, "The ban recalled", "Generation 11 · the Nights of Troubles", [war], "Giorg remembers that Dragon Hill once forbade offerings. His account places the ban before the Nights of Troubles but leaves its reversal undated."],
    ["stones", 8, "Five stones", "Generation 11 · the circle and Bartilio’s return", [war], "Giorg declares himself the sacrifice. He kills the creature that kills him. Bartilio sees him die and turns back towards Dragon Hill.", "death"]
  ]
];
// The evidence register is shared. References in each emitted book are local.
const evidence = Object.fromEntries(seq.flatMap((rows, i) => rows.map(([id, t, name, locator, refs, note, kind]) =>
  [id, { id, name, t, locator, refs, note, kind, books: [titles[i]] }])));
const union = rows => [...new Set(rows.flatMap(row => row.refs))].sort((a, b) => a - b);
const cite = id => {
  const { name, note, locator, books, refs } = evidence[id];
  return { id, name, note, locator, books, refs };
};
function volume(i, routes) {
  const refs = routes.length ? union(routes) : union(seq[i].map(([id]) => evidence[id]));
  const local = item => ({ ...item, refs: item.refs.map(n => refs.indexOf(n)) });
  return { title: titles[i], limits: limits[i], sources: refs.map(n => urls[n]), routes: routes.map(r => ({
    ...local(r), ...(r.visits && { visits: r.visits.map(local) })
  })) };
}
function save(sheet, anchors) {
  const { spec, dir } = writeSheet(path.join(output, sheet.id), {
    title: titles[0], companion: group, author: "Adrian Tchaikovsky", category: "Science fiction",
    preview: [0, 0, 1400, 960], layout: "dense", sources: urls, ...sheet
  });
  // The kit validates concrete coordinates. Restore named vertices for future moves.
  if (anchors) {
    const names = new Map(Object.entries(anchors).map(([name, xy]) => [xy, name]));
    const at = xy => names.get(xy) || xy;
    const { core, orbits, bodies, lanes } = sheet.geography;
    writeJSON(spec, { ...require(spec), anchors });
    writeJSON(path.join(dir, "geography.json"), {
      ...sheet.geography, note: sheet.note, sources: sheet.sources || urls, core: at(core),
      orbits: orbits.map(o => ({ ...o, center: at(o.center) })),
      bodies: bodies.map(b => ({ ...b, at: at(b.at) })),
      lanes: lanes.map(l => ({ ...l, points: l.points.map(at) }))
    });
    const settlements = Object.fromEntries(Object.entries(sheet.places.settlements).map(([key, s]) =>
      [key, { ...s, at: at(s.at) }]));
    writeJSON(path.join(dir, "places.json"), { ...sheet.places, settlements });
  }
  const { bytes, limit } = weigh(spec);
  if (bytes > limit) throw Error(sheet.id + " exceeds plate allowance");
  console.log(sheet.id, bytes, "of", limit);
}

function arrivals() {
  const anchors = {
    sol: [115, 188], earth: [205, 188], kern: [411, 414], brin: [411, 193], flare: [248, 324],
    nod: [821, 183], aegean: [708, 183], damascus: [1159, 273],
    toast: [96, 543], orbit: [160, 770], imir: [342, 770],
    hartland: [866, 659], ark: [694, 659], stalk: [1008, 589],
    acceptance: [1115, 698], fork: [1288, 698], hill: [1115, 825], stones: [1288, 825]
  };
  const a = anchors, settlements = {}, bodies = [], lanes = [], passages = [];
  const stop = (name, at, offset, major = true) => settlements[name] = { at, offset, major };
  function planet(name, at, r, tint) {
    bodies.push({ name, at, r, tint, kind: "terrestrial" });
    stop(name, at, [0, r + 24]);
  }
  bodies.push({ name: "Sol", at: a.sol, r: 22, kind: "star" });
  planet("Earth", a.earth, 39, "#619fbe");
  planet("Kern’s World", a.kern, 129, "#619858");
  planet("Nod", a.nod, 65, "#ba935b");
  planet("Damascus", a.damascus, 101, "#3972ba");
  planet("Imir", a.imir, 87, "#b98164");
  planet("Hartland", a.hartland, 102, "#70874c");
  stop("Brin 2", a.brin, [0, -19]);
  stop("Barrel burns", a.flare, [-14, 4], false);
  stop("Aegean", a.aegean, [-12, 4]);
  stop("Enkidu", a.toast, [0, -18]);
  stop("Imir orbit", a.orbit, [-12, 4], false);
  stop("Marduk · ark", a.ark, [-14, 4]);
  stop("Beanstalk", a.stalk, [14, 4]);
  stop("Acceptance", a.acceptance, [0, 25]);
  stop("River Fork land", a.fork, [0, 25]);
  stop("Dragon Hill", a.hill, [0, 25]);
  stop("Five stones", a.stones, [0, 25]);
  function leg(from, to, via, mode = "starship") {
    passages.push({ from, to, via, directed: true, mode });
    lanes.push({ kind: "hyperlane", minZoom: 1, points: [settlements[from].at, ...via, settlements[to].at] });
  }
  leg("Brin 2", "Barrel burns", [[322, 231]]);
  leg("Brin 2", "Kern’s World", [[516, 226], [555, 291]]);
  leg("Earth", "Kern’s World", [[241, 236], [344, 265]]);
  leg("Aegean", "Nod", [[736, 148]]);
  leg("Nod", "Damascus", [[966, 159], [1064, 182]]);
  leg("Enkidu", "Imir orbit", [[103, 676]]);
  leg("Imir orbit", "Imir", [[238, 820]]);
  leg("Marduk · ark", "Beanstalk", [[760, 559], [846, 535], [953, 549]]);
  leg("Marduk · ark", "Hartland", [[768, 682]]);
  leg("Acceptance", "River Fork land", [[1180, 672]], "land");
  leg("Dragon Hill", "Five stones", [[1188, 793]], "land");

  function trip(key, name, note, ...stops) {
    const visits = stops.map(([place, id, override = {}, item, scene = id]) => {
      const { name: label, locator, refs, note } = evidence[id];
      const links = override.locator ? [] : [{ label: "When we learn it", hash: "#" + group + "-timeline?event=" + id }];
      if (item) links.push({ label: "What gets through", hash: "#" + group + "-thresholds?item=" + item });
      return { id: key + "/" + scene, place, label, locator, note, refs, ...override, ...(links.length && { links }) };
    });
    return { name, major: true, stops: visits.map(v => v.place), visits, note, refs: union(visits) };
  }
  const books = [
    volume(0, [
      trip("barrel", "The Barrel", "Kern watches from the Sentry Pod. The primates’ trail ends in the atmosphere.",
        ["Brin 2", "forecast"], ["Barrel burns", "barrel", {}, "barrel"]),
      trip("flask", "The Flask", "The second container carries the virus that will change generations of spiders.",
        ["Brin 2", "forecast", { label: "A companion cargo", note: "Kern intended the Flask to accelerate the development of the passengers in the Barrel." }],
        ["Kern’s World", "flask", {}, "flask"]),
      trip("gilgamesh", "Gilgamesh", "The ark follows old charts from Earth. Its passengers become the next recipients of the virus.",
        ["Earth", "waking", { label: "Old charts", locator: "Recap · opening and Time, the ark voyage", note: "The last humans inherit charts made by the terraformers. Mason and Lain wake intermittently during the voyage." }],
        ["Kern’s World", "empathy", {}, "empathy"])
    ]),
    volume(1, [
      trip("scout", "Baltiel’s scout", "From orbit the crew see what their mission would destroy.",
        ["Aegean", "survey", { label: "In orbit", locator: "Opening · Tess 834h", note: "Baltiel and Senkovi prepare the scout before waking their colleagues." }],
        ["Nod", "survey", { label: "The drone footage", locator: "Opening · Baltiel’s presentation", refs: [ruin], note: "On the screens a flying creature and floating nodules suggest a possible life cycle to Baltiel. He cannot prove a connection." }, null, "drone"]),
      trip("organism", "The Nodan organism", "The crossing follows the end of radio contact. The trail belongs to the organism carrying its hosts’ memories.",
        ["Nod", "hosts", {}, "hosts"], ["Damascus", "crossing", {}, "crossing"])
    ]),
    volume(2, [
      trip("enkidu", "Enkidu", "The crew name their destination before the final stretch of cold sleep.",
        ["Enkidu", "toast"], ["Imir orbit", "orbit"]),
      trip("shuttles", "The shuttles", "Tchaikovsky’s closing correction gives the descent a very different end from the one first reported.",
        ["Imir orbit", "orbit"], ["Imir", "crash", {}, "crash"])
    ]),
    volume(3, [
      trip("hieron", "Hieron’s party", "According to the plot guide, the inspection reveals the old Pancreator inside the living structure.",
        ["Marduk · ark", "descent", { label: "The ark approaches", locator: "SuperSummary · Second Age, arrival", note: "The crew of Marduk find a living structure in orbit over their destination." }],
        ["Beanstalk", "door", { label: "The old vessel", locator: "SuperSummary · Second Age, Hieron enters the Kernel", note: "Hieron’s party find the Pancreator engulfed by the growth. This was the ship where Kott had to go in person to reach Hartmand.", refs: [strife, guide] }, "door"]),
      trip("settlers", "Cosimir’s settlers", "The ark and the world below it will share a name. The guide describes the settlers’ evacuation.",
        ["Marduk · ark", "descent"], ["Hartland", "descent", { label: "A second Marduk", locator: "SuperSummary · Second and Third Ages, the settlers’ name", refs: [guide], note: "The settlers come to call the world Marduk. This name once belonged to their ark." }, null, "name"])
    ]),
    volume(4, [
      trip("nico", "Nico Aramantis", "Generation 4 in the deleted chapter. The ranger is downstream after three days on foot. No distance is given.",
        ["Acceptance", "ranger", { label: "The point of departure", note: "Nico measures his walk from Acceptance, the town where Cosimir defied the wilds." }],
        ["River Fork land", "ranger", { label: "Downstream", locator: "Generation 4 · ranger on foot", note: "Nico is already on River Fork land, away from the roads. River Hook Temple belongs to a later scene." }, null, "downstream"]),
      trip("giorg", "Giorg Balaksy", "Generation 11 in the deleted chapter. Dragon Hill sends its former Deputy out as tribute.",
        ["Dragon Hill", "tribute", {}, "tribute"], ["Five stones", "stones"])
    ])
  ];
  const orbit = (center, rx, ry, name) => ({ center, rx, ry, name });
  save({
    id: group, name: "Who reaches the surface?", books, passages,
    note: "Four destinations and a separate pair of walks. The arcs show arrivals, including the Barrel’s failed descent. Sizes, colours, courses and positions are schematic. The Nodan organism crosses after radio silence. No trail leads to Liff’s village. The walks at lower right belong only to the deleted chapter, at a separate scale.",
    sources: urls.slice(0, 7),
    geography: {
      chart: "stars", core: a.sol, arms: [], allEstimated: true, lanes, bodies,
      orbits: [
        orbit(a.sol, 90, 69, "Earth"), orbit(a.kern, 248, 221, "Brin 2"),
        orbit(a.nod, 113, 89, "Aegean"), orbit(a.damascus, 180, 141, "Octopus refuge"),
        orbit(a.imir, 182, 121, "Enkidu"), orbit(a.hartland, 172, 124, "Marduk")
      ]
    },
    places: {
      settlements,
      titles: {
        "Two descents": [465, 84, 0, 25, "region"],
        "Only the virus lands": [465, 118, 0, 19, "chamber"],
        "Portiids change the humans": [411, 607, 0, 17, "chamber"],
        "After the silence": [1092, 65, 0, 23, "region"],
        "The organism crosses": [1092, 102, 0, 19, "chamber"],
        "Octopuses survive in orbit": [1159, 455, 0, 17, "chamber"],
        "No colony": [567, 770, 0, 20, "region"],
        "The shuttles crash": [567, 800, 0, 16, "chamber"],
        "The ark’s namesake": [839, 865, 0, 21, "region"],
        "Settlers call it Marduk": [839, 899, 0, 18, "chamber"],
        "Deleted chapter": [1203, 582, 0, 18, "region"],
        "On foot · separate scale": [1203, 613, 0, 16, "chamber"],
        "Nico · Generation 4": [1201, 653, 0, 16, "chamber"],
        "Giorg · Generation 11": [1201, 778, 0, 16, "chamber"]
      },
      regions: {
        "The two descents": [35, 38, 667, 615], "Nod and Damascus": [608, 25, 765, 451],
        "Imir": [36, 501, 615, 425], "Hartland and its orbit": [558, 474, 535, 453],
        "On foot · deleted chapter": [1051, 537, 327, 365]
      }
    }
  }, a);
}
arrivals();

function timeline() {
  const events = [], eras = [], segments = [], ticks = [], tracks = [], books = [];
  const tints = ["#246e64", "#964535", "#2c6388", "#7f4782", "#786226"];
  const headings = ["Two descents", "Nod and Damascus", "A village on Imir", "The Pancreator", "Deleted chapter"];
  const notes = [
    "Follow the virus from Kern’s expectation to the Portiids’ decision. The two descents occupy one interval, as do the ark voyage and the generations below.",
    "First the radios fall silent. The organism crosses before the much later visitors follow the old transmissions.",
    "Read the last point back towards the arrival. Only after Miranda escapes does the recap disclose the earlier crash.",
    "The argument is audible in §1.1. The discovery that sent Kott running waits until §1.3. The two later ages follow separately.",
    "Read the numbered generations in turn. During Giorg’s walk, his memory takes us back before the Nights of Troubles."
  ];
  let order = 0;
  seq.forEach((rows, i) => {
    const id = codes[i], t0 = order, t1 = order + rows.length;
    segments.push({ id, t0, t1, weight: rows.length, breakAfter: i < seq.length - 1 });
    eras.push({ id, label: titles[i], segment: id, t0, t1, kind: "era" });
    ticks.push({ t: (t0 + t1) / 2, segment: id, label: headings[i], major: true });
    tracks.push({ id, label: titles[i], tint: tints[i], kind: "thread", books: [titles[i]] });
    const last = Math.max(...rows.map(r => r[1]));
    for (const [key] of rows) {
      const e = evidence[key];
      // Fit the ordinal range of each independent narrative to the same height.
      events.push({
        ...e, t: (e.t - 1) / (last - 1), segment: "local", date: e.locator.split(" · ")[0].replace("Pantheon of Five ", "").replace("Memory", "Preface"),
        order: t0 + 1 + (order - t0) * (rows.length - 2) / (rows.length - 1),
        readingOrder: ++order, orderSegment: id, track: id,
        major: ["empathy", "crossing", "crash", "displays", "tribute"].includes(key)
      });
    }
    books.push(volume(i, [{ name: headings[i], note: notes[i], major: true,
      stops: rows.map(([k]) => evidence[k].name), refs: union(rows.map(([k]) => evidence[k])) }]));
  });
  function link(from, to, kind, label, note) {
    const a = evidence[from], b = evidence[to];
    return { from, to, kind, label, note, books: a.books, locator: a.locator + " · " + b.locator, refs: union([a, b]) };
  }
  const links = [
    link("flask", "empathy", "causal", "A second use", "The Portiids adapt the virus that reached them and pass it to the newcomers."),
    link("hosts", "crossing", "world-hop", "From Nod", "The colonial organism carries experience across the gap that Senkovi has closed to radio traffic."),
    link("toast", "orbit", "hibernation", "Cold sleep", "Centuries separate the two scenes that feel adjacent to Holt."),
    link("escape", "crash", "retrograde", "Earlier disaster", "A last correction overturns both the apparent founding and the apparent loss of Holt’s settlement."),
    link("door", "displays", "retrograde", "Before the door", "The view returns to the mission hub shortly before Kott’s visit."),
    link("tribute", "ban", "retrograde", "Remembered law", "On his last walk Giorg thinks of the time when the town prohibited offerings.")
  ];
  save({
    id: group + "-timeline", name: "What we learn late", books,
    note: "Read each column from left to right. Height shows earlier and later scenes within that account. Look for the drop from Miranda’s escape to the crash, then the turn back from Hartmand’s door. Across a double bar the curve resets for another account.",
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Scene order within each account", cartouche: [700, 36],
      chronology: {
        basis: "Read the openings with Tchaikovsky’s recap and the preface to Children of Memory. The toast comes before Enkidu’s arrival. In Strife the display in §1.3 precedes the door in §1.1. The deleted chapter follows its own numbered generations.",
        uncertainty: "Height compares the order of selected scenes within each column. The heights start afresh for every work. Matching heights across books imply no common date. The last word on the shuttles comes from the recap.",
        travel: "The downward turns follow disclosure. Compare the toast on Enkidu with the damage report centuries later. Holt experiences barely a moment between them.",
        refs: [...urls.keys()]
      },
      warp: {
        mode: "narrative", readingScale: { unit: "scene", segments, breakGap: 15 },
        storyScale: { unit: "sequence", segments: [{ id: "local", t0: -0.08, t1: 1.08 }] },
        storyLabel: "Within each account",
        storyTicks: [{ t: 0, label: "Earlier", major: true }, { t: 1, label: "Later", major: true }]
      },
      axis: { ticks, label: "Order of disclosure" }, eras, tracks, events, links
    }
  });
}
timeline();

function thresholds() {
  const spec = [], emit = m => spec.push(m);
  const volumeMark = (i, m) => emit({ ...m, books: [titles[i]] });
  const text = (i, x, y, words, size, style = "label", tint = "ink") =>
    volumeMark(i, { mark: "text", at: [x, y], text: words, size, style, tint });
  function card(id, title, detail, x, y, w, tint, style = {}) {
    emit({ mark: "card", ...cite(id), title, text: detail, box: [x - w / 2, y - 29, w, 58],
      size: 19, tint, ...style });
  }
  function link(from, to, name, note, tint, style = {}) {
    const a = evidence[from], b = evidence[to];
    emit({ mark: "link", from, to, arrow: "end", weight: 2.2, tint, id: from + "-" + to,
      locator: a.locator + " · " + b.locator, refs: union([a, b]), books: a.books, name, note, ...style });
  }
  function shape(i, points, tint, fill, weight = 1.3) {
    volumeMark(i, { mark: "shape", points: [...points, points[0]].map(p => p.map(round)), tint, fill, weight });
  }
  const rule = (points, weight = 0.7, tint = "ink", line = "solid") => emit({ mark: "rule", points, weight, tint, line });
  const caption = (i, x, y, words) => text(i, x, y, words, 17, "caption");

  // The spider sits between the two uses of the same virus. Legs are paired
  // around the thorax. The first pair reaches forward, the last pair back.
  function spider(cx, cy) {
    const draw = (pts, tint = "ink", fill = "teal", weight = 1.7) =>
      shape(0, pts.map(([x, y]) => [cx + x, cy + y]), tint, fill, weight);
    const legs = [
      [[28, 24], [80, 51], [93, 94], [66, 119], [48, 124]],
      [[32, 14], [89, 9], [129, 46], [135, 91], [150, 101]],
      [[28, 0], [85, -43], [143, -38], [164, -7], [182, 1]],
      [[24, -10], [52, -82], [102, -109], [144, -107], [170, -119]]
    ];
    for (const sign of [-1, 1]) {
      for (const limb of legs) {
        const points = limb.map(([x, y]) => [sign * x, y]);
        for (let j = 0; j < 4; j++) {
          const width = [20, 15, 10, 5, 1];
          draw(ribbon(points.slice(j, j + 2), width[j], width[j + 1]), "ink", j % 2 ? "gold" : "teal", 2);
          if (j) draw(ring(...points[j], width[j] * 0.56), "ink", "paper", 2);
        }
      }
      draw(ribbon([[sign * 22, 36], [sign * 31, 60], [sign * 21, 74]], 13, 5), "ink", "gold");
    }
    draw(smooth([[-30,-14],[-44,-56],[-24,-106],[0,-117],[24,-106],[44,-56],[30,-14],[0,2]], 8, true), "ink", "teal", 3);
    for (const y of [-92, -69, -46]) {
      const w = y === -92 ? 25 : 36;
      draw([[0,y+4],[-w,y-4],[-w+4,y+4],[0,y+14],[w-4,y+4],[w,y-4]], "teal", "gold", 1.8);
    }
    draw(smooth([[-44,2],[-26,-20],[26,-20],[44,2],[45,34],[30,50],[-30,50],[-45,34]], 7, true), "ink", "teal", 3);
    for (const x of [-32, -12, 12, 32]) {
      const r = Math.abs(x) > 20 ? 6 : 11;
      draw(ring(x, 32, r, r, 18), "ink", "paper", 2);
      draw(ring(x, 33, r * 0.45), "ink", "ink", 2.6);
    }
  }
  spider(688, 168);
  const burst = times(24, i => {
    const r = i % 2 ? 11 : i % 3 ? 21 : 32;
    return [449 + r * Math.cos(i * Math.PI / 12), 237 + r * Math.sin(i * Math.PI / 12)];
  });
  shape(0, burst, "red", "orange", 2);
  text(0, 1114, 78, "Children of Time", 18, "heading", "teal");
  text(0, 1114, 128, "The second infection", 34);
  caption(0, 1114, 161, "Who chose it?");
  card("forecast", "Kern expects monkeys", "Contact in 30 or 40 generations", 146, 238, 209, "gold", { line: "dashed" });
  card("barrel", "The Barrel", "Monkeys burn", 353, 238, 110, "red", { shape: "plain" });
  card("flask", "The Flask lands", "Its virus survives", 276, 353, 203, "teal", { weight: 2.5, size: 22 });
  card("portiids", "The Portiids", "Generations of spiders", 688, 353, 212, "teal", { size: 23, weight: 2.5 });
  card("ark", "Gilgamesh arrives", "An inhabited world", 1114, 238, 207, "ink", { shape: "plain", size: 21 });
  card("empathy", "Humans see other minds", "Consent remains uncertain", 1114, 353, 297, "teal", { size: 24, weight: 2.8 });
  link("forecast", "barrel", "Kern’s intended pupils", "The burning Barrel ends Kern’s hopes of speaking to the descendants of the monkeys.", "red", { line: "dashed" });
  link("flask", "portiids", "A new recipient", "Portiids are among the invertebrates changed by the virus that came down without the monkeys.", "teal", { label: "uplift", weight: 4, size: 18 });
  link("portiids", "empathy", "The second infection", "The humans supplied the original virus. This time the spiders decide who receives it.", "teal", { label: "empathy", weight: 4, size: 18 });
  link("ark", "empathy", "Two claims", "The confrontation with the ark leads to an intervention on the newcomers themselves.", "ink");

  // At Damascus the signal stops short while the organism makes the crossing.
  rule([[49,414],[1351,414]]);
  text(1, 338, 454, "Children of Ruin", 16, "heading", "blue");
  card("survey", "Nod", "A living world", 129, 509, 150, "blue", { shape: "plain", size: 22 });
  card("silence", "Senkovi", "Cuts radio contact", 543, 509, 162, "blue", { shape: "plain", size: 21 });
  link("survey", "silence", "Radio contact ends", "The old expedition splits its work between two worlds. Senkovi cuts the connection to Nod.", "blue", { line: "dotted", arrow: "none", label: "silence", size: 17 });
  card("hosts", "The organism", "Keeps its hosts’ memories", 138, 597, 183, "blue");
  card("crossing", "Damascus", "Octopuses survive in orbit", 543, 597, 191, "blue", { weight: 2.2 });
  link("hosts", "crossing", "The silent crossing", "Life reaches Damascus even when radio traffic has ceased. This gives us no route for Baltiel’s crew.", "blue", { label: "crosses anyway", size: 16, weight: 3.4 });
  card("curiosity", "Later, Kern appeals to its curiosity", "Aboard a visiting ship", 343, 662, 441, "blue", { shape: "plain" });

  // The village belongs only to the broken line of possible histories.
  rule([[679,437],[679,680]], 0.6);
  text(2, 1017, 454, "Children of Memory", 16, "heading", "violet");
  card("orbit", "Enkidu", "Reaches orbit", 786, 519, 147, "ink", { shape: "plain", size: 22 });
  card("crash", "The shuttles crash", "No village on Imir", 1237, 519, 219, "red", { weight: 2 });
  link("orbit", "crash", "The passengers’ fate", "Arrival in orbit leaves open the possibility of colonisation until the recap’s last correction.", "ink", { label: "actual descent", size: 16 });
  card("liff", "Liff keeps returning", "Across repeated histories", 818, 623, 218, "violet", { line: "dashed" });
  card("escape", "Miranda escapes", "Liff helps her", 1237, 623, 219, "violet", { weight: 2 });
  link("liff", "escape", "A child with no original", "The machine’s possible histories give Liff a childhood. Miranda owes her release in part to this child.", "violet", { line: "dashed", label: "possible lives", size: 16 });
  caption(2, 1032, 681, "The machine gave Liff her only childhood.");

  // Kott moves up to the door. Read the sections back down to her discovery.
  rule([[49,700],[1351,700]]);
  text(3, 375, 740, "Children of Strife", 16, "heading", "orange");
  card("domus", "§1.1 · Domus", "A conference", 139, 800, 172, "orange", { shape: "plain" });
  card("door", "Kott hears a row", "Already in progress", 535, 800, 224, "orange", { weight: 2.1 });
  link("domus", "door", "The soundproof door", "Only when the door opens can Kott hear what Domus has called a conference.", "orange", { label: "the door opens", size: 16 });
  card("displays", "§1.3 · Pil’s displays", "Local variants compete", 536, 890, 225, "orange");
  card("ring", "Kott hurries", "Hartmand is unreachable", 139, 890, 188, "orange", { shape: "plain" });
  link("displays", "ring", "Why she ran", "Kott already saw the competing variants before setting off. That discovery is withheld until §1.3.", "orange", { label: "earlier", line: "dashed", size: 16 });
  link("ring", "domus", "Around the ring", "The disabled communications mean that Kott must ask Domus for access in person.", "orange");

  // Defiance and tribute, separated by a sprig burning on the pyre.
  rule([[701,720],[701,918]], 0.6);
  text(4, 1040, 740, "Marduk’s Long War · deleted chapter", 15, "heading", "green");
  card("graves", "Acceptance", "Plants uproot markers", 837, 794, 185, "green", { shape: "plain" });
  card("pyre", "Defiance", "Flowers burn · Gen. 0–1", 837, 890, 191, "red");
  card("ban", "Dragon Hill", "Giorg recalls the ban", 1243, 794, 195, "green", { line: "dashed" });
  card("tribute", "Tribute", "The former Deputy · Gen. 11", 1243, 890, 220, "green");
  link("graves", "pyre", "Burning a piece of the world", "Acceptance’s mourners put the unruly growth itself on the pyre as a challenge.", "red");
  link("ban", "tribute", "After the Nights of Troubles", "Giorg’s final service shows how much Dragon Hill’s customs have changed. The date of the reversal remains open.", "green");
  rule([[1031,790],[1031,891]], 2, "green");
  for (let k = 0; k < 8; k++) shape(4, turned(ring(1031, 773, 6, 14), 45*k, 1031, 790), "green", "gold");
  shape(4, ring(1031,790,8), "green", "green");
  for (const sign of [-1,1]) shape(4, [[1031,855],[1031+sign*14,830],[1031+sign*49,817],[1031+sign*27,844]], "green","green");
  shape(4, smooth([[992,912],[982,874],[1006,896],[1012,857],[1031,886],[1051,847],[1056,891],[1081,877],[1070,912]], 5, true), "red", "orange", 2);
  shape(4, [[1012,913],[1007,899],[1031,906],[1044,886],[1050,912]], "orange", "gold");

  const sources = union(spec.filter(m => m.refs));
  for (const m of spec) if (m.refs) m.refs = m.refs.map(n => sources.indexOf(n));
  save({
    id: group + "-thresholds", name: "What gets through?", books: titles.map((_, i) => volume(i, [])),
    sources: sources.map(n => urls[n]),
    note: "Follow the virus along the thick arrows. A plan for monkeys ends in an intervention on humans. Below, compare what survives silence, a crash and a closed door. The last pair of rites belongs only to the deleted chapter. The spider and the burning flower are emblems.",
    geography: { chart: "diagram", archetype: "board", cartouche: [250, 103], subtitle: "Two infections and a shared world", spec }
  });
}
thresholds();
