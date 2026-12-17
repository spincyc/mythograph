const assert = require("node:assert/strict");
const { test } = require("node:test");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { heightAt } = require("../tools/kit/shapes");
const [map, time, kin, watch] = require("./companion")(
  "all-the-seas-of-the-world", "all-the-seas-of-the-world", "all-the-seas-of-the-world-timeline",
  "all-the-seas-of-the-world-kin", "all-the-seas-of-the-world-watch",
);
const keyed = rows => Object.fromEntries(rows.filter(row => row.id).map(row => [row.id, row]));
const marks = keyed(watch.geography.spec);
const events = keyed(time.geography.events);

function checkTranslation(world, row) {
  const ch = /^Chapter ([IVX]+) · .+/.exec(row.locator)?.[1];
  assert.ok(ch, row.locator);
  const source = world.geography.sources[row.refs[0]];
  assert.match(source, /Все моря мира, trans. N. Kh. Ibragimova/);
  assert.ok(source.includes("Chapter " + ch + " · "), source);
  assert.equal(source, world.books[0].sources[row.refs[0]]);
}

test("The rocky strand flanks the Majriti landing without extending inland", () => {
  const { coast, hills, rivers, ridges } = map.land;
  const shore = coast[0].slice(1, -1); // Omit the two corners closing the land to the south.
  const [beach, waterline] = map.places.settlements["Majriti beach"];
  assert.equal(heightAt(shore, beach), waterline);
  assert.ok(hills.some(line => line.every(([x]) => x < beach)));
  assert.ok(hills.some(line => line.every(([x]) => x > beach)));
  for (const line of hills) for (const [x, y] of line) {
    const inland = y - heightAt(shore, x);
    assert.ok(inland > 0 && inland < 35);
    assert.ok(Math.abs(x - beach) > 80);
  }
  assert.deepEqual(rivers, []);
  assert.deepEqual(ridges, []);
});

test("The view from the Silver Wake stops offshore and resumes with the boat’s return", () => {
  const [out, rider, back, wake] = map.books[0].routes;
  assert.deepEqual(out.stops, ["Silver Wake", "Last glimpse", "Majriti beach"]);
  assert.deepEqual(rider.stops, ["Majriti beach", "Al-Siyab rides off", "Storytellers’ carpet"]);
  assert.deepEqual(back.stops, ["Majriti beach", "One man returns", "Silver Wake"]);
  assert.deepEqual(wake.stops, ["Silver Wake", "East under lights", "Abeneven harbour", "Main market"]);
  const last = out.visits[1];
  assert.equal(last.id, "boat/sight");
  assert.equal(last.links[0].hash, "#all-the-seas-of-the-world-watch?item=sight");
  assert.equal(last.locator, marks.sight.locator);
  assert.equal(marks.sight.locator, "Chapter I · unit 45");
  const direct = watch.geography.spec.filter(m => m.from === "rafel");
  assert.deepEqual(direct.map(m => m.to), ["sight", "fast"]);
  assert.equal(marks["rafel-fast"].onFocus, "rafel");
  for (const route of map.books[0].routes) for (const v of route.visits) {
    assert.ok(v.locator && v.note && v.links.length);
    for (const {hash} of v.links) {
      const [sheet, id] = hash.split(/\?(?:item|event)=/);
      if (sheet === "#" + watch.id) {
        assert.ok(marks[id] && hash === sheet + "?item=" + id);
        assert.deepEqual(v.refs, [0]);
      } else {
        assert.equal(sheet, "#" + time.id);
        assert.ok(events[id] && hash === sheet + "?event=" + id);
        if (v.refs[0] === 1) {
          assert.ok(v.refs.length > 1);
          assert.match(map.geography.sources[v.refs[1]], /Berkley, 2022/);
        } else {
          checkTranslation(map, v);
          assert.match(time.geography.sources[events[id].refs[0]], /Все моря мира/);
        }
      }
    }
  }
});

test("Four passengers land, one rows back and both onward journeys remain plans", () => {
  const landed = watch.geography.spec.filter(m => m.from?.endsWith("-out")).map(m => m.to);
  assert.deepEqual(landed, ["rower", "ghazzali", "third", "nadia"]);
  const next = id => watch.geography.spec.find(m => m.from === id).to;
  assert.deepEqual(landed.map(next), ["fast", "ride", "pair", "pair"]);
  assert.deepEqual(watch.geography.spec.filter(m => m.mark === "link" && m.line === "dashed").map(m => m.to),
    ["detour", "road"]);
  assert.match(marks.synopsis.locator, /Publisher/);
});

test("The account from the rail comes later but describes an earlier crossing", () => {
  assert.ok(events.land.t > events.sight.t && events.land.order < events.sight.order);
  assert.ok(events.ride.order < events.row.order && events.gone.order > events.row.order);
  assert.equal(events.ride.t, events.gone.t);
  assert.ok(events.row.t < events.fast.t && events.fast.t < events.order.t);
  for (const row of [...time.geography.events, ...time.geography.links, ...Object.values(marks)]) {
    assert.ok(row.locator && row.note);
    if (row.locator.includes("unit") || row.locator.includes("Publisher")) {
      assert.equal(row.refs[0], 0);
    } else if (row.refs[0] === 1) {
      assert.match(time.geography.sources[row.refs[1]], /Berkley, 2022/);
      assert.ok(row.refs.length > 1);
    } else {
      checkTranslation(time, row);
    }
    assert.deepEqual(row.books, [map.title]);
  }
});

test("Gaelle names the boys’ uncle and only the younger brother appears in their parents’ marriage", () => {
  const {edges, unions, nodes} = kin.geography;
  assert.deepEqual(unions.map(u => u.partners), [
    ["gaelle", "brother"], ["raina", "ellias"], ["tamir", "elder-vidal"], ["carlo", "anni"], ["folco", "caterina"], ["arimanno", "corinna"],
  ]);
  assert.ok(unions.every(u => u.kind === "marriage" && !u.partners.includes("rafel")));
  assert.deepEqual(unions[0].children, ["children"]);
  assert.match(unions[0].note, /IV .*XII .*XV /);
  assert.ok(unions.slice(1).every(u => !u.children?.length && (u.partners[0] === "tamir" ? u.note.startsWith("V ·") : u.note.startsWith("Principal Characters"))));
  assert.deepEqual(edges.filter(e => e.to === "children" || e.from === "children").map(e => e.from), ["rafel"]);
  assert.deepEqual(edges.filter(e => e.kind === "parent").map(e => [e.from, e.to]), [
    ["parents", "rafel"], ["parents", "brother"], ["farm", "nadia"], ["scholar", "ghazzali"], ["old", "keram"],
    ["farai", "ayaash"], ["raina", "vidal-sons"], ["carlo", "strani"], ["carlo", "aura"], ["piero", "sons"],
  ]);
  assert.equal(edges.find(e => e.to === "children").kind, "bond");
  assert.match(keyed(nodes).children.note, /parentage.*uncle/);
  assert.match(keyed(nodes).children.locator, /Chapter IV .*Chapter XV/);
  assert.ok(keyed(nodes).nadia.aliases.includes("Lenia Serrana"));
  assert.ok(edges.some(e => e.from === "nadia" && e.to === "carlo" && e.kind === "kin"));
  assert.ok(edges.some(e => e.from === "caterina" && e.to === "arimanno" && e.kind === "kin"));
  assert.equal(edges.find(e => e.from === "rafel" && e.to === "nadia").kind, "bond");
  assert.equal(edges.find(e => e.from === "dhiyan" && e.to === "nadia").kind, "bond");
});

test("The longer sample opens the city without turning the projected roads into visits", () => {
  assert.match(map.books[0].sources[1], /overdrive.com\/media\/6510130/);
  assert.deepEqual(map.passages.filter(p => p.break).map(p => [p.from, p.to]), [
    ["Al-Siyab rides off", "Storytellers’ carpet"], ["Majriti beach", "Kindath lodging"],
    ["Private door", "Palace gate"], ["Palace gate", "Boarded shop"], ["Western harbour", "Carlo’s ranch"],
  ]);
  const route = name => map.books[0].routes.find(r => r.name === name).stops;
  const ascent = route("The palace escort");
  assert.deepEqual(ascent, ["Teaching court", "Great temple", "Palace gate", "Citrus garden", "Lion fountain", "Outer stairs", "Private door"]);
  assert.deepEqual(route("Nadia leaves the palace"), [...ascent.slice(2).reverse(), "Boarded shop"]);
  assert.deepEqual(route("Ghazzali’s audience"), ["Private door", "Divan", "Fireplace", "Inner door"]);
  assert.equal(route("Back to the market").at(-1), "Boarded shop");
});

test("One empty chain appears twice and the shop scene follows the audience", () => {
  assert.equal(events.glint.t, events.chain.t);
  assert.ok(events.glint.order < events.thefts.order && events.thefts.order < events.chain.order);
  assert.ok(events.thefts.t < events.chain.t);
  assert.ok(events.proof.t < events.death.t);
  assert.ok(time.geography.links.some(l => l.from === "glint" && l.to === "chain" && l.kind === "foreshadow"));
  assert.ok(time.geography.links.some(l => l.from === "proof" && l.to === "death" && l.kind === "causal"));
});

test("The watch compares changes of light and keeps Nadia’s veil on the shore", () => {
  assert.deepEqual(marks.bay.refs, [0, 1]);
  assert.deepEqual(marks.veil.refs, [0, 2]);
  assert.deepEqual(marks.merchant.refs, [0, 3, 4]);
  assert.equal(marks["bay-rafel"].to, "rafel");
  assert.equal(marks["east-merchant"].from, "east");
  assert.equal(marks["nadia-veil"].arrow, "none");
});

test("The two ships and the two shops have different routes to the port", () => {
  const route = name => map.books[0].routes.find(r => r.name === name);
  assert.deepEqual(route("The second shop").stops, ["Boarded shop", "Second shop", "Abeneven harbour"]);
  assert.deepEqual(route("North with the prizes").stops, ["Abeneven", "Marsena", "Sorenica"]);
  assert.deepEqual(route("Elie’s command").stops, ["Seressa", "Eastern landing", "Harbour tower", "Tarouz"]);
  assert.deepEqual(route("Folco and Skandir").stops, ["Seressa", "Eastern landing", "Ruins", "Tarouz"]);
  assert.deepEqual(route("The summer ride").stops, ["Seressa", "Firenta", "Western harbour", "Carlo’s ranch"]);
  for (const r of map.books[0].routes) assert.ok(r.stops.length >= 3);
});

test("The full telling crosses the earlier capture and looks past the summer ending twice", () => {
  const later = time.geography.events.slice(events.death.order);
  for (const row of later) checkTranslation(time, row);
  assert.deepEqual([...new Set(later.map(e => e.locator.split(" ")[1]))],
    ["III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI"]);
  assert.ok(events.capture.t < events.dark.t && events.capture.order > events.nephews.order);
  assert.ok(events.letter.t < events.fleet.t && events.letter.order > events.fleet.order);
  assert.ok(events.legacy.t > events.home.t && events.retirement.t > events.home.t);
  assert.equal(later.at(-1).id, "home");
  const paths = new Set(time.books[0].routes.flatMap(r => r.stops));
  assert.ok(later.every(e => paths.has(e.name)), later.filter(e => !paths.has(e.name)).map(e => e.name).join(", "));
});

test("All four views of the landing fit the library", () => {
  for (const view of [map, time, kin, watch]) assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
});
