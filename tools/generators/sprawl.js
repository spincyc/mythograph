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

const physicalSources = [
  "https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
  "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
  "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/"
];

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
  if (fit.maxResidual >= 0.1 || fit.inversions.length) throw Error("Projection mismatch");
  const at = Object.fromEntries(controls.map(({id,at})=>[id,at]));
  const sources = [...new Set([cite(N,1),cite(N,2),cite(N,3),cite(C,1),cite(O,1),
    "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/",
    ...controls.map(p=>here[p.id][3]), ...physicalSources])];
  const land = {
    coast:M.shores(projection,world,{box:[-12,-12,1424,650],smallest:8}),
    rivers:M.streams(projection,continentalRivers),
    lakes:M.shores(projection,continentalLakes),
    ridges:M.streams(projection,continentalBelts)
  };
  const city = (key,offset) => ({at:at[key],offset,major:true});
  const places = {
    settlements:{
      "Istanbul":city("Istanbul",[12,17]),"New Delhi":city("New Delhi",[-15,-12]),"Singapore":city("Singapore",[-15,15]),
      "Heathrow":city("Heathrow",[-14,-14]),"Narita":city("Narita",[15,15]),
      "Chat":pin(517,847,45),"Jarre de Thé":pin(183,847,45),
      "Zion":pin(815,805,85),"Freeside":pin(1047,805,85),"Villa Straylight":pin(1250,805,85)
    },
    titles:{
      "Kumiko’s flight":caption(756,56,23),"Turner’s evacuation":caption(1043,430,20),
      "Indian Ocean":{at:[640,560],kind:"sea",size:17},
      "Brussels · Marly’s gallery":caption(332,158,16),
      "Güell Park · a projection":caption(164,266,16),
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
    K.shape(K.ring(...at.Brussels,8),"metal","#8c4934"),
    K.shape(K.ring(...at["Güell Park"],9),"metal","#8c4934"),
    K.shape(K.ring(...at["Güell Park"],6),"interior","#eadcba"),
    paint(0,639,700,321,"#d0c5ab"),paint(700,639,700,321,"#b9c8ce"),metal(695,640,9,320),
    K.skyline(30,844,638,{low:36,high:106,tint:"#818b92",depth:9,step:[28,55]}),
    bar(183,845,"#a1c6be"),bar(517,845,"#e5ab65"),metal(30,847,646,7),
    K.shape(K.arrow([[428,819],[352,819],[274,819]],{tail:6,neck:6,head:20,length:20}),"interior","#8e342d"),
    F.person(345,844,{pose:"run",scale:2.7,flip:true,tint:"#913b2c"}),
    orbit(815,69,57,"#b16e43"),orbit(1047,93,48,"#728898"),orbit(1250,62,64,"#b16e43"),
    K.line([[886,805],[920,773],[950,801]],2,"guide"),K.line([[1143,805],[1165,784],[1186,805]],2,"guide")
  );
  const note = "Only bodies make the two long crossings. Turner’s borrowed childhood stays off the map. The solid mark at Brussels locates Marly in the gallery. The hollow mark gives the park she sees from there. Arrows indicate direction, with imagined paths. Natural Earth supplies modern cities, coasts and inland waters. Ridges sketch its mountain regions. Airports and the park use GeoNames (CC BY 4.0). The two drawings below show order only. Chiba’s two blocks run west. Shapes in orbit stand for successive encounters.";
  return sheet("sprawl-crossings","Where the body goes",note,books,sources,
    {chart:"land",climate:"none",cartouche:[210,500],compass:[1285,514],panels:{y:[638]},
      scale:{label:"2000 km at 32° N",units:"km",width:K.round(fit.scale.width)}},
    {land,scene,places,passages:[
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
  if (fit.maxResidual >= 0.1 || fit.inversions.length) throw Error("Projection mismatch");
  const coords = Object.fromEntries(controls.map(p=>[p.id,p.at]));
  const sources = [rose,here.Berlin[3],"https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/",
    ...physicalSources,"https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/"];
  const land = {
    coast:M.shores(projection,westernCoast,{box:[-5,-5,867,970]}),
    rivers:M.streams(projection,westernRivers),
    lakes:M.shores(projection,westernLakes),
    ridges:M.streams(projection,westernBelts)
  };
  const places = {
    settlements:{
      Marrakech:{at:coords.Marrakech,offset:[12,17],major:true},
      Berlin:{at:coords.Berlin,offset:[10,-15],major:true},
      Geneva:{at:coords.Geneva,offset:[-19,-14],major:true},
      "JAL terminal":pin(1108,235,49),"Tokyo traffic":pin(1019,537,41),Shinjuku:pin(1196,764,67)
    },
    titles:{
      "The narrator prepares rooms":caption(321,810,16),
      "A Welshman in the bar":caption(649,241,16),
      "The narrator listens":caption(431,396,16),
      "Vienna":caption(759,309,21),"Yomiuri disappears":caption(719,367,16),
      "Atlantic Ocean":{at:[131,418],kind:"sea",size:17},
      "Mediterranean Sea":{at:[475,579],kind:"sea",size:16},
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
  const note = "The narrator works in Marrakech and Berlin. He takes a call in Geneva about a disappearance in Vienna. Its hollow ring marks the Welshman’s report. The western map uses modern cities, coasts and waters from Natural Earth. Ridges sketch its mountain regions. Two sketches at right pick up the recollection in Japan. Only the escape with Fox has an arrow. The door, skyline and terminal are imagined.";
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
    {land,scene,places,passages:[
      gap("Marrakech","Berlin","He names his departure and arrival but leaves the route undescribed."),
      gap("Berlin","Geneva","The recollection moves from a meeting in Berlin to the call in Geneva."),
      gap("Geneva","JAL terminal","A day separates the call from the meeting with Fox. The intervening journey is offstage."),
      passage("Tokyo traffic","Shinjuku",[[1109,591],[1173,664]])
    ]});
}

// Natural Earth v5.1.2, lon/lat. Keep secondary ranges for the closer western view.
// These hand-drawn axes follow ne_50m_geography_regions_polys Range/mtn
// label areas and give only the approximate extent of each range.
const alps = [[6.35,44.25], [6.65,45.4], [7.75,46.1], [9.05,46.7], [11.2,46.95], [13.7,47.1], [15.1,47.4]];
const highAtlas = [[-8.6,30.98], [-7.8,31.12], [-6.45,31.65], [-5.2,32.28], [-4.25,32.55]];
const westernBelts = [
  alps,
  // PYRENEES
  [[-1.4,42.93], [-0.3,42.92], [0.75,42.65], [1.87,42.59], [2.62,42.5]],
  highAtlas,
  // ATLAS SAHARIEN
  [[-1.38,32.55], [0.77,33.59], [2.7,34.38], [4.47,35.1]],
  // CARPATHIAN MOUNTAINS
  [
    [18.4,49.33], [20.28,49.31], [21.93,49.42], [24.5,48.12], [25.71,46.5], [25.59,45.55], [23.91,45.38],
    [22.46,45.21]
  ],
  // APPENNINI
  [[9.84,44.38], [11.09,44.04], [12.75,43.05], [13.35,42.39], [14.14,41.69], [15.65,40.44]],
  // Cord. Cantábrica
  [[-6.41,43.02], [-4.78,43.13], [-2.99,43.08]],
  // Dinaric Alps
  [[14.5,45.6], [15.89,44.95], [17.88,43.97], [19.18,43.07], [20.2,42.5]]
];
const continentalBelts = [
  alps, highAtlas,
  // URAL MOUNTAINS
  [
    [57.96,52.1], [58.11,54.28], [59.3,56.88], [58.97,59.8], [59.33,63.12], [60.05,64.95], [62.94,66.14],
    [65.54,67.54]
  ],
  // CAUCASUS MTS.
  [[38.55,44.55], [40.82,43.62], [43.05,43.05], [45.24,42.45], [47.67,41.46], [48.65,40.86]],
  // HIMALAYAS
  [
    [76.75,33.18], [78.42,31.85], [80.53,30.64], [82.25,29.55], [84.46,28.56], [86.87,27.98], [89.33,27.91],
    [92.12,27.83], [94.2,28.5]
  ],
  // HINDU KUSH
  [[67.38,35.23], [68.94,35.64], [71.23,36.25], [73.83,36.46]],
  // KARAKORAM RA.
  [[75.65,36.57], [76.5,35.78], [78.6,34.52]],
  // KUNLUN MOUNTAINS
  [[79.32,36.23], [81.5,35.96], [86.59,36.64], [91.65,36.12], [96.27,35.85]],
  // TIAN SHAN
  [[73.76,41.1], [78.41,41.79], [82.69,42.14], [86.52,43.4], [90.1,43.54], [93.52,43.3]],
  // ZAGROS MOUNTAINS
  [[46.87,35.2], [47.96,33.57], [50.25,31.83], [51.88,29.69], [54.68,28.11]],
  // ALTAY MOUNTAINS
  [[83.91,50.21], [87.72,49.29], [91.16,46.19], [96.82,44.24]],
  // WESTERN GHATS
  [[73.58,19.38], [73.89,17.32], [74.66,15.18], [75.55,12.94], [76.73,11.31]],
  // ETHIOPIAN HIGHLANDS
  [[38.53,15.15], [38.06,12.83], [38.89,10.1], [38.08,8.36], [37.05,6.19]]
];

// Main stems from ne_50m_rivers_lake_centerlines. Join contiguous named
// reaches downstream and retain a single branch at deltas. Use M.trace and M.simplify
// with a reach of 0.208° on the wider sheet and 0.061° in the west.
const continentalRivers = [
  // Danube
  [
    [8.22,48.05], [9.3,48.08], [12.03,49.03], [14.58,48.22], [16.21,48.38], [17.76,47.77], [19.07,47.81],
    [18.73,46.01], [19,45.4], [20.25,45.15], [20.73,44.69], [22.5,44.71], [22.92,43.83], [25.5,43.67],
    [27.86,44.26], [28.21,45.45], [29.61,44.92]
  ],
  // Volga
  [
    [32.6,57.25], [32.73,56.94], [34.67,56.21], [35.67,56.84], [36.52,56.64], [37.39,56.86], [38.45,57.76],
    [38.41,58.29], [40.01,57.57], [40.84,57.8], [43.18,57.33], [43.34,56.73], [44.57,56.09], [46.49,56.34],
    [49,55.69], [49.25,55.11], [48.46,54.26], [49.1,53.48], [50.13,53.24], [48.52,53.1], [47.9,52.12],
    [46.03,51.51], [45.83,50.36], [44.53,48.6], [45.86,48.35], [47.8,46.77], [48,46.37], [47.65,45.66]
  ],
  // Nile
  [
    [31.77,-0.94], [32.74,-0.55], [33.26,0.38], [32.84,1.4], [32.1,1.66], [32.3,2.2], [31.37,2.19], [31.4,2.95],
    [32.02,3.61], [31.52,4.33], [31.79,5.59], [30.55,7.52], [30.2,8.93], [30.46,9.49], [31.45,9.35], [32.27,10.15],
    [32.11,10.51], [32.65,11.1], [32.8,13], [32.2,14.64], [32.63,16.26], [33.63,16.82], [33.97,17.79],
    [33.54,19.17], [33.14,19.5], [31.3,18.02], [30.81,18.15], [30.51,18.79], [30.37,20.77], [31.54,22.25],
    [32.86,23.21], [32.92,24.77], [32.5,25.48], [32.73,26.13], [32.02,26.2], [30.87,27.5], [30.74,28.23],
    [31.29,29.78], [30.4,31.46]
  ],
  // Blue Nile
  [
    [37.18,11.04], [37.2,11.91], [38.46,11.04], [38.38,10.14], [37.66,9.88], [36.48,10.47], [35.72,10],
    [35.37,10.14], [35.16,11.14], [34.41,11.64], [33.59,13.57], [33.57,14.34], [32.49,15.63]
  ],
  // Congo
  [
    [27,-5.4], [26.88,-4.73], [26.01,-3.96], [25.49,0.24], [22.56,2.1], [21.97,2.18], [19.9,1.86], [18.71,1.22],
    [18.11,-0.12], [16.22,-2.18], [15.87,-3.93], [13.55,-5.4]
  ],
  // Niger
  [
    [-10.73,9.09], [-10.8,10.29], [-9.66,10.68], [-7.96,12.63], [-6.95,13.32], [-4.41,14.31], [-3.03,16.65],
    [-0.46,16.96], [0.74,15.41], [0.68,14.99], [2.31,13.3], [2.52,12.55], [4.69,10.96], [4.65,9.31], [6.29,8.71],
    [6.72,8.14], [6.71,5.98], [6.08,4.29]
  ],
  // Euphrates
  [
    [41.46,40.18], [40.17,39.89], [40.12,39.57], [38.49,39.45], [38.81,38.87], [38.37,38.55], [39.25,38.15],
    [37.85,37.29], [38.27,36.56], [38.08,36.07], [39.83,35.68], [40.99,34.43], [42.37,34.33], [42.88,33.58],
    [44.03,33.16], [44.77,31.48], [46.48,30.9], [47.44,31], [48.55,29.96]
  ],
  // Tigris
  [
    [39.64,38.42], [40.43,37.83], [41.8,37.71], [42.9,36.69], [43.85,34.19], [44.43,33.91], [44.4,33.29],
    [45.38,32.6], [46.69,32.44], [47.44,31]
  ],
  // Irtysh and lower Ob
  [
    [90.33,47.65], [89.41,46.99], [85.52,48.02], [84.28,47.73], [83.51,48.27], [83.53,48.89], [84.2,49.16],
    [83.96,49.38], [82.27,50.19], [78.35,50.86], [76.48,52.89], [75.57,53.28], [74.56,54.4], [73.35,54.85],
    [73.02,55.3], [74.71,56.06], [74.51,56.89], [72.9,57.46], [68.23,58.17], [68.92,59.45], [69.87,59.83],
    [69.83,60.65], [65.14,63.07], [66.03,64.15], [65.26,65.1], [65.82,66.14], [66.66,66.63], [68.66,66.75],
    [67.31,66.64]
  ],
  // Yenisey
  [
    [94.46,51.73], [92.15,51.8], [92.44,52.38], [91.37,52.71], [91.95,53.4], [90.94,54.72], [92.18,55.29],
    [92.48,55.6], [92.3,55.92], [93.74,56.48], [93.18,57.98], [92.47,58.24], [90.17,60.31], [89.64,61.24],
    [90.15,61.57], [87.28,63.36], [88.03,65.69], [87.91,66.06], [87.27,66.19], [87.46,66.39], [86.29,66.58],
    [86.73,66.85], [86.29,67.57], [86.54,68.21], [85.99,68.84], [85.95,69.49], [83.41,70]
  ],
  // Lena
  [
    [107.98,54], [108.11,54.2], [107.78,54.29], [107.05,53.84], [106.06,53.86], [105.22,54.38], [105.08,55.01],
    [105.81,55.87], [105.69,56.27], [106.28,56.5], [105.67,56.74], [107.47,57.29], [109.97,58.61], [112.39,59.27],
    [114.89,60.75], [115.8,60.72], [118.32,59.72], [121.16,60.62], [124.15,60.6], [128.75,61.32], [129.64,61.75],
    [130.05,62.4], [129.59,63.31], [124.59,65.1], [123.09,67.45], [124.09,69.1], [125.56,70]
  ],
  // Amur
  [
    [117.87,49.51], [119.26,50.07], [119.16,50.41], [120.68,51.97], [120.66,52.57], [120.09,52.79], [120.99,53.28],
    [123.61,53.55], [126.05,52.74], [127.71,49.67], [129.5,49.39], [130.55,48.86], [131,47.69], [132.48,47.71],
    [136.16,48.99], [136.83,49.59], [137.19,50.61], [140.21,51.81], [140.4,52.47], [139.86,53.15], [140.84,53.09]
  ],
  // Indus
  [
    [81.64,31.45], [81.19,31.67], [81.19,32.32], [79.73,32.44], [76.29,34.71], [75.86,35.3], [74.7,35.84],
    [74.34,35.41], [73.42,35.54], [72.89,35], [72.84,34.2], [72.04,33.76], [70.86,31.57], [70.61,29.02],
    [68.94,27.72], [68.34,27.6], [67.91,26.91], [68.35,25.14], [67.45,24.04]
  ],
  // Ganges
  [
    [79.84,30.89], [79.74,30.54], [78.2,30], [78.02,29.49], [78.43,28.15], [79.52,27.57], [80.65,26.14],
    [82.23,25.24], [82.88,25.14], [83.17,25.51], [84.43,25.75], [86.24,25.3], [87.52,25.37], [87.94,24.96],
    [88.49,23.13], [88.09,22.22]
  ],
  // Brahmaputra
  [
    [82.4,30.41], [84.85,29.21], [90.08,29.36], [93.25,29.01], [95.29,29.85], [95.39,29.41], [94.81,28.85],
    [95.44,27.88], [94.44,27.01], [89.89,25.9], [89.71,23.96], [90.27,23.46]
  ],
  // Irrawaddy
  [
    [97.98,28.42], [98.34,28.01], [98.04,27.71], [98.37,26.85], [98.1,25.87], [97.29,25.31], [97.18,24.21],
    [96.33,24.15], [96.01,21.91], [95.48,21.87], [94.74,20.85], [95.17,19.71], [95.07,18.59], [95.65,17.39],
    [95.6,16.9], [94.89,16.18]
  ],
  // Mekong
  [
    [94.08,33.16], [94.92,33.14], [96.94,31.97], [97.38,30.78], [98.62,29.13], [99.34,25.32], [100.51,24.54],
    [100.07,23.28], [101.17,21.79], [100.11,20.26], [100.32,20.39], [100.65,19.83], [102.23,20.01], [101.82,19.6],
    [101.46,17.9], [102.1,18.21], [102.68,17.82], [103.49,18.42], [104.74,17.46], [104.82,16.47], [105.62,15.7],
    [105.52,15.33], [105.93,14.83], [105.98,12.29], [104.95,11.66], [105.1,10.88], [105.83,10]
  ],
  // Yangtze
  [
    [90.79,34.3], [92.99,34.1], [94.66,34.74], [97.01,33.31], [98.21,32.33], [98.86,31.32], [98.61,31.21],
    [99.6,27.43], [100,26.9], [100.39,27.84], [100.46,26.24], [101.73,26.6], [101.91,25.98], [102.99,26.4],
    [102.9,27.31], [103.85,28.67], [105.86,28.84], [106.57,29.59], [107.63,29.87], [108.5,30.89], [111.1,30.85],
    [111.54,30.29], [112.25,30.28], [112.41,29.74], [113.13,29.46], [114.4,30.66], [115.5,29.88], [116.33,29.82],
    [118.31,31.34], [118.69,32.07], [119.64,32.24], [120.07,31.96]
  ],
  // Yellow River
  [
    [96.16,35.13], [97.29,34.84], [97.93,35.08], [98.47,34.44], [99,34.43], [99.32,33.75], [100.19,33.6],
    [100.74,33.93], [102.39,33.43], [102.21,33.9], [100.38,34.83], [100.25,35.7], [100.9,36.14], [102.95,35.81],
    [104.03,36.1], [104.71,36.63], [104.35,37.17], [105.91,37.66], [106.85,39.02], [106.72,40.02], [107.86,40.86],
    [111.41,40.01], [110.5,38.11], [110.78,37.61], [110.38,37.01], [110.58,35.53], [110.27,34.64], [111.84,35.07],
    [112.86,34.81], [114.68,34.93], [117.35,37.08], [119.04,37.81]
  ]
];

const westernRivers = [
  // Danube
  [
    [8.22,48.05], [8.49,47.93], [9.3,48.08], [10.71,48.68], [11.68,48.79], [12.03,49.03], [12.91,48.84],
    [13.2,48.64], [14.58,48.22], [15.15,48.2], [15.5,48.42], [16.21,48.38], [16.66,48.16], [17.11,48.15],
    [17.76,47.77], [19.07,47.81], [19.06,47.48], [18.88,47.15], [18.98,46.74], [18.87,46.59], [18.92,46.27],
    [18.73,46.01], [18.92,45.6], [19.06,45.53], [19,45.4], [19.27,45.28], [19.86,45.27], [20.25,45.15],
    [20.35,44.91], [20.64,44.83], [20.73,44.69], [21.36,44.83], [22.09,44.54], [22.5,44.71], [22.73,44.57],
    [22.55,44.54], [22.53,44.38], [23.03,44.08], [22.87,43.95], [22.92,43.83], [25,43.71]
  ],
  // Rhine
  [
    [8.75,46.68], [9.52,46.91], [9.48,47.17], [9.63,47.47], [9.18,47.67], [8.7,47.69], [8.58,47.59], [7.93,47.56],
    [7.53,47.67], [7.58,48.06], [7.84,48.64], [8.49,49.33], [8.38,49.61], [8.44,49.77], [8.3,49.98], [7.8,50.04],
    [7.61,50.22], [7.61,50.37], [7.34,50.49], [7.03,50.8], [6.97,51], [6.69,51.3], [6.69,51.52], [6.36,51.78],
    [5.62,51.89], [4.58,51.72], [3.98,51.85]
  ],
  // Rhône
  [
    [8.25,46.48], [7.96,46.33], [7.65,46.33], [7.09,46.15], [6.87,46.4], [6.43,46.43], [5.9,46.12], [5.68,45.68],
    [5.35,45.85], [4.87,45.77], [4.78,45.44], [4.86,44.91], [4.67,44.35], [4.71,44.13], [4.84,44.01], [4.62,43.72],
    [4.79,43.4]
  ],
  // Elbe
  [
    [15.58,50.69], [15.88,50.37], [15.82,50.11], [15.24,50.03], [15.09,50.15], [14.63,50.22], [14.39,50.44],
    [14.06,50.54], [14.2,50.75], [14.14,50.92], [13.44,51.19], [12.83,51.79], [12.15,51.87], [11.69,52.07],
    [11.69,52.21], [11.98,52.44], [12.01,52.77], [11.92,52.92], [10.68,53.37], [10.08,53.44]
  ],
  // Oder
  [
    [17.62,49.74], [17.95,49.64], [18.31,49.89], [18.25,50.22], [17.88,50.72], [16.87,51.23], [16.47,51.24],
    [16.41,51.6], [15.85,51.74], [15.68,52.01], [14.7,52.11], [14.55,52.36], [14.62,52.53], [14.13,52.88],
    [14.58,53.45], [14.58,53.64]
  ],
  // Vistula
  [
    [18.88,49.64], [18.81,49.93], [19.2,50.04], [19.85,50.01], [20.52,50.14], [21.51,50.48], [21.78,50.69],
    [21.78,51.19], [21.96,51.39], [21.45,51.7], [21.24,51.92], [21.22,52.07], [20.84,52.38], [19.96,52.42],
    [19.2,52.64], [18.77,52.93], [18.27,53.09], [18.2,53.17], [18.31,53.29], [18.74,53.52], [18.87,53.78],
    [18.85,54.13], [18.98,54.35]
  ],
  // Thames
  [[-2.02,51.69], [-1.28,51.76], [-1.07,51.48], [-0.76,51.56], [-0.43,51.39], [-0.05,51.5], [0.42,51.47]],
  // Seine
  [
    [4.71,47.58], [4.41,48.08], [3.86,48.52], [2.82,48.41], [2.5,48.58], [2.25,48.91], [1.72,48.99], [0.78,49.47],
    [0.44,49.47]
  ],
  // Loire
  [
    [4.2,44.82], [3.93,44.87], [3.9,44.97], [3.95,45.2], [4.26,45.48], [4.16,45.85], [4.03,45.98], [4.1,46.17],
    [3.98,46.46], [3.49,46.83], [3.08,46.99], [2.88,47.5], [2.36,47.8], [1.77,47.87], [1.16,47.47], [0.08,47.22],
    [-0.42,47.4], [-1.74,47.22]
  ],
  // Ariège and Garonne
  [[1.81,42.63], [1.62,42.86], [1.36,43.69], [1.08,44.03], [-0.34,44.64], [-0.56,44.83], [-0.55,45]],
  // Po
  [
    [7.11,44.71], [7.42,44.69], [7.62,44.85], [7.73,45.13], [7.98,45.22], [8.36,45.2], [8.64,45.05], [9.96,45.13],
    [10.49,44.93], [10.87,45.07], [11.19,45.06], [11.57,44.91], [12.08,45.02], [12.52,44.97]
  ],
  // Ebro
  [
    [-4.19,43.01], [-3.96,42.83], [-3.63,42.9], [-3.01,42.76], [-2.64,42.52], [-1.99,42.39], [-0.3,41.31],
    [0.33,41.37], [0.36,41.26], [0.53,41.25], [0.65,41.12], [0.54,40.98], [0.55,40.8], [0.89,40.72]
  ],
  // Douro
  [
    [-2.84,41.93], [-2.44,41.8], [-2.36,41.61], [-2.5,41.52], [-3.04,41.52], [-3.94,41.69], [-5.31,41.46],
    [-6.18,41.55], [-6.88,41.06], [-7.24,41.19], [-8.43,41.08], [-8.67,41.15]
  ],
  // Tagus
  [
    [-1.91,40.6], [-2.14,40.8], [-2.58,40.72], [-3.1,40.16], [-4.06,39.88], [-4.32,39.84], [-4.76,39.98],
    [-5.07,39.8], [-6,39.85], [-7.45,39.68], [-7.98,39.49], [-8.38,39.47], [-8.79,39.08]
  ],
  // ne_10m_rivers_lake_centerlines adds southern Spain and Morocco at 0.05°.
  // Guadalquivir
  [
    [-2.9,37.99], [-2.78,38.16], [-2.86,38.2], [-3.36,37.93], [-4.19,38.07], [-5.24,37.78], [-5.4,37.66],
    [-5.84,37.61], [-6,37.5], [-6.19,36.93]
  ],
  // Moulouya
  [
    [-5.41,32.59], [-5.03,32.73], [-4.9,32.86], [-4.75,32.8], [-4.34,32.84], [-3.95,33.07], [-3.68,33.32],
    [-3.53,33.87], [-3.19,34.41], [-2.34,35.12]
  ],
  // Sebou
  [
    [-5.07,33.16], [-5.06,33.26], [-4.58,33.52], [-4.52,33.65], [-4.64,33.91], [-4.91,34.07], [-4.91,34.27],
    [-5.4,34.27], [-6.11,34.61], [-6.36,34.53], [-6.5,34.34], [-6.68,34.27]
  ],
  // Oum Er Rbia
  [
    [-5.08,33.02], [-5.36,32.78], [-5.64,32.83], [-5.92,32.63], [-6.07,32.67], [-6.67,32.35], [-7.07,32.29],
    [-7.39,32.45], [-7.62,32.46], [-7.91,32.69], [-8.12,33.17], [-8.33,33.26], [-8.35,33.34]
  ],
  // Sous
  [[-8.55,30.53], [-9.61,30.37]]
];

// The Caspian is an interior ring in ne_50m_land. The other outlines are
// ne_50m_lakes traced at 0.184° on the wider sheet and 0.03° in the west.
const continentalLakes = [
  [
    [50.68,46.94], [49.35,46.52], [48.73,45.9], [47.46,45.68], [46.72,44.45], [47.31,44.1], [47.46,43.56],
    [47.65,43.88], [47.46,43.04], [47.73,42.68], [49.46,40.8], [50.37,40.28], [49.55,40.19], [49.36,39.35],
    [48.96,39.08], [49.08,37.67], [51.76,36.61], [53.97,36.82], [53.87,38.95], [53.27,39.34], [53.24,39.61],
    [53.6,39.55], [53.45,39.94], [52.99,39.99], [53.04,39.77], [52.8,40.05], [52.94,41.04], [53.87,40.65],
    [54.38,40.69], [54.7,41.07], [53.75,42.13], [52.97,41.98], [52.85,41.2], [52.47,41.89], [52.6,42.76],
    [51.3,43.17], [50.83,44.19], [50.25,44.41], [50.41,44.62], [51.54,44.53], [51.01,44.92], [51.42,45.36],
    [53.2,45.33], [52.77,45.57], [53.17,46.67], [52.92,46.95]
  ],
  [
    [29.84,61.23], [30.85,61.78], [32.53,61.12], [32.9,60.69], [32.58,60.21], [31.7,60.24], [31.51,59.92],
    [31.11,59.93], [30.5,60.84]
  ],
  [
    [34.72,-0.09], [34.8,-0.3], [34.08,-0.58], [33.92,-1.51], [33.3,-1.92], [33.52,-2], [33.23,-2.1], [33.77,-2.24],
    [33.42,-2.53], [32.94,-2.42], [32.76,-2.98], [32.81,-2.52], [32.24,-2.28], [31.97,-2.61], [31.8,-2.79],
    [31.66,-2.02], [31.95,-0.13], [33.36,0.47], [33.48,0.22], [33.97,0.21], [34.28,-0.35]
  ],
  [
    [109.86,55.54], [109.54,54.12], [109.18,53.64], [108.94,53.86], [108.53,53.51], [108.98,53.39], [106.31,52.32],
    [105.97,51.77], [104.66,51.48], [103.72,51.71], [105.17,51.91], [106.54,52.71], [108.22,53.98], [109.24,55.57],
    [109.76,55.77]
  ],
  [
    [14.04,59.08], [13.8,58.72], [12.58,58.37], [12.31,58.4], [12.61,58.62], [12.47,58.93], [13.24,58.91],
    [13.15,59.35], [14.03,59.32]
  ],
  [
    [36.42,61.39], [35.86,60.87], [34.85,61.03], [35.61,61.2], [34.34,61.83], [34.59,61.94], [34,62.52],
    [34.64,62.1], [34.56,62.54], [35.11,62.05], [35.54,62.35], [34.49,62.9], [35.74,62.52], [35.69,62.04]
  ],
  [[78.3,42.59], [77.51,42.18], [76.23,42.39]],
  [
    [78.99,46.75], [79.24,46.68], [79.02,46.45], [78.45,46.3], [75.46,46.67], [74.28,46], [74.09,45.51],
    [74.06,44.99], [73.44,45.81], [74.63,46.75], [78.3,46.47]
  ],
  [
    [32.23,22.67], [31.11,21.67], [31.68,22.63], [32.5,22.76], [32.86,23.34], [32.71,23.49], [32.93,23.94],
    [32.99,22.96]
  ]
];
const westernLakes = [
  [
    [17.98,59.33], [17.88,59.27], [17.3,59.27], [16.91,59.45], [16.14,59.45], [16.04,59.48], [16.47,59.52],
    [16.57,59.61], [16.65,59.56], [17.06,59.57], [17.37,59.5], [17.39,59.58], [17.69,59.54], [17.67,59.59],
    [17.76,59.62], [17.81,59.55], [17.77,59.41]
  ],
  [
    [14.04,59.08], [14.09,59.08], [13.99,58.99], [13.98,58.87], [13.8,58.72], [13.36,58.62], [13.24,58.51],
    [13.15,58.52], [13.15,58.6], [13.04,58.6], [12.58,58.37], [12.57,58.43], [12.31,58.4], [12.61,58.62],
    [12.43,58.8], [12.47,58.84], [12.47,58.93], [12.58,58.83], [12.71,59.04], [12.82,59.08], [13.24,58.91],
    [13.1,59.25], [13.15,59.35], [13.25,59.31], [13.28,59.36], [13.68,59.39], [13.75,59.33], [14.03,59.32],
    [14.05,59.24], [13.93,59.09]
  ],
  [[6.87,46.43], [6.85,46.38], [6.34,46.36], [6.13,46.2], [6.16,46.3], [6.34,46.46], [6.59,46.53]],
  [[-6.49,54.72], [-6.32,54.71], [-6.27,54.66], [-6.35,54.5], [-6.43,54.5], [-6.56,54.51], [-6.58,54.56]],
  [
    [14.93,58.78], [14.89,58.59], [14.95,58.51], [14.69,58.39], [14.54,58.14], [14.25,57.81], [14.16,57.8],
    [14.12,57.92], [14.39,58.41], [14.63,58.68], [14.93,58.85], [14.97,58.85]
  ],
  [
    [17.59,46.77], [17.48,46.72], [17.28,46.72], [17.27,46.76], [17.67,46.85], [17.95,46.99], [18.08,47.05],
    [18.16,47.01], [18.14,46.96]
  ],
  [[9.73,47.53], [9.45,47.51], [9.25,47.6], [9.13,47.78]]
];

// Refine the world outline for the closer view. M.trace(ne_50m_land,
// [-20,23,25,61], {reach:0.073,islands:0.048}).land
const westernCoast = [
  [
    [22.62,58.62], [23.32,58.45], [22.37,58.22], [22.15,57.97], [21.99,58], [22.19,58.15], [21.88,58.26],
    [21.98,58.39], [21.86,58.5]
  ],
  [
    [23.85,35.54], [24.17,35.6], [24.11,35.5], [24.31,35.36], [25,35.41], [25,34.95], [24.75,34.95], [24.71,35.09],
    [24.46,35.16], [23.59,35.26], [23.57,35.53], [23.67,35.51], [23.74,35.66]
  ],
  [
    [23.42,38.96], [23.53,38.81], [24.13,38.65], [24.28,38.22], [24.59,38.12], [24.5,37.97], [24.21,38.12],
    [24.04,38.39], [23.65,38.44], [23.14,38.84], [22.88,38.85], [23.26,39.03]
  ],
  [
    [19.08,57.84], [18.81,57.71], [18.79,57.48], [18.91,57.4], [18.34,56.98], [18.15,56.92], [18.21,57.01],
    [18.29,57.08], [18.11,57.27], [18.14,57.56], [18.54,57.83], [18.9,57.92]
  ],
  [
    [12.57,55.79], [12.55,55.66], [12.22,55.47], [12.41,55.29], [12.09,55.19], [12.05,54.82], [11.86,54.77],
    [11.65,55.19], [11.29,55.2], [11.17,55.33], [11.07,55.63], [10.98,55.72], [11.32,55.75], [11.47,55.94],
    [11.63,55.96], [11.69,55.73], [11.82,55.7], [11.93,55.9], [11.87,55.97], [12.22,56.12], [12.58,56.06]
  ],
  [[10.65,55.61], [10.82,55.32], [10.79,55.13], [10.44,55.05], [9.97,55.21], [9.86,55.52]],
  [
    [3.15,39.79], [3.46,39.7], [3.15,39.33], [2.8,39.39], [2.63,39.56], [2.5,39.48], [2.37,39.61], [2.78,39.85],
    [3.16,39.97]
  ],
  [
    [9.63,40.88], [9.81,40.5], [9.64,40.27], [9.71,40.02], [9.56,39.17], [9.06,39.24], [8.97,38.96], [8.65,38.93],
    [8.42,39.21], [8.4,39.48], [8.55,39.84], [8.41,39.92], [8.47,40.29], [8.19,40.65], [8.22,40.91], [8.57,40.85],
    [9.23,41.26], [9.62,41.02]
  ],
  [
    [9.48,42.81], [9.55,42.13], [9.19,41.38], [8.81,41.59], [8.89,41.7], [8.62,41.96], [8.7,42.04], [8.57,42.36],
    [8.71,42.55], [9.14,42.73], [9.29,42.69], [9.36,43.02]
  ],
  [
    [15.58,38.22], [15.1,37.46], [15.3,37.06], [15.11,36.69], [14.56,36.78], [14.14,37.1], [13.91,37.1],
    [13.17,37.48], [12.76,37.57], [12.44,37.82], [12.73,38.18], [12.9,38.03], [13.29,38.19], [13.79,37.98],
    [15.5,38.29], [15.63,38.27]
  ],
  [
    [-3.11,58.52], [-3.21,58.32], [-3.99,57.96], [-4.04,57.85], [-3.86,57.82], [-4.13,57.58], [-3.4,57.71],
    [-2.07,57.7], [-1.78,57.47], [-2.59,56.56], [-3.31,56.36], [-2.89,56.4], [-2.67,56.25], [-3.36,56.03],
    [-3.79,56.1], [-2.15,55.9], [-1.66,55.57], [-1.23,54.7], [-0.67,54.5], [-0.08,54.12], [-0.21,54.02],
    [0.12,53.61], [-0.66,53.72], [-0.29,53.69], [0.27,53.34], [0.36,53.16], [0.05,52.91], [0.28,52.81],
    [0.56,52.97], [1.27,52.92], [1.66,52.75], [1.75,52.47], [1.56,52.09], [1.23,51.97], [1.27,51.85], [0.75,51.73],
    [0.9,51.69], [0.89,51.57], [0.42,51.47], [1.41,51.36], [1.4,51.18], [0.96,50.93], [0.3,50.78], [-0.79,50.77],
    [-1.42,50.9], [-1.33,50.82], [-1.52,50.75], [-2.03,50.73], [-2.04,50.6], [-3,50.72], [-3.4,50.63],
    [-3.68,50.24], [-4.19,50.39], [-4.73,50.29], [-5.12,50.04], [-5.62,50.05], [-5.66,50.13], [-4.89,50.53],
    [-4.58,50.78], [-4.52,50.98], [-4.3,51.03], [-4.19,51.19], [-3.14,51.21], [-2.43,51.74], [-3.29,51.39],
    [-3.89,51.59], [-4.23,51.57], [-4.09,51.66], [-4.53,51.75], [-4.9,51.63], [-5.26,51.88], [-4.15,52.33],
    [-3.98,52.54], [-4.08,52.61], [-4.1,52.92], [-4.68,52.81], [-4.27,53.14], [-3.76,53.31], [-3.1,53.26],
    [-3.17,53.39], [-3.06,53.43], [-2.75,53.31], [-3.06,53.51], [-2.93,53.73], [-3.05,53.84], [-2.9,53.96],
    [-2.87,54.18], [-3.17,54.13], [-3.59,54.56], [-3.46,54.77], [-3.04,54.95], [-3.55,54.95], [-3.96,54.78],
    [-4.82,54.85], [-4.91,54.69], [-5.17,54.99], [-5.06,54.99], [-4.68,55.5], [-4.89,55.7], [-4.87,55.87],
    [-4.58,55.94], [-4.84,56.05], [-4.8,56.16], [-5.23,55.89], [-5.08,56.2], [-5.41,56], [-5.39,55.77],
    [-5.56,55.39], [-5.73,55.33], [-5.68,55.62], [-5.5,55.8], [-5.62,55.81], [-5.61,56.06], [-5.19,56.76],
    [-5.65,56.53], [-6.13,56.72], [-5.73,56.85], [-5.86,56.9], [-5.56,57.23], [-5.79,57.38], [-5.8,57.47],
    [-5.58,57.55], [-5.74,57.67], [-5.61,57.88], [-5.16,57.88], [-5.41,58.07], [-5.34,58.24], [-5.01,58.26],
    [-5.09,58.38], [-5.02,58.57], [-4.43,58.51], [-3.26,58.65], [-3.05,58.63]
  ],
  [
    [-7.18,55.06], [-6.95,55.18], [-6.13,55.22], [-5.72,54.82], [-5.88,54.64], [-5.58,54.66], [-5.47,54.5],
    [-5.67,54.55], [-5.61,54.27], [-6.35,53.99], [-6.14,53.58], [-6.03,52.93], [-6.22,52.54], [-6.46,52.35],
    [-6.32,52.25], [-6.89,52.16], [-6.97,52.25], [-8.06,51.83], [-8.41,51.89], [-8.35,51.74], [-8.81,51.58],
    [-9.74,51.47], [-9.84,51.48], [-9.52,51.68], [-10.12,51.6], [-9.6,51.87], [-10.08,51.77], [-10.38,51.87],
    [-9.91,52.12], [-10.39,52.13], [-10.36,52.21], [-9.77,52.25], [-9.91,52.4], [-9.63,52.55], [-8.78,52.68],
    [-8.99,52.76], [-9.18,52.63], [-9.92,52.57], [-9.46,52.82], [-9.3,53.1], [-8.93,53.21], [-10.09,53.41],
    [-10.12,53.55], [-9.72,53.6], [-9.9,53.73], [-9.58,53.81], [-9.58,53.88], [-9.91,53.86], [-9.86,54.1],
    [-10.09,54.16], [-10.06,54.26], [-8.55,54.24], [-8.62,54.35], [-8.13,54.64], [-8.76,54.68], [-8.38,54.89],
    [-8.27,55.15], [-7.67,55.26], [-7.56,55.12], [-7.66,54.97], [-7.48,55.05], [-7.52,55.25], [-7.31,55.37],
    [-6.96,55.24]
  ],
  [[22.92,58.83], [22.54,58.69], [22.41,58.86], [22.06,58.94], [22.65,59.09], [22.91,58.99], [23.01,58.83]],
  [[-17.19,32.87], [-16.69,32.76], [-16.84,32.65], [-17.17,32.72]],
  [[-16.33,28.38], [-16.42,28.15], [-16.66,28.01], [-16.84,28.38], [-16.12,28.58]],
  [[-13.72,28.91], [-13.86,28.87], [-13.82,29.01], [-13.5,29.21], [-13.42,29.2], [-13.48,29.01]],
  [
    [-14.2,28.17], [-14.33,28.06], [-14.49,28.1], [-14.23,28.22], [-14,28.71], [-13.83,28.69], [-13.86,28.41],
    [-13.93,28.25]
  ],
  [[-15.4,28.15], [-15.44,27.81], [-15.66,27.76], [-15.81,27.89], [-15.68,28.15]],
  [[-17.83,28.49], [-18,28.76], [-17.93,28.84], [-17.74,28.79]],
  [[10.96,33.72], [10.76,33.72], [10.73,33.86], [10.92,33.89], [11.03,33.81]],
  [[-4.41,54.19], [-4.79,54.07], [-4.61,54.27], [-4.4,54.4]],
  [[-5.11,55.45], [-5.33,55.48], [-5.32,55.71], [-5.16,55.67]],
  [[-5.78,56.34], [-6.31,56.29], [-6.14,56.49], [-6.31,56.6], [-6.1,56.65], [-5.76,56.49]],
  [[-6.13,55.93], [-6.09,55.66], [-6.31,55.61], [-6.33,55.77], [-6.49,55.7], [-6.45,55.83]],
  [
    [-1.31,60.54], [-1.07,60.38], [-1.28,59.89], [-1.29,60.15], [-1.41,60.19], [-1.66,60.28], [-1.37,60.33],
    [-1.57,60.49], [-1.36,60.61]
  ],
  [[-4.2,53.32], [-4.08,53.26], [-4.42,53.18], [-4.57,53.39], [-4.32,53.42]],
  [[-3.06,59.03], [-2.76,58.96], [-2.83,58.89], [-3.23,58.99], [-3.35,58.99], [-3.31,59.13]],
  [
    [-6.2,58.36], [-6.55,58.09], [-6.43,58.02], [-6.96,57.75], [-7.08,57.81], [-6.86,57.92], [-7.05,58.02],
    [-7.03,58.22], [-6.73,58.19], [-6.78,58.3], [-6.24,58.5]
  ],
  [
    [-6.14,57.5], [-6.14,57.31], [-5.67,57.23], [-5.95,57.05], [-6.03,57.2], [-6.32,57.2], [-6.75,57.46],
    [-6.31,57.67]
  ],
  [[19.99,60.35], [20.24,60.28], [20.19,60.19], [19.75,60.1], [19.69,60.27], [19.85,60.22], [19.82,60.39]],
  [[16.53,56.29], [16.4,56.31], [16.41,56.57], [17,57.32], [17.12,57.32]],
  [[15.09,55.02], [14.68,55.1], [14.71,55.24], [15.13,55.14]],
  [
    [13.71,54.38], [13.71,54.28], [13.48,54.34], [13.36,54.25], [13.16,54.36], [13.23,54.58], [13.42,54.7],
    [13.66,54.56], [13.58,54.46]
  ],
  [[11.36,54.89], [11.74,54.81], [11.77,54.68], [11.59,54.66], [11.04,54.77], [11.06,54.94]],
  [[-1.07,50.69], [-1.25,50.59], [-1.52,50.67], [-1.31,50.77]],
  [[4.29,39.84], [3.87,39.96], [3.85,40.06], [4.23,40.03]],
  [[1.45,38.92], [1.22,38.9], [1.3,39.03], [1.61,39.09]],
  [
    [20.61,38.38], [20.76,38.07], [20.52,38.11], [20.45,38.23], [20.35,38.18], [20.41,38.34], [20.52,38.33],
    [20.56,38.47]
  ],
  [[20.08,39.43], [19.88,39.46], [19.65,39.73], [19.93,39.77], [19.85,39.67]],
  [
    [17.98,59.33], [18.56,59.39], [18.62,59.33], [18.41,59.29], [18.29,59.11], [16.98,58.65], [16.21,58.64],
    [16.92,58.49], [16.65,58.43], [16.77,58.21], [16.69,57.92], [16.56,57.81], [16.65,57.5], [16.48,57.27],
    [16.53,57.07], [16,56.22], [15.83,56.12], [14.78,56.16], [14.75,56.03], [14.56,56.05], [14.22,55.83],
    [14.34,55.53], [14.17,55.4], [13.32,55.35], [12.89,55.41], [12.97,55.75], [12.47,56.29], [12.8,56.26],
    [12.66,56.44], [12.86,56.45], [12.88,56.62], [12.42,56.91], [12.05,57.45], [11.96,57.43], [11.88,57.68],
    [11.73,57.72], [11.7,57.97], [11.45,58.12], [11.43,58.34], [11.25,58.37], [11.15,58.99], [11.39,59.07],
    [10.83,59.18], [10.64,59.39], [10.6,59.76], [10.57,59.59], [10.4,59.52], [10.43,59.28], [10.18,59.01],
    [9.84,58.96], [9.56,59.11], [9.66,58.97], [9.31,58.86], [9.4,58.81], [9.32,58.75], [8.52,58.3], [7.47,58.02],
    [7,58.02], [6.88,58.15], [6.59,58.1], [6.66,58.26], [6.05,58.38], [5.59,58.62], [5.52,58.82], [5.61,59.01],
    [6.1,58.87], [6.36,59], [6.1,58.95], [5.89,59.1], [5.95,59.3], [6.4,59.56], [5.36,59.17], [5.13,59.23],
    [5.3,59.64], [6.22,59.82], [5.73,59.86], [6.14,60.23], [6.52,60.41], [6.53,60.15], [6.72,60.42], [7,60.51],
    [6.15,60.35], [5.15,59.64], [5.21,60.09], [5.69,60.12], [5.29,60.21], [5.14,60.45], [5.65,60.69], [5.24,60.57],
    [5.05,60.71], [5.01,61], [25,61], [25,23], [-16.18,23], [-16.21,23.1], [-15.81,23.75], [-15.8,23.84],
    [-15.98,23.67], [-15.9,23.84], [-14.9,24.72], [-14.79,25.4], [-14.41,26.25], [-13.58,26.74], [-13.18,27.66],
    [-12.95,27.91], [-11.99,28.13], [-11.43,28.38], [-10.49,29.06], [-9.85,29.81], [-9.62,30.35], [-9.88,30.72],
    [-9.81,31.42], [-9.35,32.09], [-9.25,32.57], [-8.51,33.25], [-6.9,33.97], [-6.35,34.78], [-5.92,35.79],
    [-5.4,35.93], [-5.28,35.9], [-5.34,35.75], [-5.11,35.47], [-4.63,35.21], [-3.39,35.21], [-2.97,35.41],
    [-2.84,35.13], [-1.91,35.09], [-0.92,35.67], [-0.43,35.86], [-0.05,35.83], [0.31,36.16], [1.26,36.52],
    [2.59,36.6], [2.97,36.78], [3.78,36.9], [4.76,36.9], [5.3,36.65], [6.49,37.09], [6.93,36.92], [7.24,36.97],
    [7.2,37.09], [7.43,37.06], [7.91,36.86], [8.82,37], [9.69,37.34], [9.84,37.31], [9.83,37.14], [9.88,37.25],
    [10.2,37.21], [10.29,36.78], [10.41,36.73], [10.95,37.06], [11.05,37.07], [11.13,36.87], [10.48,36.18],
    [10.59,35.89], [11,35.63], [11.12,35.24], [10.69,34.68], [10.06,34.21], [10.16,33.85], [10.45,33.66],
    [10.71,33.69], [10.72,33.51], [10.96,33.63], [11.26,33.31], [11.2,33.25], [12.28,32.86], [12.75,32.8],
    [13.28,32.91], [15.18,32.39], [15.36,32.16], [15.5,31.66], [15.83,31.36], [17.83,30.93], [18.67,30.42],
    [19.12,30.27], [19.71,30.49], [20.11,30.96], [20.14,31.2], [19.93,31.82], [20.12,32.22], [20.62,32.58],
    [21.64,32.94], [22.19,32.92], [23.09,32.62], [23.11,32.33], [23.29,32.21], [25,31.91], [25,40.97],
    [24.79,40.86], [24.48,40.95], [24.08,40.72], [23.76,40.75], [23.87,40.42], [24.21,40.33], [24.34,40.15],
    [23.91,40.36], [23.73,40.33], [23.97,40.11], [23.95,39.97], [23.66,40.22], [23.43,40.26], [23.43,40.12],
    [23.67,39.96], [23.4,39.99], [23.31,40.22], [22.9,40.4], [22.92,40.59], [22.63,40.5], [22.59,40.04],
    [23.33,39.17], [23.15,39.1], [23.16,39.26], [22.92,39.31], [22.89,39.17], [23.07,39.04], [22.57,38.87],
    [23.25,38.66], [23.97,38.28], [24.06,37.77], [23.97,37.68], [23.54,38.03], [23.05,37.9], [23.2,37.62],
    [23.49,37.46], [23.16,37.33], [22.73,37.54], [23.16,36.45], [22.72,36.79], [22.61,36.78], [22.49,36.45],
    [22.08,37.03], [21.96,36.99], [21.89,36.74], [21.74,36.86], [21.58,37.08], [21.68,37.39], [21.12,37.89],
    [21.4,38.2], [21.66,38.18], [21.82,38.33], [22.85,37.97], [23.18,38.13], [22.42,38.44], [21.47,38.32],
    [21.33,38.49], [21.3,38.37], [21.11,38.38], [20.77,38.87], [21.11,38.9], [21.12,39.03], [20.78,39.01],
    [20.3,39.33], [19.85,40.04], [19.32,40.41], [19.46,40.41], [19.34,40.66], [19.58,41.79], [19.19,41.95],
    [18.65,42.44], [17.05,43.01], [17.72,42.85], [16.9,43.39], [16.39,43.54], [15.99,43.52], [15.94,43.66],
    [15.19,44.17], [15.12,44.26], [15.47,44.27], [14.98,44.6], [14.85,45.08], [14.55,45.3], [14.31,45.34],
    [13.9,44.83], [13.63,45.11], [13.52,45.48], [13.78,45.63], [13.63,45.77], [13.21,45.77], [12.5,45.46],
    [12.49,45.55], [12.27,45.45], [12.23,45.24], [12.52,44.97], [12.25,44.72], [12.4,44.22], [13.56,43.57],
    [14.18,42.51], [15.17,41.93], [16.16,41.9], [15.9,41.51], [17.95,40.66], [18.46,40.22], [18.34,39.82],
    [18.08,39.94], [17.87,40.28], [17.4,40.34], [17.18,40.5], [16.93,40.46], [16.52,39.75], [17.11,39.38],
    [17.17,39], [16.62,38.8], [16.55,38.41], [16.06,37.94], [15.72,37.94], [15.64,38.18], [15.82,38.3],
    [15.93,38.67], [16.2,38.76], [16.21,38.94], [15.69,39.99], [14.95,40.24], [14.95,40.47], [14.77,40.67],
    [14.34,40.6], [14.46,40.73], [14.04,40.81], [13.73,41.24], [13.09,41.24], [12.63,41.47], [11.64,42.29],
    [11.14,42.39], [11.17,42.54], [10.71,42.94], [10.51,42.97], [10.52,43.2], [10.19,43.95], [8.77,44.42],
    [8,43.88], [7.26,43.7], [6.57,43.2], [6.12,43.07], [5.41,43.23], [5.06,43.44], [4.71,43.37], [4.05,43.59],
    [3.26,43.19], [3.04,42.84], [3.31,42.29], [3.15,42.16], [3.25,41.94], [2.08,41.29], [1.03,41.06], [0.71,40.82],
    [0.86,40.69], [0.6,40.61], [-0.08,39.88], [-0.33,39.42], [-0.13,38.97], [0.2,38.76], [-0.52,38.32],
    [-0.81,37.77], [-0.72,37.63], [-1.33,37.56], [-1.64,37.39], [-2.19,36.75], [-2.45,36.83], [-2.79,36.71],
    [-4.37,36.72], [-4.67,36.51], [-5.17,36.42], [-5.36,36.13], [-5.63,36.03], [-6.04,36.19], [-6.38,36.64],
    [-6.22,36.91], [-6.4,36.83], [-6.88,37.19], [-6.86,37.28], [-7.83,37.01], [-8.6,37.12], [-9,37.03],
    [-8.81,37.43], [-8.88,38.45], [-8.67,38.42], [-8.8,38.52], [-9.21,38.45], [-9.25,38.66], [-9.02,38.75],
    [-8.94,39], [-8.79,39.08], [-9.14,38.74], [-9.36,38.7], [-9.48,38.8], [-9.37,39.34], [-8.84,40.12],
    [-8.68,40.75], [-8.76,41.7], [-8.89,41.76], [-8.78,41.94], [-8.88,41.95], [-8.89,42.11], [-8.69,42.27],
    [-8.82,42.29], [-8.73,42.41], [-8.81,42.64], [-9.03,42.59], [-8.93,42.8], [-9.24,43.04], [-8.87,43.33],
    [-8.36,43.4], [-8.25,43.44], [-8.26,43.58], [-7.7,43.76], [-7.06,43.55], [-5.85,43.65], [-4.52,43.42],
    [-3.6,43.52], [-2.2,43.32], [-1.63,43.44], [-1.48,43.56], [-1.25,44.56], [-1.08,44.69], [-1.15,44.76],
    [-1.25,44.67], [-1.08,45.53], [-0.55,45], [-0.79,45.47], [-1.2,45.71], [-1.03,45.74], [-1.15,46.31],
    [-1.79,46.51], [-2.06,46.81], [-2.02,47.04], [-2.2,47.16], [-2.03,47.27], [-1.74,47.22], [-2.5,47.31],
    [-2.43,47.47], [-2.77,47.51], [-2.79,47.63], [-4.31,47.82], [-4.68,48.04], [-4.33,48.17], [-4.58,48.29],
    [-4.24,48.3], [-4.72,48.36], [-4.72,48.54], [-3.23,48.84], [-2.69,48.54], [-2.45,48.65], [-2,48.58],
    [-1.91,48.7], [-1.38,48.65], [-1.57,48.81], [-1.58,49.2], [-1.86,49.68], [-1.26,49.68], [-1.14,49.39],
    [-0.16,49.3], [0.42,49.45], [0.13,49.51], [0.19,49.7], [1.41,50.09], [1.59,50.25], [1.58,50.74], [1.77,50.94],
    [3.43,51.39], [4.23,51.39], [3.45,51.54], [3.74,51.6], [4.27,51.47], [4,51.6], [4.18,51.61], [3.95,51.81],
    [4.03,51.93], [4.48,52.31], [4.77,52.94], [5.06,52.96], [5.53,53.27], [6.82,53.44], [7.2,53.28], [7.05,53.38],
    [7.21,53.65], [7.63,53.7], [8.01,53.69], [8.2,53.43], [8.33,53.61], [8.5,53.39], [8.62,53.88], [9.21,53.86],
    [9.78,53.55], [9.31,53.86], [8.98,53.93], [8.91,54.26], [8.64,54.29], [8.65,54.4], [8.96,54.54], [8.68,54.79],
    [8.62,55.42], [8.13,55.6], [8.16,56.61], [8.67,56.5], [8.89,56.74], [9.07,56.79], [9.2,56.7], [9.25,57.01],
    [9.11,57.04], [8.77,56.73], [8.47,56.66], [8.27,56.75], [8.62,57.11], [9.43,57.17], [9.96,57.58], [10.61,57.74],
    [10.44,57.56], [10.52,57.24], [10.3,57], [10.28,56.62], [10.85,56.52], [10.89,56.36], [10.62,56.2],
    [10.37,56.25], [10.18,55.87], [9.9,55.84], [10.02,55.76], [9.59,55.49], [9.67,55.27], [9.45,55.04], [9.69,55],
    [9.75,54.81], [10.02,54.67], [9.87,54.47], [10.73,54.32], [11.01,54.38], [11.01,54.18], [10.81,54.08],
    [10.92,54], [11.4,53.94], [12.11,54.17], [12.58,54.47], [13.03,54.41], [13.45,54.14], [13.72,54.15],
    [13.95,53.8], [14.58,53.64], [14.56,53.82], [13.93,53.88], [13.83,54.13], [14.38,53.92], [16.19,54.29],
    [16.56,54.55], [17.26,54.73], [18.09,54.84], [18.76,54.68], [18.44,54.74], [18.84,54.37], [19.41,54.39],
    [19.86,54.63], [19.97,54.92], [20.4,54.95], [20.68,55.1], [21.11,55.62], [21.03,55.35], [20.59,54.98],
    [21.19,54.94], [21.24,55.46], [21.06,55.81], [21.03,56.64], [21.07,56.82], [21.35,57.02], [21.46,57.32],
    [21.73,57.57], [22.55,57.72], [23.14,57.32], [23.29,57.09], [23.65,56.97], [24.38,57.25], [24.3,57.78],
    [24.53,58.35], [24.11,58.27], [23.77,58.36], [23.51,58.66], [23.68,58.79], [23.5,58.79], [23.43,58.92],
    [23.49,59.2], [24.08,59.29], [24.05,59.37], [24.38,59.47], [25,59.52], [25,60.17], [24.45,60.02], [23.46,59.99],
    [23.02,59.82], [23.2,60.02], [22.91,60.21], [22.75,60.06], [22.46,60.03], [22.58,60.38], [21.44,60.6],
    [21.37,61], [17.21,61], [17.25,60.7], [17.66,60.54], [17.96,60.59], [18.56,60.25], [18.54,60.15], [18.79,60.08],
    [18.99,59.83]
  ]
];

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
