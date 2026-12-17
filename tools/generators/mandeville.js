// node tools/generators/mandeville.js [data/mandeville[-VIEW]]
// Lines count from the header of Gutenberg 782, as in research/studies-v3/pilgrimage.json.
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { flat, shores, streams } = require("../kit/map");
const { fitProjection } = require("../fit-projection");
const { place, group, shape, line, ring, box, smooth, times, ribbon, arrow, arch, battlement, roof } = require("../kit/shapes");
const { person } = require("../kit/figures");
const { writeSheet, writeJSON } = require("../kit/write");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const plate = require("../../data/plates/history.json")["travels-of-mandeville"];
const companion = "mandeville", title = "The Travels of Sir John Mandeville";
const shared = {
  title, companion, category: "Literary & historical",
  author: "Anonymous · Cotton version, 1900",
};
const text = plate.sources[0][1];
const book = (limits, routes = [], sources = [text]) => [{ title, limits, routes, sources }];
const citation = (locator, note) => ({ locator, note, refs: [0], books: [title] });
const lapis = "#275879", rust = "#9d3828", gold = "#e6aa3a", ivory = "#fff4ce", umber = "#5a3326";
const label = (x, y, size = 18, kind = "chamber") => [x, y, 0, size, kind];

// One iris holds the city in both passages. The pupil takes the form of a gate.
function eye(x, y) {
  const rim = (w, h) => {
    const lid = sign => times(33, i => {
      const t = 1 - i / 16;
      return [t * w, sign * h * (1 - t * t)];
    });
    return [...lid(-1), ...lid(1).reverse().slice(1, -1)];
  };
  const ray = (angle, r) => [Math.cos(angle) * r, Math.sin(angle) * r];
  const turret = (x, h) => group(
    shape(box(x, -h, 18, h + 29), "masonry", gold),
    battlement(x, -h, 18, { n: 3, h: 5, tint: ivory }),
    arch(x + 6, 6 - h, 6, 14, { tint: umber, style: "pointed" }),
  );
  return place(group(
    [-1, 1].map(sign => times(13, i => {
      const t = i / 7 - 6 / 7, h = sign * (1 - t * t);
      return shape([[193*t-3, 105*h], [193*t+3, 105*h], [226*t, (i%2 ? 135 : 151)*h]], "metal", gold);
    })),
    shape(rim(208, 103), "roof", umber),
    shape(rim(198, 94), "metal", gold),
    shape(rim(182, 87), "interior", ivory),
    shape(ring(0, 0, 85, 85, 56), "roof", lapis),
    times(36, i => {
      const a = i * Math.PI / 18;
      return shape([ray(a - 0.04, 80), ray(a, 63), ray(a + 0.04, 80)], "metal", gold);
    }),
    shape(ring(0, 0, 61, 61, 44), "metal", gold),
    shape(ring(0, 0, 55, 55, 44), "roof", "#183846"),
    shape(box(-23, -18, 46, 37), "masonry", ivory),
    roof(-23, -18, 46, 20, { style: "dome", tint: gold }),
    turret(-54, 21), turret(36, 21),
    shape(box(-50, 5, 100, 24), "masonry", "#cc8055", "brick"),
    battlement(-50, 5, 100, { n: 10, tint: ivory }),
    shape(box(-17, -7, 34, 36), "masonry", ivory),
    arch(-11, -3, 22, 32, { kind: "roof", style: "pointed", tint: "#1c232f" }),
    line([[-55, 30], [55, 30]], 2),
  ), x, y);
}

function pilgrims(x, y) {
  const top = smooth([[-204, 5], [-130, -9], [-56, -14], [50, 11], [120, 6], [205, 6]]);
  return place(group(
    shape([...top, [130, 20], [20, 26], [-72, 14]], "masonry", "#d4aa67", "diagonal"),
    line(top, 1.8),
    person(-155, -5, { pose: "walk", dress: "cloak", tint: lapis, hat: "hood", hold: "staff", scale: 4.6 }),
    person(-89, -13, { pose: "point", dress: "robe", tint: rust, hat: "brim", scale: 4.6 }),
    shape(box(86, -62, 111, 68), "masonry", "#d4aa67", "brick"),
    battlement(86, -62, 111, { tint: gold, n: 8 }),
    shape(box(101, -123, 81, 129), "masonry", ivory),
    battlement(101, -123, 81, { tint: gold, h: 10, n: 5 }),
    arch(109, -102, 65, 108, { tint: rust, style: "pointed" }),
    arch(117, -87, 49, 93, { tint: umber, style: "pointed", kind: "roof" }),
    shape(ribbon(smooth([[-24, 2], [55, 15], [105, 11], [141, 6]]), 9, 3), "interior", ivory),
  ), x, y);
}

function sailing(x, y) {
  return place(group(
    shape([[-69, -29], [-34, -21], [39, -18], [74, -33], [53, -3], [-48, 0]], "roof", rust),
    shape([[-56, -19], [42, -13], [63, -24], [52, -10], [-52, -13]], "metal", gold),
    line([[3, -20], [-3, -117]], 2.4),
    line([[-66, -27], [-3, -117], [73, -33]], 1.3),
    shape(smooth([[-53, -88], [2, -101], [43, -98], [38, -69], [46, -36], [7, -29], [-45, -33], [-55, -56]], 8, true), "interior", ivory),
    shape([[-11,-88],[-1,-88],[-1,-75],[16,-75],[16,-65],[-1,-65],[-1,-44],[-11,-44],[-11,-65],[-27,-65],[-27,-75],[-11,-75]], "roof", rust),
    shape([[-4, -118], [-38, -117], [-26, -112], [-39, -106], [-3, -108]], "roof", lapis),
    times(4, i => line(smooth(times(12, j => [j * 16 - 88 + i * 3, 2 + i * 5 + Math.sin(j * 2.1 + i)*3])), 1.15, "canal")),
  ), x, y);
}

function rule(x, y, half) {
  return group([-1, 1].map(d => line([[x + d*half, y], [x + d*21, y]], 1.4)),
    shape([[x-17, y], [x, y-6], [x+17, y], [x, y+6]], "roof", rust));
}

// The illuminated margin is paper, outside the coast and its relief mask.
function marginPage(seam) {
  const x = seam + 15;
  return group(
    shape(box(seam - 9, 0, 1409 - seam, 960), "masonry", gold),
    shape(box(seam, 0, 1400 - seam, 960), "interior", "#fcf0ce"),
    shape(box(x - 4, 0, 8, 960), "masonry", lapis),
    times(12, i => {
      const y = 40 + i * 80;
      return group(
        shape([[x, y-22], [x+10, y], [x, y+22], [x-10, y]], "metal", gold),
        shape(ring(x, y, 4), "roof", rust),
      );
    }),
  );
}

function land() {
  const seam = 908, margin = (1400 + seam) / 2;
  const p = flat([0, 0, seam, 960], [34.42, 31.42, 35.36, 32.19]);
  // Natural Earth v5.1.2 ne_10m_land. kit/map clip [34.32,31.33,35.45,32.25],
  // simplify at 0.0008 degrees, retain five decimals at this close scale.
  const outline = [
    [35.45,32.25], [35.45,31.33], [34.32,31.33], [34.32,31.41947], [34.3484,31.43765],
    [34.36818,31.46817], [34.44337,31.53457], [34.47877,31.57827], [34.48951,31.60041],
    [34.51393,31.62714], [34.60271,31.75776], [34.60963,31.76553], [34.69321,31.92646],
    [34.71193,31.95161], [34.74334,32.03986], [34.74334,32.06037], [34.75701,32.0666], [34.82609,32.25],
  ];
  // No ne_10m_rivers_lake_centerlines or ne_10m_lakes feature enters the
  // panel. The Jordan centreline in the padded clip lies east of 35.42° E.
  // Use the kit's open-line clip for the hills. These are selected east-west
  // maxima of 0.01° mean heights on Mapzen Skadi tiles N31E035 and N32E035
  // (SRTM, USGS). Leave breaks for the road, city names and Mount Joy label.
  const hills = streams(p, [
    [[35.265,32.205], [35.265,32.185], [35.245,32.165], [35.215,32.145], [35.245,32.115]],
    [[35.355,32.155], [35.325,32.145], [35.305,32.105], [35.315,32.085], [35.345,32.065], [35.335,32.025]],
    [[35.255,32.025], [35.285,32.005], [35.295,31.985], [35.275,31.955], [35.245,31.935]],
    [[35.185,31.955], [35.195,31.975], [35.205,31.985], [35.195,32.005]],
    [[35.205,31.875], [35.205,31.855], [35.185,31.835], [35.155,31.845], [35.135,31.835]],
    [[35.235,31.825], [35.235,31.805], [35.245,31.795], [35.215,31.775]],
    [[35.065,31.795], [35.085,31.775], [35.115,31.765], [35.155,31.755]],
    [[35.145,31.745], [35.185,31.735], [35.165,31.725], [35.175,31.715]],
    [[35.155,31.705], [35.145,31.685], [35.135,31.665], [35.105,31.645], [35.105,31.605]],
    [[35.195,31.605], [35.195,31.595], [35.135,31.595], [35.105,31.565], [35.105,31.535]],
    [[35.155,31.535], [35.165,31.515], [35.135,31.485], [35.145,31.455], [35.135,31.415], [35.145,31.375]],
    [[35.015,31.525], [35.025,31.505], [35.045,31.475], [35.015,31.455]],
  ]);
  const sources = [text], controls = [], anchors = {}, settlements = {}, estimates = {}, refs = {};
  function pin(id, [lon, lat, url], offset, kind = "city") {
    const at = anchors[id] = p.at(lon, lat);
    refs[id] = sources.push(url) - 1;
    controls.push({ id, lon, lat, at });
    if (offset) settlements[id] = { at, offset, major: true, kind };
    else estimates[id] = at;
  }
  function site(key) {
    const [, , , i, lon, lat] = plate.places.find(row => row[0].startsWith(key));
    return [lon, lat, plate.sources[i-1][1]];
  }
  pin("Ascalon", site("Ashqelon"), [18, 9]);
  pin("Jaffa", site("Ioppe"), [21, -9], "port");
  pin("Hebron", site("Hebron"), [-20, -1]);
  pin("Bethlehem", site("Bethlehem"), [18, 13]);
  pin("Jerusalem", site("Ierusalem"), [-22, 12], "capital");
  // Pleiades places dump and GeoNames IL and PS extracts.
  pin("Rames", [34.8635, 31.92624, "https://www.geonames.org/293768/"], [-18, 23]);
  pin("Dispolis", [34.892378, 31.9582535, "https://pleiades.stoa.org/places/687953"], [18, -8]);
  pin("Emmaus", [35.13678, 31.83886, "https://www.geonames.org/285009/"]);
  pin("Mount Joy", [35.18299, 31.83307, "https://www.geonames.org/284949/"]);
  const names = sources.push("https://www.emmaus-nicopolis.org/english/history-of-emmaus/mameluke-period") - 1;
  const shrine = sources.push("https://bibliotekanauki.pl/articles/1623415.pdf#page=8") - 1;
  const common = ["https://www.naturalearthdata.com/downloads/10m-physical-vectors/",
    "https://creativecommons.org/licenses/by/3.0/", "https://creativecommons.org/licenses/by/4.0/",
    "https://registry.opendata.aws/terrain-tiles/"].map(url => sources.push(url)-1);
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 31.8, scale: { distance: 10, units: "km" } });
  assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
  const roads = [], passages = [];
  function leg(from, to, via) {
    passages.push({ from, to, directed: true, via, mode: "land" });
    roads.push({ points: [anchors[from], ...via, anchors[to]], kind: "highway", minZoom: 1 });
  }
  leg("Ascalon", "Jaffa", [[191, 521], [227, 467], [276, 351], [302, 291]]);
  passages.push({ from: "Jaffa", to: "Jerusalem", directed: true,
    break: "V, line 1042. The sentence jumps from Jaffa to Jerusalem. The intervening towns appear in XIV." });
  leg("Hebron", "Bethlehem", [[665, 753], [693, 721], [709, 668], [750, 620]]);
  leg("Bethlehem", "Jerusalem", [[763, 568], [783, 540]]);
  leg("Jaffa", "Rames", [[364, 230], [394, 290], [422, 317]]);
  leg("Rames", "Dispolis", [[450, 321]]);
  leg("Dispolis", "Emmaus", [[499, 337], [545, 344], [588, 391], [656, 416]]);
  leg("Emmaus", "Mount Joy", [[713, 452]]);
  leg("Mount Joy", "Jerusalem", [[744, 471], [773, 488]]);
  const time = (id, label) => ({ label, hash: "#mandeville-timeline?event=" + id });
  const step = (id, label) => ({ label, hash: "#mandeville-itinerary?item=" + id });
  const visit = (id, place, label, locator, note, links, extra = []) =>
    ({ id, place, label, locator, note, links, refs: [0, refs[place], ...extra] });
  function route(name, time, tint, note, visits) {
    return { name, time, major: true, tint, note, visits, stops: visits.map(v => v.place),
      refs: [...new Set([...visits.flatMap(v => v.refs), ...common])] };
  }
  const routes = [
    route("By Ascalon", "V · 1041–1042", lapis,
      "Jaffa, then Jerusalem. Which hill comes between them in XIV?", [
        visit("coast/ascalon", "Ascalon", "After the castle", "V · 1041–1042",
          "Pilgrims pass the Castle of Pilgrims on the way to Ascalon. The next name takes them back up the coast."),
        visit("coast/jaffa", "Jaffa", "A day and a half", "V · 985–988, 1041–1042",
          "Pilgrims can also sail here from Cyprus. Both choices leave the same port ahead of the inland journey.",
          [time("haven", "The time from port")]),
        visit("coast/city", "Jerusalem", "A gap in the list", "V · 1042",
          "Jerusalem follows Jaffa in a few words. No town between the two earns a name in this sentence.",
          [time("sight", "The view in XIV")]),
      ]),
    route("From Hebron", "IX · 1848–1855, 1928–1937", "#426443",
      "The five miles to Bethlehem and two more to Jerusalem add up to the seven in the city list.", [
        visit("south/hebron", "Hebron", "Half a day", "IX · 1848–1850",
          "The road crosses plains and woods. The guide allows half a day for five miles.", [time("woods", "The guide’s half day")]),
        visit("south/bethlehem", "Bethlehem", "Rachel’s tomb", "IX · 1928–1937",
          "With two miles left, a tomb on the road calls up Rachel’s last child, her husband and the stones he set over her."),
        visit("south/city", "Jerusalem", "Seven in all", "IX · 1928–1937 and X · 1963–1966",
          "Look back from Jerusalem. The list gives two miles to Bethlehem and seven to Hebron. Both figures fit the approach.",
          [time("radius", "Check Jaffa too")]),
      ]),
    route("From Port Jaffa", "XIV · 3140–3156", rust,
      "Follow the directions for a pilgrim short of time. The view at Samuel’s tomb precedes the last walk.", [
        visit("port/jaffa", "Jaffa", "Sixteen or thirty-six?", "V · 985–988, X · 1963–1966 and XIV · 3140–3147",
          "The city list gives sixteen miles. The directions repeat the day and a half of chapter V and make it thirty-six miles. The guide leaves both figures standing.",
          [time("radius", "Sixteen in the list"), time("miles", "Thirty-six by road")]),
        visit("port/rames", "Rames", "Beyond the port", "XIV · 3148–3151",
          "Rames comes a little way beyond Jaffa. A church stands to the south. The map follows the identification with Ramla in the account of the Pelrinages et pardouns de Acre.",
          [step("rames", "Both ways to Rames")], [names]),
        visit("port/dispolis", "Dispolis", "Once called Lidda", "XIV · 3152–3154",
          "The earlier name links Dispolis to Lydda. The guide remembers George at the church here.", [step("george", "The longer list")]),
        visit("port/emmaus", "Emmaus", "The castle", "XIV · 3154–3155, 3223–3224",
          "Both lists include the castle. Qubeibeh is one possible site, following another pilgrim guide that leads on to Samuel’s tomb. Medieval identifications of Emmaus vary.",
          [step("castle", "Compare the lists")], [names]),
        visit("port/joy", "Mount Joy", "The first sight", "XI · 2430–2433 and XIV · 3154–3156",
          "In XI the sight of Jerusalem gives the hill its name. In XIV it tells pilgrims what to expect after Emmaus. Both passages put Samuel’s tomb here. That clue suggests Nabi Samwil, though other hills bore the name too.",
          [time("name", "Why the name fits"), time("sight", "When to look"), step("view", "Before arrival")], [shrine]),
        visit("port/city", "Jerusalem", "The last walk", "XIV · 3155–3156, 3162–3166",
          "Only now do the pilgrims go on to Jerusalem. The guide has already described its holy places and turns back to offer another road.",
          [step("city", "The last step")]),
      ]),
  ];
  const [ex, ey] = anchors.Emmaus, [jx, jy] = anchors["Mount Joy"];
  const guide = (x, y, dx, dy) => group(line([[x, y], [x + dx, y + dy]], 1, "guide"),
    shape(ring(x, y, 9), "roof", rust), shape(ring(x, y, 5.8), "interior", ivory));
  const arrows = roads.filter(road => road.points.length >= 5).map(({ points }) =>
    shape(arrow(points.slice(1, 4), { tail: 1.3, neck: 3.2, head: 13, length: 14 }), "roof", rust));
  const scene = group(arrows,
    sailing(129, 336), guide(ex, ey, -58, 0), guide(jx, jy, 23, -50),
    marginPage(seam),
    eye(margin, 380), pilgrims(margin, 839), rule(margin, 99, 175), rule(margin, 676, 175),
    shape(box(213, 658, 354, 232), "interior"),
    line([[390, 735], [390, 804]], 1.1),
    rule(390, 715, 142), rule(390, 868, 142),
  );
  const titles = {
    "The Great Sea": [105, 494, -30, 21, "sea"],
    "From Cyprus · V": label(126, 390, 17),
    "Emmaus?": label(ex - 113, ey + 6, 21, "warning"),
    "Mount Joy?": label(jx + 27, jy - 68, 25, "warning"),
    "XIV · First sight": label(jx + 27, jy - 100),
    "The southern road": label(520, 570, 20, "polity"),
    "IX · 5 + 2 miles": label(520, 606, 21),
    "X · 7 miles": label(520, 637, 18),
    "Jaffa to Jerusalem": label(390, 694, 23),
    "X · City list": label(302, 754, 17),
    "XIV · Directions": label(480, 754, 17),
    "16 miles": label(302, 797, 30, "warning"),
    "36 miles": label(480, 797, 30, "warning"),
    "V, XIV · 1½ days": label(390, 839, 18),
    "First sight from Mount Joy": label(margin, 70, 31),
    "XI · The name": label(margin, 141, 22, "polity"),
    "“it giveth joy to pilgrims’ hearts”": label(margin, 184, 24, "warning"),
    "XIV · The way": label(margin, 564, 22, "polity"),
    "“there may pilgrims first see Jerusalem”": label(margin, 609, 22, "warning"),
    "Samuel’s tomb marks the hill both times": label(margin, 648, 18),
    "Only then do they enter": label(margin, 919, 25),
  };
  const note = "The hill has two jobs. XI explains its name. XIV tells pilgrims where to look up. Open the stop at Mount Joy to read both. Rings mark possible sites. The eye imagines the view described in the book.";
  const limits = "Cotton version, 1900, V and IX–XIV. The roads join places schematically. The coast is from Natural Earth. Hills sketch the high ground from Mapzen Terrain Tiles (SRTM data courtesy of the U.S. Geological Survey). Positions use B. Isaac’s Pleiades places (CC BY 3.0) and GeoNames (CC BY 4.0). Qubeibeh and Nabi Samwil are proposals. The illustration imagines the ship, pilgrims and city. The kilometre scale cannot settle the guide’s miles.";
  return { name: "Jerusalem ahead", anchors, note, sources, layout: "dense", scene, passages,
    geography: { chart: "land", climate: "none", compass: [125, 110], cartouche: [636, 132],
      scale: { ...fit.scale, label: "10 km at 31.8° N" }, panels: { x: [seam] } },
    land: { coast: shores(p, [outline]), hills, roads },
    places: { titles, settlements, estimates, regions: {
      "By way of Jaffa": [198, 122, 682, 455], "The southern road": [390, 465, 516, 413],
      "The name and the way": [seam, 0, 1400 - seam, 960],
    } },
    books: book(limits, routes, sources) };
}

// The kit validates literal coordinates first. Use the same named points for
// roads and places in the published files so the compiler can move them together.
function draw(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  const { anchors, ...sheet } = make();
  const { spec } = writeSheet(dir, { id, ...shared, ...sheet });
  if (anchors) {
    const endpoints = new Map(Object.entries(anchors).map(([name, at]) => [at, name]));
    for (const road of sheet.land.roads) road.points = road.points.map(point => endpoints.get(point) || point);
    for (const [name, spot] of Object.entries(sheet.places.settlements)) spot.at = name;
    for (const name of Object.keys(sheet.places.estimates)) sheet.places.estimates[name] = name;
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    writeJSON(path.join(dir, "places.json"), sheet.places);
    writeJSON(path.join(dir, "land.json"), sheet.land);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
draw("", land);

// The chapter scale keeps repeated passages vertically aligned by chapter.
// Reading order splits a chapter into successive instructions without dating them.
function timeline() {
  const tracks = [
    ["ways", "Which way?", "The guide turns", lapis],
    ["days", "Days", "Travel time", "#34614d"],
    ["miles", "Miles", "The guide counts", "#8a5624"],
    ["joy", "Mount Joy", "Samuel’s tomb", rust],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const chapters = ["IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV"];
  const events = [];
  function event(id, track, t, lines, name, note, kind = "milestone") {
    events.push({ id, track, t, name, kind, major: true, segment: "chapters", readingOrder: events.length + 1,
      ...citation(chapters[t - 4] + " · " + lines, note) });
  }
  event("fork", "ways", 4, "805–814", "Land or sea",
    "Out of Constantinople a pilgrim may head overland toward Nyke or take ship for Sylo. The directions branch even before Rhodes.", "divergence");
  event("bypass", "ways", 5, "910–912, 928–931", "Past Rhodes",
    "Cyprus follows Rhodes, but the guide immediately allows another sailing. A ship can reach Cyprus without calling at Rhodes.", "divergence");
  event("haven", "days", 5, "985–988", "A day and a half",
    "The longer sailing takes pilgrims nearer to Jerusalem. From Jaffa, the nearest port, they have a day and a half left on land.");
  event("river", "ways", 6, "1276–1281", "By the Nile",
    "The guide locates the smaller Babylon beside Cairo. This is the Babylon to look for in the instructions for a longer pilgrimage.");
  event("turn", "ways", 8, "1515–1535", "The longer way",
    "The guide turns back in his account. Some pilgrims go first to Babylon in Egypt, then to Sinai, saving Jerusalem for last.", "divergence");
  event("woods", "days", 9, "1848–1855", "Half a day",
    "The half day through plains and woods covers the five miles from Hebron to Bethlehem.");
  event("south", "miles", 9, "1928–1937", "Two miles left",
    "The road from Bethlehem to Jerusalem measures two miles. Before reaching the city, the pilgrim passes Rachel’s tomb.");
  event("radius", "miles", 10, "1963–1966", "Jaffa · 16 miles",
    "The city list gives Bethlehem two miles and Hebron seven. The five and two on the southern road add up. The sixteen to Jaffa will prove harder to match.");
  event("church", "ways", 10, "1983–2003", "Inside the walls",
    "The first pilgrimage in Jerusalem leads to the Holy Sepulchre. Too many visitors chipped at the stone. The guide describes a wall and a piece still within reach.");
  event("name", "joy", 11, "2430–2433", "How Joy got its name",
    "The description looks out from Jerusalem, two miles to the hill where Samuel lies. It then turns our eyes back to the city. The pilgrims’ joy in that first sight names the hill.", "revelation");
  event("samuel", "joy", 12, "2683–2688", "Samuel again",
    "On the way from Nazareth the guide recalls Samuel’s birthplace and points back to what he said about the burial on Mount Joy. No new sight of Jerusalem follows.");
  event("units", "miles", 13, "2960–2966", "Little and great",
    "For Jericho to Jaffa the guide specifies forty little miles. He distinguishes these from great miles but never assigns the two sorts to the rival figures for Jerusalem.");
  event("direct", "ways", 14, "3124–3146", "Via Famagost",
    "For someone pressed for time the guide now spells out a sailing that skips Rhodes. After refreshing supplies at Famagost, the pilgrim may sail straight to Jaffa.");
  event("repeat", "days", 14, "3146–3147", "A day and a half again",
    "Jaffa is again the nearest port and Jerusalem is again a day and a half away. This time the sentence goes on.");
  event("miles", "miles", 14, "3146–3148", "Jaffa · 36 miles",
    "The rest of the sentence gives thirty-six miles for that day and a half. No explanation follows. The directions move straight on to Rames.");
  event("sight", "joy", 14, "3152–3156", "When to look",
    "After Emmaus the pilgrims may first see Jerusalem at Samuel’s tomb. The walk into the city comes next.", "convergence");
  const link = (from, to, label, locator, note) =>
    ({ from, to, kind: "foreshadow", label, ...citation(locator, note) });
  const links = [
    link("bypass", "direct", "Without Rhodes", "V · 928–931 and XIV · 3140–3146",
      "The option offered in V becomes part of the directions for the shortest journey in XIV."),
    link("haven", "repeat", "The same time", "V · 985–988 and XIV · 3146–3147",
      "The two passages agree on the time from the port to the city."),
    link("radius", "miles", "Two distances", "X · 1963–1966 and XIV · 3146–3148",
      "Sixteen belongs to the list and thirty-six to the directions. Both concern Jaffa and Jerusalem."),
    link("name", "sight", "The same hill", "XI · 2430–2433 and XIV · 3152–3156",
      "Both descriptions place Samuel’s tomb on the hill. The first explains the name. The second tells pilgrims where to look."),
  ];
  const chronology = {
    basis: "The axis follows chapters IV–XIV in the modernized Cotton text. Passage order separates the sailing, the day and a half, the mileage and the view in XIV.",
    travel: "Follow Samuel’s tomb. XI names the hill, XII recalls the burial and XIV brings a pilgrim up from Emmaus. The first sight can belong to one approach.",
    uncertainty: "The guide offers choices to future pilgrims. The narrative supplies no calendar for these roads. XIII distinguishes kinds of mile on a different journey and leaves the conflict between X and XIV open.",
    refs: [0],
  };
  const note = "Look down the column for XIV. A sailing, a time, a distance and a first sight all have earlier passages to compare. Switch to passage order to separate them.";
  const limits = "Cotton version, 1900. The four rows arrange passages by subject. The links compare readings. Chapter numbers measure progress through the book.";
  return { name: "Four echoes in XIV", note, sources: [text],
    geography: { chart: "timeline", archetype: "chronicle", tracks, chronology, cartouche: [700, 42],
      calendar: "Chapters in the Cotton text",
      scale: { unit: "chapter", xLeft: 157, xRight: 1354,
        segments: [{ id: "chapters", t0: 3, t1: 15, mode: "linear", weight: 1 }] },
      axis: { ticks: chapters.map((label, i) => ({ t: i+4, segment: "chapters", label, major: true })) },
      events, links,
      annotations: [
        { at: [957, 180], width: 257, title: "Short of time",
          text: "For a short journey the guide skips Rhodes. He still allows a stop for provisions in Cyprus." },
        { at: [617, 384], width: 272, title: "Which stretch of road?",
          text: "V counts from Jaffa to Jerusalem. IX counts only the way from Hebron to Bethlehem." },
        { at: [460, 591], width: 280, title: "The miles that add up",
          text: "Five miles to Bethlehem and two to Jerusalem. X gives seven from Hebron." },
        { at: [516, 766], width: 345, title: "One view from two directions", kind: "warning",
          text: "XI looks out from the city to explain the hill’s name. XIV faces the other way as the pilgrims approach." },
      ],
      dynamic: { defaultProjection: "story", projections: ["story", "reading"], timeUnit: "Chapter", bookOrder: [title],
        presets: [
          { id: "chapters", label: "By chapter", projection: "story" },
          { id: "order", label: "Passage order", projection: "reading" },
          { id: "hill", label: "Samuel’s tomb", projection: "story", trackIds: ["joy"] },
          { id: "measure", label: "Days and miles", projection: "story", trackIds: ["days", "miles"] },
        ] },
    },
    books: book(limits, [{ name: "The guide", stops: events.map(e => e.name), refs: [0],
      note: "IV–XIV. Read the guide’s choices in the order he offers them, ending with the first sight of Jerusalem." }]),
  };
}
draw("-timeline", timeline);

// The spelling of Caesarea Philippi follows the text. Its position in the
// right-hand list is textual only. Neither it nor Cayphas needs a map pin.
function itinerary() {
  const name = "In sight before arrival";
  const travelers = [
    { id: "sea", name: "By sea", color: lapis, note: "XIV · 3140–3156. A sailing that saves time." },
    { id: "land", name: "More by land", color: rust, note: "XIV · 3162–3166, 3217–3224. The right fork from Acres." },
  ];
  const panels = [
    { id: "sea", label: "From a Greek haven", unit: "step" },
    { id: "land", label: "From Acres", unit: "step" },
  ];
  const stations = [
    ["Greece", "A choice of ports"], ["Famagost", "A rest in Cyprus"],
    ["Acres", "Left or right"], ["Maryn", "The right fork"], ["Flagramy", "By the mountains"],
    ["Cayphas", "Three days left"], ["Caesarea Philippi", "As named in XIV"],
    ["Jaffa", "The shared port"], ["Rames", "A nearby city"], ["Dispolis", "Once Lidda"],
    ["Emmaus", "The castle"], ["Mount Joy", "Samuel’s tomb"], ["Jerusalem", "Seen and reached"],
  ].map(([name, sublabel], i) => ({ id: "stop-" + (i+1), name, sublabel, row: i+1 }));
  const samples = [], legs = [];
  function stop(panel, id, place, label, kind, lines, note) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const station = stations.find(s => s.name === place);
    const order = samples.length + 1;
    const prev = samples.at(-1);
    const last = prev?.panelId === panelId ? prev : null;
    // Seeing the city costs no step. The pilgrim is still at Samuel’s tomb.
    const position = (last?.position || 0) + (kind === "sighting" ? 0 : 1);
    const mark = { id, place, label, kind, stationId: station.id, row: station.row, order, position,
      panelId, clock, unit, travelerId: panelId, evidence: "primary", ...citation("XIV · " + lines, note) };
    if (!station.note) station.note = mark.locator + " · " + note;
    if (last) legs.push({ from: last.id, to: id,
      ...citation(last.locator + ", " + lines, note) });
    samples.push(mark);
  }
  stop(0, "haven", "Greece", "Rest and provisions", "stop", "3140–3143",
    "The guide lists several ports where a pilgrim may rest and buy food. No length of stay is given.");
  stop(0, "cyprus", "Famagost", "Past Rhodes", "stop", "3142–3145",
    "The ship bypasses Rhodes. The pilgrim can refresh supplies in Cyprus and sail straight to Jaffa. The pause has no stated length.");
  stop(0, "port", "Jaffa", "A day and a half", "arrival", "3145–3148",
    "Here the sea journey ends. The day and a half measures the way still to go. The guide calls it thirty-six miles.");
  stop(0, "rames", "Rames", "A church to the south", "stop", "3148–3151",
    "The guide calls Rames populous. Outside the city he describes a church and the vision of three clouds.");
  stop(0, "george", "Dispolis", "St George’s church", "stop", "3152–3154",
    "A little beyond Rames the directions name Dispolis, formerly Lidda. The shorter list at the end of the chapter passes over this name.");
  stop(0, "castle", "Emmaus", "After Dispolis", "stop", "3154–3155",
    "The guide names the castle and continues straight on to Mount Joy.");
  stop(0, "hill", "Mount Joy", "The prophet’s tomb", "stop", "3155–3156",
    "Pilgrims are still on the hill when the city comes into view. Samuel’s tomb links this passage to the explanation of the name in XI, lines 2430–2433.");
  stop(0, "view", "Jerusalem", "Seen from the hill", "sighting", "3155–3156",
    "The city is in sight. The pilgrim is still on Mount Joy.");
  stop(0, "city", "Jerusalem", "Into the city", "arrival", "3156, 3162–3165",
    "Only after the sight does the guide take pilgrims into Jerusalem. He turns back to describe another way there.");
  stop(1, "fork", "Acres", "Take the right fork", "departure", "3217–3220",
    "The left way leads by Damascus and the Jordan. The right brings pilgrims back to Jaffa. Each offers a way to Jerusalem.");
  stop(1, "maryn", "Maryn", "Toward Flagramy", "stop", "3220–3221",
    "The right fork leads first by Maryn. No time is given for this stage.");
  stop(1, "flagramy", "Flagramy", "Through the land", "stop", "3220–3221",
    "The land of Flagramy precedes the mountains by which the road reaches Cayphas.");
  stop(1, "cayphas", "Cayphas", "Three days onward", "stop", "3221–3223",
    "Three days cover the journey from this point to Jerusalem. They are neither the stay here nor the time from Jaffa.");
  stop(1, "caesarea", "Caesarea Philippi", "Before the port", "stop", "3222–3223",
    "The guide places this name between Cayphas and Jaffa. Its place in the list alone determines its position here.");
  stop(1, "jaffa", "Jaffa", "Back in the list", "stop", "3222–3224",
    "Jaffa appears within the three days from Cayphas. The guide gives no fresh mileage from the port.");
  stop(1, "near", "Rames", "Straight to the castle", "stop", "3223–3224",
    "Emmaus follows Rames in the list. The guide passes over Dispolis.");
  stop(1, "emmaus", "Emmaus", "After Rames", "stop", "3223–3224",
    "This time Jerusalem follows Emmaus immediately. The shorter list gives no direction to look up.");
  stop(1, "end", "Jerusalem", "No first sight named", "arrival", "3223–3224",
    "The list leaves out Mount Joy. It tells us nothing about where a pilgrim on this road would first see the city.");
  const note = "The sailing directions pause on Mount Joy. The eye marks Jerusalem in sight before the pilgrim reaches it. On the right fork from Acres the list runs from Emmaus straight to Jerusalem.";
  const limits = "Cotton version, 1900, XIV. The columns follow two alternatives. Each counts names in its own order. The guide times journeys, leaving the rests at the Greek port and Famagost unmeasured.";
  return { name, note, sources: [text], books: book(limits),
    geography: { chart: "diagram", archetype: "itinerary", kicker: "Mandeville · The Travels",
      subtitle: "One approach names the hill", edition: "Cotton version · Macmillan, 1900 · XIV",
      spec: { title: name, work: title, edition: "Cotton version · 1900", ordinate: "stop-sequence",
        panels, travelers, stations, samples, legs,
        notes: ["XIV · 3155–3156. Sight and arrival have separate marks.", "XIV · 3223–3224. The right fork omits the hill."],
        colophon: "Each column begins a new count. The eye stays on the step for Mount Joy." } },
  };
}
draw("-itinerary", itinerary);
