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
// The Russian text is a chapter witness. Keep the transcription unlinked.
// The drawing kit validates the web references separately from this book citation.
const names = "https://brightweavings.com/danica-and-leonora/";
const editions = [...sources, "Guy Gavriel Kay, Блеск минувших дней (A Brightness Long Ago), trans. N. Kh. Ibragimova, AST, 2021, ISBN 978-5-17-135648-4, Chapters I–XVII", names];
const chapter = (number, episode, note, extra = []) => ({
  locator: "Chapter " + number + " · " + episode, note, refs: [7, ...extra],
});
const book = (routes = [], refs = editions) => [{
  title, sources: refs, routes,
  limits: refs === editions
    ? "The numbered units include the heading and dividers in Penguin’s Chapter I excerpt. The longer English preview reaches the school garden. Later episodes follow a transcription of N. Kh. Ibragimova’s Russian translation, checked against the overlapping opening and English map and cast. Chapter references identify scenes in that translation. Kay’s account of Danica and Leonora gives the English form of the name translated as Элеонора."
    : "Chapter I and the book’s front matter. Units count the heading and dividers in Penguin’s 52-unit excerpt. Named scenes follow the longer Penguin preview on Everand through Danio’s account of the school garden and the false name. The preview breaks off before we learn how Adria gets down.",
}];
const cite = (units, note) => ({
  locator: "Chapter I · " + (/^\d+$/.test(units) ? "unit " : "units ") + units,
  refs: [0], note,
});
const sceneRef = (episode, note, extra = []) => ({
  locator: "Chapter I · " + episode, note, refs: [1, ...extra],
});
const route = (name, note, visits, time = "Chapter I") => ({
  name, time, note, stops: visits.map(v => v.place), visits,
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

// Sealed letters between the cities are emblems of patronage. They
// do not supply a road or a compass bearing.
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

// The two views in the west have their own scales. The river in the
// commanders’ field and the river on Adria’s ride need not be the same.
function fieldAndRide() {
  const tree = (x, y, size = 1) => place(group(
    line([[0, 0], [-1, -7], [2, -14]], 1.6),
    shape(ring(-2, -11, 6, 5, 8), "interior", "#73794d"),
    shape(ring(2, -13, 5, 4, 8), "interior", "#9b995b"),
  ), x, y, { scale: size });
  const dome = group(
    shape(box(41, 132, 23, 19), "masonry", "#e5c291"),
    shape([...arc(52.5, 132, 11.5, 11.5, 180, 360, 8), [41, 132]], "roof", "#996950"),
    arch(49, 140, 7, 11, { tint: "#77523f" }),
  );
  return group(
    shape(box(24, 77, 112, 132), "interior", "#efdfbc"),
    shape([[27, 173], [51, 165], [73, 169], [100, 162], [133, 165], [133, 171], [101, 169],
      [71, 176], [51, 172], [27, 180]], "glass", "#84afb1"),
    times(6, i => tree(78 + i * 9, 126 + i % 2 * 3, .76)), dome, tree(113, 192, 1.1),
    line([[122, 195], [108, 195], [86, 192], [76, 187], [70, 178], [72, 166], [83, 157], [93, 155]], 1),
    shape(box(24, 351, 132, 137), "interior", "#eee1c1"),
    shape([[28, 395], [61, 385], [94, 389], [124, 385], [152, 393], [152, 399],
      [123, 392], [92, 396], [63, 392], [28, 400]], "glass", "#84afb1"),
    house(54, 441, { scale: .83, chimney: false }), line([[35, 442], [76, 442]], .9),
    times(4, i => tree(77 + i * 9, 417 - i % 2 * 4, .83)),
    shape(box(105, 432, 45, 21), "masonry", "#c9ac82"),
    arch(122, 439, 11, 14, { tint: "#44342e" }), tree(115, 454, .7), tree(139, 454, .73),
  );
}

// Trace the eastern leaf in its own frame. The printed road from
// Megarium continues east to Sarantium. A branch runs to Dubrava.
function easternShore() {
  const ridge = (x, y) => group(
    shape([[x - 8, y], [x, y - 12], [x + 10, y + 2], [x + 2, y - 1]], "masonry", "#b99363"),
    line([[x, y - 11], [x - 1, y - 6], [x + 3, y - 1]], .7),
  );
  return group(
    shape(box(176, 551, 346, 137), "glass", "#bad0bf"),
    shape([[202, 551], [522, 551], [522, 578], [510, 575], [496, 580], [479, 586],
      [466, 600], [463, 614], [454, 622], [453, 641], [438, 657], [411, 673],
      [394, 674], [378, 680], [342, 678], [315, 685], [290, 682], [270, 674], [266, 658],
      [252, 648], [249, 631], [241, 612], [231, 591], [213, 577]], "interior", "#e6cc9d"),
    [[228, 574], [240, 583], [250, 594], [257, 605], [269, 615], [288, 663]].map(p => ridge(...p)),
    line([[267, 627], [297, 621], [353, 616], [401, 606], [447, 593], [474, 581]], 1),
    line([[267, 649], [322, 641], [362, 633], [386, 624], [401, 606]], .9),
  );
}

function land() {
  const anchors = {
    seressa: [360, 155], avegna: [273, 373], mylasia: [370, 421], stairs: [961, 339],
    macera: [164, 98], firenta: [176, 299], rhodias: [302, 529], remigio: [377, 491], acorsi: [326, 337],
    bischio: [183, 372], varena: [247, 263], rosso: [331, 396], dondi: [180, 322],
    inn: [184, 347], fork: [225, 324], low: [127, 449], olives: [94, 412], healer: [54, 442],
    tree: [113, 190], river: [87, 192], ford: [71, 173], field: [93, 148], sanctuary: [53, 148],
    megarium: [267, 627], dubrava: [267, 649], sarantium: [474, 581], village: [404, 654],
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
  // Paths belong to one frame. Never draw a trail between insets.
  const sea = new Map([
    ["Seressa/Mylasia", [[386, 169], [391, 230], [400, 274], [404, 317], [395, 394]]],
    ["Mylasia/Remigio", [[397, 432], [409, 453], [411, 480]]],
  ]);
  const paths = new Map([
    ["Low gate/Olive grove", [[127, 415], [124, 402], [102, 402]]],
    ["Lone tree/River road", [[108, 195], [99, 193]]],
    ["River road/Ford", [[76, 187], [70, 178]]],
    ["Ford/Field", [[72, 166], [83, 157], [93, 155]]],
    ["Field/Sanctuary", [[78, 146], [66, 148]]],
    ["South road/Dondi", [[213, 327], [198, 326]]],
    ["Megarium/Sarantium", [[297, 621], [353, 616], [401, 606], [447, 593]]],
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
  const read = (id, name, note, rows, time) => {
    const stops = rows.map(([key, place, label, loc, why, transition, event, extra = []], i) => {
      const ref = Array.isArray(loc) ? chapter(...loc, why, extra) :
        /^\d/.test(loc) ? cite(loc, why) : sceneRef(loc, why, extra);
      if (i) {
        const from = rows[i - 1][1], leg = from + "/" + place;
        // Folco considers Remigio in Chapter I. Danio sails there in XIV.
        // A break takes priority over any physical path with the same endpoints.
        const via = transition ? undefined : paths.get(leg) || sea.get(leg);
        const prior = passages.find(p => p.from === from && p.to === place);
        if (prior?.via && via) {
          if (prior.names && !prior.names.includes(name)) prior.names.push(name);
        } else if (!prior || transition || via) {
          if (!via && !transition) throw Error(from + " → " + place + " needs evidence for a cut");
          passages.push({ from, to: place, directed: true, ...((prior || Array.isArray(loc)) && { names: [name] }),
            ...(via ? { via, mode: sea.has(leg) ? "sea" : "land" } : { break: ref.locator + " · " + transition }) });
        }
      }
      return { id: id + "/" + key, place, label, ...ref, ...(event && { links: [timeline(label, event)] }) };
    });
    journeys.push(route(name, note, stops, time));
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
  read("escape", "How Danio finds her",
    "The rope diverts Morani. The blood gives Danio a way to follow. Switch to the small night scene at the low gate.", [
      ["recital", "Morani’s post", "A poem and a cry", ["I", "the chest by the wall"], "The steward listens to Danio read while sounds of the struggle carry through the wall.", null, "poem"],
      ["silence", "Count’s door", "Two calls unanswered", ["I", "Morani opens the door"], "When the count fails to answer the steward on his second attempt, the two men go in together.", null, "answer"],
      ["decoy", "Shutters", "Guards in the square", ["I", "Morani at the open window"], "Morani believes the killer is below them and shouts to the guards. The unseen exit is in the other direction.", "The view moves inside the count’s room.", "alarm"],
      ["floor", "Inner door", "Blood on the floor", ["I", "three drops near the door"], "Danio wipes away the drops while Morani is turned away. More traces through the next rooms mark where the wounded woman went.", "Danio goes back past the body to the inner door.", "trail"],
      ["panel", "Lion panel", "A wall by the fire", ["I", "what Danio learned in Avegna"], "At the end of the trail he draws on his explorations of the palace where he went to school. A bare wall need not be a dead end.", "Follow the blood through the second room to the wall in the third."],
      ["meeting", "Hidden stair", "Another lamp", ["I", "the landing one level down"], "His own lamp shows Adria sitting beside hers, now dark. She remembers seeing him. He gets her to put away the dagger and helps her to stand.", null, "reply"],
      ["exit", "Low gate", "A stranger at her side", ["II", "Coppo remembers the exit"], "Coppo has been told to expect one person at the little gate screened by hawthorn. Then he sees why the other person is there.", "Coppo’s recollection completes the descent begun at the end of Chapter I.", "gate"],
      ["pause", "Olive grove", "A dangerous halt", ["II", "Coppo checks her leg"], "After they turn north and then west along a river, Adria nearly falls out of the saddle. Even in the dark Coppo can tell how much blood she has lost.", null, "grove"],
      ["help", "Jelena’s house", "Off the main roads", ["II", "the woman in the village"], "Leone knows of a healer on the way. The riders avoid easy roads in daylight, fearing discovery. Jelena suspects that the patient and her three companions are hiding their names.", "Only the direction of the first ride and the proximity to Mylasia are known.", "treatment"],
    ], "Chapters I–II");
  read("return", "A way back into the palace",
    "Danio wants to help the steward. On a later night he uses his knowledge of the palace to avenge him.", [
      ["hooves", "Low gate", "The horses fade", ["IV", "after the riders leave"], "Adria has offered him a place with the riders. Danio stays. He remembers leaving his lamp on the lowest step.", null, "back"],
      ["turn", "Hidden stair", "One level up", ["IV", "the panel into the dining room"], "The way back is shorter. He leaves the hidden passage at the level of the servants’ quarters and crosses an empty common dining room.", "Return to the cutaway. The same stair serves an intermediate landing."],
      ["room", "Back stair", "Two left turns", ["IV", "the shared sleeping room"], "Two left turns bring him to his own quarters. Soon he is on the stair where he fetched the wine, among frightened people going both ways.", "The common room and the sleeping room lie outside the cutaway."],
      ["count", "Count’s door", "A crowd outside", ["IV", "Danio returns as if summoned"], "He makes his way through the people on the landing. Morani is inside the room with the chancellor and the merchant party.", "The crowd at the top of the flight separates Danio from the door."],
      ["sword", "Carpet", "A sword drawn", ["IV", "the argument with Opicino Valeri"], "In the room where the count died, the merchant threatens Morani. Danio intervenes with his dagger.", "A cut from the threshold to the chamber. The exact position of the quarrel is unknown.", "merchant"],
      ["crowd", "City square", "Looking down", ["IV", "the crowd two days later"], "Danio watches the steward die from an upper palace window. He gives no location for that window within the palace.", "The scene moves from the chamber to the square as seen from above.", "crowd"],
      ["revenge", "Hidden stair", "A horse waiting", ["IV", "the escape after killing Novarro"], "Six months later he uses the hidden stair again, this time to leave the palace after avenging the steward.", "The chancellor dies in bed. His room is not identified with Uberto’s.", "novarro"],
      ["horse", "Low gate", "A prepared departure", ["IV", "the door he used with Adria"], "Danio lets himself out at the foot of the stairs. This escape has been planned down to the horse outside.", "The familiar door joins the palace cutaway to the night scene."],
    ], "Chapter IV");
  read("spring", "The road to the race",
    "A detour on the way home leads to a contest for a horse, an offer of employment and a second meeting with Adria.", [
      ["away", "Mylasia", "A stolen stake", ["V", "the departure under both moons"], "Danio buys a horse with money taken when the palace was looted. Instead of making straight for home, he heads for the spring race.", null, "detour"],
      ["race", "Lone tree", "The race uphill", ["V", "the wager with Collucio"], "Danio catches up with Teobaldo’s party. A soldier wants his horse. The contest takes them around a pine at the top of a hill and back to the road.", "The upper inset groups places identified together on the return in Chapter XV.", "challenge"],
      ["cleric", "River road", "An obstacle in yellow", ["IV", "Nardo’s challenge"], "The cleric stands in the way. Danio points out that the road is wide enough for the riders to pass on either side. Teobaldo gives him one column.", "Chapter IV tells this episode before Chapter V explains how Danio joined the party.", "road"],
      ["blessing", "Bischio", "A rider in the sanctuary", ["VI", "the horse brought for a blessing"], "The day before the race Danio goes to pray. He recognizes the rider and faces another decision about whether to speak.", "The party meets Folco and Antenami where roads join before reaching the city.", "blessing"],
      ["inn", "Roadside inn", "Out by the north road", ["VIII", "Danio follows the rider"], "After finishing behind a riderless horse, Adria slips out by a balcony. Danio follows her out of the city and finds the inn where she has a room.", "The inn is north of Bischio. Its distance and the bends in the road are uncertain.", "knock"],
      ["refusal", "Bischio", "A tutor’s answer", ["IX", "the late return to Teobaldo"], "Back at his lodgings, Danio declines to teach the two younger boys in Remigio. In the morning he leaves alone.", "Danio returns after Jelena comes to the wounded Antenami.", "teacher"],
      ["teacher", "Avegna", "The visit homeward", ["X", "Guarino’s advice about the election"], "Danio tells Guarino about Morani and his family. He keeps Adria’s part in both Mylasia and Bischio to himself.", "The stop at school comes out in retrospect."],
      ["shop", "Seressa", "Knocking through", ["X", "the booksellers expand"], "He buys a half share from Alviso. The cousins break through the wall to the neighbouring shop. Danio keeps some of its stock to sell with the books.", "The school visit precedes his arrival home.", "books"],
    ], "Chapters IV–X");
  read("remedy", "Where Jelena can practise",
    "The towns mark stages or the nearest named centres. Jelena’s practice often lies beyond their walls. No city is assigned to her landing in Sauradia.", [
      ["property", "Varena", "The family house", ["II", "the house on the Varena road"], "Money from her father lets Jelena leave the farm and orchard to her brothers. She remembers the old mosaics and the walks with her grandfather."],
      ["first", "Avegna", "Beyond the walls", ["II", "an early home near Avegna"], "She first lives near Avegna, wary of the clergy in Firenta. The account locates her in the vicinity without naming a village.", "Jelena looks back over the places where she has lived."],
      ["acorsi", "Acorsi", "Two years nearby", ["II", "the neighbourhood of Acorsi"], "Her next home lies near Folco’s city. The difference between his military reputation and the local treatment of religious belief matters to her.", "The account gives a length of stay without a road."],
      ["south", "Remigio", "A patient other doctors fear", ["II", "the settlement near Remigio"], "She goes south for a woman she loves and cannot save. She later treats a cleric wounded by Teobaldo, despite the danger of offending him.", "Her patients live outside the city."],
      ["village", "Jelena’s house", "A house left vacant", ["II", "leaving the pilgrims"], "She goes north with pilgrims, leaves them early and settles in a village near Mylasia. The arrival of a wounded rider brings both commanders to her door.", "The night scene shows the house schematically.", "intruder"],
      ["arrows", "Roadside inn", "Two arrows", ["IX", "the inn near Bischio"], "Jelena is now practising near the city of the race. When Arimanno’s men shoot Antenami at Adria’s door, Folco sends for her.", "The search for a healer in Chapter VIII reveals her move.", "patient"],
      ["letters", "Dondi", "Inside the walls", ["XI", "the letters sent with the moneylender"], "Jelena appeals to her two former patients. The orders governing the soldiers approaching her town interest Antenami for personal reasons.", "A year separates the shooting from the campaign.", "appeal"],
      ["shelter", "Firenta", "Two months", ["XVI", "the house Antenami rents"], "A town she once avoided offers a temporary refuge. When she is ready to leave, Antenami provides an escort for the dangerous roads.", "The army has turned back. Unpaid mercenaries remain a risk."],
      ["mosaic", "Varena", "The room with the birds", ["XVI", "the return to the family house"], "For two years she works from the room with the mosaic birds. Then she leaves for the coast and crosses the sea.", "The escort takes her back to her family."],
      ["east", "Sauradian village", "Beyond a sanctuary", ["XVI", "the dog and the invitation"], "Jelena considers work in Dubrava but chooses the inland road. A woman offers soup in the village where she will stay for the rest of her life.", "The eastern inset marks the village by an emblem. The port and precise village are unnamed.", "crossing"],
    ], "Chapters II–XVI");
  read("embassy", "Along the coast for Seressa",
    "The ship travels from harbour to harbour. At Remigio the money travelling south matters more than the dues Danio is to collect.", [
      ["council", "Seressa", "A new officer", ["X", "Ricci’s interview and the departure"], "Danio sails with Brunetto, the guard who was with him when the archer on the roof missed. His commission covers the annual payment owed by Remigio.", null, "envoy"],
      ["anchor", "Mylasia", "One night at anchor", ["XIV", "the harbour under the white moon"], "Their ship enters harbour at night for safety. From the bay Danio sees the palace lights. Another official will collect the payment from this city."],
      ["harbour", "Remigio", "The dome above the sea", ["XIV", "the landfall with an east wind"], "They see the sanctuary dome before the audience. Gherardo examines the financial papers. Teobaldo insists that Danio accompany him west.", null, "finance"],
      ["tree", "Lone tree", "A landmark from last spring", ["XV", "the hill on the road west"], "The tree he rode around for his horse helps Danio recognize the ground on which Teobaldo has chosen to meet Folco.", "Return to the upper inset. The text gives a direction west, without naming intervening towns."],
      ["river", "River road", "The bank", ["XV", "the scout returns"], "The river runs on the right as they ride. Beyond the low fields the land rises towards the wood. A scout reports Folco ahead."],
      ["ford", "Ford", "The guns stay behind", ["XV", "the crossing west of the religious house"], "After riding a little farther west they ford the narrow river. The artillery stays back. The drawing follows Danio’s crossing without assigning every unit to a bank.", null, "ford"],
      ["meeting", "Field", "Two small parties", ["XV", "the meeting near the river"], "The armies wait. Teobaldo makes Danio’s role plain to Folco. Neither the money nor the identity of those supplying it surprises his adversary.", null, "meeting"],
      ["bells", "Sanctuary", "After the bells", ["XV", "prayer and the two deaths"], "The commanders pray for the fallen city and for Trussio. Outside the sanctuary Aldo kills Teobaldo and Folco kills Aldo.", null, "dagger"],
      ["widow", "Remigio", "Before the army", ["XVII", "the second audience"], "Danio leaves Brunetto outside and rides into the city alone. He reaches the widow and her brother-in-law with Folco’s written guarantee ahead of the returning army.", "Folco provides horses. Danio’s route back is not traced town by town.", "protection"],
    ], "Chapters X, XIV–XVII");
  read("siege", "Two armies meant for Bischio",
    "Read the two commands separately. Folco has a debt to collect before he can turn west. The guns from Firenta approach from the north.", [
      ["contract", "Avegna", "A quarter in arrears", ["XII", "the brothers’ contract"], "The rulers of Avegna want their protection money from Rosso. Their preferred commander must soon move west under another contract.", null, "arrears"],
      ["bolt", "Rosso", "An archer’s life", ["XII", "the price of the shot from the wall"], "A bolt misses. Folco demands the archer as well as the payment. At his camp he learns of the fatal uprising in Macera.", "The city is southeast of Avegna. The contract gives no itinerary from the rulers’ court.", "wall"],
      ["force", "Field", "Troops between wood and river", ["XV", "after the short Rosso campaign"], "Aldo remembers the years beside his commander as they move west. When the two armies come in sight, their leaders arrange to meet.", "The upper inset shows the river encounter on its own scale."],
      ["guns", "Firenta", "Another command", ["XI", "Boriforte’s written orders"], "The artillery travels separately. The general’s instructions to avoid plundering the towns look reassuring to Antenami until he speaks to Boriforte.", "Return to the Sardi plans for their force coming south.", "orders"],
      ["fork", "South road", "The western turning", ["XIII", "the road to Dondi"], "Boriforte’s column reaches the fork after a difficult day moving the guns. A smaller road runs west to the nearby town.", "The fork marks the approach. Earlier bends are unknown."],
      ["gates", "Dondi", "The east gate", ["XIII", "Jelena is called to the gate"], "Antenami arrives ahead of the main force to negotiate. Dondi will provide gold and grain without letting the army in.", null, "terms"],
      ["bells", "Bischio", "Bells from the south", ["XVI", "Boriforte opens Folco’s message"], "South of Dondi the officers hear the bells from Bischio. Folco is withdrawing for the year. No assault follows.", "Bischio is heard from outside. The guns do not enter the city.", "withdrawal"],
    ], "Chapters XI–XVI");
  read("cleric", "From the road to the breach",
    "Nardo’s encounter with the father leads to a search for the son. The eastern inset follows the route on the book’s second map leaf.", [
      ["challenge", "River road", "The man with a basket", ["IV", "Nardo in the way of the riders"], "Teobaldo tells the cleric that his son may already be on the walls of Sarantium. Once the riders pass, Nardo thinks about what he himself might do.", null, "road"],
      ["leave", "Sanctuary", "Permission to go", ["IV", "the superior gives his blessing"], "The young cleric obtains his superior’s blessing to go east. Much later the news of his fate reaches this same house.", "The house is near the road. Chapter XV returns to the same neighbourhood."],
      ["free", "Mylasia", "A free passage", ["IV", "Nardo boards ship"], "As a member of the clergy he can take ship without paying a fare. He crosses the narrow sea.", "The inland approach to the port is omitted."],
      ["party", "Megarium", "An overland party", ["IV", "the crossing to the east"], "Nardo joins travellers going overland from Megarium. The book identifies the departure point on land without giving the precise place he disembarked.", "Change to the eastern inset. The line between scales would give a false sea crossing."],
      ["walls", "Sarantium", "The last morning", ["XV", "the defenders at the breach"], "Nardo has found Trussio. The two face the assault side by side. The picture follows the connection printed on the map. No intermediate halt is named.", null, "breach"],
    ], "Chapters IV and XV");
  read("dispatch", "Letters, messengers and news",
    "Follow what people learn at each destination. The house near Rhodias and the mission to Dubrava are plans at the moment they are reported.", [
      ["name", "Avegna", "A question for Guarino", ["VIII", "the winter letter recalled at the inn"], "Adria writes to the school to find the name of the young man who helped her out of Mylasia. Guarino supplies it."],
      ["reply", "Roadside inn", "The answer made known", ["VIII", "Adria greets Danio by name"], "He thought his name was still unknown to her. For the first time he hears it from the woman he recognized twice.", "Adria explains the correspondence at the inn after the race.", "knock"],
      ["home", "Macera", "A new courier", ["X", "the fourth letter in spring"], "Three letters for the bookseller have gone unanswered. Adria entrusts the fourth to her own servant. Her father’s men follow.", "The account moves forward to the spring after the race.", "letter"],
      ["bolt", "Seressa", "The duke’s men", ["X", "the doorway and the roof"], "The order for a book reaches Danio. A crossbow bolt hits his door frame as he is about to set out with the guard for his interview.", "The courier reaches Seressa ahead of the men sent after him.", "bolt"],
      ["orders", "Macera", "Ricci answers", ["XI", "the return of two guards"], "The men return maimed and with a letter for Arimanno. Adria now has cause to confront her father about the shooting in Seressa.", "The return journey of the duke’s men is reported in Macera.", "garden-talk"],
      ["plan", "Rhodias", "A house of the Daughters", ["XI", "the second order for a book"], "Adria names a religious house near Rhodias in a letter intended for Danio. She has chosen where to go.", "The letter identifies a future home. Adria never travels there."],
      ["alarm", "Macera", "An open gate", ["XI", "the palace roof at night"], "That night Adria sees torches and an open gate. Her warning saves the palace. She and two brothers die in the fighting.", "Return from the destination in the letter to the palace where she wrote it.", "loss"],
      ["report", "Rosso", "Two exhausted horses", ["XII", "the arrival in camp"], "Two men are waiting for Folco as he comes back from the walls. The loss of his niece reaches him in the midst of collecting Avegna’s money.", "This is where Folco hears the news. The messengers’ road is unknown."],
      ["envoy", "Remigio", "At a table with two lamps", ["XIV", "the news after the agreement"], "Teobaldo asks Danio to sit. Only now does the envoy learn what has happened to Adria in Macera.", "The report reaches Danio separately. He was already at sea when word reached Seressa.", "grief"],
      ["council", "Seressa", "A familiar choice", ["XVII", "the woman leaving by the side door"], "Twenty-five years later another woman refuses the life chosen for her. Danio, now a councillor, remembers Adria while waiting for the next visitor.", "The narration identifies the opening room as the council chamber.", "council"],
      ["mission", "Dubrava", "A destination across the sea", ["XVII", "the assignment Danio recalls"], "Leonora Valeri has accepted a mission to Dubrava. Danio knows her father. Her grandfather was the merchant he killed in Mylasia.", "The mission lies ahead. No landing is shown.", "mission", [8]],
    ], "Chapters VIII and X–XVII");
  const icon = (at, dy, major = false, minZoom = 1) => ({ at, offset: [0, dy], major, kind: "illustrated", minZoom });
  const cityStop = (at, dx, dy, major = true) => ({ at, offset: [dx, dy], major, kind: "city" });
  return {
    ...work, id: companion, name: "The fourth errand", anchors,
    note: "Follow Adria through the palace to the night ride. Return to the field at the lone tree a year after Danio’s race there. The letter emblems and framed scenes have separate scales. The two printed maps give relative positions. The sea passage, fork to Dondi and river scenes are schematic. The eastern village marks no precise location. Colours and furnishings are illustrative.",
    geography: { chart: "land", survey: true, climate: "none", cartouche: [961, 54], compass: [450, 121], panels: { x: [540] } },
    scene: group(
      shape(box(540, 0, 860, 960), "interior", "#f7ead0"),
      shape(box(0, 700, 540, 260), "interior", "#f7ead0"),
      shape(box(24, 497, 142, 191), "interior", "#eee1c1"),
      fieldAndRide(), easternShore(), house(...anchors.village, { scale: .52 }),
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
      roads: [
        { kind: "sealane", minZoom: 1, points: [seressa, ...sea.get("Seressa/Mylasia"), mylasia,
          ...sea.get("Mylasia/Remigio"), anchors.remigio] },
        { kind: "road", minZoom: 1, points: [[214, 300], [223, 312], anchors.fork, [231, 342]] },
        { kind: "track", minZoom: 1, points: [anchors.fork, ...paths.get("South road/Dondi"), anchors.dondi] },
      ],
      ridges: [[[64, 18], [121, 28], [172, 50], [230, 59], [283, 95], [308, 123]]],
      forests: [[[141, 76], [159, 69], [189, 81], [184, 106], [175, 112], [148, 109]]],
    },
    places: {
      settlements: {
        Seressa: cityStop(seressa, -16, 6), Avegna: cityStop(avegna, -15, 6), Mylasia: cityStop(mylasia, -15, 5),
        Macera: cityStop(anchors.macera, 0, 32), Acorsi: cityStop(anchors.acorsi, -15, 4),
        Firenta: cityStop(anchors.firenta, -10, 4, false), Rhodias: cityStop(anchors.rhodias, -12, 5),
        Bischio: cityStop(anchors.bischio, -9, 5), Dondi: cityStop(anchors.dondi, -9, 5, false),
        Varena: cityStop(anchors.varena, 11, 4, false), Rosso: cityStop(anchors.rosso, -9, 4, false),
        "Roadside inn": icon(anchors.inn, 6, false, 2.4), "South road": icon(anchors.fork, 10, false, 2.8),
        "Low gate": icon(anchors.low, -22, false, 2), "Olive grove": icon(anchors.olives, 16, false, 2.2),
        "Jelena’s house": icon(anchors.healer, 14, false, 2),
        "Lone tree": icon(anchors.tree, 14, false, 2), "River road": icon(anchors.river, 12, false, 3),
        Ford: icon(anchors.ford, -3, false, 1.8), Field: icon(anchors.field, 0, false, 1.8),
        Sanctuary: icon(anchors.sanctuary, 12, false, 2),
        Dubrava: cityStop(anchors.dubrava, -9, 4, false),
        Megarium: cityStop(anchors.megarium, -9, 4, false), Sarantium: cityStop(anchors.sarantium, -13, -7),
        "Sauradian village": icon(anchors.village, 14, false, 2),
        Remigio: cityStop(anchors.remigio, -15, 6), "Palace stairs": icon(stair, 47, true),
        "Great canal": icon(anchors.canal, 45), "School garden": icon(anchors.garden, 45),
        "City square": icon(anchors.square, 45), "Small gates": icon(anchors.gate, 34, false, 2.8),
        Farmhouse: icon(anchors.farm, 32), "Main stair": icon(anchors.main, 45), "Back stair": icon(anchors.back, 45),
        "Lower hall": icon(anchors.hall, 24, false, 1.7), "Morani’s post": icon(anchors.post, 25, false, 1.9),
        "Count’s door": icon(anchors.door, -22, false, 1.9), Carpet: icon(anchors.carpet, 50), Fireside: icon(anchors.hearth, 43),
        Shutters: icon(anchors.window, -69), "Inner door": icon(anchors.inner, 47), Bedposts: icon(anchors.bed, 77),
        "Lion panel": icon(anchors.lion, 87), "Table lamp": icon(anchors.lamp, 98), "Hidden stair": icon(anchors.secret, 57),
      },
      titles: {
        "Batiara": [196, 238, 0, 32, "polity"], "Seressini Sea": [469, 397, -78, 21, "sea"],
        "The ford": [80, 102, 0, 16, "plain"], "Night ride": [90, 378, 0, 16, "plain"],
        "Jelena’s house": [90, 474, 0, 15, "plain"], "Sauradia": [338, 594, 0, 20, "polity"],
        "Outside the walls": [95, 529, 0, 15, "plain"], "Two letters": [271, 752, 0, 24, "warning"],
        "Seressa": [95, 921, 0, 16, "plain"], "Avegna": [272, 921, 0, 16, "plain"], "Mylasia": [452, 921, 0, 16, "plain"],
        "Danio in shadow": [692, 128, 0, 19, "plain"], "Adria in torchlight": [1245, 128, 0, 19, "plain"],
        "He knows her": [761, 411, 0, 22, "warning"], "She sees a servant": [1161, 411, 0, 22, "warning"],
        "The count’s chamber": [966, 466, 0, 23, "warning"], "The rope is a decoy": [689, 649, 0, 16, "plain"],
        "The second room": [746, 700, 0, 22, "warning"], "The third room": [1149, 700, 0, 22, "warning"],
        "She goes back for the lamp.": [1149, 914, 0, 19, "plain"],
      },
      regions: { "The arrival": panel(540, 0, 1400, 438), "Two letters": panel(0, 700, 540, 960),
        "The ford": panel(24, 77, 136, 209), "Night ride": panel(24, 351, 156, 488),
        Sauradia: panel(176, 551, 522, 688), Batiara: panel(0, 0, 540, 700), "The escape": panel(540, 438, 1400, 960) },
    },
    books: book(journeys), passages,
  };
}

// These ranks order scenes. The farm and the court appointments belong
// to the same broad interval before the arrival, with no exact synchronism.
function timeline() {
  const events = [];
  const dates = {
    descent: "Autumn night", crowd: "Two days later", novarro: "Six months later",
    second: "Spring", suspicion: "A year passes", breach: "Weeks earlier", council: "Twenty-five years on",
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
      id, name, t, track, order, readingOrder: order, narrativeRole, date: dates[id],
      kind: ["death", "execution", "coppo", "merchant", "crowd", "child", "novarro", "loss", "dagger", "cousin", "breach"].includes(id) ? "death" : major ? "revelation" : "milestone",
      major, books: [title], ...ref,
    });
  };
  event("pause", "A pause at night", 87, "danio", cite("2–4",
    "An unnamed man has a moment to think back. The chapter gives neither the city of this room nor a year."), "prologue");
  event("death", "Uberto dies", 19, "court", cite("8",
    "Almost at once we know the count dies that autumn night. Before describing the arrival, Danio credits Morani with saving his life."));
  event("cleric", "The cleric writes", 1, "danio", cite("9–12",
    "In Seressa a cleric sees promise in the tailor’s son and writes to a man on the Council of Twelve."), "flashback");
  event("farewell", "A yellow bird", 2, "danio", cite("11–12",
    "The morning he leaves, Danio’s mother chases away a cat to save a bird. He can remember the embrace. Whether she cried after he left is beyond his sight."));
  event("school", "Seven years", 3, "danio", cite("13–17",
    "In Avegna the pupil becomes a helper. Stories from Sarantium reach the school. Danio learns both the uses of eloquence and the subjects his teachers avoid."));
  event("bust", "Guarino’s bust", 87, "danio", cite("13",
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
  event("execution", "Morani dies", 37, "court", cite("44–47",
    "The account jumps ahead to the public killing of the steward. Danio accepts blame. What a warning might have changed remains open."));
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
  event("account", "A debt remains", 87, "danio", sceneRef("the steward’s death charged to Danio",
    "The older speaker still counts the consequences of keeping silent against himself. The preview cuts off during his reflection."));

  // A scene can return to an earlier night or anticipate an outcome.
  // Preserve the order of the telling within each chapter.
  const scenes = (number, rows) => {
    for (const [id, name, t, track, episode, note, role, major, extra] of rows) {
      event(id, name, t, track, chapter(number, episode, note, extra), role, major);
    }
  };
  scenes("I", [
    ["poem", "A poem aloud", 18, "danio", "the chest by the wall",
      "Back with the wine, Danio recites to Morani. Sounds from the other side of the wall break into the reading. When Morani considers calling out, Danio argues for waiting."],
    ["answer", "Two calls", 24, "court", "silence behind the door",
      "The count usually answers the steward. Twice he fails to do so. Morani opens the door and Danio follows."],
    ["alarm", "The wrong way", 25, "court", "the open shutters",
      "The rope works. Morani directs the guards in the square to search for a woman among them. Danio has seen blood leading the other way."],
    ["trail", "Three drops", 26, "danio", "the trail to the third room",
      "Danio wipes away the blood and follows it through the inner rooms. Exploring the palace at school has taught him what to look for where the trail stops against a wall."],
    ["reply", "She remembers", 27, "adria", "the unlit lamp on the landing",
      "Danio finds her sitting with her lamp out. Adria tells him she saw him on the servants’ stair. He in turn can identify her and recall the visit to Avegna."],
    ["descent", "Down together", 28, "danio", "the first shared step",
      "She puts away the dagger. With his lamp in his left hand and his other arm around her waist, he steps down, taking her weight as she hops. Their joke about kissing recalls how dangerous that would be.", "main", true],
  ]);
  scenes("II", [
    ["practice", "A healer moves", 8, "jelena", "the house near Mylasia",
      "Jelena has given up her share of the family property near Varena. After treating a cleric whom others fear to help near Remigio, she moves north and settles outside Mylasia.", "flashback"],
    ["grove", "An olive grove", 30, "folco", "Coppo changes the dressing",
      "Adria almost slips off her mount. Coppo feels how much blood she is losing. Leone, who climbed the wall to fix the rope, knows of a healer on their route."],
    ["gate", "The low gate", 29, "adria", "Coppo remembers the man in the dark",
      "Coppo recalls Adria emerging from the bushes with an unexpected companion. She invites Danio to come too. He stays to try to help Morani.", "flashback"],
    ["ride", "North, then west", 29.5, "folco", "the path along the river",
      "Coppo lifts her onto a horse. Leone leads, Coppo keeps close and Gian brings up the rear. The turn west puts vineyards on their left."],
    ["treatment", "False names", 32, "jelena", "the wounded patient and her escort",
      "Jelena doubts the names the four arrivals give her. The ride has kept the wound bleeding. When Folco comes he identifies his niece."],
    ["intruder", "Another visitor", 33, "remigio", "the voice outside the sickroom",
      "Teobaldo announces that he may have killed the man who challenged him. Jelena is caught between two commanders under her own roof."],
  ]);
  scenes("III", [
    ["coppo", "Coppo on guard", 32.5, "folco", "the encounter at the gate",
      "The narrative returns outside. Coppo faces the lord of Remigio alone. By the time the soldiers carry him in, Jelena can do nothing for him.", "flashback"],
    ["standstill", "A check on Folco", 34, "remigio", "the bargain in Jelena’s house",
      "Teobaldo can expose Adria if Folco moves on Mylasia. Folco can make a spy in Caterina’s service sound like a threat to the Ripoli. Both see trouble ahead for Uberto’s son.", "main", true],
    ["burial", "No torches", 35, "adria", "the burial west of the house",
      "Supported by two men, Adria attends Coppo’s burial despite the risk to her leg. Folco leads the prayers and later leaves her in Jelena’s care with an escort for the return."],
  ]);
  scenes("IV", [
    ["back", "The empty hall", 29.5, "danio", "the lowest level of the palace",
      "The account goes back to the sound of departing horses. Danio returns by the secret way, comes out into the common dining room and goes to his sleeping quarters.", "recap"],
    ["merchant", "Valeri falls", 30, "court", "the sword raised against Morani",
      "Back in the count’s rooms, Danio stabs Opicino Valeri to protect the steward. The merchant’s son Erigio becomes head of the family."],
    ["child", "The count’s son", 36, "court", "the second morning",
      "Morani refuses to give up the boy. Novarro hands the nine-year-old heir to Erigio and his associates. The body is displayed so there can be no rallying round a surviving son."],
    ["crowd", "From the window", 37, "danio", "two days after Uberto’s death",
      "Danio watches the crowd kill Morani. What he called an execution was a killing in the square. Chapter IV also records the deaths of the steward’s wife and children.", "recap"],
    ["novarro", "The same stair", 39, "danio", "the chancellor’s last night",
      "Six months pass. Danio kills Novarro in bed and leaves by the same passage he used with Adria. A horse is waiting. This killing was planned."],
    ["leave", "Fit to travel?", 38, "jelena", "a week under Jelena’s roof",
      "Back near Mylasia, news of the violence prompts Jelena to let Adria leave. The healer also acknowledges how much the patient has come to occupy her thoughts.", "flashback"],
    ["road", "A living barrier", 42, "remigio", "the cleric with a basket",
      "Nardo blocks the road. Teobaldo tells him where his son is going. Danio suggests riding around the obstinate cleric and leads one of the two columns past him."],
    ["east", "Nardo goes east", 54, "east", "the passage from Mylasia",
      "The cleric sails from Mylasia, joins an overland party from Megarium and reaches Sarantium in autumn. The narrative already tells us he and Teobaldo’s son will die together."],
  ]);
  scenes("V", [
    ["detour", "A spring detour", 40, "danio", "the decision to see the race",
      "The telling rewinds past the meeting with Nardo. Before facing his teacher and going home, Danio wants to see the famous race in Bischio.", "flashback"],
    ["challenge", "Around the tree", 41, "danio", "the race uphill",
      "A quarrel on the road leads to a contest on horseback. Danio wins despite the other rider’s dagger. Teobaldo has seen what a tailor’s son can do in the saddle."],
    ["junction", "At the crossroads", 43, "folco", "the two companies approaching Bischio",
      "Antenami Sardi is travelling with Folco. The presence of Teobaldo’s party on the other road gives the banker’s younger son an unexpected part in a meeting of rivals."],
  ]);
  scenes("VI", [
    ["blessing", "Horse and rider", 44, "danio", "the sanctuary before the race",
      "Danio recognizes Adria again. This time he tells Teobaldo he has seen a woman riding for one of the districts. The school visit helps explain his certainty."],
    ["odds", "Two wagers", 45, "remigio", "the betting slips",
      "Teobaldo hopes to outdo Folco by backing the rider to win as well as to finish in the first three. Danio risks his own money on the less conspicuous result."],
  ]);
  scenes("VII", [
    ["dream", "Mina’s dream", 43, "race", "two evenings before the race",
      "A former rider urges her nephew Carderio to back the woman. Only after borrowing and betting does he realize that Mina said nothing about winning outright.", "flashback"],
    ["barrier", "A warning", 46, "race", "the two women at the barrier",
      "Men support Mina at the track. She calls out to the younger rider to avoid what happened to her when she competed."],
    ["turn", "Against the wall", 47, "race", "Carlo Serrana’s last manoeuvre",
      "The four-time winner means to pin his rival against the outside wall at a dangerous turn. He expects her to rein in."],
    ["kick", "Both boots", 48, "adria", "the raised saddle bow",
      "Adria throws away her club and turns sideways in the saddle. Holding on with both hands she kicks Serrana clear with both feet. His horse continues alone."],
    ["second", "First rider home", 49, "adria", "the last straight in Bischio",
      "Adria restrains her horse while appearing to urge it on. The riderless horse wins. Adria comes second and can avoid the scrutiny that would come with victory.", "main", true],
    ["ticket", "A green ticket", 49, "race", "Carderio reaches into his pocket",
      "He remembers a blue ticket for an outright win. He finds a green one paying on a place in the first three. Neither he nor the reader learns how."],
    ["vow", "For Leora", 50, "race", "the family at prayer",
      "Carderio promises his infant daughter to Jad if she lives. The unexpected winnings pay for care. The account looks ahead to her entry at ten and eventual leadership."],
  ]);
  scenes("VIII", [
    ["balcony", "Over the balcony", 50, "adria", "leaving the celebrations",
      "Adria slips down a wall. A cloak and sword help her leave in disguise. The room outside the city has been booked in Gian’s name."],
    ["knock", "A kiss recalled", 51, "danio", "the inn north of Bischio",
      "The knock is explained by a return to the street. Danio followed Adria out of the city. At her door he invokes their joke on the steps. She has learned his name from Guarino."],
    ["arrows", "Two arrows", 52, "adria", "the duke orders the shooting",
      "Antenami is outside Adria’s room when her father comes to take her home. Arimanno orders his men to shoot. His daughter tells him who the wounded man is."],
    ["fetch", "A familiar name", 52.5, "folco", "the innkeeper names a healer",
      "Folco sends the duke away. Hearing who has been treating people nearby, he sends Gian to bring Jelena to another casualty."],
  ]);
  scenes("IX", [
    ["pledge", "Adria intervenes", 52.6, "adria", "the proposal to spy in Remigio",
      "Danio will keep quiet about the archers but refuses to spy. Adria tells Folco that harm to Danio would make her tell the world who killed Uberto and for whom."],
    ["patient", "Antenami wakes", 53, "jelena", "the recovery at the inn",
      "Jelena treats the arrow wounds. Her patient asks her to marry him. They become lovers, but when he wakes to find only a note he resists following her."],
    ["teacher", "No tutor", 53, "danio", "the late meeting in the corridor",
      "Danio turns down a post teaching Teobaldo’s younger sons. By morning he is riding north alone with his winnings."],
    ["boast", "An older injury", -4, "folco", "the commanders’ inheritance",
      "A story about Folco’s grandfather and Teobaldo’s aunt lies behind the feud. The grandfather boasts. The woman’s husband kills her.", "flashback"],
    ["oath", "Vaneta’s oath", -3, "folco", "the visit over the wall",
      "Vaneta denies that Teobaldo assaulted her. Her father orders her to let the contrary story circulate. Folco hears her testimony too.", "flashback", true],
  ]);
  scenes("X", [
    ["suspicion", "A report to Ricci", 55, "court", "the acting duke at his desk",
      "A year has slipped by since the race. Ricci wants to know how a young citizen has returned with so much money and whether another power is paying him."],
    ["books", "Half the shop", 54, "danio", "the visit to Guarino and the return home",
      "Danio has indeed stopped at the school. In Seressa he buys half of Alviso’s business. They knock through to the neighbouring shop and keep selling spectacles as well as books.", "flashback"],
    ["letter", "The fourth letter", 56, "adria", "a messenger of her own",
      "After three letters go unanswered Adria changes couriers. Her request for a book gets through. So do the duke’s men who have followed the messenger."],
    ["bolt", "A flash on a roof", 57, "danio", "outside Danio’s house",
      "Palace guards are waiting to conduct him to Ricci. Danio sees a glint above, jumps aside and narrowly escapes the bolts. The guards catch the man on the roof."],
    ["envoy", "Council business", 58, "court", "the interview with Ricci",
      "The acting duke learns that both commanders have offered the bookseller a place. Danio leaves Seressa as an official charged with collecting the annual payment for Remigio’s port."],
  ]);
  scenes("XI", [
    ["appeal", "From Dondi", 58, "jelena", "two letters with the moneylender",
      "Threatened by Firenta’s army, Jelena sends word to Antenami and Adria. Antenami sees to the second letter’s onward journey to Macera."],
    ["orders", "The orders", 59, "court", "Piero’s papers",
      "Antenami reads Folco’s instructions against plundering the towns on the way. His father has reason to want their people left alive to pay taxes."],
    ["garden-talk", "Father and daughter", 60, "adria", "the garden at Macera",
      "Adria confronts Arimanno about his men in Seressa. If Danio is harmed she will reveal who shot the banker’s son. She also wants a letter carried to Folco on Jelena’s behalf."],
    ["roof", "Torches below", 61, "adria", "the roof of the Ripoli palace",
      "Moving lights converge on the palace. When the gates open at night Adria sounds the alarm. Some of the watch have been bought and the rest killed."],
    ["loss", "Adria dies", 62, "adria", "a sword on the stairs",
      "She takes up her sword and stops a rebel on the stairs. His blow mortally wounds her. Two brothers die in the fighting. A third survives to inherit Macera.", "main", true],
  ]);
  scenes("XII", [
    ["arrears", "An unpaid quarter", 60, "folco", "the Ricciardiano brothers hire Folco",
      "Rosso owes Avegna for protection. Folco has little time before he must turn west for the Sardi campaign. He tries to bring the city to terms from outside its walls."],
    ["wall", "The shot at Rosso", 63, "folco", "the bolt that misses",
      "A shot from the wall changes the price. Besides the money Folco demands the archer’s life. As he returns to camp two exhausted messengers bring news of Macera."],
  ]);
  scenes("XIII", [
    ["apparition", "By the graves", 63, "jelena", "the bench outside Dondi",
      "A woman at the abandoned sanctuary describes a young presence and supplies Adria’s name. Jelena accepts that her former patient is dead without yet knowing how."],
    ["terms", "Grain and gold", 64, "jelena", "Antenami’s report to Boriforte",
      "Antenami announces that Dondi will supply eight thousand in gold and twenty wagons of grain. The army can take the payment and move on with its guns intact."],
  ]);
  scenes("XIV", [
    ["married", "A second marriage", 63, "remigio", "the audience in Remigio",
      "Danio had sailed before news of the revolt reached Seressa. He now faces Ginevra beside Teobaldo as his wife. She recognizes the envoy from Bischio.", "recap"],
    ["finance", "Who pays?", 63.2, "danio", "the papers Brunetto carries",
      "Macera and Seressa are helping Bischio hire Teobaldo. He makes it a condition that Danio ride west with him so Folco can see who is financing his opponent."],
    ["grief", "A private loss", 63.4, "danio", "the revolt reported to the envoy",
      "Danio learns what happened in Macera. He writes down official business but reserves his grief for himself. Work will sustain him again when he loses his first wife."],
    ["flood", "The sluice", -1, "remigio", "the commanders’ earlier battle",
      "Folco remembers the morning his camp became a lake. Teobaldo opened an irrigation sluice and moved his men to higher ground in the night.", "flashback", true],
    ["reserve", "Aldo in the trees", -0.5, "folco", "the answer from the wood",
      "Acting on a fear he could not explain, Folco sent Aldo and a force out by night. Their arrows and infantry now check the attack on the flooded camp.", "flashback"],
  ]);
  scenes("XV", [
    ["threat", "At the quay", 64, "remigio", "Ginevra’s warning recalled",
      "On the westward march Danio recalls Ginevra’s threat. If Teobaldo dies on this campaign she will have Danio killed. To her, he represents Seressa.", "flashback"],
    ["ford", "Across the river", 65, "danio", "the field by the religious house",
      "The army leaves the artillery behind to ford the river. Danio recognizes the neighbourhood of the confrontation with Nardo the year before."],
    ["meeting", "The challenge", 66, "remigio", "the two small parties meet",
      "Folco is unsurprised by the identity of Bischio’s backers. Talk shifts from pay to Vaneta. The commanders are ready to fight one another."],
    ["bells", "The bells", 67, "east", "three clerics in the field",
      "Two clerics ring heavy bells as they walk. The third gives the news that Sarantium has fallen. The commanders kneel. Teobaldo asks Folco to pray with him for his son.", "main", true],
    ["last-ship", "A letter at night", 59, "east", "the message from the last ship",
      "The young cleric from this house wrote on the eve of the assault. The wall was breached. The emperor and the Eastern Patriarch had stayed with the defenders.", "flashback"],
    ["condition", "One admission", 68, "remigio", "outside after the prayers",
      "Teobaldo will go home if Folco will acknowledge before the elder cleric what their families have done to Vaneta’s name."],
    ["dagger", "Aldo throws", 69, "remigio", "the dagger across the courtyard",
      "Aldo cries out that Teobaldo ruined Vaneta. Danio reaches from the wrong side of Folco. The blade strikes Teobaldo in the eye and kills him."],
    ["cousin", "Folco strikes", 70, "folco", "the second death at the sanctuary",
      "Folco kills his own cousin for killing his rival. The dead commander of Remigio thinks of the little boys left undefended."],
    ["breach", "At the breach", 59.5, "east", "the last morning of Sarantium",
      "Weeks earlier, Nardo and Trussio faced the assault together. Their last exchange as lovers gives a private ending to the deaths reported on the road in Chapter IV.", "flashback", true],
  ]);
  scenes("XVI", [
    ["copies", "Signed copies", 71, "folco", "Folco dictates to the clerics",
      "Folco has the clerics make copies and asks for authentication. Danio receives two and requests two horses. He is going back to the woman who threatened him."],
    ["patriarch", "A port exposed", 72, "court", "the calculations in Rhodias",
      "Scarsone sees what he could gain by taking charge of the newly legitimate sons. A letter changes his plans. His efforts to unite the West after the fall come to little."],
    ["withdrawal", "The guns turn back", 71, "jelena", "the bells of Bischio carry north",
      "Antenami hears the bells with Boriforte and takes the news to Dondi. In the lull that follows, the two commanders’ armies return home."],
    ["crossing", "Across the sea", 76, "jelena", "the village beyond the domed sanctuary",
      "After Firenta and a return to Varena, Jelena crosses into Sauradia. A dog and an invitation to eat greet her in the village that becomes her home."],
  ]);
  scenes("XVII", [
    ["alone", "Alone at the gate", 72, "danio", "the approach to Remigio",
      "Danio leaves Brunetto outside. The city knows of Teobaldo’s death but the army with his body is still days away. A guard remembers Danio."],
    ["protection", "Folco’s promise", 73, "remigio", "the letter read aloud",
      "Gherardo reads by the window. Danio tells Ginevra that Folco admits the lie about Vaneta and promises to defend the widow, her children and Remigio as long as he lives.", "main", true],
    ["visitors", "Two visitors", 74, "danio", "the knocks after dark",
      "Ginevra wants his account of the deaths. Later Matteo Mercati asks him to sit for a portrait. That portrait never happens. Danio will see the artist’s image of Adria."],
    ["sons", "The sons rule", 85, "remigio", "the succession in both cities",
      "A son of Folco rules Acorsi and a son of Teobaldo rules Remigio. Their houses are at peace. The council has heard a marriage rumour but the match is still uncertain.", "epilogue"],
    ["funeral", "At Folco’s funeral", 81, "court", "Ricci takes Danio to Acorsi",
      "Before his second marriage Danio accompanies Ricci to Folco’s burial. He and Antenami talk about horses again. Ricci credits Antenami with the prosperity of Firenta.", "flashback"],
    ["seat", "A seat among Twelve", 83, "danio", "the councillor’s second marriage",
      "Ricci forgives a nobleman’s debt in return for a marriage alliance. Danio now has the standing the duke needs to arrange his election.", "flashback"],
    ["mission", "A Valeri chooses", 86, "court", "the woman at the side door",
      "Erigio’s daughter Leonora has chosen a mission to Dubrava over confinement. Ricci sent Danio to interview her, unaware that his councillor killed her grandfather.", "epilogue", false, [8]],
    ["council", "The council waits", 87, "danio", "the lamps in Seressa",
      "The pause at the start belongs to this room twenty-five years after the embassy. A young artist is late. Another woman who wants to choose her life has brought Adria back to mind.", "epilogue", true],
  ]);

  const tick = (t, label) => ({ t, label, major: true });
  const segment = (id, n, t0 = 0) => [{ id, t0, t1: n + 1, mode: "linear" }];
  const at = id => events.find(e => e.id === id).order - 0.5;
  const periods = [
    ["frame", "Night", "I", 0], ["school", "School", "I", at("cleric")],
    ["choice", "Job", "I", at("service")], ["arrival", "Stairs", "I", at("wine")],
    ["shift", "She", "I", at("outline")], ["interview", "Search", "I", at("alias")],
    ["door", "Uberto", "I", at("entry")], ["suite", "Exit", "I", at("rope")],
    ["flash", "Visit", "I", at("garden")], ["return", "Cost", "I", at("contrast")],
    ["escape", "Rescue", "I", at("poem")], ["house", "The rivals", "II–III", at("practice")],
    ["commune", "Heirs", "IV", at("back")], ["race", "The race", "V–VII", at("detour")],
    ["inn", "The inn", "VIII–IX", at("balcony")], ["letters", "Two cities", "X–XI", at("suspicion")],
    ["towns", "Two towns", "XII–XIII", at("arrears")], ["embassy", "The march", "XIV", at("married")],
    ["meeting", "The bells", "XV", at("threat")], ["after", "East", "XVI", at("copies")],
    ["present", "Memory", "XVII", at("alone")],
  ];
  const eras = periods.map(([id, label, dates, t0], i) => ({
    id, label, dates, t0, t1: periods[i + 1]?.[3] ?? events.length + 1,
  }));
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const follow = (name, note, ids, time = "Chapter I") => ({
    name, note, time, refs: [...new Set(ids.flatMap(id => byId[id].refs))],
    stops: ids.map(id => byId[id].name),
  });
  const link = (from, to, kind, label, ref) => ({ from, to, kind, label, books: [title], ...ref });
  return {
    ...work, id: companion + "-timeline", name: "Back to the stairs",
    note: "Read to the right. Height gives the sequence within the story. The first chapter slows down over one stair and one decision. The deepest returns later explain the commanders’ inherited quarrel and the earlier battle. The last scene finally locates the room in which the book began.",
    books: book([
      follow("Danio and Adria", "Read the two views of the arrival, continue through the attack, then find the earlier meeting that made recognition possible.", events.filter(e => e.order < at("practice")).map(e => e.id)),
      follow("An education put to use", "Follow the channel from home to service, including a visit that cuts short Danio’s chance to ride for Folco.",
        ["cleric", "farewell", "school", "garden", "song", "offer", "name", "guarino", "service", "bust"]),
      follow("The burden of silence", "Reassemble the events in the order Danio lived them. The older man still makes a charge against his younger self.",
        ["stories", "service", "wine", "recognition", "alias", "silence", "entry", "death", "execution", "account"]),
      follow("The borrowed name", "Three listeners hear different names. Danio hears both, Morani receives a false one, and the dying count hears Adria’s own.",
        ["name", "farm", "summons", "outline", "alias", "contrast", "entry", "declaration"]),
      follow("A retreat interrupted", "A wound turns a prepared exit into a sequence of painful reversals. The narrative interrupts the descent for a return to the school.",
        ["hunt", "wound", "wait", "declaration", "death", "rope", "dressing", "lion", "lamp", "steps"]),
      follow("The way out and back", "Retrace a crime scene in both directions. While the guards search below the rope Danio can follow a different trail through the inner rooms.",
        ["steps", "poem", "answer", "alarm", "trail", "reply", "descent", "gate", "back", "merchant", "child", "crowd", "novarro"], "Chapters I–IV"),
      follow("The price of second place", "Danio has seen two of Adria’s disguises. The professional rider, the shoemaker and the men collecting bets each have different reasons to care where she finishes.",
        ["detour", "challenge", "road", "junction", "blessing", "odds", "dream", "barrier", "turn", "kick", "second", "ticket", "vow", "balcony", "knock"], "Chapters IV–VIII"),
      follow("Jelena’s two patients", "One rider’s injury brings the two commanders to a healer’s door. Saving a second patient gives her someone to turn to when his family’s army approaches.",
        ["practice", "gate", "ride", "grove", "treatment", "intruder", "coppo", "standstill", "burial", "leave", "arrows", "fetch", "patient", "appeal", "orders", "apparition", "terms", "withdrawal", "crossing"], "Chapters II–XVI"),
      follow("The last letter from the east", "The man on the road and the man at the breach are the same cleric. Separate the last night of Sarantium from the morning its fate reaches the two armies.",
        ["road", "east", "last-ship", "breach", "ford", "meeting", "bells", "condition", "dagger", "cousin", "copies"], "Chapters IV and XV–XVI"),
      follow("The feud in family memory", "Reorder the attacks, an order of silence and the military rivalry. The letter to the widow finally gives Vaneta’s account public force.",
        ["boast", "oath", "flood", "reserve", "rivals", "standstill", "junction", "wall", "meeting", "bells", "condition", "dagger", "cousin", "protection", "sons"], "Chapters I–XVII"),
      follow("The bookseller and the Twelve", "The lesson in handling a dangerous secret precedes the change of profession. The same official who carries money to Teobaldo has to face his widow afterwards.",
        ["pledge", "teacher", "books", "letter", "bolt", "envoy", "married", "finance", "grief", "threat", "ford", "copies", "alone", "protection", "visitors", "funeral", "seat", "mission", "council"], "Chapters IX–XVII"),
    ]),
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Sequence in the novel", cartouche: [287, 36],
      chronology: {
        basis: "The telling separates the day of an event from the day its news arrives. The autumn killing precedes the spring race by half a year. A further year separates the race from the preparations for war.",
        uncertainty: "Heights rank scenes. A shared height can mark a broad interval. The revolt and military campaigns overlap only approximately. Sarantium falls weeks before the bells interrupt the challenge. The last audience and the council at night are twenty-five years apart.",
        travel: "The man who finds Adria on a landing returns by ship to the same coast as Seressa’s envoy. Look for the difference between Danio’s departure and his hearing of Adria’s death.",
        refs: [0, 1, 7],
      },
      warp: {
        mode: "narrative",
        readingScale: { unit: "passage", segments: segment("telling", events.length), xLeft: 160, xRight: 1368 },
        storyScale: { unit: "sequence", segments: segment("action", 87, -5), yTop: 118, yBottom: 862 },
        storyLabel: "Order of events",
        storyTicks: [tick(-3, "The feud"), tick(3, "School"), tick(8, "Mylasia"), tick(11, "The stairs"),
          tick(19, "Uberto dies"), tick(24, "Hidden stair"), tick(29, "Escape"), tick(34, "The rivals"),
          tick(39, "Spring"), tick(46, "The race"), tick(52, "The inn"), tick(56, "Next spring"),
          tick(62, "Macera"), tick(67, "The bells"), tick(73, "Remigio"), tick(81, "Acorsi"), tick(87, "Council")],
      },
      axis: { label: "Chapters in reading order", ticks: [tick(at("practice") / 2, "I"), ...eras.filter(e => e.dates !== "I").map(e => tick((e.t0 + e.t1) / 2, e.dates))] },
      eras, events,
      tracks: [
        { id: "danio", label: "Danio", kind: "personal", tint: "#215d72" },
        { id: "adria", label: "Adria", kind: "personal", tint: "#a33f2a" },
        { id: "court", label: "Courts", kind: "thread", tint: "#5c4d80" },
        { id: "folco", label: "Folco", kind: "faction", tint: "#567035" },
        { id: "remigio", label: "Remigio", kind: "faction", tint: "#8a4a66" },
        { id: "jelena", label: "Jelena", kind: "personal", tint: "#226e61" },
        { id: "race", label: "Bischio", kind: "thread", tint: "#84531d" },
        { id: "east", label: "Sarantium", kind: "thread", tint: "#414a73" },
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
        link("grove", "gate", "time-jump", "Before the ride", chapter("II", "Coppo looks back",
          "An emergency on the ride prompts the return to the palace exit, where the unexpected assistance of a stranger first alarmed Coppo.")),
        link("kick", "second", "causal", "Without a rider", chapter("VII", "the horse in front",
          "Serrana’s fall gives Adria room to turn. His horse stays ahead and makes it possible for her to finish ahead of every other rider without winning.")),
        link("arrows", "patient", "causal", "Another patient", chapter("IX", "Jelena at the inn",
          "The duke’s order puts the banker’s son in Jelena’s care. The family will later learn how much they owe her.")),
        link("appeal", "orders", "causal", "Dondi", chapter("XI", "the inquiry in Firenta",
          "Jelena’s warning sends Antenami to his father’s desk to find out what is planned for the towns on the army’s route.")),
        link("grief", "flood", "time-jump", "Earlier enemies", chapter("XIV", "Folco remembers his flooded camp",
          "The current march brings back a much earlier encounter with Teobaldo on the same ground.")),
        link("bells", "last-ship", "time-jump", "Before the fall", chapter("XV", "the cleric’s account of the last letter",
          "The news in the field sends the narrative back to a message written before the final assault. Nardo could foresee the outcome but could not report the fall.")),
        link("dagger", "cousin", "causal", "A second blade", chapter("XV", "Danio watches Folco turn",
          "Aldo has killed his commander’s rival. The next blow comes from the man he has served since youth.")),
        link("copies", "protection", "causal", "A letter delivered", chapter("XVII", "the audience before the widow",
          "The sealed text gives Danio a basis for speaking. He can report Folco’s guarantee but cannot make financial commitments for Seressa.")),
      ],
      annotations: [
        { at: [244, 248], width: 243, title: "The interrupted descent",
          text: "Adria stops on the stairs. The story travels back to school before Danio finds her. Only Coppo’s recollection shows us the two emerging together." },
        { at: [627, 186], width: 242, title: "A race with two results",
          text: "One horse beats Adria. No rider does. Watch where the shoemaker’s luck changes." },
        { at: [1179, 641], width: 178, title: "The interval at sea",
          text: "The bells report the fall of a city. Only afterwards do we stand beside Nardo and Trussio on its last morning." },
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
  node("alviso", 83, 175, "Alviso", "Bookseller", "home", cite("21–22",
    "Alviso opens a shop beside a canal. At the time of the fourth errand Danio can only imagine joining him."), { w: 96 });
  node("danio", 285, 317, "Danio Cerra", "On the back stair", "home", cite("39–47",
    "The tailor’s son knows the woman on sight. His later self still asks what he owes the steward for staying silent."),
    { ...focus, aliases: ["Guidanio Cerra", "Danino"], refs: [0, 2] });
  const small = { w: 128, h: 49 };
  node("first-wife", 100, 317, "First wife", "A happy match", null, chapter("XVII", "the councillor remembers his first household",
    "His first marriage was arranged. The laughter and companionship he remembers belong to this wife, who died in her second pregnancy."), small);
  node("daughter", 99, 411, "A daughter", "First marriage", "home", chapter("XVII", "the child who lived",
    "His first wife bore a daughter. The affection he describes between father and daughter still goes both ways on the night of the council."), small);
  node("child", 235, 411, "Second child", "First marriage", "home", chapter("XIV", "grief and the work of an envoy",
    "Hearing of Adria in Remigio takes the speaker ahead to another bereavement. His first wife died pregnant with their second child. He lost them both."), small);
  node("second-wife", 464, 317, "Second wife", "A noble family", null, chapter("XVII", "the debt Ricci forgives",
    "Her father owes the duke money. The match clears his debt and raises Danio’s standing sufficiently for election to the Twelve. There are no children of this marriage."), small);
  node("guarino", 154, 490, "Guarino", "Teacher in Avegna", null, cite("13–20",
    "Guarino wants his pupils to put their learning to use. A letter to an old friend opens the court to Danio."),
    { aliases: ["Guarino Peselli"], refs: [0, 3] });
  node("morani", 392, 490, "Morani di Rosso", "Chief steward", "rosso", cite("18–20, 34–38",
    "Morani takes the post outside the count’s door himself. He makes sure the young man in his charge will be away when a guest arrives."));
  node("children", 519, 575, "Morani’s children", "Sons and a daughter", "rosso", cite("44–47",
    "Danio thinks of the children as he recalls the execution. Chapter IV identifies sons and one daughter without giving their names."));
  node("uberto", 248, 575, "Count Uberto", "The Beast", null, listed("Mylasia",
    "His household includes the steward and a separate chancellor, Novarro. Danio singles out the steward as the one who takes responsibility at the door.", 0));
  node("boy", 390, 575, "The heir", "Nine years old", null, chapter("IV", "the body put on display",
    "Uberto’s son could give the chancellor a place as adviser to the next ruler. Instead the chancellor hands the boy over. The public display is meant to put an end to claims of a living heir."), { w: 98 });
  node("novarro", 91, 575, "Novarro", "Chancellor", null, listed("Mylasia",
    "The list identifies Novarro as the count’s chancellor. The duty at the private chambers belongs to Morani."), { w: 114 });

  node("corinna", 589, 175, "Corinna", "Adria’s mother", "plan", listed("Macera",
    "The duke’s wife is Adria’s mother. The story the couple at the farm are paid to tell about a dead mother belongs to a false identity.", 1));
  node("arimanno", 774, 175, "Arimanno Ripoli", "Duke of Macera", "plan", listed("Macera",
    "Danio connects the young woman he saw in the school garden to the duke through the name he heard there. Her father’s sister makes the second connection to Acorsi.", 1, 5));
  node("caterina", 973, 175, "Caterina Ripoli", "Arimanno’s sister", "plan", listed("Acorsi",
    "Caterina is Adria’s aunt. Her marriage to the lord of Acorsi explains why Danio can identify Folco as the girl’s uncle while naming a different house for her father.", 1));
  node("folco", 1185, 175, "Folco", "Lord of Acorsi", "acorsi", cite("50–52",
    "Folco offers Adria a dangerous task. She sees two reasons to trust him with her life. She is his niece and she is of use to him."),
    { ...focus, aliases: ["Folco Cino d’Acorsi"], refs: [0, 3] });
  node("ripoli-sons", 809, 317, "Ripoli brothers", "The third succeeds", "plan", chapter("XI", "the charge down the main stair",
    "Adria’s two elder brothers die in the fight for the courtyard. The youngest son survives a wound to the arm and eventually succeeds Arimanno. The card groups the three sons in that night’s fighting."), small);
  node("adria", 634, 317, "Adria Ripoli", "In torchlight", "plan", cite("49–52",
    "Folco’s niece sees a servant and gives him little thought. She needs to persuade Morani that her unease has an innocent cause."),
    { ...focus, refs: [0, 2] });
  node("predecessor", 1185, 70, "Folco’s father", "Died years earlier", "acorsi", sceneRef("the former pupil’s visit to Avegna",
    "Danio dates Folco’s rule in Acorsi from his father’s death some years before the visit. He gives no year for the succession."));
  node("vaneta", 1004, 317, "Vaneta", "Late sister", "acorsi", listed("Acorsi",
    "The list names Vaneta as Folco’s deceased sister. His niece through Caterina belongs to a different branch."));
  node("aldo", 1280, 317, "Aldo", "Second-in-command", "acorsi", listed("Acorsi",
    "Aldo is both a cousin and Folco’s deputy. Gian, Coppo Peralta and Leone also serve Folco. Only Coppo is named as the other companion at the school.", 1));

  node("wife", 730, 466, "Late wife", "Trussio’s mother", "remigio", listed("Remigio",
    "The list gives no personal name for Teobaldo’s late wife. It names their oldest son and distinguishes his mother from the mother of the younger boys."));
  node("teobaldo", 954, 466, "Teobaldo", "Lord of Remigio", "remigio", listed("Remigio",
    "Teobaldo Monticola is another mercenary commander. The position of his lands south of Mylasia explains why Adria can see a threat to him in her uncle’s plans.", 1, 6), { ...focus, aliases: ["Teobaldo Monticola di Remigio"] });
  node("ginevra", 1185, 466, "Ginevra della Valle", "Mother of two sons", null, listed("Remigio",
    "The cast identifies her as Monticola’s mistress. By Danio’s first embassy in Chapter XIV they are married. Her two young sons have the same father as Trussio.", 7));
  node("trussio", 866, 575, "Trussio", "Eldest son and heir", "remigio", listed("Remigio",
    "The cast gives his birth order. Chapter XV names him heir as the emperor greets him among the defenders of Sarantium.", 7), small);
  node("nardo", 692, 575, "Brother Nardo", "At the breach", null, chapter("XV", "the lovers at the wall",
    "Nardo finds Trussio after learning from Teobaldo that his son is in Sarantium. They spend the last night together and take their places for the defence at dawn."), { ...small, aliases: ["Nardo Sarzerola"] });
  node("sons", 1068, 575, "Two young sons", "Trussio’s half-brothers", "remigio", listed("Remigio",
    "Both boys are children of Ginevra and Teobaldo. Their names and individual ages are absent from this entry."));
  node("gherardo", 1280, 575, "Gherardo", "Chancellor", "remigio", listed("Remigio",
    "Teobaldo’s brother serves Remigio as chancellor. The second-in-command in the company is Gaetan from Ferrieres. The offices are distinct."));

  node("piero", 223, 730, "Piero Sardi", "Banker in Firenta", "sardi", listed("Firenta",
    "Firenta’s ruler wishes to engage Folco’s army again. The discussion of Sardi power in Avegna extends to the city where his nephew holds office.", 1));
  node("versano", 114, 856, "Versano", "Older son", "sardi", listed("Firenta",
    "The cast puts Versano first of Piero’s two named sons. Their father is the banker identified as ruler."));
  node("jelena", 453, 856, "Jelena", "Healer", null, chapter("IX", "Antenami wakes at the inn",
    "She treats the younger Sardi after the shooting, stays through his recovery and becomes his lover. He lets her leave. Her next appeal to him concerns an entire town."), small);
  node("antenami", 282, 856, "Antenami", "Younger son", "sardi", listed("Firenta",
    "Antenami is Piero’s younger son. Scarsone’s link to the ruling banker goes through a different generation of the family."));
  node("scarsone", 441, 730, "Scarsone Sardi", "High Patriarch", "sardi", listed("Rhodias",
    "Piero’s nephew holds the religious office in Rhodias. The cast gives the uncle directly and leaves the intervening parent unnamed.", 6));
  node("erizzio", 632, 730, "Erizzio", "Avegna", "avegna", listed("Avegna",
    "One of the two Ricciardiano brothers who rule together. It is on his behalf that Folco invites Guarino to dinner after the hunt.", 1));
  node("evardo", 632, 856, "Evardo", "Co-ruler", "avegna", listed("Avegna",
    "Folco names both brothers when explaining why he cannot stay for the pupils’ demonstrations. There is business to discuss before they hunt.", 1));
  node("opicino", 837, 712, "Opicino Valeri", "Merchant", "valeri", listed("Mylasia",
    "Opicino is a merchant. The Mylasia list places his eldest son beside him, just after the count’s officers."));
  node("erigio", 837, 795, "Erigio", "Eldest son", "valeri", listed("Mylasia",
    "His father is Opicino. The list supplies a birth position without naming the rest of the children."));
  node("leonora", 837, 877, "Leonora Valeri", "A mission abroad", "valeri", chapter("XVII", "the woman leaving the council chamber",
    "Erigio puts his daughter in a religious house after a scandal. The woman who leaves through the little door has chosen to take on the dangers of intelligence work for Seressa.", [8]), { aliases: ["Eleonora Valeri"] });
  node("carderio", 1055, 730, "Carderio", "Shoemaker", "sacchetti", listed("Bischio",
    "Carderio Sacchetti links three generations in Bischio. The race rider Carlo Serrana appears separately with no kinship stated."));
  node("mina", 1273, 730, "Mina Sacchetti", "His aunt", "sacchetti", listed("Bischio",
    "Mina is Carderio’s aunt. The list leaves open which side of the shoemaker’s family supplies that tie."));
  node("leora", 1055, 856, "Leora", "His daughter", "sacchetti", listed("Bischio",
    "Leora belongs one generation below the shoemaker. The listing makes Mina her great-aunt."));

  const union = (id, a, b, children, x, y, note, kind = "marriage") => unions.push({
    id, partners: [a, b], kind, at: [x, y], note, ...(children.length && { children, busY: y + 53 }),
  });
  union("macera", "corinna", "arimanno", ["adria", "ripoli-sons"], 681, 175,
    "Principal Characters · In Macera · Adria is their youngest daughter. Chapter XI follows the sons through the succession.");
  union("acorsi", "caterina", "folco", [], 1070, 175,
    "Principal Characters · In Acorsi · Caterina is Arimanno’s sister and Folco’s wife.");
  union("first", "wife", "teobaldo", ["trussio"], 834, 466,
    "Principal Characters · In Remigio · Trussio is the oldest son, born to the late wife.");
  union("second", "teobaldo", "ginevra", ["sons"], 1077, 466,
    "Principal Characters · In Remigio · A liaison at the opening. Chapter XIV confirms the marriage. Chapter XVI confirms the change of status for both boys.");
  union("cerra-first", "first-wife", "danio", ["daughter", "child"], 179, 317,
    "Chapters XIV and XVII · The first marriage brings a daughter and the loss of a second child with the mother.");
  union("cerra-second", "danio", "second-wife", [], 388, 317,
    "Chapter XVII · The second marriage brings access to the council. Danio later helps his wife’s father with money.");
  union("defenders", "nardo", "trussio", [], 780, 575,
    "Chapter XV · Nardo and Trussio exchange words of love as the defenders form up.", "liaison");
  union("healer", "antenami", "jelena", [], 371, 856,
    "Chapters IX and XVI · Jelena accepts Antenami as a lover but means to cross the sea. Their time together resumes briefly in Firenta.", "liaison");
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const tie = (from, to, kind, label, units, why, via) => {
    const locator = from === "predecessor" ? byId.predecessor.locator : units ? cite(units).locator : byId[to].locator;
    edges.push({ from, to, kind, label, pinLabel: true, note: locator + " · " + why, ...(via && { via }) });
  };
  tie("tailor", "danio", "parent", "Father", "9–12", "His father speaks to a patron about Danio.");
  tie("mother", "danio", "parent", "Mother", "11–12", "His mother embraces him before he leaves.");
  tie("alviso", "danio", "kin", "Cousin", "21–22", "His cousin’s shop suggests another career.", [[83, 242], [184, 242]]);
  tie("folco", "adria", "kin", "Uncle by marriage", "50–52", "His niece accepts the proposal of her own accord. In the garden flashback Danio supplies the link through Caterina.", [[1063, 241], [895, 241], [895, 362], [723, 362]]);
  tie("danio", "adria", "bond", "Recognizes her", "39–43, 49", "Adria gives the man across from her no name.", [[348, 271], [571, 271]]);
  tie("guarino", "danio", "bond", "Teaches him", "13–17", "Seven years with Guarino end with Danio helping younger pupils.", [[269, 465], [318, 444], [318, 379]]);
  tie("guarino", "morani", "bond", "Old friends", "18–20", "Guarino writes to Morani on Danio’s behalf.");
  tie("morani", "danio", "bond", "Offers a post", "18–20", "The steward answers Guarino’s letter with a place at court.");
  tie("morani", "children", "parent", "Father", "44–47", "Danio remembers the children when he weighs his silence.");
  tie("uberto", "morani", "bond", "Steward", "8, 34–36", "Morani personally undertakes the watch outside the count’s rooms.");
  tie("uberto", "boy", "parent", "Father", null, "The child is the count’s heir.");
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
  tie("erigio", "leonora", "parent", "Father", null, "His daughter leaves the religious house for Seressini service.");
  tie("carderio", "mina", "kin", "Aunt", null, "The relationship is given from Carderio’s perspective.");
  tie("carderio", "leora", "parent", "Father", null, "Leora is named as his daughter.");
  const text = (x, y, words, size = 17) => ({ text: words, at: [x, y], size, italic: true });
  const vignette = (name, units, note, ...marks) => ({ name, ...cite(units, note), marks });
  const outline = bird(74, 73, { scale: 3, tint: "#e0b636" }).structures[0].points;
  const vignettes = [
    vignette("A bird before goodbye", "11–12", "The bird his mother saves is yellow. Danio gives no species.",
      { path: "M" + [...outline, outline[0]].map(p => p.map(Math.round).join(" ")).join(" L"), fill: "#d2a737", stroke: "pen", weight: 1 }),
    vignette("Across the landing", "39–43, 49", "Only Danio can put a name to the figure opposite.",
      text(527, 251, "He knows her. She sees a servant.", 15)),
    vignette("Her own reasons", "50–52", "Adria accepts freely. The count’s cruelty matters to her.",
      text(583, 382, "Folco can ask. Adria chooses.")),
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
  const trace = (id, name, time, note, readings) => {
    const visits = readings.map(([key, person, label, number, episode, detail, extra]) => ({
      id: id + "/" + key, place: byId[person].name, label, ...chapter(number, episode, detail, extra),
    }));
    routes.push(route(name, note, visits, time));
  };
  trace("commune", "The succession that failed", "Chapters IV and XVII",
    "A merchant dies in the palace. His family gains a leader, the city loses an heir and an old debt returns in Seressa.", [
      ["sword", "opicino", "A sword in the chamber", "IV", "the argument over palace authority",
        "Opicino brings armed men into the count’s room. He advances on Morani with a sword. Danio kills him from behind."],
      ["head", "erigio", "Head of the house", "IV", "the instant Valeri falls",
        "Erigio becomes head of the family before he even knows of the death. The new head will shortly receive a living child from the palace."],
      ["bargain", "novarro", "An adviser changes sides", "IV", "the offer made to Morani",
        "The chancellor’s first move is to blame the merchant’s party. He then offers the new commune the child whose minority might have kept him in power."],
      ["refusal", "morani", "A refusal", "IV", "the promised escort",
        "Novarro has already told Erigio the steward will deliver the boy. Morani refuses even though he knows someone else will do it."],
      ["handed-over", "boy", "The second morning", "IV", "the display after the killing",
        "The chancellor gives the boy to Erigio and his associates. His mother remains in a religious house, judged unlikely to rally a party."],
      ["household", "children", "The cost to a family", "IV", "Danio recalls the children",
        "The crowd kills the steward. His sons, daughter and wife also die. Danio cannot settle whether Morani made the right choice for them."],
      ["retribution", "danio", "A name whispered", "IV", "the chancellor’s bedside",
        "Six months later Danio speaks Morani’s name as he kills Novarro. This time he arranged his escape in advance."],
      ["mission", "leonora", "A new choice", "XVII", "the interview at the religious house",
        "Erigio’s daughter Leonora accepts a mission to Dubrava. Ricci sent Danio to interview her without knowing that Danio had killed her grandfather.", [8]],
    ]);
  trace("allegation", "The story Vaneta could not tell", "Chapters IX, XV and XVII",
    "Damage to a woman’s name becomes a weapon in two generations. Compare her testimony with the letter read in Remigio.", [
      ["inheritance", "folco", "The earlier scandal", "IX", "the tale of the two young men",
        "Folco’s grandfather boasts of his liaison with Teobaldo’s aunt. Her husband kills her. The young commanders inherit the hostility."],
      ["visit", "teobaldo", "Over the wall", "IX", "the night visit",
        "Teobaldo climbs into the religious house and frightens Vaneta. She reports a long conversation and his apology when he leaves."],
      ["oath", "vaneta", "Her account", "IX", "the oath to father and brother",
        "Vaneta swears he never touched her. She keeps what they discussed to herself. The two men hearing her are in a position to stop the damaging story."],
      ["silence", "predecessor", "An order", "IX", "her father’s instructions",
        "The lord of Acorsi orders Vaneta never to contradict the assault story. Her silence will be read as shame or piety."],
      ["prayer", "aldo", "A private allegiance", "XV", "on the march from Rosso",
        "Aldo loved Vaneta. He prays aloud for her, hoping Folco will join him. A rumour that the cousins share a father goes unconfirmed."],
      ["demand", "teobaldo", "After the bells", "XV", "the condition for going home",
        "Teobaldo insists that Folco acknowledge the lie before the cleric. Aldo cries out in protest and throws the dagger that kills him."],
      ["answer", "folco", "The cousin’s death", "XV", "the two bodies outside the sanctuary",
        "Folco kills the kinsman who has just killed his rival. Danio has been standing on the wrong side of Folco to reach Aldo’s arm."],
      ["truth", "gherardo", "The written admission", "XVII", "the window in the audience chamber",
        "As Gherardo reads by the window, Danio gives the letter’s substance aloud. Folco affirms Vaneta’s account and admits what he and his father knew."],
    ]);
  trace("protection", "Who will protect Remigio?", "Chapters V, XIV–XVII",
    "A campaign for recognition within the household becomes a struggle to keep the city independent.", [
      ["carriage", "ginevra", "Riding in public", "V", "the carriage on the road to Bischio",
        "Ginevra would prefer a horse. The carriage makes the standing she wants as Teobaldo’s wife visible to others."],
      ["wedding", "teobaldo", "Together on the dais", "XIV", "Danio’s first official audience",
        "The marriage has become public. Ginevra greets the envoy first and gives her husband time to recognize the young man from Bischio."],
      ["heir", "trussio", "A son abroad", "XV", "the emperor greets the defenders",
        "Teobaldo’s heir has stayed in Sarantium. His father will have to judge from the fate of the city whether he is alive."],
      ["letter", "nardo", "A letter home", "XV", "the last ship before the assault",
        "The young cleric writes to the house he left in Batiara. His account of the breach reaches the men who have come there ready to fight one another."],
      ["minority", "sons", "Legitimate and very young", "XVI", "the succession discussed in Rhodias",
        "The marriage has secured the boys’ status. Their father and older half-brother are dead. Neither boy can yet provide military leadership."],
      ["port", "scarsone", "The value of the port", "XVI", "protection considered by the patriarch",
        "Scarsone sees an opportunity in offering protection to the widow and children. A letter from an unexpected quarter upsets his calculation."],
      ["promise", "folco", "A lifetime guarantee", "XVII", "the second undertaking in the letter",
        "Folco pledges his army against anyone threatening Remigio or the widow and children for as long as he lives. Other powers receive copies."],
      ["army", "gherardo", "Keeping the captains", "XVII", "Gherardo answers the widow",
        "The chancellor thinks the pledge may buy time to retain Gaetan and other officers through appointments and pay."],
      ["future", "sons", "One son rules", "XVII", "the council’s review of the two houses",
        "The older narrator says a son of each captain now rules. He gives no name here for Teobaldo’s successor. A match with Folco’s granddaughter is still gossip."],
    ]);
  trace("wager", "The shoemaker’s household", "Chapter VII",
    "The difference between winning the race and placing in it changes what Carderio can do for his sick child.", [
      ["dream", "mina", "Advice at the door", "VII", "the dream two evenings before the race",
        "Mina tells her nephew to back the woman riding for another district. Only afterwards does he realize she never promised an outright win."],
      ["debt", "carderio", "The borrowed stake", "VII", "the night of the baby’s crying",
        "Carderio borrows money at considerable risk. His daughter is ill and he commits the entire stake to a win."],
      ["warning", "adria", "One rider warns another", "VII", "the woman supported at the barrier",
        "Mina tells Adria she rode before her. She warns the younger woman against suffering the injuries that ended her own racing."],
      ["green", "carderio", "A different colour", "VII", "the ticket in his pocket",
        "The rider finishes second. Carderio finds a green ticket good for a place in the first three. He remembers receiving blue. The cause of the discrepancy remains open."],
      ["vow", "leora", "A promise kept", "VII", "the shoemaker at prayer and his daughter’s career",
        "The money pays for care. The baby survives and enters the Daughters of Jad at ten in fulfilment of her father’s vow. She eventually leads her community."],
    ]);
  trace("ripoli", "The children of Macera", "Chapters VIII–XI",
    "The duke sets out to take one daughter home. The defence of that home changes the succession.", [
      ["inn", "arimanno", "An order on the stairs", "VIII", "the archers outside the inn room",
        "The duke’s men put two arrows into a man at Adria’s door. She identifies him as the son of Piero Sardi, to whose bank her father owes money."],
      ["cover", "folco", "A divided obligation", "VIII", "the commander arrives upstairs",
        "The wounded man was under Folco’s protection. The man responsible is his wife’s brother. Folco orders Arimanno away while he manages the consequences."],
      ["witness", "danio", "What Danio knows", "IX", "the conversation over the wounded Sardi",
        "Danio refuses to spy in Remigio. Adria tells her uncle that if he hurts Danio she will make her part in Uberto’s death public."],
      ["warning", "adria", "A second threat", "XI", "the garden in Macera",
        "Adria now uses what she knows about the shooting to protect the bookseller from her father. She reports her debt to Danio without telling the whole story."],
      ["parents", "corinna", "Beside her daughter", "XI", "after the alarm from the roof",
        "The alarm gives the guards time to rally. Corinna calls for medical help while Arimanno holds Adria’s hand. The sword wound proves fatal."],
      ["brothers", "ripoli-sons", "Another heir", "XI", "the three brothers in the courtyard",
        "The two elder sons fall in the first rush. The third, a year older than Adria, is carried upstairs alive. His eventual rule sustains the dynasty."],
    ]);
  trace("bank", "The younger Sardi", "Chapters IX, XI, XIII, XVI and XVII",
    "What Jelena asks of her former patient draws a reluctant heir into his family’s affairs.", [
      ["recovery", "jelena", "A note at parting", "IX", "Antenami wakes to her absence",
        "The healer leaves instructions and goes. Antenami resists the urge to go after her. His brother will eventually concede he has changed."],
      ["letters", "antenami", "Two letters from Dondi", "XI", "the moneylender’s delivery",
        "One letter is for him. He takes charge of forwarding the other to Macera. His own family’s army threatens the town where Jelena is living."],
      ["papers", "piero", "At his father’s desk", "XI", "the papers concerning the campaign",
        "His father lets him read the instructions for Boriforte. Antenami takes an interest in accompanying the guns."],
      ["grain", "antenami", "An unexpected negotiator", "XIII", "the bargain outside Dondi",
        "Eight thousand in gold and twenty wagonloads of grain make it worth the army’s while to leave the town alone."],
      ["argument", "versano", "The elder brother’s taunt", "XVI", "the family at work in Firenta",
        "Versano suggests handing the healer to the clergy. Antenami makes clear how far he would go to protect her. Piero acknowledges the family’s debt."],
      ["rule", "antenami", "Firenta in his hands", "XVII", "Ricci on the road from the funeral",
        "The duke credits the younger brother with Firenta’s prosperity. The remark establishes who governs by then without describing the transfer of power."],
    ]);
  const band = (id, label, left, top, right, bottom) => ({ id, label, left, top, right, bottom });
  return {
    ...work, id: companion + "-kin", name: "What each owes",
    note: "Follow the children of two commanders through the war for Bischio. Ginevra becomes Teobaldo’s wife. His heir dies in the east. The rumour that Aldo might be Folco’s half-brother remains a rumour. The Ripoli brothers share a card, as do Ginevra’s sons. The two Cerra marriages belong to the later recollections. City headings in the cast mostly give places of origin.",
    geography: {
      chart: "genealogy", cartouche: [699, 56], houses, nodes, edges, unions, vignettes,
      bands: [
        band("family", "Seressa · Macera · Acorsi", 31, 112, 1369, 216),
        band("service", "School and service", 31, 437, 614, 650),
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
  if (sheet.books[0].sources === editions) {
    sheet.sources = [...sheet.sources, names];
    sheet.geography.sources = editions;
  }
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit checks numeric positions. Write shared names once it has
    // measured them, retaining the link between place and illustration.
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors });
    const names = new Map(Object.entries(anchors).map(([key, point]) => [point, key]));
    for (const layer of [sheet.places.settlements, sheet.places.details || {}]) {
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
