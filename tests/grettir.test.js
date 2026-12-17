const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const map = require("../atlas/cartography");
const { geometry } = require("../engine/geography");
const { buildSite, renderHTML, renderThumbSVG, plateLimit } = require("../tools/build");
const { library } = require("../tools/data");

const data = library({ ids: ["grettir", "treasure-island"], vectorOnly: true });
const grettir = data.worlds.find(w => w.id === "grettir");
const island = data.worlds.find(w => w.id === "treasure-island");
const [saga] = grettir.books;
const visits = saga.routes.flatMap(r => r.visits);
const note = id => visits.find(v => v.id === id).note;

test("Grettir has one summer to go when the ladder is left down", () => {
  const [road, swim, stump, head] = saga.routes.filter(r => r.major);
  assert.deepEqual(road.stops, [
    "Bjarg", "Reykjaholar", "Vatnsfjord", "Ljarskogar", "Kjol", "Hjalli", "Arnarvatn Heath",
    "Hallmund’s cave", "Fagraskogafjall", "Thorisdal", "Reykja Heath", "Sandhaugar", "Modruvellir",
    "Bjarg", "Glaumbaer", "Reykir", "Drangey",
  ]);
  assert.deepEqual(grettir.passages.filter(p => p.break).map(p => [p.from, p.to]), [["Thorisdal", "Reykja Heath"]]);
  assert.match(note("road/snow"), /sleep at Reynines/);
  assert.match(note("thing/sentence"), /nineteen years.*one summer/);
  assert.deepEqual(swim.stops, ["Drangey", "Reykir", "Drangey"]);
  assert.match(note("swim/boat"), /back by boat/);
  assert.deepEqual(swim.visits[1].refs.map(i => saga.sources[i].split("/").at(-1)), ["pg347.txt", "pg12747.txt"]);
  assert.deepEqual(stump.stops, ["Vidvik", "Drangey", "Off Drangey", "Drangey", "Off Drangey", "Drangey"]);
  assert.match(note("stump/axe"), /right leg above the knee/);
  assert.match(note("angle/ladder"), /Illugi holds his shield/);
  assert.deepEqual(head.stops, ["Drangey", "Vidvik", "Bjarg"]);
  assert.match(note("head/sword"), /already dead/);
  assert.ok(visits.every(v => v.locator.startsWith("Ch. ") && v.refs.length));
});

test("the night palette belongs to illustrated land and leaves Ink available", () => {
  assert.throws(() => geometry({ geography: { night: 1 } }, "test"), /night.*true or false/);
  assert.throws(() => geometry({ geography: { chart: "stars", night: true } }, "test"), /night/);
  assert.deepEqual(grettir.styles.ink, island.styles.ink);
  const plate = map.plate({ ...grettir, assets: data.shared }, "parchment");
  assert.ok(plate.c.dark);
  const thumb = renderThumbSVG(grettir);
  assert.ok(Buffer.byteLength(thumb) <= plateLimit(grettir));
  for (const svg of [plate.ground, thumb]) {
    assert.ok(svg.includes(plate.c.oceanCenter));
    assert.match(svg, /#ffd559/i, "gold windows survive the dark ground");
  }
  const home = (scale, terrain) => plate.labelsLayout(map.world, scale, { displayOpts: { terrain } })
    .settlements.find(s => s.name === "Bjarg");
  assert.ok(home(1, true).suppressMarker);
  assert.ok(!home(1, false).suppressMarker);
  assert.equal(home(0.5, true).label.oy / 2, home(1, true).label.oy, "the label stays outside the house");
});

test("the site and standalone reader keep ordinary parchment and moonlight on the same shelf", t => {
  const scratch = path.resolve(__dirname, "../.scratch");
  fs.mkdirSync(scratch, { recursive: true });
  const dir = fs.mkdtempSync(path.join(scratch, "grettir-"));
  t.after(() => fs.rmSync(dir, { force: true, recursive: true }));
  buildSite(data, dir, { vectorOnly: true });
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "data", "manifest.json"), "utf8"));
  const html = renderHTML({ ...data, worlds: [...data.worlds].reverse() }, { minify: false });
  const embedded = JSON.parse(html.match(/id="atlas-data">([^<]+)<\/script>/)[1]);
  for (const { worlds, styles } of [manifest, embedded]) {
    const parchment = id => {
      const w = worlds.find(w => w.id === id);
      return styles[w._styleKey || w.chart || w.geography.chart].parchment;
    };
    assert.equal(parchment("grettir").label, "Moonlight");
    assert.equal(parchment("treasure-island").label, "Parchment");
    assert.notEqual(parchment("grettir").sea, parchment("treasure-island").sea);
  }
});
