const { test } = require("node:test");
const assert = require("node:assert/strict");
const { contains, plate } = require("../atlas/cartography");

const group = "children-of-earth-and-sky";
const [bay, time, family, wind] = require("./companion")(group, group, group + "-timeline", group + "-kin", group + "-wind");
const [watch] = bay.books[0].routes;

test("the eastern pass breaks the mountains on Senjan’s side of the bay", () => {
  const { coast, ridges, hills } = bay.land;
  const { titles } = bay.places;
  const [passX, passY] = titles["The eastern pass"];
  const mainland = coast.find(ring => contains(ring, ...titles.Senjan.slice(0, 2)));
  assert.ok(passX > titles.Senjan[0] && contains(mainland, passX, passY));
  assert.ok([...ridges, ...hills].flat().every(([x, y]) => contains(mainland, x, y)));
  const north = ridges.filter(line => line.every(([, y]) => y < passY));
  const south = ridges.filter(line => line.every(([, y]) => y > passY));
  assert.ok(north.length && south.length);
  assert.equal(north.length + south.length, ridges.length);
  assert.equal(bay.land.rivers.length, 0);
});

test("Danica’s turn north stays offshore and opens the private warning", () => {
  assert.deepEqual(watch.stops, ["The strand", "Senjan bay", "Within bowshot?"]);
  const [strand, pause, bow] = watch.stops.map(name => bay.places.settlements[name]);
  assert.ok(strand[0] > pause[0] && bow[1] < pause[1]);
  assert.deepEqual(bay.passages.map(p => p.mode), ["sea", "sea"]);
  const visit = watch.visits.find(v => v.id === "watch/wind");
  assert.equal(visit.links[0].hash, "#children-of-earth-and-sky-wind?item=warning");
  const { geom } = plate({ ...wind, assets: { grain: "", font: "" } }, Object.keys(wind.styles)[0]);
  const target = geom.hits.find(h => h.id === new URLSearchParams(visit.links[0].hash.split("?")[1]).get("item"));
  assert.match(target.note, /elder Neven notices the wind first.*borrows Danica’s senses/);
  assert.equal(wind.geography.sources[target.refs[0]], bay.books[0].sources[visit.refs[0]]);
  for (const { links } of watch.visits) for (const { hash } of links) {
    const [view, query] = hash.slice(1).split("?");
    const [key, value] = query.split("=");
    const items = view === time.id && key === "event" ? time.geography.events : view === wind.id && key === "item" ? geom.hits : [];
    assert.ok(items.some(h => h.id === value && h.locator && h.refs.length), hash);
  }
});

test("the breeze reaches two minds and the lull establishes no deliberate silence", () => {
  const spec = wind.geography.spec;
  const arc = spec.filter(m => m.mark === "link" && m.line !== "dashed" && m.line !== "dotted");
  assert.deepEqual(arc.map(m => [m.from, m.to]), [["senses", "warning"], ["warning", "answer"]]);
  assert.ok(arc.every(m => m.arrow === "end" && m.refs.length && m.locator));
  assert.equal(spec.find(m => m.id === "choice").line, "dashed");
  assert.match(spec.find(m => m.id === "lull").note, /fears a bura.*breeze eases.*nothing here says she has shut him out/);
  assert.match(spec.find(m => m.id === "growl").note, /Tico growls/);
  assert.match(spec.find(m => m.id === "splash").note, /Tico stiffens/);
});

test("the younger Neven inherits the name and Danica hears the elder", () => {
  const { edges, nodes, sources } = family.geography;
  assert.deepEqual(edges.filter(e => e.kind === "bond").map(e => [e.from, e.to]), [["elder", "danica"], ["elder", "younger"]]);
  assert.deepEqual(nodes.filter(n => n.name.startsWith("Neven")).map(n => n.generation), [0, 2]);
  const younger = nodes.find(n => n.id === "younger");
  assert.match(younger.note, /Allbery’s review.*Damaz/);
  assert.match(sources[younger.refs[1]], /eyrie.org/);
  assert.ok(nodes.every(n => !/Damaz/.test(n.name + n.epithet)));
});

test("both memories interrupt the watch and the later shipboard meeting has its own source", () => {
  const { events, sources } = time.geography;
  const at = id => events.find(e => e.id === id);
  assert.ok(at("reply").order < at("pyre").order && at("reply").t > at("pyre").t);
  assert.ok(at("lull").order < at("galley").order && at("lull").t > at("galley").t);
  assert.ok(at("wind").t < at("lull").t && at("lamp").t < at("oars").t);
  assert.ok(at("leonora").t > at("arrow").t && at("leonora").segment !== at("arrow").segment);
  assert.match(sources[at("leonora").refs[0]], /danica-and-leonora/);
  assert.deepEqual(events.map(e => e.name), time.books[0].routes[0].stops);
  for (const e of events) {
    assert.deepEqual(e.books, [bay.title]);
    assert.ok(e.locator && e.refs.length && e.refs.every(i => sources[i]), e.id);
  }
});
