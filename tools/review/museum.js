// The cut, the plan and the material key are part of the drawing. A declaration
// in the view alone cannot substitute for ink on the paper.
const { visible } = require("../../atlas/render/engraving");
const { strokes, extent } = require("./geometry");
const { prepare } = require("../../atlas/render/timeline-layout");
const { companyHeadings } = require("./company-headings");

function repeatOutlines(rows) {
  const groups = new Map();
  for (const { role, d } of rows) {
    // Timbers, treads and station rulings are measured repetitions. Check
    // instead for an outline stamped across the natural surface at one size.
    if (!d || !["ground", "cover", "shore", "relief"].includes(role)) continue;
    for (const pts of strokes(d)) {
      if (pts.length < 6) continue;
      const [x, y, r, b] = extent(pts);
      if ((r - x) * (b - y) < 80) continue;
      const key = pts.map(([u, v]) => Math.round(u - x) + "," + Math.round(v - y)).join(" ");
      const group = groups.get(key) || { n: 0, x, y };
      group.n++;
      groups.set(key, group);
    }
  }
  return [...groups.values()].filter((g) => g.n >= 5);
}

function museum({ world, g, facts, add, spot, plate, drawn }) {
  if (g.standard !== 4) return;
  const sheet = world.sheet || facts?.sheets?.[world.id], plan = sheet?.plate;
  const fault = (what, why, fix) => add("must", what, why, fix);
  if (sheet && !plan) fault("Plate without a plan", "The view does not name a base, layers, depth and paper.", "Plan the plate first.");
  const layers = g.overlays || [];
  for (const layer of layers) if (layer.defaultOn)
    fault("Layer over the resting base", layer.label, "Leave the base clear at rest.");
  for (const l of plan?.layers || []) if (!layers.some((v) => v.id === l.id))
    fault("Missing layer", l.label, "Draw this layer or return the view for a new choice.");
  for (const s of plan?.sets || []) if (!g.sets?.some((v) => v.id === s.id && v.layer_ids.join() === s.layer_ids.join()))
    fault("Missing layer set", s.label, "Give the reader the planned combination of layers.");
  if (g.clouds?.length || g.structures?.some((v) => v.kind === "glow"))
    fault("Scenery over the drawing", "A cloud or a glow obscures the ground.", "Use the paper and shade the surfaces themselves.");
  if (g.chart === "genealogy" && (sheet?.recommended_form?.endsWith("relations") || g.nodes?.some(n => n.faction)))
    companyHeadings(g, fault, drawn, plate?.geom);
  function checkDepth(rows, prefix = "") {
    const small = rows.find(r => r.text && r.minZoom > 1 && r.minZoom * r.size < 10.95);
    if (small) fault("Small type at depth", prefix + small.text + " at " + spot(small.x, small.y), "Enlarge it or defer it to a closer view.");
    for (const depth of plan?.depth?.slice(1) || []) if (!rows.some(r => r.minZoom === depth.from))
      fault("Empty depth", prefix + depth.shows, "Add the planned marks at zoom " + depth.from + ".");
  }
  if (g.chart === "timeline") {
    for (const projection of g.dynamic?.projections || ["story"]) {
      const rows = prepare(g, { projection }).engraving || [];
      checkDepth(rows, projection + " · ");
    }
  }
  if (g.chart !== "land" && g.chart !== "elevation") return;
  const rows = g.engraving || [], rest = rows.filter((r) => visible(r, 1));
  const weights = new Set(rest.filter((r) => r.stroke).map((r) => r.sw.toFixed(2)));
  if (weights.size < 4)
    fault("Line weights", "Only " + weights.size + " widths at rest.", "Give the parts of the drawing at least four distinct weights.");
  checkDepth(rows);
  const has = (role) => rest.some((r) => r.d && r.role === role);
  if (!g.scale?.width || !has("scale") || !rest.some((r) => r.role === "scale" && r.text))
    fault("No graduated scale", "There is no measured scale in the drawing.", "Draw the scale from the projection and label it.");
  if (g.chart === "elevation") {
    const key = sheet?.wording?.captions?.[sheet.axes?.says];
    if (!has("plan") || !rest.some((r) => key ? r.text === key : /A[–—-]A[′’']/.test(r.text)))
      fault("Unregistered cut", "The key plan or its direction is missing.", "Show the line of cut and the direction of sight.");
    const pens = ["cut", "beyond", "hidden", "assumed"].map((role) => rest.find((r) => r.role === role && r.stroke));
    if (pens.some((r) => !r) || new Set(pens.map((r) => [r.sw, r.dash].join("/"))).size < 4)
      fault("Indistinct section", "The cut, objects beyond, hidden edges and assumptions need separate lines.", "Use four line conventions.");
    if (!has("level") || !has("dimension") || !rest.some((r) => r.role === "cut" && r.fill && r.material))
      fault("Unmeasured section", "Missing level, dimension or cut material.", "Project the base table and hatch cut faces by material.");
  }
  for (const { n, x, y } of repeatOutlines(rest).slice(0, 3))
    fault("One stamp repeated", n + " equal outlines from " + spot(x, y), "Draw cover and topography from the ground.");

}

module.exports = { museum };
