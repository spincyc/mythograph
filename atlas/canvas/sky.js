// Module 5/9: Full-parity Star, Galactic & Orbital Chart Canvas2D renderer.
((AC) => {
  const { skyMod, getPath2D, traceCubics, inView, ensurePath2DCache } = AC;

  const getOverlays = () =>
    AC.overlaysMod ||
    (typeof AtlasOverlays !== "undefined"
      ? AtlasOverlays
      : typeof require === "function"
        ? (() => {
            try {
              return require("../render/overlays");
            } catch {
              return null;
            }
          })()
        : null);

  function drawSkyBase(ctx, c, data, geom, view, opts = {}) {
    const [cx, cy] = data.geography.core;
    const { cloud, dark, dust, layers, sky } = c;
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const strokeScale = 1 / Math.pow(zoomRatio, 0.54);
    const starScale = Math.max(0.45, Math.pow(zoomRatio, -0.42));
    const disp = opts.displayOpts || opts.display || null;
    const showTerrain = disp ? disp.terrain !== false : opts.terrainDetail !== false;
    const showNetworks = disp ? disp.networks !== false : opts.showDetails !== false;
    const showGrid = disp ? disp.grid !== false && showNetworks : showNetworks;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = (disp ? disp.ornaments !== false && disp.ornament !== false : true) && !opts.skipOrnaments;
    const activeView = opts.viewBox || view;
    const p2d = ensurePath2DCache(geom, "stars");

    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 1180);
    bg.addColorStop(0, dark ? "#102338" : "#f4f9f9");
    bg.addColorStop(0.55, sky);
    bg.addColorStop(1, dark ? "#040b14" : "#d8e6e8");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1400, 960);

    const hasOrbits = !!(geom.orbits && geom.orbits.length);
    const hasStarBody = !!(geom.bodies && geom.bodies.some((b) => b.kind === "star"));

    if (layers.grid && (showGrid || showNetworks || showBoundaries)) {
      ctx.save();
      if (showGrid) {
        const baseOp = hasOrbits ? (dark ? 0.16 : 0.2) : dark ? 0.22 : 0.26;
        ctx.strokeStyle = dust;
        ctx.lineWidth = (hasOrbits ? 0.45 : 0.5) * strokeScale;
        if (!hasOrbits) {
          // Alternating concentric ring dashes matching AtlasSky (even rings: [1,4] @ 0.6×, odd rings: [2,5] @ 1.0×)
          ctx.setLineDash([1 * strokeScale, 4 * strokeScale]);
          ctx.globalAlpha = baseOp * 0.6;
          for (let i = 0; i < 14; i += 2) {
            ctx.beginPath();
            ctx.arc(cx, cy, 70 * (i + 1), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.setLineDash([2 * strokeScale, 5 * strokeScale]);
          ctx.globalAlpha = baseOp;
          for (let i = 1; i < 14; i += 2) {
            ctx.beginPath();
            ctx.arc(cx, cy, 70 * (i + 1), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.setLineDash([]);
        }
        ctx.globalAlpha = baseOp;
        ctx.beginPath();
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12;
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * 1850, cy + Math.sin(a) * 1850);
        }
        ctx.stroke();
      }

      if (hasOrbits && (showNetworks || showBoundaries)) {
        const orbitMaxZ = Math.max(1.6, zoomRatio);
        for (const o of geom.orbits) {
          if (o.kind === "zone" ? !showBoundaries : !showNetworks) continue;
          if ((o.minZoom ?? 1) > orbitMaxZ) continue;
          const [ox, oy] = o.center;
          ctx.save();
          ctx.translate(ox, oy);
          if (o.angle) ctx.rotate((o.angle * Math.PI) / 180);
          ctx.beginPath();
          ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2);
          if (o.kind === "zone") {
            ctx.strokeStyle = c.trim;
            ctx.lineWidth = 1.05 * strokeScale;
            ctx.setLineDash([7 * strokeScale, 5 * strokeScale]);
            ctx.globalAlpha = dark ? 0.48 : 0.52;
          } else if (o.kind === "moon") {
            ctx.strokeStyle = dust;
            ctx.lineWidth = 0.65 * strokeScale;
            ctx.setLineDash([2.5 * strokeScale, 2.5 * strokeScale]);
            ctx.globalAlpha = dark ? 0.36 : 0.4;
          } else {
            ctx.strokeStyle = dust;
            ctx.lineWidth = 0.85 * strokeScale;
            ctx.setLineDash([]);
            ctx.globalAlpha = dark ? 0.36 : 0.42;
          }
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    const drawDots = (pts, color, r, alpha) => {
      const rr = r * starScale;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = pts[i][0], y = pts[i][1];
        if (!inView(x, y, 4, activeView)) continue;
        ctx.moveTo(x + rr, y);
        ctx.arc(x, y, rr, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    if (layers.scatter && showTerrain) {
      ctx.save();
      drawDots(geom.scatter[0], dust, 0.42, dark ? 0.34 : 0.24);
      drawDots(geom.scatter[1], dust, 0.7, dark ? 0.56 : 0.38);
      drawDots(geom.scatter[2], dark ? "#fff1d0" : dust, 1.05, dark ? 0.78 : 0.5);
      ctx.restore();
    }

    if (geom.belts && geom.belts.length && showTerrain) {
      ctx.save();
      if (layers.clouds) {
        for (const b of geom.belts) {
          const [bx, by] = b.center || data.geography.core;
          const mid = (b.inner + b.outer) * 0.5;
          ctx.save();
          ctx.translate(bx, by);
          if (b.angle) ctx.rotate((b.angle * Math.PI) / 180);
          ctx.beginPath();
          ctx.ellipse(0, 0, mid, mid * (b.aspect ?? 1), 0, 0, Math.PI * 2);
          ctx.strokeStyle = c.ink ? dust : cloud;
          ctx.lineWidth = b.outer - b.inner;
          ctx.globalAlpha = c.ink ? 0.05 : dark ? 0.065 : 0.09;
          ctx.stroke();
          ctx.restore();
        }
      }
      if (layers.scatter && geom.beltDots) {
        if (geom.beltDots[0]?.length) drawDots(geom.beltDots[0], dust, 0.5, c.ink ? 0.42 : dark ? 0.52 : 0.45);
        if (geom.beltDots[1]?.length) drawDots(geom.beltDots[1], c.ink ? c.pen : c.trim, 0.85, c.ink ? 0.55 : dark ? 0.68 : 0.52);
      }
      ctx.restore();
    }

    if (layers.clouds && showTerrain) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let ai = 0; ai < geom.armSplines.length; ai++) {
        const arm = geom.armSplines[ai];
        const ap = p2d?.armP2D?.[ai];
        for (const [w, col, op] of [
          [96, cloud, dark ? 0.055 : 0.085],
          [48, cloud, dark ? 0.08 : 0.11],
          [18, dark ? "#9fd8de" : cloud, dark ? 0.07 : 0.09],
        ]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = w;
          ctx.globalAlpha = op;
          if (ap) ctx.stroke(ap);
          else {
            ctx.beginPath();
            traceCubics(ctx, arm.cubics);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    if (layers.arms && showTerrain) {
      ctx.save();
      drawDots(geom.armStars[0], dust, 0.46, c.ink ? 0.28 : dark ? 0.48 : 0.36);
      drawDots(geom.armStars[1], dark ? "#e8f2ff" : dust, 0.72, c.ink ? 0.38 : dark ? 0.68 : 0.45);
      drawDots(geom.armStars[2], c.ink ? dust : c.core, 0.85, c.ink ? 0.32 : dark ? 0.72 : 0.5);
      drawDots(geom.armStars[3], dark ? "#99d6ff" : c.water, 1.1, c.ink ? 0.42 : dark ? 0.78 : 0.48);
      ctx.restore();
    }

    if (layers.core && !hasStarBody && showTerrain) {
      ctx.save();
      const g1 = ctx.createRadialGradient(cx, cy, 0, cx, cy, 185);
      g1.addColorStop(0, c.core);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = dark ? 0.48 : 0.38;
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(cx, cy, 185, 0, Math.PI * 2);
      ctx.fill();

      drawDots(geom.coreStars, c.ink ? dust : c.core, 0.65, dark ? 0.62 : 0.45);

      const g2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, 52);
      g2.addColorStop(0, dark ? "#fff7df" : "#fff9e8");
      g2.addColorStop(0.4, c.core);
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = dark ? 0.9 : 0.8;
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 0.65;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = 0.92;
      ctx.fillStyle = dark ? "#fff9eb" : c.pen;
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5 * Math.max(0.55, starScale), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Celestial bodies sharing AtlasSky.bodyGeometry & AtlasSky.planetCrescent
    if (geom.bodies && geom.bodies.length) {
      const ink = !!c.ink;
      for (const b of geom.bodies) {
        const bgObj =
          skyMod && typeof skyMod.bodyGeometry === "function"
            ? skyMod.bodyGeometry(c, b)
            : {
                bx: b.at[0],
                by: b.at[1],
                r: b.r,
                fill: ink ? "#ffffff" : b.tint || (b.kind === "star" ? c.core : b.kind === "ice" ? c.water : b.kind === "gas" ? c.trim : dust),
                rim: ink ? c.pen : dark ? "#f6e8c8" : c.pen,
                ring: b.rings || (b.kind === "ringed" ? { rx: b.r * 2.15, ry: b.r * 0.62, angle: -18 } : null),
                bands: [],
                crescent: b.kind === "star" ? null : skyMod?.planetCrescent ? skyMod.planetCrescent(b.at[0], b.at[1], b.r, c) : null,
              };
        const { bx, by, r, fill, rim, ring, bands, crescent } = bgObj;
        if (!inView(bx, by, r * 3.5, activeView)) continue;

        ctx.save();
        if (b.kind === "star") {
          if (!ink) {
            // Smooth multi-stop continuous radial solar corona matching SVG starCorona
            ctx.save();
            const c1 = ctx.createRadialGradient(bx, by, 0, bx, by, r * 3.6);
            c1.addColorStop(0, "#fff9e6");
            c1.addColorStop(0.26, fill);
            c1.addColorStop(0.52, fill);
            c1.addColorStop(1, "rgba(0,0,0,0)");
            ctx.globalAlpha = dark ? 0.24 : 0.26;
            ctx.fillStyle = c1;
            ctx.beginPath();
            ctx.arc(bx, by, r * 3.6, 0, Math.PI * 2);
            ctx.fill();
            const c2 = ctx.createRadialGradient(bx, by, 0, bx, by, r * 2.15);
            c2.addColorStop(0, "#fff9e6");
            c2.addColorStop(0.45, fill);
            c2.addColorStop(1, "rgba(0,0,0,0)");
            ctx.globalAlpha = dark ? 0.56 : 0.52;
            ctx.fillStyle = c2;
            ctx.beginPath();
            ctx.arc(bx, by, r * 2.15, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            ctx.strokeStyle = c.pen;
            ctx.globalAlpha = 0.75;
            for (let i = 0; i < 16; i++) {
              const a = (i * Math.PI) / 8;
              ctx.lineWidth = (i % 2 ? 0.6 : 1.0) * strokeScale;
              ctx.beginPath();
              ctx.moveTo(bx + Math.cos(a) * r * 1.25, by + Math.sin(a) * r * 1.25);
              ctx.lineTo(bx + Math.cos(a) * r * (i % 2 ? 1.8 : 2.2), by + Math.sin(a) * r * (i % 2 ? 1.8 : 2.2));
              ctx.stroke();
            }
          }
          ctx.globalAlpha = 1;
          if (!ink) {
            const disc = ctx.createRadialGradient(bx - r * 0.24, by - r * 0.28, r * 0.08, bx, by, r * 1.05);
            disc.addColorStop(0, "#fffce8");
            disc.addColorStop(0.52, fill);
            disc.addColorStop(1, c.trim);
            ctx.fillStyle = disc;
          } else {
            ctx.fillStyle = "#ffffff";
          }
          ctx.beginPath();
          ctx.arc(bx, by, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = rim;
          ctx.lineWidth = (ink ? 1.4 : 0.75) * strokeScale;
          ctx.globalAlpha = ink ? 1 : 0.65;
          ctx.stroke();
          ctx.globalAlpha = 1;
          if (ink) {
            // Ink star inner dashed solar disk matching AtlasSky bodySVG
            ctx.strokeStyle = c.pen;
            ctx.lineWidth = 0.6 * strokeScale;
            ctx.setLineDash([2 * strokeScale, 2 * strokeScale]);
            ctx.beginPath();
            ctx.arc(bx, by, r * 0.42, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          ctx.restore();
          continue;
        }

        const drawRingHalf = (front) => {
          if (!ring) return;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(((ring.angle || 0) * Math.PI) / 180);
          ctx.beginPath();
          ctx.ellipse(0, 0, ring.rx, ring.ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
          ctx.strokeStyle = ink ? c.pen : dark ? "#ecd59a" : c.trim;
          ctx.lineWidth = Math.max(1.8, r * 0.22) * strokeScale;
          ctx.globalAlpha = ink ? 0.72 : 0.65;
          ctx.stroke();
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = Math.max(0.6, r * 0.06) * strokeScale;
          ctx.globalAlpha = ink ? 0.85 : 0.45;
          ctx.stroke();
          ctx.restore();
        };

        drawRingHalf(false);
        ctx.fillStyle = fill;
        ctx.strokeStyle = rim;
        ctx.lineWidth = (r >= 10 ? 1.1 : 0.8) * strokeScale;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Atmospheric bands (gas & ringed giants)
        if (bands && bands.length) {
          for (let bi = 0; bi < bands.length; bi++) {
            const bd = bands[bi];
            ctx.strokeStyle = bd.stroke;
            ctx.lineWidth = bd.width * strokeScale;
            ctx.globalAlpha = bd.opacity;
            const bp = getPath2D(bd.d);
            if (bp) {
              ctx.stroke(bp);
            } else {
              ctx.beginPath();
              ctx.moveTo(bx - bd.hw, by + bd.dy);
              ctx.quadraticCurveTo(bx, by + bd.dy + r * 0.1, bx + bd.hw, by + bd.dy);
              ctx.stroke();
            }
          }
        }

        // Exact crescent terminator matching AtlasSky.planetCrescent(bx, by, r, c)
        if (crescent) {
          const cp = getPath2D(crescent.d);
          if (cp) {
            ctx.fillStyle = crescent.fill;
            ctx.globalAlpha = crescent.opacity;
            ctx.fill(cp);
          } else {
            ctx.save();
            ctx.beginPath();
            ctx.arc(bx, by, Math.max(0.5, r - 0.3), 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = crescent.fill;
            ctx.globalAlpha = crescent.opacity;
            ctx.beginPath();
            ctx.arc(bx + r * 0.36, by + r * 0.36, r * 0.96, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        if (!ink) {
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = dark ? 0.22 : 0.3;
          ctx.beginPath();
          ctx.arc(bx - r * 0.28, by - r * 0.28, r * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
        drawRingHalf(true);
        ctx.restore();
      }
    }

    // Galactic hyperlanes & frontier corridors (100% parity with AtlasSky galaxy())
    if (showNetworks && geom.laneGeoms?.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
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
        ctx.strokeStyle = isMain ? c.trim : c.water;
        ctx.lineWidth = (isMain ? 1.25 : 0.85) * strokeScale;
        ctx.setLineDash(isMain ? [7 * strokeScale, 4 * strokeScale] : [3 * strokeScale, 4.2 * strokeScale]);
        ctx.globalAlpha = fade * (dark ? 0.78 : 0.62);
        const lp = p2d?.laneP2D?.[li];
        if (lp) ctx.stroke(lp);
        else {
          ctx.beginPath();
          traceCubics(ctx, lane.cubics, false);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Style-adaptive dynamic star-chart overlays
    if (data.geography?.overlays?.length) {
      const ovMod = getOverlays();
      if (ovMod) {
        ovMod.drawCanvas(ctx, c, data.geography.overlays, {
          ...opts,
          view: activeView,
          zoomRatio,
          pxPerWorld: opts.pxPerWorld || 2,
          strokeScale,
          ac: AC,
        });
      }
    }

    // Astronomical frame, 4 gold corner brackets & title plaque
    if (layers.frame && showOrnaments) {
      ctx.save();
      ctx.strokeStyle = c.pen;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(8, 8, 1384, 944);
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 0.55;
      ctx.strokeRect(13, 13, 1374, 934);

      // 4 gold corner brackets shared via AtlasSky.cornerBrackets(c)
      const brackets = skyMod && typeof skyMod.cornerBrackets === "function" ? skyMod.cornerBrackets(c) : [];
      for (let i = 0; i < brackets.length; i++) {
        const b = brackets[i];
        ctx.strokeStyle = b.stroke;
        ctx.lineWidth = b.width;
        ctx.globalAlpha = b.opacity;
        const bp = getPath2D(b.d);
        if (bp) {
          ctx.stroke(bp);
        } else {
          ctx.beginPath();
          ctx.moveTo(b.x, b.y + b.sy * b.len);
          ctx.lineTo(b.x, b.y);
          ctx.lineTo(b.x + b.sx * b.len, b.y);
          ctx.stroke();
        }
      }
      ctx.restore();

      if (data.name) {
        const scaleLabel = data.geography?.scale?.label || "";
        const estNote = data.geography?.allEstimated
          ? /schematic/i.test(scaleLabel)
            ? "POSITIONS ESTIMATED"
            : "SCHEMATIC · POSITIONS ESTIMATED"
          : "";
        const m =
          skyMod && typeof skyMod.plaqueMetrics === "function"
            ? skyMod.plaqueMetrics(data)
            : {
                w: 238,
                h: scaleLabel && estNote ? 90 : estNote ? 80 : scaleLabel ? 76 : 62,
                cx: 119,
                ruleInset: 24,
                titleText: data.name.toUpperCase(),
                subText: (data.title || "").toUpperCase() + (data.author ? " · " + data.author : ""),
                scaleText: scaleLabel,
                note: estNote,
                titleSize: 14.5,
                titleTrack: 2.2,
                subSize: 9.2,
                subTrack: 1.2,
                scaleSize: 8.0,
                scaleTrack: 0.85,
              };
        ctx.save();
        ctx.translate(26, 24);
        ctx.lineJoin = "round";
        const hasLS = "letterSpacing" in ctx;
        // Exact plaque geometry parity with SVG AtlasSky.plaqueMetrics(data)
        const plaqueW = m.w;
        const plaqueCx = m.cx;
        const ruleInset = m.ruleInset;
        const maxTextW = Math.max(40, plaqueW - 24);

        ctx.fillStyle = c.paper;
        ctx.globalAlpha = dark ? 0.84 : 0.9;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") ctx.roundRect(0, 0, plaqueW, m.h, 4);
        else ctx.rect(0, 0, plaqueW, m.h);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = c.pen;
        ctx.font = `700 ${m.titleSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = m.titleTrack + "px";
        ctx.fillText(m.titleText, plaqueCx, 25, maxTextW);
        ctx.strokeStyle = c.trim;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(ruleInset, 34);
        ctx.lineTo(plaqueW - ruleInset, 34);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.font = `700 ${m.subSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = m.subTrack + "px";
        ctx.fillText(m.subText, plaqueCx, 49, maxTextW);
        if (m.scaleText) {
          ctx.fillStyle = dark ? dust : c.trim;
          ctx.globalAlpha = 0.78;
          ctx.font = `700 ${m.scaleSize || 8.0}px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = (m.scaleTrack ?? 0.85) + "px";
          ctx.fillText(m.scaleText, plaqueCx, m.note ? 63 : 64, maxTextW);
          ctx.globalAlpha = 1;
        }
        if (m.note) {
          ctx.fillStyle = c.pen;
          ctx.font = `700 9px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "1px";
          ctx.fillText(m.note, plaqueCx, m.scaleText ? 77 : 67, maxTextW);
        }
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.restore();
      }
    }
  }

  AC.drawSkyBase = drawSkyBase;
})(_AtlasCanvasInternals);
