// A small JSON Schema checker, enough for the files in sources/schema/.
// It throws on a keyword it does not know, so a schema cannot promise a check that never runs.
const fs = require("node:fs");
const path = require("node:path");

const NOTES = new Set(["$schema", "$id", "$defs", "title", "description"]);

const kindOf = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v === "number" && Number.isInteger(v) ? "integer" : typeof v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const show = (v) => JSON.stringify(v)?.slice(0, 60);

// Each check returns the problem, or nothing. `at` is the path of the value.
const CHECKS = {
  type: (want, v) => {
    const kind = kindOf(v);
    return kind === want || (want === "number" && kind === "integer") ? "" : `should be ${want}, not ${kind}`;
  },
  const: (want, v) => (same(v, want) ? "" : `should be ${show(want)}, not ${show(v)}`),
  enum: (list, v) => (list.some((one) => same(v, one)) ? "" : `${show(v)} is not one of ${list.join(", ")}`),
  minimum: (n, v) => (typeof v === "number" && v < n ? `${v} is below ${n}` : ""),
  maximum: (n, v) => (typeof v === "number" && v > n ? `${v} is above ${n}` : ""),
  minLength: (n, v) => (typeof v === "string" && v.trim().length < n ? "is empty" : ""),
  pattern: (re, v) => (typeof v === "string" && !new RegExp(re, "u").test(v) ? `${show(v)} does not match ${re}` : ""),
  minItems: (n, v) => (Array.isArray(v) && v.length < n ? `needs at least ${n} item(s)` : ""),
  maxItems: (n, v) => (Array.isArray(v) && v.length > n ? `holds more than ${n} items` : ""),
  uniqueItems: (on, v) => {
    if (!on || !Array.isArray(v)) return "";
    const seen = v.map((one) => JSON.stringify(one));
    const twice = seen.find((one, i) => seen.indexOf(one) !== i);
    return twice ? `holds ${twice} twice` : "";
  },
  required: (keys, v) => (kindOf(v) === "object" ? keys.filter((k) => !(k in v)).map((k) => `lacks ${k}`).join("; ") : ""),
};

/** loadSchemas(dir) → validate(name, value): a list of "$.path problem" lines, empty when the value fits. */
function loadSchemas(dir) {
  const files = new Map();
  const open = (file) => {
    if (!files.has(file)) files.set(file, JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")));
    return files.get(file);
  };
  const follow = (ref, file) => {
    const [name, pointer = ""] = ref.split("#");
    const home = name || file;
    const schema = pointer.split("/").filter(Boolean).reduce((node, key) => node?.[key], open(home));
    if (!schema) throw new Error(`${file}: $ref ${ref} leads nowhere`);
    return [schema, home];
  };

  const check = (schema, value, at, file, out) => {
    for (const [word, rule] of Object.entries(schema)) {
      if (NOTES.has(word)) continue;
      if (word === "$ref") {
        const [target, home] = follow(rule, file);
        check(target, value, at, home, out);
      }
      else if (word === "properties") {
        if (kindOf(value) === "object") for (const key of Object.keys(value)) if (Object.hasOwn(rule, key)) check(rule[key], value[key], `${at}.${key}`, file, out);
      } else if (word === "additionalProperties") {
        if (kindOf(value) !== "object") continue;
        for (const key of Object.keys(value)) {
          if (schema.properties && Object.hasOwn(schema.properties, key)) continue;
          if (rule === false) out.push(`${at}.${key} is not a field of this record`);
          else if (rule !== true) check(rule, value[key], `${at}.${key}`, file, out);
        }
      } else if (word === "items") {
        if (Array.isArray(value)) value.forEach((one, i) => check(rule, one, `${at}[${i}]${one?.id ? `(${one.id})` : ""}`, file, out));
      } else if (word === "anyOf") {
        const tries = rule.map((one) => { const found = []; check(one, value, at, file, found); return found; });
        if (tries.every((found) => found.length)) out.push(`${at} fits none of: ${tries.map((found) => found[0].slice(at.length + 1)).join(" | ")}`);
      } else if (CHECKS[word]) {
        const problem = CHECKS[word](rule, value);
        if (problem) out.push(`${at} ${problem}`);
      } else throw new Error(`${file}: this checker does not know the keyword ${word}`);
    }
    return out;
  };

  return (name, value) => check(open(`${name}.schema.json`), value, "$", `${name}.schema.json`, []);
}

/**
 * outline(dir, names) → the records of those schemas as short text, for docs/sources.md.
 * A question mark means the field may be left out. Notes are the schema's own descriptions, each said once.
 */
function outline(dir, names) {
  const lines = [];
  const said = new Set();
  const record = (label, node) => {
    const words = Object.keys(node.properties || {}).map((key) => key + ((node.required || []).includes(key) ? "" : "?"));
    if (!words.length) return;
    let line = `${label}:`;
    for (const word of words) {
      if ((line + " " + word).length > 100) { lines.push(line); line = "   "; }
      line += ` ${word}`;
    }
    lines.push(line);
    for (const [key, { description }] of Object.entries(node.properties)) {
      if (description && !said.has(description)) lines.push(`    # ${key}: ${description}`);
      said.add(description);
    }
  };
  for (const name of names) {
    const schema = JSON.parse(fs.readFileSync(path.join(dir, `${name}.schema.json`), "utf8"));
    if (lines.length) lines.push("");
    record(`${name}.json`, schema);
    for (const [label, node] of Object.entries(schema.$defs || {})) record(label, node);
  }
  return lines.join("\n");
}

module.exports = { loadSchemas, outline };
