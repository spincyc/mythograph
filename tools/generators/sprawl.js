// Run node tools/generators/sprawl.js [data/sprawl-ID] to redraw one or all views.
// The novels share three kinds of evidence. Each short story has its own scale.
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const M = require("../kit/map");
const { tree, bands, regions } = require("../kit/tree");
const { fitProjection } = require("../fit-projection");
const plates = require("../../data/plates/pilgrims.json");
const locations = require("../../data/volume-locations.json");
const works = require("../../data/works/pilgrims.json").filter(w => w.group === "sprawl");
const [N, C, O, J, B, R] = works;
const trilogy = [N, C, O];
const title = "The Sprawl trilogy";
const cite = (work, n) => plates[work.id].sources[n - 1].at(-1);
const ch15 = "https://www.litcharts.com/lit/neuromancer/chapter-15";
const transcript = "William Gibson, Johnny Mnemonic (Omni, May 1981), opening through the contest and closing account, pp. 1–13; checked against an unofficial transcription";
const rose = "William Gibson, New Rose Hotel (Omni, July 1984), from the airport capsule through the flight into Shinjuku; checked against an unofficial online text";
const bibliography = "https://fanac.org/conpubs/Readercon/Readercon%208/Readercon%208%20Souvenir%20Book.pdf#page=20";
const sample = "https://www.everand.com/book/216436426/Burning-Chrome";
const limits = {
  [N.id]: "The opening comes from chapter 1. Later scenes follow chapter guides and the final paragraph as quoted. Molly never confirms that she sees Linda.",
  [C.id]: "The sample covers Turner’s recovery and Marly’s arrival. The guide supplies the order of later events. Page 236 describes the materials in the box.",
  [O.id]: "The sample opens the flight and the arrival at Factory. Later encounters follow summaries and criticism. The possibility of a meeting near Alpha Centauri gives no bodily journey.",
  [J.id]: "The closing account on page 13 of the transcription distinguishes where Johnny lives from where he works. The height of the Drome remains open.",
  [B.id]: "The 1982 story ends with Jack’s account of the call. The return fare and the eyes on the posters leave Rikki’s whereabouts open.",
  [R.id]: "The narrator speaks from hiding. His account gives no reunion with Sandii in Shinjuku. The July 1984 date follows the Readercon bibliography."
};
const book = (w, sources, routes = []) => ({ title: w.title, sources, limits: limits[w.id], routes });
const sheet = (id, name, note, books, sources, geography, extra = {}) => ({
  id, name, title: books.length === 1 ? books[0].title : title,
  author: N.author, category: "Fantasy", companion: "sprawl", preview: [0, 0, 1400, 960],
  note, books,
  // The kit checks URLs. The reader also accepts printed sources, kept unlinked here.
  sources: sources.filter(s => s.startsWith("https://")), geography: { ...geography, sources }, ...extra
});
const text = (x, y, text, size = 23, style = "label", tint = "ink") =>
  ({ mark: "text", at: [x, y], text, size, style, tint });
const rule = (points, tint = "ink", weight = 1.5, line = "solid") =>
  ({ mark: "rule", points, tint, weight, line });
const shape = (points, tint, fill, weight = 2, line = "solid") =>
  ({ mark: "shape", points: [...points, points[0]], tint, fill, weight, line });
const rect = (x, y, w, h, ...inks) => shape(K.box(x, y, w, h), ...inks);
const oval = (x, y, rx, ry, ...inks) => shape(K.ring(x, y, rx, ry, 36).map(p => p.map(K.round)), ...inks);
function board(id, name, note, sources, books, spec, subtitle, cartouche = [700, 103]) {
  return sheet(id, name, note, books, sources, { chart: "diagram", archetype: "board", cartouche, subtitle, spec });
}
const claim = (work, id, name, locator, refs, note) => ({ id, name, locator, refs, note, books: [work.title] });
const card = (cx, cy, width, title, size, source, tint = "ink", framed = false) =>
  ({ mark: "card", shape: framed ? "round" : "plain", box: [cx - width / 2, cy - size, width, size * 2],
    title, size, tint, ...source });

// One almond outline with two different irises. The eye on the poster echoes the relay.
function eye(x, y, r, tint, open = true) {
  const lid = K.smooth([[-1, 0], [-0.58, -0.32], [0, -0.44], [0.58, -0.33], [1, 0],
    [0.5, 0.27], [0, 0.38], [-0.5, 0.3], [-1, 0]].map(([a, b]) => [x + r * a, y + r * b]), 8);
  return [shape(lid.map(p => p.map(K.round)), tint, "paper", 3),
    oval(x, y - 0.025 * r, r * 0.39, r * 0.39, tint, open ? tint : undefined, 3, open ? "solid" : "dashed"),
    ...(open ? [oval(x, y, r * 0.17, r * 0.17, tint, undefined, 8),
      oval(x - 0.13 * r, y - 0.12 * r, r * 0.075, r * 0.075, tint, "paper", 1)] : [])];
}

function lenses() {
  const sources = [cite(N, 3), ch15, cite(N, 6), cite(N, 5), cite(C, 4), cite(C, 5),
    cite(O, 1), cite(O, 2), cite(O, 3), cite(C, 2)];
  const boxes = (x, y, n) => Array.from({ length: n }, (_, i) => rect(x + i * 38, y, 29, 34, "ink", "gold", 1.3));
  const figures = (n, cx, y, space, tint) => K.times(n, i => {
    const x = cx + (i - (n - 1) / 2) * space;
    return [oval(x, y - 12, 9, 11, tint, tint), shape([[x-18,y+20],[x-14,y+6],[x,y],[x+14,y+6],[x+18,y+20]], tint, tint)];
  }).flat();
  const spec = [
    text(255, 117, "A face", 33, "caption", "teal"), text(1145, 117, "A voice", 33, "caption", "violet"),
    rule([[55,193],[1345,193]]), rule([[470,223],[470,902]],"ink",1,"dotted"), rule([[930,223],[930,902]],"ink",1,"dotted"),
    ...trilogy.map(({ title }, i) => text([253,700,1147][i], 242, title, 21, "heading")),
    text(252, 303, "SimStim", 25, "caption", "teal"),
    ...eye(252, 401, 153, "teal", false),
    card(252, 507, 358, "Molly sees a clone", 29, claim(N,"clone","Molly at the bedside","Ch. 15 · Straylight",[1],
      "Molly turns towards the dead Jane. The chapter guide distinguishes what she sees in Ashpool’s room from the change that Case sees in the feed."),"teal"),
    rule([[157,548],[189,548],[213,527],[235,574],[254,535],[271,555],[292,548],[347,548]],"red",3),
    text(252, 601, "The pain reaches both", 22,"caption"),
    card(252, 663, 354, "Only Case sees Linda", 26, claim(N,"relay","Linda in the relay","Ch. 15 · SimStim",[0,1],
      "Case can feel an injury in Molly’s leg through the link. When the dead woman takes on Linda’s face, only Case can speak for the image."),"teal",true),
    ...figures(3,252,753,70,"teal"), text(252,810,"The boy, Linda, another Case",21),
    card(252,868,340,"Whose laugh?",27,claim(N,"laugh","Three figures and a laugh","Ch. 24 · final paragraph",[2,3],
      "Case sees Linda wearing his jacket. A laugh follows the sight of the three figures. LitCharts suggests Dixie, but the passage never names the speaker.")),
    card(700, 302, 352, "Virek’s seven boxes", 26, claim(C,"commission","The commission","Ch. 2 · interview",[9],
      "Virek hires Marly to identify an artist. These seven boxes belong to the investigation.")),
    ...boxes(570, 342, 7),
    rect(530,408,340,108,"ink",undefined,2,"dashed"),
    card(700, 461, 300, "The box she catches", 26, claim(C,"snag","Caught in the machinery","Ch. 31 · orbital dome",[4],
      "According to the chapter account, the machine snags Marly’s purse and jacket while she handles a box. The one she receives comes later.")),
    rect(530,659,340,234,"ink","gold",4), rect(542,671,316,210,"ink","paper"),
    shape([[562,500],[600,500],[612,536],[601,642],[607,699],[580,715],[559,703],[570,632],[574,543]],"red","red",3),
    rule([[581,518],[590,546],[582,631],[589,694]],"red",1.5,"dashed"),
    card(745,564,248,"Jacket leather",27,claim(C,"leather","From Marly’s jacket","Chs. 31–33 · p. 236",[4,5],
      "The leather identifies Marly as a source of materials. A chapter guide places Paco’s report of Virek’s death and her dismissal between the snag and the delivery."),"red"),
    text(745,619,"Paco ends the job",22,"caption"),
    card(726,707,252,"Her own box",25,claim(C,"receipt","The later delivery","P. 236 · contents",[5,4],
      "The box that reaches Marly incorporates her jacket leather, seven numbered holofiche tabs and a crumpled Gauloise wrapper. The fragments belong together in a single work."),"red"),
    ...K.times(7, i => shape([[571+i*38,755],[580+i*38,745],[598+i*38,745],[598+i*38,789],[571+i*38,789]],"red","red")),
    text(700,823,"Seven numbered tabs",21),
    text(700,858,"A Gauloise wrapper",20,"caption"),
    card(1146, 302, 337, "Kumiko’s hand", 27, claim(O,"touch","Colin’s seat","Ch. 1 · descent to Heathrow",[6],
      "Touch brings Colin into the empty seat on the flight. His image vanishes when Kumiko releases her father’s gift."),"violet"),
    ...[1055,1235].flatMap((x, i) => [
      shape([[x-50,353],[x-27,353],[x-19,433],[x+57,433],[x+57,453],[x-37,453]],"ink","ink"),
      rule([[x-14,454],[x-14,471],[x+24,471]],"ink",3),
      ...(i ? [] : [oval(x+5,372,16,19,"violet",undefined,2.4,"dashed"),
        rule([[x-8,425],[x-6,396],[x+14,394],[x+25,418],[x+52,423],[x+68,467]],"violet",3,"dashed")]),
      text(x,507,i ? "Release" : "Touch",22,"caption")
    ]),
    card(1146,568,340,"Bobby at Factory",28,claim(O,"factory","A man on a stretcher","Ch. 2 · arrival at Factory",[6,7],
      "Kid Afrika brings a silent patient to Slick. The opening leaves the man unnamed. The later account identifies him as Bobby Newmark.")),
    rule([[975,637],[1133,637]],"ink",5), oval(1000,618,14,13,"ink","ink"),
    shape([[1018,612],[1055,611],[1116,621],[1124,630],[1018,630]],"ink","ink"),
    rect(1263,600,53,41,"violet","violet"), rect(1280,591,18,8,"violet","violet"),
    rule([[1263,621],[1205,621],[1205,672],[1118,672],[1118,703]],"violet",5),
    rect(977,703,338,189,"violet",undefined,3),
    card(1146,743,319,"Slick hears Bobby",25,claim(O,"aleph","Inside the aleph","Slick’s visit · Ayling, pp. 111, 133",[7,8],
      "The man on the stretcher can talk to Slick inside the aleph. Molly’s exchange with 3Jane about the battery cable makes the machine’s dependence on power painfully clear."),"violet"),
    ...figures(4,1146,804,74,"violet"),
    card(1146,856,324,"Bobby, Angie, Finn, 3Jane",21,claim(O,"company","Four presences","Closing encounter · Ayling, p. 111",[8],
      "Ayling distinguishes four presences in the aleph. The possibility of contact elsewhere tells us nothing about anyone’s bodily arrival near Alpha Centauri."))
  ];
  return board("sprawl", "What comes through", "Read down each novel. A borrowed view carries a face only Case can see. A strip of leather makes the investigator part of a box. A battery sustains a conversation that the body on a stretcher cannot hold. The eyes, boxes and cable are emblems. The chapter guides supply the middle steps in Marly’s story.",
    sources, trilogy.map(w => book(w, [...new Set(spec.filter(s => s.books?.includes(w.title)).flatMap(s => s.refs.map(i => sources[i])))])), spec, "Three encounters at a distance");
}

function fares() {
  const sources = [cite(B, 1), cite(B, 2)];
  // The perforation leaves the destination in one column on both tickets.
  function stub(y, jack) {
    const tint = jack ? "red" : "teal";
    return [
      shape([[65,y],[1030,y],[1030,y+85],[1014,y+102],[1030,y+119],[1030,y+212],[65,y+212],
        [65,y+119],[81,y+102],[65,y+85]],tint,tint,3),
      rect(87,y+18,712,176,tint,"paper",1),rule([[821,y+2],[821,y+210]],tint,2,"dashed"),
      ...[324,590].map(x => rule([[x,y+24],[x,y+188]],tint,1)),
      ...[["Passenger",205],["Destination",457],["Fare",696]].map(([label,x]) => text(x,y+57,label,16,"heading",tint)),
      text(205,y+127,"Rikki",38),text(696,y+121,jack ? "Round trip" : "One way",29),
      text(696,y+161,jack ? "First class" : "No return",19,"caption"),
      jack
        ? card(457,y+120,247,"Chiba",42,claim(B,"chiba","Jack calls the airline","P. 220 · airline call",[1],
          "Jack gives Rikki’s real name and flight number. He asks the airline for a first-class round trip to Chiba. He makes the decision privately."),tint)
        : card(457,y+120,247,"Hollywood",38,claim(B,"hollywood","Rikki’s own fare","Closing pages · announcement",[0],
          "Rikki tells Jack she has a one-way ticket to Hollywood. Chiba comes up as something she might do later."),tint),
      text(923,y+63,jack ? "Caller" : "Speaker",17,"heading",tint),
      text(923,y+135,jack ? "Jack" : "Rikki",35),rule([[1065,y+53],[1065,y+164]],tint,3)
    ];
  }
  const spec = [
    ...eye(253,102,119,"teal"), ...eye(1147,102,119,"red"),
    ...stub(205,false), ...stub(496,true),
    text(1216,250,"Possibility",17,"heading","teal"),
    card(1216,312,268,"Chiba?",40,claim(B,"wish","A later possibility","Closing pages · conversation with Jack",[0],
      "Rikki imagines that she might try Chiba after Hollywood. Her suggestion leaves the destination on her ticket unchanged."),"teal"),
    text(1216,376,"Maybe later",23,"caption"),
    rule([[1216,404],[1216,455],[457,455],[457,480]],"red",3,"dashed"),
    shape([[447,478],[457,491],[467,478]],"red","red"),
    text(1216,544,"Return fare",17,"heading","red"),
    card(1216,604,268,"Unused?",36,claim(B,"return","What became of it?","P. 220 · after the call",[1],
      "Jack can only guess what Rikki did with the return portion. Paying for a return gives him no say in whether she comes back."),"red"),
    text(1216,669,"Jack can only guess",21,"caption"),
    rule([[66,758],[1335,758]]),
    ...[161,348,535].flatMap((x,i) => eye(x,839,76,["teal","ink","red"][i])),
    card(967,823,640,"The same eyes on other faces",33,claim(B,"eyes","Jack and the posters","P. 220 · last paragraph",[1],
      "On the posters the eyes keep turning up on faces Jack does not know. He cannot say where Rikki went or what became of her career.")),
    text(967,882,"The posters tell Jack nothing about her flight.",23,"caption")
  ];
  return board("sprawl-fare","Who chose Chiba?", "Follow Chiba from the margin of Rikki’s announcement to the destination Jack gives the airline. Both stubs are imagined. The second shows his request. Neither marks an arrival. The eyes below belong to the posters Jack keeps seeing.",
    sources,[book(B,sources)],spec,"Rikki’s ticket and Jack’s call");
}

function capsule() {
  const sources = [rose, bibliography];
  // Scaffolding encloses the teller’s world. The two circles at Shinjuku have no connecting path.
  const spec = [
    text(259,104,"Narita outskirts",25,"caption"),text(1145,104,"A man in hiding",25,"caption"),
    rect(61,186,1278,188,"ink","ink",2),
    ...[87,1313].flatMap(x => [
      rect(x-12,174,24,740,"ink","ink"),...K.times(8,i=>rect(x-18,204+i*95,36,10,"ink","paper",1))
    ]),
    ...[131,975].flatMap(x => [rect(x,211,295,135,"ink","paper",2),rect(x+11,224,273,109,"ink","ink",1),
      ...K.times(7,i=>rule([[x+62,248+i*10],[x+234,248+i*10]],"ink",1.7))]),
    rect(470,211,460,135,"rose","paper",2),
    card(700,260,430,"The New Rose Hotel",32,claim(R,"capsule","The capsule","Opening and floodlights · Omni, July 1984",[0,1],
      "The narrator addresses Sandii from his capsule near Narita after Fox’s death. This is where he tells the story. He keeps watching the helicopter overhead."),"rose"),
    text(700,312,"He speaks to the absent Sandii",21,"caption"),
    text(306,423,"First meeting",16,"heading"), text(695,423,"The Welshman calls",16,"heading"),text(1080,423,"One day later",16,"heading"),
    ...[306,695,1080].map(x => ({mark:"dot",at:[x,464],r:12,shape:"circle",tint:"teal"})),
    card(306,518,320,"Yokohama",32,claim(R,"first","Sandii in person","First meeting · the bar",[0],
      "The narrator meets Sandii in Yokohama. He can place the bar. Her first version of her childhood takes him as far as the pigeons of Amsterdam.")),
    text(306,578,"Sandii tells him a story",22,"caption"),
    card(695,518,320,"Geneva",32,claim(R,"call","The hotel call","October · the Welshman’s call",[0],
      "The Welshman reports Yomiuri’s disappearance in Vienna and his departure for Marrakech. The narrator listens in a hotel room in Geneva. Fox comes into view a day later.")),
    text(695,578,"Vienna and Marrakech by phone",21,"caption"),
    card(1080,518,335,"Narita · JAL",32,claim(R,"airport","The airport encounter","A day after the call · JAL terminal",[0],
      "Fox meets him in a sushi bar at Narita. Here the narrator remembers Sandii’s promise to meet him in Shinjuku in a month.")),
    text(1080,578,"Fox meets him for sushi",22,"caption"),
    rule([[126,626],[1274,626]]),
    text(700,707,"Shinjuku",56,"title","rose"),
    ...[370,1030].map((x,i)=>({mark:"dot",shape:i?"circle":"ring",r:32,at:[x,725],tint:i?"teal":"rose"})),
    card(370,809,430,"Sandii · a promise",32,claim(R,"promise","One month away","JAL terminal · remembered promise",[0],
      "Sandii promised a meeting. The narrator does reach the named district, yet he gives no account of seeing her there."),"rose"),
    card(1030,809,430,"Fox · an escape",32,claim(R,"escape","Flight with Fox","Loss of credit · service door",[0],
      "Their credit disappears. They bolt through a service door into Tokyo traffic and reach Shinjuku together. The companion the narrator can name here is Fox."),"teal"),
    text(370,867,"A month to wait",24,"caption"),text(1030,867,"Through the service door",24,"caption"),
    rule([[128,908],[1272,908]],"ink",3)
  ];
  return board("sprawl-hotel","Twice in Shinjuku", "The capsule frames a series of recollections. Solid marks show where the narrator remembers being. At Shinjuku his escape with Fox fills one circle. Sandii’s promised meeting leaves the other open. The scaffolding is a sketch of the hotel. The cities follow the telling, with no distances implied.",
    sources,[book(R,sources)],spec,"A promise and an escape");
}

function chronology() {
  const sources = [];
  const ref = url => {
    if (!sources.includes(url)) sources.push(url);
    return sources.indexOf(url);
  };
  // Slots are reading positions within volumes. Matching positions on different
  // tracks name two aspects of one scene only when the passage joins them.
  const tracks = [
    ["ground","Bodies","Where they are","#38715e"],
    ["image","Images","What they see","#4165a3"],
    ["voice","Voices","What they hear","#985e24"],
    ["trace","Traces","What stays behind","#943748"]
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const events = [];
  function add(w, slot, row, track, id, name, more = {}) {
    const [where,,note,source] = plates[w.id].events[row - 1];
    const direct = (w === N && [1,6].includes(source)) || (w === C && [1,5].includes(source)) || (w === O && source === 1);
    events.push({ id, name, books:[w.title], track, segment:w.id, era:w.id, t:trilogy.indexOf(w)*10+slot,
      major:true, kind:"milestone", certainty:direct ? "canonical" : "inferred", date:where,
      locator:w.title + " · " + where, note, refs:[ref(cite(w,source))], ...more });
  }
  add(N,1,1,"voice","accent","A familiar accent");
  add(N,2,3,"image","memory","Remembering Linda",{note:"At the Jarre de Thé, Case recalls a crossing of the bay with Linda. The cup brings him back to the present."});
  add(N,3,3,"ground","meeting","Linda sits down",{note:"Only now does Linda actually arrive. She tells Case to fear Wage."});
  add(N,4,4,"trace","glass","Mirrored door");
  add(N,5,6,"voice","recording","Pauley’s voice",{note:"The team steals a recording of one of Case’s teachers from Sense/Net. He knows Dixie by his voice."});
  add(N,5.7,10,"image","face","Linda’s face",{refs:[ref(cite(N,3)),ref(ch15)],locator:"Neuromancer · ch. 15, the dead clone",note:"Case sees Linda’s face briefly replace the dead woman’s. No word from Molly confirms the change."});
  add(N,6.3,10,"ground","injury","Molly’s pain",{note:"Molly is inside Villa Straylight. Case feels the injury to her leg through the link."});
  add(N,7,11,"image","beach","The beach",{note:"Linda on the beach has memories of a life Case recognizes. Case still knows where his body lies."});
  add(N,7,11,"ground","library","The library",{note:"Case knows his body is in a library even when the beach seems to stretch forever."});
  add(N,8,13,"trace","letter","Molly’s note");
  add(N,9,14,"image","three","Three figures",{note:"At the close Case sees the boy, Linda wearing his jacket and a figure that looks like himself."});
  add(N,9.5,14,"voice","last-laugh","A laugh",{note:"The laugh follows the three figures. LitCharts suggests Dixie. The quotation leaves the voice unnamed.",refs:[ref(cite(N,6)),ref(cite(N,5))]});

  add(C,1,1,"ground","surgery","Turner’s surgery",{note:"Turner survives the attack in New Delhi. The surgeon in Singapore takes three months to rebuild him."});
  add(C,1,2,"image","childhood","Boyhood supplied",{note:"A childhood in New England occupies most of Turner’s recovery. He lives through it while his body is in Singapore."});
  add(C,2,4,"voice","hire","Conroy’s offer");
  add(C,3,5,"ground","handle","Brussels rain");
  add(C,3,6,"image","barcelona","Güell Park",{note:"At the door in Brussels, Marly suddenly feels a railing in Barcelona. The sensory link leaves her body in the gallery.",refs:[ref(cite(C,1))],certainty:"canonical"});
  add(C,3,6,"voice","seven","Virek’s request");
  add(C,4,8,"ground","daughter","Angie arrives");
  add(C,5,9,"trace","circuits","Brain circuitry");
  add(C,6,10,"image","maker","The machine",{note:"Jones takes Marly through the orbital dome. She sees a machine making art from things the Tessier-Ashpools have left behind."});
  add(C,7,11,"ground","jacket","Jacket snagged",{note:"The manipulators catch Marly’s jacket and purse while she handles a box. The chapter guide places the snag before Paco’s news."});
  add(C,8,13,"voice","dismissal","Paco’s news",{note:"Paco announces Virek’s death and dismisses Marly. The later delivery follows the end of the job."});
  add(C,9,14,"trace","delivery","Her leather",{note:"Page 236 identifies leather from Marly’s jacket, seven numbered holofiche tabs and a Gauloise wrapper in another box.",kind:"discovery"});

  add(O,1,1,"ground","gift","Narita gift");
  add(O,2,2,"image","colin","Colin appears");
  add(O,3,3,"ground","house","Swain’s house");
  add(O,4,4,"ground","stretcher","The stretcher",{note:"On November’s last day Kid Afrika brings a man to Factory. Slick sees an apparently comatose stranger. The date need not be the date of Kumiko’s flight."});
  add(O,5,7,"trace","tape","Colin records");
  add(O,6,8,"image","double","Mona’s new face");
  add(O,7,9,"voice","answer","Bobby speaks",{note:"Inside the aleph, Slick can talk to Bobby Newmark, the patient Kid Afrika brought to Factory."});
  add(O,8,10,"image","impostor","A false mother");
  add(O,9,11,"ground","drive","Sally’s party");
  add(O,9.5,14,"trace","four","Four presences",{note:"Ayling distinguishes Bobby, Angie, the Finn and 3Jane inside the aleph. A proposed contact with another world does not place their bodies there."});

  const basis = "Follow the novels in volume order. Each section follows selected scenes as they appear. A vertical pair can join a person’s location to what they experience there.";
  const uncertainty = "The gaps between volumes carry no dates. Two accounts place the last novel seven or eight years after Count Zero. Turner’s son being seven in a closing scene cannot settle that question.";
  const chronology = { basis, uncertainty, refs:[
    ref("https://www.penguinrandomhouse.com/series/C1E/sprawl-trilogy/"),
    ref("https://fanac.org/fanzines/Paperback_Inferno/paperback_inferno_82_sawyer_1990-02_bsfa.pdf#page=3"),
    ref("https://en.wikipedia.org/wiki/Mona_Lisa_Overdrive"),ref(cite(C,4))],
    travel:"At the door in Brussels, Marly can feel the railing in Güell Park. Find both places at the same instant." };
  const segments = trilogy.map((w,i)=>({id:w.id,t0:i*10,t1:i*10+10,weight:1,mode:"linear",breakAfter:i<2}));
  const eras = segments.map(({id,t0,t1},i)=>({id,t0,t1,segment:id,label:trilogy[i].title,kind:"era"}));
  const ticks = [["Chiba","Straylight"],["Recovery","Orbit"],["Flight","Factory"]].flatMap((pair,i) =>
    pair.map((label,k)=>({label,segment:trilogy[i].id,t:10*i+(k ? 7 : 2),major:true})));
  const links = [["meeting","glass","One last look","Case catches Linda’s reflection in the door as he leaves the teashop."],["jacket","delivery","Jacket leather","Marly loses a piece of her jacket to the machine. It turns up in a different box."],
    ["stretcher","answer","The same visitor","Slick can speak with the man he agreed to shelter by entering the aleph."]].map(([from,to,label,note])=>{
      const [a,b] = [from,to].map(id=>events.find(e=>e.id===id));
      return {from,to,label,shortLabel:label,note,books:a.books,refs:[...new Set([...a.refs,...b.refs])],
        locator:a.locator+" · "+b.date,kind:"convergence",certainty:"inferred"};
    });
  const books = trilogy.map((w,i)=>{
    const chosen = events.filter(e=>e.books[0]===w.title);
    const urls = [...new Set(chosen.flatMap(e=>e.refs.map(n=>sources[n])))];
    return book(w,urls,[{name:["Case and Linda","Turner and Marly","Kumiko and Slick"][i],stops:chosen.map(e=>e.name),
      note:["Follow Linda from the table to the last glimpse of Case’s jacket.",
        "Turner and Marly both find themselves elsewhere without making the journey.",
        "The empty seat and the stretcher offer different ways to meet someone."][i],
      refs:urls.map((_,j)=>j)}]);
  });
  return sheet("sprawl-timeline","A body elsewhere",basis,books,sources,{
    chart:"timeline",archetype:"chronicle",cartouche:[265,36],calendar:"Scenes in reading order",
    chronology,scale:{unit:"scene",xLeft:160,xRight:1365,breakGap:18,segments},
    eras,tracks,axis:{ticks},events,links
  },{layout:"dense",places:{regions:Object.fromEntries(trilogy.map((w,i)=>[w.title,[149+408*i,60,400,860]]))}});
}

function family() {
  const sources = [
    "https://www.litcharts.com/lit/neuromancer/characters/ashpool",
    "https://www.litcharts.com/lit/neuromancer/characters/marie-france",
    "https://www.litcharts.com/lit/neuromancer/chapter-19",ch15,cite(C,3),cite(O,1),cite(O,2),cite(O,3)
  ];
  const rows = [203,447,691];
  const houses = [
    {id:"clones",name:"Tessier-Ashpool",color:"#8a3632"},
    {id:"mitchell",name:"Mitchell",color:"#356b66"},
    {id:"kumiko",name:"Kumiko’s family",color:"#655089"}
  ];
  const a = tree({rows,left:76,right:487,couple:46,gap:36});
  const b = tree({rows,left:603,right:817});
  const c = tree({rows,left:910,right:1360,gap:44});
  const person = (t,id,row,name,epithet,locator,refs,note,kind="person") =>
    t.person(id,row,name,epithet,{house:houses[[a,b,c].indexOf(t)].id,locator,refs,note,kind,size:18,h:76,w:t===b ? 212 : 180,major:row===1});
  const founders = "Neuromancer · chs. 15, 18–19";
  person(a,"ashpool",0,"Ashpool","The father",founders,[0,3],
    "Molly finds Ashpool in Straylight with a dead clone. The Jane he has killed is distinct from the daughter who later speaks to Molly.");
  person(a,"marie",0,"Marie-France","The mother",founders,[1,2],
    "The family’s computers were her commission. In 3Jane’s account Marie-France wanted them to take over the running of the business.");
  person(a,"jean",1,"8Jean","Cloned son",founders,[0,1],
    "The family account gives 8Jean and 3Jane the same genetic parents. The numbers in their names do not count generations.","clone");
  person(a,"jane",1,"3Jane","Cloned daughter",founders,[0,1,2],
    "3Jane can tell Molly about her mother’s plans for two intelligences. Her own image will later assume the role of somebody else’s mother.","clone");
  a.marry("ashpool","marie",["jean","jane"],{note:"Neuromancer, chapters 18–19. The siblings share their parents’ genetic line through cloning."});
  person(a,"construct",2,"3Jane’s construct","In the aleph","Mona Lisa Overdrive · Brixton and the close",[6,7],
    "3Jane’s construct draws on Kumiko’s memories. It can appear to her as her mother. Ayling counts 3Jane among the four presences in the aleph.","ai");
  a.link("jane","construct","substitution",{label:"A construct",note:"Mona Lisa Overdrive · Brixton. The construct acts in 3Jane’s likeness and can borrow a different one."});

  person(b,"christopher",0,"Christopher Mitchell","Scientist","Count Zero · extraction",[4],
    "Turner has accepted an assignment to spirit Christopher away. At the rendezvous his daughter takes his place.");
  person(b,"angie",1,"Angie Mitchell","The daughter","Count Zero · Rudy’s farm and Mona Lisa Overdrive · clinic",[4,6],
    "Rudy examines unusual circuitry in Angie’s brain. In the next novel her public image can be imposed on another woman.");
  b.link("christopher","angie","parent",{note:"Count Zero · extraction. Angie is Christopher’s daughter."});
  person(b,"mona",2,"Mona","A surgical double","Mona Lisa Overdrive · New York clinic",[6],
    "Mona’s resemblance to Angie comes from a procedure in New York. Later the two women travel together.");
  b.link("angie","mona","substitution",{label:"A likeness",note:"Mona Lisa Overdrive · the clinic. Surgery makes Mona resemble Angie."});

  const flight = "Mona Lisa Overdrive · ch. 1, The Smoke";
  person(c,"father",0,"Kumiko’s father","Sends the gift",flight,[5],
    "He arranges his daughter’s flight to London. A secretary brings his gift to the airport.");
  person(c,"mother",0,"Kumiko’s mother","At the pond",flight,[5],
    "In Kumiko’s recollection her mother points to cranes across Shinobazu Pond. All the girl can make out is a scatter of dark dots.");
  person(c,"kumiko",1,"Kumiko","Travels alone",flight,[5],
    "The device from her father gives her Colin as a companion. A memory of her dead mother also travels with her.");
  for(const id of ["father","mother"]) c.link(id,"kumiko","parent",{note:"Mona Lisa Overdrive · chapter 1. Kumiko recalls both parents on the journey to London."});
  person(c,"mask",2,"A false mother","3Jane in disguise","Mona Lisa Overdrive · Brixton",[6],
    "Colin intervenes when 3Jane’s construct draws on Kumiko’s memory of her mother. The earlier sensation of her mother at Swain’s house remains a separate experience.","ai");
  c.link("kumiko","mask","bond",{label:"Remembers",note:"Mona Lisa Overdrive · Brixton. The impersonation depends on the girl’s memories."});

  // Centre each independently fitted family in its own column.
  const trees = [a,b,c].map((t,i)=>{
    const draw = t.layout();
    if (draw.crossings.length) throw Error(draw.crossings.join(", "));
    const xs = draw.nodes.map(n=>n.at[0]);
    const dx = [274,700,1126][i]-(Math.max(...xs)+Math.min(...xs))/2;
    for (const v of [...draw.nodes,...draw.unions]) v.at[0] = K.round(v.at[0]+dx);
    return draw;
  });
  const strips = bands(rows,["Parents","Children","Borrowed appearances"],{half:81});
  strips[2].kind = "program";
  for (const n of trees.flatMap(t=>t.nodes)) if(n.generation === 2) delete n.generation;
  const books = [book(N,sources.slice(0,4)),book(C,[sources[4]]),book(O,sources.slice(5))];
  return sheet("sprawl-kin","In whose likeness?", "The first two rows trace descent, including the clones’ genetic parents as described in the chapter guides. Read the last row across. From left to right come a construct, a woman altered by surgery and the role that construct plays in Kumiko’s memory. The same 3Jane appears at both ends.",
    books,sources,{chart:"genealogy",cartouche:[700,45],bands:strips,houses,
      nodes:trees.flatMap(t=>t.nodes),unions:trees.flatMap(t=>t.unions),edges:[...trees.flatMap(t=>t.edges),{from:"construct",to:"mask",kind:"identity",via:[[382,753],[1126,753]],note:"Mona Lisa Overdrive · Brixton. The same construct wears the mother’s face."}],
      keyLabels:{substitution:"Likeness"},
      annotations:[
        {kind:"note",at:[90,805],width:358,title:"Who owns the face?",text:"One construct spans the bottom row. In Brixton it wears a face Kumiko remembers."},
        {kind:"note",at:[522,805],width:358,title:"Two women",text:"Mona and Angie travel to Factory together. The surgeon has made them hard to tell apart."},
        {kind:"note",at:[952,805],width:358,title:"Two encounters",text:"The feeling of a presence upstairs at Swain’s house comes before the deception in Brixton."}
      ]
    },{places:{regions:regions(strips)}});
}

const visit = (id,place,label,locator,note,refs) => ({id,place,label,locator,note,refs});
const route = (name,time,note,visits) => ({
  name,time,note,visits,stops:visits.map(v=>v.place),refs:[...new Set(visits.flatMap(v=>v.refs))]
});
const passage = (from,to,via,mode = "land") => ({from,to,directed:true,via,mode});
const gap = (from,to,reason) => ({from,to,directed:true,break:reason});
const caption = (x,y,size = 18) => ({at:[x,y],size,kind:"chamber"});
const metal = (x,y,w,h,tint = "#586974") => K.shape(K.box(x,y,w,h),"metal",tint);
const paint = (x,y,w,h,tint) => K.shape(K.box(x,y,w,h),"interior",tint);
const pin = (x,y,dy = 24) => ({at:[x,y],kind:"illustrated",major:true,offset:[0,dy]});

function nighttown() {
  const sources = [sample,transcript];
  const scale = 4.3;
  const night = "#283c50", brass = "#d29451", neon = "#67cabf";
  const deck = (x,y,n) => [metal(x,y,n*53,9),metal(x,y+33,n*53,7),
    K.times(n,i=>K.shape(K.ribbon([[x+53*i,y+(i%2?35:8)],[x+53*(i+1),y+(i%2?8:35)]],5,5),"metal",brass))];
  const stage = [
    paint(0,0,1400,960,"#c4bfad"),paint(449,0,951,960,"#a7b8bb"),
    K.skyline(457,859,943,{low:55,high:280,step:[52,96],depth:110,tint:"#788f97"}),
    K.skyline(457,929,943,{low:90,high:194,step:[38,72],depth:32,tint:"#526875"}),
    K.times(8,i=>[
      (i<3 || i>4) && K.line([[470+113*i,123],[527+113*i,32],[583+113*i,123]],2,"cable"),
      K.line([[470+113*i,123],[583+113*i,123]],3,"rail")
    ]),
    [504,844,1003,1305].map(x=>metal(x,118,7,158)),
    deck(478,277,9),deck(986,277,7),
    K.shape([[522,271],[522,190],[624,159],[704,177],[688,271]],"masonry","#9c7050","diagonal"),
    metal(511,174,207,10,night),paint(545,201,62,38,brass),paint(635,192,38,82,night),
    K.line([[576,203],[576,239]],2),K.line([[546,221],[606,221]],2),
    F.person(748,276,{scale,tint:"#be503c",pose:"stand"}),
    F.crate(821,276,{scale:3.8}),F.barrel(864,276,{scale:3.7}),
    ...[1028,1108,1188,1268].map(x=>K.line([[x,283],[x+14,338],[x+30,299]],1.4,"cable")),
    F.person(1104,276,{scale,pose:"spread",tint:"#478372"}),
    F.person(1219,276,{scale,pose:"run",flip:true,tint:"#725367"}),
    K.line([[947,282],[988,282]],4,"deck"),
    // Two directions through the same vertical gap.
    K.shape(K.arrow([[812,627],[774,568],[724,475],[715,355]],{tail:6,neck:12,head:36,length:33}),"interior","#49607b"),
    K.shape(K.arrow([[838,355],[859,476],[906,572],[972,627]],{tail:12,neck:19,head:55,length:47}),"interior","#b34937"),
    ...K.times(7,i=>K.line([[733+i*5,363+i*32],[808+i*7,363+i*32]],1.5,"rail")),
    deck(485,847,16),
    // A larger tank and a bank of lights for children.
    metal(852,662,452,183,night),K.water(865,679,427,146,{waves:13,tint:"#58b2b4",swell:4}),
    K.times(14,i=>K.shape(K.ring(871+i*32,665,6),"glass",i%3?neon:brass)),
    K.times(5,i=>K.shape(K.ring(852,692+i*32,6),"glass",i%2?brass:neon)),
    K.place(K.group(
      K.shape([[0,0],[16,-2],[26,-11],[43,-15],[80,-13],[103,-6],[133,13],[151,15],[166,4],[166,15],[158,21],[164,34],[148,27],[140,20],[108,12],[80,6],[45,13],[23,10],[17,5],[0,4]],"interior","#354d68"),
      K.shape([[50,-13],[68,-32],[74,-34],[69,-11]],"interior","#354d68"),
      K.shape([[49,5],[57,23],[67,28],[62,6]],"interior","#354d68"),
      K.shape(K.ring(35,-5,2.5),"glass","#edd9ab")
    ),967,738,{scale:1.23}),
    K.times(4,i=>K.line(K.arc(949-i*4,722-i*13,4,4,0,360),1,"wall",1.6)),
    metal(531,701,293,10),metal(536,711,9,135),
    F.table(653,845,{scale,w:30}),metal(609,753,88,55,night),paint(615,759,76,41,neon),
    K.times(4,i=>K.line([[622,765+i*9],[686-6*(i%3),765+i*9]],1)),
    F.person(761,845,{scale,pose:"reach",flip:true,tint:"#be503c"})
  ];
  const bar = [
    paint(57,340,345,368,"#957b6d"),metal(57,338,345,16),metal(57,700,345,12),
    metal(57,352,9,348),metal(392,352,9,348),
    F.shelf(230,560,{scale,of:"bottles",rows:3,w:61,h:30}),
    F.table(229,700,{w:52,scale}),F.person(266,699,{scale,pose:"reach",tint:"#478372"}),
    F.chair(90,699,{scale}),F.chair(362,699,{scale,flip:true}),
    K.times(3,i=>[metal(138+i*91,356,4,34),K.shape(K.ring(140+i*91,395,17,10),"glass",brass)])
  ];
  const places = {
    settlements:{"Drome":pin(228,602,-19),"Lo Tek refuge":pin(796,261,68),"Killing Floor":pin(1163,258,83),Funland:pin(823,825,77)},
    titles:{
      "Molly’s business":caption(226,272,25),"A separate view":caption(226,765),
      "Height unknown":caption(226,800,16),"Above Nighttown":caption(919,83,23),
      "Johnny lives here":caption(587,390,19),"First ascent":caption(589,510),
      "Almost every night":caption(1120,471,26),"Johnny visits Jones":caption(1120,521,21),
      "Johnny’s display":caption(657,659),"Jones’s tank":caption(1119,610),
      "Weekly seawater":caption(1168,904)
    },
    regions:{"The rafters":[463,10,924,390],"Jones at Funland":[454,550,940,399],"The Drome":[12,170,410,686]},
    details:{"Frame of lights":{at:[1221,666],offset:[0,-24],minZoom:1.8}}
  };
  const trips = [
    route("Molly and Johnny","Flight and contest","Molly takes Johnny to Jones and then up to the Lo Teks. Dog leads them to the platform.",[
      visit("refuge/bar","Drome","Ralfi’s table","Opening confrontation · pp. 1–2","Johnny’s cargo has a key that only Ralfi knows. Molly intervenes when the meeting turns dangerous.",[1]),
      visit("refuge/tank","Funland","Jones","Funland · pp. 6–8","Molly introduces a former naval dolphin. Jones can extract information that Johnny cannot read for himself.",[0,1]),
      visit("refuge/climb","Lo Tek refuge","A place to hide","The ascent above Nighttown","Molly’s offer of shelter leads them up into the dark. The people at the social bottom live high in the rafters.",[0,1]),
      visit("refuge/contest","Killing Floor","Molly’s balance","Contest · pp. 11–13","Dog leads them on. The eight-metre square shifts and amplifies the contest. Molly knows how to keep her footing.",[1])
    ]),
    route("Johnny","Almost every night","The man who came here to hide decides to live upstairs. A visit to his partner still takes him down to Funland.",[
      visit("partners/home","Lo Tek refuge","Home in the rafters","Closing paragraphs · PDF p. 13","Johnny chooses to stay overhead. Molly handles the partners’ business separately at the Drome.",[1]),
      visit("partners/jones","Funland","A regular descent","Closing paragraphs · PDF p. 13","Johnny climbs down almost nightly. Jones has a larger tank, fresh seawater each week and a new display for his partner. The children still have their lights.",[1])
    ])
  ];
  const levels = {label:"Two heights",description:"The bar stands apart.",levels:[
    {level:1,name:"The rafters",yTop:25,yBottom:411,xLeft:460,xRight:1378,summary:"Johnny stays with the Lo Teks."},
    {level:0,name:"Funland",yTop:550,yBottom:934,xLeft:460,xRight:1378,summary:"Jones remains at Funland in a larger tank."}
  ]};
  const note = "Molly’s offer becomes Johnny’s home. Follow the red descent to his almost nightly visits to Jones. The other arrow recalls the first climb. The Drome stands in a separate frame because its height is unknown. The two heights give only relative order. The spans, costumes and machinery are imagined.";
  return sheet("sprawl-nighttown","Home in the rafters",note,[book(J,sources,trips)],sources,
    {chart:"elevation",cartouche:[223,117],horizon:958,allEstimated:true,panels:{x:[446]},levels,scale:{label:"Two heights · no fixed scale"}},
    {scene:K.group(stage,bar),places,passages:[
      gap("Drome","Funland","Molly takes Johnny to Funland. The bar has no known height relative to the tank."),
      passage("Funland","Lo Tek refuge",[[824,699],[764,549],[723,445],[719,332]]),
      passage("Lo Tek refuge","Killing Floor",[[938,258]]),
      passage("Lo Tek refuge","Funland",[[835,336],[886,541],[962,623],[846,649],[834,731]])
    ]});
}

function crossings() {
  // Use the kit's public-domain Natural Earth 5.1.2 world outlines. Only
  // the upper panel is a projection. The lower two are narrative sketches.
  const world = require("../../examples/kit/eighty-days-coast.json").world;
  const projection = M.flat([0,0,1400,638],[-14,-5,154,69]);
  const here = {...locations[N.id],...locations[C.id],...locations[O.id]};
  const controls = ["Istanbul","New Delhi","Singapore","Narita","Heathrow","Brussels","Güell Park"].map(id=>{
    const [lon,lat] = here[id];
    return {id,lon,lat,at:projection.at(lon,lat)};
  });
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:32,scale:{distance:2000,units:"km"}});
  if (fit.maxResidual > 4 || fit.inversions.length) throw Error("Projection mismatch");
  const at = Object.fromEntries(controls.map(({id,at})=>[id,at]));
  const sources = [...new Set([cite(N,1),cite(N,2),cite(N,3),cite(C,1),cite(O,1),
    "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/",
    ...controls.map(p=>here[p.id][3])])];
  const coast = M.shores(projection,world,{box:[-12,-12,1424,650],smallest:8});
  const city = (key,offset) => ({at:at[key],offset,major:true});
  const places = {
    settlements:{
      "Istanbul":city("Istanbul",[12,17]),"New Delhi":city("New Delhi",[-15,-12]),"Singapore":city("Singapore",[-15,15]),
      "Heathrow":city("Heathrow",[-14,-14]),"Narita":city("Narita",[15,15]),
      "Chat":pin(517,847,45),"Jarre de Thé":pin(183,847,45),
      "Zion":pin(815,805,85),"Freeside":pin(1047,805,85),"Villa Straylight":pin(1250,805,85)
    },
    titles:{
      "Kumiko’s flight":caption(710,54,23),"Turner’s evacuation":caption(1043,430,20),
      "Indian Ocean":{at:[640,560],kind:"sea",size:17},
      "Brussels · Marly’s gallery":caption(320,178,14),
      "Güell Park · a projection":caption(191,273,14),
      "Chiba · two blocks west":caption(350,682,23),
      "In orbit · the approach":caption(1045,682,23),
      "No orbital distances":caption(1046,923,15),
      "Street sketch":caption(350,924,15)
    },
    details:{"Galerie Duperey":{at:at.Brussels,minZoom:2.3,offset:[0,-19]},
      "Recalled park":{at:at["Güell Park"],minZoom:2.3,offset:[0,-19]}},
    regions:{"Crossings on Earth":[0,0,1400,638],"Chiba at night":[0,638,701,322],"Beyond Earth":[701,638,699,322]}
  };
  const books = [
    book(N,[cite(N,1),cite(N,2),cite(N,3)],[
      route("Case","Chapter 1","In Chiba, the Jarre de Thé lies two blocks west of the Chat. Sitting there, Case can cross a bay in memory.",[
        visit("chiba/bar","Chat","A voice from home","Ch. 1 · Chatsubo","The bar in Chiba carries an accent that Case knows from the Sprawl.",[0]),
        visit("chiba/tea","Jarre de Thé","Linda at the table","Ch. 1 · teashop door","The bay crossing belongs to a memory. The cup, the warning and the mirror belong to this visit.",[0])
      ]),
      route("Molly","Parts II–IV","The guide takes the team from recruitment in Istanbul to orbit. Follow Molly from the public resort to a private room.",[
        visit("orbit/earth","Istanbul","Riviera joins","Part II · recruitment","The team recruits Riviera here. The next frame leaves the surface of Earth.",[1]),
        visit("orbit/pilot","Zion","Meeting Maelcum","Part III · Zion","The pilot Maelcum becomes an ally on the way to Freeside.",[1]),
        visit("orbit/resort","Freeside","A public resort","Part III · Freeside","The resort brings the team close to the Tessier-Ashpools.",[1]),
        visit("orbit/relay","Villa Straylight","A borrowed view","Part IV · SimStim","Molly enters the family home. Case receives her sensations at a distance. The sight of Linda reaches him alone.",[1,2])
      ])
    ]),
    book(C,[cite(C,1)],[
      route("Turner","Chapter 1","His body reaches Singapore. His boyhood in New England comes to him there during reconstruction.",[
        visit("turner/attack","New Delhi","The attack","Ch. 1 · opening","An explosion ends Turner’s job. His evacuation is urgent enough to make his arrival a question of how much of him survives.",[0]),
        visit("turner/surgery","Singapore","Three months","Ch. 1 · Dutch surgeon","His body spends three months under repair. The childhood he experiences fills much of that interval.",[0])
      ])
    ]),
    book(O,[cite(O,1)],[
      route("Kumiko","Chapter 1","A passenger who appears in the seat beside Kumiko disappears when she lets go of the device.",[
        visit("flight/unit","Narita","Her father’s gift","Ch. 1 · departure lounge","A secretary gives Kumiko the unit before she boards. The gift stays in her purse for the first two hours of the flight.",[0]),
        visit("flight/colin","Heathrow","Colin’s airport","Ch. 1 · descent","Colin talks about Heathrow before Kumiko lands. Petal is the person waiting to collect her.",[0])
      ])
    ])
  ];
  const flight = [[1080,178],[896,105],[687,86],[452,94],[276,122]];
  const transfer = [[821,384],[893,470]];
  const arc = (from,to,via,ink) => K.shape(K.arrow([at[from],...via,at[to]],{tail:2.4,neck:4.4,head:17,length:17}),"interior",ink);
  const bar = (x,y,tint) => [
    metal(x-72,y-108,144,108),paint(x-61,y-95,122,88,"#364356"),
    K.times(4,i=>paint(x-53+i*28,y-80,22,45,tint)),metal(x-80,y-115,160,13,tint)
  ];
  const orbit = (x,rx,ry,ink) => [K.shape(K.ring(x,805,rx,ry,38),"metal",ink),
    K.shape(K.ring(x,805,rx-11,ry-8,38),"glass","#95b6bd"),K.line([[x-rx,805],[x+rx,805]],1.6,"cable"),
    K.times(4,i=>K.line([[x-rx*0.6+i*rx*0.4,805-ry*0.75],[x-rx*0.6+i*rx*0.4,805+ry*0.75]],0.8,"cable"))];
  const scene = K.group(
    arc("Narita","Heathrow",flight,"#284e79"),arc("New Delhi","Singapore",transfer,"#962f28"),
    K.shape(K.ring(...at.Brussels,6),"metal","#8c4934"),
    K.shape(K.ring(...at["Güell Park"],7),"metal","#8c4934"),
    K.shape(K.ring(...at["Güell Park"],5),"interior","#eadcba"),
    paint(0,639,700,321,"#d0c5ab"),paint(700,639,700,321,"#b9c8ce"),metal(695,640,9,320),
    K.skyline(30,844,638,{low:36,high:106,tint:"#818b92",depth:9,step:[28,55]}),
    bar(183,845,"#a1c6be"),bar(517,845,"#e5ab65"),metal(30,847,646,7),
    K.shape(K.arrow([[428,819],[352,819],[274,819]],{tail:6,neck:6,head:20,length:20}),"interior","#8e342d"),
    F.person(345,844,{pose:"run",scale:2.7,flip:true,tint:"#913b2c"}),
    orbit(815,69,57,"#b16e43"),orbit(1047,93,48,"#728898"),orbit(1250,62,64,"#b16e43"),
    K.line([[886,805],[920,773],[950,801]],2,"guide"),K.line([[1143,805],[1165,784],[1186,805]],2,"guide")
  );
  const note = "Only bodies make the two long crossings. Turner’s borrowed childhood stays off the map. The solid mark at Brussels locates Marly in the gallery. The hollow mark gives the park she sees from there. Arrows indicate direction, with imagined paths. Modern cities and the coast come from Natural Earth. Airports and the park use GeoNames (CC BY 4.0). The two drawings below show order only. Chiba’s two blocks run west. Shapes in orbit stand for successive encounters.";
  return sheet("sprawl-crossings","Where the body goes",note,books,sources,
    {chart:"land",climate:"none",cartouche:[210,500],compass:[1285,514],panels:{y:[638]},
      scale:{label:"2000 km at 32° N",units:"km",width:K.round(fit.scale.width)}},
    {land:{coast},scene,places,passages:[
      passage("Chat","Jarre de Thé",[[344,847]]),
      gap("Istanbul","Zion","Part III resumes in orbit. The drawing cannot measure that ascent."),
      passage("Zion","Freeside",[[920,772]],"starship"),
      passage("Freeside","Villa Straylight",[[1165,784]]),
      passage("New Delhi","Singapore",transfer,"air"),passage("Narita","Heathrow",flight,"air")
    ]});
}

// The narrator’s preparations and the report he receives occupy different cities.
// Put the promised and actual meetings in a separate, unmeasured frame.
function escape() {
  const projection = M.flat([0,0,862,960],[-17,24,22,60]);
  const here = locations[R.id];
  const controls = ["Marrakech","Berlin","Geneva","Vienna"].map(id=>{
    const [lon,lat] = here[id];
    return {id,lon,lat,at:projection.at(lon,lat)};
  });
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:42,scale:{distance:500,units:"km"}});
  if (fit.maxResidual > 4 || fit.inversions.length) throw Error("Projection mismatch");
  const coords = Object.fromEntries(controls.map(p=>[p.id,p.at]));
  const sources = [rose,here.Berlin[3],"https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/"];
  const coast = M.shores(projection,require("../../examples/kit/eighty-days-coast.json").world,{box:[-5,-5,867,970]});
  const places = {
    settlements:{
      Marrakech:{at:coords.Marrakech,offset:[12,17],major:true},
      Berlin:{at:coords.Berlin,offset:[10,-15],major:true},
      Geneva:{at:coords.Geneva,offset:[-11,15],major:true},
      "JAL terminal":pin(1108,235,49),"Tokyo traffic":pin(1019,537,41),Shinjuku:pin(1196,764,67)
    },
    titles:{
      "The narrator prepares rooms":caption(321,810,16),
      "A Welshman in the bar":caption(639,151,16),
      "The narrator listens":caption(463,425,16),
      "Vienna":caption(758,322,21),"Yomiuri disappears":caption(713,364,16),
      "Atlantic Ocean":{at:[131,418],kind:"sea",size:17},
      "Mediterranean Sea":{at:[536,628],kind:"sea",size:16},
      "Narita · one day later":caption(1131,85,23),
      "Fox meets him":caption(1121,332,21),
      "Tokyo · credit refused":caption(1131,415,23),
      "The service door":caption(1017,485,17),
      "With Fox":caption(1270,640,22),
      "Sandii’s promise stays open":caption(1126,882,20),
      "Two scenes · no scale":caption(1126,921,15)
    },
    regions:{"Before the call":[0,0,860,960],"Narita and Tokyo":[865,0,530,960]}
  };
  const scene = K.group(
    // A hollow mark locates the reported disappearance without moving the narrator.
    K.shape(K.ring(...coords.Vienna,13),"metal","#862f27"),K.shape(K.ring(...coords.Vienna,9),"interior","#f1deae"),
    paint(863,0,537,960,"#c6c8b8"),metal(884,366,490,7),
    metal(892,119,476,14),metal(908,133,10,93),metal(1334,133,10,93),
    ...K.times(6,i=>paint(928+i*66,142,58,57,"#6f919c")),
    metal(897,235,461,10),
    F.person(1050,235,{pose:"stand",scale:4,tint:"#48628a"}),
    F.person(1169,235,{pose:"stand",scale:4,tint:"#9f4738",flip:true}),
    F.table(1110,235,{scale:4,w:19}),
    K.skyline(1060,558,300,{low:45,high:100,step:[30,67],tint:"#728492"}),
    K.door(978,498,54,52,{open:true}),
    ...K.times(5,i=>K.line([[914+i*16,624],[981+i*16,679]],8,"deck")),
    K.shape(K.arrow([[1046,538],[1109,591],[1173,664],[1196,721]],{tail:7,neck:13,head:38,length:36}),"interior","#99412c"),
    ...[1078,1262].map(x=>F.person(x,771,{pose:"run",scale:5,tint:x>1200?"#48628a":"#9f4738"})),
    metal(1028,771,308,10)
  );
  const note = "The narrator works in Marrakech and Berlin. He takes a call in Geneva about a disappearance in Vienna. Its hollow ring marks the Welshman’s report. The western map uses modern Natural Earth cities and coastlines. Two sketches at right pick up the recollection in Japan. Only the escape with Fox has an arrow. The door, skyline and terminal are imagined.";
  const bookSources = [rose];
  const trips = [
    route("The narrator","The arrangements and the call","Follow the narrator’s changes of scene. The man who disappears in Vienna is Yomiuri.",[
      visit("arrangements/medina","Marrakech","The rooms","Medina · preparations","The narrator prepares a place for the scientist in Marrakech. Later the same city figures in the report he hears from Geneva.",[0]),
      visit("arrangements/bar","Berlin","Meeting in a bar","Departure for Berlin","He leaves Marrakech and meets the Welshman to arrange Yomiuri’s disappearance.",[0]),
      visit("arrangements/call","Geneva","The Welshman calls","October · hotel room","In Geneva the narrator hears that Yomiuri has disappeared in Vienna and is on his way to Marrakech.",[0]),
      visit("arrangements/terminal","JAL terminal","Sushi with Fox","Narita · a day later","Fox joins him at the airport. The narrator recalls Sandii’s promise of a meeting in Shinjuku a month away.",[0])
    ]),
    route("Fox and the narrator","After the credit check","When the partners lose their credit they flee into the very district where the narrator had planned to meet Sandii.",[
      visit("flight/exit","Tokyo traffic","Their accounts vanish","Credit refused · service exit","The partners run out of a service door into Tokyo traffic. The narrator gives no address for that door.",[0]),
      visit("flight/district","Shinjuku","The wrong company","Flight into Shinjuku","Fox is with him in the district. The narrator describes their desperate search for shelter and gives no account of meeting Sandii there.",[0])
    ])
  ];
  return sheet("sprawl-escape","Who went where?",note,[book(R,bookSources,trips)],sources,
    {chart:"land",climate:"none",cartouche:[204,116],compass:[116,576],panels:{x:[862]},
      scale:{label:"500 km at 42° N",units:"km",width:K.round(fit.scale.width)}},
    {land:{coast},scene,places,passages:[
      gap("Marrakech","Berlin","He names his departure and arrival but leaves the route undescribed."),
      gap("Berlin","Geneva","The recollection moves from a meeting in Berlin to the call in Geneva."),
      gap("Geneva","JAL terminal","A day separates the call from the meeting with Fox. The intervening journey is offstage."),
      passage("Tokyo traffic","Shinjuku",[[1109,591],[1173,664]])
    ]});
}

const views = [lenses,crossings,chronology,family,nighttown,fares,capsule,escape];
if (require.main === module) {
  const target = process.argv[2];
  const sheets = views.map(make => make()).filter(s=>!target || s.id === path.basename(target));
  if (!sheets.length) throw Error("Choose a Sprawl view by its directory name.");
  for (const view of sheets) {
    const directory = target || path.join(__dirname,"../../data",view.id);
    const {spec,bytes,limit} = writeSheet(directory,view);
    if (bytes > limit) throw Error(view.id + " exceeds the thumbnail limit");
    console.log(spec, bytes, "bytes");
  }
}
