// The plate, the browser and every exported crop use the same 1400 × 960 grid.
const Cartography = (() => {
  const world = [0, 0, 1400, 960];
  const stylesFor = (data) =>
    data.geography.chart === "stars" ? { parchment: "Starlight", relief: "Survey", ink: "Ink" } : styles;
  const styles = { parchment: "Parchment", relief: "Relief", ink: "Ink" };
  const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
  const round = (v) => Math.round(v * 10) / 10;
  const coords = (p) => p.map(round).join(",");
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const path = (d, attrs = "") => `<path d="${d}" ${attrs}/>`;
  const group = (attrs, content) => `<g ${attrs}>${content}</g>`;
  const move = (x, y) => `transform="translate(${round(x)} ${round(y)})"`;
  const use = (id, x = 0, y = 0, s = 1, attrs = "") =>
    `<use href="#${id}" transform="translate(${round(x)} ${round(y)}) scale(${s.toFixed(2)})" ${attrs}/>`;
  const circle = (x, y, r, attrs = "") => `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
  const text = (t, x, y, size, attrs = "") =>
    `<text x="${round(x)}" y="${round(y)}" font-size="${size}" ${attrs}>${esc(t)}</text>`;
  const rect = (x, y, w, h, attrs = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
  function random(seed) {
    return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  }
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
  function palette(style) {
    const ink = style === "ink",
      modern = style === "relief";
    return {
      ink,
      modern,
      pen: ink ? "#151515" : modern ? "#192e32" : "#382817",
      trim: ink ? "#191919" : modern ? "#335b63" : "#805224",
      paper: ink ? "#fff" : modern ? "#f7f7ee" : "#f7e7bc",
      sea: ink ? "#fff" : modern ? "#91c7da" : "#99babb",
      water: ink ? "#333" : modern ? "#175d87" : "#305969",
      green: ink ? "#151515" : modern ? "#184e37" : "#264530",
      face: modern ? "Arial, sans-serif" : "Cartographer, Georgia, serif",
    };
  }
  function compass(c, [cx, cy]) {
    const star = repeat(16, (i) => {
      const n = i % 4 === 0 ? 62 : i % 2 === 0 ? 43 : 28,
        a = i % 2 === 0 ? 7 : 3;
      return group(
        `transform="rotate(${22.5 * i})" stroke-width=".75"`,
        path(`M0,-${n}L${a},-9L0,0L-${a},-9Z`, `fill="${c.paper}"`) +
          path(`M0,-${n}L${a},-9L0,0Z`, `fill="${i % 4 === 0 ? c.pen : c.trim}"`),
      );
    });
    const rose =
      group(
        `stroke="${c.pen}" fill="none"`,
        circle(0, 0, 48, 'stroke-width=".65"') +
          circle(0, 0, 44, `fill="${c.paper}" stroke-width="1.5"`) +
          circle(0, 0, 37, 'stroke-width=".55"') +
          repeat(64, (i) =>
            path(
              `M0,-${i % 4 ? 42 : 44}V-37`,
              `transform="rotate(${(i * 360) / 64})" stroke-width="${i % 4 ? ".55" : "1.2"}"`,
            ),
          ) +
          star +
          circle(0, 0, 9, `fill="${c.paper}"`) +
          circle(0, 0, 5, `fill="${c.trim}"`),
      ) +
      text("N", 0, -66, 18) +
      text("S", 0, 78, 16) +
      text("W", -73, 5, 16) +
      text("E", 73, 5, 16);
    if (c.modern)
      return group(
        move(cx, cy),
        path("M-10,32L0,-29L10,32L0,24Z") + path("M0,-24V22L8,29Z", 'fill="white"') + text("N", 0, -34, 13),
      );
    return group(move(cx, cy), rose);
  }
  function longship(c) {
    const hull = path(
      "M-58 -14Q-57 -28 -64 -26Q-64 -32 -58 -33Q-47 -35 -50 -16Q-40 -2 0 -3Q38 -3 55 -21Q55 -32 61 -25Q61 -22 58 -23Q57 0 34 11L-34 11Q-50 7 -58 -14Z",
      `fill="${c.trim}"`,
    );
    const sail =
      path("M-31 -67Q4 -60 23 -65Q40 -39 27 -18Q5 -9 -34 -17Q-17 -41 -31 -67Z", `fill="${c.paper}"`) +
      path(
        "M-23 -65Q-10 -38 -26 -16L-18 -15Q-3 -33 -15 -64ZM-6 -64Q6 -34 -9 -14H0Q13 -32 2 -64ZM12 -64Q24 -37 9 -14L17 -16Q32 -38 19 -64Z",
        `fill="${c.trim}" stroke="none"`,
      );
    return group(
      `stroke="${c.pen}" fill="none" stroke-width="1.1" stroke-linejoin="round"`,
      path("M-52 -14L0 -72L50 -16M0 -76V0M-35 -68L28 -65M-33 -17L-52 -10M28 -18L46 -10") +
        path("M0 -76Q15 -84 24 -74L34 -73Q24 -68 14 -71L0 -69Z", `fill="${c.trim}"`) +
        sail +
        hull +
        path("M-50 -9Q-43 9 32 6L47 -4", `stroke="${c.paper}" stroke-width=".65"`) +
        repeat(
          11,
          (i) =>
            circle(i * 7 - 35, round(-1 - Math.abs(5 - i) * 0.8), 3.2, `fill="${i % 2 ? c.paper : c.trim}"`) +
            circle(i * 7 - 35, round(-1 - Math.abs(5 - i) * 0.8), 0.6),
        ) +
        path(
          "M-70 14q8 -6 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0M-41 19q8 -5 16 0t16 0t16 0t16 0t16 0M-18 24h31",
          'stroke-width=".75"',
        ),
    );
  }

  function symbols(c) {
    const white = c.ink ? "#fff" : "#f9e9bf",
      shadow = c.ink ? "#dadada" : "#ac8562";
    const mountains = repeat(5, (i) => {
      const top = (i % 3) - 1,
        h = -18 - i * 1.5;
      const ridge = `M-20,1L-14,-4L-10,-10L-8,-10L${top},${h}L5,-15L9,-12L11,-8L18,-2L23,1`;
      return group(
        `id="peak${i}" stroke="${c.pen}" stroke-linejoin="round"`,
        path(ridge, `fill="${white}" stroke-width=".76"`) +
          path(
            `M${top},${h}L5,-15L9,-12L11,-8L18,-2L23,1L8,-1L0,0L2,-5L-2,-7L2,-12Z`,
            `fill="${shadow}" stroke="none"`,
          ) +
          path(
            `M${top},${h}L2,-12L-2,-7L2,-5L0,0M-10,-10L-8,-8L-16,-2M-8,-8L-2,-15L-5,-8L-9,-3M-3,-5L-6,-1`,
            'fill="none" stroke-width=".48"',
          ) +
          path(
            "M2,-15l5,5M3,-12l8,8M2,-10l10,9M1,-9l8,8M1,-7l6,6M3,-3l2,2M9,-10l6,8M13,-5l4,4M-12,-2l4,-4M-8,-1l3,-4",
            'stroke-width=".42"',
          ) +
          path(`M${top},${h + 0.75}L4,-15L5,-12L2,-14L1,-11L-1,-14L-4,-13Z`, 'fill="white" stroke="none"'),
      );
    });
    const trees = repeat(6, (i) => {
      const pine = i % 3 !== 0,
        fill = c.ink ? "#fff" : ["#8a995e", "#628269", "#a2a462", "#7c925c", "#899b6f", "#afaf76"][i];
      return group(
        `id="tree${i}" stroke="${c.ink ? c.pen : "#394731"}" stroke-width=".56" stroke-linejoin="round"`,
        path("M0 1V-3M-2 1L2 1", 'stroke-width=".8"') +
          path(
            pine
              ? "M0 -14L-2.6 -8L-1.5 -8L-4 -4L-2.2 -4L-5 -1Q0 1 5 -1L2.2 -4L4 -4L1.5 -8L2.6 -8Z"
              : "M-3 -1Q-7 -2 -5 -6Q-6 -9 -3 -10Q-1 -14 2 -12Q6 -11 5 -8Q8 -4 5 -3Q4 1 -3 -1Z",
            `fill="${fill}"`,
          ) +
          path(
            pine
              ? "M0 -11L.4 -1M0 -7L1.9 -6M0 -5L3 -3M0 -3L3 -1M-1 -2L-2 -1"
              : "M-3 -4Q0 -1 2 -5M4 -8L1 -6M4 -5L1 -2M4 -4L3 -2M0 0V-3",
            'fill="none" stroke-width=".6"',
          ),
      );
    });
    const keep = group(
      `id="keep" stroke="${c.pen}" stroke-width=".85" fill="${c.paper}"`,
      path("M-4 1V-9L0 -13L4 -9V1ZM-7 -6H7V1H-7Z") +
        path(
          "M-3 -10L0 -15L3 -10ZM-8 -8H-4V1H-8ZM4 -8H8V1H4ZM-9 -8L-6 -12L-3 -8ZM3 -8L6 -12L9 -8ZM-2 1V-2Q0 -5 2 -2V1Z",
          `fill="${c.trim}"`,
        ) +
        path("M0 -10V-7M-6 -6V-4M6 -6V-4", 'stroke-width="1.4"'),
    );
    return (
      mountains +
      trees +
      keep +
      group('id="ship"', longship(c)) +
      path(
        "M-9 0q3 -3 6 0t6 0t6 0M-5 3q2 -2 5 0t5 0",
        `id="wave" fill="none" stroke="${c.water}" stroke-width=".7"`,
      ) +
      path("M-3 0l-2 -3M0 0l-1 -5M2 0l1 -3M-6 1h12", `id="grass" stroke="${c.green}" stroke-width=".6"`)
    );
  }
  function reliefMarks(land, c, mult) {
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
    const rand = random(37);
    return land.forests
      .map((poly) => {
        const edge = rough(poly, rand, 0.26),
          xs = poly.map((p) => p[0]),
          ys = poly.map((p) => p[1]);
        let stand = c.ink
          ? ""
          : path(edge, `fill="${c.modern ? "#3b8358" : "#94a269"}" opacity="${c.modern ? 0.45 : 0.5}"`);
        if (c.modern) return stand;
        for (let y = Math.min(...ys); y < Math.max(...ys); y += 6) {
          for (let x = Math.min(...xs); x < Math.max(...xs); x += 7) {
            const tx = x + rand() * 10,
              ty = y + rand() * 6;
            if (contains(poly, tx, ty) && rand() > 0.08)
              stand += use("tree" + Math.floor(rand() * 6), tx, ty, (0.5 + rand() * 0.57) * mult);
          }
        }
        return stand;
      })
      .join("");
  }
  function terrain(c, land, assets, geo) {
    const [cx, cy] = geo.compass || [300, 600];
    const rand = random(7346),
      coast = land.coast.map((p) => rough(p, rand, 0.29)).join("");
    const rivers = land.rivers.map((p) => rough(p, rand, 0.17, false)).join("");
    const lakes = land.lakes.map((p) => rough(p, rand, 0.22)).join("");
    const defs = `<defs>
      ${symbols(c)}
      ${path(coast, 'id="land"')}
      <clipPath id="clipLand"><use href="#land"/></clipPath>
      <radialGradient id="landTint"><stop stop-color="#ffefc7"/><stop offset=".8" stop-color="#eed9a9"/><stop offset="1" stop-color="#dec08d"/></radialGradient>
      <radialGradient id="ocean" cx=".47" cy=".45" r=".76"><stop stop-color="${c.ink ? "#fff" : c.modern ? "#b8e0e9" : "#ced4bc"}"/><stop offset="1" stop-color="${c.ink ? "#fff" : c.modern ? "#81bace" : "#76a0a4"}"/></radialGradient>
      <radialGradient id="fade"><stop offset=".68" stop-color="#795122" stop-opacity="0"/><stop offset="1" stop-color="#694626" stop-opacity=".28"/></radialGradient>
      <pattern id="paper" width="310" height="310" patternUnits="userSpaceOnUse"><image href="${c.modern || c.ink ? "" : assets.grain}" width="310" height="310"/></pattern>
    </defs>`;
    let sea = rect(...world, 'fill="url(#ocean)"');
    if (!c.modern) {
      sea += group(
        `stroke="${c.water}" stroke-width=".65" opacity="${c.ink ? 0.15 : 0.26}"`,
        repeat(16, (i) => path(`M${cx} ${cy}v1700`, `transform="rotate(${i * 22.5} ${cx} ${cy})"`)),
      );
      sea += group(
        'opacity=".58"',
        repeat(800, () => use("wave", rand() * 1400, rand() * 960, 0.35 + rand() * 0.55)),
      );
    }
    const shore = group(
      'fill="none" stroke-linejoin="round"',
      (c.ink ? [25, 16, 9] : [42, 32, 23, 15, 8])
        .map((w, i) =>
          use(
            "land",
            0,
            0,
            1,
            `stroke="${c.ink ? "#222" : c.modern ? "#eafcfa" : "#fff4d2"}" stroke-width="${w}" opacity="${c.ink ? 0.28 : 0.15}"`,
          ),
        )
        .join("") +
        (c.modern
          ? ""
          : [22, 13, 6]
              .map(
                (w) =>
                  path(coast, `stroke="${c.water}" stroke-width="${w}" opacity=".19"`) +
                  path(
                    coast,
                    `stroke="${c.ink ? "#fff" : "#f3ecd2"}" stroke-width="${w - 1.5}" opacity="${c.ink ? 1 : 0.48}"`,
                  ),
              )
              .join("")),
    );
    const base = c.modern
      ? `<image width="1400" height="960" href="${assets.relief}"/>`
      : rect(...world, `fill="${c.ink ? "#fff" : "url(#landTint)"}"`);
    const meadows = c.modern
      ? ""
      : group(
          'opacity=".53"',
          repeat(2100, () => use("grass", rand() * 1400, rand() * 960, rand() * 0.6 + 0.18)),
        );
    const wash =
      c.ink || c.modern ? "" : path(coast, 'stroke="#b28446" fill="none" stroke-width="14" opacity=".22"');
    const details = group(
      'clip-path="url(#clipLand)"',
      base +
        wash +
        meadows +
        woods(land, c, Math.sqrt(geo.symbolScale || 1)) +
        (c.modern ? "" : reliefMarks(land, c, geo.symbolScale || 1)) +
        path(lakes, `stroke="${c.water}" stroke-width="1" fill="${c.sea}"`) +
        path(rivers, `stroke="${c.paper}" stroke-width="2.8" fill="none" opacity=".72"`) +
        path(rivers, `stroke="${c.water}" stroke-width="${c.modern ? 1.55 : 1.3}" fill="none"`),
    );
    const ships = c.modern ? "" : (geo.ships || []).map((args) => use("ship", ...args)).join("");
    const texture =
      c.ink || c.modern
        ? ""
        : rect(...world, 'fill="url(#paper)" opacity=".86"') + rect(...world, 'fill="url(#fade)"');
    const boundaries = (geo.boundaries || [])
      .map((points) =>
        path(
          "M" + points.map(coords).join("L"),
          `stroke="${c.ink ? "black" : "#653d54"}" stroke-dasharray="5 3" fill="none" stroke-width="1.7"`,
        ),
      )
      .join("");
    return (
      defs +
      sea +
      shore +
      details +
      boundaries +
      use("land", 0, 0, 1, `fill="none" stroke="${c.pen}" stroke-width="${c.modern ? 0.85 : 1.6}"`) +
      texture +
      ships
    );
  }
  function cartouche(c, data) {
    const { compass: rose, cartouche: xy } = data.geography;
    const ink = `stroke="${c.pen}" fill="none"`,
      gold = `stroke="${c.trim}" fill="none"`;
    const frame =
      rect(7, 7, 1386, 946, `stroke-width="2" ${ink}`) + rect(12, 12, 1376, 936, `stroke-width=".8" ${ink}`);
    const corners = repeat(4, (i) =>
      group(
        `transform="translate(${i % 2 ? 1388 : 12} ${i < 2 ? 12 : 948}) scale(${i % 2 ? -1 : 1} ${i < 2 ? 1 : -1})"`,
        path("M0 46Q0 20 24 24Q20 0 46 0M0 24L24 0M0 12L12 0", gold) +
          path("M5 5L16 10L10 16Z", `fill="${c.trim}"`) +
          circle(23, 23, 3),
      ),
    );
    const ornament =
      path("M-131 0H-15L0 -6L15 0H131M-55 0Q-21 0 -18 6Q-13 12 0 0Q13 12 18 6Q21 0 55 0", ink) +
      circle(0, 0, 3) +
      circle(-131, 0, 2) +
      circle(131, 0, 2);
    const name = data.name.replace(/^The /, "");
    const block = xy
      ? group(
          move(...xy),
          text(data.name.startsWith("The ") ? "T H E" : "", 0, -24, 14) +
            text(
              c.modern ? name.toUpperCase() : name,
              0,
              25,
              Math.min(c.modern ? 32 : 49, Math.round((c.modern ? 510 : 710) / name.length)),
            ) +
            group(move(0, 49), ornament) +
            text(data.title.toUpperCase(), 0, 82, 12, 'letter-spacing="2.2"') +
            text(data.author, 0, 105, 16, 'font-style="italic"'),
        )
      : "";
    return (rose ? compass(c, rose) : "") + block + (c.modern ? "" : frame + corners);
  }
  // The chart uses a projected galactic grid. Neither its grid nor its arms
  // supply distances or travel times. All styles share the same system centres.
  function galaxy(c, geo) {
    const [x, y] = geo.core,
      rand = random(4272);
    const bright = c.dark,
      sky = bright ? "#091725" : c.ink ? "#fff" : "#e9f2f2";
    const cloud = bright ? "#77bcbf" : c.ink ? "#ddd" : "#79b0ba",
      dust = bright ? "#cee3ff" : c.ink ? "#333" : "#22536b";
    const stops = (id, color) =>
      `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity=".7"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
    const defs =
      "<defs>" +
      stops("cloud", cloud) +
      stops("core", bright ? "#f3cc86" : c.ink ? "#aaa" : "#ecc478") +
      circle(0, 0, 36, 'id="haze" fill="url(#cloud)"') +
      circle(0, 0, 0.72, `id="dust" fill="${dust}"`) +
      "</defs>";
    const grid = group(
      `stroke="${dust}" stroke-width=".55" opacity=".26" fill="none"`,
      repeat(15, (i) => circle(x, y, 65 * (i + 1), 'stroke-dasharray="1.5 4"')) +
        repeat(24, (i) => path(`M${x} ${y}v1700`, `transform="rotate(${i * 15} ${x} ${y})"`)),
    );
    const scattered = group(
      `opacity="${bright ? 0.7 : 0.4}"`,
      repeat(2200, () => use("dust", rand() * 1400, rand() * 960, 0.12 + rand() ** 3 * 1.08)),
    );
    const normal = () => rand() + rand() + rand() + rand() - 2;
    let shine = "",
      field = "";
    for (const arm of geo.arms) {
      for (let i = 1; i < arm.length; i++) {
        const [a, b] = arm[i - 1],
          [u, v] = arm[i],
          len = Math.hypot(u - a, v - b);
        for (let j = 0; j < len; j += 12) {
          shine += use(
            "haze",
            a + (j / len) * (u - a) + normal() * 11,
            b + (j / len) * (v - b) + normal() * 11,
            0.88 + rand() * 1.35,
          );
        }
        for (let j = 0; j < len; j += 0.72) {
          const spread = 11 + rand() * 47;
          field += use(
            "dust",
            a + (j / len) * (u - a) + normal() * spread,
            b + (j / len) * (v - b) + normal() * spread,
            0.13 + rand() ** 2 * 1.18,
          );
        }
      }
    }
    const disk =
      circle(x, y, 164, 'fill="url(#core)"') +
      circle(x, y, 43, 'fill="url(#core)"') +
      circle(x, y, 17, `stroke="${c.pen}" fill="none" stroke-width=".7"`) +
      circle(x, y, 9, `fill="${sky}"`);
    return (
      defs +
      rect(...world, `fill="${sky}"`) +
      grid +
      scattered +
      group(`opacity="${bright ? 0.11 : 0.13}"`, shine) +
      group(`opacity="${c.ink ? 0.32 : 0.57}"`, field) +
      disk +
      rect(11, 11, 1378, 938, `stroke="${c.pen}" stroke-width=".8" opacity=".65" fill="none"`)
    );
  }
  function lettering(c, places, box = world, scale = 1) {
    const [left, top, w, h] = box;
    const fits = (x, y, a, b) => x - a >= left && x + a <= left + w && y - b >= top && y + b <= top + h;
    const halo = (width, color = c.paper) =>
      `paint-order="stroke" stroke="${color}" stroke-width="${width}" stroke-opacity="${c.ink ? 0.98 : 0.86}"`;
    let content = "";
    for (const [name, [x, y, angle, size, kind]] of Object.entries(places.titles)) {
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
      content += text(
        kind ? name : name.toUpperCase(),
        x,
        y,
        size * scale * (c.modern || c.star ? 0.86 : 1),
        attrs,
      );
    }
    for (const [name, [x, y, dx, dy, fort]] of Object.entries(places.settlements)) {
      if (!fits(x, y, 8 * scale, 13 * scale)) continue;
      const anchor = dx < 0 ? "end" : dx > 0 ? "start" : "middle";
      let mark =
        fort && !c.modern
          ? use("keep", x, y, 0.86)
          : circle(x, y, fort ? 4.8 : 3.5, `stroke="${c.paper}" stroke-width="1.5" fill="${c.pen}"`) +
            (fort ? circle(x, y, 1.7, 'fill="white"') : "");
      if (c.star)
        mark =
          circle(x, y, fort ? 6 : 4, `fill="${c.paper}" stroke="${c.pen}" stroke-width=".85"`) +
          circle(x, y, fort ? 3.7 : 2.35, `fill="${fort ? c.trim : c.pen}"`);
      const half = name.length * (fort ? 3.8 : 3.4);
      let off = dx;
      if (x + (dx - 2 * half) * scale < left) off = 10;
      else if (x + (dx + 2 * half) * scale > left + w) off = -10;
      if (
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
          (fort ? 14.2 : 12.4) * (c.modern || c.star ? 0.84 : 1),
          `text-anchor="${off === dx ? anchor : off > 0 ? "start" : "end"}" ${halo(3.1)}`,
        );
      content += group(`transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})"`, mark);
    }
    return content;
  }
  function plate(data, style) {
    const c = palette(style);
    c.star = data.geography.chart === "stars";
    c.dark = c.star && style === "parchment";
    if (c.dark)
      Object.assign(c, {
        paper: "#0e1e2d",
        sea: "#0e1e2d",
        pen: "#f6e6c4",
        trim: "#e5be78",
        water: "#91ced9",
        green: "#a9d3c9",
        face: "Arial, sans-serif",
      });
    if (c.star) c.face = "Arial, sans-serif";
    const attrs = `font-family="${c.face}" fill="${c.pen}" font-weight="${c.modern ? 600 : 700}" text-anchor="middle" stroke-linejoin="round"`;
    const background = c.star
      ? galaxy(c, data.geography)
      : terrain(c, data.land, { ...data.assets, relief: data.relief }, data.geography);
    const panels = data.geography.panels
      ? group(
          `fill="none" stroke="${c.pen}"`,
          path("M466 0V960M933 0V960M0 480H1400", `stroke="${c.paper}" stroke-width="10"`) +
            path("M466 0V960M933 0V960M0 480H1400", 'stroke-width="1.8"'),
        )
      : "";
    const terrainLayer = group(attrs, background + panels);
    const labelsAt = (box, scale) => group(attrs, lettering(c, data.places, box, scale));
    return {
      ground: terrainLayer + (c.star ? "" : group(attrs, cartouche(c, data))),
      terrainLayer,
      symbols: symbols(c),
      labels: labelsAt(world, 1),
      labelsAt,
      font: data.assets.font,
      c,
    };
  }
  function svg(body, box, font, size = 8400, title = "The Banished Lands") {
    const [, , w, h] = box,
      scale = size / Math.max(w, h);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * scale)}" height="${Math.round(h * scale)}" viewBox="${box.join(" ")}">
      <title>${esc(title)}</title><style>${esc(font)}</style>${body}</svg>`;
  }

  return { world, styles, stylesFor, plate, svg, esc, group, text, circle, rect, path, round, coords };
})();
if (typeof module !== "undefined") module.exports = Cartography;
