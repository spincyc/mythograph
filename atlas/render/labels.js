const AtlasLabels = ((base) => {
  const { circle, group, round, text, use, world } = base;

  function marker(c, x, y, fort) {
    if (c.star)
      return (
        circle(x, y, fort ? 6.2 : 3.8, `fill="${c.paper}" stroke="${c.pen}" stroke-width="${fort ? 1.05 : 0.8}"`) +
        (fort ? circle(x, y, 4.1, `fill="none" stroke="${c.trim}" stroke-width=".6" opacity=".7"`) : "") +
        circle(x, y, fort ? 3.2 : 2.1, `fill="${fort ? c.trim : c.pen}"`)
      );
    if (fort && !c.modern) return use("keep", x, y, 0.88);
    return (
      circle(x, y, fort ? 5.1 : 3.3, `stroke="${c.paper}" stroke-width="1.5" fill="${c.pen}"`) +
      (fort ? circle(x, y, 1.85, `fill="${c.paper}"`) : "")
    );
  }

  function titleStyle(c, kind, size, scale) {
    const isItalic =
      kind === "river" || kind === "sea" || kind === "forest" || kind === "range" || kind === "nebula" || kind === "plain";
    const upper = !kind || kind === "polity" || kind === "arm" || kind === "region";
    let fill = c.pen;
    if (kind === "river" || kind === "sea" || kind === "arm") fill = c.water;
    else if (kind === "forest" || kind === "nebula") fill = c.green;
    else if (kind === "range" || kind === "plain" || kind === "region") fill = c.trim;
    else if (kind === "polity" && c.star) fill = c.trim;

    const fontSize = size * scale * c.font.titleScale * (kind === "polity" ? 1.02 : kind === "region" ? 0.92 : 1);
    const tracking = upper ? fontSize * (kind === "arm" ? 0.16 : 0.115) : fontSize * 0.04;
    // Soft translucent ocean-blended halo for sea labels (eliminates jarring flat sea halo boxes).
    const haloColor = kind === "sea" ? (c.ink ? c.paper : c.oceanCenter || c.sea) : c.paper;
    const haloOpacity = kind === "sea" ? (c.ink ? 0.95 : 0.56) : c.ink ? 0.98 : 0.84;
    const haloWidth = (isItalic ? 2.5 : 3.0) * scale;
    return { isItalic, upper, fill, fontSize, tracking, haloColor, haloOpacity, haloWidth };
  }

  function overlapArea(a, b) {
    const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
    if (w <= 0) return 0;
    const h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
    return h > 0 ? w * h : 0;
  }

  // Compute exact label layout with OBB/AABB collision avoidance.
  // Shared by SVG labels, Canvas2D live renderer, and Journeys badge collision blocker.
  function layout(c, places, box = world, scale = 1) {
    const [left, top, w, h] = box;
    const right = left + w, bottom = top + h;
    const pad = c.layers.frame && box === world ? 14 : 3;
    const fitsBox = (b) => b[0] >= left + pad && b[2] <= right - pad && b[1] >= top + pad && b[3] <= bottom - pad;

    const placedTitles = [];
    const titleBoxes = [];
    const markerBoxes = [];

    if (c.layers.titles) {
      for (const [name, [x, y, angle, size, kind]] of Object.entries(places.titles || {})) {
        const st = titleStyle(c, kind, size, scale);
        const display = st.upper ? name.toUpperCase() : name;
        const rad = (angle * Math.PI) / 180;
        const halfW = (display.length * st.fontSize * (st.upper ? 0.54 : 0.44) + display.length * st.tracking) * 0.5;
        const halfH = st.fontSize * 0.55;
        const cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
        const rx = cos * halfW + sin * halfH;
        const ry = sin * halfW + cos * halfH;
        const aabb = [x - rx, y - ry, x + rx, y + ry];
        if (aabb[0] < left || aabb[2] > right || aabb[1] < top || aabb[3] > bottom) continue;
        placedTitles.push({ name, display, x, y, angle, kind, st, aabb });
        // Store tighter core box along the rotated title for collision checks (avoids rejecting neighbors near diagonal corners).
        const samples = Math.max(1, Math.min(5, Math.ceil((halfW * 2) / Math.max(14, st.fontSize * 2.2))));
        for (let k = 0; k < samples; k++) {
          const frac = samples === 1 ? 0 : (k / (samples - 1)) * 2 - 1;
          const sx = x + Math.cos(rad) * halfW * 0.72 * frac;
          const sy = y + Math.sin(rad) * halfW * 0.72 * frac;
          const segW = (halfW / samples) * 0.95 + st.fontSize * 0.35;
          const segH = st.fontSize * 0.52;
          titleBoxes.push([sx - segW, sy - segH, sx + segW, sy + segH]);
        }
      }
    }

    const entries = Object.entries(places.settlements || {});
    // Reserve all visible markers first so labels avoid stamping over neighboring town dots.
    const visibleEntries = [];
    for (const [name, tuple] of entries) {
      const [x, y, dx, dy, fort] = tuple;
      if (x - 8 * scale < left || x + 8 * scale > right || y - 13 * scale < top || y + 13 * scale > bottom) continue;
      const r = (fort ? 6.5 : 4.2) * scale;
      const mBox = [x - r, y - (fort && !c.modern && !c.star ? 14 * scale : r), x + r, y + r];
      markerBoxes.push(mBox);
      visibleEntries.push({ name, x, y, dx, dy, fort: !!fort, mBox });
    }
    // Sort major strongholds ahead of minor settlements so capitals win clean placement.
    visibleEntries.sort((a, b) => (b.fort ? 1 : 0) - (a.fort ? 1 : 0));

    const placedSettlements = [];
    const labelBoxes = [];

    for (const item of visibleEntries) {
      const { name, x, y, dx, dy, fort, mBox } = item;
      const fontSize = (fort ? 14.8 : 12.2) * c.font.placeScale;
      const estW = name.length * fontSize * (fort ? 0.53 : 0.49);
      const estH = fontSize * 0.95;

      let chosen = null;
      if (c.layers.names) {
        const candidates = [[dx, dy]];
        // Standard cardinal/diagonal fallback offsets if authored position collides or clips.
        const fallbacks = [
          [9, 4],
          [-9, 4],
          [0, fort && !c.modern && !c.star ? -17 : -9],
          [0, 14],
          [9, -7],
          [-9, -7],
          [9, 12],
          [-9, 12],
        ];
        for (const f of fallbacks) {
          if (Math.hypot(f[0] - dx, f[1] - dy) > 3) candidates.push(f);
        }

        let bestScore = Infinity;
        for (let ci = 0; ci < candidates.length; ci++) {
          let [ox, oy] = candidates[ci];
          let anchor = ox < 0 ? "end" : ox > 0 ? "start" : "middle";
          const calcBox = (cx, cy, anc) => {
            const x0 = x + cx * scale - (anc === "end" ? estW * scale : anc === "middle" ? (estW * scale) / 2 : 0);
            const y0 = y + (cy - fontSize * 0.78) * scale;
            return [x0, y0, x0 + estW * scale, y0 + estH * scale];
          };
          let lb = calcBox(ox, oy, anchor);
          // Clean edge shift (fixes dx=0 diagonal detachment bug!).
          if (lb[0] < left + pad) {
            if (ox === 0) ox += (left + pad - lb[0]) / scale;
            else {
              ox = Math.max(9, Math.abs(ox));
              anchor = "start";
            }
            lb = calcBox(ox, oy, anchor);
          } else if (lb[2] > right - pad) {
            if (ox === 0) ox -= (lb[2] - (right - pad)) / scale;
            else {
              ox = -Math.max(9, Math.abs(ox));
              anchor = "end";
            }
            lb = calcBox(ox, oy, anchor);
          }

          let score = ci === 0 ? 0 : 12 + ci * 2;
          if (!fitsBox(lb)) score += 2000;
          for (let j = 0; j < labelBoxes.length; j++) {
            const ov = overlapArea(lb, labelBoxes[j]);
            if (ov > 0) score += 220 + ov * 4;
          }
          for (let j = 0; j < markerBoxes.length; j++) {
            if (markerBoxes[j] === mBox) continue;
            const ov = overlapArea(lb, markerBoxes[j]);
            if (ov > 0) score += 160 + ov * 3;
          }
          for (let j = 0; j < titleBoxes.length; j++) {
            const ov = overlapArea(lb, titleBoxes[j]);
            if (ov > 0) score += 85 + ov * 1.6;
          }
          if (score < bestScore) {
            bestScore = score;
            chosen = { ox, oy, anchor, fontSize, lb, fits: fitsBox(lb) };
          }
          if (ci === 0 && score === 0) break;
        }
        if (chosen && chosen.fits) {
          labelBoxes.push(chosen.lb);
        } else {
          chosen = null;
        }
      }

      placedSettlements.push({
        name,
        x,
        y,
        fort,
        label: chosen,
      });
    }

    return {
      titles: placedTitles,
      settlements: placedSettlements,
      boxes: { titles: titleBoxes, labels: labelBoxes, markers: markerBoxes },
    };
  }

  function lettering(c, places, box = world, scale = 1) {
    const placed = layout(c, places, box, scale);
    let content = "";
    for (const t of placed.titles) {
      const { st } = t;
      const halo = `paint-order="stroke" stroke="${st.haloColor}" stroke-width="${round(st.haloWidth)}" stroke-opacity="${st.haloOpacity}"`;
      const attrs =
        `transform="rotate(${t.angle} ${round(t.x)} ${round(t.y)})" fill="${st.fill}" ${halo} ` +
        `letter-spacing="${round(st.tracking)}" font-style="${st.isItalic ? "italic" : "normal"}"`;
      content += text(t.display, t.x, t.y, st.fontSize, attrs);
    }
    if (!c.layers.markers && !c.layers.names) return content;
    const halo = `paint-order="stroke" stroke="${c.paper}" stroke-width="3.0" stroke-opacity="${c.ink ? 0.98 : 0.85}"`;
    for (const s of placed.settlements) {
      let mark = c.layers.markers ? marker(c, s.x, s.y, s.fort) : "";
      if (s.label) {
        mark += text(
          s.name,
          s.x + s.label.ox,
          s.y + s.label.oy,
          s.label.fontSize,
          `text-anchor="${s.label.anchor}" ${halo}`,
        );
      }
      if (mark) {
        content += group(`transform="translate(${round(s.x)} ${round(s.y)}) scale(${round(scale)}) translate(${round(-s.x)} ${round(-s.y)})"`, mark);
      }
    }
    return content;
  }

  lettering.layout = layout;
  lettering.marker = marker;
  return lettering;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasLabels;
