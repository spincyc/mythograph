// One impression for the reader and the press. Work in plate units, preserving even
// very short strokes. Neither CSS pixels nor the resolution of the press set the depth.
const AtlasEngraving = ((scene) => {
  function palette(c) {
    const ink = c.pen, paper = c.paper, blue = c.water;
    if (c.ink) return { paper, ink, land: paper, faint: "#646464", water: "#f8f8f8", deep: "#dedede",
      blue: "#353535", wood: "#606060", ochre: "#736f6a", rust: ink, shade: "#a9a9a9", pale: "#eeeeee" };
    if (c.dark) return { paper, ink, blue, land: "#203c52", faint: "#98b6c2", water: "#12324c", deep: "#071c30",
      wood: "#abd5bd", ochre: c.trim, rust: "#f7ad8e", shade: "#54778c", pale: "#2b4c63" };
    const relief = c.base === "raster";
    return { paper, ink, blue, land: relief ? "#f4f1dd" : "#fbf1d5", faint: relief ? "#546968" : "#7b6853",
      water: relief ? "#d4e8ea" : "#e3e3cd", deep: relief ? "#93becd" : "#abc8bd",
      wood: c.green, ochre: relief ? "#927340" : "#916535", rust: "#893f28",
      shade: relief ? "#a7ada3" : "#ad956f", pale: relief ? "#e4e9dc" : "#e8dab8" };
  }
  const visible = (row, zoom) => (row.minZoom ?? 1) <= zoom && zoom < (row.maxZoom ?? Infinity);

  function build(c, rows, opts = {}, measuredRelief, image) {
    const p = palette(c), plate = scene.create(c), zoom = opts.zoomRatio ?? 1;
    const show = opts.displayOpts || opts.display || {};
    // The edition decides which marks to omit, even while the bitmap loads.
    const shaded = c.usesRelief && Boolean(measuredRelief);
    let shade = shaded && show.terrain !== false ? image : null;
    plate.rect(0, 0, scene.W, scene.H, { fill: p.paper });
    for (const row of rows) {
      if (!visible(row, zoom)) continue;
      if (shaded && row.role === "relief") continue;
      if (show.terrain === false && (shaded || !row.text) &&
          ["contour", "index", "cover", "relief"].includes(row.role)) continue;
      if (row.text) {
        if (show.labels === false || (show.titles === false && row.role === "title") ||
            (show.settlements === false && row.role === "place")) continue;
        // Stroke the glyphs actually being printed at this depth, including
        // the turns of an oblique name. A hidden label leaves no clearing.
        const lift = measuredRelief && !shaded && show.terrain !== false &&
          ["place", "level", "index", "contour"].includes(row.role) && row.fill !== "blue";
        plate.text(row.text, row.x, row.y, { ...row, fill: p[row.fill || "ink"], layer: "bg",
          ...(lift ? { halo: p.land, haloW: Math.min(2.6, 0.31 * row.size) } : {}) });
      } else {
        if (show.water === false && row.role === "water") continue;
        if (show.ornaments === false && row.role === "frame") continue;
        plate.path(row.d, { ...row, fill: p[row.fill], stroke: p[row.stroke], cap: "round", join: "round" });
        if (shade && row.role === "ground" && row.fill === "land") {
          plate.cmds.push({ op: "hillshade", image: shade });
          shade = null;
        }
      }
    }
    return plate;
  }

  function svg(c, geo, opts, overlays, relief) {
    const drawing = scene.toSVG(build(c, geo.engraving, opts, geo.measuredRelief, relief), c, {}, opts);
    return drawing + (geo.overlays?.length ? overlays.renderSVG(c, geo.overlays, opts) : "");
  }

  function canvas(ac, ctx, c, geo, view, opts, overlays, reliefImg) {
    const plate = build(c, geo.engraving, opts, geo.measuredRelief, reliefImg);
    // SVG collapses ASCII white space in a text node. Canvas measures each
    // space, which displaces a centred caption by half the extra advance.
    for (const cmd of plate.cmds) {
      if (cmd.op === "text") cmd.text = cmd.text.replace(/[ \t\r\n]+/g, " ").replace(/^ | $/g, "");
    }
    ac.drawDiagramScene(ctx, c, plate, opts.displayOpts || opts.display);
    if (geo.overlays?.length) overlays.drawCanvas(ctx, c, geo.overlays, { ...opts, view, ac });
  }
  return { build, svg, canvas, palette, visible };
})(typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene);
if (typeof module !== "undefined") module.exports = AtlasEngraving;
