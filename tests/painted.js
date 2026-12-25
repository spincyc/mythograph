// What every painted book group owes its readers, and a short way to its sheets and facts.
//   const { facts, sheet, event, person, stops } = require("./painted")("wuthering-heights", { title, count });
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { loadSourceGroup, sheetIdOf, unitCoverage } = require("../tools/kit/source");

const DATA = path.resolve(__dirname, "../data"), GENERATORS = path.resolve(__dirname, "../tools/generators");

module.exports = (group, { title, count, uncited = [], companion = group }) => {
  const facts = loadSourceGroup(group), ids = facts.manifest.sheets.map(sheetIdOf);
  // Each sheet is compiled from its own map.json, so work on another book cannot stop this test.
  const worlds = new Map(ids.map((id) => [id, compile({ spec: path.join(DATA, id, "map.json"), reliefTier: "none" }).worlds[0]]));

  test(`${title}: every sheet is live, painted, and has nothing that must be fixed`, () => {
    assert.equal(ids.length, count);
    for (const [id, w] of worlds) {
      assert.equal(w.title, title, id);
      assert.equal(w.companion, companion || undefined, id);
      assert.equal(w.geography.standard, 3, id);
      assert.equal(fs.readFileSync(path.join(DATA, id, "STAGE"), "utf8").trim(), "live", id);
      assert.deepEqual(review(w).filter((f) => f.level === "must"), [], id);
      assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), `${id} is too heavy`);
      for (const r of w.books.flatMap((b) => b.routes)) {
        assert.ok(r.note, `${id}: “${r.name}” says what it is about`);
        assert.equal(r.visits.length, r.stops.length, `${id}: “${r.name}” has a visit for each stop`);
        for (const v of r.visits) assert.ok(v.note && v.locator && v.refs.length, `${id}: ${v.id} says what happens and where the book says it`);
      }
    }
  });

  test(`${title}: the whole book is cited, and the generators read nothing but the sources`, () => {
    assert.deepEqual(unitCoverage(facts).flatMap((v) => v.units).filter((u) => !u.cited_in.length).map((u) => u.label), uncited);
    const dir = path.join(GENERATORS, group);
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) {
      const code = fs.readFileSync(path.join(dir, file), "utf8").replace(/\/\/.*$/gm, "");
      assert.doesNotMatch(code, /readJSON\s*\(|research\/manifests|data\/(?!\$)[a-z]+-/, `${file} reads old data`);
    }
  });

  return {
    facts, worlds,
    sheet: (id) => worlds.get(id),
    event: (id) => facts.byId.events.get(id),
    person: (id) => facts.byId.entities.get(id),
    tie: (id) => facts.entities.relationships.find((r) => r.id === id),
    stops: (id, name) => worlds.get(id).books.flatMap((b) => b.routes).find((r) => r.name === name).visits,
    printed: (id) => Object.keys(worlds.get(id).places.titles || {}),
  };
};
