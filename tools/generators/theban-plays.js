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
function sheet(suffix, name, note, geography, routes = []) {
  return {
    id: group + suffix, companion: group, title: "The Theban Plays", name,
    author: "Sophocles", category: "Literary & historical", preview: [0, 0, 1400, 960],
    sources, note, geography, books: plays.map((title, i) => ({
      title, sources, limits: "Francis Storr translation · Gutenberg 31 · File lines. " + scope[i], routes: routes[i] || [],
    })),
  };
}
const cite = (lines, note) => ({ locator: "Storr · lines " + lines, refs: [0], note });

function witnesses() {
  const spec = [];
  const words = (x, y, text, size, style = "label", tint = "ink") =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, tint = "ink", weight = 1, line = "solid") =>
    spec.push({ mark: "rule", points, tint, weight, line });
  const claim = (play, id, name, lines, note, m) =>
    spec.push({ ...m, id, name, books: [play], ...cite(lines, note) });
  const card = (x, y, w, h, title, text, size = 23, tint = "ink", shape = "plain") =>
    ({ mark: "card", box: [x-w/2, y-h/2, w, h], title, text, size, tint, shape });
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
  words(1103, 394, "The child is the questioner.", 26, "caption", "red");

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
  for (const x of [1032,1052]) rule([[x-10,572],[x+10,526]], "red", 5);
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
  for (const x of [1208,1240,1272]) spec.push({
    mark: "shape", at: [x,859], tint: "teal", fill: "teal", weight: 2,
    path: "M0 0 Q-16 25 0 25 Q16 25 0 0 Z",
  });

  return sheet("", "Blind spots",
    "Who can say what happened? Follow the reports to the servant and the child, then the hands that guide at Colonus. The gap marks what the messenger misses. At Thebes dotted lines leave the first burial open. The guard identifies Antigone at the second rite. Read each play on its own. Numbers count file lines in Storr’s translation.",
    { chart: "diagram", archetype: "board", cartouche: [227,104], spec });
}

// Jocasta belongs to two unions a generation apart. Fix the second joint directly
// below her, leaving the descent to Oedipus visible beside the marriage.
function family() {
  const rows = [183, 318, 514, 724];
  const { person, marry, link, layout } = tree({ rows, gap: 33, couple: 45 });
  const x = {};
  function add(id, row, column, name, epithet, house, lines, note, more = {}) {
    x[id] = column;
    person(id, row, name, epithet, { house, w: 150, h: 63, size: 18, ...cite(lines, note), ...more });
  }
  const focus = { solid: true, major: true, w: 178, h: 76 };
  add("labdacus", 0, 527, "Labdacus", "Father of Laius", "thebes", "440–448",
    "In asking the city for help, Oedipus names the murdered king’s father. He is naming his own grandfather.");
  add("menoeceus", 0, 1062, "Menoeceus", "Father of Creon", "creon", "6957–6979",
    "The elders address Creon by his father’s name after he announces the different fates of the brothers.");
  add("merope", 1, 125, "Merope", "Called mother", "corinth", "1584–1605, 1931–1932, 2014–2047",
    "Oedipus calls her mother and wife of Polybus. Her part in raising him follows from his account. The messenger describes giving the baby to Polybus.");
  add("polybus", 1, 323, "Polybus", "Foster father", "corinth", "1584–1605, 2014–2047",
    "The man Oedipus feared to kill loved the child the Corinthian gave him. The messenger rules out blood kinship.");
  add("laius", 1, 527, "Laius", "Father of Oedipus", "thebes", "2432–2454, 4386–4399",
    "The herdsman calls the infant Laius’ son by repute. At Colonus, Theseus recognizes the son of Laius.");
  add("jocasta", 1, 837, "Jocasta", "Mother and wife", "thebes", "1432–1448, 2450–2478, 5269–5279",
    "The herdsman says the queen entrusted the infant to him. At Colonus Oedipus tells Creon how that same woman bore children to the son she had borne.", focus);
  add("creon", 1, 1062, "Creon", "Jocasta’s brother", "creon", "1252–1264, 5269–5279, 7380–7384",
    "He knows Antigone is his sister’s child when he threatens her life.");
  add("eurydice", 1, 1272, "Eurydice", "Mother of Haemon", "creon", "6657–6658, 8724–8739",
    "The second messenger takes Creon from one loss to the next. The wife waiting inside is the mother of the son at his feet.");
  add("oedipus", 2, 682, "Oedipus", "Father and brother", "thebes", "898–907, 2481–2498, 2902–2922",
    "The seer anticipates this double relationship. After the recognition, Oedipus hears the girls sob. He reaches for them as their father and as their brother.", focus);
  add("haemon", 2, 1167, "Haemon", "Betrothed to Antigone", "creon", "6657–6658, 8640–8665",
    "Creon’s son lives long enough to see his father at the cave. The messenger speaks of a wedding in death.");
  add("polyneices", 3, 161, "Polyneices", "Claims seniority", "thebes", "5719–5737, 5763–5772, 6957–6979",
    "The exile claims the throne as elder son. After the brothers kill one another Creon forbids his burial.");
  add("eteocles", 3, 385, "Eteocles", "Receives burial rites", "thebes", "5763–5772, 6761–6780, 6957–6979",
    "Polyneices calls him the younger brother. Ismene recalls the day both died. Creon orders funeral honours for Eteocles.", { aliases: ["Etocles"] });
  add("ismene", 3, 682, "Ismene", "Daughter and sister", "thebes", "2902–2922, 3782–3792, 4282–4301, 7501–7509",
    "She joins her father and sister at Colonus. Before Creon she offers to share Antigone’s guilt if her sister agrees.");
  add("antigone", 3, 958, "Antigone", "Daughter and sister", "thebes", "2902–2922, 3106–3132, 4282–4301, 7380–7384",
    "She shares a mother with the father she guides. She is also the niece of the king who condemns her.", focus);
  link("labdacus","laius","parent",{note:"Storr 440–448 · Oedipus asks about the son of Labdacus."});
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
  marry("creon","eurydice",["haemon"],{note:"Storr 6657–6658, 8724–8739 · His father returns with him. His mother is inside."});
  link("jocasta","creon","kin",{label:"Siblings",pinLabel:true,note:"Storr 1252–1264, 5269–5279 · Oedipus names Creon’s sister as his mother."});
  link("merope","oedipus","foster",{
    certainty:"inferred", via:[[125,514]], note:"Storr 1584–1605, 2014–2047 · Oedipus remembers both Corinthian parents comforting him after the taunt.",
  });
  link("polybus","oedipus","foster",{via:[[323,450],[511,450]],note:"Storr 2014–2047 · Polybus received him from the messenger."});
  for (const id of ["polyneices","eteocles"]) link("oedipus",id,"parent",{
    via:[[x[id], id === "polyneices" ? 577 : 629]], note:"Storr 6957–6979 · Creon gives separate orders about the two sons of Oedipus.",
  });
  link("haemon","antigone","bond",{via:[[1167,724]],label:"Betrothed",pinLabel:true,note:"Storr 6657 · The cast list calls the pair betrothed."});
  const {nodes,unions,edges} = layout();
  for (const node of nodes) node.at[0] = x[node.id];
  for (const u of unions) {
    const [a, b] = u.partners.map(id => nodes.find(n => n.id === id).at);
    u.at = [a[1] === b[1] ? (a[0]+b[0])/2 : a[0], b[1]];
  }
  const label = (text, x, y, size = 21, italic = false) => ({text, at:[x,y], size, italic});
  const vignette = (name, lines, note, ...marks) => ({name, ...cite(lines,note), marks});
  const vignettes = [
    vignette("The hands", "2902–2922", "Oedipus names the two relationships as he reaches out.",
      label("“A brother’s hands, a father’s”", 766, 94, 39, true)),
    vignette("The Corinthian home", "1584–1605, 2014–2047", "The messenger explains how Polybus came to call Oedipus his son.",
      label("Corinth", 224, 215, 34), label("Who raised the child?", 224, 250, 22, true)),
    vignette("Two marriages", "1432–1448, 2450–2478, 5269–5279", "The line through the son turns back to Jocasta.",
      label("His mother", 757, 423, 19, true), label("His wife", 924, 423, 19, true)),
    vignette("Two sons", "5269–5279, 5763–5772, 6761–6780, 6957–6979", "Creon names the boys as sons of Oedipus. Taking Jocasta as their mother requires reading his words with those of Oedipus at Colonus.",
      label("The brothers", 272, 824, 30), label("One day, two decrees", 272, 861, 22, true)),
    vignette("Two daughters", "2902–2922, 4282–4301, 5269–5279", "Jocasta makes Oedipus and each of his daughters maternal half-siblings.",
      label("The sisters", 820, 824, 30), label("They share their father’s mother.", 820, 861, 22, true)),
    vignette("The promised bride", "6657, 8640–8665", "The messenger’s wedding image belongs to his account of the deaths.",
      label("Haemon", 1210, 824, 30), label("A wedding in death", 1210, 861, 22, true)),
  ];
  return sheet("-kin","A father and a brother",
    "Trace Jocasta’s two marriages to Antigone. Jocasta gave birth to Antigone and to Antigone’s father. At Colonus he calls both daughters his sisters. The sons’ lines follow Creon’s explicit naming of their father. Their mother is understood from the other plays. The two paths from Corinth show care. Storr’s file lines run across all three plays.",
    {chart:"genealogy", cartouche:[184,88], nodes, unions, edges, vignettes,
      houses:[{id:"thebes",name:"Thebes",color:"#9d352b"},{id:"corinth",name:"Corinth",color:"#245f62"},{id:"creon",name:"Creon",color:"#755129"}]});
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
function trail(name, note, stops, tint) {
  const visits = stops.map(([id, place, label, loc, text, item, link]) => ({
    id, place, label, ...cite(loc, text),
    ...(item && {links:[{label:link, hash:"#theban-plays?item="+item}]}),
  }));
  return {name, note, visits, stops:visits.map(v => v.place), refs:[0], major:true, tint};
}
function roads() {
  const {group: join, shape, line, arrow, ribbon, smooth} = K;
  const anchors = {
    hill:[194,259], city:[516,259], oracle:[844,259], fork:[1204,259],
    grove:[206,563], threshold:[921,563],
    palace:[209,870], plain:[696,870], cave:[1178,870],
  };
  const {hill, city, oracle, fork, grove, threshold, palace, plain, cave} = anchors;
  const cityFloor = city[1]-29, groveFloor = grove[1]-23, plainFloor = plain[1]-26;
  const road = (start,end,dy) => [start,[(start[0]+end[0])/2,start[1]+dy],end];
  const baby = road(hill,city,9), question = road(city,oracle,-9), encounter = road(oracle,fork,9);
  const guide = road(grove,threshold,12), burial = road(palace,plain,11), search = road(plain,cave,-8);
  const strip = (points, tint) => shape(arrow(points, {tail:6,neck:10,head:24,length:25}),"roof",tint);
  const atStage = (x, y, pose, tint, options) => F.person(x,y,{pose,scale:5.7,dress:"robe",tint,...options});
  const cross = [fork[0],164];
  const mound = smooth([[plain[0]-128,plainFloor],[plain[0]-73,plainFloor-31],
    [plain[0]-33,plainFloor-69],[plain[0]+22,plainFloor-73],[plain[0]+87,plainFloor-22],[plain[0]+134,plainFloor]],13);
  const scene = join(
    frieze(49,153,blue),frieze(355,178,rust),frieze(670,96,bronze),
    // The two accounts meet at Corinth. The infant arrives there before the
    // young man leaves it. Their order of disclosure runs the other way.
    cithaeron(hill[0],241),
    portico(city[0],cityFloor,159,80,false),
    portico(oracle[0],cityFloor,205,94,true),
    [[1043,222],[1085,76],[1340,91]].map(p => shape(ribbon([p,cross],12,27),"masonry","#ae8b61")),
    atStage(fork[0]-10,cityFloor,"hold",rust,{hold:"staff"}),
    strip(baby,blue), strip(question,rust), strip(encounter,rust),
    // At Colonus the blind man strides out ahead of the sisters. Stop at
    // the public part of the story. The slash marks end the line entirely.
    F.tree(178,groveFloor,{h:151,tint:"#55694d",seed:3}),
    F.tree(108,groveFloor,{h:168,tint:"#748859"}),
    F.tree(249,groveFloor,{h:134,seed:13,tint:"#83984c"}),
    F.tree(103,groveFloor,{kind:"bush",h:27,tint:"#687c49"}),
    F.tree(191,groveFloor,{kind:"bush",h:50,tint:"#758043"}),
    F.rock(grove[0]+56,groveFloor,{w:98,h:38}),
    line([[54,groveFloor],[328,groveFloor]],2),
    atStage(454,groveFloor,"walk",bronze,{dress:"gown"}),
    atStage(540,groveFloor,"walk",blue,{dress:"gown"}),
    atStage(729,groveFloor,"point",rust,{hair:"#e4ddca"}),
    brazenStairs(threshold[0]-93,groveFloor),
    strip(guide,rust),
    [1072,1106].map(x => shape(ribbon([[x-32,566],[x+32,407]],12,12),"roof",rust)),
    // The last scene places the mound before the cave. The queen has
    // stayed by the palace. She hears about both from an attendant.
    portico(palace[0],plainFloor-15,233,113,false),
    atStage(372,plainFloor,"stand",blue,{dress:"gown"}),
    atStage(456,plainFloor,"reach",bronze,{flip:true}),
    K.ground(mound,plainFloor+4,{tint:"#aa8255"}), K.strata(mound.slice(4,-4),plainFloor,[13,25],{wobble:2}),
    F.cave(cave[0],plainFloor,{w:310,h:151,tint:"#79644d",rim:"#aa9268"}),
    shape([[1043,844],[1060,780],[1088,741],[1132,758],[1158,774],[1191,746],
      [1220,729],[1253,756],[1290,769],[1310,844]],"interior","#4d3e34"),
    shape([[1079,844],[1094,799],[1121,787],[1166,805],[1198,769],
      [1223,763],[1265,801],[1272,844]],"interior","#332c29"),
    F.rock(cave[0]-128,plainFloor,{w:62,h:38}),
    F.rock(cave[0]+96,plainFloor,{w:56,h:52,seed:3}),
    K.times(3,i => line(K.arc(1091,777,107+22*i,63+22*i,154,208,14),3,"wall")),
    strip(burial,blue), strip(search,blue));
  const stop = at => ({at,offset:[0,41],major:true,kind:"illustrated"});
  const places = {
    settlements:{
      "Mount Cithaeron":stop(hill), "Corinth":stop(city), "Delphi":stop(oracle), "Three roads":stop(fork),
      "Sacred grove":stop(grove), "Brazen stairs":stop(threshold),
      "Palace gates":stop(palace), "Edge of the plain":stop(plain), "Rock chamber":stop(cave),
    },
    titles:{
      [king]:[700,57,0,27,"region"], "The child arrives":[514,89,0,21,"warning"],
      "The king remembers":[1153,54,0,21,"warning"],
      [colonus]:[700,363,0,27,"region"], "Oedipus leads":[697,411,0,23,"warning"],
      "His daughters follow":[464,607,0,22,"plain"],
      "Theseus alone":[1232,468,0,22,"warning"], "may stay":[1232,509,0,20,"plain"],
      [antigone]:[700,678,0,27,"region"],
      "Eurydice listens":[414,715,0,21,"plain"], "First the mound":[704,727,0,23,"warning"],
      "Then a cry":[1166,668,0,23,"warning"],
    },
    regions:{[king]:panel(0,0,1400,322),[colonus]:panel(0,322,1400,636),[antigone]:panel(0,636,1400,960)},
  };
  const recalled = trail("Oedipus remembers",
    "Storr 1584–1626 · A question about his birth sends Oedipus to Delphi. His recollection of killing strangers raises a second question.",
    [
      ["king/corinth","Corinth","The taunt","1584–1598","A man at a banquet challenges Oedipus’s parentage. Polybus and Merope try to comfort him.","polybus","The man called father"],
      ["king/delphi","Delphi","A different answer","1598–1605","Apollo tells him what he will do to his parents. Oedipus still lacks their names."],
      ["king/roads","Three roads","A stranger struck","1472–1478, 1606–1626","Jocasta names the roads from Delphi and Daulis. Oedipus recalls a clash at a junction. Its exact position remains unknown.","memory","What Oedipus remembers"],
    ], rust);
  const saved = trail("The infant Oedipus",
    "Storr 2014–2121, 2432–2498 · The two shepherds account for the baby’s arrival in Corinth long before the trip to Delphi.",
    [
      ["child/mountain","Mount Cithaeron","A child passed on","2050–2121, 2317–2329, 2481–2490","The Corinthian remembers three summers on Cithaeron with the Theban shepherd. He took the child from him there. Neither man dates the handover.","herdsman","Why he spared the child"],
      ["child/gift","Corinth","A child received","1584–1586, 2014–2047","The Corinthian describes giving the baby to Polybus. Oedipus grew up calling Polybus his father.","gift","The gift to Polybus"],
    ], blue);
  const led = trail("Oedipus and his daughters",
    "Storr 6153–6169, 6218–6275 · The messenger remembers Oedipus leading them all. The company reaches the stairs. Later the daughters must withdraw.",
    [
      ["guide/grove","Sacred grove","The guide changes","3106–3132, 6153–6169","Antigone leads Oedipus at the opening. When they leave, Oedipus tells both daughters to follow without touching him.","guide","The father takes the lead"],
      ["guide/stairs","Brazen stairs","The company halts","6218–6234, 6268–6292","The messenger places a pause at the stairs. The daughters fetch water for their father. After the parting only Theseus stays. The messenger looks back too late to see what happens.","glance","The backward glance"],
    ], rust);
  const prisoner = trail("The guard with Antigone",
    "Storr 7228–7237, 7282–7309 · The guard brings Antigone to Creon and retraces her arrest. The mound belongs to a later visit.",
    [
      ["guard/arrest","Edge of the plain","The second rite","7282–7309, 8616–8619","The returning guard saw Antigone pour three libations where the body lay. The messenger later locates the body at the margin of the plain.","seen","Which act did he see?"],
      ["guard/gates","Palace gates","The prisoner arrives","6671, 7228–7237","The guard brings Antigone in. Creon returns from the palace to hear his account.","dust","The earlier report"],
    ], bronze);
  const party = trail("Creon and his attendants",
    "Storr 8451–8482, 8612–8665 · The chorus puts release first. The messenger tells Eurydice that the party completed the burial first.",
    [
      ["creon/advice","Palace gates","Release her first","8451–8453, 8474–8482","The elders name the living girl before the unburied man. Creon declares that he will free her."],
      ["creon/mound","Edge of the plain","Burial comes first","8612–8625","The attendant remembers crossing the plain with Creon, washing the mauled remains, lighting the pyre and piling up earth for Polyneices."],
      ["creon/cry","Rock chamber","A cry before a sight","8625–8665","Creon thinks he recognizes Haemon’s voice. The messenger sees Haemon alive beside the dead Antigone. Only then does Haemon turn his sword against himself."],
      ["creon/return","Palace gates","The king returns","8665–8684, 8693–8711, 8724–8739","After Eurydice’s silent exit, Creon appears mourning his son. A second messenger brings fresh news from inside."],
    ], blue);
  const via = (from,to,bends) => ({from,to,directed:true,via:bends.slice(1,-1)});
  return {
    ...sheet("-land","Three departures",
      "Read each scene separately, from left to right. The baby arrives at Corinth before the young man leaves. At Colonus the route breaks off before the secret. At Thebes the mound comes before the cave. These are schematic scenes of recalled journeys. The buildings, clothing, distances and directions are imagined. No crossroads or grave can be located from them. Numbers follow Storr’s English file.",
      {chart:"land", survey:true, climate:"none", allEstimated:true, panels:{y:[322,636]}, cartouche:[204,49]},
      [[recalled,saved],[led],[prisoner,party]]),
    places, anchors, scene,
    land:{coast:[]},
    passages:[
      via("Corinth","Delphi",question), via("Delphi","Three roads",encounter),
      via("Mount Cithaeron","Corinth",baby), via("Sacred grove","Brazen stairs",guide),
      {from:"Edge of the plain",to:"Palace gates",directed:true,break:"Storr 7228–7237, 7297–7309 · The guard brings Antigone in before he describes the arrest. Their journey takes place offstage."},
      via("Palace gates","Edge of the plain",burial), via("Edge of the plain","Rock chamber",search),
      {from:"Rock chamber",to:"Palace gates",directed:true,break:"Storr 8665–8711 · The messenger’s story ends. The queen withdraws before the king appears. The return journey goes unseen."},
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
