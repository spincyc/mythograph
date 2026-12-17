// node tools/generators/os-sertoes.js [data/os-sertoes[-VIEW]]
// Three readings of Euclides da Cunha. The sketches below take their directions
// from the Portuguese chapters. Neither town in volume-locations fixes a street.
const path = require("node:path");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const { group, place, shape, line, ring, box, ribbon, arrow, smooth, rough, times, dice, arch, roof } = require("../kit/shapes");
const { person } = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const { renderThumbSVG, plateLimit } = require("../build");
const { compile } = require("../data");

const companion = "os-sertoes", title = "Os Sertões";
const shared = { companion, title, author: "Euclides da Cunha", category: "Classical & mythic" };
const [earth, people, , , road, walk, end] = require("../../data/plates/sacred.json")[companion].sources.map(s => s[1]);
const criticism = "https://revistarelaciones.colmich.edu.mx/index.php/relaciones/article/view/925/2100";
const paper = "#f8e6bd", clay = "#b15c38", ochre = "#d99d55", earthRed = "#833323";
const slate = "#30414a", water = "#367482", blue = "#225672", red = "#a12617";

function write(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, ...sheet } = make();
  const { spec } = writeSheet(dir, { id, ...shared, ...sheet });
  // The kit checks physical points. Keep their shared names in the editable map.
  if (anchors) {
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  assert(size < plateLimit(world), id);
  console.log(id, size, "bytes");
}

// A Terra II, Do alto da Favella. The wrinkles disappear into low bands
// behind the roofs. An observer on the south ridge looks north.
function panorama() {
  const ridge = (heights, bottom, kind, tint) => {
    const edge = smooth(heights.map((y, i) => [44 + 435 * i / (heights.length - 1), y]), 13);
    return shape([...edge, [479, bottom], [44, bottom]], kind, tint, "horizontal");
  };
  const rnd = dice(1902);
  const tiles = times(4, j => times(9 + j, i => {
    const x = 135 - 9*j + i * 24 + rnd(-5, 5), y = 245 + j*11 + rnd(-3, 3);
    return shape([[x-13, y], [x-5, y-7], [x+11, y-6], [x+15, y+2]], "roof", i % 3 ? clay : ochre);
  }));
  const course = smooth([[46, 234], [76, 277], [210, 305], [382, 304], [443, 270], [423, 237], [477, 224]], 8);
  const ledge = [[44, 320], [88, 310], [126, 337], [167, 343], [210, 385], [274, 411], [370, 429], [479, 433]];
  return group(
    ridge([181, 165, 171, 153, 170, 146, 174, 155, 162, 152, 187], 438, "interior", "#cfbe97"),
    ridge([208, 188, 204, 214, 200, 185, 198, 195, 213], 438, "masonry", "#c79b6a"),
    ridge([242, 230, 233, 221, 226, 234, 228], 438, "interior", "#ebcd91"),
    tiles, shape(ribbon(course, 9, 4), "water", water),
    ridge([350, 342, 357, 329, 321, 332, 310], 438, "foundation", "#bc8957"),
    shape([...rough(ledge, { closed: false, amp: 4 }), [479, 439], [44, 439]], "roof", "#754733", "diagonal"),
    person(146, 341, { scale: 2.15, pose: "stand", dress: "coat", tint: slate }),
  );
}

// Two opposed fronts in an imagined elevation of the square. The distinctive
// pair of towers in O templo must never migrate to the glimpse in Últimos Dias.
function chapel(x, newer) {
  const w = newer ? 116 : 91, h = newer ? 81 : 48;
  const tower = x => group(
    shape(box(x-11, -134, 22, 134), "masonry", paper, "brick"),
    arch(x-5, -123, 10, 26, { tint: slate, style: "pointed" }),
    roof(x-11, -134, 22, 24, { tint: clay, style: "gable" }),
  );
  return place(group(
    shape(box(-w, -h, w, h), "masonry", "#dbb37a", "brick"),
    shape(box(-29, -h, 29, h), "interior", paper),
    roof(-w, -h, w, 19, { tint: clay, style: "hip" }),
    arch(newer ? -24 : -21, -30, 10, 30, { tint: slate, style: "round" }),
    newer && [tower(-36), tower(-3)],
    !newer && [line([[-16, -65], [-16, -85]], 2.5), line([[-24,-78], [-8,-78]], 2.5)],
  ), x, 788, { flip: newer });
}

function square() {
  const bank = smooth([[45,826], [101,842], [226,850], [340,833], [416,822], [474,832]], 14);
  return group(
    line([[44,485], [479,485]], 1.4),
    shape([[44,788], [479,788], ...bank.slice().reverse()], "masonry", "#eac488", "diagonal"),
    shape(ribbon(bank, 12, 8), "water", water, "wave"),
    chapel(167, false), chapel(342, true),
    person(285, 788, { pose: "walk", scale: 1.4 }),
    person(307, 788, { pose: "stand", scale: 1.4 }),
  );
}

// Clay roofs in plan on the return path. Broken outlines mark the rubble
// encountered before the street. The number of houses carries no meaning.
function roofs() {
  const rnd = dice(28);
  function tile(x, y, w, h, angle, broken = false) {
    const r = rnd(0.4, 0.64) * h;
    const edge = [[0, 0], [w, 0], [w, h], [0, h]];
    const gap = [[w*.72, h], [w*.56, h*.63], [w*.4, h*.73], [w*.27, h*.42], [w*.16, h]];
    const walls = broken ? [...edge.slice(0, 3), ...gap, edge[3]] : edge;
    return place(group(
      shape(walls, "masonry", broken ? "#cca374" : "#dbb27a", "diagonal"),
      shape([[0,0], [w,0], [w-6,r], [6,r]], "roof", broken ? "#ab8f6e" : "#b5754e"),
      broken && times(3, i => line([[w*(i+1)/4, 2], [w*(i+1)/4 - 7, h*(0.8+i*0.08)]], 1.1)),
      line([[0,h], [6,r], [w-6,r], [w,h]], 0.85, "wall", 1.8),
    ), x, y, { turn: angle });
  }
  const sides = [575, 665, 759, 995, 1089, 1192, 1285];
  return group(
    sides.flatMap(x => {
      let y = x < 665 ? 317 : 300;
      if (x >= 995) y = 553;
      return times(x < 995 ? 6 : 3, () => {
        const h = rnd(42, 66), a = rnd(-8, 8);
        const clear = x < 995 && y < 477 && y+h > 468 ? Math.max(18, 466 - y) : h;
        const part = tile(x + rnd(-5, 6), y, rnd(64, 79), clear, a);
        y += h + rnd(10, 19);
        return part;
      });
    }),
    // A pair of continuous rooflines flanks the path under the houses.
    times(5, i => tile(994 + i*70, 365 + rnd(-2, 2), 69, 60, 0)),
    times(4, i => tile(993 + i*69, 293, 66, 66, rnd(-4,4))),
    times(3, i => tile(966 + i*90, 111 + rnd(-12, 4), 77, 48, rnd(-11,9), true)),
    times(3, i => tile(1017 + i*96, 226, 68, 43, rnd(-9,9), true)),
  );
}

function fragment(x, y) {
  const broken = [[-63, 0], [-65, -55], [-49, -47], [-40, -76], [-25, -71], [-8, -93],
    [5, -90], [10, -57], [26, -66], [33, -39], [51, -44], [59, -29], [62, 0]];
  return place(group(
    shape(rough(broken, { amp: 3, levels: 1, closed: false }), "masonry", "#bb8a58", "brick"),
    shape([[-25,0],[-25,-58],[-11,-76],[0,-54],[0,0]], "interior", paper),
    arch(-18, -39, 12, 39, { tint: slate, style: "round" }),
    times(7, i => shape(box((i-3)*23, i%2*7-4, 18, 6), "roof", clay)),
  ), x, y);
}

// Chapter links from Euclidesite's Portuguese edition (Bernucci, 2001).
// Keep pinned revisions for the original drawings, walk and retreat.
const base = "https://euclidesite.com.br/obras-de-euclides-da-cunha/os-sertoes/";
const edition = {
  terrain: ["A Terra I", "a-terra-i"], height: ["A Terra II", earth],
  drought: ["A Terra IV", "a-terra-iv"], cattle: ["O Homem III", "o-homem-iii"],
  pilgrim: ["O Homem IV", "o-homem-iv"], town: ["O Homem V", people],
  uaua: ["A Luta II", "a-luta-ii"], reaction: ["A Luta III", "a-luta-iii"],
  valley: ["Travessia do Cambaio II", "a-luta-travessia-do-cambaio-ii"],
  rocks: ["Travessia do Cambaio III", "a-luta-travessia-do-cambaio-iii"],
  cipó: ["Travessia do Cambaio IV", "a-luta-travessia-do-cambaio-iv"],
  retreat: ["Travessia do Cambaio V", "a-luta-travessia-do-cambaio-v"],
  litany: ["Travessia do Cambaio VI", "a-luta-travessia-do-cambaio-vi"],
  review: ["Expedição Moreira César II", "a-luta-expedicao-moreira-cesar-ii"],
  charge: ["Expedição Moreira César III", "a-luta-expedicao-moreira-cesar-iii"],
  attack: ["Expedição Moreira César IV", "a-luta-expedicao-moreira-cesar-iv"],
  prayers: ["Expedição Moreira César V", "a-luta-expedicao-moreira-cesar-v"],
  arms: ["Expedição Moreira César VI", "a-luta-expedicao-moreira-cesar-vi"],
  papers: ["Quarta Expedição I", "a-luta-quarta-expedicao-i"],
  first: ["Quarta Expedição II", "a-luta-quarta-expedicao-ii"],
  second: ["Quarta Expedição III", "a-luta-quarta-expedicao-iii"],
  hunger: ["Quarta Expedição IV", "a-luta-quarta-expedicao-iv"],
  july: ["Quarta Expedição V", "a-luta-quarta-expedicao-v"],
  wounded: ["Quarta Expedição VI", road],
  supplies: ["Quarta Expedição VIII", "a-luta-quarta-expedicao-viii"],
  child: ["Nova Fase da Luta I", "a-luta-nova-fase-da-luta-i"],
  siege: ["Nova Fase da Luta III", "a-luta-nova-fase-da-luta-iii"],
  prisoners: ["Últimos Dias I", "a-luta-ultimos-dias-i"],
  wells: ["Últimos Dias III", "a-luta-ultimos-dias-iii"],
  street: ["Últimos Dias IV", walk], assault: ["Últimos Dias V", "a-luta-ultimos-dias-v"],
  end: ["Últimos Dias VI", end], coda: ["Últimos Dias VII", "a-luta-ultimos-dias-vii"],
};
function source(key) {
  const part = edition[key][1];
  return part.startsWith("https:") ? part : base + part + "/";
}
const unique = items => [...new Set(items)];

// The road panel orders places along each account. The river and the
// enclosing heights are sketched independently of the street compass.
function approaches() {
  const green = "#366143", purple = "#73517e", amber = "#9d5c1f";
  const points = {
    "Juazeiro": [60,120,12,-5], "Lagoa do Boi": [110,151,12,4], "Caraibinhas": [94,186,12,4],
    "Mari": [134,220,11,4], "Mocambo": [119,250,-10,3], "Rancharia": [166,276,-10,5],
    "Uauá": [212,253,0,-13], "The floodplain": [296,203,-8,-7], "The pickets": [266,236,12,3],
    "Canudos": [397,247,0,-14], "Favela": [392,339,-12,6],
    "Monte Santo": [303,742,0,25], "Cariacá": [199,685,-10,5], "Acaru": [143,642,-10,3],
    "Laje de Dentro": [186,599,4,24], "Ipueiras": [148,556,-10,3], "Penedo": [182,506,11,5],
    "Mulungu": [161,456,-10,4], "Rancho das Pedras": [184,418,-10,3],
    "Cambaio": [224,355,-10,4], "Tabuleirinhos": [315,310,0,-10],
    "Bendegó de Baixo": [270,445,12,5], "Cumbe": [543,714,8,14], "Cajazeiras": [619,651,11,4],
    "Serra Branca · east": [615,577,10,5], "Rosário": [501,489,10,10],
    "Rancho do Vigário": [522,455,22,4], "Angico": [475,428,-10,3], "Pitombas": [501,399,10,3],
    "Umburanas": [448,369,11,-3], "Rio Pequeno": [364,696,-12,-4],
    "Caldeirão Grande": [415,661,11,4], "Gitirana": [378,615,-12,3], "Juá": [402,574,-10,5],
    "Aracati": [447,550,11,3], "Juetê": [445,515,-10,2],
    "Aracaju": [699,106,-11,3], "Jeremoabo": [674,154,-12,-1],
    "Passagem": [635,194,13,5], "Canabrava": [596,173,1,-14],
    "Brejinho": [552,197,-12,0], "Mauari": [583,229,10,3],
    "Canché": [594,264,10,3], "Estrada Velha": [550,284,10,10],
    "Serra Vermelha": [496,249,0,-12], "Cocorobó": [489,285,12,5],
    "Macambira": [453,302,10,22], "Plateau": [426,286,-4,6],
    "Quirinquinquá": [249,792,11,4], "Cansanção": [197,814,-10,-7],
    "Serra Branca": [154,846,10,4], "Jacurici": [98,867,-10,-3], "Queimadas": [59,904,12,3],
    "Bom Conselho": [692,897,-13,6], "Monte Santo road": [626,826,10,4], "Massete": [526,798,-13,1],
  };
  const hubs = ["Juazeiro", "Uauá", "Canudos", "Cambaio", "Monte Santo", "Queimadas", "Jeremoabo", "Favela", "Juá", "Rosário", "Cocorobó"];
  const anchors = {}, settlements = {};
  for (const [name, [x, y, dx, dy]] of Object.entries(points)) {
    anchors[name] = [x,y];
    settlements[name] = { at: anchors[name], major: hubs.includes(name), offset: [dx,dy] };
  }
  const sources = [walk, earth, people], routes = [], passages = [], roads = [], strokes = [];
  const cite = key => {
    const url = source(key);
    if (!sources.includes(url)) sources.push(url);
    return sources.indexOf(url);
  };
  // Reuse bends when a later traveller actually takes the same road.
  // A sentence marks a gap, including the unnamed mountains after Massete.
  const network = new Map();
  // A chapter sometimes skips names given on an earlier journey. Reuse
  // the intervening track without counting the missing names as visits.
  const retrace = (...through) => ({ through });
  function follow(from, through, to) {
    const chain = [from, ...through, to];
    const via = [];
    for (let i = 1; i < chain.length; i++) {
      const a = chain[i-1], b = chain[i];
      const path = network.get(a + "/" + b) || network.get(b + "/" + a);
      assert(path && path.via, a + " to " + b);
      via.push(...(path.from === a ? path.via : [...path.via].reverse()));
      if (i < chain.length - 1) via.push(anchors[b]);
    }
    return via;
  }
  function journey(prefix, name, time, tint, note, entries) {
    const visits = entries.map(([id, place, label, key, section, note, bend], i) => {
      if (i) {
        const from = entries[i - 1][1], to = place, pair = from + "/" + to, reverse = to + "/" + from;
        if (!network.has(pair) && !network.has(reverse)) {
          assert(bend !== undefined, pair);
          const via = typeof bend === "string" ? null : bend.through ? follow(from, bend.through, to)
            : Array.isArray(bend[0]) ? bend : [bend];
          const passage = { from, to, ...(via ? { via } : { break: bend }) };
          network.set(pair, passage);
          passages.push(passage);
          if (via && !bend.through && prefix !== "return") {
            const trail = [anchors[from], ...via, anchors[to]];
            roads.push({ name: from + " – " + to, kind: "track", points: trail });
            strokes.push(shape(ribbon(trail, 3.2), "roof", tint));
          }
        }
      }
      return { id: prefix + "/" + id, place, label, locator: edition[key][0] + " · " + section, note, refs: [cite(key)] };
    });
    routes.push({ name, time, tint, note, stops: visits.map(v => v.place), visits, refs: unique(visits.flatMap(v => v.refs)) });
  }
  const north = "Em caminho para Monte Santo";
  journey("ground", "The traveller", "A Terra · entering the sertão", green,
    "Da Cunha invites an imaginary traveller to look north. The same landmarks recur in reverse when the wounded make for the railway.", [
    ["rail", "Queimadas", "A gentle start", "terrain", north + " · partida de Queimadas",
      "The first stretch to the northeast is remarkably easy. Sand covers a level road, with horizontal sheets of stone just breaking the surface."],
    ["banks", "Jacurici", "Water under trees", "terrain", north + " · barrancas",
      "Beyond the bends of the Itapicuru the narrator picks out little woods on the rocky banks of the Jacurici. Their greenery gives a poor idea of the road ahead.", [81,888]],
    ["green", "Cansanção", "An island of green", "terrain", north + " · areais",
      "Past the little dams the sandy rises repeat so insistently that even a fast traveller seems to stand still. Fertile soil at Cansanção breaks the repetition.", [[124,851],[154,846],[176,829]]],
    ["granite", "Quirinquinquá", "A change of level", "terrain", north + " · expansão granítica",
      "The site stands on a high exposure of granite. Look north from it and valleys and peaks replace the flat horizon.", [227,810]],
    ["wall", "Monte Santo", "The wall and the view", "height", "Golpe de vista do alto de Monte Santo · abertura",
      "From the ridge the observer reads the country as if it were a relief map. The ranges run north, with the intermittent headwaters of the Bendegó between them.", [269,763]],
  ]);
  const migration = "Hégira para o sertão";
  journey("flight", "Conselheiro and his followers", "1893", purple,
    "After the clash at Massete the writer follows the party north through unnamed ranges. The gap leaves those days open.", [
    ["square", "Bom Conselho", "The tax notices", "pilgrim", migration + " · dia de feira",
      "At market time Conselheiro orders the boards bearing municipal notices burned in the square. His sermon turns openly against the new laws."],
    ["road", "Monte Santo road", "Out of the town", "pilgrim", migration + " · estrada de Monte Santo",
      "The party leaves on the road towards Monte Santo. Its name gives a direction of travel. The passage does not take the followers into that town.", [681,843]],
    ["police", "Massete", "The pursuit fails", "pilgrim", migration + " · entre Tucano e Cumbe",
      "Police catch up between Tucano and Cumbe near the Ovó hills. They attack, break and flee. The party resumes its march, avoiding population centres.", [589,819]],
    ["ranch", "Canudos", "The ranch by the river", "town", "Canudos, antecedentes · chegada em 1893",
      "At the old cattle ranch beside the Vaza-Barris an earlier church still stands. The roofless house on a spur of Favela recalls the ranch’s former owners.",
      "The text leaves several days in the hills without naming a road."],
  ]);
  const first = "Causas próximas da luta", desert = first + " · lagoa do Boi e pousos";
  journey("pires", "Pires Ferreira", "First expedition · November 1896", earthRed,
    "A train brings the detachment to Juazeiro. The march ends in Uauá. Four days of forced marches take the survivors back, with no return stages specified.", [
    ["train", "Juazeiro", "The end of the line", "uaua", first + " · 7 e 12 de novembro",
      "The men arrive by rail on the seventh and wait for supplies. When they leave at dusk on the twelfth they still lack essentials for the crossing."],
    ["pool", "Lagoa do Boi", "Remnants of water", "uaua", desert,
      "After the first bivouac two leagues out, a forty-kilometre stretch of empty road leads to a hollow with a little water left in it.", [80,142]],
    ["car", "Caraibinhas", "The next shelter", "uaua", desert + " · Caraibinhas",
      "This is the first named stage after the pool. The narrator groups several isolated farms and halts together. He gives no overnight schedule.", [95,169]],
    ["mari", "Mari", "Through the dry country", "uaua", desert + " · Mari",
      "Mari follows Caraibinhas on a road where some stops already stand deserted. The passage leaves open which farms still have people in them.", [120,198]],
    ["mocambo", "Mocambo", "Flocks heading north", "uaua", desert + " · Mocambo",
      "In this stretch of the march households have driven their goats north. Da Cunha leaves two explanations open, fear of drought and fear of the news.", [132,240]],
    ["ranch", "Rancharia", "The last name before Uauá", "uaua", desert + " · Rancharia",
      "The list ends here but admits other unnamed halts. The detachment reaches the market town exhausted.", [153,256]],
    ["market", "Uauá", "Two streets and a square", "uaua", first + " · dia 19 e saídas dos quatro caminhos",
      "On the nineteenth the soldiers halt in the square. Sentries guard four roads, yet nearly the whole population gets out in small groups the following evening.", [185,274]],
  ]);
  journey("banner", "The standard of the Divino", "21 November 1896", purple,
    "Follow the procession into Uauá and the withdrawal of the banner towards Canudos. Its disappearance into the scrub ends the view.", [
    ["plain", "The floodplain", "A chorus before dawn", "uaua", "Primeiro combate · extremo da várzea",
      "The soldiers hear a procession approaching. A large wooden cross and the standard of the Holy Spirit lead people carrying images, palms and weapons."],
    ["guard", "The pickets", "The sentries fall back", "uaua", "Primeiro combate · linha de sentinelas",
      "The narrator thinks the crowd came almost up to the line before waking the guards. The sentries fire and run towards the square.", [288,221]],
    ["square", "Uauá", "Circling the houses", "uaua", "Primeiro combate · voltas ao largo",
      "After the first clash, people rally around the torn standard and circle through the streets. Their opponents make no pursuit.", [237,240]],
    ["return", "Canudos", "The banner goes home", "uaua", "Primeiro combate · bandeira sagrada",
      "Da Cunha names the destination as he loses sight of the flag at the edge of the caatinga. The intervening road and arrival remain off the page.",
      "The banner vanishes into the scrub on the way back to Canudos."],
  ]);
  const c = "Em marcha para Canudos";
  journey("febronio", "Febrônio’s column", "Second expedition · January 1897", amber,
    "The shortest road costs the column its speed. Each obstacle to the artillery takes another bite out of the food supply.", [
    ["base", "Monte Santo", "A short road on paper", "valley", c + " · partida",
      "On 12 January the expedition sets off along the Cambaio road. It has the shortest distance to cover of the alternatives Da Cunha describes."],
    ["river", "Cariacá", "The easy valley", "valley", c + " · vale do Cariacá",
      "A belt of fertile ground follows the valley under woodland so dense it resembles forest. The initial ease of the road proves misleading.", [[278,724],[237,719]]],
    ["ascent", "Acaru", "Three climbs", "valley", c + " · sopé da serra",
      "Paths turn stony at the foot of the range. The road swings east into a succession of three steep climbs.", [164,674]],
    ["divide", "Laje de Dentro", "Clearing the track", "valley", c + " · dois dias",
      "The guns take two days to reach the high site. Men ahead of them clear obstructions and cut detours to avoid the worst gradients.", [159,612]],
    ["camp", "Ipueiras", "A hollow camp", "valley", c + " · bacia do Bendegó",
      "Beyond the watershed the column camps deep among the rocks. Da Cunha imagines the fire it might have drawn from above. Nobody attacks here.", [171,571]],
    ["half", "Penedo", "Halfway north", "valley", c + " · antemanhã",
      "Before daylight they move north out of the hollow. At about the halfway point tracks divide and plunge into gullies without shelter from the sun.", [170,534]],
    ["oxen", "Mulungu", "The last two oxen", "valley", c + " · amanhecer de 17",
      "Suspected scouts keep the soldiers sleeping under arms. By the seventeenth the last two oxen have to feed more than five hundred men.", [161,482]],
    ["guide", "Rancho das Pedras", "Jesuíno stays", "valley", c + " · Domingos Jesuíno",
      "Many pack animals disappear, and the commissary goes away. The guide Domingos Jesuíno leads the column on to camp roughly two leagues from Canudos.", [178,439]],
    ["pass", "Cambaio", "A passage between walls", "rocks", "O Cambaio · estrada e primeiro recontro",
      "The column files into a cleft. Sunlight on broken slabs looks like the movement of weapons. Binoculars reveal nobody until the defenders open fire.", [[209,400],[205,378]]],
    ["water", "Tabuleirinhos", "Water from Cipó", "cipó", "Nos Tabuleirinhos · lagoa do Cipó",
      "The troops halt near the settlement and drink from the small, dirty pool. During the night defenders close around the sleeping camp.", [[251,327],[286,334]]],
  ]);
  journey("pursuit", "Withdrawal under Pajeú’s pursuit", "Second expedition · after the second fight", earthRed,
    "The retreat takes the column back into the same cleft. Pajeú’s men run along the heights beside it.", [
    ["gun", "Tabuleirinhos", "A shell jams", "cipó", "Segundo combate · Krupp",
      "To release a stuck shell the soldiers fire towards Canudos. The encircling men attack before the column can start its last advance."],
    ["rocks", "Cambaio", "Stones down the slopes", "retreat", "Retirada · gargantas",
      "Pajeú sends men along the flanks. From above they lever loose boulders while the troops below take such shelter as the angle of the road affords."],
    ["level", "Bendegó de Baixo", "A level defence", "retreat", "Retirada · três horas de marcha",
      "After three hours the road levels out on a little plateau. The last attack on the guns fails at nightfall. A flock of goats runs into the hungry camp.", [[249,373],[260,411]]],
    ["silence", "Monte Santo", "A silent reception", "retreat", "Retirada · população",
      "The men set out again early. Even those carrying their companions limp on wounded feet. The people of Monte Santo watch them enter in silence.", [[273,497],[253,545],[277,616],[278,673]]],
  ]);
  journey("cesar", "Moreira César’s march", "Third expedition · February and March 1897", purple,
    "A review becomes a forced march. The March account names Angico on both sides of the Pitombas encounter. The map leaves its disputed place in this sequence open.", [
    ["review", "Monte Santo", "The review turns into departure", "review", "Partida de Monte Santo · revista",
      "Marching orders had set departure for the twenty-second. At the previous evening’s inspection the colonel suddenly puts the men on the road."],
    ["ahead", "Cumbe", "A divided column", "review", "Primeiros erros · vanguarda",
      "The advance guard takes three days to get here. The commander has been detained at a nearby farm after a seizure, and the rest of the force falls behind.", [[354,728],[435,732],[480,711]]],
    ["night", "Cajazeiras", "A start before daylight", "review", "Primeiros erros · antemanhã de 26",
      "The men reach the site on the twenty-fifth. Before dawn next morning they set out north again. Sandy flats make this road look easier than it is.", [[563,682],[608,675]]],
    ["thirst", "Serra Branca · east", "The missing water", "review", "Nova estrada · chegada à Serra Branca",
      "After eight hours the men find only a little water. Their lifting jack cannot drive a pump tube. This Serra Branca lies on the way out of Cumbe. The road to the railway has a namesake.", [605,611]],
    ["storm", "Rosário", "The false alarm", "review", "Nova estrada · chuva de 1º de março",
      "An alarm during a shower sends the commander galloping towards the supposed enemy. What he meets is a supply train from a friendly farmer.", [[583,542],[554,532],[544,505]]],
    ["bend", "Pitombas", "The bow of the stream", "charge", "Pitombas e O primeiro encontro",
      "The track cuts across the arc of a stream. Shots come from the side. The attackers escape under cover of the banks, leaving the soldiers little to fire at.", [[536,477],[539,421]]],
    ["guns", "Umburanas", "Two shots", "charge", "Dois cartões de visita ao Conselheiro",
      "After a headlong advance in which the soldiers shed equipment, the guns halt on the height. Jesuíno points out the direction and the commander orders two shots.", [465,394]],
    ["sight", "Favela", "The roofs appear", "charge", "Um olhar sobre Canudos",
      "Canudos appears below, caught in the river bend. From above the men can take in at once the narrow streets that will break up their formation.", [431,349]],
    ["houses", "Canudos", "Battalions disappear indoors", "attack", "Conflitos parciais · casas marginais",
      "Some attackers cross the river and set fire to the first houses. Pursuit leads them deeper between the walls. A unit entering the lanes splits into isolated men.", [[364,310],[360,288]]],
  ]);
  const march = "A marcha", file = "Alteração da formatura";
  journey("oscar", "Artur Oscar’s first column", "Fourth expedition · June 1897", blue,
    "The guns, advance guard and baggage occupy different stretches at the same hour. The stages follow the column as a whole.", [
    ["departure", "Monte Santo", "The heavy gun", "first", march + " · dia 17",
      "The artillery leaves on 17 June. Twenty yokes of oxen struggle to haul the heavy gun through mud and over makeshift crossings."],
    ["lag", "Rio Pequeno", "A league behind", "first", march + " · dez quilômetros",
      "When the light pieces reach the stream ten kilometres out, the heavy one already trails them by a league.", [343,729]],
    ["delay", "Caldeirão Grande", "Three days for three leagues", "first", march + " · tarde de 19",
      "Only on the nineteenth does the slow gun catch up here. That gives the artillery a chance to put the brigade back together.", [395,685]],
    ["engineers", "Gitirana", "Waiting for a track", "first", file + " · engenheiros",
      "The commander has gone on with a small escort. The artillery has to wait while the engineers clear a way through the scrub.", [408,632]],
    ["meeting", "Juá", "The column closes up", "first", file + " · noite de 22",
      "The front reaches Juá quickly. By evening the brigades join it. The convoy alone remains somewhere on the road behind.", [387,588]],
    ["repair", "Aracati", "Two departures", "first", file + " · manhã de 23",
      "The generals head here in the morning. The artillery cannot start until midday because the road still needs repairs.", [426,571]],
    ["rain", "Juetê", "A night apart", "first", "Incidentes · pernoite de Oscar",
      "Oscar and his staff spend the night here while Barbosa heads for Rosário. Elsewhere on the road the big gun sticks in the cut through the scrub.", [435,532]],
    ["bank", "Rosário", "The banks have to be cut", "first", "Incidentes · rio Rosário",
      "The commander reaches the farm before dawn. For the guns to cross, men have to slope the banks of the river.", [473,510]],
    ["pass", "Rancho do Vigário", "On either side of a ridge", "first", "No Rosário · boqueirão",
      "The advance guard reaches the halt beyond the gorge while the heavy gun is still climbing on the other side. Rain descends on the scattered troops.", [515,477]],
    ["bridges", "Angico", "A flank attack", "first", "Passagem nas Pitombas · antes do Angico",
      "After crossing the stream on two small bridges, the column comes under fire before reaching Angico at noon. Pajeú has brought the pickets together.", [506,433]],
    ["memory", "Pitombas", "What March left behind", "first", "Passagem nas Pitombas · Recordações cruéis",
      "The marchers recognize the ground of the previous expedition’s first encounter. Strips of uniform still hang from branches and the dead remain beside the track.", [478,411]],
    ["trapped", "Favela", "A hollow at the summit", "first", "O alto da Favela · chegada pelo sul",
      "The crest turns out to be a hollow among nearby heights. Anyone reaching it from the south must go farther before Canudos comes into view.", retrace("Umburanas")],
  ]);
  const eastern = "Coluna Savaget", scouts = "Carlos Teles · roteiro pelo Vaza-Barris";
  journey("savaget", "Savaget’s second column", "Fourth expedition · June 1897", clay,
    "Savaget follows the river from the east. Instead of meeting the first column in Canudos he turns aside to relieve it on Favela.", [
    ["port", "Aracaju", "Separate brigades", "second", eastern + " · partida",
      "The brigades leave the coast separately and come through Sergipe. Da Cunha gives a total of seventy leagues for the march, without listing the early stages."],
    ["union", "Jeremoabo", "The brigades unite", "second", eastern + " · dias 8 e 16",
      "The column reorganizes on 8 June. It leaves as a single body on the sixteenth, with two light guns.",
      "The account gives no common route through Sergipe for the separate brigades."],
    ["passage", "Passagem", "Following the river", "second", scouts + " · Passagem",
      "Passagem begins the list of small sites along the river. The narrator gives a pace of two leagues per day for this stretch without dating every stop.", [659,182]],
    ["cane", "Canabrava", "The reconnaissance", "second", scouts + " · Canabrava",
      "Twenty men have already explored ahead of this march. Their report lets the column pass such intermediate sites as Canabrava without expecting immediate attack.", [612,190]],
    ["brejo", "Brejinho", "An open road", "second", scouts + " · Brejinho",
      "Brejinho comes between Canabrava and Mauari in the scouts’ cleared stretch. The place list follows the bank without recording individual crossings.", [566,178]],
    ["mauari", "Mauari", "The middle reach", "second", scouts + " · Mauari",
      "Mauari stands midway in the seven names Da Cunha gives between the assembled brigades and contact. The itinerary here measures progress by small holdings.", [557,218]],
    ["canche", "Canché", "Still short of the hills", "second", scouts + " · Canché",
      "The column passes Canché before turning up in the account at Estrada Velha. The anticipated obstruction lies farther on, where the ground begins to rise.", [593,242]],
    ["old", "Estrada Velha", "Last approach", "second", scouts + " · Estrada Velha",
      "One more named site, Serra Vermelha, separates Estrada Velha from the fighting. Beyond it the riverbed will become the only way through the gorge.", [577,282]],
    ["ridge", "Serra Vermelha", "A warning confirmed", "second", scouts + " · 25 de junho",
      "The scouts put the limit of the safe road here. On the twenty-fifth the column arrives expecting to fight.", [[524,277],[521,260]]],
    ["gorge", "Cocorobó", "A road in the riverbed", "second", "Cocorobó · Diante das trincheiras",
      "The river forks among steep hills. The soldiers stop short of the defences. Three hours of firing bring them no closer to the narrow passage.", [483,267]],
    ["mouth", "Macambira", "One day for a few kilometres", "second", "Macambira · dia 26",
      "Continuous fighting consumes the next day in a short advance to the confluence. Huts on the heights now give the first signs of the settlement.", [470,285]],
    ["guns", "Plateau", "Two kilometres out", "second", "Bombardeio · pequeno platô",
      "On the twenty-eighth the column opens fire from a small plateau. A detachment goes ahead to explore the left flank as far as Favela.", [435,299]],
    ["relief", "Favela", "Two messengers", "second", "Emissário inesperado",
      "The first request for help seems incredible. A second messenger confirms it and Savaget brings the entire column to Favela around eleven.", [416,315]],
  ]);
  const out = "Pelas estradas · Os feridos", junction = "Os mais ditosos", rail = "Eram mais dezesseis léguas";
  journey("return", "The sick and wounded", "Fourth expedition · after the July attack", green,
    "Along the Rosário road the groups break up. The more fortunate reach Juá in four days. A single duration cannot describe everyone’s journey.", [
    ["start", "Favela", "Leaving in batches", "wounded", out + " · saída",
      "Some go in hammocks or ride. Most walk. The hot hours force a halt, but the men who can move quickly soon outdistance their companions."],
    ["convoy", "Umburanas", "The ruined house", "wounded", out + " · cercanias de Umburanas",
      "The wreck of a house recalls the attack on the ammunition convoy. Farther on, bones beside the road recall the earlier retreat."],
    ["rag", "Rancho do Vigário", "Branches in uniform", "wounded", out + " · galhos dos angicos",
      "Near the ranch, scraps of blue and white coats and red trousers hang among the bare branches. From a distance the dead growth seems to flower.", retrace("Pitombas", "Angico")],
    ["fork", "Juá", "The fork in three roads", "wounded", junction + " · trifurcação",
      "The tracks to Calumbi, Rosário and Monte Santo meet at a mud house under tall trees. Some travellers, four days out, begin to think themselves safe.", retrace("Rosário", "Juetê", "Aracati")],
    ["farm", "Caldeirão Grande", "A more living green", "wounded", junction + " · mais um dia",
      "One more day brings these walkers to the farm on a height. For a few hours the greener little hills relieve the procession of scorched plains.", retrace("Gitirana")],
    ["town", "Monte Santo", "A promise of shelter", "wounded", "Ao outro dia · velho tamarineiro",
      "A white chapel looks inviting from a distance. Close up the town stands nearly empty. The walkers sleep outdoors by the market, competing for a tree’s shade.", retrace("Rio Pequeno")],
    ["cacti", "Quirinquinquá", "Two houses on stone", "wounded", rail + " · mandacarus",
      "They leave early and separately. Here a granite outcrop carries two dwellings among tall cacti, a landmark the opening landscape chapter approaches from the opposite direction."],
    ["dust", "Cansanção", "A ring of pools", "wounded", rail + " · ipueiras",
      "The narrator now picks out a dozen houses surrounded by pools. The marchers depend on such stops for water throughout the crossing."],
    ["shade", "Serra Branca", "Under the palms", "wounded", rail + " · ouricurizeiros",
      "The shade of flowering palms gives this stop the air of a festive drovers’ camp. The journey from Monte Santo to the trains will take six or eight days.", [176,829]],
    ["pool", "Jacurici", "Water of doubtful quality", "wounded", rail + " · lagoas",
      "Jacurici closes the named sequence. The account goes on to mention other pools where the water looks green and suspect.", [124,851]],
    ["train", "Queimadas", "The last scramble", "wounded", "Incêndios · chegada aos trens",
      "The exhausted men arrive in scattered groups and crowd the trains. Da Cunha has also followed the damage some of them inflicted on the homes they passed."],
  ]);
  // The river bends round Canudos. Cambaio lies west, Cocorobó east,
  // Caipã north and Calumbi south in the panorama of A Terra II.
  const rivers = [
    smooth([[115,319],[149,328],[193,309],[222,287],[295,266],[340,280],[352,248],[367,227],
      [386,267],[417,271],[439,249],[453,271],[453,302],[486,305],[511,274],[542,294],[597,283],
      [614,261],[591,205],[615,209],[666,194],[683,171],[724,178]], 9),
    smooth([[513,347],[481,342],[460,322],[453,302]], 7),
    smooth([[57,614],[113,604],[146,635],[184,651],[199,685],[246,698],[266,727]], 9),
    smooth([[41,808],[81,829],[98,867],[123,891],[141,923]], 9),
  ];
  const ridges = [
    [[264,164],[304,149],[337,152],[375,146],[413,151],[454,154]],
    [[169,348],[195,329],[216,320],[231,322]],
    [[416,200],[435,187],[462,196],[480,207]],
    [[290,418],[318,408],[354,415],[395,411]],
    [[63,600],[95,585],[111,577],[139,586]],
    [[202,746],[226,746],[256,724],[273,703]],
  ];
  const titles = {
    "The roads to Canudos": [372,58,0,29,"chamber"],
    "Four expeditions · 1896–97": [370,90,0,17,"warning"],
    "Caipã": [376,115,0,15,"range"], "Calumbi": [342,389,0,14,"range"],
    "Vaza-Barris": [676,285,-14,16,"river"],
    "I · Uauá": [230,135,0,17,"warning"],
    "II · Cambaio": [113,366,0,16,"warning"],
    "III · Cumbe": [619,533,0,16,"warning"],
    "IV · Rosário": [351,481,0,16,"warning"],
    "IV · Jeremoabo": [563,122,0,16,"warning"],
    "To the railway": [116,751,0,17,"warning"],
    "1893 · The flight north": [573,764,0,17,"warning"],
    "Order of stops · distances vary": [368,904,0,16,"chamber"],
  };
  return { anchors, settlements, titles, land: { rivers, ridges, roads }, sources, routes, passages, strokes };
}

function street() {
  const lane = "The lanes", street = "Rua do Monte Alegre", turn = "The last barricade", houses = "Joined roofs";
  const x = 918, y = 489;
  const anchors = { [lane]: [1310,195], [street]: [x,266], [turn]: [x,y], [houses]: [1257,y] };
  const visits = [
    ["lanes", lane, "Doorways spill over", "The visitors pick their way through ruins. Soldiers have emptied the houses into the lanes. Among the objects lie broken dishes, cradles and little cedar chests."],
    ["street", street, "A straight street", "A left turn brings them onto a street running north to south. Downhill, at the square, they can make out a ruined piece of a church."],
    ["turn", turn, "Where the party turns", "The party stops at a barricade and turns left through the houses. Only the eye reaches the church. The passage leaves open which of the two it is."],
    ["roofs", houses, "Back under one roof", "The return takes the party through houses whose inner walls have come down. Their adjoining clay roofs make a long, dim passage."],
  ].map(([id, place, label, note], i) => ({ id: "walk/" + id, place, label, note,
    locator: "Últimos Dias IV · " + ["Passeio dentro de Canudos", "Rua do Monte Alegre", "Descia-se por ela", "Volvia-se dali"][i], refs: [0] }));
  const via = [[[1216,183], [1160,202], [1080,184], [968,196], [x,196]], [[x,365]], [[1033,y], [1160,y]]];
  const stops = visits.map(v => v.place);
  const passages = stops.slice(1).map((to, i) => ({ from: stops[i], to, directed: true, via: via[i] }));
  const path = [anchors[lane], ...passages.flatMap(p => [...p.via, anchors[p.to]])];
  const scene = group(
    roofs(),
    shape(box(x-54, 169, 108, 610), "interior", "#f6dfb4"),
    // Only the sightline continues past the barricade.
    [-1, 1].map(side => shape(box(x + side*50 - 2, y+21, 4, 214), "masonry", ochre)),
    shape(box(x-69, y+19, 138, 14), "roof", slate, "cross"),
    times(10, i => line([[x-60+13*i, y+15], [x-60+13*i, y+38]], 2)),
    times(11, i => shape(ring(x,y+47+i*19,5.2,5.2,12), "roof", blue)),
    fragment(x, 843),
    shape(ribbon(path, 14), "roof", red),
    shape(arrow([[x,350], [x,414]], { tail: 13, neck: 13, head: 36, length: 24 }), "roof", red),
    shape(arrow([[1092,y], [1164,y]], { tail: 13, neck: 13, head: 36, length: 24 }), "roof", red),
    shape(arrow([[1132,196], [1078,184]], { tail: 11, neck: 11, head: 30, length: 17 }), "roof", red),
    stops.map(name => group(shape(ring(...anchors[name], name === turn ? 23 : 12), "roof", red),
      shape(ring(...anchors[name], name === turn ? 14 : 6), "interior", paper))),
    // Key at the foot of the plan.
    shape(box(578,853,74,11), "roof", red),
    times(5, i => shape(ring(1112+i*17,859,5,5,12), "roof", blue)),
  );
  const label = (x, y, size = 18, kind = "chamber") => [x, y, 0, size, kind];
  const settlements = Object.fromEntries(Object.entries(anchors).map(([name, at], i) => [name, {
    at, major: true, kind: "illustrated", offset: [[0,-66], [-76,2], [-81,5], [0,43]][i],
  }]));
  const a = approaches();
  const sx = n => +(n * .69 + 401).toFixed(1), sy = n => +(n * .635 + 332).toFixed(1);
  const move = ([x,y]) => [sx(x),sy(y)];
  for (const [name, xy] of Object.entries(anchors)) {
    const at = move(xy), pin = settlements[name];
    a.anchors[name] = at;
    a.settlements[name] = { ...pin, at, offset: pin.offset.map(v => Math.round(v * .69)) };
  }
  const rescale = p => ({
    structures: p.structures.map(t => ({ ...t, points: t.points.map(move) })),
    lines: p.lines.map(t => ({ ...t, points: t.points.map(move), weight: t.weight * .69 })),
  });
  return {
    anchors: a.anchors, name: "Short of the square", sources: a.sources,
    note: "How far into Canudos can the eye travel after the walkers stop? On the left the Roman numerals mark the four expeditions. The roads show the order of reported stops. The heights around Canudos and the river bends follow A Terra II. In the street plan only the dots reach the church fragment. O Homem V puts two churches across a low square. Últimos Dias IV leaves the one in sight unnamed. Each sketch has its own scale. The compass belongs to the street alone.",
    geography: { chart: "land", survey: true, climate: "none", allEstimated: true, panels: { x: [748] },
      compass: [sx(646),sy(164)] },
    scene: group(a.strokes,
      place(panorama(), 747, 10, { scale: .62 }),
      place(square(), 1065, -228, { scale: .62 }),
      line([[1066,34],[1066,310]],1.2), line([[768,328],[1360,328]],1.5),
      rescale(scene)),
    land: a.land,
    places: {
      settlements: a.settlements, titles: {
        ...a.titles,
        "From Favella": label(908, 59, 22),
        "Distance smooths the hills": label(908, 88, 14, "warning"),
        "Canudos": label(910, 142, 16),
        "A Terra II": label(908, 305, 14),
        "The low square": label(1227, 56, 22),
        "O Homem V · O templo": label(1227, 85, 14),
        "Old church": label(1138, 181, 14),
        "New church": label(1311, 132, 14),
        "Vaza-Barris · bank": label(1230, 310, 15, "river"),
        "28 September": label(sx(933), sy(69), 25),
        "Últimos Dias IV": label(sx(1232),sy(70),16),
        "Downhill": label(sx(749), sy(768), 16, "warning"),
        "Church fragment": label(sx(1150), sy(808), 16),
        "They turn left": label(sx(1130), sy(463), 16, "warning"),
        "On foot": label(sx(730),sy(865),16),
        "In sight": label(sx(1268),sy(865),16),
        "Canudos · schematic views": label(sx(942),sy(917),15),
      }, regions: { "Approach roads": [18,18,728,920], "From Favella": [754,18,310,305], "The square": [1070,18,310,305], "The walk": [754,334,625,601] },
    }, passages: [...passages.map(p => ({ ...p, via: p.via.map(move) })), ...a.passages],
    books: [{ title, sources: a.sources,
      limits: "The colours distinguish branches. On a shared track the later journeys can be followed in the reader. The bends, relief and spacing are sketches. No track joins Massete to Canudos or follows the flag home once the account loses sight of it. On the street plan downhill is south and the walkers’ left is east. Buildings and barriers are schematic. The plan stops at the joined roofs. The itinerary continues through open yards to a second view of the churches. Favella and Favela name one hill.",
      routes: [{ name: "The visitors", time: "28 September", stops, major: true, tint: red,
        note: "Últimos Dias IV · The commanders and their staffs turn off Rua do Monte Alegre before the square.", refs: [0], visits }, ...a.routes] }],
  };
}

write("", street);

// The opening of O cadáver do Conselheiro actually turns the page back to
// dawn. Keep the return in readingOrder even if story and text are compared.
function timeline() {
  const sources = [walk, end, criticism], events = [];
  const tracks = [
    ["supply", "Supplies", "Food, water and guns", "#985111"],
    ["ground", "On the ground", "How far they get", earthRed],
    ["combat", "The fighting", "The four campaigns", "#ac3522"],
    ["voice", "The account", "What can be told", "#366143"],
    ["people", "People", "Lives under siege", "#70517c"],
    ["sight", "The eye", "What comes into view", blue],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const ranges = [
    ["home", 0, 9.5, 10], ["march", 9.5, 19.5, 11], ["siege", 19.5, 30.5, 14],
    ["walk", 30.5, 36.5, 8], ["end", 36.5, 45.5, 10],
  ];
  function mark(id, t, track, name, date, key, section, note, kind = "milestone") {
    const [segment] = ranges.find(([,lo,hi]) => t > lo && t <= hi);
    const url = source(key);
    if (!sources.includes(url)) sources.push(url);
    events.push({ id, t, track, name, date: date || undefined, segment, kind, readingOrder: events.length + 1,
      major: kind !== "milestone" || key === "end" || key === "street" && t < 35,
      locator: edition[key][0] + " · " + section, note,
      refs: id === "count" ? [sources.indexOf(url), sources.indexOf(criticism)] : [sources.indexOf(url)], books: [title] });
  }
  // The opening sequences describe recurring seasons and journeys. They
  // have no calendar year. Only the subsequent biography uses dated years.

  mark("sand", 1, "ground", "From Queimadas", null, "terrain", "Em caminho para Monte Santo · Jacurici",
    "Coming northeast from Queimadas a traveller passes woods on the banks of the Jacurici. On the dry, nearly level road beyond, the same low rises keep appearing. Motion becomes hard to perceive.");
  mark("range", 1.5, "sight", "Monte Santo", null, "height", "Golpe de vista · quinze léguas",
    "From Monte Santo the observer can distinguish ranges running north and the way several join near the sources of the Bendegó. The view resembles a raised map that can be read at a glance.", "discovery");
  mark("ellipse", 2.6, "sight", "Favella", null, "height", "Do alto da Favella · elipse e Vaza-Barris",
    "At the next vantage point, on Favella, distance smooths the same rough country into rolling plain. The river stands out where lesser streams vanish. Roofs fill a hollow inside one of its bends.");
  mark("storm", 2, "ground", "March thunder", null, "drought", "A tormenta · tarde de março",
    "Black clouds rise like mountains. Lightning, then isolated heavy drops and finally a downpour change what a traveller can expect to encounter on the return. The account gives no year for this evening.");
  mark("bloom", 3.8, "sight", "Rain", null, "drought", "Ressurreição da flora · volta da travessia",
    "Coming back, the traveller sees flowers underfoot and trees in leaf beside the streams. The water holes are full. Two descriptions of one country could pass for accounts of wholly different places.", "revelation");

  mark("salt", 1, "voice", "Six salt stones", "12–13 Dec.", "cattle", "A seca · Santa Luzia",
    "A herder lays out six pieces of salt overnight. Each stands for one of the next six months. He reads the moisture on them in the morning as a sign of which months might bring rain.");
  mark("jose", 2, "people", "St Joseph’s day", "19 March", "cattle", "A seca · dia de São José",
    "The herder reserves judgement for three months. On St Joseph’s day he reads the coming season in a single day of weather. In this version of the cycle a blazing sun exhausts his hopes.");
  mark("fodder", 2, "supply", "A last feed", null, "cattle", "Insulamento no deserto · macambiras",
    "When the pasture gives out he burns off the spines of the macambiras. Thin cattle run to feed as the smoke lifts. This brief remedy does nothing to replenish the water.");
  mark("return", 3, "people", "Away and back", null, "cattle", "Insulamento no deserto · retirantes",
    "The herder watches families pass his door day after day before joining a group himself. He goes towards the coast or distant ranges. Months later he comes back singing. This migration follows a drought.");

  mark("itabaiana", 4, "ground", "Itabaiana", "1874", "pilgrim", "Peregrinações e martírios · passagem a Sergipe",
    "The biography brings Antônio Conselheiro out of the backlands of Pernambuco and into Itabaiana in Sergipe. The year fixes one appearance in a period for which even the narrator’s informants have few dates.");
  mark("release", 4, "people", "A release", null, "pilgrim", "Lendas · interrogatório e regresso do Ceará",
    "After his arrest in Itapicuru, Conselheiro goes under guard to Bahia and then to Ceará. The charge falls away. Followers waiting in Bahia reportedly give his return the force of a miracle.");
  mark("builders", 4, "supply", "Work as penance", null, "pilgrim", "Tentativas de reação legal · templos e cemitérios",
    "A sermon can end in a work assignment. Carpenters and masons give labour, wealthier residents supply materials and others carry stone to mend churches and burial grounds. Once the task ends, the preacher moves on.");
  mark("circular", 5, "voice", "The circular", "1882", "pilgrim", "Tentativas de reação legal · arcebispo da Bahia",
    "The archbishop orders parish priests to stop the itinerant preaching. Da Cunha sets the circular against a different calculation at parish level, where gatherings also generate baptisms, festivals and offerings.", "divergence");
  mark("bonfire", 6, "voice", "Tax boards burn", "1893", "pilgrim", "Hégira para o sertão · Bom Conselho",
    "Local notices announcing taxes stand in for a printed press. At Bom Conselho the preacher orders the boards burned before the assembled market crowd and speaks against the laws of the Republic.");
  mark("massete", 6, "combat", "Massete", "1893", "pilgrim", "Hégira para o sertão · polícia",
    "A police detachment overtakes the followers between Tucano and Cumbe and attacks. The detachment scatters. Those it had pursued turn away from populated places and continue north through the hills.", "battle");
  mark("ranch", 7, "people", "An old ranch", "1893", "town", "Canudos, antecedentes · antiga fazenda",
    "Conselheiro comes to a declining cattle ranch on the Vaza-Barris. A church is already there and the old proprietor’s house on a spur of Favela has lost its roof. The new settlement grows around the older one.");
  mark("families", 7, "ground", "Families converge", "From 1893", "town", "Crescimento vertiginoso · grupos de fiéis",
    "An observer describes families selling livestock and houses cheaply before setting out. The narrator names origins including Uauá and Monte Santo. Parties with trunks, furniture and portable shrines meet on the road.");
  mark("churches", 7, "sight", "Facing churches", null, "town", "O templo · as duas torres",
    "At the other end of the square thick walls rise opposite the old church. The narrator attributes the plan to Conselheiro. The high towers that alter the building’s appearance come later.", "discovery");
  mark("labour", 7, "supply", "Before dawn", null, "town", "O templo · trabalho dos moradores",
    "Before daybreak people divide between growing food, herding goats, provisioning the town and watching the approaches. Among the builders the narrator singles out the contributions of older people, women and children.");
  mark("beatinho", 8, "people", "Beatinho", null, "town", "As rezas · O beija das imagens",
    "After the bell calls the congregation into the square, the attendant Antônio Beatinho holds a crucifix to his chest, kisses it and passes it on. In the last days he will again stand at the head of a procession.");
  mark("mission", 9, "ground", "A friar descends", "May 1895", "town", "Uma missão abortada · chegada da comitiva",
    "Frei João Evangelista pauses on a spur of Favela before descending with two companions. They cross the river, reach the crowded square and pass the chapel on their way to the vicar’s house.");
  mark("guard", 9, "voice", "Guard", "May 1895", "town", "Uma missão abortada · resposta do Conselheiro",
    "In the friar’s account Conselheiro invokes the earlier police attack to explain the weapons around him. He refuses to disarm his followers but says the mission may continue. The argument turns to obedience to government.");
  mark("whistle", 9, "people", "Abade’s whistle", "20 May 1895", "town", "Uma missão abortada · sétimo dia",
    "On the seventh day João Abade’s whistle gathers the faithful in the square. The swelling protest ends the mission. The account still lists marriages, baptisms and confessions performed during the visit.");
  mark("lookback", 9, "sight", "From the crest", "May 1895", "town", "Maldição sobre a Jerusalém de taipa",
    "Leaving through the alleys, the Capuchin climbs the winding road on Favela and looks down again. He compares his sorrow with that of Christ before Jerusalem. The narrator gives the friar a curse as his parting word.");

  mark("timber", 10, "supply", "Missing timber", "October 1896", "uaua", "Causas próximas da luta · madeiras",
    "Timber bought in Juazeiro to finish the new church has not arrived when promised. Da Cunha suspects deliberate provocation. His account distinguishes the threatened seizure of the timber from the reports of an approaching force.", "divergence");
  mark("alarm", 10, "voice", "Leoni wires", "Oct. 1896", "uaua", "Causas próximas da luta · telegramas do juiz",
    "The first telegram from Judge Arlindo Leoni reports rumours. The government asks for observation of the roads. A second message puts the supposed attackers two days away, prompting dispatch of troops by express train.");
  mark("pires", 10, "ground", "Pires Ferreira", "7–19 Nov.", "uaua", "Juazeiro · partida e marcha para Uauá",
    "The lieutenant’s men wait in Juazeiro from the seventh to the twelfth. A long dry march takes them to Uauá on the nineteenth. The square at the end of the approach street becomes their camp.");
  mark("exodus", 11, "people", "Empty houses", "20 Nov.", "uaua", "Uauá · êxodo entre as guardas",
    "Conflicting information keeps the soldiers in place another day. At dusk residents leave in small groups through gaps between sentries. Families take sick people with them. The soldiers miss the warning.");
  mark("standard", 11, "sight", "Cross and flag", "21 Nov.", "uaua", "Primeiro combate · bandeira do Divino",
    "A chorus carries across the plain. The cross and standard advancing on the sleeping town look like the head of a penitential procession. Armed men are interspersed with worshippers carrying saints’ images and palms.", "discovery");
  mark("uaua", 11, "combat", "Uauá", "21 Nov.", "uaua", "Primeiro combate · linha de atiradores",
    "The pickets fall back into the square. The fight spills through the streets before the standard disappears towards Canudos. The soldiers bury their dead in the chapel and turn back towards Juazeiro.", "battle");
  mark("wire", 11, "voice", "News by wire", null, "uaua", "Primeiro combate · locomotivas e telégrafo",
    "The return takes four days of forced marching. In Juazeiro the sight of the battered detachment prompts a fresh exodus. The railway keeps locomotives under steam as the telegraph carries news inland and beyond.");

  mark("brito", 12, "ground", "Another force", "25 Nov.", "reaction", "Preparativos da reação · Febrônio de Brito",
    "A second force goes to Queimadas under Major Febrônio de Brito. Its departure is quick. The ensuing dispute over what kind of expedition the situation requires costs it time before the inland march.");
  mark("oxen", 13, "supply", "Two oxen", "12–17 Jan.", "valley", "Em marcha para Canudos · Mulungu",
    "The short road from Monte Santo climbs three steep slopes. Sappers have to prepare the ground for the guns. At Mulungu the last two oxen are killed for over five hundred men. Pack animals then disappear.");
  mark("cambaio", 13, "sight", "Rock or steel?", null, "rocks", "O Cambaio · binóculos e emboscada",
    "On split slabs of rock the sun glitters like weapons in motion. Binoculars disclose bare slopes. Only the first volley reveals the defenders spread out above the column as men lean into the guns to help the mules.", "revelation");
  mark("shell", 14, "combat", "A jammed shell", null, "cipó", "Segundo combate · disparo do Krupp",
    "The column has camped at Tabuleirinhos, drinking from the pool at Cipó. A shell jams. A shot towards Canudos to clear the barrel brings an immediate attack from men who encircled the camp in the night.", "battle");
  mark("scaffolding", 14, "people", "The ladder", null, "cipó", "A Legio Fulminata de João Abade · Novo milagre",
    "João Abade sets out with reinforcements. In Canudos the sound and reach of the fire send people hurrying for the scrub. Conselheiro climbs the new church scaffolding with a few others and has the ladder taken away.");
  mark("pursuit", 15, "combat", "Pajeú pursues", null, "retreat", "Retirada · gargantas e Bendegó de Baixo",
    "Pajeú’s men follow the retreating column from above, dislodging rocks into the pass. Level ground at Bendegó de Baixo gives the soldiers room to defend their guns. The people of Monte Santo receive the survivors in silence.");
  mark("litany", 15, "people", "The litters", null, "litany", "Procissão dos jiraus · fim da tarde",
    "The account goes back to the slopes. Residents search fissures and gullies all day for their dead. At sunset they carry the bodies towards Canudos on rough poles lashed with vines, keeping step with prayers.");

  mark("review", 16, "ground", "Evening review", "21 Feb.", "review", "Partida de Monte Santo · revista",
    "In Monte Santo the third expedition draws up for an inspection on the eve of departure. Moreira César unexpectedly orders the column onto the road. Within minutes the town sees the last of it.");
  mark("pump", 16, "supply", "The wrong tool", "26 Feb.", "review", "Nova estrada · bomba artesiana",
    "After eight hours without stopping the soldiers find only a little water. They have a lifting jack where a pile driver was needed to sink the pump tube. There is no remedy at hand. They start towards Rosário again.");
  mark("shots", 17, "sight", "Two shots", null, "charge", "Dois cartões de visita · Um olhar sobre Canudos",
    "The guide points out a direction before the town comes into view. The colonel sends two shells that way. From Favela the men finally see the river loop, the roofs and the two churches standing opposite each other.");
  mark("lanes", 17, "combat", "Into the lanes", null, "attack", "Conflitos parciais · No labirinto das vielas",
    "The river crossing looks easy at first. Soldiers burn houses at the edge and follow the occupants inside. At successive corners the platoons separate until isolated men find themselves fighting within individual homes.", "battle");
  mark("hit", 17, "people", "César hit", null, "attack", "Moreira César fora de combate",
    "The colonel tries to rally his troops and is struck twice. Command passes to Tamarindo, already struggling to save his own battalion on the opposite side of the river.");
  mark("litany-night", 18, "voice", "Voices below", null, "prayers", "Protesto de Moreira César · ladainhas",
    "Sentries start awake at a sound rising from the settlement. It turns out to be prayer, with women’s voices carrying up the slopes. Before daylight the men learn that their commander has died.");
  mark("guns", 18, "supply", "Four Krupps", null, "arms", "Salomão da Rocha · Um arsenal ao ar livre",
    "Salomão da Rocha dies at the guns as the retreat breaks up. The defenders collect weapons along the road and take the four Krupps into Canudos. Faster rifles replace old weapons in the front line.");
  mark("roque", 19, "voice", "Roque lives", null, "papers", "O cabo Roque",
    "A national hero takes shape in newspaper articles and odes. Corporal Roque is said to have fallen protecting the colonel’s body. Plans for honours run up against an awkward fact when he arrives alive at Queimadas.", "revelation");
  mark("mobilise", 19, "ground", "New battalions", null, "papers", "Levantamento em massa · luto nacional",
    "Meetings and official messages turn the defeat into evidence of a monarchist conspiracy. Volunteers join battalions bearing republican names, one of them Moreira César’s own. Da Cunha challenges the explanation galvanizing the response.");

  mark("drag", 20, "supply", "The heavy gun", "17–22 June", "first", "A marcha · Caldeirão Grande e Juá",
    "The fourth expedition advances from two directions. On the Monte Santo road twenty yokes of oxen need three days to move the heavy gun three leagues. At Juá the brigades finally reunite, still separated from the convoy.");
  mark("trapped", 22, "combat", "Cut off", "27 June", "first", "Uma divisão aprisionada",
    "The first column reaches Favela. Fire sweeps its exposed position while the ammunition convoy lies cut off behind. A mounted party cannot pass through the fire on the right to reach the second column.", "divergence");
  mark("scouts", 20, "ground", "By Jeremoabo", "8–16 June", "second", "Coluna Savaget · reunião das brigadas",
    "Da Cunha starts again in Sergipe. Savaget’s brigades reach Jeremoabo separately, regroup on the eighth and set out together on the sixteenth. A reconnaissance has already located the far end of the open road.");
  mark("gorge", 21, "sight", "Cocorobó", "25–26 June", "second", "Diante das trincheiras · Macambira",
    "The eastern force stares at the bare flanks of the river gorge. Hours of firing fail to disclose the defenders. Once a charge opens the way, it takes another day to reach the nearby confluence with the Macambira.", "battle");
  mark("sound", 22, "sight", "Distant guns", "27 June", "second", "Fuzilaria · acampamento da segunda coluna",
    "Halted within sight of the settlement, the second column hears artillery reverberating from Favela. For a moment the sound seems to confirm that the two approaches have kept their appointment.");
  mark("message", 23, "voice", "Two messengers", "28 June", "second", "Emissário inesperado",
    "A local man reports that the first column needs urgent help. Savaget’s men suspect a trick and hold him until an officer arrives to confirm the order. The second report changes the direction of the march.");
  mark("join", 23, "ground", "Relief at Favela", "28 June", "second", "Emissário inesperado · reunião das colunas",
    "Savaget abandons the idea of sending a single brigade with ammunition. He takes his whole force across to Favela. The columns meet on the height, well short of the planned meeting inside the settlement.", "convergence");
  mark("rations", 23, "supply", "Short rations", "29 June", "hunger", "Vitória singular · amanhecer de 29",
    "The first column cannot distribute a full ration. The second has more provisions but sharing leaves it with less than three days’ security. The combined force has become a much larger body to feed.");
  mark("convoy", 25, "supply", "Food arrives", "13–14 July", "july", "O assalto · preparativos",
    "A convoy reaches the top of Favela on the thirteenth. Next day the commanders meet in Savaget’s tent. A wound received at Cocorobó still keeps the general there as they plan an assault.");
  mark("july", 25, "combat", "July assault", "18 July", "july", "O recontro · Nova vitória desastrosa",
    "Columns move out before daylight towards the Jeremoabo road. Attacking brings troops up against the settlement without ending the battle. Artur Oscar asks for an auxiliary force of five thousand men.", "battle");
  mark("claims", 25, "voice", "Cables", "After 18 July", "july", "Triunfos pelo telégrafo · telegramas",
    "Telegrams promise the imminent capture of the town. In the capitals the story swings from triumph to fear of another defeat. Da Cunha gives the men heading back to the coast the standing of eyewitness documents.");
  mark("evacuation", 26, "ground", "Road to Juá", "From 27 July", "wounded", "Pelas estradas · Os mais ditosos",
    "The sick and wounded leave in groups that break apart along the Rosário road. Only the more fortunate reach the three-way junction at Juá in four days. At Caldeirão Grande the hills briefly turn green again.");
  mark("promise", 26, "sight", "A white chapel", null, "wounded", "Pelas estradas · Ao outro dia",
    "The distant white chapel at Monte Santo seems to welcome the wounded. In the nearly deserted town the walkers sleep in the market square under a tamarind. The hospital assembled in a dark house terrifies them.");
  mark("matadeira", 24, "people", "The gun raid", "1 July", "wounded", "Um lance épico · filho de Joaquim Macambira",
    "A story told later sends Macambira’s son and eleven companions up Favela at noon to disable the Whitworth. A blow rings out and rouses the camp. Da Cunha places the episode among the legends circulating about the war.");
  mark("pack", 27, "supply", "Pack trains", null, "supplies", "Colaboradores prosaicos demais · comboios",
    "A regular convoy service finally keeps contact with the fighting force. The minister’s requirements are prosaic, muleteers and pack animals. Da Cunha gives those making the journeys a share in the military result.");
  mark("gun", 27, "ground", "Down the hill", "23 August", "supplies", "Em Canudos · Whitworth 32",
    "The big Whitworth comes down from Favela. On the same day General Barbosa is wounded while inspecting the central battery. The artillery once stranded far behind the column has reached the immediate battlefront.");
  mark("child", 27, "people", "A child", null, "child", "Outra criança · duas carabinas",
    "Questioners treat a captive child’s answers as unusually trustworthy. Da Cunha doubts much of the information. What observers can see is the child comparing two weapons and deftly handling the mechanism of the one preferred.", "discovery");
  mark("gap", 28, "sight", "Northern exits", null, "siege", "Embaixada ao céu · Várzea da Ema",
    "The roads towards Várzea da Ema and Uauá still offer an opening to the north. Da Cunha thinks the population could get away through this gap. His imagined escape must be distinguished from the few departures he records.");
  mark("death", 28, "people", "Conselheiro dies", "22 September", "siege", "Embaixada ao céu · crucifixo de prata",
    "Da Cunha dates the death to the twenty-second. In the account of the discovery Beatinho finds Conselheiro holding a silver crucifix to his chest. The army will only establish an identity in writing after Canudos falls.", "death");
  mark("heaven", 28, "voice", "To heaven", null, "siege", "Embaixada ao céu · relato dos vencidos",
    "The narrator attributes a different explanation to survivors. Conselheiro has gone to appeal directly to God. Some residents leave while the northern tracks are still open, but the expected collapse never comes.");
  mark("closed", 29, "combat", "Casas Vermelhas", "24 Sept.", "siege", "Complemento do assédio · leito do rio",
    "While the guns on Favela draw attention elsewhere, troops come through the riverbed against the newer northern houses. The gap in the siege closes. Fighting now crosses the wall between one room and the next.", "convergence");
  mark("captives", 29, "voice", "Testimony", "24 September", "prisoners", "Os prisioneiros · informações das mulheres",
    "Women brought to the camp say food was already going almost entirely to combatants and Conselheiro had long been absent from view. Their account of thirst points to the immediate effect of closing the exits.");
  mark("executions", 29, "people", "Under escort", null, "prisoners", "Os prisioneiros · A degola",
    "A captive is led away with a rope around his neck. The narrator then describes the practice of taking prisoners to a concealed hollow, demanding a cheer for the Republic and cutting their throats.");
  mark("dig", 29, "supply", "Digging for water", null, "wells", "Cavando a própria sepultura · cacimbas",
    "Women, children, older people and the sick help deepen pits in search of water. The new defensive line cuts the remaining houses off from the river. Work once shared in building the church now goes into survival.");
  mark("water", 30, "sight", "Pools in moonlight", null, "wells", "Em torno das cacimbas",
    "The besiegers recognize the purpose of attacks to the south. At night the moon makes the pools easy to target. Occasionally a runner gets back over the bank into the ruins with a few litres of water.", "discovery");

  mark("quiet", 31, "voice", "It seems over", null, "street", "Passeio dentro de Canudos · 28 de setembro",
    "The guns salute the holiday. Nobody answers them. The narrator already calls this the end.");
  mark("gully", 31, "ground", "Down the gully", null, "street", "Passeio dentro de Canudos · A 28",
    "The commanders and their staffs follow the heights, turn left and descend a twisting gully to the first houses.");
  mark("ruins", 32, "sight", "Cedar chests", null, "street", "28 September · Passeio dentro de Canudos · A soldadesca",
    "The soldiers have thrown belongings into the lanes. The list runs from chests and cradles to torn prayer books and broken crucifixes.", "discovery");
  mark("sentry", 32, "voice", "A whispered warning", null, "street", "28 September · Passeio dentro de Canudos · uma sentinela",
    "A sentry says to be careful. He places the enemy just the other side of the palisade.", "revelation");
  mark("street", 32.4, "ground", "Monte Alegre", null, "street", "28 September · Passeio dentro de Canudos · Transcorridos quinhentos metros",
    "After the narrow lanes the party suddenly has a straight street all the way down to the square.");
  mark("glimpse", 33, "sight", "A broken wall", null, "street", "28 September · Passeio dentro de Canudos · Descia-se por ela",
    "A ruined part of a church is visible at the end of the street. The passage gives too little detail to say which church it is.", "discovery");
  mark("stop", 33.4, "ground", "The barricade", null, "street", "28 September · Passeio dentro de Canudos · Descia-se por ela",
    "The party can go no farther down the street. The residents still hold the ground ahead and to the right.", "divergence");
  mark("children", 34, "voice", "Children’s voices", null, "street", "28 September · Passeio dentro de Canudos · Ouvia-se",
    "What comes through the earthen walls is sound. Among the whispers and the scrape of furniture the visitors hear children laughing and crying.", "discovery");
  mark("turn", 34.5, "ground", "Left again", null, "street", "28 September · Passeio dentro de Canudos · Volvia-se dali",
    "They return through the houses. The interior walls have come down but the clay roofs run almost continuously overhead.");
  mark("daylight", 34.5, "sight", "Daylight", null, "street", "28 September · Passeio dentro de Canudos · daquela espécie de túnel",
    "For now the church slips out of view. Far down the tunnel of houses the party can barely make out the light of day.", "discovery");
  mark("kitchen", 35, "supply", "Kettles boil", null, "street", "28 September · Passeio dentro de Canudos · rações diárias",
    "Rations on the army side now run plentifully. Kettles boil for coffee and beef hangs from the rafters. One shot can drive the soldiers from their cooking pots to the parapet and set the whole line firing.");
  mark("anvil", 35.2, "people", "A steel anvil", null, "street", "28 September · Passeio dentro de Canudos · ferraria",
    "The description emerges into open yards and reaches a gully where two returns to camp are possible. By the longer way a ruined smithy still holds an exceptional anvil, a captured gun from Moreira César’s expedition.", "discovery");
  mark("ditches", 36, "sight", "Two façades", null, "street", "28 September · Passeio dentro de Canudos · linha negra e igreja velha",
    "From a ditch along the original siege line the square opens to the right. The narrator describes battered towers and then the burned shell of the old church. This second view supplies no name for the earlier fragment.");

  mark("plan", 37, "voice", "Orders at night", "30 September", "assault", "O assalto · reunião dos chefes",
    "The commanders agree on the attack to come next day. Under the plan, batteries will concentrate an hour of fire on the shrinking defended area before troops converge from three points on the new church.");
  mark("october", 37, "combat", "One battalion", "1 Oct.", "assault", "O canhoneio · 4º de Infantaria",
    "After the bombardment the Fourth Infantry crosses the river and comes into view, still in formation, at the entrance to the square. Fire breaks up its ranks. The other units stall or splinter among the houses.", "battle");
  mark("hospital", 37, "supply", "Uphill to care", "1 Oct.", "assault", "No hospital de sangue · andores e padiolas",
    "Spectators on the height estimate the army’s losses from a procession coming up the gully. Men arrive on litters and in hammocks. The wounded make visible what the onlookers could no longer see in the lanes.");
  mark("white", 38, "sight", "The flag", "2 Oct.", "assault", "Notas de um diário · bandeira branca",
    "The narrator switches to diary notes in the present tense. Something white moves above the remaining houses. Firing stops on the army side. In the silence two men emerge and are taken to the commander.", "discovery");
  mark("pledge", 38, "people", "Life promised", "2 Oct.", "assault", "Notas de um diário · garantia do general",
    "Beatinho says he has come to give himself up. The commander sends him back to invite the others to surrender with a guarantee of life. Beatinho fears the reception he will get among his own people.");
  mark("procession", 38, "ground", "People come out", "2 Oct.", "assault", "Notas de um diário · volta do Beatinho",
    "Beatinho returns at the head of roughly three hundred women and children and a few older men. The diary speculates about his motives. The group he brings out is plainly different from the fighters the commander expected.", "convergence");

  mark("silence", 39, "voice", "Days beyond telling", "Days 3 and 4", "end", "O fim · opening",
    "The narrator declares himself unable to tell what happened on the third and fourth. He immediately turns to what some soldiers saw.");
  mark("redoubt", 39, "sight", "By the new church", "Days 3 and 4", "end", "O fim · último reduto",
    "Soldiers glimpse the last defenders beside the new church. This later passage names a church. It cannot identify the fragment seen on 28 September.", "discovery");
  mark("fall", 40, "combat", "Canudos falls", "Day 5 · dusk", "end", "Canudos não se rendeu · ao entardecer",
    "Da Cunha places the deaths of the last defenders at dusk on the fifth. He insists that the settlement never surrendered.", "battle");
  mark("refusal", 40, "voice", "The last moments", "Day 5 · dusk", "end", "Canudos não se rendeu · Forremo-nos",
    "The narrator gives the number of defenders and then declines to describe their last moments.");
  mark("missing", 39, "people", "Where is Beatinho?", "Day 3", "end", "Canudos não se rendeu · prisioneiros da véspera",
    "The narrator interrupts his closing account to ask what happened to the able-bodied prisoners taken on the second. Among those no longer seen on the third is Beatinho, whom he credits with valuable testimony.", "discovery");
  mark("destruction", 43, "ground", "Demolition", "Day 6", "end", "Canudos não se rendeu · No dia 6",
    "Da Cunha separates the fall on the fifth from the completion of the destruction on the sixth, when the houses come down.");
  mark("count", 43, "voice", "The house count", "Day 6", "end", "Canudos não se rendeu · No dia 6 · Casas Mendoza, Canudos revisitado",
    "Da Cunha reports 5,200 houses. Casas Mendoza cites Nogueira on a notebook estimate of 2,000. Neither figure counts people.", "revelation");
  mark("dawn", 41, "ground", "A prisoner’s lead", "Day 6 · dawn", "end", "O cadáver do Conselheiro · Antes",
    "Having told of the destruction, the narrator returns to dawn on the sixth. A prisoner directs a commission to Conselheiro’s body.", "discovery");
  mark("photograph", 42, "sight", "The photograph", "Day 6", "end", "O cadáver do Conselheiro · Fotografaram-no",
    "The body is hard to recognize even for those who knew Conselheiro. A photograph follows the exhumation.");
  mark("identity", 42, "people", "Identity in writing", "Day 6", "end", "O cadáver do Conselheiro · lavrou-se uma ata",
    "An official written record follows the photograph. Its purpose is to convince the country that Conselheiro is dead.");
  mark("skull", 44, "ground", "To the coast", "Later", "end", "O cadáver do Conselheiro · Trouxeram depois",
    "After returning the body to the grave, the men remove the head. The narrative follows the skull towards the coast and the crowds celebrating there. It records a demand for scientific explanation without giving an examination result.");
  mark("nation", 45, "voice", "The nation", "Coda", "coda", "Duas linhas · Maudsley",
    "The last sentence shifts the question of criminality from an individual body to the conduct of nations. The narrator has just invited science to read a skull. He can name no equivalent examiner for a nation.", "revelation");
  const event = id => {
    const e = events.find(e => e.id === id);
    assert.ok(e, id);
    return e;
  };
  const links = [
    { curve: 0, from: "glimpse", to: "redoubt", kind: "foreshadow", label: "Which church?", certainty: "inferred",
      note: "Read the two glimpses together. Only the later account of the last redoubt places those defenders beside a named church.",
      locator: "Últimos Dias IV · Rua do Monte Alegre and VI · O fim", refs: [0,1], books: [title] },
    { curve: -36, from: "count", to: "dawn", kind: "retrograde", label: "Earlier that day",
      note: "The house count closes one section. The first word of the next, Antes, sends us back to dawn.",
      locator: "Últimos Dias VI · Canudos não se rendeu and O cadáver do Conselheiro", refs: [1], books: [title] },
  ];
  function connect(from, to, kind, label, curve, note) {
    const pair = [event(from), event(to)];
    links.push({ from, to, kind, label, curve, note, books: [title],
      locator: pair.map(e => e.locator).join(" / "), refs: unique(pair.flatMap(e => e.refs)) });
  }
  connect("guard", "massete", "retrograde", "Earlier attack", 24,
    "The mission brings the story back to the police action. In the friar’s account, Conselheiro cites it as his reason for keeping an armed guard.");
  connect("timber", "alarm", "causal", "The threat", 60,
    "Da Cunha links the threat to seize the missing timber to the alarm in Juazeiro. The text of the telegram reports a rumour, leaving the supposed approach unconfirmed.");
  connect("uaua", "brito", "causal", "A second force", -36,
    "The first march ends in retreat. The state and federal commands disagree over the scale of the response but another force sets off for Queimadas.");
  connect("trapped", "message", "causal", "An appeal", 24,
    "The mounted party cannot reach Savaget with a request for ammunition. Messages brought by a local man and an officer finally convince the second column that help is needed.");
  connect("message", "join", "convergence", "Orders change", 24,
    "Instead of pressing on towards Canudos, Savaget turns to the first column. The relief of Favela brings the two approaches together outside their intended objective.");
  connect("claims", "matadeira", "retrograde", "A July story", -12,
    "The travellers’ stories take the book from the aftermath of the July assault back to a reported raid on the first of that month. The episode reaches the reader among versions and legends.");
  const ticks = [[1,"Seasons"],[4,"1874"],[7,"1893"],[9,"1895"],[11,"Nov. ’96"],[14,"Jan. ’97"],[17,"March"],
    [21,"June"],[25,"July"],[27,"Aug."],[29,"Sept."],[32,"28 Sept."],[35,"Return"],[38,"2 Oct."],[40,"5 · dusk"],[42,"6 · record"],[45,"Coda"]]
    .map(([t,label]) => ({ t, label, major: true, segment: ranges.find(([,lo,hi]) => t > lo && t <= hi)[0] }));
  const chronology = {
    basis: "The opening scenes compare recurring accounts of drought and rain. The biography and four campaigns follow Da Cunha’s dates. The axis measures scenes. Passage order returns to Savaget’s departure after the other column has reached Favela.",
    uncertainty: "The seasons have no common year. One column may span several days. The text separates the fall on the fifth from destruction on the sixth. The photograph and record follow the discovery at dawn. Their time relative to demolition remains uncertain.",
    travel: "Try passage order. The two June advances separate, the attack on the Whitworth moves into the stories told after the retreat, and the count of houses comes before the discovery of the body.",
    refs: unique(["height","drought","cattle","first","second","wounded","siege","end"].map(k => sources.indexOf(source(k)))),
  };
  function path(name, time, note, names) {
    const stops = names.split(" ").map(event);
    return { name, time, note, refs: unique(stops.flatMap(e => e.refs)), stops: stops.map(e => e.name) };
  }
  const routes = [
    path("The narrator", "Últimos Dias IV and VI",
      "Follow the original walk and the closing account in passage order. After giving the house count the narrator returns to dawn. Carlos Alberto Casas Mendoza cites the alternative notebook estimate through Ataliba Nogueira.",
      "quiet gully ruins sentry street glimpse stop children turn daylight silence redoubt fall refusal destruction count dawn photograph identity"),
    path("Travellers and herders", "Two seasonal cycles",
      "An anonymous traveller goes out through dry country and returns after rain. The herder in O Homem waits for rain in vain, feeds cattle on scorched plants, then leaves and eventually comes home. The two examples have different outcomes.",
      "sand range ellipse storm bloom salt jose fodder return"),
    path("From preacher to host", "Itabaiana to the Capuchin mission",
      "Follow the itinerant preacher from scattered appearances and an arrest to a place where he receives visitors. His account of the police attack surfaces inside his visitor’s report. The two men disagree on what the armed gathering means.",
      "itabaiana release builders circular bonfire massete ranch families churches labour beatinho mission guard whistle lookback"),
    path("Uauá and the Cambaio", "First and second expeditions",
      "Compare the departures after the first two battles. At Uauá the detachment goes back to the trains and the news travels farther. At Cambaio the army marches out under attack while residents return for their dead.",
      "timber alarm pires exodus standard uaua wire brito oxen cambaio shell scaffolding pursuit litany"),
    path("The third expedition", "February and March 1897",
      "Watch the men leave on the eve of the advertised departure, then lose time over a water pump. Once the platoons scatter the story follows items left behind. One obituary dissolves when its subject walks into Queimadas.",
      "review pump shots lanes hit litany-night guns roque mobilise"),
    path("The two columns", "Fourth expedition · June to August",
      "Read the eastern march alongside the first column’s failure to keep its guns and supplies together. The joint force can relieve Favela without being able to feed itself. Later the wounded encounter precisely the roads on which food must travel in the other direction.",
      "scouts drag gorge trapped sound message join rations matadeira convoy july claims evacuation promise gun pack"),
    path("Testimony from inside", "September and October",
      "Start with questions put to a child and follow reports of life behind the narrowing lines. The narrator hears children through walls, records Beatinho’s arrival and later asks where his informant went. His last question changes the scale of the inquiry.",
      "child gap death heaven closed captives executions dig water children kitchen anvil ditches plan october hospital white pledge procession missing silence redoubt fall skull nation"),
  ];
  return {
    name: "Back to dawn", sources,
    note: "A herder reads a season in a day. The government acts on telegrams. At the end of the fourth expedition the narrator can give a precise count of houses but cannot account for a prisoner whose testimony he used. Move between the dates and the order in which he tells them.",
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [700,42], calendar: "Os Sertões · from the seasons to October 1897",
      tracks, events, links, chronology, axis: { ticks },
      annotations: [
        { at: [45,33], width: 295, title: "Two seasons", text: "Rain transforms the traveller’s return. In the herder’s account the rain fails and the herder leaves." },
        { at: [1010,33], width: 320, title: "Back to dawn", text: "Da Cunha counts the houses before telling of the earlier discovery of the body. Compare passage order." },
      ],
      scale: { unit: "scene", xLeft: 150, xRight: 1354, breakGap: 18,
        segments: ranges.map(([id,t0,t1,weight]) => ({ id, t0, t1, weight, mode: "linear", breakAfter: id !== "end" })) },
      dynamic: { defaultProjection: "story", projections: ["story", "reading"], bookOrder: [title], timeUnit: "Scene",
        presets: [
          { id: "sequence", label: "By scene", projection: "story" },
          { id: "passages", label: "Passage order", projection: "reading" },
          { id: "view", label: "What comes into view", projection: "story", trackIds: ["sight"] },
          { id: "provisions", label: "Food and water", projection: "story", trackIds: ["supply"] },
          { id: "witnesses", label: "Voices", projection: "reading", trackIds: ["voice"] },
        ] },
    },
    books: [{ title, sources, limits: "The Portuguese chapters give a literary account. Claims about the numbers in a crowd, the dead, the houses and the reasons people acted remain attributed. The legend of the gun raid and the story about Roque carry different kinds of uncertainty. The two closing day numbers distinguish the fall of Canudos from its destruction.", routes }],
  };
}

write("-timeline", timeline);

// The mission reaches the square. The September party sees down to it.
// Between the two accounts, the wounded discover how a view of Monte Santo
// can promise more than the town affords. Only the camp gets a stay bar.
function itinerary() {
  const name = "Who reaches the square?", sources = [people, road, walk, source("assault")];
  const travelers = [
    ["friar", "The mission", earthRed, "O Homem V · In May 1895 the Capuchin and his companions descend to the square."],
    ["wounded", "The wounded", blue, "Quarta Expedição VI · The sick and wounded leave in groups. Their journeys take different lengths of time."],
    ["party", "The visitors", "#2b6144", "Últimos Dias IV · A party of officers sees a broken part of a church on 28 September."],
    ["detour", "Long return", "#76527d", "Últimos Dias IV · Beyond the roofs the text describes two possible returns and follows the longer one beside a ditch."],
    ["fourth", "4th Infantry", "#935b1a", "Últimos Dias V · At the October attack the Fourth Infantry comes into view at the entrance to the square."],
  ].map(([id, name, color, note]) => ({ id, name, color, note }));
  const panels = [
    { id: "descent", label: "May 1895", unit: "step" },
    { id: "escape", label: "Outward", unit: "step" },
    { id: "camp", label: "In town", unit: "night" },
    { id: "crossing", label: "To the train", unit: "step" },
    { id: "walk", label: "28 September", unit: "step" },
    { id: "detour", label: "Long return", unit: "step" },
    { id: "october", label: "4th · 1 Oct.", unit: "step" },
  ];
  const stations = [
    ["Church square", "At the foot of the street"],
    ["First houses", "Inside Canudos"],
    ["Vaza-Barris", "River crossing"],
    ["Favela", "The height"],
    ["Juá", "A fork in three roads"],
    ["Caldeirão Grande", "The farm"],
    ["Monte Santo", "The tamarind tree"],
    ["Quirinquinquá", "Granite outcrop"],
    ["Cansanção", "A ring of pools"],
    ["Serra Branca", "Palms"],
    ["Jacurici", "Water holes"],
    ["Queimadas", "The railway"],
    ["The lanes", "Household objects"],
    ["Monte Alegre", "The straight street"],
    ["Barricade", "The limit of the walk"],
    ["Joined roofs", "After turning left"],
    ["Yards", "Fallen fences"],
    ["The gully", "Two possible returns"],
    ["Smithy", "The captured gun"],
    ["Black line", "The ditch"],
    ["By the old church", "Facing its walls"],
    ["Riverbank", "Above the crossing"],
    ["Square entrance", "The Fourth advances"],
    ["Fallen blocks", "The façade"],
  ].map(([name, sublabel], i) => ({ id: "place-" + (i+1), name, note: sublabel, row: i+1 }));
  const samples = [], legs = [];
  function stop(panel, id, row, label, kind, section, note) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const ref = [0, 1, 1, 1, 2, 2, 3][panel];
    const chapter = ["O Homem V", "Quarta Expedição VI", "Últimos Dias IV", "Últimos Dias V"][ref];
    const station = stations[row-1], travelerId = travelers[[0, 1, 1, 1, 2, 3, 4][panel]].id;
    const prev = samples.at(-1);
    const position = kind === "dwell" ? 0 : prev?.panelId !== panelId ? 1 :
      prev.position + (id === "fragment" ? 0 : 1);
    const citation = { locator: chapter + " · " + section, note, refs: [ref], books: [title] };
    const sample = { id, place: station.name, label, kind, stationId: station.id, row, order: samples.length+1,
      position, panelId, clock, unit, travelerId, evidence: "primary", ...citation };
    if (kind === "dwell") sample.end = 1;
    if (!samples.some(s => s.stationId === station.id)) station.note += " · " + citation.locator + " · " + note;
    if (prev?.travelerId === travelerId) legs.push({ from: prev.id, to: id, ...citation });
    samples.push(sample);
  }
  const mission = "Uma missão abortada", departure = "Pelas estradas. Os feridos";
  const junction = "Os mais ditosos", crossing = "Eram mais dezesseis léguas", stroll = "Passeio dentro de Canudos";
  stop(0, "spur", 4, "The spur", "departure", mission,
    "One morning in May 1895 a Capuchin appears with two companions on a spur of Favela. He looks down before beginning the descent.");
  stop(0, "river", 3, "Across the river", "stop", mission,
    "The friar crosses the river with Frei Caetano and the vicar of Cumbe. The earlier description places the low square by the Vaza-Barris.");
  stop(0, "first", 2, "First houses", "stop", mission,
    "The first houses come after the crossing. The party advances into Canudos.");
  stop(0, "reached", 1, "Into the crowd", "arrival", mission,
    "Frei João Evangelista reaches the crowded square and passes the chapel door. This is the earlier visit that actually takes us there.");
  stop(1, "leaving", 4, "Groups disperse", "departure", departure,
    "The wounded leave Favela in successive groups. Some go in hammocks or on horseback. Most walk. Travellers who start together separate along the road.");
  stop(1, "jua", 5, "Three ways", "stop", junction,
    "Only the more fortunate reach Juá in four days. At this junction the roads lead to Rosário, Monte Santo and Calumbi.");
  stop(1, "farm", 6, "A day farther", "stop", junction,
    "Another day on the road brings those travellers to a substantial farmhouse on a rise. Small hills and greener vegetation briefly lift their spirits.");
  stop(1, "promise", 7, "The white chapel", "sighting", "Ao outro dia prosseguiam",
    "The next day, two hours into their walk, the travellers see Monte Santo from a distance. The white chapel seems to beckon.");
  stop(1, "arrival", 7, "Little shelter", "arrival", "Ao alcançarem-na",
    "On arrival the travellers find the town almost deserted. They avoid the abandoned houses.");
  stop(2, "night", 7, "Under the tree", "dwell", "Os caminhantes ao chegarem",
    "The travellers camp in the square, competing for shade beneath an old tamarind. They leave early the next day. The bar counts this one night.");
  stop(3, "granite", 8, "Two houses", "stop", crossing,
    "The onward journey passes water holes. Da Cunha describes two houses and tall cacti on a hump of exposed granite.");
  stop(3, "dust", 9, "Pools", "stop", crossing,
    "The account names a handful of houses surrounded by pools. The length of the pause here goes unrecorded.");
  stop(3, "palms", 10, "Shade", "stop", crossing,
    "Serra Branca looks festive under the palms. The travellers still have Jacurici ahead.");
  stop(3, "pools", 11, "By the pools", "stop", crossing,
    "The passage names Jacurici among the stops near water. Six or eight days describe the crossing from Monte Santo as a whole.");
  stop(3, "rail", 12, "To the trains", "arrival", "Incêndios · Chegavam a Queimadas",
    "The travellers arrive separately, exhausted, and crowd onto the trains. The account also describes attacks on households along the way.");
  stop(4, "lane", 13, "Debris", "stop", stroll,
    "The commanders and their staffs pick their way through scattered household objects. The date is 28 September.");
  stop(4, "street", 14, "Downhill", "stop", stroll + " · Rua do Monte Alegre",
    "A left turn brings the party to the straight street that runs down to the square.");
  stop(4, "barrier", 15, "No farther", "stop", stroll + " · Descia-se por ela",
    "The party halts at a barricade. The visitors turn left through the houses to return. The street continues downhill.");
  stop(4, "fragment", 1, "Only a glimpse", "sighting", stroll + " · Descia-se por ela",
    "From this barricade only the eye reaches the square. The party sees part of a damaged church. The view from the ditch comes later.");
  const later = stroll + " · desvio longo";
  stop(5, "corridor", 16, "Clay roofs", "departure", stroll + " · Volvia-se dali",
    "At the barricade the walkers turn into houses on the left. Soldiers have broken down internal walls. A continuous roof makes this return as dim as a tunnel.");
  stop(5, "yards", 17, "Daylight", "stop", stroll + " · quintalejos",
    "The way emerges into full daylight among yards with fallen fences and empty flower beds. The starving dogs encountered here are among the few inhabitants the account describes in the open.");
  stop(5, "fork", 18, "Two ways", "stop", later + " · sanga",
    "At the drainage gully one route goes directly to camp past the guns. The narrator turns right instead, following the earlier siege line.");
  stop(5, "forge", 19, "Anvil", "stop", later + " · ferraria",
    "Beside the longer way a smithy keeps broken tongs and an adobe forge. A gun captured from Moreira César has served as an anvil.");
  stop(5, "ditch", 20, "In the ditch", "stop", later + " · linha negra",
    "Moving along the bottom of the ditch, the observer sees the deserted square open on the right. This is a new approach after leaving the straight street.");
  stop(5, "old", 21, "Burnt shell", "stop", later + " · igreja velha",
    "A few steps after the view of the damaged towers, the route faces the burned old church. Four outer walls remain. Seeing both buildings here still leaves the earlier fragment unidentified.");
  stop(5, "cross", 3, "River", "stop", later + " · Transpunha-se depois",
    "Beyond the church and the burial ground the account crosses the Vaza-Barris. The May mission crossed it in the opposite direction.");
  stop(5, "height", 4, "Look back", "arrival", later + " · baluarte Sete de Setembro",
    "Through the channel of the Providência and up a dangerous clearing, the route reaches the Sete de Setembro position on Favela. Fire damage and exposed roof timbers now break up the view below.");
  const october = "O canhoneio · 4º de Infantaria";
  stop(6, "signal", 3, "The signal", "departure", october + " · clarim",
    "After the morning bombardment, a bugle sounds from the Fazenda Velha. Of the battalions advancing towards the new church only the Fourth Infantry is clearly visible to other troops as it crosses the river.");
  stop(6, "bank", 22, "Climb", "stop", october + " · barranca",
    "The soldiers climb the bank still moving in formation. Other battalions are concealed among the houses or along the riverbed.");
  stop(6, "entrance", 23, "In line", "arrival", october + " · entrada da praça",
    "The Fourth appears in formation at the entrance to the square. Reaching this threshold and taking the church are separate propositions. The other columns have yet to converge.");
  stop(6, "blocks", 24, "Fire", "stop", october + " · fachada destruída",
    "After only a few more steps soldiers fall among the blocks of the ruined façade. Some turn back and others rush ahead. Fire from the edge of the square stops the battalion.");
  return {
    name, sources,
    note: "The Capuchin reaches the square. The September visitors turn away at a barricade. The longer return opens a different view of both churches. On 1 October a battalion reaches the entrance in formation and breaks apart within steps.",
    geography: { chart: "diagram", archetype: "itinerary", kicker: "Os Sertões · Canudos",
      subtitle: "Crossings of the Vaza-Barris", edition: "Euclides da Cunha · 1902",
      spec: { title: name, work: title, ordinate: "stop-sequence", panels, travelers, stations, samples, legs,
        notes: ["O Homem V · The mission crosses the square.", "Últimos Dias IV · The party turns away. The ditch opens a second view.", "V · The Fourth reaches the entrance."],
        colophon: "The ochre line follows the Fourth Infantry on 1 October. Each column starts afresh. Only the night at Monte Santo measures a stay." } },
    books: [{ title, sources, routes: [],
      limits: "Steps order scenes within each passage. The outward account gives the time to Juá for only some travellers. A separate line starts under the roofs to keep the longer return distinct from the sightline to the square. The Fourth Infantry reaches the entrance on 1 October." }],
  };
}

write("-itinerary", itinerary);
