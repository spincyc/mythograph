const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const workFigure = require("../atlas/reader/work-figure");

const index = require("../data/works/index.json");
const works = index.subjects.flatMap(({ file }) => require(path.join("../data/works", file)))
  .filter(work => work.marks);
const forms = ["catalogue", "comparison", "ecology", "exchange", "journey",
  "kinship", "sequence", "setting", "stage", "witness"];

function decode(value) {
  return value.replaceAll("&quot;", '"').replaceAll("&apos;", "'").replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<").replaceAll("&amp;", "&");
}

test("each work has a complete, labelled SVG in both layouts", () => {
  assert.deepEqual([...new Set(works.map(w => w.form))].sort(), forms);
  assert.equal(works.length, 360);
  for (const work of works) {
    for (const compact of [false, true]) {
      const svg = workFigure(work, work.marks.length - 1, { compact });
      const where = work.id + (compact ? " compact" : " desktop");
      assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" .*<\/svg>$/s, where);
      const [, width, height] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
      assert.equal(Number(width), compact ? 300 : 680, where);
      assert.ok(Number(height) > 100 && Number(height) < 840, where);
      assert.doesNotMatch(svg, /NaN|Infinity|undefined|<script|foreignObject|href=/, where);
      const title = decode(svg.match(/<title>(.*?)<\/title>/s)[1]);
      assert.ok(title.includes(work.title) && title.includes(work.heading), where);
      assert.equal(decode(svg.match(/<desc>(.*?)<\/desc>/s)[1]), work.limit, where);
      const groups = [...svg.matchAll(/<g data-mark="(\d+)" role="button" tabindex="0" aria-pressed="(true|false)" aria-label="([^"]+)"[^>]*>(.*?)<\/g>/gs)];
      assert.equal(groups.length, work.marks.length, where);
      groups.forEach(([, idx, pressed, label, group], i) => {
        const [cue, subject, note, evidence] = work.marks[i];
        assert.equal(Number(idx), i, where);
        assert.equal(pressed, String(i === groups.length - 1), where);
        assert.ok(decode(label).includes(cue + " · " + subject), where);
        assert.ok(decode(label).toLowerCase().endsWith(evidence), where);
        assert.equal(decode(group.match(/<title>(.*?)<\/title>/s)[1]), note, where);
        const text = [...group.matchAll(/<text [^>]+>(.*?)<\/text>/gs)].map(m => decode(m[1])).join(" ");
        assert.ok(text.includes(subject) && text.includes(cue), where);
      });
    }
  }
});

test("stepping highlights exactly one mark without moving any text or changing the plate size", () => {
  for (const work of works) {
    for (const compact of [false, true]) {
      const geometry = svg => svg.match(/viewBox="[^"]+"|<text x="[^"]+" y="[^"]+"/g);
      const initial = workFigure(work, 0, { compact });
      const fixed = geometry(initial);
      for (const i of work.marks.keys()) {
        const svg = workFigure(work, i, { compact });
        const selected = [...svg.matchAll(/<g data-mark="(\d+)" [^>]*aria-pressed="true"/g)];
        assert.deepEqual(selected.map(m => Number(m[1])), [i], work.id);
        assert.deepEqual(geometry(svg), fixed, work.id);
        if (i > 0) assert.notEqual(svg.replaceAll(/aria-pressed="\w+"/g, ""), initial.replaceAll(/aria-pressed="\w+"/g, ""), work.id);
      }
    }
  }
});

test("browser registration matches CommonJS and escapes every authored string", () => {
  const ctx = { _MR: {} };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/work-figure"), "utf8"), ctx);
  const unsafe = 'P & Q <script>"name"</script> \'A\'';
  const work = {
    title: unsafe, heading: unsafe, limit: unsafe, form: "sequence",
    marks: [[unsafe, "Café", unsafe, "unknown"], ["¶2", unsafe, "Other", "reported"]],
  };
  const svg = ctx._MR.workFigure(work, 0);
  assert.equal(svg, workFigure(work, 0));
  assert.doesNotMatch(svg, /<script| & |"name"/);
  assert.ok(decode(svg).includes(unsafe));
});

test("each form has its own geometry even for identical labels", () => {
  for (const compact of [false, true]) {
    const outlines = forms.map(form => {
      const svg = workFigure({ ...works[0], form }, 0, { compact });
      return svg.match(/<(?:rect|circle|path) [^>]*>/g).join("");
    });
    assert.equal(new Set(outlines).size, forms.length);
  }
});
