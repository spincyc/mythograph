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
    "Which Aureliano inherits the memory of a massacre he never saw? At the station José Arcadio Segundo lifts a boy high enough to see the shooting. At home a different child peers through a door. Read down the middle to see how the survivor’s words reach the second boy. Follow the lower row to hear him tell the story outside the house.",
    "The doorway separates the survivor’s words from the answers he hears. He gives Úrsula his most precise figure early in chapter 17. Even the child who repeats his account cannot verify the toll. The doorway is schematic. The lower arrows connect episodes in reading order. Rows count from the first row after each Spanish chapter heading.",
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
    claim("eyewitness", "The boy above the crowd", 15, "rows 19 and 26–29 · the rooftop decree and the rush into the side streets",
      "A mother asks José Arcadio Segundo to lift her son to hear the decree. Above the crowd the boy sees the guns open fire at the corner. He will still be telling the story as an old man."));
  caption(253, 169, "José Arcadio Segundo lifts him up");
  heading(1147, 61, "15 · In the workshop", "teal");
  card(1147, 112, 405, 59, "Meme’s son stays hidden", 32,
    claim("workshop", "Fernanda hides her grandson", [15, 17], "15, rows 1 and 11–15 and 17, row 28 · the basket story and the open door",
      "Fernanda locks the baby in the colonel’s old workshop. She tells the family she found him floating in a basket. He will learn to read in Melquíades’s room."));
  caption(1147, 169, "Fernanda conceals his birth");
  rule([[52, 200], [1348, 200]], "gold", 1, "double");

  // The two leaves frame the only line of transmission. Each panel
  // narrows toward the hinge. The repeated slats recall the freight car.
  const doorY = 235, sill = 548;
  for (const side of [-1, 1]) {
    const leaf = pts => pts.map(([u, y]) => [700 + side * u, y]);
    shape(leaf([[244, doorY], [340, 211], [340, 570], [244, sill]]), "gold", "gold", 3);
    for (const [top, bottom, delta] of [[248, 362, -15], [422, 534, 15]]) {
      shape(leaf([[255, top], [327, top + Math.min(delta, 0)], [327, bottom + Math.max(delta, 0)], [255, bottom]]), "ink");
      for (let i = 1; i < 6; i++) {
        const f = i / 6, u = 255 + f * 72;
        rule(leaf([[u, top + f * Math.min(delta, 0)], [u, bottom + f * Math.max(delta, 0)]]), "gold", 1.4);
      }
    }
    shape(K.ring(700 + side * 317, 392, 10, 11, 18), "gold", "ink", 3);
    rule(leaf([[244, doorY], [244, sill]]), "ink", 5);
  }
  shape(K.box(444, 219, 512, 13), "gold", "ink", 2);
  shape(K.box(444, 549, 512, 13), "gold", "ink", 2);
  heading(700, 263, "17 · Melquíades’s room", "teal");
  card(700, 298, 437, 45, "José Arcadio Segundo", 32,
    claim("survivor", "A survivor becomes a teacher", [15, 17], "15, rows 30–39 and 17, rows 3–8 and 28 · the train and the half-open door",
      "He wakes on a train among the dead. Back in Macondo he takes refuge in Melquíades’s room. When Úrsula has the room opened, little Aureliano begins lingering at the door."));
  card(700, 442, 306, 85, "Aureliano\nBabilonia", 33,
    claim("pupil", "Aureliano Babilonia", [15, 17, 20], "15, row 1, 17, row 28 and 20, row 34 · the baby, the table and the last lines",
      "Meme’s son learns about the massacre from his great-uncle. His grandfather recognises the story at the table. The parchments finally reveal the boy’s parentage."), "teal", "box");
  spec.push({ mark: "link", from: "survivor", to: "pupil", line: "dotted", arrow: "end", weight: 4, tint: "teal",
    label: "He recounts the strike", size: 21,
    ...claim("lesson", "The lesson beyond the parchments", 17, "row 28 · Aureliano Segundo recognises the account",
      "José Arcadio Segundo teaches Aureliano to read and write and starts him on the parchments. His spoken account of the banana company will put the boy at odds with the history in schoolbooks.") });
  text(700, 512, "He speaks at the family table", 24);
  caption(700, 540, "He puts the toll above 3,000");

  const left = 189, right = 1211;
  heading(left, 238, "What he says", "red");
  heading(right, 238, "Who believes him?", "teal");
  const aside = (x, y, words, line, ...args) => {
    card(x, y, 299, 44, words, 27, claim(...args));
    caption(x, y + 36, line);
  };
  aside(left, 280, "About 3,000", "15 · Over coffee",
    "coffee", "His first estimate", 15, "rows 31–37 · the first kitchen",
    "The injured man follows the smell of coffee. When the woman asks what he is counting he says he means the dead. He thinks everyone at the station died.");
  aside(right, 280, "The kitchens", "15 · Nobody died",
    "kitchens", "Denials on the way home", 15, "row 38 · the kitchens before the square",
    "The woman who tends his wound tells him there have been no deaths. He hears the same answer in kitchen after kitchen.");
  aside(left, 387, "More than 3,000", "15 · Back in hiding",
    "hiding", "A stronger claim", 15, "rows 49–50 · the last words of the chapter",
    "By the end of the chapter he is sure the dead include everyone at the station. He now puts the toll above three thousand.");
  aside(right, 387, "His twin doubts him", "15 · A proclamation denies it",
    "decree", "The proclamation", 15, "rows 39–41 · Aureliano Segundo visits his brother",
    "A national proclamation says the workers left peacefully. Aureliano Segundo disbelieves his brother’s account of the shooting and the train.");
  aside(left, 495, "3,408", "17 · Úrsula at the door",
    "ursula", "The figure Úrsula hears", 17, "rows 3–8 and 33 · Úrsula wants help with the house",
    "When Úrsula asks him to come out, he cries that the train carries everyone who was at the station. He gives her this precise number. Later he tells the boy to remember that there were more than three thousand.");
  aside(right, 495, "His twin recognises it", "17 · He hears the boy speak",
    "recognition", "A brother’s words in a child’s mouth", 17, "row 28 · the conversation at the table",
    "Fernanda tells her grandson to be quiet. Aureliano Segundo recognises his brother’s version in what the boy says. Whether he now believes it remains open.");
  for (const x of [left, right]) for (const y of [344, 451]) rule([[x - 90, y], [x + 90, y]]);

  // Two deaths line up. Only the paths of the two coffins cross.
  rule([[52, 585], [1348, 585]], "gold", 1, "double");
  heading(199, 619, "10 · Bracelets", "gold");
  card(199, 670, 304, 60, "Did the swap last?", 27,
    claim("switch", "Úrsula’s suspicion", 10, "row 3 · the schoolboys’ bracelets",
      "The twins exchange bracelets, clothes and names. Úrsula suspects they never switched back. The error at their funeral cannot settle which name each boy had at baptism."));
  caption(199, 729, "Úrsula can only wonder");
  heading(700, 619, "17 · 9 August, the same instant", "red");
  card(534, 670, 315, 60, "José Arcadio Segundo", 26,
    claim("last-words", "Over the parchments", 17, "rows 32–34 · 9 August, Melquíades’s room",
      "He tells Aureliano to remember that there were more than three thousand and that they were thrown into the sea. He dies over the parchments."), "red", "page");
  card(866, 670, 315, 60, "Aureliano Segundo", 26,
    claim("bed", "In Fernanda’s bed", 17, "row 34 · 9 August, Fernanda’s bed",
      "He has come back to keep his promise to die beside his wife. He dies at the same instant as his twin."), "red", "page");
  caption(534, 732, "His last words · Over 3,000");
  caption(866, 732, "He dies in Fernanda’s bed");
  heading(1201, 619, "17 · Later", "gold");
  for (const sign of [-1, 1]) {
    const x = 1201 + sign * 41;
    shape(K.box(x - 31, 635, 62, 12), "gold");
    rule([[x, 648], [1201 - sign * 41, 676]], "red", 2.4);
    shape(K.box(x - 31, 677, 62, 12), "ink");
  }
  card(1201, 724, 304, 50, "The wrong graves", 26,
    claim("coffins", "The bearers confuse the coffins", 17, "row 37 · the funeral, last paragraph",
      "The dead men look alike again. The men carrying them out of the house mix up the identical coffins and bury the brothers in each other’s graves."));
  // Reading from left to right here means chapter order. In particular,
  // Gabriel does not get his family memory from the caller on the phone.
  rule([[52, 756], [1348, 756]], "gold", 1, "double");
  heading(262, 788, "The pupil grows up", "teal");
  spec.push({ mark: "key", at: [530, 774], columns: 3, width: 274, size: 17, items: [
    { line: "dotted", tint: "teal", arrow: true, text: "Spoken testimony" },
    { line: "solid", tint: "red", text: "The twins’ deaths" },
    { line: "solid", tint: "gold", arrow: true, text: "Order of reading" },
  ] });
  const later = (x, where, title, line, ...args) => {
    text(x, 824, where, 15, "heading", "gold");
    card(x, 864, 226, 52, title, 22, claim(...args), "teal", "box");
    text(x, 920, line, 18, "caption");
  };
  later(166, "18 · The bookshop", "Five books", "A fish of gold comes back",
    "books", "Aureliano goes out to read", 18, "rows 3 and 17 · the Sanskrit primer and the trip after Fernanda dies",
    "Santa Sofía sells a gold fish for a Sanskrit primer. After Fernanda’s death Aureliano ventures out himself. He finds five books where Melquíades said they would be. The bookseller gives him back the fish he offers in payment.");
  later(433, "19 · The telephone", "3,000 dead", "He answers in English",
    "telephone", "A call in the abandoned company town", 19, "row 11 · a swimming pool full of shoes and a ringing telephone",
    "A telephone rings in a ruined house. Aureliano tells a distant woman in English that the strike is over, three thousand dead were thrown into the sea and the company has gone. He never saw the shooting.");
  later(700, "19 · The friends", "Gabriel listens", "A family memory of the war",
    "gabriel", "Two families remember the wars", 19, "rows 14–17 · the four friends and the argument about the colonel",
    "Gabriel’s great-grandfather Gerineldo Márquez fought alongside the colonel. Gabriel takes Aureliano seriously. Others insist the colonel was invented and the company never existed. A family connection to the wars supplies no independent count of the dead.");
  later(967, "20 · The rectory", "Four registers", "The priest doubts his own life",
    "register", "A search for his own parents", 20, "rows 11–20 · the baptismal books and the name of a street",
    "The baptismal dates exclude Aureliano from the seventeen sons. The priest explains his name by recalling a street. In protest Aureliano cites the colonel’s wars and the train of two hundred cars. The priest is unsure even of their own existence.");
  later(1234, "20 · The study", "The last page", "He reads about himself",
    "wind", "What the parchments settle", 20, "rows 32–34 · the garden path, his conception and the wind",
    "The ants unlock the family story. Aureliano recognises his parents in the scene with the yellow butterflies. Amaranta Úrsula was his aunt. He skips eleven pages to catch up with himself. The reading supplies no new death toll.");
  const sequence = ["books", "telephone", "gabriel", "register", "wind"];
  for (const [i, from] of sequence.slice(0, -1).entries()) {
    spec.push({ mark: "link", from, to: sequence[i + 1], tint: "gold", arrow: "end", weight: 2.5 });
  }
  return sheet;
}

// The tallest branch counts seven generations. Put the teacher outside
// his twin’s line of descent, leaving a clear path to Meme’s son.
function family() {
  const { sheet, book, cite } = view("-kin", "Seven generations",
    "Follow the line down from Aureliano Segundo through Meme to Aureliano Babilonia. Then follow the dots back from the boy to the man who taught him. His grandfather recognises the story because the teacher is his own twin.",
    "Seven generations along the longest line of descent. The five named brothers belong to the seventeen. The letter with Rebeca supplies her parents’ names. Neither founder recognises them. Rows in the scene notes count from each Spanish chapter heading. Names follow adult usage. The twins traded bracelets as boys. Úrsula’s suspicion that their names stayed reversed remains open. The final generation reveals the kinship Aureliano reads in the parchments.",
    { chart: "genealogy" });
  // Use more than one baseline where extended branches share a generation.
  // The extra rows are assigned their family generation after placement.
  const rows = [94, 215, 330, 505, 616, 738, 855, 360, 160, 289, 427];
  const t = tree({ rows, gap: 10, couple: 22 });
  const xs = new Map();
  const pupil = "babilonia", witness = "survivor";
  function put(id, row, x, name, epithet, w, chapters, scene, note, options = {}) {
    const major = id === pupil || id === witness;
    xs.set(id, x);
    t.person(id, row, name, epithet, { major, solid: major, w, h: major ? 75 : 54, size: major ? 18 : 16,
      house: major ? "lesson" : "family", ...cite(chapters, scene, note), ...options });
  }
  put("ulloa", 0, 118, "Nicanor Ulloa", "Named in the letter", 149, 3, "row 6 · the merchants from Manaure",
    "A letter identifies Rebeca’s father as an old friend. Neither Úrsula nor José Arcadio Buendía can place the name.", { house: "letter" });
  put("montiel", 0, 307, "Rebeca Montiel", "The mother’s name", 164, 3, "rows 6–7 · the letter and the bag of bones",
    "The woman the letter names as the orphan’s mother gives the household a name for the child, who answers none of their questions.", { house: "letter" });
  put("ursula", 0, 521, "Úrsula Iguarán", "Names the twins", 186, [2, 7, 10], "the cousins, the twins and their bracelets",
    "She marries her cousin. Later she names the twins and lives to doubt that either still bears the name she chose for him.");
  put("founder", 0, 760, "José Arcadio Buendía", "Founder of Macondo", 206, [1, 2], "the ice tent and the founding",
    "He takes his sons José Arcadio and Aureliano to see ice. The next chapter goes back to the founding of the village.");
  put("apolinar", 0, 1017, "Apolinar Moscote", "The magistrate", 188, [3, 5, 6], "the daughters, the wedding and the post",
    "He introduces Amparo and Remedios to the Buendías. His youngest daughter marries Aureliano. Úrsula later saves him from Arcadio’s firing squad.", { house: "moscote" });
  put("mrs-moscote", 0, 1234, "Señora de Moscote", "Mother of seven", 187, 4, "row 18 · the proposal",
    "She brings her sleeping daughter out to the visitors. The parents are sure the request for the youngest must be a mistake.", { house: "moscote" });
  put("rebeca", 1, 217, "Rebeca", "Taken in by Úrsula", 162, [3, 5], "the bones and the wedding",
    "Rebeca arrives with a bag of bones. Raised in the Buendía household, she marries the eldest son when he comes home.");
  put("eldest", 1, 413, "José Arcadio", "Born on the crossing", 163, [1, 2, 3], "the older boy and Pilar’s child",
    "The elder brother was born before Macondo existed. Pilar’s son by him comes into the house after he has left.");
  put("pilar", 1, 600, "Pilar Ternera", "Mother of two cousins", 160, [3, 5], "Arcadio and Aureliano José",
    "Her sons are half-brothers. Their fathers are brothers, so the boys are also first cousins.");
  put("colonel", 1, 793, "Aureliano Buendía", "The colonel", 177, [1, 2, 5, 6], "ice, the first birth and the colonel’s sons",
    "The first child born in Macondo remembers the ice. Pilar bears him Aureliano José. The account of his wars introduces seventeen more sons.");
  put("remedios", 1, 1002, "Remedios Moscote", "The colonel’s wife", 185, [5, 9], "wedding, baptism and the portrait",
    "She wants the household to treat Aureliano José as her eldest child. Pilar is the boy’s mother. She dies with twins still in her womb. Úrsula later saves her portrait from the colonel’s purge of his personal belongings.", { house: "moscote" });
  put("amaranta", 8, 604, "Amaranta", "Gives the bracelets", 161, [2, 7, 10], "her birth, the nursery and the bracelets",
    "She takes charge of Arcadio’s children. She gives each twin a bracelet bearing his name and clothes marked with his initials.", { h: 41 });
  put("amparo", 1, 1220, "Amparo Moscote", "One of six older sisters", 187, [3, 4], "the introduction and the visiting card",
    "The magistrate introduces two of his seven daughters. Amparo brings a letter to Rebeca and tries to keep her little sister out of the goldsmith’s workshop.", { house: "moscote" });
  put("sofia", 2, 153, "Santa Sofía de la Piedad", "Mother of the twins", 205, [6, 7, 15], "Arcadio’s household and the return in rain",
    "The twins are born five months after Arcadio’s execution. Much later she admits José Arcadio Segundo through the kitchen and settles him on Melquíades’s cot.");
  put("arcadio", 2, 350, "Arcadio", "Pilar’s elder son", 146, [3, 6, 7], "his grandparents’ home and his execution",
    "His grandparents receive him as José Arcadio and shorten his name to spare the household another confusion. He dies before his twins are born.", { aliases: ["José Arcadio"] });
  put("jose", 2, 514, "Aureliano José", "Pilar’s younger son", 128, [5, 8], "the baptism and the theatre",
    "He is the colonel’s son by Pilar. Remedios welcomes him as her own. Amaranta raises him. He learns who his mother is and goes to her house. He is shot outside the theatre.");
  put("seventeen", 9, 799, "Seventeen Aurelianos", "By seventeen women", 194, [6, 8, 11, 12, 18], "war summary, the ice works and the marked sons",
    "Aureliano Triste and Aureliano Centeno work together making ice. Aureliano Amador survives the first attacks and dies on his return. The five men below are part of this count.", { kind: "lineage", house: "ash" });
  put("unborn", 9, 1042, "Unborn twins", "Remedios Moscote", 165, 5, "row 17 · the death of the young bride",
    "Remedios dies during a twin pregnancy. The twins who grow up together in the house are the sons of Arcadio and Santa Sofía.", { kind: "lineage", house: "moscote" });
  put("fernando", 10, 1058, "Don Fernando", "The wedding outfit", 145, 11, "rows 10–11 and 23 · the mortgage and the Christmas box",
    "Fernanda’s father mortgages the house for her wedding clothes. He declines to accompany the couple. The family eventually receives his body in a box.", { house: "carpio" });
  put("renata", 10, 1236, "Renata", "Meme’s namesake", 118, 11, "rows 10 and 22 · the lost mother and the first daughter",
    "After losing her mother, Fernanda insists that her first daughter bear her mother’s name. The rest of the family rarely uses it.", { house: "carpio" });

  const son = (id, x, name, epithet, chapters, scene, note) => put(id, 7, x, "Aureliano " + name, epithet, 140,
    chapters, scene, note, { house: "ash", size: 14, h: 42 });
  son("triste", 653, "Triste", "The railway", [11, 12], "the first locomotive and the shot at his mother’s door",
    "He stays on after the other sixteen leave. His plan to export ice brings the train to Macondo. An unseen rifleman kills him as he leaves his mother’s house.");
  son("centeno", 808, "Centeno", "The ice factory", [11, 12], "the fruit juice and the hammock",
    "He increases ice production and experiments with frozen fruit juice. He is found dead in his factory hammock with an ice pick between his eyebrows.");
  son("serrador", 963, "Serrador", "The cinema", 12, "row 27 · the walk along the Calle de los Turcos",
    "He takes his sweetheart home after the cinema. A shot from the crowd strikes him on his way back.");
  son("arcaya", 1118, "Arcaya", "The warning", 12, "row 27 · the knock on the door",
    "A shout warns him that his brothers are being killed. Opening the door to the warning exposes him to the waiting rifles.");
  son("amador", 1273, "Amador", "The fugitive", [12, 18], "the escape into the mountains and the last appeal",
    "The eldest escapes by jumping a fence. Years later two younger relatives fail to recognise him at the family door. The police shoot him through his ash cross.");

  const bracelet = name => ({ forms: [{ name, kind: "disguise",
    context: "Chapter 10 · The twins exchange bracelets and call one another by the reversed names. A permanent reversal is Úrsula’s guess.",
    refs: cite(10, "the bracelets").refs }] });
  put("beauty", 3, 141, "Remedios la bella", "The twins’ sister", 179, [7, 12], "her name and the ascent",
    "Úrsula gives Arcadio’s daughter the name Remedios. She rises into the air while the women handle the linen.");
  put(witness, 3, 364, "José Arcadio Segundo", "The survivor teaches", 211, [7, 10, 15, 17], "the twins, the station and Melquíades’s room",
    "Under this name the survivor carries the story of the massacre home and teaches his twin’s grandson. He dies over the parchments as his brother dies in Fernanda’s bed.", bracelet("Aureliano Segundo"));
  put("petra", 3, 562, "Petra Cotes", "Runs the raffles", 137, [10, 16, 17, 18], "the accordion, flood, shoes and Wednesday basket",
    "She first mistakes the twins for one man. Her lasting partnership is with Aureliano Segundo. After his death she quietly feeds the household that shut her out.");
  put("grandfather", 3, 756, "Aureliano Segundo", "The grandfather hears", 194, [7, 10, 11, 15, 17], "the twins, Meme and the family table",
    "His daughter Meme is Aureliano’s mother. At the table he recognises the story he disbelieved when his twin told it.", bracelet("José Arcadio Segundo"));
  put("fernanda", 3, 987, "Fernanda del Carpio", "Hides her grandson", 206, [10, 11, 14, 15, 17], "her children, the basket and the family table",
    "She calls her elder daughter Renata. She hides that daughter’s son and later silences him at the table.", { house: "carpio" });
  put("mauricio", 4, 530, "Mauricio Babilonia", "Yellow butterflies", 170, [14, 20], "the visits and the last reading",
    "A guard shoots him as he tries to reach Meme. The final reading tells Aureliano who his father was.");
  put("meme", 4, 733, "Renata Remedios", "Meme", 175, [11, 14, 15], "the naming, the shooting and the baby",
    "Fernanda calls her Renata. The family calls her Meme. She goes to the convent after the shooting and her son comes back to the house.", { aliases: ["Renata", "Meme"] });
  put("aunt", 4, 938, "Amaranta Úrsula", "Meme’s sister", 174, [14, 17, 20], "the baby sister, Brussels and the last reading",
    "She is the daughter of Fernanda and Aureliano Segundo. She bears a son by Meme’s son. He learns only at the end that she was his aunt.");
  put("gaston", 4, 1111, "Gastón", "The aviator", 122, [19, 20], "the return as newlyweds and the letter from Leopoldville",
    "He agrees to move to Macondo with his wife. After leaving for Brussels, he learns of her life with Aureliano. All he eventually asks to have sent on is his bicycle.");
  put("rome", 4, 1276, "José Arcadio of Rome", "Fernanda’s son", 168, [10, 13, 18], "his name, schooling and letters",
    "Fernanda’s son receives the name José Arcadio too. His letters come from Rome. He returns after her death and shares the house with his nephew. The boys who once joined his parties drown him and take the gold.", { aliases: ["José Arcadio"], routeNames: ["José Arcadio of Rome"] });
  put(pupil, 5, 682, "Aureliano Babilonia", "The pupil repeats the story", 281, [15, 17, 20], "Meme’s son, the lesson and the last reading",
    "Aureliano learns to read from his grandfather’s twin. He can tell the story of the massacre before he can read the story of his own birth.");
  put("last", 6, 835, "Aureliano", "The last child", 187, 20, "the birth and the ants",
    "The last child and his father share a given name. The fate of the infant gives his father a key to the parchments.");

  t.marry("ulloa", "montiel", ["rebeca"], { certainty: "disputed",
    note: "Chapter 3 · The letter identifies the pair. Its claim to kinship with the founders goes unconfirmed." });
  t.marry("apolinar", "mrs-moscote", ["remedios", "amparo"], {
    note: "Chapters 3–4 · The two sisters present at the introduction. Their father counts six daughters older than Remedios." });
  t.marry("ursula", "founder", ["eldest", "colonel", "amaranta"], { busY: 132, note: "Chapter 2 · The cousins and their three children." });
  t.link("ursula", "rebeca", "foster", { via: [[380, 126], [315, 170]], note: "Chapter 3 · Úrsula takes in Rebeca." });
  t.marry("rebeca", "eldest", [], { note: "Chapter 5 · José Arcadio returns and marries Rebeca." });
  t.marry("eldest", "pilar", ["arcadio"], { kind: "liaison", note: "Chapters 2–3 · Pilar’s first son goes to his grandparents." });
  t.marry("pilar", "colonel", ["jose"], { kind: "liaison", note: "Chapter 5 · Pilar bears Aureliano José." });
  t.marry("colonel", "remedios", ["unborn"], { busY: 250, note: "Chapter 5 · Remedios Moscote marries Aureliano." });
  t.link("remedios", "jose", "foster", { via: [[1150, 271], [1368, 275], [1368, 393], [514, 393]], note: "Chapter 5 · Remedios accepts Aureliano José as her eldest." });
  t.link("colonel", "seventeen", "parent", { curve: 0, note: "Chapter 6 · The colonel has seventeen sons by seventeen women." });
  t.marry("sofia", "arcadio", ["beauty", witness, "grandfather"], { kind: "liaison", busY: 456, note: "Chapters 6–7 · Their daughter is born before the twins." });
  for (const id of ["triste", "centeno", "serrador", "arcaya", "amador"]) {
    t.link("seventeen", id, "bond", { via: [[799, 327], [xs.get(id), 327]], dotted: true,
      note: "Chapter 12, row 27 · One of the seventeen marked sons. The five named brothers share a generation." });
  }
  t.marry("fernando", "renata", ["fernanda"], { busY: 456, note: "Chapter 11 · Her father arranges the wedding outfit. Her mother’s name passes to Meme." });
  t.marry("grandfather", "fernanda", ["meme", "aunt", "rome"], { note: "Chapters 10, 11 and 14 · A son and two daughters." });
  t.marry(witness, "petra", [], { kind: "liaison", note: "Chapter 10 · Petra does not realise she is seeing two brothers." });
  t.marry("petra", "grandfather", [], { kind: "liaison", note: "Chapters 10, 16 and 17 · Their household survives the loss of the herds." });
  t.link(witness, "grandfather", "kin", { via: [[433, 568], [680, 568]], note: "Chapters 7 and 10 · The twins swap their bracelets." });
  t.marry("aunt", "gaston", [], { note: "Chapters 19–20 · He comes to Macondo with her. In his absence she writes about Aureliano." });
  t.marry("mauricio", "meme", [], { kind: "liaison", note: "Chapter 14 · Their meetings end with a gunshot." });
  for (const from of ["mauricio", "meme"]) t.link(from, pupil, "secret-parent", { layer: "overlay",
    curve: 0, note: "Chapters 15 and 20 · The boy’s parentage is concealed from him." });
  t.link(witness, pupil, "bond", { via: [[364, 738]], dotted: true, label: "Tells him about the strike",
    note: "Chapter 17 · José Arcadio Segundo teaches the boy in Melquíades’s room." });
  t.link("aunt", pupil, "kin", { via: [[943, 738]], label: "Aunt and nephew", note: "Chapter 20 · Reading reveals that Amaranta Úrsula is his aunt." });
  t.link(pupil, "last", "parent", { curve: 0, note: "Chapter 20 · Aureliano Babilonia gives the baby his own name." });
  t.link("aunt", "last", "parent", { via: [[1014, 848]], note: "Chapter 20 · Amaranta Úrsula bears the last Aureliano." });
  const { nodes, edges, unions } = t.layout();
  for (const n of nodes) {
    n.at[0] = xs.get(n.id);
    if ([7, 9, 10].includes(n.generation)) n.generation = 2;
    if (n.generation === 8) n.generation = 1;
  }
  for (const u of unions) {
    const [a, b] = u.partners.map(id => nodes.find(n => n.id === id));
    u.at[0] = (a.at[0] + a.w / 2 + b.at[0] - b.w / 2) / 2;
  }

  // A trail follows one question through several people. Index each
  // appearance separately when someone is seen again in a later chapter.
  const people = new Map(nodes.map(n => [n.id, n.name]));
  function trail(name, tint, note, rows) {
    const visits = rows.map(([id, who, label, chapters, scene, reading]) =>
      ({ id, place: people.get(who), label, ...cite(chapters, scene, reading) }));
    book.routes.push({ name, tint, note, major: true, visits,
      stops: visits.map(v => v.place), refs: distinct(visits.flatMap(v => v.refs)) });
  }
  trail("The name Arcadio wanted", "#87432c",
    "The eldest son’s branch carries a name across the mountains, shortens it, and restores it. At each baptism someone in the family has a different person in mind.", [
      ["names/father", "founder", "Two boys at the fair", 1, "rows 29 and 32–35 · the chest of ice",
        "José Arcadio Buendía takes a son in each hand in the crowd. The older boy shares his names but refuses to touch the ice. Aureliano tries it."],
      ["names/crossing", "eldest", "A son on the road", 2, "rows 16–17 · the crossing of the mountains",
        "Úrsula gives birth before the migrants reach the river. The child carries his father’s first two names. His younger brother will be the first child born in Macondo."],
      ["names/condition", "ursula", "The price of admission", 3, "row 1 · Pilar’s two-week-old son",
        "Her husband insists on taking in the baby. Úrsula agrees on condition that the boy grow up without knowing who his parents are."],
      ["names/request", "arcadio", "A shortened name", [3, 6], "3, row 1 and 6, rows 32–34 · the boy and his last request",
        "The household drops José to prevent confusion. Before his execution Arcadio asks that his daughter be called Úrsula and a future boy José Arcadio, in honour of the grandfather."],
      ["names/daughter", "beauty", "Remedios instead", 7, "row 37 · Úrsula brings the family home",
        "Úrsula chooses Remedios for Arcadio’s daughter, on the grounds that the name Úrsula brings suffering. Two boys are born five months after the execution."],
      ["names/twins", "grandfather", "No hesitation", 10, "rows 1–3 · Fernanda’s first child",
        "One brother has become José Arcadio Segundo, the other Aureliano Segundo. The latter immediately chooses José Arcadio for his own first son. Fernanda agrees."],
      ["names/rome", "rome", "The family’s candidate", [13, 18], "13, row 1 and 18, row 21 · Úrsula’s training",
        "Úrsula imagines a pope in the family. Even the care of this José Arcadio’s hair, teeth and hands is part of his preparation. He sees the pope from a distance in Italy."],
    ]);
  trail("Two sons of Pilar", "#605486",
    "Half-brothers through their mother and first cousins through their fathers, the boys have different chances to meet Pilar as her sons.", [
      ["pilar/first", "pilar", "The child left behind", [2, 3], "2, rows 32–38 and 3, row 1 · after the fair",
        "Her first son by a Buendía enters his grandparents’ house while the father is away. Visitación looks after him and Amaranta."],
      ["pilar/secret", "arcadio", "A kept secret", [6, 8], "6, rows 14–17 and 8, row 22 · the meeting at the school",
        "Unaware of the relationship, Arcadio demands that Pilar come to him at night. She finds another woman to go in her place. He never learns his origin."],
      ["pilar/sofia", "sofia", "A new branch", [6, 7], "6, rows 17–20 and 7, row 37 · the school and the nursery",
        "Santa Sofía returns to see Arcadio. Their daughter is still a baby at his death. She and her brothers will grow up in the household that raised their father."],
      ["pilar/second", "colonel", "A son before the wars", 5, "row 17 · the private baptism",
        "Pilar also has a son by Aureliano, the younger brother of Arcadio’s father. This child, Aureliano José, is separate from the seventeen sons of the war years."],
      ["pilar/wife", "remedios", "His father’s bride", [5, 9], "5, rows 17–19 and 9, row 55 · the marriage and the portrait",
        "Remedios wants Aureliano José counted as her eldest. Her death ends that arrangement. Years later Úrsula stops the colonel destroying his wife’s portrait. She says it belongs to the whole family."],
      ["pilar/aunt", "amaranta", "His father’s sister", [5, 8], "5, row 19 and 8, rows 3–9 · the nursery and the granary",
        "Amaranta brings him up as a son. Later she breaks off their intimacy. When he tries to persuade her to marry him she reminds him how nearly she has been his mother."],
      ["pilar/hammock", "jose", "A hammock at his mother’s", 8, "rows 22–31 · Pilar’s warning and the theatre",
        "Unlike Arcadio he learns he is Pilar’s son. He goes to her house to rest in the afternoons. Her warning cannot prevent the encounter at the theatre that costs him his life."],
    ]);
  trail("The sisters and Pietro Crespi", "#96572c",
    "A letter gives an orphan a name. Another letter brings her a suitor. Years after both women have lost him, their rivalry still shapes who remembers whom.", [
      ["rivalry/letter", "montiel", "The name that arrives", 3, "rows 6–7 · the bag from Manaure",
        "The girl cannot confirm the claims in the letter. When the list of saints fails to produce a response the household uses the name given there for her mother."],
      ["rivalry/house", "rebeca", "Accepted as a sister", 3, "row 7 · the rocking chair and the clocks",
        "Rebeca begins to play with Amaranta and Arcadio. They accept her as an older sister. She acquires the surname Buendía in the house."],
      ["rivalry/post", "amparo", "The secret messenger", 4, "row 4 · after the farewell dance",
        "Pietro has danced with Rebeca before leaving. Amparo comes to admire the new house and slips his letter to Rebeca when Amaranta is distracted."],
      ["rivalry/threat", "amaranta", "A vow to prevent the wedding", 4, "rows 17–21 · the engagement and the wake",
        "Amaranta tells Pietro she will prevent the marriage. She has already confessed her love to him at the wake for Melquíades."],
      ["rivalry/marriage", "eldest", "The returning son", 5, "rows 20–31 · the unexpected wedding",
        "José Arcadio marries Rebeca. The priest publicly distinguishes them from brother and sister. Úrsula excludes both of them from the family home."],
      ["rivalry/refusal", "amaranta", "His second proposal", 6, "rows 8–11 · the album of postcards",
        "When Pietro finally asks her to marry him, Amaranta refuses him. After his death she burns her hand and wears a black bandage."],
      ["rivalry/niece", "beauty", "An inheritance refused", 11, "row 37 · passing the shuttered house",
        "Amaranta tells her niece stories intended to keep the grievance alive after her own death. Remedios la bella takes no interest in inheriting the quarrel."],
    ]);
  trail("The names in the notebook", "#425c7d",
    "Úrsula records baptisms. Amaranta adds addresses and later crosses names out. The mark that distinguishes the brothers becomes the means of finding them.", [
      ["ash/father", "colonel", "A summary written in advance", 6, "row 1 · the tally of campaigns",
        "The summary announces seventeen sons by seventeen women before the account of their visits unfolds. Their half-brother Aureliano José has already been baptised."],
      ["ash/ledger", "ursula", "Seventeen mothers", 8, "rows 17–19 · the wind-up dancer",
        "As the boys arrive for baptism Úrsula records their birthplaces and dates, and the names and addresses of their mothers. Each has his mother’s surname."],
      ["ash/reunion", "seventeen", "One gathering", 11, "row 29 · the jubilee and Ash Wednesday",
        "The men converge on Macondo. The colonel gives each one a fish of gold. All seventeen leave church marked with a cross they cannot wash off."],
      ["ash/triste", "triste", "The first to settle", 11, "rows 29–37 · looking for a house",
        "The brother who stays needs a home for his mother and sister. The search brings Rebeca back to the attention of the family that has forgotten her."],
      ["ash/centeno", "centeno", "A second brother", [11, 12], "11, rows 39–41 and 12, row 27 · the ice works",
        "Centeno thinks the business his own when Triste is late returning. Neither brother will inherit it from the other. Both die in the attacks on the marked men."],
      ["ash/list", "amaranta", "Addresses turn into losses", [11, 12], "11, row 29 and 12, row 27 · the telegrams",
        "Amaranta had added their current addresses to the notebook. After the deaths of Triste, Centeno, Serrador and Arcaya, more news comes from the coast. One name remains."],
      ["ash/refuge", "amador", "The last appeal", 18, "row 27 · the strangers at the door",
        "Amador expects shelter with his family. Fernanda’s son and grandson know neither his face nor the meaning of his cross. Two policemen recognise him."],
    ]);
  trail("Petra and the two households", "#945052",
    "The bracelet game has a consequence outside the family. A lifelong feud over which house can claim Aureliano Segundo ends with one woman feeding the other.", [
      ["houses/bracelets", "amaranta", "A precaution defeated", 10, "row 3 · clothes marked with initials",
        "At baptism she gives the twins bracelets and dresses them in different colours. Once they are at school the boys exchange the very things that distinguish them."],
      ["houses/cocks", "survivor", "The cockfighter", 10, "rows 17–19 · Pilar’s yard",
        "Pilar lets her grandson keep his fighting cocks at her house after Úrsula refuses. At this stage he and his twin are still sufficiently alike to fool Petra."],
      ["houses/raffle", "petra", "An accordion as the prize", 10, "rows 17–25 · the raffle tickets",
        "Petra thinks she is seeing one man. Aureliano Segundo works out that she is seeing two, and lets her continue to mistake him for his brother."],
      ["houses/partner", "grandfather", "The lasting partnership", [10, 16, 17], "the cattle, the flood and the Tuesday drawings",
        "He credits Petra with the astonishing fertility of the stock. When the animals drown he and Petra learn how to keep both households fed with the proceeds of raffles."],
      ["houses/shoes", "fernanda", "At the door", 17, "rows 34–36 · the shoes wrapped in newspaper",
        "Her husband keeps his promise to come back and die beside her. Fernanda refuses to let Petra pass the door even to bring him the shoes he wanted for his burial."],
      ["houses/basket", "petra", "Food every Wednesday", 18, "row 5 · the supposed debt",
        "Petra arranges for a weekly basket to arrive anonymously. She first means to humble her rival. Eventually she goes hungry herself so Fernanda can eat."],
    ]);
  trail("Two paths to the last child", "#175c58",
    "Begin with the two names at Meme’s baptism. Trace her son’s ancestry, then his partner’s. Each path reaches the same couple at a different generation.", [
      ["last/mother-name", "renata", "The name Fernanda wants", 11, "row 22 · the naming dispute",
        "Fernanda wants her mother’s name for the baby girl. Úrsula wants Remedios. Aureliano Segundo mediates between them."],
      ["last/meme", "meme", "One daughter, three names", [11, 15], "11, row 22 and 15, rows 5–7 · the novitiate",
        "The compromise is Renata Remedios. Her relatives and neighbours call her Meme. At the convent the novice who takes her away uses Fernanda’s choice, Renata."],
      ["last/mauricio", "mauricio", "A father shut out", [14, 20], "14, row 31 and 20, row 34 · the bathroom roof",
        "The guard’s bullet ends his visits. Fernanda offers a story of chicken theft. The child will eventually read of his conception amid the yellow butterflies."],
      ["last/grandmother", "fernanda", "The basket story", 15, "rows 1 and 11–15 · the nun delivers the baby",
        "The boy already bears the name of his grandfather. Fernanda hides him in the workshop. She explains away his arrival with a story that persists after her death."],
      ["last/register", "babilonia", "A generation out of place", 20, "rows 11–14 · the rectory",
        "Aureliano fears he is his lover’s brother. The parish records eliminate an alternative he briefly entertains, that he belongs among the colonel’s seventeen sons."],
      ["last/husband", "gaston", "A husband overseas", [19, 20], "19, rows 1–6 and 20, rows 8–10 · the two returns",
        "Gastón comes to Macondo as a newlywed. When he proposes to come back from Brussels, Amaranta Úrsula writes about Aureliano. Gastón wishes them happiness. Months later he asks for his bicycle."],
      ["last/aunt", "aunt", "The shorter path", 20, "rows 24–28 and 34 · the birth and recognition",
        "The child’s mother is Meme’s sister. That makes her the aunt of the child’s father. He learns the relationship only after her death."],
      ["last/tail", "last", "The old warning", [2, 20], "2, row 2 and 20, rows 25–32 · the family precedent",
        "A cousin of the founders had a pig’s tail. The parents who find the same feature on their son do not know the story. The child’s fate gives his father the key to the pages."],
    ]);

  const word = (x, y, text, size = 20, italic = true) => ({ at: [x, y], text, size, italic });
  const vignettes = [
    { name: "The surviving account", ...cite([7, 15, 17], "the twins and their pupil", "One brother speaks, the other recognises his words."),
      marks: [word(700, 46, "The Buendías · Seven generations", 34, false)] },
    { name: "The ash crosses", ...cite([11, 12], "the church and the notebook", "The five men on the dotted line are brothers. Their names survive in the account of the attacks."),
      marks: [word(664, 427, "Five of the seventeen · The ash crosses", 22, false)] },
    { name: "The two names", ...cite(10, "Úrsula’s suspicion", "Boys exchange their bracelets. Nobody settles whether the swap lasted."),
      marks: [word(1231, 498, "Which twin was which?", 22, false), word(1231, 523, "Úrsula still wonders.")] },
    { name: "The great-uncle’s story", ...cite(17, "Melquíades’s room", "The dotted path leads from the station survivor to the pupil."),
      marks: [
        { path: "M522 730L539 738L522 746L526 738Z", fill: "trim" },
        word(201, 627, "A great-uncle’s voice", 29, false), word(201, 664, "The dots trace his account"),
        word(201, 694, "of the massacre at the station."),
        word(375, 856, "A grandson learns to read", 27, false), word(375, 891, "His grandfather hears his twin in him."),
      ] },
    { name: "The final reading", ...cite(20, "the last lines", "The child’s mother and father are aunt and nephew."),
      marks: [word(1212, 778, "Aunt and nephew", 23, false), word(1212, 815, "The last child has"), word(1212, 844, "two paths back to"), word(1212, 873, "the same couple.")] },
  ];
  Object.assign(sheet.geography, { nodes, edges, unions, vignettes, houses: [
    { id: "family", name: "The Buendía family", color: "#87432c" },
    { id: "letter", name: "Rebeca’s letter", color: "#a66a2b" },
    { id: "moscote", name: "The Moscotes", color: "#605486" },
    { id: "ash", name: "The marked sons", color: "#425c7d" },
    { id: "carpio", name: "Fernanda’s family", color: "#945052" },
    { id: "lesson", name: "Teacher and pupil", color: "#175c58" },
  ] });
  return sheet;
}

// Macondo has no real-world coordinates. The square must be visited
// twice and the first leg must be broken even though the railway runs on.
function macondo() {
  const { sheet, book, cite } = view("-macondo", "Back to Macondo",
    "José Arcadio Segundo sees the station square crowded with people. When he crosses it again there is no trace of the killing. Follow him home to Melquíades’s room, then follow his pupil back into town. The streets below the station hold earlier returns, from the first ice to the rescue at the cemetery wall.",
    "Read the routes as sequences of scenes. Years can pass between stops. The rail line, streets and enlarged house bring different periods together. The river marks the early bank. The company moves its bed in chapter 12. The survivor never learns where he jumped. Arrows show the train and his return in opposite directions. Row counts start after each Spanish chapter heading.",
    { chart: "land", survey: true, climate: "none", allEstimated: true, cartouche: [222, 76] });
  const ink = "#243e43", rust = "#963f2b", teal = "#1f6560", sand = "#ebd5a6", wood = "#936538";
  const a = {
    square: [539, 286], car: [1045, 110], ditch: [1254, 227], kitchens: [1031, 287], gavilan: [283, 286],
    fence: [146, 847], kitchen: [381, 847], room: [799, 847], workshop: [1180, 847],
    jump: [1220, 136], lane: [1254, 287], corner: [800, 287], crossing: [800, 276],
    turn: [384, 277], path: [54, 606], yard: [243, 847], threshold: [561, 847],
    railWest: [419, 170], platform: [539, 170], railEast: [1345, 170], compound: [752, 145], singers: [116, 286],
    tent: [121, 410], rental: [249, 410], wall: [388, 410], school: [539, 410], church: [688, 410],
    parish: [798, 410], ice: [925, 410], petra: [1054, 410], garage: [1190, 410], river: [1313, 411],
    catarino: [113, 514], cinema: [243, 514], plaza: [382, 514], rebeca: [509, 514], turks: [661, 514],
    pharmacy: [813, 514], shop: [942, 514], oro: [1082, 514], bar: [1222, 514],
    garden: [155, 633], tree: [319, 633], bath: [453, 633], corridor: [592, 633], front: [748, 633],
    table: [907, 633], meme: [1047, 633], fernanda: [1181, 633], lab: [1301, 633],
    west: [54, 286], bend: [54, 783], railFork: [808, 170], gate: [808, 145],
    schoolLane: [589, 410], houseLane: [589, 565], bookLane: [942, 477], riverLane: [1314, 477],
    turksBend: [748, 514], doorLane: [748, 541], frontBend: [722, 568], pantry: [505, 686],
    roomDoor: [561, 690], window: [1017, 690], cornerPost: [1017, 847],
  };
  const places = {
    square: "Station square", car: "Freight car", ditch: "Ditch", kitchens: "The kitchens", gavilan: "Gavilán’s house",
    fence: "Patio fence", kitchen: "Family kitchen", room: "Melquíades’s room", workshop: "Old workshop",
    compound: "Company town", singers: "Singers’ lane", platform: "Station", tent: "Fair tents",
    rental: "Rented house", wall: "Cemetery wall", school: "School barracks", church: "Church", parish: "Rectory",
    ice: "Ice works", petra: "Petra’s house", garage: "Company garage", river: "Riverbank",
    catarino: "Catarino’s", cinema: "Cinema", plaza: "Town square", rebeca: "Rebeca’s house", turks: "Calle de los Turcos",
    pharmacy: "Old pharmacy", shop: "Catalan bookshop", oro: "El Niño de Oro", bar: "Last saloon",
    garden: "Garden path", tree: "Chestnut", bath: "Bath", corridor: "Begonia corridor", front: "Street door",
    table: "Dining table", meme: "Meme’s room", fernanda: "Fernanda’s room", lab: "Laboratory",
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
    visit("survivor/gate", "compound", "Two guards", 15, "row 38 · the wire enclosure",
      "At the entrance to the company town the local police are still at their posts. Neither moves in the rain."),
    visit("survivor/psalms", "singers", "Saturday psalms", 15, "row 38 · the lane on the outskirts",
      "He hears the Antillean community singing in chorus. The first bell for Mass has already sounded."),
    visit("survivor/fence", "fence", "Over the fence", 15, "home in the rain",
      "Back home, he climbs over the patio fence and makes for the kitchen."),
    visit("survivor/kitchen", "kitchen", "His mother helps", 15, "the kitchen entrance",
      "Santa Sofía de la Piedad tells her son to keep out of Fernanda’s sight."),
    visit("survivor/room", "room", "Melquíades’s cot", 15, "his mother settles him in the room",
      "Santa Sofía puts the cot in order and later passes food through the window. His twin visits but disbelieves his account.", "decree"),
  ]);
  route("Aureliano Babilonia", teal, "Chapters 15 and 17 · The study and the dinner table. The baby whom Fernanda hides becomes the boy who listens at the door.", [
    visit("pupil/hidden", "workshop", "The hidden baby", 15, "opening, the colonel’s former workshop",
      "Fernanda conceals Meme’s son here. She tells Santa Sofía that she found him in a basket.", "workshop"),
    visit("pupil/lesson", "room", "He learns to read", 17, "the door Úrsula has opened",
      "Aureliano peers in through the half-open door. He grows close to José Arcadio Segundo, learns to read and comes to repeat the account of the strike.", "pupil"),
    visit("pupil/table", "table", "The unheard lesson", 17, "row 28 · a lament for the banana company",
      "When someone at dinner blames the decline on the company’s departure, the boy blames the company itself. Fernanda orders him to stop. His grandfather recognises the account.", "recognition"),
    visit("pupil/alphabet", "room", "Two alphabets agree", 17, "row 28 · the chart in the English encyclopedia",
      "José Arcadio Segundo has sorted the mysterious characters into an alphabet. The boy brings in a chart he remembers from the encyclopedia and they compare the two."),
  ]);
  route("José Arcadio Buendía", wood, "Chapters 1–4 · Start with the founding recalled in chapter 2. A riverbank, a laboratory and a travelling exhibition give the father three different ways to imagine a future for his children.", [
    visit("founder/river", "river", "A name heard in sleep", 2, "row 16 · the dream by the stony river",
      "The expedition has failed to find the sea. After a dream of houses with mirrored walls, José Arcadio Buendía calls for a clearing beside the water. He remembers the town’s name."),
    visit("founder/glass", "lab", "A room at the back", 1, "rows 2–5 · the astrolabe and the alchemy equipment",
      "He shuts himself away with navigational instruments, then gathers the men to explain the round earth. Melquíades rewards him with the equipment for an alchemy laboratory."),
    visit("founder/armour", "river", "A landmark in the stones", 1, "rows 1 and 17–20 · the search for a northern route",
      "The party follows the bank to the spot where the magnets turned up armour. Beyond it they enter the forest and find a stranded galleon. The journey beyond town lies off this sheet."),
    visit("founder/unpack", "lab", "The move abandoned", 1, "rows 20–30 · packing the equipment",
      "Úrsula has already persuaded the other wives to resist moving the village. The boys help their father unpack. Maps begin to cover the walls."),
    visit("founder/ice", "tent", "Cold that burns", 1, "rows 31–36 · the chest in the tent",
      "A different troupe has arrived. The father pays to take both boys inside, then pays again for them to touch the ice. Only Aureliano ventures to try."),
    visit("founder/basket", "lab", "The moving basket", 2, "row 42 · while Úrsula searches for her eldest",
      "Father and son return to the furnace. They see water boil without a fire and Amaranta’s basket move around the room. Her father ties it to the table."),
    visit("founder/monday", "workshop", "A question for his son", 4, "row 40 · Tuesday through Thursday",
      "He keeps going to Aureliano with the same objection to the calendar. The air, walls and plants have given him no reason to think Monday has ended."),
    visit("founder/tree", "tree", "The wreckage on Friday", 4, "row 41 · the bar of the door",
      "He destroys the alchemy equipment, the camera and the goldsmith’s workshop. Twenty men drag him to the chestnut. Úrsula returns to find him tied to its trunk."),
  ]);
  route("Melquíades", ink, "Chapters 1–4 · The man who brings instruments to the house leaves it a manuscript. Arcadio hears a passage he cannot read.", [
    visit("scribe/tent", "tent", "The annual visitors", 1, "rows 1 and 10 · the magnets and the new teeth",
      "At the March visits Melquíades can send ironware skidding after him. Later, the village crowds into the tent to see how he can put on and take off his youth."),
    visit("scribe/alchemy", "lab", "Instructions for gold", 1, "rows 4–9 · setting up the equipment",
      "Melquíades helps with the installation and supplies instructions. The founder hazards Úrsula’s savings on a recipe intended to multiply gold."),
    visit("scribe/memory", "workshop", "Two trades share a bench", 3, "rows 14–17 · return after the loss of memory",
      "The labels Aureliano devised have spread through town. Melquíades brings a remedy for forgetting and sets up as a photographer. Aureliano works in silver alongside him."),
    visit("scribe/room", "room", "The new room", 4, "row 19 · the house enlarged",
      "Úrsula gives him a quiet room beside the workshop. She puts his books, brittle papers and the glass with his false teeth on the shelf by the light."),
    visit("scribe/voice", "workshop", "The first listener", 4, "row 19 · Arcadio helps with the silver",
      "Melquíades carries his parchments here to write. He reads to Arcadio, who hears a kind of chant and can make nothing of it. The subject emerges only in the last chapter."),
    visit("scribe/bath", "river", "A Thursday bath", 4, "row 19 · the wrong approach to the water",
      "Arcadio has been taking him to swim every Thursday. Once he enters by the wrong way. His body turns up downstream the next morning."),
    visit("scribe/grave", "wall", "The first burial", 4, "row 19 · after three days of mercury vapours",
      "The founder finally permits burial. The townspeople choose land for a cemetery and put the grave at its centre. The wall will later face a firing squad."),
  ]);
  route("José Arcadio", "#773954", "Chapters 2, 5 and 7 · The eldest son comes back from sea. Watch the change of address after he saves his brother. The two houses he shares with Rebeca matter to two different deaths.", [
    visit("eldest/fair", "tent", "The flying carpet", 2, "rows 32–38 · his last evening at the fair",
      "He goes to the fair and follows a young woman to her tent. By the time Úrsula begins the search, the camp has been dismantled."),
    visit("eldest/door", "front", "The house shakes", 5, "row 20 · two in the afternoon",
      "The entire household feels the shock as a tattooed man pushes the door open. He passes through both sitting rooms, carrying his worn saddlebags."),
    visit("eldest/sewing", "corridor", "Needles in midair", 5, "row 20 · Amaranta’s sewing table",
      "He drops his bags on the table in the begonia corridor. Without stopping for a reply he greets Rebeca and then his brother."),
    visit("eldest/kitchen", "kitchen", "A son recognised", 5, "row 20 · Úrsula looks into his eyes",
      "He stops at last. Úrsula throws her arms around him. He needs her help even to pay the hire of his horse."),
    visit("eldest/bet", "catarino", "A test of strength", 5, "row 20 · after three days of sleep",
      "Catarino stakes twelve pesos on his counter. José Arcadio lifts it over his head and carries it out into the street."),
    visit("eldest/home", "rental", "Across from the cemetery", 5, "row 31 · after the wedding",
      "Úrsula bars the newlyweds from her house. José Arcadio and Rebeca rent a place facing the cemetery. A hammock is all the furniture they have."),
    visit("eldest/gun", "wall", "Six soldiers", 7, "rows 30–33 · the window at dawn",
      "Rebeca is the first to see the colonel against the wall. Her husband crosses the street with his gun ready. The captain raises his hands."),
    visit("eldest/plaza", "rebeca", "The house Arcadio built", 7, "row 38 · a year after the escape",
      "The couple move to the corner of the town square. One afternoon he returns early from hunting. A shot rings out as he closes the bedroom door."),
  ]);
  route("Arcadio", "#70423b", "Chapters 4–6 · The apprentice who listened to Melquíades becomes a commander. The school where he taught supplies both his army and his courtroom.", [
    visit("arcadio/silver", "workshop", "A boy helps his uncle", 4, "row 19 · the instruction about mercury",
      "Working with Aureliano brings Arcadio close enough to Melquíades to hear his instructions for what to do after death. Arcadio passes them on to his grandfather."),
    visit("arcadio/river", "river", "A weekly escort", 4, "row 19 · Thursday mornings",
      "He takes Melquíades out to bathe. For a long time the old man seems to have an uncanny instinct for the safe places."),
    visit("arcadio/trumpet", "catarino", "A flourish of the trumpet", 6, "row 3 · the new commander enters",
      "The musicians’ greeting makes the customers laugh. Arcadio orders the trumpeter shot and puts the men who protest in the school stocks."),
    visit("arcadio/post", "school", "Úrsula intervenes", 6, "rows 3–5 · the post in the barracks yard",
      "Arcadio is about to give the order to shoot Apolinar Moscote when Úrsula lashes him with a whip. She unties Moscote and releases the prisoners."),
    visit("arcadio/retreat", "front", "A pair of old pistols", 6, "rows 26–29 · retreat from the barricades",
      "As the defence collapses, he brings Amaranta back to Úrsula at the door. The pistols fail him. Úrsula tries to pull him inside."),
    visit("arcadio/trial", "school", "Back in the classroom", 6, "row 32 · the court martial",
      "In the shattered school he answers the charges by taking responsibility for the deaths of his men. The fear he expected has left him."),
    visit("arcadio/wall", "wall", "Names for his children", 6, "rows 32–35 · the last request",
      "He leaves instructions about the names of his daughter and the child he expects. The soldiers shoot him here. The colonel’s ordeal at the same wall comes later."),
  ]);
  route("Colonel Aureliano Buendía", "#465d84", "Chapters 1–13 · The opening sentence joins two places many years apart. Follow the colonel’s returns to town on either side of the wars.", [
    visit("colonel/ice", "tent", "A child’s hand", 1, "rows 32–36 · ice inside the chest",
      "José Arcadio hangs back. Aureliano touches the ice and snatches his hand away. At the wall he will see himself walking into the tent again."),
    visit("colonel/fish", "workshop", "Remedios at the door", 4, "rows 5–9 · a gold fish",
      "Amparo warns her sister away from the work in progress. Aureliano offers Remedios the little fish and frightens her into leaving."),
    visit("colonel/garrison", "school", "Taking the garrison", 5, "rows 44–49 · the midnight operation",
      "The occupying troops made the school their headquarters. Aureliano and his young men seize the soldiers’ weapons. By morning he has taken the title of colonel."),
    visit("colonel/wall", "wall", "He sees the ice", 7, "rows 30–33 · Tuesday at five",
      "Brought back to town a prisoner, the colonel faces the squad. He closes his eyes and sees the tent. The shout he takes for the order to fire brings his brother into view."),
    visit("colonel/moncada", "school", "An enemy and a friend", 8, "rows 44–57 · the verdict against the colonel’s friend",
      "The school serves as a barracks again. The colonel visits the condemned general and receives his personal effects. The colonel has ordered that the execution take place in the yard."),
    visit("colonel/bury", "workshop", "Before Neerlandia", 9, "row 55 · disposing of his belongings",
      "He clears the workshop of personal objects and buries his weapons in the patio. Úrsula intervenes when he reaches for the portrait of Remedios."),
    visit("colonel/circus", "front", "A change of routine", 13, "rows 46–48 · the sound of a band",
      "He has put off going to the patio until he finishes another gold fish. At the sound of the circus, he joins the others at the street door."),
    visit("colonel/tree", "tree", "The last pause", 13, "row 48 · the circus passes",
      "He goes to the tree thinking about what he has just seen. His forehead comes to rest against the trunk. The family learns of his death the next day."),
  ]);
  route("Úrsula follows the blood", rust, "Chapter 7 · Blood from the house on the square reaches Úrsula in the kitchen. She takes its turns in reverse, still in her baking apron.", [
    visit("blood/bread", "kitchen", "Thirty-six eggs", 7, "rows 38–40 · preparing to bake",
      "A thread of blood appears as she is about to crack the eggs for bread. She follows it back through the pantry."),
    visit("blood/arithmetic", "corridor", "An arithmetic lesson", 7, "rows 38 and 40 · under Amaranta’s chair",
      "The thread slipped unseen beneath the chair. When Úrsula passes through, Aureliano José is reciting his sums."),
    visit("blood/table", "table", "A wide curve", 7, "rows 38 and 40 · the dining room",
      "She crosses the dining room, reversing the course of the thread as it went around the table, and goes on through both sitting rooms."),
    visit("blood/door", "front", "The way out", 7, "rows 38 and 40 · the sitting rooms",
      "The blood got under the shut door and kept close to the walls, sparing the rugs. Úrsula continues straight down the street."),
    visit("blood/turns", "turks", "Right, then left", 7, "row 40 · the route back to the shops",
      "Two turns bring her to the street of merchants. She is still wearing her house slippers."),
    visit("blood/plaza", "plaza", "The public square", 7, "row 40 · the approach to the house",
      "The line takes her out onto the square and across a threshold she has never crossed before."),
    visit("blood/ear", "rebeca", "The source", 7, "row 40 · the bedroom door",
      "She finds her eldest son face down. The blood has stopped flowing from his right ear. No one can find the weapon or explain the death."),
  ]);
  route("Aureliano Triste", "#145d73", "Chapters 11–12 · The son who stays turns his grandfather’s dream of ice into an industry. On this route the railway arrives before the station building.", [
    visit("triste/jubilee", "workshop", "Seventeen visitors", 11, "rows 26–29 · Úrsula calls the colonel",
      "The colonel unbars the door to find his sons from all over the coast. Of the seventeen only Triste accepts the first invitation to stay in Macondo."),
    visit("triste/ashes", "church", "Marks that last", 11, "row 29 · Ash Wednesday",
      "Amaranta takes the brothers to church. Even pumice and lye fail to remove their crosses. On their next visit the brothers still bear the marks."),
    visit("triste/factory", "ice", "Ice on the outskirts", 11, "row 29 · after his brothers leave",
      "With the mark still on his forehead, Triste sets up the ice factory his grandfather imagined."),
    visit("triste/tenant", "rebeca", "An armed occupant", 11, "rows 30–36 · the supposedly vacant house",
      "Searching for a house for his family, Triste forces a door on the square. Rebeca is still inside and points a pistol at him."),
    visit("triste/report", "table", "The news at supper", 11, "row 37 · the family hears about Rebeca",
      "Úrsula is appalled that she has forgotten Rebeca. Amaranta, whose quarrel with her has never ended, has kept her in mind all along."),
    visit("triste/centeno", "ice", "A brother joins him", 11, "rows 38–40 · the second visit",
      "Centeno raises output beyond what the town can buy. Triste wants to reach customers in the other towns of the swamp."),
    visit("triste/plan", "table", "A sketch of a railway", 11, "row 41 · the drawing on the table",
      "Úrsula recognises a family likeness between the sketch and the founder’s plan for a solar weapon. Aureliano Segundo provides the money."),
    visit("triste/train", "platform", "Eight months late", [11, 12], "11, rows 41–43 and 12, row 1 · the first locomotive",
      "A woman washing clothes at the river brings the alarm. Triste waves from the flower-decked train. Regular Wednesday service and a wooden ticket office follow."),
  ]);
  route("Meme", "#804683", "Chapters 14–15 · Follow Renata Remedios from the company garage to the railway. The butterflies that give away Mauricio’s visits go on travelling with her.", [
    visit("meme/garage", "garage", "The motorcars", 14, "rows 20–23 · an excuse for visiting",
      "Meme asks to see the latest models. The apprentice mechanic sees through the excuse. She leaves without looking at the cars."),
    visit("meme/cinema", "cinema", "A betrayed alibi", 14, "row 17 · the rockets give her father away",
      "She has told Fernanda she will be with her father. Hearing his party in the direction of Petra’s house, Fernanda goes to the cinema and finds her daughter with Mauricio."),
    visit("meme/street", "turks", "A public return", 14, "row 17 · the walk from the cinema",
      "Fernanda marches her daughter through the noisy shopping street in full view of the town."),
    visit("meme/lock", "meme", "A locked door", 14, "rows 17 and 31 · after the cinema",
      "Fernanda locks Meme in her room. The nights fill with yellow butterflies. Finding them massed here, Fernanda connects them with her daughter’s change of bathing hour."),
    visit("meme/bath", "bath", "The guard in the yard", 14, "row 31 · the roof tiles",
      "Mauricio lifts the tiles to come in while Meme waits for him. A guard posted on the pretext of chicken theft shoots him. He survives with a spinal injury."),
    visit("meme/train", "platform", "Into silence", 15, "rows 2–7 · the morning departure and the convent",
      "Meme boards the train without a word. At the swamp terminus mother and daughter change to a carriage, then take a riverboat and ride through the mountains to Fernanda’s former convent."),
  ]);
  route("Aureliano Segundo", "#425d32", "Chapters 10–17 · The other twin moves between two households. During the rain the animals die. Afterwards a raffle helps to pay for his daughter’s journey.", [
    visit("twin/study", "room", "The earlier reader", 10, "rows 4–9 · the room opened to a child",
      "He persuades Úrsula to give him the key. He reads the old stories and encounters Melquíades there. Úrsula cannot see his visitor."),
    visit("twin/gold", "workshop", "Three weeks of gold", 10, "row 25 · the reopened workshop",
      "Hoping for a trade to support Petra, he tries making gold fish with the colonel. The scales take more patience than he has."),
    visit("twin/rabbits", "petra", "A yard full of rabbits", 10, "rows 25–27 · the racket before dawn",
      "The rabbits for Petra’s raffles multiply until they cover the ground. She exchanges them for a cow. The extraordinary births continue."),
    visit("twin/rail", "platform", "A walking party", 13, "row 22 · the eleven o’clock train",
      "He collects cases of champagne and brandy. On the return from the station he sweeps passers-by into his impromptu celebration."),
    visit("twin/rain", "corridor", "A grandson appears", 16, "row 1 · the rain and the illustrated encyclopedia",
      "He glimpses the little boy Fernanda has kept hidden. Marooned at home, he begins to show both children the pictures in the English encyclopedia."),
    visit("twin/loss", "petra", "Waist-deep water", 16, "row 7 · the livestock in the flood",
      "Under a sheet of oilcloth he makes his way back to Petra. She has been clearing away dead animals for weeks."),
    visit("twin/dig", "garden", "The hunt for the gold", 16, "row 20 · trenches and the cracked gallery",
      "He has the yards dug up for supposed drainage, then turns to the garden and digs so close to the foundations that a crack opens in the house."),
    visit("twin/draw", "petra", "The weekly crowd", 17, "rows 9–10 and 30 · the raffles",
      "A child draws a number in Petra’s patio on Tuesday nights. An exceptional raffle brings in money for Amaranta Úrsula’s education."),
    visit("twin/farewell", "platform", "A window that sticks", 17, "row 31 · the journey to Brussels",
      "He walks alongside the carriage supporting Fernanda. Their daughter tries in vain to open the window to hear her mother’s last instructions."),
    visit("twin/bed", "fernanda", "A promise kept", 17, "row 34 · 9 August",
      "He brings his trunks and accordion back from Petra’s house. He dies in Fernanda’s bed at the same instant his twin falls across the parchments.", "bed"),
  ]);
  route("Aureliano in the ruins", teal, "Chapters 18–20 · With the study door open, the pupil tests what his great-uncle told him against the remains of the company and the records of the parish.", [
    visit("ruins/primer", "room", "Directions for a primer", 18, "rows 1–3 · Melquíades names the alley",
      "An apparition tells Aureliano where to find a Sanskrit primer. Santa Sofía commits the directions to memory. She sells a gold fish to pay for the book."),
    visit("ruins/books", "shop", "Eleven blocks", 18, "row 17 · after Fernanda’s death",
      "On his own first trip to the shop he walks eleven blocks to an alley ending at the river. The Catalan gives him the five books he has found and returns his gold fish.", "books"),
    visit("ruins/amador", "front", "A cross unrecognised", 18, "row 27 · knocking before dawn",
      "Aureliano and José Arcadio turn away a desperate old man. Two policemen emerge from the almond trees and shoot Aureliano Amador, the last survivor of the marked brothers."),
    visit("ruins/phone", "compound", "A call in English", 19, "row 11 · the dry pool and the ringing telephone",
      "The swimming pool is full of shoes. In a wrecked house a phone rings. Aureliano answers that the strike is over, three thousand dead were thrown into the sea and the company has gone.", "telephone"),
    visit("ruins/almonds", "plaza", "Under the almonds", 19, "row 12 · Nigromanta’s whistles",
      "After the death of the old man who remembered the colonel, Aureliano still meets the man’s great-granddaughter Nigromanta beneath the trees in the square."),
    visit("ruins/friends", "shop", "Four young men", 19, "rows 14–17 · the argument in the bookshop",
      "Here he meets the circle that includes Gabriel. Later Gabriel alone takes his talk of the colonel seriously. Others dismiss even the existence of the company.", "gabriel"),
    visit("ruins/pilar", "oro", "Pilar listens", 19, "rows 26–31 · the animals and the rocking chair",
      "At El Niño de Oro the elderly Pilar Ternera recognises in him the young man the colonel once was. Aureliano tells her whom he loves."),
    visit("ruins/basket", "corridor", "A doubtful family story", 20, "row 11 · afternoons during the pregnancy",
      "Amaranta Úrsula remembers her mother’s story of a floating basket. The two suspect they may be siblings. Neither knows who his mother was."),
    visit("ruins/records", "parish", "Four volumes", 20, "rows 12–20 · the baptismal registers",
      "The dates rule out a place among the seventeen. When Aureliano brings up the wars and the massacre, the priest questions whether even the two of them exist.", "register"),
  ]);
  route("The last night in Macondo", "#624472", "Chapter 20 · After Amaranta Úrsula dies, Aureliano goes looking for the people who could help. The last journey ends where the boy first learned to read.", [
    visit("last/birth", "table", "Aureliano or Rodrigo", 20, "rows 24–28 · the midwife at the table",
      "The child is born on the dining table. His mother wants Rodrigo and his father insists on Aureliano. They discover the tail. A day later the bleeding takes Amaranta Úrsula’s life."),
    visit("last/mercedes", "pharmacy", "The carpenter’s shop", 20, "row 29 · the first door",
      "He leaves the baby in the basket and goes to the pharmacy. A woman with a lamp insists the site has always been a carpentry shop and she has never known Mercedes."),
    visit("last/door", "shop", "No bookseller", 20, "rows 2 and 29 · forehead against the door",
      "The Catalan has sold up and gone home. At the door of the old shop Aureliano gives way to grief."),
    visit("last/mortar", "oro", "No Pilar", 20, "rows 1 and 29 · the sealed walls",
      "He pounds the walls calling for Pilar. Her companions buried her in her chair beneath the dance floor and sealed the building."),
    visit("last/saloon", "bar", "Two bottles", 20, "row 29 · the last open saloon",
      "He and the bartender take turns buying aguardiente. Each tells the other about his loss, and for a moment Aureliano thinks the pain has gone."),
    visit("last/square", "plaza", "A shout before dawn", 20, "rows 29–31 · the empty square",
      "Alone again he shouts for his lost friends. Nigromanta rescues him and takes him to her room. Only then does he remember his son."),
    visit("last/search", "table", "What is left on the table", 20, "row 32 · the open bedroom and the dining room",
      "Back home he finds the basket empty. He crosses the corridor to the dining room. The scissors, thread and remains of the birth suggest to him that the midwife came back."),
    visit("last/ants", "garden", "The stone path", 20, "row 32 · the view from the rocking chair",
      "From the chair he sees ants carrying the remains of the last child down the garden path. Suddenly he understands how the manuscript joins the first of the family to the last."),
    visit("last/read", "room", "The wind reaches the reader", 20, "rows 33–34 · the final decipherment",
      "The pages are intact amid weeds and pools. He learns who his parents were and that Amaranta Úrsula was his aunt. As Macondo comes apart in the wind he reads his own act of reading.", "wind"),
  ]);
  // The town is a survey of episodes. Long gaps in time are explained
  // on the visits. Leave out the journey onto the freight car entirely.
  const leg = (from, to, ...via) => ({ from: places[from], to: places[to], mode: "land",
    via: via.map(key => typeof key === "string" ? a[key] : key) });
  const gap = (from, to, why) => ({ from: places[from], to: places[to], directed: true, break: why });
  const passages = [
    gap("square", "car", "Chapter 15 cuts from his collapse to his awakening on a moving train."),
    { ...leg("car", "ditch", "jump"), directed: true }, leg("ditch", "kitchens", "lane"), leg("kitchens", "square", "corner", "crossing"),
    leg("square", "gavilan", "turn"), leg("gavilan", "compound", [373, 205], [715, 205]),
    leg("compound", "singers", [677, 180], [383, 185], [183, 228]), leg("singers", "fence", "west", "path", "bend"),
    leg("fence", "kitchen", "yard"), leg("kitchen", "room", "threshold"),
    gap("workshop", "room", "Chapters 15–17 pass from the infant’s confinement to the boy at the open door."),
    { ...leg("workshop", "room", "cornerPost"), names: ["Melquíades"], directed: true },
    leg("room", "table", "window", [1017, 650]),
    leg("river", "lab", "riverLane", [1343, 564]), leg("lab", "tent", [1279, 567], [185, 567], [182, 434]),
    leg("lab", "workshop", [1289, 690], [1346, 814]), leg("workshop", "tree", "cornerPost", "window", "pantry", [318, 684]),
    { ...leg("room", "workshop", "cornerPost"), directed: true }, leg("workshop", "river", [1349, 847], [1360, 528]),
    leg("river", "wall", [1277, 350], [386, 350]),
    leg("tent", "front", [181, 418], [185, 565], "frontBend"), leg("front", "corridor", [684, 637]),
    leg("corridor", "kitchen", [588, 674], "pantry", [506, 814]),
    leg("kitchen", "catarino", [242, 807], [242, 691], [54, 677], [55, 511]),
    leg("catarino", "rental", [183, 505], [180, 421]), leg("rental", "wall", [312, 423]),
    leg("wall", "rebeca", [444, 421], [446, 505]), leg("river", "catarino", "riverLane", [112, 477]),
    leg("catarino", "school", [118, 462], [535, 462]), leg("school", "front", "schoolLane", "houseLane", "frontBend"),
    leg("school", "wall", [457, 423]), leg("tent", "workshop", [180, 424], [180, 565], [1208, 563], [1349, 847]),
    leg("workshop", "school", "cornerPost", "window", [740, 686], "frontBend", "houseLane", "schoolLane"),
    leg("workshop", "front", "cornerPost", "window", [765, 690]), leg("front", "tree", [731, 681], [317, 684]),
    leg("corridor", "table", [624, 674], [906, 677]), leg("table", "front", [878, 641]),
    leg("front", "turks", "frontBend", "doorLane", "turksBend"), leg("turks", "plaza", [611, 562], [380, 562]),
    leg("plaza", "rebeca", [453, 521]), leg("workshop", "church", "cornerPost", "window", [740, 687], "doorLane", [710, 421]),
    leg("church", "ice", [719, 451], [921, 451]), leg("ice", "rebeca", [917, 462], [509, 462]),
    leg("rebeca", "table", [509, 565], [905, 564]), leg("table", "ice", [899, 572], [873, 558], [865, 424]),
    leg("table", "platform", [904, 560], "houseLane", "schoolLane", [607, 332], [692, 194]),
    leg("garage", "cinema", [1179, 459], [247, 464]), leg("cinema", "turks", [322, 555], [568, 558]),
    leg("turks", "meme", "turksBend", "doorLane", [1048, 565]), leg("meme", "bath", [1012, 682], [460, 686]),
    leg("bath", "platform", [444, 562], [446, 351], [374, 197]),
    leg("workshop", "petra", "cornerPost", "window", [999, 421]),
    leg("petra", "platform", [1022, 353], [701, 352], [691, 189]),
    leg("platform", "corridor", [692, 194], [611, 341], "schoolLane", "houseLane"),
    leg("corridor", "petra", "houseLane", [994, 561], [996, 415]), leg("petra", "garden", [995, 420], [992, 560], [161, 564]),
    leg("platform", "fernanda", [693, 193], [681, 338], [1120, 349], [1127, 565], [1189, 566]),
    leg("room", "shop", "roomDoor", "houseLane", [939, 567]), leg("shop", "front", [936, 567], "frontBend"),
    leg("front", "compound", "frontBend", "houseLane", "schoolLane", [604, 341], [694, 198], "railFork", "gate"),
    leg("compound", "plaza", "gate", "railFork", [699, 198], [717, 341], [450, 337], [445, 511]),
    leg("plaza", "shop", [405, 559], [934, 559]), leg("shop", "oro", [993, 522]),
    leg("oro", "corridor", [1089, 571], "houseLane"), leg("corridor", "parish", "houseLane", "schoolLane", [622, 457], [784, 455]),
    leg("table", "pharmacy", [904, 570], [813, 563]), leg("pharmacy", "shop", [888, 522]),
    leg("oro", "bar", [1147, 524]), leg("bar", "plaza", [1211, 568], [381, 560]),
    leg("plaza", "table", [380, 562], [907, 563]), leg("table", "garden", [882, 687], [164, 681]),
    leg("garden", "room", [161, 680], "roomDoor", "threshold"),
  ];
  const bar = (x, y, w, h, tint, kind = "roof") => K.shape(K.box(x, y, w, h), kind, tint);
  const { house, tent, church } = require("../kit/buildings");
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
    F.crowd(sx, sy - 10, { w: 175, n: 19, rows: 2, scale: 1.65, tint: ink }),
    F.person(sx, sy - 29, { scale: 3.2, pose: "cheer", tint: rust }),
    F.person(sx + 3, sy - 78, { scale: 2, pose: "sit", flip: true, tint: teal }),
  );
  const ground = 843, roof = 710, screen = 1017, door = 561;
  const study = K.group(
    bar(249, roof, 1088, ground - roof, sand, "masonry"),
    bar(door, roof, screen - door, ground - roof, "#f7e8c9", "cutaway"),
    K.roof(249, roof, 1088, 38, { style: "hip", tint: teal, over: 13 }),
    bar(243, ground, 1100, 14, wood, "foundation"),
    [249, door, screen, 1327].map(x => bar(x, roof, 10, ground - roof, wood)),
    K.door(door + 25, ground - 105, 54, 105, { style: "flat", open: true }),
    K.window(937, 762, 52, 59, { style: "flat" }),
    F.hearth(335, ground, { scale: 4 }), F.person(446, ground, { scale: 5.8, dress: "gown", tint: rust, pose: "point" }),
    F.person(716, ground, { scale: 6.4, pose: "bow", tint: rust }),
    F.table(816, ground, { scale: 6, w: 23, laid: "papers" }),
    F.person(913, ground, { scale: 5.2, flip: true, pose: "reach", tint: teal }),
    K.window(1083, 760, 43, 66, { style: "flat", bars: true }),
    F.table(1164, ground, { scale: 2.8, w: 24 }), F.fish(1167, 810, { scale: 1.53, tint: "#e5b151" }),
    K.door(1207, 755, 62, ground - 755, { style: "flat" }),
    K.times(9, i => bar(62 + i * 20, 764 + 2 * (i % 2), 11, 76, wood)),
    [779, 815].map(y => bar(54, y, 191, 9, wood)),
  );
  const [kx, ky] = a.kitchens;
  const cottage = (key, color, scale = 1.2) =>
    house(a[key][0], a[key][1] - 2, { scale, roofs: "hip", chimney: false, roofTint: color });
  const steps = (x, y, w, color) => K.group(
    K.arcade(x - w / 2, y - 29, w, 27, 3, { tint: sand, open: ink }),
    K.roof(x - w / 2, y - 29, w, 14, { style: "hip", tint: color, over: 5 }),
    bar(x - w / 2 - 6, y - 2, w + 12, 3, wood),
  );
  // Above the tracks, palm trees and the wire of the company enclave.
  // The late caller finds a telephone here among the ruins (19, row 11).
  const fence = K.group([-58, -31, -5, 19, 46, 66].map(dx => bar(752 + dx, 114, 2, 32, ink)),
    [119, 129, 139].map(y => K.line([[694, y], [747, y], [798, y], [818, y]], 1.1)));
  const [cxRiver, cyRiver] = a.river;
  const bend = [[1296, 321], [1321, 337], [1333, 369], [cxRiver, cyRiver], [1294, 447], a.riverLane, [1338, 511], [1331, 537], [1310, 556]];
  const water = K.shape(K.ribbon(K.smooth(bend), 13, 16), "interior", "#55938a");
  const street = K.group(
    water, K.times(5, i => K.shape(K.ring(1313 + i * 4, 377 + i * 7, 5.5, 3.6, 8), "masonry", "#f6f0da")),
    tent(121, 410, { scale: 1.74, stripe: teal, flag: rust }),
    cottage("rental", wood, 1.32),
    K.times(3, i => F.grave(354 + i * 25, 390, { kind: "cross", scale: 1.6, tint: ink })),
    bar(341, 389, 91, 21, sand, "masonry"), bar(338, 387, 97, 4, wood),
    steps(539, 410, 83, rust), church(688, 410, { scale: 0.75, spire: false, roofTint: teal }),
    cottage("parish", teal), steps(925, 410, 75, teal),
    [902, 915, 938].map((x, i) => bar(x, 396 - i * 2, 11, 12, "#cfe7de", "interior")),
    cottage("petra", rust, 1.31), bar(1148, 377, 84, 33, sand, "masonry"), K.roof(1142, 377, 96, 14, { style: "hip", tint: wood }),
    F.wheel(1172, 401, 9, 6), F.wheel(1209, 401, 9, 6), bar(1162, 388, 55, 8, teal),
    bar(1175, 380, 23, 8, ink),
    steps(113, 514, 76, wood), bar(207, 478, 72, 35, ink), bar(213, 482, 60, 25, "#f6eccd"),
    K.roof(201, 477, 84, 12, { style: "hip", over: 3, tint: rust }),
    F.tree(360, 513, { scale: 0.91, tint: "#63875b" }), F.tree(405, 513, { scale: 1.1, tint: "#517a56" }),
    cottage("rebeca", teal, 1.44), steps(625, 514, 60, rust), steps(696, 514, 60, wood),
    cottage("pharmacy", wood), steps(942, 514, 73, teal), F.shelf(943, 512, { w: 45, h: 23, rows: 2 }), steps(1082, 514, 77, wood),
    bar(1058, 486, 48, 25, "#a86445", "masonry"), K.times(2, i => K.line([[1058, 494 + 8 * i], [1106, 494 + 8 * i]], 1)),
    steps(1222, 514, 67, rust),
  );
  const home = K.group(
    // Stone path, chestnut and the tiled roof where Mauricio is shot.
    K.times(7, i => K.shape(K.ring(115 + i * 12, 631 - Math.sin(i * 0.6) * 12, 6, 3, 8), "masonry", "#fff1ce")),
    F.tree(310, 632, { scale: 1.48, tint: "#497459" }), F.person(327, 633, { pose: "sit", scale: 1.7, tint: rust }),
    cottage("bath", rust), steps(592, 633, 78, teal),
    // The knock before dawn brings both men to the street door (18, row 27).
    bar(721, 574, 54, 59, sand, "masonry"), bar(717, 573, 62, 5, wood),
    K.door(728, 580, 40, 53, { style: "flat" }),
    [733, 751].map(x => bar(x, 585, 12, 41, "#946738")),
    K.shape(K.ring(758, 606, 3.2, 3.2, 12), "masonry", "#ebc974"),
    F.table(907, 633, { scale: 3.5, w: 21, laid: "meal" }),
    F.shelf(1047, 633, { scale: 1.7, w: 33, h: 26 }), F.bed(1181, 633, { scale: 3, sleeper: true }),
    F.hearth(1301, 633, { scale: 2.7 }),
  );
  const scene = K.group(freight, station, study, street, home,
    cottage("gavilan", teal, 1.84),
    F.person(101, 282, { scale: 2.1, pose: "point", tint: ink }), F.person(137, 282, { scale: 2.35, pose: "cheer", tint: rust }),
    cottage("compound", teal, 1.53), F.tree(705, 144, { kind: "palm", scale: 1.65 }),
    F.tree(796, 144, { kind: "palm", scale: 1.36 }), fence,
    [kx - 59, kx + 4, kx + 66].map((x, i) => house(x, ky - 11, { scale: 1.63, roofs: "hip", chimney: false, roofTint: i === 1 ? rust : wood })),
    F.person(893, 279, { pose: "walk", scale: 3.5, flip: true, tint: rust }),
    K.shape(K.arrow([[848, 266], [730, 266]], { tail: 6, head: 22, length: 24 }), "roof", teal),
    K.line([[1173, 214], [1210, 215], [1238, 236], [1281, 236], [1300, 215], [1345, 215]], 3),
    K.line([[1223, 241], [1241, 252], [1283, 252], [1296, 246]], 1.2),
    K.times(9, i => K.line([[722 + i * 25, 190], [709 + i * 25, 220]], 1, "canal", 1.5)),
  );
  const roads = [
    { kind: "rail", points: [a.railWest, a.platform, a.railFork, a.railEast] },
    { kind: "street", points: [a.west, a.singers, a.gavilan, a.turn, a.square, a.crossing] },
    { kind: "lane", points: [a.ditch, a.lane, a.kitchens, a.corner, a.crossing] },
    { kind: "lane", points: [a.west, a.path, a.bend, a.fence] },
    { kind: "street", points: [a.rental, a.wall, a.school, a.schoolLane, a.church, a.parish, a.ice, a.petra, a.garage] },
    { kind: "street", points: [a.catarino, a.cinema, a.plaza, a.rebeca, a.turks, a.turksBend, a.pharmacy, a.shop, a.oro, a.bar] },
    { kind: "lane", points: [a.shop, a.bookLane, a.riverLane] },
    { kind: "lane", name: "From the shops to the house", points: [a.turksBend, a.doorLane, a.frontBend, a.front] },
    { kind: "lane", points: [a.schoolLane, a.houseLane, a.frontBend] },
  ];
  const blocks = [
    ...town([427, 352], { cols: 5, rows: 1, block: [57, 13], street: 14 }).blocks,
    ...town([1109, 347], { cols: 4, rows: 1, block: [53, 13], street: 14 }).blocks,
  ];
  const offsets = { square: [0, 25], car: [0, -72], ditch: [0, 55], kitchens: [0, 24],
    fence: [0, -91], kitchen: [0, -114], room: [0, -114], workshop: [0, -114], platform: [0, -131],
    compound: [0, -92], river: [-10, -104] };
  const settlements = Object.fromEntries(Object.entries(places).map(([key, place]) =>
    [place, { at: a[key], offset: offsets[key] || [0, 24], kind: "illustrated", major: true }]));
  const titles = {
    "15 · He wakes among the dead": [1030, 201, 0, 19, "chamber"],
    "He walks back through rain": [810, 318, 0, 20, "warning"],
    "On his return, no trace": [536, 335, 0, 17, "chamber"],
    "The Buendía house": [790, 699, 0, 22, "chamber"],
    "20 · The ants": [152, 590, 0, 17, "warning"],
    "His mother lets him in": [392, 902, 0, 20, "chamber"],
    "17 · Aureliano Babilonia learns to read": [793, 903, 0, 26, "warning"],
    "15 · The hidden child": [1182, 902, 0, 20, "chamber"],
  };
  const regions = {
    "The station and the line": [405, 15, 958, 334], "The walk back": [36, 132, 1325, 245],
    "Macondo during the wars": [48, 339, 815, 237], "The street of shops": [327, 430, 1028, 153],
    "The Buendía house": [49, 552, 1313, 369], "The workshop and the study": [540, 668, 826, 263],
  };
  return { ...sheet, anchors: a, scene, land: { roads, blocks, rivers: [bend] }, places: { settlements, titles, regions }, passages };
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
