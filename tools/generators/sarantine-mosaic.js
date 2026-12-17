// node tools/generators/sarantine-mosaic.js [data/sarantine-mosaic[-timeline|-kin|-gifts]]
// Two private exchanges. The travellers in both stories arrive
// at Sarantium. Each outer panel uses a scale local to its household.
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, line, place, box, times, heightAt, ring, arc, smooth, ribbon,
  arch, arcade, column, window, door, battlement, sun, turned } = require("../kit/shapes");
const { person, candle, fire, bed, tree: bush } = require("../kit/figures");
const { panel } = require("../kit/map");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const plates = require("../../data/plates/kay.json");

const series = { companion: "sarantine-mosaic", title: "The Sarantine Mosaic", author: "Guy Gavriel Kay",
  category: "Fantasy", preview: [0, 0, 1400, 960] };
const titles = ["Sailing to Sarantium", "Lord of Emperors"];
const [sailing, emperors] = [plates["sailing-to-sarantium"], plates["lord-of-emperors"]];
// Printed references follow scene and chapter because pagination varies.
// The official selections cover the private audience and the garden gate.
const transcript = [
  ["Prologue and chapters I–V", "chapters VI–X"].map((range,i) =>
    "Guy Gavriel Kay, Sailing to Sarantium (1998), " + range + "; checked against an unofficial English transcription" +
    (i ? " and, for the close, an unofficial transcription of Дорога в Сарантий (trans. N. Ibragimova, 2004)" : "")),
  ["chapters I–VIII", "chapters IX–XVI and epilogue"].map(range =>
    "Guy Gavriel Kay, Lord of Emperors (2000), " + range + "; checked against an unofficial Russian transcription of Повелитель императоров (trans. N. Ibragimova, 2004)")
];
const sources = [sailing.sources[1][1], emperors.sources[0][1], sailing.sources[0][1], emperors.sources[3][1],
  ...transcript.flat()];
const limits = [
  "Kay’s selection gives the palace conversation, Crispin’s answer and the apprentices’ news. The deaths remain a report. Later scenes follow the novel through the debate over the dome and the descent from the scaffold.",
  "Kay’s extract ends on the climb to the fortress. The rest of the chapter explains the instrument. Later scenes follow the translation through the new reign and the return to Varena. A character’s reading of an omen can change."
];
function book(v, routes = []) {
  return { title: titles[v], routes, sources: [sources[v], sources[v + 2], ...transcript[v]], limits: limits[v] };
}
// Geography uses indices across the diptych. A book’s visits use local indices.
function bookRef(v, i) {
  return i < 4 ? Math.floor(i / 2) : i - 2 - 2 * v;
}
function primary(v, loc, note) {
  const ch = loc.split(" · ")[0];
  const late = (v ? ["IX","X","XI","XII","XIII","XIV","XV","XVI","Epilogue"] : ["VI","VII","VIII","IX","X"]).includes(ch);
  return {locator: titles[v] + " · " + (["Prologue","Epilogue"].includes(ch) ? "" : "Chapter ") + loc,
    note, refs: [4 + 2 * v + Number(late)]};
}
const scene = (v, locator, note, refs = [v]) => ({
  locator: titles[v] + " · Chapter I · " + locator, note, refs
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
// The lower registers use a different scale. West is a road section,
// middle a directory of the city, east a second road and a strip of sea.
function lowerRegisters() {
  const pins = {}, parts = [];
  function site(name,x,y,icon,dy=22) {
    pins[name]={at:[x,y],kind:"illustrated",offset:[0,dy],major:true};
    if (icon) parts.push(place(icon,x,y));
  }
  function house(tint,kind="villa") {
    const high = kind==="tower", w=high?15:25,h=high?31:19;
    return group(rect(-w,-h,2*w,h,"#ebc892","masonry","brick"),
      high ? battlement(-w,-h,2*w,{n:4}) : shape([[-w-4,-h],[0,-h-13],[w+4,-h]],"roof",tint),
      door(-4,-13,8,13,{open:true}),
      [-1,1].map(s=>rect(s*(w-6)-2,-h+3,4,6,blue,"glass")),
      kind==="palace" && [-1,1].map(s=>place(house(tint,"tower"),s*24,0,{scale:.65})));
  }
  const church = group(rect(-21,-21,42,21,cream),shape(arc(0,-21,21,16,180,360,16),"glass",blue),
    arcade(-21,-21,42,21,3),shape(ring(0,-27,4),"metal",gold));
  const vessel = group(shape([[-33,-12],[-22,0],[20,0],[33,-13],[13,-9],[-21,-9]],"roof",wood),
    rect(-1,-47,2,38,wood),shape([[-2,-43],[-25,-16],[-2,-14]],"interior",cream),
    shape([[2,-41],[19,-17],[2,-14]],"interior",red),line([[-32,3],[0,6],[31,3]],1.4,"guide"));
  const path = (p,w,c) => shape(ribbon(smooth(p,10),w,w),"interior",c);
  // North of the road, a bridge across the ditch and the field below the trees.
  parts.push(line([[111,614],[111,718],[30,725]],1,"guide"),line([[28,601],[438,601]],1.4),
    path([[39,793],[99,783],[170,802],[248,799],[330,788],[430,813]],9,"#bc9265"),
    path([[40,772],[91,765],[169,782],[243,779],[328,770],[426,791]],4,"#709599"),
    times(7,i=>rect(264,759+i*5,22,5,"#a76e4d")),
    times(9,i=>bush(129+i*34,709-7*Math.sin(i),{kind:i%3?"oak":"pine",h:39+11*(i%4),seed:i})),
    // Slopes south of the highway. The drawn profile does not assign summits.
    times(6,i=>{
      const x=47+i*68, y=909-10*(i%2);
      return shape([[x-18,925],[x+4,y-14],[x+25,y-43],[x+35,y-22],[x+49,y-11],[x+61,925]],"interior","#b7a27e");
    }));
  site("Old chapel",102,530,church);
  site("Zoticus’s farm",73,687,group(house(red),bush(-32,0,{kind:"oak",h:43})));
  site("Lauzen’s inn",84,792,house(wood),40);
  site("Posting inn",195,802,house(red),36);
  site("Ditch bridge",276,770,null,-18);
  site("Aldwood",340,692,null,33);
  site("Road chapel",322,796,church,39);
  site("Night inn",407,811,place(house(wood),0,0,{scale:.65}),26);
  site("Mylasia",107,397,vessel);
  site("Megarium",362,372,house(blue),19);
  const oval = group(shape(ring(0,-13,48,22,32),"masonry","#b47756"),
    shape(ring(0,-13,39,15,32),"interior",cream),rect(-30,-15,60,3,wood),
    [-25,25].map(x=>rect(x,-23,3,10,gold,"metal")));
  parts.push([470,561,654,747,840].map(y=>line([[497,y],[837,y]],1,"guide")));
  site("High platform",667,192,null,-38);
  site("Great portico",527,398,group(arcade(-26,-31,52,31,3),rect(-28,-34,56,4,wood),rect(-30,0,60,4,wood)),27);
  site("West gate",550,517,house(gold,"tower"));
  site("City inn",672,517,house(wood));
  site("Barracks",788,517,arcade(-34,-25,68,25,5));
  site("Gisel’s house",550,611,house(gold,"palace"));
  site("The gallery",672,611,arcade(-29,-32,58,32,3));
  site("Palace tunnel",788,611,group(rect(-27,-28,54,28,wood),arch(-15,-24,30,24,{tint:dark})));
  site("Shirin’s house",550,704,house(jade));
  site("Hippodrome",672,704,oval);
  site("Palace",788,704,house(red,"palace"));
  site("Bonosus’s house",550,799,house(blue));
  site("Race tunnel",672,799,arch(-18,-28,36,28,{tint:wood}));
  site("Blues’ camp",788,799,group(house(blue),rect(-2,-47,3,15,wood),rect(0,-48,20,10,blue)));
  site("Harbour",550,889,vessel);
  site("Tavern lane",672,889,house(red));
  site("Lodging",788,889,house(wood));
  parts.push(line([[900,593],[1370,593]],1.5),
    path([[928,686],[1007,693],[1084,674],[1182,668],[1265,682],[1363,647]],9,"#bd885a"),
    line([[1162,624],[1162,697]],1.8,"guide"),
    shape([[910,805],[973,790],[1045,811],[1140,792],[1211,810],[1288,801],[1360,815],[1367,917],[1260,905],[1175,911],[1095,925],[1005,916],[919,926]],"interior","#86abb1"),
    times(4,i=>line(smooth([[925,840+i*18],[986,836+i*18],[1131,843+i*18],[1239,830+i*18],[1359,843+i*18]],12),.9,"guide")),
    shape([[1074,850],[1101,828],[1155,824],[1201,842],[1190,854],[1150,863],[1101,860]],"masonry","#b6aa71"));
  site("Fortress",1307,666,house(wood,"palace"),43);
  site("Frontier",1162,672,null,44);
  site("Sarnica",1010,690,house(jade),36);
  site("Deapolis",969,803,house(blue));
  site("Open water",1049,861,vessel);
  site("Prison island",1141,846,house(wood,"tower"),39);
  site("Esperana",1290,854,vessel,34);
  return {pins,art:group(parts)};
}

function land() {
  // Put the palace pin above the audience so the route camera keeps
  // Gisel, Crispin and the scroll in view when the visit opens.
  const palaceFloor = 320;
  const anchors = {
    palace: [151,228], home: [217,396], memorial: [335,546], city: [667,403],
    lesson: [1118,164], garden: [1030,371], road: [1262,371], climb: [1294,467], gate: [1122,371],
    west: [460,0], westEnd: [460,960], east: [875,0], eastEnd: [875,960]
  };
  const at = (name, dx, dy) => [anchors[name][0]+dx, anchors[name][1]+dy];
  const roads = lowerRegisters();
  const flow = smooth([[956,551],[1096,536],[1227,497],[1338,449]],16);
  const art = group(
    triptych(anchors),roads.art,
    place(audience(), anchors.palace[0], palaceFloor,{scale:.62}),
    place(reward(), 343, 276, {turn:-8,scale:.77}),
    bed(...anchors.home, {scale:3.9,sleeper:true,blanket:blue}),
    place(memorial(), ...anchors.memorial,{scale:.57}),
    sun(208,480,22),
    times(5,i=>line([[232,472+i*3],[266,470+i*5]],1,"guide")),
    place(capital(), ...anchors.city,{scale:.59}),
    place(lesson(),...anchors.lesson,{scale:.76}),
    place(sheath(),1008,245,{turn:-7,scale:.74}),
    place(garden(),...anchors.garden,{scale:.78}),
    shape(ribbon(flow,21,11),"masonry","#d8be96","diagonal"),
    times(5,i=>{
      const x=1065+43*i;
      return person(x,heightAt(flow,x)-6,{scale:2.7,pose:"walk",
        ...(i===2?{hat:"cap",dress:"robe",tint:red}:{hat:"helmet",tint:blue})});
    }),
    times(4,i=>line(smooth([[934,464+9*i],[986,441+9*i],[1049,458+7*i]],10),.9,"guide"))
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
    visit("rustem/climb", "Uphill road", "Second exit", "I · end of the author’s selection",
      "Rustem strides out again and climbs with the soldiers. He imagines Shaski watching. To look back would tempt fate.", "climb"),
    visit("rustem/capital", "Sarantium", "A wedding day", "Milicia · first extended sequence",
      "Milicia puts Rustem’s arrival on the day Kasia and Carullus marry. The shared day gives no hour of arrival.", null, 1)
  ]);
  const books=[book(0,[west]),book(1,[east])];
  const passages=[
    gap("Varena palace","Crispin’s bed","Crispin thinks back to Gisel’s reply when he is home again."),
    gap("Crispin’s bed","Memorial sanctuary","The account resumes at the sunrise gathering."),
    gap("Memorial sanctuary","Sarantium","The next journeys expand the stages between the two domes."),
    {from:"Teaching room",to:"Herb garden",via:[[967,180],[929,278]]},
    gate("Herb garden","Dusty road",[at("garden",59,-15),anchors.gate,at("road",-52,-15)]),
    gate("Dusty road","Herb garden",[at("road",-51,12),anchors.gate,at("garden",60,12)]),
    gate("Herb garden","Uphill road",[anchors.gate,at("road",17,49),at("climb",31,-45)]),
    gap("Uphill road","Sarantium","The physician travels first under orders, then as a visiting scholar. Follow the fortress journey for his intermediate stops.")
  ];
  // Only the bridge, the gallery, and nearby stretches of track carry
  // continuous strokes. A change of panel or an elided walk breaks a trail.
  const paths = {
    "Lauzen’s inn": {"Posting inn":[[110,786],[153,799]]},
    "Posting inn":{"Ditch bridge":[[223,802],[273,795]]},
    "Road chapel":{"Night inn":[[355,792],[377,801]]},
    "Ditch bridge":{"Aldwood":[[275,740],[306,714]],"Road chapel":[[277,790],[293,792]]},
    "Fortress":{"Frontier":[[1260,682],[1224,674]]},
    "Frontier":{"Sarnica":[[1118,669],[1069,678]]},
    "Deapolis":{"Open water":[[990,838]]},
    "Open water":{"Prison island":[[1086,853]]},
    "Palace":{"Palace tunnel":[[792,645]]},
    "Race tunnel":{"Hippodrome":[[719,752]]}
  };
  function walk(v,id,name,note,rows) {
    const visits=rows.map(([place,label,loc,detail,reason],i)=>{
      if (i) {
        const from=rows[i-1][0];
        if (!passages.some(p=>p.from===from && p.to===place || !p.directed && p.from===place && p.to===from)) {
          const via=paths[from]?.[place];
          if (!via && !reason) throw Error(name+" · "+from+" to "+place);
          passages.push(via ? {from,to:place,via} : gap(from,place,reason));
        }
      }
      const citation=primary(v,loc,detail);
      return visit(id+"/"+label.toLowerCase().replace(/[^a-z]+/g,"-").replace(/-$/,""),place,label,citation.locator,detail,null,bookRef(v,citation.refs[0]));
    });
    books[v].routes.push({name,note,stops:visits.map(r=>r.place),visits,refs:[...new Set(visits.flatMap(r=>r.refs))]});
  }
  walk(0,"succession","Valerius and the acclamation","The old ruler’s death takes a commander out of the palace. Word of a second death changes the choice before the crowd.",[
    ["Palace","Three officials","Prologue · The Porphyry Room","Valerius leaves the dead Apius with two officials who have their own ideas about order and the great houses."],
    ["Barracks","An officer waiting","Prologue · The barracks and Leontes","The guard commander passes chapels and the silk workshops. Leontes receives orders that Valerius has rehearsed.","Chapels and workshops lie between the palace and the barracks."],
    ["Hippodrome","A name in the stands","Prologue · Faction cries","The Daleinus acclamation collapses when news of the street killing reaches the arena. The soldiers have another man to propose.","The troops leave the barracks for the arena."],
    ["Palace","A private reckoning","Prologue · The invitation to dine","In private the new emperor can acknowledge how well his nephew Petrus anticipated the events of the morning.","The conversation follows the public decision across a change of scene."]
  ]);
  walk(0,"wood","Kasia and the Day of the Dead","Follow the three travellers off the highway. The return across the ditch measures the cost of coming out alive.",[
    ["Posting inn","A name recovered","III · Before the bath","Crispin asks what the serving girl is really called. The name Kasia replaces the one used for her in the inn."],
    ["Ditch bridge","Dogs behind them","IV · Pursuers in the fog","The party takes the mule off the road and across the narrow bridge. The ditch offers little protection against hounds."],
    ["Aldwood","The clearing","IV · The bison turns into the wood","Kasia follows the great beast. In the clearing Linon asks Crispin to set her down and take the others away."],
    ["Ditch bridge","Water from a flask","IV · Return from the glade","Vargos leads them back to the bridge and gives Kasia water after she sees what has happened to the stablemaster."],
    ["Road chapel","A doubtful victory","V · The mosaic battle above them","Pressed for her reading of the figure on the dome, Kasia sees uncertainty in the face of a god."],
    ["Night inn","A winter remembered","V · The fire in the next inn","Kasia explains the circumstances of her sale. The journey east will continue even after she is free.","The arrival of soldiers changes the party travelling to the next inn."],
    ["City inn","The truth over supper","VI · Fish, cheese and fruit","In rooms taken on Carullus’s recommendation, Kasia hears why the man from Varena has entered under a different name.","The road and the provincial officer’s paperwork intervene before the meal in the capital."]
  ]);
  walk(0,"vargos","Vargos in imperial service","A hired traveller undertakes more than the permit required. He reaches the races beside two men whose first meeting ended in blows.",[
    ["Lauzen’s inn","A permit used","III · First inn beyond the markers","Crispin hires a guide who knows the road to Trakesia. The Post will make the arrangements for his pay."],
    ["Posting inn","The corridor promise","IV · Vargos remembers the night","Told he need not come with the party on the dangerous day, Vargos reminds his employer of the original bargain."],
    ["Ditch bridge","Out of the mist","IV · Kneeling in the stubble","From the field between the ditch and the forest, Vargos recognizes the bison that he had only glimpsed before."],
    ["Road chapel","A hand at the elbow","V · The stricken visitor","In a familiar chapel he watches a stranger experience the image overhead for the first time and steadies him."],
    ["Night inn","A soldier carried","V · The return from dinner","Men of the Fourth carry back the very traveller who struck an officer. Crispin explains the strange spectacle to Kasia."],
    ["West gate","The wrong name","VI · The previous day at customs","The soldiers’ escort cannot keep Crispin from declaring his own name. Vargos later enjoys the tribune’s discomfiture.","Paperwork and an escort take the place of a day-by-day itinerary."],
    ["City inn","The explanation","VI · What the other partner refused","The guide and the girl hear about Martinian and the permit over a meal near the arena.","Carullus chooses an inn convenient to the races."],
    ["Hippodrome","On the approach","VI · The tout and the starting order","A partisan crowd jostles Vargos. Carullus expects his companions to learn what a starting position can mean.","The market for tips comes before the races inside."]
  ]);
  walk(0,"commission","Crispin beneath the two domes","The design for the Great Sanctuary draws on an encounter in a smaller roadside chapel and on the animal in the wood.",[
    ["Zoticus’s farm","The road marked","II · The orchard and the map","The alchemist annotates the route. His warnings about Sauradia will matter more than the comforts of a posting inn."],
    ["Lauzen’s inn","A companion hired","III · Marker stones","The loss of a clerical travelling companion has left the artist uneasy on the road. The Post can supply another.","The farm stands near Varena. A stretch of Batiara separates it from the border."],
    ["Posting inn","A borrowed name","III · The permit and the coin","He gives Morax the name on his permit. That answer gives him leverage when the innkeeper resists his request."],
    ["Ditch bridge","A sword left behind","IV · Crossing out of the field","Weapons left on the way into the wood are picked up on the return. The travellers can now see what the fog concealed."],
    ["Road chapel","A flaw in the dome","V · The cleric and the craftsman","After the shock of the image, the mosaicist can estimate what will be needed to preserve the work."],
    ["West gate","His own name","VI · Crossing the wall recalled","For the first time in the capital Caius Crispus risks discovery as the partner who was never summoned.","The formal escort brings them through the country omitted between chapel and wall."],
    ["City inn","Supper near the races","VI · The evening explanation","He lets Carullus and his two companions hear the story behind the discrepancy at customs."],
    ["Hippodrome","Watching the turn","VI · A first day of races","The relative positions of the teams and the mood of the crowd begin to matter to him as the race unfolds."],
    ["Palace","Before two thrones","VII · The argument over technique","He has to defend his judgment about the laying of glass in front of Valerius, Alixana and another mosaicist."],
    ["Great portico","After dark","VIII · Steps of the unfinished sanctuary","Scortius runs to defend the two men near the entrance. He has only a small knife, a bruised ankle and a name the attackers immediately recognize.","Crispin comes to the building at night. The clash happens outside the door below the platform."],
    ["Palace","The proposal guessed","VIII · As Alixana turns back","Crispin has been awaiting a moment alone with Valerius. The empress herself suggests the marriage Gisel hoped would protect Batiara.","The emperor receives the artist privately after the attack."],
    ["Shirin’s house","A voice behind a door","IX · The end of the visit","After Shirin closes the door Crispin hears a bird. He knocks again and admits he can hear it.","A visit from Styliane during the night comes before the call on the dancer."],
    ["High platform","Above the city","X · Feeling the curve before work begins","The approved design leaves him with the harder work of making the dome hold its glass. He wants a suggestion of the forbidden charioteer in the western light.","The scene moves from a private visit to a public commission. Gisel’s escape and the return to the Aldwood intervene."],
    ["Sarantium","Back on the floor","X · A last step off the wooden base","Looking down he sees a woman in the doorway and decides to descend. Neither has to speak. His step onto the floor ends the book.","The artist climbs down the long ladder to the marble floor."]
  ]);
  walk(0,"birds","Zoticus and the birds","After hearing a voice from the east the alchemist travels with the queen for only part of her voyage.",[
    ["Zoticus’s farm","The distant cry","IV · The apple orchard in sunlight","Far from the fog, Zoticus hears Linon. Later a letter from Crispin helps him decide what remains to do."],
    ["Varena palace","The other errand","X · A summons on the morning of his decision","The queen’s request gives the old traveller a chance to plan two journeys at once.","A palace messenger interrupts preparations to leave the farm."],
    ["Mylasia","A passenger expected","X · The captain and his ship","Zoticus has looked over the ship that will carry Gisel out of Batiara. He has asked passage as far as Megarium.","Gisel and the alchemist travel separately to the port."],
    ["Megarium","Seven passengers","X · On the wet jetty","He watches the ship sail away and lifts a pack holding seven birds. Tiresa can still speak from inside it.","Gisel continues by sea while Zoticus lands in Sauradia."],
    ["Aldwood","The voices released","X · A return to the grove","He passes through the gates and takes the road with the forest to the north. The next account of the clearing leaves women’s voices free to say farewell.","Fields and the edge of the forest intervene. His line into the grove cannot be surveyed."]
  ]);
  walk(1,"fortress","Rustem on the king’s business","Trace the physician from one household under threat to another. He brings a reputation across the frontier and loses his escort within sight of a church.",[
    ["Uphill road","A case and a gift","I · The climb","The soldiers have led Rustem out of the village with the instrument recovered thanks to Shaski."],
    ["Fortress","The royal bed","I · The spoon and the arrow","The gift proves suited to the king’s wound. When the king is safe, the doctor’s memory of a smell puts a prince at risk.","The soldiers take Rustem from the road into the fortress."],
    ["Herb garden","Travel orders","II · Farewell on the path","After further visits to the royal patient, Rustem is ready to leave. He struggles to say goodbye to his son in the presence of the escort.","The physician has gone between fortress and house while Shirvan recovers."],
    ["Frontier","The escort turns","II · End of the soldiers’ journey","One experienced soldier goes farther in the guise of a servant. The physician’s own public story also conceals service to Shirvan.","Their journey to the frontier is compressed."],
    ["Sarnica","A visiting scholar","II · The governor’s audience and the guild","The doctors here receive a colleague who has already saved a king. He buys a text, orders a copy of another and gives lectures."],
    ["Deapolis","Two sets of papers","III · Customs on the southeast shore","Rustem deals with the officials before boarding. He carries papers for his companion as well as himself.","The account passes from the northern road to the ferry."],
    ["Harbour","The right foot","III · Off the ferry","He remembers which foot should touch the landing first. Moving away from the docks he imagines what his son would have made of the port.","The crossing goes by a wooded island and ends among crowded vessels."],
    ["Tavern lane","A faction challenge","III · On the ascent towards the forum","A demand to choose a racing color leads to a confrontation. Rustem loses his companion and receives help from a stranger.","They enter a quiet uphill lane on the way to the forum."],
    ["High platform","The apprentice returns","III · At the foot of the scaffold","Pardos climbs up to Crispin. Back below, the doctor and the apprentice explain the need to collect a body from the little church.","The men leave the body in a chapel and run through the city."],
    ["Shirin’s house","The accusation","IV · A father and son at the feast","At a celebration to which he has barely had time to come, Rustem recognizes the senator’s son and finds a way to approach his father.","The wedding brings the travellers to the dancer’s house."]
  ]);
  walk(1,"pupil","Pardos takes the winter road","The apprentice goes east because of what happened at the dedication. He discovers a place where his teacher has already made him useful.",[
    ["Memorial sanctuary","The empty place","II · A memory of the dedication","A substitute has died in Gisel’s place. Pardos walks out when the interrupted ceremony begins again."],
    ["Road chapel","An unexpected welcome","II · The question about Varena","He comes off the winter road to pray. The clerics want to know whether he knows the craftsman who has already seen the dome.","The walk east includes a night outside within hearing of the forest."],
    ["Tavern lane","A cry for help","III · From the chapel near the port","He leaves a different chapel in time to intervene in the attack on the two strangers. He thinks to save a distinctive sword.","His winter work finished, Pardos continues east in spring. The city scene resumes near the docks."],
    ["High platform","Words from home","III · A threat from above","He answers an insult with another that Crispin recognizes. At the top he reminds his teacher that a wedding is already taking place."],
    ["Shirin’s house","Company at the wedding","IV · The late party","Pardos has delivered a doctor into the same circle as the senator whose son the man has just met in the street."],
    ["The gallery","A night visitor","XIII · The two assistants","Pardos and Vargos approach the returning artist inside the sanctuary. This time he asks them to forget they saw him.","The view returns to the work site on the night of the assassination."]
  ]);
  walk(1,"race","Scortius and the last turn","The wound that should keep the driver out of the race changes what a successful finish will mean for his team.",[
    ["Shirin’s house","An ambush outside","VI · The young men below the balcony","A group out to serenade the dancer attacks the figure leaving her rooms. Cleander discovers whom they have struck."],
    ["Lodging","Help near the walls","VI · A difficult crossing of the city","The driver declines a visit to the senator’s family. Cleander takes him to the smaller house where the Bassanid is staying.","The two cross the city with the wounded man on foot."],
    ["Race tunnel","An unexpected visitor","X · Thenais before the start","The senator’s wife gets past a guard. In the passage below the stands the driver’s old attachment to her comes into the open.","He has left the doctor’s care against advice."],
    ["Hippodrome","Fourth place","X · Taras and the Whites","Scortius urges the young driver to finish ahead, lets the Whites through and blocks the Reds. His own place tells only part of the story."],
    ["Blues’ camp","The doctor remembers","XV · Shirin visits the patient","Scortius has survived the race. Rustem examines the wound during a visit from Shirin.","A litter was waiting after the race. The later scene finds the patient at the Blues’ camp."],
  ]);
  walk(1,"empress","Alixana leaves her name behind","What begins as a lesson in observing dolphins ends in a return without the imperial escort.",[
    ["High platform","An interruption","IX · The daughters on the dome","The empress interrupts work on the images of Crispin’s daughters and takes him away to see something he must know how to depict."],
    ["Open water","The moving models","IX · Watching over the side","The two watch dolphins surfacing beside the ship. Alixana has a second purpose for taking the artist out here.","A litter and an imperial vessel bring the two from the sanctuary to sea."],
    ["Prison island","The hidden danger","IX · Lecanus and the clearing","They encounter the household of the surviving son of Flavius. The threat to the empress comes from within her own protection."],
    ["Open water","Hair overboard","XI · In a rowing boat","The empress has left her cloak on the island. She cuts her hair with a borrowed knife and has the soldier discard the signs of his office."],
    ["Harbour","A solitary landing","XI · Among the small craft","She parts from the soldier and walks barefoot along the pier, ready to answer a sailor in language that fits her disguise.","She returns among working boats. The imperial ship docks separately."],
    ["Lodging","A visitor called Aliana","XIV · The search upstairs","Soldiers find Rustem with a woman who acts the part they expect. Before dawn he wakes to find his guest gone.","The path from the public dock to the doctor’s room remains concealed."],
    ["Old chapel","The voice at the door","Epilogue · The last stone","Crispin addresses the newcomer as Shirin. Alixana’s answer makes him turn on his ladder and see her looking from him to her portrait.","The intervening year and the routes she took to Varena remain outside the scene."]
  ]);
  walk(1,"queen","Gisel finds a way in","A public visit provides a pretext to see Crispin. Her next crossing of the sanctuary with him must leave as few traces as possible.",[
    ["Gisel’s house","At the walls","II · The solarium and the evening invitation","At her residence near the triple walls the queen recalls how she managed to see the man who knew her secret."],
    ["High platform","The royal visitor","II · A winter visit recalled","An interest in the great building gives the queen a reason to come. Climbing to see the artist gives rise to precisely the talk she wants.","The recollection takes the reader back to the winter visit."],
    ["Shirin’s house","A public meeting","IV · The wedding celebration","She meets Leontes and Styliane at the dancer’s house. Their invitation opens a way to the two sovereigns."],
    ["Palace","An expected guest","V · A royal interruption","Gisel senses that despite the forms of courtesy the imperial couple expected her arrival.","Leontes and his wife bring her to Valerius and Alixana."],
    ["Gisel’s house","A second request","XII · The night of the search","Gisel must reach the new ruler while his place and his marriage can still be contested. She needs someone who knows the way inside.","The action moves forward from the wedding to the night of the murder."],
    ["Sarantium","An unlit litter","XIII · The sanctuary entrance","Crispin directs the bearers across the city. Inside he has to dismiss two of his own assistants before they can go on.","The route under curfew is seen from scattered windows."],
    ["The gallery","A remembered knock","XIII · The low door","Across the marble floor they find the side gallery and the door opened for the old emperor at night.","The party walks under the scaffold to a side gallery."],
    ["Palace","Beside the dead","XIII · The Porphyry Room","A cleric admits them behind the altar. Once Crispin has gone the queen can address the man who now has the power to choose a consort.","The passage through the wall chapel leads into the precinct. The murder took place in a different tunnel."],
    ["Hippodrome","The name proclaimed","XV · The coronation","A public ceremony gives the city the names of its rulers. The queen has gained a crown by marrying Leontes.","The wedding and the ceremony before the people take place separately."]
  ]);
  walk(1,"doctor","Rustem finds a refuge","A search for a runaway patient opens a family’s house to the physician. By next morning he needs a different protector.",[
    ["Lodging","A missing patient","VIII · The driver leaves","Scortius has gone against orders. The doctor who said he would have no further responsibility for him sets out after him."],
    ["Bonosus’s house","Permission to go","IX · The morning room","Rustem wants Cleander for a guide. Thenais arranges places for them and decides to join the party herself.","The physician seeks out his host’s family in their own house."],
    ["Hippodrome","The senator’s seats","X · Introductions in the crowd","Thenais introduces her companion to the people around her. The doctor has found his way into a gathering with strict social conventions.","The guide goes ahead to make arrangements."],
    ["Lodging","His family at the door","XIV · The turn of the stair","After hiding the emperor’s widow he finds his own wives and children downstairs. The death of Thenais changes where he can ask for shelter.","Night brings the doctor home. The search and the arrival of Vinaszh follow."],
    ["Blues’ camp","An offer of work","XIV · A request for protection","A guarded headquarters may be safer for Bassanids in wartime. He offers his professional help and later receives a golden rose here.","A message sent through the steward secures a new place for the household."],
    ["Esperana","The western household","XV · A future beside the rose","The family will take the rose to a country that needs doctors. Two wives, children and four former soldiers depend on him. He will give Issa the rose on her wedding day.","A look forward skips the journey by sea and the dates of settlement."]
  ]);
  walk(1,"homeward","Crispin comes home","A commission ends and gifts come due. His last two panels give a different kind of space to people he has known.",[
    ["Palace","The change of reign","XIII · A bed in the palace","After leaving Gisel with the chancellor he spends a night in the palace, close to people whose future is being decided."],
    ["High platform","The decree","XV · The new emperor at the sanctuary","Leontes comes to the building. His policy dooms the human images on the dome, yet Crispin goes on working.","The visitors meet below the dome after the palace night."],
    ["Blues’ camp","A name from a list","XV · The consultation rooms","Crispin tells Rustem someone had given him his name before he came east. Their chance to become better acquainted is passing.","The artist visits the physician before leaving the city."],
    ["Palace","A king’s likeness","XVI · The farewell to Gisel","The empress shows him an object bearing Hildric’s face. Access to a prisoner will depend on that likeness.","Other farewells intervene before the audience with his former queen."],
    ["Prison island","The last visit","XVI · The room full of light","He finds Styliane in the house her brother occupied. The room is bright although she can no longer see him.","Gisel has arranged permission for a visitor carrying the token."],
    ["Harbour","The stern view","XVI · The ebb at dawn","A ship obtained through the senator takes him past the defenses of the harbor. At the turn to the west the sunrise hides the city.","The night visit ends before the morning departure."],
    ["Memorial sanctuary","The waiting packet","Epilogue · Martinian at the gate","Couriers have been waiting for his arrival. A letter from Gisel explains why the promises made before his journey have been kept.","The account cuts from the ship at sea to Martinian waiting near Varena."],
    ["Old chapel","Two walls","Epilogue · The chests and the ladder","Beside the larger sanctuary he opens chests of glass. Here he will set the new imperial couple opposite the old and hear the voice of a woman he thought dead.","The two craftsmen walk into the older building to open the numbered locks."]
  ]);
  walk(1,"crown","Leontes takes the purple","One passage ends a reign. The new ruler must still decide what will become of the empire’s churches and his own marriage.",[
    ["Palace","The stair","XI · Below the imperial palace","Pertennius expects to have to look for the general. Leontes is already coming down the stairs with soldiers."],
    ["Palace tunnel","A cloak over the dead","XI · Beyond the bend","Ignoring the warning from his secretary, Leontes goes in, covers Valerius and finds his wife beside Lysippus."],
    ["Palace","An audience by the bier","XIII · The decision and the summons","Gisel has come in. Her offer makes it possible for the general to face what his wife has done."],
    ["Sarantium","A request granted","XV · The petition for a roadside chapel","At the Great Sanctuary Leontes lets the distant mosaic decay at its own pace. Crispin knows what Pardos did there in winter.","The interview shifts to the floor under the dome."],
    ["Hippodrome","The third Valerius","XV · The names ring out","The crowds who come here for the races see the new emperor in the box beside Gisel.","The ceremony follows the palace wedding by a change of scene."]
  ]);
  return {
    ...series,id:series.companion,name:"Roads to Sarantium",sources,anchors,
    note:"Varena and Kerakek frame the Great Sanctuary. Below, read the imperial road west to east under the Aldwood, the city as a directory of scenes, and the physician’s journey from right to left. The water strip groups separate voyages including the later crossing west to Esperana. Distance, street positions and buildings are schematic. Breaks change scale or skip stretches of travel.",
    geography:{chart:"land",climate:"none",survey:true,cartouche:[229,38],panels:{x:[460,875]}},
    land:{coast:[]},scene:art,
    places:{
      settlements:{
        "Varena palace":stop("palace",0,116),"Crispin’s bed":stop("home",0,30),
        "Memorial sanctuary":stop("memorial",0,34),"Sarantium":stop("city",0,30),
        "Teaching room":stop("lesson",0,27),"Herb garden":stop("garden",0,31),
        "Dusty road":stop("road",0,30),"Uphill road":stop("climb",0,47),...roads.pins
      },
      titles:{
        "Gisel’s reward":[327,227,0,17,"plain"],"The glass torch":[335,412,0,15,"plain"],
        "Batiara":[77,637,0,16,"polity"],"Sauradia":[251,630,0,20,"polity"],"Imperial road":[235,870,0,17,"plain"],
        "Great Sanctuary":[667,83,0,23,"polity"],"Three walls":[667,452,0,17,"plain"],
        "Kerakek":[1135,53,0,23,"polity"],"Shaski listens":[1264,216,0,16,"plain"],
        "The instrument":[1008,218,0,16,"plain"],"Garden gate":[1165,286,0,16,"plain"],
        "North wind":[997,430,0,16,"plain"],"The eastern road":[1140,624,0,19,"polity"],
        "Sea passages":[1158,778,0,19,"polity"]
      },
      regions:{"Varena":panel(0,0,460,960),"Imperial city":panel(460,0,875,960),"Kerakek":panel(875,0,1400,960)}
    },passages,books
  };
}

function write(dir, {anchors, ...sheet}) {
  const { spec } = writeSheet(dir, {...sheet, sources:sheet.sources.filter(s=>s.startsWith("https://")),
    geography:{...sheet.geography, sources:sheet.sources}});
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
  b.card("climb",1175,862,316,"He leaves again","Uphill with the soldiers","End of the author’s selection",
    "Rustem avoids another ominous gesture. He can picture the boy still standing there without looking back.",26,{shape:"round",tint:"teal"});
  b.link("pages","reeds","Departure","Instructions to Bharai and garden pause",
    "Rustem leaves the students instructions before he follows the soldiers out.");
  b.link("reeds","out","First crossing","The first step with his right foot","Rustem goes through the gate before checking the air for birds.");
  b.link("out","gift","Second crossing","Shaski calls out","Rustem re-enters the garden to take the instrument from his son.",{tint:"red",weight:5});
  b.link("gift","climb","Third crossing","Departure in the rising wind","With the instrument in hand, Rustem leaves the garden for the second time.");
  b.link("mat","gift","A listener acts","The mat and the word arrow",
    "The child outside the formal lesson hears what matters in the summons. His attentiveness may be enough to explain his choice.",
    {onFocus:"gift",line:"dotted",tint:"red",label:"he heard “arrow”",size:18,side:"above"});
  // Keep the interrupted gate bars aligned to the three diagonal arrows.
  // Shorten the two opening registers to leave room for the returns below.
  const compress = y=>157+(y-150)*.73;
  for (const m of spec) {
    if (m.at && m.at[1]>150) m.at[1]=compress(m.at[1]);
    if (m.points) m.points=m.points.map(([x,y])=>[x,compress(y)]);
    if (m.box) {
      m.box[1]=compress(m.box[1]); m.box[3]*=.74;
      m.size=Math.min(24,m.size);
    }
    if (m.r) m.r*=.77;
  }
  rule([[47,736],[1353,736]],2);
  words(701,763,"Later exchanges   ·   Arrows follow what passes between people",18,"heading");
  function later(v,id,x,y,title,text,loc,note,tint) {
    add({mark:"card",id,books:[titles[v]],...primary(v,loc,note),box:[x-130,y-29,260,58],
      shape:tint==="red"?"page":"round",tint,title,text,size:21});
  }
  function transfer(v,from,to,name,loc,note,tint) {
    add({mark:"link",id:from+"-"+to,books:[titles[v]],...primary(v,loc,note),
      from,to,name,tint,weight:3.2,arrow:"end"});
  }
  const row = (v,key,x,y,c1,c2,l,tint) => {
    later(v,key,x,y,...c1,tint);
    later(v,key+"-end",x+365,y,...c2,tint);
    transfer(v,key,key+"-end",...l,tint);
  };
  row(0,"guess",180,809,
    ["Alixana guesses","A wedding could avert a war","VIII · A question before she leaves",
      "The empress turns back at the moment Crispin expects to be alone with the emperor. She can pose the question Gisel intended to keep from her."],
    ["Valerius listens","Crispin keeps silent","VIII · A wager between the rulers",
      "The emperor hears a possible solution from his wife. The artist offers no confirmation. When he finally speaks, he makes his own argument about the impossibility of holding Batiara by force."],
    ["A proposal reconstructed","VIII · What the empress says",
      "The speaker here is Alixana. The silence of the man entrusted with Gisel’s words matters as much as the accuracy of the guess. The broken line above remains conditional."],"teal");
  row(1,"spoon",859,809,
    ["Rustem’s teacher","A gift from Ispahani","I · The sheath at the gate",
      "Shaski recognizes a use for an object once given to his father by another teacher. Two lessons converge at the gate, although only Rustem had been formally trained."],
    ["Rustem operates","The spoon catches the point","I · At the fortress bed",
      "Rustem recalls the teacher who would take pride in his work. The metal head of the hunting arrow comes out with the instrument brought by his son."],
    ["From a teacher into practice","I · The instrument and its inscription",
      "At the king’s bedside a word engraved on the instrument connects Rustem’s hand with the country of his earlier learning. Later he tells Shaski that he chose correctly."],"teal");
  row(1,"crown",180,893,
    ["Gisel signs","An imperial promise kept","Epilogue · The letter at the end of the packet",
      "The queen who once offered wealth has become empress by a route neither she nor the artist laid out in Varena. She credits the artist’s contribution and cites her father’s standard for keeping a promise."],
    ["Crispin receives","Deeds in his own name","Epilogue · The men at the gate",
      "An imperial courier and a second official have waited for the artist. The papers establish title to property. Crispin speaks of shared good fortune, though his partner’s name is absent from the deeds."],
    ["What the first scroll promised","Epilogue · Martinian counts the documents",
      "The original parchment set out a prospective reward. This packet actually conveys property. Martinian’s question also elicits the omission of a wife from what was sent."],"red");
  row(1,"glass",859,893,
    ["A second note","Gisel signs without a title","Epilogue · The first chest",
      "The language changes in this note. Written in Rhodian, it conveys protection for the images the artist may choose to make at the burial place of her father, within stated limits."],
    ["Two portraits","The old chapel in Varena","Epilogue · Above the doors",
      "The material in the chests makes two court scenes possible. One shows Gisel with the new emperor. The other gives the dead ruler and his vanished wife the central places."],
    ["Glass for another sanctuary","Epilogue · The numbered locks",
      "Martinian first imagines coins or gems. The glass that fills the chests brings the two artisans a medium finer than the supply they once had to work with in Varena."],"red");
  const used = [...new Set(spec.flatMap(m=>m.refs || []))].sort((a,b)=>a-b);
  for (const m of spec) if (m.refs) m.refs=m.refs.map(i=>used.indexOf(i));
  return {
    ...series,id:"sarantine-mosaic-gifts",name:"The seal and the gate",sources:used.map(i=>sources[i]),
    note:"The first rows hold the action at each chapter opening. Teal follows speech and movement. Red marks a transfer to the reader or the waiting hand. Select the diamond to trace the listener. Four pairs below show what reaches the court, the patient and the old chapel.",
    geography:{chart:"diagram",archetype:"board",cartouche:[217,95],spec},
    books:[book(0),book(1)].map(b=>({...b,sources:b.sources.filter(s=>used.includes(sources.indexOf(s)))}))
  };
}

// Each step is one disclosure in the novels. Reading order lets us date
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
  const prelude = [
    ["thought","vacancy","Apius","Prologue · An empty throne before dawn","Three officials weigh the consequences of a death in the Porphyry Room. Apius has no living son. His nephews have already lost their chance to succeed him."],
    ["feet","commander","Orders","Prologue · The walk to the barracks","Valerius goes out first. His orders for Leontes seem to meet a sudden emergency, but the commander has rehearsed them long before the news could reach the soldiers."],
    ["voice","candidate","Flavius","Prologue · A name in the Hippodrome","A cry for Flavius Daleinus arises in several parts of the crowd. The apparent agreement will last only until word of his fate reaches the stands."],
    ["hands","burning","Street fire","Prologue · What happened to the procession","The attack with fire has killed the candidate and some of his family. Neither the clothes nor the number of the killers can be established from the competing accounts."],
    ["voice","acclaim","Valerius I","Prologue · The soldiers’ choice","The guards supply a new name when the first one fails. In the public version of events the commander is reluctant to take the throne."],
    ["thought","nephew","Petrus","Prologue · An invitation to dinner","The new ruler’s reflections give his nephew a large share of the credit for this morning’s change of government. When they are alone the two can discuss Aliana and the law against marrying an actress."],
    ["hands","post","A permit","I · The Imperial Post under Valerius II","The nephew now rules under his uncle’s name. The machinery of his government can bring an artisan from a country ruled by the Antae. A document for Martinian will end up in his partner’s hands."],
    ["thought","plague","Ilandra","I · A voice in the old tune","Music brings back Ilandra’s singing. Plague has taken Crispin’s wife and both daughters. Gisel knows enough of this history to understand the question he will ask about the value of property."]
  ];
  const road = [
    ["hands","orchard","Road marks","II · Zoticus in the orchard","The alchemist marks a map for the traveller. He can also give him names to ask for on arrival. One belongs to the daughter Zoticus has never seen."],
    ["voice","sparrow","Linon","II · The bird on the branch","The little sparrow looks like a piece of craftsmanship. Crispin can hear a woman speak. The ability to hear her will matter again long after the two have parted."],
    ["feet","guide","Vargos","III · At Lauzen’s inn","A new travelling companion joins Crispin beyond the markers. Hiring someone who knows this stretch of road seems a simple precaution after travelling with a cleric."],
    ["voice","girl","Kasia","III · A question before the bath","At Morax’s inn the man travelling under another man’s name asks a serving girl to tell him her own. She has reason to fear what will happen the following day."],
    ["thought","child","A likeness","III · What Crispin sees in her face","He recognizes the look his elder daughter gave him as her mother was dying. His impulse to save Kasia is complicated by the suspicion that he wants something for himself too."],
    ["hands","price","The bargain","III · The papers from Erytus","Erytus gives Crispin the documents that make Kasia the property of Martinian of Varena. The buyer has used the name on his permit. Now he has to get her through the Day of the Dead alive."],
    ["feet","dogs","Hounds","IV · Off the road","Vargos has chosen to come despite the danger. He leads the company away from the road across a narrow bridge. Dogs follow them into the fog beyond the ditch."],
    ["thought","bison","The zubir","IV · An animal in the field","Vargos can name the bison in front of them. The stablemaster who came in pursuit of Kasia has encountered it first. What remains of him becomes visible on the return journey."],
    ["voice","release","The glade","IV · Linon’s request","Crispin has followed the animal into the Aldwood. Linon believes she is the one it wants. She asks him to leave her here and go, even though he now understands there is a woman to abandon."],
    ["hands","earth","Set down","IV · On the ground in the clearing","He puts the bird down and has to let the others help him away. The small contrivance from the orchard will never reach the city in his baggage."],
    ["voice","distant","Far away","IV · Zoticus among the apple trees","In sunlight far to the west, the maker hears the voice of the woman he sent away. This return to the orchard gives her call a reach no traveller could measure."],
    ["thought","chapel","Jad’s face","V · The battle on the roadside dome","Kasia sees doubt in Jad’s face where the mosaic shows a god doing battle. The craftsman looking up with her must consider how long this extraordinary image will survive."],
    ["hands","carullus","A blow","V · A soldier on the road","Crispin strikes the officer who will escort him to the capital. By the time Kasia sees him brought back from dinner by men of the Fourth, the cause of his helplessness has changed."],
    ["voice","grain","Winter grain","V · The fire in the next inn","Kasia tells him how a household that had lost two men to plague faced a winter without bread. The sale to traders was discussed at home before anyone paid for her."],
    ["thought","dream","The dream","V · A change in the sleeper’s vision","The animal from the wood recedes in sleep. Ilandra can approach. The dream brings the journey and the family left behind into the same field of vision."],
    ["feet","free","Escort","V · The business of the Post","The party continuing east can now travel with a tribune. Official arrangements change both Kasia’s status and Vargos’s obligations before they go through the gates."],
    ["voice","customs","Crispus","VI · The answer at the wall recalled","Carullus has arranged the escort for the man named in the permit. At customs the artist uses his own name. His companions get an explanation over supper near the Hippodrome."],
    ["feet","stand","Race day","VI · The approach to the starting gates","Vargos, Carullus and Crispin enter a world in which the order of the teams at the start matters to a huge crowd. Betting on a driver is one way to learn what these people see."],
    ["hands","technique","Laying glass","VII · A question before the two thrones","Crispin defends the technique of his trade under questioning. The emperor and empress can see what sort of man has come to them under the name of another artisan."],
    ["feet","knife","Scortius","VIII · The portico after the attack","The driver running with a knife has injured his ankle. His name and the protection he claims for the men at the unfinished sanctuary help to turn their attackers away."],
    ["thought","answering","A guess","VIII · Alixana turns back to the messenger","In the imperial couple’s presence the empress works out what the queen of the Antae could offer her husband. The messenger’s silence protects very little by this point."],
    ["voice","rhodias","Rhodias","VIII · Two views of the west","Crispin questions whether force could hold Batiara. Valerius sees a lost part of his empire. The emperor’s geographical argument bears directly on the fate of the queen who sent Crispin."],
    ["voice","charge","Styliane","IX · A night visitor","The strategist’s wife holds the emperor responsible for her father’s murder. Her certainty about the street fire of the Prologue sharpens a threat that the records of that morning could never resolve."],
    ["hands","second","Knock again","IX · Outside Shirin’s door","A bird speaks after the door shuts. Crispin can leave his visit to the dancer at that or knock again and admit he heard the voice. He goes back."],
    ["hands","decoy","The sword","X · The dedication in Varena","Agila strikes the figure in the queen’s place. The ceremony resumes on Eudric’s order after further deaths. The young mosaicist Pardos has seen enough to leave."],
    ["feet","sailing","At sea","X · The ship out of Mylasia","While the dedication goes ahead, Gisel is already on the ship that Zoticus helped arrange. What looks like a successful attack in the sanctuary has killed the wrong woman."],
    ["voice","goodbye","Farewell","X · From the jetty to the Aldwood","Zoticus gets off at Megarium carrying seven birds. The account of what happens in the wood brings back Linon’s voice among those of the women who can at last say goodbye."],
    ["hands","drawing","Charcoal","X · The design spread out for judgment","A bull in the drawing demands an explanation. The image of the capital seen from the water will lie beneath the figure of its god. The design gains approval."],
    ["thought","unseen","A missing god","X · The light on the west side","High under the dome he imagines an effect of sunset that could suggest the forbidden Heladikos by an absence. The zubir can go among the animals. People he has lost can have faces here."],
    ["feet","descent","Down","X · The woman at the silver doors","From the platform he sees a woman looking up. No words pass between them. The long descent by ladder ends with one more step from the wooden base to the marble floor."]
  ];
  const service = [
    ["hands","spoon","A spoon","I · The arrow in Shirvan’s body","The forgotten instrument fits the task for which the soldiers came. Shaski has brought him a tool made for the very difficulty his father now faces."],
    ["thought","poison","An odor","I · The physician’s memory of the prince","An odor on a prince’s hands gives Rustem grounds to suspect more than a hunting accident. Speaking in a room full of powerful men puts his own life in the balance."],
    ["hands","murash","Murash","I · The prince draws a knife","The commandant Vinaszh acts when the king’s son produces a blade. Shirvan survives both the arrow and the discovery of what a member of his household was ready to do."],
    ["voice","reward","Promotion","I · A reward deferred to midsummer","Shirvan can raise the physician’s caste. He can also decide which wife may rise with him. Jarita and her daughter Issa would have to go to another man."],
    ["feet","commission","A mission","I · Orders before Rustem can go home","The ceremony must wait. Shirvan wants his physician in Sarantium. Rustem’s departure is urgent even though he must still attend the patient who ordered the journey."],
    ["voice","thanks","Well done","I · The return to the lamp-lit house","The boy has waited up for him. Rustem finally tells Shaski what his intervention meant. Both mothers take him by the hand, still together as they lead him off to sleep."],
    ["hands","winter","Pardos","II · The winter commission on the road","An account of Pardos at work reaches back to the day he left the dedication. The priests of the little chapel recognize the name of his teacher and give him the chance to repair their mosaic."],
    ["thought","wives","Katyun","II · Before the escort leaves","Rustem had prepared himself to console Jarita. His other wife’s distress is harder for him to understand. Advancement at court would require more than a change of residence."],
    ["feet","scholar","Sarnica","II · A celebrated colleague","The soldiers turn back at the frontier with one exception. A visit to the local doctors gives Rustem time to buy a text and teach. His genuine interest in their work makes a convincing explanation of his journey."],
    ["voice","winterqueen","A visitor","II · Gisel’s climb in winter recalled","In the queen’s account of her first months in the capital, she goes up to Crispin. She can ask which sovereign guessed her message. A reputation for visiting the artisan serves a purpose of its own."],
    ["thought","bride","The bride","III · Kasia and the ceremony","Surrounded by people who would once have been impossibly remote, Kasia thinks about the farm she left and the god to whom she is about to make a vow. Her marriage to Carullus connects two worlds."],
    ["feet","ferry","Deapolis","III · Across the strait","The physician has papers for two people as he prepares to board the ferry. A short crossing takes him within sight of the island that will matter to the imperial couple on race day."],
    ["hands","challenge","A sword","III · The demand for a racing color","Rustem’s companion dies in the lane above the docks. Pardos comes to the rescue from a church and sees the importance of keeping the distinctive weapon."],
    ["voice","late","Too late?","III · A call from the scaffold","An exchange of insults makes the apprentice recognizable to the man above. Pardos reminds Crispin where he ought to be. The party bound for the wedding now includes a newly arrived physician."],
    ["feet","senator","At the feast","IV · Rustem recognizes Cleander","The doctor has walked into a gathering where the young man from the lane is present with his father. Rustem can take the matter directly to the senator."],
    ["hands","loaf","The loaf","IV · Strumosus and the wedding bread","The cook’s work brings a pair of rings to the wedding company. His knowledge of what comes to the house and who comes to eat will soon be useful in another way."],
    ["voice","questions","Pertennius","IV · A historian questions Crispin","The secretary wants to know about the animal in the wood. The interest of a man who keeps an account of public affairs gives the private experience an unexpected audience."],
    ["thought","guest","Expected","V · An invitation through Leontes and his wife","Gisel goes to see the emperor and empress in the company of the strategist and Styliane. The sovereigns seem prepared for an encounter that polite forms make look spontaneous."],
    ["thought","cook","A face","VI · The memory of Strumosus","The glimpse of a passenger in a covered litter brings back a face the cook should have no occasion to see in the capital. The exile Lysippus will appear in the tunnel."],
    ["feet","wound","Ambush","VI · Below the dancer’s balcony","A group of young men attacks someone leaving Shirin’s rooms. Cleander discovers that the wounded man is Scortius. This time a victim of street violence gets the young man’s help."],
    ["hands","patient","Treatment","VI · At the physician’s lodging","The driver refuses the destination Cleander first suggests. The alternative brings him to Rustem. A doctor who has just lost a companion to faction violence must try to save a racing idol."],
    ["voice","policy","The west","VII · The imperial couple and the expedition","Valerius still wants to recover the west. His conversation with Alixana about the campaign also raises the succession. There is no son to inherit what the emperor means to conquer."],
    ["feet","frontier","Orders east","VII · Preparations in Shirvan’s court","The king who sent the doctor to Sarantium has military preparations of his own to make. His interest in the queen of the Antae extends the contest far beyond her kingdom."],
    ["thought","novice","Taras","VIII · The Blues before the start","The young driver from Megarium has the silver helmet. The team’s established champion is in no condition to race. Taras has been training with Astorgus for this chance."],
    ["feet","missing","Gone","VIII · A patient leaves his bed","Scortius will race despite the doctor’s objections. Rustem has every reason to wash his hands of the matter. Within hours he will be looking for a guide to get him into the stands."]
  ];
  const uprising = [
    ["hands","faces","Daughters","IX · Interrupted at work","Crispin is giving his dead children a place on the dome when Alixana interrupts him. Her excuse for taking him away from the work is that there is something he cannot yet know how to depict."],
    ["feet","boat","Dolphins","IX · Over the side of the imperial ship","From the deck the empress shows him dolphins moving through the water. The ship is also taking them to a place where a member of the Daleinus family has been living under guard."],
    ["thought","island","A prisoner","IX · Lecanus in the clearing","The face of a survivor brings home what the attack on Flavius did. The events on the island leave Alixana with reason to doubt her own guards."],
    ["voice","permission","A request","IX · The doctor seeks a guide","Rustem approaches Thenais about the restriction on Cleander. Her solution will get both men into the Hippodrome and let her do something she would otherwise have had no opportunity to attempt."],
    ["feet","tunnel","Thenais","X · Before the chariots emerge","The senator’s wife gets past a guard to reach Scortius in the tunnel. Here the cost to her of the wedding visit to the dancer’s house becomes clearer."],
    ["hands","reins","The turn","X · Two teams meet wheel to wheel","Scortius moves across the field. Taras understands the move in time for the pair to exchange positions at speed. The young driver then finds himself in a position to win."],
    ["voice","win","Go on","X · A shout to Taras","The boy slows and looks back. Scortius makes sure he crosses the line first. Taras of Megarium has won his first major race for the Blues."],
    ["thought","statues","Statues","X · The reach of the race record","The account looks forward over eighteen years and a tally of 1,645 wins. It reaches centuries farther to the overthrow of the three statues that will stand on the spina."],
    ["hands","block","Fourth","X · What the report misses","Scortius has let both Whites past him and blocked the two Reds. Fourth place looks very different when the finish is reconstructed in terms of the team’s interest."],
    ["feet","passage","Below","XI · The passage between palaces","Valerius encounters Styliane and her brothers. The presence of Lysippus explains the cook’s unsettling glimpse of a passenger. Lecanus has escaped from the island."],
    ["voice","order","Revenge","XI · The sister in the way","Valerius has counted on a reluctance to hurt Styliane. She urges Lecanus to remember their father and proceed. Family loyalty now makes the weapon more dangerous to the emperor."],
    ["hands","murder","The purse","XI · Fire in the tunnel","The attack costs Valerius his life. His last movements leave a trace of Styliane’s presence. That matters because the people who survive him will immediately begin deciding whose names to report."],
    ["feet","escape","Bare feet","XI · A boat and a small landing","Alixana has cut her hair and shed her insignia. Leaving the soldier who helped her, she comes ashore barefoot among the working boats. The imperial ship will arrive without her."],
    ["thought","record","Omissions","XI · Pertennius considers the future","The secretary understands the sort of history Lecanus wants. An account that leaves the surviving conspirators out could serve them in the reign of Styliane’s husband."],
    ["hands","cloak","Leontes","XI · The return through the passage","Leontes covers the dead emperor with his cloak and kills Lysippus. Husband and wife are left facing each other among the dead. The secretary sees more than he is expected to tell."],
    ["feet","home","An escort","XII · Cleander leaves the races","With help from Carullus and Kasia the senator’s son gets Thenais home through the disturbance. His attention turns to protecting his stepmother and sisters."],
    ["voice","memoirs","Forty years","XII · The future memoir","Cleander will place his coming of age on the day his stepmother took her life. Children will learn the words of the man who once led a violent party on the hill above the docks."],
    ["thought","riot","The riot","XII · The prefect’s reconstruction","The inquiry puts the outbreak of violence before the crowd learned of the emperor’s murder. An attack on a driver can set the city in motion without a change of ruler."],
    ["voice","vote","The vote","XII · The senators decide","Forty-nine men vote in favor and one abstains. Leontes has secured the succession. There is still time to change who will stand beside him at the public ceremony."],
    ["feet","litter","By litter","XII · An errand after dark","Shirin gets Crispin to the queen. Gisel needs more than company in streets under guard. She wants someone who can get her to the man the senators have just chosen."]
  ];
  const aftermath = [
    ["voice","heir","An heir","XIII · Strumosus and the wounded boy","The cook has no sons to succeed him in his profession. He pleads for Kyros as the boy who could have surpassed him. Rustem agrees to take one more patient before leaving the Blues’ camp."],
    ["thought","window","The window","XIII · A litter in the street","Kasia sees a party slipping through the streets after dark. An observer with a very different stake in the succession is also awake. The journey can be reconstructed from more than the bearers’ account."],
    ["hands","keys","Two keys","XIII · Under the scaffold and into the gallery","Crispin must get his assistants out of the way before he can lead Gisel across the sanctuary. His knowledge of the building includes the means to open a route normally reserved for the emperor."],
    ["voice","signal","Six knocks","XIII · A low door near the altar","Four quick knocks followed by two slow ones bring help from the other side. The side gallery gives the queen a way through the wall that even a loyal soldier might not think to watch."],
    ["feet","bier","The bier","XIII · In the Porphyry Room","The queen approaches the new ruler beside the body of the old. Crispin’s part is over. Gisel can now offer the west herself. Leontes calls for the woman whose marriage to him he means to end."],
    ["thought","search","The search","XIV · Soldiers at the physician’s door","Rustem’s visitor relies on the guards’ readiness to believe what they see. They leave the widow of Valerius in the doctor’s room. His part in her performance has exposed him to considerable danger."],
    ["hands","knocks","A reply","XIV · Elita at the door","Four quick knocks and two slow ones sound here too. Elita comes in. By the time a second visitor rouses the doctor before dawn, the two women have gone from his room."],
    ["feet","arrival","Reunion","XIV · At the bottom of the stairs","Rustem finds his wives and children in the entrance hall. Shaski seems to expect punishment. The boy has persuaded the commandant to undertake the journey from Kerakek."],
    ["voice","warning","A warning","XIV · Vinaszh explains the journey","Shaski’s dreams concern the destruction of places the household has left behind. His father has to find a safe place for them all in a city about to go to war with their country."],
    ["voice","ban","A decree","XV · An interview in the Great Sanctuary","Leontes intends to prohibit the kind of representation Crispin is making. The change of ruler has taken away the protection the artist thought he had secured for the dome."],
    ["thought","reprieve","Reprieve","XV · A plea for a distant image","Leontes consents to let time take its course with the roadside chapel. He does not have the artist’s knowledge of the repair Pardos carried out there over the winter."],
    ["hands","resume","He works","XV · Back on the platform","The artisan still has time to work on the images that will be lost. The question of what he can finish before leaving the city has become urgent."],
    ["voice","crown","Valerius III","XV · Public names in the imperial box","The people hear the names of the crowned pair. Valerius is again the name of the emperor. Gisel stands beside the man formerly known to the crowd as Leontes."],
    ["hands","rose","Gold rose","XV · The doctor alone with a note","After a series of visitors Rustem has time to open a sealed message and examine a rose of gold. He is suddenly sure he will never see Alixana again."],
    ["thought","west","Esperana","XV · The doctor’s future household","In a glimpse of years still to come both wives have travelled with the doctor. He will give Issa the rose when she marries. He keeps the message all his life."],
    ["feet","fleet","The fleet","XVI · The changed destination","Ships prepared for a western war go east and north. Shirvan counted on the western expedition to draw strength away from his frontier. Leontes has the means to move forces by sea."],
    ["voice","stay","Goodbyes","XVI · Carullus and Kasia","The newly married officer will stay behind. Before leaving Crispin can see the two together. The fate of the young woman at the posting inn has become part of the life of the capital."],
    ["hands","token","Hildric","XVI · Permission from the empress","Gisel puts the likeness of her father to a new use. The token gives Crispin access to an island prisoner whose fate is one of the costs of her own elevation."],
    ["feet","islet","Daylight","XVI · The room on the island","Crispin finds Styliane where her brother once lived. She has been blinded. The light in the room and the small blade he puts within her reach give this farewell its particular cruelty."],
    ["feet","stern","At dawn","XVI · The turn to the west","Crispin watches the city from the stern. Sunrise prevents a last clear view when the ship changes course. The next account of the voyage will come from a man waiting for him."],
    ["voice","deeds","The deeds","Epilogue · A letter read at the gate","Martinian discovers that every document grants property to Crispin. Gisel’s letter explains her payment by recalling the standard set by Hildric. The artisan still speaks as though they shared the gift."],
    ["hands","chests","Fine glass","Epilogue · Numbered locks in the older chapel","The chests hold glass of a quality the partners once lacked. A note in Rhodian allows subjects the new emperor has forbidden elsewhere, within limits concerning Jad and Heladikos."],
    ["thought","panels","Two courts","Epilogue · The facing panels above the doors","The placement lets the visitors to the chapel see both reigns. The old emperor and the wife who vanished are as visible in Varena as the living pair whose authority now protects the work."],
    ["voice","recognition","Alixana","Epilogue · The last stone and a voice","Crispin thinks he is addressing Shirin. The answer makes him turn. Alixana can now look from the artist on his ladder to the portrait he made in the belief that he had lost her."]
  ];
  const groups = [
    [
      ["Accession","The name Valerius","Prologue–I","A death, a managed acclamation and a private conversation set up a reign. Years pass before the Post can carry the nephew’s invitation to Varena.",prelude],
      ["Varena","Before the news","I","The reward follows the words for Valerius. Crispin’s choice precedes the apprentices’ report.",readings[0]],
      ["Aldwood","A voice in the wood","II–IV","The little bird links two places far apart. Follow the change from a voice only the artist can hear nearby to the cry that reaches its maker.",road.slice(0,11)],
      ["Eastward","The travelling artist","V–VII","A chapel prompts questions about what a face can show. By the end the traveller is arguing about how to make one before the two most powerful people in the city.",road.slice(11,19)],
      ["The dome","The price of secrecy","VIII–X","The visit to court brings an unexpected listener. In the west an attempt to kill Gisel falls on her substitute. The last descent in the east needs no spoken summons.",road.slice(19)]
    ],[
      ["The gate","The word he heard","I","A soldier’s word comes back in Shaski’s voice. Count Rustem’s three passes through the gate.",readings[1]],
      ["Shirvan","Two sons at a sickbed","I","The king’s son can be brought to account for endangering his father. The doctor’s son is waiting up to learn whether his own father needed the instrument.",service.slice(0,6)],
      ["Wedding","Travellers meet","II–V","A winter repair delays Pardos just long enough to meet the physician. A wedding in the dancer’s house brings the man from the lane within reach of his victim.",service.slice(6,18)],
      ["The Blues","The missing driver","VI–VIII","From a secret return in a litter to a man leaving his sickbed, the events before the races are only partly visible to the public.",service.slice(18)],
      ["The race","A result that conceals a victory","IX–X","The day begins with an interruption on a scaffold and a visit to a senator’s house. The standings cannot explain why finishing fourth meant so much.",uprising.slice(0,9)],
      ["Revolt","Who can tell the story?","XI–XII","The tunnel, the harbor and the investigation of the riot supply different answers to the question of when the city knew the emperor was dead.",uprising.slice(9)],
      ["Night","Four quick and two slow","XIII–XIV","The same pattern of knocks admits a queen to the palace precinct and a servant to a physician’s room. By dawn two households have changed beyond recognition.",aftermath.slice(0,9)],
      ["Coronation","What survives the decree","XV","A roadside image may survive, the imperial commission will be lost and the physician can carry a small gift away with him.",aftermath.slice(9,15)],
      ["Home","Images in the west","XVI–Epilogue","A father’s portrait gains access to a prisoner. The portraits in his chapel give two emperors and their wives a place in a country the fleet has left in peace.",aftermath.slice(15)]
    ]
  ];
  const events = [], books = [], segments = [], eras = [], ticks = [];
  for (const [v, journeys] of groups.entries()) {
    const segment = sections[v], t0 = events.length;
    const routes = journeys.map(([label,name,time,note,rows])=>{
      ticks.push({t:events.length+rows.length/2,label,major:true,segment});
      const refs = new Set();
      for (const [track,id,caption,loc,detail] of rows) {
        const opening = rows===readings[v];
        const citation = opening ? scene(v,loc,detail) : primary(v,loc,detail);
        if (id==="plague" || id==="call") citation.refs.push(v+2);
        for (const i of citation.refs) refs.add(bookRef(v,i));
        events.push({id,name:caption,track,t:events.length+.5,segment,era:segment,books:[titles[v]],
          date:opening ? "I" : loc.split(" · ")[0],major:true,kind:"milestone",...citation});
      }
      return {name,note,time:/^[IVX]+$/.test(time) ? "Chapter "+time : time,stops:rows.map(r=>r[2]),refs:[...refs]};
    });
    const t1=events.length;
    segments.push({id:segment,t0,t1,mode:"linear",weight:t1-t0,...(!v && {breakAfter:true})});
    eras.push({id:segment,t0,t1,segment,label:titles[v],kind:"era"});
    books.push(book(v,routes));
  }
  function echo(v,from,to,label,loc,note,kind) {
    return {from,to,label,shortLabel:label,kind:kind||"convergence",books:[titles[v]],
      ...(kind?primary(v,loc,note):scene(v,loc,note))};
  }
  const links = [
    echo(0,"answer","choice","Remembered","Gisel’s answer and the last darkness","He traces his decision to her answer about a second wife."),
    echo(0,"report","suspect","Suspicion","Sunrise report and Crispin’s conclusion","Crispin supplies a motive for the deaths. The apprentices supply the news."),
    echo(0,"release","distant","Heard","IV · The glade and the orchard","A change of scene carries Linon’s voice from the forest to Zoticus. He hears her while there is still sunlight on the farm.","convergence"),
    echo(0,"decoy","sailing","Meanwhile","X · The departure from Mylasia","The news about the queen’s voyage changes the reader’s understanding of the figure struck down at the dedication. The scenes overlap in time.","convergence"),
    echo(1,"arrow","call","Repeated","The summons and Shaski’s appeal","The soldier names the wound. Shaski repeats the word arrow to his father."),
    echo(1,"in","gift","In the garden","Return and transfer","Rustem crosses the gate before he takes the instrument."),
    echo(1,"gift","spoon","Extraction","I · At the bedside","The object delivered at the gate lets the physician remove the metal point of the hunting arrow. He confirms its use to Shaski later that night.","causal"),
    echo(1,"win","statues","Centuries","X · The account looks beyond the race","One win starts a career that can be measured in years. The statues stand long enough to make the same interval look very short.","time-jump"),
    echo(1,"home","memoirs","Later","XII · The memoir dictated four decades later","Cleander’s words about coming of age belong to the schoolchildren of a future generation as well as to the day he escorted Thenais home.","time-jump"),
    echo(1,"signal","knocks","The rhythm","XIII–XIV · At the gallery and Rustem’s room","Two doors open to the same sequence. The echo connects the two women negotiating the city by night, without establishing that they met.","convergence"),
    echo(1,"rose","west","A lifetime","XV · The flower at the daughter’s wedding","The young father becomes an old man in a few paragraphs. The gift passes on to his daughter while he retains the letter.","time-jump"),
    echo(1,"chests","panels","Materials","Epilogue · The two walls","The glass from Gisel’s chests and the authority of her note put the likeness of her predecessor above the doors of Hildric’s chapel.","causal")
  ];
  return {
    ...series,id:"sarantine-mosaic-timeline",name:"What the city hears",sources,books,
    note:"Read the chapter numbers across each reign. Follow a name, a carried object, an inference or a journey. The public result of a race and the public account of an assassination both leave out what some people saw.",
    geography:{
      chart:"timeline",archetype:"chronicle",cartouche:[700,38],calendar:"Reading order",
      chronology:{
        basis:"A step marks a disclosure. The first volume opens as Apius dies. The second begins at Kerakek and returns to the winter in Sarantium. Roman numerals locate chapters within each volume.",
        uncertainty:"Steps have no fixed duration. The apprentices report six deaths after Crispin decides, but the order of the deaths and his choice remains open. The investigation of the riot similarly separates an event from the spread of the news.",
        travel:"Count three passes through Rustem’s gate. Farther on, the action moves between the island, the Hippodrome and the tunnel during the same day. The break changes volumes.",refs:[0,1,4,5,6,7]
      },
      scale:{unit:"scene",xLeft:158,xRight:1360,segments,breakGap:20},axis:{ticks},eras,tracks,events,links
    }
  };
}

function kin() {
  const nodes = [], edges = [], unions = [], vignettes = [];
  const houses = [
    ["antae","The Antae","#806023"], ["imperial","The throne","#604987"],
    ["daleinoi","The Daleinoi","#893842"], ["mosaicist","The workshop","#994632"],
    ["kasia","Kasia’s kin","#446237"], ["bonosus","The senator","#38527b"],
    ["physician","Rustem’s family","#29685b"], ["king","Shirvan’s court","#744326"],
    ["birds","Zoticus’s kin","#6b4973"]
  ].map(([id,name,color])=>({id,name,color}));
  const bands = [
    ["court",26,395,92,330,"Two accessions"],
    ["fire",410,1374,92,330,"Fire and the Daleinoi  ·  Leontes marries twice"],
    ["artist",26,376,347,596,"The scroll and its heirs"],
    ["family",392,961,347,596,"Kasia  ·  The cost of winter grain"],
    ["senate",977,1374,347,596,"A divided household"],
    ["birds",26,377,613,887,"Two names for the eastern journey"],
    ["garden",393,949,613,887,"The physician’s household"],
    ["prince",965,1374,613,887,"The king and the commandant"]
  ].map(([id,left,right,top,bottom,label])=>({id,left,right,top,bottom,label}));
  const card = (house,id,x,y,name,epithet,evidence,w=126,major=false) =>
    nodes.push({id,name,epithet,house,at:[x,y],w,h:major?63:55,size:major?16:15,major,solid:major,...evidence});
  function tie(from,to,kind,label,note) {
    edges.push({from,to,kind,...(label && {label,pinLabel:true}),note});
  }
  function marry(a,b,note,children=[],label) {
    unions.push({partners:[a,b],kind:"marriage",note,...(children.length && {children}),
      ...(label && {label,pinLabel:true})});
  }
  function caption(name,at,text,evidence) {
    vignettes.push({name,...evidence,marks:[{at,text,size:15,italic:true}]});
  }
  const west = (l,n)=>primary(0,l,n), east = (l,n)=>primary(1,l,n);
  card("imperial","apius",119,162,"Apius","No living son",west("Prologue · In the Porphyry Room",
    "The ruler dies before dawn. His three nephews are already out of contention. A meeting of three officials beside the bed opens a vacancy that will be decided in front of the factions."),138);
  card("imperial","uncle",295,162,"Valerius I","Guard commander",west("Prologue · Orders for Leontes",
    "The commander leaves the death chamber first. His sister’s son has prepared him for the move from barracks to Hippodrome. He puts on a soldier’s show of reluctance before taking the throne."),148,true);
  card("imperial","empress",119,269,"Alixana","Once Aliana",west("VII · Looking up at the two thrones",
    "Crispin sees the empress who once acted as Aliana. The dance and the comic turns that Petrus recalled in the Prologue belong to the woman now able to invite a craftsman to speak freely in court."),138);
  card("imperial","valerius",295,269,"Valerius II","Once Petrus",west("I · Opening of the Imperial Post account",
    "The first Valerius is dead. His nephew has adopted his name and succeeded him. Years after their exchange about the law against marrying an actress, the new emperor rules with Alixana."),148,true);
  tie("apius","uncle","substitution","","Sailing · Prologue · News in the stands and the soldiers’ acclaim end the interregnum. The throne passes outside Apius’s family.");
  tie("uncle","valerius","kin","Sister’s son","Sailing · Prologue and I · Valerius compares his sister’s son with the exiled nephews of Apius. The Post chapter records his succession.");
  marry("valerius","empress","Sailing · I, Gisel’s question about children, and VII, the double audience. The imperial marriage makes the queen’s errand dangerous.");
  caption("The overture",[951,163],"Gisel’s offer first concerned Valerius II.",
    scene(0,"Crispin interprets the request","Gisel makes the lack of a child an argument for her secret proposal. Crispin understands how the wife of the intended listener might take it."));
  card("daleinoi","flavius",629,162,"Flavius Daleinus","A rival proclaimed",west("Prologue · Two versions of a morning",
    "The organized cries for Flavius come just as he and his escort are cut down by fire. Reports disagree on the attackers’ clothes, number and escape. His daughter’s later certainty goes beyond the public evidence."),172,true);
  card("daleinoi","eldest",488,271,"Eldest son","Killed in the fire",west("Prologue · The bodies carried home",
    "The procession included two older sons and a nephew. The account of the casualties distinguishes the dead son and cousin from a second son who survived with ruined sight."),126);
  card("daleinoi","lecanus",629,271,"Lecanus","The island exile",east("XI · Valerius recognizes the survivor",
    "In the tunnel the emperor remembers a boy so badly burned that death seemed to have taken him already. The survivor is here with his brother, sister and the weapon that destroyed their father."),124,true);
  card("daleinoi","tertius",769,271,"Tertius","Younger brother",east("XI · A step along the tunnel wall",
    "Lecanus calls to his younger siblings. Tertius works his way back to his brother, then runs from the tunnel before the heat rises for the last time. A palace report in XV tells Crispin of his execution."),124);
  card("daleinoi","styliane",909,271,"Styliane","First wife",west("IX · The visit to Crispin’s room",
    "Leontes’ wife turns a nocturnal visit into political argument. Her accusation against Valerius rests on what happened to her father. She also tells the Batiaran that her husband would obey an order to invade."),124,true);
  card("imperial","leontes",1085,271,"Leontes","Valerius III",east("XV · Names called at the Hippodrome",
    "The young officer who once received the first Valerius’s orders now takes the same regnal name. The voices at the races proclaim him beside a new wife, after the dissolution of his marriage to Styliane."),140,true);
  card("antae","hildric",1264,162,"Hildric","King of the Antae",scene(0,"The attempted bow",
    "The dead king’s sole surviving child receives Crispin alone. The artisan is already working on a sanctuary dedicated to the king whose throne she holds."),155);
  card("antae","gisel",1264,271,"Gisel","Queen to empress",east("XIII · Before the shrouded emperor",
    "Hildric’s daughter offers Leontes the west in person. Before he raises her from her knees he has asked what Lecanus could have managed from his island and ordered his own wife brought before him."),155,true);
  for (const [id,note] of [
    ["eldest","Sailing · Prologue · The family receives its dead after the street attack."],
    ["lecanus","Lord · IX · The ruined man on the island recalls the cost of the bid for the throne."],
    ["tertius","Lord · XI · Lecanus and his surviving siblings face Valerius together."],
    ["styliane","Sailing · IX · Styliane names the emperor as the man responsible for her father’s death."]
  ]) tie("flavius",id,"parent","",note);
  tie("hildric","gisel","parent","Daughter","Sailing · I · Gisel owes nominal allegiance to the east while ruling her father’s kingdom.");
  marry("styliane","leontes","Sailing · VII · They stand together in the audience chamber. Lord · XIII and XV · Leontes repudiates Styliane after the plot comes to light.",[],"First");
  marry("leontes","gisel","Lord · XV · The palace invitation and the public coronation establish this second union. The emperor originally approached by way of Crispin was Valerius II.",[],"Later");

  card("mosaicist","crispin",111,417,"Crispin","Caius Crispus",scene(0,"Answer about inheritance",
    "Houses and wealth would be welcome in most households. The mosaicist answers as a father with nobody left to inherit them. Gisel’s reply, as he recalls it in bed, helps decide him."),132,true);
  card("mosaicist","ilandra",286,417,"Ilandra","His late wife",
    scene(0,"The girls remembered · Hoyle’s opening portrait",
      "Crispin remembers his wife and children as he goes east. Hoyle identifies plague as the cause of their deaths. Earlier in the chapter a tune has allowed him almost to hear Ilandra singing again.",[0,2,4]),132);
  card("mosaicist","daughters",199,526,"Two daughters","Lost in the plague",west("III · The look on the inn girl’s face",
    "Kasia’s fear brings back the elder child’s expression as Ilandra lay dying. Crispin even questions his motives for intervening. The memory gives the promise of new wealth its bitter edge."),186);
  marry("crispin","ilandra","Sailing · I · Gisel knows his was a love match. In III the elder child’s face returns to him at the inn.",["daughters"]);
  caption("Who could inherit?",[200,577],"The deeds come to a bereaved father.",
    east("Epilogue · Martinian counts the deeds","Crispin includes Martinian when he speaks of the wealth. The documents give title to Crispin alone. Neither the partnership nor the phrase names a legal heir."));

  card("kasia","father",496,417,"Kasia’s father","Plague summer",west("IV · Family names recalled",
    "His death and his son’s leave a household of three facing winter. When Kasia tells the story by the fire in V she insists that the sale had been discussed before the traders arrived."),142);
  card("kasia","mother",694,417,"Kasia’s mother","Winter bargain",west("V · Questions beside the fire",
    "The buyers bring grain and coins. Her choice falls on the daughter she believes can survive away from home. Kasia answers Crispin’s angry judgment by explaining what hunger meant in their village."),152,true);
  card("kasia","brother",464,531,"Her brother","Beloved",west("IV · Their mother’s names for them",
    "The boy called beloved in the family dialect died with his father. Kasia can say what happened to them. She has no such certainty about the two who stayed behind."),120);
  card("kasia","sister",598,531,"Her sister","Beautiful",west("V · Why one sister left",
    "Kasia believes her mother saw a better prospect of marriage for the other daughter. She has no means of knowing whether her sister survived the winter bought with the proceeds."),119);
  card("kasia","kasia",733,531,"Kasia","Clever",west("IV · In Crispin’s second cloak",
    "The clever child of the three has survived a sale and an innkeeper’s control. The old household comes to mind as she tries to live through the Day of the Dead."),115,true);
  card("kasia","carullus",885,531,"Carullus","Tribune",east("III · The bride in a red sash",
    "The bride imagines living wherever the Fourth sends her husband. The same thought reveals how far she is from the farm where her mother and sister could never receive a wedding announcement by imperial post."),120);
  marry("father","mother","Sailing · IV–V · Kasia recalls her parents and their three children. Their marriage is inferred from the household.",["brother","sister","kasia"]);
  unions.at(-1).certainty = "inferred";
  marry("kasia","carullus","Lord · III–IV · Shirin receives the wedding party. At the banquet Strumosus has put two silver rings into a round loaf.");
  caption("An absent family",[863,423],"No letter home",east("III · Wedding morning","The route of the post omits the farm. Kasia regards the break as final. Her thought cannot establish two more deaths."));

  card("bonosus","bonosus",1078,417,"Plautus Bonosus","Senator",east("III · His son’s reason for attending",
    "His son pressed to join the wedding party. Bonosus has reservations about their hostess and knows what the invitation will cost his second wife. The boy soon provides another reason to regret coming."),172);
  card("bonosus","thenais",1284,417,"Thenais","Second wife",east("IX · A morning visitor",
    "Her husband has barred Cleander from the races. His stepmother discovers why the physician wants a guide, then arranges to go as well. Her interest in Scortius becomes clear below the stands."),142,true);
  card("bonosus","cleander",1042,531,"Cleander","Only son",east("VI · The fallen man in the street",
    "After a group of youths attacks a cloaked stranger, the senator’s son lifts the cloth and recognizes a driver. Fear of his father competes with the need to bring the injured man to a safe house."),110);
  card("bonosus","sisters",1169,531,"Daughters","Cleander’s sisters",west("VI · A walk to the small sanctuary",
    "The senator walks to prayers with his wife and unmarried daughters. Lord of Emperors XII returns to the family during another riot, when Cleander thinks of guarding his sisters and stepmother."),121);
  card("bonosus","scortius",1300,531,"Scortius","Driver",east("X · The dagger in the tunnel",
    "Thenais finds the driver before he races. What has been invisible across a crowded banquet becomes unmistakable here. In XV he asks Shirin about Cleander and learns what happened to the boy’s stepmother."),117);
  marry("bonosus","thenais","Lord · III · The boy stands between his father and stepmother in the receiving line. Her position in the family matters when Rustem comes to the house.");
  tie("bonosus","cleander","parent","","Lord · IV · The senator sends Cleander away before dinner to put right what he can of the day’s disaster.");
  tie("bonosus","sisters","parent","","Sailing · VI · The daughters accompany Bonosus to worship. The line from the father leaves their maternity open.");
  tie("thenais","scortius","bond","Attachment","Lord · X · The driver admits speaking her name at night. The exchange establishes their attachment, without a further marriage.");

  card("birds","zoticus",111,694,"Zoticus","Alchemist",west("II · Two names on paper",
    "Zoticus gives the traveller two names, a physician and a daughter. One relationship can be drawn across generations. The other name will acquire meaning for Crispin in a consultation room in the second volume."),134);
  card("birds","shirin",111,819,"Shirin","His daughter",west("II · A dancer’s address",
    "She writes to a father who says he has never seen her. He can give Crispin a street as well as a name. Her later household will have a place for the girl whom Crispin has yet to meet."),134,true);
  card("birds","linon",286,694,"Linon","A borrowed body",west("IV · A woman’s voice in the clearing",
    "The sparrow was one of the vessels made by Zoticus. The voice in the wood remembers a human death there. Linon’s bond with the alchemist differs from that of the daughter whose address he has just supplied."),142);
  card("mosaicist","martinian",286,819,"Martinian","Partner in Varena",east("Epilogue · Gold glass in an old church",
    "Martinian has exchanged letters with the alchemist’s daughter. He understands the loss on the imperial dome as he watches his friend begin to see possibilities in the arches of Hildric’s chapel."),143);
  tie("zoticus","shirin","parent","Daughter","Sailing · II · Her mother was Trakesian. Zoticus identifies Shirin as one of his children by the name and address he writes down.");
  tie("zoticus","linon","creation","","Sailing · II and IV · The alchemist fashioned the mechanical body. The human life that preceded it had ended in the Aldwood.");
  tie("shirin","martinian","bond","","Lord · Epilogue · Shirin’s letter about the eastern dome helps Martinian imagine what the new rules on images mean to his partner.");

  card("physician","zorah",667,675,"Zorah","Rustem’s father",scene(1,"Opening on the teaching mat",
    "Kay names Rustem as Zorah’s son before Shaski appears. The king will ask about the physician’s father after his own son lies dead on the floor.",[1,6]),155);
  card("physician","katyun",489,763,"Katyun","First wife",east("II · The prospect of Kabadh",
    "Shaski’s mother is eligible for elevation with Rustem. She is distressed by the thought of court life. A future the king counts as a reward threatens the household in which she wants another child."),142);
  card("physician","rustem",667,763,"Rustem","Teacher and father",scene(1,"The arrangement for Shaski and the farewell",
    "Rustem has bargained with both wives over his son’s place outside the curtain. He sees one supporting the other at the house door as he prepares to leave with the soldiers."),148,true);
  card("physician","jarita",849,763,"Jarita","Second wife",east("I · Terms beside the king’s bed",
    "Rustem thinks of Jarita and the baby as Shirvan proposes compensation and another husband. Her caste excludes her from the promised promotion. The arrangement contemplated here never becomes this family’s final shape."),142);
  card("physician","shaski",511,850,"Shaski","Listener at the gate",scene(1,"The separate mat and the handoff · Milicia on Shaski",
    "The seven-year-old repeats what the soldier said about an arrow. Milicia sees foresight in the boy. The later warnings are striking, although the choice of instrument alone could follow from listening closely.",[1,3]),166,true);
  card("physician","daughter",829,850,"Issa","Jarita’s daughter",east("I · A question about a child",
    "The infant in the doorway has a name. Rustem thinks of the child they call Issa when Shirvan asks about the wife he must give up. In XIV she is in her mother’s arms in Sarantium."),166);
  card("physician","sons",671,850,"Two sons","Born west",east("XV · The golden rose and the voyage",
    "The account looks forward to two further births after the family settles in Esperana. It does not distribute the new sons between the two wives. The middle descent therefore begins at Rustem alone."),123);
  tie("zorah","rustem","parent","","Lord · I · At the fortress Shirvan asks for the name of the man whose son has just saved his life.");
  marry("katyun","rustem","Lord · I–II · The promotion would extend to the first wife and her son. Katyun’s distress surprises her husband.",["shaski"]);
  marry("rustem","jarita","Lord · I and XIV · Compensation is proposed for Jarita and a new husband is to be found. She arrives in the city still part of this household.",["daughter"]);
  tie("rustem","sons","parent","","Lord · XV · The future west of the sea includes both wives and four children.");

  card("king","shirvan",1076,704,"Shirvan","King of Kings",east("I · The smell on a prince’s hands",
    "Rustem distinguishes two dangers in the chamber. The king has defenses against poison, yet the scent on his son’s hands points to an enemy inside the royal household."),158,true);
  card("king","murash",1076,824,"Murash","Third of nine sons",east("I · The order to lift the arrow",
    "The king commands his son to take up the shaft. Confronted with the smell, the prince draws a knife and turns towards the bed. His death ends an immediate threat to his father’s rule."),158);
  card("king","vinaszh",1271,824,"Vinaszh","Commandant",east("XIV · In the senator’s entrance hall",
    "The officer who killed the king’s son has brought the physician’s son safely across the straits. Having listened to Shaski, he asks to continue with Rustem and faces the meaning of abandoning his post."),158);
  tie("shirvan","murash","parent","Son","Lord · I · The king laments having killed the wrong son and mother. The doctor’s observation brings a second son under suspicion.");
  tie("murash","vinaszh","bond","","Lord · I · Vinaszh strikes before the prince’s blade reaches the royal bed. The commandant who guards the father kills the son.");
  caption("What the son gives back",[1266,697],"One son helps.",
    scene(1,"An instrument from Ispahani","Shaski returns the gift of his father’s teacher. At home that night Rustem can tell the waiting boy that he did well.",[1,6]));
  caption("A son turns",[1266,721],"One draws steel.",east("I · The king’s test","An instrument at the garden gate and a weapon at the bed reveal two very different kinds of care for a father."));

  // A route follows a question through the family. The visits cite each
  // change in the argument separately from the fixed pedigree.
  const journeys = [[],[]];
  function trace(v,key,name,note,steps) {
    const visits = steps.map(([id,label,loc,detail])=>{
      const ref = primary(v,loc,detail);
      const place = nodes.find(n=>n.id===id).name;
      return {id:key + "/" + id,place,label,locator:ref.locator,note:detail,refs:[bookRef(v,ref.refs[0]), ...(key==="inherit" && id==="ilandra" || key==="arrows" && id==="shaski" ? [0,1] : [])]};
    });
    journeys[v].push({name,note,stops:visits.map(r=>r.place),visits,refs:[...new Set(visits.flatMap(r=>r.refs))]});
  }
  trace(0,"purple","Who can succeed Apius?","The faction cries and the disputed fire close one route to the throne. A commander’s family opens another.",[
    ["apius","A vacant bed","Prologue · Before dawn at the palace","Three officials can report a death. None can point to a living son who will settle the succession for the city."],
    ["flavius","A name in the stands","Prologue · The cries for the Blues","The timing sounds wrong to people accustomed to leading a faction response. The name being shouted belongs to a man who cannot come forward to answer."],
    ["eldest","A broken line","Prologue · The account of the attack","The report lists a son and a nephew among the dead. One more son will be kept out of public view by his injuries."],
    ["uncle","An officer steps forward","Prologue · The soldiers in the arena","The guard commander has rehearsed what to say and when to move. His distinction from the other candidate is in part a matter of who can appear before the crowd."],
    ["valerius","The planner","Prologue · The dinner invitation","The new emperor knows how precisely his sister’s son predicted the day. He asks about the actress close to the Blues and raises the legal obstacle to marriage."],
    ["empress","A performer enthroned","VII · The artisan looks up","Crispin must answer the former Aliana in public. The pair before him resolve both the nephew’s private ambition and the question of who followed his uncle."]
  ]);
  trace(0,"inherit","Whose children count?","A queen can inherit a realm and have almost no time left to save herself. Her messenger cannot imagine a use for the fortune she offers.",[
    ["hildric","The dedication","I · Preparations in Varena","A new work commemorates a dead ruler. His daughter has fixed the occasion for the dedication, leaving the artists to find the materials in time."],
    ["gisel","A daughter speaking alone","I · After the attempted bow","The queen’s isolation gives urgency to her errand. She cannot use her own envoys to put so delicate a matter before her nominal overlord."],
    ["valerius","The absent listener","I · An offer of the west","Gisel speaks of Rhodias and Batiara. Her emphasis on the missing child invites Crispin to hear a possible change of consort behind the words."],
    ["empress","The wife left out","I · The ban on other listeners","The exclusion of women matters to Crispin. He pictures the danger of making this offer to the husband of an actress who has already become empress."],
    ["crispin","The reader of the reward","I · The open scroll","Gisel offers a future to a man who has ceased to imagine one. His immediate objection is that he cannot leave the promised property to a child."],
    ["ilandra","A marriage remembered","I · Gisel’s reply","Hoyle identifies the plague that ended his marriage. Gisel knows that he married for love. Her restraint about proposing another match does more to persuade him than the list of benefits."],
    ["daughters","Recognition at the inn","III · The girl and the permit","Faced with another terrified child’s expression, he remembers his elder daughter. The old loss now helps draw him into the struggle to save Kasia."]
  ]);
  trace(0,"grain","The price of a winter","Kasia remembers her mother’s judgments. At the second inn she makes Crispin hear what the traders were offering.",[
    ["father","A summer death","IV · Looking back to the village","Plague removes a parent before the first snows. The loss determines how much labor and protection the farm can still count on."],
    ["brother","The other grave","IV · Three household names","A son has died as well. Kasia’s account preserves a word of endearment for him even though the listeners learn no personal name."],
    ["mother","A choice of daughters","V · The argument about selling a child","Kasia interrupts a judgment made in anger. The alternatives had been considered together when grain and coins could still buy survival."],
    ["sister","A marriage imagined","V · Why leave the other at home?","Her sister was thought likelier to marry. That calculation says nothing certain about what subsequently happened at the farm."],
    ["kasia","A journey offered","V · Beside the last warmth of the fire","Crispin thinks she might want to go back once free. Kasia explains why a village that knew where she had gone could no longer be home."]
  ]);
  trace(1,"ashes","The Daleinoi and the crown","A killing carried out in the family’s name turns a general into an emperor. His choice of empress defeats the conspirators.",[
    ["flavius","An inherited grievance","IX · The face on the island","A survivor’s scars let Crispin see the scale of the original attack. The cost to this household reaches the present through more than a story."],
    ["lecanus","The secret weapon","XI · The emperor in the passage","Blindness has not removed the surviving son from politics. His siblings and a device for projecting fire are waiting in the imperial precinct."],
    ["tertius","The younger brother moves","XI · Along the wall","When the younger man passes him Valerius looks for another way to keep Lecanus from using the weapon. A sister seems a better shield."],
    ["styliane","A sister accepts the risk","XI · In the line of fire","Styliane urges her brother on with the image of her father’s death. For her, surviving to enjoy a husband’s elevation is secondary to this reckoning."],
    ["valerius","The victim’s last move","XI · The purse","Valerius grabs at what Styliane carries. His act leaves evidence behind in a passage where the conspirators expect to control what gets reported."],
    ["leontes","The kingmaker summoned","XIII · The cloth lifted","The new ruler looks directly at the body of his predecessor. He calls for the woman he now refers to as his former wife."],
    ["gisel","The other bride","XV · The public names","The proclaimed consort is Hildric’s daughter. The name Valerius survives another change of emperor, while the family represented at his side changes."]
  ]);
  trace(1,"reward","Which wife can follow?","At Kerakek rank threatens to split a household. In the west the physician will provide for a larger family than the king imagined.",[
    ["zorah","A question of descent","I · The prince on the floor","The king asks who fathered the man who has saved him. The conversation moves straight from the death of one son to the circumstances of another."],
    ["rustem","An office with a condition","I · The ceremony proposed","A court physician must belong to the priestly caste. Shirvan offers to arrange the promotion, conditional on a change in Rustem’s household."],
    ["jarita","Compensation proposed","I · The wife of common birth","The king delegates the search for a suitable husband. Rustem imagines the woman whose fate can be disposed of in so few words."],
    ["daughter","A baby counted","I · The question about children","The answer that this wife has a little girl makes the offer a separation from two people. Rustem remembers the baby by her household name."],
    ["katyun","An unexpected response","II · Tears over Kabadh","The woman eligible to accompany Rustem fears the court. His attempt to console her turns on what might still be possible for them as parents."],
    ["shaski","An unexpected escort","XIV · The family in the doorway","The child has convinced the garrison commander to bring the others to Sarantium. Rustem opens his arms to a boy who seems to have expected punishment."],
    ["sons","A western future","XV · The voyage anticipated","In a glimpse beyond the voyage both wives still belong to the family. The two new boys make four children to support. The account singles out the eldest for particular care."]
  ]);
  trace(1,"arrows","What the two sons do","An arrow carries a threat from within one household and a chance for another. The commandant sees both families change.",[
    ["shaski","The right instrument","I · Recall from the road","A child has heard the summons through the curtain. Milicia sees a special gift in his choice of instrument. His act has consequences far beyond his father’s gate."],
    ["rustem","A second clue","I · Questions after the extraction","The physician identified the scent of poison before he introduced any of his own fragrances. He tells the king where else he noticed it."],
    ["shirvan","A royal test","I · The shaft on the chest","The father asks his son to handle the weapon again. The word implies earlier contact, which the prince immediately challenges."],
    ["murash","The knife","I · Hands examined","The prince first asks what his touch might have done to Rustem. With the answer he turns from physician to father and reaches for a blade."],
    ["vinaszh","A change of allegiance","XIV · The commandant’s request","The officer who defended Shirvan against Murash now seeks to travel with another son. He accepts that leaving the army has a cost."]
  ]);
  trace(1,"wedding","Kin at the wedding","Shirin makes a wedding possible away from home. The guests bring another household’s secrets to the same feast.",[
    ["kasia","No news to send","III · The bridal sash","Her mother cannot know about the marriage. The bride measures the break by the distance from the imperial posts to the farm."],
    ["carullus","An army household","III · Thoughts before the procession","The bride can imagine moving when the Fourth is posted elsewhere. Her future geography follows a husband’s command."],
    ["shirin","An invitation","III · The church acquaintance","Shirin has arranged more than a celebration. The senator’s family will be guests in a dancer’s house, a social achievement Kasia can appreciate."],
    ["bonosus","An uneasy guest","III · A son’s insistence","The senator has listened to his son’s pleas to attend. His wife’s perfect manners offer little clue to what entering this particular house costs her."],
    ["cleander","Rustem arrives","IV · Rustem approaches the family","An encounter earlier that day follows the son to the banquet. His father orders him out before the meal and sends him to make amends."],
    ["thenais","A reprieve obtained","IX · The request for a guide","Cleander’s stepmother questions the doctor and gets around the racing ban. Her own choice to go with them opens a private opportunity."],
    ["scortius","The visitor below the seats","X · Just before the race","The driver expected difficulties reaching his team in his condition. The person he did not expect in the tunnel was the senator’s wife."],
    ["sisters","Waiting at home","XII · Carullus’s advice at the door","As Cleander chooses to stay home, he counts his sisters among the people he must protect. The responsibility he feels will outlive the day of the riot."]
  ]);
  return {
    ...series,id:"sarantine-mosaic-kin",name:"What children inherit",sources,
    note:"Read the marriages of Leontes from left to right. Valerius II was the intended listener in Varena. Valerius III is Gisel’s husband. Below, the circles join couples and descent falls from a parent or a pair. The visits follow successive claims, rivalries and acts of care.",
    geography:{chart:"genealogy",cartouche:[700,43],houses,bands,nodes,edges,unions,vignettes},
    books:journeys.map((r,v)=>book(v,r))
  };
}

const sheets = {"sarantine-mosaic": land, "sarantine-mosaic-gifts": gifts, "sarantine-mosaic-timeline": timeline, "sarantine-mosaic-kin": kin};
for (const [id, build] of Object.entries(sheets)) {
  if (!process.argv[2] || path.basename(process.argv[2]) === id) write(process.argv[2] || path.join("data", id), build());
}
