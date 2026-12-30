const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { loadSourceGroup, sheetIdOf, unitCoverage } = require("../tools/kit/source");
const { checkCorpus } = require("../tools/cite-check");
const { breakBefore } = require("../atlas/journeys");
const depth = require("../tools/depth");

const DATA_DIR = path.resolve(__dirname, "../data");
const GEN_DIR = path.resolve(__dirname, "../tools/generators");
const REFERENCE = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../research/depth-reference.json"), "utf8"));
const LIMITS = depth.thresholds(REFERENCE.sheets);
const facts = loadSourceGroup("wizard-knight");
const ids = facts.manifest.sheets.map(sheetIdOf);
const { worlds } = compile({ ids, reliefTier: "none" });

const worldOf = (id) => worlds.find((w) => w.id === id);
const volume = (id, title) => worldOf(id).books.find((b) => b.title === title);
const routeOf = (id, title, name) => volume(id, title).routes.find((r) => r.name === name);
const event = (id) => facts.byId.events.get(id);
const person = (id) => facts.byId.entities.get(id);
const thread = (id) => facts.byId.epistemic_threads.get(id);
const ties = (from, to) => facts.entities.relationships.filter((r) => r.from_id === from && r.to_id === to);
const cast = (id) => event(id).people.map((p) => p.entity_id);

function jsonText(id) {
  const files = fs.readdirSync(path.join(DATA_DIR, id), { withFileTypes: true, recursive: true });
  return files.filter((f) => f.isFile() && f.name.endsWith(".json"))
    .map((f) => fs.readFileSync(path.join(f.parentPath, f.name), "utf8")).join("\n");
}

test("all Wizard Knight sheets are live, hold to standard 3 and pass review and depth", () => {
  assert.equal(worlds.length, 7);
  for (const w of worlds) {
    assert.equal(w.title, "The Wizard Knight", w.id);
    for (const b of w.books) assert.ok(["The Knight", "The Wizard"].includes(b.title), `${w.id}: ${b.title}`);
    assert.equal(fs.readFileSync(path.join(DATA_DIR, w.id, "STAGE"), "utf8").trim(), "live", `${w.id} STAGE is live`);
    assert.equal(w.geography.standard, 3, w.id);
    assert.deepEqual(review(w).filter((f) => f.level === "must"), [], `${w.id} has nothing that must be fixed`);
    for (const r of w.books.flatMap((b) => b.routes)) {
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

// What Wolfe has said and what readers have found, by name and address. The facts never rest on it.
const RESEARCH = Object.entries(require("../sources/wizard-knight/citations.json").sources).filter(([id]) => id.startsWith("wk-res-")).map(([, s]) => s);

test("the facts rest on the printed books alone, and the generators read nothing older", () => {
  for (const { units } of unitCoverage(facts)) assert.deepEqual(units.filter((u) => !u.cited_in.length).map((u) => u.label), []);
  for (const id of ids) {
    const raw = RESEARCH.reduce((text, s) => text.replaceAll(JSON.stringify(s), '"research"'), jsonText(id));
    assert.doesNotMatch(raw, /https?:\/\//i, `${id} cites print, and a web page only as named research`);
    // The book does not say where in America the cabin stands.
    assert.doesNotMatch(raw, /minnesota/i, `${id} names no state`);
    assert.doesNotMatch(raw, /Mountain of Fire \(Island\)/i, `${id} knows one Mountain of Fire`);
  }
  const cite = checkCorpus({ group: "wizard-knight" });
  assert.equal(cite.errors, 0);
  assert.equal(cite.warnings, 0);

  const dir = path.join(GEN_DIR, "wizard-knight");
  for (const file of [dir + ".js", ...fs.readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => path.join(dir, f))]) {
    const src = fs.readFileSync(file, "utf8").replace(/\/\/.*$/gm, "");
    assert.doesNotMatch(src, /readJSON\s*\(|research\/manifests|wizard-knight-worlds-base/, `${path.basename(file)} makes zero legacy reads`);
  }
});

test("seven worlds lie one below the other, and no fixed rate turns the time of one into another’s", () => {
  assert.match(require("../data/questions.json")["wizard-knight"], /above Mythgarthr.*beneath/);
  const w = worldOf("wizard-knight-worlds");
  assert.equal(w.geography.chart, "elevation");
  const layers = facts.geography.theaters.find((t) => t.id === "seven-worlds").elevation_layers;
  const order = [...layers].sort((a, b) => a.rank - b.rank).map((l) => l.name);
  assert.deepEqual(order, ["Elysion", "Kleos", "Skai", "Mythgarthr", "Aelfrice", "Muspel", "Niflheim"]);
  const heights = order.map((name) => w.places.titles[name][1]);
  assert.deepEqual(heights, [...heights].sort((a, b) => a - b), "each name is lettered below the one above it");

  // Able goes down through every world and up again. The most low god sits at the bottom of the second book.
  const first = routeOf(w.id, "The Knight", "Down to the fire and up to Skai").stops;
  assert.equal(first[0], "the cabin in America");
  assert.equal(first.at(-1), "Valfather’s Castle");
  assert.ok(routeOf(w.id, "The Wizard", "To the most low god and back").stops.includes("Niflheim"));
  assert.doesNotMatch(jsonText(w.id), /not Niflheim/i);
  assert.match(thread("ep-10-multiworld-clock-engine").textual_evidence, /no fixed rule/);
});

test("the coast of Mythgarthr keeps the bearings of the book, with north on the left", () => {
  const w = worldOf("wizard-knight-mythgarthr");
  assert.equal(w.geography.chart, "land");
  assert.equal(w.geography.allEstimated, true);
  assert.match(volume(w.id, "The Knight").limits, /no map/, "the reader hears that the book draws none");
  const at = (name) => w.places.settlements[name] || w.places.estimates[name] || w.places.details[name];
  const northOf = (a, b) => assert.ok(at(a)[0] < at(b)[0], `${a} lies north of ${b}`);
  northOf("Irringsmouth", "Forcetti");
  northOf("Irringsmouth", "Sheerwall");
  northOf("Grotto of the Griffin", "Griffinsford");
  northOf("Utgard", "the pass of the War Way");
  northOf("the pass of the War Way", "Irringsmouth");
  northOf("Kingsdoom", "Mountain of Fire");
  northOf("Mountain of Fire", "the Greenflood");
  // The Greenflood comes from the mountains in the east, which is the top of this sheet, and runs to the sea.
  const ends = w.land.rivers.map((r) => r.points || r).map((r) => [r[0], r.at(-1)]);
  assert.ok(ends.some(([from, to]) => Math.hypot(to[0] - at("the Greenflood")[0], to[1] - at("the Greenflood")[1]) < 90
    && to[1] - from[1] > 2 * Math.abs(to[0] - from[0])), "the Greenflood runs from east to west");
  assert.equal(facts.byId.places.get("thortower").within_id, "kingsdoom");
  // Nobody tells where Jotunhome lies, so it has a note and no mark.
  assert.equal(at("Jotunhome"), undefined);
  assert.match(volume(w.id, "The Wizard").limits, /Jotunhome is left out/);
});

test("a journey stops at the place of its scene wherever the map shows it, and Able comes up again in Kingsdoom", () => {
  const w = worldOf("wizard-knight-mythgarthr");
  const drawn = new Set(Object.values(w.places.ids));
  let own = 0;
  for (const { title, routes } of facts.sheets[w.id].books) for (const { itinerary_id, name } of routes) {
    const told = new Map(facts.byId.itineraries.get(itinerary_id).visits.map((v) => [v.id.replaceAll("_", "-"), v]));
    const route = routeOf(w.id, title, name);
    route.stops.forEach((stop, i) => {
      const { place_id, scene_id } = told.get(route.visits[i].id);
      const places = [place_id, ...facts.byId.scenes.get(scene_id).place_ids];
      // A cabin or a camp without a mark of its own is shown at the next mark. A place that has one keeps it.
      if (!drawn.has(place_id)) return;
      assert.ok(places.includes(w.places.ids[stop]), `${title}, ${name}: ${stop}`);
      own++;
    });
  }
  assert.ok(own > 0);
  const able = facts.byId.itineraries.get("the-wizard/able_art").visits.map((v) => v.place_id);
  const deep = able.indexOf("niflheim-ice-throne");
  assert.ok(deep > able.indexOf("thortower-level-12"), "the stairs under the dungeon lead down");
  assert.ok(able.indexOf("kingsdoom", deep) > deep, "he comes up again in the city");
});

test("old man Toug and his son Toug are two people", () => {
  assert.ok(person("old_man_toug") && person("toug"));
  const family = facts.entities.unions.find((u) => u.partner_ids.includes("old_man_toug"));
  assert.ok(family.child_ids.includes("toug") && family.child_ids.includes("ulfa"));
  // The father leads Able to the outlaws. The son finds the griffin and rides it.
  for (const id of ["wk-k-old-toug-guide", "wk-k-best-shot"]) assert.ok(cast(id).includes("old_man_toug") && !cast(id).includes("toug"), id);
  for (const id of ["wk-k-white-griffin", "wk-k-grengarm-skai"]) assert.ok(cast(id).includes("toug") && !cast(id).includes("old_man_toug"), id);
  const route = volume("wizard-knight-mythgarthr", "The Knight").routes.find((r) => r.name === "Toug");
  assert.equal(route.entity_id, "toug");
  assert.equal(route.stops.at(-1), "Grotto of the Griffin");
});

test("the family sheet gives a king, a princess and a dragon the same parents", () => {
  const dragon = facts.entities.unions.find((u) => u.partner_ids.includes("uthor"));
  assert.ok(dragon.partner_ids.includes("muspel_dragon"));
  assert.deepEqual([...dragon.child_ids].sort(), ["arnthor", "morcaine", "setr_garsecg"]);
  const giants = facts.entities.unions.find((u) => u.partner_ids.includes("hymir"));
  assert.ok(giants.partner_ids.includes("gerda"));
  assert.deepEqual([...giants.child_ids].sort(), ["heimir", "hela"]);
  assert.ok(person("setr_garsecg").forms.some((f) => f.name === "Garsecg"), "Garsecg is a shape of Setr");
  const { scope } = facts.sheets["wizard-knight-genealogy"];
  for (const id of [...dragon.partner_ids, ...dragon.child_ids, ...giants.partner_ids, ...giants.child_ids]) assert.ok(scope.entity_ids.includes(id), id);
});

test("what the letter leaves open is not told as a fact", () => {
  // Two boys were changed for each other: that Able was not Berthold’s brother is told, and that Mag was his mother is not.
  assert.ok(person("lost_able") && person("able_art") && person("ben") && person("bold_berthold"));
  assert.notEqual(ties("bold_berthold", "able_art").find((r) => r.kind === "sibling").certainty, "canonical");
  assert.notEqual(ties("bold_berthold", "ben")[0].certainty, "canonical");
  assert.notEqual(ties("mag", "able_art")[0].certainty, "canonical");
  assert.notEqual(ties("mag", "ben")[0].certainty, "canonical");
  assert.equal(thread("rd-who-is-ables-mother").certainty, "inferred");
  assert.equal(thread("rd-are-ben-and-bold-berthold-one").certainty, "inferred");
  assert.equal(thread("ep-06-gilling-murder").certainty, "inferred");
  assert.equal(thread("rd-is-able-real-or-only-remembered").certainty, "disputed");

  const ben = routeOf("wizard-knight-helm", "The Wizard", "What he sees").visits.at(-1);
  assert.match(ben.label, /Ben in Berthold’s place/);
  assert.match(ben.note, /cannot explain/);
  const king = routeOf("wizard-knight-utgard", "The Wizard", "The two wounds of the king");
  assert.match(king.visits.find((v) => /Who stabbed/.test(v.label)).note, /a hand nobody saw/);
});

test("the timeline lets Able look back on himself and keeps the letter at the end", () => {
  const w = worldOf("wizard-knight-timeline");
  const g = w.geography;
  assert.equal(g.archetype, "chronicle");
  assert.equal(w.tier, "timeline");
  assert.deepEqual(new Set(g.events.map((e) => e.id)), new Set(facts.sheets[w.id].scope.event_ids));
  const shown = new Map(g.events.map((e) => [e.id, e]));
  for (const e of g.events) assert.equal(e.locator, event(e.id).locator, e.id);
  const compared = JSON.stringify(require("../data/comparisons.json")).match(/#wizard-knight-timeline\?event=([\w-]+)/)[1];
  assert.ok(shown.has(compared), `${compared} is the target of a comparison`);
  assert.equal(shown.get("wk-letter").lod, 0, "wk-letter remains a Tier-0 resting milestone");
  const resting = g.events.filter((e) => !(e.minZoom > 1)).sort((a, b) => a.t - b.t);
  assert.equal(resting.at(-1).id, "wk-letter");
  assert.equal([...g.events].sort((a, b) => a.t - b.t).at(-1).id, "wk-w-glossary");

  // From the spring in Skai he comes to the boy on Bluestone Island, who is himself.
  const back = g.links.find((l) => l.kind === "retrograde");
  assert.deepEqual([back.from, back.to], ["w-spring-mimir", "wk-k-bluestone"]);
  assert.ok(shown.get(back.from).t > shown.get(back.to).t);
  assert.equal(thread("ep-08-mimir-self-summoning").certainty, "canonical");
  const names = new Set(g.events.map((e) => e.name));
  for (const r of w.books.flatMap((b) => b.routes)) for (const stop of r.stops) assert.ok(names.has(stop), `${r.name}: ${stop}`);
});

test("the sheet of swords keeps Eterne apart from the stolen sword and both apart from their guesses", () => {
  const id = "wizard-knight-oaths";
  const eterne = [...routeOf(id, "The Knight", "Promised and won").stops, ...routeOf(id, "The Wizard", "Given up and given back").stops];
  const stolen = routeOf(id, "The Wizard", "The sword that thirsts").stops;
  // King and knight change swords once, and only there do the two stories meet.
  assert.deepEqual(stolen.filter((s) => eterne.includes(s)), ["The king and Able exchange swords"]);
  assert.equal(stolen.at(-1), "Arnthor and the Black Caan kill each other");
  assert.equal(thread("ep-07-sixth-fate-chain").certainty, "inferred", "Uri never says from whom she took it");
});
