// node tools/generators/locked-tomb.js [data/locked-tomb-VIEW]
// The scene keys connect three different orders. Only the star chart follows
// travellers. The chronicle follows disclosures and the board compares witnesses.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const group = "locked-tomb";
const series = { companion: group, title: "The Locked Tomb", author: "Tamsyn Muir",
  category: "Science fiction", preview: [0, 0, 1400, 960] };
const google = id => "https://books.google.com/books?id=" + id;
const g = google("HHJwDwAAQBAJ"), h = google("SgWrDwAAQBAJ"), n = google("oIxCEAAAQBAJ");
const shared = {
  g: {
    title: "Gideon the Ninth",
    limits: "PT numbers refer to the Tor ebook. Read the cast list as an assignment of offices. The landing, the evidence of the severed head and Camilla’s account of the letters come from different people.",
    sources: {
      stairs: "https://bingebooks.com/book/gideon-the-ninth",
      summons: "https://reactormag.com/read-gideon-the-ninth-chapter-3/",
      roster: "https://lambdascifi.org/wp-content/uploads/2025/11/gideontheninth.pdf#page=1",
      offer: "https://reactormag.com/read-gideon-the-ninth-chapter-4/",
      gideon: g,
      seventh: g + "&pg=PT257&vq=Pro",
      letters: "https://www.onefleshonepod.com/transcripts/transcript-20-the-seventh-saint-to-serve-the-king-undying",
      finish: google("KJo2EQAAQBAJ") + "&pg=PT343&vq=breastbone",
      rail: g + "&pg=PT329&vq=railing",
    },
  },
  h: {
    title: "Harrow the Ninth",
    limits: "PT numbers refer to the Tor ebook. The list prints ORTUS for the Saint of Duty. The paired initials are visible in the collected edition at PT698. Harrow realizes that her alteration affected two names. The epilogue leaves Camilla’s charge unnamed.",
    sources: {
      saint: "https://reactormag.com/we-can-now-reveal-the-dramatis-personae-from-harrow-the-ninth-which-is-not-at-all-incredibly-spoilery/",
      shuttle: h + "&pg=PT70&vq=pilot",
      acts: h,
      coffee: h + "&pg=PT302&vq=counter",
      initials: google("KJo2EQAAQBAJ") + "&pg=PT698&vq=G.",
      adjustment: google("KJo2EQAAQBAJ") + "&pg=PT698&vq=adjustment",
      verse: h + "&pg=PT363&vq=Nonius",
      pyrrha: google("KJo2EQAAQBAJ") + "&pg=PT773&vq=Pyrrha+Dve",
      rescue: h + "&pg=PT399&vq=current",
      station: h + "&pg=PT397&vq=Mithraeum",
    },
  },
  n: {
    title: "Nona the Ninth",
    limits: "PT numbers refer to the Tor ebook. The interview records a changing answer. Nona recognizes a face on a screen and later meets the prince who calls herself dead. The account of the first catastrophe comes from John.",
    sources: {
      interview: "https://bingebooks.com/book/nona-the-ninth",
      return: n,
      broadcast: n + "&pg=PT161&vq=red+hair",
      wheel: n + "&pg=PT339&vq=wheel",
      alecto: n + "&pg=PT369&vq=Alecto",
    },
  },
};

const books = Object.values(shared);
const sources = books.flatMap(b => Object.values(b.sources));
const indexes = Object.fromEntries(books.flatMap(b => Object.keys(b.sources)).map((s, i) => [s, i]));
const refs = keys => keys.split(" ").map(k => {
  assert.ok(k in indexes, k);
  return indexes[k];
});
function volume(b, routes = []) {
  const urls = Object.values(b.sources);
  const used = routes.length ? [...new Set(routes.flatMap(r => r.refs))] : urls.map(u => sources.indexOf(u));
  const remap = r => ({ ...r, refs: r.refs.map(i => used.indexOf(i)) });
  return { title: b.title, limits: b.limits, sources: used.map(i => sources[i]),
    routes: routes.map(r => ({ ...remap(r), visits: r.visits?.map(remap) })) };
}
const jump = (label, key, id) => ({ label, hash: "#" + group + (key === "item" ? "-voices" : "-timeline") + "?" + key + "=" + id });

function voyages() {
  // The three long curves are vehicle passages. Expand each landing into a
  // fan of local sites. Returning to an earlier site reuses its anchor.
  const points = {
    sun: ["Dominicus", 482, 105, -51],
    ninth: ["Ninth House", 240, 196, -66], first: ["First House", 735, 158, -61],
    cell: ["Cell", 87, 153], niche: ["Empty niche", 83, 250],
    balcony: ["Balcony", 80, 334], castle: ["Drearburh", 365, 301],
    gate: ["Lift gate", 346, 150], vault: ["Locked Tomb", 364, 72],
    atrium: ["Atrium", 903, 119], hatch: ["Hatch", 1048, 154],
    response: ["Response", 1169, 86], lab: ["Lyctor study", 1165, 224],
    field: ["Entropy field", 1306, 137], pit: ["Facility", 1288, 277],
    furnace: ["Mortuary", 890, 246], pool: ["Pool", 762, 303],
    rooms: ["Ninth rooms", 1027, 330], sick: ["Sickroom", 877, 332],
    rail: ["Railings", 640, 268], ward: ["Hospital", 514, 345],
    ship: ["Erebos", 378, 470], cargo: ["Cargo hold", 246, 425],
    immersion: ["Shuttle in the River", 582, 501], station: ["Mithraeum", 808, 490],
    chapel: ["Chapel", 964, 425], kitchen: ["Kitchen", 1096, 447],
    table: ["Dinner table", 1257, 402], bier: ["Cytherea’s tomb", 1125, 522], gallery: ["Statues", 980, 535],
    burner: ["Incinerator", 1072, 603], passage: ["Hallway", 1270, 520],
    sitting: ["Sitting room", 1242, 630], stoma: ["Stoma", 1324, 714],
    planet: ["Green world", 703, 622, 54], craft: ["Eden shuttle", 889, 651],
    city: ["Refugee city", 989, 782, -67], truck: ["Truck in the River", 392, 797],
    tower: ["Tower", 120, 679], home: ["Apartment", 1254, 785],
    school: ["School", 1159, 885], yard: ["Rubble", 1327, 901],
    shore: ["Beach", 852, 887], screens: ["Square", 1027, 907],
    base: ["Eden base", 798, 753], barracks: ["Barracks", 666, 821],
    stairs: ["Lower corridor", 610, 899], convoy: ["Convoy", 479, 671],
    door: ["Honesty’s door", 387, 901],
  };
  const anchors = Object.fromEntries(Object.entries(points).map(([key, [, x, y]]) => [key, [x, y]]));
  const worlds = new Set(["ninth", "first", "ship", "immersion", "station", "city", "truck", "tower", "planet"]);
  const settlements = Object.fromEntries(Object.entries(points).filter(([key]) => key !== "sun").map(([key, [name, , , dy]]) =>
    [name, { at: anchors[key], major: worlds.has(key), offset: [0, dy ?? (worlds.has(key) ? 30 : 21)] }]));
  const body = (key, r, tint, kind = "terrestrial") => ({ at: anchors[key], name: points[key][0], r, tint, kind });
  const passages = [], lanes = [], legs = new Set();
  function leg(a, b, via, mode, gap) {
    const from = points[a][0], to = points[b][0];
    legs.add(a + "-" + b);
    if (gap) return passages.push({ from, to, directed: true, break: gap });
    const local = mode === "land";
    passages.push({ from, to, via, mode, directed: !local });
    if (local) legs.add(b + "-" + a);
    // The overview and the closer reading share the same return through the Tower.
    if (a === "truck" && b === "ninth") return;
    lanes.push({ name: from + " to " + to, points: [anchors[a], ...via, anchors[b]],
      kind: local ? "corridor" : "hyperlane", minZoom: local ? 1.6 : 1 });
  }
  leg("ninth", "first", [[390, 207], [546, 201]], "starship");
  leg("ship", "immersion", [[453, 495], [513, 502]], "portal");
  leg("immersion", "station", [[673, 469], [748, 467]], "portal");
  leg("city", "truck", [[826, 835], [689, 866], [522, 857]], "portal");
  leg("truck", "ninth", [[252, 782], [177, 747], anchors.tower, [96, 510], [130, 412], [194, 307]], "portal");
  leg("truck", "tower", [[252, 782], [177, 747]], "portal");
  leg("tower", "ninth", [[96, 510], [130, 412], [194, 307]], "portal");
  leg("station", "planet", [[734, 535]], "starship");
  leg("craft", "station", [], null, "Harrow rejoins her teachers. The Eden shuttle does not go to the Mithraeum.");
  leg("sitting", "stoma", [[1304, 658]], "portal");
  leg("rail", "ward", [], null, "Harrow comes to in space. The evacuation happens outside her account.");
  leg("stairs", "door", [], null, "The narrative leaves the compound. The route to the Building is unspecified.");
  leg("door", "convoy", [], null, "Honesty gives directions. The scene resumes on the road with the convoy.");
  function visit(id, key, label, locator, source, note, ...links) {
    return { id, key, place: points[key][0], label, locator, refs: refs(source), note, links };
  }
  function route(name, note, ...path) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1].key, b = path[i].key;
      if (legs.has(a + "-" + b)) continue;
      const [x, y] = anchors[a], [u, v] = anchors[b];
      const bend = Math.min(26, Math.hypot(u - x, v - y) / 8);
      const theta = Math.atan2(v - y, u - x);
      leg(a, b, [[Math.round((x + u) / 2 - bend * Math.sin(theta)), Math.round((y + v) / 2 + bend * Math.cos(theta))]], "land");
    }
    const visits = path.map(({ key, ...v }) => v);
    return { name, note, major: true, stops: visits.map(v => v.place), visits,
      refs: [...new Set(visits.flatMap(v => v.refs))] };
  }
  const event = (id, label) => jump(label, "event", id);
  const book1 = volume(shared.g, [
    route("The Ninth pair", "Chapters 3–7. The shuttle Gideon hires leaves without her. A post in Harrow’s service gets her to the First instead.",
      visit("pair/leave", "ninth", "After training", "Chapters 1, 3–6 · Landing field · PT31, 48", "stairs summons offer gideon",
        "Gideon’s original plan was to enlist. Once Ortus and his mother have taken her transport, she has to acquire the skills of a House cavalier to leave. Aiglamene salutes her at the second departure.",
        jump("Ortus at the summons", "item", "ortus")),
      visit("pair/land", "first", "Arrival at Canaan", "Chapter 7 · The dock · PT51–57", "gideon roster",
        "The dark gives way to an expanse of blue and spires choked with green. Gideon kneels beside Harrow on hot metal. Silence is part of the disguise. Her own name still belongs on the list of arrivals.",
        jump("The position changes hands", "item", "offer"), event("landing", "On the landing pad"))),
    route("Gideon’s failed escape", "The opening journey doubles back to the field. It takes two very different confrontations with Harrow to change the purpose of the next departure.",
      visit("escape/cell", "cell", "Before dawn", "Chapter 1 · Packing", "stairs",
        "Gideon takes a sword out of her cell before the House wakes. Her precautions assume pursuit by the living. The skeletons already at work in the dark pose a different problem."),
      visit("escape/niche", "niche", "Five flights down", "Chapter 1 · Catacombs", "stairs",
        "A detour brings her to the empty place associated with her dead mother. The visit marks the daughter’s position. The mother’s remains cannot be plotted from the niche."),
      visit("escape/field", "ninth", "Twenty-two flights up", "Chapter 1 · Descent and climb", "stairs",
        "The shaft frames a small view of Dominicus above the field. Gideon calculates the time left before the shuttle. The counted flights tell us her effort and direction but give no measure of the shaft’s depth."),
      visit("escape/balcony", "balcony", "The wait shortens", "Chapter 1 · First Bell", "stairs",
        "She can hear the workers from the tier. The leeks and the skeletons tending them belong to the scene she pictures from here. After the bell only forty minutes remain.", event("wait", "Two time checks")),
      visit("escape/trap", "ninth", "Buried weapons", "Chapter 2 · Drillshaft · PT16–22", "gideon",
        "Harrow offers a contest. Looking for weapons on her opponent leaves Gideon unprepared for bones under the field. The sound of the shuttle competes with the noise of the trap closing."),
      visit("escape/assembly", "castle", "A different offer", "Chapters 3–4 · Assembly and commission · PT25–31", "summons offer",
        "The parents lend authority to Harrow’s reading of the summons. The commission she can offer Gideon depends on her mother’s signature. Gideon knows how the appearance of consent is produced.", event("offer", "Harrow’s bargain"))),
    route("Gideon tests the facility", "Separate the first trial from the return after the anniversary dinner. The door marked Response and the study unlocked by the reward have different functions.",
      visit("trial/dock", "first", "The woman in white", "Chapter 7 · Introductions · PT54–57", "gideon",
        "Gideon comes to the aid of a stranger who introduces herself as Dulcinea Septimus. Protesilaus watches her. His presence can be fixed here before the question of what keeps him upright is raised."),
      visit("trial/atrium", "atrium", "Teacher’s terms", "Chapter 8 · Gathering · PT59–62", "gideon",
        "Teacher assembles the candidates in a room that reminds Gideon of the Ninth despite the light. He draws a distinction between being born immortal and receiving eternal life."),
      visit("trial/hatch", "hatch", "The Sixth at work", "The search for Harrow · PT100–103, 112–113", "gideon",
        "At the trapdoor Gideon encounters Palamedes and is abruptly checked by Camilla. The disputed access here matters even after the pair explain the separate problem of the locked rooms below."),
      visit("trial/response", "response", "On opposite sides", "Imaging and Response · PT118–124", "gideon",
        "Gideon takes the chamber with the construct. Harrow ducks back into Imaging. The doors answer to the occupants. Destroying individual bones leaves Gideon facing the same problem again."),
      visit("trial/dinner", "atrium", "An anniversary", "The Fifth’s invitation · PT127–134", "gideon",
        "Folded napkins and old tablecloths turn a common room into a dinner venue. Magnus and Abigail have assembled guests who will soon be trying to reconstruct the hosts’ own movements."),
      visit("trial/vision", "response", "A second field of view", "Return to Response · PT137–140", "gideon",
        "The construct bears down again. The shift in Gideon’s sight lets Harrow contribute to the fight at a distance. Gideon fastens the earned key to the ring she keeps against her chest.", event("trial", "The winning attempt")),
      visit("trial/study", "lab", "Beyond the test", "Opening the study · PT155–157", "gideon",
        "A group photograph has the faces obliterated. Two tablets react to Harrow. Read together, the mechanism of the test and the written theorem give her a way to recognize the use of a living soul."),
      visit("trial/entropy", "field", "The white key", "Seventh House proposal · PT163–175", "gideon",
        "A barrier eats through bone. Harrow needs a source of power to cross it. Gideon’s fading consciousness measures the risk more clearly than the key Harrow brings back.", event("drain", "What the crossing costs"))),
    route("The Fourth searches for Protesilaus", "Isaac brings news of remains. Later the two teenagers join Gideon below the hatch. Only one of the Fourth comes back with her.",
      visit("fourth/pool", "pool", "Isaac interrupts", "The swimmers · PT190", "gideon",
        "The sight of practiced swimmers is new to Gideon. Isaac cuts through the spectacle with news of a possible death. He has promised to leave Jeannemary alone for only a few minutes."),
      visit("fourth/ash", "furnace", "A trace in the furnace", "The Fourth’s discovery · PT191–192", "gideon",
        "Jeannemary shows the party what has been burned. The find creates a question about the missing cavalier. The remains by themselves cannot supply a name."),
      visit("fourth/key", "atrium", "Who holds the keys?", "Teacher and the Second · PT196–202", "gideon",
        "The search broadens. The Second wants custody of the keys while the Sixth resists surrendering them. The difference between a challenge key and access to the facility becomes urgent."),
      visit("fourth/ladder", "hatch", "Two companions", "The Fourth’s testimony · PT207–211", "gideon",
        "Isaac and Jeannemary say they saw Protesilaus enter. Gideon can test their account because she still has her own facility key. The lock turns and the three descend."),
      visit("fourth/below", "pit", "The empty cubicles", "The search below · PT212–215", "gideon",
        "The search runs between metal tables. Isaac faces a construct too big for the room and throws his power against it. Its attack separates the teenagers for good.", event("fourth", "Isaac makes a stand")),
      visit("fourth/escape", "hatch", "The lock from above", "Gideon’s retreat · PT216–217", "gideon",
        "Gideon gets Jeannemary out, slams down the hatch and gouges the lock in her haste. The frightened girl can still move and speak when Gideon takes her upstairs."),
      visit("fourth/after", "furnace", "Two more bodies", "Mortuary after the retreat · PT218–221", "gideon",
        "The bodies of the Fourth now lie beside those of the Fifth. Gideon cannot account for the removal of the body she held. This is where the search leaves the two children.")),
    route("Harrow’s account and Gideon’s choice", "Follow the Ninth through the disclosures and the last fight. The final break covers the evacuation that Harrow cannot narrate.",
      visit("last/closet", "rooms", "Gideon’s accusation", "Chapters 29–30 · The closet · PT254, 263–265", "gideon",
        "Protesilaus’s head turns Gideon’s doubts into an accusation. She can name an ambition that might drive Harrow to murder. She has yet to hear how Harrow came by the head.", event("head", "The accusation")),
      visit("last/sick", "sick", "The Seventh answers", "Chapter 30 · The head in the sickroom · PT257–259", "seventh gideon",
        "Palamedes puts the death before landing. The woman passing for Dulcinea agrees. Her account of an accident serves her own defence. Palamedes still has the contents of the furnace to explain.", event("death", "An earlier death")),
      visit("last/pool", "pool", "Private testimony", "Chapter 31 · Salt water · PT265–272", "gideon",
        "Harrow describes taking apart a spell that was holding a dead man upright. In the pool she goes on to account for the dead children of the Ninth. The girls emerge with salt drying in their hair."),
      visit("last/photo", "lab", "A second look", "Chapter 32 · Photograph · PT275–279", "gideon",
        "The Sixth can reconstruct the pattern of a key. The photograph in the laboratory poses a different test of recognition. A marked face raises the question of how long Teacher has been here."),
      visit("last/return", "atrium", "By the dry fountain", "Chapters 35–36 · The attack · PT301–311", "letters gideon",
        "Camilla has told Gideon about the letters. With the imposture exposed and Palamedes gone, Camilla drives Cytherea back with her knives. The damage Palamedes inflicted has already begun to disappear.", event("mask", "The second bearer")),
      visit("last/rail", "rail", "One sword left", "Chapter 37 · Railings · PT326–330 and collected edition PT343", "gideon rail finish",
        "Gideon chooses the spikes while their shelter fails. Harrow takes up the sword and can barely wield it. Gideon can still set their stance and guide the point toward Cytherea’s heart.", event("sacrifice", "The cost of the sword")),
      visit("last/ward", "ward", "Missing after rescue", "Epilogue · Window onto space · PT333–336", "gideon",
        "Harrow confronts the Emperor and asks where Camilla is. He can account for Ianthe and the loss of an arm. The search for the Sixth cavalier has produced neither a survivor nor a body.", event("missing", "The Emperor’s report"))),
  ]);
  const book2 = volume(shared.h, [
    route("Harrow and the Lyctors", "Chapters 6–7. The station is too far away for an ordinary voyage. The price of crossing with a body is exposure to the dead.",
      visit("harrow/ship", "ship", "To the hangar", "Chapter 6 · Erebos docking bay · PT60–69", "acts",
        "Mercymorn offers Harrow a choice of ways to reach the shuttle. Ianthe has managed to walk. At the ramp the officers make a last attempt to keep their Emperor on his own flagship."),
      visit("harrow/river", "immersion", "In the shuttle", "Chapters 6–7 · Pilot and ward · PT70–81", "shuttle acts",
        "Mercymorn belts herself into the pilot’s seat. John explains why mind and body must cross together. The shuttle that Harrow sees in the River depends on a shared memory that is already coming apart.", event("dive", "An unstable vehicle")),
      visit("harrow/station", "station", "The station", "Mithraeum · Arrival and chapter 44 · PT89–95, 310–313", "acts",
        "Harrow’s next waking brings her into the company of the older Lyctors. Much later a different speaker lifts the same body off the floor. Both scenes have a physical setting on the station.",
        jump("Whose hand?", "item", "control"), event("control", "Chapter 44"))),
    route("The sword aboard the Erebos", "Follow Harrow through the ship with a weapon she cannot use. At launch the crew needs to know what can be secured to the deck.",
      visit("sword/bed", "ward", "An impossible weight", "Chapter 1 · Bedside · PT19–22", "acts",
        "Even touching the hilt hurts. Harrow can anchor herself in the name and class of the flagship more easily than in the memories of her injury and the delivery of the two-handed weapon.", event("blade", "What Harrow can lift")),
      visit("sword/hold", "cargo", "A planetary soul", "Audience with the Emperor · PT25–31", "acts",
        "The Emperor questions Harrow among the cargo. She can describe the release of death energy from cells, yet balks at his suggestion that the life of a whole world might be considered together."),
      visit("sword/bay", "ship", "The ramp", "Launch preparations · PT60–68", "acts",
        "Crew crowd the docking area. Harrow and Ianthe have to secure loose equipment. Bone must hold under stress, and even the composition of the fastening matters once they leave the ship."),
      visit("sword/floor", "immersion", "Fixed to the floor", "The descent · PT68, 75–81", "acts shuttle",
        "Harrow lies over the encased sword. As ordinary space disappears from the windows, the solidity of the vehicle is itself in doubt. Bodies press close to the people the floor was meant to support.")),
    route("Harrow and the Saint of Duty", "Three encounters with a killer. The route follows Harrow from the funeral through the failed safety of shared meals to a trail of blood.",
      visit("duty/bier", "chapel", "A late arrival", "Cytherea’s funeral · PT91–96", "acts saint",
        "Augustine recalls Cytherea as the survivors kneel around her. A man interrupts through the chapel doors. The printed roster pairs the Saint of Duty with a struck name, Pyrrha Dve."),
      visit("duty/blade", "kitchen", "A spear follows a rapier", "Attack at the counter · PT146–148", "acts",
        "Harrow is vulnerable over food. She catches a rapier with her ribs and rolls across the counter. The change of weapon leaves her facing the reach of a spear in a room full of kitchen utensils."),
      visit("duty/marrow", "table", "A weapon in the broth", "The Emperor’s dinner · PT181–184", "acts",
        "Given the job of cooking for everyone, Harrow contrives a way to put her own material inside her attacker. The explosive growth of bone makes a communal meal into an attempt on his life.", event("broth", "The hidden ingredient")),
      visit("duty/trail", "bier", "The empty bier", "After the drinking party · PT170, 226", "acts",
        "Neither Cytherea’s remains nor the Saint of Duty are where Harrow expects to find them. A bloody spear and the distribution of the blood suggest an attack from behind the bier."),
      visit("duty/gallery", "gallery", "Still fresh", "Statuary corridor · PT226–227", "acts",
        "The blood is only minutes old. Harrow can follow it past the richly dressed skeletons of House heroes, leaving more prints of her own as she runs."),
      visit("duty/chute", "burner", "The incineration alarm", "Lower machinery · PT227–232", "acts",
        "Mechanical arms feed material through a hatch in the roof. The alarm becomes the part of the episode that other people can hear. Cytherea’s missing body will remain a problem after the alarm stops.")),
    route("The planet and the missing survivors", "An assignment to kill a world gives Harrow a chance to test the Emperor’s list of the missing. The room she enters through the River has no physical coordinates here.",
      visit("world/order", "station", "The next assignment", "After the alarm · PT235–236", "acts",
        "A world rich in plant and animal life lies in the path of the campaign. The task falls to the youngest Lyctor with Mercymorn. The earlier lesson in energy release now has consequences for a living ecosystem."),
      visit("world/air", "planet", "A pack and a beeper", "Surface reconnaissance · PT236–241", "acts",
        "Mercymorn checks that the atmosphere is breathable before leaving Harrow with supplies. Harrow considers what will happen to creatures that survive the first change. Camilla Hect, missing from the First, is alive here.", event("hect", "Camilla reappears")),
      visit("world/craft", "craft", "Another House sword", "After the encounter with Sextus · PT251–255", "acts",
        "An unfamiliar metal craft without the expected bones contains Coronabeth and Judith. A Ninth rapier looks disturbingly familiar. The people Harrow questions have evidence of another departure from Canaan House."),
      visit("world/briefing", "station", "How to drive a Beast down", "Planning the attack · PT266–268", "acts",
        "The senior Lyctors dispute the depth at which to engage the Beast. They describe the stoma as a means of disposing of it. Harrow hears about the losses hidden behind apparently simple tactics.")),
    route("Gideon and Pyrrha under siege", "Gideon moves Harrow’s body. The descent at the end moves the whole station. Its passengers can look out at the struggle without leaving their own bodies.",
      visit("siege/wall", "passage", "Up from the floor", "Chapter 44 · Corridor · PT310–313", "acts",
        "Gideon pushes against a wall with Harrow’s hands and puts weight on her feet while a blade is still stuck through her. She feels the new calluses before confronting a Herald.", event("control", "Gideon takes control")),
      visit("siege/counter", "kitchen", "Tridentarius", "Gideon’s search · PT343–347", "acts",
        "After fighting through the Heralds Gideon finds Ianthe up on a counter. She gains access to the sunglasses again. They fit Harrow’s smaller face only after Gideon bends them behind the ears."),
      visit("siege/door", "sitting", "Close enough to hear", "Chapter 50 · Door of the sitting room · PT371–376", "acts",
        "Gideon takes up a position beside Ianthe. Through the doorway she can see the body of Cytherea while listening to the Emperor address Commander Wake. The corpse, the speaker and the eavesdropper have separate histories.", event("wake", "Wake’s account")),
      visit("siege/deep", "stoma", "A view through the plex", "Chapter 52 · Descent · PT394–399 and collected edition PT773", "station acts rescue pyrrha",
        "The station breaks apart. Pyrrha names the depth. Gideon sees Ianthe pull John free as he struggles with Augustine. The mark shows the danger at the mouth of the abyss. Gideon does not report passing through it.", event("stoma", "The River takes the station"))),
  ]);
  const book3 = volume(shared.n, [
    route("Paul and Nona", "The return to the Ninth. Paul takes the wheel first. At the Tower, the hands that remember how to steer are Nona’s.",
      visit("return/city", "city", "A new driver", "Convoy at the edge of the city · PT320–332", "return",
        "Camilla and Palamedes make their last preparations on the road. Pyrrha carries Nona into the enormous vehicle. The person who needs help starting it gives a name that belongs to neither of the old partners.", event("paul", "Paul takes a name")),
      visit("return/river", "truck", "A new pair of hands", "The crossing · PT337–340", "wheel return",
        "Nona taps Paul on the shoulder and spins the wheel. The movement feels familiar to her hands before she can explain it. As the truck changes direction the waters resolve around an immense stone tower.", event("steer", "At the wheel")),
      visit("return/ninth", "ninth", "Under the Ninth", "Arrival and descent · PT343–355", "return interview",
        "The windshield admits a different light. An open door lets in the cold and Nona hears Noodle. Recognition is harder than arrival. When addressed as Harrowhark she denies the name.",
        jump("Nona’s first answer", "item", "hands"), event("record", "The recorder starts"))),
    route("Nona and Noodle", "Nona learns how to look after others. She has to keep shoes on the dog’s feet in the heat. By evening it is Camilla who needs help.",
      visit("dog/home", "home", "After the interview", "Chapter 1 · Home · PT13–15", "interview return",
        "Nona waits for Camilla to stop recording before she gets dressed. Neighbours can hear footsteps through the floor. The household takes care over small sounds and over what Nona can tell people outside."),
      visit("dog/school", "school", "Two floors of offices", "The school arrangement · PT28–39", "return",
        "Nona’s place in the school behind the Building depends on an agreed account of her family. The morning walk with Camilla takes them past buildings changing as quickly as the rules of the neighbourhood."),
      visit("dog/stairs", "yard", "Shoes in the heat", "Noodle’s outing · PT43, 73–79", "return",
        "The route out by the side stairs brings Noodle onto rubble. Getting shoes onto his feet is only the start. He can use one foot to work a shoe off another. Nona has to check again before returning."),
      visit("dog/class", "school", "The back row", "A difficult lesson · PT79–80", "return",
        "Nona returns with Noodle and the water things, then struggles to keep up with the class. Sitting at the back with a dog makes an inconspicuous vantage point for watching who else watches the school."),
      visit("dog/shore", "shore", "A change in the water", "The evening swim · PT81–88", "return",
        "Salt water cheers Nona at once. Camilla normally stays out. Steam and a sudden change of bearing briefly suggest another person to Nona. On the way back the towel around Camilla is dark with blood.", event("swim", "At the beach"))),
    route("Hot Sauce gets to the broadcast", "The public screen supplies a name that the private interview lacked. Follow the two friends from their school to the crowd and back to the Building.",
      visit("news/plan", "school", "The announcement", "The Angel’s classroom · PT138–140, 150–153", "return",
        "First Hot Sauce knows of an impending broadcast. The children return with news of a screen in the square and a time. Nona has an opportunity to see it because nobody has collected her."),
      visit("news/note", "yard", "A message by dog", "Down the stairs · PT154–156", "return",
        "Hot Sauce follows Nona out with Noodle. A plan to leave a message on him gives them a way to explain their absence. One girl holds down the locking mechanism while the other pushes through."),
      visit("news/screen", "screens", "Red on the screen", "The public transmission · PT157–162", "return broadcast",
        "Even the display struggles with the intensity of the stranger’s hair. Nona recognizes a face from her dream. The announcement supplies the name Kiriona Gaia. The illusion of being seen in return soon passes.", event("screen", "The broadcast")),
      visit("news/garage", "home", "The Angel’s lift", "The drive through closed roads · PT164–167", "return",
        "The Angel reaches out from the passenger seat. The vehicle uses a road closed to ordinary traffic and gets past the gate into the garage. Nona is enormously relieved to see the Building again.")),
    route("Nona looks for the other body", "The mission to the barracks and the hunt for a way out of the city bring the household into contact with two princes and one of Nona’s school friends.",
      visit("other/brief", "base", "A demand for Harrow", "Blood of Eden meeting room · PT231–248", "return",
        "The demand for Harrowhark gives the negotiators a reason to keep Nona’s body intact. Their interests overlap only that far. At the base, reports and equipment pour through the room as the plan develops."),
      visit("other/duel", "barracks", "The first prince", "The audience and duel · PT254–271", "return",
        "Nona can see Crown and Pyrrha beside the prince from the screen. In the duel Camilla faces a swordsman’s body. The struggle Palamedes subsequently describes concerns Ianthe herself.", event("duel", "Two contests")),
      visit("other/below", "stairs", "The second prince", "Staircase and warded corridor · PT273–287", "return",
        "Pyrrha takes Nona down past rubbish and intricate patterns of blood. Nona kisses a cold, unresponsive mouth. The prince who can later answer Camilla accepts both Kiriona and Gideon.", event("prince", "What the prince answers to")),
      visit("other/door", "door", "An address without numbers", "Finding Honesty · PT293–297", "return",
        "Nona remembers a job Honesty did with the Convoy and goes to his unnumbered apartment. A friend’s knowledge of a street matters more to the adults now than the names they have been trying to recover."),
      visit("other/convoy", "convoy", "A roadside rendezvous", "The stopped vehicles · PT318–321", "return",
        "Pyrrha props Nona against a concrete barrier. The captured trucks are tall as houses. Palamedes is recognizable in the way the body of Ianthe Naberius holds its shoulders and head.")),
    route("Through the Tower to the Tomb", "The final approach changes scale from a convoy to a single gate, a dying marshal and the bones tucked inside a door.",
      visit("tomb/board", "convoy", "Inside the megatruck", "After the fire · PT326–332", "return",
        "Nona travels past a row of cubicles and up metal stairs in Pyrrha’s arms. The vehicle is large enough to live in. We Suffer clears the way by radio while Paul works the controls."),
      visit("tomb/water", "truck", "A false night sky", "The surface of the River · PT337–339", "return wheel",
        "The vehicle rides on top of grey water. What seems like sky overhead gives no reliable direction. Paul yields the task of steering to Nona as the distant point ahead takes shape."),
      visit("tomb/tower", "tower", "Stone above the water", "The turn · PT339–340", "return wheel",
        "As the truck turns through foam the Tower grows into a cylinder around which the water divides. Nona can recognize the way without first explaining how she learned it. The chart gives no altitude or distance."),
      visit("tomb/cold", "ninth", "The doors open", "The cold landing · PT343–347", "return",
        "A horn and electric light replace the open water. The party steps out into freezing darkness. The prince is startled to find signs of an enemy she associates with Antioch already here."),
      visit("tomb/lift", "gate", "Crux in the lift", "The barred gate · PT348–353", "return",
        "Paul unlatches the gate. The little metal box must accommodate the wounded marshal as well as his rescuers. Pyrrha and Aiglamene both use Nav’s old name within earshot of the prince."),
      visit("tomb/vault", "vault", "The last threshold", "Tomb and epilogue · PT362–369", "return alecto",
        "Crux presses his claim to die here. Amid the argument over the blood that opens the way, Nona comes apart. Anastasia’s bones remain at the threshold. Alecto wakes, remembers an obligation and leaves carrying the sleeping girl.", event("ice", "The broken sleep"))),
  ]);
  return {
    ...series, id: group, name: "Out from the Ninth", anchors, passages,
    sources: [...new Set([book1, book2, book3].flatMap(b => b.sources))],
    note: "Read the three long voyages from top to bottom. The shuttle and the truck cross the same River at different times. Nearby dots enlarge the rooms and approaches at each destination. Zoom for local corridors. The lines join successive scenes, with gaps for unknown passages. World sizes, separations and colours are schematic. Neither Harrow’s rebuilt Canaan House nor Nona’s remembered water supplies a physical landing.",
    geography: { chart: "stars", allEstimated: true, scale: { label: "Three voyages · local insets" }, core: anchors.sun,
      lanes, bodies: [body("sun", 31, "#f4bb51", "star"), body("first", 44, "#6197bf"),
        body("ninth", 48, "#967a9d"), body("city", 50, "#bf8453"), body("planet", 32, "#599c79")],
      arms: [
        [[18, 366], [292, 372], [496, 422], [716, 389], [1061, 376], [1380, 325]],
        [[37, 452], [312, 520], [570, 667], [838, 711], [1068, 694], [1378, 757]],
      ] },
    places: { settlements, titles: {
      "Dominicus": [482, 56, 0, 16, "region"],
      "Gideon and Harrow": [467, 248, 0, 20, "polity"],
      "Canaan House": [954, 55, 0, 20, "region"],
      "Mercy pilots": [586, 438, 0, 19, "region"],
      "The River": [287, 591, -23, 30, "nebula"],
      "Paul and Nona": [331, 708, 0, 20, "polity"],
    } },
    books: [book1, book2, book3],
  };
}

function publish(sheet) {
  const arg = process.argv[2];
  if (arg && path.basename(arg) !== sheet.id) return;
  const { dir, spec } = writeSheet(arg || path.resolve(__dirname, "../../data", sheet.id), sheet);
  if (sheet.anchors) {
    // The kit needs points to measure. Keep the common controls named in
    // the finished chart so moving a stop also moves its world and lanes.
    const keys = new Map(Object.entries(sheet.anchors).map(([k, xy]) => [xy, k]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors: sheet.anchors });
    const geo = sheet.geography;
    writeJSON(path.join(dir, "geography.json"), {
      note: sheet.note, sources: sheet.sources, ...geo, core: keys.get(geo.core),
      bodies: geo.bodies.map(b => ({ ...b, at: keys.get(b.at) })),
      lanes: geo.lanes.map(l => ({ ...l, points: l.points.map(p => keys.get(p) ?? p) })),
    });
    const settlements = Object.fromEntries(Object.entries(sheet.places.settlements)
      .map(([name, spot]) => [name, { ...spot, at: keys.get(spot.at) }]));
    writeJSON(path.join(dir, "places.json"), { ...sheet.places, settlements });
  }
  const { bytes, limit } = weigh(spec);
  assert.ok(bytes < limit, sheet.id);
  console.log(sheet.id, bytes, limit);
}
publish(voyages());

// Each row belongs to one telling. A memory enters when it is told.
const passages = [];
const evidence = {};
function claim(book, id, name, locator, source, note) {
  assert.ok(!evidence[id], id);
  evidence[id] = { id, name, books: [shared[book].title], locator, refs: refs(source), note };
}
function moment(book, id, track, name, date, locator, source, note, kind = "milestone", certainty = "canonical") {
  claim(book, id, name, locator, source, note);
  passages.push({ ...evidence[id], track, date: /^\d+$/.test(date) ? "Ch. " + date : date, kind, certainty, era: book, segment: book,
    major: true, t: passages.length + 0.5, readingOrder: passages.length + 1 });
}
moment("g", "wait", "body", "Gideon waits", "1", "Chapter 1 · From cell to balcony", "stairs",
  "Five flights down to her mother’s empty niche. Twenty-two up towards the landing field. Gideon reckons two hours to her shuttle on the climb and forty minutes left after First Bell.");
moment("g", "ortus", "name", "Ortus Nigenad", "3", "Chapter 3 · Drearburh assembly", "summons",
  "The Ninth has a cavalier when Harrow reads the invitation. Gideon sees Ortus beside his mother. His father served Harrow’s father in the same capacity.");
moment("g", "offer", "voice", "Harrow’s offer", "4", "Chapters 3–4 · Missing shuttle and offer · PT31", "offer gideon",
  "Harrow tells Gideon that Ortus and his mother took her shuttle. The loss of her escape gives Gideon a way out as Harrow’s cavalier.");
moment("g", "landing", "body", "Gideon arrives", "7", "Chapter 7 · The First House landing pad · PT51–57", "gideon roster",
  "Gideon keeps silent to hide her inexperience. The Third has two heirs and one cavalier. When the Seventh arrives Gideon hears a woman introduce herself as Dulcinea Septimus.");
moment("g", "trial", "power", "Shared sight", "PT138", "Return to Response · PT137–140", "gideon",
  "A contest with a bone construct becomes a test of divided perception. Gideon’s vision doubles at the decisive moment. The key she wins opens a room that explains what the pair just did.", "battle");
moment("g", "fifth", "name", "The Fifth", "PT144", "After the dinner · Beneath the hatch · PT144–149", "gideon",
  "The anniversary hosts are now the subjects of an inquiry. Harrow exhausts herself over the bodies. Teacher will come only a short distance down the ladder and doubts that the pair fell by accident.", "death");
moment("g", "tablets", "page", "Two tablets", "PT157", "Study behind the locked door · PT155–157", "gideon",
  "The faces in a photograph have been crossed out. What Harrow can read on two stone tablets is clearer. The theorem concerns the use one person can make of another living soul.", "discovery");
moment("g", "drain", "power", "Borrowed life", "PT173", "Entropy field · PT163–175", "gideon",
  "The apparent Dulcinea proposes cooperation. Bone alone will not survive the field. Gideon lends Harrow the energy to reach the key and comes close to dying before Harrow crosses back.");
moment("g", "fourth", "body", "Isaac’s stand", "PT215", "Below the hatch · PT211–221", "gideon",
  "Isaac throws himself against a new construct. Gideon escapes with Jeannemary, then loses her too. Both members of the Fourth end up in the mortuary alongside the Fifth.", "death");
moment("g", "head", "page", "The head", "29", "Chapters 29–30 · Harrow’s closet and the accusation · PT254–259", "gideon",
  "Finding Protesilaus’s head leads Gideon to suspect Harrow. Even a piece of the missing body leaves the sequence of death and dismemberment open.", "discovery");
moment("g", "death", "voice", "Dead on arrival", "30", "Chapter 30 · Seventh House sickroom · PT257–259", "seventh gideon",
  "Palamedes puts the death before landing. The apparent Dulcinea agrees and offers an accident as an explanation. Palamedes asks what the furnace contained if the party now has the head.", "revelation");
moment("g", "pool", "name", "The Ninth’s cost", "31", "Chapter 31 · Pool · PT265–273", "gideon",
  "Harrow says the spell holding Protesilaus together failed when she probed it. In the same pool she explains the price of her own birth. Gideon’s survival left her a link to an entire generation of lost children.", "revelation");
moment("g", "third", "power", "Ianthe’s answer", "34", "Chapter 34 · The last study · PT289–297", "gideon",
  "Ianthe announces that she has won. Her explanation of Lyctorhood gives a terrible meaning to the shared assignment of Naberius. The other heir of the Third survives his loss.");
moment("g", "letters", "page", "Fewer letters", "35", "Chapter 35 · Camilla’s account · PT301 and episode 20, 03:05–05:16", "letters gideon",
  "Camilla recalls twelve years of correspondence with Dulcinea. At first she takes the dwindling letters as a personal rejection. Gideon remembers how little the woman at Canaan seemed to know of Palamedes.");
moment("g", "mask", "name", "Cytherea", "35", "Chapter 35 · Confrontation with Palamedes · PT301–308", "gideon",
  "The woman Gideon met on the landing pad is Cytherea. She used Dulcinea’s name and moved the dead cavalier. The earlier letters still belong to Dulcinea.", "revelation");
moment("g", "sacrifice", "body", "The railings", "37", "Chapter 37 · The collapsing shelter · PT326–330 and collected edition PT343", "gideon rail finish",
  "Gideon falls on the spikes. Harrow can lift the two-handed sword only with difficulty until Gideon helps her steady it. Together they bring the point to Cytherea’s breastbone.", "death");
moment("g", "missing", "voice", "No trace", "Epilogue", "Epilogue · Hospital window · PT333–336", "gideon",
  "Asked where Camilla is, the Emperor can give Harrow no account of her after the battle. A search that failed to recover her body leaves open the possibility of meeting her again.");

moment("h", "saint", "page", "Ortus the First", "Roster", "Dramatis Personae · Saint of Duty", "saint",
  "The printed list pairs ORTUS the First with Pyrrha Dve, whose name is struck through. This is a Lyctor’s place in the Emperor’s circle.");
moment("h", "siege", "body", "At the wall", "Prologue", "Prologue · Aboard the Mithraeum · PT8–12", "acts",
  "Heralds cover the station. Harrow expects to wake in the domain of the dead. Instead, she is on her side in the corridor outside her quarters. The book will return to this position from another point of view.");
moment("h", "recast", "name", "The poet again", "Parados", "Parados · Fourteen months before · PT13–14", "acts",
  "The altered summons gives Ortus Nigenad the part Gideon took. His own doubts about carrying a sword make it harder to accept this as a simple replay of the departure.", "divergence", "disputed");
moment("h", "blade", "power", "An inert sword", "1", "Chapter 1 · Erebos hospital · PT19–22", "acts",
  "The hilt burns Harrow’s hands. She cannot sustain the effort of lifting the weapon on the bed. Its weight is an early sign that the expected transfer of a cavalier’s skills has gone wrong.");
moment("h", "orders", "page", "Harrow writes", "PT44", "The instructions · PT44–45", "acts",
  "Ianthe delivers a set of directions. Harrow recognizes both the name they address and the handwriting that put it there. Her earlier self has left orders for a reader who has lost the reasons for them.");
moment("h", "dive", "voice", "John’s warning", "6–7", "Chapters 6–7 · Shuttle · PT70–81", "shuttle acts",
  "Mercymorn takes the pilot’s chair. John warns that the projection of the shuttle is unstable. Physical travel in the River requires the living to keep their minds and bodies together.");
moment("h", "false", "page", "Two grey bodies", "PT156", "Reconstructed mortuary · PT155–157", "acts",
  "Harrow sees the Sixth laid out on steel slabs in the mortuary. The faces have been destroyed. The assignment of names to the bodies rests on clothing and a rapier in a reconstruction already at odds with the first book.", "divergence", "disputed");
moment("h", "broth", "power", "Marrow soup", "PT184", "Mithraeum · The communal meal · PT181–184", "acts",
  "Harrow has an answer to the Saint of Duty’s resistance to her magic. The marrow is so thinly dispersed in the soup that he takes it inside his own body before she can use it against him.", "battle");
moment("h", "arm", "body", "A new arm", "PT193", "Ianthe tries the rapier · PT192–194", "acts",
  "Harrow cuts away the arm that has failed Ianthe and constructs another from bone. Ianthe makes a fist and swings her rapier. Her hand can do what Harrow still cannot do reliably with her own sword.");
moment("h", "hect", "name", "Camilla lives", "PT240", "On the green planet · PT236–249", "acts",
  "Camilla Hect can put away her knives and address Harrow in person. The same courtesy cannot bring Palamedes into an ordinary conversation. Harrow must seek him in a room in the River.", "discovery");
moment("h", "wallpaper", "page", "A sequel", "PT246", "Sextus’s refuge in the River · PT244–249", "acts",
  "Palamedes has a pencil and some wallpaper to write on. Beyond his room the blankness is solid. Harrow warns him that a mind cannot survive there indefinitely without a secure attachment.");
moment("h", "surgery", "body", "The operation", "PT288", "Retrospect · Ianthe’s tools · PT288–290", "acts",
  "The narrative returns to the operation. Ianthe surveys the tools and later repairs the visible traces of work on Harrow’s head. Her cooperation explains how Harrow could arrange for gaps in her own memory.", "revelation");
moment("h", "nova", "power", "The challenge", "40", "Chapter 40 · Harrow Nova · PT294–295", "acts",
  "A world in which Harrow Nova can aspire to the sword leaves Ortus defending his appointment. He doubts her parents would accept a replacement even if she could beat him.", "divergence");
moment("h", "ball", "name", "The ball", "41", "Chapter 41 · The reception · PT299", "acts",
  "A gown, a tiara and a gathering of House representatives offer another way to meet. Magnus is more interested in the party food. The challenge has vanished with its assumptions about rank.", "divergence");
moment("h", "coffee", "body", "A stranger", "42", "Chapter 42 · Coffee counter · PT302", "coffee acts",
  "Harrow’s fingers brush the server’s as she takes the cup. Abigail interrupts the encounter. Resemblance to Gideon cannot establish who would have stood behind this counter outside the reconstruction.", "divergence", "disputed");
moment("h", "voice", "voice", "A voice returns", "43", "Chapter 43 · Reconstructed Canaan · PT304–309", "acts",
  "The nickname Griddle breaks through. Harrow can remember Gideon again. The voice that has addressed Harrow as you becomes recognizable before it actually gets her to her feet.", "discovery");
moment("h", "control", "body", "Gideon acts", "44", "Chapter 44 · Mithraeum hallway · PT310–313", "acts",
  "Gideon Nav presses Harrow’s hands against the floor and gets her trembling legs under her. She fights a Herald with Harrow’s body and feels how little protection the new calluses afford.", "revelation");
moment("h", "initials", "page", "Gideon the First", "45", "Chapter 45 · Reopened laboratory · PT317–323 and collected edition PT698", "saint acts initials adjustment",
  "Harrow can now read P as Pyrrha Dve. The same alteration that removed Gideon Nav’s name has caught another Gideon. The Saint of Duty appears as ORTUS in the roster. The poet Nigenad keeps his own name.", "revelation");
moment("h", "poem", "power", "The manuscript", "49", "Chapter 49 · The Sleeper and Nonius · PT354–363", "acts verse",
  "Ortus Nigenad recites his poem. The manuscript gives Abigail her only link to the ghost of Matthias Nonius. Once summoned, the cavalier can make the fight conform to the rules of the poem.", "discovery");
moment("h", "wake", "voice", "Wake testifies", "50", "Chapter 50 · Sitting room · PT371–379", "acts",
  "John addresses Commander Wake through Cytherea’s corpse. Wake accounts for nineteen years in bones and a blade. She also claims the pregnancy that was supposed to supply a means of opening the Tomb.", "revelation");
moment("h", "eyes", "name", "Alecto’s eyes", "PT385", "The accusation against John · PT382–387", "acts",
  "The child’s eyes connect Gideon to John. Mercymorn argues that Alecto had John’s eyes and he had hers. Their exchange undermines the explanation he let the Lyctors accept for killing their cavaliers.", "revelation");
moment("h", "reform", "power", "John returns", "PT391", "The Emperor’s murder and return · PT387–393", "acts",
  "Mercymorn reduces the Emperor to mist. The conspirators have begun to reckon with the consequences for the Houses when skin and eyes form again. John returns in time to acknowledge Gideon as his daughter.", "revelation");
moment("h", "stoma", "body", "Pyrrha speaks", "52", "Chapter 52 · Descent of the Mithraeum · PT394–399 and collected edition PT773", "acts station pyrrha rescue",
  "The sunglasses come off. The voice that identifies the station’s depth belongs to Pyrrha in the body of the Saint of Duty. The current drags the station toward the stoma where Ianthe tears John free of the tongues.", "discovery");
moment("h", "sleep", "power", "The empty ice", "53", "Chapter 53 · The collapsing refuge · PT401–403", "acts",
  "A memory of the pool gives way to freezing water. Harrow finds the sword and a magazine in the Tomb, then lies down herself. The chapter leaves the difference between sleep and death unresolved.", "divergence", "disputed");
moment("h", "test", "voice", "Who am I?", "Epilogue", "Epilogue · Six months later · PT404–405", "acts",
  "In a hot city, a girl tries arranging bones behind closed curtains. When she asks Camilla if they have established her identity, Camilla’s answer keeps the question open.");

moment("n", "record", "page", "Camilla starts", "1", "Chapter 1 · First line", "interview",
  "Camilla presses the recorder button. Nona lies still at home and describes water and a painted face.");
moment("n", "hands", "voice", "Her hands", "1", "Chapter 1 · First answers", "interview",
  "Nona first gives the hands around her in the water to the woman with the painted face.");
moment("n", "own", "body", "Her own?", "1", "Chapter 1 · Camilla repeats the question", "interview",
  "Nona allows that the hands could be her own. Both possibilities remain audible on the recording.", "divergence", "disputed");
moment("n", "paper", "page", "The pencil", "1", "Chapter 1 · Question about the writing", "interview",
  "The pencil scratches as Camilla asks about the face. Nona imagines what Camilla looks like writing. We hear the pencil without reading a word of this page.");
moment("n", "arms", "voice", "Her arms", "1", "Chapter 1 · The embrace", "interview",
  "Nona is emphatic about the woman’s arms tightening around her. The earlier answer concerned hands.");
moment("n", "click", "page", "Camilla stops", "1", "Chapter 1 · End of interview", "interview",
  "The final clack releases Nona from lying still. She starts dressing while Camilla continues to write.");
moment("n", "message", "voice", "For Palamedes", "1", "Chapter 1 · After dressing", "interview",
  "Nona dictates a message to Palamedes after the recording has ended.");
moment("n", "swim", "power", "Salt and steam", "PT86", "At the beach · PT81–88", "return",
  "Steam rises from the water. For a moment Nona reaches toward someone she cannot describe as just Camilla or Palamedes. The toll on Camilla becomes visible in the blood soaking the towel.");
moment("n", "screen", "name", "Kiriona Gaia", "PT161", "Square · Broadcast of the Tower Princes · PT158–162", "return broadcast",
  "Nona recognizes a face from the dream before the announcement supplies the name Kiriona Gaia. For a moment she imagines the redhead can see her through the screen. The picture gives no answer about the hands.", "discovery");
moment("n", "shared", "body", "Who makes room?", "PT221", "Palamedes explains the danger · PT221–222", "return",
  "Palamedes describes a risk of displacing Camilla in her own body. The question of whether one person can be two gains a practical urgency when he identifies the redhead as the other body.");
moment("n", "duel", "power", "Two duels", "PT271", "Barracks · The two contests · PT267–271", "return",
  "Camilla faces the prince with a blade. Palamedes reports a different victory over Ianthe in the River. His posture in the body of Ianthe Naberius will later be enough for Nona to recognize him.", "battle");
moment("n", "prince", "voice", "Call me Gideon", "PT286", "After the kiss · PT278–287", "return",
  "A kiss on an unresponsive mouth precedes a conversation with the corpse prince. Kiriona tells Camilla that Gideon will do as a name. She makes no claim to have returned to ordinary life.", "revelation");
moment("n", "salt", "name", "A voice for Varun", "PT303", "Judith, Nona and the Tower · PT118, 126–129, 248, 261, 303–304", "return",
  "Under the light of Varun the Captain’s mouth issues a warning about a tower. Nona has been able to reproduce her scream. She can repeat sounds even when she cannot account for their meaning.", "discovery", "inferred");
moment("n", "earth", "page", "John’s account", "PT315", "John interlude · Catastrophe and creation · PT307–316", "return",
  "John describes the nuclear exchanges and what he took from the dying world. To give what he could not contain a body, he drew on the memory of a doll he loved as a child. The account is his.", "apocalypse");
moment("n", "paul", "power", "Paul", "PT326", "Road beside the Convoy · PT323–332", "return",
  "Camilla and Palamedes choose union. After the fire Nona sees one whole figure. The person who climbs into the vehicle accepts neither an elaborate title nor either former name. They are Paul.", "birth");
moment("n", "steer", "body", "Nona steers", "PT339", "The megatruck in the River · PT337–340", "return wheel",
  "Paul has started the journey. Nona reaches out, turns the wheel and finds a path by the Tower. A competence she cannot explain resides in her hands.", "discovery");
moment("n", "crux", "voice", "Crux insists", "PT355", "The Ninth · Lift and descent · PT348–355, 365", "return",
  "The wounded marshal calls Nona Harrowhark. She corrects him. He has heard this objection before and wants to know who is here this time. He will press his own claim to die at the door.");
moment("n", "ice", "name", "Alecto wakes", "PT368", "Tomb and epilogue · PT362–368", "return",
  "Nona comes apart as the party fights over the Tomb. Beyond the bones of Anastasia the book changes its voice. Alecto wakes, recognizes the unbroken line and recalls an obligation to it.", "revelation");
moment("n", "iron", "body", "The iron sword", "Epilogue", "Epilogue · The last encounter · PT369", "return alecto",
  "With the sleeping girl in her arms Alecto drives her sword through John’s heart. He wakes. The ending leaves the consequences of that blow beyond the account.", "battle");

function pair(id, from, to, name, note) {
  const a = evidence[from], b = evidence[to];
  return { id, from, to, name, note, books: [...new Set([...a.books, ...b.books])],
    locator: [...new Set([a.locator, b.locator])].join(" · "), refs: [...new Set([...a.refs, ...b.refs])] };
}

function chronicle() {
  const segments = Object.keys(shared).map((id, i) => {
    const row = passages.filter(p => p.era === id);
    return { id, mode: "linear", t0: row[0].t - 0.5, t1: row.at(-1).t + 0.5, weight: row.length, breakAfter: i < 2 };
  });
  function tie(from, to, kind, label, note) {
    const { refs, books, locator } = pair(null, from, to, label, note);
    return { from, to, kind, label, shortLabel: label, locator, refs, note, books, certainty: "inferred" };
  }
  const links = [
    tie("offer", "landing", "causal", "A new post", "Harrow’s offer makes Gideon’s journey possible."),
    tie("trial", "tablets", "causal", "A key", "The trial opens a study where the pair can read what they have just done."),
    tie("head", "death", "causal", "An earlier death", "The discovery prompts an accusation. The sickroom exchange puts death before the landing."),
    tie("letters", "mask", "foreshadow", "A discrepancy", "The impostor’s account of her acquaintance with Palamedes makes little sense after Camilla’s evidence."),
    tie("voice", "control", "foreshadow", "A change of hands", "The voice belongs to Gideon Nav. The next chapter gives her control of Harrow’s body."),
    tie("hands", "own", "divergence", "Second thought", "Nona’s answer changes as Camilla questions her."),
    tie("record", "click", "convergence", "On tape", "The recorder brackets the exchange. Camilla’s writing continues afterwards."),
    tie("paul", "steer", "causal", "A handover", "The union gives the travellers a driver for the crossing. At the Tower Nona takes over the wheel."),
    tie("ice", "iron", "causal", "Awake", "Once free of the Tomb, Alecto can carry the girl to John and strike him."),
  ];
  const basis = "Read each book from left to right. A memory enters when someone tells it. The twelve years of letters appear at Camilla’s disclosure and the operation on Harrow appears long after its effects.";
  const uncertainty = "Steps count selected passages. PT numbers locate scenes in the Tor ebooks. The River alternatives have no common clock with the Mithraeum. Nona’s revisions fit between two clicks.";
  const travel = "Each book has two paths. Read the offices against the trials, the altered memories against the physical siege, then the recording against the return through the River.";
  const cuts = [];
  // A visit follows the question particular to its route. The common event
  // retains the scene account, edition locator and testimony for every reader.
  function thread(id, name, note, steps) {
    const visits = steps.map(([key, note, cut], i) => {
      const e = evidence[key];
      if (cut) cuts.push({ from: evidence[steps[i - 1][0]].name, to: e.name, directed: true, break: cut });
      return { id: id + "/" + key, place: e.name, label: e.name, note, locator: e.locator, refs: e.refs, links: [] };
    });
    return { name, note, stops: visits.map(v => v.place), visits, refs: [...new Set(visits.flatMap(v => v.refs))] };
  }
  const journeys = [
    volume(shared.g, [
      thread("roster", "The two replacements", "Read the Ninth’s change of office alongside the Seventh’s change of identity. The final interview records people who cannot be located.", [
        ["wait", "A shuttle, a ticket out and one indispensable condition. Gideon must still be free to board when it lands."],
        ["ortus", "The invitation assumes a living pair. At the assembly there is no reason to count Gideon among the candidates.", "The summons interrupts Gideon’s plans."],
        ["offer", "Ortus’s flight with his mother creates both the need for a cavalier and the means of recruiting one."],
        ["landing", "Separate the outsider learning a new office from the woman already answering to the wrong name.", "Training intervenes before the voyage to the First."],
        ["head", "What looked like a silent, attentive man on the landing pad can now be carried into a sickroom.", "The search changes course when Gideon looks in the closet."],
        ["death", "The timing can be settled even while the explanation remains a story offered by an interested party."],
        ["pool", "Harrow can account for detaching the head without admitting to the murder Gideon feared."],
        ["letters", "Camilla can compare years of contact with an abrupt change in conduct. Gideon has known only the visitor.", "Camilla’s recollection goes back many years before Canaan."],
        ["mask", "The missing correspondent and the woman who accepted Gideon’s help must be entered separately."],
        ["missing", "Keep Camilla among the missing. A failure to find someone is poor proof of a death.", "After the battle Harrow questions the man directing the search."],
      ]),
      thread("keys", "What the keys buy", "Trace the escalating demands made on a cavalier. The two heirs of the Third and the last pair of the Ninth give different answers.", [
        ["trial", "The reward requires a shared act of perception. The mechanism only works with the partners in different rooms."],
        ["fifth", "The deaths interrupt the study of the tests. Even necromancers working together struggle to make the victims speak."],
        ["tablets", "Access to a laboratory matters because the written explanation can be used in another experiment."],
        ["drain", "Gideon can be a source of energy as well as a set of eyes. Ask who decides how much of her life Harrow may spend."],
        ["fourth", "Opening the facility is easier than defending the people who enter it. The same key shuts the hatch over Isaac.", "The search for a man replaces the hunt for keys."],
        ["third", "Access to the last study permits a new kind of union. One sister has taken the cavalier who served both.", "The survivors find Ianthe ahead of them."],
        ["sacrifice", "Gideon takes the decision out of Harrow’s hands. The hand that guides the sword is the last intervention of the dying partner.", "The scene shifts from Ianthe’s explanation to the failing shelter."],
      ]),
    ]),
    volume(shared.h, [
      thread("voice", "A voice takes hold", "Start with the printed roster. Follow the erased name through three failed reconstructions to the return of a speaker and a second reading of the roster.", [
        ["saint", "The crossed-out cavalier belongs to a saint’s entry. Her service cannot be assigned to a House from the printed ordinal."],
        ["recast", "Test this Ortus against the first book’s invitation. Here the poet can explain his own reluctance.", "The Parados reaches back fourteen months."],
        ["orders", "The instructions speak across a gap in the writer’s memory. Their recipient can recognize the hand without recalling the decisions.", "Return to the Erebos after the reconstructed invitation."],
        ["surgery", "Ianthe’s part in making the gap emerges after the orders have already begun to govern Harrow’s life.", "The earlier operation enters the story in retrospect."],
        ["nova", "Changing who is fit to serve as cavalier still leaves Ortus in the way.", "The challenge replaces the history the operation tried to preserve."],
        ["ball", "The question of who will be chosen for service becomes one of who might be chosen at a reception.", "The court gathering takes the place of the challenge."],
        ["coffee", "Their fingers touch as the cup changes hands. The scene breaks off before the server can be identified securely.", "The reception gives way to a Cohort coffee queue."],
        ["voice", "A nickname is enough to bring back the person missing from the earlier retellings.", "The reconstruction collapses back into Canaan House."],
        ["control", "The change to first person is also a physical event. Gideon gets Harrow to stand.", "Chapter 44 cuts from the River to the Mithraeum."],
        ["initials", "A second person with the same first name helps explain why the error spread to the saint list.", "Chapter 45 returns to Harrow in the laboratory."],
        ["poem", "The poet gets a task entirely his own. He supplies an instrument that no recovered name by itself could replace.", "Ortus’s verse takes effect during the fight with the Sleeper."],
        ["sleep", "The pool and the ice touch in Harrow’s experience. They remain different settings in the narrative.", "The refuge is collapsing as Harrow makes a choice."],
      ]),
      thread("survive", "The people who remain", "Follow the casualties the books have trouble counting. Camilla can be present without her necromancer’s body. Wake and Pyrrha can speak through the dead.", [
        ["siege", "The prologue presents the crisis before identifying the speaker or explaining how Harrow reached the station."],
        ["blade", "The weapon has arrived with its owner’s survivor. The capacity to fight with it appears to be missing.", "A hospital scene nine months earlier interrupts the siege."],
        ["dive", "John describes the special danger of taking a living body into the River. The warning will apply to a much larger vessel."],
        ["false", "The mortuary offers a tidy end to the search for the missing Sixth. The faceless bodies make that conclusion dangerous.", "Canaan reappears in a version of the past."],
        ["broth", "A man Harrow cannot safely approach brings her weapon to his own mouth.", "Harrow is now under attack inside the refuge."],
        ["arm", "The survivor of the Third can fight again because Harrow has furnished her with a new sword arm."],
        ["hect", "Camilla’s appearance answers a question Harrow asked the Emperor at the end of the previous book.", "Leave the Mithraeum for the threatened planet."],
        ["wallpaper", "Palamedes has survived too, under different conditions. The writing material will last only as long as the room itself.", "The conversation with Sextus requires entry into the River."],
        ["wake", "The voice speaks with a dead woman’s mouth. Wake’s account connects that body to a child left on the Ninth.", "The siege brings the survivors back to John’s door."],
        ["eyes", "The discussion of inherited colour turns into a charge that the Emperor knew how to spare the cavaliers."],
        ["reform", "It takes more than the destruction of his body to kill the man who let the Lyctors sacrifice their partners."],
        ["stoma", "One of the people thought sacrificed can still speak and act. The station becomes a second vehicle in the River."],
        ["test", "Camilla is alive to answer the question. Her inability to name the questioner carries over into the next book.", "The epilogue jumps six months to a hot city."],
      ]),
    ]),
    volume(shared.n, [
      thread("tape", "Between clicks", "Separate the words available to a listener from the page only Camilla can read. The broadcast later supplies a publicly announced identity.", [
        ["record", "The sound of a button establishes the beginning of the record independently of what Nona remembers."],
        ["hands", "Nona assigns the touch to the woman whose painted face she can picture."],
        ["own", "A different point of view becomes possible without erasing the first answer."],
        ["paper", "A second record exists beside the audible one. Nona has to ask what is being written."],
        ["arms", "The embrace feels certain to Nona. Her answer now refers specifically to arms."],
        ["click", "The change in posture follows an audible stop. Camilla can go on making notes."],
        ["message", "Palamedes is the intended recipient of words spoken beyond the recorded interview."],
        ["screen", "The face is familiar before the title is announced. Recognition of a face does not decide who experienced the embrace.", "Nona sees the broadcast after leaving school with Hot Sauce."],
      ]),
      thread("return", "From the beach to the ice", "Follow the people who can act in one another’s bodies. The turn by the Tower and the last intervention by Alecto involve the use of quite different hands.", [
        ["swim", "A fleeting change in Camilla frightens Nona. The body that comes back from the beach needs care."],
        ["shared", "Palamedes can describe the risk because he has had to share the same space for months.", "The discussion comes after the Tower Princes’ broadcast."],
        ["duel", "A shift in the occupant of the prince’s body makes an outward victory with a sword insufficient."],
        ["prince", "Kiriona’s willingness to use another name establishes what Camilla may call her. Her condition is a separate question."],
        ["salt", "Judith provides a mouth for a warning Nona can answer. The reference to a tower precedes the sight of one.", "The rescue party encounters the voice again on the road."],
        ["earth", "In John’s account the problem of fitting a being into a body reaches back to the end of the world.", "John’s account interrupts the journey to the Convoy."],
        ["paul", "The new person remembers enough of the old partners to explain their preparations to Pyrrha.", "Back at the roadside, Camilla and Palamedes put their plan into effect."],
        ["steer", "The change at the wheel makes something clear that the recorded answers could not. Nona can act on knowledge she cannot put into words."],
        ["crux", "The difference between a recognized face and the person answering becomes urgent again at the Ninth.", "A gate opens onto the descent through Drearburh."],
        ["ice", "The shift in narrative voice comes with the end of the long sleep. The promise to Anastasia has outlasted her body."],
        ["iron", "The blade enters John’s heart and he wakes. The attack ends the volume with the Emperor still capable of a reply."],
      ]),
    ]),
  ];
  return {
    ...series, id: group + "-timeline", name: "When the name returns", sources, note: basis + " " + uncertainty,
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Order of disclosure", cartouche: [289, 38],
      chronology: { basis, uncertainty, travel, refs: refs("letters seventh acts interview return") },
      tracks: [
        { id: "name", label: "Names", sublabel: "Who fits?", tint: "#644278" },
        { id: "voice", label: "Voices", sublabel: "Who speaks?", tint: "#936724" },
        { id: "body", label: "Bodies", sublabel: "Who acts?", tint: "#a1322b" },
        { id: "page", label: "Records", sublabel: "What survives?", tint: "#136360" },
        { id: "power", label: "Power", sublabel: "At what cost?", tint: "#455f93" },
      ],
      eras: segments.map(({ id, t0, t1 }) => ({ id, t0, t1, segment: id, label: shared[id].title })),
      scale: { unit: "passage", xLeft: 164, xRight: 1350, breakGap: 26, segments },
      axis: { ticks: segments.map(({ id, t0, t1 }, i) => ({ segment: id, t: (t0 + t1) / 2,
        label: ["Summons to rescue", "Roster to the city", "Recorder to sword"][i], major: true })) },
      events: passages, links,
      annotations: [
        { at: [535, 20], width: 370, title: "Passages in reading order", text: "PT numbers locate scenes in the Tor ebooks." },
        { at: [980, 20], width: 370, title: "A gap between books", text: "The steps count disclosures, regardless of elapsed time." },
      ],
    },
    passages: cuts, books: journeys,
  };
}
publish(chronicle());

function voices() {
  const { group, shape, line, smooth, place, round, arc } = require("../kit/shapes");
  const spec = [];
  const mark = (mark, fields) => spec.push({ mark, ...fields });
  const title = (x, y, text, size = 18, style = "heading", tint = "ink") =>
    mark("text", { at: [x, y], text, size, style, tint });
  const rule = (points, tint = "ink", weight = 1) => mark("rule", { points, tint, weight });
  const card = (id, box, title, text, tint, size = 23, more = {}) =>
    mark("card", { ...evidence[id], box, title, text, tint, size, ...more });
  const join = (from, to, name, note, more = {}) =>
    mark("link", { ...pair(from + "-" + to, from, to, name, note), weight: 2, arrow: "end", ...more });

  // Beside the changed Ninth and concealed Seventh, two heirs share one office.
  claim("g", "ianthe", "Ianthe Tridentarius", "Dramatis Personae · PT4–5 and handout, p. 1", "gideon roster",
    "Ianthe and Coronabeth each have a claim on the services of Naberius Tern.");
  claim("g", "corona", "Coronabeth Tridentarius", "Dramatis Personae · PT4–5 and handout, p. 1", "gideon roster",
    "The Third lists Coronabeth beside her sister. The pair have one cavalier between them.");
  claim("g", "tern", "Naberius Tern", "Third House · PT4–5, 54, 74", "roster gideon",
    "Both sisters arrive with Naberius. The Third sends three people with one cavalier between the two heirs.");
  title(521, 81, "Gideon", 32, "title");
  title(521, 121, "Third", 18, "heading", "gold");
  card("ianthe", [636, 43, 161, 44], "Ianthe", undefined, "gold", 22);
  card("corona", [636, 110, 161, 44], "Coronabeth", undefined, "gold", 22);
  card("tern", [922, 64, 203, 68], "Naberius Tern", "One cavalier", "gold", 24);
  for (const id of ["ianthe", "corona"])
    join(id, "tern", id === "ianthe" ? "Ianthe’s cavalier" : "Coronabeth’s cavalier", "The Third assigns Naberius Tern to both heirs.",
      { arrow: "none", tint: "gold", bend: "elbow", via: [[854, id === "ianthe" ? 65 : 132]] });
  title(1242, 91, "Two heirs", 24, "label");
  title(1242, 122, "One post", 20, "caption");
  rule([[433, 178], [1350, 178]], "gold");

  title(119, 235, "Ninth", 20, "heading", "red");
  card("ortus", [213, 198, 238, 65], "Ortus Nigenad", "3 · At the summons", "ink", 25);
  card("offer", [613, 194, 238, 73], "Gideon Nav", "4 · Harrow offers the post", "red", 30, { weight: 2.6,
    locator: "Chapters 1, 3–4 · Waiting for a shuttle and Harrow’s offer", refs: refs("stairs offer gideon") });
  card("landing", [1010, 198, 257, 65], "A vow of silence", "7 · She arrives as herself", "ink", 24);
  join("ortus", "offer", "A vacant post", "Ortus takes the shuttle Gideon meant to use. Harrow offers her the vacant post.",
    { tint: "red", weight: 4, label: "Ortus flees", side: "above", size: 17 });
  join("offer", "landing", "Gideon takes the post", "Training and a vow of silence cover Gideon’s inexperience.",
    { tint: "red", label: "After training", side: "above", size: 17 });

  title(119, 343, "Seventh", 20, "heading", "teal");
  card("head", [213, 303, 165, 66], "Protesilaus", "29 · In the closet", "ink", 22);
  card("death", [444, 303, 192, 66], "Already dead", "30 · Palamedes", "teal", 22);
  join("head", "death", "A body at Canaan", "Palamedes dates the death before arrival. The woman who called herself Dulcinea supplies the accident story.",
    { tint: "teal" });
  rule([[673, 292], [673, 380]], "teal");
  card("letters", [706, 303, 213, 66], "Dulcinea’s letters", "35 · Twelve years", "teal", 22, { shape: "page" });
  card("mask", [1137, 299, 206, 74], "“Dulcinea”", "35 · Who landed?", "teal", 28, { name: "The impostor", line: "dashed", weight: 2.4 });
  join("letters", "mask", "The second bearer", "Camilla first suspects rejection. The woman who came to Canaan House turns out to be Cytherea.",
    { label: "Cytherea", tint: "teal", size: 24, line: "dashed", onFocus: "mask" });

  // The three branches converge in reading order, with no travel between them.
  rule([[48, 398], [1350, 398]], "red", 1.6);
  title(124, 495, "Harrow", 32, "title");
  title(124, 535, "River", 18, "heading", "violet");
  card("recast", [39, 555, 170, 55], "Ortus again?", "Altered summons", undefined, 20, { shape: "plain" });
  for (const [i, id, label, text] of [
    [0, "nova", "40 · Challenge", "Harrow Nova"],
    [1, "ball", "41 · Ball", "Another encounter"],
    [2, "coffee", "42 · Coffee", "A stranger’s face"],
  ]) {
    card(id, [240, 418 + i * 83, 178, 61], label, text, "violet", 21, { shape: "round", line: "dashed" });
    join(id, "voice", ["After the challenge", "After the ball", "After the counter"][i], "This version breaks off. Only in chapter 43 does Harrow speak Gideon’s name.",
      { tint: "violet", line: "dashed", weight: 1.7 });
  }
  card("voice", [498, 495, 163, 73], "43 · Voice", "Harrow remembers", "violet", 25);
  title(873, 443, "Mithraeum", 19, "heading", "red");

  // A palm stands for the first action in chapter 44, not for a scene
  // in the River. The hand and its engraved creases move as one emblem.
  const outline = [[-19, 56], [-23, 37], [-39, 11], [-52, -11], [-46, -17], [-35, -10], [-25, 2],
    [-27, -43], [-22, -49], [-17, -46], [-12, -11], [-11, -56], [-5, -63], [1, -59], [3, -12],
    [9, -48], [15, -52], [20, -47], [18, -5], [26, -31], [32, -34], [36, -30], [33, 4],
    [29, 24], [21, 39], [20, 56]];
  const palm = place(group(shape([...smooth(outline, 4), outline[0]]),
    line(smooth([[-24, 1], [-11, 12], [-5, 32]], 4), 1.8),
    line(smooth([[-10, 10], [9, 7], [23, 0]], 4), 1.8),
    line([[-16, 45], [16, 45]], 2.2)), 769, 533);
  const rounded = points => points.map(p => p.map(round));
  evidence.hand = { ...evidence.control, id: "hand", name: "Harrow’s hand" };
  mark("shape", { ...evidence.hand, points: rounded(palm.structures[0].points),
    fill: "red", tint: "red", weight: 2.8 });
  for (const l of palm.lines) rule(rounded(l.points), "red", l.weight);
  for (const start of [26, 206]) rule(rounded(arc(763, 532, 73, 73, start, start + 128, 28)), "red", 1.5);
  card("control", [867, 485, 191, 94], "44 · Nav acts", "In Harrow’s body", "red", 29, { weight: 3.5 });
  join("voice", "hand", "From voice to hand", "The new chapter cuts to Gideon Nav awake in Harrow’s body.",
    { tint: "red", weight: 4 });
  join("hand", "control", "Gideon fights", "Gideon gets Harrow to her feet and fights a Herald with the two-handed sword.",
    { tint: "red", weight: 4 });
  title(890, 631, "Gideon Nav fights a Herald", 21, "caption", "red");

  rule([[1090, 418], [1090, 645]], "violet");
  card("saint", [1120, 416, 224, 50], "Ortus the First", "In the printed list", undefined, 22, { shape: "plain" });
  card("initials", [1120, 498, 224, 65], "Gideon the First", "45 · The Lyctor’s initials", "ink", 22);
  join("saint", "initials", "Reading the note", "The hidden name belongs to the Lyctor paired with Pyrrha Dve.");
  card("poem", [1120, 585, 224, 61], "Ortus Nigenad", "49 · His verse calls Nonius", "gold", 22, { shape: "page" });

  // A bounded recording juxtaposed with an audible, unread page.
  rule([[48, 666], [1350, 666]], "teal", 1.6);
  title(120, 755, "Nona", 32, "title");
  title(120, 795, "At home", 17, "heading", "teal");
  title(120, 833, "Chapter 1", 20, "caption");
  rule([[253, 730], [253, 707], [1020, 707], [1020, 730]], "teal", 2);
  title(636, 739, "Camilla records the dream", 17, "heading", "teal");
  for (const [id, x, label] of [["record", 253, "Start"], ["click", 1020, "Stop"]])
    mark("dot", { ...evidence[id], at: [x, 800], r: 12, shape: id === "record" ? "circle" : "square",
      tint: "teal", label, side: "below", size: 20 });
  card("hands", [324, 769, 173, 62], "Her hands", "The woman’s", "teal", 24);
  card("own", [550, 769, 173, 62], "My hands?", "A second thought", "teal", 24, { line: "dashed" });
  card("arms", [776, 769, 173, 62], "Her arms", "Nona is sure", "teal", 24, { weight: 2.7 });
  join("record", "hands", "The first answer", "Nona tells Camilla about the painted woman in the water.", { tint: "teal" });
  join("hands", "own", "Nona hesitates", "Camilla’s question prompts another possibility for the hands.", { tint: "teal", line: "dashed" });
  join("own", "arms", "The embrace", "After asking about the pencil, Nona insists that the arms belong to the woman.", { tint: "teal" });
  join("arms", "click", "End of the account", "The dream fades before Camilla stops the recorder.", { tint: "teal" });
  card("paper", [519, 862, 235, 60], "Camilla writes", "We cannot read the page", "gold", 21, { shape: "page" });
  join("own", "paper", "The pencil scratches", "The sound of the pencil follows the revision about the hands.",
    { tint: "gold", arrow: "none", weight: 1.5 });
  rule([[1090, 691], [1090, 911]], "teal");
  title(1230, 724, "After the click", 16, "heading");
  card("message", [1115, 757, 229, 64], "For Palamedes", "Nona dictates", "ink", 22, { shape: "page" });
  card("screen", [1115, 851, 229, 61], "The broadcast", "PT161 · A familiar face", undefined, 22, { shape: "plain" });
  // Only citations attached to a mark belong on this close reading.
  const used = [...new Set(spec.flatMap(m => m.refs || []))].sort((a, b) => a - b);
  const boardSources = used.map(i => sources[i]);
  for (const m of spec) if (m.refs) m.refs = m.refs.map(i => used.indexOf(i));
  return {
    ...series, id: "locked-tomb-voices", name: "Whose hands?", sources: boardSources,
    books: books.map(b => ({ ...volume(b), sources: Object.values(b.sources).filter(s => boardSources.includes(s)) })),
    note: "Open the name in quotation marks to see who arrives in Dulcinea’s place. Gideon takes a post. The stranger takes a name. Below, the three broken lines follow versions of an encounter in the River. The hand marks chapter 44, when the speaker acts aboard the Mithraeum. At the foot, follow Nona’s corrections between the two clicks. Camilla keeps writing afterwards.",
    geography: { chart: "diagram", archetype: "board", cartouche: [216, 102],
      subtitle: "A borrowed name, a borrowed body", spec },
  };
}
publish(voices());
