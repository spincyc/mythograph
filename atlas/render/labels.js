const AtlasLabels = ((base) => {
  const { circle, group, text, use, world } = base;

  function marker(c, x, y, fort) {
    if (c.star)
      return (
        circle(x, y, fort ? 6 : 4, `fill="${c.paper}" stroke="${c.pen}" stroke-width=".85"`) +
        circle(x, y, fort ? 3.7 : 2.35, `fill="${fort ? c.trim : c.pen}"`)
      );
    if (fort && !c.modern) return use("keep", x, y, 0.86);
    return (
      circle(x, y, fort ? 4.8 : 3.5, `stroke="${c.paper}" stroke-width="1.5" fill="${c.pen}"`) +
      (fort ? circle(x, y, 1.7, 'fill="white"') : "")
    );
  }

  function lettering(c, places, box = world, scale = 1) {
    const [left, top, w, h] = box;
    const fits = (x, y, a, b) => x - a >= left && x + a <= left + w && y - b >= top && y + b <= top + h;
    const halo = (width, color = c.paper) =>
      `paint-order="stroke" stroke="${color}" stroke-width="${width}" stroke-opacity="${c.ink ? 0.98 : 0.86}"`;
    let content = "";
    for (const [name, [x, y, angle, size, kind]] of Object.entries(c.layers.titles ? places.titles : {})) {
      const rad = (angle * Math.PI) / 180,
        half = size * name.length * (kind ? 0.3 : 0.46) * scale;
      if (
        !fits(
          x,
          y,
          Math.abs(Math.cos(rad)) * half + size * scale * 0.5,
          Math.abs(Math.sin(rad)) * half + size * scale,
        )
      )
        continue;
      const water = kind === "river" || kind === "sea";
      const fill = water ? c.water : kind === "forest" ? c.green : kind === "range" ? c.trim : c.pen;
      const attrs = `transform="rotate(${angle} ${x} ${y})" fill="${fill}" ${halo((kind ? 2.8 : 3.2) * scale, kind === "sea" ? c.sea : c.paper)}
        letter-spacing="${kind ? size * 0.045 * scale : size * 0.115 * scale}" font-style="${kind ? "italic" : "normal"}"`;
      content += text(kind ? name : name.toUpperCase(), x, y, size * scale * c.font.titleScale, attrs);
    }
    if (!c.layers.markers && !c.layers.names) return content;
    for (const [name, [x, y, dx, dy, fort]] of Object.entries(places.settlements)) {
      if (!fits(x, y, 8 * scale, 13 * scale)) continue;
      const anchor = dx < 0 ? "end" : dx > 0 ? "start" : "middle";
      let mark = c.layers.markers ? marker(c, x, y, fort) : "";
      const half = name.length * (fort ? 3.8 : 3.4);
      let off = dx;
      if (x + (dx - 2 * half) * scale < left) off = 10;
      else if (x + (dx + 2 * half) * scale > left + w) off = -10;
      if (
        c.layers.names &&
        fits(
          x + (off + (off === 0 ? 0 : Math.sign(off) * half)) * scale,
          y + dy * scale,
          half * scale,
          12 * scale,
        )
      )
        mark += text(
          name,
          x + off,
          y + dy,
          (fort ? 14.2 : 12.4) * c.font.placeScale,
          `text-anchor="${off === dx ? anchor : off > 0 ? "start" : "end"}" ${halo(3.1)}`,
        );
      if (mark)
        content += group(`transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})"`, mark);
    }
    return content;
  }

  return lettering;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasLabels;
