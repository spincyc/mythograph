// node tools/generators/tom-jones.js [data/tom-jones[-timeline|-itinerary]]
// Upton, the two accounts of the muff, and the chase that follows.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { fitProjection } = require("../fit-projection");
const { flat, shores, streams } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { shape, place, group, line, box, ring, arc, times, smooth, rough, stroke, dice } = require("../kit/shapes");
const { person, bed, chair, carriage, rider } = require("../kit/figures");

const companion = "tom-jones", title = "Tom Jones";
const plate = require("../../data/plates/travel.json")[companion];
const { chapters } = require("../../research/expansion-v4/tom-jones.json");
const sources = [plate.sources[0][1]];
const common = { title, author: "Henry Fielding", category: "Literary & historical",
  companion, sources, preview: [0, 0, 1400, 960] };
const books = (limits, routes = [], urls = sources) => [{ title, limits, routes, sources: urls }];
const red = "#9e392c", green = "#286242", blue = "#20587b", ochre = "#87511b";
const paper = "#fff7da", gold = "#c79940", brown = "#563321";

// Extra passages (the order for commitment, the verdict and the length
// of the sleep in particular) use the same PG 6593 edition as the plate.
const texts = new Map(plate.events.map(([locator, key, , index]) => [key, { locator, index }]));
function cite(keys, note) {
  const refs = new Set();
  const locators = keys.split("|").map(key => {
    if (texts.has(key)) {
      const { locator, index } = texts.get(key);
      refs.add(index - 1);
      return locator;
    }
    const [first, last] = key.split("–").map(Number);
    const found = chapters.find(c => c.start <= first && last <= c.end);
    assert.ok(found && first <= last, key);
    refs.add(0);
    return `Book ${found.book}, ch. ${found.chapter} · lines ${key}`;
  });
  return { refs: [...refs], locator: locators.join(" · "), note };
}
const message = "Sophia pins a slip of paper to her muff. She has written her name in pencil. She pays Susan to put it in Tom’s empty bed and to make sure he sees it by morning.";
const finding = "Partridge lifts the muff from the floor and is about to pocket it when Tom asks to see it.";
const charge = "Fitzpatrick argues that finding the muff on Tom proves theft. The parson swears it belongs to Mr Western. The justice asks Fitzpatrick to draw up a commitment.";
const instruction = "Susan says that Sophia herself gave her the muff and told her to take it to Tom’s room. Partridge could explain where he found it. Only Susan can say who sent it.";
const motive = "The narrator offers two reasons for Susan to speak, a love of justice and Tom’s good looks. He leaves the choice open.";
const ahead = "Tom expects the coach to stop here for dinner. The peer has arranged dinner in London and a relay of horses here. Tom learns that the coach left two hours ago.";
const sleep = "Tom goes to bed with Sophia’s muff and her pocket-book. Blows at the door wake him after nine hours. The sleep occupies only part of his stay.";
const missing = "The coach carries Sophia to London in two days. The narrator gives those ninety miles to the coach journey alone.";
const echo = "Tom hands the gilt pocket-book back to Sophia. This time the name is on the first page, and the woman who wrote it is there to take it.";

// The paper sits on top of the pile. Short strokes beneath its edges
// can be occluded by the fold, so use stroke rather than line there.
function muff(x, y) {
  const rnd = dice(6593);
  const body = smooth([[-148,-86], [-53,-97], [113,-90], [160,-79], [175,3], [154,79],
    [58,91], [-132,87], [-172,62], [-182,-19]], 13, true);
  return place(group(
    shape(rough(body, { amp: 5 }), "roof", brown),
    shape(rough(body.map(([a,b]) => [a - 2, b * .92 - 5]), { amp: 4 }), "interior", "#a5633d"),
    times(7, j => times(13, i => {
      const a = i * 22 - 135 + rnd(-6, 6), b = j * 24 - 78 + rnd(-4, 4);
      return stroke([[a,b], [a + 4,b + rnd(7,12)], [a + 11,b + rnd(10,17)]], "metal", brown);
    })),
    shape(rough(ring(149,-2,36,86,40), { amp: 5 }), "roof", "#d2a56e"),
    shape(ring(151,-2,23,64,36), "metal", "#35261d"),
    times(16, i => {
      const a = i * Math.PI / 8;
      return line([[151 + 23 * Math.cos(a), -2 + 65 * Math.sin(a)],
        [151 + 32 * Math.cos(a), -2 + 79 * Math.sin(a)]], 1.1, "rail", 1.5);
    }),
    shape([[-142,-40], [98,-40], [103,33], [-145,39]], "interior", paper),
    shape([[76,34], [103,33], [96,15]], "interior", "#debb87"),
    line([[-135,-54], [-114,-23]], 2, "shaft"),
    shape(ring(-135,-54,6), "metal", gold)
  ), x, y, { turn: -6 });
}

// Natural Earth 5.1.2, 1:10m land and river centre lines. Clip in degrees
// to [-2.63,51.34,.2,52.55], simplify at .002 (shore) / .003 (rivers).
// Only the London reach of the Thames is visible beyond the hearing panel.
function terrain(frame) {
  const coast = [[.2,52.55],[.2,51.34],[-2.63,51.34],[-2.63,51.5836],[-2.6078,51.6074],
    [-2.5804,51.6186],[-2.5745,51.6357],[-2.5564,51.6592],[-2.4992,51.6968],[-2.465,51.7259],
    [-2.4049,51.7412],[-2.3885,51.7504],[-2.3808,51.7619],[-2.3834,51.7733],[-2.3981,51.7821],
    [-2.4024,51.7636],[-2.4204,51.7531],[-2.4821,51.7429],[-2.5221,51.7064],[-2.5817,51.6817],
    [-2.63,51.6435],[-2.63,52.55]];
  const severn = [[-2.4372,52.55],[-2.4342,52.522],[-2.3734,52.43],[-2.2766,52.331],[-2.272,52.322],
    [-2.2714,52.2918],[-2.2449,52.2373],[-2.241,52.2072],[-2.2295,52.1793],[-2.2366,52.1076],
    [-2.189,52.0213],[-2.1533,51.9903],[-2.2202,51.9295],[-2.261,51.9019],[-2.2542,51.8805],
    [-2.2636,51.8676],[-2.291,51.845],[-2.3257,51.8455],[-2.3384,51.8409],[-2.353,51.8138],[-2.3913,51.7778]];
  const thames = [[-.64,51.4934],[-.6036,51.4941],[-.5905,51.4873],[-.5729,51.461],[-.5758,51.4457],
    [-.5316,51.4337],[-.4698,51.3896],[-.4249,51.3911],[-.3739,51.4128],[-.3492,51.3985],[-.3237,51.4009],
    [-.3082,51.419],[-.3188,51.428],[-.3204,51.4361],[-.3082,51.4457],[-.3231,51.4647],[-.3101,51.4727],
    [-.2596,51.4758],[-.2365,51.4873],[-.2099,51.4706],[-.1983,51.4674],[-.1793,51.4701],[-.1355,51.4872],
    [-.1022,51.5091],[-.0848,51.5117],[-.0377,51.4975],[-.0066,51.4941],[.0207,51.5024],[.0483,51.4912],
    [.1484,51.5052],[.1685,51.4995],[.2,51.4782]];
  // Generalise the crest from high points on Visit The Malverns' End to
  // End walk. It supplies regional relief, never a pin for Mazard Hill.
  const malverns = [[-2.341,52.115],[-2.339,52.105],[-2.340,52.077],[-2.352,52.058],
    [-2.349,52.045],[-2.352,52.036],[-2.353,52.025],[-2.350,52.017]];
  // Start the visible Severn under the bed inset, clear of the cartouche.
  return { coast: shores(frame, [coast], { box: common.preview }),
    rivers: streams(frame, [severn, thames], { box: [0,310,1400,650] }),
    hills: [malverns.map(point => frame.at(...point))] };
}

function land() {
  // Nine modern town centres, projecting the two possible identifications
  // exactly like the other seven but drawing them as estimates.
  const frame = flat([180,66,1070,780], [-2.26,51.49,-.12,52.445]);
  const anchors = {}, settlements = {}, estimates = {}, titles = {}, controls = [], urls = [...sources];
  const label = (text, x, y, size = 18, kind = "chamber", angle = 0) => {
    titles[text] = { at: [x,y], size, kind, ...(angle && { angle }) };
  };
  const sourceFor = {};
  function pin(place, dx, dy, major = false) {
    const [, role, , source, lon, lat] = plate.places.find(p => p[0] === place);
    const at = frame.at(lon, lat);
    anchors[place] = at;
    sourceFor[place] = urls.push(plate.sources[source - 1][1]) - 1;
    controls.push({ id: place, lon, lat, at });
    if (role === "Candidate") {
      estimates[place] = at;
      label(place + "?", at[0] + dx, at[1] + dy, major ? 22 : 17, "warning");
    } else {
      settlements[place] = { at, offset: [dx, dy], major, kind: place === "London" ? "capital" : "city" };
    }
  }
  const upton = "Upton upon Severn", stratford = "Stony Stratford";
  pin("Gloucester", -18, 6, true);
  pin(upton, 122, 30, true);
  pin("Coventry", 0, -25, true);
  pin("Daventry", 18, -5);
  pin(stratford, 97, -10);
  pin("Dunstable", 17, -5, true);
  pin("St Albans", 18, -6, true);
  pin("Barnet", 15, -6);
  pin("London", -19, -12, true);
  const mapSources = [...urls, "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
    "https://www.visitthemalverns.org/walk/end-to-end/"];
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 52, scale: { distance: 15, units: "mi" } });
  assert.ok(fit.maxResidual < .1 && fit.inversions.length === 0);

  const passages = [], roads = [], routes = [];
  function way(from, to, via, names) {
    const leg = { from, to, directed: true, names };
    if (typeof via === "string") passages.push({ ...leg, break: via });
    else {
      passages.push({ ...leg, via, mode: "land" });
      roads.push({ kind: "highway", minZoom: 1, points: [anchors[from], ...via, anchors[to]] });
    }
  }
  function visit(id, place, label, keys, note, event, item) {
    const src = cite(keys, note);
    const links = [];
    if (event) links.push({ label: "At the inn", hash: "#tom-jones-timeline?event=" + event });
    if (item) links.push({ label: "On the road", hash: "#tom-jones-itinerary?item=" + item });
    return { id, place, label, ...src, refs: [...src.refs, sourceFor[place]], links };
  }
  function route(name, time, tint, note, visits) {
    routes.push({ name, time, tint, note, major: true, visits, refs: [0], stops: visits.map(v => v.place) });
  }
  route("Sophia", "X.5, X.9, XI.2–9, XII.13", red,
    "After the hearing Fielding goes back to explain how Sophia got to Upton. He follows her to London before letting Tom set out again. Only in Tom’s account do we learn of her lead at two posts.", [
      visit("sophia/bell", "Gloucester", "Eleven at night", "Earlier that night", "Sophia rests for about two hours while the horses are made ready. She takes the Worcester road and reaches Upton in under four hours.", "road", "tea"),
      visit("sophia/bed", upton, "The empty bed", "Empty bed|A message|20050–20054", "Susan finds Tom absent. Sophia pins her name to the muff and pays Susan to put it in his bed. She rides on across the Severn. Upton upon Severn is a likely identification on the Worcester road.", "pin", "send"),
      visit("sophia/ahead", "Dunstable", "A few hours ahead", "Post", "The first account hurries straight to London. In the second we learn that Sophia left this town a few hours before Tom arrived."),
      visit("sophia/relay", "St Albans", "Fresh horses", "Relay", ahead, null, "relay"),
      visit("sophia/london", "London", "The second evening", "Coach", missing, null, "arrive"),
    ]);
  route("Tom and Partridge", "VIII.8–XIII.11", blue,
    "Tom leaves Gloucester before Sophia. By the time he reads the slip at Upton, she is ahead of him. He can follow only after the justice has heard how the muff came to be in his hand.", [
      visit("tom/bell", "Gloucester", "Five strikes", "Bell|15125–15135|15170–15175|17195–17209|17298–17302", "After stopping at the Bell, Tom and Partridge leave Gloucester as the clock strikes five. Tom turns towards the hills. At dawn he looks south from Mazard Hill towards Gloucester. The Man of the Hill directs him to Upton."),
      visit("tom/hearing", upton, "Susan speaks", "Upton|A reading|19356–19366|19368–19382", "At Upton the muff in Tom’s hand looks like theft. Partridge explains where he found it. Susan adds that Sophia sent it. The justice acquits Tom. The narrator leaves Susan’s motive open.", "susan", "walk"),
      visit("tom/detour", "Coventry", "Eleven miles for six", "Walk|Detour", "They leave Upton on foot. On the approach to Coventry a wrong turn costs Tom five extra miles. He arrives near noon and gets back into the saddle after two.", null, "detour"),
      visit("tom/post", "Daventry", "By post", "Post", "The narrator speeds up with Tom. Daventry and Stratford go by in a single sentence."),
      visit("tom/stratford", stratford, "Which Stratford?", "Post", "Fielding names only Stratford. The road from Daventry to Dunstable suggests Stony Stratford."),
      visit("tom/smith", "Dunstable", "The smith takes time", "Post", "Tom arrives a little after noon. Sophia has gone. The smith takes his time shoeing Tom’s next horse.", null, "smith"),
      visit("tom/dinner", "St Albans", "Who stops for dinner?", "Relay|23854–23863|23982–23986", ahead + " Tom and Partridge are the ones who eat here.", null, "mutton"),
      visit("tom/dusk", "Barnet", "Two miles beyond", "Barnet", "They pass Barnet. About two miles farther on, at dusk, a stranger rides up on a shabby horse."),
      visit("tom/gilt", "London", "Her name again", "24293–24299|24370–24376|Gilt|Restoration", "Tom enters by Gray’s Inn Lane and misses Sophia by about ten minutes at Mrs Fitzpatrick’s door. Later he meets her and returns the pocket-book.", null, "restore"),
    ]);
  way("Gloucester", upton, [[151,491],[147,460],[170,418]]);
  way(upton, "Dunstable", "XI.2–9 follows Sophia across the Severn and on to an unnamed inn. The coach journey goes by in a sentence. XII.13 supplies her earlier departure from Dunstable.");
  way(upton, "Coventry", [[295,369],[321,294],[373,281],[431,181],[477,165]]);
  way("Coventry", "Daventry", [[606,125],[654,175],[692,181]]);
  way("Daventry", stratford, [[761,275],[828,316]]);
  way(stratford, "Dunstable", [[915,414],[995,447]]);
  way("Dunstable", "St Albans", [[1080,576],[1106,588]]);
  way("St Albans", "Barnet", [[1160,659],[1192,675]]);
  way("Barnet", "London", [[1229,751],[1226,785]]);
  way("St Albans", "London", "XII.13 puts the coach two hours ahead. XI.9 has already brought Sophia to London without naming any more stops.");

  const [ux, uy] = anchors[upton];
  // Two paper rules keep the map beneath the cut corners and leave the
  // inset backgrounds white on the ink plate.
  function inset(x, y, right, bottom, cut) {
    return [0, 4].map(i => shape([
      [x+cut,y+i], [right-cut,y+i], [right-i,y+cut], [right-i,bottom-cut],
      [right-cut,bottom-i], [x+cut,bottom-i], [x+i,bottom-cut], [x+i,y+cut],
    ], "interior", i ? paper : "#e8c788"));
  }
  const scene = group(
    inset(44,215,299,327,12),
    inset(31,652,1000,929,26),
    Object.values(estimates).map(([x,y]) => group(
      shape([[x,y-10],[x+8,y],[x,y+10],[x-8,y]], "metal", red),
      shape(ring(x,y,3), "interior", paper))),
    place(group(bed(-38,-23,{ scale: 5, blanket: red }), person(65,-23,{ scale: 5, dress:"gown", pose:"bow", flip:true, tint:green }),
      line([[-119,-22],[83,-22]], 1.9)), ux - 10, uy - 43, { scale: .91 }),
    rider(666,97,{ scale: 2.8, gait: "gallop", hat:"brim", tint:blue }),
    carriage(981,157,{ scale:3.15, horses:6, tint:red }),
    line([[907,160],[1314,160]], 1.5),
    muff(555,522),
    // Three arguments before one justice, separated in reading order.
    [718,724].map(y => line([[49,y],[978,y]], y === 718 ? 1.7 : .7)),
    person(118,857,{ scale:6.5, pose:"point", tint:ochre }),
    person(411,857,{ scale:6.5, pose:"bow", tint:blue }),
    person(675,857,{ scale:6.5, dress:"gown", pose:"reach", tint:green }),
    chair(934,857,{ scale:6.5, flip:true, back:14 }),
    person(934,857,{ scale:6.5, pose:"sit", dress:"robe", flip:true, tint:brown }),
    line([[58,858],[986,858]], 1.9)
  );
  label("Susan checks the bed", 172, 239);
  label("Malvern Hills", 91, 396, 17, "range", -83);
  label("Severn", 248, 471, 18, "river", -54);
  label("Thames", 1317, 872, 19, "river");
  label("Tom rides post", 763, 64, 16);
  label("Sophia’s coach", 1117, 199, 21, "polity");
  label("Two hours ahead at St Albans", 1117, 229, 17);
  label("Eleven miles for six", 532, 188, 16, "warning");
  label("X.5 · A name in pencil", 549, 345, 20, "polity");
  label("Sophia Western", 535, 532, 25, "plain", -6);
  label("X.7 · Who sent the muff?", 519, 687, 30, "polity");
  label("Fitzpatrick", 251, 787, 21);
  label("In Tom’s hand", 251, 821, 18);
  label("Partridge", 547, 787, 21);
  label("On the floor", 547, 821, 18);
  label("Susan", 808, 787, 21);
  label("By Sophia’s order", 808, 821, 18);
  label("A charge of theft", 203, 901, 21, "warning");
  label("The discovery", 491, 901, 21, "plain");
  label("Tom goes free", 825, 901, 25, "polity");
  label("The smith takes his time", 1145, 455, 16);
  const limits = "Town marks use modern GeoNames centres (CC BY 4.0). Upton upon Severn and Stony Stratford are possible identifications. The paths connect episodes schematically. No building or unplaced inn has a measured position.";
  const relief = "Natural Earth supplies the rivers and estuary. The Malvern Hills give regional context. Mazard Hill remains unlocated.";
  return { name: "The signed muff", anchors, scene, passages, sources: mapSources, land: { ...terrain(frame), roads },
    note: "At Upton, Tom walks into the kitchen holding the muff. The justice is ready to commit him. Read the hearing below from left to right. Partridge accounts for the discovery. Susan supplies the order that explains it. The pictures imagine the bed, the muff and the speakers. " + limits + " " + relief,
    geography: { chart: "land", cartouche: [212,71], compass: [1290,365], climate: "none",
      scale: { ...fit.scale, label: "15 miles at 52° N" } },
    places: { settlements, estimates, titles, regions: {
      "At the inn": [36,214,824,489], "The hearing": [25,651,986,286],
      "The last posts": [787,302,589,604], "On the road": [143,26,1231,888],
    } },
    books: books(limits + " The coach’s lead appears only in Tom’s account in XII.13. The two pursuits occupy the same stretch of time.", routes, urls),
  };
}

function draw(suffix, { anchors, ...sheet }) {
  const id = companion + suffix;
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  const { spec } = writeSheet(dir, { id, ...common, ...sheet });
  if (anchors) {
    // The kit checks literal positions. Reuse each anchor in the final
    // place, road and route descriptions so the centres stay together.
    const names = new Map(Object.entries(anchors).map(([name, xy]) => [xy, name]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    for (const name of Object.keys(sheet.places.estimates)) sheet.places.estimates[name] = name;
    for (const road of sheet.land.roads) road.points = road.points.map(p => names.get(p) ?? p);
    writeJSON(path.join(dir, "places.json"), sheet.places);
    writeJSON(path.join(dir, "land.json"), sheet.land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert.ok(bytes < limit, id);
  console.log(id, bytes, "of", limit);
}

function timeline() {
  const tracks = [
    ["sophia", "Sophia", "The sender", red],
    ["susan", "Susan", "The delivery", green],
    ["tom", "Tom", "Possession", blue],
    ["partridge", "Partridge", "The discovery", "#6b4c86"],
    ["hearing", "The hearing", "Theft alleged", ochre],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  // t numbers selected actions at Upton. On the page the reader first
  // sees the muff on the floor, and hears about the ride from Gloucester last.
  const rows = [
    ["call", 2, "sophia", "Call Tom", "X.5", "18924–18933", "Mrs Honour tells Sophia that Tom is in the house. Sophia wants to see him at once."],
    ["empty", 3, "susan", "The bed is empty", "X.5", "Empty bed", "At Sophia’s request Susan slips into Tom’s room. She comes back to say that he is out of bed. She cannot tell from the bed where he is."],
    ["pin", 4, "sophia", "A name in pencil", "X.5", "A message", message],
    ["order", 5, "susan", "Into his bed", "X.5", "19074–19078", "Susan takes the commission. If Tom overlooks the muff in bed, she must find a way to bring it to his attention in the morning."],
    ["gone", 6, "sophia", "Back in the saddle", "X.5", "19080–19083", "Having paid for her maid’s food and for what she might have eaten herself, Sophia leaves."],
    ["floor", 8, "partridge", "On the floor", "X.6", "19152–19158", finding, "discovery"],
    ["quilt", 7, "tom", "Off the quilt", "X.6", "19154–19156", "Tom comes back to bed in the dark. His leap sweeps the muff to the floor. Fielding supplies this detail only after Partridge calls attention to it."],
    ["read", 9, "tom", "Sophia Western", "X.6", "A reading", "Tom reads the name on the paper. The narrator declines to test whether the muff alone would have been enough. Sophia is already gone.", "discovery"],
    ["kitchen", 10, "tom", "In his hand", "X.7", "19280–19283", "Tom walks into the kitchen still carrying the muff. Western is looking for his daughter."],
    ["supple", 11, "hearing", "Supple knows it", "X.7", "19292–19304", "Parson Supple has often seen Sophia wear the muff. Western calls on the company to observe that Tom has it."],
    ["theft", 12, "hearing", "A felony?", "X.7", "19356–19359", "Fitzpatrick turns a father’s search for his daughter into a charge of theft. Possession will do for proof, he says."],
    ["commit", 13, "hearing", "Ready to sign", "X.7", "19356–19366", charge],
    ["found", 14, "partridge", "Where he found it", "X.7", "19163–19165|19368–19370", "Tom wins a hearing. Partridge can account for the discovery. At the bedside he admitted he could not explain how the muff came there.", "revelation"],
    ["susan", 15, "susan", "Sophia sent it", "X.7", "Witness", instruction, "revelation"],
    ["free", 16, "hearing", "Acquitted", "X.7", "19374–19382", "Susan’s account reverses the justice’s decision. He acquits Tom. " + motive, "revelation"],
    ["keep", 17, "tom", "He keeps the muff", "X.7", "19384–19391", "Western rushes off after his daughter and forgets to ask for the muff. Tom keeps it."],
    ["pursuit", 18, "tom", "After Sophia", "X.7", "19393–19399", "Tom pays his bill and sets out with Partridge in pursuit of Sophia."],
    ["road", 1, "sophia", "From Gloucester", "X.9", "Earlier that night", "After the hearing Fielding explains how Sophia came to Upton. Leaving Gloucester around eleven, she took less than four hours on the Worcester road."],
  ];
  const events = rows.map(([id, t, track, name, date, keys, note, kind = "milestone"], i) => ({
    id, t, track, name, date, kind, readingOrder: i + 1, major: true, books: [title], segment: "upton",
    ...cite(keys, note),
  }));
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const links = [
    ["order", "susan", "Who sent it", "Susan received her orders directly from Sophia. Repeating them to the justice explains the presence of the muff."],
    ["floor", "found", "Where it lay", "Partridge can describe the discovery he made in Tom’s room."],
    ["kitchen", "commit", "Possession", "The justice sees the muff in Tom’s hand and asks for a commitment."],
    ["susan", "free", "The verdict turns", "The justice reverses his decision on hearing Susan."],
  ].map(([from, to, label, note]) => ({ from, to, label, note, kind: "causal", books: [title],
    refs: [0], locator: byId[from].locator + " · " + byId[to].locator }));
  const uncertainty = "X.5 gives the order and X.6 puts the muff on the quilt. The moment of delivery goes untold. " + motive;
  const hearing = ["pin", "order", "quilt", "floor", "read", "kitchen", "theft", "commit", "found", "susan", "free", "keep"];
  return {
    name: "Who sent it?",
    note: "Follow Susan and Partridge from the bedroom to the hearing. One can tell the justice where the muff lay, the other how it got there. Switch to chapter order to see how late Fielding explains Sophia’s arrival.",
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Book X · Upton", cartouche: [700,45],
      chronology: {
        basis: "Each step is an action at Upton in Book X. Partridge’s discovery in chapter 6 explains his first answer in chapter 7. Susan’s answer reaches back to Sophia’s instruction in chapter 5.",
        uncertainty, travel: "Chapter 9 takes us back to the ride from Gloucester. It brings Sophia to the same inn where we have already seen her leave in chapter 5.", refs: [0],
      },
      scale: { unit: "scene", xLeft: 165, xRight: 1365, segments: [{ id: "upton", t0: 0, t1: 19, mode: "linear", weight: 1 }] },
      eras: [[0,6.5,"The empty bed"], [6.5,9.5,"The discovery"], [9.5,13.5,"A charge of theft"], [13.5,19,"Tom gets a hearing"]]
        .map(([t0,t1,label], i) => ({ id: "part-" + i, segment: "upton", t0, t1, label })),
      axis: { ticks: [[1,"X.9"],[3,"X.5"],[5,"The order"],[7,"X.6"],[10,"X.7"],[13,"The justice"],[15,"Susan"],[18,"The road"]]
        .map(([t,label]) => ({ t, label, segment: "upton", major: true })) },
      tracks, events, links,
      annotations: [
        { at: [852,206], width: 326, title: "Where is Sophia?",
          text: "She is already on the road when Tom reads her name. Only after his acquittal does X.9 tell us how she reached Upton." },
        { at: [214,503], width: 270, title: "He knows this muff",
          text: "In IV.14 Honour tells Sophia that Tom kissed it. In V.4 he sees Sophia rescue it from the fire." },
        { at: [331,664], width: 236, title: "An earlier glimpse",
          text: "Partridge saw a woman wearing it. He cannot tell Tom how it reached the bedroom. X.6, lines 19163–65." },
        { at: [309,811], width: 396, title: "Whose property?",
          text: "Supple recognises Sophia’s muff, then swears to her father’s ownership. Neither statement says how Tom came by it. X.7, lines 19292–99 and 19361–66." },
      ],
      dynamic: { defaultProjection: "story", projections: ["story","reading"], timeUnit: "Action", bookOrder: [title],
        presets: [{ id: "night", label: "At Upton", projection: "story" },
          { id: "chapters", label: "Chapter order", projection: "reading" },
          { id: "answers", label: "The two accounts", projection: "story", trackIds: ["susan", "partridge", "hearing"] }] },
    },
    books: books(uncertainty, [{ name: "The muff", refs: [0],
      note: "X.5–7. A name reaches Tom too late for a meeting. The story of how it came to him reaches the justice in time.",
      stops: hearing.map(id => byId[id].name) }]),
  };
}

function itinerary() {
  // The book headings assign the same days to XI and XII. The first
  // panel reaches London, then the narration goes back to Upton.
  const stations = [
    ["bell", "Gloucester", "The night ride"],
    ["upton", "Upton", "The muff"],
    ["turn", "Crossroads", "The gilt book"],
    ["ale", "Alehouse", "Puppet show"],
    ["inn", "The next inn", "A shared guide"],
    ["coventry", "Coventry", "Horses scarce"],
    ["dunstable", "Dunstable", "The smith"],
    ["albans", "St Albans", "Two hours apart"],
    ["barnet", "Barnet", "Dusk beyond"],
    ["london", "London", "A return"],
  ].map(([id, name, sublabel], i) => ({ id, name, sublabel, row: i + 1 }));
  const panels = [
    { id: "coach", label: "Sophia’s ride", unit: "step" },
    { id: "foot", label: "Tom on foot", unit: "step" },
    { id: "rest", label: "Tom asleep", unit: "hour", min: 0, max: 9 },
    { id: "post", label: "Tom rides post", unit: "step" },
  ];
  const travelers = [{ id: "sophia", name: "Sophia", color: red }, { id: "tom", name: "Tom", color: blue }];
  const samples = [], legs = [];
  function mark(panel, position, id, stationId, kind, label, keys, note, end) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const station = stations.find(s => s.id === stationId);
    const travelerId = panel === 0 ? "sophia" : "tom";
    const sample = { id, travelerId, stationId, place: station.name, row: station.row, position, end,
      order: samples.length + 1, clock, unit, panelId, kind, label, evidence: "primary",
      books: [title], ...cite(keys, note) };
    station.note ??= sample.locator + " · " + note;
    const prior = samples.at(-1);
    if (prior?.travelerId === travelerId) {
      legs.push({ from: prior.id, to: id, note, locator: prior.locator + " · " + sample.locator, refs: [0] });
    }
    samples.push(sample);
  }
  mark(0, 1, "tea", "bell", "departure", "About eleven", "Earlier that night",
    "Sophia rests for about two hours over tea and on the bed. She leaves at about eleven at night. The ride to Upton takes less than four hours.");
  mark(0, 2, "send", "upton", "departure", "Signed muff", "A message",
    "Sophia leaves the muff for Tom and rides on. She has paid Susan to take it to his bed.");
  mark(0, 3, "night", "inn", "arrival", "The cousins", "20142–20148|20354–20365",
    "The riders reach an inn. That evening Mrs Fitzpatrick persuades Sophia to wait until morning.");
  mark(0, 4, "coach", "inn", "departure", "By coach", "21466–21468|21488–21504|21511–21524",
    "The ladies are ready at seven. Before boarding the coach, Sophia misses the hundred-pound bill. She thinks it fell from her pocket in the dark lane.");
  mark(0, 5, "arrive", "london", "arrival", "Evening", "Coach", missing);
  mark(1, 1, "walk", "upton", "departure", "No horses", "Another account|Walk",
    "Book XII takes the reader back to Upton. Following Western by a few minutes, Tom and Partridge have to walk.");
  mark(1, 2, "gilt", "turn", "stop", "Her name again", "22230–22239|Gilt",
    "A beggar produces a pocket-book. On its first page Tom reads the same name he found pinned to the muff. The bill falls out.");
  mark(1, 3, "show", "ale", "stop", "Puppets", "22465–22473|22637–22645",
    "Night falls at dinner. Tom agrees to see the puppet show, then to stay overnight.");
  mark(2, 0, "sleep", "ale", "dwell", "Nine hours", "22637–22645|22884–22892", sleep, 9);
  mark(3, 1, "saddle", "ale", "departure", "Side-saddle", "23037–23045|23070–23075",
    "Tom hires the guide who took Sophia to the inn. He rides there on her side-saddle.");
  mark(3, 2, "late", "inn", "arrival", "Three strikes", "23070–23075|23095–23108",
    "By the time Tom gets to the inn where Sophia took the coach, the clock has struck three. There are no post-horses to be had.");
  mark(3, 3, "detour", "coventry", "stop", "Eleven for six", "Detour",
    "Eleven miles on the approach instead of six. Tom arrives near noon and leaves after two. The exact wait is unknown.");
  mark(3, 4, "smith", "dunstable", "stop", "A shoe to fit", "Post",
    "Tom comes by Daventry and Stratford, reaching Dunstable the next day a little after noon. The smith delays Tom. He still expects to catch Sophia over dinner.");
  mark(3, 5, "relay", "albans", "report", "Two hours", "Relay", ahead);
  mark(3, 6, "mutton", "albans", "departure", "Mutton", "23854–23864|23982–23986",
    "It is Tom and Partridge who stop for dinner. They finish the shoulder of mutton and ride on.");
  mark(3, 7, "dusk", "barnet", "elapsed", "Beyond Barnet", "Barnet",
    "About two miles past Barnet they are joined at dusk by a stranger. Fielding gives no stop in Barnet itself.");
  mark(3, 8, "miss", "london", "arrival", "Too late", "24293–24298|24370–24376",
    "Entering London is one thing, finding Sophia another. At Mrs Fitzpatrick’s door Tom misses her by about ten minutes.");
  mark(3, 9, "restore", "london", "stop", "Face to face", "Gilt|Restoration", echo);
  const limits = "Only Tom’s sleep at the alehouse has a measured bar. The two hours at St Albans measure the coach’s lead. The same guide takes Sophia and later Tom to the unnamed inn.";
  return {
    name: "Two hours ahead",
    note: "Book XI reaches London with Sophia. Book XII returns to Upton to follow Tom through the same days. Compare the names on the muff and pocket-book. Tom takes both to bed. Blows at his door wake him after nine hours.",
    geography: { chart: "diagram", archetype: "itinerary", kicker: "Henry Fielding · Books X–XIII",
      subtitle: "A chase told twice", edition: "Project Gutenberg 6593",
      spec: { title: "Who stops for dinner?", work: title, ordinate: "stop-sequence",
        colophon: "Count the days of XI and XII once. Only the bar measures hours asleep.",
        notes: ["XI and XII cover the same three days or so. See both book headings.",
          "XII.13 · Tom counts on a dinner stop. The coach changes horses instead."],
        travelers, stations, panels, samples, legs } },
    books: books(limits),
  };
}

for (const [suffix, build] of [["", land], ["-timeline", timeline], ["-itinerary", itinerary]]) {
  if (!process.argv[2] || path.basename(process.argv[2]) === companion + suffix) draw(suffix, build());
}
