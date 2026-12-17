// node tools/generators/tom-jones.js [data/tom-jones[-timeline|-itinerary]]
// Two accounts of a muff, two accounts of a chase and two accounts of a birth.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { fitProjection } = require("../fit-projection");
const { flat, shores, streams } = require("../kit/map");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { shape, place, group, line, box, ring, arc, times, smooth, rough, stroke, dice } = require("../kit/shapes");
const { person, bed, chair, carriage, rider } = require("../kit/figures");

const companion = "tom-jones", title = "Tom Jones";
const plate = require("../../data/plates/travel.json")[companion];
const { chapters } = require("../../research/expansion-v4/tom-jones.json");
const sources = [plate.sources[0][1]];
const reading = (...entries) => [...sources, ...entries.map(entry =>
  "Henry Fielding, The History of Tom Jones, a Foundling, Project Gutenberg 6593 · " + entry)];
function refsFor(locator, index) {
  const refs = new Set([0]);
  for (const [, book, chapter] of locator.matchAll(/Book (\d+), ch\. (\d+)/g)) refs.add(index(+book, +chapter));
  return [...refs];
}
const common = { title, author: "Henry Fielding", category: "Literary & historical",
  companion, sources, preview: [0, 0, 1400, 960] };
const books = (limits, routes = [], urls = sources) => [{ title, limits, routes, sources: urls }];
const red = "#9e392c", green = "#286242", blue = "#20587b", ochre = "#87511b";
const paper = "#fff7da", gold = "#c79940", brown = "#563321";

// Extra passages (the order for commitment, the verdict and the length
// of the sleep in particular) use the same PG 6593 edition as the plate.
const texts = new Map(plate.events.map(([locator, key, , index]) => [key, { locator, index }]));
function cite(keys, note) {
  const refs = new Set();
  const locators = keys.split("|").map(key => {
    if (texts.has(key)) {
      const { locator, index } = texts.get(key);
      refs.add(index - 1);
      return locator;
    }
    const [first, last] = key.split("–").map(Number);
    const found = chapters.find(c => c.start <= first && last <= c.end);
    assert.ok(found && first <= last, key);
    refs.add(0);
    return `Book ${found.book}, ch. ${found.chapter} · lines ${key}`;
  });
  return { refs: [...refs], locator: locators.join(" · "), note };
}
const message = "Sophia pins a slip of paper to her muff. She has written her name in pencil. She pays Susan to put it in Tom’s empty bed and to make sure he sees it by morning.";
const finding = "Partridge lifts the muff from the floor and is about to pocket it when Tom asks to see it.";
const charge = "Fitzpatrick argues that finding the muff on Tom proves theft. The parson swears it belongs to Mr Western. The justice asks Fitzpatrick to draw up a commitment.";
const instruction = "Susan says that Sophia herself gave her the muff and told her to take it to Tom’s room. Partridge could explain where he found it. Only Susan can say who sent it.";
const motive = "The narrator offers two reasons for Susan to speak, a love of justice and Tom’s good looks. He leaves the choice open.";
const ahead = "Tom expects the coach to stop here for dinner. The peer has arranged dinner in London and a relay of horses here. Tom learns that the coach left two hours ago.";
const sleep = "Tom goes to bed with Sophia’s muff and her pocket-book. Blows at the door wake him after nine hours. The sleep occupies only part of his stay.";
const missing = "The coach carries Sophia to London in two days. The narrator gives those ninety miles to the coach journey alone.";
const echo = "Tom hands the gilt pocket-book back to Sophia. This time the name is on the first page, and the woman who wrote it is there to take it.";

// The paper sits on top of the pile. Short strokes beneath its edges
// can be occluded by the fold, so use stroke rather than line there.
function muff(x, y) {
  const rnd = dice(6593);
  const body = smooth([[-148,-86], [-53,-97], [113,-90], [160,-79], [175,3], [154,79],
    [58,91], [-132,87], [-172,62], [-182,-19]], 13, true);
  return place(group(
    shape(rough(body, { amp: 5 }), "roof", brown),
    shape(rough(body.map(([a,b]) => [a - 2, b * .92 - 5]), { amp: 4 }), "interior", "#a5633d"),
    times(7, j => times(13, i => {
      const a = i * 22 - 135 + rnd(-6, 6), b = j * 24 - 78 + rnd(-4, 4);
      return stroke([[a,b], [a + 4,b + rnd(7,12)], [a + 11,b + rnd(10,17)]], "metal", brown);
    })),
    shape(rough(ring(149,-2,36,86,40), { amp: 5 }), "roof", "#d2a56e"),
    shape(ring(151,-2,23,64,36), "metal", "#35261d"),
    times(16, i => {
      const a = i * Math.PI / 8;
      return line([[151 + 23 * Math.cos(a), -2 + 65 * Math.sin(a)],
        [151 + 32 * Math.cos(a), -2 + 79 * Math.sin(a)]], 1.1, "rail", 1.5);
    }),
    shape([[-142,-40], [98,-40], [103,33], [-145,39]], "interior", paper),
    shape([[76,34], [103,33], [96,15]], "interior", "#debb87"),
    line([[-135,-54], [-114,-23]], 2, "shaft"),
    shape(ring(-135,-54,6), "metal", gold)
  ), x, y, { turn: -6 });
}

// Natural Earth 5.1.2, 1:10m land and river centre lines. Clip in degrees
// to [-2.63,51.34,.2,52.55], simplify at .002 (shore) / .003 (rivers).
// Only the London reach of the Thames is visible beyond the hearing panel.
function terrain(frame) {
  const coast = [[.2,52.55],[.2,51.34],[-2.63,51.34],[-2.63,51.5836],[-2.6078,51.6074],
    [-2.5804,51.6186],[-2.5745,51.6357],[-2.5564,51.6592],[-2.4992,51.6968],[-2.465,51.7259],
    [-2.4049,51.7412],[-2.3885,51.7504],[-2.3808,51.7619],[-2.3834,51.7733],[-2.3981,51.7821],
    [-2.4024,51.7636],[-2.4204,51.7531],[-2.4821,51.7429],[-2.5221,51.7064],[-2.5817,51.6817],
    [-2.63,51.6435],[-2.63,52.55]];
  const severn = [[-2.4372,52.55],[-2.4342,52.522],[-2.3734,52.43],[-2.2766,52.331],[-2.272,52.322],
    [-2.2714,52.2918],[-2.2449,52.2373],[-2.241,52.2072],[-2.2295,52.1793],[-2.2366,52.1076],
    [-2.189,52.0213],[-2.1533,51.9903],[-2.2202,51.9295],[-2.261,51.9019],[-2.2542,51.8805],
    [-2.2636,51.8676],[-2.291,51.845],[-2.3257,51.8455],[-2.3384,51.8409],[-2.353,51.8138],[-2.3913,51.7778]];
  const thames = [[-.64,51.4934],[-.6036,51.4941],[-.5905,51.4873],[-.5729,51.461],[-.5758,51.4457],
    [-.5316,51.4337],[-.4698,51.3896],[-.4249,51.3911],[-.3739,51.4128],[-.3492,51.3985],[-.3237,51.4009],
    [-.3082,51.419],[-.3188,51.428],[-.3204,51.4361],[-.3082,51.4457],[-.3231,51.4647],[-.3101,51.4727],
    [-.2596,51.4758],[-.2365,51.4873],[-.2099,51.4706],[-.1983,51.4674],[-.1793,51.4701],[-.1355,51.4872],
    [-.1022,51.5091],[-.0848,51.5117],[-.0377,51.4975],[-.0066,51.4941],[.0207,51.5024],[.0483,51.4912],
    [.1484,51.5052],[.1685,51.4995],[.2,51.4782]];
  // Generalise the crest from high points on Visit The Malverns' End to
  // End walk. It supplies regional relief, never a pin for Mazard Hill.
  const malverns = [[-2.341,52.115],[-2.339,52.105],[-2.340,52.077],[-2.352,52.058],
    [-2.349,52.045],[-2.352,52.036],[-2.353,52.025],[-2.350,52.017]];
  // Sketch three more scarps from high ground on Mapzen Skadi tiles
  // N52W002, N51W003 and N51W001. Use local highs within 22 rows and
  // 44 columns of the transect, rounded to .001°. No inferred hill stop.
  const edge = [[-1.412,52.125],[-1.424,52.126],[-1.452,52.111],[-1.465,52.106],
    [-1.482,52.096],[-1.482,52.082],[-1.486,52.072],[-1.503,52.066]];
  const cotswolds = [[-2.075,51.864],[-2.102,51.846],[-2.118,51.827],[-2.128,51.816],
    [-2.161,51.801],[-2.194,51.796],[-2.189,51.771],[-2.199,51.765]];
  const chilterns = [[-.538,51.864],[-.542,51.860],[-.548,51.851],[-.584,51.842],
    [-.600,51.843],[-.608,51.842],[-.608,51.834],[-.618,51.824]];
  // Start the Severn beneath the cartouche.
  return { coast: shores(frame, [coast], { box: common.preview }),
    rivers: streams(frame, [severn, thames], { box: [0,197,1400,763] }),
    hills: [malverns, edge, cotswolds, chilterns].map(crest => crest.map(point => frame.at(...point))) };
}

function land() {
  // Ten modern town centres, projecting the two possible identifications
  // exactly like the other eight but drawing them as estimates.
  const frame = flat([180,66,1070,780], [-2.26,51.49,-.12,52.445]);
  const anchors = {}, settlements = {}, estimates = {}, titles = {}, controls = [], urls = [...sources];
  const label = (text, x, y, size = 18, kind = "chamber", angle = 0) => {
    titles[text] = { at: [x,y], size, kind, ...(angle && { angle }) };
  };
  const sourceFor = {};
  function pin(place, dx, dy, major = false) {
    const [, role, , source, lon, lat] = plate.places.find(p => p[0] === place);
    const at = frame.at(lon, lat);
    anchors[place] = at;
    sourceFor[place] = urls.push(plate.sources[source - 1][1]) - 1;
    controls.push({ id: place, lon, lat, at });
    if (role === "Candidate") {
      estimates[place] = at;
      label(place + "?", at[0] + dx, at[1] + dy, major ? 22 : 17, "warning");
    } else {
      settlements[place] = { at, offset: [dx, dy], major, kind: place === "London" ? "capital" : "city" };
    }
  }
  const upton = "Upton upon Severn", stratford = "Stony Stratford";
  pin("Worcester", 13, -5, true);
  pin("Gloucester", -18, 6, true);
  pin(upton, 122, 30, true);
  pin("Coventry", 0, -25, true);
  pin("Daventry", 18, -5);
  pin(stratford, 97, -10);
  pin("Dunstable", 17, -5, true);
  pin("St Albans", 18, -6, true);
  pin("Barnet", 15, -6);
  pin("London", -19, -12, true);
  const mapSources = [...urls, "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
    "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
    "https://www.visitthemalverns.org/walk/end-to-end/", "https://registry.opendata.aws/terrain-tiles/"];
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 52, scale: { distance: 15, units: "mi" } });
  assert.ok(fit.maxResidual < .1 && fit.inversions.length === 0);

  const passages = [], roads = [], routes = [];
  function way(from, to, via, names) {
    const leg = { from, to, directed: true, names };
    if (typeof via === "string") passages.push({ ...leg, break: via });
    else {
      passages.push({ ...leg, via, mode: "land" });
      roads.push({ kind: "highway", minZoom: 1, points: [anchors[from], ...via, anchors[to]] });
    }
  }
  function visit(id, place, label, keys, note, event, item) {
    const src = cite(keys, note);
    const links = [];
    if (event) links.push({ label: "In the story", hash: "#tom-jones-timeline?event=" + event });
    if (item) links.push({ label: "On the road", hash: "#tom-jones-itinerary?item=" + item });
    return { id, place, label, ...src, refs: sourceFor[place] ? [...src.refs, sourceFor[place]] : src.refs, links };
  }
  function route(name, time, tint, note, visits) {
    routes.push({ name, time, tint, note, major: true, visits, refs: [0], stops: visits.map(v => v.place) });
  }
  route("Sophia", "X.5, X.9, XI.2–9, XII.13", red,
    "After the hearing Fielding goes back to explain how Sophia got to Upton. He follows her to London before letting Tom set out again. Only in Tom’s account do we learn of her lead at two posts.", [
      visit("sophia/bell", "Gloucester", "Eleven at night", "Earlier that night", "Sophia rests for about two hours while the horses are made ready. She takes the Worcester road and reaches Upton in under four hours.", "road", "tea"),
      visit("sophia/bed", upton, "The empty bed", "Empty bed|A message|20050–20054", "Susan finds Tom absent. Sophia pins her name to the muff and pays Susan to put it in his bed. She rides on across the Severn. Upton upon Severn is a likely identification on the Worcester road.", "pin", "send"),
      visit("sophia/ahead", "Dunstable", "A few hours ahead", "Post", "The first account hurries straight to London. In the second we learn that Sophia left this town a few hours before Tom arrived.", "lead", "prior"),
      visit("sophia/relay", "St Albans", "Fresh horses", "Relay", ahead, null, "relay"),
      visit("sophia/london", "London", "The second evening", "Coach", missing, null, "arrive"),
    ]);
  route("Tom and Partridge", "VIII.8–XIII.11", blue,
    "Tom leaves Gloucester before Sophia. By the time he reads the slip at Upton, she is ahead of him. He can follow only after the justice has heard how the muff came to be in his hand.", [
      visit("tom/bell", "Gloucester", "Five strikes", "Bell|15125–15135|15170–15175|17195–17209|17298–17302", "After stopping at the Bell, Tom and Partridge leave Gloucester as the clock strikes five. Tom turns towards the hills. At dawn he looks south from Mazard Hill towards Gloucester. The Man of the Hill directs him to Upton."),
      visit("tom/hearing", upton, "Susan speaks", "Upton|A reading|19356–19366|19368–19382", "At Upton the muff in Tom’s hand looks like theft. Partridge explains where he found it. Susan adds that Sophia sent it. The justice acquits Tom. The narrator leaves Susan’s motive open.", "susan", "walk"),
      visit("tom/detour", "Coventry", "Eleven miles for six", "Walk|Detour", "They leave Upton on foot. On the approach to Coventry a wrong turn costs Tom five extra miles. He arrives near noon and gets back into the saddle after two.", null, "detour"),
      visit("tom/post", "Daventry", "By post", "Post", "The narrator speeds up with Tom. Daventry and Stratford go by in a single sentence."),
      visit("tom/stratford", stratford, "Which Stratford?", "Post", "Fielding names only Stratford. The road from Daventry to Dunstable suggests Stony Stratford."),
      visit("tom/smith", "Dunstable", "The smith takes time", "Post", "Tom arrives a little after noon. Sophia has gone. The smith takes his time shoeing Tom’s next horse.", null, "smith"),
      visit("tom/dinner", "St Albans", "Who stops for dinner?", "Relay|23854–23863|23982–23986", ahead + " Tom and Partridge are the ones who eat here.", null, "mutton"),
      visit("tom/dusk", "Barnet", "Two miles beyond", "Barnet", "They pass Barnet. About two miles farther on, at dusk, a stranger rides up on a shabby horse.", "gift", "dusk"),
      visit("tom/gilt", "London", "Her name again", "24293–24299|24370–24376|Gilt|Restoration", "Tom enters by Gray’s Inn Lane and misses Sophia by about ten minutes at Mrs Fitzpatrick’s door. Later he meets her and returns the pocket-book.", null, "restore"),
    ]);
  // Each inset is an index of settings, deliberately independent of the
  // projection. Put the pins down the inner margins, away from the words.
  const home = "Paradise Hall", cottage = "Jenny’s home", canal = "Garden canal", yard = "Churchyard",
    manor = "Western’s seat", molly = "Molly’s room", brook = "Brook meadow";
  const rooms = "Harriet’s first rooms", ball = "Masquerade", near = "Near Hanover Sq.",
    lady = "Bellaston’s", pic = "Piccadilly", aunt = "Mrs Western’s", chapel = "Doctors’ Commons",
    bond = "Bond Street", son = "Young Nightingale’s", play = "Hamlet gallery", second = "Harriet’s new rooms",
    jail = "Gatehouse", wharf = "Deptford", tap = "Aldersgate";
  const settings = new Map();
  function column(x, offset, names, start = 718, step = 31) {
    names.forEach((name, i) => {
      const at = [x, start + step * i];
      anchors[name] = at;
      settlements[name] = { at, offset: [offset, 4], kind: "landmark" };
      settings.set(name, x);
    });
  }
  column(61, 16, [cottage, home, canal, yard, manor, molly, brook]);
  column(884, -16, [rooms, ball, near, lady, pic, aunt, chapel]);
  column(943, 16, [bond, son, play, second, jail, wharf, tap]);

  const quaker = "Hambrook", officers = "Officers’ inn", hill = "Hillside house";
  column(799, 16, [quaker, officers, hill], 521, 35);
  route("Tom’s military venture", "VI.12–VIII.8", blue,
    "Bristol is the destination when Tom sets out. The Quaker, a sergeant and an ensign each change the course of what was to have been a voyage.", [
      visit("volunteer/bills", brook, "Starting without his money", "Loss|Bristol plan",
        "The pocket-book Tom thinks lost is already in the gamekeeper’s pocket. His plan when he hires horses is to go to sea at Bristol."),
      visit("volunteer/quaker", quaker, "A bed for the night", "Diversion|12607–12617|12819–12832|19725–19731",
        "Heading the wrong way for Bristol, Tom accepts the Quaker’s advice to stay the night. A sergeant’s account of the march against the rebels makes Tom want to volunteer.", "wrong"),
      visit("volunteer/bottle", officers, "A volunteer laid low", "12882–12892|12900–12912|Northerton",
        "Tom volunteers at the evening halt. After felling him with a bottle, Northerton tells the lieutenant he was joking about Sophia.", "bottle"),
      visit("volunteer/bell", "Gloucester", "A different companion", "14767–14784|Bell|Dowling",
        "Partridge will carry a few shirts and leave the heavy clothes behind. At the Bell Tom dines in company with the Salisbury messenger."),
    ]);
  route("Mrs Honour’s enquiries", "X.9", red,
    "Sophia thinks of going straight to London. A guide remembers his fare. A landlady’s stories anger Honour. A chance meeting sends the women out of their way.", [
      visit("honour/midnight", manor, "The door unbarred", "19595–19602|19644–19661|19698–19712",
        "Sophia slips out at midnight. Going first a little way along the London road, she persuades the guide to take the Bristol turning.", "flight"),
      visit("honour/question", quaker, "The same guide", "19720–19731",
        "Sophia sends Honour to find out which way Tom went. The guide they already have could have told her.", null, "hambrook"),
      visit("honour/story", officers, "The pillow", "19733–19757|19766–19783",
        "The landlady describes a lovesick Tom clutching his pillow. Honour thinks him wrong to talk of her mistress by name in public. At Upton she will bring this up again.", null, "enquiry"),
      visit("honour/change", "Gloucester", "A chance conversation", "19813–19835|Earlier that night",
        "Honour has told an attorney where they are going. Afraid her father could follow straight up the London road, Sophia leaves by the Worcester road.", "road", "tea"),
    ]);
  route("Partridge’s reckoning", "II.6–XVIII.7", "#6b4c86",
    "The man who lost his livelihood on the strength of a false identification now recognises a visitor at the prison. This time he is right about her name and wrong about her child.", [
      visit("schoolmaster/charge", home, "An annuity withdrawn", "3199–3207|Sentence",
        "At Paradise Hall the schoolmaster denies fathering the child. Allworthy accepts the case against him and takes his annuity away.", "sentence"),
      visit("schoolmaster/razor", officers, "The barber Benjamin", "14709–14720|Benjamin|33610–33623",
        "Partridge later tells Allworthy of prison at Winchester and teaching at Cork. Back in England, he takes a barber’s place between Bristol and Gloucester and asks to travel with Tom.", "benjamin"),
      visit("schoolmaster/return", "Gloucester", "The road they know", "15125–15135|15147–15175",
        "Almost frozen on the road out of Gloucester, Partridge can recommend just one direction with confidence. He thinks they could get back to the inn in an hour."),
      visit("schoolmaster/host", hill, "A life within the story", "15470–15481|15584–15610|Man of the Hill",
        "Tom has driven off his attackers. The old man agrees to tell his history. Mark in Somerset is where he says he was born. The listeners stay at the house in the hills.", "hill"),
      visit("schoolmaster/floor", upton, "Something familiar", "A reading",
        "Partridge has seen the muff on a woman’s arm. He can describe picking it up, but has no explanation of its presence on the floor.", "floor"),
      visit("schoolmaster/ghost", play, "The ghost", "30439–30447|Play",
        "In the gallery beside Tom, Partridge finds the actor playing Hamlet’s terror contagious.", "play"),
      visit("schoolmaster/alarm", jail, "A mistaken inference", "Alarm",
        "He learns the visitor was Tom’s companion at Upton. Still believing the story about Jenny Jones, he tells Tom she is his mother.", "alarm"),
      visit("schoolmaster/cleared", bond, "Back before Allworthy", "33499–33512|33670–33675|Denial",
        "Mrs Miller introduces him to the man who once sat in judgement on him. After he leaves the room Mrs Waters confirms that he had no part in Tom’s birth.", "denial"),
    ]);
  route("Tom in Somerset", "III.2–VI.12", blue,
    "A boy who would rather take a beating than name a friend grows into a young man ready to take a fall for Sophia. Black George has a different idea of what friends owe each other.", [
      visit("country/secret", home, "Who was with Tom?", "Cover|Betrayal",
        "Tom will take the consequences of trespassing alone. Blifil tells their elders that the gamekeeper Black George was with him.", "cover"),
      visit("country/bird", canal, "Little Tommy", "Bird|5398–5404",
        "Blifil lets Sophia’s bird go. A branch breaks as Tom tries to catch it, and the water proves shallow enough for him to stand up.", "bird"),
      visit("country/molly", yard, "His coat for Molly", "6170–6202",
        "Tom leaps the wall to defend Molly Seagrim. He turns his horsewhip on the crowd, covers her with his coat and sends for a saddle."),
      visit("country/fracture", manor, "An arm for a life", "Rescue|6900–6915",
        "Tom breaks his arm catching Sophia when she falls from her horse. Western walks the two of them back to his house.", "catch"),
      visit("country/rug", molly, "The makeshift curtain", "7840–7859",
        "The rug drops and reveals Square crouching behind it in Molly’s nightcap. Fielding gives several possible causes for its fall.", "rug"),
      visit("country/branch", canal, "Under the same tree", "8160–8188",
        "Where two garden walks meet, Sophia brings up the accident with the bird. Tom can still point to the branch."),
      visit("country/exile", home, "Dinner and dismissal", "10764–10787",
        "Allworthy asks Tom to defend his conduct during the illness. He leaves out the part that most offended him, so Tom hardly knows what charge to answer.", "exile"),
      visit("country/loss", brook, "A search in the grass", "Loss|10947–10961",
        "Tom returns to the meadow to look for Allworthy’s pocket-book. George helps him search, keeping the contents himself, then agrees to take a letter to Sophia.", "lost"),
    ]);
  route("Jenny Jones · Mrs Waters", "I.6, IX.2–7, X.7, XVII.9, XVIII.7", green,
    "Read the opening scenes again with the woman who calls herself Mrs Waters. The child actually passes through two houses before Allworthy sees him. She can explain both transfers.", [
      visit("waters/employment", cottage, "An invitation to read", "33747–33761",
        "In her eventual account Bridget calls at Jenny’s mother’s house and asks the young woman to come and read to her."),
      visit("waters/birth", home, "Two confidantes", "33762–33772|33781–33788",
        "Jenny remembers how Bridget sent Deborah away. Only Jenny and her mother attended the birth.", "hidden"),
      visit("waters/keeping", cottage, "An infant out of sight", "33785–33791",
        "Jenny’s mother keeps the child in her house until the evening Allworthy returns."),
      visit("waters/bed", home, "The child in the bed", "33729–33746|33785–33791|Foundling",
        "Jenny says she put the infant in Allworthy’s bed at Bridget’s command. The narrator begins with the discovery between the sheets.", "foundling"),
      visit("waters/worcester", "Worcester", "On foot before dawn", "18143–18164|18184–18213",
        "Years later, after Captain Waters leaves, she goes off with Northerton at five. He says the road leads to Hereford, then takes her into a wood.", "escape"),
      visit("waters/upton", upton, "The hill and the inn", "18215–18234|Upton|19401–19404",
        "Tom rescues her at the foot of Mazard Hill and brings her to Upton. She leaves by coach for Bath with Fitzpatrick and his companion.", "rescue"),
      visit("waters/visit", jail, "News of the wounded man", "32627–32639|32661–32695",
        "Having heard from Fitzpatrick who wounded him, she leaves him with a nurse and calls on Tom. She expects the wounded man to survive.", "visitor"),
      visit("waters/parents", bond, "Naming the parents", "Denial|Father|Mother|34103–34113",
        "At Allworthy’s lodgings she clears Partridge and identifies Summer and Bridget. Allworthy tells Mrs Miller that her friend is his nephew.", "parents"),
    ]);
  route("Squire Western", "VI.7–XVIII.13", ochre,
    "Western follows people who have seen Sophia or Tom. His pursuit ends twice, first with a hunt and then with a coach ride under his own supervision.", [
      visit("western/command", manor, "A threat", "10276–10294",
        "When Sophia pleads against marrying Blifil, her father threatens to leave her penniless. Her escape at midnight comes much later in the telling.", "refusal"),
      visit("western/postboy", "Gloucester", "Information from a post-boy", "19844–19852",
        "The boy who took Sophia to Hambrook gives the first clue. Western traces her to Gloucester, then follows the trail Partridge has left."),
      visit("western/muff", upton, "His daughter’s property", "19292–19304|19384–19391",
        "Western calls attention to the muff in Tom’s hand. He rides off so fast after the hearing that he forgets to claim it.", "supple"),
      visit("western/hunt", manor, "Turning back", "21898–21914|21966–21976|22015–22029|28531–28539|28559–28576",
        "Beyond the Severn, Western picks the Worcester road and joins a hunt. His host and Supple persuade him to turn back to Somerset. Harriet’s letter sends him after Sophia again.", "hunt"),
      visit("western/interruption", lady, "His voice outside", "28285–28298|London rescue",
        "Bellaston has taken care to put help beyond earshot. The squire’s loud demand for his daughter interrupts Fellamar’s assault.", "interrupt"),
      visit("western/custody", pic, "By hackney-coach", "28475–28484|29733–29745",
        "He takes Sophia to the rooms in Piccadilly that the landlord of the Hercules Pillars recommended."),
      visit("western/choice", chapel, "A small wedding", "Chapel",
        "Western is one of only three people present besides the couple when Sophia marries the man he had pursued.", "chapel"),
      visit("western/toast", pic, "A public toast", "35158–35178",
        "Sophia wants the guests at dinner kept in the dark. Her father drinks to the bride, but the news has already passed from guest to guest."),
      visit("western/nursery", manor, "A room of his own", "35252–35274",
        "Western gives up the seat and moves to a house better placed for hunting. On his visits his granddaughter’s voice rivals the music of his hounds.", "estate"),
    ]);
  route("Sophia in London", "XI.10–XVIII.13", red,
    "Sophia seeks protection in one house after another. When she explains her flight to Allworthy she draws a precise distinction between needing leave to marry and being ordered to marry.", [
      visit("choice/cousin", rooms, "One night with Harriet", "21627–21632|21646–21652",
        "With the peer’s wife away, Harriet refuses a bed at his mansion. Sophia stays at her cousin’s lodging that evening."),
      visit("choice/glass", lady, "Tom in the mirror", "25787–25808|Restoration",
        "A noisy first act sends Sophia home early. Expecting an empty room, she sees Tom in a looking glass before she turns round.", "restore"),
      visit("choice/father", pic, "Under her father’s eye", "29733–29746|30286–30297",
        "Taken from Bellaston’s to Piccadilly, she next leaves in her aunt’s charge. Her father approves the change of lodgings."),
      visit("choice/aunt", aunt, "A second unwelcome suitor", "31796–31815|32492–32508",
        "Mrs Western favours Fellamar. Sophia says that leaving her father’s custody has simply exposed her to another attempt to direct her choice.", "aunt"),
      visit("choice/veto", pic, "What consent means", "34159–34165|34278–34289|34907–34942|35019–35032",
        "Back at her father’s, Sophia defends her right to refuse a match. She asks Tom how he will prove faithful before she agrees to marry him.", "consent"),
      visit("choice/marriage", chapel, "A private ceremony", "Chapel",
        "Sophia gives Tom her hand in the chapel. She has asked for secrecy at the dinner to follow."),
      visit("choice/return", manor, "Within two days", "Estate|Children",
        "The couple return to the country with Allworthy and Western. The narrator jumps ahead to the nursery and their two children.", "estate"),
    ]);
  route("Tom and Lady Bellaston", "XIII.2–11", "#805089",
    "Tom looks for Sophia through her cousin, follows the wrong woman out of a masquerade and finally finds Sophia in the very house where he has arranged to meet someone else.", [
      visit("mask/door", rooms, "Too late by minutes", "24352–24377|24704–24710",
        "A footman knows the way, but Sophia has just left. The next morning Tom watches the street and still fails to gain admission.", "miss"),
      visit("mask/rooms", bond, "Two floors apart", "24725–24736|24962–24976",
        "Partridge finds rooms in the house Allworthy uses. Tom lodges on the second floor and Partridge on the fourth. A mask and a ticket arrive."),
      visit("mask/chair", ball, "No shilling for a chair", "25307–25323",
        "The masked woman leaves. Tom follows her chair on foot past the jeering chairmen."),
      visit("mask/face", near, "The unexpected face", "25326–25349",
        "In a street near Hanover Square the woman unmasks. Tom had expected Mrs Fitzpatrick. Bellaston promises to arrange an interview with Sophia.", "mask"),
      visit("mask/anderson", bond, "A man from the road", "25701–25722|25760–25776",
        "Mrs Miller’s cousin Anderson thanks Tom. Tom is careful to keep the circumstances of their encounter on the high road from his landlady.", "anderson"),
      visit("mask/return", lady, "An early caller", "25757–25764|25787–25808|Restoration",
        "Tom reaches Lady Bellaston’s before his hostess. Sophia’s early return from the play gives him the chance to hand her the pocket-book.", "restore", "restore"),
    ]);
  route("The Nightingale marriage", "XIV.6–XV.10", "#844b32",
    "Tom accepts a commission from Mrs Miller. The marriage he announces to the father still has to take place, a difficulty the uncle brings right back to the supper table.", [
      visit("nancy/letter", bond, "Left with a letter", "26983–27010",
        "Mrs Miller tells Tom that Nancy is pregnant. Nightingale has left a letter saying his father expects him to marry for money.", "nancy"),
      visit("nancy/plan", son, "A suggestion from the son", "27126–27135|27277–27290",
        "Tom finds Nightingale at his new lodgings. The son thinks his father might accept a marriage if he believed it had already happened.", "bluff"),
      visit("nancy/supper", bond, "Congratulated too soon", "Bluff|27561–27577|Correction",
        "After telling old Nightingale that the two are married, Tom returns with the uncle. His congratulations embarrass Nancy. His nephew admits they have yet to marry."),
      visit("nancy/coach", chapel, "Four in a coach", "28989–28996",
        "Tom goes with Mrs Miller, Nancy and Nightingale to Doctors’ Commons. The couple finally make the story Tom told the father true.", "wedding"),
      visit("nancy/title", bond, "Mrs Nightingale", "29273–29285|29325–29343",
        "Allworthy needs his rooms. While discussing who will move out, Tom calls Nancy by her married name for the first time in her mother’s hearing."),
    ]);
  route("Tom and Fitzpatrick", "X.2–XVIII.12", blue,
    "An interruption at Upton leads to a fresh quarrel in London. The magistrate first hears a surgeon predict death. Two surgeons later give evidence that Fitzpatrick is out of danger.", [
      visit("duel/mistake", upton, "A husband in the wrong room", "18475–18492|Rooms",
        "Fitzpatrick is looking for his wife. The woman in the room with Tom is Mrs Waters, who remembers the door between the chambers."),
      visit("duel/gallery", play, "An appointment", "30434–30446|Play|30579–30586",
        "Partridge watches the ghost in Hamlet. Mrs Fitzpatrick sees Tom from across the gallery and invites him to her rooms.", "play"),
      visit("duel/blow", second, "Recognition in the street", "30966–30973|31176–31199|Fight",
        "Outside her new lodgings Tom recalls the incident at Upton. Her husband strikes first and draws his sword. Tom wounds him.", "fight"),
      visit("duel/custody", jail, "The surgeon’s prediction", "31216–31226|31239–31246",
        "Fellamar’s men hand Tom to a constable. The justice commits him after hearing that Fitzpatrick’s wound will probably prove fatal.", "gate"),
      visit("duel/liberty", bond, "Home to his uncle", "Reunion|34607–34613|34759–34775",
        "Tom meets Allworthy at his lodgings. Only in the next chapter do we learn how he got free. He offers forgiveness to his half-brother Blifil, who confesses at last.", "reunion"),
      visit("duel/proof", pic, "A harder question", "34852–34869|34907–34943",
        "At Western’s the two men leave the lovers to talk. Sophia can accept an explanation of a letter and still ask for proof of constancy.", "time"),
    ]);
  route("Nightingale’s search", "XVII.5–XVIII.5", green,
    "Now it is Nightingale who works for his friend. The men he tracks down seem to condemn Tom, until a chance sighting in Bond Street connects them with a lawyer.", [
      visit("witness/defence", jail, "Self-defence?", "31969–31982|32046–32051",
        "Nightingale thinks there should be little danger to Tom if he merely defended himself. He undertakes to seek evidence."),
      visit("witness/ship", wharf, "The crew have gone ashore", "32538–32549",
        "He learns that men who saw the start of the fight belong to a warship at Deptford. Arriving there, he finds they have gone ashore."),
      visit("witness/tavern", tap, "Two men and a third", "32544–32551|32577–32587",
        "He finds two of the men in a tavern near Aldersgate. He takes the third man questioning them for a seafarer.", "sailors"),
      visit("witness/report", jail, "The first blow disputed", "32552–32578",
        "Back with Tom he reports that both men say Tom struck first. Tom insists he received the first blow."),
      visit("witness/lawyer", bond, "The third man again", "33349–33368|34024–34038",
        "At Allworthy’s he recognises the lawyer who questioned the men. Dowling later admits suggesting they would lose nothing by testifying.", "lawyer"),
    ]);
  way("Gloucester", upton, [[151,491],[147,460],[170,418]]);
  way(upton, "Dunstable", "XI.2–9 follows Sophia across the Severn and on to an unnamed inn. The coach journey goes by in a sentence. XII.13 supplies her earlier departure from Dunstable.");
  way(upton, "Coventry", [[295,369],[321,294],[373,281],[431,181],[477,165]]);
  way("Coventry", "Daventry", [[606,125],[654,175],[692,181]]);
  way("Daventry", stratford, [[761,275],[828,316]]);
  way(stratford, "Dunstable", [[915,414],[995,447]]);
  way("Dunstable", "St Albans", [[1080,576],[1106,588]]);
  way("St Albans", "Barnet", [[1160,659],[1192,675]]);
  way("Barnet", "London", [[1229,751],[1226,785]]);
  way("St Albans", "London", "XII.13 puts the coach two hours ahead. XI.9 has already brought Sophia to London without naming any more stops.");

  // A turn along the margin connects scenes within a single inset. Never
  // run a road between an unprojected setting and a town on the main map.
  const gaps = new Map([
    [brook, "After the fruitless search Tom sets out for Bristol and loses his way. VII.2 and VII.10 leave the intervening ground open."],
    [officers, "VIII.8 and X.9 bring Tom and then Sophia to Gloucester. Their earlier inn is unnamed."],
    ["Gloucester", "Tom and Partridge follow a track towards the hills. The house has no secure position."],
    [hill, "The host is asked to direct Partridge to Upton in IX.2. His route is not specified."],
    [home, "The narrative leaves years uncharted between the inquiry and the travellers’ reappearances in VIII.6 and IX.7."],
    ["Worcester", "The road by the wood and the site of the attack are uncertain. Tom brings Mrs Waters to Upton in IX.2."],
    [upton, "The story changes setting. Western turns back after the hunt, Mrs Waters travels via Bath and Tom takes the post road."],
    [manor, "X.9 reconstructs the outward journeys from the estate. XV.6 explains what later brought Western to London."],
    [chapel, "XVIII.13 brings the couple back to Somerset without naming the stages of their journey."],
    [pic, "Western yields his country seat in XVIII.13. His later visits are described without a route."],
  ]);
  for (const r of routes.slice(2)) {
    for (const [i, to] of r.stops.slice(1).entries()) {
      const from = r.stops[i];
      if (passages.some(p => p.from === from && p.to === to)) continue;
      const x = settings.get(from), u = settings.get(to);
      if (!x || !u || (x !== u && (x < 884 || u < 884))) {
        assert.ok(gaps.has(from), from + " → " + to);
        way(from, to, gaps.get(from));
      } else {
        const y = anchors[from][1], v = anchors[to][1];
        const a = x + (x === 884 ? 15 : -15), b = u + (u === 884 ? 15 : -15);
        const via = x === u ? [[a, y + Math.sign(v - y) * 10], [a, v - Math.sign(v - y) * 10]] :
          [[a, y], [b, v]];
        passages.push({ from, to, directed: true, via, mode: "land" });
      }
    }
  }

  const [ux, uy] = anchors[upton];
  // Two paper rules keep the map beneath the cut corners and leave the
  // inset backgrounds white on the ink plate.
  function inset(x, y, right, bottom, cut) {
    return [0, 4].map(i => shape([
      [x+cut,y+i], [right-cut,y+i], [right-i,y+cut], [right-i,bottom-cut],
      [right-cut,bottom-i], [x+cut,bottom-i], [x+i,bottom-cut], [x+i,y+cut],
    ], "interior", i ? paper : "#e8c788"));
  }
  const scene = group(
    inset(30,219,171,322,12),
    inset(765,457,950,621,14), line([[779,496],[936,496]], 1.3),
    inset(30,652,199,929,14), inset(209,652,729,929,20), inset(739,652,1086,929,14),
    line([[43,696],[186,696]], 1.3), line([[752,696],[1073,696]], 1.3),
    Object.values(estimates).map(([x,y]) => group(
      shape([[x,y-10],[x+8,y],[x,y+10],[x-8,y]], "metal", red),
      shape(ring(x,y,3), "interior", paper))),
    place(group(bed(-38,-23,{ scale: 5, blanket: red }), person(65,-23,{ scale: 5, dress:"gown", pose:"bow", flip:true, tint:green }),
      line([[-119,-22],[83,-22]], 1.9)), ux - 90, uy - 55, { scale: .56 }),
    rider(666,97,{ scale: 2.8, gait: "gallop", hat:"brim", tint:blue }),
    carriage(981,157,{ scale:3.15, horses:6, tint:red }),
    line([[907,160],[1314,160]], 1.5),
    muff(555,522),
    // Three arguments before one justice, separated in reading order.
    [713,718].map(y => line([[225,y],[713,y]], y === 713 ? 1.7 : .7)),
    person(249,848,{ scale:5, pose:"point", tint:ochre }),
    person(386,848,{ scale:5, pose:"bow", tint:blue }),
    person(524,848,{ scale:5, dress:"gown", pose:"reach", tint:green }),
    chair(696,848,{ scale:5, flip:true, back:14 }),
    person(696,848,{ scale:5, pose:"sit", dress:"robe", flip:true, tint:brown }),
    line([[226,849],[713,849]], 1.9)
  );
  label("Susan checks", 100, 240, 15);
  label("the bed", 100, 258, 15);
  label("Edge Hill", 632, 302, 16, "range", -30);
  label("Cotswolds", 313, 580, 16, "range", -45);
  label("Chilterns", 1029, 590, 16, "range", -20);
  label("Malvern Hills", 91, 396, 17, "range", -83);
  label("Severn", 248, 471, 18, "river", -54);
  label("Thames", 1317, 872, 19, "river");
  label("Tom rides post", 763, 64, 16);
  label("Sophia’s coach", 1117, 199, 21, "polity");
  label("Two hours ahead at St Albans", 1117, 229, 17);
  label("Eleven miles for six", 532, 188, 16, "warning");
  label("X.5 · A name in pencil", 571, 244, 20, "polity");
  label("Sophia Western", 535, 532, 25, "plain", -6);
  label("Road scenes", 858, 481, 16, "polity");
  label("Somerset scenes", 115, 678, 14, "polity");
  label("London scenes", 912, 678, 16, "polity");
  label("X.7 · Who sent the muff?", 469, 685, 23, "polity");
  label("Fitzpatrick", 318, 777, 16);
  label("In Tom’s hand", 318, 806, 14);
  label("Partridge", 450, 777, 16);
  label("On the floor", 450, 806, 14);
  label("Susan", 604, 777, 16);
  label("By Sophia’s order", 604, 806, 14);
  label("A charge of theft", 305, 891, 16, "warning");
  label("The discovery", 459, 891, 16, "plain");
  label("Tom goes free", 617, 891, 18, "polity");
  label("The smith takes his time", 1145, 455, 16);
  const limits = "Town marks use modern GeoNames centres (CC BY 4.0). Upton upon Severn and Stony Stratford are possible identifications. The paths connect episodes schematically. The three scene panels group settings in Somerset, on the road and in London. Pins there identify houses and other settings for the reader. The scale applies only to the town map.";
  const relief = "Natural Earth supplies the rivers and estuary. The Malverns follow the End to End walk. The other scarps use Mapzen Terrain Tiles (EU-funded Copernicus EU-DEM). Mazard Hill remains unlocated.";
  return { name: "The signed muff", anchors, scene, passages, sources: mapSources, land: { ...terrain(frame), roads },
    note: "At Upton, Tom walks into the kitchen holding the muff. The justice is ready to commit him. Read the hearing below from left to right. Partridge accounts for the discovery. Susan supplies the order that explains it. The pictures imagine the bed, the muff and the speakers. " + limits + " " + relief,
    geography: { chart: "land", cartouche: [212,71], compass: [1290,365], climate: "none",
      scale: { ...fit.scale, label: "15 miles at 52° N" } },
    places: { settlements, estimates, titles, regions: {
      "At the inn": [36,214,824,489], "The hearing": [200,643,539,296],
      "Somerset scenes": [23,644,184,293], "London scenes": [731,644,363,293],
      "Road scenes": [758,450,200,178], "The last posts": [787,302,589,604], "On the road": [143,26,1231,888],
    } },
    books: books(limits + " The coach’s lead appears only in Tom’s account in XII.13. The two pursuits occupy the same stretch of time.", routes, urls),
  };
}

function draw(suffix, { anchors, ...sheet }) {
  const id = companion + suffix;
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  const { spec } = writeSheet(dir, { id, ...common, ...sheet });
  if (anchors) {
    // The kit checks literal positions. Reuse each anchor in the final
    // place, road and route descriptions so the centres stay together.
    const names = new Map(Object.entries(anchors).map(([name, xy]) => [xy, name]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    for (const name of Object.keys(sheet.places.estimates)) sheet.places.estimates[name] = name;
    for (const road of sheet.land.roads) road.points = road.points.map(p => names.get(p) ?? p);
    writeJSON(path.join(dir, "places.json"), sheet.places);
    writeJSON(path.join(dir, "land.json"), sheet.land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert.ok(bytes < limit, id);
  console.log(id, bytes, "of", limit);
}

function timeline() {
  const evidence = reading(
    "I.3–4, 6 and II.2, 6 · the bed, Jenny’s confession and Partridge’s hearing",
    "III.2, 4 and IV.3, 8, 13–14 · the gamekeeper, the canal, Molly, Sophia and the muff",
    "V.4–9 and VI.7, 11–12 · Salisbury news, the sickroom, banishment and the missing bills",
    "VII.2, 5, 10–12 and VIII.6, 8–11 · the Bristol plan, the bottle and the barber",
    "IX.2, 7 and X.2, 5–7, 9 · Mrs Waters, the signed muff and Sophia’s escape",
    "XI.2–3, 9–10 and XII.2–4, 6, 8–11, 13–14 · the cousins, the second pursuit and the post road",
    "XIII.2, 7, 10–11 and XIV.6–9 · Bellaston, Anderson and the appeal to old Nightingale",
    "XV.5–6, 8–10 and XVI.2, 4–6, 8–10 · two marriage proposals, Hamlet and Fitzpatrick’s wound",
    "XVII.5–6, 8–9 and XVIII.2–5 · the prison visits, the bills and Square’s letter",
    "XVIII.7–13 · Summer, Bridget, the withheld letter, discharge and the two families"
  );
  const tracks = [
    ["sophia", "Sophia", "Choice and pursuit", red],
    ["susan", "The messengers", "Jenny, Susan and Mrs Miller", green],
    ["hearing", "Judgement", "Allworthy and the justices", ochre],
    ["tom", "Tom", "Risk and repair", blue],
    ["partridge", "Companions", "Partridge and Nightingale", "#6b4c86"],
    ["rivals", "Rivals", "Blifil and the suitors", "#874251"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  // The hearing keeps its original event names and addresses. Leave extra
  // space for quick changes of speaker and two distinct chains of evidence.
  const upton = [
    ["call", 2, "sophia", "Call Tom", "18924–18933", "Mrs Honour tells Sophia that Tom is in the house. Sophia wants to see him at once."],
    ["empty", 3, "susan", "The bed is empty", "Empty bed", "At Sophia’s request Susan slips into Tom’s room. She comes back to say that he is out of bed. She cannot tell from the bed where he is."],
    ["pin", 4, "sophia", "A name in pencil", "A message", message],
    ["order", 5, "susan", "Into his bed", "19074–19078", "Susan takes the commission. If Tom overlooks the muff in bed, she must find a way to bring it to his attention in the morning."],
    ["gone", 6, "sophia", "Back in the saddle", "19080–19083", "Having paid for her maid’s food and for what she might have eaten herself, Sophia leaves."],
    ["floor", 8, "partridge", "On the floor", "19152–19158", finding, "discovery"],
    ["quilt", 7, "tom", "Off the quilt", "19154–19156", "Tom comes back to bed in the dark. His leap sweeps the muff to the floor. Fielding supplies this detail only after Partridge calls attention to it."],
    ["read", 9, "tom", "Sophia Western", "19159–19169", "Tom reads the name on the paper. The narrator declines to test whether the muff alone would have been enough. Sophia is already gone.", "discovery"],
    ["kitchen", 10, "tom", "In his hand", "19280–19283", "Tom walks into the kitchen still carrying the muff. Western is looking for his daughter."],
    ["supple", 11, "hearing", "Supple knows it", "19292–19304", "Parson Supple has often seen Sophia wear the muff. Western calls on the company to observe that Tom has it."],
    ["theft", 12, "hearing", "A felony?", "19356–19359", "Fitzpatrick turns a father’s search for his daughter into a charge of theft. Possession will do for proof, he says."],
    ["commit", 13, "hearing", "Ready to sign", "19356–19366", charge],
    ["found", 14, "partridge", "Where he found it", "19368–19370|19163–19165", "Tom wins a hearing. Partridge can account for the discovery. At the bedside he admitted he could not explain how the muff came there.", "revelation"],
    ["susan", 15, "susan", "Sophia sent it", "Witness", instruction, "revelation"],
    ["free", 16, "hearing", "Acquitted", "19374–19382", "Susan’s account reverses the justice’s decision. He acquits Tom. " + motive, "revelation"],
    ["keep", 17, "tom", "He keeps the muff", "19384–19391", "Western rushes off after his daughter and forgets to ask for the muff. Tom keeps it."],
    ["pursuit", 18, "tom", "After Sophia", "19393–19399", "Tom pays his bill and sets out with Partridge in pursuit of Sophia."],
    ["road", 1, "sophia", "From Gloucester", "Earlier that night", "After the hearing Fielding explains how Sophia came to Upton. Leaving Gloucester around eleven, she took less than four hours on the Worcester road."],
  ];
  // Give each scene a position in the story. The first citation tells us
  // when the reader learns of it. Preserve the narrator’s small reversal
  // when explaining how the muff reached the floor.
  const rows = [
    ["hidden", 1, "susan", "The hidden child", "33781–33791",
      "Jenny’s mother takes Bridget’s baby home. Jenny puts him in Allworthy’s bed the evening he returns. Only Mrs Waters’s account near the end supplies this beginning.", "birth"],
    ["foundling", 2, "hearing", "Between the sheets", "Foundling|Ward",
      "Allworthy finds a sleeping child in his bed. By the next morning he has decided to bring the boy up himself. His decision precedes the search for a mother.", "discovery"],
    ["admit", 3, "susan", "Jenny admits it", "1453–1476",
      "Deborah remembers Jenny’s visits to nurse Bridget. Summoned before the housekeeper, Jenny accepts the charge. For years the household takes her word for it."],
    ["heir", 4, "rivals", "Bridget’s son", "Heir",
      "Eight months after her marriage Bridget bears a son. The house now has a young Blifil as well as Thomas, Allworthy’s godson.", "birth"],
    ["sentence", 5, "partridge", "Annuity lost", "3199–3207|Sentence",
      "The schoolmaster denies paternity. Allworthy accepts the evidence against him and takes away his annuity. The man he condemns will one day be Tom’s companion."],
    ["bird", 8.5, "sophia", "A bird set loose", "5355–5389|5398–5404",
      "At about thirteen Sophia loses the tame bird Tom raised for her. Blifil lets it go. A branch breaks under Tom as he tries to reach it. The story of the canal is a look back."],
    ["cover", 7, "tom", "George protected", "4060–4076",
      "Tom fears a beating less than he fears giving away Black George. Allworthy has promised to let someone else question him in the morning."],
    ["betray", 8, "rivals", "Blifil names him", "4330–4344",
      "Young Blifil repeats what Tom told him in confidence about the gamekeeper. Tom says his promise bound him to keep the other man’s part in the trespass secret."],
    ["yard", 9, "tom", "The churchyard", "6170–6202",
      "Tom jumps the wall and scatters the crowd attacking Molly Seagrim. Once his anger subsides, he covers her with his coat and calls for a side-saddle."],
    ["catch", 10, "sophia", "A broken arm", "Rescue|6900–6916",
      "Sophia’s riderless horse alarms Western. Tom has caught her and takes the injury himself. She reads his delight at the exchange as courage."],
    ["kiss", 11, "susan", "Honour’s tale", "7087–7102",
      "Sophia has given the muff to Honour. Hearing how Tom kissed it again and again, she asks whether he knew whose it was."],
    ["fire", 12, "sophia", "Out of the fire", "7661–7678|7686–7701",
      "Sophia has taken back the muff. When it interferes with her playing, Western throws it into the fire. Tom watches her snatch it out."],
    ["rug", 13, "tom", "Square exposed", "Rug",
      "A rug falls beside Molly’s bed. Square is crouching behind it, a startling discovery for the young man who had felt bound to her.", "discovery"],
    ["errand", 14, "hearing", "Send Blifil", "Delegation",
      "The attorney from Salisbury wants Allworthy himself. Too ill to see anyone, Allworthy sends his nephew to hear the private message."],
    ["news", 15, "rivals", "Death at Salisbury", "News",
      "Blifil tells the company his mother died at Salisbury. At this point the reader knows the attorney had a message and has heard only the news of her death.", "death"],
    ["joy", 16, "tom", "The fever breaks", "8681–8698|8724–8730",
      "The doctor pronounces Allworthy out of danger. Tom drinks and sings with wild delight. The question of what he was celebrating will outlast his guardian’s illness."],
    ["refusal", 17, "sophia", "Refusing Blifil", "10276–10294",
      "Sophia’s plea to her father leaves no room for doubt about her feelings. Western threatens to withhold every penny if she refuses his choice."],
    ["exile", 18, "hearing", "Sent away", "Banishment|10783–10798",
      "Allworthy calls for a defence but suppresses the part of the accusation that touches himself. Tom accepts blame before he has understood the case against him."],
    ["lost", 19, "tom", "George pockets it", "Loss|10947–10961",
      "At the brook Tom searches for the pocket-book he threw away without looking inside. George helps while holding the missing property. Tom trusts him with a letter."],
    ["tears", 20, "sophia", "Two keepsakes", "11864–11870",
      "Sophia retreats to her room. She cries over the letter from Tom and the muff, bringing together a declaration in words and one she knows only from Honour’s story."],
    ["wrong", 21, "tom", "Away from Bristol", "Bristol plan|Diversion|12607–12617",
      "Tom wants to go to sea. A stranger explains that his road takes him away from Bristol, towards Gloucester. The Quaker recommends a night’s stop at a nearby public house."],
    ["bottle", 22, "rivals", "Northerton’s blow", "12902–12912|Northerton",
      "Tom offers to serve against the rebels as a volunteer. After dinner Northerton throws a bottle at Tom’s head. The lieutenant intervenes before the ensign can leave."],
    ["benjamin", 23, "partridge", "Benjamin’s offer", "14709–14720|Benjamin|14749–14784",
      "The barber Benjamin is Partridge. His proposal to join Tom owes something to an auspicious dream. He offers money too, but Tom accepts only his company.", "discovery"],
    ["bell", 24, "tom", "The Bell", "Bell|Dowling|15125–15135",
      "Among the diners at Gloucester is the Salisbury attorney. The clock strikes five when Tom leaves, hours before Sophia departs from the same city."],
    ["flight", 24.5, "sophia", "Midnight escape", "19595–19602|19725–19737",
      "Sophia slips out of the house. By daybreak she and Honour have reached Hambrook. X.9 returns to this after the scene at Upton."],
    ["hill", 25, "partridge", "The old man’s tale", "15584–15610|Man of the Hill",
      "Tom asks his host why he has withdrawn from society. The Man of the Hill starts his story with a birth in Mark in 1657. The journey pauses while he speaks."],
    ["escape", 26, "susan", "Before daybreak", "Mrs Waters|18207–18214",
      "Mrs Waters and Northerton leave Worcester on foot at five. It is the ensign who says he has been told their road leads to Hereford. They leave it for a wood."],
    ["rescue", 27, "tom", "To Upton", "17298–17304|Upton|18215–18234",
      "After the attack at the foot of Mazard Hill, Tom follows his host’s directions and helps Mrs Waters over the stiles to Upton. The narrator explains her route later."],
    ["mistake", 29.5, "rivals", "The wrong wife", "18475–18492|Rooms",
      "Fitzpatrick finds Tom with a woman he takes for his missing wife. Maclachlan corrects the mistake, and Mrs Waters remembers the door between the two rooms."],
    ...upton.map(([id, t, ...rest]) => [id, 28 + t, ...rest]),
    ["lane", 34.5, "sophia", "A fall in the dark", "20050–20065|20087–20112",
      "Across the Severn a second party overtakes Sophia. She falls while producing a handkerchief for the stranger. Daylight reveals her cousin Harriet."],
    ["hunt", 47, "rivals", "The hounds", "21898–21914|21966–21976|22015–22029",
      "Western chooses the Worcester road, hears the hunt and forgets the purpose of his ride. The next morning he turns back towards Somerset."],
    ["gilt", 48, "partridge", "A bill falls out", "22230–22247|Gilt|22302–22318",
      "The finder shows Tom Sophia’s gilt pocket-book. Partridge picks up the paper that drops out. They walk over three miles with the finder to the spot where Sophia lost the book.", "discovery"],
    ["cousins", 49, "sophia", "Harriet joins her", "Cousins|20354–20365",
      "At the inn Harriet gives up her plan of going to Bath. The cousins will travel to London together after a night’s rest."],
    ["sleep", 50, "tom", "Nine hours", "22637–22645|22884–22892", sleep],
    ["coach", 51, "sophia", "A missing £100", "21488–21523",
      "About to take the coach, Sophia misses the bill her father gave her. She thinks of her fall in the dark. In XII.4 the finder will take Tom to the spot where the book fell."],
    ["guide", 52, "partridge", "The same guide", "23037–23046|23066–23075|23102–23108",
      "Partridge gets a mount and Tom rides on Sophia’s side-saddle. Her guide takes them back to the inn they have been trying to find. Dowling is there."],
    ["slip", 52.5, "rivals", "Dowling’s slip", "23201–23221",
      "Over wine the attorney speaks of Tom’s uncle Allworthy. Tom insists that the two are unrelated. Dowling already knows otherwise."],
    ["detour", 53, "tom", "Eleven for six", "23392–23399|Detour",
      "The guide doubts they are on the right road for Coventry. Tom has ridden eleven miles in place of six by the time he gets there."],
    ["lead", 54, "sophia", "Two hours ahead", "Post|Relay", ahead],
    ["dinner", 55, "partridge", "Mutton after all", "23854–23864|23982–23986",
      "Tom counted on the coach stopping for dinner. The people who actually finish a shoulder of mutton at St Albans are Tom and Partridge."],
    ["gift", 56, "tom", "Two guineas", "Barnet|24022–24039|24064–24086",
      "Beyond Barnet the pistol turns out to be empty. Tom gives the would-be robber money for his family, keeping back Sophia’s hundred pounds."],
    ["london", 56.5, "sophia", "Second evening", "Coach|21646–21652",
      "Ninety miles by coach in two days bring the party to London. Sophia spends the evening with Harriet. The next book goes back to Upton."],
    ["miss", 57.5, "tom", "Ten minutes late", "24352–24377",
      "A footman knows the lodging and takes Tom there. Sophia has left about ten minutes before. Neither the maid nor Harriet will tell him where she went."],
    ["mask", 59, "rivals", "Bellaston unmasked", "25326–25349",
      "Tom follows a chair to a house near Hanover Square. The face under the mask is Bellaston’s. She promises a meeting with Sophia on condition he then says goodbye.", "revelation"],
    ["anderson", 60, "susan", "Anderson’s thanks", "25701–25722|25766–25776",
      "The man who recognises Tom in Mrs Miller’s house is her cousin Anderson. He can thank Tom for saving his family without telling her he tried to rob him."],
    ["restore", 61, "sophia", "In the mirror", "25787–25808|Restoration",
      "A disturbance at the play sends Sophia home early. She first sees Tom reflected in the drawing-room glass. He can now give her back the gilt book in person."],
    ["nancy", 62, "susan", "Nancy’s letter", "26983–27010",
      "Mrs Miller shows Tom the letter young Nightingale left for her pregnant daughter. His father expects him to court an heiress."],
    ["bluff", 63, "tom", "Already married?", "27277–27290|Bluff|Correction",
      "On the son’s suggestion, Tom tells old Nightingale the wedding has taken place. Young Nightingale later has to tell his uncle the truth."],
    ["tip", 63.5, "susan", "Harriet writes", "28503–28513|28531–28539|28559–28576",
      "Hoping to regain favour with her family, Harriet tells her aunt where Sophia is staying. Western calls for his boots. We learn how he found Sophia after seeing him burst in."],
    ["interrupt", 64, "rivals", "Fellamar thwarted", "28285–28298|London rescue",
      "Bellaston has arranged to put help out of earshot. Western’s arrival breaks up Fellamar’s assault. Sophia recognises her father’s voice."],
    ["pic", 65, "sophia", "To Piccadilly", "28475–28484|29733–29746",
      "A hackney-coach takes Sophia from Bellaston’s to her father’s rooms. The account of her arrival waits until the next book."],
    ["wedding", 66, "partridge", "Nancy marries", "28989–28996|Wedding",
      "Mrs Miller and Tom accompany Nancy and young Nightingale to Doctors’ Commons. Later the sound of her daughter’s married name delights Mrs Miller."],
    ["proposal", 67, "tom", "A way out", "Proposal|29169–29192",
      "Nightingale recommends offering marriage as the surest way of ending the affair with Bellaston. He dictates the proposal and Tom signs it."],
    ["aunt", 68, "sophia", "Her aunt’s care", "30287–30297|30306–30310",
      "Mrs Western announces she will take Sophia to her own lodgings. The squire, once again on good terms with his sister, puts Sophia in her charge."],
    ["play", 69, "partridge", "Hamlet and the ghost", "30434–30446|Play|30579–30586",
      "Partridge is frightened by Garrick’s response to the ghost. In the same gallery Mrs Fitzpatrick makes an appointment with Tom for the next day."],
    ["arrival", 69, "hearing", "An arrival in town", "30703–30710",
      "Fielding dates the arrival of Allworthy and Blifil in London by what Tom is doing at that very moment. He is at the play with Partridge."],
    ["paper", 70, "rivals", "His own hand", "30907–30919",
      "Bellaston hands Tom’s written proposal to Mrs Western. She allows the aunt to show it to Sophia if the occasion arises."],
    ["fight", 71, "tom", "A drawn sword", "31185–31199|Fight",
      "Outside Harriet’s new rooms Fitzpatrick strikes Tom and draws his sword. Tom wounds him. Fellamar’s men seize Tom at the scene."],
    ["gate", 72, "hearing", "The Gatehouse", "31216–31226|Gatehouse",
      "The officer hands Tom to a constable. A surgeon’s opinion that Fitzpatrick will die leads the justice to commit Tom to prison."],
    ["visit", 73, "partridge", "Two friends", "31932–31940|32031–32051",
      "Mrs Miller will carry a letter to Sophia. Her son-in-law Nightingale will look for people who saw the fight. The prisoner has two friends working on different problems."],
    ["delivery", 74, "susan", "Left on the table", "32096–32107|32123–32142",
      "Mrs Miller tells Sophia how Tom helped her cousin and her daughter. Sophia reads Tom’s letter twice once Mrs Miller is gone, but his explanation baffles her."],
    ["veto", 75, "sophia", "No to Fellamar", "32492–32508",
      "Sophia refuses another arranged match. Her aunt says she will take her back to her father the following morning."],
    ["sailors", 76, "partridge", "Near Aldersgate", "32544–32551|32568–32587",
      "Nightingale traces two sailors to a tavern. Both say Tom struck first. He reports the damaging testimony to Tom and mentions a third man who questioned them."],
    ["visitor", 77, "susan", "An Upton visitor", "Visitor|32661–32696",
      "Mrs Waters leaves Fitzpatrick with his nurse and visits Tom in prison. She believes her patient’s prospects are considerably better than the surgeon suggested."],
    ["alarm", 78, "partridge", "His mother?", "Alarm",
      "Partridge recognises Mrs Waters and learns she was the woman with Tom at Upton. Still trusting the old accusation, he tells Tom she is his mother."],
    ["bills", 79, "hearing", "Five bills", "33016–33019|33027–33043",
      "Calling on old Nightingale to reconcile father and son, Allworthy sees George. He recognises the five bills George wants invested. Together they are worth £500.", "discovery"],
    ["square", 80, "susan", "Square’s letter", "33223–33241",
      "Square writes as a dying man. Tom alone showed genuine concern during the illness, he says. His extravagance came from joy at the news of recovery.", "revelation"],
    ["lawyer", 81, "partridge", "The third man", "33349–33368",
      "Nightingale recognises Allworthy’s lawyer as the man at the tavern. Mrs Miller had assumed Allworthy himself sent the lawyer there. Allworthy is astonished.", "revelation"],
    ["denial", 82, "susan", "Partridge cleared", "Denial",
      "Waters gives Allworthy her maiden name of Jones and denies that the man he punished fathered the child."],
    ["parents", 83, "hearing", "Summer and Bridget", "Father|Mother|33781–33791",
      "Waters names Summer as the father and Allworthy’s own sister Bridget as the mother. The admission that she carried the child to his bed stands.", "revelation"],
    ["dowling", 84, "rivals", "A letter withheld", "Message|Motive|34141–34148",
      "Dowling confirms Bridget’s dying message and says he gave the letter to Blifil. The narrator attributes his silence to Blifil’s promises. Allworthy demands the letter.", "revelation"],
    ["release", 85, "tom", "Discharged", "34607–34613|34651–34669",
      "Fitzpatrick takes the blame. Fellamar and the Irish peer help secure Tom’s release. The magistrate acts on two surgeons’ sworn assurance that the danger has passed."],
    ["liberty", 86, "sophia", "A father’s limit", "34278–34289|34339–34348",
      "Sophia tells Allworthy that she would never marry without her father’s permission. Allworthy tells Western why that gives him no right to choose for her."],
    ["turn", 87, "rivals", "Western turns", "34360–34376",
      "As soon as he hears that Allworthy intends to make Tom his heir, the squire takes to praising the very man he pursued."],
    ["reunion", 88, "hearing", "Uncle and nephew", "Reunion|34488–34505",
      "Allworthy embraces the nephew he cast out. He asks one thing of Tom in return. Sophia’s own decision must stand, whatever it is."],
    ["brother", 91, "rivals", "Blifil confesses", "34681–34694|34759–34783",
      "Tom brings Allworthy’s order that Blifil quit the house. He forgives his half-brother and offers him money. Blifil gives up his denial, confesses and begs pardon.", "revelation"],
    ["time", 92, "sophia", "Proof takes time", "34907–34943",
      "Sophia can accept Tom’s explanation of the letter to Bellaston and still question his behaviour since Upton. Only time can prove a change of heart."],
    ["consent", 93, "tom", "Her hand", "35019–35052",
      "Western demands that Sophia give Tom her hand at once. She agrees to the next morning and, asked if she regrets it, stands by her promise."],
    ["chapel", 94, "hearing", "The chapel", "Chapel|35169–35178",
      "Allworthy, Western and Mrs Miller attend the private marriage at Doctors’ Commons. At dinner Western’s toast tells the guests what they have already heard."],
    ["pension", 97, "rivals", "Blifil’s allowance", "35200–35209",
      "Allworthy refuses to see Blifil again but yields to the couple’s request for an allowance. Tom privately adds to the £200 a year."],
    ["school", 98, "partridge", "Teaching again", "Agreement",
      "Tom grants Partridge £50 a year. The school is thriving. Marriage to Molly Seagrim is still under discussion."],
    ["estate", 99, "sophia", "The nursery", "Estate|Children",
      "The newlyweds return to the country within two days. Western gives Tom the seat and much of the estate. At a later glimpse of the nursery there are two children."],
  ];
  const roman = "I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII".split(" ");
  function episode(book, chapter) {
    return book === 18 && chapter >= 6 ? 10 : Math.ceil(book / 2);
  }
  const events = rows.map(([id, t, track, name, keys, note, kind = "milestone"]) => {
    const src = cite(keys, note);
    const [, book, ch] = src.locator.match(/^Book (\d+), ch\. (\d+)/);
    return { id, t, track, name, date: roman[book - 1] + "." + ch, kind, major: true, books: [title],
      segment: "story", ...src, refs: refsFor(src.locator, episode) };
  });
  const lineNo = e => +e.locator.match(/lines (\d+)/)[1];
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  // A disclosure belongs to its first telling even if another cited passage explains it.
  events.sort((a, b) => lineNo(a) - lineNo(b)).forEach((event, i) => { event.readingOrder = i + 1; });
  const links = [
    ["hidden", "foundling", "The placement", "Jenny describes putting the baby where Allworthy found him."],
    ["cover", "betray", "The secret", "Blifil turns the confidence Tom placed in him into evidence against George."],
    ["kiss", "fire", "Recovered twice", "Honour’s story precedes Sophia reclaiming the muff and rescuing it from the fire.", "foreshadow"],
    ["errand", "news", "The substitute", "By sending Blifil to see the messenger Allworthy depends on his nephew for an account of Bridget’s death."],
    ["order", "susan", "Who sent it", "Susan received her orders directly from Sophia. Repeating them to the justice explains the presence of the muff."],
    ["floor", "found", "Where it lay", "Partridge can describe the discovery he made in Tom’s room."],
    ["kitchen", "commit", "Possession", "The justice sees the muff in Tom’s hand and asks for a commitment."],
    ["susan", "free", "The verdict turns", "The justice reverses his decision on hearing Susan."],
    ["nancy", "bluff", "An errand for Nancy", "The letter Mrs Miller shows Tom sends him to Nightingale, who proposes an appeal to his father."],
    ["proposal", "paper", "A signed offer", "Bellaston can now produce a declaration of love in the writer’s own hand."],
    ["fight", "gate", "An opinion on the wound", "The surgeon expects Fitzpatrick to die. The justice acts on his evidence."],
    ["visitor", "alarm", "Recognition", "Partridge recognises the visitor and rediscovers an old mistake."],
    ["denial", "parents", "The family named", "Clearing Partridge opens the question of who did father the child."],
    ].map(([from, to, label, note, kind = "causal"]) => ({ from, to, label, note, kind, books: [title],
    refs: [...new Set([...byId[from].refs, ...byId[to].refs])], locator: byId[from].locator + " · " + byId[to].locator }));
  const routes = [];
  function follow(key, name, time, note, stops) {
    const visits = stops.map(([id, text]) => {
      const { name: place, date: label, locator } = byId[id];
      return { id: key + "/" + id, place, label, locator, note: text, refs: byId[id].refs };
    });
    routes.push({ name, time, note, refs: [...new Set(visits.flatMap(v => v.refs))], visits, stops: visits.map(v => v.place) });
  }
  follow("muff", "The muff", "X.5–7",
    "A name reaches Tom too late for a meeting. The story of how it came to him reaches the justice in time.", [
      ["pin", "The name on the paper will identify Sophia even if Tom fails to recognise the muff."],
      ["order", "Susan has two chances to make the message reach him, at night and in the morning."],
      ["quilt", "The narrator leaves out the actual delivery. Its result is waiting on the quilt."],
      ["floor", "Partridge’s impulse to pocket the thing would have ended its journey here."],
      ["read", "Tom has the right name at last, but the woman herself is gone."],
      ["kitchen", "Tom carries the very thing that will make him look guilty."],
      ["theft", "Fitzpatrick treats possession as sufficient proof of a crime."],
      ["commit", "The parson swears to Western’s ownership. The justice calls for a document to sign."],
      ["found", "An account of finding the muff does not establish permission to have it."],
      ["susan", "Only the maid heard the instructions from the sender herself."],
      ["free", "The justice treats Susan’s information as decisive on the same facts of possession."],
      ["keep", "The father who claimed the property forgets it in his haste to leave."],
    ]);
  follow("family", "Bridget’s message", "I–II, V, XII and XVIII",
    "Begin with the explanation Fielding kept until the end. Follow the places where the truth could have come out earlier, including a slip on the road to Coventry.", [
      ["hidden", "Jenny’s account separates the birth, the hiding of the child and the arrangement for him to be found."],
      ["foundling", "Allworthy has a child to provide for before he has a story of the child’s birth."],
      ["admit", "Deborah has what sounds like a complete confession. The difficulty is what Jenny has agreed to conceal."],
      ["heir", "The new son of the Blifils grows up beside another son of Bridget’s."],
      ["sentence", "Accepting Jenny’s maternity leaves Allworthy open to a second mistaken identification."],
      ["errand", "The man entrusted with Bridget’s last words cannot see her brother in person."],
      ["news", "Allworthy’s nephew reports a death. The disclosure about another nephew has yet to reach him."],
      ["slip", "Tom himself corrects Dowling when the lawyer calls Allworthy his uncle."],
      ["alarm", "Partridge’s recognition brings the old accusation back just as it threatens Tom most."],
      ["denial", "The same speaker who once confirmed the charge now rules out the schoolmaster."],
      ["parents", "Naming Bridget changes both boys’ relationship to each other and Tom’s to his guardian."],
      ["dowling", "The attorney supplies independent evidence of what Bridget intended her brother to learn."],
      ["reunion", "A message once stopped at the sickroom at last brings Tom into his uncle’s arms."],
      ["brother", "The last errand is Tom’s. He chooses his own words to tell Blifil what his uncle has decided."],
      ["pension", "Tom keeps his promise to help the brother who kept him from knowing his family."],
    ]);
  follow("road", "One chase told twice", "VII–XIII",
    "Watch the inn change hands. Tom arrives first, Sophia leaves first, and Western loses the trail altogether. In chapter order the reader reaches London ahead of Tom.", [
      ["wrong", "A proposed voyage gives way to a night on the Gloucester road."],
      ["bottle", "The blow delays Tom and makes room for another travelling companion."],
      ["benjamin", "The meeting with the barber gives the pursuit its second voice."],
      ["bell", "Tom’s departure at five precedes the delayed account of Sophia’s night ride."],
      ["hill", "As the two men listen, the narrative moves back to the seventeenth century. The journey pauses for the story of a lifetime."],
      ["escape", "While the travellers are still in the hills, a second pair sets out on foot from Worcester."],
      ["rescue", "The inn comes into the story as a place of safety for a stranger Tom has met on the hill."],
      ["road", "The Worcester road brings Sophia to Tom. The narrator saves this explanation until after the hearing."],
      ["mistake", "Fitzpatrick is already searching the inn for the woman Sophia is about to meet on the road."],
      ["gone", "Sophia leaves behind evidence that will occupy the next two chapters."],
      ["pursuit", "Partridge will have to follow on foot. Western has only a few minutes’ start."],
      ["hunt", "The father in pursuit becomes a sportsman as soon as he hears the pack."],
      ["cousins", "A night at the inn changes the company in which Sophia will reach London."],
      ["guide", "The horses and even the side-saddle have made this journey before."],
      ["detour", "An error on the approach to Coventry turns a six-mile leg into eleven."],
      ["lead", "Tom cannot catch a party at dinner when the meal is waiting for it in London."],
      ["dinner", "The meal Tom expected to delay his quarry now delays the pursuers themselves."],
      ["london", "The narrator counts ninety miles in the coach and offers almost no intervening action."],
      ["miss", "What was two hours at the relay has become ten minutes at a London door. The intervals are measured at different places."],
    ]);
  follow("bills", "Two pocket-books", "III, VI, XI–XIII and XVIII",
    "The books go missing from different pockets. Tom never sees how much he threw away. He knows to the pound what he must return to Sophia.", [
      ["cover", "Remember what Tom once risked to keep the gamekeeper out of trouble."],
      ["betray", "Blifil can supply George’s name only because Tom trusted him."],
      ["lost", "George conceals Tom’s own book while helping him comb the meadow."],
      ["lane", "A handkerchief pulled from a pocket and a horse’s misstep will seem significant later."],
      ["coach", "Sophia dates the loss to her fall. This is her reconstruction after a fruitless search."],
      ["gilt", "The man at the crossroads puts the find about two miles away. The walk there takes them over three miles at a mile an hour or less."],
      ["sleep", "Both the signed muff and the newly found book go to bed with Tom at the alehouse."],
      ["gift", "Tom can spare two guineas for a desperate man. The much larger sum belongs to someone else."],
      ["restore", "The owner is at last within reach of the man who carried her bill."],
      ["bills", "Allworthy recognises the five bills that George has offered for investment. They belong to the first loss."],
    ]);
  follow("choice", "Sophia’s consent", "IV–XVIII",
    "A rescue, a confession to a maid and a public refusal make very different sorts of declaration. In London even the news about Tom’s birth cannot answer Sophia’s last question.", [
      ["bird", "The girl will remember Tom’s fall into the canal long after the bird has gone."],
      ["yard", "Molly gets the protection of Tom’s coat before Sophia needs his help in the saddle."],
      ["catch", "This time Tom catches Sophia herself. His delight in her safety outweighs his pain."],
      ["kiss", "The maid supplies a declaration Tom never addressed to Sophia."],
      ["fire", "Tom in turn learns something from the speed with which Sophia recovers the muff."],
      ["rug", "Before Tom can court Sophia freely he must settle what he owes Molly. The fallen rug gives him his answer."],
      ["refusal", "Western hears an unequivocal refusal of the proposed match."],
      ["tears", "Alone with Tom’s letter, Sophia has a second way to read the story Honour told her."],
      ["flight", "In chapter order Fielding keeps this midnight departure from us until the Upton business is over."],
      ["call", "At Upton the chance of speaking to Tom seems only a room away."],
      ["empty", "Susan’s report changes the prospects of an interview. The bed can tell her only that Tom is absent."],
      ["mask", "Bellaston makes an interview with Sophia sound like a favour in her gift."],
      ["restore", "In London the first sight of Tom is as unexpected as the empty bed was at Upton."],
      ["tip", "Her cousin’s attempt to win back the family brings Western to Bellaston’s door."],
      ["interrupt", "Her father’s interference is welcome to Sophia on this occasion."],
      ["pic", "The escape from Fellamar brings Sophia back under her father’s authority."],
      ["aunt", "The move out of Piccadilly offers a temporary escape from Blifil."],
      ["veto", "The aunt’s preference for a lord gives Sophia a fresh reason to defend her choice."],
      ["liberty", "Allworthy takes up Sophia’s distinction between a veto and a command."],
      ["turn", "Western’s approval changes with the news about the inheritance."],
      ["time", "Sophia still has to decide whether she can trust Tom."],
      ["consent", "Western impatiently demands what he once tried to prevent."],
      ["chapel", "Sophia’s wish for privacy determines the size of the wedding party."],
      ["estate", "Returning with her father and Allworthy, Sophia makes her home at the seat she fled."],
    ]);
  follow("friends", "Mrs Miller’s household", "XII–XVIII",
    "Tom gives money to a stranger, then helps a daughter of the house where he lodges. When he faces a charge himself, both good offices have advocates.", [
      ["gift", "The highwayman tells a story about his family. Tom has yet to meet any of them."],
      ["anderson", "At Mrs Miller’s the man from the road can be named. The danger he put Tom in remains their secret."],
      ["nancy", "Her daughter’s distress gives Mrs Miller another reason to value Tom’s help."],
      ["bluff", "Neither Tom nor Nightingale has a wedding to report when they decide to act as though there had been one."],
      ["wedding", "Doctors’ Commons makes Nightingale a member of the family."],
      ["proposal", "Now the new husband suggests using an offer of marriage to bring an affair to an end."],
      ["paper", "Bellaston can show the letter to someone who has no idea how it was composed."],
      ["visit", "The two visitors leave the prison with separate promises to keep."],
      ["delivery", "Mrs Miller can vouch for Tom’s generosity towards Anderson and Nancy."],
      ["sailors", "Nightingale’s search for men who can vouch for Tom produces a disturbing account instead."],
      ["lawyer", "The third man with the sailors proves to be someone connected with Allworthy."],
      ["chapel", "Mrs Miller is present when Tom returns to Doctors’ Commons for his own marriage."],
    ]);
  follow("schoolmaster", "Partridge’s evidence", "II, VIII, X, XII and XVI–XVIII",
    "At home Partridge had to defend himself. At Upton he can speak for Tom. He knows exactly where he found the muff. The sight of a familiar face in London is much harder to interpret.", [
      ["sentence", "The loss of Allworthy’s support will eventually put the teacher in Tom’s path under a different name."],
      ["benjamin", "Tom welcomes the barber’s company and declines the offer of his purse."],
      ["floor", "He can recognise an article he saw on a stranger’s arm without knowing who she was."],
      ["found", "Before the justice, his knowledge of the bedroom takes him only so far."],
      ["guide", "Invited to ride again, Partridge leaves the warm fireside and takes the guide’s saddle."],
      ["play", "At the play the companion is watching Garrick’s face as much as the ghost."],
      ["alarm", "His eye for faces serves him well. The conclusion he draws from recognising Jenny rests on an old falsehood."],
      ["denial", "The woman whose story cost him his living finally clears him."],
      ["school", "Tom’s help gives the schoolmaster a fresh start in his old profession."],
    ]);
  follow("case", "Two brushes with the law", "II, V–VI, X and XVI–XVIII",
    "Compare what Allworthy, the justice at Upton and the London magistrate know at the moment each decision is made, then follow the accounts that change their minds.", [
      ["sentence", "Allworthy has the schoolmaster’s denial in front of him when he withdraws his support."],
      ["joy", "The reader sees for what reason Jones rejoices."],
      ["exile", "Tom scarcely understands what Allworthy has made of his behaviour."],
      ["supple", "Supple’s familiarity with the muff identifies its wearer."],
      ["commit", "The justice is ready to act on evidence that still leaves the means of delivery unexplained."],
      ["susan", "Susan can say exactly who put the muff into her hands."],
      ["free", "There has been no need to find Sophia to establish how Tom acquired her property."],
      ["arrival", "Allworthy arrives in time to hear the London stories about the young man he sent away."],
      ["fight", "Fitzpatrick’s version of the earlier disturbance helps turn a chance encounter into a fight."],
      ["gate", "An opinion on the severity of the wound becomes grounds for detention."],
      ["visitor", "The woman caught up in Fitzpatrick’s mistake at Upton now comes from his bedside."],
      ["square", "A correction arrives for the much earlier judgement on Tom’s conduct at home."],
      ["release", "The decision on custody changes when the medical evidence changes. Tom’s parentage is a separate question."],
    ]);
  const uncertainty = "The roads have no common clock. Between X.5 and X.6 the delivery itself goes untold. " + motive;
  return {
    name: "Who sent it?", sources: evidence,
    note: "Three deliveries turn the story. Jenny carries an infant, Susan a signed muff and Dowling a letter. Switch to chapter order to see when each can finally explain who sent it.",
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Tom Jones · I–XVIII", cartouche: [700,45],
      chronology: {
        basis: "Scenes follow the actions they describe. The opening placement comes from Jenny’s account in XVIII.7. In the reading order it follows the prison visits, just as the account of Tom’s release in XVIII.11 follows his reunion with Allworthy.",
        uncertainty, travel: "XI and XII cover the same days. A coach reaches London at the end of XI. XII returns to Western leaving Upton and Tom following on foot. The two hours at St Albans are a reported lead.", refs: [0, 5, 6, 10],
      },
      scale: { unit: "scene", xLeft: 165, xRight: 1365, segments: [{ id: "story", t0: 0, t1: 101, mode: "linear", weight: 1 }] },
      eras: [[0, 20.5, "The two houses"], [20.5, 28.5, "The road north"], [28.5, 46.25, "Upton · the muff"],
        [46.25, 57, "Parallel journeys"], [57, 71.5, "London"], [71.5, 84.5, "Prison and testimony"], [84.5, 101, "Two families"]]
        .map(([t0,t1,label], i) => ({ id: "part-" + i, segment: "story", t0, t1, label })),
      axis: { ticks: [[2,"I–II"], [8,"III–IV"], [15,"V–VI"], [22,"VII–VIII"], [27,"IX"], [32,"X.5"], [37,"X.6"],
        [42,"X.7"], [48,"XI–XII"], [54,"The relay"], [60,"XIII"], [64,"XIV–XV"], [70,"XVI"], [75,"XVII"], [81,"XVIII.2–7"], [88,"XVIII.10"], [98,"The return"]]
        .map(([t,label]) => ({ t, label, segment: "story", major: true })) },
      tracks, events, links,
      dynamic: { defaultProjection: "story", projections: ["story","reading"], timeUnit: "Scene", bookOrder: [title],
        presets: [{ id: "night", label: "At Upton", projection: "story", domain: [28.5,46.25] },
          { id: "chapters", label: "Chapter order", projection: "reading" },
          { id: "answers", label: "The two accounts", projection: "story", domain: [28.5,46.25], trackIds: ["susan", "partridge", "hearing"] },
          { id: "chase", label: "The two pursuits", projection: "story", domain: [44.5,58] },
          { id: "family", label: "The disclosures", projection: "story", domain: [76.5,100] }] },
    },
    books: books(uncertainty, routes, evidence),
  };
}

function itinerary() {
  // The book headings assign the same days to XI and XII. The first
  // panel reaches London, then the narration goes back to Upton.
  const evidence = reading(
    "X.5, 9 · from Hambrook to the Bell and the signed muff at Upton",
    "XI.2–3, 9 · the fall, the common, the cousins’ inn and the coach",
    "XII.2–6 · two crossroads, the finder’s estimate and the puppet show",
    "XII.8–13 · sleep, the side-saddle, shelter in a barn and the relay",
    "XII.14 and XIII.2, 11 · the pistol near Highgate, Holborn and the book returned"
  );
  function episode(book, chapter) {
    if (book <= 11) return book - 9;
    if (book === 12 && chapter <= 6) return 3;
    return book === 12 && chapter <= 13 ? 4 : 5;
  }
  const stations = [
    ["hambrook", "Hambrook", "The Quaker’s advice"],
    ["officers", "Officers’ inn", "Honour enquires"],
    ["bell", "Gloucester", "The night ride"],
    ["upton", "Upton", "The muff"],
    ["lane", "Dark lane", "A false step"],
    ["fork", "First fork", "Advice declined"],
    ["turn", "Second fork", "The gilt book"],
    ["spot", "The find", "A slow walk"],
    ["ale", "Alehouse", "Puppet show"],
    ["inn", "The next inn", "A shared guide"],
    ["barn", "The barn", "A storm"],
    ["coventry", "Coventry", "Horses scarce"],
    ["dunstable", "Dunstable", "The smith"],
    ["albans", "St Albans", "Two hours apart"],
    ["barnet", "Barnet", "Dusk beyond"],
    ["highgate", "Near Highgate", "An empty pistol"],
    ["holborn", "Holborn", "Bull and Gate"],
    ["london", "London", "A return"],
  ].map(([id, name, sublabel], i) => ({ id, name, sublabel, row: i + 1 }));
  const panels = [
    { id: "coach", label: "Sophia’s ride", unit: "step" },
    { id: "foot", label: "On foot", unit: "step" },
    { id: "rest", label: "Asleep", unit: "hour", min: 0, max: 9 },
    { id: "post", label: "Tom rides post", unit: "step" },
  ];
  const travelers = [{ id: "sophia", name: "Sophia", color: red }, { id: "tom", name: "Tom", color: blue }];
  // Each leg compares its two endpoints. Its sources come from both marks.
  const connections = {
    enquiry: "At Hambrook Sophia will not ask the guide herself. At the next inn Honour gets quite an account of Tom from the landlady.",
    tea: "A story from Tom’s sickroom gives way to the late ride out of Gloucester.",
    send: "Riding half the night from Gloucester brings Sophia to the right inn, just in time to leave a message.",
    fall: "The muff stays behind with Susan. Sophia still has the handkerchief she lends on the road.",
    night: "Daylight turns a stranger on the road into a cousin who can persuade Sophia to stay the night.",
    coach: "After waiting all night, Sophia has a new reason for delay just as the party is ready to set out.",
    prior: "The account of the departure comes from Sophia’s part of the story. The next news of the coach on the road comes from Tom’s.",
    horses: "Between Dunstable and St Albans the report changes from a few hours to a definite two.",
    arrive: "The peer’s arrangements at St Albans put dinner at the far end of this stage, in London.",
    fork: "Tom needs directions. Partridge’s first advice would undo the whole pursuit.",
    gilt: "The first consultation offers little encouragement. At another junction Tom has Sophia’s own handwriting to go by.",
    finder: "The book puts Tom on the right track but ties his progress to the pace of its finder.",
    show: "A slow walk is followed by an evening’s entertainment and the decision to stay.",
    sleep: "After the puppets, the time spent at the inn can be measured more closely for the hours Tom is asleep.",
    saddle: "Tom goes to bed holding two things Sophia has left behind. He starts again on a saddle she has used.",
    late: "Hiring Sophia’s guide solves the immediate problem of reaching the next inn. There Tom needs a fresh horse.",
    shelter: "The attempt to press on from the inn brings the travellers into a storm.",
    detour: "A guide is promised at the barn. The route still costs five extra miles on the approach to Coventry.",
    smith: "Two delays on the post road involve horses, first in finding them, then in waiting for the smith.",
    relay: "From Dunstable Tom is counting on a meal to close the gap. At St Albans he learns how the peer kept the coach moving.",
    mutton: "A relay for one party and a shoulder of mutton for the other leave Tom still farther behind.",
    dusk: "The road after dinner brings a new companion as the light goes.",
    pistol: "The rider who joins them beyond Barnet shows his hand as they approach Highgate.",
    holborn: "Tom keeps Sophia’s money safe on the approach to London. Finding her address in town proves harder.",
    miss: "The first night ends at an inn. A later search brings Tom within minutes of seeing Sophia.",
    restore: "After missing Sophia at her cousin’s door Tom finally meets her inside Lady Bellaston’s house.",
  };
  const samples = [], legs = [], steps = panels.map(() => 0);
  function mark(panel, id, stationId, kind, label, keys, note, end) {
    const position = panel === 2 ? 0 : ++steps[panel];
    const { id: panelId, label: clock, unit } = panels[panel];
    const station = stations.find(s => s.id === stationId);
    const travelerId = panel === 0 ? "sophia" : "tom";
    const sample = { id, travelerId, stationId, place: station.name, row: station.row, position, end,
      order: samples.length + 1, clock, unit, panelId, kind, label, evidence: "primary",
      books: [title], ...cite(keys, note) };
    sample.refs = refsFor(sample.locator, episode);
    station.note ??= sample.locator + " · " + note;
    const prior = samples.at(-1);
    if (prior?.travelerId === travelerId) {
      assert.ok(connections[id], id);
      legs.push({ from: prior.id, to: id, note: connections[id], locator: prior.locator + " · " + sample.locator, refs: [...new Set([...prior.refs, ...sample.refs])] });
    }
    samples.push(sample);
  }
  mark(0, "hambrook", "hambrook", "arrival", "Daybreak", "19720–19731",
    "The guide could have told Sophia where Tom went. She sends Honour to ask instead. Fielding’s footnote identifies this as the village where the Quaker met Tom.");
  mark(0, "enquiry", "officers", "stop", "His pillow", "19733–19754|19766–19783",
    "The women reach the inn where Tom recovered from the bottle blow. The landlady describes him hugging his pillow and calling out Sophia’s name. Honour remembers the tale at Upton.");
  mark(0, "tea", "bell", "departure", "About eleven", "Earlier that night",
    "Sophia rests for about two hours over tea and on the bed. She leaves at about eleven at night. The ride to Upton takes less than four hours.");
  mark(0, "send", "upton", "departure", "Signed muff", "A message",
    "Sophia leaves the muff for Tom and rides on. She has paid Susan to take it to his bed.");
  mark(0, "fall", "lane", "elapsed", "The handkerchief", "20050–20065|20087–20112",
    "Sophia crosses the Severn and is overtaken on the byroads. She falls while lending a handkerchief to the stranger. At daylight the riders recognise each other as Sophia and Harriet.");
  mark(0, "night", "inn", "arrival", "The cousins", "20142–20148|20354–20365",
    "The riders reach an inn. That evening Mrs Fitzpatrick persuades Sophia to wait until morning.");
  mark(0, "coach", "inn", "departure", "By coach", "21466–21468|21488–21504|21511–21524",
    "The ladies are ready at seven. Before boarding the coach, Sophia misses the hundred-pound bill. She thinks it fell from her pocket in the dark lane.");
  mark(0, "prior", "dunstable", "report", "Gone", "Post",
    "We learn of Sophia’s departure from Dunstable only when Tom reaches it. The gap is given as a few hours.");
  mark(0, "horses", "albans", "report", "Relay", "Relay",
    "The peer has ordered horses to meet him. The coach is already two hours away when Tom arrives. The report measures how far behind Tom is.");
  mark(0, "arrive", "london", "arrival", "Evening", "Coach", missing);
  mark(1, "walk", "upton", "departure", "No horses", "Another account|Walk",
    "Book XII takes the reader back to Upton. Following Western by a few minutes, Tom and Partridge have to walk.");
  mark(1, "fork", "fork", "stop", "Go home?", "21910–21914|22062–22074",
    "At the same crossroads where Western consulted his party, Tom asks Partridge for advice. Partridge wants to retrace their steps, but Tom doubts he has a home to go to.");
  mark(1, "gilt", "turn", "stop", "Her name", "22230–22239|Gilt",
    "A beggar produces a pocket-book. On its first page Tom reads the same name he found pinned to the muff. The bill falls out.");
  mark(1, "finder", "spot", "arrival", "Slow walk", "22242–22247|22294–22318",
    "The finder reckoned the distance at about two miles. Taking Tom to the spot where Sophia dropped the pocket-book, he walks more than three miles at a mile an hour or less.");
  mark(1, "show", "ale", "stop", "Puppets", "22465–22473|22637–22645",
    "Night falls at dinner. Tom agrees to see the puppet show, then to stay overnight.");
  mark(2, "sleep", "ale", "dwell", "Nine hours", "22637–22645|22884–22892", sleep, 9);
  mark(3, "saddle", "ale", "departure", "Side-saddle", "23037–23045|23070–23075",
    "Tom hires the guide who took Sophia to the inn. He rides there on her side-saddle.");
  mark(3, "late", "inn", "arrival", "Three strikes", "23070–23075|23095–23108",
    "By the time Tom gets to the inn where Sophia took the coach, the clock has struck three. There are no post-horses to be had.");
  mark(3, "shelter", "barn", "stop", "The storm", "23357–23370|23518–23542|23808–23811",
    "Six miles on, the party shelter in a barn. When the storm passes their host supplies a guide to Coventry.");
  mark(3, "detour", "coventry", "stop", "Eleven for six", "Detour",
    "Eleven miles on the approach instead of six. Tom arrives near noon and leaves after two. The exact wait is unknown.");
  mark(3, "smith", "dunstable", "stop", "Waiting for the smith", "Post",
    "Tom comes by Daventry and Stratford, reaching Dunstable the next day a little after noon. The smith delays Tom. He still expects to catch Sophia over dinner.");
  mark(3, "relay", "albans", "report", "Two hours", "Relay", ahead);
  mark(3, "mutton", "albans", "departure", "Mutton", "23854–23864|23982–23986",
    "It is Tom and Partridge who stop for dinner. They finish the shoulder of mutton and ride on.");
  mark(3, "dusk", "barnet", "elapsed", "Beyond Barnet", "Barnet",
    "About two miles past Barnet they are joined at dusk by a stranger. Fielding gives no stop in Barnet itself.");
  mark(3, "pistol", "highgate", "stop", "Two guineas", "24022–24039|24064–24086",
    "Within a mile of Highgate the stranger demands the bank-note. Tom disarms him, finds the pistol unloaded and gives him two guineas of his own for his family.");
  mark(3, "holborn", "holborn", "arrival", "Eleven", "24293–24313",
    "Tom comes in by Gray’s Inn Lane. Failing to locate the Irish peer’s new house by eleven, he returns to his first inn, the Bull and Gate in Holborn.");
  mark(3, "miss", "london", "arrival", "Too late", "24293–24298|24370–24376",
    "Entering London is one thing, finding Sophia another. At Mrs Fitzpatrick’s door Tom misses her by about ten minutes.");
  mark(3, "restore", "london", "stop", "Face to face", "Gilt|Restoration", echo);
  const limits = "Only Tom’s sleep at the alehouse has a measured bar. The coach’s lead at St Albans comes from a later report. The same guide serves both travellers. The text leaves the position of the find relative to the dark lane open.";
  return {
    name: "Two hours ahead", sources: evidence,
    note: "Book XI reaches London with Sophia. Book XII returns to Upton to follow Tom through the same days. Compare the names on the muff and pocket-book. Tom takes both to bed. Blows at his door wake him after nine hours.",
    geography: { chart: "diagram", archetype: "itinerary", kicker: "Henry Fielding · Books X–XIII",
      subtitle: "A chase told twice", edition: "Project Gutenberg 6593",
      spec: { title: "Who stops for dinner?", work: title, ordinate: "stop-sequence",
        colophon: "Count the days of XI and XII once. Only the bar measures hours asleep.",
        notes: ["XI and XII cover the same three days or so. See both book headings.",
          "XII.13 · Tom counts on a dinner stop. The coach changes horses instead."],
        travelers, stations, panels, samples, legs } },
    books: books(limits, [], evidence),
  };
}

for (const [suffix, build] of [["", land], ["-timeline", timeline], ["-itinerary", itinerary]]) {
  if (!process.argv[2] || path.basename(process.argv[2]) === companion + suffix) draw(suffix, build());
}
