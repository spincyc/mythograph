// node tools/generators/eighty-days.js [data/eighty-days[-timeline|-itinerary]]
// One eastward turn, one arrival at the station, two readings of its date.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const M = require("../kit/map");
const K = require("../kit/shapes");
const { person } = require("../kit/figures");
const { world: shore } = require("../../examples/kit/eighty-days-coast.json");
const work = "around-the-world-in-eighty-days";
const plate = require("../../data/plates/travel.json")[work];
const coordinates = require("../../data/volume-locations.json")[work];
const { events: passages } = require("../../research/expansion-v3/eighty-days.json");
const group = "eighty-days";
const title = "Around the World in Eighty Days";
const sources = plate.sources.map(([, url]) => url);
const common = { title, author: "Jules Verne", companion: group, category: "Literary & historical",
  preview: [0, 0, 1400, 960], sources };
const books = (routes, limits = plate.limit) => [{ title, limits, sources, routes }];
const blue = "#205473", red = "#973a30", green = "#296047", ochre = "#86551e";
const passage = Object.fromEntries(passages.map(e => [e.id, e]));
function evidence(keys, note) {
  const refs = new Set();
  const parts = keys.split(" ").map(key => {
    if (key.startsWith("L")) {
      refs.add(0);
      return "Towle " + key.slice(1).replace("/", ", L");
    }
    const { locator } = passage[key];
    const row = plate.events.find(e => e[0].startsWith(locator));
    assert.ok(row, locator);
    refs.add(row[3] - 1);
    return locator;
  });
  return { locator: parts.join(" · "), refs: [...refs], note };
}
const departure = "Fogg consults his pocket almanac. On Saturday 21 December he must be back in the same room of the Reform Club by 8.45 p.m. The train leaves London at that hour on 2 October.";
const conflicting = "In Fogg’s notebook 9 October is Wednesday. A few lines later the narrator calls it Friday. Fogg records no gain or loss.";
const early = "The repairs end early. The clerk tells Passepartout the Carnatic will sail this evening. Fix keeps him from taking that news to Fogg.";
const solo = "Passepartout sails without Fogg and Aouda. The changed sailing in XIX and the empty quay next morning imply 6 November. XXII gives 7 November at 6.30 p.m.";
const split = "Fogg and Aouda find the Carnatic gone. With Fix they board the pilot boat Tankadere. Her distress signal brings a steamer alongside off Shanghai. The transfer comes to light only in XXIV.";
const watch = "At the 180th meridian the ship’s clock and Passepartout’s London watch both show nine. The twelve-hour face makes morning and evening look alike.";
const arrival = "The station clocks read 8.50 p.m. Fogg thinks it is Saturday and counts a loss of five minutes. He goes home. The wager requires him to reach the club.";
const proposal = "Aouda asks Fogg to marry her. At 8.05 p.m. the couple send Passepartout to ask the Reverend Samuel Wilson for a wedding tomorrow. They think tomorrow is Monday.";
const errand = "Passepartout leaves Wilson at 8.35 and runs home in three minutes. Tomorrow is Sunday. Today is still Saturday, and the wager is still alive.";
const finish = "The door opens at second 57. Fogg appears before second 60. The retelling in XXXVII gives the time to the minute as 8.45 p.m.";
const margin = "The narrator changes the station date to Friday 20 December. From Friday at 8.50 p.m. to Saturday at 8.45 p.m. the interval is 23 hours 55 minutes.";
const doubt = "The London watch has no date. Verne explains the extra day but leaves open why nobody checked the weekday sooner.";
const crossing = "XXIV · The two edges mark a single crossing. Its latitude is a drawing convention.";
const soloKeys = "hk change miss solo";
const splitKeys = "miss LXX/4055–4083 signal transfer";

// Engraved dials for the station reading and the limit fixed by the contract.
// Both show evening times. The day can only be read outside the dial.
function dial(x, y, minute) {
  const { place, group, line, shape, ring, turned, times } = K;
  function hand(angle, length, w) {
    const outline = [[0, 10], [-w, -length * .61], [0, -length], [w, -length * .61]];
    return shape(turned(outline, angle), "metal", "#302520");
  }
  return place(group(
    shape(ring(0, 0, 99, 99, 72), "metal", "#ad823f"),
    shape(ring(0, 0, 93, 93, 72), "interior", "#fff4d6"),
    times(60, i => {
      const hour = !(i % 5);
      return line(turned([[0, -90], [0, hour ? -74 : -85]], 6 * i), hour ? 3.4 : 1);
    }),
    hand((8 + minute / 60) * 30, 54, 5), hand(6 * minute, 80, 3.6),
    shape(ring(0, 0, 6), "metal", "#b47d24")
  ), x, y);
}

function map() {
  const frame = M.flat([34, 27, 1332, 666], [-180, -90, 180, 90]);
  const controls = [], anchors = {}, settlements = {}, estimates = {};
  function city(id, dx, dy, kind = "port", major = false, minZoom = 1) {
    const [lon, lat] = coordinates[id];
    const at = frame.at(lon, lat);
    anchors[id] = at;
    controls.push({ id, lon, lat, at });
    settlements[id] = { at, offset: [dx, dy], kind, ...(major && { major }), ...(minZoom > 1 && { minZoom }) };
  }
  city("London", 12, -13, "capital", true);
  city("Paris", -10, 10, "city", false, 2);
  city("Turin", 8, 7, "city", false, 2);
  city("Brindisi", 10, -6);
  city("Suez", 12, 1);
  city("Aden", -13, 9);
  city("Bombay", -12, -7);
  city("Allahabad", -10, -8, "city", false, 2);
  city("Benares", 8, -8, "city", false, 3);
  city("Calcutta", 6, -12);
  city("Singapore", -12, 7);
  city("Hong Kong", -9, -9, "port", true);
  city("Yokohama", -10, -12, "port", true);
  city("San Francisco", -10, 17, "port", true);
  city("Ogden", -9, -8, "city");
  city("Medicine Bow", -8, -9, "city", false, 2);
  city("Fort Kearney", -9, 15, "fortress", false, 2);
  city("Omaha", -11, 18, "city");
  city("Chicago", -6, -11, "city");
  city("New York", 10, 14, "port", true);
  city("Queenstown", -8, 11, "port", false, 2);
  city("Dublin", -8, -7, "port", false, 2);
  city("Liverpool", -10, -10, "port", false, 1.7);
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 0, scale: { distance: 3000, units: "km" } });
  assert.ok(fit.maxResidual < .1 && !fit.inversions.length);

  const [east, lat1] = coordinates.Yokohama, [west, lat2] = coordinates["San Francisco"];
  const seam = lat1 + (lat2 - lat1) * (180 - east) / (360 + west - east);
  const leaving = "180° from Japan", entering = "180° towards America";
  for (const [id, lon] of [[leaving, 180], [entering, -180]]) {
    estimates[id] = anchors[id] = frame.at(lon, seam);
  }

  const routes = [], paths = [], ink = [];
  function route(id, name, time, tint, note, rows) {
    const visits = rows.map(([key, place, label, refs, text, event, item]) => ({
      id: id + "/" + key, place, label, ...evidence(refs, text),
      links: [
        ...(event ? [{ label: "Read the sequence", hash: "#" + group + "-timeline?event=" + event }] : []),
        ...(item ? [{ label: "Follow the errand", hash: "#" + group + "-itinerary?item=" + item }] : []),
      ],
    }));
    routes.push({ name, time, tint, note, major: true, refs: [0], stops: visits.map(v => v.place), visits });
  }
  // Bends are graphic guides between the named places, never observations.
  function leg(from, to, mode, guides = [], only) {
    const a = anchors[from], b = anchors[to];
    const via = guides.length ? guides.map(p => frame.at(...p)) : [a.map((n, i) => K.round((n + b[i]) / 2))];
    paths.push({ from, to, via, mode, directed: true, ...(only && { names: [only] }) });
    const points = [a, ...via, b];
    ink.push(K.line(points, only === "Passepartout" ? 2.8 : 2, only === "Passepartout" ? "cable" : mode === "sea" ? "canal" : "wall"));
  }
  route("out", "Fogg and Passepartout", "III–XIX", blue,
    "The timetable in III allows three days for a through train across India. The rails run out at Kholby. On the way to Allahabad a third traveller joins them.", [
      ["start", "London", "The almanac", "terms start", departure, "terms"],
      ["paris", "Paris", "A change of train", "paris", "The notebook gives 7.20 a.m. for arrival and 8.40 for departure on 3 October."],
      ["turin", "Turin", "Over Mont Cenis", "turin", "Fogg records a morning stop on 4 October."],
      ["brindisi", "Brindisi", "Aboard the Mongolia", "brindisi", "An hour separates the four o’clock arrival and the sailing on 5 October."],
      ["log", "Suez", "Which weekday?", "log", conflicting, "log"],
      ["aden", "Aden", "Fifteen hours ahead", "aden", "The Mongolia arrives on the evening of 14 October. Her four hours for coal were already in the plan."],
      ["bombay", "Bombay", "Time in hand", "bombay shoes", "The Mongolia beats the schedule by two days. On Malabar Hill Passepartout loses his shoes.", "bombay"],
      ["gift", "Allahabad", "Back to the rails", "gap elephant rescue gift", "The line ends at Kholby. The party takes an elephant and rescues Aouda at Pillaji. At Allahabad Fogg gives Kiouni to the guide. Both earlier sites remain unplaced.", "rescue"],
      ["part", "Benares", "A farewell", "part", "Sir Francis Cromarty leaves the party here."],
      ["bail", "Calcutta", "The margin spent", "calcutta bail", "The travellers have used up the time gained at Bombay. The charge concerns Malabar Hill. Fogg posts bail and the party sails."],
      ["shore", "Singapore", "A walk ashore", "singapore", "The Rangoon has gained half a day. Aouda and Fogg go ashore."],
      ["relative", "Hong Kong", "An absent cousin", "hk LXVIII/3540–3571", "The broker says Jeejeeh has moved to Europe. Aouda will travel on with Fogg.", "relative"],
    ]);
  leg("London", "Paris", "land");
  leg("Paris", "Turin", "land");
  leg("Turin", "Brindisi", "land", [[11, 44]]);
  leg("Brindisi", "Suez", "sea", [[20, 36], [31, 32]]);
  leg("Suez", "Aden", "sea", [[38, 21], [43, 12.5]]);
  leg("Aden", "Bombay", "sea", [[55, 13.5]]);
  leg("Bombay", "Allahabad", "land");
  leg("Allahabad", "Benares", "land");
  leg("Benares", "Calcutta", "land");
  leg("Calcutta", "Singapore", "sea", [[90, 17], [97, 6], [101, 2]]);
  leg("Singapore", "Hong Kong", "sea", [[106, 4], [112, 13]]);
  route("pilot", "Fogg and Aouda", "XX–XXI, XXIV", blue, split, [
    ["quay", "Hong Kong", "The empty quay", "miss bargain", "Fogg misses the Carnatic. Bunsby proposes a way to catch the American steamer.", "miss", "quay"],
    ["transfer", "Yokohama", "The second arrival", "signal transfer second", "The ship that answers the signal off Shanghai brings Fogg, Aouda and Fix to Yokohama on 14 November. The map leaves the transfer offshore.", "transfer", "answer"],
  ]);
  route("carnatic", "Passepartout", "XIX, XXII–XXIII", red, solo, [
    ["news", "Hong Kong", "Earlier sailing", soloKeys, solo, "solo", "notice"],
    ["circus", "Yokohama", "The first arrival", "first reunion", "Passepartout lands on 13 November. He spots his master from the human pyramid at the circus and the act falls apart.", "reunion", "circus"],
  ]);
  leg("Hong Kong", "Yokohama", "sea", [[119, 23], [122, 29.5], [125, 31], [131, 32]], "Fogg and Aouda");
  leg("Hong Kong", "Yokohama", "sea", [[118, 20], [123, 20], [133, 26]], "Passepartout");
  route("east", "The reunited party", "XXIII–XXXVII", green,
    "The General Grant carries the three travellers east. A watch that agrees with the ship’s clock midway round the world cannot give them a weekday at home.", [
      ["sail", "Yokohama", "All aboard", "reunion LXXIV/4938–4945", "Just in time, the three travellers board the steamer together. Passepartout still wears his stage wings and long nose.", "reunion"],
      ["meridian", leaving, "Two nines", "dial", watch + " " + crossing, "dial"],
      ["resume", entering, "The same instant", "dial", crossing + " Continue east on the General Grant.", "dial"],
      ["rail", "San Francisco", "No day lost", "golden rail", "The narrator reports no change against the timetable when the General Grant reaches San Francisco. The travellers take the train."],
      ["ogden", "Ogden", "A six-hour stop", "ogden", "While the train stands here for six hours, the party spends two in Salt Lake City. The excursion falls inside the stop.", null, "train"],
      ["bridge", "Medicine Bow", "Over the bridge", "bridge", "The bridge collapses after the train crosses. The mark locates the town. The bridge site is uncertain."],
      ["rescue", "Fort Kearney", "A train gone", "halt return", "The train stops near the station. Fogg brings Passepartout back and finds the train gone. The mark locates the historical fort across the river."],
      ["sledge", "Omaha", "Mudge’s sledge", "sledge", "A sledge brings the party to Omaha just in time for a train."],
      ["change", "Chicago", "A rapid change", "chicago", "At four on 10 December Fogg changes trains for the east coast."],
      ["fare", "New York", "A berth for Bordeaux", "pier fare", "At the Hudson terminus the China has been gone for 45 minutes. In New York Fogg then buys passage on the Henrietta for Bordeaux. The city mark stands for the later bargain."],
      ["irish", "Queenstown", "The hull left behind", "hulk irish", "After burning the woodwork of the Henrietta for fuel, the travellers take the Irish shortcut. Queenstown is now Cobh."],
      ["ferry", "Dublin", "Back to sea", "ferry", "The party reaches Dublin by train at dawn and takes the steamer."],
      ["diary", "Liverpool", "Day eighty?", "arrest diary release", "Fix arrests Fogg. The diary gives Saturday at 11.40 a.m. On his release Fogg misses the express and orders a special train.", "diary"],
      ["station", "London", "Five minutes late?", "arrival proposal errand finish explain", "Fogg reads 8.50 as five minutes late. After Aouda proposes, Passepartout learns tomorrow is Sunday. The station arrival was Friday. Fogg reaches the club in the last seconds of Saturday.", "arrival", "home"],
    ]);
  leg("Yokohama", leaving, "sea");
  paths.push({ from: leaving, to: entering, directed: true, break: crossing });
  leg(entering, "San Francisco", "sea");
  const cities = ["San Francisco", "Ogden", "Medicine Bow", "Fort Kearney", "Omaha", "Chicago", "New York"];
  cities.slice(1).forEach((c, i) => leg(cities[i], c, "land"));
  leg("New York", "Queenstown", "sea", [[-62, 41], [-43, 46], [-22, 50]]);
  leg("Queenstown", "Dublin", "land");
  leg("Dublin", "Liverpool", "sea");
  leg("Liverpool", "London", "land");

  const { group: draw, line, shape, ring, arc } = K;
  const scene = draw(
    ink,
    // Eastward chevrons at the cut and in the Atlantic.
    [[88, estimates[entering][1]], [1344, estimates[leaving][1]], [534, 191]].map(([x, y]) =>
      shape([[x - 7, y - 5], [x + 7, y], [x - 7, y + 5], [x - 4, y]], "metal", blue)),
    [601, 607].map(y => line([[31, y], [1369, y]], y === 601 ? 2 : .8)),
    dial(190, 767, 50), dial(1210, 767, 45),
    line(arc(700, 787, 109, 106, 180, 360, 48), 1.4, "cable"),
    person(659, 850, { scale: 9, dress: "gown", pose: "reach", tint: red, hat: "hair" }),
    person(741, 850, { scale: 9, pose: "reach", dress: "coat", flip: true, tint: blue, hat: "hair" }),
    line([[598, 851], [802, 851]], 2),
    [438, 962].map(x => draw(
      line([[x - 62, 795], [x + 62, 795]], 1.4, "cable"),
      shape(ring(x, 795, 4), "metal", ochre))),
  );
  const titles = {};
  function label(text, x, y, size, kind = "chamber", angle = 0) {
    titles[text] = { at: [x, y], size, kind, ...(angle && { angle }) };
  }
  label("North America", 333, 152, 17, "polity");
  label("North Atlantic", 545, 245, 17, "sea", -9);
  label("Asia", 1040, 163, 21, "polity");
  label("Africa", 743, 337, 17, "polity");
  label("Indian Ocean", 933, 443, 17, "sea");
  label("180° · One crossing", 128, 262, 14, "sea");
  label("General Grant", 1292, 262, 14, "sea");
  label("Ship and watch show nine", 131, 286, 17);
  label("Morning and evening", 131, 308, 14, "warning");
  label("Four minutes per degree", 712, 538, 15);
  label("A day gained going east", 712, 570, 22, "polity");
  label("Friday · 20 December", 190, 648, 17, "polity");
  label("Saturday · 21 December", 1210, 648, 17, "polity");
  label("Station · 8.50 p.m.", 190, 904, 19);
  label("Club deadline · 8.45 p.m.", 1210, 904, 19);
  label("By Fogg’s calendar", 438, 731, 18);
  label("5 minutes late", 438, 774, 26, "warning");
  label("He goes home", 438, 832, 17);
  label("Aouda proposes", 700, 653, 26, "polity");
  label("A wedding tomorrow?", 700, 890, 19);
  label("Passepartout learns it will be Sunday", 700, 922, 17, "warning");
  label("From station to deadline", 962, 731, 17);
  label("23 hours 55 minutes", 962, 774, 22, "warning");
  label("He wins by seconds", 962, 832, 17);
  const coast = M.shores(frame, shore, { smallest: 16 }).map(r => M.simplify(r, .95)).filter(r => r.length >= 3);
  const refs = [...new Set(controls.map(c => coordinates[c.id][3]))];
  return {
    name: "The missing day", anchors, scene,
    sources: [...sources, "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/", ...refs],
    note: "Follow the route east from London. The Carnatic takes Passepartout alone on the dashed branch. At 180° continue at the opposite edge. Below, the two dials show the station reading and the club deadline, with the dates restored by XXXVII. Aouda’s proposal in XXXV sends Passepartout to check a wedding date. His answer sends Fogg to the club. The engraving imagines the couple’s appearance. Natural Earth supplies the simplified modern coast and city references. GeoNames (CC BY 4.0) supplies Medicine Bow, Fort Kearney and Queenstown. Routes between places are schematic. Both Pacific ends share one estimated latitude. Only the equator takes the scale shown.",
    geography: { chart: "land", climate: "none", compass: [1297, 397], cartouche: [201, 382],
      scale: { ...fit.scale, label: "3000 km at the equator" }, symbolScale: .79 },
    land: { coast }, passages: paths,
    places: { settlements, estimates, titles, regions: {
      "The eastward circuit": [14, 14, 1372, 587], "Two evenings in London": [14, 608, 1372, 337],
      "Separate passages": [1067, 172, 251, 185], "Through India": [904, 200, 184, 162],
    } },
    books: books(routes, plate.limit + " The map uses the nearest city or historical fort for orientation. The London mark covers the station, Saville Row and the Reform Club. " + doubt),
  };
}

function timeline() {
  // t follows the journey. The second account of the London arrival has
  // the same t as the first. readingOrder preserves the late disclosure.
  const rows = [
    ["terms", 1, "club", "The almanac", "2 October", "terms start", departure],
    ["log", 2, "fogg", "Wednesday or Friday?", "9 October", "log", conflicting, "milestone", "disputed"],
    ["bombay", 3, "fogg", "Two days ahead", "20 October", "bombay", "Fogg enters a gain of two days. The Mongolia was due at Bombay on the 22nd."],
    ["gap", 4, "club", "No through train", "Kholby", "terms gap", "The club’s timetable allows three days by rail from Bombay to Calcutta. The conductor says fifty miles of line have yet to be built.", "discovery"],
    ["spare", 5, "fogg", "Twelve hours to give", "Near Pillaji", "LXII/2275–2294", "Learning what is planned for dawn, Fogg offers the time he can spare to rescue the young widow. Twelve hours is his allowance for the attempt."],
    ["rescue", 6, "aouda", "Aouda rescued", "Pillaji", "rescue", "Passepartout poses as the dead rajah. He brings Aouda out alive. She leaves with the travellers.", "convergence"],
    ["relative", 7, "aouda", "The cousin gone", "Hong Kong", "hk LXVIII/3540–3571", "Jeejeeh has left for Europe. Instead of leaving Aouda with him, Fogg asks for a third cabin."],
    ["news", 8, "jean", "An earlier sailing", "Hong Kong", "change LXIX/3842–3851", early, "discovery"],
    ["miss", 10, "fogg", "The empty quay", "Next morning", "miss bargain", "Fogg finds neither servant nor steamer. Bunsby proposes a way to overtake a different ship.", "divergence"],
    ["signal", 11, "fogg", "A distress signal", "Off Shanghai", "signal", "A flag and the pilot boat’s cannon signal the departing steamer. The chapter ends before the answer."],
    ["solo", 9, "jean", "Alone on the Carnatic", "6 or 7 November", soloKeys, solo, "divergence", "disputed"],
    ["first", 13, "jean", "First in Yokohama", "13 November", "first", "The Carnatic enters port at dawn. Passepartout must manage without money or his master."],
    ["reunion", 15, "aouda", "At the circus", "14 November", "reunion second", "Aouda and Fogg recover Passepartout just in time to board the steamer. The reader has yet to learn how they arrived.", "convergence"],
    ["transfer", 12, "aouda", "The ship answers", "Off Shanghai", "transfer", "The narrative returns to the signal. Fogg, Aouda and Fix transfer to the steamer and set out for Nagasaki and Yokohama.", "revelation"],
    ["second", 14, "fogg", "A day behind him", "14 November", "second", "Fogg learns that Passepartout reached Yokohama the day before."],
    ["dial", 16, "jean", "Nine on both dials", "23 November", "dial", watch, "discovery"],
    ["pier", 17, "fogg", "The China gone", "11 December", "pier", "The train reaches the Hudson pier three quarters of an hour after the China sailed."],
    ["diary", 19, "fogg", "Day eighty?", "Liverpool", "arrest diary", "Fix arrests Fogg. The diary gives Saturday 21 December at 11.40 a.m. The later correction puts the return a day earlier."],
    ["arrival", 20, "fogg", "Five minutes late?", "8.50 p.m.", "arrival LXXXV/7470–7478", arrival],
    ["proposal", 21, "aouda", "Aouda proposes", "That evening", "proposal", proposal],
    ["monday", 22, "jean", "A wedding tomorrow", "8.05 p.m.", "proposal", "Passepartout hurries off to arrange a Monday wedding. The club is still waiting."],
    ["strand", 18, "club", "Strand arrested", "17 December", "strand", "Only now does the narrator name the robber caught in Edinburgh. Fix’s suspect is clear. Fogg never travels there."],
    ["finish", 25, "club", "The club door opens", "8.44.57 p.m.", "finish explain", finish, "convergence"],
    ["wilson", 23, "jean", "Wilson at last", "8.35 p.m.", "errand", "The clergyman was out. After a wait of a good twenty minutes Passepartout tears away from the house without his hat."],
    ["errand", 24, "jean", "Tomorrow is Sunday", "Three minutes later", "errand LXXXVII/7860–7866", errand, "revelation"],
    ["explain", 20, "club", "Friday regained", "20 December", "terms arrival explain", margin + " At four minutes per degree the eastward turn accounts for a full day.", "revelation"],
    ["credit", 26, "fogg", "Fogg credits Aouda", "That evening", "marry", "The wager won, Fogg tells Aouda that her proposal sent his servant to Wilson and led to the discovery."],
    ["marry", 27, "aouda", "The wedding", "48 hours later", "marry", "The man who brought Aouda out of danger at Pillaji gives her away."],
  ];
  const events = rows.map(([id, t, track, name, date, key, note, kind = "milestone", certainty = "canonical"], i) => ({
    id, t, readingOrder: i + 1, track, name, date, kind, certainty, major: true, books: [title],
    segment: "scenes", ...evidence(key, note),
  }));
  const pairs = [
    ["terms", "gap", "Three days by rail?", "The newspaper assumes a through railway.", "foreshadow"],
    ["news", "miss", "Undelivered", "The message about the new sailing fails to reach Fogg.", "causal"],
    ["signal", "transfer", "The answer", "The steamer sees the signal. XXIV supplies the answer withheld at the end of XXI.", "causal"],
    ["dial", "explain", "Two turns of the hands", "At 180° the dial hides twelve hours. Back in London it hides twenty-four.", "foreshadow"],
    ["proposal", "monday", "Ask Wilson", "Fogg sends Passepartout out because Aouda asks to marry him.", "causal"],
    ["errand", "finish", "To the club", "News of the weekday sends Fogg racing to the club.", "causal"],
    ["rescue", "marry", "Passepartout’s part", "The narrator recalls the rescue as Passepartout gives Aouda away.", "convergence"],
  ];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const links = pairs.map(([from, to, label, note, kind]) => ({
    from, to, label, note, kind, refs: [0], books: [title], locator: byId[from].locator + " · " + byId[to].locator,
  }));
  const basis = "Towle III fixes the deadline. Each step follows a selected scene in the journey. The station clocks in XXXIV and the correction in XXXVII describe one arrival. Switch to chapter order to see the club door open before the wedding errand is explained.";
  const uncertainty = "Keep both weekdays at Suez and both dates for the Carnatic. The story gives a three-second window for Fogg’s appearance at the club. " + doubt;
  const tracks = [
    ["club", "The wager", "Terms and reckoning", ochre],
    ["fogg", "Fogg", "Time in hand", blue],
    ["jean", "Passepartout", "Watch and errands", green],
    ["aouda", "Aouda", "Two rescues", red],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  return {
    name: "Tomorrow is Sunday",
    note: "Read down the station column. The narrator’s Friday and Fogg’s Saturday share the same clock reading. Read on to see whose question gets Fogg to the club.",
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "1872 · Selected scenes", cartouche: [300, 41],
      chronology: { basis, uncertainty, travel: "In XXXVII Fogg credits Aouda. Her proposal sends Passepartout to Wilson, where he learns tomorrow is Sunday. The station arrival left them 23 hours 55 minutes. Scene spacing shows sequence only.", refs: [0] },
      scale: { unit: "scene", xLeft: 162, xRight: 1350, segments: [{ id: "scenes", mode: "linear", t0: 0, t1: 28, weight: 1 }] },
      eras: [[0, 6.5, "The time to save Aouda"], [6.5, 15.5, "Two ways to Yokohama"], [15.5, 20.5, "The wrong day"], [20.5, 28, "The time to save Fogg"]]
        .map(([t0, t1, label], i) => ({ id: "part-" + i, t0, t1, label, segment: "scenes" })),
      axis: { ticks: [[1, "London"], [5, "India"], [9, "Hong Kong"], [14, "Yokohama"], [17, "Hudson"], [20, "Station"], [23, "Wilson"], [25, "Club"]]
        .map(([t, label]) => ({ t, label, segment: "scenes", major: true })) },
      tracks, events, links,
      dynamic: { defaultProjection: "story", projections: ["story", "reading"], timeUnit: "Scene", bookOrder: [title],
        presets: [{ id: "journey", label: "Journey order", projection: "story" }, { id: "chapters", label: "Chapter order", projection: "reading" },
          { id: "errands", label: "Two errands", projection: "story", trackIds: ["jean", "aouda"] }] },
    },
    books: books([{ name: "Two rescues", refs: [0], major: true, note: "In XII Fogg offers twelve hours for the rescue. In XXXVII he credits Aouda with recovering a day.",
      stops: ["spare", "rescue", "arrival", "proposal", "monday", "wilson", "errand", "finish", "credit", "marry"].map(id => byId[id].name) }], uncertainty),
  };
}

function itinerary() {
  const stations = [
    ["office", "Steamer office", "Hong Kong"],
    ["harbour", "The quay", "Hong Kong"],
    ["signal", "Off Shanghai", "Transfer at sea"],
    ["port", "Yokohama", "Two arrivals"],
    ["theatre", "The circus", "Reunion"],
    ["ogden", "Ogden", "Main line"],
    ["salt", "Salt Lake City", "Branch line"],
    ["row", "Saville Row", "London"],
    ["parson", "Wilson’s house", "Wedding errand"],
    ["club", "Reform Club", "The wager"],
  ].map(([id, name, sublabel], i) => ({ id, name, sublabel, row: i + 1 }));
  const travelers = [
    ["jean", "Passepartout", red], ["couple", "Fogg and Aouda", blue],
    ["rail", "Train", ochre], ["party", "Passengers", green],
    // Start fresh paths for London. Joining either traveller across the hour
    // comparison would send a line through an unrelated stay.
    ["messenger", "Passepartout in London", red], ["fogg", "Fogg", blue],
  ].map(([id, name, color]) => ({ id, name, color }));
  const panels = [
    { id: "japan", label: "The missed sailing", unit: "step", min: 1, max: 9 },
    { id: "stays", label: "Time at each stop", unit: "hour", min: 0, max: 6 },
    { id: "london", label: "The wedding errand", unit: "step", min: 1, max: 7 },
  ];
  const samples = [];
  function mark(panel, travelerId, stationId, position, id, kind, label, keys, note, extra = {}) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const source = evidence(keys, note);
    samples.push({ id, travelerId, stationId, position, panelId, clock, unit, order: samples.length + 1, kind, label,
      evidence: "primary", books: [title], ...source, ...extra });
    const row = stations.find(s => s.id === stationId);
    if (!row.note) row.note = source.locator + " · " + note;
  }
  mark(0, "jean", "office", 1, "notice", "stop", "New sailing", "change LXIX/3842–3851", early);
  mark(0, "jean", "harbour", 2, "sail", "departure", "Carnatic", soloKeys, solo, { evidence: "disputed" });
  mark(0, "couple", "harbour", 3, "quay", "stop", "Too late", "miss", "The pair learn only next morning that the ship sailed the evening before.");
  mark(0, "couple", "harbour", 4, "pilot", "departure", "Tankadere", "bargain LXX/4055–4108", "Bunsby offers to intercept the American steamer. The couple leave with Fix on the pilot boat.");
  mark(0, "couple", "signal", 5, "answer", "elapsed", "Flag answered", "signal transfer", split);
  mark(0, "jean", "port", 6, "first", "arrival", "13 November", "first", "The Carnatic reaches Yokohama at dawn. Passepartout needs to earn his keep.");
  mark(0, "couple", "port", 7, "second", "arrival", "14 November", "second", "Fogg checks aboard the Carnatic and learns of his servant’s earlier arrival.");
  mark(0, "jean", "theatre", 8, "perform", "stop", "In the pyramid", "reunion LXXIV/4915–4921", "Passepartout is supporting the human pyramid when he sees Fogg.");
  mark(0, "couple", "theatre", 9, "circus", "stop", "Reunited", "reunion LXXIV/4915–4925", "The sight of his master makes Passepartout move. The act collapses. The three travellers can sail together.");
  mark(1, "rail", "ogden", 0, "train", "dwell", "Train at rest", "ogden", "The train stands at Ogden for six hours. This bar starts at the beginning of the rail stop.", { end: 6 });
  mark(1, "party", "salt", 0, "visit", "dwell", "Excursion", "ogden", "The visit takes two hours within the six at Ogden. This bar measures from arrival in Salt Lake City. The length of the branch journey remains open.", { end: 2 });
  mark(2, "messenger", "row", 1, "monday", "departure", "8.05 · Monday?", "proposal", proposal);
  mark(2, "messenger", "parson", 2, "wait", "stop", "Wilson is out", "errand", "Passepartout must wait a good twenty minutes for Wilson. The text gives no exact arrival time at his house.");
  mark(2, "messenger", "parson", 3, "run", "departure", "8.35 · He runs", "errand", "Passepartout leaves the clergyman’s house without his hat and races home.");
  mark(2, "messenger", "row", 4, "home", "arrival", "Sunday tomorrow", "errand", errand);
  mark(2, "fogg", "row", 5, "cab", "departure", "Into a cab", "LXXXVII/7856–7866", "The discovery gets Fogg out of the house. Passepartout says there are ten minutes left, though he has spent three running home since 8.35.");
  mark(2, "fogg", "club", 6, "door", "arrival", "Just in time", "finish explain", finish);
  mark(2, "fogg", "club", 7, "friday", "report", "Friday regained", "terms arrival explain", margin);
  const legs = [];
  for (const traveler of travelers) {
    const track = samples.filter(s => s.travelerId === traveler.id);
    track.slice(1).forEach((to, i) => {
      const from = track[i];
      legs.push({ from: from.id, to: to.id, refs: [0], locator: from.locator + " · " + to.locator,
        note: to.note });
    });
  }
  const limits = "The outer panels follow scenes. At centre, measure each stay from its own beginning. The party spends two hours in Salt Lake City during the six-hour rail stop. The bars cannot be added.";
  return {
    name: "Two messages for Fogg",
    note: "In Hong Kong Passepartout learns the new sailing time but cannot tell Fogg. In London he gets the new date home in time. The colours follow each traveller across the break. Fogg travels with Aouda in the first panel and makes the dash to the club in the last. " + limits,
    geography: {
      chart: "diagram", archetype: "itinerary", kicker: "Jules Verne · Two errands", edition: "Towle · XIX–XXXVII",
      subtitle: "An empty quay and an open door",
      spec: { title: "Does the news reach Fogg?", work: title, ordinate: "stop-sequence",
        colophon: "Read the outer panels by scene. Each bar in the middle starts from its own zero.",
        notes: ["XIX–XXIV · Fogg misses the Carnatic.", "XXXV–XXXVII · The wedding errand saves the wager."],
        travelers, stations, panels, samples, legs },
    },
    books: books([], limits + " The Carnatic’s departure date is disputed."),
  };
}

function write(id, { anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", id);
  const { spec } = writeSheet(dir, { id, ...common, ...sheet });
  if (anchors) {
    // writeSheet validates literal positions. Keep one named vertex per place
    // in the published spec, shared by the marks and the static route drawing.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [key, pin] of Object.entries(sheet.places.settlements)) pin.at = key;
    for (const key of Object.keys(sheet.places.estimates)) sheet.places.estimates[key] = key;
    writeJSON(path.join(dir, "places.json"), sheet.places);
    const file = path.join(dir, "geography.json");
    const g = JSON.parse(fs.readFileSync(file));
    const byPoint = new Map(Object.entries(anchors).map(([id, pt]) => [pt.join(), id]));
    for (const stroke of g.lines) stroke.points = stroke.points.map(pt => byPoint.get(pt.join()) ?? pt);
    writeJSON(file, g);
  }
  const limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  const { bytes } = weigh(spec);
  assert.ok(bytes < limit, id + " exceeds its plate budget");
  console.log(id, bytes, "of", limit);
}

for (const [suffix, build] of [["", map], ["-timeline", timeline], ["-itinerary", itinerary]]) {
  const id = group + suffix;
  if (!process.argv[2] || path.basename(process.argv[2]) === id) write(id, build());
}
