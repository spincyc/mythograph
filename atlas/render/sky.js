const AtlasSky = ((base) => {
  const { catmullRomCubics, circle, cubicsToPath, group, path, random, rect, repeat, round, sampleCubics, text, world } =
    base;
  const overlaysMod = typeof module !== "undefined" ? require("./overlays") : null;
  const getOverlays = () => overlaysMod || (typeof AtlasOverlays !== "undefined" ? AtlasOverlays : null);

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

    // Optional heliocentric/orbital geometry (only computed when supplied — leaves spiral galaxies untouched!).
    const orbits = geo.orbits || [];
    const belts = geo.belts || [];
    const bodies = geo.bodies || [];
    // Attach bodies non-enumerably onto laneGeoms so AtlasLabels.layout() can suppress redundant bullseye dots on planets.
    Object.defineProperty(laneGeoms, "_bodies", { value: bodies });
    const beltDots = [[], []]; // [fine dust, larger asteroids]
    if (belts.length) {
      const beltRand = random(4289);
      for (const b of belts) {
        const [bx, by] = b.center || geo.core;
        const midR = (b.inner + b.outer) * 0.5;
        const halfW = (b.outer - b.inner) * 0.5;
        const aspect = b.aspect ?? 1;
        const rot = ((b.angle || 0) * Math.PI) / 180;
        const cosR = Math.cos(rot), sinR = Math.sin(rot);
        const count = Math.round(Math.min(1800, Math.max(180, midR * 1.45 * (b.density ?? 1))));
        for (let i = 0; i < count; i++) {
          const ang = beltRand() * Math.PI * 2;
          const radial = (beltRand() + beltRand() + beltRand() - 1.5) / 1.5; // peaked near belt center
          const r = midR + radial * halfW;
          const lx = Math.cos(ang) * r;
          const ly = Math.sin(ang) * r * aspect;
          const px = round(bx + lx * cosR - ly * sinR);
          const py = round(by + lx * sinR + ly * cosR);
          if (px < 12 || px > 1388 || py < 12 || py > 948) continue;
          if (beltRand() < 0.78) beltDots[0].push([px, py]);
          else beltDots[1].push([px, py]);
        }
      }
    }

    return { armSplines, laneGeoms, scatter, armStars, coreStars, normal, orbits, belts, beltDots, bodies };
  }

  function ellipseTag(cx, cy, rx, ry, angle, attrs) {
    const rot = angle ? ` transform="rotate(${round(angle)} ${round(cx)} ${round(cy)})"` : "";
    return `<ellipse cx="${round(cx)}" cy="${round(cy)}" rx="${round(rx)}" ry="${round(ry)}"${rot} ${attrs}/>`;
  }

  function planetCrescent(bx, by, r, c) {
    const ink = !!c?.ink;
    const dark = !!c?.dark;
    return {
      d: `M${round(bx + r * 0.18)},${round(by - r * 0.98)}A${round(r)},${round(r)} 0 0 1 ${round(bx - r * 0.82)},${round(by + r * 0.57)}A${round(r * 0.85)},${round(r * 0.96)} 0 0 0 ${round(bx + r * 0.18)},${round(by - r * 0.98)}Z`,
      fill: ink ? "#d0d0d0" : "#050d16",
      opacity: ink ? 0.75 : dark ? 0.38 : 0.22,
    };
  }

  function cornerBrackets(c) {
    const out = [];
    for (let i = 0; i < 4; i++) {
      const x = i % 2 ? 1387 : 13;
      const y = i < 2 ? 13 : 947;
      const sx = i % 2 ? -1 : 1;
      const sy = i < 2 ? 1 : -1;
      out.push({
        x,
        y,
        sx,
        sy,
        len: 16,
        d: `M${x} ${y + sy * 16}V${y}H${x + sx * 16}`,
        stroke: c.trim,
        width: 1.4,
        opacity: 0.85,
      });
    }
    return out;
  }

  function bodyGeometry(c, b) {
    const [bx, by] = b.at;
    const r = b.r;
    const ink = !!c.ink;
    const dark = !!c.dark;
    const fill = ink
      ? "#ffffff"
      : b.tint || (b.kind === "star" ? c.core : b.kind === "ice" ? c.water : b.kind === "gas" ? c.trim : c.dust);
    const rim = ink ? c.pen : dark ? "#f6e8c8" : c.pen;
    const ring = b.rings || (b.kind === "ringed" ? { rx: r * 2.15, ry: r * 0.62, angle: -18 } : null);
    const bands =
      b.kind === "gas" || b.kind === "ringed"
        ? [-0.42, 0.05, 0.45].map((f) => {
            const dy = r * f;
            const hw = Math.sqrt(Math.max(0, r * r - dy * dy)) * 0.94;
            return {
              dy,
              hw,
              d: `M${round(bx - hw)},${round(by + dy)}Q${round(bx)},${round(by + dy + r * 0.1)} ${round(bx + hw)},${round(by + dy)}`,
              stroke: ink ? c.pen : c.paper,
              width: round(Math.max(0.7, r * 0.09)),
              opacity: ink ? 0.42 : 0.26,
            };
          })
        : [];
    const crescent = b.kind === "star" ? null : planetCrescent(bx, by, r, c);
    return { bx, by, r, fill, rim, ring, bands, crescent };
  }

  function bodySVG(c, b, idx = 0) {
    const { bx, by, r, fill, rim, ring, bands: bandList, crescent } = bodyGeometry(c, b);
    const ink = !!c.ink;
    const dark = !!c.dark;

    if (b.kind === "star") {
      const rays = ink
        ? repeat(16, (i) =>
            path(
              `M${round(bx)} ${round(by - r * 1.25)}v${round(-r * (i % 2 ? 0.55 : 0.95))}`,
              `transform="rotate(${i * 22.5} ${round(bx)} ${round(by)})" stroke="${c.pen}" stroke-width="${i % 2 ? ".6" : "1.0"}" opacity=".75"`,
            ),
          )
        : "";
      return group(
        "",
        (!ink ? circle(bx, by, r * 3.6, `fill="url(#starCorona${idx})"`) : "") +
          rays +
          circle(bx, by, r, `fill="${ink ? "#fff" : `url(#starDisc${idx})`}" stroke="${rim}" stroke-width="${ink ? 1.4 : 0.75}" stroke-opacity="${ink ? 1 : 0.65}"`) +
          (ink ? circle(bx, by, r * 0.42, `fill="none" stroke="${c.pen}" stroke-width=".6" stroke-dasharray="2 2"`) : ""),
      );
    }

    const ringArc = (front) => {
      if (!ring) return "";
      const { rx, ry, angle } = ring;
      const sweep = front ? 1 : 0;
      const d = `M${round(-rx)},0A${round(rx)},${round(ry)} 0 0 ${sweep} ${round(rx)},0`;
      const stroke = ink ? c.pen : dark ? "#ecd59a" : c.trim;
      return group(
        `transform="translate(${round(bx)} ${round(by)}) rotate(${round(angle || 0)})" fill="none"`,
        path(d, `stroke="${stroke}" stroke-width="${round(Math.max(1.8, r * 0.22))}" opacity="${ink ? 0.72 : 0.65}"`) +
          path(d, `stroke="${c.paper}" stroke-width="${round(Math.max(0.6, r * 0.06))}" opacity="${ink ? 0.85 : 0.45}"`),
      );
    };

    const bands = bandList
      .map((bd) => path(bd.d, `fill="none" stroke="${bd.stroke}" stroke-width="${bd.width}" opacity="${bd.opacity}"`))
      .join("");
    const shadow = path(crescent.d, `fill="${crescent.fill}" opacity="${crescent.opacity}"`);

    return (
      ringArc(false) +
      circle(bx, by, r, `fill="${fill}" stroke="${rim}" stroke-width="${r >= 10 ? 1.1 : 0.8}"`) +
      bands +
      shadow +
      (!ink ? circle(bx - r * 0.28, by - r * 0.28, r * 0.28, `fill="#ffffff" opacity="${dark ? 0.22 : 0.3}"`) : "") +
      ringArc(true)
    );
  }

  function dotPath(points) {
    let d = "";
    for (let i = 0; i < points.length; i++) {
      d += `M${points[i][0]},${points[i][1]}h.01`;
    }
    return d;
  }

  function estimatePlaqueTextWidth(str, size, tracking) {
    if (!str) return 0;
    let em = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if ("MW&QOGD".includes(ch)) em += 0.84;
      else if ("IJ .·'1litrf".includes(ch)) em += 0.34;
      else if (ch >= "A" && ch <= "Z") em += 0.64;
      else em += 0.44;
    }
    return em * size + Math.max(0, str.length - 1) * tracking;
  }

  function plaqueMetrics(data) {
    const titleText = (data?.name || "").toUpperCase();
    const subText = (data?.title || "").toUpperCase() + (data?.author ? " · " + data.author : "");
    const scaleText = data?.geography?.scale?.label || "";
    const note = data?.geography?.allEstimated
      ? /schematic/i.test(scaleText)
        ? "POSITIONS ESTIMATED"
        : "SCHEMATIC · POSITIONS ESTIMATED"
      : "";
    let titleSize = 14.5;
    let titleTrack = 2.2;
    const subSize = 9.2;
    const subTrack = 1.2;
    const scaleSize = 8.0;
    const scaleTrack = 0.85;
    const padX = 36; // 18px balanced padding on each side
    const maxW = 760;
    let titleW = estimatePlaqueTextWidth(titleText, titleSize, titleTrack);
    const subW = estimatePlaqueTextWidth(subText, subSize, subTrack);
    // Mixed-case Cartographer bold serif runs ~1.22x wider per lowercase glyph than condensed heuristic;
    // scale the optional scale-bar line cleanly without disturbing legacy title-only widths (238px).
    const scaleW = scaleText ? estimatePlaqueTextWidth(scaleText, scaleSize, scaleTrack) * 1.24 : 0;
    const noteW = note ? estimatePlaqueTextWidth(note, 9, 1) : 0;
    if (titleW + padX > maxW) {
      const shrink = (maxW - padX) / Math.max(1, titleW);
      titleSize = round(Math.max(10.5, titleSize * shrink));
      titleTrack = round(Math.max(1.0, titleTrack * shrink));
      titleW = estimatePlaqueTextWidth(titleText, titleSize, titleTrack);
    }
    const w = Math.min(maxW, Math.max(238, Math.ceil((Math.max(titleW, subW, scaleW, noteW) + padX) / 2) * 2));
    const h = scaleText && note ? 90 : note ? 80 : scaleText ? 76 : 62;
    const cx = round(w / 2);
    const ruleInset = 24;
    return {
      w,
      h,
      cx,
      ruleInset,
      titleText,
      subText,
      scaleText,
      note,
      titleSize,
      titleTrack,
      subSize,
      subTrack,
      scaleSize,
      scaleTrack,
    };
  }

  function galaxy(c, geo, precomputed, data, opts = {}) {
    const [x, y] = geo.core;
    const { cloud, dark, dust, layers, sky } = c;
    const geom = precomputed || prepare(geo);
    const disp = opts.displayOpts || opts.display || null;
    const showTerrain = disp ? disp.terrain !== false : true;
    const showNetworks = disp ? disp.networks !== false : true;
    const showGrid = disp ? disp.grid !== false && showNetworks : showNetworks;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = (disp ? disp.ornaments !== false && disp.ornament !== false : true) && !opts.skipOrnaments;
    const zoomRatio = opts.zoomRatio ?? 1;
    const ss = zoomRatio > 1.45 ? 1 / Math.pow(zoomRatio, 0.54) : 1;

    let starDefs = "";
    if (!c.ink && geom.bodies && geom.bodies.length) {
      geom.bodies.forEach((b, idx) => {
        if (b.kind !== "star") return;
        const col = b.tint || c.core;
        starDefs +=
          `<radialGradient id="starCorona${idx}">` +
          `<stop offset="0" stop-color="#fff9e6" stop-opacity="${dark ? 0.92 : 0.85}"/>` +
          `<stop offset=".28" stop-color="${col}" stop-opacity="${dark ? 0.58 : 0.55}"/>` +
          `<stop offset=".54" stop-color="${col}" stop-opacity="${dark ? 0.22 : 0.24}"/>` +
          `<stop offset=".78" stop-color="${col}" stop-opacity="${dark ? 0.065 : 0.08}"/>` +
          `<stop offset="1" stop-color="${col}" stop-opacity="0"/>` +
          `</radialGradient>` +
          `<radialGradient id="starDisc${idx}" cx=".38" cy=".36" r=".65">` +
          `<stop offset="0" stop-color="#fffce8"/>` +
          `<stop offset=".52" stop-color="${col}"/>` +
          `<stop offset="1" stop-color="${c.trim}"/>` +
          `</radialGradient>`;
      });
    }

    const defs =
      "<defs>" +
      `<radialGradient id="skyBg" cx="${round(x / 1400)}" cy="${round(y / 960)}" r=".85">` +
      `<stop stop-color="${dark ? "#102338" : "#f4f9f9"}"/>` +
      `<stop offset=".55" stop-color="${sky}"/>` +
      `<stop offset="1" stop-color="${dark ? "#040b14" : "#d8e6e8"}"/>` +
      "</radialGradient>" +
      `<radialGradient id="coreOuter"><stop stop-color="${c.core}" stop-opacity="${dark ? 0.52 : 0.42}"/><stop offset=".45" stop-color="${c.core}" stop-opacity="${dark ? 0.18 : 0.14}"/><stop offset="1" stop-color="${c.core}" stop-opacity="0"/></radialGradient>` +
      `<radialGradient id="coreInner"><stop stop-color="${dark ? "#fff7df" : "#fff9e8"}" stop-opacity="${dark ? 0.92 : 0.85}"/><stop offset=".35" stop-color="${c.core}" stop-opacity="${dark ? 0.65 : 0.55}"/><stop offset="1" stop-color="${c.core}" stop-opacity="0"/></radialGradient>` +
      starDefs +
      "</defs>";

    const hasOrbits = geom.orbits && geom.orbits.length > 0;
    const hasStarBody = geom.bodies && geom.bodies.some((b) => b.kind === "star");

    const grid =
      layers.grid && showGrid
        ? hasOrbits
          ? group(
              `stroke="${dust}" stroke-width=".45" opacity="${dark ? 0.16 : 0.2}" fill="none"`,
              repeat(24, (i) => path(`M${x} ${y}v1850`, `transform="rotate(${i * 15} ${x} ${y})"`)),
            )
          : group(
              `stroke="${dust}" stroke-width=".5" opacity="${dark ? 0.22 : 0.26}" fill="none"`,
              repeat(14, (i) => circle(x, y, 70 * (i + 1), i % 2 ? 'stroke-dasharray="2 5"' : 'stroke-dasharray="1 4" opacity=".6"')) +
                repeat(24, (i) => path(`M${x} ${y}v1650`, `transform="rotate(${i * 15} ${x} ${y})"`)),
            )
        : "";

    const orbitMaxZ = Math.max(1.6, zoomRatio);
    const orbitLayer =
      layers.grid && hasOrbits && (showNetworks || showBoundaries)
        ? group(
            'fill="none"',
            geom.orbits
              .filter((o) => (o.minZoom ?? 1) <= orbitMaxZ && (o.kind === "zone" ? showBoundaries : showNetworks))
              .map((o) => {
                const [ox, oy] = o.center;
                if (o.kind === "zone") {
                  return ellipseTag(ox, oy, o.rx, o.ry, o.angle, `stroke="${c.trim}" stroke-width="1.05" stroke-dasharray="7 5" opacity="${dark ? 0.48 : 0.52}"`);
                }
                if (o.kind === "moon") {
                  return ellipseTag(ox, oy, o.rx, o.ry, o.angle, `stroke="${dust}" stroke-width=".65" stroke-dasharray="2.5 2.5" opacity="${dark ? 0.36 : 0.4}"`);
                }
                return ellipseTag(ox, oy, o.rx, o.ry, o.angle, `stroke="${dust}" stroke-width=".85" opacity="${dark ? 0.36 : 0.42}"`);
              })
              .join(""),
          )
        : "";

    const beltLayer =
      showTerrain && geom.belts && geom.belts.length
        ? group(
            'fill="none" stroke-linecap="round"',
            (layers.clouds
              ? geom.belts
                  .map((b) => {
                    const [bx, by] = b.center || geo.core;
                    const mid = (b.inner + b.outer) * 0.5;
                    const w = b.outer - b.inner;
                    return ellipseTag(
                      bx,
                      by,
                      mid,
                      mid * (b.aspect ?? 1),
                      b.angle,
                      `stroke="${c.ink ? dust : cloud}" stroke-width="${round(w)}" opacity="${c.ink ? 0.05 : dark ? 0.065 : 0.09}"`,
                    );
                  })
                  .join("")
              : "") +
              (layers.scatter && geom.beltDots[0].length
                ? path(dotPath(geom.beltDots[0]), `stroke="${dust}" stroke-width=".95" opacity="${c.ink ? 0.42 : dark ? 0.52 : 0.45}"`)
                : "") +
              (layers.scatter && geom.beltDots[1].length
                ? path(dotPath(geom.beltDots[1]), `stroke="${c.ink ? c.pen : c.trim}" stroke-width="1.65" opacity="${c.ink ? 0.55 : dark ? 0.68 : 0.52}"`)
                : ""),
          )
        : "";

    const scatterLayer =
      layers.scatter && showTerrain
        ? group(
            `fill="none" stroke-linecap="round"`,
            path(dotPath(geom.scatter[0]), `stroke="${dust}" stroke-width=".75" opacity="${dark ? 0.34 : 0.24}"`) +
              path(dotPath(geom.scatter[1]), `stroke="${dust}" stroke-width="1.25" opacity="${dark ? 0.56 : 0.38}"`) +
              path(dotPath(geom.scatter[2]), `stroke="${dark ? "#fff1d0" : dust}" stroke-width="1.9" opacity="${dark ? 0.78 : 0.5}"`),
          )
        : "";

    // Smooth spline-based galactic arm nebula glow
    const cloudLayer =
      layers.clouds && showTerrain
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

    const armLayer =
      layers.arms && showTerrain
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

    const disk =
      layers.core && !hasStarBody && showTerrain
        ? group(
            "",
            circle(x, y, 185, 'fill="url(#coreOuter)"') +
              path(dotPath(geom.coreStars), `fill="none" stroke="${c.ink ? dust : c.core}" stroke-width="1.2" stroke-linecap="round" opacity="${dark ? 0.62 : 0.45}"`) +
              circle(x, y, 52, 'fill="url(#coreInner)"') +
              circle(x, y, 22, `stroke="${c.trim}" fill="none" stroke-width=".65" stroke-dasharray="3 3" opacity=".65"`) +
              circle(x, y, 5.5, `fill="${dark ? "#fff9eb" : c.pen}" opacity=".9"`),
          )
        : "";

    const bodyLayer =
      geom.bodies && geom.bodies.length
        ? group("", geom.bodies.map((b, idx) => bodySVG(c, b, idx)).join(""))
        : "";

    // Galactic hyperlanes & frontier corridors (matches Canvas2D atlas/canvas.js:1317-1341)
    let laneLayer = "";
    if (showNetworks && geom.laneGeoms?.length) {
      let laneBody = "";
      for (let li = 0; li < geom.laneGeoms.length; li++) {
        const lane = geom.laneGeoms[li];
        const minZ = lane.minZoom ?? 1.45;
        const isMain = lane.kind === "hyperlane";
        const fade =
          zoomRatio < minZ
            ? isMain
              ? 0.36
              : 0.24
            : Math.min(0.85, (isMain ? 0.36 : 0.28) + (zoomRatio - minZ) * 0.65);
        const stroke = isMain ? c.trim : c.water;
        const w = round((isMain ? 1.25 : 0.85) * ss);
        const dash = isMain ? `${round(7 * ss)} ${round(4 * ss)}` : `${round(3 * ss)} ${round(4.2 * ss)}`;
        const op = round(fade * (dark ? 0.78 : 0.62));
        laneBody += path(lane.d, `stroke="${stroke}" stroke-width="${w}" stroke-dasharray="${dash}" opacity="${op}"`);
      }
      if (laneBody) laneLayer = group('fill="none" stroke-linecap="round" stroke-linejoin="round"', laneBody);
    }

    // Style-adaptive dynamic star-chart overlays (before astronomical frame & title plaque)
    const ovMod = geo?.overlays?.length ? getOverlays() : null;
    const overlayLayer = ovMod ? ovMod.renderSVG(c, geo.overlays, { ...opts, zoomRatio }) : "";

    // Sleek astronomical frame & title plaque
    const frame =
      layers.frame && showOrnaments
        ? group(
            `fill="none" stroke="${c.pen}"`,
            rect(8, 8, 1384, 944, 'stroke-width="1.4" opacity=".65"') +
              rect(13, 13, 1374, 934, 'stroke-width=".55" opacity=".35"') +
              cornerBrackets(c)
                .map((b) => path(b.d, `stroke="${b.stroke}" stroke-width="${b.width}" opacity="${b.opacity}"`))
                .join(""),
          )
        : "";

    const m = layers.frame && showOrnaments && data && data.name ? plaqueMetrics(data) : null;
    const plaque = m
      ? group(
          `transform="translate(26 24)"`,
          rect(0, 0, m.w, m.h, `rx="4" fill="${c.paper}" fill-opacity="${dark ? 0.84 : 0.9}" stroke="${c.trim}" stroke-width=".85"`) +
            text(m.titleText, m.cx, 25, m.titleSize, `fill="${c.pen}" letter-spacing="${m.titleTrack}"`) +
            path(`M${m.ruleInset} 34H${m.w - m.ruleInset}`, `stroke="${c.trim}" stroke-width=".65" opacity=".7"`) +
            text(m.subText, m.cx, 49, m.subSize, `fill="${c.trim}" letter-spacing="${m.subTrack}"`) +
            (m.scaleText
              ? text(m.scaleText, m.cx, m.note ? 63 : 64, m.scaleSize, `fill="${dark ? c.dust : c.trim}" opacity=".78" letter-spacing="${m.scaleTrack}"`)
              : "") +
            (m.note ? text(m.note, m.cx, m.scaleText ? 77 : 67, 9, `fill="${c.pen}" letter-spacing="1"`) : ""),
        )
      : "";

    return (
      defs +
      rect(...world, 'fill="url(#skyBg)"') +
      grid +
      orbitLayer +
      scatterLayer +
      beltLayer +
      cloudLayer +
      armLayer +
      disk +
      bodyLayer +
      laneLayer +
      overlayLayer +
      frame +
      plaque
    );
  }

  galaxy.prepare = prepare;
  galaxy.plaqueMetrics = plaqueMetrics;
  galaxy.cornerBrackets = cornerBrackets;
  galaxy.planetCrescent = planetCrescent;
  galaxy.bodyGeometry = bodyGeometry;
  return galaxy;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasSky;
