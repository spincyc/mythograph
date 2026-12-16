const test = require("node:test");
const assert = require("node:assert/strict");
const { validateFigure } = require("../engine/figures");
const { volumePlates, figures } = require("../tools/volume-plates");
const { tables, figure } = require("../atlas/reader/volume-figure");
const wire = require("../data/figures/the-wire.json");
const tolstoy = require("../data/figures/war-and-peace.json");
const works = ["media", "europe"].flatMap(subject =>
  require("../data/works/" + subject + ".json").map(w => ({ ...w, subject })));

const plate = volumePlates();
const open = id => {
  const work = { ...works.find(w => w.id === id) };
  work.aid = plate(work);
  return { work, data: tables(work.aid) };
};

test("a figure made for a work opens first there and cites its own sources", () => {
  for (const [id, record] of figures) {
    const { work, data } = open(id);
    const rows = data[record.view];
    assert.equal(Object.keys(require("../atlas/reader/volume-figure").names).filter(v => data[v])[0], record.view);
    assert.equal(rows.length, (record.terms || record.scenes).length);
    assert.equal(new Set(rows.map(r => r.key)).size, rows.length);
    rows.forEach((r, j) => {
      const cited = r.refs.map(n => work.aid.sources[n - 1][1]);
      assert.deepEqual(cited, (record.terms ? record.terms[j][7] : [1]).map(n => record.sources[n - 1][1]), r.label);
    });
    // Sharing a page with the plate must not list a source twice.
    for (const [, url] of record.sources) assert.equal(work.aid.sources.filter(s => s[1] === url).length, 1, url);
  }
  assert.deepEqual([...figures.keys()].sort(), ["the-wire-season-1", "the-wire-season-2", "the-wire-season-3",
    "the-wire-season-4", "the-wire-season-5", "war-and-peace"]);
});

test("every entry can be selected at both sizes without a broken coordinate", () => {
  for (const id of ["the-wire-season-1", "the-wire-season-5", "war-and-peace"]) {
    const { work, data } = open(id), { view } = figures.get(id);
    for (const small of [false, true]) data[view].forEach((r, i) => {
      const svg = figure(work, data, view, i, { small });
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, id + " " + r.label);
      const marks = new Set([...svg.matchAll(/data-point="(\d+)"/g)].map(m => +m[1]));
      assert.equal(marks.size, data[view].length);
      assert.equal([...svg.matchAll(/tabindex="0"/g)].length, 1);
    });
  }
});

// The same episode must close one bar where it opens the next.
test("a handover inside an episode leaves no gap, and the finale keeps its order", () => {
  const { work, data } = open("the-wire-season-5");
  const svg = figure(work, data, "power", 0);
  const bar = (holder, from) => {
    const i = data.power.findIndex(r => r.label === holder && r.meta.startsWith(from));
    const [, x, w] = svg.match(new RegExp(`data-point="${i}"[^>]*>.*?<rect[^>]*/><rect x="([\\d.]+)"[^>]*? width="([\\d.]+)"`));
    return [+x, +x + +w];
  };
  const [, rawls] = bar("William Rawls", "Commissioner");
  const daniels = bar("Cedric Daniels", "Commissioner");
  const [valchek] = bar("Stan Valchek", "Commissioner");
  assert.ok(rawls < daniels[0] && daniels[0] - rawls < 3, "bars meet with a hairline between them");
  assert.ok(daniels[1] < valchek && valchek - daniels[1] < 3);
  assert.ok(daniels[1] - daniels[0] > 8, "a post held for part of one episode stays visible");
});

test("the season being read is enlarged, unless the selection lies outside it", () => {
  const { work, data } = open("the-wire-season-2");
  const shown = label => figure(work, data, "power", data.power.findIndex(r => r.label === label)).match(/Season (\d) enlarged/)[1];
  assert.equal(shown("Frank Sobotka"), "2");
  assert.equal(shown("Stringer Bell"), "2");
  assert.equal(shown("Michael Lee"), "4");
});

test("threads end where a person dies and letters arrive after the event", () => {
  const rows = tolstoy.scenes, at = label => rows.findIndex(r => r[3] === label);
  for (const [name, label] of Object.entries(tolstoy.died)) {
    assert.ok(rows.slice(at(label) + 1).every(r => !r[4].includes(name)));
  }
  for (const [from, to] of tolstoy.news) assert.ok(at(from) < at(to));
  // The tracks join between the fall of Smolensk and the burning of Moscow.
  const both = rows.filter(r => r[2] === "both").map(r => r[0]);
  assert.deepEqual([...new Set(both)], ["1812-08", "1812-09"]);
});

test("figure records reject broken references", () => {
  const broken = (data, edit) => {
    const copy = structuredClone(data);
    edit(copy);
    return () => validateFigure(copy, "figure");
  };
  assert.throws(broken(wire, d => { d.terms[0][2] = "S3E13"; }), /unknown episode S3E13/);
  assert.throws(broken(wire, d => { d.terms[0][3] = "S2E1"; }), /ends before it begins/);
  assert.throws(broken(wire, d => { d.terms[2][4] = "left"; }), /open term/);
  assert.throws(broken(wire, d => { d.terms.unshift(d.terms.splice(1, 1)[0]); }), /out of order/);
  assert.throws(broken(wire, d => { d.terms[0][7] = [99]; }), /unknown source 99/);
  assert.throws(broken(wire, d => { delete d.short["Avon Barksdale"]; }), /short name for Avon/);
  assert.throws(broken(wire, d => { d.seats["City Hall"].push("Council"); }), /no holder for Council/);
  assert.throws(broken(wire, d => { d.works["the-wire-season-1"] = 6; }), /unknown season 6/);
  assert.throws(broken(tolstoy, d => { d.scenes.at(-1)[4].push("Andrew"); }), /after dying/);
  assert.throws(broken(tolstoy, d => { d.news[0].reverse(); }), /unknown scene|before the event/);
  assert.throws(broken(tolstoy, d => { d.scenes[0][2] = "peace"; }), /unknown side/);
  assert.throws(broken(tolstoy, d => { d.view = "matrix"; }), /unknown view/);
});
