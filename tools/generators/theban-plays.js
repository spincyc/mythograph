// node tools/generators/theban-plays.js [data/theban-plays[-kin|-land]]
// Locators count the English file including its header, as in the Storr dossier.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { tree } = require("../kit/tree");
const plates = require("../../data/plates/poetry.json");

const group = "theban-plays";
const [king, colonus, antigone] = ["Oedipus the King", "Oedipus at Colonus", "Antigone"];
const plays = [king, colonus, antigone];
const sources = [plates["oedipus-the-king"].sources[0][1]];
const scope = [
  "Oedipus remembers killing everyone. The servant who comes to Thebes gives no new count of the attackers.",
  "The messenger sees Theseus when he looks back. He misses the departure itself. The daughters never learn the place.",
  "The guard saw Antigone at the second rite. Her responsibility for the first remains an open question.",
];
// The first source always opens the complete file. Keep the scene references
// in play order on the sheet and local to their own volume in the route list.
const sceneRef = (play, scene, lines) =>
  `Sophocles, ${play}, trans. Francis Storr (1912), ${scene} · Gutenberg 31, file lines ${lines}`;
const jebb = "https://classics.mit.edu/Sophocles/antigone.html";
function sheet(suffix, name, note, geography, routes = [], readings = []) {
  return {
    id: group + suffix, companion: group, title: "The Theban Plays", name,
    author: "Sophocles", category: "Literary & historical", preview: [0, 0, 1400, 960],
    sources, note, geography: { ...geography, sources: [...sources, ...readings.flat()] },
    books: plays.map((title, i) => ({
      title, sources: routes[i] ? [...sources, ...readings[i]] : sources,
      limits: "Francis Storr translation · Gutenberg 31 · File lines. " + scope[i],
      routes: routes[i] || [],
    })),
  };
}
const cite = (lines, note, ...refs) => ({ locator: "Storr · lines " + lines, refs: [0, ...refs], note });

function witnesses() {
  const spec = [];
  const words = (x, y, text, size, style = "label", tint = "ink") =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, tint = "ink", weight = 1, line = "solid") =>
    spec.push({ mark: "rule", points, tint, weight, line });
  const claim = (play, id, name, lines, note, m) =>
    spec.push({ ...m, id, name, books: [play], ...cite(lines, note, plays.indexOf(play) + 1) });
  const card = (x, y, w, h, title, text, size = 23, tint = "ink", shape = "plain") =>
    ({ mark: "card", box: [x-w/2, y-h/2, w, h], title, ...(text && { text }), size, tint, shape });
  const arrow = (from, to, tint, weight = 3, extra = {}) =>
    ({ mark: "link", from, to, arrow: "end", tint, weight, ...extra });
  function row(y, title, a, b, tint) {
    words(172, y-44, title, 18, "heading", tint);
    words(172, y+3, a, 29);
    words(172, y+41, b, 25, "caption");
  }

  // A cut through the iris. Only the two outer rims still meet.
  for (const sign of [-1, 1]) {
    const arc = (r, a, b) => K.arc(691, 105, r, r, a, b, 32);
    const start = sign < 0 ? 103 : -77;
    spec.push({ mark: "shape", points: arc(45, start, start+154), fill: "teal", tint: "teal", weight: 3 });
    spec.push({ mark: "shape", points: arc(25, start, start+154), fill: "ink", tint: "ink", weight: 5 });
    for (let i = 0; i < 13; i++) {
      const t = (start + 5 + 12*i)*Math.PI/180;
      rule([30, 40].map(r => [691 + Math.cos(t)*r, 105 + Math.sin(t)*r]), "teal", 1.2);
    }
    const lid = [[514,105], [608,105+sign*46], [691,105+sign*59], [774,105+sign*46], [868,105]];
    rule(K.smooth(lid, 14), "ink", sign === 1 ? 2 : 6);
  }
  words(1118, 87, "What the eye misses", 36);
  rule([[915,129],[965,129]], "red", 3, "dotted");
  words(1030, 136, "possible", 21, "caption");
  rule([[1120,129],[1170,129]], "teal", 3);
  words(1255, 136, "attested", 21, "caption");
  for (const y of [198, 437, 668, 909]) {
    rule([[43,y], [1357,y]], "gold", 1.3);
    rule([[43,y+4], [303,y+4]], "gold", 1);
  }

  row(320, king, "Who killed Laius?", "The count stays open.", "red");
  claim(king, "creon", "Creon hears of several", "302–314",
    "Creon repeats the one thing the survivor would say for certain. A band of robbers attacked Laius.",
    card(438, 247, 204, 56, "Creon", "Many robbers, one survivor"));
  claim(king, "jocasta", "Jocasta names the survivor", "1432–1448, 1538–1566",
    "Jocasta first mentions highwaymen. Only when Oedipus asks who brought the news does she name a sole survivor. She sent the man away to pasture. Oedipus sends for him.",
    card(438, 317, 204, 56, "Jocasta", "The servant can return"));
  claim(king, "memory", "Oedipus at the crossroads", "1606–1626, 1666–1676",
    "He remembers striking the old man and killing everyone there. If the servant still speaks of several robbers, Oedipus believes one wayfarer must be innocent.",
    card(438, 387, 204, 56, "Oedipus", "One killer, no survivors"));
  claim(king, "herdsman", "One servant, two questions", "2147–2155, 2260–2281, 2432–2498",
    "The chorus suspects that the two men sought are one. The Corinthian recognizes him. The herdsman says Jocasta gave him the infant, reputedly Laius’ child, to kill. Pity moved him to save it.",
    { ...card(712, 317, 226, 102, "The herdsman", "He spared the royal child", 32, "red", "box"), weight: 4 });
  for (const [id, name, lines, note] of [
    ["creon", "The survivor’s report", "302–314", "Creon’s account depends on the fugitive."],
    ["jocasta", "The summons", "1538–1566", "The report brings Oedipus to the servant. He wants the man back in Thebes."],
    ["memory", "One against many", "1666–1676", "Oedipus wants to hear whether the herdsman will repeat the plural."],
  ]) claim(king, id+"-question", name, lines, note, { mark: "link", from: id, to: "herdsman", tint: "red", weight: 2 });
  words(1103, 253, "Who kept the infant?", 24, "heading", "teal");
  claim(king, "corinthian", "The Corinthian remembers", "2050–2121",
    "At first he says he found the child on Cithaeron. He remembers freeing the pinned feet. Pressed, he adds that a shepherd from Laius’ household gave him the baby.",
    card(989, 317, 198, 73, "The Corinthian", "Frees the child’s feet", 24, "teal", "round"));
  claim(king, "polybus", "The man called father", "1584–1586, 2014–2047",
    "Oedipus had called Polybus his father. The Corinthian says Polybus received the infant from his hands and loved him as a son.",
    card(1250, 317, 180, 73, "Polybus", "Raises Oedipus", 24, "teal", "round"));
  claim(king, "pity", "A child spared", "2103–2121, 2481–2490",
    "The herdsman expected the Corinthian to take the baby away to his own country.", arrow("herdsman", "corinthian", "teal", 5));
  claim(king, "gift", "A child given", "2014–2047",
    "The Corinthian handed the baby to Polybus, who until then had no child.", arrow("corinthian", "polybus", "teal", 5));
  claim(king, "recognition", "Whom the Corinthian identifies", "2317–2346, 2444–2454, 2481–2498",
    "The men agree they pastured flocks together. The Corinthian identifies the man questioning them as the child. The herdsman still qualifies his account of the child’s father. He leaves the original count of attackers untouched.",
    card(1103, 387, 440, 43, "The child is the questioner.", "", 25, "red"));

  row(554, colonus, "Who may follow?", "The guide must turn back.", "teal");
  claim(colonus, "daughter", "Antigone guides her father", "3106–3132",
    "The first stage direction gives Antigone the lead. Her father asks her to find him a resting place.",
    card(426, 497, 166, 60, "Antigone", "Finds a rocky seat", 24, "teal", "round"));
  claim(colonus, "father", "Oedipus needs a hand", "3106–3132",
    "He asks which city they have reached. Antigone can see its distant towers.",
    card(711, 497, 166, 60, "Oedipus", "Asks where they are"));
  claim(colonus, "first-guide", "At the grove", "3106–3132",
    "Antigone leads the blind Oedipus.", arrow("daughter", "father", "teal", 4, { label: "leads", side: "above", size: 19 }));
  claim(colonus, "guide", "Oedipus takes the lead", "6131–6169, 6218–6225",
    "He offers to guide Theseus, then tells his daughters to follow him without touching him. The messenger recalls that Oedipus led the whole company.",
    card(711, 606, 166, 60, "Oedipus", "Needs no hand", 24, "teal", "round"));
  claim(colonus, "sisters", "Antigone and Ismene follow", "6153–6169, 6222–6234",
    "At his request his daughters fetch water and tend him. They have followed their former charge.",
    card(426, 606, 166, 60, "His daughters", "Fetch water"));
  claim(colonus, "last-guide", "Towards the stairs", "6153–6169, 6218–6234",
    "Oedipus points out the reversal to his daughters as they leave.", arrow("guide", "sisters", "teal", 4, { label: "leads", side: "above", size: 19 }));
  claim(colonus, "withdraw", "Only Theseus may stay", "6268–6275",
    "The messenger reports that Oedipus sends both daughters away. Those who leave with them share their loss of sight.",
    card(930, 486, 218, 62, "They turn away", "The messenger leaves too", 23, "red"));
  // The witness’s backward glance starts a new observation.
  rule([[836,549],[982,549]], "red", 4);
  rule([[1099,549],[1325,549]], "teal", 4);
  claim(colonus, "interval", "The moment missed", "3080–3083, 6267–6292",
    "Storr’s opening argument says the gods took Oedipus. The messenger himself saw Theseus shielding his eyes and then praying to earth and heaven. He offers two ways Oedipus might have disappeared in the interval.",
    {mark:"shape",path:"M1021 572 L1041 526 H1043 L1023 572 Z M1041 572 L1061 526 H1063 L1043 572 Z",tint:"red",weight:3.5});
  claim(colonus, "glance", "The backward glance", "6276–6292",
    "When they look back, Theseus shields his eyes. Oedipus is already gone. A heavenly escort and a cleft in the earth are the messenger’s guesses.",
    card(1210, 486, 250, 62, "They look back", "Theseus shields his eyes", 24, "teal"));
  claim(colonus, "refusal", "Antigone’s last request", "6131–6147, 6538–6568",
    "Theseus must guard the secret and tell only his chosen heir. When Antigone begs to see her father’s tomb, he refuses.",
    card(1080, 613, 485, 63, "The daughters may never visit", "Theseus must keep the secret", 26, "red", "box"));

  row(793, antigone, "Who laid the dust?", "Two rites, one arrest.", "gold");
  claim(antigone, "vow", "Antigone’s case", "6783–6791, 7297–7309",
    "She promised to bury her brother. The guard says she denied neither charge. Those words make her the stronger candidate for the first covering.",
    card(438, 733, 200, 64, "Antigone?", "She vowed to bury him", 25, "red"));
  claim(antigone, "offer", "Ismene’s offer", "6761–6780, 6813–6815, 7501–7509",
    "Ismene refused to join her sister and urged secrecy. Later she will share the blame if Antigone agrees. Antigone rejects the offer.",
    card(438, 852, 200, 64, "Ismene?", "She offers to share guilt", 25, "red"));
  claim(antigone, "dust", "The first covering", "7055–7078",
    "The morning watch finds dust over Polyneices on unbroken ground. The guard cannot name anyone who saw the deed.",
    { ...card(712, 792, 226, 93, "Dust found", "The guard cannot say who", 30, "red", "box"), line: "dashed", weight: 3 });
  for (const [id, name, lines, note] of [
    ["vow", "A promise kept?", "6783–6791, 7306–7309", "Her vow and her answer support this reading. Neither supplies an eyewitness."],
    ["offer", "A secret act?", "6813–6815, 7501–7509", "An offer to keep her sister’s secret leaves Ismene’s own conduct uncertain."],
  ]) claim(antigone, id+"-dust", name, lines, note, { mark: "link", from: id, to: "dust", tint: "red", weight: 3, line: "dotted" });
  claim(antigone, "storm", "The body exposed again", "7282–7296",
    "The guards sweep away the dust. A whirlwind blinds them as they keep watch on the ridge.",
    card(989, 792, 184, 80, "Body bared", "A storm shuts their eyes", 24));
  claim(antigone, "seen", "The second rite", "7297–7309",
    "When the storm passes, the guards see Antigone lament, gather dust and pour three libations from a bronze urn. Only then do they seize her.",
    { ...card(1240, 792, 220, 93, "Antigone seen", "She pours three libations", 28, "teal", "box"), weight: 4 });
  claim(antigone, "clear", "The guards clear the dust", "7282–7287",
    "The guard describes undoing the first covering.", arrow("dust","storm","ink"));
  claim(antigone, "arrest", "After the whirlwind", "7297–7309",
    "The guard identifies Antigone at the later rite.", arrow("storm","seen","teal", 5));
  claim(antigone, "charges", "Antigone’s own answer", "7306–7313, 7316–7347, 7501–7518",
    "The guard reports accusing Antigone of both acts. Creon asks whether she did the deed. She admits it and defends breaking the law. Her answer does not separately describe the first covering.",
    card(863, 872, 515, 39, "Two charges, one admission", "", 23, "red"));
  for (const x of [1208,1240,1272]) spec.push({
    mark: "shape", at: [x,859], tint: "teal", fill: "teal", weight: 2,
    path: "M0 0 Q-16 25 0 25 Q16 25 0 0 Z",
  });

  return sheet("", "Blind spots",
    "Who can say what happened? Follow the reports to the servant and the child, then the hands that guide at Colonus. The gap marks what the messenger misses. At Thebes dotted lines leave the first burial open. The guard identifies Antigone at the second rite. Read each play on its own. Numbers count file lines in Storr’s translation.",
    { chart: "diagram", archetype: "board", cartouche: [227,104], spec }, [], [
      [sceneRef(king,"the survivor’s report, the crossroads and the two shepherds","302–314, 1432–1448, 1538–1566, 1584–1626, 1666–1676, 2014–2155, 2260–2346, 2432–2498")],
      [sceneRef(colonus,"the changing guides, the messenger’s account and the refusal","3080–3083, 3106–3132, 6131–6169, 6218–6292, 6538–6568")],
      [sceneRef(antigone,"the sisters’ argument, the guard’s two reports and Antigone’s admission","6761–6815, 7055–7078, 7282–7347, 7501–7518")],
    ]);
}

// Jocasta belongs to two unions a generation apart. Fix the second joint directly
// below her, leaving the descent to Oedipus visible beside the marriage.
function family() {
  const rows = [157, 309, 480, 660, 864];
  const { person, marry, link, layout } = tree({ rows, gap: 33, couple: 45 });
  const x = {};
  function add(id, row, column, name, epithet, house, lines, note, more = {}) {
    x[id] = column;
    person(id, row, name, epithet, { house, w: 150, h: 63, size: 18, ...cite(lines, note), ...more });
  }
  const focus = { solid: true, major: true, w: 178, h: 76 };
  add("agenor", 0, 121, "Agenor", "First of the line", "thebes", "481–491",
    "Oedipus traces the dead king’s ancestry backwards. He stops at Agenor, the earliest ancestor in his list.", {refs:[0,1]});
  add("cadmus", 0, 321, "Cadmus", "The city’s forefather", "thebes", "105–110, 481–491",
    "Oedipus greets the suppliants as children of Cadmus. In his pledge to avenge Laius he names Cadmus between Polydore and Agenor.", {refs:[0,1]});
  add("polydore", 0, 527, "Polydore", "Father of Labdacus", "thebes", "487–491",
    "Between Cadmus and Labdacus the king names Polydore. Storr gives the name in this form.", {refs:[0,1]});
  add("labdacus", 0, 727, "Labdacus", "Father of Laius", "thebes", "440–448, 487–491",
    "In asking the city for help, Oedipus names the murdered king’s father. He is naming his own grandfather.", {refs:[0,1]});
  add("menoeceus", 0, 1062, "Menoeceus", "Father of Creon", "creon", "2939–2945, 6957–6979",
    "Oedipus calls on the son of Menoeceus to care for his girls. In Antigone the elders use that name after Creon announces the different fates of the brothers.", {refs:[0,3,6]});
  add("merope", 1, 125, "Merope", "Called mother", "corinth", "1584–1605, 1931–1932, 2014–2047",
    "Oedipus calls her mother and wife of Polybus. Her part in raising him follows from his account. The messenger describes giving the baby to Polybus.");
  add("polybus", 1, 323, "Polybus", "Foster father", "corinth", "1584–1605, 2014–2047",
    "The man Oedipus feared to kill loved the child the Corinthian gave him. The messenger rules out blood kinship.", {refs:[0,2]});
  add("laius", 1, 527, "Laius", "Father of Oedipus", "thebes", "2432–2454, 4386–4399",
    "The herdsman calls the infant Laius’ son by repute. At Colonus, Theseus recognizes the son of Laius.");
  add("jocasta", 1, 837, "Jocasta", "Mother and wife", "thebes", "1432–1448, 2450–2478, 5269–5279",
    "The herdsman says the queen entrusted the infant to him. At Colonus Oedipus tells Creon how that same woman bore children to the son she had borne.", focus);
  add("creon", 1, 1062, "Creon", "Jocasta’s brother", "creon", "1252–1264, 5269–5279, 7380–7384",
    "He knows Antigone is his sister’s child when he threatens her life.", {refs:[0,1,4,6]});
  add("eurydice", 1, 1272, "Eurydice", "Mother of Haemon", "creon", "6657–6658, 8724–8739",
    "The second messenger takes Creon from one loss to the next. The wife waiting inside is the mother of the son at his feet.");
  add("oedipus", 2, 682, "Oedipus", "Father and brother", "thebes", "898–907, 2481–2498, 2902–2922",
    "The seer anticipates this double relationship. After the recognition, Oedipus hears the girls sob. He reaches for them as their father and as their brother.", {...focus,refs:[0,2,3]});
  add("haemon", 2, 1062, "Haemon", "Betrothed to Antigone", "creon", "6657–6658, 8640–8665",
    "Creon’s son lives long enough to see his father at the cave. The messenger speaks of a wedding in death.");
  add("megareus", 2, 1272, "Megareus", "Mourned before Haemon", "creon", "7694, 8766–8771, 8782–8784",
    "Eurydice mourns Megareus first. Jebb’s messenger charges Creon with the deaths of two sons. In Storr the final pair is Haemon and his mother. The second son here follows Jebb’s reading.", {status:"inferred", refs:[0,7,8]});
  add("adrastus", 2, 125, "Adrastus", "King of Argos", "argos", "3897–3905, 5773–5780",
    "Ismene reports an alliance at Argos. Polyneices later names the king whose daughter he married there.", {refs:[0,4]});
  add("bride", 3, 125, "Argive bride", "Daughter of Adrastus", "argos", "5773–5780",
    "Polyneices gives his wife’s father and city. He leaves her name unsaid as he turns to the captains he recruited.", {refs:[0,4]});
  add("polyneices", 3, 326, "Polyneices", "Claims seniority", "thebes", "5719–5737, 5763–5772, 6957–6979",
    "The exile claims the throne as elder son. After the brothers kill one another Creon forbids his burial.");
  add("eteocles", 3, 520, "Eteocles", "Receives burial rites", "thebes", "5763–5772, 6761–6780, 6957–6979",
    "Polyneices calls him the younger brother. Ismene recalls the day both died. Creon orders funeral honours for Eteocles.", { aliases: ["Etocles"] });
  add("ismene", 3, 718, "Ismene", "Daughter and sister", "thebes", "2902–2922, 3782–3792, 4282–4301, 7501–7509",
    "She joins her father and sister at Colonus. Before Creon she offers to share Antigone’s guilt if her sister agrees.");
  add("antigone", 3, 958, "Antigone", "Daughter and sister", "thebes", "2902–2922, 3106–3132, 4282–4301, 7380–7384",
    "She shares a mother with the father she guides. She is also the niece of the king who condemns her.", focus);
  add("aegeus", 4, 520, "Aegeus", "Former king of Athens", "athens", "3271–3272, 4384–4386",
    "The stranger identifies the Athenian ruler as the son of their late king. The elders name his father too when Theseus arrives.", {refs:[0,5]});
  add("theseus", 4, 837, "Theseus", "Keeper of the secret", "athens", "4423–4442, 4560–4572, 6131–6147, 6559–6568",
    "Theseus offers citizenship to a suppliant who promises to protect Athens after death. He alone can pass on the secret of the place.", {refs:[0,5]});
  add("heir", 4, 1167, "Chosen heir", "Successor unnamed", "athens", "6136–6147",
    "Oedipus instructs Theseus to choose a single recipient. The play gives neither the name nor a blood relationship. The transfer lies in the future.", {refs:[0,5]});
  for (const [from,to] of [["agenor","cadmus"],["cadmus","polydore"],["polydore","labdacus"]])
    link(from,to,"parent",{note:"Storr 487–491 · The line of descent in the king’s pledge to avenge Laius."});
  link("aegeus","theseus","parent",{note:"Storr 3271–3272, 4384 · The late king’s son now rules Athens."});
  link("theseus","heir","bond",{label:"Secret",pinLabel:true,note:"Storr 6140–6147 · The trust is to pass from one chosen heir to the next."});
  link("adrastus","bride","parent",{note:"Storr 5773–5775 · Polyneices identifies his father-in-law."});
  marry("bride","polyneices",[],{note:"Storr 5773–5780 · The exile marries into the Argive royal house."});
  link("labdacus","laius","parent",{via:[[727,227],[527,227]],note:"Storr 440–448 · Oedipus asks about the son of Labdacus."});
  link("menoeceus","creon","parent",{note:"Storr 6977–6979 · The elders name Creon’s father."});
  marry("merope","polybus",[],{note:"Storr 1931–1932 · Oedipus identifies the Corinthian couple."});
  marry("laius","jocasta",["oedipus"],{
    note:"Storr’s argument 63–76 and lines 1432–1448, 2432–2454 · Jocasta recalls the prophecy. The servant puts their child back in the story.",
    label:"Laius and Jocasta",
  });
  marry("jocasta","oedipus",["ismene","antigone"],{
    kind:"incest", color:"#9d352b", weight:6, label:"Mother and son",
    note:"Storr 2902–2922, 4282–4301, 5269–5279 · Jocasta is mother to both daughters and to their father.",
  });
  marry("creon","eurydice",["haemon","megareus"],{
    note:"Storr 6657–6658, 8724–8739, 8766–8784 · The messenger identifies Haemon’s parents. Megareus appears as a second son on the strength of Jebb’s account of Eurydice’s lament.",
  });
  link("jocasta","creon","kin",{label:"Siblings",pinLabel:true,note:"Storr 1252–1264, 5269–5279 · Oedipus names Creon’s sister as his mother."});
  link("merope","oedipus","foster",{
    certainty:"inferred", via:[[125,480]], note:"Storr 1584–1605, 2014–2047 · Oedipus remembers both Corinthian parents comforting him after the taunt.",
  });
  link("polybus","oedipus","foster",{via:[[323,411],[511,411]],note:"Storr 2014–2047 · Polybus received him from the messenger."});
  for (const id of ["polyneices","eteocles"]) link("oedipus",id,"parent",{
    via:[[x[id], id === "polyneices" ? 532 : 569]], note:"Storr 6957–6979 · Creon gives separate orders about the two sons of Oedipus.",
  });
  link("haemon","antigone","bond",{via:[[1062,602]],label:"Betrothed",pinLabel:true,note:"Storr 6657 · The cast list calls the pair betrothed."});
  const {nodes,unions,edges} = layout();
  // The opening and closing rows read across. Keep real generations
  // independent of the direction in which a parent arrow is drawn.
  const first = {agenor:0,cadmus:1,polydore:2,aegeus:0,theseus:1,heir:2};
  for (const node of nodes) {
    node.at[0] = x[node.id];
    node.generation = first[node.id] ?? node.generation + 3;
    if (node.id === "adrastus") node.at[1] = 543;
  }
  for (const u of unions) {
    const [a, b] = u.partners.map(id => nodes.find(n => n.id === id).at);
    u.at = [a[1] === b[1] ? (a[0]+b[0])/2 : a[0], b[1]];
  }
  const label = (text, x, y, size = 21, italic = false) => ({text, at:[x,y], size, italic});
  const vignette = (name, lines, note, ...marks) => ({name, ...cite(lines,note), marks});
  const vignettes = [
    vignette("The hands", "2902–2922", "Oedipus names the two relationships as he reaches out.",
      label("“A brother’s hands, a father’s”", 766, 82, 39, true)),
    vignette("The Corinthian home", "1584–1605, 2014–2047", "The messenger explains how Polybus came to call Oedipus his son.",
      label("Corinth", 224, 224, 26), label("Who raised the child?", 224, 254, 21, true)),
    vignette("Two marriages", "1432–1448, 2450–2478, 5269–5279", "The line through the son turns back to Jocasta.",
      label("His mother", 757, 404, 19, true), label("His wife", 924, 404, 19, true)),
    vignette("Two sons", "5269–5279, 5763–5772, 6761–6780, 6957–6979, 7430–7435", "Creon names their father. Antigone insists the brothers also share a mother. Oedipus supplies the link to Jocasta at Colonus.",
      label("The brothers", 423, 740, 27), label("One day, two verdicts", 423, 773, 21, true)),
    vignette("Two daughters", "2902–2922, 4282–4301, 5269–5279", "Jocasta makes Oedipus and each of his daughters maternal half-siblings.",
      label("The sisters", 837, 740, 27), label("They share their father’s mother.", 837, 773, 21, true)),
    vignette("The promised bride", "6657, 8640–8665", "The messenger’s wedding image belongs to his account of the deaths.",
      label("Haemon", 1210, 740, 27), label("A wedding in death", 1210, 773, 21, true)),
    vignette("The Athenian trust", "3271–3272, 6131–6147", "Theseus follows his father as king. Only the secret’s transmission is specified for his own successor.",
      {path:"M48 801 H1352",stroke:"trim",weight:1},
      label("Athens", 220, 852, 27), label("Who may inherit the secret?", 220, 884, 21, true)),
  ];
  return sheet("-kin","A father and a brother",
    "Trace Jocasta’s two marriages to Antigone. She gave birth to the girl and to the girl’s father. Antigone says her brothers share both parents. Their mother’s name follows from the other plays. The dotted paths from Corinth show care. Jebb’s account of Eurydice’s last words suggests that Megareus was a second son. In Athens the dashed line carries a secret. File lines follow Storr across all three plays.",
    {chart:"genealogy", cartouche:[184,71], nodes, unions, edges, vignettes,
      houses:[
        {id:"thebes",name:"Thebes",color:"#9d352b"},
        {id:"corinth",name:"Corinth",color:"#245f62"},
        {id:"creon",name:"Creon",color:"#755129"},
        {id:"argos",name:"Argos",color:"#5d537b"},
        {id:"athens",name:"Athens",color:"#354f79"},
      ]}, inheritances(), [
        [sceneRef(king,"the pledge to avenge Laius and Creon’s defence of shared rule","105–110, 440–499, 1117–1164, 1252–1264, 2493–2498"),
          sceneRef(king,"the Corinthian succession and the search for the royal child","1584–1605, 1771–1826, 1895–1953, 2014–2121, 2432–2498"),
          sceneRef(king,"the seer’s prediction and the request for a guardian","898–907, 2873–3003")],
        [sceneRef(colonus,"Ismene’s news, the king’s defence of his marriage and the curse on his sons","3884–3908, 5269–5279, 5763–5865, 5880–5953"),
          sceneRef(colonus,"the kings of Athens and the trust withheld from the daughters","3271–3276, 4384–4442, 4560–4572, 6131–6147, 6258–6275, 6538–6584")],
        [sceneRef(antigone,"Creon’s claim by kinship and the sisters’ answer","6671–6780, 6925–6979, 7380–7480, 7501–7509, 8120–8150"),
          sceneRef(antigone,"the broken betrothal and Eurydice’s final lament","7595–7624, 7694–7810, 7935–7981, 8147–8150, 8594–8684, 8724–8784"), jebb],
      ]);
}


const { panel } = require("../kit/map");
const rust = "#a54230", blue = "#2b6665", bronze = "#ac7840";
// A pair of Greek keys encloses each title. The two ruled dividers belong
// to the paper, and each scene has its own ground line and cast.
function frieze(y, inset, tint) {
  const end = K.group(
    K.shape([[0,0],[9,-5],[18,0],[9,5]],"roof",tint),
    K.line([[18,0],[50,0],[50,-8],[70,-8],[70,3],[60,3],[60,-2],
      [55,-2],[55,8],[75,8],[75,-8],[95,-8],[95,3],[85,3],[85,-2],
      [80,-2],[80,8],[100,8],[100,0],[122,0]],2),
    K.shape(K.ring(123,0,3),"roof",tint));
  return K.group(K.place(end,700+inset,y),K.place(end,700-inset,y,{flip:true}));
}
function portico(x, floor, w, h, temple) {
  const left = x-w/2, top = floor-h, pillars = temple ? 6 : 4;
  const pillar = i => left+14+(w-28)*i/(pillars-1);
  return K.group(
    K.wall(left,top,w,h,{stuff:"plain",tint:"#bc9a74"}),
    K.door(x-w/8,floor-h*0.8,w/4,h*0.8,{style:"flat",open:true}),
    K.times(pillars, i => K.group(
      K.column(pillar(i),top+6,16,h-6),
      [-4,0,4].map(dx => K.line([[pillar(i)+dx,top+19],[pillar(i)+dx,floor-12]],0.65)))),
    K.shape(K.box(left-8,top-5,w+16,13),"masonry","#d3c099"),
    K.times(pillars*2-1, i => K.shape(K.box(pillar(i/2)-5,top-3,10,9),"roof",temple ? blue : rust)),
    K.roof(left,top-5,w,34,{over:14,tint:temple ? bronze : rust, courses:false}),
    K.shape([[left+12,top-10],[x,top-31],[left+w-12,top-10]],"interior","#e9d7a7"),
    K.times(3, i => K.shape(K.box(left-8-i*6,floor+5*i,w+16+i*12,5),"masonry","#d7c69b")));
}
function cithaeron(x, floor) {
  // Model the slopes in profile behind the exchange (Storr 2050–2121).
  // A continuous terrain layer would put the mountain behind the other plays.
  const {shape,group} = K;
  const shepherd = (dx,flip,tint) => F.person(dx,0,{pose:"reach",dress:"robe",scale:3.3,flip,tint});
  return K.place(group(
    shape([[-148,3],[-110,-31],[-91,-35],[-65,-55],[-48,-43],[-29,-34],[5,3]],"foundation","#aba987"),
    shape([[-65,-55],[-75,-30],[-68,-24],[-93,3],[5,3],[-29,-34],[-48,-43]],"interior","#82886d"),
    shape([[-7,3],[39,-26],[57,-31],[88,-58],[113,-34],[123,-33],[164,3]],"foundation","#c0b48b"),
    shape([[88,-58],[84,-35],[101,-23],[86,3],[164,3],[123,-33],[113,-34]],"interior","#89886c"),
    K.ground(K.smooth([[-149,2],[-85,-17],[-27,-6],[32,-7],[114,-24],[164,2]],13),6,{tint:"#9c9f72"}),
    F.tree(-111,-12,{h:28}), F.tree(114,-22,{h:29,seed:8}),
    F.tree(81,-18,{kind:"bush",h:13}),
    shepherd(-21,false,bronze),shepherd(21,true,blue),
    shape(K.ring(0,-37,11,5,12),"interior","#f9ebcb"),
    shape(K.ring(7,-41,3.7,3.7,10),"interior","#e5bd8b"),
    K.line([[-6,-41],[2,-33]],1)),x,floor);
}
function brazenStairs(x, floor) {
  const count = 7, run = 26, rise = 15;
  return K.group(
    K.stairs(x,floor,count*run,count*rise,count,{tint:bronze,flip:true}),
    K.times(count, i => {
      const u = x+i*run, v = floor-(count-i)*rise;
      return K.group(
        K.shape([[u,v],[u+11,v-7],[u+run+11,v-7],[u+run,v]],"metal","#e5b063"),
        K.shape([[u+run,v],[u+run+11,v-7],[u+run+11,v+rise-7],[u+run,v+rise]],"metal","#704128"));
    }));
}
function trail(name, note, stops, tint, source, extra = {}) {
  const visits = stops.map(([id, place, label, loc, text, item, link]) => ({
    id, place, label, ...cite(loc, text, source, ...(extra[id] || [])),
    ...(item && {links:[{label:link, hash:"#theban-plays?item="+item}]}),
  }));
  const refs = [...new Set(visits.flatMap(v => v.refs))];
  return {name, note, visits, stops:visits.map(v => v.place), refs, major:true, tint};
}
// Reading order follows the speaker’s argument. When a character gives a
// rival account of succession, keep it as that character’s claim.
function inheritances() {
  return [[
    trail("The pledge to a father",
      "Storr 440–491, 1117–1164 · Read the pedigree in the order Oedipus recites it. Then return to the throne that makes him responsible for avenging the dead king.", [
        ["oath/laius","Laius","The public appeal","440–452","Oedipus asks the city for the name of the man who killed the son of Labdacus. He promises safe passage to anyone who confesses."],
        ["oath/labdacus","Labdacus","A father named twice","447, 487–490","The name used to identify the victim returns in a pledge. Oedipus will defend Laius as he would his own father."],
        ["oath/polydore","Polydore","One step further back","487–491","With Polydore, the appeal on behalf of one dead king becomes a claim on behalf of his forebears."],
        ["oath/cadmus","Cadmus","A name the crowd shares","105–110, 490–491","The king reaches the ancestor by whose name he addressed the people who gathered before his palace."],
        ["oath/agenor","Agenor","Where the list stops","490–499","Agenor closes the pedigree. Oedipus turns at once to the fate of the households that disobey his order."],
        ["oath/oedipus","Oedipus","The successor’s mistake","481–488, 2493–2498","He reckons himself the heir to a throne, bed and wife, supposing that Laius left no child. Recognition makes his comparison to a father literal."],
        ["oath/jocasta","Jocasta","Power through marriage","1117–1130","Creon asks Oedipus to admit two things. He married Creon’s sister and she shares the throne."],
        ["oath/creon","Creon","Power without the title","1133–1164","Creon counts himself a third partner. People seek favours through him already, he argues, so why risk the dangers of kingship?"],
      ], rust, 1),
    trail("The crown offered from Corinth",
      "Storr 1584–1605, 1771–1824, 1913–2047, 2432–2498 · News of a possible second throne forces Oedipus to ask why Polybus called him a son.", [
        ["offer/polybus","Polybus","A vacancy in Corinth","1800–1818","The messenger says Polybus is dead. The report in Corinth is that the citizens have chosen Jocasta’s husband to succeed him."],
        ["offer/jocasta","Jocasta","A welcome death","1821–1826, 1895–1910","Jocasta sends for Oedipus. To her the death of the man he took for his father discredits the oracle."],
        ["offer/merope","Merope","The parent still alive","1913–1953","The man who might inherit Corinth still fears going home. The surviving queen is the mother he believes the oracle meant."],
        ["offer/oedipus","Oedipus","A son by gift","2014–2047","Oedipus asks how Polybus could have loved him so well. The messenger remembers delivering the infant to a childless man.","gift","How Polybus received a son"],
        ["offer/laius","Laius","The other king’s child","2432–2454, 2481–2498","The herdsman calls the baby a son of Laius by report. A question about succeeding Polybus ends in the recognition of a dead Theban father.","herdsman","The testimony about the infant"],
      ], blue, 2),
    trail("Who will father the girls?",
      "Storr 2873–3003 · Creon can bring the daughters close or take them away. Listen for the change from a brother’s duty to the father’s plea for a guardian.", [
        ["hands/jocasta","Jocasta","Burial left to a brother","2873–2877","Oedipus begins by asking Creon to arrange burial for the dead woman inside. He appeals to the obligation Creon owes her as her brother."],
        ["hands/creon","Creon","The sons can fend for themselves","2890–2899","Oedipus asks Creon to care for the daughters and lets the sons go their own way. The girls once shared their father’s food and cup."],
        ["hands/antigone","Antigone","The sound of sobbing","2900–2910","The direction names Antigone and Ismene together. Their father hears sobs and asks whether Creon has sent for them. Creon says he has."],
        ["hands/oedipus","Oedipus","One pair of hands","2913–2922","The hands with which Oedipus blinded himself reach out for the girls. By naming himself both brother and father he tells them that their mother also bore him."],
        ["hands/ismene","Ismene","A future he fears for both","2923–2938","Oedipus imagines Ismene and her sister turning away from festivals in tears. He asks who would risk marriage to daughters whose children would inherit the taunts."],
        ["hands/menoeceus","Menoeceus","The uncle’s own father","2939–2945","At the moment he asks Creon to act as a father, Oedipus addresses him as the son of Menoeceus. He reminds Creon that the girls are his own kin."],
        ["hands/parting","Creon","A hand sought in pledge","2945–2949, 2973–3003","Oedipus asks for Creon’s hand on the promise. The play records no answering pledge. At parting Creon can still order him to release the children."],
      ], bronze, 3),
  ], [
    trail("The elder son’s claim",
      "Storr 3884–3908, 5763–5865, 5880–5953 · Ismene’s news meets the exile’s account of his title, his marriage and the army he refuses to recall.", [
        ["rivals/ismene","Ismene","The first arrangement","3884–3896","The brothers at first wanted to leave the throne to Creon, Ismene says. Each now wants it himself."],
        ["rivals/eteocles","Eteocles","The younger brother rules","3897–3905, 5765–5772","Ismene says the younger expelled the elder. Polyneices credits his brother’s popularity with securing the throne."],
        ["rivals/polyneices","Polyneices","The birthright","5763–5772, 5918–5920","Polyneices grounds his claim in seniority. Yielding now would mean enduring a younger brother’s contempt."],
        ["rivals/bride","Argive bride","A new household","5773–5778","In Argos the displaced son married into a reigning house. His account moves straight from the marriage to raising an army."],
        ["rivals/adrastus","Adrastus","The reach of the alliance","5774–5798","Polyneices names the Argive king as his wife’s father. When he lists the seven commanders, he counts himself last and leaves Adrastus off the list."],
        ["rivals/oedipus","Oedipus","The father’s bequest","5799–5815, 5829–5865","Promised restoration, Oedipus charges his petitioner with having expelled him while in power. He bequeaths a curse that each brother will kill the other."],
        ["rivals/antigone","Antigone","A burial requested","5886–5910, 5932–5953","Polyneices asks his sisters to bury him if the curse takes effect. Antigone begs him to turn the army back. He refuses to tell his troops what he heard."],
      ], rust, 1),
    trail("The trust that bypasses the daughters",
      "Storr 3271–3272, 4423–4442, 6131–6147, 6258–6275, 6538–6584 · At Athens the father secures protection for his children and reserves another gift for the city.", [
        ["trust/aegeus","Aegeus","The late king","3271–3276","Oedipus learns the ruler’s identity through his father’s name and asks for a messenger to summon him."],
        ["trust/theseus","Theseus","The son can grant asylum","4384–4399, 4560–4572","The elders announce the son of Aegeus. Theseus offers Oedipus citizenship and a choice of where to stay."],
        ["trust/oedipus","Oedipus","A gift after death","4423–4442, 6131–6144","Oedipus offers his own body. Its resting place can protect Athens, provided even his daughters remain ignorant of it."],
        ["trust/heir","Chosen heir","One person in each succession","6140–6147","Theseus may tell one chosen successor, who must pass the secret on in turn. No recipient is named or shown taking possession."],
        ["trust/ismene","Ismene","The pledge of hands","6258–6275","Ismene and her sister are to exchange right hands with Theseus. He pledges his care before their father dismisses them both."],
        ["trust/antigone","Antigone","The promise enforced","6538–6584","Theseus denies Antigone a visit to the site. She asks instead to go home to try to end the quarrel over Thebes.","refusal","What Theseus must withhold"],
      ], blue, 2),
  ], [
    trail("Who inherits Thebes?",
      "Storr 6925–6979, 7380–7480, 8120–8150 · Creon invokes the family he succeeds. Antigone invokes the same family to challenge his first decree.", [
        ["edict/laius","Laius","The elders under Laius","6925–6930","Creon explains why he called these elders in particular. He remembers their loyalty to Laius."],
        ["edict/oedipus","Oedipus","Loyalty outlasts a reign","6931–6933","The council remained faithful to the royal line even after the rule of the man who saved the city ended."],
        ["edict/eteocles","Eteocles","The defender","6934–6935, 6957–6961","Both brothers are dead. Creon awards one of them the funeral due to a hero who fell defending his country."],
        ["edict/polyneices","Polyneices","The returning exile","6962–6970","Creon recasts an heir of the same line as a threat to his father’s city and forbids even mourning him."],
        ["edict/creon","Creon","The dead princes’ kinsman","6934–6941, 7380–7385","Kinship with the princes is Creon’s warrant for ruling. He acknowledges the same tie to his sister’s children even as he threatens both with death."],
        ["edict/antigone","Antigone","A brother cannot be replaced","7430–7459, 8132–8150","She insists the enemies had the same father and mother. With both parents dead, there can never be another brother for her."],
      ], rust, 1),
    trail("The broken betrothal",
      "Storr 7603–7624, 7764–7810, 7935–7981, 8640–8665, 8766–8784 · The fate of Creon’s son turns on his father’s treatment of a niece.", [
        ["match/ismene","Ismene","The marriage at stake","7595–7624","Ismene asks the king whether he means to kill the woman promised to his son. She refuses his suggestion that another match would do as well."],
        ["match/haemon","Haemon","A son speaks for the city","7764–7810","Haemon argues that being a son gives him a duty to report what his father cannot hear. The people privately praise his intended bride."],
        ["match/creon","Creon","The father threatens a spectacle","7935–7966","Creon orders the girl killed in her bridegroom’s sight. Haemon walks out. Questioned by the elders, Creon spares Ismene."],
        ["match/antigone","Antigone","A wedding only in the report","8147–8150, 8640–8665","Antigone leaves unmarried. The attendant describes Haemon’s final embrace of her body in the language of a wedding."],
        ["match/eurydice","Eurydice","A mother hears the news","8594–8615, 8665–8684, 8724–8739","She asks for the whole account and leaves in silence. The next messenger identifies the woman inside as the mother of the dead boy outside."],
        ["match/megareus","Megareus","The earlier loss","8766–8784","Eurydice mourned Megareus before Haemon. Jebb’s messenger from the house speaks of both sons. Storr’s final charge pairs the deaths of mother and son."],
      ], blue, 2, {"match/megareus":[3]}),
  ]];
}

function altar(x, floor, scale = 1) {
  return K.place(K.group(
    K.shape(K.box(-23,-6,46,6),"masonry","#c7a479"),
    K.shape(K.box(-17,-29,34,23),"masonry","#d9c296"),
    K.shape(K.box(-22,-35,44,6),"roof",bronze),
    K.shape([[-13,-35],[-19,-44],[19,-44],[13,-35]],"metal","#785537"),
    K.shape(K.ring(0,-17,6),"roof",rust)), x,floor,{scale});
}

function roads() {
  const {group: join, shape, line, arrow, ribbon, smooth} = K;
  const anchors = {
    hill:[194,259], city:[469,259], oracle:[689,259], fork:[938,259], thebes:[1224,259],
    pasture:[290,217], altar:[1080,232], vestibule:[1224,215], chamber:[1224,157],
    grove:[206,563], threshold:[921,563], basin:[811,527], steep:[877,423],
    covert:[125,503], ledge:[276,524], paths:[363,406], spring:[72,514],
    home:[97,389], argos:[250,389], poseidon:[363,536],
    palace:[209,870], plain:[696,870], cave:[1178,870],
    ridge:[829,772], road:[518,841], halls:[211,804], hearth:[210,764],
    seat:[872,735], altars:[937,735],
  };
  const {hill, city, oracle, fork, thebes, grove, threshold, palace, plain, cave} = anchors;
  const cityFloor = city[1]-29, groveFloor = grove[1]-23, plainFloor = plain[1]-26;
  const road = (start,end,dy) => [start,[(start[0]+end[0])/2,start[1]+dy],end];
  const baby = road(hill,city,9), question = road(city,oracle,-9), encounter = road(oracle,fork,9);
  const arrival = road(fork,thebes,-7);
  const guide = road(grove,threshold,12), burial = road(palace,plain,11), search = road(plain,cave,-8);
  const strip = (points, tint) => shape(arrow(points, {tail:6,neck:10,head:24,length:25}),"roof",tint);
  const atStage = (x, y, pose, tint, options) => F.person(x,y,{pose,scale:5.7,dress:"robe",tint,...options});
  const cross = [fork[0],164];
  const branches = [[808,215],[851,97],[1049,106]].map(p => [p,cross]);
  const ridge = [[724,805],[750,778],[783,770],[818,749],[860,784],[885,796],[902,830]];
  const packRoad = [[341,444],[363,406],[331,383]];
  const packFork = [[363,406],[395,383]];
  const guardRoad = [[478,839],[520,831],[547,838],[595,830]];
  const mound = smooth([[plain[0]-128,plainFloor],[plain[0]-73,plainFloor-31],
    [plain[0]-33,plainFloor-69],[plain[0]+22,plainFloor-73],[plain[0]+87,plainFloor-22],[plain[0]+134,plainFloor]],13);
  const scene = join(
    frieze(49,153,blue),frieze(355,178,rust),frieze(670,96,bronze),
    // The two accounts meet at Corinth. The infant arrives there before the
    // young man leaves it. Their order of disclosure runs the other way.
    cithaeron(hill[0],241),
    portico(city[0],cityFloor,135,80,false),
    portico(oracle[0],cityFloor,173,92,true),
    branches.map(points => shape(ribbon(points,11,24),"masonry","#ae8b61")),
    atStage(fork[0]-10,cityFloor,"hold",rust,{hold:"staff"}),
    altar(...anchors.altar),
    portico(thebes[0],cityFloor,189,102,false),
    strip(baby,blue), strip(question,rust), strip(encounter,rust), strip(arrival,rust),
    // At Colonus the blind man strides out ahead of the sisters. Stop at
    // the public part of the story. The slash marks end the line entirely.
    // Above the grove are the cities in Ismene’s and her brother’s accounts.
    K.place(portico(0,0,150,77,false),97,388,{scale:0.44}),
    K.place(portico(0,0,150,77,false),250,388,{scale:0.44}),
    [packRoad,packFork].map(points => shape(ribbon(points,7,5),"masonry","#be9b68")),
    F.tree(178,groveFloor,{h:120,tint:"#55694d",seed:3}),
    F.tree(108,groveFloor,{h:109,tint:"#748859"}),
    F.tree(249,groveFloor,{h:105,seed:13,tint:"#83984c"}),
    F.tree(103,groveFloor,{kind:"bush",h:27,tint:"#687c49"}),
    F.tree(191,groveFloor,{kind:"bush",h:50,tint:"#758043"}),
    F.rock(grove[0]+56,groveFloor,{w:98,h:38}),
    line([[45,groveFloor],[390,groveFloor]],2),
    shape(ribbon(smooth([[74,495],[53,509],[80,519],[60,536]],5),6,12),"interior",blue),
    altar(...anchors.poseidon,1.3),
    atStage(454,groveFloor,"walk",bronze,{dress:"gown"}),
    atStage(540,groveFloor,"walk",blue,{dress:"gown"}),
    atStage(729,groveFloor,"point",rust,{hair:"#e4ddca"}),
    // The basin marks the pause beside the path. The slope above it
    // belongs to the daughters’ errand for water (6222–6234).
    shape([[789,527],[819,478],[842,464],[869,420],[892,403],[931,425],[977,510],[999,539],[793,539]],"foundation","#a6906d"),
    shape([[859,466],[897,408],[887,404],[867,421],[842,464],[816,479],[799,512]],"interior","#847354"),
    brazenStairs(threshold[0]-84,groveFloor),
    shape([[775,513],[850,513],[842,530],[824,539],[797,539]],"masonry","#8c785d"),
    shape(K.ring(812,513,37,8,16),"interior","#cfba8d"),
    shape(K.ring(812,513,28,5,16),"interior","#564535"),
    strip(guide,rust),
    [1072,1106].map(x => shape(ribbon([[x-32,566],[x+32,407]],12,12),"roof",rust)),
    // The last scene places the mound before the cave. The queen has
    // stayed by the palace. She hears about both from an attendant.
    portico(palace[0],plainFloor-15,233,113,false),
    altar(209,775,0.72),
    atStage(372,plainFloor,"stand",blue,{dress:"gown"}),
    atStage(456,plainFloor,"reach",bronze,{flip:true}),
    // The man who drew the lot took the road reluctantly. For the second watch
    // the men climbed the ridge, clear of the smell (7011–7026, 7282–7292).
    shape(ribbon(guardRoad,6,14),"masonry","#bc986b"),
    K.ground(ridge,plainFloor,{tint:"#acaa85"}),
    shape([[818,749],[795,789],[799,802],[770,844],[901,844],[902,830],[885,796],[860,784]],"interior","#878766"),
    F.person(820,751,{scale:2.3,dress:"robe",hold:"spear",hat:"helmet",flip:true,tint:blue}),
    shape(K.box(857,711,29,6),"masonry",bronze),
    shape(K.box(859,716,5,18),"masonry",bronze),shape(K.box(879,716,5,18),"masonry",bronze),
    shape(K.box(856,693,6,18),"masonry",bronze), altar(...anchors.altars,0.85),
    line([[847,736],[959,736]],1.1),
    [[891,699],[915,687],[937,685]].map(([x,y]) => line([[x-8,y-4],[x-2,y-3],[x,y],[x+6,y-5],[x+10,y-4]],1.6)),
    K.ground(mound,plainFloor+4,{tint:"#aa8255"}), K.strata(mound.slice(4,-4),plainFloor,[13,25],{wobble:2}),
    F.cave(cave[0],plainFloor,{w:310,h:151,tint:"#79644d",rim:"#aa9268"}),
    shape([[1043,844],[1060,780],[1088,741],[1132,758],[1158,774],[1191,746],
      [1220,729],[1253,756],[1290,769],[1310,844]],"interior","#4d3e34"),
    shape([[1079,844],[1094,799],[1121,787],[1166,805],[1198,769],
      [1223,763],[1265,801],[1272,844]],"interior","#332c29"),
    F.rock(cave[0]-128,plainFloor,{w:62,h:38}),
    F.rock(cave[0]+96,plainFloor,{w:56,h:52,seed:3}),
    K.times(3,i => line(K.arc(1109,777,107+22*i,63+22*i,154,208,14),3,"wall")),
    strip(burial,blue), strip(search,blue));
  const stop = at => ({at,offset:[0,41],major:true,kind:"illustrated"});
  const detail = (at, y = -13, minZoom = 2) => ({at,offset:[0,y],minZoom,kind:"illustrated"});
  const places = {
    settlements:{
      "Mount Cithaeron":stop(hill), "Corinth":stop(city), "Delphi":stop(oracle), "Three roads":stop(fork),
      "Thebes":stop(thebes), "Palace altar":detail(anchors.altar,-57), "Distant pastures":detail(anchors.pasture,-18),
      "Vestibule":detail(anchors.vestibule,8), "Bridal chamber":detail(anchors.chamber,-11),
      "Sacred grove":stop(grove), "Brazen stairs":stop(threshold),
      "Theban home":detail(anchors.home,23,1), "Argos":detail(anchors.argos,23,1),
      "Covert":detail(anchors.covert), "Rock ledge":detail(anchors.ledge),
      "Living spring":detail(anchors.spring,20), "Pack paths":detail(anchors.paths,-39,1),
      "Poseidon’s altar":detail(anchors.poseidon,-69,1),
      "Rocky basin":detail(anchors.basin,22), "Steep slope":detail(anchors.steep,-29),
      "Palace gates":stop(palace), "Edge of the plain":stop(plain), "Rock chamber":stop(cave),
      "Watch ridge":detail(anchors.ridge,27,1), "Road to the city":detail(anchors.road,-23),
      "Royal halls":detail(anchors.halls,12), "House altar":detail(anchors.hearth,-28),
      "Augur’s seat":detail(anchors.seat,15), "Altars of Thebes":detail(anchors.altars,15),
    },
    titles:{
      [king]:[700,57,0,27,"region"], "The child arrives":[475,89,0,21,"warning"],
      "The king remembers":[1147,55,0,21,"warning"], "From Daulis":[1059,91,0,16,"plain"],
      "From Delphi":[842,84,0,16,"plain"],
      [colonus]:[700,363,0,27,"region"], "Oedipus leads":[697,411,0,23,"warning"],
      "His daughters follow":[464,607,0,22,"plain"],
      "Theseus alone":[1232,468,0,22,"warning"], "may stay":[1232,509,0,20,"plain"],
      [antigone]:[700,678,0,27,"region"],
      "Eurydice listens":[414,715,0,21,"plain"], "First the mound":[677,727,0,23,"warning"],
      "Then a cry":[1166,668,0,23,"warning"],
    },
    regions:{[king]:panel(0,0,1400,322),[colonus]:panel(0,322,1400,636),[antigone]:panel(0,636,1400,960)},
  };
  const recalled = trail("Oedipus remembers",
    "Storr 63–76, 1584–1626 · A question about his birth sends Oedipus to Delphi. His recollection of killing strangers raises a second question.",
    [
      ["king/corinth","Corinth","The taunt","1584–1598","A man at a banquet challenges Oedipus’s parentage. Polybus and Merope try to comfort him.","polybus","The man called father"],
      ["king/delphi","Delphi","A different answer","1598–1605","Apollo tells him what he will do to his parents. Oedipus still lacks their names."],
      ["king/roads","Three roads","A stranger struck","1472–1478, 1606–1626","Jocasta names the roads from Delphi and Daulis. Oedipus recalls a clash at a junction. Its exact position remains unknown.","memory","What Oedipus remembers"],
      ["king/thebes","Thebes","A stranger made king","63–76, 153–156, 332–347, 3006–3008","Storr’s argument follows Oedipus to Thebes. In the play the priest thanks him for freeing the city, and Creon explains how the Sphinx delayed the inquiry into Laius."],
    ], rust, 1);
  const saved = trail("The infant Oedipus",
    "Storr 1432–1448, 2014–2121, 2432–2498 · The shepherds account for the baby’s arrival in Corinth long before the trip to Delphi.",
    [
      ["child/house","Thebes","Who gave the order?","63–69, 1441–1444, 2444–2478","Jocasta says Laius gave up a three-day-old infant with pierced ankles. Under questioning the herdsman says the queen herself handed him the child. Neither locates the exchange within the royal household."],
      ["child/mountain","Mount Cithaeron","A child passed on","2050–2121, 2317–2329, 2481–2490","The Corinthian remembers three summers on Cithaeron with the Theban shepherd. He took the child from him there. Neither man dates the handover.","herdsman","Why he spared the child"],
      ["child/gift","Corinth","A child received","1584–1586, 2014–2047","The Corinthian describes giving the baby to Polybus. Oedipus grew up calling Polybus his father.","gift","The gift to Polybus"],
    ], blue, 2);
  const embassy = trail("Creon goes to Delphi",
    "Storr 105–106, 189–218, 233–274, 332–352 · The Thebans learn what the king has already done in response to the plague.", [
      ["delphi/mission","Thebes","A mission already under way","97–117, 178–198","The priest and suppliants ask for help. Oedipus has already sent his wife’s brother away and is counting the days of his absence."],
      ["delphi/shrine","Delphi","How to save the city","190–193, 243–256, 263–274","At the Delphic shrine Creon seeks a cure for the city. His report turns on the punishment of those who killed the former king."],
      ["delphi/altar","Palace altar","An answer in public","105–106, 201–218, 233–244, 302–314, 332–352","Creon offers to go indoors. Oedipus makes him speak in front of the suppliants, then dismisses them from the altar steps and promises to reopen the case.","creon","The survivor’s story as Creon tells it"],
    ], bronze, 3);
  const survivor = trail("The servant who came back",
    "Storr 287–314, 1438–1440, 1533–1566, 2248–2278 · The man who escaped the killing found another king ruling in Thebes. Oedipus now wants to see him.", [
      ["servant/escort","Thebes","The king’s party","287–314, 1528–1544","Laius set out for Delphi according to Creon. Jocasta recalls five in the party, including a herald. The king travelled in a mule car."],
      ["servant/escape","Three roads","One man escapes","302–314, 1438–1440, 1472–1478, 1540–1544","Jocasta locates the killing in Phocis. Creon reports that a single fugitive blamed several robbers. The account jars with Oedipus’s memory of killing everyone.","creon","How many attackers?"],
      ["servant/return","Thebes","A new king","1540–1557","On returning he saw Oedipus on the throne. He begged Jocasta to let him work as far from the city as possible."],
      ["servant/herds","Distant pastures","A request granted","1551–1566, 2292–2297","The queen sent him to the upland pastures. He later names Cithaeron and the neighbouring heights as familiar grazing grounds. His precise posting is uncertain.","jocasta","Why Jocasta sent him away"],
      ["servant/summons","Thebes","A different question","1689–1697, 2248–2278, 2332–2346, 2432–2498","The king recognizes his own servants escorting an old man. When the Corinthian identifies him, the inquiry turns from the men on the road to the baby he gave away.","herdsman","What he says about Jocasta"],
    ], bronze, 4);
  const corinthian = trail("The shepherd who brought the news",
    "Storr 1768–1818, 1845–1849, 2050–2121, 2317–2342 · Years after carrying a child out of the mountains, the shepherd hopes to bring a king back to Corinth.", [
      ["news/summers","Mount Cithaeron","Three grazing seasons","2050–2121, 2317–2329","The messenger counts the flocks and recalls parting from the Theban when the season turned. The men agree on their summers together before they agree about the child.","corinthian","The shepherd’s memory"],
      ["news/vacancy","Corinth","The king dies","1800–1818, 1845–1849, 1955–1978","Polybus is dead. The messenger believes he may earn a reward by persuading Oedipus to return and take the throne."],
      ["news/palace","Thebes","The palace he seeks","1768–1778, 2014–2047, 2288–2297, 2332–2346","He asks the elders for directions, only to find himself already at the palace. He eventually points out the grown child to the man who gave him away.","pity","The two men at the palace"],
    ], blue, 2);
  const queen = trail("Jocasta shuts the doors",
    "Storr 1245–1258, 1694–1697, 1749–1768, 2195–2207, 2571–2592 · The queen moves from public mediation to private grief. The account inside comes from a second messenger.", [
      ["queen/peacemaker","Thebes","A quarrel in public","97, 1245–1258, 1694–1697","Jocasta comes out of the palace to stop an argument between her brother and husband. Later she goes back in with Oedipus, agreeing to fetch the servant."],
      ["queen/incense","Palace altar","An appeal to Apollo","105–106, 1749–1768","Wreaths and incense in hand, she addresses Apollo just before the Corinthian arrives. The drawing places her prayer by the altar at the doors. She names no particular altar."],
      ["queen/door","Vestibule","Her last exit","2195–2207, 2571–2579","She wishes her husband could remain ignorant and leaves the stage. The messenger picks up her movements as she hurries through the vestibule."],
      ["queen/room","Bridal chamber","Behind closed doors","2577–2592","She shuts the doors and calls on Laius. The messenger can recount her cries, but Oedipus’s arrival draws every eye away before she dies."],
    ], rust, 5);
  const blind = trail("Oedipus forces the doors",
    "Storr 2493–2498, 2588–2619, 2632–2644, 2844–2862 · A man who has demanded to hear the truth now demands that the city see him.", [
      ["blind/exit","Thebes","The king goes inside","97, 2481–2498","The servant’s final words send Oedipus from the public scene. He knows whose child he is.","recognition","The recognition"],
      ["blind/room","Bridal chamber","The broken bolts","2588–2619","The messenger describes Oedipus demanding a sword, forcing the doors and finding Jocasta. He uses the pins from her dress to blind himself."],
      ["blind/doors","Thebes","A demand for exile","2632–2644, 2844–2862, 2878–2885, 2973–3003","At the open palace doors Oedipus asks to leave Thebes and names Cithaeron as his chosen refuge. Creon wants a fresh answer from the god. No journey into exile follows onstage."],
    ], rust, 5);
  const led = trail("Oedipus and his daughters",
    "Storr 6153–6169, 6218–6275 · The messenger remembers Oedipus leading them all. The company reaches the stairs. Later the daughters must withdraw.",
    [
      ["guide/grove","Sacred grove","The guide changes","3106–3132, 6153–6169","Antigone leads Oedipus at the opening. When they leave, Oedipus tells both daughters to follow without touching him.","guide","The father takes the lead"],
      ["guide/stairs","Brazen stairs","The company halts","6218–6234, 6268–6292","The messenger places a pause at the stairs. The daughters fetch water for their father. After the parting only Theseus stays. The messenger looks back too late to see what happens.","glance","The backward glance"],
    ], rust, 1);
  const daughter = trail("Antigone finds a seat",
    "Storr 3106–3136, 3341–3351, 3421–3525 · The daughter who has led Oedipus so far must now learn where he is allowed to sit.", [
      ["seat/grove","Sacred grove","An inviting rock","3053–3056, 3106–3136, 3185–3186","Beyond the laurel, olive and vine Antigone can barely see the towers. She offers a seat of rock. A local man tells Oedipus he must give it up.","daughter","Antigone leads"],
      ["seat/covert","Covert","Off the public road","3341–3351, 3421–3444","Seeing the old men approach, Antigone warns her father. He asks her to guide him into cover until he can tell what they intend. The elders promise he can come out safely."],
      ["seat/ledge","Rock ledge","A sideways step","3459–3472, 3487–3525, 3681–3695","The elders stop the pair at the rocky floor, then direct a sideways movement to the edge. Antigone offers her father the support of her own body."],
    ], bronze, 2);
  const sister = trail("Ismene rides in",
    "Storr 3763–3788, 3873–3908, 4091–4203, 4874–4876, 5428–5430 · Ismene brings news and volunteers to make amends for her father’s trespass. Her capture happens out of sight.", [
      ["ride/home","Theban home","The news she brings","3873–3908, 4016–4019","Oedipus remembers how Ismene brought him oracles despite the authorities. This time she has come from home with news of a dispute between his sons."],
      ["ride/colonus","Sacred grove","The woman on a colt","3763–3788","Antigone spots a rider wearing a Thessalian hat. Even before Oedipus can hear his daughter speak, the two sisters recognize each other."],
      ["ride/spring","Living spring","Instructions for a rite","4091–4109, 4125–4153, 4178–4203","The elders prescribe spring water, honey and olive sprays. Ismene sets off beyond the grove to act for her father. The spring marks an instruction. We never see her reach it."],
      ["ride/rescue","Sacred grove","The sisters return together","4874–4876, 4990–4999, 5428–5430, 5452–5466, 5527–5532","Creon says one daughter is already in his power before Antigone is dragged away. Both reappear with Theseus, who declines to describe the fight."],
    ], blue, 3);
  const rescue = trail("Theseus calls out the riders",
    "Storr 5145–5190, 5324–5358, 5361–5392, 5428–5430 · Follow the king’s appeal to his men. The road named in his orders is the place to intercept the captors. The fight remains offstage.", [
      ["rescue/altar","Poseidon’s altar","An interrupted sacrifice","5145–5151, 5544–5548","Theseus tells the people of Colonus that their shouts have brought him running from the sacrifice."],
      ["rescue/appeal","Sacred grove","The appeal for help","5148–5178","Oedipus recognizes his friend by his voice and accuses Creon of stealing both daughters. Theseus sends a man back to the altars."],
      ["rescue/fork","Pack paths","Orders to the riders","5176–5190, 5324–5358","The men on foot and horseback are to head for the fork used by packmen. Theseus separately commands Creon to show him the trail."],
      ["rescue/reunion","Sacred grove","What the elders see","5361–5392, 5428–5430, 5494–5505, 5527–5532","The chorus imagines where a fight might take place. The next entrance settles the outcome when Theseus brings back both girls. It leaves the place of rescue open."],
    ], bronze, 4);
  const exile = trail("Polyneices asks for safe conduct",
    "Storr 3897–3905, 5544–5575, 5707–5815, 5861–5910 · An exile with an army at Thebes comes alone to ask his father’s help.", [
      ["exile/thebes","Theban home","The younger brother prevails","3897–3905, 5763–5772","Ismene reports that Polyneices has been driven out. In his own account he lost the throne to his brother’s popularity."],
      ["exile/argos","Argos","Marriage and an army","5773–5785, 5880–5885","The banished son marries the king’s daughter and raises a force. He says the seven divisions are now on the plain around Thebes. He never describes his own road to Attica."],
      ["exile/altar","Poseidon’s altar","A suppliant from Argos","5544–5575, 5756–5763","Theseus has heard of a stranger seeking sanctuary. Polyneices confirms he left the altar with the king’s assurance that he can speak and depart in safety."],
      ["exile/curse","Sacred grove","A request for burial","5719–5737, 5799–5815, 5861–5910, 5946–5953, 5991","After his father curses him, Polyneices asks the sisters to bury him if they return home. He dismisses Antigone’s plea to recall his forces and exits. The play leaves his next destination offstage."],
    ], rust, 5);
  const water = trail("The daughters fetch water",
    "Storr 6222–6239, 6258–6275, 6295–6302 · The messenger recalls the last service both daughters performed for Oedipus.", [
      ["water/basin","Rocky basin","Beside the path","6222–6230","Oedipus stops near the basin that commemorates a pact between Theseus and Peirithous. He takes off his worn clothes and calls the girls to him."],
      ["water/climb","Steep slope","Water for two uses","6230–6233","They climb to fetch running water for washing and for a libation. The messenger describes the climb but never names the source of the water."],
      ["water/dress","Rocky basin","The last service","6224–6239, 6258–6266","They quickly return, wash and dress him. Thunder brings them to his knees. Later Theseus swears to look after them.","sisters","The sisters follow now"],
      ["water/away","Sacred grove","A return heard first","6267–6277, 6295–6308, 6538–6568","Sent away before the end, the girls come back to the chorus. The messenger hears their lament before they appear. Theseus will refuse to take them back to the hidden place.","withdraw","Why they leave"],
    ], blue, 1);
  const prisoner = trail("The guard with Antigone",
    "Storr 7228–7237, 7282–7309 · The guard brings Antigone to Creon and retraces her arrest. The mound belongs to a later visit.",
    [
      ["guard/ridge","Watch ridge","The storm lifts","7287–7306","When the storm passes and the guards open their eyes, Antigone is already there. The guard never describes her approach.","storm","The sentries lose sight of the body"],
      ["guard/arrest","Edge of the plain","The second rite","7282–7309, 8616–8619","The returning guard saw Antigone pour three libations where the body lay. The messenger later locates the body at the margin of the plain.","seen","Which act did he see?"],
      ["guard/gates","Palace gates","The prisoner arrives","6671, 7228–7237","The guard brings Antigone in. Creon returns from the palace to hear his account.","dust","The earlier report"],
    ], bronze, 1);
  const party = trail("Creon and his attendants",
    "Storr 8451–8482, 8612–8665 · The chorus puts release first. The messenger tells Eurydice that the party completed the burial first.",
    [
      ["creon/advice","Palace gates","Release her first","8451–8453, 8474–8482","The elders name the living girl before the unburied man. Creon declares that he will free her."],
      ["creon/mound","Edge of the plain","Burial comes first","8612–8625","The attendant remembers crossing the plain with Creon, washing the mauled remains, lighting the pyre and piling up earth for Polyneices."],
      ["creon/cry","Rock chamber","A cry before a sight","8625–8665","Creon thinks he recognizes Haemon’s voice. The messenger sees Haemon alive beside the dead Antigone. Only then does Haemon turn his sword against himself."],
      ["creon/return","Palace gates","The king returns","8665–8684, 8693–8711, 8724–8739","After Eurydice’s silent exit, Creon appears mourning his son. A second messenger brings fresh news from inside."],
    ], blue, 2);
  const sentry = trail("The first alarm",
    "Storr 7011–7026, 7055–7092, 7174–7186, 7282–7292 · The reluctant bearer of bad news promises never to come back. His next watch will change his mind.", [
      ["watch/dust","Edge of the plain","The unlucky lot","7055–7092, 8616–8619","The early watch finds dust on the body. The men quarrel over who could have done it, then draw lots to choose the one who must tell Creon.","dust","What the first watch found"],
      ["watch/road","Road to the city","The longest furlong","7011–7026","The guard confesses how often he stopped on his way to Creon. Each time fear urged him to turn back, the prospect of someone getting there first drove him on."],
      ["watch/threat","Palace gates","A threat of death","7011–7026, 7174–7186","Creon threatens to kill the guard if he fails to find the culprits. Alone again, the guard swears the king will never see him here a second time."],
      ["watch/clear","Edge of the plain","The dust swept off","7282–7286","Back at the body the guards clear away the first covering. The burial mound shown here belongs to Creon’s later visit.","clear","What the guards undo"],
      ["watch/night","Watch ridge","To windward","7286–7296","The men take a position above the smell and keep each other awake. By the time the sun is high, a storm blinds them.","storm","The gap in the watch"],
    ], bronze, 1);
  const condemned = trail("Antigone’s last way out",
    "Storr 6671–6758, 7297–7347, 7973–7981, 8111–8188, 8640–8646 · The woman who goes out to honour her brother returns under guard. At the last exit she is still alive.", [
      ["rites/sisters","Palace gates","A private appeal","6671–6697, 6732–6758, 6783–6791, 6851–6854","Outside the gates Antigone asks her sister to help her carry their brother. She resolves to bury him despite Ismene’s refusal.","vow","What the promise can establish"],
      ["rites/urn","Edge of the plain","The act the guards see","7055–7078, 7297–7309","After the storm Antigone finds the body bare, cries out, gathers dust and makes three offerings from a bronze urn. Nobody reports seeing the first covering made.","seen","The second rite"],
      ["rites/confession","Palace gates","The order was public","7228–7238, 7315–7347, 7635–7644","Brought before Creon, she admits the act and says she knew of the prohibition. The king orders both sisters kept under guard.","charges","The admission to Creon"],
      ["rites/chamber","Rock chamber","The living prisoner","7960–7981, 8111–8117, 8182–8188, 8640–8646","Creon spares Ismene and orders Antigone shut in a deserted cave with a little food. She leaves alive. The party that finally gets inside finds her dead."],
    ], rust, 3);
  const augury = trail("Teiresias and his guide",
    "Storr 8239–8245, 8279–8308, 8414–8453 · The boy reports what the blind seer cannot see. The seer explains to Creon why the city’s sacrifices have failed.", [
      ["omen/birds","Augur’s seat","A sound overhead","8279–8287","At his usual seat Teiresias hears an unfamiliar clamour. He recognizes birds fighting by the sound of wings."],
      ["omen/fire","Altars of Thebes","A failed sacrifice","8287–8304","The offering sputters without catching fire. The boy tells Teiresias what happened. The seer connects the failure to flesh carried from the exposed body by birds and dogs."],
      ["omen/palace","Palace gates","A king left to decide","8239–8258, 8294–8308, 8414–8453","The boy leads the seer to Creon. When Teiresias calls for his guide to take him home, the elders urge the king to yield."],
    ], bronze, 4);
  const son = trail("Haemon leaves his father",
    "Storr 7694–7714, 7935–7947, 8640–8665, 8693–8711 · The son who vows his father will never see him again meets him in the chamber.", [
      ["son/quarrel","Palace gates","A threat and an exit","7694–7714, 7935–7947","Creon would put Antigone to death in her bridegroom’s sight. Haemon leaves the argument vowing to stay out of his father’s sight."],
      ["son/sword","Rock chamber","His father comes close","8627–8657","The king hears a voice. Inside the gap the attendant sees Haemon holding Antigone. Haemon lashes out at his father, misses and falls on his own sword."],
      ["son/home","Palace gates","Carried back","8693–8711, 8724–8739, 8757–8763","Creon appears with the proof of his guilt. The messenger identifies the body at his feet and the king recalls holding his lifeless son moments earlier."],
    ], rust, 2);
  const wife = trail("Eurydice turns back",
    "Storr 8594–8615, 8665–8690, 8724–8793 · Eurydice sets out to pray. What she hears at the door sends her back inside.", [
      ["wife/halls","Royal halls","A prayer interrupted","8594–8608","She is on her way to pray to Pallas when a cry reaches her as she draws back the bar. Her attendants catch her when she faints."],
      ["wife/news","Palace gates","She asks to hear it all","8594–8615, 8640–8665","She asks the attendant to repeat his story. Standing outside the palace, she learns what he saw at the cave."],
      ["wife/silence","Royal halls","Two readings of silence","8665–8690","The queen leaves without speaking. The attendant hopes she prefers to mourn in private. The elders fear the silence itself."],
      ["wife/altar","House altar","A second messenger","8724–8739, 8766–8771, 8787–8793","The report from within places her death beside an altar. She mourns Megareus and Haemon and blames Creon with her last breath."],
    ], blue, 2);
  // Keep the principal crossings and reversals in the short list.
  for (const route of [embassy,corinthian,queen,blind,sister,exile,water,augury,son,wife]) route.major = false;
  const gap = (from,to,loc,reason) => ({from,to,directed:true,break:`Storr ${loc} · ${reason}`});
  const bend = (from,to,...via) => ({from,to,directed:true,via});
  const via = (from,to,bends) => bend(from,to,...bends.slice(1,-1));
  return {
    ...sheet("-land","Three departures",
      "Read the broad arrows from left to right. The child reaches Corinth before the man leaves it. At Colonus the father leads his daughters. At Thebes Creon reaches the mound before the cave. Other journeys retrace the scenes, including paths people are only told to take. Enlarge the picture for the smaller places. Each play has its own stage. Buildings, dress, distances and directions are imagined. Neither the junction in Phocis nor the secret grave can be located from this drawing. Numbers count file lines in Storr’s translation.",
      {chart:"land", survey:true, climate:"none", allEstimated:true, panels:{y:[322,636]}, cartouche:[204,49]},
      [[recalled,saved,embassy,survivor,corinthian,queen,blind],
       [led,daughter,sister,rescue,exile,water],
       [prisoner,party,sentry,condemned,augury,son,wife]], [
        [sceneRef(king,"the journey from Corinth, the roads of Phocis and the Sphinx","63–76, 153–156, 332–347, 1472–1478, 1584–1626, 3006–3008"),
          sceneRef(king,"the messenger’s two journeys and the handover on Cithaeron","63–69, 1432–1448, 1584–1586, 1768–1818, 1845–1849, 1955–1978, 2014–2121, 2288–2346, 2432–2498"),
          sceneRef(king,"the suppliants and Creon’s return from Delphi","97–117, 178–274, 302–352"),
          sceneRef(king,"the escape, the upland posting and the return of the servant","287–314, 1438–1440, 1472–1478, 1528–1566, 1689–1697, 2248–2297, 2332–2346, 2432–2498"),
          sceneRef(king,"Jocasta’s exits and the report from the bridal chamber","97–106, 1245–1258, 1694–1697, 1749–1768, 2195–2207, 2481–2498, 2571–2644, 2844–2885, 2973–3003")],
        [sceneRef(colonus,"the last procession, the water and the withdrawal","3106–3132, 6131–6169, 6218–6308, 6538–6568"),
          sceneRef(colonus,"Antigone guides Oedipus from one seat to another","3053–3056, 3106–3186, 3341–3351, 3421–3525, 3681–3695"),
          sceneRef(colonus,"the arrival of Ismene and the instructions for the sacrifice","3763–3788, 3873–3908, 4016–4019, 4091–4203, 4874–4876, 4990–4999, 5428–5466, 5527–5532"),
          sceneRef(colonus,"the abduction and the orders for pursuit","4990–4999, 5145–5190, 5324–5392, 5428–5430, 5494–5505, 5527–5548"),
          sceneRef(colonus,"the suppliant at Poseidon’s altar and his Argive army","3897–3905, 5544–5575, 5707–5815, 5861–5910, 5946–5991")],
        [sceneRef(antigone,"the sentry’s two reports and the watch on the ridge","6671, 7011–7026, 7055–7092, 7174–7186, 7228–7258, 7282–7309, 8616–8619"),
          sceneRef(antigone,"Haemon’s exit, the burial, the cave and the two messengers","7694–7714, 7935–7947, 8451–8482, 8594–8711, 8724–8793"),
          sceneRef(antigone,"the sisters at the gates and the last journey of Antigone","6671–6791, 6851–6854, 7055–7078, 7228–7238, 7297–7347, 7635–7644, 7960–7981, 8111–8188, 8640–8646"),
          sceneRef(antigone,"the boy guides Teiresias to Creon","8239–8258, 8279–8308, 8414–8453")],
      ]),
    places, anchors, scene,
    land:{
      coast:[],
      roads:[
        {name:"Road from Delphi",points:branches[1],kind:"road"},
        {name:"Road from Daulis",points:branches[2],kind:"road"},
        {name:"Packmen’s fork",points:packRoad,kind:"track"},
        {name:"Branch track",points:packFork,kind:"track"},
        {name:"The guard’s road",points:guardRoad,kind:"road"},
      ],
    },
    passages:[
      via("Corinth","Delphi",question), via("Delphi","Three roads",encounter), via("Three roads","Thebes",arrival),
      gap("Thebes","Mount Cithaeron","63–69, 1441–1444, 2444–2489","Storr’s argument links the palace child with the mountain. The two accounts of giving him away differ."),
      via("Mount Cithaeron","Corinth",baby),
      bend("Thebes","Delphi",[1135,280],[923,280],[740,276]),
      bend("Delphi","Palace altar",[740,244],[995,242]),
      bend("Thebes","Three roads",[1081,273]),
      gap("Thebes","Distant pastures","1551–1558","Jocasta specifies no particular pasture for the man she sent away."),
      gap("Distant pastures","Thebes","2248–2263","The king first sees the escort as the servant approaches the palace."),
      bend("Corinth","Thebes",[518,280],[815,277],[1170,284]),
      bend("Thebes","Palace altar",[1113,246]),
      bend("Palace altar","Vestibule",[1126,228]),
      bend("Vestibule","Bridal chamber",[1214,184]),
      bend("Thebes","Bridal chamber",[1242,231],[1242,178]),
      bend("Bridal chamber","Thebes",[1207,200],[1211,239]),

      via("Sacred grove","Brazen stairs",guide),
      bend("Sacred grove","Covert",[166,537]),
      bend("Covert","Rock ledge",[169,532],[237,537]),
      gap("Theban home","Sacred grove","3763–3788, 3884–3889","Ismene spares her father an account of the search that brought her here."),
      gap("Sacred grove","Living spring","4178–4203","The elders point the way beyond the grove. Ismene’s progress towards the spring goes unseen."),
      gap("Living spring","Sacred grove","4874–4876, 5428–5430","Creon announces the capture. Ismene next appears with Theseus. Where she was taken remains open."),
      bend("Poseidon’s altar","Sacred grove",[310,551]),
      gap("Sacred grove","Pack paths","5176–5183","Theseus orders his riders to the fork. Nobody reports their arrival there."),
      gap("Pack paths","Sacred grove","5361–5392, 5428–5430, 5527–5532","The chorus can only imagine the pursuit. Theseus brings the girls back without saying where he fought."),
      bend("Theban home","Argos",[170,397]),
      gap("Argos","Poseidon’s altar","5544–5575, 5756–5785","Polyneices mentions both his marriage and the siege as he makes his plea. His route to the altar is unknown."),
      bend("Rocky basin","Steep slope",[821,485],[855,454]),
      bend("Steep slope","Rocky basin",[846,447],[811,486]),
      bend("Rocky basin","Sacred grove",[770,553],[544,587],[292,580]),

      bend("Watch ridge","Edge of the plain",[763,815]),
      gap("Edge of the plain","Palace gates","7228–7237, 7297–7309","The guard brings Antigone in before he describes the arrest. Their journey takes place offstage."),
      via("Palace gates","Edge of the plain",burial), via("Edge of the plain","Rock chamber",search),
      gap("Rock chamber","Palace gates","8665–8711","The messenger’s story ends. The queen withdraws before the king appears. The return journey goes unseen."),
      bend("Edge of the plain","Road to the city",[598,843],[550,839]),
      bend("Road to the city","Palace gates",[469,850],[304,854]),
      bend("Edge of the plain","Watch ridge",[787,829]),
      gap("Palace gates","Rock chamber","7942–7981, 8182–8188, 8640–8646","Haemon and Antigone leave separately. Neither journey to the cave is shown."),
      bend("Augur’s seat","Altars of Thebes",[901,740]),
      gap("Altars of Thebes","Palace gates","8239–8245, 8279–8304","The seer describes failed offerings after his arrival. The play gives no road from the altars."),
      bend("Royal halls","Palace gates",[195,832]),
      bend("Palace gates","Royal halls",[224,830]),
      bend("Royal halls","House altar",[198,790]),
    ],
  };
}

function write(dir, page) {
  const { spec } = writeSheet(dir, page);
  if (page.anchors) {
    const { anchors } = page;
    const map = JSON.parse(fs.readFileSync(spec));
    writeJSON(spec, { ...map, anchors });
    const keys = new Map(Object.entries(anchors).map(([key, value]) => [value, key]));
    for (const field of ["places", "passages", "land"]) if (map[field]) {
      const json = JSON.stringify(page[field], (_, value) => keys.get(value) ?? value);
      writeJSON(path.join(dir, map[field]), JSON.parse(json));
    }
  }
  const world = require("../data").compile({spec}).worlds[0];
  const {renderThumbSVG, plateLimit} = require("../build");
  const size = Buffer.byteLength(renderThumbSVG(world));
  if (size >= plateLimit(world)) throw Error("Oversized plate " + page.id);
  console.log(page.id, size, "/", plateLimit(world));
}

const dir = process.argv[2];
for (const page of [witnesses(), family(), roads()]) {
  if (!dir || path.basename(dir) === page.id) write(dir || path.join("data", page.id), page);
}
