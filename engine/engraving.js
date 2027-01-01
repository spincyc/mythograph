// A measured drawing has geometry, never raw markup or CSS. Limit its materials,
// pens and papers to the editions shared by the whole atlas.
const { expect, record, list, number, boolean, string } = require("./validation");
const pens = "paper land ink faint water deep blue wood ochre rust shade pale".split(" ");
const materials = "timber plank stone brick iron earth sand rock".split(" ");
const roles = "cut beyond hidden assumed joint ground level scale plan dimension contour index sounding shore water cover relief frame title key place leader".split(" ");
const common = ["role", "material", "minZoom", "maxZoom", "opacity", "fill"];
const lettering = [...common, "text", "place", "projection", "target", "x", "y", "size", "weight", "italic", "ls", "anchor", "rotate", "onLand"];
const line = [...common, "d", "stroke", "sw", "dash"];

function engraving(rows, at) {
  const choice = (v, loc, options) => expect(options.includes(v), loc, "unknown " + JSON.stringify(v));
  for (const [i, row] of list(rows, at, 1).entries()) {
    const loc = at + "[" + i + "]";
    const type = row?.text !== undefined;
    record(row, loc, type ? lettering : line);
    if (row.role !== undefined) choice(row.role, loc + ".role", roles);
    if (row.material !== undefined) choice(row.material, loc + ".material", materials);
    if (row.fill !== undefined) choice(row.fill, loc + ".fill", pens);
    if (row.opacity !== undefined) number(row.opacity, loc + ".opacity", 0.01, 1);
    const from = number(row.minZoom ?? 1, loc + ".minZoom", 1, 16);
    if (row.maxZoom !== undefined) expect(number(row.maxZoom, loc + ".maxZoom", 1, 16) > from, loc, "empty depth interval");
    if (type) {
      string(row.text, loc + ".text");
      if (row.onLand !== undefined) boolean(row.onLand, loc + ".onLand");
      if (row.place !== undefined) string(row.place, loc + ".place");
      if (row.target !== undefined || row.projection !== undefined) {
        expect(row.place, loc, "a projected point needs a place");
        choice(row.projection, loc + ".projection", ["plan", "section", "detail"]);
        expect(list(row.target, loc + ".target").length === 2, loc, "expected a projected point");
        number(row.target[0], loc + ".target[0]", 0, 1400);
        number(row.target[1], loc + ".target[1]", 0, 960);
      }
      number(row.x, loc + ".x", 0, 1400);
      number(row.y, loc + ".y", 0, 960);
      number(row.size, loc + ".size", 1, 180);
      if (row.weight !== undefined) number(row.weight, loc + ".weight", 100, 900);
      if (row.italic !== undefined) boolean(row.italic, loc + ".italic");
      if (row.ls !== undefined) number(row.ls, loc + ".ls", -2, 40);
      if (row.anchor !== undefined) choice(row.anchor, loc + ".anchor", ["start", "middle", "end"]);
      if (row.rotate !== undefined) number(row.rotate, loc + ".rotate", -360, 360);
    } else {
      expect(/^[Mm][0-9.,+\sMmLlHhVvCcSsQqTtAaZzeE-]+$/.test(string(row.d, loc + ".d")), loc, "expected a drawing path");
      expect(row.stroke || row.fill, loc, "a path needs a stroke or a fill");
      if (row.stroke || row.sw !== undefined || row.dash !== undefined) {
        choice(row.stroke, loc + ".stroke", pens);
        number(row.sw, loc + ".sw", 0.01, 24);
        if (row.dash) for (const d of list(row.dash, loc + ".dash", 1)) number(d, loc + ".dash", 0.01, 80);
      }
    }
  }
  return rows;
}
module.exports = { engraving };
