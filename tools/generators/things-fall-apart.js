// node tools/generators/things-fall-apart.js [data/things-fall-apart[-kin|-land]]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { tree, bands } = require("../kit/tree");
const { shape, group, place, ring, arc, ribbon, smooth, times, line, arrow } = require("../kit/shapes");
const { hut } = require("../kit/buildings");
const { tree: plant, person, crowd, cave, sack } = require("../kit/figures");
const { wood } = require("../kit/map");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const companion = "things-fall-apart", title = "Things Fall Apart";
const shared = { companion, title, author: "Chinua Achebe", category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const plate = require("../../data/plates/asia.json")[companion];
const transcription = "https://paperzz.com/doc/9143679/achebe--chinua---things-fall-apart";
const excerpt = plate.sources[0][1], ending = plate.sources[27][1], isaac = plate.sources[23][1];
const chapter = n => plate.sources.find(([label]) => label === "LitCharts, chapter " + n + ", Summary column")[1];

function write(suffix, draw) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const sources = [];
  function cite(...urls) {
    return [...new Set(urls)].map(url => {
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    });
  }
  const { limits, routes = [], anchors, ...view } = draw(cite);
  const books = [{ title, sources, limits, routes }];
  const { spec } = writeSheet(dir, { id, ...shared, sources, books, ...view });
  // The kit validates numeric positions. Preserve the named positions in the
  // manifest so a path will always end at the corresponding settlement.
  if (anchors) {
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [name, site] of Object.entries(view.places.settlements)) site.at = name;
    writeJSON(path.join(dir, "places.json"), view.places);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert(bytes < plateLimit(world), id);
  console.log(id, bytes, "bytes");
}

function voices(cite) {
  const spec = [];
  const add = mark => spec.push(mark);
  const words = (x, y, text, size, style = "label", tint) => add({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, tint, weight = 1, line) => add({ mark: "rule", points, tint, weight, line });
  const item = (id, name, locator, note, ...urls) => ({ id, name, locator, note, refs: cite(...urls), books: [title] });
  const mbanta = n => "Part II, chapter " + n + " · Mbanta";
  const finish = "Part III, chapter 25 · behind the compound";
  const plan = "Part III, chapter 25 · the Commissioner walks back to court";

  // An unabridged margin of chapter numbers remains in sight during
  // selection. Lines are equal in height regardless of the time recalled.
  const chapters = [
    ["Okoye’s visit", "Okoye wants 200 cowries. Unoka points to the chalk marks for larger debts. Each stroke stands for 100 cowries. We never see Okoye paid.", excerpt],
    ["The morning market", "The crier calls the nine villages at night. Only in the morning, in the marketplace, does Ezeugo name Mbaino and tell of the killing of Udo’s wife.", excerpt],
    ["Seed yams", "The story turns back to Nwakibie’s help and a growing season of drought and flood."],
    ["The Week of Peace", "Okonkwo beats Ojiugo in the Week of Peace. When planting comes, Nwoye and Ikemefuna help count seed yams."],
    ["The New Yam", "Ekwefi and Ezinma prepare food on the second day of the festival."],
    ["Maduka’s victory", "Obierika’s son Maduka wins an early wrestling bout so quickly that everyone wants to know his name."],
    ["Ikemefuna’s death", "After three years in the household Ikemefuna dies at the hands of men including Okonkwo. Nwoye senses what has happened."],
    ["At Obierika’s", "After two days without food, Okonkwo goes to see his friend. He stays for the marriage negotiations."],
    ["Ekwefi remembers", "When Ezinma falls ill, the story returns to the children Ekwefi has already lost."],
    ["The hearing", "Nine egwugwu hear the dispute between Uzowulu and Mgbafo’s family."],
    ["Outside the cave", "Chielo carries Ezinma away in the night. Ekwefi follows her child and waits at the cave."],
    ["Palm wine", "At Obierika’s compound the arrival of the palm wine marks the new alliance between families."],
    ["The funeral", "At Ezeudu’s funeral Okonkwo accidentally kills the dead man’s son. His household flees to Mbanta."],
    ["His mother’s kin", "Uchendu once received his sister for burial. Now he welcomes her son Okonkwo and helps him start again.", transcription],
    ["News of Abame", "Obierika brings the proceeds of Okonkwo’s yams. In Uchendu’s obi he tells how a stranger came to Abame and what befell the people there.", transcription],
    ["A mother’s account", "Nearly two years later Obierika has seen Nwoye with the converts in Umuofia. He hears how it happened from Nwoye’s mother in Mbanta.", transcription],
    ["The Evil Forest", "The story goes back to the church in Mbanta’s Evil Forest and the break between Nwoye and his father."],
    ["The empty pots", "Women return to the church with empty pots. Two men give different accounts of the charge against Okoli. Neither offers eyewitness testimony.", transcription],
    ["The farewell feast", "At the end of his seven years in Mbanta, Okonkwo gives a feast to thank his mother’s kin."],
    ["The homecoming", "Obierika tells Okonkwo about the church and the court. When they discuss resistance, Abame comes up again.", transcription],
    ["Brown’s news", "Brown tells Okonkwo that Nwoye, now called Isaac, has gone away to train as a teacher.", isaac],
    ["The unmasking", "Enoch unmasks an egwugwu. The church destroyed in the confrontation stands in Umuofia."],
    ["The hidden 50 bags", "The Commissioner sets the fine for releasing the six men at 200 bags of cowries. The messengers demand 250. The villagers know nothing of the 50 the messengers intend to keep.", transcription],
    ["The assembly", "Okonkwo kills the head court messenger at the marketplace. The crowd lets the others go."],
    ["Obierika speaks", "Obierika leads the Commissioner to the tree behind the compound and holds him responsible for Okonkwo’s suicide. A messenger orders Obierika to be quiet.", transcription],
  ];
  words(185, 75, "Achebe’s novel", 34, "title");
  const yAt = n => 117 + (n - 1) * 30 + (n > 13 ? 22 : 0) + (n > 19 ? 22 : 0);
  for (const [part, start, end] of [["I", 1, 13], ["II", 14, 19], ["III", 20, 25]]) {
    const top = yAt(start) - 14, bottom = yAt(end) + 14;
    rule([[78, top], [65, top], [65, bottom], [78, bottom]], "gold", 2);
    words(44, (top + bottom) / 2 + 5, part, 18, "heading", "gold");
  }
  chapters.forEach(([name, note, source], i) => {
    const n = i + 1, y = yAt(n), featured = [15, 16, 18, 25].includes(n);
    words(105, y + 5, String(n), 20, "label", featured ? "teal" : "ink");
    const locator = "Part " + (n < 14 ? "I" : n < 20 ? "II" : "III") + ", chapter " + n;
    add({ mark: "card", box: [128, y - 13, 212, 26], title: name, align: "left", shape: "plain", size: 20,
      ...item("ch-" + n, name, locator, note, source || chapter(n)) });
    if (featured) rule([[127, y + 14], [315, y + 14]], "teal", 2.2);
  });
  rule([[355, 53], [355, 920]], "gold", 1.6, "double");

  function speaker(id, name, label, text, x, y, w, size, ch, note, tint = "teal") {
    add({ mark: "card", title: label, text, box: [x-w/2, y-34, w, 68], size, weight: 2.4, tint, shape: "round",
      ...item(id, name, mbanta(ch), note, transcription) });
  }
  function tell(from, to, name, ch, note, via) {
    add({ mark: "link", from, to, via, bend: via ? "arc" : "straight", tint: "teal", weight: 3.8, line: "dotted", arrow: "end",
      ...item(from + "-" + to, name, mbanta(ch), note, transcription) });
  }

  words(693, 219, "15 · Second year of exile", 17, "heading", "teal");
  speaker("abame", "Obierika tells of Abame", "Obierika", "A stranger dies at Abame", 517, 317, 242, 31, 15,
    "Obierika tells Uchendu and Okonkwo how the people of Abame killed a stranger and were later massacred at market. Uchendu questions the killing. Okonkwo faults the lack of preparation. Both listen in Mbanta.");
  speaker("uchendu", "Uchendu’s question", "Uchendu", "Why kill a silent man?", 886, 271, 246, 28, 15,
    "Uchendu asks what the men knew about the stranger. He tells of a mother kite who fears the silence of a bird whose young have been taken.");
  speaker("okonkwo", "Okonkwo’s answer", "Okonkwo", "Why go unarmed?", 886, 363, 246, 28, 15,
    "Okonkwo thinks the warning should have made the men go armed even to market. He and his uncle draw different lessons from the same account.");
  tell("abame", "uchendu", "Did the stranger speak?", 15,
    "One companion says the stranger was silent. Obierika says his hearers could not understand him. Uchendu’s warning takes up the first version.", [[697, 300]]);
  tell("abame", "okonkwo", "The warning of danger", 15,
    "For Okonkwo the warning should have changed how the people of Abame protected themselves.", [[697, 334]]);

  words(693, 446, "16 · Nearly two years later", 17, "heading", "teal");
  speaker("sighting", "Obierika’s second visit", "Obierika", "Sees Nwoye in Umuofia", 517, 514, 242, 31, 16,
    "Obierika has spoken to Nwoye among the missionaries. He comes to Mbanta, where Okonkwo refuses to discuss his son.");
  speaker("mother", "What Nwoye’s mother tells him", "Nwoye’s mother", "Explains how he joined", 878, 514, 272, 30, 16,
    "Okonkwo will say nothing about Nwoye. His first wife tells Obierika the circumstances of her son’s conversion. The story then reaches back to the missionaries’ arrival.");
  tell("mother", "sighting", "The listener changes", 16,
    "On this visit the man who brought the news of Abame becomes a listener. Only Nwoye’s mother gives him the account he came for.");

  words(693, 600, "18 · At the church in Mbanta", 17, "heading", "teal");
  speaker("water", "The women at the church", "The women", "Driven from the stream", 517, 695, 242, 30, 18,
    "The women show up with empty pots. They tell Kiaga that young men with whips chased them away from the water. When he asks why the converts have been excluded, men answer him.");
  speaker("charge", "An accusation repeated", "One man", "Repeats the charge", 886, 651, 246, 27, 18,
    "He repeats the charge that Okoli killed the sacred python. He gives no eyewitness account.", "gold");
  speaker("denial", "Okoli’s denial reported", "Another man", "Relays Okoli’s denial", 886, 739, 246, 27, 18,
    "He says Okoli himself denied the charge. Okoli is absent. His death ends the boycott when the clan takes it as divine action.", "gold");
  words(696, 691, "Kiaga", 24, "title");
  words(696, 716, "asks why", 19, "caption");
  rule([[666, 659], [696, 648], [726, 659]], "gold", 1.6);
  rule([[666, 732], [696, 743], [726, 732]], "gold", 1.6);

  // The right margin is a projection in two stages, never a manuscript.
  const cx = 1200;
  words(cx, 79, "The Commissioner", 33, "title");
  words(cx, 114, "25 · His proposed book", 15, "heading", "red");
  function page(y, height, folded, n) {
    const x = cx - 138, w = 276;
    add({ mark: "shape", points: [[x,y], [x+w-folded,y], [x+w,y+folded], [x+w,y+height], [x,y+height], [x,y]],
      fill: "paper", tint: "red", weight: 3 });
    if (folded) rule([[x+w-folded,y], [x+w-folded,y+folded], [x+w,y+folded]], "red", 2);
    for (let i = 0; i < n; i++) {
      const yy = y + 26 + 16 * i;
      rule([[x + 23 + (i % 5 === 0 ? 22 : 0), yy], [x + w - (i % 5 === 4 ? 78 : 26), yy]], "red", 4);
    }
  }
  page(195, 282, 23, 15);
  page(658, 88, 0, 3);
  add({ mark: "card", box: [1048, 133, 304, 52], title: "A chapter", size: 35, shape: "plain",
    ...item("chapter", "A chapter for Okonkwo?", plan, "The Commissioner thinks the killing of a messenger and the death of Okonkwo might almost fill a chapter in the book he plans to write.", transcription, ending) });
  add({ mark: "card", box: [1048, 758, 304, 60], title: "A paragraph", size: 42, shape: "plain",
    ...item("paragraph", "The proposed paragraph", plan, "Still on the way back to court, the Commissioner reduces Okonkwo’s share to a paragraph. He is planning a book. Achebe’s twenty-five chapters remain before us.", ending, transcription) });
  add({ mark: "link", from: [cx, 500], to: [cx, 634], arrow: "end", weight: 7, tint: "red",
    ...item("revision", "A change of mind", plan, "He thinks of the other material he must fit into his book. Both estimates come from this single walk.", ending, transcription) });
  for (const side of [-1, 1]) rule([[cx + 137*side, 490], [cx + 25*side, 631]], "red", 1.8, "dashed");

  rule([[392, 825], [1348, 825]], "gold", 1.3);
  words(481, 865, "25 · At the tree", 15, "heading", "teal");
  add({ mark: "card", box: [390, 872, 939, 53], shape: "plain", size: 32, title: "Obierika holds the Commissioner responsible.",
    ...item("rebuke", "Obierika’s accusation", finish, "Obierika speaks of his friend’s standing in Umuofia. He blames the Commissioner for driving Okonkwo to suicide. A messenger tells him to stop talking.", transcription) });
  return {
    name: "Who gets to speak?",
    geography: { chart: "diagram", archetype: "board", cartouche: [690, 105], subtitle: "The voices heard in Mbanta", spec },
    note: "Read Achebe’s chapters down the left. In the middle the dotted arrows follow a report to its listeners. On Obierika’s second visit the arrow turns back towards him. At right the Commissioner revises his plan for Okonkwo on the walk back to court.",
    limits: "The chapter margin follows reading order, including memories. Chapter guides supplement the publisher’s opening and the transcription. Snyder quotes the final revision in chapter 25. The ruled pages are emblems of the two proposals. Their lines give no measure of length.",
  };
}
write("", voices);

// Offset Ojiugo within the middle generation to leave an independent
// marriage mark for each wife. Use the two adjacent unions for descent.
function household(cite) {
  const rows = [190, 401, 552, 728];
  const t = tree({ rows, left: 48, right: 1352, gap: 110, couple: 102 });
  function node(id, row, house, name, epithet, locator, note, refs, options) {
    t.person(id, row, name, epithet, { house, locator, note, refs, w: 191, h: 63, size: 18, ...options });
  }
  node("uchendu", 0, "mbanta", "Uchendu", "Mother’s younger brother", "Chapters 14–15",
    "He received his sister’s body for burial. Years later he makes room in Mbanta for her son and listens with him to Obierika’s account of Abame.", cite(transcription));
  node("grandmother", 0, "mbanta", "Okonkwo’s mother", "Buried in Mbanta", "Chapter 14",
    "Okonkwo first came to Uchendu as a boy bringing his mother home for burial. The same bond gives his family somewhere to go after the funeral in Umuofia.", cite(transcription));
  node("unoka", 0, "family", "Unoka", "The flute player", "Chapter 1",
    "Unoka’s post-harvest music fills two or three moons. His son Okonkwo remembers the debts he left behind.", cite(excerpt));
  node("obierika", 1, "friend", "Obierika", "Okonkwo’s friend", "Chapters 6, 15–16, 25",
    "Maduka’s father visits the exiles twice. He tells of Abame on his first visit. On the second he hears about Nwoye from the boy’s mother. At the tree he speaks up for his friend.", cite(chapter(6), transcription), { major: true });
  node("mother", 1, "family", "Nwoye’s mother", "The first wife", "Chapters 2, 4, 16",
    "The senior wife takes Ikemefuna to her hut. Years after Nwoye and the boy from Mbaino helped count yams, it is she who tells Obierika about her son’s conversion.", cite(transcription, chapter(4)), { major: true });
  node("okonkwo", 1, "family", "Okonkwo", "Unoka’s son", "Chapters 1–2, 4–5, 14, 16",
    "Okonkwo brings Ikemefuna to his first wife. When Obierika comes to ask about the son of that marriage, Okonkwo will say nothing.", cite(excerpt, transcription, chapter(4), chapter(5)), { major: true });
  node("ekwefi", 1, "family", "Ekwefi", "The second wife", "Chapters 5, 9, 11",
    "Ezinma’s illness recalls Ekwefi’s earlier losses. When Chielo takes the child to the cave, Ekwefi follows and waits outside.", cite(chapter(5), chapter(9), chapter(11)));
  node("ojiugo", 2, "family", "Ojiugo", "The youngest wife", "Chapter 4",
    "Okonkwo beats Ojiugo during the Week of Peace. He has broken the observance that precedes planting.", cite(chapter(4), plate.sources[28][1]));
  node("maduka", 3, "friend", "Maduka", "Obierika’s son", "Chapters 6, 8",
    "He makes his name in a wrestling bout. When Okonkwo visits Obierika, he calls Maduka over to congratulate him.", cite(chapter(6), transcription));
  node("ikemefuna", 3, "mbaino", "Ikemefuna", "In the first wife’s care", "Chapters 2, 4, 7",
    "Umuofia places the boy from Mbaino with Okonkwo. His death after three years in the household leaves Nwoye with a loss he can feel before he hears of it.", cite(transcription, chapter(4), chapter(7)));
  node("nwoye", 3, "family", "Nwoye", "Later called Isaac", "Chapters 2, 4, 7, 16–17, 21",
    "He and Ikemefuna count seed yams together. Obierika later finds him with the missionaries in Umuofia. Brown brings word of his teacher training and his new name.", cite(transcription, chapter(4), chapter(7), chapter(17), isaac),
    { major: true, aliases: ["Isaac"], forms: [{ name: "Isaac", kind: "alias", context: "Chapter 21 · Brown’s report of teacher training", refs: cite(isaac) }] });
  node("ezinma", 3, "family", "Ezinma", "Ekwefi’s daughter", "Chapters 5, 11, 23–24",
    "As a child she is carried to the cave. Later, when her father is detained, she seeks out Obierika for news and prepares food for Okonkwo on his release.", cite(chapter(5), chapter(11), transcription));

  const tie = (from, to, kind, label, note, more) => t.link(from, to, kind, { label, note, ...more });
  tie("uchendu", "grandmother", "kin", "Siblings", "Chapter 14 · Uchendu is the younger brother of Okonkwo’s mother.");
  tie("grandmother", "okonkwo", "parent", "Mother", "Chapter 14 · Her kin receive her son in exile.");
  tie("unoka", "okonkwo", "parent", "Father", "Chapter 1 · Okonkwo remembers his father’s debts.");
  t.marry("mother", "okonkwo", ["nwoye"], { note: "Chapters 2 and 16 · Nwoye is the son of the first wife." });
  t.marry("okonkwo", "ekwefi", ["ezinma"], { note: "Chapter 5 · Ezinma is their daughter." });
  t.marry("okonkwo", "ojiugo", [], { note: "Chapter 4 · Ojiugo is the youngest wife." });
  tie("obierika", "maduka", "parent", "Father", "Chapter 6 · The young wrestler is Obierika’s son.");
  tie("mother", "ikemefuna", "foster", "Cares for", "Chapter 2 · The first wife takes the boy from Mbaino into her hut.", { pinLabel: true });
  tie("ikemefuna", "nwoye", "bond", "Companions", "Chapter 4 · They count seed yams together.", { pinLabel: true });
  tie("mother", "obierika", "bond", "Tells him", "Chapter 16 · She tells him what led Nwoye to the converts.", { pinLabel: true, dotted: true });
  const { nodes, edges, unions, crossings } = t.layout();
  assert.deepEqual(crossings, []);
  for (const n of nodes) n.generation = Math.min(n.generation, 1) + (n.generation === 3 ? 1 : 0);
  const strips = bands([rows[0], (rows[1]+rows[2])/2, rows[3]], ["A brother and sister in Mbanta", "Three marriages · two friends", "The younger generation"], { half: 78 });
  strips[1].top = rows[1] - 81;
  strips[1].bottom = rows[2] + 64;
  const text = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const stroke = (points, fill, weight = 2) => ({ stroke: "trim", weight, fill,
    path: "M" + points.map(p => p.map(x => Math.round(x * 10) / 10).join(" ")).join(" L") + (fill ? " Z" : "") });
  function basket(x, y) {
    const side = arc(x, y, 98, 48, 0, 180, 20);
    return [
      ...times(6, i => stroke(ring(x - 70 + 28*i, y - 5 - (i%2)*3, 12, 16), "card")),
      stroke(side, "card", 3),
      ...[14, 28].map(drop => stroke(arc(x, y + drop, 82 - drop/2, 9, 0, 180, 14))),
      ...times(9, i => stroke([[x + (i-4)*18, y], [x + (i-4)*16, y + 45 - Math.pow(i-4, 2)*0.75]], undefined, 1)),
    ];
  }
  const vignettes = [
    { name: "Uchendu’s two welcomes", locator: "Chapter 14", refs: cite(transcription),
      note: "Uchendu once received his sister for burial. He now receives her son and his family.",
      marks: [text(215, 166, "Two homecomings", 28), text(215, 206, "First he buries his sister.", 21, true),
        text(215, 234, "Then he shelters her son.", 21, true)] },
    { name: "Obierika listens", locator: "Chapter 16", refs: cite(transcription),
      note: "Obierika goes to see his friend about Nwoye. His friend’s first wife gives him the story.",
      marks: [text(172, 476, "A friend asks", 28), text(172, 516, "The father says nothing.", 22, true),
        text(172, 545, "The mother answers.", 22, true)] },
    { name: "Counting the seeds", locator: "Chapter 4 · after the Week of Peace", refs: cite(transcription),
      note: "The boys bring yams from the barn in long baskets and count the prepared seeds in groups of four hundred. The baskets here stand for the work they share.",
      marks: [...basket(236, 848), ...basket(1164, 848), text(700, 845, "The boys count together", 32),
        text(700, 882, "Four hundred seed yams to a group.", 24, true)] },
  ];
  return {
    name: "Nwoye’s mother speaks",
    note: "In Mbanta Obierika turns to the same woman who once took Ikemefuna into her hut. Follow her line of care down to the boy from Mbaino and the line of descent to her son Nwoye. Her husband refuses to talk about Nwoye. She will.",
    limits: "Selected relationships in chapters 1–25. The sons and daughters shown here enter the stories these families tell each other. The first wife’s care for Ikemefuna and the two boys’ companionship have their own signs. Brown calls Nwoye Isaac in the report summarized in the chapter 21 guide.",
    geography: { chart: "genealogy", cartouche: [700, 58], subtitle: "Things Fall Apart · three generations",
      houses: [{ id: "family", name: "Okonkwo’s family", color: "#924632" }, { id: "mbanta", name: "Maternal kin", color: "#285e5a" },
        { id: "friend", name: "Obierika’s family", color: "#3d547a" }, { id: "mbaino", name: "Mbaino", color: "#84581b" }],
      nodes, edges, unions, bands: strips, vignettes },
  };
}
write("-kin", household);

// The novel supplies relative positions within scenes (2, 13, 17, 24,
// 25). The four long curves separate occasions on the same crossing.
function visits(cite) {
  const home = "Okonkwo’s compound", tree = "Behind the wall", umi = "Umuofia", exile = "Mbanta";
  const market = "Marketplace", church = "Forest church", water = "Mbanta stream";
  const pins = [
    ["Mbaino", 715, 168, 0, 37], [home, 414, 378, 0, 34], ["Umuachi", 110, 110, 0, 30],
    ["Cave mouth", 129, 326, 0, 34], [umi, 386, 512, -23, -15], [exile, 1040, 458, 23, 6],
    ["Uchendu’s obi", 1231, 237, 20, 45], [church, 1089, 727, 0, 38], [water, 1245, 867, 0, 45],
    ["Enoch’s compound", 150, 515, 0, 35], ["Umuofia church", 115, 658, 0, 39], ["Obierika’s obi", 508, 821, 0, 37],
    ["Courthouse", 354, 743, 0, 38], [market, 393, 634, -12, 31], [tree, 415, 145, 0, 30],
  ];
  const anchors = Object.fromEntries(pins.map(([name, x, y]) => [name, [x,y]]));
  const settlements = Object.fromEntries(pins.map(([name,,,dx,dy]) => [name, { at: anchors[name], offset: [dx,dy], major: true, kind: "illustrated" }]));
  const xy = (name, dx, dy) => [anchors[name][0]+dx, anchors[name][1]+dy];
  const on = (name, ...parts) => place(group(parts), ...anchors[name]);
  const clay = "#a2462c", pale = "#ddb67b", teal = "#226466", waterBlue = "#488a9d";
  const paths = [], passages = [], routes = [];
  const stop = (place, slug, label, locator, note, target, source = transcription) => ({
    place, slug, label, locator, note, refs: cite(source),
    ...(target && { links: [{ label: target[1], hash: "#" + companion + "?item=" + target[0] }] }),
  });
  function travel(slug, name, time, note, stops, legs, tint = "#775537", weight = 4) {
    const visits = stops.map(({ slug: scene, ...rest }) => ({ ...rest, id: slug + "/" + scene }));
    routes.push({ name, time, note, stops: visits.map(v => v.place), visits, tint, major: true, refs: [...new Set(visits.flatMap(v => v.refs))] });
    assert.equal(legs.length, visits.length-1);
    legs.forEach((leg, i) => {
      const from = visits[i].place, to = visits[i+1].place;
      const points = smooth([anchors[from], ...leg, anchors[to]], 21);
      const via = points.slice(1, -1).map(point => point.map(Math.round));
      passages.push({ from, to, via, directed: true, names: [name] });
      const j = Math.floor(points.length / 2);
      paths.push(shape(ribbon(points, weight), "roof", tint),
        shape(arrow([points[j-1], points[j]], { tail: weight, neck: weight, head: weight+14, length: 13 }), "roof", tint));
    });
  }

  travel("arrival", "Ikemefuna", "Chapter 2", "The settlement with Mbaino brings a boy into the household.",
    [stop("Mbaino", "boy", "From Mbaino", "Chapter 2 · the settlement", "After Ezeugo reports the killing of Udo’s wife, Mbaino gives up Ikemefuna.", ["ch-2", "The morning assembly"]),
      stop(home, "hut", "In the first wife’s hut", "Chapter 2 · the compound", "Behind the only gate stands Okonkwo’s obi. The wives’ three huts form a half moon behind it. Nwoye’s mother takes the boy to hers.")],
    [[[586,193],[562,336],[511,376]]]);
  travel("night", "Chielo and Ezinma", "Chapter 11", "Ekwefi follows and hears the priestess salute Umuachi before they turn towards the caves.",
    [stop(home,"call","The interrupted story","Chapter 11 · at home","Chielo comes for Ezinma while Ekwefi is telling her a story.", ["ch-11","Ekwefi follows"], chapter(11)),
      stop("Umuachi","salute","The priestess calls","Chapter 11 · Umuachi","Ekwefi’s guess that they are heading for the farthest village finds confirmation when she hears Chielo greet Umuachi."),
      stop("Cave mouth","wait","Ekwefi waits","Chapter 11 · the cave","Chielo carries Ezinma inside. Ekwefi stays at the mouth of the cave.")],
    [[[239,365],[200,204],[175,120]],[[57,199],[68,286]]]);
  travel("exile", "Okonkwo’s household", "Chapters 13–14", "A death at Ezeudu’s funeral sends the household to Okonkwo’s motherland.",
    [stop(umi,"funeral","The accidental killing","Chapter 13 · funeral","Okonkwo accidentally kills Ezeudu’s son. The family flees Umuofia for Mbanta, which the novel places beyond the borders of Mbaino."),
      stop(exile,"land","His mother’s kin","Chapter 14 · the land grant","Uchendu receives his sister’s son. With his relatives’ help Okonkwo builds an obi and three huts for his wives.", ["ch-14","Uchendu’s welcome"])],
    [[[559,397],[805,275],[930,301]]], clay, 7);
  travel("first", "Obierika’s first visit", "Chapter 15", "The two bags are in Mbanta before Obierika tells the story of Abame.",
    [stop(umi,"yams","The yams","Chapter 15 · the proceeds","Obierika has seen to the sale of his friend’s yams during the exile."),
      stop(exile,"bags","Two heavy bags","Chapter 15 · second year of exile","Obierika’s companions put down their loads at Okonkwo’s house. The bags hold the proceeds of the yams."),
      stop("Uchendu’s obi","abame","News of Abame","Chapter 15 · Uchendu welcomes the visitors","Uchendu questions the killing of a silent stranger. Okonkwo would have had the men go armed. They hear about Abame here in Mbanta.", ["abame","Hear the two responses"])],
    [[[589,466],[794,394],[943,390]],[[1161,362],[1211,311]]], teal, 6);
  travel("second", "Obierika’s second visit", "Chapter 16", "On his next visit the bearer of news needs someone else to tell him the story.",
    [stop(umi,"nwoye","A meeting in Umuofia","Chapter 16 · the sighting","Obierika finds Nwoye among the missionaries. The two speak before Obierika visits Mbanta.", ["sighting","Obierika’s sighting"]),
      stop(exile,"mother","Nwoye’s mother","Chapter 16 · nearly two years later","Okonkwo will say nothing about his son. Nwoye’s mother explains the circumstances to Obierika.", ["mother","The mother answers"])],
    [[[591,557],[794,532],[940,489]]], teal, 6);
  travel("water", "The women of Mbanta", "Chapter 18", "The women report what they experienced at the stream when they come back to Kiaga.",
    [stop(water,"whips","Driven away","Chapter 18 · preparations for Easter","Young men with whips prevent the women from fetching water.", ["water","The women’s report"]),
      stop(church,"pots","Empty water pots","Chapters 17–18 · the church in the clearing","The women return to the church in Mbanta’s Evil Forest. Two men repeat the accusation and denial about Okoli. Neither says he saw the python killed.", ["denial","Who heard the denial?"])],
    [[[1296,800],[1262,737],[1177,706]]]);
  travel("return", "Home from exile", "Chapters 19–20", "Okonkwo goes home to a place that Obierika now has to explain to him.",
    [stop(exile,"feast","Thanks to the family","Chapter 19 · farewell","As the seven years draw to a close Okonkwo thanks his maternal kin with a feast.", null, chapter(19)),
      stop(umi,"court","A new court","Chapter 20 · the homecoming","Obierika tells Okonkwo how church and court have changed Umuofia. The two men return to their argument about Abame.", ["ch-20","The changed village"])],
    [[[895,614],[739,668],[544,646]]], clay, 7);
  travel("spirits", "The egwugwu", "Chapter 22", "After the unmasking, the spirits go to Enoch’s compound and then to the church in Umuofia.",
    [stop("Enoch’s compound","enoch","Enoch’s house","Chapter 22 · the reprisal","The egwugwu destroy the compound of the man who unmasked one of them."),
      stop("Umuofia church","church","The church falls","Chapter 22 · the confrontation","The bamboo fence gives way. The church Brown built in Umuofia ends as a heap of earth.", ["ch-22","The unmasking"])],
    [[[64,566],[61,634]]]);
  travel("release", "The six leaders", "Chapters 23–24", "The men leave the courthouse in silence. People follow them as they go home.",
    [stop("Courthouse","fine","The inflated fine","Chapters 23–24 · release","The messengers have raised the sum from 200 to 250 bags of cowries. Once the fine is paid, the six leave by a path also used by people fetching water.", ["ch-23","The hidden 50 bags"]),
      stop(umi,"silence","A silent return","Chapter 24 · the footpath","Women and children on the way to the stream stand aside. In the village each of the six turns off for his own compound.")],
    [[[260,694],[262,577]]]);
  travel("meeting", "Okonkwo and Obierika", "Chapter 24", "Okonkwo calls on his friend on the way to the assembly.",
    [stop("Obierika’s obi","friends","A friend waits","Chapter 24 · at sunrise","Obierika is waiting for Okonkwo as the marketplace fills."),
      stop(market,"crowd","The crowd parts","Chapter 24 · the bend in the road","The bend hides the approaching messengers. Okonkwo kills their leader, but the crowd lets the others escape.", ["ch-24","At the assembly"])],
    [[[481,712],[430,675]]]);
  travel("last", "Obierika and the party", "Chapter 25", "Obierika takes the Commissioner around the wall to the tree behind it.",
    [stop(home,"question","A demand at the compound","Chapter 25 · the compound","The Commissioner wants Okonkwo brought out. Obierika offers to show him where his friend is."),
      stop(tree,"tree","At the tree","Chapter 25 · the bush behind the compound","Obierika blames the Commissioner for his friend’s suicide. The official contemplates his book on the way back to court.", ["rebuke","Obierika speaks"])],
    [[[290,368],[258,273],[319,178]]], teal, 5);

  function huts() {
    // Ch. 2 puts the wives’ three huts in a half moon behind the obi.
    return group(hut(-61,-65,{ scale: 1.58 }), hut(0,-95,{ scale: 1.58 }),
      hut(61,-65,{ scale: 1.58 }), hut(0,-20,{ scale: 1.84, thatch: "#a35335" }));
  }
  const wall = (a, b) => shape(ribbon(arc(0, -77, 113, 77, a, b, 26), 10), "roof", clay);
  const pin = size => group(shape(ring(0,0,size), "roof", "#472e1a"), shape(ring(0,0,size-4), "interior", pale));
  const stream = pts => group(shape(ribbon(smooth(pts, 16), 8, 15), "water", waterBlue), line(smooth(pts, 16), 1.1, "canal"));
  const scene = group(
    stream([[43,842],[92,805],[155,825],[194,887],[288,896],[364,913]]),
    stream([[1011,885],[1098,860],[1174,881], anchors[water], [1309,833],[1351,857]]),
    paths,
    on(home, wall(180,360), huts(), wall(0,80), wall(100,180)),
    on(tree, plant(0,-8,{h:86}), plant(-42,-3,{kind:"bush",h:24}), plant(47,-5,{kind:"bush",h:31})),
    on("Umuachi", hut(-24,-3,{scale:1.6}),hut(25,-4,{scale:1.2})),
    on("Cave mouth", cave(0,-7,{w:88,h:44,tint:"#574535"}), person(57,0,{scale:1.4})),
    on("Mbaino", hut(-27,-6,{scale:1.5}),hut(25,-4,{scale:1.6})),
    on(exile, place(huts(),50,-71)), on("Uchendu’s obi", hut(0,-2,{scale:2.4})),
    on("Uchendu’s obi", [-68,-46,-26,28,48].map(x=>person(x,19,{scale:1.23,flip:x>0}))),
    on(church, hut(0,-8,{scale:2,w:37})),
    on("Enoch’s compound", hut(0,-3,{scale:1.55})),
    on("Obierika’s obi",hut(0,-2,{scale:2})),
    on("Umuofia church",shape([[-46,-4],[-39,-17],[-16,-28],[-4,-16],[26,-23],[51,-5]],"foundation",clay,"diagonal")),
    on(market,crowd(0,-10,{ w:84,rows:2,scale:1.22 })),
    on("Courthouse",times(6,i=>person(-31+15*i,-20,{scale:1.26}))),
    on(water, [-71,-48,-25].map(dx => person(dx,-14,{scale:1.4}))),
    sack(651,482,{scale:3.1}), sack(682,482,{scale:3.1}),
    pins.map(([name]) => on(name, pin([umi,exile].includes(name) ? 14 : 9))),
  );
  // Chapter 24 puts the stream beyond the court, with a sharp bend
  // concealing the approach of the messengers to the market.
  const road = { points: [anchors[market], [334,638], [318,647], [320,692], anchors.Courthouse, [292,810],[194,887]], kind: "track" };
  const forest = wood(smooth([[934,632],[1012,575],[1125,592],[1190,638],[1187,745],[1159,803],[1021,814],[915,760]], 36, true),
    [xy(church,0,-9).concat(75,75)]);
  const label = (x,y,size=18,kind="plain",angle=0) => [x,y,angle,size,kind];
  const titles = {
    "The night journey": label(137, 207, 15, "plain", 74),
    "A stranger’s fate": label(1197, 96, 25, "warning"),
    "News of Abame": label(1197, 132, 21),
    "Into exile": label(647, 311, 23, "warning", -22),
    "Two visits": label(818, 447, 31),
    "Obierika brings the proceeds": label(812, 481, 17),
    "He asks about Nwoye": label(751, 592, 21, "plain", -10),
    "Home after seven years": label(738, 722, 24, "warning"),
    "Evil Forest": label(1059, 627, 20, "forest"),
    "Umuofia stream": label(105, 902, 17, "river"),
    "One court fine": label(181, 748, 18),
    "250 bags demanded": label(178, 780, 18, "warning"),
    "Mbanta lies beyond Mbaino": label(956, 189, 18, "plain", 26),
    "Two friends": label(554, 712, 17, "plain", 24),
    "Ikemefuna’s arrival": label(703, 77, 24, "plain"),
  };
  return {
    name: "News comes to Mbanta",
    note: "Read the four long arrows from top to bottom. First the household goes into exile. Obierika visits with the proceeds of the yams, then visits again about Nwoye. The bottom arrow brings the family home. The news of Abame reaches Uchendu’s obi in chapter 15. Neither listener travels there.",
    limits: "A schematic drawing in chapter order. Positions, bends and building shapes are illustrative. The separate curves distinguish occasions on the same journey. Chapter 2 supplies the red wall and the half moon of huts, chapter 13 puts Mbanta beyond Mbaino, and chapter 17 places a church in a clearing. Chapter 24 describes the path to the court and stream. Chapter 25 returns to the wall after the years of exile.",
    geography: { chart: "land", allEstimated: true, climate: "none", cartouche: [748, 789] },
    land: { forests: [forest], roads: [road] },
    places: { settlements, titles },
    routes, scene, anchors, passages,
  };
}
write("-land", visits);
