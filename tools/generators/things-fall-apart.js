// node tools/generators/things-fall-apart.js [data/things-fall-apart[-kin|-land]]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { bands } = require("../kit/tree");
const { shape, group, place, ring, arc, ribbon, smooth, times, line, arrow } = require("../kit/shapes");
const { hut } = require("../kit/buildings");
const { tree: plant, person, crowd, cave, sack } = require("../kit/figures");
const { wood } = require("../kit/map");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const companion = "things-fall-apart", title = "Things Fall Apart";
const shared = { companion, title, author: "Chinua Achebe", category: "Classical & mythic", preview: [0, 0, 1400, 960] };
const plate = require("../../data/plates/asia.json")[companion];
const [excerpt, edition, irele, ending] = plate.sources.map(([, url]) => url);

// Chapter numbers are stable across the Anchor paperback and ebook.
// The web excerpt ends near the start of chapter 2.
const scenes = {
  1: "Unoka’s flute and debts, Okonkwo’s titles",
  2: "the assembly, Mbaino’s settlement and the layout of the household",
  3: "Unoka at the Oracle, Nwakibie’s offer and the failed harvest",
  4: "care in the first hut, the Week of Peace and the cutting of seed yams",
  5: "the broken water pot and three daughters bringing dishes",
  6: "the boys’ third bout and Chielo’s talk with Ekwefi",
  7: "the stories, Ezeudu’s warning, the forest path and Nwoye’s memory",
  8: "Maduka and Nwoye compared, Akueke’s suitor and the bride-price",
  9: "Ekwefi’s lost children, the search for the iyi-uwa and Ezinma’s fever",
  10: "the hearing at the ilo and the terms of reconciliation",
  11: "Chielo’s call, the turn at Umuachi and the ring of hills",
  12: "return from the shrine and Akueke’s uri",
  13: "Ezeudu’s funeral, the yams moved at night and the flight to Mbanta",
  14: "the cousins’ gift of seed, Amikwu’s marriage and Uchendu’s questions",
  15: "the welcome in Uchendu’s obi, the report from Abame and the two bags",
  16: "Obierika’s encounter with Nwoye, the mother’s account and the hymn",
  17: "the forest clearing, Amikwu’s report and Nwoye’s break with his father",
  18: "the Easter parties, the empty pots and the disputed charge against Okoli",
  19: "the two names given in exile, rebuilding, cassava harvest and farewell",
  20: "the sons’ summons, the daughters’ pact and the court messengers",
  21: "Brown’s school, Isaac’s teacher training and the suitors",
  22: "Enoch’s act, the gathering of the egwugwu and the church in Umuofia",
  23: "detention, Ezinma’s interrupted visit and the enlarged fine",
  24: "the path from court, food for Okonkwo and the five messengers",
  25: "the wall, Obierika’s accusation and the Commissioner’s walk back",
};
function primary(n) {
  assert(scenes[n]);
  return "Chinua Achebe, Things Fall Apart (Anchor, 1994), chapter " + n + " · " + scenes[n];
}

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
  // The kit checks the web links. The geography and each book carry the
  // same ordered bibliography, including the unlinked print references.
  const { spec } = writeSheet(dir, { id, ...shared, sources: sources.filter(s => s.startsWith("https://")),
    books, ...view, geography: { ...view.geography, sources } });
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
    ["Maduka’s victory", "Obierika’s son Maduka wins the third bout among the boys. The crowd learns his name as his teammates carry him aloft.", edition, irele],
    ["Ikemefuna’s death", "After three years in the household Ikemefuna dies at the hands of men including Okonkwo. Nwoye senses what has happened."],
    ["At Obierika’s", "After two days without food, Okonkwo goes to see his friend. He stays for the marriage negotiations."],
    ["Ekwefi remembers", "When Ezinma falls ill, the story returns to the children Ekwefi has already lost."],
    ["The hearing", "Nine egwugwu hear the dispute between Uzowulu and Mgbafo’s family."],
    ["Outside the cave", "Chielo carries Ezinma away in the night. Ekwefi follows her child and waits at the cave."],
    ["Palm wine", "At Obierika’s compound the arrival of the palm wine marks the new alliance between families."],
    ["The funeral", "At Ezeudu’s funeral Okonkwo accidentally kills the dead man’s son. His household flees to Mbanta."],
    ["His mother’s kin", "Uchendu once received his sister for burial. Now he welcomes her son Okonkwo and helps him start again."],
    ["News of Abame", "Obierika brings the proceeds of Okonkwo’s yams. In Uchendu’s obi he tells how a stranger came to Abame and what befell the people there."],
    ["A mother’s account", "Nearly two years later Obierika has seen Nwoye with the converts in Umuofia. He hears how it happened from Nwoye’s mother in Mbanta."],
    ["The Evil Forest", "The story goes back to the church in Mbanta’s Evil Forest and the break between Nwoye and his father."],
    ["The empty pots", "Women return to the church with empty pots. Two men give different accounts of the charge against Okoli. Neither offers eyewitness testimony."],
    ["The farewell feast", "At the end of his seven years in Mbanta, Okonkwo gives a feast to thank his mother’s kin."],
    ["The homecoming", "Obierika tells Okonkwo about the church and the court. When they discuss resistance, Abame comes up again."],
    ["Brown’s news", "Brown has sent Nwoye, now called Isaac, to train as a teacher in Umuru. Okonkwo drives Brown away."],
    ["The unmasking", "Enoch unmasks an egwugwu. The church destroyed in the confrontation stands in Umuofia."],
    ["The hidden 50 bags", "The Commissioner sets the fine for releasing the six men at 200 bags of cowries. The messengers demand 250. The villagers know nothing of the 50 the messengers intend to keep."],
    ["The assembly", "Okonkwo kills the head court messenger at the marketplace. The crowd lets the others go."],
    ["Obierika speaks", "Obierika leads the Commissioner to the tree behind the compound and holds him responsible for Okonkwo’s suicide. A messenger orders Obierika to be quiet."],
  ];
  words(185, 75, "Achebe’s novel", 34, "title");
  const yAt = n => 117 + (n - 1) * 30 + (n > 13 ? 22 : 0) + (n > 19 ? 22 : 0);
  for (const [part, start, end] of [["I", 1, 13], ["II", 14, 19], ["III", 20, 25]]) {
    const top = yAt(start) - 14, bottom = yAt(end) + 14;
    rule([[78, top], [65, top], [65, bottom], [78, bottom]], "gold", 2);
    words(44, (top + bottom) / 2 + 5, part, 18, "heading", "gold");
  }
  chapters.forEach(([name, note, source = edition, ...also], i) => {
    const n = i + 1, y = yAt(n), featured = [15, 16, 18, 25].includes(n);
    words(105, y + 5, String(n), 20, "label", featured ? "teal" : "ink");
    const locator = "Part " + (n < 14 ? "I" : n < 20 ? "II" : "III") + ", chapter " + n;
    add({ mark: "card", box: [128, y - 13, 212, 26], title: name, align: "left", shape: "plain", size: 20,
      ...item("ch-" + n, name, locator, note, source, ...also) });
    if (featured) rule([[127, y + 14], [315, y + 14]], "teal", 2.2);
  });
  rule([[355, 53], [355, 920]], "gold", 1.6, "double");

  function speaker(id, name, label, text, x, y, w, size, ch, note, tint = "teal") {
    add({ mark: "card", title: label, text, box: [x-w/2, y-34, w, 68], size, weight: 2.4, tint, shape: "round",
      ...item(id, name, mbanta(ch), note, edition) });
  }
  function tell(from, to, name, ch, note, via) {
    add({ mark: "link", from, to, via, bend: via ? "arc" : "straight", tint: "teal", weight: 3.8, line: "dotted", arrow: "end",
      ...item(from + "-" + to, name, mbanta(ch), note, edition) });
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
    ...item("chapter", "A chapter for Okonkwo?", plan, "The Commissioner thinks the killing of a messenger and the death of Okonkwo might almost fill a chapter in the book he plans to write.", edition, ending) });
  add({ mark: "card", box: [1048, 758, 304, 60], title: "A paragraph", size: 42, shape: "plain",
    ...item("paragraph", "The proposed paragraph", plan, "Still on the way back to court, the Commissioner reduces Okonkwo’s share to a paragraph. He is planning a book. Achebe’s twenty-five chapters remain before us.", ending, edition) });
  add({ mark: "link", from: [cx, 500], to: [cx, 634], arrow: "end", weight: 7, tint: "red",
    ...item("revision", "A change of mind", plan, "He thinks of the other material he must fit into his book. Both estimates come from this single walk.", ending, edition) });
  for (const side of [-1, 1]) rule([[cx + 137*side, 490], [cx + 25*side, 631]], "red", 1.8, "dashed");

  rule([[392, 825], [1348, 825]], "gold", 1.3);
  words(481, 865, "25 · At the tree", 15, "heading", "teal");
  add({ mark: "card", box: [390, 872, 939, 53], shape: "plain", size: 32, title: "Obierika holds the Commissioner responsible.",
    ...item("rebuke", "Obierika’s accusation", finish, "Obierika speaks of his friend’s standing in Umuofia. He blames the Commissioner for driving Okonkwo to suicide. A messenger tells him to stop talking.", edition) });
  return {
    name: "Who gets to speak?",
    geography: { chart: "diagram", archetype: "board", cartouche: [690, 105], subtitle: "The voices heard in Mbanta", spec },
    note: "Read Achebe’s chapters down the left. In the middle the dotted arrows follow a report to its listeners. On Obierika’s second visit the arrow turns back towards him. At right the Commissioner revises his plan for Okonkwo on the walk back to court.",
    limits: "The chapter margin follows reading order, including memories. The extract covers the opening. Chapter numbers refer to the full novel. Snyder quotes the final revision in chapter 25. The ruled pages are emblems of the two proposals. Their lines give no measure of length.",
  };
}
write("", voices);

// The displaced marriage with Ojiugo opens a fan below Okonkwo for
// children whose mothers cannot safely be assigned to a union.
function household(cite) {
  const nodes = [], unions = [], edges = [], routes = [];
  function node(id, name, epithet, house, generation, x, y, w, chapters, note, extra) {
    const locator = (chapters.length === 1 ? "Chapter " : "Chapters ") + chapters.join(", ");
    const refs = extra?.refs || cite(...chapters.map(primary));
    nodes.push({ id, name, epithet, house, generation, at: [x, y], w, h: 56, size: 18, locator, note, refs, ...extra });
  }
  const tie = (from, to, kind, label, note, more) => edges.push({ from, to, kind, label, note, ...more });
  const marry = (a, b, children, note, more) => unions.push({ partners: [a, b], children, kind: "marriage", note, ...more });

  node("iweka", "Iweka", "A visitor to Mbanta", "friend", 0, 102, 163, 133, [15],
    "Uchendu remembers Obierika’s father coming often to see his friends in Mbanta. Hearing the son introduced, he turns that memory into a reproach to younger men who seldom travel.");
  node("uchendu", "Uchendu", "Maternal uncle", "mbanta", 0, 367, 163, 165, [14, 15, 17, 19],
    "He received his sister’s body for burial. Years later he makes room for her son, hears Obierika’s account of Abame and intervenes when Okonkwo attacks Nwoye. As the oldest relative at the farewell feast he breaks the kola nut.");
  node("grandmother", "Okonkwo’s mother", "Buried in Mbanta", "mbanta", 0, 702, 163, 187, [3, 14],
    "She and her two daughters grow crops while her son struggles to establish a barn. The boy who wept when she was brought home for burial comes back as a father with a family to shelter.");
  node("unoka", "Unoka", "The flute player", "family", 0, 932, 163, 140, [1, 3, 8, 17],
    "Music fills the two or three moons after harvest. Unoka dies in debt and without a title. When Okonkwo worries about Nwoye, he and Obierika both think of Unoka. Neither says the name aloud.",
    { refs: cite(excerpt, primary(1), primary(3), primary(8), primary(17)) });
  tie("uchendu", "grandmother", "kin", "Siblings", "Chapter 14 · Uchendu is the younger brother of Okonkwo’s mother.", { pinLabel: true });
  tie("grandmother", "okonkwo", "parent", "Mother", "Chapter 14 · Her kin receive her son in exile.");
  tie("unoka", "okonkwo", "parent", "Father", "Chapters 1 and 3 · His son must build up a barn without an inheritance.");

  node("njide", "Njide", "Eldest daughter", "mbanta", 1, 193, 273, 116, [14],
    "She comes from Obodo to join the daughters of the family for Amikwu’s marriage. While her father holds the ancestral staff, Njide puts the questions to the bride.");
  node("akueni", "Akueni", "Uchendu’s daughter", "mbanta", 1, 335, 273, 129, [14],
    "When Okonkwo sits among his cousins, Uchendu asks him to consider what Akueni has endured in bearing and losing twins. He leaves the question of their number to her.");
  node("amikwu", "Amikwu", "Youngest son", "mbanta", 1, 474, 273, 108, [14, 17],
    "One of five sons who each give their cousin three hundred seed yams. Later Amikwu passes the church on his way back from a neighbouring village. He goes straight to his cousin’s hut with news of Nwoye.");
  node("bride", "The bride", "At the isa-ifi", "mbanta", 1, 635, 273, 113, [14],
    "She sits inside the circle of twenty-two daughters of the family. She answers Njide and swears on the staff. Amikwu takes her to his hut after this last rite. The scene supplies no personal name.");
  tie("uchendu", "njide", "parent", "Father", "Chapter 14 · His eldest daughter leads the questioning.");
  tie("uchendu", "akueni", "parent", "Father", "Chapter 14 · A father invokes his daughter’s experience of loss.");
  tie("uchendu", "amikwu", "parent", "Father", "Chapter 14 · The last marriage rite falls after Okonkwo’s arrival.");
  marry("amikwu", "bride", [], "Chapter 14 · Njide questions the bride before her marriage to Njide’s brother is completed.");

  node("akueke-mother", "Akueke’s mother", "Host at the uri", "friend", 1, 115, 402, 171, [8, 12],
    "Her daughter comes back to the fire after greeting Ibe’s family. The mother makes her take off the waist beads before she cooks. When the guests bring wine, mother and daughter go round the circle together.");
  node("obierika", "Obierika", "Okonkwo’s friend", "friend", 1, 324, 402, 145, [6, 8, 12, 13, 15, 16, 25],
    "Maduka and Akueke have different mothers. At home after the destruction of his friend’s compound, Obierika remembers twins he once abandoned. He visits the exiles twice and speaks up for his friend at the tree.", { major: true });
  node("mother", "Nwoye’s mother", "The first wife", "family", 1, 554, 402, 174, [2, 4, 7, 9, 16],
    "She takes Ikemefuna into her hut, feeds Ojiugo’s children and tells stories Nwoye is reluctant to give up. When Obierika asks what has become of her eldest son she gives him the fragments of the story he can get.", { major: true });
  node("okonkwo", "Okonkwo", "Unoka’s son", "family", 1, 802, 402, 143, [1, 2, 3, 4, 5, 14, 16, 17, 20],
    "The two barns of chapter 1 cost years of work. Okonkwo wants his eldest son to become a farmer. When Nwoye leaves, the father fears for the future of his own ancestral shrine. He refuses to discuss the boy with Obierika.",
    { major: true, refs: cite(excerpt, ...[2, 3, 4, 5, 14, 16, 17, 20].map(primary)) });
  node("ekwefi", "Ekwefi", "The second wife", "family", 1, 1091, 402, 151, [5, 9, 11, 12, 19],
    "Ezinma’s fever recalls nine earlier deaths in infancy. Ekwefi watches the medicine pot, follows her child to the cave and waits on the ledge. In Mbanta mother and daughter work with Obiageli to bring in the cassava.");
  node("anene", "Anene", "Ekwefi’s first husband", "anene", 1, 1082, 526, 153, [5, 11],
    "Ekwefi remembers him while waiting outside the cave. When she first wanted to marry Okonkwo he could not afford the bride-price. Two years into her marriage to Anene she went to Okonkwo’s door on the way to fetch water.");
  node("ojiugo", "Ojiugo", "The youngest wife", "family", 1, 1281, 402, 147, [4, 5, 12, 19],
    "Okonkwo beats her during the Week of Peace. The senior wife who fed her children sets out with her for Akueke’s celebration. They later share responsibility for provisions at the feast in Mbanta.");
  node("nkechi", "Nkechi", "The third dish", "family", 2, 1281, 526, 131, [4, 5, 12],
    "Nkechi brings her father his third dish, after Obiageli and Ezinma. Achebe identifies her as the third wife’s daughter. The morning of the uri finds Ojiugo setting out with two children.");
  tie("iweka", "obierika", "parent", "Father", "Chapter 15 · Uchendu recognises an old friend’s son when Okonkwo introduces him.", { via: [[83, 302], [324, 346]] });
  tie("mother", "obierika", "bond", "Tells him", "Chapter 16 · She tells Obierika what led Nwoye to the converts.", { pinLabel: true, dotted: true });
  marry("mother", "okonkwo", ["nwoye"], "Chapters 4 and 9 · Nwoye is the eldest son. Ekwefi remembers a celebration for the first wife’s three sons.", { busY: 618 });
  marry("okonkwo", "ekwefi", ["ezinma", "onwumbiko", "ozoemena", "onwuma"],
    "Chapter 9 · Three of the nine children Ekwefi lost are named in the account of Ezinma’s fever. Ezinma is the survivor. The line groups the named children without implying birth order.", { busY: 617 });
  marry("okonkwo", "ojiugo", ["nkechi"], "Chapters 4, 5 and 12 · Ojiugo is the third wife. Her daughter’s dish follows those of the other two wives.", { at: [1187, 325], bridge: true, busY: 480 });
  marry("ekwefi", "anene", [], "Chapters 5 and 11 · This is the earlier marriage Ekwefi left. Her named children belong to her household with Okonkwo.", { label: "Earlier marriage" });

  node("ukegbu", "Ukegbu", "Ibe’s father", "inlaws", 1, 93, 526, 116, [8],
    "He jokes about three palm trees lost while his son was learning to tap. As the negotiations begin he takes the broomsticks outside to confer with Ibe and his brother.");
  node("ibe", "Ibe", "The suitor", "inlaws", 2, 93, 702, 116, [8, 12],
    "He pours the wine, serving Ukegbu first. On the evening of the uri he arrives behind the pot bearers with his elders. His family will host the bride for seven market weeks.");
  node("akueke", "Akueke", "Maduka’s half-sister", "friend", 2, 225, 526, 127, [8, 12],
    "She brings kola to her father’s eldest brother before greeting her suitor. Twenty bags of cowries settle the negotiation. At the later uri her in-laws arrive with fifty pots of wine.");
  node("maduka", "Maduka", "Obierika’s son", "friend", 2, 370, 526, 127, [6, 8, 12],
    "His victory in the boys’ wrestling earns Okonkwo’s handshake. He runs errands during the marriage negotiations for his half-sister. Before the guests arrive with wine, he sweeps the ground outside his father’s obi.",
    { refs: cite(edition, irele) });
  marry("akueke-mother", "obierika", ["akueke"], "Chapters 8 and 12 · Akueke brings kola to her father’s guests and returns to her mother’s hut. Maduka is her half-brother.");
  tie("obierika", "maduka", "parent", "Father", "Chapter 6 · The crowd learns the young wrestler is Obierika’s son.");
  tie("ukegbu", "ibe", "parent", "Father", "Chapter 8 · Ukegbu speaks for his son in the bride-price negotiations.");
  tie("ibe", "akueke", "bond", "Suitor", "Chapters 8 and 12 · Her suitor helps settle the terms. The uri ends with a stay at his family’s home.", { pinLabel: true });

  node("ikemefuna", "Ikemefuna", "From Mbaino", "mbaino", 2, 418, 702, 151, [2, 4, 7],
    "His father took part in the killing at Mbaino. He remembers his mother and little sister as he walks with Okonkwo behind him. After three years in the new household he calls Okonkwo father.");
  node("nwoye", "Nwoye", "Later called Isaac", "family", 2, 651, 702, 138, [2, 4, 7, 16, 17, 21],
    "He counts seed yams with Ikemefuna and senses the loss when his father returns alone. Obierika later finds him among the missionaries in Umuofia. By Brown’s visit the eldest son has been sent to Umuru to train as a teacher.",
    { major: true, aliases: ["Isaac"], forms: [{ name: "Isaac", kind: "alias", context: "Chapter 21 · Brown’s visit", refs: cite(primary(21)) }] });
  tie("mother", "ikemefuna", "foster", "Cares for", "Chapter 2 · The first wife takes the boy from Mbaino into her hut.", { pinLabel: true });
  tie("ikemefuna", "nwoye", "bond", "Companions", "Chapter 4 · They count seed yams together.", { pinLabel: true });

  node("nneka", "Nneka", "First born in exile", "family", 2, 742, 496, 112, [14, 19],
    "Okonkwo uses the name honouring mothers that Uchendu asked him to explain. Chapter 19 says he chose it out of courtesy to his hosts. The pregnant woman of the same name in chapter 17 is Amadi’s wife.");
  node("nwofia", "Nwofia", "Born two years later", "family", 2, 806, 571, 121, [19],
    "Two years after Nneka, Okonkwo gives this son a name that casts Mbanta as wilderness. The naming passage identifies the father of both children but leaves their mothers unstated.");
  node("obiageli", "Obiageli", "Ezinma’s half-sister", "family", 2, 874, 496, 122, [5, 19, 20],
    "At the festival she brings the first wife’s food from her mother’s hut. At the cassava harvest she is called Ojiugo’s daughter. The chart leaves the maternal link open. Ezinma later persuades her to wait to marry in Umuofia.");
  tie("okonkwo", "nneka", "parent", "Father", "Chapter 19 · The first child born to Okonkwo in exile takes a name honouring his mother’s people.");
  tie("okonkwo", "nwofia", "parent", "Father", "Chapter 19 · The second name suggests how far the father feels from his own land.");
  tie("okonkwo", "obiageli", "parent", "Father", "Chapters 5 and 20 · Okonkwo hears her advice at dinner and later asks Ezinma to speak to her.");
  node("ezinma", "Ezinma", "Ekwefi’s survivor", "family", 2, 876, 702, 119, [5, 9, 11, 12, 20, 23, 24],
    "As a child she is carried to the cave. Later she understands her father’s request to postpone marriage. She cuts short a visit to her future in-laws when he is detained, seeks news from Obierika’s house and brings food after his release.");
  node("onwumbiko", "Onwumbiko", "A plea to Death", "family", 2, 1015, 702, 137, [9],
    "Ekwefi gives birth to her third child while staying with her own mother. Her plea fails in the fifteenth month. Okagbue takes the child’s body away for burial in the Evil Forest. The account of his intervention precedes the search for Ezinma’s buried stone.");
  node("ozoemena", "Ozoemena", "The next child", "family", 2, 1161, 702, 127, [9],
    "Born after Onwumbiko, this daughter receives a name asking that the loss not recur. She dies in her eleventh month. Ekwefi loses two more children before the next name given in the passage.");
  node("onwuma", "Onwuma", "A name of defiance", "family", 2, 1296, 702, 121, [9],
    "After the children whose names plead for life, Ekwefi gives this child a name conceding Death its choice. The change measures the mother’s despair during the remembered sequence of losses.");

  // A route follows one question through the family. Each change of
  // speaker has a chapter and a link to the corresponding board entry.
  function reading(id, name, note, steps) {
    const visits = steps.map(([key, who, ch, label, point, observation, ...also]) => ({
      id: id + "/" + key, place: nodes.find(n => n.id === who).name, label,
      locator: "Chapter " + ch + " · " + point, note: observation, refs: cite(primary(ch), ...also),
      links: [{ label: "Read chapter " + ch + " on the board", hash: "#" + companion + "?item=ch-" + ch }],
    }));
    routes.push({ name, note, visits, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))] });
  }
  reading("barn", "Who will inherit the farm?",
    "Okonkwo has to earn the seed his father cannot give him. His plans for the next generation reach from the barn to the shrine. Follow the son who instead goes to school.", [
      ["music", "unoka", 1, "A season for music", "Okoye comes to collect", "In the interval after harvest Unoka can travel with his fellow musicians. His visitor shares that love of music but needs money to take a title. Unoka puts off repaying him.", excerpt],
      ["share", "okonkwo", 3, "Eight hundred seed yams", "Nwakibie’s decision", "Without an inherited barn Okonkwo must ask another man for seed. Nwakibie offers twice what he hoped for. It is his own earlier seed that the first drought destroys."],
      ["crop", "grandmother", 3, "A household to feed", "the return on sharecropping", "Okonkwo receives a third of the crop. His mother and sisters grow beans, cassava and coco-yams. What he gives his mother also goes to feed his father."],
      ["cut", "nwoye", 4, "A lesson with the knife", "the days after the Week of Peace", "His father knows the two boys cannot yet judge the cuts. He threatens Nwoye anyway, measuring the boy against the farmer he remembers being at the same age."],
      ["bout", "maduka", 6, "He wins in a flash", "the third pair of boys", "The fall happens too quickly for the spectators to describe the throw. Okonkwo leaps up and sits down again. The crowd learns the winner’s name and his father’s together.", edition, irele],
      ["comparison", "okonkwo", 8, "Another man’s son", "a handshake at Obierika’s", "Maduka’s victory prompts Okonkwo to tell his friend what kind of son he wishes he had. He praises Ezinma’s spirit in the same breath."],
      ["answer", "obierika", 8, "An unspoken resemblance", "before the visit of the suitor", "Obierika advises patience. When Okonkwo blames the boy’s mother, his friend thinks of Nwoye’s grandfather. The reader hears a thought the father also has and suppresses."],
      ["ashes", "okonkwo", 17, "A shrine without offerings", "the log fire", "He imagines all his sons following Nwoye. In that imagined future he waits with his own forebears for sacrifices that never come."],
      ["college", "nwoye", 21, "A different occupation", "Brown calls after the homecoming", "Brown thinks his news will please a father. He has sent Isaac to the training college for teachers. Okonkwo threatens him if he comes again."],
    ]);
  reading("care", "Who calls him father?",
    "The clan’s decision gives the boy from Mbaino a place in a household. What follows changes the meaning of father for both boys.", [
      ["mother", "ikemefuna", 2, "A parting in Mbaino", "men speak quietly to his father", "The narrator tells us what his father did. Ikemefuna sees his mother weep but cannot understand why strangers have come for him."],
      ["hut", "mother", 2, "A question left open", "the handover", "The senior wife wants to know how long the boy will stay. Her husband silences the question. She takes Ikemefuna into her hut."],
      ["work", "nwoye", 7, "Two audiences", "the stories in the obi", "Nwoye and Ikemefuna listen to Okonkwo’s tales of warfare. Nwoye hides how much he still loves his mother’s song about Vulture’s appeal for rain."],
      ["warning", "okonkwo", 7, "Ezeudu’s warning", "outside the hut", "The elder asks him to abstain because of the name the boy gives him. The father who told Nwoye stories of killing goes with the party anyway."],
      ["sister", "ikemefuna", 7, "Three years missing", "the sandy path", "He revises his little sister’s age from three to six in his mind. Imagining his mother thanking Okonkwo for his care, he expects a reunion that will never take place."],
      ["hymn", "nwoye", 16, "A question returns", "the missionaries sing", "The hymn gives Nwoye relief from the linked memories of Ikemefuna’s death and the crying twins. The account follows his repudiation of his father in conversation with Obierika."],
      ["witness", "mother", 16, "A mother speaks", "Obierika asks in Mbanta", "Okonkwo refuses to discuss the matter. The woman who was told simply to take the stranger’s child now gives the visitor what she knows of her own son’s departure."],
    ]);
  reading("refuge", "What passes through the mother’s line?",
    "The son comes back to his mother’s relatives. Land, seed and protection pass through that connection, even as he dreams of returning to his father’s land.", [
      ["burial", "grandmother", 14, "The first return", "Uchendu recognises the exile", "Her brother remembers the farewell a boy cried when they brought her body home. That earlier visit explains how long the bond has gone unused."],
      ["ground", "uchendu", 14, "Room to rebuild", "after the account of the shooting", "His nephew can build and farm here. The displaced household sets up the symbols of its male ancestors on land supplied by the mother’s family."],
      ["seed", "amikwu", 14, "Five equal gifts", "before the first rain", "The youngest son and his four brothers provide seed for their cousin. Each contributes three hundred yams. No share of the crop is stipulated here."],
      ["daughters", "njide", 14, "The returning daughters", "the confession ceremony", "Uchendu’s eldest daughter makes a journey of nearly half a day. She leads the questioning at her brother’s marriage before her father calls sons and daughters together."],
      ["loss", "akueni", 14, "Who has suffered most?", "the end of the family meeting", "Uchendu names Akueni after recalling the twenty-two children he has buried. He asks Okonkwo to put his own misfortune beside his cousin’s losses."],
      ["protection", "uchendu", 17, "A voice from outside", "the assault on Nwoye", "Amikwu has made the report that provokes Okonkwo. It is Amikwu’s father who orders him to let the boy go. Nwoye walks out."],
      ["courtesy", "nneka", 19, "An answer in a name", "the first birth in exile", "The name acknowledges the place of a mother that Uchendu defended. The narrator remarks on the father’s wish to be polite to the family sheltering him."],
      ["distance", "nwofia", 19, "The second name", "two years after Nneka", "His son’s name records the father’s estrangement. The very next account concerns sending money for huts in Umuofia, work he can entrust to his friend."],
    ]);
  reading("wine", "A brother, a half-sister and two fathers",
    "Follow a proposed alliance from a son’s errand to the departure of the bride. The families negotiate with sticks, then join in a circle around the wine.", [
      ["errand", "maduka", 8, "Sent for kola", "the suitor’s arrival", "Obierika sends his son to Akueke’s mother. The boy’s speed starts a comparison with his own father. His half-sister returns with him."],
      ["greeting", "akueke", 8, "A dish changes hands", "greeting the visitors", "She gives the kola and pepper to her father’s eldest brother, then greets the suitor and his relatives before returning to her mother."],
      ["offer", "obierika", 8, "Thirty sticks", "after the pot of wine", "The bride’s father makes the opening offer without naming a sum. His eldest brother Machi later adds ten sticks to what the other party returns."],
      ["counter", "ukegbu", 8, "Fifteen sticks", "the whispered conference", "The suitor’s father consults his son and brother before halving the bundle. The bargainers reach twenty bags of cowries by dusk."],
      ["kitchens", "akueke-mother", 12, "A village to feed", "daybreak on the day of the uri", "The bride’s mother receives help from women and children across households. Nwoye’s mother and Ojiugo bring food, their children bring water."],
      ["circle", "ibe", 12, "Fifty pots", "the two semicircles", "Ibe arrives with his elders after the pot bearers. The two families complete a circle. At night his party takes the bride home for a stay of seven market weeks."],
    ]);
  reading("daughters", "Daughters at the centre of the household",
    "The meals go to one man from three huts. Years later a daughter carries a request to her sister and food to a prisoner just released.", [
      ["pot", "obiageli", 5, "A broken water pot", "the children arrive at the gate", "Ikemefuna stops the boys from giving away how the pot broke. Obiageli later advises her father against talking while eating, with an authority he approves."],
      ["dish", "nkechi", 5, "Last to enter", "the third meal", "The first wife’s dish is carried away as Okonkwo starts the second. Nkechi now comes in with the third. Each meal connects a different hut to the obi."],
      ["losses", "ekwefi", 9, "Nine children before Ezinma", "the mother remembers", "The naming ceremony has come to promise little to her. Onwumbiko, Ozoemena and Onwuma preserve stages in a mother’s changing way of addressing death."],
      ["door", "anene", 11, "A memory outside the cave", "Okonkwo appears on the path", "His arrival reminds Ekwefi of her earlier marriage. On a morning when she set out to fetch water, she went instead to Okonkwo’s house. The memory comes as both parents keep watch for Ezinma."],
      ["ledge", "ezinma", 11, "A mother at the threshold", "the priestess enters the cave", "Chielo carries the child into the hillside. Ekwefi decides that a cry from Ezinma would take her inside too. She sits outside waiting and finds Okonkwo has come as well."],
      ["field", "obiageli", 19, "The three harvesters", "the wet cassava leaves", "Obiageli teases her about dissolving like salt. The two girls and Ekwefi carry their harvest to the women’s wells in the stream for the farewell feast."],
      ["pact", "ezinma", 20, "A sister persuaded", "the suitors in Mbanta", "Ezinma explains their father’s wish for both daughters to wait. Obiageli agrees. Their father expects their eventual marriages to help restore his standing."],
      ["news", "obierika", 23, "Back from her future in-laws", "the news of imprisonment", "A rumour that her father will hang cuts short a visit meant to last twenty-eight days. She finds Obierika absent but takes comfort from what his wives tell her."],
      ["meal", "ezinma", 24, "A meal in silence", "return from the courthouse", "He eats to please the daughter who has brought his food. Obierika encourages him while the others see what the warder’s whip has done to his back."],
    ]);
  reading("friend", "A friend’s obligations",
    "Obierika honours a claim of friendship his own father would have recognised. More than once his obligations to the clan pull him the other way.", [
      ["barn", "obierika", 13, "A place for the yams", "the night of Ezeudu’s funeral", "Obierika opens his barn to his friend’s harvest. At daybreak he joins the men who destroy the old barn and the rest of the compound."],
      ["debt", "iweka", 15, "A father remembered", "Uchendu greets the visitor", "When Okonkwo introduces Obierika in Mbanta, Uchendu recalls his father’s many friends here. This visit renews an older link between clans."],
      ["company", "uchendu", 15, "A welcome and a warning", "after the kola nut", "Three visitors sit with him. One remembers a silent stranger at Abame, Obierika a stranger who could not be understood. Uchendu’s story of the kite turns on the first account."],
      ["accounts", "okonkwo", 15, "What his friend has done", "the explanation of the two bags", "After the meal Okonkwo learns which yams Obierika sold and which he distributed to sharecroppers. His friend promises to keep doing this every year."],
      ["building", "obierika", 19, "Two huts, with limits", "the last heavy rains", "He confirms that two huts are ready for the family. His friend can delegate this work. A man must build his own obi and outer walls or inherit them from his father."],
      ["return", "okonkwo", 24, "The walk to the meeting", "at the roadside obi", "He calls for his friend and the two men survey the enormous gathering. When Okonkwo kills the head messenger, the crowd lets the others go."],
      ["tree", "obierika", 25, "A last service", "behind the red wall", "He asks outsiders to take down and bury his friend because the clansmen cannot touch the body. He accuses the Commissioner before a messenger orders him to be silent."],
    ]);
  const strips = bands([217, 401, 618],
    ["The two families remember", "Two households in Umuofia", "Marriage and descent"], { half: 54 });
  strips[0].top = 105;
  strips[0].bottom = 314;
  strips[2].top = 461;
  strips[2].bottom = 763;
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
    { name: "Uchendu’s two welcomes", locator: "Chapter 14", refs: cite(primary(14)),
      note: "Uchendu once received his sister for burial. He now receives her son and his family.",
      marks: [text(1196, 132, "Two homecomings", 28), text(1196, 165, "First he buries his sister.", 21, true),
        text(1196, 191, "Then he shelters her son.", 21, true)] },
    { name: "Obierika listens", locator: "Chapter 16", refs: cite(primary(16)),
      note: "Obierika goes to see his friend about Nwoye. His friend’s first wife gives him the story.",
      marks: [text(263, 657, "A friend asks", 22), text(258, 685, "The father says nothing.", 16, true),
        text(258, 710, "The mother answers.", 16, true)] },
    { name: "Counting the seeds", locator: "Chapter 4 · after the Week of Peace", refs: cite(primary(4)),
      note: "The boys bring yams from the barn in long baskets and count the prepared seeds in groups of four hundred. The baskets here stand for the work they share.",
      marks: [...basket(236, 848), ...basket(1164, 848), text(700, 845, "The boys count together", 32),
        text(700, 882, "Four hundred seed yams to a group.", 24, true)] },
  ];
  return {
    name: "Nwoye’s mother speaks",
    note: "In Mbanta Obierika turns to the same woman who once took Ikemefuna into her hut. Follow her line of care down to the boy from Mbaino and the line of descent to her son Nwoye. Her husband refuses to talk about Nwoye. She will.",
    routes,
    limits: "Each reading follows a family question across chapters. The chart names the children the narrative singles out and groups others in the notes. The three children below Okonkwo alone have no secure maternal line here. Chapters 5 and 19 give conflicting indications for Obiageli. Chapter 19 names only the father of Nneka and Nwofia. The three names beside Ezinma are among the nine children Ekwefi lost. Isaac is Nwoye’s later name. Chapter references follow Anchor (1994), checked in an unofficial ebook transcription.",
    geography: { chart: "genealogy", cartouche: [700, 58], subtitle: "Things Fall Apart · three generations",
      houses: [{ id: "family", name: "Okonkwo’s family", color: "#924632" }, { id: "mbanta", name: "Maternal kin", color: "#285e5a" },
        { id: "friend", name: "Obierika’s family", color: "#3d547a" }, { id: "mbaino", name: "Mbaino", color: "#84581b" },
        { id: "inlaws", name: "Ibe’s family", color: "#66386c" },
        { id: "anene", name: "Earlier marriage", color: "#586338" }],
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
    ["Umuofia forest", 267, 84, 0, 29], ["Outer path", 548, 260, 61, 1],
    ["Deep forest", 537, 106, 15, 30], ["Spirit house", 83, 440, 0, 25],
    ["Village ilo", 254, 441, 0, 29], ["Udala tree", 293, 598, -7, 28],
    ["Mbanta market", 1197, 492, 25, 27], ["Cassava farm", 1288, 612, -14, 39],
    ["Umuru", 950, 90, 0, 29],
    ["Mbaino", 715, 168, 0, 37], [home, 414, 378, 0, 39], ["Umuachi", 110, 110, 0, 30],
    ["Cave mouth", 129, 326, 0, 34], [umi, 386, 512, -23, -15], [exile, 1040, 458, 36, 30],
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
  const toFriend = [[408,441],[416,524],[491,636],[504,753]];
  const downPath = [[351,449],[309,537]];
  const egress = [[234,681],[225,587],[292,537]];
  // Existing visit locators carry either a chapter or a two-chapter scene.
  function sourcesAt(locator) {
    const [, first, last] = locator.match(/^Chapters? (\d+)(?:(?:–| and )(\d+))?/);
    const chapters = [Number(first), ...(last ? [Number(last)] : [])];
    return cite(...chapters.map(primary), ...(chapters.includes(1) ? [excerpt] : []),
      ...(chapters.includes(2) ? [edition] : []));
  }
  const stop = (place, slug, label, locator, note, target) => ({
    place, slug, label, locator, note, refs: sourcesAt(locator),
    ...(target && { links: [{ label: target[1], hash: "#" + companion + "?item=" + target[0] }] }),
  });
  function travel(slug, name, time, note, stops, legs, tint = "#775537", weight = 4) {
    const visits = stops.map(({ slug: scene, ...rest }) => ({ ...rest, id: slug + "/" + scene }));
    routes.push({ name, time, note, stops: visits.map(v => v.place), visits, tint, major: true, refs: [...new Set(visits.flatMap(v => v.refs))] });
    assert.equal(legs.length, visits.length-1);
    legs.forEach((leg, i) => {
      const from = visits[i].place, to = visits[i+1].place;
      if (typeof leg === "string") {
        passages.push({ from, to, break: leg, directed: true, names: [name] });
        return;
      }
      // Journeys can revisit the same stretch. Give it one passage, and
      // leave the less prominent crossings to the reader’s selection.
      const drawn = Array.isArray(weight) ? weight[i] : weight;
      const points = smooth([anchors[from], ...leg, anchors[to]], drawn ? 21 : 11);
      const via = points.slice(1, -1).map(point => point.map(Math.round));
      const existing = passages.find(p => p.from === from && p.to === to && p.names.includes(name));
      if (existing) {
        assert.deepEqual(existing.via, via);
        return;
      }
      passages.push({ from, to, via, directed: true, names: [name] });
      if (!drawn) return;
      const j = Math.floor(points.length / 2);
      paths.push(shape(ribbon(points, drawn), "roof", tint),
        shape(arrow([points[j-1], points[j]], { tail: drawn, neck: drawn, head: drawn+14, length: 13 }), "roof", tint));
    });
  }

  travel("unoka", "Unoka and the Oracle", "Chapters 1 and 3",
    "These memories of the flute player reach from a visit about money to a visit about failed crops. They are separate episodes.",
    [stop(umi, "credit", "A neighbour comes to collect", "Chapter 1 · the chalk marks",
      "Unoka will play his flute after the harvest. Okoye also plays, but he needs cash for a title. Unoka points to larger debts and gives him nothing.", ["ch-1", "Okoye’s request"]),
    stop("Cave mouth", "harvest", "A farmer’s question", "Chapter 3 · the shrine of Agbala",
      "People crawl through an opening in the hillside to consult the Oracle. Unoka asks about his poor harvests. The priestess tells him that others travel farther and work harder for their crops.", ["ch-3", "The son’s predicament"]),
    stop("Umuofia forest", "flute", "The flute goes with him", "Chapter 3 · Unoka’s last illness",
      "His swelling means he must be carried to the Evil Forest. This forest belongs to the account of Unoka in Umuofia. The missionaries later receive land in a different forest in Mbanta.")],
    ["Chapter 3 looks back to a consultation. Its date relative to Okoye’s visit is unspecified.",
     "Unoka is carried away during his last illness. No journey from the shrine to the forest is described."]);
  travel("arrival", "Ikemefuna", "Chapters 2, 4 and 7",
    "Umuofia takes the boy from Mbaino. After three years of life in the household the men take him beyond the village. Only in imagination does he reach home again.",
    [stop("Mbaino", "boy", "From Mbaino", "Chapter 2 · the settlement",
      "After Ezeugo reports the killing of Udo’s wife, Okonkwo goes to Mbaino. He returns two days later with Ikemefuna and a girl who will go to Udo. The boy cannot understand what his father has done.", ["ch-2", "The morning assembly"]),
    stop(home, "hut", "In the first wife’s hut", "Chapters 2 and 4 · the compound and seed baskets",
      "Behind the only gate stands Okonkwo’s obi. The three wives’ huts form a half moon behind it. Nwoye’s mother takes the boy to hers. In time he and Nwoye count seed yams together.", ["ch-4", "The boys in the barn"]),
    stop("Outer path", "wine", "A pot carried between armed men", "Chapter 7 · the outskirts of Umuofia",
      "The men have collected him from the compound with a pot of palm wine. The conversation that filled the start of the walk dies away. The sand grows hot beneath their feet."),
    stop("Deep forest", "blow", "The first blow", "Chapter 7 · among the tall trees",
      "The narrow path leads among climbers and giant trees. When another man strikes him, Ikemefuna runs to Okonkwo. In spite of Ezeudu’s warning, Okonkwo cuts him down.", ["ch-7", "What Nwoye senses"])],
    [[[604,186],[574,330],[511,376]], [[503,354],[544,316]], [[513,184],[508,152],[506,108]]]);
  travel("ilo", "Ekwefi and Chielo", "Chapters 5–6 and 11",
    "The women who share a market stall recognise one another in the wrestling crowd. Later Ekwefi can scarcely recognise her friend in the priestess.",
    [stop(home, "fire", "The drums begin", "Chapter 5 · the second day of the New Yam Festival",
      "As mother and daughter prepare a fowl, Ekwefi looks forward to the wrestling. That is how Okonkwo first caught her attention, years before she came to live with him.", ["ch-5", "The festival"]),
    stop("Village ilo", "drums", "A pause between bouts", "Chapter 6 · beside the wrestling circle",
      "The drummers sit by the silk-cotton tree facing the elders. After Maduka’s victory the pause gives Ekwefi time to notice Chielo beside her. Chielo asks how Ezinma is faring.", ["ch-6", "Maduka’s victory"]),
    stop(market, "shed", "Their shared shed", "Chapter 6 · the account of their friendship",
      "The narrator remembers the two women sharing a shed. Chielo sometimes buys beancakes for Ezinma and sends them home with Ekwefi."),
    stop(home, "claim", "A different voice", "Chapter 11 · the call for Ezinma",
      "Chielo now speaks for Agbala. She refuses Ekwefi permission to accompany her. The woman who once sent food home for the child carries her away.", ["ch-11", "The cave"])],
    [[[342,402],[293,429]], "A description of their daily work, with no trip to market during the match.",
      "The night visit comes in a later chapter."], "#875439", 3);
  travel("bargain", "The fathers negotiate", "Chapters 8 and 12",
    "Follow Okonkwo to his friend’s house after the killing, then follow the young couple’s party after the uri. The two visits mark different stages of the alliance.",
    [stop(home, "rest", "Too much time to think", "Chapter 8 · the days after the killing",
      "Okonkwo has already covered the wall against the rains with the boys’ help. With little work to do before planting, he sets out to see a friend."),
    stop("Obierika’s obi", "sticks", "An invitation to stay", "Chapter 8 · the bride-price",
      "Obierika asks him to join the negotiations. Ukegbu and Obierika’s family bargain with broomsticks. By dusk they agree on twenty bags of cowries for Akueke.", ["ch-8", "A visit to Obierika"]),
    stop(home, "cocks", "A courtesy call", "Chapter 12 · departure after the uri",
      "Fifty pots of wine have arrived for the later celebration. On the way out of the village the guests make courtesy calls with the bride. Okonkwo presents them with two cocks.", ["ch-12", "Palm wine"])],
    [toFriend, [...toFriend].reverse()], "#874a3e", 0);
  travel("stone", "Ezinma leads the search", "Chapter 9",
    "While Ezinma lies ill, the narrative recalls a walk when the medicine man let her lead the household away from the very spot she was to point out.",
    [stop(home, "start", "Where did she bury it?", "Chapter 9 · Okagbue’s remembered visit",
      "The family hopes that finding the child’s iyi-uwa will put an end to repeated loss. Okagbue asks her to lead the way. Her parents walk behind him."),
    stop("Udala tree", "turn", "A turn into the bush", "Chapter 9 · off the road to the stream",
      "Ezinma takes a left towards the stream, then another left at the big udala. The crowd follows through the creepers until she turns round. No stone is dug up here."),
    stop(home, "orange", "The orange tree", "Chapter 9 · back outside the obi",
      "After retracing her steps she points to the ground by the orange tree. The digging takes place here. In the present of the chapter Okonkwo has gone to collect plants for her fever.", ["ch-9", "Ekwefi remembers"])],
    [downPath, [...downPath].reverse()], "#875439", 0);
  travel("hearing", "The nine judges", "Chapter 10",
    "The hearing moves between the open circle and the house whose entrance faces the forest. Mgbafo’s brothers and Uzowulu’s party wait outside while the judges confer.",
    [stop("Village ilo", "sides", "Two sides of the dispute", "Chapter 10 · before the stools",
      "Mgbafo stands with her three brothers opposite her husband and his relatives. Two neighbours confirm the beating when called to speak."),
    stop("Spirit house", "consult", "Consultation", "Chapter 10 · behind the painted wall",
      "The crowd sees the decorated back of the house. The nine egwugwu withdraw there together. A long silence follows."),
    stop("Village ilo", "wine", "A conditional return", "Chapter 10 · after the gong and flute",
      "Evil Forest tells Uzowulu to take wine to his in-laws and ask his wife to return. Her brother is to let her go if he comes with wine. The novel leaves the outcome open.", ["ch-10", "The hearing"])],
    [[[190,407],[111,406]],[[113,425],[193,420]]], "#875439", [3, 0]);
  travel("night", "Chielo and Ezinma", "Chapters 11–12",
    "Ekwefi follows by ear. She hears the priestess salute Umuachi before they turn towards the caves. Both parents follow their daughter home.",
    [stop(home,"call","The interrupted story","Chapter 11 · at home","Chielo calls for Ezinma during the evening’s storytelling. Ekwefi goes out through Okonkwo’s hut and follows the sound of the priestess’s voice.", ["ch-11","Ekwefi follows"]),
      stop("Umuachi","salute","The priestess calls","Chapter 11 · Umuachi","Ekwefi’s guess that they are heading for the farthest village finds confirmation when she hears Chielo greet Umuachi. The priestess doubles back before turning for the caves."),
      stop("Cave mouth","wait","Ekwefi waits","Chapter 11 · the cave","Chielo’s voice echoes as the path enters a gap in the surrounding hills. She carries Ezinma inside. Ekwefi sits on a ledge at the cave mouth, where Okonkwo finds her."),
      stop(home,"bed","The sleeping child","Chapter 12 · the return at daybreak","Chielo comes out with Ezinma still asleep. She passes through the obi to lay her on Ekwefi’s bed. Only now do we learn it took four trips for Okonkwo to find Ekwefi.", ["ch-12", "The morning after"])],
    [[[239,365],[200,204],[175,120]],[[57,199],[68,286]],[[66,269],[93,197],[195,203],[237,351]]], "#775537", [4, 4, 0]);
  travel("barn", "Obierika and the yams", "Chapter 13",
    "One night’s rescue and the destruction at daybreak give Obierika two very different duties. The first passage stands for several trips.",
    [stop(home, "loads", "A household packs", "Chapter 13 · after Ezeudu’s funeral",
      "While Okonkwo packs his valuables, Obierika and other friends come to console him. The yams must be moved before the household leaves."),
    stop("Obierika’s obi", "store", "A friend’s barn", "Chapter 13 · storage in Obierika’s compound",
      "Each friend makes nine or ten trips to Obierika’s barn. The pin marks his household, where the yams can be kept after their owner leaves."),
    stop(home, "fire", "The barn destroyed", "Chapter 13 · the next morning",
      "Men from Ezeudu’s quarter destroy Okonkwo’s barn, walls and houses. Obierika takes part in the cleansing of the land."),
    stop("Obierika’s obi", "thought", "A question about guilt", "Chapter 13 · alone in his obi",
      "Obierika thinks about the accidental death and the punishment it has brought. The problem recalls his own abandonment of twins.", ["ch-13","The funeral"])],
    [toFriend, [...toFriend].reverse(), toFriend], "#874a3e", 0);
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
  travel("isaac", "Nwoye, later Isaac", "Chapters 16–17 and 21",
    "Nwoye’s mother gives Obierika fragments of the story. Follow the boy’s earlier movements in Mbanta, then his decision to leave and Brown’s news of where he has been sent.",
    [stop("Mbanta market", "sermons", "A listener in the open", "Chapters 16–17 · preaching in Mbanta",
      "The hymn recalls the twins and Ikemefuna. Nwoye then listens in the marketplace or playground where he need not risk being seen going inside a church.", ["ch-16", "The visitor’s question"]),
    stop(church, "seen", "A cousin passes", "Chapter 17 · the red-earth church",
      "At first he walks back and forth outside. Later Amikwu sees him among the Christians and brings the news to Okonkwo."),
    stop(exile, "grip", "Uchendu intervenes", "Chapter 17 · Okonkwo’s obi in Mbanta",
      "Nwoye returns late in the afternoon. His father seizes and beats him. Uchendu calls out from the outer compound and the boy is released."),
    stop(church, "choice", "Back to Kiaga", "Chapter 17 · at the church again",
      "He tells Kiaga that he plans to learn to read and write in Umuofia. The boy imagines returning to convert his mother and siblings.", ["ch-17", "A break with his father"]),
    stop(umi, "encounter", "A sighting in Umuofia", "Chapter 16 · the encounter that prompts the visit",
      "The scene that opened the account places him among the missionaries here. Obierika gets permission to speak with him and asks about his father.", ["sighting", "Obierika sees Nwoye"]),
    stop("Umuru", "college", "Teacher training at Umuru", "Chapters 20–21 · Brown’s visit",
      "Brown has sent him to the training college for teachers at Umuru. His new name is Isaac. Many of the court messengers also come from this river town. The journey itself is untold.", ["ch-21", "Brown brings news"])],
    [[[1141,553],[1118,643]], [[983,623],[990,557],[1018,512]], [[1057,522],[1045,635]],
     "Chapter 17 gives his decision to go, chapter 16 his later presence in Umuofia. The crossing remains undescribed.",
     "Brown’s news identifies a destination. The novel gives no itinerary from Umuofia to Umuru."], "#414f80", [3, 3, 0, 0, 0]);
  travel("water", "The women of Mbanta", "Chapter 18", "The women report what they experienced at the stream when they come back to Kiaga.",
    [stop(water,"whips","Driven away","Chapter 18 · preparations for Easter","Young men with whips prevent the women from fetching water.", ["water","The women’s report"]),
      stop(church,"pots","Empty water pots","Chapters 17–18 · the church in the clearing","The women return to the church in Mbanta’s Evil Forest. Two men repeat the accusation and denial about Okoli. Neither says he saw the python killed.", ["denial","Who heard the denial?"])],
    [[[1296,800],[1262,737],[1177,706]]]);
  travel("cassava", "Ekwefi and the two girls", "Chapter 19",
    "After the dispute over access to the stream, water matters again. Ekwefi, Ezinma and Obiageli prepare cassava for the last feast in Mbanta.",
    [stop(exile, "shares", "The wives divide the work", "Chapter 19 · the farewell preparations",
      "Only Ekwefi has cassava left over. The two other wives will supply such things as smoked fish and palm oil. Okonkwo provides yams and meat."),
    stop("Cassava farm", "rain", "A harvest after light rain", "Chapter 19 · the early start",
      "The rain softens the soil but leaves the plants wet. Ezinma shakes off the drops before cutting. Obiageli teases her about what water might do to her."),
    stop(water, "wells", "Two trips to the wells", "Chapter 19 · fermenting the tubers",
      "The women each have a shallow well in the stream. The three bring their load down in two trips. Ekwefi blames the small tubers on poor soil.", ["ch-19","The farewell feast"])],
    [[[1190,389],[1324,470],[1323,557]],[[1339,668],[1342,766],[1290,841]]], "#476543", 3);
  travel("return", "Home from exile", "Chapters 19–20", "Okonkwo goes home to a place that Obierika now has to explain to him.",
    [stop(exile,"feast","Thanks to the family","Chapter 19 · farewell","As the seven years draw to a close Okonkwo thanks his maternal kin with a feast."),
      stop(umi,"court","A new court","Chapter 20 · the homecoming","Obierika tells Okonkwo how church and court have changed Umuofia. The two men return to their argument about Abame.", ["ch-20","The changed village"])],
    [[[895,614],[739,668],[544,646]]], clay, 7);
  travel("spirits", "The egwugwu", "Chapter 22", "The day after the unmasking the spirits gather in the marketplace. They go to Enoch’s compound and then to the church in Umuofia.",
    [stop(market,"assembly","From all quarters","Chapter 22 · the morning after the unmasking","All the masked spirits assemble in the marketplace. Some have come from neighbouring villages. The night before, the Mother of the Spirits walked through Umuofia lamenting."),
      stop("Enoch’s compound","enoch","Enoch’s house","Chapter 22 · the reprisal","The egwugwu destroy the compound of the man who unmasked one of them."),
      stop("Umuofia church","church","The church falls","Chapter 22 · the confrontation","The bamboo fence gives way. The church Brown built in Umuofia ends as a heap of earth.", ["ch-22","The unmasking"])],
    [[[305,623],[226,549]], [[64,566],[61,634]]], "#775537", [0, 4]);
  travel("release", "The six leaders", "Chapters 23–24", "The men leave the courthouse in silence. People follow them as they go home.",
    [stop(umi, "summons", "A request for a meeting", "Chapter 23 · the Commissioner’s invitation",
      "Three days after Smith’s visit to the Commissioner a messenger summons the six leaders. They agree to take machetes but leave their guns behind."),
      stop("Courthouse","fine","The inflated fine","Chapters 23–24 · release","Once inside, they put down their arms. While Ekwueme speaks, the men are handcuffed. The messengers raise the sum from 200 to 250 bags of cowries. Once the fine is paid, the six leave by a path also used by people fetching water.", ["ch-23","The hidden 50 bags"]),
      stop(umi,"silence","A silent return","Chapter 24 · the footpath","Women and children on the way to the stream stand aside. In the village each of the six turns off for his own compound.")],
    [[...egress].reverse(), egress], "#775537", [0, 4]);
  travel("meeting", "Okonkwo and Obierika", "Chapter 24", "Okonkwo calls on his friend on the way to the assembly.",
    [stop(home, "stripes", "The visit after release", "Chapter 24 · food and a sleepless night",
      "Ezinma brings food. Obierika urges his friend to eat. Later, listening to the crier, Okonkwo plans what to do if the village will not go to war."),
      stop("Obierika’s obi","friends","A friend waits","Chapter 24 · at sunrise","Obierika is waiting for Okonkwo as the marketplace fills."),
      stop(market,"crowd","The crowd parts","Chapter 24 · the bend in the road","The bend hides the approaching messengers. Okonkwo kills their leader, but the crowd lets the others escape.", ["ch-24","At the assembly"])],
    [toFriend, [[481,712],[430,675]]], "#775537", [0, 4]);
  travel("last", "Obierika and the party", "Chapter 25", "Obierika takes the Commissioner around the wall to the tree behind it. The last leg follows the official leaving with his soldiers.",
    [stop(home,"question","A demand at the compound","Chapter 25 · the compound","The Commissioner wants Okonkwo brought out. Obierika offers to show him where his friend is."),
      stop(tree,"tree","At the tree","Chapter 25 · the bush behind the compound","Obierika blames the Commissioner for his friend’s suicide. He asks for help with the body because the clansmen cannot bury it.", ["rebuke","Obierika speaks"]),
      stop("Courthouse", "paragraph", "A chapter shrinks", "Chapter 25 · on the way back to court",
        "The Commissioner leaves with several soldiers. Walking back he thinks of giving the story almost a chapter, then allows it a paragraph. The thought occurs on the road.", ["paragraph", "The estimate changes"])],
    [[[290,368],[258,273],[319,178]], [[276,240],[268,346],[329,417],[287,527],[311,647]]], teal, [5, 0]);

  function huts() {
    // Ch. 2 puts the wives’ three huts in a half moon behind the obi.
    return group(hut(-61,-65,{ scale: 1.58 }), hut(0,-95,{ scale: 1.58 }),
      hut(61,-65,{ scale: 1.58 }), hut(0,-20,{ scale: 1.84, thatch: "#a35335" }));
  }
  const wall = (a, b) => shape(ribbon(arc(0, -77, 113, 77, a, b, 26), 10), "roof", clay);
  const pin = size => group(shape(ring(0,0,size), "roof", "#472e1a"), shape(ring(0,0,size-4), "interior", pale));
  // The river at Umuru is distinct from both streams. Sketch the
  // shrine hill and the two arms of the broken ring in chapters 3 and 11.
  const rivers = [
    [[43,842],[92,805],[155,825],[194,887],[288,896],[364,913]],
    [[1011,885],[1098,860],[1174,881],anchors[water],[1309,833],[1351,857]],
    [[809,122],[845,102],[901,120],[949,97],[1024,83],[1064,38]],
  ].map(r => smooth(r, 22).map(p => p.map(Math.round)));
  const hills = [
    [[93,284],[115,265],[142,262],[165,272]],
    [[42,294],[38,329],[61,371],[92,385]],
    [[110,388],[151,381],[195,349],[192,306],[169,284]],
  ];
  const stream = (pts, i) => group(shape(ribbon(pts, i === 2 ? 14 : 8, 15), "water", waterBlue), line(pts, 1.1, "canal"));
  const scene = group(
    rivers.map(stream), paths,
    on("Village ilo", plant(-19,-12,{h:36}), crowd(9,-5,{w:47,rows:1,scale:1.08})),
    on("Spirit house", hut(0,-3,{scale:1.25})),
    on("Umuofia forest", plant(-13,-7,{h:34}), plant(12,-6,{h:42})),
    on("Deep forest", plant(-18,-13,{h:39}), plant(20,-7,{h:56})),
    on("Outer path", person(-10,8,{scale:1.13}), person(11,6,{scale:1.2})),
    on("Udala tree", plant(0,-6,{h:42})),
    on("Umuru", hut(-27,-2,{scale:1.22}),hut(7,-13,{scale:1.26})),
    on("Mbanta market", crowd(0,-5,{w:66,rows:1,scale:1.25})),
    on("Cassava farm", times(4,i=>plant(-39+i*24,-13-(i%2)*9,{kind:"bush",h:20})),
      [-44,-9,24].map(x => person(x,-8,{scale:1.16}))),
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
  const track = (name, points) => ({ name, points, kind: "track", minZoom: 1 });
  const roads = [
    track("Court and stream", [anchors[market], [334,638], [318,647], [320,692], anchors.Courthouse, [292,810],[194,887]]),
    track("The road past Obierika’s house", [anchors[market], [430,675], [471,712], [484,798], [479,912]]),
    track("Ezinma’s road to the stream", [anchors[home], ...downPath, anchors["Udala tree"], [222,706], [212,781], [194,887]]),
    track("Forest path from Mbaino", [anchors.Mbaino, [590,186], [562,336], [511,376], anchors[home]]),
    track("A gap in the hills", [anchors.Umuachi, [54,178], [52,254], [95,322], anchors["Cave mouth"]]),
  ];
  const forest = wood(smooth([[934,632],[1012,575],[1125,592],[1190,638],[1187,745],[1159,803],[1021,814],[915,760]], 36, true),
    [xy(church,0,-9).concat(75,75)]);
  const label = (x,y,size=18,kind="plain",angle=0) => [x,y,angle,size,kind];
  const titles = {
    "The night journey": label(145, 200, 14, "plain", 54),
    "Great River": label(846, 72, 17, "river", -14),
    "A stranger’s fate": label(1197, 96, 25, "warning"),
    "News of Abame": label(1197, 132, 21),
    "Into exile": label(647, 311, 23, "warning", -22),
    "Two visits": label(818, 447, 31),
    "Obierika brings the proceeds": label(812, 481, 17),
    "He asks about Nwoye": label(751, 592, 21, "plain", -10),
    "Home after seven years": label(738, 722, 24, "warning"),
    "Evil Forest": label(1050, 610, 18, "forest"),
    "Umuofia stream": label(105, 902, 17, "river"),
    "One court fine": label(181, 748, 18),
    "250 bags demanded": label(178, 780, 18, "warning"),
    "Mbanta lies beyond Mbaino": label(937, 192, 18, "plain", 22),
    "Two friends": label(554, 712, 17, "plain", 24),
    "Ikemefuna’s arrival": label(684, 77, 24, "plain"),
  };
  return {
    name: "News comes to Mbanta",
    note: "Read the four long arrows from top to bottom. First the household goes into exile. Obierika visits with the proceeds of the yams, then visits again about Nwoye. The bottom arrow brings the family home. The news of Abame reaches Uchendu’s obi in chapter 15. Neither listener travels there. Select a journey for the shorter trips along shared paths. Breaks separate memories, reports and journeys with no stated course.",
    limits: "A schematic drawing in chapter order. Positions, bends and building shapes are illustrative. The separate curves distinguish occasions on the same journey. Chapter 2 supplies the red wall and the half moon of huts, chapter 13 puts Mbanta beyond Mbaino, and chapter 17 places a church in a clearing. Chapter 24 describes the path to the court and stream. Chapter 25 returns to the wall after the years of exile. The hill at the shrine and the arms of its enclosing ring follow chapters 3 and 11. Neither the number of hills nor compass bearings are given. Umuru is on the Great River in chapters 20–21. Positions of the three watercourses relative to each other are unknown. Chapter references follow Anchor (1994), checked in an unofficial ebook transcription.",
    geography: { chart: "land", allEstimated: true, climate: "none", cartouche: [748, 789] },
    land: { forests: [forest], roads, rivers, hills },
    places: { settlements, titles, regions: {
      "The hills and the caves": [26, 29, 287, 362],
      "Umuofia and its meeting grounds": [32, 351, 563, 568],
      "The household in exile": [920, 172, 445, 384],
      "The church and stream in Mbanta": [892, 506, 478, 419],
    } },
    routes, scene, anchors, passages,
  };
}
write("-land", visits);
