const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { volumePlates } = require("../tools/volume-plates");
const { plate } = require("../atlas/cartography");
const companion = require("./companion");

function checkTerrain(view, axis) {
  const [divider] = view.geography.panels[axis];
  for (const kind of ["coast", "lakes", "rivers", "ridges"]) {
    const paths = view.land[kind];
    assert.ok(paths.length, kind);
    assert.ok(paths.every(path => path.every(([x, y]) => (axis === "x" ? x : y) <= divider)),
      view.id + " extends " + kind + " into a sketch");
  }
}

function item(view, address) {
  const [hash, query] = address.split("?");
  assert.equal(hash, "#" + view.id);
  const style = Object.keys(view.styles)[0];
  const { geom } = plate({ ...view, assets: { grain: "", font: "" } }, style);
  const hit = geom.hits.find(h => h.id === new URLSearchParams(query).get("item"));
  assert.ok(hit?.locator && hit.refs.length && hit.note, address);
  return hit;
}

describe("The Sprawl trilogy", () => {
  const [board, crossings, time, family] = companion("sprawl", "sprawl", "sprawl-crossings", "sprawl-timeline", "sprawl-kin");
  const { events, links, sources } = time.geography;
  const event = id => events.find(e => e.id === id);

  test("the projected terrain stops above the Chiba street and orbital approach", () => {
    checkTerrain(crossings, "y");
    const [x, y] = crossings.places.settlements["New Delhi"];
    const headwaters = crossings.land.rivers.filter(([[a, b]]) => Math.hypot(a - x, b - y) < 45);
    assert.ok(headwaters.some(line => line.at(-1)[0] < x), "Indus drains west of Delhi");
    assert.ok(headwaters.some(line => line.at(-1)[0] > x), "Ganges drains east of Delhi");
  });

  test("the relay opens on Case alone and the laugh has no fourth figure", () => {
    const relay = item(board, "#sprawl?item=relay");
    assert.match(relay.note, /only Case/);
    assert.match(item(board, "#sprawl?item=laugh").note, /suggests Dixie/);
    assert.match(event("three").note, /boy, Linda.*himself/);
    assert.ok(event("three").t < event("last-laugh").t);
    assert.equal(event("beach").t, event("library").t);
  });

  test("the snag precedes Paco’s news and a different box contains Marly’s leather", () => {
    assert.ok(event("jacket").t < event("dismissal").t && event("dismissal").t < event("delivery").t);
    const link = links.find(l => l.from === "jacket" && l.to === "delivery");
    assert.match(link.note, /different box/);
    assert.ok(link.refs.some(i => sources[i].includes("PA236")));
    assert.match(item(board, "#sprawl?item=receipt").note, /seven numbered holofiche tabs/);
    assert.equal(event("handle").t, event("barcelona").t);
  });

  test("the aleph and the clinic produce different kinds of likeness", () => {
    assert.match(item(board, "#sprawl?item=aleph").note, /battery cable/);
    assert.ok(links.some(l => l.from === "stretcher" && l.to === "answer"));
    const { nodes, edges } = family.geography;
    assert.equal(nodes.find(n => n.id === "mask").epithet, "3Jane in disguise");
    assert.equal(edges.find(e => e.to === "mona").kind, "substitution");
    assert.equal(edges.find(e => e.from === "construct" && e.to === "mask").kind, "identity");
    assert.equal(edges.filter(e => e.kind === "parent" && e.to === "kumiko").length, 2);
  });

  test("the three closing journeys distinguish the ships, the two catches and the garage after Baltimore", () => {
    const [caseTrip, marly, mona] = [crossings.books[0].routes[2], crossings.books[1].routes[1], crossings.books[2].routes[1]];
    assert.deepEqual(caseTrip.stops.slice(1, 5), ["Garvey", "Haniwa", "Garvey", "Villa Straylight"]);
    assert.equal(caseTrip.stops.at(-1), "Sprawl");
    assert.deepEqual(marly.stops.slice(-4), ["Sweet Jane", "Old cores", "Dome", "Old cores"]);
    assert.match(marly.visits.at(-2).note, /maps.*Paco.*second box/);
    assert.deepEqual(mona.stops.slice(1, 5), ["Drag hotel", "Baltimore", "Garage roof", "Jersey stop"]);
    assert.ok(event("denial").t < event("protegee").t && event("protegee").t < event("centauri").t);
    assert.match(event("protegee").note, /Jamaica/);
    assert.match(item(board, "#sprawl?item=company").note, /Finn drives.*Bobby.*Colin/);
  });

  test("each volume opens only its own passages, with no trip to the beach or the park", () => {
    const volume = volumePlates([board, crossings, time, family]);
    for (const [i, id] of ["neuromancer", "count-zero", "mona-lisa-overdrive"].entries()) {
      const book = time.books[i].title;
      const aid = volume({ subject: "pilgrims", sheet: board.id, id, book });
      assert.equal(aid.timeline, time.id);
      assert.deepEqual(aid.chronology.map(row => row[1]), time.books[i].routes[0].stops);
      assert.ok(aid.paths.length && aid.paths.every(p => p[0] === crossings.id && p[1] === i));
      assert.doesNotMatch(aid.paths.flatMap(p => p[8]).join(" "), /Beach|Güell|Alpha Centauri|Aleph/);
    }
    assert.ok(crossings.passages.find(p => p.from === "Istanbul" && p.to === "Zion").break);
    for (const e of [...events, ...links]) {
      assert.equal(e.books.length, 1);
      assert.ok(e.locator && e.refs.length && e.refs.every(i => sources[i]), e.id || e.label);
    }
  });
});

describe("Johnny Mnemonic", () => {
  const [night] = companion("sprawl", "sprawl-nighttown");
  test("Johnny’s home remains overhead while he makes his regular descent", () => {
    const [flight, visits] = night.books[0].routes;
    assert.deepEqual(visits.stops, ["Lo Tek refuge", "Funland", "Display shed"]);
    assert.ok(night.places.settlements[visits.stops[0]][1] < night.places.settlements[visits.stops[1]][1]);
    const jones = visits.visits.find(v => v.id === "partners/jones");
    assert.match(jones.note, /almost nightly/);
    assert.equal(jones.place, flight.stops[1]);
    assert.match(night.passages.find(p => p.from === "Drome").break, /no known height/);
  });
});

describe("Burning Chrome", () => {
  const [fare] = companion("sprawl", "sprawl-fare");
  test("Chiba moves from Rikki’s wish to Jack’s call, with no arrival", () => {
    assert.match(item(fare, "#sprawl-fare?item=wish").note, /after Hollywood/);
    assert.match(item(fare, "#sprawl-fare?item=chiba").note, /Jack.*round trip/);
    assert.match(item(fare, "#sprawl-fare?item=return").note, /guess/);
    assert.deepEqual(fare.books[0].routes, []);
  });
});

describe("New Rose Hotel", () => {
  const [capsule, map] = companion("sprawl", "sprawl-hotel", "sprawl-escape");
  test("the call is at the lakeside and the Japan scenes stay off the western map", () => {
    checkTerrain(map, "x");
    const [x, y] = map.places.settlements.Geneva;
    assert.ok(map.land.lakes.some(lake => lake.some(([a, b]) => Math.hypot(a - x, b - y) < 2)));
  });

  test("the Welshman phones Geneva, Fox meets the narrator and Sandii’s promise stays open", () => {
    assert.match(item(capsule, "#sprawl-hotel?item=call").note, /Welshman.*Vienna.*Geneva/);
    assert.match(item(capsule, "#sprawl-hotel?item=promise").note, /no account/);
    const [earlier, later] = map.books[0].routes;
    assert.deepEqual(earlier.stops, ["Marrakech", "Berlin", "Geneva", "JAL terminal"]);
    assert.deepEqual(later.stops, ["Tokyo traffic", "Shinjuku", "Ginza", "New Rose"]);
    assert.match(later.visits.find(v => v.id === "flight/district").note, /Fox/);
    assert.deepEqual(map.passages.filter(p => !p.break).map(p => p.to), ["Shinjuku", "Vienna", "Service door", "Sales floor", "Ladder", "Catwalk", "Capsule"]);
  });
});
