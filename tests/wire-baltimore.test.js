const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { flat } = require("../tools/kit/map");
const { volumePlates } = require("../tools/volume-plates");
const { tables, figure } = require("../atlas/reader/volume-figure");
const wire = require("../data/figures/the-wire.json");
const works = require("../data/works/media.json");
const { worlds: [city] } = compile({ spec: require.resolve("../data/wire-baltimore/map.json") });
const { settlements, estimates } = city.places;
const stops = (season, route) => city.books[season - 1].routes.find(r => r.name === route).stops;

test("Baltimore places its public buildings, harbour and housing on the same scale", () => {
  const map = flat([14, 14, 1372, 932], [-76.668, 39.252, -76.555, 39.312]);
  const addresses = [
    ["Mitchell Courthouse", -76.6132, 39.2909], ["City Hall", -76.6107, 39.2909],
    ["Police headquarters", -76.6077, 39.2902], ["Western District station", -76.6449, 39.3005],
    ["The Baltimore Sun", -76.6122, 39.2954], ["Poe Homes", -76.6318, 39.2916],
    ["Hanover Street Bridge", -76.6161, 39.2583], ["The grain pier", -76.5888, 39.2700],
    ["Little Johnny’s", -76.5689, 39.2709],
  ];
  for (const [name, lon, lat] of addresses) {
    const [x, y] = map.at(lon, lat), [u, v] = settlements[name];
    assert.ok(Math.hypot(u - x, v - y) < 30, name);
  }
  assert.ok(estimates["The Pit"][1] < estimates["Franklin Terrace"][1] - 100);
  assert.ok(estimates.Hamsterdam[0] < settlements["City Hall"][0]);
});

test("each season gives its own evidence and marks guessed blocks as estimated", () => {
  const seen = new Map();
  city.books.forEach(({ title, routes, sources }, i) => {
    assert.equal(title, "Season " + (i + 1));
    for (const { visits, note, refs } of routes) {
      assert.ok(note && refs.length && refs.every(r => sources[r]));
      for (const v of visits) {
        assert.ok(v.id && v.note && v.refs.length && v.refs.every(r => sources[r]));
        if (estimates[v.place]) assert.match(v.note, /estimated/, v.place);
        if (!seen.has(v.place)) seen.set(v.place, []);
        seen.get(v.place).push(v.locator);
      }
    }
  });
  assert.deepEqual([...seen.keys()].sort(), Object.keys({ ...estimates, ...settlements }).sort());
  assert.deepEqual(seen.get("Bodie’s last corner"), ["S4E13"]);
  assert.deepEqual(seen.get("The corner store"), ["S5E8"]);
  assert.deepEqual(stops(1, "D’Angelo’s demotion"), ["Franklin Terrace", "The Pit"]);
  assert.deepEqual(stops(1, "Wallace, sent away"), ["The Pit", "Cambridge", "The Pit"]);
  assert.equal(city.passages.find(p => p.from === "Cambridge").break, "He comes back.");
  assert.deepEqual(stops(5, "Templeton’s story"), ["The Baltimore Sun", "City Hall", "The Baltimore Sun"]);
});

test("the county finds the body east of the bridge and McNulty sends the case west", () => {
  const [east, west, office] = stops(2, "McNulty’s tides");
  assert.deepEqual([east, west, office], ["East of the bridge", "West of the bridge", "Police headquarters"]);
  assert.ok(estimates[east][0] > estimates[west][0]);
  assert.match(city.geography.note, /March 2024/);
  assert.deepEqual(stops(2, "The can"), ["Container terminal", "Philadelphia"]);
  assert.equal(city.passages.find(p => p.to === "Philadelphia").break, "The ship sails on.");
  assert.ok(estimates["Container terminal"][0] > settlements["The grain pier"][0]);
  const deaths = city.geography.structures.filter(s => s.tint === "#dc211d").map(s => s.points[0]);
  assert.equal(deaths.filter(([x, y]) => x > 1150 && x < 1210 && y > 810 && y < 830).length, 13);
  assert.equal(deaths.filter(([x, y]) => x > 120 && x < 260 && y > 150 && y < 180).length, 9);
});

test("all 33 terms show a name on both screens whichever season is enlarged", () => {
  const plate = volumePlates();
  for (let season = 1; season <= 5; season++) {
    const work = { ...works.find(w => w.id === "the-wire-season-" + season), subject: "media" };
    work.aid = plate(work);
    const data = tables(work.aid), active = data.power.findIndex(r => r.season === season);
    for (const small of [false, true]) {
      const svg = figure(work, data, "power", active, { small });
      const marks = [...svg.matchAll(/<g data-view="power" data-point="(\d+)"[^>]*>(.*?)<\/g>/g)];
      assert.equal(marks.length, 33);
      for (const [, id, mark] of marks) {
        const label = mark.match(/<text [^>]*font-size="([\d.]+)"[^>]*>(.*?)<\/text>/);
        assert.equal(label?.[2], wire.short[data.power[id].label]);
        assert.ok(+label[1] >= 10.5);
      }
      if (!small) {
        const bands = [...svg.matchAll(/<rect [^>]*width="([\d.]+)"[^>]*fill="#(?:f1ecdb|f6f2e6)"/g)].map(m => +m[1]);
        assert.equal(bands.length, 5);
        assert.ok(Math.abs(bands[season - 1] / bands.reduce((total, w) => total + w) - .34) < .001);
      }
    }
  }
});
