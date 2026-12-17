// node tools/generators/snow-crash.js [data/snow-crash[-timeline|-cards]]
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { town } = require("../kit/map");
const { writeJSON, writeSheet } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const group = "snow-crash", title = "Snow Crash";
const [sample, , university] = require("../../data/plates/stephenson.json")[group].sources.map(s => s[1]);
const page = p => sample + "#page=" + (p + 9);
const edition = "Penguin, 2022 ·";
const volume = { title, author: "Neal Stephenson", companion: group, category: "Science fiction", preview: [0, 0, 1400, 960] };
const bookSource = (chapters,scene) =>
  "Neal Stephenson, Snow Crash (1992), chs. " + chapters + ", " + scene +
  " · Checked against an unofficial English transcription carrying the Roc imprint, edition unverified";
const all = sources => sources.map((_, i) => i);
const display = t => Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
const pool = 1517, approach = 1772, drop = 1794, limit = 1800;

function publish({ limits, routes = [], sources, ...sheet }) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const { spec } = writeSheet(dir, { ...volume, ...sheet,
    // The kit checks the linked bibliography. Keep the complete local index,
    // including print citations, on both the geography and its book.
    sources:sources.filter(s=>s.startsWith("https://")), geography:{...sheet.geography,sources}, books: [{ title, sources, limits, routes }] });
  if (sheet.anchors) {
    // Validate numeric positions first. Store shared vertices by name in the map.
    const keys = new Map(Object.entries(sheet.anchors).map(([id, point]) => [point, id]));
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    for (const field of ["places", "land", "passages"]) {
      const named = JSON.stringify(sheet[field], (_, v) => keys.get(v) || v);
      writeJSON(path.join(dir, map[field]), JSON.parse(named));
    }
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  if (bytes >= plateLimit(world)) throw Error("Oversize plate " + sheet.id);
  console.log(sheet.id, bytes, "/", plateLimit(world));
}

const { shape, line, box, ring, ribbon, place, times, smooth } = K;
const rust = "#df6637", steel = "#466786", gold = "#ffb44e", paper = "#f5ead2";

// Seven-segment LEDs. Endpoints refer to the box even after the car is gone.
function leds(x, y, seconds) {
  const digits = { 1:"bc", 2:"abged", 4:"fgbc", 5:"afgcd", 7:"abc", 9:"afgbcd" };
  const bar = [[0,0],[5,-5],[35,-5],[40,0],[35,5],[5,5]];
  const segments = { a:[0,0], b:[40,0,90], c:[40,40,90], d:[0,80], e:[0,40,90], f:[0,0,90], g:[0,40] };
  const light = pts => shape(pts, "roof", gold);
  return place(K.group([...display(seconds)].map((n,i) => {
    const at = [-120,-62,0,22,80][i];
    if (n === ":") return [-15,15].map(d => light(ring(0,40+d,5,5,8)));
    return [...digits[n]].map(s => {
      const [u,v,turn] = segments[s];
      return place(light(bar), at+u, v, { turn });
    });
  })), x, y-40);
}

// The car drawn in profile below the lip of the empty pool.
function wreck(x,y) {
  const rim = [[-170,-85],[-142,-85],[-128,-41],[-109,-14],[-78,0],[87,0],[113,-18],[126,-48],[133,-85],[170,-85]];
  return place(K.group(
    shape([...rim,[170,-69],[145,-69],[126,-9],[92,16],[-84,16],[-118,1],[-138,-23],[-154,-69],[-170,-69]],"cutaway","#b7b9ac","diagonal"),
    line(rim,3), line(K.offset(rim,6),1),
    place(K.group(
      shape([[-103,-44],[-57,-45],[-35,-70],[21,-70],[64,-43],[102,-38],[119,-32],[111,-20],[117,-13],[100,-8],[-95,-9]],"metal",steel),
      shape([[-46,-46],[-31,-65],[-10,-65],[-12,-46]],"glass",paper),
      shape([[-4,-46],[-3,-65],[18,-65],[49,-46]],"glass",paper),
      line([[14,-63],[11,-57],[21,-54],[18,-48],[21,-54],[32,-53]],1.4),
      shape(box(-96,-50,31,7),"roof",rust), line([[-105,-31],[83,-29],[115,-26]],2),
      [-60,75].map(dx => [shape(ring(dx,-18,19,19,20),"metal","#242329"),
        shape(ring(dx,-18,10),"interior",paper),shape(ring(dx,-18,5),"metal",steel)])
    ),6,-1),
    times(5, i => line([[124,-44],[133+i*7,-52-i%3*8]],1.7))
  ), x, y);
}

// A skater in profile with an upright box, knee pads and the articulated
// treads described on pp. 33–34. The pose and colours are illustrative.
function skater(x,y) {
  const wheel = u => K.group(
    shape(ring(u,0,19,19,24),"interior",paper),
    times(12,i => place(K.group(line([[0,0],[0,-19]],1.6),line([[-4,-19],[4,-19]],3)),u,0,{turn:i*30})),
    shape(ring(u,0,6),"roof",rust));
  return place(K.group(
    shape([[-102,-35],[-75,-26],[78,-26],[101,-36],[104,-30],[81,-18],[-78,-18],[-105,-29]],"metal",steel),
    wheel(-64),wheel(65),
    shape([[-21,-91],[63,-113],[74,-102],[53,-43],[75,-36],[76,-26],[26,-26],[23,-40],[41,-81],[-7,-59]],"metal",steel),
    shape([[-33,-91],[18,-61],[13,-53],[-32,-39],[-16,-29],[-75,-26],[-72,-45],[-32,-61],[-57,-78]],"roof",rust),
    shape([[-71,-43],[-41,-45],[-18,-35],[-16,-28],[-75,-26]],"interior",paper),
    shape(ring(3,-62,14,12),"metal",steel),
    shape([[-53,-77],[-56,-100],[-18,-143],[21,-150],[45,-139],[37,-105],[-17,-81]],"roof",rust),
    shape([[24,-147],[26,-167],[44,-177],[58,-158],[55,-149],[62,-143],[53,-140],[50,-132],[40,-133]],"interior",paper),
    shape([[16,-164],[30,-181],[49,-182],[60,-170],[58,-159],[38,-157],[12,-143],[-38,-145],[2,-154]],"metal",steel),
    shape([[39,-164],[61,-161],[58,-149],[43,-150]],"roof",gold),
    shape([[-80,-145],[-16,-156],[-5,-97],[-68,-85]],"interior",paper),
    shape([[-80,-145],[-87,-138],[-75,-80],[-68,-85]],"metal",steel),
    shape(ring(-44,-121,19),"roof",rust), shape([[-44,-121],[-27,-136],[-24,-116]],"interior",paper),
    shape([[3,-142],[20,-138],[7,-106],[-54,-90],[-59,-102],[-8,-120]],"metal",steel),
    line([[-66,-105],[-57,-99],[-52,-96]],3),
    times(4,i => line([[-106-i*9,-112+i*17],[-198-i%2*26,-112+i*17]],i%2?1:2))
  ),x,y);
}

// Wing tips and the square box. The landing is the book’s test of delivery.
function landing(x,y) {
  const shoe = u => place(K.group(
    shape([[-13,-88],[35,-88],[35,-23],[-13,-23]],"foundation",steel),
    shape([[-11,-44],[36,-46],[44,-9],[42,0],[-64,0],[-61,-16],[-28,-24]],"metal","#503934"),
    line([[-65,-7],[44,-7]],2.2),
    line([[-41,-20],[-31,-10],[-20,-18],[-12,-8]],1.2),
    times(4,i => line([[-26+i*5,-25-i*4],[-14+i*5,-21-i*4]],1.2))
  ),u,0);
  return place(K.group(shoe(72),shoe(-39),
    shape([[-144,-44],[18,-36],[88,-57],[-83,-65]],"interior",paper),
    shape([[-144,-44],[18,-36],[18,-22],[-144,-30]],"roof",rust),
    shape([[18,-36],[88,-57],[88,-43],[18,-22]],"metal",steel),
    shape(ring(-40,-49,31,8,22),"roof",rust),
    times(4,i => line([[-115+i*17,-73],[-125+i*14,-93-i%3*9]],1.6))
  ),x,y);
}

// The van offers steel underneath. The next driver’s car offers its trunk.
function tow(x,y,van) {
  const back = van ? [-58,-12] : [-58,-29];
  return place(K.group(
    shape(van ? [[-58,-42],[22,-42],[44,-24],[56,-20],[56,-9],[-58,-9]] :
      [[-58,-29],[-34,-29],[-16,-40],[12,-40],[36,-27],[58,-23],[58,-9],[-58,-9]],"metal",steel),
    shape([[-13,-36],[12,-36],[29,-26],[-13,-26]],"interior",paper),
    van && shape(box(-51,-36,32,12),"interior",paper),
    [-36,33].map(u => [shape(ring(u,-10,10),"metal","#282a2d"),shape(ring(u,-10,5),"roof",gold)]),
    shape(ring(...back,5),"roof",rust),
    line([back,[-85,back[1]+4],[-122,back[1]+4]],2.5),
  ),x,y);
}

// Physical itineraries only. The cuts mark missing travel rather than calculated geography.
// Each row gives two independent episodes. Read each episode from left to right.
function itineraries() {
  return [
    ["clink","Y.T. · After the delivery","6, 10, 12",rust,
      "A visa gets Y.T. in, but the police control the exit. In the taxi she needs a different passport, and Hiro has one. The refuge becomes a place where she can help someone else.",[
      ["iron","Exit bars",6,"The arrest","MetaCops wait outside White Columns. Y.T. grabs the gate and a shot of adhesive pins her hand to the bars."],
      ["full","Hoosegow",6,"No vacancies","The officers drive to a private jail at her request. A recent intake has filled it, so they have to shop for another cell."],
      ["cell","The Clink",10,"Hiro on Oahu","From the basement Y.T. calls Roadkill and then Hiro. Hiro answers from a Safeway lot and tells her when to expect the manager’s check."],
      ["taxi","Buy ’n’ Fly",10,"Through the window","She squeezes out of the emergency exit. The lot is full of cabs. She starts one with keys in the ignition and doubles back to pick up her would-be rescuer."],
      ["lee","Mr. Lee’s",10,"Asylum","Y.T. drives over the tire defenses at Greater Hong Kong. The system recognizes Hiro as a citizen and admits her as his guest."],
      ["hutch","Hutch",12,"A wounded guard","Y.T. drags the overheated Rat Thing across the lawn and into its cooling enclosure. This dog is A-367. Fido is stationed elsewhere."],
      ["change","McDonald’s",12,"A change of clothes","After Hiro agrees to split the proceeds of her intelligence work, she takes a tow from an Audi and changes out of her work gear near home."],
      ["home","Blooming Greens",12,"Board in hand","Inside the border she has to carry her board. At home she finds her mother still at the computer and backs out to avoid startling her."],
    ]],
    ["hunt","Hiro · The trail into Chinatown","14–16, 19–20",steel,
      "The overpass concert happens in Los Angeles. The performance at the end of the novel takes place in the Metaverse. Here the best leads come from tire marks, ambulances and a radio.",[
      ["stage","Overpass",14,"A mobile stage","Vitaly’s van draws a cluster of skateboarders as it approaches the freeway overpass. The band’s stage is a semi parked beside the sound truck."],
      ["rim","Crowd edge",16,"The metal case","At the edge of the show Hiro watches Raven hand off a case, attends to Sushi K, then goes back to look for Raven."],
      ["lagos","Tire track",16,"Lagos on the ground","Hiro finds Lagos dead across a track. When Y.T. phones in a sighting of Raven, Hiro catches up with Squeaky at his car."],
      ["medics","Ambulances",19,"Two scenes","A body by a drain and then a casualty getting an inflatable cast point the way. A report over the car radio draws the Enforcers to a hop field."],
      ["garden","Hop field",19,"Under the vines","The brewer’s crop gives Raven cover. Hiro forces his way through a trellis and watches the driver of the Enforcers’ car stagger away."],
      ["screen","Video sign",19,"The light at the curb","Only when he follows the driver out under the street display can Hiro see the spear running through him."],
      ["row","Trellises",19,"Back into the rows","Hiro cuts through the vines. He survives a spear throw and sees Raven turn his knife against T-Bone."],
      ["exit","Street exit",19,"Out of reach","The engine noise leads Hiro to the road in time to see Raven ride away. Squeaky gives up the chase to help the man Raven has just struck."],
    ]],
    ["case","Y.T. · The Mafia’s courier","21–23, 25",rust,
      "The first commission gets Y.T. a meeting with Uncle Enzo. The second lets the Mafia interrupt an existing dispatch and examine the consignment on the way to Van Nuys.",[
      ["harbor","Harbor Freeway",21,"An obliging driver","With little traffic turning into Compton, Y.T. expects a long wait. The driver towing her down the ramp turns out to be the franchisee who hired her."],
      ["enzo","Nova Sicilia",21,"Through the barricade","His surge of speed sends her through the checkpoint. She skids to a stop in Compton, then asks Enzo for a signature when Gino takes the parcel."],
      ["airport","405 by LAX",22,"An indirect approach","The man with the glass eye offers an assignment. On the long route he prescribes, Y.T. passes the airport on her left and glimpses Hiro’s U-Stor-It on her right."],
      ["canyon","Griffith Park",23,"A road with no outlet","In a canyon the Falabalas produce an aluminum case from under the hood of a car. It reminds Y.T. of the one found in the BMW."],
      ["jason","I-5",23,"A familiar tow","She switches from an Acura to Jason’s Oldsmobile. He takes her off the freeway onto Victory Boulevard."],
      ["mall","Ghost mall",23,"An unscheduled stop","Jason turns into the deserted parking lot. At the waiting semi Y.T. passes up her plank and the case, and climbs in after them."],
      ["truck","Mobile lab",25,"The handback","The semi is stuck in traffic by the time the man with the glass eye retrieves the case from the cryogenic cylinder. Y.T. skates out onto a Pontiac."],
      ["church","Pearly Gates",25,"A second clock","At franchise 1106 the minister grabs the case before signing. Y.T. follows him into his office and sees the numbers on a vial cap count down to zero."],
    ]],
    ["sample","Y.T. and Ng · The waterfront","29, 31–32","#378779",
      "The detector sends the pair to the wrong drug first. At the waterfront Y.T. has to get a live sample off the street before its counter reaches zero.",[
      ["mom","Mom’s on 405",29,"Meeting Ng","Y.T. waits at the truck stop. After meeting Ng in his virtual office she gets to see what serves as his vehicle in the physical world."],
      ["fence","Sacrifice Zone",31,"Through the fence","In Long Beach Ng drives straight through the perimeter fence. A shifting tone in the van guides him over ground littered with glass."],
      ["heap","Drum heap",31,"False alarm","At the foot of a pile of drums Y.T. gets out in a mask to collect evidence. The label on a discarded vial identifies testosterone."],
      ["brick","Power station",31,"A place to hide","The van pulls off the access road near a brick power station. The long warehouses run toward the water, with little roads between them."],
      ["dock","Fourth shed",32,"A purchase","By the fourth warehouse on the left, a seller comes down from the loading dock. He puts his case on a drum and hands Y.T. a tube counting down from ten."],
      ["maze","Containers",32,"Up in the air","The Whirlwind Reaper takes the tube she throws. On the way out a Rat Thing clears a path for her through the maze of shipping containers."],
      ["van","Ng’s van",32,"What survived","Back aboard the van she learns that the helicopter caught and froze the sample in time. The conversation turns to the dogs Ng uses for security."],
      ["road","Long Beach Fwy",32,"What dogs remember","Ng takes the van onto the freeway. Y.T. wonders whether her old pit bull could be a Rat Thing. The narrative switches to a guard unit in Phoenix."],
    ]],
    ["fed","Y.T. · The missing road","41, 43","#ad5364",
      "The courier can follow every turn of her escape inside EBGOC. After the explosion she has to reconstruct her direction from sound, smell and the tilt of a floor.",[
      ["pickup","Office park",41,"A thin envelope","The sender in the suburbs wants an envelope delivered into Fedland. The job seems hardly worth giving to a courier."],
      ["border","U.S. customs",41,"A forced wait","A small commuter car takes her to the border. Customs keeps her in a room with time to replace batteries in her personal gear."],
      ["desk","Ninth floor",41,"A name known in advance","Upstairs at EBGOC the official who knows her nickname says he knows her mother. A handcuff closes on Y.T. during the handover."],
      ["glass","Lobby glass",41,"A way through","She takes the stairs at speed. A man guards the metal detector, but a device on her board shatters a revolving door."],
      ["blast","Avenue",41,"Almost clear","She sails off the marble steps and aims for the customs post. A projectile bursts over the street in front of her."],
      ["ford","Ford van",43,"Regaining consciousness","She wakes taped up on the floor. At a roadside stop Marla and Bonnie take charge. The account supplies no pickup point or highway number.","Where Y.T. was taken between the blast and waking is unknown."],
      ["garage","Closed garages",43,"A windowless ride","In a larger van she travels for two days. Stops to eat follow a pattern of suburban turns and garage doors closing before anyone goes inside."],
      ["coast","Car ship",43,"An unnamed coast","Y.T. smells the sea. The van climbs ramps, stops and begins to rock. The vehicle is now inside a seagoing ship."],
    ]],
    ["north","Hiro · Over the Cascades","35–36, 39–40, 42, 44",steel,
      "On his first stop in Oregon Hiro has already gone well north of the Raft. He wants to talk to Chuck Wrightson before turning toward the coast. His satellite view runs ahead of him.",[
      ["yamaha","Motorcycle mall",35,"Waiting for the truck","Hiro knows what machine is about to arrive at Mark Norman’s dealership. He adjusts its software before taking it north."],
      ["slope","East slope",39,"A deliberate detour","Sixteen hours out of California the rider stops at a Snooze ’n’ Cruise in northern Oregon, inland on the wrong side of the mountains for the Raft."],
      ["body","Body Lot",39,"Finding Chuck","He looks among the sleepers near the warm air vents. Chuck Wrightson wants a drink in exchange for talking."],
      ["bar","Kelley’s Tap",39,"An exile’s account","In the inflatable Towne Hall the pair take a corner table. Chuck describes the Russian Orthodox splinter group and the Bering coast."],
      ["wall","Fabric wall",40,"Back to the bike","After the fight in the bar Hiro runs through the arcade. He slices open the building’s fabric wall to reclaim his motorcycle."],
      ["pass","High pass",42,"Five in the morning","Port Sherman comes into sight as he crests the pass. From here the account cuts to his investigation of the port in Earth, the satellite display."],
      ["sherman","Port Sherman",44,"On foot","The smartwheels lock up as he enters town. Hiro abandons the motorcycle in the street and walks toward the water."],
      ["visa","Franchulate",44,"Six hours of access","The Greater Hong Kong office has already rented out the Kowloon. A pass lets Hiro talk to the other customer on the secured pier."],
      ["pier","Guarded pier",44,"A familiar uniform","Hiro shows the pass. A waitress leads him toward the Kowloon as the shooting starts. On the gangplank he sees the jackets change to Mafia colors."],
    ]],
    ["sea","Hiro · Three changes of boat","44–46, 48–49, 51, 53, 55, 58–59",steel,
      "From the Kowloon to a life raft, a salvaged yacht and finally an inflatable. The last approach depends on a local pilot, a search through the channels and an old drawing of the aircraft carrier.",[
      ["kowloon","Kowloon","44–45","Out of the fjord","The Mafia destroys the Kodiak Queen and tows away a section of pier with the Russians on it. The Kowloon leaves port alongside the tow."],
      ["liferaft","Life raft",48,"After the shelling","A submarine’s gun has put the Kowloon out of action. Hiro, Eliot, Vic and Fisheye share an inflatable with no motor. Hiro has his computer."],
      ["pirates","Pirate yacht",49,"Something with an engine","Fisheye turns Reason on Bruce Lee’s vessels. The survivors paddle over to the damaged yacht, where Hiro helps Eliot get the engine running."],
      ["nets","Cargo nets",51,"Snared","At the edge of the Raft the yacht runs into ropes and nets. Vic and Fisheye are dead and Eliot has vanished. The cabin boy offers to guide Hiro in the yacht’s dinghy."],
      ["lead","Clear water",53,"Two kinds of power","The boy makes Hiro row until they are clear of the netting. Once the motor can be used safely, the opening resolves into a long winding lane."],
      ["host","Houseboats",53,"A safe approach","The boy takes the throttle near a gang checkpoint. He steers through dhows and fishing boats to a pair of houseboats where the guards recognize his voice."],
      ["channel","Side channel",58,"Under fire","Gunfire from the Enterprise tears into the scrap trawler near the houseboats. Hiro flees by boat and ducks into a side channel to avoid armed men."],
      ["gap","Tanker gap",59,"Reading the hull","Hiro rounds a containership and slips between a tanker and the Enterprise. A wire frame based on the carrier’s plans lets him pick a room above the armor belt."],
      ["hull","Wardroom",59,"Through the side","Reason opens a hole in the hull. Hiro sets a grappling hook twenty feet above the waterline and climbs through, leaving the weapon behind."],
    ]],
    ["core","Y.T. · On foot across the Raft","43, 47, 50, 52, 54, 60",rust,
      "Raven can get the courier across a guarded boundary. Once Rife’s men take her away from the terminal she passes over the same water Hiro crossed in his boat.",[
      ["fish","Russian ship",43,"Unpaid labor","After the crossing Y.T. is sent below to cut fish. Some of the people she recognizes from the van now look straight through her."],
      ["stern","Stern",47,"Down on a rope","A visitor leads her up steep stairs and along the deck. He gets her down from the stern before she asks his name and hears that he is Raven."],
      ["plank","Plank bridge",47,"A guarded crossing","Raven walks past the armed guards at the bridge out of the Russian neighborhood. Farther on, the path runs across other families’ boats."],
      ["dinner","Riverboat",50,"Dinner","A converted boat serves as a restaurant. Raven tells her about drifting at sea and washing up on Kodiak Island. That is his story of an earlier voyage."],
      ["hotel","Core hotel",52,"The rented container","Y.T. recalls the checkpoint and stairs up to a ship used by Rife’s staff. Her defensive device has put Raven to sleep and she remembers the terminals."],
      ["desk","Reception",54,"A call to the Street","Back at the reception area on the containership she asks to charge the use of a terminal to the room. That gives her a way to reach Hiro."],
      ["crane","Wire cage",60,"The view down","Her captors take her across the ships to a crane cage. From above the gap she can see the abandoned zodiac knocking about between the hulls."],
      ["deck","Flight deck",60,"Another delivery","The cage sets her down on the Enterprise. Rife takes her aboard his helicopter. As it rises she pushes the wrapped tablet out toward Hiro."],
    ]],
    ["chase","Fido · Alarm from the coast","65, 71","#378779",
      "The alarm travels through a network of guards. The dog travels on his own four legs. The account leaves the middle of his run to Los Angeles out of sight.",[
      ["phoenix","Phoenix",65,"Recognizing the voice","At a Greater Hong Kong outpost on the outskirts of Phoenix, B-782 hears the distress call spreading among the dogs. He recognizes Y.T."],
      ["yard","Yard fence",65,"Over the perimeter","Protecting the girl who cared for him matters more to Fido than staying on guard. He remembers jumping obstacles and leaps the fence."],
      ["strip","Franchise strip",65,"Following the warning","The distant dogs answer one another. Fido recognizes a destination he can reach by street. Sparks mark his course down the commercial strip."],
      ["straight","Highway",65,"A broken rule","On a straight stretch of highway he picks up enough speed to shatter car windows. The rule against supersonic running in town no longer holds him."],
      ["fuel","Tank farm",71,"In sight of Rife","At LAX Rife sees a moving shape in the flames. Fido’s claws tear at the fuel pipes and the sparks ignite their contents.","The novel cuts from the highway to the tanks at LAX without tracing the intervening roads."],
      ["runway","Runway",71,"A change of target","Fido leaps the perimeter fence. When Rife steps away from the jet the animal corrects course toward him and Rife races back aboard."],
      ["jet","Left engine",71,"The last leap","Y.T. sees the pursuit from the cargo apron. Fido jumps into the engine as the plane takes off. The explosion kills both Fido and Rife."],
    ]],
    ["return","Y.T. · The ride home","60, 62, 65, 67, 71",rust,
      "A shout during the first escape attempt brings other couriers into the chase. Y.T. gets away on one borrowed line and reaches her mother with a borrowed board.",[
      ["sky","Gunship",62,"Two aircraft","From Rife’s helicopter Y.T. can see Raven in a second aircraft, wearing his goggles. The motorcycle he rides in the pursuit is virtual."],
      ["stop","Coastal stop",65,"A message gets out","A snagged pocket costs Y.T. time in a Buy ’n’ Fly lot. Rife recaptures her, but she manages to shout her destination to another courier."],
      ["valley","Valley",67,"The cable","Magnets strike the belly of the gunship. Y.T. gets out the door and onto a hanging line. The winch allows her to drop closer to the highway."],
      ["car","Car hood",67,"A rough landing","She lets go and inflates her protective gear. After bouncing and sliding she pulls herself onto a hood and sees the other couriers closing in."],
      ["shop","Buy ’n’ Fly",67,"A borrowed board","Once the gunship is disabled she borrows a skateboard and goes across the street to phone her mother. This stop comes after the escape in the Valley."],
      ["apron","Cargo apron",71,"A courier pass","Y.T. gets through airport security with her pass. From near the cargo terminal she can see the jet across the runway.","No itinerary is given between the call and her arrival at the airport."],
      ["terminal","Main terminal",71,"A short tow","After the emergency crews arrive she skates back toward the main terminal. For part of the trip she catches a ride behind a fuel tanker."],
      ["united","United bags",71,"Pickup","Her mother waits by United baggage claim as arranged. Y.T. puts the board in the back seat and gets in. Home is the proposed destination."],
    ]],
  ];
}

function delivery() {
  const sources = [18,19,20,21,33,34,35,36,37,38,39].map(page);
  const anchors = {
    heritage:[104,200], strawbridge:[225,166], pool:[318,208], mews:[414,170],
    lawn:[518,205], cottage:[636,185], junction:[782,216], exit:[930,172],
    oahu:[1041,202], gate:[1166,172], drive:[1291,211],
  };
  const a = anchors, turns = {
    strawbridge:[[136,200],[172,172],[198,166]], pool:[[254,166],[293,198]],
    mews:[[352,208],[378,177]], lawn:[[477,170],[496,198]],
    cottage:[[558,204],[601,185]], junction:[[705,189],[754,216]],
    exit:[[848,216],[879,184]], oahu:[[976,173],[1005,200]],
    gate:[[1101,201],[1130,174]], drive:[[1208,171],[1244,209]],
  };
  const stops = [
    ["heritage","Heritage Boulevard","Two abreast",18,[0],"Y.T. swings up beside Hiro’s car. He still has the order. She has a line on his bumper.", "sticker"],
    ["strawbridge","Strawbridge Place","A shortcut",19,[1],"The car turns into the dead end. Hiro expects a familiar way through the yards."],
    ["pool","Dry pool","25:17 · Car stopped","19–20",[1,2],"A fence gives way. The far wall of the empty pool stops Hiro. The glowing numbers belong to the pizza behind his head.", "pool"],
    ["mews","Homedale Mews","Downhill", "33–34",[4,5],"After a look at the Metaverse, the story picks up Y.T. on the turf. She rolls down a driveway and looks for a tow."],
    ["lawn","Wheel tracks","A mark in the grass",34,[5],"The board cuts across a lawn. Each foot on a wheel leaves a hexagon. The RadiKS stamp in the dog scat tells us which came first."],
    ["cottage","Cottage Heights Road","A tow from a van","35–36",[6,7],"The magnet catches the van’s frame. The imagined thoughts of the driver are Y.T.’s own invention."],
    ["junction","Bellewoode Valley Road","The sharp turn","36–37",[7,8],"The driver brakes at the T. Y.T. reels in, shoots past the van and lets go. The van hits the street sign."],
    ["exit","Mews exit","Under the gate",37,[8],"Y.T. ducks under the barrier. At the next enclave, a different gate will open for her."],
    ["oahu","Oahu Road","A second tow","37–38",[8,9],"After a turn on the median barrier she sticks the magnet on the trunk of a passing car."],
    ["gate","White Columns","A visa",38,[9],"A barcode on Y.T.’s chest opens the gate of the segregated enclave. Once inside she still has speed to spare.","approach"],
    ["drive","5 Oglethorpe Circle","29:54 · On the shoes","38–39",[9,10],"The neighbours watch for a delivery car. Y.T. coasts up the drive and drops the box on Mr. Pudgely’s wing tips.","drop"],
  ];
  const settlements = {}, visits = [], passages = [], roads = [], scene = [];
  const link = id => ({ label: "Read the pizza clock", hash:"#snow-crash-timeline?event="+id });
  for (const [i,[key, placeName, label, pages, refs, note, event]] of stops.entries()) {
    settlements[placeName] = { at:a[key], offset:[0,key==="cottage"?24:i%2?-14:23], major:["heritage","pool","gate","drive"].includes(key) };
    visits.push({ id:(i<=2?"car/":"board/")+key, place:placeName, label,
      locator:edition+(String(pages).includes("–")?" pp. ":" p. ")+pages, refs, note, ...(event && {links:[link(event)]}) });
    if (!i) continue;
    const start = stops[i-1];
    passages.push({ from:start[1], to:placeName, directed:true, via:turns[key] });
    const points = [a[start[0]],...turns[key],a[key]];
    roads.push({ points,kind:i<3?"street":i<6?"track":key==="oahu"?"highway":"avenue" });
    const surface = smooth(points,18);
    scene.push(shape(ribbon(surface,16),"interior", i<=2 ? "#bb8678" : "#e1cb98"));
    const j = Math.floor(surface.length/2);
    scene.push(shape(K.arrow(surface.slice(j-2,j+2),{tail:5,neck:6,head:21,length:16}),"roof",i<=2?rust:steel));
  }
  const route = (name,tint,visits,note) => ({ name,tint,major:true,stops:visits.map(v=>v.place),visits,
    refs:[...new Set(visits.flatMap(v=>v.refs))],note });
  const transfer = { id:"board/pool", place:"Dry pool", label:"The hatch opens", locator:edition+" pp. 20–21", refs:[2,3],
    note:"Hiro gives Y.T. the address. She takes the pizza, then his business card. Both pass through the pool. Only one has to reach White Columns.",
    links:[link("pool"),{label:"Hiro’s business card",hash:"#snow-crash-cards?item=business"}] };
  const routes = [
    route("Hiro’s car",rust,visits.slice(0,3),"The shortcut ends against the wall of a dry pool. Hiro can tell Y.T. where to go even though he cannot drive her there."),
    route("Y.T.",steel,[transfer,...visits.slice(3)],"From the pool to the customer, Y.T. borrows speed from a van and then a car. The clock travels under her arm."),
  ];
  // The first leg ends at the pool. Only the order runs across this whole strip.
  scene.push(place(leds(0,0,pool),135,66,{scale:0.65}),place(leds(0,0,drop),1265,66,{scale:0.65}),
    place(wreck(0,0),310,113,{scale:0.49}),place(skater(0,0),465,125,{scale:0.51}),
    place(landing(0,0),1086,104,{scale:0.5}),place(tow(0,0,true),641,247,{scale:0.51}),
    place(tow(0,0,false),1068,169,{scale:0.54}));
  const titles = {
    "25:17 · Car at rest":[135,123,0,17,"chamber"],"29:54 · Six seconds left":[1265,123,0,17,"chamber"],
    [drop-pool+" seconds"]:[947,70,0,17,"polity"],
    "Talk and ride":[947,97,0,15,"plain"],
    "The Mews at Windsor Heights":[316,263,0,16,"region"],
    "Van · First tow":[641,264,0,16,"plain"],"Car · Second tow":[1060,264,0,16,"plain"],
  };
  for (const [x,y] of [a.exit,a.gate]) {
    for (const d of [-1,1]) scene.push(shape(box(x-4,y+d*13-4,8,8),"roof",rust));
    scene.push(line([[x,y-10],[x,y+10]],2),line([[x+3,y-10],[x+3,y+10]],1.5));
  }
  const blocks = [[171,136],[434,224],[946,235],[1260,154]].flatMap(at =>
    town(at,{cols:3,rows:1,block:[25,13],street:6}).blocks);
  roads.push({points:[[771,216],a.junction,[846,266]],kind:"street"},
    {points:[[966,144],a.exit,[1011,218]],kind:"highway"});
  // These small silhouettes are keys to the kind of boundary each episode crosses.
  const cut = (x,y,tint) => scene.push(...[-4,4].map(d => shape([[x+d-4,y+6],[x+d+1,y-6],[x+d+4,y-6],[x+d-1,y+6]],"roof",tint)));
  const frame = (x,y,w,h) => scene.push(line([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],1.4));
  const hatch = (x,y,w,h,tint) => scene.push(shape(box(x,y,w,h),"metal",tint));
  const vessel = (x,y,tint) => scene.push(shape([[x-20,y-5],[x+22,y-5],[x+15,y+5],[x-16,y+5]],"metal",tint),
    shape(box(x-10,y-12,16,7),"interior",paper),line([[x-3,y-12],[x-3,y-20]],2),line([[x-21,y+9],[x+19,y+9]],1.8));
  const gate = (x,y) => {
    for (const d of [-19,16]) hatch(x+d,y-10,4,21,rust);
    for (const d of [-11,-5,1,7,13]) hatch(x+d-1,y-7,2,14,steel);
    frame(x-16,y-7,32,14);
  };
  const plane = (x,y) => scene.push(shape([[-22,-10],[-17,-10],[-11,-3],[-6,-3],[-12,-17],[-7,-17],[5,-3],[19,-3],
    [25,0],[19,3],[5,3],[-7,17],[-12,17],[-6,3],[-11,3],[-17,10],[-22,10],[-19,0]].map(([u,v])=>[x+u,y+v]),"metal",paper));
  const vial = (x,y) => {
    scene.push(shape([[x-6,y-7],[x+6,y-7],[x+6,y+10],[x+3,y+14],[x-3,y+14],[x-6,y+10]],"interior",paper));
    hatch(x-8,y-13,16,6,rust);
    hatch(x-4,y-1,8,10,steel);
  };
  const models = [
    gate, (x,y)=>{ // Hop trellises
      for (const i of [-15,0,15]) {
        hatch(x+i,y-11,2,22,steel);
        scene.push(line([[x+i+4,y+9],[x+i-3,y+4],[x+i+4,y-3],[x+i-3,y-8]],2));
      }
      hatch(x-18,y-12,38,3,rust);
    },
    (x,y)=>{ frame(x-6,y-14,12,6); hatch(x-18,y-9,36,20,steel); hatch(x-13,y-9,4,20,gold); hatch(x+9,y-9,4,20,gold); },
    vial,
    (x,y)=>{ // EBGOC
      scene.push(shape([[x-22,y-8],[x,y-17],[x+22,y-8]],"roof",rust));
      for(const i of [-15,-5,5,15]) hatch(x+i-2,y-7,4,17,paper);
      hatch(x-22,y+10,44,4,steel);
    },
    (x,y)=>{ // The pass
      scene.push(shape([[x-26,y+11],[x-9,y-15],[x,y-2],[x+8,y-9],[x+25,y+11]],"metal",steel),
        line([[x-3,y+12],[x+4,y+7],[x-2,y+3],[x,y-1]],2));
    },
    (x,y)=>vessel(x,y,steel), (x,y)=>vessel(x,y,rust), plane, (x,y)=>scene.push(place(tow(0,0,false),x+6,y+9,{scale:0.38})),
  ];
  scene.push(line([[700,288],[700,930]],1.5));
  const layouts = [
    [62,137,209,301,385,465,527,609],
    [59,131,200,273,373,437,509,594],
    [72,164,235,305,397,461,532,603],
    [60,144,203,283,382,475,531,606],
    [63,142,211,265,348,458,525,603],
    [67,147,209,274,346,420,474,536,608],
    [64,138,190,258,336,414,498,566,622],
    [68,138,214,293,365,459,518,598],
    [59,128,219,288,399,521,610],
    [63,149,218,286,359,473,544,616],
  ];
  for (const [i,[key,name,chapters,tint,note,points]] of itineraries().entries()) {
    const left = (i%2)*680+20, top = 279+131*Math.floor(i/2), mid = left+340;
    const ref = sources.push(bookSource(chapters,name)) - 1;
    const [start,...rest] = chapters.split(/[, –]+/);
    titles[name+" · "+start+"–"+rest.at(-1)] = [mid,top+25,0,17,"chamber"];
    models[i](left+66,top+22);
    scene.push(line([[left+12,top],[left+668,top]],1.1));
    // Separate the two maritime courses from roads. The bands are independent.
    const water = ["sea","core"].includes(key);
    const path = points.map(([id,station,ch,label,detail,skip],index) => {
      const x = left+layouts[i][index];
      const rising = index%2 === 0;
      const y = top+78+(rising?-1:1)*([14,9,7,12,13,9,15,12,8][(index+i)%9]);
      const at = anchors[key+"-"+id] = [x,y];
      settlements[station] = {at,offset:[0,rising?-14:22],major:false};
      if (index) {
        const from = points[index-1][1], to = station, [u,v] = settlements[from].at;
        const gap = Math.round((x+u)/2);
        if (skip) {
          passages.push({from,to,directed:true,break:skip});
          cut(gap,top+78,tint);
        } else {
          const kink = [12,-7,-12,8,4,-9,10][(index+i)%7];
          const via = water ? [[u+12,v],[gap,top+78+kink],[x-13,y]]
            : (i+index)%3 ? [[gap-6+kink,v],[gap+5+kink,y]] : [[gap,top+78+kink]];
          const leg = [[u,v],...via,at];
          const air = key==="return" && index<=2;
          passages.push({from,to,directed:true,via,mode:water?"sea":air?"air":"land"});
          if (!water && !air) roads.push({points:leg,kind:"street"});
          const surface = smooth(leg,5);
          scene.push(shape(ribbon(surface,8),"interior",water?"#7099a4":air?"#bd9ac5":"#cbb493"),
            shape(K.arrow(surface.slice(Math.floor(surface.length/2)-2,Math.floor(surface.length/2)+3),{tail:3,neck:4,head:12,length:10}),"roof",tint));
        }
      }
      return {id:key+"/"+id,place:station,label,locator:(Number.isInteger(ch)?"Chapter ":"Chapters ")+ch+" · "+station,refs:[ref],note:detail};
    });
    routes.push(route(name,tint,path,note));
  }
  return {id:group, name:"From the pool to LAX", sources, routes, anchors, passages, land:{roads,blocks}, scene:K.group(scene),
    geography:{chart:"land",survey:true,night:true,cartouche:[700,40]},places:{settlements,titles},
    note:"Read each strip from left to right. At the top, the clock belongs to the pizza. Below, each pair of routes follows physical travelers through the numbered chapters. Blue bands trace journeys on the Raft. Purple traces flight. A double slash marks an untraced journey.",
    limits:"The first street sequence follows Penguin, 2022, chapters 2 and 4. No street number identifies the pool. Later strips use the English chapter text. Bends, buildings and distances are schematic. The rows have separate scales and clocks. Satellite views, avatar journeys and remembered places stay off the roads."};
}
publish(delivery());

function clock() {
  const sources = [13,15,18,20,21,38,39].map(page);
  const first = 1200;
  const readings = [
    ["chute", "Twenty minutes old", first, "box", 13, [0],
      "The kitchen has used up two thirds of the guarantee before Hiro even sees the order. The pizza arrives in the car through a hatch."],
    ["echo", "Windshield lights up", first, "car", 13, [0],
      "One number glows in two places. The display facing Hiro repeats the reading on the box in the rack."],
    ["traffic", "A slowdown ahead", 1326, "car", 15, [1],
      "The windshield gives the elapsed time. The late delivery Hiro pictures belongs to his fears. He thinks about a shortcut."],
    ["sticker", "A second sticker", 1463, "car", 18, [2],
      "As the skater comes alongside on Heritage Boulevard, the time left to shake her off and deliver the pizza has dwindled to five minutes and thirty-seven seconds."],
    ["pool", "Behind Hiro’s head", pool, "box", 20, [3,4],
      "After the crash the box still shows the elapsed time. Y.T. asks for the address. The hatch opens. She takes the pizza and then a card before leaving the pool."],
    ["stopped", "Car at rest", pool, "car", 20, [3],
      "By this reading the car is already motionless in the pool. The display gives no instant of impact."],
    ["approach", "Inside White Columns", approach, "skater", 38, [5],
      "The gate has already opened for Y.T. when we next see the LEDs. The waiting neighbours can see all the way to Oahu Road. Where is the car?"],
    ["drop", "On the wing tips", drop, "box", 39, [6],
      "Y.T. can still read the box in the glare from above. It lands on Mr. Pudgely’s shoes with six seconds to spare."],
    ["hand", "Y.T. lets go", drop, "skater", 39, [6],
      "The skater and her customer meet at the top of the drive. From the last reading inside White Columns to this one, only twenty-two seconds have passed."],
  ];
  const events = readings.map(([id,name,t,track,p,refs,note],i) => ({
    id,name,track,t,date:display(t),clockValue:display(t),books:[title],major:true,
    locator:edition+" p. "+p,refs,note,readingOrder:i+1,
  }));
  // The switch at 30:00 changes units. Later positions are chapter slots,
  // measured on the page. Only the six actual readings receive clockValue.
  const chapter = n => limit + (n-4)*33;
  const tracks = [
    {id:"car",label:"Hiro",sublabel:"Land and sea",kind:"personal",tint:"#286986"},
    {id:"box",label:"Cargo",sublabel:"Who carries it?",kind:"thread",tint:"#a34333"},
    {id:"skater",label:"Y.T.",sublabel:"The courier",kind:"personal",tint:"#328269"},
    {id:"allies",label:"Allies",sublabel:"Family and duty",kind:"faction",tint:"#8b6231"},
    {id:"street",label:"Metaverse",sublabel:"Avatars and code",kind:"realm",tint:"#674886"},
    {id:"babel",label:"Babel",sublabel:"Memory and theory",kind:"thread",tint:"#8e485c"},
  ];
  const legs = [
    ["offer",5,"street","Outside the club","A black-and-white avatar","Hiro wears his usual kimono in the Metaverse. Outside the Black Sun a stranger knows his name and offers him Snow Crash on a hypercard. Hiro leaves the stranger outside.",
      "Chapter 3 interrupts the ride for the Street’s geography. Now the distinction between a public Port and a private entrance matters to the encounter."],
    ["arrest",6,"skater","Gate arrest","White Columns exit","MetaCops pin Y.T. to the very gate that admitted her with a scan of her visa. The first jail they try is full.",
      "The delivery has beaten the timer, yet taking the pizza from a wreck has exposed the courier to an accusation of leaving the scene."],
    ["history",7,"babel","Old partners","Black Sun Systems recalled","Hiro remembers working with Juanita and losing her. She went on to marry Da5id and later divorced him. The history interrupts the scene in the club.",
      "The founders’ history accounts for several kinds of access. Hiro designed swordplay, Juanita worked on faces, and Da5id now runs the club."],
    ["gift",8,"box","Juanita’s card","Babel/Infocalypse","Juanita gives Hiro her hypercard. As it passes into his hand its appearance sharpens. She explains the contents when the transfer briefly slows his view of the club.",
      "The gift carries the Librarian and material on Rife. The data are already in Hiro’s system by the time he walks back to Da5id’s table."],
    ["opened",9,"street","Da5id opens his","Hacker Quadrant","Da5id shows Hiro a card from the figure outside. Confident of his defenses, he opens it himself. The club’s own daemons end up ejecting its proprietor’s avatar.",
      "Two digital objects share a setting. Juanita has just warned Hiro against the very thing Da5id thinks it safe to open."],
    ["cab",10,"skater","Cab escape","The Clink and the taxi stand","Roadkill cannot help. Hiro knows when the manager must check the cell. Y.T. slips through a basement window and turns a taxi into an escape car for both of them.",
      "The phone call puts the name on the business card to use. The car that saves the pair this time is driven by Y.T."],
    ["duel",11,"street","Sword ranking","A duel and the Graveyard Daemons","Hiro defeats a businessman in the Black Sun. A player who loses a sword fight is temporarily disconnected while daemons dispose of the avatar.",
      "The victor’s name tops the ranking. What looks like a boast on Hiro’s card also identifies the programmer who built the rules of these fights.",13],
    ["deal",12,"allies","Partners","The hutch at Mr. Lee’s","Y.T. hauls the injured guard dog A-367 into the cold. Hiro agrees to an equal split on intelligence she turns up. She goes home to her mother.",
      "The dog tells its neighbors about the rescue. The agreement matters again when Uncle Enzo pays for the account of Rife’s plans."],
    ["archive",13,"babel","Lagos’s files","Hiro’s virtual office","The Librarian names its creator, Emanuel Lagos. Hiro requests information about Rife in date order and learns that Lagos has already gathered the video.",
      "This speaker is a program. It can search the material in the stack even when its author is no longer available for questioning."],
    ["footage",14,"babel","Rife on tape","Interview aboard the carrier","While Vitaly drives to the performance, Hiro watches recorded footage of Rife talking about his networks and about people on the Raft. The recording ends in a crowd of voices.",
      "The interview shows Hiro how Rife talks about human beings as a resource. The rush of voices comes through a recording long before Hiro hears the Raft in person."],
    ["warning",15,"car","Lagos warns","The overpass concert","Lagos warns Hiro in person to keep away from Raven. Hiro recognizes the biker from outside the Black Sun. Y.T. agrees to watch for him.",
      "The bright grid on Raven’s face shows that someone at the concert is collecting intelligence. Hiro now understands why Lagos came to the show."],
    ["case",16,"box","Metal case","Raven and the Crips","Hiro watches a case pass from Raven to the group near the BMW. His work with the visiting rapper Sushi K takes him away from the exchange.",
      "Later Squeaky opens a case with scorched seams in the BMW. Red-capped tubes occupy part of it and a terminal fills the other half."],
    ["death",16,"car","Lagos killed","Return to the crowd’s edge","On his return Hiro finds Lagos lying dead across a tire track. The search for the killer continues after the story cuts away to a Mafia office.",
      "The body does not settle what weapon was used. Hiro contests the suggestion of a sword when Squeaky examines the cut with him."],
    ["order",18,"allies","Wrong courier","Jason’s order on Turfnet","Jason Breckinridge sees a chance to impress Enzo and drives his documents to Compton himself. At the checkpoint the man with the glass eye explains that the whole point was to bring Y.T.",
      "Chapter 17 gives the young manager’s reading of a priority job. Chapter 18 supplies the instruction he overlooked."],
    ["vines",19,"car","Hop rows","Squeaky follows a radio call","Y.T.’s report leads Hiro into Squeaky’s car. They reach a field inside the city where Raven can turn trellis supports into spears. Hiro sees the knife attack on T-Bone.",
      "Squeaky’s driver staggers out to the street with a spear running through him. The blade and the reach of the spears change Hiro’s estimate of the biker."],
    ["bomb",20,"box","Warhead","Squeaky explains the pursuit","Squeaky was trying to protect Raven. He tells Hiro and Y.T. that Raven carries a nuclear weapon and that his own death could set it off.",
      "The warhead in this account is physical. The attack Raven will later call a nuclear strike at the benefit is a digital attack on an audience."],
    ["tags",21,"allies","Dog tags","Uncle Enzo in Compton","Y.T. reaches the franchise with a tow from Jason. Enzo gives her his old military tags and tells her what to do if she is in trouble.",
      "The courier expects to obtain a signature. She leaves with an object that will identify her even after her captors take her work equipment."],
    ["pickup",23,"skater","Canyon pickup","From Nova Sicilia to Griffith Park","The man with the glass eye arranges for Y.T. to take a dispatch from the Falabalas. Jason steers her and the case to a semi for a detour through a mobile lab.",
      "She recognizes the type of case from the aftermath of the concert. The assignment sends her into a supply chain she has previously seen only from outside."],
    ["mercy",24,"car","Mercy","Da5id’s bed and home","Major Clem takes Hiro to a hospital roof. Da5id lies restrained and begins to speak in a stream of syllables. At his house the display on his laptop is full of static.",
      "The symptoms survive the trip out of the Black Sun. Hiro can see both the stricken programmer and the workstation where he fell."],
    ["vial",25,"box","Another timer","Pearly Gates 1106","The minister takes delivery before signing. Y.T. walks into the office and sees him operate the case and hold a vial to his nose as the digits on the cap run down.",
      "A hiss at zero marks release. The courier has now seen a second kind of timed package, one meant to open only for its intended user."],
    ["serum",26,"babel","Two forms","Juanita calls Hiro","Juanita links the display to the illness. She describes both a visual form that endangers hackers and a serum circulating as a drug. She points Hiro back to Lagos’s work and mentions her own research trip to Astoria.",
      "Her account gives Hiro a reason to study an attack on sight alongside the accounts of drugs moving through churches."],
    ["scroll",26,"street","Loose scroll","Hacker Quadrant trapdoor","A Clint avatar thrusts an opening scroll at Hiro. Hiro gets it out of sight and sends a Graveyard Daemon to take it to his office. Y.T. pursues the attacker.",
      "The maintenance tunnels open a way to keep the object without exposing the other hackers. A second look will have to wait for tools that can handle it safely."],
    ["port",27,"street","Port 127","Y.T. reports from the train","The courier’s avatar follows the assailant away from Downtown. Y.T. reports a huge black cube by the Express Port. She estimates the frontage by counting Local stops.",
      "Y.T. is at a public terminal across the road from a Reverend Wayne’s. Her avatar’s train keeps going as she calls. Hiro now has a landmark on the far side of the virtual world."],
    ["envelope",28,"babel","Clay wrapper","Babel/Infocalypse room","The Librarian shows Hiro a representation of an inscribed clay envelope. It says the object came from Eridu and belongs to Rife. A smaller tablet is sealed inside.",
      "The translation he can ask for at this point concerns the outer writing. A model in the office cannot give him free access to the inner document."],
    ["ng",29,"skater","Ng’s van","Mom’s Truck Stop","Y.T. meets Ng in the Metaverse and then boards his van in person. What looked like an eccentric office belongs to a man whose physical mobility depends on machinery.",
      "The two settings give her very different views of the same employer. His vehicle is equipped to operate well beyond a normal road."],
    ["asherah",30,"babel","Asherah","The tree and the serpent","The Librarian compares images associated with Asherah and Eve. Hiro wonders about the water supply when the discussion turns to Jerusalem and an invading army.",
      "These are connections proposed in a fictional inquiry. The ancient cities enter as references in a conversation and form no part of the investigators’ route."],
    ["reaper",32,"box","A live sample","Long Beach warehouses","After a false lead among discarded steroid vials, Y.T. buys a tube and throws it into the air. Ng’s small helicopter catches it in time to preserve the contents.",
      "The countdown she watched in the minister’s office has become a practical limit. Once the tube leaves her hand she cannot tell whether the plan worked until Ng tells her."],
    ["fido",32,"allies","B-782","A question about memory","Y.T. asks Ng whether guard units remember their lives as dogs. The scene shifts to Phoenix and the pit bull that still thinks of himself as Fido.",
      "The wounded unit at the earlier franchise had a different number. Fido knew Y.T. before Ng’s company put him on guard."],
    ["me",33,"babel","The me","What Enki kept","After hearing Y.T.’s account of the drug, Hiro returns to the Librarian. Their conversation reaches the me, the patterns of behavior that the myths place in Enki’s care.",
      "Hiro treats an old account of instruction as a possible clue to the way Rife controls people. This is his interpretation of Lagos’s collection."],
    ["blood",34,"skater","A donor","Return to Griffith Park","A woman at the camp says she was a programmer and gave blood on the Raft. Y.T. sees a syringe, escapes and tells Hiro what she thinks is happening.",
      "The woman can describe what happened to her. It is the courier who infers how the blood might then be used."],
    ["monitor",34,"allies","Broken screen","The family computer","Realizing her mother is a programmer, Y.T. tries to reach her by phone. At home she throws a crystal award through the monitor to prevent an exposure.",
      "What looks like vandalism is, in Y.T.’s account, an attempt to save a life. The same incident will be examined in Fedland."],
    ["ride",35,"car","Northbound","Earth and the Yamaha","A magnified satellite view shows the Enterprise at the heart of a vast aggregation of boats. Hiro gets a new motorcycle and takes the highway north.",
      "The Raft moves with the Pacific currents. The display lets Hiro study the changing approach to Port Sherman while his own tires are still on the road."],
    ["reversal",36,"babel","Babel reversed","On the highway with the Librarian","If a common tongue let a virus reach everyone, Hiro reasons, the loss of that language could have been protective. The old story of confusion acquires a second possible meaning.",
      "A disaster in one telling becomes the model for a remedy in Hiro’s. This is the argument he will have to sell to his clients."],
    ["polygraph",38,"allies","Polygraph","The Project and the proctor","Y.T.’s mother has been working under minute supervision when another test is announced. The voice asks whether she believed her daughter’s account of the damaged computer.",
      "The government already has a record of the conversation. What her mother thinks the interrogators lack is her private judgment."],
    ["chuck",39,"car","Chuck’s story","Kelley’s Tap in Oregon","Hiro tracks down Chuck Wrightson and asks about the Orthos. The displaced leader describes a religious dispute and a movement of people toward Alaska. A fight cuts the meeting short.",
      "The interview is in Oregon. Alaska and the Bering coast belong to Chuck’s account. Hiro gets out of the inflatable building by cutting through a wall."],
    ["stun",41,"skater","A trap","EBGOC room 968A","A simple delivery becomes an arrest. Y.T. breaks free and uses her board to shatter glass on the way out. A stun device catches her in the open street.",
      "An official says he knows her mother. Her board opens a way through a glass door, a use of the shock wave that will matter to Uncle Enzo at LAX."],
    ["inanna",42,"babel","Inanna","Port Sherman pass","The Librarian tells how Inanna came away from Enki’s watery fortress with the me. Hiro thinks of Juanita’s trip to the Raft and decides it is time to act.",
      "This comparison motivates the search. It comes from Hiro, who still has to locate the ships and find a way aboard."],
    ["van",43,"skater","Abduction","The van and the ship","Y.T. remembers the ride bound in a Ford. Two women replace restraint with constant company. The journey continues by sea until she is put to work cutting fish on the Raft.",
      "Chanting, lack of sleep and the repetitive routine start to feel normal. It takes time for Y.T. to recognize the effort to break down her resistance."],
    ["pier",44,"car","Charter","Port Sherman pier","The boat Hiro wants has another customer. The Hong Kong office lets him negotiate for passage. Aboard the Kowloon the customer turns out to be the Mafia.",
      "The shooting at the hotel and the attack on the pier belong to an operation to seize the Russian leadership. Hiro has walked into it by looking for transport."],
    ["clients",45,"allies","Lagos’s circle","Breakfast on the Kowloon","The man with the glass eye tells Hiro that Lagos first approached Rife about his problem with programmers. When Rife took up the idea on his own, Lagos turned to others.",
      "In this telling the researcher had a stake in the project before becoming its opponent. Juanita and Mr. Lee are among those he enlisted."],
    ["sinking",46,"box","Kowloon sinks","The float and the submarine","The Russians have been carried out to sea on a severed piece of pier. A submarine comes up next to them. Its gun wrecks the Kowloon as life rafts open alongside.",
      "Raven goes below with his gear. The men in the water have lost their vessel. The yacht that later catches in the nets belongs to another episode."],
    ["raven",47,"skater","With Raven","A guarded bridge","Y.T. learns who her escort is only after he has taken her down the side of the Russian ship. They cross into the surrounding settlement on foot.",
      "The guard lets Raven pass. A path through the floating neighborhood doubles as a route through people’s homes."],
    ["scan",48,"street","SnowScan","Work from the life raft","While the wind pushes the lifeboat offshore, Hiro examines the scroll without viewing its image. He writes SnowScan and prepares a small invisible avatar.",
      "He needs two different things. The program can recognize the dangerous material. The avatar will let him travel where a visible intruder would attract attention."],
    ["yacht",49,"car","Salvage","Bruce Lee’s flotilla","Fisheye opens the suitcase containing Reason and ruins the pirate vessels. Hiro helps Eliot restore the engine and steering on the damaged yacht.",
      "The four men need fuel and a way toward land. The lights of the Raft give them a more immediate destination."],
    ["pilot",51,"car","Nets","Loss of the yacht","Raven strikes Fisheye. Vic dies and Eliot goes missing. When the yacht fouls the netting at the edge of the Raft a Filipino boy offers to guide Hiro.",
      "The yacht’s inflatable dinghy gives them a way out. The boy knows when to row, when to use power and whom to approach for shelter."],
    ["hotel",52,"skater","Core hotel","Dinner and the rented room","After dinner on a floating restaurant, Y.T. reaches a containership hotel with Raven. Her defensive device has left him unconscious. She remembers the terminals near reception.",
      "While finding the room she learned that the people here work for Rife. Asking to charge a terminal session to the room gives her a way to tell Hiro."],
    ["wire",53,"box","Antenna","On the yacht before departure","A mortally wounded attacker still speaks. Looking closely with his equipment, Hiro traces a connection between an antenna and the man’s brainstem.",
      "The observation gives physical form to Hiro’s suspicions about command on the Raft. He takes Reason from the yacht when he leaves with his guide."],
    ["fee",55,"allies","The fee","Ng Security Industries","At Ng’s virtual offices, Enzo buys Hiro’s intelligence for twenty-five million Hong Kong dollars. He leaves Hiro to handle Y.T.’s share.",
      "Enzo’s payment via hypercard makes the partnership at the Hong Kong franchise financially significant. Ng and Mr. Lee also want an explanation."],
    ["brief",57,"babel","Hiro’s theory","The briefing for Ng, Lee and Enzo","Hiro argues that Rife’s churches, drug business and threat to hackers serve one project. He proposes using the transmitter on the Enterprise to broadcast Enki’s nam-shub before the Raft breaks up.",
      "He distinguishes two audiences. The people receiving commands at sea need a spoken intervention. The hackers vulnerable to an image need separate protection."],
    ["contact",58,"street","A meeting","The Street near Ng’s tower","Y.T.’s avatar intercepts Hiro outside the skyscraper. Both are on the Raft, yet they need the Metaverse to meet. Incoming fire interrupts their conversation.",
      "The courier helps him get back to his virtual desk while he steers the boat. He asks the Librarian for drawings of the Enterprise."],
    ["breach",59,"car","Wardroom","Beneath the flight deck","Guided by the plans overlaid on the hull, Hiro opens a breach with Reason. He leaves the weapon and climbs through the side of the ship.",
      "The carrier’s defenses make an open approach perilous. The gap between two large ships lets Hiro study a single stretch of hull."],
    ["tablet",60,"box","Overboard","The gunship door","Rife recognizes Enzo’s tags on his hostage. When Hiro demands the tablet, Y.T. slides it out of the rising helicopter. The wrapping and clay break on the deck.",
      "The courier has delivered a last message to Hiro. The words are present in the fragments even though no one can use the object as it landed."],
    ["reunion",61,"car","Juanita","Hangar deck","Juanita stops the men carrying Hiro and frees him from the effect of her words. Wearing an antenna herself, she tells him what she came to learn from the tablets.",
      "They divide the work. Juanita takes the tower and Hiro retrieves the broken material. The partnership they renew on the catwalk is also personal."],
    ["broadcast",61,"babel","Many voices","Enterprise control room","Hiro separates the envelope from the inner pieces. The Librarian returns an assembled image and reads the text through a live microphone. The Raft answers in a multitude of voices.",
      "Juanita has cut her antenna lead and covers her ears. She wants to keep the understanding she has acquired, even as she helps break Rife’s hold."],
    ["cube",63,"street","Black cube","Inside the structure at Port 127","Y.T. sees Raven wearing goggles in another aircraft. Hiro slips inside the virtual cube, sees Raven load a luminous object into his sidecar and gives chase.",
      "The benefit for Da5id has assembled the vulnerable audience in one place. The chase is for the amphitheater back in Downtown."],
    ["alarm",65,"allies","A Code","A roadside stop and the L.A. River","A courier hears Y.T. shout that she is being taken to LAX and raises the alarm. At a Meltdowns show on the riverbank thousands of couriers receive the signal.",
      "Another alert runs through the guard dogs. Fido recognizes the endangered girl and clears his fence in Phoenix."],
    ["fathers",66,"babel","Two fathers","A story during the chase","As their avatars race along the Street, Hiro and Raven piece together their fathers’ captivity in Japan. Each knows a part of the story of the escape and the bomb at Nagasaki.",
      "Raven also names Amchitka. The account of what happened to his father helps explain the revenge he claims. It does not end the pursuit."],
    ["rescue",67,"skater","Letting go","Kouriers under the gunship","Y.T. climbs onto a hanging cable and falls to the road with her protective gear inflated. She later tangles a cable in the rotor and borrows a board to go call home.",
      "The other couriers can hold down a helicopter for a time. Y.T. still has to make her own escape. Rife is left seeking another way to the airport."],
    ["benefit",68,"street","Four screens","The benefit for Da5id","Raven drops his payload onto the virtual stage. Hiro cuts off the avatar’s head, changes avatars and uses SnowScan. Four huge screens show an advertisement for his security services.",
      "The audience treats the duel as part of the show. The result on the screens is the evidence that Hiro has intervened, even after the object broke open."],
    ["steel",70,"allies","Steel and glass","Among the parked jets","Uncle Enzo wounds Raven and is badly hurt in return. He reaches a replacement board meant for Y.T. and uses its shock wave to shatter Raven’s glass weapons.",
      "Enzo’s straight razor survives. The viewpoint shifts to Rife before the outcome of the duel is settled."],
    ["engine",71,"box","Fido’s leap","Runway at LAX","Fido pursues Rife through burning fuel lines, adjusts course when Rife steps away from the jet and leaps into its left engine as the plane takes off.",
      "The jet explodes just above the runway. Rife and Fido die in the blast as Y.T. watches from the apron."],
    ["home",71,"skater","Baggage claim","United arrivals","From the cargo apron Y.T. watches emergency crews arrive. After a short tow behind a fuel tanker she finds her mother waiting by baggage claim and climbs into the car.",
      "The journey stops at the pickup. Going home is the agreement they reach in the novel’s last exchange."],
  ];
  const catalog = [
    [9,"3, 5–9","the Street, the first offer, the founders and the cards"],
    [13,"10–13","the taxi escape, the duel, the hutch and the Librarian’s creator"],
    [16,"14–16","Rife footage, the overpass concert and the death of Lagos"],
    [20,"17–20","the Compton order, the hop field, the case and the warhead"],
    [25,"21–25","Enzo’s tags, the mobile lab, Mercy and the minister’s vial"],
    [30,"26–30","Juanita’s explanation, the lost scroll, the train report and the clay envelope"],
    [34,"31–34","the waterfront sample, B-782, the me, the donor and the broken monitor"],
    [38,"35–38","the Yamaha, the Babel hypothesis and the polygraph"],
    [43,"39–43","Wrightson, the trap at EBGOC, Inanna and the crossing"],
    [46,"44–46","the charter, breakfast aboard the Kowloon and the submarine attack"],
    [50,"47–50","the guarded bridge, SnowScan, Reason and dinner on the riverboat"],
    [54,"51–54","the yacht in the nets, the hotel, the antenna and reception"],
    [58,"55–58","Enzo’s payment, the briefing and the meeting on the Street"],
    [61,"59–61","the wardroom, the broken clay, the reunion and the broadcast"],
    [64,"62–64","two aircraft, the black cube and the pursuit"],
    [68,"65–68","the alarm, the fathers’ stories, the couriers and the benefit"],
    [71,"69–71","the runway, the glass weapons, Fido’s leap and United arrivals"],
  ];
  for (const [,chs,scene] of catalog) sources.push(bookSource(chs,scene));
  const ref = ch => sources.length-catalog.length+catalog.findIndex(([end])=>ch<=end);
  const locate = {offer:"3, 5",gift:"8–9",duel:"11, 13",case:"16, 20",death:"16, 19",order:"17–18",
    pickup:"22–23",reaper:"31–32",ride:"35–36",polygraph:"37–38",chuck:"39–40",stun:"41, 70",clients:"44–45",
    pilot:"51, 53",hotel:"50, 52, 54",brief:"56–57",tablet:"60–61",cube:"62–64",steel:"69–70"};
  const context = {case:[20],death:[19],stun:[70],hotel:[50]};
  const byId = id => events.find(e=>e.id===id);
  const visits = [
    ["chute","Two thirds of the promised half hour have gone before the driver starts. This reading gives the baseline for the remainder of the run."],
    ["traffic","The 126 seconds since pickup include a warning from the traffic system. A late delivery is still only a possibility."],
    ["sticker","The sticker costs Hiro his remaining patience. Another 137 seconds have elapsed since the warning."],
    ["pool","Only 54 seconds separate Heritage Boulevard from the display behind the driver’s head. The crash itself has no timestamp."],
    ["approach","A 255-second gap includes the conversation, the transfer, both tows and the visa scan. The next reading is already inside White Columns."],
    ["drop","Another 22 seconds and the customer has the pizza. There is no return leg on the box clock."],
    ["echo","Hiro can keep his eyes on the road because the windshield repeats the box reading. He starts with ten minutes left on the guarantee."],
    ["stopped","The driver’s route ends in a backyard. His next contribution is the address he gives the skater who circles the stranded car."],
    ["hand","The customer has been watching for the wrong vehicle. The courier can skate right up to him with the box under her arm."],
  ];
  for (const [id,ch,track,name,scene,note,detail] of legs) {
    const refs = [...new Set([ch,...(context[id]||[])].map(ref))];
    const locator = (locate[id]?"Chapters "+locate[id]:"Chapter "+ch)+" · "+scene;
    const major = ["gift","deal","death","mercy","scroll","monitor","stun","sinking","scan","fee","broadcast","benefit","home"].includes(id);
    const event = {id,name,track,t:chapter(ch),date:id==="clients"?"Ch. 44–45":"Ch. "+ch,books:[title],locator,refs,note,major,readingOrder:events.length+1};
    events.push(event);
    visits.push([id,detail]);
  }
  const paths = [
    ["timer","Six readings",visits.slice(0,6).map(v=>v[0]),"Follow the digits from the windshield to the box. The last two readings are only twenty-two seconds apart."],
    ["inquiry","Hiro follows the evidence","echo stopped warning death vines mercy ride chuck pier sinking yacht pilot breach reunion",
      "Lagos can speak to Hiro only briefly. The investigator’s death sets Hiro on a trail through the city, up the coast and into the hull of a carrier."],
    ["transfer","Hands and containers","gift case bomb vial reaper wire tablet",
      "The hunt passes through several carriers of information. Compare a freely given card, a controlled supply of vials, a radio link and an inscription meant to stay sealed."],
    ["courier","Y.T. finds a way out","hand arrest cab pickup ng blood stun van raven hotel rescue home",
      "Y.T. has to break out of a cell, an office and a helicopter. The help she can call on changes each time, along with the tools she has left."],
    ["circle","Favors and obligations","deal order tags fido monitor polygraph clients fee alarm steel engine",
      "A mother’s loyalty, a dog’s memory and a promise made to a courier are all tested outside that bargain."],
    ["avatar","The virtual pursuit","offer opened duel scroll port scan contact cube benefit",
      "A stranger’s offer at the club becomes a threat to an entire audience. Track the discarded scroll and the landmark Y.T. finds by train until the benefit for Da5id."],
    ["reading","Juanita’s question","history archive footage serum envelope asherah me reversal inanna brief broadcast fathers",
      "Separate the founders’ memories, the material gathered by Lagos, the interpretations proposed by Hiro and the testimony the two riders inherit from their fathers."],
  ];
  const routes = paths.map(([key,name,ids,note])=>{
    const entries = (Array.isArray(ids)?ids:ids.split(" ")).map(id=>{
      const e = byId(id);
      return {id:key+"/"+id,place:e.name,label:e.date+" · "+e.name,locator:e.locator,refs:e.refs,note:visits.find(v=>v[0]===id)[1]};
    });
    return {name,stops:entries.map(v=>v.place),visits:entries,refs:[...new Set(entries.flatMap(v=>v.refs))],note};
  });
  const span = (track,t0,t1,label,note) => ({
    id:track+"-"+t0+"-"+t1,label,note,track,t0,t1,books:[title],kind:"location",h:32,tint:tracks.find(r=>r.id===track).tint,
  });
  const spans = [
    span("box",first,drop,"One order, two couriers","The LEDs count up on the box from pickup to delivery (pp. 13, 20, 38–39)."),
    span("box",first,1326,"126 s","From pickup to the first news of a slowdown (pp. 13–15)."),
    span("box",1326,1463,"137 s","The next reading comes as Hiro tries to outrun his passenger (pp. 15–18)."),
    span("box",1463,pool,"54 s","Between the sticker and the display in the pool (pp. 18–20)."),
    span("box",pool,drop,"277 s · Two couriers","The display gives one interval for the conversation, transfer and ride (pp. 20–21, 38–39)."),
    span("car",first,pool,"Pickup to pool","The readings bracket Hiro’s shortcut. His car has stopped by the second mark (pp. 13–20)."),
    span("skater",pool,approach,(approach-pool)+" s · Talk and travel","Between the two readings Y.T. speaks to Hiro, takes the pizza, skates out and passes the gate (pp. 20–21 and 33–38)."),
    span("skater",approach,drop,"22 s","From the display inside White Columns to the drop on the driveway (pp. 38–39)."),
  ];
  const links = [{
    from:"pool",to:"drop",kind:"causal",channel:"top",label:(drop-pool)+" seconds",books:[title],
    locator:edition+" pp. 20–21 and 38–39",refs:[3,4,5,6],
    note:"Without a second carrier, the pizza would still be in the pool. The interval between readings includes the conversation and both tows.",
  }];
  for (const [from,to,label,note] of [
    ["order","tags","The right courier","The Compton assignment is rewritten in practice. By getting Y.T. to the door Jason finally brings Enzo the person he wanted to see."],
    ["scroll","scan","Kept for study","The daemon saves the scroll. Later Hiro can study its contents from the life raft without looking at the image."],
    ["monitor","polygraph","What Mom believed","The damage that protected a programmer at home becomes a question for the machine that examines her at work."],
    ["alarm","rescue","A cable down","One courier relays what he has heard. When the others catch up, the first escape line Y.T. can reach belongs to one of them."],
    ["cube","benefit","One audience","Hiro knows where Raven is headed because he has seen the advertisement for the benefit on his way out to the cube."],
  ]) {
    const a=byId(from), b=byId(to);
    links.push({from,to,label,kind:"causal",books:[title],note,locator:a.locator+" · "+b.locator,refs:[...new Set([...a.refs,...b.refs])]});
  }
  const ticks = [...times(6,i=>({t:first+i*120,label:display(first+i*120),major:true})),
    ...[8,12,16,20,24,28,32,36,40,44,48,52,56,60,64,68,71].map(n=>({t:chapter(n),label:"Ch. "+n,major:n%8===0||n===71}))];
  const sync = (t,other,label) => ({id:"echo-"+t,t,label,tracks:["box",other],kind:"meeting"});
  const geography = {
    chart:"timeline", archetype:"clock",cartouche:[280,36],calendar:"Box timer to 30:00 · Chapters thereafter",
    chronology:{
      basis:"Six elapsed readings follow one pizza to the driveway. At the thirty-minute deadline the scale changes to chapter order. A chapter mark places the telling of an event, including memories and theories, in the book.",
      uncertainty:"The 277 seconds after the pool include the conversation. Neither the change of hands nor the gate scan has an exact time. After delivery there is no shared clock for the different viewpoints.",
      travel:"The first 255 seconds after the crash reading include the handoff and both tows. Y.T. has another 22 seconds to go. Later, the Street carries avatars. The other road and water journeys carry people.",refs:all(sources),
    },
    clock:{t0:first,t1:chapter(72),format:"mixed",
      phases:[{t0:first,t1:limit,label:"Pizza · minutes and seconds"},
        ...[[4,20,"Black Sun and overpass"],[20,38,"Couriers and investigators"],[38,54,"Out to the Raft"],[54,62,"Enterprise"],[62,72,"Two pursuits"]]
          .map(([a,b,label])=>({t0:chapter(a),t1:chapter(b),label}))],
      chimes:[first,pool,approach,drop].map(t=>({t,label:display(t),major:true})),
    },
    dynamic:{projections:["clock-strip","reading"],timeUnit:"reading",playheadLabel:"Timer then chapter"},
    axis:{label:"Timer · chapter",ticks}, tracks,spans,events,links,
    synchronies:[sync(first,"car","Two displays"),sync(pool,"car","At rest"),sync(drop,"skater","Delivery")],
  };
  return {id:group+"-timeline",name:"After the pizza clock",geography,sources,routes,
    note:"Follow the box to 29:54. At the 30:00 limit, switch from elapsed readings to chapter numbers. Read down the tracks to separate courier work, avatar movement and Hiro’s theory about language.",
    limits:"Penguin, 2022, pp. 13–21 and 33–39, for the opening timer. The rest follows the numbered chapters in an unofficial English transcription. Chapters 44–45 run together there. The breakfast conversation precedes the attack in chapter 46. The outcome of Enzo’s duel remains open."};
}
publish(clock());

function cards() {
  const spec = [];
  const sources = [page(20),page(21),page(39),university,
    bookSource("8–9, 13, 24","the two hypercards, the Librarian’s creator and Mercy"),
    bookSource("60–62","the gunship door, the fragments, the tower and the courier’s account")];
  const claim = (id,name,locator,refs,note) => ({id,name,locator,refs,note,books:[title]});
  const words = (x,y,text,size,tint="ink",style="label") => spec.push({mark:"text",at:[x,y],text,size,tint,style});
  const rule = (points,tint,weight=2,line="solid") => spec.push({mark:"rule",points:points.map(p=>p.map(K.round)),weight,tint,line});
  const card = (x,y,w,h,title,size,tint,info) => spec.push({
    mark:"card",box:[x-w/2,y-h/2,w,h],title,shape:"plain",size,tint,...info,
  });
  const join = (from,to,tint,info,more) => spec.push({mark:"link",from,to,arrow:"end",tint,weight:4,...info,...more});
  const poolside = edition + " pp. 20–21", delivery = edition+" pp. 20–21, 39";
  const first = "Chapters 8–9 · Black Sun · Juanita hands over her card", second = "Chapter 9 · Black Sun · Da5id opens his sample";
  const red = "red", teal = "teal", gold = "gold";
  words(887,46,"At the pool",18,gold,"heading");
  words(887,96,"Two things leave the car",53);
  words(887,131,"Only one has a deadline",26,red,"caption");

  // One sender and a common recipient. The two arcs separate the load
  // tucked under an arm from the thing that goes in a pocket.
  card(184,235,232,64,"Hiro",60,"ink",claim("driver","Hiro in the pool",poolside,[0,1],
    "Hiro can give the courier two addresses. He tells her where the pizza goes. Then he gives her a way to reach him."));
  words(184,316,"The driver stays behind",22,"ink","caption");
  card(1216,235,232,64,"Y.T.",60,"ink",claim("courier","Y.T. in the pool",poolside,[0,1],
    "She takes the order on one pass across the pool and the card on another. Before departure she tells Hiro her own name."));
  words(1216,316,"The skater takes both",22,"ink","caption");
  const handovers = [
    ["pizza","The pizza box",185,red,"Under her arm","The order goes to Mr. Pudgely",delivery,[0,1,2],
      "The address belongs to the customer. Y.T. pulls the box out of the car and carries it sideways. At 29:54 it lands on his shoes."],
    ["business","His business card",295,teal,"In her pocket","Y.T. keeps Hiro’s name",poolside,[0,1],
      "On one side is the driver’s name. On the other are several ways of reaching him, including a Metaverse address. Y.T. puts the card away."],
  ];
  for (const [id,name,y,tint,where,what,locator,refs,note] of handovers) {
    card(700,y,404,60,name,36,tint,claim(id,name,locator,refs,note));
    words(700,y+49,where,23,"ink","caption");
    join("driver",id,tint,claim("out-"+id,id==="pizza"?"Hiro opens the hatch":"Hiro reaches out",poolside,[0,1],
      id==="pizza"?"Y.T. asks for the destination before Hiro opens the hatch.":"The white card comes through the broken window."),
      {bend:"arc",via:[[390,y]]});
    join(id,"courier",tint,claim("in-"+id,what,locator,refs,note),
      {bend:"arc",via:[[1010,y]]});
  }
  // Keep the two digital objects separate when one handler is selected.
  rule([[48,379],[425,379]],gold,2);
  words(700,389,"Two cards at the Black Sun",32);
  rule([[975,379],[1352,379]],gold,2);

  const chip = (y,tint,teeth) => {
    // Clipped corners and contact pads are schematic emblems.
    const outline = [[489,y-50],[870,y-50],[911,y-28],[911,y+50],[530,y+50],[489,y+28],[489,y-50]];
    rule(outline,tint,4);
    for (const i of teeth) {
      const x = 520+i*17;
      rule([[x,y-50],[x,y-38],[x+8,y-38],[x+8,y-50]],tint,2);
      rule([[1392-x,y+50],[1392-x,y+49],[1400-x,y+49],[1400-x,y+50]],tint,2);
    }
  };
  chip(466,teal,[0,1,2,3,4,5]);
  chip(622,red,[0,2,5,6,7,10,12,13,15,16,18,19]);
  words(211,429,"First · A gift",18,teal,"heading");
  card(211,466,284,61,"Juanita",39,teal,claim("juanita","Juanita’s gift",first,[3,4],
    "She hands over a hypercard containing the Librarian and footage of L. Bob Rife. Hiro has it before Da5id opens anything."));
  card(700,466,436,63,"The Librarian",36,teal,claim("librarian","The Librarian",first+" · Chapter 13 · the Librarian names its programmer",[3,4],
    "The Librarian identifies Emanuel Lagos as its programmer. Juanita passes the program to Hiro, who can continue the research."));
  card(1189,466,279,61,"Hiro",39,teal,claim("research","Hiro receives the research",first,[3,4],
    "Hiro already has Juanita’s card when the other sample comes into play. The two objects have different contents and different handlers."));
  words(1189,514,"He also gets footage of Rife",21,"ink","caption");
  words(700,548,"Emanuel Lagos wrote the program",20,teal,"caption");
  join("juanita","librarian",teal,claim("gift","What Juanita gives",first,[3,4],
    "The research reaches Hiro by way of Juanita. She gives him access to a program written by Lagos."));
  join("librarian","research",teal,claim("received","Who takes the card?",first,[3,4],
    "The first transfer puts the Librarian in Hiro’s hands. The program helps him pursue Lagos’s investigation."));

  words(211,583,"Then · Exposure",18,red,"heading");
  card(211,622,284,62,"Da5id",39,red,claim("da5id","Da5id’s own sample",second,[3,4],
    "The second object belongs to Da5id. He opens it himself after the handoff to Hiro."));
  card(700,622,436,63,"Snow Crash",36,red,claim("sample","A separate sample",second,[3,4],
    "The title of the novel now names the sample Da5id opens. The route of Juanita’s card ended with Hiro."));
  card(1189,622,283,62,"Mercy hospital",35,red,claim("mercy","Da5id at Mercy","Chapter 24 · Mercy · Hiro at the bedside",[3,4],
    "Hiro later sees Da5id in a hospital bed. The man outside the Metaverse bears the consequences of what his avatar opened."));
  words(1189,670,"Hiro sees him later",21,"ink","caption");
  join("da5id","sample",red,claim("opened","Who opens the sample?",second,[3,4],
    "It is Da5id who opens the sample. He does so after Juanita has given Hiro the other card."),{label:"opens",size:21});
  join("sample","mercy",red,claim("later","A later sighting",second+" · Chapter 24 · Mercy, hospital visit",[3,4],
    "The broken line skips to Hiro’s visit. It follows Da5id’s condition, without suggesting that a card travelled to the hospital."),{line:"dashed"});
  // This line follows the message, with the medium changing at each step.
  // The small emblems distinguish the wrapper, pieces, image and sound.
  rule([[48,719],[404,719]],gold);
  words(700,729,"From the flight deck to the Raft",31);
  rule([[996,719],[1352,719]],gold);
  const door = "Chapter 60 · the helicopter lifts off";
  const shards = "Chapter 61 · on the flight deck";
  const read = "Chapter 61 · in the control tower";
  const chain = [
    ["parcel","Clay parcel",169,"Y.T. makes the drop",door,[5],
      "Rife has the wrapped tablet aboard his gunship. At the open door Y.T. shoves it out onto the flight deck of the Enterprise. In chapter 62 she describes her job as a delivery from Enki."],
    ["fragments","Fragments",522,"Hiro sorts the pieces",shards,[5],
      "An outer clay envelope and a written tablet lie broken together. Hiro removes the plastic wrapping and sets the outer fragments to one side. He has too little time to fit the inner ones together by hand."],
    ["picture","One image",877,"The Librarian reassembles it",shards,[5],
      "Hiro sends a picture of the fragments on a hypercard. When he asks for a program to reassemble them, the Librarian returns a picture of the whole tablet and confirms that it can read the writing."],
    ["voices","Many voices",1230,"The Raft answers",read,[5],
      "Juanita has the microphone live. Hiro lets the Librarian’s voice play into it. He goes out onto the catwalk and hears people speaking all around the carrier. Juanita has taken precautions to avoid hearing the words."],
  ];
  for (const [id,name,x,caption,locator,refs,note] of chain) {
    card(x,844,225,48,name,34,gold,claim(id,name,locator,refs,note));
    words(x,891,caption,21,"ink","caption");
  }
  join("parcel","fragments",gold,claim("broken","The clay breaks",door+" · "+shards,[5],
    "The packet lands on the painted target. The fall splits the wrapper and breaks both clay layers. Hiro can see the damage, but the men restraining him keep him away from the pieces."));
  join("fragments","picture",gold,claim("photograph","A new carrier",shards,[5],
    "The original clay stays on deck. What crosses into Hiro’s office is an electronic snapshot. The program Juanita supplied at the club can now give Hiro a legible version of the text."));
  join("picture","voices",gold,claim("microphone","An inscription read aloud",read,[5],
    "Hiro climbs the stairs with his computer. Juanita has gained control of the tower. With the speaker beside a live microphone, the reading can reach people far beyond the deck."));
  const tablet = (x,y) => [[x-40,y-20],[x+35,y-20],[x+41,y-14],[x+41,y+20],[x-37,y+20],[x-41,y+16],[x-40,y-20]];
  rule(tablet(169,789),gold,3);
  rule([[129,779],[166,793],[210,779]],gold,2);
  rule([[164,769],[164,808],[175,808],[175,769]],gold,3);
  rule([[513,767],[481,770],[476,803],[505,809],[502,794],[518,787],[512,781],[513,767]],gold,3);
  rule([[521,768],[555,770],[548,783],[554,791],[536,796],[524,787],[520,779],[521,768]],gold,3);
  rule([[510,798],[522,792],[534,802],[559,795],[564,810],[516,813],[510,798]],gold,3);
  rule(tablet(877,789),gold,3);
  // Suggest the angled marks without purporting to reproduce an inscription.
  for (const [x,y] of [[849,779],[869,779],[891,779],[849,795],[869,795],[891,795]])
    rule([[x,y],[x+11,y],[x+5,y+7],[x,y]],gold,2);
  rule([[1226,768],[1235,768],[1239,774],[1239,792],[1234,798],[1227,798],[1222,792],[1222,774],[1226,768]],gold,3);
  rule([[1216,787],[1216,797],[1224,804],[1237,804],[1245,797],[1245,787]],gold,3);
  rule([[1230,804],[1230,813]],gold,3);
  rule([[1218,813],[1242,813]],gold,3);
  for (const side of [-1,1]) for (const dx of [25,37,49]) {
    const x=1230+side*dx;
    rule([[x,785-dx/2],[x+side*6,785],[x,785+dx/2]],gold,2.5);
  }
  words(700,926,"Gold follows the message as clay becomes an image and then speech.",19,gold,"caption");
  return {id:group+"-cards", name:"What changes hands?",sources,
    geography:{chart:"diagram",archetype:"board",cartouche:[231,99],subtitle:"From the pool to the Enterprise",spec,preferDark:true},
    note:"At the pool two things pass between the same two people. At the Black Sun the cards go separate ways. Read the gift before the exposure. The dashes lead to a later sighting. On the Enterprise, follow the words as they pass through several media.",
    limits:"Penguin, 2022, pp. 20–21 and 39. Chapters 8–9, 13 and 24 follow the Black Sun and Mercy passages recorded from the Masaryk University course text. Chapters 60–62 follow the English transcription. The card and tablet designs are symbolic. The scenes have no common clock." };
}
publish(cards());
