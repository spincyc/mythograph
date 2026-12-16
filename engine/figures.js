// These figures are drawn for particular works rather than from the shared
// views. Source numbers are local to the record and start at one.
const { expect, record, string, number, list, unique } = require("./validation");
const endings = ["killed", "jailed", "removed", "promoted", "left", "closed", "holds"];
const sides = ["war", "both", "home"];
const prices = ["paid", "sum", "offset", "none", "refused", "peace"];

function references(values, at, total) {
  for (const n of list(values, at, 1)) {
    expect(Number.isSafeInteger(n) && n >= 1 && n <= total, at, "unknown source " + n);
  }
  unique(values, at);
}

// Posts and their holders, placed by episode. Holders can overlap where a
// post is contested. "end" marks whoever holds it when the series closes.
function power(data, at) {
  const { seasons, seats, short, terms, sources, works } = data;
  for (const [i, titles] of list(seasons, at + ".seasons", 1).entries()) {
    for (const title of list(titles, at + ".seasons[" + i + "]", 1)) string(title, at + ".seasons[" + i + "]");
  }
  for (const [id, n] of Object.entries(works)) expect(seasons[n - 1], at + ".works." + id, "unknown season " + n);
  const posts = Object.values(record(seats, at + ".seats")).flatMap(group => list(group, at + ".seats", 1));
  unique(posts, at + ".seats");
  const before = seasons.map((_, i) => seasons.slice(0, i).flat().length);
  const total = seasons.flat().length;
  const place = (value, pos) => {
    const [, s, e] = /^S(\d+)E(\d+)$/.exec(value) || [];
    expect(seasons[s - 1]?.[e - 1], pos, "unknown episode " + value);
    return before[s - 1] + +e;
  };
  const latest = new Map();
  for (const [i, row] of list(terms, at + ".terms", 1).entries()) {
    const pos = at + ".terms[" + i + "]";
    const [post, holder, from, to, how, result, detail, refs] = list(row, pos, 8, 8);
    expect(posts.includes(post), pos, "unknown post " + post);
    string(short[holder], pos + ": short name for " + holder);
    string(result, pos);
    string(detail, pos);
    expect(endings.includes(how), pos, "unknown ending " + how);
    expect((to === "end") === (how === "holds"), pos, "an open term and its ending disagree");
    const start = place(from, pos), stop = to === "end" ? total : place(to, pos);
    expect(start <= stop, pos, "ends before it begins");
    expect(start >= (latest.get(post) || 0), pos, "terms are out of order");
    latest.set(post, start);
    references(refs, pos, sources.length);
  }
  for (const post of posts) expect(latest.has(post), at + ".seats", "no holder for " + post);
  unique(terms.map(r => r.slice(0, 3).join("\n")), at + ".terms");
  const holders = new Set(terms.map(r => r[1]));
  for (const name of Object.keys(short)) expect(holders.has(name), at + ".short", "unused name " + name);
}

// People followed between two sides of a story, in the order of the book.
function lives(data, at) {
  const { people, died, scenes, news, sources } = data;
  unique(list(people, at + ".people", 2, 5), at + ".people");
  const order = new Map(), last = new Map();
  for (const [i, row] of list(scenes, at + ".scenes", 1).entries()) {
    const pos = at + ".scenes[" + i + "]";
    const [when, date, side, label, names, locator, detail] = list(row, pos, 7, 7);
    expect(/^\d{4}-(0[1-9]|1[0-2])$/.test(when), pos, "expected YYYY-MM");
    for (const value of [date, label, locator, detail]) string(value, pos);
    expect(sides.includes(side), pos, "unknown side " + side);
    expect(!order.has(label), pos, "duplicate scene " + label);
    for (const name of unique(list(names, pos), pos)) {
      expect(people.includes(name), pos, "unknown person " + name);
      expect(!Object.hasOwn(died, name) || !order.has(died[name]), pos, name + " appears after dying");
      last.set(name, label);
    }
    order.set(label, i);
  }
  for (const name of people) expect(last.has(name), at + ".people", name + " has no scene");
  for (const [name, label] of Object.entries(record(died, at + ".died", people))) {
    expect(last.get(name) === label, at + ".died", name + " has no such last scene");
  }
  for (const [i, row] of list(news, at + ".news").entries()) {
    const pos = at + ".news[" + i + "]";
    const [from, to, means] = list(row, pos, 3, 3);
    string(means, pos);
    expect(order.has(from) && order.has(to), pos, "unknown scene");
    expect(order.get(from) < order.get(to), pos, "news arrives before the event");
  }
  expect(sources.length === 1, at + ".sources", "scenes cite a single text");
}

// Killings set against their price. Each one can answer an earlier killing by
// the other house, and only a price given in silver has a length.
function feud(data, at) {
  const { quarrels, sources } = data;
  const fallen = new Set();
  let chapter = 0;
  for (const [q, quarrel] of list(quarrels, at + ".quarrels", 1).entries()) {
    const where = at + ".quarrels[" + q + "]";
    const [title, left, right, rows] = list(quarrel, where, 4, 4);
    for (const value of [title, left, right]) string(value, where);
    for (const [i, row] of list(rows, where + " rows", 1).entries()) {
      const pos = where + " row " + i;
      const [ch, side, killer, slain, how, silver, price, answers, detail, aside] = list(row, pos, 10, 10);
      expect(Number.isSafeInteger(ch) && ch >= chapter, pos, "chapters are out of order");
      chapter = ch;
      expect((side === "both") === (how === "peace") && ["left", "right", "both"].includes(side), pos, "unknown side " + side);
      for (const value of [killer, slain, price, detail]) string(value, pos);
      expect(typeof aside === "string", pos, "expected a side note or an empty string");
      expect(prices.includes(how), pos, "unknown price " + how);
      expect(["paid", "refused"].includes(how) ? Number.isSafeInteger(silver) && silver > 0 : silver === 0, pos, "silver and its price disagree");
      expect(!fallen.has(slain), pos, "duplicate victim " + slain);
      if (answers !== "") expect(fallen.has(answers), pos, "answers an unknown or later killing " + answers);
      fallen.add(slain);
    }
  }
  expect(sources.length === 1, at + ".sources", "killings cite a single text");
}

// A locator names a book and its section, as in "7.CXLII".
function locate(locator, volumes, sources, at) {
  const [, book] = /^(\d+)\.(?:[IVXLC]+|\d+)$/.exec(locator) || [];
  expect(sources[volumes[book] - 1], at, "unknown locator " + locator);
}

// Fighters in two hosts, each with the day of death. "14n" is the night after
// the fourteenth day, and an empty day means that the fighter outlives the war.
const days = Array.from({ length: 18 }, (_, i) => String(i + 1)).flatMap(d => ["14", "18"].includes(d) ? [d, d + "n"] : [d]);
function war(data, at) {
  const { hosts, command, late, volumes, sources } = data;
  const fell = new Map(), slot = (day, pos) => {
    expect(days.includes(day), pos, "unknown day " + day);
    return days.indexOf(day);
  };
  for (const [h, host] of list(hosts, at + ".hosts", 2, 2).entries()) {
    const where = at + ".hosts[" + h + "]";
    const [title, divisions, rows] = list(host, where, 3, 3);
    string(title, where);
    let last = -1;
    for (const row of list(divisions, where + " divisions", 1)) {
      const [day, n] = list(row, where + " divisions", 2, 2);
      expect(slot(day, where) > last, where, "divisions are out of order");
      last = slot(day, where);
      number(n, where + " divisions", 1);
    }
    last = -1;
    for (const [i, row] of list(rows, where + " rows", 1).entries()) {
      const pos = where + " row " + i;
      const [name, day, by, locator, detail] = list(row, pos, 5, 5);
      for (const value of [name, detail]) string(value, pos);
      expect((day === "") === (by === ""), pos, "a death needs a day and a killer");
      const s = day ? slot(day, pos) : days.length;
      expect(s >= last, pos, "deaths are out of order");
      last = s;
      expect(!fell.has(name), pos, "duplicate fighter " + name);
      fell.set(name, s);
      locate(locator, volumes, sources, pos);
    }
  }
  for (const row of list(command, at + ".command", 1)) {
    const [name, from, to] = list(row, at + ".command", 3, 3);
    expect(fell.has(name), at + ".command", "unknown commander " + name);
    expect(slot(from, at) <= slot(to, at) && slot(to, at) <= fell.get(name), at + ".command", name + " commands after falling");
  }
  for (const [name, day] of Object.entries(record(late, at + ".late"))) {
    expect(fell.get(name) > slot(day, at), at + ".late", "unknown latecomer " + name);
  }
}

// A family in order of descent. A child hangs from the parent who counts for
// the throne, and "field" and "before" mark children begotten by someone else.
function house(data, at) {
  const { people, volumes, sources } = data, path = [], seen = new Set();
  for (const [i, row] of list(people, at + ".people", 2).entries()) {
    const pos = at + ".people[" + i + "]";
    const [name, parent, bond, mother, begetter, king, fate, locator, detail] = list(row, pos, 9, 9);
    for (const value of [name, detail]) string(value, pos);
    expect(!seen.has(name), pos, "duplicate person " + name);
    seen.add(name);
    expect(i ? path.includes(parent) : parent === "", pos, "unknown or closed branch " + parent);
    path.length = path.indexOf(parent) + 1;
    path.push(name);
    expect(["root", "son", "field", "before"].includes(bond) && (bond === "root") === !i, pos, "unknown bond " + bond);
    expect(typeof mother === "string" && ["field", "before"].includes(bond) === (begetter !== ""), pos, "a begetter needs its bond");
    expect([0, 1].includes(king) && ["", "war"].includes(fate), pos, "unknown fate " + fate);
    locate(locator, volumes, sources, pos);
  }
}

const forms = {
  power: { check: power, fields: ["seasons", "seats", "short", "terms"] },
  lives: { check: lives, fields: ["people", "died", "scenes", "news"] },
  feud: { check: feud, fields: ["quarrels"] },
  war: { check: war, fields: ["volumes", "command", "late", "hosts"] },
  house: { check: house, fields: ["volumes", "people"] },
};

function validateFigure(data, at) {
  const form = forms[data?.view];
  expect(form, at, "unknown view " + data?.view);
  record(data, at, ["view", "works", "note", "sources", ...form.fields]);
  string(data.note, at + ".note");
  for (const [id, n] of Object.entries(record(data.works, at + ".works"))) {
    number(n, at + ".works." + id, 1);
  }
  for (const [i, row] of list(data.sources, at + ".sources", 1).entries()) {
    const pos = at + ".sources[" + i + "]";
    const [label, url] = list(row, pos, 2, 2);
    string(label, pos);
    expect(/^https?:\/\//i.test(url) && URL.canParse(url), pos, "invalid HTTP source " + url);
  }
  form.check(data, at);
  return data;
}

module.exports = { validateFigure, endings, sides, days };
