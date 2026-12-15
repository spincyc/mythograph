const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const keys = ["broken-earth", "dune", "foundation", "hyperion", "three-body", "expanse"];
const worlds = compile({ ids: keys.map((id) => id + "-timeline") }).worlds;
const world = (key) => worlds.find((w) => w.id === key + "-timeline");
const timeline = (key) => world(key).geography;
const event = (g, id) => g.events.find((e) => e.id === id);
const precedes = (g, ...ids) => {
  for (let i = 1; i < ids.length; i++) {
    assert.ok(event(g, ids[i - 1]).t < event(g, ids[i]).t, ids.slice(i - 1, i + 1).join(" before "));
  }
};

test("Every scene and timeline connection has a locator and usable references, and arcs include every selected scene", () => {
  for (const { geography: g, books } of worlds) {
    assert.ok(g.chronology.basis && g.chronology.uncertainty);
    for (const item of [...g.events, ...g.links]) {
      assert.match(item.locator, / · .+/);
      assert.ok(item.refs?.length);
      for (const ref of item.refs) assert.match(g.sources[ref], /^https:\/\//);
    }
    for (const b of books) {
      const by = g.warp?.mode === "narrative" ? "order" : "t";
      const expected = g.events.filter((e) => e.books.includes(b.title)).sort((a, b) => a[by] - b[by]);
      assert.deepEqual(b.routes[0].stops, expected.map((e) => e.name), b.title);
    }
  }
});

test("The Obelisk Gate revisits Meov and Tirimo before the siege", () => {
  const g = timeline("broken-earth");
  const survival = event(g, "be-schaffa-survives");
  assert.ok(survival.t < event(g, "be-nassun-south").t);
  assert.ok(survival.order > event(g, "be-nassun-south").order);
  precedes(g, "be-shattering", "be-alabaster-corepoint", "be-journal", "be-moon-restored", "be-essun-reborn");
  assert.ok(!g.links.some((l) => l.kind === "time-loop"));
});

test("Dune separates the original Duncan, Hayt and the memories of later gholas", () => {
  const g = timeline("dune");
  precedes(g, "idaho-last-stand", "hayt-ghola-arrives", "twins-born-paul-exile", "hayt-awakens", "scytale-hostage", "paul-exile");
  precedes(g, "idaho-river-ambush", "teg-globe", "duncan-murbella-imprint", "murbella-agony", "battle-junction");
  assert.match(event(g, "lampadas-sharing").note, /escapes.*destruction.*Rebecca/);
});

test("Foundation overlaps the prequel epilogue and distinguishes the two searches", () => {
  const g = timeline("foundation");
  assert.deepEqual(new Set(event(g, "seldon-death").books), new Set(["Foundation", "Forward the Foundation"]));
  precedes(g, "seldon-trial", "encyclopedia-exile", "seldon-death", "first-seldon-crisis");
  precedes(g, "channis", "rossem-mule-defeat", "arkady-kalgan", "fake-purge-restoration");
  precedes(g, "sayshell-gaia-standoff", "comporellon", "aurora", "spacer-worlds-odyssey", "melpomenia", "alpha", "lunar-daneel-revelation");
});

test("Hyperion tracks the two Rachels and opposite positions of the two-year stay in Aenea’s and Raul’s lives", () => {
  const g = timeline("hyperion");
  assert.ok(g.links.some((l) => l.kind === "retrograde" && l.from === "rachel-grown" && l.to === "moneta-infant"));
  assert.equal(event(g, "shared-moment").t, event(g, "aenea-martyrdom-pax-falls").t);
  const routes = world("hyperion").books.at(-1).routes;
  for (const name of ["Aenea", "Raul Endymion"]) {
    const { stops } = routes.find((r) => r.name === name);
    const index = (id) => stops.indexOf(event(g, id).name);
    assert.ok(index("aenea-two-years") >= 0 && index("tien-shan-reunion") >= 0);
    assert.equal(index("aenea-two-years") < index("tien-shan-reunion"), name === "Aenea");
  }
});

test("Death’s End rewinds the account to show the transmission before the delayed news on Earth", () => {
  const g = timeline("three-body");
  precedes(g, "tianming-star", "staircase-program", "zhang-flight", "doomsday-battle-droplet");
  precedes(g, "swordholder-transfer-fails", "4d-ring-gravity-broadcast", "australia-reprieve", "galactic-humans-founded");
  assert.match(event(g, "dx3906-planet-blue").date, /409/);
});

test("The Expanse distinguishes the Tecoma burst from the later destruction of Medina", () => {
  const g = timeline("expanse");
  precedes(g, "tecoma-burst", "avasarala-dies-tecoma", "bobbie-destroys-tempest", "laconia-raid-amos-reborn");
  precedes(g, "holden-injection", "sol-diaspora-isolation", "ring-network-destroyed", "musafir-earth-epilogue");
  for (const s of g.sessions) {
    const e = event(g, s.eventId);
    assert.equal(s.name, e.name);
    assert.deepEqual(s.books, e.books);
    assert.ok(s.t0 <= e.t && e.t <= s.t1);
  }
});
