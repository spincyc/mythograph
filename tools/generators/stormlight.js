// node tools/generators/stormlight.js [data/stormlight-...]
// The same passages drive selectable locations, a reading order and an event order.
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { tree, bands, regions } = require("../kit/tree");
const { writeSheet } = require("../kit/write");
const plates = require("../../data/plates/speculative.json");
const [kings, words, oath, rhythm, wind, lift, rysn] = [
  "The Way of Kings", "Words of Radiance", "Oathbringer", "Rhythm of War", "Wind and Truth", "Edgedancer", "Dawnshard",
];
const main = [kings, words, oath, rhythm, wind];
const sourcesFor = key => plates[key].sources.map(([, url]) => url);
const [prelude, szeth, editor] = sourcesFor("the-way-of-kings");
const [jasnah] = sourcesFor("words-of-radiance");
const [eshonai] = sourcesFor("oathbringer");
const [gavilar] = sourcesFor("wind-and-truth");
const navani = "https://www.hachette.co.uk/wp-content/uploads/2020/10/Rhythm-of-War-UK-Chapter-sampler.pdf";
const desk = "https://bingebooks.com/book/wind-and-truth";
const [azir, reread, yeddaw] = sourcesFor("edgedancer");
const field = "https://us.macmillan.com/books/9781250166548/edgedancer/";
const [, posture, account] = sourcesFor("dawnshard");
// A chapter reference remains useful when the only online witness to a scene
// is a transcription of uncertain edition. Keep those copies unlinked.
const printed = (title, year, range) =>
  "Brandon Sanderson, " + title + " (" + year + "), " + range + "; checked against an unofficial English transcription";
const voyage = [
  "Prologue and chapters 1–4, First Dreams and the commission",
  "chapters 5–10, the chair, the omens and the captive",
  "chapters 11–15, the storm, landing party and double gate",
  "chapters 16–18, mural chamber and beach defence",
  "chapter 19 and epilogue, the larkin, terms and return",
].map(range => printed(rysn, 2020, range));
const caves = "https://reactormag.com/dawnshard-reread-chapter-15-epilogue/";
const limits = {
  [kings]: "The Prologue places the feast 4,500 years after the Prelude. Szeth gives no position for the missing statue. The continuity editor supplies the later shared day.",
  [words]: "The two beads belong to Jasnah’s experience in Shadesmar. The physical palace keeps its own inventory.",
  [oath]: "Eshonai supports the decision of the Five. Her vote alone cannot establish a seat on the council.",
  [rhythm]: "Navani proposes the upper ballroom. Her walk takes her to the study. The proposal alone establishes no visit upstairs to the ballroom.",
  [wind]: "The king’s appeal identifies his intended listener. Szeth’s account identifies the hand. Impersonation remains a reader theory. The contest is placed by chapter. The visions can age a child without imposing the same interval on his family outside.",
  [lift]: "The checkpoint marks an entrance to an unwalled city. Several visits share a doorstep. The shelf of fields above the cuts is also the roof. The journey home ends here on the plain.",
  [rysn]: "Chapter 16 traces one swim. PT168 and PT187 locate the negotiating posture and the proposed account. The epilogue takes the ship past the encircling storm. The arrival home lies beyond it.",
};

const unique = a => [...new Set(a)];
function volume(id, title, books, sources) {
  const refs = urls => unique(urls.map(url => {
    if (!sources.includes(url)) throw Error("Missing source for " + id + " " + url);
    return sources.indexOf(url);
  }));
  function book(title, routes = []) {
    // A stop cites its own volume’s bibliography. The chronology and family
    // cards cite the common list, which can span multiple volumes.
    const used = unique(routes.flatMap(r => r.refs));
    const trim = e => ({ ...e, refs: e.refs.map(n => used.indexOf(n)) });
    return {
      title, limits: limits[title], sources: used.length ? used.map(n => sources[n]) : sources,
      routes: routes.map(r => ({ ...trim(r), ...(r.visits && { visits: r.visits.map(trim) }) })),
    };
  }
  const sheet = (suffix, name, note, geography, other = {}, routes = {}) => ({
    id: id + suffix, name, title, author: "Brandon Sanderson", category: "Science fiction", companion: "stormlight",
    layout: "dense", preview: [0, 0, 1400, 960], note, geography: { ...geography, sources }, sources: sources.filter(url => url.startsWith("https://")), ...other,
    books: books.map(title => book(title, routes[title])),
  });
  return { id, books, refs, sheet };
}
const volumes = main.map((title,i) => "Brandon Sanderson, " + title + " (Tor, " + [2010,2014,2017,2020,2024][i] +
  "), " + ["the Plains campaign and Kharbranth, chapters 3–75 and epilogue", "the voyage, Davar memories, duels and storms, chapters 1–89 and epilogue",
    "the Rift, Kholinar and Thaylen Field, chapters 4–122 and epilogue", "the occupation and the trial, chapters 1–117 and epilogue",
    "the ten days, chapters 19–147 and postlude"][i] + ". Selected passages and chapter accounts in Reactor’s reread.");
const mountain = "https://reactormag.com/read-wind-and-truth-by-brandon-sanderson-chapters-19-and-20/";
const hearth = "https://reactormag.com/read-rhythm-of-war-by-brandon-sanderson-chapters-two-and-three/";
const chamber = "https://reactormag.com/words-of-radiance-reread-chapter-86/";
const exchange = "https://reactormag.com/the-way-of-kings-reread-chapter-69/";
const oathEnd = "https://reactormag.com/oathbringer-reread-chapter-one-hundred-twenty-two/";
const tower = "https://reactormag.com/rhythm-of-war-reread-chapter-one-hundred-nine/";
const contest = "https://reactormag.com/wind-and-truth-reread-chapters-141-143/";
const roofSite = "https://reactormag.com/wind-and-truth-reread-chapters-137-140/";
const closing = "https://reactormag.com/wind-and-truth-reread-chapter-147-epilogue-and-postlude/";
const scenes = {
  aftermath: "https://reactormag.com/the-way-of-kings-reread-chapters-16-and-17/",
  spear: "https://reactormag.com/the-way-of-kings-reread-chapter-47/",
  brand: "https://reactormag.com/the-way-of-kings-reread-chapters-50-and-51/",
  poison: "https://reactormag.com/the-way-of-kings-reread-chapter-48/",
  sketch: "https://reactormag.com/excerpt-brandon-sanderson-words-of-radiance-prologue-chapter-three-four-and-five/",
  assassin: "https://reactormag.com/words-of-radiance-reread-chapter-32/",
  return: "https://reactormag.com/words-of-radiance-reread-epilogue-and-what-comes-next/",
  stew: "https://reactormag.com/oathbringer-reread-chapters-thirty-six-and-thirty-seven/",
  grund: "https://reactormag.com/oathbringer-reread-chapters-seventy-nine-and-eighty/",
  pain: "https://reactormag.com/oathbringer-reread-chapter-one-hundred-nineteen/",
  cryptic: "https://reactormag.com/oathbringer-reread-epilogue-and-ars-arcanum/",
  invasion: "https://reactormag.com/rhythm-of-war-reread-chapter-thirty-eight/",
  surgery: "https://reactormag.com/rhythm-of-war-reread-chapter-forty-four/",
  ruthar: "https://reactormag.com/rhythm-of-war-reread-chapter-fifty/",
  voice: "https://reactormag.com/wind-and-truth-reread-chapters-49-51/",
  soldiers: "https://reactormag.com/wind-and-truth-reread-chapters-59-and-60/",
  mind: "https://reactormag.com/wind-and-truth-reread-chapters-128-and-129/",
  price:exchange, key:chamber, crown:oathEnd, child:oathEnd, union:oathEnd, brother:hearth, airship:hearth,
  offer:tower, pass:mountain, honor:roofSite, release:contest, retribution:contest, beach:closing, sunlight:closing, "empty-pool":closing};
const sourcesOf = id => scenes[id] ? [scenes[id]] : [];
const palace = volume("stormlight", "The Stormlight Archive", main, [prelude, szeth, jasnah, eshonai, navani, desk, gavilar, editor, ...volumes, ...unique(Object.values(scenes))]);
const liftText = ["chapters 3–6, the cart and the orphanage","chapters 7–10, Hauka and the two hunts",
  "chapters 11–14, the Indicium", "chapters 15–18, the search for the philosopher",
  "chapters 19–20, the storm and the road home"].map(range => printed(lift, 2016, range));
const streets = volume("stormlight-edgedancer", lift, [lift], [field, azir, yeddaw, reread, ...liftText]);
const cavern = volume("stormlight-dawnshard", rysn, [rysn], [caves, posture, account, ...voyage]);

// Ordinal positions are local to each section. In the feast, separate accounts
// advance independently up to the one explicitly shared moment in the yard.
const moments = [];
function passage(set, title, source) {
  return (id, name, section, rank, track, locator, note, kind = "milestone", urls = [source], role = "main") => {
    const event = {
      id, name, segment: section, t: rank, track, locator: title + " · " + locator, note, kind,
      books: [title], refs: set.refs(urls), narrativeRole: role,
    };
    moments.push(event);
    return event;
  };
}
const k = passage(palace, kings, szeth);
k("kalak", "Kalak hesitates", "ring", 1, "blades", "Prelude · after the battle",
  "Kalak picks his way across the battlefield. He wonders whether he can endure going back. He has yet to decide.", "milestone", [prelude]);
k("seven", "Seven Blades", "ring", 2, "blades", "Prelude · meeting place",
  "Seven Blades already stand in the stone. Jezrien tells Kalak that only Taln died in this battle.", "discovery", [prelude]);
k("taln", "Taln’s Blade is absent", "ring", 3, "blades", "Prelude · final paragraph",
  "Jezrien and Kalak leave their own Blades with the seven and separate. The nine belong to the survivors.", "divergence", [prelude]);
k("drums", "Szeth passes Dalinar", "feast", 2, "szeth", "Prologue · feast hall",
  "Szeth steps around the king’s drunken brother and skirts the room, passing the drummers on his way out.");
k("shalash", "Shalash is missing", "feast", 4, "szeth", "Prologue · Heralds",
  "Szeth counts nine statues. He can name the missing Herald, Shalash, without giving her a position in the group.", "discovery");
k("balcony", "The balcony falls", "feast", 7, "szeth", "Prologue · fall",
  "The balcony collapses under Gavilar. Szeth goes down to the fallen king.", "battle");
k("hand", "Szeth takes the sphere", "feast", 9, "szeth", "Prologue · after the fall",
  "The hand belongs to Szeth. He also records words for Dalinar. Only Gavilar’s later account reveals whom he asks for help.", "convergence");
k("hunt", "Dalinar hunts", "book-1", 3, "szeth", "Chapter 12 · hunt",
  "The continuity editor aligns Dalinar’s hunt with Kaladin’s recovery in chapter 40. Fifty days of Kaladin’s strand precede the opening of Dalinar’s.", "milestone", [editor]);
k("recovery", "Kaladin recovers", "book-1", 3, "bridge", "Chapter 40 · after the storm",
  "The editor places the recovery on the day of the hunt. A discrepancy of one or two days elsewhere leaves the campaign calendar open.", "milestone", [editor]);
const j = passage(palace, words, jasnah);
j("doors", "A wayward shadow", "feast", 1, "jasnah", "Prologue · feast doors",
  "Leaving for an appointment, Jasnah notices that her shadow points toward a lamp.");
j("shadow", "A sea of beads", "feast", 2, "jasnah", "Prologue · palace corridor",
  "The palace seems to break apart around Jasnah. She finds herself sinking in a sea of glass beads.", "discovery");
j("floor", "A roofless hallway", "feast", 4, "jasnah", "Prologue · first bead",
  "Jasnah uses the palace bead to build just enough of a hallway to hold her above the surface.");
j("image", "Talenelat’Elin", "feast", 6, "jasnah", "Prologue · second bead",
  "A second bead shapes a likeness of Talenelat’Elin. Szeth’s missing Shalash is a different Herald in a different realm.", "revelation", [jasnah, szeth]);
j("back", "Back in the palace", "feast", 8, "jasnah", "Prologue · the beads fade",
  "Jasnah finds herself in the palace corridor again. The statue she made belonged to the sea of beads.");
const o = passage(palace, oath, eshonai);
o("dock", "Drums for the feast", "feast", 1, "eshonai", "Prologue · western dock",
  "Eshonai helps unload drums at the western side of the palace. She goes exploring before she is due to play upstairs.");
o("gods", "The old gods", "feast", 3, "eshonai", "Prologue · private audience",
  "Through an open door Eshonai spots Gavilar. He dismisses the other Alethi and proposes bringing back the old gods to unite his people against a common threat.", "revelation");
o("tears", "Tears at the drums", "feast", 8, "eshonai", "Prologue · feast",
  "At the drums she already knows what the Five have decided. She remembers her report and vote as she plays and weeps.");
o("report", "News to the Five", "feast", 4, "eshonai", "Prologue · report",
  "She brings the proposal to the Five. This is the report that prompts their debate.", "milestone", [eshonai], "flashback");
o("vote", "A vote for freedom", "feast", 6, "eshonai", "Prologue · remembered vote",
  "The Five decide that Gavilar must die. Eshonai voted with them to preserve her people’s freedom.", "milestone", [eshonai], "flashback");
const n = passage(palace, rhythm, navani);
n("plan", "Drums upstairs?", "feast", 1, "navani", "Prologue · To Pretend, p. 19",
  "Navani proposes putting the drums and the king’s table in the upper ballroom while she arranges the feast.");
n("voices", "Voices at a turn", "feast", 3, "navani", "Prologue · pp. 23–24",
  "Following the voices along the short hallway, Navani sees the door to her own study standing ajar.");
n("meeting", "Three men inside", "feast", 5, "navani", "Prologue · p. 24",
  "Gavilar and two men meet in the study. Spheres on the table seem to draw light into themselves.", "discovery");
n("closed", "An unanswered question", "feast", 7, "navani", "Prologue · pp. 25–26",
  "Navani asks who the men are and what the spheres mean. Her husband tells her to go back to the feast.");
const g = passage(palace, wind, gavilar);
g("vision", "A vision of the ring", "feast", 1, "gavilar", "Prologue · vision",
  "The king seeks words to make him a Herald. The old ring of Blades appears to him in a vision on the night of the treaty.", "revelation", [desk], "vision");
g("table", "Beside his brother", "feast", 3, "gavilar", "Prologue · desk",
  "Gavilar goes to the desk, leans toward Dalinar and brings up Evi.", "milestone", [desk]);
g("door", "To the door", "feast", 5, "gavilar", "Prologue · Dalinar leaves",
  "Gavilar helps his brother up and leads him to the door. He then orders a guard to make sure Dalinar gets a drink.", "milestone", [desk]);
g("appeal", "Gavilar’s appeal", "feast", 9, "gavilar", "Prologue · dying king",
  "Gavilar holds the sphere out and asks the Stormfather for help. A hand takes it. The Stormfather refuses. This is the exchange Szeth described.", "convergence", [gavilar, szeth]);

// One entry per observation. Place belongs to the section view. The chapter
// and episode remain visible in both the expedition and the chronology.
const sites = new Map();
function ledger(set, title, citation, section, chapter, rows) {
  const add = passage(set, title);
  for (const [id, name, track, place, cue, note, kind, extra = []] of rows) {
    const segment = section(chapter);
    const rank = moments.filter(e => e.books[0] === title && e.segment === segment).length + 1;
    const heading = typeof chapter === "number" ? "Chapter " + chapter : chapter;
    const event = add(id, name, segment, rank, track, heading + " · " + cue, note, kind,
      [...citation(chapter), ...extra], typeof chapter === "number" ? "main" : chapter.toLowerCase());
    sites.set(event, place);
  }
}
function trail(set, id, label, note, keys) {
  return route(set, id, label, note, keys.split(" ").map(key => [sites.get(find(set, key)), key]));
}
const dive = (chapter, ...rows) => ledger(cavern, rysn,
  n => [voyage[n === "Prologue" || n <= 4 ? 0 : n <= 10 ? 1 : n <= 15 ? 2 : n <= 18 ? 3 : 4]],
  n => n === "Prologue" || n <= 4 ? "fit" : n <= 10 ? "sea" : n <= 15 ? "shore" : n <= 16 ? "swim" : n === "Epilogue" ? "tell" : "wall",
  chapter, rows);
dive("Prologue",
  ["watch", "Yalb aloft", "crew", "Rigging", "sighting off the port bow", "Yalb can see sails but no one on deck. His own ship once vanished under him. This time there is a hull to investigate, and the people are missing.", "discovery"],
  ["empty", "First Dreams", "tell", "First Dreams", "search party returns", "The search yields neither log nor crew. Recognition of the name connects this derelict with a ship lost five months earlier. Yalb already foresees a new assignment.", "revelation"]);
dive(1,
  ["tradebook", "The second voyage", "pair", "Thaylen City", "choice of a venture", "A single round trip has given the new owner and her crew a chance to work together. Rysn can compare the returns of competing cargoes. The problem at home has no price tag."],
  ["ailing", "A sick larkin", "power", "Thaylen City", "Talik’s visit", "The larkin Talik has seen elsewhere remain tiny. Chiri-Chiri has grown rapidly and is failing. Advice from the Reshi gives Rysn a destination for a voyage she now has a personal reason to make.", "discovery"]);
dive(2,
  ["envoy", "Four porters", "pair", "Urithiru", "reception at the tower", "Navani sends a guide and a party to carry Rysn. The courtesy makes her reliance on other people painfully conspicuous. She will ask for something of practical use on her own ship."],
  ["log", "A lost itinerary", "tell", "Urithiru", "the runaway Soulcaster", "Information about a Soulcaster on the missing vessel links First Dreams to Aimia. Navani and Rysn can discuss a possible motive for the voyage even without a recovered log.", "revelation"],
  ["flight", "Flight ruled out", "gate", "Urithiru", "reports of earlier scouting", "A Windrunner can reach the vicinity of the island. Something there drains Stormlight. The very means of crossing the water could fail in midair, making a ship worth the long passage."],
  ["commission", "A scribe aboard", "craft", "Urithiru", "terms with Navani", "Rysn offers Wandersail to the investigation. A scribe can work on the problem of mobility during the voyage. This concession gives a later experiment a particular user.", "convergence"]);
dive(3,
  ["orders", "Kaladin’s choice", "wind", "Urithiru", "assignment to Akinah", "Lopen remembers how close Leyten came to drowning on the earlier mission. Kaladin has few people to spare. The Windrunners will travel with the ship this time."]);
dive(4,
  ["chair", "Owner on deck", "craft", "Quarterdeck", "the strapped chair", "Nikli and an assistant carry Rysn aboard in her chair. Straps can secure her legs in rough weather. Once seated she still has to ask someone else to fetch what she needs."],
  ["drlwan", "A captain’s claim", "crew", "Wandersail", "Rysn questions Drlwan", "Drlwan and the crew had already sailed the ship before Vstim transferred it. The new owner has acquired their livelihood as well as a hull. Rysn tries to learn what the captain expected."],
  ["prank", "Who pays?", "pair", "Quarterdeck", "Nikli and the sailors’ joke", "The sailors want to play a trick on a newcomer. Rysn will reimburse Nikli if he lets them have their fun. He can choose to play along without bearing the cost."]);
dive(5,
  ["crawl", "A deliberate joke", "wind", "Quarterdeck", "Lopen on his back", "Crawling makes the crew laugh. Lopen explains to Rysn what it means to choose the cause of the laughter. He is more alert here to his own vulnerability than to Huio’s."],
  ["hoops", "Linked hoops", "craft", "Quarterdeck", "Rushu’s demonstration", "A movement of one hoop moves its partner. Both travel with the deck. Rysn tests the implications for an independently moving seat and finds that the paired motion imposes a severe constraint.", "discovery"]);
dive(6,
  ["worms", "Spoiled grain", "crew", "Wandersail", "Cord at the barrel", "Cord lets the grain run through her fingers. Worms in newly obtained stores look ominous to the sailors. The danger to the voyage includes what the crew may decide to do."],
  ["hexi", "A public trade", "pair", "Hexi", "nomads on deck", "Rysn gathers the crew to see the grain turned into provisions. The Hexi also give her blankets. A trade visible to everyone aboard can reverse an omen in a way that private reassurance cannot.", "convergence"],
  ["sow", "Suspicion of Cord", "tell", "Wandersail", "Nikli’s insinuation", "Nikli draws attention to how little the Radiants have explained Cord’s presence. The conversation steers Rysn toward a particular suspect while leaving her adviser in possession of her confidence."]);
dive(7,
  ["puzzle", "Aboard with Huio", "wind", "Wandersail", "the cousins speak privately", "In Herdazian the cousins can discuss their worries without the impediment Huio encounters in Alethi. Lopen is uneasy about the mission even while making light of his cousin’s tinkering."],
  ["reed", "One axis lost", "craft", "Wandersail", "testing the damaged spanreed", "The pen still follows sideways movement. It fails to match motion along the other axis. Huio thinks he may owe the ardent a replacement for an instrument that now does something unprecedented.", "discovery"]);
dive(8,
  ["carcass", "A dead santhid?", "crew", "Port rail", "sailors at the side", "Nikli brings Rysn to see what the sailors fear is a dead santhid. Once again she looks for a way to turn an apparent warning into a piece of good fortune."],
  ["omen", "A funeral proposed", "pair", "Wandersail", "burning the body", "Rysn proposes that the sailors do the creature an honour. The captain lends the plan her authority. For a moment the crew has a useful action to take in response to a death."],
  ["scatter", "The eye breaks up", "tell", "Port rail", "the body comes apart", "Even the watching eye resolves into many small creatures with legs. They swim away under their own power. A single huge corpse no longer accounts for what the sailors have seen.", "revelation"]);
dive(9,
  ["prayers", "Fire by the cove", "crew", "Cove", "shore leave and prayers", "The crew goes ashore and burns prayers despite the disappearance of the body. Rysn can now send a report from land, with the problem of an apparently fabricated omen still unresolved."],
  ["brief", "A gate to find", "gate", "Cove", "questions by spanreed", "The capital once had an Oathgate. Evidence of an enemy search for that gate would matter as much as any cargo the expedition brings back. The commission carries a military question."],
  ["promise", "Cord’s purpose", "power", "Cove", "stories of Aimia", "Cord has reasons of her own for coming and can tell Rysn about the old guardians. Her knowledge gives Rysn a different way to interpret the very secrecy that Nikli has made suspect."],
  ["anchor", "A suspended seat", "craft", "Cove", "Rushu’s anchor and rubies", "Rushu applies the strange behaviour of the altered spanreed to the chair. An anchor supplies the counterweight. A constraint in one direction leaves Rysn free to travel in another.", "discovery"],
  ["pole", "Under her own power", "pair", "Cove", "the branch", "Rysn pushes against the rocks with a branch. She has to use it to stop herself too. The unexpected need to brake tells her immediately how much freedom the experiment has bought."]);
dive(10,
  ["glide", "Along the rail", "craft", "Port rail", "chair at sea", "Rysn pulls herself forward using the ship itself as a handhold. A hovering chair that worked by the bonfire has become a way of choosing her own position on deck."],
  ["signal", "Red handkerchief", "tell", "Wandersail", "Kstled’s signal", "Rysn has allowed Nikli to think she suspects Cord. The waiting soldiers and Windrunners close in on Nikli instead. His repeated efforts to turn the voyage back have given him away.", "revelation"],
  ["test", "No easy unmasking", "power", "Quarterdeck", "Chiri-Chiri’s nest", "Lopen fetches the ailing larkin for a test of the prisoner. Rysn knows a Lightweaver can wear another face. Failure to expose such a disguise still leaves the nature of their captive open."],
  ["island", "The captives", "wind", "Aimia", "instructions to the cousins", "Rysn asks the cousins to leave the prisoners secured on the main island. The destination of this flight is distinct from the lost city enclosed by the storm."]);
dive(11,
  ["helm", "Head into the waves", "crew", "Storm ring", "Drlwan’s orders", "The crew must keep the prow turned toward the waves. Weights in the hull, oil over the side and hands on the wheel all matter even with a Windrunner on deck."],
  ["turlm", "Turlm overboard", "wind", "Storm ring", "Lopen in the water", "Lopen comes back out of the ocean carrying Turlm. The rescue buys the crew time to replace him at his post and gives Lopen another way to help Drlwan stay at hers.", "battle"],
  ["still", "A sudden calm", "gate", "Quarterdeck", "island in the eye", "Wind and waves cease almost at once. From the quarterdeck Lopen can see a gap in the rocks. The approach appears unexpectedly convenient for a place that is meant to be inaccessible.", "discovery"]);
dive(12,
  ["oars", "Slow approach", "pair", "Quarterdeck", "Drlwan consults the owner", "Rysn puts away the floating chair for safety and authorizes a slow approach under oars. Once again the ordinary chair leaves her dependent on others to change position."],
  ["party", "Separate parties", "crew", "Wandersail", "orders for the landing", "Kstled will take armed sailors. Others must stay with the vessel. The stories that follow on land and at sea depend on this division of a single crew.", "divergence"],
  ["dive", "Chiri-Chiri dives", "power", "Port rail", "the larkin follows luckspren", "The suddenly energetic larkin flies after spren and plunges beneath the rocks. Rysn and Cord lose sight of her. The first creature to go down will return long after the women follow.", "discovery"]);
dive(13,
  ["boat", "Parallel boats", "wind", "Boats", "Huio draws alongside", "The cousins approach shore in different boats. Lopen can make out something moving low in the water without a clear look at it. The shallow approach offers little protection from below."],
  ["shells", "Burial ground", "gate", "Beach", "diamonds and carapace", "Diamond gemhearts on the ground suggest instant riches to Lopen. Huio reads the remains as a place of the dead. The same find promises a reward and supplies a reason for caution.", "discovery"],
  ["samples", "A message offshore", "crew", "Beach", "orders to the boat crew", "Samples and word that the beach is safe can go back to the owner. That judgement applies to the shore as the landing party has seen it so far."]);
dive(14,
  ["stay", "Cord stays aboard", "pair", "Wandersail", "the expected dinghy", "Rysn expects Cord to go too. Their conversation on the quiet deck keeps both women on the ship while Lopen’s party presses inland. A trip ashore would change the route of the coming escape."],
  ["peaks", "A way through", "power", "Wandersail", "Cord speaks of the Peaks", "Cord is concerned about a route through her own homeland that others know how to use. What a foreign power might do with such an opening gives her search for strength an urgent purpose."]);
dive(15,
  ["survey", "Above the ruins", "wind", "Akinah sky", "Lopen scouts from above", "Lopen surveys the city from the air. The easy landing, the treasure and the open way inward begin to look like a series of invitations. He has to decide what his hosts want him to see."],
  ["dummy", "A ruined mechanism", "gate", "Upper gate", "Rushu inside the ruin", "An apparently ruined gate would settle the question of enemy access. Rushu wants a search for stairs before accepting the evidence of the room above ground.", "discovery"],
  ["steps", "Below the crem", "gate", "Gate stair", "search in pairs", "The sailors locate a descent. Centuries of deposits have raised the surface. Rushu’s knowledge of what lies beneath old cities makes the level of this chamber suspicious."],
  ["truegate", "An intact gate", "gate", "Buried gate", "opening the lower chamber", "The low space opens out to the scale of an entire platform. Someone went to enormous trouble to preserve the working site below the ruined one. The discovery puts the searchers in danger.", "revelation"],
  ["rush", "Back to the beach", "wind", "Beach", "Lopen leaves Rushu", "Rushu is to keep the party together. Lopen hurries back toward Huio. The risk of discovery now runs in both directions, since the expedition has seen through the island’s defence."],
  ["swarm", "The sea boils", "crew", "Port rail", "creatures climbing aboard", "The trouble comes to the ship before a boat can take Rysn ashore. Many little bodies can reach her where a single large swimmer could never climb.", "battle"],
  ["ship", "Over the side", "pair", "Wandersail", "last paragraph and chapter 16 opening", "Cord takes Rysn over her shoulder and leaps from the chair. Cold water recalls the fall that cost Rysn the use of her legs. This time she has a companion and a way forward.", "divergence", [caves]]);
dive(16,
  ["guide", "Luckspren below", "power", "Deep water", "fearspren and arrowheads", "Cord swims down carrying Rysn. Distinct from the spren trailing her fear, little arrowhead shapes dart around them. The two women now have guides in the darkness."],
  ["tunnel", "Underwater tunnel", "pair", "Submerged tunnel", "hands on rock", "As the tunnel narrows Rysn slips free and pulls herself along the rock. She breaks the surface first. In the version she later considers telling, swimming with Cord can remain.", "milestone", [account]],
  ["room", "A pool in rock", "power", "Cavern", "surfacing in darkness", "Cord helps Rysn out of the pool and explores ahead. She comes back with news of Shardplate. The rock at the water’s edge gives way to a worked corridor farther in.", "discovery"],
  ["bench", "An improvised seat", "craft", "Painted passage", "rubies, bench and spear", "Rysn has the means of making another floating seat. With a spear for a pole she can travel beside Cord past painted figures that seem to fall through openings into light."],
  ["devices", "Boxes by the wall", "gate", "Mural chamber", "inspection of the cache", "Cord shows her the Plate. Rysn also recognizes Soulcasters in boxes, four on a bench and four on the floor. A metal door stands ajar on a much larger passage."],
  ["sun", "Four times four", "power", "Mural chamber", "the divided sun", "The sun in the mural breaks into four pieces, each divided again into four. Rysn loses her grip on the spear. Her response to the painting is already more than calculation.", "discovery"],
  ["greaves", "Four loose rubies", "craft", "Mural chamber", "Cord fits the greaves", "Spheres have their gemstones sealed in glass. Cord takes four rubies out of the housings of Rysn’s devices to power the lower pieces of the armour. The seat has served its purpose."],
  ["transfer", "The Dawnshard passes", "power", "Mural chamber", "the warmth leaves the image", "Rysn comes to on the stones. The mural looks the same but the warmth has left it. The negotiations will give a name to what she carries away from this contact.", "revelation", [caves]]);
dive(17,
  ["tow", "Huio lifted clear", "wind", "Beach", "the creature’s reach", "Lopen pulls Huio clear and lets him draw on his spheres. His cousin warns of creatures that take Stormlight. The discovery explains why Radiants are vulnerable at the water’s edge.", "battle"],
  ["trade", "A trader’s posture", "pair", "Mural chamber", "ebook PT168 · the makeshift table", "Rysn props herself against the mural and crosses her legs. A bench can serve as the trader’s table. She puts the Sleepless in the position of prospective trading partners.", "milestone", [posture, account]]);
dive(18,
  ["wound", "A spear fails", "wind", "Beach", "the greatshell’s carapace", "The shell resists an ordinary spear. Trying to keep the creature from reaching the ship leaves Lopen badly hurt. This is the sort of moment in which he expects to win a Blade.", "battle"],
  ["plan", "Nikli’s earlier plan", "tell", "Mural chamber", "the abandoned deception", "A story of pirates, treasure and convincing dangers might have discouraged further visits. Nikli explains why it would have been easier to send the expedition home before it learned so much."],
  ["seat", "Nikli sits down", "pair", "Mural chamber", "opposite Rysn", "A lie about the disappearance of a whole crew would have to withstand scrutiny at home. Rysn makes the cost of that deception part of her case. Nikli finally takes a seat.", "convergence"],
  ["blade", "Huio’s Blade", "wind", "Beach", "the reaching arm", "The weapon forms in Huio’s hand. The cousin whose speech and experiments Lopen has made fun of is the first of the two to reach the Third Ideal.", "revelation", [caves]]);
dive(19,
  ["rescue", "The debt reversed", "wind", "Beach", "Lopen sees Huio transformed", "Lopen has time to register his cousin’s achievement even through the pain. He owes his life to the man he pulled away from the creature only two chapters earlier.", "convergence"],
  ["skull", "A guardian returns", "power", "Skull gallery", "Chiri-Chiri’s challenge", "A tiny challenger lands on a great skull. Chiri-Chiri’s colour has returned. The contrast in size between the living larkin and the remains around her begins to make sense."],
  ["keeper", "A mobile secret", "pair", "Mural chamber", "terms Rysn can offer", "An island that people already seek is a poor hiding place. Rysn offers a solution that lets the Sleepless continue their work even if other expeditions come looking for the cache.", "convergence"],
  ["story", "The swim can be told", "tell", "Mural chamber", "ebook PT187 · account for the queens", "A tale of treasure and its guardians can circulate among sailors. Rysn considers how much closer to the truth she can go with rulers, including the swim with Cord but withholding the transfer.", "revelation", [account]],
  ["growth", "Return for mandras", "power", "Mural chamber", "Nikli on the larkin’s growth", "Nikli explains how mandras help greatshells bear their weight. The local variety is unusually potent. Chiri-Chiri will have to come back at intervals while she is growing."],
  ["terms", "Two conditions", "tell", "Mural chamber", "answer after consultation", "Rysn must forgo a Radiant bond and obtain permission before sharing the secret. The agreement also has to protect the crew. Cord has already seen enough to become a confidante."],
  ["pledge", "Cord’s undertaking", "craft", "Mural chamber", "the vow in her own tongue", "Cord has the Plate she wanted but still needs training. Guarding Rysn will give her a use for the armour as well as a reason to become proficient with it.", "milestone", [caves]]);
dive("Epilogue",
  ["shoreleave", "Rowing out", "crew", "Boats", "Rushu and Lopen return", "The beach party has boats to take it back. Rushu questions what they have been told. Her doubts show the difficulty of keeping a secret even when most details of the account are true."],
  ["confess", "The cost of teasing", "tell", "Wandersail", "Huio and Rua answer Lopen", "Huio lets his cousin know how the jokes have felt. Rua confirms that other people have been hurt too. Lopen is finally willing to hear what the targets of the jokes think."],
  ["third", "Lopen’s Third Ideal", "wind", "Wandersail", "the unexpected dagger", "Lopen commits himself to protecting people from his own behaviour. The Blade in his hand shows that his words counted. His protest at the timing gets an answer from the Stormfather.", "revelation", [caves]],
  ["depart", "Past the storm", "pair", "Wandersail", "sunlight at the porthole", "Rysn waits for sunlight to return before relaxing. The ship is clear of the storm. Representatives of the Sleepless remain with her, out of sight, to teach and watch her."],
  ["nest", "Colour restored", "power", "Cabin", "a nest of towels", "Chiri-Chiri has been flying about the cabin. The lively occupant of the nest gives Rysn an immediate answer about the success of the voyage, even with future visits still ahead."],
  ["guarded", "Full Plate", "craft", "Cabin", "Cord outside the door", "Drlwan enters while Cord keeps watch in the full armour. Tradition supports the claim of the discoverer. Possession and the training needed to fight in Plate remain separate matters."],
  ["respect", "The captain’s verdict", "crew", "Cabin", "Drlwan speaks for the crew", "The sailors have learned that Rysn insisted they be included in any deal for her own life. Drlwan can now recognize her as an owner worthy of the crew. Rysn asks for a very ordinary next voyage.", "convergence"]);

// The chapter remains attached to each visit, including repeat visits to
// the same doorstep. Thread, site, event and scene cue are independent.
const liftSections = ["road", "hunt", "papers", "house", "roadback"];
const liftSources = n => n < 3 ? [field] : [liftText[Math.floor((n - 3) / 4)]];
function walk(n, ...scenes) {
  ledger(streets, lift, liftSources, () => liftSections[n <= 6 ? 0 : n <= 10 ? 1 : n <= 16 ? 2 : n <= 19 ? 3 : 4], n, scenes);
}
walk(1,
  ["leave","Following the killer","nale","Azimir","the departure recalled in chapters 2 and 20","A report of Darkness in Yeddaw reaches Azimir. Lift and Wyndle leave the palace behind. On the road she will give her travelling companion another reason for heading south.", "milestone",[azir]],
  ["rock","Moss on stone","lift","Tashikk plain","a slide across the field","Grass withdraws from Lift’s path. The rock hidden by moss stays put. The difference matters to a girl moving too fast to change her line once she has begun to slide."],
  ["fall","A fallen tree","vine","Fallen tree","end of the skid","Lift hits a drop-dead tree. Coming down is part of its defence against storms. Wyndle can see how much of her energy the performance has cost her even before her stomach complains."],
  ["trees","A last look north","home","Wooded path","northern Tashikk","The path cut among the tangled branches gives Lift a place to stop and look back toward Azir. Saying goodbye costs her more than the jokes she has been making about life at court suggest."]);
walk(2,
  ["trenches","A city below ground","lift","Hilltop","first sight of Yeddaw","The hill gives Lift a view across fields between curving cuts. The streets lead inward to a central mound. From inside the streets she will need another way to keep her bearings.","discovery"],
  ["watchtowers","Unwalled","search","Hilltop","towers and approaches","Towers mark the perimeter of a city without enclosing walls. Travellers still have to pass a checkpoint. The ramp below it matters more to the guards than the open fields do."],
  ["guard","Pancakes","home","Yeddaw gate","the conversation on approach","Lift tells Wyndle about the pancakes she wants. She also knows where Darkness was last seen. Arranging for a guard to notice her will serve a purpose that stealing food alone cannot explain.","milestone",[azir]],
  ["queue","Families in line","stump","Yeddaw gate","the waiting crowd","Hunger and exhaustion show in the spren around the families waiting to enter. When Lift comes this way again she will have a use for what she has eaten besides getting away."]);
walk(3,
  ["papers","Hauka delays a cart","search","Yeddaw gate","the farmer’s hands","The supposed farmer’s hands and his boots make Captain Hauka suspicious. She has him draw aside with the grain while she takes his papers to be checked."],
  ["grain","An unexpected thief","lift","Grain cart","the disputed load","Hauka finds a girl eating uncooked grain from the cart. The driver who had reason to avoid a search now wants help from the officials checking his goods."],
  ["window","The slot window","vine","Guard post","Sun Day pancakes","The promise of a pancake gets Lift interested in the post. Hauka pursues her through the room. Even a slot in the wall lets the slippery intruder change levels and reach the roof."],
  ["spill","Over the edge","search","Grain cart","Hauka loses her grip","The grain goes over the edge into the street below. Hauka sees the girl fall after it. The merchant will complain, leaving an official record that Darkness can follow.","divergence"]);
walk(4,
  ["grip","A living handhold","vine","Gate ramp","the fall into the slots","Wyndle is solid enough for Lift to hold. That advantage lets her survive a drop that looks disastrous from above. The scattered grain vanishes almost as quickly into the surrounding crowd."],
  ["stilts","Raised shanties","home","Shanties","the immigrant quarter","Smaller ways branch off the broad street. Even the poorest homes stand on supports. Lift wonders how a city below the level of the fields could survive the water in a storm."],
  ["book","A useless logbook","search","Slot street","Wyndle reads the loot","A book stolen from the post contains routine entries. Wyndle can read it for Lift. When she discards it she hits a passerby and attracts the very kind of attention she knows how to escape."],
  ["run","Another guard","lift","Shanties","the woman with the yarn","A guard pursues Lift into the alley. The adjoining lanes that looked so narrow from the main street give a small fugitive a choice of hiding places."]);
walk(5,
  ["tarp","Above a family","home","Shanties","the stretched tarp","Lift rests on top of a shack, close enough to hear the family beneath her. Wyndle presses her on why she ran away from a palace where people were starting to know her."],
  ["words","The next Words","vine","Shanties","Wyndle’s concern","Wyndle worries about the next step in their bond. A girl who wants to keep things from changing is a difficult partner for a spren trying to get her to grow."]);
walk(6,
  ["ovens","News from the ovens","search","Ovens","directions from other children","The children know where to ask for food. They also have a poor opinion of the woman in charge. Their directions distinguish the door for officials from the approach an urchin should take."],
  ["theatre","Stone seats","lift","Amphitheatre","Tashi’s Light","The orphanage turns an orange front to a through street and a side door toward a half circle of benches. Lift knocks on the side she was told to use and is sent to wait."],
  ["boy","A boy left behind","stump","Amphitheatre","a departure at dusk","A woman hugs a boy with a head injury and slips away. He stares ahead without speaking. Lift will recognize the scar when she sees him with the other children."],
  ["children","A meal with the Stump","stump","Orphanage","the doorstep","The Stump takes the boy in and limits the meals Lift can claim without staying. Food comes out through the door. The first encounter takes place at the threshold.","milestone",[azir]],
  ["bargain","A curious trade","search","Amphitheatre","the old man’s information","The man on the benches knows how Lift could earn the Stump’s favour. His information about her trade in spheres invites an explanation that will occupy Lift for most of her search.","discovery"]);
walk(7,
  ["scheme","Money for money","stump","Slot street","theories of the exchange","Lift can account for the exchange as a scam. The difference between infused and drained spheres also admits another explanation, one that she has yet to consider."],
  ["ramp","A place to wait","lift","Gate ramp","the cleft at the foot","The queue has grown. Lift withdraws to a cleft where she can watch for the captain coming down from her post. Retracing the journey into the city has brought her back to a source of information."],
  ["tail","The captain off duty","search","Hauka’s rooms","a few streets in","Hauka is tired enough to pass without noticing the girl waiting for her. Lift follows until the captain disappears into a tenement and light from a window gives away her room."],
  ["beds","Above the shutters","vine","Upper fields","Wyndle against the rock","Lift climbs Wyndle all the way past the captain’s window to the farmers’ level. She can spend the night there and come back down when her quarry arrives."],
  ["question","An official call","nale","Hauka’s rooms","the interview at dawn","Darkness asks about the girl in the report. He distinguishes the city watch’s jurisdiction from that of the highway guard. Listening at the shutters, Lift hears the search for her take shape."],
  ["lamps","Two kinds of sphere","stump","Hauka’s rooms","the lantern on the wall","Darkness notices that Hauka has obtained infused spheres by trade while her wall lantern still contains spent ones. The question survives the end of the interview.","discovery"]);
walk(8,
  ["bridges","Too few bridges","vine","Upper fields","following from above","The gardens give Lift a clear view. The bridges between them are too sparse to follow every turn the man below might take. A ladder gets her back into the crowd."],
  ["boxes","In the crowd","lift","Slot street","farmers and children","Darkness has room to walk because people move away from him. Lift makes a different use of the crowd. Climbing on crates with the other street children helps her blend in."],
  ["tiqqa","Tiqqa’s death","nale","Market","at the fruit stall","Darkness catches a thief and kills her with his Blade. He makes the stunned shopkeeper sign a statement and distinguishes theft from the offence he says called for execution.","battle"],
  ["late","Too late for Tiqqa","stump","Market","the attempt at healing","Lift tries to give the dead girl some of her power. A figure of light flickers and disappears. Wyndle suggests why the rescue of Gawx may have been different. He cannot give her a reliable interval."],
  ["rim","A raised rim","search","Cistern","the bridge across the water","The huge basin interrupts the pursuit. A raised lip separates the water supply from runoff in the streets. Crossing the bridge leaves Lift momentarily uncertain which way Darkness has gone."],
  ["foliage","A screen of leaves","vine","Skybreaker house","the little tree","Lift grows enough foliage to hide an entry through the shutters. Vines work the bar loose. Slick hinges let her slip silently into a room with practice gear and sheathed swords."],
  ["tray","Darkness’s lunch","home","Meal tray","behind the door","A covered tray is just what Lift was hoping to find. The pancakes restore the strength she used to gain entry. Wyndle agrees that the danger to another person justifies staying to listen."]);
walk(9,
  ["offender","A second offender","nale","Diamond hall","the half-open door","Darkness rebukes two would-be Skybreakers for missing a lead. Preventing an assault counted for less with him than finding someone who uses forbidden powers.","revelation"],
  ["white","A voice in white","search","Diamond hall","a figure by the doorway","The Shin man leaves an afterimage when he moves. He disputes Darkness’s certainty that the Voidbringers have yet to return. The disagreement will matter when the storm arrives."],
  ["escape","Out of the house","lift","Slot street","a turn into cover","The girl who went in to steal a meal comes out with a reason to act. There is someone else in Yeddaw who needs to be found before Darkness can reach them."]);
walk(10,
  ["play","A place for games","home","Amphitheatre","the children outdoors","The seats outside the house let neighbours watch the children play. Seeing them together gives Lift a reason to stay and talk about the people she misses in Azimir."],
  ["wish","The wish","vine","Amphitheatre","talk of growing up","Lift admits that she asked to stay the same. Wyndle hears this while the children play. She has been joking about her age without treating the underlying problem as a joke."],
  ["speak","Mik speaks","stump","Amphitheatre","half a roll","The boy from the steps asks when his mother will return. Lift gives him food but little hope. It is already possible to see a change in him before she recognizes it as healing.","discovery"],
  ["philosopher","What can she make?","search","Amphitheatre","the old man after playtime","Lift asks the old man about responsibility. His question about what she intends to make of the city leaves her looking for a way to help that she can actually carry out."]);
walk(11,
  ["records","Written down","lift","Garden","the sunken garden","People who record every incident may have collected reports of powers appearing in the city. Lift has found a way to use a talent of the officials who spend so much time trying to catch her."],
  ["directions","A pointed finger","search","Garden","the woman on the bench","The woman would prefer to shoo Lift away. Asked where written things are kept, she points out the Grand Indicium. Lift now has a destination visible above the cuts."]);
walk(12,
  ["ascent","Up to the fields","vine","Upper fields","Wyndle along the wall","Lift climbs back to the cultivated surface in full view. The long wait for rain has made the farmers’ efforts visible. The mound she saw from outside is now close enough to approach."],
  ["centre","A fortress for books","home","Grand Indicium","crowds at the centre","Streets bend in toward the same elevated building. Steps and ramps carry people in from below. Getting to the archives is easier than persuading anyone to let her use them."]);
walk(13,
  ["costume","A fine disguise","lift","Grand Indicium","the clothing and the pose","Lift’s borrowed appearance gets her through the front and into a private room. Once there she has to speak. Her performance soon runs up against what the staff already know about her."],
  ["rack","A wall of pens","search","Spanreed room","the scribe steps out","The rack of writing instruments offers a way to reach Azir. Outside, the scribes compare Lift with the description circulated by the immigration watch. Two searches converge here.","convergence"],
  ["contact","Help from home","home","Spanreed room","a pen, the guard and a reply","Lift’s difficulty with writing comes at a bad moment. Hauka has arrived with reinforcements. The answer from Azir changes how the scribes treat the visitor before the guards can carry her off."]);
walk(14,
  ["breakfast","After the end","home","Spanreed room","Ghenna takes dictation","Gawx wants to discuss the emergency. Lift insists that even after disaster someone will have to arrange the next meal. As emperor he has responsibilities to people who will still be hungry."],
  ["seeds","A ruined pancake","vine","Spanreed room","a demonstration for the scribes","Asked what sort of oddity they should look for, Lift makes the seeds on her food grow. The scribes get a useful example. Lift loses something she intended to eat."],
  ["watch","The watch reports","stump","Spanreed room","Hauka at the door","Hauka has learned that the Stump is under investigation. The suspected money scheme fits Lift’s initial theory well enough to distract her from what the exchanges are really supplying."],
  ["storm","A city closes","nale","Grand Indicium","orders to take shelter","An order to clear the streets and confine the parshmen interrupts the investigation. While the scribes pack up, the people pursuing the unknown Surgebinder can still move.","divergence"],
  ["detour","A different search","search","Archive","the quiet corridors","Lift loses her escort and passes rooms of paper. If the hunters have found a promising lead she can follow their enquiries instead of reading every account of something strange in the city."]);
walk(15,
  ["team","Bidlel’s team","search","Spanreed room","the scribe consults a ledger","A scribe identifies the team that dealt with the other searchers. Knowing a room allows Wyndle to guide Lift up two floors even as the building is emptying."],
  ["listen","Wyndle volunteers","vine","Archive","a guarded doorway","The man in white remains in the corridor. Wyndle can get close to the apprentices inside without sending Lift past him. Waiting quietly for the result is hard work for his partner."],
  ["pause","He looks her way","nale","Archive","the apprentices leave","The two apprentices leave the room. The man with the sheathed sword pauses by Lift’s hiding place. His decision to go on lets her follow the party out."]);
walk(16,
  ["landing","The landing","lift","Indicium steps","the window by the doors","Lift slips through a window and lands among plants. The stairs that carried a crowd before the warning are almost empty. From concealment she can hear the party dividing."],
  ["sky","Two take flight","nale","Indicium steps","the Assassin stays behind","The apprentices take to the air. The Assassin in White stays on the landing. He tells Lift about the order against Surgebinding and the part her earlier escape played in its wording."],
  ["tip","A man who vanishes","search","Indicium steps","the description of a philosopher","A man who disappears might be a Lightweaver. The detail about an old philosopher in the immigrant quarter gives Lift enough to identify the amphitheatre by the orphanage.","discovery"]);
walk(17,
  ["slide","Down the ramp","vine","Indicium steps","the attempt at speed","The city slopes away from the centre. In principle Lift can use the ramp and the sloping streets to race the flying apprentices. In practice the first attempt sends her over the edge of the stairs."],
  ["sprint","An empty street","lift","Slot street","intersections on the way back","The emptied thoroughfare offers room to slide but no protection against hitting a corner. Lift reaches the house exhausted and hears a scream from deep in the neighbouring alley."],
  ["shelter","Pulled indoors","home","Orphanage","the Stump intercepts her","The Stump insists that Lift should be in shelter. Children are gathered on mats in the large front room. Their fear of the storm brings back memories of the time after Lift’s mother died."],
  ["mik","Mik is well","stump","Orphanage","the boy with the scar","Mik talks freely with the others. Lift wonders if she has healed him without meaning to. Another healer in the same house could explain why she remembers no such act.","discovery",[yeddaw]],
  ["cold","Cold pancakes","lift","Orphanage","food before a decision","The Stump hands out pancakes. Lift has enough strength to try the alley again. She thinks the old man may already be dead, a poor reason to abandon him without looking."]);
walk(18,
  ["dead","Two fallen hunters","nale","Alley","the bodies among the shacks","The people lying dead in the alley are the apprentices. A voice Lift recognizes as the old man’s is still speaking. Her assumptions about who needed rescuing collapse together.","revelation"],
  ["sleepless","One man, many bodies","search","Alley","the old man assembles","In the lightning Lift watches little creatures supply parts of a face and hand. She sees how a man might vanish without using the power the searchers were looking for.","discovery"],
  ["alley","Who healed him?","lift","Alley","the answers she has heard","Lift finally listens to the earlier conversations together. She did not heal Mik. The woman exchanging spheres and looking after the children has been using their Light. Lift rushes back.","revelation",[yeddaw]]);
walk(19,
  ["chase","The broken door","nale","Orphanage","the severed bar","Lift finds the door open in the storm. The clean cut in the bar tells her what sort of weapon has been here. She fits it back into place and listens to the children in the darkness."],
  ["kitchen","Out of his sight","vine","Kitchen","a handhold in the dark","Lift draws the hunter away from the children. She takes a tuber and climbs Wyndle to the ceiling. Darkness looks both ways when he comes in. He fails to look up."],
  ["bunks","The upper rooms","home","Bunks","longroot and a search","The rooms upstairs hold bunks. Lift can now see why the children were crowded into the large room below. She eats as she searches, hoping to outlast a man who has to rely on spheres."],
  ["knife","Clothing pinned","nale","Bedroom","above the kitchen","Darkness cuts off the way down. The Stump’s room is empty. When Lift tries to dart past him he uses a knife to pin her clothing, defeating her ability to slip out of his grasp."],
  ["hurt","The Stump intervenes","stump","Stair","the wet figure on the steps","The Stump has been up above with her spheres. She attacks with a length of wood. Darkness wounds her with the knife and leaves her breathing, expecting Lift to stop and heal her."],
  ["trap","The way up","lift","Trapdoor","beyond the third floor","Lift takes the one direction Darkness has left open. A smaller flight of steps leads to the trapdoor. The roof is the exposed surface of the plain above the trenches."],
  ["rod","A rod in her hands","vine","Roof","the defence against the Blade","Wyndle supplies handholds on the rock. When Lift lets go to meet the descending Blade, the weapon she needs from him is a rod. She has found a way to defend without cutting."],
  ["roof","Darkness on the roof","nale","Roof","the Everstorm and the embrace","Lift swears to listen to the ignored and points to the glowing eyes in the fields. Nale faces what he has failed to prevent. She holds him while he weeps, until he breaks away and flies off.","convergence",[yeddaw,reread]],
  ["heal","Lift heals the Stump","lift","Orphanage","after Nale leaves","Only now can Lift go down to heal the wounded woman. The person she saves here has already been doing this work for other people without understanding her own part in it."]);
walk(20,
  ["forms","A choice of shapes","vine","Bedroom","on the dresser","Wyndle explains the constraints on what he can become. A sword is traditional. Lift has other uses in mind for a spren who can take metallic form."],
  ["recognition","The Stump understands","stump","Bedroom","Mik’s mother","The boy’s mother came back without knowing that he was well. Lift helps the Stump understand what she has been doing for the children and recognize the spren with her.","revelation",[yeddaw]],
  ["news","A message from Gawx","search","Bedroom","Ghenna brings her equipment","Ghenna unpacks a spanreed. Alongside the report of damage to the empire comes the question Gawx particularly wants answered. He wants to know whether Lift is all right."],
  ["tenth","The missing pancake","home","Bedroom","the count at breakfast","Lift has eaten nine kinds of pancake. The last one presents a problem that neither a larger appetite nor another theft can solve. She leaves by the front door this time."],
  ["captain","Food for Hauka","home","Gate ramp","the guard back on duty","The captain is back at her post when Lift climbs the ramp. Lift remembers that the visit from Darkness was her doing. She has saved a pancake for the woman she used as bait."],
  ["refugees","Care at the city gate","lift","Yeddaw gate","the line at the entrance","Lift moves down the line healing refugees until her power runs out. The girl who first met this queue feeling hungry has used the food she found in the city on their behalf.","milestone",[reread,yeddaw]],
  ["plain","On the plain again","vine","Tashikk plain","the final exchange","Lift knows she cannot stay to heal everyone. The road to Azimir opens ahead of her and Wyndle. His closing question about the dignity of a fork earns a rare concession from his partner."]);

// The first columns align the accounts at the feast. The later columns follow
// disclosure within each volume, including references to much older events.
function campaign(title, rows) {
  const add = passage(palace, title);
  rows.forEach(([id,name,track,place,cue,note,kind],i)=>{
    const segment = "book-" + (main.indexOf(title)+1);
    const event = add(id,name,segment,i + 1 + (title === kings && i >= 2 ? 1 : 0),track,cue,note,kind,
      [volumes[main.indexOf(title)],...sourcesOf(id)]);
    sites.set(event,place);
  });
}
campaign(kings,[
  ["ward","A would-be ward","shallan","Kharbranth","Chapters 3–5 · the king and Jasnah","Shallan has crossed the sea to ask Jasnah to accept her as a pupil. Finding the scholar in the company of King Taravangian gives her access to a world in which a single device could save her house."],
  ["honorchasm","A leaf for Kaladin","bridge","Honor Chasm","Chapter 11 · Syl and the blackbane","Kaladin has gone to the brink intending to die. Syl brings the leaf she thought he wanted. Her mistake gives him time to think of another choice and of the men who will have to run the next bridge.","divergence"],
  ["brothers","The surgeon’s sons","navani","Hearthstone","Chapter 16 · the return home with Tien","Kaladin remembers coming home with Tien to news of Wistiow’s death. The surgeon’s household will have to live under a different citylord. A change in local succession can reach a family with no title."],
  ["aftermath","The wounded","eshonai","Bridgehead","Chapter 17 · the men left after a run","The bridge has done its work and the wounded carriers are still lying in the field. As Kaladin tries to go back for them, Rock and Teft take over the search. Care for the crew begins on the battlefield."],
  ["spear","A Blade refused","blades","Army camp","Chapter 47 · memory of the Shardbearer","The Shardbearer who breaks through Amaram’s lines kills members of Kaladin’s squad. Kaladin brings him down. Reaching for the Blade would mean taking up the very weapon that killed his friends."],
  ["poison","Kabsal’s visit","shallan","King’s hospital","Chapter 48 · bread and jam","Kabsal brings food to the hospitalized Shallan. As she collapses Jasnah calls for a garnet. Survival depends on the woman whose Soulcaster Shallan has stolen, and the theft is about to come to light."],
  ["brand","The brand","szeth","Army camp","Chapter 51 · memory of Amaram’s tent","Amaram has the surviving men put to death and orders a slave’s mark for Kaladin. The general calls it mercy for the man who saved him. It explains why a later offer from a highprince is so difficult to trust.","revelation"],
  ["betray","Withdrawal","szeth","Tower plateau","Chapters 65–66 · Sadeas pulls back","Sadeas takes his bridges away, leaving Dalinar and Adolin surrounded on the plateau. A mobile army has become a trapped one without any change in the rock beneath its feet.","battle"],
  ["turn","Bridge Four turns","bridge","Bridgehead","Chapters 66–67 · the choice of a crossing","Kaladin and his men have a chance to disappear. Returning with a bridge instead gives the surrounded army a line of retreat. The bridgemen are choosing whom they will risk their lives to save."],
  ["stand","A way off the Tower","eshonai","Tower plateau","Chapter 67 · Kaladin at the far end","Kaladin reaches the enemy side to protect men who cannot protect themselves. The retreat depends on keeping a narrow crossing open while the Parshendi still command the slopes.","battle"],
  ["price","The price of freedom","szeth","Sadeas’s camp","Chapter 69 · Dalinar’s exchange","Dalinar gives Oathbringer to Sadeas for the bridgemen. Asked to value a life, Kaladin remembers his father’s answer. The price makes sense to the two men who have just bought each other’s freedom.","convergence"],
  ["fake","A false device","jasnah","Kharbranth","Chapter 70 · Shallan confronts Jasnah","The theft of the Soulcaster is finally out in the open. Shallan has seen Jasnah transform matter without it. A failed attempt to steal a tool becomes a request to learn the art itself.","discovery"],
  ["list","A name for Szeth","gavilar","King’s hospital","Chapter 71 · Taravangian’s orders","The king whose charity pays for hospitals also has access to the words of the dying. Szeth’s intended victim can command him. The next name on the list is Dalinar Kholin.","revelation"],
  ["warning","A warning","jasnah","Kharbranth","Chapters 72–73 · the scholars compare conclusions","Shallan reaches Jasnah’s alarming conclusion about the parshmen. It is the scholars’ reading of the evidence available to them. The singers will have accounts of their own to give."],
  ["recording","No answer possible","gavilar","Kholin camp","Chapter 75 · last vision","Dalinar asks why obedience led to betrayal. The speaker cannot answer a new question. The visions were left behind by someone who says Odium has killed him.","revelation"],
  ["herald","At the city gates","blades","Kholinar gate","Epilogue · Wit and the stranger","Wit sits among the guards at Kholinar when a man claiming the identity of Talenel arrives with a warning. The Herald left out of the opening group has finally entered the account.","convergence"],
]);
campaign(words,[
  ["match","A match","navani","Wind’s Pleasure","Chapter 1 · Jasnah’s correspondence","Jasnah has discussed a possible marriage between Shallan and Adolin with Navani. News that the families are receptive gives the Davars a prospect of security. Adolin can still refuse."],
  ["captain","Captain Kaladin","bridge","Kholin camp","Chapter 2 · Bridge Four’s new service","The former slaves now have to protect the man who bought them out of slavery. Kaladin has men to organize, uniforms to arrange and little reason to trust lighteyes as a class."],
  ["sketch","Pattern","jasnah","Wind’s Pleasure","Chapter 3 · a pattern in the cabin","Shallan uses the edge of her vision to locate a pattern, then fixes it in a drawing. A Cryptic moves across the cabin floor. The scholar and her pupil have a new subject to study on the voyage.","discovery"],
  ["sinking","Attack at sea","shallan","Wind’s Pleasure","Chapter 7 · the cabin and the ship","Shallan sees a blade driven into Jasnah. With the ship under attack she reaches for the power her teacher had begun to explain. Her passage to the Plains will have to continue without her mentor.","battle"],
  ["caravan","Soldiers on the road","shallan","Caravan","Chapter 24 · Gaz and Red at the wagon","Shallan hears how the deserters came to be on the road. Their need for a new position gives her something to offer as she tries to make a convincing entrance to the warcamps."],
  ["assassin","Syl’s warning","blades","Kholin camp","Chapter 32 · the assassin in the storm","Kaladin presses for the king to be moved. Dalinar trusts the captain’s alarm. Szeth kills members of the advance party before the defenders can engage him, but Elhokar gets away.","battle"],
  ["davar","Disinherited","shallan","Davar estate","Chapter 45 · memory of the fair","Shallan remembers her father declaring Helaran disinherited and changing his other sons’ titles. The new order of inheritance leaves her trying to reach the brothers he still controls."],
  ["duel","An unequal duel","szeth","Arena","Chapters 56–57 · Adolin surrounded","Adolin faces four opponents. Renarin steps into a contest he is poorly equipped to fight. Kaladin’s leap into the arena gives Adolin an ally who has neither Blade nor Plate.","battle"],
  ["boon","Two boons","bridge","Arena","Chapters 57–58 · the king’s boon","The victory was meant to let Adolin force a confrontation with Sadeas. Kaladin demands justice against Amaram as well. Elhokar’s response breaks the plan and lands Kaladin in custody.","divergence"],
  ["map","A map from memory","shallan","Chasms","Chapter 71 · two survivors","Shallan and Kaladin have lost the benefit of the expedition’s bridges. Her ability to draw the pattern of the plateaus from memory gives them a way to orient themselves from below."],
  ["father","Poisoned wine","shallan","Davar estate","Chapter 73 · memory of the poisoned wine","Balat draws his weapon against his father. The poison alone fails to settle the fight. Shallan remembers what she had to do to end it and what the broken Soulcaster meant for the survivors."],
  ["stormform","An army in stormform","eshonai","Narak","Interlude 11 · Eshonai at the practice grounds","Eshonai takes her proposal to the Five and then to the soldiers, with Venli beside her. Requiring a choice of form threatens to split the people who once chose to resist their gods."],
  ["king","An enemy protected","bridge","Kholin camp","Chapter 84 · Kaladin between Moash and Elhokar","Kaladin stands in the way of the assassination despite his own grievances against the king. The Words that bring Syl back bind him to protect even someone he hates when it is right.","convergence"],
  ["key","A living key","jasnah","Narak","Chapter 86 · lamps and the slot","Adolin’s sword cannot operate the Oathgate. Pattern takes the shape Shallan needs. She puts the living Blade into the mechanism and feels the response beneath the platform.","discovery"],
  ["flightwest","Above the storms","szeth","Storm front","Chapters 86–87 · Kaladin pursues Szeth","Szeth flies west toward the destination of the people using the Oathgate. Kaladin follows him through the meeting storms. The combatants and the army make different crossings.","battle"],
  ["arrival","A city above clouds","jasnah","Urithiru","Chapters 87–88 · the transferred army","The plateau has delivered its occupants to Urithiru. The scholar who began the voyage as a prospective pupil has made an escape route out of a piece of ancient engineering."],
  ["newblade","Another sword","gavilar","Storm front","Chapter 88 · Szeth and his rescuer","Szeth survives the end of the pursuit to meet a man who can offer him another purpose and a very unusual sword. The loss of his old weapon has changed who can direct him."],
  ["rival","Sadeas dies","szeth","Urithiru","Chapter 89 · a corridor encounter","Sadeas still intends to undermine Dalinar. Adolin ends their encounter with a knife. The formal challenge he hoped to secure in the arena has given way to a killing without an audience.","divergence"],
  ["return","Jasnah returns","jasnah","Road to Wit","Epilogue · Wit waits","Jasnah reappears to find Wit waiting. His remarks about the trouble she caused on the other side put the apparent death aboard ship in a different light.","revelation"],
]);
campaign(oath,[
  ["vows","A second marriage","navani","Urithiru","Chapter 4 · a ceremony before the Stormfather","Dalinar and Navani ask the Stormfather to preside over their marriage. The woman who once challenged Gavilar over his treatment of his brother now marries that brother."],
  ["rift","Tanalan’s Blade","szeth","Rathalas","Chapter 11 · memory of the first assault","In the early campaign Dalinar fights Tanalan and falls with him into the Rift. He comes away with Oathbringer. The highlord leaves a son whose fate will matter on Dalinar’s return."],
  ["copies","A killer that copies","jasnah","Urithiru","Chapters 29–30 · the Midnight Mother","Imitations of murders point Shallan and the searchers toward Re-Shephir. Their hunt in the tower ends with a confrontation with a power that has been studying how people act.","discovery"],
  ["stew","Hobber stands","bridge","Shattered Plains","Chapter 37 · Rock’s stew and the squires","As Rock prepares food, Kaladin helps Hobber breathe in Stormlight. The former bridgeman’s legs heal. A caravan brings Rock the family from whom his service on the Plains has separated him.","revelation"],
  ["sons","Evi’s visit","navani","Army camp","Chapter 52 · memory of the visit","Adolin can already talk. Dalinar has been away so long that he has yet to meet the smaller boy, Renarin. Evi brings the time he has lost with his family into the camp."],
  ["ambush","A son’s revenge","szeth","Rathalas","Chapter 75 · the return to the Rift","The son of the man Dalinar defeated is alive. The trap laid for Dalinar turns the mercy of the earlier campaign into part of his justification for the violence to come.","battle"],
  ["fire","The cost of the fire","navani","Rathalas","Chapter 76 · memory of the burning","Dalinar orders destruction without knowing Evi has gone into the city to seek peace. Learning where she was leaves him responsible for the death of the person who might have checked him.","revelation"],
  ["grund","Food for Grund","shallan","Kholinar","Chapters 79–80 · Veil returns to the streets","Giving out food has marked Veil’s recipients as targets. Grund dies at the hands of the people who come to collect it after she leaves. Her disguise gave her less understanding of the street than she believed.","discovery"],
  ["queen","Aesudan","gavilar","Kholinar","Chapter 84 · Aesudan and Gavinor","Elhokar reaches his wife to find her in the power of Yelig-nar. His son can still be rescued. Recovering the royal household and recovering the city have become different tasks."],
  ["loss","The king falls","blades","Kholinar","Chapter 84 · the child and the spear","Moash kills Elhokar in front of his child. Kaladin has friends on opposing sides and cannot reconcile their claims on his protection. The attempt to save the king ends here.","battle"],
  ["other","Into Shadesmar","shallan","Sea of beads","Chapter 87 · the Kholinar Oathgate","The mechanism at Kholinar drops the escaping party into Shadesmar. Azure hauls Adolin clear of the beads. The gate which might have brought help has stranded the survivors in another realm.","divergence"],
  ["target","A new target","szeth","Urithiru","Chapter 107 · warning about Thaylen City","Dalinar realizes that the danger lies at Thaylen City while the defenders are preparing for an attack on Jah Keved. A functioning Oathgate now gives his party a way to get there.","discovery"],
  ["pain","Dalinar refuses","gavilar","Thaylen Field","Chapters 118–119 · the offered release","Odium offers Dalinar relief from the burden of what he has done. Dalinar insists on keeping responsibility for it. His refusal allows a different answer to the command to unite.","revelation"],
  ["unity","The realms meet","jasnah","Thaylen Field","Chapters 119–120 · the opening between realms","The opening at the battle reunites the travellers from Shadesmar with the defenders in the Physical Realm. A party severed from its allies at one Oathgate returns by a different means.","convergence"],
  ["amaram","Rock’s arrow","bridge","Thaylen Field","Chapter 120 · Kaladin and Amaram","Kaladin has been drawing attacks away from Dalinar. Rock kills Amaram to save him. The bridgeman whose life was once purchased with a sword will insist that the sword go back to Dalinar.","battle"],
  ["thrill","A perfect ruby","eshonai","Thaylen Field","Chapter 120 · capture of Nergaoul","Dalinar allows himself one last encounter with the Thrill he knows so well from his campaigns. He traps it in the great ruby, taking one source of the battlefield frenzy out of the fight."],
  ["child","Gavinor lives","blades","Alethi coast","Chapter 122 · Kaladin finds the escapees","The loss of the king did not mean the loss of his son. Kaladin finds survivors of the flight from the capital on the coast. They have brought little Gavinor with them."],
  ["crown","Adolin declines","szeth","Urithiru","Chapter 122 · the succession debate","Gavinor could be named heir to an adult king. Adolin refuses the crown his father wants him to take. Jasnah emerges as queen, separating the succession from the proposed marriage settlement."],
  ["union","Adolin and Shallan","navani","Urithiru","Chapter 122 · the wedding day","The arrangement proposed at sea has survived shipwreck, loss of a city and war. Adolin and Shallan marry. A Kholin marriage has gone ahead without making the bride queen of Alethkar."],
  ["cryptic","Wit at the wall","jasnah","Kholinar","Epilogue · demolition at the palace","Wit puts on the appearance of a confused beggar to reach the wall. A frightened Cryptic climbs onto his hand in time to leave with him. A spren has survived the destruction of the royal household."],
]);
campaign(rhythm,[
  ["brother","Oroden","navani","Hearthstone","Chapters 1–3 · the family reunion","A year into the war, Kaladin returns to his family. Hesina holds Oroden out to him. The rescue of this household will put a surgeon and a soldier with different ideas about saving lives under the same roof."],
  ["airship","The Fourth Bridge","bridge","Hearthstone","Chapters 2–3 · evacuation","Kaladin asks his mother to gather the townspeople. An airborne bridge comes for people stranded in occupied territory. The man who once carried a bridge has a way to take an entire community to safety."],
  ["invasion","The pillar","gavilar","Pillar","Chapter 38 · an attack from within","While Navani looks for clues in the ruined laboratory, Raboniel reaches the pillar and begins turning the tower’s defences against its inhabitants. The resistance will have to work inside a stronghold built to protect them.","battle"],
  ["surgery","Teft carried out","bridge","Urithiru","Chapters 43–44 · the clinic and the dark passages","The occupiers come for the unconscious Radiants. Kaladin’s refusal to give up Teft sets him at odds with his father. He carries his friend into the dark passages of the tower."],
  ["songs","A mother’s songs","eshonai","Listener camp","Chapter 45 · Venli recalls her training","Venli practises with Jaxlim to prepare to carry the songs of her people. Preserving history by memory gives her a measure of what the loss of her mother would mean."],
  ["ruthar","Wit’s champion","szeth","Emul","Chapter 50 · Ruthar and the queen","Ruthar lets Wit provoke him into demanding trial by combat. Wit names Jasnah as his champion. The queen has arranged for the highprince to survive his disgrace and for this use of the law to end."],
  ["node","A third node","bridge","Urithiru","Chapter 69 · protection for the Sibling","Navani tries to find a way for Kaladin to protect another node in the tower. Reaching the defender means trusting a means of communication that the occupiers may also be able to use."],
  ["tones","Two voices","navani","Laboratory","Chapter 69 · light and sound","Navani’s attempts to understand how different Lights can work together change the terms of her research with Raboniel. The women can cooperate on an experiment while pursuing opposed ends."],
  ["heard","Overheard","gavilar","Urithiru","Chapter 72 · Raboniel explains","Raboniel recognized that the Sibling was awake and let the pretence continue. Navani discovers just how much her enemy could learn by listening while she tried to protect the tower.","revelation"],
  ["mother","Jaxlim’s loss","eshonai","Listener camp","Chapter 88 · memory of the sisters","Venli remembers an episode in which their mother treated the sisters as children again. The keeper of the songs was losing the ability to place the people around her in time."],
  ["maya","Maya speaks","szeth","Lasting Integrity","Chapter 94 · Adolin’s trial","The prosecution brings out a deadeye and presumes to speak for her. Maya’s own testimony about choice at the Recreance deprives the court of the simple account of betrayal it expected.","revelation"],
  ["weapon","Anti-Light","navani","Laboratory","Chapters 97–102 · anti-Light","The research gives Raboniel a way to kill Radiant spren. The possibility of permanent death also has meaning for a Fused mother whose daughter has endured return after return."],
  ["teft","A permanent loss","blades","Infirmary","Chapter 104 · Moash arrives","Teft tries to defend the unconscious Radiants. Moash kills Phendorana and then Teft. What the experiments in the tower made possible has become a loss inside Bridge Four.","battle"],
  ["fourth","The Fourth Ideal","bridge","Tower wall","Chapter 108 · the fall with Lirin","In the encounter with Tien that comes during the fall, Kaladin finds words for the limit he has resisted. Accepting that some lives lie beyond his protection gives him a chance to save his father.","revelation"],
  ["offer","Navani’s offer","navani","Pillar","Chapter 109 · the failing Sibling","Rlain is still far from the pillar. Navani asks the Sibling to bond her instead. The first response is a refusal. Saving the tower will require consent from both parties."],
  ["bond","The tower relights","navani","Urithiru","Chapters 110–111 · the new bond","Raboniel buys Navani time against Moash. Together Navani and the Sibling can make Towerlight. The occupied tower is once again able to sustain its defenders.","convergence"],
  ["trial","A contest","gavilar","Urithiru","Chapter 112 · the two champions","Dalinar and Odium agree to a meeting of willing champions at the summit of Urithiru. The deadline gives the next phase of the war a short and definite horizon."],
  ["vessel","A new Odium","blades","Prison cell","Chapter 113 · Nightblood","Szeth comes to the captive king with Nightblood. Taravangian uses the sword against Rayse and takes up the power of Odium. A new person must now reckon with the old bargain.","revelation"],
  ["testament","A first bond","shallan","Lasting Integrity","Chapter 115 · Shallan and Adolin","Shallan can speak about Testament and notice signs of recovery. Her relationship with Pattern no longer has to carry the whole buried history of her first bond."],
  ["listeners","A people found","eshonai","Shattered Plains","Part five · Venli finds the listeners","Listeners who refused stormform have survived. Venli finds Jaxlim among them and hears her mother call to her again. A future with her people becomes possible after years of assuming them lost.","convergence"],
  ["memory","A second performance","jasnah","Kholinar","Epilogue · Wit in the corridor","Wit meets Odium and loses access to the memory of part of their encounter. The second version lets the new holder conceal the change from someone who knew the old one."],
]);
campaign(wind,[
  ["pass","Misted Mountains","bridge","Shinovar","Chapter 19 · the southern pass","Szeth brings Kaladin through a pass he knows, away from the guarded northern border. Grass and trees on the sheltered side mark the transition to the country in which he grew up.", "discovery"],
  ["pursuit","A pursuit","shallan","Urithiru","Chapters 31–32 · plans for Mishram","Shallan weighs what Mraize and Iyatil will do next. Finding a prisoner in the Spiritual Realm draws her into a pursuit where ordinary distance gives little indication of how close anyone is."],
  ["voice","The Voice","blades","Shinovar","Chapters 49–51 · memory of the Stoneward training yard","Szeth remembers his mother’s gift of a sheep made from Molli’s wool. He can step on stone and face the test. A voice claiming to be the spren of a stone tells him how to perform and what to say."],
  ["soldiers","The new troops","szeth","Azimir","Chapter 60 · the evening meal","Adolin has to make reinforcements into a force that can defend the city. He moves from group to group among the soldiers as they eat, attending to the people whose confidence he needs before the fighting resumes."],
  ["fen","An ally","navani","Thaylenah","Chapters 61–62 · Jasnah arrives","Jasnah goes to Thaylen City to keep Fen in the coalition. A queen who won her crown when Adolin refused it now has to persuade another ruler to share the risk of defeat."],
  ["chana","A mother at the wedding","shallan","Spiritual Realm","Chapter 97 · the unwanted memory","Shallan resists being taken straight to the moment of seeing her mother again. The woman whose death she remembers is Chana, a Herald. A family secret reaches back into the cycle of Returns.","revelation"],
  ["grandson","Gavinor’s anger","gavilar","Spiritual Realm","Chapters 105–108 · Navani recognizes Gavinor","Gavinor asks Navani about the terrible things his grandfather has done. The child has seen a selection of memories that will matter when Odium needs a champion."],
  ["debate","The debate","navani","Thaylenah","Chapters 113–116 · the debate before Fen","Taravangian asks how far Jasnah would go if Fen herself threatened her family. What Jasnah has done in the name of a greater good becomes evidence against trusting her promises."],
  ["retreat","Papers for Venli","eshonai","Shattered Plains","Chapters 117–120 · the withdrawal","Sigzil leaves papers for Venli as the humans retreat. A display of fighting involving the chasmfiends conceals a degree of cooperation that neither side can openly acknowledge."],
  ["sigzil","Sigzil’s oath","blades","Shattered Plains","Chapters 117–120 · the rearguard","Moash threatens a repetition of the deaths of Teft and Phendorana. Remembering a warning about Vienta, Sigzil renounces his oaths to save his spren.","divergence"],
  ["terms-fen","Fen’s bargain","navani","Thaylenah","Chapters 121–123 · Taln’s temple","Alone after the debate, Jasnah faces the result. Fen’s country will serve Odium whatever happens in the contest. The political loss is already effective before Dalinar makes his choice."],
  ["rlain","A choice of company","eshonai","Spiritual Realm","Chapters 121–123 · Renarin and Rlain","Rlain worries about what a relationship with him would cost Renarin. The two continue toward Mishram together. Their ability to understand another person will matter more than their ability to fight."],
  ["ishar","At the monastery","bridge","Monastery","Chapters 128–129 · Ishar waits","Szeth and Kaladin find Ishar. The man who has bound himself so closely to Shinovar has treated his own judgement as divine. The pilgrimage has reached a problem that killing another bearer cannot solve."],
  ["mind","The prisoner’s mind","jasnah","Spiritual Realm","Chapters 128–129 · comparing visions","Shallan finds Renarin and Rlain. Comparing what they have seen suggests that the prisoner has left the same feeling in different visions. To locate her they must understand why she thinks she deserves to suffer.","discovery"],
  ["iyatil","Pursuit ends","shallan","Spiritual Realm","Chapters 133–136 · Iyatil and Mraize","The confrontation ends in Iyatil’s death. The loss removes one claimant to Mishram without settling what to do with the prisoner. Mraize has lost the person who directed him."],
  ["unoathed","The Unoathed","szeth","Azimir","Chapters 133–136 · Maya and the defenders","In the palace Adolin asks Maya for weapons and armour for the defenders. The spren who spoke at his trial now help him equip people who have taken no Radiant oaths."],
  ["champion","Gavinor attacks","gavilar","Summit","Chapters 133–139 · Oathbringer raised","Odium has had time with Gavinor that the family outside the visions did not share. The boy has grown and now wields Oathbringer. Dalinar refuses to kill his brother’s grandson.","battle"],
  ["honor","Dalinar’s appeal","blades","Summit","Chapter 139 · contest","Dalinar addresses the power of Honor and asks it to judge a human being capable of failing. Odium has counted on his opponent being unable to reconcile love of family with the terms of the contest."],
  ["sever","Nightblood","bridge","Monastery","Chapters 141–143 · Ishar’s Connections","Szeth faces the Honorbearers. Kaladin uses Nightblood to cut the Connections binding others to Ishar. The destructive power that once killed a Vessel has a very different use here."],
  ["mishram","Mishram released","eshonai","Spiritual Realm","Chapters 141–143 · Renarin and Rlain","Renarin and Rlain reach the captive and Mishram is freed. Dalinar can feel that something long out of place has been put right. It gives him another example of human honour.","convergence"],
  ["release","Oaths renounced","gavilar","Summit","Chapters 142–143 · after the ascent","After taking up Honor, Dalinar renounces his oaths and breaks the contracts between Honor and Odium. The decision leaves the power free again. Gavinor survives.","divergence"],
  ["retribution","Retribution","gavilar","Summit","Chapter 143 · the two powers","Taravangian takes up Honor as well as Odium. The two powers now have a single holder, called Retribution. The contest that brought Gavinor to the roof no longer governs the future.","convergence"],
  ["shield","The tower shield","navani","Urithiru","Chapters 145–146 · after Dalinar’s death","The Sibling tells Navani who now holds the powers. Protecting the tower against Retribution will cost the pair their freedom to act. Renarin sees his father’s widow suspended inside."],
  ["pact","A new Herald","bridge","Shinovar","Chapters 144–146 · the Oathpact","Nale can feel the Oathpact. Ishar welcomes Kaladin among the Heralds. Kaladin gives the new office a name concerned with another chance for the people who have to bear it."],
  ["sunlight","The rain ends","szeth","Azimir","Epilogue · Adolin and his father’s book","Weeks after the contest, Adolin has a metal support for his lost leg. As people hurry out into the sunlight he picks up the book his father left behind. He is learning to read it."],
  ["empty-pool","An empty crossing","shallan","Sea of beads","Closing scenes · Shallan in Shadesmar","Shallan reaches the place where Cultivation’s Perpendicularity once offered a passage. The empty opening leaves her on the other side from Adolin. Their stories end in different realms."],
  ["beach","Kalak’s view","blades","Heralds’ beach","Postlude · Kalak on the ridge","Kalak finds himself above a beach with Kaladin there to explain what happens next. The man who dreaded returning at the opening of the first book is offered a place to begin recovering.","convergence"],
]);

const find = (s, id) => moments.find(e => s.books.includes(e.books[0]) && e.id === id);
const step = (from, to, via, mode = "land") => ({ from, to, via, directed: true, mode });
const cut = (from, to, reason) => ({ from, to, directed: true, break: reason });
const pin = (x, y, dy = 26, dx = 0, major = false) => ({ at: [x, y], offset: [dx, dy], major });
const label = (x, y, size = 16, kind = "chamber") => ({ at: [x, y], size, kind });
function route(set, id, name, note, stops) {
  const visits = stops.map(([place, key]) => {
    const { name: label, note, locator, refs } = find(set, key);
    return { id: id + "/" + key, place, label, note, locator, refs,
      links: [{ label, hash: "#" + set.id + "-timeline?event=" + key }] };
  });
  return { name, note, stops: visits.map(v => v.place), visits, refs: unique(visits.flatMap(v => v.refs)) };
}

const stone = "#b39778", gold = "#e4b957", paper = "#f7e8bf", ink = "#364654", copper = "#9b4b33", green = "#2c7370";
const block = (x, y, w, h, tint, hatch) => K.shape(K.box(x, y, w, h), "interior", tint, hatch);
const circle = (x, y, r, tint, kind = "glass") => K.shape(K.ring(x, y, r), kind, tint);
const drum = (x, y, w) => K.group(block(x - w / 2, y - w, w, w, copper, "diagonal"),
  K.shape(K.ring(x, y - w, w / 2, w / 7), "interior", paper), K.line([[x - w / 2, y - 4], [x + w / 2, y - 4]], 2));
function palaceView() {
  const floor = 525, rooms = 310, below = 797, scale = 3.6;
  const person = (x, y, pose, tint, flip, dress) => F.person(x, y, { pose, scale, tint, flip, dress });
  // Compare three rooms across the upper register. Only the western dock
  // and feast have an asserted vertical relationship within the palace.
  const room = (x, w, y, h = 150) => K.group(
    block(x - 8, y - h - 8, w + 16, h + 24, stone, "brick"),
    K.arch(x, y - h, w, h, { style: "vault", tint: paper }),
    K.column(x, y - h * .61, 15, h * .61), K.column(x + w, y - h * .61, 15, h * .61));
  const upper = [
    room(58, 375, rooms), block(95, rooms - 7, 260, 7, "#ab3b37"),
    F.shelf(375, rooms, { w: 19, rows: 3, h: 24, scale }), F.table(231, rooms, { scale, w: 30 }),
    person(144, rooms, "stand", green), person(301, rooms, "point", copper, true),
    room(461, 452, rooms, 133), F.table(600, rooms, { scale, w: 32 }), K.door(815, rooms - 85, 51, 85),
    person(697, rooms, "walk", copper), person(748, rooms, "walk", ink),
    room(943, 395, rooms), K.window(1243, 213, 53, 78),
    K.door(989, rooms - 90, 47, 90, { open: true }), person(972, rooms, "stand", green, false, "gown"),
    person(1072, rooms, "stand", copper), person(1184, rooms, "stand", ink, true),
    person(1220, rooms, "stand", green, true), F.table(1127, rooms, { scale, w: 18 }),
    K.times(4, i => circle(1106 + 13 * i, rooms - 33, 4, "#664a70")),
  ];
  // A solid gallery above a bead-built likeness. The nine silhouettes have
  // no assigned order. There is deliberately no tenth pedestal.
  const statue = (x, y, w, tint) => K.group(
    block(x - w, y - w * .58, 2 * w, w * .58, tint),
    K.shape([[x - .82 * w, y - .58 * w], [x - .43 * w, y - 3 * w], [x - .7 * w, y - 3.6 * w],
      [x, y - 3.9 * w], [x + .7 * w, y - 3.6 * w], [x + .43 * w, y - 3 * w],
      [x + .82 * w, y - .58 * w]], "masonry", tint), circle(x, y - 4.19 * w, .38 * w, tint, "masonry"));
  const hall = [
    room(58, 343, floor, 172), F.table(155, floor, { scale, w: 33, laid: true }),
    person(245, floor, "strike", green), drum(275, floor, 33), drum(316, floor, 33),
    person(137, floor, "sit", ink),
    block(411, 349, 589, 193, "#85786a", "brick"),
    K.times(9, i => {
      const x = 458 + 62 * i;
      return [K.arch(x - 29, 363, 58, floor - 363, { style: "pointed", tint: ink }),
        K.window(x - 8, 387, 16, 26, { tint: gold, bars: false }), statue(x, floor, 21, "#d9cba9")];
    }),
    room(1013, 180, floor, 172), person(1080, floor, "walk", "#6d4671", false, "gown"),
    K.shape([[1080, floor], [1092, floor - 4], [1160, floor - 16], [1175, floor - 8]], "roof", ink),
    block(1201, floor, 128, 14, "#8d7460"), K.line([[1204, floor - 32], [1326, floor - 32]], 3),
    K.times(7, i => K.line([[1205 + 20 * i, floor - 32], [1205 + 20 * i, floor]], 3)),
  ];
  const pools = [
    block(415, 634, 585, 225, ink), K.times(3, j => K.times(31, i => circle(430 + 18.5 * i, 844 - 16 * j, 7.6, j % 2 ? "#629696" : "#c8dace"))),
    K.times(25, i => circle(490 + i * 18, below, 8, gold)), K.times(6, i => circle(490, below - 17 * (i + 1), 8, gold)),
    K.times(6, i => circle(922, below - 17 * (i + 1), 8, gold)), person(628, below - 8, "kneel", "#985d78", false, "gown"),
    statue(795, below - 8, 30, "#8db8ba"), K.times(6, i => circle(795, below - 38 - i * 13, 6, "#d6eadc")),
  ];
  const base = [
    room(58, 343, below, 176), drum(157, below, 33), drum(207, below, 33), drum(259, below, 33),
    person(113, below, "reach", green), person(304, below, "reach", ink, true),
    block(1019, below, 318, 19, stone, "brick"), person(1206, below, "kneel", paper, true),
    person(1092, below, "lie", copper), circle(1178, below - 21, 5, "#443459"),
    K.times(4, i => K.place(block(-14, -5, 28, 10, stone), 1272 + 13 * i, 590 + 41 * i, { turn: i * 27 + 13 })),
  ];
  const scene = K.group(block(0, 0, 1400, 960, "#cfc2a9"), K.skyline(0, 179, 1400, { low: 36, high: 100, tint: "#b3997a", step: [25, 50] }),
    upper, hall, pools, base);
  const places = {
    settlements: {
      "Private audience": pin(248, rooms - 10, 39), "Desk": pin(601, rooms - 10, 39), "Door": pin(840, rooms - 10, 39),
      "Hallway turn": pin(961, rooms - 10, 39), "Navani’s study": pin(1145, rooms - 10, 39, 0, true),
      "Feast hall": pin(235, floor - 10, 45), "Nine statues": pin(707, floor - 10, 45, 0, true),
      "Corridor": pin(1082, floor - 10, 45), "Balcony": pin(1258, floor - 10, 45),
      "West dock": pin(212, below - 10, 50), "Roofless hall": pin(600, below - 12, 100),
      "Courtyard": pin(1174, below - 5, 45, 0, true),
    },
    titles: {
      "Eshonai hears Gavilar’s plan": label(246, 119, 18), "Navani finds three men": label(1148, 119, 18),
      "Shalash is missing": label(707, 596, 21), "Shadesmar": label(707, 660, 17),
      "Talenelat’Elin in beads": label(811, 886, 13), "A proposal for the upper ballroom": label(239, 879, 15),
      "Drums and the king’s table": label(239, 906, 17), "Szeth takes the sphere": label(1185, 879, 15),
      "The Stormfather refuses": label(1185, 906, 16),
    },
    details: { "The red rug": { at: [195, 307], minZoom: 1.9 }, "Spheres on the table": { at: [1128, 266], minZoom: 2.2 } },
  };
  const passages = [
    step("Feast hall", "Nine statues", [[377, 515], [416, 515]]),
    cut("Nine statues", "Balcony", "The Way of Kings skips here from Szeth’s count to the end of the fight."),
    step("Balcony", "Courtyard", [[1341, 556], [1341, 740]], "air"),
    step("Feast hall", "Corridor", [[404, 515], [993, 515]]),
    cut("Corridor", "Roofless hall", "Words of Radiance changes realms. The sea of beads has no physical floor in the palace."),
    cut("Roofless hall", "Corridor", "The beads fade and Jasnah finds herself back in the palace corridor."),
    step("West dock", "Private audience", [[43, 787], [43, 300]]),
    cut("Private audience", "Feast hall", "Eshonai reports to the Five and votes before drumming. Their exact meeting place is left open."),
    step("Hallway turn", "Navani’s study", [[1012, 300]]),
    step("Desk", "Door", [[715, 300]]),
    cut("Door", "Courtyard", "Wind and Truth returns to Gavilar after the fall, with intervening scenes omitted here."),
  ];
  const old = palace.sheet("", "The treaty night",
    "Five prologues open different rooms of Kholinar. Read each walk separately. The western dock lies below the feast. The rest of the rooms, costumes and distances are freely arranged, with several moments side by side. The nine statues have no assigned order. Shadesmar sits below the gallery for comparison. Navani’s ballroom is a proposal.",
    { chart: "elevation", allEstimated: true, horizon: 958, cartouche: [700, 75], scale: { label: "Kholinar · five prologues" } },
    { scene, places, passages }, {
      [kings]: [route(palace, "szeth", "Szeth", "Prologue · He passes the drums and counts the statues. After the fight he reaches Gavilar below the balcony.", [["Feast hall", "drums"], ["Nine statues", "shalash"], ["Balcony", "balcony"], ["Courtyard", "hand"]])],
      [words]: [route(palace, "jasnah", "Jasnah", "Prologue · The palace bead gives Jasnah a floor. A second bead raises Talenelat’Elin. Shalash is still missing in the palace.", [["Feast hall", "doors"], ["Corridor", "shadow"], ["Roofless hall", "floor"], ["Corridor", "back"]])],
      [oath]: [route(palace, "eshonai", "Eshonai", "Prologue · From unloading the drums to playing them, Eshonai learns of the king’s plans and joins the vote for his death.", [["West dock", "dock"], ["Private audience", "gods"], ["Feast hall", "tears"]])],
      [rhythm]: [route(palace, "navani", "Navani", "Prologue · Navani can arrange the feast. Inside her own study, her husband keeps his purpose from her.", [["Hallway turn", "voices"], ["Navani’s study", "meeting"]])],
      [wind]: [route(palace, "gavilar", "Gavilar", "Prologue · The king takes Dalinar to the door. Later, dying, he appeals to the Stormfather as Szeth takes the sphere.", [["Desk", "table"], ["Door", "door"], ["Courtyard", "appeal"]])],
    });
  return frontiers(old, scene, places, passages);
}

// Treat each late episode as a separate cutaway. The right column takes
// one row per volume. Below the palace are the sites shared between fronts.
function frontiers(old, scene, places, passages) {
  const scale = .68;
  const fit = ([x,y]) => [K.round(8+scale*x),K.round(22+scale*y)];
  for (const group of Object.values(places)) for (const p of Object.values(group)) {
    p.at = fit(p.at);
    if (p.offset) p.offset = p.offset.map(n=>K.round(n*scale));
    if (p.size) p.size = Math.max(12,Math.round(p.size*scale));
  }
  for (const p of passages) if (p.via) p.via=p.via.map(fit);
  const panels = [];
  const landings = [
    [kings, "Bridge Four",["Honor Chasm","Bridgehead","Tower plateau","Sadeas’s camp"]],
    [words, "A scholar’s journey",["Wind’s Pleasure","Caravan","Chasms","Narak"]],
    [oath, "The fall of Kholinar",["Kholinar","Sea of beads","Thaylen Field","Alethi coast"]],
    [rhythm, "Urithiru under siege",["Infirmary","Laboratory","Pillar","Tower wall"]],
    [wind, "The contest and after",["Azimir","Monastery","Summit","Heralds’ beach"]],
  ];
  const person = (x,y,tint=green,pose="stand",flip=false,hold) => F.person(x,y,{scale:2.4,tint,pose,flip,hold});
  const student = (x,y)=>[F.table(x,y,{scale:1.9,w:23,laid:"papers"}),person(x-27,y,green,"sit"),person(x+26,y,copper,"point",true)];
  const arch = (x,y,fill=paper) => K.arch(x-38,y-62,76,62,{style:"vault",tint:fill});
  const city = (x,y)=>[K.skyline(x-41,y-11,82,{seed:x,step:[10,21],low:20,high:45,depth:11}),K.arcade(x-38,y-29,76,28,4,{open:ink})];
  const cliff=(x,y,w,h)=>K.shape([[x,y-h],[x+w,y-h],[x+w*.86,y-h*.76],[x+w*.95,y-h*.4],[x+w*.7,y],[x,y]],"masonry",stone,"diagonal");
  const floor=(x,y)=>block(x-43,y-5,86,5,stone);
  const waves=(x,y)=>K.water(x-44,y-9,88,11,{tint:"#709eab",waves:1});
  const tile = (name,x,y) => {
    places.settlements[name]=pin(x,y,22);
    switch(name){
      case "Honor Chasm":return [cliff(x-43,y,58,21),person(x-4,y-21,ink,"bow"),K.shape([[x+11,y-45],[x+23,y-39],[x+18,y-36]],"interior",green)];
      case "Bridgehead":return [cliff(x-46,y,24,24),cliff(x+22,y,24,24),block(x-32,y-26,64,4,copper),
        K.times(9,i=>K.line([[x-31+i*7,y-26],[x-30+i*7,y-22]],1)),person(x-15,y-26,green,"run"),person(x+13,y-26,ink,"run")];
      case "Tower plateau":case "Shattered Plains":return [cliff(x-42,y,84,21),F.crowd(x,y-21,{scale:1.45,rows:2,w:43})];
      case "Sadeas’s camp":return [person(x-22,y,ink,"hold",false,"sword"),person(x+21,y,copper,"stand",true),floor(x,y)];
      case "Wind’s Pleasure":return [waves(x,y),F.ship(x,y-9,{scale:.61})];
      case "Caravan":return [F.cart(x-18,y,{scale:1,draw:"horse",load:"sacks"}),person(x-31,y,green,"walk")];
      case "Chasms":return [cliff(x-42,y,26,60),cliff(x+20,y,26,57),person(x-8,y,ink,"stand"),person(x+9,y,green,"kneel",true)];
      case "Narak":return [arch(x,y),K.column(x-26,y-40,6,40),K.column(x+26,y-40,6,40),person(x-7,y,green,"hold",false,"sword")];
      case "Kholinar":return [arch(x,y),person(x-18,y,ink,"kneel"),person(x+18,y,copper,"hold",true,"spear")];
      case "Sea of beads":return [block(x-45,y-63,90,64,ink),person(x,y-13,paper,"spread"),K.times(2,j=>K.times(11,i=>circle(x-40+i*8,y-5-j*8,3.4,j?gold:"#afd4d1")))];
      case "Thaylen Field":return [F.crowd(x,y,{scale:1.4,rows:2,w:50}),person(x-21,y,ink,"kneel"),circle(x-10,y-12,6,"#c13043"),person(x+26,y,copper,"hold",true,"spear")];
      case "Alethi coast":return [waves(x,y),person(x-23,y-10,ink,"carry"),F.person(x,y-9,{scale:1.2}),person(x+26,y-10,green,"kneel",true)];
      case "Infirmary":case "King’s hospital":return [arch(x,y),F.bed(x-9,y,{scale:1.8}),person(x+24,y,copper,"stand",true)];
      case "Laboratory":return [student(x,y),circle(x-5,y-25,4,"#936895"),circle(x+6,y-25,4,"#89dada")];
      case "Pillar":return [arch(x,y,ink),K.column(x,y-61,14,61,"#90dfda"),person(x-21,y,paper,"reach")];
      case "Tower wall":return [block(x-40,y-70,17,70,stone,"brick"),K.place(person(0,0,ink,"reach"),x-10,y-56,{turn:141}),K.place(person(0,0,copper,"spread"),x+16,y-47,{turn:151})];
      case "Azimir":return [arch(x,y),F.throne(x,y,{scale:1.9}),person(x-24,y,ink,"hold",false,"sword"),person(x+26,y,green,"stand",true)];
      case "Monastery":return [arch(x,y),person(x-22,y,ink,"hold",false,"sword"),person(x+17,y,copper,"bow",true)];
      case "Summit":return [K.cloud(x-41,y-51,83,10),floor(x,y),person(x-17,y-5,ink,"stand"),person(x+17,y-5,copper,"hold",true,"sword")];
      case "Heralds’ beach":return [waves(x,y),cliff(x-43,y,52,21),person(x-28,y-21,copper,"stand"),person(x-4,y-21,ink,"point")];
      case "Davar estate":return [arch(x,y),F.table(x,y,{scale:1.8,w:21,laid:"meal"}),person(x-28,y,copper,"stand"),person(x+25,y,green,"sit",true)];
      case "Emul":return [F.throne(x-9,y,{scale:1.8}),person(x-24,y,copper,"point"),person(x+22,y,ink,"kneel",true),floor(x,y)];
      case "Army camp":case "Kholin camp":case "Listener camp":return [K.roof(x-37,y-24,74,33,{tint:name==="Listener camp"?copper:ink}),block(x-37,y-24,74,22,stone),person(x,y,ink,"walk")];
      case "Kharbranth":return [arch(x,y),student(x,y)];
      case "Rathalas":return [city(x,y),F.fire(x-20,y,{scale:2.8}),F.fire(x+17,y,{scale:2.2})];
      case "Road to Wit":return [F.tree(x-30,y,{scale:1.5}),person(x-7,y,ink,"sit"),person(x+28,y,copper,"walk",true),floor(x,y)];
      case "Arena":return [person(x-18,y,ink,"hold",false,"sword"),person(x+25,y,copper,"hold",true,"sword"),floor(x,y)];
      case "Lasting Integrity":return [arch(x,y),person(x-16,y,ink,"stand"),person(x+18,y,copper,"point",true)];
      case "Spiritual Realm":return [K.shape(K.ring(x,y-29,38,31),"interior","#9d8ca1"),person(x-10,y,paper,"reach"),person(x+12,y,ink,"stand",true)];
      case "Shinovar":return [K.shape([[x-43,y],[x-26,y-51],[x,y-13],[x+31,y-60],[x+42,y]],"masonry","#7e9380"),F.tree(x+19,y,{scale:1.45}),person(x-19,y,ink,"kneel")];
      case "Storm front":return [K.cloud(x-43,y-41,84,16,"#755768"),K.place(person(0,0,ink,"reach"),x-27,y-20,{turn:76}),K.place(person(0,0,paper,"reach"),x+32,y-17,{turn:-79})];
      case "Prison cell":return [arch(x,y),person(x-20,y,copper,"sit"),person(x+14,y,ink,"stand",true,"sword")];
      case "Urithiru":return K.times(7,i=>block(x-39+4*i,y-8*(i+1),78-8*i,8,i%2?stone:paper));
      default:return city(x,y);
    }
  };
  landings.forEach(([title,heading,sites],i)=>{
    const top=24+183*i;
    panels.push(block(971,top,402,176,i%2?"#e4cb9c":"#efdfba"),K.line([[987,top+56],[1356,top+56]],1.4));
    places.titles[title]=label(1171,top+27,20);
    places.titles[heading]=label(1171,top+47,14);
    sites.forEach((name,j)=>panels.push(tile(name,1024+98*j,top+130)));
  });
  const south=[
    ["Hearthstone","Kharbranth","King’s hospital","Kholin camp","Kholinar gate","Davar estate","Arena","Storm front","Urithiru","Road to Wit"],
    ["Rathalas","Army camp","Listener camp","Lasting Integrity","Prison cell","Shattered Plains","Shinovar","Thaylenah","Spiritual Realm","Emul"],
  ];
  south.forEach((row,i)=>{
    const top=691+123*i;
    panels.push(block(27,top,923,117,i?"#efdfba":"#e4cb9c"));
    row.forEach((name,j)=>panels.push(tile(name, 74 + 92 * j, top+77)));
  });
  const journeys = [
    [kings,"bridges","A bridge for the trapped","Chapters 11–69 · The chance to abandon the army becomes an opportunity to save it. Dalinar’s debt to the carriers changes the camp’s order of service.","honorchasm aftermath betray turn stand price"],
    [kings,"scholars","A city of secrets","Chapters 5–75 and epilogue · The scholars expose a false instrument. Szeth finds another secret in the king’s hospital. Compare the warnings reaching the camp and Kholinar.","ward poison fake list warning recording herald"],
    [kings,"lessons","The cost of a life","Chapters 16–69 · Read from a death in the surgeon’s village to the exchange in camp. While a scholar tries to save a life in Kharbranth, a soldier remembers the general who repaid him with a slave brand.","brothers spear poison brand turn price"],
    [words,"student","The ward on her own","Chapters 7–88 · After the loss of her teacher Shallan finds an escort, recovers the pattern of the Plains and opens a way to the tower.","sinking caravan map key arrival"],
    [words,"boons","Two attempts at justice","Chapters 2–89 · Kaladin saves Adolin and the king. The defeated rival who escapes formal challenge in the arena later meets Adolin alone.","captain duel king flightwest rival"],
    [words,"terms","A family’s prospects","Chapters 1–88 · The betrothal, the memory of the disinheritance and the danger to Adolin frame Shallan’s private decision to acknowledge what Pattern can do.","match davar duel father key arrival"],
    [words,"aftermath","Survivors of the storm","Chapters 57–89, Interlude 11 and epilogue · The duel and the stormforms put the expedition in jeopardy. Follow the soldiers through the gate, then find the assassin and the scholar once given up for dead.","boon stormform arrival newblade return"],
    [words,"pattern","Pattern and the assassin","Chapters 3–88 · A drawing reveals a Cryptic on the ship. On the Plains another spren warns of the assassin. A living Blade opens the way to Urithiru before Szeth is offered a very different weapon.","sketch assassin map key newblade"],
    [oath,"blackthorn","Dalinar and the Thrill","Chapters 4–120 · From the wedding back into memory. Compare the two campaigns at the Rift with the opening Dalinar makes at Thaylen Field.","vows rift sons fire target pain"],
    [oath,"siege","A broken rescue","Chapters 29–122 · The Kholinar expedition splits. Follow those lost through the gate, then locate the survivors Kaladin finds on the coast.","copies grund other unity child crown"],
    [oath,"vengeance","Sons at war","Chapters 75–122 · One son avenges his father at the Rift. Another sees his father killed in Kholinar. From Kaladin’s fight with Amaram to a wedding, the surviving sons have different prospects.","ambush loss amaram child union"],
    [oath,"ruby","Fire and the Thrill","Chapters 76–122 · Trace Dalinar’s memory of the fire, the false alarm in Jah Keved and the fate of the Thrill. The family’s choice of a ruler comes after the battle.","fire target thrill crown"],
    [oath,"rescue","Unexpected survivors","Chapters 37–122 and epilogue · Rock sees the healing of a comrade and later saves another. The prince escapes the palace and a Cryptic makes its own exit well after the human survivors are accounted for.","stew queen amaram child cryptic"],
    [rhythm,"surgeon","The surgeon’s sons","Chapters 1–108 · The flight from Hearthstone brings Kaladin’s family to a tower about to fall. He loses Teft before saving Lirin.","brother invasion surgery teft fourth"],
    [rhythm,"queen","The queen and the Sibling","Chapters 69–111 · The danger to the nodes, two kinds of Light and an occupied tower bring Navani to the pillar.","node tones heard weapon offer bond"],
    [rhythm,"deadeyes","Whose choice?","Chapters 45–115 · Venli remembers the songs and the sisters’ loss. Adolin hears Maya speak. Shallan can finally name Testament as the listeners find their lost family.","songs maya mother testament listeners"],
    [rhythm,"bargain","A contest agreed","Chapters 109–113 and epilogue · A bond restores one source of Light. The contracting parties agree to terms before the power of Odium changes hands.","offer trial vessel memory"],
    [rhythm,"flight","Who gets out?","Chapters 2–3 to the end of part five · The airship takes a town out of occupied territory. The occupation follows the fugitives to the tower, which two women change as Venli finds her own people.","airship node weapon bond listeners"],
    [rhythm,"trials","Judgement in two courts","Chapters 38–115 · The loss of the tower changes the stakes in Emul. While Jasnah turns an old law against her opponent, Maya challenges the court’s assumptions about a different order of justice.","invasion ruthar maya trial testament"],
    [wind,"pilgrimage","The road to a new oath","Chapter 19 through the postlude · Szeth and Kaladin cross into Shinovar. Cutting away an imposed bond precedes Kaladin’s new place among the Heralds.","pass ishar pact beach"],
    [wind,"champions","The price of a kingdom","Chapters 61–146 · A diplomatic loss, an ageing child, the defence of Azimir and the contest on the roof reveal the stakes of the ten days.","fen grandson debate retreat terms-fen unoathed champion shield"],
    [wind,"prison","The prisoner","Chapters 31–143 and closing scenes · Follow Shallan into a family memory and Renarin and Rlain to the captive. The release affects the contest but does not reunite Shallan with Adolin.","pursuit chana champion mishram release empty-pool"],
    [wind,"heirs","Power changes hands","Chapters 105–143 · A child voices a grievance. The defending armies fall back. Dalinar appeals to Honor and Taravangian takes the relinquished power after the prisoner is freed.","grandson sigzil honor mishram retribution"],
    [wind,"command","An order obeyed","Chapters 49–143 · Compare the child who takes instruction from a voice, the commander cultivating his soldiers’ trust and the search for a captive who believes she deserves her fate. Szeth finally confronts the bonds that held him.","voice soldiers chana ishar mind sever"],
    [wind,"remnants","Lives after the contest","Chapters 121–143 and epilogue · Renarin chooses a companion. The pilgrims confront Ishar and Shallan faces her pursuers. Adolin, separated from the others, opens his father’s book in Azimir.","rlain ishar iyatil sever sunlight"],
  ];
  const expanded=journeys.map(([title,...args])=>({title,route:trail(palace,...args)}));
  const contiguous = [
    step("Bridgehead","Tower plateau",[[1195,127],[1223,130]]),
    step("Tower plateau","Bridgehead",[[1223,130],[1195,127]]),
    step("Laboratory","Pillar",[[1172,688],[1203,685]]),
    step("Infirmary","Tower wall",[[1066,680],[1240,680]]),
    cut("Shinovar","Monastery","The monastery is shown separately from the pass into Shinovar. The long pilgrimage between them is compressed."),
  ];
  passages.push(...contiguous);
  connect(expanded.map(e=>e.route),passages,"The reading moves between separate scenes. No continuous path or distance follows from the positions of these sections.");
  // The old book lists use their own local indices. Rebind them to the
  // common list before volume() trims the combined books for this view.
  const sources = old.geography.sources;
  const routes = Object.fromEntries(old.books.map(book=>{
    const restore = row => ({...row,refs:row.refs.map(i=>sources.indexOf(book.sources[i]))});
    return [book.title,[...book.routes.map(r=>({...restore(r),visits:r.visits.map(restore)})),...expanded.filter(e=>e.title===book.title).map(e=>e.route)]];
  }));
  return palace.sheet("",old.name,
    "The palace at left compares five prologues. Only the dock and the feast have an asserted vertical relation. The nine statues have no assigned order. The bead hall changes realms and the ballroom is a proposal. Read down the right for the five campaigns. The two rows below supply their other settings. Bridgehead and Army camp stand for scenes on different days and fronts. Separate sections share no scale, distances or floor plan.",
    {...old.geography,cartouche:[484,69],scale:{label:"Kholinar and the five campaigns"}},
    {scene:K.group(K.place(scene,8,22,{scale}),panels),places,passages},routes);
}

function generate(sheets) {
  const out = process.argv[2];
  for (const sheet of sheets) {
    if (out && path.basename(out) !== sheet.id) continue;
    const { spec, bytes, limit } = writeSheet(out || path.join(__dirname, "../../data", sheet.id), sheet);
    console.log(path.basename(path.dirname(spec)), bytes, "/", limit);
  }
}

function timeline(set, name, calendar, basis, uncertainty, rows, sections, joins, tours) {
  const tracks = rows.map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  let offset = 0;
  const eras = sections.map(([id, label, dates, count, weight], i) => {
    const t0 = offset;
    offset += (set === palace ? count : moments.filter(e => set.books.includes(e.books[0]) && e.segment === id).length) + 1;
    return { id, segment: id, label, dates, t0, t1: offset };
  });
  const segments = eras.map(({ id, t0, t1 }, i) => ({ id, t0, t1, weight: sections[i][4], mode: "linear", breakAfter: set === palace && i < 2 }));
  // Keep flashbacks and competing accounts in publication order for the
  // reading projection. The editor’s shared day is in chapters 12 and 40.
  function order(e) {
    if (e.segment !== "book-1") return 0;
    return { hunt: 2.5, recovery: 5.5 }[e.id] ?? e.t;
  }
  const events = moments.filter(e => set.books.includes(e.books[0])).sort((a, b) =>
    set.books.indexOf(a.books[0]) - set.books.indexOf(b.books[0]) || order(a) - order(b)).map((e, i) => {
    const era = eras.find(b => b.id === e.segment);
    const t = era.t0 + e.t;
    return { ...e, t, era: era.id, date: era.dates, readingOrder: i + 1, major: true,
      certainty: e.refs.some(r => set === palace && (r === 7 || r >= 8 && r <= 12 && e.refs.length === 1)) ? "inferred" : "canonical" };
  });
  const links = joins.map(([from, to, kind, label, note]) => {
    const p = find(set, from), q = find(set, to);
    return { from, to, kind, label, shortLabel: label, note, books: unique([...p.books, ...q.books]),
      refs: unique([...p.refs, ...q.refs]), locator: p.locator + " · " + q.locator,
      certainty: ["hunt"].includes(from) ? "inferred" : "canonical" };
  });
  const routes = Object.fromEntries(set.books.map((book, i) => {
    const eventsForBook = events.filter(e => e.books.includes(book));
    if (set !== palace) return [book, tours.map(([name, note, keys]) => {
      const sequence = keys.split(" ").map(key => find(set, key));
      return { name, note, stops: sequence.map(e => e.name), refs: unique(sequence.flatMap(e => e.refs)) };
    })];
    const [name, note] = tours[i];
    return [book, [{ name, note, stops: eventsForBook.map(e => e.name), refs: unique(eventsForBook.flatMap(e => e.refs)) }]];
  }));
  const chart = {
    chart: "timeline", archetype: "chronicle", cartouche: [285, 37], calendar,
    scale: { unit: "scene", xLeft: 165, xRight: 1362, breakGap: 18, segments },
    axis: { ticks: eras.map(({ t0, t1, segment, dates }) => ({ t: (t0 + t1) / 2, segment, major: true, label: dates })) },
    eras, tracks, events, links,
    chronology: { basis, uncertainty, refs: unique(events.flatMap(e => e.refs)) },
    dynamic: { defaultProjection: "story", projections: ["story", "reading"], timeUnit: "Passage", playheadLabel: "Scene", bookOrder: set.books },
  };
  return set.sheet("-timeline", name, basis + " " + uncertainty, chart, { places: { regions: { [name]: [24, 32, 1352, 900] } } }, routes);
}

function treatyTime() {
  return timeline(palace, "Five returns to one night", "From the ring to the renewed Oathpact",
    "The Way of Kings gives the gap of 4,500 years. Across the feast, follow each account in local sequence. The first and fifth prologues meet at the sphere. Switch to reading order to see them separate.",
    "Within the night only the courtyard exchange joins accounts. The editor pairs chapters 12 and 40 on one day, with one or two days unresolved elsewhere. Later bands follow disclosure, so Dalinar’s memories occupy the chapters that reveal them.",
    [["blades", "The Blades", "Heralds and power", "#94671f"], ["bridge", "Bridge Four", "The surgeon’s son", "#4e6a60"], ["szeth", "Szeth", "Campaigns", copper],
      ["gavilar", "Gavilar", "Divine power", "#653b71"], ["navani", "Navani", "Family and tower", green],
      ["eshonai", "Eshonai", "Listeners and Plains", "#995132"], ["jasnah", "Jasnah", "Scholars and spren", "#3d5d88"],
      ["shallan", "Shallan", "The Davar line", "#684d6c"]],
    [["ring","Stone ring","Prelude",3,1.55],["feast","Kholinar","4,500 years later",9,3.6],
      ...["The Tower","Narak","Thaylen Field","The occupation","The contest"].map((place,i)=>{
        const id = "book-" + (i+1);
        return [id, place, "Book " + (i+1), Math.max(...moments.filter(e=>e.segment===id).map(e=>e.t)), [2.7,3.3,3.2,3.6,4.6][i]];
      })],
    [["taln", "drums", "time-jump", "4,500 years", "The Prologue heading dates the leap from the abandoned Blades to the feast."],
      ["hand", "appeal", "convergence", "One sphere", "The first account supplies the hand and the fifth supplies the listener. Only one sphere changes hands here."],
      ["hunt", "recovery", "convergence", "One day", "The continuity editor places the hunt and the recovery on one day. The men do not meet in these scenes."],
      ["gods", "vote", "causal", "A common enemy", "The threat of the old gods leads to the vote for the king’s death."],
      ["vote", "tears", "causal", "Already decided", "Eshonai joins the drummers knowing what the Five have decided."],
      ["meeting", "closed", "causal", "Questions", "Navani asks about the visitors and their spheres."],
      ["shadow", "floor", "causal", "A foothold", "Sinking among the beads, Jasnah shapes a floor to support her."],
      ["spear","brand","causal","The general’s debt","The general calls the brand a mercy for the man who saved his life by killing the Shardbearer."],
      ["poison","fake","causal","A false Soulcaster","Surviving the poisoning leads Shallan to reconsider what she thought she knew about Jasnah’s device."],
      ["invasion","surgery","causal","A dangerous shelter","The inversion of the tower’s protections leaves the Radiants helpless when the soldiers come to the clinic."],
      ["betray","turn","causal","A bridge","Only the withdrawal of the other bridges gives the remaining crew the decision about whether to go back."],
      ["duel","boon","causal","One boon too many","A chance to press two claims follows the unexpected victory in the arena."],
      ["key","arrival","causal","A gate opens","Pattern can turn the mechanism that transfers the defenders from the plateau."],
      ["ambush","fire","causal","Retaliation","The ambush intensifies Dalinar’s determination to destroy Rathalas."],
      ["pain","unity","causal","A refusal","Taking responsibility for the fire leaves Dalinar free to open a path between the realms."],
      ["offer","bond","causal","An answer","The Sibling has to reconsider the offer before the two can make Light together."],
      ["champion","honor","causal","A new appeal","Dalinar cannot accept the killing of Gavinor as a test of honour."],
      ["release","retribution","causal","A power free","Taravangian takes up the power Dalinar has just surrendered."]],
    [["Szeth’s account", "Prelude to epilogue · From the abandoned Blades to Kholinar’s returning visitor, follow the soldiers on the Plains and the readers in Kharbranth."],
      ["Jasnah’s account", "Prologue to epilogue · Jasnah’s disappearance leaves Shallan to bring the expedition safely to the tower."],
      ["Eshonai’s account", "Prologue to epilogue · A remembered vote opens an account of other choices made in war, culminating at Thaylen Field."],
      ["Navani’s account", "Prologue to epilogue · Navani’s discoveries in the tower change the course of the occupation while the court in Shadesmar learns to hear a deadeye."],
      ["Gavilar’s account", "Prologue to postlude · Five fronts converge on a choice between duty and a child. The story closes with the Heralds."]]);
}
function liftTime() {
  return timeline(streets,"Who healed Mik?","The search for a second Surgebinder",
    "Follow Lift from the first report of Darkness to the road back to Azir. Read down a band to compare what different people know about the same children, spheres or powers.",
    "The spacing follows successive scenes within each group of chapters. Lift’s earlier wish and her memories of her mother are placed where she speaks or thinks of them. The storm supplies no measured interval.",
    [["home","A place to stay","Food and family","#905521"],["lift","Lift","On the move",green],["vine","Wyndle","Vines and Words","#355184"],
      ["search","Information","Reports and clues","#846528"],["stump","The Stump","Healing",copper],["nale","Darkness","The hunt","#674677"]],
    [["road","Arriving","Chapters 1–6",0,4],["hunt","The pursuit","7–10",0,4],["papers","The Indicium","11–16",0,3.5],
      ["house","Two healers","17–19",0,3.7],["roadback","Leaving","20",0,1.7]],
    [["papers","spill","causal","The load","Stopping the cart for inspection sets the scene for a complaint to the city watch."],
      ["spill","grip","causal","A catch","What looks like a fatal fall from the checkpoint can be survived by holding on to Wyndle."],
      ["boy","children","causal","Shelter","The child left outside the door goes in with the Stump."],
      ["tail","question","causal","The right window","Knowing which window belongs to the captain lets Lift hear what Darkness has come to ask."],
      ["tiqqa","late","causal","Lost time","The execution brings Lift running to the girl with what little power she has left."],
      ["records","directions","causal","An archive","Lift needs someone to tell her where reports of strange powers would be kept."],
      ["rack","contact","causal","A way home","A pen in the Indicium can reach someone who will vouch for Lift."],
      ["detour","team","causal","Follow the request","The records of previous searches offer a shorter path to the answer."],
      ["tip","slide","causal","A destination","Knowing which benches the philosopher uses gives Lift a reason to race the apprentices."],
      ["mik","recognition","causal","Mik’s recovery","The Stump needs news of Mik’s mother and Lift’s explanation before she understands what she did."],
      ["mik","alley","causal","A clue","Mik is well before Lift understands how he recovered."],
      ["alley","chase","causal","Back inside","The realization sends Lift running back toward the healer."],
      ["roof","heal","causal","Nale leaves","Nale’s departure leaves Lift free to care for the Stump."]],
    [["Lift and the Stump","Chapters 6–20 · Separate the boy’s arrival, the first signs of improvement and the two occasions on which someone finally understands the change.","boy children bargain scheme play speak watch shelter mik alley heal recognition"],
      ["Hauka and the watch","Chapters 2–20 · The captain’s first suspicions concern a merchant. A report about a different offender brings her into contact with a Herald and an emperor.","watchtowers papers grain window spill book ramp tail question lamps rack contact captain"],
      ["A spren within reach","Chapters 1–20 · Lift can hold Wyndle. The uses of this unusual connection change as she thinks about the next promise he needs her to make.","fall grip words beds bridges foliage wish ascent seeds listen kitchen trap rod forms plain"],
      ["Darkness and his apprentices","Chapters 2–19 · Compare the death in the market with the hunt for an apparent Lightweaver. The old man and the healer have different powers.","guard question tiqqa late offender white sky tip dead sleepless knife hurt roof"],
      ["The paper trail","Chapters 4–20 · Trace the difference between records a thief can steal, reports an official can circulate and the answers of a distant friend.","book records directions centre costume rack contact breakfast watch storm detour team pause landing news"],
      ["Meals and obligations","Chapters 1–20 · Hunger explains a great deal of Lift’s journey. The last of her food goes further than the guards or the scribes could have expected.","leave rock trees trenches queue stilts tarp ovens theatre tray play breakfast sprint cold bunks tenth captain refugees"]]);
}

function rysnTime() {
  return timeline(cavern, "What Rysn can tell", "From First Dreams to open water",
    "Read across for the expedition, or along a single row to follow a question. The owner has to win over a crew, find help for Chiri-Chiri and negotiate with the people who want their island forgotten.",
    "Successive scenes within a band follow the order of disclosure. On the beach, aboard ship and at the mural the parties act in parallel. The exact intervals between them are open.",
    [["crew", "The crew", "Trust at sea", "#86502e"], ["pair", "Rysn", "Terms of trade", green],
      ["craft", "Inventions", "Motion and Plate", "#3a6190"], ["tell", "Secrets", "Nikli and the crew", "#673b72"],
      ["power", "Guardians", "Larkin and mural", "#aa4125"], ["gate", "The gate", "Two levels", "#346360"],
      ["wind", "The cousins", "Protection", "#354982"]],
    [["fit", "A commission", "Prologue – 4", 11, 2], ["sea", "The omens", "5–10", 17, 3.2],
      ["shore", "Landfall", "11–15", 18, 3.2], ["swim", "The dive", "16", 8, 1.7],
      ["wall", "Two fronts", "17–19", 14, 3], ["tell", "Homeward", "Epilogue", 7, 1.7]],
    [["empty", "log", "causal", "Identification", "Finding First Dreams without its log makes the intelligence about its passenger particularly important to the new mission."],
      ["worms", "hexi", "causal", "A market", "The damaged cargo gives Rysn a problem a public exchange can solve."],
      ["reed", "anchor", "causal", "One axis", "The discovery that a pen can transmit part of a motion makes Rushu’s new arrangement of the chair possible."],
      ["anchor", "pole", "causal", "A test", "The branch allows Rysn to test how much freedom the altered rubies have given her."],
      ["scatter", "signal", "causal", "A false sign", "The fabricated animal gives Rysn a reason to look for a person arranging the omens."],
      ["dummy", "steps", "causal", "Old levels", "The apparent destruction leaves Rushu unconvinced. She seeks the stairs to an earlier level."],
      ["steps", "truegate", "causal", "Lower down", "The search below the visible ruin exposes the sheltered platform."],
      ["tunnel", "room", "causal", "Air", "Pulling herself along the rock brings Rysn up into a pocket of air under the island."],
      ["transfer", "trade", "causal", "New bearer", "The guardians now have to deal with a person who carries what they guard."],
      ["story", "tunnel", "retrograde", "Same swim", "Rysn’s proposal looks back to the dive with Cord. A second journey through the tunnel would count the same occurrence twice."],
      ["blade", "rescue", "causal", "A reversal", "The Blade gives Huio a way to get through the shell that defeated Lopen’s spear."],
      ["confess", "third", "causal", "Listening", "Only after hearing Huio and Rua can Lopen recognize a threat that comes from himself."]],
    [["Rysn’s bargain", "From the commission to the epilogue, follow what an owner can offer in exchange for a safe passage home.", "tradebook envoy drlwan prank hexi omen pole stay ship tunnel room transfer trade seat keeper story terms depart respect"],
      ["Huio and Lopen", "The two Windrunners save each other in turn. Their different occasions for taking the same oath turn on the question of who needs protecting.", "orders crawl puzzle island turlm boat rush tow wound blade rescue shoreleave confess third"],
      ["A missing crew", "From Yalb’s sighting to Nikli’s confession, follow the evidence that makes the proposed cover story increasingly difficult to sustain.", "watch empty log sow carcass scatter prayers signal test swarm plan story"],
      ["A working chair", "The paired hoops set a limit. Huio’s accident shows a way around it. Rysn improvises a second seat, then gives up its power so Cord can use the Plate.", "chair hoops reed anchor pole glide oars bench devices greaves pledge guarded"],
      ["Chiri-Chiri", "Talik’s comparison with other larkin sends the expedition to sea. Only after the challenge on the skull does Nikli explain the need for return visits.", "ailing promise dive guide sun skull growth nest"],
      ["Rushu’s search", "Follow the question Navani needs answered from the tower to the buried gate. The convenient upper ruin offers a dangerous answer.", "flight commission brief helm still party shells samples survey dummy steps truegate"]]);
}

function kin() {
  const feast = "https://reactormag.com/read-rhythm-of-war-by-brandon-sanderson-chapter-thirteen/";
  const betrothal = "https://reactormag.com/oathbringer-by-brandon-sanderson-chapters-19-21/";
  const wine = "https://reactormag.com/read-rhythm-of-war-by-brandon-sanderson-chapter-seven/";
  const familyView = volume("stormlight", "The Stormlight Archive", main,
    [szeth, jasnah, eshonai, navani, desk, gavilar, ...volumes, feast, betrothal, wine, hearth, exchange, oathEnd, roofSite, contest, closing]);
  const rows = [210, 385, 570, 730];
  const family = tree({ rows, left: 42, right: 1358, gap: 21, couple: 27 });
  const person = (id, row, name, epithet, urls, locator, note, house = "kholin") => family.person(id, row, name, epithet, {
    major: true, solid: ["gavilar", "dalinar", "jasnah", "elhokar", "lin", "jaxlim", "lirin"].includes(id),
    house, size: row === 1 ? 14 : 15, w: [139, 96, 145, 148][row], h: 58, refs: familyView.refs(urls), locator, note,
  });
  person("gavilar", 0, "Gavilar Kholin", "King of Alethkar", [szeth, eshonai, gavilar],
    "The Way of Kings · Prologue, high table. Oathbringer · Prologue, private audience. Wind and Truth · Prologue, final appeal.",
    "The king confides his plan to Eshonai. As he dies, his plea for help goes to the Stormfather. His brother has a separate message.");
  person("navani", 0, "Navani", "Queen and host", [navani], "Rhythm of War · Prologue, pp. 19, 24–27",
    "Navani finds her husband meeting two visitors in her own study. She reminds him how his daughter, his son and his brother regard him.");
  person("dalinar", 0, "Dalinar Kholin", "The king’s brother", [szeth, desk],
    "The Way of Kings · Prologue, feast and message. Wind and Truth · Prologue, desk.",
    "At the feast Szeth steps around Dalinar. After the fall the king wants words carried to the same brother. The fifth account shows Gavilar arranging for Dalinar to get a drink.");
  const [plains, radiance, bringer, war, truth] = volumes;
  person("evi", 0, "Evi", "From Rira", [bringer, desk], "Oathbringer · Chapters 52 and 76. Wind and Truth · Prologue, desk.",
    "Evi brings both boys to their father in camp. Her death in the burning of Rathalas follows her own attempt at peace. Years later, Gavilar can still turn the conversation by invoking her name.", "rira");
  person("toh", 0, "Toh", "Evi’s brother", [betrothal, bringer], "Oathbringer · Chapters 19–21 and 66, the siblings and their Plate",
    "The siblings bring Shardplate with them. A powerful marriage in Alethkar offers both refugees protection and a place in the conquering family. The Plate makes the offer especially attractive to the Alethi.", "rira");
  person("chana", 0, "Chanarach", "The Herald", [truth, radiance], "Wind and Truth · Chapter 97. Words of Radiance · Chapters 19 and 73.",
    "The death around which the Davars organize their silences takes on another meaning when Shallan confronts the identity of her mother. The family history and the history of the Heralds meet here.", "davar");
  person("lin", 0, "Lin Davar", "Highlord", [radiance], "Words of Radiance · Chapters 39, 45 and 73, the absent son and the fair",
    "Lin begins using the title of the first son for Balat while Helaran is still absent. At the fair he makes the change official. The missing elder brother loses his place in the succession.", "davar");
  person("malise", 0, "Malise", "Second wife", [radiance, feast], "Words of Radiance · Chapter 73, the night of the storm. Rhythm of War · Chapter 13, Shallan’s recollection.",
    "Shallan remembers her stepmother at a gathering where her father must behave well in company. By the night Balat draws a weapon against Lin, Malise has died at her husband’s hands.", "davar");
  person("jasnah", 1, "Jasnah", "Their daughter", [szeth, jasnah, navani],
    "The Way of Kings · Prologue, feast. Words of Radiance · Prologue, appointment. Rhythm of War · Prologue, p. 26.",
    "Szeth wonders where the king’s daughter is. In her own account, Jasnah has arranged a meeting during the feast. Her parents debate her marriage prospects.");
  person("elhokar", 1, "Elhokar", "Son and heir", [szeth, navani],
    "The Way of Kings · Prologue, high table. Rhythm of War · Prologue, garden and study.",
    "The king has withdrawn and his son presides at the high table. Navani identifies Elhokar’s wife in the gardens.");
  person("aesudan", 1, "Aesudan", "Elhokar’s wife", [navani], "Rhythm of War · Prologue, p. 20",
    "Navani spots her daughter-in-law by the fountains with two ardents when she expects her to be greeting guests inside.");
  person("renarin", 1, "Renarin", "Younger son", [bringer, truth, contest], "Oathbringer · Chapter 52. Wind and Truth · Chapters 121–123 and 141–143.",
    "An infant on the visit to camp, the second son grows into a man whose decisions with Rlain matter to singers and spren far beyond the circle of highprinces. Together they release Ba-Ado-Mishram.");
  person("adolin", 1, "Adolin", "Elder son", [radiance, oathEnd, closing], "Words of Radiance · Chapter 89. Oathbringer · Chapter 122. Wind and Truth · Epilogue.",
    "Adolin admits to killing Sadeas when the succession comes up for debate. The son who refuses the crown later reads Dalinar’s words in Azimir, with his father gone and his wife still away.");
  person("shallan", 1, "Shallan", "Lightweaver", [radiance, oathEnd, truth], "Words of Radiance · Chapters 1 and 73. Oathbringer · Chapter 122. Wind and Truth · Chapter 97.",
    "The daughter who leaves Jah Keved in search of a Soulcaster also finds a marriage prospect through her teacher. Neither her wedding nor her new position ends the work of recovering her past.", "davar");
  person("helaran", 1, "Helaran", "First son", [radiance, feast], "Words of Radiance · Chapters 19, 39 and 45. Rhythm of War · Chapter 13.",
    "Helaran challenges Lin after their mother dies. His long absences give his father a way to demote him. In the remembered family scene, the eldest son’s presence still changes how Balat carries himself.", "davar");
  person("balat", 1, "Balat", "New heir", [radiance, feast], "Words of Radiance · Chapters 39, 45 and 73. Rhythm of War · Chapter 13.",
    "Shallan still calls Balat by the title of a second son when her father has begun to call him the first. His move up in the succession leaves him exposed to Lin’s anger.", "davar");
  person("eylita", 1, "Eylita", "Balat’s wife", [radiance, feast], "Words of Radiance · Chapters 45 and 73. Rhythm of War · Chapter 13, the hallway.",
    "A note from Eylita gives Shallan a way to divert her brother from the axehound fights. Later Eylita stands in danger when Lin turns on Balat. In the tower the couple can laugh together.", "davar");
  person("wikim", 1, "Wikim", "Twin", [radiance, feast], "Words of Radiance · Chapter 45. Rhythm of War · Chapter 13.",
    "The fair brings a new title but little joy. Shallan leaves Wikim a mathematical problem. The sight of her brother smiling as he works it shows her something she can do for the family.", "davar");
  person("jushu", 1, "Jushu", "Twin", [radiance, feast], "Words of Radiance · Chapters 45 and 48. Rhythm of War · Chapter 13.",
    "Jushu’s debts test the remaining resources of the house. In Shallan’s recollection the twins have different tempers, with Jushu readier to laugh. Their father’s reshuffling of titles affects both.", "davar");
  person("gavinor", 2, "Gavinor", "Elhokar’s son", [bringer, oathEnd, truth, roofSite], "Oathbringer · Chapters 84 and 122. Wind and Truth · Chapters 105–108 and 133–139.",
    "A child when his father falls in Kholinar, Gavinor survives the escape. Odium can spend years shaping his anger inside a vision while his relatives count days. He comes to the contest carrying Oathbringer.");
  person("sadeas", 2, "Torol Sadeas", "Highprince", [exchange, radiance], "The Way of Kings · Chapter 69. Words of Radiance · Chapter 89.",
    "The owner of the bridges profits from abandoning Dalinar. He gains a Blade in exchange for the crews who saved the Kholins. His intention to keep up the contest costs him his life at Adolin’s hands.", "sadeas");
  person("ialai", 2, "Ialai Sadeas", "The widow", [bringer, wine], "Oathbringer · Chapter 22. Rhythm of War · Chapter 7, wine with Shallan.",
    "Grief for Torol sharpens the widow’s meeting with Adolin. By the time Shallan meets her over wine, the woman whose plans once matched her husband’s has become painfully aware of her own vulnerability.", "sadeas");
  person("lirin", 2, "Lirin", "Surgeon", [plains, exchange, war], "The Way of Kings · Chapters 16 and 69. Rhythm of War · Chapter 108.",
    "The surgeon’s lesson about the value of a life comes back to Kaladin when Dalinar pays for the bridge crews. In the tower it is Lirin who falls and the son trained to heal who reaches him.", "hearth");
  person("hesina", 2, "Hesina", "The evacuation", [hearth], "Rhythm of War · Chapters 2–3, the return to Hearthstone",
    "Hesina brings her youngest son to greet the eldest. Kaladin needs his mother’s help reaching Laral and gathering the people. The family reunion turns into a town’s evacuation.", "hearth");
  person("jaxlim", 2, "Jaxlim", "Keeper of songs", [war, truth], "Rhythm of War · Chapters 45 and 88, reunion in part five. Wind and Truth · Chapters 55–56.",
    "Teaching a daughter the songs offers a means of passing on the listeners’ past. As Jaxlim loses her bearings, her daughters fear losing their mother. The woman who recognizes Venli again can advise her once more.", "listeners");
  person("kaladin", 3, "Kaladin", "First son", [plains, war, closing], "The Way of Kings · Chapter 16. Rhythm of War · Chapter 108. Wind and Truth · Postlude.",
    "The boy who returns home with Tien becomes the defender who must face the limits of what he can do for the people he loves. Kalak last sees him among the Heralds.", "hearth");
  person("tien", 3, "Tien", "Younger brother", [plains, war], "The Way of Kings · Chapter 16. Rhythm of War · Chapter 108, the fall.",
    "The younger brother who walked home with Kaladin died long before the occupation of Urithiru. The encounter during Kaladin’s fall lets him hear another account of a life he could neither protect nor forget.", "hearth");
  person("oroden", 3, "Oroden", "Youngest son", [hearth], "Rhythm of War · Chapters 2–3, in Hesina’s arms",
    "The child reaches for his returning brother and Kaladin takes him up. The little boy is part of a family already changed by the loss of one son and a long separation from another.", "hearth");
  person("eshonai", 3, "Eshonai", "Explorer", [eshonai, war], "Oathbringer · Prologue, the Five. Rhythm of War · Chapters 45 and 52.",
    "The scout drawn to the visitors’ strange ways becomes the messenger who brings the king’s proposal to the Five. The decision she supports threatens the future of both her family and the people whose songs her mother preserves.", "listeners");
  person("venli", 3, "Venli", "Willshaper", [war, truth], "Rhythm of War · Chapters 45 and 88, reunion in part five. Wind and Truth · Chapters 55–56 and 117–120.",
    "A pupil of her mother and a rival to her sister, Venli lives to find those who eluded the stormforms. Her work in the negotiations on the Plains returns the question of a homeland to the surviving listeners.", "listeners");
  family.marry("gavilar", "navani", ["jasnah", "elhokar"], { note: "Rhythm of War, Prologue · Navani calls him her husband. The feast in The Way of Kings identifies Jasnah and Elhokar." });
  family.marry("elhokar", "aesudan", ["gavinor"], { note: "Rhythm of War, Prologue · Navani recognizes her son’s wife. Oathbringer, chapter 84 · Elhokar finds his wife and son." });
  family.marry("navani", "dalinar", [], { note: "Oathbringer, chapter 4 · The Stormfather presides as each partner marries for the second time." });
  family.marry("dalinar", "evi", ["renarin", "adolin"], { note: "Oathbringer, chapter 52 · Evi arrives with little Adolin and their new son, Renarin." });
  family.marry("adolin", "shallan", [], { note: "Oathbringer, chapter 122 · A marriage first proposed at sea joins two highborn houses." });
  family.marry("chana", "lin", ["shallan", "helaran", "balat", "wikim", "jushu"], { note: "Words of Radiance, chapters 19 and 45 · The siblings after their mother’s death. Wind and Truth, chapter 97 · Her identity." });
  family.marry("lin", "malise", [], { note: "Words of Radiance, chapter 73 and Rhythm of War, chapter 13 · A stepmother in the household." });
  family.marry("balat", "eylita", [], { note: "Rhythm of War, chapter 13 · Shallan identifies Eylita as Balat’s wife." });
  family.marry("sadeas", "ialai", [], { note: "Oathbringer, chapters 19–22 · The couple’s earlier plans and the widow’s grief." });
  family.marry("lirin", "hesina", ["kaladin", "tien", "oroden"], { note: "The Way of Kings, chapter 16 and Rhythm of War, chapters 2–3, 108 · Three brothers in the surgeon’s household." });
  family.link("dalinar", "gavilar", "kin", { label: "Brothers", note: "The Way of Kings, Prologue · Szeth knows Dalinar as the king’s brother." });
  family.link("evi", "toh", "kin", { note: "Oathbringer, chapters 19–21 · The siblings bring their Plate to the Alethi." });
  family.link("jaxlim", "eshonai", "parent", { note: "Rhythm of War, chapters 45 and 52 · A daughter keener to explore than to recite a song." });
  family.link("jaxlim", "venli", "parent", { note: "Rhythm of War, chapters 45 and 88 · A daughter learning her mother’s songs." });
  // Let the solver locate the brothers before taking their link over the queen.
  const positions = Object.fromEntries(family.layout().nodes.map(p => [p.id, p.at[0]]));
  family.layout().edges[0].via = [[positions.dalinar, 148], [positions.gavilar, 148]];
  const { nodes, unions, edges, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join(", "));
  const stripes = bands(rows, ["Parents", "Heirs", "Prince and peers", "Sons of Hearthstone   ·   Daughters of the listeners"], { half: 62, left: 30, right: 1370 });
  const write = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const path = (points, stroke, weight = 2, fill) => ({
    path: "M" + points.map(a => a.map(K.round).join(" ")).join(" L") + (fill ? " Z" : ""), stroke, weight, fill,
  });
  const quill = (x, y) => [
    path([[x - 35, y + 29], [x + 36, y - 34]], "pen", 2.2),
    path([[x - 15, y + 11], [x - 8, y - 14], [x + 12, y - 26], [x + 43, y - 40], [x + 30, y - 9], [x + 9, y + 3]], "trim", 2, "card"),
    path([[x - 14, y + 10], [x + 30, y - 29]], "pen", 1.4),
  ];
  const vignettes = [
    { name: "Whose words?", refs: familyView.refs([szeth, gavilar]), locator: "The Way of Kings and Wind and Truth · Prologues, courtyard",
      note: "The message is for Dalinar. The appeal for help goes elsewhere.",
      marks: [write(226, 61, "Words for a brother", 23), write(226, 92, "Szeth records Gavilar’s message.", 17, true),
        write(1174, 61, "A plea for help", 23), write(1174, 92, "The Stormfather refuses.", 17, true),
        path([[60, 119], [682, 119]], "trim"), path([[718, 119], [1340, 119]], "trim"), path(K.ring(700, 119, 17, 17, 32), "trim", 3, "card"), path(K.ring(700, 119, 9), "pen", 1, "pen")] },
    { name: "The queen’s claim", refs: familyView.refs([navani, eshonai]), locator: "Rhythm of War · Prologue, pp. 25–27. Oathbringer · Prologue, audience.",
      note: "Gavilar tells Eshonai his plan in private. Even Navani must press him for answers.",
      marks: [write(540, 467, "What Eshonai hears", 21), write(540, 492, "Gavilar wants to bring back the old gods.", 18, true),
        write(1100, 467, "What Navani asks", 21), write(1100, 492, "Who are the men in her study?", 18, true)] },
    { name: "The king’s legacy", refs: familyView.refs([szeth, jasnah, navani, oathEnd]), locator: "The Way of Kings · Prologue, high table. Oathbringer · Chapter 122. Words of Radiance · Prologue, feast doors. Rhythm of War · Prologue, pp. 26–27.",
      note: "Navani points to the people Gavilar leaves behind and reminds him who might write his history.",
      marks: [write(267, 717, "A crown stays in the family", 20), write(267, 744, "Adolin declines. Jasnah succeeds her brother.", 17, true),
        path([[60, 821], [1340, 821]], "trim"), ...quill(700, 821),
        write(245, 866, "Jasnah slips away", 22), write(245, 898, "Her appointment falls during the feast.", 17, true),
        write(700, 866, "A history in Navani’s hands", 24), write(700, 898, "She could decide what survives in writing.", 18, true),
        write(1155, 866, "Elhokar stays", 22), write(1155, 898, "He takes charge at the high table.", 17, true)] },
  ];
  // A household visit either opens the corresponding timeline entry or
  // cites a closer passage that only concerns this branch of the tree.
  const routes = {};
  function read(title, id, name, note, rows) {
    const visits = rows.map(([member, key, label, note, urls = []], i) => {
      const person = nodes.find(p => p.id === member);
      const e = find(palace, key);
      if (e && !e.books.includes(title)) throw Error("Wrong volume at " + key);
      const locator = e ? e.locator : title + " · " + key;
      const refs = familyView.refs([...(urls.length ? urls : [volumes[main.indexOf(title)]]), ...sourcesOf(key)]);
      return { id: id + "/" + member + "-" + (i + 1), place: person.name, label, note, refs, locator,
        ...(e && { links: [{ label: e.name, hash: "#stormlight-timeline?event=" + key }] }) };
    });
    (routes[title] ||= []).push({ name, note, stops: visits.map(v => v.place), visits, refs: unique(visits.flatMap(v => v.refs)) });
  }
  read(kings, "table", "When the king leaves the table",
    "The Prologue distributes a king’s duties among his relatives. Szeth finds the son at the table and the brother on the floor. A message outlives the man who gives it.", [
      ["elhokar", "drums", "Presiding in place of the king", "The royal son takes his father’s place at the high table for the feast. Before the night is over he will face a much longer vacancy.", [szeth]],
      ["jasnah", "drums", "The absent daughter", "Szeth can identify the prince. Where the king’s daughter has gone is another matter. She has a part in this evening that his passage through the room cannot disclose.", [szeth]],
      ["dalinar", "drums", "The obstacle", "To the passing assassin the king’s brother is an obstacle on the floor. The absence of an able defender will matter more to Dalinar than to the man who steps round him.", [szeth]],
      ["gavilar", "balcony", "A king below his palace", "The fall separates Gavilar from the people who could have carried his last words to his family. Only the man responsible for the fall comes down to him.", [szeth]],
      ["dalinar", "hand", "A message in writing", "Gavilar names his brother. The assassin has to act as a scribe if the dying man’s message is to have a chance of reaching the one person who should read it.", [szeth]],
    ]);
  read(kings, "worth", "What a father taught",
    "Follow the two households at either end of a bridge. A surgeon’s teaching gives a former slave a way to understand the price paid by a highprince.", [
      ["tien", "brothers", "Coming home", "The brothers return to a household about to lose the protection of its citylord. Neither of them has any say over who will take Wistiow’s place."],
      ["lirin", "brothers", "A death in the surgeon’s care", "Lirin has been unable to save Wistiow. His skill at saving lives has limits that the household will have to live with, however poorly his son can accept them."],
      ["sadeas", "betray", "Taking the bridges away", "Sadeas can abandon the rival prince and his heir together. In the camps the bridgemen belong to him. On the battlefield they can still decide how his plan will end."],
      ["adolin", "betray", "An heir at the Tower", "Adolin is still with his father when Sadeas withdraws. The retreat that will preserve Dalinar’s command will also preserve the next generation of the house."],
      ["kaladin", "turn", "The bridge turns back", "The son who trained with his father chooses another way of saving lives. The men on the plateau will never know how close the crew came to using the opportunity to escape."],
      ["dalinar", "price", "An exchange understood", "A prince surrenders a weapon to a political enemy. Kaladin’s answer about the value of a life lets Dalinar explain to the former slave what the prince thinks he has gained."],
    ]);
  read(words, "heir", "Who is Nan Davar?",
    "A change of address signals a change in the succession. Follow Shallan’s recollections from her eldest brother’s challenge to the last night of Lin’s rule.", [
      ["helaran", "Chapter 19 · the challenge", "The first son challenges Lin", "Helaran has accepted the story of his mother’s death that lays the blame at his father’s door. The position of eldest son makes him the most dangerous domestic opponent Lin has."],
      ["balat", "Chapter 39 · the missing brother", "Two titles for Balat", "Lin calls him Nan while Shallan still speaks to him as Tet. The names measure how differently the two speakers understand Helaran’s long absence."],
      ["eylita", "davar", "A letter at the fair", "Eylita’s message draws Balat away from the fighting animals. Shallan contrives a meeting that lets her brother choose a gentler way to pass the day."],
      ["lin", "davar", "Disinheritance", "Declaring Helaran disinherited makes the changed title official. An argument with one child has changed the rank of every remaining son."],
      ["wikim", "davar", "A different measure of success", "The new place in the line does little for Wikim. His sister’s small challenge gives him an absorbing task and eventually something to smile about."],
      ["jushu", "Chapter 48 · debts", "Another brother at risk", "Jushu’s difficulties will take more than an invitation to meet a friend or a page of mathematics. His creditors bring the cost of the family’s troubles to the door."],
      ["malise", "father", "The second wife", "Lin has killed Malise. The danger to the household can no longer be kept behind closed doors by having the family behave well when strangers visit."],
      ["shallan", "father", "A daughter intervenes", "Balat has tried to stand against his father. The daughter Lin will spare is the one who can get near enough to give him poisoned wine and finish what the poison begins."],
    ]);
  read(words, "boons", "The failed challenge",
    "One family wants a formal means of calling Sadeas to account. In the arena an unexpected ally makes a claim of his own. The private reckoning follows much later.", [
      ["adolin", "duel", "Counting the opponents", "Adolin needs a spectacular victory to put himself in a position to challenge Sadeas. Four opponents turn the means of obtaining a boon into a threat to his life."],
      ["renarin", "duel", "Another son enters", "Renarin’s attempt to help his brother puts both sons of the highprince within reach of their opponents. The duel has become a test of what relatives will risk for one another."],
      ["kaladin", "boon", "A claim against Amaram", "The outsider who helped the brothers survive has his own grievance. Making it public while Adolin presses his claim leaves the king with two demands to answer."],
      ["elhokar", "king", "The man to be defended", "Kaladin finds himself between the king who rejected his appeal and Moash. The decision to protect Elhokar costs him the trust of a man from his own bridge crew."],
      ["sadeas", "rival", "An end outside the arena", "The private exchange at Urithiru gives Sadeas no audience. His account of what he still intends to do to Dalinar prompts the attack that ends his rivalry with the house."],
    ]);
  read(oath, "widow", "Marrying into the house",
    "Two ceremonies and a remembered negotiation. Look at the difference between the partners the family needs and the lives those partners lead after marriage.", [
      ["navani", "vows", "A widow’s choice", "The king’s widow marries his brother. The Stormfather’s part in the ceremony gives the couple an authority who can answer criticism from the court."],
      ["toh", "Chapters 19–21 · recollection of a proposed alliance", "A family in exile", "Toh and his sister need a house strong enough to deter their enemies. The Alethi see an opportunity to acquire both Plate and allies.", [betrothal]],
      ["evi", "sons", "A visit to camp", "The two children of the political marriage arrive with their mother. Her husband’s place in the army has made an occasion of something as ordinary as a father meeting his son."],
      ["renarin", "sons", "A name for the baby", "The infant joins Adolin in a line his father has barely had time to know. The recollection gives the younger son a place in a family history Dalinar is recovering in pieces."],
      ["dalinar", "fire", "The loss at Rathalas", "Dalinar orders the fire and discovers that Evi was inside. In the family history the destruction of a rebellious city is also the death of the boys’ mother."],
      ["shallan", "union", "A wedding day", "The engagement proposed through correspondence has survived the voyage, the expedition and the fall of Kholinar. Shallan prepares to marry the elder of Evi’s sons."],
    ]);
  read(oath, "crown", "The vacant throne",
    "Follow the succession from the queen’s rooms to the debate about an heir. The survival of the king’s son leaves open the question of who can rule now.", [
      ["aesudan", "queen", "A queen in the palace", "The queen Elhokar finds in Kholinar has taken a terrible power into herself. Reaching his wife no longer offers him a way to reclaim the city."],
      ["elhokar", "loss", "A father’s last defence", "Elhokar has his son with him when Moash reaches them. His death leaves the fate of a small child as urgent a question as the fate of the capital."],
      ["gavinor", "child", "An escape confirmed", "Kaladin’s discovery among the people who made it out of Kholinar answers the immediate question of survival. The child is too young to govern the refugees."],
      ["adolin", "crown", "A refusal and a confession", "The obvious adult candidate refuses and names his own part in Sadeas’s death. The argument about who deserves the throne has to reckon with a killing kept secret until now."],
      ["jasnah", "crown", "A daughter succeeds", "Gavilar’s daughter emerges as the ruler after the death of her brother. What seemed an argument over the male survivors of two branches has another answer."],
    ]);
  read(rhythm, "houses", "A family in the tower",
    "Three brothers give different meanings to the work of protection. Follow the oldest from the reunion in Hearthstone to a moment in which he might still save his father.", [
      ["hesina", "brother", "Greeting the eldest", "Hesina has two of her sons together again. The little boy she is carrying readily accepts the returning soldier who has been away from the family."],
      ["oroden", "airship", "In his mother’s arms", "Kaladin can give his little brother back to their mother and ask her to find Laral. For the moment he can still entrust one person’s safety to another."],
      ["lirin", "fourth", "Beyond the tower wall", "The surgeon who raised Kaladin to save people is falling. His son has already experienced the loss of a close companion inside the occupied tower."],
      ["tien", "fourth", "A chance to hear him", "The dead brother’s intervention changes the burden Kaladin has carried since the army. Tien can be remembered as someone who made a choice of his own."],
      ["kaladin", "fourth", "One life still in reach", "The Fourth Ideal lets Kaladin acknowledge what he cannot do. With his father still falling there is one immediate use for the strength that follows."],
    ]);
  read(rhythm, "memory", "Two ways to preserve a family",
    "A written history and a memorized song both depend on someone surviving to tell the story. Compare the host of the feast, the listeners and the daughters who carry the songs.", [
      ["navani", "closed", "Who will write the history?", "Navani’s question about the visitors remains unanswered. As a woman who can set down the reign in writing, the queen has another kind of power over what survives it.", [navani]],
      ["jaxlim", "songs", "The work of memory", "Teaching the songs gives Jaxlim a means of entrusting the history of her people to her daughter. The accomplishment depends on the two of them practising together."],
      ["eshonai", "Chapter 52 · the watchtower", "The explorer’s priorities", "The chance of seeing the humans again has more pull on Eshonai than a promised recitation. What she sees will eventually become part of her people’s history."],
      ["venli", "mother", "Two girls again", "Venli remembers the terrible incongruity of an adult daughter being treated as a child. Her mother’s command of the past is no guarantee she can place the present."],
      ["jaxlim", "listeners", "A familiar voice", "Finding the surviving listeners restores a people to Venli. The moment Jaxlim recognizes her restores something more intimate, a mother able to call her daughter by name."],
    ]);
  read(rhythm, "secrets", "What a spouse can learn",
    "Trace a widow’s unfinished work and the different memories Shallan can share with her husband after their journey to Lasting Integrity.", [
      ["ialai", "Chapter 7 · the vintage", "Wine with a rival", "The woman Shallan has come to confront seems tired even of seeking out a rare vintage. Their conversation gives a measure of the energy the widow has lost.", [wine]],
      ["balat", "Chapter 13 · in the hallway", "A brother at ease", "His wife meets the brothers in the passage. Hearing the couple laugh puts a once precarious household within earshot of Shallan’s own rooms.", [feast]],
      ["shallan", "Chapter 13 · the map", "Reading the widow’s work", "Shallan annotates Ialai’s rough map. An investigation that began in the camp has come home with her and will carry her far from the relatives whose voices she hears in the passage.", [feast]],
      ["adolin", "maya", "Maya speaks for herself", "The deadeye associated with his Blade speaks for herself. Adolin’s relationship with Maya gives the court reason to question what anyone can claim on behalf of the deadeyes."],
      ["shallan", "testament", "An earlier bond", "With Adolin, Shallan can name the spren she knew before Pattern. The couple’s dealings with two different deadeyes now bear directly on what recovery could mean."],
    ]);
  read(wind, "champions", "A weapon in the family",
    "The prologue asks why one brother was in no state to protect the other. The contest offers Dalinar another chance to decide what he owes his family.", [
      ["gavilar", "table", "At the desk", "Gavilar introduces a memory he knows can trouble Dalinar. The brother who will need protection before the night is over has begun to disable one of his strongest defenders.", [desk]],
      ["evi", "table", "A name used against a husband", "Evi has been dead for years. Invoking her before sending Dalinar away shows how much leverage Gavilar can still extract from his brother’s grief.", [desk]],
      ["navani", "grandson", "Recognizing the boy", "The grandson Navani recognizes has acquired grievances in circumstances the family outside cannot keep track of. Their time apart has passed very differently on the two sides."],
      ["gavinor", "champion", "Oathbringer raised", "The child carried out of a defeated city has become a man who can challenge his father’s uncle. The Blade makes him a physical danger as well as a terrible choice."],
      ["dalinar", "honor", "The terms of honour", "The choice offered by the contest would make killing a member of his family a duty. Dalinar appeals to Honor itself over the meaning of his duty."],
      ["adolin", "sunlight", "Inheriting a book", "Adolin has his father’s writing in Azimir. For the son who once refused a crown, the task of deciding what to carry forward from Dalinar’s life remains."],
    ]);
  read(wind, "crossings", "The families left apart",
    "Several forms of reunion become possible during the ten days. For others the last crossing has closed. Follow the siblings and spouses on opposite sides of the realms.", [
      ["chana", "chana", "A guest at a wedding", "The woman Shallan saw on her wedding day belongs to a past the bride has spent years trying to keep at a distance. The identification makes Chanarach both mother and Herald."],
      ["renarin", "rlain", "Choosing a companion", "Away from his father and brother, Renarin can decide whom he wants beside him. His work with Rlain will have consequences for the listeners and the spren."],
      ["adolin", "unoathed", "A company in Azimir", "While the rest of the family pursues the contest and the prisoner, Adolin has to find defenders in the palace. Maya helps him form a company from people still willing to stand."],
      ["dalinar", "release", "A father’s last decision", "The power Dalinar relinquishes can pass to someone else. Whatever the choice costs his sons, neither of them can inherit the power simply by being his child."],
      ["shallan", "empty-pool", "The way home is gone", "The woman who married Adolin reaches the place of a crossing. The empty pool makes their separation something more lasting than the choice to go on different missions."],
    ]);
  return familyView.sheet("-kin", "The king’s legacy",
    "The two upper rows join the Kholins to the Davars. Follow Elhokar’s line down to Gavinor. Beside him begin three separate households. Read each band by family, with second marriages beside earlier ones and scenes in the order of their telling.",
    { chart: "genealogy", cartouche: [700, 55], subtitle: "Who will remember Gavilar?",
      houses: [{ id: "kholin", name: "Kholin", color: green }, { id: "davar", name: "Davar", color: copper },
        { id: "rira", name: "Rira", color: "#96733f" }, { id: "sadeas", name: "Sadeas", color: "#604375" },
        { id: "hearth", name: "Hearthstone", color: "#355f84" }, { id: "listeners", name: "Listeners", color: "#92533e" }],
      bands: stripes, nodes, unions, edges, vignettes }, { places: { regions: regions(stripes) } }, routes);
}

// The section follows the three approaches independently. Separate frames
// show the earlier ports and points aboard ship without assigning distances.
function descent() {
  const sea = 354;
  const rock = K.rough([[480,690],[549,650],[580,487],[669,343],[736,312],[782,237],[897,242],[992,142],[1180,168],[1399,135]], {seed:18, amp:12, closed:false});
  const seaBed = K.rough([[0,811],[265,825],[478,807],[611,793],[720,804],[881,689]], {seed:21, amp:7, closed:false});
  const mural = [1144, 636];
  const point = (radius, angle) => [mural[0] + radius * Math.cos(K.rad(angle)), mural[1] + radius * Math.sin(K.rad(angle))];
  const sun = K.group(circle(...mural, 114, "#ad6644", "interior"), K.times(32, i => {
    const a = 360 * i / 32;
    return K.shape([point(72, a - 5), point(i % 2 ? 91 : 106, a), point(72, a + 5)], "metal", gold);
  }), K.times(4, i => K.times(4, part => {
    const first = 90 * i - 8 + 21 * part;
    return K.shape([...K.arc(...mural, 68, 68, first, first + 19, 5), point(part % 2 ? 19 : 12, first + 10)], "interior", "#f9d881");
  })));
  const water = K.smooth([[0,sea],[318,sea+3],[467,sea-4],[655,sea],[613,455],[585,598],[578,671],[684,679],[782,633],[846,639],[870,697]], 11);
  const arch = (x,y,w,h) => [K.arch(x-6,y-h-6,w+12,h+10,{style:"vault",tint:"#684834"}),K.arch(x,y-h,w,h,{style:"vault",tint:paper})];
  const actor = (x,y,tint,pose="stand",flip=false,scale=3.2) => F.person(x,y,{tint,pose,scale,flip});
  const path = [[327,314],[361,402],[464,469],[488,607],[534,712],[656,737],[752,708],[827,650]];
  const diver = (x,y,angle,tint) => K.place(actor(0,0,tint,"reach"),x,y,{turn:angle});
  // An exploded view of the shipboard scenes. The chair and the bench
  // share ruby red with the greaves below the segmented sun.
  const ruby = (x,y) => circle(x,y,4,"#ae3331");
  const chair = (x,y) => [block(x-15,y-14,34,6,stone),block(x-16,y-39,6,25,stone),ruby(x-12,y-6),ruby(x+13,y-6)];
  const scene = K.group(
    block(0,0,1400,960,"#cedfdc"),
    K.cloud(362,161,159,22), K.cloud(620,93,151,22),
    K.ground(rock,960,{tint:"#b98e6d"}), K.strata(rock,960,[26,85,190,285],{tints:["#ad8166","#916d56","#815e49","#644638"]}),
    K.shape([...water,...seaBed.reverse()],"water","#77a4a6"),
    F.ship(205,sea,{scale:2.24,canvas:paper}), F.boat(502,sea,{crew:4,scale:2.2}),
    actor(309,311,copper,"reach",false,2.2),actor(329,311,green,"sit",false,2.1),
    K.place(actor(0,0,ink,"reach"),862,116,{turn:70}),
    K.skyline(775,224,178,{low:14,high:59,step:[15,31]}),
    K.wall(1037,139,272,62,{tint:"#a7896d"}), K.arcade(1047,125,251,75,5,{open:ink}),
    K.times(4,i=>F.rock(1070+i*60,201,{scale:1.7,seed:i+8})),
    block(970,202,103,143,paper), K.stairs(970,345,103,143,18,{flip:true}),
    ...arch(1060,346,262,111), K.column(1112,258,17,88),K.column(1268,258,17,88),
    K.shape(K.ring(1188,332,67,10,36),"metal",gold),
    actor(1173,332,green,"point"),actor(1212,332,ink,"stand",true),
    K.times(3,i=>F.rock(762+35*i,311-i*11,{seed:13+i,scale:1.7})),
    // Water, guides and swimmers, then the natural pocket and cut corridor.
    K.shape(K.ribbon(K.smooth(path,8),5,8),"interior","#e1efce"),
    diver(443,474,145,copper), diver(475,445,138,green),
    K.times(5,i=>{const x=534+i*32,y=675+16*Math.sin(i);return K.shape([[x,y],[x-17,y-9],[x-11,y],[x-17,y+6]],"glass",gold);}),
    F.cave(788,640,{w:218,h:141,seed:11}), block(853,567,147,73,"#ebcf9c"),
    actor(813,640,copper,"kneel"),actor(849,640,green,"sit"),
    K.times(3,i=>[K.window(878+i*34,572,28,52,{tint:stone,bars:false}),actor(891+i*34,620,paper,"reach",false,1.6)]),
    block(953,618,36,5,stone),ruby(959,629),ruby(982,629),
    ...arch(971,813,398,341),sun,
    K.door(1303,714,48,99,{open:true}),F.table(1171,813,{w:19,scale:2.9}),
    actor(1133,813,green,"sit",false,3.8),actor(1218,813,ink,"sit",true,3.8),
    actor(1027,813,copper,"stand",false,4.4),ruby(1020,797),ruby(1032,799),
    K.times(8,i=>{const x=1251+(i%4)*13,y=806-Math.floor(i/4)*16;return [block(x,y-9,12,12,stone),circle(x+6,y-3,3,gold)];}),
    // Three compartments show successive uses of the same ship.
    block(25,426,325,349,"#8a684e","brick"),
    K.times(3,i=>[block(35,436+i*111,305,101,paper),K.window(49,449+i*111,35,61,{tint:"#96b3b3"})]),
    F.table(166,537,{w:22,scale:3.2,laid:"papers"}),actor(118,537,green,"sit"),
    actor(208,537,ink,"point",true),F.shelf(298,537,{w:21,rows:3,h:23,scale:3}),
    F.barrel(110,648,{scale:3.3}),F.barrel(154,648,{scale:3.1}),actor(199,648,copper,"reach",true),
    actor(254,648,green,"sit"),chair(251,648),actor(307,648,ink,"walk",true),
    F.bed(145,759,{scale:2.8}),actor(206,759,ink,"stand"),actor(253,759,green,"sit",true),
    K.door(282,686,42,73,{open:true}),actor(306,759,copper,"stand"),
    block(29,837,1341,94,"#f1e1be"),K.times(4,i=>K.line([[261+248*i,846],[261+248*i,921]],1.4)),
    F.ship(135,916,{scale:.63,sails:false}),actor(152,893,ink,"stand",false,1.4),
    F.table(385,914,{w:29,scale:2.5,laid:"papers"}),actor(333,914,green,"sit"),actor(437,914,copper,"stand",true),
    F.barrel(564,916,{scale:3}),F.sack(596,916,{scale:3}),actor(642,916,green,"sit"),actor(692,916,ink,"reach",true),
    F.fire(853,916,{scale:2.8}),actor(900,916,green,"sit"),chair(899,916),actor(941,916,ink,"kneel",true),
    K.cloud(12,113,239,42,"#647081"),
    K.times(17,i=>K.line([[44+i*11,121],[19+i*11,163+11*Math.sin(i)]],1.4,"cable")),
    // The greatshell's beak, articulated carapace and reaching arms.
    K.times(12,i=>{
      const t=i/11, x=544+74*t;
      const arms=K.smooth([[x-19,412],[x,398+21*t],[x+29,384-46*t],[x+38,364-45*t],[x+65,370-51*t]],4);
      return K.shape(K.ribbon(arms,7,1.4),"roof",i%2?"#935e48":"#764135");
    }),
    K.times(8,i=>K.shape(K.turned(K.ring(465+i*14,404+17*Math.sin(i*.64),12,19+7*Math.sin(i*.5),20),-19,465+i*14,404+17*Math.sin(i*.64)),"roof",i%2?"#804536":"#a86845")),
    K.shape([[566,373],[591,365],[578,382],[592,388],[565,397]],"roof",ink),
    circle(556,381,5,gold),circle(557,380,2,ink),
    F.person(705,335,{scale:3.4,flip:true,pose:"hold",hold:"sword",tint:ink}),
    actor(253,537,copper,"stand",true), F.table(264,536,{scale:2.3,w:15,laid:"papers"}),
    F.person(87,648,{scale:3.3,pose:"bow",tint:ink}),F.person(98,758,{scale:2.8,pose:"kneel",tint:copper}),
    K.times(4,i=>circle(161+12*i,513,4,i%2?copper:gold)),
    K.times(2,i=>[K.shape(K.ring(1272+i*27,622,16,18),"masonry","#bf9f77"),
      K.shape(K.ring(1267+i*27,616,6,7),"interior",ink),K.line([[1268+i*27,629],[1273+i*27,631],[1279+i*27,626]])]),
    K.shape([[1288,597],[1267,579],[1271,598],[1286,605],[1301,604],[1319,585],[1294,592]],"interior","#875681"),
    K.shape(K.ring(1286,600,11,6),"roof","#693d50"),circle(1275,596,5,ink),
    F.person(1064,813,{scale:3.5,pose:"reach",tint:ink}),
    F.person(1092,813,{scale:3.4,pose:"stand",tint:"#764135"}),
    K.times(5,i=>F.rock(788+i*42,242-i*3,{seed:4+i,scale:2.4})),
    K.times(3,i=>F.person(806+i*34,217,{scale:2.8,pose:"walk",hold:"spear",tint:i%2?ink:copper})),
    K.times(3,i=>F.person(987+i*22,227+i*33,{scale:2.6,pose:"walk",hold:"lantern",tint:i%2?green:ink})),
    K.times(3,i=>F.person(1109+i*55,197,{scale:2.6,pose:"bow",tint:i%2?green:ink})),
    K.times(2,i=>F.person(552+i*164,916,{scale:2.5,pose:"walk",hold:"bundle",tint:ink,flip:!!i})),
    F.person(816,916,{scale:2.9,pose:"stand",tint:copper}),
    F.person(1080,916,{scale:2.7,pose:"stand",hold:"spear",tint:green}),
    F.rock(1166,916,{scale:3.4}),actor(1131,916,ink,"sit"),actor(1210,916,copper,"stand"));
  const places = { settlements: {
    Wandersail:pin(327,314,73,-100,true), "Deep water":pin(470,521,37), "Submerged tunnel":pin(656,737,40,0,true),
    Cavern:pin(827,640,-49,-46), "Mural chamber":pin(1139,778,47,0,true),
    "Painted passage":pin(932,626,42,-15), "Skull gallery":pin(1323,744,-54,-16),
    "Quarterdeck":pin(217,525,-66,-24), "Port rail":pin(217,636,-65,-24), Cabin:pin(217,747,-65,-24),
    "Storm ring":pin(58,305,-94,16), Boats:pin(502,350,-60), Beach:pin(702,328,52),
    "Akinah sky":pin(862,112,44), "Upper gate":pin(1166,188,-92), "Gate stair":pin(1011,273,0,-101), "Buried gate":pin(1187,334,-76),
    Rigging:pin(158,882,-17,36), "First Dreams":pin(104,914,-48,-2), "Thaylen City":pin(339,910,-44,-4),
    Urithiru:pin(432,910,-44,9), Hexi:pin(633,912,-45), Cove:pin(885,912,-45), Aimia:pin(1168,912,-45),
  }, titles:{
    "Akinah":label(828,58,23), "Cord and Rysn":label(461,620,17), "A sun in fragments":label(1150,510,17),
    "Chiri-Chiri":label(1296,659,14), "The tower’s question":label(1168,398,20),
    "Which gate survives?":label(1168,430,17), "On board":label(178,414,17),
  }, details:{ "Rysn at the table · PT168":{at:[1133,771],offset:[-60,-37],minZoom:2} } };
  const trails = [
    route(cavern,"descent","Cord and Rysn","Chapters 15–19 and epilogue · The water leads to a pool. What Rysn takes away from the mural can travel without its painted surface.",
      [["Wandersail","ship"],["Submerged tunnel","tunnel"],["Cavern","room"],["Mural chamber","trade"],["Wandersail","depart"]]),
    trail(cavern,"owner","The shipowner","Chapters 1–10 · Rysn needs authority to commit the ship to the voyage and the trust of sailors frightened by a sequence of omens.","tradebook envoy drlwan prank worms hexi carcass prayers glide signal"),
    trail(cavern,"chair","Rushu’s invention","Chapters 2–16 · The need for a better chair follows Rysn from the tower to sea. An experiment ashore will even help her underground.","commission chair reed anchor glide oars ship room bench greaves"),
    trail(cavern,"commission","Two missing crews?","Prologue to chapter 19 · Evidence and proposed deceptions. Yalb investigates the first loss. Rysn has to prevent the next.","watch empty log sow scatter signal island swarm plan"),
    trail(cavern,"larkin","Chiri-Chiri","Chapters 1–19 and epilogue · The Reshi diagnosis sends Rysn after a cure. The larkin vanishes underwater and reappears at the skulls.","ailing test dive skull growth nest"),
    trail(cavern,"gate","The island search","Chapters 9–15 · Rushu and Lopen have to look below ground before the appearance of destruction will satisfy them.","brief still boat shells survey dummy steps truegate rush"),
    trail(cavern,"cousins","The two Windrunners","Chapters 3–19 and epilogue · Lopen saves a sailor and his cousin. Huio saves Lopen. Only the return aboard brings Lopen’s own Blade.","orders crawl puzzle turlm boat tow shoreleave third"),
    trail(cavern,"cord","Cord and the armour","Chapters 9–19 and epilogue · Follow Cord from her account of the guardians to a new responsibility on the other side of the cabin door.","promise stay guide room bench devices guarded"),
  ];
  const passages = [step("Wandersail","Submerged tunnel",path.slice(1,5),"sea"),
    step("Submerged tunnel","Cavern",[[752,708]],"sea"),step("Cavern","Mural chamber",[[898,639],[975,639],[1012,784]]),
    step("Cavern","Painted passage",[[879,636]]),step("Painted passage","Mural chamber",[[974,636],[1018,788]]),
    step("Port rail","Wandersail",[[354,630],[354,341]]),step("Boats","Beach",[[575,353],[649,354]],"sea"),
    step("Beach","Boats",[[649,354],[575,353]],"sea"),step("Beach","Akinah sky",[[735,170]],"air"),
    step("Akinah sky","Upper gate",[[1014,82]],"air"),step("Upper gate","Gate stair",[[1062,196],[1010,212]]),
    step("Gate stair","Buried gate",[[1070,343]]),step("Deep water","Cavern",path.slice(3,7),"sea"),
    cut("Port rail","Skull gallery","The larkin disappears beneath the rocks. Her exact path to the skulls remains unknown.")];
  connect(trails, passages, "The expedition changes scene. The shore strip and shipboard rooms are separate enlargements.");
  passages.push(cut("Mural chamber","Wandersail","The epilogue finds Rysn aboard the departing ship. The return path is left open."));
  return cavern.sheet("", "Beneath Akinah",
    "Above the water, the landing party descends below a ruined Oathgate. Below the water, a light line follows Cord and Rysn to an air pocket and the corridor beyond. The chambers are separate. The shipboard scenes at left and earlier stops below change scale. The cuts, costumes, sun and spacing are illustrative. No depth or route home can be read from them.",
    { chart:"elevation", horizon:sea, allEstimated:true, cartouche:[482,78],scale:{label:"Two descents · chapters 15–19"} },
    {scene,places,passages},{[rysn]:trails});
}
function connect(trails, passages, reason) {
  for (const route of trails) for (const [i,to] of route.stops.entries()) {
    const from = route.stops[i-1];
    if (!i || passages.some(p=>p.from===from && p.to===to) || from==="Mural chamber" && to==="Wandersail") continue;
    passages.push(cut(from,to,reason));
  }
}

// Lift's view in chapter 2 supports a hill, one central mound and a loose
// spiral of cuts separated by fields. The arm count and widths are illustrative.
// Sample each cut from the mound outwards, so an inward offset follows its bank.
function yeddawPlan(centre) {
  const at = (arm, i, inset = 0) => {
    const t = i / 32;
    const angle = K.rad(-70 + 60 * arm + (1 - t) * 180 + 3 * Math.sin(arm + 6 * t));
    const r = .23 + .77 * t - inset;
    return [centre[0] + 435 * r * Math.cos(angle), centre[1] + 277 * r * Math.sin(angle)].map(K.round);
  };
  const cuts = K.times(6, arm => K.times(33, i => at(arm, i)));
  const fields = cuts.map((_, arm) => K.times(6, j => {
    const row = inset => K.times(5, i => at(arm, 9 + 4 * j + i * .87, inset));
    const soil = ["#b6b67c", "#e3bb70", "#95ad83", "#d4c78e"][(j + arm) % 4];
    return [
      K.shape([...row(.077), ...row(.175).reverse()], "interior", soil, j % 2 ? "diagonal" : "horizontal"),
      K.line(row(.111), .55), K.line(row(.143), .55),
    ];
  }));
  const trenches = cuts.map((p, arm) => [
    K.shape(K.ribbon(p, 20, 34), "cutaway", "#805342"),
    K.shape(K.ribbon(K.offset(p, 3), 12, 22), "interior", "#e7c89a"),
    // Exposed rock faces on the shaded side of each cut.
    K.times(8, j => {
      const i = j * 4, edge = p.slice(i, i + 5);
      return K.shape([...K.offset(edge, -10 - 7 * i / 32), ...K.offset(edge, -3 - 5 * i / 32).reverse()],
        "foundation", (j + arm) % 2 ? "#966451" : "#b17b5b", "diagonal");
    }),
  ]);
  return { scene: K.group(fields, trenches), toHouse: cuts[0].slice(20).reverse() };
}

function yeddawView() {
  const M = require("../kit/map");
  const rounded = a => a.map(p => p.map(K.round));
  const centre = [490, 595], hill = [382, 230];
  const { scene: city, toHouse } = yeddawPlan(centre);
  const wood = K.rough([[55, 172], [111, 128], [197, 142], [288, 201], [245, 296], [142, 333], [66, 306]], { seed: 8 });
  const approach = [[101, 88], [155, 154], [163, 209], [234, 240], hill];
  const toGate = [hill, [458, 249], [554, 294], toHouse[0]];
  const road = points => ({ points, kind: "avenue", minZoom: 1 });
  const land = {
    coast: [], forests: [rounded(M.wood(wood, [[163, 209, 28, 28]]))],
    hills: [
      [[298, 241], [339, 224], hill, [422, 217], [471, 234]],
      [[430, 607], [461, 599], centre, [519, 597], [552, 609]],
    ],
    roads: [approach, toGate, toHouse].map(road),
  };
  const contours = ([x, y], w, h) => K.times(3, i => {
    const p = K.ring(x + 4 * i, y + 3 * i, w - 13 * i, h - 9 * i, 30);
    return K.line([...p, p[0]], .9, "guide");
  });
  const grove = [[96, 186], [130, 168], [187, 158], [219, 179], [251, 201],
    [82, 222], [115, 236], [101, 269], [142, 293], [184, 292], [215, 269]].map(([x, y], i) =>
    K.group(
      K.shape(K.rough(K.ring(x, y, 20, 17, 8), { seed: i + 3, levels: 1, amp: 4 }), "interior", i % 2 ? "#99ad7e" : "#879970"),
      K.line([[x - 9, y - 6], [x, y + 4], [x + 11, y - 3]], 1),
      K.line([[x, y + 10], [x, y + 4], [x + 3, y - 11]], 1)));
  const roof = [1181, 388], lane = [1025, 668];
  const clouds = K.times(3, i => {
    const x = 995 + 70 * i, y = [204, 167, 204][i];
    const front = [[0, 0], [9, -25], [37, -33], [62, -60], [99, -61], [129, -32], [168, -39], [188, -29], [195, 0]];
    return K.shape(K.smooth(front.map(([u, v]) => [x + u, y + v]), 11), "roof", i === 1 ? "#53495e" : "#796779");
  });
  const meeting = [
    // Paper behind both sections keeps the survey and its relief on the left.
    block(973, 37, 392, 674, "#eee1c6"), block(973, 726, 392, 198, "#f5e7c6"),
    block(982, 94, 374, 294, "#d3d1cb"), clouds,
    K.times(17, i => K.line([[1021 + i * 20, 214], [999 + i * 20, 244 + i % 3 * 13]], 1.4, "cable")),
    block(1046, 388, 292, 268, stone, "brick"), block(1061, 405, 262, 223, paper),
    block(1061,516,262,7,stone),K.stairs(1061,515,55,53,7,{tint:stone}),
    K.stairs(1262,460,61,54,8,{tint:stone}),F.bed(1214,511,{scale:1.7}),
    F.bed(1214,488,{scale:1.7}),F.shelf(1148,510,{w:17,h:24,scale:1.8}),block(1288,384,32,6,copper),
    K.door(1079, 523, 63, 105, { open: true }), K.window(1240, 532, 46, 42),
    K.shape([[1079, 628], [1079, 552], [1086, 581], [1094, 574], [1091, 606], [1102, 596], [1105, 628]], "foundation", "#976348"),
    K.stairs(991, 671, 88, 43, 5, { tint: stone }),
    F.table(1235, 628, { scale: 3.6, w: 29 }), K.times(4, i => block(1222, 595 - 4 * i, 27, 4, gold)),
    F.person(1180, 628, { scale: 3.6, pose: "reach", tint: copper, dress: "gown" }),
    F.person(1302, 628, { scale: 2.7, pose: "stand", tint: ink, flip: true }),
    K.line([[1037, roof[1]], [1347, roof[1]]], 4),
    F.person(1128, roof[1], { scale: 3.8, pose: "point", tint: green }),
    F.person(1237, roof[1], { scale: 5, pose: "kneel", tint: ink, flip: true }),
    K.line([[999, 83], [1339, 83]], 1.4),
    K.line([[999, 768], [1339, 768]], 1.4),
    K.arch(1025, 781, 288, 95, { style: "vault", tint: stone }),
    K.arch(1046, 793, 246, 83, { style: "vault", tint: paper }),
    F.crowd(1199, 873, { scale: 2.1, w: 72, rows: 2 }), F.person(1102, 873, { scale: 3.1, pose: "reach", tint: green }),
  ];
  const arrow = (p, tint) => K.shape(K.arrow(p, { tail: 5, neck: 7, head: 17, length: 16 }), "roof", tint);
  const house = toHouse.at(-1);
  const scene = K.group(grove, contours(hill, 95, 52), contours(centre, 84, 49), city,
    K.shape(K.ring(193,491,36,23,26),"water","#789d9c"), block(153,487,80,9,stone),
    K.arch(454,544,74,32,{tint:paper}),K.arcade(456,552,70,25,5,{open:ink}),
    K.times(4,i=>[block(817+18*i,550,15,8,paper),K.line([[818+18*i,564],[818+18*i,553],[831+18*i,553],[831+18*i,564]])]),
    K.times(3,i=>K.line(K.arc(787,704,17+i*8,10+i*5,15,164),1.5)),
    arrow(approach, copper), arrow(toGate, copper),
    // The two arrows share a cut. Leave a light margin between each and the rock face.
    K.shape(K.ribbon(toHouse, 32, 30), "interior", "#fff1cd"),
    arrow(K.offset(toHouse, 6), "#a73c24"), arrow(K.offset(toHouse, -6).reverse(), green),
    K.line([[957, 37], [957, 924]], 2), meeting,
    K.line([[house[0] + 12, house[1]], [956, house[1]], [1042, 613]], 1.8, "guide"));
  const settlements = {
    Azimir: pin(...approach[0], -24), "Wooded path": pin(...approach[2], 29),
    Hilltop: pin(...hill, -29), "Yeddaw gate": pin(...toHouse[0], -28, 0, true),
    "Tashikk plain": pin(92,153,-27,-3), "Fallen tree": pin(236,185,-25),
    "Grain cart": pin(724,319,0,69), "Guard post": pin(688,366,1,72), "Gate ramp": pin(782,425,0,64),
    "Shanties": pin(858,536,-26), "Slot street": pin(775,511,16,-65), Ovens:pin(881,606,23),
    "Hauka’s rooms":pin(635,442,16,-54), "Upper fields":pin(451,370,-27),
    "Market":pin(291,438,-26), "Cistern":pin(193,491,-23), "Skybreaker house":pin(126,550,24,20),
    "Meal tray":pin(192,626,24), "Diamond hall":pin(191,691,23),
    "Amphitheatre":pin(786,727,24), "Garden":pin(387,796,24), "Grand Indicium":pin(491,562,-23),
    "Spanreed room":pin(402,648,28), "Archive":pin(557,645,24), "Indicium steps":pin(648,731,24),
    "Kitchen":pin(1260,604,18), Bunks:pin(1241,509,-28), Bedroom:pin(1128,494,20),
    Stair:pin(1090,458,-17), Trapdoor:pin(1303,395,20),
    Orphanage: pin(...house, 33, 0, true), Alley: pin(...lane, 26), Roof: pin(...roof, -80),
  };
  const places = { settlements, titles: {
    "Northern Tashikk": label(405, 111, 23, "region"), "Yeddaw": label(...centre, 26, "region"),
    "Fields between trenches": label(489, 903, 20), "The orphanage": label(1169, 72, 23),
    "The Everstorm": label(1178, 282, 18), "The Stump heals Mik": label(1192, 429, 16),
    "Lift heals the Stump": label(1192, 687, 18), "Lift heals the refugees": label(1169, 908, 19),
    "Back at the gate": label(1169, 757, 20),
  }, details: { "The central mound": { at: [490, 615], offset: [0, 21], minZoom: 2 } } };
  const passages = [
    step("Azimir", "Wooded path", [approach[1]]), step("Wooded path", "Hilltop", [approach[3]]),
    step("Hilltop", "Yeddaw gate", toGate.slice(1, -1)), step("Yeddaw gate", "Orphanage", toHouse.slice(1, -1)),
    cut("Orphanage", "Alley", "The story revisits the orphanage in chapter 17. The drawing changes from city to house as Lift steps into the alley."),
    cut("Alley", "Orphanage", "Chapter 18 brings Lift back inside the same house. The view returns to the city plan."),
    cut("Orphanage", "Roof", "Chapter 19 moves from the orphanage to the enlarged roof. Lift and then Darkness go up."),
    cut("Roof", "Orphanage", "Lift comes down to heal the Stump. The plan resumes at the same orphanage."),
    step("Orphanage", "Yeddaw gate", toHouse.slice(1, -1).reverse()),
    step("Yeddaw gate", "Grain cart", [[661,299]]),
    step("Grain cart", "Guard post", [[699,334]]),
    step("Guard post", "Grain cart", [[705,344]]),
    step("Grain cart", "Gate ramp", [[742,352],[771,399]]),
    step("Gate ramp", "Shanties", [[811,451],[831,500]]),
    step("Shanties", "Slot street", [[820,523]]),
    step("Slot street", "Shanties", [[820,523]]),
    step("Tashikk plain", "Fallen tree", [[144,159],[195,175]]),
    step("Fallen tree", "Wooded path", [[247,211]]),
    step("Shanties", "Ovens", [[877,569]]),
    step("Slot street", "Gate ramp", [[760,475]]),
    step("Gate ramp", "Hauka’s rooms", [[731,414],[688,428]]),
    step("Hauka’s rooms", "Upper fields", [[611,401],[526,386]]),
    step("Upper fields", "Hauka’s rooms", [[526,386],[611,401]]),
    step("Market", "Cistern", [[241,466]]),
    step("Cistern", "Skybreaker house", [[158,511]]),
    step("Skybreaker house", "Meal tray", [[143,580]]),
    step("Meal tray", "Diamond hall", [[182,650]]),
    step("Upper fields", "Grand Indicium", [[474,427],[472,489]]),
    step("Grand Indicium", "Spanreed room", [[423,601]]),
    step("Spanreed room", "Grand Indicium", [[423,601]]),
    step("Grand Indicium", "Archive", [[541,580]]),
    step("Archive", "Spanreed room", [[476,659]]),
    step("Spanreed room", "Archive", [[476,659]]),
    step("Archive", "Indicium steps", [[588,688]]),
    step("Kitchen", "Bunks", [[1281,579],[1282,529]]),
    step("Bunks", "Bedroom", [[1185,514]]),
    step("Bedroom", "Stair", [[1116,462]]),
    step("Stair", "Trapdoor", [[1105,413],[1204,388]]),
    step("Trapdoor", "Roof", [[1317,347]]),
  ];
  const routes = [
    route(streets,"lift","Lift","Chapters 1–20 · From the palace to the queue, through three visits to the house and back to the waiting families. The arrows follow the outward and homeward passages.",
      [["Azimir","leave"],["Wooded path","trees"],["Hilltop","trenches"],["Yeddaw gate","guard"],["Orphanage","children"],
        ["Alley","alley"],["Orphanage","chase"],["Roof","roof"],["Orphanage","heal"],["Yeddaw gate","refugees"]]),
    trail(streets,"grain","Hauka’s checkpoint","Chapters 2–4 · Above the slots a disputed wagon, a window and a fall. Below them a rapidly diminishing load of grain and one stolen logbook.","watchtowers papers grain window spill grip stilts book run"),
    trail(streets,"food","Finding a meal","Chapters 1–6 · A consuming need for food takes Lift to the ovens and then to an establishment with two very different entrances.","rock fall trees guard tarp ovens theatre children bargain"),
    trail(streets,"captain","The captain’s window","Chapters 7–8 · Lift uses the ramp, the wall and the fields to find Darkness. She has to drop back into the slot to keep up with him.","scheme ramp tail beds question bridges boxes tiqqa"),
    trail(streets,"lunch","Darkness’s lunch","Chapters 8–10 · After the market, follow Lift across the cistern bridge, through the shutters and to the room where two prospective Skybreakers take orders.","late rim foliage tray offender escape play"),
    trail(streets,"paper","The Grand Indicium","Chapters 10–16 · Lift trades a street search for a search of the records. Going through the front door in borrowed finery is only the first step.","philosopher records ascent centre rack storm detour team listen landing"),
    trail(streets,"race","A race against flight","Chapters 16–19 · The reported Lightweaver draws two apprentices one way and Lift another. The deaths in the alley send her back toward the house.","sky sprint shelter dead chase kitchen bunks knife hurt trap rod"),
    trail(streets,"listening","Whom Lift hears","Chapters 8–20 · Trace the people Lift has reason to remember, including the man who tried to kill her. The last act of healing happens outside the house.","tiqqa white speak breakfast tip mik alley roof heal recognition captain refugees plain"),
  ];
  connect(routes,passages,"These scenes are separated in the account. Positions within the cuts and the enlarged orphanage are schematic.");

  return streets.sheet("", "Lift in Yeddaw",
    "Lift looks north toward Azir, then down from a hill at Yeddaw. Fields lie between trenches that spiral toward a single mound. The pattern, length of the approach, gate and house are schematic. The enlarged section at right combines moments from different visits. Follow the arrows from the gate to the orphanage and back. Lift talks of pancakes on her way in and heals refugees as she leaves.",
    { chart: "land", survey: true, allEstimated: true, climate: "none", cartouche: [758, 90], symbolScale: .7, scale: { label: "City and house · schematic" } },
    { land, scene, places, passages }, { [lift]: routes });
}

function testimony() {
  const spec = [];
  const draw = (...marks) => spec.push(...marks);
  const title = (text, x, y, size, style = "label", tint = "ink") => ({ mark: "text", at: [x, y], text, style, size, tint });
  const shape = (points, tint, fill = tint) => ({ mark: "shape", points: [...points, points[0]].map(p => p.map(K.round)), fill, tint, weight: 2 });
  const evidence = (id, name, key) => {
    const { books, refs, locator, note } = find(palace, key);
    return { id, name, books, refs, locator, note };
  };
  const card = (id, heading, line, key, cx, cy, w, tint, type = "box") => ({
    mark: "card", ...evidence(id, heading, key), title: heading, text: line, shape: type,
    tint, size: 23, box: [cx - w / 2, cy - 34, w, 68],
  });
  const tie = (id, from, to, name, key, tint, line = "solid", weight = 3) => ({
    mark: "link", ...evidence(id, name, key), from, to, tint, line, weight, arrow: "end",
  });
  // Each Blade is one silhouette. Two late additions have a second colour
  // and a wider guard, so the difference also survives monochrome printing.
  draw(title("Stone ring", 255, 74, 19, "heading"), title("Palace statues", 1145, 74, 19, "heading"));
  for (let i = 0; i < 9; i++) {
    const guard = i < 7 ? 21 : 29;
    const outline = [[0, -41], [8, -25], [7, 11], [guard, 11], [guard, 18], [4, 17], [4, 30],
      [8, 34], [0, 41], [-8, 34], [-4, 30], [-4, 17], [-guard, 18], [-guard, 11], [-7, 11], [-8, -25]];
    const sword = K.turned(outline.map(([x, y]) => [x + 255, y + 125]), i * 40, 255, 232);
    draw(shape(sword, i < 7 ? "blue" : "red"));
    const x = 949 + i * 49;
    draw(shape([[x - 19, 275], [x - 19, 263], [x - 14, 263], [x - 8, 210], [x - 17, 195], [x, 188],
      [x + 17, 195], [x + 8, 210], [x + 14, 263], [x + 19, 263], [x + 19, 275]], "teal"),
    shape(K.ring(x, 173, 13), "teal"));
  }
  draw(title("7 + 2", 255, 243, 37), card("blades", "Taln’s Blade is absent", "Kalak and Jezrien leave the last two.", "taln", 255, 430, 354, "blue"),
    title("Szeth counts nine", 1145, 332, 26, "caption"),
    card("statues", "Shalash is missing", "Her place in the row is unknown.", "shalash", 1145, 430, 354, "teal"),
    title("Jasnah in Shadesmar", 700, 230, 18, "heading"),
    card("bead", "The palace bead", "A floor to keep her afloat", "floor", 700, 292, 312, "gold", "round"),
    card("statue", "A second bead", "A likeness of Talenelat’Elin", "image", 700, 430, 312, "gold", "round"),
    tie("second", "bead", "statue", "Two different shapes", "image", "gold"),
    { mark: "rule", points: [[50, 499], [700, 499], [1350, 499]], weight: 1 },
    title("What Gavilar tells Eshonai", 352, 548, 16, "heading"),
    title("What Navani can arrange", 1050, 548, 16, "heading"),
    card("threat", "The old gods", "A common threat to unite his people", "gods", 181, 612, 260, "red"),
    card("council", "The Five vote", "Eshonai votes with them, then weeps.", "vote", 524, 612, 272, "red"),
    tie("carries", "threat", "council", "Eshonai carries the news", "report", "red"),
    card("ballroom", "The upper ballroom", "Navani’s plan for drums and table", "plan", 877, 612, 272, "violet", "plain"),
    card("study", "Her own study", "Three men keep their secret.", "meeting", 1219, 612, 260, "violet"),
    title("The courtyard", 700, 705, 18, "heading"),
    card("hand", "Szeth takes the sphere", "The message is for Dalinar.", "hand", 234, 817, 304, "teal"),
    card("refusal", "The Stormfather", "He refuses Gavilar’s appeal.", "appeal", 1166, 817, 304, "violet"),
    { mark: "dot", ...evidence("sphere", "One sphere", "appeal"), at: [700, 817], r: 76, tint: "violet", shape: "circle",
      refs: palace.refs([szeth, gavilar]), books: [kings, wind], locator: "The Way of Kings and Wind and Truth · Prologues, after the fall" },
    title("The hand", 503, 786, 21, "caption", "teal"), title("The plea", 897, 786, 21, "caption", "violet"),
    tie("custody", "sphere", "hand", "Who takes the sphere?", "hand", "teal", "solid", 6),
    tie("listener", "sphere", "refusal", "Whom does Gavilar ask?", "appeal", "violet", "dotted", 3));
  const selected = unique(spec.flatMap(m => m.refs || []));
  const board = palace.sheet("-accounts", "Two kinds of absence",
    "At the ring, seven Blades become nine. In the palace, the missing statue represents a different Herald. Jasnah shapes a third likeness. Below, compare whom Gavilar tells, whom he excludes, and the two responses as he dies. The solid stroke follows the sphere and the dotted stroke follows his appeal. The shapes give counts alone, without assigning positions.",
    { chart: "diagram", archetype: "board", cartouche: [700, 107], subtitle: "Five prologues and one dying king", spec });
  board.sources = selected.map(n => board.geography.sources[n]);
  board.geography.sources = board.sources;
  for (const book of board.books) book.sources = board.sources;
  for (const m of spec) if (m.refs) m.refs = m.refs.map(n => selected.indexOf(n));
  return board;
}
if (require.main === module) generate([palaceView(), treatyTime(), kin(), testimony(), yeddawView(), liftTime(), descent(), rysnTime()]);
