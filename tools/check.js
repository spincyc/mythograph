// Run from the repository root. Validate cross-file links before rendering sheets.
const assert = require("node:assert/strict");
const { worlds, shared } = require("./data").library();
const map = require("../atlas/cartography");
const j = require("../atlas/journeys");
const distinct = (list) => assert.equal(new Set(list).size, list.length, "Duplicate entry: " + list);
const coords = (v, label) => {
  assert.ok(
    v.slice(0, 2).every(Number.isFinite) && v[0] >= 0 && v[1] >= 0 && v[0] <= 1400 && v[1] <= 960,
    label,
  );
};
function box([x, y, w, h], label) {
  coords([x, y], label);
  coords([x + w, y + h], label);
  assert.ok(w > 0 && h > 0, label);
}
function sources(urls) {
  assert.ok(urls.length);
  for (const u of urls) assert.match(new URL(u).protocol, /^https?:$/);
}
const series = new Map();
distinct(worlds.map((w) => w.id));
const totals = {};
for (const w of worlds) {
  const { settlements, estimates, regions, titles } = w.places;
  const d = { ...w, assets: shared };
  assert.ok(w.books.length);
  sources(w.geography.sources);
  box(w.preview, w.id);
  for (const [k, a] of Object.entries(regions)) box(a, k);
  for (const [k, a] of Object.entries({ ...settlements, ...estimates, ...titles })) coords(a, k);
  for (const [k, a] of Object.entries({ ...settlements, ...titles }))
    assert.ok(a.length >= 4 && a.slice(0, 4).every(Number.isFinite), k);
  for (const p of w.passages) {
    j.position(d, p.from);
    j.position(d, p.to);
    p.via.forEach((v) => coords(v, p.from));
  }
  distinct(w.books.map((b) => b.key));
  for (const b of w.books) {
    if (series.has(b.series)) assert.equal(series.get(b.series), w.id);
    series.set(b.series, w.id);
    assert.ok(b.limits && b.title && b.routes.length && b.routes.some((r) => !r.members), b.key);
    sources(b.sources);
    distinct(b.routes.map((r) => r.name));
    for (const r of b.routes) {
      const label = b.key + " / " + r.name;
      assert.ok(r.name && r.stops.length && r.note && r.refs.length, label);
      for (const i of r.refs) assert.ok(Number.isInteger(i) && b.sources[i], label);
      if (r.members) {
        assert.ok(
          r.members.every((n) => typeof n === "string" && n && n !== r.name),
          label,
        );
        distinct(r.members);
        // Some rosters name people with no independent journey in the available sources.
        const missing = r.members.filter((n) => !b.routes.some((t) => t.name === n && !t.members));
        if (missing.length) console.warn(label + " — roster only: " + missing.join(", "));
      }
      const bounds = j.bounds(d, [r]);
      box(bounds, label);
      const [x, y, width, height] = bounds;
      for (const name of r.stops) {
        const [a, c] = j.position(d, name);
        assert.ok(
          a >= x - 0.1 && c >= y - 0.1 && a <= x + width + 0.1 && c <= y + height + 0.1,
          label + " at " + name,
        );
      }
      assert.equal(j.legs(d, r).length, r.stops.length - 1, label);
    }
  }
  const routes = w.books.flatMap((b) => b.routes);
  const longest = routes.reduce((a, b) => (a.stops.length > b.stops.length ? a : b));
  for (const style of Object.keys(map.styles)) {
    const p = map.plate(d, style);
    const svg = j.sheet(d, p, j.bounds(d, [longest]), longest.name, [longest]);
    assert.ok(!/(NaN|undefined|Infinity)[ ")]/.test(svg), w.id + " " + style);
    assert.ok(/(width|height)="8400"/.test(svg));
  }
  totals[w.id] = {
    books: w.books.length,
    regions: Object.keys(regions).length,
    entries: routes.length,
    groups: routes.filter((r) => r.members).length,
    pins: routes.filter((r) => r.stops.length === 1).length,
    stops: routes.reduce((n, r) => n + r.stops.length, 0),
    sheets: (1 + Object.keys(regions).length + routes.length) * 3,
  };
}
totals.all = Object.fromEntries(
  Object.keys(Object.values(totals)[0]).map((k) => [k, Object.values(totals).reduce((n, v) => n + v[k], 0)]),
);
console.table(totals);
