// node tools/generators/hundred-years.js [data/hundred-years[-kin|-macondo]]
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { tree } = require("../kit/tree");
const { writeJSON, writeSheet } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const plate = require("../../data/plates/travel.json")["one-hundred-years-of-solitude"];
const group = "hundred-years", title = "One Hundred Years of Solitude";
const round = pts => pts.map(p => p.map(K.round));
const distinct = list => [...new Set(list)];

function view(suffix, name, note, limits, geography) {
  const sources = [];
  function cite(chapters, scene, note) {
    const keys = [].concat(chapters);
    const refs = keys.map(chapter => {
      const url = plate.sources[chapter - 1][1];
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    });
    return { locator: (keys.length > 1 ? "Chapters " : "Chapter ") + keys.join(", ") + " · " + scene, refs, note };
  }
  const book = { title, sources, limits, routes: [] };
  const sheet = { id: group + suffix, companion: group, title, author: "Gabriel García Márquez",
    category: "Literary & historical", preview: [0, 0, 1400, 960], name, note, geography, sources, books: [book] };
  return { sheet, book, cite };
}

function voices() {
  const spec = [];
  const { sheet, cite } = view("", "The open door",
    "Which Aureliano inherits the memory of a massacre he never saw? At the station José Arcadio Segundo lifts a boy high enough to see the shooting. At home a different child peers through a door. Read down the middle to see how the survivor’s words reach the second boy.",
    "The doorway separates the survivor’s words from the answers he hears. He gives Úrsula his most precise figure early in chapter 17. Even the child who repeats his account cannot verify the toll. The door is an illustration.",
    { chart: "diagram", archetype: "board", cartouche: [700, 112], subtitle: "Two boys and one massacre", spec });
  const claim = (id, name, ...args) => ({ id, name, books: [title], ...cite(...args) });
  const text = (x, y, text, size, style = "label", tint) => spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, tint = "gold", weight = 1.4, line = "solid") => spec.push({ mark: "rule", points: round(points), tint, weight, line });
  const shape = (pts, fill, tint = "ink", weight = 1.5, more) => spec.push({
    mark: "shape", points: round([...pts, pts[0]]), fill, tint, weight, ...more,
  });
  const card = (x, y, w, h, title, size, more, tint, shape = "plain") => spec.push({
    mark: "card", box: [x - w / 2, y - h / 2, w, h], title, size, tint, shape, weight: 2.8, ...more,
  });
  const heading = (x, y, words, tint) => text(x, y, words, 17, "heading", tint);
  const caption = (x, y, words) => text(x, y, words, 22, "caption");

  heading(253, 61, "15 · At the station", "red");
  card(253, 112, 399, 59, "A boy sees the guns fire", 32,
    claim("eyewitness", "The boy above the crowd", 15, "the rush into the side streets",
      "José Arcadio Segundo lifts a boy over his head. From there the boy sees the guns open fire at the corner. He will still be telling the story as an old man."));
  caption(253, 169, "José Arcadio Segundo lifts him up");
  heading(1147, 61, "15 · In the workshop", "teal");
  card(1147, 112, 405, 59, "Meme’s son stays hidden", 32,
    claim("workshop", "Fernanda hides her grandson", [15, 17], "the basket story and the open door",
      "Fernanda locks the baby in the colonel’s old workshop. She tells the family she found him floating in a basket. He will learn to read in Melquíades’s room."));
  caption(1147, 169, "Fernanda conceals his birth");
  rule([[52, 200], [1348, 200]], "gold", 1, "double");

  // The two leaves frame the only line of transmission. Each panel
  // narrows toward the hinge. The repeated slats recall the freight car.
  const doorY = 246, sill = 673;
  for (const side of [-1, 1]) {
    const leaf = pts => pts.map(([u, y]) => [700 + side * u, y]);
    shape(leaf([[244, doorY], [340, 213], [340, 705], [244, sill]]), "gold", "gold", 3);
    for (const [top, bottom, delta] of [[264, 419, -21], [486, 653, 21]]) {
      shape(leaf([[255, top], [327, top + Math.min(delta, 0)], [327, bottom + Math.max(delta, 0)], [255, bottom]]), "ink");
      for (let i = 1; i < 6; i++) {
        const f = i / 6, u = 255 + f * 72;
        rule(leaf([[u, top + f * Math.min(delta, 0)], [u, bottom + f * Math.max(delta, 0)]]), "gold", 1.4);
      }
    }
    shape(K.ring(700 + side * 317, 452, 11, 13, 18), "gold", "ink", 3);
    rule(leaf([[244, doorY], [244, sill]]), "ink", 5);
  }
  shape(K.box(444, 224, 512, 17), "gold", "ink", 2);
  shape(K.box(444, 674, 512, 17), "gold", "ink", 2);
  heading(700, 282, "17 · Melquíades’s room", "teal");
  card(700, 335, 437, 62, "José Arcadio Segundo", 35,
    claim("survivor", "A survivor becomes a teacher", [15, 17], "the train and the half-open door",
      "He wakes on a train among the dead. Back in Macondo he takes refuge in Melquíades’s room. When Úrsula has the room opened, little Aureliano begins lingering at the door."));
  card(700, 515, 306, 119, "Aureliano\nBabilonia", 44,
    claim("pupil", "Aureliano Babilonia", [15, 17, 20], "the baby, the table and the last lines",
      "Meme’s son learns about the massacre from his great-uncle. His grandfather recognises the story at the table. The parchments finally reveal the boy’s parentage."), "teal", "box");
  spec.push({ mark: "link", from: "survivor", to: "pupil", line: "dotted", arrow: "end", weight: 4, tint: "teal",
    label: "He recounts the strike", size: 23,
    ...claim("lesson", "The lesson beyond the parchments", 17, "Aureliano Segundo recognises the account",
      "José Arcadio Segundo teaches Aureliano to read and write and starts him on the parchments. His spoken account of the banana company will put the boy at odds with the history in schoolbooks.") });
  text(700, 610, "He speaks at the family table", 28);
  caption(700, 645, "He puts the toll above 3,000");

  const left = 189, right = 1211;
  heading(left, 258, "What he says", "red");
  heading(right, 258, "Who believes him?", "teal");
  const aside = (x, y, words, line, ...args) => {
    card(x, y, 299, 56, words, 29, claim(...args));
    caption(x, y + 47, line);
  };
  aside(left, 322, "About 3,000", "15 · Over coffee",
    "coffee", "His first estimate", 15, "the first kitchen",
    "The injured man follows the smell of coffee. When the woman asks what he is counting he says he means the dead. He thinks everyone at the station died.");
  aside(right, 322, "The kitchens", "15 · Nobody died",
    "kitchens", "Denials on the way home", 15, "the kitchens before the square",
    "The woman who tends his wound tells him there have been no deaths. He hears the same answer in kitchen after kitchen.");
  aside(left, 460, "More than 3,000", "15 · Back in hiding",
    "hiding", "A stronger claim", 15, "last words of the chapter",
    "By the end of the chapter he is sure the dead include everyone at the station. He now puts the toll above three thousand.");
  aside(right, 460, "His twin doubts him", "15 · A proclamation denies it",
    "decree", "The proclamation", 15, "Aureliano Segundo visits his brother",
    "A national proclamation says the workers left peacefully. Aureliano Segundo disbelieves his brother’s account of the shooting and the train.");
  aside(left, 598, "3,408", "17 · Úrsula at the door",
    "ursula", "The figure Úrsula hears", 17, "opening, Úrsula wants help with the house",
    "When Úrsula asks him to come out, he cries that the train carries everyone who was at the station. He gives her this precise number. Later he tells the boy to remember that there were more than three thousand.");
  aside(right, 598, "His twin recognises it", "17 · He hears the boy speak",
    "recognition", "A brother’s words in a child’s mouth", 17, "the conversation at the table",
    "Fernanda tells her grandson to be quiet. Aureliano Segundo recognises his brother’s version in what the boy says. Whether he now believes it remains open.");
  for (const x of [left, right]) for (const y of [397, 535]) rule([[x - 90, y], [x + 90, y]]);

  // Two deaths line up. Only the paths of the two coffins cross.
  rule([[52, 721], [1348, 721]], "gold", 1, "double");
  heading(199, 770, "10 · Bracelets", "gold");
  card(199, 827, 304, 68, "Did the swap last?", 27,
    claim("switch", "Úrsula’s suspicion", 10, "the schoolboys’ bracelets",
      "The twins exchange bracelets, clothes and names. Úrsula suspects they never switched back. The error at their funeral cannot settle which name each boy had at baptism."));
  caption(199, 893, "Úrsula can only wonder");
  heading(700, 770, "17 · 9 August, the same instant", "red");
  card(534, 827, 315, 69, "José Arcadio Segundo", 26,
    claim("last-words", "Over the parchments", 17, "9 August, Melquíades’s room",
      "He tells Aureliano to remember that there were more than three thousand and that they were thrown into the sea. He dies over the parchments."), "red", "page");
  card(866, 827, 315, 69, "Aureliano Segundo", 26,
    claim("bed", "In Fernanda’s bed", 17, "9 August, Fernanda’s bed",
      "He has come back to keep his promise to die beside his wife. He dies at the same instant as his twin."), "red", "page");
  caption(534, 900, "His last words · Over 3,000");
  caption(866, 900, "He dies in Fernanda’s bed");
  heading(1201, 770, "17 · Later", "gold");
  for (const sign of [-1, 1]) {
    const x = 1201 + sign * 41;
    shape(K.box(x - 31, 791, 62, 15), "gold");
    rule([[x, 807], [1201 - sign * 41, 836]], "red", 2.4);
    shape(K.box(x - 31, 837, 62, 15), "ink");
  }
  card(1201, 897, 304, 59, "The wrong graves", 26,
    claim("coffins", "The bearers confuse the coffins", 17, "funeral, last paragraph",
      "The dead men look alike again. The men carrying them out of the house mix up the identical coffins and bury the brothers in each other’s graves."));
  return sheet;
}

// The tallest branch counts seven generations. Put the teacher outside
// his twin’s line of descent, leaving a clear path to Meme’s son.
function family() {
  const { sheet, cite } = view("-kin", "Seven generations",
    "Follow the line down from Aureliano Segundo through Meme to Aureliano Babilonia. Then follow the dots back from the boy to the man who taught him. His grandfather recognises the story because the teacher is his own twin.",
    "A selection of the Buendías, arranged by the longest line of descent. Names follow adult usage. The twins traded bracelets as boys. Úrsula’s suspicion that their names stayed reversed remains open. The final generation reveals the kinship Aureliano reads in the parchments.",
    { chart: "genealogy" });
  const rows = [135, 250, 367, 485, 603, 730, 862];
  const t = tree({ rows, gap: 16, couple: 32 });
  const xs = new Map();
  const pupil = "babilonia", witness = "survivor";
  function put(id, row, x, name, epithet, w, chapters, scene, note, options = {}) {
    const major = id === pupil || id === witness;
    xs.set(id, x);
    t.person(id, row, name, epithet, { major, solid: major, w, h: major ? 79 : 62, size: major ? 18 : 17,
      house: major ? "lesson" : "family", ...cite(chapters, scene, note), ...options });
  }
  put("ursula", 0, 558, "Úrsula Iguarán", "Names the twins", 208, [2, 7, 10], "the cousins, the twins and their bracelets",
    "She marries her cousin. Later she names the twins and lives to doubt that either still bears the name she chose for him.");
  put("founder", 0, 842, "José Arcadio Buendía", "Founder of Macondo", 222, [1, 2], "the ice tent and the founding",
    "He takes his sons José Arcadio and Aureliano to see ice. The next chapter goes back to the founding of the village.");
  put("rebeca", 1, 174, "Rebeca", "Taken in by Úrsula", 162, [3, 5], "the bones and the wedding",
    "Rebeca arrives with a bag of bones. Raised in the Buendía household, she marries the eldest son when he comes home.");
  put("eldest", 1, 373, "José Arcadio", "Born on the crossing", 172, [1, 2, 3], "the older boy and Pilar’s child",
    "The elder brother was born before Macondo existed. Pilar’s son by him comes into the house after he has left.");
  put("pilar", 1, 579, "Pilar Ternera", "Mother of two cousins", 173, [3, 5], "Arcadio and Aureliano José",
    "Her sons are half-brothers. Their fathers are brothers, so the boys are also first cousins.");
  put("colonel", 1, 798, "Aureliano Buendía", "The colonel", 193, [1, 2, 5, 6], "ice, the first birth and the colonel’s sons",
    "The first child born in Macondo remembers the ice. Pilar bears him Aureliano José. The account of his wars introduces seventeen more sons.");
  put("remedios", 1, 1029, "Remedios Moscote", "The colonel’s wife", 199, 5, "wedding and baptism",
    "She wants the household to treat Aureliano José as her eldest child. Pilar is the boy’s mother.");
  put("amaranta", 1, 1250, "Amaranta", "Gives the bracelets", 189, [2, 7, 10], "her birth, the nursery and the bracelets",
    "She takes charge of Arcadio’s children. She gives each twin a bracelet bearing his name and clothes marked with his initials.");
  put("sofia", 2, 198, "Santa Sofía de la Piedad", "Mother of the twins", 217, [6, 7, 15], "Arcadio’s household and the return in rain",
    "The twins are born five months after Arcadio’s execution. Much later she admits José Arcadio Segundo through the kitchen and settles him on Melquíades’s cot.");
  put("arcadio", 2, 461, "Arcadio", "Pilar’s elder son", 178, [3, 6, 7], "his grandparents’ home and his execution",
    "His grandparents receive him as José Arcadio and shorten his name to spare the household another confusion. He dies before his twins are born.", { aliases: ["José Arcadio"] });
  put("jose", 2, 744, "Aureliano José", "Pilar’s younger son", 184, 5, "his baptism",
    "He is the colonel’s son by Pilar. Remedios welcomes him as her own.");
  put("seventeen", 2, 1091, "Seventeen Aurelianos", "By seventeen women", 224, [6, 11, 12, 18], "war summary, the ice works and the marked sons",
    "Aureliano Triste and Aureliano Centeno work together making ice. Aureliano Amador survives the first attacks and dies on his return. These men belong to the seventeen.", { kind: "lineage" });

  const bracelet = name => ({ forms: [{ name, kind: "disguise",
    context: "Chapter 10 · The twins exchange bracelets and call one another by the reversed names. A permanent reversal is Úrsula’s guess.",
    refs: cite(10, "the bracelets").refs }] });
  put("beauty", 3, 182, "Remedios la bella", "The twins’ sister", 183, [7, 12], "her name and the ascent",
    "Úrsula gives Arcadio’s daughter the name Remedios. She rises into the air while the women handle the linen.");
  put(witness, 3, 433, "José Arcadio Segundo", "The survivor teaches", 233, [7, 10, 15, 17], "the twins, the station and Melquíades’s room",
    "Under this name the survivor carries the story of the massacre home and teaches his twin’s grandson. He dies over the parchments as his brother dies in Fernanda’s bed.", bracelet("Aureliano Segundo"));
  put("grandfather", 3, 699, "Aureliano Segundo", "The grandfather hears", 208, [7, 10, 11, 15, 17], "the twins, Meme and the family table",
    "His daughter Meme is Aureliano’s mother. At the table he recognises the story he disbelieved when his twin told it.", bracelet("José Arcadio Segundo"));
  put("fernanda", 3, 953, "Fernanda del Carpio", "Hides her grandson", 213, [10, 11, 14, 15, 17], "her children, the basket and the family table",
    "She calls her elder daughter Renata. She hides that daughter’s son and later silences him at the table.");
  put("mauricio", 4, 613, "Mauricio Babilonia", "Yellow butterflies", 183, [14, 20], "the visits and the last reading",
    "A guard shoots him as he tries to reach Meme. The final reading tells Aureliano who his father was.");
  put("meme", 4, 829, "Renata Remedios", "Meme", 180, [11, 14, 15], "the naming, the shooting and the baby",
    "Fernanda calls her Renata. The family calls her Meme. She goes to the convent after the shooting and her son comes back to the house.", { aliases: ["Renata", "Meme"] });
  put("aunt", 4, 1048, "Amaranta Úrsula", "Meme’s sister", 186, [14, 17, 20], "the baby sister, Brussels and the last reading",
    "She is the daughter of Fernanda and Aureliano Segundo. She bears a son by Meme’s son. He learns only at the end that she was his aunt.");
  put("rome", 4, 1258, "José Arcadio", "Sent to Rome", 166, [10, 13, 18], "his name, schooling and letters",
    "Fernanda’s son receives the name José Arcadio too. His letters come from Rome.", { routeNames: ["José Arcadio of Rome"] });
  put(pupil, 5, 722, "Aureliano Babilonia", "The pupil repeats the story", 281, [15, 17, 20], "Meme’s son, the lesson and the last reading",
    "Aureliano learns to read from his grandfather’s twin. He can tell the story of the massacre before he can read the story of his own birth.");
  put("last", 6, 894, "Aureliano", "The last child", 187, 20, "the birth and the ants",
    "The last child and his father share a given name. The fate of the infant gives his father a key to the parchments.");

  t.marry("ursula", "founder", ["eldest", "colonel", "amaranta"], { note: "Chapter 2 · The cousins and their three children." });
  t.link("ursula", "rebeca", "foster", { via: [[174, 135]], note: "Chapter 3 · Úrsula takes in Rebeca." });
  t.marry("rebeca", "eldest", [], { note: "Chapter 5 · José Arcadio returns and marries Rebeca." });
  t.marry("eldest", "pilar", ["arcadio"], { kind: "liaison", note: "Chapters 2–3 · Pilar’s first son goes to his grandparents." });
  t.marry("pilar", "colonel", ["jose"], { kind: "liaison", note: "Chapter 5 · Pilar bears Aureliano José." });
  t.marry("colonel", "remedios", [], { note: "Chapter 5 · Remedios Moscote marries Aureliano." });
  t.link("remedios", "jose", "foster", { via: [[1029, 312], [819, 312]], note: "Chapter 5 · Remedios accepts Aureliano José as her eldest." });
  t.link("colonel", "seventeen", "parent", { via: [[798, 325], [1091, 325]], note: "Chapter 6 · The colonel has seventeen sons by seventeen women." });
  t.marry("sofia", "arcadio", ["beauty", witness, "grandfather"], { kind: "liaison", note: "Chapters 6–7 · Their daughter is born before the twins." });
  t.link(witness, "grandfather", "kin", { curve: 0, note: "Chapters 7 and 10 · The twins swap their bracelets." });
  t.marry("grandfather", "fernanda", ["meme", "aunt", "rome"], { note: "Chapters 10, 11 and 14 · A son and two daughters." });
  t.marry("mauricio", "meme", [], { kind: "liaison", note: "Chapter 14 · Their meetings end with a gunshot." });
  for (const from of ["mauricio", "meme"]) t.link(from, pupil, "secret-parent", { layer: "overlay",
    curve: 0, note: "Chapters 15 and 20 · The boy’s parentage is concealed from him." });
  t.link(witness, pupil, "bond", { via: [[433, 730]], dotted: true, label: "Tells him about the strike",
    note: "Chapter 17 · José Arcadio Segundo teaches the boy in Melquíades’s room." });
  t.link("aunt", pupil, "kin", { via: [[969, 730]], label: "Aunt and nephew", note: "Chapter 20 · Reading reveals that Amaranta Úrsula is his aunt." });
  t.link(pupil, "last", "parent", { curve: 0, note: "Chapter 20 · Aureliano Babilonia gives the baby his own name." });
  t.link("aunt", "last", "parent", { via: [[1048, 862]], note: "Chapter 20 · Amaranta Úrsula bears the last Aureliano." });
  const { nodes, edges, unions } = t.layout();
  for (const n of nodes) n.at[0] = xs.get(n.id);
  for (const u of unions) {
    const [a, b] = u.partners.map(id => nodes.find(n => n.id === id));
    u.at[0] = (a.at[0] + a.w / 2 + b.at[0] - b.w / 2) / 2;
  }

  const word = (x, y, text, size = 20, italic = true) => ({ at: [x, y], text, size, italic });
  const vignettes = [
    { name: "The surviving account", ...cite([7, 15, 17], "the twins and their pupil", "One brother speaks, the other recognises his words."),
      marks: [word(700, 58, "The Buendías · Seven generations", 34, false)] },
    { name: "The two names", ...cite(10, "Úrsula’s suspicion", "Boys exchange their bracelets. Nobody settles whether the swap lasted."),
      marks: [word(1162, 118, "Which twin was which?", 22, false), word(1162, 152, "Úrsula still wonders.")] },
    { name: "The great-uncle’s story", ...cite(17, "Melquíades’s room", "The dotted path leads from the station survivor to the pupil."),
      marks: [
        { path: "M562 722L579 730L562 738L566 730Z", fill: "trim" },
        word(251, 627, "A great-uncle’s voice", 29, false), word(251, 664, "The dots trace his account"),
        word(251, 694, "of the massacre at the station."),
        word(375, 856, "A grandson learns to read", 27, false), word(375, 891, "His grandfather hears his twin in him."),
      ] },
    { name: "The final reading", ...cite(20, "the last lines", "The child’s mother and father are aunt and nephew."),
      marks: [word(1212, 778, "Aunt and nephew", 23, false), word(1212, 815, "The last child has"), word(1212, 844, "two paths back to"), word(1212, 873, "the same couple.")] },
  ];
  Object.assign(sheet.geography, { nodes, edges, unions, vignettes, houses: [
    { id: "family", name: "The Buendía family", color: "#87432c" },
    { id: "lesson", name: "Teacher and pupil", color: "#175c58" },
  ] });
  return sheet;
}

// Macondo has no real-world coordinates. The square must be visited
// twice and the first leg must be broken even though the railway runs on.
function macondo() {
  const { sheet, book, cite } = view("-macondo", "Back to Macondo",
    "José Arcadio Segundo first sees the station square crowded with people. On his way home through the rain he crosses the same square and sees no trace of the killing. Follow him through the kitchen to the room where Meme’s son will learn the story.",
    "Chapters 15 and 17 give the order of the stops. The survivor never learns where he jumped. The track, streets and enlarged rooms are schematic. Buildings and figures illustrate different moments. The slatted car stands for the freight train. The arrows show the train and the walk in opposite directions.",
    { chart: "land", survey: true, climate: "none", allEstimated: true, cartouche: [222, 76] });
  const ink = "#243e43", rust = "#963f2b", teal = "#1f6560", sand = "#ebd5a6", wood = "#936538";
  const a = {
    square: [536, 388], car: [1004, 185], ditch: [1254, 329], kitchens: [1101, 511], gavilan: [195, 411],
    fence: [160, 730], kitchen: [395, 840], room: [805, 840], workshop: [1180, 840],
    jump: [1206, 202], lane: [1254, 512], corner: [802, 511], crossing: [802, 388],
    turn: [341, 388], path: [160, 568], yard: [211, 840], threshold: [561, 840],
    railWest: [419, 245], platform: [536, 245], railEast: [1345, 245],
  };
  const places = {
    square: "Station square", car: "Freight car", ditch: "Ditch", kitchens: "The kitchens", gavilan: "Gavilán’s house",
    fence: "Patio fence", kitchen: "Family kitchen", room: "Melquíades’s room", workshop: "Old workshop",
  };
  const visit = (id, key, label, chapter, scene, note, item) => ({
    id, place: places[key], label, ...cite(chapter, scene, note),
    ...(item && { links: [{ label: "Read the account", hash: "#hundred-years?item=" + item }] }),
  });
  function route(name, tint, note, visits) {
    book.routes.push({ name, tint, major: true, note, visits, stops: visits.map(v => v.place), refs: distinct(visits.flatMap(v => v.refs)) });
  }
  route("José Arcadio Segundo", rust, "Chapter 15 · After the army opens fire he loses consciousness. He wakes among the dead and makes his way home against the direction of the train.", [
    visit("survivor/square", "square", "The boy he lifts", 15, "firing at the station",
      "As the crowd presses into the streets, José Arcadio Segundo lifts a little boy above his head. He sets the boy down as he falls.", "eyewitness"),
    visit("survivor/car", "car", "Among the dead", 15, "he wakes in the dark",
      "Light through the slats shows him the bodies. He recognises a woman who sold drinks and Colonel Gavilán. He crawls forward through the cars."),
    visit("survivor/jump", "ditch", "He jumps", 15, "the first car and the ditch",
      "He jumps from the first car and lies in a ditch as the train passes. He knows only that walking the other way will take him back to Macondo."),
    visit("survivor/coffee", "kitchens", "The smell of coffee", 15, "after more than three hours on foot",
      "At daybreak a woman tends his head wound and gives him coffee. His estimate of about three thousand dead meets a denial repeated in other kitchens.", "coffee"),
    visit("survivor/return", "square", "An empty square", 15, "past the stacked food tables",
      "He passes through the station square again. Tables have been piled up and he can find no trace of the massacre."),
    visit("survivor/door", "gavilan", "A door closes", 15, "at Colonel Gavilán’s door",
      "A frightened woman shuts the door in his face. She says the colonel has gone back to his own country."),
    visit("survivor/fence", "fence", "Over the fence", 15, "home in the rain",
      "He passes the guarded compound and hears the singing of psalms. He gets over the patio fence at home."),
    visit("survivor/kitchen", "kitchen", "His mother helps", 15, "the kitchen entrance",
      "Santa Sofía de la Piedad tells her son to keep out of Fernanda’s sight."),
    visit("survivor/room", "room", "Melquíades’s cot", 15, "his mother settles him in the room",
      "Santa Sofía puts the cot in order and later passes food through the window. His twin visits but disbelieves his account.", "decree"),
  ]);
  route("Aureliano Babilonia", teal, "Chapters 15 and 17 · Two rooms in one house. The baby whom Fernanda hides becomes the boy who listens at the door.", [
    visit("pupil/hidden", "workshop", "The hidden baby", 15, "opening, the colonel’s former workshop",
      "Fernanda conceals Meme’s son here. She tells Santa Sofía that she found him in a basket.", "workshop"),
    visit("pupil/lesson", "room", "He learns to read", 17, "the door Úrsula has opened",
      "Aureliano peers in through the half-open door. He grows close to José Arcadio Segundo, learns to read and comes to repeat the account of the strike.", "pupil"),
  ]);
  const leg = (from, to, ...via) => ({ from: places[from], to: places[to], directed: true, mode: "land", via: via.map(key => a[key]) });
  const gap = (from, to, why) => ({ from: places[from], to: places[to], directed: true, break: why });
  const passages = [
    gap("square", "car", "Chapter 15 cuts from his collapse to his awakening on a moving train."),
    leg("car", "ditch", "jump"), leg("ditch", "kitchens", "lane"), leg("kitchens", "square", "corner", "crossing"),
    leg("square", "gavilan", "turn"), leg("gavilan", "fence", "path"), leg("fence", "kitchen", "yard"),
    leg("kitchen", "room", "threshold"),
    gap("workshop", "room", "Chapters 15–17 pass from the infant’s confinement to the boy at the open door."),
  ];

  const bar = (x, y, w, h, tint, kind = "roof") => K.shape(K.box(x, y, w, h), kind, tint);
  const { house } = require("../kit/buildings");
  const { town } = require("../kit/map");
  // The railway is continuous scenery. No drawn path connects the fallen
  // man with his next moment of consciousness in the freight car.
  const [cx, cy] = a.car, rail = a.platform[1];
  const freight = K.group(
    bar(cx - 160, cy - 53, 320, 86, ink, "metal"),
    bar(cx - 166, cy - 59, 332, 9, wood), bar(cx - 166, cy + 30, 332, 7, wood),
    K.times(9, i => bar(cx - 156, cy - 47 + i * 8.4, 312, 5.4, rust)),
    [-150, -57, 49, 142].map(dx => bar(cx + dx, cy - 52, 9, 82, wood)),
    [-129, -81, 81, 129].map(dx => F.wheel(cx + dx, rail - 12, 12, 6)),
    K.shape(K.arrow([[cx + 184, cy], [1324, cy]], { tail: 7, head: 24, length: 27 }), "roof", rust),
  );
  const [sx, sy] = a.square;
  const station = K.group(
    K.arcade(sx - 106, rail - 88, 212, 86, 4, { tint: sand, open: ink }),
    K.roof(sx - 106, rail - 88, 212, 35, { style: "hip", tint: rust, over: 18 }),
    K.line([[sx - 129, rail + 7], [sx + 129, rail + 7]], 3),
    F.crowd(sx, sy - 17, { w: 175, n: 19, rows: 2, scale: 1.65, tint: ink }),
    F.person(sx, sy - 36, { scale: 3.2, pose: "cheer", tint: rust }),
    F.person(sx + 3, sy - 85, { scale: 2, pose: "sit", flip: true, tint: teal }),
  );
  const ground = 832, roof = 636, screen = 1017, door = 561;
  const study = K.group(
    bar(249, roof, 1088, ground - roof, sand, "masonry"),
    bar(door, roof, screen - door, ground - roof, "#f7e8c9", "cutaway"),
    K.roof(249, roof, 1088, 43, { style: "hip", tint: teal, over: 13 }),
    bar(243, ground, 1100, 14, wood, "foundation"),
    [249, door, screen, 1327].map(x => bar(x, roof, 10, ground - roof, wood)),
    K.door(door + 25, ground - 105, 54, 105, { style: "flat", open: true }),
    K.window(925, 709, 52, 66, { style: "flat" }),
    F.hearth(335, ground, { scale: 4.5 }), F.person(446, ground, { scale: 5.8, dress: "gown", tint: rust, pose: "point" }),
    F.person(716, ground, { scale: 7.4, pose: "bow", tint: rust }),
    F.table(816, ground, { scale: 6, w: 23, laid: "papers" }),
    F.person(913, ground, { scale: 5.2, flip: true, pose: "reach", tint: teal }),
    K.window(1083, 718, 43, 66, { style: "flat", bars: true }),
    K.door(1207, 713, 62, ground - 713, { style: "flat" }),
    K.times(9, i => bar(62 + i * 20, 723 + 2 * (i % 2), 11, 94, wood)),
    [749, 792].map(y => bar(54, y, 191, 9, wood)),
  );
  const [gx, gy] = a.gavilan, [kx, ky] = a.kitchens;
  const scene = K.group(freight, station, study,
    house(gx, gy - 8, { scale: 3.45, roofs: "hip", chimney: false, roofTint: teal }),
    [kx - 68, kx + 6, kx + 78].map((x, i) => house(x, ky - 15, { scale: 2.08, roofs: "hip", chimney: false, roofTint: i === 1 ? rust : wood })),
    F.person(906, 500, { pose: "walk", scale: 3.8, flip: true, tint: rust }),
    K.shape(K.arrow([[865, 491], [742, 491]], { tail: 6, head: 22, length: 24 }), "roof", teal),
    K.line([[1173, 316], [1210, 317], [1238, 338], [1281, 338], [1300, 317], [1345, 317]], 3),
    K.line([[1223, 343], [1241, 354], [1283, 354], [1296, 348]], 1.2),
    K.times(9, i => K.line([[761 + i * 25, 371], [748 + i * 25, 401]], 1, "canal", 1.5)),
  );
  const roads = [
    { kind: "rail", points: [a.railWest, a.platform, a.railEast] },
    { kind: "street", points: [a.gavilan, a.turn, a.square, a.crossing] },
    { kind: "lane", points: [a.ditch, a.lane, a.kitchens, a.corner, a.crossing] },
    { kind: "lane", points: [a.gavilan, a.path, a.fence] },
  ];
  const blocks = [
    ...town([468, 535], { cols: 5, rows: 2, block: [58, 28], street: 13 }).blocks,
    ...town([846, 326], { cols: 4, rows: 2, block: [51, 25], street: 14 }).blocks,
  ];
  const offsets = { square: [0, 38], car: [0, -94], ditch: [0, 58], kitchens: [0, 43], gavilan: [0, 40],
    fence: [0, -45], kitchen: [0, -160], room: [0, -160], workshop: [0, -160] };
  const settlements = Object.fromEntries(Object.entries(places).map(([key, place]) =>
    [place, { at: a[key], offset: offsets[key], kind: "illustrated", major: true }]));
  const titles = {
    "15 · The station": [536, 87, 0, 26, "warning"],
    "He wakes among the dead": [1004, 57, 0, 24, "chamber"],
    "He walks back through rain": [850, 546, 0, 23, "warning"],
    "On his return, no trace": [536, 459, 0, 17, "chamber"],
    "A door shuts": [193, 485, 0, 18, "chamber"],
    "The Buendía house": [786, 577, 0, 26, "chamber"],
    "His mother lets him in": [397, 886, 0, 20, "chamber"],
    "17 · Aureliano Babilonia learns to read": [793, 893, 0, 26, "warning"],
    "15 · The hidden child": [1182, 886, 0, 20, "chamber"],
  };
  return { ...sheet, anchors: a, scene, land: { roads, blocks }, places: { settlements, titles }, passages };
}

function save(dir, sheet) {
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    // writeSheet validates numeric geometry first. Publish the controlling
    // anchor names used by the places, track and the bends in the walk.
    const names = new Map(Object.entries(sheet.anchors).map(([key, p]) => [p, key]));
    const point = p => names.get(p) || p;
    for (const site of Object.values(sheet.places.settlements)) site.at = point(site.at);
    for (const leg of sheet.passages) if (leg.via) leg.via = leg.via.map(point);
    for (const road of sheet.land.roads) road.points = road.points.map(point);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors: sheet.anchors });
    for (const field of ["places", "land", "passages"]) writeJSON(path.join(dir, field + ".json"), sheet[field]);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error("Plate exceeds budget for " + sheet.id);
  console.log(sheet.id, bytes, "of", plateLimit(world));
}

if (require.main === module) {
  const views = { [group]: voices, "hundred-years-kin": family, "hundred-years-macondo": macondo };
  const dir = process.argv[2];
  if (dir && !Object.hasOwn(views, path.basename(dir))) throw Error("Expected a Hundred Years view directory");
  if (dir) save(dir, views[path.basename(dir)]());
  else for (const [id, make] of Object.entries(views)) save(path.join(__dirname, "../../data", id), make());
}
