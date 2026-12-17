const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "argonautica", "argonautica", "argonautica-timeline", "argonautica-itinerary",
);
const { events, links } = timeline.geography;
const { samples } = itinerary.geography.spec;
const [argo] = map.books[0].routes;
const event = id => events.find(e => e.id === id);
const sample = id => samples.find(e => e.id === id);

test("At Lemnos two stories compete, while at Drepane a message changes the outcome", () => {
  const reader = loadReader();
  const { index, route } = reader.findVisit(map, "argo/cover");
  assert.equal(route, argo);
  assert.equal(route.stops[index], "Lemnos");
  assert.equal(event("cover").certainty, "disputed");
  assert.match(event("history").note, /Thoas.+chest/);
  for (const [i,key] of ["history","cover"].entries()) {
    checkRoute(reader, timeline, route.visits[index].links[i].hash, key);
  }
  assert.ok(links.some(l => l.from === "history" && l.to === "cover" && l.kind === "divergence"));
  assert.ok(links.some(l => l.from === "refuge" && l.to === "wedding" && l.kind === "causal"));
  assert.ok(!links.some(l => l.from === "eros" && l.to === "wedding"));
  assert.match(event("wedding").note, /Arete.*herald.*night.*fleece.*dawn/);
  checkRoute(reader, timeline, "#argonautica-timeline?event=wedding", "wedding");
});

test("Phineus speaks on shore and Jason’s victory leaves the fleece on the oak", () => {
  assert.equal(sample("advice").stationId, "shore");
  assert.equal(sample("cross").stationId, "gate");
  assert.ok(sample("advice").order < sample("cross").order);
  assert.match(event("cross").note, /tail.*stern/);
  assert.ok(event("terms").t < event("trial").t && event("trial").t < event("fleece").t);
  assert.match(event("trial").note, /still hangs/);
  assert.equal(event("fleece").locator, "Book IV ¶12–13");
  assert.equal(event("dream").track, "told");
  assert.ok(!samples.some(s => s.id === "dream"));
  checkRoute(loadReader(), itinerary, "#argonautica-itinerary?item=advice", "advice");
});

test("Cyzicus sees a return and a delay, Libya a drift and a portage", () => {
  assert.deepEqual(["welcome","mistake","storm"].map(id => sample(id).visit), [1,2,2]);
  assert.equal(sample("cover").kind, "requested-dwell");
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.id,s.unit,s.end-s.position]), [["storm","day",12]]);
  assert.deepEqual(["drift","carry","exit"].map(id => [sample(id).mode,sample(id).days]),
    [["drift",9],["portage",12],["sail",undefined]]);
  checkRoute(loadReader(), itinerary, "#argonautica-itinerary?item=carry", "carry");
  assert.equal(argo.stops[0], argo.stops.at(-1));
  assert.deepEqual(map.passages.filter(p => p.break).map(p => [p.from,p.to]), [["Lemnos","Thynias"],["Thynias","Anaphe"]]);
  assert.ok(!argo.stops.some(s => /Thrace|Calliste|Rhodanus/.test(s)));
  assert.deepEqual(event("rhodanus").refs, [0,1]);
});

test("All four books retain their paragraph order, evidence and thumbnail budgets", () => {
  const { argonautica } = require("../data/plates/poetry.json");
  assert.deepEqual(events.map(e => e.locator), argonautica.events.map(e => e[0].replaceAll("-", "–")));
  for (const mark of [...events,...links,...samples]) {
    assert.deepEqual(mark.books, ["Argonautica"]);
    assert.match(mark.locator, /^Book [IV]+ ¶/);
    assert.ok(mark.refs.includes(0));
  }
  for (const view of [map,timeline,itinerary])
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
});

test("Athos rises before Lemnos, with the terrain confined to the Aegean panel", () => {
  const { argonautica, agamemnon } = require("../data/volume-locations.json");
  const { fitProjection, project } = require("../tools/fit-projection");
  const { anchors } = require("../data/argonautica/map.json");
  const controls = Object.entries(anchors).map(([id, at]) => {
    const [lon, lat] = argonautica[id];
    return { id, lon, lat, at };
  });
  const fit = fitProjection({ kind: "mercator", controls });
  assert.ok(fit.maxResidual < 0.1);
  assert.deepEqual(fit.inversions, []);

  // Compare the relief with an independent Pleiades position for the summit.
  const [lon, lat] = agamemnon.Athos;
  const [x, y] = project(fit, { lon, lat });
  assert.ok(map.land.ridges.flat().some(([a,b]) => Math.hypot(a-x,b-y) < 1));
  assert.match(argo.visits[0].note, /Athos.*shadow.*Lemnos/);
  assert.ok(!argo.stops.includes("Athos"));
  const [edge] = map.geography.panels.x;
  for (const layer of ["coast", "ridges", "hills", "rivers", "lakes"]) {
    const points = map.land[layer].flat();
    assert.ok(points.length && points.every(([x,y]) => x >= 0 && x <= edge && y >= 0 && y <= 960), layer);
  }
});
