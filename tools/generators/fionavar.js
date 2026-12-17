// node tools/generators/fionavar.js [data/fionavar[-timeline|-kin|-voices]]
// Positions in the three insets are local to the scene. Only the river and
// the ship's approach have compass directions in the selected chapters.
const path = require("node:path");
const {group, line, shape, place, times, moon, arc, smooth, ribbon, dice} = require("../kit/shapes");
const {panel, wood} = require("../kit/map");
const {tree, dog, rock, person} = require("../kit/figures");
const {bridge, tower} = require("../kit/buildings");
const {tree: family} = require("../kit/tree");
const {writeSheet, writeJSON, weigh} = require("../kit/write");

const titles = ["The Summer Tree", "The Wandering Fire", "The Darkest Road"];
const chapters = ["Chapter 8", "Chapter 11", "Chapter 6"];
const primary = ["hssummertree1", "wanderingfire", "darkestroad"];
const pages = [...primary, "thompson", "randallfionavar", "denafionavar"];
const urls = pages.map(page => "https://brightweavings.com/" + page + "/");
const limits = [
  "The chapter 8 excerpt ends at dawn after Paul’s second night. The rain he promises has yet to fall. Neil Randall supplies the name Cavall for the grey dog.",
  "The chapter 11 excerpt gives two accounts of a single collision. Kevin cannot tell who killed the boar. Whether he could have vaulted it unaided remains open.",
  "The chapter 6 excerpt ends on the beach. Only Paul hears Liranan’s reply. Kay identifies Arthur as unconscious in his interview with Raymond H. Thompson.",
];
const series = {
  companion: "fionavar",
  title: "The Fionavar Tapestry",
  author: "Guy Gavriel Kay",
  category: "Fantasy",
  preview: [0, 0, 1400, 960],
};
const cite = (v, locator, note) => ({locator: titles[v] + " · " + chapters[v] + " · " + locator, note, refs: [v]});
const volume = (v, routes) => ({
  title: titles[v],
  limits: limits[v],
  routes,
  sources: [[urls[0], urls[4]], [urls[1]], [urls[2], urls[3]]][v],
});
const at = (p, dx, dy) => [p[0] + dx, p[1] + dy];

function land() {
  const anchors = {
    tree: [230, 523],
    duel: [228, 687],
    edge: [370, 805],
    bridge: [752, 751],
    strip: [614, 691],
    lost: [546, 483],
    wolves: [644, 377],
    bank: [735, 239],
    course: [1023, 797],
    rocks: [1181, 520],
    calm: [1158, 359],
    beach: [1250, 240],
  };
  const {tree: trunk, duel, edge, bridge: span, strip, lost, wolves, bank, course, rocks, calm, beach} = anchors;
  const rnd = dice(19);
  const forest = wood([[15, 174], [450, 174], [450, 945], [15, 945]], [[227, 551, 197, 355]]);
  const latham = [[775, 0], [769, 87], [798, 187], [773, 254], [786, 368], [742, 493], [772, 617], span, [747, 857]];
  const ice = smooth(latham, 43);
  const bay = [
    [940, 0], [1400, 0], [1400, 960], [1135, 960], [1149, 875], [1221, 735], [1213, 642], [1193, 591], rocks,
    [1272, 469], [1318, 398], [1314, 302], beach, [1188, 218], [1111, 228], [1044, 298], [984, 350], [1005, 224],
    [995, 161], [940, 142]
  ];
  // The Darkest Road, chapter 6. Model the two arms of the bay around
  // the wreck. Keep the beach below Lisen’s Tower and the swim clear.
  const northPoint = [[1021, 265], [1044, 232], [1048, 201], [1073, 174], [1104, 154]];
  const innerShore = [[1239, 534], [1275, 507], [1308, 495], [1330, 465], [1353, 404], [1350, 362]];
  const outerShore = [[1242, 618], [1264, 650], [1256, 689], [1260, 718], [1234, 766]];
  // Scale-independent emblems. The stone shapes, tree crowns and rigging
  // distinguish landmarks, without assigning species or a historical vessel.
  const glade = group(
    moon(...at(trunk, -21, -272), 38, .24),
    tree(...trunk, {h: 252, seed: 7, tint: "#698259"}),
    times(6, i => line(arc(...trunk, 44 + 12 * i, 6 + i * 3, 15, 166, 15), .82, "guide")),
    dog(...at(duel, -58, 0), {scale: 5.6, tint: "#7c8586"}),
    dog(...at(duel, 71, 0), {scale: 8.4, flip: true, tint: "#38353c"}),
    shape([at(duel, 25, -69), at(duel, 31, -74), at(duel, 38, -66), at(duel, 33, -63)], "interior", "#fbf3dc"),
    times(3, i => line(arc(...at(trunk, 0, 26), 26 + 15 * i, 24 + 15 * i, 42, 138, 14), 1.5, "cable")),
    dog(...edge, {scale: 2.7, gait: "walk", tint: "#38353c"}),
  );
  const copse = [];
  for (let i = 0; i < 66; i++) {
    const x = rnd(497, 892), y = rnd(90, 626);
    if (ice.some(([a, b]) => Math.hypot(x - a, y - b) < 55) ||
      [bank, wolves, lost].some(([a, b]) => Math.hypot((x - a) / 2, y - b) < 49) || (y > 490 && y < 592) ||
      (x > 811 && y < 308) || copse.some(([a, b]) => Math.hypot(x - a, y - b) < 42))
      continue;
    copse.push([x, y]);
  }
  const hunt = group(
    shape(ribbon(ice, 41, 48), "water", "#b2cbcc", "horizontal"),
    copse.map(([x, y], seed) => tree(x, y, {kind: "bare", h: rnd(32, 62), seed})),
    times(3, i => person(...at(strip, i * 15, -i * 3), {scale: 1.36, flip: true})),
    tree(...lost, {kind: "bare", h: 64}),
    times(3, i => tree(816 + 38 * i, 619 - i * 84, {kind: "bare", h: 48, seed: i})),
    bridge(...at(span, 0, 33), {w: 109, h: 25, arches: 2}),
    dog(...bank, {scale: 3.6, flip: true, tint: "#727779"}),
    times(4, i => person(835 + 15 * i, 250 + (i % 2) * 8, {scale: 1.36, flip: true})),
    dog(...wolves, {scale: 3.6, flip: true, tint: "#353232", gait: "gallop"}),
    dog(...at(wolves, 41, 18), {scale: 2.5, flip: true, tint: "#827b70"}),
  );
  const ship = group(
    shape([[-61, -24], [-32, -18], [27, -18], [60, -32], [42, -4], [27, 0], [-42, 0]], "roof", "#804d35", "horizontal"),
    line([[0, -20], [0, -104]], 3.3),
    line([[-52, -23], [0, -103], [48, -29]], 1.1),
    shape([[-35, -89], [24, -87], [47, -65], [52, -48], [46, -32], [-24, -34], [-14, -51], [-19, -73]], "interior",
      "#f7edd6"),
    times(4, i => line(smooth([[-22 + i * 12, -88], [i * 12, -61], [-12 + i * 12, -34]], 12), .7)),
  );
  const sea = group(
    place(ship, ...course, {turn: -12}),
    tower(...at(beach, 55, -28), {h: 132, w: 43, top: "flat"}),
    times(5, i => person(...at(beach, -36 + i * 15, -18 + (i === 0 ? 7 : 0)), {scale: 1.2, flip: true})),
    times(
      7, i => rock(...at(rocks, (i - 3) * 15, (3 - i) * 9 + rnd(1, 12)), {w: rnd(19, 39), h: rnd(16, 47), seed: i})),
    times(3, i => line([[1142 - i * 2, 355 + i * 5], [1170 + i * 2, 355 + i * 5]], 1.3, "canal")),
    times(5, i => line([[1025 + 10 * i, 337 + i * 22], [1097 + 9 * i, 337 + i * 22]], 1.1, "canal")),
    times(12,
      i => {
        const x = 950 + rnd(0, 35), y = 515 + i * 16;
        return line(smooth(times(14, j => [x + j * 10, y + 6 * Math.sin(j * 1.45)]), 8), 1.1, "canal");
      }),
    times(3, i => line(smooth([[1035, 690 + i * 7], [1098, 617 + i * 7], [1146, 559 + i * 7]], 15), .8, "guide")),
    times(3, i => line(smooth([[1168 + i * 10, 450], [1147 + i * 15, 378], [1213 + i * 10, 286]], 15), 1, "guide")),
  );
  const stop = (key, dx, dy, kind = "illustrated") => ({at: anchors[key], offset: [dx, dy], major: true, kind});
  const branch = (id, place, label, locator, note, item) => ({
    id,
    place,
    label,
    locator,
    note,
    refs: [0],
    ...(item && {links: [{label: "Compare the two accounts", hash: "#fionavar-voices?item=" + item}]}),
  });
  const route = (name, time, note, visits, refs = [0]) =>
    ({name, time, note, major: true, refs, stops: visits.map(v => v.place), visits});
  const fight = branch("dog/duel", "The glade", "The dog hears", "Ch. 8 · Paul’s cry",
    "Only the wolf looks up. The narrator lets us hear the vow with the dog and feel it gather strength.", "heard");
  return {
    ...series, id:"fionavar", name:"Three cries", sources:urls.slice(0,3),
    note:"From the Tree Paul sees the wolf look up. Dave loses his bearings in the wood. From the beach Kim sees rocks hidden from the crew. Follow the dog, the hunters and the swimmers in three separate scenes. The glade is an emblem. North is up at the Latham and Anor Lisen. The shorelines, coastal slopes, positions and bends are schematic, each at its own scale.",
    geography:{ chart:"land", climate:"none", cartouche:[232,65], compass:[1306,833], panels:{x:[462,930]} },
    land:{
      coast:[[[0,0],[462,0],[462,960],[0,960]],[[462,0],[930,0],[930,960],[462,960]],bay],forests:[forest],
      lakes:[[[473,802],[550,772],[642,788],[722,819],[779,817],[854,803],[920,859],[920,950],[475,950]]],
      rivers:[latham], hills:[northPoint, innerShore, outerShore], roads:[],
    },
    scene:group(glade,hunt,sea),
    places:{
      settlements:{
        "Summer Tree":stop("tree",0,-146), "The glade":stop("duel",0,37), "Glade edge":stop("edge",0,31),
        "Latham bridge":stop("bridge",0,53), "Lake strip":stop("strip",-19,5),
        "Leinanwood":stop("lost",23,4), "First attack":stop("wolves",0,46),
        "Cavall’s warning":stop("bank",-42,16), "Prydwen":stop("course",0,51),
        "Southern rocks":stop("rocks",6,65), "Still water":stop("calm",22,6), "The beach":stop("beach",0,34),
      },
      titles:{
        "Mörnirwood":[229,878,0,22,"forest"], "The frozen Latham":[696,68,0,21,"river"],
        "Cathalians":[861,200,0,14,"plain"], "Lost bearings":[629,552,0,17,"warning"],
        "Frozen lake":[695,891,0,23,"sea"], "Anor Lisen":[1104,95,0,23,"polity"],
        "Lisen’s Tower":[1169,174,0,15,"plain"], "Outer gale":[1039,477,0,19,"sea"],
      },
      regions:{"Mörnirwood":panel(0,0,462,960),"Latham":panel(462,0,930,960),"Anor Lisen":panel(930,0,1400,960)},
    },
    passages:[
      {from:"The glade",to:"Glade edge",via:[at(duel,71,61)]},
      {from:"The glade",to:"Summer Tree",via:[at(duel,-50,-60)]},
      {from:"Latham bridge",to:"Lake strip",via:[at(span,-75,-20)]},
      {from:"Lake strip",to:"Leinanwood",via:[at(strip,-74,-88)]},
      {from:"Leinanwood",to:"First attack",via:[at(lost,25,-63)]},
      {from:"First attack",to:"Cavall’s warning",directed:true,break:"In chapter 11 Dave loses his bearings in the wood and all sense of time in the fight. His next clear view is across the frozen river."},
      {from:"Prydwen",to:"Southern rocks",mode:"sea",via:[at(course,59,-122)]},
      {from:"Still water",to:"The beach",mode:"sea",via:[at(calm,29,-63)]},
    ],
    books:[
      volume(0,[
        route("Galadan","Chapter 8","The silver between the wolf’s ears gives him away as he retreats.",[
          branch("wolf/duel","The glade","Man into wolf","Ch. 8 · Galadan’s challenge","The wolf takes the named visitor’s place. The twins foresaw the match and could not name its winner."),
          branch("wolf/edge","Glade edge","A flash of silver","Ch. 8 · withdrawal","Blood has darkened the dog’s coat. Silver tells Paul which animal is leaving."),
        ]),
        route("Grey dog","Chapter 8","Only after the fight can the dog lift its head toward Paul. Neil Randall identifies the dog from the palace wall as Cavall.",[
          fight,branch("dog/tree","Summer Tree","A second promise","Ch. 8 · farewell","The injured dog comes to Paul. He promises again to hold on. The howl carries beyond the wood."),
        ], [0,1]),
      ]),
      volume(1,[
        route("Dave’s party","Chapter 11","The hunters set out at midsummer in snow. They mean to meet the Cathalians at the river.",[
          branch("hunt/bridge","Latham bridge","Left flank","Ch. 11 · formation","Diarmuid leads Dave over the bridge. Arthur takes the other flank."),
          branch("hunt/strip","Lake strip","Southwest edge","Ch. 11 · release of the dogs","The party stands between frozen lake and wood. Cavall takes the pack in first."),
          branch("hunt/trees","Leinanwood","Turning east","Ch. 11 · tree cover","They start northwest before sweeping back. Dave loses his bearings and follows Diarmuid."),
          branch("hunt/attack","First attack","Before the river","Ch. 11 · wolves","The wolves reach the party before the two armies can close on them."),
          branch("hunt/warning","Cavall’s warning","An interrupted rite","Ch. 11 · after the reports","Shalhassan and Arthur each report six dead. Cavall growls, and Dave turns to see Kevin facing the boar.","turn"),
        ]),
      ]),
      volume(2,[
        route("Prydwen","Chapter 6","Coll gives up trying to regain the unnamed port. Arthur and then Lancelot join him at the tiller.",[
          branch("ship/course","Prydwen","Running northeast","Ch. 6 · change of course","Paul recognizes the Weaver’s storm but leaves Coll to choose the course."),
          branch("ship/impact","Southern rocks","The hull breaks","Ch. 6 · southern entrance","The people on the beach can see the rocks. The crew cannot steer clear. Paul calls to Liranan at impact.","rocks"),
        ]),
        route("Swimmers","Chapter 6","The ship breaks apart. The survivors swim through calm water beneath the tower. In Thompson’s interview Kay says Lancelot carries the unconscious Arthur.",[
          branch("swim/gift","Still water","A private answer","Ch. 6 · Liranan’s reply","The gale still runs beyond the bay. Only Paul hears Liranan call the rescue a gift.","gift"),
          branch("swim/shore","The beach","Five waiting","Ch. 6 · reunion","Cavall comes out of the water beside the man carrying Arthur. Jennifer steps forward alone."),
        ], [0,1]),
      ]),
    ],
    anchors,
  };
}

function write(dir, sheet) {
  const {anchors, ...body} = sheet;
  const {spec} = writeSheet(dir, body);
  if (anchors) {
    // Kit checks the concrete coordinates. Retain named vertices for the
    // atlas compiler in each of the generated files that shares them.
    const names = new Map(Object.entries(anchors).map(([key, p]) => [p, key]));
    const resolve = p => names.get(p) ?? (Array.isArray(p) ? p.map(resolve) : p);
    const map = JSON.parse(require("node:fs").readFileSync(spec, "utf8"));
    writeJSON(spec, {...map, anchors});
    writeJSON(
      path.join(dir, "land.json"), {...body.land, coast: resolve(body.land.coast), rivers: resolve(body.land.rivers)});
    for (const stop of Object.values(body.places.settlements)) stop.at = resolve(stop.at);
    writeJSON(path.join(dir, "places.json"), body.places);
  }
  const {bytes} = weigh(spec);
  console.log(sheet.id, bytes, "bytes");
}
// Read rightward through each passage. Shared story ordinates belong to
// two accounts of a single moment. The next passage begins after a break.
function timeline() {
  const scenes = ["glade", "hunt", "wreck"];
  const distinct = ["The glade", "The hunt", "The wreck"];
  const routes = ["From vow to howl", "A collision twice told", "From ship to shore"];
  const tours = [
    "The wolf looks up first. The narrator tells us the dog heard too. Randall names the dog Cavall in his account of the first sighting.",
    "After Dave faints the story goes back to what Kevin heard as the boar approached.",
    "After the swim the telling returns to the approach, this time from the shore. Kay identifies Lancelot as Arthur’s rescuer in Thompson’s interview.",
  ];
  const passages = [
    [
      [
        "moon", 1, "Moonless sky", "opening sky",
        "Paul waits for a thin moon. His last night on the Tree still lies ahead."
      ],
      ["silver", 2, "Silver hair", "Galadan’s answer", "Paul tries the name Loren. The visitor names himself Galadan."],
      [
        "wall", 0, "Palace wall", "recognition",
        "The grey dog facing Galadan recalls a sighting on the palace wall. Paul remains on the Tree.", "flashback"
      ],
      [
        "wolf", 3, "A wolf now", "change of shape",
        "A silver patch between the wolf’s ears recalls the hair of the man who stood there."
      ],
      [
        "cry", 4, "Paul’s vow", "cry to the dog",
        "Paul promises to hold on until rain comes. The promise leaves the weather open."
      ],
      [
        "look", 5, "Wolf looks up", "after the cry",
        "The head lifted in reply belongs to the wolf. Paul fears the dog has failed.", "main", true
      ],
      [
        "heard", 4, "Dog hears", "renewed effort",
        "The narrator returns to the cry. The dog heard the promise, though it had no strength to lift its head.",
        "recap", true
      ],
      [
        "flight", 6, "Silver again", "glade edge",
        "The animal that limps away turns. The silver between its ears gives Galadan away."
      ],
      [
        "howl", 7, "The howl", "second exchange",
        "Paul repeats his promise. The dog can lift its head now, and the howl travels beyond the wood."
      ],
      [
        "dawn", 8, "Second dawn", "eastern light",
        "The later bearded visitor remains unnamed. The reading closes on Pwyll the Stranger after the second night."
      ],
    ],
    [
      ["bridge", 0, "Over the bridge", "left flank", "Diarmuid leads Dave’s party across the Latham."],
      [
        "wolves", 1, "Wolves first", "before the river",
        "The wolves attack short of the intended meeting place. Dave loses track of time."
      ],
      [
        "loss", 2, "Two reports", "riverbanks",
        "Shalhassan reports six dead and Arthur as many. Cavall is to mark the end of the hunt."
      ],
      [
        "warning", 4, "Growl or tremor", "unexpected sound",
        "Dave turns. He cannot tell which made him turn, Cavall’s warning or the shaking ground."
      ],
      [
        "dive", 5, "Dave strikes", "Dave’s view", "Dave tries to save Kevin. His shoulder strikes the boar’s shoulder.",
        "main", true
      ],
      [
        "blackout", 6, "Dave faints", "failed question",
        "Thrown into the trees, Dave cannot get Kevin’s name out. His account breaks off here."
      ],
      [
        "turn", 3, "Kevin turns", "rewind",
        "Kevin has heard the grunt and trampling. He starts to turn even before the warning.", "flashback", true
      ],
      [
        "slip", 5, "Missed grip", "Kevin’s view",
        "Dave’s blow moves the boar just enough for Kevin’s already injured arm to slip. This is the same tackle.",
        "recap", true
      ],
      [
        "snow", 7, "The stretcher", "forest exit",
        "Kevin has suffered a new wound from a tusk. He cannot identify the killing blow. He faints as they leave the trees."
      ],
    ],
    [
      [
        "helm", 1, "Northeast", "Coll’s order",
        "Coll lets Prydwen run with the wind after trying to steer her back to port."
      ],
      [
        "wind", 0, "The first wind", "Paul looks back",
        "Two hours earlier the rising wind had already warned Paul of power in the storm.", "flashback"
      ],
      [
        "tiller", 2, "Six hands", "approach to the bay",
        "Arthur joins Coll. Then Lancelot takes hold beside them as the ship runs into the bay."
      ],
      [
        "impact", 4, "Paul calls", "instant of impact", "The ship strikes the rocks as Paul calls to Liranan.", "main",
        true
      ],
      [
        "reply", 5, "A gift", "answer in the air",
        "Only Paul hears the answer. Liranan gives freely what once had to be compelled."
      ],
      ["swim", 6, "Swimming", "contrasting waters", "The survivors swim to the beach while the storm rages outside."],
      [
        "sight", 3, "Kim sees rocks", "shore replay",
        "The account returns to the approach. From the beach Kim can see the danger still hidden from the crew.",
        "flashback", true
      ],
      [
        "crash", 4, "Kim hears sound", "shore replay",
        "At impact only a burst of sound reaches the shore. Kim sees the bay turn calm but cannot name the source.",
        "recap", true
      ],
      [
        "alone", 7, "Jennifer advances", "five waiting",
        "One man comes ashore carrying Arthur. Four of those waiting hang back as Jennifer moves forward."
      ],
    ],
  ];
  let n = 0, m = 0;
  const reading = [], story = [], tracks = [], events = [], eras = [], books = [], ticks = [], storyTicks = [];
  for (const [v, sequence] of passages.entries()) {
    const id = scenes[v], count = sequence.length, last = Math.max(...sequence.map(row => row[1]));
    const segment = (start, span) =>
      ({id, t0: start, t1: start + span, weight: span, mode: "linear", ...(v < 2 && {breakAfter: true})});
    reading.push(segment(n, count));
    story.push(segment(m, last + 1));
    tracks.push({id, label: distinct[v], kind: "personal", tint: ["#326c55", "#954029", "#345e89"][v]});
    eras.push({id, label: titles[v], dates: chapters[v], t0: n, t1: n + count, segment: id});
    ticks.push({t: n + count / 2, segment: id, label: titles[v], major: true});
    storyTicks.push({t: m + (last + 1) / 2, segment: id, label: distinct[v], major: true});
    sequence.forEach(([key, t, name, loc, note, narrativeRole = "main", major], i) => {
      events.push({
        id: key,
        name,
        order: n + i + .5,
        readingOrder: n + i + 1,
        t: m + t + .5,
        orderSegment: id,
        segment: id,
        era: id,
        track: id,
        date: loc,
        narrativeRole,
        major,
        kind: major ? "revelation" : "milestone",
        books: [titles[v]],
        ...cite(v, loc, note),
      });
    });
    books.push(
      volume(v, [{name: routes[v], time: chapters[v], refs: v === 1 ? [0] : [0, 1], note: tours[v], stops: sequence.map(row => row[2])}]));
    n += count;
    m += last + 1;
  }
  const echo = (v, from, to, label, loc, note) => ({
    from,
    to,
    kind: "convergence",
    label,
    books: [titles[v]],
    ...cite(v, loc, note),
  });
  return {
    ...series,
    id: "fionavar-timeline",
    name: "A moment twice told",
    sources: urls.slice(0, 3),
    books,
    note:
      "Read to the right in the order Kay tells each scene. Follow a dip to an earlier moment. Equal heights within a scene put the dog’s hearing beside Paul’s cry, Kevin’s slip beside Dave’s tackle and Kim’s crash of sound beside the call from Prydwen.",
    geography: {
      chart: "timeline",
      archetype: "warp",
      calendar: "Sequence within each excerpt",
      cartouche: [293, 36],
      chronology: {
        basis:
          "Chapters 8, 11 and 6 each let a second account change the meaning of a moment we have already seen. The horizontal order follows the telling. The vertical order follows the action.",
        uncertainty:
          "Spacing marks sequence only. The gaps between books carry no duration. Dave loses track of time in the fight, and neither telling settles what first drew his attention to the boar.",
        travel: "Follow Dave to his blackout, then go back with Kevin to the turn that preceded Cavall’s warning.",
        refs: [0, 1, 2],
      },
      warp: {
        mode: "narrative",
        readingScale: {unit: "passage", segments: reading, xLeft: 160, xRight: 1368, breakGap: 12},
        storyScale: {unit: "moment", segments: story, yTop: 118, yBottom: 862, breakGap: 18},
        storyLabel: "Order of events",
        storyTicks
      },
      axis: {label: "Order of telling", ticks},
      eras,
      tracks,
      events,
      annotations: [
        {
          at: [247, 185],
          width: 286,
          title: "Hearing comes first",
          text:
            "In chapter 8 the dog hears Paul at the lower of the two heights. The wolf looks up. Only then do we learn why the dog gave no sign."
        },
        {
          at: [247, 451],
          width: 286,
          title: "Before Cavall growls",
          text:
            "Follow Dave to his blackout in chapter 11. The dip goes back to the sounds that set Kevin turning. The arc joins two views of one blow."
        },
        {
          at: [1028, 481],
          width: 290,
          title: "A warning in the wind",
          text:
            "The first dip in chapter 6 takes us back two hours. Paul had sensed power in the rising wind. He leaves the choice of course to Coll."
        },
        {
          at: [1028, 682],
          width: 290,
          title: "From the shore",
          text:
            "The second dip takes us back to the approach. Kim sees the rocks before the sailors do. At impact she hears a sound and cannot make out the words."
        },
      ],
      links: [
        echo(0, "cry", "heard", "One vow", "Paul’s cry and renewed effort",
          "The narrator tells us later what reached the dog."),
        echo(1, "dive", "slip", "One tackle", "Dave’s and Kevin’s accounts",
          "The two men experience the same blow from different positions."),
        echo(2, "impact", "crash", "One wreck", "call and shore replay", "The ship and shore accounts meet at impact."),
      ],
    },
  };
}

// One cry forks at the Tree, two would-be rescuers converge at the
// Latham, and a reply at the wreck travels back to Paul alone.
function voices() {
  const spec = [];
  const post = mark => spec.push(mark);
  const scene = v => ({
    add: mark => post({...mark, books: [titles[v]]}),
    card(id, center, w, title, text, loc, note, size = 26, tint = "ink", shape = "plain") {
      this.add({
        mark: "card",
        id,
        box: [center[0] - w / 2, center[1] - 37, w, 74],
        title,
        text,
        size,
        tint,
        shape,
        ...cite(v, loc, note)
      });
    },
    path(d, tint, weight, opts = {}) { this.add({mark: "shape", path: d, tint, weight, ...opts}); },
    link(from, to, name, loc, note, opts = {}) {
      this.add({
        mark: "link",
        id: from + "-" + to,
        from,
        to,
        name,
        arrow: "end",
        tint: "teal",
        weight: 3,
        ...opts,
        ...cite(v, loc, note)
      });
    },
    label(
      at, text, style = "caption", size = 19, tint = "ink") { this.add({mark: "text", at, text, style, size, tint}); },
  });
  post({mark: "text", text: "Who hears what the eye misses?", at: [858, 81], style: "title", size: 41});
  post({
    mark: "key",
    at: [595, 119],
    items: [
      {text: "What Paul, Dave or Kim notices", tint: "teal", line: "solid", arrow: true},
      {text: "What the telling adds", tint: "red", line: "dashed", arrow: true},
    ],
    columns: 2,
    width: 310,
    size: 18
  });
  for (const y of [190, 429, 673]) post({mark: "rule", points: [[53, y], [1347, y]], weight: .8, tint: "gold"});

  const glade = scene(0);
  glade.label([188, 233], "The Summer Tree", "heading", 16);
  glade.card("vow", [188, 312], 287, "Paul’s vow", "He promises rain to the dog.", "cry to the dog",
    "The bonds hold Paul to the Tree. What he can give the dog is his word that he will hold on.", 35, "teal", "round");
  glade.card("glance", [871, 252], 252, "The wolf looks up", "Paul sees Galadan smile.", "the lifted head",
    "The man has taken wolf form. At Paul’s cry, only the wolf can lift its head.");
  glade.card("heard", [871, 367], 281, "The dog hears", "The narrator tells us.", "the dog’s renewed effort",
    "Paul cannot see that his words have reached the dog. Too weak to lift its head, it draws strength from the promise.",
    32, "red", "round");
  glade.link("vow", "glance", "The visible answer", "after the vow", "The lifted head belongs to the wolf.",
    {bend: "arc", via: [[483, 253]]});
  glade.link("vow", "heard", "The hidden answer", "the dog’s renewed effort",
    "The dog gains strength even as Paul grieves for it.",
    {bend: "arc", via: [[504, 368]], tint: "red", line: "dashed", weight: 5});
  // Eye above an ear, each cut into the margin of its own account.
  glade.path("M1055 251 Q1114 202 1173 251 Q1114 298 1055 251Z", "teal", 3);
  glade.path("M1095 251 C1095 225 1133 225 1133 251 C1133 277 1095 277 1095 251Z", "teal", 2, {fill: "teal"});
  glade.path(
    "M1082 360 C1074 314 1146 301 1144 350 C1143 371 1122 374 1119 392 C1115 410 1092 410 1091 386 M1096 358 C1084 335 1130 324 1130 347 Q1130 358 1111 365 Q1097 375 1104 384",
    "red", 4);
  glade.label([1268, 256], "At the cry");
  glade.label([1268, 360], "No strength");
  glade.label([1268, 384], "to look up");

  const hunt = scene(1);
  hunt.label([201, 471], "The Wandering Fire", "heading", 16);
  hunt.card("dive", [203, 549], 309, "Dave dives", "He thinks Kevin needs him.", "Dave’s view",
    "Dave cannot order Cavall’s growl and the tremor. He sees Kevin facing the boar, drops his axe and leaps.");
  hunt.card("turn", [1181, 549], 323, "Kevin turns first", "He means to protect Diarmuid.", "rewind after Dave faints",
    "Kevin heard the boar before Cavall’s warning. He cries out, thinking he must divert it from Diarmuid. It was already coming for Kevin.",
    31, "red", "round");
  hunt.card("collision", [694, 549], 260, "One tackle", "Kevin misses his grip.", "the two shoulders",
    "Dave’s shoulder jars the boar as Kevin tries to vault it. His injured arm slips. The tusk inflicts a separate wound.",
    35, "ink", "box");
  hunt.link("dive", "collision", "The blow", "Dave’s view", "Dave strikes the boar and is flung into the trees.",
    {label: "to save Kevin", size: 18, side: "above"});
  hunt.link("turn", "collision", "The missed hold", "Kevin’s view",
    "Kevin is already moving to vault the boar when Dave strikes it.",
    {label: "tries to vault it", size: 18, side: "above", tint: "red", line: "dashed", weight: 4});
  hunt.label([195, 627], "Dave blacks out.");
  hunt.label([1181, 627], "Who killed the boar?");
  hunt.label([694, 641], "Could Kevin have cleared it alone?", "caption", 22, "red");
  hunt.path("M556 514 Q503 508 499 465 Q514 492 550 483 L556 514Z", "gold", 1.6, {fill: "gold"});
  hunt.path("M832 514 Q885 508 889 465 Q874 492 838 483 L832 514Z", "gold", 1.6, {fill: "gold"});

  const sea = scene(2);
  sea.label([188, 716], "The Darkest Road", "heading", 16);
  sea.card("rocks", [191, 797], 294, "Kim sees rocks", "The crew cannot see them.", "shore replay",
    "From the beach Kim sees Prydwen heading for the rocks. At impact the cry reaches her as a single burst of sound.",
    27, "teal", "round");
  sea.card("impact", [701, 797], 260, "Paul calls", "Prydwen breaks apart.", "impact at the southern mouth",
    "The Weaver’s storm has driven the ship onto the rocks. Paul cries to Liranan.", 33);
  sea.card("gift", [1172, 797], 310, "Liranan replies", "Paul alone hears the gift.", "answer above the water",
    "Paul hears Liranan distinguish a freely given gift from an earlier compulsion. Kim sees calm but cannot yet name its source.",
    30, "red", "round");
  sea.link("impact", "rocks", "Sound on shore", "Kim recalls the wreck",
    "Kim hears the crash and sees the change in the water.", {label: "sound without words", side: "above", size: 17});
  sea.link("gift", "impact", "An answer for Paul", "answer in the air", "The reply reaches Paul privately.",
    {tint: "red", line: "dashed", weight: 4, label: "a freely given gift", side: "above", size: 17});
  for (let i = 0; i < 3; i++) {
    const y = 866 + i * 8;
    sea.path(
      "M52 " + y + times(10, j => " Q" + (82 + j * 60) + " " + (y - 25) + " " + (112 + j * 60) + " " + y).join(""),
      "teal", 1.6);
    sea.path("M748 " + y + " H1348", "teal", 1.6);
  }
  sea.path("M716 710 L688 740 H706 L683 754 M709 842 L690 864 L709 861 L680 896", "red", 4);
  sea.label([355, 921], "The storm goes on outside.");
  sea.label([1050, 921], "Inside the bay the water stills.");
  return {
    ...series,
    id: "fionavar-voices",
    name: "Out of sight",
    sources: urls.slice(0, 3),
    note:
      "Paul sees a wolf answer his cry. Dave sees Kevin turn. Kim sees the water change. Follow the broken arrows to what each misses. In the middle both men try to help someone else, and their attempts collide.",
    geography: {chart: "diagram", archetype: "board", cartouche: [210, 103], spec},
    books: titles.map((_, v) => volume(v, [])),
  };
}

function kin() {
  // Descent and spoken bonds have separate marks. The two independent
  // parent edges deliberately have no union between Jennifer and Rakoth.
  const houses = [
    {id: "home", name: "Jennifer’s family", color: "#813d3a"},
    {id: "tree", name: "The glade", color: "#3c6952"},
    {id: "hunt", name: "The hunt", color: "#8a622e"},
    {id: "bay", name: "Anor Lisen", color: "#365a83"},
  ];
  const nodes = [], edges = [], vignettes = [];
  const bands = [{id: "home", left: 34, right: 756, top: 96, bottom: 881, label: "Darien’s family"}];
  function collect(t) {
    const result = t.layout();
    if (result.crossings.length) throw Error(result.crossings.join("\n"));
    nodes.push(...result.nodes);
    edges.push(...result.edges);
  }
  const label = (text, x, y, size = 19, italic = false) => ({text, at: [x, y], size, italic});
  const tied = (label, note) => ({label, note, pinLabel: true});
  const book = (locator, refs, note) => ({locator, refs, note});
  const james = book("Kay in Thompson · Guinevere answer", [3],
    "Kay names James as Jennifer’s father and Kim as her housemate. He says he deliberately withheld other facts about Jennifer’s life.");
  const child = book("Taylor · Darien’s birth and final choice", [5],
    "Taylor places Darien’s birth at the start of The Wandering Fire. She reads Jennifer’s refusal to bind her son’s choice as an act of trust.");
  const father = book("Randall · public and private deaths", [4],
    "Randall reads the meeting between father and son at Starkadh in light of Darien’s earlier sense of abandonment.");
  const brother = book("Randall · The Wandering Fire, pp. 117 and 133–134", [4],
    "Darien thinks of Finn as his brother. Randall shows how the account shifts to Finn and Vae when Finn leaves.");
  const t = family({rows: [245, 436, 647], left: 56, right: 734, gap: 91});
  const home = (id, row, name, epithet, citation, opts = {}) =>
    t.person(id, row, name, epithet, {w: 165, h: 61, size: 17, ...citation, ...opts});
  home("james", 0, "James", "Jennifer’s father", james, {house: "home"});
  home("kim", 1, "Kim", "Her housemate", james);
  home("jennifer", 1, "Jennifer", "Darien’s mother", child, {house: "home", solid: true, major: true});
  home("rakoth", 1, "Rakoth Maugrim", "Darien’s father", father, {house: "home"});
  home("finn", 2, "Finn", "Leaving home", brother);
  home("darien", 2, "Darien", "Seeking his father",
    book("Randall · Starkadh and Taylor · Darien’s choice", [4, 5],
      "At Starkadh Randall stresses despair after rejection. Taylor stresses Darien’s freedom to choose the Light. His mother’s trust and his own sense of isolation can coexist."),
    {house: "home", w: 205, h: 73, solid: true, major: true, size: 18});
  t.link("james", "jennifer", "parent", tied("Father", "Thompson interview · Kay supplies the name James."));
  t.link("kim", "jennifer", "bond", tied("Housemates", "Thompson interview · Kay says Jennifer lives with Kim."));
  t.link(
    "jennifer", "darien", "parent", tied("Mother", "Taylor · Darien’s birth at the opening of The Wandering Fire."));
  t.link("rakoth", "darien", "parent", tied("Father", "Randall · Darien and Rakoth at Starkadh."));
  t.link(
    "darien", "finn", "bond", tied("Brother to him", "Randall · The Wandering Fire, p. 117, in Darien’s thoughts."));
  collect(t);
  const flower = (x, y) => Array.from({length: 6}, (_, i) => {
    const a = i * Math.PI / 3;
    const p = (dx, dy) => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)]
                            .map(Math.round)
                            .join(" ");
    return {path: "M" + p(0, 0) + "C" + p(-35, 70) + " " + p(35, 70) + " " + p(0, 0), stroke: "trim", weight: 1.75};
  });
  vignettes.push(
    {
      name: "A flower in the snow",
      ...brother,
      marks: [
        ...flower(145, 244),
        label("When Finn leaves,", 585, 222, 19, true),
        label("Vae sees Darien trace", 585, 249, 19, true),
        label("a flower in the snow.", 585, 276, 19, true),
      ]
    },
    {
      name: "Darien at Starkadh",
      ...book("Randall · public and private deaths and Taylor · final choice", [4, 5],
        "The critics approach Darien’s choice through different members of the family."),
      marks: [
        label("Starkadh", 394, 768, 28),
        label("Randall hears the son’s despair.", 394, 804, 20, true),
        label("Taylor sees the trust his mother placed in him.", 394, 832, 20, true),
      ]
    },
  );
  const pair = (v, heading, subject, relation, a, b, evidence, caption) => {
    const y = 204 + v * 268, house = houses[v + 1].id;
    const pair = family({rows: [y], left: 819, right: 1333, gap: 148});
    for (const [id, name, epithet, kind = "person"] of [a, b]) {
      pair.person(id, 0, name, epithet, {kind, house, size: 17, h: 60, w: 177, ...evidence});
    }
    pair.link(a[0], b[0], relation, tied(subject, evidence.locator + " · " + evidence.note));
    collect(pair);
    bands.push({id: house, left: 786, right: 1366, top: y - 108, bottom: y + 141, label: heading});
    vignettes.push({
      name: heading,
      ...evidence,
      marks: [
        label(titles[v] + " · " + chapters[v], 1076, y - 55, 19),
        ...caption.map((s, i) => label(s, 1076, y + 76 + i * 26, 18, true)),
      ]
    });
  };
  pair(0, "The prophecy", "Twins", "kin", ["macha", "Macha", "War goddess", "god"],
    ["nemain", "Nemain", "War goddess", "god"],
    cite(0, "prophecy", "Macha and Nemain are twins. Long before Paul’s vow they knew the wolf and dog would fight."),
    ["Both knew which animals would meet.", "Neither knew which would win."]);
  pair(1, "The prince’s glance", "Brothers", "kin", ["diarmuid", "Diarmuid", "The prince"],
    ["aileron", "Aileron", "The High King"],
    cite(1, "redirected attention",
      "Diarmuid stops Dave and has him watch Aileron. He has already consulted his brother’s written instructions."),
    ["Dave is looking toward Arthur.", "Diarmuid wants him to watch his brother."]);
  pair(2, "A private reply", "Calls him brother", "bond", ["liranan", "Liranan", "The answering voice", "god"],
    ["paul", "Paul Schafer", "Pwyll Twiceborn"],
    cite(2, "answer in the air",
      "At the wreck Liranan addresses Paul as brother. The address by itself gives no line of descent."),
    ["Paul hears the word in the instant of the wreck.", "On the beach Kim hears only a crash."]);
  return {
    ...series,
    id: "fionavar-kin",
    name: "Who calls him brother?",
    sources: urls,
    note:
      "Follow the arrows from James to Darien. Finn is a brother in Darien’s eyes. Across the page, compare the twins and the princes with Liranan’s word for Paul. Kay’s interview supplies the household in Toronto. The wider story of Darien comes through Neil Randall and Dena Taylor. The flower is an imagined version of the one Vae sees.",
    geography: {chart: "genealogy", cartouche: [695, 48], houses, bands, nodes, edges, vignettes, unions: []},
    books: titles.map((title, v) => ({
      title,
      routes: [],
      sources: [urls[v], ...urls.slice(3)],
      limits: [
        "The twins are named in chapter 8. Kay identifies Jennifer’s father and housemate in Thompson’s interview.",
        "Chapter 11 names the princes as brothers. Taylor supplies the account of Darien’s birth and Randall the scenes with Finn.",
        "Chapter 6 gives Liranan’s words to Paul. Randall and Taylor offer different readings of the meeting at Starkadh.",
      ][v]
    })),
  };
}

const generators = {
  fionavar: land,
  "fionavar-timeline": timeline,
  "fionavar-kin": kin,
  "fionavar-voices": voices
};
for (const [id, produce] of Object.entries(generators)) {
  if (!process.argv[2] || path.basename(process.argv[2]) === id)
    write(process.argv[2] || path.join("data", id), produce());
}
