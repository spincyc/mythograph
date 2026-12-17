// Validate all references and every route crop, then exercise each style.
// This is a dry run of the same compiler and output plan that drive the reader.
const { cli } = require("./cli");
const { compile, library } = require("./data");
const { packWorks } = require("./works");
const { plan } = require("./export");
const { expect } = require("../engine/validation");
const map = require("../atlas/cartography");
const journeys = require("../atlas/journeys");

function check(options) {
  const compiled = compile(options);
  const model = library({ ...options, reliefTier: "none" }, compiled);
  // The register is checked whole, including the works the library leaves out.
  if (model.offered && !options.work) {
    const { works, worlds } = compiled;
    const { entries, groups } = packWorks(works, { worlds }).index;
    console.log(entries.length, "works in", Object.keys(groups).length, "groups,", model.offered.entries.length, "figures and studies");
  }
  if (model.bible) {
    const { books } = require("./bible").collection();
    console.log("Douay-Rheims", books.length, "books,", books.flatMap((b) => b.sections).length, "sections");
  }
  if (options.registerOnly) return;
  return checkSheets(model);
}

function checkSheets(model) {
  const outputs = plan(model);
  const totals = [];
  for (const [i, w] of model.worlds.entries()) {
    const data = { ...w, assets: model.shared };
    const routes = w.books.flatMap((b) => b.routes);
    for (const r of routes) {
      const [x, y, width, height] = journeys.bounds(w, [r]);
      for (const name of r.stops) {
        const [a, b] = journeys.position(w, name);
        expect(
          a >= x - 0.1 && b >= y - 0.1 && a <= x + width + 0.1 && b <= y + height + 0.1,
          w.id + " / " + r.name,
          "crop omits " + name,
        );
      }
    }
    const longest = routes.reduce((a, b) => (a && a.stops.length > b.stops.length ? a : b), null);
    for (const { id } of outputs[i].styles) {
      const p = map.plate(data, id),
        selected = longest ? [longest] : [];
      const svg = journeys.sheet(data, p, journeys.bounds(data, selected), w.name, selected, outputs[i].size);
      expect(!/="(?:NaN|undefined|Infinity)"/.test(svg), w.id + " / " + id, "invalid SVG attribute");
    }
    if (w.geography?.levels?.levels?.length && !w.geography.allLevels) {
      const allData = { ...data, geography: { ...w.geography, allLevels: true } };
      for (const { id } of outputs[i].styles) {
        const p = map.plate(allData, id);
        const svg = journeys.sheet(allData, p, map.world, w.name, [], outputs[i].size);
        expect(!/="(?:NaN|undefined|Infinity)"/.test(svg), w.id + " / " + id + " (allLevels)", "invalid SVG attribute");
      }
    }
    totals.push({
      map: w.id,
      books: w.books.length,
      regions: Object.keys(w.places.regions).length,
      entries: routes.length,
      groups: routes.filter((r) => r.members).length,
      pins: routes.filter((r) => r.stops.length === 1).length,
      stops: routes.reduce((n, r) => n + r.stops.length, 0),
      sheets: outputs[i].sheets,
    });
  }
  const sum = { map: "Total" };
  for (const key of Object.keys(totals[0]).slice(1)) sum[key] = totals.reduce((n, v) => n + v[key], 0);
  console.table([...totals, sum]);
}
if (require.main === module) cli("check", check);
module.exports = { check, checkSheets };
