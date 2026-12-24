const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const { validateSubject } = require("../engine/plates");

const series = ["black-company", "second-apocalypse", "covenant", "elric", "coldfire"];
const { worlds } = compile({ ids: series.flatMap(id => [id, id + "-timeline"]) });
const world = id => worlds.find(w => w.id === id);
const book = (id, title) => world(id).books.find(b => b.title === title);
const route = (id, title, name) => book(id, title).routes.find(r => r.name === name);
const timeline = id => world(id + "-timeline").geography;
const event = key => worlds.flatMap(w => w.geography.events || []).find(e => e.id === key);

test("each Annals entry has a sourced sequence, locations and named connections", () => {
  const works = require("../data/works/annals.json");
  const entries = validateSubject(require("../data/plates/annals.json"), works, "annals");
  for (const work of works) {
    const row = entries[work.id];
    assert.ok(row.events.length > 1 && row.places.length && row.links.length, work.title);
    const used = new Set([
      ...row.events.map(x => x[3]), ...row.places.map(x => x[3]),
      ...row.links.map(x => x[4]), ...(row.routes || []).map(x => x[4]),
    ]);
    assert.equal(used.size, row.sources.length, work.title);
  }
});

test("Darling is at Charm, while Case follows Raven south without her", () => {
  const id = "black-company-timeline";
  const { ribbons, sessions } = timeline("black-company");
  for (const session of sessions) {
    assert.deepEqual(session.members, event(session.eventId).actors);
    for (const member of session.members) assert.ok(ribbons.some(r => r.id === member), member);
  }
  const stops = route(id, "The Black Company", "Darling").stops;
  assert.deepEqual(stops, ["bc-darling", "bc-battle-charm", "bc-raven-leaves"].map(k => event(k).name));
  assert.ok(event("bc-battle-charm").actors.includes("rb-3"));
  assert.ok(!event("bc-case").actors.includes("rb-3"));
  assert.deepEqual(route(id, "The Silver Spike", "Darling").stops, [event("bc-spike-destroyed").name]);
  for (const name of ["Raven", "Philodendron Case"]) {
    assert.ok(route(id, "The Silver Spike", name).stops.includes(event("bc-case").name));
  }
});

test("the wagon goes to the castle, the menhir moves and the view through Smoke involves no road", () => {
  const id = "black-company";
  const wagon = name => route(id, "Shadows Linger", name).stops;
  assert.deepEqual(wagon("Raven"), wagon("Marron Shed"));
  assert.ok(wagon("Raven").includes("The Black Castle"));
  assert.ok(!route(id, "The White Rose", "Croaker").stops.includes("The Menhir"));
  assert.ok(!route(id, "Bleak Seasons", "Murgen").stops.includes("Overlook"));
  assert.match(route(id, "Bleak Seasons", "Murgen").note, /Overlook through Smoke/);
});

test("new recruits and captives do not inherit the Company’s entire itinerary", () => {
  const id = "black-company";
  assert.equal(route(id, "Shadow Games", "Mogaba").stops[0], "Gea-Xle");
  assert.ok(!route(id, "Shadow Games", "The Black Company").members.includes("Mogaba"));
  assert.ok(event("bc-gate").actors.includes("rb-6"));
  assert.ok(!event("bc-ice-stasis").actors.includes("rb-6"));
  assert.ok(!route(id, "Water Sleeps", "Sleepy’s Underground").members.includes("Suvrin"));
  assert.equal(route(id, "Water Sleeps", "Suvrin").stops[0], "Shadowgate");
});

test("the child at Ishuäl precedes Kellhus and the apparent Sarcellus kills Serwë", () => {
  assert.deepEqual(event("sa-ishual-sealed").actors, ["dunyain"]);
  assert.ok(event("sa-circumfix").actors.includes("serwe"));
  assert.match(route("second-apocalypse-timeline", "The Warrior-Prophet", "Serwë").note, /skin-spy/);
  const r = route("second-apocalypse", "The Thousandfold Thought", "Anasûrimbor Moënghus");
  assert.match(r.note, /wounded.*Cnaiür.*Chorae/);
  assert.ok(event("sa-kyudea").t < event("sa-moenghus").t);
  assert.match(event("sa-qirri").note, /Cû’jara Cinmoi.*second supply/);
});

test("the imperial family leaves Momemn together", () => {
  const north = name => route("second-apocalypse", "The Unholy Consult", name).stops.slice(0, 2);
  for (const name of ["Anasûrimbor Kellhus", "Esmenet", "Anasûrimbor Kelmomas"]) {
    assert.deepEqual(north(name), ["Momemn", "Agongorea"]);
  }
});

test("the two bargains, the Staff, and the ring have distinct participants and effects", () => {
  assert.deepEqual(event("tc-troy").actors, ["hile-troy", "wildwood"]);
  assert.equal(route("covenant", "The Power That Preserves", "Elena").stops.at(-1), "Colossus of the Fall");
  for (const name of ["Linden Avery", "Sunder", "Hollian"]) {
    assert.ok(!route("covenant", "The Wounded Land", name).stops.includes("Andelain"));
  }
  assert.ok(route("covenant", "The Wounded Land", "Thomas Covenant").stops.includes("Andelain"));
  assert.match(route("covenant", "White Gold Wielder", "Thomas Covenant").note, /Linden lifts the Sunbane/);
  const jump = timeline("covenant").links.find(l => l.from === "tc-staff-recovered" && l.to === "tc-demondim");
  assert.match(jump.note, /Covenant’s ring/);
  assert.equal(event("tc-revenant").axisLabel, "Two Riders");
  assert.match(event("tc-anele").worldLabel, /Croyel destroyed/);
  assert.match(event("tc-brinn-returns").worldLabel, /Promontory/);
});

test("Avan joins after the gate, and the three Tower rescuers differ from the earlier four", () => {
  const voyage = route("elric", "The Sailor on the Seas of Fate", "Voyage to R’lin K’ren A’a");
  assert.ok(voyage.members.includes("Duke Avan Astran"));
  assert.ok(!voyage.stops.includes("Crimson Gate"));
  assert.ok(event("el-four-who-are-one").actors.includes("champions"));
  assert.ok(!event("el-vanishing-tower").actors.includes("champions"));
  assert.ok(!route("elric", "The Bane of the Black Sword", "The Flame Bringers").stops.includes("Karlaak"));
  assert.ok(route("elric", "Stormbringer", "Melnibonéan Fleet").members.includes("Moonglum"));
});

test("Casca’s sacrifice is one event of two volumes, and Nightborn goes on after it", () => {
  const casca = event("cf-casca-sacrifice"), { events } = require("../data/coldfire-timeline/geography.json");
  assert.match(casca.date, /^Day 13/);
  assert.deepEqual(casca.books, ["Nightborn: Coldfire Rising", "When True Night Falls"]);
  const nightborn = events.filter(e => e.books.includes("Nightborn: Coldfire Rising"));
  assert.ok(nightborn.some(e => e.t > casca.t), "Leo dies after the ship has burned");
});

test("Coldfire shows whoever is there at a death, and not whom it is only told of", () => {
  const { events } = require("../sources/coldfire/chronology.json");
  const present = key => events.find(e => e.id === key).people.filter(p => !p.role || p.role === "present").map(p => p.entity_id);
  for (const [key, who] of [["cf-senzei", "senzei-reese"], ["cf-leo-sacrifice", "leon-case"], ["cf-dominion-amoril", "gerald-tarrant"], ["cf-wtnf-prince-bound", "jenseny-kierstaad"]]) {
    assert.ok(present(key).includes(who), key + " " + who);
  }
  assert.ok(!present("cf-senzei").includes("ciani-faraday"));
  assert.ok(!present("cf-cos-black-ridge-dawn").includes("gerald-tarrant"), "nobody can say that the stranger is Tarrant");
  assert.equal(event("cf-senzei").roles["ciani-faraday"], "mentioned");
});
