// node tools/generators/ysabel.js [data/ysabel[-aix|-timeline|-kin]]
// The novel's time scales have no common epoch. Equal width here asks
// what can be lost, while the chronicle follows the order of discovery.
const path = require("node:path");
const {writeSheet, writeJSON, weigh} = require("../kit/write");
const {times, group, place, shape, line, box, arc, ring, moon, arrow, ground, hachures, skyline, smooth, arch} = require("../kit/shapes");
const {tree, person, dog, chair, table} = require("../kit/figures");
const {tower, house} = require("../kit/buildings");
const {panel} = require("../kit/map");
const {sources} = require("../../data/plates/kay.json").ysabel;
const [prologue, overview, author, cafe, , gobble, publisher] = sources.map(s => s[1]);
const edition = "Guy Gavriel Kay, Ysabel (Изабель, trans. N. Ibragimova, Eksmo, 2009)";
const provenance = "Chapter references follow an unofficial, unlinked Russian transcription. Page numbers belong to Gobble’s quotations. No wording or pagination is inferred for the English edition.";
const chapterSets = [
  [1, 3, "Baptistery, cloister and the excursion to the tower"],
  [4, 6, "Pourrières, the café and Kim at the roofless tower"],
  [7, 9, "The Arles excursion and the Beltaine ceremony"],
  [10, 12, "The phone call, the van and the search at Glanum"],
  [13, 14, "Ysabel’s choice, the Alyscamps and the sisters’ reunion"],
  [15, 16, "Two wounded rivals and the return to the tower"],
  [17, 18, "The clue in the cloister and the race up Sainte-Victoire"],
  [19, 19, "The child, the two farewells and the following morning"],
];
const chapters = chapterSets.map(([a, b, episode]) =>
  edition + (a === b ? ", chapter " + a : ", chapters " + a + "–" + b) + " · " + episode + "; checked against an unofficial Russian transcription, printing unverified");
const indexFor = n => chapterSets.findIndex(([a, b]) => n >= a && n <= b);
function reading(web) {
  const sources = web.concat(chapters);
  const scene = (n, locator, note, ...refs) => cite("Chapter " + n + " · " + locator, note, web.length + indexFor(n), ...refs);
  return {sources, scene};
}
function journey(name, time, note, visits) {
  return {name, time, note, major: true, stops: visits.map(v => v.place), visits,
    refs: [...new Set(visits.flatMap(v => v.refs))]};
}

const title = "Ysabel";
const common = {title, author: "Guy Gavriel Kay", category: "Fantasy", companion: "ysabel", preview: [0, 0, 1400, 960]};
const cite = (locator, note, ...refs) => ({locator, note, refs});
const guide = (locator, note) => cite("Gobble · " + locator, note, 0);
const atTime = "Question on time · p. 287";
const together = "Question on the two stories";
const ending = "Question on whose story it is · ending";
const summary = "Summary · the search";
const stakes = "Ned can count the years his mother and aunt spent apart. Neither sister can live those years again.";
const boardLimits = "Gobble quotes page 287 and estimates the rivalry twice. The cave scene supports her reading of Ned’s descent. The intervening family tree and the name of the child’s father remain unknown.";

function clocks() {
  const spec = [];
  const add = mark => spec.push(mark);
  function card(id, box, title, text, size, tint, source, shape = "plain") {
    add({mark: "card", id, box, title, text, shape, size, tint, ...source});
  }
  const label = (x, y, text, size, style = "caption", tint = "ink") =>
    add({mark: "text", at: [x, y], text, size, style, tint});
  const link = (from, to, tint, name, source, extra = {}) =>
    add({mark: "link", id: from + "-" + to, from, to, name, tint, weight: 2, ...extra, ...source});
  const years = guide(atTime, stakes + " Each stroke takes one year from both lives.");
  const {sources, scene} = reading([gobble, cafe]);
  const family = scene(14, "The two doctors on the lawn · Gobble · " + atTime,
    "Meghan and Kim meet again over Greg’s wound. Hair colour first distinguishes the sisters in Ned’s eyes. Seeing them together makes the likeness, and the time they have lost, unmistakable.", 0);
  const centuries = cite("Chapter 5 · Phelan on previous lives · Gobble’s questions on the two stories and time",
    "Phelan and Cadell fight for Ysabel over and over. Gobble counts the same rivalry two ways. The loop carries neither a starting year nor a fixed interval between encounters.", 1, 0);
  const days = scene(9, "Ysabel refuses the sword · Gobble · " + summary,
    "Ysabel allows Phelan and Cadell three days to find her. Each box stands for one day of the time allowed. The boxes do not count elapsed days.", 0);
  const kin = scene(19, "The child and the morning question · Gobble · " + ending,
    "Gobble reports that Ned descends from Ysabel. In the cave Ysabel calls him her own blood and acknowledges a single child. She leaves the father unnamed, even when the men ask.", 0);
  const rescue = scene(9, "Calling for Greg · Gobble · Summary · the call from Entremont",
    "Melanie comes because Ned asked her for a lift. When Ysabel takes her body, finding Ysabel before the two men do becomes Ned’s chance to save Melanie.", 0);

  label(242, 75, "Ned · page 287", 18, "heading");
  label(242, 112, "Two lives diminished by silence.", 24);
  label(1158, 75, "Phelan · chapter 5", 18, "heading");
  label(1158, 112, "Many lives in one long contest.", 24);
  add({mark: "band", box: [39, 189, 960, 211], tint: "red", line: "solid", weight: 1});
  add({mark: "band", box: [39, 412, 960, 211], tint: "blue", line: "solid", weight: 1});
  add({mark: "band", box: [39, 635, 960, 211], tint: "teal", line: "solid", weight: 1});
  add({mark: "band", box: [1103, 189, 258, 657], tint: "ink", line: "double", weight: 1});
  // The same span measures a lifetime, a recurrence, or a time limit.
  const strokes = times(25, i => {
    const x = 330 + i * 13 + Math.floor(i / 5) * 11;
    return "M" + (x + 4) + " 254L" + (x - 4) + " 335";
  });
  add({mark: "shape", id: "silence", path: strokes.join(" "), name: "One stroke per year", tint: "red", weight: 6, ...years});
  card("sisters", [54, 253, 213, 83], "25 years", "Meghan and Kim", 35, "red", family);
  label(507, 226, "The sisters fall silent", 22, "label");
  label(507, 372, "Neither can recover a single year.", 20);
  link("sisters", "silence", "red", "Two lives", scene(18, "Between turns on the mountain trail",
    "Ned wonders how the two women would reckon those years beside the centuries of the three people on the mountain. The comparison occurs to him even as he is running out of time."));
  label(161, 227, "One lifetime", 15, "heading", "red");
  label(161, 370, "A sister left behind", 17);

  add({mark: "shape", id: "rivals", name: "The returning rivals", at: [507, 518],
    path: "M-184 0C-184 -70 131 -77 180 -12L160 -18M180 -12L180 -32 M184 0C184 70 -131 77 -180 12L-160 18M-180 12L-180 32",
    tint: "blue", weight: 5, ...centuries});
  label(507, 514, "Phelan and Cadell", 24, "label", "blue");
  label(507, 541, "Again they seek Ysabel.", 18);
  label(161, 443, "Gobble’s estimates", 15, "heading");
  const shorter = guide(together + " · the past",
    "In comparing the sisters’ silence with the old contest, Gobble puts the contest at about twenty-five centuries. Her later discussion gives twenty-six. Neither estimate dates the beginning or names a male ancestor.");
  const longer = guide("Question on time · before the quotation from p. 287",
    "Gobble writes of twenty-six centuries here. The passage she then quotes concerns the sisters’ twenty-five years. It gives neither the rivals’ starting year nor the name of a male ancestor.");
  card("twenty-five", [54, 456, 213, 65], "25 centuries", "The two stories", 24, "blue", shorter, "round");
  card("twenty-six", [54, 539, 213, 65], "26 centuries", "The question on time", 24, "blue", longer, "round");
  link("twenty-five", "rivals", "blue", "The earlier estimate", shorter, {line: "dashed"});
  link("twenty-six", "rivals", "blue", "The later estimate", longer, {line: "dashed"});
  label(507, 444, "The same contest", 15, "heading", "blue");
  label(507, 601, "How many times have they died?", 18);

  const boxes = [323, 450, 577].map(x => "M" + x + " 701H" + (x + 112) + "V781H" + x + "Z");
  add({mark: "shape", id: "deadline", path: boxes.join(" "), name: "Time allowed", tint: "teal", weight: 3, ...days});
  ["I", "II", "III"].forEach((n, i) => label(379 + 127 * i, 754, n, 40, "label", "teal"));
  card("search", [54, 699, 213, 83], "3 days", "Ysabel’s terms", 35, "teal", scene(9, "The men hear the new rules",
    "Cadell still wants a fight. Phelan asks what will happen if neither of them succeeds. For a moment Ned thinks he can hear uncertainty in Ysabel’s answer."));
  label(161, 671, "A single search", 15, "heading", "teal");
  label(161, 819, "A life at stake", 17);
  label(507, 673, "The rivals have a deadline", 22, "label");
  label(507, 820, "Ned must reach her first to save Melanie.", 19);
  link("search", "deadline", "teal", "A new contest", scene(17, "Ysabel at daybreak",
    "The woman who imposed the time limit wonders why she gave the men three days. The possibility that neither will find her frightens her."));

  // Close readings flank the centre line without interrupting the three
  // paths that converge on Ned. A short diagonal returns each to its unit.
  function pair(anchor, mid, tint, first, last) {
    for (const [i, row] of [first, last].entries()) {
      const [id, heading, text, evidence, connection, gloss] = row;
      const side = i ? 1 : -1;
      card(id, [756, mid + side * 52 - 34, 226, 68], heading, text, 20, tint, evidence, "box");
      link(id, anchor, tint, connection, gloss, {weight: 1.5, arrow: "end"});
    }
  }
  pair("silence", 294, "red",
    ["portraits", "Photographs", "From Grandma · 6", scene(6, "The boulder beside the tower",
      "The aunt he has never met knows how Ned used to look. His grandmother supplied photographs of him until her death two years ago."),
      "What still crossed the gap", scene(10, "Edward and Ned discuss Kim",
        "Edward knew that his mother-in-law had stayed in touch with Kim. Meghan would not let her mother talk to her about the older sister.")],
    ["funeral", "A missing mourner", "The request · 14", scene(14, "Kim explains why she stayed away",
      "The sisters’ mother asked Kim to miss the funeral. She thought her presence would be too hard on Meghan. For Meghan the absence had come to mean that Kim did not care."),
      "What the silence cost", scene(16, "The walk back to the barrier",
        "Meghan asks what happened to Kim’s old companions. She finally lets her sister tell a story that she once believed was a lie.")]);
  pair("rivals", 518, "blue",
    ["cup", "A guest at the feast", "The choice · 13", scene(13, "A memory among the graves",
      "Ysabel remembers going out with the golden cup for the man she would marry. In the crowd she catches sight of a guest from across the sea."),
      "A choice that cannot be undone", scene(13, "The length of an apprenticeship",
        "Even Cadell changes across the returns. In Ysabel’s reckoning it took him nearly fifteen centuries to learn how to change shape and fly.")],
    ["wounds", "Matching wounds", "Two knives · 15", scene(15, "At the villa table",
      "After wounding Cadell, Phelan drives a second blade into his own shoulder. The search can continue with both men equally handicapped."),
      "A fight postponed", scene(16, "The torn dressing at the tower",
        "Kim and Meghan have to dress Cadell’s injury again. They can treat the bleeding, but the men are prisoners of a recurring contest that medicine cannot resolve.")]);
  pair("deadline", 741, "teal",
    ["plans", "Two search parties", "By car · 12–13", scene(13, "News from the other car",
      "Kim, Kate and Steve have tried Nîmes and report from Béziers while the party from Glanum searches Arles. They still have no way to tell where Ysabel is heading."),
      "Why hurry?", scene(10, "The discussion about the police",
        "Kate proposes using the same three days before calling in the authorities. An arbitrary limit set for two men becomes a practical decision at the villa.")],
    ["climb", "One runner", "On foot · 18", scene(18, "The last turns before the chapel",
      "Ned can see the chapel when the pain brings him to a stop. The thought of Melanie’s joke about Greg’s phone number gets him moving again."),
      "Choosing a destination", scene(17, "Returning from the cloister",
        "Melanie’s notes identify the chasm near the summit. Ned adds the boar’s repeated turn towards the mountain and his mother’s insight about sacrifice.")]);

  card("ned", [1118, 465, 228, 105], "Ned Marriner", "What he stands to lose", 26, "red",
    guide(atTime + " · " + ending + " · " + summary,
      stakes + " Gobble also traces him back to Ysabel. Now someone else’s time is running out. Melanie came when Ned called."), "page");
  link("silence", "ned", "red", "His mother and aunt", scene(19, "On the path to the chapel", "Ned sees the two doctors climbing side by side. His mother and aunt have spent much of the night doing something that was impossible until now. They have compared their accounts of the family."), {via: [[1043,294], [1043,432]], weight: 3});
  link("rivals", "ned", "blue", "Descent through Ysabel", kin, {line: "dashed", weight: 3});
  link("deadline", "ned", "teal", "His debt to Melanie", rescue, {via: [[1043,741], [1043,603]], weight: 3});
  label(1232, 228, "What he sees", 15, "heading");
  card("arles", [1118, 292, 228, 80], "A father ages", "Arles · 7", 22, "red", scene(7, "At the theatre · Gobble · pp. 130–131",
    "Edward moves briskly to frame the view. Ned sees the grey coming into his hair and imagines a day when his father will no longer move with such energy.", 0), "round");
  link("ned", "arles", "red", "Another measure of time", scene(2, "The carving · Gobble · p. 30",
    "At the cloister Ned thinks of the generations who went about their lives on this spot. At Arles that sense of time takes the form of a single person he loves.", 0, 4), {arrow: "end"});
  label(1232, 823, "Whom he saves", 15, "heading");
  card("cave", [1118, 661, 228, 80], "Melanie returns", "The cave · 19", 21, "teal", scene(19, "After both men go over the edge",
    "Ned hears Melanie speak for herself again. For her the time inside Ysabel was partly shared perception and partly waiting. For him it has been a race."), "round");
  link("ned", "cave", "teal", "The first arrival counts", scene(19, "The rivals dispute the outcome",
    "Neither man found Ysabel first. Ned is part of the story and his arrival counts. The two men leave the cave for the ledge, one after the other."), {arrow: "end"});
  const symbol = (id, at, path, tint, name, evidence) => add({mark: "shape", id, at, path, name, tint, weight: 2, ...evidence});
  symbol("frame", [1232, 259], "M-38 -16H-64V-4 M38 -16H64V-4 M-38 16H-64V4 M38 16H64V4 M-12 0C-12 -16 12 -16 12 0C12 16 -12 16 -12 0Z", "red",
    "The viewfinder", scene(7, "Edward’s hands at Arles", "A frame for the photograph Edward is considering. His son can see the photographer himself outside it."));
  symbol("pack", [1232, 772], "M-65 16L-23 -5L-9 -4L6 -14L14 -3L36 4L48 -2L65 12 M6 -14V-29 M-1 -23H13 M-33 1V-9L-24 -16L-15 -9V-6",
    "teal", "Light on the ridge", scene(19, "At the chapel wall the next morning",
      "The first light finds Ned pointing out prospects for photographs to his father. Edward has already had the same thought. Melanie saw the possibilities a week ago."));
  add({mark: "key", at: [60, 875], size: 16, width: 282, columns: 3, items: [
    {text: "A stroke for each lost year", tint: "red", line: "solid"},
    {text: "The guide’s reading", tint: "blue", line: "dashed"},
    {text: "A box for each day allowed", tint: "teal", shape: "square"},
  ]});
  label(1120, 890, "Small numbers on cards give chapters.", 18);
  return {
    ...common, id: "ysabel", name: "What a year costs", sources,
    note: "Why do the sisters’ lost years weigh as heavily on Ned as centuries of rivalry? " + stakes +
      " Read each row in its own units. Follow all three to Ned. The broken lines carry the guide’s estimates and its account of his ancestry.",
    geography: {chart: "diagram", archetype: "board", cartouche: [700, 99],
      subtitle: "Three measures of time", spec},
    books: [{title, limits: boardLimits + " " + provenance, sources: [gobble, cafe], routes: []}],
  };
}

function timeline() {
  const {sources, scene} = reading([prologue, overview, cafe, author, gobble]);
  const basis = "Follow the order of disclosure. Phelan sees Ned blocking his way before Ned tells him about the square. Ysabel’s account of her night among the graves arrives during the search. Chapter 19 ends with a different pair falling behind.";
  const limits = "A step marks a change of attention. Three days are allowed. The forecast supplies no year. " + provenance;
  const events = [], segments = [], eras = [], links = [];
  function episode(id, label, dates, rows) {
    const t0 = events.length;
    for (const [key, track, name, date, locator, note, ...refs] of rows) {
      events.push({id: key, track, name, date, t: events.length + .5, readingOrder: events.length + 1,
        segment: id, era: id, major: true, books: [title], ...cite(locator, note, ...refs)});
    }
    const t1 = events.length;
    segments.push({id, t0, t1, weight: t1 - t0, mode: "linear", breakAfter: id !== "summit"});
    eras.push({id, segment: id, t0, t1, label, dates});
  }
  function moment(n, id, track, name, locator, text, ...refs) {
    const e = scene(n, locator, text, ...refs);
    return [id, track, name, "Chapter " + n, e.locator, e.note, ...e.refs];
  }
  episode("aix", "Aix in spring", "Prologue and chapters 1–4", [
    ["east", "signs", "Hidden sunrise", "Spring", "Prologue · the eastern trees",
      "The cypresses show the dawn before anyone can see the sun. A wire fence separates the oaks and the foraging ground of wild boars from the enclosure around the villa.", 0],
    ["bells", "signs", "The bells", "Aix", "Prologue · the western moon",
      "The tower stands clear in the west. Its bells carry back up the valley. A waxing moon is still visible over the town the photographers are preparing to visit.", 0],
    moment(1, "facade", "home", "A test shot", "The balcony and the square",
      "The crew must take test photographs before Edward can choose the view for the book. Ned has time to read the leaflet Melanie puts in his hands and to explore on his own."),
    moment(1, "music", "ned", "A voice", "Ned listens in the empty church",
      "A question about Gregorian chant interrupts Ned’s solitude. Kate is already inside and knows enough about Saint-Sauveur to suggest a way out without crossing his father’s picture."),
    moment(1, "grate", "ned", "The grate", "The baptistery · BrightWeavings overview · first chapter",
      "Edward works outside with the camera. Inside, Ned and Kate hear metal scraping, find the stranger at the grate and receive a warning. The stranger’s absence gives Ned an opportunity to go down.", 1),
    moment(2, "skull", "signs", "Two heads", "Kate’s light on the return",
      "Ned thinks he has reached a dead end. Turning round brings two recesses into the beam. One holds a human skull, the other a head in stone with an all too recognizable face."),
    moment(2, "figure", "ned", "Paired columns", "A figure on the cloister walk · Gobble · p. 30",
      "The solitary woman carved into a paired column arrests Ned. The years required to wear the stone away give him a sudden sense of the lives lived here before him.", 4),
    moment(2, "roof", "man", "Off the roof", "The confrontation in the cloister",
      "The man comes down among them in fury. Seeing a connection between him and the woman carved on the column has taken Ned much nearer to the stranger’s private history."),
    moment(2, "espresso", "home", "Two drinks", "Kate leads the way past the town hall",
      "Over espresso and cola, Kate suggests a reason for Ned’s absorption in the statue. A conversation they think private will become the starting point for a second encounter here."),
    moment(3, "tower", "ned", "A roofless tower", "A running route from the villa",
      "Melanie’s directions bring Ned to a ruin. He tries the gap in the wall despite the warning on the fence. This solitary reconnaissance will give him a meeting place when Kim calls."),
    moment(3, "charge", "home", "Phones on charge", "Downstairs before dawn",
      "Wide awake at an hour when everyone else is in bed, Ned finds the phones laid out to charge. It is an easy opportunity to retaliate over the choice of ringtones."),
    moment(3, "watch", "man", "Below the window", "A shift of viewpoint after the juice",
      "Ned tries and fails to sense another presence on the terrace. The viewpoint then passes to someone who saw him both at the window and on his way outside."),
    moment(4, "plunge", "home", "A cold swim", "Greg and Steve reach the terrace",
      "The joke has consequences by morning. A smiling pair takes hold of Ned and deposits him in the cold swimming pool. The three men will soon be in a van together."),
    moment(4, "plain", "signs", "A battlefield", "Melanie describes the turn at Pourrières",
      "Melanie explains the ambush, the families in the camp and the scale of the losses as the crew scouts the mountain for Edward. Ned is already too ill to follow the others."),
    moment(4, "red", "ned", "A red haze", "Away from the plain",
      "The light seems wrong, the pain unbearable. As Greg drives along the northern side the symptoms abruptly lift. A return to the mountain will mean risking the same experience."),
  ]);
  episode("table", "The watcher", "Chapter 5 · late April", [
    ["followed", "man", "He followed", "Yesterday", "Chapter 5 · after the cloister",
      "Phelan remembers watching the pair walk to the café the day before. Kay names the viewpoint in his introduction to the reading.", 2, 3],
    ["paper", "signs", "Le Monde", "Today", "Chapter 5 · the newspaper and the coins",
      "Phelan guessed that Ned and Kate would return. He has listened behind a newspaper. He now puts it down and gets up.", 2],
    ["door", "ned", "Ned comes back", "Doorway", "Chapter 5 · the blocked exit",
      "Phelan is startled. He sees Ned standing between the table and the door. We have to wait to hear why Ned came back.", 2],
    ["moon", "signs", "Folded paper", "Forecast", "Chapter 5 · the weather",
      "The newspaper now lies between them. It predicts a full moon on Thursday.", 2],
    ["screen", "man", "A lapse", "Confession", "Chapter 5 · Phelan’s admission",
      "He had concealed himself from Ned and stopped as soon as he thought the boy had gone.", 2],
    ["square", "ned", "The square", "Earlier", "Chapter 5 · Ned answers",
      "Only now does Ned say he was halfway across the market square. Even he cannot explain what made him check the café again.", 2],
    ["column", "man", "A column", "The carving", "Chapter 5 · Phelan on fear",
      "Phelan says he carved a column eight hundred years ago. Ned’s knowledge of it has startled him.", 2],
    ["woman", "ned", "A woman", "Ned objects", "Chapter 5 · the disputed shape",
      "Ned calls the carving a woman. Phelan’s anger tells us how private that difference is.", 2],
    ["past", "man", "A lost date", "Memory", "Chapter 5 · the earlier voice",
      "Phelan cannot tell how long ago he heard a similar voice. Then he sees how close Ned is to tears and revises the comparison.", 2],
    ["warning", "signs", "A warning", "Beltaine", "Chapter 5 · the warning to Ned",
      "Still in the café, Phelan advises Ned to avoid Entremont on the eve of Beltaine. Ned wonders whether Kate’s remark prompted this.", 2],
    ["dogs", "man", "The dogs", "Street", "Chapter 5 · departure",
      "Phelan steps outside. The dogs attack him in the street. The English selection ends here.", 2],
    moment(5, "intervene", "ned", "One step outside", "The rush at the café door",
      "Ned’s shout distracts the attackers. They seem more wolf than dog at close range. For a moment a boy who had to ask whether he was being hunted can help the hunter."),
    moment(5, "away", "ned", "Across the market", "The run to the Vauvenargues road",
      "He crosses the square again in the opposite spirit. The impulse that took him back into the café gives way to a desire to put as much distance as possible between himself and Phelan."),
  ]);
  episode("guide", "On the plateau", "Chapters 6–10", [
    moment(6, "lie", "home", "A partial account", "Ned explains his shoulder",
      "Edward hears about the market and a dog and a fall against a café table. The explanation protects Ned from having to tell him anything about the man he followed outside."),
    moment(6, "aunt", "home", "A first call", "A voice from the family past",
      "A woman who says she is Meghan’s older sister wants to see him. Ned knows of an aunt called Kim, but has never met her. He suggests the round tower."),
    moment(6, "photos", "signs", "Old photographs", "The woman beside the fence",
      "Kim’s comparison of Ned with his younger self puzzles him until she identifies the source of the pictures. His grandmother kept a channel open after the sisters fell silent."),
    moment(6, "sudan", "home", "Near Darfur", "Where Kim’s husband is",
      "Kim tells Ned that his uncle watches over Meghan abroad. The revelation brings out the anger in the boy’s fear for his mother. Her trips to danger have a cost at home."),
    moment(6, "wolves", "ned", "A stick", "Sounds among the trees",
      "The creatures approaching the tower leave no time to pursue the family argument. Ned uses a stick against a wolf. One shoulder still hurts from what happened at the market."),
    moment(6, "owl", "man", "The owl", "Kim asks for a change of shape",
      "Kim recognizes a visitor who can fly and asks him to show himself. The tall man who answers her challenge knows the history unfolding around the two people at the ruin."),
    moment(7, "holiday", "signs", "April 29", "The arena at Arles · Gobble · p. 114",
      "The narrator gives an ordinary excursion a retrospective weight. Only later will Ned think of the day in Arles as the last of his childhood.", 4),
    moment(7, "lee", "home", "Lunch with Lee", "The terrace facing the theatre",
      "Oliver Lee’s talk gives the crew another way to read the landscape around Arles. Ned has no reason yet to know that one of the places mentioned will matter within days."),
    moment(7, "cousins", "ned", "No cousins", "Remembering the walk back to Kim’s car",
      "His mind returns to the previous night. The question of unknown relatives in England had drawn a painful answer from his aunt. She cannot have children."),
    moment(7, "grey", "home", "Grey hair", "Edward frames a view · Gobble · pp. 130–131",
      "A familiar gesture lets Ned glimpse an unfamiliar future. His father moves quickly between possible camera positions now. Ned imagines a time when he will no longer be able to do so.", 4),
    moment(8, "boar", "signs", "An animal waits", "In the field below the villa",
      "A huge boar stands where the trees open out beside Ned’s route. He sees it turn and leave before he reaches the stadium. He has no way to interpret its behaviour yet."),
    moment(8, "persuade", "ned", "Time to spare", "Kate makes the case for Entremont",
      "He had meant to keep away from the ruins. Kate calculates how much daylight they have left. Her confidence in the normal hour of darkness helps win him over."),
    moment(8, "shrine", "signs", "Into the sanctuary", "Beyond the old houses",
      "The walls of the excavated town are low enough to step over. Ned comes up to a column on once sacred ground. The bright evening still belongs to the world outside."),
    moment(9, "dark", "man", "Torches", "Beyond the entrance",
      "A procession is coming up to the plateau. It is dark much too soon. Kate’s reckoning of the time until nightfall has failed and the low walls offer little cover."),
    moment(9, "call", "ned", "A call for help", "Ned hides with Kate · Gobble · summary · Beltaine",
      "Ned calls Melanie to ask her to send Greg to pick them up. He warns Kate to silence her own phone. Sound that could bring help could also give them away.", 4),
    moment(9, "bull", "man", "Between the fires", "The white bull",
      "Phelan is already near the hiding place. The walls seem whole again. A bull moves between torches set in pairs, and a bowl takes its blood for the summons."),
    moment(9, "host", "signs", "Melanie arrives", "The woman in the road · Gobble · summary",
      "The young people recognize who came instead of Greg. The gathered men see the person they have waited for. Ysabel has taken Melanie’s body.", 4),
    moment(9, "names", "man", "Two names", "Ysabel questions the men",
      "The two men must wait for Ysabel to name them. When she has given both their names, Cadell is ready to face Phelan with the weapons they expect."),
    moment(9, "terms", "man", "Three days", "The offered sword · Gobble · summary · the search",
      "She stops Phelan reaching for the hilt. Whoever can find her within the time allowed may offer the other in sacrifice with her consent. The difference from a duel matters.", 4),
    moment(9, "locked", "signs", "The locked van", "In the light outside the wall",
      "The two teenagers can walk out of the ceremonial darkness into sunlight. The empty van makes the loss of Melanie immediate. They have to leave it and walk."),
    moment(10, "tell", "home", "Two accounts", "Telling Edward at the villa",
      "Kate offers to help persuade Edward. Ned has to tell his father about the aunt as well as the missing assistant. Edward can confirm only part of what happened between the sisters."),
    moment(10, "reach", "home", "A call abroad", "Meghan learns who is in France",
      "The family reaches Meghan. Her question about the presence of Kim puts the two stories in a single conversation, even as Ned must still explain why he needs his mother."),
    moment(10, "wait", "ned", "Kate asks for time", "The question of notifying the police",
      "The visiting student proposes waiting for the same three days the men have been given. None of the adults can offer an account of Melanie’s disappearance that would make sense to the police."),
  ]);
  episode("road", "Looking for her", "Chapters 11–14", [
    moment(11, "pickup", "home", "The second keys", "Returning for the Renault",
      "Greg has keys, Kim has a car and Ned knows the way. The need to retrieve the van brings the boy back to the very place he had been warned to avoid."),
    moment(11, "druid", "man", "A roadblock", "The encounter on the villa road",
      "A boar stops Greg and Ned. A druid comes from the bushes and denies that Melanie still exists. Ned argues that killing them would violate the rules Ysabel imposed."),
    moment(11, "antlers", "man", "Cadell intervenes", "An arrival from the trees",
      "The tall man with antlers does not share the druid’s resolve to remove the two intruders. He warns against treating Phelan as a friend simply because he knows him better."),
    moment(11, "blow", "ned", "Broken antlers", "Greg falls on the road",
      "When the druid strikes Greg down Ned lashes out at the wrong man. Power from his fingers shears through Cadell’s antlers. Cadell says he blocked most of the blow to Greg."),
    moment(11, "hammer", "signs", "A hammer", "Help comes downhill",
      "Kim arrives in the car. Edward, Steve and Kate appear on foot with improvised weapons, just in time to hear Greg make fun of them. He is already trying to sit up."),
    moment(11, "lists", "home", "Two lists", "The late conversation in the kitchen",
      "Kim and Kate have picked sites for two parties. Ned has a quiet opportunity to ask his aunt about his mother’s likely response to their interference."),
    moment(12, "baux", "ned", "Les Baux", "Below the ruined castle",
      "The cliffs above the road bring back a hint of the physical disturbance he felt below Sainte-Victoire. It is too uncertain to give his father and Greg a direction."),
    moment(12, "arch", "signs", "At the arch", "The monuments opposite Glanum",
      "Visible stonework draws the party out of the van. Their real interest lies across the road, in a closed excavation. Edward calls on a contact in Aix to gain admission."),
    moment(12, "glanis", "man", "Glanis", "A meeting by dark water",
      "The man at the spring names the goddess associated with the place. He and Ned are discussing the history of the land far from Greg and Edward at the other end of the site."),
    moment(13, "second", "home", "The other car", "The call on the way to Arles",
      "Kim, Kate and Steve have covered the arena, temple and central streets of Nîmes. They are now heading for Béziers. Greg takes the first party back past Les Baux."),
    moment(13, "shawl", "man", "A green shawl", "Ysabel remembers the previous night",
      "Her old cache is lost under the growing city and the money would have been wrong anyway. The cafés of Aix have supplied a bag and something with which to cover her hair."),
    moment(13, "cup", "signs", "The golden cup", "Her father’s feast remembered · Gobble · summary",
      "Among the tombs she recalls seeing a stranger when she came to offer a cup to the man she would marry. The Russian text specifies water from a sacred lake. Gobble says wine.", 4),
    moment(13, "taxi", "man", "An empty gate", "Ysabel leaves the cemetery",
      "She slips out unseen and looks for a taxi. Readers know where she has been before the other visitors to Arles think of trying the cemetery."),
    moment(13, "forum", "ned", "Lunch in Arles", "After the public buildings prove closed",
      "The memory of Lee’s conversation surfaces after a discouraging circuit through the holiday streets. Ned suggests the Alyscamps. At the gate he can sense a trace of Ysabel."),
    moment(13, "lock", "home", "Edward’s knife", "A father at a locked gate",
      "Edward has the other two watch the road. With the small tools in his knife he gets them past the gate and works the lock again from inside."),
    moment(13, "trap", "man", "No way back", "The druid among the tombs",
      "The figure blocking the path to the gate wants Cadell to win. The man who let Greg and Ned go on the road is elsewhere. Edward tries to keep the druid talking."),
    moment(14, "uncle", "home", "Uncle Dave", "The newcomer’s telephone news",
      "Dave can give the arrival time of Meghan’s flight and explain who told him about the spirits. He has been in touch with Kim and knows how to address the druid."),
    moment(14, "branch", "ned", "On his knees", "The wolves attack",
      "Ned’s knife does little to protect him. Edward makes good use of a thrown branch. Seeing Dave fight from ground level gives Ned a different sense of his uncle’s experience."),
    moment(14, "coffin", "signs", "A stone coffin", "The cost of leaving",
      "The druid is dead and Greg’s arm is torn. The men lay the body in an empty coffin and set the heavy lid back in place. Edward gives up his shirt for a bandage."),
    moment(14, "years", "ned", "Two lives", "Kim walks across the lawn · Gobble · question on time · quotation from p. 287",
      stakes + " As the sisters approach each other Ned wishes he could put this right. He feels much too young for the task.", 4),
    moment(14, "funeral", "home", "An old absence", "While Meghan treats Greg",
      "Kim tells Meghan she saw their mother before she died. Their mother asked her to stay away from the funeral. A failure to appear meant something very different to each daughter."),
    moment(14, "beard", "ned", "A wasted shave", "Dave in the doorway",
      "Even after he sacrifices his beard Meghan recognizes the man she has encountered abroad. Dave’s watch over her has lasted through more than the current crisis in Sudan."),
  ]);
  episode("answer", "What Meghan heard", "Chapters 15–17", [
    moment(15, "guest", "man", "A glass of wine", "Phelan at Edward’s table",
      "Phelan takes a glass from Edward. The news that Greg is hurt shakes his composure. Meghan questions him about older names while the other people at the table listen."),
    moment(15, "tray", "signs", "A flying tray", "Cadell arrives",
      "Cadell snatches up a tray as metal flashes across the room. A knife protrudes from his shoulder. A contest that was meant to exclude weapons has become dangerously physical."),
    moment(15, "blade", "man", "The second blade", "A reply to Cadell",
      "Phelan puts a knife into his own shoulder. The first wound has given him an unfair advantage. The second leaves the two doctors with a patient apiece."),
    moment(15, "wing", "signs", "An injured wing", "Beyond the villa at dusk",
      "From outside with Kate, Ned watches an owl struggling to fly away over the slope. The apparent injury lets the reader connect the bird with the man just treated inside."),
    moment(15, "confide", "ned", "One confidence", "Phelan joins them outside",
      "Ned tells Phelan he sensed Ysabel at the cemetery. After the man goes Kate asks why Ned gave him that much. The two young people have no guarantee that he will use it well."),
    moment(16, "record", "home", "A written record", "The family compares accounts",
      "Meghan takes notes in neat lines on unruled paper. She records details first and makes few comments. Her husband and Dave add what they know of the attack in Arles."),
    moment(16, "sight", "home", "Second sight", "Edward’s question about a grandmother",
      "Meghan corrects him by a generation. It was the sisters’ great-grandmother, and before her that woman’s father, who reputedly had this ability. Ned has family precedents if the reports are true."),
    moment(16, "wound", "man", "Blood again", "The second visit to the round tower",
      "Kim has insisted that Dave wait at the barrier. Cadell’s dressing has torn and the two women work together to treat him in the light Ned holds."),
    moment(16, "used", "ned", "A use for Ned", "Cadell on the meeting in Aix",
      "Cadell’s version of what the two men knew turns the apparent accident in the cathedral into a possible contrivance. Ned resents the thought that Phelan might have drawn him in deliberately."),
    moment(16, "friends", "home", "An old question", "On the path away from the tower",
      "Meghan finally asks what became of the companions in her sister’s story. Kim tells her who died, who stayed and who came back. They can talk about the price of a choice."),
    moment(16, "eastward", "signs", "Facing east", "The boar on the path",
      "Ned has gone ahead of the women. The boar turns away, looks back once and goes into the bushes. It has left him with another memory he does not yet know how to read."),
    moment(16, "word", "home", "Sacrifice", "At the barrier with Dave",
      "Meghan catches a discrepancy. The account she took down allows the victor to sacrifice the loser. Reducing it to permission to kill has obscured a possible clue about where."),
    moment(17, "doubt", "man", "A private fear", "Another sunrise",
      "Ysabel considers the possibility that neither man will find her in time. She cannot fully account for the limit she set. The searchers below have no access to her doubts."),
    moment(17, "papers", "home", "At the kitchen table", "Guides and notes after breakfast",
      "Kate and Ned follow up the distinction Meghan has made. The sheer number of high places, springs and caves associated with worship threatens to make the clue useless."),
    moment(17, "delay", "signs", "A locked door", "The locked cloister",
      "The family can get into the cathedral but must wait for a guide to enter the cloister. Over lunch Edward finds a report of the return of the stolen skull and bust."),
    moment(17, "turn", "ned", "A second look", "Back beside the carved woman",
      "Ned replays the movements of the boar. Perhaps it turned for him, giving a direction on both occasions. He knows where to look for a site of sacrifice."),
    moment(17, "chasm", "signs", "The Garagaï", "The explanation at the villa",
      "Melanie’s notes and her account of the fate of captured leaders suggest the chasm near the summit. The place also lies in the direction Ned remembers the animal facing."),
    moment(17, "cook", "home", "A cook’s directions", "The request for a route",
      "The cook knows the way from the cross and chapel. She warns about the drop and the wind. The rowan she put out to protect the house has a place in her own family history."),
    moment(17, "bracelet", "signs", "Silver and green", "Kim’s loan",
      "Kim gives Ned a bracelet set with a green stone. Nothing happens when he puts it on. For the moment he has to trust the precautions others have helped him take."),
  ]);
  episode("summit", "Who was first?", "Chapters 18–19", [
    moment(18, "double", "home", "A second car", "The departure from the villa",
      "Meghan stays behind. Kate rides in the other car in Ned’s clothes. Ned and Kim have already screened themselves from the men whose progress they cannot detect."),
    moment(18, "unmask", "ned", "The screen drops", "Both drivers brake",
      "The boar blocking their road ignores Ned’s angry shout. Only when he lets down his concealment does it meet his gaze. He fears the encounter may reveal his position."),
    moment(18, "player", "signs", "Earphones", "First stretch of gravel trail",
      "Illness drives him off the path almost at once. The music player he took into the cathedral gives him something else to concentrate on as he starts running again."),
    moment(18, "gold", "man", "Gold below", "The turns on the mountainside",
      "Ned senses Cadell coming up behind him. Later he realizes that while he kept his own presence screened Cadell might have been climbing without knowing who was ahead."),
    moment(18, "laugh", "ned", "A remembered laugh", "Two turns short of safety",
      "He considers phoning for help. Thinking of Greg’s number recalls a joke of Melanie’s and the sound of her laughter. The anger that follows gets him back on his feet."),
    moment(18, "stone", "signs", "A shining stone", "Over the next ridge",
      "He leaves his pack at the chapel, crosses the ridge and works down along the rock. The stone on the borrowed bracelet has begun to shine without his noticing when."),
    moment(19, "found", "ned", "The first voice", "The shelter above the ledge",
      "Ysabel has come up out of the wind. Seeing her there, Ned thinks he finally understands why Phelan’s carving looks as though the figure is vanishing before his eyes."),
    moment(19, "contest", "man", "Two claims", "Cadell enters and Phelan follows",
      "Cadell reached the cave before Phelan. Phelan came by the harder southern approach and heard voices from below. Each has reasons to dispute what the other says about coming first."),
    moment(19, "count", "ned", "A third arrival", "The argument over participation",
      "Cadell denies the boy has any part in the contest. Phelan has more difficulty dismissing him. A boy who could have died several times on the way has arrived ahead of both."),
    moment(19, "drop", "man", "Who stayed dead?", "Remembering the chasm",
      "The rivals recall a death on this mountain and the others who died there too. A return in another lifetime is a privilege that the other dead have never shared."),
    moment(19, "ancestry", "signs", "An ancestor", "Ysabel asks them to look at Ned · Gobble · question on whose story it is",
      "Cadell remembers Meghan’s hair. Ysabel claims kinship with Ned. Gobble reads the ending as descent from Ysabel and one of the two men, leaving the rival unnamed.", 4),
    moment(19, "child", "man", "Only one child", "Answering Phelan’s question",
      "In one lifetime the survivor of the fight died too soon. Ysabel had conceived a child. Her answer supplies the number of children but refuses to tell the men which of them was the father."),
    moment(19, "coat", "man", "A torn jacket", "The farewells",
      "Cadell goes over the edge first. Before following him Phelan gives Ned his jacket against the cold. The hole in the shoulder can perhaps be repaired."),
    moment(19, "back", "home", "Melanie speaks", "After the men disappear",
      "For a time Melanie saw what Ysabel saw. Then the most she could do was wait inside. She can finally give Ned her own account, although he still hears echoes of another voice."),
    moment(19, "shelter", "signs", "A door opens", "The building beside the chapel",
      "With night approaching and Melanie barefoot, they need shelter. Melanie opens the door to a room with a fireplace. Ned remembers the lock his father opened in Arles."),
    moment(19, "phone", "home", "One ring", "Calling from the refuge",
      "Edward answers immediately. Ned can tell the family that both of them are safe. The request for a pair of shoes sets a practical task for the morning."),
    moment(19, "question", "home", "Side by side", "The two sisters arrive",
      "White hair and red hair appear together on the path. Kim asks which man was the father. The sisters have spent the night comparing thoughts. Ned can confirm their inference without giving a name."),
    moment(19, "march", "signs", "Wedding music", "The phone returned to Melanie",
      "Steve dials. A wedding march rings out on Sainte-Victoire even though Melanie thought she had changed it. The ordinary war over ringtones has survived her absence."),
    moment(19, "hands", "ned", "Two hands", "The final exchange beside the boulder",
      "Ned stays behind to look east. Kate returns and asks him about the night with Melanie. He lets Kate take both his hands and help him up. Neither seems anxious to catch the others."),
  ]);
  const event = id => events.find(e => e.id === id);
  const ticks = ["east", "charge", "door", "aunt", "holiday", "call", "pickup", "second", "uncle", "record", "delay", "gold", "march"]
    .map(id => {
      const {t, segment, date: label} = event(id);
      return {t, segment, label, major: true};
    });
  const refsFor = chosen => [...new Set(chosen.flatMap(e => e.refs))];
  function link(from, to, kind, label, note) {
    const a = event(from), b = event(to);
    links.push({from, to, kind, label, books: [title], certainty: "inferred", note,
      locator: a.locator + " · " + b.locator, refs: refsFor([a,b])});
  }
  link("plain", "red", "causal", "Too close", "Ned cannot separate the remembered slaughter on the plain from his own physical response to the place.");
  link("followed", "paper", "causal", "A wager", "Yesterday’s pursuit tells Phelan where to wait today.");
  link("square", "door", "retrograde", "His return", "Ned fills in the moment Phelan missed. Only the telling doubles back.");
  link("column", "woman", "convergence", "One carving", "Phelan names the stone. Ned names the figure he sees in it.");
  link("warning", "call", "foreshadow", "The visit", "Phelan supplies the place and occasion. Gobble’s summary and the account in chapter 9 tell us Ned goes anyway.");
  link("call", "host", "causal", "She answers", "Ned asks for help. His call brings Melanie into the ceremony.");
  link("terms", "wait", "causal", "Borrowed time", "The three days become Kate’s argument for keeping the police out of the search.");
  link("locked", "pickup", "causal", "Spare keys", "The abandoned vehicle requires a second trip to the site with an adult who can drive it back.");
  link("antlers", "blow", "causal", "Mistaken target", "Greg stops moving. Ned turns on the man with the antlers before he understands how Greg survived.");
  link("taxi", "forum", "convergence", "A trace", "The party’s search leads them to the cemetery after the woman who spent the night there has gone.");
  link("trap", "branch", "causal", "No retreat", "The druid holds the path back to the gate. The wolves force the men to defend themselves among the graves.");
  link("tray", "blade", "causal", "A debt", "Phelan’s answer to Cadell’s complaint about an unfair contest is to suffer the same injury.");
  link("record", "word", "causal", "Exact words", "Meghan has a record of the evidence. She can correct an assumption the others have been making about the loser’s fate.");
  link("eastward", "turn", "foreshadow", "A direction", "Only looking back on the encounter does Ned read the turn of the boar as a way of pointing.");
  link("chasm", "cook", "causal", "A local guide", "Ned has a name for the place. He now needs someone who knows how to get there.");
  link("bracelet", "stone", "foreshadow", "On loan", "The gift felt like cold metal at the villa. Near the cave it gives off light.");
  link("contest", "count", "convergence", "First there", "Neither of the two parties to the dispute can deny that Ned was there to see both of them arrive.");
  link("ancestry", "child", "causal", "A withheld name", "Recognition leads to the question of paternity. Ysabel distinguishes the one time she bore a child from the many times the men came back.");
  link("phone", "question", "causal", "Morning party", "After the call, the party climbs to bring supplies. The sisters also bring a question they have worked out together.");
  function thread(name, note, ids) {
    const chosen = ids ? ids.split(" ").map(event) : events;
    return {name, major: true, refs: refsFor(chosen), stops: chosen.map(e => e.name), note};
  }
  const routes = [
    thread("What the reader learns", basis),
    thread("Once more through the door", "Chapters 1–5 · Restore the walk’s order inside the café scene. Ned is already in the market before the watcher discovers that he has come back.",
      "music grate skull figure roof espresso followed paper screen square door moon column woman past warning dogs intervene away"),
    thread("The two Edwards", "Chapters 1–19 · Ned first thinks about getting in the way of the photograph. His changing view of his father takes in ageing, improvisation at a gate and an unexpected defence of his life.",
      "facade music lie grey tell arch lock branch coffin record shelter phone"),
    thread("The family out of sight", "Chapters 6–19 · The relatives he has never met turn out to have been watching over the family for years. Read the old silence beside the sisters’ first joint deduction.",
      "aunt photos sudan owl cousins tell reach uncle years funeral beard sight friends question"),
    thread("The boar and the mountain", "Chapters 4–18 · Take the first drive before following the encounters with the animal. The place where Ned was most ill becomes the one destination he insists on reaching.",
      "plain red boar druid eastward turn chasm cook double unmask player gold laugh stone"),
    thread("What the men remember", "Chapters 2–19 · Compare the artist’s uncertain memory with the precise account of the deaths at the chasm. Keep the question of paternity open after both farewells.",
      "roof watch column past owl names terms antlers glanis guest blade confide wound used contest drop ancestry child coat"),
    thread("The missing woman", "Chapters 8–19 · Follow the call for a ride into the ceremony, then follow Ysabel’s own account of the night. Her fear of being left alone precedes Melanie’s account of waiting inside.",
      "persuade shrine dark call bull host terms locked wait shawl cup taxi forum doubt found back shelter phone march"),
    thread("Two cars", "Chapters 11–14 · A night drive brings Greg to the attention of the druid. Splitting up at the villa leaves three people in Arles with no easy exit.",
      "pickup druid antlers blow hammer lists baux arch glanis second forum lock trap uncle branch coffin years"),
    thread("Reading a wound", "Chapters 5–16 · First a shoulder hurts, then an arm needs binding. The two sisters have barely finished treating Greg before they have a new reason to work together.",
      "dogs intervene lie wolves branch coffin funeral beard guest tray blade wing wound friends"),
    thread("The rule that matters", "Chapters 9–19 · Trace what happens to Ysabel’s words as Ned and Kate report them, the family writes them down and the men discover a third participant.",
      "terms tell wait druid record word doubt papers turn chasm cook found contest count ancestry child"),
    thread("A joke survives", "Chapters 3–19 · Listen for the change from a trick with a phone to a plea for help. When Ned considers calling down from the mountain, a joke helps him keep climbing.",
      "charge plunge call locked pickup laugh back phone march hands"),
  ];
  return {
    ...common, id: "ysabel-timeline", name: "The boy comes back", sources, note: basis,
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [312, 44], calendar: "Scenes in reading order",
      chronology: {basis, uncertainty: limits, refs: refsFor(events),
        travel: "The two searches in chapter 13 are simultaneous in broad outline. Kim supplies reports while Ned is on the road and at lunch. The old feast belongs to Ysabel’s recollection."},
      scale: {unit: "scene", xLeft: 158, xRight: 1354, breakGap: 12, segments},
      tracks: [
        {id: "signs", label: "Clues", sublabel: "Seen or heard", tint: "#31685e"},
        {id: "man", label: "The rivals", sublabel: "And Ysabel", tint: "#2e547e"},
        {id: "ned", label: "Ned", sublabel: "The boy", tint: "#8a332c"},
        {id: "home", label: "The villa", sublabel: "Family and crew", tint: "#765827"},
      ], axis: {ticks}, eras, events, links,
      annotations: [
        {at: [302, 756], width: 157, title: "Two uses for a newspaper",
          text: "First it hides the watcher. When Ned comes back it lies between them, folded to the weather forecast."},
        {at: [490, 369], width: 101, title: "Beltaine",
          text: "Torches burn inside Entremont. Just outside the sun is still up."},
      ],
    },
    books: [{title, sources, limits, routes}],
  };
}

function kin() {
  const {sources, scene} = reading([gobble, publisher, overview, cafe]);
  const homes = [
    {id: "family", name: "Ned’s family", color: "#743933"},
    {id: "old", name: "The old story", color: "#265d62"},
    {id: "crew", name: "Friends in Provence", color: "#765729"},
  ];
  const relatives = "Penguin · family history and Fionavar questions";
  const names = "Penguin · question on names";
  const parents = "BrightWeavings overview · the Marriners";
  const sisters = scene(14, "Kim crosses the lawn · Gobble · " + together + " · " + relatives,
    "Danger to Ned brings Kim and Meghan together after twenty-five years of silence. The family resemblance is suddenly visible when they stand together, despite the red hair and the white.", 0, 1);
  const son = cite("Gobble · " + atTime + " · " + names, stakes +
    " He shares his father’s first name, Edward. Ned is the son’s familiar name. His aunt can sense his distress from England before he even knows her voice.", 0, 1, 9);
  const revelation = scene(19, "The question about the child · Gobble · " + ending,
    "Gobble says the ending reveals Ned’s descent from Ysabel. In the cave Ysabel addresses Ned as her own blood. Cadell has just remarked on the resemblance to Meghan. The women’s line suggests a connection without naming the intervening generations.", 0);
  const nodes = [], edges = [], unions = [];
  function add(id, x, y, name, epithet, evidence, more) {
    nodes.push({id, name, epithet, at: [x, y], house: "family", w: 166, h: 70, size: 16, major: true, ...evidence, ...more});
  }
  add("elder", 152, 160, "Her father", "Reported sight", scene(16, "Meghan corrects Edward at the table",
    "Meghan reaches back one generation farther than the woman in the story. The family also credited that woman’s father with the gift. This is testimony handed down in a family."), {status: "inferred"});
  add("seer", 377, 160, "Great-grandmother", "Of the sisters", scene(16, "Edward’s question about a grandmother",
    "Meghan corrects both the generation and the scale of the claim. Stories about second sight are common where the family comes from. The story alone cannot prove the source of Ned’s new ability."), {w: 190});
  add("gran", 415, 277, "Grandmother", "Grew up in Wales", scene(6, "Kim’s photographs and Ned’s memory of Beltaine",
    "The mother of the two sisters had Irish and Welsh roots. She told Ned about the night of the dead and sent photographs of him to Kim. Death put an end to that private exchange two years before the visit to Aix."));
  add("dave", 131, 414, "Dave", "Ned’s uncle", scene(14, "The cemetery · " + relatives,
    "Kim’s husband arrives while the druid blocks the exit. The language he uses belongs to experience shared with his wife. Penguin points back to their travels in Fionavar.", 1), {aliases: ["Dave Martyniuk"]});
  add("kim", 321, 414, "Kim", "Ned’s aunt", scene(6, "The phone call and the meeting at the tower",
    "Meghan’s elder sister practises medicine in England. Asking questions on a night walk, Ned discovers how closely this woman he has never met has followed his life."), {solid: true, aliases: ["Kim Ford"]});
  add("meghan", 513, 414, "Meghan", "Ned’s mother", cite(parents + " · Chapter 16 · the handwritten record",
    "Meghan is working in Sudan when Ned goes to Provence. Once home with the group she writes down what happened, then catches a distinction between killing a rival and offering him in sacrifice.", 2, 9), {solid: true});
  add("father", 712, 414, "Edward Marriner", "Ned’s father", cite(parents + " · " + names + " · Chapter 13 · the gate",
    "The photographer takes his son to Provence. He refuses to let Ned climb into the cemetery alone and opens the lock himself. His son has to revise his estimate of what a father knows how to do.", 2, 1, 8));
  add("ned", 508, 578, "Ned Marriner", "Edward, the son", son, {w: 202, h: 80, size: 18, aliases: ["Edward"]});
  const old = {house: "old"};
  add("phelan", 939, 180, "Phelan", "The visitor", cite("Chapter 5 · memories in the café · Chapter 13 · the guest from the sea",
    "The watcher thinks of other encounters without being able to date them. In Ysabel’s recollection, a guest at her father’s feast catches her eye. Gobble identifies the visitor as Phelan.", 3, 8, 0), old);
  add("cadell", 1242, 180, "Cadell", "The warrior", scene(9, "The award of a name",
    "The golden-haired man calls the woman back with the blood of a bull. She gives him his name after he explains what he would do to the stranger. He expects another duel."), old);
  add("ysabel", 1090, 349, "Ysabel", "Ned’s ancestor", revelation, {...old, solid: true});
  add("child", 1240, 497, "One child", "Father unnamed", scene(19, "Ysabel answers Phelan",
    "There was just one child in all those lifetimes. One of the rivals killed the other and died too soon himself. Ysabel was already carrying his child. She keeps the man’s name to herself."), old);
  add("melanie", 994, 584, "Melanie", "The host", scene(19, "Melanie’s account inside the cave",
    "Melanie describes seeing through Ysabel’s eyes, sharing what she knew and then having to wait inside. Their common experience is different from the descent Ysabel acknowledges in Ned."), {house: "crew"});
  add("kate", 151, 585, "Kate Wenger", "Ned’s friend", scene(1, "The voice in the cathedral · Penguin introduction",
    "The American exchange student joins Ned in the cathedral. Her knowledge of the region helps the family organize a search, and she stays behind to find him on the mountain the next morning.", 1, 7, 11), {house: "crew"});
  const evidence = source => source.refs.map(n => "[" + (n + 1) + "]").join(" ") + " " + source.locator + " · " + source.note;
  const tie = (from, to, kind, label, source, more = {}) =>
    edges.push({from, to, kind, label, note: evidence(source), ...more});
  tie("elder", "seer", "parent", "Father", scene(16, "The older of Meghan’s two examples",
    "The story runs from a father to a daughter. It gives Ned a male precedent for a gift that he sees in his aunt."));
  tie("seer", "kim", "ancestor", "Family tradition", scene(16, "The sisters’ great-grandmother",
    "The report goes back two generations beyond Ned’s grandmother. The account at the table leaves the links in between unnamed."), {via: [[256, 236], [256, 322]], dotted: true});
  tie("gran", "kim", "parent", "Photographs", scene(6, "News of Canada",
    "Kim explains that her mother was the channel through which she and Dave could keep up with the three Marriners."));
  tie("gran", "meghan", "parent", "Funeral", scene(14, "Kim explains her absence",
    "Their mother asked Kim to stay away from the funeral for Meghan’s sake. The younger daughter has read that absence as indifference."));
  tie("kim", "meghan", "kin", "Sisters", scene(14, "The two doctors", "After twenty-five years apart, both sisters attend to Greg’s wounded arm."));
  tie("dave", "ned", "kin", "Uncle", scene(14, "Dave names his wife to the druid · " + relatives,
    "Dave makes a forbidding first impression on his nephew at the Alyscamps. His account of Kim’s phone call explains how he knew what he was facing.", 1));
  tie("kim", "ned", "kin", "Aunt", scene(17, "A loan before the climb",
    "Kim takes off her bracelet and gives it to her sister’s son. He feels only cold metal at first."));
  tie("meghan", "ned", "parent", "Mother", scene(17, "The request for help",
    "Once certain of the hiding place, Ned appeals to his mother. Her help now means accepting a risk he proposes to take alone."));
  tie("father", "ned", "parent", "Father", scene(19, "The call from the refuge",
    "Ned calls his father first. Edward has to pass the news both to the others and to Meghan, who takes over the phone."));
  tie("ysabel", "ned", "ancestor", "Missing generations", scene(19, "At the cave", "Ysabel recognizes her own blood. The long chain to Ned cannot be filled in from her account."), {dotted: true, via: [[915, 453], [782, 525]], pinLabel: true});
  tie("ysabel", "child", "parent", "Mother", scene(19, "The answer to both men",
    "The mother supplies one birth and withholds the father’s identity. The child has no given name in this exchange."), {pinLabel: true});
  tie("phelan", "cadell", "bond", "Rivals", scene(15, "Two blades at the table",
    "The quarrel cannot be settled by killing during the search. Phelan wounds himself in the shoulder to match the injury he has inflicted on Cadell."), {pinLabel: true});
  tie("phelan", "ysabel", "bond", "The cup", scene(13, "The golden cup",
    "Ysabel remembers carrying a cup to the man she meant to marry. Her encounter with the guest changes her choice."), {pinLabel: true});
  tie("cadell", "ysabel", "bond", "The summons", scene(9, "Cadell kneels",
    "The man who brings her back still has to earn her choice. His preparations for a fight cannot secure it."), {pinLabel: true});
  tie("ysabel", "melanie", "possession", "One body", scene(9, "The woman in the road",
    "Ned identifies the person who came alone when he had expected Greg. The others are already addressing a different woman."), {pinLabel: true, layer: "structural"});
  tie("kate", "ned", "bond", "Companions", scene(19, "The boulder",
    "The others have gone on down the trail. Kate comes back to question Ned and gives him both hands to help him up."), {pinLabel: true});
  unions.push(
    {partners: ["dave", "kim"], kind: "marriage", note: evidence(scene(7, "The question about cousins · Chapter 16 · the tower path",
      "Kim tells Ned that he has no cousins in England. Later she tells Meghan that both she and Dave would have wanted children. She ties the loss to an earlier choice.", 9))},
    {partners: ["meghan", "father"], kind: "marriage", note: evidence(scene(14, "The reunion at the villa",
      "Meghan looks at her shirtless husband. His shirt has gone to bind Greg’s arm. Their marriage joins the two people who now have to decide how much freedom to give Ned."))},
  );
  // A visit here changes whose evidence the reader has. A return to a
  // person always opens another episode in the family history.
  function thread(key, name, time, note, rows) {
    const extra = {stranger: [3], arrival: [1], guide: [2], terms: [0]};
    return journey(name, time, note, rows.map(([part, who, chapter, label, locator, text]) => ({
      id: key + "/" + part, place: nodes.find(n => n.id === who).name, label, ...scene(chapter, locator, text, ...(extra[part] || [])),
    })));
  }
  const routes = [
    thread("sight", "Who could see?", "Chapters 6, 16–19", "Follow the family’s account of second sight forward from the oldest reported instance, then test the story against what Ned experiences.", [
      ["father", "elder", 16, "A male precedent", "Meghan’s answer to Edward",
        "Meghan remembers hearing about a man with second sight. Even if the stories are true, nothing here makes the gift exclusive to one sex."],
      ["daughter", "seer", 16, "A correction", "The generation before the grandmother",
        "The woman in the story is the sisters’ great-grandmother. Moving back one more generation matters when Ned later weighs the distance between family memory and legend."],
      ["account", "meghan", 16, "A physician qualifies the story", "The notes at the table",
        "Meghan frames the report as a familiar kind of story in Wales, Ireland and western England. She records what happened to her son with much more care than she can give the older reports."],
      ["garden", "kim", 16, "A summons in England", "Kim explains her flight from London",
        "Kim sensed her nephew while in her own garden. She had never felt him like this before. She committed herself to reaching France before knowing what had happened to him."],
      ["lesson", "ned", 6, "Seeing his aunt", "The test at the tower",
        "With Kim at his side, Ned tries looking inward again. Her presence supplies a comparison he can check against the person standing next to him."],
      ["gift", "kim", 17, "A second kind of help", "The green stone",
        "Kim cannot make the final approach in Ned’s place. She unfastens her silver bracelet and passes him something he can carry beyond the reach of her voice."],
      ["light", "ned", 18, "A change at the cave", "The last descent to the opening",
        "He finds the stone shining on his wrist without knowing when the light began. The experience is clear to him. Its cause and the bracelet’s part in his success are less clear."],
      ["question", "ysabel", 19, "She asks about the bracelet", "Before the rivals arrive",
        "After the long run Ned has to explain who helped him. He identifies the woman who owns the bracelet by her connection to his mother."],
    ]),
    thread("letters", "The missing years", "Chapters 3, 6–7, 10, 14, 16 and 19", "Trace the two different versions of a silence. The grandmother sends news one way while a funeral is misunderstood the other way.", [
      ["picnic", "ned", 3, "The first of May", "Family memories of the holiday",
        "When the season comes up at the villa, Ned has a personal association with it. The family sometimes used to take a picnic on May Day."],
      ["stories", "gran", 6, "A different season", "Sounds outside the tower",
        "The danger coming through the woods calls up what his grandmother taught him about the dead abroad on Beltaine. Her account has outlived the family picnics."],
      ["photo", "kim", 6, "A likeness two years old", "A first look at her nephew",
        "She can compare the young man in front of her with pictures his grandmother sent her. Ned had imagined an aunt who knew nothing about him."],
      ["vow", "meghan", 6, "Plans for two", "Kim recalls Meghan at seventeen",
        "In the older sister’s reconstruction, the younger had believed they shared a future in medicine. A sudden civil wedding and a move across the ocean ended that expectation."],
      ["cousins", "kim", 7, "A missing branch", "The walk back from the tower",
        "Ned wonders how much family has been kept from him. When he asks about English cousins, Kim says she cannot have children. He tries to change the subject."],
      ["silence", "father", 10, "What Edward knew", "Ned tells his father about Kim",
        "The breach predates his acquaintance with Meghan. He knew his mother-in-law stayed in touch with Kim and learned to stop asking Meghan questions about her sister."],
      ["request", "gran", 14, "A last request", "Kim’s account of Toronto",
        "Kim says she said farewell a month before their mother died. Their mother feared for Meghan and asked Kim to miss the funeral. That decision made the breach harder to mend."],
      ["white", "meghan", 14, "A different remark about hair", "By Greg’s dressing",
        "Kim recalls being accused of dyeing her hair to deceive people. Meghan can now joke about her sister’s age. Treatment of the injured man keeps the two doctors in the same place."],
      ["friends", "kim", 16, "Where the others went", "Walking away from the tower",
        "For once Meghan asks about the friends in the story she had refused to accept. Kim accounts for them one by one, including the two who came home together."],
      ["sisters", "ned", 19, "Two heads on the trail", "The morning ascent",
        "Watching for the party from above, he can pick out white hair beside red. The women have spent much of the night pooling ideas. Their first question takes him by surprise."],
    ]),
    thread("guard", "An uncle by marriage", "Chapters 6, 10 and 13–16", "Read the risks the adults take for each other alongside a young man’s changing idea of what it means to belong to a family.", [
      ["loan", "kim", 6, "An unexpected disclosure", "The conversation before the wolves",
        "Kim tells Ned where her husband is. She and Dave have found a way to look after the younger sister even while she refuses contact."],
      ["watch", "dave", 6, "Near Darfur", "Ned asks about an attack",
        "Ned questions whether one man can keep a doctor safe in a war. Behind the question lies his own long fear that his mother might be abducted."],
      ["call", "meghan", 10, "News reaches Sudan", "The telephone at the villa",
        "The presence of her sister in France alongside her family needs repeating. The crisis that begins with a missing assistant is now exposing a second story to Meghan."],
      ["gate", "father", 13, "The father goes in too", "The lock at the Alyscamps",
        "Edward has his son and Greg keep watch while he works on the cemetery gate. Once inside he tries to keep the druid talking when the retreat is cut off."],
      ["arrival", "dave", 14, "He knows their names", "The newcomer at the tombs",
        "Dave introduces himself to the Marriners in the middle of a confrontation. He knows the details of Meghan’s flight and has had a separate briefing from his wife."],
      ["branch", "father", 14, "A branch changes hands", "When the wolves close",
        "Edward catches a thrown branch and uses it with startling effect. Ned had seen his father lose track of ordinary possessions often enough to be surprised at how fast he moves."],
      ["knife", "ned", 14, "A small knife", "At ground level among the wolves",
        "The knife Ned had ready gives him almost no defence against the wolf. From the ground he watches the adults intervene. His uncle’s strength belongs to a different order."],
      ["shave", "dave", 14, "A hurried shave", "The cuts on his face",
        "The man who stood his ground in the cemetery is anxious to change his appearance before Meghan sees him. The two small cuts expose how hurriedly he has done it."],
      ["recognition", "meghan", 14, "He has been there before", "Dave in the dining-room doorway",
        "She recognizes her brother-in-law despite the shave. His appearances near her postings now fit together. Ned expects outrage and hears the adults reckon up the occasions instead."],
      ["knee", "kim", 16, "Who should go up?", "Before the second visit to the tower",
        "Kim leaves her husband at the car. She fears what could happen to the wounded man above if the two came to blows. Dave’s sore knee is only part of the argument."],
    ]),
    thread("rivals", "Which man was the father?", "Chapters 9, 13, 15 and 19", "Follow the rivalry through an offer of marriage, an interrupted duel and a question neither man can answer. The sequence gives neither rival a parent edge.", [
      ["feast", "ysabel", 13, "Her father’s feast", "Memory at the cemetery",
        "She remembers walking out with a golden cup and picking out the eyes of a guest among the assembled men. Looking back, she can isolate an instant without explaining all its consequences."],
      ["guest", "phelan", 13, "A stranger by sea", "The cup from the lake",
        "The chosen man came from outside the community. Offering the cup to a guest at her father’s feast lays the ground for the argument over who belongs here."],
      ["stranger", "ned", 5, "The private image", "A woman or a column? · BrightWeavings reading",
        "The watcher takes Ned’s knowledge of the carving personally. His anger reveals the force the image still has for him long after he made it."],
      ["name", "cadell", 9, "A warrior’s answer", "Before the sword is offered",
        "Cadell declares himself willing to prove his love with the other man’s blood. Ysabel uses the answer to give him a name suited to the warrior before her."],
      ["blade", "phelan", 9, "A hand stopped", "The sword on open palms",
        "He has already reached out when Ysabel stops him. The hand that would take a weapon must draw back because the woman who was to reward victory refuses this contest."],
      ["rule", "ysabel", 9, "She reserves consent", "Terms after the refusal",
        "She forbids killing now. If one finds her, she may still allow him to offer up the loser. The difference between a duel and a sacrifice will become a clue for Meghan."],
      ["match", "cadell", 15, "A laugh at the table", "Phelan’s second knife",
        "A shoulder wound puts Cadell at a disadvantage. When Phelan puts a blade through his own shoulder Cadell laughs. Even the choice to level the contest has cost them blood."],
      ["deaths", "phelan", 19, "Deaths that lasted", "The memory of the precipice",
        "The men recall one of the killings on this very mountain. Others died there too. For those men, unlike the two speaking in the cave, the deaths were final."],
      ["hair", "cadell", 19, "An overlooked likeness", "Looking again at Ned",
        "Ysabel makes them look at the boy. Cadell recalls the colour of Meghan’s hair and realizes what the encounter with the sisters should have told them."],
      ["birth", "child", 19, "Only once", "Phelan’s question about number",
        "One of the rivals survived the other only briefly. The mother’s account distinguishes that pregnancy from every other return. The child cannot be assigned to a named father."],
      ["answer", "ned", 19, "An answer for his aunt", "Kim asks on the mountain",
        "When Kim asks which of the two fathered the child, Ned can say only that the men asked and Ysabel did not tell them. He confirms the sisters’ larger deduction."],
    ]),
    thread("return", "Whom does Ned bring back?", "Chapters 1–2, 4, 9–10 and 17–19", "Trace the two distinct ties that meet in the cave. Descent connects Ned to Ysabel. A call for help connects him to Melanie.", [
      ["guide", "melanie", 1, "The leaflet", "Before the test photographs",
        "Melanie gives Ned something to read about Saint-Sauveur and encourages a visit. Her ordinary efficiency has a long reach in this story."],
      ["companion", "kate", 2, "An accomplice", "At the opening under the cathedral",
        "Kate is close enough to hear Ned from below and to call down when his silence frightens her. Their discoveries will keep both of them involved."],
      ["tour", "melanie", 4, "Looking for an angle", "South of Sainte-Victoire",
        "The camera crew examines the mountain while Melanie relates the history of the plain. The setting means something different to the boy becoming ill in the van."],
      ["help", "ned", 9, "A ride home", "The summons at Entremont",
        "The need to leave makes a phone call seem the obvious course. The person who answers that need is the last one he expected to see arrive alone."],
      ["terms", "kate", 10, "Hold off for three days", "The discussion of the police",
        "Kate uses the terms they heard at the ceremony to argue for a delay. She is also asking the adults to take the testimony of two teenagers seriously."],
      ["clue", "meghan", 17, "A different kind of death", "In the cloister",
        "Looking for a place of sacrifice gives the family a more precise question. Ned suddenly connects an old military victory with a second memory that only he has."],
      ["notes", "melanie", 17, "An absent researcher", "The explanation back at the villa",
        "The word for the chasm survives in Melanie’s notes. Ned thinks the woman he wants to rescue may herself have had a hand in the change of rules."],
      ["cave", "ysabel", 19, "The first arrival", "After the rivals claim success",
        "Neither of the two men was actually first. The boy counts in their story, Ysabel insists. Her acknowledgment of kin has altered what a successful search means."],
      ["back", "melanie", 19, "She can speak for herself", "After both farewells",
        "She recounts the gradual loss of control, the time spent waiting and the strength of the woman who had occupied her body. Ned still catches echoes of Ysabel in her."],
      ["last", "kate", 19, "An ordinary question", "The last exchange on the path",
        "Kate has a question about the night Ned spent with Melanie. Her interest in his answer and his willingness to fall behind the others give them time of their own."],
    ]),
  ];
  const words = (text, x, y, size = 20, italic = false) => ({text, at: [x, y], size, italic});
  const path = points => "M" + points.map(p => p.map(n => +n.toFixed(1)).join(" ")).join("L");
  const stroke = (points, weight = 2, stroke = "trim") => ({path: path(points), weight, stroke});
  const kx = 578, mx = 822;
  const bars = times(25, i => stroke([[kx + i * (mx - kx) / 24, 704], [kx + i * (mx - kx) / 24, 749]], 4, "pen"));
  const vignettes = [
    {name: "On loan", ...scene(18, "The light near the cave",
      "Ned discovers that the stone on Kim’s silver bracelet has begun to shine. Its size and setting here are symbolic."), marks: [
      stroke(arc(657, 198, 77, 32, 0, 360, 36), 5, "trim"),
      stroke(arc(657, 188, 77, 32, 0, 360, 36), 2, "pen"),
      {path: path(arc(657, 225, 20, 15, 0, 360, 20)), fill: "#326859", stroke: "pen", weight: 2},
      stroke([[646, 224], [657, 215], [663, 217]], 2, "paper"),
      words("Kim’s bracelet", 657, 277, 21),
      words("The stone lights up for Ned.", 657, 307, 17, true),
    ]},
    {name: "The breach", ...sisters, marks: [
      words("Twenty-five years apart", (kx + mx) / 2, 680, 23), ...bars,
      words("The sisters meet again", 700, 791, 30),
      words("Danger to Ned brings them together.", 700, 831, 21, true),
      words("Who can give them those years back?", 700, 862, 21, true),
    ]},
    {name: "The two Edwards", ...guide("Coming of age · Arles · pp. 130–131",
      "The frame recalls Edward gauging a view with his hands. In Gobble’s account Ned looks at his father and sees the grey in his hair."), marks: [
      ...[-1, 1].flatMap(a => [-1, 1].map(b => stroke([[238 + a * 61, 718 + b * 64],
        [238 + a * 105, 718 + b * 64], [238 + a * 105, 718 + b * 28]], 4))),
      ...[45, 36, 19].map(r => stroke([...ring(238, 718, r, r, 40), [238 + r, 718]], 1.7, "pen")),
      ...times(6, i => stroke([arc(238, 718, 19, 19, i * 60, i * 60)[0], arc(238, 718, 36, 36, i * 60 - 58, i * 60 - 58)[0]])),
      words("Arles", 238, 816, 27),
      words("Edward frames a picture.", 238, 850, 20, true),
      words("Ned sees his father going grey.", 238, 878, 20, true),
    ]},
    {name: "The golden cup", ...scene(13, "The feast remembered · Gobble · Summary · the cup · " + ending,
      "In Gobble’s account Ysabel chooses the visitor. Her choice cannot tell us which man fathered her child. The Russian text has water from a sacred lake in the golden cup. Gobble calls it wine.", 0), marks: [
      stroke(arc(1162, 671, 85, 13, 0, 360, 40), 2.5, "pen"),
      stroke(arc(1162, 671, 85, 60, 0, 180, 30), 3, "pen"),
      stroke(arc(1162, 676, 75, 45, 10, 170, 30)),
      stroke([[1162, 731], [1162, 765]], 6, "pen"),
      stroke(arc(1162, 771, 47, 7, 0, 360, 32), 2.5, "pen"),
      words("The golden cup", 1162, 816, 27),
      words("Ysabel chooses Phelan.", 1162, 850, 20, true),
      words("The cup cannot name a father.", 1162, 878, 20, true),
    ]},
  ];
  return {
    ...common, id: "ysabel-kin", name: "The two Edwards", sources,
    note: "Ned shares his father’s name. His mother and aunt share a silence. Gobble traces Ned’s ancestry farther back to Ysabel. The dotted line skips unnamed generations. She reasons that one rival must also be his ancestor without saying which one.",
    geography: {chart: "genealogy", cartouche: [700, 54], subtitle: "Ned’s family and the old story",
      houses: homes, nodes, unions, edges, vignettes, bands: [
        {id: "home", label: "What runs in the family?", left: 34, top: 95, right: 817, bottom: 646},
        {id: "past", label: "A child and a host", left: 835, top: 95, right: 1366, bottom: 646},
      ]},
    books: [{title, sources, limits: provenance + " The dotted line spans an unknown number of generations. The child’s father remains unnamed. The bond to Melanie records possession.", routes}],
  };
}

function aix() {
  const {sources, scene} = reading([prologue, overview, cafe, author, publisher]);
  const cut = 476, floor = 816, lawn = 337, scale = 11;
  const anchors = {
    villa: [755, lawn], tower: [224, 388],
    table: [306, floor], door: [641, floor], street: [809, floor], square: [1218, floor],
  };
  const {villa, tower: bell, table: desk, door, square, street} = anchors;
  const shift = ([x, y], dx, dy) => [x + dx, y + dy];

  // A section looking across the valley. The only arrows in it describe
  // sight and sound. The eastern tree screen hides the sun completely.
  function cypress(x, h, tint) {
    const top = lawn - h;
    const crown = smooth([[x, top], [x + 11, top + 55], [x + 15, lawn - 56],
      [x, lawn - 19], [x - 16, lawn - 58], [x - 9, top + 49]], 11, true);
    // The upper branches emerge from the dark first.
    const dawn = crown.filter(([u, y]) => u >= x && y < top + h * .53);
    return group(shape(box(x - 3, lawn - 28, 6, 28), "roof", "#755034"), shape(crown, "interior", tint),
      shape([...dawn, [x + 5, top + h * .31], [x + 4, top + h * .36], [x - 1, top + 18]], "interior", "#849252"),
      line([[x, top + 55], [x + 2, lawn - 37]], .8, "wall", 1.6));
  }
  const woods = group(
    tree(1185, lawn, {h: 160, seed: 5}), tree(1262, lawn, {h: 201, seed: 9, tint: "#647953"}),
    tree(1322, lawn, {h: 112, seed: 2}), tree(1120, lawn, {h: 128, seed: 4, tint: "#647953"}),
    times(5, i => shape(box(1008 + 33 * i, lawn - 56, 4, 56), "metal", "#415d49")),
    shape(box(1008, lawn - 50, 136, 49), "scaffold", "#93a47d", "cross"),
    cypress(870, 152, "#3c6454"), cypress(913, 179, "#375245"), cypress(950, 140, "#476b4f"),
  );
  const slope = [[350, 406], [437, 397], [514, 373], [581, 345], [645, lawn]];
  const valley = group(
    moon(94, 237, 34, .65),
    ground(smooth([[42, 290], [122, 304], [215, 323], [385, 341], [530, 335], [645, lawn]], 24), 415,
      {kind: "interior", tint: "#b3b7a0", hatch: null}),
    skyline(42, 376, 410, {low: 18, high: 42, depth: 26, tint: "#c4b99f"}),
    tower(...bell, {h: 144, w: 41, top: "flat", lit: false, gate: false}),
    place(group(
      shape(box(-23, -148, 46, 5), "masonry", "#d8bd91"),
      shape(box(-23, -103, 46, 5), "masonry", "#d8bd91"),
      arch(-13, -138, 26, 34, {tint: "#64513e"}),
      shape(ring(0, -109, 2.6), "metal", "#e8b453"),
      shape([[-10, -111], [-6, -118], [-5, -127], [0, -131], [5, -127], [6, -118], [10, -111]], "metal", "#e8b453"),
    ), ...bell),
    skyline(42, 402, 443, {low: 10, high: 36, depth: 8, seed: 25, tint: "#bc8366"}),
    [[90, 2], [131, 3], [170, 2], [271, 3], [311, 2]].map(([x, floors]) =>
      house(x, 406, {scale: .85, w: 41, floor: 17, pitch: 9, roofs: "hip", floors, lit: false,
        tint: floors === 3 ? "#e3cb9f" : "#d6a276", roofTint: "#ac5941"})),
    ground([[42, 406], ...smooth(slope, 18), villa, [1360, lawn]], 450,
      {kind: "foundation", tint: "#e4cda1", hatch: "diagonal"}),
    hachures(slope, {gap: 8, length: 18, weight: .9}),
    house(...villa, {scale: 2.45, w: 62, floors: 2, floor: 19, pitch: 13, roofs: "hip", tint: "#e3cba1"}),
    woods,
    shape(arrow([shift(villa, -89, -81), [476, 198], shift(bell, 44, -140)], {tail: 2, neck: 3, head: 16, length: 16}), "roof", "#943e33"),
    shape(arrow([shift(bell, 45, -114), [485, 318], shift(villa, -98, -41)], {tail: 2, neck: 3, head: 16, length: 16}), "roof", "#41656a"),
    times(3, i => line(arc(...shift(bell, 0, -118), 39 + i * 9, 42 + i * 9, 148, 212, 9), 1.6, "cable")),
  );
  const seat = (side, tint) => {
    const x = desk[0] + side * scale * 14;
    return group(chair(x, floor, {scale, flip: side === 1}),
      person(x, floor, {pose: "sit", flip: side === 1, hat: side === 1 ? "hair" : "none", tint, scale}),
      shape(ring(x - side * 3, floor - 126, 1.65), "metal", "#2f251c"));
  };
  // The cutaway stops at the threshold. The folded newspaper now
  // lies between Phelan and Ned.
  const paper = place(group(
    shape(box(-57, -10, 114, 10), "interior", "#f3e7c9"),
    shape([[-57, -10], [-39, -50], [74, -50], [57, -10]], "interior", "#fff8de"),
    line([[-56, -5], [57, -5]], 1),
    times(3, i => line([[-49 + 2 * i, -15 - 4 * i], [55 + 2 * i, -15 - 4 * i]], .8)),
  ), ...shift(desk, 0, -9.2 * scale));
  const cafeScene = group(
    shape(box(42, 569, 530, 247), "interior", "#f5e2bf"),
    shape(box(42, 725, 530, 91), "masonry", "#c89772", "horizontal"),
    shape(box(42, 719, 530, 7), "roof", "#905439"),
    shape(box(42, 569, 668, 9), "roof", "#825139"),
    shape(box(42, 578, 16, 238), "masonry", "#c4ae88", "brick"),
    shape(box(42, floor, 1318, 24), "masonry", "#c9b79b", "brick"),
    seat(-1, "#606568"), seat(1, "#984636"),
    table(...desk, {scale, w: 21, tint: "#ae8459"}),
    paper,
    place(group(
      shape([[-8, -9.2], [-8.4, -10.7], [-6, -10.7], [-6.5, -9.2]], "interior", "#fbf2d8"),
      shape(box(7.2, -12.6, 1.9, 3.4), "glass", "#df9b33"),
    ), ...desk, {scale}),
    shape(box(door[0] - 69, floor - 247, 138, 247), "masonry", "#b69b71", "brick"),
    shape(box(door[0] - 47, floor - 220, 94, 220), "interior", "#f9edc9"),
    shape(box(door[0] - 53, floor - 228, 106, 9), "roof", "#785439"),
    place(group(
      shape([[47, -220], [12, -199], [12, -9], [47, 0]], "roof", "#80523a"),
      shape([[42, -206], [17, -192], [17, -84], [42, -87]], "glass", "#bcd2c7"),
      shape([[42, -74], [17, -73], [17, -17], [42, -11]], "interior", "#ab7c58"),
      shape(ring(17, -79, 3), "metal", "#e8b453"),
    ), ...door),
    dog(...shift(street, 44, 4), {scale, flip: true, gait: "gallop", tint: "#654e43"}),
    dog(...shift(street, 223, 0), {scale, flip: true, gait: "walk", tint: "#9b784c"}),
    // The curving arrow repeats Ned’s account of his decision, outside
    // the scene at the table. No second Ned stands in the street.
    shape(arrow([shift(square, 10, -72), shift(square, 60, -160), shift(square, -59, -183),
      shift(door, 98, -180)], {tail: 3, neck: 6, head: 24, length: 32}), "roof", "#943e33"),
    times(3, i => line(arc(...shift(square, 0, -17), 36 + i * 23, 7 + i * 4, -35, 195, 20), 1.2, "guide")),
  );
  function stop(at, dy) { return {at, kind: "illustrated", offset: [0, dy], major: true}; }
  function visit(id, place, label, evidence, event) {
    return {id, place, label, ...evidence, links: [{label: "Read the scene", hash: "#ysabel-timeline?event=" + event}]};
  }
  const sourcesNote = "The prologue gives east and west. Profiles and walks use independent scales. The café drawing puts the conversation beside Ned’s earlier turn and the later attack.";
  const initial = [
      journey("Across the valley", "Prologue", "The arrows show sight and sound. The photographers have yet to leave.", [
        visit("dawn/woods", "The villa", "The eastern trees",
          cite("Prologue · opening paragraphs", "The oaks reach the wire fence. Boars forage outside, especially in winter. This morning is spring. Light picks out the tops of the cypresses first.", 0), "east"),
        visit("dawn/west", "Aix cathedral", "The bell tower",
          cite("Prologue · valley view and waxing moon", "Nothing hides Aix to the west. The cathedral tower stands out, and its bells carry back to the villa.", 0), "bells"),
      ]),
      journey("Ned", "Chapters 1 and 5", "Chapter 1 places Ned inside the cathedral. Chapter 5 lets him tell us where he turned back.", [
        visit("ned/grate", "Aix cathedral", "At the grate", scene(1, "At the baptistery · BrightWeavings overview · chapter 1",
          "Edward photographs the outside. Ned and Kate find a man at the grate by the baptistery. The inset shows Ned’s descent in section.", 1), "grate"),
        visit("ned/square", "Market square", "Halfway across", cite("Chapter 5 · Ned answers Phelan",
          "Ned says later that he was halfway across when he checked the café again. He cannot account for the impulse.", 2), "square"),
        visit("ned/return", "Café door", "A surprise", cite("Chapter 5 · the blocked exit",
          "He stands between the table and the door. The man who thought him gone is startled.", 2), "door"),
        visit("ned/seat", "Café table", "Across the paper", cite("Chapter 5 · the folded newspaper and the warning",
          "The paper lies between them. When Phelan warns him away from Entremont on the eve of Beltaine, Ned connects the place with something Kate said.", 2), "warning"),
      ]),
      journey("Phelan", "Chapter 5", "He followed the pair yesterday. Today he waits behind Le Monde. The street is his last position in the English selection.", [
        visit("man/table", "Café table", "A lapse", cite("Chapter 5 · the newspaper and the admission · Kay’s introduction · Penguin’s café question",
          "Kay names Phelan as the observer. Penguin describes him as bald. He has stopped hiding himself from Ned too soon.", 2, 3, 4), "screen"),
        visit("man/street", "The street", "Outside at last", cite("Chapter 5 · final paragraphs of the BrightWeavings reading",
          "Phelan walks through the door. Dogs waiting near the market attack him as he reaches the street.", 2), "dogs"),
      ]),
  ];
  // Each panel is a separate drawing. The lower registers follow the
  // order of a walk rather than a projection of city streets.
  const left = (p, y) => shift(p.map(v => v * .47), 28, y);
  const high = p => left(p, 61), low = p => left(p, 407);
  const spots = {
    villa: ["The villa", high(villa), 35], tower: ["Aix cathedral", high(bell), 20],
    table: ["Café table", low(desk), 28], door: ["Café door", low(door), 28],
    street: ["The street", low(street), 28], square: ["Market square", low(square), 28],
    pool: ["Pool", [496, 304], 27], field: ["Boar field", [575, 292], 39],
    road: ["Villa road", [411, 307], 24], car: ["Barrier", [313, 314], 17],
    towerPath: ["Forest path", [213, 316], 21], ruin: ["Round tower", [104, 334], 23],
    grate: ["Baptistery", [92, 395], -17], tunnel: ["Roman street", [208, 428], 21],
    cloister: ["Cloister", [317, 403], -24], column: ["Carving", [405, 403], -24],
    clock: ["Clock tower", [512, 400], 27], hotel: ["Town hall", [608, 400], 27],
    cours: ["Cours Mirabeau", [130, 867], 31], ring: ["Ring road", [289, 859], 39],
    stade: ["Stadium", [416, 867], 31], route: ["Vauvenargues road", [559, 861], 37],
    bez: ["Béziers", [777, 144], -42], nimes: ["Nîmes", [893, 144], -42],
    baux: ["Les Baux", [1071, 144], -46], arch: ["Arch", [1180, 144], -51], spring: ["Spring", [1292, 144], -42],
    market: ["Market", [776, 267], 24], arena: ["Arena", [873, 267], 24],
    theatre: ["Theatre", [977, 267], 24], forum: ["Forum", [1076, 267], 24],
    gate: ["Gates", [1181, 267], 24], graves: ["Alyscamps", [1297, 267], 24],
    lot: ["Van", [764, 415], 25], wall: ["Outer wall", [854, 407], 33],
    houses: ["Houses", [967, 404], 36], main: ["Main street", [1081, 404], 36],
    shrine: ["Sanctuary", [1196, 399], 41], cover: ["Hiding place", [1302, 404], 36],
    south: ["South road", [767, 892], -32], pour: ["Pourrières", [887, 892], -32],
    stop: ["Lookout", [997, 887], -27], north: ["North road", [1113, 887], -27],
    foot: ["Trailhead", [758, 775], 35], pines: ["Pines", [866, 731], -62],
    bends: ["Zigzags", [960, 696], 39], chapel: ["Chapel", [1094, 631], -64],
    ridge: ["Ridge", [1236, 585], -24], cave: ["Cave", [1292, 671], 29],
    edge: ["Garagaï", [1304, 755], 52], refuge: ["Refuge", [1041, 642], 45],
  };
  const positions = Object.fromEntries(Object.entries(spots).map(([k, [, p]]) => [k, p]));
  const name = k => spots[k][0];
  const spotByName = Object.fromEntries(Object.keys(spots).map(k => [name(k), k]));
  const settlements = Object.fromEntries(Object.values(spots).map(([k, p, dy]) => [k, stop(p, dy)]));
  const sceneArt = group(
    place(valley, 28, 61, {scale: .47}), place(cafeScene, 28, 407, {scale: .47}),
    [[26, 24], [705, 24], [26, 488], [705, 488]].map(([x, y]) =>
      line([[x + 13, y], [x + 654, y], [x + 667, y + 13], [x + 667, y + 433],
        [x + 654, y + 446], [x + 13, y + 446], [x, y + 433], [x, y + 13], [x + 13, y]], 1.1)),
    // The tower and the footpath above the villa.
    line([[104, 334], [152, 315], [210, 316], [296, 311], [315, 314], [411, 307], [497, 293], [575, 292]], 2),
    tower(104, 334, {h: 41, w: 34, top: "flat", lit: false, gate: true}),
    times(6, i => tree(152 + i * 21, 309 - (i % 3) * 3, {seed: i + 3, h: 25 + i % 4 * 3})),
    shape(box(309, 288, 4, 24), "metal", "#63472f"), shape(box(286, 289, 50, 4), "roof", "#983e30"),
    shape([[464,304],[478,285],[527,285],[514,304]], "glass", "#87b2b2"),
    shape([[544,302],[564,284],[653,282],[633,304]], "interior", "#b6b679", "diagonal"),
    // The cathedral in section, then the walk to the café.
    shape([[48,395],[153,395],[153,428],[242,428],[242,403],[464,403],[479,400],[659,400],[659,407],[252,409],
      [252,437],[145,437],[145,403],[48,403]], "masonry", "#c7a47b", "brick"),
    times(6, i => line([[70 + i * 9, 391],[76 + i * 9, 403]], 1.4)),
    shape(box(160, 397, 76, 30), "interior", "#514335"),
    times(2, i => shape(ring(198 + i * 21, 418, 6, 8), "masonry", "#e2c398")),
    times(6, i => shape(box(277 + i * 32, 388, 5, 15), "masonry", i === 4 ? "#a14c31" : "#b09976")),
    shape(box(272, 384, 174, 4), "masonry", "#aa7756"),
    tower(512, 400, {h: 46, w: 23, gate: true, lit: false}),
    shape(ring(512, 367, 6), "metal", "#ffedb0"), line([[512,362],[512,367],[516,369]], 1),
    house(608, 400, {w: 72, floors: 2, floor: 13, pitch: 8, roofs: "hip"}),
    // Approaches to Aix. The branching line marks the stadium turn.
    line([[66,867],[131,867],[224,859],[289,859],[377,848],[454,852],[558,861],[647,849]], 2.6),
    line([[377,848],[401,865],[416,867]], 1.3),
    line(arc(289, 859, 31, 17, 0, 360, 19), 1.6),
    [0,1].map(i => line(arc(416,867,32-i*5,12-i*4,0,360,24), 1.7)),
    times(5, i => tree(79 + 27*i,862,{seed:i*3,h:34 + (i % 2)*8})),
    // Search roads. Kim reports from Nîmes and Béziers while Ned
    // follows the cliff road to Glanum.
    line([[777,144],[832,150],[893,144]], 2),
    skyline(752, 140, 50, {low: 15, high: 24, depth: 6}),
    shape(box(860,125,70,19), "masonry", "#ad7850"),
    times(6, i => arch(863 + 11*i,130,7,15,{tint:"#524631"})),
    ground([[1012,142],[1041,134],[1047,115],[1077,112],[1095,128],[1112,126],[1121,139],[1156,143]],149,{tint:"#bb9873"}),
    times(3, i => shape(box(1059+10*i, 106+(i%2)*3, 8, 10), "masonry","#a47a58")),
    line([[1071,144],[1111,153],[1140,148],[1180,144],[1233,151],[1292,144]], 2),
    shape(box(1159,107,42,37), "masonry","#c8996e","brick"),
    arch(1169,117,22,27,{tint:"#64503c"}), shape(box(1155,102,50,6),"masonry","#daba85"),
    shape(ring(1292,140,36,10), "glass", "#709697"),
    line([[734,183],[1342,183]], .8, "guide"),
    // Arles from a market tent to the stone coffins.
    line([[743,267],[1181,267],[1224,259],[1297,267],[1337,267]],1.6),
    [759,790].map(x=>line([[x,240],[x,267]],2)), shape([[749,243],[777,223],[802,243]], "roof","#93432b"),
    shape(box(835,235,76,32), "masonry","#bb8864","brick"),
    times(5, i => times(2, j => arch(839+i*14,239+15*j,10,13,{tint:"#6f513f"}))),
    times(5,i=>shape(box(946+i*10,257-i*5,10,10+i*5),"masonry","#c6996c")),
    times(2,i=>shape(box(1062+i*22,229,7,38),"masonry","#ba8d60")),
    shape(box(1057,226,38,6),"masonry","#c4ac7e"),
    times(7,i=>line([[1160+i*7,232],[1160+i*7,267]],2)),
    line([[1160,237],[1202,237]],2),
    times(3,i=>shape(box(1247+i*31,254,26,11),"masonry","#ad987d","horizontal")),
    line([[734,310],[1342,310]],.8,"guide"),
    // Entremont. Light the processional road, leave the cover low.
    ground([[735,415],[788,413],[820,407],[939,404],[1104,404],[1196,399],[1302,404],[1341,405]],420,{tint:"#deb983"}),
    shape([[746,404],[756,404],[760,394],[791,394],[791,412],[746,412]],"interior","#ddd6bd"),
    [756,782].map(x=>shape(ring(x,413,4),"metal","#443f34")),
    shape(box(836,370,36,36),"masonry","#b3936e","brick"),
    times(4,i=>shape(box(921+i*27,386+i%2*6,21,17-i%2*6),"masonry","#b09164","brick")),
    times(4,i=>group(line([[1053+18*i,402],[1053+18*i,380]],2),
      shape([[1049+18*i,379],[1052+18*i,368],[1058+18*i,378],[1055+18*i,382]],"roof","#bc5326"))),
    shape(box(1187,362,18,38),"masonry","#c1976d","brick"),
    times(3,i=>shape(box(1271+i*22,394-i*3,20,10+i*3),"masonry","#b89569")),
    // The west ridge and Garagaï in profile.
    ground([[722,780],[780,772],[850,740],[885,716],[936,681],[985,658],[1040,642],[1094,631],
      [1131,602],[1146,583],[1170,610],[1205,598],[1236,585],[1296,600],[1323,645],[1335,754],[1350,780]],785,
      {kind:"foundation",tint:"#e2c794",hatch:"diagonal"}),
    times(5,i=>tree(783 + i*22,760-i*11,{h:36+i%3*6,seed: i+4})),
    line([[758,775],[834,755],[865,732],[938,712],[905,701],[959,696],[933,680],[985,673],[961,665],[1041,642],[1094,631]],2.1),
    shape(box(1022,625,38,18),"masonry","#ae8257"),
    house(1094,631,{w:41,floors:1,floor:24,pitch:12,roofs:"gable"}),
    line([[1146,585],[1146,548]],3), line([[1136,561],[1156,561]],3),
    shape([[1253,686],[1258,655],[1265,640],[1289,630],[1301,637],[1315,658],[1326,668],[1330,683]],"interior","#59473c"),
    shape([[1273,742],[1290,734],[1299,720],[1305,746],[1329,751],[1326,762],[1298,771],[1293,756]],"interior","#4f4136"),
    line([[734,819],[1342,819]],.8,"guide"),
    line([[767,892],[840,884],[887,892],[942,901],[997,887],[1052,879],[1113,887],[1190,900]],2.1),

  );
  const titles = {
    "West · Aix": [197, 68, 0, 17, "polity"], "East · spring dawn": [515, 68, 0, 17, "polity"],
    "Wire fence": [527, 247, 0, 13, "plain"], "Boars forage outside, especially in winter": [352, 93, 0, 14, "plain"],
    "Cypresses": [460, 123, 0, 14, "forest"], "Oak woods": [602, 112, 0, 15, "forest"],
    "A clear view": [251, 142, 0, 15, "warning"], "The bells carry back": [250, 186, 0, 14, "plain"],
    "Phelan": [100, 697, 0, 15, "plain"], "Ned": [241, 697, 0, 15, "plain"],
    "Le Monde": [171, 708, 0, 14, "plain"], "Ned turns back": [557, 689, 0, 17, "warning"],
    "The waiting dogs": [478, 740, 0, 14, "plain"],
    "Aix · café": [114, 565, 0, 16, "polity"], "Chapter 5": [604, 565, 0, 14, "plain"],
    "Two searches": [850, 62, 0, 18, "polity"], "To Glanum": [1168, 62, 0, 18, "polity"],
    "Arles · closed for the holiday": [1038, 209, 0, 17, "polity"],
    "Entremont · Beltaine": [1038, 341, 0, 17, "polity"],
    "Mont Sainte-Victoire": [1038, 520, 0, 21, "polity"],
    "Chapter 18 · the climb": [860, 581, 0, 16, "plain"],
    "Beyond the cross": [1130, 740, 0, 16, "plain"],
    "Chapter 4 · the drive": [1265, 879, 0, 15, "plain"],
  };
  const routes = initial;
  const run = (key, who, time, note, rows) => routes.push(journey(who, time, note, rows.map(
    ([part, where, ch, label, locator, text, event]) => {
      const v = {id: key + "/" + part, place: name(where), label, ...scene(ch, locator, text)};
      if (event) v.links = [{label: "Read the scene", hash: "#ysabel-timeline?event=" + event}];
      return v;
    })));
  run("stone", "Ned and Kate at Saint-Sauveur", "Chapters 1–2", "Follow Ned below the floor and back into daylight. Kate’s light reaches farther than her feet.", [
    ["outside", "tower", 1, "A difficult façade", "The crew unloads",
      "Edward considers a balcony opposite the front. The high bell tower and the rest of the façade are hard to fit in a single photograph.", "facade"],
    ["steps", "grate", 1, "Three steps down", "Returning to the grate",
      "The children come back together. Kate reads at the west wall while Ned looks through the bars near the spring.", "grate"],
    ["stone", "tunnel", 2, "Two recesses", "Kate’s moving beam",
      "The way ahead ends in masonry. When Ned turns he sees a skull and a sculpted head set side by side. The head bears the stranger’s scar.", "skull"],
    ["up", "grate", 2, "The cover replaced", "Hurrying out",
      "The two pause long enough to close the grate. Ned has lost track of the leaflet Melanie gave him before he went in.", "skull"],
    ["out", "cloister", 2, "A wall to lean on", "Sunlight after the descent",
      "Here Ned can tell Kate what he found. He doubts the two objects have lain there long enough to have escaped earlier visitors.", "figure"],
    ["image", "column", 2, "A woman in stone", "Along the shaded walk",
      "The figure on one of the paired columns holds Ned’s attention. The man who made it is still near enough to hear what he says.", "figure"],
    ["clock", "clock", 2, "Under the clock", "Following Kate into town",
      "Kate knows a way out of this encounter. They pass under the clock tower on their way to sit down together.", "espresso"],
    ["hall", "hotel", 2, "Past the town hall", "The approach to the café",
      "The town hall comes between the clock and their table in Ned’s account. The order is recoverable even where a street alignment is not.", "espresso"],
    ["drinks", "table", 2, "Cola and espresso", "The first conversation over drinks",
      "Kate and Ned compare their impressions of the man and the sculpture. In chapter 5 he will remember following them here.", "followed"],
  ]);
  run("hill", "Ned above the villa", "Chapter 3", "Melanie’s advice about running takes Ned to the place where he will later meet his aunt.", [
    ["home", "villa", 3, "Back with Greg", "After lunch in Aix",
      "Greg needs to transfer the digital photographs. Ned rides back with him and changes clothes to run."],
    ["turn", "road", 3, "A turn to remember", "Melanie’s directions",
      "Ned tries to follow the route Melanie described the previous evening. The distance to the parking area makes him doubt himself.", "tower"],
    ["trail", "towerPath", 3, "On foot", "Beyond the parking area",
      "Across the parking area he finds the path. It runs down and around the tower towards the northern outskirts of Aix.", "tower"],
    ["gap", "ruin", 3, "A broken wall", "The warning sign",
      "A low fence and a notice guard the ruin. Ned finds a gap in the masonry instead of a door, and darkness inside after the sun.", "tower"],
    ["bell", "villa", 3, "The gate code", "After the run",
      "He walks the last stretch, enters the code and comes back into the enclosure. Only here does he recover a familiar family memory of May Day."],
    ["swim", "pool", 3, "An evening swim", "Greg on the terrace",
      "The plunge into cold water turns the expedition’s private jokes into a spectacle for Ned and his father."],
  ]);
  run("crew", "Melanie, Greg, Steve and Ned", "Chapter 4", "A first circuit of Sainte-Victoire. The crew wants space for a photograph and Ned needs distance of another kind.", [
    ["start", "villa", 4, "An invitation", "The proposed drive",
      "Melanie tells Ned to wear running shoes in case the scouting party has to go on foot. The search is still for a view.", "plain"],
    ["road", "ring", 4, "Around Aix", "After dropping Edward off",
      "The crew leaves Edward in town. Greg takes the van round Aix before following the winding road into the hills.", "plain"],
    ["view", "south", 4, "Too close", "The triangle above the meadow",
      "At first the mountain appears almost triangular. As the van moves on, the crew finds that the road hugs the rock too closely for a good composition.", "plain"],
    ["plain", "pour", 4, "The field of battle", "The turn north",
      "They pass the plain and turn north on the eastern side of the mountain. Melanie later identifies the battlefield at the turn.", "plain"],
    ["ill", "stop", 4, "Off the road", "The stop on gravel",
      "Greg and Steve look for a better position. Ned sits on a stump. As Melanie describes the dead and their families the scene takes on the colour of blood.", "plain"],
    ["relief", "north", 4, "On the far side", "The left turn at the junction",
      "Greg drops the search for angles and drives. Partway back on the north side the illness abruptly releases Ned.", "red"],
  ]);
  run("run", "Ned after the attack", "Chapters 5–7", "The English café reading ends with the attack. The next stages follow the chapter text in translation.", [
    ["step", "street", 5, "Ned intervenes", "One step and a shout",
      "Going outside draws the last animal’s attention to Ned. The animals now look more like wolves to him than dogs.", "intervene"],
    ["flight", "square", 5, "Away from Phelan", "Running past the market",
      "Ned runs back through the market, this time to get away from the man he went back to question.", "away"],
    ["east", "route", 5, "Out of town", "The road east",
      "The road to Vauvenargues is the approach to the villa. It gives the running boy a direction he knows.", "away"],
    ["cover", "villa", 6, "A different story", "Explaining the injured shoulder",
      "At the villa he tells his father about a dog near the market and a fall against a table. That version leaves Phelan out.", "lie"],
    ["walk", "towerPath", 6, "A slower climb", "An appointment after dark",
      "The way seems longer walking than running. He tries looking inward as he approaches the place where the stranger on the phone agreed to meet him.", "aunt"],
    ["aunt", "ruin", 6, "A woman on a boulder", "The low fence",
      "Kim stands up to greet her nephew. The wolves in the woods and the arrival of a man who can change shape make this a dangerous place to talk.", "photos"],
    ["return", "towerPath", 7, "A stick retained", "Recollection on the Arles outing",
      "Ned recalls keeping the stick in his hand all the way back to Kim’s car. No animal challenges them on the way out.", "cousins"],
  ]);
  run("eve", "Kate leads the way", "Chapters 8–10", "The plateau is drawn in successive stages. Darkness comes impossibly early above the wall. Late daylight still waits outside.", [
    ["boar", "field", 8, "A still animal", "The opening in the trees",
      "On the run down from the villa Ned sees an enormous boar. He watches it turn and walk back towards the trees.", "boar"],
    ["phone", "stade", 8, "A run with cadets", "The stadium east of Aix",
      "Ned takes the stadium turn before reaching the ring road. When Kate calls he tells her about running with students from the military school."],
    ["gate", "wall", 8, "Through the trees", "Beneath the sign for Entremont",
      "Kate argues that they can be back before dark. After the climb on gravel she leads him through the gate between olive and almond trees.", "persuade"],
    ["low", "houses", 8, "Low walls", "Along the houses",
      "Ned takes the lead heading south. Standing on the remains of a house wall gives him a wider view of the ruins.", "shrine"],
    ["road", "main", 8, "Across the wide road", "Facing the watchtower base",
      "Ned crosses several walls before reaching the broad street running east to west. Taller remains stand on its far side.", "shrine"],
    ["column", "shrine", 8, "Inside a sacred enclosure", "The column",
      "He steps over the low boundary and approaches the column. The open excavation gives little shelter when the torches appear.", "shrine"],
    ["flight", "main", 9, "East at a run", "Flames in the meadow",
      "He and Kate bend low as they hurry east along the main street, trying to keep out of sight of the procession.", "dark"],
    ["phone-call", "cover", 9, "A lift requested", "Ned calls Melanie",
      "He asks her to send Greg. From here the column is out of sight but the lights are clear. Phelan joins them in hiding.", "call"],
    ["leave", "wall", 9, "Back to the north", "After Ysabel sets her terms",
      "Kate pulls Ned away. They slip north through the meadow past the wall. The change from torchlight to sunshine is as sudden as the onset of night.", "locked"],
    ["van", "lot", 9, "A locked Renault", "The empty parking area",
      "Melanie’s vehicle is the only one waiting for them. Even with a key neither of the two could drive it home.", "locked"],
    ["traffic", "ring", 10, "Among cars again", "The walk into Aix",
      "At the edge of town disbelief gives way to practical questions. Kate offers to help convince Edward by telling him what she saw.", "tell"],
    ["flags", "villa", 10, "A house to find", "The call to Kim and the final slope",
      "Ned describes the little Canadian flags on the signs when he asks Kim to come. His own pace slows as they approach the villa.", "tell"],
  ]);
  run("greg", "Greg retrieves the van", "Chapter 11", "A short errand brings the conflict to the road below the house.", [
    ["keys", "villa", 11, "A spare set", "The forgotten vehicle",
      "Greg has another set of keys and Kim can drive them back to the excavation. Ned knows where the van was left.", "pickup"],
    ["pick", "lot", 11, "Below Entremont", "Kim turns in",
      "Kim brings Greg and Ned to the van. She has already decided to interfere in the contest.", "pickup"],
    ["turn", "ring", 11, "Two vehicles", "Back by way of Aix",
      "Kim drives ahead as far as the ring road. The van takes the familiar turn past the shops and the little aqueduct.", "druid"],
    ["block", "road", 11, "In the headlights", "The druid steps out",
      "First the boar blocks the way. Then a druid confronts them and Cadell appears from the trees. The druid hits Greg. Believing his companion dead, Ned strikes back at Cadell and breaks his antlers.", "blow"],
    ["home", "villa", 11, "A plan overnight", "The kitchen",
      "Once everyone is back at the house, Kim and Kate assemble a list of places and divide the search between two cars.", "lists"],
  ]);
  run("west", "Kim, Kate and Steve", "Chapters 12–14", "Phone reports put the second party west of Ned. A proposed stop at Roquepertuse remains outside the itinerary.", [
    ["plan", "villa", 12, "The lists", "The day of the split search",
      "Kate’s handwritten place names give the search parties a working plan even though no one can tell what kind of trace they should expect."],
    ["temple", "nimes", 13, "An empty centre", "Kim’s report on Nîmes",
      "They have tried the Roman arena and temple and the streets of the centre. Shops are closed for the holiday.", "second"],
    ["city", "bez", 13, "No result", "The call from the forum café",
      "The others reach them by phone in Béziers. The city has an association with the bitter words exchanged at Entremont but yields no hiding place.", "forum"],
    ["grass", "villa", 14, "Across the lawn", "The return in the second car",
      "Kate and Steve stop behind Kim as she steps out to meet her sister. The two parties are back together.", "years"],
  ]);
  run("east", "Edward, Greg and Ned", "Chapters 12–14", "Ned’s party finds a rival by a spring. They then retrace the cliff road and repeat an earlier outing in Arles under altered conditions.", [
    ["crag", "baux", 12, "The ruined castle", "The road beneath Les Baux",
      "Among the cliffs Ned begins to feel unwell. He cannot tell how much of the sensation belongs to the ruined stronghold above.", "baux"],
    ["arch", "arch", 12, "Across the road", "The sign for Glanum",
      "Greg parks near the arch and the taller monument. Across the road the party finds the way to the excavation closed. Edward gets the site opened.", "arch"],
    ["water", "spring", 12, "Black water", "The turn inside the excavation",
      "Ned finds Cadell looking towards the spring of Glanis. He can still make out the tiny figures of Greg and his father at the far end.", "glanis"],
    ["back", "baux", 13, "Back through the pass", "Greg turns right",
      "The van passes Les Baux again on the way to Arles. Ned tells them what happened at the spring.", "second"],
    ["crowd", "market", 13, "A parking space", "The market in Arles",
      "Greg waits for a driver to pull out. Ned crosses into the sunlight and the crowd with his father and Greg behind him.", "forum"],
    ["circle", "arena", 13, "Locked out", "The circuit of the arena",
      "On the April outing Ned could walk among the seats. Now there is a holiday crowd of disappointed visitors at the entrance.", "forum"],
    ["mel", "theatre", 13, "A painful memory", "The theatre ruins",
      "Walking around the theatre recalls the conversation Ned had here with Melanie two days earlier about the care she takes over everyone’s needs.", "forum"],
    ["lunch", "forum", 13, "Columns in a façade", "The central square",
      "They eat by the Roman columns and compare notes with the other party. Oliver Lee’s earlier remarks about an old cemetery suddenly come back to Ned.", "forum"],
    ["lock", "gate", 13, "A pocket knife", "The locked cemetery",
      "After a long walk from the centre Ned senses that Ysabel has been here. Edward works on the lock while Greg and Ned watch for traffic.", "lock"],
    ["trap", "graves", 14, "Among the stone coffins", "Dave and the wolves",
      "The druid has cut off their retreat. Dave joins the fight, Greg is hurt and the men put the dead druid in an empty stone coffin.", "coffin"],
  ]);
  run("woman", "Ysabel under cover", "Chapter 13", "Her private memories account for a trail that Ned can only sense. A journey recalled in the cemetery interrupts the search.", [
    ["leave", "main", 13, "Off the plateau", "The problem of money",
      "She recalls descending from Entremont into a city that has grown over her hiding place. The currency she once used would be useless anyway.", "shawl"],
    ["bag", "cours", 13, "By King René", "The cafés under the plane trees",
      "She takes an unattended bag by the statue and a green shawl at another café. The familiar boulevard offers new opportunities.", "shawl"],
    ["night", "graves", 13, "A night in Arles", "Where she slept",
      "She has spent the night in the cemetery. Concealment will force the two men to work out where she has gone.", "shawl"],
    ["clothes", "market", 13, "As stalls open", "An early purchase",
      "She buys a skirt and blouse in the morning market. The new clothes will still be on Melanie when she returns.", "cup"],
    ["memory", "graves", 13, "Back among the dead", "The golden cup",
      "The woman waiting in the cemetery remembers her own choice of a husband. No amount of hindsight changes what happened at her father’s feast.", "cup"],
    ["taxi", "gate", 13, "A quiet exit", "The search for a driver",
      "She slips through the gates when no one is there, her hair covered. The chapter follows her search for transport before returning to the men in Arles.", "taxi"],
  ]);
  run("doctors", "Kim, Meghan and Ned", "Chapters 15–16", "Follow the two doctors from the first dressing of Cadell’s shoulder to a second encounter away from the men at the villa.", [
    ["blade", "villa", 15, "Two injuries", "Before dinner at the villa",
      "Phelan’s two knives leave a wound in each rival’s shoulder. The sisters must treat both men.", "blade"],
    ["car", "car", 16, "Dave stays behind", "Where the running trail begins",
      "Kim has Dave park at the barrier. The sisters take Ned and a flashlight on the approach to the tower.", "wound"],
    ["talk", "towerPath", 16, "The question of children", "In the moonlight",
      "Meghan asks whether her sister chose to remain childless. Kim distinguishes what she once chose from what that choice cost her.", "friends"],
    ["blood", "ruin", 16, "A dressing torn", "Cadell at the tower",
      "The light catches blood coming through the shirt. The sisters set to work again and Ned hears a new account of his first meetings with Phelan.", "wound"],
    ["east", "towerPath", 16, "A backward glance", "The sisters talk on the way down",
      "Ned goes on ahead while his mother asks Kim about her friends. The boar turns east, glances back and disappears.", "eastward"],
    ["word", "car", 16, "Meghan’s correction", "Back with Dave",
      "Meghan remembers the exact distinction in her notes. The loser may be offered in sacrifice. The family now has a more useful question to ask about places.", "word"],
  ]);
  run("parents", "The Marriners return to Aix", "Chapter 17", "A locked door sends the family in a circle before Ned sees the carving again.", [
    ["notes", "villa", 17, "A morning of research", "After breakfast",
      "Kate works through Melanie’s papers while Ned searches for possible sacred sites. Water, caves and high places leave far too many possibilities.", "papers"],
    ["shut", "tower", 17, "A closed cloister", "Arrival at Saint-Sauveur",
      "The cathedral itself is open. The person with the key to the cloister conducts tours and has yet to arrive.", "delay"],
    ["cafe", "door", 17, "Past a familiar café", "The medieval streets",
      "The family walks past the place where Ned met Phelan. This time they keep walking towards the broad avenue.", "delay"],
    ["wait", "cours", 17, "Time to eat", "At the end of the avenue",
      "They wait over lunch. Edward buys a newspaper and finds an account of the return of the skull and bust without the explanation they need.", "delay"],
    ["tour", "cloister", 17, "With the guide", "Tourists in the cloister",
      "The family can finally enter. A guide and other visitors are still there as Ned studies the sculpture.", "turn"],
    ["boar", "column", 17, "A turn reconsidered", "Sitting on the tiles",
      "Ned thinks again about the animal. What had looked like turning away from him becomes an attempt to point him towards a place.", "turn"],
    ["map", "villa", 17, "An answer in the notes", "Back at the computer table",
      "The chasm in Melanie’s notes fits both the clue about sacrifice and the direction the animal indicated. The cook knows how to get there.", "chasm"],
  ]);
  run("race", "Ned races the two men", "Chapters 18–19", "A vehicle can carry the group to the foot of the mountain. Beyond the trail sign Ned is on his own.", [
    ["screen", "villa", 18, "Concealed before leaving", "The two vehicles",
      "Ned and Kim hide their presence. Kate wears some of Ned’s clothes in the other car while his mother stays behind.", "double"],
    ["interrupt", "road", 18, "The boar again", "Between the trees",
      "The animal ignores him until he drops the screen around himself. When it goes into the woods Ned is afraid he has given his position away.", "unmask"],
    ["start", "foot", 18, "A sign for the cross", "Leaving the van",
      "He wants to get clear of the adults before they see how ill he is. The broad gravel track starts on a gentle incline.", "player"],
    ["music", "pines", 18, "Among the trees", "Before the steep turns",
      "He is sick beside the path. Music helps him start running again as the day’s walkers come down towards him.", "player"],
    ["sight", "bends", 18, "A golden presence", "The terraces",
      "He senses Cadell behind him. When the bends grow steep he considers climbing straight up to avoid the last turns.", "gold"],
    ["pack", "chapel", 18, "Below the cross", "The stone wall",
      "He leaves the pack beside the chapel. A race to the summit cross would take him the wrong way.", "stone"],
    ["last", "ridge", 18, "South and down", "The final rise",
      "The cook’s directions take him over another rise and down along a rock face. The destination is still hidden.", "stone"],
    ["first", "cave", 19, "A voice in shelter", "Just before the next drop",
      "Wind has driven Ysabel back up from below. Ned has reached her ahead of the men. She knows the other arrivals are close.", "found"],
  ]);
  run("morning", "Melanie and Ned", "Chapter 19", "The two men go down to the chasm. The two survivors retrace Ned’s last climb in failing light and wait for morning.", [
    ["look", "cave", 19, "The southern opening", "After the question about the child",
      "Ned backs up against the cold stone near the opening. He can see the ledge the men must cross to reach the drop.", "coat"],
    ["witness", "edge", 19, "Two farewells", "Seen from above",
      "Cadell goes first. Phelan leaves his torn jacket with Ned before following. The descent here belongs to the men. Ned watches from the cave.", "coat"],
    ["return", "cave", 19, "Melanie speaks", "The empty ledge",
      "Ned turns from the view and finds the woman he had hoped to rescue. She can remember waiting inside Ysabel.", "back"],
    ["up", "ridge", 19, "Looking west", "The scramble out",
      "They regain the ridge and see the chapel and cross against the setting sun. Melanie is barefoot.", "shelter"],
    ["socks", "chapel", 19, "The pack recovered", "The chapel wall",
      "They find the pack exactly where Ned left it. He can lend her his socks, but they cannot risk the whole way down after dark.", "shelter"],
    ["call", "refuge", 19, "Shelter for the night", "The flat-roofed building",
      "Melanie opens the door beside the chapel. There is a fireplace, and Ned’s phone reaches the family. He asks for shoes to be brought in the morning.", "phone"],
    ["hands", "chapel", 19, "Outside by the wall", "The party comes up",
      "Everyone makes the climb. Ned points out the possibilities of the light to Edward. After the party sets off down the trail, Kate comes back to help Ned up.", "hands"],
  ]);
  const passages = [
    {from: "The villa", to: "Aix cathedral", directed: true, break: "The prologue looks across the valley. The photographers plan to leave a little later."},
    {from: "Aix cathedral", to: "Market square", directed: true, break: "From the account of chapter 1 to Ned’s memory in chapter 5. No path through Aix is given."},
  ];
  function trail(a, b, ...via) {
    passages.push({from: name(a), to: name(b), via});
  }
  trail("square","door",low(shift(square, -155, -151)),low(shift(door, 174, -141)));
  trail("door","table",low(shift(door, -112, -37)));
  trail("table","street",low(shift(door, -94, -10)),positions.door,low(shift(street, -53, -8)));
  trail("street","square",[516,784]);
  trail("grate","tunnel",[136,396],[151,423]);
  trail("grate","cloister",[117,382],[227,380]);
  trail("cloister","column",[355,395]);
  trail("column","clock",[448,412]);
  trail("clock","hotel",[561,406]);
  trail("villa","road",[399,266]);
  trail("villa","pool",[451,258]);
  trail("road","towerPath",positions.car,[276,310]);
  trail("towerPath","ruin",[151,315]);
  trail("car","towerPath",[254,307]);
  trail("nimes","bez",[832,150]);
  trail("baux","arch",[1111,153],[1140,148]);
  trail("arch","spring",[1233,151]);
  trail("spring","baux",[1210,166],[1111,161]);
  trail("market","arena",[826,259]);
  trail("arena","theatre",[921,273]);
  trail("theatre","forum",[1021,259]);
  trail("forum","gate",[1120,274]);
  trail("gate","graves",[1224,259]);
  trail("market","graves",[805,221],[1241,220]);
  trail("wall","houses",[887,414]);
  trail("houses","main",[1010,413]);
  trail("main","shrine",[1134,399]);
  trail("main","cover",[1171,412]);
  trail("cover","wall",[1246,358],[906,357]);
  trail("wall","lot",[801,403]);
  trail("south","pour",[840,884]);
  trail("pour","stop",[942,901]);
  trail("stop","north",[1052,879]);
  trail("foot","pines",[834,755]);
  trail("pines","bends",[938,712],[905,701]);
  trail("bends","chapel",[933,680],[985,673],[961,665],positions.refuge);
  trail("chapel","ridge",[1112,619],[1146,607],[1172,616]);
  trail("ridge","cave",[1276,619],[1260,643]);
  trail("cave","edge",[1284,713]);
  trail("chapel","refuge",[1070,643]);
  const exits = {
    grate: "The drawing moves inside the cathedral.",
    villa: "The scene resumes at the villa.", tower: "The next scene opens at Saint-Sauveur.",
    table: "From the town hall to the first café conversation.", road: "The route resumes on the road by the villa.",
    ring: "The scene moves to the traffic around Aix.", south: "The drawing resumes below the southern face.",
    route: "From the market to the road out of town.", towerPath: "From the house to the footpath above it.",
    stade: "The next stage begins on the stadium track.", wall: "From the run to Kate’s evening walk to Entremont.",
    lot: "Kim drives the pair back for the van.", nimes: "The second party reports from Nîmes.",
    market: "The search resumes at the market in Arles.", cours: "A change of scale to the boulevard in Aix.",
    graves: "Ysabel recalls her night in Arles.", car: "The drive ends at the barrier.",
    door: "The family passes the café while waiting for the guide.", cloister: "The Marriners return after lunch.",
    column: "The scene resumes at the carving.", foot: "The van reaches the trailhead.",
  };
  const leg = (a,b) => passages.some(p => p.from === a && p.to === b || !p.directed && p.from === b && p.to === a);
  for (const r of routes) r.stops.slice(1).forEach((to, i) => {
    const from = r.stops[i];
    if (leg(from, to)) return;
    const reason = exits[spotByName[to]];
    if (!reason) throw Error(from + " to " + to);
    passages.push({from, to, directed: true, break: reason});
  });
  return {
    ...common, id: "ysabel-aix", name: "Looking back", sources, anchors: positions,
    note: "Follow the view west and the bells back east. The strips below each scene give the order of encounters, with breaks at changes of scale. At right the search spreads west before Ned returns to the mountain.",
    geography: {chart: "land", climate: "none", survey: true, cartouche: [357, 531], panels: {x: [698], y: [cut]}},
    land: {coast: []}, scene: sceneArt, passages,
    places: {settlements, titles, regions: {
      "Spring dawn": panel(0, 0, 697, cut), "Late April": panel(0, cut, 697, 960),
      "Search sites": panel(698, 0, 1400, cut), "Mountain": panel(698, cut, 1400, 960),
    }},
    books: [{title, sources, limits: sourcesNote + " The lower road and the trail are separate excursions. The drawing compresses bends, buildings and distances. The boar appears later in spring. " + provenance, routes}],
  };
}

const sheets = {ysabel: clocks, "ysabel-aix": aix, "ysabel-timeline": timeline, "ysabel-kin": kin};
if (require.main === module) {
  const dir = process.argv[2];
  for (const id of dir ? [path.basename(dir)] : Object.keys(sheets)) {
    const {anchors, ...sheet} = sheets[id]();
    const output = dir || path.join("data", id);
    // The kit checks the web bibliography. Keep the edition locators in
    // geography and books as plain citations with the same reference order.
    const {spec} = writeSheet(output, {...sheet, sources: sheet.sources.filter(s => s.startsWith("https:")),
      geography: {...sheet.geography, sources: sheet.sources}});
    if (anchors) {
      // The kit checks concrete positions. Retain named anchors in the
      // portable spec, including the doorway on the way out of the café.
      const names = new Map(Object.entries(anchors).map(([k, at]) => [at, k]));
      writeJSON(spec, {...JSON.parse(require("node:fs").readFileSync(spec, "utf8")), anchors});
      for (const spot of Object.values(sheet.places.settlements)) spot.at = names.get(spot.at);
      for (const passage of sheet.passages) if (passage.via) passage.via = passage.via.map(p => names.get(p) ?? p);
      writeJSON(path.join(output, "places.json"), sheet.places);
      writeJSON(path.join(output, "passages.json"), sheet.passages);
    }
    console.log(spec, weigh(spec).bytes);
  }
}
