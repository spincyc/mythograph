// node tools/generators/genji.js [data/genji[-kin|-gardens]]
// Direct links use paragraph numbers specific to the Reiwa edition.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit } = require("../build");
const { sources: editions } = require("../../data/plates/asia.json")["tale-of-genji"];
const title = "The Tale of Genji";
const autumn = "https://kotenlibrary.jp/en/genji/21-otome/s18/";
const garden = "https://kotenlibrary.jp/en/genji/21-otome/s17/";
const unique = items => [...new Set(items)];
const rounded = pts => pts.map(([x, y]) => [K.round(x), K.round(y)]);
function source(key) {
  if (key === garden || key === autumn) return key;
  const number = String(key), paragraph = number.length === 8;
  const chapter = paragraph ? number.slice(0, 2) : number;
  const url = editions.find(([, url]) => url.endsWith("/volume_" + chapter + "/"))?.[1]
    || "https://www.genji-monogatari.com/en/volumes/volume_" + chapter + "/";
  return paragraph ? url + "#" + number : url;
}
function view(suffix, name, note, limits, geography) {
  const sources = [], cite = (locator, keys, note) => {
    const refs = [].concat(keys).map(key => {
      const url = source(key);
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    });
    return { locator, refs, note };
  };
  const book = { title, sources, limits, routes: [] };
  const sheet = {
    id: "genji" + suffix, companion: "genji", title, author: "Murasaki Shikibu", category: "Classical & mythic",
    preview: [0, 0, 1400, 960], name, note, geography, sources, books: [book],
  };
  return { sheet, book, cite };
}

// A single needle fan can be drawn both on the artificial branch and on the
// living pines at the dividing fence. Keep its arcs open at the base.
function fan(x, y, r, turn, n = 9) {
  return K.group(K.times(n, i => {
    const angle = turn + (i / (n - 1) - .5) * 138;
    const tip = K.turned([[x, y - r * (i % 2 ? .88 : 1)]], angle, x, y)[0];
    return K.line([[x, y], tip], 1.9);
  }));
}
function exchange() {
  const spec = [];
  const { sheet, cite } = view("", "The warbler’s reply",
    "Who can prompt a reply, and who can withhold one? Read down the two households at Rokujō. The pine goes one way and a poem comes back. Select the bird to follow the warbler through three verses. The hollow circle keeps Genji’s spoken intervention in sight. At Ono the letter goes only one way.",
    "The arrows follow messages. The dotted threads around the bird compare words. The bird and artificial pine are imagined from chapter 23. Paragraph numbers follow the Reiwa edition. No one traces Ukifune’s path from her disappearance to the tree.",
    { chart: "diagram", archetype: "board", cartouche: [222, 109], subtitle: "Who can withhold an answer?", spec });
  const mark = (id, name, ...args) => ({ id, name, books: [title], ...cite(...args) });
  const text = (at, text, size, style = "label", tint) => spec.push({ mark: "text", at, text, size, style, tint });
  const rule = (points, tint, weight = 1, line = "solid") => spec.push({ mark: "rule", points: rounded(points), tint, weight, line });
  const shape = (pts, tint, fill, weight = 1.6, claim) =>
    spec.push({ mark: "shape", points: rounded([...pts, pts[0]]), tint, fill, weight, ...claim });
  const card = (x, y, width, title, text, tint, claim, shape = "page", size = 25) =>
    spec.push({ mark: "card", box: [x - width / 2, y - 39, width, 78], title, text, size, tint, shape, weight: 2, ...claim });
  const link = (from, to, tint, claim, options) =>
    spec.push({ mark: "link", from, to, arrow: "end", weight: 4, tint, ...options, ...claim });

  rule([[849, 48], [849, 912]], "gold", 2, "double");
  text([619, 76], "23 · New Year at Rokujō", 17, "heading", "teal");
  text([619, 122], "A mother waits for a song", 30);
  text([619, 157], "Genji has kept them apart for years", 20, "caption");
  const winter = 182, spring = 663, start = 313, finish = 651;
  for (const [x, label] of [[winter, "Winter quarter"], [spring, "Spring quarter"]]) {
    text([x, 228], label, 17, "heading");
    rule([[x - 122, 244], [x + 122, 244]], "gold");
  }
  const pine = "Chapter 23 · 23010201–02", prompt = "Chapter 23 · 23010205–06";
  const answer = "Chapter 23 · 23010207", echo = "Chapter 23 · 23010501–04";
  card(winter, start, 250, "The Akashi lady", "She asks for the first call", "teal",
    mark("send", "The mother’s verse", pine, [23010201, 23010202],
      "A warbler perches on an artificial pine sent with the New Year delicacies. The Akashi lady asks to hear the bird sing. The voice she longs for is her daughter’s."));
  card(spring, start, 250, "Her daughter", "Murasaki raises her", "teal",
    mark("receive", "The gift reaches Spring", "Chapters 19, 23 · 23010201", [19, 23010201],
      "Murasaki took charge of the girl after she left her mother at Ōi. When Genji comes to his daughter’s rooms he finds a pine from the mother in Winter."), "plain");
  link("send", "receive", "teal", mark("pine", "The pine crosses to Spring", pine, 23010201,
    "The young attendants pull up little pines outdoors. A crafted branch comes from the Akashi lady."), { label: "An artificial pine", side: "above", size: 20 });

  // The focus target is the body of the warbler itself. Its flight feathers,
  // folded wing and eye follow the same local outline at every zoom.
  const bough = [[72, 551], [152, 504], [221, 503], [283, 481], [343, 495], [416, 467], [514, 473]];
  shape(K.ribbon(K.smooth(bough, 15), 18, 2), "ink", "gold");
  for (const [x, y, dx, dy, r] of [
    [134, 515, -16, -59, 53], [166, 503, 30, -55, 63], [220, 503, 50, -64, 55],
    [198, 500, 12, 56, 37], [253, 490, 56, 38, 48], [420, 469, 64, -10, 33], [448, 470, 48, 30, 40],
  ]) {
    rule([[x, y], [x + dx * .6, y + dy * .36], [x + dx, y + dy]], "ink", 3);
    for (const l of fan(x + dx, y + dy, r, dy < 0 ? dx * .7 : 137, 13).lines) rule(l.points, "teal", 2.6);
  }
  const bird = (pts, ...opts) => shape(pts.map(([x, y]) => [x + 381, y + 418]), ...opts);
  bird([[-32, 4], [-110, 12], [-128, 4], [-115, 27], [-47, 22]], "teal", "green");
  for (const x of [367, 387]) rule([[x, 447], [x - 2, 462], [x + 7, 479], [x + 13, 478]], "ink", 2.5);
  bird([[52, -25], [83, -35], [51, -35]], "ink", "gold");
  bird(K.smooth([[-68, 16], [-23, -9], [18, -28], [30, -46], [50, -49], [61, -37], [55, -21],
    [48, 13], [24, 32], [-7, 34], [-39, 23]], 6, true), "teal", "gold", 3,
    mark("warbler", "The warbler in three poems", "Chapter 23 · 23010202, 23010205, 23010207, 23010503",
      [23010202, 23010205, 23010207, 23010503],
      "The character 鴬 links the Akashi lady’s request, her daughter’s answer and a verse the mother writes for herself. Genji’s spoken prompt comes between the first two poems."));
  bird([[-61, 16], [-22, -5], [20, -9], [-3, 15], [-29, 20]], "teal", "green", 2);
  bird(K.ring(44, -34, 4), "ink", "ink", 3);
  for (const s of [0, 6, 12]) rule([[338 + s, 433], [361 + s, 425], [380 + s, 415]], "teal", 1.3);

  spec.push({ mark: "dot", at: [spring, 466], r: 16, shape: "ring", tint: "gold",
    ...mark("prompt", "Genji prompts the reply", prompt, [23010205, 23010206],
      "Genji asks the child to answer in her own hand and brings writing materials. He feels the weight of the years he has kept mother and daughter apart.") });
  text([spring, 426], "Genji intervenes", 25);
  text([spring, 523], "He asks her to write herself", 20, "caption");
  text([spring, 552], "and brings ink and brush", 20, "caption");
  card(spring, finish, 270, "The child answers", "She remembers the pine’s roots", "red",
    mark("reply", "The daughter’s verse", answer, 23010207,
      "The warbler has left the nest but remembers the roots of its pine. In the poem the word for pine also suggests waiting. The child answers her mother in the mother’s own images."));
  card(winter, finish, 250, "Her mother reads", "The old nest hears a voice", "red",
    mark("read", "A reply reaches Winter", echo, 23010502,
      "Genji visits the Akashi lady at dusk. He finds scraps of writing among her things. She has been copying old poems in her delight at receiving the answer."), "plain");
  link("reply", "read", "red", mark("roots", "The verse returns to Winter", "Chapter 23 · 23010207, 23010502", [23010207, 23010502],
    "The mother asked for the warbler’s voice and the daughter has answered in that voice."), { label: "The first call", side: "below", size: 21 });
  card(winter, 808, 268, "A private echo", "The bird calls at its old nest", "teal",
    mark("echo", "The mother’s own verse", echo, 23010503,
      "Among the borrowed words Genji finds a poem by the Akashi lady herself. The warbler visits its old nest. The mother writes this verse for herself. No second message goes out."));
  text([594, 787], "The warbler sings again", 30, "label", "teal");
  text([594, 828], "Only on the mother’s papers", 22, "caption");
  text([427, 903], "Select the bird for three poems", 18, "caption");
  for (const [to, name, locator, key] of [
    ["send", "The warbler requested", pine, 23010202], ["prompt", "A spoken request", prompt, 23010205],
    ["reply", "The warbler answers", answer, 23010207], ["echo", "A warbler among the blossoms", echo, 23010503],
  ]) link("warbler", to, to === "prompt" ? "gold" : "teal",
    mark("trace-" + to, name, locator, key, to === "prompt" ? "Genji prompts the child in prose." : "The warbler appears in this verse."),
    { onFocus: "warbler", line: "dotted", arrow: "none", weight: 2.5, ...(to === "echo" && { via: [[354, 711]] }) });

  const right = 1110;
  text([right, 76], "52–54 · Uji and Ono", 17, "heading", "red");
  text([right, 122], "A messenger waits", 30);
  card(981, 213, 184, "At Uji", "They mourn Ukifune", "ink",
    mark("missing", "Ukifune disappears", "Chapter 52 · aftermath", 52,
      "Ukifune has vanished. Those left behind believe her dead. Their grief tells us what they believe happened."), "plain");
  card(1240, 213, 216, "By a tree", "A monk finds her alive", "teal",
    mark("found", "A light among the roots", "Chapter 53 · 53010209, later care at Ono", [53010209, 53],
      "A monk with a light comes closer and sees a woman weeping against the roots. She later receives care at Ono. Her survival leaves the interval after her disappearance unexplained."), "plain");
  for (const x of [1096, 1109]) rule([[x, 232], [x + 14, 194]], "gold", 2.8);
  text([right, 280], "How she reached the tree remains unknown", 20, "caption");
  rule([[902, 319], [1318, 319]], "gold");
  text([right, 367], "54 · At Ono", 17, "heading");
  card(right, 463, 280, "Kaoru’s letter", "Kogimi brings it to Ukifune", "teal",
    mark("letter", "Kogimi carries the letter", "Chapter 54 · 54020412–18", [54020412, 54020414],
      "Kogimi wants to take an answer back. A nun opens the letter and shows it to Ukifune. The familiar hand and the smell of the paper belong to Kaoru."));
  card(right, 698, 255, "Ukifune refuses", "She sends no reply", "red",
    mark("refusal", "Ukifune’s refusal", "Chapter 54 · 54020505–06, 54020602–08", [54020505, 54020602, 54020608],
      "Ukifune hands the open letter back to the nun. Kogimi leaves with no reply. Her future stays open."), "box", 27);
  link("letter", "refusal", "teal", mark("wait", "The boy waits", "Chapter 54 · 54020412, 54020602", [54020412, 54020602],
    "Kogimi asks to be sent back with an answer, however short."), { label: "He asks for one word", side: "on", size: 19 });
  rule([[983, 752], [1237, 752]], "red", 5);
  card(right, 843, 406, "Kaoru can only guess", "He wonders if someone has hidden her", "ink",
    mark("guess", "Kaoru’s conjecture", "Chapter 54 · 54020608", 54020608,
      "When the boy comes back, Kaoru imagines someone concealing Ukifune as he once did. His suspicion cannot tell us who is with her."), "plain", 23);
  return sheet;
}

// Public fatherhood survives each private disclosure. A bond names the
// publicly recognised father. Only the secret line belongs to the overlay.
function family() {
  const { sheet, book, cite } = view("-kin", "Whose child?",
    "Follow the emperor’s sons down to Uji. The court calls Reizei the emperor’s son and Kaoru Genji’s. Between the two boys, the Akashi daughter grows up with Murasaki. Her eldest son becomes heir. Her third son marries one of the Uji sisters.",
    "Long dashes show the fathers known at court. Hide the question marks to set aside the two sons’ private discoveries. The diamond shows fostering. The routes follow claims, care and rivalry across the branches, including marriages and changes of guardian beyond the drawn lines. Heights separate parents from children within a branch. They give no ages. Reiwa paragraph numbers follow each chapter.",
    { chart: "genealogy" });

  // A common top line for the palace, then stagger the collateral and Uji
  // households to carry the line from Suzaku to the reigning emperor around
  // the two fathers of Kaoru. Generation follows kinship, not card height.
  const nodes = [], unions = [], edges = [], vignettes = [];
  const person = (id, name, epithet, house, generation, x, y, keys, locator, note, major = false) => {
    nodes.push({ id, name, epithet, house, generation, at: [x, y], major, solid: major,
      w: major ? 145 : 126, h: major ? 60 : 52, size: major ? 16 : 14, ...cite(locator, keys, note) });
  };
  person("emperor", "The emperor", "Kiritsubo court", "palace", 0, 316, 111, [1, 7, 19],
    "Chapters 1, 7, 19 · 01030305–06, 07030303, 190402",
    "He makes his younger favourite a commoner. Years later, holding Fujitsubo’s baby, he tells Genji how much the child looks like him. He remembers Genji at the same age.");
  person("kiritsubo", "Kiritsubo lady", "Genji’s mother", "palace", 0, 494, 111, 1,
    "Chapter 1 · 01010201–06, 010104, 010304",
    "The emperor’s visits to her rooms take him past other consorts. Even the way to her rooms becomes a source of hostility. After her death he hears of another woman who looks like her.");
  person("kokiden", "Kokiden", "Suzaku’s mother", "palace", 0, 1266, 111, [1, 21, 45],
    "Chapters 1, 21, 45 · 01010202, 210702, 45010503",
    "The first prince has the backing of his mother’s family. Her later support for another possible heir helps explain the isolation of the Eighth Prince.");
  person("rokujo", "Rokujō lady", "Mother at Ise", "autumn", 1, 112, 226, 14,
    "Chapter 14 · 140501–03, the return from Ise",
    "Back from Ise, she asks Genji to look after her daughter. Her anxiety about his conduct towards the girl makes it a difficult promise to give.");
  person("fujitsubo", "Fujitsubo", "Reizei’s mother", "palace", 0, 256, 226, [1, 7, 19],
    "Chapters 1, 7, 19 · 010304, 07030212, 190303–04",
    "Her resemblance to the Kiritsubo lady brings her to court. A second resemblance terrifies her. The baby she bears looks unmistakably like Genji.");
  person("genji", "Genji", "Two public stories", "palace", 1, 428, 226, [1, 19, 23010205, 36],
    "Chapters 1, 19, 23, 36 · 010303, 190405, 23010205, 360403",
    "The emperor’s son takes a subject’s name. He refuses the throne when his own son suggests it. He prompts his daughter’s reply to her mother and holds the infant whom his household calls his son.", true);
  person("aoi", "Aoi", "Bride at Sanjō", "sanjo", 1, 608, 226, [1, 9],
    "Chapters 1, 9 · 010307, 090205–06",
    "Her father receives the young Genji as a bridegroom. Much later the family celebrates her delivery of a boy. During the autumn appointments at court she suddenly falls ill again and dies.");
  person("minister", "Tō no Chūjō", "Aoi’s brother", "sanjo", 1, 790, 226, [1, 21, 29, 36],
    "Chapters 1, 21, 29, 36 · 01030703, 210401, 290206, 36010101",
    "The young courtier becomes the minister who objects to his daughter’s attachment to Yūgiri. He learns of another daughter from Genji and later watches his son Kashiwagi grow desperately ill.");
  person("yugao", "Yūgao", "The lost mother", "sanjo", 1, 980, 226, [4, 22],
    "Chapters 4, 22 · the house of the flower and 220101–02",
    "A flower on a fan first links her to Genji. Her death leaves Ukon and the child’s nurse with different pieces of the story. The nurse takes the girl far from the capital.");
  person("suzaku", "Suzaku", "First prince", "palace", 1, 1220, 226, [9, 14, 34],
    "Chapters 9, 14, 34 · 090101, 140103, 340101–02",
    "He succeeds his father and yields to Reizei. When he considers taking vows, his son’s future on the throne seems secure. It is his daughters’ futures that give him pause.");
  person("akikonomu", "Akikonomu", "Autumn empress", "autumn", 2, 112, 350, [14, 21],
    "Chapters 14, 21 · 140504, 21030108, 21070401",
    "Genji undertakes a parent’s part for the former priestess. She becomes Reizei’s empress. The southwest corner of the new estate occupies the site of her old home.");
  person("reizei", "Reizei", "The emperor’s son", "palace", 2, 291, 350, [14, 19, 35, 44],
    "Chapters 14, 19, 35, 44 · 140103, 190401–05, 350201, 440406",
    "Fujitsubo’s priest tells him who his father is. He hopes to yield the throne to Genji. When he does retire, a different prince succeeds him. A son of his own arrives years later.", true);
  person("yugiri", "Yūgiri", "Aoi’s son", "sanjo", 2, 522, 334, [9, 21, 33],
    "Chapters 9, 21, 33 · 09020509, 210201, 330302",
    "The infant’s eyes recall the crown prince to Genji. His father later insists on study and a lower initial rank than the family expects. Marriage brings him back to his grandmother’s rooms.");
  person("kumoi", "Kumoi no Kari", "Yūgiri’s cousin", "sanjo", 2, 703, 334, [21, 33],
    "Chapters 21, 33 · 210302, 210401, 330103–04, 330302",
    "The cousins grow up in the same household. Her father blames their grandmother when he hears of their attachment. His invitation to Yūgiri eventually makes their marriage possible.");
  person("kashiwagi", "Kashiwagi", "A trembling hand", "house", 2, 850, 334, [34, 35, 36, 45],
    "Chapters 34–36, 45 · 341308, 350705, 360101, 450406",
    "He catches sight of the Third Princess when the blind lifts. Later he forces his way into her bedchamber. The handwriting of his final illness survives him in a packet kept by Ben.");
  person("tamakazura", "Tamakazura", "Two households", "sanjo", 2, 998, 334, [22, 29, 31, 44],
    "Chapters 22, 29, 31, 44 · 22040904, 29030404, 310502, 44010105",
    "Yūgiri offers to serve her as a younger brother. Her own father eventually ties the cord of her ceremonial skirts. Genji still puts her after his daughter in his testament.");
  person("higekuro", "Higekuro", "Father of five by her", "sanjo", 2, 1163, 334, [31, 44],
    "Chapters 31, 44 · 310101, 310502, 44010102–03",
    "Tamakazura is miserable at the outset of the marriage. He rejoices at the birth of their first son. When he dies, the family retains its property but loses much of its influence.");
  person("akashi", "Akashi lady", "Mother in Winter", "winter", 1, 344, 441, [14, 18, 19, 23010202],
    "Chapters 14, 18–19, 23 · 14020102, the move to Ōi, 190104, 23010202",
    "News of a daughter reaches Genji from Akashi. Mother and child live together at Ōi until the parting in the snow. Years later a New Year pine carries the mother’s request to hear her warbler.");
  person("murasaki", "Murasaki", "Foster mother", "spring", 1, 542, 441, [19, 23010102, 33, 40],
    "Chapters 19, 23, 33, 40 · 190105, 23010102, 330203, 400106",
    "She receives the little girl at Nijō. She later encourages Genji to send the girl’s own mother with her to court. The young Niou calls her grandmother.");
  person("kaoru", "Kaoru", "Genji’s son in public", "house", 3, 847, 468, [36, 42, 45],
    "Chapters 36, 42, 45 · 360403, 420202, 450403–06",
    "Ben tells him at Uji that Kashiwagi is his father. Only later does he read the letters. The question that troubled him as a boy has led back into the household of his mother, the Third Princess.", true);
  person("elder", "Elder daughter", "Tamakazura’s child", "sanjo", 3, 1033, 437, 44,
    "Chapter 44 · 440304, 440403, 440406",
    "Her mother sends her to the retired Reizei. She bears a daughter, then a son. The account imagines what that second birth might have meant before Reizei gave up the throne.");
  person("princess", "Third Princess", "Kaoru’s mother", "house", 2, 1235, 402, [34, 35, 36],
    "Chapters 34–36 · 340601, 350705, 360105, 360202",
    "Suzaku’s daughter marries Genji. She cries out for help when she realises the man in her room is Kashiwagi. After bearing Kaoru she persuades her father to allow her to take vows.");
  person("daughter", "Akashi daughter", "The warbler answers", "spring", 2, 446, 540, [19, 23010207, 33, 34, 35],
    "Chapters 19, 23, 33–35 · 190105, 23010207, 330203, 341005, 35020107",
    "Raised by Murasaki, she answers the Akashi lady in verse. Her mother accompanies her to the crown prince’s household. In her mother’s quarter she gives birth to the next heir.", true);
  person("kinjo", "Reigning emperor", "Suzaku’s son", "palace", 2, 770, 540, [33, 34, 35, 42],
    "Chapters 33–35, 42 · 330203, 340102, 35020103–09, 420101",
    "The prince receives the Akashi daughter at court. His father counsels him on government. When Reizei retires, he succeeds and their eldest son becomes crown prince.");
  person("chujo", "Lady Chūjō", "Ukifune’s mother", "uji", 1, 118, 622, [49, 50, 52],
    "Chapters 49, 50, 52 · 49070402–04, 500103, 520105",
    "Once in service to the Eighth Prince, she marries a provincial official. The distinction between his children and his stepdaughter threatens her plans for Ukifune. A summons later brings her to Uji in grief.");
  person("eighth", "Eighth Prince", "Genji’s brother", "uji", 1, 297, 622, [45, 46, 49],
    "Chapters 45, 46, 49 · 45010503–04, 460204–05, 49070402",
    "His prospects disappear after a scheme to supplant the crown prince. A fire sends him to Uji with two daughters. Only later does Ben relate the story of a third girl whom he never took in.");
  person("wife", "The prince’s wife", "Mother of the sisters", "uji", 1, 479, 622, 45,
    "Chapter 45 · 45010102–04",
    "Her closeness to her husband consoles them both in their declining circumstances. Their long wait for a child ends in two daughters in succession. She dies after the second birth.");
  person("kogimi", "Kogimi", "The messenger", "uji", 2, 105, 731, 54,
    "Chapter 54 · 54010401, 54020102–03, 54020602",
    "The boy thinks of the sister he believed dead. Kaoru tells him to keep the news even from their mother. He begs for a single word to carry back from Ono.");
  person("ukifune", "Ukifune", "The unclaimed girl", "uji", 2, 269, 731, [49, 50, 51, 52, 53, 54],
    "Chapters 49–54 · 49070402, 500502, 510708, 520101, 530408, 54020310",
    "Her father’s house never receives her as a daughter. She reaches Uji after a stay with her half-sister. After her disappearance and her vows at Ono, she longs to see her mother alone.", true);
  person("oigimi", "Ōigimi", "Elder sister at Uji", "uji", 2, 430, 731, [45, 47],
    "Chapters 45, 47 · 450303, 470206, 470602, 470701",
    "Kaoru first sees the sisters making music. She hopes he will take her younger sister instead. She lives long enough to hear of a rival marriage for the man her sister actually marries.");
  person("naka", "Naka no Kimi", "Younger sister", "uji", 2, 584, 731, [47, 48, 49],
    "Chapters 47–49 · 470307–08, 480104, 490604, 490802",
    "Marriage to Niou takes her from Uji to Nijō. When Kaoru asks for a likeness of her dead sister, she tells him of the young woman who has lately sought her out.");
  person("niou", "Niou", "Third prince", "spring", 3, 765, 731, [40, 41, 42, 47, 49, 51],
    "Chapters 40–42, 47, 49, 51 · 40010609, 41010404–06, 42010103, 470308, 490301, 51020412",
    "Murasaki’s favourite tends her red plum at Nijō. He marries Naka no Kimi and then Yūgiri’s Sixth Lady. He gains entry to Ukifune’s rooms by imitating Kaoru’s voice.", true);
  person("heir", "Crown prince", "First son", "palace", 3, 939, 731, [34, 35, 42],
    "Chapters 34, 35, 42 · 34100501, 35020107, 42010103",
    "Born in the Akashi lady’s quarter, he becomes heir at his father’s accession. The household treats him differently from his younger brother. He must spend his days at court.");
  person("first", "First Princess", "Keeper of the rooms", "spring", 3, 1101, 731, [40, 42, 53],
    "Chapters 40, 42, 53 · 40010612, 42010201, 530504–05",
    "Murasaki also cared for this princess. She keeps the east wing at Rokujō as it was. A later visit by the prelate of Yokawa brings news of the mysterious woman rescued at Uji.");
  person("second", "Second Prince", "Rooms at Rokujō", "palace", 3, 1262, 731, 42,
    "Chapter 42 · 42010201 and note 11",
    "The elder brother of Niou and younger brother of the heir uses the main hall in the same quarter as his sister. His own marriage brings another of Yūgiri’s daughters into the imperial family.");
  person("son", "Niou’s son", "A birth at Nijō", "uji", 4, 671, 838, 49,
    "Chapter 49 · 490802, 490804–05",
    "His birth brings public recognition and gifts to a household made anxious by Niou’s new marriage. Kaoru takes particular care with the fifth night’s offerings and later sees the boy.");

  const join = (a, b, kind, note, via, label) => edges.push({
    from: a, to: b, kind, note, via, ...(via ? {} : { curve: 0 }),
    ...(label && { label, pinLabel: true }), ...(kind === "secret-parent" && { layer: "overlay" }),
  });
  const couple = (partners, children, at, note, busY, kind = "marriage") =>
    unions.push({ partners, ...(children.length && { children }), at, note, busY, kind });
  join("emperor", "genji", "parent", "Chapter 1 · The emperor chooses the Genji name for his son.");
  join("kiritsubo", "genji", "parent", "Chapter 1 · The Kiritsubo lady bears Genji.");
  join("emperor", "suzaku", "parent", "Chapters 1, 9 · The first prince takes the throne.", [[402, 45], [1122, 45], [1122, 147]]);
  join("kokiden", "suzaku", "parent", "Chapters 1, 21 · The first prince’s maternal family supports him.");
  join("emperor", "reizei", "bond", "Chapters 7, 19 · The court knows Reizei as the emperor’s son.",
    [[184, 165], [184, 285], [235, 285]]);
  join("fujitsubo", "reizei", "parent", "Chapter 7 · Fujitsubo worries about the likeness of her newborn son.");
  join("genji", "reizei", "secret-parent", "Chapter 19 · Reizei learns that Genji is his father.");
  join("rokujo", "akikonomu", "parent", "Chapter 14 · Her dying mother asks for a guardian.");
  couple(["akikonomu", "reizei"], [], [197, 350], "Chapter 21 · The former priestess becomes Reizei’s empress.");
  couple(["genji", "aoi"], ["yugiri"], [522, 226], "Chapters 1, 9 · The son of Genji’s marriage at Sanjō.", 282);
  couple(["yugiri", "kumoi"], [], [617, 334], "Chapter 33 · Marriage brings the cousins back to Sanjō.");
  join("minister", "kumoi", "parent", "Chapter 21 · Her father has other plans for her than marriage to Yūgiri.");
  join("minister", "kashiwagi", "parent", "Chapter 36 · His father seeks help for Kashiwagi’s illness.");
  couple(["minister", "yugao"], ["tamakazura"], [885, 226], "Chapters 22, 29 · The minister learns where Yūgao’s daughter has been.", 278, "liaison");
  couple(["tamakazura", "higekuro"], ["elder"], [1080, 334], "Chapter 44 · Their elder daughter joins Reizei in retirement.", 384);
  join("genji", "daughter", "parent", "Chapters 19, 23 · Genji asks his daughter to write.");
  join("akashi", "daughter", "parent", "Chapters 19, 23 · Her daughter remembers the roots of the pine.");
  join("murasaki", "daughter", "foster", "Chapter 19 · Murasaki takes in the Akashi child.");
  join("genji", "kaoru", "bond", "Chapters 36, 45 · The household accepts Kaoru as Genji’s son.",
    [[450, 386], [692, 386]], "Public father");
  join("suzaku", "princess", "parent", "Chapters 34, 36 · Her father arranges her marriage and later consents to her vows.", [[1266, 273], [1266, 341]]);
  join("princess", "kaoru", "parent", "Chapter 36 · The Third Princess bears Kaoru.", [[1144, 468], [973, 468]]);
  join("kashiwagi", "kaoru", "secret-parent", "Chapter 45 · Ben and the letters identify Kashiwagi as Kaoru’s father.");
  join("suzaku", "kinjo", "parent", "Chapters 34–35 · Suzaku’s son receives his advice and succeeds Reizei.", [[1343, 226], [1343, 540]]);
  couple(["daughter", "kinjo"], ["niou", "heir", "first", "second"], [610, 540],
    "Chapters 33–35, 40, 42 · Four children of the Akashi empress and the reigning emperor. The heir and Niou are their first and third sons.", 635);
  join("emperor", "eighth", "parent", "Chapter 45 · The Eighth Prince is a younger brother of Genji.",
    [[32, 111], [32, 569], [244, 569]]);
  couple(["eighth", "wife"], ["oigimi", "naka"], [388, 622],
    "Chapter 45 · The prince loses his wife after the birth of their second daughter.", 677);
  join("eighth", "ukifune", "parent", "Chapter 49 · Ben reports the prince’s doubts and his refusal to receive her.");
  join("chujo", "ukifune", "parent", "Chapters 49–50 · Chūjō tries to secure her daughter’s future.");
  join("chujo", "kogimi", "parent", "Chapter 54 · Kaoru warns the boy against telling their mother.");
  couple(["naka", "niou"], ["son"], [671, 731], "Chapters 47, 49 · Niou’s marriage to the younger sister and the birth of their son.", 785);
  const word = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const caption = (x, y, name, lines, keys, locator) => vignettes.push({
    name, ...cite(locator, keys, lines.join(" ")),
    marks: [word(x, y, name, 22), ...lines.map((s, i) => word(x, y + 28 + 21 * i, s, 16, true))],
  });
  caption(837, 89, "Whose child?", ["One boy has Genji for a father in secret, the other in public."], [19, 36, 45], "Chapters 19, 36, 45 · the two disclosures");
  caption(165, 449, "At court", ["Reizei’s two fathers are", "themselves father and son."], [1, 19], "Chapters 1, 19 · Reizei’s father");
  caption(1093, 578, "In the letters", ["Ben tells Kaoru first. He opens the packet at home."], 45, "Chapter 45 · 450405–06");
  caption(305, 807, "At Ono", ["She recognises her brother. She wants news of their mother.", "She sends no answer to Kaoru."], 54, "Chapter 54 · 54020303–10, 540205–06");
  caption(1068, 807, "Care and kinship", ["Her mother sends the pine. Her foster mother raises her.", "Murasaki also raises Niou and the First Princess."], [19, 23, 40], "Chapters 19, 23, 40 · 190105, 230102, 40010612");
  Object.assign(sheet.geography, { nodes, edges, unions, vignettes, houses: [
    { id: "palace", name: "Imperial court", color: "#674575" },
    { id: "spring", name: "Spring quarter", color: "#176961" },
    { id: "winter", name: "Winter quarter", color: "#375a83" },
    { id: "autumn", name: "Autumn quarter", color: "#89541e" },
    { id: "house", name: "Kaoru’s family", color: "#993f33" },
    { id: "sanjo", name: "Sanjō connections", color: "#474e7c" },
    { id: "uji", name: "Uji households", color: "#69561f" },
  ] });
  familyRoutes(book, cite, nodes);
  return sheet;
}

// The stops are people in reading order. Returning to a person can change
// the status of a claim without changing the descent lines on the page.
function familyRoutes(book, cite, nodes) {
  const names = new Map(nodes.map(n => [n.id, n.name]));
  function follow(key, name, tint, note, steps) {
    const visits = steps.map(([id, person, label, ch, loc, account, paragraphs]) => ({
      id: key + "/" + id, place: names.get(person), label,
      ...cite("Chapter " + ch + " · " + loc, paragraphs || ch, account),
    }));
    book.routes.push({ name, tint, major: true, note, stops: visits.map(v => v.place), visits, refs: unique(visits.flatMap(v => v.refs)) });
  }
  follow("throne", "The son who cannot succeed", "#674575",
    "The decision to make Genji a subject returns as the reason he gives for refusing a throne. The succession eventually passes through his daughter.", [
      ["first", "kokiden", "A prince with backing", 1, "01010201–02", "The Kiritsubo lady’s baby outshines the first prince in his father’s eyes. The first prince has something the baby lacks, a powerful maternal grandfather."],
      ["reading", "emperor", "The hidden consultation", 1, "01030301–06", "A foreign visitor reads the boy’s face outside the palace. The prediction is dangerous. The emperor settles on a place for his son among the subjects of the realm."],
      ["birth", "fujitsubo", "Too close a likeness", 7, "07030208–12", "Genji offers to describe the baby to the impatient emperor. Fujitsubo has a more pressing reason than shyness for keeping the child out of view."],
      ["recognise", "genji", "A comparison in public", 7, "07030302–05", "When the emperor holds the baby and recalls Genji as a child, Genji can scarcely control the change in his own face."],
      ["yield", "suzaku", "The succession", 14, "14010301–05", "Suzaku talks gently to the crown prince about handing over the throne. At the boy’s coming of age the narrator again remarks on his resemblance to Genji."],
      ["told", "reizei", "After his mother’s death", 19, "190401–02", "A priest of his mother’s household speaks in private. He links disturbances in the world to a fault of which the young emperor has been unaware."],
      ["refuse", "genji", "His father’s decision", 19, "190404–05", "Reizei’s offer would turn private kinship into public succession. Genji invokes the will of the late emperor who could have passed the throne to him and chose otherwise."],
      ["succeed", "kinjo", "A grown heir ready", 35, "35020101–03", "Reizei retires after an illness. There is no son to follow him. Suzaku’s son has come of age and succeeds without a break in government."],
      ["grandson", "heir", "A different line continues", 35, "35020107–09", "The eldest boy of the new ruler and the Akashi daughter becomes heir. The family connection survives, even as Genji privately regrets that Reizei has no successor of his own."],
    ]);
  follow("pine", "Who raises the next child?", "#176961",
    "A child moves from her mother’s house to a foster mother’s. At her own confinement the direction of care reverses.", [
      ["news", "genji", "A message from Akashi", 14, "14020101–03", "He hears the date of the birth and the sex of the child. His delight is mixed with regret that he left the mother to give birth so far from the capital."],
      ["agree", "murasaki", "A question at Nijō", 18, "180402", "On returning from Ōi Genji broaches the possibility of raising the girl at Nijō. The foster household enters the story before the mother has consented to part with her."],
      ["snow", "akashi", "The parting at Ōi", 19, "190102–04", "Her own mother argues for the advantages of the transfer. The Akashi lady faces the loss immediately, in the snow, while the benefits remain in the future."],
      ["receive", "murasaki", "The girl reaches Nijō", 19, "190105", "The scene changes households with the child. The woman who will raise her sees her for the first time."],
      ["warbler", "akashi", "A request across the gardens", 23, "23010102, 23010201–02", "The best young attendants have gone to the child’s rooms. Across the estate her own mother must ask for a sign of her through a gift of an artificial pine and a warbler.", [23010102, 23010202]],
      ["write", "daughter", "A voice from Spring", 23, "23010202–07", "Her mother has asked to hear the warbler. With Genji prompting her she writes in her own hand and remembers the roots of the pine.", [23, 23010205, 23010207]],
      ["exchange", "murasaki", "Making room at court", 33, "33020301–04", "Genji needs someone who can stay with the girl. Murasaki herself speaks in favour of the woman whose place she has occupied for years."],
      ["court", "akashi", "The change of attendants", 33, "33020401–07", "After three days Murasaki leaves court. The two women meet as the Akashi lady takes her turn. Their new intimacy coexists with a very visible difference of rank."],
      ["return", "daughter", "Three generations", 34, "341001–04", "As the birth approaches, she moves into the Akashi lady’s quarter. There her grandmother’s memories let her hear about a past her mother has barely mentioned."],
      ["boy", "heir", "Back on the sixth day", 34, "341005–07", "The boy is born safely. The move back to the usual residence makes it harder for his great-grandmother to see him. Caring for him draws the two mothers closer."],
      ["grandmother", "niou", "A favourite’s promise", 40, "40010606–12", "This younger prince calls Murasaki dearer to him than either parent. She asks him to remember the plum and cherry by the wing and to offer blossoms to the Buddha."],
      ["plum", "genji", "The red plum tended", 41, "41010404–06", "His mother leaves Niou to keep Genji company. The boy looks after the red plum because his grandmother asked him to. The Reiwa notes associate this tree with the west wing at Nijō."],
      ["rooms", "first", "The rooms survive", 42, "42010103–42010201", "Niou lives at Nijō. The princess preserves the furnishings of the east wing at Rokujō and thinks of the woman who brought them up."],
    ]);
  follow("sanjo", "A place in the minister’s house", "#474e7c",
    "Yūgiri’s kinship gets him a place as a child at Sanjō. It fails to make him a welcome husband until his fortunes change.", [
      ["match", "aoi", "A son-in-law received", 1, "01030701–03", "Her father welcomes Genji into a family already closely connected to the emperor. Her brother is tied by marriage to the rival minister’s household."],
      ["infant", "yugiri", "The other boy’s eyes", 9, "09020504–09", "Aoi’s son is celebrated openly. To Genji his eyes recall the other son whom the court calls his brother."],
      ["loss", "aoi", "A house emptied", 9, "09020601–04", "While the men are at court for the autumn appointments, the crisis comes suddenly. The family keeps her pillow in place in hope of a recovery."],
      ["rank", "genji", "No shortcut to fourth rank", 21, "21020101–06", "Genji lets the grandmother have the ceremony at her house, but blocks the expected rank. The colour of the boy’s robe tells her how far his father has gone."],
      ["rooms", "kumoi", "Separate rooms", 21, "21030201–05", "The cousins are told to live apart after they turn ten. Gifts of flowers and coloured leaves give them occasions to approach each other."],
      ["overhear", "minister", "A grandmother blamed", 21, "210306–210402", "An overheard conversation alerts the minister. He takes their grandmother to task and turns on the women who have been looking after his daughter."],
      ["invite", "yugiri", "A visit at last", 33, "330103–04", "The invitation comes from the very man who had taken his daughter away. The visit opens the way to the marriage."],
      ["home", "kumoi", "Back at Sanjō", 33, "33030201–02", "They occupy the restored rooms of their grandmother. In the meantime the small garden trees have grown big enough to cast deep shade."],
    ]);
  follow("legacy", "A daughter in two successions", "#89541e",
    "Tamakazura finds a place in two households. Her daughter’s story reopens the question of Reizei’s missing heir after the throne has passed elsewhere.", [
      ["fan", "genji", "An unknown hand", 4, "04010112–33", "In the light brought by Koremitsu he examines a fan from the house beside his nurse’s. Its scent and the writing on it prompt him to enquire about the occupant."],
      ["absence", "yugao", "What the nurse knows", 22, "220101–02", "After losing the mother, the nurse’s party considers contacting the father. Without a reliable intermediary they take the child away to the provinces."],
      ["find", "tamakazura", "A reunion at Hase", 22, "220304–08", "On the return from Kyushu the party’s encounter with Ukon at the temple restores a connection to Genji through a woman who knew the missing mother."],
      ["choose", "genji", "Why tell her father?", 22, "22040302–05", "Genji contrasts the minister’s many children with his own few. He proposes to receive the girl himself and keeps the discovery from her father."],
      ["brother", "yugiri", "A brother volunteers", 22, "22040901–06", "Obeying his father, he welcomes the newcomer as an elder sister. His sincerity embarrasses the women who know the circumstances."],
      ["disclose", "minister", "The old story recalled", 29, "29020611–13", "When Genji explains, the minister remembers his search. Their long-ago talk on a rainy evening returns as the two men laugh and weep together."],
      ["cord", "tamakazura", "Recognition at the ceremony", 29, "29030401–04", "Her father is impatient to see her. Only when he is brought inside the blinds to fasten her skirts does he have his part in a public family rite."],
      ["son", "higekuro", "The first birth", 31, "310101, 31050201", "Higekuro’s delight in the child born in the eleventh month comes at the other end of a chapter that opened on Tamakazura’s anguish over the match."],
      ["five", "tamakazura", "Plans interrupted", 44, "44010101–03", "The new account comes from women of his household. His death leaves three sons and two daughters by Tamakazura and puts an end to immediate plans for court service."],
      ["will", "genji", "A share by testament", 44, "44010105", "The women recall that Genji continued to treat Tamakazura as a daughter. His provision for her survived his death, and Yūgiri still visits."],
      ["retired", "elder", "To the retired court", 44, "440301–04", "With rival hopes attached to her marriage, Tamakazura’s elder daughter goes to Reizei after his abdication."],
      ["late", "reizei", "A son too late", 44, "44040301–02, 44040601", "A princess arrives first. Years later the birth of a boy provokes speculation about what might have happened during his reign. Neither child changes the succession already narrated."],
    ]);
  follow("letters", "The sealed packet", "#993f33",
    "Follow the two accounts of Kaoru’s birth. The public ceremonies come first. The written evidence survives through a woman at Uji.", [
      ["promise", "suzaku", "A daughter to provide for", 34, "340101–02, 340305", "Before taking vows Suzaku turns to his brother. His solicitude for the Third Princess brings her into the household of her uncle."],
      ["wedding", "princess", "The bride arrives", 34, "34060101–02", "Genji himself receives the bride. Her women’s rooms spread along the western wings and galleries at Rokujō."],
      ["intrude", "kashiwagi", "A call for help", 35, "35070501–02", "She expects Genji and discovers a different man. No one comes when she calls. The fear of discovery is shared very unequally."],
      ["paper", "genji", "The fan and the letter", 35, "35090501–06", "Looking for a fan, he notices the twisted end of a pale green letter at the edge of the bedding. The attendant who recognises the paper hopes he has missed its meaning."],
      ["vows", "princess", "A son and a tonsure", 36, "360105–06, 360201–03", "After giving birth she begs for vows. Her father comes down to her at night and consents, to Genji’s dismay."],
      ["nurses", "kaoru", "In Genji’s arms", 36, "36040301–09", "Genji instructs the nurses, holds the laughing boy and thinks of the looks of his other descendants. No public change of father follows the private comparison."],
      ["patron", "reizei", "The former emperor’s care", 42, "42020101–03", "Reizei carries out Genji’s wish to look after the boy. He provides for Kaoru’s coming of age at his own residence."],
      ["past", "kashiwagi", "A death recalled", 45, "450403–05", "Ben describes the last illness and produces papers sewn into a bag. Kashiwagi had gathered them as he realised how little time he had left."],
      ["seal", "kaoru", "Opening the bag", 45, "45040601–02", "At home he can scarcely bring himself to break the seal. The replies on coloured papers and the writing of a dying man give him evidence in two hands."],
    ]);
  follow("sisters", "The sisters’ incompatible plans", "#69561f",
    "A displaced prince entrusts his daughters to Kaoru. Each attempt to secure the younger sister’s future changes the older sister’s prospects too.", [
      ["fire", "eighth", "A house in reserve", 45, "45010503–04", "After the failed bid to replace the crown prince, the family is isolated. When their home burns they fall back on a villa at Uji."],
      ["music", "oigimi", "A glimpse through the fence", 45, "450303–04", "Kaoru sees two young women in the moonlight with their instruments. In the conversation that follows he must address the elder through a blind."],
      ["trust", "kaoru", "Charged with their care", 45, "450402", "The prince draws the visitor into the question of the daughters’ future. Kaoru accepts a responsibility that will outlive the prince."],
      ["verse", "naka", "The first poems", 46, "460101–04", "Niou’s return from a pilgrimage brings him close to the house. He exchanges poems with the younger sister while her father is still alive."],
      ["death", "eighth", "His last instructions", 46, "460204–06", "The prince counsels the women before leaving for the mountain temple. He dies there. The visitor who promised to look after them comes in mourning."],
      ["substitute", "oigimi", "A sister put forward", 47, "470201–06", "Ōigimi tries to give the younger girl the future Kaoru wants with her. He discovers which sister has been left with him."],
      ["counter", "kaoru", "A second suitor", 47, "470301–04", "He brings Niou to Uji, hoping a match for the younger sister will remove the obstacle to his own suit."],
      ["marriage", "niou", "Three nights", 47, "470306–08", "The morning letter is followed by the second and third nights. Distance and the demands of court make keeping up the visits much harder."],
      ["end", "oigimi", "The other engagement", 47, "470602, 470609–470701", "Already ill, she hears of Niou’s engagement to the Sixth Lady. Kaoru stays close to her as she fades and dies."],
      ["move", "naka", "Leaving the villa", 48, "480104–08, 480204", "Niou announces his intention to receive her in the capital. Kaoru visits Uji before she leaves and sees her again at Nijō in blossom time."],
      ["celebration", "son", "The fifth night", 49, "49080201–03", "Even after Niou’s marriage to Yūgiri’s daughter, the birth of this boy brings an array of gifts. Kaoru arranges a discreet but elaborate celebration."],
    ]);
  follow("ono", "An unacknowledged sister", "#375a83",
    "Two men compete for access to Ukifune. At the end even an appeal through her own brother fails. The stops follow the order of revelation, leaving the gap in her movements open.", [
      ["likeness", "naka", "Someone who resembles her", 49, "490603–04", "Kaoru imagines having an image made of Ōigimi. Her sister speaks of a living visitor whose resemblance has taken her by surprise."],
      ["doubt", "eighth", "A father’s doubts", 49, "49070402–04", "Ben tells Kaoru of the prince’s brief intimacy with Chūjō after his wife’s death. The prince suspected the child might be his but never received mother and child."],
      ["step", "chujo", "A suitor changes course", 50, "500103, 500203–04", "When the proposed husband learns that the girl is a stepdaughter, her future in the provincial household looks much less secure. Her mother seeks her half-sister’s help."],
      ["transfer", "ukifune", "From Nijō to Sanjō", 50, "500403–04, 500501–02", "An approach by Niou makes her stay with her sister unsafe. Her mother moves her again, this time to a hidden lodging at Sanjō."],
      ["hide", "kaoru", "The journey to Uji", 50, "500605–07", "Kaoru takes her to Uji. The house associated with the sisters becomes the place where he can keep this third relationship out of sight."],
      ["imitate", "niou", "Another man’s voice", 51, "51020412–27", "His imitation succeeds at the shutter. By the time Ukifune understands that another man has entered, he keeps her from calling out."],
      ["boat", "ukifune", "A boat by the island", 51, "51040306–14", "Niou promises constancy like the evergreen island. She answers from the small boat, unsure where she herself will drift."],
      ["mourn", "chujo", "The papers left behind", 52, "520105–06", "Her daughter is gone. The women find writing beneath the inkstone and look towards the river. Their explanation of the loss will shape the arrangements for mourning."],
      ["alive", "ukifune", "A different account", 53, "53010209, 530107, 530407–08", "A monk sees a woman alive at the roots of a tree. Later, sheltered at Ono, she appeals for religious vows and obtains them. The interval before the discovery remains open."],
      ["report", "first", "A report at court", 53, "530504–05", "Attending the First Princess, the prelate tells of a strange discovery on the way back from Hase. The story reaches the Akashi empress."],
      ["inquiry", "kaoru", "Testing a rumour", 54, "540101–04", "At Yokawa he hears the prelate’s account. He invokes the suffering of the woman’s mother while asking for a way of reaching her."],
      ["search", "kogimi", "The mother must wait", 54, "54020101–03", "Kaoru asks whether he remembers his dead sister’s face. He sends him to find out whether she is alive but forbids him to tell their mother yet."],
      ["refuse", "ukifune", "Only her mother", 54, "54020303–10, 54020505–06", "Seeing the boy brings back their childhood. She wants to ask after her mother, but asks the nun to keep her hidden and hands back the letter open."],
      ["return", "kogimi", "No word to carry", 54, "54020602–07", "He has asked for the smallest answer that could show his errand succeeded. He returns from Ono without one."],
      ["guess", "kaoru", "The last conjecture", 54, "54020608", "Kaoru imagines another man keeping Ukifune hidden, as he once hid her himself. His guess is the last trace of the rivalry. It establishes nothing about her future."],
    ]);
}

// Chapter 21 fixes the four corners. The reader follows two exchanges at
// different dates, with Spring at the receiving end of both invitations.
const fir = "#21554a", blue = "#39485e", ochre = "#c48b3b", red = "#a23732", ivory = "#fff2cc";
const fill = (points, tint, kind = "metal", hatch) => K.shape(points, kind, tint, hatch);
const bar = (x, y, w, h, tint, kind, hatch) => fill(K.box(x, y, w, h), tint, kind, hatch);
const branch = (points, thick, tint = blue) => fill(K.ribbon(points, thick, 2), tint);
function pavilion(x, y, tint, scale) {
  const blind = i => {
    const x = -88 + i * 36;
    return [
      bar(x, -55, 32, 40, i === 2 ? tint : ivory, "masonry", "horizontal"),
      bar(x - 3, -56, 4, 51, red), bar(x, -50, 32, 3, ochre),
    ];
  };
  return K.place(K.group(
    bar(-99, -13, 198, 10, blue), bar(-109, -17, 218, 5, ochre),
    bar(-91, -63, 182, 45, tint), K.times(5, blind), bar(89, -56, 4, 51, red),
    K.times(3, i => bar(-23 - i * 3, -13 + 5 * i, 46 + i * 6, 5, ivory)),
    bar(-107, -64, 214, 10, tint), bar(-103, -56, 206, 4, ochre),
    fill([[-129, -71], [-104, -72], [-71, -90], [-52, -109], [52, -109],
      [71, -90], [104, -72], [129, -71], [102, -61], [-102, -61]], tint, "roof", "diagonal"),
    bar(-58, -112, 116, 6, blue),
    [-1, 1].map(sign => K.line([[sign * 52, -106], [sign * 64, -82], [sign * 82, -62]], 1.4)),
  ), x, y, { scale });
}
function pine(x, y, scale) {
  return K.place(K.group(
    branch([[0, 0], [10, -47], [-12, -84], [-7, -126]], 13),
    [[10, -47, 45, -74], [-3, -70, -50, -91], [-11, -90, 21, -105], [-7, -126, -13, -132]].map(([u, v, a, b]) => [
      branch([[u, v], [a, v - 6], [a, b]], 6),
      fill([[a, b], ...K.arc(a, b, 32, 18, 194, 346)], fir, "roof"),
      fan(a, b, 25, 0, 8),
    ]),
  ), x, y, { scale });
}
function snow(x, y, r) {
  return K.group(K.times(6, i => {
    const turn = i * 60, pts = [[-r * .15, -r * .24], [-r * .15, -r * .86],
      [0, -r], [r * .15, -r * .86], [r * .15, -r * .24]];
    return K.line(K.turned(pts, turn).map(([u, v]) => [x + u, y + v]), 1.6);
  }));
}
function bamboo(x, y, scale) {
  const stem = bar(-3, -167, 6, 167, blue);
  const leaves = K.times(4, i => {
    const s = i % 2 ? -1 : 1, top = -44 - i * 34;
    return [bar(-4, top, 8, 3, ochre),
      fill([[0, top], [26 * s, top - 26], [48 * s, top - 28], [31 * s, top - 15]], fir),
      fill([[0, top], [16 * s, top - 32], [13 * s, top - 11]], fir)];
  });
  return K.place(K.group(stem, leaves), x, y, { scale });
}
function blossom(x, y, size, tint) {
  // One closed, five-lobed flower. The autumn meadow is already in bloom.
  const outline = K.times(20, i => {
    const r = size * [1, .93, .47, .93][i % 4];
    return K.turned([[x, y - r]], i * 18, x, y)[0];
  });
  return fill(outline, tint, "roof");
}

// Four screens separate the seasonal plantings from the passage arrows.
// Their borders are graphic rules, not walls or stretches of coast.
function screen(x, y, tint) {
  const w = 364, h = 414;
  return K.group(
    K.line([...K.box(x, y, w, h), [x, y]], 1.6),
    K.line([...K.box(x + 6, y + 6, w - 12, h - 12), [x + 6, y + 6]], .8),
    K.box(x + 3, y + 3, w - 6, h - 6).map(([u, v], i) => K.place(K.group(
      fill([[0, 0], [41, 0], [32, 6], [10, 6], [6, 10], [6, 32], [0, 41]], tint),
      fill([[8, 8], [20, 13], [15, 15], [13, 20]], ochre),
    ), u, v, { turn: 90 * i })),
  );
}

// Scene 18 names the arched bridge. Draw its rail beneath the exchange
// as a vignette, leaving the messenger's actual course undetermined.
function bridge() {
  const arch = x => 906 - 31 * (1 - (x / 168) ** 2);
  const points = K.times(33, i => [532 + i * 10.5, arch(i * 10.5 - 168)]);
  return K.group(
    fill(K.ribbon(points, 9), blue),
    fill(K.ribbon(points.map(([x, y]) => [x, y - 16]), 4), red),
    K.times(17, i => {
      const [x, y] = points[2 * i];
      return i % 2 ? bar(x - 1, y - 14, 2, 10, ochre) : [
        bar(x - 2, y - 21, 4, 20, red), fill(K.ring(x, y - 23, 3, 3, 8), ochre),
      ];
    }),
    [-1, 1].map(sign => K.place(K.group(
      bar(0, -4, 90, 9, blue), bar(0, -18, 90, 4, red),
      K.times(4, i => bar(20 * i + 16, -17, 4, 22, red)),
    ), 700 + sign * 168, arch(168), { flip: sign < 0 })),
  );
}

// The four screens enlarge details of the buildings and plantings. The
// cartouche stands for the estate when the text gives no quarter. Labels on
// individual features wait for zoom so the two verse exchanges stay legible.
const gardenDetails = {
  estate: ["Rokujō estate", 700, 272, 0, 14],
  gate: ["Carriage gate", 954, 166, 0, 38],
  service: ["Serving room", 949, 243, 0, 18],
  retinue: ["Empress’s household", 500, 244, 0, 19],
  pines: ["Pine fence", 178, 188, 0, 25],
  stores: ["Storehouses", 332, 132, 0, -33],
  northHall: ["Middle wing", 226, 317, 0, 48],
  nearGallery: ["Winter gallery", 348, 342, 0, 22],
  pool: ["Cool spring", 1120, 195, -2, 22],
  shade: ["Black bamboo", 1078, 122, 19, -57],
  track: ["Riding ground", 1259, 148, 0, -56],
  summerHall: ["Summer hall", 1172, 318, 0, 48],
  westWing: ["West wing", 1069, 319, -8, 43],
  corner: ["Corner blind", 1050, 298, 0, -63],
  gallery: ["Viewing gallery", 1301, 339, 0, 20],
  southBay: ["South eaves", 1213, 343, 2, 32],
  eastWing: ["Summer east wing", 1256, 299, 6, -64],
  oldHill: ["Old hills", 176, 744, 0, -9],
  falls: ["Waterfall", 107, 798, 0, -40],
  stream: ["Garden stream", 215, 852, 1, 19],
  meadow: ["Autumn meadow", 305, 814, 0, -47],
  autumnSteps: ["Empress’s steps", 226, 646, 0, 25],
  autumnWing: ["Autumn east wing", 320, 619, 0, 48],
  bridge: ["Arched bridge", 700, 868, 0, -33],
  hill: ["Raised hills", 1074, 754, 3, -27],
  lake: ["Spring pond", 1155, 830, 9, 44],
  island: ["Island cove", 1090, 807, 0, -22],
  pavilion: ["Fishing pavilion", 1255, 821, 0, 47],
  tree: ["Flowering bank", 1280, 779, 0, -57],
  steps: ["Mossy steps", 1174, 647, 0, 29],
  hall: ["Main hall", 1174, 594, 0, -70],
  purple: ["Murasaki’s wing", 1273, 610, 0, -69],
  veranda: ["East passage", 1302, 649, 0, 30],
  child: ["East rooms", 1213, 622, 0, 43],
  bride: ["West rooms", 1100, 626, 0, 39],
  door: ["Dividing door", 1152, 616, 0, 6],
  westGallery: ["West passage", 1046, 649, 0, 30],
};

// Episodes cross the four screens in reading order. Some follow a messenger
// or a person, others follow a view or compare several contributions.
function gardenRoutes(book, route, stop) {
  function trace(key, name, tint, note, steps) {
    const visits = steps.map(([id, place, label, number, words, item]) => {
      const chapter = Number(number.slice(0, 2));
      return stop(key + "/" + id, place, label, "Chapter " + chapter + " · " + number, chapter, words, item);
    });
    book.routes.push({ ...route(name, tint, note, visits), major: false });
  }
  trace("planting", "How the four gardens differ", fir,
    "Chapter 21 · Follow the description from the southeast round to the northwest. The seasons belong to plantings. Only one garden has come into full flower when the estate opens.", [
      ["ground", "spring", "Ground assigned to Genji", "21070401", "In the eighth month the new estate is ready. The empress has the site of her old residence. Genji takes the southeast and the two remaining households are placed north of them."],
      ["hill", "hill", "A landscape built up", "21070402", "High artificial hills and massed spring blossom distinguish this new ground from the older elevations in the empress’s corner."],
      ["water", "lake", "A pond below the hills", "21070402", "The pond lies in a garden chosen for spring. Boats will later bring the women of the other southern household within sight of its banks."],
      ["colour", "tree", "A little autumn in spring", "21070402", "Plum, cherry, wisteria and yellow kerria belong to the spring display. Small groups of autumn plants break up this concentration of one season."],
      ["old", "oldHill", "A different use of height", "21070403", "Here the hills were already in place. The planners add trees selected for the strength of their autumn colour."],
      ["run", "stream", "Water made to carry", "21070403", "Clear water runs a long way through this garden. Stones are added for the sound the current makes around them."],
      ["drop", "falls", "A fall of water", "21070403", "A cascade gives the empress a second way of hearing the movement of water. The arrangement of rocks on the screen is conjectural."],
      ["bloom", "meadow", "Ready on opening day", "21070403", "The wide space planted like an autumn field is already in flower. The comparison with the countryside around Ōi brings a distant landscape inside the capital."],
      ["cool", "pool", "The source of coolness", "21070404", "The northeast has a cool spring. Here the trees have been chosen as much for what they keep out in summer as for what they show."],
      ["wind", "shade", "Air through the stems", "21070404", "The planting in front includes black bamboo. Beyond it the trees give the impression of a wooded retreat. A fence of deutzia encloses another part of the garden."],
      ["division", "stores", "The north side set apart", "21070405", "An earthen wall cuts off the northern part of the northwest quarter for storage. Only the division is specified. The little roof represents the group of storehouses."],
      ["snow", "pines", "A fence for snow", "21070405", "The dividing line is planted thickly with pines to hold a winter view. Elsewhere chrysanthemums offer the prospect of frost in the early morning."],
    ]);
  trace("occupation", "Who moves first?", ochre,
    "Chapter 21 · On the night of the move the four households come apart. The bridge comes into use before the last arrival.", [
      ["first", "spring", "Fifteen carriages", "21070501–02", "The equinoctial move brings the Spring household in a train of fifteen carriages. Genji has tried to keep the occasion modest enough to avoid criticism."],
      ["same", "summer", "The same night", "21070501–03", "Hanachirusato comes that night too. Yūgiri looks after her arrangements, making visible the connection established when she was asked to take a mother’s part for him."],
      ["later", "autumn", "Five or six days later", "21070505–06", "The empress delays her arrival. The barriers between the different households include galleries through which they can keep in touch."],
      ["pick", "meadow", "Flowers as well as leaves", "21070601", "In the ninth month a gust at dusk prompts a gift. The empress sends a box lid with a mixture of flowers and coloured leaves."],
      ["cross", "bridge", "The girl in purple", "21070602", "The messenger in layers of purple and russet crosses corridors and an arched bridge. Her manner of carrying the message shows where she was trained."],
      ["miniature", "spring", "A landscape to send back", "21070603–08", "Murasaki replies to a garden’s worth of colour with a little evergreen landscape. A pine that cannot fade is also a pine made by hand."],
      ["last", "winter", "A quiet arrival in the tenth month", "21070610", "The Akashi lady comes after the others. For the sake of her daughter, Genji makes sure there is little to distinguish her arrangements from theirs."],
    ]);
  trace("host", "A new sister in Summer", blue,
    "Chapters 22–23 · Follow Ukon’s news into the estate, then continue Genji’s New Year round beyond Hanachirusato’s rooms.", [
      ["ukon", "gate", "Ukon comes back from Hase", "22040101", "Even the woman who carries the news is daunted by the space inside the gate and the press of carriages. She waits through the night before reporting her discovery."],
      ["choice", "spring", "Whose daughter?", "220402–03", "Ukon has found Yūgao’s daughter. Genji sees no advantage in adding another child to the minister’s crowded family and offers to receive her himself."],
      ["tell", "purple", "The story told to Murasaki", "22040501–02", "Murasaki now hears of the old relationship with Yūgao. She objects to the length of time he has kept it from her."],
      ["charge", "summer", "A second charge", "22040602–04", "In the tenth month Tamakazura enters Rokujō. Genji asks Hanachirusato, already responsible for Yūgiri, to teach the newcomer what she needs in the capital."],
      ["brother", "westWing", "An offer from a younger brother", "22040901–06", "Yūgiri wishes he had been called upon to help with the move. The servants who know the girl’s parentage find his good manners painfully out of place."],
      ["quiet", "summerHall", "At the turn of the year", "23010301–04", "Genji and Hanachirusato can talk easily about the past year. Their conversation ends when he goes on to the west wing."],
      ["invitation", "westWing", "A music lesson proposed", "23010401–07", "The young woman’s attendants and furnishings are already in good order. He suggests that Tamakazura come over and study music with the little girl."],
      ["door", "nearGallery", "The scent at the door", "23010501", "At dusk he pushes open the nearby gallery door. Fragrance reaches him through the blind before he can see the Akashi lady."],
      ["papers", "winter", "Writing left by the inkstone", "23010502–08", "Her private copies of poems are mixed with a verse of her own. He can see how much the first letter from her daughter meant to her."],
      ["dark", "spring", "Before dawn", "23010509", "His stay has provoked comment among the women of the southern residence. He is already on his way back in the dark, leaving the Akashi lady restless."],
    ]);
  trace("boats", "The answer by water", "#196474",
    "Chapter 24 · The empress’s women see Spring by boat. The following day the route reverses as Murasaki sends offerings for the empress’s service.", [
      ["challenge", "autumn", "Guests in place of the empress", "24010102", "The empress is at home on leave. She cannot come over casually to admire the flowers. Her young attendants can accept the invitation in her place."],
      ["headland", "hill", "Round the dividing hill", "24010102", "A mound makes a barrier between quarters that actually share the water. Boats can round the point. The two framed gardens show separate views of this connected landscape."],
      ["launch", "lake", "Dragon and bird prows", "24010103", "Elaborate prows, poles and the boat boys’ foreign dress make a crossing between neighbouring households feel like a journey abroad."],
      ["inlet", "island", "The house at a distance", "24010104", "They draw in behind the rocks of the island cove. The shore seems far away. Even the isolated standing stones look arranged for a picture."],
      ["reflections", "tree", "A second flowering", "24010105–09", "Reflected kerria appears to flower under water. In the women’s poems the pond seems to reach the shallows of Ide and drops from the poles scatter like petals."],
      ["land", "pavilion", "An unwilling landing", "24010201", "At dusk the boats bring the women to a fishing pavilion. The spare decoration is part of the reception. They have hardly had enough time afloat."],
      ["music", "steps", "Musicians on the moss", "24010202–04", "Torches in the garden allow music to continue after dark. The players below the steps answer the strings above them. The gathering lasts until morning."],
      ["offering", "hill", "Eight girls set out", "24010403–04", "For the empress’s service the next day, four birds and four butterflies carry cherry in silver vases and kerria in gold. They put out from the hillside at Spring."],
      ["wind", "autumnSteps", "Petals in the wind", "24010404–05", "Cherry petals blow free as the boat comes into view. A gallery serves as a dressing room. At the steps the children hand over flowers for the altar."],
      ["smile", "autumn", "The delayed reply", "24010501–08", "The empress recognises a second answer to her autumn leaves in Murasaki’s verse about butterflies and a cricket. Her own reply imagines a screen of double kerria."],
    ]);
  trace("sight", "Who gets to look?", red,
    "Chapters 25–27 · A visitor sees Tamakazura for a moment. Later the women themselves can watch an entire afternoon of competition from the galleries.", [
      ["visitor", "westWing", "The prince calls", "250102–03", "At dusk the prince visits Tamakazura. Genji’s offers to advise her only make it harder for her to find a place where she can keep her distance."],
      ["light", "corner", "A sudden light", "25010305–25010403", "She lies near a screen at the edge of the inner room. As the curtain lifts, fireflies hidden in thin material suddenly show her profile behind her fan."],
      ["fifth", "westWing", "Advice on the fifth day", "25020101–02", "On his way to the riding ground Genji asks how late the prince stayed. The man who arranged the glimpse now counsels her against letting a visitor get too close."],
      ["host", "summerHall", "A stop with Hanachirusato", "25020201–05", "He looks in on her and urges the younger women to open the gallery doors for the competition. The riding ground is close enough to see."],
      ["screens", "gallery", "Screens at the openings", "25020205–07", "Girls come from the other wing. Green blinds and rows of screens shelter the spectators at the doors. Clothing gives away which household a girl comes from."],
      ["match", "track", "Archery on horseback", "25020210–11", "Genji joins the princes in the afternoon. Even the grooms are dressed for the occasion. The onlookers can enjoy the show without understanding the scoring."],
      ["distant", "spring", "A longer view", "25020212", "The view carries all the way to the southern quarter. The women there can watch too, until darkness puts an end to the spectacle."],
      ["stay", "summer", "After the guests go", "25020301–02", "Genji stays with Hanachirusato that night. The conversation turns back to the prince and the question of what she managed to see."],
      ["heat", "pavilion", "A summer gathering", "26010101–02", "On a hot day Genji and Yūgiri take the air in an eastern fishing pavilion. Fish brought in from the rivers are prepared before them. The screen uses one roof for the waterside scenes."],
      ["flame", "westWing", "An autumn fire renewed", "27010201–02", "By early autumn the music lessons run late. Worried by the impression his long stay makes, Genji prepares to go but first asks for a dying garden fire to be rekindled."],
    ]);
  trace("storm", "Two rounds after the wind", "#495577",
    "Chapter 28 · The storm opens a view for Yūgiri, then gives him work as a son and messenger. After his night away he and Genji make overlapping rounds.", [
      ["fence", "meadow", "Bark and peeled wood", "28010101–03", "Alternating fence materials set off the empress’s flowers. Just as the display reaches its height, an exceptionally strong wind starts up."],
      ["bend", "spring", "The southern garden hit", "28010201", "The women have been tending the plants. The force of the gusts bends the bush clover and scatters even the drops of dew."],
      ["glimpse", "veranda", "An opening in the east passage", "28010202–09", "Yūgiri looks over a low screen through an open door and sees Murasaki. When the wind opens the lattice it exposes the watcher in turn."],
      ["repair", "summer", "Back from Sanjō", "28010404–08", "At dawn he worries that staff will have gathered at Genji’s residence. He goes to the frightened Hanachirusato first and calls men to make repairs."],
      ["rail", "steps", "The rail before sunrise", "28010408–10", "At the southern building the shutters are still down. Looking out from the railing he sees trees down on the artificial hill, with bark shingles, tiles and pieces of fence scattered about."],
      ["message", "autumnWing", "Across the middle gallery", "28010507–28010601", "Genji asks after the empress. Yūgiri passes through a door in the middle gallery and stands on the south side of her eastern wing, looking across to the main building."],
      ["dew", "meadow", "Dew for the insects", "28010603", "He sees groups of girls moving through the mist with coloured insect cages. They go among the grasses for dew and bring back stems of pinks."],
      ["father", "autumn", "Genji comes himself", "28020105–16", "Genji follows with his own call. While his father goes inside, Yūgiri finds the women at the gallery door in a mood quite different from his own."],
      ["north", "winter", "Through to the north", "28020201", "In the Akashi lady’s quarter there is little sign of male staff. Older women work among the grasses while girls try to restore the damaged flowers and morning glory vines."],
      ["mirror", "westWing", "A late awakening", "28020301", "The wind kept Tamakazura awake. When Genji reaches her in Summer’s west wing she has only just got to her mirror."],
      ["corner", "corner", "A deliberate second look", "28020401", "This time Yūgiri raises the corner blind himself. A screen behind it is out of place and the clearing away of obstacles gives him a view of Genji with Tamakazura."],
      ["cloth", "summerHall", "Work indoors", "28020501", "Genji moves on to Hanachirusato. Among the older women sewing, younger women stretch silk floss. The cold morning has turned their attention to clothing."],
    ]);
  trace("scent", "Scents tried on a wet evening", "#875d27",
    "Chapter 32 · Reconstruct the contest by following the preparations and comparing the sources of the blends. The judge stays in Spring.", [
      ["secret", "purple", "A recipe kept apart", "32010105–09", "After the materials have been distributed, Murasaki sets up a private workspace in the east wing. A recipe handed down from a prince is kept from her competitor."],
      ["plum", "tree", "A branch against a tree", "32010201–06", "Red plum is at its height near the house. A letter from the former priestess arrives on a nearly spent branch, accompanied by two glass vessels."],
      ["dig", "westGallery", "What lies beside the water", "32010307–08", "Genji’s own two mixtures have been buried beside the water issuing from under the western passage. Koremitsu’s son digs them up for the trial."],
      ["spring", "spring", "The smell of plum", "32010311–14", "Murasaki offers three blends. The prince singles out the unexpected sharpness in her plum fragrance as particularly suited to the current breeze."],
      ["lotus", "summer", "A single blend", "32010315", "Hanachirusato has avoided an elaborate competition. She offers one lotus-leaf scent whose quiet effect catches the judge’s attention."],
      ["robe", "winter", "For perfuming clothes", "32010316", "The Akashi lady has a different strategy for the seasonal contest. She draws on transmitted recipes for scenting garments, including the blend called Hundred Paces."],
      ["music", "spring", "A judge without enemies", "32010317–32010404", "Genji teases the judge for finding merit everywhere. Once the rain stops, fragrances from the garden mingle and the men take up their instruments."],
      ["ceremony", "autumn", "Robes by lamplight", "32020101–02", "Genji’s daughter goes to the empress’s western residence for her coming of age. Murasaki and the empress meet face to face. Even in the dim lamplight the empress can see the girl’s beauty."],
    ]);
  trace("birth", "A marriage and a confinement", "#834647",
    "Chapter 34 · The Third Princess moves into the west side. The Akashi daughter returns to the east side. A door between them and a move north change who can see whom.", [
      ["bride", "bride", "The west side fitted out", "34060101–02", "A bed is prepared in the western part of the main residence. Lodgings for the princess’s attendants extend through two wings and their connecting galleries."],
      ["wait", "purple", "Three nights of waiting", "34060301–34060405", "Murasaki sees to the scenting of Genji’s robes for the nights he must spend with the new bride. Her composure gives little indication of how late she lies awake."],
      ["dream", "bride", "The dream of Murasaki", "34060601–02", "Genji wakes in alarm and leaves before daybreak. The women near the young princess can see the light reflected from the snow as he pushes the door open."],
      ["return", "child", "The consort returns", "34080101–03", "The young consort’s pregnancy brings her back from court. Her rooms are on the east side of the main building occupied by the princess."],
      ["open", "door", "An introduction at the door", "34080201–02, 34080401–02", "Murasaki uses a visit to her foster daughter to arrange an introduction. The intervening door opens and she meets the Third Princess."],
      ["move", "winter", "A safer place nearby", "34100101–02", "Diviners recommend a move as the birth approaches. Genji does not want the mother far away. The Akashi lady’s northwest quarter offers a solution."],
      ["women", "northHall", "Mother, daughter and grandmother", "34100102–341004", "The expectant mother takes the middle wing. Her grandmother, now an old nun, comes close enough to tell stories of the past, to the embarrassment of the Akashi lady."],
      ["birth", "winter", "An heir behind the main house", "34100501–02", "The baby is a boy. A less public part of the estate now has to accommodate the celebrations of an imperial birth. The family decides to move again."],
      ["sixth", "child", "A return on day six", "34100601–34100703", "They return to the usual residence before the seventh night’s gifts arrive from court. The great-grandmother who has seen the boy now finds it hard to see him again."],
    ]);
  trace("blind", "The ball and the cat", "#813f2f",
    "Chapters 34–36 · A game draws the players south. One brief opening in the blinds has consequences for the Third Princess and her child.", [
      ["north", "summer", "News of a game", "34130401–06", "Kashiwagi is among the callers. News comes that Yūgiri is watching a group play kickball in the northeastern quarter."],
      ["call", "hall", "An invitation south", "34130410–13", "Genji calls the players over. The east side of the main house is quiet because the consort has taken her baby away."],
      ["shade", "tree", "The game moves under a cherry", "34130504–06", "Kashiwagi’s skill stands out. The players shift to the cherry facing the steps. Genji and the prince watch from the corner railing."],
      ["steps", "steps", "Out of the game", "34130601–02", "Petals fall over Yūgiri. He breaks a little branch and sits partway up the steps. Kashiwagi follows him."],
      ["cat", "bride", "A cord catches", "34130701–341308", "A larger cat pursues a small imported one. Its long cord catches, and the struggling animal pulls up one end of the blind. Kashiwagi sees the Third Princess."],
      ["return", "spring", "Looking for that cherry again", "35010104–05", "He joins the company gathering for archery. One reason to come is the hope that seeing the cherry near her rooms will give him some relief."],
      ["night", "bride", "Few attendants nearby", "35070405–35070502", "While the women are busy preparing for a festival, Kashiwagi gets into the room. The princess wakes expecting Genji. When she recognises a stranger her calls go unanswered."],
      ["discover", "hall", "A letter by the bedding", "35090501–06", "During a later visit Genji looks for a lost fan. A glimpse of thin green paper amid the disordered bedding gives him an explanation for the pregnancy."],
      ["vows", "bride", "A night visit from her father", "36010503–05, 360201–03", "The princess gives birth to a boy at sunrise. Her illness brings the retired Suzaku down from the mountain. He agrees to let her take vows."],
    ]);
  trace("sounds", "What carries through a blind", "#4b5f75",
    "Chapters 35, 37 and 38 · A concert, an inherited flute and the sounds at a nun’s altar give three different reasons for people to gather in Spring.", [
      ["trees", "tree", "Buds and a quiet afternoon", "35040101–02", "The plum is coming into flower. Before preparations for Suzaku’s celebration take over, Genji suggests trying the instruments together without the publicity of a rehearsal."],
      ["players", "hall", "Four women in concert", "35040103–07, 35040401–02", "Only attendants with an ear for music are wanted in the main hall. Yūgiri listens closely to the sound of the Japanese zither among the four parts."],
      ["lift", "purple", "A little prince demands a ride", "37030106–12", "Yūgiri comes to Rokujō after dreaming of Kashiwagi. Niou asks to be carried past the blind. He promises to cover Yūgiri’s face with his sleeve."],
      ["children", "child", "A face at the blind", "37030201–37030302", "In the consort’s rooms the Second Prince competes with Niou for attention. Yūgiri sees Kaoru at the blind. He draws the boy closer with a fallen flowering branch and looks at the shape of his eyes."],
      ["flute", "purple", "A claim to the flute", "37030401–37030501", "The conversation moves to the wing. Yūgiri speaks of Kashiwagi. Genji claims custody of the flute and explains how it once came into the dead man’s possession."],
      ["field", "westGallery", "A field beside the passage", "38020101–05", "By autumn a strip beside the dividing wall and the west gallery is laid out as open country. A shelf for ritual offerings belongs to the new life of the princess and her nuns."],
      ["insects", "bride", "At the altar", "38020201–05", "At the full moon Genji hears the sounds of water and vessels as the young nuns bring flowers. Among the insects it is the bell cricket that makes itself most clearly heard."],
      ["listeners", "spring", "A sound that draws guests", "38020301–03", "Visitors follow the sound of strings. A cancelled moon gathering at the palace sends more courtiers here, where the talk turns to the different voices of the insects."],
    ]);
  trace("after", "The houses Murasaki leaves", blue,
    "Chapters 41–42 · The setting of the opening of chapter 41 is debated. Begin at the railing in 41010510, which the Reiwa notes place at Rokujō, and continue with the households left after Genji’s death.", [
      ["railing", "veranda", "Looking both ways", "41010510–12", "At a corner railing Genji looks across the garden and back inside the blinds. The quiet furnishings and clothes make the loss as visible indoors as among the flowers."],
      ["prayer", "bride", "At the princess’s rooms", "41010601–04", "The boys run about heedless of the season. The princess is reading scripture. Genji thinks the flowers might still have a use as offerings."],
      ["confide", "winter", "On to the Akashi lady", "41010701–410108", "At dusk he goes directly to the Akashi lady, who has not seen him for some time. With her he can speak of the attachment he had meant to overcome."],
      ["clothes", "summer", "The change of clothes", "41020101–02", "A new season brings clothes and a poem from Hanachirusato. She asks whether a change of dress might bring the old days to mind."],
      ["papers", "spring", "Sorting the letters", "41030301–02", "As he prepares to withdraw, Genji has old letters destroyed. In a hand that still seems freshly written he measures the distance back to the years at Suma."],
      ["princess", "purple", "Rooms for a sister", "42010201", "After Genji’s death the princess keeps the east wing of the south quarter arranged just as it was. The furniture that remains carries a memory of Murasaki."],
      ["prince", "hall", "Rooms for a brother", "42010201", "The princess’s brother sometimes uses the main hall of the same quarter. The children have different claims on rooms that once belonged to one household."],
      ["relocation", "summer", "A new occupant", "42010301–04", "Hanachirusato inherits a residence at Nijō. Yūgiri moves the Ichijō princess into the northeast quarter and divides his nights between here and Sanjō, determined to keep the estate alive."],
    ]);
  trace("match", "A rival marriage at Rokujō", "#745126",
    "Chapters 46–49 · The Uji story reaches back into the estate. A move after a fire brings Kaoru close to Niou. Yūgiri wants the prince for his own daughter.", [
      ["fire", "estate", "Sanjō burns", "46050308", "The Third Princess moves back to Rokujō. The disruption keeps Kaoru away from Uji. The chapter names the estate without fixing her new rooms."],
      ["interest", "summer", "An obstacle to a hidden marriage", "47040802", "Niou cannot quietly install Naka no Kimi here. The minister in residence resents the prince’s lack of interest in his Sixth Lady. His household occupies the northeast in chapter 42."],
      ["shine", "summerHall", "The eastern house prepared", "49030101–03", "Every detail of the eastern residence is ready for the Sixth Lady’s marriage. When the moon rises without Niou, Yūgiri sends his son to fetch him."],
      ["arrive", "summer", "The scent of the bridegroom", "49030301–02", "Niou makes much of his appearance and perfumes his robes for the occasion. A splendid reception awaits him at Rokujō."],
      ["seating", "southBay", "Seats under the eaves", "49030703–05", "On the third night his seat is on the eastern side under the south eaves of the main hall. The tables are ready before he can be persuaded to come out."],
      ["retinue", "eastWing", "The escort is received", "49030708–09", "In the east wing the attendants are entertained in turn. The garments and accessories distributed there differ with the ranks of the men who receive them."],
      ["return", "spring", "A retreat across the estate", "49040301–02", "Niou can stay in his old southern quarter by day. Slipping away to Nijō is much harder now, and at dusk he has obligations to the new bride."],
    ]);
  trace("open", "Another letter seen in passing", "#61587d",
    "Chapters 51–52 · Follow Kaoru and Niou back from the Uji story into the crowded estate. Both a former attendant and Kaoru remember Ukifune here.", [
      ["visit", "estate", "The empress at home", "51060206–11", "The Akashi empress is staying at Rokujō and has been ill. The princes and senior courtiers have gathered. Kaoru comes with few outriders."],
      ["watch", "service", "A letter at the door", "51060212–14", "In the serving room Niou takes a letter. Kaoru sees the close writing on thin red paper as he leaves the empress. He coughs to warn the absorbed reader that the minister is coming."],
      ["report", "gate", "When the torches are lit", "51060301–05", "As the company leaves, Kaoru calls his attendant forward. The man reports tracing a reply from Uji to Niou’s household. The gate stands for departure, whose exact point is unspecified."],
      ["rites", "estate", "At the height of lotus season", "52050201–02", "Separate days of readings honour Genji and Murasaki. When the service ends the fittings come down. The work of resetting the rooms leaves partitions out of place."],
      ["princess", "westGallery", "A temporary retreat", "52050202", "The First Princess is in a western passage while the rooms are put in order. Tired attendants have gone to their own quarters. The passage shown is schematic."],
      ["search", "pavilion", "The monk has already left", "52050202", "Kaoru goes towards a fishing pavilion to speak to one of the departing monks, only to find them all gone. No particular pavilion is named."],
      ["cool", "lake", "By the water", "52050202–03", "He takes the air beside the pond. A rustle and a narrow gap in a sliding partition draw his attention to rooms with screens set at angles."],
      ["ice", "westGallery", "Ice held in paper", "52050301–04", "Kaoru catches sight of the princess reaching for ice. A woman remembers leaving the partition open on an errand and hurries back to it."],
      ["crowd", "estate", "Every gallery full", "52060308–09", "With the empress in residence, even women who seldom attend her are here. The wings and corridors fill again under Yūgiri’s care."],
      ["watcher", "retinue", "The former attendant looks out", "52060404–05", "Watching Kaoru and Niou from concealment, Ukifune’s former attendant wishes her mistress could have survived with either man. This screen marks the empress’s service household. Her hiding place is unspecified."],
      ["dusk", "estate", "Flowers at dusk", "52060601–07", "Leaning against an eastern railing, Kaoru looks out at the flowering grasses. A rustle betrays a woman moving between rooms. Niou asks who it is. Kaoru is angry at how readily he gets an answer."],
      ["sisters", "westGallery", "Three women remembered", "52060801–52060908", "A call at a corner room in a western wing brings the Uji sisters to mind. A dragonfly that seems to vanish as soon as it is seen becomes Kaoru’s image for the woman he believes lost.", "refusal"],
    ]);
}

// Only the opening exchanges are inked permanently. Later passages appear
// with their own journey. Interruptions keep changes of date or observer
// from turning into a corridor across the estate.
function gardenPassages(passages, label) {
  const connect = (from, to, ...via) => passages.push({ from: label[from], to: label[to], directed: true, mode: "land", via });
  const water = (from, to, ...via) => passages.push({ from: label[from], to: label[to], directed: true, mode: "river", via });
  const pause = (from, to, why, name) => passages.push({
    from: label[from], to: label[to], directed: true, break: why, ...(name && { names: [name] }),
  });
  connect("spring", "hill", [984, 683], [1002, 732]);

  connect("lake", "tree", [1194, 805], [1242, 789]);
  pause("tree", "oldHill", "The description turns to the empress’s garden.");
  connect("oldHill", "stream", [148, 786], [157, 841]);
  connect("stream", "falls", [163, 855], [107, 842]);
  connect("falls", "meadow", [155, 802], [238, 780]);
  pause("meadow", "pool", "The next planting is in the northeast.");
  connect("pool", "shade", [1090, 185], [1070, 150]);
  pause("shade", "stores", "The account turns to Winter.");
  connect("stores", "pines", [315, 164], [234, 172]);
  pause("summer", "autumn", "The empress delays her move by several days.");
  connect("autumn", "meadow", [405, 715], [349, 772]);
  connect("meadow", "bridge", [385, 826], [451, 888], [528, 892], [630, 869]);
  connect("bridge", "spring", [764, 867], [861, 885], [978, 868], [979, 720]);
  connect("gate", "spring", [970, 215], [980, 301], [983, 511]);
  connect("spring", "purple", [1009, 669], [1163, 673], [1256, 656]);
  pause("purple", "summer", "The girl arrives in the tenth month.");
  connect("summer", "westWing", [997, 349], [1033, 343]);
  pause("westWing", "summerHall", "The account turns from the new arrival to Genji’s New Year visits.", "A new sister in Summer");
  connect("westWing", "summerHall", [1090, 336], [1150, 337]);
  connect("summerHall", "westWing", [1151, 341], [1079, 343]);
  connect("westWing", "nearGallery", [1022, 342], [932, 310], [793, 302], [607, 303], [469, 310]);
  connect("nearGallery", "winter", [384, 354], [420, 350]);
  water("autumn", "hill", [482, 786], [618, 841], [779, 841], [959, 809]);
  water("hill", "lake", [1052, 785], [1061, 828]);
  water("lake", "island", [1125, 834], [1104, 826]);
  water("island", "tree", [1130, 805], [1185, 818], [1236, 797]);
  water("tree", "pavilion", [1284, 803], [1274, 821]);
  connect("pavilion", "steps", [1233, 778], [1202, 728]);
  pause("steps", "hill", "The next day the girls set out with the offerings.");
  water("hill", "autumnSteps", [991, 795], [840, 838], [613, 843], [422, 766], [274, 679]);
  connect("autumnSteps", "autumn", [293, 668], [396, 666]);
  connect("westWing", "corner", [1053, 321]);
  pause("corner", "westWing", "Genji calls again on the fifth day.");
  connect("summerHall", "gallery", [1211, 343], [1263, 343]);
  connect("gallery", "track", [1316, 282], [1313, 191]);
  connect("track", "spring", [1336, 209], [1342, 473], [1057, 479], [983, 516]);
  pause("summer", "pavilion", "A hot day in chapter 26 brings another party to the water.");
  pause("pavilion", "westWing", "By early autumn the evening scene has moved to Tamakazura.");
  pause("meadow", "spring", "The wind reaches another garden.");
  connect("spring", "veranda", [1020, 676], [1173, 677], [1282, 664]);
  pause("veranda", "summer", "Yūgiri spends the intervening night away at Sanjō.");
  connect("summer", "steps", [980, 394], [981, 588], [1027, 664], [1115, 670]);
  connect("steps", "autumnWing", [1023, 676], [867, 710], [683, 722], [499, 684], [372, 667]);
  connect("autumnWing", "meadow", [356, 661], [368, 727]);
  pause("meadow", "autumn", "The account returns to Genji, who comes to call in person.");
  connect("autumn", "winter", [418, 557], [417, 405]);
  connect("winter", "westWing", [572, 299], [795, 303], [977, 347]);
  connect("corner", "summerHall", [1075, 339], [1140, 342]);
  connect("purple", "tree", [1310, 666], [1312, 743]);
  connect("tree", "westGallery", [1214, 735], [1084, 721], [1036, 687]);
  connect("westGallery", "spring", [1003, 666], [972, 651]);
  pause("summer", "winter", "The judge turns to the Akashi lady’s contribution.");
  connect("bride", "purple", [1138, 655], [1210, 658], [1266, 638]);
  connect("purple", "bride", [1228, 582], [1143, 586]);
  connect("bride", "child", [1128, 606], [1189, 607]);
  connect("child", "door", [1187, 631]);
  connect("door", "winter", [1019, 666], [952, 599], [717, 427], [532, 368]);
  connect("winter", "northHall", [411, 350], [286, 351]);
  connect("northHall", "winter", [303, 313], [402, 316]);
  connect("winter", "child", [590, 350], [834, 470], [981, 628], [1046, 676], [1202, 663]);
  connect("summer", "hall", [980, 399], [980, 531], [1021, 598]);
  connect("hall", "tree", [1223, 662], [1260, 720]);
  connect("tree", "steps", [1225, 718], [1187, 668]);
  connect("steps", "bride", [1122, 649]);
  pause("bride", "spring", "Kashiwagi returns for the archery gathering in chapter 35.", "The ball and the cat");
  connect("bride", "spring", [1042, 652], [990, 660]);
  connect("spring", "bride", [1004, 657], [1068, 653]);
  connect("bride", "hall", [1124, 595]);
  connect("hall", "bride", [1148, 626]);
  connect("tree", "hall", [1244, 717], [1198, 652]);
  pause("hall", "purple", "Yūgiri brings a flute to the estate in chapter 37.");
  connect("purple", "child", [1253, 634]);
  connect("child", "purple", [1239, 614]);
  pause("purple", "westGallery", "The scene changes to the nun’s garden in autumn.");
  connect("westGallery", "bride", [1072, 649]);
  connect("veranda", "bride", [1267, 661], [1134, 660]);
  connect("bride", "winter", [984, 626], [848, 511], [696, 429], [527, 367]);
  pause("winter", "summer", "Hanachirusato sends a change of clothes when summer comes.");
  pause("summer", "spring", "Later in the year Genji begins to put his papers in order.");
  connect("purple", "hall", [1234, 642], [1181, 633]);
  connect("hall", "summer", [1061, 564], [985, 480], [979, 381]);
  connect("estate", "summer", [798, 305], [883, 307]);
  connect("summer", "summerHall", [1006, 349], [1121, 350]);
  connect("summerHall", "summer", [1114, 301], [1008, 306]);
  connect("summer", "southBay", [1038, 358], [1189, 359]);
  connect("southBay", "eastWing", [1250, 337]);
  connect("eastWing", "spring", [1242, 367], [1001, 466], [980, 556]);
  connect("estate", "retinue", [612, 275], [506, 263]);
  connect("retinue", "estate", [546, 287], [648, 294]);
  connect("estate", "service", [795, 271], [890, 269]);
  connect("service", "gate", [943, 218], [949, 189]);
  pause("gate", "estate", "The next scene follows the loss of Ukifune in chapter 52.");
  connect("estate", "westGallery", [796, 335], [975, 445], [982, 597]);
  connect("westGallery", "pavilion", [1019, 716], [1150, 777], [1217, 785]);
  connect("pavilion", "lake", [1236, 847], [1181, 850]);
  connect("lake", "westGallery", [1075, 776], [1033, 711]);
  pause("westGallery", "estate", "The account widens to the empress’s household.");
}

// The screens are miniature views. The water below the exchange is a cut
// through the shared southern pond. Keep its edge inside the two frames.
function southernWater() {
  return K.smooth([[418, 831], [463, 817], [535, 831], [604, 820], [687, 837],
    [754, 829], [833, 819], [889, 831], [967, 823], [981, 843], [958, 859],
    [900, 865], [874, 885], [799, 898], [734, 915], [615, 906], [562, 913],
    [526, 892], [488, 886], [448, 861], [419, 856]], 15, true);
}

// Chapter 24 · Boats decorated in the Chinese manner. Give the dragon
// prow a raised snout and horns. The decorated cabin sits low in the hull.
function pleasureBoat(x, y, scale) {
  return K.place(K.group(
    bar(-24, -29, 44, 20, ivory, "masonry", "horizontal"),
    K.times(4, i => bar(i * 14 - 24, -30, 2.5, 19, red)),
    fill([[-35, -29], [-18, -34], [-12, -39], [10, -39], [18, -33], [33, -29], [22, -25], [-25, -25]], fir, "roof"),
    bar(-14, -41, 28, 3.5, ochre),
    fill([[-56, -21], [-38, -15], [30, -15], [45, -23], [38, -6], [21, 0], [-32, 0], [-49, -10]], red, "roof"),
    bar(-41, -12, 75, 4, ochre),
    K.line([[-33, -25], [-17, -7], [-5, 6]], 1.4),
    fill([[36, -12], [38, -30], [33, -43], [42, -35], [49, -47], [47, -34],
      [59, -30], [58, -25], [47, -26], [47, -14], [40, -7]], ochre),
    fill(K.ring(45, -31, 2, 2, 8), blue),
  ), x, y, { scale });
}
function gatesAndGardens(rock) {
  const ridge = (x, y, w, tint) => K.place(K.group(
    fill([[-52, -8], [-31, -12], [-22, -24], [22, -24], [31, -12],
      [52, -8], [41, -3], [-41, -3]], tint, "roof", "diagonal"),
    bar(-25, -26, 50, 4, blue), bar(-38, -4, 76, 4, ochre),
  ), x, y, { scale: w / 104 });
  return K.group(
    // Gate shown apart from the four quarters. Ukon enters in 22040101.
    K.place(K.group(
      bar(893, 185, 76, 5, blue), [899, 953].map(x => [
        bar(x, 152, 9, 34, red), bar(x - 3, 180, 15, 6, ochre),
        bar(x - 4, 150, 17, 6, fir),
      ]),
      bar(909, 156, 43, 4, red), ridge(931, 151, 94, blue),
    ), 395, 70, { scale: .6 }),
    // Storehouses beyond Winter’s fence and wall, 21070405.
    bar(297, 134, 69, 29, ivory, "masonry", "horizontal"),
    bar(318, 139, 25, 22, blue), bar(329, 139, 3, 22, ochre),
    ridge(332, 134, 92, blue), bar(276, 151, 101, 18, "#c4a06a", "masonry"),
    bar(273, 150, 107, 4, blue),
    // A target marks the sight line from the gallery to the riding ground,
    // not a measured position on a reconstructed course. 25020204–12.
    [0, 1].map(i => K.line([[1203, 179 + i * 9], [1319, 179 + i * 9]], 2)),
    K.times(6, i => bar(1208 + i * 21, 174, 3, 22, ochre)),
    [-1, 1].map(sign => fill(K.ribbon([[1264, 122], [1264 + 28 * sign, 194]], 6), blue)),
    [34, 24, 15, 6].map((r, i) => fill(K.ring(1264, 131, r, r, 32), [ivory, red, ivory, blue][i])),
    // Insect cage carried into the dew after the storm, 28010603.
    K.line(K.arc(342, 780, 11, 12, 180, 360), 1.5),
    bar(321, 784, 42, 35, ivory, "masonry"),
    K.times(8, i => bar(323 + i * 5, 782, 1.6, 37, fir)),
    [779, 812].map(y => bar(317, y, 50, 6, red)),
    // Cove rocks and the pavilion, 24010104 and 24010201.
    rock(1074, 808, .84), rock(1090, 812, .63), rock(1057, 811, .35),
    [1225, 1268].map(x => bar(x, 806, 4, 39, red)),
    bar(1215, 834, 67, 6, blue), bar(1219, 824, 56, 3, ochre),
    K.times(5, i => bar(1222 + 12 * i, 824, 2, 10, ochre)), ridge(1248, 810, 75, fir),
    pleasureBoat(1157, 838, .72),
    [477, 914].map((x, i) => pleasureBoat(x + 22, 859 - i * 2, .63)),
    K.times(3, i => K.line(K.arc(703, 879, 48 + i * 23, 10 + i * 5, 15, 165, 20), 1, "canal")),
    // Low banks visible between the gardens.
    rock(577, 849, .86), rock(591, 851, .43), rock(808, 836, .62),
  );
}

function gardens() {
  const { sheet, book, cite } = view("-gardens", "Pines at Rokujō",
    "Who decides when to answer? Genji advises Murasaki to wait for spring before answering a gift of autumn leaves. At New Year he urges his daughter to write straight away. Follow the boats for Murasaki’s later answer. Zoom into the four screens for the rooms and gardens, then revisit them with Yūgiri, Niou and Kaoru.",
    "North is up. Chapter 21 fixes the quarters and plantings. The screens combine moments from chapters 21–52. Buildings, distances, paths, colours and contours are schematic. The permanent arrows show two exchanges and a visit. Journeys can also follow a view, a comparison or a letter. The boat routes cross the water that links the two southern gardens. The gate and service rooms beside the title have no fixed quarter. The final exchange in chapter 54 takes place away from Rokujō.",
    { chart: "land", climate: "none", survey: true, allEstimated: true, cartouche: [747, 117], compass: [492, 155] });
  const a = {
    winter: [450, 330], summer: [950, 330], autumn: [450, 635], spring: [950, 635],
    leaves: [700, 702], box: [700, 814], song: [746, 389], answer: [655, 561], visit: [969, 477],
  };
  const label = { winter: "Winter quarter", spring: "Spring quarter", autumn: "Autumn quarter", summer: "Summer quarter" };
  for (const [key, [name, x, y]] of Object.entries(gardenDetails)) {
    a[key] = [x, y];
    label[key] = name;
  }
  const route = (name, tint, note, visits) => ({
    name, tint, major: true, note, visits, stops: visits.map(v => v.place), refs: unique(visits.flatMap(v => v.refs)),
  });
  const stop = (id, quarter, tag, locator, keys, note, item) => ({
    id, place: label[quarter], label: tag, ...cite(locator, keys, note),
    links: item ? [{ label: "Read the exchange", hash: "#genji?item=" + item }] : [],
  });
  const month = "Chapter 21 · Otome, scenes 17–18", box = "Chapter 21 · Otome, scene 18";
  book.routes = [
    route("Leaves for a pine", ochre, "Chapter 21 · In the ninth month a girl crosses the galleries and an arched bridge. Murasaki’s reply delights the empress.", [
      stop("leaves/gift", "autumn", "Leaves in a box lid", month, [garden, autumn],
        "The empress’s southwest garden has old hills, a stream and a waterfall. The meadow is already in flower in the eighth month. In the ninth the empress sends Murasaki a box lid full of leaves and flowers. Her poem teases the woman who prefers spring."),
      stop("leaves/pine", "spring", "Murasaki’s answer", box, autumn,
        "Murasaki makes a tiny landscape with rocks and moss. Her reply invokes the constant colour of a pine rooted in stone. The little pine is artificial."),
      stop("leaves/return", "autumn", "Too quick for Genji?", box, autumn,
        "The empress admires the speed of the reply. Only then do we hear Genji suggest that Murasaki wait to answer until spring blooms."),
    ]),
    route("The first call", fir, "Chapter 23 · The New Year message crosses the estate from Winter to Spring. This time Genji wants an immediate answer.", [
      stop("call/pine", "winter", "The artificial branch", "Chapter 21 · scenes 17–18 and chapter 23 · 23010201–02",
        [garden, autumn, 23010201, 23010202],
        "The pines by the fence were planted for snow. The Akashi lady moves in after the other women. Her New Year pine carries a warbler and a request for her daughter’s voice.", "send"),
      stop("call/reply", "spring", "The child answers", "Chapter 21 · scene 17 and chapter 23 · 23010205–07", [garden, 23010205, 23010207],
        "Spring has raised hills, a fine pond and flowering trees. Here Genji brings writing materials to his daughter. Her verse remembers the pine’s roots.", "reply"),
      stop("call/echo", "winter", "The old nest", "Chapter 23 · 23010502–03", [23010502, 23010503],
        "The mother reads the poem. Her own verse about the bird visiting its old nest will turn up among her private papers.", "echo"),
    ]),
    route("Genji leaves Spring", blue, "Chapter 23 · After the child answers, Genji visits Hanachirusato. The short walk stops at Summer.", [
      stop("visit/genji", "spring", "A father at New Year", "Chapter 23 · 23010205–07", [23010205, 23010206, 23010207],
        "Genji presses for a reply and remembers how long he has kept mother and child apart.", "prompt"),
      stop("visit/summer", "summer", "A quiet garden", "Chapter 21 · scene 17 and chapter 23 · 23010301", [garden, 23010301],
        "A cool spring, shade trees and black bamboo suit Hanachirusato’s garden to summer. At New Year, when Genji visits, the garden is out of season."),
    ]),
  ];
  const paths = [
    ["autumn", "spring", "leaves", ochre], ["spring", "autumn", "box", ochre],
    ["winter", "spring", "song", fir], ["spring", "winter", "answer", red], ["spring", "summer", "visit", blue],
  ];
  const passages = paths.map(([from, to, bend]) => ({ from: label[from], to: label[to], via: [a[bend]], directed: true, mode: "land" }));
  gardenRoutes(book, route, stop);
  gardenPassages(passages, label);
  const arrows = paths.map(([from, to, bend, tint]) => {
    const poem = bend === "song" || bend === "answer";
    const path = K.smooth([a[from], a[bend], a[to]], 12).slice(1, -2);
    return fill(K.arrow(path, { tail: poem ? 8 : 4, neck: poem ? 10 : 5, length: 25, head: poem ? 31 : 21 }), tint, "roof");
  });
  const markers = ["winter", "summer", "autumn", "spring"].map(key => {
    const [x, y] = a[key];
    return [fill(K.ring(x, y, 16, 16, 24), blue), fill(K.ring(x, y, 10, 10, 24), ivory)];
  });
  // Otome, scene 17 distinguishes the old hills, stream and falls of
  // Autumn from Spring's raised hills and pond, and Summer's cool spring.
  const hills = [
    [[86, 756], [139, 743], [198, 753], [256, 744], [306, 751], [366, 738]],
    [[1025, 757], [1072, 742], [1130, 752], [1197, 734], [1247, 751], [1318, 740]],
    [[128, 726], [154, 718], [190, 731], [224, 719], [264, 731], [300, 724]],
    [[1059, 767], [1108, 772], [1157, 760], [1224, 769]],
  ];
  const stream = K.smooth([[106, 805], [123, 815], [101, 826], [104, 843], [170, 853],
    [232, 848], [279, 862], [350, 852], [387, 853]], 9);
  const rock = (x, y, scale) => K.place(K.group(
    fill([[-17, 0], [-12, -12], [-3, -17], [11, -14], [19, 0]], blue),
    fill([[-17, 0], [-12, -12], [-3, -17], [3, -12], [-6, 0]], "#9a9882"),
  ), x, y, { scale });
  const cascade = K.group(
    fill(K.ribbon(stream, 9, 5), "#94bfc2"),
    rock(104, 788, 1.45), rock(81, 809, 1.2), rock(133, 807, 1),
    fill([[98, 779], [114, 779], [115, 793], [122, 807], [91, 807], [97, 795]], "#94bfc2"),
    K.times(3, i => K.line([[101 + i * 5, 781], [101 + i * 5, 794], [99 + i * 7, 802]], 1, "canal")),
    K.times(3, i => K.line(K.arc(106, 804, 18 + i * 5, 3 + i * 3, 0, 180), 1.1, "canal")),
    rock(137, 836, .61), rock(151, 841, .41), rock(78, 850, .8),
  );
  const meadow = K.times(8, i => {
    const x = 157 + 20 * i, base = 838 - (i % 3) * 5, y = base - [51, 32, 44, 54, 39][i % 5];
    return [K.line([[x + 9, base], [x, y]], 1.7),
      fill([[x + 7, base], [x - 7, base - 9], [x - 10, base - 19], [x + 3, base - 12]], fir),
      blossom(x, y, 10 + (i % 3), [red, ochre, red][i % 3])];
  });
  const pond = K.smooth([[1026, 818], [1064, 790], [1192, 796], [1247, 776], [1321, 781], [1328, 808],
    [1272, 822], [1240, 852], [1174, 863], [1119, 841], [1070, 843]], 16, true);
  const spring = K.smooth([[1019, 189], [1041, 168], [1109, 164], [1151, 173], [1191, 193],
    [1162, 208], [1103, 204], [1048, 211]], 13, true);
  const floweringTree = K.group(
    branch([[1316, 845], [1309, 810], [1282, 783], [1247, 780], [1224, 787]], 10),
    branch([[1282, 783], [1295, 752], [1286, 734]], 6),
    branch([[1309, 810], [1321, 798], [1328, 769]], 5),
    rock(1309, 851, .9), rock(1324, 853, .58),
    [[1224, 787], [1247, 780], [1266, 785], [1286, 734], [1295, 753], [1282, 769], [1328, 769], [1322, 789]]
      .map(([x, y]) => [blossom(x, y, 11, ivory), fill(K.ring(x, y, 3), red)]),
  );
  const west = 226, east = 1174;
  const scene = K.group(
    screen(44, 42, blue), screen(992, 42, fir), screen(44, 504, red), screen(992, 504, ochre),
    // Evergreen screen. The snow is still to come.
    [168, 190].map(y => bar(73, y, 306, 4, ochre)),
    K.times(11, i => bar(79 + i * 29, 157, 5, 45, blue)),
    K.times(3, i => pine(106 + i * 80, 207, [.61, .80, .57][i])),
    snow(131, 76, 16), snow(243, 98, 14), snow(372, 78, 13),
    // Bamboo above the cool spring.
    K.times(3, i => K.line(K.arc(1108, 183, 33 + i * 13, 3 + 4 * i, -15, 161), 1, "canal")),
    [1041, 1084, 1126, 1161].map((x, i) => bamboo(x, 176, [.49, .68, .53, .58][i])),
    // The four roofs are signs for the residences.
    pavilion(west, 350, blue, 1.15), pavilion(east, 350, fir, 1.15),
    pavilion(west, 655, red, 1.15), pavilion(east, 655, ochre, 1.15),
    cascade, meadow, floweringTree,
    K.times(2, i => K.line(K.arc(1175, 833, 45 + i * 10, 12 + 5 * i, 49, 151, 15), 1.1, "canal")),
    gatesAndGardens(rock), bridge(), arrows, markers,
  );
  const offsets = { winter: [16, -39], summer: [-16, -39], autumn: [18, -45], spring: [-12, 119] };
  const settlements = Object.fromEntries(Object.entries(label).map(([key, name]) =>
    [name, { at: a[key], kind: "illustrated", ...(offsets[key] ? { offset: offsets[key], major: true }
      : { offset: gardenDetails[key].slice(3), minZoom: 2.1 }) }]));
  const caption = (x, y, size, kind = "chamber") => [x, y, 0, size, kind];
  const titles = {
    "The Akashi lady": caption(west, 393, 25), "Pines planted for snow": caption(west, 427, 19),
    "Hanachirusato": caption(east, 393, 25), "Black bamboo for shade": caption(east, 427, 19),
    "The empress": caption(west, 701, 25), "Meadow in bloom": caption(west, 895, 19),
    "Murasaki and the child": caption(east, 701, 24), "The spring pond": caption(east, 895, 19),
    "23 · New Year": caption(702, 458, 25, "warning"),
    "The first call": caption(702, 500, 20),
    "21 · Ninth month": caption(700, 746, 23, "warning"),
    "A pine for leaves": caption(700, 780, 19),
    "A visit to Summer": [945, 466, -90, 17, "chamber"],
  };
  return { ...sheet, anchors: a, scene, land: { hills, rivers: [rounded(stream)], lakes: [rounded(pond), rounded(spring), rounded(southernWater())] },
    places: { settlements, titles }, passages };
}

// The kit checks all coordinates before the compiler resolves named points.
function save(dir, sheet) {
  const { bytes, spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const names = new Map(Object.entries(sheet.anchors).map(([name, point]) => [point, name]));
    const vertex = p => names.get(p) || p;
    for (const v of Object.values(sheet.places.settlements)) v.at = vertex(v.at);
    for (const p of sheet.passages) if (p.via) p.via = p.via.map(vertex);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors: sheet.anchors });
    writeJSON(path.join(dir, "places.json"), sheet.places);
    writeJSON(path.join(dir, "passages.json"), sheet.passages);
  }
  const [world] = compile({ spec }).worlds;
  if (bytes >= plateLimit(world)) throw Error(sheet.id + " is too large");
  console.log(sheet.id, bytes, "of", plateLimit(world));
}
if (require.main === module) {
  const views = { genji: exchange, "genji-kin": family, "genji-gardens": gardens };
  const dir = process.argv[2];
  if (dir && !Object.hasOwn(views, path.basename(dir))) throw Error("Expected a Genji view directory");
  if (dir) save(dir, views[path.basename(dir)]());
  else for (const [id, make] of Object.entries(views)) save(path.join(__dirname, "../../data", id), make());
}
