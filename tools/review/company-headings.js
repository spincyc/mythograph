// A heading carries to the foot of its column unless the plate actually
// prints the limits of the party. Check both uprights, including in ink.
const { prepare } = require("../../atlas/render/genealogy");
const { inside, rect, shared } = require("./geometry");

function hasUpright(drawn, x, top, bottom) {
  for (const mark of drawn) {
    if (mark.kind !== "path" || !mark.line || mark.opacity < 0.35) continue;
    for (const pts of mark.lines) for (let i = 1; i < pts.length; i++) {
      const [a, y] = pts[i - 1], [b, z] = pts[i];
      if (a === x && b === x && Math.min(y, z) === top && Math.max(y, z) === bottom) return true;
    }
  }
  return false;
}

function companyHeadings(g, fault, drawn, geom = prepare(g)) {
  for (const b of geom.bands) {
    const top = b._title.y + 8;
    const bounded = b.bounded && (!drawn || [b.left, b.right].every(x => hasUpright(drawn, x, top, b.bottom)));
    if (b.bounded && !bounded)
      fault("Missing bracket", b.label, "Print both sides of the bracket down to the last name.");
    const limits = [b.left, top, b.right, bounded ? b.bottom : Infinity];
    for (const n of geom.nodes) {
      // A ruled edge must clear the whole name, including its office at depth.
      const box = rect(n._rect);
      const under = bounded ? shared(box, limits).every(d => d > 0) : inside([...n.at, ...n.at], limits);
      if (!under) continue;
      const own = n.faction && n.faction === (b.faction || b.id);
      if (own && (!bounded || inside(box, limits))) continue;
      fault(own ? "Name across a bracket" : "Wrong party heading", `“${n.name}” under “${b.label}”`,
        "Put the whole name inside its party’s bracket or clear of every heading.");
    }
  }
}

module.exports = { companyHeadings };
