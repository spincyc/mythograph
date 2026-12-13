// The plate, the browser and every exported crop use the same 1400 × 960 grid.
const Cartography = ((base, labels, ornament, sky, symbols, terrain) => {
  const { world, group, path } = base;

  function stylesFor(data) {
    return Object.fromEntries(Object.entries(data.styles).map(([id, style]) => [id, style.label]));
  }

  function separators(c, panels) {
    if (!panels) return "";
    const lines =
      (panels.x || []).map((x) => `M${x} 0V${world[3]}`).join("") +
      (panels.y || []).map((y) => `M0 ${y}H${world[2]}`).join("");
    return group(
      `fill="none" stroke="${c.pen}"`,
      path(lines, `stroke="${c.paper}" stroke-width="10"`) + path(lines, 'stroke-width="1.8"'),
    );
  }

  function plate(data, id) {
    if (!Object.hasOwn(data.styles, id)) throw Error(`Unknown style ${id}`);
    const c = data.styles[id];
    const attrs = `font-family="${c.font.face}" fill="${c.pen}" font-weight="${c.font.weight}" text-anchor="middle" stroke-linejoin="round"`;
    const marks = c.star ? "" : symbols(c);
    const background = c.star ? sky(c, data.geography) : terrain(c, data, marks);
    const terrainLayer = group(attrs, background + separators(c, data.geography.panels));
    const labelsAt = (box, scale) => group(attrs, labels(c, data.places, box, scale));
    return {
      ground: terrainLayer + (c.star ? "" : group(attrs, ornament(c, data))),
      terrainLayer,
      symbols: marks,
      labels: labelsAt(world, 1),
      labelsAt,
      font: data.assets.font,
      c,
    };
  }

  return { ...base, stylesFor, plate };
})(
  typeof module !== "undefined" ? require("./render/base") : AtlasBase,
  typeof module !== "undefined" ? require("./render/labels") : AtlasLabels,
  typeof module !== "undefined" ? require("./render/ornament") : AtlasOrnament,
  typeof module !== "undefined" ? require("./render/sky") : AtlasSky,
  typeof module !== "undefined" ? require("./render/symbols") : AtlasSymbols,
  typeof module !== "undefined" ? require("./render/terrain") : AtlasTerrain,
);
if (typeof module !== "undefined") module.exports = Cartography;
