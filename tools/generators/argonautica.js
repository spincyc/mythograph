// node tools/generators/argonautica.js [data/argonautica[-VIEW]]
// Seaton paragraphs restart at each BOOK heading. Use the checked ordering,
// but read the locator and the one-based source number from the primary plate.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { fitProjection, project } = require("../fit-projection");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { plateLimit, renderThumbSVG } = require("../build");
const { shape, line, group, place, ring, box, arc, smooth, ribbon, times, round } = require("../kit/shapes");
const { shores, streams } = require("../kit/map");
const { argonautica: locations } = require("../../data/volume-locations.json");
const { argonautica: plate } = require("../../data/plates/poetry.json");
const research = require("../../research/expansion-v3/argonautica.json");

const companion = "argonautica", title = "Argonautica";
const naturalEarth = layer=>"https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_"+layer+".geojson";
const [text] = plate.sources.map(s => s[1]);
const roman = ["I","II","III","IV"];
// Theoi prints the Seaton translation with line numbers for each book.
// Paragraph keys always refer to the Gutenberg plain text.
const sources = [text, research.citations.find(c => c.id === "dcc").url,
  ...roman.map((_,i)=>`https://www.theoi.com/Text/ApolloniusRhodius${i+1}.html`)];
const book = (limits,routes=[],urls=sources) => [{title,limits,sources:urls,routes}];
const common = {title,companion,author:"Apollonius of Rhodes",category:"Literary & historical",preview:[0,0,1400,960],sources};
const red = "#a23a27", gold = "#d9993a", cream = "#fff6d7", dark = "#283942";
const episodes = Object.fromEntries(research.events.map(({id,order,locator}) => {
  const [where, , note, ref] = plate.events[order-1];
  assert.equal(where,locator);
  assert.equal(plate.sources[ref-1][1],text);
  return [id,{locator:where.replaceAll("-","–"),refs:id==="rhodanus"?[ref-1,1]:[ref-1,2+roman.indexOf(where.split(" ")[1])],note}];
}));
function cited(id,note) {
  return {...episodes[id],books:[title],note:note || episodes[id].note};
}

// The two red fragments lie on the same side of the same cut. The dove is
// magnified independently of the ship. Neither is a geographic pin.
function cleft(x,y) {
  const tooth = [
    [-90,-126],[-5,-115],[9,-74],[1,-58],[12,-35],[3,-11],
    [-27,-25],[-44,-59],[-70,-75],
  ];
  const rock = group(
    shape(tooth,"masonry","#7a8384","diagonal"),
    shape([tooth[0],[-26,-102],tooth[3],tooth[5],tooth[6],tooth[7],tooth[8]],"foundation","#56636a"),
    line([[-64,-105],[-42,-93],[-13,-47]],1.6),
    line([[-20,-109],[-5,-76],[-8,-67]],1.25));
  return group(place(rock,x,y-13),place(rock,x,y+13,{flip:true,turn:180}),
    line([[x-5,y-19],[x+1,y+21] ],2,"wall"));
}
function dove() {
  const wing = [[122,3],[91,-17],[54,-49],[26,-109],[55,-83],[46,-113],[76,-84],
    [70,-108],[92,-84],[100,-96],[146,-54],[166,-10]];
  const body = smooth([[70,3],[113,-17],[186,-28],[214,-45],[237,-39],[241,-24],
    [221,-14],[199,21],[157,34],[95,15]],10,true);
  return group(
    shape([[94,-1],[66,20],[52,64],[84,55],[74,72],[111,62],[121,68],[166,37],[172,21]],"glass","#bed4c9"),
    shape(wing,"interior",cream),
    [[55,-83],[76,-84],[92,-84],[100,-96]].map(([a,b],i)=>line([[a,b],[a+22,-54],[115+i*10,-24]],1.5)),
    shape([[233,-40],[267,-28],[235,-23]],"metal",gold),
    shape([[-46,-15],[-62,-4],[-53,5],[-60,16],[-17,11],[-23,-14]],"roof",red),
    shape([[15,-14],[89,-2],[104,10],[16,18]],"interior",cream),
    line([[16,-5],[88,4],[19,9]],1.15),
    shape(body,"interior",cream),shape(ring(226,-33,3.8),"metal",dark),
    line(smooth([[101,-7],[132,8],[169,8],[188,-13]]),1.6),
    times(5,i=>line([[126+10*i,15],[131+10*i,21],[135+10*i,16]],1,"wall",1.45)));
}
function argo() {
  const hull = [[14,-14],[45,-12],[72,16],[104,27],[232,27],[275,13],[311,-18],
    [332,-23],[319,-2],[301,35],[324,39],[322,48],[282,54],[254,68],[95,68],
    [70,58],[47,34],[30,2],[16,1]];
  return group(
    shape([[-50,4],[-65,-3],[-61,-19],[-38,-12],[-24,-11],[-20,-1]],"roof",red),
    shape(hull,"roof","#a35c3d"),
    shape([[54,31],[281,26],[316,-4],[294,35],[240,53],[85,53]],"metal",dark),
    shape([[56,29],[272,25],[286,20],[263,33],[60,36]],"metal",gold),
    shape([[269,39],[278,33],[292,32],[279,42]],"interior",cream),shape(ring(279,37,2.9),"metal",dark),
    times(10,i=>{
      const x=87+i*17;
      return group(shape(ring(x,40,3),"metal",cream),
        shape([[x-1,40],[x+1,40],[x-30,82],[x-31,89],[x-42,97],[x-42,88]],"masonry",gold));
    }),
    times(3,j=>line(smooth(times(20,i=>[17+17*i,100+j*9+4*Math.sin(i*.95+j)]),7),1.9,"canal")));
}
function chest() {
  return group(shape(box(-65,-52,130,54),"roof","#b67743"),
    shape([[-66,-52],[-55,-64],[53,-64],[66,-52]],"roof",gold),
    [-47,36].map(x=>shape(box(x,-52,11,54),"metal",dark)),
    shape(box(-9,-53,18,20),"metal",gold),
    line([[-65,-22],[65,-22]],1.3),
    times(4,j=>line(smooth(times(16,i=>[i*14-100,1+8*j+5*Math.sin(i*1.1+j)]),6),1.9,"canal")));
}

// Twin appearances of Apollo. Sun at dawn on Thynias (II ¶47–49),
// the bow that reveals Anaphe in the dark (IV ¶102).
function dawn(x,y) {
  return group(shape(arc(x,y,10,10,180,360),"metal",gold),
    times(7,i=>line([12,17].map(r=>[x-r*Math.cos(i*Math.PI/6),y-r*Math.sin(i*Math.PI/6)]),1.65)),
    line([[x-14,y],[x+14,y]],1.85),line([[x-9,y+4],[x+9,y+4]],1.45));
}
function bow(x,y) {
  const stave=arc(x-4,y,11,15,-90,90,12);
  return group(line([stave[0],stave.at(-1)],1.2),
    shape(ribbon(stave,3.8,1.5),"metal",gold),
    [-1,0,1].map(i=>line([[x+10,y+i*5],[x+15,y+i*9]],1.4)));
}

// The river confluence and divine interventions have no surveyed positions.
// Fold the poem into a strip beside the map. Each column reads in the
// direction of its chevrons. The middle one climbs from Ares to Electra.
function course(settlements,passages,urls) {
  const columns = [
    [
      ["east","Electra · east"],["strait","Hellespont"],["haven","Fair Haven"],["city","Cyzicus"],
      ["chytus","Chytus"],["rock","Sacred Rock"],["mount","Dindymum"],["oar","Rhyndaeus"],
      ["cius","Cius"],["pine","Pine wood"],["spring","Pegae"],["king","Bebrycia"],
      ["wave","Bosporus"],["prophet","Phineus’s shore"],["gate","Cyanean Rocks"],["bank","Rhebas"],
      ["lycus","Acheron"],["tomb","Lyra"],["sinope","Sinope"],["river","Thermodon"],
    ],[
      ["birds","Isle of Ares"],["philyra","Philyra"],["peak","Caucasus"],["ship","Phasis"],
      ["plain","Circe’s plain"],["town","Aea"],["court","Royal court"],["room","Medea’s room"],
      ["shrine","Hecate’s shrine"],["pit","Offering pit"],["field","Field of Ares"],["shore","High bank"],
      ["ram","Ram’s couch"],["tree","Sacred oak"],["halys","Halys"],["ister","Ister"],
      ["fair","Fair mouth"],["isles","Brygean isles"],["altar","Artemis’s isle"],["west","Electra · west"],
    ],[
      ["guide","Hyllean shore"],["black","Black Corcyra"],["steam","Eridanus"],["fork","Rhodanus"],
      ["lakes","Celtic lakes"],["sea","Stoechades"],["beach","Aethalia"],["circe","Aeaea"],
      ["song","Anthemoessa"],["rocks","Wandering Rocks"],["cattle","Thrinacia"],["writ","Drepane"],
      ["cave","Macris’s cave"],["sand","Syrtis"],["lake","Tritonian lake"],["well","Rock spring"],
      ["channel","Lake outlet"],["port","Argo’s harbour"],["oars","Carpathus"],["bronze","Crete"],
    ],
  ];
  const chapters = sources.slice(1).map(url=>urls.push(url)-1);
  const where={},routes=[],ink=[];
  columns.forEach((column,i)=>{
    const x=908+i*166,dir=i===1?-1:1;
    column.forEach(([key,name],j)=>{
      const y=dir>0?340+30*j:910-30*j;
      where[key]=name;
      settlements[name]={at:[x,y],offset:[11,4],major:true,kind:"landmark"};
      if (j && j%5===3) {
        const cy=y-15*dir;
        ink.push(shape([[x-5,cy-dir*4],[x,cy+dir*4],[x+5,cy-dir*4],[x,cy-dir]],"roof",red));
      }
    });
    ink.push(line([[x,340],[x,910]],1.35,"guide"));
  });
  // These folds join the end of one column to the start of the next.
  ink.push(line([[908,910],[908,927],[1074,927],[1074,910]],1.35,"guide"),
    line([[1074,340],[1074,323],[1240,323],[1240,340]],1.35,"guide"));
  const seen=new Set();
  // A visit can also be a point passed at sea or the site of a reported
  // encounter. The reading states which. A return bypasses intervening pins.
  function route(id,name,note,rows) {
    const visits=rows.map(([key,label,locator,reading,mode="sea",event],i)=>{
      const place=where[key],before=where[rows[i-1]?.[0]];
      if (before && !seen.has(before+"→"+place)) {
        seen.add(before+"→"+place);
        const [x,y]=settlements[before].at,[u,v]=settlements[place].at;
        let via;
        if (x!==u) {
          const turn=y<500?y-17:y+17;
          const lane=Math.abs(y-v)>30?u-14:u;
          via=[[x,turn],[lane,turn],...(lane===u?[]:[[lane,v-9]])];
        } else if (Math.abs(v-y)===30) via=[[x+(v>y?1:-1),(y+v)/2]];
        else {
          const margin=x-(v>y?13:21),d=Math.sign(v-y)*9;
          via=[[margin,y+d],[margin,v-d]];
        }
        passages.push({from:before,to:place,directed:true,mode,via});
      }
      const volume=roman.indexOf(locator.split(" ")[0]);
      assert.ok(volume>=0);
      return {id:id+"/"+key+(rows.slice(0,i).some(r=>r[0]===key)?"-"+(i+1):""),place,label,
        locator:"Book "+locator,note:reading,refs:[0,chapters[volume+1],...(key==="fork"?[chapters[0]]:[])],
        ...(event && {links:[{hash:"#argonautica-timeline?event="+event,label:episodes[event].locator+" · chronology"}]})};
    });
    routes.push({name,note,refs:[...new Set(visits.flatMap(v=>v.refs))],stops:visits.map(v=>v.place),visits});
  }
  route("doliones","The two landings of Jason",
    "I.910–1152. The new anchor, the king’s welcome and the night return belong to different moorings. A path named after Jason records the crew’s attempt to see farther than their host can tell them.",[
    ["east","A rite kept secret","I ¶103","At Orpheus’s urging the company lands on Electra’s island after leaving Lemnos. Initiation promises safer sailing. The poet breaks off before describing the rites."],
    ["strait","Night passage","I ¶104","With Imbros to the south, the crew reaches the Chersonese. Sail and oar take them past Abydus and through the eddies of the Hellespont in the night."],
    ["haven","A heavier stone","I ¶105","The wind brings the ship inside the Propontis. At Tiphys’s suggestion the crew leaves the small anchor by the spring of Artaeie and takes a bigger one."],
    ["city","An invitation to move","I ¶106","Cyzicus asks the guests to row on to the city harbour. He sets a feast before them but cannot answer all their questions about the waters ahead.","sea","welcome"],
    ["chytus","A blocked entrance","I ¶106–107","The next move takes the ship to Chytus. As the scouting party climbs, the six-handed Earthborn try to close the entrance with boulders. The climbers turn back to help."],
    ["rock","Wrong shore in the dark","I ¶108","A change of wind undoes a day’s sailing. The men tie up in haste. The Doliones take the visitors for raiders and Jason kills the king who had fed him.","sea","mistake"],
    ["mount","The halcyon’s message","I ¶109–111","After twelve days of storms, Mopsus hears a bird over Jason. From the Thracian harbour they climb to the Mother’s altar. A spring breaks out on the summit and the wind falls by dawn.","land","storm"],
  ]);
  route("heracles","Heracles and the search for Hylas",
    "I.989–1357. Twice Heracles stays apart from the main company. At Chytus the others return to fight beside him. At Cius they put to sea without him.",[
    ["chytus","The guard by the ship","I ¶107","Left with the younger men, Heracles brings down the attackers with his bow while the rest are still on the mountain."],
    ["rock","A double killing","I ¶108","On the mistaken return Heracles kills Telecles and Megabrontes. Only daylight lets the company recognise the dead."],
    ["oar","One oar breaks","I ¶112","The rowers compete to be last to stop. In sight of the river mouth Heracles is still pulling when his oar breaks in two. The sea carries off half."],
    ["cius","Wood and water","I ¶113–115","The Mysians supply the feast at the mouth of Cius. Heracles needs a replacement oar. Hylas leaves separately with a bronze pitcher to fetch water for the meal."],
    ["pine","A tree for an oar","I ¶114, 116–118","Heracles wrenches up a pine with soil still on its roots. On his way back he meets Polyphemus, the only man to have heard Hylas cry out.","land"],
    ["spring","The missing boy","I ¶115–118, 126","A nymph draws Hylas into Pegae as his pitcher fills. Polyphemus searches around the spring. Heracles searches the surrounding country. The narrator traces its continuation to the people of Cius.","land","spring"],
  ]);
  route("tiphys","Tiphys and the two passages",
    "I.1273 to the end and II.1–874. Tiphys pilots the Bosporus by skill. At the next strait he must wait on a bird, then on the pull of the crew and Athena’s hand.",[
    ["cius","The wind comes first","I ¶119–127","Tiphys calls for departure with the morning star. Beyond the headland they realise who is missing. Telamon rushes at the pilot, but Glaucus tells them why they must go on.","sea","loss"],
    ["king","A compulsory fight","II ¶1–12","Amycus insists a stranger must box him. Polydeuces accepts and kills him. After fighting off the Bebrycians the company tends its wounded and spends the night awake by the fire.","sea","boxing"],
    ["wave","A wall of water","II ¶12","A wave looms over the ship. The poet credits Tiphys’s steering with bringing the crew safely past it. They moor opposite Bithynia the next day."],
    ["prophet","Food for a seer","II ¶13–24, 30, 37","The sons of Boreas chase the Harpies away from Phineus’s food. Iris vows they will never return. The seer can eat and the crew hears how to test the next passage.","sea","promise"],
    ["gate","The clipped pair","II ¶37–41","Euphemus lets the dove go. When she gets through, Tiphys orders the stroke. Athena pushes the ship past. Bird and ship each leave a tip behind.","sea","cross"],
    ["bank","The coast on the right","II ¶25, 42–47","They follow the Bithynian coast, passing the Rhebas and Colone. The landmarks set out in Phineus’s forecast now enter the account of the rowing itself."],
    ["lycus","Two mounds","II ¶47–57","After the dawn encounter on Thynias the crew reaches the Acherusian haven. A boar kills Idmon and a short illness takes Tiphys after the funeral. Both lie in the land of Lycus.","sea","vacancy"],
  ]);
  route("ancaeus","Ancaeus takes the helm",
    "II.851 to the end. The relief pilot leaves with a following wind. Burial, reunion and bad weather interrupt the coastal run. Beyond Ares the new passengers know more than the pilot about the final approach.",[
    ["lycus","One of four volunteers","II ¶57–62","Hera stirs the Ancaeus born beside the Imbrasus. He offers to steer before Erginus, Nauplius and Euphemus. On the twelfth day they row out by the Acheron.","river","replace"],
    ["tomb","A helmet above a mound","II ¶63","Persephone briefly lets Sthenelus look out from his grave. Mopsus urges a landing for libations. Orpheus dedicates his lyre, giving the place its name."],
    ["sinope","More companions","II ¶64–65","After rounding Carambis and rowing past Aegialus the heroes land on the shore of Sinope. The sons of Deimachus, separated from Heracles, join them when the wind changes."],
    ["river","A battle avoided","II ¶65–66","Past the Halys the rough sea forces the ship ashore at the Thermodon. The Amazons are arming when the wind from Zeus lets the rowers get away."],
    ["birds","Shields as roof tiles","II ¶67–74","A bird launches a feather into Oileus’s shoulder. Half the party rows while the other half shields the ship. Their clamour drives the birds away and makes the landing possible."],
    ["philyra","Another island at dusk","II ¶86–87","After the feast with Phrixus’s sons the next evening brings the ship to Philyra’s island. The narrator pauses over the story of Cronos and the birth of Cheiron."],
    ["peak","An eagle overhead","II ¶88","As the gulf opens, the crew sees the cliffs of Caucasus from offshore. Wings stir the sails. They hear Prometheus scream and see the eagle return."],
    ["ship","The last stretch by oar","II ¶88–91","With Argus guiding them they reach the Phasis at night. They lower the mast, row upstream between Aea and the grove, and anchor among the reeds.","river","mooring"],
  ]);
  route("brothers","Argus and his brothers",
    "II.1090–1215 and III.167–194, 471–575, 609–615, 825–827. The son of Phrixus turns back towards the grandfather he has just left. The Argus who built the ship appears earlier, in I ¶18.",[
    ["town","A voyage for an inheritance","II ¶74, 77","Argus and his brothers set out from Aea for Orchomenus at their dying father’s request. The journey appears in retrospect as the two companies meet."],
    ["birds","Adrift on timbers","II ¶74–80","A storm wrecks the Colchian vessel. Four brothers survive on wreckage. Jason learns their descent through Phrixus, recognises kinsmen and clothes them.","sea","cousins"],
    ["ship","A local guide","II ¶86–91","The brothers return east aboard their rescuers’ ship. Argus helps bring the Argo to the river and advises hiding in a backwater.","river","mooring"],
    ["plain","The embassy","III ¶21–22","Jason takes the brothers with him to speak to Aeetes. Beyond the reeds they pass the trees from which the Colchians hang their dead men.","land"],
    ["court","An explanation due","III ¶23–32","Chalciope hears Medea’s cry and embraces her sons. Aeetes wants to know why they are back. Argus’s account of the shipwreck and the quest arouses suspicion of a plot.","land"],
    ["ship","A proposal on the path","III ¶42–50","Returning to the ship, Argus suggests seeking help through his mother. When volunteers offer to perform the trial he urges them to wait. A hawk dies on the stern while its prey finds safety in Jason’s lap.","land"],
    ["court","The second errand","III ¶53, 55, 65","Sent back alone, Argus pleads with Chalciope. When she eventually asks Medea to help the stranger she names Argus as the source of the request.","land","sister"],
    ["ship","Waiting for news","III ¶67, 71, 74","Argus leaves his brothers behind to learn Medea’s plans. Back at the ship he hears from them when she sets out, then takes Jason and Mopsus across the plain.","land"],
  ]);
  route("contest","Jason and the field of Ares",
    "III.396–421, 912–1062, 1146 to the end. A journey across the plain for a private interview precedes the public crossing by boat to perform the trial.",[
    ["court","One day’s work","III ¶35–38","Aeetes names a price. Jason must yoke the bulls, plough, sow dragon’s teeth and defeat the armed crop before nightfall. Refusal would end the negotiation.","land","terms"],
    ["ship","Other hands offered","III ¶44–53","Jason repeats the challenge to his companions. Peleus and others volunteer. Mopsus reads the dove’s escape as a reason to seek the help of Medea instead.","land"],
    ["shrine","How to break the ranks","III ¶74–82","Mopsus hears a crow, realises Medea needs privacy and stays behind with Argus. Medea gives Jason a charm and tells him to throw a stone among the earthborn warriors.","land","pledge"],
    ["ship","The king supplies the seed","III ¶92–93","Jason shows the charm to a jubilant crew, with Idas sitting apart. Two messengers go for the teeth. Aeetes readily hands them over, expecting Jason to fail.","land"],
    ["pit","No backward glance","III ¶94","Alone in a meadow Jason bathes and puts on Hypsipyle’s dark robe. He sacrifices a ewe in a pit and retreats without turning at the sound of Hecate’s hounds.","land"],
    ["ship","A sword rebounds","III ¶94–96","At dawn Jason treats his weapons with the charm. Even Idas’s sword springs back from the spear. Jason anoints himself and the company rows across to the trial.","land"],
    ["field","A stone among soldiers","III ¶97–99","Jason masters the bulls and sows the field. He pauses at the ship for water, then throws a great stone among the new warriors. They turn on each other and Jason cuts down the rest.","river","trial"],
  ]);
  route("maiden","Medea from court to grove",
    "III.210–298, 616–827, 828–1162 and IV.1–205. After the return from Hecate’s shrine, a second departure from the palace takes Medea past the city watch and across the claims of her household.",[
    ["court","A priestess at home","III ¶23–26","Hera has kept Medea in the palace instead of at Hecate’s temple. When Eros slips past the threshold his arrow finds her looking on as Jason arrives.","land","eros"],
    ["room","The threshold","III ¶56–67","Medea dreams she works the field herself. She tries to go to Chalciope but turns back. A maid brings the sister to her, and the danger to the boys gives the two a reason to act.","land","dream"],
    ["shrine","The drive out","III ¶72–73, 79–89","At dawn Medea takes the drug with her and goes out by mule chariot. She gets the maids to give her space. After surrendering the charm she asks how Jason will remember her.","land"],
    ["town","The drive back","III ¶92","Medea takes the reins almost without noticing the women around her. At home Chalciope questions her about the encounter.","land"],
    ["room","A lock for her mother","IV ¶2–5","Fearing discovery, she leaves a lock of hair in place of herself and takes her drugs. Her song draws back the bolts and she runs barefoot through the dark.","land"],
    ["shore","Three calls","IV ¶7–10","Across the water Medea sees the fire and calls to Phrontis three times. He answers three times. The men row over and Jason leaps ashore. She asks for protection and hears his oath.","land","flight"],
    ["ram","A name older than the ship","IV ¶10–11","Medea directs the crew to the grove. With night running out, she and Jason step onto grass named for the resting place of the ram that brought Phrixus.","river"],
    ["tree","A voice and a branch","IV ¶12–13","The serpent hears Medea summon Sleep. When its head stays raised she dips juniper in her brew and sprinkles its eyes. Jason takes the fleece at her word.","land","fleece"],
    ["ram","The walk back","IV ¶13–16","Jason carries the heavy hide back to the waiting ship. The men would all touch it, but he covers it with a new mantle, seats Medea aft and cuts the stern lines.","land","covered"],
  ]);
  route("escape","The Argo escapes the blockade",
    "IV.183–506. After the Halys a sign replaces the familiar landmarks. The terms of peace separate the question of who owns the fleece from the question of who controls Medea’s future.",[
    ["ram","Armed by the pilot","IV ¶14–16","Jason takes his place beside Medea and Ancaeus. He has to cut the cables and the crew has to row the ship clear of the river."],
    ["halys","A change of plan","IV ¶19–22","On the third morning Medea calls for a sacrifice to Hecate. Remembering Phineus, the crew listens to Argus describe an alternative river route recorded by his ancestors.","sea","map"],
    ["ister","A track of light","IV ¶22–23","Wind and a gleam lead them away from the course round Carambis. The heroes travel up the Ister towards the upper point of an island in its divided mouth.","sea","enter"],
    ["isles","Two islands spared","IV ¶23–24","The Colchians have closed the ways out to sea but left two islands sacred to Artemis alone. The heroes land on the one without the temple. Both sides negotiate.","river"],
    ["altar","Custody or ambush","IV ¶24–32","Under the agreement the fleece stays with its winners but Medea must wait for judgment. She protests to Jason. Their plot makes the sanctuary a place to draw her brother ashore.","sea","brother"],
    ["west","The unguarded passage","IV ¶33–35","Medea raises a torch and the Argonauts kill the men aboard the Colchian vessel. Peleus urges them to row out by the other passage that night. They reach the Electra near Eridanus."],
  ]);
  route("pursuit","Apsyrtus and the divided fleet",
    "IV.212–240, 303–349, 421–521. Trace the rival passage through the delta. The prince wins the race but leaves his fleet to meet his sister alone.",[
    ["ship","A king’s threat","IV ¶17–18","Aeetes mobilises his people on the riverbank. His threat against the men if they fail to bring back Medea will outlast their commander."],
    ["ister","The fleet divides","IV ¶23","One contingent heads back through the Cyanean Rocks. Apsyrtus leads the others towards the river."],
    ["fair","The shorter passage","IV ¶23","He takes the lower mouth and crosses a neck of land. His force gets ahead of the Argo and reaches the sea first.","river"],
    ["isles","A ring of ships","IV ¶23–24","The Colchians occupy the neighbouring islands while respecting the two sacred ones. The numerical advantage forces the Argonauts to negotiate.","river"],
    ["altar","An old gift as bait","IV ¶30–36","Among the gifts is a crimson robe once given to Jason by Hypsipyle. The promise of recovering the fleece brings Apsyrtus to his sister. Jason kills him. Fear of Aeetes keeps surviving pursuers abroad.","sea","brother"],
  ]);
  route("west","The order to seek Circe",
    "IV.503–506, 522–752. After a false start from Electra, two voices turn the ship. Its own timber names the person they need. Hera’s shout diverts them from Ocean.",[
    ["west","The western namesake","IV ¶35","A second Electra in the poem stands near the Eridanus. Here the flight from the killing seems to have succeeded."],
    ["guide","A tripod for guidance","IV ¶37","Crowded islands make navigation dangerous. The Hylleans help the crew through and receive one of Apollo’s pair of tripods in exchange."],
    ["black","A false prospect of safety","IV ¶39","They pass the Liburnian islands and dark wooded Corcyra. Beyond Melite they think they can see the mountains of Thunder. Hera has other plans."],
    ["west","The oak speaks","IV ¶39–40","A storm drives them back to Electra. The beam of Dodonian oak announces Zeus’s anger. Castor and Polydeuces pray for a route to Circe.","sea","command"],
    ["steam","The wound of Phaethon","IV ¶40","The Argo enters the Eridanus under sail. The story of the fall of Phaethon explains the steam still coming from the lake and the mourning along its banks.","river","eridanus"],
    ["fork","Opposed directions","IV ¶41","The Argo moves from Eridanus into Rhodanus. The current in the poet’s account runs the other way at this imagined confluence. See Dickinson on IV.629.","river","rhodanus"],
    ["lakes","A turn from Ocean","IV ¶41","A branch in the Celtic lakes is taking the men towards a gulf of Ocean. Hera cries out from the Hercynian rock and the crew turns back.","river"],
    ["sea","The middle mouth","IV ¶41","Hidden in mist as they pass the Celts and Ligyans, they regain the sea by the middle outlet. The narrator credits the sons of Zeus with safe arrival at the Stoechades.","river"],
    ["beach","Pebbles for sweat","IV ¶41","On Aethalia the tired men wipe themselves with stones. The poet points to flesh-coloured pebbles, equipment and a harbour bearing the ship’s name."],
    ["circe","At the hearth","IV ¶42–46","Jason brings Medea into Circe’s hall and the two sit by the hearth in silence. The cleansing comes before the account in Colchian. Medea omits her brother’s death.","sea","circe"],
  ]);
  route("thetis","Thetis and the Phaeacian crossing",
    "IV.753–1227. Hera sends instructions through Iris. Thetis takes the rudder for the rocks. At Drepane it takes a second messenger to protect the fugitives.",[
    ["circe","A visit to Peleus","IV ¶47–54","Iris visits Thetis, Hephaestus and Aeolus. Thetis gathers her sisters, comes to the beach and appears to Peleus alone. She tells him to have the ship ready at dawn."],
    ["song","A man overboard","IV ¶55","Orpheus plays against the Sirens. The wind and the wave carry the Argo past, but Butes has jumped. Cypris takes him to safety on the Lilybean height.","sea","song"],
    ["rocks","Hands on the rudder","IV ¶56","With Scylla and Charybdis in sight, Thetis takes the steering blade. Her sisters pass the ship from hand to hand over the breakers like a ball.","sea","nereids"],
    ["cattle","The swimmers depart","IV ¶56","By the pasture of Thrinacia the Nereids dive away. The men hear sheep and cattle through mist and see the white herd with golden horns."],
    ["writ","Another Colchian claim","IV ¶57–67","A pursuing force wants Medea back. She appeals to Arete. After hearing Alcinous’s condition for surrender, the queen sends a herald to the armed men in the haven of Hyllus.","sea","refuge"],
    ["cave","A bed for one night","IV ¶68","The company prepares the bridal bed in the cave of Macris. The fleece becomes its covering. The armed companions and Orpheus attend the wedding.","land","wedding"],
    ["writ","Judgment in daylight","IV ¶69","Alcinous comes out with his staff. The marriage stands, the pursuers remain abroad and Arete gives the bride twelve attendants. On the seventh day the ship sails.","land"],
  ]);
  route("libya","Peleus reads the desert",
    "IV.1228–1693. Ancaeus sees no navigable channel in the Syrtis. An answer comes first from a horse and then from a stranger with a handful of earth. Return to the map at Anaphe.",[
    ["writ","Almost home","IV ¶69–70","The departing Argo passes the Ambracian gulf and the Echinades. The crew can just make out the land of Pelops when the north wind strikes."],
    ["sand","The mother who carried them","IV ¶70–80","Nine days and nights of drift end on the shoals. Libya’s three guardians address Jason in a riddle. A horse leaps out of the sea and Peleus recognises their mother in the ship.","sea","drift"],
    ["lake","Ship and cargo","IV ¶80–81","Peleus takes the hoofprints as a guide. The men shoulder the ship with its freight for twelve days and nights and wade in to set it down.","land","carry"],
    ["well","Aid from an absent man","IV ¶82–87","Orpheus appeals to the Hesperides. Aegle directs the men to water where Heracles struck the rock. They set out to find him, but the wind has erased his tracks.","land"],
    ["lake","Two graves and a gift","IV ¶88–94","A shepherd kills Canthus, and a snake kills Mopsus. Back afloat the crew cannot find an exit. They offer Apollo’s tripod and a young stranger gives Euphemus earth.","land","deaths"],
    ["channel","The dark water","IV ¶94–97","Triton points between the lines of white surf. After Jason’s prayer and sacrifice the god takes the keel and guides the Argo out.","sea","exit"],
    ["port","Altars by the sea","IV ¶97","The crew stops for the day at the harbour where the narrator locates altars to Poseidon and Triton. A west wind carries them off at dawn."],
    ["oars","Two nights at the oars","IV ¶97","The west wind yields to a south wind, then the air falls still. They lower the mast and row through a night, a day and another night to reach Carpathus."],
    ["bronze","The bronze watchman","IV ¶98–102","Medea works her spell from outside stone range. As Talos heaves rocks he grazes his vulnerable ankle and falls. The men spend the night, honour Athena and take water before the darkness at sea.","sea","talos"],
  ]);
  return {routes,ink};
}

// The same summit anchors the cape relief and its enlarged symbol.
const athos = [24.33,40.16];
function aegean() {
  const pin = name=>locations[name].slice(0,2);
  const frame = {kind:"mercator",kx:90,ky:90,offset:[-1939.5,4297.4]};
  const point = (lon,lat)=>project(frame,{lon,lat}).map(round);
  const controls = Object.keys(locations).map(id=>{
    const [lon,lat] = pin(id);
    return {id,lat,lon,at:point(lon,lat)};
  });
  const fit=fitProjection({kind:"mercator",barAtLatitude:39,scale:{distance:100,units:"km"},controls});
  assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
  const panel = {at:point,box:[0,0,870,960]};
  const names = ["Pagasae","Lemnos","Thynias","Anaphe","Calliste, later Thera","Aegina"];
  const offsets = [[-22,-23],[0,34],[0,-36],[21,13],null,[-15,-9]];
  const anchors={},settlements={},refs={};
  const urls = [text,naturalEarth("land")];
  names.forEach((name,i)=>{
    anchors[name]=point(...pin(name));
    if (offsets[i]) settlements[name]={at:anchors[name],offset:offsets[i],major:true,kind:["Thynias","Anaphe"].includes(name)?"illustrated":"port"};
    refs[name]=urls.push(locations[name][3])-1;
  });

  urls.push(naturalEarth("rivers_lake_centerlines"),naturalEarth("lakes"),"https://registry.opendata.aws/terrain-tiles/");

  // Manual bends are illustrative, in drawing units. The approach from
  // Aegina turns into the narrow channel inside Euboea (IV ¶109).
  const roads=[],passages=[];
  function leg(from,to,via) {
    const path={from,to,directed:true};
    if (typeof via==="string") path.break=via;
    else {
      path.mode="sea";
      path.via=via;
      roads.push({points:[anchors[from],...via,anchors[to]],kind:"sealane",minZoom:1});
    }
    passages.push(path);
  }
  leg("Pagasae","Lemnos",[[132,458],[133,470],[138,473],[163,470],[172,455],[149,414],[130,392],
    [139,367],[152,361],[173,379],[207,375],[240,356],[265,343],[300,351]]);
  leg("Lemnos","Thynias","I ¶105–II ¶46. The return to Cyzicus, the losses in Mysia and the test at the rocks intervene. No continuous course is drawn.");
  leg("Thynias","Anaphe","II ¶52–IV ¶102. Beyond this frame lie Colchis, the poem’s river junction, Drepane and the crossing of Libya.");
  leg("Anaphe","Aegina",[[385,755],[377,725],[353,710],[318,707],[294,684],[241,665],[209,648],[197,630]]);
  leg("Aegina","Pagasae",[[189,630],[212,642],[231,637],[234,611],[230,589],[228,569],[217,560],
    [189,551],[180,539],[171,528],[150,510],[134,502],[109,497],[111,494],[129,482],[139,472],[130,463]]);
  const link=(event,label)=>({hash:"#argonautica-timeline?event="+event,label});
  const visits=[
    ["launch","Pagasae","First call · the helm","I ¶54, 68–71","Tiphys steers out of harbour. Orpheus sets the rowing beat. Past Pelion, Ossa and Olympus the crew sights Athos. In the poem its shadow reaches Lemnos. The wind dies and the crew rows the last stretch to the island.",[link("pilot","Who gets the helm?")]],
    ["cover","Lemnos","The missing men","I ¶72, 94–96","In the narrator’s account Hypsipyle sends her father out to sea in a chest. She tells Jason that the men took the boys away to Thrace. The invitation that follows offers him her father’s place.",[link("history","The massacre"),link("cover","Hypsipyle’s invitation")]],
    ["apollo","Thynias","Beyond the rocks","II ¶24, 39–41, 47–49","Phineus tells the crew to follow a dove if it survives. Athena pushes the ship through. The rocks clip first the tail and then the stern ornament. At Thynias the crew honours Apollo at dawn.",[link("advice","At the seer’s shore"),link("cross","At the rocks")]],
    ["light","Anaphe","Light after darkness","IV ¶102–107","Apollo’s bow lights up an island. After they leave it, Euphemus throws Triton’s clod into the sea. Calliste rises from it. The name Thera belongs to a later generation.",[link("future","The island after the dream")]],
    ["water","Aegina","A race for water","IV ¶108","Who can reach the ship first with water? The narrator sees the race repeated in a custom of his own day.",[link("water","The later race")]],
    ["end","Pagasae","Second call · home","IV ¶109","The last passage follows the inner side of Euboea. The narrator draws the voyage to a close at the beach where it began.",[link("end","The last landing")]],
  ].map(([id,place,label,locator,note,links])=>({id:"argo/"+id,place,label,locator,note,links,
    refs:[0,refs[place],...(id==="light"?[refs["Calliste, later Thera"]]:[])]}));
  const mapRefs=urls.map((_,i)=>i);
  const strip=course(settlements,passages,urls);
  const [ix,iy]=anchors["Calliste, later Thera"];
  const titles={
    "Hypsipyle’s invitation":[531,94,0,24,"plain"],
    "Fathers and sons left for Thrace":[531,127,0,19,"warning"],
    "Her account · I ¶94–95":[531,152,0,16,"plain"],
    "Athos":[287,321,0,17,"range"],
    "Aegean Sea":[349,532,-61,23,"sea"],
    "Only Thoas escapes":[650,518,0,25,"plain"],
    "The narrator · I ¶72":[650,547,0,18,"plain"],
    "Calliste, later Thera":[ix-100,iy+22,0,17,"warning"],
    "An island from a clod":[ix-25,iy+53,0,18,"plain"],
    "IV ¶103–107":[ix-25,iy+76,0,16,"plain"],
    "Thrace":[265,251,0,19,"plain"],
    "Propontis":[574,280,-6,16,"sea"],
    "Mysia":[505,377,0,18,"plain"],
    "Euboea":[197,517,36,16,"plain"],
    "Crete":[302,913,4,18,"plain"],
    "Phineus’s test · II ¶24":[1132,51,0,26,"plain"],
    "Row only if the dove survives":[1132,79,0,19,"warning"],
    "The tail · II ¶39–40":[1003,252,0,18,"plain"],
    "The stern · II ¶41":[1250,252,0,18,"plain"],
    "Voyage in reading order":[1132,286,0,22,"plain"],
    "I–II · Outward":[965,312,0,17,"warning"],
    "II–IV · Colchis":[1133,312,0,17,"warning"],
    "IV · Return":[1300,312,0,17,"warning"],
  };
  return {name:"The dove goes first",sources:urls,anchors,
    note:"Hypsipyle offers Jason a kingdom on Lemnos. Her tale sends fathers and sons to Thrace. The narrator sends one man to sea in a chest. At right, Phineus gives a test the crew can act on. The matching fragments show the cost of each passage. Sun and bow mark Apollo’s appearances at Thynias and Anaphe. A diamond marks Calliste, later Thera. The chest, bird and ship are imagined emblems at different scales. The Mercator map uses Natural Earth shores and waters, illustrative ridges from Mapzen Terrain Tiles and Pleiades reference points (contributors, CC BY 3.0). The scale applies at 39° north on the left only. The three columns at right follow the poem down, up and down again, from Electra to Crete. Stops include sights from the ship and scenes ashore. Select a route to follow a particular traveller, including returns against the arrows.",
    geography:{chart:"land",cartouche:[219,92],compass:[743,107],panels:{x:[870]},survey:true,symbolScale:.82,climate:"none",
      scale:{...fit.scale,label:"100 km at 39° N",width:round(fit.scale.width)}},
    scene:group(roads.map(r=>line(r.points,2.8,"cable")),
      dawn(...anchors.Thynias),bow(...anchors.Anaphe),
      // The cape is too narrow for a full-size peak glyph.
      place(group(shape([[-11,-5],[-8,-12],[-5,-10],[0,-21],[4,-10],[9,-3]],"masonry","#b79163"),
        shape([[0,-21],[4,-10],[9,-3],[-2,-6],[1,-10]],"foundation","#765342")), ...point(...athos)),
      shape([[ix,iy-7],[ix+7,iy],[ix,iy+7],[ix-7,iy]],"roof",red),
      line([[ix-9,iy+3],[ix-24,iy+6]],1.15),
      place(chest(),650,452),place(group(cleft(0,0),dove()),945,160,{scale:.5}),
      place(group(cleft(0,0),argo()),1183,160,{scale:.49}),line([[897,263],[1368,263]],1.3,"guide"),
      strip.ink),
    land:{...ground(panel),roads},passages,
    places:{settlements,titles,regions:{"The Aegean":[0,0,870,960],"The two crossings":[870,0,530,266],"From Electra to Crete":[870,266,530,694]}},
    books:book("R. C. Seaton, Books I–IV. Count paragraphs afresh in each book of Gutenberg 830. Theoi gives the corresponding line numbers. The left panel marks the ancient site of Pagasae and whole islands. Individual landing points are uncertain. Calliste belongs to an origin story. No stop there or migration to Thrace can be established. The right panel shows sequence only. The Ister outlets and the junction of Eridanus and Rhodanus belong to the poem.",[{
      name:"Argo in the Aegean",major:true,stops:visits.map(v=>v.place),visits,refs:mapRefs,
      note:"I ¶68–71, II ¶47–49, IV ¶102–109. A welcome on Lemnos hides a massacre. A warning before Thynias saves the ship. Pick up the return at Anaphe.",
    },...strip.routes],urls)};
}

// Natural Earth v5.1.2. kit/map.trace(file,[21,34,32,44],{reach:.022,names})
// on ne_10m_rivers_lake_centerlines (Strymnas, Evros, Sakarya, Byk Menderes
// including its delta branch, Haliacmon) and ne_10m_lakes (Eğirdir).
// Omit the Simav, whose headwaters run under the chest engraving.
function ground(panel) {
  // Start the two northern traces just under the cartouche and keep only
  // the main stretch of the Haliacmon visible inside the western frame.
  const rivers = [
    [
      [23.16,41.23],[23.33,41.06],[23.48,40.99],[23.8,40.92],[23.85,40.78],
    ],
    [
      [25.85,42.04],[25.97,41.9],[26.06,41.89],
      [26.27,41.72],[26.56,41.65],[26.6,41.59],[26.62,41.34],[26.54,41.35],[26.41,41.27],[26.32,41.25],
      [26.32,41.07],[26.37,41.03],[26.33,40.99],[26.36,40.96],[26.3,40.91],[26.23,40.9],[26.11,40.75],
      [26.04,40.74],
    ],
    [
      [29.53,40.04],[29.45,40.15],[29.53,40.24],[29.78,40.27],[29.88,40.38],[29.99,40.39],[30.07,40.49],
      [30.31,40.56],[30.47,40.84],[30.6,40.89],[30.57,40.97],[30.5,40.98],[30.51,41],[30.59,41],
      [30.6,41.11],[30.64,41.1],[30.65,41.13],
    ],
    [
      [30.48,38.36],[30.48,38.29],[30.43,38.22],[30.16,38.08],[30.04,38.2],[29.84,38.24],[29.69,38.21],
      [29.46,38.07],[29.41,38.18],[29.31,38.23],[29.22,38.21],[29.18,38.15],[29.09,38.15],[29.01,38.1],
      [28.94,37.96],[28.74,37.97],[28.63,37.92],[27.95,37.86],[27.79,37.78],[27.55,37.8],[27.49,37.77],
      [27.49,37.63],[27.36,37.57],[27.37,37.54],[27.18,37.55],
    ],
    [
      [27.28,37.55],[27.19,37.48],
    ],
    [
      [21.5,40.13],[21.63,39.96],[21.8,40],[21.8,40.1],
      [21.93,40.22],[22.1,40.3],[22.24,40.48],[22.35,40.55],[22.47,40.59],[22.6,40.55],[22.65,40.48],
    ],
  ];
  const lakes = [
    [
      [30.81,38.27],[30.89,38.27],[30.86,38.15],[30.92,38.12],[30.97,37.99],[30.9,37.87],[30.86,37.86],
      [30.77,37.96],[30.85,38.08],[30.76,38.17],[30.75,38.22],
    ],
  ];
  // Short illustrative crests through local high points, in degrees. Mapzen
  // Terrain Tiles (2026-12-17), S3 elevation-tiles-prod/terrarium/7/{x}/{y}.png,
  // x=71–75, y=46–50. Europe uses EU-funded Copernicus EU-DEM data,
  // global GMTED2010 and SRTM courtesy USGS, ETOPO1 courtesy NOAA.
  // The first four are the landmarks of the outward passage (I ¶70–71).
  const ridges = [
    [[22.19,40.28],[22.35,40.08],[22.4,40.04]], // Olympus
    [[22.63,39.85],[22.68,39.8],[22.75,39.75]], // Ossa
    [[22.94,39.52],[23.04,39.44],[23.13,39.36]], // Pelion
    [[24.22,40.28],[24.29,40.19],athos], // Athos
    [[21.58,39.47],[21.63,39.29],[21.82,38.95]],
    [[21.78,38.79],[22.25,38.79],[22.3,38.65],[22.6,38.53]],
    [[21.81,37.96],[22.2,37.98],[22.41,37.92],[22.54,37.78]],
    [[22.36,37.32],[22.35,36.95],[22.35,36.89]],
    [[24.02,35.29],[24.07,35.32],[24.23,35.27]],
    [[24.58,35.2],[24.77,35.22],[24.94,35.19]],
    [[25.41,35.15],[25.47,35.09],[25.59,35.13]],
    [[26.8,39.67],[26.87,39.7],[27.12,39.7]],
    [[28.92,40.12],[29.22,40.07],[29.45,39.91]],
    [[29.12,36.87],[29.26,36.76],[29.5,36.54]],
    [[30.16,37.03],[30.38,36.8],[30.13,36.6],[29.91,36.53]],
    [[29.61,37.43],[29.8,37.16],[29.64,36.99]],
    [[21.78,40.93],[21.89,41.03]],
    [[24.41,42.75],[24.92,42.72],[25.44,42.74],[25.83,42.73],[26.14,42.69]],
  ];
  const hills = [
    [[26.67,40.14],[26.99,40.07],[27.3,40.12]],
    [[23.32,40.83],[23.54,40.6],[23.74,40.54]],
    [[23.65,38.71],[23.89,38.58],[24.18,38.48]],
    [[22.52,37.38],[22.64,37.22],[22.93,37.01]],
    [[28.39,37.51],[28.83,37.32],[29.1,37.01]],
    [[30.46,40.49],[30.53,40.55],[30.9,40.66],[30.98,40.66]],
  ];
  const projectLines = lines=>lines.map(line=>line.map(p=>panel.at(...p)));
  return {coast:shores(panel,shoreline()),rivers:streams(panel,rivers),lakes:shores(panel,lakes),
    ridges:projectLines(ridges),hills:projectLines(hills)};
}

// Natural Earth v5.1.2, ne_10m_land. Degree rings from
// kit/map.trace(file,[21,34,32,44],{reach:.028,islands:.002}).land. Small islands with
// fewer than five vertices at this scale use the .006 degree trace.
function shoreline() {
  return [
    [
      [32,44], [32,36.55], [31.82,36.59], [31.34,36.81], [30.78,36.85], [30.69,36.89], [30.57,36.78], [30.57,36.53],
      [30.47,36.4], [30.52,36.34], [30.43,36.23], [30.4,36.21], [30.38,36.27], [30.16,36.3], [30.11,36.24],
      [30.05,36.26], [29.67,36.12], [29.64,36.19], [29.58,36.19], [29.62,36.2], [29.42,36.23], [29.41,36.27],
      [29.35,36.23], [29.1,36.39], [29.13,36.41], [29.11,36.55], [29.01,36.55], [29.04,36.62], [29.12,36.63],
      [29.1,36.67], [28.94,36.75], [28.85,36.67], [28.87,36.63], [28.9,36.66], [28.87,36.61], [28.83,36.6],
      [28.84,36.64], [28.75,36.7], [28.62,36.7], [28.61,36.82], [28.49,36.8], [28.45,36.88], [28.38,36.85],
      [28.42,36.83], [28.4,36.79], [28.28,36.8], [28.31,36.83], [28.26,36.85], [28.25,36.77], [28.3,36.72],
      [28.23,36.72], [28.04,36.56], [27.96,36.6], [28.09,36.64], [27.97,36.69], [28.12,36.72], [28.08,36.75],
      [28.13,36.75], [28.11,36.8], [27.92,36.74], [27.72,36.76], [27.67,36.66], [27.37,36.68], [27.36,36.71],
      [27.61,36.77], [27.65,36.81], [28.03,36.78], [28.04,36.94], [28.17,36.91], [28.21,37], [28.33,37.04],
      [27.56,36.97], [27.44,37.03], [27.38,36.99], [27.38,37.03], [27.26,36.96], [27.23,37.06], [27.29,37.11],
      [27.25,37.12], [27.38,37.15], [27.46,37.09], [27.57,37.13], [27.53,37.19], [27.61,37.2], [27.62,37.27],
      [27.51,37.23], [27.51,37.27], [27.46,37.25], [27.49,37.33], [27.4,37.32], [27.44,37.39], [27.41,37.41],
      [27.33,37.35], [27.19,37.36], [27.23,37.41], [27.22,37.48], [27.18,37.47], [27.21,37.6], [27.01,37.67],
      [27.25,37.74], [27.27,37.93], [27.24,37.99], [27.14,37.99], [26.98,38.07], [26.87,38.04], [26.76,38.22],
      [26.64,38.2], [26.59,38.1], [26.52,38.18], [26.42,38.2], [26.39,38.26], [26.35,38.23], [26.23,38.28],
      [26.31,38.32], [26.29,38.37], [26.39,38.32], [26.48,38.37], [26.45,38.43], [26.51,38.43], [26.39,38.45],
      [26.35,38.64], [26.41,38.68], [26.51,38.65], [26.63,38.52], [26.64,38.47], [26.59,38.46], [26.59,38.42],
      [26.67,38.31], [26.7,38.43], [26.8,38.36], [27.16,38.45], [26.94,38.43], [26.81,38.54], [26.89,38.51],
      [26.84,38.55], [26.85,38.6], [26.72,38.65], [26.75,38.67], [26.72,38.72], [26.9,38.73], [26.94,38.77],
      [26.9,38.82], [26.96,38.81], [26.96,38.84], [27.06,38.89], [27.04,38.94], [26.87,38.91], [26.81,38.95],
      [26.79,39.02], [26.88,39.09], [26.74,39.2], [26.72,39.26], [26.61,39.28], [26.93,39.49], [26.94,39.57],
      [26.25,39.47], [26.11,39.46], [26.07,39.5], [26.16,39.65], [26.17,39.97], [26.31,40.02], [26.39,40.11],
      [26.41,40.19], [26.5,40.21], [26.74,40.4], [26.99,40.39], [27.1,40.45], [27.29,40.47], [27.33,40.41],
      [27.29,40.41], [27.45,40.32], [27.76,40.32], [27.88,40.39], [27.79,40.39], [27.68,40.5], [27.76,40.54],
      [28.03,40.47], [27.9,40.4], [27.94,40.37], [28.35,40.4], [29.05,40.37], [29.09,40.43], [29.15,40.43],
      [29.11,40.47], [28.97,40.46], [28.77,40.52], [28.97,40.64], [29.5,40.73], [29.56,40.69], [29.94,40.74],
      [29.67,40.78], [29.38,40.76], [29.32,40.82], [29.25,40.81], [29.29,40.84], [29.26,40.87], [29.03,40.98],
      [29.01,41.03], [29.06,41.08], [29.07,41.15], [29.17,41.23], [30.14,41.14], [30.28,41.22], [30.83,41.08],
      [31.23,41.09], [31.39,41.19], [31.4,41.32], [32,41.55], [32,44], [28.67,44], [28.58,43.8], [28.6,43.54],
      [28.56,43.45], [28.47,43.37], [28.32,43.43], [28.16,43.41], [28.02,43.23], [27.9,43.2], [27.95,43.17],
      [27.88,43.03], [27.89,42.71], [27.73,42.71], [27.74,42.66], [27.63,42.63], [27.65,42.56], [27.51,42.55],
      [27.45,42.47], [27.47,42.43], [27.47,42.46], [27.64,42.46], [27.65,42.42], [27.72,42.41], [27.73,42.34],
      [27.78,42.34], [27.76,42.26], [28.01,42.04], [28.05,41.9], [27.98,41.89], [27.97,41.82], [28.18,41.56],
      [28.38,41.45], [29.11,41.24], [29.04,41.16], [29.07,41.13], [28.99,41.01], [28.83,40.96], [28.6,40.98],
      [28.53,41.09], [28.54,40.99], [28.24,41.09], [28.03,41.05], [27.96,41], [27.49,40.98], [27.42,40.83],
      [27.29,40.7], [26.68,40.46], [26.6,40.35], [26.35,40.2], [26.38,40.15], [26.18,40.05], [26.27,40.23],
      [26.22,40.33], [26.79,40.56], [26.83,40.6], [26.79,40.66], [26.51,40.6], [26.09,40.61], [26.01,40.8],
      [26.05,40.83], [25.54,40.87], [25.3,40.95], [25.18,40.94], [25.13,40.96], [25.17,41], [25.14,41.01],
      [25.04,41.01], [24.8,40.85], [24.63,40.86], [24.57,40.95], [24.51,40.96], [24.39,40.94], [24.31,40.88],
      [24.34,40.83], [24.11,40.73], [23.84,40.78], [23.71,40.74], [23.7,40.67], [23.91,40.54], [23.82,40.51],
      [23.87,40.41], [24,40.39], [24.01,40.45], [24.09,40.37], [24.23,40.32], [24.39,40.15], [24.3,40.13],
      [24.17,40.28], [23.94,40.37], [23.73,40.36], [23.69,40.31], [23.72,40.26], [23.99,40.12], [23.99,39.95],
      [23.83,40.01], [23.68,40.22], [23.44,40.28], [23.34,40.23], [23.36,40.15], [23.75,39.93], [23.36,39.96],
      [23.38,40], [23.31,40.1], [23.3,40.24], [22.89,40.39], [22.82,40.5], [22.98,40.55], [22.91,40.64],
      [22.85,40.64], [22.85,40.59], [22.76,40.57], [22.74,40.52], [22.67,40.53], [22.65,40.47], [22.58,40.47],
      [22.66,40.37], [22.55,40.17], [22.57,40.05], [22.71,39.96], [22.73,39.89], [22.85,39.79], [22.94,39.58],
      [23.1,39.5], [23.27,39.32], [23.34,39.18], [23.2,39.1], [23.05,39.1], [23.08,39.15], [23.11,39.16],
      [23.1,39.1], [23.22,39.18], [23.13,39.3], [22.94,39.36], [22.94,39.3], [22.84,39.29], [22.83,39.22],
      [22.85,39.16], [22.9,39.18], [23,39.07], [22.96,39.01], [23.07,39.04], [22.79,38.88], [22.62,38.91],
      [22.53,38.86], [22.7,38.85], [22.78,38.78], [23.04,38.75], [23.1,38.64], [23.19,38.69], [23.31,38.65],
      [23.33,38.6], [23.29,38.56], [23.38,38.54], [23.33,38.5], [23.54,38.51], [23.67,38.36], [23.95,38.29],
      [24.07,38.2], [24.06,38.13], [23.99,38.12], [24.03,38.01], [24.01,37.93], [24.05,37.91], [24.01,37.89],
      [24.07,37.86], [24.09,37.79], [24.03,37.65], [23.95,37.68], [23.9,37.78], [23.82,37.83], [23.78,37.8],
      [23.7,37.94], [23.55,37.98], [23.58,38.05], [23.41,37.97], [23.02,37.93], [23.01,37.85], [23.18,37.81],
      [23.12,37.74], [23.18,37.72], [23.17,37.61], [23.34,37.54], [23.36,37.57], [23.31,37.62], [23.4,37.64],
      [23.4,37.51], [23.53,37.46], [23.26,37.4], [23.23,37.37], [23.28,37.35], [23.19,37.34], [23.2,37.3],
      [23.17,37.3], [23.07,37.36], [23.13,37.45], [23.05,37.49], [23,37.46], [22.92,37.54], [22.85,37.51],
      [22.78,37.6], [22.73,37.57], [22.76,37.4], [22.91,37.19], [22.9,37.12], [22.98,37.08], [23.01,36.94],
      [23.11,36.78], [23.03,36.73], [23.04,36.65], [23.16,36.54], [23.13,36.51], [23.2,36.43], [23.09,36.44],
      [23.05,36.52], [22.97,36.52], [22.88,36.65], [22.81,36.67], [22.79,36.79], [22.69,36.81], [22.58,36.78],
      [22.53,36.69], [22.55,36.65], [22.52,36.67], [22.53,36.61], [22.48,36.61], [22.49,36.39], [22.47,36.45],
      [22.35,36.51], [22.39,36.71], [22.22,36.9], [22.14,36.92], [22.15,37.02], [21.94,36.99], [21.92,36.86],
      [21.97,36.79], [21.88,36.73], [21.82,36.81], [21.71,36.82], [21.71,36.94], [21.57,37.12], [21.57,37.19],
      [21.7,37.32], [21.67,37.4], [21.55,37.56], [21.4,37.66], [21.31,37.64], [21.28,37.79], [21.11,37.86],
      [21.13,37.95], [21.33,38.02], [21.28,38.02], [21.37,38.12], [21.37,38.22], [21.62,38.15], [21.85,38.34],
      [22.02,38.31], [22.22,38.19], [22.68,38.07], [22.87,37.94], [22.98,37.98], [22.88,38.05], [23.17,38.08],
      [23.22,38.1], [23.18,38.14], [23.22,38.16], [23.13,38.17], [23.12,38.21], [23.07,38.18], [22.95,38.23],
      [22.92,38.21], [22.97,38.19], [22.91,38.19], [22.9,38.24], [22.81,38.23], [22.76,38.25], [22.8,38.28],
      [22.7,38.32], [22.65,38.39], [22.56,38.29], [22.4,38.45], [22.38,38.34], [22.22,38.36], [22.19,38.32],
      [21.96,38.41], [21.83,38.4], [21.76,38.33], [21.6,38.35], [21.52,38.3], [21.43,38.33], [21.49,38.31],
      [21.49,38.36], [21.38,38.4], [21.32,38.5], [21.34,38.4], [21.25,38.34], [21.19,38.34], [21.17,38.3],
      [21.09,38.34], [21.14,38.4], [21.08,38.42], [21.12,38.44], [21.1,38.53], [21.02,38.53], [21,38.94],
      [21.09,38.86], [21.1,38.91], [21.18,38.89], [21.14,38.93], [21.16,39], [21.09,39.06], [21.06,39.01],
      [21,39.02], [21,44]
    ],
    [[24.59,38.16], [24.57,37.99], [24.48,37.96], [24.43,38.02], [24.37,37.97], [24.29,38.09], [24.2,38.09],
      [24.19,38.22], [24.13,38.22], [24.15,38.28], [24.11,38.26], [24.12,38.31], [24.03,38.33], [24.07,38.35],
      [24.04,38.4], [23.65,38.41], [23.59,38.45], [23.64,38.5], [23.6,38.57], [23.14,38.85], [22.97,38.89],
      [22.98,38.85], [22.83,38.82], [22.84,38.85], [23.13,39.01], [23.3,39.04], [23.59,38.77], [23.72,38.76],
      [23.86,38.68], [24.16,38.65], [24.13,38.6], [24.23,38.52], [24.19,38.41], [24.25,38.23], [24.34,38.16]],
    [[26.61,39.05], [26.6,39.01], [26.54,39.02], [26.51,39.11], [26.45,39.11], [26.55,38.99], [26.42,38.97],
      [26.16,39.02], [26.09,39.08], [26.29,39.18], [26.24,39.21], [26.17,39.2], [26.1,39.11], [25.89,39.14],
      [25.83,39.18], [25.86,39.26], [26.16,39.32], [26.16,39.38], [26.34,39.38], [26.42,39.33], [26.38,39.28],
      [26.54,39.17]],
    [[26.98,35.43], [27.01,35.44], [27.01,35.4], [26.89,35.35], [26.85,35.37], [26.9,35.42]],
    [[27.4,36.44], [27.44,36.41], [27.42,36.38], [27.35,36.43], [27.31,36.41], [27.3,36.47]],
    [[23.59,37.37], [23.55,37.35], [23.51,37.35], [23.51,37.33], [23.5,37.32], [23.45,37.32], [23.4,37.3],
      [23.37,37.3], [23.37,37.31], [23.46,37.36]],
    [[23.55,37.77], [23.56,37.77], [23.54,37.75], [23.55,37.73], [23.53,37.73], [23.53,37.69], [23.48,37.68],
      [23.48,37.68], [23.46,37.69], [23.47,37.71], [23.43,37.73], [23.43,37.77]],
    [[27.66,40.65], [27.73,40.64], [27.71,40.61], [27.6,40.58], [27.54,40.6], [27.55,40.66]],
    [[26.87,37.13], [26.85,37.1], [26.79,37.16], [26.8,37.2], [26.85,37.19]],
    [[27.21,35.52], [27.23,35.47], [27.18,35.47], [27.15,35.41], [27.09,35.45], [27.11,35.55], [27.07,35.6],
      [27.13,35.69], [27.16,35.8], [27.23,35.82], [27.16,35.63]],
    [[23.01,36.31], [23.1,36.24], [23.06,36.22], [23.05,36.14], [22.95,36.17], [22.91,36.21], [22.9,36.34],
      [22.94,36.39]],
    [[26.36,36.64], [26.47,36.58], [26.37,36.57], [26.34,36.51], [26.27,36.56], [26.27,36.6], [26.4,36.59]],
    [[24.47,36.75], [24.53,36.77], [24.54,36.68], [24.33,36.65], [24.35,36.75], [24.43,36.7], [24.47,36.72],
      [24.41,36.76]],
    [[27.28,36.91], [27.36,36.86], [27.13,36.76], [26.99,36.75], [26.96,36.68], [26.93,36.77]],
    [[26.01,36.94], [26.07,36.89], [26.01,36.89], [25.88,36.79], [25.76,36.77], [25.77,36.81], [25.85,36.81],
      [25.85,36.85]],
    [[25.28,37.05], [25.19,36.99], [25.1,37.01], [25.18,37.13], [25.29,37.15]],
    [[25.53,37.2], [25.59,37.14], [25.55,36.97], [25.45,36.92], [25.39,36.99], [25.34,37.08]],
    [[25.4,37.42], [25.31,37.41], [25.35,37.51], [25.38,37.47], [25.46,37.47]],
    [[25.09,37.58], [24.98,37.68], [25.12,37.65], [25.26,37.59], [25.22,37.53]],
    [[24.37,37.69], [24.4,37.62], [24.29,37.53], [24.28,37.62], [24.32,37.66]],
    [[26.36,37.69], [26.32,37.63], [26.23,37.57], [26.13,37.56], [26.06,37.52], [25.99,37.51], [25.98,37.52],
      [25.97,37.54], [26.04,37.62], [26.07,37.64], [26.2,37.63], [26.25,37.65], [26.28,37.68]],
    [[27.05,37.73], [26.86,37.64], [26.71,37.71], [26.59,37.69], [26.59,37.76], [26.77,37.81], [26.97,37.75],
      [26.95,37.79], [27.07,37.77]],
    [[24.99,37.77], [24.96,37.69], [24.72,37.88], [24.69,37.95], [24.78,38], [24.85,37.91], [24.95,37.91],
      [24.94,37.84], [24.98,37.82], [24.96,37.77]],
    [[24.68,38.81], [24.66,38.77], [24.57,38.76], [24.53,38.8], [24.56,38.84], [24.51,38.84], [24.43,38.89],
      [24.49,38.98]],
    [[25.45,40.04], [25.45,39.99], [25.35,39.91], [25.35,39.79], [25.24,39.86], [25.28,39.89], [25.25,39.92],
      [25.18,39.85], [25.21,39.8], [25.14,39.82], [25.16,39.86], [25.05,39.84], [25.07,39.92], [25.03,40],
      [25.23,40.01], [25.29,39.95]],
    [[26.01,40.17], [25.77,40.1], [25.66,40.13], [25.76,40.21], [25.91,40.24], [25.97,40.22], [25.96,40.16]],
    [[25.69,40.45], [25.7,40.43], [25.68,40.42], [25.59,40.4], [25.57,40.4], [25.47,40.46], [25.44,40.48],
      [25.46,40.48], [25.52,40.51], [25.58,40.51], [25.67,40.49], [25.7,40.46]],
    [[24.79,40.74], [24.78,40.61], [24.64,40.57], [24.6,40.6], [24.52,40.64], [24.57,40.76], [24.64,40.8]],
    [[24.13,34.86], [24.12,34.84], [24.14,34.82], [24.09,34.83], [24.05,34.86], [24.09,34.87], [24.13,34.86]],
    [[25.74,36.38], [25.77,36.4], [25.86,36.36], [25.85,36.35], [25.82,36.36], [25.78,36.35], [25.75,36.36],
      [25.73,36.37]],
    [[24.87,36.67], [24.95,36.62], [24.96,36.6], [24.96,36.6], [24.92,36.6], [24.9,36.62], [24.85,36.65],
      [24.84,36.67]],
    [[25.15,36.72], [25.19,36.72], [25.18,36.71], [25.09,36.64], [25.07,36.64], [25.1,36.7]],
    [[24.61,36.84], [24.57,36.78], [24.56,36.78], [24.53,36.79], [24.52,36.82], [24.53,36.84], [24.56,36.85]],
    [[25.08,36.95], [25.05,36.97], [25.03,37.01], [25.07,37.04], [25.09,37.04], [25.06,36.97]],
    [[23.13,37.29], [23.16,37.27], [23.16,37.25], [23.15,37.24], [23.13,37.24], [23.09,37.27]],
    [[25.59,38.61], [25.62,38.58], [25.6,38.54], [25.56,38.54], [25.56,38.57], [25.52,38.6], [25.53,38.6],
      [25.55,38.6], [25.56,38.61], [25.58,38.6]],
    [[23.44,39.15], [23.4,39.15], [23.4,39.16], [23.43,39.18], [23.46,39.21], [23.47,39.21], [23.49,39.21],
      [23.51,39.18], [23.51,39.16], [23.49,39.17], [23.48,39.16], [23.46,39.13]],
    [[25.01,39.56], [25.05,39.55], [25.04,39.52], [24.99,39.47], [24.98,39.47], [24.97,39.51], [24.98,39.54],
      [25,39.55], [25,39.56]],
    [[26.06,39.84], [26.08,39.84], [26.08,39.83], [26.07,39.78], [25.98,39.82], [25.98,39.83], [25.99,39.84],
      [26.04,39.85]],
    [[27.57,36.24], [27.62,36.24], [27.61,36.22], [27.57,36.22], [27.53,36.21], [27.52,36.22], [27.52,36.23],
      [27.53,36.24]],
    [[27.19,36.62], [27.21,36.59], [27.2,36.57], [27.14,36.56], [27.13,36.58], [27.14,36.6]],
    [[26.6,37.36], [26.61,37.34], [26.57,37.35], [26.55,37.33], [26.57,37.31], [26.57,37.27], [26.55,37.28],
      [26.53,37.3], [26.54,37.34], [26.54,37.37], [26.57,37.37]],
    [[24.08,39.35], [24.09,39.35], [24.08,39.3], [24.06,39.3], [24.05,39.31], [24.06,39.31], [24.05,39.32],
      [24.04,39.34], [24.06,39.36], [24.07,39.36], [24.07,39.35]],
    [[27.65,40.46], [27.66,40.46], [27.65,40.45], [27.6,40.46], [27.58,40.48], [27.61,40.51], [27.64,40.49],
      [27.64,40.47]],
    [[25.38,36.48], [25.49,36.4], [25.47,36.34], [25.41,36.36], [25.44,36.39]],
    [[27.87,36.59], [27.88,36.54], [27.83,36.53], [27.85,36.55], [27.76,36.58], [27.8,36.62], [27.86,36.65],
      [27.82,36.61], [27.87,36.62]],
    [[25.27,36.72], [25.26,36.77], [25.31,36.79], [25.34,36.76], [25.41,36.71], [25.37,36.65]],
    [[24.7,37.04], [24.77,36.95], [24.71,36.9], [24.67,37.01], [24.64,37.05]],
    [[26.91,36.95], [26.95,37.03], [26.89,37.09], [27.01,37.02], [27.04,37.01], [27.04,36.95]],
    [[24.44,37.18], [24.53,37.2], [24.53,37.13], [24.49,37.12], [24.42,37.12]],
    [[24.37,37.41], [24.44,37.49], [24.43,37.45], [24.48,37.41], [24.44,37.35], [24.37,37.31], [24.4,37.37]],
    [[24.94,37.44], [24.96,37.4], [24.88,37.36], [24.87,37.42], [24.9,37.51], [24.95,37.49]],
    [[23.41,37.9], [23.49,37.96], [23.42,37.96], [23.47,37.99], [23.57,37.95], [23.52,37.9]],
    [[23.67,39.12], [23.6,39.21], [23.73,39.13], [23.79,39.12], [23.74,39.08]],
    [[23.94,39.22], [23.9,39.16], [23.86,39.14], [23.83,39.15], [23.87,39.18], [23.89,39.22], [23.94,39.28],
      [23.96,39.29], [23.95,39.28], [23.97,39.27], [23.97,39.25]],
    [[28.24,36.43], [28.16,36.24], [28.06,36.12], [28.09,36.06], [27.95,36.04], [27.78,35.89], [27.73,35.92],
      [27.76,36.08], [27.68,36.16], [27.9,36.34], [28.21,36.46]],
    [[26.16,38.54], [26.12,38.49], [26.16,38.3], [26.11,38.28], [26.11,38.22], [25.97,38.17], [25.87,38.25],
      [25.93,38.3], [25.99,38.34], [25.99,38.39], [25.84,38.52], [25.85,38.58], [26.02,38.6]],
    [[26.32,35.32], [26.27,35.26], [26.32,35.2], [26.28,35.1], [26.15,35], [25.98,35.04], [24.74,34.93],
      [24.74,35.08], [24.56,35.11], [24.4,35.19], [23.59,35.24], [23.52,35.29], [23.55,35.32], [23.58,35.58],
      [23.6,35.61], [23.62,35.52], [23.68,35.5], [23.73,35.53], [23.72,35.59], [23.74,35.69], [23.82,35.53],
      [24.03,35.52], [24.09,35.55], [24.08,35.59], [24.16,35.6], [24.19,35.52], [24.07,35.5], [24.19,35.45],
      [24.25,35.48], [24.27,35.37], [24.34,35.35], [24.72,35.43], [24.97,35.42], [25.05,35.4], [25.08,35.34],
      [25.38,35.34], [25.45,35.29], [25.77,35.34], [25.71,35.18], [25.73,35.13], [25.8,35.12], [26.06,35.23],
      [26.18,35.21]],
    [[26.54,37.61], [26.5,37.53], [26.47,37.6], [26.51,37.6], [26.51,37.65]],
    [[26.72,38.46], [26.69,38.48], [26.7,38.54], [26.71,38.54], [26.73,38.52], [26.73,38.49], [26.75,38.48],
      [26.74,38.46]],
  ];
}

function publish({id,anchors,...sheet}) {
  if (process.argv[2] && path.basename(process.argv[2])!==id) return;
  const dir=process.argv[2] || path.resolve(__dirname,"../../data",id);
  const {spec}=writeSheet(dir,{...common,id,...sheet});
  // writeSheet checks unexpanded points. Name those very points for the
  // compiler so that the first and last vertices move with the ports.
  if (anchors) {
    const map=JSON.parse(fs.readFileSync(spec,"utf8"));
    writeJSON(spec,{...map,anchors});
    for (const [name,p] of Object.entries(sheet.places.settlements)) if (anchors[name]) p.at=name;
    for (const road of sheet.land.roads) {
      for (const i of [0,road.points.length-1])
        road.points[i]=Object.keys(anchors).find(k=>anchors[k]===road.points[i]);
    }
    writeJSON(path.join(dir,map.land),sheet.land);
    writeJSON(path.join(dir,map.places),sheet.places);
  }
  const [world]=compile({spec}).worlds;
  const bytes=Buffer.byteLength(renderThumbSVG(world)), limit=plateLimit(world);
  console.log(id,bytes,limit);
  assert.ok(bytes<limit);
}
publish({id:companion,...aegean()});

// The original plate supplies the paragraph on which each marker rests.
// Read the surrounding actions here, with their own locators when they
// precede or follow that marker. Line references point to the start of a passage.
const readings={
  sandal:["Hera’s account of the flood","At I.5 the Anaurus traps Jason’s sandal in the mud. Pelias sees him arrive at a sacrifice from which he has excluded Hera. At III ¶10 Hera tells Cypris that Jason carried her across the flood."],
  register:["Burials before departure","Canthus enters the roster already marked for burial with Mopsus in Libya (I ¶14). Idmon knows his own fate and comes anyway (I ¶23). The narrator makes the first prediction. A passenger will speak the second aloud."],
  choice:["The work of a leader","At I.341 the company shouts for Heracles. He refuses even to let another man stand against the organiser of the expedition. Jason’s first orders put the crew to work hauling the ship down while herdsmen fetch the victims."],
  pilot:["The exception to the lot","At I.394 two men share each bench. The crew draws lots for most seats but reserves the middle bench and gives the helm to the man who reads changes of weather in the stars and sun (I ¶18)."],
  prediction:["Reading the smoke","Idmon reads a bright flame and dark spirals of smoke over the sacrificed steers (I.425). He places his death on the mainland of Asia but gives no day. What he hopes to leave at home is a good name."],
  launch:["A father’s farewell","A cry rises from harbour and ship. Athena fitted a beam from an oak of Dodona into the stem (I.519). From the surf Chiron waves while his wife holds up Achilles for Peleus to see."],
  lemnos:["Two days at the tomb","At the tomb of Dolops a contrary wind makes them put in for two days. They sail on the third (I ¶70). By I.592 the poet measures Athos’s long shadow against the distance a merchantman can travel by noon."],
  history:["A second island name","The fishermen land the chest on Oenoe. At I.609 the narrator looks ahead to the name Sicinus, then returns to the beach at Myrine. Expecting Thracian raiders, Hypsipyle faces the strangers in the armour of the father she saved."],
  cover:["Who can inherit?","By sending away even the boys in her story, the queen can offer Jason the privileges of Thoas. He leaves the sovereignty to her (I ¶96). Banqueting continues until Heracles demands they resume the quest (I ¶97–100)."],
  welcome:["The limits of a host","A report had instructed the young king to greet heroes peaceably (I.961). He leaves his bride Cleite to entertain them. His knowledge of the Propontis runs out before their questions do. The attack at Chytus interrupts their reconnaissance (I ¶107)."],
  mistake:["The common mill","The Doliones take the arrivals for raiders. Both companies mourn together for three days. Cleite dies too and the nymphs’ tears become a spring bearing her name. The poet links the mourning to a yearly ritual at the common mill."],
  storm:["The halcyon at the stern","A halcyon hovers over Jason and settles on the stern ornament. Mopsus hears it and urges a climb to the Mother’s shrine. At dawn after the rites the men can row again (I ¶109–111). They race at the oars (I ¶112)."],
  spring:["A sound in the spring","While Heracles uproots a pine for an oar, Hylas takes a pitcher to Pegae. Water striking bronze marks the instant the nymph takes hold of him. Only Polyphemus hears his cry (I ¶116)."],
  loss:["Three separate futures","Telamon blames Jason and rushes at Tiphys. The sons of Boreas restrain him. Glaucus grips the keel and announces three fates. Heracles has labours to finish, Polyphemus a city to found and Hylas a nymph for a wife."],
  boxing:["The blow above the ear","Polydeuces takes a descending blow on his shoulder, slips inside his opponent’s reach and kills Amycus with a blow over the ear. The king’s followers attack. The same victory earns a welcome from their enemies (II ¶52)."],
  promise:["Islands of Turning","Zetes and Calais chase the Harpies to the Floating Islands. Iris stops the pursuit and swears by Styx. Their turn back gives the islands a second name. Meanwhile Phineus is eating with the company on shore (II ¶22)."],
  advice:["When to pray","At II.316 the bird must get through before the rowers commit themselves. Phineus allows time for prayer in advance. After the signal, safety will depend on their hands. His instructions continue along the coast to the guarded oak (II ¶25–26)."],
  cross:["A test that works once","Euphemus brought the bird aboard before they loosed the ropes (II ¶37). Now he releases her into a gap the sea is trying to fill. The first human passage fixes the rocks for future ships, making the test unique."],
  apollo:["An oath on the island","At II.669 the island shakes under Apollo’s feet in the half light. Orpheus proposes a new name and a sacrifice. A promise of goat thighs depends on reaching home. The crew’s oath of mutual help follows (II ¶50)."],
  seer:["Another name on the tomb","Idmon dies in his friends’ arms. His burial on the fourth day leaves a mound marked by a wild olive. The poet objects that later inhabitants honour Agamestor where Apollo meant them to worship Idmon (II.835)."],
  vacancy:["A second mound","The illness follows the honours paid to Idmon. A second mound stands by the first. The mariners wrap themselves up on shore and lose interest in food and drink. A second funeral pause threatens to end the voyage."],
  replace:["Three more volunteers","The catalogue paired this son of Poseidon with Erginus as skilled in sea and war (I ¶31). Prompted by Hera, Ancaeus approaches Peleus before volunteering in public. Erginus, Nauplius and Euphemus rise too late. Departure follows on the twelfth day."],
  cousins:["Two men called Argus","Cytissorus, Phrontis, Melas and Argus had sailed west for their inheritance. Jason recognises paternal kin and clothes them. In II ¶81 he tells Argus about the other Argus, the man who helped Athena build the Argo."],
  mooring:["The opposite banks","The men hear Prometheus and see the eagle return. Rowing upriver, they have Caucasus and Aea to the left and the plain and grove opposite. Jason pours honey and wine. The pilot asks for counsel and Argus recommends the inlet."],
  eros:["A toy for a shot","Hera tells Cypris how Jason helped her when she appeared as an old woman (III ¶10). Cypris promises her son a ball once made for Zeus (III ¶17–20). Eros goes away laughing while Medea feels the first pain."],
  terms:["Another assembly","At III.396 the king offers his own working day as the measure, from yoking at dawn to killing the armed crop by evening. In assembly he proposes burning ship and crew once the bulls tear Jason apart (III ¶54)."],
  dream:["An objection from the parents","The dream makes marriage the expedition’s purpose. Her parents object that their challenge was addressed to Jason. Medea’s choice draws a shout that wakes her. At her door she retreats three times before a maid fetches Chalciope (III ¶58)."],
  sister:["What Medea tells Chalciope","Medea tells a version of the dream in which Chalciope’s sons are in danger. She waits for her sister to ask first. Chalciope demands secrecy and names Argus. After the promise, Medea debates whether she can live with her choice (III ¶67–70)."],
  pledge:["The plant on Caucasus","The root grows from drops of Prometheus’s blood on Caucasus (III.828). Medea limits its protection to one day. Jason cites Ariadne’s help to Theseus and promises a shared bed if Medea comes to Greece (III ¶80–89)."],
  trial:["A sword against a spear","Jason obeys the instructions for Hecate without looking back at her hounds (III ¶94). Even Idas cannot cut the treated spear. After sowing, Jason drinks at the ship, throws the stone Medea prescribed and attacks the men fighting over it."],
  flight:["A wedding promised elsewhere","Phrontis answers three times. Jason and two brothers jump ashore as the boat comes alongside. Jason names Zeus and Hera in an oath placing the wedding in his halls on their return. Medea immediately orders the crew to the grove."],
  fleece:["The head that stays awake","The hiss reaches mothers who gather their infants close. Medea’s song relaxes the coils, but the head stays raised until she sprinkles the eyes with juniper. Light from the heavy hide reddens Jason’s face as he carries it away."],
  covered:["A passenger to protect","At dawn the men rise to touch the fleece. Jason throws a new mantle over it and seats Medea by the stern. In the next speech he asks the crew to protect her and credits her advice with their success (IV ¶15)."],
  halys:["A ritual left untold","Hera wants Medea to reach Greece for the harm she can do to Pelias’s house. On the third morning Medea calls a halt for a sacrifice to Hecate. The poet refuses to describe the preparations."],
  map:["The gap in the forecast","Phineus promised a different route and divine guidance without naming the river (II ¶29). Argus fills the gap with an account of old travellers and the records kept by their descendants. In his account the Ister divides between two seas."],
  enter:["A faster fleet","A gleam keeps the ship from rounding Carambis again. Apsyrtus takes the lower, Fair mouth and gains the lead by crossing a neck of land. He cuts off the exits but spares two islands sacred to Artemis."],
  brother:["The cost of a settlement","The agreement separates the fate of Medea from possession of the fleece (IV ¶24). She helps lure Apsyrtus ashore with gifts and a message (IV ¶29–30). Her veil catches his blood. Her torch signals the attack on his ship (IV ¶33)."],
  command:["The voice at the stem","Zeus has decided their fate before they know it. Hera sends a storm that carries them back to Electra. The timber that urged departure at I ¶68 now asks Polydeuces and Castor to pray for a way through."],
  eridanus:["Two accounts of the tears","The smell takes away the men’s appetite by day. At night they hear the daughters of Helios bewail Phaethon. The poet also records a Celtic account in which the tears in the water belong to Apollo."],
  rhodanus:["A branch towards Ocean","In the Celtic lakes a branch leads towards Ocean. A cry from the Hercynian rock makes them turn. Hera hides them in mist until the middle outlet takes them to sea. On Aethalia beach pebbles recall their exertions."],
  circe:["A family likeness","Circe has dreamed of blood in her house. She sees the two sit in silence by her hearth. A gleam in Medea’s eyes marks the line of Helios before the girl answers in Colchian."],
  song:["What becomes of Butes?","A west wind carries them within hearing of Anthemoessa. The lyre and the ship’s motion save most listeners. Cypris carries the swimmer to the Lilybean height. A life preserved here still means one fewer man returning to Pagasae."],
  nereids:["A spring day’s work","Thetis takes the rudder. The other Nereids pass the hull like a ball above the breakers. Hephaestus watches and Hera clings to Athena. After a spring day’s labour the noise gives way to the lowing of cattle at Thrinacia."],
  refuge:["What the king fears","The men at the harbour promise to resist an unjust decision. In the palace the king fears both the judgment of Zeus and the ability of Aeetes to wage war at a distance. Only Arete hears his solution before he sleeps."],
  wedding:["A change of wedding plans","The messenger finds the crew on guard at the haven of Hyllus. Both lovers had meant to wait for Jason’s home. The narrator credits Hera with prompting Arete. The departing party includes twelve women given by the queen."],
  drift:["What can a pilot do?","The company left Drepane on the seventh day (IV ¶69). The tide that saves the ship also strands it. As the water drains away Ancaeus offers the helm to anyone who can find a route over foam (IV ¶72)."],
  carry:["Repaying a mother","Three guardians of Libya ask Jason to repay his mother (IV ¶73–78). A horse leaps from the sea and Peleus interprets the riddle. The ship carried them in her belly. They must shoulder her and follow the hoofprints (IV ¶79–81)."],
  deaths:["The search for Heracles","Aegle shows them the spring Heracles opened (IV ¶84–87). Searching for him, Canthus tries to take sheep and dies by a shepherd’s stone. Venom kills Mopsus that day. The armed circuit of his grave recalls Cyzicus (I ¶108)."],
  clod:["The name of the stranger","After an aimless day on the lake, Orpheus proposes an offering. They set Apollo’s tripod ashore. A youth calling himself Eurypylus offers earth. Euphemus takes it and asks directions. Dark water between white breakers marks the channel."],
  exit:["A prayer with three names","The stranger disappears into the lake with the tripod (IV ¶95). Jason’s prayer allows several names (IV ¶96). After the sacrifice the god takes the keel like a trainer running alongside a horse with his hand on its mane."],
  talos:["The ankle of Talos","The crew backs out of range. Jason guides Medea along the benches to invoke the powers of death. The bronze guard grazes his ankle on a crag. After a night on Crete the men honour Athena and take water."],
  light:["Attendants from Drepane","Are they at sea or in Hades? Apollo’s bow reveals a shelter. The women from Arete laugh when the men offer only water for libations. The poet traces an exchange of jokes at the island festival to that meagre offering."],
  future:["A journey of descendants","The dream changes the earth in Euphemus’s hand into a woman who calls herself Triton’s daughter. The island appears after he wakes. The narrator follows his descendants from Lemnos to Sparta and then to Calliste. Their arrival belongs to another generation."],
  water:["Why race?","The breeze and a shortage on board explain why the men compete to return to the ship first. As the account moves into the poet’s present the runners become Myrmidon youths carrying full jars on their shoulders."],
  end:["Where the poet stops","The poet asks for his song to grow sweeter each year. He names Attica, Aulis inside Euboea and the Opuntian towns without finding another adventure. The crew step ashore. The reckoning with Pelias lies outside the poem."],
};

// A horizontal position is a disclosure. A forecast occupies the point
// where it is heard, never the point where it might come true.
function volumes(note) {
  return [...note.matchAll(/\b([IV]+) ¶/g)].map(m=>2+roman.indexOf(m[1]));
}
function timeline() {
  const tracks=[
    ["told","Stories","Told or dreamt","#914335"],
    ["terms","Conditions","If and when","#8b541d"],
    ["choice","Decisions","Who acts","#704679"],
    ["cost","Loss and gain","Lives and gifts","#36644e"],
    ["passage","The Argo","Under way","#235b75"],
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const rows=[
    ["sandal","told","One sandal"],
    ["register","told","The muster"],
    ["choice","choice","Jason chosen"],
    ["pilot","choice","Tiphys steers"],
    ["prediction","terms","Idmon’s forecast","At Pagasae Idmon foresees a homecoming for the ship and death for himself."],
    ["launch","passage","Pagasae · 1"],
    ["lemnos","passage","Oars to Lemnos"],
    ["history","cost","Thoas in a chest","The narrator looks back a year. The women of Lemnos killed the men. Hypsipyle put her father Thoas to sea in a chest and fishermen saved him."],
    ["cover","told","A move to Thrace","Hypsipyle tells Jason that the men left Lemnos with their sons. She offers him her father’s place. The narrator calls out the concealed massacre."],
    ["welcome","choice","Cyzicus · 1","Cyzicus invites the travellers to moor at the city and gives them wine and sheep."],
    ["mistake","cost","Cyzicus · 2","Wind brings the visitors back by night. Neither party recognises the other. Jason kills his host. Recognition waits for dawn."],
    ["storm","passage","Twelve days ashore","After the killing, storms keep the ship at Cyzicus for twelve days and nights."],
    ["spring","cost","Hylas disappears"],
    ["loss","passage","Two left behind","The ship sails from Mysia while Heracles and Polyphemus search for Hylas."],
    ["boxing","choice","Amycus"],
    ["promise","terms","Iris swears"],
    ["advice","terms","If the dove lives","At his own shore Phineus describes the Cyanean Rocks. Send a dove first. Row through if it lives, turn back if it dies. The ship has yet to leave him."],
    ["cross","passage","A clipped stern","The dove gets through with a clipped tail. Tiphys tells the crew to pull. Athena pushes the ship through. The stones shear the tip of the stern ornament and stand fast."],
    ["apollo","choice","Apollo at dawn"],
    ["seer","cost","Idmon dies","A boar kills Idmon among the Mariandyni. The seer had counted himself out of the return."],
    ["vacancy","cost","Tiphys dies"],
    ["replace","choice","Ancaeus steers","The new pilot is the Ancaeus born by the Imbrasus. His namesake from Tegea shared the middle bench with Heracles (I ¶54)."],
    ["cousins","told","Phrixus’s sons","On the island of Ares the rescued Argus tells the story of his father Phrixus. He is one of the four brothers."],
    ["mooring","passage","Phasis at night"],
    ["eros","cost","The arrow of Eros","Eros strikes Medea as the visitors come to the palace. This explains her desire. She must still decide whom to approach and how."],
    ["terms","terms","Aeetes’ bargain","Aeetes promises the fleece if Jason can do what the king does with the bulls and the field."],
    ["dream","told","Medea at the plough","In her sleep Medea performs the trial herself and chooses the stranger over her parents."],
    ["sister","choice","Chalciope asks","Chalciope asks for help to protect her sons. Medea can give her sister this reason for helping Jason."],
    ["pledge","terms","A future together","Medea gives Jason the drug at Hecate’s precinct. He tells her what her life might be if she came to Hellas."],
    ["trial","choice","Jason wins the trial","Jason finishes the work of the field. Aeetes considers how to oppose him. The fleece still hangs on its oak."],
    ["flight","terms","Jason’s oath","Medea asks the crew to take her with them. Jason swears that she will be his wife."],
    ["fleece","cost","Off the oak","Only now does Jason take the fleece. Medea gives the signal while tending to the serpent."],
    ["covered","cost","Hands off"],
    ["halys","passage","Halys"],
    ["map","told","Argus’s river map","At the Halys the crew remembers a different return foretold by Phineus. Argus describes an inherited map and a way by the Ister."],
    ["enter","passage","The Ister"],
    ["brother","cost","Apsyrtus killed"],
    ["command","terms","The Argo speaks","The ship announces that Jason and Medea must seek cleansing from Circe for the murder."],
    ["eridanus","passage","Eridanus"],
    ["rhodanus","passage","Rhodanus","The Argo goes from Eridanus into Rhodanus. The poet describes the current running the other way. The junction is imagined (Dickinson, IV.629)."],
    ["circe","told","A brother omitted","After Circe has purified the pair, Medea tells her story without the murder. Circe speaks of the blood of Aeetes’ son anyway."],
    ["song","choice","Orpheus plays","Orpheus plays against the Sirens. Butes still jumps overboard. Cypris saves him."],
    ["nereids","passage","Wandering Rocks"],
    ["refuge","terms","If still a maiden","Alcinous tells Arete in private that he will surrender a maiden to her father but leave a wife with her husband."],
    ["wedding","choice","Arete sends word","Hera prompts Arete to send her herald. Jason and Medea wed that night on the fleece, before the dawn ruling."],
    ["drift","passage","Nine days adrift","The north wind drives the ship to the Syrtis for nine days and nights."],
    ["carry","passage","Twelve days on foot","For twelve days and nights the heroes carry ship and cargo across the desert to the Tritonian lake."],
    ["deaths","cost","Canthus and Mopsus"],
    ["clod","cost","A clod of earth"],
    ["exit","passage","Triton leads them out"],
    ["talos","choice","Medea and Talos"],
    ["light","passage","Anaphe"],
    ["future","told","Calliste rises","Euphemus tells his dream. At Jason’s prompting he casts the clod into the sea and Calliste rises. Theras names it Thera long after the voyage."],
    ["water","told","The water race","The narrator follows the race for water at Aegina into the custom that survives in his own time."],
    ["end","passage","Pagasae · 2"],
  ];
  assert.deepEqual(rows.map(r=>r[0]),Object.keys(episodes));
  assert.deepEqual(Object.keys(readings),Object.keys(episodes));
  const major=new Set("prediction launch history cover mistake advice cross seer replace terms dream sister trial fleece map brother command rhodanus circe refuge wedding drift carry clod future end".split(" "));
  const labels=["I · Two welcomes","II · The test","III · The task","IV · The price of return"];
  const segments=[],eras=[],events=[],ticks=[];
  for (const [i,b] of research.reading.entries()) {
    const id=b.id,part=research.events.filter(r=>r.reading===id);
    const t0=part[0].order-.48, t1=part.at(-1).order+.48;
    segments.push({id,t0,t1,mode:"linear",weight:part.length+(i===2?3:1),breakAfter:i<3});
    eras.push({id,segment:id,t0,t1,label:labels[i]});
    for (const {order} of part) {
      const [key,track,name,note]=rows[order-1], evidence=cited(key,note);
      const date=evidence.locator.slice(5);
      if (["launch","history","mistake","advice","seer","terms","trial","fleece","brother","refuge","carry","end"].includes(key))
        ticks.push({label:date.split("–")[0],t:order,major:true,segment:id});
      const kind=["seer","vacancy","brother","deaths","mistake"].includes(key)?"death":"milestone";
      events.push({id:key,track,name,kind,date,t:order,readingOrder:order,segment:id,era:id,major:major.has(key),
        ...(key==="cover" && {certainty:"disputed"}),...evidence});
    }
  }
  const links=[
    ["history","cover","Concealment","divergence","The invitation changes a massacre with one escape into a migration."],
    ["prediction","seer","Foreseen","foreshadow","Idmon’s knowledge of his death cannot prevent it."],
    ["advice","cross","The test","causal","The crew follows a surviving bird. The same rocks take a piece from each."],
    ["vacancy","replace","A vacant helm","causal","Tiphys dies. The crew chooses another pilot."],
    ["terms","trial","Terms met","causal","The trial follows the king’s terms. The prize remains on the tree."],
    ["trial","fleece","Still on the oak","divergence","The taking needs a second act, in the grove with Medea."],
    ["map","enter","A new course","causal","A sign in the sky confirms the way Argus describes."],
    ["brother","circe","The silence","divergence","The reader knows what Medea leaves out of the account she gives her aunt."],
    ["refuge","wedding","A herald at night","causal","Arete acts on what Alcinous tells her. The marriage precedes the public judgment."],
    ["clod","future","Gift to island","foreshadow","A handful of Libyan earth becomes Calliste after Euphemus tells his dream."],
  ].map(([from,to,label,kind,note])=>({from,to,label,kind,note,books:[title],refs:[...new Set([...episodes[from].refs,...episodes[to].refs])],
    locator:episodes[from].locator+" · "+episodes[to].locator}));
  const chronology={
    basis:"The 55 passages follow R. C. Seaton’s telling. Numbers after a dot refer to the line headings in the Theoi text. Count paragraphs from one after each Book heading in Gutenberg 830, including separate speeches. A memory or prophecy enters where someone tells it.",
    uncertainty:"Spacing gives reading order. A year-old massacre at I ¶72 and the later naming of Thera at IV ¶107 fall outside the voyage. No single count of days joins the four books.",
    travel:"Compare the warning at II ¶24 with the two clipped tips at II ¶39–41. At Drepane trace the private ruling at IV ¶65 through Arete’s message to the wedding and public judgment at IV ¶66–69.",
    refs:[0,2,3,4,5],
  };
  const tour=(name,keys,note,extra=[])=>{
    const stops=keys.split(" ").map(k=>events.find(e=>e.id===k));
    assert.ok(stops.every((e,i)=>e && (!i || e.t>stops[i-1].t)),name);
    return {name,note,refs:[...new Set([0,...extra,...stops.flatMap(e=>e.refs)])],stops:stops.map(e=>e.name)};
  };
  // A reader can stay on a single row and open one close reading for
  // each event. The other tours cross rows to follow people and objects.
  const threads=[
    ["In the telling","From the oracle about Pelias to the race on Aegina, follow the way a speaker moves between the voyage, older stories and the poet’s present."],
    ["Conditions for a return","Follow what Idmon can foresee, what Iris guarantees and what kings can impose. Each speaker knows only part of the conditions for getting home."],
    ["Who can decide?","The first choice belongs to the assembled heroes. By the last trials at sea, the company waits to hear what Arete and Medea will do."],
    ["The price of passage","Follow the survivors as well as the dead. A rescued father, a young woman struck by an arrow and a man who receives a handful of earth all change the future of the expedition."],
    ["A ship under orders","From the first cry in Pagasae to the quiet last stretch, trace how the crew relies on other voices for a way out."],
  ].map(([name,note],i)=>{
    const visits=events.filter(e=>e.track===tracks[i].id).map(e=>{
      const [label,reading]=readings[e.id];
      const refs=[...new Set([...e.refs,...volumes(reading)])];
      return {id:e.track+"/"+e.id,place:e.name,label,locator:e.locator,note:reading,refs};
    });
    return {name,note,refs:[...new Set(visits.flatMap(v=>v.refs))],stops:visits.map(v=>v.place),visits};
  });
  return {name:"Promises and passages",
    note:"Read across the four books. Hypsipyle hides a killing. Phineus gives a test. Aeetes promises a reward that Jason still has to take. At Drepane the bride and groom change the facts before Alcinous can rule.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Seaton · passages in reading order",cartouche:[700,45],
      tracks,chronology,events,eras,
      annotations:[
        {at:[165,584],width:130,title:"One survivor",text:"Hypsipyle saves Thoas. Her invitation makes all the men survivors. I ¶72, 94–95."},
        {at:[519,303],width:134,title:"A bird as pilot",text:"The dove will decide whether to row or turn back. The crew first hears this on shore. II ¶24."},
        {at:[688,760],width:154,title:"The fleece waits",text:"The last light of Book III falls on Jason’s victory. He takes the prize in the dark of Book IV. III ¶99, IV ¶10–13."},
        {at:[1161,301],width:112,title:"Before dawn",text:"Arete sends word to the harbour. The fleece covers the bridal bed before the king gives judgment. IV ¶65–69."},
      ],scale:{unit:"passage",segments,xLeft:156,xRight:1354,breakGap:25},axis:{ticks},links},
    places:{regions:{"The approach":[110,70,522,841],"The fleece and the return":[635,70,748,841]}},
    books:book("The position of a tale marks its telling. Hypsipyle’s speech is attested but the migration she describes is disputed. The river connection in IV ¶41 belongs to the poem.",[
      tour("What a speaker can do","history cover advice cross terms trial fleece refuge wedding","I ¶72–IV ¶69. Set concealment beside three conditions, then ask what changes after each speech."),
      tour("The two pilots","pilot prediction seer vacancy replace","I ¶54–58 and II ¶55–62. A death already foretold and a second loss leave the ship in need of a new pilot."),
      tour("Against the current","map enter command eridanus rhodanus circe","IV ¶20–46. Argus gives a route, the Argo names a destination, and the poet supplies a river junction. Dickinson’s note on IV.629 explains the imagined confluence.",[0,1]),
      tour("Earth from Libya","drift carry clod exit light future water end","IV ¶70–109. The crew must shoulder the ship. A piece of the country they cross reappears between Anaphe and Aegina."),
      tour("A sister’s request","cousins mooring eros terms dream sister pledge trial flight",
        "II ¶74–80 to IV ¶10. The rescued brothers can reach their mother. She can ask for help where Medea hesitates to offer it. Compare the dream with the version Medea gives her sister. At the river she calls for the youngest brother."),
      tour("Hera and the return","sandal replace eros halys command rhodanus nereids wedding",
        "I ¶2 · II ¶57 · III ¶10, 23–26 · IV ¶19, 39–41, 47–56, 69. The slighted goddess prompts a pilot and secures Medea’s help. She can send a favourable wind or force a reversal. At Drepane she works through a queen."),
      tour("The king’s pursuit","flight covered halys enter brother command circe refuge wedding",
        "IV ¶17–18, 23, 32–36, 57, 69. Aeetes makes return without his daughter dangerous for his own men. The river fleet disperses after Apsyrtus dies. The Colchians who took the Cyanean passage demand Medea at Drepane but end up asking to stay."),
      ...threads,
    ])};
}
publish({id:companion+"-timeline",...timeline()});

function itinerary() {
  const stations=[
    ["home","Pagasae"],
    ["isle","Lemnos"],
    ["doliones","Cyzicus"],
    ["search","Cius"],
    ["shore","Phineus’s shore"],
    ["gate","Cyanean Rocks"],
    ["dawn","Thynias"],
    ["lycus","Mariandyni"],
    ["rescue","Isle of Ares"],
    ["river","Phasis"],
    ["plough","Field of Ares"],
    ["halys-mouth","Halys"],
    ["ister","Ister"],
    ["sisters","Brygean isles"],
    ["first-river","Eridanus"],
    ["second-river","Rhodanus"],
    ["aunt","Aeaea"],
    ["thetis","Wandering Rocks"],
    ["island","Drepane"],
    ["sand","Syrtis"],
    ["lake","Tritonian lake"],
    ["watch","Crete"],
    ["refuge","Anaphe"],
    ["race","Aegina"],
  ].map(([id,name],i)=>({id,name,row:i+1}));
  const panels=[
    {id:"depart",label:"I · Guests",unit:"step"},
    {id:"wait",label:"I · Storm",unit:"day"},
    {id:"test",label:"I–II · Pilots",unit:"step"},
    {id:"task",label:"III · Field",unit:"step"},
    {id:"return",label:"IV · Flight",unit:"step"},
    {id:"back",label:"IV · Home",unit:"step"},
  ];
  const samples=[];
  function stop(panel,stationId,id,label,kind,position,note,more={}) {
    const {unit,label:clock}=panels[panel];
    const {row,name:place}=stations.find(s=>s.id===stationId);
    samples.push({id,stationId,row,place,order:samples.length+1,travelerId:"ship",clock,panelId:panels[panel].id,
      unit,kind,label,position,evidence:"primary",...cited(id,note),...more});
  }
  stop(0,"home","launch","Out","departure",1,"The Argo leaves Pagasae at dawn with Tiphys at the helm.",{visit:1});
  stop(0,"isle","lemnos","By oar","arrival",2);
  stop(0,"isle","cover","Stay here","requested-dwell",3,"Hypsipyle invites Jason to settle on Lemnos. The narrator disputes her account of the men’s departure. She gives no length of stay.");
  stop(0,"doliones","welcome","1 · Gifts","arrival",4,"Cyzicus welcomes the crew with wine and sheep.",{visit:1});
  stop(0,"doliones","mistake","2 · Death","arrival",5,"After sailing away, they land again that night without recognising the shore. Jason kills Cyzicus.",{visit:2});
  stop(1,"doliones","storm","12 days","dwell",0,"Storms hold the crew here for twelve days and nights after the death of Cyzicus. The count begins with the storms.",{end:12,visit:2});
  stop(2,"search","loss","Two left","departure",1,"A breeze before dawn pulls the crew away from Cius. Only at first light do they realise that Heracles and Polyphemus are still looking for Hylas.",{locator:"Book I ¶113–122"});
  stop(2,"shore","advice","Try a dove","stop",2,"After the fight with Amycus the crew reaches Phineus’s shore. Here they hear his test. If the dove flies through the Cyanean Rocks, the crew should row. If it dies, turn back.",{locator:"Book II ¶1–13, 24"});
  stop(2,"gate","cross","Two cuts","elapsed",3,"The dove loses the ends of its tail feathers. The crew rows after it and Athena helps the ship through. The rocks shear the tip off the stern ornament.");
  stop(2,"dawn","apollo","A vow","stop",4,"The crew honours Apollo with a sacrifice, then swears an oath of mutual help. A west wind takes the ship away on the third morning.",{locator:"Book II ¶47–51"});
  stop(2,"lycus","replace","Ancaeus","departure",5,"The crew buries Idmon and Tiphys. The Ancaeus born by the Imbrasus takes the helm. They leave on the twelfth day.",{locator:"Book II ¶55–62"});
  stop(2,"rescue","cousins","A rescue","arrival",6,"Shields and noise protect the men against birds. On the island they find four shipwrecked brothers. One of them guides the Argo to the Phasis.",{locator:"Book II ¶70–80, 86–91"});
  stop(2,"river","mooring","At anchor","arrival",7,"The ship anchors in a backwater. The crew waits for daylight.");
  stop(3,"river","terms","Council","stop",1,"Jason has taken a delegation ashore. Back aboard, he tells the crew what Aeetes demands. Argus proposes seeking Medea’s aid.",{locator:"Book III ¶21–23, 36–38, 42–53"});
  stop(3,"river","pledge","The drug","stop",2,"Jason comes back from Hecate’s precinct and shows the men the drug. The king sends them the dragon’s teeth. That night Jason slips away to make an offering.",{locator:"Book III ¶81–82, 92–94"});
  stop(3,"plough","trial","Bulls","arrival",3,"They row over to the field and tie up. Jason yokes the bulls, ploughs and sows. He comes back to the ship to drink before he attacks the armed crop.");
  stop(4,"river","covered","Fleece aboard","departure",1,"After Jason’s trial in Book III the fleece still hangs on the oak. The crew sees it only when Jason returns with Medea at dawn.",{locator:"Book III ¶95–99 · IV ¶7–16",refs:[0,4,5]});
  stop(4,"halys-mouth","map","A map","stop",2,"At the Halys, Argus recalls ancestral writings that show the way through the Ister.");
  stop(4,"ister","enter","A sign","arrival",3,"A gleam in the sky confirms the proposal and the ship sails to the Ister.");
  stop(4,"sisters","brother","Ambush","stop",4,"The Colchians have left the sacred islands clear. After Jason kills Apsyrtus and Medea signals with a torch, the crew attacks the other ship and escapes by the unguarded passage.",{locator:"Book IV ¶23–24, 30–35"});
  stop(4,"first-river","eridanus","River in","elapsed",5,"After the murder of Apsyrtus the voice of the ship demands purification. The heroes sail into Eridanus.",{locator:"Book IV ¶32, 39–40"});
  stop(4,"second-river","rhodanus","Junction","elapsed",6,"They enter Rhodanus from Eridanus, against the direction in which the poet says the water flows. The junction belongs to the poem (Dickinson, IV.629).");
  stop(4,"aunt","circe","Cleansing","stop",7,"The crew stays behind when Jason and Medea follow Circe. After the cleansing she sends them away. Thetis tells Peleus that the ship should sail at dawn.",{locator:"Book IV ¶42–46, 52–54"});
  stop(4,"thetis","nereids","Thetis","elapsed",8,"After the Sirens draw Butes overboard, Thetis takes the rudder at the rocks. Her sisters pass the ship above the waves. A spring day measures their labour in a simile.",{locator:"Book IV ¶55–56"});
  stop(4,"island","wedding","A wedding","stop",9,"Arete’s herald gets to Jason in time. By the morning judgment Medea is married. They leave Drepane on the seventh day.",{locator:"Book IV ¶65–69"});
  stop(4,"sand","drift","9 days adrift","arrival",10,"The north wind drives the Argo for nine days and nights before it grounds in the Syrtis.",{mode:"drift",days:9});
  stop(4,"lake","carry","12 days on foot","arrival",11,"The crew carries the ship across the desert to the lake for twelve days and nights. These are days of travel.",{mode:"portage",days:12});
  stop(5,"lake","exit","Afloat","departure",1,"Triton guides the Argo out. The crew can return to the sea.",{mode:"sail"});
  stop(5,"watch","talos","Talos","arrival",2,"Thirst adds to the crew’s distress. They back out of reach of Talos’s stones. They can land after his fall and draw water before the next departure.");
  stop(5,"refuge","light","A gleam","arrival",3,"The light of Apollo’s bow shows them an island where they can anchor in the dark.");
  stop(5,"race","water","Water","stop",4,"After the story of Calliste, the next landing is at Aegina. Here the crew races to fetch water.",{locator:"Book IV ¶103–108"});
  stop(5,"home","end","Home","arrival",5,"The last run up the inside of Euboea brings the crew back to the beach of Pagasae.",{visit:2});
  const notes={
    search:"I ¶112–118. The snapped oar sends Heracles into the woods. Hylas goes separately to Pegae for water. The wind returns before the missing men do.",
    shore:"II ¶19–24, 30, 37. While the sons of Boreas pursue the Harpies the seer can eat at last. Euphemus makes sure to bring a dove aboard before the crew releases the hawsers.",
    gate:"II ¶39–41. The rocks close twice. After the second passage the stones take root and the danger to later sailors ends.",
    dawn:"II ¶47–50. Orpheus proposes naming the island for Apollo at dawn. The oath the sailors swear to each other follows this first act of thanks.",
    lycus:"II ¶51–57. Lycus welcomes the victors over Amycus. A boar and an illness take two men on this friendly shore. They sail on the twelfth day (¶62). The illness has no separate count.",
    rescue:"II ¶73–80, 86–91. Phrixus’s sons had been heading for an inheritance in Orchomenus. Instead Argus helps a different ship reach the river he left.",
    plough:"III ¶95–99. Aeetes watches from the riverbank. The teeth are in the ground before the pause for water. The armed men have yet to fight.",
    "halys-mouth":"IV ¶19–21. Medea asks for a landing to honour Hecate. The crew remembers that Phineus foresaw a different way home. The stop becomes a consultation about rivers.",
    ister:"IV ¶22–23. Apsyrtus gains time by taking the lower mouth of the river. His ships arrive first and occupy the islands blocking the way to sea.",
    sisters:"IV ¶23–32. The crew first lands on the island without the sanctuary. The brother and sister meet separately on sacred ground.",
    "first-river":"IV ¶35–40. After a first call at Electra, the Hylleans help the ship onward. A storm drives it back to Electra before the speaking beam names Circe.",
    "second-river":"IV ¶41. A wrong turn in the lakes nearly takes the Argo into Ocean. Hera calls from a height, and the crew finds a way back to sea by the middle outlet.",
    aunt:"IV ¶42–46. Circe has been washing away a nightmare. She purifies the suppliants before hearing the story in which Medea leaves out the killing.",
    thetis:"IV ¶47–56. Hera sends Iris to arrange a pause in Hephaestus’s work and a west wind for the crew. The helpers leave when the ship reaches the cattle of the sun.",
    island:"IV ¶57–69. The king’s private words reach the harbour in time to change the couple’s plans. They had intended to wait until they reached Jason’s house.",
    sand:"IV ¶70–80. Ancaeus offers the helm to anyone who can find a channel. Peleus interprets the guardians’ riddle and proposes following the prints of a horse on foot.",
    watch:"IV ¶97–101. From Carpathus the crew crosses to Crete. It takes Medea’s intervention from the deck and an accidental graze on a rock to bring down Talos.",
    refuge:"IV ¶102–103. Laughing at the improvised libations, Arete’s handmaids begin a custom. Only after leaving the island does Euphemus recall his dream.",
    race:"IV ¶107–109. The clod creates Calliste between calls. The crew needs water on Aegina and a steady breeze makes departure urgent. There is one final stretch of quiet sailing.",
    home:"I ¶68–69 · IV ¶109. The same beach holds the first departure and the final arrival. The return takes only a few lines.",
    isle:"I ¶71–72, 94–100. The queen’s offer to settle is open-ended. The crew enjoys the feasts until Heracles presses for departure.",
    doliones:"I ¶105–111. The storm bar begins after the second landing and the lament. It leaves out the earlier welcome and the mourning for Cyzicus.",
    river:"II ¶88–91 · III ¶21, 93–96 · IV ¶7–16. The Phasis row groups several places along the river, from the sheltered inlet to the landing near the grove.",
    lake:"IV ¶81–97. The portage ends with the ship in the water. Between arrival and departure lie a search for water, two deaths and a day of rowing without finding an exit.",
  };
  for (const st of stations) {
    assert.ok(notes[st.id] && samples.some(s=>s.stationId===st.id));
    st.note=notes[st.id];
  }
  const name="Who keeps the Argo ashore?";
  return {name,
    note:"The line comes back twice, first to the shore where Cyzicus offered hospitality, then to the beach where the voyage began. Hypsipyle asks Jason to stay. Storms make him stay. In Libya even twelve days on land can count as travel.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Argonautica · the Argo",edition:"R. C. Seaton · Gutenberg 830",
      subtitle:"An invitation, a storm, a portage",
      spec:{title:name,work:title,ordinate:"stop-sequence",stations,panels,samples,
        travelers:[{id:"ship",name:"The Argo",note:"Follow the same ship under two pilots and, in Libya, on the shoulders of the crew."}],
        colophon:"Only the storms at Cyzicus have a bar. The last panel starts when Triton helps the crew leave the lake.",
        notes:["The storm count starts after the fatal return (I ¶108–109).","Nine days adrift and twelve days on foot are travel (IV ¶70, 81)."]}},
    books:book("Selected calls, in reading order. The field in Book III is across from the city. The chart follows the vessel while the embassy and the visit to Hecate take place ashore. The storm bar isolates one delay. Other pauses, including the two days by the tomb of Dolops in I ¶70, lie outside its count. Lines show sequence across intervening scenes. The junction of Eridanus and Rhodanus belongs to the poem. The final ascent to Pagasae closes the route.")};
}
publish({id:companion+"-itinerary",...itinerary()});
