// These figures are drawn for particular works rather than from the shared
// views. Source numbers are local to the record and start at one.
const { expect, record, string, number, list, unique } = require("./validation");
const endings = ["killed", "jailed", "removed", "promoted", "left", "closed", "holds"];
const sides = ["war", "both", "home"];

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

const forms = {
  power: { check: power, fields: ["seasons", "seats", "short", "terms"] },
  lives: { check: lives, fields: ["people", "died", "scenes", "news"] },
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

module.exports = { validateFigure, endings, sides };
