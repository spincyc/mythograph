const assert = require("node:assert/strict");
const test = require("node:test");
const vm = require("node:vm");
const { renderStudies } = require("../tools/studies");
const { source } = require("../tools/bible");

const html = renderStudies("");
const pages = JSON.parse(html.match(/<script id="pages"[^>]*>([^<]+)<\/script>/)[1]);

test("the offline gallery contains all eight complete, independent essays", () => {
  assert.equal(Object.keys(pages).length, 8);
  for (const [name, page] of Object.entries(pages)) {
    assert.ok(html.includes('"' + name + '"'), name);
    assert.match(page, /href="\.\.\/index\.html"/);
    assert.match(page, /https:\/\//);
    assert.doesNotMatch(page, /<(?:script|img|iframe)\b[^>]*\bsrc=|<link\b[^>]+stylesheet/i);
    assert.ok(page.trim().endsWith("</html>"), name);
    const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.ok(scripts.length, name);
    for (const [, script] of scripts) new vm.Script(script, { filename: name });
  }
});

test("all 176 Psalm 118 panes match the words and excerpts in Douay order", () => {
  const psalm = source().PSA[117];
  const rows = JSON.parse(pages.psalms.match(/const stanzas = (\[[\s\S]*?\n\]);/)[1]);
  const terms = { w: "words?", c: "commandments?", f: "justifications?", l: "laws?",
    t: "testimon(?:y|ies)", j: "judgments?", p: "precepts?", s: "statutes?" };
  assert.equal(rows.length, 22);
  let verse = 0;
  for (const [name, panes, phrases] of rows) {
    const codes = panes.split(" ");
    const excerpts = phrases.split("|");
    assert.equal(codes.length, 8, name);
    assert.equal(excerpts.length, 8, name);
    for (const [i, code] of codes.entries()) {
      const text = psalm[verse++];
      const matches = Object.keys(terms).filter(k => new RegExp("\\b" + terms[k] + "\\b", "i").test(text));
      const actual = code === "-" ? [] : [...new Set(code)];
      assert.deepEqual(actual.sort(), matches.sort(), name + " " + verse);
      assert.ok(excerpts[i] && text.includes(excerpts[i]), name + " " + verse);
    }
  }
  assert.equal(verse, psalm.length);
});
