// What the public site shows: the books in data/site.json. The rest of the library stays in data/,
// is checked as before, and is built with BOOKS=all.
const { expect, record, list, string, unique } = require("../engine/validation");
const FILE = "data/site.json";
const PARTS = ["bible", "tours", "taxonomy"];

function siteBooks(site = require("../data/site.json"), registry = require("../sources/registry.json")) {
  record(site, FILE, ["version", "description", "books", "also"]);
  const sheets = [], limits = {}, editions = {};
  const groups = list(site.books, FILE + ".books", 1).map((book, i) => {
    const at = `${FILE}.books[${i}]`;
    record(book, at, ["group", "limited", "edition"]);
    const group = Object.hasOwn(registry.groups, book.group) && registry.groups[book.group];
    expect(group, at + ".group", `${JSON.stringify(book.group)} is not in sources/registry.json`);
    if (book.limited !== undefined) limits[group.title] = string(book.limited, at + ".limited");
    if (book.edition !== undefined) {
      expect(/^[0-9a-f]{40}$/.test(string(book.edition, at + ".edition")), at + ".edition", "expected a full commit ID");
      editions[book.group] = { commit: book.edition, sheets: group.sheets };
    }
    sheets.push(...group.sheets);
    return book.group;
  });
  unique(groups, FILE + ".books");
  const also = list(site.also ?? [], FILE + ".also");
  for (const part of also) expect(PARTS.includes(part), FILE + ".also", `unknown part ${JSON.stringify(part)}`);
  return { groups, sheets, limits, also, ...(Object.keys(editions).length && { editions }) };
}

// The selection of this build, or null for the whole library.
function selection() {
  const books = process.env.BOOKS || "site";
  expect(["site", "all"].includes(books), "BOOKS", `unknown selection ${JSON.stringify(books)} (expected site or all)`);
  return books === "all" ? null : siteBooks();
}

module.exports = { siteBooks, selection };
