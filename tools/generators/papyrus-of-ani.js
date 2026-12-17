// Run with node tools/generators/papyrus-of-ani.js. The gate emblems and balance
// are drawn from Budge’s descriptions, independently of any facsimile.
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { shape, line, group, place, box, ring, round, smooth, times } = require("../kit/shapes");
const id = "papyrus-of-ani";
const { title, author } = require("../../data/works/sacred.json").find(w => w.id === id);
const plate = require("../../data/plates/sacred.json")[id];
const source = n => plate.sources[plate.events[n][3] - 1][1];
const paragraph = (section, n) => source(0).split("#")[0] + "#en-s" + section + "-p" + n;
const scene = n => paragraph(18, n);
const weighing = n => paragraph(14, n);

// Boards carry their own palette through all three styles. Convert the kit's
// filled parts to closed outlines and leave the fine strokes open.
function draw(part) {
  const points = a => a.map(([x, y]) => [round(x), round(y)]);
  return [
    ...part.structures.map(({ points: pts, tint }) => ({
      mark: "shape", points: points([...pts, pts[0]]), fill: tint,
      tint: tint === "paper" ? "ink" : tint, weight: 1.65,
    })),
    ...part.lines.map(({ points: pts, weight }) => ({ mark: "shape", points: points(pts), weight: round(weight) })),
  ];
}
const fill = (pts, color = "paper") => shape(pts, "interior", color);
const label = (x, y, text, size, style = "label", tint = "ink") =>
  ({ mark: "text", at: [x, y], text, size, style, tint });
const rule = (x, y, w, tint = "ink", weight = 0.7) =>
  ({ mark: "rule", points: [[x, y], [x + w, y]], tint, weight });
const card = (x, y, w, h, title, size, claim, style) =>
  ({ mark: "card", box: [x - w / 2, y - h / 2, w, h], shape: "plain", title, size, ...claim, ...style });

function board(suffix, name, cartouche, subtitle, note, limits) {
  const sources = [], spec = [];
  function claim(id, name, locator, note, ...urls) {
    const refs = urls.map(url => {
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    });
    return { id, name, locator, refs, books: [title], note };
  }
  function save() {
    const sheet = {
      id: id + suffix, name, title, author, companion: id, category: "Classical & mythic",
      preview: [0, 0, 1400, 960], note, sources, books: [{ title, sources, limits, routes: [] }],
      geography: { chart: "diagram", archetype: "board", cartouche, subtitle, spec },
    };
    const { bytes, limit } = writeSheet(path.resolve(__dirname, "../../data", sheet.id), sheet);
    console.log(sheet.id, bytes, "of", limit, "bytes");
  }
  return { spec, claim, save };
}

// A seated figure facing left. Use the same seat as a counting sign for the
// twelve above the scales, without assigning the gods individual identities.
function seated(head, tint, staff = false) {
  const face = {
    hare: [[-11,-82],[-20,-102],[-19,-114],[-14,-113],[-3,-87],[0,-89],[2,-112],[7,-117],[11,-107],[6,-82],[11,-69],[1,-61],[-15,-61],[-23,-68]],
    lion: [[-15,-80],[-15,-88],[-10,-90],[-4,-85],[5,-86],[11,-91],[15,-87],[13,-81],[19,-68],[14,-51],[3,-47],[-12,-56],[-19,-59],[-24,-68],[-17,-73]],
    bird: [[-17,-80],[-4,-86],[8,-81],[14,-56],[0,-54],[-10,-66],[-17,-66],[-25,-61],[-24,-71],[-18,-75]],
    man: [[-14,-80],[-4,-86],[5,-85],[11,-78],[13,-54],[1,-51],[-5,-62],[-15,-62],[-15,-68],[-20,-69],[-15,-73]],
  }[head];
  return group(
    fill(box(-5,-27,26,27), "gold"),
    fill([[-11,-61],[4,-63],[11,-53],[8,-38],[13,-30],[10,-24],[-11,-24],[-15,-4],[-12,0],[-36,0],[-33,-4],[-24,-6],[-24,-31],[-11,-36],[-15,-49]], tint),
    fill([[-10,-35],[9,-37],[12,-26],[-18,-24],[-19,-9],[-25,-9],[-26,-32]], "paper"),
    fill(face, "gold"),
    head === "man" && fill([[-15,-78],[-9,-85],[3,-86],[11,-80],[14,-53],[0,-52],[-2,-79]], tint),
    head === "bird" && fill(ring(-3,-99,13), "red"),
    fill([[-8,-55],[-5,-49],[-16,-41],[-39,-47],[-39,-51],[-19,-49]], "gold"),
    staff && line([[-39,0],[-39,-75],[-45,-78],[-37,-81],[-34,-76]], 2.6),
    line([[-15,-74],[-11,-76],[-7,-74],[-12,-73],[-14,-74]], 1.5),
    line([[-13,-57],[-8,-51],[0,-51],[7,-57]], 2),
    line([[2,-26],[-7,-35]], 1.1), line([[-5,-26],[-14,-34]], 1.1),
  );
}

function lintel(x, y, width, tint) {
  return group(
    fill(box(x, y, width, 7), tint),
    fill([[x,y],[x-8,y-12],[x+width+8,y-12],[x+width,y]], "gold"),
    times(Math.floor(width/10), i => line([[x+4+10*i,y-10],[x+6+10*i,y-2]], 1.3)),
    [x, x + width - 8].map(at => fill(box(at,y+7,8,124), tint)),
    fill(box(x-7,y+131,width+14,6), tint),
  );
}

function gates() {
  const { spec, claim, save } = board("", "Seven gates, then one", [233,130], "Counting begins again at the first pylon",
    "Start with the three offices at each Arit in spell 147. Follow the arrow from the seventh herald to the first doorkeeper in spell 146. Budge prints the spells in that order. The dotted line leads from the last pylon in Ani’s papyrus to the editor’s appendix. Select a name to read its place in the address.",
    "The names follow E. A. Wallis Budge’s 1895 translation, including his doubt about the first watcher. The drawings adapt his descriptions of the seventh gate and the first pylon. The lines show the order of reading. The addresses give no journey times.");

  spec.push(
    { mark: "band", box: [60,663,780,54], tint: "red" },
    { mark: "band", box: [60,743,780,166], tint: "ink", line: "dashed" },
    ...draw(group(
      lintel(499,52,264,"teal"),
      place(seated("hare","teal"),565,183), place(seated("lion","red"),644,183), place(seated("man","teal"),723,183),
      lintel(1149,52,125,"red"), place(seated("bird","red"),1221,183),
    )),
    label(630,219,"Seventh Arit",23,"caption","teal"),
    label(1210,219,"First pylon",23,"caption","red"),
    label(959,86,"The count restarts",17,"heading","red"),
    label(865,147,"7",60,"title","teal"), label(1054,147,"1",60,"title","red"),
    { mark: "rule", points: [[904,130],[1010,130],[988,119],[1010,130],[988,141]], weight: 4, tint: "red" },
    label(956,186,"Three offices give way to one.",22,"caption"),
    rule(60,239,1278,"gold",2.3),
    label(450,282,"Spell 147  ·  Seven gates",38,"title","teal"),
    label(1140,282,"Spell 146  ·  Ten pylons",38,"title","red"),
    label(100,326,"Arit",16,"heading","teal"),
    label(1140,326,"Pylon and doorkeeper",16,"heading","red"),
  );

  const offices = ["Doorkeeper", "Watcher", "Herald"];
  const gateRows = [
    ["Sekhet-hra-asht-aru", "Meti-heh (?)", "Ha-kheru", "Ani asks Osiris to lead him on."],
    ["Un-hat", "Seqet-hra", "Uset", "Ani asks to pass through and see Ra."],
    ["Qeq-hauau-ent-pehui", "Se-res-hra", "Aaa", "Ani says he has opened the way in Re-stau."],
    ["Khesef-hra-asht-kheru", "Seres-tepu", "Khesef-At", "Ani speaks of the weighing of the guilty."],
    ["Ankh-f-em-fent", "Shabu", "Teb-hra-keha-kheft", "Ani describes gathering bones and limbs together."],
    ["Atek-au-kehaq-kheru", "An-hri", "Ates-hra", "Ani says he followed the way Anubis made."],
    ["Sekhem-Matenu-sen", "Aa-maa-kheru", "Khesef-khemi", "Ani asks Osiris to favour the ways leading to him."],
  ];
  const cols = [[264,260],[490,173],[707,246]];
  offices.forEach((office, j) => spec.push(label(cols[j][0],326,office,16,"heading","teal")));
  gateRows.forEach((row, i) => {
    const n = i + 1, y = 366 + i * 54, url = source(2 + i);
    const locator = "Plate " + (n < 5 ? "XI" : "XII") + " · spell 147 · Arit " + n;
    spec.push(rule(60,y-27,780,"teal"), label(100,y+8,String(n),29,"title",n === 7 ? "red" : "teal"));
    offices.forEach((office, j) => {
      const uncertain = i === 0 && j === 1;
      const last = n === 7 && j === 2;
      const detail = uncertain ? "Budge puts a question mark after the watcher’s name." :
        last ? "The seventh herald closes this list. The next address begins spell 146." : row[3];
      const refs = [url, last ? source(9) : scene([3,7,10,13,16,19,23][i])];
      spec.push(card(cols[j][0], y, cols[j][1], 46, row[j], last ? 26 : 22,
        claim("arit-" + n + "-" + office.toLowerCase(), row[j] + " · " + office.toLowerCase(), locator,
          "At gate " + n + ", " + row[0] + " keeps the door, " + row[1] + " watches and " + row[2] + " serves as herald. " + detail,
          ...refs), last ? { shape: "round", tint: "red", weight: 2 } : undefined));
    });
  });
  const addresses = [
    "Spell 146 opens with a lady whose words drive destroyers back. Only one office remains.",
    "The second address calls on the lady of heaven and speaks of her fire.",
    "The third address describes offerings at an altar and a voyage to Abtu.",
    "The fourth invokes a lady armed with knives who saves the needy from harm.",
    "Budge marks the reading about breath as uncertain in the address to the flame.",
    "Ani speaks of a lady whose height and breadth elude human knowledge.",
    "The seventh address describes a robe that covers the dead.",
    "The eighth describes a flame that no one can put out.",
    "The ninth invokes a lady of strength who brings peace to her lord’s heart.",
    "The tenth address describes a voice that terrifies. Here the pylon addresses in Ani’s papyrus end.",
  ];
  addresses.forEach((note, i) => {
    const n = i + 1, y = 366 + i * 54, keeper = plate.events[9+i][2].match(/^The keeper is (.+)\.$/)[1];
    const emphasis = n === 1 || n === 10;
    spec.push(rule(948,y-27,390,"red"), card(1143,y,369,46,n + "   ·   " + keeper,emphasis ? 26 : 23,
      claim("pylon-" + n, keeper + " · pylon " + n, "Plate XII · spell 146 · pylon " + n,
        note + " Ani names " + keeper + " as doorkeeper.", source(9+i), ...(n === 10 ? [source(19)] : [])),
      emphasis ? { shape: "round", tint: n === 1 ? "red" : "teal", weight: 2 } : undefined));
  });
  spec.push(
    rule(948,879,390,"red"), label(1143,911,"Ani’s list ends at ten.",22,"caption"),
    { mark: "link", from: "arit-7-herald", to: "pylon-1", tint: "red", arrow: "end", bend: "elbow", via: [[890,690],[890,366]], weight: 4,
      ...claim("restart", "From seven to one", "Plate XII · spells 147 and 146",
        "The last Arit and the first pylon stand together on Plate XII. Budge describes three guards with the heads of a hare, a lion and a man, then one bird-headed guard wearing a disk. The numbering follows the change of spell.",
        scene(20), source(8), scene(24), source(9)) },
    label(450,778,"Budge’s appendix  ·  A different papyrus",25,"title"),
    card(450,834,758,70,"Pylons 11–21",30,
      claim("appendix","The papyrus published by Naville","Plate XII · appendix to spell 146",
        "Budge supplies eleven more addresses from this other papyrus. All omit the doorkeepers’ names. Only the last drops the closing reference to judgement.", source(19))),
    label(450,883,"Eleven more addresses without doorkeeper names",20,"caption"),
    { mark: "link", from: "pylon-10", to: "appendix", line: "dotted", weight: 2.8, tint: "ink",
      ...claim("other-roll","Another papyrus begins","Plate XII · pylon 10 and appendix",
        "Sekhen-ur belongs to Ani’s tenth pylon. Budge introduces the eleventh by explaining the change of papyrus.", source(18),source(19)) },
  );
  save();
}

gates();

// A balance with its two pans at the same height. The symbols name the
// objects in the trial. Their relative size and position carry no weight.
function balance() {
  function pan(x) {
    return group(
      fill([[x-99,581],[x+99,581],[x+73,597],[x+40,604],[x-40,604],[x-73,597]], "gold"),
      line([[x-99,581],[x,407],[x+99,581]], 2.6),
      line([[x-81,589],[x+81,589]], 1.5),
      fill(ring(x,408,9), "red"),
    );
  }
  const heart = group(
    fill(smooth([[-17,-70],[-33,-50],[-32,-25],[0,0],[32,-25],[33,-50],[17,-70]], 8, true), "red"),
    fill([[-19,-85],[19,-85],[13,-71],[-13,-71]],"gold"),
    fill([[-19,-67],[-36,-69],[-39,-58],[-28,-52]],"red"),
    fill([[19,-67],[36,-69],[39,-58],[28,-52]],"red"),
    line([[-20,-65],[0,-59],[20,-65]],2),
    line([[-28,-25],[-20,-19],[0,-15],[20,-19],[28,-25]],1.4),
  );
  const feather = group(
    fill(smooth([[-4,-9],[-15,-32],[-15,-81],[0,-119],[14,-126],[20,-119],[15,-103],[12,-53],[2,-8]],9,true), "teal"),
    line([[0,0],[-2,-58],[0,-92],[10,-115]],2.3),
    times(7,i => line([[-12,-43-7*i],[-2,-30-7*i],[10,-44-7*i]],1.3)),
  );
  return group(
    fill([[449,644],[456,376],[474,376],[481,644]],"teal"),
    fill([[410,644],[520,644],[511,626],[419,626]],"gold"),
    fill(box(435,616,60,10),"red"),
    line([[465,431],[465,615]],2), line([[458,431],[458,615]],1.1),
    fill(box(192,395,546,17),"gold"),
    fill([[442,404],[465,379],[488,404],[465,467]],"paper"),
    fill(ring(465,404,12),"red"), line([[465,419],[465,456]],3),
    pan(220), pan(710), place(heart,220,581), place(feather,710,581),
  );
}

function judgement() {
  const { spec, claim, save } = board("-judgement", "Above the scales", [232,121], "What does twelve count?",
    "Budge counts the seated gods above Ani’s balance across the top of Plate III. Read down the right margin for a different count. The Amduat divides the sun’s night journey into twelve hours. The bracket singles out the two hours on Djedmutesankh’s papyrus.",
    "The balance and the repeated seats are symbols drawn from Budge’s description. Ani’s plea and Thoth’s judgement come from his translation of spell 30B. The names at right are the headings for divisions in his 1905 Book of Am-Tuat. No hour attaches to an individual god or gate in Ani.");
  spec.push(
    { mark: "band", box: [942,658,396,98], tint: "gold" },
    { mark: "rule", points: [[899,50],[899,906]], tint: "gold", weight: 2.5, line: "double" },
    label(652,82,"Ani  ·  Plate III",18,"heading","teal"),
    card(652,129,382,54,"Twelve seated gods",41,
      claim("gods","Twelve seated gods","Plate III · vignette",
        "Ani and his wife enter the hall. Budge counts twelve gods seated above the scales, each with a sceptre. He describes a table of offerings before them.",source(0))),
    label(652,178,"They watch the weighing of Ani’s heart.",23,"caption"),
    ...times(12, i => draw(place(seated("man","teal",true),103 + 66*i,306,{ scale: 0.92 }))).flat(),
    rule(60,308,798,"teal",3), rule(60,316,798,"gold",1.8),
    label(465,358,"The weighing",26,"heading","teal"),
    ...draw(balance()),
    card(220,642,257,52,"Ani’s heart",33,
      claim("heart","Ani’s heart","Plate III · spell 30B · Ani’s plea",
        "Ani speaks directly to his heart. He asks that it offer no resistance at his trial. Budge reads the heart in the scene as conscience.",weighing(7),source(0))),
    card(710,642,257,52,"A feather",33,
      claim("feather","The feather","Plate III · vignette",
        "Budge identifies the feather with law. In his account the heart is weighed against it.",source(0))),
    card(465,701,466,48,"Anubis tests the balance",27,
      claim("anubis","Anubis tests the balance","Plate III · vignette · Anubis",
        "In Budge’s description, jackal-headed Anubis checks the tongue of the balance. The crossbeam carries an ape associated with Thoth.",weighing(3),source(0))),
    rule(60,743,798,"gold",1.5), rule(60,829,798,"gold",1.5),
    label(236,774,"Plate III  ·  Spell 30B",16,"heading","teal"),
    card(236,801,336,43,"Thoth declares Ani just",25,
      claim("thoth","Thoth gives the verdict","Plate III · spell 30B · Thoth’s speech",
        "Thoth reports the trial to the assembly. He says the soul testified for Ani and no wrongdoing came to light.",weighing(8))),
    label(668,774,"Plate IV  ·  Audience",16,"heading","teal"),
    card(668,801,370,43,"Horus leads Ani to Osiris",25,
      claim("horus","Horus takes Ani’s hand","Plate IV · vignette",
        "Budge describes Horus on the left taking Ani by the hand and Osiris enthroned in a shrine on the right.",source(1))),
    label(455,861,"Another assembly  ·  Plates XXXI–XXXII",16,"heading","teal"),
    card(455,891,670,45,"Ani addresses forty-two gods in turn",26,
      claim("hall","Forty-two in the hall","Plates XXXI–XXXII · vignette",
        "In the Hall of Double Right and Truth Budge describes forty-two gods seated in a row. Ani addresses each separately. The twelve figures belong to his description of Plate III.",source(20),source(0))),
    label(1133,78,"The Amduat",21,"heading","red"),
    label(1133,127,"Twelve hours",42,"title","red"),
    label(1133,164,"The sun’s journey through the night",22,"caption"),
    label(990,207,"Hour",16,"heading","red"), label(1174,207,"Division",16,"heading","red"),
    rule(942,221,396,"red",1.8),
  );

  // Each chapter gives the division a heading distinct from the guiding
  // hour’s own name. The last two are a selection in a third witness.
  const night = [
    "A river divides the middle of the scene. The boat of the dead sun god occupies its upper part.",
    "Two serpents named Isis and Nephthys travel at the front of the boat.",
    "The crew changes. Four mariners flank the shrine, two on each side.",
    "The boat leaves its usual middle course to cross the region of Seker.",
    "Seven gods and seven goddesses tow the sun’s boat.",
    "The sun god stands under a canopy again. The towing has ceased.",
    "After addressing the hall of Osiris, the god advances against Apep with the aid of powerful words.",
    "As the gods tow the boat, the sun god speaks to the hidden gods.",
    "The god speaks from his boat. Divine sailors join him in the city.",
    "The opening gives separate names to the door, the city and the hour that guides the god.",
    "Budge gives Re-en-qerert-apt-khatu as the city’s name. The guiding hour has a name of its own.",
    "At the limit of darkness the god is born as Khepera. The text places Nut and Nu at his birth.",
  ];
  night.forEach((note, i) => {
    const n = i + 1, y = 243 + i * 44;
    const division = plate.events[21+i][2].match(/^Budge labels the division (.+)\.$/)[1];
    spec.push(label(990,y+7,String(n),24,"label","red"),
      card(1174,y,316,39,division,23,claim("hour-" + n, "Hour " + n + " · " + division,
        "Budge · The Book of Am-Tuat · chapter " + n, note, source(21+i))));
  });
  spec.push(
    { mark: "rule", points: [[954,663],[939,663],[939,751],[954,751]], weight: 3.2, tint: "red" },
    card(1138,837,391,97,"Djedmutesankh’s papyrus",29,
      claim("djedmutesankh","Djedmutesankh’s papyrus","The Met · 25.3.27",
        "The Met identifies hours eleven and twelve. A scarab near Shu’s head heralds dawn.",source(33)),
      { shape: "page", tint: "gold", text: "The Met  ·  25.3.27" }),
    label(1138,917,"Only the final two hours",22,"caption","red"),
    ...[11,12].map(n => ({
      mark: "link", from: "hour-" + n, to: "djedmutesankh", onFocus: "djedmutesankh", bend: "elbow",
      via: n === 11 ? [[1360,683],[1360,855]] : [[1343,727],[1343,815]], tint: "red", weight: 2,
      ...claim("selection-" + n,"The Met · hour " + n,"The Met · 25.3.27 and Am-Tuat · chapter " + n,
        "The museum identifies hour " + n + " on Djedmutesankh’s roll. The name of the corresponding division comes from Budge’s book.",source(33), source(20+n)),
    })),
  );
  save();
}

judgement();
