const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { lintCanon } = require("../tools/lint-canon");
const [board, land, time] = require("./companion")(
  "metamorphoses", "metamorphoses", "metamorphoses-land", "metamorphoses-timeline",
);

test("Kline adds two names without moving the Latin flights or changing the hoopoe", () => {
  function hits(dynamicView) {
    const g = board.geography, geom = diagram.prepare(g, dynamicView);
    diagram.buildScene({}, g, geom, board, { dynamicView });
    return geom.hitById;
  }
  const latin = hits({}), kline = hits({focusId:"kline"});
  assert.deepEqual([...kline.keys()].filter(id => !latin.has(id)), ["procne","philomela"]);
  const box = ({x,y,w,h}) => [x,y,w,h];
  for (const id of ["woods","eaves","hoopoe"]) assert.deepEqual(box(kline.get(id)), box(latin.get(id)));
  const mark = id => board.geography.spec.find(m => m.id === id);
  assert.deepEqual(["procne","philomela"].map(id => [mark(id).to,mark(id).label,mark(id).line]), [
    ["woods","Procne · nightingale","dotted"], ["eaves","Philomela · swallow","dotted"],
  ]);
  assert.match(board.geography.sources[mark("woods").refs[0]], /thelatinlibrary/);
  assert.match(board.geography.sources[mark("procne").refs[0]], /Metamorph6.php/);
  assert.equal(mark("epops").to, "hoopoe");
  checkRoute(loadReader(), board, "#metamorphoses?item=kline", "kline");
});

test("Two men see the bird, only Mopsus names Caeneus and a rival account survives", () => {
  const links = board.geography.spec.filter(m => m.mark === "link");
  assert.deepEqual(links.filter(m => m.to === "bird").map(m => m.from), ["nestor","mopsus"]);
  assert.deepEqual(links.filter(m => m.to === "caeneus").map(m => [m.from,m.line]), [["mopsus","dotted"]]);
  assert.ok(links.some(m => m.from === "caeneus" && m.to === "tartarus" && m.line === "dashed"));
  const { events, links: sequence } = time.geography;
  const order = ids => events.filter(e => ids.includes(e.id)).map(e => e.id);
  for (const ids of [["nest","calchas","stone"],["feast","below","tawny","hail"],["star","augustus","readers"]])
    assert.deepEqual(order(ids), ids);
  assert.deepEqual(events.filter(e => e.certainty === "disputed").map(e => e.id), ["below","hail"]);
  assert.ok([...events,...sequence].every(e => e.books[0] === "Metamorphoses" && e.locator && e.refs.length));
  checkRoute(loadReader(), time, "#metamorphoses-timeline?event=hail", "hail");
});

test("The fleet alone joins two sites on the opening bird route. Delos locates Anius’s telling", () => {
  const reader = loadReader();
  const pairs = route => route.stops.slice(1).map((place,i) => {
    const passages = land.passages.filter(p => p.from === route.stops[i] && p.to === place);
    assert.equal(passages.length,1,route.name+" to "+place);
    return passages[0];
  });
  const [birds] = land.books[0].routes;
  const sea = passages => passages.filter(p => !p.break).map(p => [p.from,p.to,p.mode]);
  assert.deepEqual(sea(pairs(birds)), [["Aulis","Troy","sea"]]);
  assert.deepEqual(pairs(birds).filter(p => p.break).map(p => p.to), ["Megara","Aulis","Delos"]);
  assert.deepEqual(sea(land.passages), [
    ["Aulis","Troy","sea"], ["Chios","Naxos","sea"], ["Athens","Aegina","sea"],
    ["Buthrotus","Zancle","sea"], ["Cumae","Caieta","sea"], ["Cumae","Rome","sea"],
  ]);
  for (const p of land.books[0].routes.flatMap(pairs)) {
    if (p.break) assert.ok(!p.via);
    else {
      const y = place => land.places.settlements[place][1];
      assert.equal(y(p.from) < 660,y(p.to) < 660,"a line cannot join different map scales");
      assert.ok(p.via.length && p.via.every(point => (point[1] < 660) === (y(p.from) < 660)));
    }
  }
  const parsed = reader.parseHashRoute("#metamorphoses-land?visit=birds%2Fdoves");
  const {route,index} = reader.findVisit(land,parsed.params.visit), visit = route.visits[index];
  assert.equal(visit.place, "Delos");
  assert.match(visit.note, /island marks the conversation/);
  checkRoute(reader, time, visit.links[0].hash, "doves");
  const worlds = [board,land,time];
  for (const w of worlds) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w),w.id);
  assert.deepEqual(lintCanon({worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]}}), []);
});

test("The Haliacmon and the ridges at Helicon and Ida stay on the geographic side of the plate", () => {
  const { coast, rivers, ridges, hills } = land.land;
  const [divider] = land.geography.panels.x;
  for (const line of [...coast, ...rivers, ...ridges, ...hills])
    assert.ok(line.every(([x]) => x <= divider), "Book XII scenes have no map scale");
  const near = ([x,y], [u,v]) => Math.hypot(x - u, y - v) < 5;
  const [ax, ay] = land.places.settlements.Aulis;
  const [tx, ty] = land.places.settlements.Troy;
  assert.ok(ridges.flat().some(p => near(p, land.places.settlements.Helicon)));
  assert.ok(ridges.flat().some(([x,y]) => x > tx + 80 && y > ty + 40 && y < ty + 80));
  const river = rivers.find(r => r[0][0] === 0 && r[0][1] < ty);
  const [mx, my] = river.at(-1);
  assert.ok(mx > 0 && mx < ax && my < ay && coast.flat().some(p => near(p, [mx,my])),
    "The Haliacmon reaches the coast northwest of Aulis");
});


test("Each map and chronicle visit carries its own passage and every book has a place", () => {
  const books = "I II III IV V VI VII VIII IX X XI XII XIII XIV XV".split(" ");
  const events = new Map(time.geography.events.map(e => [e.id,e]));
  const items = new Set(board.geography.spec.map(m => m.id));
  for (const sheet of [land,time]) {
    const [edition] = sheet.books;
    const seen = new Set();
    for (const route of edition.routes) {
      assert.deepEqual(route.visits.map(v => v.place),route.stops);
      for (const v of route.visits) {
        const book = v.locator.split(".")[0], number = books.indexOf(book)+1;
        seen.add(book);
        assert.ok(number && v.note && v.refs.some(i => edition.sources[i].endsWith("Metamorph"+(number===1?"":number)+".php")),v.id);
        for (const {hash} of v.links) {
          const [page,key] = hash.split("=");
          assert.ok(page === "#metamorphoses-timeline?event" ? events.has(key) :
            page === "#metamorphoses?item" && items.has(key),hash);
        }
      }
    }
    assert.deepEqual(seen,new Set(books));
  }
  assert.deepEqual(new Set([...events.values()].map(e => e.locator.split(".")[0])),new Set(books));
  assert.equal(time.geography.events.at(-1).locator,"XV.871–879");
  assert.ok(events.get("tawny").refs.some(i => time.geography.sources[i].endsWith("ovid.met12.shtml")));
  assert.ok(land.land.coast.every(p => new Set(p.map(point => point.join(","))).size >= 5));
});
