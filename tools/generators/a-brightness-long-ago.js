// node tools/generators/a-brightness-long-ago.js [data/a-brightness-long-ago[-timeline|-kin|-stairs]]
// Unit numbers count the heading and dividers in the publisher’s Chapter I
// excerpt, following research/kay/a-brightness-long-ago.json.
const fs = require("node:fs");
const path = require("node:path");
const { arc, arch, arcade, box, column, door, group, line, place, ring, shape, skyline,
  stairs, times, water } = require("../kit/shapes");
const { panel } = require("../kit/map");
const { bird, horse, person } = require("../kit/figures");
const { house, gatehouse, tower } = require("../kit/buildings");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const companion = "a-brightness-long-ago", title = "A Brightness Long Ago";
const page = n => "https://insight.penguinrandomhouse.com/fullpage.do?pContentType=JPG&pName=fullpage&pISBN=9780451472991&pPageID=" + n;
// Principal Characters groups people by origin. A city heading alone
// cannot be used as evidence of travel there.
const sources = [
  "https://www.penguinrandomhouseretail.com/book/?isbn=9780451472991",
  "https://www.everand.com/book/769201134/A-Brightness-Long-Ago",
  page(15), page(16), page(17), page(12), page(13),
];
const work = { companion, title, author: "Guy Gavriel Kay", category: "Fantasy", sources, preview: [0, 0, 1400, 960] };
const book = (routes = [], refs = sources) => [{
  title, sources: refs, routes,
  limits: "Chapter I and the book’s front matter. Units count the heading and dividers in Penguin’s 52-unit excerpt. Named scenes follow the longer Penguin preview on Everand through Danio’s account of the school garden and the false name. The preview breaks off before we learn how Adria gets down.",
}];
const cite = (units, note) => ({
  locator: "Chapter I · " + (/^\d+$/.test(units) ? "unit " : "units ") + units,
  refs: [0], note,
});
const sceneRef = (episode, note, extra = []) => ({
  locator: "Chapter I · " + episode, note, refs: [1, ...extra],
});
const route = (name, note, visits) => ({
  name, time: "Chapter I", note, stops: visits.map(v => v.place), visits,
  refs: [...new Set(visits.flatMap(v => v.refs))],
});

// The two flights share a landing only in this stage picture. A shadow
// on the back stair and torchlight on the other distinguish the accounts.
function landing(x, y) {
  const scale = 10, shadow = "#373742", limestone = "#e2c795";
  const alcove = (cx, tint) => group(
    arch(cx - 189, -272, 378, 272, { tint: limestone }),
    arch(cx - 175, -258, 350, 258, { tint }),
    line(arc(cx, -83, 183, 182, 180, 360, 36), 1.1),
    times(13, i => {
      const p = r => [cx - r * Math.cos(i * Math.PI / 12), -83 - r * Math.sin(i * Math.PI / 12)];
      return line([p(175), p(189)], 1.2, "wall", 1.5);
    }),
    [-1, 1].map(side => column(cx + side * 183, -83, 15, 83)),
  );
  const torch = cx => place(group(
    shape([[-5, 0], [-10, -77], [10, -77], [5, 0]], "roof", "#664029"),
    shape([[-13, -76], [-22, -104], [22, -104], [13, -76]], "metal", "#a67935"),
    shape([[-16, -105], [-19, -119], [-4, -153], [0, -138], [11, -163], [20, -123], [13, -105]], "glass", "#e07926"),
    shape([[-6, -105], [-9, -116], [6, -136], [11, -115], [7, -105]], "glass", "#ffe999"),
    times(9, i => {
      const radial = r => [r * Math.cos(i * Math.PI / 8), -119 - r * Math.sin(i * Math.PI / 8)];
      return line([radial(48), radial(59 + i % 2 * 8)], 1.1, "wall", 1.5);
    }),
  ), cx, -31);
  const danio = -363, adria = 363;
  const silhouette = person(danio, 0, { scale, pose: "carry", skin: shadow, hair: shadow, hose: shadow, tint: shadow });
  for (const part of silhouette.structures) part.kind = "metal";
  const flask = group(
    shape(ring(danio + 36, -73, 15, 17, 14), "roof", "#5c3945"),
    shape(box(danio + 31, -100, 10, 16), "roof", "#68404d"),
    shape(box(danio + 29, -101, 14, 4), "metal", "#d3ac6b"),
  );
  return place(group(
    alcove(danio, "#999b9d"), alcove(adria, "#f5dda4"),
    arch(-164, -213, 328, 213, { tint: "#b88860" }),
    arch(-150, -199, 300, 199, { tint: limestone }),
    door(-134, -183, 268, 183, { tint: "#7f4935" }),
    [-1, 1].map(side => group(
      line([[side * 4, -3], [side * 4, -180]], 2),
      [51, 109].map(d => shape(box(side < 0 ? -134 : 59, -d, 75, 9), "metal", shadow)),
      shape(ring(side * 24, -84, 10, 12, 12), "metal", "#dcab58"),
      shape(ring(side * 24, -84, 6, 8, 12), "roof", "#855037"),
    )),
    torch(219), torch(452),
    silhouette,
    flask,
    person(adria, 0, { scale, flip: true, pose: "stand", dress: "gown", tint: "#ad482d" }),
    person(265, 0, { scale, pose: "stand", dress: "robe", tint: "#315f66", hat: "cap" }),
    shape(box(-423, 0, 846, 22), "masonry", limestone, "diagonal"),
    [-1, 1].map(side => group(
      stairs(side < 0 ? -634 : 423, 142, 211, 142, 8, { flip: side > 0, solid: false, tint: limestone }),
      line([[side * 431, 24], [side * 618, 149]], 2.5),
    )),
  ), x, y);
}

// Sealed letters between the cities are emblems of patronage. Neither
// the drawing nor the itinerary supplies a road or a compass bearing.
function letter(x, y) {
  return place(group(
    shape(box(-51, -31, 102, 62), "interior", "#f7e6b9"),
    line([[-51, 31], [0, -6], [51, 31]], 1.4),
    shape([[-51, -31], [51, -31], [0, 7]], "interior", "#fff1c9"),
    shape(ring(0, 5, 12, 12, 14), "roof", "#a53930"),
    line(ring(0, 5, 8, 8, 14), 1.3, "wall", 1.5),
  ), x, y, { turn: -9 });
}

// A continuous cutaway through selected thresholds. The shuttered window
// is a decoy. The panel reveals the way Adria actually takes.
function chambers() {
  const brass = "#bd823e", oak = "#844738", dark = "#483e39";
  const hearth = (x, y) => group(
    arch(x - 36, y - 73, 72, 73, { tint: "#b3996b" }),
    arch(x - 28, y - 63, 56, 63, { tint: dark }),
    shape([[x - 22, y], [x - 16, y - 34], [x - 3, y - 23], [x + 6, y - 49],
      [x + 13, y - 19], [x + 20, y - 26], [x + 16, y]], "glass", "#de7026"),
  );
  const casement = (x, open) => group(
    shape(box(x - 20, 479, 40, 64), "glass", open ? "#364c65" : "#c9d9d4"),
    open ? [-1, 1].map(s => shape(box(x + (s < 0 ? -38 : 20), 479, 18, 64), "roof", oak)) :
      group(line([[x, 479], [x, 543]], 2), line([[x - 20, 511], [x + 20, 511]], 2)),
  );
  const post = x => group(shape(box(x, 739, 7, 95), "roof", oak), shape(ring(x + 4, 737, 7), "metal", brass));
  const lion = group(
    shape(ring(1048, 764, 33, 36, 12), "roof", brass),
    shape([[1024, 744], [1037, 750], [1058, 750], [1072, 744], [1060, 782], [1036, 782]], "interior", "#ebce93"),
    [-1, 1].map(s => line([[1048 + s * 7, 761], [1048 + s * 14, 758]], 3)),
    shape(ring(1048, 779, 10, 8, 8), "metal", dark), line([[1048, 779], [1079, 779]], 4),
  );
  return group(
    place(group(
      shape(box(570, 454, 796, 110), "interior", "#e9d7b4"),
      casement(620, false), hearth(704, 564), casement(796, true),
      line([[802, 543], [802, 574], [811, 592], [809, 607], [803, 620]], 3),
      shape([[894, 534], [1068, 534], [1094, 564], [872, 564]], "roof", "#9a4036"),
      times(6, i => shape([[903 + i * 31, 549], [912 + i * 31, 541], [921 + i * 31, 549], [912 + i * 31, 557]], "metal", "#efcd84")),
      hearth(980, 534),
      door(1161, 476, 66, 88, { tint: dark }), shape([[1161, 476], [1187, 485], [1187, 564], [1161, 564]], "roof", oak),
      line([[570, 564], [1366, 564]], 2),
    ), 0, 26),
    shape(box(570, 723, 352, 111), "interior", "#e9d7b4"),
    shape(box(922, 723, 444, 111), "interior", "#dcc297"),
    post(620), post(769), shape(box(627, 794, 142, 13), "roof", oak), shape(box(627, 780, 142, 14), "interior", "#fbf0cf"),
    shape(box(648, 775, 48, 6), "interior", "#d5b689"),
    hearth(962, 834), shape(box(1008, 723, 82, 111), "roof", oak), lion,
    shape(box(1090, 723, 113, 111), "metal", dark),
    stairs(1091, 834, 112, 79, 8, { flip: true, tint: "#d3b897" }),
    shape(box(1245, 781, 86, 9), "roof", oak), [1252, 1318].map(x => shape(box(x, 790, 6, 44), "roof", oak)),
    shape(ring(1288, 774, 18, 7), "metal", brass), shape([[1292, 768], [1295, 746], [1303, 759], [1302, 768]], "glass", "#ec8629"),
    line([[570, 834], [1366, 834]], 2),
  );
}

function land() {
  const anchors = {
    seressa: [360, 155], avegna: [273, 373], mylasia: [370, 421], stairs: [961, 339],
    macera: [164, 98], firenta: [176, 299], rhodias: [305, 633], remigio: [377, 491], acorsi: [326, 337],
    bischio: [186, 358], varena: [247, 263], rosso: [332, 400],
    canal: [94, 845], garden: [272, 845], square: [451, 845],
    farm: [95, 627], post: [1107, 339], door: [961, 287], back: [761, 339], main: [1161, 339],
    hall: [1308, 416], gate: [406, 833], carpet: [979, 577], window: [796, 561], hearth: [707, 583],
    inner: [1196, 580], bed: [703, 790], lion: [1047, 780], secret: [1149, 810], lamp: [1289, 769],
  };
  const { seressa, avegna, mylasia, stairs: stair } = anchors;
  const city = (seed, span) => skyline(-span, -20, span * 2, {
    seed, tint: "#bdac89", low: 12, high: 62, step: [17, 38],
  });
  const canal = group(city(13, 135), house(-76, -13, { scale: 1.65, floors: 2 }),
    house(-13, -13, { scale: 1.8 }), house(57, -13, {scale: 1.7, floors: 2}),
    water(-135, -14, 270, 34), bird(0, -115, { scale: 4.6, tint: "#eebc38" }));
  const school = group(arcade(-121, -132, 242, 132, 3, { open: "#f8ebcf" }),
    shape(box(-126, -138, 252, 9), "masonry", "#b2986a"), line([[-142, 0], [142, 0]], 2.5),
    horse(-14, 0, { scale: 4.65, gait: "stand", tint: "#814f35" }));
  const court = group(city(19, 136), [-1, 1].map((s, i) => tower(s * 83, 0,
    { w: 48, h: 119 + 30 * i, top: "flat", gate: false })),
    gatehouse(0, 0, { scale: 2.1, w: 60, h: 44 }), line([[-145, 1], [145, 1]], 2.5));
  const timeline = (label, event) => ({ label, hash: "#" + companion + "-timeline?event=" + event });
  const visits = [
    ["home", "Seressa", "The first letter", "9–12",
      "A cleric by the great canal spots a quick pupil. Danio’s father approaches a patron on the council and the cleric writes to him. At the farewell Danio’s mother saves a yellow bird from a cat.",
      timeline("The cleric writes", "cleric")],
    ["school", "Avegna", "The second letter", "13–20",
      "Danio learns to ride the palace horses. After seven years with Guarino he could go home and bind books. His teacher writes to the steward of Mylasia instead.",
      timeline("Guarino writes", "guarino")],
    ["court", "Mylasia", "The count’s palace", "21–27, 30–33",
      "His cousin Alviso has a shop by a smaller canal back home. Danio imagines working there even as he tells us he went to serve Uberto, whose cruelty was already a story at school.",
      timeline("The choice of service", "service")],
    ["wine", "Palace stairs", "The fourth errand", "34–43, 49",
      "Back with the flask, Danio watches from the servants’ stair. The guards miss him. Adria catches his outline and takes him for a servant. Only Danio knows whom he sees.",
      { label: "What Adria saw", hash: "#" + companion + "-stairs?item=servant" },
      timeline("One arrival, two views", "outline")],
  ].map(([id, place, label, units, note, ...links]) => ({
    id: "danio/" + id, place, label, links, ...cite(units, note),
  }));
  const cuts = [
    "Chapter I, units 12–13, moves from the farewell to seven years at school.",
    "Chapter I, units 20–23, gives Danio’s choice and leaves the road to court undescribed.",
    "Chapter I, units 23–34, turns from the city’s bargain with its ruler to a night inside the palace.",
  ];
  const passages = cuts.map((text, i) => ({ from: visits[i].place, to: visits[i + 1].place, directed: true, break: text }));
  const journeys = [{
    name: "Danio Cerra", time: "Chapter I", major: true, refs: [0], stops: visits.map(v => v.place), visits,
    note: "The tailor’s son follows a cleric’s letter to school and his teacher’s recommendation to court. On a fourth errand he sees a woman he knows approaching the count’s door.",
  }];
  // Each change of place outside the cutaway is a cut in the telling.
  // Draw a trail only where the scene describes movement in the same space.
  const paths = new Map([
    ["Lower hall/Main stair", [[1260, 386], [1236, 366]]],
    ["Main stair/Lower hall", [[1222, 362], [1266, 389]]],
    ["Main stair/Morani’s post", [[1137, 339]]],
    ["Morani’s post/Count’s door", [[1038, 331], [993, 312]]],
    ["Carpet/Fireside", [[900, 587], [776, 589]]],
    ["Fireside/Carpet", [[816, 551], [887, 559]]],
    ["Carpet/Shutters", [[889, 565]]],
    ["Shutters/Carpet", [[879, 585]]],
    ["Carpet/Inner door", [[1095, 570]]],
    ["Bedposts/Lion panel", [[801, 815], [921, 818], [1002, 818]]],
    ["Lion panel/Table lamp", [[1150, 749]]],
    ["Table lamp/Lion panel", [[1230, 806], [1108, 804]]],
    ["Lion panel/Hidden stair", [[1095, 765], [1123, 787]]],
  ]);
  const read = (id, name, note, rows) => {
    const stops = rows.map(([key, place, label, loc, why, transition, event, extra = []], i) => {
      const ref = /^\d/.test(loc) ? cite(loc, why) : sceneRef(loc, why, extra);
      if (i) {
        const from = rows[i - 1][1], via = paths.get(from + "/" + place);
        const repeated = passages.some(p => p.from === from && p.to === place);
        if (!repeated || transition) {
          if (!via && !transition) throw Error(from + " → " + place + " needs evidence for a cut");
          passages.push({ from, to: place, directed: true, ...(repeated && { names: [name] }),
            ...(via ? { via, mode: "land" } : { break: ref.locator + " · " + transition }) });
        }
      }
      return { id: id + "/" + key, place, label, ...ref, ...(event && { links: [timeline(label, event)] }) };
    });
    journeys.push(route(name, note, stops));
  };
  read("pupil", "What the school gave Danio",
    "The pupils discuss both distant events and the nearby court. The school closes before the telling. The last stop is a memorial.", [
      ["sanctuary", "Great canal", "A cleric notices", "9–10", "The neighbourhood sanctuary stands by Seressa’s great canal. A cleric sees how easily Danio handles words and numbers."],
      ["patron", "Seressa", "Through the tailor", "11–12", "An appeal to a customer gives the cleric someone to write to. His letter goes to a council member.", "Danio explains how his father’s work gives him access to the men of rank.", "cleric"],
      ["lessons", "Avegna", "Learning to speak", "13–15", "The tailor’s son is taught how to address people on both sides of the social divide. Some subjects still require discretion."],
      ["stories", "Mylasia", "News from court", "27–33", "Stories of what happens to young people in Uberto’s rooms have already reached the school. Some pupils joke about power.", "The subject changes to the city in the stories. Danio is still a pupil.", "stories"],
      ["guest", "School garden", "A lesson cut short", "the twins’ song and Folco’s departure", "Danio expects to demonstrate his riding. Folco is pressed for time. What the pupil takes away from the garden is a face and a name.", "Danio returns in memory to the school grounds.", "garden"],
      ["memory", "Avegna", "A bust in the courtyard", "13", "The rooms that used to house the school now stand empty of its pupils. Guarino survives in a bust outside them.", "The narrator contrasts the old school with the palace courtyard in his own time.", "bust"],
    ]);
  read("folco", "Folco and the city between",
    "Follow succession, negotiations and a bid for power. The cities discussed during Folco’s visit mark political interests. The visit gives no itinerary for an army.", [
      ["graduate", "Avegna", "The famous pupil", "Folco’s second morning in Avegna", "Folco once studied with Guarino. He remembers singing the school greeting himself.", null, null, [3]],
      ["succession", "Acorsi", "His father’s death", "Folco’s second morning in Avegna", "His father has been dead for some years. Folco now rules Acorsi and commands a company available for hire.", "A former pupil has acquired a lordship.", null, [3, 5]],
      ["guest", "School garden", "A visit before the hunt", "the twins’ song", "Folco breaks off a visit to Avegna’s ruling brothers to greet his old teacher. He brings Coppo and Adria.", "The morning visit follows the account of his lordship.", "song"],
      ["patriarch", "Rhodias", "A subject for the ride", "the invitation to dine after the hunt", "Rhodias is one of the two subjects Folco names to Guarino. The High Patriarch based there is a nephew of the banker who rules Firenta.", "Rhodias comes up in conversation before the ride.", null, [4, 6]],
      ["offer", "Firenta", "A banker wants an army", "Guarino and Folco on the Sardis", "When Guarino mentions the family’s growing power, Folco says that Piero Sardi wants to hire his army again.", "The family connection extends from the religious capital to Firenta.", "offer", [4]],
      ["target", "Mylasia", "A city within reach", "Adria weighs Folco’s ambitions during the search", "Uberto’s death could give Folco a chance to take the city. Adria judges immediate success unlikely.", "Adria considers a different city. The passage leaves Piero’s contract open.", "rivals", [5]],
      ["enemy", "Remigio", "Pressure to the south", "Adria weighs Folco’s ambitions during the search", "Merely moving closer may provoke Teobaldo Monticola into a mistake. Remigio lies south of Mylasia on the same coast.", "Adria imagines the reaction of a rival in his own territory.", null, [3, 6]],
    ]);
  read("adria", "Adria Ripoli",
    "The duke’s daughter, a visitor to the school, becomes a supposed farm girl. Compare the two names Danio hears.", [
      ["home", "Macera", "A hunter’s memory", "the hunting scenes on the right wall", "The daughter of Arimanno and Corinna recalls hunting in the woods outside her family’s palace. The thought steadies her in Uberto’s rooms.", null, null, [2]],
      ["visit", "School garden", "A name spoken aloud", "Folco calls his companions away", "In Avegna she walks in with Folco and leaves with him. Hearing her name lets Danio connect the tall visitor with the Ripoli family.", "The garden is an earlier encounter recalled from Mylasia.", "name"],
      ["briefing", "Acorsi", "An assurance", "Adria remembers a promise at the instant she is wounded", "A man in Folco’s service had assured Adria in Acorsi that she could survive the attempt. His assurance matters when the count draws blood.", "The date of the consultation relative to the garden visit is unspecified."],
      ["farm", "Farmhouse", "Four months on a farm", "the false name she gives Morani", "A farmer and his partner are paid to pass her off as a relative who has lost her mother. She lets neighbours see her and avoids the market.", "A move to a farm outside Mylasia begins the cover story.", "farm"],
      ["summons", "Mylasia", "The count sends for her", "the summons and the missing informant", "Someone has spoken to the palace guards. She can only guess who needed the money.", "A summons brings the supposed farm girl inside the walls.", "summons", [4]],
      ["hall", "Lower hall", "The first search", "Morani repeats the guards’ search", "The guards search Adria downstairs. She contrasts their conduct with the steward’s.", "The narration enters the palace. The position of this hall is schematic."],
      ["ascent", "Main stair", "Between torches", "39–43, 49", "The guards lead her up. She sees a figure in the shadow opposite and gives him no importance.", null, "outline"],
      ["steward", "Morani’s post", "An assumed name", "the question about her name", "She gives the steward the name invented at the farm. From the other stair Danio can hear that it differs from the one he knows.", null, "alias"],
      ["entry", "Count’s door", "A voice inside", "Morani knocks and opens the heavy door", "The count’s prompt answer frightens her. The steward admits her and shuts the door.", null, "entry"],
    ]);
  read("household", "What reached the school",
    "Reports travel beyond Mylasia. The deaths, the payments and the precautions families take are parts of a repeated practice.", [
      ["walls", "Mylasia", "The bargain for safety", "23–26", "Danio asks what people will tolerate from a ruler who keeps war and hunger outside their walls."],
      ["rooms", "Count’s door", "What servants know", "26–28, 35–38", "The steward and his companion hear sounds beyond the door. The count’s abuse of his power is an open secret.", "The argument about rule narrows to one room."],
      ["gate", "Small gates", "Reports of bodies", "27–28", "Danio recalls accounts of dead victims carried out at night through lesser palace gates.", "This is a report about earlier nights. No path through the palace is given."],
      ["farms", "Farmhouse", "Daughters sent away", "29–33", "Households in town and on neighbouring farms send girls away. A farm becomes a plausible place to find a newcomer.", "The farm stands for the surrounding district here. No destination for the daughters is named."],
      ["rumour", "Avegna", "A subject for jokes", "30–31", "Even before Danio takes the post, fellow pupils discuss the privileges of rulers while leaving the deaths out of their jokes.", "The account follows the rumour out of town."],
      ["reckoning", "Mylasia", "Some return", "32–33", "Danio corrects the impression that every visitor died. Many went home with coins and with damage that payment could hardly undo.", "The telling returns to the different outcomes for the count’s visitors."],
    ]);
  read("guards", "The guards’ field of view",
    "Two guards escort Adria upstairs and withdraw. Danio’s absence from their account is crucial to his survival.", [
      ["report", "Farmhouse", "An anonymous report", "Adria considers the price of an informant", "Adria and Folco counted on word of her reaching the guards. Her speculation about the informer is all the evidence we have."],
      ["search", "Lower hall", "A search downstairs", "the steward’s second search", "The first inspection fails to disclose a weapon. Morani will be answerable for the second.", "The approach to the palace is omitted."],
      ["light", "Main stair", "A guarded ascent", "39–40", "Their charge is visible between the torches. On the opposite stair Danio can see the party."],
      ["witness", "Palace stairs", "One attendant visible", "39–43", "Danio believes the guards see Morani alone at the post. He thinks he would have shared the punishment had he stood beside him.", "A change of view shows what the guards could report."],
      ["leave", "Main stair", "The escort withdraws", "Adria looks across again before the knock", "Adria notices the disappearance of both guards. The other figure is still visible.", "Her second glance reveals that the escort has gone downstairs.", "withdraw"],
      ["down", "Lower hall", "Below once more", "Adria’s second glimpse of the servant", "The men have gone back down. The steward has spoken of calling guards again to escort her home."],
    ]);
  read("morani", "Morani di Rosso",
    "Follow the steward’s responsibility from the old friendship through his formal post to a public execution.", [
      ["friend", "Avegna", "Guarino writes", "18–20", "An old friend recommends a pupil. The letter begins a relationship Danio later judges himself for."],
      ["hire", "Mylasia", "The appointment", "8, 20–23", "The chief steward accepts Guarino’s recommendation. Danio later says that the man who hired him also saved his life."],
      ["watch", "Morani’s post", "A burden he takes himself", "34–36", "For years Morani has apparently stood outside the count’s rooms when visitors are expected. Danio joins him during the summer and autumn.", "Danio recalls the duties inside the palace."],
      ["errand", "Back stair", "A deliberate absence", "34–38", "Sending the pupil away for wine removes him during each arrival. Danio can offer several reasons why the steward keeps him near at other times.", "This is Danio’s errand. Morani remains at his post.", "wine"],
      ["greeting", "Main stair", "A formal responsibility", "39–40", "Morani alone receives the visitor and examines her for weapons. The guards do not see the returning aide.", "Attention shifts to the other flight."],
      ["smile", "Morani’s post", "An anxious smile", "49–52", "The young woman needs the steward to read her fear as natural in a girl sent to the count."],
      ["door", "Count’s door", "One knock", "the knock and the count’s reply", "The steward opens the door on command. Adria knows how much danger her admission puts him in."],
      ["square", "City square", "The steward’s execution", "44–47", "Danio anticipates the public killing of the father of small children. He blames his silence for a death he could not know how to avert.", "The telling moves forward to the punishment.", "execution"],
    ]);
  read("decoy", "The escape Folco wants believed",
    "Compare a visible escape line with the route described by a former servant. Adria never climbs down the rope.", [
      ["home", "Macera", "A family precedent", "the open window and the former servant", "Adria already knows about concealed stairs from her own family’s palace."],
      ["count", "Mylasia", "Inside knowledge", "the open window and the former servant", "Folco pays someone formerly employed at the palace to describe the inner rooms. An agent skilled at climbing is in the city.", "A former servant supplies local knowledge. The book does not place the interview."],
      ["rope", "Shutters", "A prepared distraction", "the rope on the spike", "Adria sees the hanging rope. She reconstructs how an agent could have prepared the fixing earlier and attached the rope tonight.", "This is the window Adria opens after the killing.", "rope"],
      ["guards", "City square", "Where the guards should look", "the imagined pursuit below the window", "The open shutters should draw the searchers to the square. Guards there would make such a descent perilous even if Adria were a climber.", "This descent is a deception. The search is still only a hope."],
      ["real", "Inner door", "The other exit", "instructions for the inner rooms", "The map in Adria’s head begins at the partly open door to her left. The direction comes from inside knowledge.", "The account returns indoors to the intended line of retreat."],
      ["latch", "Lion panel", "An unusual latch", "the third room beyond the fireplace", "Instructions single out a carving in the third room. A latch in the lion’s mouth opens the panel.", "The former servant’s directions pick out the destination inside the suite."],
      ["hope", "Hidden stair", "What waits below", "the horse and men she expects below", "Men and a horse are supposed to be waiting for her. At this point she still has to get down."],
    ]);
  read("wounded", "Adria after the door closes",
    "The wounded woman doubles back twice. The first return is for a dressing, the second for a light. The drawing unfolds the rooms in reading order.", [
      ["entry", "Count’s door", "Alone with Uberto", "first survey of the room", "Inside, Adria notices the two windows, the door on the left and the hunting scenes on the right."],
      ["kneel", "Carpet", "Playing the country girl", "the salute and the attack", "She kneels awkwardly to match her disguise. Uberto wounds her in the thigh as she carries out her own attack.", "A change of scale brings us inside the room.", "wound"],
      ["wait", "Fireside", "Waiting for the poison", "her hand on the wall by the fire", "Adria leans on the wall and keeps him talking. Which fireplace she reaches is unclear.", null, "wait"],
      ["return", "Carpet", "Her own voice", "Uberto falls on the carpet", "When he can no longer call for help, she takes his knife and declares her name and Folco’s. She stays to see him die.", null, "declaration"],
      ["window", "Shutters", "A false way out", "the shuttered window", "She crosses to the windows, opens the one without fixed glass and finds the rope. She leaves the shutters open."],
      ["bandage", "Carpet", "Back to the body", "the torn robe and belt", "She returns for cloth and a belt to bind the wound. A trail of blood could give away the real exit.", null, "dressing"],
      ["through", "Inner door", "A half-open door", "the half-open door", "She goes through the door she saw on entry. The pain makes each step uncertain."],
      ["balance", "Bedposts", "Support in the second room", "the crossing of the inner rooms", "Tables, walls and the posts of a bed help her keep moving.", "The cutaway continues on the line below."],
      ["open", "Lion panel", "The third room", "the lion’s mouth", "She finds the carving and opens the panel. The stair behind it is too dark.", null, "lion"],
      ["light", "Table lamp", "Across the room again", "the lamp and the buttons", "She fetches a lamp from a table. Even now she stops to fasten her gown."],
      ["close", "Lion panel", "The panel closes", "the last glimpse of the inner rooms", "She stoops to enter and pulls the panel shut. She cannot undo any traces left on the rugs."],
      ["steps", "Hidden stair", "A few steps", "the lamp on the narrow stone stairs", "Two levels of slippery stairs lie ahead. After only a few steps she believes she cannot make it.", null, "steps"],
    ]);
  const icon = (at, dy, major = false, minZoom = 1) => ({ at, offset: [0, dy], major, kind: "illustrated", minZoom });
  const cityStop = (at, dx, dy, major = true) => ({ at, offset: [dx, dy], major, kind: "city" });
  return {
    ...work, id: companion, name: "The fourth errand", anchors,
    note: "Read the coast from Seressa to Mylasia. Compare the two stairs above right, then follow Adria through the count’s rooms. The rope is a decoy. The lower strip resumes beyond the inner door. The two map leaves give relative positions, with spacing adjusted for labels. Bischio, Varena and Rosso show the neighbouring cities. The three do not mark visits. No road between the cities is specified. The three city emblems, isolated farm, landing and cutaway have separate scales. Colours, seals and the arrangement of furnishings are illustrative.",
    geography: { chart: "land", survey: true, climate: "none", cartouche: [961, 54], compass: [450, 121], panels: { x: [540] } },
    scene: group(
      shape(box(540, 0, 860, 960), "interior", "#f7ead0"),
      shape(box(0, 700, 540, 260), "interior", "#f7ead0"),
      shape(box(24, 497, 142, 191), "interior", "#eee1c1"),
      place(landing(0, 0), ...stair, { scale: .55 }), chambers(),
      place(canal, ...anchors.canal, { scale: .43 }), place(school, ...anchors.garden, { scale: .43 }),
      place(court, ...anchors.square, { scale: .43 }),
      place(letter(0, 0), 180, 797, { scale: .42 }), place(letter(0, 0), 364, 797, { scale: .42 }),
      house(95, 628, { scale: 2.4 }), line([[47, 629], [143, 629]], 1.5),
      line([[570, 438], [1366, 438]], 1.6), line([[570, 664], [1366, 664]], 1.6),
    ),
    land: {
      coast: [[[0, 0], [436, 0], [422, 34], [412, 61], [387, 88], [379, 108], [370, 141],
        [374, 182], [369, 218], [374, 257], [377, 291], [384, 318], [381, 346], [378, 367],
        [376, 388], [382, 412], [387, 434], [390, 469], [394, 489], [395, 526], [387, 566],
        [383, 619], [385, 678], [390, 700], [259, 700], [238, 660], [218, 620], [200, 564],
        [172, 517], [149, 477], [108, 444], [80, 399], [66, 365], [52, 357], [34, 333], [0, 308]]],
      ridges: [[[64, 18], [121, 28], [172, 50], [230, 59], [283, 95], [308, 123]]],
      forests: [[[141, 76], [159, 69], [189, 81], [184, 106], [175, 112], [148, 109]]],
    },
    places: {
      settlements: {
        Seressa: cityStop(seressa, -16, 6), Avegna: cityStop(avegna, -15, 6), Mylasia: cityStop(mylasia, -15, 5),
        Macera: cityStop(anchors.macera, 0, 32), Acorsi: cityStop(anchors.acorsi, -15, 4),
        Firenta: cityStop(anchors.firenta, -10, 4, false), Rhodias: cityStop(anchors.rhodias, 0, 29),
        Remigio: cityStop(anchors.remigio, -15, 6), "Palace stairs": icon(stair, 47, true),
        "Great canal": icon(anchors.canal, 45), "School garden": icon(anchors.garden, 45),
        "City square": icon(anchors.square, 45), "Small gates": icon(anchors.gate, 34, false, 2.8),
        Farmhouse: icon(anchors.farm, 32), "Main stair": icon(anchors.main, 45), "Back stair": icon(anchors.back, 45),
        "Lower hall": icon(anchors.hall, 24, false, 1.7), "Morani’s post": icon(anchors.post, 25, false, 1.9),
        "Count’s door": icon(anchors.door, -22, false, 1.9), Carpet: icon(anchors.carpet, 50), Fireside: icon(anchors.hearth, 43),
        Shutters: icon(anchors.window, -69), "Inner door": icon(anchors.inner, 47), Bedposts: icon(anchors.bed, 77),
        "Lion panel": icon(anchors.lion, 87), "Table lamp": icon(anchors.lamp, 98), "Hidden stair": icon(anchors.secret, 57),
      },
      details: {
        Bischio: { at: anchors.bischio, offset: [-9, 4], minZoom: 1, kind: "town" },
        Varena: { at: anchors.varena, minZoom: 1, kind: "town" },
        Rosso: { at: anchors.rosso, offset: [-10, 3], minZoom: 1, kind: "town" },
      },
      titles: {
        "Batiara": [180, 238, 0, 32, "polity"], "Seressini Sea": [469, 397, -78, 21, "sea"],
        "Outside the walls": [95, 529, 0, 15, "plain"], "Two letters": [271, 752, 0, 24, "warning"],
        "Seressa": [95, 921, 0, 16, "plain"], "Avegna": [272, 921, 0, 16, "plain"], "Mylasia": [452, 921, 0, 16, "plain"],
        "Danio in shadow": [692, 128, 0, 19, "plain"], "Adria in torchlight": [1245, 128, 0, 19, "plain"],
        "He knows her": [761, 411, 0, 22, "warning"], "She sees a servant": [1161, 411, 0, 22, "warning"],
        "The count’s chamber": [966, 466, 0, 23, "warning"], "The rope is a decoy": [689, 649, 0, 16, "plain"],
        "The second room": [746, 700, 0, 22, "warning"], "The third room": [1149, 700, 0, 22, "warning"],
        "She goes back for the lamp.": [1149, 914, 0, 19, "plain"],
      },
      regions: { "The arrival": panel(540, 0, 1400, 438), "Two letters": panel(0, 700, 540, 960),
        Batiara: panel(0, 0, 540, 700), "The escape": panel(540, 438, 1400, 960) },
    },
    books: book(journeys), passages,
  };
}

// These ranks order scenes. The farm and the court appointments belong
// to the same broad interval before the arrival, with no exact synchronism.
function timeline() {
  const events = [];
  const dates = {
    alias: "At Morani’s post", farm: "Before the summons", summons: "At the farm",
    rivals: "During the search", withdraw: "Before the knock", entry: "The count’s door",
    hunt: "Inside the room", wound: "On the carpet", wait: "After the wound", declaration: "On the carpet",
    rope: "By the shutters", dressing: "Back at the body", lion: "Third room", lamp: "Third room",
    steps: "Beyond the panel", garden: "Late summer", song: "In the garden", offer: "Before the hunt",
    name: "The visitors leave", contrast: "Back on the stair", account: "At the telling",
  };
  const event = (id, name, t, track, ref, narrativeRole = "main", major = false) => {
    const order = events.length + 1;
    events.push({
      id, name, t, track, order, readingOrder: order, narrativeRole, date: dates[id] || ref.locator,
      kind: ["death", "execution"].includes(id) ? "death" : major ? "revelation" : "milestone",
      major, books: [title], ...ref,
    });
  };
  event("pause", "A pause at night", 26, "danio", cite("2–4",
    "An unnamed man has a moment to think back. The chapter gives neither the city of this room nor a year."), "prologue");
  event("death", "Uberto dies", 19, "court", cite("8",
    "Almost at once we know the count dies that autumn night. Before describing the arrival, Danio credits Morani with saving his life."));
  event("cleric", "The cleric writes", 1, "danio", cite("9–12",
    "In Seressa a cleric sees promise in the tailor’s son and writes to a man on the Council of Twelve."), "flashback");
  event("farewell", "A yellow bird", 2, "danio", cite("11–12",
    "The morning he leaves, Danio’s mother chases away a cat to save a bird. He can remember the embrace. Whether she cried after he left is beyond his sight."));
  event("school", "Seven years", 3, "danio", cite("13–17",
    "In Avegna the pupil becomes a helper. Stories from Sarantium reach the school. Danio learns both the uses of eloquence and the subjects his teachers avoid."));
  event("bust", "Guarino’s bust", 26, "danio", cite("13",
    "Danio looks forward to a courtyard outside the closed school. The teacher and his own father are dead by the time of recollection."));
  event("guarino", "Guarino writes", 7, "danio", cite("18–20",
    "His teacher writes to Morani, and the steward offers Danio a post. Guarino says there will be time to sell books later."));
  event("service", "Court service", 8, "danio", cite("21–27",
    "Danio goes to Mylasia. Only in imagination does he turn back toward a bookseller’s life in Seressa."));
  event("stories", "Tales at school", 3, "danio", cite("30–33",
    "The account of the court takes him back to Avegna. Even then the pupils had heard of Uberto’s cruelty. The date within those seven years stays open."), "flashback");
  event("wine", "Sent for wine", 10, "court", cite("34–38",
    "On three earlier occasions Morani sent Danio away during an arrival. Danio offers several possible reasons for the practice. The fourth errand takes him to the servants’ stair."));
  event("recognition", "He knows her", 11, "danio", cite("39–43",
    "Danio believes Adria missed him as the guards did. Yet he knows her at once and senses danger."), "main", true);
  event("silence", "No warning", 14, "danio", cite("44–47",
    "Danio says nothing. His later self treats that silence as a moral choice."));
  event("execution", "Morani dies", 25, "court", cite("44–47",
    "The account jumps ahead to the steward’s execution. Danio accepts blame. What a warning might have changed remains open."));
  event("outline", "She sees a servant", 11, "adria", cite("49",
    "After the break we are back at the arrival. Adria sees someone on the other stair. She gives him a role and moves on to the impression she must make on Morani."), "recap", true);
  event("proposal", "A choice", 8, "folco", cite("50–52",
    "Folco makes a proposal to his niece. Adria remembers how quickly she agreed and how sure she felt that her uncle wanted her alive."), "flashback");
  event("alias", "A borrowed name", 12, "adria", sceneRef("Morani asks her name",
    "Adria names herself as the girl from a local farm. Danio recognizes a difference he will explain only after we have followed her inside."));
  event("farm", "Four months", 8, "folco", sceneRef("the name invented outside the walls",
    "Four months before the summons she moves to the farm. A couple chosen by Folco’s captains take payment to say they are her relatives."), "flashback");
  event("summons", "The summons", 9, "court", sceneRef("the summons to the farmhouse",
    "She has kept away from the market without hiding from the neighbours. The guards have heard about her. The identity of the informant stays unknown."), "flashback");
  event("rivals", "The rival", 12, "folco", sceneRef("Adria considers the threat to Remigio",
    "While Morani searches her, Adria considers the larger aim. Even a failed bid for Mylasia might worry Monticola, whose lands lie to the south.", [3, 5, 6]));
  event("withdraw", "Guards leave", 13, "court", sceneRef("a second glimpse of the back stair",
    "After their conversation she sees the same outline opposite. The two guards have already gone downstairs. The precise moment they left is uncertain."));
  event("entry", "The knock", 15, "court", sceneRef("Morani admits Adria",
    "The steward knocks at the heavy door. Uberto answers immediately. Morani closes the door behind Adria."));
  event("hunt", "The hunter", 16, "adria", sceneRef("the two hunting scenes",
    "The hunting scenes make her remember the woods outside her own palace. She can imagine herself in the hunter’s place and play the timid farm girl at the same time."));
  event("wound", "A knife", 17, "adria", sceneRef("the wound to Adria’s thigh",
    "Uberto wounds her at the instant she delivers the poison. A plan that depended on being able to walk is suddenly in danger."), "main", true);
  event("wait", "At the fire", 17.6, "adria", sceneRef("a hand against the wall",
    "She leans by the fire and draws out the conversation. A man in Acorsi had assured her the wait would be short."));
  event("declaration", "Her real name", 18, "adria", sceneRef("the count falls and drops his knife",
    "Uberto can no longer speak. Adria takes the fallen knife, names herself and Folco in her own voice, then strikes. She watches the count die.", [2, 4]));
  event("rope", "A decoy", 20, "folco", sceneRef("the shuttered window",
    "The sight of a rope confirms one part of Folco’s preparations. Adria leaves the shutters open to draw pursuit to the square below."), "main", true);
  event("dressing", "The torn robe", 21, "adria", sceneRef("the return to the body",
    "She returns to the count to cut cloth from his robe and take his belt. She wants to leave as little blood behind as possible."));
  event("lion", "The lion", 22, "adria", sceneRef("the third room",
    "She makes her way past the bedposts in the second room. The directions she has learned lead her to the latch in a carved lion’s mouth."));
  event("lamp", "Another return", 23, "adria", sceneRef("across the third room for a lamp",
    "The stair is dark. She leaves the open panel, fetches a lamp, comes back through and shuts the panel behind her."));
  event("steps", "Two levels", 24, "adria", sceneRef("the narrow stone steps",
    "After a few steps she thinks she will not manage the descent. At this point the telling leaves her to account for Danio’s recognition."), "main", true);
  event("garden", "A school visit", 4, "folco", sceneRef("Folco’s second morning in Avegna",
    "Danio recalls a late summer morning a little over a year before the killing. The lord of Acorsi visits Guarino with two companions.", [3]), "flashback", true);
  event("song", "A song", 4.5, "folco", sceneRef("two young pupils greet the visitor",
    "Twin pupils sing. Folco recalls singing the same song himself, gives them coins and embraces Guarino with startling force."), "flashback");
  event("offer", "Sardi’s request", 5, "folco", sceneRef("the invitation to dinner after the hunt",
    "Talk of Firenta and Rhodias takes the place of a riding display. The two rulers of Avegna are waiting. Piero Sardi wants Folco’s army again.", [3, 4]), "flashback");
  event("name", "He hears her name", 6, "danio", sceneRef("Folco calls Coppo and Adria away",
    "The pupil hears the visitor called by name. He and his companions discuss the duke’s youngest daughter, niece of Caterina and of Folco by marriage.", [2, 3]), "flashback", true);
  event("contrast", "The names differ", 12, "danio", sceneRef("the return to Morani’s question",
    "Danio compares the name from Avegna with the one he hears on the palace stair. The discrepancy is now explicit to the reader."), "recap");
  event("account", "A debt remains", 26, "danio", sceneRef("the steward’s death charged to Danio",
    "The older speaker still counts the consequences of keeping silent against himself. The preview cuts off during his reflection."));

  const tick = (t, label) => ({ t, label, major: true });
  const segment = (id, n) => [{ id, t0: 0, t1: n + 1, mode: "linear" }];
  const eras = [
    ["frame", "At night", "2–8", 0, 2.5], ["school", "Two letters", "9–20", 2.5, 7.5],
    ["choice", "Court", "21–33", 7.5, 9.5], ["arrival", "Fourth errand", "34–47", 9.5, 13.5],
    ["shift", "Adria", "49–52", 13.5, 15.5], ["interview", "The search", "False name", 15.5, 20.5],
    ["door", "Through the door", "Uberto", 20.5, 25.5], ["suite", "Inner rooms", "Retreat", 25.5, 30.5],
    ["flash", "Avegna again", "School garden", 30.5, 34.5], ["return", "The debt", "Stairs", 34.5, 37],
  ].map(([id, label, dates, t0, t1]) => ({ id, label, dates, t0, t1 }));
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const follow = (name, note, ids) => ({
    name, note, time: "Chapter I", refs: [...new Set(ids.flatMap(id => byId[id].refs))],
    stops: ids.map(id => byId[id].name),
  });
  const link = (from, to, kind, label, ref) => ({ from, to, kind, label, books: [title], ...ref });
  return {
    ...work, id: companion + "-timeline", name: "Back to the stairs",
    note: "Read Chapter I to the right. Height gives the sequence within the story. After the execution comes the return to the stair. The steeper drop from the hidden steps to the garden explains how Danio knows Adria. The available narrative ends on the cost of his silence.",
    books: book([
      follow("Danio and Adria", "Read the two views of the arrival, continue through the attack, then find the earlier meeting that made recognition possible.", events.map(e => e.id)),
      follow("An education put to use", "Follow the channel from home to service, including a visit that cuts short Danio’s chance to ride for Folco.",
        ["cleric", "farewell", "school", "garden", "song", "offer", "name", "guarino", "service", "bust"]),
      follow("The burden of silence", "Reassemble the events in the order Danio lived them. The older man still makes a charge against his younger self.",
        ["stories", "service", "wine", "recognition", "alias", "silence", "entry", "death", "execution", "account"]),
      follow("The borrowed name", "Three listeners hear different names. Danio hears both, Morani receives a false one, and the dying count hears Adria’s own.",
        ["name", "farm", "summons", "outline", "alias", "contrast", "entry", "declaration"]),
      follow("A retreat interrupted", "A wound turns a prepared exit into a sequence of painful reversals. The narrative breaks off the descent.",
        ["hunt", "wound", "wait", "declaration", "death", "rope", "dressing", "lion", "lamp", "steps"]),
    ]),
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Sequence in Chapter I", cartouche: [287, 36],
      chronology: {
        basis: "The opening tells us of Uberto’s death before the wine errand. The interview recalls her move to the farm four months earlier. The later garden scene is set a little over a year before the arrival.",
        uncertainty: "Heights are ranks. An equal height can mark either a shared instant or a broad period. The farm and service belong to the preparations, with no exact order between them. Guarino’s memorial belongs to Danio’s present.",
        travel: "At the deepest return to school, look for Adria’s name. The next return takes us to the false name at the door.",
        refs: [0, 1],
      },
      warp: {
        mode: "narrative",
        readingScale: { unit: "passage", segments: segment("telling", events.length), xLeft: 160, xRight: 1368 },
        storyScale: { unit: "sequence", segments: segment("action", 26), yTop: 118, yBottom: 862 },
        storyLabel: "Order of events",
        storyTicks: [tick(1, "Seressa"), tick(3, "School"), tick(6, "Garden"), tick(8, "Mylasia"),
          tick(11, "The stairs"), tick(15, "The door"), tick(19, "Uberto’s death"), tick(22, "Inner rooms"),
          tick(24, "Hidden stair"), tick(26, "Years later")],
      },
      axis: { label: "Chapter I in reading order", ticks: eras.map(e => tick((e.t0 + e.t1) / 2, e.dates)) },
      eras, events,
      tracks: [
        { id: "danio", label: "Danio", kind: "personal", tint: "#215d72" },
        { id: "adria", label: "Adria", kind: "personal", tint: "#a33f2a" },
        { id: "court", label: "Uberto’s court", kind: "thread", tint: "#5c4d80" },
        { id: "folco", label: "Folco’s company", kind: "faction", tint: "#567035" },
      ],
      links: [
        link("recognition", "outline", "convergence", "One arrival", cite("39–43, 49",
          "The opposite stairs give both a view. Only Danio recognizes the person across from him.")),
        link("guarino", "service", "causal", "A post", cite("18–23",
          "A letter to an old friend produces an offer that takes Danio to Mylasia.")),
        link("farm", "alias", "causal", "The cover story", sceneRef("the farm girl’s name",
          "The name she gives Morani is the one invented for the move to the farm four months earlier.")),
        link("wound", "dressing", "causal", "A trace of blood", sceneRef("the torn robe",
          "Her injury could leave a trail. She returns to the body for cloth to bind the wound.")),
        link("steps", "garden", "time-jump", "A year back", sceneRef("Danio resumes at the school",
          "The narrative interrupts the descent to explain why Danio remembers Adria.")),
        link("name", "contrast", "causal", "The other name", sceneRef("the name given to Morani",
          "Hearing Folco call Adria gives Danio the means to detect the alias.")),
      ],
      annotations: [
        { at: [631, 209], width: 285, title: "Uberto’s death comes first",
          text: "We know the count dies before we know how a tailor’s son comes to be outside his door." },
        { at: [665, 785], width: 302, title: "A glance in return",
          text: "The telling moves past the arrival to Morani’s death. After the break Adria looks across the stairs and sees a servant." },
      ],
    },
  };
}

// Parentage alone does not establish a marriage for Danio’s parents.
// The two Monticola households have explicitly different unions.
function kin() {
  const houses = [
    ["home", "Cerra", "#285966"], ["plan", "Ripoli", "#873c2d"], ["acorsi", "Acorsi", "#865728"],
    ["remigio", "Monticola", "#4a5173"], ["avegna", "Ricciardiano", "#416439"], ["sardi", "Sardi", "#6e493e"],
    ["sacchetti", "Sacchetti", "#286356"], ["valeri", "Valeri", "#82556b"], ["rosso", "Di Rosso", "#655438"],
  ].map(([id, name, color]) => ({ id, name, color }));
  const nodes = [], edges = [], unions = [];
  const listed = (city, note, ...extra) => ({
    locator: "Principal Characters · In " + city,
    refs: [["Seressa", "Macera"].includes(city) ? 2 : ["Acorsi", "Remigio", "Avegna"].includes(city) ? 3 : 4, ...extra],
    note,
  });
  const node = (id, x, y, name, epithet, house, ref, opts = {}) => nodes.push({
    id, name, epithet, at: [x, y], ...(house && { house }), w: 146, h: 54, size: 15, ...ref, ...opts,
  });
  const focus = { w: 181, h: 65, major: true, solid: true, size: 18 };
  node("tailor", 220, 175, "The tailor", "Seressa", "home", cite("9–12",
    "A fitting puts the tailor in the company of men of rank. One such customer hears about his son before the cleric’s letter arrives."));
  node("mother", 424, 175, "Danio’s mother", "A farewell", "home", cite("11–12",
    "She chases a cat away from a yellow bird before hugging Danio goodbye. He tells us what she did and stops short of claiming to know whether she cried."));
  node("alviso", 113, 325, "Alviso", "Bookseller", "home", cite("21–22",
    "Alviso opens a shop beside a canal. Only in imagination does Danio go home to sell books."));
  node("danio", 345, 325, "Danio Cerra", "On the back stair", "home", cite("39–47",
    "The tailor’s son knows the woman on sight. His later self still asks what he owes the steward for staying silent."),
    { ...focus, aliases: ["Guidanio Cerra", "Danino"], refs: [0, 2] });
  node("guarino", 154, 461, "Guarino", "Teacher in Avegna", null, cite("13–20",
    "Guarino wants his pupils to put their learning to use. A letter to an old friend opens the court to Danio."),
    { aliases: ["Guarino Peselli"], refs: [0, 3] });
  node("morani", 392, 461, "Morani di Rosso", "Chief steward", "rosso", cite("18–20, 34–38",
    "Morani takes the post outside the count’s door himself. He makes sure the young man in his charge will be away when a guest arrives."));
  node("children", 519, 575, "Morani’s children", "Still young", "rosso", cite("44–47",
    "Danio thinks of the children as he recalls the execution. Their names and number remain open."));
  node("uberto", 272, 575, "Count Uberto", "The Beast", null, listed("Mylasia",
    "His household includes the steward and a separate chancellor, Novarro. Danio singles out the steward as the one who takes responsibility at the door.", 0));
  node("novarro", 106, 575, "Novarro", "Chancellor", null, listed("Mylasia",
    "The list identifies Novarro as the count’s chancellor. The duty at the private chambers belongs to Morani."));

  node("corinna", 589, 175, "Corinna", "Adria’s mother", "plan", listed("Macera",
    "The duke’s wife is Adria’s mother. The story the couple at the farm are paid to tell about a dead mother belongs to a false identity.", 1));
  node("arimanno", 774, 175, "Arimanno Ripoli", "Duke of Macera", "plan", listed("Macera",
    "Danio connects the young woman he saw in the school garden to the duke through the name he heard there. Her father’s sister makes the second connection to Acorsi.", 1, 5));
  node("caterina", 973, 175, "Caterina Ripoli", "Arimanno’s sister", "plan", listed("Acorsi",
    "Caterina is Adria’s aunt. Her marriage to the lord of Acorsi explains why Danio can identify Folco as the girl’s uncle while naming a different house for her father.", 1));
  node("folco", 1185, 175, "Folco", "Lord of Acorsi", "acorsi", cite("50–52",
    "Folco offers Adria a dangerous task. She sees two reasons to trust him with her life. She is his niece and she is of use to him."),
    { ...focus, aliases: ["Folco Cino d’Acorsi"], refs: [0, 3] });
  node("adria", 644, 325, "Adria Ripoli", "In torchlight", "plan", cite("49–52",
    "Folco’s niece sees a servant and gives him little thought. She needs to persuade Morani that her unease has an innocent cause."),
    { ...focus, refs: [0, 2] });
  node("predecessor", 1185, 70, "Folco’s father", "Died years earlier", "acorsi", sceneRef("the former pupil’s visit to Avegna",
    "Danio dates Folco’s rule in Acorsi from his father’s death some years before the visit. He gives no year for the succession."));
  node("vaneta", 933, 325, "Vaneta", "Late sister", "acorsi", listed("Acorsi",
    "The list names Vaneta as Folco’s deceased sister. His niece through Caterina belongs to a different branch."));
  node("aldo", 1280, 325, "Aldo", "Second-in-command", "acorsi", listed("Acorsi",
    "Aldo is both a cousin and Folco’s deputy. Gian, Coppo Peralta and Leone also serve Folco. Only Coppo is named as the other companion at the school.", 1));

  node("wife", 730, 466, "Late wife", "Trussio’s mother", "remigio", listed("Remigio",
    "The list gives no personal name for Teobaldo’s late wife. It names their oldest son and distinguishes his mother from the mother of the younger boys."));
  node("teobaldo", 954, 466, "Teobaldo", "Lord of Remigio", "remigio", listed("Remigio",
    "Teobaldo Monticola is another mercenary commander. The position of his lands south of Mylasia explains why Adria can see a threat to him in her uncle’s plans.", 1, 6), { ...focus, aliases: ["Teobaldo Monticola di Remigio"] });
  node("ginevra", 1185, 466, "Ginevra della Valle", "Mother of two sons", null, listed("Remigio",
    "The book describes her as Monticola’s mistress. Her two young sons have the same father as Trussio."));
  node("trussio", 842, 575, "Trussio", "Oldest son", "remigio", listed("Remigio",
    "The family list gives his birth order. It announces no appointment to succeed his father."));
  node("sons", 1068, 575, "Two young sons", "Trussio’s half-brothers", "remigio", listed("Remigio",
    "Both boys are children of Ginevra and Teobaldo. Their names and individual ages are absent from this entry."));
  node("gherardo", 1280, 575, "Gherardo", "Chancellor", "remigio", listed("Remigio",
    "Teobaldo’s brother serves Remigio as chancellor. The second-in-command in the company is Gaetan from Ferrieres. The offices are distinct."));

  node("piero", 223, 730, "Piero Sardi", "Banker in Firenta", "sardi", listed("Firenta",
    "Firenta’s ruler wishes to engage Folco’s army again. The discussion of Sardi power in Avegna extends to the city where his nephew holds office.", 1));
  node("versano", 114, 856, "Versano", "Older son", "sardi", listed("Firenta",
    "The cast puts Versano first of Piero’s two named sons. Their father is the banker identified as ruler."));
  node("antenami", 318, 856, "Antenami", "Younger son", "sardi", listed("Firenta",
    "Antenami is Piero’s younger son. Scarsone’s link to the ruling banker goes through a different generation of the family."));
  node("scarsone", 441, 730, "Scarsone Sardi", "High Patriarch", "sardi", listed("Rhodias",
    "Piero’s nephew holds the religious office in Rhodias. The cast gives the uncle directly and leaves the intervening parent unnamed.", 6));
  node("erizzio", 632, 730, "Erizzio", "Avegna", "avegna", listed("Avegna",
    "One of the two Ricciardiano brothers who rule together. It is on his behalf that Folco invites Guarino to dinner after the hunt.", 1));
  node("evardo", 632, 856, "Evardo", "Co-ruler", "avegna", listed("Avegna",
    "Folco names both brothers when explaining why he cannot stay for the pupils’ demonstrations. There is business to discuss before they hunt.", 1));
  node("opicino", 837, 730, "Opicino Valeri", "Merchant", "valeri", listed("Mylasia",
    "Opicino is a merchant. The Mylasia list places his eldest son beside him, just after the count’s officers."));
  node("erigio", 837, 856, "Erigio", "Eldest son", "valeri", listed("Mylasia",
    "His father is Opicino. The list supplies a birth position without naming the rest of the children."));
  node("carderio", 1055, 730, "Carderio", "Shoemaker", "sacchetti", listed("Bischio",
    "Carderio Sacchetti links three generations in Bischio. The race rider Carlo Serrana appears separately with no kinship stated."));
  node("mina", 1273, 730, "Mina Sacchetti", "His aunt", "sacchetti", listed("Bischio",
    "Mina is Carderio’s aunt. The list leaves open which side of the shoemaker’s family supplies that tie."));
  node("leora", 1055, 856, "Leora", "His daughter", "sacchetti", listed("Bischio",
    "Leora belongs one generation below the shoemaker. The listing makes Mina her great-aunt."));

  const union = (id, a, b, children, x, y, note, kind = "marriage") => unions.push({
    id, partners: [a, b], kind, at: [x, y], note, ...(children.length && { children, busY: y + 53 }),
  });
  union("macera", "corinna", "arimanno", ["adria"], 681, 175,
    "Principal Characters · In Macera · Husband and wife are the parents of Adria, their youngest daughter.");
  union("acorsi", "caterina", "folco", [], 1070, 175,
    "Principal Characters · In Acorsi · Caterina is Arimanno’s sister and Folco’s wife.");
  union("first", "wife", "teobaldo", ["trussio"], 834, 466,
    "Principal Characters · In Remigio · Trussio is the oldest son, born to the late wife.");
  union("second", "teobaldo", "ginevra", ["sons"], 1077, 466,
    "Principal Characters · In Remigio · Ginevra is the mother of two younger sons.", "liaison");
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const tie = (from, to, kind, label, units, why, via) => {
    const locator = from === "predecessor" ? byId.predecessor.locator : units ? cite(units).locator : byId[to].locator;
    edges.push({ from, to, kind, label, pinLabel: true, note: locator + " · " + why, ...(via && { via }) });
  };
  tie("tailor", "danio", "parent", "Father", "9–12", "His father speaks to a patron about Danio.");
  tie("mother", "danio", "parent", "Mother", "11–12", "His mother embraces him before he leaves.");
  tie("alviso", "danio", "kin", "Cousin", "21–22", "His cousin’s shop suggests another career.");
  tie("folco", "adria", "kin", "Uncle by marriage", "50–52", "His niece accepts the proposal of her own accord. In the garden flashback Danio supplies the link through Caterina.", [[1063, 253], [790, 253]]);
  tie("danio", "adria", "bond", "Recognizes her", "39–43, 49", "Adria gives the man across from her no name.");
  tie("guarino", "danio", "bond", "Teaches him", "13–17", "Seven years with Guarino end with Danio helping younger pupils.");
  tie("guarino", "morani", "bond", "Old friends", "18–20", "Guarino writes to Morani on Danio’s behalf.");
  tie("morani", "danio", "bond", "Offers a post", "18–20", "The steward answers Guarino’s letter with a place at court.");
  tie("morani", "children", "parent", "Father", "44–47", "Danio remembers the children when he weighs his silence.");
  tie("uberto", "morani", "bond", "Steward", "8, 34–36", "Morani personally undertakes the watch outside the count’s rooms.");
  tie("uberto", "novarro", "bond", "Office", null, "Novarro is the count’s chancellor.");
  tie("arimanno", "caterina", "kin", "Siblings", null, "The duke of Macera is the brother named in Caterina’s entry.");
  tie("predecessor", "folco", "parent", "Succession", null, "Danio dates the lordship from the previous generation’s death.");
  tie("folco", "aldo", "kin", "Cousin", null, "The deputy is also a cousin.");
  tie("folco", "vaneta", "kin", "Sister", null, "Her brother’s company and his sister are listed separately.", [[1102, 262]]);
  tie("folco", "teobaldo", "bond", "Rivals", null, "Chapter I · The search before the door. Adria sees the bid for Mylasia in the light of their long hostility.", [[1127, 316], [1127, 387], [954, 387]]);
  tie("teobaldo", "gherardo", "kin", "Brothers", null, "His brother holds civil office in Remigio.", [[1040, 416], [1303, 416], [1303, 518]]);
  tie("piero", "versano", "parent", "Father", null, "Versano is the older son.");
  tie("piero", "antenami", "parent", "Father", null, "Antenami is the younger son.");
  tie("piero", "scarsone", "kin", "Nephew", null, "The family reaches Rhodias through the High Patriarch.");
  tie("erizzio", "evardo", "kin", "Brothers", null, "The two rule Avegna jointly.");
  tie("opicino", "erigio", "parent", "Father", null, "Erigio is named as the merchant’s eldest son.");
  tie("carderio", "mina", "kin", "Aunt", null, "The relationship is given from Carderio’s perspective.");
  tie("carderio", "leora", "parent", "Father", null, "Leora is named as his daughter.");
  const text = (x, y, words, size = 17) => ({ text: words, at: [x, y], size, italic: true });
  const vignette = (name, units, note, ...marks) => ({ name, ...cite(units, note), marks });
  const outline = bird(88, 177, { scale: 3, tint: "#e0b636" }).structures[0].points;
  const vignettes = [
    vignette("A bird before goodbye", "11–12", "The bird his mother saves is yellow. Danio gives no species.",
      { path: "M" + [...outline, outline[0]].map(p => p.map(Math.round).join(" ")).join(" L"), fill: "#d2a737", stroke: "pen", weight: 1 }),
    vignette("Across the landing", "39–43, 49", "Only Danio can put a name to the figure opposite.",
      text(515, 272, "He knows her. She sees a servant.")),
    vignette("Her own reasons", "50–52", "Adria accepts freely. The count’s cruelty matters to her.",
      text(695, 383, "Folco can ask. Adria chooses.")),
    vignette("What the steward leaves", "13–20, 34–47", "The duty to use his education takes Danio to a post where he will say nothing.",
      text(322, 632, "The pupil keeps silent. The children lose a father.")),
  ];
  const follow = (name, note, ids) => ({
    name, note, time: "Principal Characters and Chapter I", refs: [...new Set(ids.flatMap(id => byId[id].refs))],
    stops: ids.map(id => byId[id].name),
  });
  const routes = [
    follow("Two families and a false name", "The duke’s youngest daughter is also his sister’s niece. Caterina’s marriage makes Folco her uncle. His niece poses as a farm girl whose mother has died.",
      ["corinna", "arimanno", "caterina", "folco", "adria", "danio"]),
    follow("The school’s debt", "The tailor’s son imagines his cousin’s trade. Guarino sends him to a steward instead. The steward’s children lose their father after the pupil says nothing.",
      ["tailor", "mother", "danio", "alviso", "guarino", "morani", "children"]),
    follow("A lordship and a rivalry", "The son who succeeds his father has both family and soldiers at his command. His niece carries the threat to Mylasia. Teobaldo is the rival the move may disturb.",
      ["predecessor", "folco", "aldo", "adria", "uberto", "teobaldo"]),
    follow("The sons of Remigio", "Follow the older son back through his mother to the father he shares with Ginevra’s boys. Their uncle Gherardo holds office in the same city.",
      ["trussio", "wife", "teobaldo", "ginevra", "sons", "gherardo"]),
    follow("Sardi power across two cities", "Begin with Piero’s two sons and their father’s nephew, the High Patriarch. The banker’s renewed interest in hiring Folco comes up in Avegna before a ride with the ruling brothers.",
      ["versano", "piero", "antenami", "scarsone", "folco", "erizzio", "evardo"]),
  ];
  const band = (id, label, left, top, right, bottom) => ({ id, label, left, top, right, bottom });
  return {
    ...work, id: companion + "-kin", name: "What each owes",
    note: "Read down from the parents and uncle, then up from the teacher and steward. Folco is an uncle by marriage. For Teobaldo the two unions lead to different sons. The cast gives birth order without deciding an heir. Its city headings usually give origins. Office, service and rivalry also connect people who share no stated blood tie.",
    geography: {
      chart: "genealogy", cartouche: [699, 56], houses, nodes, edges, unions, vignettes,
      bands: [
        band("family", "Seressa · Macera · Acorsi", 31, 112, 1369, 216),
        band("service", "School and service", 31, 404, 614, 650),
        band("remigio", "Remigio", 626, 404, 1369, 650),
        band("sardi", "Firenta and Rhodias", 31, 665, 533, 906),
        band("avegna", "Avegna", 541, 665, 723, 906),
        band("valeri", "Mylasia", 734, 665, 935, 906),
        band("bischio", "Bischio", 945, 665, 1369, 906),
      ],
    },
    books: book(routes),
  };
}

// Read across each gaze. The hinge is the vertical arrow from what Danio
// assumes about Adria to what her account reports across the scene break.
function stairsBoard() {
  const spec = [];
  const evidence = sources.slice(0, 5);
  const add = m => spec.push({ ...m, books: [title] });
  const text = (x, y, words, size, style = "caption", tint = "ink") =>
    add({ mark: "text", text: words, at: [x, y], style, size, tint });
  const rule = (points, weight, tint = "gold") => add({ mark: "rule", points, weight, tint });
  const card = (id, x, y, w, heading, text, units, note, options = {}) => add({
    mark: "card", id, box: [x - w / 2, y - 43, w, 86], title: heading, text, shape: "plain", size: 29,
    ...cite(units, note), ...options,
  });
  const link = (from, to, name, tint, units, note, options = {}) => add({
    mark: "link", from, to, id: from + "-" + to, name, tint, arrow: "end", weight: 3,
    ...cite(units, note), ...options,
  });
  const blue = "teal", red = "red";
  const gaze = (id, name, y, tint, units, note) => {
    const x = 154;
    add({
      mark: "shape", path: "M-99 0 Q0 -84 99 0 Q0 84 -99 0 Z", at: [x, y],
      tint, weight: 3.5, fill: "paper", id, name, ...cite(units, note),
    });
    const iris = x + (id === "danio" ? 13 : -13);
    for (const [r, fill] of [[35, "paper"], [20, tint], [10, "ink"]]) {
      const points = ring(iris, y, r, r, 32);
      add({ mark: "shape", points: points.concat([points[0]]), tint, fill, weight: 2 });
    }
    add({ mark: "dot", at: [iris + 7, y - 8], r: 4, tint });
    text(x, y + 92, name, 36, "title", tint);
    text(x, y + 125, "I · " + units, 19);
  };
  add({ mark: "band", box: [33, 250, 1334, 253], tint: blue, weight: 1 });
  add({ mark: "band", box: [33, 583, 1334, 279], tint: red, weight: 1 });
  text(870, 85, "Did she miss him too?", 48, "title");
  text(870, 132, "The guards never saw Danio.", 24);
  rule([[50, 177], [1350, 177]], 1.6);
  for (const [x, heading] of [[440, "Seen"], [803, "Recognized"], [1180, "Mattered"]]) {
    text(x, 225, heading, 20, "heading");
  }

  gaze("danio", "Danio", 314, blue, "39–43",
    "The shadows on the servants’ stair hide Danio from the guards. He extends their failure to see him to the woman they bring up.");
  card("woman", 440, 314, 260, "The new arrival", "On the torchlit stair", "37–43",
    "Danio is already back with his flask. He has a clear view of the woman as she comes up between the torches.");
  card("adria-name", 803, 314, 288, "Adria Ripoli", "He knows her on sight.", "39–43",
    "Danio can identify the woman. The publisher’s synopsis gives us her name. Whether she could remember him is a separate question.",
    { shape: "round", tint: blue, size: 35, weight: 2 });
  card("danger", 1180, 314, 272, "Danger", "Something is wrong.", "39–43",
    "Recognition tells Danio something is amiss before the woman reaches the count. He gives no warning.");
  link("danio", "woman", "In his sight", blue, "39–43", "The back stair gives Danio a view of the arrival.");
  link("woman", "adria-name", "A familiar face", blue, "39–43", "Danio recognizes her immediately.");
  link("adria-name", "danger", "A reason for alarm", blue, "39–43", "It is knowing who she is that troubles him.");
  card("missed", 440, 452, 272, "She missed him", "Danio’s belief", "39–43",
    "Danio believes he remained invisible to her. His further doubt that she would remember him does nothing to establish whether she saw him.",
    { shape: "box", tint: blue, line: "dashed", weight: 2 });
  card("silence", 1180, 452, 285, "He says nothing", "Later he blames himself.", "44–47",
    "In remembering the steward’s execution, Danio takes responsibility for his silence. Whether a warning would have saved Morani remains open.",
    { size: 24 });
  link("woman", "missed", "A guess about her", blue, "39–43", "He supposes her view was worse than his.", { line: "dashed" });
  link("danger", "silence", "An unspoken warning", blue, "39–47", "He sees danger and lets the moment pass.");

  const echo = (id, from, y, heading, text, tint, ref, name, reason) => {
    add({ mark: "card", id, box: [653, y - 34, 300, 68], title: heading, text,
      shape: "box", size: 23, tint, weight: 1.5, ...ref });
    add({ mark: "link", from, to: id, id: from + "-" + id, name, tint, arrow: "end",
      weight: 2, ...ref, note: reason });
  };
  echo("garden", "adria-name", 423, "In the garden", "He heard Folco call her.", blue,
    sceneRef("the garden in Avegna and the two names",
      "At the school Folco calls Adria away with Coppo. Danio and his fellow pupils discuss the duke’s youngest daughter. Caterina Ripoli’s marriage makes Folco her uncle.", [2, 3]),
    "Where he learned her name", "The girl’s name in the garden differs from the one Danio hears her give the steward.");
  const divider = side => {
    const x = side < 0 ? 608 : 998;
    const pts = [[x, 560]];
    for (let i = 1; i <= 5; i++) {
      const [a, b] = pts.at(-1);
      pts.push([a, b - 10], [a + side * 16, b - 10]);
    }
    return pts;
  };
  rule([[55, 510], [335, 510]], 1.5);
  rule(divider(-1), 2); rule([...divider(1), [1345, 510]], 2);
  text(803, 524, "After the break", 18, "heading");
  text(803, 562, "The same arrival", 31, "title");

  gaze("adria", "Adria", 661, red, "49",
    "Adria has more pressing concerns than the man she glimpses in shadow. She must show Morani just enough unease.");
  card("outline", 440, 661, 258, "An outline", "Someone holding something", "49",
    "A figure on the other stair is visible to her. The object he carries is harder to make out.");
  card("servant", 803, 661, 306, "A servant", "She gives him no name.", "49",
    "Adria can place him by his work. She gives no sign of knowing that this servant has seen her before.",
    { shape: "round", tint: red, size: 42, weight: 4 });
  card("dismissed", 1180, 661, 270, "No importance", "Her attention moves on.", "49",
    "The servant seems of no consequence to Adria. She is intent on the impression she will make on the steward.");
  link("adria", "outline", "In her sight", red, "49", "She sees a figure on the other stair.");
  link("outline", "servant", "A role", red, "49", "She takes him for a servant.", { weight: 4 });
  link("servant", "dismissed", "Little consequence", red, "49", "Seeing him does nothing to change her plan.");
  link("missed", "outline", "She did see him", red, "39–43, 49",
    "Danio mistakes being disregarded for being invisible. Adria’s account corrects him.", { weight: 5 });
  card("wine", 440, 807, 272, "Wine?", "Adria’s guess", "49",
    "Adria can guess what he is carrying. The assurance that it is a flask of wine belongs to Danio’s account in units 39–43.",
    { shape: "box", tint: red, line: "dashed", weight: 2 });
  card("smile", 1180, 807, 290, "A nervous smile", "For the steward", "49–52",
    "Adria needs to appear ill at ease in the clothes the palace sent her. Anxiety comes easily enough.",
    { size: 24 });
  link("outline", "wine", "What he holds", red, "49", "Wine is her guess about the object.", { line: "dashed" });
  link("dismissed", "smile", "The important gaze", red, "49–52", "The gaze she must manage is Morani’s.");
  echo("again", "servant", 807, "A second look", "He is still there.", red,
    sceneRef("the departing guards and Morani’s knock",
      "After speaking to the count’s chief steward, Adria can still make out the servant. The two guards have gone back down the main flight.", [4]),
    "Visible again", "The second glimpse confirms her first. There is still no indication that she recognizes him.");
  rule([[55, 873], [1345, 873]], 1.3);
  spec.push({ mark: "key", at: [411, 903], columns: 2, width: 312, size: 18, items: [
    { text: "What each reports", line: "solid", arrow: true }, { text: "What each guesses", line: "dashed", arrow: true },
  ] });
  return {
    ...work, sources: evidence, id: companion + "-stairs", name: "A servant in shadow",
    note: "Read across each glance, then follow the heavy arrow down from Danio’s guess. Adria sees an outline. She thinks of a servant who has no bearing on her plans. The drink is a guess. Only Danio identifies the other person. The publisher’s synopsis supplies the names. The longer preview explains where he first heard hers and confirms her second glimpse before Morani knocks.",
    geography: { chart: "diagram", archetype: "board", cartouche: [221, 95], subtitle: "Chapter I · The fourth errand", spec },
    books: book([], evidence),
  };
}

function write(dir, { anchors, ...sheet }) {
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit checks numeric positions. Write shared names once it has
    // measured them, retaining the link between place and illustration.
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors });
    const names = new Map(Object.entries(anchors).map(([key, point]) => [point, key]));
    for (const layer of [sheet.places.settlements, sheet.places.details]) {
      for (const stop of Object.values(layer)) stop.at = names.get(stop.at);
    }
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  console.log(sheet.id, weigh(spec).bytes, "bytes");
}
for (const produce of [land, timeline, kin, stairsBoard]) {
  const sheet = produce();
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id) {
    write(process.argv[2] || path.join("data", sheet.id), sheet);
  }
}
