const test = require("node:test");
const assert = require("node:assert/strict");
const { isPrintCitation } = require("../tools/cite-check");

const data = (id, file = "geography.json") => require("../data/" + id + "-timeline/" + file);
const books = (id) => data(id, "map.json").books.map((f) => data(id, f));
const event = (id, key) => data(id).events.find((e) => e.id === key);
const link = (id, a, b) => data(id).links.find((l) => l.from === a && l.to === b);

test("Fantasy chronologies source each scene and keep routes, participants and books aligned", () => {
  for (const id of ["second-apocalypse","covenant","elric","empire-of-salt","green-bone","wizard-knight","gormenghast","babel"]) {
    const g = data(id);
    const vols = books(id);
    // A painted sheet may show scenes that none of its tours visits.
    const painted = data(id, "map.json").standard === 3;
    const titles = new Set(vols.map((b) => b.title));
    function sourced(item) {
      assert.ok(
        item.refs?.length && item.refs.every((n) => g.sources[n]?.startsWith("https://") || isPrintCitation(g.sources[n])),
        id + " " + item.name,
      );
    }
    sourced(g.chronology);
    for (const entry of [...g.events, ...g.links, ...g.sessions || [], ...g.spans || []]) {
      assert.ok(entry.books.length && entry.books.every((s) => titles.has(s)), id + " " + entry.id);
    }
    for (const e of g.events) {
      sourced(e);
      assert.ok(e.locator.startsWith(e.books[0] + (painted ? ", Ch. " : " · ")), e.id);
    }
    for (const s of g.sessions || []) {
      const e = event(id, s.eventId);
      assert.equal(s.name, e.name);
      assert.equal(s.region, e.track);
      assert.ok(s.t0 <= e.t && e.t <= s.t1);
      assert.deepEqual(s.books, e.books);
      for (const member of s.members) {
        const r = g.ribbons.find((r) => r.id === member);
        assert.ok(r.tStart <= s.t0 && r.tEnd >= s.t1);
      }
    }
    for (const book of vols) {
      const expected = new Set(g.events.filter((e) => e.books.includes(book.title)).map((e) => e.name));
      if (!painted) assert.deepEqual(new Set(book.routes[0].stops), expected, book.title);
      assert.ok(expected.size >= 4, book.title);
      // A tour of a painted sheet may end in a later volume, and the reader hides that stop until it is read.
      const told = painted ? new Set(g.events.map((e) => e.name)) : expected;
      for (const r of book.routes) {
        assert.ok(r.stops.every((s) => told.has(s)), book.title + " " + r.name);
        assert.ok(r.refs.length && r.refs.every((n) => book.sources[n]));
      }
    }
  }
});

test("Linden’s three excursions run backward on the Land scale and forward on the volume route", () => {
  for (const [n, start, past, end] of [
    [7, "tc-runes-caesures", "tc-waynhim", "tc-demondim"],
    [8, "tc-caesure-jump", "tc-berek-staff", "tc-mahdoubt"],
    [10, "tc-wildwood-trip", "tc-wildwood", "tc-wildwood-return"],
  ]) {
    const [a, b, c] = [start, past, end].map((key) => event("covenant", key));
    const stops = books("covenant")[n - 1].routes.find((r) => r.name === "Linden Avery").stops;
    assert.ok(b.t < a.t && a.t < c.t);
    assert.ok(stops.indexOf(a.name) >= 0 && stops.indexOf(a.name) < stops.indexOf(b.name));
    assert.ok(stops.indexOf(b.name) < stops.indexOf(c.name));
    assert.equal(link("covenant", start, past).kind, "retrograde");
    assert.ok(data("covenant").links.some((l) => l.to === end && l.kind === "time-jump"));
  }
  assert.equal(event("covenant", "tc-earth-call").certainty, "disputed");
});

test("Elric’s DAW sequence preserves separate abductions and three blasts without a fixed calendar", () => {
  const g = data("elric");
  assert.doesNotMatch(JSON.stringify(g), /Saga Year|Nine-Year/);
  assert.match(g.chronology.basis, /1977|DAW/);
  assert.ok(!g.cycle.closedLoop);
  const keys = ["dead-god-home", "rescue", "zarozinia-death", "horn", "dragons-wake", "lords", "horn-of-fate", "end"];
  const times = keys.map((k) => event("elric", "el-" + k).t);
  assert.deepEqual(times, [...times].sort((a, b) => a - b));
  assert.ok(!books("elric")[4].routes.find((r) => r.name === "Elric of Melniboné").stops.includes(event("elric", "el-gray-lords").name));
});

test("Independent witnesses and framing devices keep their own dates", () => {
  const sa = "second-apocalypse";
  assert.equal(link(sa, "sa-dagliash-blast", "sa-cloud").kind, "convergence");
  assert.match(event(sa, "sa-golgotterath").date, /4132/);
  assert.ok(event("babel", "bab-adam-nebos-trial").t < event("babel", "bab-pelphia-secret").t);
  assert.equal(books("babel")[3].routes[0].stops[0], event("babel", "bab-adam-nebos-trial").name);
  assert.match(event("wizard-knight", "wk-k-three-years").name, /Three years/i);
  // Able counts twenty years in Skai and his friends a few days, and the thread between the two scenes says so.
  const skai = link("wizard-knight", "wk-w-20yr-skai", "wk-w-able-returns");
  assert.equal(skai.kind, "time-jump");
  assert.match(skai.note, /about twenty years.*a few days/);
  assert.match(event("gormenghast", "gh-flay-swelter").date, /Four nights/);
  assert.match(event("gormenghast", "gh-fuchsia").note, /slips/);
});

test("The two political trilogies separate rival claimants, missions and successions", () => {
  assert.match(event("empire-of-salt", "es-duel").note, /champion of Féal/);
  assert.equal(link("empire-of-salt", "es-rally", "es-raid").kind, "divergence");
  assert.match(event("green-bone", "gb-hilo-legacy").note, /protecting his heir/);
  assert.match(event("green-bone", "gb-exile").note, /exile/);
  assert.equal(event("green-bone", "gb-heroes").books[0], "Jade War");
  assert.equal(event("green-bone", "gb-temple").books[0], "Jade Legacy");
});
