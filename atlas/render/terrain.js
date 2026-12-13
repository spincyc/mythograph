const AtlasTerrain = ((base) => {
  const { coords, group, path, random, rect, repeat, use, world } = base;

  function contains(points, x, y) {
    let inside = false,
      [a, b] = points.at(-1);
    for (const [c, d] of points) {
      if (d > y != b > y && x < ((a - c) * (y - d)) / (b - d) + c) inside = !inside;
      a = c;
      b = d;
    }
    return inside;
  }
  // Recursively subdivide each survey line. Locations and original vertices stay fixed.
  function rough(points, rand, jag, closed = true) {
    function segment([x, y], [u, v]) {
      const dx = u - x,
        dy = v - y;
      if (dx * dx + dy * dy < 4) return "L" + coords([u, v]);
      const off = (rand() - 0.5) * jag,
        mid = [(x + u) / 2 - dy * off, (y + v) / 2 + dx * off];
      return segment([x, y], mid) + segment(mid, [u, v]);
    }
    let s = "M" + coords(points[0]);
    for (let i = 1; i < points.length; i++) s += segment(points[i - 1], points[i]);
    return s + (closed ? segment(points.at(-1), points[0]) + "Z" : "");
  }
  function reliefMarks(land, mult) {
    const rand = random(70),
      items = [];
    for (const ridge of land.ridges) {
      for (let i = 1; i < ridge.length; i++) {
        const [a, b] = ridge[i - 1],
          dx = ridge[i][0] - a,
          dy = ridge[i][1] - b;
        const count = Math.ceil(Math.hypot(dx, dy) / 10);
        for (let j = 0; j < count; j++) {
          const x = a + (dx * j) / count,
            y = b + (dy * j) / count;
          for (const row of [-1, 0, 1]) {
            const scale = (0.7 + 0.54 * rand()) * (row === 0 ? 1 : 0.53) * mult;
            items.push([x + (rand() * 12 - 6) * mult, y + (rand() * 10 + row * 12) * mult, scale]);
          }
        }
      }
    }
    return items
      .sort((a, b) => a[1] - b[1])
      .map(([x, y, s]) => use("peak" + Math.floor(rand() * 5), x, y, s))
      .join("");
  }
  function woods(land, c, mult) {
    // Preserve each survey's forest edges. The modern survey has no interleaved tree draws.
    const edges = random(37);
    const rand = c.modern ? random(38) : edges;
    return land.forests
      .map((poly) => {
        const edge = rough(poly, edges, 0.26),
          xs = poly.map((p) => p[0]),
          ys = poly.map((p) => p[1]);
        let stand = c.layers.forest
          ? path(edge, `fill="${c.forest}" opacity="${c.modern ? 0.45 : 0.5}"`)
          : "";
        if (c.modern && !c.layers.trees) return stand;
        for (let y = Math.min(...ys); y < Math.max(...ys); y += 6) {
          for (let x = Math.min(...xs); x < Math.max(...xs); x += 7) {
            const tx = x + rand() * 10,
              ty = y + rand() * 6;
            if (contains(poly, tx, ty) && rand() > 0.08) {
              const type = Math.floor(rand() * 6),
                size = (0.5 + rand() * 0.57) * mult;
              if (c.layers.trees) stand += use("tree" + type, tx, ty, size);
            }
          }
        }
        return stand;
      })
      .join("");
  }
  function definitions(c, assets, symbols, coast) {
    return `<defs>
      ${symbols}
      ${path(coast, 'id="land"')}
      <clipPath id="clipLand"><use href="#land"/></clipPath>
      <radialGradient id="landTint"><stop stop-color="${c.landCenter}"/><stop offset=".8" stop-color="${c.landMiddle}"/><stop offset="1" stop-color="${c.landEdge}"/></radialGradient>
      <radialGradient id="ocean" cx=".47" cy=".45" r=".76"><stop stop-color="${c.oceanCenter}"/><stop offset="1" stop-color="${c.oceanEdge}"/></radialGradient>
      <radialGradient id="fade"><stop offset=".68" stop-color="#795122" stop-opacity="0"/><stop offset="1" stop-color="#694626" stop-opacity=".28"/></radialGradient>
      <pattern id="paper" width="310" height="310" patternUnits="userSpaceOnUse"><image href="${c.layers.texture ? assets.grain : ""}" width="310" height="310"/></pattern>
    </defs>`;
  }

  function ocean(c, geo, rand) {
    const [cx, cy] = geo.compass || [300, 600];
    let sea = rect(...world, 'fill="url(#ocean)"');
    if (c.layers.rays)
      sea += group(
        `stroke="${c.water}" stroke-width=".65" opacity="${c.ink ? 0.15 : 0.26}"`,
        repeat(16, (i) => path(`M${cx} ${cy}v1700`, `transform="rotate(${i * 22.5} ${cx} ${cy})"`)),
      );
    // Grass follows waves in the original survey stream, regardless of visibility.
    if (c.layers.waves || c.layers.grass) {
      const waves = repeat(800, () => use("wave", rand() * 1400, rand() * 960, 0.35 + rand() * 0.55));
      if (c.layers.waves) sea += group('opacity=".58"', waves);
    }
    return sea;
  }

  function shoreline(c, coast) {
    const widths = c.ink ? [25, 16, 9] : [42, 32, 23, 15, 8];
    const halo = c.layers.shore
      ? widths
          .map((w) =>
            use("land", 0, 0, 1, `stroke="${c.shore}" stroke-width="${w}" opacity="${c.ink ? 0.28 : 0.15}"`),
          )
          .join("")
      : "";
    const contours = c.layers.contours
      ? [22, 13, 6]
          .map(
            (w) =>
              path(coast, `stroke="${c.water}" stroke-width="${w}" opacity=".19"`) +
              path(coast, `stroke="${c.foam}" stroke-width="${w - 1.5}" opacity="${c.ink ? 1 : 0.48}"`),
          )
          .join("")
      : "";
    return group('fill="none" stroke-linejoin="round"', halo + contours);
  }

  function mainland(c, data, rand, coast, rivers, lakes) {
    const { land, geography: geo, relief } = data;
    const { layers } = c;
    let body =
      c.usesRelief && relief
        ? `<image width="1400" height="960" href="${relief}"/>`
        : rect(...world, `fill="${c.base === "tint" ? "url(#landTint)" : c.paper}"`);
    if (layers.wash) body += path(coast, `stroke="${c.wash}" fill="none" stroke-width="14" opacity=".22"`);
    if (layers.grass)
      body += group(
        'opacity=".53"',
        repeat(2100, () => use("grass", rand() * 1400, rand() * 960, rand() * 0.6 + 0.18)),
      );
    const scale = geo.symbolScale || 1;
    if (layers.forest || layers.trees) body += woods(land, c, Math.sqrt(scale));
    if (layers.peaks) body += reliefMarks(land, scale);
    if (layers.lakes) body += path(lakes, `stroke="${c.water}" stroke-width="1" fill="${c.sea}"`);
    if (layers.rivers)
      body +=
        path(rivers, `stroke="${c.paper}" stroke-width="2.8" fill="none" opacity=".72"`) +
        path(rivers, `stroke="${c.water}" stroke-width="${c.weights.river}" fill="none"`);
    return group('clip-path="url(#clipLand)"', body);
  }

  function terrain(c, data, symbols) {
    const { land, geography: geo, assets } = data;
    const { layers, weights } = c;
    const rand = random(7346);
    // Maps of the interior have no coastal survey. Clip just beyond the
    // frame so inland features remain visible without a spurious shoreline.
    const coast = land.coast.length
      ? land.coast.map((p) => rough(p, rand, 0.29)).join("")
      : "M-100,-100H1500V1060H-100Z";
    const rivers = land.rivers.map((p) => rough(p, rand, 0.17, false)).join("");
    const lakes = land.lakes.map((p) => rough(p, rand, 0.22)).join("");

    let body = definitions(c, assets, symbols, coast) + ocean(c, geo, rand) + shoreline(c, coast);
    body += mainland(c, data, rand, coast, rivers, lakes);
    if (layers.boundaries)
      for (const points of geo.boundaries || [])
        body += path(
          "M" + points.map(coords).join("L"),
          `stroke="${c.boundary}" stroke-dasharray="5 3" fill="none" stroke-width="${weights.boundary}"`,
        );
    if (layers.coast)
      body += use("land", 0, 0, 1, `fill="none" stroke="${c.pen}" stroke-width="${weights.coast}"`);
    if (layers.texture)
      body += rect(...world, 'fill="url(#paper)" opacity=".86"') + rect(...world, 'fill="url(#fade)"');
    if (layers.ships) for (const args of geo.ships || []) body += use("ship", ...args);
    return body;
  }

  return terrain;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasTerrain;
