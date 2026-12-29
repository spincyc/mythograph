const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { loadSourceGroup, sheetIdOf, unitCoverage } = require("../tools/kit/source");
const depth = require("../tools/depth");

const DATA_DIR = path.resolve(__dirname, "../data");
const GEN_DIR = path.resolve(__dirname, "../tools/generators");
const REFERENCE = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../research/depth-reference.json"), "utf8"));
const LIMITS = depth.thresholds(REFERENCE.sheets);
const facts = loadSourceGroup("sorcerers-house");
const ids = facts.manifest.sheets.map(sheetIdOf);

// Compile each sheet directly from its own map.json so parallel waves in unrelated
// directories never block this group's regression test, while still exercising full compilation.
const worlds = ids.map((id) => compile({ spec: path.join(DATA_DIR, id, "map.json"), reliefTier: "none" }).worlds[0]);
const byId = new Map(worlds.map((w) => [w.id, w]));
const routeOf = (id, name) => byId.get(id).books[0].routes.find((r) => r.name === name);
const event = (id) => facts.byId.events.get(id);
const person = (id) => facts.byId.entities.get(id);
const ties = (from, to) => facts.entities.relationships.filter((r) => r.from_id === from && r.to_id === to);

test("all Sorcerer’s House sheets are live, hold to standard 3 and pass review and depth", () => {
  assert.equal(worlds.length, 5);
  for (const w of worlds) {
    assert.equal(w.title, "The Sorcerer’s House", `${w.id} preserves curly-apostrophe collection title`);
    assert.equal(w.books[0].title, "The Sorcerer’s House", `${w.id} preserves curly-apostrophe book title`);
    assert.equal(fs.readFileSync(path.join(DATA_DIR, w.id, "STAGE"), "utf8").trim(), "live", `${w.id} STAGE is live`);
    assert.equal(w.geography.standard, 3, w.id);
    assert.deepEqual(review(w).filter((f) => f.level === "must"), [], `${w.id} has nothing that must be fixed`);
    for (const r of w.books[0].routes) {
      assert.ok(r.note, `${w.id}: “${r.name}” says what it is about`);
      if (r.members?.length) assert.ok(r.members.length >= 2, `${w.id}: “${r.name}” lists its members`);
      else assert.equal(r.visits.length, r.stops.length, `${w.id}: “${r.name}” has a visit for each stop`);
    }
    const row = depth.measure(w, depth.directoryBytes(path.join(DATA_DIR, w.id)));
    const required = depth.floors(row.archetype, row.metrics);
    const res = depth.evaluate(row.metrics, required);
    res.failed.push(...depth.integrity(w, row.metrics, required), ...depth.craftChecks(w));
    const cls = depth.classify(row, "new", LIMITS[row.chart], res);
    assert.equal(cls.status, "pass", `${w.id} passes depth.js (${cls.deficits.join("; ")})`);
    assert.deepEqual(row.weak, [], `${w.id} has 0 weak citation domains`);
  }
});

test("the facts rest on every letter and on the back matter, and the generators read nothing older", () => {
  const [{ units }] = unitCoverage(facts);
  assert.equal(units.filter((u) => /^Letter \d+$/.test(u.label)).length, 44);
  assert.equal(units.length, 46, "44 letters, the Compiler’s Note and the list of names");
  assert.deepEqual(units.filter((u) => !u.cited_in.length).map((u) => u.label), []);

  const dir = path.join(GEN_DIR, "sorcerers-house");
  for (const file of [dir + ".js", ...fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => path.join(dir, f))]) {
    const src = fs.readFileSync(file, "utf8").replace(/\/\/.*$/gm, "");
    assert.doesNotMatch(src, /readJSON\s*\(|research\/manifests|sorcerers-house-testimony/, `${path.basename(file)} makes zero legacy reads`);
  }
});

test("the last letter stays signed by George, and who wrote it stays open", () => {
  const letter = facts.byId.items.get("l44");
  assert.match(letter.name, /Signed George/);
  assert.match(letter.note, /the book does not say so/);
  assert.equal(facts.byId.epistemic_threads.get("ep-letter44-twin-swap").certainty, "disputed");
  // The reading in which Bax writes is offered, and never the one that a reader starts with.
  assert.equal(facts.byId.hypotheses.get("surface-george").default, true);
  assert.equal(facts.byId.hypotheses.get("bax-as-george").default, false);

  // The sheet weighs both twins alike, and both ways end at the same letter.
  const bax = routeOf("sorcerers-house-letters", "Could it be Bax?"), george = routeOf("sorcerers-house-letters", "It is signed George");
  assert.ok(Math.abs(bax.stops.length - george.stops.length) <= 1, `${bax.stops.length} clues for Bax, ${george.stops.length} for George`);
  assert.equal(bax.stops.at(-1), "The last letter");
  assert.equal(george.stops.at(-1), "The last letter");
  assert.match(bax.note, /never says which way is right/);
  assert.match(bax.visits.at(-1).note, /Or George/);
  for (const end of [bax, george]) assert.match(end.visits.at(-1).locator, /Letter 44/);
});

test("the letters stand in the compiler’s order, each with its writer and its reader", () => {
  const order = routeOf("sorcerers-house-letters", "In the compiler’s order");
  assert.equal(order.stops.length, 44);
  order.stops.forEach((stop, i) => {
    const letter = facts.structures.items.find((x) => x.ext?.letter_number === i + 1);
    assert.equal(stop, letter.name);
    assert.equal(order.visits[i].locator, letter.locator, stop);
  });
  assert.match(order.note, /leaves out all of them/, "the compiler has removed the dates");
  // Bax tells one night in four ways, and his reader is named each time.
  assert.deepEqual(routeOf("sorcerers-house-letters", "One night, four readers").stops.map((s) => s.split(" to ")[1]), ["Orizia", "Millie", "Shell", "George"]);
});

test("the family sheet proves some strangers to be kin and only guesses at the Greek", () => {
  const union = facts.entities.unions.find((u) => u.id === "martha_zwart");
  assert.deepEqual([...union.child_ids].sort(), ["bax_dunn", "emlyn_black", "george_dunn", "ieuan_black"]);
  assert.deepEqual(routeOf("sorcerers-house-genealogy", "Who they turn out to be").stops, ["Thelma Naber", "Martha Murrey", "Zwart Black", "Emlyn Black"]);

  // Mr. Black, Skotos and old Nick are one man. The other butler is a man of his own, and the Greek is a guess.
  assert.deepEqual(person("zwart_black").forms.map((f) => [f.name, f.certainty]), [
    ["Zwart Black", "canonical"], ["Mr. Black", "canonical"], ["Alexander Skotos", "canonical"], ["Old Nick", "canonical"],
  ]);
  assert.equal(ties("zwart_black", "nick").find((r) => r.kind === "disguise").certainty, "canonical");
  assert.equal(ties("zwart_black", "the_greek")[0].certainty, "inferred");
  assert.equal(person("the_greek").certainty, "disputed");
  assert.ok(person("nicholas_butler"));
  assert.notEqual(ties("zwart_black", "nicholas_butler")[0].certainty, "canonical", "only Nick says that Zwart grew Nicholas");

  assert.deepEqual(person("winkle_winker").forms.map((f) => f.name), ["Winkle", "Winker Inari"]);
  assert.ok(person("bax_dunn").forms.some((f) => /Henry Parkhill/.test(f.name)));
  assert.equal(person("lupine").forms.length, 3, "Lupine includes Hound of Horror & False Doris");
  assert.equal(person("lupine").forms.find((f) => f.name === "False Doris").certainty, "inferred");
});

test("small parts keep the roles that the letters give them", () => {
  // Goldwurm, and not Zwart, killed Ambrosius. Emlyn has it by hearsay.
  assert.ok(ties("goldwurm", "ambrosius").some((r) => r.kind === "killing"));
  assert.ok(!ties("zwart_black", "ambrosius").some((r) => r.kind === "killing"));
  assert.equal(event("sh-ambrosius-murder").certainty, "inferred");
  // Toby is a small dog and a footman, and no iron dog on a lawn.
  assert.deepEqual(person("toby").forms.map((f) => f.name), ["Toby (terrier)", "Sharp-eyed little footman"]);
  assert.doesNotMatch(JSON.stringify(person("toby")), /\biron\b|statue/i);
  // Quorn is a dwarf whom Ieuan chains. Bax, and not Doris, drives him out.
  assert.match(person("quorn").role_summary, /dwarf/i);
  assert.doesNotMatch(JSON.stringify(person("quorn")), /ogre/i);
  assert.ok(ties("ieuan_black", "quorn").some((r) => r.kind === "command"));
  assert.deepEqual(ties("doris_griffin", "quorn"), []);
  assert.match(routeOf("sorcerers-house", "The night in the cellar").visits[1].label, /Bax drives Quorn out/);
  // Hardaway sells land and is the executor. He is no banker.
  assert.match(person("jim_hardaway").role_summary, /executor/);
  assert.doesNotMatch(JSON.stringify(person("jim_hardaway")), /banker/i);
});

test("the house is a plain white house outside and has no fixed number of rooms", () => {
  const w = byId.get("sorcerers-house");
  assert.equal(w.geography.chart, "elevation");
  assert.equal(w.geography.horizon, 958, "the picture fills the sheet");
  const [grows, opens] = w.books[0].routes;
  assert.equal(grows.name, "How the house grows");
  assert.equal(grows.stops[0], "Side door");
  assert.match(grows.visits.at(-1).note, /shrinks when it stands empty/);
  for (const name of ["Attic", "Winding stair", "Master Bedroom", "Cellar"]) assert.ok(grows.stops.includes(name), name);
  for (const name of ["Goldwurm’s Spire", "Forest beyond the window", "Shrine"]) assert.ok(opens.stops.includes(name), name);
  // Kate is the first guest from town who sees the tower, so it is no fancy of Bax’s.
  assert.match(opens.visits.at(-1).label, /Kate sees the Spire/);
});

test("the timeline sets what happened before the letters against the letter that tells of it", () => {
  const w = byId.get("sorcerers-house-timeline");
  const g = w.geography;
  assert.equal(g.archetype, "chronicle");
  assert.deepEqual(new Set(g.events.map((e) => e.id)), new Set(facts.sheets[w.id].scope.event_ids));
  const shown = new Map(g.events.map((e) => [e.id, e]));
  for (const e of g.events) assert.equal(e.locator, event(e.id).locator, e.id);

  // Each thread runs from an older event to a later one that tells of it.
  for (const l of g.links) assert.ok(shown.get(l.from).t < shown.get(l.to).t, l.label);
  // The twins, the elopement and the orphanage come first and are told almost last.
  const oldest = [...g.events].sort((a, b) => a.t - b.t).slice(0, 3);
  assert.deepEqual(oldest.map((e) => e.id), ["sh-murray-photograph", "sh-martha-elopes", "sh-orphanage-twins"]);
  const told = g.events.map((e) => e.readingOrder).sort((a, b) => a - b), middle = told[told.length >> 1];
  for (const e of oldest) assert.ok(e.readingOrder > middle, `${e.name} is told late`);
  assert.equal([...g.events].sort((a, b) => a.t - b.t).at(-1).id, "sh-zwart-unmasked");

  const names = new Set(g.events.map((e) => e.name));
  for (const r of w.books[0].routes) for (const stop of r.stops) assert.ok(names.has(stop), `${r.name}: ${stop}`);
});

test("story time and letter order part where a letter looks back or two letters cross", () => {
  const before = (a, b) => event(a).story_order < event(b).story_order && event(a).reading_order > event(b).reading_order;
  assert.ok(before("sh-iron-mike-greek", "sh-warped-lakeshore"), "Letter 24 looks back to a time before Letter 23");
  assert.ok(before("sh-geas-motherhood", "sh-millie-photo"), "Letter 34 begins before Letter 33 is written");
  assert.ok(before("sh-nicholas-capture", "sh-riverman-battle"), "Letter 42 tells what goes on during the fight of Letter 41");
  assert.ok(Math.abs(event("sh-nicholas-capture").t - event("sh-riverman-battle").t) <= 3);
  // Bax’s dates are wrong and left out, so the calendar gives no day in spring that nobody gave.
  for (const e of facts.chronology.events) assert.doesNotMatch(e.calendar_date, /\b(?:March|April|May|June)\b|\b(?:19|20)\d\d\b/, e.id);
});

test("the valley map shows a river town inland, with its far bank only estimated", () => {
  const w = byId.get("sorcerers-house-medicine-man");
  assert.equal(w.geography.chart, "land");
  assert.deepEqual(w.land.coast, [], "Medicine Man lies far from any sea");
  assert.match(w.books[0].limits, /Few distances are told/, "the reader hears how little the letters say of the way");
  const { settlements, estimates } = w.places;
  for (const name of ["The Black House", "Riverman Inn", "Mrs. Naber’s house", "Martha Murrey’s house", "Country Hill office",
    "Trelawny’s office", "Lakeshore Inn", "Port Saint Jude"]) assert.ok(settlements[name], name);
  for (const name of ["The Skotos Strip", "Road to the lake", "Road of the wolves", "Ruined church and graveyard"]) {
    assert.ok(estimates[name] && !settlements[name], `nobody says where ${name} lies`);
  }
  const bax = routeOf(w.id, "Bax");
  assert.equal(bax.stops[0], "Riverman Inn");
  assert.equal(bax.stops[1], "The Black House");
  assert.equal(routeOf(w.id, "What the river brings back").stops.at(-1), "The Skotos Strip");
});
