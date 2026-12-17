// Run node tools/generators/sprawl.js [data/sprawl-ID] to redraw one or all views.
// The novels share three kinds of evidence. Each short story has its own scale.
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const M = require("../kit/map");
const { bands, regions } = require("../kit/tree");
const { fitProjection } = require("../fit-projection");
const plates = require("../../data/plates/pilgrims.json");
const locations = require("../../data/volume-locations.json");
const works = require("../../data/works/pilgrims.json").filter(w => w.group === "sprawl");
const [N, C, O, J, B, R] = works;
const trilogy = [N, C, O];
const title = "The Sprawl trilogy";
const primary = (work,episode) => "William Gibson, " + work.title + " (" + work.edition.split(", ").at(-1) + "), " + episode + "; checked against an unofficial transcription";
const cite = (work, n) => plates[work.id].sources[n - 1].at(-1);
const transcript = "William Gibson, Johnny Mnemonic (Omni, May 1981), opening through the contest and closing account, pp. 1–13; checked against an unofficial transcription";
const rose = "William Gibson, New Rose Hotel (Omni, July 1984), from the airport capsule through the flight into Shinjuku; checked against an unofficial online text";
const bibliography = "https://fanac.org/conpubs/Readercon/Readercon%208/Readercon%208%20Souvenir%20Book.pdf#page=20";
const sample = "https://www.everand.com/book/216436426/Burning-Chrome";
const limits = {
  [N.id]: "Case sees the face change during a freeze in the feed. Molly never confirms the image. The closing paragraph names no source for the laugh.",
  [C.id]: "The three strands meet through the struggle over Angie and the cores. Marly catches two boxes in the dome. Only the later one contains material from her jacket.",
  [O.id]: "The patient is identified after his arrival. The aleph permits meetings with constructs. Colin describes another intelligence on the final drive. The story ends before any arrival.",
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
  const sources = [neu[2],neu[6],neu[11],neu[10],zero[7],zero[10],
    mona[0],mona[4],mona[9],zero[1],neu[4],zero[8],zero[9],mona[8],mona[3]];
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
      "Turning back a quilt in Ashpool’s room, Molly exposes a dead girl and turns her face to the light. Case recognizes a likeness from the restaurant before the transmission stops."),"teal"),
    rule([[157,548],[189,548],[213,527],[235,574],[254,535],[271,555],[292,548],[347,548]],"red",3),
    text(252, 601, "The pain reaches both", 22,"caption"),
    card(252, 663, 354, "Only Case sees Linda", 26, claim(N,"relay","Linda in the relay","Ch. 15 · SimStim",[0,1],
      "Case can feel an injury in Molly’s leg through the link. When the dead woman takes on Linda’s face, only Case can speak for the image."),"teal",true),
    ...figures(3,252,753,70,"teal"), text(252,810,"The boy, Linda, another Case",21),
    card(252,868,340,"Whose laugh?",27,claim(N,"laugh","Three figures and a laugh","Chs. 8 and 24 · the two laughs",[2,3,10],
      "Case sees Linda wearing his jacket. A laugh follows the sight of the three figures. The cold sensation in chapter 8 suggests Dixie, but the last lines never name the speaker.")),
    card(700, 302, 352, "Virek’s seven boxes", 26, claim(C,"commission","The commission","Ch. 2 · interview",[9],
      "Virek hires Marly to identify an artist. These seven boxes belong to the investigation.")),
    ...boxes(570, 342, 7),
    rect(530,408,340,108,"ink",undefined,2,"dashed"),
    card(700, 461, 300, "The box she catches", 26, claim(C,"snag","Caught in the machinery","Orbital dome · maps and mirrors",[4],
      "Marly catches a box of old maps with mirror showing where the seas should be. She has taken off her jacket. A moving arm catches a sleeve, and her purse goes next.")),
    rect(530,659,340,234,"ink","gold",4), rect(542,671,316,210,"ink","paper"),
    shape([[562,500],[600,500],[612,536],[601,642],[607,699],[580,715],[559,703],[570,632],[574,543]],"red","red",3),
    rule([[581,518],[590,546],[582,631],[589,694]],"red",1.5,"dashed"),
    card(745,564,248,"Jacket leather",27,claim(C,"leather","From Marly’s jacket","Dome · the strut and the sermon screen",[4,5,11],
      "The jacket comes back with pieces missing. Paco reports Virek’s death and dismisses Marly while she is still in the dome. Jones draws her attention to a new box."),"red"),
    text(745,619,"Paco ends the job",22,"caption"),
    card(726,707,252,"Her own box",25,claim(C,"receipt","Another catch","P. 236 · contents",[5,12],
      "The box Marly catches after Paco’s announcement contains her jacket leather, seven numbered holofiche tabs, a crumpled Gauloise wrapper and a brasserie matchbook."),"red"),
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
    card(1146,568,340,"Bobby at Factory",28,claim(O,"factory","A man on a stretcher","Chs. 2 and 21 · stretcher and retinal scan",[6,14],
      "Kid Afrika brings a silent patient to Slick. The opening leaves the man unnamed. A retinal search gives Gentry the name Robert Newmark and the name of his mother.")),
    rule([[975,637],[1133,637]],"ink",5), oval(1000,618,14,13,"ink","ink"),
    shape([[1018,612],[1055,611],[1116,621],[1124,630],[1018,630]],"ink","ink"),
    rect(1263,600,53,41,"violet","violet"), rect(1280,591,18,8,"violet","violet"),
    rule([[1263,621],[1205,621],[1205,672],[1118,672],[1118,703]],"violet",5),
    rect(977,703,338,189,"violet",undefined,3),
    card(1146,743,319,"Slick hears Bobby",25,claim(O,"aleph","Inside the aleph","Chs. 31 and 43 · Slick’s question and the cable",[7,8,13],
      "The man on the stretcher can talk to Slick inside the aleph. Molly’s exchange with 3Jane about the battery cable makes the machine’s dependence on power painfully clear."),"violet"),
    ...figures(4,1146,804,74,"violet"),
    card(1146,856,324,"Bobby, Angie, Finn, Colin",21,claim(O,"company","The last drive","Ch. 45 · dawn visitors and the car",[13],
      "3Jane appears earlier among Angie’s visitors. The Finn drives, Bobby helps Angie into the car and Colin sits in the back. The prospect of contact gives no arrival near Centauri."))
  ];
  return board("sprawl", "What comes through", "Read down each novel. A borrowed view carries a face only Case can see. A strip of leather makes the investigator part of a box. A battery sustains a conversation that the body on a stretcher cannot hold. The eyes, boxes and cable are emblems. The job ends between Marly’s two catches. At the foot of the last column, Colin joins the travelers.",
    sources, trilogy.map(w => book(w, [...new Set(spec.filter(s => s.books?.includes(w.title)).flatMap(s => s.refs.map(i => sources[i])))])), spec, "Three encounters at a distance");
}

function fares() {
  const sources = [cite(B, 1), cite(B, 2),
    "William Gibson, Burning Chrome, pp. 211–213, Rikki’s Zeiss Ikon brochure and Tiger’s plans · Maryland archive pagination",
    "William Gibson, Burning Chrome, pp. 218–219, café, glasses, Hollywood and the packed bags · Maryland archive pagination"];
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
        : card(457,y+120,247,"Hollywood",38,claim(B,"hollywood","Rikki’s own fare","P. 219 · one-way ticket",[0,3],
          "Rikki tells Jack she has a one-way ticket to Hollywood. Chiba comes up as something she might do later."),tint),
      text(923,y+63,jack ? "Caller" : "Speaker",17,"heading",tint),
      card(923,y+135,172,jack ? "Jack" : "Rikki",35,jack ?
        claim(B,"credit","His card, her name","P. 220 · credit scan",[1],
          "Jack supplies two different identities. He knows Rikki’s real name and the flight number, but the card and the identification code he enters are his own.") :
        claim(B,"tiger","A place to stay","Pp. 211–213 and 219 · Tiger and the café",[2,3],
          "Tiger had talked of leaving for Hollywood. When Rikki names the destination on her ticket, she says he knows people who can put her up.")),rule([[1065,y+53],[1065,y+164]],tint,3)
    ];
  }
  const spec = [
    ...eye(253,102,119,"teal"), ...eye(1147,102,119,"red"),
    ...stub(205,false), ...stub(496,true),
    text(1216,250,"Possibility",17,"heading","teal"),
    card(1216,312,268,"Chiba?",40,claim(B,"wish","A later possibility","P. 219 · conversation with Jack",[3],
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
    card(967,823,640,"The same eyes on other faces",33,claim(B,"eyes","Jack and the posters","Pp. 211–213 and 220 · brochure and posters",[1,2],
      "Rikki once studied Tally Isham’s eyes in a brochure. Jack now recognizes the eyes on other faces in posters. He cannot say where Rikki went or what became of her career.")),
    text(967,882,"The posters tell Jack nothing about her flight.",23,"caption")
  ];
  return board("sprawl-fare","Who chose Chiba?", "Follow Chiba from the margin of Rikki’s announcement to the destination Jack gives the airline. Both stubs are imagined. The second shows his request. Neither marks an arrival. The eyes below belong to the posters Jack keeps seeing.",
    sources,[book(B,sources)],spec,"Rikki’s ticket and Jack’s call");
}

function capsule() {
  const sources = [...roseRefs,bibliography];
  const site = (x,y,w,title,size,id,name,locator,refs,note,tint="ink") =>
    card(x,y,w,title,size,claim(R,id,name,locator,refs,note),tint);
  const lamp = (x,y) => [
    rule([[x-29,y-4],[x-10,y-32],[x+10,y-32],[x+29,y-4]],"ink",3),
    oval(x,y,29,11,"ink","gold",2),oval(x,y+2,18,5,"rose","paper",1),
    ...[-24,0,24].map(dx=>rule([[x+dx,y+18],[x+dx*1.8,y+37]],"rose",2))
  ];
  // The rise on each side is a scaffold. In the central bay the speaker
  // occupies one capsule, with two ways for the outside world to reach him.
  const spec = [
    ...lamp(83,104),...lamp(1317,104),
    site(276,101,282,"The airport road",25,"road","The frontage","Opening · off the main road",[9],
      "The rack stands on a concrete lot off the road to Narita International. Aircraft in holding patterns can be heard overhead. Later a breeze carries the noise of a pachinko parlor across the road."),
    site(1126,101,271,"Seven nights",26,"nights","A rented week","Opening address · the gun",[0],
      "He has rented seven nights in a sleeping compartment, long enough to make a routine of television and handling Sandii’s gun. The opening already tells us Fox is dead."),
    rect(62,168,1276,163,"ink","ink"),
    ...[84,1316].flatMap(x=>[
      rect(x-15,164,30,752,"ink","ink"),
      ...K.times(8,i=>rect(x-21,189+i*99,42,10,"ink","paper",1)),
      ...K.times(7,i=>rule([[x-10,204+i*99],[x+10,239+i*99],[x-10,281+i*99]],"gold",1.4))
    ]),
    ...[133,976].flatMap(x=>[rect(x,185,291,129,"ink","paper",2),
      rect(x+11,196,269,107,"ink",undefined,1),
      ...[x+21,x+270].flatMap(u=>[oval(u,210,4,4,"ink","ink"),oval(u,290,4,4,"ink","ink")]),
      rect(x+88,193,114,11,"ink","ink"),
      ...K.times(4,i=>rule([[x+63,270+i*6],[x+229,270+i*6]],"ink",1.1))]),
    rect(462,185,476,130,"rose","paper",2),rect(589,185,222,10,"ink","ink"),
    site(277,236,228,"Ceiling TV",24,"screen","The public screen","First description · television",[9],
      "Each compartment has a screen set into its ceiling. A succession of old movies and game shows can fill entire days for the man in hiding. He need only look up.","teal"),
    site(700,235,428,"The New Rose Hotel",31,"capsule","The capsule","Opening and floodlights · Omni, July 1984",[0,9,10],
      "The narrator addresses the missing Sandii from one of a stack of sleeping units a meter high and three long. He has seen a small helicopter searching the area. The bibliography dates the story to July 1984.","rose"),
    text(700,286,"A voice inside a borrowed shell",20,"caption"),
    site(1121,236,229,"Sandii’s Cray",23,"cray","The private screen","The list · before the Frankfurt watches",[1],
      "Sandii’s computer was a present from Fox. The speaker can make a shopping list attributed to Yomiuri pass across its little display again. The list survives in the room with him.","teal"),
    text(303,375,"First meeting",16,"heading"),text(700,375,"A call in October",16,"heading"),text(1098,375,"One day later",16,"heading"),
    ...[303,700,1098].map(x=>({mark:"dot",at:[x,409],r:9,shape:"circle",tint:"teal"})),
    rule([[318,409],[683,409]],"teal",1.8,"dotted"),rule([[717,409],[1083,409]],"teal",1.8,"dotted"),
    site(303,455,323,"Yokohama",29,"first","Sandii in person","First meeting · the bar",[1,2],
      "The narrator meets Sandii in Yokohama. In the room afterward he hears a story of family disgrace and summers in Amsterdam. He chooses that version later, despite hearing her past change at Kamakura."),
    site(700,455,306,"Geneva",30,"call","The hotel call","October · the Welshman’s call",[5,6],
      "The Welshman reports Yomiuri’s disappearance in Vienna and his departure for Marrakech. The narrator listens in a hotel room in Geneva. Fox comes into view a day later."),
    site(1098,455,325,"Narita · JAL",29,"airport","The airport encounter","A day after the call · JAL terminal",[6],
      "Fox meets him in a sushi bar at Narita after getting off an Air Maroc jet. Here the narrator remembers Sandii’s promise to meet him in Shinjuku in a month."),
    site(303,512,337,"Purse emptied",21,"purse","The two inventories","Yokohama and the unnamed town",[1,5],
      "A Japanese passport, bank chip and little pistol come out of her purse on the first night. At the last meeting the narrator puts in a Dutch passport and a matching Swiss chip. He replaces an unlabeled diskette.","rose"),
    site(700,512,342,"Two blocks away",21,"corner","A hotel and a side street","Vienna · the lobby and Singerstrasse",[3,6],
      "The hotel where the narrator places Sandii is a favorite of Yomiuri’s absent wife. The disappearance occurs two blocks from it, on a side street. The narrator in Geneva depends on a caller for the result.","rose"),
    site(1098,512,334,"Less than a week",21,"gold","A limit on the celebration","Wasabi · the later credit check",[6,7],
      "Watching Fox eat, the speaker can now put a limit on the time his partner had left. In Tokyo their paid accounts vanish. The three plates hidden in a suitcase outlast the balance at the bank.","rose"),
    rule([[124,559],[1276,559]],"ink",2),
    // The split above the district leaves one meeting unfilled.
    text(700,624,"Shinjuku",48,"title","rose"),
    ...[361,1039].map((x,i)=>({mark:"dot",shape:i?"circle":"ring",r:22,at:[x,620],tint:i?"teal":"rose"})),
    rule([[392,620],[527,620]],"rose",2,"dashed"),rule([[873,620],[1008,620]],"teal",2),
    site(361,686,409,"Sandii · a promise",29,"promise","One month away","JAL terminal · remembered promise",[3,6],
      "The district had already entered his imagination in Barcelona. Sandii promised a meeting. The narrator does reach the named district, yet he gives no account of seeing her there.","rose"),
    site(1039,686,410,"Fox · an escape",29,"escape","Flight with Fox","Loss of credit · service door",[7,8],
      "A frightened voice on the line from Marrakech wakes the narrator. When their credit disappears he and Fox run through a service door into Tokyo traffic and reach Shinjuku together.","teal"),
    rule([[361,731],[361,761]],"rose",2,"dashed"),rule([[1039,731],[1039,761]],"teal",2),
    site(360,798,398,"The last report",24,"gone","A voice from the Medina","The businessman · final question",[4,7,9],
      "The Portuguese businessman first walked with the narrator in the market. Asked what became of Yomiuri’s companion, he reports that she vanished. The narrator’s suspicions about her motives remain his own.","rose"),
    site(1040,798,407,"The Ginza fall",24,"fall","The broken partnership","An hour before closing · mezzanine",[8],
      "The partners can find no refuge with their former associates. The narrator sees Fox’s fall inside a department store. He did not see the blow. The gold goes with Fox, and the survivor runs for New Rose.","teal"),
    rule([[127,846],[1273,846]],"ink",1.5),
    site(700,889,792,"The helicopter turns back",28,"return","No answer to the last request","Airport road · closing shadow",[9],
      "While moths move in the floodlights, the approaching machine carries no lights of its own. The narrator calls it Hosaka’s. The story ends as he asks Sandii for her hand, before we learn what will reach the hotel.","rose")
  ];
  return board("sprawl-hotel","Twice in Shinjuku", "A scaffold surrounds the recollections of a man in hiding. Dots mark meetings or calls he remembers in person. The open ring marks a promise. Follow the two accounts below Shinjuku to a disappearance and a death. The last shadow belongs to the present. The cutaway is schematic.",
    sources,[book(R,sources)],spec,"An open circle and a full one");
}

// Stable source slots shared by the chronicle, the three portraits and the
// crossing sketches. Chapter numbers refer to the English division of scenes.
const sections = (w,items) => [cite(w,1),...items.map(item=>primary(w,item))];
const neu = [...sections(N,[
  "chs. 1–2, Cheap Hotel, Armitage’s offer, the operation and Linda at the arena",
  "chs. 3–5, the BAMA opening, the relay test, Sense/Net and the Finn’s history of the jeweled head",
  "chs. 6–7, the Corto search, Riviera in the alley and the ringing phones at the Istanbul Hilton",
  "chs. 8–10, Zion, Maelcum, the Flatline’s request and the wasp nest",
  "chs. 11–14, Riviera’s performance, the Turing agents and the Garvey",
  "chs. 15–16, Molly’s climb, the dead Jane and the three-second freeze in the broadcast",
  "chs. 17–19, the cryogenic program, 3Jane’s parents and the approach to the Villa",
  "chs. 20–21, the library, Linda at the bunker, the boy’s offer and Maelcum’s music",
  "chs. 22–23, Morocco, the key, the code and the Kuang run",
  "ch. 24, the Hyatt, the transmissions, the jacket on the steps of data and the anonymous laugh"
]),cite(N,6)];
const zero = [...sections(C,[
  "ch. 2, Brussels gallery, simulated Güell Park and the seven works",
  "ch. 3 and the return to Barrytown, Bobby’s interrupted run and the search for Two-a-Day",
  "the rig briefing, Arizona mall, arrival of Mitchell’s daughter and the flash over the border",
  "the jet in the clearing, reunion with Rudy, medical scans and drive in the borrowed hovercraft",
  "Marly in Paris with Andrea, Paco’s cash, the JAL toroid and the tug",
  "Madison Avenue, the club, Turner’s conversation with Conroy and Bobby’s turn at the deck",
  "the knotted line, the dome, the box of maps and the capture of jacket and purse",
  "the dying flowers in Virek’s park, Samedi, Slide’s reprisal and Paco’s message to Marly",
  "the second catch, Turner’s farewell, Marsha on the news, the Athens boat and Rudy’s rifle"
]),cite(C,5)];
const mona = [...sections(O,[
  "chs. 3–8, Malibu and Brigitte, the Florida squat, Sally in London and Prior at the airport",
  "chs. 9–16, the journey to the bar, the Drag, the visit to the loft and Becker’s family film",
  "chs. 19–23, Gerald’s surgery, Angie’s inquiry, the retinal identification and the mirror",
  "chs. 26–31, Colin’s recordings, Kumiko’s escape and Bobby’s explanation to Slick",
  "chs. 32–36, the broken unit, rooftop meeting, the hover, Margate Road, the shot at Bird and Brigitte’s account",
  "chs. 37–39, the cranes, Colin’s intervention and Molly at Factory",
  "chs. 40–42, Angie’s vision, the call to Yanaka, the bodies and Mona’s denial",
  "chs. 43–45, cable and Judge, Petal’s car, 3Jane’s visits, the young protégée and the ride with Colin"
]),cite(O,3)];

function chronology() {
  const sources = [...neu,...zero,...mona,"https://www.penguinrandomhouse.com/series/C1E/sprawl-trilogy/"];
  const tracks = [
    ["ground","Bodies","Where they are","#38715e"],
    ["image","Images","What they see","#4165a3"],
    ["voice","Voices","What they hear","#985e24"],
    ["trace","Traces","What stays behind","#943748"],
    ["choice","Decisions","What they change","#655089"]
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const events = [];
  function narrative(w,refs) {
    return (position,track,id,name,date,source,note) => events.push({
      id,name,books:[w.title],track,segment:w.id,era:w.id,t:trilogy.indexOf(w)*30+position,
      major:true,kind:"milestone",certainty:"canonical",date:date.split(" · ")[0],
      locator:w.title+" · "+date,note,refs:[source].flat().map(i=>sources.indexOf(refs[i]))
    });
  }
  const a = narrative(N,neu), b = narrative(C,zero), c = narrative(O,mona);
  a(1,"voice","accent","A familiar accent","Ch. 1 · opening at the Chat",0,
    "Case hears the language of the Sprawl far from home. A joke in a port bar gives him a sound to recognize before the story explains why he has been living in Chiba.");
  a(2,"image","memory","Remembering Linda","Ch. 1 · Jarre de Thé, reverie",0,
    "The memory of meeting Linda and of a crossing of the bay runs ahead of the present visit. A vibration in the cup on the table brings Case back to the teashop.");
  a(3,"ground","meeting","Linda sits down","Ch. 1 · across the table",0,
    "Linda now appears in person. She warns Case about Wage. The information and the motive behind it will look different after he discovers what is missing from his room.");
  a(4,"trace","glass","Mirrored door","Ch. 1 · leaving the teashop",0,
    "The last glimpse in this encounter comes by reflection. Case has turned to leave but still has Linda in view through the mirror on the door.");
  a(5,"choice","offer","Terms for a cure","Chs. 1–2 · Molly’s employer",1,
    "Molly intercepts Case inside his rented room at Cheap Hotel. Armitage can offer the operation that makes his old profession possible again. The job comes with a means of enforcing compliance.");
  a(6,"ground","arena","At the fights","Ch. 2 · the white sneaker",1,
    "Case follows Linda around the curving wall. Molly stops a boy with a razor. Case finds Linda dead at the foot of a pillar. His subsequent encounters with her image begin from the knowledge of this loss.");
  a(7,"image","switch","Molly’s senses","Ch. 4 · the switch on the deck",2,
    "In the test Case exchanges the view from his console for Molly’s experience of the street. There is no return channel by which he can ask her to look at something on his behalf.");
  a(8,"voice","recording","Pauley’s voice","Chs. 4–5 · Sense/Net and the recording",2,
    "The team takes a recording of one of Case’s teachers out of the corporate archive. The Flatline speaks in a familiar voice. Its capacity to remember an exchange depends on what Case does at the console.");
  a(9,"trace","corto","Corto’s record","Ch. 6 · the search on Screaming Fist",3,
    "A search through earlier accounts of the raid and its aftermath reveals Colonel Corto beneath the composed face of Armitage. The biography complicates the question of who hired whom.");
  a(10,"ground","alley","An alley in Istanbul","Ch. 7 · Riviera’s capture",3,
    "An apparition rises from Riviera’s body in the alley. The team takes the unconscious man away. The effect on his pursuers gives a first indication of what he can do for an audience.");
  a(11,"voice","rings","A name on the line","Ch. 7 · Hilton lobby",3,
    "A telephone rings as Case passes. The caller identifies itself as Wintermute. The other phones make the interruption follow him across the lobby, past any one point of contact.");
  a(12,"choice","erase","Dixie’s request","Ch. 8 · the recording in Zion",4,
    "The recorded teacher asks for a favor once the job is over. He wants the construct erased. The suggestion of laughter that chills Case here becomes a clue to an unresolved sound much later.");
  a(13,"image","nest","Inside the nest","Ch. 10 · the broken nest",4,
    "Case dreams of breaking open a nest. A familiar corporate emblem appears on its shell. What he can see of growth and repetition will return to him when the structure inside the cores becomes visible.");
  a(14,"trace","dedication","A public dedication","Ch. 11 · the restaurant performance",5,
    "Riviera names 3Jane before projecting his performance. Case has a chance to see the young woman who will be in a position to open the way into the private end of the spindle.");
  a(15,"ground","agents","Turing custody","Ch. 13 · the escort",5,
    "The agents mean to take Case back to Geneva to testify. Their plan breaks down violently on Freeside. Case makes it back to the operation without undertaking the proposed journey.");
  a(16,"ground","injury","Molly’s pain","Ch. 15 · stairs and triangular landing",6,
    "As the broadcast follows Molly up through Straylight, twinges become an ache in the leg she injured on the earlier operation. At the landing she stops to rub it.");
  a(17,"image","face","Linda’s face","Ch. 15 · the dead clone and the freeze",6,
    "Molly turns a dead girl toward the light. The transmission freezes with her fingers on the cheek. Three seconds later Case sees Linda’s face. Nothing Molly says establishes a matching experience on her side.");
  a(18,"trace","cores","The family archive","Ch. 19 · 3Jane at Molly’s bedside",7,
    "3Jane tells Molly she has watched her father kill her mother. The cores make it possible to know a man who went into cold storage before this daughter was born.");
  a(19,"ground","library","The library","Ch. 20 · in front of the monitor",8,
    "Case knows he is lying in a library while the place before his eyes offers him a quite different future. Maelcum is still close enough to intervene on the bodily side of the experience.");
  a(19,"image","beach","The beach","Ch. 20 · the bunker and the strand",8,
    "Linda can recall a past Case recognizes. The sight of her on the strand has duration, warmth and the possibility of continued life together. It coexists with his knowledge of the library.");
  a(20,"choice","coat","A jacket left behind","Ch. 21 · the boy’s offer",8,
    "The boy offers Case a choice. Case gives Linda his leather jacket against the cold and walks away to the sound of Maelcum’s music. The coat remains with the woman on the beach.");
  a(21,"voice","password","Speak to the head","Ch. 23 · the terminal",9,
    "The key lets the party into the room. It cannot take the place of the word that Molly demands of 3Jane. Case appeals to her fear that nothing will ever change inside the Villa.");
  a(22,"image","union","A single design","Chs. 23–24 · Kuang and the nest",[9,10],
    "As the program penetrates the defenses, Case glimpses the design behind the two intelligences. Looking back at the nest, he can distinguish a capacity to act from a capacity to keep personalities alive.");
  a(23,"trace","letter","Molly’s note","Ch. 24 · the Hyatt suite",10,
    "Molly leaves a message beneath the throwing star. The paper accounts for an absence. Case will use the weight that held it in place against the screen in the room.");
  a(24,"voice","signal","An older signal","Ch. 24 · the wall screen",10,
    "The intelligence on the screen reports finding an earlier series of transmissions from the Centauri system. Its new capacity to recognize another intelligence gives the exchange a listener. No flight takes place.");
  a(25,"ground","work","Back at work","Ch. 24 · the Swiss account",10,
    "Case spends the money on his body, another deck and a ticket to the Sprawl. He finds work and meets a woman called Michael before the last glimpse of Linda.");
  a(27,"image","three","Three figures","Ch. 24 · an October run",[10,11],
    "Passing the tiers of a power authority, Case sees the boy, Linda wearing his jacket and a third figure that looks like himself. Its arm is around her shoulders.");
  a(28,"voice","last-laugh","A laugh","Ch. 24 · the final lines",[4,10,11],
    "The sound follows the three figures. Its quality recalls the effect of the Flatline on Case. No speaker is identified. The closing sentence settles only the question of seeing Molly again.");

  b(1,"ground","surgery","Turner’s surgery","Ch. 1 · New Delhi and Singapore",0,
    "A weapon catches Turner on Chandni Chauk. His contract gets him to Singapore in time for a prolonged reconstruction. The Dutch surgeon’s team takes three months to put him together.");
  b(1,"image","childhood","Boyhood supplied","Ch. 1 · the bedroom and the lilacs",0,
    "For most of those months Turner experiences an idealized childhood in New England. Visits from the surgeon enter that life as dreams. The light at the window changes when the patient really wakes.");
  b(2,"choice","ticket","A changed ticket","Ch. 1 · Heathrow counter",0,
    "A sudden return of memory interrupts Turner’s succession of airports. He changes his ticket and flies to Mexico. The change brings him to the coast and into Allison’s company.");
  b(3,"voice","hire","Conroy’s offer","Ch. 1 · aboard the yacht",0,
    "Conroy lets Turner know that his time with Allison has been part of an arrangement. The man recovering on the coast is already under consideration for a delicate transfer between employers.");
  b(4,"ground","handle","Brussels rain","Ch. 2 · at the gallery door",[0,1],
    "Marly has walked through the rain to an interview. The door handle supplies a point of contact in Brussels even as the surface under her hand seems to change.");
  b(4,"image","barcelona","Güell Park","Ch. 2 · the railing",[0,1],
    "The sensation of a railing and the sight of the park in Barcelona bring back an art school excursion. She can compare the reconstruction with a memory without leaving the gallery.");
  b(4,"voice","seven","Virek’s request","Ch. 2 · Paco and the box",1,
    "Virek has found seven works in three years. Paco supplies one for inspection. The count of objects in the example has its own significance and does not measure the size of the collection.");
  b(5,"trace","rescue","A broken connection","Ch. 3 · sixteen seconds",2,
    "Bobby’s first venture is going badly enough for him to count the seconds of his death. A question from a girl and a burst of light interrupt the process. He wakes with a mystery about his rescue.");
  b(6,"choice","rig","A stolen history","Rig · the Maas record",3,
    "Turner accepts an intimate account of the scientist he is meant to extract. A security record supplies memories and scenes that will prove incomplete when it comes to the girl in his charge.");
  b(7,"ground","daughter","Angie arrives","Arizona mall · the unexpected passenger",3,
    "The evacuee at the rendezvous is Christopher Mitchell’s daughter. Turner’s preparations for moving an adult specialist must now serve a frightened young woman. They take off together.");
  b(8,"image","flash","White sky","Jet · border display",3,
    "On regaining consciousness Turner sees a simplified map of the border and then a flash. The plane locates an explosion at the very point they have just left.");
  b(9,"voice","brothers","A brother’s greeting","Rudy’s driveway · the steps",4,
    "Rudy thinks his visitor looks slightly different. Turner explains that his face has been rebuilt from records. The question he has come to ask is whether his brother can scan the girl.");
  b(9.5,"ground","club","At Jammer’s","Madison Avenue to the club",6,
    "Bobby remembers the last time he saw Lucas. From their separation on Madison Avenue the strand involving Jackie leads toward the club, where another pair of fugitives will need shelter.");
  b(10,"trace","circuits","Brain circuitry","Farm · scans recalled in the hover",4,
    "The patterns revealed by Rudy’s machines make the daughter a more complicated passenger than Turner supposed. The monitors left at the farm also give his pursuers a way to learn about her.");
  b(11,"choice","shuttle","Marly goes up","Paco’s cash and the JAL shuttle",5,
    "Marly follows the inquiry away from Paris. She pays the travel agent with money taken from Paco’s bag. On the shuttle the steward addresses her as Ms. Ovski.");
  b(14,"image","maker","The machine","Beyond the knotted line · dome",7,
    "Jones guides Marly into the former corporate cores. In a field of floating possessions, moving arms put objects together into works like the one she inspected in the park.");
  b(15,"voice","conroy","A different employer","Jammer’s office · Conroy on screen",6,
    "Speaking to Turner, Conroy names Virek and explains what the search of Rudy’s farm revealed. The man behind Marly’s commission now wants the passenger Turner brought out of Arizona.");
  b(16,"ground","maps","First catch","Dome · the far wall",7,
    "Marly catches a newly released box and collides with the wall. Its old maps have lost their seas. In the spaces opened by the cuts she sees tarnished mirror.");
  b(17,"trace","jacket","Jacket snagged","Dome · a floating sleeve",7,
    "Looking up from the maps, Marly sees her loose jacket caught by a moving arm. Her purse follows. The jacket comes back first, with neat sections of material missing.");
  b(19,"image","park-return","A dying garden","Bobby · Paco’s warning",8,
    "A system stretched by the hunt for Angie admits an unexpected visitor to Virek’s park. Bobby sees the flowers go gray as Paco urges the old man to disconnect.");
  b(20,"voice","samedi","Through Bobby","Park · the white cross",8,
    "A voice naming itself Samedi comes from Bobby’s own mouth. Virek flees down the path. Later Bobby sees Slide order an attack on Conroy’s position.");
  b(21,"choice","suit","A suit refused","Dome · Jones returns",8,
    "Jones tries to get Marly into the protective suit before the lock is breached. She refuses it. An interruption from the screen ends the argument before Jones can force the issue.");
  b(22,"voice","dismissal","Paco’s news","Dome · the screen above Jones",8,
    "Paco announces Virek’s death and dismisses Marly. Even her working credit is gone. The statement leaves her in the position of a trespasser where she has just solved her employer’s mystery.");
  b(23,"trace","delivery","Her leather","Second catch · p. 236",[9,10],
    "Still in the dome, Marly catches another box. Leather from her jacket lines it. The seven tabs stand beside a cigarette wrapper and a matchbook from a brasserie in Napoleon Court.");
  b(24,"image","marsha","The news recap","Jammer’s · behind Beauvoir",9,
    "As Beauvoir offers Bobby a place with Angie in the Projects, the phone screen behind him shows Bobby’s mother. She survived the bombing he thought had killed her.");
  b(26,"ground","rooftop","Two years later","Rooftop · the boat for Athens",9,
    "Tally Isham and the director look down at her understudy Angie and the young man employed under a rider in her contract. A question about the next assignment brings Marly’s gallery back into the story.");
  b(28,"choice","rifle","A promise to Sally","Last clearing · Rudy’s rifle",9,
    "Turner takes his seven-year-old son shooting in the clearing. A promise to Sally limits them to pine targets. While Turner talks about squirrels the boy thinks about the plane his mother showed him.");

  c(1,"ground","gift","Narita gift","Ch. 1 · departure lounge",0,
    "A secretary brings Kumiko a gift from her father on the way out of Japan. She leaves the unit in her purse through the early part of the flight.");
  c(2,"image","colin","Colin appears","Ch. 1 · the adjoining seat",0,
    "Kumiko’s hand closes on the unit and a boy occupies one of the seats her father has kept empty. Letting go makes the seat appear empty again.");
  c(3,"trace","house","Swain’s house","Ch. 1 · upstairs in Notting Hill",0,
    "Petal brings Kumiko through the snow. In her room the girl has a strong impression of her dead mother. Later, in Brixton, a very different encounter will draw on that memory.");
  c(4,"ground","stretcher","The stretcher","Ch. 2 · Kid Afrika’s arrival",0,
    "On the last day of November a hovercraft arrives at Factory. Slick must provide shelter for a man he cannot question. The battery and the gray mass attached to the stretcher travel with him.");
  c(5,"voice","brigitte","A voice at Malibu","Ch. 3 · the beach and the cemetery",1,
    "Angie hears Brigitte again after treatment. She can place her father’s death seven years earlier and remember learning the names of the beings in her dreams from Beauvoir.");
  c(6,"choice","prior","Prior’s offer","Chs. 4 and 8 · Florida to the aircraft",1,
    "Eddy’s account of an opportunity brings Mona to an airport in the rain. She goes with Prior. The resemblance that makes her interesting to him already predates the promised work.");
  c(7,"ground","tube","The Underground","Ch. 9 · the trip with Sally",2,
    "A question from Sally about her father makes Kumiko blurt out an accusation. Walking through London, she remembers her mother’s drowning. They finally stop at a bar in Earls Court.");
  c(8,"image","film","A family film","Ch. 16 · the vault and the pool",2,
    "Watching Becker’s film, Angie studies 3Jane among her siblings. A photograph of three physically identical sisters cannot account for the filmmaker’s intense interest in just one of them.");
  c(9,"voice","gerald","The surgeon named","Ch. 19 · the proposed work",3,
    "Gerald’s profession puts a new complexion on the supposed job. Mona’s face is central to the arrangement. The people who have brought her here have their own ideas about what should happen to it.");
  c(10,"trace","retina","A retinal match","Ch. 21 · Gentry’s search",3,
    "Gentry identifies the patient as Robert Newmark, allowing for the possibility of purchased eyes. Almost nothing comes back with the name except a birthplace, an identification number and his mother Marsha.");
  c(11,"image","double","Mona’s new face","Ch. 23 · Mirror Mirror",3,
    "Mona can now confront the consequences of Gerald’s work. The comparison with Angie that once made her seem a possible sister has become a question of whether anyone will be able to tell them apart.");
  c(12,"voice","tape","Colin records","Ch. 26 · the billiard room",4,
    "Kumiko replays a conversation in which Swain and Robin Lanier discuss Sally and Angie. Colin has to help identify the speakers. The portions involving Special Branch take several hearings.");
  c(14,"voice","answer","Bobby speaks","Ch. 31 · Bobby and Slick",[4,9],
    "Inside the aleph Slick can question Bobby Newmark. The man on the stretcher identifies the girl Slick saw as 3Jane’s construct and explains that he stole the machine with her already in it.");
  c(14.5,"choice","escape","Out of the house","Chs. 29 and 32 · the winter journey",[4,5],
    "Kumiko makes her way toward Brixton. The street at the top of the stairs gives an ordinary London location to the unusual encounter Tick’s equipment will make possible.");
  c(15,"image","pair","Face to face","Ch. 33 · the roof",5,
    "Molly brings the star across the roof to the waiting car. Mona recognizes Angie at once. Angie’s response to the face looking back at her is less straightforward.");
  c(16,"ground","drive","Sally’s party","Chs. 33 and 36 · the southbound hover",5,
    "Molly, known to Kumiko as Sally, drives down five levels and transfers to a hovercraft. Both the celebrity and her double travel with her. Angie uses Mona’s own name.");
  c(17,"trace","bird","Bird at the window","Ch. 35 · the first assault",5,
    "A point of light on Little Bird’s cheek precedes the shot that throws him back inside. Slick turns to his machines for defense. Later his own boot will leave traces of Bird’s blood in the loft.");
  c(18,"image","impostor","A false mother","Ch. 37 · the crane breaks up",6,
    "Kumiko feels pain as she strikes what appears to be her mother. Colin intervenes and identifies the construct behind the likeness. He can face 3Jane without accepting the authority of the role she has borrowed.");
  c(19,"ground","judge","Beside the Judge","Ch. 38 · the room below the loft",6,
    "A hijacked airship has dropped its cargo outside Factory. Slick searches the room where he keeps his machines. His light catches a woman with mirrored eyes who demands to be taken to Bobby.");
  c(20,"voice","message","A message for Angie","Ch. 40 · the bride",7,
    "Brigitte tells Angie how Continuity might be considered a cousin. Then she identifies herself with the message Mitchell was told to write inside his daughter’s head.");
  c(21,"choice","yanaka","A father answers","Ch. 41 · on Tick’s screen",7,
    "Kumiko asks her father if he ordered the secretaries to let her mother go out alone. He denies it. The girl can now ask about her own return to Tokyo.");
  c(22,"ground","bodies","Beside the stretcher","Ch. 42 · power and the lights",7,
    "Mona sees the life go out of Angie’s eyes as she falls across the dead man. The screen can still show the two together. The survivors have to find a way down from the isolated loft.");
  c(23,"voice","denial","Mona’s own name","Ch. 42 · at the doors",7,
    "Mona insists that she is not Angie. The man listening already knows. His response holds open the possibility that the young woman will have a future with the studio.");
  c(24,"trace","cable","The battery cable","Ch. 43 · power for the Judge",[8,9],
    "Molly runs a finger along the cable as she addresses 3Jane. The threat passes. Slick secures the aleph and solar cells to the Judge, then hands Molly its control unit.");
  c(25,"choice","petal","A drive with Petal","Ch. 44 · London",8,
    "Riding through the city, Kumiko can separate her changed feelings about her mother from what she learned through the call to her father. She asks Petal what has become of Sally.");
  c(26,"image","four","Visitors at dawn","Ch. 45 · oaks and the visits",[8,9],
    "Angie can recognize 3Jane among the visitors. She prefers dreams of her young protégée. The woman who comes to see her among the oaks is absent from the last drive.");
  c(27,"trace","protegee","The first stims","Ch. 45 · the images from Continuity",8,
    "Angie sees a clinic in Jamaica and the successful debut of a young performer. We learn what became of her double through these images, after Mona’s own narration has ended.");
  c(28,"voice","centauri","Colin in the car","Ch. 45 · the last ride",8,
    "Bobby helps Angie into the car. The Finn drives and Colin is in the back. Their talk turns to another intelligence and Centauri. The promise of an imminent arrival is the last thing the reader hears.");

  const basis = "The three sections follow the order of disclosure in the novels. Within a scene read vertically, from a body to an image or voice. The intervals are reading positions.";
  const uncertainty = "Count Zero marks two years before the rooftop scene, then gives the child’s age. Angie dates her father’s death seven years before Malibu. The boy’s age alone supplies no date for Kumiko’s flight.";
  const chronology = {basis,uncertainty,refs:[sources.length-1,sources.indexOf(zero[9]),sources.indexOf(mona[1])],
    travel:"At the door in Brussels, Marly can feel the railing in Güell Park. Find both places at the same instant."};
  const segments = trilogy.map((w,i)=>({id:w.id,t0:i*30,t1:i*30+30,weight:1,mode:"linear",breakAfter:i<2}));
  const eras = segments.map(({id,t0,t1},i)=>({id,t0,t1,segment:id,label:trilogy[i].title,kind:"era"}));
  const ticks = [["Chiba","Straylight"],["Recovery","Orbit"],["Flight","Factory"]].flatMap((pair,i) =>
    pair.map((label,k)=>({label,segment:trilogy[i].id,t:30*i+(k ? 21 : 4),major:true})));
  const links = [
    ["meeting","glass","One last look","Case catches Linda’s reflection in the door as he leaves the teashop."],
    ["switch","face","One way","The inability to ask Molly a question through the relay matters when the image freezes.","foreshadow"],
    ["coat","three","The jacket","Linda still wears the jacket Case left with her. The intervening scenes do not return it to him."],
    ["daughter","circuits","A scan","The unexpected passenger gives Turner a reason to seek out his brother’s medical equipment.","causal"],
    ["conroy","park-return","The hunt","Paco explains how the effort to trap Angie in New York left an opening in the park.","causal"],
    ["jacket","delivery","Jacket leather","Marly loses a piece of her jacket to the machine. It turns up in a different box."],
    ["stretcher","answer","The same visitor","Slick can speak with the man he agreed to shelter by entering the aleph."],
    ["double","pair","Double take","Gerald’s alterations confront the original and the double with nearly matching faces.","causal"],
    ["impostor","yanaka","Two questions","The impostor’s exposure leaves Kumiko with a question for her father. She asks it when he appears on Tick’s screen."]
  ].map(([from,to,label,note,kind="convergence"])=>{
    const [start,end] = [from,to].map(id=>events.find(e=>e.id===id));
    return {from,to,label,shortLabel:label,note,books:start.books,refs:[...new Set([...start.refs,...end.refs])],
      locator:start.locator+" · "+end.date,kind,certainty:"inferred",...(["stretcher","impostor","coat"].includes(from) && {minZoom:1.6})};
  });
  const books = trilogy.map((w,i)=>{
    const chosen = events.filter(e=>e.books[0]===w.title);
    const refs = [neu,zero,mona][i];
    const stops = ids=>ids.split(" ").map(id=>chosen.find(e=>e.id===id));
    const follow = (name,note,subset)=>({name,note,stops:subset.map(e=>e.name),
      refs:[...new Set(subset.flatMap(e=>e.refs.map(r=>refs.indexOf(sources[r]))))]});
    return book(w,refs,[
      follow(["Case and Linda","Turner and Marly","Kumiko and Slick"][i],[
        "Follow Linda from the table to the last glimpse of Case’s jacket.",
        "Turner and Marly both find themselves elsewhere without making the journey.",
        "An empty seat and a stretcher offer different ways to meet someone."
      ][i],chosen),
      ...[
        ()=>[follow("Dixie’s favor","A recorded teacher can ask to be erased. The last sound gives Case a reason to remember him.",stops("recording erase union last-laugh")),
          follow("Three kinds of access","Follow the change from a borrowed sense to a recorded killing and finally a demand for speech.",stops("switch injury face cores password"))],
        ()=>[follow("Marly’s hands","From the first touch of the gallery door to the second catch in orbit, follow the objects that pass through her hands.",stops("handle barcelona seven shuttle maker maps jacket suit dismissal delivery")),
          follow("Bobby and the park","Bobby first needs rescuing himself. Later he becomes the mouthpiece of the visitor Virek cannot escape.",stops("rescue club park-return samedi marsha rooftop"))],
        ()=>[follow("Mona’s chance","A proposed job changes her appearance. Follow the two women to Factory, then see what Continuity has to show Angie.",stops("prior gerald double pair drive bodies denial protegee")),
          follow("Colin’s listeners","An airport guide becomes a recorder and an adversary for 3Jane. At the end he has a different listener.",stops("gift colin house tape escape impostor yanaka petal centauri"))]
      ][i]()
    ]);
  });
  return sheet("sprawl-timeline","A body elsewhere",basis,books,sources,{
    chart:"timeline",archetype:"chronicle",cartouche:[265,36],calendar:"Scenes in reading order",
    chronology,scale:{unit:"scene",xLeft:160,xRight:1365,breakGap:18,segments},
    eras,tracks,axis:{ticks},events,links
  },{layout:"dense",places:{regions:Object.fromEntries(trilogy.map((w,i)=>[w.title,[149+408*i,60,400,860]]))}});
}

function family() {
  const n = [
    primary(N,"ch. 5, the Finn on the clan’s shares, cloning, cold storage and the head"),
    primary(N,"chs. 15–16, the thawed Jane, Ashpool’s death and the lawyers’ timetable for 8Jean"),
    primary(N,"chs. 17–19, Wintermute’s hints, the clone’s parentage and the records of Marie-France’s death"),
    primary(N,"chs. 22–24, Morocco, the clone sister, the code and Case’s recollection of the nest")
  ];
  const c = [
    primary(C,"Turner’s escape from the mall with Mitchell’s daughter and his memory of hunting with Rudy"),
    primary(C,"the jet at the farm, Sally on the porch, Rudy’s scans and the borrowed hovercraft"),
    primary(C,"drive north, the thermos and two accounts of absent mothers"),
    primary(C,"Jammer’s office, Conroy’s account of Oakey at the farm and Turner’s farewell to Angie"),
    primary(C,"the news about Marsha Newmark, the Athens boat two years later and the seven-year-old’s return to the clearing"),
    primary(C,"Barrytown, Bobby’s run in his mother’s apartment, flight and presumed bereavement")
  ];
  const o = [
    cite(O,1),primary(O,"ch. 3, Malibu, Angie on her father’s death, Turner, Beauvoir and Bobby"),
    primary(O,"ch. 16, Filament in Strata, Becker’s film of the two children, ten pairs of embryos and three sisters at the pool"),
    primary(O,"chs. 19–21, Gerald’s operation, Angie’s contract and Gentry’s retinal identification"),
    primary(O,"chs. 28 and 31, Slick’s visits and Bobby’s account of 3Jane’s construct, her estate and the theft"),
    primary(O,"chs. 36 and 40, Brigitte’s account of the divided intelligence, the writing in Angie’s head and Continuity"),
    primary(O,"chs. 34, 37, 41 and 44, Brixton, the crane, Yanaka’s answer and the ride with Petal"),
    primary(O,"chs. 42–45, Mona’s denial, the Judge’s cargo, 3Jane’s visits and Colin in the car")
  ];
  const sources = [...n,...c,...o];
  const houses = [
    {id:"clones",name:"Tessier-Ashpool",color:"#8a3632"},
    {id:"turners",name:"Turner and Rudy",color:"#986524"},
    {id:"mitchell",name:"Mitchell",color:"#356b66"},
    {id:"barry",name:"Newmark",color:"#426d98"},
    {id:"kumiko",name:"Kumiko’s family",color:"#655089"}
  ];
  const rows = [165,345,535,728], nodes = [], edges = [];
  function node(house,id,row,x,name,epithet,locator,refs,note,kind="person",w=143) {
    nodes.push({id,name,epithet,at:[x,rows[row]],house:houses[house].id,locator,refs,note,kind,size:16,h:67,w,
      ...(row<2 && {generation:row}),major:["jane","turner","angie","bobby","kumiko"].includes(id)});
  }
  const link = (from,to,kind,note,extra={}) => edges.push({from,to,kind,note,...extra});
  node(0,"ashpool",0,125,"Ashpool","The founder","Neuromancer · chs. 5, 15, 17, 19",[0,1,2,12],
    "After borrowing to finish Freeside, Ashpool spends decades asleep. The daughter who tampers with his freeze knows him from the archives. He last went under before her birth. The Jane in his room when Molly arrives is a different daughter.");
  node(0,"marie",0,337,"Marie-France","Tessier","Neuromancer · chs. 19, 22 and 24",[2,3,12],
    "She once camped in a coastal blockhouse. Her daughter recognizes the location in Case’s account of a simulated beach. A record in the cores contradicts the story of a laboratory accident repeated by the Finn. 3Jane says she watched her father strangle her mother.");
  node(0,"first-jean",1,119,"Jean","Original son","Mona Lisa Overdrive · ch. 16, vault sequence",[12],
    "The documentary puts two children with the founders before it names any numbered embryos. The sale of the villa at Biarritz finances the cryogenic store at Straylight. The son in this sequence has no numeral in Becker’s account.");
  node(0,"first-jane",1,302,"Jane","Original daughter","Mona Lisa Overdrive · ch. 16, Biarritz and the vault",[12],
    "Jane and Jean are already with their parents when the film introduces ten pairs of embryos. The names recur in the vault with numbers beginning at two. A later cut in the film dwells on the birth of one particular girl, 3Jane.");
  node(0,"jean",2,114,"8Jean","In Melbourne","Neuromancer · chs. 15–16 and 19",[1,2,12],
    "Ashpool mentions an absence on business. The Flatline gets a time of return from the London lawyers and measures it against the progress of Kuang. His likeness gets intruders past security before then. The numbering places him in the cloned cohort.","clone");
  node(0,"sister",2,269,"A thawed Jane","Number unknown","Neuromancer · chs. 15, 17 and 23",[1,2,3],
    "Ashpool ordered a Jane brought out of storage. When Molly turns the dead woman’s face toward the light, Case recognizes the likeness of the restaurant guest. Later Molly tells the living daughter about her clone sister. Nothing in these scenes assigns the victim a number.","clone");
  node(0,"jane",2,423,"3Jane","Holds the word","Neuromancer · chs. 18–19, 22–23 and Mona Lisa Overdrive · ch. 16",[2,3,12],
    "Officially she shares a birthday with nineteen other clones. The film singles out her surrogate birth and studies her beside identical sisters. At Straylight her knowledge of her mother’s plans and of the password gives this particular daughter leverage over both machines.","clone");
  node(0,"neuromancer",3,118,"Neuromancer","Keeps a person","Neuromancer · chs. 20, 22–24",[3,15],
    "The intelligence that can preserve Linda with her memories does not need a borrowed mask to speak to Case. It calls the other intelligence its brother. In the later account Angie hears through the jeweled head, their moment of union gives way to fragmentation.","ai");
  node(0,"wintermute",3,276,"Wintermute","Acts outside","Neuromancer · chs. 17 and 19, the voice in the cores",[2,3],
    "A voice encourages young 3Jane to tamper with her father’s freeze. It can enlist a daughter against a founder but needs her help with the final barrier. Case assigns it the work of decision and action when he looks back on the operation.","ai");
  node(0,"construct",3,449,"3Jane’s construct","In the aleph","Mona Lisa Overdrive · chs. 31, 37, 43 and 45",[14,16,17],
    "Bobby stole the device with 3Jane already inside. The woman outside died, leaving lawyers and programs to carry out her instructions. The 3Jane inside can barter with Bobby, torment Kumiko and later visit Angie. Molly can still touch the cable supplying power to her world.","ai",165);

  node(1,"turner-mother",0,537,"Their mother","Ill at home","Count Zero · northbound hover, coffee from the thermos",[6],
    "Turner tells Angie how differently he and Rudy responded to their circumstances. Rudy remained in the county through their mother’s long illness. Turner got as far away as he could. The explanation comes out only after Angie asks where he was.");
  node(1,"rudy",1,476,"Rudy","The brother","Count Zero · ground approach to the farm and the office call",[4,5,7,8],
    "Turner’s childhood hunting companion can hide an aircraft and examine a sick girl. His instruments leave records that Conroy’s men can read. Years later the boy in the clearing knows Rudy as an uncle he cannot remember.");
  node(1,"sally",1,630,"Sally","At the farm","Count Zero · porch, departure and return to the clearing",[5,7,8],
    "Sally tends Angie, packs the food for the drive and sees the travelers off beside Rudy. Conroy says Oakey found evidence of a woman but no woman at the farm. Turner promises Sally that no animals will die on the hunt.");
  node(1,"turner",1,785,"Turner","Leaves and returns","Count Zero · childhood flashback and closing clearing",[4,6,8],
    "Fleeing Arizona brings Turner back to Rudy. In the last scene, the advice Rudy gave him about squirrels becomes something he can tell a child of his own. Even the rifle in his hands has come down from his brother.");
  node(1,"boy",2,704,"Turner’s boy","Seven years old","Count Zero · final paragraphs, plane in the trees",[8],
    "His mother showed him a plane that could hold a handprint in color. His father takes him there with Rudy’s rifle. Their conversations leave him curious about the uncle he has lost and the Dutchman in his father’s joke.");
  node(2,"christopher",0,756,"Christopher Mitchell","Maas scientist","Count Zero · rendezvous, daughter’s account in the hover",[4,6,7,11,15],
    "The man Turner is hired to extract has arranged for his daughter to leave instead. She describes a mother she scarcely knew and a childhood under a corporate contract. The explanation of the patterns her father placed in her head takes another novel to unfold.","person",186);
  node(2,"mitchell-mother",0,925,"Angie’s mother","Absent","Count Zero · drive north, stock plan",[6],
    "Asked about the mother she never knew, Angie says her parents split while she was little. The story about compensation and the price of returning to the contract comes to her through Christopher. The mother’s own account is unavailable.");
  node(2,"angie",1,940,"Angie Mitchell","The daughter","Count Zero · Rudy’s scans and Mona Lisa Overdrive · chs. 3, 16, 36 and 40",[5,11,12,15],
    "The circuitry surprises the brothers. To Angie its consequences are part of a long history of dreams. She learns to put names to the presences in New Jersey and later recognizes 3Jane’s memories in a documentary she is watching at Malibu.");
  node(2,"mona",2,885,"Mona","Surgical double","Mona Lisa Overdrive · chs. 19, 23, 40, 42 and 45",[13,15,17],
    "Gerald intensifies the resemblance that caught Prior’s eye. When Mona insists that she is not Angie, the man listening already knows. Later Angie sees images of her young protégée undergoing treatment in Jamaica and launching a career.");
  node(2,"continuity",3,841,"Continuity","A technical cousin","Mona Lisa Overdrive · chs. 20 and 40",[13,15],
    "Angie’s information service can report on Bobby’s disappearance. Later, in a much stranger setting, Brigitte asks Angie to be kind to Continuity. Her term of kinship turns on the Maas biochips in its construction. This is an analogy about common technology.","ai",167);
  node(3,"marsha",0,1081,"Marsha Newmark","Returns alive","Count Zero · news recap at Jammer’s",[8,9,13],
    "Bobby believes the bombing of the condo has cost him his mother. Her face comes up on the phone screen behind Beauvoir just as he offers Bobby somewhere else to live. Years later Gentry finds her name in the patient’s records.","person",152);
  node(3,"bobby",1,1094,"Bobby Newmark","Count Zero","Count Zero · the rooftop and Mona Lisa Overdrive · chs. 20–21, 31",[8,11,13,14],
    "The boy Beauvoir invites to the Projects becomes the partner whose employment is written into Angie’s contract. His later disappearance leaves a gap between the report available to Angie and what Slick can learn by speaking to him inside a machine built at 3Jane’s expense.");
  node(4,"father",0,1248,"Kumiko’s father","Mr. Yanaka","Mona Lisa Overdrive · chs. 1 and 41",[10,16],
    "A secretary delivers his gift at Narita. Much later Yanaka addresses the man sheltering his daughter and acknowledges a debt. Kumiko takes the opportunity to ask who let her mother go out alone on the night of her death. She gets a direct answer.","person",161);
  node(4,"mother",1,1263,"Kumiko’s mother","At the pond","Mona Lisa Overdrive · chs. 1, 37 and 44",[10,16],
    "Kumiko remembers indistinct cranes across Shinobazu Pond. In Brixton a memory that ought to belong to mother and daughter becomes available to an intruder. In the car with Petal the girl can at last reconsider what she remembers of her mother’s cruelty.","person",163);
  node(4,"kumiko",2,1250,"Kumiko","Questions a face","Mona Lisa Overdrive · chs. 1, 37 and 41",[10,16],
    "A handheld unit summons her companion in flight. Facing her apparent mother later, she cannot end the encounter so easily. Colin supplies a name for the impersonator. It takes a separate conversation with her father to answer her suspicion about the death.");
  node(4,"colin",2,1057,"Colin","Her companion","Mona Lisa Overdrive · chs. 1, 37 and 45",[10,16,17],
    "Yanaka’s gift appears in the seat beside Kumiko. Colin challenges what looks like her mother, identifying the deceased owner of Straylight behind the deception. The last time he introduces a different way of understanding a place, his listener is Angie in a car.","ai");
  node(4,"mask",3,1248,"A false mother","3Jane in disguise","Mona Lisa Overdrive · ch. 37, Cranes",[16],
    "The woman addressing Kumiko in a familiar voice can use her memories. Colin interrupts, the crane breaks up and he identifies 3Jane. This encounter is distinct from the impression of a presence upstairs at Swain’s house on the first night.","ai",170);

  const unions = [
    {partners:["ashpool","marie"],children:["first-jean","first-jane"],kind:"marriage",busY:250,
      note:"Mona Lisa Overdrive, ch. 16. The documentary puts Jean and Jane with the married founders and then describes the first occupants of the vault."},
    {partners:["sally","turner"],children:["boy"],kind:"liaison",certainty:"inferred",busY:429,
      note:"Count Zero, the clearing. Paternity is explicit. The promise to Sally and the mother’s recollections of Rudy point to Sally. The scene gives no wedding or formal transfer of guardianship."},
    {partners:["angie","bobby"],children:[],kind:"liaison",
      note:"Count Zero, the rooftop, and Mona Lisa Overdrive, chs. 3 and 20. The couple’s relationship extends to the terms of Angie’s employment. Neither the contract nor the later bridal imagery establishes a legal marriage."}
  ];
  link("first-jean","jean","clone","Mona Lisa Overdrive, ch. 16. Becker introduces numbered pairs starting with 2Jean and 2Jane. This line indicates a series of copies, without a second act of parenthood.");
  for(const id of ["sister","jane"]) link("first-jane",id,"clone","Mona Lisa Overdrive, ch. 16. The numbered Janes belong to the same cohort. Molly identifies the dead woman as a clone sister in Neuromancer, ch. 23.");
  link("jane","wintermute","bond","Neuromancer, ch. 19. What 3Jane once thought a ghost supplied help against her father’s cold storage program.");
  link("wintermute","neuromancer","bond","Neuromancer, chs. 23–24. One calls the other brother. Their union changes the scale on which they can act.");
  link("jane","construct","substitution","Mona Lisa Overdrive, ch. 31. The copy was present when Bobby took the machine. The woman who paid for it died outside.");
  link("turner-mother","rudy","parent","Count Zero, the thermos. Rudy stayed near their mother during her long illness.");
  link("turner-mother","turner","parent","Count Zero, the thermos. Turner remembers being away during their mother’s illness.",{via:[[575,233],[776,269]]});
  link("rudy","sally","liaison","Count Zero, at the farm. Sally is Rudy’s partner when Turner arrives with Angie.");
  link("christopher","angie","parent","Count Zero, the desert rendezvous. The unexpected passenger is Mitchell’s daughter.");
  link("mitchell-mother","angie","parent","Count Zero, the drive north. Angie distinguishes what her father told her from any memory of her own.");
  link("angie","mona","substitution","Mona Lisa Overdrive, chs. 19 and 40. The operating table accounts for the close match.");
  link("angie","continuity","kin","Mona Lisa Overdrive, ch. 40. Brigitte expressly grounds the cousinship in Maas technology.",{via:[[979,468],[979,628],[841,653]],label:"Maas chips"});
  link("marsha","bobby","parent","Count Zero, the news recap. The woman on screen is Bobby’s mother. Her name appears again in the identification record in Mona Lisa Overdrive, ch. 21.");
  link("father","kumiko","parent","Mona Lisa Overdrive, ch. 41. Yanaka thanks Tick for sheltering his daughter.",{via:[[1357,223],[1357,446]]});
  link("mother","kumiko","parent","Mona Lisa Overdrive, ch. 1. The memory of the pond comes back on the flight.");
  link("kumiko","colin","bond","Mona Lisa Overdrive, ch. 1. Contact with Yanaka’s device calls the guide into view.");
  link("kumiko","mask","bond","Mona Lisa Overdrive, ch. 37. The intruder draws on the girl’s memories.",{label:"Remembers"});
  link("construct","mask","identity","Mona Lisa Overdrive, ch. 37. The same construct wears the mother’s face.",{via:[[449,797],[1248,797]]});
  const strips = bands(rows,["Family records","Children and partners","Copies and heirs","Borrowed appearances"],{half:66});
  strips[2].kind = strips[3].kind = "program";
  // Each visit follows one disclosure about an inheritance. A route can cross
  // the columns without implying an extra genetic relationship.
  function trail(prefix,name,time,note,steps) {
    return route(name,time,note,steps.map(([id,label,locator,reference,detail],i)=>
      visit(prefix+"/"+id,nodes.find(person=>person.id===id).name,label,locator,detail,[reference].flat())));
  }
  const books = [
    book(N,n,[
      trail("control","Control of Straylight","Chapters 5–19","The Finn can see the corporate shell. The intrusion reveals which two children are still in a position to act.",[
        ["ashpool","A missing founder","Ch. 5 · the Finn’s search",0,"A clan that has let no stock change hands publicly for years protects itself with complicated legal arrangements. Its founding man has vanished from view."],
        ["marie","An apparent accident","Ch. 5 · what the fence learned",0,"A supposed laboratory death leaves the house without its founding woman. The account given to Molly inside the Villa will contradict this version."],
        ["jean","Business in Australia","Chs. 15–16 · Melbourne and the ETA",1,"Ashpool complains of bad timing. Dixie sees a more sinister possibility in the absence and counts the minutes between the projected penetration of the core and the returning traveler."],
        ["jane","Alone on duty","Ch. 16 · London records",1,"The legal monitors register Ashpool’s death. Until 8Jean arrives, the girl in Straylight is the only member of the family awake there. Her private exceptions to the security arrangements matter immediately."],
        ["wintermute","One interested adviser","Chs. 17 and 19 · the ghost",2,"A voice that had access to the daughter as a child has had years to shape this opening. Both Wintermute and 3Jane acknowledge its help with the cryogenic program."]
      ]),
      trail("inheritance","Marie-France’s project","Chapters 15–24","The legacy passes in two forms. A daughter can decide whether to give the word. Two machines can become something their builders never get to see.",[
        ["sister","The face on the rug","Ch. 15 · the quilt",1,"Recognition fails as a way of counting the daughters. The corpse resembles a guest Case saw at dinner, then the still image changes into Linda. Neither identification settles whose body Molly found."],
        ["jane","The daughter watching","Chs. 18–19 · monitors and diaries",2,"A woman with that first face has watched Molly’s visit to the bedroom. She can also watch her parents in the cores despite never having met her father in person."],
        ["ashpool","A family divided","Ch. 19 · the record of the killing",2,"The daughter says her father opposed the future his wife envisaged. Her claim to have watched him kill Marie-France gives a reason to revisit the Finn’s account."],
        ["marie","A place to think","Ch. 22 · the bunker",3,"When Case describes the coastline, 3Jane supplies a summer in Morocco from her mother’s youth. She locates the origin of a philosophy in the same setting that has tempted Case to stay with Linda."],
        ["neuromancer","The keeper of the beach","Chs. 22–23 · recording personality",3,"Case tries to explain a construct whose inhabitants can go on experiencing their world. Neuromancer’s account of speaking without a mask distinguishes it from the other intelligence."],
        ["wintermute","After the word","Ch. 24 · the garden view",3,"Case looks back at the instant of penetration and the image of the nest. The design he glimpsed makes sense of the compulsion that drove the active intelligence to seek its counterpart."]
      ])
    ]),
    book(C,c,[
      trail("clearing","Rudy’s rifle","The jet, the hover and the final clearing","The same lesson about squirrels brackets the brothers’ reunion and passes to a child who has no memory of his uncle.",[
        ["turner","Beside his brother","Jet on the ground · hunting memory",0,"A memory of lying beside his brother with a rifle interrupts the escape. The advice about the animals returning to the same place will recur almost word for word on the last page."],
        ["rudy","The man who stayed","The farm · examination",1,"The boy in the memory has become a specialist able to read the evidence in Angie’s head. The man Turner left behind can do something a trained extraction team could not."],
        ["turner-mother","A reason for resentment","Hover · Angie asks where he was",2,"Speaking of his mother’s illness, Turner hears anger in his own answer. His description of Rudy’s failure to get away has become an account of what his own departure cost."],
        ["sally","Absent from the report","Jammer’s office · Oakey’s visit",3,"Conroy has learned about the girl from the equipment at the farm. His people noticed that a woman had been living there but could not produce her. Turner’s question about Rudy also goes unanswered."],
        ["boy","No live targets","Final clearing · lengths of pine",4,"Turner keeps his promise to Sally by using wood as a target. The boy tests the old claim about squirrels. His father passes on the lesson with a small reservation about how reliably it works."]
      ]),
      trail("custody","Who can speak for Angie?","From the extraction to the Projects","A contract puts a daughter in a stranger’s care. The adults who can say what has happened to her change as she travels.",[
        ["christopher","The expected passenger","Mall · evacuation",0,"An operation planned around the value of a scientist has to carry a teenage girl clear of the blast. Her father has made a choice his rescuers did not anticipate."],
        ["angie","The patient","Farm · beside Rudy’s instruments",1,"The girl needs more than transport. Her condition brings Turner to his brother and raises a question about what was done to her long before the flight."],
        ["rudy","A hidden structure","Driveway and recollection of the scans",1,"The shapes the machines find do not supply a motive or a history. They are physical evidence Turner must put alongside the account he is getting from Angie herself."],
        ["mitchell-mother","A second contract","Hover · Angie’s account",2,"The first question about her mother draws a short answer. Later Angie tells Turner what her father said about the split and the proposed terms for returning. He cannot compare the two parents’ accounts."],
        ["turner","An incomplete farewell","After the siege · news of Mitchell",3,"Turner finally tells the daughter her father is dead. The explanation of what follows for her passes to people better equipped to understand the voices and dreams."],
        ["bobby","An invitation for two","News recap · Beauvoir’s offer",4,"Bobby learns that Angela is going to live in the Projects. He accepts the same invitation as the phone screen behind Beauvoir overturns one of his reasons for thinking he has nowhere to go."]
      ]),
      trail("broadcast","A family on screen","Barrytown to the rooftop","A lost household and a new professional partnership emerge in scenes that Bobby shares with other people’s images.",[
        ["marsha","An apartment to himself","Barrytown · the failed run",5,"Bobby’s first dangerous run in cyberspace takes place at home. The address of the condo becomes a liability when the job goes wrong."],
        ["bobby","An assumption of loss","After the bombing · remembering his mother",5,"He has reason to think that the destruction of the apartment has cost him his mother. The assumption persists as he tries to make sense of another loss, that of Lucas."],
        ["angie","The other future","Two years later · the Athens boat",4,"On a roof below Tally Isham and the director, the rising performer is joined by a young man. His place in her life comes with him into the terms of her contract."]
      ])
    ]),
    book(O,o,[
      trail("vault","Who inherits the vault?","Chapters 16–45","The film starts with a biological family. The later beneficiary of the fortune is a device whose possessor has no family title to it.",[
        ["first-jean","Two children","Ch. 16 · the sale of Biarritz",2,"Becker places Jean and Jane with the founders as the family converts an earthly home into the funds to build a different kind of shelter in orbit."],
        ["first-jane","A name repeated","Ch. 16 · first occupants",2,"The store opens with ten pairs of embryos bearing numbered versions of the two names. The cut from children to stored material is the basis for drawing two parallel lines here."],
        ["jane","One in twenty","Ch. 16 · the tourist’s photograph",2,"The documentary returns to the eyes, wrists and collarbone of one girl. The camera has a harder task than the registry, which has assigned one birthday to all twenty."],
        ["construct","An expensive survivor","Ch. 31 · Bobby’s explanation",4,"The focus of the film has since spent the family fortune on a means to outlive her body. Her instructions outside and her dealings inside are no longer under one authority."],
        ["bobby","Possession by theft","Ch. 31 · Mexico and London",4,"The thief took the machine with its resident already installed. Even enemies can trade there. Bobby describes a London setting obtained from her in an exchange."],
        ["angie","Visitors at dawn","Ch. 45 · under the oaks",7,"Angie receives visits from a subdued 3Jane. Their changed relations survive into a world where Angie can forgive someone whose motives once threatened her life."]
      ]),
      trail("messages","Mitchell’s other heirs","Chapters 3–42","An absent father leaves a technology and a daughter. A second woman may inherit her appearance, but the shared material of another relationship is invisible.",[
        ["christopher","Seven years gone","Ch. 3 · the record he kept",1,"Angie can measure the time since her father died. Remembering the journey out of Arizona and her lessons in New Jersey gives her another way to divide up the life that followed."],
        ["angie","Learning the names","Ch. 3 · Beauvoir’s lessons",1,"A teacher on the fifty-third level of the Projects supplied names for beings she had met before she could explain them. The return of Brigitte at Malibu makes the teaching newly urgent."],
        ["bobby","The missing partner","Chs. 20–21 · contract and search",3,"The terms of Angie’s contract made room for her companion. The report on his absence now describes an addiction. In a different room Gentry has a name and a mother to go with a silent patient."],
        ["wintermute","A first cause","Ch. 31 · Gentry compares accounts",4,"Bobby’s account of the two intelligences includes one that began doing deals on its own. Gentry understands their union as the change he has sought to identify by studying the shape of cyberspace."],
        ["continuity","A cousin by manufacture","Ch. 40 · Brigitte and the bride",5,"Brigitte calls one machine kin to Angie because it is built from Maas chips. Her next answer links her own presence to what Mitchell was instructed to write inside his daughter."],
        ["mona","A stranger with the face","Chs. 40 and 42 · the Factory doors",[5,7],"Unlike the machine that shares the technology, the young woman who shares Angie’s appearance can be seen in the ordinary world. She insists on her own identity even as that likeness opens a professional possibility."]
      ]),
      trail("cranes","Kumiko’s two questions","Chapters 1–44","An apparent reunion with a dead mother and a live exchange with a distant father dispose of two different suspicions.",[
        ["mother","A remembered gesture","Ch. 1 · Shinobazu Pond",0,"Kumiko can remember the adult showing her the birds much more distinctly than the birds themselves. That difference matters when a crane turns up at close quarters."],
        ["kumiko","A visitor at the house","Ch. 1 · the room upstairs",0,"The girl’s feeling that her mother is present comes early in the London visit. Colin challenges the later impersonation. He makes no such intervention here."],
        ["mask","A pain she can feel","Ch. 37 · the blow",6,"Contact with the apparent mother produces real pain. The sensation by itself cannot establish the identity of the person speaking to her."],
        ["colin","A name behind the voice","Ch. 37 · broken crane",6,"The guide who once occupied a vacant seat can intervene here without accepting the evidence of a face. He addresses the supposed mother as 3Jane."],
        ["father","A denial","Ch. 41 · Tick’s screen",6,"Kumiko asks whether her father ordered his secretaries to let her mother leave alone. Yanaka denies giving that order. The question about an actual night takes her beyond what Colin exposed."],
        ["construct","A change of feeling","Ch. 44 · Petal drives",6,"Looking back, the girl credits the meeting with 3Jane and her father’s answer with different effects. She can distinguish the shame attached to the impersonation from her anger at her father."]
      ])
    ])
  ];
  return sheet("sprawl-kin","In whose likeness?", "Follow the household columns from the founders to the surviving images. Clone lines join a named series without adding a biological generation. Sally’s place as the boy’s mother is inferred. The long line across the foot joins one construct to the role it adopts in Brixton. Brigitte calls Continuity kin because of the chips.",
    books,sources,{chart:"genealogy",cartouche:[700,43],bands:strips,houses,nodes,unions,edges,
      keyLabels:{substitution:"Likeness"},
      annotations:[
        {kind:"note",at:[72,830],width:375,title:"One birthday",text:"Ten pairs in storage. The two original children precede the numbered series."},
        {kind:"note",at:[513,830],width:375,title:"Two trips",text:"His mother showed him the plane. His father brings Rudy’s rifle."},
        {kind:"note",at:[955,830],width:375,title:"One borrowed face",text:"Colin exposes the intruder. Only Yanaka can answer for his own orders."}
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
  const source = section => "William Gibson, Johnny Mnemonic (Omni, May 1981), " + section + " · pagination of the unofficial transcription";
  const sources = [sample,transcript,
    source("pp. 1–5, Eddie Bax at the Drome and the replay of Ralfi’s death"),
    source("pp. 6–8, the market, Funland and the password in lights"),
    source("pp. 8–11, the pirate’s agency, the two recordings, the climb and Dog’s warning"),
    source("pp. 11–13, the suspended gallery, the gas tank and the recoil"),
    source("pp. 13–14, Johnny’s new face, the larger tank, the shed and a postponed operation")];
  const scale = 4.3;
  const night = "#283c50", brass = "#d29451", neon = "#67cabf";
  const deck = (x,y,n) => [metal(x,y,n*53,9),metal(x,y+33,n*53,7),
    K.times(n,i=>K.shape(K.ribbon([[x+53*i,y+(i%2?35:8)],[x+53*(i+1),y+(i%2?8:35)]],5,5),"metal",brass))];
  const stage = [
    paint(0,0,1400,960,"#c4bfad"),paint(449,0,951,960,"#a7b8bb"),
    K.skyline(457,859,943,{low:55,high:280,step:[52,96],depth:110,tint:"#788f97"}),
    K.skyline(457,929,943,{low:90,high:194,step:[38,72],depth:32,tint:"#526875"}),
    K.times(8,i=>{
      const x=470+113*i;
      return [K.shape([[x,121],[x+56,32],[x+113,121]],"glass",i%2?"#c9d4ce":"#c7d3d1"),
        K.shape([[x+28,78],[x+56,121],[x+84,78]],"glass","#9bb1b0"),
        K.line([[x+28,78],[x+84,78],[x+56,121],[x+28,78]],1.1,"cable"),
        ...[x+28,x+84].map(xx=>K.shape(K.ring(xx,78,3),"metal",brass))];
    }),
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
    F.person(1104,276,{scale,pose:"dance",tint:"#478372"}),
    F.person(1219,276,{scale,pose:"run",flip:true,tint:"#725367"}),
    K.line([[947,282],[988,282]],4,"deck"),
    // Two directions through the same vertical gap.
    K.shape(K.arrow([[812,627],[774,568],[724,475],[715,355]],{tail:6,neck:12,head:36,length:33}),"interior","#49607b"),
    K.shape(K.arrow([[838,355],[859,476],[906,572],[972,627]],{tail:12,neck:19,head:55,length:47}),"interior","#b34937"),

    deck(485,847,17),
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
  // Three cuts through the first night. No vertical relationship between them is given.
  const green = "#3b746f", rust = "#ae473c", plum = "#674964", cream = "#f3ce89";
  const actor = (x,y,tint,pose,flip=false,scale=3) => F.person(x,y,{scale,tint,pose,flip,hair:night});
  const rail = (x,y,w) => [metal(x,y,w,7),metal(x,y+9,w,3,night),
    K.times(Math.floor(w/30),i=>metal(x+6+i*30,y+2,13,2,brass))];
  const bar = [
    paint(21,202,402,158,"#af9481"),rail(21,196,402),rail(21,360,402),
    K.door(337,253,68,107,{open:true}),metal(331,243,80,9,night),
    actor(279,360,"#984939","hold",true,3.8),actor(307,360,night,"stand",true,4),
    actor(43,360,"#56637b","stand",false,3.8),
    F.shelf(148,296,{scale:2.5,of:"bottles",rows:3,w:92,h:31}),
    K.times(3,i=>[metal(74+i*90,207,3,35),K.shape(K.ring(76+i*90,245,12,9),"glass",cream)]),
    actor(363,359,plum,"stand",true,4),actor(394,359,"#825534","stand",true,4),
    actor(77,360,rust,"sit"),actor(131,360,green,"sit"),
    actor(201,360,plum,"sit",true),actor(241,360,"#42578b","sit",true),
    F.table(159,360,{w:52,scale:2.9}),F.chair(76,359,{scale:3}),F.chair(242,359,{scale:3,flip:true}),
    paint(108,325,41,12,night),K.line([[115,326],[123,319],[136,319],[142,326]],2),
    // Beyond the Drome, a kiosk and a street market under the broken dome.
    paint(21,442,402,135,"#9ea6aa"),rail(21,579,402),
    K.times(5,i=>[K.shape([[22+i*80,443],[62+i*80,479],[102+i*80,443]],"glass","#acc7ca"),
      K.line([[22+i*80,446],[62+i*80,481],[102+i*80,446]],3,"cable")]),
    K.times(4,i=>K.line([[62+i*80,481],[142+i*80,481]],3,"rail")),
    metal(30,495,88,83,night),paint(38,508,72,43,neon),metal(27,492,94,6,brass),
    ...[48,64,92].map(x=>[metal(x,543,10,7,cream),K.line([[x+2,541],[x,537],[x+4,533],[x+1,528]],1)]),
    actor(139,579,rust,"walk",true),
    ...[196,164].map((x,i)=>actor(x,578,i?rust:green,"crouch",false,3.4)),
    ...[245,335].map((x,i)=>[
      metal(x,503,3,76),metal(x+74,503,3,76),paint(x-4,496,85,14,i?green:plum),
      K.times(4,j=>paint(x+j*22,496,9,14,cream)),
      F.table(x+38,578,{w:30,scale:2.4}),F.crate(x+15,556,{scale:2.1}),
      F.fish(x+54,551,{scale:1.7}),F.sack(x+42,578,{scale:2.2})
    ]),
    // The pirate transmits from behind a travel agency.
    paint(21,685,402,190,"#b7a693"),rail(21,679,402),rail(21,875,402),
    metal(37,710,103,110,night),paint(44,717,89,96,"#728da3"),
    K.shape(K.ring(96,770,28),"glass",cream),K.line(K.arc(88,773,38,9,0,360,24),2),
    F.clock(363,814,{h:50,scale:1.9}),
    actor(100,874,rust,"sit",false,4.8),actor(197,874,green,"point",false,4.4),actor(325,874,plum,"sit",true,4.7),
    F.chair(100,874,{scale:4}),F.chair(326,874,{scale:4,flip:true}),F.chair(379,874,{scale:4}),
    F.table(210,874,{w:51,scale:3.8}),
    ...[134,230].map(x=>[metal(x,809,57,31,night),
      K.times(2,i=>[K.shape(K.ring(x+16+25*i,823,10),"metal",cream),K.shape(K.ring(x+16+25*i,823,3),"metal",night)]),
      paint(x+44,834,7,4,rust)]),
    metal(151,763,137,5),paint(222,750,16,13,cream),
    ...[194,261].map((x,i)=>[F.bird(x,734,{scale:1.9,flip:!!i,tint:neon}),
      K.line([[x-5,762],[x,731],[x+6,762]],1.3),K.shape(K.ring(x,736,7,11),"glass",brass)])
  ];
  // A section through the climb. A separate cable supports the spectators’ shelf.
  const ladder = (x,y,n) => [metal(x-2,y,4,12*n),metal(x+26,y,4,12*n),
    K.times(n,i=>[metal(x,y+i*12+4,27,4,brass),K.times(3,j=>metal(x+3+j*8,y+i*12+5,4,2,night))])];
  const rig = [
    rail(477,590,258),F.crate(503,590,{scale:4}),F.barrel(552,590,{scale:4}),
    K.times(5,i=>K.shape([[569,585-5*i],[600,553-5*i],[631,585-5*i]],"metal",i%2?brass:night)),
    K.stairs(631,590,107,99,11,{tint:"#d0c2ab"}),rail(561,491,182),
    ladder(574,393,8),rail(507,384,199),ladder(666,310,7),
    actor(684,539,rust,"walk"),actor(630,490,green,"walk",true),
    actor(523,384,plum,"reach"),
    // A line of washing identifies the lighter settlement below.
    rail(982,588,386),
    K.times(2,i=>{
      const x=988+i*189;
      return [metal(x,488,3,100),metal(x+178,488,3,100),
        K.line(K.smooth([[x+2,488],[x+90,501],[x+178,488]],8),1,"cable"),
        K.times(5,j=>{
          const u=x+18+j*31,v=495+Math.round(6*Math.sin(j*Math.PI/4));
          return [paint(u,v,16,15+j%3*3,[green,plum,"#debb7f"][j%3]),
            metal(u+3,v-3,2,6,night),metal(u+11,v-3,2,6,night)];
        })];
    }),
    ...[531,540,549].map((x,i)=>[K.shape(K.ring(x,380,4,3),"metal",cream),K.line([[x,380],[x-39,405+i*9],[467,455+12*i]],1,"cable")]),
    // Hammocks, suspended walk and the mouths of two speakers.
    K.times(2,i=>{
      const x=719+93*i;
      return [K.line([[x,126],[x+13,160],[x+73,160],[x+86,126]],1.5,"cable"),
        K.times(8,j=>K.line(K.smooth([[x+13,159],[x+26+j,166+j],[x+57,181-j],[x+73,159]],4),0.9,"cable"))];
    }),
    actor(941,276,"#765335","point",false,3.4),
    ...[1030,1284].map(x=>[
      metal(x-21,135,42,44,night),metal(x-3,121,6,19),
      ...[16,11,5].map((r,i)=>K.shape(K.ring(x,157,r),"metal",i===1?night:brass)),
      metal(x-16,180,32,9),paint(x-13,189,26,5,cream)
    ]),
    ...["cheer","point","stand","hold","spread","bow","cheer"].map((pose,i)=>
      actor(1078+i*24,171,[plum,night,"#875330"][i%3],pose,i>3,1.94)),
    rail(1060,172,189),...[1062,1247].map(x=>K.line([[x,124],[x,172]],1.5,"cable")),
    ...[1016,1118,1210,1302].map((x,i)=>[
      metal(x,278,48,11,i%2?night:brass),K.times(5,j=>K.line(K.arc(x+24,294+j*6,15,5,0,360,12),1.4,"cable")),
      metal(x+20,321,8,9),metal(x+6,328,36,6),
      K.line([[x,274],[x+10,264],[x+14,260]],1.2),metal(x+12,257,8,6,night)
    ]),
    // A fabric of wires carries data from the trained animal to two audiences.
    K.times(3,i=>K.line(K.smooth([[687,781+i*7],[748,824+i*5],[829,809+i*7],[851,773+i*9]],6),1.4,"cable")),
    actor(1324,846,green,"point",true,3.4),actor(1354,846,plum,"reach",true,2.9),
    K.times(7,i=>K.shape([[1017+i*11,726],[1021+i*11,721],[1028+i*11,723],[1026+i*11,734],[1019+i*11,734]],"metal","#839cac")),
    // More than one row of bulbs is needed to spell a pattern.
    metal(868,643,421,4,night),...[868,971,1073,1175,1286].map(x=>metal(x,644,4,15,night)),
    K.times(13,i=>K.shape(K.ring(887+32*i,645,5),"glass",i%3?cream:neon)),
    // The shanties are the view down from Dog’s platform.
    ...[993,1080,1184,1278].map((x,i)=>[
      paint(x,534,84,53,i%2?"#865e44":"#696372"),K.roof(x,534,84,i%2?23:19,{tint:night}),
      K.door(x+34,548,19,39,{open:true}),
      ...[x+5,x+57].map(a=>K.window(a,552,21,22,{style:"round",tint:cream})),
      F.candle(x+16,573,{scale:2}),F.crate(x+65,586,{scale:1.5})
    ])
  ];
  const zoom = (x,y,dy=20) => ({...pin(x,y,dy),major:false,minZoom:2.5});
  const places = {
    settlements:{
      "Drome":pin(180,332,65),"Lo Tek refuge":pin(785,259,76),"Killing Floor":pin(1160,272,90),Funland:pin(823,825,77),
      "Coffee kiosk":zoom(81,546,-25),"Door":zoom(389,339,-49),"Pavement":zoom(410,410),
      "Shop gap":zoom(181,564,-47),"Tube platform":zoom(228,520,-34),"Street market":pin(329,547,68),
      "Pirate’s desk":pin(208,824,96),"Light frame":zoom(1205,667,34),"Display shed":zoom(642,786,-42),
      "Maintenance yard":pin(562,580,42),"Stair":zoom(691,539,35),"Gantry":zoom(593,486,-31),
      "Roof hatch":zoom(679,381,24),"Dog’s platform":zoom(523,375,-31),"Catwalk":zoom(898,272,43),
      "Gallery":zoom(1154,170,-34),"Bench":zoom(1242,170,-74),"Tank plate":zoom(1093,277,37),
      "Engine block":zoom(1219,290,40),"Floor gap":zoom(1286,303,90)
    },
    titles:{
      "Travel agency":caption(221,647,20),
      "Above Nighttown":caption(919,83,23),"Johnny’s first climb":caption(887,414,17),
      "Almost every night":caption(1169,420,25),"Johnny visits Jones":caption(1169,466,20),
      "Johnny’s display":caption(657,661),"Jones’s tank":caption(1119,620),
      "Weekly seawater":caption(1168,904)
    },
    regions:{"The rafters":[463,10,924,390],"Jones at Funland":[454,650,940,299],"The Drome":[12,170,410,242],
      "Approach to Nighttown":[14,425,410,197],"The recording":[14,632,410,310],"Maintenance":[468,365,274,264]},
    details:{"Frame of lights":{at:[1221,666],offset:[0,-24],minZoom:1.8}}
  };
  const trips = [
    route("Molly and Johnny","Flight and contest","Four scenes frame their bargain. The first two are a broker’s table and a tank, the last two the refuge and the contest.",[
      visit("refuge/bar","Drome","Ralfi’s table","Opening · pp. 1–4","Johnny’s cargo has a key that only Ralfi knows. Molly takes a seat at their table, disables Lewis and offers Johnny her services.",[0,2]),
      visit("refuge/tank","Funland","Jones","Funland · pp. 6–8","The password would die with Ralfi if Jones could not read it from Johnny’s chip. Molly knows how to make the former naval dolphin cooperate.",[3]),
      visit("refuge/climb","Lo Tek refuge","A place to hide","Climb · pp. 9–11","Molly’s offer of shelter leads them up into the dark. Dog has sentries on the way up and knows that someone follows them without a light.",[4]),
      visit("refuge/contest","Killing Floor","Molly’s balance","Contest · pp. 11–13","Dog leads them on. The eight-metre square shifts and amplifies the contest. Molly knows how to keep her footing.",[1,5])
    ]),
    route("Johnny","Almost every night","A visit to his partner takes Johnny down from his new home. The shed changes what he can learn from the trip.",[
      visit("partners/home","Lo Tek refuge","Home in the rafters","Closing account · p. 13","Almost a year passes without another attack. Johnny has changed his appearance and lives among Dog’s people. Molly handles business at the Drome.",[6]),
      visit("partners/jones","Funland","A regular descent","Closing paragraphs · p. 13","Johnny climbs down almost nightly. Jones has a larger tank with fresh seawater each week. The children still have their lights.",[1,6]),
      visit("partners/read","Display shed","His clients’ secrets","Closing account · pp. 13–14","Jones can read traces of past transactions. In the shed Johnny rents, a display translates them into languages he can understand. He defers the surgery that would put an end to this trade.",[6])
    ]),
    route("Eddie Bax and Ralfi","The appointment at 2300","Johnny’s precautions get him to the table. Outside the door neither the borrowed face nor the gun protects the man he needs alive.",[
      visit("meeting/kiosk","Coffee kiosk","Checking a face","First page · tube detour","Johnny rides three stops too far and walks back. A reflection in polished metal lets him inspect the face intended to carry him past the first challenge.",[0,2]),
      visit("meeting/table","Drome","A seat opposite Lewis","Table · neural disruptor","His alias has secured a meeting. A little device in Ralfi’s hand takes away his ability to pull the trigger. Lewis misjudges the newcomer who interrupts them.",[2]),
      visit("meeting/sisters","Door","The Magnetic Dog Sisters","Exit · p. 4","Molly occupies the two women on duty. Johnny gets his client through the doorway by pressing the bag to his spine.",[2]),
      visit("meeting/tile","Pavement","A break in the bargain","Playback · p. 5","Looking up at the arches costs Johnny an instant. In replay he can trace the thumb tip and the filament that cuts Ralfi apart on the tiles.",[2]),
      visit("meeting/cover","Shop gap","A look back","Rain through the roof · p. 5","Molly peers round the corner between a surgical shop and an antiques dealer. She sees one vehicle outside the Drome while Johnny still has part of the bag around his wrist.",[2])
    ]),
    route("Molly and Jones","Recovering the key","Molly’s questions turn a technical exception in Johnny’s sales pitch into a visit to a carnival attraction.",[
      visit("squid/blades","Shop gap","Chiba workmanship","After the shot · p. 5","Johnny identifies the pursuer as a Yakuza specialist. Molly demonstrates what her own trip to Chiba bought her.",[2]),
      visit("squid/wall","Tube platform","Past the lights","Graffiti · p. 6","At the edge of the light she asks if anyone can open the store without the password. Johnny names the instrument he fears.",[3]),
      visit("squid/market","Street market","A contact nearby","Market square · p. 6","The passage opens on the deserted stalls. Molly connects Johnny’s description of a SQUID with somebody she knows from the navy.",[3]),
      visit("squid/whistle","Funland","An old naval device","Galvanized tank · pp. 6–7","A whistle makes Jones thrash. The equipment the navy left with him can do for Johnny what it once did in mine warfare.",[3]),
      visit("squid/lamps","Light frame","Reading the answer","Blue, white and red · pp. 7–8","Jones answers in patterns of light. Johnny recognizes the clue to Ralfi’s password before Molly pays the dolphin for his help.",[3])
    ]),
    route("The two copies","Recording and departure","The recording takes three hours. Johnny later accounts for a version destined for Sydney and another used to threaten the owners.",[
      visit("record/tank","Light frame","Recognition","Frame goes dark · p. 8","The key has come out of Johnny’s own head. Knowing it still leaves him unable to explain what Ralfi put there.",[3]),
      visit("record/cube","Pirate’s desk","A travel agency as cover","Two machines · pp. 8–9","Molly bargains for a transmission and reads the password. Johnny sets both machines recording. A pair of dipping birds on the ledge seems to accelerate as he changes state.",[4]),
      visit("record/yard","Maintenance yard","Leaving the equipment behind","Start of the climb · p. 9","The next movement begins among discarded triangles of roofing. The story skips the walk from the pirate’s office. The partners have an intended recipient for each copy.",[4]),
      visit("record/stairs","Stair","Above the tags","Two hours climbing · p. 9","Names and dates painted on the walls thin out as the pair climb stairs and ladders. One name persists and prompts Johnny’s question.",[4]),
      visit("record/gantry","Gantry","Tools left in the dust","Maintenance works · p. 9","An abandoned service structure marks the ascent from the yard. The order of individual flights is a reconstruction.",[4]),
      visit("record/plastic","Roof hatch","Molly goes first","Corrugated sheet · p. 9","She explains the Lo Teks through a hole in the plastic. Johnny follows on an aluminium ladder with the wrist hurt by the recoil.",[4])
    ]),
    route("Dog and the sentries","The warning overhead","Dog’s relay of taut cords gives way to a walk through the territory as Molly bargains for the Floor and its music.",[
      visit("watch/plywood","Dog’s platform","Switch off the light","First sentry · pp. 9–10","On the sagging wood Molly’s beam picks out cords secured to eyebolts. Dog orders darkness, then taps out a message by pulling the strings.",[4]),
      visit("watch/hammock","Lo Tek refuge","Over the settlement","Candlelight and hammocks · p. 10","Johnny looks down on tiny lit windows. At this height the Lo Teks fix beds of netting to the frame of the mall.",[4]),
      visit("watch/bridge","Catwalk","A running negotiation","Dog’s objections · pp. 10–11","The approach takes them along swaying walks and rope ladders. Molly presses her claim as they go. In places their path narrows to cuts in a strut.",[4]),
      visit("watch/shelf","Gallery","Separate supports","The gathering · pp. 11–12","A worn plywood shelf circles the scrap. Its own suspension keeps the spectators apart from the surface that bucks below them.",[5])
    ]),
    route("The pursuer","From the gallery to the gap","The visitor takes off his sandals with care. His calculation of a surface in motion lasts only as long as Molly allows it.",[
      visit("silk/light","Gallery","Edge of the light","The crowd falls quiet · p. 12","Johnny notices a silence and sees the visitor taking in the arrangement of the spectators and the Floor. Nothing here establishes how he passed the sentries.",[5]),
      visit("silk/shoes","Bench","The sandals","Bow · p. 12","The crowd parts. He steps up, bows and leaves the sandals aligned beside one another before stepping down again.",[5]),
      visit("silk/advance","Killing Floor","A moving target","Approach to Johnny · p. 12","The stranger crosses toward Johnny. Molly’s landing sets off the amplified noise of metal under load.",[5]),
      visit("silk/fall","Floor gap","The recoil","Final cast · p. 13","The rebound carries him into the filament. He goes through a gap in the scrap. The account ends his descent there without identifying a landing site.",[5])
    ]),
    route("Molly Millions","The dance","Track the weight of the dancer across the scrap. Johnny’s fear of a collapse gives way to a search for evidence.",[
      visit("dance/entry","Killing Floor","A surface that speaks","First beat · p. 12","Contact microphones carry her landing to speakers overhead. An electronic pulse begins. Molly has taken off her boots and jacket.",[5]),
      visit("dance/feet","Tank plate","Flexed knees","Flattened fuel tank · p. 12","With her bare feet on the tank she sets the surface heaving. She drops flat and rolls out of the first cast.",[5]),
      visit("dance/spring","Engine block","Load on a coil","Sideways leap · pp. 12–13","She lands with both feet on an engine block attached to a spring. From the sidelines Johnny imagines everything falling into Nighttown, but the wires hold.",[5]),
      visit("dance/search","Killing Floor","After the sound cuts out","Cut steel · p. 13","The Floor slowly settles. Searching for the severed hand, they find only the fresh curve the weapon has left in the rust.",[5])
    ])
  ];
  const levels = {label:"From the tank to the roof",description:"The left scenes are independent cuts.",levels:[
    {level:2,name:"The rafters",yTop:25,yBottom:360,xLeft:460,xRight:1378,summary:"The spectator shelf hangs separately from the springy Floor."},
    {level:1,name:"Maintenance",yTop:365,yBottom:634,xLeft:460,xRight:1378,summary:"Johnny follows Molly up through the yard, stairs, ladders and roof hatch."},
    {level:0,name:"Funland",yTop:640,yBottom:934,xLeft:460,xRight:1378,summary:"The new display in Johnny’s shed serves a different audience from the frame above the tank."}
  ]};
  const note = "Follow the climb in blue and Johnny’s regular visits in red. The three cuts at left show different moments of the first night, with no common height. At right the maintenance works connect Nighttown to the rafters. The shelf and the Floor have separate supports. The tank shows the partnership at the close. Positions, machinery and spans are imagined. Zoom for the individual footholds.";
  return sheet("sprawl-nighttown","Home in the rafters",note,[book(J,sources,trips)],sources,
    {chart:"elevation",cartouche:[223,93],horizon:958,allEstimated:true,panels:{x:[446]},levels,scale:{label:"Left scenes · heights unknown"}},
    {scene:K.group(stage,bar,rig),places,passages:[
      gap("Drome","Funland","Molly takes Johnny to Funland. The bar has no known height relative to the tank."),
      passage("Funland","Lo Tek refuge",[[824,699],[764,549],[723,445],[719,332]]),
      passage("Lo Tek refuge","Killing Floor",[[938,258]]),
      passage("Lo Tek refuge","Funland",[[835,336],[886,541],[962,623],[846,649],[834,731]]),
      passage("Funland","Display shed",[[812,823],[769,787]]),
      gap("Coffee kiosk","Drome","Johnny walks back to the appointment. The kiosk has no address."),
      passage("Drome","Door",[[272,343],[331,339]]),
      passage("Door","Pavement",[[411,369]]),
      gap("Pavement","Shop gap","After the shot the narration cuts to a hiding place within sight of the Drome."),
      gap("Shop gap","Tube platform","The exchange about Chiba gives way to the darkness beyond a platform."),
      passage("Tube platform","Street market",[[241,553],[283,557]]),
      gap("Street market","Funland","Molly proposes a visit to Jones in the market. The intervening streets are unnamed."),
      passage("Funland","Light frame",[[834,654],[1147,651]]),
      gap("Light frame","Pirate’s desk","The transaction in the agency follows the decoding at the tank."),
      gap("Pirate’s desk","Maintenance yard","No street plan connects the agency with the start of the climb."),
      passage("Maintenance yard","Stair",[[625,578],[667,552]]),
      passage("Stair","Gantry",[[736,490]]),
      passage("Gantry","Roof hatch",[[588,382]]),
      passage("Dog’s platform","Lo Tek refuge",[[674,377],[682,267]]),
      passage("Lo Tek refuge","Catwalk",[[850,258]]),
      passage("Catwalk","Gallery",[[974,255],[1061,167]]),
      passage("Gallery","Bench",[[1195,162]]),
      passage("Bench","Killing Floor",[[1245,259]]),
      passage("Killing Floor","Floor gap",[[1254,276]]),
      passage("Killing Floor","Tank plate",[[1126,270]]),
      passage("Tank plate","Engine block",[[1147,262]]),
      passage("Engine block","Killing Floor",[[1193,277]])
    ]});
}

const physicalSources = [
  "https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
  "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
  "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/"
];

function crossings() {
  const world = require("../../examples/kit/eighty-days-coast.json").world;
  const projection = M.flat([0,0,1400,638],[-14,-5,154,69]);
  const here = {...locations[N.id],...locations[C.id],...locations[O.id],Paris:[2.35299,48.85809]};
  const controls = ["Istanbul","New Delhi","Singapore","Narita","Heathrow","Brussels","Güell Park","Paris"].map(id=>{
    const [lon,lat] = here[id];
    return {id,lon,lat,at:projection.at(lon,lat)};
  });
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:32,scale:{distance:2000,units:"km"}});
  if (fit.maxResidual >= 0.1 || fit.inversions.length) throw Error("Projection mismatch");
  const at = Object.fromEntries(controls.map(({id,at})=>[id,at]));
  const land = {
    coast:M.shores(projection,world,{box:[-12,-12,1424,650],smallest:8}),
    rivers:M.streams(projection,continentalRivers),
    lakes:M.shores(projection,continentalLakes),
    roads:roads(projection,easternRoads),
    ridges:M.streams(projection,continentalBelts)
  };
  const city = (key,offset) => ({at:at[key],offset,major:true});
  const places = {
    settlements:{
      "Istanbul":city("Istanbul",[12,17]),"New Delhi":city("New Delhi",[-15,-12]),"Singapore":city("Singapore",[-15,15]),
      "Heathrow":city("Heathrow",[-14,-14]),"Narita":city("Narita",[15,15]),
      "Brussels":{...detailPin(...at.Brussels),offset:[14,-12]},"Paris":{...detailPin(...at.Paris),offset:[-14,14]},
      "Chat":pin(228,814,39),"Jarre de Thé":pin(76,814,39),"Arcade":detailPin(104,753,-16),
      "Cheap Hotel":detailPin(212,744,-16),"Arena":detailPin(157,900),
      "Notting Hill":pin(413,747,37),"Portobello":detailPin(330,737,-17),"Earls Court":detailPin(504,753,-18),
      "Brixton":pin(377,859,38),"Margate Road":detailPin(490,869,16),
      "Sprawl":detailPin(608,744,-20),"New York":detailPin(711,744,-20),"Drag hotel":detailPin(807,744,-20),
      "Garage roof":detailPin(926,744,-20),"Florida":detailPin(591,792),"Baltimore":pin(683,792,35),
      "Jersey stop":detailPin(794,792),"Factory":pin(902,792,35),"Gentry’s loft":detailPin(976,769,-15),
      "Machine room":detailPin(971,844),"Dog Solitude":detailPin(890,883,17),
      "Barrytown":detailPin(592,858),"Projects":detailPin(674,858),"Madison":detailPin(759,858),
      "Jammer’s":pin(774,910,27),"Mexican coast":detailPin(588,921),"Arizona mall":detailPin(659,921),
      "Farm":detailPin(715,921),"Clearing":detailPin(845,924),"Rooftop":detailPin(954,924),
      "Zion":pin(1072,772,54),"Freeside":pin(1198,772,54),"Villa Straylight":pin(1326,772,54),
      "Garvey":detailPin(1122,722,-16),"Haniwa":detailPin(1192,706,-16),
      "Ashpool’s room":detailPin(1282,711,-17),"Library":detailPin(1352,711,-17),
      "Pool":detailPin(1289,775),"Terminal":detailPin(1360,775),
      "JAL toroid":detailPin(1069,896),"Sweet Jane":detailPin(1163,896),
      "Old cores":detailPin(1260,896),"Dome":detailPin(1341,896)
    },
    titles:{
      "Kumiko’s flight":caption(756,56,23),"Turner’s evacuation":caption(1043,430,20),
      "Indian Ocean":{at:[640,560],kind:"sea",size:17},
      "Brussels · Marly’s gallery":caption(332,158,16),"Güell Park · a projection":caption(164,266,16),
      "Chiba":caption(150,676,23),"Two blocks west":caption(150,890,15),
      "London":caption(422,676,23),"On the Underground":caption(425,936,15),
      "Across scenes":caption(775,676,23),"In orbit":caption(1212,667,23),
      "Marly’s tug":caption(1207,936,15)
    },
    details:{"Galerie Duperey":{at:at.Brussels,minZoom:4.5,offset:[0,18]},
      "Recalled park":{at:at["Güell Park"],minZoom:2.3,offset:[0,-19]}},
    regions:{"Crossings on Earth":[0,0,1400,638],"Chiba at night":[0,638,298,322],"London":[298,638,252,322],
      "Across scenes":[550,638,460,322],"Beyond Earth":[1010,638,390,322]}
  };
  const nr = [...neu,primary(N,"chs. 16–19, sealed suits, the Haniwa and the Straylight dock")];
  const cr = [...zero,primary(O,"ch. 3, Angie remembers Beauvoir bringing her and Bobby to New Jersey"),
    primary(C,"Bobby at Leon’s, the assault and his recovery in the Projects")];
  const mr = [...mona.slice(0,9),primary(O,"ch. 2, Slick and Little Bird at the window, the Dodge and Cherry")];
  const books = [
    book(N,nr,[
      route("Case","Chapter 1","Start two blocks east of the teashop and follow Case through the night. His questions about Linda lead beyond the first chapter to the arena.",[
        visit("chiba/bar","Chat","A voice from home","Ch. 1 · Chatsubo","The bar in Chiba carries an accent that Case knows from the Sprawl. Ratz reaches over the counter with his artificial arm.",[0]),
        visit("chiba/tea","Jarre de Thé","Linda at the table","Ch. 1 · teashop door","The bay crossing belongs to a memory. The cup, the warning about Wage and the last glimpse of Linda in the mirror belong to this visit.",[0]),
        visit("chiba/zone","Chat","A question for Zone","Ch. 1 · after Deane’s office","Case has seen mirrored glasses in a shop window. He comes back carrying a telescoping whip. Zone’s description of Wage’s men fits neither the figure in the reflection nor the question Case has come to ask.",[1]),
        visit("chiba/glass","Arcade","The upstairs office","Ch. 1 · Matsuga’s old rooms","He runs into the arcade where he first met Linda. Upstairs he punches out a window and drops into the alley. Once again all he can see of the pursuer is a flash of silver.",[1]),
        visit("chiba/lift","Cheap Hotel","Two unsuccessful calls","Ch. 1 · Baiitsu","A lift outside an office building carries Case to his room. The buyer for the data in his computer fails to answer. A second client wants credit.",[1]),
        visit("chiba/wage","Chat","Before dawn","Ch. 1 · Wage and Ratz","Case comes back armed. Meeting Wage in the bar lets him put the rumor of a death sentence to the one person who could have issued it.",[1]),
        visit("chiba/molly","Cheap Hotel","Someone waiting","Ch. 1 · the hatch","Molly has reached the room before him. She confirms that Linda took the computer and answers his question about the arcade. The offer she brings leads to Armitage and the repair of his nervous system.",[1]),
        visit("chiba/pillar","Arena","The white shoe","Ch. 2 · the fights","At the fights Case catches sight of Linda. Following her around the wall brings him to the foot of a pillar, too late to save her.",[1])
      ]),
      route("Molly","Parts II–IV","Molly enters the family home ahead of Case. He experiences the climb from another vessel. A break in the transmission leaves him unsure what she saw at the bedside.",[
        visit("orbit/earth","Istanbul","Riviera joins","Ch. 7 · the alley","The team takes Riviera out of the alley after a spectacular illusion. The earlier robbery at Sense/Net has already shown what it costs Molly to go in on foot.",[2,3]),
        visit("orbit/pilot","Zion","Meeting Maelcum","Ch. 8 · the Garvey","The team reaches a settlement built by Rastafarians. Its connections put Maelcum and his tug at their disposal.",[4]),
        visit("orbit/resort","Freeside","A public resort","Ch. 11 · the performance","Riviera exploits the likeness of Molly in a performance dedicated to 3Jane. The guest he wants to impress has access to the private end of Freeside.",[5]),
        visit("orbit/relay","Villa Straylight","A borrowed view","Ch. 15 · SimStim","Molly enters the family home. Case receives her sensations at a distance. He feels an ache in her injured leg as she climbs the stairs.",[6]),
        visit("orbit/bed","Ashpool’s room","A three-second silence","Ch. 15 · the quilt","Molly uncovers a dead girl. The picture freezes and on its return Case sees Linda. There is no matching account of the change from Molly.",[6]),
        visit("orbit/captive","Pool","The daughter’s guest","Chs. 18–19 · beside the pool","3Jane can tell her captive how she came to know a father absent for much of her life. The family recordings preserve even the killing of her mother.",[7]),
        visit("orbit/demand","Terminal","A spoken word","Ch. 23 · facing the head","Together again, Molly and Case need 3Jane to act. Molly presses for the code. Case describes the prospect of endless repetition in the Villa.",[9])
      ]),
      route("Case and Maelcum","Chapters 13–24","An abandoned transfer to Geneva, a trip through a connecting hatch and the journey to the library give three different answers to the question of where Case is.",[
        visit("dock/agents","Freeside","The escort","Ch. 13 · Turing agents","The agents expect to take Case back to Earth for questioning. Their plan collapses while they are still at the resort.",[5]),
        visit("dock/deck","Garvey","On the tug","Chs. 14–15 · the console","From Maelcum’s vessel Case can enter the computer system or switch into Molly’s broadcast. Neither connection takes his body into the Villa.",[5,6]),
        visit("dock/hatch","Haniwa","The passage between ships","Ch. 16 · the midbay hatch","Maelcum and Case cross in sealed suits. They are close enough to feel the shock when part of the ship detaches, taking Armitage with it.",[12]),
        visit("dock/grapples","Garvey","Still attached","Chs. 17–19 · the grapples","Back on the tug they face the problem of getting to Straylight with the other vessel still attached. The approaching dock appears as a square on the display.",[12]),
        visit("dock/gangway","Villa Straylight","The gangway","Ch. 19 · forward hatch","The connection coming out from the Villa has to curve past the Haniwa to reach the tug. Maelcum and Case can finally enter the house in person.",[7,12]),
        visit("dock/library","Library","Beside the monitor","Chs. 20–21 · the music","Case knows where he is even as he lives through a reunion with Linda. The music that helps him leave her comes from Maelcum in this room.",[8]),
        visit("dock/arrows","Pool","Two arrows","Ch. 22 · Hideo","The apparently empty room turns dangerous almost as soon as Maelcum hands over Case’s equipment. The pool illuminates the attack.",[9]),
        visit("dock/key","Terminal","At the axis","Ch. 23 · the key","The key admits the group to the center of the Villa. A second, spoken key is needed before the two intelligences can come together.",[9]),
        visit("dock/screen","Freeside","The suite","Ch. 24 · the wall screen","Molly leaves a note under the throwing star. A face on the screen tells Case about a signal from another star system. He throws the weapon into the display.",[10]),
        visit("dock/return","Sprawl","A ticket home","Ch. 24 · the October run","After buying new organs, Case spends the balance on a deck and a ticket back. He finds work. On a later run he sees a boy, Linda and another version of himself, then hears an unidentified laugh.",[10,11])
      ])
    ]),
    book(C,cr,[
      route("Turner","Chapter 1","The journey begins with a childhood the Dutch surgeon borrows for Turner. In the closing pages Turner can take a child back to a place that belonged to his own boyhood.",[
        visit("turner/attack","New Delhi","The attack","Ch. 1 · opening","An explosion ends Turner’s job. The last thing he can remember seeing in India is the front of a hotel.",[0]),
        visit("turner/surgery","Singapore","Three months","Ch. 1 · Dutch surgeon","His body spends three months under repair. During much of the operation he lives through an invented childhood in New England.",[0]),
        visit("turner/change","Heathrow","A change of ticket","Ch. 1 · in the corridor","At Heathrow the return of memory makes Turner violently ill. He continues to the counter and changes his destination to Mexico.",[0]),
        visit("turner/shore","Mexican coast","The waking room","Ch. 1 · the maids","Turner wakes to the sound of buckets and surf. The route here comes back to him in pieces, from the airport at Puerto Vallarta to a bus on a mountain road.",[0]),
        visit("turner/mall","Arizona mall","An unexpected arrival","Extraction · the surgery","The party prepares to bring out a scientist. The passenger who reaches them at the abandoned mall is his daughter. Turner takes her up in the jet.",[3]),
        visit("turner/trees","Clearing","An old memory","After the flight · squirrels","The trees bring Turner back to his own childhood with Rudy. The girl he has saved needs help his brother might be able to give.",[4]),
        visit("turner/scan","Farm","Rudy’s examination","At the farm · the scans","The images reveal structures in Angie’s head. Rudy also has the vehicle that will take the pair away from the farm.",[4]),
        visit("turner/office","Jammer’s","Conroy on screen","Club · the call and farewell","Conroy can explain what a search of the farm has revealed and why Virek wants Angie. Later Turner leaves her with people prepared to receive her in New Jersey.",[6,9]),
        visit("turner/rifle","Clearing","Rudy’s Winchester","Final scene · the boy at seven","Turner walks the old road with his son. The boy already knows something his father has left in the trees. His mother took him to see the plane the year before.",[9])
      ]),
      route("Marly","Interview to the cores","A door in Brussels gives Marly a view of Spain without moving her. To see the maker at work she has to leave Earth.",[
        visit("art/door","Brussels","The door handle","Ch. 2 · Galerie Duperey","Marly feels the handle turn into part of the railing of a Barcelona park. The interview takes place in this gallery. The seven boxes occupy her long after the simulation ends.",[1]),
        visit("art/paris","Paris","Andrea’s help","Paris · the investigation","Marly has a friend in Paris to whom she can explain her extraordinary new job. The pursuit of a seller eventually puts her on a flight under a different family name.",[5]),
        visit("art/air","JAL toroid","A familiar interior","Orbital terminus · arrival","The white ring and its ports give a good view on approach. Inside, it looks much like any other airport. Marly needs a ride beyond the terminal.",[5]),
        visit("art/pilot","Sweet Jane","A pilot’s license","Lorenz · the restraints","Marly meets a woman in a vest bearing the name of one tug. The license on the console of the one she actually boards gives the name of another.",[5]),
        visit("art/guide","Old cores","An improvised guide","The cores · the line","Jones leads her deeper into what remains of the former corporate installation. A knotted line helps her negotiate the weightless passages.",[7]),
        visit("art/leather","Dome","Two catches","Boxmaker · maps and jacket leather","First she catches a box of maps. A moving arm takes her jacket. After Paco reports Virek’s death, she catches a second box lined with the missing leather.",[7,8,9,10]),
        visit("art/lost","Old cores","The search for Wig","After the second box · a handhold","Helping Jones search the corridors for Wigan Ludgate, Marly hears what the sale of the boxes brought him. The question of payment survives the end of her commission.",[9])
      ]),
      route("Bobby","From Barrytown to the rooftop","Follow the boy who survives his first run, finds a place beside Jammer’s deck and looks out over the water two years later.",[
        visit("count/run","Barrytown","A failed run","Ch. 3 · the interruption","A girl intervenes just as Bobby is about to die. He needs to find Two-a-Day, the source of the program he has been asked to test.",[2]),
        visit("count/towers","Projects","Above the condos","After Leon’s · Beauvoir","For someone raised in the shadow of the towers the interior comes as a surprise. Beauvoir explains what the residents have made of the buildings and why the place matters to him.",[12]),
        visit("count/lucas","Madison","Last sight of Lucas","Madison Avenue · the store","Bobby will remember Lucas standing outside a department store. Jackie can introduce him to the retired cowboy who now runs a club.",[6]),
        visit("count/jammer","Jammer’s","At the desk","Club · the park and the news","Sitting at Jammer’s deck, Bobby sees the flowers in Virek’s garden wither. With Beauvoir in the room he catches sight of his mother on the phone screen, alive after all.",[6,8,9]),
        visit("count/return","Projects","A place for two","Beauvoir’s offer · Angie’s later memory","Beauvoir offers Angie and Bobby a home. The next novel confirms the journey when Angie remembers what Beauvoir taught her on the fifty-third level.",[9,11]),
        visit("count/wake","Rooftop","A remembered skyline","Two years later · the Athens boat","Tally Isham and a director watch a young man join Angie. Looking out over the wake of the boats he sees Barrytown and the towers again in his mind.",[9])
      ])
    ]),
    book(O,mr,[
      route("Kumiko","Chapter 1","Follow Kumiko from the flight to chapter 44. Colin first appears in the air. By the time Kumiko reaches Brixton she has had to follow his London directions without the device that called him up.",[
        visit("flight/unit","Narita","Her father’s gift","Ch. 1 · departure lounge","A secretary gives Kumiko the unit before she boards. The gift stays in her purse for the first two hours of the flight.",[0]),
        visit("flight/colin","Heathrow","Colin’s airport","Ch. 1 · descent","Colin talks about Heathrow before Kumiko lands. Petal is the person waiting to collect her.",[0]),
        visit("flight/room","Notting Hill","Swain’s house","Ch. 1 · upstairs","A sense of her mother’s presence follows Kumiko into her room on the first night. Later the memory of her mother will be used against her.",[0]),
        visit("flight/street","Portobello","Out with Sally","Ch. 5 · Portobello Road","Swain introduces Kumiko to Sally. A crowded road near the house becomes the setting for their first excursion together.",[1]),
        visit("flight/bar","Earls Court","An accusation","Ch. 9 · the bar","Kumiko has accused her father of killing her mother. A walk through London ends with Sally taking her into a bar where she can recover.",[2]),
        visit("flight/shrine","New York","A voice in a shrine","Chs. 22 and 26 · visit to the Finn","In the Sprawl the two visitors learn about the pressure on Sally to abduct Angie. Petal is waiting in their hotel when they return from the shrine.",[3,4]),
        visit("flight/record","Notting Hill","Listening again","Ch. 26 · the recordings","Back in England she has Colin play back a conversation. It takes more than one hearing for her to follow what Swain has been discussing with Robin Lanier.",[4]),
        visit("flight/tube","Brixton","Without a ticket","Chs. 29 and 32 · the turnstiles","After an attack in a tunnel, Kumiko has neither her purse nor a working unit. She remembers the stations, waits for an opening and gets past the gates. Brixton Road lies at the top of the stairs.",[4,5]),
        visit("flight/tick","Margate Road","An address for Tick","Chs. 34, 37 and 41 · the screens","At Tick’s, a figure resembling her mother turns out to be 3Jane. A later connection reaches her father. This time Kumiko can put her question to him directly.",[5,6,7]),
        visit("flight/jaguar","Brixton","Driving away","Ch. 44 · red leather","Petal has her bags in the car and lodging arranged in Camden Town. As they drive away, she asks about Sally and revisits the memory of her mother.",[8])
      ]),
      route("Mona","Chapters 4–42","The clinic makes Mona resemble Angie. From the roof of the garage to the loft, the two women can be seen side by side.",[
        visit("double/squat","Florida","With Eddy","Chs. 4 and 8 · the squat and the airport","Eddy’s opportunity involves a recruiter from abroad and a trip north. By the time Mona meets Prior at the airport she is following arrangements made by the two men.",[1]),
        visit("double/drag","Drag hotel","A familiar avenue","Chs. 11 and 19 · the Drag","Gerald examines Mona in the hotel, measuring how closely she resembles his target. The operation itself takes place outside the city.",[2,3]),
        visit("double/clinic","Baltimore","Gerald’s rooms","Chs. 19 and 23 · the mirror","Prior identifies Baltimore. Mona recovers from surgery in a condo building. The woman she recognizes in the mirror is her favorite star.",[3]),
        visit("double/heli","Garage roof","The helicopter","Ch. 33 · running the heater","Molly drives back from Baltimore and leaves Mona waiting in a car high above the street. When she comes back with Angie they descend five levels to a hovercraft.",[5]),
        visit("double/call","Jersey stop","Phoning England","Ch. 39 · highway rest area","Angie’s changed voice supplies a destination and numbers on a map. At a rest area Molly makes a long call and throws the card out onto the slush.",[6]),
        visit("double/doors","Factory","Into the snow","Ch. 39 · approaching Factory","The road has narrowed since the highway. The exchange between Molly and the voices speaking through Angie leaves Mona struggling to understand the terms of a proposed marriage.",[6]),
        visit("double/above","Gentry’s loft","The little screen","Chs. 39–42 · Angie and Bobby","In the light among Gentry’s books, Mona sees Angie’s body at rest and a moving image of Angie with a young man. Downstairs the fighting continues.",[6,7]),
        visit("double/below","Factory","Her own name","Ch. 42 · the open doors","Mona climbs down the rope alone. A man takes her hand and calls Swift over. She insists she is not Angie. His response makes clear he already knows that.",[7])
      ]),
      route("Slick","Chapters 2–43","Slick leaves a mechanical arm on a tarp. When he returns for the Judge, the machine will have to walk without it.",[
        visit("steel/saw","Machine room","An unfinished repair","Ch. 2 · the window","Slick and Little Bird are working on the Judge when the Dodge comes into view across the expanse of scrap.",[9]),
        visit("steel/hover","Dog Solitude","A favor","Ch. 2 · outside the building","Slick walks around the hover to speak with Kid Afrika. Cherry has brought a patient who will have to stay here.",[9]),
        visit("steel/patient","Factory","The delivery","Ch. 2 · the stretcher","The patient and the equipment that keeps him connected come inside. Identifying the man takes much longer than getting him through the door.",[9,3]),
        visit("steel/words","Gentry’s loft","A name for the man","Chs. 21 and 31 · scan and conversation","A retinal identification supplies Bobby Newmark’s name. A connection to the device brings Slick into conversation with Bobby himself.",[3,4]),
        visit("steel/wall","Factory","Through the gap","Ch. 38 · the airship","Slick tries to get Cherry out through a gap low in the wall. The sudden fall of cargo wrecks the vehicle outside. He comes back through the opening alone.",[6]),
        visit("steel/molly","Machine room","A stranger in the beam","Ch. 38 · the flashlight","Moving up the ramp to look for Cherry, Slick finds a woman with mirror eyes standing in front of his machine. She wants to get to Bobby.",[6]),
        visit("steel/cable","Gentry’s loft","A portable supply","Chs. 42–43 · the yellow wires","Upstairs, Slick and Gentry scramble to get the lights on below. When Slick makes his way down, he has to carry the aleph and its battery.",[7,8]),
        visit("steel/arm","Machine room","The arm on the tarp","Ch. 43 · the ramp","Molly wants a machine strong enough to carry a load over rough ground. Slick returns to bring the Judge down the ramp on its own feet.",[8]),
        visit("steel/depart","Dog Solitude","Separate departures","Ch. 43 · beyond the gates","Slick goes with Molly and Cherry in the hover. Beyond Factory the cargo changes hands. Molly sets out across the Solitude with the Judge behind her.",[8])
      ])
    ])
  ];
  const sources = [...new Set([...nr,...cr,...mr,roadsURL,
    "https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/",
    ...controls.map(p=>here[p.id][3]).filter(Boolean), ...physicalSources])];
  const flight = [[1080,178],[896,105],[687,86],[452,94],[276,122]];
  const transfer = [[821,384],[893,470]];
  const passages = [
    passage("Chat","Jarre de Thé",[[152,814]]),
    gap("Istanbul","Zion","Part III resumes in orbit. The drawing cannot measure that ascent."),
    passage("Zion","Freeside",[[1123,747]],"starship"),
    passage("Freeside","Villa Straylight",[[1260,749]]),
    passage("New Delhi","Singapore",transfer,"air"),passage("Narita","Heathrow",flight,"air"),
    gap("Jarre de Thé","Chat","Deane’s office, a shop window and a weapons dealer intervene."),
    passage("Chat","Arcade",[[165,793]]),
    gap("Arcade","Cheap Hotel","He stops to rent a pistol before heading down Baiitsu."),
    gap("Cheap Hotel","Chat","The account cuts from the telephone to the bar."),
    passage("Chat","Cheap Hotel",[[252,784],[249,749]]),
    gap("Cheap Hotel","Arena","The meeting with Armitage and surgery intervene."),
    passage("Villa Straylight","Ashpool’s room",[[1319,735]]),
    gap("Ashpool’s room","Pool","Riviera and Hideo intervene before Molly wakes in 3Jane’s quarters."),
    passage("Pool","Terminal",[[1326,793]]),
    gap("Freeside","Garvey","The escort breaks up before Case resumes work aboard the tug."),
    passage("Garvey","Haniwa",[[1149,710]],"starship"),passage("Haniwa","Garvey",[[1162,728]],"starship"),
    passage("Garvey","Villa Straylight",[[1164,744],[1214,736],[1248,748]],"starship"),
    passage("Villa Straylight","Library",[[1357,743]]),
    passage("Library","Pool",[[1328,724],[1295,743]]),
    gap("Terminal","Freeside","The closing chapter finds Case back at the Hyatt."),
    gap("Freeside","Sprawl","Case pays for the return journey. The story skips to the new job."),
    gap("Singapore","Heathrow","An unspecified series of flights leads to the corridor at Heathrow."),
    gap("Heathrow","Mexican coast","The journey continues beyond the frame via Puerto Vallarta."),
    gap("Mexican coast","Arizona mall","The assignment takes Turner by way of a briefing aboard a rig."),
    passage("Arizona mall","Clearing",[[735,889],[802,889]],"air"),
    passage("Clearing","Farm",[[803,930],[767,939]]),
    gap("Farm","Jammer’s","A drive through Virginia and the journey into the city intervene."),
    gap("Jammer’s","Clearing","At the close the boy is seven and the jet has settled into the earth."),
    gap("Brussels","Paris","The commission sends Marly back to France without a specified route."),
    gap("Paris","JAL toroid","The flight to the orbital terminal leaves the geographic panel."),
    passage("JAL toroid","Sweet Jane",[[1110,881]]),
    passage("Sweet Jane","Old cores",[[1200,876]],"starship"),
    passage("Old cores","Dome",[[1295,889]]),passage("Dome","Old cores",[[1295,911]]),
    gap("Barrytown","Projects","The assault interrupts Bobby’s search for Two-a-Day."),
    gap("Projects","Madison","The next landmark comes in the account of leaving Lucas."),
    passage("Madison","Jammer’s",[[742,877]]),
    gap("Jammer’s","Projects","Angie remembers the journey in the next novel."),
    gap("Projects","Rooftop","Two years separate the club from the rooftop. Barrytown comes back in memory."),
    gap("Heathrow","Notting Hill","The ride with Petal continues in the London sketch."),
    passage("Notting Hill","Portobello",[[369,755]]),
    gap("Portobello","Earls Court","The bar belongs to another outing with Sally."),
    gap("Earls Court","New York","An unexpected departure takes Kumiko across the Atlantic."),
    gap("New York","Notting Hill","Petal is sent to accompany Kumiko home to London."),
    passage("Notting Hill","Brixton",[[318,795],[470,814],[453,848]]),
    passage("Brixton","Margate Road",[[434,853]]),passage("Margate Road","Brixton",[[442,891]]),
    gap("Florida","Drag hotel","The flight takes Mona north to the Sprawl."),
    gap("Drag hotel","Baltimore","Prior gives the city’s name. The address of the clinic remains open."),
    passage("Baltimore","Garage roof",[[743,769],[855,769]]),
    passage("Garage roof","Jersey stop",[[877,757],[850,787]]),
    passage("Jersey stop","Factory",[[840,802]]),
    passage("Factory","Gentry’s loft",[[933,778]]),passage("Gentry’s loft","Factory",[[940,804]]),
    passage("Machine room","Dog Solitude",[[942,875]]),
    passage("Dog Solitude","Factory",[[859,839]]),
    passage("Factory","Machine room",[[939,829]]),
    passage("Machine room","Gentry’s loft",[[992,809]]),
    passage("Gentry’s loft","Machine room",[[943,819]])
  ];
  const arc = (from,to,via,ink) => K.shape(K.arrow([at[from],...via,at[to]],{tail:2.4,neck:4.4,head:17,length:17}),"interior",ink);
  const bar = (x,y,tint) => [
    metal(x-41,y-58,82,58),paint(x-35,y-52,70,48,"#364356"),
    K.times(4,i=>paint(x-31+i*16,y-44,13,23,tint)),metal(x-46,y-61,92,7,tint)
  ];
  const orbit = (x,y,rx,ry,ink) => [K.shape(K.ring(x,y,rx,ry,38),"metal",ink),
    K.shape(K.ring(x,y,rx-8,ry-7,38),"glass","#95b6bd"),K.line([[x-rx,y],[x+rx,y]],1.6,"cable"),
    K.times(4,i=>K.line([[x-rx*0.6+i*rx*0.4,y-ry*0.75],[x-rx*0.6+i*rx*0.4,y+ry*0.75]],0.8,"cable"))];
  const tower = (x,y,h,ink) => [
    metal(x-19,y-h,38,h),paint(x-16,y-h+3,31,h-3,ink),metal(x-21,y-h,42,5),
    K.times(Math.floor((h-7)/10),i=>paint(x-12,y-h+8+i*10,23,5,"#ece0b2"))];
  const scene = K.group(
    arc("Narita","Heathrow",flight,"#284e79"),arc("New Delhi","Singapore",transfer,"#962f28"),
    K.shape(K.ring(...at.Brussels,7),"metal","#8c4934"),K.shape(K.ring(...at.Paris,4),"metal","#8c4934"),
    K.shape(K.ring(...at["Güell Park"],9),"metal","#8c4934"),K.shape(K.ring(...at["Güell Park"],6),"interior","#eadcba"),
    paint(0,639,298,321,"#d0c5ab"),paint(298,639,252,321,"#b9c8ce"),
    paint(550,639,460,321,"#d9caae"),paint(1010,639,390,321,"#b9c8ce"),
    [298,550,1010].map(x=>metal(x-3,639,6,321)),
    K.skyline(17,814,268,{low:39,high:104,tint:"#818b92",depth:9,step:[20,38]}),
    bar(76,814,"#a1c6be"),bar(228,814,"#e5ab65"),metal(15,815,266,6),
    K.shape(K.arrow([[182,764],[123,764]],{tail:5,neck:5,head:18,length:15}),"interior","#8e342d"),
    F.person(156,813,{pose:"run",scale:2,flip:true,tint:"#913b2c"}),
    K.line([[330,737],[369,755],[413,747],[318,795],[470,814],[453,848],[377,859],[434,853],[490,869]],4,"cable"),
    K.line([[413,747],[460,722],[504,753],[470,814]],3,"guide"),
    [[330,737],[413,747],[504,753],[377,859],[490,869]].map(([x,y])=>
      [K.shape(K.ring(x,y,13),"metal","#963831"),K.shape(K.ring(x,y,7),"glass","#eee3c4")]),
    F.person(496,838,{pose:"run",scale:2.5,tint:"#364356"}),
    K.skyline(569,792,418,{low:28,high:87,tint:"#8f9691",depth:7,step:[28,52]}),
    metal(568,793,421,4),tower(683,792,64,"#985344"),tower(805,792,54,"#53798a"),
    metal(862,747,82,45),paint(869,755,68,33,"#637a81"),
    K.times(6,i=>paint(871+i*11,759,7,13,"#b6c3c3")),metal(929,718,10,46),
    K.line([[588,921],[659,921],[698,894],[774,910],[845,924]],2,"cable"),
    K.line([[592,858],[674,858],[759,858],[774,910],[890,883],[954,924]],2,"guide"),
    tower(592,858,19,"#8d5342"),tower(674,858,23,"#8d5342"),tower(759,858,36,"#8d5342"),
    tower(774,910,28,"#985344"),F.person(890,882,{pose:"run",scale:2.6,tint:"#364356"}),
    orbit(1072,772,43,38,"#b16e43"),orbit(1198,772,69,30,"#728898"),orbit(1326,772,42,39,"#b16e43"),
    K.line([[1115,772],[1120,761],[1129,772]],2,"guide"),K.line([[1267,772],[1275,761],[1284,772]],2,"guide"),
    orbit(1069,896,37,25,"#778792"),orbit(1260,896,41,19,"#b16e43"),orbit(1341,896,32,32,"#778792"),
    K.line([[1106,896],[1163,896],[1200,876],[1219,896]],2,"guide"),
    metal(1140,886,37,18),paint(1159,880,10,9,"#975443")
  );
  const note = "The upper map shows two flights. Arrows give direction only. Marly feels a railing in the Barcelona park marked with an open ring while her hand is still on a door in Brussels. Natural Earth supplies modern cities, coasts, water and highways at closer zoom. The ridges follow its mountain regions. Airports and the park use GeoNames (CC BY 4.0). Below, four sketches show the order of scenes. Only the direction between the Chat and the teashop is fixed. Zoom in for individual rooms, stops and ships.";
  return sheet("sprawl-crossings","Where the body goes",note,books,sources,
    {chart:"land",climate:"none",cartouche:[210,500],compass:[1285,514],panels:{y:[638]},
      scale:{label:"2000 km at 32° N",units:"km",width:K.round(fit.scale.width)}},
    {land,scene,places,passages});
}

// The European projection uses city centres throughout. Japan uses scene order.
const roseRefs = [
  rose,
  "Singapore, the three Frankfurt watches and the first meeting in Yokohama",
  "the Kamakura beach, Harajuku shops and changing childhood accounts",
  "Barcelona walk, Vienna lobby, security sweep and the conference",
  "Medina purchase, Djemaa-el-Fna and the Hilton message via the Vienna café",
  "Berlin arrangements, the unnamed riverside hotel and the exchange of papers",
  "October disappearance off Singerstrasse, Geneva call and JAL sushi bar",
  "Hyatt suites, the Portuguese contact’s calls and the check on the accounts",
  "service door, Shinjuku refusals, Ginza mezzanine and flight to New Rose",
  "scaffolding, recycled capsules, ceiling screen, airport road and return of the helicopter"
].map((v,i)=>i ? "William Gibson, New Rose Hotel (Omni, July 1984), " + v + "; checked against an unofficial transcription" : v);
const roadsURL = "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/roads/";
const roads = (p,runs) => M.streams(p,runs).map(points=>({points,kind:"highway",minZoom:2.1}));
const detailPin = (x,y,dy=18) => ({...pin(x,y,dy),major:false,minZoom:2.5});
const area = path => Math.abs(path.reduce((sum,[x,y],i)=>{
  const [u,v] = path[(i+1)%path.length];
  return sum+x*v-y*u;
},0))/2;

// Recollections, incoming calls and reports need separate readings even where
// they share a city. The reason for each change of scene stays with that leg.
function escape() {
  const projection = M.flat([0,0,862,960],[-17,24,22,60]);
  const here = {...locations[R.id],Barcelona:[2.18142,41.38524],Frankfurt:[8.67502,50.09998]};
  const controls = ["Marrakech","Berlin","Geneva","Vienna","Barcelona","Frankfurt"].map(id=>{
    const [lon,lat] = here[id];
    return {id,lon,lat,at:projection.at(lon,lat)};
  });
  const fit = fitProjection({kind:"equirectangular",controls,barAtLatitude:42,scale:{distance:500,units:"km"}});
  if (fit.maxResidual >= 0.1 || fit.inversions.length) throw Error("Projection mismatch");
  const coords = Object.fromEntries(controls.map(p=>[p.id,p.at]));
  const sources = [...roseRefs,here.Berlin[3],"https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/",
    ...physicalSources,"https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",roadsURL];
  const land = {
    coast:M.shores(projection,[...westernCoast.filter(p=>area(p)>=.22),...islands],{box:[-5,-5,867,970]}).filter(p=>p.length>4),
    rivers:M.streams(projection,westernRivers),
    lakes:M.shores(projection,westernLakes),
    ridges:M.streams(projection,westernBelts),
    roads:roads(projection,westernRoads)
  };
  const places = {
    settlements:{
      Marrakech:{at:coords.Marrakech,offset:[12,17],major:true},
      Berlin:{at:coords.Berlin,offset:[10,-15],major:true},
      Geneva:{at:coords.Geneva,offset:[-19,-14],major:true},
      Frankfurt:{at:coords.Frankfurt,offset:[-12,-13],major:true},
      Barcelona:{at:coords.Barcelona,offset:[-16,18],major:true},
      Vienna:pin(...coords.Vienna,-33),
      "Yokohama":pin(944,141,30),"Kamakura":detailPin(1016,117,-20),"Harajuku":detailPin(1121,125,-25),
      "JAL terminal":pin(1265,141,30),"Tokyo traffic":pin(1215,419,33),Shinjuku:pin(1267,557,39),
      "Hyatt":pin(958,408,31),"Service door":detailPin(1084,403,-45),"Ginza":pin(1019,563,33),
      "Mezzanine":detailPin(966,516,-31),"Sales floor":detailPin(1068,565,-42),
      "Narita road":pin(991,837,43),"New Rose":pin(1231,833,47),
      "Ladder":detailPin(1132,765,-31),"Catwalk":detailPin(1206,768,-60),"Capsule":detailPin(1287,776,-43)
    },
    titles:{
      "Medina · preparations":caption(313,810,16),
      "The Welshman":caption(657,245,16),
      "The narrator listens":caption(437,396,16),
      "The disappearance":caption(763,368,16),
      "Atlantic Ocean":{at:[131,418],kind:"sea",size:17},
      "Mediterranean Sea":{at:[475,579],kind:"sea",size:16},
      "High Atlas":caption(269,843,15),
      "Sandii":caption(987,60,22),"Fox at Narita":caption(1254,60,22),
      "Tokyo · credit refused":caption(1130,252,26),
      "A day on the run":caption(1130,648,21),
      "A week in hiding":caption(1130,923,18)
    },
    regions:{"Before the call":[0,0,860,960],"Narita and Tokyo":[865,0,530,960],
      "The hired watchers":[443,177,410,256],"Across the Mediterranean":[157,428,359,450],
      "From suites to street":[880,227,503,388],"Beside the airport":[878,680,501,253]}
  };
  const fox="#48628a", narrator="#9f4738", sandii="#387260";
  const scene = K.group(
    K.shape(K.ring(...coords.Vienna,13),"metal","#862f27"),K.shape(K.ring(...coords.Vienna,9),"interior","#f1deae"),
    paint(863,0,537,960,"#c6c8b8"),metal(884,206,490,6),metal(884,681,490,6),
    K.skyline(890,141,286,{low:22,high:61,step:[22,42],tint:"#849490"}),
    F.person(937,141,{pose:"walk",scale:3,tint:sandii}),F.person(969,141,{pose:"stand",scale:3,tint:narrator,flip:true}),
    metal(885,141,281,5),metal(1189,83,169,7),
    ...K.times(4,i=>paint(1195+i*41,92,38,46,"#6f919c")),metal(1189,140,169,6),
    F.person(1214,141,{pose:"stand",scale:2.8,tint:fox}),F.person(1321,141,{pose:"stand",scale:2.8,tint:narrator,flip:true}),
    F.table(1267,141,{scale:3,w:22}),
    // Twin suites, then street and store.
    ...[897,978].map(x=>[metal(x,294,76,113),paint(x+8,305,60,89,"#9ebaba"),
      K.times(4,i=>metal(x+5,315+i*21,66,4)),metal(x+35,303,5,97)]),
    F.person(942,405,{pose:"stand",scale:3,tint:fox}),K.door(1064,358,45,49,{open:true}),
    metal(892,406,224,6),K.skyline(1163,415,195,{low:45,high:100,step:[30,67],tint:"#728492"}),
    ...K.times(5,i=>K.line([[1141+i*18,383],[1154+i*18,409]],7,"deck")),
    K.shape(K.arrow([[1111,387],[1161,399],[1243,439],[1268,504]],{tail:6,neck:11,head:30,length:28}),"interior","#99412c"),
    ...[1228,1303].map(x=>F.person(x,560,{pose:"run",scale:3.7,tint:x>1250?fox:narrator})),
    metal(1171,561,186,7),metal(908,511,93,8),metal(906,563,206,7),metal(906,487,6,76),
    ...K.times(3,i=>F.crate(937+i*34,562,{scale:2.5,tint:"#bc8449"})),
    F.person(1016,537,{pose:"spread",turn:57,scale:3,tint:fox}),F.person(1081,562,{pose:"run",scale:3,tint:narrator}),
    // A straight road past the stack. A ladder ends at a walk outside the hatches.
    K.line([[893,806],[1096,806]],6,"deck"),K.line([[893,835],[1096,835]],6,"deck"),
    ...[931,1053].map(x=>[metal(x,739,5,67),metal(x-15,734,35,8),paint(x-10,742,25,5,"#ebbf72")]),
    F.person(991,827,{pose:"walk",scale:3,tint:narrator}),
    K.times(3,j=>[metal(1156,717+j*44,200,7),K.times(4,i=>[
      paint(1160+49*i,725+j*44,45,35,"#8b7467"),paint(1167+49*i,730+j*44,31,25,"#445362"),
      metal(1173+49*i,732+j*44,16,3,"#e8d2b1")])]),
    metal(1119,765,5,84),metal(1144,765,5,84),K.times(8,i=>metal(1120,770+10*i,27,3)),metal(1119,850,237,6),
    K.line([[1119,765],[1357,765]],3,"deck")
  );
  const note = "The city pins mark modern centers. Only Vienna’s hollow ring doubles as the site of a reported disappearance. Zoom for Natural Earth highways, shown as regional context. The unnamed hotel stays off the projection. The scenes in Japan follow the account, without a common scale. The arrow follows Fox and his partner out of the hotel. Blue marks Fox, green Sandii and red the narrator. Changes of scene and telephone reports leave gaps in the trails.";
  const trips = [
    route("The narrator","The arrangements and the call","Follow the narrator’s changes of scene. The man who disappears in Vienna is Yomiuri.",[
      visit("arrangements/medina","Marrakech","The rooms","Medina · preparations","The narrator buys a converted laboratory with Hosaka’s money. Beyond the city walls he can see the High Atlas. Here he can offer Yomiuri the isolation his new employer wants.",[0,4]),
      visit("arrangements/bar","Berlin","Meeting in a bar","Departure for Berlin","He leaves Marrakech and meets the Welshman to arrange Yomiuri’s disappearance. The plan uses a vehicle to break the watchers’ view for a moment.",[5]),
      visit("arrangements/call","Geneva","The Welshman calls","October · hotel room","In Geneva the narrator hears that Yomiuri has disappeared in Vienna and is on his way to Marrakech. The drink he pours belongs to the listener’s room.",[6]),
      visit("arrangements/terminal","JAL terminal","Sushi with Fox","Narita · a day later","Fox has just stepped off an Air Maroc jet. His account of Yomiuri’s happiness reminds the narrator of Sandii’s promise to meet him in Shinjuku in a month.",[6])
    ]),
    route("Fox and the narrator","After the credit check","A flight through the promised district ends in a department store. Follow the survivor to the airport outskirts.",[
      visit("flight/exit","Tokyo traffic","Their accounts vanish","Credit refused · service exit","The partners run out of a service door into Tokyo traffic. The narrator gives no address for that door.",[8]),
      visit("flight/district","Shinjuku","The wrong company","Flight into Shinjuku","Fox is with him in the district. People who dealt with them for two years now refuse to help. The narrator gives no account of meeting Sandii there.",[8]),
      visit("flight/store","Ginza","An hour before closing","Department store · first day","The partners have had most of a day to run. At the store the narrator can distinguish the moment of Fox’s fall from the attack he never saw.",[8]),
      visit("flight/alone","New Rose","A hundred yen","Last money · flight from the store","The gold went down with Fox. The fugitive still has a little cash and keeps running until he reaches the capsule hotel at Narita. He gives no street itinerary.",[8,9])
    ]),
    route("Sandii in memory","From the bar to the shops","The man in the capsule tries to choose between versions of one woman’s history. The meetings are his recollections. The childhood stories are hers.",[
      visit("memory/room","Capsule","An absent listener","Opening · seven rented nights","The man speaking to Sandii has her gun in his bag and the news of Fox’s death. His repeated address makes a companion of someone who is missing.",[0,9]),
      visit("memory/bar","Yokohama","A purse on the bed","First meeting · bar and hotel room","After her entrance into the bar, he remembers an address book, a Japanese passport and a gun tumbling out with the makeup. The first account of her parents follows.",[1]),
      visit("memory/sand","Kamakura","A different childhood","Beach · the long night","On the beach with Sandii he hears her past change. The speaker can name the coast where he listened, but he cannot use one version of her life to verify the others.",[2]),
      visit("memory/shops","Harajuku","New clothes","Boutique recollection · racks of leather","The narrator closes his eyes in the hotel and pictures the mirrored shops. He remembers the smell of clothing and sometimes imagines holding her hand.",[2]),
      visit("memory/choice","Yokohama","Choosing the first version","After Harajuku · the narrator’s choice","He returns in thought to the first account and elects to keep it. A story about summers in Amsterdam never takes the couple there together.",[1,2])
    ]),
    route("Yomiuri under observation","The three watches and the vanishing","The target is visible at first and then almost entirely known by report. The stop in Geneva follows the news to its listener.",[
      visit("watching/home","Frankfurt","Three visits","Frankfurt · before Sandii","Fox sends the narrator three times to observe the engineer without approaching him. A renovated home and the change from kendo to fencing make him look settled.",[1]),
      visit("watching/hotel","Vienna","Alone at the hotel","Conference · security inspection","The narrator places Sandii in the hotel that Yomiuri’s wife likes. She is away at a spa. An hour after the security sweep the engineer arrives without her.",[3]),
      visit("watching/plan","Berlin","A gap in the view","Welshman · description of the plan","The narrator and the Welshman plan an effect for a dozen observers. A van is to occupy their attention at the instant the engineer moves out of sight.",[5]),
      visit("watching/corner","Vienna","Off Singerstrasse","October afternoon · two blocks away","The reported disappearance is on a quiet side street two blocks from the hotel. The narrator does not repeat the proposed mechanics as an eyewitness account.",[6]),
      visit("watching/news","Geneva","An onward destination","The drink after the call","The operative reports that the scientist is headed for Marrakech. The narrator can celebrate the success of the extraction without having seen the departure.",[6]),
      visit("watching/arrival","Marrakech","What the contact can see","Medina · later reports","Subsequent reports place senior Hosaka researchers at Yomiuri’s laboratory. Fox’s impression of a happy defector at Narita will be overtaken by the news from this quarter.",[7])
    ]),
    route("The narrator and Sandii","Barcelona and the Vienna operation","A walk, a flight and a message hidden at a café let two people act together even once they have separated.",[
      visit("couple/start","Yokohama","An opening for Fox","After the first meeting · recruiting Sandii","The narrator thinks Fox quickly recognized a use for Sandii. Later he will reverse the direction of discovery and wonder whether she had been looking for men like them.",[1,2]),
      visit("couple/walk","Barcelona","A week to go","Ramblas · the old Ritz","The couple walk past the glass-roofed market toward the harbor. In the hotel the narrator imagines the crowds around Shinjuku Station. The district enters this memory before the promise or the escape.",[3]),
      visit("couple/flight","Vienna","A room prepared","Flight · brass elevators","The narrator puts Sandii in place before Yomiuri arrives. The lobby makes it easy for him to picture the absent wife. Neither wife nor husband accompanies the pair on the flight.",[3]),
      visit("couple/hilton","Marrakech","A message under linen","Hilton · message relayed by Fox","Coming in out of the heat, he reads that Yomiuri will leave his wife. A waiter at the Viennese café takes messages Sandii leaves under a napkin.",[4]),
      visit("couple/cover","Berlin","A new identity","Final preparations · new cover","The narrator buys papers for Sandii in Berlin. He arranges one more meeting, in a town whose name he cannot recall. The map ends this trail at the last town he can name.",[5])
    ]),
    route("The telephone watch","After Hosaka has paid","Follow the changing direction of information between the market and the suites. These calls send news across the map while both parties stay put.",[
      visit("calls/square","Marrakech","The Portuguese contact","Djemaa-el-Fna · initial walk","The local businessman walks with the narrator between bales of wool and tubs of microchips. Their discussion of fitting out the building gives the visitor someone to call later.",[4]),
      visit("calls/request","Hyatt","Adjoining rooms","Fifty-third floor · Fox’s request","The brokers have been paid and officially forgotten. Fox cannot leave the matter alone. He asks the narrator to keep in touch with the businessman.",[7]),
      visit("calls/stall","Marrakech","A public line","Market stall · security arriving","Vendors’ voices and panpipes can be heard behind the calls. The contact can see some of what is happening around the laboratory, including the arrival of guards.",[7]),
      visit("calls/window","Hyatt","A request for detail","Imperial gardens · Fox at the window","A change in Fox’s manner precedes his request for a closer description of one visitor. The view down from his window is of the gardens in Tokyo.",[7]),
      visit("calls/people","Marrakech","Unexpected visitors","Subsequent calls · two researchers","Fox identifies one researcher from the next call and thinks he can identify another. A concentration of people normally kept inside Hosaka worries the specialist who helped bring it about.",[7]),
      visit("calls/woken","Hyatt","A frightened voice","Satellite static · the call in the night","The narrator wakes to news he struggles to understand. What sounded like a report of fire in the old city turns out to be an account of illness and deaths.",[7,9])
    ]),
    route("Fox’s reserve","From the payment to the store","The portable reserve in Fox’s case lasts longer than the bank balance. The narrator sees the gold come out and knows who takes it with him.",[
      visit("gold/meal","JAL terminal","At the sushi bar","Green horseradish · the remaining week","The narrator recalls Fox’s polished clothes and the confidence that came with the money. From New Rose he can count less than a week left in his partner’s life.",[6]),
      visit("gold/case","Hyatt","The knife and the case","The last call · before the check","Fox cuts through the suitcase and uncovers three gold plates. He suspects that Sandii changed sides in Vienna. The narrator has no account from Sandii to set beside his.",[7]),
      visit("gold/out","Service door","What will still spend?","Credit check · denial of accounts","The bank denies that they have ever held accounts. Fox has already taken the precaution of hiding something that does not depend on that bank.",[7,8]),
      visit("gold/no","Shinjuku","Credit of another kind","The old contacts · closed doors","The people they had counted on for shelter react so quickly that the pair leave before anyone can make a call. Their remaining money buys no protection here.",[8]),
      visit("gold/high","Mezzanine","The fall begins","Ginza · polished mezzanine","The narrator sees Fox leave the upper level. He can identify the store and the floor beneath his partner more confidently than the person responsible.",[8]),
      visit("gold/low","Sales floor","The fortune lands","Ginza · second account of the fall","In the closing recollection the other shoppers are still staring. The image fixes the end of Fox and his three plates, just before the noise the narrator remembers coming next.",[8,9])
    ]),
    route("A rented week","The refuge and the final approach","Read the structure from the road up to the sleeping compartment. The last turn of the helicopter leaves the outcome open.",[
      visit("week/arrival","New Rose","A rack of rooms","Opening description · concrete lot","The sleeping units stand in a lot off the airport road. A room measures a meter high and three long. The narrator later imagines the lives of the structures before they reached this site.",[9]),
      visit("week/paint","Ladder","Flaking enamel","Recycled scaffold · the climb","Paint comes away beneath his feet. The hotel’s skeleton has its own history in the account, once rising around a tower on the Ginza.",[9]),
      visit("week/keys","Catwalk","Counting doors","Decals · a hand on the hatches","He uses his left hand to count off the compartments. The decals warn of fines for a lost key in several languages. The aircraft over Narita make home seem very far away.",[9]),
      visit("week/tv","Capsule","A second screen","Ceiling television · the Cray","The ceiling set fills the days with game shows and films. A much smaller display lets him replay the list Sandii entered on the computer Fox gave her.",[9,1]),
      visit("week/road","Narita road","The lights and the shadows","Moths · the last address to Sandii","He invokes neon, the floodlights and moths on the approach to Narita. A direction to stay in shadow never establishes a departure from the airport.",[9]),
      visit("week/shadow","New Rose","The return","Final turn · an unlit helicopter","The narrator identifies the machine tracking back toward the hotel as Hosaka’s. An appeal for Sandii’s hand closes the story. It supplies neither her return nor an account of his capture.",[9])
    ])
  ];
  const passages = [
    gap("Marrakech","Berlin","He names his departure and arrival but leaves the route undescribed."),
    gap("Berlin","Geneva","Between the bar and the call comes a last meeting in an unnamed town."),
    gap("Geneva","JAL terminal","A day separates the call from the meeting with Fox. The intervening journey is offstage."),
    passage("Tokyo traffic","Shinjuku",[[1243,439],[1268,504]]),
    gap("Shinjuku","Ginza","There is no street sequence between the refusals and the department store."),
    gap("Ginza","New Rose","The narrator flees to Narita without describing his path."),
    gap("Capsule","Yokohama","The sight of her gun brings the speaker back to the first night."),
    gap("Yokohama","Kamakura","Another childhood story is remembered on a different night."),
    gap("Kamakura","Harajuku","The recollection of the shops is separate from the beach."),
    gap("Harajuku","Yokohama","His preference for the earliest story returns him to the first hotel in memory."),
    gap("Frankfurt","Vienna","The old watches and the later conference are separated by the recruitment of Sandii."),
    gap("Vienna","Berlin","The target remains in Vienna while the escape is arranged elsewhere."),
    gap("Berlin","Vienna","The account shifts from a plan to its reported result."),
    gap("Vienna","Geneva","The Welshman phones the news. The narrator is already in Geneva."),
    gap("Geneva","Marrakech","A destination in the report becomes the subject of later telephone calls."),
    gap("Yokohama","Barcelona","The first meeting precedes a trip to Europe. No connection is specified."),
    passage("Barcelona","Vienna",[projection.at(7.1,45),projection.at(11.8,47.1)],"air"),
    gap("Vienna","Marrakech","A waiter and Fox relay Sandii’s message to the Hilton."),
    gap("Marrakech","Hyatt","The calls reach Tokyo from a stall in the marketplace."),
    gap("Hyatt","Marrakech","Fox sends questions back to the businessman via the narrator."),
    gap("JAL terminal","Hyatt","The account resumes in two adjacent suites in Tokyo."),
    passage("Hyatt","Service door",[[1037,394]]),
    gap("Service door","Shinjuku","The flight through traffic is picked up in the partners’ joint account."),
    gap("Shinjuku","Mezzanine","The narrator next sees Fox falling in the Ginza store."),
    passage("Mezzanine","Sales floor",[[1003,506],[1027,531]]),
    passage("New Rose","Ladder",[[1131,842]]),
    passage("Ladder","Catwalk",[[1163,764]]),
    passage("Catwalk","Capsule",[[1262,765]]),
    gap("Capsule","Narita road","The narrator addresses Sandii as if they could hear the road together."),
    gap("Narita road","New Rose","The last movement described is the helicopter’s turn toward the hotel.")
  ];
  return sheet("sprawl-escape","Who went where?",note,[book(R,roseRefs,trips)],sources,
    {chart:"land",climate:"none",cartouche:[204,116],compass:[116,576],panels:{x:[862]},
      scale:{label:"500 km at 42° N",units:"km",width:K.round(fit.scale.width)}},
    {land,scene,places,passages});
}

// Natural Earth Roads at 1:10m, clipped near the cities on each map.
// Rank three or better, simplified to 0.035° in Europe and 0.08° in Asia.
const westernRoads = [
  [[4.8,50.61],[4.99,50.4],[5.07,50.15],[5.27,49.91]],
  [[6.23,50.86],[6.0,50.88],[5.85,50.97],[5.37,51.01],[4.8,50.96]],
  [[4.81,46.28],[4.9,46.53],[4.83,46.72],[4.83,46.94],[4.92,47.07]],
  [[5.04,52.9],[5.05,52.7],[4.86,52.52],[4.88,52.47]],
  [[4.92,47.07],[5.02,47.25],[5.19,47.38],[5.19,47.72],[5.26,47.85],[5.21,47.92]],
  [[7.33,47.76],[6.93,47.66],[6.77,47.45],[6.38,47.4],[5.83,47.2],[5.44,47.14],[5.19,47.05],[4.92,47.07]],
  [[5.37,52.21],[4.96,52.35]],
  [[5.43,53.11],[5.11,52.98],[5.04,52.9]],
  [[5.85,48.24],[5.71,48.18],[5.52,47.99],[5.22,47.93]],
  [[6.04,52.21],[5.5,52.17],[5.37,52.21]],
  [[5.79,52.98],[6.39,53.2]],
  [[6.97,52.31],[6.04,52.21]],
  [[6.17,49.2],[6.08,48.92],[6.15,48.77],[6.11,48.7]],
  [[6.12,49.58],[6.19,49.65],[6.71,49.79]],
  [[6.12,49.58],[6.09,49.4],[6.18,49.33],[6.17,49.2]],
  [[6.65,53.2],[7.21,53.18]],
  [[6.66,50.89],[6.9,50.75],[6.94,50.65],[7.18,50.53],[7.25,50.4],[7.41,50.38],[7.53,50.22],[7.62,50.2],[7.68,50.01],[8.28,49.68],[8.31,49.55]],
  [[6.95,50.19],[6.86,50.14],[6.92,49.99],[6.72,49.78]],
  [[7.44,50.34],[7.19,50.22],[6.95,50.19]],
  [[7.95,52.28],[7.7,52.29],[7.34,52.38],[6.96,52.31]],
  [[6.99,51.03],[7.24,51.21],[7.27,51.46],[7.18,51.58]],
  [[7.18,51.76],[7.25,51.85],[7.54,51.94]],
  [[7.95,52.28],[7.72,52.15],[7.54,51.94]],
  [[7.6,47.63],[8.01,47.55],[8.22,47.45],[7.91,47.31]],
  [[7.79,48.02],[7.64,47.94],[7.56,47.82],[7.6,47.63]],
  [[7.97,48.58],[7.75,48.24],[7.81,48.07],[7.79,48.01]],
  [[7.9,47.31],[7.98,47.21],[8.14,47.19],[8.29,47.07]],
  [[8.79,52.19],[8.53,52.18],[7.95,52.28]],
  [[8.4,48.99],[8.21,48.85],[7.96,48.56]],
  [[8.72,53.04],[8.23,52.85],[8.19,52.67],[8.02,52.38],[8.04,52.3],[7.98,52.28]],
  [[9.56,47.45],[9.49,47.49],[9.25,47.42],[8.73,47.54],[8.68,47.52],[8.68,47.43],[8.54,47.39],[8.22,47.45]],
  [[8.62,49.29],[8.36,49.42],[8.32,49.55]],
  [[8.4,49.0],[8.79,48.93],[8.84,48.85],[9.62,48.62],[9.66,48.55],[10.13,48.46]],
  [[8.47,50.01],[8.48,49.92],[8.63,49.83],[8.62,49.29]],
  [[8.83,50.63],[8.58,50.12]],
  [[8.59,46.94],[8.64,46.74],[8.59,46.57],[8.84,46.45],[9.01,46.22]],
  [[9.26,49.16],[8.62,49.29]],
  [[9.28,53.2],[9.09,53.05],[8.72,53.04]],
  [[8.78,52.19],[8.9,52.25],[9.25,52.24],[9.55,52.42],[9.85,52.42]],
  [[8.84,50.61],[9.11,50.74],[9.74,50.86],[10.17,51.04],[10.76,50.87],[11.31,50.97],[11.54,50.86],[11.87,50.88]],
  [[9.01,46.22],[8.93,46.07],[9.0,45.9],[8.96,45.87],[9.05,45.8],[9.01,45.7]],
  [[9.88,52.42],[9.87,52.34],[9.98,52.18],[10.2,52.07],[10.15,51.85],[9.92,51.68],[9.82,51.43],[9.65,51.38],[9.5,51.26]],
  [[9.51,51.26],[9.48,51.01],[9.58,50.84]],
  [[10.16,48.01],[9.73,47.6]],
  [[10.08,53.2],[9.67,52.8],[9.68,52.69],[9.88,52.42]],
  [[9.88,52.42],[10.2,52.35],[10.82,52.33],[11.59,52.17],[11.76,52.23],[12.41,52.27],[12.56,52.36],[12.83,52.35]],
  [[10.26,49.22],[10.28,49.16],[10.19,49.07],[10.21,48.64],[10.12,48.55],[10.13,48.46]],
  [[10.13,48.46],[10.1,48.33],[10.16,48.01]],
  [[10.13,48.46],[11.01,48.42],[11.42,48.2]],
  [[10.62,47.15],[11.0,47.31],[11.2,47.3]],
  [[11.46,46.94],[11.43,46.89],[11.63,46.79],[11.66,46.68],[11.51,46.52],[11.34,46.51],[11.12,46.23],[11.15,45.98],[10.91,45.7]],
  [[11.39,47.24],[11.66,47.32],[12.09,47.57]],
  [[11.49,48.25],[11.92,48.42],[12.19,48.6],[12.63,48.69],[12.94,48.84]],
  [[11.68,48.07],[11.73,47.89],[12.09,47.82]],
  [[11.87,50.88],[12.11,50.92],[12.8,50.81],[13.13,50.97],[13.68,51.07]],
  [[12.09,47.82],[12.75,47.85],[12.94,47.78]],
  [[13.04,52.72],[12.82,52.78],[12.74,52.91],[12.45,53.16],[12.32,53.2]],
  [[12.63,45.7],[13.29,45.88]],
  [[13.04,52.72],[12.98,52.5],[12.83,52.35]],
  [[12.83,52.35],[12.94,52.3],[13.55,52.32],[13.72,52.34],[13.78,52.44],[13.76,52.52],[13.63,52.62],[13.35,52.72],[13.04,52.72]],
  [[12.94,47.77],[13.05,47.74],[13.24,47.45],[13.39,47.4],[13.44,47.19],[13.63,47.05],[13.63,46.96],[13.52,46.84]],
  [[12.95,48.84],[13.4,48.57],[13.36,48.48],[13.53,48.25]],
  [[13.29,45.88],[13.1,46.2],[13.08,46.37],[13.3,46.4],[13.35,46.52],[13.55,46.5],[13.93,46.61]],
  [[13.34,49.67],[13.42,49.74],[13.8,49.8],[14.34,50.06]],
  [[13.53,46.84],[13.66,46.7],[14.01,46.56],[14.03,46.44],[14.46,46.22],[14.44,46.09]],
  [[13.53,48.25],[13.72,48.19],[13.98,48.19]],
  [[13.91,51.85],[13.69,52.05],[13.57,52.32]],
  [[13.6,52.63],[13.57,52.77],[13.78,52.93],[13.92,53.2]],
  [[13.74,52.35],[14.51,52.34]],
  [[13.91,51.85],[13.87,51.77],[13.91,51.54],[13.71,51.35],[13.76,51.14]],
  [[16.72,51.01],[15.95,51.22],[14.85,51.66],[14.2,51.72],[13.94,51.84]],
  [[14.32,48.23],[14.49,48.21],[14.64,48.12],[15.31,48.21],[16.42,48.15]],
  [[15.93,45.76],[15.47,45.91],[15.17,45.83],[14.55,46.02]],
  [[14.72,49.92],[15.06,49.73],[15.17,49.61],[15.59,49.45]],
  [[15.58,49.46],[15.96,49.38],[16.62,49.15]],
  [[16.11,52.38],[16.8,52.36]],
  [[0.43,40.49],[0.25,40.34],[0.11,40.07],[0.0,40.01]],
  [[0.0,41.5],[0.49,41.54]],
  [[1.01,43.2],[0.93,43.12],[0.51,43.09],[0.35,43.1],[0.16,43.2]],
  [[2.0,41.46],[1.8,41.41],[1.49,41.21],[0.93,41.04],[0.7,40.87],[0.43,40.49]],
  [[0.47,41.53],[0.84,41.5],[0.94,41.42],[1.29,41.37],[1.34,41.29],[1.54,41.26]],
  [[2.25,41.54],[2.69,41.74],[2.75,41.84]],
  [[2.92,42.38],[2.83,42.51],[2.92,42.82],[2.99,42.87],[2.93,43.07],[2.99,43.15],[2.31,43.2]],
  [[2.75,41.84],[2.79,42.0],[2.9,42.06],[2.95,42.18],[2.92,42.38]],
  [[-7.99,31.63],[-8.76,31.54]],
  [[-7.61,32.96],[-7.76,32.84],[-7.8,32.61],[-7.91,32.5],[-7.99,31.65]],
  [[-7.59,33.57],[-7.53,33.42],[-7.6,33.0]],
  [[-6.86,34.0],[-7.56,33.58]],
  [[-6.0,33.85],[-6.19,33.83],[-6.52,34.0]]
];
const easternRoads = [
  [[-2.0,51.54],[-0.99,51.41],[-0.53,51.49]],
  [[-2.0,52.39],[-1.45,52.2],[-0.91,51.64],[-0.53,51.58]],
  [[-0.97,49.0],[-0.39,49.18]],
  [[-0.53,51.58],[-0.5,51.36],[-0.24,51.25],[0.13,51.29],[0.2,51.42]],
  [[-0.35,52.55],[-0.2,51.99],[-0.26,51.72]],
  [[0.2,51.42],[0.21,51.64],[-0.26,51.72]],
  [[0.24,49.26],[-0.24,49.16]],
  [[0.23,49.26],[0.29,49.52],[1.28,49.66]],
  [[0.32,51.33],[1.04,51.1],[1.33,51.16]],
  [[1.28,49.66],[1.02,49.35]],
  [[1.03,49.35],[1.59,49.0]],
  [[1.28,49.66],[1.7,50.0],[1.78,50.2]],
  [[1.78,50.2],[1.63,50.74],[1.86,50.93],[3.02,51.19],[3.78,50.98]],
  [[3.96,49.27],[3.11,49.0]],
  [[4.02,49.29],[3.72,49.59]],
  [[3.78,50.98],[4.29,50.88]],
  [[5.0,49.7],[4.69,49.72],[4.07,49.27]],
  [[4.41,52.06],[4.73,51.48]],
  [[4.82,52.39],[4.41,52.06]],
  [[4.47,50.81],[4.98,50.42],[5.27,49.91]],
  [[6.0,50.88],[5.32,51.01],[4.62,50.86]],
  [[5.04,52.9],[4.88,52.47]],
  [[5.37,52.21],[4.96,52.35]],
  [[6.0,52.19],[5.37,52.21]],
  [[23.0,38.74],[23.21,38.61],[23.25,38.38],[23.86,38.24],[23.71,38.0]],
  [[23.0,40.72],[23.64,40.69],[24.44,40.98]],
  [[24.42,40.97],[25.02,41.13],[25.48,41.04]],
  [[25.48,41.04],[25.8,40.86],[26.26,40.94]],
  [[30.36,40.7],[29.51,40.79],[29.03,41.12],[28.42,41.06],[26.54,41.67]],
  [[27.23,38.43],[27.24,38.25],[27.48,38.0]],
  [[29.94,40.77],[29.27,40.66],[29.32,40.5],[29.13,40.41],[29.07,40.2]],
  [[30.35,40.71],[30.98,40.84],[32.17,40.74],[32.61,40.01]],
  [[72.92,20.0],[72.91,20.44],[73.07,20.77],[72.96,21.18]],
  [[72.96,21.41],[73.17,22.31]],
  [[74.86,26.58],[75.81,26.91],[76.26,27.86],[77.2,28.64],[77.33,28.43],[77.34,27.92],[77.68,27.5]],
  [[75.61,31.32],[75.77,31.21],[75.85,30.9],[76.84,30.33],[77.2,28.66]],
  [[78.0,27.2],[77.7,27.35],[77.68,27.5]],
  [[80.33,26.46],[79.81,26.2],[78.65,27.08],[78.0,27.2]],
  [[78.58,25.45],[77.89,26.67],[78.0,27.2]],
  [[78.58,25.43],[78.43,25.03],[78.53,24.31],[79.01,23.43],[79.03,22.95],[79.22,22.96],[79.61,22.59],[79.53,21.87],[78.55,20.0]],
  [[81.84,25.45],[80.82,25.92],[80.34,26.45]],
  [[85.38,26.09],[84.93,26.55],[84.71,26.35],[83.92,26.75],[80.94,26.86]],
  [[81.86,25.45],[82.5,25.27],[83.01,25.35],[83.52,25.22],[85.73,24.11],[87.06,23.67],[88.0,23.21]],
  [[85.48,20.0],[85.9,20.29],[85.89,20.51],[86.91,21.49],[86.65,22.23],[88.0,22.47]],
  [[139.75,35.58],[139.79,35.7],[139.39,35.43],[139.04,35.38],[138.88,35.16],[138.63,35.17],[138.05,34.74],[137.39,34.85],[136.99,35.29],[136.51,35.34],[136.24,35.08],[135.53,34.8],[134.0,35.08]],
  [[140.33,37.44],[140.34,37.26],[139.9,36.88],[139.57,36.25],[139.75,35.79]],
  [[141.08,39.7],[141.1,38.83],[140.65,37.98],[140.44,37.83],[140.36,37.48]],
  [[100.39,6.0],[100.52,5.72],[100.38,5.44],[100.49,5.08],[100.73,4.79],[101.09,4.82],[101.15,4.3]],
  [[101.28,4.11],[101.63,3.54],[101.67,3.2]],
  [[101.92,3.49],[101.67,3.1],[101.94,2.72]],
  [[102.29,6.0],[102.93,5.32],[103.09,5.35]],
  [[102.57,2.04],[102.96,1.93]],
  [[103.26,3.77],[102.78,3.57]],
  [[103.05,2.0],[103.65,1.55]]
];
// Natural Earth Land at 1:50m. Retain minor islands above 0.018 square degrees.
const islands = [
  [[16.651,42.997],[17.094,42.964],[17.188,42.917],[16.851,42.896],[16.696,42.934]],
  [[-17.191,32.869],[-17.054,32.816],[-16.929,32.841],[-16.693,32.758],[-16.837,32.648],[-17.018,32.663],[-17.226,32.767]],
  [[-16.334,28.38],[-16.418,28.151],[-16.543,28.032],[-16.658,28.007],[-16.905,28.34],[-16.557,28.4],[-16.319,28.558],[-16.124,28.576],[-16.119,28.528]],
  [[-13.478,29.007],[-13.784,28.845],[-13.86,28.869],[-13.788,29.056],[-13.535,29.144],[-13.464,29.237],[-13.423,29.198]],
  [[-14.197,28.169],[-14.333,28.056],[-14.492,28.101],[-14.232,28.216],[-14.003,28.707],[-13.857,28.738],[-13.828,28.585],[-13.928,28.253]],
  [[-15.401,28.147],[-15.389,27.875],[-15.437,27.811],[-15.656,27.758],[-15.807,27.888],[-15.809,27.994],[-15.683,28.154]],
  [[11.038,33.785],[10.857,33.687],[10.722,33.739],[10.745,33.889],[10.922,33.893],[11.018,33.823]],
  [[-4.338,54.269],[-4.614,54.059],[-4.785,54.073],[-4.699,54.225],[-4.425,54.407]],
  [[-5.105,55.449],[-5.331,55.481],[-5.371,55.667],[-5.318,55.709],[-5.185,55.691],[-5.105,55.574]],
  [[-5.778,56.344],[-6.313,56.294],[-6.185,56.357],[-6.139,56.491],[-6.32,56.569],[-6.103,56.646],[-5.947,56.535],[-5.761,56.491]],
  [[-6.129,55.931],[-6.058,55.723],[-6.088,55.658],[-6.305,55.607],[-6.302,55.781],[-6.491,55.697],[-6.413,55.855]],
  [[-5.97,55.815],[-6.042,55.807],[-6.072,55.893],[-5.912,55.975],[-5.97,55.992],[-5.939,56.045],[-5.725,56.119]],
  [[-4.197,53.321],[-4.049,53.306],[-4.373,53.134],[-4.553,53.26],[-4.568,53.386],[-4.315,53.417]],
  [[-3.051,59.099],[-3.071,59.005],[-2.762,58.956],[-2.826,58.893],[-3.167,58.919],[-3.242,59.0],[-3.332,58.971],[-3.354,59.019],[-3.31,59.131],[-3.249,59.144]],
  [[-2.729,59.187],[-2.815,59.162],[-2.861,59.247],[-3.052,59.324],[-2.976,59.347]],
  [[-7.206,57.683],[-7.093,57.627],[-7.183,57.533],[-7.515,57.602],[-7.47,57.653]],
  [[16.529,56.291],[16.432,56.244],[16.401,56.311],[16.412,56.569],[16.63,56.877],[16.728,56.902],[16.996,57.318],[17.118,57.32],[16.778,56.805]],
  [[15.088,55.022],[14.684,55.102],[14.714,55.238],[14.765,55.297],[15.133,55.145]],
  [[13.709,54.383],[13.707,54.281],[13.482,54.337],[13.364,54.246],[13.162,54.365],[13.177,54.544],[13.24,54.638],[13.423,54.699],[13.491,54.615],[13.658,54.56],[13.58,54.464]],
  [[11.258,54.952],[11.74,54.807],[11.766,54.679],[11.457,54.629],[11.036,54.773],[11.059,54.941]],
  [[11.283,54.418],[11.129,54.416],[11.012,54.466],[11.085,54.533],[11.234,54.501]],
  [[8.308,54.787],[8.296,54.908],[8.405,55.059],[8.451,55.055],[8.38,54.9],[8.63,54.892],[8.347,54.848]],
  [[10.395,42.858],[10.419,42.713],[10.336,42.761],[10.131,42.742],[10.11,42.785]],
  [[4.294,39.842],[3.867,39.959],[3.853,40.063],[4.226,40.032],[4.315,39.917]],
  [[1.624,39.039],[1.409,38.857],[1.223,38.904],[1.349,39.081],[1.613,39.087]],
  [[14.467,44.97],[14.48,44.621],[14.42,44.67],[14.312,44.9],[14.34,45.02],[14.286,45.145],[14.331,45.165]],
  [[20.563,38.475],[20.625,38.268],[20.789,38.142],[20.761,38.071],[20.524,38.107],[20.452,38.234],[20.353,38.18],[20.409,38.337],[20.52,38.332]],
  [[20.692,37.93],[20.994,37.708],[20.909,37.732],[20.819,37.665],[20.62,37.855]],
  [[20.078,39.433],[20.1,39.377],[19.884,39.462],[19.646,39.767],[19.839,39.82],[19.926,39.774],[19.847,39.668],[19.955,39.47]]
];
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
