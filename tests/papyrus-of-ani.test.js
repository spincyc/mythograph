const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const [gates, judgement] = require("./companion")(
  "papyrus-of-ani", "papyrus-of-ani", "papyrus-of-ani-judgement",
);
const gate = id => gates.geography.spec.find(m => m.id === id);
const mark = id => judgement.geography.spec.find(m => m.id === id);
const urls = (world, m) => m.refs.map(i => world.geography.sources[i]);

test("Ani names three offices at each Arit, then only Neruit at the first pylon", () => {
  const rows = gates.geography.spec.filter(m => m.id?.startsWith("arit-"));
  assert.equal(rows.length, 21);
  for (let i = 1; i <= 7; i++) {
    const row = rows.filter(m => m.locator.endsWith("spell 147 · Arit " + i));
    assert.deepEqual(row.map(m => m.id), ["doorkeeper", "watcher", "herald"].map(k => "arit-" + i + "-" + k));
  }
  assert.equal(gate("arit-1-watcher").title, "Meti-heh (?)");
  const { from, to } = gate("restart");
  assert.equal(gate(from).title, "Khesef-khemi");
  assert.match(gate(to).locator, /spell 146 · pylon 1$/);
  assert.match(gate(to).title, /Neruit/);
  assert.ok(urls(gates, gate(to))[0].endsWith("#en-s18-p25"));
  checkRoute(loadReader(), gates, "#papyrus-of-ani?item=pylon-1", "pylon-1");
});

test("The eleventh pylon comes from the papyrus published by Naville", () => {
  assert.equal(gates.geography.spec.filter(m => m.id?.startsWith("pylon-")).length, 10);
  const { from, to, line } = gate("other-roll");
  assert.match(gate(from).title, /Sekhen-ur/);
  assert.equal(line, "dotted");
  assert.equal(gate(to).title, "Pylons 11–21");
  assert.match(gate(to).name, /Naville/);
  assert.match(gate(to).note, /omit the doorkeepers’ names/);
  assert.ok(urls(gates, gate(to))[0].endsWith("#en-s18-p45"));
});

test("The Amduat supplies the hours, with only the last pair on Djedmutesankh’s roll", () => {
  assert.ok(urls(judgement, mark("gods"))[0].endsWith("#en-s14-p1"));
  for (let n = 1; n <= 12; n++) {
    const url = urls(judgement, mark("hour-" + n))[0];
    assert.ok(url.endsWith("the-book-of-am-tuat/d/doc" + (4358 + n) + ".html"));
  }
  const links = judgement.geography.spec.filter(m => m.mark === "link");
  assert.deepEqual(links.map(m => m.from), ["hour-11", "hour-12"]);
  assert.ok(links.every(m => m.to === "djedmutesankh" && m.onFocus === m.to));
  assert.match(mark("djedmutesankh").locator, /25\.3\.27/);
  checkRoute(loadReader(), judgement, "#papyrus-of-ani-judgement?item=djedmutesankh", "djedmutesankh");
});
