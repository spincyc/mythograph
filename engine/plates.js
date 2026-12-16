// Editorial records for a single volume. Source numbers are local to that
// volume and start at one. Geographic coordinates are always [lon, lat].
const { expect, record, string, number, list, unique } = require("./validation");
const kinds = ["parent", "union", "kin", "bond", "transmission", "contrast", "claim"];
const fields = ["focus", "limit", "sources", "events", "places", "routes", "links"];

function validatePlate(value, at) {
  record(value, at, fields);
  for (const name of ["focus", "limit"]) string(value[name], at + "." + name);
  for (const [i, row] of list(value.sources, at + ".sources", 1).entries()) {
    const pos = at + ".sources[" + i + "]";
    const [label, url] = list(row, pos, 1, 2);
    string(label, pos);
    if (row.length === 1) continue; // Cited without a link.
    string(url, pos);
    expect(/^https?:\/\//i.test(url) && URL.canParse(url), pos, "invalid HTTP source " + url);
  }

  const names = new Set();
  for (const name of ["places", "events", "routes", "links"]) {
    const min = name === "events" ? 1 : 0;
    const n = name === "routes" || name === "links" ? 4 : 3;
    const rows = list(min ? value[name] : value[name] ?? [], at + "." + name, min);
    for (const [i, row] of rows.entries()) {
      const pos = at + "." + name + "[" + i + "]";
      const extra = name === "places" ? 2 : name === "routes" ? 0 : 1;
      list(row, pos, n + 1, n + 1 + extra);
      for (let j = 0; j < n; j++) string(row[j], pos + "[" + j + "]");
      expect(Number.isSafeInteger(row[n]) && row[n] >= 1 && row[n] <= value.sources.length,
        pos, "unknown source " + row[n]);
      if (name === "places") {
        expect(!names.has(row[0]), pos, "duplicate place " + row[0]);
        names.add(row[0]);
        if (row.length !== 4) {
          number(row[4], pos + " longitude", -180, 180);
          number(row[5], pos + " latitude", -90, 90);
        }
      } else if (name === "events" && row.length > 4) {
        expect(names.has(row[4]), pos, "unknown scene " + row[4]);
      } else if (name === "routes") {
        for (const stop of row.slice(1, 3)) expect(names.has(stop), pos, "unknown stop " + stop);
      } else if (name === "links") {
        expect(kinds.includes(row[5]), pos, "unknown relationship kind " + row[5]);
      }
    }
    unique(rows.map(r => JSON.stringify(r)), at + "." + name);
  }
  return value;
}

function validateSubject(data, works, at) {
  record(data, at, works.map(w => w.id));
  for (const work of works) validatePlate(data[work.id], at + "." + work.id);
  return data;
}

module.exports = { validatePlate, validateSubject, kinds };
