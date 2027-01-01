const test = require("node:test");
const assert = require("node:assert/strict");
const timeline = require("../atlas/render/timeline");

function sheet(id) {
  const manifest = require(`../data/${id}/map.json`);
  return {
    geo: require(`../data/${id}/${manifest.geography}`),
    books: manifest.books.map((file) => require(`../data/${id}/${file}`)),
  };
}

function route(book, name) {
  return book.routes.find((item) => item.name === name);
}

for (const id of ["odyssey", "ulysses", "mrs-dalloway"]) {
  test(`${id} keeps all events, spans, links and character stops in its complete volume`, () => {
    const { geo, books: [full, ...parts] } = sheet(id + "-timeline");
    const selected = new Set([full.title]);
    const { events } = timeline.layout.prepare(geo);
    for (const item of [...events, ...geo.links, ...(geo.spans || [])]) {
      assert.equal(timeline.bookDimmed(item, selected), false, item.id || item.label);
    }
    const arc = full.routes[0].stops;
    assert.equal(arc.length, events.length);
    assert.deepEqual(new Set(arc), new Set(events.map((event) => event.name)));
    for (const part of parts) {
      for (const r of part.routes.slice(1)) {
        const stops = new Set(route(full, r.name).stops);
        for (const stop of r.stops) assert.ok(stops.has(stop), r.name + " / " + stop);
      }
    }
  });
}

test("the Phaeacians hear the wanderings after the voyage from Ogygia, though that voyage happened later", () => {
  const { geo, books } = sheet("odyssey-timeline");
  const events = new Map(geo.events.map((e) => [e.id, e]));
  const departure = events.get("od-day7-12-ogygia");
  const recital = events.get("od-day33-apologoi");
  const story = events.get("od-cicones-lotus");
  assert.ok(departure.order < recital.order && recital.order < story.order);
  assert.ok(story.t < departure.t);
  for (const book of [books[0], books[2]]) {
    const arc = book.routes[0].stops;
    const voyage = route(book, "Odysseus").stops;
    assert.ok(arc.indexOf(recital.name) < arc.indexOf(story.name));
    assert.ok(voyage.indexOf(story.name) < voyage.indexOf(departure.name));
  }
  assert.equal(route(books[0], "Odysseus").stops.at(-1), events.get("od-day41-peace").name);
});

test("Bloomsday follows all eighteen episodes, including the return to morning", () => {
  const { books } = sheet("ulysses-timeline");
  const episodes = books[0].routes[0].stops.flatMap((s) => {
    const match = s.match(/Ep\. (\d+)/);
    return match ? [Number(match[1])] : [];
  });
  assert.deepEqual(episodes, Array.from({ length: 18 }, (_, i) => i + 1));
  assert.match(route(books[0], "Molly Bloom").stops.at(-1), /Penelope/);
});

test("Woolf gives the skywriting and the two noon scenes clock anchors", () => {
  const { geo, books } = sheet("mrs-dalloway-timeline");
  const plane = geo.events.find((e) => e.name.includes("Skywriting"));
  const noon = geo.events.find((e) => e.t === 720);
  assert.equal(plane.t, 660);
  assert.match(plane.note, /guesses/);
  for (const name of ["Clarissa Dalloway", "Septimus Warren Smith"]) {
    assert.ok(route(books[0], name).stops.includes(noon.name));
  }
  assert.equal(geo.events.at(-1).certainty, "inferred");
});

test("Dark distinguishes the June and September deaths in 1987", () => {
  const { geo, books } = sheet("dark-timeline");
  const egon = geo.events.find((e) => e.id === "dk-a1987-egon");
  const katharina = geo.events.find((e) => e.id === "dk-a1987-katharina");
  assert.equal(egon.date, "Jun 26, 1987");
  assert.match(katharina.date, /Sep.*1987/);
  assert.ok(egon.t < katharina.t);
  for (const [event, volume] of [[egon, books[1]], [katharina, books[2]]]) {
    assert.deepEqual(event.books, [volume.title]);
    assert.ok(volume.routes[0].stops.includes(event.name));
  }
});

test("Malacoda supplies a relative interval and the hour is inferred", () => {
  const { geo } = sheet("divine-comedy-timeline");
  const link = geo.links.find((l) => l.to === "dc-malebolge-7am");
  assert.equal(link.certainty, "inferred");
  assert.match(link.note, /19 hours/);
  const event = geo.events.find((e) => e.id === link.to);
  assert.ok(event.refs.some((idx) => geo.sources[idx].endsWith("#CantoI.XXI")));
});

test("the pilgrimage uses the novel’s fourteen years in both views", () => {
  const { geo, books } = sheet("journey-to-the-west-timeline");
  assert.match(geo.events.at(-1).date, /Zhenguan year 27/);
  assert.match(geo.events.find((e) => e.id === "jttw-taizong-hell").date, /Zhenguan year 13/);
  for (const book of [...books, ...sheet("journey-to-the-west").books]) {
    for (const r of book.routes) assert.doesNotMatch(r.time, /6\d\d CE/);
  }
});

test("the Albatross meets the Pequod at the Crozets", () => {
  const { books } = sheet("moby-dick");
  const ship = route(books[1], "The Albatross");
  assert.equal(ship.stops[0], "Crozet Islands");
  const { geo } = sheet("moby-dick-timeline");
  const gam = geo.events.find((e) => e.id === "md-gam1-albatross");
  assert.ok(gam.note.includes(ship.stops[0]));
});

test("the fourth Zafón arc includes Alicia’s investigation and the epilogue", () => {
  const { geo, books } = sheet("zafon-timeline");
  assert.equal(books[3].routes[0].time, "1938–1992");
  assert.equal(geo.eras[3].dates, books[3].routes[0].time);
  assert.match(books[3].routes[0].note, /1959/);
});

test("Chris’s reconstructed chronology leaves the year of departure open", () => {
  const { geo, books } = sheet("pirate-freedom-timeline");
  // He plans to go back, and he names no year for it. Neither does the sheet.
  const plan = geo.events.find((e) => e.id === "pf-ignacio-plan");
  assert.match(plan.name, /means to do/);
  assert.doesNotMatch(plan.date, /\d{4}/);
  assert.match(books[0].limits, /never gives a year/);
  assert.doesNotMatch(JSON.stringify([geo, books]), /1679/);
});
