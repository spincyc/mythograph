const test = require("node:test");
const assert = require("node:assert/strict");

const load = (id, file = "geography.json") => require("../data/" + id + "-timeline/" + file);
const event = (g, id) => g.events.find((e) => e.id === id);
const link = (g, from, to) => g.links.find((l) => l.from === from && l.to === to);

test("Each chronology and its links point to identifiable scenes, and the volume tour keeps to its own events", () => {
  for (const id of ["firefall", "rifters", "sun-eater", "dark", "solar-cycle", "pirate-freedom"]) {
    const g = load(id);
    for (const item of [...g.events, ...g.links, g.chronology]) {
      if (item !== g.chronology) assert.ok(item.locator, item.name || item.label);
      assert.ok(item.refs.length > 0);
      for (const index of item.refs) assert.match(g.sources[index], /^https?:\/\/|; checked against an unofficial |\([^)]*\d{4}[^)]*\)/);
    }
    const { books, standard } = load(id, "map.json");
    for (const file of books) {
      const { title, routes } = load(id, file);
      const events = g.events.filter((e) => e.books.includes(title));
      const names = new Set(events.map((e) => e.name));
      // A painted sheet may show scenes that no tour visits. Every stop of its tours is still one of them.
      if (standard === 3) for (const r of routes) assert.deepEqual(r.stops.filter((s) => !names.has(s)), [], `${title}: ${r.name}`);
      else assert.deepEqual(new Set(routes[0].stops), names, title);
    }
  }
});

test("Dark has separate outcomes at the apocalypse and the 1971 bridge", () => {
  const g = load("dark");
  assert.equal(link(g, "dk-a2020-fork", "dk-b2019-arrival").kind, "world-hop");
  assert.equal(link(g, "dk-a2020-fork", "dk-a2023-noah").kind, "divergence");
  assert.equal(link(g, "dk-o1971-crash", "dk-o1986-split").kind, "causal");
  assert.equal(link(g, "dk-a1986-corridor", "dk-o1971-rescue").kind, "world-hop");
  assert.equal(link(g, "dk-o1971-rescue", "dk-o1986-split"), undefined);
});

test("Wolfe’s two journeys distinguish calendar reversal from a projected second crossing", () => {
  const g = load("solar-cycle");
  assert.ok(event(g, "sc-conciliator-gyoll").t < event(g, "sc-yesod-trial").t);
  assert.equal(link(g, "sc-dis-tender-jump", "sc-conciliator-gyoll").kind, "retrograde");
  assert.equal(link(g, "sc-west-pole-gaon", "sc-rajan-gaon").kind, "world-hop");
  assert.ok(event(g, "sc-severian-cilinia").t > event(g, "sc-dorp-trial").t);
  const p = load("pirate-freedom");
  assert.equal(link(p, "pf-ignacio-guards", "pf-gulf-return").kind, "time-jump");
  assert.equal(link(p, "pf-ignacio-plan", "pf-ignacio-guards").certainty, "inferred");
});

test("Hadrian’s calendar, lived ages and returns are separately attested", () => {
  const g = load("sun-eater");
  assert.match(event(g, "pharaoh").note, /forty-eight.*twelve/);
  assert.match(event(g, "oliva").date, /384/);
  assert.match(event(g, "fire-school").date, /616/);
  assert.ok(event(g, "dragon-dead").t < event(g, "battle-gododdin-sun-eaten").t);
  assert.ok(event(g, "final-return").t > event(g, "tenba-judgment-meridian").t);
  assert.match(event(g, "final-return").date, /undisclosed/);
});

test("Rifters reaches the ridge before the jump, Seppuku is named before the volume division", () => {
  const g = load("rifters");
  assert.deepEqual(event(g, "atlantic").books, ["Maelstrom"]);
  assert.equal(event(g, "incoming").segment, "rif-bmax");
  assert.equal(event(g, "return-ashore").segment, "rif-seppuku");
  assert.ok(event(g, "atlantis-threat").t < event(g, "atlantis-rifter-standoff").t);
});

test("Firefall keeps the father off Theseus and the two accounts on distinct clocks", () => {
  const g = load("firefall");
  const moore = g.ribbons.find((r) => r.label === "Jim Moore");
  assert.ok(!g.sessions.some((s) => s.region === "ff-theseus-oort" && s.members.includes(moore.id)));
  assert.match(event(g, "wake").date, /1,800/);
  assert.match(event(g, "desert").date, /fourteen years/i);
  assert.ok(event(g, "chinese-room-revelation").t < event(g, "bates-scrambler-capture").t);
  assert.ok(event(g, "valerie-dies").t < event(g, "valerie-portia-earth-coup").t);
  for (const s of g.sessions) {
    const e = event(g, s.eventId);
    assert.equal(s.name, e.name);
    assert.ok(s.t0 <= e.t && e.t <= s.t1, e.name);
  }
});
