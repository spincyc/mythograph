// node tools/generators/seveneves.js [data/seveneves[-VIEW]]
// The lunar fragments, the council and the encounters count different things.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { writeSheet, writeJSON } = require("../kit/write");
const { ring, arc, round } = require("../kit/shapes");
const { seveneves: plate } = require("../../data/plates/stephenson.json");

const title = "Seveneves", companion = "seveneves";
const web = prefix => plate.sources.find(([label]) => label.startsWith(prefix))[1];
const book = locator => "Neal Stephenson, Seveneves (2015) · " + locator;
const sources = [
  web("Part One"),
  web("Sydney Review"),
  book("Part Two, Endurance and Cleft · perigee burns, the Swarm’s return, council and Dinah’s ultimatum"),
  web("Necromancy Never Pays"),
  web("Cath Ennis"),
  web("Nic de Vera"),
  book("Part Three · the coastal pass, Einstein’s correction to Sonar Taxlaw’s list, her Three Deluges, the signal rock, battle above the cove and Cal’s portrait"),
  book("Part One, Scouts and Pioneers and Prospectors · Izzy’s expansion, the Crater Lake announcement and Probst’s departure"),
  book("Part Two, Day 700, White Sky and Hard Rain · Space Troll, Eight Ball, last messages and the X-37"),
  book("Part Two, Ymir · the L1 gate, New Caird expedition, White Arklet, Shipyard and Julia’s communiqué"),
  book("Part Three, Five Thousand Years Later · the glider, bolo and whip, arrival at the Q, Ariane’s questions"),
  book("Part Three · Doc on the Great Chain, tether elevator, Cradle bridge, the Great Game and the Seven’s meeting"),
  book("Part Three · Cayambe launch, Magdalena, the voyage of Ark Madiba, Antimer and Qayaq airfield"),
  book("Part Three · Einstein’s truck, Digger camp, Thor extraction, Donno’s parley and the arrival of Red"),
  book("Epilogue · Ark Darwin, the seventeen photographs and the conversation about a Nine"),
  book("Part One, Consolidation, Casting of Lots and Cloud Ark · Doob’s assignment, Bhutan and the first bolo"),
];
const provenance = "Beyond the author’s excerpt, scenes were checked against an unofficial English transcription of uncertain edition. Page numbers follow the quoted extracts.";
const council = "Part Two · Cleft · Council of the Seven Eves, pp. 548–549";
const opening = "Part One · The Age of the One Moon";
const radio = "Part One · The Seven Sisters";
const landfall = "Part Three · the steering wheel and the glider camp";
const haven = "Part Two · Endurance · Ivy enters the cleft";
const sonars = "Part Three · Donno and Sonar Taxlaw, pp. 757–767";
const beach = "Part Three · the Pacific crater cove";
const future = "Epilogue · Ty, Sonar and Einstein aboard Ark Darwin";
const councilNote = "Luisa takes part in the meeting. The council gets its name from the seven women who might bear children. All eight have survived.";
const proposal = "Ty imagines thirteen after first suggesting a Nine. Sonar points out that Bard would be the only Aïdan. Einstein wants the other four branches included. Ty invites his companions to stay at the Crow’s Nest.";
const red = "#ad4534", blue = "#376d93", teal = "#357666", gold = "#a2742f", violet = "#865e90";
const unique = a => [...new Set(a)];
const timelineLink = (label, event) => ({ label, hash: "#seveneves-timeline?event=" + event });
const boardLink = (label, item) => ({ label, hash: "#seveneves-council?item=" + item });

function write({ id, name, geography, note, limits, routes = [], anchors, ...rest }) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  // Keep only references used by this view, with matching indices in book and chart.
  const cited = [...routes, ...routes.flatMap(r => r.visits || []), ...geography.events || [],
    ...geography.links || [], ...geography.spec || []].filter(o => o.refs);
  const indices = unique(cited.flatMap(o => o.refs)).sort((a, b) => a - b);
  const local = indices.map(i => sources[i]);
  for (const o of cited) o.refs = unique(o.refs.map(i => indices.indexOf(i)));
  if (geography.chronology) geography.chronology.refs = local.map((_, i) => i);
  // Supply web links to the drawing kit and the full bibliography to the chart.
  geography.sources = local;
  const { spec } = writeSheet(dir, {
    id, name, title, companion, author: "Neal Stephenson", category: "Science fiction",
    preview: [0, 0, 1400, 960], sources: local.filter(s => s.startsWith("https://")), geography, note, ...rest,
    books: [{ title, sources: local, limits: limits + " " + provenance, routes }],
  });
  if (anchors) {
    // The kit first checks literal points. Preserve the shared anchors for the reader.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    const key = p => Object.keys(anchors).find(k => anchors[k] === p) || p;
    const anchored = value => {
      if (Array.isArray(value)) return key(value) === value ? value.map(anchored) : key(value);
      if (value && typeof value === "object")
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, anchored(v)]));
      return value;
    };
    writeJSON(path.join(dir, "geography.json"), anchored({ note, ...geography }));
    writeJSON(path.join(dir, "places.json"), anchored(rest.places));
    writeJSON(path.join(dir, "passages.json"), anchored(rest.passages));
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(size < plateLimit(world), id);
  console.log(id, size, plateLimit(world));
}

function sky() {
  // The upper field follows the two opposing transfers of ice and people.
  // The lower field opens up the ring, then follows the expedition on the surface.
  const a = { earth: [474, 284], lunar: [1151, 166], newEarth: [246, 726], iris: [476, 681] };
  const places = { settlements: {}, titles: {} };
  const keys = {};
  function dot(key, label, x, y, dx = 0, dy = -20, minZoom = 1) {
    keys[key] = label;
    a[key] = [x, y];
    places.settlements[label] = { at: a[key], offset: [dx, dy], major: minZoom === 1, minZoom };
  }
  a.brooks = [468, 185];
  places.details = { "Brooks Range": { at: a.brooks, offset: [-34, -11], minZoom: 1, kind: "landmark" } };
  dot("izzy", "Izzy", 606, 189, 0, -23);
  dot("work", "Amalthea", 592, 206, -11, 12, 2);
  dot("banana", "Banana", 626, 225, 8, 13, 2);
  dot("office", "Ivy’s office", 647, 205, 16, 1, 2);
  dot("path", "First burn", 708, 138);
  dot("far", "High ellipse", 857, 177);
  dot("kupol", "Last perigee", 728, 237, 0, 27);
  dot("join", "Reunion", 915, 286, 0, -20);
  dot("dust", "Cloud edge", 1046, 361, 0, 28);
  dot("cleft", "Cleft", 1225, 382, 0, 62);
  dot("assembly", "Equatorial orbit", 313, 246, -15, 28);
  dot("l1", "L1", 204, 142, 29, -1);
  dot("comet", "Grigg–Skjellerup", 99, 246, 34, 66);
  dot("catch", "Ymir", 174, 412, 0, 38);
  dot("skip", "Air graze", 360, 386, -13, 26);
  dot("right", "Apogee burn", 274, 478, 0, 24);
  dot("sync", "Capture", 496, 444, 0, 26);
  dot("shipyard", "Shipyard", 605, 371, 0, 24);
  dot("intercept", "Outer turn", 111, 363, -4, -21);
  dot("x37", "X-37", 566, 267, 6, 25, 1.5);
  dot("lamp", "Lamprey release", 612, 301, 12, 16, 1.8);
  dot("white", "White Arklet", 702, 319, 0, -19);
  dot("triad", "Arklet 37", 723, 433, 0, 27);
  dot("swarm", "Swarm", 873, 411, 1, 24);

  dot("wood", "Forest", 149, 669, -13, 30);
  dot("bolo", "Hanger", 86, 641, 18, -24);
  dot("release", "Bolo release", 159, 590, 0, -17, 1.5);
  dot("whip", "Whip station", 296, 560, 0, -21);
  dot("q", "Quarantine", 410, 623, -11, -23);
  dot("ramp", "On Ramp", 469, 592, 2, -14, 1.5);
  dot("grove", "Doc’s grove", 552, 640, 17, -19);
  dot("terminal", "Eye terminal", 556, 718, 23, 18, 1.5);
  dot("down", "Elevator", 512, 791, 19, 18);
  dot("cradle", "Cradle", 344, 850, 0, 26);
  dot("cayambe", "Cayambe", 491, 877, 0, 25);
  dot("mag", "Magdalena", 654, 846, 0, 27);
  dot("hawaii", "Mokupuku", 686, 730, 0, -22);
  dot("antimer", "Antimer", 774, 630, -12, -25);
  dot("qayaq", "Qayaq", 904, 600, 0, -22);
  dot("ash", "Ashwall", 1040, 577, 0, -21);
  dot("camp", "Glider camp", 1166, 614, 0, -21);
  dot("truck", "Truck site", 1300, 570, -9, -20);
  dot("thor", "Thor pickup", 1296, 666, 0, 24);
  dot("orbit", "High orbit", 1324, 769, 0, 25);
  dot("pass", "Coastal pass", 1038, 685, 1, 26);
  dot("meadow", "Relief flight", 928, 693, -14, -20, 1.5);
  dot("head", "Headland", 855, 769, -8, 28);
  dot("cove", "Crater cove", 992, 837, -5, 27);
  dot("islet", "Signal rock", 1121, 865, 0, 27);
  dot("darwin", "Ark Darwin", 1266, 858, 0, 28);
  dot("bog", "Bog", 1093, 761, -18, -16, 1.5);
  dot("overlook", "Overlook", 1175, 733, 0, -23);
  dot("wall", "Crater wall", 1149, 807, 13, -16, 1.5);

  const trips = [], passages = [];
  const lane = (keys, name, kind = "hyperlane", minZoom = 1) =>
    ({ points: keys.map(k => typeof k === "string" ? a[k] : k), name, kind, minZoom });
  const lanes = [lane(["brooks", "izzy"], "Rufus’s radio signal", "corridor")];
  function leg(from, to, via, mode = "starship", show = true) {
    const p = { from: keys[from], to: keys[to], mode, directed: true, via };
    passages.push(p);
    if (show) lanes.push(lane([from, ...via, to], p.from + " to " + p.to, "hyperlane", show === true ? 1 : show));
  }
  leg("izzy", "path", [[648, 149]]);
  leg("path", "far", [[802, 134]]);
  leg("far", "kupol", [[854, 221], [803, 244]]);
  leg("kupol", "join", [[824, 273]]);
  leg("join", "dust", [[985, 303]]);
  leg("dust", "cleft", [[1142, 395]]);
  leg("work", "banana", [[606, 222]], "land", 2);
  leg("banana", "office", [[642, 220]], "land", 2);
  leg("izzy", "assembly", [[543, 117], [415, 110], [339, 157]]);
  leg("assembly", "l1", [[266, 175]]);
  leg("l1", "comet", [[126, 147]]);
  leg("comet", "l1", [[174, 213]]);
  leg("l1", "catch", [[225, 277], [210, 369]]);
  leg("shipyard", "intercept", [[546, 499], [336, 525], [133, 460]]);
  leg("intercept", "catch", [[128, 395]]);
  leg("catch", "skip", [[253, 346]]);
  leg("skip", "right", [[355, 444]]);
  leg("right", "sync", [[377, 495]]);
  leg("sync", "izzy", [[654, 412], [680, 259]]);
  leg("izzy", "x37", [[570, 224]], "starship", 1.5);
  leg("x37", "lamp", [[583, 293]], "starship", 1.5);
  leg("lamp", "izzy", [[651, 259]], "starship", 1.5);
  leg("izzy", "white", [[691, 250]]);
  leg("white", "shipyard", [[664, 362]]);
  leg("shipyard", "triad", [[653, 421]]);
  leg("triad", "swarm", [[807, 454]]);
  leg("swarm", "join", [[916, 371]]);
  leg("wood", "bolo", [[113, 690]], "air");
  leg("bolo", "release", [[106, 593]]);
  leg("release", "whip", [[234, 555]]);
  leg("whip", "q", [[370, 566]]);
  leg("q", "ramp", [[432, 596]]);
  leg("ramp", "grove", [[520, 598]]);
  leg("grove", "terminal", [[577, 687]]);
  leg("terminal", "down", [[548, 765]]);
  leg("down", "cradle", [[453, 840]]);
  leg("cradle", "cayambe", [[420, 878]], "land");
  leg("cayambe", "mag", [[595, 888]], "air");
  leg("mag", "hawaii", [[690, 818]], "sea");
  leg("hawaii", "antimer", [[693, 664]], "sea");
  leg("antimer", "qayaq", [[851, 626]], "air");
  leg("qayaq", "ash", [[969, 566]], "air");
  leg("ash", "camp", [[1120, 581]], "air");
  leg("camp", "truck", [[1235, 586]], "land");
  leg("truck", "camp", [[1269, 620]], "land");
  leg("camp", "thor", [[1255, 671]], "land");
  leg("thor", "orbit", [[1336, 719]]);
  leg("camp", "pass", [[1103, 648]], "land");
  leg("pass", "meadow", [[976, 660]], "land");
  leg("meadow", "head", [[875, 709]], "land");
  leg("head", "cove", [[904, 831]], "land");
  leg("cove", "islet", [[1054, 863]], "sea");
  leg("islet", "darwin", [[1196, 880]], "sea");
  leg("cove", "bog", [[1028, 779]], "land");
  leg("bog", "overlook", [[1128, 727]], "land");
  leg("overlook", "wall", [[1199, 780]], "land");
  leg("wall", "cove", [[1067, 814]], "land");

  function trace(id, name, time, tint, note, steps) {
    const visits = steps.map(([stop, key, label, locator, refs, detail, ...links]) => ({
      id: id + "/" + key, place: keys[stop], label, locator, note: detail, refs, ...(links.length && { links }),
    }));
    trips.push({ name, time, tint, major: true, stops: visits.map(v => v.place), visits,
      refs: unique(visits.flatMap(v => v.refs)), note });
  }
  const endurance = "Part Two · Endurance · ", ymir = "Part Two · Ymir · ";
  const prospect = "Part One · Pioneers and Prospectors · ", rain = "Part Two · Hard Rain · ";
  const late = "Part Three · ", climb = late + "Five Thousand Years Later · ";
  trace("endurance", "Endurance", "Part Two · three years", red,
    "The station keeps passing Earth while the far end of its orbit inches out to lunar distance. Its last circuit takes the crew back within sight of Earth before Ivy can commit them to the debris cloud.", [
    ["izzy", "departure", "Earth orbit", radio + " · receiver, then " + endurance + "the new mountain", [0, 2, 9],
      "Dinah recognises her father’s call. Izzy is 260 miles up and 2,000 miles south of Rufus. By the time the crew renames the ship, they have joined what remains of Izzy to the hollow ice brought in by Ymir.",
      timelineLink("Rufus calls", "signal")],
    ["path", "push", "Four metres per second", endurance + "half an hour after the naming", [2],
      "Arklet engines acting together give the ship a small first push at perigee. Further firings here extend the opposite end of the orbit. Each also consumes ice that need no longer be accelerated."],
    ["far", "reach", "A long way back", endurance + "Doob watches the changing figures at apogee", [2],
      "The ship turns far from home, with roughly ten days until the next apogee. At this distance a small correction can make a great difference to where the station will pass Earth. Bo has news from the Swarm."],
    ["kupol", "last-look", "One more view", endurance + "Dinah and Ivy in the Kupol", [2],
      "The friends take time out to watch through the water shielding as the planet begins to recede for good. Dinah can still recall the last words Rufus sent before the mine was sealed.", timelineLink("Signing off", "farewell")],
    ["join", "impact", "A hard docking", endurance + "the heptad arrives early", [2],
      "Aïda has spent the water she could spare to arrive earlier. The last braking manoeuvre brings the Swarm’s surviving craft against Endurance with a jolt. When the networks join, years of undelivered messages arrive."],
    ["dust", "burn", "The cost of matching speeds", endurance + "entry into the main cloud and the big burn", [2],
      "The station must accelerate along the stream of lunar wreckage or meet the rocks at catastrophic relative speed. The burn lasts most of an hour. Even after it ends Ivy still has to fly the ship between obstacles."],
    ["cleft", "refuge", "Eight at council", haven + " · " + council, [2, 3],
      "Ivy sets the ship down on the floor of the canyon in a fragment of the lunar core. " + councilNote,
      boardLink("Luisa’s seat", "luisa")],
  ]);
  trace("dinah", "Dinah and Ivy", "Part One · four hours after Zero", teal,
    "Enlarged detail of Izzy. Walk the length of the station from the engineering end to the command end. Only the dashed signal from Alaska crosses the space between the ground and the ship.", [
    ["work", "shop", "A sound from home", radio + " · speakers and the asteroid robots", [0],
      "Dinah works in the forward module looking out at Amalthea. The speakers tied to a conduit let her hear her father while she watches the machines. They are working on a rock already hauled in from an orbit around the Sun."],
    ["banana", "crew", "Entering the spin", radio + " · Konrad’s explanation in the Banana", [0],
      "The longest uninterrupted stretch of the rotating torus can hold all twelve of the crew at once. Dinah glides in to hear Konrad proposing an explanation for the breakup. Gravity here is only a tenth of what she would feel at home."],
    ["office", "shorthand", "The private code", radio + " · tequila in Ivy’s office", [0],
      "In the little office the commander’s reserve gives way. The two women speak in a version of Rufus’s radio code abbreviated even further for private use. Here in the torus they can drink from ordinary cups.", boardLink("Ivy’s seat", "ivy")],
  ]);
  trace("ymir", "Probst and the comet", "Parts One and Two · out through L1 and back", blue,
    "Follow the expedition from Sean’s small transfer craft into the ship assembled above the equator. At the comet even the meaning of the name Ymir changes. The thing coming home is largely ice.", [
    ["izzy", "drop-top", "Leaving the station", prospect + "Sean and Larz leave on A+0.82", [7],
      "Sean Probst has recruited help from Dinah to prepare the ice robots. When he and Larz take the Drop Top away from Izzy, the problem is to change orbital plane and join the hardware already circling over the equator."],
    ["assembly", "photo", "A concealed payload", prospect + "Canaveral, Kourou and Konrad’s photograph", [7],
      "The two heavy lifts have met above the equator. Konrad gets a picture of the outbound Ymir after its fairing is gone. The conspicuous separation between crew and machinery tells him something about the source of power."],
    ["l1", "gate", "Out of Earth orbit", prospect + "loss of contact, then " + ymir + "inventory of velocity changes", [7, 9],
      "Communication fails after the ship crosses lunar distance. Near the Sun in Earth’s sky it also disappears from observation. The later account places the crucial change of plane here, where the ship leaves for a solar orbit."],
    ["comet", "shard", "Rebuilding at the nucleus", ymir + "spent tanks and the crew’s account of Greg’s Skeleton", [9],
      "Matching the comet uses the last conventional propellant. The crew breaks a shard from Grigg–Skjellerup and transfers equipment into the ice itself. This accounts for the strange shape that will puzzle the retrieval team."],
    ["l1", "homeward", "A signal in Morse", "Part Two · Day 700 · robot addresses, then " + ymir + "Markus’s timetable", [8, 9],
      "The team plans around the time the returning mass needs to fall from the L1 gate. An unlikely radio exchange has given Dinah advance notice. She recognises the identities of robots she helped to prepare for Sean.", timelineLink("The Space Troll", "troll")],
    ["catch", "interception", "The relief ship arrives", ymir + "crossing behind the ice", [9],
      "A smaller craft matches the incoming shard’s speed. Izzy needs the water still in it. The people arriving aboard New Caird discover that the commander who went out to get it has died."],
  ]);
  trace("caird", "Dinah aboard New Caird and Ymir", "Part Two · a rendezvous in free fall", gold,
    "An outward loop allows the rescue crew to turn and come down almost parallel with the ice. The return line follows Dinah when the two vehicles part company. Only one can still reach Izzy.", [
    ["shipyard", "kit", "A ship in ten days", ymir + "the T-shaped Shipyard", [9],
      "Markus names the first vehicle assembled here after Shackleton’s boat. The kit provides an arklet hull, propellant tanks and an engine. The amount of water committed to sending this small crew after much more water provokes argument."],
    ["intercept", "loop", "Beyond lunar distance", ymir + "Dinah recalls the first burn", [9],
      "The smaller burn puts the crew on a long ellipse. After days of coasting they begin to fall back towards the planet. The first aim is to be moving in the right direction when Ymir overtakes them."],
    ["catch", "side", "From the stern to the bow", ymir + "the second burn and the exposed docking port", [9],
      "Closing speed matters as much as direction. After the second burn Markus brings New Caird across the back of the ice, then forward along it. A docking port lets the rescuers enter a command module still occupied by the dead."],
    ["skip", "bounce", "Dangerously low", ymir + "the first braking burn", [9],
      "The combined craft brushes Earth’s swollen atmosphere broadside on. A skip helps the ship clear it, but the ice starts tumbling. Unless the crew can point the engine in time, the next pass may be fatal."],
    ["right", "loss", "A push from outside", ymir + "Markus drives into the thruster frame", [9],
      "Markus undocks New Caird and pushes against the stern of Ymir to correct its spin. The frame crumples. The manoeuvre costs Markus his life but the burn at the top of the orbit lifts the next low point clear of the air."],
    ["sync", "nozzle", "An ice nozzle changes shape", ymir + "Jiro’s plan and the last perigee burns", [9],
      "Jiro has Dinah use the robots to change the direction of the exhaust. They can now brake again. For the last burn Jiro stays in the boiler room, leaving Dinah up front to see what has happened to Izzy."],
    ["izzy", "return", "Tugs at the shard", ymir + "the JETTISON routine and Dinah’s return", [9],
      "Flivvers take over the final approach. Dinah runs the old crew’s program to detach the radioactive machinery before the ice can be incorporated into the station. She returns to find holes in the tori and a drastically smaller population."],
  ]);
  trace("flivver", "Ivy and Dinah fetch Julia", "Part Two · during the Hard Rain", violet,
    "A small vehicle on a crossing orbit threatens the Cloud Ark. The crew must recover whoever is aboard it and arrange to take the empty craft out of orbit. The rescue gives Julia a way into the Ark.", [
    ["izzy", "departure", "An object without clearance", rain + "Parambulator and the optical identification", [8],
      "A launch from the burning planet has left an object with nearly the right orbit and no place in the formation. Tekla sees the Lamprey into the airlock. Ivy and Dinah take out a Flivver."],
    ["x37", "hatch", "The capsule in the bay", rain + "the opened payload doors", [8],
      "Ivy matches orbits and docks with the capsule riding inside the X-37. Julia asks to come aboard. A small bolide punches through the capsule and kills Pete Starling. Dinah has to get back through the hatch."],
    ["lamp", "device", "Clearing the crossing", rain + "the robot arm and the unfolding tether", [8],
      "Dinah uses a chain of flying links to attach the Lamprey as Ivy eases the Flivver away. The crew can now set the device to work slowing the abandoned craft. The mark shows the release while the craft is still in orbit."],
    ["izzy", "debrief", "An unexpected participant", ymir + "Julia tells her story at the meeting", [9],
      "The Flivver comes home to news of another emergency in the Ark. At the debriefing Julia wants to hear from Moira. Markus has to make quite plain that Julia’s own part in the meeting is finished."],
  ]);
  trace("julia", "Julia and the breakaway", "Part Two · from Izzy to the Swarm", violet,
    "Separate Julia’s orbit from that of the Martians she helps equip. Their paths part at the Shipyard. The next news of Julia’s own followers comes to the returning Dinah from an already stale message.", [
    ["izzy", "guest", "An audience of Arkies", ymir + "after the debrief and Doob’s Scape call", [9],
      "The mission command has no job for the former president. Away from the station’s officers she finds an audience among the people put in orbit to occupy the independent arklets."],
    ["white", "debate", "Who controls an arklet?", ymir + "the White Arklet, Tekla’s visit and the meeting with the Martians", [9],
      "Julia turns an argument about property into a question of whether crews can take manual control. At her headquarters she and Spencer have access to talks inside the Banana. Tekla’s attempt at deception is less private than she thinks."],
    ["shipyard", "split", "A farewell through the hatch", ymir + "the arrival of the heptad and triad", [9],
      "Julia’s heptad docks. A triad completes the passenger accommodation for Red Hope. Julia bids the expedition farewell and stays behind as the hatch closes. No arrival at Mars is established here."],
    ["triad", "message", "Julia’s version", ymir + "Dinah opens the communiqué", [9],
      "Julia says she has reached number 37, part of a triad, and promises to post its new orbit. She invites other crews to follow her away from the damaged station. Camila stays to help the prisoners at the Shipyard."],
    ["swarm", "fracture", "A separate formation", ymir + "Dinah checks the display, then Part Two · Cleft · recovered messages", [9, 2],
      "Many arklets do go higher. The recorded traffic later reveals how divisions within that new Swarm produced two groups, each less able to sustain itself. Julia ultimately surrendered to her opponents."],
    ["join", "silence", "A passenger without a voice", endurance + "Tekla at the hatch of the Hammerhead", [2],
      "Only eleven people claim a place on Endurance in Aïda’s appeal. When Tekla brings Julia inside, it takes Dinah a moment to understand why the former president cannot speak. Her captors have bolted her tongue.", boardLink("Julia at council", "julia")],
  ]);

  trace("ascent", "Kath Two returns to orbit", "Part Three · A+5000", teal,
    "The same trip requires three catches. A rotating pod takes in the glider, a fast-moving chain catches a small spacecraft, then the port receives it. Only the passengers make the whole journey.", [
    ["wood", "glimpse", "Watching from the trees", climb + "the canid and the edge of the forest", [10, 4],
      "Kath Two is low enough in her Survey glider to see someone watching her. As the person steps back among the trees she must pull up to avoid them. Her obligation to report the sighting will follow her off the planet."],
    ["bolo", "landing", "The opening in the sky", climb + "the hanger’s aft doors", [10],
      "Kath lets the approaching hanger direct the final manoeuvre. Its deck gathers aircraft while moving through the air on the end of a great spinning tether. A machine drags her glider aside to clear the deck."],
    ["release", "flivver", "Changing vehicles under load", climb + "three gees, then release from the sled", [10],
      "Kath crawls where the Teklan can still walk. Three pilots strap themselves into the flivver. By the time the brakes release, a quarter turn of the bolo has changed their direction from level flight to a climb towards the ring."],
    ["whip", "coupling", "Borrowed speed", late + "between Saint-Exupéry and Knutholmen · the two cracks", [10],
      "Rhys arranges the slot. The tip of a chain of flying links matches their speed just long enough to couple. A second flick in the opposite direction accelerates the flivver. The passengers must be released before the tip reaches its greatest speed."],
    ["q", "berth", "Beside Akureyri", late + "the yellow Q and the docking ports", [10],
      "The Eye is surrounding a habitat of paired cylinders. As its spinning city slips to one side of their view, the travellers see the real destination in the frame. A yellow letter encloses a bank of eighty Quarantine ports.", timelineLink("Ariane’s questions", "coffee")],
  ]);
  trace("elevator", "Kath follows Doc", "Part Three · the Eye to Cradle", blue,
    "A message changes Kath’s destination from Stromness to the Great Chain. She must first join the moving city and then leave it for the nonrotating frame, where the long descent begins.", [
    ["q", "green", "Released from the Q", late + "Ariane’s correction and Doc’s invitation", [10, 11],
      "Ariane knows that Dr Hu has left the university habitat Kath intended to visit. Doc is already on his way to Cradle. Once the light on her wrist goes green Kath can set out to meet him on the way."],
    ["ramp", "capsule", "How to board a city", late + "the capsule and the crow above the tube station", [11],
      "A half-hour float through the Eye brings Kath to the capsule that accelerates her into the rotating Great Chain. She has a rendezvous to keep. A crow repeats the place to her as she approaches the stairs down to public transit."],
    ["grove", "invitation", "A route through three climates", late + "jungle, Fynbos and the British Columbia block", [11],
      "Kath walks from a humid tropical block through the flowers of the Cape and into damp light among Douglas firs. Here Doc receives her apart from his colleagues and tells her that a team is being formed."],
    ["terminal", "dome", "Off the Chain", late + "deceleration tube and the tip of the Eye", [11],
      "A second capsule carries her back into the frame. Cradle’s emblem guides her along tubes to the terminal. At the dome she can look between the tether cables towards the Atlantic, though the little city itself is far too small to see."],
    ["down", "four-days", "Two ends of the car", late + "glass floors and the lift to Cradle", [11],
      "The car has a dome at either end and ten storeys between them. The journey takes four days. Doc will wait to explain the mission until all seven are together. Kath has time to observe her fellow passengers."],
    ["cradle", "legacy", "What remains of Cleft", late + "the Vale of the Eves and the city above the Atlantic", [11],
      "Most of the old refuge went into the Eye. The builders saved the ground where Endurance came to rest, and this part now travels at the lower end of the tether. When Kath arrives it hangs two kilometres above the water.", timelineLink("The old valley", "valley")],
  ]);
  trace("seven", "The Seven cross the Pacific", "Part Three · surface transport", gold,
    "A journey arranged to attract little attention moves between civil and military networks. The Seven share a cargo hold with a shipment of living things. Those destinations reveal how far restoration has progressed.", [
    ["cradle", "meeting", "An assembled Seven", late + "the private meeting in the Bolt Hole below the Crow’s Nest", [11],
      "Ty leaves his bar to join a gathering that brings together one person from each founding line. Ariane proposes to work from Cradle using surface transport. Kath can think of a way north in a glider.", boardLink("The maternal lines", "dinans")],
    ["cayambe", "launch", "A city fits its socket", late + "the klaxons, the cabs and the flynk base", [11, 12],
      "As the city settles into a prepared site in the Andes, traffic begins to flow through the gates. Cabs carry the party out to a large glider. A chain tows it up before Kath starts searching for lift."],
    ["mag", "welcome", "Too famous to slip past", late + "the glider descent to the TerReForm base", [12],
      "The island base occupies roughly the position of the old Islas Marías. A crowd comes to greet Doc on landing. The attention gives Ty reason to wonder why Ariane chose to come through the one place certain to recognise their companion."],
    ["hawaii", "cargo", "Overnight in Hawaii", late + "Ark Madiba unloads at Mokupuku", [12],
      "The ark skims just above the Pacific. From the beach the passengers watch much of the plant and animal cargo go ashore. The outpost here is at an earlier stage of restoration than the next stop to the north."],
    ["antimer", "transfer", "From ark to launch", late + "the crater harbour on Blue Antimer", [12],
      "The remaining cargo includes large predators for a more developed ecosystem. A launch takes the Seven off without a reception. Transferring to a military plane, they get a view of the long curve of an impact rim that includes Bard’s homeland."],
    ["qayaq", "ice", "A runway on ice", late + "military flight to the edge of the Ashwall", [12],
      "The base occupies a refrigerated slab of reinforced ice floating offshore. Volcanoes have made a diversion field so necessary here that it has grown into a hub. For this flight it is the terminus. Crossing farther inland will require a different aircraft."],
  ]);
  trace("artifact", "Einstein guides the search", "Part Three · inland from Qayaq", red,
    "The Seven gain an eighth companion on Earth. They expect to inspect a vehicle preserved since the Hard Rain. What they find instead is evidence of the people who have already taken it apart.", [
    ["qayaq", "local", "Knowledge bought locally", late + "Ty and the young Ivyn in Qayaq", [12, 13],
      "The young man nicknamed Einstein has local knowledge the visitors lack. He knows of an old truck far beyond the mountains. Seeing the terrain the next day gives the Seven a better measure of his achievement in reaching it on foot."],
    ["ash", "glide", "Without turbines", late + "Kath crosses the volcanic barrier", [13],
      "An engine that drew volcanic ash through it would be a liability. Kath flies a glider of the kind she used out of Cayambe. It brings the visitors across the mountains the way the military plane could not safely go."],
    ["camp", "landing", "A strip of ash", late + "Kath’s landing and the siwis at work", [13],
      "Kath looks for ground suitable for a departure as well as a landing. The party secures the aircraft against gusts before walking to the site. The machines intended for earth science can also dig anchors."],
    ["truck", "wheel", "A grave marker", late + "the radiator hose and steering wheel", [13],
      "What looked at first like a poor showing for Einstein’s truck proves a more substantial discovery. Someone has dug it out. The steering wheel on a pole and the disturbed earth put a human burial next to the missing machine."],
    ["camp", "return", "A second circle on a pole", landfall, [13],
      "Returning to the glider, the travellers see another marker and armed people gathered around their aircraft. Their guide can identify what has changed even before anyone on the team knows what to say to the Diggers.", timelineLink("First contact", "miners")],
  ]);
  trace("thor", "Ariane’s extraction", "Part Three · the camp and the Thor", violet,
    "Another rotating collector reaches all the way to the ground. Its ascent is visible to the people left behind. The destination in Red territory is their reconstruction and lies beyond the plotted path.", [
    ["camp", "summons", "A direction given aloud", late + "Ariane calls out a distance below the glider", [13],
      "Amid the violence Ariane is talking to someone her companions cannot see. She gives a position downslope. What looked like a fight over the landing site now has consequences far beyond the valley."],
    ["thor", "target", "Footprints end in a circle", late + "three laser spots and a circle", [13],
      "About three hundred metres below the glider, a target shines on the ground. Ariane forces her hostage into the middle. A long glowing arm encloses them, leaving a depression and scorched vegetation where Ty last saw them."],
    ["orbit", "lift", "A single use", late + "the head and handle of a Thor", [13],
      "The turning head of the Thor dips into the air and slows as the tip swings up, giving the passengers the speed to reach a higher orbit. The expendable head falls downrange. The ground party can only infer the travellers’ subsequent route."],
  ]);
  trace("coast", "Sonar and the survivors", "Part Three and epilogue · from captivity to talks", teal,
    "The Diggers have contact with another community. Sonar carries news across the coastal mountains, where the travellers find traces of written exchanges and a way of signalling out to sea.", [
    ["camp", "departure", "The choice to leave", sonars + " · the escape during Red’s arrival", [13, 5],
      "Donno has called Sonar away from the captives. When the Red delegation distracts the camp, the survivors escape. Ty gives Sonar the choice of staying with her people or coming with them.", boardLink("Sonar Taxlaw", "sonar")],
    ["pass", "library", "A walking library", late + "crossing the coastal range and counting the volumes", [6],
      "At the pass Ty questions Sonar about the knowledge her community carries. The organisation of people and duties below ground still bears the imprint of an encyclopaedia that his own people no longer possess."],
    ["meadow", "aid", "Help from the air", late + "three inflatables near the meadow", [6],
      "After sheltering under a slab of rock the party sees gliders arriving from the direction of Qayaq. Hope goes to Kath with his medical pack. The Ivyn Esa Arjun seeks out Ty."],
    ["head", "detour", "Where the beach runs out", beach + " · the approach on foot", [6],
      "Beled and Kathree cannot round the headland on foot at sea level. The climb inland reveals the curve of a crater, with waves breaking over the submerged rim and an island where the central peak rises."],
    ["cove", "slates", "Something left in the sand", beach + " · glassy stones, chalk and the Three Deluges", [6],
      "Sonar recounts a history learned from others. Kathree finds a piece of supporting evidence for exchanges here. The shaped writing surfaces buried on the beach still carry chalk marks, including numbers and part of a drawing."],
    ["islet", "message", "A hammer in place of a key", beach + " · Ty’s blows and Einstein’s display", [6],
      "On the central peak Ty hammers out a message in Morse. Sonar wades over to stop him. Later she and Einstein face the Pingers there with a picture that has survived from the first day of the Hard Rain.", timelineLink("Cal’s photograph", "surf")],
    ["darwin", "talks", "A flooded conference room", future, [14],
      "The Blues withdraw to the ark offshore. Red troops occupy the shore, but their agreement with the Diggers concerns land. A flooded hull gives Blue and the Pingers a meeting place on the other side of that boundary.", boardLink("A larger party", "proposal")],
  ]);
  trace("kathree", "Kathree circles the battle", "Part Three · before dawn at the cove", blue,
    "A short loop above the beach separates what the cameras can show from the fighting that determines who will reach the shore. Kathree sees only parts of the struggle in the bog.", [
    ["cove", "watch", "Two camps", beach + " · Cantabrigia Five’s request", [6],
      "The signal has gone out and nobody knows when the Pingers might arrive. At the lower camp the news cameras concentrate on the shore. The defenders on higher ground must give the people below time."],
    ["bog", "edge", "Around the flank", beach + " · the boulder and the ashy slope", [6],
      "Kathree moves up one side of the bog and climbs past a boulder on a ramp of loose material. Red fighters are audible below her. A belt of trees gives her a way across the upper slope."],
    ["overlook", "observer", "A clear view of the action", beach + " · the Aretaic’s vantage point", [6],
      "The good view through gaps in the trees explains why someone has got here before her. Kathree runs almost into a man poised for a performance. On her way round the far side she must also persuade a Digger holding a drawn bow."],
    ["wall", "witness", "Behind the cameras", beach + " · the buckies descend", [6],
      "At the inner wall she can see the boats holding back and Ty carrying the box out to the rock. A line of vegetation cuts off her view towards the bog. The injuries become visible as the fighters come through the screen."],
    ["cove", "return", "Back on the beach", beach + " · Cantabrigia before the camera and Ty’s dry suit", [6],
      "Kathree comes down clear of the broadcast. Here she can see a Pinger examining Ty’s sleeve and Ty making the same gesture back. The tentative exchange ends in laughter.", timelineLink("The beach encounter", "surf")],
  ]);
  const words = (x, y, size, kind = "chamber") => ({ at: [x, y], size, angle: 0, kind });
  places.titles = {
    "The Big Ride": words(769, 80, 25, "region"),
    "Seven fragments at Zero": words(1151, 61, 19, "chamber"),
    "Ymir’s long orbit": words(432, 73, 21, "region"),
    "Brooks Range": words(427, 163, 16),
    "Earth": words(474, 286, 29, "polity"),
    "Eight at council": words(1225, 478, 22),
    "Five millennia later": words(790, 527, 22, "region"),
    "New Earth": words(247, 729, 22, "polity"),
    "The Eye": words(476, 684, 21, "polity"),
    "Habitat Ring": words(216, 907, 20, "region"),
    "Beringia": words(1189, 525, 20, "region"),
  };
  const pieces = [
    [1093, 127, 18], [1172, 108, 12], [1224, 145, 25], [1151, 166, 31],
    [1075, 190, 23], [1128, 225, 14], [1201, 218, 22],
  ].map(([x, y, r]) => ({ at: [x, y], r, kind: "moon", tint: "#c8c0ae" }));
  write({
    id: companion, name: "Who stayed on Earth?", anchors: a, places, passages, routes: trips,
    note: "Above, Rufus’s dashed signal from the Brooks Range reaches Izzy. Follow the ice from the comet to Earth and the ship built around it out to Cleft. Below, five millennia later, cross the Habitat Ring and descend from the Eye to Cradle. The Seven’s search ends at a crater open to the Pacific. Zoom in for the station interior and the two sides of the battle.",
    limits: "The two Earths show different eras. The orbits, enlarged interiors and routes across New Earth are diagrams. The same mark may be visited on separate circuits. The Thor’s destination and Red Hope’s fate remain uncertain. The seven initial fragments precede the collisions that produce Cleft.",
    geography: {
      chart: "stars", allEstimated: true, core: a.earth, arms: [], lanes,
      scale: { label: "Two eras · distances schematic" },
      orbits: [
        { name: "Station orbit", r: 164, kind: "planet" },
        { name: "Broken Moon", center: a.lunar, rx: 137, ry: 89, kind: "zone", angle: -13 },
        { name: "Habitat Ring", center: a.newEarth, rx: 231, ry: 168, kind: "planet" },
        { name: "Great Chain", center: a.iris, r: 88, kind: "zone" },
      ],
      belts: [
        { name: "Smaller fragments", center: a.lunar, inner: 57, outer: 143, aspect: 0.69, angle: -13, density: 2 },
        { name: "Habitats", center: a.newEarth, inner: 225, outer: 237, aspect: 0.73, density: 2 },
      ],
      bodies: [
        { name: "Earth", at: a.earth, r: 83, kind: "terrestrial", tint: "#4786ad" },
        { name: "Grigg–Skjellerup", at: a.comet, r: 33, kind: "ice", tint: "#87b6cc" },
        { name: "Ymir", at: a.catch, r: 15, kind: "ice", tint: "#87b6cc" },
        ...pieces,
        { name: "Cleft", at: a.cleft, r: 40, kind: "moon", tint: "#be845b" },
        { name: "New Earth", at: a.newEarth, r: 83, kind: "terrestrial", tint: "#498f81" },
      ],
    },
  });
}

sky();

function chronicle() {
  const events = [];
  let segment = "ark";
  function add(id, track, name, locator, refs, note, kind = "milestone", major = true) {
    const t = events.length + 1;
    events.push({ id, track, name, t, readingOrder: t, segment, books: [title], major, kind, locator, refs, note });
  }
  const scouts = "Part One · Scouts · ", pioneers = "Part One · Pioneers and Prospectors · ";
  const lots = "Part One · Casting of Lots · ", ark = "Part Two · Day 700 · ";
  const rain = "Part Two · Hard Rain · ", ymir = "Part Two · Ymir · ";
  const ride = "Part Two · Endurance · ", back = "Part Three · ";
  add("zero", "orbit", "Moon in pieces", opening + " · first paragraph and the Agent", [0],
    "The Moon breaks at 05:03:12 UTC. People will date their histories from this instant as A+0.0.0. Seven conspicuous pieces and a cloud of smaller ones still turn about a common centre. The name given to the Agent leaves its nature open.", "apocalypse");
  add("dust", "ground", "Utah observer", opening + " · Reiner Gamma and the telephone", [0],
    "The man who first sees the spreading blur takes it for the aftermath of an impact. In the time he spends posting his claim to priority he misses the sight that would change his interpretation.", "discovery");
  add("clearing", "ground", "Clearer skies", opening + " · dispersal of the dust", [0],
    "In Asia people see a blur. Europe and then America get clearer views as the dust disperses. The earlier Utah episode gives one observer priority in the narrative before the narrator surveys the shifting view around the world.", "milestone", false);
  add("signal", "voices", "Rufus calls", radio + " · the pickup and the receiver at Amalthea", [0],
    "From his mine in the Brooks Range Rufus checks the position of the station and keys a message to his daughter. Dinah knows who is calling before she knows why. The second message sends her looking for the Moon.", "revelation");
  add("banana", "crew", "Twelve on Izzy", radio + " · meeting in the rotating torus", [0],
    "Four hours after Zero, twelve people gather in the Banana. Ivy can explain the proposal about a primordial singularity to the others. She also recognises how much of it remains a hypothesis.", "convergence");
  add("codes", "voices", "Private shorthand", radio + " · Ivy’s office after the meeting", [0],
    "A supposed feud between engineer and commander looks different once the door closes. Ivy and Dinah have a common language derived from Rufus’s amateur radio codes. For their own exchanges they can even omit the initial Q.", "discovery", false);
  add("split", "orbit", "Kidney Bean splits", radio + " · the school group and the torn card", [0],
    "The crowd watches Scoop strike Kidney Bean. Amelia tears one of the children’s picture cards in half to show what has happened. The count printed on those souvenirs is already obsolete, and the pace of collisions troubles Doob.", "divergence");
  add("forecast", "ground", "Hard Rain forecast", scouts + "Doob’s graph and the question about provisions", [7, 1],
    "A cascade of collisions will whiten the sky. Doob expects debris entering the atmosphere on an enormous scale a day or two later. The estimate of five to ten thousand years concerns the duration of the catastrophe. The interval to prepare is about two years.", "revelation");
  add("ark", "crew", "The Ark takes shape", scouts + "J.B.F. addresses the twelve and Doob takes over", [7],
    "Julia Bliss Flaherty tells the crew they will never come home. She gives them a new job as the centre of an international effort to preserve life in space. The station is the part of that effort already in place.");
  add("lake", "ground", "At Crater Lake", scouts + "the lodge above the lake and the coordinated broadcasts", [7],
    "Three weeks and a day after Zero, the people gathered in Oregon release the news. Announcements begin together around the world. Audiences hear both a prediction of extinction and an invitation to contribute to survival.");
  add("potatoes", "voices", "Aunt Beverly’s flats", scouts + "Dinah’s exchange with Rufus after the announcement", [7],
    "Dinah wants to see her father. He tells her about Beverly planting potatoes and urges her back to work. At this point the full scale of his preparations underground is far less visible to her than the work ahead on Izzy.", "milestone", false);
  add("probst", "craft", "Probst’s objection", pioneers + "Days 68–73 · the whiteboard and Greg’s Skeleton", [7, 1],
    "Sean Probst disputes the comforting promise that the Ark can last indefinitely. The velocity changes needed to reach a safer place bring him back to the mass of propellant. An expedition to a comet would make a different future possible.");
  add("outbound", "orbit", "Ymir goes quiet", pioneers + "Day 90 · Konrad’s photograph and the wait through Day 140", [7],
    "After departing from Izzy, Probst joins the ship assembled in equatorial orbit. It crosses the old lunar path with the main cloud on the far side of Earth. Radio contact fails, then optical observation becomes impossible near the Sun.", "divergence");
  add("embryo", "crew", "Doob’s condition", "Part One · Consolidation · Day 260, the president’s offer", [15],
    "The president wants Doob in space. He has doubts about the long-term survival of the Ark and would rather stay home. In the end he makes the passage of a frozen embryo a condition of his own journey.", "milestone", false);
  add("lots", "ground", "Bhutan’s two places", lots + "the king’s Land Rover and the climb to the temple", [15, 1],
    "On the drive the king tells Doob that he helped make the choice with the lamas. The name Casting of Lots does not describe a lottery here. At the temple Doob meets Dorji and Jigme in the company of their grieving relatives.", "revelation");
  add("bolo", "craft", "Bolo One", lots + "Day 306 · Arklets 2 and 3 pass each other", [15],
    "The two vehicles catch one another and unwind a connecting cable, turning a close pass into a rotating pair. The success feels dreadful to Dinah and Ivy, whose bodies have grown unused to the pull of an Earth gravity.", "convergence");
  add("chain", "orbit", "A silver chain", ark + "the view from Earth and the disposition of the heptads", [8],
    "A+1.335 is also Day 700. From Earth the bright station seems threaded on a chain. From the point of view of the occupants, the gaps between the groups of arklets matter as much as the number of vehicles the programme has launched.", "milestone", false);
  add("troll", "voices", "Space Troll", ark + "Rufus’s nickname and the strings of robot addresses", [8],
    "An exasperating novice on the radio has no ordinary call sign and keeps asking people to slow down. The numbers in the transmission are familiar to Dinah from the robots assigned to the comet expedition. She can test a claim of identity.", "discovery");
  add("white", "orbit", "White Sky", "Part Two · White Sky · Eight Ball, then Hard Rain · Day 701", [8],
    "The arrival of Eight Ball sets off such rapid fragmentation that the rate ceases to be a useful measure. Doob loses the large pieces he wants to track in the glare. Day 701 supplies a formal threshold for the White Sky.", "apocalypse");
  add("henry", "voices", "Henry’s question", "Part Two · White Sky · texts from Moses Lake and the Kupol window", [8],
    "Henry asks what it looks like from up there. Doob answers about the beginnings of a ring before realising that Henry means Earth. He leaves the display screens to look down at his son’s world through an actual window.", "milestone", false);
  add("rain", "ground", "Fire over Odessa", rain + "the first large impact and the later showers", [8],
    "A rock lights the sky over eastern Europe and reaches thick air near Odessa. Fires spread below the track. A pause of hours separates that opening blow from much more widely scattered arrivals, especially near the equator.", "apocalypse");
  add("photo", "voices", "Cal’s last picture", rain + "Ivy enlarges an image from the submarine", [8],
    "Cal is diving. In his final picture he holds up the band of his engagement ring and takes the shot through it. What looks at first like a puzzle of shape and colour resolves into a view of the burning sky.", "revelation");
  add("farewell", "voices", "Signing off", rain + "the hot truck, the hymn and Dinah’s repeated QRT", [8],
    "Rufus hears singing behind the door. Bob and Ed are coming to get him. As the signal gives out Dinah repeats the code for ending transmission. She imagines the rescue from the truck and a steel plate welded across the entrance.");
  add("rescue", "craft", "Unscheduled launch", rain + "the X-37’s capsule and the Lamprey", [8],
    "Ivy and Dinah go out to deal with an unidentified object crossing the formation. They recover the former president, lose Starling to a bolide and leave a device on the empty vehicle to help bring it down.", "convergence");
  add("options", "crew", "The Big Ride", ymir + "Markus on the alternatives and Doob’s pictures of Cleft", [9],
    "The case for moving the station to lunar distance depends on the water now coming back with Ymir. The other great attraction is a place to stop. Doob’s pictures show an immense natural shelter in the exposed metal of the Moon.");
  add("caird", "craft", "New Caird", ymir + "the T-shaped Shipyard and the two burns", [9],
    "Markus’s team spends water on propellant to get a small party out to meet a much larger store of it. Their orbit takes them beyond lunar distance and back towards Earth before the second burn matches the falling shard’s speed.");
  add("shard", "orbit", "A comet remade", ymir + "the matching burn, the nozzle and the command module", [9],
    "The returning ship is equipment embedded in a piece of comet. Its ordinary propellant ran out at the rendezvous with the nucleus. Dinah and her companions discover that none of the original crew is alive to bring the new craft home.", "discovery");
  add("skip", "craft", "A skip and a spin", ymir + "the first braking burn and Markus’s intervention", [9],
    "Grazing the atmosphere leaves the shard tumbling. Markus uses New Caird itself to push it round. The support gives way under the little ship and he dies. The resulting correction lets the crew lift the low end of the orbit.", "death");
  add("bug", "crew", "The White Arklet", ymir + "Tekla’s visit and Spencer’s conversation with Julia", [9],
    "Tekla pretends to be receptive to Julia’s politics. The reader then learns that Spencer and Julia have already heard the discussions inside the Banana. The station’s officers have been making decisions in a room that is under surveillance.", "revelation", false);
  add("hope", "craft", "Red Hope", ymir + "the heptad docks at the Shipyard", [9],
    "The Martians assemble a vehicle with room for twenty-four. Julia declines a berth and records a farewell. The stolen craft’s departure and the later movement of many arklets to a higher orbit are two distinct ventures.", "divergence");
  add("strike", "orbit", "Izzy hit", ymir + "Dinah’s approach through a cloud of debris", [9],
    "Jiro makes the final burn from the boiler room. Looking ahead, Dinah sees two damaged tori that are no longer spinning and a bend in the station’s central Stack. The original torus with the Banana is still turning.", "apocalypse");
  add("swarm", "voices", "Julia’s invitation", ymir + "the open communiqué from Arklet 37", [9],
    "Julia offers the orbit of her triad as a rallying point. Ivy’s reply reaches readers later. Dinah can see from the telescope and the display that many people are already taking Julia’s advice.", "divergence");
  add("ice", "craft", "The ice arrives", ymir + "the reactor falls away and the survivors discuss pykrete", [9],
    "Dinah brings back the ice after detaching the dangerous machinery. Reinforcement with fibres has already helped keep the shard intact. What is left of the two vehicles can now be combined to take the survivors out of low orbit.", "convergence");
  add("flight", "orbit", "Endurance", ride + "the first push and the three-year climb", [2],
    "Dozens of small engines can add speed briefly on each return to perigee. The ship’s reach grows and its mass falls. The repeated passages through radiation take a toll that a map of the increasing apogee alone would conceal.");
  add("eleven", "voices", "Aïda asks to dock", ride + "the request to Doob near the last circuit", [2],
    "Doob has to establish that Aïda’s number covers both factions of the breakaway group. Eleven people are left. Luisa argues that their own hopes about what the Swarm might bring have coloured the survivors’ reaction to the appeal.", "revelation");
  add("fight", "crew", "Fighting aboard", ride + "early contact, the solar storm and the Hammerhead hatch", [2],
    "The heptad collides with the station as it docks. As the final burn begins, an attack inside the ship coincides with intense radiation. Shut out of the network, those in the Hammerhead hear Tekla’s coded knock.", "battle");
  add("haven", "craft", "The landing", haven + " · the Hammerhead at the start of Cleft", [2],
    "After shedding Amalthea, Endurance makes its way through the cloud to a canyon on Cleft. Ivy turns the vehicle upright. With one end fixed to the metal floor it becomes a structure people can live in.", "convergence");
  add("walk", "orbit", "Doob’s last walk", "Part Two · Cleft · the sick bay and the floor of the crevasse", [2],
    "Sixteen people are still alive as the torus becomes a sick bay. Dinah takes Doob for a final walk with machines on his boots to hold him down. He imagines a roof over the valley and children playing there without suits.", "death", false);
  add("council", "voices", "Eight at council", council, [3, 2],
    "A week of deaths and a pause for mourning precede Ivy’s meeting in the Banana. " + councilNote, "convergence");
  add("archive", "crew", "The missing archive", council + " · Moira’s report and the argument over the Swarm", [2],
    "Moira’s equipment has survived inside the rock. Most of the samples were destroyed early in the Hard Rain. The remaining containers went with the Swarm. Moira explains what she can still offer.", "discovery");
  add("choices", "orbit", "Seven lines", "Part Two · Cleft · Ivy relays the compromise to Dinah outside", [2, 11],
    "The surviving prospective mothers can each choose a change for their own children. Dinah thinks of Markus and wants her descendants to share his capacity for heroism. She tosses away the charge and Ivy announces agreement.", "divergence");

  const cut = events.length;
  segment = "return";
  add("ring", "orbit", "Habitat Ring", back + "the ring diagram and the Five Thousand Years Later heading", [10, 1],
    "A picture of the ring around the changed Earth opens a new era. The habitats sustain descendants of the seven founders. The first person we actually follow in this era wakes up under canvas on the world below.", "jump");
  add("sighting", "ground", "Kath sees someone", back + "the glider’s last pass over the crater lake", [10, 5],
    "The Moiran surveyor Kath Two has spent the morning scooping water into her glider for ballast. On her last pass she catches sight of someone in unobtrusive clothes. They step back into the forest just as she has to pull up.", "discovery");
  add("hanger", "craft", "A spinning catch", back + "the hanger deck and release of the flivver", [10],
    "A revolving tether collects aircraft in the upper atmosphere. Kath must crawl on the deck under the load. Within minutes she and the other pilots are strapped into a second vehicle and on their way out to the ring.");
  add("canids", "ground", "Canid designs", back + "the flivver conversation and the two schools of reseeding", [10, 4],
    "The Get It Done planners imagined one adaptable line developing into wolves, dogs, coyotes and other forms. The small number of surveyors on Earth has limited what can actually be observed of the changes since release.", "milestone", false);
  add("eye", "orbit", "A blocked circuit", back + "Rhys’s display, the Eye and the opposing turnpikes", [10],
    "The Eye was supposed to visit the whole Habitat Ring. Political limits to travel make it reverse course at the edges of Blue territory. The passengers have to know where this moving destination will be when they reach it.");
  add("luisa", "voices", "Luisa remembered", back + "the 720 links of the Great Chain, then the history of kupols", [10, 11],
    "The moving city recalls Manhattan block by block. Its residents claim Luisa as patron saint. Elsewhere the people who serve in kupols trace their profession to her care for others. Both sorts of inheritance are open to people of different descent.", "revelation");
  add("whip", "craft", "Three minutes", back + "the coupling near Saint-Exupéry and the approach to Akureyri", [10],
    "The tip of the whip can keep pace with the flivver for an instant. The chain then accelerates it until the ring appears almost stationary. The next destination is Quarantine in the frame of the Eye.", "milestone", false);
  add("replay", "crew", "Seven Thin", back + "A+3.139 on the café screen", [10],
    "A replay reminds Kath of the crew that cut one end of a bolo loose to fling the other half back towards the Swarm. Those who died took part of the archive with them.", "revelation");
  add("coffee", "voices", "Ariane’s questions", back + "coffee with the Julian at the Q", [10],
    "The woman in the queue wants to know what Kath saw on the surface and why she delayed her report. She knows that Doc has left Stromness, where Kath expects to visit him. What began as small talk has become an interrogation.");
  add("grove", "orbit", "A forest in orbit", back + "the British Columbia block and the private audience with Doc", [11],
    "A crow carries directions to a grove of Douglas firs under filtered light. Doc receives Kath in this reconstruction of a lost landscape. He needs her to accompany him down to Cradle as part of a team.", "milestone", false);
  add("kath-one", "voices", "Kath One", back + "the shops on the Great Chain", [11, 5],
    "The invitation prompts Kath to wonder whether she should dress differently. Her response to the temptation reveals the distance between the woman now passing the shops and the earlier self whom the narrator describes as having died at thirteen.", "revelation", false);
  add("lift", "craft", "Four days down", back + "a chime in the tether elevator and the glass domes", [11],
    "A tube slows the capsule leaving the Great Chain. The elevator at the tether takes Kath down to Cradle over four days. Doc is waiting until all seven people are present before he will tell them more.");
  add("valley", "orbit", "The old valley", back + "the Vale of the Eves and Cradle above the Atlantic", [11],
    "The builders of the Eye left the ground around the landing intact. That remnant of Cleft now hangs from the tether near Earth. It holds the burial places of Doob, Zeke and others who died before the first children were born.", "revelation");
  add("game", "crew", "The Great Game", back + "the bridge legend and the retrospective account of the founders", [11],
    "A story locating Dinah’s charge under the bridge is treated as improbable. The longer history that follows explains why the founding compromise mattered. Each woman could choose for her own line, but the time available to bear children varied greatly.");
  add("strains", "voices", "Thirty-two strains", back + "after the Great Game · the historians’ count of the Gestations", [11],
    "The historical account distinguishes thirty-five surviving girls from the thirty-two who went on to bear children. Each of the seven named lines contains several of these smaller family groups. The first children to be born are all girls.", "birth", false);
  add("colonies", "craft", "Leaving Cradle", back + "Propagation and the pressure on living space in the First Millennium", [11],
    "The retrospective history moves beyond the founding families. Cradle fills up. With new machinery for moving between sites, colonists can start settlements on other pieces of the Moon. Some colonies will lose contact for centuries.", "divergence", false);
  add("rejoining", "orbit", "Isolates return", back + "Cosmopolitanization and the building of the Habitat Ring", [11],
    "As space opens up on the ring, separated communities can meet again. Some arrivals no longer share a language with their distant relatives. The narrator cautions that the account of these returns draws mostly on experience in Blue.", "convergence", false);
  add("seven", "crew", "The Bolt Hole", back + "Ty takes Kath and Beled below the Crow’s Nest", [11],
    "At the oval table with room for seven, Kath sees the missing Aïdan at last. Langobard is a Neoander from Antimer. The group includes people working for Blue whose ancestry strangers might have taken as evidence of another allegiance.", "convergence");
  add("socket", "ground", "Cayambe", back + "the view through the bar windows during touchdown", [11, 12],
    "The city fits into a matching site near the equator. The klaxons stop and visitors stream through its gates. Surface traffic now gives the expedition a way out of a city that had been suspended above the ocean.");
  add("cargo", "craft", "Ark Madiba", back + "the glider to Magdalena and the run to Mokupuku and Antimer", [12],
    "After the very public welcome for Doc at Magdalena the Seven join a comparatively inconspicuous shipment. They overnight on a Hawaiian beach. The ark then brings the remaining animal cargo to the crater harbour on Antimer.");
  add("guide", "voices", "An eighth traveller", back + "Qayaq’s ice field and the young guide’s story", [12, 13],
    "A military flight ends at an airfield of reinforced ice. In Qayaq the Seven gain a local guide, Einstein. He thinks he can show them an extraordinary survival from Old Earth. He will have to explain why so little of it is left.");
  add("wheel", "ground", "The steering wheel", back + "over the Ashwall to the excavated truck", [13],
    "The glider takes the party across the mountains. Where Einstein expected to show them a truck they find the disturbed ground of an excavation, a length of radiator hose and a grave marked by a steering wheel on a pole.", "discovery");
  add("miners", "ground", "Diggers", landfall, [13, 1],
    "A second hoop has appeared beside the glider. The travellers return to an armed reception. Ty tries to make contact by invoking Rufus MacQuarie, Dinah’s father. These people have a history reaching back to his community in the mines.", "convergence");
  add("thor", "craft", "Ariane vanishes", back + "laser marks downhill of the glider and the capture booth", [13],
    "Ariane forces a woman into a circle of light. A descending arm plucks them from the ground. The narration explains how a Thor can fling a payload out of the atmosphere. The account of where the two are bound remains conjectural.", "divergence");
  add("burial", "ground", "Buried together", back + "Doc’s stroke and the Diggers’ burial, p. 754", [5, 13],
    "Memmie is killed and Doc dies after a stroke. The Diggers bury the pair where they fell. Their graves are close to the glider and separate from the old grave the visitors saw at the truck.", "death");
  add("donno", "voices", "Donno names Pingers", sonars, [5, 13],
    "Negotiating across a chain that binds the prisoners, Donno mentions the Pingers. As he leaves he calls for Sonar Taxlaw. The young Digger has lingered to look at Einstein. The party now has a name for yet another community.", "revelation");
  add("drop", "orbit", "Red descends", back + "thirteen pods and a fourteenth at the centre", [13],
    "Red arrives in formation. The delegation knows a hymn that Rufus’s people sang as they sealed themselves in. Attention at the Digger camp turns to the visitors, providing cover for an escape.", "convergence");
  add("escape", "crew", "Sonar’s choice", back + "Ty’s offer, the pass and the conversation about the encyclopaedia", [13, 6],
    "The fugitives offer Sonar the choice of leaving with them. Across the coastal mountains her knowledge of the Diggers helps Ty piece together how they kept a society alive below ground. Her own training reflects their use of a printed encyclopaedia.");
  add("change", "voices", "Kath Three", back + "Hope’s treatment and Kathree’s walk beside the surf", [6, 11, 5],
    "Kath has changed again since the meeting inland. The narration begins calling her Kathree. The earlier moment on the Great Chain and this descent mark successive identities in one Moiran life. Even people travelling with her must adjust.", "milestone");
  add("account", "voices", "Sonar’s history", beach + " · the three Deluges and Arjun’s questions", [6],
    "Sonar describes rock and fire, then returning water, then the deluge of life that includes the visitors themselves. She has seen Pingers from above. The conversations at the water’s edge belong to other members of her community.", "revelation");
  add("chalk", "ground", "Chalk on slate", beach + " · Kathree lifts a black slab", [6],
    "Sonar explains that communication has largely been in writing. Below the sand Kathree finds prepared slates and chalk. A few numbers and lines of a drawing survive. They confirm a practice while leaving the substance of the exchanges open.", "discovery");
  add("ping", "voices", "Morse at sea", beach + " · steel plate, pipe and sledgehammer", [6],
    "The central islet conceals a way to send sound into deep water. Ty uses a sledgehammer to send a message. Kathree recognises the cadence of the letter Q from the recording of Dinah saying goodbye to her father.");
  add("flank", "crew", "Above the bog", beach + " · Kathree circles the fight behind the cameras", [6],
    "On the slope Kathree intercepts a potential spokesman and talks a Digger out of shooting. Below her, the cameras can see a rearguard action. Kathree reaches the crater wall in time to look down at the people on the shore.", "battle");
  add("surf", "ground", "Pingers in person", beach + " · Einstein holds up Cal’s photograph", [6],
    "The first three Pingers come ashore on the islet and examine the image from Ivy’s phone. A woman embraces Sonar. Ty and another Pinger laugh over the difference between a dry suit and the skin of an arm.", "convergence");
  add("talks", "craft", "Ark Darwin", "Epilogue · the flooded hull and the Red camp ashore", [14],
    "Blue officials arrive from Greenwich. The ark has remained afloat outside the cove, off the land claimed by Red under its agreement with the Diggers. Flooded space in its hull accommodates the conference with the Pingers.");
  add("clues", "voices", "Seventeen photos", "Epilogue · Arjun describes old research to Ty and Deep", [14],
    "Scholars recovered seventeen images from Ivy’s phone. Arjun points to background charts of submarine canyons and the titles on binders. They suggest a wider survival effort. Its scale is still a matter of inference.", "revelation");
  add("seats", "crew", "Thirteen proposed", future, [14], proposal);

  const get = id => events.find(e => e.id === id);
  const tie = (from, to, kind, note, curve = 0) => {
    const a = get(from), b = get(to);
    return { from, to, kind, books: [title], refs: unique([...a.refs, ...b.refs]),
      locator: a.locator + " · " + b.locator, note,
      ...(kind === "foreshadow" && { certainty: "inferred" }), ...(Array.isArray(curve) ? { via: curve } : curve && { curve }) };
  };
  const track = (id, label, sublabel, tint) => ({ id, label, sublabel, tint, kind: "thread" });
  const itinerary = (name, sequence, note, tint) => {
    const scenes = sequence.split(" ").map(get);
    return { name, stops: scenes.map(e => e.name), refs: unique(scenes.flatMap(e => e.refs)), note, tint };
  };
  const xLeft = 144, xRight = 1368, breakGap = 36;
  const step = (xRight - xLeft - breakGap) / (events.length + 2);
  // Keep the long return from the radio call clear of the intermediate scenes.
  const x = id => round(xLeft + step * (get(id).t + (get(id).t > cut ? 1 : 0)) +
    (get(id).t > cut ? breakGap : 0));
  write({
    id: companion + "-timeline", name: "Whose name survives?",
    note: "Read left to right in the order the novel discloses events. The break takes the reader five thousand years forward. A familiar interval sounds again when Ty strikes a steel plate in the Pacific. Compare the fate of Dinah’s private code with the fate of Cal’s very private photographs.",
    limits: "Scene order includes forecasts, guesses, earlier episodes replayed from the Epic and a history told at second hand. The A+3.139 recording appears on Kath’s side of the break. Its subject belongs to the crossing. Each shorter reading follows a particular person, object or question through the longer sequence.",
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [700, 43], calendar: "Scenes in reading order",
      chronology: {
        basis: "At Zero the clock reads 05:03:12 UTC. Day counts begin with the loss of the Moon. Day 700 is A+1.335. The new era opens with a diagram labelled about A+5000. By Kath’s arrival at the Crow’s Nest the narrator gives the year as 5003.",
        uncertainty: "Horizontal distance counts selected scenes. The gap spans the change of era. At the council nobody knows the fate of Rufus’s community or Cal’s. The dates of later discoveries cannot serve as dates of foundation.",
        travel: "The outward loops of Ymir and Endurance have different destinations. On the right, the search crosses from the surface to the Habitat Ring, descends from the Eye to Cradle and continues across the Pacific. The final talks take place afloat.",
      },
      tracks: [track("orbit", "Orbit", "Moon and ring", blue), track("craft", "Passage", "Ships and landings", teal),
        track("crew", "Assemblies", "Who gets a place", violet), track("voices", "Voices", "Messages and names", red),
        track("ground", "Earth", "Land and sea", gold)],
      scale: { unit: "scene", xLeft, xRight, breakGap, segments: [
        { id: "ark", t0: 0, t1: cut + 1, mode: "linear", weight: cut + 1, breakAfter: true },
        { id: "return", t0: cut, t1: events.length + 1, mode: "linear", weight: events.length - cut + 1 },
      ] },
      axis: { ticks: [["zero", "Zero"], ["lake", "Day 22"], ["bolo", "Day 306"], ["rain", "Hard Rain"],
        ["skip", "Ymir"], ["flight", "Big Ride"], ["council", "Cleft"], ["ring", "A+5000"],
        ["coffee", "The Eye"], ["seven", "Cradle"], ["miners", "Inland"], ["account", "Coast"], ["talks", "Epilogue"]]
        .map(([id, label]) => ({ t: get(id).t, label, major: true, segment: get(id).segment })) },
      events,
      links: [
        tie("signal", "miners", "foreshadow", "The Morse sender at the beginning of the novel becomes the ancestor by whose name Ty hopes to win a hearing. The reader has known Rufus for much longer than the expedition has known his people.", [[x("signal"), 761], [153, 789], [153, 908], [x("miners"), 908]]),
        tie("forecast", "lake", "causal", "The estimate gives the leaders a reason to announce both the threat and a programme of action. The claim to preserve human life now has to be credible to an audience far beyond the briefing room.", -53),
        tie("outbound", "troll", "causal", "Loss of ordinary communication makes the unlikely radio contact especially important. A spacecraft can go missing without the knowledge needed to recognise its machines disappearing with it."),
        tie("white", "rain", "causal", "The visible cloud marks a sudden increase in the population of falling bodies. The first catastrophic arrivals over eastern Europe follow the loss of individually recognisable shapes in the sky.", [[x("white"), 609], [x("white"), 740]]),
        tie("swarm", "eleven", "causal", "Julia’s separate formation was supposed to keep more people alive. The crew of Endurance measures the cost of the division when Aïda asks to bring back the last people from both factions.", -40),
        tie("flight", "council", "causal", "The transfer brings the station and a late addition from the Swarm to the same refuge. By the time of the meeting, casualties from the crossing have reduced the assembly to one table.", [[x("flight"), 302], [x("ice") - 10, 315], [x("ice") - 10, 439], [x("choices"), 450], [x("choices"), 610]]),
        tie("choices", "ring", "time-jump", "Five millennia separate the choice granted each founder from the first view of the world their descendants occupy. The geography of the ring preserves some of the social divisions without keeping the lines wholly separate."),
        tie("council", "luisa", "foreshadow", "Luisa’s presence is easy to overlook once the meeting takes its familiar name. The city’s residents preserve a kind of membership in their community for a woman outside all seven lines.", -66),
        tie("miners", "burial", "causal", "An armed confrontation near the glider costs the group its Camite and its Ivyn. The expedition that had borrowed the form of a traditional Seven can no longer continue in that form.", 30),
        tie("donno", "surf", "foreshadow", "Donno lets the name slip during a dispute about territory. Ty and his companions will have to travel over a mountain range before they can address the people themselves.", 45),
        tie("ping", "surf", "causal", "Ty uses the communication point shared by the Diggers and the people offshore. The expedition waits through the preparations for battle until the people they have been calling at last emerge."),
      ],
    },
    routes: [
      itinerary("The broken Moon to the beach", events.map(e => e.id).join(" "),
        "Parts One to Three and epilogue · Follow the selected scenes in reading order. Count the crew in the Banana twice, once just after Zero and again at Cleft. After the break the fate of the people left on Earth gradually comes into view.", blue),
      itinerary("Learning to read a catastrophe", "dust clearing split forecast lake chain white henry rain",
        "The Age of the One Moon to Hard Rain · The first man looks away too soon, Amelia tears a souvenir in half, and Henry and Doob must agree which way to look before one can answer the other.", gold),
      itinerary("The MacQuarie frequency", "signal codes potatoes troll farewell miners drop escape ping",
        "The Seven Sisters to the signal rock · A family practice becomes a way of recognising a distant spaceship. Compare what the recording of Dinah’s last call teaches her descendants with what Red’s delegation has learned about the song at the mine.", red),
      itinerary("The price of water", "probst outbound troll options caird shard skip strike ice flight haven",
        "Pioneers and Prospectors to Cleft · Track a resource that changes hands and functions. It costs water to go and get water. A great store brought home as the body of a spacecraft gradually disappears as it carries the Ark towards shelter.", teal),
      itinerary("The right to a seat", "ark lake embryo lots rescue bug hope swarm eleven council archive choices replay",
        "Scouts to the film in Quarantine · The advertised allocation of places meets the decisions made in a vehicle in Bhutan, a spacecraft hatch and an arklet. The late replay shows how a disputed decision on the Swarm helped narrow the possibilities discussed at the council.", violet),
      itinerary("Kath and the reconstructed world", "ring sighting hanger canids eye luisa whip coffee grove kath-one lift valley game seven",
        "Part Three · Track Kath from the shore of a reseeded lake into a forest grown inside a machine. The shopping district reminds her of a vanished self. The valley below the Eye preserves an older generation’s landing site.", blue),
      itinerary("Who stayed in the valley?", "haven walk council choices valley game strains colonies rejoining seven",
        "Cleft to the Bolt Hole · Follow Doob’s imagined playground into the history of an overcrowded settlement. The historians distinguish founders, daughters and surviving families. Centuries of separation and reunion intervene before seven people can meet as delegates.", teal),
      itinerary("The Seven come apart", "seven socket cargo guide wheel miners thor burial donno drop escape change flank",
        "Part Three · Follow the guide to the steering wheel. Count whom the party loses in the meeting with the Diggers and who joins it during the escape. Watch how Kath changes on the way to the sea.", gold),
      itinerary("What survived the dive", "photo donno account chalk ping surf talks clues seats",
        "Hard Rain to epilogue · Hold Ivy’s private farewell in mind while evaluating the coastal evidence. Sonar reports inherited history, Kathree finds marks on slate, and the photographs acquire a new audience. The proposed future party takes shape within earshot of a Pinger.", red),
    ],
  });
}

chronicle();
function seats() {
  const spec = [];
  const claim = (id, name, locator, refs, note) => ({ id, name, locator, refs, note, books: [title] });
  const text = (x, y, text, size, style = "label", tint = "ink") =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, tint, weight = 1, line = "solid") =>
    spec.push({ mark: "rule", points: points.map(p => p.map(round)), tint, weight, line });
  const card = (x, y, w, h, label, size, tint, shape, evidence, extra) =>
    spec.push({ mark: "card", box: [x - w / 2, y - h / 2, w, h], title: label, size, tint, shape, ...evidence, ...extra });
  const link = (from, to, tint, evidence) =>
    spec.push({ mark: "link", from, to, tint, weight: 2.3, arrow: "end", ...evidence });

  // An unbroken table but a break in the radiating pattern. The arrangement
  // makes the arithmetic visible without implying an actual seating plan.
  const x = 438, y = 471;
  rule(arc(x, y, 218, 218, 0, 360, 104), "gold", 1.6, "double");
  rule(arc(x, y, 146, 146, 0, 360, 88), "gold", 1.2);
  rule(arc(x, y, 136, 136, 0, 360, 88), "gold", 1.1, "dotted");
  text(x, 416, "The Cleft", 16, "heading", "gold");
  text(x, 461, "Eight women", 37);
  rule([[368, 476], [508, 476]], "gold");
  text(x, 511, "Seven lines", 37, "title", "blue");
  text(x, 545, "in orbit", 21, "caption", "blue");
  text(x, 68, "A place in memory", 20, "heading", "red");
  card(x, 125, 305, 71, "The Great Chain", 27, "red", "plain",
    claim("memory", "Luisa remembered", "Part Three · the 720 links of the Great Chain and the history of kupols", [10, 11],
      "The rotating city models its blocks on Manhattan and takes Luisa, a New Yorker, as patron saint. Staff at the kupols also trace their profession to her work caring for the crew. These traditions reach well beyond her lifetime."),
    { text: "Luisa is its patron saint" });
  // A seat at the original table and a seat in the later delegation are
  // different assignments. Label each later line with its member of the Seven.
  const details = {
    dinah: [radio + " · the receiver at Amalthea", [0], "The engineer recognises her father’s signal while watching the machines at work outside Izzy. On Cleft she leaves the table and sets a deadline for the others from outside the window."],
    ivy: [radio + " · opposite ends of Izzy", [0], "The crew mistake differences of manner and workplace for a quarrel. Ivy shares a private code with Dinah. When she sees the charge on the window, Ivy knows how to interpret her friend’s gesture."],
    moira: ["Part Two · Cleft · the proposal as the timer runs", [2], "Moira has spent the voyage writing down what she knows for those who may have to continue without her. During the argument she proposes letting each woman decide for her own children."],
    tekla: ["Part One · Scouts · Dinah identifies the cosmonaut on the NASA site", [7], "A test pilot and Olympic bronze medallist, Tekla works outside the station. Once the ship is down she checks which arklets can be repaired and used as living space."],
    julia: ["Part Two · Ymir · the message from Arklet 37", [9], "Julia leads many of the arklets away from the station. Having surrendered in the struggle inside the Swarm, she survives to take a seat alongside the women who stayed."],
    aida: ["Part Two · Endurance · the video call to Doob", [2], "Aïda Ferrari speaks for the eleven survivors asking to rejoin the station. At the council she predicts that the other lines will pass hostility towards her on to their children."],
    camila: ["Part Two · Ymir · prisoners in the Shipyard", [9], "Camila stays to free the bound workers when she could have left with Julia. At the council she wants the next generation to be less aggressive. Dinah’s memory of Markus gives her reason to resist."],
  };
  const women = [
    ["dinah", "Dinah", "Dinans", "Ty", "The flivver display associates Dinans with Baghdad. Tyuratam Lake tends bar on Cradle. His generation still learns the Morse that Rufus taught Dinah. On the coast Ty uses it with a sledgehammer.", [0, 6], "Ty signals from the islet",
      "Dinah’s wish to raise heroes leaves Ty a hard standard. After the violence at the glider he measures his conduct against what a hero might have done.", [13]],
    ["ivy", "Ivy", "Ivyns", "Doc", "Rio is a centre of Ivyn settlement. Dr Hu Noah comes from the university habitat Stromness. The Ivyn guide Einstein joins the group later, and Ty eventually suggests he take the place left by Doc.", [14], "Doc receives Kath in the grove",
      "The archive still has the pictures Cal sent Ivy. Ivyn scholars study their backgrounds, and another Ivyn, Arjun, explains what they may mean to Ty.", [8, 14]],
    ["moira", "Moira", "Moirans", "Kath Two", "Many Moirans settled in Memphis. Kath works for Blue on the surface and lives through changes that the narration treats as the deaths of earlier selves. She reaches the coast as Kathree.", [5, 6], "the shops above the tube and the walk to the sea",
      "Historians have to piece together Moira’s intentions. She knew the other women’s choices but kept their confidences. A later reader can see what changes in Kath’s life more easily than what Moira expected."],
    ["tekla", "Tekla", "Teklans", "Beled", "The settlement history places Teklans in Pitcairn. Beled comes aboard the same flivver as Kath. At the meeting below the bar he must sit down with Bard, a member of a people often at odds with his own.", [], "Beled on the hanger deck and in the Bolt Hole",
      "Tekla makes no secret of her admiration for physical discipline. On the hanger deck, where Kath has to crawl under the load, Beled is able to walk upright."],
    ["julia", "Julia", "Julians", "Ariane", "Tokomaru is a Julian centre. Ariane Casablancova comes from Astrakhan, a Julian habitat in a Dinan region. About four fifths of Julians sided with Red. Geography, descent and political allegiance can diverge.", [5], "Ariane at the Q and Kath’s search on the elevator",
      "Julia expects to bear few children. She argues for the value of imagining possible futures and advising leaders. Ariane’s questions about Kath’s plans show how much she already knows of other people’s intentions."],
    ["aida", "Aïda", "Aïdans", "Bard", "Kyoto drew Aïdan settlers. Langobard, a Neoander from the wine country of Antimer, represents one branch. Sonar and Einstein name the others on the way to the coast. They are Aretaics, Betas, Jinns and Extats.", [5, 6, 14], "Langobard’s introduction, then Sonar’s list and Einstein’s correction",
      "Aïda anticipated conflict with the other lines. The account of her response to Tekla explains why a meeting between a Neoander and a Teklan might be difficult even before either speaks."],
    ["luisa", "Luisa", null, null, councilNote, []],
    ["camila", "Camila", "Camites", "Memmie", "Dhaka drew Camite settlers. Remembrance, known as Memmie, takes care of Doc and manages his affairs. Both are at the table in the Bolt Hole. They are buried together after the confrontation at the glider.", [5, 13], "Memmie in the grove and at the glider",
      "Camila’s proposal starts a debate about aggression. Among the Seven it is Memmie who unexpectedly speaks up to challenge Ariane as the group approaches the Diggers.", [13]],
  ];
  const around = r => ring(x, y, r, r, 8).map(p => p.map(round));
  const seats = around(218), outer = around(443);
  const names = around(353).map((p, i) => i % 2 ? outer[i] : p);
  for (const [i, [id, woman, line, delegate, note, refs, episode, history, more = []]] of women.entries()) {
    const [scene, extra, role] = details[id] || [null, [], note];
    card(...seats[i], 114, 58, woman, 26, line ? "gold" : "red", "round",
      claim(id, woman, scene ? scene + " · " + council : council, unique([3, 2, ...extra]), role),
      line ? {} : { weight: 3, text: "At council" });
    if (!line) continue;
    const child = line.toLowerCase().replace("ï", "i");
    const locator = "Part Three · settlement of the ring, the Bolt Hole and " + episode;
    card(...names[i], 107, 66, line, 24, "blue", "plain",
      claim(child, line, locator, unique([10, 11, ...refs]), note), { text: delegate });
    link(id, child, "blue", claim(id + "-line", woman + " and the " + line,
      "Part Two · Cleft · choices for the children, Part Three · the Great Game and " + episode,
      unique([2, 10, 11, ...refs, ...more]), history));
  }
  text(x, 894, "Seven lines and their delegates at the Bolt Hole", 21, "caption", "blue");

  rule([[870, 63], [870, 903]], "gold", 1.4, "double");
  const mid = 1120;
  text(mid, 245, "Survivors on Earth", 32);
  text(mid, 281, "Two histories reach the expedition", 19, "caption");

  // Rock strata and a submerged hull distinguish the refuges even in Ink.
  const shaft = 1000, sea = 1240;
  for (let i = 0; i < 4; i++) {
    const h = 334 + i * 15;
    rule([[914, h + 2], [968, h - 9], [987, h]], "gold", 2);
    rule([[1013, h], [1045, h + 4], [1086, h - 6]], "gold", 2);
  }
  rule([[987, 314], [987, 390], [1054, 390]], "gold", 3);
  rule([[1013, 314], [1013, 374], [1054, 374]], "gold", 3);
  for (let i = 0; i < 5; i++) rule([[997, 326 + 12 * i], [1003, 326 + 12 * i]], "gold", 1.4);
  for (let i = 0; i < 2; i++) {
    rule(Array.from({ length: 61 }, (_, j) => [sea - 90 + 3 * j, 322 + i * 11 + Math.sin(j * Math.PI / 6) * 4]), "teal", 1.6);
  }
  const hull = arc(sea, 376, 58, 14, 0, 360, 44).map(p => p.map(round));
  spec.push({ mark: "shape", points: hull, fill: "teal", tint: "teal", weight: 2 });
  rule([[1224, 362], [1229, 354], [1248, 354], [1249, 362]], "teal", 2);
  rule([[1184, 374], [1170, 364], [1170, 388], [1184, 378]], "teal", 2);
  rule([[1243, 354], [1243, 346], [1250, 346]], "teal", 1.6);
  card(shaft, 432, 202, 58, "Rufus’s people", 23, "gold", "plain",
    claim("mine", "Rufus’s people", "Part Two · Hard Rain · Dinah’s last exchange, then Part Three · the history of the Hole", [8, 13, 6],
      "Rufus tells Dinah he can hear the hymn inside. She imagines her brothers pulling him to safety. Later Sonar’s account gives a history of the community underground. Red’s visitors know the hymn too."));
  card(sea, 432, 205, 58, "Cal’s submarine", 23, "teal", "plain",
    claim("submarine", "Survival at sea", "Part Two · Hard Rain · Cal dives, then Epilogue · the backgrounds of his photographs", [8, 14],
      "Cal sends Ivy a picture from the conning tower. Thousands of years later Arjun points to evidence in the pictures that suggests a wider plan for survival at sea. The size of the undertaking is still uncertain."));

  function contact(x, y, label, report, evidence) {
    spec.push({ mark: "dot", at: [x, y], r: 12, shape: report ? "ring" : "circle",
      label, side: "below", tint: x === shaft ? "gold" : "teal", size: 21, ...evidence });
  }
  rule([[shaft, 463], [shaft, 493]], "gold", 1.5);
  rule([[sea, 463], [sea, 493]], "teal", 1.5);
  contact(shaft, 509, "Diggers inland", false, claim("diggers", "The Diggers", landfall, [13, 1],
    "As the travellers return from the buried truck, armed Diggers confront them. The party learns of the Pingers only after this encounter."));
  card(shaft, 622, 178, 75, "Doc and Memmie", 19, "gold", "plain",
    claim("burial", "Buried together", "Part Three · Doc’s stroke and the burial, p. 754", [5, 13], "The quoted passage gives the Diggers the task of burying Doc and Memmie together where they fell."),
    { text: "The Diggers bury them" });
  contact(sea, 509, "Donno names Pingers", true, claim("donno", "Donno names the Pingers", sonars, [5, 13],
    "Donno mentions the Pingers. He calls for Sonar Taxlaw, a member of his own community."));
  contact(sea, 598, "Sonar tells their story", true, claim("sonar", "Sonar’s account", beach + " · the three deluges", [6],
    "Sonar attributes three Deluges to the Pingers, of fire, water and life. She has watched from above while senior members of her clan made contact. Arjun’s question makes the limits of her knowledge clear."));
  contact(sea, 687, "Pingers at the coast", false, claim("pingers", "The Pingers", beach + " · Cal’s photograph", [6],
    "Three Pingers come to inspect Cal’s picture in Einstein’s hands. One embraces Sonar. Another examines Ty’s sleeve and laughs when Ty mimics the gesture."));
  spec.push({ mark: "key", at: [909, 682], items: [{ shape: "ring", text: "Report" }, { shape: "circle", text: "Meeting" }], size: 18 });
  card(mid, 766, 403, 49, "Talks aboard Ark Darwin", 20, "teal", "plain",
    claim("darwin", "Neutral water?", "Epilogue · the flooded hull off the cove", [14],
      "The land agreement with the Diggers leaves the water outside Red’s claim. Blue officials and the Pingers can meet afloat even as a Red force gathers on the beach."));
  card(mid, 850, 401, 88, "From nine to thirteen", 29, "red", "round",
    claim("proposal", "Ty’s proposal", future, [14], proposal),
    { text: "Ty, Sonar and Einstein imagine another party", line: "dashed", weight: 1.9 });

  write({
    id: companion + "-council", name: "Luisa’s seat",
    note: "Count eight women in the Banana and follow seven spokes to their descendants. Each outer name in italics identifies a member of the later Seven. Luisa has a seat and a public memory. Two more histories enter from the mines and the sea.",
    limits: "The arrangement is imaginary. Spokes summarise descent across five millennia. The small names belong to the meeting on Cradle. The dots at right distinguish reports from meetings. The dashed box describes a conversation at a meal aboard Ark Darwin. No expanded delegation has yet been assembled.",
    geography: { chart: "diagram", archetype: "board", cartouche: [mid, 113], subtitle: "Who counts after the Hard Rain?", spec },
  });
}

seats();
