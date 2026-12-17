// node tools/generators/sarantine-mosaic.js [data/sarantine-mosaic[-timeline|-kin|-gifts]]
// Two private exchanges. The travellers in both stories arrive
// at Sarantium. Each outer panel uses a scale local to its household.
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, line, place, box, times, heightAt, ring, arc, smooth, ribbon,
  arch, arcade, column, window, door, battlement, sun, turned } = require("../kit/shapes");
const { person, candle, fire, bed, tree: bush } = require("../kit/figures");
const { panel } = require("../kit/map");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const plates = require("../../data/plates/kay.json");

const series = { companion: "sarantine-mosaic", title: "The Sarantine Mosaic", author: "Guy Gavriel Kay",
  category: "Fantasy", preview: [0, 0, 1400, 960] };
const titles = ["Sailing to Sarantium", "Lord of Emperors"];
const [sailing, emperors] = [plates["sailing-to-sarantium"], plates["lord-of-emperors"]];
// The two Chapter I excerpts, then reviews by Hoyle and Milicia.
const sources = [sailing.sources[1][1], emperors.sources[0][1], sailing.sources[0][1], emperors.sources[3][1]];
const limits = [
  "Kay’s first chapter reaches sunrise in Varena. Victoria Hoyle describes the artist’s loss and the road to Sarantium. Crispin understands Gisel’s words as a marriage offer. His suspicion about the guards remains unproved.",
  "Kay’s first chapter leaves Rustem climbing the road. Joe Milicia describes his arrival in Sarantium and reads foresight in Shaski. The boy may simply have listened closely."
];
function book(v, routes = []) {
  return { title: titles[v], routes, sources: [sources[v], sources[v + 2]], limits: limits[v] };
}
const scene = (v, locator, note, refs = [v]) => ({
  locator: titles[v] + " · " + (refs.includes(v) ? "Chapter I · " : "") + locator, note, refs
});
const wood = "#895337", blue = "#37647d", gold = "#c59430", red = "#9c452c",
  cream = "#fff3cf", jade = "#36725f", dark = "#3b3939";
const rect = (x, y, w, h, tint, kind = "masonry", hatch) => shape(box(x, y, w, h), kind, tint, hatch);

// Inlaid rails frame the imperial city and separate the three scales.
function frieze(length, count) {
  const step = length / count;
  return group(
    rect(0, -8, length, 16, gold, "metal"),
    rect(0, -5.5, length, 11, blue, "interior"),
    times(count, i => {
      const x = (i + .5) * step;
      return group(
        shape([[x-13,0],[x,-5.5],[x+13,0],[x,5.5]], "metal", i % 2 ? cream : gold),
        rect(x-2, -2, 4, 4, i % 2 ? jade : red, "glass")
      );
    })
  );
}
function triptych({west, westEnd, east, eastEnd}) {
  const across = frieze(east[0] - west[0] - 46, 10);
  return group(
    [[west, westEnd, 1], [east, eastEnd, -1]].map(([[x,y], [,end], s]) => group(
      place(frieze(end - y - 68, 24), x + 15*s, y + 34, {turn: 90}),
      line([[x - 10*s, y + 12], [x - 10*s, end - 12]], 1.4)
    )),
    [west[1] + 26, westEnd[1] - 26].map(y => group(
      place(across, west[0] + 23, y),
      [west[0]+15, east[0]-15].map(x => group(
        rect(x-8,y-8,16,16,gold,"metal"),
        shape(ring(x,y,7,7,4),"roof",red)
      ))
    ))
  );
}

// Paired details enlarge the items handed over in the outer panels.
// The broken seal echoes the one above the arrow on the exchange board.
function reward() {
  return group(
    rect(-66,-28,132,56,cream,"interior"),
    [-66,66].map(x => rect(x-5,-32,10,64,"#e2bc75")),
    times(4, i => line([[-49,-15+i*10],[i === 3 ? -9 : 12,-15+i*10]], 1.2)),
    [-1,1].map(s => {
      const edge = arc(0,0,19,19,-90,90,12).concat([[0,9],[4,4],[-2,-3],[2,-10]]);
      return shape(edge.map(([x,y]) => [42+s*(x+4),10+s*y]), "metal", red);
    })
  );
}
function sheath() {
  return group(
    shape([[-45,-8],[53,-6],[62,0],[53,6],[-45,8]], "roof", wood),
    rect(-66,-4,21,8,cream,"interior"),
    [-46,-37,48].map(x => rect(x,-8,5,16,gold,"metal")),
    line([[-29,3],[44,3]], .9)
  );
}

// Individual glass pieces follow the curve of the vault. The two domes
// share a craft, but the torch belongs to the memorial in Varena alone.
function vault(radius, rows) {
  const inner = radius - 12 * rows;
  return group(
    shape(arc(0, 0, radius, radius, 180, 360, 42), "roof", dark),
    shape(arc(0, 0, inner, inner, 180, 360, 26), "interior", cream),
    times(rows, j => {
      const r = radius - 12 * j, n = Math.floor(Math.PI * r / 14);
      return times(n, i => {
        const a = 180 + i * 180 / n, b = a + 180 / n - .68;
        const edge = (r, start, end) => arc(0, 0, r, r, start, end, 1);
        return shape([...edge(r - 1, a, b), ...edge(r - 11, b, a)], "glass",
          [gold, blue, gold, jade, cream][(i + j * 2) % 5]);
      });
    })
  );
}
function audience() {
  return group(
    arch(-183, -208, 366, 208, {style: "vault", kind: "masonry", tint: "#ba956f"}),
    arch(-170, -196, 340, 196, {style: "vault", tint: "#e7d0a8"}),
    times(3, i => door(-136 + 109 * i, -122, 54, 122, {tint: "#9c785a"})),
    rect(-192, -1, 384, 8, wood),
    candle(-150, 0, {scale: 5}), candle(150, 0, {scale: 5}),
    rect(-91, -37, 78, 7, cream), [-85, -24].map(x => rect(x, -30, 6, 30, wood)),
    person(-49, 0, {scale: 8, dress: "gown", pose: "sit", tint: blue, hat: "bun", hatTint: gold}),
    rect(-60, -98, 20, 4, gold, "metal"),
    person(39, 0, {scale: 8, dress: "robe", pose: "reach", flip: true, tint: red}),
    shape(turned(box(-16, -98, 23, 37), -9), "interior", cream),
    times(3, i => line([[-14,-96+i*6],[0,-98+i*6]], .85, "guide", 1.5)),
    shape(ring(-15, -65, 6), "glass", red)
  );
}
function memorial() {
  return group(
    place(vault(105, 2), 0, -120),
    rect(-105, -120, 210, 38, wood),
    times(9, i => window(-99 + i * 23, -115, 14, 27, {bars: false, style: "round", tint: "#ffe49a"})),
    arcade(-105, -82, 210, 82, 5),
    rect(-113, 0, 226, 6, gold),
    shape([[-2,-124],[2,-124],[7,-153],[-7,-153]], "metal", wood),
    fire(0, -152, {scale: 5.6, logs: false}),
    times(3, i => line([[74 + 10*i,-90],[4 + 16*i,-12]], 1.5, "guide"))
  );
}
function capital() {
  return group(
    place(vault(157, 3), 0, -345),
    rect(-157, -345, 314, 311, "#dcc09a", "masonry", "brick"),
    rect(-130, -345, 260, 311, cream, "interior"),
    [-1, 1].map(s => column(143*s, -345, 21, 289)),
    // The platform, internal bracing and one worker high above the walls.
    times(5, i => rect(-105 + 51*i, -350, 6, 286, "#bb8853", "interior")),
    times(4, i => group(
      rect(-114, -351 + 66*i, 228, 6, wood, "roof"),
      times(4, j => line([[-102+51*j,-345+66*i],[-51+51*j,Math.min(-126,-286+66*i)]], 1.9, "rail"))
    )),
    person(-45, -351, {pose: "reach", scale: 3.8, tint: red, dress: "robe"}),
    times(3, i => {
      const x = -149 - 7*i, y = -119 + 41*i;
      return group(
        rect(x, y, -2*x, 41, ["#e4cfaa","#d2b587","#bc9868"][i], "masonry", "brick"),
        battlement(x, y, -2*x, {n: 16}),
        [-1,1].map(s => times(4, k => rect(s*(39 + 29*k) - 2, y+11, 4, 14, dark, "roof")))
      );
    }),
    door(-19, -35, 38, 39, {open: true})
  );
}
function lesson() {
  return group(
    rect(-174,-124,348,124,"#e4ceac"), rect(-156,-111,311,111,cream,"interior"),
    window(-146, -95, 39, 43, {style: "round", tint: "#9aafb9"}),
    times(4, i => {
      const x = i*56 - 150;
      return group(
        person(x, -4, {pose: "kneel", scale: 3.5, tint: [red,jade,wood,blue][i]}),
        shape([[x+6,-25],[x+15,-30],[x+30,-10],[x+19,-5]], "interior", "#faf5da"),
        times(3, j => line([[x+13+j*2,-24+j*4],[x+17+j*2,-26+j*4]], .55, "guide", 1.5))
      );
    }),
    rect(76, -124, 21, 124, red, "roof", "diagonal"),
    rect(103,-5,49,5,gold), person(122,-5,{pose: "kneel", scale: 2.3, tint: jade, flip: true}),
    rect(-179,0,358,5,wood)
  );
}
function garden() {
  return group(
    // The dusty patch of road outside the posts leaves space for the
    // three directed journeys through the one opening.
    shape(ribbon(smooth([[118,3],[225,-2],[275,3],[323,-3]],14),51,33), "interior", "#e4cb9e"),
    [18,-13,9,-6].map((y,i) => {
      const x = 143 + i*51;
      return group(
        shape(ring(x,y,5,2,6), "interior", "#bb966a"),
        shape(ring(x+10,y-5,3,1.5,5), "interior", "#bb966a")
      );
    }),
    // The three bamboo shoots Rustem takes for possible probes.
    [-1,0,1].map(s => place(group(
      rect(-2,-78,4,78,jade,"interior"),
      [0,1,2].map(i => {
        const y = -68 + 17*i, dx = i % 2 ? -17 : 17;
        return shape([[0,y],[dx/2,y-13],[dx,y-15],[dx/2,y-4]], "interior", jade);
      })
    ), -81 + s*9, -8, {turn: s*16})),
    times(3, i => bush(-58 - i*19, -2, {kind: "bush", h: 20+i*5, seed: 3+i})),
    line([[-125,0],[95,0]], 2),
    person(-18,0,{scale: 5.7, dress: "robe", tint: jade, pose: "reach"}),
    person(41,0,{scale: 9.4, dress: "robe", tint: red, pose: "bow", flip: true, hat: "cap"}),
    place(sheath(),12,-63,{turn:97,scale:.35}),
    // Two posts and an open leaf. The repeated trail goes through the gap.
    [-59,59].map(y => rect(112, y - 27, 13, 62, wood, "roof")),
    times(6, i => rect(127 + 9*i, -81, 8, 45, "#b78655", "roof")),
    line([[128,-79],[177,-38]], 3, "rail")
  );
}
function land() {
  // Put the palace pin above the audience so the route camera keeps
  // Gisel, Crispin and the scroll in view when the visit opens.
  const palaceFloor = 402;
  const anchors = {
    palace: [234,236], home: [123,593], memorial: [315,807], city: [667,710],
    lesson: [1106,228], garden: [1026,519], road: [1266,519], climb: [1294,746], gate: [1144,519],
    west: [460,0], westEnd: [460,960], east: [875,0], eastEnd: [875,960]
  };
  const at = (name, dx, dy) => [anchors[name][0]+dx, anchors[name][1]+dy];
  const hill = smooth([[922,878],[1030,867],[1130,830], anchors.climb,[1360,688]], 14);
  const art = group(
    triptych(anchors),
    place(audience(), anchors.palace[0], palaceFloor),
    place(reward(), 320, 515, {turn: -8}),
    bed(...anchors.home, {scale: 4.6, sleeper: true, blanket: blue}),
    place(memorial(), ...anchors.memorial),
    sun(103, 711, 38),
    times(5, i => line([[141,704+i*4],[214,677+i*6]], 1.1,"guide")),
    place(capital(), ...anchors.city),
    shape(ring(667,872,8,8,4), "metal", gold),
    place(lesson(), ...anchors.lesson),
    place(sheath(), 1025, 361, {turn: -7}),
    place(garden(), ...anchors.garden),
    shape(ribbon(hill, 25, 13), "masonry", "#d8be96", "diagonal"),
    times(5, i => {
      const x = 1085+42*i;
      return person(x, heightAt(hill,x) - 7, {scale: 3, pose: "walk",
        ...(i === 2 ? {hat: "cap", dress: "robe", tint: red} : {hat: "helmet", tint: blue})});
    }),
    times(4, i => line(smooth([[952, 714+10*i],[1021,681+13*i],[1101,706+10*i]],14), .9, "guide"))
  );
  const stop = (id, dx, dy) => ({at: anchors[id], major: true, kind: "illustrated", offset: [dx, dy]});
  function visit(id, place, label, locator, note, item, ref = 0) {
    return {id, place, label, locator, note, refs: [ref],
      ...(item && {links: [{label: "Follow the exchange", hash: "#sarantine-mosaic-gifts?item=" + item}]})};
  }
  const route = (name, note, visits) => ({
    name, note, time: "Chapter I and the later arrival", refs: [0,1], major: true,
    stops: visits.map(v => v.place), visits
  });
  const gap = (from, to, reason) => ({from, to, directed: true, break: reason});
  const gate = (from, to, via) => ({from, to, directed:true, via});
  const west = route("Crispin", "Crispin decides before dawn. At sunrise he hears of six deaths.", [
    visit("crispin/seal", "Varena palace", "A nod from Gisel", "I · the queen’s sleeve",
      "Gisel gives Crispin leave to break the seal. The parchment offers a reward. She has already spoken the words for Valerius.", "seal"),
    visit("crispin/home", "Crispin’s bed", "Awake before dawn", "I · in bed after the audience",
      "He thinks back to the candour and edge in Gisel’s answer when he spoke of having no heirs. That was what decided him."),
    visit("crispin/dawn", "Memorial sanctuary", "First light", "I · sunrise prayers",
      "The apprentices bring news of six dead palace guards. Alone under his mosaic, Crispin watches the glass torch stir in sunlight and imagines how to repeat the effect with lamps."),
    visit("crispin/capital", "Sarantium", "A second dome", "Hoyle · imperial commission and triple walls",
      "Hoyle follows the artist east to the city with three walls. Valerius wants him to design the dome mosaic for the Great Sanctuary.", null, 1)
  ]);
  const east = route("Rustem", "His son brings him back across the gate. There is no need to go as far as the treatment room.", [
    visit("rustem/lesson", "Teaching room", "Four pages", "I · Merovius and the mat",
      "Four pupils copy different pages on eye surgery. Shaski has his own mat outside the room. His father has won him permission to listen.", "mat"),
    visit("rustem/reeds", "Herb garden", "Three shoots", "I · pause in the garden",
      "The physician takes bamboo shoots in case he needs probes. His wives watch him from the house."),
    visit("rustem/out", "Dusty road", "First exit", "I · abrupt stop on the road",
      "Rustem scans for birds in the rising wind. On the road he remembers what he forgot. A return to the treatment room would bode ill.", "out"),
    visit("rustem/in", "Herb garden", "Back through the gate", "I · Shaski calls his father",
      "The boy heard the soldier mention an arrow. Rustem steps inside the gate and bends to take the instrument the boy offers. It came from his teacher in Ispahani.", "gift"),
    visit("rustem/climb", "Uphill road", "Second exit", "I · final paragraph",
      "Rustem strides out again and climbs with the soldiers. He imagines Shaski watching. To look back would tempt fate.", "climb"),
    visit("rustem/capital", "Sarantium", "A wedding day", "Milicia · first extended sequence",
      "Milicia puts Rustem’s arrival on the day Kasia and Carullus marry. The shared day gives no hour of arrival.", null, 1)
  ]);
  return {
    ...series, id: series.companion, name: "Before the journey", sources, anchors,
    note: "Crispin opens a scroll in Varena. Rustem turns back for an instrument in Kerakek. Follow them to the same city in different volumes. Each panel gathers local scenes at its own scale. The outer panels enlarge the scroll and the sheathed instrument. Objects, architecture, colours and paths are schematic. Hoyle describes the western journey and Milicia the eastern physician’s arrival. Gaps leave the long roads open.",
    geography: {chart: "land", climate:"none", survey:true, cartouche:[229,50], panels:{x:[anchors.west[0],anchors.east[0]]}},
    land: {coast: []},
    scene: art,
    places: {
      settlements: {
        "Varena palace": stop("palace",0,palaceFloor - anchors.palace[1] + 30), "Crispin’s bed": stop("home",0,32),
        "Memorial sanctuary": stop("memorial",0,37), "Sarantium": stop("city",0,58),
        "Teaching room": stop("lesson",0,34), "Herb garden": stop("garden",0,38),
        "Dusty road": stop("road",0,39), "Uphill road": stop("climb",0,72)
      },
      titles: {
        "Gisel’s reward": [320,464,0,19,"plain"],
        "The glass torch": [238,884,0,20,"plain"], "Great Sanctuary": [667,109,0,24,"polity"],
        "The high platform": [667,154,0,17,"plain"], "Three walls": [667,812,0,18,"plain"],
        "Book I · Crispin": [579,878,0,19,"plain"], "Book II · Rustem": [753,878,0,19,"plain"],
        "Kerakek": [1135,68,0,25,"polity"], "Shaski listens": [1260,305,0,17,"plain"],
        "The instrument": [1025,330,0,19,"plain"], "Garden gate": [1174,392,0,17,"plain"],
        "North wind": [1017,653,0,17,"plain"], "Towards the fortress": [1140,900,0,18,"plain"]
      },
      regions: {"Varena": panel(0,0,460,960), "Imperial city": panel(460,0,875,960), "Kerakek": panel(875,0,1400,960)}
    },
    passages: [
      gap("Varena palace", "Crispin’s bed", "Chapter I leaves the palace and finds Crispin awake at home."),
      gap("Crispin’s bed", "Memorial sanctuary", "Chapter I passes from private reflection to the meeting at sunrise."),
      gap("Memorial sanctuary", "Sarantium", "Hoyle describes the long road east. The excerpt ends in Varena."),
      {from: "Teaching room", to: "Herb garden", via:[at("lesson", -157, 61),at("garden",-91,-116)]},
      gate("Herb garden", "Dusty road", [at("garden",68,-18),anchors.gate,at("road",-51,-18)]),
      gate("Dusty road", "Herb garden", [at("road",-50,14),anchors.gate,at("garden",64,17)]),
      gate("Herb garden", "Uphill road", [anchors.gate,at("road",23,67),at("climb",31,-48)]),
      gap("Uphill road", "Sarantium", "Chapter I ends on the climb. Milicia picks up the journey at Sarantium.")
    ],
    books: [book(0,[west]), book(1,[east])]
  };
}

function write(dir, {anchors, ...sheet}) {
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // writeSheet checks resolved positions. Store the shared vertices in the
    // canonical source so the three passes use one and the same gate.
    const names = new Map(Object.entries(anchors).map(([key, p]) => [p, key]));
    const named = p => names.get(p) ?? (Array.isArray(p) ? p.map(named) : p);
    writeJSON(spec, {...JSON.parse(fs.readFileSync(spec)), anchors});
    for (const site of Object.values(sheet.places.settlements)) site.at = named(site.at);
    writeJSON(path.join(dir,"places.json"), sheet.places);
    writeJSON(path.join(dir,"passages.json"), sheet.passages.map(p => p.via ? {...p, via:named(p.via)} : p));
  }
  const size = weigh(spec).bytes;
  const limit = plateLimit(require("../data").compile({spec}).worlds[0]);
  if (size >= limit) throw Error(sheet.id + " thumbnail exceeds " + limit + " bytes");
  console.log(sheet.id, size, "bytes");
}
// Follow the two recipients of Gisel’s words and her reward across the
// upper register. Time runs down through the lower three gate crossings.
function gifts() {
  const spec = [];
  const add = row => spec.push(row);
  const words = (x,y,text,size=22,style="caption",tint="ink") =>
    add({mark:"text", at:[x,y], text, size, style, tint});
  const rule = (points, weight=1) => add({mark:"rule", points, tint:"gold", weight});
  function marks(v) {
    const put = (mark, id, loc, note, more) =>
      add({mark, id, books:[titles[v]], ...scene(v,loc,note), ...more});
    return {
      card(id, x, y, w, title, text, loc, note, size=25, options={}) {
        put("card",id,loc,note,{box:[x-w/2,y-38,w,76], title,text,size,shape:"plain", ...options});
      },
      link(from,to,name,loc,note,options={}) {
        put("link",from+"-"+to,loc,note,{from,to,name,arrow:"end",weight:3.6,tint:"teal",...options});
      },
      put
    };
  }
  words(882,68,"What changes hands?",41,"title");
  words(882,109,"A queen chooses a messenger. A child remembers a gift.",23);
  rule([[428,156],[1353,156]]);
  words(205,196,"Varena",18,"heading");
  words(682,196,"Crispin",18,"heading");
  words(1183,196,"Sarantium",18,"heading");
  const a = marks(0);
  a.card("gisel",205,257,305,"Gisel speaks","The west for Valerius","Gisel names her addressee",
    "The queen asks Crispin to repeat her words to Valerius II alone. She offers him a way to regain Batiara and Rhodias.");
  a.card("voice",682,257,297,"He hears","An offer of marriage","Crispin interprets the secrecy",
    "The emperor already has a wife. Crispin hears a proposal in Gisel’s hints about what an unmarried queen might do.",30,{shape:"round",tint:"teal"});
  a.card("audience",1183,257,308,"Valerius II","Private audience needed","Question about a formal envoy",
    "Gisel thinks an artisan could secure a private conversation. The audience in Varena ends before Crispin can try.",26,
    {shape:"round",line:"dashed",tint:"teal"});
  a.card("offer",205,388,307,"Gisel offers","A scroll from her sleeve","The queen offers a reward",
    "Gisel asks if he can read. She holds out a parchment and gives him permission to open it.");
  a.card("seal",682,388,317,"He breaks the seal","His reward is inside","Crispin opens the scroll",
    "Houses and wealth would be his if he succeeded. His first thought is of the children he has lost. Who would inherit?",30,
    {shape:"page",tint:"red",weight:2.4});
  a.card("invitation",1183,388,326,"The imperial invitation","Martinian declines","Invitation and the craftsman’s name",
    "The summons to Sarantium is for Martinian. Crispin asks what the emperor will say on learning that his visitor is the other partner.",23);
  a.link("gisel","voice","Words spoken","Gisel’s private request",
    "The message for the emperor reaches Crispin by ear.",{label:"in confidence",side:"above",size:18});
  a.link("voice","audience","An audience hoped for","Gisel’s account of the emperor",
    "The emperor talks with artisans, says Gisel. The broken line stops short of claiming he has heard the message.",{line:"dashed",arrow:"none",label:"if they meet",side:"above",size:18});
  a.link("offer","seal","Permission to read","Gisel’s nod",
    "The scroll reaches its reader in Varena. He sees the terms of a possible reward as he answers her.",{tint:"red",weight:5});
  // A split wax seal above the parchment arrow.
  for (const sign of [-1,1]) {
    const half = arc(0,0,24,24,-90,90,12).concat([[0,10],[5,3],[-2,-4],[2,-11]]);
    add({mark:"shape",points:half.map(([x,y])=>[443+sign*(x+4),349+sign*y]),tint:"red",fill:"red",books:[titles[0]]});
  }
  rule([[47,464],[1353,464]]);
  words(207,505,"Treatment room",18,"heading");
  words(667,505,"Herb garden",18,"heading");
  words(1175,505,"Road",18,"heading");
  const b = marks(1);
  const gate = 922;
  for (const [y1,y2] of [[479,541],[587,602],[640,701],[747,799],[844,925]]) {
    for (const x of [gate-3,gate+3]) rule([[x,y1],[x,y2]],1.9);
  }
  words(gate,572,"Gate",18,"label");
  b.card("pages",207,570,297,"Four copyists","One page apiece","Merovius on cataracts",
    "The students will trade pages each day until each has the whole treatise. While they copy, Shaski listens from the hallway.");
  for (let i=0;i<4;i++) {
    const x=93+59*i;
    add({mark:"shape",points:[[x,623],[x+30,623],[x+43,636],[x+43,678],[x,678]],fill:"paper",tint:"teal",weight:1.6,books:[titles[1]]});
    for(let j=0;j<4;j++) rule([[x+8,639+j*9],[x+32-(j===3?i*4:0),639+j*9]]);
  }
  rule([[50,706],[367,706]],2);
  b.card("mat",207,787,309,"Shaski listens","Beyond the curtain","Shaski’s mat",
    "Rustem’s son sits outside the lesson once he has done his chores. No fifth page circulates. At the gate he repeats the soldier’s crucial word.",26,{tint:"red",shape:"round"});
  b.card("reeds",667,575,270,"Rustem pauses","Bamboo for probes","Garden before the first exit",
    "He takes three shoots. His wives watch from the door. The four soldiers wait outside.");
  b.card("out",1175,654,320,"He stops","One instrument missing","A halt in the dusty road",
    "He has crossed the gate once. To go back as far as the treatment room would be a bad omen.",26,{shape:"round",tint:"teal"});
  b.put("dot","gift","The instrument in its sheath",
    "Rustem comes back through the gate. Shaski has heard the word arrow and offers the instrument once given to his father in Ispahani. The boy has spared him a return to the room.",
    {name:"The handoff",at:[667,787],shape:"diamond",r:30,tint:"red"});
  words(663,699,"Shaski hands it back",25,"label","red");
  words(667,871,"The return ends here.",24);
  b.card("climb",1175,862,316,"He leaves again","Uphill with the soldiers","Final paragraph",
    "Rustem avoids another ominous gesture. He can picture the boy still standing there without looking back.",26,{shape:"round",tint:"teal"});
  b.link("pages","reeds","Departure","Instructions to Bharai and garden pause",
    "Rustem leaves the students instructions before he follows the soldiers out.");
  b.link("reeds","out","First crossing","The first step with his right foot","Rustem goes through the gate before checking the air for birds.");
  b.link("out","gift","Second crossing","Shaski calls out","Rustem re-enters the garden to take the instrument from his son.",{tint:"red",weight:5});
  b.link("gift","climb","Third crossing","Departure in the rising wind","With the instrument in hand, Rustem leaves the garden for the second time.");
  b.link("mat","gift","A listener acts","The mat and the word arrow",
    "The child outside the formal lesson hears what matters in the summons. His attentiveness may be enough to explain his choice.",
    {onFocus:"gift",line:"dotted",tint:"red",label:"he heard “arrow”",size:18,side:"above"});
  return {
    ...series, id:"sarantine-mosaic-gifts", name:"The seal and the gate", sources:sources.slice(0,2),
    note:"Gisel’s voice and parchment both reach Crispin. Only her words are meant to go farther. Below, follow Rustem across the gate three times. Select the diamond to find the boy who remembered what the physician forgot.",
    geography:{chart:"diagram",archetype:"board",cartouche:[217,100],spec}, books:[chapter(0),chapter(1)]
  };
}
// Each step is one disclosure in Chapter I. Reading order lets us date
// a report without trying to date the events that prompted it.
function timeline() {
  const sections = ["varena","kerakek"];
  const tracks = [
    ["voice","Voices","What is said","#2d6b66"],
    ["hands","Hands","What they hold","#9d452f"],
    ["thought","Thoughts","How they read it","#805896"],
    ["feet","Footsteps","Where they go","#355880"]
  ].map(([id,label,sublabel,tint]) => ({id,label,sublabel,tint,kind:"thread"}));
  const readings = [
    [
      ["feet","doors","Three doors","Awakening and the bench","Crispin wakes in the palace and counts three doors. He can only imagine who stands on the other side."],
      ["voice","decline","Martinian", "The disputed invitation","Crispin tells Gisel that his partner, the invited mosaicist, has declined."],
      ["voice","speech","Gisel speaks","The queen’s addressee","Only Valerius is to hear how he might recover Batiara and Rhodias."],
      ["thought","marriage","Marriage?","A message beneath the words","Crispin thinks of the emperor’s wife. He understands the task as carrying a marriage proposal."],
      ["hands","seal","Seal broken","The scroll from Gisel’s sleeve","He opens the parchment with Gisel’s permission. A reward for success is set out in writing."],
      ["voice","heirs","No heirs","Crispin answers","What use are houses and wealth to a man whose children cannot inherit?"],
      ["voice","answer","Gisel’s reply","The love match","She takes his marriage seriously and meets his bitterness with irony. She offers him no second wife."],
      ["thought","choice","He decides","In bed before dawn","Crispin credits that answer with deciding him. The news from the apprentices is still to come."],
      ["voice","report","Six dead","The apprentices at sunrise","Six members of the Palace Guard have been found dead. This point marks the news reaching Crispin."],
      ["feet","alone","Under the dome","The charioteer","He walks away from the talk to look at his torch in the light of dawn."],
      ["thought","torch","Lamplight?","The angled glass","Sunlight makes the mosaic flicker. He imagines how many candles would give it life in darkness."],
      ["thought","suspect","Secrecy","The guards recalled","He connects the deaths with Gisel’s resolve to keep the message private. He heard no order to kill."]
    ],
    [
      ["hands","copy","Four pages","Opening lesson","Four students copy separate pages from Merovius. A daily exchange would give each one the whole treatise."],
      ["feet","mat","In the hall","Outside the curtain","Rustem’s son Shaski listens from a mat of his own. His place is outside the circle of copyists."],
      ["thought","knock","A knock?","Rustem looks back","Afterwards the physician cannot be sure whether anyone knocked before the door flew open."],
      ["voice","arrow","An arrow","The soldiers’ summons","A soldier names the injured king and mentions an arrow. The word will come back to Rustem."],
      ["hands","case","Surgical case","Rustem packs","He takes his case and puts herbs and pots into a linen bag."],
      ["voice","practice","Bharai","Orders to a pupil","Bharai hears the instructions for practice. The story goes out with Rustem before anyone carries them out."],
      ["hands","bamboo","Three shoots","Pause in the garden","He takes bamboo for possible probes before stepping out into the wind."],
      ["feet","out","Out to the road","The first exit","Rustem goes out through the gate and stops short. Going back to the room would bring ill luck."],
      ["voice","call","Shaski calls","The voice behind him","His son remembers what the soldier said about an arrow and holds out the instrument."],
      ["feet","in","Back inside","Re-entering the garden","Rustem goes through the gate a second time. His son is in the garden."],
      ["hands","gift","The handoff","The sheathed instrument","Rustem bends to take the gift of his former teacher. The boy has saved him a trip to the treatment room."],
      ["feet","climb","Out again","The final climb","He crosses the gate for the third time and climbs without looking back."]
    ]
  ];
  const events = [], books = [], segments = [], eras = [], ticks = [];
  for (const [v, rows] of readings.entries()) {
    const segment = sections[v], t0 = events.length, t1 = t0 + rows.length;
    segments.push({id:segment,t0,t1,mode:"linear",weight:rows.length,...(!v && {breakAfter:true})});
    eras.push({id:segment, t0,t1,segment,label:titles[v],kind:"era"});
    const captions = v ? ["Lesson","Summons","At the gate"] : ["Audience","Reward","Sunrise"];
    captions.forEach((label,i) => ticks.push({t:t0+2+4*i,label,major:true,segment}));
    rows.forEach(([track,id,name,loc,note], i) => {
      events.push({id, name, track, t:t0+i+.5, segment, era:segment, books:[titles[v]],
        date:loc, major:true, kind:"milestone", ...scene(v,loc,note)});
    });
    const name = v ? "The word he heard" : "Before the news";
    const note = v ? "A soldier’s word comes back in Shaski’s voice. Count Rustem’s three passes through the gate."
      : "The reward follows the words for Valerius. Crispin’s choice precedes the apprentices’ report.";
    books.push(chapter(v,[{name,note,time:"Chapter I",stops:rows.map(r=>r[2]),refs:[0]}]));
  }
  const echo = (v, from, to, label, loc, note) => ({
    from,to,label,shortLabel:label,kind:"convergence",books:[titles[v]],...scene(v,loc,note)
  });
  const links = [
    echo(0,"answer","choice","Remembered","Gisel’s answer and the last darkness","He traces his decision to her answer about a second wife."),
    echo(0,"report","suspect","Suspicion","Sunrise report and Crispin’s conclusion","Crispin supplies a motive for the deaths. The apprentices supply the news."),
    echo(1,"arrow","call","Repeated","The summons and Shaski’s appeal","The soldier names the wound. Shaski repeats the word arrow to his father."),
    echo(1,"in","gift","In the garden","Return and transfer","Rustem crosses the gate before he takes the instrument.")
  ];
  return {
    ...series, id:"sarantine-mosaic-timeline",name:"Before the news",sources:sources.slice(0,2),books,
    note:"Follow the words that come back. Crispin remembers an answer before hearing the news. Rustem hears the soldier’s word for a second time from his son.",
    geography:{
      chart:"timeline",archetype:"chronicle",cartouche:[700,38],calendar:"Chapter I in each volume",
      chronology:{
        basis:"Each step marks a disclosure in the first chapter of one volume. Read across the break from Varena to Kerakek. Gisel speaks before Crispin reads. Shaski calls before Rustem steps back inside.",
        uncertainty:"The steps carry no fixed duration. The apprentices report the deaths after Crispin decides. The order of the deaths and his choice remains open.",
        travel:"Count three passes through one gate. Only the middle crossing takes Rustem into the garden from the road.",refs:[0,1]
      },
      scale:{unit:"scene",xLeft:158,xRight:1360,segments,breakGap:20}, axis:{ticks}, eras,tracks,events,links
    }
  };
}
function chapter(v,routes=[]) {
  return {title:titles[v],sources:[sources[v]],routes,limits:[
    "Chapter I gives Gisel’s words and Crispin’s understanding of them. The emperor has yet to hear them.",
    "Chapter I ends on the climb. Shaski’s action could follow from listening closely to the summons."
  ][v]};
}

function kin() {
  const nodes = [], edges = [], unions = [], vignettes = [];
  const houses = [
    {id:"antae",name:"The Antae",color:"#806023"},
    {id:"imperial",name:"The imperial couple",color:"#604987"},
    {id:"mosaicist",name:"Crispin’s family",color:"#994632"},
    {id:"physician",name:"Rustem’s family",color:"#29685b"}
  ];
  const bands = [
    {id:"court",left:35,right:689,top:102,bottom:463,label:"The queen’s offer"},
    {id:"artist",left:35,right:689,top:485,bottom:886,label:"The scroll and its heirs"},
    {id:"garden",left:713,right:1365,top:102,bottom:886,label:"The physician’s household"}
  ];
  function add(t) {
    const layout = t.layout();
    if (layout.crossings.length) throw Error(layout.crossings.join("\n"));
    for (const k of layout.nodes) nodes.push(k);
    edges.push(...layout.edges);
    unions.push(...layout.unions);
  }
  function relative(t, house, id, row, name, epithet, evidence, major=false, w=161) {
    return t.person(id,row,name,epithet,{house,w,h:major?71:62,size:major?18:17,major,solid:major,...evidence});
  }
  function tie(label,citation) {
    // The genealogy renderer takes citations on people, and plain notes on ties.
    return {label,pinLabel:true,note:citation.locator + " · " + citation.note};
  }
  const words = (x,y,text,size=19,italic=false) => ({at:[x,y],text,size,italic});
  function caption(name,citation,marks) {
    vignettes.push({name,...citation,marks});
  }
  const queen = scene(0,"The attempted bow","Hildric’s only surviving child rules the Antae. Crispin is decorating a sanctuary in her father’s memory.");
  const royal = tree({rows:[213,374],left:71,right:257});
  relative(royal,"antae","hildric",0,"Hildric","Late king",queen);
  relative(royal,"antae","gisel",1,"Gisel","Sole surviving child",queen,true);
  royal.link("hildric","gisel","parent",tie("Daughter",queen));
  add(royal);
  const proposal = scene(0,"Crispin interprets the request",
    "Crispin hears an overture to a married man. Gisel raises the question of the emperor’s childlessness. This conversation creates no marriage.");
  const emperor = tree({rows:[213],left:275,right:667,couple:52});
  relative(emperor,"imperial","valerius",0,"Valerius II","The intended listener",proposal);
  relative(emperor,"imperial","empress",0,"The empress","His wife",proposal);
  emperor.marry("valerius","empress",[],{note:"Sailing to Sarantium · I · Crispin thinks of the emperor’s wife."});
  add(emperor);
  caption("The overture",proposal,[
    words(462,316,"A marriage offer?",25),
    words(462,357,"Crispin hears one.",20,true),
    words(462,390,"Valerius already has a wife.",20,true)
  ]);

  const loss = scene(0,"Ilandra and the girls · Hoyle’s opening portrait",
    "On the road east Crispin remembers thinking of Ilandra and the girls. Hoyle identifies the plague as the cause of his wife’s and daughters’ deaths.",[0,2]);
  const heirs = scene(0,"Crispin’s answer about inheritance",
    "The parchment offers houses and wealth. Crispin’s protest is a father’s answer to a question the queen has framed as payment.");
  const artist = tree({rows:[606,778],left:63,right:460,couple:46});
  relative(artist,"mosaicist","crispin",0,"Crispin","Caius Crispus",heirs,true);
  relative(artist,"mosaicist","ilandra",0,"Ilandra","His late wife",loss);
  relative(artist,"mosaicist","daughters",1,"Their daughters","Lost in the plague",loss,false,202);
  artist.marry("crispin","ilandra",["daughters"],{note:"Sailing to Sarantium · I · Gisel speaks of his love match. Hoyle describes his loss."});
  add(artist);
  caption("Who could inherit?",heirs,[
    words(557,707,"Houses, wealth,",22),
    words(557,747,"and no child",20,true),
    words(557,777,"to inherit them.",20,true)
  ]);

  const descent = scene(1,"Opening on the teaching mat","Kay introduces Rustem as Zorah’s son before the reader meets Rustem’s own son.");
  const wives = scene(1,"The arrangement for Shaski and the farewell",
    "Rustem bargains with his two wives for the boy’s place outside the lesson. Katyun supports Jarita in the doorway.");
  const shaski = scene(1,"The separate mat and the gate · Milicia on Shaski",
    "At seven, Rustem’s son already knows how to listen. He repeats what he heard about an arrow. Milicia reads foresight in him, though attention could explain this choice.",[1,3]);
  const sister = scene(1,"Memories of his return home",
    "The boy was small when Rustem went east. His return to Kerakek brought a house, another marriage and a daughter. The branches here follow the father alone.");
  const family = tree({rows:[205,389,612],left:744,right:1331,gap:133,couple:45});
  relative(family,"physician","zorah",0,"Zorah","Rustem’s parent",descent);
  relative(family,"physician","katyun",1,"Katyun","At the door",wives);
  relative(family,"physician","rustem",1,"Rustem","Physician and teacher",descent,true);
  relative(family,"physician","jarita",1,"Jarita","Holds the baby",wives);
  relative(family,"physician","shaski",2,"Shaski","The listener",shaski,true);
  relative(family,"physician","daughter",2,"His daughter","Born after his return",sister);
  family.link("zorah","rustem","parent",tie("Son",descent));
  family.marry("katyun","rustem",[],{note:"Lord of Emperors · I · Rustem watches Katyun support Jarita."});
  family.marry("rustem","jarita",[],{note:"Lord of Emperors · I · The household at the garden door."});
  family.link("rustem","shaski","parent",tie("Son",shaski));
  family.link("rustem","daughter","parent",tie("Daughter",sister));
  add(family);
  caption("What the son gives back",shaski,[
    words(1039,749,"A gift comes back",27),
    words(1039,795,"Rustem’s teacher gave him the instrument.",20,true),
    words(1039,830,"Now his son puts it back in his hand.",20,true)
  ]);
  return {
    ...series,id:"sarantine-mosaic-kin",name:"What children inherit",sources,
    note:"Gisel thinks of an emperor without a child. Crispin thinks of the children he has lost. In Kerakek a son has something to give his father. The two lines below Rustem trace his children without assigning their mothers.",
    geography:{chart:"genealogy",cartouche:[700,47],houses,bands,nodes,edges,unions,vignettes},
    books:[book(0),book(1)]
  };
}

const sheets = {"sarantine-mosaic": land, "sarantine-mosaic-gifts": gifts, "sarantine-mosaic-timeline": timeline, "sarantine-mosaic-kin": kin};
for (const [id, build] of Object.entries(sheets)) {
  if (!process.argv[2] || path.basename(process.argv[2]) === id) write(process.argv[2] || path.join("data", id), build());
}
