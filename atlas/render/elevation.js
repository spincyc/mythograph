const AtlasElevation = ((base) => {
  const { circle, esc, group, move, path, pointsToPath, polyBox, rect, repeat, round, text, world } = base;

  function prepare(geo) {
    const structures = (geo.structures || []).map((s) => ({
      ...s,
      d: pointsToPath(s.points, true),
      box: polyBox(s.points),
    }));
    const lineGeoms = (geo.lines || []).map((l) => {
      const pts = l.points;
      const d = pointsToPath(pts, false);
      const midIdx = Math.floor(pts.length / 2);
      const a = pts[Math.max(0, midIdx - 1)], b = pts[Math.min(pts.length - 1, midIdx)];
      const midPt = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
      let angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      if (angle > 90) angle -= 180;
      else if (angle < -90) angle += 180;
      return {
        name: l.name || "",
        kind: l.kind || "wall",
        weight: l.weight,
        minZoom: l.minZoom ?? 1,
        points: pts,
        d,
        midPt,
        angle,
      };
    });
    return {
      horizon: geo.horizon ?? 860,
      axis: geo.axis || null,
      strata: geo.strata || [],
      structures,
      lineGeoms,
      clouds: geo.clouds || [],
      vessels: geo.vessels || [],
    };
  }

  function hatchDefs(c, needWave) {
    const stroke = c.dark ? c.grid : c.pen;
    const op = c.dark ? 0.16 : c.ink ? 0.14 : 0.10;
    const crossOp = c.dark ? 0.14 : c.ink ? 0.12 : 0.085;
    const brickOp = c.dark ? 0.17 : c.ink ? 0.15 : 0.11;
    const waveDef = needWave
      ? `<pattern id="hatchWave" width="18" height="8" patternUnits="userSpaceOnUse">` +
        `<path d="M0 4Q4.5 1.5 9 4T18 4" fill="none" stroke="${c.water || stroke}" stroke-width=".55" opacity="${c.dark ? 0.34 : c.ink ? 0.28 : 0.30}"/></pattern>`
      : "";
    return (
      `<pattern id="hatchHorizontal" width="10" height="8" patternUnits="userSpaceOnUse">` +
      `<path d="M0 4H10" stroke="${stroke}" stroke-width=".45" opacity="${op}"/></pattern>` +
      `<pattern id="hatchDiagonal" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
      `<path d="M0 5.5H11" stroke="${stroke}" stroke-width=".48" opacity="${op}"/></pattern>` +
      `<pattern id="hatchCross" width="12" height="12" patternUnits="userSpaceOnUse">` +
      `<path d="M0 0L12 12M12 0L0 12" stroke="${stroke}" stroke-width=".42" opacity="${crossOp}"/></pattern>` +
      `<pattern id="hatchBrick" width="16" height="9" patternUnits="userSpaceOnUse">` +
      `<path d="M0 4.5H16M0 9H16M8 0V4.5M0 4.5V9M16 4.5V9" fill="none" stroke="${stroke}" stroke-width=".45" opacity="${brickOp}"/></pattern>` +
      waveDef
    );
  }

  function cloudBank(c, x, y, s = 1) {
    const fill = c.dark ? c.cloud : c.cloud;
    const fillOp = c.dark ? 0.14 : c.ink ? 1 : 0.78;
    const stroke = c.dark ? c.cloud : c.pen;
    const strokeOp = c.dark ? 0.38 : c.ink ? 0.55 : 0.34;
    const silhouette =
      "M-46,6C-50,-2 -40,-10 -29,-8C-24,-20 -8,-24 4,-16C12,-24 30,-20 34,-8C45,-9 52,-1 48,6Z";
    const etch = "M-38,9H38M-26,12.5H28M-14,16H16";
    return group(
      `transform="translate(${round(x)} ${round(y)}) scale(${s.toFixed(2)})"`,
      path(silhouette, `fill="${fill}" fill-opacity="${fillOp}" stroke="${stroke}" stroke-width=".9" stroke-opacity="${strokeOp}"`) +
        path(etch, `fill="none" stroke="${stroke}" stroke-width=".55" stroke-opacity="${round(strokeOp * 0.75)}"`),
    );
  }

  function airship(c, x, y, s = 1) {
    const hullFill = c.dark ? c.cutaway : c.ink ? "#fff" : c.paper;
    const trimFill = c.dark ? c.accent : c.ink ? "#222" : c.trim;
    const stroke = c.pen;
    return group(
      `transform="translate(${round(x)} ${round(y)}) scale(${s.toFixed(2)})" stroke="${stroke}" stroke-linejoin="round" stroke-linecap="round"`,
      // Tail fins
      path("M-24,-3L-34,-11L-29,-1Z", `fill="${trimFill}" stroke-width=".7"`) +
        path("M-24,3L-34,10L-29,1Z", `fill="${trimFill}" stroke-width=".7"`) +
        // Dirigible envelope
        path("M-28,0C-26,-11 -8,-14 14,-11C25,-9 32,-4 33,0C32,4 25,9 14,11C-8,14 -26,11 -28,0Z", `fill="${hullFill}" stroke-width="1"`) +
        // Longitudinal seams & ribs
        path("M-25,-3Q2,-8 29,-2M-25,3Q2,8 29,2M-10,-11.5V11.5M4,-12V12M17,-9.5V9.5", `fill="none" stroke-width=".5" opacity=".65"`) +
        // Gondola & rigging cables
        path("M-10,11L-7,19M4,12L4,19M15,10L11,19", `fill="none" stroke-width=".6"`) +
        path("M-11,19H14L11,24H-8Z", `fill="${trimFill}" stroke-width=".85"`) +
        // Trailing pennant
        path("M-33,0L-42,-2.5L-39,0L-42,2.5Z", `fill="${trimFill}" stroke="none"`),
    );
  }

  function structureStyle(c, kind, tint) {
    const useTint = tint && !c.ink && !c.dark;
    switch (kind) {
      case "foundation":
        return { fill: useTint ? tint : c.stoneShade, stroke: c.pen, width: 1.1, fillOp: 1 };
      case "cutaway":
        return { fill: useTint ? tint : c.cutaway, stroke: c.pen, width: 1.28, fillOp: 1, doubleEdge: true };
      case "interior":
        return { fill: useTint ? tint : c.interior, stroke: c.pen, width: 0.65, fillOp: 0.96 };
      case "water":
        return {
          fill: useTint ? tint : c.ink ? "#ececec" : c.sea,
          stroke: c.water,
          width: 0.85,
          fillOp: c.dark ? 0.65 : 0.84,
          ripples: true,
        };
      case "glass":
        return {
          fill: useTint ? tint : c.ink ? "#f8f8f8" : c.dark ? "#2b6d96" : "#d6ebed",
          stroke: c.dark ? c.water : c.pen,
          width: 0.8,
          fillOp: c.dark ? 0.42 : 0.68,
        };
      case "metal":
        return {
          fill: useTint ? tint : c.ink ? "#d8d8d8" : c.dark ? "#204c73" : c.stoneShade,
          stroke: c.dark ? c.accent : c.pen,
          width: 1.0,
          fillOp: 0.94,
        };
      case "roof":
        return {
          fill: useTint ? tint : c.ink ? "#d4d4d4" : c.dark ? "#163b5e" : c.trim,
          stroke: c.pen,
          width: 0.95,
          fillOp: c.dark ? 0.94 : 0.86,
        };
      case "scaffold":
        return { fill: "none", stroke: c.dark ? c.accent : c.pen, width: 0.78, fillOp: 0 };
      default: // masonry
        return { fill: useTint ? tint : c.stone, stroke: c.pen, width: 0.98, fillOp: 1 };
    }
  }

  function hatchPatternId(hatch) {
    if (hatch === "horizontal") return "hatchHorizontal";
    if (hatch === "diagonal") return "hatchDiagonal";
    if (hatch === "cross") return "hatchCross";
    if (hatch === "brick") return "hatchBrick";
    if (hatch === "wave") return "hatchWave";
    return null;
  }

  function drawShaftSVG(pts, c, w) {
    let out = "";
    const half = 2.1;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const nx = (-dy / len) * half, ny = (dx / len) * half;
      out += path(
        `M${round(a[0] + nx)},${round(a[1] + ny)}L${round(b[0] + nx)},${round(b[1] + ny)}` +
          `M${round(a[0] - nx)},${round(a[1] - ny)}L${round(b[0] - nx)},${round(b[1] - ny)}`,
        `fill="none" stroke="${c.dark ? c.accent : c.pen}" stroke-width="${round(w * 0.72)}" opacity=".82"`,
      );
      const steps = Math.floor(len / 8);
      let rungs = "";
      for (let k = 1; k < steps; k++) {
        const t = k / steps;
        const rx = a[0] + dx * t, ry = a[1] + dy * t;
        rungs += `M${round(rx - nx)},${round(ry - ny)}L${round(rx + nx)},${round(ry + ny)}`;
      }
      if (rungs) {
        out += path(rungs, `fill="none" stroke="${c.dark ? c.accent : c.pen}" stroke-width="${round(w * 0.52)}" opacity=".62"`);
      }
    }
    return out;
  }

  function linesMarkup(c, lineGeoms) {
    let out = "";
    for (const l of lineGeoms) {
      if (l.minZoom > 1.35) continue;
      const w = l.weight ?? (l.kind === "deck" ? 2.2 : l.kind === "wall" ? 1.5 : l.kind === "canal" ? 2.0 : 1.05);
      if (l.kind === "deck") {
        out +=
          path(l.d, `fill="none" stroke="${c.stoneShade}" stroke-width="${round(w + 2.4)}" stroke-linecap="butt"`) +
          path(l.d, `fill="none" stroke="${c.pen}" stroke-width="${round(w * 0.72)}" stroke-linecap="butt"`);
      } else if (l.kind === "shaft") {
        out += drawShaftSVG(l.points, c, w);
      } else if (l.kind === "cable") {
        out += path(l.d, `fill="none" stroke="${c.dark ? c.accent : c.trim}" stroke-width="${round(w * 0.8)}" stroke-dasharray="3 2.5" opacity=".78"`);
      } else if (l.kind === "canal") {
        out +=
          path(l.d, `fill="none" stroke="${c.water}" stroke-width="${round(w + 1.4)}" stroke-linecap="round" opacity=".35"`) +
          path(l.d, `fill="none" stroke="${c.water}" stroke-width="${round(w)}" stroke-linecap="round"`);
      } else if (l.kind === "rail") {
        out +=
          path(l.d, `fill="none" stroke="${c.pen}" stroke-width="${round(w * 0.85)}" opacity=".8"`) +
          path(l.d, `fill="none" stroke="${c.pen}" stroke-width="${round(w * 2.2)}" stroke-dasharray="1.2 4.5" opacity=".55"`);
      } else if (l.kind === "guide") {
        out += path(l.d, `fill="none" stroke="${c.grid}" stroke-width="${round(w * 0.7)}" stroke-dasharray="5 4" opacity=".52"`);
      } else {
        out += path(l.d, `fill="none" stroke="${c.pen}" stroke-width="${round(w)}" stroke-linecap="round" stroke-linejoin="round"`);
      }
    }
    return out;
  }

  function axisMarkup(c, axis) {
    if (!axis) return "";
    const { x, top, bottom, label, ticks } = axis;
    const h = bottom - top;
    const barW = 5.5;
    let body = rect(x - barW / 2, top, barW, h, `fill="${c.paper}" stroke="${c.pen}" stroke-width=".85"`);
    const seg = 24;
    for (let y = top, idx = 0; y < bottom; y += seg, idx++) {
      if (idx % 2 === 0) {
        body += rect(x - barW / 2, y, barW, Math.min(seg, bottom - y), `fill="${c.pen}" opacity=".78"`);
      }
    }
    const rightSide = x < 700;
    const dir = rightSide ? 1 : -1;
    const anchor = rightSide ? "start" : "end";
    const halo = `paint-order="stroke" stroke="${c.paper}" stroke-width="2.8" stroke-opacity="${c.ink ? 0.96 : 0.82}"`;
    for (const t of ticks || []) {
      body +=
        path(`M${round(x - barW * 0.9)},${round(t.y)}H${round(x + dir * 13)}`, `stroke="${c.pen}" stroke-width=".95"`) +
        text(t.label, x + dir * 17, t.y + 3.4, 9.2, `text-anchor="${anchor}" fill="${c.trim}" letter-spacing=".9" ${halo}`);
    }
    if (label) {
      body += text(label.toUpperCase(), x, top - 10, 9.5, `text-anchor="middle" fill="${c.trim}" letter-spacing="1.6" ${halo}`);
    }
    return body;
  }

  function elevation(c, geo, precomputed, data) {
    const geom = precomputed || prepare(geo);
    const { layers } = c;
    const hz = geom.horizon;

    const needWave = geom.structures.some((s) => s.hatch === "wave");
    let waterClips = "";
    const waterClipMap = new Map();
    if (layers.structures) {
      geom.structures.forEach((s, idx) => {
        if (s.kind === "water" && s.points.length > 4) {
          const cid = `elevWaterClip${idx}`;
          waterClipMap.set(idx, cid);
          waterClips += `<clipPath id="${cid}"><path d="${s.d}"/></clipPath>`;
        }
      });
    }

    const defs =
      "<defs>" +
      `<linearGradient id="elevSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.skyTop}"/><stop offset="1" stop-color="${c.skyBottom}"/></linearGradient>` +
      `<linearGradient id="elevGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.ground}"/><stop offset="1" stop-color="${c.stoneShade}"/></linearGradient>` +
      `<radialGradient id="elevFade"><stop offset=".7" stop-color="${c.fade}" stop-opacity="0"/><stop offset="1" stop-color="${c.fade}" stop-opacity=".22"/></radialGradient>` +
      hatchDefs(c, needWave) +
      waterClips +
      (layers.texture && data?.assets?.grain
        ? `<pattern id="elevPaper" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256"/></pattern>`
        : "") +
      "</defs>";

    // 1. Sky & ground plane
    let backdrop = rect(...world, `fill="${c.paper}"`);
    if (layers.sky) {
      backdrop =
        rect(0, 0, 1400, hz, 'fill="url(#elevSky)"') +
        rect(0, hz, 1400, 960 - hz, 'fill="url(#elevGround)"');
    }
    // Crisp architectural groundline + subterranean earth-hatch collar
    const groundBandH = Math.min(26, Math.max(0, 960 - hz));
    if (groundBandH > 2) {
      backdrop +=
        rect(0, hz, 1400, groundBandH, `fill="url(#hatchDiagonal)" opacity="${c.ink ? 0.55 : 0.42}"`) +
        path(`M0,${round(hz)}H1400`, `stroke="${c.pen}" stroke-width="1.6"`) +
        path(`M0,${round(hz + 3.2)}H1400`, `stroke="${c.pen}" stroke-width=".6" opacity=".65"`);
    }

    // 2. Architectural drafting grid
    let gridLayer = "";
    if (layers.grid) {
      let minor = "", major = "";
      for (let gx = 40; gx < 1400; gx += 40) {
        if (gx % 160 === 0) major += `M${gx} 0V960`;
        else minor += `M${gx} 0V960`;
      }
      for (let gy = 40; gy < 960; gy += 40) {
        if (gy % 160 === 0) major += `M0 ${gy}H1400`;
        else minor += `M0 ${gy}H1400`;
      }
      gridLayer = group(
        `fill="none" stroke="${c.grid}"`,
        path(minor, `stroke-width=".4" opacity="${c.dark ? 0.12 : c.ink ? 0.10 : 0.08}"`) +
          path(major, `stroke-width=".65" opacity="${c.dark ? 0.22 : c.ink ? 0.17 : 0.14}"`),
      );
    }

    // 3. Horizontal strata / Ringdom guide bands
    let strataLayer = "";
    if (layers.strata && geom.strata.length) {
      geom.strata.forEach((s, idx) => {
        const h = s.bottom - s.top;
        const sx = s.left ?? 14;
        const ex = s.right ?? 1386;
        const tint = s.tint || (s.kind === "cloud" ? c.cloud : s.kind === "ground" || s.kind === "subterranean" ? c.ground : idx % 2 ? c.stone : c.skyBottom);
        const op = s.kind === "cloud" ? (c.dark ? 0.08 : 0.22) : s.kind === "tier" ? (c.dark ? 0.09 : 0.12) : 0.1;
        strataLayer += rect(sx, s.top, ex - sx, h, `fill="${tint}" opacity="${op}"`);
        strataLayer += path(
          `M${round(sx)},${round(s.top)}H${round(ex)}`,
          `fill="none" stroke="${c.grid}" stroke-width=".65" stroke-dasharray="4 4" opacity="${c.dark ? 0.42 : 0.38}"`,
        );
      });
    }

    // 4. Stylized engraved cloud banks (background)
    let cloudLayer = "";
    let fgCloudLayer = "";
    if (layers.clouds && geom.clouds.length) {
      cloudLayer = geom.clouds.filter((cl) => !cl[3]).map(([cx, cy, sc]) => cloudBank(c, cx, cy, sc)).join("");
      fgCloudLayer = geom.clouds.filter((cl) => cl[3]).map(([cx, cy, sc]) => cloudBank(c, cx, cy, sc)).join("");
    }

    // 5. Crisp architectural structures & cross-section hatching
    let structLayer = "";
    if (layers.structures && geom.structures.length) {
      geom.structures.forEach((s, idx) => {
        const st = structureStyle(c, s.kind, s.tint);
        structLayer += path(
          s.d,
          `fill="${st.fill}" fill-opacity="${st.fillOp}" stroke="${st.stroke}" stroke-width="${st.width}" stroke-linejoin="miter"`,
        );
        if (layers.hatch) {
          const patId = hatchPatternId(s.hatch);
          if (patId) {
            structLayer += path(s.d, `fill="url(#${patId})" stroke="none"`);
          }
        }
        if (st.doubleEdge) {
          structLayer += path(s.d, `fill="none" stroke="${c.trim}" stroke-width=".65" stroke-dasharray="6 3" opacity=".55"`);
        }
        if (st.ripples) {
          const [x0, y0, x1, y1] = s.box;
          let rip = "";
          for (let ry = y0 + 4; ry < y1 - 2; ry += 5) {
            rip += `M${round(x0 + 6)},${round(ry)}H${round(x1 - 6)}`;
          }
          const cid = waterClipMap.get(idx);
          const clipAttr = cid ? ` clip-path="url(#${cid})"` : "";
          if (rip) structLayer += path(rip, `fill="none" stroke="${c.water}" stroke-width=".5" opacity=".42"${clipAttr}`);
        }
      });
    }

    // 6. Crisp architectural linework (decks, shafts, cables, rails, canals)
    const lineLayer = layers.lines && geom.lineGeoms.length ? linesMarkup(c, geom.lineGeoms) : "";

    // 7. Engraved airships / vessels
    const vesselLayer =
      layers.vessels && geom.vessels.length
        ? geom.vessels.map(([vx, vy, sc]) => airship(c, vx, vy, sc ?? 1)).join("")
        : "";

    // 8. Vertical elevation axis ruler
    const axisLayer = layers.axis && geom.axis ? axisMarkup(c, geom.axis) : "";

    // 9. Paper grain texture (Folio only)
    let texLayer = "";
    if (layers.texture && data?.assets?.grain) {
      texLayer = rect(...world, 'fill="url(#elevPaper)" opacity=".68"') + rect(...world, 'fill="url(#elevFade)"');
    } else if (layers.texture) {
      texLayer = rect(...world, 'fill="url(#elevFade)"');
    }

    return defs + backdrop + gridLayer + strataLayer + cloudLayer + structLayer + fgCloudLayer + lineLayer + vesselLayer + axisLayer + texLayer;
  }

  function ornament(c, data) {
    const geo = data.geography;
    let out = "";

    // Architectural drafting title block
    if (c.layers.cartouche && geo.cartouche) {
      const [cx, cy] = geo.cartouche;
      const name = data.name.replace(/^The /, "");
      const hasThe = data.name.startsWith("The ");
      const titleSize = Math.min(28, Math.round(288 / Math.max(8, name.length)));
      const boxW = Math.min(316, Math.max(244, Math.ceil(name.length * (titleSize * 0.72 + 1.8) + 40)));
      const halfW = round(boxW / 2);
      const scaleNote = geo.scale
        ? geo.scale.label
        : geo.allEstimated
          ? "ARCHITECTURAL SCHEMATIC · APPROXIMATE ELEVATION"
          : "ARCHITECTURAL CROSS-SECTION";
      out += group(
        move(cx, cy),
        rect(-halfW, -38, boxW, 132, `rx="2" fill="${c.paper}" fill-opacity="${c.dark ? 0.88 : 0.92}" stroke="${c.pen}" stroke-width="1.35"`) +
          rect(-halfW + 4, -34, boxW - 8, 124, `fill="none" stroke="${c.trim}" stroke-width=".65" opacity=".78"`) +
          (hasThe ? text("T H E", 0, -18, 10.5, `fill="${c.trim}" letter-spacing="2.4"`) : "") +
          text(name.toUpperCase(), 0, 12, titleSize, `fill="${c.pen}" letter-spacing="1.8"`) +
          path(`M${-halfW + 22},24H${halfW - 22}`, `stroke="${c.trim}" stroke-width=".85" opacity=".8"`) +
          circle(0, 24, 2.4, `fill="${c.trim}"`) +
          text((data.title || "").toUpperCase(), 0, 44, 10.2, `fill="${c.pen}" letter-spacing="1.8"`) +
          (data.author ? text(data.author, 0, 62, 13.5, `font-style="italic" fill="${c.pen}"`) : "") +
          text(scaleNote, 0, 81, 7.9, `fill="${c.trim}" letter-spacing="1.2" opacity=".86"`),
      );
    }

    // Crisp architectural drafting neatline with corner registration marks
    if (c.layers.frame) {
      const margin = path(
        "M0 0H1400V960H0ZM7 7V953H1393V7Z",
        `fill="${c.paper}" fill-rule="evenodd" stroke="none"`,
      );
      let ticks = "";
      for (let tx = 80; tx < 1360; tx += 80) {
        ticks += `M${tx} 7V13M${tx} 947V953`;
      }
      for (let ty = 80; ty < 920; ty += 80) {
        ticks += `M7 ${ty}H13M1387 ${ty}H1393`;
      }
      const corners = repeat(4, (i) => {
        const kx = i % 2 ? 1387 : 13, ky = i < 2 ? 13 : 947;
        const sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1;
        return (
          path(`M${kx} ${ky + sy * 18}V${ky}H${kx + sx * 18}`, `stroke="${c.trim}" stroke-width="1.6" fill="none"`) +
          circle(kx + sx * 8, ky + sy * 8, 1.8, `fill="${c.trim}"`)
        );
      });
      out +=
        margin +
        rect(7, 7, 1386, 946, `fill="none" stroke="${c.pen}" stroke-width="1.9"`) +
        rect(13, 13, 1374, 934, `fill="none" stroke="${c.pen}" stroke-width=".75" opacity=".75"`) +
        path(ticks, `fill="none" stroke="${c.pen}" stroke-width=".7" opacity=".45"`) +
        corners;
    }

    return out;
  }

  elevation.prepare = prepare;
  elevation.ornament = ornament;
  return elevation;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasElevation;
