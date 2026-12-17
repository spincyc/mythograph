// node tools/generators/dogs-of-war.js [data/<one-view>]
// Three apertures onto a command. Only the headware dial and swarm bars
// encode measured proportions. All three timelines follow selected passages.
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { arc, box, ring, round } = require("../kit/shapes");

const group = "dogs-of-war";
const dogs = {
  id: group, title: "Dogs of War", sources: ["https://www.everand.com/book/619152484/Dogs-of-War"],
  limits: "Part 1, chapters 1 and 2. Master confirms the target. The next narrator withholds a name.",
};
const bear = {
  id: group + "-bear-head", title: "Bear Head", sources: ["https://www.everand.com/book/619152565/Bear-Head"],
  limits: "Part I, chapter 1. Jimmy Marten rents headware to the city. The accompanying synopsis calls him Martin and introduces Honey without measuring her share.",
};
const bee = {
  id: group + "-bee-speaker", title: "Bee Speaker", sources: [
    "https://www.everand.com/book/871608143/Bee-Speaker", "https://adriantchaikovsky.com/dogs-of-war-series.html",
  ],
  limits: "The preview ends partway through chapter 3. Cricket and Deacon both have suspicions. Neither narrator can settle the other’s question.",
};

function print(book, sheet, routes = []) {
  const { title, limits } = book;
  const { id, sources } = sheet;
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  const { bytes, limit } = writeSheet(dir, {
    title, author: "Adrian Tchaikovsky", category: "Science fiction", companion: group,
    preview: [0, 0, 1400, 960], ...sheet, books: [{ title, limits, sources, routes }],
  });
  assert.ok(bytes < limit, id);
  console.log(id, bytes, limit);
}

const plain = { shape: "plain" };
const points = list => list.map(p => p.map(round));
function board(book) {
  const spec = [], marks = new Map();
  function add(mark, props) {
    const m = { mark, books: [book.title], ...props };
    spec.push(m);
    if (m.id) marks.set(m.id, m);
  }
  function card(id, box, title, text, size, tint, locator, note, extra = {}) {
    add("card", { id, box, title, text, size, tint, locator, note, refs: [0], ...extra });
  }
  function link(from, to, name, note, tint, extra = {}) {
    const a = marks.get(from), b = marks.get(to);
    add("link", { id: from + "-" + to, from, to, name, note, tint, weight: 3, arrow: "end",
      locator: a.locator + " · " + b.locator, refs: [...new Set([...a.refs, ...b.refs])], ...extra });
  }
  function rule(pts, tint = "ink", weight = 1.5, line = "solid") {
    add("rule", { points: points(pts), tint, weight, line });
  }
  function text(x, y, text, size, tint = "ink", style = "caption") {
    add("text", { at: [x, y], text, size, tint, style });
  }
  function shape(pts, tint, weight = 1.4, extra = {}) {
    add("shape", { points: points([...pts, pts[0]]), tint, fill: tint, weight, ...extra });
  }
  function draw(name, subtitle, note, cartouche = [700, 110]) {
    print(book, { id: book.id, name, sources: book.sources, note,
      geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec } });
  }
  return { add, card, link, rule, text, shape, draw };
}

function camp() {
  const { card, link, rule, text, shape, draw } = board(dogs);
  // Two incompatible readings of the same scene, printed in facing columns.
  text(241, 78, "Rex", 40, "red", "heading");
  text(241, 128, "What he smells", 30, "red");
  text(1159, 78, "Honey", 40, "teal", "heading");
  text(1159, 128, "What she expected", 30, "teal");
  rule([[65, 158], [417, 158]], "red", 2);
  rule([[983, 158], [1335, 158]], "teal", 2);
  card("fear", [75, 190, 332, 93], "Fear", "Rex was bred to cause it", 39, "red",
    "Chapter 1 · Rex stands up among the people", "Rex smells terror and takes it as a sign of success. His feedback chip rewards him.");
  card("resistance", [993, 190, 332, 93], "Little resistance", "The briefing promised rebel fighters", 33, "teal",
    "Chapter 1 · Honey asks where the others are", "Honey heard a promise of armed resistance. She finds too little to make sense of the briefing.");
  card("enemy", [75, 383, 332, 112], "Enemies", "Rex repeats the label", 52, "red",
    "Chapter 1 · Rex answers Honey", "Rex has already seen that most people on the road carry no gun. He repeats the category he began with.", { weight: 4 });
  card("civilians", [993, 383, 332, 112], "Civilians", "Honey questions the camp", 52, "teal",
    "Chapter 1 · Honey’s objection", "Honey asks whether the pack is in the wrong camp. The question comes while the attack continues.", { weight: 4 });
  link("fear", "enemy", "Success for Rex", "For Rex, spreading fear fulfils a purpose. His implant rewards him while the enemy label holds.", "red",
    { label: "Praise", size: 23, side: "right" });
  link("resistance", "civilians", "A failed prediction", "Honey compares what she sees against the briefing.", "teal",
    { label: "Doubt", size: 23, side: "left" });
  // Two halves of a sight. A narrow gap on each side admits the witnesses.
  for (const [start, tint] of [[100, "red"], [-80, "teal"]]) {
    for (const r of [166, 179]) for (const turn of [0, 90])
      rule(arc(700, 439, r, r, start + turn, start + turn + 70, 24), tint, r === 166 ? 4 : 1.5);
    for (const angle of [start, start + 70, start + 90, start + 160]) {
      const a = angle * Math.PI / 180;
      rule([157, 191].map(r => [700 + r * Math.cos(a), 439 + r * Math.sin(a)]), tint, 2.5);
    }
  }
  card("camp", [557, 383, 286, 112], "One camp", "Most on the road have no gun", 46, "ink",
    "Chapter 1 · People running down the road", "Rex can tell that some carry guns and most do not. He also sees larger people turn back to help smaller ones.", plain);
  link("enemy", "camp", "Rex’s judgment", "Rex calls them enemies even as he recognises their fear.", "red");
  link("civilians", "camp", "Honey’s judgment", "The same people look like civilians to Honey.", "teal");
  card("master", [75, 566, 332, 80], "Master confirms", "Dragon has killed one target", 31, "red",
    "Chapter 1 · Confirmation over the channel", "Dragon had separate orders about one person. Master cites that success to confirm the camp and orders Rex to finish.");
  link("master", "enemy", "Orders renewed", "Master answers the question of place with news of one death. His answer leaves Honey’s objection about the people intact.", "red",
    { weight: 5 });
  card("redacted", [993, 566, 332, 80], "Rex as a liability", "Chapter 2 · Speaker unnamed", 29, "violet",
    "Chapter 2 · Redacted, closing paragraphs", "Rex becomes the object of someone else’s judgment. A second voice recalls seeing him as a problem for public relations. The next heading names Hartnell only for chapter 3.", { shape: "page" });

  rule([[57, 681], [1343, 681]], "gold", 2);
  text(225, 756, "Bees reports", 26, "gold", "heading");
  text(225, 800, "Swarm integrity", 34);
  text(225, 849, "Four readings during the attack", 23);
  const bottom = 888;
  rule([[423, bottom], [991, bottom]], "gold", 1);
  const stages = ["Before the attack", "Units withdraw", "After Honey’s doubt", "A request follows"];
  [99, 81, 74, 67].forEach((n, i) => {
    const x = 483 + i * 149, h = n * 1.27;
    shape(box(x - 47, bottom - h, 94, h), "gold", 2, {
      id: "swarm-" + n, name: n + "% integrity", locator: "Chapter 1 · Bees, report " + (i + 1),
      note: stages[i] + ". Bees reports " + n + "% integrity. Her figures for venom follow a different measure.", refs: [0],
    });
    text(x, bottom - h - 15, n + "%", 32, "gold", "label");
  });
  card("hatch", [1054, 740, 265, 128], "New bodies?", "Bees asks for faster hatching", 32, "gold",
    "Chapter 1 · Bees, last integrity report", "At 67 percent Bees asks for replacements. The chapter gives no further reading or news of hatching.", { line: "dashed", weight: 2.5 });
  draw("Who is the enemy?", "Part 1 · Chapters 1 and 2",
    "Follow Rex and Honey to the people on the same road. Master’s reply rests on Dragon’s separate task. Below, the bars show the share of swarm integrity Bees reports. The open question at the right is her request for replacements.");
}

function headware() {
  const { card, link, rule, text, shape, draw } = board(bear);
  // One hundred graduations at full scale. The highlighted arc has exactly
  // the angular extent of the city's lease. No second slice for Honey.
  const x = 450, y = 428, outer = 266;
  const at = (i, radius) => {
    const a = (i / 100 - 0.25) * 2 * Math.PI;
    return [x + Math.cos(a) * radius, y + Math.sin(a) * radius];
  };
  text(x, 84, "Jimmy Marten’s headware", 30, "teal", "heading");
  shape(ring(x, y, outer, outer, 100), "ink", 1.5, { fill: "paper" });
  shape([...arc(x, y, outer, outer, -90, -90 + 17 * 3.6, 34),
    ...arc(x, y, 205, 205, -90 + 17 * 3.6, -90, 34)], "teal", 4);
  rule(arc(x, y, 205, 205, 0, 360, 100), "teal", 2);
  for (let i = 0; i < 100; i++) {
    rule([at(i, i % 5 === 0 ? 220 : 243), at(i, 260)], i < 17 ? "teal" : "ink", i % 5 === 0 ? 3 : 1.25);
  }
  for (const n of [0, 25, 50, 75]) {
    const [a, b] = at(n, 300);
    text(a, b + 7, String(n), 23, "ink", "label");
  }
  text(x, 344, "Hell City rents", 22, "teal", "heading");
  card("lease", [300, 360, 300, 121], "17%", "At the dig site", 60, "teal",
    "Part I · Chapter 1, Jimmy, the Cloud ticker", "The truck is passing the dig site when Jimmy checks how much headware the city is borrowing. He sees a small payment for lending storage and processing power.", { shape: "round", weight: 4 });
  text(x, 532, "Storage and processing", 28);
  // A speech bubble has no quantitative axis.
  text(1100, 249, "Publisher’s synopsis", 21, "violet", "heading");
  const balloon = [...arc(1100, 405, 230, 122, 133, 480, 60), [886, 555]];
  shape(balloon, "violet", 2.5, { line: "dashed" });
  card("honey", [943, 313, 314, 184], "Honey?", "A voice claims to be a bear", 45, "violet",
    "Publisher’s synopsis · The speaking data", "The synopsis calls the worker Martin. The data identifies itself as Honey, a bear and activist. The text here leaves the size of her presence and Jimmy’s consent open.", plain);
  text(1100, 482, "No share specified", 22, "violet");
  card("contact", [930, 611, 340, 91], "Desert intelligence", "Honey seeks contact", 30, "violet",
    "Publisher’s synopsis · Closing paragraphs", "The desert is the object of Honey’s interest. Her aim supplies no arrival, successful contact or location for her body.", { line: "dashed" });
  link("honey", "contact", "An intention", "Honey wants to reach another intelligence. Whether Jimmy will help is open.", "violet",
    { line: "dotted", label: "Her aim", size: 21, side: "right", labelAt: 0.72 });
  rule([[65, 756], [1335, 756]], "teal", 1.8);
  text(198, 820, "On the way home", 21, "teal", "heading");
  text(198, 866, "Chapter 1 · Jimmy", 24);
  card("scurf", [373, 792, 244, 98], "48 millibars", "The truck in the scurf fields", 30, "ink",
    "Part I · Chapter 1, the Loonie’s instruments", "Jimmy and Indra take off their helmets at the resource warning. The black-looking scurf releases oxygen. The pressure belongs to the truck’s position.");
  card("cloud", [724, 792, 244, 98], "Back online", "The dig site", 32, "teal",
    "Part I · Chapter 1, driving by the excavations", "A connection to the Cloud lets Jimmy see the city’s share. He chooses to put his headware up for rent.", { weight: 3 });
  card("home", [1075, 792, 244, 98], "Denser air", "Underground quarters", 30, "ink",
    "Part I · Chapter 1, underground arrival", "Inside the inhabited part of the city, the crew can take deep breaths. The machinery also filters dust.");
  link("scurf", "cloud", "Approaching the dig", "The pressure reading in the scurf fields comes before the Cloud connection.", "teal");
  link("cloud", "home", "Into Hell City", "The truck crosses the dig site on the way back to the underground quarters.", "teal");
  draw("Who gets a share?", "Chapter 1 and the publisher’s synopsis",
    "Each tick on Jimmy’s dial is one percent. Only the heavy arc belongs to the city’s rental. The dashed speech bubble belongs to the synopsis and has no scale. Follow the homeward leg below from the scurf fields to the dig site and underground.", [1100, 111]);
}

function wagon() {
  const { add, card, link, rule, text, shape, draw } = board(bee);
  // The remote appeal is a separate pair of directions above the cart.
  card("earth", [510, 67, 200, 85], "Earth", "A call for help", 33, "blue",
    "Series synopsis · Bee Speaker, distress signal", "Earth sends the appeal. The synopsis does not identify Cricket’s wagon as its cause.", { refs: [1] });
  card("mars", [1130, 67, 200, 85], "Mars", "Work crews answer", 33, "blue",
    "Series synopsis · Bee Speaker, return mission", "Martian work crews pool resources for an expedition. The cast names Wells as the expedition dog, distinct from Deacon.", { refs: [1, 0] });
  link("earth", "mars", "Signal to Mars", "The signal travels from Earth to Mars.", "blue",
    { via: [[765, 76], [1075, 76]], line: "dotted", label: "Signal", size: 23, refs: [1] });
  link("mars", "earth", "Mission to Earth", "The expedition travels in the other direction. Its dog is Wells.", "blue",
    { via: [[1075, 144], [765, 144]], label: "Expedition", size: 23 });
  rule([[57, 203], [1343, 203]], "blue", 1.4);
  text(245, 258, "Cricket · Chapter 2", 23, "gold", "heading");
  text(1155, 258, "Deacon · Chapter 3", 23, "teal", "heading");
  card("pin", [75, 294, 340, 84], "A missing pin", "Cricket carves a wedge", 31, "gold",
    "Chapter 2 · Examination of the axle", "After a rut jolts the wheel off, Cricket finds a crack in the wood. He can make a temporary pin but cannot hold the cart up and reach the wheel.");
  card("order", [75, 454, 340, 84], "A Factory order?", "One explanation for the lift", 30, "gold",
    "Chapter 2 · After Cricket thanks the dog", "Cricket sees the Factory’s glass eye on the dog. Perhaps the Factory sent him specifically to help.", { line: "dashed", weight: 2.4 });
  card("choice", [75, 588, 340, 84], "The dog’s choice?", "Cricket’s other explanation", 30, "gold",
    "Chapter 2 · The alternative Cricket considers", "The Factory might have sent the dog out and left him to decide whether to help. Cricket hears no command.", { line: "dashed", weight: 2.4 });
  text(245, 570, "or", 23, "gold");
  text(245, 422, "Who decided to help?", 26);
  // A wheel frames the one deed that both alternatives must explain.
  const x = 700, y = 466;
  for (const r of [193, 203, 220]) rule(arc(x, y, r, r, 0, 360, 80), "gold", r === 203 ? 6 : 2);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    rule([143, 193].map(r => [x + r * Math.cos(a), y + r * Math.sin(a)]), "gold", 5);
  }
  shape(ring(x, y, 143, 143, 60), "gold", 3);
  card("lift", [580, 391, 240, 104], "Deacon lifts", "Cricket fits the wheel", 40, "ink",
    "Chapter 2 · The wagon tilts and the wedge goes in", "Cricket sees the axle rise before he sees the dog. The dog holds the load until the wheel is secure. Cricket takes up the handle and hears the footsteps behind him.", plain);
  text(700, 540, "Was it ordered?", 24, "gold");
  card("fear", [985, 294, 340, 84], "A change of voice", "Deacon smells the monk’s fear", 28, "teal",
    "Chapter 3 · Deacon, opening paragraph", "Cricket hears the escort behind him. The escort now speaks for himself and notices fear that a human observer could miss.");
  card("bellman", [985, 447, 340, 84], "Bellman breaks off", "Deacon calls twice", 30, "teal",
    "Chapter 3 · Bellman’s unfinished warning", "Bellman’s praise calms Deacon. A warning breaks off and Deacon cannot detect Bellman or Factory Admin.", { weight: 3 });
  card("doubt", [985, 605, 340, 84], "Was it Cricket?", "Deacon’s suspicion", 32, "teal",
    "Chapter 3 · Search across the bands", "Deacon has seen channels fail inside the Factory before. Now he questions his nose and suspects the monk. The preview ends without identifying a cause.", { line: "dashed", weight: 2.4 });
  link("bellman", "doubt", "A suspicion", "Loss of contact makes Deacon doubt the evidence of his senses. It does not implicate Cricket.", "teal",
    { line: "dashed" });
  rule([[57, 741], [1343, 741]], "violet", 1.5);
  card("pups", [58, 773, 292, 111], "Eleven pups", "Deacon reports his count", 36, "violet",
    "Chapter 3 · Reply to Bellman", "Deacon counts eleven pups in the wagon and resists attaching meaning to the coincidence. He never asks for a failure rate.", plain);
  card("years", [1050, 773, 292, 111], "Eleven years", "Since his first procedures", 36, "violet",
    "Chapter 3 · Automatic reply from Admin", "Deacon asks how far back his operational life goes. The answer concerns his own past. He distinguishes this automatic response from an order.", plain);
  for (let i = 0; i < 11; i++) {
    add("dot", { at: [385 + 24 * i, 821], r: 8, tint: "violet", shape: "ring" });
    rule([[775 + i * 24, 804], [775 + i * 24, 838]], "violet", 3);
  }
  text(700, 830, "and", 27, "violet");
  text(700, 897, "How many will grow into Bioforms?", 28, "violet");
  draw("Who sent help?", "Chapter 2 and part of chapter 3",
    "Compare the direction of the signal and the expedition in the synopsis. At the wheel, Cricket knows who lifted the load. Dashed outlines hold the explanations neither narrator can prove. Time since Deacon’s first procedures offers no timetable for the pups.", [245, 111]);
}

camp();
headware();
wagon();

// Segments separate passages, even when the same moment continues under
// another voice. Explicit breaks in the reading route carry their own text.
function sequence(book, name, basis, uncertainty, lanes, sections, relations, annotations) {
  const tracks = lanes.map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], ticks = [], segments = [], eras = [], passages = [];
  const cite = { books: [book.title], refs: [0] };
  for (const [segment, label, where, rows, gap] of sections) {
    const t0 = events.length, t1 = t0 + rows.length;
    if (gap) {
      segments.at(-1).breakAfter = true;
      passages.push({ from: events.at(-1).name, to: rows[0][2], directed: true, break: gap });
    }
    segments.push({ id: segment, t0, t1, weight: t1 - t0, mode: "linear" });
    eras.push({ id: segment, label, segment, t0, t1 });
    ticks.push({ segment, t: (t0 + t1) / 2, label: where, major: true });
    for (const [id, track, name, locator, note, kind = "milestone", certainty] of rows) {
      events.push({ id, track, name, locator, note, kind, certainty, segment, era: segment,
        major: true, t: events.length + 0.5, readingOrder: events.length + 1, ...cite });
    }
  }
  const at = Object.fromEntries(events.map(e => [e.id, e]));
  const links = relations.map(([from, to, label, note, kind = "causal"]) => ({
    from, to, label, shortLabel: label, kind, note, certainty: "inferred",
    locator: at[from].locator + " · " + at[to].locator, ...cite,
  }));
  print(book, { id: book.id + "-timeline", name, sources: [book.sources[0]], note: basis + " " + uncertainty, passages,
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Passages in reading order", cartouche: [700, 43],
      scale: { segments, unit: "passage", xLeft: 164, xRight: 1350, breakGap: 20 },
      chronology: { basis, uncertainty, refs: [0] }, eras, tracks, axis: { ticks }, events, links,
      annotations: annotations.map(([x, y, title, text]) => ({ at: [x, y], title, text, width: 232 })),
    } }, [{ name, stops: events.map(e => e.name), refs: [0], note: basis, major: true }]);
}

sequence(dogs, "Before Rex obeys again",
  "Read chapter 1 in the order Rex hears the reports. Bees gives four readings of swarm integrity. Chapter 2 then looks back at Rex through another person’s eyes.",
  "One step is one passage. The unnamed speaker’s recollection has no date here. Master confirms the location without explaining who the people are.",
  [
    ["rex", "Rex", "Sight and scent", "#983124"],
    ["swarm", "Bees", "Swarm integrity", "#885718"],
    ["squad", "Squad", "Honey and Dragon", "#136864"],
    ["judge", "Authority", "Orders and labels", "#644278"],
  ], [
    ["road", "The approach", "Chapter 1 · Rex", [
      ["downwind", "rex", "Downwind", "Chapter 1 · Approach to the camp", "Rex smells humans and guns, no explosives and no other Bioforms. He already calls the people enemies."],
      ["ready", "swarm", "99% intact", "Chapter 1 · First report from Bees", "Bees reports 99 percent integrity before Master authorises the attack."],
      ["attack", "judge", "Permission", "Chapter 1 · Encrypted channel", "Master gives permission to attack. Rex wants to make him proud."],
      ["fire", "squad", "Honey fires", "Chapter 1 · Rex gives the signal", "Honey begins with a volley. Rex moves as the first shell lands.", "battle"],
    ]],
    ["camp", "The camp", "Road and camp", [
      ["roadside", "rex", "Few guns", "Chapter 1 · The road", "Rex sees that most people running towards him are unarmed."],
      ["fear", "rex", "Fear", "Chapter 1 · Rex stands up", "The smell of fear pleases Rex. It means he is doing what he was made to do, and the chip rewards him."],
      ["withdraw", "swarm", "81% intact", "Chapter 1 · Bees withdraws empty units", "Integrity has fallen to 81 percent. Bees gives a separate reading for venom."],
      ["challenge", "squad", "Civilians", "Chapter 1 · Honey’s question", "Resistance falls far short of the briefing. Honey asks whether this is the wrong camp.", "divergence"],
      ["reply", "rex", "Enemies", "Chapter 1 · Rex answers Honey", "Rex repeats the label even as the question starts to trouble him."],
      ["doubt", "swarm", "74% intact", "Chapter 1 · Bees after Honey’s objection", "Bees gives another reading just before Dragon’s announcement."],
    ]],
    ["orders", "Confirmation", "Dragon’s target", [
      ["target", "squad", "One target", "Chapter 1 · Dragon’s private mission", "Dragon reports success. He tells Rex that Master gave him a separate assignment concerning one person.", "revelation"],
      ["query", "rex", "Rex asks", "Chapter 1 · Honey stops shooting", "Reluctant to look incapable, Rex still reports the mismatch and asks Master for confirmation."],
      ["finish", "judge", "Go on", "Chapter 1 · Master’s reply", "Master cites Dragon’s success, confirms the location, praises Rex and tells him to finish."],
      ["replace", "swarm", "67% intact", "Chapter 1 · Final report from Bees", "Bees asks for faster hatching of replacements. The chapter gives no recovery figure."],
    ]],
    ["redacted", "A second voice", "Chapter 2", [
      ["publicity", "judge", "Publicity", "Chapter 2 · Redacted, final paragraphs", "A speaker remembers first regarding Rex as an object and a public relations problem."],
      ["campeche", "judge", "Campeche", "Chapter 2 · Closing line", "The speaker recalls going to Campeche. The next chapter names Hartnell without identifying this voice."],
    ], "Chapter 2 changes narrator and looks back to the decision to enter Campeche."],
  ], [
    ["attack", "fire", "Rex relays", "Permission from Master reaches Honey as the signal from Rex."],
    ["challenge", "query", "A second look", "Honey questions the briefing and presses for contact. Rex eventually asks Master."],
    ["target", "finish", "One success", "Master bases his order to continue at the camp on a report concerning one person."],
  ], [
    [195, 185, "A good sign?", "Fear reassures Rex. The resistance Honey expected has hardly materialised."],
    [577, 772, "One swarm", "All four percentages concern integrity. Venom reserves have a separate count."],
    [934, 185, "A change of speaker", "A voice with no name makes Rex himself the object of a judgment."],
  ]);

sequence(bear, "What the truck records",
  "Part I, chapter 1 follows Jimmy from a torn canopy to the quarters underground. The truck registers air pressure in the scurf fields. Jimmy checks his rental only when the Cloud reconnects.",
  "Steps count passages. A night interrupts the return. No calculation of travel time follows from the spacing. The publisher’s account of Honey supplies no moment on this trip.",
  [
    ["crew", "Crew", "Repair and return", "#226d68"],
    ["meter", "Instruments", "Readings and alerts", "#98472a"],
    ["body", "Jimmy", "Breath and balance", "#62447a"],
  ], [
    ["tether", "Above Hellas", "Chapter 1 · Canopy", [
      ["tether", "crew", "A torn canopy", "Part I · Chapter 1, approach to the anchor", "Jimmy Marten, a construction worker, sees the snapped tether and a tear overhead. Brian cannot raise the local hive."],
      ["crawler", "crew", "The crawler", "Part I · Chapter 1, cable recovery", "Indra sends a crawler to catch the cable. The crew waits two hours before it can approach safely."],
      ["suit", "meter", "Suit meters", "Part I · Chapter 1, waiting uphill", "They watch the suit readouts during the wait. Admin can dock pay for waste."],
      ["frozen", "crew", "What failed?", "Part I · Chapter 1, Brian’s diagnostics", "The old hive has frozen and lost power. Brian cannot tell which came first.", "discovery"],
      ["green", "meter", "Green lights", "Part I · Chapter 1, starter hive", "Brian reports success after installing the starter hive. The lights do not mean it can already do the work."],
      ["camps", "crew", "Homeward", "Part I · Chapter 1, return via the camps", "Facing a long trip back through the camps, the crew still disagrees about what killed the hive."],
    ]],
    ["field", "The next day", "Scurf fields", [
      ["warning", "meter", "Blue warning", "Part I · Chapter 1, next day’s displays", "The signal calls for conservation of resources, including the air left in their tanks."],
      ["helmet", "body", "Helmets off", "Part I · Chapter 1, Indra leads", "Jimmy follows Indra’s example. Brian keeps his helmet on despite the cost."],
      ["pressure", "meter", "48 millibars", "Part I · Chapter 1, truck instruments", "The reading comes from the Loonie, amid scattered patches of scurf. Jimmy takes deep breaths."],
      ["oxygen", "body", "Thin air", "Part I · Chapter 1, the scurf field", "The nearly black growth seeded by Bees releases oxygen. Jimmy’s modifications help him cope with the thin air."],
    ], "Chapter 1 cuts from the argument on the return journey to a night’s sleep and the next day’s resource warning."],
    ["city", "Back in range", "Dig site to quarters", [
      ["dig", "crew", "Excavations", "Part I · Chapter 1, Team Weasel", "The crew rides past the work on the surface level of Hell City."],
      ["lease", "meter", "17% on loan", "Part I · Chapter 1, dig site and Cloud ticker", "Jimmy connects to the Cloud and checks the city’s rental of storage and processing power. He chooses to lend the capacity."],
      ["smuggling", "body", "Other clients", "Part I · Chapter 1, e-billboards", "Jimmy admits to other deals and mentions the risk of losing pay for moving illicit data."],
      ["arrival", "crew", "Underground", "Part I · Chapter 1, entering the city", "The crew takes deep breaths in the denser air of the occupied quarters."],
      ["pay", "body", "No pay?", "Part I · Chapter 1, closing balance check", "Jimmy finds no payday money. His question closes the chapter before he learns the reason.", "discovery"],
    ], "Chapter 1 leaves the fields and resumes with the city under construction. The intervening distance is unstated."],
  ], [
    ["warning", "helmet", "A choice", "Indra and Jimmy respond to the warning by taking off their helmets. Brian makes a different choice."],
    ["dig", "lease", "Cloud access", "The connection returns as the truck crosses the dig site."],
    ["smuggling", "pay", "A warning", "Jimmy mentions a financial penalty before discovering his empty balance. The order of the passages suggests a question about cause.", "foreshadow"],
  ], [
    [185, 183, "The cost of waiting", "The crawler takes two hours. The suits use resources that the crew may have to pay for."],
    [328, 791, "Where is the truck?", "The pressure reading belongs to the fields. The city’s rental appears at the dig site."],
    [1011, 184, "A different account", "Jimmy checks his headware in transit. He checks his pay once he is home."],
  ]);

sequence(bee, "When the channel goes quiet",
  "Chapter 2 follows Cricket’s repair. Chapter 3 hands the account to Deacon on the road. The eleven years belong to a reply about Deacon’s past. The eleven pups are his count in the cart.",
  "Each step locates a passage. Neither narrator says how long the repair took. The preview breaks off before it can establish why the channels failed.",
  [
    ["road", "On the road", "Wheel and wagon", "#925226"],
    ["mind", "Private doubts", "Cricket and Deacon", "#6f3b72"],
    ["dog", "Deacon", "Scent and speech", "#1d6b64"],
    ["factory", "Factory", "Admin and Bellman", "#28557f"],
  ], [
    ["cricket", "Chapter 2 · Cricket", "After Brokebridge", [
      ["rut", "road", "A loose wheel", "Chapter 2 · Opening rut", "A wheel comes off about two miles from the Factory. The axle has cracked where a metal pin should be.", "discovery"],
      ["pups", "mind", "Too exposed", "Chapter 2 · View of the Factory", "If Cricket goes for help he risks losing the pups to the weather, scavengers or a thief."],
      ["pin", "road", "A wedge", "Chapter 2 · Woodworking tools", "Cricket whittles wood to replace the missing pin. He knows the wedge may widen the split."],
      ["stones", "road", "Stones fail", "Chapter 2 · A makeshift jack", "Cricket cannot lift the cart and reach the wheel together. He tries propping up the load with stones."],
      ["lift", "road", "A dog lifts", "Chapter 2 · The wagon tilts", "A dog holds the wagon up. Now Cricket can put the wheel on the axle and tap the wedge into place.", "convergence"],
      ["order", "mind", "An order?", "Chapter 2 · Cricket thanks the dog", "Cricket wonders whether the Factory sent the dog to help or the dog made that choice.", "divergence", "inferred"],
      ["steps", "road", "Footsteps", "Chapter 2 · Wagon handle", "Cricket takes up the handle again and hears the dog follow him."],
    ]],
    ["deacon", "Chapter 3 · Deacon", "An escort speaks", [
      ["scent", "dog", "Fear", "Chapter 3 · Deacon’s opening words", "Deacon can smell what the monk conceals. The scent changes with the distance between them."],
      ["years", "factory", "Eleven years", "Chapter 3 · Factory Admin’s automatic answer", "Deacon asks how long it has been since his first procedures. He distinguishes the automatic answer from the voice that issues orders."],
      ["count", "dog", "Eleven pups", "Chapter 3 · Deacon answers Bellman", "Bellman sees Deacon on a screen. Deacon reports the count, then tries to dismiss the echo of his own eleven years."],
      ["survival", "mind", "Who survives?", "Chapter 3 · The question Deacon avoids", "Deacon knows that some pups will die. He refrains from asking for figures."],
      ["praise", "factory", "Praise", "Chapter 3 · Bellman reassures Deacon", "Bellman tells Deacon he is good. Deacon feels the worries subside."],
    ]],
    ["silence", "Lost contact", "Chapter 3 · Preview ends", [
      ["warning", "factory", "Cut short", "Chapter 3 · Bellman’s broken warning", "Bellman starts to warn Deacon, then breaks off. The dog stops in his tracks."],
      ["admin", "dog", "No reply", "Chapter 3 · Calls to Bellman and Admin", "Deacon calls twice and asks Admin to check on Bellman. Admin’s channel is missing too.", "discovery"],
      ["suspicion", "mind", "The monk?", "Chapter 3 · Search across bands", "Earlier failures happened inside the Factory. Out on the road, Deacon wonders whether Cricket has tricked him. He has no proof.", "milestone", "inferred"],
      ["lesson", "dog", "Old lessons", "Chapter 3 · Recalled instructions before the preview ends", "Deacon remembers instructions to trust the Factory alone if he loses contact. This is a memory of training, even as the channels remain silent."],
    ]],
  ], [
    ["lift", "order", "Who chose?", "Only after the repair does Cricket voice thanks and consider two accounts of the dog’s help."],
    ["years", "count", "Eleven twice", "The repeated number strikes Deacon. It gives him no way to predict how many pups will live.", "convergence"],
    ["warning", "admin", "A second loss", "Bellman’s interruption prompts Deacon to try the other channel."],
  ], [
    [180, 179, "Two hands needed", "Cricket can raise the load or reach the wheel. The dog makes the repair possible."],
    [675, 395, "A coincidence", "The echo of eleven bothers Deacon. He tries to put it out of his mind."],
    [314, 625, "A growl", "Cricket hears the dog growl as it holds the wagon. He hears no order."],
    [325, 792, "Two kinds of speech", "An automatic reply dates the first procedures. Bellman addresses the dog by name."],
    [1090, 181, "The Factory in sight", "Deacon can still see the Factory when he can no longer hear it."],
  ]);
