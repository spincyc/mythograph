const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { lintCanon } = require("../tools/lint-canon");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { contains } = require("../atlas/render/base");
const companion = require("./companion");
const reading = require("../research/tchaikovsky/shadows-of-the-apt.json");
const byId = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
function checkViews(worlds) {
  assert.deepEqual(lintCanon({ worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]} }), []);
  for (const w of worlds) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
    const g = w.geography;
    for (const claim of [...g.events || [], ...g.links || [], ...g.nodes || [], ...g.vignettes || [],
      ...(g.spec || []).filter(m => m.id)]) {
      assert.ok(claim.note && claim.locator && claim.refs.length, claim.id);
      for (const ref of claim.refs) assert.match(g.sources[ref], /^https:\/\//);
    }
  }
}

describe("Shadows of the Apt · novels", () => {
  const [land, time, kin, board] = companion("shadows-of-the-apt", "shadows-of-the-apt",
    "shadows-of-the-apt-timeline", "shadows-of-the-apt-kin", "shadows-of-the-apt-witnesses");
  const events = byId(time.geography.events);
  const claims = byId(board.geography.spec);
  const routes = land.books.map(b => b.routes[0]);
  const visits = byId(routes.flatMap(r => r.visits));

  test("Taki circles an inland lake, the Tidenfree sails the sea and the Jamail stays by Khanaphes", () => {
    const { coast, lakes, ridges, rivers } = land.land;
    const places = land.places.settlements;
    const lake = lakes.find(poly => contains(poly, ...places.Exalsee.slice(0,2)));
    assert.ok(lake && lake.every(([x,y]) => coast.some(poly => contains(poly,x,y))));
    for (const stop of routes[2].stops) assert.ok(contains(lake, ...places[stop].slice(0,2)), stop);
    assert.ok(![...coast,...lakes].some(poly => contains(poly, ...places["Ocean raft"].slice(0,2))));
    const [hx,hy] = places["The Hitch"];
    assert.ok(ridges.some(line => line.every(([,y]) => y<hy) && line[0][0]<hx && line.at(-1)[0]>hx));
    const [kx,ky] = places.Khanaphes;
    assert.ok(rivers.some(line => line.some(([x,y]) => Math.hypot(x-kx,y-ky)<55)));
    assert.ok(land.places.titles.Jamail);
  });

  test("Each novel opens its own scenes and every event address belongs to the right book", () => {
    checkViews([land,time,kin,board]);
    const titles = reading.books.slice(0,10).map(b => b.title);
    assert.deepEqual(land.books.map(b => b.title), titles);
    assert.deepEqual([...new Set(Object.values(claims).flatMap(m => m.books))].sort(), [...titles].sort());
    assert.equal(time.geography.scale.segments.length, 3);
    assert.ok(time.geography.chronology.refs.length);
    for (const [i,title] of titles.entries()) {
      const rows = time.geography.events.filter(e => e.books.includes(title));
      assert.deepEqual(rows.map(e => e.name), time.books[i].routes[0].stops);
      assert.ok(rows.length > 1);
      assert.ok(routes[i].note && routes[i].refs.length);
      for (const visit of routes[i].visits) {
        assert.ok(visit.note && visit.locator && visit.refs.length);
        for (const link of visit.links) {
          const match = link.hash.match(/^#shadows-of-the-apt-timeline\?event=([a-z-]+)$/);
          assert.deepEqual(events[match[1]].books,[title],link.hash);
        }
      }
    }
  });

  test("A charge precedes the silence, and Marius still dissents upstairs", () => {
    assert.ok(events.blame.t < events.silence.t && events.silence.t < events.doubt.t);
    assert.match(claims.marius.locator, /upstairs/);
    assert.match(claims.stenwold.note, /ram.*no answering blast/);
    assert.equal(visits["escape/lookout"].links[0].hash,"#shadows-of-the-apt-timeline?event=silence");
    assert.match(claims.alvdan.note, /knows each voice.*undecided/);
  });

  test("A captain answers after landing, where the missing vessels have nobody to ask", () => {
    assert.ok(events.hulls.t < events.resistance.t && events.resistance.t < events.captain.t);
    assert.match(events.captain.note, /lands.*captain confirms.*enslaved/);
    assert.match(claims.vanished.locator, /PT28/);
    assert.match(claims.objection.locator, /PT178/);
    assert.deepEqual(routes[5].stops,["Collegium","Kanateris","Collegium","Ocean raft"]);
  });

  test("Stenwold’s ward refuses, his niece has no request yet, the Assembly later votes", () => {
    const {edges,unions} = kin.geography;
    assert.deepEqual(unions[0].partners, ["atryssa","tisamon"]);
    assert.deepEqual(unions[0].children, ["tynisa"]);
    assert.equal(unions[0].kind,"liaison");
    assert.deepEqual(edges.filter(e => e.from==="stenwold").map(e=>[e.to,e.kind]),[["tynisa","foster"],["che","kin"]]);
    assert.match(claims.ward.note,/refuses.*without promising/);
    assert.match(claims.unasked.note,/yet to ask/);
    assert.ok(events.terms.t < events.invitation.t && events.invitation.t < events.vote.t);
    assert.match(events.terms.note, /Stenwold proposes/);
    assert.match(land.passages.find(p => p.to==="Khanaphes").break, /Doomscribe/);
    assert.match(land.passages.find(p => p.from==="Asta").break, /landing site is unknown/);
  });

  test("An offer, a flight plan, a memory and an apparent sky add no arrivals", () => {
    assert.deepEqual(routes[6].stops,["Windlass","The Hitch"]);
    assert.match(claims.comfort.note,/pursuer.*quietly/);
    assert.deepEqual(routes[7].stops,["Collegium","Helleron","Capitas"]);
    assert.equal(visits["magni/rewind"].links[0].hash,"#shadows-of-the-apt-timeline?event=rewind");
    assert.match(events.rewind.note,/in one go.*heavier-than-air/);
    assert.deepEqual(routes[8].stops,["Collegium","Forest camp"]);
    assert.match(events.sun.note,/Praeda/);
    assert.deepEqual(routes[9].stops,["Cave fire","Cave mouth"]);
    assert.match(events.lights.note,/lures/);
  });
});

describe("Spoils of War · fiction order", () => {
  const [spoils] = companion("shadows-of-the-apt", "shadows-of-the-apt-spoils");
  test("A diamond dates only the first story, and a later pair shares Gaved", () => {
    checkViews([spoils]);
    assert.deepEqual(spoils.books.map(b => b.title), ["Spoils of War"]);
    const marks = byId(spoils.geography.spec);
    const stories = Object.values(marks).filter(m=>m.id.startsWith("story-"));
    assert.deepEqual(stories.map(m=>m.name),reading.books[10].contents);
    assert.match(marks.crash.note,/478.*470 to 482/);
    assert.match(stories[2].locator,/story 3, p. 65/);
    assert.doesNotMatch(stories.slice(1).map(m=>m.note).join(" "), /470|478|482/);
    assert.deepEqual([marks.gaved.from,marks.gaved.to], ["story-8","story-10"]);
    assert.match(marks.early.note,/qualifies/);
  });
});
