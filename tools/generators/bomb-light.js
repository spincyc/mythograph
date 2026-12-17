// node tools/generators/bomb-light.js [data/bomb-light[-timeline|-names]]
// The two prologues give different starting points from the summaries.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { box, ring, line, shape, group, place, times } = require("../kit/shapes");
const { person, table, chair } = require("../kit/figures");
const M = require("../kit/map");
const { world } = require("../../examples/kit/eighty-days-coast.json");
const plates = require("../../data/plates/stephenson.json");
const locations = require("../../data/volume-locations.json");
const companion = "bomb-light", titles = ["Polostan", "D: Heavy Water"];
const sources = [
  plates.polostan.sources[0][1], // 0 · prologue and chapter 1
  "https://www.supersummary.com/polostan/prologue-chapter-5-summary/",
  "https://www.supersummary.com/polostan/chapters-6-10-summary/",
  plates.polostan.sources[5][1], // 3 · chapters 16–21
  ...plates["d-heavy-water"].sources.slice(1).map(s => s[1]), // 4 · sample, 5 · essay, 6–7 · reviews
  "https://nealstephenson.substack.com/p/what-ive-been-up-to",
];
const red = "#913938", teal = "#155e63", brass = "#b67d42", ink = "#3c4142";
const unique = values => [...new Set(values)];
const cut = (from, to, why) => ({ from, to, directed: true, break: why });
const both = (limits, routes = [[], []], refs = [sources.slice(0, 4), sources.slice(4)]) => titles.map((title, i) => ({
  title, limits: limits[i], routes: routes[i], sources: refs[i],
}));
const diner = "Prologue · Sausalito, October 1933";
const snow = "Chapter 1 · Magnitogorsk, Christmas Eve 1933";
const field = "SuperSummary · chapter 21, polo south of Moscow";
const oslo = "Prologue · Oslo, 5 March 1940";
const hangar = "Part One · Hangar Number Two, Kuntsevo";
const joke = "Part One · Proton, Elektron and the proposed byline";

// The vignettes are emblems, not more map locations. Use the same scale for
// everyone at the booth. The middle vignette spans the width in chapter 1.
function booth(x, y) {
  const scale = 9;
  const seat = (side, tint, hat) => {
    const opts = { scale, flip: side > 0 };
    return group(chair(x + side * scale * 11, y, { ...opts, back: 10 }),
      person(x + side * scale * 10, y, { ...opts, pose: "sit", tint, hat }));
  };
  return group(
    shape(box(x - 141, y - 148, 282, 114), "glass", "#a9cbd0", "diagonal"),
    [-1, 1].map(s => shape(box(x + s * 48 - 2, y - 148, 4, 114), "metal", ink)),
    shape(box(x - 142, y - 40, 284, 6), "metal", ink),
    seat(-1, red, "bun"), seat(1, teal, "hair"),
    table(x, y, { w: 20, scale: scale * .75, tint: brass }),
    shape(ring(x - 19, y - 64, 24, 4), "interior", "#f2e2bb"),
    line([[x - 149, y + 1], [x + 149, y + 1]], 3));
}

function furnace(x, y) {
  const tower = group(
    shape([[-29, 0], [-40, -42], [-22, -117], [-22, -151], [22, -151], [22, -117],
      [40, -42], [29, 0]], "metal", "#8d6360", "horizontal"),
    times(3, i => shape(box(-42, -39 - 26 * i, 84, 5), "metal", ink)),
    shape(box(-25, -152, 50, 13), "roof", ink),
    shape([[-111, -24], [-26, -142], [-18, -142], [-105, -19]], "metal", ink),
    times(4, i => {
      const top = -145 + i * 35, left = -52, right = 52;
      return group(line([[left, top], [right, top + 35], [right, top], [left, top + 35], [left, top]], 1.4),
        shape(box(left - 4, top, right - left + 8, 3), "scaffold", brass));
    }),
    person(42, -110, { scale: 1.9, hat: "hood", tint: teal, pose: "reach", flip: true }));
  return place(group(
    shape([[-185, 0], [-185, -24], [-126, -24], [-138, -18], [-124, -12], [-131, 0]], "water", "#5e98aa", "wave"),
    shape([[86, 0], [93, -23], [118, -42], [127, -61], [140, -65], [158, -43], [179, -21], [186, 0]],
      "foundation", "#a47a5a", "diagonal"),
    tower, line([[-185, 0], [186, 0]], 3), line([[-128, 7], [-128, 18], [128, 18], [128, 7]], 1.5),
  ), x, y);
}

function column(x, y) {
  const page = group(
    shape([[-126, -153], [116, -153], [126, -141], [126, 0], [-126, 0]], "interior", "#f3dfaf"),
    line([[-118, -142], [109, -142]], 2), line([[-118, -137], [117, -137]], .9),
    line([[-118, -77], [117, -77]], 2),
    times(3, i => times(9, j => {
      const a = -116 + 79 * i;
      return line([[a, -68 + j * 7], [a + (j === 8 ? 42 : 70), -68 + j * 7]], 1.4);
    })));
  return place(page, x, y);
}

function map() {
  const frame = M.flat([-4, -4, 1408, 613], [-149, 16, 86, 79]);
  const locationsHere = { ...locations.polostan, ...locations["d-heavy-water"],
    Oslo: [10.74609, 59.91273, "GeoNames · CC BY 4.0", "https://www.geonames.org/3143244/oslo.html"] };
  const settlements = {}, anchors = {}, controls = [], credits = [];
  function pin(name, offset, major = false, key = name) {
    const [lon, lat, , credit] = locationsHere[key], at = frame.at(lon, lat);
    credits.push(credit);
    anchors[name] = at;
    controls.push({ id: name, lon, lat, at });
    settlements[name] = { at, offset, major, kind: name === "Sausalito" ? "port" : "city" };
  }
  pin("Sausalito", [13, 22], true);
  pin("Chicago", [-13, -9]);
  pin("Washington", [14, 11]);
  pin("Oslo", [-12, -5]);
  pin("Petrograd", [13, -10], false, "Leningrad");
  pin("Moscow", [-14, 12], true);
  pin("Magnitogorsk", [-12, 26]);
  pin("Paris", [12, -5]);
  pin("Barcelona", [12, 13]);
  const fit = fitProjection({ controls, kind: "equirectangular", barAtLatitude: 48, scale: { distance: 1000, units: "km" } });
  assert.ok(fit.maxResidual < .1 && !fit.inversions.length);
  const coast = M.shores(frame, world, { smallest: 12 }).map(p => M.simplify(p, .75)).filter(p => p.length >= 3);
  const labels = {};
  const label = (text, x, y, size, kind = "chamber", angle) => { labels[text] = { at: [x, y], size, kind, angle }; };
  label("North America", 315, 296, 22, "polity");
  label("North Atlantic", 660, 363, 22, "sea", -21);
  label("Soviet Union", 1187, 141, 24, "polity");
  label("Bob hears a familiar name", 278, 562, 22);
  label("Owen tries a new one", 1066, 562, 22);
  label("October 1933   ·   Sausalito", 244, 656, 19, "polity");
  label("Dawn", 148, 701, 28, "warning");
  label("Bob", 342, 701, 26);
  label("Her father called her Avrora", 244, 908, 22);
  label("Christmas Eve   ·   Magnitogorsk", 700, 656, 18, "polity");
  label("Industrial Lake", 545, 787, 15);
  label("Ore", 847, 762, 18);
  label("4 km of former steppe", 700, 907, 21);
  label("1934   ·   Near Moscow", 1156, 656, 19, "polity");
  label("Owen’s proposed byline", 1156, 701, 21);
  label("Neutron", 1156, 760, 32, "warning");
  label("The readers supply the joke", 1156, 908, 22);
  const rail = [[384, 368], [408, 367]];
  const scene = group(
    line([anchors.Chicago, ...rail, anchors.Washington], 2, "rail"),
    [0, 1].map(i => line([[39, 611 + i * 6], [1361, 611 + i * 6]], i ? .9 : 2.4)),
    [463, 937].map(x => line([[x, 641], [x, 919]], 1)),
    booth(244, 866), furnace(700, 852), column(1156, 866));
  const visits = (id, rows) => rows.map(([key, place, label, locator, refs, note, event, item]) => ({
    id: id + "/" + key, place, label, locator, refs, note,
    links: [
      ...(event ? [{ label: "Place the scene in time", hash: "#bomb-light-timeline?event=" + event }] : []),
      ...(item ? [{ label: "Who knows the name?", hash: "#bomb-light-names?item=" + item }] : []),
    ],
  }));
  const aurora = visits("aurora", [
    ["diner", "Sausalito", "Bob remembers", diner, [0],
      "In the diner between the rail terminal and the ferry, Bob recognizes the girl who tells him Dawn is dead. Her choice of Aurora brings back her father’s Russian pronunciation.", "diner", "avrora"],
    ["scaffold", "Magnitogorsk", "Snow on steel", snow, [0],
      "On the swaying scaffold of blast furnace No. 4, the snow feels like Montana. The works occupy four kilometres of former steppe between Industrial Lake on the west and the iron ore on the east.", "scaffold"],
    ["child", "Petrograd", "Her father’s choice", "SuperSummary · chapter 2, Petrograd. Publisher’s synopsis on Everand", [1, 0],
      "The guide calls the city of her childhood Petrograd. The synopsis uses its later name, Leningrad. Her father calls her Aurora.", "child", "father"],
    ["interview", "Magnitogorsk", "The interview", "SuperSummary · chapter 3, the Special Department", [1],
      "The questioners want to know why a girl brought up in Russia speaks English so well. Aurora tells them about Dawn.", "interview"],
    ["freight", "Chicago", "The freight train", "SuperSummary · chapter 6, June 1932", [2],
      "Dawn joins her father and the veterans heading east on a freight train. The line connects cities schematically.", "train"],
    ["camp", "Washington", "Outside the camp", "SuperSummary · chapter 6, the Bonus Army and the tournament", [2],
      "The veterans want their bonus. A different invitation comes to Dawn when Ida Colquhoun sees her ride.", "camp"],
    ["questions", "Magnitogorsk", "Shpak asks why", "SuperSummary · chapter 7, January 1934", [2],
      "Shpak asks why she staged a death. Her answer takes him back to a federal agent who could recognize her.", "shpak"],
    ["fair", "Chicago", "A second Chicago", "SuperSummary · chapters 8 and 16, Chicago in 1933", [2, 3],
      "The fair belongs to another year. Dawn watches an American balloon launch that she will be asked to describe in Russia.", "balloon"],
    ["dinner", "Magnitogorsk", "A question at dinner", "SuperSummary · chapter 17, Central Hotel", [3],
      "At dinner in February 1934 Beria asks Aurora about the Chicago balloon. Two young men here have names Owen will find useful, Proton and Elektron.", "dinner", "brothers"],
    ["task", "Moscow", "Another assignment", "SuperSummary · chapters 19–21, Moscow and the practice ground", [3],
      "After a flight to a country house outside Moscow, Aurora works as an interpreter in the city. She learns her next target is Owen. She plays polo as Katya south of the city, beyond the pin.", "katya", "katya"],
  ]);
  const dispatches = visits("dispatches", [
    ["oslo", "Oslo", "Einar’s puzzle", oslo, [0],
      "The prologue puts Einar in Oslo before the invasion. He cannot reconcile the weight of the water with the size of the vessels. Owen’s story opens six years earlier.", "oslo"],
    ["moscow", "Moscow", "A winter posting", hangar, [0],
      "Owen is posted to Moscow. The hangar where he thinks of signing himself Neutron lies in Kuntsevo, fifteen kilometres west of the city in Part One.", "neutron", "neutron"],
    ["reunion", "Barcelona", "Reunion in Spain", "Kirkus · the search for the earl and the Spanish Civil War", [1],
      "The reviewer sends Owen to Australia in search of the earl. Barcelona is the next place Owen and Aurora meet.", "reunion"],
    ["earl", "Paris", "The earl again", "Kirkus · after Spain", [1],
      "Owen and Aurora meet the Earl of Suffolk again in Paris as interest grows in heavy water. The account leaves the journey from Spain open.", "paris"],
  ]);
  const route = (name, visits, tint, note) => ({ name, visits, stops: visits.map(v => v.place),
    major: true, tint, note, refs: unique(visits.flatMap(v => v.refs)) });
  return {
    name: "Names in the news", anchors, scene, land: { coast },
    sources: [...sources.slice(0, 5), sources[6], ...unique(credits), "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/"],
    note: "Read the scenes in book order. Bob recognizes a name from home. Owen borrows one from his tutors. Only the freight train has a line, a schematic connection between the cities in the chapter 6 guide. North is up. Natural Earth supplies modern coasts and city positions, GeoNames supplies Sausalito and Oslo under CC BY 4.0. Below, the booth, furnace and imagined dispatch are illustrations. Chapter 1 gives the width of the works, with the lake to the west.",
    geography: { chart: "land", climate: "none", survey: true, cartouche: [207, 99], compass: [692, 494],
      scale: { ...fit.scale, label: "1000 km at 48° N" } },
    places: { settlements, titles: labels, regions: {
      "Dawn in America": [46, 240, 520, 301], "Aurora in Russia": [989, 91, 357, 258],
      "Owen in Europe": [795, 141, 420, 300], "Names and places": [42, 620, 1316, 306],
    } },
    passages: [
      cut("Sausalito", "Magnitogorsk", "Chapter 1 opens eleven weeks later. On the ferry Aurora had proposed Yokohama and Vladivostok. She remembers a Siberian train, leaving the sea passage open."),
      cut("Magnitogorsk", "Petrograd", "Chapter 2 turns to childhood."),
      cut("Petrograd", "Magnitogorsk", "Chapter 3 resumes the questioning in 1934."),
      cut("Magnitogorsk", "Chicago", "Chapters 6 and 8 look back to different years in Chicago."),
      { from: "Chicago", to: "Washington", directed: true, mode: "land", via: rail },
      cut("Washington", "Magnitogorsk", "Chapter 7 returns to Shpak’s questions."),
      cut("Chicago", "Magnitogorsk", "Chapter 17 returns to the dinner in February 1934."),
      cut("Magnitogorsk", "Moscow", "Chapter 18 goes back to North Dakota. Chapter 19 takes Aurora to a country house outside Moscow before the city assignment."),
      cut("Oslo", "Moscow", "From Einar’s prologue, Part One steps back six years to Owen."),
      cut("Moscow", "Barcelona", "Kirkus places the polo meeting and the search in Australia before the reunion in Spain."),
      cut("Barcelona", "Paris", "Kirkus places the meeting in Paris after Spain without describing the intervening travel."),
    ],
    books: both([
      "The preview fixes the first two scenes. The later stops follow chapter guides. Petrograd and Leningrad name one city. The Moscow pin locates the assignment, leaving the polo field to the south unplaced.",
      "Einar opens the book. The later reunions follow Kirkus. Neither the Australian search nor the subsequent Norwegian story supplies a route across the map.",
    ], [[route("Dawn and Aurora", aurora, red, "One life in two countries. The return to each American scene interrupts the questioning in Russia.")],
      [route("Einar, then Owen", dispatches, teal, "Einar opens the book in Oslo. Owen takes over in Moscow. The later stops follow Kirkus.")]], [sources.slice(0, 4), [sources[4], sources[6]]]),
  };
}

for (const [id, draw] of [[companion, map], [companion + "-timeline", timeline], [companion + "-names", names]]) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) continue;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = draw();
  const { spec } = writeSheet(dir, { id, companion, title: "Bomb Light", author: "Neal Stephenson",
    category: "Science fiction", preview: [0, 0, 1400, 960], sources, ...sheet });
  const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
  if (anchors) {
    // Give the kit points for its collision test, then bind the city pins and
    // the freight line to the same named anchors for later revisions.
    writeJSON(spec, { ...read(spec), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    writeJSON(path.join(dir, "places.json"), sheet.places);
    const file = path.join(dir, "geography.json"), g = read(file);
    const cities = new Map(Object.entries(anchors).map(([k, xy]) => [xy.join(), k]));
    for (const l of g.lines) l.points = l.points.map(p => cities.get(p.join()) || p);
    writeJSON(file, g);
  }
  const { bytes } = weigh(spec), limit = plateLimit({ geography: read(path.join(dir, "geography.json")) });
  assert.ok(bytes < limit, id);
  console.log(id, bytes, "of", limit);
}


function timeline() {
  // Horizontal units count selected scenes. The vertical steps are ordered
  // bands, so an undated encounter never acquires a day or a travel time.
  const events = [], tracks = [
    { id: "life", label: "Dawn", sublabel: "Family and travel", tint: red },
    { id: "story", label: "Aurora", sublabel: "What she tells", tint: "#80501f" },
    { id: "owen", label: "Owen", sublabel: "Reporting", tint: teal },
    { id: "water", label: "Einar", sublabel: "Oslo", tint: "#5c4681" },
  ];
  const eras = [], segments = [], ticks = [];
  function volume(book, id, dates, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    segments.push({ id, t0, t1, weight: rows.length, mode: "linear", breakAfter: !book });
    eras.push({ id, label: titles[book], dates, t0, t1, segment: id });
    rows.forEach(([key, name, date, t, track, locator, refs, note, tick, role, kind]) => {
      const order = events.length + .5;
      events.push({ id: key, name, t, date, track, segment: "years", order, orderSegment: id,
        readingOrder: events.length + 1, kind: kind || "milestone", narrativeRole: role || "main",
        major: true, books: [titles[book]], locator, refs, note });
      if (tick) ticks.push({ t: order, label: tick, major: true, segment: id });
    });
  }
  volume(0, "dawn", "Prologue to chapter 21", [
    ["diner", "Bob knows her", "October 1933", 5, "story", diner, [0],
      "Dawn is dead, says the girl Bob recognizes. He recalls news from North Dakota and the sound of her father saying Avrora. The explanation for the news comes later.", "Diner", "prologue", "discovery"],
    ["scaffold", "On the scaffold", "Christmas Eve 1933", 6, "life", snow, [0],
      "The chapter heading jumps eleven weeks. Dry snow brings back Montana, but the scaffold moves under Aurora’s feet."],
    ["child", "Named Aurora", "1920–23", 1, "life", "SuperSummary · chapter 2, the communal apartment", [1],
      "The return to childhood explains why Aurora already has a history in the family. The guide calls the city Petrograd.", "Ch. 2", "flashback"],
    ["interview", "Fluent English", "January 1934", 7, "story", "SuperSummary · chapter 3, the Special Department", [1],
      "Aurora must account for her American English. The person she says has died is the American girl she used to be."],
    ["train", "A freight train", "June 1932", 2, "life", "SuperSummary · chapter 6, leaving Chicago", [2],
      "Dawn and her father join the veterans on their way to Washington.", "Ch. 6", "flashback"],
    ["camp", "An invitation", "Washington, 1932", 2, "life", "SuperSummary · chapter 6, the tournament", [2],
      "Ida Colquhoun sees Dawn ride and invites her to play polo.", null, "flashback"],
    ["shpak", "Shpak’s question", "January 1934", 7, "story", "SuperSummary · chapter 7, Shpak questions Aurora", [2],
      "Why fake a death? Aurora wants the American authorities to stop looking. The account of how she did it is still to come.", "Ch. 7", "main", "revelation"],
    ["balloon", "The balloon falls", "Chicago, 1933", 3, "life", "SuperSummary · chapter 16, Soldier Field", [3],
      "Dawn watches the failed American launch. A later request in Russia will make this useful knowledge.", "Ch. 16", "flashback"],
    ["dinner", "Beria asks", "February 1934", 8, "story", "SuperSummary · chapter 17, the hotel dinner", [3],
      "Beria asks Aurora for her account of Chicago. Proton and Elektron attend the dinner."],
    ["escape", "A death staged", "September 1933", 4, "life", "SuperSummary · chapter 18, Fort Sickles", [3],
      "In the guide’s account Dawn prepares her escape from jail in North Dakota. A staged death gives her a way out. The diner scene supplies no date of death.", "Ch. 18", "flashback", "revelation"],
    ["katya", "Katya at polo", "1934", 9, "story", field + " · p. 302, quoted in the guide", [3, 8],
      "At a break in play, Aurora drops her alias and tells Owen her assignment. Stephenson places the close of Polostan in 1934.", "Ch. 21", "main", "revelation"],
  ]);
  volume(1, "owen", "Prologue and the return to 1934", [
    ["oslo", "Einar’s puzzle", "5 March 1940", 13, "water", oslo, [4],
      "The second prologue opens in Oslo before the invasion. Einar expects ordinary water and cannot make sense of the order for canisters.", "Oslo", "prologue", "discovery"],
    ["posting", "Moscow in winter", "Six years earlier", 7, "owen", "Part One · Owen and the Newspaper", [4],
      "The heading takes the reader back six years. The paper needs someone who can make its readers laugh.", "Part One"],
    ["lessons", "Two brothers", "Winter, 1934", 7, "owen", hangar, [4],
      "The brothers Proton and Elektron give Owen an idea. To joke about a neutron he needs help from the Academician and his students."],
    ["neutron", "Neutron", "Winter, 1934", 7, "owen", joke, [4, 5],
      "Owen borrows a particle’s ability to pass unnoticed. He expects readers to supply the comparison with a reporter. The byline is still a proposal. Stephenson credits Peter Fleming for Owen’s early wit.", "Byline", "main", "discovery"],
    ["pact", "They agree", "At polo", 9, "owen", "Kirkus · the proposed romance. SuperSummary · Polostan, chapter 21", [6, 3],
      "The reviewer tells the other side of the encounter. Owen will pretend to fall in love to help Aurora leave the Soviet Union.", "Polo", "main", "convergence"],
    ["search", "A missing earl", "After Russia", 10, "owen", "Kirkus · the Australian assignment", [6],
      "Owen’s assignment sends him looking for the earl in Australia. The review leaves the intervening travel open."],
    ["reunion", "Barcelona", "Spanish Civil War", 11, "owen", "Kirkus · reunion in Spain", [6],
      "The next meeting of Owen and Aurora in this account comes in Barcelona as the civil war breaks out.", "Spain"],
    ["paris", "Paris", "After Spain", 12, "owen", "Kirkus · the Earl of Suffolk in Paris", [6],
      "The couple rejoin the earl. The pursuit of heavy water brings the reader back towards the problem that baffled Einar."],
  ]);
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  function link(from, to, kind, label, note, certainty = "canonical") {
    const a = byId[from], b = byId[to];
    return { from, to, kind, label, shortLabel: label, note, certainty,
      locator: a.locator + " · " + b.locator, books: unique([...a.books, ...b.books]), refs: unique([...a.refs, ...b.refs]) };
  }
  const links = [
    link("diner", "scaffold", "time-jump", "Eleven weeks", "Chapter 1 names the interval between the two scenes. It gives no duration for each stage of the journey."),
    link("diner", "escape", "retrograde", "Behind the news", "Read Bob’s memory of the newspaper against the later flashback. The article itself remains out of sight.", "inferred"),
    link("katya", "pact", "convergence", "One encounter", "The first book ends with Aurora’s disclosure. Kirkus describes the response Owen makes to her plan."),
    link("oslo", "posting", "retrograde", "Six years back", "The heading of Part One measures the reversal from Einar’s prologue."),
    link("lessons", "neutron", "causal", "A pen name", "Owen finds his joke in the very lesson he has had to ask for."),
  ];
  const basis = "Read across in book order. Read up for the order of events. After Polostan closes in 1934, the next prologue jumps to Oslo in March 1940. Part One steps back six years. Stephenson puts the end of the second book around mid-1940.";
  const uncertainty = "Heights group periods. Polo happens once. Kirkus gives the order from Australia through Paris. Paris before Oslo is an interpretation. The Historical Novel Society calls Aurora Owen’s wife without dating the wedding.";
  const travel = "Start with Bob in the diner. Find the September escape far to the right, then follow the return to polo across the two volumes.";
  const routes = titles.map((title, i) => [{
    name: i ? "Einar and Owen" : "The names of Aurora", major: true, tint: i ? teal : red,
    note: i ? "The prologue comes first in the telling. After the byline, Kirkus supplies the encounters and the search for the earl."
      : "Read the interview before the flashbacks explain what the American story conceals.",
    stops: events.filter(e => e.books[0] === title).map(e => e.name), refs: i ? [0, 1, 2] : [0, 1, 2, 3, 4],
  }]);
  const labels = [[1, "Childhood"], [2, "1932"], [3, "Chicago 1933"], [4, "September"], [5, "October"], [6, "Christmas Eve"],
    [7, "Winter 1934"], [8, "February"], [9, "Polo"], [10, "Australia"], [11, "Spain"], [12, "France"], [13, "March 1940"]];
  return {
    name: "Back to 1934", note: basis + " " + uncertainty,
    geography: { chart: "timeline", archetype: "warp", tracks, eras, events, links, cartouche: [218, 38],
      calendar: "Selected scenes and their order in the story", axis: { ticks, label: "Reading order" },
      chronology: { basis, uncertainty, travel, refs: [0, 1, 2, 3, 4, 6, 7, 8] },
      annotations: [
        { at: [245, 245], width: 224, title: "Bob remembers a voice",
          text: "The diner opens in October. Bob has heard her father say Avrora. Chapter 2 reaches back to the family before the reader learns what happened in North Dakota." },
        { at: [526, 292], width: 207, title: "What the interview delays",
          text: "Shpak gets a motive in chapter 7. Only in chapter 18 does the story go back to September and show Dawn preparing her escape." },
        { at: [1028, 637], width: 251, title: "A second beginning",
          text: "After Oslo the clock goes back six years. Owen needs lessons to understand the neutron. He already knows what will make his readers laugh." },
      ],
      warp: { mode: "narrative", readingScale: { segments, unit: "scene", xLeft: 158, xRight: 1368, breakGap: 14 },
        storyScale: { segments: [{ id: "years", t0: 0, t1: 14, mode: "linear" }], unit: "sequence", yTop: 118, yBottom: 862 },
        storyLabel: "Story order", storyTicks: labels.map(([t, label]) => ({ t, label, segment: "years", major: true })) } },
    books: both([
      "The opening scenes follow the preview. The chapter guides supply childhood and the later reversals. The September escape is a staged death.",
      "The sample opens before the invasion of Norway. The later stops follow Kirkus. The author’s account gives the broad span of the manuscript.",
    ], routes, [[...sources.slice(0, 4), sources[8]], [sources[4], sources[6], sources[3]]]),
  };
}


function names() {
  const spec = [];
  let books;
  const add = m => spec.push({ books, ...m });
  const text = (x, y, text, size, style = "label", tint = "ink") =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, weight, tint = "ink", line) => add({ mark: "rule", points, weight, tint, line });
  const card = (id, title, x, y, w, h, size, shape, tint, locator, refs, note, text) =>
    add({ mark: "card", id, title, box: [x - w / 2, y - h / 2, w, h], size, shape, tint, locator, refs, note, text });
  const link = (id, name, from, to, tint, weight, locator, refs, note, more = {}) =>
    add({ mark: "link", id, name, from, to, tint, weight, locator, refs, note, arrow: "end", ...more });
  const border = y => {
    rule([[40, y], [1360, y]], 2.6);
    rule([[40, y + 6], [1360, y + 6]], .85);
  };
  border(185);
  border(663);
  rule([[700, 210], [700, 638]], 1.2);
  // A left margin from the chapter guide, and a right one from the author.
  // The columns inside them follow the diner dialogue and the dispatch.
  books = [titles[0]];
  text(267, 66, "Polostan   ·   October 1933", 16, "heading", "red");
  text(267, 113, "How does Bob know?", 36, "title");
  text(267, 151, "Sausalito   ·   The diner", 22, "caption");
  text(186, 239, "What she says", 16, "heading", "red");
  text(511, 239, "What Bob recalls", 16, "heading");
  card("dawn", "Dawn is dead", 186, 301, 258, 76, 31, "round", "red", diner, [0],
    "The woman Bob knows as Dawn tells him she is dead. Bob can still ask the speaker what he should call her.");
  card("paper", "North Dakota", 511, 301, 257, 76, 27, "page", "ink", diner + " · the newspaper", [0],
    "Bob recalls an article and says he suspected a connection with her. We hear it through Bob. He never produces a death notice.", "A newspaper story");
  link("recollection", "He thought of her", "dawn", "paper", "ink", 2, diner, [0],
    "The mention of death brings a newspaper story to Bob’s mind. It gives him a question about who was involved.");
  card("aurora", "Aurora", 186, 412, 242, 77, 59, "plain", "red", diner + " · the first syllable", [0],
    "She starts to say the Russian form, hesitates and chooses Aurora. Bob has heard her father use the name before.");
  card("avrora", "Avrora", 511, 412, 242, 77, 59, "plain", "red", diner + " · Bob recalls her father", [0],
    "Bob supplies the sound of the v. He remembers father and daughter speaking Russian and accepts Aurora as the name to use now.");
  link("sound", "The same name", "aurora", "avrora", "red", 5, diner + " · Aurora’s hesitation", [0],
    "Her hesitation gives Bob a chance to finish the sound he remembers. This is a change of pronunciation within one life.", { arrow: "both" });
  // Mark just the second letter under each name, as in a printer’s proof.
  for (const x of [186, 511]) rule([[x - 41, 443], [x - 27, 454], [x - 13, 443]], 3.5, "red");
  card("escape", "A staged death", 186, 575, 251, 77, 26, "page", "red",
    "SuperSummary · chapters 7 and 18, the questioning and the escape", [2, 3],
    "The guide gives the motive in chapter 7 and the North Dakota escape in chapter 18. The prologue leaves the date of the purported death open.", "A later explanation");
  card("father", "Her father", 511, 575, 251, 77, 26, "plain", "ink",
    "SuperSummary · chapter 2, Petrograd. Prologue · the diner", [1, 0],
    "Her father calls her Aurora in childhood. Bob recalls the sound years later. The guide’s account of Petrograd does not put Bob in the childhood apartment.", "In Russian");
  link("earlier", "A voice he remembers", "father", "avrora", "ink", 2.6, diner + " · earlier Russian usage", [0],
    "The arrow goes from the earlier use to Bob’s recollection at the diner.", { line: "dotted" });
  link("new-life", "The guide’s account", "escape", "aurora", "red", 2.2,
    "SuperSummary · chapter 18. Prologue · the diner", [3, 0],
    "Planning an escape gives Dawn a reason to go by Aurora. Her father had already given her the name.", { line: "dashed" });

  books = [titles[1]];
  text(1131, 66, "D   ·   Part One", 16, "heading", "teal");
  text(1131, 113, "Who gets the joke?", 36, "title");
  text(1131, 151, "Kuntsevo   ·   The hangar", 22, "caption");
  card("brothers", "Proton and Elektron", 873, 259, 279, 75, 24, "round", "teal", hangar + " · the assistants", [4],
    "Owen learns that the brothers acquired their scientific names after the revolution. The neutron arrived too late for the family naming scheme.", "The brothers");
  card("experts", "The Academician", 1221, 259, 264, 75, 25, "round", "teal", joke, [4],
    "Owen has to ask the Academician and his students about neutrons before he can make a confident joke about one.", "And his students");
  card("owen", "Owen", 1046, 380, 187, 68, 37, "round", "teal", hangar + " · the journalist’s comparison", [4],
    "The idea of passing through a crowd without being deflected suits his idea of a journalist. He tries the comparison on himself.");
  link("opening", "Room for another name", "brothers", "owen", "teal", 2.7, joke, [4],
    "A name the brothers missed gives the visiting reporter one to try.");
  link("lesson", "A lesson for Owen", "experts", "owen", "teal", 2.7, joke, [4],
    "Owen’s tutors describe what a neutron can pass through. His next move is to imagine what a reporter can pass through.");
  card("neutron", "Neutron", 1046, 495, 284, 84, 51, "page", "teal", joke, [4],
    "The paper keeps its correspondents anonymous but allows an amusing byline. Owen proposes Neutron for his next dispatch. We have yet to see it in print.", "His proposed byline");
  link("proposal", "Owen’s proposed byline", "owen", "neutron", "teal", 3.8, joke, [4],
    "The byline is his plan. The joke depends on the reader connecting this new name with the way a reporter moves.", { line: "dotted" });
  // Two little banks of type flank the proposed signature.
  for (const x of [750, 1218]) {
    for (const [i, end] of [107, 82, 113, 99, 92, 111, 65].entries()) {
      rule([[x, 462 + i * 11], [x + end, 462 + i * 11]], i ? 1.4 : 3, "teal");
    }
  }
  card("readers", "His readers", 1046, 609, 310, 74, 31, "plain", "ink", joke + " · the Readership", [4, 5],
    "Owen assumes his readers will recognize the joke. In his essay on Peter Fleming, Stephenson describes a privileged audience used to this sort of understatement.", "He counts on a shared sense of humour");
  link("expected", "What readers supply", "neutron", "readers", "teal", 3.8, joke, [4],
    "Owen imagines their response in advance. Part One gives no reply from a reader.", { line: "dotted" });

  books = titles;
  text(700, 711, "A private exchange at polo", 18, "heading");
  card("katya", "Katya", 470, 782, 214, 77, 37, "round", "red", field, [3],
    "Aurora goes by Katya on the polo field south of Moscow. During a break she drops the disguise and confides in Owen.", "Aurora’s playing name");
  card("partner", "Owen at polo", 929, 782, 214, 77, 26, "round", "teal", field + " · Kirkus on the pact", [3, 6],
    "The correspondent is supposed to be a target. She makes him a partner in the deception.", "Her assigned target");
  link("secret", "What Aurora tells Owen", "katya", "partner", "red", 3.5,
    field + " · p. 302 as quoted in the guide", [3],
    "Out of earshot, Aurora tells Owen the secret police have ordered her to seduce him. She is asking for his help to leave the country.",
    { label: "Her assignment", size: 21, side: "above" });
  link("romance", "The proposed romance", "partner", "katya", "teal", 2.8,
    field + " · Kirkus on the staged courtship", [3, 6],
    "Owen agrees to act the part of a man in love, hoping her superiors will send her after him.",
    { bend: "arc", via: [[700, 895]], line: "dotted", label: "He agrees to feign love", size: 20, side: "below" });
  books = [titles[1]];
  card("marriage", "His wife", 203, 774, 222, 74, 27, "page", "ink",
    "Historical Novel Society · Norway and Jacques Allier", [7],
    "The later review identifies Aurora as Owen’s wife when discussing their Norwegian story. It supplies no wedding date.", "A later review");
  card("fleming", "Peter Fleming", 1198, 774, 239, 74, 27, "page", "ink",
    "Stephenson · Peter Fleming, on the early voice and Brazilian Adventure", [5],
    "Stephenson borrows Fleming’s confidence in the reader for Owen’s early dispatches. The customs episode in Rio belongs to Fleming. Owen’s tone grows more serious.", "Stephenson on Owen’s wit");
  text(203, 852, "No wedding date", 21, "caption");
  text(1198, 852, "Rio belongs to Fleming", 21, "caption");
  return {
    name: "Under another name", sources: sources.slice(0, 8),
    note: "Compare Aurora’s first syllable with the one Bob remembers. Then follow Owen’s lesson into his proposed byline. In both scenes a listener supplies something a speaker can leave unsaid. At polo Aurora has to tell Owen outright. Dots mark a remembered voice or an imagined performance. The dashed arrow brings in the chapter guide.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 99], spec },
    books: both([
      "The Sausalito conversation follows the opening preview. The staged death, the polo alias and the page reference come from chapter guides.",
      "The byline remains a proposal in Part One. Kirkus describes a planned romance. A review supplies the later marriage without a date.",
    ], [[], []], [sources.slice(0, 4), sources.slice(4, 8)]),
  };
}
