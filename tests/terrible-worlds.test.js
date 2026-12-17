const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { plate } = require("../atlas/cartography");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const companion = require("./companion");
const works = require("../data/works/worldbooks.json");

function reading(title, address, check) {
  describe(title, () => {
    const [hash, query] = address.split("?");
    const [world] = companion("terrible-worlds", hash.slice(1));
    const work = works.find(w => w.group === "terrible-worlds" && w.title === title);
    const g = world.geography;
    const mark = id => g.spec.find(m => m.id === id);
    const source = (id, n = 0) => g.sources[mark(id).refs[n]];
    test("opens its own novella and its cited passage", () => {
      assert.equal(world.title, title);
      assert.deepEqual(world.books.map(b => b.title), [title]);
      assert.ok(g.note.startsWith(work.question));
      assert.ok(g.spec.some(m => m.mark === "key"), title);
      assert.equal(world.books[0].limits, work.limit);
      assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
      const { hits } = plate({ ...world, assets: { grain: "", font: "" } }, Object.keys(world.styles)[0]).geom;
      const hit = hits.find(h => h.id === new URLSearchParams(query).get("item"));
      assert.ok(hit?.locator && hit.refs.length && hit.note, address);
      for (const m of g.spec.filter(m => m.id || m.mark === "link")) {
        assert.deepEqual(m.books, [title]);
        assert.ok(m.locator && m.note && m.refs.length && m.refs.every(i => g.sources[i]), m.id);
      }
      check(hit, mark, source);
    });
  });
}

reading("Ironclads", "#terrible-worlds?item=order", (hit, mark, source) => {
  assert.match(hit.note, /Scion outranks an ordinary soldier/);
  assert.match(source("order"), /storybundle.*4179/);
  assert.equal(mark("jerome").shape, "ring");
  assert.match(mark("reading").note, /Nothing identifies Jerome/);
  assert.match(mark("why").note, /Regan suspects/);
  assert.match(source("finland"), /pg=PT127&/);
});

reading("Walking to Aldebaran", "#terrible-worlds-crypts?item=flare", (hit, mark, source) => {
  assert.match(hit.note, /richer air/);
  assert.match(mark("ember").locator, /chapter 1/);
  assert.match(mark("danger").note, /carbon monoxide/);
  assert.match(mark("torch").note, /carcass/);
  assert.match(source("mother"), /pg=PT122&/);
});

reading("Firewalkers", "#terrible-worlds-lift?item=pay", (hit, mark, source) => {
  assert.equal(hit.meta.clickPatch.focusId, mark("estate").onFocus);
  assert.match(hit.note, /suspect.*south to the Estate/);
  assert.equal(mark("estate").line, "dashed");
  assert.match(mark("crew").name, /Lupé \(Lupe\)/);
  assert.match(mark("orbit").note, /pay for a ride into orbit/);
  assert.match(source("building"), /pg=PT140&/);
});

reading("One Day All This Will Be Yours", "#terrible-worlds-meeting?item=meeting", (hit, mark, source) => {
  assert.match(hit.note, /versions of himself/);
  assert.match(source("meeting"), /pg=PT93/);
  assert.match(source("vow"), /pg=PT72/);
  assert.match(mark("voice").note, /no independent voice/);
  assert.match(source("escape"), /pg=PT125&/);
});

reading("Ogres", "#terrible-worlds-ogres?item=strike", (hit, mark, source) => {
  assert.match(hit.note, /strikes.*serve.*search of his father/);
  assert.equal(mark("service").to, "peter");
  assert.equal(mark("future").line, "dashed");
  assert.match(source("strike"), /storybundle/);
  assert.match(source("flight"), /revolutions/);
  assert.match(source("revolution"), /camestrosfelapton/);
  assert.match(source("vow"), /pg=PT128&/);
  assert.match(mark("martyr").note, /narrator plans/);
  assert.match(mark("table").note, /watching Torquell die/);
});

reading("And Put Away Childish Things", "#terrible-worlds-underhill?item=notes", (hit, mark, source) => {
  assert.match(hit.note, /great-grandmother makes the royal claim/);
  assert.match(mark("magda").name, /Mary/);
  assert.equal(mark("line-magda").from, "devaty");
  assert.equal(mark("stories").to, "magda");
  assert.equal(mark("sequence").from, "notes");
  assert.equal(mark("sequence").to, "certificate");
  assert.match(source("guest", 1), /pg=PT158&/);
  assert.deepEqual(["admission", "treatment", "notes", "certificate"].map(id => mark(id).title[0]), ["1", "2", "3", "4"]);
});

reading("Saturation Point", "#terrible-worlds-zone?item=flight", (hit, mark, source) => {
  assert.match(hit.note, /very aircraft/);
  assert.match(mark("retracted").note, /rejects/);
  assert.match(mark("blake").note, /no later sighting/);
  assert.equal(mark("return").line, "dashed");
  assert.notEqual(source("flight"), source("outward"));
  assert.match(source("two-marks", 1), /pg=PT133&/);
});

reading("The Hungry Gods", "#terrible-worlds-hunger?item=priestess", (hit, mark, source) => {
  assert.match(hit.note, /answer open/);
  assert.equal(mark("priestess").shape, "ring");
  assert.match(mark("mice").note, /imagines the mice/);
  assert.equal(mark("mercy").line, "dashed");
  assert.match(source("revenge"), /innovations/);
  assert.match(source("meal"), /pg=PT139&/);
});

reading("Preaching to the Choir", "#terrible-worlds-balcony?item=watch", (hit, mark, source) => {
  assert.match(hit.note, /beside her/);
  assert.equal(mark("glance").line, "dashed");
  assert.equal(mark("watch").arrow, "end");
  assert.ok(mark("watch").weight > mark("glance").weight);
  assert.match(mark("gurney").note, /cannot see/);
  assert.match(source("pantry", 1), /pg=PT72&/);
  assert.match(source("secret"), /pg=PT139&/);
});
