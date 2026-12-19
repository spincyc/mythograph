// A work can open one of the atlas sheets, a canonical book, or a reading
// with its own ordered marks. None of these requires a fabricated map.
const { expect, list, record, string, unique, document } = require("./validation");

const forms = ["journey", "sequence", "witness", "exchange", "kinship", "comparison", "setting", "catalogue", "stage", "ecology"];
const evidence = ["observed", "reported", "inferred", "disputed", "unknown", "documented"];
// A work known only from notices or catalogue records names that basis.
const bases = ["notice", "register"];
const fields = ["id", "title", "author", "edition", "guide", "group", "checks", "field"];
const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function work(row, where, worlds, { allowMissing = false } = {}) {
  const atlas = Object.hasOwn(row, "atlas");
  const bible = Object.hasOwn(row, "bible");
  const extra = atlas ? ["atlas", "book", "visit", "question"] : bible ? ["bible"] :
    ["question", "opening", "form", "heading", "marks", "limit", "basis", "sheet", "book"];
  record(row, where, [...fields, ...extra]);
  const at = where + " " + row.id;
  for (const key of ["id", "title", "author", "edition", "group"]) string(row[key], at + "." + key);
  for (const key of ["group", "id"]) expect(slug.test(row[key]), at, "invalid " + key);
  expect(Number.isSafeInteger(row.guide) && row.guide > 0, at, "invalid guide");
  unique(list(row.checks, at + ".checks"), at + ".checks");
  for (const n of row.checks) expect(Number.isSafeInteger(n) && n > 0, at, "invalid check");
  for (const s of list(row.field, at + ".field", 2, 3)) string(s, at + ".field");
  if (row.field.length === 3)
    expect(/^https?:\/\//.test(row.field[2]) && URL.canParse(row.field[2]), at, "invalid field source");
  if (atlas) {
    if (row.question !== undefined) string(row.question, at + ".question");
    const sheet = worlds.get(row.atlas);
    if (!sheet) {
      expect(allowMissing, at, "unknown atlas " + row.atlas);
    } else {
      if (row.book !== undefined) {
        expect(sheet.books.filter(book => book.title === row.book).length === 1, at, "missing or ambiguous book");
      }
      if (row.visit !== undefined) {
        expect(sheet.books.some(book => (!row.book || book.title === row.book) &&
          book.routes.some(route => route.visits?.some(v => v.id === row.visit))), at, "unknown visit");
      }
    }
  } else if (bible) {
    expect(row.group === "bible" && /^[1-3A-Z]{3}$/.test(string(row.bible, at)), at, "invalid Bible code");
  } else {
    for (const key of ["question", "opening", "heading", "limit"]) string(row[key], at + "." + key);
    expect(forms.includes(row.form), at, "unknown reading form " + row.form);
    expect(row.basis === undefined || bases.includes(row.basis), at, "unknown reading basis " + row.basis);
    // A reading can also open its volume on a companion sheet.
    if (row.sheet !== undefined) {
      const sheet = worlds.get(row.sheet);
      if (!sheet) {
        expect(allowMissing && !row.basis, at, "no companion sheet " + row.sheet);
      } else {
        expect(sheet.companion === row.group && !row.basis, at, "no companion sheet " + row.sheet);
        // A work may occupy several parts, such as the five acts of a play.
        const whole = row.book === undefined && sheet.books.length > 1 && sheet.books.every(b => b.unit === "part");
        expect(whole || sheet.books.filter(book => book.title === row.book).length === 1, at, "missing or ambiguous book");
      }
    } else expect(row.book === undefined, at, "book without a sheet");
    const marks = list(row.marks, at + ".marks", 2);
    unique(marks.map((mark, i) => {
      const pos = at + ".marks[" + i + "]";
      for (const s of list(mark, pos, 4, 4)) string(s, pos);
      expect(evidence.includes(mark[3]), pos, "unknown evidence " + mark[3]);
      return JSON.stringify(mark.slice(0, 2));
    }), at + ".marks");
  }
  return row;
}

function compileWorks(owner, ref, sheets, options = {}) {
  const [index, file] = document(owner, ref, owner + ".works");
  record(index, file, ["version", "subjects"]);
  expect(index.version === 1, file, "expected work index version 1");
  const worlds = new Map(sheets.map(w => [w.id, w]));
  const subjects = list(index.subjects, file, 1);
  unique(subjects.map(s => s.id), file);
  const entries = subjects.flatMap((subject, i) => {
    const at = file + ".subjects[" + i + "]";
    record(subject, at, ["id", "label", "file"]);
    expect(slug.test(string(subject.id, at)), at, "invalid subject");
    string(subject.label, at);
    const [rows, path] = document(file, subject.file, at);
    return list(rows, path, 1).map((r, n) => ({ ...work(r, path + "[" + n + "]", worlds, options), subject: subject.id }));
  });
  for (const k of ["guide", "id"]) unique(entries.map(w => w[k]), file + "." + k);
  return { subjects: Object.fromEntries(subjects.map(s => [s.id, s.label])), entries };
}

module.exports = { forms, evidence, compileWorks, work };
