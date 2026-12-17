// node tools/generators/early-novels.js [data/early-novels-VIEW]
// Two different scales of movement through an institution.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { writeSheet, writeJSON } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { shores, streams } = require("../kit/map");
const { fitProjection, project } = require("../fit-projection");
const plates = require("../../data/plates/stephenson.json");
const locations = require("../../data/volume-locations.json").zodiac;

const group = "early-novels", ride = group + "-zodiac";
const U = "The Big U", Z = "Zodiac";
const [sample, transcription, index] = plates["the-big-u"].sources.map(([credit, url]) => url || credit);
const [grove] = plates.zodiac.sources[0].slice(1);
const red = "#b04b2d", blue = "#416470", gold = "#b68238", paper = "#efdfba";
const { line, box, shape, times, ring } = K;

function write({ id, title, name, sources, mapSources = [], note, limits, geography, routes = [], anchors, ...rest }) {
  if (geography.survey) {
    const used = new Set(routes.flatMap(r => r.refs));
    const ordered = sources.filter((_, i) => used.has(i));
    for (const entry of [...routes, ...routes.flatMap(r => r.visits)])
      entry.refs = entry.refs.map(i => ordered.indexOf(sources[i]));
    sources = ordered;
  }
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  // The kit checks web links. Also retain the printed citation, in order,
  // where the chronology cites a passage with no public link.
  const { spec } = writeSheet(dir, {
    id, name, title, category: "Science fiction", author: "Neal Stephenson",
    companion: group, preview: [0, 0, 1400, 960], note,
    sources: sources.filter(s => s.startsWith("https://")), geography: { ...geography, sources: [...sources, ...mapSources] },
    books: [{ title, sources, limits, routes }], ...rest,
  });
  if (anchors) {
    // Restore symbolic points after the kit checks literal coordinates.
    const at = p => Object.keys(anchors).find(key => anchors[key] === p) || p;
    const settlements = Object.fromEntries(Object.entries(rest.places.settlements)
      .map(([name, spot]) => [name, { ...spot, at: at(spot.at) }]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), { ...rest.places, settlements });
    writeJSON(path.join(dir, "passages.json"), rest.passages.map(p => ({ ...p, via: p.via.map(at) })));
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(bytes < plateLimit(world), id);
  console.log(id, bytes, plateLimit(world));
}

function walk(name, note, refs, visits) {
  return { name, major: true, tint: red, note, refs, stops: visits.map(v => v.place), visits };
}
function visit(id, place, label, locator, note, links, refs = [0]) {
  return { id, place, label, locator, note, refs, links: links.map(([label, hash]) => ({ label, hash })) };
}
const leg = (from, to, ...via) => ({ from, to, via, directed: true });
const spot = (at, ...offset) => ({ at, offset, major: true });
const caption = (x, y, size, kind = "chamber", angle = 0) => ({ at: [x, y], size, kind, angle });
const cross = (a, w) => [[-w,-a],[w,-a],[w,-w],[a,-w],[a,w],[w,w],[w,a],[-w,a],[-w,w],[-a,w],[-a,-w],[-w,-w]];
const survey = { chart: "land", survey: true, climate: "none" };
const sept = "First semester · September · ";
const toTime = (id, event) => "#" + id + "-timeline?event=" + event;

// Section references avoid assuming pagination in the two transcriptions.
const citeU = section => "Neal Stephenson, The Big U (1984) · " + section;
const uSources = [sample, transcription, index,
  citeU("September · the Plexus, the mall and Casimir’s migraine"),
  citeU("September · the piano in Emeritus Row and the oxygen cylinder"),
  citeU("September and October · E12S, the wing meeting and Sarah’s forest"),
  citeU("October to December · Project Spike, the meatloaf and the flooded lab"),
  citeU("December · the Big Flush, the tree and Virgil’s parallel pipes"),
  citeU("January · the White Priest, Steven Wilson and the uncharted passage"),
  citeU("February section · the strike party and plans for March 31"),
  citeU("March 31 · the expedition, the light barrier and the dissection"),
  citeU("April · Krupp’s tour of E Tower and the ambush"),
  citeU("April · Fred Fine and the APPASMU in the kitchens"),
  citeU("April · from E12S to the Women’s Center and the courts"),
  citeU("April · the partition of the Plex and the sixth-floor lobbies"),
  citeU("April and May · Sarah’s broadcast, the dump and the city sewer"),
  citeU("May · the Greathouse Organ and the aftermath"),
  citeU("November · Sarah’s appointment with Krupp beneath C Tower"),
];

// Each strip traces a separate trip. The same site can appear from different
// approaches. Only changes in level explicitly given in the scene get steps.
function profiles(id, rows, { start, pitch, left, right, side = false }) {
  const settlements = {}, titles = {}, routes = [], passages = [], strokes = [];
  rows.forEach(([key, name, note, items], i) => {
    const y = start + i * pitch;
    const tint = [blue, red, "#836137"][i % 3];
    const pts = items.map(([, , , , rise = 0], j) =>
      [K.round(left + j * (right - left) / (items.length - 1)), y - rise]);
    const curve = [];
    const visits = items.map(([place, ref, locator, account, rise, event], j) => {
      const p = pts[j], prev = pts[j - 1];
      assert.ok(!settlements[place], place);
      settlements[place] = { at: p, offset: [0, side ? 18 : (j % 2 ? -13 : 22)] };
      if (prev) {
        const x = K.round((p[0] + prev[0]) / 2);
        const bends = p[1] === prev[1] ? [[x, p[1]]] : [[x - 7, prev[1]], [x + 7, p[1]]];
        passages.push(leg(items[j - 1][0], place, ...bends));
        curve.push(...bends);
      }
      curve.push(p);
      const link = event ? [["Find this scene in time", toTime(id, event)]] : [];
      return visit(key + "/" + place.toLowerCase().replace(/[^a-z0-9]+/g, "-"), place, place, locator, account, link, [ref]);
    });
    const refs = [...new Set(visits.map(v => v.refs[0]))];
    routes.push({ ...walk(name, note, refs, visits), tint });
    const mid = (left + right) / 2;
    if (side) {
      titles[name] = caption(118, y + 7, 16, i % 3 === 1 ? "warning" : "chamber");
    } else {
      titles[name] = caption(mid, y - 43, 17, i % 3 === 1 ? "warning" : "chamber");
      const half = name.length * 4.4 + 14;
      for (const run of [[left - 25, mid - half], [mid + half, right + 25]])
        strokes.push(line(run.map(x => [x, y - 49]), 1.2, "guide"));
    }
    const [x, end] = pts.at(-1);
    strokes.push(shape(K.ribbon(curve, 3.4), "roof", tint),
      shape([[x+9,end-6],[x+22,end],[x+9,end+6]], "roof", tint));
  });
  return { routes, passages, settlements, titles, strokes };
}

function campusWalks() {
  return profiles(group, [
    ["arrival", "September  ·  From the Plexus to D",
      "Casimir helps Sarah with a housing problem. Bud meets Casimir outside and sees him all the way to his room.", [
        ["Housing desk", 0, sept + "Mrs. Santucci and the forms", "Casimir helps Sarah decode her door number. His own assignment is a single in D Tower.", 0, "line"],
        ["Wastebasket", 3, sept + "the Plexus", "He spreads his map over a bin lid. The colored intersections offer him what looks like an efficient route."],
        ["Lift bank", 3, sept + "moving day", "The parents and their bundles crowd the lifts. The adjacent stairs look inviting.", 0, "crowd"],
        ["Fire stairs", 3, sept + "one-way doors", "From the lower levels he cannot get back inside through the stair doors.", 0, "locked"],
        ["Embankment", 3, sept + "above the Turnpike", "Bud and Casimir emerge from separate fire doors above the road. The plan at left follows their walk."],
        ["Mall doors", 3, sept + "the main entrance", "The pair pass through revolving doors on the Parkway side into the mall.", 0, "south"],
        ["ID booths", 3, sept + "the long escalators", "They ride to the third floor and the guards wave them past the turnstiles.", 8],
        ["D single", 3, sept + "the migraine", "When Casimir can barely see, Bud takes his arm and leads him to his bed.", 8, "bed"],
      ]],
    ["oxygen", "September  ·  Oxygen for Sharon",
      "The return trip from a lab makes Casimir carry a cylinder up two flights. He finds a lift on a second trip.", [
        ["Sharon’s office", 4, sept + "the piano", "The piano has broken through the ceiling. Bert Nix stays with the injured professor as Casimir runs for help.", 7, "piano"],
        ["Hall corner", 4, sept + "a collision", "Virgil is already on his way to investigate the crash when Casimir collides with him."],
        ["Gas stores", 4, sept + "the master key", "Virgil unlocks a lab. Together they strap an oxygen bottle to a cart.", -7],
        ["Stair foot", 4, sept + "two floors down", "The cart is no use without a freight lift. Casimir shoulders the load.", -7],
        ["Wreckage", 4, sept + "Sharon’s side", "Back beside Sharon, Casimir releases the gas. Virgil deals with a fire in the pipe ash.", 7],
        ["Burrows lift", 4, sept + "second run", "Casimir returns to the science bloc for a regulator and more oxygen. This time he finds a lift.", -7],
        ["Oxygen tent", 4, sept + "waiting for the ambulance", "An improvised tent serves until the ambulance crew takes Sharon away.", 7],
      ]],
    ["forest", "September to October  ·  Sarah’s forest",
      "Follow the borrowed colors from a communal project to a private wall, then trace the search for a finer brush.", [
        ["E12 lobby", 5, sept + "move-in", "Wing residents greet Sarah at a card table as she comes through the stair door with her bags."],
        ["Room 49", 5, sept + "the double", "Her assigned roommate lives with a boyfriend in A Tower. Sarah has the dark, symmetrical room to herself."],
        ["Study lounge", 5, sept + "wing meeting", "Sarah walks down the hall in the second week. Almost everyone else at the meeting wears a bathrobe."],
        ["Paint closet", 5, "October · before sunrise", "Abandoning the laundry, she finds paint left from the wing’s Castle in the Air."],
        ["Forest wall", 5, "October · the mural", "Back in her room she mixes a range of greens and paints right over the light fixture.", 0, "forest"],
        ["Sears", 5, "October · mall errand", "To add branches to her wall she goes down to buy fine brushes and black paint.", -9],
        ["Cafeteria line", 5, "October · return from the mall", "She passes a long queue and the smell of food without stopping to eat."],
        ["Sarah’s bed", 5, "October · looking at the forest", "She sits back to inspect the patches of color. The work can go on indefinitely."],
      ]],
    ["spike", "October to December  ·  Casimir’s sample",
      "The first rats come from a trap. A later test of the food gives Casimir an answer just as water breaks into the lab.", [
        ["Box trap", 6, "October · Project Spike, day three", "Casimir finds six live rats in his trap near the Cafeteria despite the poison scattered there.", 6],
        ["Physics lab", 6, "October · Sharon’s former lab", "He brings the trap to the Burrows. He has even stored a sleeping bag in the lab.", -6, "trap"],
        ["Cafeteria exit", 6, "December · Savory Meatloaf Night", "After weeks of sampling, Casimir gets a slice of meatloaf past the guards in his sock.", 6],
        ["Lab terminal", 6, "December · the analysis", "The result persuades him there is rat meat in the food. Water starts coming through the walls.", -6, "meat"],
        ["Freight door", 6, "December · opposite the lab", "Looking for the maintenance crew, he finds water and sparks in the elevator shaft. He leaves the doors open for drainage.", -6],
        ["Neutron source", 6, "December · storage wall collapse", "Back inside, he sees the water carry his source out of the room and across the hall.", -6],
        ["Shaft lip", 6, "December · after the torrent", "He looks into the dark and thinks he hears an alarm far below. He cannot see where the source has gone.", -6, "loss"],
      ]],
    ["priest", "January  ·  Virgil leaves the game",
      "Virgil’s escape from the rats takes him beyond the sewer plan. The final doors are within sight, beyond his hiding place.", [
        ["Spiral stair", 8, "January · mustering for the game", "Playing the White Priest, Virgil brings the flashing Sceptre underground.", 8],
        ["Sewer main", 8, "January · Steven’s screams", "Separated from the others, he starts back toward Steven. A swarm turns him the other way.", -6],
        ["Left branch", 8, "January · the apparent dead end", "Running his hand along the left wall, he finds a turning missing from the plans.", -6],
        ["Rat junction", 8, "January · the Sceptre", "The flash clears a small space around him. He edges away from the press of animals.", -6, "rats"],
        ["Bat passage", 8, "January · the headlamp", "A failing lamp reveals a ceiling covered in bats and a floor much easier to cross.", -6, "bats"],
        ["Lookout", 8, "January · sliding doors", "He drops against the wall well short of the lit end. From there he sees armed guards and a cylinder disappear behind steel doors.", -6, "guard"],
      ]],
    ["expedition", "March 31  ·  The return to the tunnels",
      "Virgil leads Bud, Hyacinth, Sarah, Casimir and Fred back below ground. A sample makes the return journey.", [
        ["Burrows", 10, "March 31 · rendezvous", "The six find students still absorbed in research and games despite the strike."],
        ["Pipe room", 10, "March 31 · lowest sublevel", "A freight lift and Fred’s directions bring them to the plumbing. Virgil opens the adjoining room.", -4],
        ["Stair attack", 10, "March 31 · the descent", "One rat holds onto Virgil’s leg. Bud kills it and the party leaves it bagged on the stair.", -7],
        ["Catwalks", 10, "March 31 · sewer mains", "The party keeps to narrow walks along the larger tunnels. Rats use them too.", -9],
        ["Side tunnel", 10, "March 31 · the signal", "The instruments pick up an artificial tone coming from one branch.", -9],
        ["Light barrier", 10, "March 31 · foil on the floor", "The group reaches a frame of lights. Sarah sees only one line of human footprints beyond it.", -9],
        ["Tripod", 10, "March 31 · watch on the doors", "Sarah watches the delivery through binoculars as the counter registers a surge. The party stays outside.", -9, "cart"],
        ["Stair cache", 10, "March 31 · return", "They collect the rat. Three men briefly descend again to test its fellows’ response to sound.", -7],
        ["Lab sink", 10, "March 31 · dissection", "In Sharon’s old lab, the party opens the specimen and can find no heart. Fred’s watch signals midnight.", 0, "heart"],
      ]],
    ["tour", "April 1  ·  Krupp’s tour with Bud",
      "A lift cuts the president off from the press. In the fire stairs Bud meets a friend travelling against the flow.", [
        ["E Tower base", 11, "April · 11.35 a.m.", "Bud is the faculty guide for Krupp’s visit. Sixteen elevators and four fire stairs serve this lobby.", -7],
        ["Ninth floor", 11, "April · the farewell", "The students in the car get off together. One gives Krupp a warning."],
        ["Stalled car", 11, "April · passing twelve", "The lift lurches to a halt below the waiting ambush.", 6, "ambush"],
        ["E13 lobby", 11, "April · above the car", "Krupp and Bud reach the lobby under fire and consider whether to try to hold the wing.", 9],
        ["Landing", 11, "April · descent", "They find Casimir climbing toward Sarah. He means to continue despite the warnings.", 2],
        ["Sixth floor", 11, "April · last flight", "They burst into the main lobby. Armed men wait behind the door and an explosion follows them down the stairs.", -7],
        ["Wall phone", 11, "April · call to twelve", "Bud tries to reach Lucy and Hyacinth. Neither answers.", -7],
      ]],
    ["fine", "April 1  ·  Fred Fine changes vehicles",
      "Fred leaves the cafeteria on foot. A blocked kitchen exit sends his miniature tank straight through the dining room.", [
        ["Mess hall", 12, "April · after noon", "Fred recognizes the wider fighting while still in the Cafeteria and makes for the nearest serving bay.", 0, "riot"],
        ["Steam tables", 12, "April · the serving bay", "He gets over the tables into kitchens already contested by several factions."],
        ["Store lift", 12, "April · warehouse corridor", "A captain holds the elevator at the end of a hallway. Fred leaves food swelling in hot water behind him."],
        ["Tank closet", 12, "April · the Burrows", "The APPASMU waits in storage. News of Krupp’s predicament sends Fred and three others back into the lift in the vehicle.", -9, "tank"],
        ["Potato mound", 12, "April · return upstairs", "The mixture now blocks the elevator exit. The tank goes right through it."],
        ["Vat aisle", 12, "April · back exit", "An overturned vat has sealed the back door with pasta. The crew turns back toward the serving bays."],
        ["Salad bar", 12, "April · SUB bunker", "The crew drives the Axis from its position behind overturned tables and collects abandoned weapons."],
        ["Below E", 12, "April · the rescue", "The tank breaks through glass on its way to E Tower. There it meets Bud and Krupp."],
      ]],
    ["escape", "April  ·  Sarah, Lucy and Hyacinth seek shelter",
      "The roof offers a shortcut to the Union. A refusal at the Women’s Center sends the group into Axis custody.", [
        ["E12S", 13, "April · leaving the wing", "The three leave the twelfth floor together, heading for the Women’s Center.", 9],
        ["Bud’s suite", 13, "April · Lucy’s key", "They rest and borrow clothes, then break the picture window and lower themselves onto the roof."],
        ["Tar City", 13, "April · the roof crossing", "Running across the roof keeps them out of the crowded corridors but exposes them to missiles from above.", -3, "crossing"],
        ["Food stores", 13, "April · hole in the roof", "They descend through the hole and squeeze across the tops of stacked supplies, above a guard.", -8],
        ["Kitchens", 13, "April · steam and partitions", "They pass through the door partly blocked by pasta and reach a service corridor. Four other women join them.", -8],
        ["Union offices", 13, "April · student activities", "The seven pass along a quiet hall toward incense and chanting.", -8],
        ["Women’s Center", 13, "April · Yllas at the door", "They decline the demanded rite of entry. Archers take them into the athletics area.", -8],
        ["Courts", 13, "April · racquetball prison", "An empty court becomes their cell. Their captors have overlooked their weapons and the prisoners break out.", -8, "courts"],
        ["GASF lines", 13, "April · fourth-floor outpost", "Sarah asks Fred for shelter for the refugees and access to the Science Shop. He gives her a platoon.", -8],
      ]],
    ["last", "May  ·  The last trip in the APPASMU",
      "Bud, Casimir and Fred approach the dump in the tank. Only two ride it out to the city sewer.", [
        ["Railgun", 15, "May · Sarah’s broadcast", "The team waits below while Sarah directs an evacuation above. The first fifty feet of the tunnel hold the gun.", -7],
        ["Foil field", 15, "May · final approach", "The tank moves through the long stretch of foil and parks twenty feet short of the lights.", -7],
        ["Spotlights", 15, "May · after the shot", "The crew destroys the barrier and follows the rats toward the opening.", -7],
        ["Dump door", 15, "May · the breach", "Fred climbs out after a fleeing man. Bud cannot tell whether he wants to save him or kill him.", -7, "breach"],
        ["City sewer", 15, "May · turning back", "Casimir turns the vehicle away from the dump. He and Bud reach the municipal network as the organ continues playing.", -7],
        ["Manhole", 15, "May · first light", "Guardsmen wait at the opening and pull them up to the street.", 3],
        ["Street reunion", 15, "May · dawn", "Their friends are waiting about half a mile from the Plex. Bud hears the organ and the generators coming into accord.", 3, "street"],
      ]],
  ], { left: 590, right: 1310, start: 99, pitch: 89 });
}

function traces(events) {
  const byId = Object.fromEntries(events.map(e => [e.id,e]));
  const refs = items => [...new Set(items.flatMap(e => e.refs))];
  return {
    links: rows => rows.map(([from,to,kind,note,options]) => {
      const pair = [byId[from],byId[to]];
      return { from,to,kind,note, books: pair[0].books, refs: refs(pair),
        locator: pair.map(e => e.locator).join(" · "), ...options };
    }),
    journeys: rows => rows.map(([name,note,ids]) => {
      const items = (typeof ids === "string" ? ids.split(" ") : ids).map(id => byId[id]);
      return { name,note,refs: refs(items),stops: items.map(e => e.name) };
    }),
  };
}

function plex() {
  // The roof in plan. No assignment of a letter to a compass point.
  const x = 134, y = 150, side = 660, c = x + side / 2, mid = y + side / 2;
  const door = c + 126, gutter = 64, east = x + side + gutter;
  const a = {
    north: [door, y], out: [door, y - gutter], ne: [east, y - gutter],
    east: [east, mid], se: [east, y + side + gutter],
    around: [door, y + side + gutter], south: [door, y + side],
  };
  const plan = [
    shape(box(x, y, side, side), "masonry", "#d0bb95", "diagonal"),
    shape(box(x + 11, y + 11, side - 22, side - 22), "cutaway", paper),
    // Three block intervals, shown on a dimension line rather than as streets.
    line([[x - 51, y], [x - 51, y + side]], 1.7),
    times(4, i => line([[x - 61, y + side * i / 3], [x - 41, y + side * i / 3]], 2.2)),
    times(9, i => {
      if (i === 4) return null;
      const px = x + 94 + (i % 3) * (side / 2 - 94), py = y + 94 + Math.floor(i / 3) * (side / 2 - 94);
      return K.place(K.group(
        shape(cross(76, 20), "foundation", blue),
        shape(cross(69, 13), "roof", "#7b9b9c", "horizontal"),
        shape(box(-13, -13, 26, 26), "interior", paper),
        [0, 90, 180, 270].map(turn => K.place(line([[0, 18], [0, 64]], 1, "guide", 1.5), 0, 0, { turn })),
      ), px, py);
    }),
    // At full extent the two right angles matter more than a line indoors.
    shape(K.ribbon(Object.values(a), 12, 12), "roof", red),
    [[east, mid - 90, 0], [708, y - gutter, -90], [708, y + side + gutter, 90]]
      .map(([px, py, turn]) => K.place(shape([[-19,-18],[0,13],[19,-18]], "roof", red), px, py, { turn })),
    [y, y + side].map(py => shape(box(door - 16, py - 6, 32, 12), "metal", gold)),
    [mid - 80, mid + 75].map(py => line([[c - 135, py], [c + 135, py]], 1.3)),
  ];
  // A section through one of the eight. Only the number of storeys is scaled.
  const top = 222, pitch = 17, deck = top + 25 * pitch, grade = deck + 6 * pitch, bottom = grade + 3 * pitch;
  const section = [
    line([[937, 145], [937, 900]], 1, "guide"),
    shape(box(1003, top, 148, deck - top), "masonry", "#8ba4a0"),
    shape(box(1050, top, 54, deck - top), "foundation", blue, "diagonal"),
    times(25, i => {
      const py = top + i * pitch;
      return [line([[1003, py], [1151, py]], i % 5 === 0 ? 2 : 0.9),
        [1008, 1110].map(px => shape(box(px, py + 5, 36, 7), "glass", "#dfcfab"))];
    }),
    shape(box(962, deck, 230, grade - deck), "masonry", "#c49051"),
    shape(box(962, grade, 230, bottom - grade), "foundation", "#836548", "diagonal"),
    times(10, i => line([[962, deck + i * pitch], [1192, deck + i * pitch]], i % 3 ? 0.9 : 1.7)),
    line([[949, grade], [1350, grade]], 2.8),
    [[top, deck, 1170], [deck, grade, 1205], [grade, bottom, 1205]].map(([y1, y2, px]) =>
      line([[px, y1], [px + 9, y1], [px + 9, y2], [px, y2]], 1.4)),
  ];
  const visits = [
    visit("casimir/north", "North exits", "Out through the north", sept + "the exits",
      "Casimir Radon, a junior physics transfer, wants D Tower. A crowd at the elevators and locked doors in the stairwell send him outside.",
      [["Why the stairs fail", toTime(group, "locked")]]),
    visit("casimir/east", "East face", "Around the east face", sept + "outside the Plex",
      "The long wall gives the scale of his walk. Three blocks separate the north and south sides. The roof stays out of his sight.",
      [["What lives on the roof", toTime(group, "roof")]]),
    visit("casimir/south", "South entrance", "Back indoors", sept + "the south entrance",
      "Casimir comes in on the opposite side. His destination gives the detour its point, but this walk ends at the door.",
      [["Who later holds D Tower", "#" + group + "-towers?item=gasf"]]),
  ];
  const walks = campusWalks();
  const at = ([px, py]) => [K.round(42 + px * 0.43), K.round(198 + py * 0.43)];
  const anchor = Object.fromEntries(Object.entries(a).map(([name, point]) => [name, at(point)]));
  const streets = [
    [209, 599].map(py => [line([[35,py],[470,py]], 1.7), line([[35,py+7],[470,py+7]], 1.7)]),
    [467, 476].map(px => line([[px,209],[px,266],[px+7,312],[px,404],[px,606]], 1.5)),
    [306, 489].map(py => line(K.smooth([[384, py],[456, py],[470, py+19],[495, py+14],[490, py-6],[470, py-8]]), 1.2)),
    line([[35,616],[478,616]], 1.2, "guide"),
  ];
  write({
    id: group, title: U, name: "Outside the Plex",
    sources: uSources.slice(0, 16),
    note: "The plan follows Casimir and Bud from the Turnpike around the east face to the Parkway. The section counts floors in one of eight residences. At right, read each trip from left to right. A step marks a climb or descent. The same room may appear in several trips.",
    limits: "The plan fixes no tower letters or exact door positions. The strips give sequence, with no common scale for distance or height. Later scenes follow an English transcription of uncertain edition. The months and episode titles identify the passages.",
    geography: { ...survey, cartouche: [202, 69], compass: [455, 111], panels: { x: [540] } },
    anchors: anchor, scene: K.group(streets, K.place(K.group(plan),42,198,{ scale: 0.43 }),
      K.place(K.group(section.slice(1)), -353, 530, { scale: 0.46 }), walks.strokes),
    places: {
      regions: { "Plex plan and section": [0,0,540,960], "Trips through the Plex": [540,0,860,960] },
      settlements: {
        "North exits": spot(anchor.north, -16, -14), "East face": spot(anchor.east, 0, 30),
        "South entrance": spot(anchor.south, -15, 21), ...walks.settlements,
      },
      titles: {
        "Turnpike": caption(139, 234, 16), "Reagan Parkway": caption(144, 584, 16),
        "Three blocks": caption(52, 405, 15, "tier", -90), "September": caption(242, 362, 11, "tier"),
        "Bound for D": caption(242, 390, 19), "Crowded lifts": caption(242, 408, 14,"warning"),
        "Locked doors": caption(242, 424, 14,"warning"), "Eight residences": caption(242, 453, 11,"tier"),
        "Tower section": caption(345, 679, 23),
        "25 storeys": caption(345, 716, 18), "Four wings of 160 ft": caption(345, 745, 17),
        "Base above grade · 6": caption(345, 852, 16), "Below grade · 3": caption(345, 899, 16),
        ...walks.titles,
      },
    },
    routes: [walk("Casimir Radon", "September · The north exits offer a way to the south entrance when the elevators and stairs fail him.", [0], visits),
      ...walks.routes],
    passages: [leg("North exits", "East face", anchor.out, at([door + 26, a.out[1]]), at([east - 26, a.ne[1]]),
      anchor.ne, at([east, a.ne[1] + 26])), leg("East face", "South entrance", at([east, a.se[1] - 26]),
      anchor.se, at([east - 26, a.se[1]]), at([door + 26, a.around[1]]), anchor.around), ...walks.passages],
  });
}
plex();

const track = (id, label, sublabel, tint) => ({ id, label, sublabel, tint, kind: "thread" });
const tick = (t, label, segment) => ({ t, label, segment, major: true });
const scale = (id, n, unit) => ({ unit, segments: [{ id, mode: "linear", t0: 0, t1: n + 1, weight: 1 }] });
function series(title, rows) {
  return rows.map(([id, track, name, locator, note, ref = 0, kind = "milestone"], i) =>
    ({ id, track, name, locator, note, refs: [ref], kind, major: true, readingOrder: i + 1, books: [title] }));
}
const page = p => "Steve’s The Big U Page · reader’s index, p. " + p;
function semester() {
  const events = series(U, [
    ["breaker","sound","Two stereos","The Go Big Red Fan · the first simultaneous start, mid-September",
      "Klein and Fenrick reach the room together. Their stereos trip the breaker and neither will leave his post to reset it. A fire drill finally drives both roommates out.",21],
    ["leadwire","sound","A second circuit","The Go Big Red Fan · Fenrick’s extension cord",
      "Fenrick runs a cord fifty feet into the Social Lounge. He can now black out his rival’s stereo without losing his own, but Klein can reach the plug. That leaves them competing on volume.",21],
    ["bass","sound","A bass line","The Go Big Red Fan · Klein plays Bach against the guitars",
      "Bud remembers a bass line coming home to the same low note again and again. A chair can creep across a room while the hallway resonates. He knows the length of that hall and will tell us how he measured it.",21],
    ["line", "student", "Two strangers", sept + "registration line and Monitor caption",
      "Sarah Jane Johnson, the student president, waits with Casimir. He gives his year as junior and his subject as physics."],
    ["goal", "building", "D Tower", sept + "the housing towers",
      "Casimir has a letter to aim for among eight residences. Each rises twenty-five storeys above the base."],
    ["crowd", "student", "Crowded lifts", sept + "the elevators",
      "The wait looks long enough to make the stairs worth trying."],
    ["locked", "student", "Locked doors", sept + "the stairwell",
      "A different obstacle rules out Casimir’s next choice. The doors block the way through.", 0, "divergence"],
    ["north", "student", "North exits", sept + "the north side",
      "The transfer student steps outside to get across the university."],
    ["roof", "building", "Tar City", sept + "the exterior walk, roof description",
      "While Casimir walks below, the narrator describes rats and roaches up on the roof. Casimir cannot see them from here.", 1, "revelation"],
    ["south", "student", "South entrance", sept + "after the east face",
      "Bud and Casimir pass through a row of revolving doors. Escalators take them to a third-floor identity check."],
    ["bed","student","D at last",sept + "the migraine",
      "Casimir can no longer see well enough to find his room. Bud takes his arm, leads him there and draws the blinds.",3],
    ["bennett","system","A dismissal",sept + "Virgil’s account of Paul Bennett at the Computing Center",
      "After discovering a gifted intruder the Center puts him to work. Its precautions on firing him come too late. In Virgil’s story the Worm first makes itself felt about a week after Bennett loses his job.",22],
    ["alumni","system","Montana",sept + "Bud recalls sitting in on a later session",
      "The Worm has eaten alumni records indexed under states starting with M. Virgil recovers some Montana entries from an illicit game. The office gets the results on payroll forms, a small salvage from two sorts of disorder.",22],
    ["empty","system","Empty rooms",sept + "back on the first night of the school year",
      "The narrator returns from the night of the alumni rescue to Virgil’s first session of the year. He assigns rooms to fictitious residents so that several real rooms around the Plex will be free for his own use.",22],
    ["room","council","E12S",sept + "Sarah’s double",
      "The student president discovers that her assigned roommate lives in A Tower. She can have both halves of their room.",5],
    ["piano","student","The piano",sept + "Sharon’s office",
      "A piano comes through the ceiling, leaving Sharon badly injured and the room open to the sky.",4],
    ["oxygen","student","Two flights",sept + "the cylinder",
      "Virgil’s key gets the men into a lab. With no freight elevator to help, Casimir carries oxygen upstairs to Sharon.",4],
    ["kitten","student","The library","October · Casimir remembers his errand at the serials desk",
      "A call and a two-week wait bring Casimir to the Library before daybreak. He leaves with what looks like a shipment of microfilm. At the bottom of the box is the kitten he calls Spike.",23],
    ["tape","system","Spike’s room","October · the canister in the Science Shop",
      "Afraid the B-men will poison Spike, Casimir asks Virgil for help. Virgil gives him a tape meant to exempt his room and admits to a longer contest with the Worm. He cannot guarantee the workers will follow the list.",23],
    ["forest","council","A forest","October · Sarah’s wall",
      "Sarah borrows the colors of her wing’s Castle in the Air. She wants a room that will remind her of the world outside.",5],
    ["trap","below","Six rats","October · Project Spike, day three",
      "With Sharon in a coma, Casimir has taken over his lab. He transfers rats there from a trap near the Cafeteria.",6],
    ["plot","below","An odd result","October · the strip of paper in the Science Shop",
      "The morning after Casimir catches the rats, Virgil checks the machine’s trace against his reference book. He is startled at the amount of poison the rats have survived. The risk to the kitten has become a question about the food supply.",6],
    ["cord","sound","Angel steps in","October · the organ tape and the new album",
      "Klein answers Fenrick’s rock music with a recording of Bach. Angel tears the long cord apart. The circuit serving the wing’s public spaces fails, leaving the end of Klein’s fugue audible down the hall.",24],
    ["joint","council","Two houses","November · joint meeting on student funds",
      "The Student Senate speaks for the residential wings. The Activities Council brings the clubs seeking funds. Sarah has to work with both in a room where the rival blocs of SUB and TUG nearly cancel each other out.",25],
    ["curves","system","Bad graphs","November · the Megapub before Sarah’s appointment",
      "Casimir wants to give Sarah statistical support for the proposed budget. Something else has appeared on his printout. He suspects the Worm but keeps his promise to Virgil and lets Sarah think it is an ordinary error.",25],
    ["bloc","council","Beneath C","November · Sarah’s meeting with Krupp",
      "Wood paneling, living plants and windows that open distinguish the administrative offices beneath C Tower from the rest of the Plex.",17],
    ["mark","sound","A burn mark","November · the boundary in the shared room",
      "A gust from the fan sends a visitor’s cigar over the line dividing the room. The scorch mark is on Fenrick’s side. A quarrel about whose job it is to clean it lasts nearly a week.",24],
    ["ash","sound","Ashes","December · Klein’s return from Thanksgiving",
      "Behind a door sealed with tape, Fenrick has vacated his side and left the fan to blow cigar ash over Klein’s belongings. The room rules offer no remedy. Klein begins planning a retaliation.",24],
    ["pipes","building","E Tower’s pipes","December · the television cue · " + page(137),
      "Klein’s allies flush on the same television cue. The cold water fails and steam pours from Fenrick’s stall.",7],
    ["fire","building","A burning tree","December · the elevator fire",
      "Someone sends a burning tree down in a lift. The fire hose near Bud’s suite yields only air.",7],
    ["meat","below","Meatloaf","December · Casimir’s terminal",
      "The meatloaf sample yields the result he has sought for weeks. He reads the high carbon-14 level as evidence of rats in the food.",6],
    ["loss","below","Source lost","December · the storage wall gives way",
      "Casimir opens the freight shaft to drain the flood. A wave sweeps the neutron source out of his lab.",6],
    ["valves","building","Second supply","December · Virgil at the city mains",
      "Eight uses of his master key get Virgil to the controls. He switches the Plex to the parallel supply.",7],
    ["paperdam","system","A paper dam","December · the flood reaches the Computing Center",
      "As water closes in on the Janus 64, Fred Fine organizes a chain to pass boxes of printer paper down from the storeroom. The paper soaks up the water while Consuela shuts the drives down.",26],
    ["third","system","A third pipe","December · Fred’s return to the storeroom wall",
      "Fred feels three pipes and cannot account for one that seems idle. The leak dies away. Now the third pipe vibrates and grows cool. Fred reads a portent in the change whose cause the other scenes have already supplied.",26,"discovery"],
    ["rats","below","Rats at a junction","January · Virgil in the tunnels, junction",
      "Virgil encounters rats underground. Nothing here identifies them with the animals the narrator described in September.",1,"discovery"],
    ["bats","below","Bats overhead","January · tunnel chase, side passage",
      "The side passage brings Virgil under bats. The change of scene gives us a second encounter.",1,"discovery"],
    ["guard","below","Steel doors","January · beyond the bat passage",
      "An armed detail moves a cylinder through doors missing from the plans. Virgil watches from the floor of the tunnel.",8],
    ["resign","council","Resignation","February · first sentence, looking back to January 1",
      "The narrator reports that Sarah has resigned her student office. The date goes back to the start of the previous month.",18],
    ["sign","sound","At dusk","February · the history of the Big Wheel sign",
      "The oil company has moved out of its old building but the sign still comes on at dusk. From the Plex the spokes appear against the sky. The narrator recalls how a view of this spectacle became a point of pride for certain wings.",27],
    ["little","sound","Little Wheel","February · the meeting of the hearers",
      "Dex Fresser carries in a window fan with glowing blades. He says he found it in the steam of a shower room before Christmas. What the reader knows as Fenrick’s fan has become a portable version of the sign.",27],
    ["strike","council","Strike","February section · the walkout",
      "After the MegaUnion walkout Bud sees more of his friends at his suite. He throws them a strike party.",9],
    ["measure","sound","Half a hall","February · Bud’s strike party, after the trip into the hall",
      "Klein and Bud return with a measurement. Each half of the corridor between the fire doors and the ends is sixty-four feet three inches long. Klein names the note the two halves have in common.",28],
    ["party","student","Project Spike","Strike party · Virgil’s question · " + page(201),
      "Virgil questions Casimir about his lost source. He suspects the secret activity underground may be more important to the rats than the accident.",9],
    ["date","student","A date set","Strike party · Hyacinth’s questions",
      "Virgil describes what he saw underground. With Hyacinth pressing for specifics, the group chooses March 31 for its expedition.",9],
    ["edict","council","Year cut short","February section · seventh day of the strike",
      "The trustees grant credit for unfinished courses and tell everyone to leave by the end of March. Krupp confirms the shutdown on television. Many students take it for a bluff and anyone visibly moving out runs a risk.",28],
    ["muster","below","A real army","February section · the gathering before the expedition",
      "A command over loudspeakers and the appearance of giant rats bring the game into the tunnels in earnest. Klystron asks the assembled players if he has a Grand Army. The reply echoes back four times.",29],
    ["cart","below","A delivery","March 31 · Sarah at the binoculars",
      "From the tunnel the party sees a cylinder go through the doors during a scheduled waste pickup. The Geiger counter responds.",10],
    ["heart","below","No heart","March 31 · Sharon’s lab",
      "The dissection of their rat leaves everyone looking at vessels with no heart between them. Fred’s watch beeps at midnight.",10,"discovery"],
    ["compact","sound","Dex speaks","April · back to the E13S party during the expedition",
      "Dex has the window uncovered and studies Big Wheel. In an amplified address he announces an alliance with SUB. The residents of D Tower figure in his account as a threat to the sign.",30],
    ["croom","building","C22W","April · the fire on March 31",
      "Security is called to a storage room packed with the possessions of Bert Nix. By the time anyone comes the room has caught fire. The narrator first treats the occupant’s death as settled.",31],
    ["shaft","below","Lift blocked","April 1 · the platform and the concrete deliveries",
      "Virgil takes action at the service lift to the waste site. Concrete cuts off the shaft. The occupiers still have the dump and the university above them, but their way out has narrowed to the tunnel.",32],
    ["ambush","building","Lift ambush","April 1 · Krupp’s tour",
      "Above the twelfth floor the lift halts. Krupp and Bud use the roof hatch and climb up to the thirteenth-floor lobby.",11],
    ["riot","building","Cafeteria","April 1 · the fight at lunch",
      "In the midst of the fighting Fred recognizes the strategic value of the kitchens. He heads over the serving tables.",12],
    ["tank","building","APPASMU","April · Fred at the controls",
      "Fred brings the armored vehicle up from the Burrows. A blocked back exit forces him to cross the Cafeteria to get to E.",12],
    ["crossing","council","Across the roof","April · Bud’s picture window",
      "Lucy, Sarah and Hyacinth avoid crowded corridors by running over Tar City and descending through a hole into the food stores.",13],
    ["courts","council","Courts","April · the Women’s Center and the prison",
      "The women are taken to a racquetball court. The guards fail to disarm them. After the escape Sarah negotiates passage through Fred’s lines.",13],
    ["partition","building","Who holds D?","April · tower entrances · " + page(271),
      "The GASF holds D, the administration B and C, the Axis E and F and TUG the last three. A few people in a sixth-floor lobby can control a whole tower.",14,"revelation"],
    ["batsup","building","Five floors","April · the displaced residents of E Tower",
      "Garbage accumulates in shafts and stairwells. Insects come through the broken windows and bats follow the insects. Looking ahead to the end of the crisis, Bud counts the top five floors of E Tower given over to bats.",14],
    ["shop","system","Twenty guests","April · living in the Science Shop",
      "Some twenty people share the laboratory burners and sleep on benches or the floor. Fred tolerates their independence because he believes the computer has singled out Virgil. Bud now explains what happened to the machine.",19],
    ["worm","system","The Worm","April · Virgil recalls the March 31 challenge",
      "Virgil remembers a message from the Worm and the next day’s lockout. He used the operator’s station to rejoin the contest.",19],
    ["erase","system","No records","April · Virgil’s account of the loss of the files",
      "Payroll, library debts and academic software go together. Virgil explains why the Worm misjudged him. It took him for an employee and counted on him to preserve a working university.",19],
    ["prophet","system","Two rivals","April · the Janus 64 after the purge",
      "Virgil and the Worm share the surviving machine. To Fred, who knows that only Virgil can sign on, this makes Virgil the prophet of Shekondar. The authority of the Science Shop now has an explanation.",19],
    ["land","student","Nine blocks","April · at the board table, the sale of the old campus",
      "Casimir asks how the university came to have a nuclear dump. A trustee recalls selling most of the campus and keeping nine blocks for the Plex. The sale helped pay for the building, but the operating budget still looked precarious.",33],
    ["rents","student","A long income","April · the trustees’ case for the waste site",
      "The trustees describe a business they expected to survive any downturn. They thought governments would keep paying as long as the waste was dangerous. Secrecy, in their account, made it easier to avoid a public argument.",33],
    ["obit","student","Two names","April · Casimir cites the obituaries",
      "Casimir has read that Bert Nix and former president Pertinax Rushforth were the same man. The trustees remember a president who cut programs and lost his job. No one in this conversation challenges the news of his death.",33],
    ["trustees","student","Two requests","April · Casimir at the board table",
      "Casimir asks for the radio station and a person who can turn the Big Wheel sign on and off at the group’s request.",20],
    ["six","council","Six blink","April · Electrical Control",
      "Bud and the others switch six towers on and off in unison. Dex in E13S finds that Big Wheel has gone dark.",20],
    ["seek","sound","A station","April · Dex at the stereo in E13S",
      "Hearing advice from the fan, Dex searches the FM band. He recognizes Sarah’s voice counting the changes in the tower lights. The reflection on the dark face of Big Wheel lets him compare her words and the flashes.",20],
    ["radio","council","90.3","April · Sarah’s broadcasts",
      "Sarah persuades the Axis to follow her on the radio. E and F begin to flash too, unevenly at first.",20],
    ["report","council","On the air","April · the television report from the mailroom",
      "The journalist mocking Sarah’s prediction of a plague of rats has found only a white laboratory animal to display. Before the broadcast can end, giant rats overrun the room. People in the base have new reasons to listen.",34],
    ["plans","council","Exit routes","April · after the interruption of services to TUG",
      "Water and power have been cut to three towers for twelve hours. TUG agrees to go when asked. Sarah uses the next days on the air to insist that the residents plan their routes and remove obstacles at the exits.",34],
    ["chapel","sound","An organist","April · Greathouse Chapel, the musician at the console",
      "Klein, now music director, brings Bud to the chapel to broadcast a performance. Bud recognizes Bert Nix. The man the obituaries called Pertinax says the dead man in the storage room was a security guard named Bill Benson.",31,"revelation"],
    ["fugue","sound","A live fugue","April · the broadcast booth at Greathouse Chapel",
      "Pertinax strikes the lowest pedal, then plays the D minor piece that Klein once chose for a duel with Fenrick. Klein takes Bud into the booth. He can now send the music out over the campus station.",31],
    ["clear","council","Leave now","May · Big Wheel goes dark",
      "Hyacinth phones the sign’s controller. Sarah tells her audience to leave the Plex and walk toward Big Wheel.",15],
    ["breach","below","The breach","May · attack on the dump",
      "A shot opens the door and the rats pour through. Fred leaves the vehicle. Bud loses sight of him.",15],
    ["street","student","First light","May · city sewer",
      "Casimir turns the vehicle around. He and Bud emerge into daylight through a manhole about half a mile away.",15],
    ["organ","building","Low C","May · Pertinax at the organ",
      "Bud recognizes the sound matching the TUG generators and takes up a megaphone to warn the crowd. The windows blow out.",16],
    ["collapse","building","Eight fall","May · the last pedal",
      "The masonry breaks apart. The towers come down together and then the girders beneath them give way.",16,"apocalypse"],
    ["fan","student","The fan","May · final paragraph",
      "Virgil sits by his stack of discs. On a crushed sofa the Go Big Red Fan still turns in the breeze.",16],
  ]).map(e => ({ ...e, t:e.readingOrder, segment:"scenes" }));
  const sources = [...uSources, citeU("February · Sarah’s January resignation"),
    citeU("April · Virgil’s account of the Worm and Janus"), citeU("April · the trustees, the switches and Big Wheel"),
    citeU("The Go Big Red Fan · the room circuit, the Social Lounge and the bass note"),
    citeU("September · Bennett’s dismissal, Montana records and the first night in Virgil’s room"),
    citeU("October · Spike’s arrival and the list of rooms exempt from poison"),
    citeU("October to December · Angel and the cord, the fallen cigar and the Thanksgiving prank"),
    citeU("November · the joint session and the budget graphs in the Megapub"),
    citeU("December · Fred, Consuela and the flooding of the Computing Center"),
    citeU("February · the sign at dusk and Dex’s account of Little Wheel"),
    citeU("February section · the hallway measurement at Bud’s party and the closure announcement"),
    citeU("February section · Klystron and the Grand Army before the expedition"),
    citeU("April · the midnight address to E13S during the March 31 expedition"),
    citeU("April · the fire in C22W and the organist at Greathouse Chapel"),
    citeU("April · Virgil at the waste lift and the consequences of blocking the shaft"),
    citeU("April · the trustees explain the land sale, income from disposal and the loss of Pertinax"),
    citeU("April · the mailroom report, the terms for TUG and the orders to clear the exits")];
  for (const item of events) {
    if (["pipes","party","partition"].includes(item.id)) item.refs.push(2);
    if (["rats","bats"].includes(item.id)) item.refs.push(8);
  }
  const { links, journeys } = traces(events);
  write({
    id: group + "-timeline", title: U, name: "D Tower, twice", sources,
    note: "D Tower first matters to one transfer student. Holding it later matters to a faction. Follow the routes above and below ground until an evacuation turns on who can control the lights.",
    limits: "The public sample covers the opening. Later scenes follow an English transcription of uncertain edition. Supplemental page numbers belong to a reader’s index.",
    geography: {
      chart:"timeline", archetype:"chronicle", cartouche:[700,44], calendar:"Scenes in reading order",
      chronology: {
        basis:"The opening account of the stereo wars anticipates mid-September. Bud then starts the semester again at registration. The February section reports a January resignation and carries the strike through March. The April account looks back to Virgil’s challenge on March 31.",
        travel:"Follow Sarah from E12S to the microphone or descend with Virgil. As students learn to bypass the controls that thwart Casimir, they also learn how to empty the building.",
        uncertainty:"Spacing counts passages. The roof description dates no sighting by Casimir. The party offers competing explanations for the rats. The narrative gives no continuous route between their habitats.",
        refs:[0,1,9,10,18,19,20],
      },
      tracks: [track("building","Plex","Shared services",blue), track("below","Below","Labs and tunnels","#73502f"),
        track("system","Virgil and Fred","The Janus 64","#665782"), track("student","Casimir and Bud","Access",red),
        track("council","Sarah and rivals","Control","#476b46"), track("sound","Sound and light","Signals","#8e5933")],
      scale:{ ...scale("scenes",events.length,"scene"), xLeft:159,xRight:1360 },
      axis:{ ticks:[["breaker","Prologue"],["line","Sept."],["room","Housing"],["kitten","Oct."],
        ["joint","Nov."],["ash","Dec."],["rats","Jan."],["resign","Feb."],["muster","Mar. 31"],["compact","Apr."],
        ["partition","Division"],["trustees","Board"],["clear","May"],["organ","Dawn"]]
        .map(([id,label]) => tick(events.find(e => e.id === id).t,label,"scenes")) },
      events,
      links: links([
        ["breaker","leadwire","causal","The blackout prompts Fenrick to find a second supply of power for his stereo."],
        ["leadwire","cord","causal","By moving his plug to the lounge Fenrick makes it possible for Angel to silence him while Klein keeps playing.",{curve:-69}],
        ["mark","ash","causal","The quarrel over responsibility for a little cigar burn returns on a much larger scale after Thanksgiving.",{certainty:"inferred"}],
        ["kitten","tape","causal","The prospect of losing Spike brings Casimir to Virgil for an exception to the building’s normal routine."],
        ["paperdam","third","causal","Once the machine is safe Fred has time to investigate the pipes behind the stock of paper."],
        ["sign","little","causal","The hearers are looking for a common voice. Dex offers one they can see on a windowsill even when the sign is out of sight.",{certainty:"inferred"}],
        ["worm","erase","causal","The challenge tells Virgil how the Worm understands his job. He can win room to maneuver by acting outside that role."],
        ["erase","prophet","causal","The loss of normal access to the computer confirms Fred’s belief in Virgil’s special standing."],
        ["land","rents","causal","The sale solves the problem of capital. The trustees say the need for operating funds brings them to the idea of a long-term dump."],
        ["chapel","fugue","causal","Hearing Pertinax in person convinces Klein that he should put the performance on the air."],
        ["crowd","locked","causal","The crowd at the elevators sends Casimir to the stairs."],
        ["locked","north","causal","The locked doors leave Casimir looking for a way out."],
        ["north","south","causal","The walk along the east side gets Casimir to the south entrance.",{curve:-45}],
        ["goal","partition","foreshadow","The place Casimir needs to reach in September becomes a prize in the struggle for control.",{certainty:"inferred",curve:-135,label:"D Tower, room to stronghold"}],
        ["roof","rats","foreshadow","The rooftop animals anticipate Virgil’s encounter. No account traces their movement underground.",{certainty:"inferred"}],
        ["piano","oxygen","causal","Sharon’s injury sends Casimir running for oxygen.",{curve:-65}],
        ["fire","valves","causal","The failed hose tells Virgil he must switch the water supply.",{curve:-55}],
        ["party","date","causal","Virgil’s account of the guarded doors persuades the others to organize an expedition."],
        ["riot","tank","causal","The outbreak sends Fred down for his armored vehicle."],
        ["six","radio","causal","The dark sign and the display around E and F make the Axis receptive to Sarah’s orders."],
        ["organ","collapse","causal","The last low note accompanies the failure of the walls and the steel frame."],
      ]),
    },
    routes: journeys([
      ["From registration to division","Read from September’s registration through the January chase to the political division of the towers.",
        "line goal crowd locked north roof south bed pipes rats bats party partition"],
      ["Sarah and the residence","Follow Sarah’s search for space of her own through the crisis and her return to public life.",
        "line room forest bloc resign strike crossing courts radio clear"],
      ["Casimir and Virgil","A professor’s accident brings them together. Work in the lab soon crosses paths with an underground investigation.",
        "piano oxygen trap meat loss party date cart heart"],
      ["Pipework","Compare the effect on Fenrick, the dry fire hose, the flooded lab and the response at the mains.","pipes fire loss valves"],
      ["Beyond the plans","The underground game and the later expedition take Virgil to the same guarded passage. Follow the final approach in the tank.",
        "rats bats guard date cart heart breach street"],
      ["Tower war","Follow the struggle over lifts and food, then see how six towers help Sarah reach the other two.",
        "ambush riot tank crossing courts partition trustees six radio clear"],
      ["Virgil and the end of the Plex","Follow the contest for control from the computer room to the last broadcast and the collapse.",
        "worm trustees six clear breach street organ collapse fan"],
      ["A roomful of sound","Begin with the contest between the two stereos. Bud and Klein measure the hall at the strike party. By May the notes Bud remembers from the room are coming out of radios across the Plex.",
        "breaker leadwire bass cord measure chapel fugue organ collapse"],
      ["The fan changes hands","Follow the fan from a dispute over a patch of linoleum to the gathering of the hearers. Dex tells them how he found it. His account fills the gap left by the shower scene.",
        "mark ash pipes little compact seek radio fan"],
      ["Who can use the computer?","Follow Virgil’s changing relationship with the Computing Center. Small favors and salvage work give way to a choice between the official records and his contest with the Worm.",
        "bennett alumni empty tape curves paperdam third shop worm erase prophet"],
      ["Two ways to pay","Compare the debates over the student budget with the account the trustees give Casimir of their own financing. Only the board has the power to grant his final requests.",
        "joint curves bloc edict land rents obit trustees"],
      ["The sign and the station","Follow a source of authority from Dex’s first demonstration to the contest over the sign. Sarah has to convince the occupied towers and the people in the base by different means.",
        "sign little compact trustees six seek radio report plans clear"],
      ["The Grand Army","See how an army assembled in the tunnels comes to protect the Science Shop. Virgil blocks the lift to the waste site. Fred later brings the armored vehicle back down to the remaining approach.",
        "muster cart shaft tank partition shop prophet breach"],
    ]),
  });
}
semester();

const text = (x, y, text, size, style = "label", tint = "ink") => ({ mark: "text", at: [x, y], text, size, style, tint });
const rule = (points, tint = "ink", weight = 1, line = "solid") => ({ mark: "rule", points, tint, weight, line });
const claim = (id, name, locator, note, refs = [0]) => ({ id, name, locator, note, refs });
const card = (box, title, text, size, tint, shape, source) => ({ mark: "card", box, title, text, size, tint, shape, ...source });

function towers() {
  const sources = [sample,index,uSources[17],uSources[14],
    citeU("April · the six flashing towers and the evacuation negotiations"),
    citeU("April and May · Virgil’s order, Sarah’s broadcast and the trustees"),
    citeU("November · SUB and TUG in the Student Senate"),
    citeU("September · the assignment codes, the terminal under D and the absent roommate"),
    citeU("September and October · Hyacinth at the vent window and the answer to Casimir"),
    citeU("December · the keg from A24N and the Turnpike crash"),
    citeU("February · the gathering of the hearers in D24E"),
    citeU("April · Fred’s report to Krupp below E Tower and the offer of an escort"),
    citeU("April · Casimir leaves E12S for University Locksmithing below A Tower"),
    citeU("April · Dex tunes in, the wing commissars intervene and Big Wheel lights up"),
    citeU("April · the Science Shop, the Janus 64 and Fred’s recognition of Virgil"),
    citeU("April · Casimir and the trustees negotiate access to the radio and the sign")];
  const spec = [
    text(888,72,"Who can empty the Plex?",36,"title","red"),
    { mark:"key", at:[468,119], columns:4, width:215, size:17, items:[
      { tint:"blue", text:"Administration" }, { tint:"red", text:"GASF" },
      { tint:"teal", text:"SUB Axis" }, { tint:"gold", text:"TUG" },
    ] },
    rule([[40,170],[1360,170]],"ink",1.6),
    text(214,200,"At registration",15,"heading"),
    text(536,200,"Under the towers",15,"heading"),
    text(860,200,"Across the gap",15,"heading"),
    text(1184,200,"A window on the sign",15,"heading"),
    card([63,214,302,54],"Casimir’s goal","A single in D Tower",18,"red","round",
      claim("goal","Casimir’s destination",sept + "the crowded lifts",
        "D Tower is a residence near the sciences. Casimir has an assignment there before he learns how to reach it.")),
    card([63,280,302,54],"Sarah’s double","E12S to herself",18,"teal","round",
      claim("double","E12S and A Tower",sept + "the assignment slip and the empty half of the room",
        "A housing code gives the tower, floor and wing. E12S puts Sarah in E on the twelfth floor, south wing. Her assigned roommate is actually living with her boyfriend in A Tower.",[7])),
    card([385,214,302,54],"Administration Bloc","Krupp’s offices below C",18,"blue","page",
      claim("bloc","Administration Bloc","November · Sarah in Krupp’s anteroom",
        "September’s list of doors says too little to assign a tower to the Bloc. On her November visit Sarah finds the offices beneath C Tower.",[2])),
    card([385,280,302,54],"University Locksmithing","A steel door below A",18,"gold","page",
      claim("keys","The room beneath A","April · the back corridor on Casimir’s way to the locksmith",
        "The locksmith’s room has a barred outside window and a steel door. The narrator explains that a single breach here would require thousands of replacement locks. The site is beneath A, outside the residential wings.",[12])),
    card([709,214,302,54],"A voice from F","An answer to Casimir",18,"teal","box",
      claim("windows","F within earshot","September · Hyacinth at the window and October · Casimir’s challenge",
        "Hyacinth opens the vent and calls out toward F. Later, a voice from F answers Casimir. The two encounters place the tower within earshot without identifying a floor or a particular resident there.",[8])),
    card([709,280,302,54],"A24N","A keg on the Turnpike",18,"gold","box",
      claim("road","A party reaches the street","December · the end-of-semester parties at 11:06",
        "A keg thrown from A24N bursts on the Turnpike. A twelve-car pileup backs up traffic for an hour. This is a rare link between a named wing and a road around the campus.",[9])),
    card([1033,214,302,54],"D24E","The hearers meet at sunset",18,"red","round",
      claim("summit","D before the occupation","February · the meeting in the D24E lounge",
        "Among those who gather are people who hear voices in stereos, the Big Wheel sign, a television test pattern and a washing machine. Dex brings them the fan. The meeting takes place in D before Fred’s occupation.",[10])),
    card([1033,280,302,54],"E13S","Dex searches the dial",18,"teal","round",
      claim("dial","An audience in E","April · the dark sign and the stereo in E13S",
        "From his lounge Dex can see the flashes reflected in the dark sign. He searches the radio band for the voice that will explain them. The count he picks up on the campus station matches the flashes.",[13])),
    rule([[43,359],[344,359]]),rule([[1056,359],[1357,359]]),
    card([353,337,694,43],"April   ·   Who holds the eight residences?","Each cross stands for four wings",19,"ink","plain",
      claim("eight","How to count the towers",sept + "the Plex in plan",
        "Each side and corner of the base supports a tower. The crosses below count them by holder and give no compass bearings.")),
  ];
  const holdings = [
    ["admin","Administration",["B","C"],"blue",
      "The administration’s squads hold B and C. Their occupation of two towers is a separate matter from the location of Krupp’s office.",
      "On request","B and C will clear",
      "The administration is ready to clear its towers on the group’s signal. From the sewer Bud pictures the trustees leaving by helicopter from C."],
    ["gasf","GASF",["D"],"red",
      "The Grand Army of Shekondar the Fearsome holds D Tower. Its access to the Burrows matters in a fight over entrances.",
      "Virgil","Gives the order",
      "Virgil can order the Grand Army out. He leads the remaining troops upstairs after the preparations in the sewer."],
    ["axis","SUB Axis",["E","F"],"teal",
      "The Stalinist Underground Battalion and its Terrorist allies hold E and F despite the contest in the base.",
      "Big Wheel","Sarah speaks on the radio",
      "The Axis wants the sign relit. Sarah directs her listeners out of the building toward Big Wheel as Hyacinth arranges for it to go dark."],
    ["tug","TUG",["A","H","G"],"gold",
      "The Temple of Unlimited Godhead holds the other three. The April account names A, H and G and Hyacinth sees a winning line in tic-tac-toe.",
      "After twelve hours","The loss of water and power",
      "The Temple agrees to evacuate on command after the group cuts electricity and water to its towers for twelve hours."],
  ];
  // The same six-window display has different implications for each party.
  const leverage = {
    admin: ["Escort to C","Fred’s offer","April 1 · the meeting beneath E Tower",
      "With the Cafeteria under fire, Fred offers to get Krupp to C in the armored vehicle. He has already made arrangements with the president’s troops. Their command of a tower matters even while they are still fighting for the corridors.",11],
    gasf: ["Direct lift","To the Burrows","April 1 · Fred reports on D Tower",
      "Fred tells Krupp that his men are securing D and singles out its direct lifts down to the Burrows. September already placed a terminal near the Computing Center on the lowest level beneath D.",11,7],
    axis: ["The second display","E and F join at midnight","April · a second attempt at synchronization",
      "The six towers are on large circuit breakers. Residents in the other two have to work their own switches. Their first attempt is ragged. Wing commissars shoot out stray lights before the outside sign finally comes back on.",13],
    tug: ["Three in a row","A, H and G flash with the first six","April · Hyacinth’s remark and the first display",
      "Hyacinth’s joke about winning at tic-tac-toe groups these three letters but gives no orientation for the building. Electrical Control includes all three in the synchronized display even before TUG has consented to leave.",3,4],
  };
  let n = 0;
  for (const [id,name,letters,tint,note,trigger,caption,exit] of holdings) {
    const start = 140 + n * 160, end = start + (letters.length - 1) * 160, span = end - start + 136;
    const order = id + "-order", cause = id + "-exit";
    const where = "April · the division and the sixth-floor lobbies · " + page(271);
    const basis = id === "tug" ? [4] : [4,5];
    const [title, detail, address, account, ...refs] = leverage[id];
    spec.push({mark:"band",box:[start-74,388,end-start+148,381],tint});
    for (const letter of letters) {
      const x = 140 + 160 * n++;
      spec.push({ mark:"shape",points:[...cross(45,16),[-16,-45]],at:[x,442],tint,fill:tint,weight:2 },
        text(x,451,letter,26,"title",tint));
    }
    spec.push(rule([[start-56,493],[start-56,503],[end+56,503],[end+56,493]],tint,2),
      card([start-68,514,span,59],name,["","One tower","Two towers","Three towers"][letters.length],22,tint,"round",
        claim(id,name,where,note,id === "axis" || id === "tug" ? [1,3,6] : [1,3])),
      { mark:"link",from:id,to:order,tint,arrow:"end",weight:2.4,
        ...claim(cause,name + " · terms of departure","April · the first display and evacuation agreements",{
          admin:"The officials agree to clear both towers when the evacuation party gives the word.",
          gasf:"The army controlling D accepts Virgil’s authority to call an evacuation.",
          axis:"At midnight Sarah tries the signal again. The residents of E and F start switching their lights to follow her.",
          tug:"A brief display of flashing lights gives way to a much longer interruption of services for these three towers.",
        }[id],[4]) },
      card([start-68,607,span,61],trigger,caption,21,tint,"box",
        claim(order,trigger,"April to May · evacuation orders",exit,basis)),
      rule([[start-50,682],[end+50,682]],tint,1),
      card([start-68,693,span,62],title,detail,18,tint,"plain",
        claim(id + "-site",title,address,account,refs)));
  }
  spec.push(rule([[44,795],[402,795]]), rule([[998,795],[1356,795]]),
    text(700,800,"From a guarded lobby to a cleared exit",17,"heading"),
    card([56,820,293,91],"A handful of guards","The sixth-floor lobby",18,"ink","page",
      claim("guards","Why towers can be held","April · contrast with the base",
        "Block the fire stairs at the wings and the remaining routes into a tower run through a single lobby. In the base even a bathroom can change hands.",[3])),
    card([384,820,293,91],"The prophet","Virgil has Fred’s ear",18,"red","page",
      claim("prophet","Authority in the Burrows","April · the Janus 64 and the Science Shop",
        "Only Virgil can still use the computer. Fred takes that as evidence that Virgil speaks for Shekondar. This explains both the independence of the Science Shop within Fred’s territory and Virgil’s power over the troops.",[14,4])),
    card([712,820,293,91],"Two requests","A station and a switch",18,"blue","page",
      claim("switch","Casimir at the board table","April · the last two requests to the trustees",
        "Casimir asks for control of the radio and for a person who can switch the sign on and off at a telephone signal. Krupp agrees. The volunteers already have access to the tower breakers in Electrical Control.",[15,4])),
    card([1040,820,293,91],"First display","Six towers flash together",18,"teal","page",
      claim("signal","The view from the Axis","April · Dex at the window",
        "The switches in the Burrows make six towers flash. From E and F the effect surrounds the Axis just as the sign outside falls dark.",[4])),
    { mark:"link",from:"switch",to:"signal",arrow:"end",weight:2,tint:"teal",
      ...claim("cue","The radio cue","April · the switch operators and the campus station",
        "The volunteers in the Burrows throw the breakers in time with Sarah’s count. They have an hour to rest before the second attempt, when Dex wants every stereo in his towers tuned to 90.3.",[13]) });
  write({
    id: group + "-towers", title: U, name: "Eight towers divided", sources,
    note: "Select an address above to see who uses it. The colors show who controls the corresponding tower in April. Read down from the letters to the occupants, the terms of departure and the part each tower plays in the struggle.",
    limits: "The crosses count residences by allegiance. Their order gives no compass bearings. The April account supplies the letters and the later negotiations, checked in an English transcription of uncertain edition. The supplemental page number belongs to a reader’s index.",
    geography: { chart:"diagram", archetype:"board", cartouche:[225,95], subtitle:"A reading of the Plex", spec },
  });
}
towers();

const ch1 = "Chapter 1 · ";
const paperId = ride + "-press";
function bicycle(x, ground) {
  return K.place(K.group(
    [-35, 35].map(wheel => F.wheel(wheel, -21, 21, 12)),
    line([[-35,-21],[-15,-49],[22,-49],[35,-21],[22,-49],[18,-60],[28,-60]], 3.4),
    line([[-35,-21],[0,-21],[22,-49],[-15,-49],[0,-21],[-18,-56],[-28,-56],[-11,-56]], 3),
    shape(ring(0, -21, 6), "metal", gold), line([[0,-21],[6,-32],[11,-32]], 1.7),
  ), x, ground);
}

// WGS84 traces clipped to [-71.256, 42.315, -70.915, 42.381]. Natural Earth
// v5.1.2 10m land supplies the mainland and the southern edge of Dorchester
// Bay. At this scale its river layer omits the Charles, and the shore closes
// off its mouth. Fill in Boston Harbor and islands from MassGIS OUTLINE25K_POLY
// (simplified to 0.0018°, smaller polygons to 0.00075°), then trace the river
// downstream from HYDRONET_RTE_SARISRT 7239050 (0.00045°). Both state layers
// were reprojected from EPSG:26986. Keep five decimals for the bridge crossing.
const harborShore = [
  [
    [-71.04278,42.315], [-71.256,42.315], [-71.256,42.381], [-71.04823,42.37933], [-71.05081,42.3712],
    [-71.05446,42.37432], [-71.05247,42.37203], [-71.05577,42.37361], [-71.05414,42.37179],
    [-71.05694,42.37264], [-71.06091,42.3688], [-71.06509,42.36941], [-71.06893,42.36814], [-71.0721,42.36877],
    [-71.06995,42.36609], [-71.06501,42.3689], [-71.0605,42.3671], [-71.05013,42.36877], [-71.04894,42.36486],
    [-71.05087,42.36481], [-71.04835,42.36272], [-71.05085,42.36258], [-71.04805,42.36172],
    [-71.05072,42.36082], [-71.04773,42.36016], [-71.05065,42.35968], [-71.04841,42.35929],
    [-71.05047,42.35474], [-71.05562,42.34692], [-71.0601,42.34529], [-71.06115,42.3428], [-71.05477,42.34574],
    [-71.04545,42.35508], [-71.04099,42.35374], [-71.04214,42.35046], [-71.03875,42.35279],
    [-71.0399,42.34946], [-71.03775,42.35245], [-71.0376,42.34863], [-71.03422,42.35118], [-71.03494,42.34849],
    [-71.02942,42.34927], [-71.03069,42.34683], [-71.02322,42.34691], [-71.03095,42.34527],
    [-71.0219,42.34455], [-71.0388,42.34369], [-71.04147,42.33913], [-71.03912,42.34156], [-71.01418,42.34201],
    [-71.00927,42.33727], [-71.01273,42.33404], [-71.0133,42.33828], [-71.02275,42.33665], [-71.0219,42.33316],
    [-71.01467,42.33133], [-71.01545,42.33045], [-71.02438,42.33282], [-71.03599,42.32855],
    [-71.04604,42.32887], [-71.04774,42.32416],
  ],
  [
    [-71.01224,42.3807], [-71.01966,42.37731], [-71.01132,42.37145], [-71.00675,42.37872],
    [-70.99883,42.37757], [-71.00188,42.36922], [-70.99957,42.367], [-71.00384,42.3655], [-70.99715,42.36054],
    [-70.98823,42.3619], [-70.98631,42.35769], [-70.99173,42.35394], [-70.99901,42.35697],
    [-71.00594,42.35583], [-71.00359,42.35486], [-71.00498,42.34731], [-71.00779,42.34682],
    [-71.02806,42.35805], [-71.02669,42.36445], [-71.03386,42.36066], [-71.03446,42.36407],
    [-71.04185,42.3644], [-71.04564,42.3715], [-71.04121,42.37425], [-71.04328,42.37582], [-71.04134,42.37596],
    [-71.04343,42.37698], [-71.04221,42.381],
  ],
  [
    [-70.97229,42.37888], [-70.96887,42.3743], [-70.96681,42.36802], [-70.9696,42.36328], [-70.96885,42.35867],
    [-70.96673,42.35653], [-70.96254,42.35506], [-70.95939,42.35586], [-70.9559,42.35366],
    [-70.95334,42.34971], [-70.95332,42.34394], [-70.95597,42.34433], [-70.95946,42.34846],
    [-70.96867,42.35469], [-70.96791,42.35554], [-70.97495,42.35946], [-70.97475,42.36372],
    [-70.97239,42.36379], [-70.97308,42.36176], [-70.97161,42.36151], [-70.96953,42.36604],
    [-70.97044,42.36714], [-70.97234,42.3668], [-70.9709,42.37168], [-70.97302,42.3708], [-70.97211,42.37227],
    [-70.98062,42.37158], [-70.987,42.36825], [-70.99647,42.3721], [-70.99608,42.37538], [-70.99245,42.37707],
    [-70.9922,42.381], [-70.97256,42.381],
  ],
  [
    [-70.95391,42.33027], [-70.9592,42.32658], [-70.96602,42.315], [-70.97135,42.315], [-70.96867,42.32129],
    [-70.9648,42.32487], [-70.96541,42.3256], [-70.96061,42.32743], [-70.9578,42.3309],
  ],
  [
    [-70.98792,42.32338], [-70.99111,42.32613], [-70.99068,42.32739], [-70.98755,42.32847],
    [-70.98351,42.32786], [-70.98508,42.32575], [-70.98431,42.32126], [-70.98614,42.31905],
    [-70.98771,42.31962],
  ],
  [
    [-70.99917,42.31917], [-71.00394,42.31908], [-71.0069,42.315], [-71.01408,42.315], [-71.00655,42.3209],
    [-71.00009,42.32116],
  ],
  [
    [-70.92638,42.32689], [-70.93153,42.32878], [-70.93074,42.33142], [-70.93213,42.33285],
    [-70.92974,42.33365], [-70.92324,42.32595], [-70.9257,42.32555],
  ],
  [
    [-70.9305,42.32174], [-70.92908,42.32216], [-70.92607,42.32134], [-70.92562,42.31921],
    [-70.92621,42.31799], [-70.92822,42.31735], [-70.9291,42.31791], [-70.93057,42.3198],
  ],
  [
    [-70.94004,42.32454], [-70.94074,42.32551], [-70.94176,42.32663], [-70.9409,42.32773],
    [-70.9398,42.32766], [-70.93643,42.32666], [-70.93386,42.32641], [-70.93693,42.32591],
  ],
];
// MassGIS HYDRO100K_POLY, Charles River (USGS 100k, feature 1899,
// simplified to 0.00035°). The atlas paints inland water above the line.
const lowerBasin = [
  [-71.07004,42.36605], [-71.07045,42.36513], [-71.07304,42.36388], [-71.07295,42.35901],
  [-71.07325,42.35802], [-71.07544,42.35607], [-71.08383,42.35348], [-71.09447,42.35125],
  [-71.11217,42.35222], [-71.116,42.35406], [-71.11779,42.35615], [-71.11696,42.35942], [-71.11742,42.36607],
  [-71.11804,42.36758], [-71.11897,42.3682], [-71.12236,42.36827], [-71.12521,42.36924],
  [-71.12611,42.36991], [-71.12644,42.37144], [-71.12762,42.37295], [-71.1299,42.37359],
  [-71.13224,42.37272], [-71.13123,42.36966], [-71.13172,42.36902], [-71.13823,42.3647],
  [-71.13996,42.36418], [-71.14391,42.36447], [-71.14755,42.36116], [-71.15449,42.35949],
  [-71.15896,42.35974], [-71.16313,42.3583], [-71.16455,42.3583], [-71.16757,42.35951], [-71.17482,42.35872],
  [-71.17944,42.35954], [-71.18277,42.36105], [-71.17833,42.35986], [-71.1734,42.3597], [-71.16735,42.36162],
  [-71.16575,42.36089], [-71.16387,42.35899], [-71.16257,42.35883], [-71.15964,42.35995],
  [-71.15499,42.36001], [-71.14857,42.36125], [-71.14669,42.36244], [-71.14635,42.36374],
  [-71.14474,42.36502], [-71.13959,42.36479], [-71.1374,42.36671], [-71.13283,42.36927], [-71.13249,42.3706],
  [-71.1332,42.37286], [-71.13153,42.37391], [-71.1299,42.37407], [-71.12672,42.37307], [-71.1232,42.36927],
  [-71.11977,42.36921], [-71.11746,42.36847], [-71.11647,42.3672], [-71.11628,42.35665], [-71.1155,42.35521],
  [-71.11365,42.35395], [-71.10955,42.35272], [-71.10388,42.35316], [-71.08146,42.36046],
  [-71.07896,42.36069], [-71.07323,42.36744], [-71.07378,42.36817], [-71.07572,42.36883],
  [-71.07588,42.3695], [-71.07079,42.36705],
];
const charles = [
  [-71.256,42.35385], [-71.25319,42.3552], [-71.25238,42.35917], [-71.24919,42.36194], [-71.24576,42.36235],
  [-71.24524,42.36686], [-71.24426,42.3685], [-71.24023,42.37209], [-71.23689,42.37321],
  [-71.23513,42.37247], [-71.23004,42.37326], [-71.22548,42.37113], [-71.22347,42.36918],
  [-71.22036,42.36851], [-71.21631,42.36587], [-71.21106,42.36421], [-71.20714,42.3642],
  [-71.20512,42.36569], [-71.20113,42.36611], [-71.19839,42.36747], [-71.19669,42.36714],
  [-71.19552,42.36791], [-71.19159,42.3652], [-71.18471,42.36464], [-71.18285,42.36112],
  [-71.17889,42.35979], [-71.17368,42.35931], [-71.16638,42.36019], [-71.16326,42.35864],
  [-71.15965,42.35995], [-71.14832,42.36124], [-71.14438,42.36507], [-71.13964,42.36467],
  [-71.13214,42.3692], [-71.13171,42.37016], [-71.13325,42.37267], [-71.13234,42.37365], [-71.1296,42.37402],
  [-71.1265,42.37258], [-71.124,42.36934], [-71.1223,42.36873], [-71.11926,42.36894], [-71.11757,42.36794],
  [-71.11691,42.36652], [-71.11705,42.35631], [-71.11639,42.35488], [-71.11285,42.353], [-71.10671,42.35249],
  [-71.09642,42.35327], [-71.08691,42.35603], [-71.07692,42.35967], [-71.07355,42.36543],
  [-71.07082,42.36579], [-71.06753,42.36843], [-71.06442,42.36907], [-71.05972,42.36886],
  [-71.05253,42.37078],
];

// The five points are on the locator only. The ride below unfolds in profile.
const citeZ = section => "Neal Stephenson, Zodiac (1988) · " + section;
const zSources = [grove,
  citeZ("Chapter 4 · Project Lobster, from the club to the Scoundrel"),
  citeZ("Chapters 6–8 · the diversion, Tom’s survey and the hardware store"),
  citeZ("Chapters 9–11 · Fisk, the beach demonstration and the arrest"),
  citeZ("Chapter 12 · the drilling expedition to Spectacle Island"),
  citeZ("Chapters 14–16 · the barge clipping, Tanya’s lab and repeat sampling"),
  citeZ("Chapters 18–19 · the Buffalo sewer and the trip to the Falls"),
  citeZ("Chapter 20 · the 1956 Globe photograph and the Biotronics meeting"),
  citeZ("Chapter 21 · the Dorchester Bay dive and the Cigarette"),
  citeZ("Chapter 22 · the Charles and Bart’s overnight sewer survey"),
  citeZ("Chapters 23–24 · the house explosion, flight and televised search"),
  citeZ("Chapters 25–27 · Boone’s camp, Dolmacher’s house and Kelvin’s basement"),
  citeZ("Chapters 28–30 · the festival, the news helicopter and Kelvin’s proposal"),
  citeZ("Chapters 32–33 · Spectacle Island, the shrine and the dead fish"),
  citeZ("Chapters 34–35 · the Explorer, Debbie and the hospital"),
  citeZ("Chapters 36–37 · the mine, Joe’s tow and the new boat"),
];
function fieldTrips() {
  // Index zero is the publisher excerpt and the next five are gazetteer
  // credits on the ride. Keep the chapter references in narrative order.
  const stops = rows => rows.map(([place, chap, where, note, event]) => {
    const ref = [4,8,11,12,16,19,20,21,22,24,27,30,33,35,37].findIndex(last => chap <= last) + 6;
    return [place, ref, "Chapter " + chap + " · " + where, note, 0, event];
  });
  return profiles(ride, [
    ["lobster", "4  ·  Project Lobster", "Taylor trades the street grid for open water. The fishermen give him both samples and the positions of their traps.", stops([
      ["North End", 4, "from the T", "Taylor takes the train into Boston and walks across the North End to get to the boat."],
      ["Yacht club", 4, "Dolmacher at lunch", "Questioned about his membership, Taylor meets Dolmacher. His old acquaintance hints at a process Taylor ought to like.", "grail"],
      ["Club locker", 4, "ice for the trip", "Taylor takes a cooler from the locker. He can count on the cook for ice."],
      ["Rope ladder", 4, "low tide", "The drop from the pier to the Zodiac is long enough to require the ladder."],
      ["Boston Harbor", 4, "beyond the piers", "The narrow channels widen. Out on the water Taylor thinks through the cost of gathering samples on a grid.", "grid"],
      ["Off Eastie", 4, "near the airport", "Taylor finds Gallagher’s Scoundrel. Its crew pass him lobsters and point to the trap sites on a chart.", "catch"],
      ["North End pier", 4, "Commercial Street traffic", "Back near the North End he slows for people fishing from a pier. He gives up on warning them about flounder."],
    ])],
    ["survey", "6–8  ·  Tom’s dives", "While Artemis draws attention and Debbie and Tanya close the gate, Tom and Taylor follow a different line offshore.", stops([
      ["Blowfish", 6, "briefing before dawn", "Taylor briefs Jim’s crew aboard the ketch. Artemis then heads conspicuously toward the Coast Guard.", "decoy"],
      ["Off Blue Kills", 6, "second Zodiac", "Tom and Taylor leave quietly in a separate boat. They listen to the diversion by radio."],
      ["Brush island", 7, "LANDSAT landmark", "A small island about a mile off Blue Kills Beach gives them a place to prepare for the dives."],
      ["Black water", 7, "Tom goes under", "Taylor tows the submerged diver to the change of color. Tom goes on alone."],
      ["Wooded shore", 7, "the right of way", "Taylor works along the shore checking features against his maps. Tom returns with film of the diffuser."],
      ["Pipe end", 7, "compass course", "Repeated dives establish how far the pipe extends. Its end is surprisingly close to the island they started from.", "pipe"],
      ["Public beach", 8, "leaving Tom", "Taylor wades ashore to think. At first he thinks the stranded dolphin is dead. From the front row of the crowd he sees its tail move."],
      ["Hardware store", 8, "Dave’s Cadillac", "Hagenauer gives Taylor a ride. The store has supplies that could turn a survey into a demonstration.", "shop"],
    ])],
    ["flare", "12  ·  Island gas", "An experiment with landfill gas takes Wes and Taylor ashore. The injury on this trip changes what Taylor sees next.", stops([
      ["Island anchorage", 12, "Saturday aboard the Blowfish", "The crew anchors off Spectacle Island with pipes and a rented rig."],
      ["Landing site", 12, "ferrying the rig", "Another boat already occupies the best landing. The crew brings the equipment over by Zodiac."],
      ["Water’s edge", 12, "the confrontation", "Wes returns for Taylor after a quarrel with the party on shore. Taylor cuts a foot getting into the boat.", "cut"],
      ["Damaged rig", 12, "the return", "The men on shore have damaged the drill. The crew resorts to driving the pipe by hand."],
      ["Ketch deck", 12, "treating the wound", "Taylor dresses his foot aboard the Blowfish. Walking hurts enough to make a Zodiac preferable."],
      ["Stranded barge", 12, "northeast corner", "He investigates a rusty barge stranded far above the low water. Its position needs explaining.", "barge"],
      ["Gas pipe", 12, "Frank’s breakthrough", "He returns to the crew. Gas is finally escaping and the experiment ends with a flare."],
    ])],
    ["chase", "21  ·  The Cigarette", "A dive for evidence ends with a pursuit. Taylor can get beneath a pier in a boat the size of the Zodiac.", stops([
      ["Downtown fuel", 21, "after Gallagher’s chart", "Taylor brings the boat downtown to refuel. The trap location on the chart is only a lead."],
      ["Gear pickup", 21, "the office", "He collects diving gear and hauls it back to the club. By launch time it is dark and foggy."],
      ["Dorchester Bay", 21, "the alternative dive", "He opts to sample the bay. The shallower site offers another way to test the mismatch between the trap and the lab."],
      ["Overflow", 21, "under the outfall", "Taylor retrieves lobster tissue and sludge. Back at the surface he hears a propeller.", "dive"],
      ["Zodiac", 21, "the waiting speedboat", "He gets back aboard despite the Cigarette and its wake. The turn toward the city becomes a race.", "duel"],
      ["South Boston piers", 21, "low water", "He takes the Zodiac between the piles while the tide is low."],
      ["Fort Point Channel", 21, "the turn", "A change of course brings the pursuing speedboat into the pilings.", "wreck"],
      ["Summer Street Bridge", 21, "ashore at last", "Taylor crosses the channel and lands near the bridge. He gets help repairing the boat."],
    ])],
    ["sewers", "22  ·  With Bart", "The sample goes to the lab. Taylor meets Bart upstream and they switch to the van for the overnight search.", stops([
      ["Aquarium", 22, "pay phone and Seal Pool", "Taylor calls from the docks and gives a detective an account of the crash."],
      ["MIT landing", 22, "a pause for tools", "He heads into the office for equipment to test the sewers."],
      ["University lab", 22, "across the river", "The sludge contains an assortment of organic chlorine compounds. Forecast rain threatens to wash away the trail.", "test"],
      ["Harvard bend", 22, "up the Charles", "He passes Harvard on his right and ties up beyond the cemeteries near the pancake restaurant."],
      ["Soldiers Field Road", 22, "the riverbank", "Taylor meets Bart. They load the motor into the van and secure the boat on top."],
      ["Roxbury", 22, "the four-lane street", "Finding a manhole over the right tunnel takes them into unfamiliar streets."],
      ["Wellesley", 22, "the westward search", "As the trail leads west they begin sampling more frequently."],
      ["Natick", 22, "the subdivision", "The signal vanishes across a housing development. The houses’ own discharge fails to explain the break.", "gap"],
      ["TechDale", 22, "Cochituate Avenue", "Another mile brings them to an industrial development. They learn that Biotronics is among the tenants."],
    ])],
    ["fugitive", "23–26  ·  Flight", "Taylor loses track of time on the water. Compare his fragmentary recollection with the much tidier story on the news.", stops([
      ["Brighton yard", 23, "the last messages", "Bart gets a chair through a window. They are outside when the house explodes.", "blast"],
      ["Waterfront park", 23, "rain downtown", "Taylor assembles his Zodiac while the Coast Guard tows a yacht he recognizes."],
      ["Past the airport", 23, "heading out", "He opens the throttle beyond the airport. A helicopter appears behind him."],
      ["Maine coast", 23, "the gas station", "He reasons that he must have reached land to refuel. His account of the passage is already hazy."],
      ["Smaller lake", 23, "running dry", "Taylor recalls sinking the deflated Zodiac in a lake reached by river. He gives no dependable course inland."],
      ["Winnebago", 24, "waking up", "He recognizes Jim Grandfather’s truck through the curtains. Canada turns out to be a mistaken guess.", "jim"],
      ["Boone’s tent", 25, "the trout", "After seeing the rash on his own skin, Taylor goes to Boone and explains the problem.", "rash"],
      ["Medford", 26, "Dolmacher’s house", "Back in greater Boston, the three men find a dead Basco security man at Dolmacher’s home."],
    ])],
    ["festival", "28–30  ·  The rally", "Jim tracks Dolmacher with Taylor while Boone keeps Pleshy talking. Television provides two angles on the same moment.", stops([
      ["Game cabin", 28, "northbound", "They trace Dolmacher to Survival Game headquarters, reaching the log cabin in the small hours."],
      ["State park", 28, "Lumbermen’s Festival", "His car is easy to find at the New Hampshire festival. The man is harder to locate."],
      ["Gas station", 29, "warning the police", "Taylor phones in a warning from down the road. The group divides the search."],
      ["Forest trail", 29, "Jim’s detour", "Jim slips off the trail. Taylor finds him in the trees, trying to work out where Dolmacher went."],
      ["Berry patch", 29, "above the festival", "Tracks lead Taylor up toward a raspberry patch. Boone has Pleshy’s attention and Dolmacher draws a gun.", "rally"],
      ["Logan", 30, "the interview", "A news helicopter brings them back to Boston in exchange for Boone’s interview."],
      ["Aquarium stop", 30, "Blue Line", "Boone checks the club while Taylor stays out of sight. A replacement Zodiac is there."],
      ["Watertown Square", 30, "via Kenmore", "The two men ride a bus from Kenmore and finish on foot. Kelvin has a proposal for the harbor.", "kelvin"],
    ])],
    ["party", "32–35  ·  Rescue", "The party on Spectacle Island gives cover for a second look at the wreck. The search soon turns to Debbie.", stops([
      ["GEE slip", 32, "Bart and Amy at the ladder", "Bart helps Amy down while Taylor and Boone attend to the outboard."],
      ["Explorer approach", 32, "passing the ship", "The crew gets a look at the Basco Explorer on the way out to the party."],
      ["Spectacle Island", 33, "through the crowd", "Taylor and Boone cut straight across the party to the old barge."],
      ["Barge catwalks", 33, "the shrine", "They inspect the compartments. A fight drives them over a dividing wall.", "shrine"],
      ["Opposite shore", 33, "fish in the surf", "The smell seems strongest near the ship. The state of the dead fish points toward a recent release.", "fish"],
      ["Explorer deck", 34, "the diversion", "Taylor and Bart accept a tour from a sailor while Boone has slipped away."],
      ["Unlit boat", 34, "the search for Debbie", "Bart spots a boat without lights. Taylor throws a flotation cushion toward Debbie and doubles back to pick her up.", "cushion"],
      ["Emergency room", 35, "Storrow Drive", "The Zodiac gets them close enough to carry Debbie the rest of the way. They have to find the right doctor."],
    ])],
    ["tow", "36–37  ·  Joe’s tow", "Taylor and Boone free the Explorer. Joe takes the ship where reporters can board it.", stops([
      ["Chelsea", 36, "the long way", "Taylor approaches Basco by van via Chelsea and the Revere Beach Parkway."],
      ["Everett River", 36, "the bridge", "He drives beyond the plant before parking. The group gathers on the bank."],
      ["Explorer hull", 36, "under the prow", "Taylor swims beneath the ship. His search for explosives turns up a naval mine.", "mine"],
      ["Gangplank", 36, "evacuating the crew", "The departing crew take Laughlin off with them. Taylor wants everyone clear before the ship moves."],
      ["Stern", 36, "the moorings", "Taylor and Boone work on freeing the ship from the pier under fire."],
      ["Towing bitts", 36, "the hawser", "Taylor hauls on the line while the cameras watch. The explosion throws up a column of water.", "rope"],
      ["Downriver", 37, "dawn", "Joe Gallagher tows them into the press coverage. Tanya and Bart raise a flag above the bridge.", "tow"],
      ["New Zodiac", 37, "back at the club", "After leaving hospital Taylor marks Basco’s logo on the newly donated boat and takes it out on the harbor.", "new"],
    ])],
  ], { start: 582, pitch: 40, left: 266, right: 1304, side: true });
}

function boston() {
  const split = 354;
  const controls = [
    ["Brighton", 403, 162], ["Mass Ave Bridge", 676.3, 138.5], ["MIT", 672.9, 108.7],
    ["Southie", 849, 256], ["Boston Harbor", 1196.5, 209.1],
  ].map(([id, x, y]) => ({ id, lon: locations[id][0], lat: locations[id][1], at: [x, y] }));
  const projection = fitProjection({
    kind: "mercator", controls, tolerance: 0.1,
    barAtLatitude: controls[0].lat, scale: { distance: 2, units: "km" },
  });
  assert.ok(projection.maxResidual < 0.1);
  assert.deepEqual(projection.inversions, []);
  const frame = { box: [0, 0, 1400, split], at: (lon, lat) => project(projection, { lon, lat }) };
  const [home, bridge, campus, news, harbor] = controls.map(point => project(projection, point).map(K.round));
  const [hx, hy] = home, [nx, ny] = news;
  const arc = K.smooth([[nx - 7, ny + 4], [nx - 110, ny + 34], [hx + 72, hy + 115], [hx + 13, hy + 33]], 10);
  const locator = [
    line(arc, 3.3, "guide"),
    line([[nx - 6, ny - 5], [nx - 111, ny - 32]], 1.2),
    line([[bridge[0], bridge[1] + 8], [bridge[0] + 20, bridge[1] + 24]], 1.2),
    shape([[hx + 5, hy + 9], [hx + 27, hy + 26], [hx + 5, hy + 37]], "roof", red),
    [home, bridge, campus, news, harbor].map(([x, y], i) => [
      shape(ring(x, y, 8), "metal", i === 3 ? red : blue),
      shape(ring(x, y, 3), "interior", paper),
    ]),
  ];
  const street = 679, stair = 949, run = 76, rise = 60, landing = stair + run * 4;
  const a = {
    garden: [103, street], traffic: [326, street], river: [585, street], college: [841, street],
    foot: [stair, street], top: [landing, street - 4 * rise], radiator: [1312, street - 4 * rise],
  };
  const bike = bicycle(a.river[0], street - 12);
  const sky = [
    // Paper for the profile covers the sea beneath this panel in every style.
    shape(box(0, split, 1400, 960 - split), "cutaway"),
    // A broadside printed twice folded beside the garden.
    K.place(K.group(shape(box(-45,-66,90,115), "cutaway", paper),
      shape(box(-35,-51,70,13), "roof", blue),
      line([[-36,-30],[36,-30]], 2),
      shape(box(-35,-20,30,28), "masonry", "#bca375", "diagonal"),
      times(5, i => line([[3,-20 + i * 6],[35,-20 + i * 6]], 1)),
      times(4, i => line([[-35,16 + i * 6],[35,16 + i * 6]], 1))), 101, 541, { turn: -9 }),
    // The broken signal over Charlesgate West.
    line([[258, street - 8], [258, 490], [318, 490], [318, 511]], 4),
    shape(box(296, 507, 44, 111), "foundation", blue),
    times(3, i => shape(ring(318, 529 + i * 33, 12), "interior", "#b69f73")),
    line([[290, 625], [347, 500]], 3.5),
    // The bridge is a symbol for a crossing. Its spans are unmeasured.
    K.water(377, 784, 416, 101, { tint: "#87b7bf", waves: 0 }),
    [448, 726].map(px => [shape(box(px, 685, 22, 101), "masonry", "#bcaa8b", "horizontal"),
      shape(box(px - 9, 773, 40, 14), "foundation", blue)]),
    line([[371, 691], [799, 691]], 6, "deck"),
    line([[379, 649], [511, 649]], 2.1), line([[661, 649], [790, 649]], 2.1),
    [379, 661].map(start => times(7, i => line([[start + 21*i, 649], [start + 21*i, street]], 1.3))),
    [415, 713].map(px => [809, 834, 859].map(y =>
      line([[px - 14, y], [px, y - 4], [px + 15, y + 2], [px + 35, y - 3]], 1, "canal"))),
    F.crowd(857, street - 8, { scale: 4.5, rows: 1, w: 25, n: 4, seed: 7 }),
    bike, F.person(510, street - 9, { scale: 4.5, pose: "stand", tint: blue }),
    // Steps and railings identify the climb to the office.
    times(4, i => {
      const x = stair + i * run, y = street - i * rise;
      return [K.stairs(x, y + 16, run - 12, rise, 8, { solid: false, tint: "#bd945b" }),
        shape(box(x + run - 12, y + 16 - rise, 12, 8), "masonry", gold),
        line([[x, y + 10], [x, y - 42], [x + run - 12, y - 42 - rise], [x + run, y - 42 - rise]], 1.8),
        line([[x, y + 28], [x + run - 12, y + 28 - rise]], 3.5, "deck")];
    }),
    shape(box(landing, a.top[1] + 12, 115, 14), "masonry", gold),
    times(7, i => shape(box(landing + 18 + i*12, a.top[1] - 66, 9, 57), "metal", "#92674e")),
    line([[landing + 7, a.top[1] - 54], [landing + 111, a.top[1] - 54]], 2.6),
    line([[landing + 7, a.top[1] - 18], [landing + 111, a.top[1] - 18]], 2.6),
    // The solid band carries the bicycle. The newspaper arc stays above it.
    shape(K.ribbon([a.garden, a.foot, a.top, a.radiator], 9, 9), "roof", red),
    [218, 419, 750, 903].map(x => shape([[x, street - 12], [x + 19, street], [x, street + 12]], "roof", red)),
  ];
  const visits = [
    visit("taylor/paper", "Brighton", "The morning Globe", ch1 + "after Roscommon leaves",
      "The landlord crushes the pumpkins. Taylor buys a paper and learns of a waste oil fire across town in Southie.",
      [["News in Brighton", toTime(ride, "paper")]], [0, 1, 4]),
    visit("taylor/traffic", "Charlesgate West", "Four lanes", ch1 + "Commonwealth Avenue",
      "The signal has failed. Taylor works his way into the crossing one lane at a time.", [["The junction", toTime(ride, "traffic")]]),
    visit("taylor/charles", "Mass Ave Bridge", "Halfway across", ch1 + "over the Charles",
      "Taylor stops and sniffs. He wonders what someone might have dumped upstream last night. He has no culprit.",
      [["Yesterday’s call to Fotex", toTime(ride, "fotex")]], [0, 2]),
    visit("taylor/mit", "MIT", "Through campus", ch1 + "students and shops",
      "Taylor rides past the students. The scars on his lock bring back a gate at a toxic site last year.",
      [["The lock and the gate", toTime(ride, "lock")]], [0, 3]),
    visit("taylor/gee", "GEE office", "At the radiator", ch1 + "stairs and Tricia’s desk",
      "Taylor carries his bicycle up four flights past campaign slogans and locks it to the radiator. Tricia has messages from Fotex. Taylor associates that company with Boston Harbor.",
      [["What he sends to Blue Kills", "#" + paperId + "?item=packet"]], [0, 5]),
  ];
  const trips = fieldTrips();
  const at = ([x,y]) => [K.round(475 + x * 0.335), K.round(242 + y * 0.335)];
  const anchor = Object.fromEntries(Object.entries(a).map(([name, point]) => [name, at(point)]));
  const panels = [shape(box(0, split, 1400, 960 - split), "cutaway"),
    K.place(K.group(sky.slice(1)), 475, 242, { scale: 0.335 }),
    line([[35,555],[1365,555]], 1.8), line([[207,572],[207,931]], 1.5),
    line([[391,391],[391,517]], 1.1, "guide"), line([[1020,391],[1020,517]], 1.1, "guide")];
  write({
    id: ride, title: Z, name: "News travels farther",
    sources: [grove, ...controls.map(({ id }) => locations[id][3]), ...zSources.slice(1)],
    mapSources: [
      "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
      "https://www.mass.gov/info-details/massgis-data-state-outlines",
      "https://www.mass.gov/info-details/massgis-data-networked-hydro-centerlines",
      "https://www.mass.gov/info-details/massgis-data-hydrography-1100000",
    ],
    note: "The Globe carries news of the fire west. Taylor pedals east. The locator combines GeoNames localities (CC BY 4.0) with Natural Earth and MassGIS shorelines. Below the ride, read the numbered chapters from left to right. Each strip follows one outing or pursuit.",
    limits: "The scale applies to the Mercator map near Brighton. The fire and house have no precise address here. The strips preserve sequence, with breaks between trips and no distance scale. Grove Atlantic supplies chapter 1. Later chapters follow an English transcription of uncertain edition. Taylor’s course inland is fragmentary.",
    geography: { ...survey, cartouche: [204, 184], compass: [1294, 108], panels: { y: [split,555] },
      scale: { ...projection.scale, label: "Boston above · 2 km" } },
    land: { coast: shores(frame, harborShore), rivers: streams(frame, [charles]), lakes: shores(frame, [lowerBasin]) },
    anchors: anchor, scene: K.group(locator, panels, trips.strokes),
    places: {
      regions: { "Boston references": [0,0,1400,split], "Ride in profile": [0,split,1400,555 - split],
        "Field trips": [0,555,1400,405] },
      settlements: { Brighton: spot(anchor.garden, -8, 24), "Charlesgate West": spot(anchor.traffic, -3, 49),
        "Mass Ave Bridge": spot(anchor.river, 0, 24), MIT: spot(anchor.college, 0, 26),
        "GEE office": spot(anchor.radiator, 16, 14), ...trips.settlements },
      titles: {
        "Brighton · reader": caption(hx + 48, hy - 26, 19),
        "Charles River": caption(360, 61, 21, "river"),
        "Harvard Bridge": caption(bridge[0] + 57, bridge[1] + 44, 19),
        "MIT campus": caption(campus[0] - 43, campus[1] - 25, 19),
        "Southie · oil fire": caption(nx - 140, ny - 42, 20, "warning"),
        "Boston Harbor": caption(harbor[0] - 31, harbor[1] + 38, 21, "river"),
        "The Globe": caption(610, 253, 32), "A report travels west": caption(610, 328, 18, "tier"),
        "Chapter 1": caption(204,417,17,"tier"), "A ride across the Charles": caption(204,457,25),
        "A fire in the morning paper": caption(204,490,18),
        "Dumping upstream?": caption(706,398,22,"warning"), "Signal out": caption(565,397,14),
        "Four flights": caption(863,478,17,"chamber",-37), "Radiator": caption(869,380,14),
        "Later chapters": caption(1194,417,17,"tier"), "In the field": caption(1194,457,25),
        "Reading the numbered trips": caption(1194,490,18), ...trips.titles,
      },
    },
    routes: [walk("Sangamon Taylor", "Chapter 1 · From Brighton to the GEE radiator. The paper carries the fire across town before Taylor starts pedalling.", [0,1,2,3,4,5], visits),
      ...trips.routes],
    passages: [leg("Brighton", "Charlesgate West", at([213,street])), leg("Charlesgate West", "Mass Ave Bridge", at([420,street])),
      leg("Mass Ave Bridge", "MIT", at([745,street])), leg("MIT", "GEE office", anchor.foot, anchor.top), ...trips.passages],
  });
}
boston();

function returns() {
  // The dates sort mentions into bins. A shared height expresses a shared
  // description of time, never the simultaneity of two acts.
  const events = series(Z, [
    ["garden", "today", "Roscommon’s car", ch1 + "an hour after dawn",
      "Roscommon drives over the young pumpkins. Taylor hears the damage before he goes outside."],
    ["years", "past", "Earlier visits", ch1 + "the annual pattern",
      "Taylor remembers the landlord doing this in other years. Water for the garden comes out of Roscommon’s pocket."],
    ["paper", "today", "Fire in the Globe", ch1 + "buying the paper",
      "A reader in Brighton learns of a fire involving contaminated oil in Southie. This point dates the reading."],
    ["cable", "today", "A river on TV", ch1 + "the kitchen",
      "Taylor changes channels. A southern river appears on the kitchen television."],
    ["soil", "past", "Sifting rubble", ch1 + "the backyard",
      "The ruined garden prompts a memory of preparing the plot with Bartholomew and Ike."],
    ["ride", "today", "After breakfast", ch1 + "leaving for work",
      "Taylor sets off by bicycle after coffee and the comics."],
    ["storm", "past", "Hurricane Alison", ch1 + "the wet streets",
      "The storm passed two days earlier. Taylor describes its aftermath on his way to work."],
    ["traffic", "today", "Charlesgate", ch1 + "the broken signal",
      "The jam on Commonwealth Avenue leaves a narrow way through for bicycles."],
    ["bridge", "today", "Air off the Charles", ch1 + "midway over the river",
      "The sniff takes place now. An upstream release the previous night is only a possibility."],
    ["lock", "past", "Scars on the lock", ch1 + "riding through MIT",
      "Taylor recalls padlocking a gate the previous year. The owners tried to cut through the lock."],
    ["desk", "today", "Tricia’s desk", ch1 + "the GEE stairs",
      "The bicycle stays at the radiator. Tricia tells Taylor about the van and the calls."],
    ["fotex", "call", "Fotex", ch1 + "the previous conversation",
      "Yesterday Taylor hinted at a shutdown. The company wants to know whether to close today. This conversation identifies no source on the Charles."],
    ["jersey", "plan", "Jersey planned", ch1 + "the assignment",
      "Taylor intends to go to New Jersey tomorrow to pursue a different company. The plan surfaces while he is still in the office."],
    ["pond", "past", "Sweetvale pond", ch1 + "the runner and his sample",
      "Before joining GEE, Taylor investigated a pond and asked Esmerelda to look up the history of the site."],
    ["copies", "today", "Sports pages", ch1 + "microfilm copies",
      "Now Esmerelda’s copies show Taylor where a Blue Kills newspaper runs environmental coverage."],
    ["kills", "past", "Blue Kills visit", ch1 + "the earlier press release",
      "Taylor recalls investigating a discharge on his previous trip. He draws on his findings while writing the article."],
    ["post", "today", "The envelope", ch1 + "the mailing",
      "Taylor sends his article and stock photographs to the senior sports editor’s home."],
    ["van","today","Wyman’s van","Chapter 2 · Revere Beach Parkway",
      "Taylor and Gomez salvage parts from the abandoned van beside the Everett River. A Basco guard arrives as they are leaving.",16],
    ["candidate","today","Pleshy","Chapter 3 · lunch with Rebecca near Harvard Square",
      "Rebecca tells Taylor that Alvin Pleshy is running for president. Her evidence comes from a friend at a bank. She has heard that he has already put his holdings in trust.",17],
    ["ousted","past","A founder","Chapter 3 · the comparison with Smirnoff",
      "An argument about where GEE should draw the line brings up Hank Boone. Taylor remembers how a founder of the organization came to be expelled seven years earlier. He credits Boone with getting results while rejecting his use of violence.",17],
    ["grail","today","At the club","Chapter 4 · Dolmacher in the dining room",
      "Dolmacher hints at a process he thinks an environmentalist would welcome. He gives Taylor a way to find him again.",1],
    ["grid","today","A costly grid","Chapter 4 · Project Lobster",
      "A regular grid of samples from the bottom of the harbor would cost more than GEE can spend. Taylor wants to borrow the fishermen’s reach.",1],
    ["catch","today","Trap sites","Chapter 4 · Scoundrel off East Boston",
      "Gallagher’s crew mark the catch locations. The lobsters can now tell Taylor something about particular stretches of water.",1],
    ["newsletter","today","New boss","Chapter 5 · the mail in Watertown",
      "Among the papers he gets as a small shareholder Taylor finds a newsletter with two portraits. At Biotronics, a man from Basco has replaced the founder. Taylor will have trouble placing the new president’s face when they meet.",18],
    ["decoy","jersey","The decoy","Chapter 6 · the two departures",
      "Artemis attracts attention while Taylor and Tom slip away in another Zodiac. Debbie and Tanya have already closed off the gate on shore.",2],
    ["byline","jersey","Red in print","Chapter 6 · the previous day’s sports section",
      "The narration goes back a day to a story under Grooten’s name. GEE appears as an authority on the risk to fishing. A picture shows a dead flounder.",2],
    ["pipe","jersey","Offshore end","Chapter 7 · Tom’s last sounding",
      "A series of dives establishes a mile of pipe with openings on alternate sides. Closing one outlet will scarcely affect the discharge.",2],
    ["shop","jersey","Dave’s ride","Chapter 8 · the hardware store",
      "On the way to the store Taylor discovers that his driver, Dave Hagenauer, goes fishing with Red Grooten.",2],
    ["preview","jersey","TV pitch","Chapter 9 · the television reporter at Blue Kills",
      "The reporter already has material about the action at the marsh. Taylor promises him better pictures the next day, when he will have a chance to see the work GEE has been doing out of camera range.",3],
    ["banner","past","Fotex flag","Chapter 9 · the gift for Captain Jim",
      "Debbie’s present takes Taylor back to a design she made for a Fotex water tower. After that he found a miniature of her banner flying from his own boat. He took it as an early sign that she liked him.",19],
    ["nylon","jersey","The gift","Chapter 9 · on the deck of the Blowfish",
      "The design has grown to the scale of the ship. Taylor remembers helping to lay out the nylon at Debbie’s apartment. The crew applauds her when they give the big flag to Jim.",19],
    ["beach","jersey","On camera","Chapter 10 · the Omni and the diffuser",
      "Television crews surround the beach demonstration. The divers report that the flow through the diffuser has stopped.",3],
    ["arrest","jersey","Charges","Chapter 11 · the lawyer",
      "An arrest raises a difficulty for the company. His lawyer sees how the charge might force the company to identify the contents of the pipe in court.",3],
    ["cut","summer","Cut foot","Chapter 12 · Spectacle Island landing",
      "When Wes rescues Taylor from the party on the island, Taylor cuts his foot against metal. The wound makes walking painful.",4],
    ["barge","summer","Old barge","Chapter 12 · northeast shore",
      "Taylor explores by boat and studies a barge stranded well above low tide. Its position seems hard to account for.",4],
    ["tape","summer","A song","Chapter 13 · the answering machine after the hospital visit",
      "Bart identifies a recording of Poyzen Boyzen on the answering machine. The song ends in a scream. When Taylor calls Debbie she sounds fine, but he warns her that he has been threatened.",20],
    ["alison","past","Adrift","Chapter 14 · Esmerelda’s Globe search",
      "A report takes the reader back to Hurricane Alison. A barge broke loose from Winthrop during exceptionally high water.",5],
    ["tanya","summer","Tanya’s bench","Chapter 14 · university laboratory",
      "A missed handoff sends Taylor to the lab, where he finds a lobster with almost no liver left and sacs full of oily material.",5],
    ["mud","summer","Another jar","Chapter 15 · between Spectacle and South Boston",
      "Taylor returns to the area indicated by the fishermen. The bottom is littered with debris. After discarding a sample contaminated with latex, he takes another and brings it to the surface in the rain.",5],
    ["watch","summer","No lights","Chapter 15 · surfacing and the run back to the club",
      "A big blue boat without running lights pulls away near the dive site. On the way back Taylor recognizes the Cigarette he had seen idling in the channel. He thinks someone was watching him.",5],
    ["assay","summer","Positive","Chapter 15 · the test after Bart picks him up",
      "Taylor locks himself in the university lab and tests the jar from his dive. He puts the concentration of PCBs at roughly a hundred times the previous harbor record. His confidence now rests on a single sample.",5],
    ["blank","summer","Empty results","Chapter 16 · repeat survey",
      "The larger collection comes back negative. Taylor retests it himself and still cannot reproduce the original result.",5],
    ["papers","west","On the train","Chapter 17 · the coach and Alan’s papers",
      "Alan has a map showing where the industrial property in Buffalo ends. Taylor has been reading about a takeover. The company they are investigating is about to be bought by Basco.",21],
    ["shard","summer","Red metal","Chapter 18 · looking back at the second survey",
      "Taylor wonders whether someone switched the samples while they sat in the car. He remembers a red scrap of a soft-drink can in one of them. He saw the same scrap the next day, a point against his theory.",21],
    ["buffalo","west","Buffalo","Chapter 19 · the sewer protest",
      "GEE takes its campaign to a manhole in Buffalo. Neighbors supply food while company security watches the group.",6],
    ["boss","west","Laughlin","Chapter 19 · the conversation upstairs in Buffalo",
      "When Taylor asks whether Laughlin works for Biotronics the others laugh. He is its president. Taylor remembers seeing his picture. Laughlin wants a quieter meeting about work that might interest him.",6],
    ["message","case","A reminder","Chapter 20 · the tape saved for Taylor in Brighton",
      "Dolmacher sounds so friendly that Taylor listens three times. He invites Taylor to join a weekend game in New Hampshire and reminds him of the appointment with Laughlin.",7],
    ["photo","past","1956 photo","Chapter 20 · Globe business section, July 13, 1956",
      "Esmerelda finds a photograph of new transformers at Basco in Everett. Taylor starts wondering where the old ones went. The picture alone cannot tell him.",7],
    ["meeting","case","Biotronics","Chapter 20 · conference room",
      "Laughlin and Dolmacher defend the release of a PCB-consuming organism. Taylor refuses to endorse the cleanup.",7],
    ["spill","past","The impact?","Chapter 20 · Taylor’s account of the transformers",
      "Taylor reconstructs a possible collision during Alison. He thinks the barge ruptured buried transformers. His explanation comes after the interview begins.",7],
    ["dive","case","Bay sludge","Chapter 21 · Dorchester Bay outfall",
      "A trap that smells of oil and a sick fishing family leave the laboratory puzzle unresolved. Taylor brings up tissue and sludge.",8],
    ["duel","case","Speedboat","Chapter 21 · the return to the Zodiac",
      "A propeller alerts the diver to the waiting Cigarette. He gets back into the Zodiac but cannot simply head home.",8],
    ["wreck","case","Pilings","Chapter 21 · Fort Point Channel",
      "The speedboat crashes in pursuit. Taylor reaches the shore near the Summer Street Bridge.",8],
    ["test","case","Mixture","Chapter 22 · the laboratory",
      "The Dorchester sample tests positive for a range of organic chlorine compounds. Rain could erase the evidence still in the sewers.",9],
    ["gap","case","Natick","Chapter 22 · Bart’s van",
      "Taylor and Bart follow the signal until it vanishes across a subdivision. They find Biotronics nearby, without a matching discharge from the houses.",9],
    ["blast","flight","The blast","Chapter 23 · Brighton",
      "Taylor and Bart are outside when the house explodes. Headlines cast Taylor as a bomber. He takes the Zodiac to sea.",10],
    ["jim","flight","Jim’s truck","Chapter 24 · waking up",
      "Through the curtains of a Winnebago Taylor sees Jim Grandfather’s truck. Weak and disoriented, he has no clear idea of where he has landed.",10],
    ["portrait","past","School portrait","Chapter 24 · newspapers in hiding",
      "The press digs out a school photograph to tell a story about Taylor’s childhood. He mocks the reporters’ attempt to explain an alleged crime through his school record.",10],
    ["overturned","flight","Nova Scotia","Chapter 24 · the news in town with Jim",
      "Television shows an overturned Zodiac on a beach in Nova Scotia. The route on the accompanying map would take Taylor east from the Maine coast. Jim offers the storm as an explanation while the supposed fugitive watches beside him.",10],
    ["rash","flight","Rash","Chapter 25 · the Singletarys’ freezer",
      "Taylor notices lesions on his own skin. The local freshwater fish he has been eating complicate his theory about contaminated lobsters.",11],
    ["boone","flight","Boone joins","Chapters 25–26 · camp and return",
      "Taylor explains his predicament to Boone. Boone and Jim accompany him back to Boston in search of Dolmacher.",11],
    ["remember","today","In the book","Chapter 26 · driving past a pay phone",
      "The sight of a pay phone brings back Dolmacher’s invitation at the yacht club. Taylor remembers that he can look the man up in the directory.",11],
    ["house","flight","Medford","Chapter 26 · Dolmacher’s bathroom",
      "The group enters Dolmacher’s home. A wallet identifies the dead man there as a member of Basco Security.",11],
    ["borrowed","flight","The map","Chapter 27 · leaving Kelvin’s house in Belmont",
      "Dolmacher has already visited Kelvin, who thinks he went north. When pressed for his reason, Kelvin says his visitor borrowed a map of New Hampshire. The weekend game Dolmacher mentioned on the answering machine now looks worth investigating.",11],
    ["festival","north","Papers","Chapter 28 · Boone returns with newspapers",
      "The papers Boone gathers at cafés put Pleshy at the Lumbermen’s Festival in the morning. Jim persuades Boone to wait for daylight. They can use the time to learn more about Dolmacher at the game cabin.",12],
    ["rally","north","Cameras","Chapter 29 · the festival",
      "Dolmacher aims at Pleshy. Cameras catch different parts of the intervention, including Boone knocking the candidate down. Boone takes a paint pellet in the face.",12],
    ["kelvin","north","Oxygen","Chapter 30 · return to Kelvin",
      "A television interview buys the trip home. Kelvin explains why oxygen-poor water matters and proposes treating affected areas.",12],
    ["news","return","TV news","Chapter 31 · the evening news and two Boston papers",
      "Taylor sees Boone’s part in the intervention played back on television. A still from the tape now serves as Dolmacher’s portrait. Taylor takes the Globe to the table and leaves the Herald to Boone.",22],
    ["banks","past","Grand Banks","Chapter 31 · Boone remembers an earlier encounter",
      "A familiar ship name prompts Boone to recall a protest on the Grand Banks. A drum dropped from the Basco Explorer into his inflatable boat and broke the keel. His story precedes the explanation of what caught his eye.",22],
    ["arrival","return","Due in","Chapter 31 · the shipping column in the business pages",
      "Boone shows Taylor a notice that the Explorer is due in Everett from New Jersey that evening. Taylor dismisses it as routine traffic. He still intends to look for evidence under the barge on Spectacle Island.",22],
    ["drum","island","A drum","Chapter 32 · approaching the anchored Explorer",
      "The ship’s anchor chains run straight down. From the small boat Taylor can see a drum being lowered toward a Boston Whaler. Boone remarks on the reversal. This time the boat underneath belongs to the other side.",13],
    ["shrine","island","Shrine","Chapter 33 · the barge",
      "Taylor and Boone search the compartments for evidence of the old dumping. A fight drives them out.",13],
    ["fish","island","Fresh kill","Chapter 33 · surf below the barge",
      "The fish appear to have died together. Taylor suspects another substance in the water near the Explorer and wants the ship intact.",13],
    ["cushion","island","Debbie","Chapters 34–35 · the unlit boat",
      "Taylor and Bart double back for Debbie. She has lost both her samples and her camera to her captors.",14],
    ["shoulder","today","Same shoulder","Chapter 36 · approaching the bridge",
      "Another abandoned van recalls the one Taylor and Gomez stripped on the opening day. Taylor now wonders whether Wyman’s accident was a rehearsal.",15],
    ["mine","last","Mine","Chapter 36 · under the Explorer",
      "Taylor discovers a mine beneath the ship. The machinery he hoped to preserve as evidence is now in immediate danger.",15],
    ["rope","last","Towline","Chapter 36 · on deck",
      "Under fire Taylor hauls the line in front of the cameras. After the explosion he sees a bridge passing overhead.",15],
    ["tow","last","The press","Chapter 37 · Joe Gallagher’s tow",
      "Gallagher brings the Explorer downriver. Tanya and Bart raise their flag and reporters have access to the ship.",15],
    ["new","last","New boat","Chapter 37 · release from hospital",
      "The legal consequences are still unsettled. Taylor draws Basco’s emblem on the replacement Zodiac and goes back out on the harbor.",15],
  ]);
  const bands = [
    ["past","Earlier",blue], ["call","Yesterday","#895639"], ["today","Opening day",red],
    ["plan","Tomorrow","#476b46"], ["jersey","New Jersey","#92552f"], ["summer","Summer",blue],
    ["west","Buffalo","#7e5144"], ["case","Inquiry",red], ["flight","On the run","#476b46"], ["north","Rally","#523d6a"],
    ["return","The Pearl","#73502f"], ["island","The island","#2a6653"], ["last","The tow",blue],
  ];
  for (const e of events) {
    e.order = e.readingOrder;
    e.orderSegment = "reading";
    e.segment = "time";
    e.t = 1 + bands.findIndex(row => row[0] === e.track);
    if (e.id === "byline") e.t -= 0.55;
    if (e.id === "spill") e.certainty = "inferred";
    e.narrativeRole = ["past","call"].includes(e.track) || ["byline","shard","remember","shoulder"].includes(e.id) ? "flashback" : "main";
  }
  const { links, journeys } = traces(events);
  write({
    id: ride + "-timeline", title: Z, name: "The lock remembers", sources: [...zSources,citeZ("Chapter 2 · Wyman’s van and Basco Security at the bridge"),
      citeZ("Chapter 3 · Rebecca’s interview and Hank Boone’s expulsion"),
      citeZ("Chapter 5 · the Watertown bar and the two portraits from Biotronics"),
      citeZ("Chapter 9 · Debbie’s Fotex banner, the flag on Taylor’s Zodiac and Jim’s present"),
      citeZ("Chapter 13 · Bart identifies the song and Taylor telephones Debbie"),
      citeZ("Chapters 17–18 · the Buffalo plant map and Taylor’s doubts about the samples"),
      citeZ("Chapter 31 · the television replay, Boone’s recollection and the shipping notice")],
    note: "The bicycle lock sends Taylor back a year. Later a newspaper sends him back to a storm he has already described. Follow the falls in the line to see what he learns by looking back.",
    limits: "Grove Atlantic supplies chapter 1. Later events follow an English transcription of uncertain edition. The bands group episodes and recollections, with no equal intervals implied. Taylor offers the impact of the barge as an explanation.",
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Chapters in reading order", cartouche: [395,190],
      chronology: {
        basis: "Read left to right. Height gives the period being discussed. The lowest band includes all memories earlier than yesterday, including the 1956 photograph. The first mention of New Jersey is a plan.",
        travel: "Follow the long drops after New Jersey. The barge recalls the storm. A photograph shows new transformers. By the time Taylor gets to Biotronics he has an idea about the old ones.",
        uncertainty: "Grooten’s story predates the diversion by a day. Taylor recalls the red scrap after the second survey. Both short drops stay close to the events they qualify. The phone book and the abandoned van send Taylor back to his opening day.",
        refs: [0,2,4,5,7],
      },
      tracks: bands.map(([id,name,tint]) => track(id,name,"Story time",tint)),
      warp: {
        mode: "narrative", readingScale: { ...scale("reading", events.length, "scene"), xLeft: 158, xRight: 1365 },
        storyScale: { unit: "period", segments: [{ id: "time", mode: "linear", t0: -1.7, t1: 13.7, weight: 1 }] },
        storyLabel: "Time in Taylor’s account",
        storyTicks: bands.map(([,label],i) => tick(i+1,label,"time")),
      },
      axis: { ticks: ["garden","grail","decoy","beach","barge","blank","meeting","test","jim","rally","shrine","mine","new"]
        .map(id => events.find(e => e.id === id)).map(e => tick(e.order,e.locator.split(" · ")[0].replace(/^Chapters? /,"Ch. "),"reading")) },
      events,
      links: links([
        ["bridge","lock","retrograde","Beyond the bridge, the scars on the bicycle lock recall last year’s action at a gate.",{ curve:26 }],
        ["barge","alison","retrograde","The stranded barge prompts an archive search that takes Taylor back to Alison.",{ curve:28 }],
        ["banner","nylon","causal","The design that worked on the water tower gives Debbie a motif for Captain Jim’s present.",{ curve:25 }],
        ["mud","blank","causal","The result from Taylor’s one jar leads him to organize a much larger survey. He can return to the same waters, but the new samples tell a different story."],
        ["boss","message","causal","Dolmacher’s reminder follows up the invitation from Laughlin. The purpose of the meeting is still unclear to Taylor."],
        ["news","banks","retrograde","The business pages send Boone back to the time a drum from the Explorer struck his boat.",{curve:28}],
        ["meeting","spill","retrograde","Taylor reaches back to the storm to challenge the company’s claims.",{ certainty:"inferred", curve:28 }],
        ["dive","test","causal","The jar from the dive supplies the material for the overnight test."],
        ["rash","boone","causal","The rash convinces Taylor that going into hiding will not solve his problem."],
        ["rope","tow","causal","The secured line allows Joe to move the Explorer away from its berth."],
      ]),
    },
    routes: journeys([
      ["Taylor’s account","Follow the first chapter from garden damage to the mailing, including memories and plans.",events.slice(0,17).map(e => e.id)],
      ["The sports page","Read from editorial research to the appearance of a story and the cameras on the beach.","copies kills post byline beach arrest"],
      ["The offshore survey","Follow Taylor and Tom from the diversion to an unexpected shopping list and the public action.","jersey decoy pipe shop beach"],
      ["After the first sample","Follow Taylor from the disappointing tests in Boston through the campaign in Buffalo to the offer at Biotronics.","mud blank buffalo meeting"],
      ["Project Lobster","Compare samples linked to traps with repeat tests on the harbor floor and the company’s explanation.","grid catch tanya mud blank meeting dive test gap"],
      ["A barge out of place","Revisit the same storm through the island trip, the newspaper and Taylor’s theory about the transformers.","storm cut barge alison photo spill shrine fish"],
      ["Taylor in flight","The explosion separates Taylor from Boston until symptoms bring him back to investigate with Boone and Jim.","blast jim portrait rash boone remember house rally kelvin"],
      ["Two roads back","A telephone and a parked van bring back encounters from Taylor’s first day. One points toward Dolmacher and the other toward the ship.","van grail remember house shoulder mine"],
      ["Saving the evidence","Follow Taylor back across the harbor, from the fight on the barge to the public tow and the next trip out.","shrine fish cushion mine rope tow new"],
      ["A founder outside GEE","Start with Rebecca’s question about political violence. When Taylor finally needs Boone, they have a different problem on their hands. The founder’s seafaring experience matters again on the way to the island.",
        "candidate ousted blast jim boone festival rally news banks drum"],
      ["What the cameras miss","Follow Taylor’s promise of a better story in New Jersey. Later somebody else draws his escape route. At the festival, the two cameras tell different parts of the same story.",
        "decoy byline preview beach arrest portrait overturned rally news"],
      ["Debbie’s designs","A water tower, an inflatable and a ketch carry versions of the same emblem. Look for the flag again after Taylor and Bart find Debbie and Gallagher takes the ship downriver.",
        "banner nylon tape cushion tow"],
      ["Checking the sample","Follow the jar from the dive through the test after the storm. The scrap of metal comes back to Taylor on the road. He still needs an explanation for the disappearance of the PCBs.",
        "mud watch assay blank shard meeting spill"],
      ["The new president","A tantalizing hint from Dolmacher, a change of officers and a proposed takeover explain why the man Taylor meets in Buffalo has an interest in Boston Harbor.",
        "grail newsletter papers buffalo boss message meeting spill"],
      ["The ship in the column","Trace the Explorer from the newspapers at the Pearl to a transfer on the water. Follow Boone’s memory of a different encounter before the men return to the barge.",
        "news banks arrival drum shrine fish cushion mine rope tow"],
    ]),
  });
}
returns();

function article() {
  const evidence = (id, name, where, note) => claim(id, name, ch1 + where, note);
  const mail = (id, name, note) => evidence(id, name, "Blue Kills mailing", note);
  const arrow = (from, to, tint, source, more) =>
    ({ mark: "link", from, to, arrow: "end", tint, weight: 2.6, ...source, ...more });
  // Compare the two flounder pictures without a link asserting identity.
  const fish = F.fish(1174, 262, { scale: 4.75 });
  const spec = [
    text(891, 77, "What goes to the sports editor?", 38, "title"),
    { mark: "key", at: [517, 125], columns: 4, width: 202, size: 16, items: [
      { text: "Borrowed material", tint: "blue" }, { text: "Local evidence", tint: "teal" },
      { text: "Taylor’s pitch", tint: "red" }, { text: "Later account", tint: "gold" },
    ] },
    { mark:"band", box:[41,185,340,373], tint:"blue" },
    { mark:"band", box:[419,185,532,373], tint:"red" },
    { mark:"band", box:[988,185,371,373], tint:"blue" },
    rule([[41,171],[1359,171]],"ink",1.4),
    text(212, 211, "On Taylor’s desk", 16, "heading"),
    card([63,229,293,65], "Newspaper copies", "Four sports stories", 21, "blue", "page",
      evidence("copies","Esmerelda’s copies","microfilm from the Lighthouse-Republican",
        "Four reporters cover a dump, a highway, a river film and a chemical plant. Each story takes 2,500 words. To Taylor the uniform length and language suggest one strong editorial hand. He has a model for his own contribution.")),
    card([63,311,293,65], "Solvent research", "Fish and waterfowl", 21, "blue", "page",
      evidence("studies","General research","the two subject headings in Taylor’s files",
        "One file concerns sport fish in the Mid-Atlantic. The other concerns waterfowl in estuaries. Taylor wrote both sets of paragraphs long ago, drawing on research and sometimes quoting himself on behalf of GEE.")),
    card([63,393,293,65], "His press release", "A discharge at Blue Kills", 21, "teal", "page",
      evidence("release","Taylor’s local finding","the chromatograph on the previous Blue Kills trip",
        "Taylor says he identified what the company was putting into the water on an earlier visit. His press release supplies a local observation for the middle of the story. The account of the mailing gives no location for the photographed animals.")),
    card([63,475,293,65],"Two editors","A check of the masthead",19,"blue","plain",
      evidence("names","Who gets the story?","the most recent masthead",
        "Taylor has wondered whether the editor whose style he recognizes might already have retired. Esmerelda’s copy still lists Everett Grooten as senior sports editor and Alvin Goldberg as sports-page editor. The envelope goes to Grooten.")),
    text(683,211,"The inverted pyramid",16,"heading"),
    card([458,229,452,65], "A risk to sportsmen", "Who might feel the effects first?", 23, "red", "box",
      evidence("lead","The opening claim","topic sentence for the sports section",
        "The story warns people who hunt and fish of possible harm. Taylor frames the risk as a prediction. He calls the residents Blukers, matching the usage he found in the old sports stories.")),
    card([505,311,358,65], "The body", "Research and a local finding", 21, "teal", "box",
      evidence("body","What supports the warning","press release and old files",
        "Taylor blends his own findings with general research. He quotes GEE while writing for GEE. A reader of the pitch could mistake the several voices in the story for independent sources of the local evidence.")),
    card([562,393,244,65], "Last paragraph", "GEE may visit", 20, "ink", "box",
      evidence("close","A hint of a visit","the word count before the final paragraph",
        "He has 2,350 words when he finishes shaping the story. Only then does he add a hint that GEE may turn up soon. He gives no word count for the version he mails.")),
    arrow("copies","lead","blue",evidence("style","Local style","the newsroom conventions Taylor identifies",
      "The reports all ran in sports because the local readership includes hunters and anglers. Taylor keeps the opening sentence simple and puts the strongest news first, just as the paper’s other writers do.")),
    arrow("studies","body","blue",evidence("research","Reused material","the change in the word processor",
      "Taylor changes the label for the voices he quotes from source to authority. The paper normally uses that term for company representatives. In this account it will also give weight to GEE.")),
    arrow("release","body","teal",evidence("local","The central finding","where the earlier press release enters the article",
      "A past discharge is the basis for a warning about future harm. The earlier trip and the proposed visit at the end of the article are separate occasions."),{ via:[[430,417]],bend:"arc" }),
    text(1174,211,"In the photographs",16,"heading"),
    rule([[1043,223],[1305,223],[1305,300],[1043,300],[1043,223]],"blue",1.6),
    ...fish.structures.map((s,i) => ({ mark:"shape", points:[...s.points,s.points[0]], tint:"blue", fill:i ? "ink" : "blue" })),
    rule(fish.lines[0].points,"blue",2),
    card([1010,311,327,65],"Stock photographs","Dead flounder and two-headed ducks",21,"blue","page",
      mail("photos","GEE stock photographs","The standard pictures fit the newspaper columns. Taylor gives no location for either scene. Both subjects could illustrate the research paragraphs without telling the reader anything about this estuary.")),
    text(1174,413,"Where?",25,"title","red"),
    rule([[1043,432],[1305,432]],"red",1.8,"dashed"),
    text(1174,461,"No site given",19,"caption","red"),
    card([1010,475,327,65],"A duck downstream?","A hope in chapter 6",19,"gold","plain",
      claim("duck","Which birds were there?","Chapter 6 · what the Blowfish crew might find",
        "As the diversion unfolds, Taylor imagines the crew searching the banks for a two-headed duck. He expects coverage of the search even if the crew finds nothing. His forecast cannot supply a home for the ducks in the packet.",[4])),
    card([497,478,374,68],"One envelope","To Red Grooten at home",22,"red","page",
      mail("packet","The editor’s envelope","Taylor uses an old-fashioned typeface and plain paper. He sends the story by express delivery to the senior sports editor’s home in case Grooten rarely comes to the office.")),
    arrow("close","packet","red",mail("article","The finished story","Taylor’s last paragraph puts GEE at the very end of a story that opens with the possible cost to local readers. He prints the result for mailing.")),
    arrow("photos","packet","blue",mail("enclosed","Enclosed separately",
      "The photos travel with the story. Column width is the link Taylor explicitly gives between the prints and the local paper."), {
        bend:"elbow", via:[[947,343],[947,512]], label:"Enclosed", side:"left", labelAt:0.6, size:15,
      }),
    arrow("names","packet","blue",mail("addressee","A name and an address",
      "The masthead supplies the role that makes Grooten the intended reader. Taylor explains why he chooses a private address but gives no account of finding that address.")),
    rule([[41,580],[424,580]],"gold",1.6), rule([[962,580],[1359,580]],"gold",1.6),
    text(693,585,"Blue Kills   ·   After the mailing",17,"heading","gold"),
    { mark:"band", box:[41,602,1318,321], tint:"gold" },
    text(208,628,"Chapter 6",15,"heading"),
    text(527,628,"In the same issue",15,"heading"),
    text(860,628,"Chapter 8",15,"heading"),
    text(1184,628,"Chapter 10",15,"heading"),
    card([61,642,293,62],"Red’s byline","Sportsmen and the estuary",19,"gold","page",
      claim("red","The printed story","Chapter 6 · the previous day’s coverage",
        "Taylor describes an article under Red’s name discussing effects on fishing. GEE is quoted on a possible closure of the entire estuary. The attribution echoes Taylor’s word choice but the narrator gives no comparison of the manuscripts.",[1])),
    card([382,642,293,62],"One dead flounder","Pictured beside the story",19,"gold","page",
      claim("printed","A photograph in print","Chapter 6 · beside the article",
        "The printed photograph and Taylor’s stock picture have a subject in common. He never identifies the animal in print as a local catch. There is no account of a second photograph running with the story.",[1])),
    card([713,642,293,62],"Dave’s Cadillac","A fishing partner of Red’s",19,"gold","round",
      claim("dave","The sports editor’s circle","Chapter 8 · the lift to the hardware store",
        "Taylor shares a press release with Dave Hagenauer. On the drive Dave says he and Red have hunted and fished together for years. He knows enough about the North Branch to fish elsewhere.",[2])),
    card([1041,642,293,62],"A beach of cameras","The office hint comes true",19,"gold","round",
      claim("cameras","GEE on the beach","Chapter 10 · the Omni and the diffuser",
        "Taylor turns on the speakerphone so the assembled reporters can hear his call to the company. He says the discharge exceeds the limits for all six permitted pollutants. The reporters hear the allegation and the reply.",[3])),
    rule([[62,733],[426,733]],"gold"),rule([[973,733],[1338,733]],"gold"),
    text(700,738,"What could a reporter see?",16,"heading"),
  ];
  // Each column compares a public account with what the observer could establish.
  const columns = [
    ["The diversion","maps","Tanya’s maps","The marsh north of town","Chapter 6 · the radio diversion and the motel rooms",
      "Tanya gets the press crews out of their rooms with maps and releases about the marsh. Taylor listens to traffic on the radio intended for the company guards. He and Tom have already gone the other way.",4,
      "diver","Two men in disguise","Whose samples?","Chapter 6 · Artemis and the diver",
      "A man in protective clothing works from one boat. A diver passes bottles up to the other. Taylor imagines the company trying to decide which is him. From the shore a spectator could see the exchange without identifying either man.",4,
      "The maps direct the spectators to the conspicuous operation on the estuary. They give no account of Tom and Taylor’s search offshore."],
    ["Two records","film","A camera underwater","Tom’s view of the pipe","Chapter 7 · replay through the viewfinder",
      "Tom hands the camera to Taylor. The recording shows a rusted pipe with an opening crossed by a bar. This picture can be traced to a dive and a cameraman. Taylor notices that the opening resembles GEE’s symbol.",5,
      "sketch","Fisk on deck","Pictures and a sketch","Chapter 9 · on the foredeck of the Blowfish",
      "Taylor shows Fisk pictures of the openings, sketches the diffuser and explains the operation. These pictures circulate aboard the boat. The account does not say that they went to Grooten.",6,
      "A feature Tom brings back on film reappears in Taylor’s briefing. The images explain the shape of the problem to a collaborator."],
    ["A telephone number","button","Press release and pin","By a stranded dolphin","Chapter 8 · meeting Hagenauer on the beach",
      "The older man who recognizes Taylor wants to know how reporters can reach him. Taylor explains that the number for the phone in the car appears on the releases and hands one over with a button.",2,
      "tip","An unnamed caller","A ditch behind the plant","Chapter 11 · the telephone in the Omni",
      "A caller describes a long history of solvent disposal and gives directions. Taylor recognizes the allegation as one already reported in the press. He gives no name for the caller here, so the attribution to Dave remains open.",8,
      "The same car phone is now receiving information. The earlier conversation gives one possible route for a call, without identifying who made this one."],
    ["At the microphone","pool","A child’s pool","Showing the discharge","Chapter 10 · before the phone call",
      "A beach camera can follow divers as they go into the water but cannot follow them all the way down. Taylor brings the dark liquid ashore and fills a pool where the press can film it. Its color makes an impression but measures no concentration.",3,
      "glass","A glass at the table","An invitation to drink","Chapter 10 · the company’s response",
      "After arguing over a map and the strength of the pipe, Taylor offers a company spokesman a glass of the dark liquid. The gesture brings the argument back to what the crowd can see.",7,
      "Taylor uses the same conspicuous color in two different displays. The first gives the cameras a subject. The second challenges the company’s confidence in what it discharges."],
  ];
  columns.forEach(([topic,id,title,caption,where,note,ref,id2,title2,caption2,where2,note2,ref2,relation],i) => {
    const x = [61,382,713,1041][i];
    spec.push(card([x,754,293,63],title,caption,18,"gold","box",claim(id,title,where,note,[ref])),
      card([x,844,293,63],title2,caption2,18,"gold","box",claim(id2,title2,where2,note2,[ref2])),
      arrow(id,id2,"gold",claim(id+"-to-"+id2,topic,where+" · "+where2,relation,[...new Set([ref,ref2])]),
        i === 2 ? {line:"dashed",arrow:"none"} : {}));
  });
  write({
    id: paperId, title: Z, name: "One envelope",
    sources: [grove, citeZ("Chapter 6 · Grooten’s article and the flounder"),
      citeZ("Chapter 8 · Hagenauer’s ride and his fishing partner"), citeZ("Chapter 10 · the pool and the phone call on Blue Kills Beach"),
      citeZ("Chapter 6 · Tanya and the press crews, Artemis and the diver"),
      citeZ("Chapter 7 · Tom’s tape of the offshore pipe"),
      citeZ("Chapter 9 · the briefing on the foredeck"),
      citeZ("Chapter 10 · the company’s map and the offer of a drink"),
      citeZ("Chapter 11 · the telephone call after the arrest")],
    note: "Taylor studies local sports coverage, reuses general research and inserts a finding from Blue Kills. Follow the stock pictures separately to the envelope. Compare what Red publishes with what Taylor sent. The bottom pairs trace the pictures, press releases and calls. The dashed line leaves the caller’s identity open.",
    limits: "Grove Atlantic supplies chapter 1. The later scenes follow an English transcription of uncertain edition. The fish represents the subject of a photograph. Neither the text of Red’s story nor the source of his photograph can be matched exactly to Taylor’s packet.",
    geography: { chart:"diagram", archetype:"board", cartouche:[212,95], subtitle:"The sports page", spec },
  });
}
article();
