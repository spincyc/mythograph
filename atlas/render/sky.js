const AtlasSky = ((base) => {
  const { catmullRomCubics, circle, cubicsToPath, group, path, random, rect, repeat, round, sampleCubics, text, world } =
    base;

  // Deterministic starfield & spline-smoothed galactic arms shared by SVG and Canvas2D.
  function prepare(geo) {
    const rand = random(4272);
    const normal = () => rand() + rand() + rand() + rand() - 2;
    const armSplines = (geo.arms || []).map((arm) => {
      const cubics = catmullRomCubics(arm, false, 0.5);
      const samples = sampleCubics(cubics, 6);
      return { cubics, d: cubicsToPath(cubics, false), samples };
    });

    // Independent RNG stream for scattered background stars so hiding scatter preserves arm stars.
    const scatterRand = random(4273);
    const scatter = [[], [], []]; // [faint, mid, bright]
    for (let i = 0; i < 1600; i++) {
      const x = round(scatterRand() * 1384 + 8);
      const y = round(scatterRand() * 944 + 8);
      const r = scatterRand();
      if (r < 0.72) scatter[0].push([x, y]);
      else if (r < 0.94) scatter[1].push([x, y]);
      else scatter[2].push([x, y]);
    }

    // Spectral arm stars along spline samples: [faintBlue, warmWhite, gold, brightBlue]
    const armRand = random(4279);
    const armNorm = () => armRand() + armRand() + armRand() + armRand() - 2;
    const armStars = [[], [], [], []];
    for (const arm of armSplines) {
      for (let i = 0; i < arm.samples.length; i++) {
        const pt = arm.samples[i];
        for (let k = 0; k < 5; k++) {
          const spread = 9 + armRand() * 42;
          const sx = round(pt.x + armNorm() * spread);
          const sy = round(pt.y + armNorm() * spread);
          if (sx < 12 || sx > 1388 || sy < 12 || sy > 948) continue;
          const tier = armRand();
          if (tier < 0.58) armStars[0].push([sx, sy]);
          else if (tier < 0.82) armStars[1].push([sx, sy]);
          else if (tier < 0.94) armStars[2].push([sx, sy]);
          else armStars[3].push([sx, sy]);
        }
      }
    }

    // Core cluster star mist
    const [cx, cy] = geo.core;
    const coreStars = [];
    for (let i = 0; i < 240; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = 14 + Math.pow(rand(), 1.6) * 150;
      coreStars.push([round(cx + Math.cos(angle) * dist), round(cy + Math.sin(angle) * dist)]);
    }

    // Smooth cubic-spline galactic trade hyperlanes revealed progressively on zoom.
    const laneGeoms = (geo.lanes || []).map((l) => {
      const cubics = catmullRomCubics(l.points, false, 0.5);
      const samples = sampleCubics(cubics, 10);
      const mid = samples.length ? samples[Math.floor(samples.length / 2)] : null;
      let angle = mid ? (Math.atan2(mid.ty, mid.tx) * 180) / Math.PI : 0;
      if (angle > 90) angle -= 180;
      else if (angle < -90) angle += 180;
      return {
        name: l.name || "",
        kind: l.kind || "hyperlane",
        minZoom: l.minZoom ?? 1.45,
        cubics,
        d: cubicsToPath(cubics, false),
        midPt: mid ? [mid.x, mid.y] : null,
        angle,
      };
    });

    return { armSplines, laneGeoms, scatter, armStars, coreStars, normal };
  }

  function dotPath(points) {
    let d = "";
    for (let i = 0; i < points.length; i++) {
      d += `M${points[i][0]},${points[i][1]}h.01`;
    }
    return d;
  }

  function galaxy(c, geo, precomputed, data) {
    const [x, y] = geo.core;
    const { cloud, dark, dust, layers, sky } = c;
    const geom = precomputed || prepare(geo);

    const defs =
      "<defs>" +
      `<radialGradient id="skyBg" cx="${round(x / 1400)}" cy="${round(y / 960)}" r=".85">` +
      `<stop stop-color="${dark ? "#102338" : "#f4f9f9"}"/>` +
      `<stop offset=".55" stop-color="${sky}"/>` +
      `<stop offset="1" stop-color="${dark ? "#040b14" : "#d8e6e8"}"/>` +
      "</radialGradient>" +
      `<radialGradient id="coreOuter"><stop stop-color="${c.core}" stop-opacity="${dark ? 0.52 : 0.42}"/><stop offset=".45" stop-color="${c.core}" stop-opacity="${dark ? 0.18 : 0.14}"/><stop offset="1" stop-color="${c.core}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="coreInner"><stop stop-color="${dark ? "#fff7df" : "#fff9e8"}" stop-opacity="${dark ? 0.92 : 0.85}"/><stop offset=".35" stop-color="${c.core}" stop-opacity="${dark ? 0.65 : 0.55}"/><stop offset="1" stop-color="${c.core}" stop-opacity="0"/></radialGradient>` +
      "</defs>";

    const grid = group(
      `stroke="${dust}" stroke-width=".5" opacity="${dark ? 0.22 : 0.26}" fill="none"`,
      repeat(14, (i) => circle(x, y, 70 * (i + 1), i % 2 ? 'stroke-dasharray="2 5"' : 'stroke-dasharray="1 4" opacity=".6"')) +
        repeat(24, (i) => path(`M${x} ${y}v1650`, `transform="rotate(${i * 15} ${x} ${y})"`)),
    );

    const scatterLayer = layers.scatter
      ? group(
          `fill="none" stroke-linecap="round"`,
          path(dotPath(geom.scatter[0]), `stroke="${dust}" stroke-width=".75" opacity="${dark ? 0.34 : 0.24}"`) +
            path(dotPath(geom.scatter[1]), `stroke="${dust}" stroke-width="1.25" opacity="${dark ? 0.56 : 0.38}"`) +
            path(dotPath(geom.scatter[2]), `stroke="${dark ? "#fff1d0" : dust}" stroke-width="1.9" opacity="${dark ? 0.78 : 0.5}"`),
        )
      : "";

    // Smooth spline-based galactic arm nebula glow (no blocky circle stamping!).
    const cloudLayer = layers.clouds
      ? group(
          `fill="none" stroke-linecap="round" stroke-linejoin="round"`,
          geom.armSplines
            .map(
              (a) =>
                path(a.d, `stroke="${cloud}" stroke-width="96" opacity="${dark ? 0.055 : 0.085}"`) +
                path(a.d, `stroke="${cloud}" stroke-width="48" opacity="${dark ? 0.08 : 0.11}"`) +
                path(a.d, `stroke="${dark ? "#9fd8de" : cloud}" stroke-width="18" opacity="${dark ? 0.07 : 0.09}"`),
            )
            .join(""),
        )
      : "";

    const armLayer = layers.arms
      ? group(
          `fill="none" stroke-linecap="round"`,
          [
            [geom.armStars[0], dust, ".85", c.ink ? 0.28 : dark ? 0.48 : 0.36],
            [geom.armStars[1], dark ? "#e8f2ff" : dust, "1.3", c.ink ? 0.38 : dark ? 0.68 : 0.45],
            [geom.armStars[2], c.ink ? dust : c.core, "1.55", c.ink ? 0.32 : dark ? 0.72 : 0.5],
            [geom.armStars[3], dark ? "#99d6ff" : c.water, "2.0", c.ink ? 0.42 : dark ? 0.78 : 0.48],
          ]
            .filter(([pts]) => pts.length)
            .map(([pts, col, w, op]) => path(dotPath(pts), `stroke="${col}" stroke-width="${w}" opacity="${op}"`))
            .join(""),
        )
      : "";

    const disk = layers.core
      ? group(
          "",
          circle(x, y, 185, 'fill="url(#coreOuter)"') +
            path(dotPath(geom.coreStars), `fill="none" stroke="${c.ink ? dust : c.core}" stroke-width="1.2" stroke-linecap="round" opacity="${dark ? 0.62 : 0.45}"`) +
            circle(x, y, 52, 'fill="url(#coreInner)"') +
            circle(x, y, 22, `stroke="${c.trim}" fill="none" stroke-width=".65" stroke-dasharray="3 3" opacity=".65"`) +
            circle(x, y, 5.5, `fill="${dark ? "#fff9eb" : c.pen}" opacity=".9"`),
        )
      : "";

    // Sleek astronomical frame & title plaque (so star charts have a refined cartographic identity!).
    const frame = layers.frame
      ? group(
          `fill="none" stroke="${c.pen}"`,
          rect(8, 8, 1384, 944, 'stroke-width="1.4" opacity=".65"') +
            rect(13, 13, 1374, 934, 'stroke-width=".55" opacity=".35"') +
            repeat(4, (i) => {
              const tx = i % 2 ? 1387 : 13, ty = i < 2 ? 13 : 947;
              const sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1;
              return path(`M${tx} ${ty + sy * 16}V${ty}H${tx + sx * 16}`, `stroke="${c.trim}" stroke-width="1.4" opacity=".85"`);
            }),
        )
      : "";

    const plaque =
      layers.frame && data && data.name
        ? group(
            `transform="translate(26 24)"`,
            rect(0, 0, 238, 62, `rx="4" fill="${c.paper}" fill-opacity="${dark ? 0.84 : 0.9}" stroke="${c.trim}" stroke-width=".85"`) +
              text(data.name.toUpperCase(), 119, 25, 14.5, `fill="${c.pen}" letter-spacing="2.2"`) +
              path("M24 34H214", `stroke="${c.trim}" stroke-width=".65" opacity=".7"`) +
              text((data.title || "").toUpperCase() + (data.author ? " · " + data.author : ""), 119, 49, 9.2, `fill="${c.trim}" letter-spacing="1.2"`),
          )
        : "";

    return defs + rect(...world, 'fill="url(#skyBg)"') + (layers.grid ? grid : "") + scatterLayer + cloudLayer + armLayer + disk + frame + plaque;
  }

  galaxy.prepare = prepare;
  return galaxy;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasSky;
