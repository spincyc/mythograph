// Small, deliberately strict readers for the v1 JSON vocabulary. A path always
// travels with a value so a broken reference can be fixed at the source.
const fs = require("node:fs");
const path = require("node:path");

function expect(condition, at, message) {
  if (!condition) throw new Error(at + ": " + message);
}
function record(value, at, allowed) {
  expect(value && typeof value === "object" && !Array.isArray(value), at, "expected an object");
  for (const key of Object.keys(value)) {
    expect(key !== "__proto__" && key.trim(), at, "invalid field name " + JSON.stringify(key));
    if (allowed) expect(allowed.includes(key), at + "." + key, "unknown field");
  }
  return value;
}
function list(value, at, min = 0, max = Infinity) {
  expect(
    Array.isArray(value) && value.length >= min && value.length <= max,
    at,
    min === max
      ? "expected an array of length " + min
      : "expected an array" + (min ? " with at least " + min + " items" : ""),
  );
  return value;
}
function number(value, at, min = -Infinity, max = Infinity) {
  expect(
    Number.isFinite(value) && value >= min && value <= max,
    at,
    "expected a number in [" + min + ", " + max + "]",
  );
  return value;
}
function string(value, at) {
  expect(typeof value === "string" && value.trim().length, at, "expected nonempty text");
  return value;
}
function boolean(value, at) {
  expect(typeof value === "boolean", at, "expected true or false");
  return value;
}
function unique(values, at) {
  const keys = new Set();
  for (const v of values) {
    expect(!keys.has(v), at, "duplicate " + JSON.stringify(v));
    keys.add(v);
  }
  return values;
}
// JSON.parse keeps the last occurrence of a duplicate key. After syntax
// validation, scan only strings and object delimiters to catch overwritten
// labels, including equivalent spellings written with Unicode escapes.
function checkKeys(source) {
  const stack = [];
  for (const [token, key] of source.matchAll(/[{}]|("(?:[^"\\]|\\.)*")\s*:|"(?:[^"\\]|\\.)*"/gu)) {
    if (token === "{") stack.push(new Set());
    else if (token === "}") stack.pop();
    else if (key) {
      const name = key.includes("\\") ? JSON.parse(key) : key.slice(1, -1);
      const keys = stack.at(-1);
      if (keys.has(name)) throw Error("duplicate property " + name);
      keys.add(name);
    }
  }
}

const badText = (s) => !s.isWellFormed() || /[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/u.test(s);
// JSON itself refuses raw control characters, so forbidden text, null and __proto__ can only come
// from what this pattern finds. Without it, there is no value to look at one by one.
const doubtful = /\\[ubf]|[\ufffe\uffff\ufffd]|__proto__|(?:^|[\s:,[])null/;
function readJSON(file) {
  try {
    const text = fs.readFileSync(file, "utf8");
    const data = !doubtful.test(text) ? JSON.parse(text) : JSON.parse(text, (key, value) => {
      if (key === "__proto__") throw Error("invalid property " + key);
      if (badText(key) || (typeof value === "string" && badText(value)))
        throw Error("invalid XML text at " + key);
      if (value === null) throw Error("unexpected null at " + key);
      return value;
    });
    checkKeys(text);
    return data;
  } catch (e) {
    throw Error(file + ": " + e.message);
  }
}
// References are local JSON documents, never JavaScript modules or expressions.
// A map directory can be copied as a unit, including its referenced parts.
function resolvePart(parent, ref, at) {
  string(ref, at);
  expect(ref.endsWith(".json") && !path.isAbsolute(ref), at, "expected a relative .json file");
  const root = path.dirname(parent);
  const file = path.resolve(root, ref);
  const inside = (a, b) => !path.relative(a, b).split(path.sep).includes("..");
  expect(inside(root, file), at, "path outside " + root);
  try {
    expect(inside(fs.realpathSync(root), fs.realpathSync(file)), at, "link outside " + root);
  } catch (e) {
    throw Error(at + " (" + ref + "): " + e.message);
  }
  return file;
}
function document(parent, value, at) {
  if (typeof value !== "string") return [value, at];
  const file = resolvePart(parent, value, at);
  return [readJSON(file), file];
}
module.exports = { expect, record, list, number, string, boolean, unique, readJSON, resolvePart, document };
