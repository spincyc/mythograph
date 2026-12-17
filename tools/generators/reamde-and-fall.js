// node tools/generators/reamde-and-fall.js [data/reamde-and-fall-VIEW]
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const M = require("../kit/map");
const { person } = require("../kit/figures");
const { fitProjection } = require("../fit-projection");
const plates = require("../../data/plates/stephenson.json");
const locations = require("../../data/volume-locations.json");

const group = "reamde-and-fall";
const common = { companion: group, title: "Reamde and Fall", author: "Neal Stephenson",
  category: "Science fiction", preview: [0, 0, 1400, 960] };
const titles = ["Reamde", "Fall; or, Dodge in Hell"];
const [farm, novel, mcfarlane, edition, reunion, schoensee, family] = plates.reamde.sources.map(s => s[1]);
const [terrace, , , chalk, , project, , martin] = plates["fall-or-dodge-in-hell"].sources.map(s => s[1]);
const flash = martin.replace("#page=204", "#page=209");
const sources = [novel, edition, mcfarlane, terrace, chalk, project, martin, flash];
// Citation targets for translated scene locators. The edition pages identify
// the translations. The sheet limits distinguish excerpts from transcriptions.
const russian = "https://www.litres.ru/book/nil-stivenson/virus-reamde-6652110/";
const firstHalf = "https://www.litres.ru/book/nil-stivenson/padenie-ili-dodzh-v-adu-kniga-1-63000567/";
const secondHalf = "https://www.litres.ru/book/nil-stivenson/padenie-ili-dodzh-v-adu-kniga-2-63100957/";
const rescue = martin.replace("#page=204", "#page=203");
const endings = martin.replace("#page=204", "#page=210");
const farewell = martin.replace("#page=204", "#page=205");
const rain = plates["fall-or-dodge-in-hell"].sources[6][1];
const rBasis = "OverDrive covers Thanksgiving through Day 1. Later day and scene locators follow the Russian translation, checked in an unofficial transcription. The marked date on Zula’s letter makes the delay approximate.";
const fBasis = "The English previews cover the terrace, clinic and Moab. Later chapter locators follow the two-volume Russian translation, checked in an unofficial transcription. Martín quotes the flash and the farewell.";
const books = (limits, urls = [sources.slice(0, 3), sources.slice(3)], routes = [[], []]) =>
  titles.map((title, i) => ({ title, limits: limits[i], sources: urls[i], routes: routes[i] }));
const cut = (from, to, why) => ({ from, to, directed: true, break: why });

function publish(sheet) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, { ...common, ...sheet });
  if (sheet.anchors) {
    // The kit checks distances with points. Give the reader the anchor names.
    const { anchors, places } = sheet;
    const settlements = Object.fromEntries(Object.entries(places.settlements).map(([name, spot]) => {
      const key = Object.keys(anchors).find(k => anchors[k] === spot.at);
      assert.ok(key, name);
      return [name, { ...spot, at: key }];
    }));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), { ...places, settlements });
  }
  const { bytes, limit } = weigh(spec);
  assert.ok(bytes < limit, sheet.id);
  console.log(sheet.id, bytes, limit);
}

function recognitions() {
  const spec = [];
  const add = mark => spec.push(mark);
  const text = (x, y, text, size, style = "label", tint = "ink") =>
    add({ mark: "text", text, at: [x, y], size, style, tint });
  const rule = (points, tint = "ink", weight = 1, line = "solid") =>
    add({ mark: "rule", points, tint, weight, line });
  const claim = (id, name, refs, locator, note) =>
    ({ id, name, refs, locator, note, books: [titles[Number(refs[0] >= 3 && refs[0] < 8)]] });
  const card = (box, title, size, tint, shape, source, line = "solid") =>
    add({ mark: "card", box, title, size, tint, shape, line, ...source });
  const arrow = (from, to, tint, weight, source, line = "solid") =>
    add({ mark: "link", from, to, tint, weight, line, arrow: "end", ...source });
  // One person with two adoptive households above, one name with two
  // referents below. The mirror runs through the player, not the scan.
  text(871, 66, "Reamde   ·   What Richard learns", 18, "heading", "teal");
  text(871, 117, "Zula writes to Richard.", 48, "title");
  text(871, 162, "Where is Zula now?", 27, "caption", "red");
  text(159, 236, "Two adoptions", 16, "heading");
  card([39, 260, 240, 60], "Patricia and Bob", 24, "ink", "round",
    claim("first", "Zula’s first household", [0], "Thanksgiving · Richard remembers his sister",
      "Richard’s sister Patricia and her husband Bob adopt Zula. Bob leaves and Patricia dies."));
  card([39, 370, 240, 60], "John and Alice", 24, "ink", "round",
    claim("second", "Zula’s second household", [0], "Thanksgiving · Richard remembers his brother",
      "Richard’s older brother John and his wife Alice subsequently adopt the same child."));
  card([365, 301, 150, 88], "Zula", 45, "teal", "round",
    claim("zula", "Sue becomes Zula", [0], "Thanksgiving · Forthrast Farm",
      "Richard begins with Sue and corrects himself. Zula introduces Peter to her uncle in northwest Iowa."));
  for (const [id, names] of [["first", "Patricia and Bob"], ["second", "John and Alice"]]) {
    arrow(id, "zula", "teal", 2.7, claim("adopt-" + id, names + " adopt Zula", [0],
      "Thanksgiving · family recollection", names + " are Zula’s " + id + " adoptive parents."));
  }
  text(438, 263, "Thanksgiving", 19, "caption");
  text(438, 428, "First he says “Sue”", 21, "caption", "red");
  rule([[558, 220], [558, 464]], "ink", 1.4, "dashed");
  text(712, 240, "In Xiamen", 16, "heading");
  card([600, 305, 218, 80], "Paper towels", 27, "teal", "round",
    claim("sighting", "Zula writes after her abduction", [8, 1], "Day 4 · Xiamen, washroom on the 43rd floor",
      "Zula uses the pen she pocketed the day before. She hides the towels in the loose trap beneath the basin, hoping someone who can read English will see them."));
  card([1117, 305, 223, 80], "Three photos", 28, "red", "page",
    claim("note", "Richard rescues an email", [8, 2], "Day 15 · looking back on the message during the watch on Torgai",
      "He almost discards the email as spam. The three pictures give him Zula’s own account up to the preparations for the raid. The search for evidence in T’Rain has a written counterpart."));
  arrow("sighting", "note", "red", 7, claim("delay", "Richard estimates the age of the news", [8],
    "Days 4 and 15 · the trap under the basin and the date on the towel",
    "The date has a question mark beside it. Richard estimates that the writing is about ten days old. The identity of the person who sent the photographs is still unclear."));
  text(965, 302, "About ten days", 30, "title", "red");
  text(965, 393, "By Richard’s count", 21, "caption");
  text(1228, 240, "In Seattle", 16, "heading");
  card([941, 422, 418, 45], "Olivia suggests North America", 23, "red", "plain",
    claim("olivia", "A hypothesis changes the search", [8], "Day 15 · airport exchange with Laura, continued before Day 17",
      "Waiting for visas, Richard learns from Olivia that she thinks Zula is nearby. He and John leave the airport with her. Their proposed China flight supplies no leg of the journey."));
  rule([[35, 493], [1365, 493]], "ink", 1.7);
  text(700, 535, "Fall   ·   Whose name is it?", 18, "heading", "violet");
  // The rainbow of the sidewalk portrait faces a burst of light at p. 491.
  const ring = (cx, r, tint, width, line) => rule(
    K.arc(cx, 719, r, r, 0, 360, 80).map(p => p.map(K.round)), tint, width, line);
  ["violet", "blue", "teal", "gold", "red"].forEach((tint, i) => ring(235, 136 + 7 * i, tint, 4));
  ring(1165, 136, "red", 3);
  K.times(40, i => {
    const a = i * Math.PI / 20;
    const ray = r => [1165 + r * Math.cos(a), 719 + r * Math.sin(a)].map(K.round);
    rule([ray(142), ray(i % 2 ? 153 : 175)], "red", i % 2 ? 1.8 : 3.4);
  });
  text(235, 649, "T’Rain", 17, "heading", "violet");
  text(1165, 649, "Bitworld", 17, "heading", "red");
  card([120, 680, 230, 78], "Egdod", 54, "violet", "plain",
    claim("avatar", "Egdod in T’Rain", [4, 2], "Fall · ch. 5, chalk portrait. McFarlane, p. 4 · the search in T’Rain",
      "The rainbow surrounds a portrait outside the medical practice. Corvallis recognises Dodge’s avatar. McFarlane describes Dodge using the game to trace Zula."));
  card([1050, 680, 230, 78], "Egdod", 54, "red", "plain",
    claim("maker", "Egdod in Bitworld", [7], "Martín, ch. 13, p. 201 · Fall, p. 491",
      "El’s attack brings a flash of recognition. Egdod remembers being Dodge, the person who imagined a character with the name he now uses."));
  text(235, 795, "A character", 23, "caption", "violet");
  text(1165, 795, "He remembers", 23, "caption", "red");
  card([568, 670, 264, 98], "Dodge", 43, "ink", "round",
    claim("dodge", "Richard Forthrast", [3, 4], "Fall · chs. 1 and 5, the terrace and the chalk portrait",
      "Sophia’s great-uncle Richard once played Egdod. Read the letters of Dodge backwards to find the name of the character."));
  arrow([568, 719], [409, 719], "violet", 4,
    claim("played", "Dodge played Egdod", [4], "Fall · ch. 5, Corvallis on the sidewalk",
      "The chalk name points to the game persona. Someone leaves flowers wound with a controller cord."));
  arrow([978, 719], [832, 719], "red", 4,
    claim("memory", "Does remembering make him Dodge?", [7], "Martín, ch. 13, p. 201 · Fall, p. 491",
      "The dotted line marks a question about personal continuity. The distinction Egdod draws between himself and the avatar is clear."), "dotted");
  text(489, 691, "played", 22, "caption", "violet");
  text(903, 691, "recalls", 22, "caption", "red");
  card([494, 570, 412, 57], "Sophia runs the scan", 27, "teal", "plain",
    claim("scan", "Sophia’s senior project", [5, 6], "Martín, ch. 13, p. 196 · Sophia’s thesis",
      "Sophia’s project activates Dodge’s preserved scan. At first, very little comes back to the new mind."));
  card([500, 821, 400, 50], "Daisy names herself Sophia", 26, "teal", "plain",
    claim("daisy", "Sophia speaks as Daisy", [6], "Martín, ch. 13, p. 196 · Fall, p. 486",
      "After her own arrival in Bitworld, Daisy gives Sophia as her name. El has yet to drive Egdod out."));
  text(235, 921, "Corvallis reads the chalk", 21);
  text(700, 912, "p. 486   ·   Before the attack", 19, "caption");
  text(1165, 921, "p. 491   ·   El’s light", 21);
  return {
    id: group, name: "Late recognition", sources: [...sources, russian],
    note: "Two families adopt one Zula. Richard’s best evidence of her survival comes from Zula herself. When he receives the photographs of her letter, he thinks it is about ten days old. Read Dodge backwards below. A rainbow frames the chalk character Corvallis knows. Rays mark the light in which the other Egdod remembers imagining that character. The dots leave open whether remembering a life makes it one’s own.",
    geography: { chart: "diagram", archetype: "board", cartouche: [220, 107], spec },
    books: books([
      rBasis + " The age of the letter is Richard’s estimate.",
      "The English preview supplies the rainbow portrait. The page numbers follow Sara Martín’s translated passages. A shared name alone cannot settle personal identity.",
    ], [[novel, edition, mcfarlane, russian], sources.slice(3)]),
  };
}
publish(recognitions());

function chronicle() {
  const references = [...sources, farm, reunion, schoensee, family, russian, rescue, endings, firstHalf, secondHalf, farewell, rain];
  const events = [], segments = [], eras = [], ticks = [];
  function section(book, id, label, tick, rows) {
    const t0 = events.length, t1 = t0 + rows.length;
    segments.push({ id, t0, t1, mode: "linear", weight: rows.length, breakAfter: id !== "coda" });
    eras.push({ id, t0, t1, segment: id, label });
    ticks.push({ t: (t0 + t1) / 2, label: tick, segment: id, major: true });
    for (const [key, track, name, date, locator, note, refs, kind = "milestone"] of rows) {
      events.push({ id: key, track, name, date, note, locator, refs, kind, books: [titles[book]],
        certainty: key === "flight" ? "inferred" : "canonical",
        major: true, t: events.length + 0.5, readingOrder: events.length + 1, era: id, segment: id });
    }
  }
  section(0, "reunion", "Reamde · Iowa", "Thanksgiving", [
    ["fence", "memory", "The old fence", "Forthrast Farm", "Forthrast Farm · the pasture",
      "Richard remembers building the stock fence with John about forty years ago. It kept cattle away from the steep creek banks.", [8]],
    ["correction", "speech", "Sue, then Zula", "Face to face", "Thanksgiving · Zula’s introduction",
      "Richard corrects himself and hugs Zula. He thinks he may have last seen her when she was still in college.", [9], "discovery"],
    ["first", "family", "Patricia and Bob", "Remembered", "Thanksgiving · first adoption",
      "Richard’s sister Patricia and her husband Bob adopt Zula.", [0, 11]],
    ["second", "family", "John and Alice", "Remembered", "Thanksgiving · second adoption",
      "After Bob leaves and Patricia dies, John and Alice adopt Zula. Richard is still her uncle.", [0, 11]],
    ["peter", "speech", "Meet Peter", "Introductions", "Thanksgiving · Peter and Richard",
      "Zula introduces her boyfriend to her uncle after the embrace. Richard has more to learn than a name.", [0]],
  ]);
  section(0, "day", "The ransom", "Days 0–1", [
    ["drive", "family", "The drive", "Day 0", "Schloss Hundschüttler · Wallace declines the DVD",
      "Peter borrows a flash drive from Richard for his exchange with Wallace. Taking apart the original media after copying the file will make the later problem harder to solve.", [0]],
    ["cash", "speech", "Undeclared cash", "I-5", "Day 0 · the Truck Crossing and the confession",
      "Zula chooses the shorter queue. Peter’s confession explains his wish to put off the crossing. His attempt to get her to carry the money ends their relationship.", [0], "revelation"],
    ["gold", "digital", "1,000 gold pieces", "Day 1", "Georgetown · the morning after the drive, Wallace opens REAMDE",
      "Wallace cannot retrieve the credit card file. The ransom terms send the players into T’Rain to deliver a thousand gold pieces. The demand appears in the loft after the resort transaction.", [0, 10]],
    ["limbo", "memory", "Lost hours", "Torgai", "Day 1 · the return from Limbo and Zula’s misgivings, Reamde p. 107",
      "Wallace saves his gold by letting his character die. In the morning Zula realises how thoroughly the effort to beat the ambush has displaced the need to get help.", [0, 2]],
    ["hand", "speech", "An address", "By phone", "Day 1 · Zula asks Corvallis about a healing spell",
      "Under observation, Zula pretends to be working for Richard. She writes the results of the query on Sokolov’s hand. He can now read the name of a city in China.", [0]],
    ["missing", "family", "Xiamen", "After Russia", "Day 1 · Vladivostok stop, Csongor boards, Xiamen approach",
      "The jet carries Zula and Peter via a snowy airfield where Csongor joins them. His account gives Zula the chance to distinguish their problem from Ivanov’s desire to catch the Troll.", [0, 2, 10]],
    ["avatar", "digital", "Egdod looks down", "T’Rain", "Day 1 · 9592 conference room, McFarlane, p. 4 on the later search",
      "Richard sends his disguised character to look at the fighting in the Torgai Foothills. Corvallis mentions Zula’s inquiry. Richard is only beginning to see that she is involved.", [0, 2, 11]],
  ]);
  section(0, "search", "Two trails", "Days 4–15", [
    ["seen", "family", "Zula writes", "Day 4", "Xiamen · the loose trap in the washroom, letter read back on Day 15",
      "Zula writes to her family on paper towels and hides them in a piece of plumbing. She hopes that a worker will pass them to someone able to read English.", [12]],
    ["raid", "speech", "She says 505", "Fuse panel", "Day 4 · basement, the circuit for 405 and the missing fuse for 505",
      "Zula directs the raiders one floor above the hackers. She realises too late that the socket has been bridged. The supposedly empty flat holds armed men.", [12]],
    ["jones", "family", "A new captor", "The explosion", "Day 4 · Jones leaves the basement with Zula, then the boat",
      "Jones drags Zula out in handcuffs as the block comes apart. The letter still hidden in the tower has nothing to say about this second kidnapping.", [12, 2]],
    ["plane", "memory", "A tail number", "Kinmen", "Day 5 · Sokolov’s farewell to Olivia on the beach",
      "Sokolov leaves Olivia information that could help reconstruct the jet’s movements. What they know of the takeoff is firmer than anything they know of the destination.", [12]],
    ["strip", "family", "The crash", "Days 5–6", "British Columbia · the wreck, the mine and the offer to Jones",
      "Zula survives a landing beyond the end of a mountain airstrip. When she mentions her uncle and the resort, Jones sees a reason to keep her alive.", [12, 2]],
    ["files", "digital", "The other drive", "Day 6", "Georgetown · Peter’s security equipment, the surviving wireless drive",
      "Richard investigates the wrecked equipment with Corvallis. The surviving drive gives them a new line of inquiry. It is a separate object from the flash drive borrowed at the resort.", [12]],
    ["news", "speech", "Richard hears", "Days later", "Day 15 · Richard recalls the email with three photographs",
      "He retrieves what he took for spam. A tentative date on the towels makes them about ten days old by his reckoning. Zula’s location when he receives the news remains unknown to him.", [12], "revelation"],
    ["flight", "speech", "China trip off", "At the airport", "Day 15 · Laura at the terminal, continued just before Day 17",
      "Olivia thinks Jones took the jet to North America. Richard and John leave with her instead of flying to China. How much weight Richard gives her theory remains an inference.", [12, 1]],
  ]);
  section(0, "return", "The crossing", "Days 17–21 and Iowa", [
    ["luzon", "memory", "Money gone", "Day 17", "Luzon · Csongor opens the recovered bag on the beach",
      "Csongor finds the cash missing after the boat has been stripped. Marlon remembers another source of money. He needs access to the game and to people who can arrange a transfer.", [12]],
    ["cafe", "digital", "A loaned avatar", "The café", "Days 17–18 · Csongor enters the exchange on Marlon’s character",
      "The boat’s survivors are visible online again. While Csongor learns to handle a borrowed character, the activity around Marlon attracts the attention of people searching for them.", [12]],
    ["proof", "family", "A living hostage", "Day 18", "The Schloss · Jones has Zula brought out above the valley",
      "Her captors need Richard to see her for himself. Zula recognises him below and is momentarily tempted to wave. This sighting comes after the letter has reached him.", [12]],
    ["ladder", "speech", "Uncle and niece", "Day 21", "Rope ladder · Reamde p. 923, translated in Martín, p. 195",
      "Richard embraces Zula and tells her how much he admires her. The two who have spent so long out of contact have to separate again at once.", [13, 12]],
    ["slope", "family", "Olivia’s bike", "Abandon Mountain", "Day 21 · talus slope, bicycles and the approach to Jake’s",
      "Sokolov covers the slope and Olivia helps Zula reach the bicycles. The route down brings her back among relatives and into the fight at Jake’s house.", [12]],
    ["defend", "speech", "Friends at risk", "Jake’s farm", "Day 21 · Zula calls to Jake when Csongor and Marlon arrive",
      "The two men have followed a car from Bourne’s Ford and ended up near the house. Zula can tell her uncle that the strangers he sees have been helping her.", [12]],
    ["wall", "memory", "The cat", "Log wall", "Day 21 · cabin window, Reamde pp. 1035–1036 in Martín, p. 202",
      "Richard recalls the force that once enabled him to face a grizzly. Jones is looking away at the cat when Richard gets his chance to shoot. The confrontation ends here.", [14, 12]],
    ["service", "speech", "A call to Olivia", "Thanksgiving", "Closing Thanksgiving · after the memorial, Sokolov shows his leg",
      "The returning family includes people who knew one another only at great risk. The call puts Zula and Olivia face to face again. John is among those they have just commemorated.", [12]],
    ["guests", "family", "Yuxia arrives", "Iowa", "Closing Thanksgiving · the approaching car and the invitation indoors",
      "Richard notices a car while considering the turbines he now has to understand. Seamus and Yuxia arrive. Zula and Yuxia compare boots before the gathering moves indoors.", [12]],
  ]);

  section(1, "window", "Fall · Seattle", "The terrace and the street", [
    ["wave", "family", "A timed wave", "Departure", "Ch. 1 · the binoculars",
      "Zula and Csongor wave to their daughter on the terrace. Text messages let Sophia see them at just the right moment.", [3]],
    ["sunday", "family", "Back in port", "Sunday evening", "Ch. 1 · the return",
      "After two nights with Richard, Sophia watches her parents come back through the same binoculars.", [3]],
    ["myths", "memory", "Gods in a book", "After the visit", "Ch. 1 · the grocery sack and the index",
      "Richard reopens the picture books. In the Greek myths he finds another ferry and a spring that takes away memory.", [3]],
    ["will", "speech", "Dodge’s wishes", "After the procedure", "Alice and Corvallis · the family conference",
      "Alice puts her trust in Corvallis as executor of Richard’s will. His instructions about preservation will matter years later.", [4, 6]],
    ["chalk", "digital", "Egdod in chalk", "On the sidewalk", "Ch. 5 · the chalk portrait",
      "The picture is on Earth. The character Corvallis recognises belongs in T’Rain.", [4], "discovery"],
  ]);
  section(1, "earth", "The hoax", "Moab and Princeton", [
    ["camp", "speech", "Moab reported", "Ch. 9", "Bitterroot Mountains · the reenactment camp and the television in the RV",
      "Corvallis’s phone breaks the illusion of a Roman camp. Pictures that appear to show an attack in Utah send him down the valley to a plane at Missoula.", [4]],
    ["guide", "digital", "Maeve’s post", "Chs. 9–10", "Lyke records · the last time stamp and the guide’s failed Wi-Fi",
      "A routine message posted before sunrise becomes important because Maeve had already lost a connection before the supposed explosion. Corvallis asks the pilots to divert.", [4], "discovery"],
    ["town", "speech", "Maeve answers", "Ch. 10", "Satellite phone · loading the van in downtown Moab",
      "The guide can account for her morning. Corvallis reaches the town and finds that the disaster story is false. The story itself survives even a presidential visit.", [4]],
    ["detour", "family", "Sophia detours", "Ch. 16", "Ameristan · Enoch’s request and the radiation sign outside Moab",
      "Sophia’s group passes a warning on the approach to the town. She asks Enoch about a time before people could disagree so completely over a place’s continued existence.", [15]],
    ["thesis", "memory", "Time lost", "Princeton", "Chs. 19–22 · reunion and senior project, Fall p. 208 in Martín, p. 196",
      "The child who saw her parents return never got her great-uncle back. Her sense of the relationship they might have had gives the preserved data a personal claim on her attention.", [15, 6]],
  ]);
  section(1, "exile", "The Land", "Bitworld and Earth", [
    ["run", "digital", "Sophia’s project", "Senior thesis", "Chs. 20–24 · running the connectome, Martín, p. 196",
      "Sophia activates Dodge’s scan. The mind that wakes remembers little of its previous life. The existence of stored data had preceded this event by years.", [15, 5, 6]],
    ["leaf", "memory", "A maple leaf", "Early memory", "Ch. 24 · the veins in the leaf, Martín, ch. 13, p. 196",
      "Martín identifies the red maple leaf Dodge picked up for Sophia as the first thing remembered in his afterlife. This is a single sensation without its Seattle setting.", [6, 15]],
    ["shore", "digital", "A coast closes", "Ch. 28", "Egdod flies round a new cape and recognises the rock at the river mouth",
      "The maker knows he has come full circle because an object he shaped earlier has kept its form. He returns inland and makes the trees vary with altitude.", [15]],
    ["spring", "family", "More life", "Spring", "The dispute about fruit fly processes · Stephenson’s Rain Taxi interview",
      "Spring introduces other kinds of life into the world of uploaded minds. In discussing the fruit flies, Stephenson stresses her wish to have birds and bees there too.", [18]],
    ["loss", "family", "Over the water", "Ch. 40", "Sophia and Metatron · the plunge just before ch. 41",
      "Sophia tries to break free while the robot holds her. Its grip persists in the cold water. The next time she can speak to her great-uncle it will be within the world she helped to start.", [15, 6]],
    ["daisy", "speech", "Daisy is Sophia", "p. 486", "Martín, ch. 13, p. 196 · Fall, p. 486",
      "Daisy introduces herself as Sophia. The researcher now speaks from within Bitworld. El has yet to drive Egdod out.", [6], "revelation"],
    ["el", "digital", "El drives him out", "pp. 489–491", "Martín, ch. 13, p. 201 · Fall, pp. 489–491",
      "El challenges Egdod’s authority. The light he turns on his rival has an unexpected effect during the attack.", [7]],
    ["light", "memory", "He was Dodge", "p. 491", "Martín, ch. 13, p. 201 · Fall, p. 491",
      "In the glare Egdod recognises himself as Dodge. He can now distinguish the character he once imagined from himself.", [7], "revelation"],
  ]);
  section(1, "quest", "The key", "Chapters 43–54", [
    ["worm", "speech", "The worm", "Ch. 43", "The Garden · Eve hears another account of Egdod, Fall p. 543 in Martín, p. 201",
      "The speaking worm gives Eve an account of the first age at odds with El’s teaching. The apple and the expulsion put the children beyond the garden wall.", [16, 7]],
    ["adam", "family", "Adam falls", "Chs. 46–47", "The spear from behind · the confrontation in front of Eve",
      "Adam feels the spear before he can see who holds it. The attack on the family shows how insecure the lives born within Bitworld have become under El’s rule.", [16]],
    ["corvus", "digital", "Corvus arrives", "Ch. 48", "The talking bird and Prim · the demand for a quest",
      "A newly arrived crow wants companions for a quest. The meeting draws Prim into the search for the means of releasing the prisoner in the Fastness.", [16]],
    ["prim", "memory", "Prim and Daisy", "Ch. 50", "Part 11 opens · Prim’s conversation with Corvus after the gate",
      "Prim’s other name comes back into focus. The traveller who has just escaped through the gate is also the Daisy who identified herself to Egdod.", [16, 17]],
    ["sloop", "family", "Wrong way?", "Ch. 51", "Prim and the maps · the port on the east coast of the island",
      "Prim points out that the proposed detour takes the party in exactly the wrong direction. They collect their maps and equipment, then transfer to a narrow sloop for the difficult sail around the peninsula.", [16]],
    ["sword", "memory", "In the lake", "Ch. 52", "The angel’s sword and the fire at the mouth of the cave",
      "The skipper dives for a sword lodged in the lake bed. Why should an angel risk coming here? Prim hears that the danger to El’s servants is Prim herself.", [16]],
    ["cube", "digital", "A hidden cube", "Ch. 54", "The snowy slope beyond the chasm · Corvus and the sheltered spur",
      "A cave brings the party past a gap that seemed to require a bridge. The cube Corvus then shows them supplies the key that can open the Fastness.", [16]],
    ["farewell", "speech", "Time together", "p. 859", "Ch. 54 · Prim struck by an arrow, Fall p. 859 in Martín, p. 197",
      "Egdod holds Sophia. She can no longer form ordinary words, but the connection of their auras lets her tell him how brief their time together has been.", [17, 16]],
    ["abyss", "family", "Spring’s answer", "Ch. 54", "Battle by the bridge after the farewell · Martín, pp. 202–203",
      "The combatants look toward Egdod and El. Spring’s remade creature seizes El from behind and pulls him down. The anticipated duel never takes place.", [16, 14]],
  ]);
  section(1, "coda", "Two mornings", "Chs. 55–56", [
    ["clocks", "digital", "Slower images", "Ch. 55", "South Lake Union · the staff watch the changing time ratio",
      "Zula had found the action too fast to follow. Now she can study details in what look increasingly like still pictures. A single speed would misrepresent one of these experiences.", [16]],
    ["fog", "memory", "A little world", "Ch. 55", "Capitol Hill · Enoch’s voice in the mist",
      "Zula wonders whether the small space she can see through the fog resembles Dodge’s earliest experience of the Land. Enoch speaks after he has passed out of view.", [16]],
    ["park", "family", "A child waits", "Ch. 56", "The city flight · crater, memorial cube and Spring’s park",
      "Dodge sees the Fastness through the lake of chaos. He passes the memorial building on his way to a bench where the little girl is already turning the pages.", [16, 17]],
    ["book", "speech", "How tall?", "Last page", "Ch. 56 · the ship, the giant under the hill and Edda’s valley",
      "Sophia follows the book’s map with her finger and asks again about Edda’s height. Dodge answers that the giantess can choose. What kind of return Sophia has made remains open.", [16]],
  ]);

  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  function link(from, to, kind, label, note, certainty = "canonical") {
    const a = byId[from], b = byId[to];
    return { from, to, kind, label, shortLabel: label, note, locator: a.locator + " · " + b.locator,
      refs: [...new Set([...a.refs, ...b.refs])], books: a.books, certainty };
  }
  const links = [
    link("drive", "gold", "causal", "The demand", "The transaction leaves a demand for payment in game currency."),
    link("seen", "news", "time-jump", "Days later", "Richard estimates about ten days from the tentative date on the paper.", "inferred"),
    link("hand", "missing", "causal", "A city", "The company’s account information gives Ivanov a destination for the search."),
    link("raid", "jones", "causal", "One floor up", "A raiding party enters the wrong flat and brings Jones into Zula’s story."),
    link("proof", "ladder", "time-jump", "The crossing", "Seeing Zula from the valley precedes the chance to talk to her by several days."),
    link("guide", "town", "causal", "A guide", "Maeve’s message gives Corvallis a particular person to call about the alleged blast."),
    link("cube", "farewell", "causal", "The key", "The key extracted from the cube allows the party to free Egdod in time to speak to Sophia."),
    link("wave", "sunday", "time-jump", "Two nights", "The two views enclose Sophia’s stay with her great-uncle."),
    link("chalk", "light", "foreshadow", "Whose Egdod?", "The chalk name points to a character. The later speaker can remember having invented him.", "inferred"),
    link("el", "light", "causal", "In the glare", "Martín places the recognition in the light El sends against his rival."),
  ];
  const basis = "Follow Zula’s letter from its hiding place to Richard’s inbox and watch what finally brings them face to face. In Fall compare the timed wave, the report from Moab and the exchange at the Fastness with Sophia’s daily question.";
  const uncertainty = "Read from left to right in scene order. Richard estimates the age of the towels. The chapters in Bitworld alternate with events on Earth at changing rates.";
  const tracks = [
    { id: "family", label: "Family", sublabel: "Journeys and reunions", tint: "#176357" },
    { id: "speech", label: "News", sublabel: "Words and names", tint: "#8d4722" },
    { id: "digital", label: "Digital", sublabel: "Game, data and worlds", tint: "#584c89" },
    { id: "memory", label: "Recall", sublabel: "What comes back", tint: "#9a343d" },
  ];
  const urls = [[], []], routes = [[], []];
  function follow(i, id, name, note, entries) {
    const visits = entries.map(([key, text]) => {
      const e = byId[key];
      assert.equal(e.books[0], titles[i]);
      const refs = e.refs.map(ref => {
        const url = references[ref];
        if (!urls[i].includes(url)) urls[i].push(url);
        return urls[i].indexOf(url);
      });
      return { id: id + "/" + key, place: e.name, label: e.date, locator: e.locator, note: text, refs };
    });
    routes[i].push({ name, note, visits, stops: visits.map(v => v.place), major: true,
      refs: [...new Set(visits.flatMap(v => v.refs))] });
  }
  follow(0, "uncle", "What Richard learns", "The uncle who once needed a reminder of Zula’s name has to decide what he can learn from a picture of her handwriting.", [
    ["fence", "A familiar fence dates the brothers’ work together more readily than Richard can date his last meeting with Zula."],
    ["correction", "He starts with the name Sue. The correction comes before he reconstructs the family connections in his head."],
    ["first", "Patricia is Richard’s sister. Her household makes him Zula’s uncle for the first time."],
    ["second", "John’s household changes her immediate family without altering Richard’s degree of kinship."],
    ["peter", "Richard now has a name and a face to associate with his niece’s boyfriend."],
    ["drive", "He lends the device without knowing what kind of deal is taking place elsewhere at the resort."],
    ["avatar", "He can see the game’s battlefield from above. His colleague’s mention of Zula surprises him."],
    ["files", "Reaching the empty loft gives him an opportunity to examine the material Peter left behind."],
    ["news", "Three images nearly disappear with the junk mail. They answer the question of what had been happening in the tower."],
    ["flight", "Richard has made arrangements for a China trip. Olivia’s intervention gives him a reason to stay and listen."],
    ["proof", "Jones wants the uncle to recognise his niece from a distance. The news of survival is at last current."],
    ["ladder", "An embrace at the top comes before another separation. Richard can now tell Zula what he has wanted to say."],
    ["wall", "The cabin gives him cover but no certainty about which direction Jones is looking."],
    ["guests", "A car entering the farm brings two of the people whose lives have become entangled with his family’s."],
  ]);
  follow(0, "choice", "Zula’s decisions", "Trace the changes of plan Zula makes when someone else has chosen her destination.", [
    ["cash", "An electronic sign gives her the chance to reject Peter’s choice of border post. His explanation comes after the crossing."],
    ["gold", "The payment instructions appear to leave little room for choice. Zula has to decide which of her characters can accompany Wallace."],
    ["limbo", "The challenge of getting through keeps her at the keyboard while what she needs most is help outside the building."],
    ["hand", "She uses the language of an ordinary work call to find information her captors want."],
    ["missing", "She notices that solving the problem for Ivanov could put the people on the plane in even more danger."],
    ["seen", "She leaves a message where the work of a plumber might one day bring it to light."],
    ["raid", "Protecting a stranger below puts her in danger from the people living above."],
    ["jones", "The chain between captor and prisoner makes it impossible to choose her own exit from the building."],
    ["strip", "An offer of access to Richard buys her time with her new captor."],
    ["proof", "She can see Richard again, but her appearance above the valley is itself a demand placed on him."],
    ["ladder", "She helps him up the last obstacle before hearing what he thinks of her."],
    ["slope", "She accepts help on the exposed mountainside and follows Olivia off it."],
    ["defend", "She calls out before Jake can mistake Csongor and Marlon for members of Jones’s party."],
    ["service", "The woman who helped her on the mountain now appears across a video connection at the family gathering."],
  ]);
  follow(0, "clues", "The missing jet", "Two lines of inquiry converge at an airport. The photographs help reconstruct Xiamen while the aircraft clue makes a second destination plausible.", [
    ["hand", "The name written on a hand in Georgetown gives the inquiry a city before anyone has identified the Troll."],
    ["missing", "Ivanov’s jet brings the party into Xiamen, making its pilots available for a second, very different assignment."],
    ["seen", "The towels describe preparations for the raid. They cannot record what will happen to the aircraft."],
    ["jones", "The new captor gets access to a hostage who knows about the jet."],
    ["plane", "Olivia leaves the beach able to identify the aircraft in a later debriefing."],
    ["strip", "The reader knows the country of the crash before the people comparing the clues know it."],
    ["news", "The report comes from the place the plane has already left. It sends John and Richard toward a departure terminal."],
    ["flight", "Olivia’s estimate concerns the jet’s destination. The handwriting can establish only the circumstances of Zula’s earlier captivity."],
  ]);
  follow(0, "crew", "From hunters to allies", "Csongor begins as a specialist attached to Ivanov. By the time Zula calls out to Jake, he and the man he was sent to find are travelling together.", [
    ["missing", "Getting to China means working with the prisoners. Zula notices that Csongor understands more of their situation than Peter does."],
    ["raid", "Sending the raiders upstairs leaves Marlon alive below them. The man they have come to find can now join the survivors."],
    ["jones", "The chase continues by water after the street escape. Csongor and Marlon are on the same side of it."],
    ["luzon", "Reaching shore should be a relief. Losing the cash forces the party to find another way of financing the journey."],
    ["cafe", "A character belonging to Marlon gives Csongor a chance to see a money exchange from inside the game."],
    ["defend", "Zula’s recognition protects the pair at the house. Her former guard’s associate is now someone she needs to save."],
  ]);
  follow(1, "remember", "What Egdod recovers", "The name on the sidewalk belongs to a character. The later bearer of the name has to work out who made it.", [
    ["wave", "Richard handles the optics so that a child can identify her parents among strangers."],
    ["sunday", "The return confirms the value Zula places on allowing Sophia to see an absence end."],
    ["myths", "The books that remain behind carry memories of Richard’s own childhood and of reading about divine families."],
    ["will", "His instructions remain effective while he can no longer tell the family what he had in mind."],
    ["chalk", "A stranger’s drawing preserves a public image of the character he played."],
    ["run", "The preserved pattern can now support activity. Recognisable memories have to be recovered separately."],
    ["leaf", "The colour comes back before the circumstances in which Richard first saw it."],
    ["shore", "Egdod can already recognise something he made in this world by its unchanged shape."],
    ["daisy", "A name from the earlier life reaches him in another being’s self-introduction."],
    ["el", "An adversary challenges his right to rule the world he shaped."],
    ["light", "The attack breaks the identification with a powerful character and restores the memory of inventing it."],
    ["worm", "The children receive a competing account of their parents’ past from a figure they hardly know."],
    ["farewell", "He recognises Sophia’s meaning even when she can no longer form words."],
    ["park", "A new park has grown on the accumulated stones. His morning circuit brings him to the child."],
    ["book", "Dodge has heard the question before. He gives the giantess freedom to choose her own dimensions."],
  ]);
  follow(1, "sophia", "Sophia’s names", "Follow the changing roles of the child on the terrace, from student to participant in the world she helped to bring about.", [
    ["wave", "A message gives the little girl a reason to look through the binoculars at this precise moment."],
    ["sunday", "Her two nights with Richard end as the ferry comes back into view."],
    ["detour", "The student who once watched a crossing now has to judge the warnings on the way to a supposedly lost town."],
    ["thesis", "A missed relationship gives the academic work an urgency that matters to her personally."],
    ["run", "An experiment with a single relative’s scan becomes the beginning of a world that can receive others."],
    ["loss", "The struggle with Metatron closes the terrestrial part of her story."],
    ["daisy", "The name Sophia comes from the speaker herself, before the overthrow of Egdod."],
    ["corvus", "The newcomer’s request recruits a traveller called Prim. How she is connected to the earlier story is still unfolding."],
    ["prim", "The opening of the next part explicitly brings the two names together in conversation with the bird."],
    ["sloop", "Prim can read the chart well enough to dispute the word detour. The final chapter returns to a map in the hands of a child."],
    ["sword", "While Prim is trying to work out how an angel could be in danger by the lake, one of her companions turns the question back on her."],
    ["cube", "The party can approach the lock only after working out what the object on the spur contains."],
    ["farewell", "The apparent victory coincides with a separation. Her complaint concerns how little time they have shared."],
    ["book", "The repetition of a child’s question leaves room to ask how much of Sophia survives in this last scene."],
  ]);
  follow(1, "outside", "Observers on Earth", "Corvallis can change course to check a report. Decades later Zula can only watch the rate of change in a world that runs on different time.", [
    ["will", "Corvallis’s role as executor gives him a reason to take a close interest in the fate of the preserved brain."],
    ["camp", "He leaves a staged version of the past because of a story reaching him from Utah."],
    ["guide", "A single routine update does more for his inquiry than the dramatic video that made the news."],
    ["town", "A conversation and a visit settle the question for him long before they settle it for everyone else."],
    ["detour", "People are still acting on the false report when a younger generation of travellers approaches the town."],
    ["run", "The experiment makes a different kind of remote observation possible. Its subject can have experiences of its own."],
    ["clocks", "Movement on the displays becomes almost imperceptible to the people in the room."],
    ["fog", "The observer turns the problem around. What might a world look like to the only mind in it?"],
  ]);
  follow(1, "rule", "Who rules the Land?", "Follow the changing powers of the maker, the challenger and the inhabitants they govern.", [
    ["shore", "The maker can set a boundary by shaping the shore he flies over."],
    ["spring", "Spring’s creations raise the question of what kinds of life the world should sustain."],
    ["el", "The limits of Egdod’s authority become apparent when El can drive him from power."],
    ["worm", "Control over what the children are told of their origins turns out to be incomplete."],
    ["adam", "A weapon brought against Adam turns the dispute over native lives into a family loss."],
    ["corvus", "A quest can bring allies together in a world whose ruler has tried to contain his rival."],
    ["cube", "A material obstacle takes the place of a direct contest of strength."],
    ["abyss", "Spring’s remade creature drags El into the abyss before the expected duel."],
    ["park", "The park shows what Spring can make after the armies have left."],
  ]);

  return {
    id: group + "-timeline", name: "When the news arrives", note: basis + " " + uncertainty, sources: references,
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Selected scenes in reading order",
      chronology: { basis, uncertainty, refs: [0, 3, 4, 7, 12, 15, 16] }, cartouche: [267, 44],
      scale: { segments, unit: "scene", xLeft: 154, xRight: 1360, breakGap: 12 },
      events, links, tracks, eras, axis: { ticks },
      annotations: [
        { at: [166, 173], width: 171, title: "One niece", text: "Richard gets her name right, then recalls the two adoptions." },
        { at: [400, 781], width: 205, title: "An old letter", text: "The towel that places Zula in China tells Richard nothing about the flight back." },
        { at: [855, 173], width: 187, title: "A town survives", text: "The evidence is there on Main Street. The false story travels on." },
      ] },
    passages: [
      cut(byId.peter.name, byId.drive.name, "Day 0 opens in British Columbia four months after Thanksgiving."),
      cut(byId.defend.name, byId.service.name, "The family reassembles at the farm long after the fight in the mountains."),
      cut(byId.chalk.name, byId.run.name, "The sidewalk scene gives way to Sophia’s later project."),
    ],
    books: books([rBasis, fBasis], urls, routes),
  };
}
publish(chronicle());

function itinerary() {
  const name = "Two nights with Richard";
  const panels = [
    { id: "captivity", label: "Reamde · Zula", unit: "step" },
    { id: "news", label: "The letter", unit: "step" },
    { id: "weekend", label: "Fall · The visit", unit: "hour" },
    { id: "reading", label: "Bitworld", unit: "step" },
  ];
  const travelers = [
    { id: "zula", name: "Zula", note: "Her own account ends before the second kidnapping. Follow her past it to the next Thanksgiving." },
    { id: "message", name: "News of Zula", note: "A message in her own hand and an independent lead from Olivia reach Richard separately." },
    { id: "parents", name: "Zula and Csongor", note: "Sophia sees her parents twice from the terrace." },
    { id: "sophia", name: "Sophia", note: "A measured visit in Seattle and a later meeting with Egdod have different clocks." },
    { id: "dodge", name: "Dodge", note: "His circuit in the final chapter ends at a book and a familiar question." },
  ];
  const stations = [
    ["iowa", "Forthrast Farm", "First Thanksgiving", "Richard’s surprise at meeting Peter becomes more poignant after the return to these fields."],
    ["resort", "Elphinstone", "Four months later", "The story of the drive begins inside the lodge. The trip back explains why Zula will visit the loft alone."],
    ["gate", "Truck Crossing", "US border", "Peace Arch is Peter’s proposal. The electronic queue signs give the driver reason to change it."],
    ["loft", "Seattle", "Peter’s loft", "The two people who have just broken up are still within reach of Wallace and then Ivanov."],
    ["stopover", "Vladivostok", "Transfer", "Sokolov’s short answer about the destination and Zula’s own deduction refer to different stages."],
    ["tower", "Xiamen tower", "Floor 43", "The washroom becomes a dead letter box. Zula can imagine how the letter might travel but cannot see it go."],
    ["city", "Xiamen", "The block", "The tower and the apartment block are different buildings. The text on the towels stops short of the raid."],
    ["valley", "BC airstrip", "The landing", "A second flight reverses the direction of travel under a new captor. The resort is still some distance away."],
    ["unplaced", "Place unknown", "Finder of the note", "The unknown is where the images originated. Zula identifies the building where she wrote the letter."],
    ["search", "With Richard", "Inbox and airport", "The sequence brings together the report from China and a later challenge to the inference Richard draws."],
    ["ledge", "Rope ladder", "Day 21", "At the cliff the separation ends long enough for Richard and Zula to speak before taking different paths."],
    ["return", "Iowa again", "Next Thanksgiving", "A call from the family home lets Olivia and Zula compare the marks of their injuries across an ocean."],
    ["boat", "Ferry", "Puget Sound", "The two views of the deck give the weekend its endpoints. No regular ferry timetable is assumed."],
    ["home", "Seattle visit", "Great-uncle and child", "Two nights in Richard’s care include ordinary outings away from the lookout."],
    ["fort", "Fastness", "The key", "The two who missed one another’s earthly lives meet here for a much shorter interval."],
    ["bench", "Park bench", "The last morning", "The child sits with old picture books while Dodge finishes his circuit of the city."],
    ["atlas", "Open book", "The last page", "The route beneath Sophia’s finger belongs to an illustration. It has its own changes of scale."],
  ].map(([id, name, sublabel, note], i) => ({ id, name, sublabel, note, row: i + 1 }));
  const samples = [], references = [novel, russian, terrace, chalk, rescue, secondHalf, farewell];
  function stop(panel, travelerId, stationId, id, label, kind, position, refs, locator, note, end) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const { name: place, row } = stations.find(s => s.id === stationId);
    samples.push({ id, place, stationId, row, travelerId, label, order: samples.length + 1,
      kind, position, end, clock, unit, panelId, books: [titles[Number(panel >= 2)]], refs, locator, note,
      evidence: ["earlier", "cancel"].includes(id) ? "inferred" : "primary" });
  }
  stop(0, "zula", "iowa", "hug", "The embrace", "stop", 1, [0], "Thanksgiving · Forthrast Farm",
    "Zula hugs her uncle and introduces Peter in northwest Iowa. Richard has to recall how many years it has been since he last saw her.");
  stop(0, "zula", "resort", "loan", "Day 0", "stop", 2, [0], "Day 0 · Schloss Hundschüttler",
    "Peter borrows the flash drive before Zula asks for a photograph of herself and Richard. The couple leave the resort together.");
  stop(0, "zula", "gate", "gate", "Shorter queue", "stop", 3, [0], "Day 0 · the signs east of Peace Arch",
    "Zula drives through the Truck Crossing after Peter has asked her to go all the way to Peace Arch. His confession on I-5 concerns undeclared cash.");
  stop(0, "zula", "loft", "loft-night", "Taken captive", "stop", 4, [0], "Day 1 · Georgetown, the return for her things",
    "Zula hears Wallace arguing with Peter below. The appearance of the ransom message draws her into a long attempt to pay. Ivanov’s arrival makes leaving impossible.");
  stop(0, "zula", "stopover", "russia", "Csongor", "stop", 5, [0], "Day 1 · the stop Sokolov names",
    "Zula wakes aboard a jet, guesses they are going to China and hears Vladivostok instead. The passenger who joins them there knows something about their captor’s finances.");
  stop(0, "zula", "tower", "paper", "She writes", "stop", 6, [1], "Day 4 · paper towels under the basin",
    "Keeping hold of a ballpoint pen overnight allows her to write to the family. She hopes the next person to work on the plumbing will find the towels.");
  stop(0, "zula", "city", "raid", "The raid", "stop", 7, [1], "Day 4 · the two fuse sockets",
    "Zula tries to protect the people in 405. Her direction to 505 sends the armed party into the flat above and leaves her in the hands of Jones.");
  stop(0, "zula", "valley", "landing", "Back in Canada", "arrival", 8, [1], "Days 5–6 · the mine airstrip",
    "The jet overshoots the strip. Zula connects her present country with the one where Richard owns a resort and offers to introduce Jones to him.");
  stop(0, "zula", "ledge", "ledge", "Face to face", "stop", 9, [1, 4], "Day 21 · the ladder, p. 923",
    "Zula and Richard embrace above the cliff. He gets the chance to say how he feels before they part again. He must now rely on her to survive without him.");
  stop(0, "zula", "return", "thanks", "A video call", "stop", 10, [1], "Closing Thanksgiving · after the memorial",
    "Zula calls Olivia in London from her grandfather’s room. The two can compare scars in real time. Yuxia arrives at the farm later that day.");
  stop(1, "message", "tower", "address", "Dear Richard", "stop", 1, [1], "Days 4 and 15 · the opening of the letter",
    "Zula addresses her uncle and asks him to forward the account to her parents. The date carries a question mark. She gives the building and floor where she is being held.");
  stop(1, "message", "unplaced", "earlier", "Unknown hand", "report", 2, [1], "Day 15 · the towels photographed",
    "The photographs show that the message was recovered and laid out. Neither the sender’s identity nor the exact interval between finding and sending can be read from them.");
  stop(1, "message", "search", "heard", "About ten days", "report", 3, [1], "Day 15 · email almost discarded",
    "The three images reach Richard while he is watching Torgai. He estimates the age of the handwriting at about ten days. John’s copy contains just the same gap in legibility.");
  stop(1, "message", "search", "cancel", "No flight", "report", 4, [1], "Day 15 · Olivia at the terminal",
    "Olivia’s independent theory about the jet points back to North America. It can explain the change of plan. The family still cannot supply a current address for Zula.");
  stop(2, "parents", "boat", "outward", "They wave", "sighting", 0, [2, 3], "Ch. 1 · departure from the terminal",
    "Messages let Sophia find her parents at the stern at just the right moment. The family can coordinate this gesture more closely than the arrival of a paper letter.");
  stop(2, "sophia", "home", "stay", "Two nights", "dwell", 0, [2, 3], "Ch. 1 · the weekend with Richard",
    "The excerpt gives Sophia forty-eight hours with Richard. They also go to a bookstore. The stay covers their time together, beyond the terrace.", 48);
  stop(2, "parents", "boat", "inward", "Back in sight", "sighting", 48, [2], "Ch. 1 · Sunday evening",
    "Sophia watches the ferry come in. Zula thinks it important that a child should be able to see a return as clearly as a departure.");
  stop(3, "sophia", "fort", "key", "The lock", "arrival", 1, [5], "Ch. 54 · Prim at the steps",
    "The party brings the key to the Fastness. As others work on the lock, Prim follows the fighting on the bridge and draws El’s attention.");
  stop(3, "sophia", "fort", "last", "Farewell", "stop", 2, [5, 6], "Ch. 54 · the exchange on p. 859",
    "A wound leaves Sophia unable to speak aloud. She and Egdod can still communicate. Her words about the shortness of their time together recall the weekend without measuring this encounter.");
  stop(3, "dodge", "bench", "bench", "At the bench", "arrival", 3, [5, 6], "Ch. 56 · end of the morning flight",
    "After passing over the crater and the memorial cube, Dodge comes to Spring’s park. A child waits there with the illustrated books. The scene leaves open what has returned with her.");
  stop(3, "dodge", "atlas", "map", "The map", "stop", 4, [5], "Ch. 56 · the giantess and the valley",
    "Dodge follows the child’s choice of pictures from a ship to a hilltop castle, then to a cottage and a valley. Her final question is one he has answered many times.");
  for (const station of stations) {
    const here = samples.filter(s => s.stationId === station.id);
    station.refs = [...new Set(here.flatMap(s => s.refs))];
  }

  function leg(from, to, label, note, uncertain = false) {
    const [a, b] = [from, to].map(id => samples.find(s => s.id === id));
    return { from, to, label, note, uncertain, books: a.books,
      refs: [...new Set([...a.refs, ...b.refs])], locator: a.locator + " · " + b.locator };
  }
  const legs = [
    leg("hug", "loan", "Four months later", "Day 0 resumes at the resort. The intervening travel is unmeasured.", true),
    leg("loan", "gate", "West through Canada", "The drive takes the pair through Kelowna and Abbotsford before Zula selects the less crowded crossing."),
    leg("gate", "loft-night", "A breakup on I-5", "The argument continues all the way back to Seattle. The next day Zula returns to collect her belongings."),
    leg("loft-night", "russia", "An unseen transfer", "The captives wake on the jet. The chart skips the removal from the loft.", true),
    leg("russia", "paper", "Forced departure", "Csongor comes aboard in Russia before the flight to Xiamen and the transfer to the unfinished offices."),
    leg("paper", "raid", "The letter stays behind", "The raid takes Zula to another building. Her message remains beneath the washroom sink in the tower."),
    leg("raid", "landing", "Jones takes Zula", "The boat, the pilots and the jet intervene between the collapse of the block and the Canadian landing."),
    leg("landing", "ledge", "Across the mountains", "Jones secures a guide. Several days of confinement and a forced border crossing intervene before the reunion."),
    leg("ledge", "thanks", "Two reunions", "The story leaves the heights for the fight at Jake’s and the mining camp before coming back to Iowa.", true),
    leg("address", "earlier", "A hidden message", "Somebody has to find the towels. Zula’s hope that a plumber will pass them along is only a possible chain of custody.", true),
    leg("earlier", "heard", "Old news arrives", "The writing has aged by the time Richard sees it. How long the email itself spent in transit remains open.", true),
    leg("heard", "cancel", "A change of plan", "Richard calls John and waits for visas. A different account of the plane’s movements then reaches him."),
    leg("outward", "inward", "Seen from the terrace", "The line joins two sightings across the weekend. Port Townsend names the holiday destination, leaving the crossing open."),
    leg("key", "last", "The cost of release", "The lock opens. Egdod can hold Sophia in his arms, but the chance for a conversation is already slipping away."),
    leg("bench", "map", "Where were we?", "Dodge asks about their place in the story. The two readers travel across an illustrated spread without moving from the park."),
  ];
  return {
    id: group + "-itinerary", name, sources: references,
    note: "Follow Zula past the point where her letter ends. Start again with the letter itself. In Fall, messages make a wave visible at the right moment. Only Sophia’s forty-eight hours with Richard have a measured bar. The scenes in Bitworld return to separate steps.",
    geography: { chart: "diagram", archetype: "itinerary", kicker: common.title, subtitle: "Old news and a wave on cue",
      edition: "Reamde · Day 4 and Day 15 · Fall, chs. 1, 54 and 56",
      spec: { title: name, work: common.title, ordinate: "stop-sequence",
        colophon: "Start each panel afresh. The last two pairs of steps leave the interval between the farewell and the reading open.",
        notes: ["The date on the towels is tentative.", "The only measured stay is Sophia’s visit.", "The final map is a picture in a book."],
        stations, panels, samples, travelers, legs } },
    books: books([rBasis, fBasis], [[novel, russian, rescue], [terrace, chalk, secondHalf, farewell]]),
  };

}
publish(itinerary());

// Natural Earth land polygons, 1:10m. Re-cut the two tiny windows with
// node tools/generators/reamde-and-fall.js data/reamde-and-fall-land FILE
// FILE = https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_land.geojson
const coastFile = path.join(__dirname, "../../data/reamde-and-fall-land/shorelines.json");
const bounds = [[117.86, 24.18, 118.58, 24.78], [-123.2, 47.435, -121.9, 48.28]];
function windows(file) {
  const land = JSON.parse(fs.readFileSync(file)).features.flatMap(({ geometry: g }) =>
    (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(poly => poly[0]));
  return bounds.map(box => land.flatMap(ring => {
    const pts = M.clip(ring, box);
    if (pts.length < 3) return [];
    const half = Math.floor(pts.length / 2);
    const thin = p => M.simplify(p, 0.0015).slice(0, -1);
    const result = [...thin(pts.slice(0, half + 1)), ...thin([...pts.slice(half), pts[0]])];
    return result.length < 3 ? [] : [result.map(p => p.map(n => Number(n.toFixed(5))))];
  }));
}
if (process.argv[3] && path.basename(process.argv[2]) === group + "-land") writeJSON(coastFile, windows(process.argv[3]));

// Natural Earth v5.1.2, ne_10m_{lakes,rivers}_north_america.geojson.
// The global layers omit these local waters. Cut to bounds[1], simplify
// at 0.002° and put the Skykomish, Snoqualmie and Snohomish downstream.
const lakeWashington = [
  [-122.34145, 47.64576], [-122.32979, 47.6489], [-122.32291, 47.65474], [-122.27348, 47.65286],
  [-122.24628, 47.67759], [-122.24882, 47.68492], [-122.26912, 47.69019], [-122.27397, 47.69519],
  [-122.28178, 47.72271], [-122.285, 47.74246], [-122.26757, 47.75672], [-122.2595, 47.75706],
  [-122.2639, 47.73262], [-122.26051, 47.71929], [-122.25076, 47.70674], [-122.2361, 47.69913],
  [-122.21696, 47.69981], [-122.20834, 47.66541], [-122.22194, 47.64661], [-122.2375, 47.63814],
  [-122.24086, 47.62591], [-122.22746, 47.61434], [-122.21489, 47.60872], [-122.20841, 47.59156],
  [-122.20249, 47.58313], [-122.194, 47.57932], [-122.19102, 47.56831], [-122.19995, 47.53785],
  [-122.20739, 47.52694], [-122.20944, 47.50386], [-122.24114, 47.51067], [-122.2554, 47.51714],
  [-122.26339, 47.52784], [-122.25939, 47.541], [-122.25089, 47.54918], [-122.24841, 47.55636],
  [-122.26974, 47.56458], [-122.28384, 47.57728], [-122.2866, 47.59219], [-122.2761, 47.63809],
  [-122.28431, 47.64327], [-122.30725, 47.64759], [-122.32627, 47.64297], [-122.32771, 47.63443],
  [-122.33195, 47.63023], [-122.33807, 47.63269], [-122.34404, 47.64205],
];
const snohomishBasin = [
  [
    [-121.9, 47.847], [-121.95232, 47.84791], [-121.97672, 47.84337], [-122.00973, 47.8252],
    [-122.03312, 47.82446], [-122.03296, 47.82076],
  ],
  [
    [-121.92763, 47.66967], [-121.94263, 47.6782],
    [-121.98408, 47.69147], [-121.99529, 47.70474], [-121.99694, 47.72197], [-121.98903, 47.74324],
    [-121.97228, 47.76067], [-121.96724, 47.77619], [-122.0094, 47.80858], [-122.03296, 47.82076],
  ],
  [
    [-122.03296, 47.82076], [-122.07465, 47.8472], [-122.08514, 47.86322], [-122.09414, 47.89783],
    [-122.11299, 47.91383], [-122.17291, 47.93369], [-122.18396, 47.94604], [-122.19999, 47.99365],
    [-122.20913, 47.9997],
  ],
];

// High ground from Mapzen Terrarium z9 elevation tiles
// (USGS via AWS Terrain Tiles, x423–424/y219–220 and x80–82/y177–178).
// The lines join selected local highs to suggest relief.
const uplands = [
  {
    ridges: [
      [[117.949, 24.656], [117.957, 24.671], [117.968, 24.678], [117.987, 24.676]],
    ],
    hills: [
      [[118.041, 24.685], [118.073, 24.671], [118.097, 24.639], [118.1, 24.625]],
      [[118.339, 24.664], [118.345, 24.659], [118.372, 24.654]],
      [[117.946, 24.512], [117.954, 24.504], [118.001, 24.507], [118.009, 24.512]],
      [[118.11, 24.454], [118.135, 24.459], [118.149, 24.467]],
      [[118.395, 24.452], [118.418, 24.464]],
      [[117.962, 24.387], [117.985, 24.364], [118.001, 24.377], [118.037, 24.384]],
      [[118.02, 24.284], [118.039, 24.307], [118.061, 24.332], [118.097, 24.314]],
    ],
  },
  {
    ridges: [
      [[-123.092, 47.949], [-123.072, 47.931], [-123.01, 47.923], [-122.97, 47.901], [-122.965, 47.85]],
      [[-123.105, 47.832], [-123.058, 47.84], [-123.023, 47.811], [-122.987, 47.776], [-122.929, 47.752]],
      [[-123.108, 47.678], [-123.075, 47.663], [-123.085, 47.628]],
    ],
    hills: [
      [[-123.078, 48.01], [-123.064, 47.978], [-123.009, 47.971]],
      [[-122.951, 48.015], [-122.973, 47.996], [-122.921, 47.951]],
      [[-122.855, 47.97], [-122.803, 47.912], [-122.781, 47.85], [-122.77, 47.783]],
      [[-122.852, 47.569], [-122.808, 47.563], [-122.748, 47.545]],
      [[-122.262, 48.145], [-122.24, 48.127], [-122.229, 48.109]],
      [[-122.097, 48.149], [-122.07, 48.116], [-122.05, 48.061]],
      [[-122.267, 47.924], [-122.265, 47.892], [-122.229, 47.864]],
      [[-122.13, 47.554], [-122.108, 47.545], [-122.086, 47.528]],
    ],
  },
];

function coastMap() {
  const { group: draw, line, shape, box, times } = K;
  const shores = JSON.parse(fs.readFileSync(coastFile));
  const anchors = {}, titles = {}, settlements = {};
  const land = { coast: [], lakes: [], rivers: [], ridges: [], hills: [] };
  const title = (label, x, y, size, kind = "chamber", angle = 0) => { titles[label] = [x, y, angle, size, kind]; };
  const kinmen = [118.376111, 24.445833, "GeoNames · Kinmen Island · CC BY 4.0",
    "https://www.geonames.org/advanced-search.html?q=Fukien"];
  const positions = { ...locations.reamde, Kinmen: kinmen, Seattle: locations.spew.Seattle,
    "Port Townsend": locations["fall-or-dodge-in-hell"]["Port Townsend"] };
  const bars = [];
  function panel(i, controls, km) {
    const x = i ? 894 : 26, y = 204, w = 480, h = 390;
    const view = M.panel(x, y, x + w, y + h);
    const p = M.flat(view, i ? [-123.11, 47.52, -121.99, 48.195] : [117.93, 24.26, 118.51, 24.70]);
    land.coast.push(...M.shores(p, shores[i], { smallest: 4 }));
    for (const key of ["ridges", "hills"])
      land[key].push(...uplands[i][key].map(line => line.map(([lon, lat]) => p.at(lon, lat))));
    if (i === 1) {
      land.lakes = M.shores(p, [lakeWashington]);
      land.rivers = M.streams(p, snohomishBasin);
    }
    const points = controls.map(([id, name, offset, kind]) => {
      const [lon, lat] = positions[name];
      const at = anchors[id] = p.at(lon, lat);
      settlements[name] = { at, offset, kind, major: true };
      return { id, lon, lat, at };
    });
    const lat = (bounds[i][1] + bounds[i][3]) / 2;
    const fit = fitProjection({ kind: "equirectangular", controls: points,
      barAtLatitude: lat, scale: { distance: km, units: "km" } });
    assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
    const width = fit.scale.width;
    const bx = i ? 1210 : 490, by = 149, nx = i ? 1340 : 635;
    bars.push(line([...box(x, y, w, h), [x, y]], 1.7),
      line([[bx - width / 2, by], [bx + width / 2, by]], 3),
      times(5, j => {
        const dx = bx + width * (j / 4 - 0.5);
        return line([[dx, by - 7], [dx, by + 6]], 1.4);
      }),
      shape([[nx, 84], [nx - 12, 151], [nx, 132], [nx + 12, 151]], "metal", "#514333"),
      line([[nx, 85], [nx, 158]], 1.2));
    title(km + " km", bx, by - 22, 20);
    title(i ? "North" : "N", nx, 69, i ? 15 : 19, "polity");
  }
  panel(0, [["xiamen", "Xiamen", [29, -25], "city"], ["isle", "Gulangyu", [-18, 29], "landmark"],
    ["kinmen", "Kinmen", [-15, -9], "landmark"]], 10);
  panel(1, [["seattle", "Seattle", [-16, -8], "city"], ["town", "Port Townsend", [22, 17], "port"]], 20);
  title("Reamde", 494, 65, 25, "polity");
  title("Fall", 923, 65, 25, "polity");
  title("Sophia watches Zula", 923, 123, 27);
  title("Two views from Seattle", 923, 161, 18, "region");
  title("China", 103, 270, 19, "polity");
  title("The strait", 301, 515, 18, "sea");
  title("Puget Sound", 1187, 421, 18, "sea", -72);
  title("Snohomish", 1310, 350, 15, "river", 38);
  title("Lake Washington", 1305, 505, 13, "sea");
  title("The block", 600, 236, 18, "region");
  title("The wrong flat", 600, 268, 20);
  title("505  ·  Jones", 587, 337, 16);
  title("405  ·  Marlon", 587, 396, 16);
  title("Zula sends", 600, 465, 17);
  title("the raid upstairs.", 600, 490, 17);
  title("Sokolov follows", 600, 546, 16);
  title("Olivia’s trail.", 600, 570, 16);
  title("The ferry", 800, 236, 18, "region");
  title("At the stern", 800, 268, 20);
  title("Zula and Csongor", 800, 465, 16);
  title("wave to Sophia.", 800, 490, 17);
  title("A message sets", 800, 546, 16);
  title("the moment.", 800, 570, 16);
  const flats = draw(
    shape(box(522, 298, 130, 118), "masonry", "#c09d78"),
    [304, 361].map((y, i) => shape(box(528, y, 118, 49), "interior", i ? "#a9c4af" : "#dcaf98")),
    line([[655, 389], [673, 389], [673, 329], [656, 329]], 2),
    line([[665, 321], [656, 329], [665, 337]], 2.6));
  const ferry = draw(
    shape([[716, 387], [878, 387], [860, 410], [733, 410]], "metal", "#3e6967"),
    shape(box(724, 365, 146, 22), "interior", "#e5debd"),
    times(9, i => shape(box(729 + 15.5 * i, 371, 10, 10), "glass", "#49686d")),
    shape(box(783, 334, 75, 31), "interior", "#d6ddce"),
    times(5, i => shape(box(788 + 14 * i, 342, 10, 13), "glass", "#4c7179")),
    shape(box(778, 329, 85, 6), "metal", "#3e6967"),
    person(738, 365, { scale: 2.3, pose: "cheer", tint: "#be4e44", skin: "#7b4937" }),
    person(761, 365, { scale: 2.3, pose: "cheer", tint: "#314c64" }),
    times(5, i => line([[724 + i * 12, 351], [724 + i * 12, 365]], 1)),
    line([[724, 351], [783, 351]], 1.5), line([[715, 412], [877, 412]], 1.8, "canal"));

  // Keep private rooms, imaginary towns and both digital worlds outside
  // the projected frames. The strips group scenes, without a distance axis.
  const strips = [];
  function strip(i, row, heading, names, tint) {
    const x = 26 + 700 * i, y = 657 + 41 * row;
    strips.push(shape(box(x, y - 19, 648, 36), "interior", tint),
      line([[x + 96, y - 16], [x + 96, y + 14]], 1));
    title(heading, x + 49, y + 5, 13, "region");
    names.forEach((name, j) => {
      const at = anchors["scene-" + i + "-" + row + "-" + j] = [x + 110 + j * 108, y];
      settlements[name] = { at, offset: [10, 4], kind: "landmark", major: true };
    });
  }
  for (const i of [0, 1]) title(i ? "Fall  ·  Scene index, no scale" : "Reamde  ·  Scene index, no scale",
    350 + i * 700, 624, 16, "polity");
  const ground = "#e8d5ab", game = "#d8cee0", simulation = "#c0d4bb";
  strip(0, 0, "Selkirks", ["Crest", "The crick", "County seat", "Kootenay", "Schloss"], ground);
  strip(0, 1, "The drive", ["Elphinstone", "Kelowna", "Abbotsford", "Truck gate", "Georgetown"], ground);
  strip(0, 2, "T’Rain", ["Flatlands", "Cairn", "Limbo", "Far junction", "Torgai"], game);
  strip(0, 3, "The raid", ["Vladivostok", "Floor 43", "Flat 505", "Heartless", "Mine strip"], ground);
  strip(0, 4, "Olivia", ["Taipei", "Singapore", "London", "Manila", "Vancouver"], ground);
  strip(0, 5, "Csongor", ["Ship’s deck", "Luzon", "Game café", "Embassy", "Driveway"], ground);
  strip(0, 6, "The fight", ["Ladder", "Talus", "Jake’s farm", "Log cabin", "Iowa farm"], ground);
  strip(1, 0, "Dodge", ["Terrace", "Bakery", "Pill Hill", "Clinic", "Hospital"], ground);
  strip(1, 1, "Corvallis", ["Hotel", "Bitterroots", "Missoula", "Moab", "Angel Rock"], ground);
  strip(1, 2, "Earth", ["Iowa road", "Princeton", "South Lake", "Displays", "Capitol Hill"], ground);
  strip(1, 3, "Bitworld", ["First coast", "Cape", "River mouth", "Peaks", "Hill park"], simulation);
  strip(1, 4, "Exile", ["Garden", "Precipice", "Hive", "Hilltop tree", "Fire tower"], simulation);
  strip(1, 5, "Quest", ["Cave", "Chasm", "Cube", "Fastness", "Bridge"], simulation);
  strip(1, 6, "Coda", ["West tower", "Crater", "Memorial", "New park", "Map spread"], simulation);
  const urls = [[edition, mcfarlane, schoensee, novel, russian, rescue, endings, farm], [terrace, chalk, firstHalf, secondHalf, farewell]];
  const visit = (id, place, label, locator, note, refs, item) => ({
    id, place, label, locator, note, refs,
    links: item ? [{ label: "In the itinerary", hash: "#" + group + "-itinerary?item=" + item }] : [],
  });
  const journey = (name, note, visits) => ({ name, note, major: true, visits, stops: visits.map(v => v.place),
    refs: [...new Set(visits.flatMap(v => v.refs))] });
  const captives = journey("Zula and Peter", "The search for a player becomes a forced journey. The letters on Sokolov’s hand supply the destination well before the jet lands there.", [
    visit("captives/loft", "Seattle", "Peter’s loft", "Day 1 · Georgetown, the webcams and the call to Corvallis",
      "Zula writes the address and the name Xiamen on Sokolov’s hand. Corvallis believes he has been helping a colleague with a research problem.", [3, 0], "loft-night"),
    visit("captives/plane", "Vladivostok", "A new passenger", "Day 1 · Sokolov names the stop, then Csongor boards",
      "Zula expects Xiamen. Sokolov supplies a different name. At the snowy airfield Ivanov leaves the plane and Csongor joins the two captives in the rear cabin.", [3], "russia"),
    visit("captives/raid", "Xiamen", "Landing on the island", "Day 1 · final approach, window shades and the waiting vehicles",
      "The jet bypasses the terminal after landing. Zula and Peter wait on board for hours before the move into town. The pin represents the city as a whole.", [3, 1, 2], "raid"),
    visit("captives/tower", "Floor 43", "An office without tenants", "Days 2–4 · Ivanov’s unfinished offices, letter recalled on Day 15",
      "A high window offers a wide view but gives the captives little freedom. In the women’s washroom Zula finds a hiding place for an account of the kidnapping.", [4], "paper"),
  ]);
  const pursuit = journey("Sokolov", "A street address leads Sokolov across the water. The water taxi and the final swim take him and Olivia to another jurisdiction before their paths diverge.", [
    visit("pursuit/city", "Xiamen", "A translated address", "Day 4 · hotel concierge after the explosion",
      "Along with the surveillance equipment Sokolov has taken Olivia’s things. He needs the concierge to make sense of the address before he sets out for her island.", [4], "raid"),
    visit("pursuit/isle", "Gulangyu", "Olivia comes home", "Day 4 · Olivia’s flat, return from hospital and the vodka",
      "Sokolov is already inside when Olivia returns. Their later escape by water follows a further trip back to the city. UNESCO supplies the island reference point.", [4], "raid"),
    visit("pursuit/kinmen", "Kinmen", "Obstacles on the beach", "Days 4–5 · beach defences, vines and the morning airport message",
      "Olivia feels the bottom as they swim ashore. The beach obstacles and then the vegetation offer cover. The meeting at the airport is still only a proposal.", [4], "cancel"),
  ]);
  const landfall = journey("Richard’s first crossings", "During the drive after Thanksgiving, Richard recalls the journeys that made him a landowner on both sides of the border. Years separate the first descent from the purchase.", [
    visit("landfall/crest", "Crest", "The Selkirk Crest", "Thanksgiving · after Red Oak, the bearskin recollection",
      "Carrying the hide without a map, Richard tries to leave the exposed ridgeline. The close growth on the slopes keeps driving him back up into the sun.", [3]),
    visit("landfall/cabin", "The crick", "Prohibition Crick", "Thanksgiving · the remains of a one-room shack",
      "Near water at last, he finds the remains of a roof and learns that other people knew this route first. He later makes the old whiskey runners’ cabin a base on the US side.", [3]),
    visit("landfall/records", "County seat", "Records in Bourne’s Ford", "Thanksgiving · recollection of the 1977 amnesty",
      "Free to use his own name, Richard drives down the valley to the county seat. A search of the records lets him buy the ground where the cabin stands.", [3]),
    visit("landfall/lake", "Kootenay", "The British Columbia shore", "Thanksgiving · late 1970s, the cabin he imagined building",
      "He daydreams about settling on the American property. The pleasure of spending money on the shore of Kootenay Lake keeps him on the Canadian side.", [3]),
    visit("landfall/schloss", "Schloss", "A mine becomes a resort", "Thanksgiving · Richard and Chet restore the stone walls",
      "The old miner’s Alpine house gives Richard and Chet a project. Once other people can run the resort, its owner has enough time to become a serious player.", [3]),
  ]);
  const drive = journey("Zula takes the wheel", "Peter insists on a busy crossing. A traffic sign gives Zula a choice he had hoped to make himself.", [
    visit("drive/schloss", "Schloss", "Before the photograph", "Day 0 · Peter’s deal with Wallace, then Zula’s request",
      "Zula asks for a photograph with Richard just before departure. By then Peter has used the borrowed drive and taken payment for the files.", [3], "loan"),
    visit("drive/dinner", "Elphinstone", "A change of route", "Day 0 · across the dam to Elphinstone, the pad thai",
      "The two-lane highway follows the river to the lake. Over dinner Peter proposes staying in Canada longer instead of turning south for Metaline Falls.", [3]),
    visit("drive/highway", "Kelowna", "A straighter highway", "Day 0 · the detour around the Okanagan switchbacks",
      "The northern detour gets the pair onto a straighter road in the dark. The more distance Peter puts between the car and the first possible crossing, the more relaxed he seems.", [3]),
    visit("drive/keys", "Abbotsford", "A stop near the line", "Day 0 · Peter’s stop outside Vancouver",
      "The car reaches another plausible crossing. Peter wants to rest and makes a point of asking the new driver to continue west toward Peace Arch.", [3]),
    visit("drive/truck", "Truck gate", "The Truck Crossing", "Day 0 · electronic queue signs and the merge onto I-5",
      "Zula picks the shorter line east of Peace Arch. On I-5 Peter admits that the cash in the car should have been declared. The argument lasts to Seattle.", [3], "gate"),
    visit("drive/loft", "Georgetown", "Returning for her belongings", "Day 1 · Peter’s loft, the car in the alley",
      "After the breakup Zula returns to collect her things. The sight of a convertible with the door open and the sound of Wallace arguing downstairs interrupt her packing.", [3], "loft-night"),
  ]);
  const ransom = journey("Zula and Wallace in T’Rain", "The ransom attracts thieves to the same intersections as the victims. Death saves Wallace’s money and changes the pair’s choice of arrival point.", [
    visit("ransom/exchange", "Flatlands", "A moneychanger", "Day 1 · after the choice of Earthtone characters",
      "Wallace’s T’Kesh and Zula’s mage can travel together under the new colour alliances. In the city below the foothills Wallace acquires the thousand gold pieces.", [3]),
    visit("ransom/stone", "Cairn", "Nearest ley line", "Day 1 · the arrival scatter and the boulder",
      "A cairn marks the junction. The two players materialize apart on ground covered with dead characters. Thieves already know where ransom carriers will appear.", [3]),
    visit("ransom/death", "Limbo", "Taking the gold along", "Day 1 · Wallace chooses to fall on his sword",
      "Wallace sends his character to Limbo before the attackers can capture him. Zula’s character is already there. He still has his equipment and the full payment.", [3]),
    visit("ransom/retry", "Far junction", "The long way round", "Day 1 · second teleport, an hour’s ride from the objective",
      "Another gang is waiting even here. When Zula sees some attackers go down with arrows in their backs, the pair try again in the hope that the thieves will fight each other.", [3]),
    visit("ransom/hunt", "Torgai", "The night disappears", "Day 1 · morning at the loft, then Corvallis checks the Torgai activity",
      "The repeated attempts swallow hours. When Zula later calls Corvallis about a healing spell, he can see that she was in the hills. That detail helps her ask for a player’s address.", [3, 1]),
  ]);

  const raid = journey("Sokolov and the false address", "Ivanov’s armed party relies on Zula’s reading of the fuse panel. The room number changes whose activities the operation exposes.", [
    visit("raid/office", "Floor 43", "Orders at the tower", "Days 2–4 · Ivanov’s offices and the search for the Troll",
      "Sokolov is responsible for the party’s safety and for making the search work. In the same offices Zula tries to keep the inquiry going without delivering a stranger to Ivanov.", [4, 1]),
    visit("raid/basement", "Xiamen", "The fuse panel", "Day 4 · apartment block, test of the circuit for 405",
      "Zula believes flat 405 houses the hackers. She gives Sokolov the number one storey higher, thinking the lack of a fuse means the flat is empty. The contacts tell a different story.", [4], "raid"),
    visit("raid/ambush", "Flat 505", "The room above Marlon", "Day 4 · the breach, gunfire overhead in 405",
      "Sokolov encounters armed men inside the apartment. The noise alerts Marlon below. The adjacent floors in the section stand for this vertical relation alone.", [4]),
  ]);
  const coast = journey("Zula and Jones", "Jones reaches the United States by way of a Canadian landing and a forced mountain crossing. Zula first offers her uncle as a reason to keep her alive. Later she helps him escape.", [
    visit("jones/block", "Xiamen", "A different captor", "Day 4 · basement handcuffs and the street explosion",
      "Zula is attached to Jones by a chain as they leave the building. The fighting changes the identity of her captor while the men who had been pursuing the hackers scatter.", [4, 1], "raid"),
    visit("jones/offshore", "Heartless", "An island by a nickname", "Day 4 · Jones’s boat, tea and the passage around the airport",
      "Jones explains the nickname to Zula while they are under way. The label denotes the island in the account of the crossing. It gives no position for a landing or a modern identification.", [4]),
    visit("jones/jet", "Xiamen", "The pilots return", "Days 4–5 · hotel encounter with Ivanov’s pilots and the business terminal",
      "Zula must help Jones get control of the jet. Its departure gives her a view of the coast that Olivia and Sokolov have just reached by water.", [4]),
    visit("jones/strip", "Mine strip", "A forced landing", "Days 5–6 · wrecked jet, discussion of Richard’s resort and the mine buildings",
      "The plane overshoots a short strip high in the mountains. Zula identifies British Columbia and offers Jones an introduction to Richard. She cannot yet place the camp precisely.", [4, 1], "landing"),
    visit("jones/view", "Schloss", "Visible at last", "Day 18 · the overlook above the resort",
      "From above the valley Zula recognises her uncle among the men below. Her captors have brought her into view as proof that the hostage they are using to compel a guide is alive.", [4]),
    visit("jones/ledge", "Ladder", "An embrace on the heights", "Day 21 · rope ladder and parting, Reamde p. 923 in Martín, p. 195",
      "Richard climbs to Zula and the two hold each other. Before they separate he tells her how much she means to him. For once neither needs another person to convey the news.", [4, 5], "ledge"),
    visit("jones/slope", "Talus", "Olivia’s bicycles", "Day 21 · above the trees on Abandon Mountain",
      "Exposed on the loose rock, Zula benefits from fire from higher up the slope. Olivia leads her to the mountain bikes for the run down toward Jake and John.", [4]),
    visit("jones/farm", "Jake’s farm", "Danger at the house", "Day 21 · approach with Olivia, Elizabeth at the shelter door",
      "Jake heads for his family while Zula and Olivia approach through the trees. Zula recognises Marlon and Csongor and can vouch for them in the middle of the fighting.", [4]),
    visit("jones/home", "Iowa farm", "The next Thanksgiving", "Closing Thanksgiving · the video call and the arrival of Yuxia",
      "After a memorial that includes John, Zula appears on the family side of a video call with Olivia and Sokolov. Later she can greet Yuxia in person at the farm.", [4], "thanks"),
  ]);
  const intel = journey("Olivia tests the flight", "The aircraft’s identification follows Olivia through a debriefing and a fruitless search in the Philippines. She reaches Richard before he can act on his older evidence.", [
    visit("intel/beach", "Kinmen", "The aircraft number", "Day 5 · departure from the western beach, later debriefing",
      "Before swimming out to his own transport, Sokolov gives Olivia a way of identifying the jet. It becomes one of the few clues that can be checked across borders.", [4]),
    visit("intel/taipei", "Taipei", "The first transfer", "Day 15 · Olivia’s account of the flights from Kinmen",
      "Reconstructing her travel for the British service, Olivia places Taipei between the island and Singapore. Her difficulty is when she could safely have reported the plane.", [4]),
    visit("intel/singapore", "Singapore", "An opportunity lost", "Day 15 · the debriefing timeline and the Singapore connection",
      "She can measure her own movements against the aircraft’s possible range. By her arrival in Singapore, the delay in passing on the clue already matters.", [4]),
    visit("intel/london", "London", "Questions after Heathrow", "Day 15 · medical examination and the whiteboard",
      "The questioning turns from Olivia’s escape to the identity of the jet and its passengers. A line of possible travel emerges that investigators can test elsewhere.", [4]),
    visit("intel/manila", "Manila", "Seamus and the missing jet", "Day 15 · Philippine inquiry, return to Manila after Zamboanga",
      "The inquiry brings Olivia and Seamus together. They return to Manila with reasons to doubt a local landing. A North American destination calls for a different search.", [4]),
    visit("intel/bc", "Vancouver", "Ahead of the paperwork", "Day 15 · the flight to Vancouver and arrangements with the FBI",
      "Olivia heads for the Pacific Northwest while permission to meet the American investigators is working its way through official channels. She reaches them earlier than expected.", [4]),
    visit("intel/terminal", "Seattle", "The woman called Laura", "Day 15 · the Seattle terminal conversation resumed before Day 17",
      "Olivia tells Richard she believes Zula is already nearby. They leave for Georgetown. He never boards the China flight, and her theory has yet to produce a sighting.", [4], "cancel"),
  ]);
  const home = journey("Richard follows the evidence", "A missing person, pictures of a letter, a living hostage and an armed opponent each require a different response from Richard. The route ends where the family first gathered.", [
    visit("home/start", "Iowa farm", "A name corrected", "Opening Thanksgiving · the pasture and the introduction to Peter",
      "Richard’s first task is to attach the right name to his niece. Their meeting happens within earshot of the shooting at the creek, a ritual the last pages will revisit.", [3, 7], "hug"),
    visit("home/loft", "Georgetown", "The ruined security equipment", "Day 6 · entry into Peter’s loft and discovery of the wireless drive",
      "Richard’s inspection of the apartment turns up damaged equipment and a separate drive. The missing occupants have left electronic traces that he and Corvallis can investigate.", [4]),
    visit("home/mail", "Seattle", "Three attachments", "Day 15 · Richard retrieves the apparent spam while watching Torgai",
      "The photographs show Zula’s handwritten towels. Even if the date is right, they put her in Xiamen roughly ten days ago. John’s copy cannot make an illegible line any clearer.", [4], "heard"),
    visit("home/return", "Schloss", "The demand for a guide", "Days 17–18 · return to British Columbia, Jones in the valley",
      "The resort Richard helped restore sits near his old routes. Jones has brought his hostage north to exact Richard’s cooperation in crossing the border.", [4]),
    visit("home/climb", "Ladder", "A way up", "Day 21 · Richard at the foot of the rope ladder",
      "Escaping his escort gets Richard to a cliff below Zula. A makeshift ladder lets him climb the final section. The old report can finally give way to a face-to-face exchange.", [4, 5], "ledge"),
    visit("home/duel", "Log cabin", "One wall between them", "Day 21 · the mining camp, Reamde pp. 1035–1036 in Martín, p. 202",
      "Richard and Jones take cover on opposite sides of a log wall. Jones looks away at the cat and Richard shoots him. The earlier story of the bear returns at the decisive moment.", [4, 6]),
    visit("home/thanksgiving", "Iowa farm", "The party returns", "Closing Thanksgiving · Sokolov’s leg and the car in the pasture",
      "Richard sees how well John’s prosthesis fits Sokolov over the video link. Seamus and Yuxia then arrive in person. The invitation indoors closes a second Thanksgiving at the farm.", [4], "thanks"),
  ]);

  const parents = journey("Zula and Csongor", "Sophia watches her parents depart and return. Their holiday destination leaves their route across the Sound open.", [
    visit("holiday/away", "Seattle", "A wave from the stern", "Ch. 1 · the Seattle terrace",
      "Richard helps Sophia aim the binoculars at the ferry. Zula and Csongor wave from the upper deck.", [0, 1], "outward"),
    visit("holiday/break", "Port Townsend", "The holiday", "Ch. 1 · the two nights away",
      "The parents choose Port Townsend for their break. The excerpt gives no ferry connection all the way from Seattle.", [0], "stay"),
    visit("holiday/back", "Seattle", "Back in view", "Ch. 1 · Sunday evening",
      "The ferry returns and Sophia sees her parents again. The binoculars are still on Richard’s terrace.", [0, 1], "inward"),
  ]);
  const weekday = journey("Dodge goes to the clinic", "The bag Richard carries from home brings both a bakery gift and a piece of the street back into Sophia’s life after the medical emergency.", [
    visit("morning/window", "Terrace", "A sack left behind", "Ch. 1 · the morning after the weekend, the picture books",
      "The family’s departure leaves a sack of books in Richard’s keeping. The return of a familiar illustration to view is one reason this morning lasts much longer in memory than he expects.", [0, 1], "stay"),
    visit("morning/apple", "Bakery", "Vo’s apple", "Ch. 1 · the lobby entrance and the bakery counter",
      "The bakery connects to his building without a step outdoors. Vo gives Richard a real apple for lunch after the conversation about its quality.", [1]),
    visit("morning/leaf", "Pill Hill", "Red on the wet pavement", "Ch. 2 · after the bus ride, Cherry Street",
      "Going uphill to the appointment, Richard catches a red maple leaf. The colour makes him think about subjective experience. He has something else to take to Sophia.", [1]),
    visit("morning/sign", "Clinic", "A warning at the counter", "Chs. 2–3 · the check-in sign and Corvallis in the waiting room",
      "Richard confronts a fasting instruction too late. Corvallis has agreed to collect him after the procedure and is working on his laptop when the emergency begins.", [1]),
    visit("morning/transfer", "Hospital", "An unexpected transfer", "Ch. 3 · ambulance, admission barrier and elevators",
      "The ambulance travels only a short distance. Corvallis can follow on foot but cannot get through to his friend on his own. Zula’s arrival changes his access.", [1]),
  ]);
  const executor = journey("Corvallis and the family", "His position changes at each door. He is a friend when he reaches the hospital, an executor in the family deliberations and the first in this group to recognise the chalk likeness.", [
    visit("executor/wait", "Clinic", "A designated escort", "Ch. 3 · Corvallis looks up from his laptop",
      "He expects to take a sleepy patient to lunch. The movement of staff through the waiting area and then the appearance of a gurney revise that plan immediately.", [1]),
    visit("executor/call", "Hospital", "Who may enter?", "Ch. 3 · Corvallis stopped at the barrier",
      "The question of his relationship to Richard has immediate physical consequences. Zula can take him farther into the building than his own explanation got him.", [1]),
    visit("executor/protocol", "Hotel", "A family conference", "Ch. 4 · hotel suite, Stan’s account of the directive",
      "Preserving the brain and withdrawing ordinary support turn out to be connected instructions. The discussion leaves room for an alternative to the original preservation technique.", [1]),
    visit("executor/chalk", "Clinic", "The portrait outside", "Ch. 5 · chalk rainbow, flowers and controller cord",
      "On his return to the practice Corvallis recognises the character Egdod. The drawing sits on a Seattle sidewalk although the character it depicts belongs to T’Rain.", [1]),
  ]);
  const moab = journey("Corvallis checks the news", "A mountain exercise ends abruptly. Corvallis tests a disaster story by finding a guide who can tell him what happened on the ground, then visits the very town reported lost.", [
    visit("moab/camp", "Bitterroots", "The legion’s camp", "Ch. 9 · the phone inside the tent",
      "The reenactors in western Montana are standing in for Romans in the Alps. Corvallis leaves the meadow and glimpses television coverage through the window of an RV below.", [1]),
    visit("moab/jet", "Missoula", "A change of destination", "Chs. 9–10 · drive down the Bitterroot Valley and the map aboard the jet",
      "Corvallis requests a plane to San Jose. Once airborne he notices that Moab lies at roughly the same distance. A post by Maeve gives him someone there to contact.", [1]),
    visit("moab/shop", "Moab", "The shop and Main Street", "Ch. 10 · Maeve’s satellite phone, office and shopping trip",
      "Maeve was loading a van when the supposed attack occurred. The guide can account for the early hours and later drives Corvallis through town. The reported catastrophe was a hoax.", [1]),
    visit("moab/crew", "Angel Rock", "Checking on the jet", "Ch. 10 · Angel Rock Ranch lodge and the pilots",
      "Maeve and Corvallis drive out to find the crew. Bonnie has gone to the lodge and the pilots are waiting for fuel. The stop explains why a closed airport has not ended the trip.", [1]),
    visit("moab/return", "Moab", "An official visit", "Ch. 10 · the drive back and the presidential arrival",
      "An official account catches up with what local people could already tell them. The survival of the town is now public knowledge, yet the story of its destruction will outlive the correction.", [1]),
  ]);
  const student = journey("Sophia on the road", "The student who will run Richard’s scan first has to find her way through a country where people disagree about which towns still exist.", [
    visit("student/east", "Princeton", "Planning the journey", "Chs. 12–14 · the Princeton group and Sophia as driver",
      "The four students travel with unequal experience behind the wheel. Sophia identifies herself as the driver when the party takes charge of its vehicle. The pin names their college affiliation.", [1]),
    visit("student/farm", "Iowa road", "Forthrast country", "Chs. 14–16 and 19 · the road across Iowa and the family visit recalled",
      "The car gives Sophia time to explain the family to her companions. Later she tells Zula about visiting the farm and renewing family connections.", [1, 2]),
    visit("student/detour", "Moab", "Enoch’s detour", "Ch. 16 · the approach to Moab and the radiation warning",
      "Enoch asks them to go south. They pass a warning about radiation, then see the town ahead. The gap between the sign and the view gives Sophia a way to ask him about the world before Moab.", [2]),
    visit("student/reunion", "South Lake", "The foundation offices", "Chs. 18–19 · the pier on Lake Union and the reunion with Zula",
      "In Seattle Sophia meets her mother at the foundation. The daughter who returns is old enough to choose what part she will play in the work that carries the family name.", [2]),
    visit("student/thesis", "Princeton", "Work on the connectome", "Chs. 20–22 · the senior project, access and the meeting with Solly",
      "Dodge’s surviving data supply a thesis subject. Acquiring access, understanding the material and actually running it turn out to be separate tasks. Princeton marks her studies, not a server location.", [2]),
  ]);
  const observatory = journey("Zula’s last walk", "At the end the observer’s position changes again. Zula can see a remote world in extraordinary detail, then barely see her own neighbourhood through fog.", [
    visit("watch/pier", "South Lake", "A shared workplace", "Ch. 55 · Zula goes to work on an autumn evening",
      "She had mostly given up watching Bitworld because events raced past too fast. On hearing that something is happening she sets off for one of the few places people still gather to work.", [3]),
    visit("watch/change", "Displays", "Watching time slow", "Ch. 55 · the visualizations and the falling time ratio",
      "The staff can inspect ever finer details as the images appear to slow. The change affects what an observer here can see. It supplies no fixed conversion for earlier chapters.", [3]),
    visit("watch/hill", "Capitol Hill", "The walk with Enoch", "Ch. 55 · trees and gold mist before the cut to Dodge",
      "Zula imagines that the little space visible around her might resemble the limits of Dodge’s first world. Enoch’s voice reaches her after she can no longer see him.", [3]),
  ]);
  const shapeLand = journey("Egdod makes a coast", "The maker tests the extent of the Land by finding something he left behind. His flight supplies an order for the scenery without requiring a projection of Bitworld.", [
    visit("making/sea", "First coast", "Land to the left", "Ch. 28 · flight along the new shore",
      "The movement of waves against rocks gives Egdod another problem to solve. He keeps the land on his left and the water on his right while revisiting details that attract his attention.", [2]),
    visit("making/cape", "Cape", "Turning one way", "Ch. 28 · the rule for bending the shore",
      "He wants to get back to the interior. Keeping the turns in the same general direction eventually brings him round a newly formed headland.", [2]),
    visit("making/mouth", "River mouth", "A rock he knows", "Ch. 28 · recognition at the river mouth",
      "The rock has kept its shape because the underlying material answers to his will. Recognising it after rounding the cape tells him that the coast now closes.", [2]),
    visit("making/high", "Peaks", "Forests at different heights", "Ch. 28 · circling the mountains and following a tributary",
      "He decides against covering every slope with the same red forest. Flying back above a tributary lets him compare the dark mountain growth with the trees nearer the river.", [2]),
    visit("making/park", "Hill park", "Return to the fallen leaves", "Ch. 28 · landing at the park and raising the walls",
      "The park first occupied flat ground. He has already turned it into a hill. Now he raises walls around the summit, finding the beginnings of other minds in the leaves below.", [2]),
  ]);
  const quest = journey("Prim and the key", "What looks like a missing crossing becomes a shortcut. The party turns up on the far side of the chasm, still needing to find the key and get it to the Fastness.", [
    visit("quest/cave", "Cave", "A way through", "Chs. 53–54 · the fallen tree and Mab’s light at the cave entrance",
      "After a wet night under a fallen tree, Corvus wants everyone to run for the cave. A night climb and an attack from the ridge intervene. Inside at last, the party discovers a passage made for travel.", [3]),
    visit("quest/chasm", "Chasm", "Already across", "Ch. 54 · the snowy slope and the broken bridge in the distance",
      "When the others tumble out after Prim, the great gap lies behind them. The remnant of the bridge helps them recognise the ground without their having walked across it.", [3]),
    visit("quest/block", "Cube", "A puzzle in shelter", "Ch. 54 · Corvus leads them to the adamant cube",
      "The object is tucked out of the weather against a spur. Corvus treats it as evidence for a different level of existence. The others need more than its shape to persuade them.", [3]),
    visit("quest/lock", "Fastness", "The lock and the key", "Ch. 54 · the party reaches the steps",
      "The key they have extracted has a use here. The effort to open the Fastness continues while the fighting on the bridge threatens those working at the lock.", [3]),
    visit("quest/battle", "Bridge", "Prim watches the duel", "Ch. 54 · the black arrow and Egdod’s return, Fall p. 859 in Martín, p. 197",
      "Prim draws El’s attention and an arrow strikes her. Egdod can finally hold Sophia as they speak without words. The bridge marks the battle she watches from the steps.", [3, 4]),
  ]);
  const coda = journey("Dodge’s morning circuit", "The last chapter gives the shape of a city in flight, then gives Sophia a different way to navigate. Her finger can cross a whole ocean without leaving the bench.", [
    visit("morningflight/tower", "West tower", "A morning above the city", "Ch. 56 · the vine railing and the view west",
      "Dodge wakes high above the streets. Spring has woven vines between the columns to keep a small soul safe. From the west tower he looks toward the park.", [3]),
    visit("morningflight/lake", "Crater", "A lake of chaos", "Ch. 56 · the flight over the old impact site",
      "The hole his fall made is now a round lake. Looking through it, Dodge can see the Fastness below. With nothing there calling for his attention, he continues his circuit.", [3]),
    visit("morningflight/cube", "Memorial", "A cube with a perch", "Ch. 56 · the new building between crater and park",
      "A building repeats the form of the cube that held the key. The roof shelters a great talking bird. Its memorial purpose and the work inside have survived the quest.", [3]),
    visit("morningflight/park", "New park", "The child at the bench", "Ch. 56 · Spring’s plantings and the waiting child",
      "Spring has made a park on the old accumulation of stones. The child with the picture books is there as usual. Dodge pretends they have lost their page.", [3, 4], "bench"),
    visit("morningflight/book", "Map spread", "The last journey", "Ch. 56 · the closing illustrated map, ship, castle, cottage and valley",
      "Sophia’s finger moves from the ship to a hill hiding a giant, north to Edda’s cottage and east to the valley. The question she repeats concerns the giantess’s height. This travel takes place on paper.", [3], "map"),
  ]);

  const survivors = journey("Csongor and Marlon", "The men who tried to find each other through a network now have to share a boat. Their search for money on Luzon brings them back to the game before they can return to North America.", [
    visit("boat/shore", "Xiamen", "Running together", "Day 4 · the street after the explosion and Yuxia’s van",
      "Csongor and Marlon escape the wrecked block on the same side. The programmer who had been helping to hunt the Troll now needs Marlon’s help in following Zula.", [4]),
    visit("boat/pursuit", "Heartless", "A small boat in pursuit", "Day 4 · approach to the island and Yuxia’s instructions",
      "The pursuit in the smaller craft brings the two men close enough for a desperate attempt to board. Contact with Yuxia on the larger vessel helps them work out which side to approach.", [4]),
    visit("boat/deck", "Ship’s deck", "A different crew", "Day 5 · the cutters, the wounded survivors and the fuel estimate",
      "Marlon helps Csongor disentangle himself on deck. With Yuxia they have survived the fight for the vessel. Now the fuel in its tanks sets a severe limit on where they can take it.", [4]),
    visit("boat/landing", "Luzon", "An empty bag", "Day 17 · landfall and the inventory on the sand",
      "After the storm and the long approach under sail, a crowd strips the boat. Csongor recovers the bag only to find the cash gone. A handful of foreign notes has to carry them farther.", [4]),
    visit("boat/online", "Game café", "Looking for money", "Days 17–18 · Marlon’s contacts and Csongor’s borrowed character",
      "Marlon knows people who can turn game earnings into spendable money. While he organises players online, Csongor and Yuxia discover how little of Zula’s ordeal has become public.", [4]),
    visit("boat/embassy", "Embassy", "Seamus in Manila", "Day 19 · the embassy visit and the problem of documents",
      "Seamus gets them to the US embassy in Manila. Explaining the party and securing permission to travel are harder for the two Chinese survivors than for the Hungarian citizen.", [4]),
    visit("boat/fuel", "County seat", "An unexpected car", "Day 21 · Bourne’s Ford fuel stop",
      "Csongor and Marlon see a blue Subaru while trying to catch up with the others. Following it leads them toward the very people they had been hoping to reach.", [4]),
    visit("boat/roll", "Driveway", "Back on four wheels", "Day 21 · the overturned vehicle and the drive to Jake’s",
      "Their vehicle rolls all the way over and comes up on its wheels. A search for a way off the road brings them to the entrance to Jake’s property.", [4]),
    visit("boat/recognised", "Jake’s farm", "Someone knows them", "Day 21 · Jake at the house, Zula calls out",
      "To Jake, armed strangers at his house look like another threat. Zula’s shout can tell him something a weapon cannot. These two men are friends.", [4]),
  ]);
  const children = journey("Adam and Eve", "Before their expulsion the pair have known only the inside of an enclosure. Follow the ways they learn to measure height, find food and tell a habitation from an accident of the landscape.", [
    visit("children/breach", "Garden", "An opening in the wall", "Ch. 43 · the apple, then the breach made by El",
      "El opens a passage through the wall. The fragments become an uncomfortable path for two pairs of bare feet. Their knowledge of what lies outside begins with the material of the enclosure.", [3]),
    visit("children/drop", "Precipice", "The distance down", "Ch. 43 · the view from the brink and the angel’s offer",
      "The towers that seemed so high within the Garden give the children almost no sense of the distance to the surface below. They need an angel to make the descent.", [3]),
    visit("children/hive", "Hive", "Light at ground level", "Ch. 43 · the branching object near the landing",
      "Drawn to its light and sound, they can distinguish the regular pattern of cells in a structure whose branching outline looked organic from above.", [3]),
    visit("children/tree", "Hilltop tree", "A meal from Mab", "Ch. 43 · dawn under the tree and the nut",
      "Mab can tell them that the unfamiliar nut is edible and must be cracked. This practical knowledge matters as the two travel hungry through the hills toward the distant building.", [3]),
    visit("children/tower", "Fire tower", "An unexpected welcome", "Ch. 45 · souls on the road and the fires by the tower",
      "The people feeding the fires greet them as if they have brought an offering. Eve insists that the souls following them are free to choose. Later the pair can share the workers’ food.", [3]),
  ]);

  const routes = [[captives, pursuit, landfall, drive, ransom, raid, coast, intel, home, survivors],
    [parents, weekday, executor, moab, student, observatory, shapeLand, children, quest, coda]];
  // The strips index scenes. Each leg describes the transition instead of
  // plotting a straight route over the unrelated coastal projections.
  const passages = [];
  const gaps = (route, reasons) => {
    assert.equal(reasons.length, route.stops.length - 1, route.name);
    reasons.forEach((why, i) => {
      const from = route.stops[i], to = route.stops[i + 1];
      if (!passages.some(p => p.from === from && p.to === to)) passages.push(cut(from, to, why));
    });
  };
  gaps(captives, [
    "Day 1 · the prisoners wake aboard the jet. The transfer from the loft is missing from their account.",
    "Csongor joins the party before the onward flight to the Chinese island.",
    "After the wait on the tarmac a convoy leaves the airport for Ivanov’s base.",
  ]);
  gaps(pursuit, [
    "Sokolov traces Olivia to Gulangyu. The small island falls below the detail of the coastline here.",
    "A further visit to Xiamen intervenes before the water taxi and swim to Kinmen.",
  ]);
  gaps(landfall, [
    "A descent with the bearskin leads to water and the collapsed roof.",
    "The amnesty separates the years on foot from the later drive to consult the records.",
    "The site of a proposed cabin gives way to a recollection of life in Canada.",
    "An abandoned mine and a house worth salvaging bring Richard and Chet together.",
  ]);
  gaps(drive, [
    "The access road crosses a dam before the two-lane road by the river.",
    "They take the western option and detour north for an easier highway.",
    "The night drive brings them close to the US line again before Peter hands over.",
    "Zula follows the queue information east of Peter’s preferred crossing.",
    "I-5 brings them back to Seattle. Zula’s return for her things opens Day 1.",
  ]);
  gaps(ransom, [
    "The moneychanger supplies the gold before the characters teleport toward the drop.",
    "The ambush kills the characters. Wallace chooses death before he can lose the payment.",
    "Revival lets the pair try a less convenient intersection.",
    "Repeated attempts account for the activity Corvallis can see later in the Torgai hills.",
  ]);
  gaps(raid, [
    "The search moves from the high-rise headquarters to a separate residential building.",
    "The basement panel sends the raiders upstairs to an occupied flat.",
  ]);
  gaps(coast, [
    "The escape from the block continues by road and then around the island by water.",
    "The boat episode gives way to the encounter with the pilots back in the city.",
    "The jet leaves China. Its intended route is a poor guide to the wreck’s position.",
    "Zula travels in confinement before she can see the men in the valley.",
    "Richard has to guide Jones across the mountains before the escape at the cliff.",
    "After their parting Zula heads up through thinning trees into exposed rock.",
    "Olivia brings Zula to the bicycles. The mountain descent continues with John and Jake.",
    "The coda moves from the fighting in Idaho to a second holiday in Iowa.",
  ]);
  gaps(intel, [
    "Olivia’s report starts her flight itinerary on Kinmen after Sokolov leaves by water.",
    "Taipei is a connection on the way to the longer flight west.",
    "The British debriefing reconstructs the elapsed time before the Heathrow arrival.",
    "The inquiry sends Olivia back east to meet Seamus in the Philippines.",
    "A visit to Zamboanga and a return to Manila precede the flight to Canada.",
    "Olivia reaches the American investigators before the arrangements catch up with her.",
  ]);
  gaps(home, [
    "The spring visit to the resort and the kidnapping intervene before Richard enters the loft.",
    "Richard looks for evidence in the surviving files. The photographs arrive separately, days later.",
    "The plan to go to China lapses. The brothers choose the resort after meeting in Georgetown.",
    "The forced march leads to the cliff and the rope ladder.",
    "Richard comes off the cliff route separately from Zula. A helicopter crash intervenes before he reaches the mining camp.",
    "The log wall gives way to a new Thanksgiving and Richard’s work as John’s executor.",
  ]);
  gaps(survivors, [
    "An escape by van gives way to a chase in a smaller boat.",
    "Yuxia’s contact with the pursuers helps them approach the moving vessel.",
    "Fuel runs short and a long period under sail separates the fight from landfall.",
    "The search for a way to convert gold into money leads back to a screen.",
    "Seamus takes the group to the embassy before their departure from the Philippines.",
    "The transpacific transfer and the search for the missing helicopter party precede the drive.",
    "The two men follow the Subaru away from the fuel stop and survive a rollover.",
    "The driveway brings them within range of Jake and of Zula’s voice.",
  ]);
  gaps(children, [
    "Broken masonry underfoot leads the pair out of the enclosure.",
    "An angel takes the children down from the heights.",
    "On foot they encounter hunger by the river and need Mab’s help.",
    "The last hill reveals a settlement. A new chapter on Earth interrupts the approach.",
  ]);
  gaps(parents, [
    "Chapter 1 · the ferry passes out of sight. Port Townsend names the getaway.",
    "Chapter 1 · the view resumes on Sunday evening as the ferry comes into port.",
  ]);
  gaps(weekday, [
    "The morning after the visit Richard takes the books down in the elevator.",
    "After the bakery Richard takes the bus uphill to his appointment.",
    "The short walk past the leaves ends at check-in.",
    "The ambulance negotiates turns on the way to the hospital. Corvallis follows on foot.",
  ]);
  gaps(executor, [
    "Corvallis follows the emergency crew out into the street.",
    "The family reconvenes a couple of blocks away to hear about the directive.",
    "A return to the medical practice brings the sidewalk portrait into view.",
  ]);
  gaps(moab, [
    "A valley drive takes Corvallis from the mountain exercise to a waiting plane.",
    "A change of plan in midair and the call to Maeve precede the scene in the shop.",
    "They go from Main Street to check on the flight crew.",
    "On the return the view from the vehicle catches Tom’s attention.",
  ]);
  gaps(student, [
    "The Princeton group takes to the road. The starting point here identifies the students’ college.",
    "The family visit comes before Enoch suggests the detour into Utah.",
    "A new part opens in Seattle before the reunion at the family foundation.",
    "The narrative follows Sophia’s studies and her request for access to the data.",
  ]);
  gaps(observatory, [
    "South Lake Union still houses a place where the staff can watch together.",
    "After studying the changing time ratio Zula walks with Enoch into the morning fog.",
  ]);
  gaps(shapeLand, [
    "Egdod keeps the water on one side as he extends the shore.",
    "The headland brings a previously shaped rock into view.",
    "The circuit closes. He takes the flight inland to vary the forests.",
    "A tributary leads back to the red forest and a landing among leaves.",
  ]);
  gaps(quest, [
    "The hidden passage puts the chasm behind them without using the damaged bridge.",
    "Corvus leads the party away from the visible landmark toward a sheltered spur.",
    "Once the key is out, the travellers must get it to the lock.",
    "Prim’s attention moves to the bridge. The battle is seen from the steps.",
  ]);
  gaps(coda, [
    "The flight to the park begins with the customary circuit above the city.",
    "Dodge passes over the lake and looks across the district beyond it.",
    "The roof and its perch lie between the crater and Spring’s plantings.",
    "The last change of scale takes place when Sophia opens the book to the illustrated spread.",
  ]);
  return {
    id: group + "-land", name: "Across the water", anchors,
    sources: [...new Set([...urls.flat(), "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
      positions.Xiamen[3], positions.Gulangyu[3], kinmen[3], positions["Port Townsend"][3],
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
      "https://registry.opendata.aws/terrain-tiles/"])],
    note: "The two coasts have separate north-up scales. Broad pins mark the island pursuit and the parents’ weekend away. Below, the unscaled index groups physical scenes in ochre, T’Rain in violet and Bitworld in green. Select a traveller for the order of visits. Sophia’s last trip across a map is a movement of her finger. Natural Earth supplies the coasts, cities and Washington waters. Mapzen Terrain Tiles guide the illustrative relief, with elevation data courtesy of the U.S. Geological Survey. UNESCO marks Gulangyu and GeoNames supplies Kinmen and Port Townsend under CC BY 4.0.",
    geography: { chart: "land", survey: true, climate: "none", panels: { x: [700] }, cartouche: [196, 53],
      symbolScale: 0.9, scale: { label: "Two local scales" } },
    land, scene: draw(bars, flats, ferry, strips), places: { settlements, titles,
      regions: { "Xiamen and Kinmen": [0, 0, 700, 960], "Puget Sound": [700, 0, 700, 960] } },
    books: books([rBasis + " The index preserves the fictional border landscape and leaves the flight paths open.",
      fBasis + " Port Townsend is a destination. The ferry’s actual course remains open."], urls, routes),
    passages,
  };
}
publish(coastMap());
