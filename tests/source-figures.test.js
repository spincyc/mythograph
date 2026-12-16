const test = require("node:test");
const assert = require("node:assert/strict");
const { validateFigure } = require("../engine/figures");
const { volumePlates, figures } = require("../tools/volume-plates");
const { tables, figure } = require("../atlas/reader/volume-figure");
const wire = require("../data/figures/the-wire.json");
const tolstoy = require("../data/figures/war-and-peace.json");
const njal = require("../data/figures/burnt-njal.json");
const war = require("../data/figures/mahabharata-war.json");
const house = require("../data/figures/mahabharata-house.json");
const works = ["media", "europe", "legends", "asia"].flatMap(subject =>
  require("../data/works/" + subject + ".json").map(w => ({ ...w, subject })));

const plate = volumePlates();
const open = id => {
  const work = { ...works.find(w => w.id === id) };
  work.aid = plate(work);
  return { work, data: tables(work.aid) };
};

// The entries of each form, and the sources that each entry cites.
const entries = {
  power: d => d.terms.map(r => r[7]),
  lives: d => d.scenes.map(() => [1]),
  feud: d => d.quarrels.flatMap(q => q[3].map(() => [1])),
  war: d => d.hosts.flatMap(h => h[2].map(r => [d.volumes[r[3].split(".")[0]]])),
  house: d => d.people.map(r => [d.volumes[r[7].split(".")[0]]]),
};
const all = [...figures].flatMap(([id, records]) => records.map(record => [id, record]));

test("a figure made for a work opens first there and cites its own sources", () => {
  for (const [id, records] of figures) {
    const shown = Object.keys(require("../atlas/reader/volume-figure").names).filter(v => open(id).data[v]);
    assert.deepEqual(shown.slice(0, records.length).sort(), records.map(r => r.view).sort());
  }
  for (const [id, record] of all) {
    const { work, data } = open(id);
    const rows = data[record.view], cites = entries[record.view](record);
    assert.equal(rows.length, cites.length);
    assert.equal(new Set(rows.map(r => r.key)).size, rows.length);
    rows.forEach((r, j) => {
      const cited = r.refs.map(n => work.aid.sources[n - 1][1]);
      assert.deepEqual(cited, cites[j].map(n => record.sources[n - 1][1]), r.label);
    });
    // Sharing a page with the plate must not list a source twice.
    for (const [, url] of record.sources) assert.equal(work.aid.sources.filter(s => s[1] === url).length, 1, url);
  }
  assert.deepEqual([...figures.keys()].sort(), ["burnt-njal", "mahabharata", "the-wire-season-1", "the-wire-season-2", "the-wire-season-3",
    "the-wire-season-4", "the-wire-season-5", "war-and-peace"]);
});

test("every entry can be selected at both sizes without a broken coordinate", () => {
  for (const [id, { view }] of all.filter(([id]) => !/season-[2-4]/.test(id))) {
    const { work, data } = open(id);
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

test("silver keeps one scale, and only a price in silver has a length", () => {
  const { work, data } = open("burnt-njal"), at = name => data.feud.findIndex(r => r.slain === name);
  const bar = name => {
    const svg = figure(work, data, "feud", 0), i = at(name);
    const mark = svg.slice(svg.indexOf(`data-point="${i}"`)).split("</g>")[0];
    return +(mark.match(/width="([\d.]+)" height="9"/) || [])[1];
  };
  for (const [name, silver] of [["Brynjolf", 100], ["Njal", 600], ["Ljot, son of Hall", 800]]) {
    assert.ok(Math.abs(bar(name) / bar("Thord Freedmanson") - silver / 200) < .001, name);
  }
  for (const name of ["Gunnar", "Thrain", "Skarphedinn", "Thord, Kari’s son"]) assert.ok(Number.isNaN(bar(name)), name);
  // The same purse of twelve ounces pays for the first two men.
  assert.deepEqual(data.feud.slice(0, 2).map(r => [r.slain, r.silver, r.side]), [["Swart", 12, "left"], ["Kol", 12, "right"]]);
  // Revenge crosses the spine: every answer strikes back from the other side.
  for (const r of data.feud) if (r.answers) assert.notEqual(r.side, data.feud[at(r.answers)].side, r.label);
  assert.deepEqual(data.feud.filter(r => r.answers === "Thord, Kari’s son").map(r => r.chapter), [149, 150, 154, 157]);
});

test("lines end in order of death and eleven people outlive the eighteen days", () => {
  const { data } = open("mahabharata"), left = data.war.filter(r => !r.day);
  // Aswatthaman counts seven and three. Krishna adds Yuyutsu, who changed sides.
  assert.deepEqual([0, 1].map(h => left.filter(r => r.h === h).length), [3, 8]);
  const day = name => data.war.find(r => r.label === name).day;
  assert.deepEqual(["Bhishma", "Abhimanyu", "Jayadratha", "Ghatotkacha", "Drona", "Karna", "Salya", "Duryodhana", "Dhrishtadyumna"].map(day),
    ["10", "13", "14", "14n", "15", "17", "18", "18", "18n"]);
  // A killer in the chart has to be alive to strike.
  const { days } = require("../engine/figures"), slot = r => r.day ? days.indexOf(r.day) : days.length;
  for (const r of data.war) {
    const killer = data.war.find(k => k.label === r.by);
    if (killer) assert.ok(slot(killer) >= slot(r) && killer.h !== r.h, r.by + " kills " + r.label);
  }
});

test("the house of Kuru goes on through one child", () => {
  const { data } = open("mahabharata"), at = name => data.house.find(r => r.label === name);
  const line = [];
  for (let r = at("Aswamedhadatta"); r; r = at(r.parent)) line.unshift(r.label);
  assert.deepEqual(line, ["Santanu", "Vichitravirya", "Pandu", "Arjuna", "Abhimanyu", "Parikshit", "Janamejaya", "Satanika", "Aswamedhadatta"]);
  // Twice running the line stops, and somebody else begets the heirs.
  assert.deepEqual(data.house.filter(r => r.begetter === "Vyasa").map(r => r.label), ["Dhritarashtra", "Pandu", "Vidura"]);
  assert.deepEqual(data.house.filter(r => r.parent === "Pandu").map(r => r.begetter), ["Surya", "Dharma", "Maruta", "Sakra", "the Aswins", "the Aswins"]);
  // Both charts have to agree on who was killed.
  for (const r of data.house) {
    const fighter = data.war.find(f => f.label === r.label && (r.label !== "Satanika"));
    if (fighter) assert.equal(r.fate === "war", fighter.day !== "", r.label);
  }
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
  assert.throws(broken(njal, d => { d.quarrels[0][3][1][7] = "Njal"; }), /answers an unknown or later killing Njal/);
  assert.throws(broken(njal, d => { d.quarrels[0][3][0][5] = 0; }), /silver and its price disagree/);
  assert.throws(broken(njal, d => { d.quarrels[1][3][0][0] = 3; }), /chapters are out of order/);
  assert.throws(broken(war, d => { d.hosts[0][2][0][1] = "19"; }), /unknown day 19/);
  assert.throws(broken(war, d => { d.hosts[1][2].reverse(); }), /deaths are out of order/);
  assert.throws(broken(war, d => { d.command[0][2] = "11"; }), /commands after falling/);
  assert.throws(broken(war, d => { d.hosts[0][2][0][3] = "12.I"; }), /unknown locator/);
  assert.throws(broken(house, d => { d.people[2][1] = "Bhishma Junior"; }), /unknown or closed branch/);
  assert.throws(broken(house, d => { d.people[5][4] = ""; }), /begetter needs its bond/);
});
