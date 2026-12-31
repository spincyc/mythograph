const AtlasTimeline = ((base, layout, elevation, labels) => {
  const { circle, esc, group, path, rect, round, text, world } = base;
  const overlaysMod = typeof module !== "undefined" ? require("./overlays") : null;

  const LINK_META = {
    causal: { label: "Causal link", glyph: "", dash: null, width: 1.25, arrow: true, group: "causal" },
    "time-jump": { label: "Time jump", glyph: "↻", dash: [6, 2.8], width: 1.85, arrow: true, group: "jump" },
    "time-loop": { label: "Time loop", glyph: "∞", dash: [8, 2.5, 2, 2.5, 2, 2.5], width: 2.05, arrow: true, group: "loop" },
    bootstrap: { label: "Bootstrap paradox", glyph: "∞", dash: null, width: 2.2, arrow: true, group: "loop" },
    "world-hop": { label: "World hop", glyph: "⑂", dash: [4.5, 2.5], width: 1.8, arrow: true, group: "worldHop" },
    divergence: { label: "Timeline split", glyph: "⑂", dash: null, width: 1.75, arrow: true, group: "accent" },
    convergence: { label: "Convergence", glyph: "◈", dash: null, width: 1.75, arrow: true, group: "accent" },
    retrograde: { label: "Retrograde / Reverse", glyph: "↺", dash: [4, 2.5, 1.5, 2.5], width: 1.85, arrow: true, group: "retrograde" },
    hibernation: { label: "Cryo / Stasis leap", glyph: "❄", dash: [2.5, 3], width: 1.7, arrow: true, group: "jump" },
    foreshadow: { label: "Echo / Prophecy", glyph: "", dash: [2, 4], width: 1.1, arrow: true, group: "causal" },
  };

  function linkColor(c, kind) {
    if (c.ink) return c.pen;
    const g = LINK_META[kind]?.group || "causal";
    if (g === "jump") return c.jump || c.water;
    if (g === "loop") return c.loop || c.accent;
    if (g === "worldHop") return (c.dark ? "#d6b8ff" : c.worldHop) || c.trim;
    if (g === "retrograde") return c.retrograde || c.accent;
    if (g === "accent") return c.accent || c.trim;
    return c.trim || c.pen;
  }

  function eventColor(c, kind) {
    if (c.ink) return c.pen;
    if (kind === "apocalypse" || kind === "paradox") return c.loop || c.accent;
    if (kind === "jump") return c.jump || c.water;
    if (kind === "divergence" || kind === "convergence") return c.worldHop || c.accent;
    if (kind === "battle" || kind === "death") return c.accent || c.pen;
    if (kind === "discovery" || kind === "revelation") return c.trim;
    return c.pen;
  }

  function phaseColor(c, tone) {
    if (c.ink) {
      return { dawn: "#efefef", morning: "#f7f7f7", noon: "#ffffff", afternoon: "#f2f2f2", dusk: "#e4e4e4", night: "#d8d8d8" }[tone] || "#f4f4f4";
    }
    if (c.dark) {
      return { dawn: "#243b5a", morning: "#1c3c5c", noon: "#21486b", afternoon: "#1a3856", dusk: "#282b52", night: "#0d1a2e" }[tone] || c.band;
    }
    return { dawn: "#ebd2a2", morning: "#f3e3bd", noon: "#faf0d4", afternoon: "#eed7a7", dusk: "#e1bd90", night: "#cbbba0" }[tone] || c.band;
  }

  function bookDimmed(item, activeBooks) {
    if (!activeBooks || !activeBooks.size) return false;
    if (!item.books || !item.books.length) return false;
    for (let i = 0; i < item.books.length; i++) {
      if (activeBooks.has(item.books[i])) return false;
    }
    return true;
  }

  function itemDimmed(kind, item, activeBooks, geom) {
    if (!item) return false;
    if (item._focus === true) return false;
    if (item._dim === true) return true;
    if (geom?.focus) {
      if (kind === "event") return !geom.focus.eventIds.has(item.id);
      if (kind === "span") return !geom.focus.spanIndices.has(item._idx);
      if (kind === "link") return !geom.focus.linkIndices.has(item._idx);
      if (kind === "ribbon") return geom.focus.ribbonIds.size > 0 && !geom.focus.ribbonIds.has(item.id);
      if (kind === "track") return geom.focus.trackIds.size > 0 && !geom.focus.trackIds.has(item.id);
    }
    if (geom?.dynamicMeta?.isRefitted) return false;
    return bookDimmed(item, activeBooks);
  }

  // A painted timeline carries a scene, prepared and drawn as a cutaway prepares and draws it.
  const PAINTED = ["structures", "lines", "clouds", "vessels", "objects"], scenes = new WeakMap();
  function sceneOf(geo) {
    if ((geo.standard ?? 0) < 3 || !PAINTED.some((key) => geo[key]?.length)) return null;
    // The axis of a timeline is not the ruler of a cutaway.
    if (!scenes.has(geo)) scenes.set(geo, elevation.prepare({ ...geo, axis: null }));
    return scenes.get(geo);
  }
  function prepare(geo, dynamicView = null, context = null) {
    const geom = layout.prepare(geo, dynamicView, context), scene = geo && geom?.engraving ? sceneOf(geo) : null;
    if (scene) Object.assign(geom, { scene, lineGeoms: scene.lineGeoms });
    return geom;
  }

  // Static SVG Playhead renderer (100% export parity with Canvas2D drawTimelinePlayhead!)
  function renderPlayheadSVG(c, geom, playhead) {
    if (!geom || !playhead || !layout.samplePlayhead) return "";
    const sample = layout.samplePlayhead(geom, playhead);
    if (!sample) return "";
    const hlCol = c.dark ? "#ffca64" : "#d98218";
    let svg = "";

    const pillSVG = (lbl, cx, cy, col = hlCol) => {
      if (!lbl) return "";
      const w = round(layout.measureText(lbl, 8.2, { bold: true }) + 16);
      const px = round(Math.max(18, Math.min(1382 - w, cx - w / 2)));
      const py = round(Math.max(18, Math.min(930, cy)));
      return (
        rect(px, py - 9, w, 18, `rx="4" fill="${c.track || c.paper}" fill-opacity=".97" stroke="${col}" stroke-width="1.2"`) +
        text(lbl, round(px + w / 2), round(py + 3), 8.2, `fill="${c.pen}" font-weight="700"`)
      );
    };

    if (sample.kind === "path") {
      const trail = geom.course.piece(0, sample.way);
      svg += path(trail, `fill="none" stroke="${c.paper}" stroke-width="5" opacity=".9"`) + path(trail, `fill="none" stroke="${hlCol}" stroke-width="3"`);
      for (const ev of sample.activeEvents) svg += circle(ev.at[0], ev.at[1], ev._r + 5, `fill="none" stroke="${hlCol}" stroke-width="2"`);
      svg += circle(sample.x, sample.y, 7.5, `fill="${c.paper}" stroke="${hlCol}" stroke-width="2.5"`) + circle(sample.x, sample.y, 3.4, `fill="${hlCol}"`);
      return group('class="tl-playhead"', svg + pillSVG(sample.primaryLabel, sample.x, sample.y - 26, hlCol));
    }

    if (sample.kind === "clock-dial" && geom.dialMeta) {
      const dm = geom.dialMeta;
      const ang = sample.angle;
      const dAng = Math.max(0.06, Math.abs(dm.sweepRad) * 0.028);
      const a0 = ang - dAng, a1 = ang + dAng;
      const x0o = round(dm.cx + Math.cos(a0) * dm.bezelR1), y0o = round(dm.cy + Math.sin(a0) * dm.bezelR1);
      const x1o = round(dm.cx + Math.cos(a1) * dm.bezelR1), y1o = round(dm.cy + Math.sin(a1) * dm.bezelR1);
      const x1i = round(dm.cx + Math.cos(a1) * dm.rInner), y1i = round(dm.cy + Math.sin(a1) * dm.rInner);
      const x0i = round(dm.cx + Math.cos(a0) * dm.rInner), y0i = round(dm.cy + Math.sin(a0) * dm.rInner);
      svg += path(`M${x0o} ${y0o}A${dm.bezelR1} ${dm.bezelR1} 0 0 1 ${x1o} ${y1o}L${x1i} ${y1i}A${dm.rInner} ${dm.rInner} 0 0 0 ${x0i} ${y0i}Z`, `fill="${hlCol}" fill-opacity=".16" stroke="none"`);
      svg += path(`M${dm.cx} ${dm.cy}L${sample.x} ${sample.y}`, `stroke="${c.paper}" stroke-width="4.4" opacity=".82"`);
      svg += path(`M${dm.cx} ${dm.cy}L${sample.x} ${sample.y}`, `stroke="${hlCol}" stroke-width="2.1"`);
      svg += circle(dm.cx, dm.cy, 5, `fill="${hlCol}" stroke="${c.paper}" stroke-width="1.4"`);
      svg += circle(sample.x, sample.y, 4.2, `fill="${hlCol}" stroke="${c.paper}" stroke-width="1.2"`);
      for (const ev of sample.activeEvents || []) {
        svg += circle(ev.at[0], ev.at[1], 9, `fill="none" stroke="${hlCol}" stroke-width="2"`);
      }
      svg += pillSVG(sample.readout || sample.primaryLabel, dm.cx, dm.cy - dm.rInner + 24, hlCol);
      return group('class="tl-playhead"', svg);
    }

    if (sample.kind === "narrative-2d" && geom.warpMeta?.mode === "narrative") {
      const wm = geom.warpMeta;
      const axY = geom.axis?.y ?? 882;
      // Highlight traversed curve segments
      for (let i = 0; i <= (sample.curveIndex ?? -1); i++) {
        const seg = geom.storyCurve?.[i];
        if (!seg) continue;
        svg += path(seg.d, `fill="none" stroke="${hlCol}" stroke-width="3.2" opacity=".9"`);
      }
      svg += path(`M${sample.x} ${sample.y}V${axY}`, `stroke="${hlCol}" stroke-width="1.35" stroke-dasharray="4 3" opacity=".88"`);
      svg += path(`M${sample.x} ${sample.y}H${wm.yAxisX}`, `stroke="${hlCol}" stroke-width="1.35" stroke-dasharray="4 3" opacity=".88"`);
      svg += circle(sample.x, sample.y, 7.5, `fill="${c.paper}" stroke="${hlCol}" stroke-width="2.4"`) + circle(sample.x, sample.y, 3.2, `fill="${hlCol}"`);
      svg += pillSVG(sample.primaryLabel, sample.x, axY + 18, hlCol);
      if (sample.secondaryLabel) svg += pillSVG(sample.secondaryLabel, Math.max(90, wm.yAxisX - 42), sample.y, hlCol);
      if (sample.deltaLabel) svg += pillSVG(sample.deltaLabel, sample.x + 56, sample.y - 22, hlCol);
      return group('class="tl-playhead"', svg);
    }

    if (sample.kind === "dilation-dual" && geom.warpMeta?.mode === "dilation") {
      const wm = geom.warpMeta;
      const aY = geom.axis?.y ?? wm.aTop + 34;
      const bY = geom.secondaryAxes?.[0]?.y ?? wm.bTop + 34;
      const ym = round((wm.aBot + wm.bTop) / 2);
      if (sample.activeBand?.d) {
        svg += path(sample.activeBand.d, `fill="${hlCol}" fill-opacity=".18" stroke="${hlCol}" stroke-width="1.6"`);
      }
      const dLine = `M${sample.xA} ${aY}V${wm.aBot}C${sample.xA} ${ym} ${sample.xB} ${ym} ${sample.xB} ${wm.bTop}V${wm.bBot}`;
      svg += path(dLine, `fill="none" stroke="${c.paper}" stroke-width="4.4" opacity=".82"`);
      svg += path(dLine, `fill="none" stroke="${hlCol}" stroke-width="2.0"`);
      svg += circle(sample.xA, aY, 4.5, `fill="${hlCol}" stroke="${c.paper}" stroke-width="1.2"`);
      svg += circle(sample.xB, bY, 4.5, `fill="${hlCol}" stroke="${c.paper}" stroke-width="1.2"`);
      for (const ev of sample.activeEvents || []) {
        svg += circle(ev.at[0], ev.at[1], 8.5, `fill="none" stroke="${hlCol}" stroke-width="1.9"`);
      }
      svg += pillSVG(sample.readout || `${sample.primaryLabel} ↔ ${sample.secondaryLabel}`, round((sample.xA + sample.xB) / 2), ym, hlCol);
      return group('class="tl-playhead"', svg);
    }

    if (sample.kind === "cycle-loop" && sample.loopChain?.hops?.length) {
      const hops = sample.loopChain.hops;
      svg += rect(12, 12, 1376, 936, `fill="${c.veil || c.paper}" opacity=".45"`);
      for (let i = 0; i <= sample.loopHopIndex; i++) {
        const h = hops[i];
        const col = linkColor(c, h.kind);
        svg += path(h.link.d, `fill="none" stroke="${c.paper}" stroke-width="5.2" opacity=".88"`);
        svg += path(h.link.d, `fill="none" stroke="${col}" stroke-width="2.6"`);
      }
      svg += circle(sample.x, sample.y, 7.5, `fill="${c.paper}" stroke="${hlCol}" stroke-width="2.5"`) + circle(sample.x, sample.y, 3.4, `fill="${hlCol}"`);
      svg += pillSVG(sample.readout || sample.primaryLabel, sample.x, Math.max(92, sample.y - 22), hlCol);
      return group('class="tl-playhead"', svg);
    }

    // Default linear vertical cursor needle
    const yTop = geom.axis?.isBottom ? 114 : geom.axis?.y ?? 122;
    const yBot = geom.channels?.bottom ? geom.channels.bottom[0] - 8 : 922;
    if (playhead.mode === "cumulative" && sample.x < geom.plotRight) {
      svg += rect(sample.x, yTop, geom.plotRight - sample.x, yBot - yTop, `fill="${c.veil || c.paper}" opacity=".44"`);
    }
    svg += path(`M${sample.x} ${yTop}V${yBot}`, `stroke="${c.paper}" stroke-width="4.2" opacity=".8"`);
    svg += path(`M${sample.x} ${yTop}V${yBot}`, `stroke="${hlCol}" stroke-width="1.8"`);
    svg += path(`M${sample.x} ${yTop - 5}L${sample.x + 5} ${yTop}L${sample.x} ${yTop + 5}L${sample.x - 5} ${yTop}Z`, `fill="${hlCol}" stroke="${c.paper}" stroke-width="1.1"`);
    for (const s of sample.activeSpans || []) {
      svg += rect(s.x0, round(s.y - s.h / 2), Math.max(8, s.x1 - s.x0), s.h, `rx="4" fill="none" stroke="${hlCol}" stroke-width="1.8"`);
    }
    for (const ar of sample.activeRibbons || []) {
      const col = c.ink ? c.pen : ar.ribbon.color || hlCol;
      svg += circle(sample.x, ar.y, 4.6, `fill="${col}" stroke="${c.paper}" stroke-width="1.6"`);
    }
    for (const l of sample.activeLinks || []) {
      const col = linkColor(c, l.kind);
      svg += path(l.d, `fill="none" stroke="${col}" stroke-width="2.2" opacity=".9"`);
    }
    for (const ev of sample.activeEvents || []) {
      svg += circle(ev.at[0], ev.at[1], 8.5, `fill="none" stroke="${hlCol}" stroke-width="2"`);
    }
    svg += pillSVG(sample.readout || sample.primaryLabel, sample.x, yTop - 16, hlCol);
    return group('class="tl-playhead"', svg);
  }

  function arrowSVG(end, angle, color, size = 5.2, pullBack = 7.5) {
    const tipX = end[0] - Math.cos(angle) * pullBack;
    const tipY = end[1] - Math.sin(angle) * pullBack;
    const a1 = angle + Math.PI * 0.82;
    const a2 = angle - Math.PI * 0.82;
    const p1 = `${round(tipX + Math.cos(a1) * size)},${round(tipY + Math.sin(a1) * size)}`;
    const p2 = `${round(tipX + Math.cos(a2) * size)},${round(tipY + Math.sin(a2) * size)}`;
    return path(`M${round(tipX)},${round(tipY)}L${p1}L${p2}Z`, `fill="${color}" stroke="none"`);
  }

  function eventMarkerSVG(c, ev) {
    const [x, y] = ev.at;
    const col = eventColor(c, ev.kind);
    const r = ev.major ? 6.6 : 4.2;
    let out = "";
    // Event uncertainty whisker (PlanningLines style)
    if (ev._xRange && Math.abs(ev._xRange[1] - ev._xRange[0]) > 4) {
      const [rx0, rx1] = ev._xRange;
      out += path(
        `M${round(rx0)} ${round(y)}H${round(rx1)}M${round(rx0)} ${round(y - 3.5)}V${round(y + 3.5)}M${round(rx1)} ${round(y - 3.5)}V${round(y + 3.5)}`,
        `stroke="${col}" stroke-width="1.1" opacity=".72"`,
      );
    }
    // Contested / alternate date ghost anchor
    if (ev._xAlt !== null && ev._xAlt !== undefined && Math.abs(ev._xAlt - x) > 6) {
      const ax = round(ev._xAlt);
      const midX = round((x + ax) / 2);
      const midY = round(y - 12);
      out +=
        path(`M${round(x)} ${round(y)}Q${midX} ${midY} ${ax} ${round(y)}`, `fill="none" stroke="${col}" stroke-width="1" stroke-dasharray="2 2.5" opacity=".75"`) +
        circle(ax, y, 3.6, `fill="${c.paper}" stroke="${col}" stroke-width="1.25" opacity=".82"`);
    }

    if (ev.kind === "apocalypse") {
      let d = "";
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r + 2.6 : r * 0.6;
        d += (i === 0 ? "M" : "L") + `${round(x + Math.cos(ang) * rad)},${round(y + Math.sin(ang) * rad)}`;
      }
      return out + path(d + "Z", `fill="${col}" stroke="${c.paper}" stroke-width="1.3"`) + circle(x, y, 2, `fill="${c.paper}"`);
    }
    if (ev.kind === "divergence" || ev.kind === "convergence" || ev.kind === "paradox" || ev.kind === "jump") {
      const dr = r + 1.3;
      const d = `M${round(x)},${round(y - dr)}L${round(x + dr)},${round(y)}L${round(x)},${round(y + dr)}L${round(x - dr)},${round(y)}Z`;
      return out + path(d, `fill="${c.paper}" stroke="${col}" stroke-width="1.75"`) + circle(x, y, 2.1, `fill="${col}"`);
    }
    if (ev.kind === "discovery" || ev.kind === "revelation") {
      const dr = r + 1.8;
      const ir = r * 0.44;
      const d =
        `M${round(x)},${round(y - dr)}L${round(x + ir)},${round(y - ir)}L${round(x + dr)},${round(y)}` +
        `L${round(x + ir)},${round(y + ir)}L${round(x)},${round(y + dr)}L${round(x - ir)},${round(y + ir)}` +
        `L${round(x - dr)},${round(y)}L${round(x - ir)},${round(y - ir)}Z`;
      return out + path(d, `fill="${col}" stroke="${c.paper}" stroke-width="1.1"`);
    }
    if (ev.kind === "death") {
      return (
        out +
        circle(x, y, r, `fill="${c.paper}" stroke="${col}" stroke-width="1.65"`) +
        path(`M${round(x - 2.5)},${round(y - 2.5)}L${round(x + 2.5)},${round(y + 2.5)}M${round(x + 2.5)},${round(y - 2.5)}L${round(x - 2.5)},${round(y + 2.5)}`, `stroke="${col}" stroke-width="1.35"`)
      );
    }
    if (ev.kind === "birth") {
      return out + circle(x, y, r, `fill="${c.paper}" stroke="${col}" stroke-width="1.65"`) + circle(x, y, r * 0.42, `fill="${col}"`);
    }
    return out + circle(x, y, r, `fill="${col}" stroke="${c.paper}" stroke-width="1.5"`) + (ev.major ? circle(x, y, 2.1, `fill="${c.paper}"`) : "");
  }

  function dateColor(c) {
    if (c.ink) return c.trim;
    return c.dark ? "#c4ddf2" : "#5c3914";
  }

  function renderAxisSVG(c, ax, breaks, crop) {
    if (!ax) return "";
    const dCol = dateColor(c);
    let axSvg =
      path(`M${ax.xLeft} ${ax.y}H${ax.xRight}`, `stroke="${c.axis}" stroke-width="2"`) +
      path(`M${ax.xLeft} ${ax.y + 3.2}H${ax.xRight}`, `stroke="${c.axis}" stroke-width=".55" opacity=".55"`);
    if (ax.label) {
      const { lines, x, y, size, tracking } = layout.axisCaption(ax, crop);
      lines.forEach((line, i) => {
        axSvg += text(line, x, y + i * 11, size, `text-anchor="start" fill="${dCol}" letter-spacing="${tracking}"`);
      });
    }
    const fits = (t) => {
      if (!crop) return true;
      const half = layout.measureText(t.label || "", t.major ? 9.6 : 8.2, { bold: true }) / 2 + 2;
      return t.x - half >= crop[0] && t.x + half <= crop[0] + crop[2];
    };
    for (const t of ax.ticks || []) {
      const th = t.major ? 8 : 4.5;
      axSvg += path(`M${t.x} ${ax.y - th}V${ax.y + th}`, `stroke="${c.axis}" stroke-width="${t.major ? "1.45" : ".9"}"`);
      if (t.break) {
        axSvg +=
          rect(t.x - 7, ax.y - 7, 14, 14, `fill="${c.paper}" stroke="none"`) +
          path(`M${t.x - 5} ${ax.y + 6}L${t.x - 1} ${ax.y - 6}M${t.x + 1} ${ax.y + 6}L${t.x + 5} ${ax.y - 6}`, `stroke="${c.accent}" stroke-width="1.6"`);
      }
      if (t._showLabel !== false && fits(t)) {
        const lblY = ax.isBottom ? ax.y + (t.major ? 16 : 14) : ax.y - (t.major ? 11 : 9);
        axSvg += text(
          t.label,
          t.x,
          lblY,
          t.major ? 9.6 : 8.2,
          `fill="${c.pen}" font-weight="${t.major ? 700 : 600}" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" stroke-opacity=".92"`,
        );
      }
      if (t.sublabel && fits(t)) {
        axSvg += text(t.sublabel, t.x, ax.y + 15.5, 8.0, `fill="${dCol}" font-style="italic"`);
      }
    }
    for (const st of ax.secondaryTicks || []) {
      if (st._showLabel === false || !fits(st)) continue;
      axSvg += text(st.label, st.x, ax.y + 15.5, 8.0, `fill="${dCol}" font-style="italic" opacity=".95"`);
    }
    for (const br of breaks || []) {
      if (br.x === undefined) continue;
      axSvg +=
        rect(br.x - 7, ax.y - 7, 14, 14, `fill="${c.paper}" stroke="none"`) +
        path(`M${br.x - 5} ${ax.y + 6}L${br.x - 1} ${ax.y - 6}M${br.x + 1} ${ax.y + 6}L${br.x + 5} ${ax.y - 6}`, `stroke="${c.accent}" stroke-width="1.6"`);
    }
    return axSvg;
  }

  // ── Standard 3: the engraved chart ──
  // The layout lists paths and words in named inks. Both painters read that
  // list, so the printed plate and the live reader cannot drift apart.
  const FONT_SCALE_TITLE = 27;
  function liftDarkHex(hex, minL = 0.70, minS = 0.58) {
    const clean = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
    const n = parseInt(clean, 16);
    if (!Number.isFinite(n)) return hex;
    const r = ((n >> 16) & 255) / 255;
    const g = ((n >> 8) & 255) / 255;
    const b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let l = (max + min) / 2;
    if (d < 0.01) {
      const v = Math.round(Math.max(l, minL) * 255).toString(16).padStart(2, "0");
      return "#" + v + v + v;
    }
    let h = max === r ? ((g - b) / d + (g < b ? 6 : 0)) / 6 : max === g ? ((b - r) / d + 2) / 6 : ((r - g) / d + 4) / 6;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const l2 = Math.min(Math.max(0.82, minL), Math.max(l, minL));
    const s2 = Math.min(0.82, Math.max(s, minS));
    const q = l2 < 0.5 ? l2 * (1 + s2) : l2 + s2 - l2 * s2;
    const p = 2 * l2 - q;
    const hue2rgb = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return (
      "#" +
      [hue2rgb(h + 1 / 3), hue2rgb(h), hue2rgb(h - 1 / 3)]
        .map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0"))
        .join("")
    );
  }

  function tone(c, name, isText = false) {
    if (!name) return "none";
    if (name === "date") return dateColor(c);
    if (name[0] !== "#") {
      if (c.dark) {
        if (name === "worldHop") return "#d6b8ff";
        if (name === "bandAlt") return "#1b3f66";
        if (name === "band") return "#132e4d";
      }
      return c[name] || c.pen;
    }
    if (c.ink) return c.pen;
    if (!c.dark) return name;
    // Lift dark archival tints in HSL so Blueprint tracks, headings, and accents remain vivid and crisp.
    return liftDarkHex(name, isText ? 0.83 : 0.68, isText ? 0.62 : 0.58);
  }
  const LAYER_SWITCH = { eras: "boundaries", tracks: "terrain", grid: "terrain", spans: "networks", links: "networks", events: "settlements", axis: "ornaments", frame: "ornaments" };

  // What to draw now, with colours and faintness settled for this style.
  function engravedItems(c, geom, data, opts = {}) {
    const disp = opts.displayOpts || null, zoom = opts.zoomRatio ?? 1, region = opts.timelineSlice?.region;
    const dimOf = new Map();
    const faint = (of) => {
      if (!of || of[0] === "cluster") return false;
      if (!dimOf.has(of[1])) dimOf.set(of[1], itemDimmed(of[0], of[1], opts.activeBooks || null, geom));
      return dimOf.get(of[1]);
    };
    const shown = [...titleItems(data, geom), ...geom.engraving].filter((it) => {
      if (it.overlay && !(overlaysMod || AtlasOverlays).isVisible(it.overlay, opts)) return false;
      if (c.layers[it.layer] === false || (disp && disp[LAYER_SWITCH[it.layer]] === false)) return false;
      if ((it.minZoom ?? 1) > zoom || (it.maxZoom !== undefined && zoom >= it.maxZoom)) return false;
      return !region || it.text === undefined || (it.x >= region[0] && it.x <= region[0] + region[2]);
    });
    return shown.map((it) => {
      const isTxt = it.text !== undefined;
      let op = it.op ?? 1;
      let width = it.width;
      let halo = it.halo;
      if (c.dark) {
        if (it.layer === "tracks" && !isTxt && it.fill && it.fill !== "none") {
          op = Math.min(0.48, op * 2.05);
        } else if (it.layer === "tracks" && !isTxt && it.stroke && it.stroke !== "none") {
          op = Math.min(1, op * 1.2);
        } else if (it.layer === "tracks" && isTxt && !geom.ruled) {
          halo = true;
          op = Math.min(1, Math.max(0.95, op * 1.15));
        } else if (it.layer === "links") {
          op = Math.min(1, op * 1.18);
        } else if (it.layer === "grid" || (it.layer === "axis" && op < 0.5)) {
          op = Math.min(0.78, op * 1.75);
          if (width && width < 0.6) width = round(width + 0.15);
        }
      }
      return {
        ...it,
        ...(geom.scene && isTxt ? onScene(c, geom.scene, it) : null),
        fill: isTxt ? tone(c, it.ink || "pen", true) : tone(c, it.fill, false),
        stroke: tone(c, it.stroke, false),
        width,
        halo,
        dash: (c.ink && it.inkDash) || it.dash,
        opacity: round(op * (faint(it.of) ? 0.22 : 1) * 100) / 100,
        weight: it.italic ? 600 : 700,
      };
    }).map((it) => (it.tone ? { ...it, fill: it.tone.fill } : it));
  }

  // Words on a painting are set as a cutaway sets them: in the type of its titles, and dark or
  // pale by the ground under them.
  // The ground does not move, so each is looked at once for each style.
  const TONED = new WeakMap();
  function onScene(c, scene, it) {
    if (!TONED.has(c)) TONED.set(c, new WeakMap());
    const seen = TONED.get(c);
    if (!seen.has(it)) seen.set(it, toned(c, scene, it));
    return seen.get(it);
  }
  function toned(c, scene, it) {
    const st = it.kind ? labels.titleStyle(c, it.kind, it.size, 1) : { fontSize: it.size, tracking: it.tracking, isItalic: it.italic };
    const words = st.upper ? it.text.toUpperCase() : it.text, anchor = it.anchor || "middle";
    return { text: words, size: st.fontSize, italic: st.isItalic, tracking: st.tracking, tone: labels.toneUnder(c, scene.lineGeoms._letter, it.x, it.y, words, st.fontSize * 1.3, 1, anchor, labels.typeWidth(words, st.fontSize, st.isItalic, st.tracking), it.angle) };
  }

  function titleItems(data, geom) {
    // On a painted course the author sets the title too.
    if (!data?.name || geom.course) return [];
    if (geom.ruled) {
      const title = data.name.toUpperCase();
      let size = 26;
      while (size > 14 && layout.measureText(title, size, { tracking: 2.5 }) > 1040) size--;
      return [
        { layer: "frame", d: "M14 14H1386V946H14Z", stroke: "pen", width: 0.9 },
        { layer: "frame", text: title, x: 35, y: 55, size, tracking: 2.5, anchor: "start" },
        ...(data.author ? [{ layer: "frame", text: data.author, x: 1365, y: 55, size: 16, italic: true, anchor: "end" }] : []),
        { layer: "frame", d: "M26 80H1365M26 890H1365", stroke: "pen", width: 0.8 },
      ];
    }
    const name = data.name, note = geom.calendar || data.title || "";
    let size = FONT_SCALE_TITLE;
    while (size > 15 && layout.measureText(name, size, { bold: true, tracking: 0.6 }) > 1060) size -= 0.5;
    const w = layout.measureText(name, size, { bold: true, tracking: 0.6 }) / 2 + 22;
    const rule = `M${round(700 - w)} 36H${round(Math.max(60, 700 - w - 150))}M${round(700 + w)} 36H${round(Math.min(1340, 700 + w + 150))}`;
    const stop = (x) => `M${round(x - 3.5)} 36L${round(x)} 32.5L${round(x + 3.5)} 36L${round(x)} 39.5Z`;
    const frame = geom.scene ? [] : [
      { layer: "frame", d: "M7 7H1393V953H7Z", stroke: "pen", width: 1.5 },
      { layer: "frame", d: "M12 12H1388V948H12Z", stroke: "pen", width: 0.5, op: 0.72 },
    ];
    return [
      ...frame,
      { layer: "frame", text: name, x: 700, y: round(36 + size * 0.33), size, tracking: 0.6, ink: "pen" },
      ...(note ? [{ layer: "frame", text: note, x: 700, y: 67, size: 13.5, italic: true, ink: "date" }] : []),
      { layer: "frame", d: rule, stroke: "pen", width: 0.7 },
      { layer: "frame", d: stop(700 - w) + stop(700 + w), fill: "pen" },
      { layer: "frame", d: "M26 80H1374", stroke: "pen", width: 1.6 },
      { layer: "frame", d: "M26 83.4H1374", stroke: "pen", width: 0.5 },
    ];
  }

  // Word-boundary wrapping shared across SVG & Canvas2D semantic-zoom LOD renderers (zero mid-word cuts).
  function wrapMicro(txt, maxPerLine = 28, maxLines = 2) {
    const str = String(txt || "").trim();
    if (!str) return [];
    if (str.length <= maxPerLine) return [str];
    const words = str.split(/\s+/);
    const lines = [];
    let cur = "";
    for (let wi = 0; wi < words.length; wi++) {
      const w = words[wi];
      if (!cur) {
        cur = w;
      } else if (cur.length + 1 + w.length <= maxPerLine) {
        cur += " " + w;
      } else if (lines.length < maxLines - 1) {
        lines.push(cur);
        cur = w;
      } else {
        const maxLast = maxPerLine + 6;
        if (cur.length + 1 + w.length <= maxLast) {
          cur += " " + w;
        } else {
          if (!cur.endsWith("…")) cur = cur.replace(/[,;:–—-]+$/, "") + "…";
          break;
        }
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function formatLodSublabel(ev, zoom) {
    if (zoom < 2.35) return "";
    let subRaw = ev.date && ev.date.length <= 28 ? ev.date : ev.locator || "";
    if (subRaw && /^Ch\.\s*\d+/i.test(subRaw) && ev.books?.[0]) {
      const bk = ev.books[0].replace(/^(?:The\s+)?(?:Book\s+of\s+the\s+)?/i, "").split(/[\s:’']+/).find((w) => w.length > 2) || "";
      if (bk) subRaw = `${bk}, ${subRaw}`;
    }
    return subRaw.length <= 34 ? subRaw : "";
  }

  // Vector SVG parity for semantic-zoom LOD details & progressive un-culling of resting milestones on zoomed crops.
  function renderTimelineLODSVG(c, geom, opts = {}) {
    const zoom = opts.zoomRatio ?? 1;
    const hasCulledResting = zoom >= 1.35 && (geom.events || []).some((e) => !e._lodDetail && !e._labelBox && !e._clusterNo && !e._hidden && e.at);
    if (zoom <= 1.05 || (!geom.lodEvents?.length && !geom.lodLinks?.length && !hasCulledResting)) return "";
    const disp = opts.displayOpts || null;
    const showEvents = c.layers.events !== false && (!disp || disp.settlements !== false);
    const showLinks = c.layers.links !== false && (!disp || disp.networks !== false);
    const vb = opts.viewBox || opts.box || [0, 0, world[2], world[3]];
    const pad = 44 / zoom;
    const vx0 = vb[0] - pad, vy0 = vb[1] - pad, vx1 = vb[0] + vb[2] + pad, vy1 = vb[1] + vb[3] + pad;
    const activeBooks = opts.activeBooks || null;
    const fs = round(Math.max(2.8, Math.min(11.4, 12.2 / Math.pow(zoom, 0.68))));
    const subFs = round(Math.max(2.2, fs * 0.84));
    const mr = round(Math.max(1.05, 3.8 / Math.pow(zoom, 0.65)));
    const sw = round(Math.max(0.45, 1.05 / Math.pow(zoom, 0.56)));
    let out = "";
    // Keep static zoomed SVG crops free of ambient spaghetti links; draw LOD links only when focused.
    if (showLinks && geom.lodLinks?.length && opts.focusEventIds?.size) {
      const focusSet = opts.focusEventIds;
      let lOut = "";
      for (const l of geom.lodLinks) {
        if ((l._effMinZoom ?? l.minZoom ?? 1) > zoom || !l.d) continue;
        if (!focusSet.has(l.from) && !focusSet.has(l.to)) continue;
        const a = l.fromEv?.at, b = l.toEv?.at;
        if (!a || !b) continue;
        if ((a[0] < vx0 || a[0] > vx1 || a[1] < vy0 || a[1] > vy1) && (b[0] < vx0 || b[0] > vx1 || b[1] < vy0 || b[1] > vy1)) continue;
        const col = linkColor(c, l.kind);
        const dim = itemDimmed("link", l, activeBooks, geom);
        const dash = LINK_META[l.kind]?.dash;
        lOut += path(l.d, `fill="none" stroke="${col}" stroke-width="${round(Math.max(0.5, 1.15 / Math.pow(zoom, 0.55)))}"${dash ? ` stroke-dasharray="${dash.join(" ")}"` : ""} opacity="${dim ? 0.18 : 0.78}"`);
      }
      if (lOut) out += group('data-layer="lod-links"', lOut);
    }
    if (showEvents && (geom.lodEvents?.length || hasCulledResting)) {
      const taken = [];
      const restPad = 2.8 / Math.pow(zoom, 0.55);
      const culledMilestones = [];
      for (const ev of geom.events || []) {
        if (!ev._lodDetail && !ev._hidden) {
          if (ev._labelBox) {
            const b = ev._labelBox;
            if (b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1) {
              taken.push([b[0] - restPad, b[1] - restPad, b[2] + restPad, b[3] + restPad, ev]);
            }
          } else if (zoom >= 1.35 && !ev._clusterNo && ev.at && ev.at[0] >= vx0 && ev.at[0] <= vx1 && ev.at[1] >= vy0 && ev.at[1] <= vy1) {
            culledMilestones.push(ev);
          }
          if (ev.at && ev.at[0] >= vx0 && ev.at[0] <= vx1 && ev.at[1] >= vy0 && ev.at[1] <= vy1) {
            const rr = (ev._r || 5) + 1.8 / Math.pow(zoom, 0.55);
            taken.push([ev.at[0] - rr, ev.at[1] - rr, ev.at[0] + rr, ev.at[1] + rr, ev]);
          }
        }
      }
      for (const sp of geom.spans || []) {
        if (sp._box) {
          const b = sp._box;
          if (b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1) {
            taken.push([b[0] - 4, b[1] - 4, b[2] + 4, b[3] + 4, null]);
          }
        }
      }
      // Reserve track/band heading text so LOD labels never collide with band titles.
      for (const item of geom.engraving || []) {
        if (item.layer !== "tracks" || !item.text) continue;
        const sz = item.size || 11;
        const twEst = layout.measureText(item.text, sz, { bold: true });
        const x0 = item.anchor === "end" ? item.x - twEst : item.anchor === "start" ? item.x : item.x - twEst / 2;
        const b = [x0 - 3, item.y - sz - 2, x0 + twEst + 3, item.y + 4, null];
        if (b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1) taken.push(b);
      }
      // Reserve resting 1x link polylines & reading-2d trajectory lines via Liang-Barsky.
      const linkSegs = [];
      const addSeg = (a, b) => {
        const sx0 = Math.min(a[0], b[0]), sx1 = Math.max(a[0], b[0]);
        const sy0 = Math.min(a[1], b[1]), sy1 = Math.max(a[1], b[1]);
        if (sx1 >= vx0 - 6 && sx0 <= vx1 + 6 && sy1 >= vy0 - 6 && sy0 <= vy1 + 6) {
          linkSegs.push([a[0], a[1], b[0], b[1], sx0, sy0, sx1, sy1]);
        }
      };
      for (const l of geom.links || []) {
        if (l._hidden || l._lodDetail || !l.pts || l.pts.length < 2) continue;
        for (let pi = 1; pi < l.pts.length; pi++) addSeg(l.pts[pi - 1], l.pts[pi]);
      }
      for (const seg of geom.readingSegments || []) {
        if (seg?.[0] && seg?.[1]) addSeg(seg[0], seg[1]);
      }
      const segHitsBox = (b, segPad) => {
        const x0 = b[0] - segPad, y0 = b[1] - segPad, x1 = b[2] + segPad, y1 = b[3] + segPad;
        for (let i = 0; i < linkSegs.length; i++) {
          const s = linkSegs[i];
          if (s[6] < x0 || s[4] > x1 || s[7] < y0 || s[5] > y1) continue;
          const dx = s[2] - s[0], dy = s[3] - s[1];
          let t0 = 0, t1 = 1, hit = true;
          const p = [-dx, dx, -dy, dy];
          const q = [s[0] - x0, x1 - s[0], s[1] - y0, y1 - s[1]];
          for (let k = 0; k < 4; k++) {
            if (Math.abs(p[k]) < 1e-9) { if (q[k] < 0) { hit = false; break; } }
            else {
              const t = q[k] / p[k];
              if (p[k] < 0) { if (t > t1) { hit = false; break; } if (t > t0) t0 = t; }
              else { if (t < t0) { hit = false; break; } if (t < t1) t1 = t; }
            }
          }
          if (hit) return true;
        }
        return false;
      };
      const restObstacles = taken.slice();
      const dotSegPad = Math.max(0.5, 1.8 / Math.pow(zoom, 0.7));
      const lblSegPad = Math.max(0.65, 2.2 / Math.pow(zoom, 0.72));
      const ptBlocked = (px, py) => {
        for (let i = 0; i < restObstacles.length; i++) {
          const t = restObstacles[i];
          if (px >= t[0] && px <= t[2] && py >= t[1] && py <= t[3]) return true;
        }
        return segHitsBox([px - mr, py - mr, px + mr, py + mr], dotSegPad);
      };
      const boxPadX = 2.0 / Math.pow(zoom, 0.6);
      const boxPadY = 1.5 / Math.pow(zoom, 0.6);
      const hitsBox = (b, skipEv = null) => {
        for (let i = 0; i < taken.length; i++) {
          const t = taken[i];
          if (skipEv && t[4] === skipEv) continue;
          if (b[0] < t[2] + boxPadX && b[2] > t[0] - boxPadX && b[1] < t[3] + boxPadY && b[3] > t[1] - boxPadY) return true;
        }
        return segHitsBox(b, lblSegPad);
      };

      const dCol = dateColor(c);
      let eOut = "";

      const placeLabel = (ev, lblFs, isBold, isMilestone, dotR) => {
        const [x, y] = ev.at;
        const era = ev._col;
        const tr = ev._trackObj;
        const cell = tr?._cells?.find((cl) => cl.era === era?.i);
        const minX = era ? era.x0 + 2 : 16;
        const maxX = era ? era.x1 - 2 : 1384;
        const minY = cell ? Math.max(84, cell.box[1] + 2) : tr ? Math.max(84, tr.yTop + 2) : 84;
        const maxY = cell ? Math.min(936, cell.box[3] - 2) : tr ? Math.min(936, tr.yBottom - 2) : 936;
        const rowH = Math.max(12, maxY - minY);
        const rawSubStr = formatLodSublabel(ev, zoom);
        const effSubFs = isMilestone ? round(Math.max(2.4, lblFs * 0.82)) : subFs;
        const rawSubW = rawSubStr ? layout.measureText(rawSubStr, effSubFs, { italic: true }) : 0;
        const gap = dotR + 2.4 / Math.pow(zoom, 0.55);
        const maxShiftY = isMilestone ? Math.min(54, Math.max(28, rowH * 0.82)) : Math.max(26, lblFs * 3.4);
        const attempts = rawSubStr
          ? [
              [26, true],
              [17, true],
              [26, false],
              [17, false],
            ]
          : [
              [26, false],
              [17, false],
            ];
        for (let ai = 0; ai < attempts.length; ai++) {
          const [maxPerLine, useSub] = attempts[ai];
          const lblLines = wrapMicro(ev.name, maxPerLine, 2);
          if (!lblLines.length) continue;
          if (maxPerLine === 17 && lblLines.length === 1) continue;
          const subStr = useSub ? rawSubStr : "";
          const subW = useSub ? rawSubW : 0;
          const tw = Math.max(...lblLines.map((ln) => layout.measureText(ln, lblFs, { bold: isBold })));
          const lineStep = lblFs * 1.15;
          const bw = Math.max(tw, subW) * 1.04 + 2.5;
          const bh = lblLines.length * lineStep + (subStr ? effSubFs * 1.15 : 0);
          const clampLy = (ly) => Math.max(minY + lblFs * 0.9, Math.min(maxY - bh + lblFs * 0.9, ly));
          const baseY = clampLy(y + lblFs * 0.34 - (lblLines.length - 1) * lineStep * 0.4);
          const centeredX = Math.max(minX, Math.min(maxX - bw, x - bw / 2));
          const aboveY = y - gap - bh + lblFs * 0.88;
          const belowY = y + gap + lblFs * 0.92;
          const cands = [
            [x + gap, baseY, "start", x + gap, false],
            [x - gap, baseY, "end", x - gap - bw, false],
            [centeredX, aboveY, "start", centeredX, false],
            [centeredX, belowY, "start", centeredX, false],
            [x + 2, aboveY, "start", x + 2, false],
            [x - 2, aboveY, "end", x - 2 - bw, false],
            [x + 2, belowY, "start", x + 2, false],
            [x - 2, belowY, "end", x - 2 - bw, false],
          ];
          const stemMults = isMilestone ? [1.15, 2.0, 2.9, 3.8] : [1.15, 2.0];
          for (let sm = 0; sm < stemMults.length; sm++) {
            const off = lblFs * stemMults[sm];
            const upY = y - off - (lblLines.length - 1) * lineStep;
            const dnY = y + off + lblFs * 0.5;
            cands.push(
              [x + gap, upY, "start", x + gap, true],
              [x - gap, dnY, "end", x - gap - bw, true],
              [x + gap, dnY, "start", x + gap, true],
              [x - gap, upY, "end", x - gap - bw, true],
              [centeredX, upY, "start", centeredX, true],
              [centeredX, dnY, "start", centeredX, true],
            );
          }
          if (isMilestone) {
            const topY = minY + lblFs * 0.92;
            const botY = maxY - bh + lblFs * 0.85;
            const shR = Math.min(maxX - bw, x + bw * 0.45);
            const shL = Math.max(minX, x - bw * 1.45);
            cands.push(
              [x + gap, topY, "start", x + gap, true],
              [x - gap, topY, "end", x - gap - bw, true],
              [centeredX, topY, "start", centeredX, true],
              [shR, topY, "start", shR, true],
              [shL, topY, "start", shL, true],
              [x + gap, botY, "start", x + gap, true],
              [x - gap, botY, "end", x - gap - bw, true],
              [centeredX, botY, "start", centeredX, true],
              [shR, botY, "start", shR, true],
              [shL, botY, "start", shL, true],
            );
          }
          for (let k = 0; k < cands.length; k++) {
            const [lx, ly, anchor, bx0, stemmed] = cands[k];
            const box = [bx0, ly - lblFs * 0.9, bx0 + bw, ly - lblFs * 0.9 + bh + lblFs * 0.18];
            if (box[0] < minX || box[2] > maxX || box[1] < minY || box[3] > maxY) continue;
            if (Math.abs(ly - y) > maxShiftY) continue;
            if (hitsBox(box, isMilestone ? ev : null)) continue;
            return { lx, ly, anchor, stemmed, box, lblLines, lineStep, subStr, effSubFs };
          }
        }
        return null;
      };

      const emitPlacedText = (ev, placed, lblFs, isBold, alpha) => {
        const [x, y] = ev.at;
        const { lx, ly, anchor, stemmed, lblLines, lineStep, subStr, effSubFs } = placed;
        if (stemmed) {
          eOut += path(`M${round(x)} ${round(y)}L${round(lx)} ${round(ly - lblFs * 0.3)}`, `fill="none" stroke="${c.grid}" stroke-width="${round(sw * 0.55)}" opacity="${round(alpha * 0.6)}"`);
        }
        const weightAttr = isBold ? ' font-weight="700"' : ' font-weight="600"';
        for (let li = 0; li < lblLines.length; li++) {
          eOut += text(lblLines[li], round(lx), round(ly + li * lineStep), lblFs, `text-anchor="${anchor}" fill="${c.pen}"${weightAttr} paint-order="stroke" stroke="${c.paper}" stroke-width="${round(Math.max(0.9, lblFs * 0.26))}" stroke-opacity=".9" opacity="${alpha}"`);
        }
        if (subStr) {
          const subY = round(ly + (lblLines.length - 1) * lineStep + effSubFs * 1.18);
          eOut += text(subStr, round(lx), subY, effSubFs, `text-anchor="${anchor}" fill="${dCol}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="${round(Math.max(0.7, effSubFs * 0.24))}" stroke-opacity=".86" opacity="${alpha}"`);
        }
      };

      // Priority 0: Un-cull LOD-0 resting milestones whose resting _labelBox was culled (e.g. reading-2d) ahead of LOD-1/2 beats!
      if (culledMilestones.length) {
        culledMilestones.sort((a, b) => Number(b.major || 0) - Number(a.major || 0) || a.t - b.t);
        for (const ev of culledMilestones) {
          const dim = itemDimmed("event", ev, activeBooks, geom);
          const alpha = round(Math.min(1, 0.55 + (zoom - 1.35) / 0.45) * (dim ? 0.22 : 1));
          const mFs = round(Math.min(12.5, fs * (ev.major ? 1.18 : 1.08)));
          const placed = placeLabel(ev, mFs, true, true, ev._r || (ev.major ? 5.2 : 4.0));
          if (!placed) continue;
          taken.push([...placed.box, ev]);
          emitPlacedText(ev, placed, mFs, true, alpha);
        }
      }

      // Priority 1 & 2: Semantic-zoom LOD-1 and LOD-2 beats
      const dotCell = Math.max(2, 8.5 / Math.pow(zoom, 0.68));
      const minDotDistSq = dotCell * dotCell;
      const dotGrid = new Map();
      const dotTooClose = (px, py) => {
        const gx = Math.floor(px / dotCell), gy = Math.floor(py / dotCell);
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const b = dotGrid.get(((gx + ox) << 16) ^ (gy + oy));
            if (!b) continue;
            for (let i = 0; i < b.length; i += 2) {
              const dx = b[i] - px, dy = b[i + 1] - py;
              if (dx * dx + dy * dy < minDotDistSq) return true;
            }
          }
        }
        return false;
      };
      const addDot = (px, py) => {
        const k = (Math.floor(px / dotCell) << 16) ^ Math.floor(py / dotCell);
        let b = dotGrid.get(k);
        if (!b) dotGrid.set(k, (b = []));
        b.push(px, py);
      };
      const elig = (geom.lodEvents || [])
        .filter((ev) => ev.at && (ev._effMinZoom ?? ev.minZoom ?? 1) <= zoom && ev.at[0] >= vx0 && ev.at[0] <= vx1 && ev.at[1] >= vy0 && ev.at[1] <= vy1)
        .sort((a, b) => (a._effMinZoom ?? 2) - (b._effMinZoom ?? 2) || Number(b._rawMajor || 0) - Number(a._rawMajor || 0) || a.t - b.t);
      for (const ev of elig) {
        const [x, y] = ev.at;
        if (ptBlocked(x, y)) continue;
        if (hitsBox([x - mr - 1, y - mr - 1, x + mr + 1, y + mr + 1])) continue;
        const dim = itemDimmed("event", ev, activeBooks, geom);
        const alpha = round(Math.min(1, 0.35 + (zoom - (ev._effMinZoom ?? 1.5)) / 0.45) * (dim ? 0.22 : 1));
        const col = eventColor(c, ev.kind);
        const dotR = ev._rawMajor ? round(mr * 1.15) : mr;
        const placed = placeLabel(ev, fs, Boolean(ev._rawMajor), false, dotR);
        if (!placed && dotTooClose(x, y)) continue;
        addDot(x, y);
        taken.push([x - dotR - 1.2, y - dotR - 1.2, x + dotR + 1.2, y + dotR + 1.2, ev]);
        const dotAlpha = placed ? alpha : round(alpha * (c.dark ? 0.78 : 0.65));
        if (ev.kind === "jump" || ev.kind === "paradox") {
          const dr = round(dotR * 1.25);
          eOut += path(`M${x} ${round(y - dr)}L${round(x + dr)} ${y}L${x} ${round(y + dr)}L${round(x - dr)} ${y}Z`, `fill="${c.paper}" stroke="${col}" stroke-width="${round(dotR * 0.42)}" opacity="${dotAlpha}"`);
        } else if (ev.kind === "death") {
          eOut += path(`M${x} ${round(y - dotR * 1.25)}V${round(y + dotR * 1.35)}M${round(x - dotR * 0.8)} ${round(y - dotR * 0.4)}H${round(x + dotR * 0.8)}`, `fill="none" stroke="${col}" stroke-width="${round(dotR * 0.46)}" opacity="${dotAlpha}"`);
        } else {
          eOut += circle(x, y, dotR, `fill="${col}" stroke="${c.paper}" stroke-width="${round(dotR * 0.35)}" opacity="${dotAlpha}"`);
        }
        if (placed) {
          taken.push([...placed.box, ev]);
          emitPlacedText(ev, placed, fs, Boolean(ev._rawMajor), alpha);
        }
      }
      if (eOut) out += group('data-layer="lod-events"', eOut);
    }
    return out;
  }

  function renderEngraved(c, geom, data, opts) {
    let out = geom.scene ? elevation(c, data.geography, geom.scene, data, opts) : rect(0, 0, world[2], world[3], `fill="${c.paper}"`), layer = null, run = "";
    const flush = () => { if (run) out += group(`data-layer="${layer}"`, run); run = ""; };
    for (const it of engravedItems(c, geom, data, opts)) {
      if (it.layer !== layer) { flush(); layer = it.layer; }
      const op = it.opacity < 1 ? ` opacity="${it.opacity}"` : "";
      if (it.text !== undefined) {
        run += text(it.text, it.x, it.y, it.size,
          `${it.anchor ? `text-anchor="${it.anchor}" ` : ""}${it.angle ? `transform="rotate(${it.angle} ${it.x} ${it.y})" ` : ""}fill="${it.fill}"${it.italic ? ' font-style="italic"' : ""}${it.tracking ? ` letter-spacing="${round(it.tracking)}"` : ""}` +
          (it.tone ? ` paint-order="stroke" stroke="${it.tone.halo}" stroke-width="${it.tone.haloWidth}" stroke-opacity="${it.tone.haloOpacity}"` : it.halo ? ` paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" stroke-opacity=".8"` : "") + op);
      } else {
        const line = it.stroke === "none" ? "" : ` stroke="${it.stroke}" stroke-width="${round(it.width)}"${it.dash ? ` stroke-dasharray="${it.dash.join(" ")}"` : ""}`;
        run += path(it.d, `fill="${it.fill}"${line}${op}`);
      }
    }
    flush();
    if (!geom.ruled && (opts?.zoomRatio ?? 1) > 1.05) out += renderTimelineLODSVG(c, geom, opts);
    if (opts.playhead) out += renderPlayheadSVG(c, geom, opts.playhead);
    return out;
  }

  // The same list on a canvas. path2D lets the caller keep its own cache.
  function paintEngraved(ctx, c, geom, data, opts = {}, path2D = (d) => new Path2D(d)) {
    ctx.save();
    if (!geom.scene) {
      ctx.fillStyle = c.paper;
      ctx.fillRect(0, 0, world[2], world[3]);
    }
    ctx.lineJoin = "round";
    // Round ends would close the gaps of a dashed line.
    ctx.lineCap = "butt";
    ctx.textBaseline = "alphabetic";
    const spaced = "letterSpacing" in ctx;
    for (const it of engravedItems(c, geom, data, opts)) {
      ctx.globalAlpha = it.opacity;
      if (it.text !== undefined) {
        ctx.font = `${it.italic ? "italic " : ""}${c.font.weight} ${it.size}px ${c.font.face}`;
        ctx.textAlign = it.anchor === "start" ? "left" : it.anchor === "end" ? "right" : "center";
        if (spaced) ctx.letterSpacing = `${it.tracking || 0}px`;
        let { x, y } = it;
        if (it.angle) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((it.angle * Math.PI) / 180);
          x = y = 0;
        }
        if (it.halo || it.tone) {
          ctx.strokeStyle = it.tone?.halo || c.paper;
          ctx.lineWidth = it.tone?.haloWidth || 2.6;
          if (it.tone) ctx.globalAlpha = it.opacity * it.tone.haloOpacity;
          ctx.setLineDash([]);
          ctx.strokeText(it.text, x, y);
          ctx.globalAlpha = it.opacity;
        }
        ctx.fillStyle = it.fill;
        ctx.fillText(it.text, x, y);
        if (it.angle) ctx.restore();
        continue;
      }
      const shape = path2D(it.d);
      if (it.fill !== "none") { ctx.fillStyle = it.fill; ctx.fill(shape); }
      if (it.stroke !== "none") {
        ctx.strokeStyle = it.stroke;
        ctx.lineWidth = it.width;
        ctx.setLineDash(it.dash || []);
        ctx.stroke(shape);
      }
    }
    ctx.restore();
  }

  function grain(c, data, opts) {
    if (!c.layers.texture || opts.displayOpts?.terrain === false || !data?.assets?.grain) return "";
    return `<defs><pattern id="tGrain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256" opacity=".32"/></pattern>` +
      `<radialGradient id="tFade"><stop offset="72%" stop-color="${c.fade}" stop-opacity="0"/><stop offset="100%" stop-color="${c.fade}" stop-opacity=".1"/></radialGradient></defs>` +
      rect(0, 0, world[2], world[3], 'fill="url(#tGrain)"') + rect(0, 0, world[2], world[3], 'fill="url(#tFade)"');
  }

  function render(c, geo, geom, data, opts = {}) {
    if (geom.engraving) return renderEngraved(c, geom, data, opts) + (geom.scene || geom.ruled ? "" : grain(c, data, opts));
    const disp = opts.displayOpts || null;
    const crop = opts.timelineSlice?.plot;
    const region = opts.timelineSlice?.region;
    const inColumn = (x) => !region || (x >= region[0] && x <= region[0] + region[2]);
    const zoomRatio = opts.zoomRatio ?? 1;
    const activeBooks = opts.activeBooks || null;
    const showEras = c.layers.eras && (!disp || disp.boundaries !== false);
    const showTracks = c.layers.tracks && (!disp || disp.terrain !== false);
    const showGrid = c.layers.grid && (!disp || disp.terrain !== false);
    const showSpans = c.layers.spans && (!disp || disp.networks !== false);
    const showLinks = c.layers.links && (!disp || disp.networks !== false);
    const showEvents = c.layers.events && (!disp || disp.settlements !== false);
    const showAxis = c.layers.axis && (!disp || disp.ornaments !== false);
    const showAnns = c.layers.annotations && (!disp || disp.titles !== false);

    let defs = "";
    let out = rect(0, 0, world[2], world[3], `fill="${c.paper}"`);

    // Contested-era or stasis diagonal hatch pattern
    if (geom.eras?.some((e) => e.kind === "contested") || geom.dilationMarkers?.some((d) => d.kind === "stasis")) {
      defs += `<pattern id="tContested" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12L12 0M-3 3L3 -3M9 15L15 9" stroke="${c.grid}" stroke-width=".6" opacity=".28"/></pattern>`;
    }

    // Empty-state graceful archival card when combined dynamic filters match 0 events
    if (geom.emptyState) {
      const cx = round((geom.plotLeft + geom.plotRight) / 2);
      const cy = 480;
      const msg = geom.emptyState.reason || "No events match the active view filter.";
      const bw = Math.min(540, Math.max(280, round(layout.measureText(msg, 11) + 48)));
      out += group(
        "",
        rect(round(cx - bw / 2), cy - 34, bw, 68, `rx="6" fill="${c.track}" stroke="${c.trim}" stroke-width="1.2"`) +
          text("FILTERED VIEW", cx, cy - 10, 8.2, `fill="${c.trim}" letter-spacing="1.2" font-weight="700"`) +
          text(msg, cx, cy + 12, 10.6, `fill="${c.pen}" font-style="italic"`),
      );
      return out;
    }

    // 0. Dedicated Cycle Highway Channels, Reading Jump Channel, OR Warp Dilation Membrane
    if (geom.channels) {
      const chFill = c.channel || c.band;
      let chSvg = "";
      for (const [label, bounds] of [
        [geom.channels.topLabel || "BACKWARD & LOOPS", geom.channels.top],
        [geom.channels.bottomLabel || "LEAPS & BREACHES", geom.channels.bottom],
      ]) {
        if (!bounds) continue;
        const [y0, y1] = bounds;
        chSvg += rect(geom.railLeft, y0, geom.plotRight - geom.railLeft, y1 - y0, `rx="4" fill="${chFill}" opacity="${c.dark ? ".75" : ".65"}" stroke="${c.grid}" stroke-width=".65" stroke-dasharray="3 3"`);
        chSvg += text(label, geom.railLeft + 8, round((y0 + y1) / 2 + 3), 7.2, `text-anchor="start" fill="${c.trim}" letter-spacing=".8" opacity=".88"`);
      }
      out += group("", chSvg);
    }

    if (geom.readingChannel && geom.readingArcs?.length) {
      const [ry0, ry1] = geom.readingChannel;
      let rjSvg = rect(geom.railLeft, ry0, geom.plotRight - geom.railLeft, ry1 - ry0, `rx="4" fill="${c.channel || c.band}" opacity="${c.dark ? ".72" : ".62"}" stroke="${c.grid}" stroke-width=".65" stroke-dasharray="3 3"`);
      rjSvg += text("READING ORDER JUMPS", geom.railLeft + 8, round((ry0 + ry1) / 2 + 3), 7.0, `text-anchor="start" fill="${c.trim}" letter-spacing=".8" opacity=".88"`);
      for (const ra of geom.readingArcs) {
        const meta = LINK_META[ra.kind] || LINK_META["time-jump"];
        const col = linkColor(c, ra.kind);
        const da = meta.dash ? ` stroke-dasharray="${meta.dash.join(" ")}"` : "";
        rjSvg += path(ra.d, `fill="none" stroke="${c.paper}" stroke-width="${round(meta.width + 2.2)}" opacity=".72"`);
        rjSvg += path(ra.d, `fill="none" stroke="${col}" stroke-width="${meta.width}" opacity=".84"${da}`);
        if (meta.arrow && ra.end) rjSvg += arrowSVG(ra.end, ra.angle, col, 4.6, 2.5);
        if (meta.glyph && ra.mid) {
          rjSvg += circle(ra.mid[0], ra.mid[1], 5.2, `fill="${c.paper}" stroke="${col}" stroke-width="1"`) + text(meta.glyph, ra.mid[0], ra.mid[1] + 2.5, 7.2, `fill="${col}"`);
        }
      }
      out += group("", rjSvg);
    }

    if (geom.warpMeta?.mode === "dilation") {
      const wm = geom.warpMeta;
      const mh = wm.membraneBot - wm.membraneTop;
      let wSvg = rect(geom.railLeft, wm.membraneTop, geom.plotRight - geom.railLeft, mh, `rx="4" fill="${c.channel || c.band}" opacity="${c.dark ? ".72" : ".58"}" stroke="${c.grid}" stroke-width=".65" stroke-dasharray="3 3"`);
      wSvg += text("TIME DILATION", geom.railLeft + 8, round((wm.membraneTop + wm.membraneBot) / 2 - 4), 7.6, `text-anchor="start" fill="${c.trim}" letter-spacing=".9"`);
      wSvg += text("& PORTAL MEMBRANE", geom.railLeft + 8, round((wm.membraneTop + wm.membraneBot) / 2 + 7), 7.0, `text-anchor="start" fill="${c.trim}" font-style="italic" opacity=".85"`);
      if (wm.emptyAxisNote) {
        wSvg += text(wm.emptyAxisNote, round((geom.plotLeft + geom.plotRight) / 2), round(wm.aTop + 62), 8.6, `fill="${c.trim}" font-style="italic" opacity=".88"`);
      }
      // Draw warp correspondence bands & portal chords
      for (const cw of geom.correspondences || []) {
        const col = cw.kind === "portal" ? c.worldHop || c.accent : c.jump || c.trim;
        if (cw.kind === "dilation-band") {
          wSvg += path(cw.d, `fill="${col}" fill-opacity="${c.ink ? ".09" : c.dark ? ".18" : ".14"}" stroke="${col}" stroke-width="1" stroke-opacity=".55"`);
        } else {
          wSvg += path(cw.d, `fill="none" stroke="${col}" stroke-width="1.65" stroke-dasharray="5 3" opacity=".82"`);
        }
      }
      out += group("", wSvg);
    }

    // 0.5 Polar Clock Dial (`clock-dial` projection!)
    if (geom.dialMeta) {
      const dm = geom.dialMeta;
      const isDiurnal = dm.format === "HH:MM";
      const dCol = dateColor(c);
      let dSvg = "";
      // Prologue archive sidebar
      if (dm.prologueBox) {
        const pb = dm.prologueBox;
        dSvg += rect(pb.x, pb.y, pb.w, pb.h, `rx="5" fill="${c.bandAlt}" opacity="${c.dark ? ".42" : ".38"}" stroke="${c.grid}" stroke-width=".7"`);
        dSvg += rect(pb.x, pb.y, pb.w, 3, `fill="${c.trim}" opacity=".85"`);
        dSvg += text(String(pb.label || "Memory & Past").toUpperCase(), round(pb.x + pb.w / 2), pb.y + 18, 8.2, `fill="${c.pen}" font-weight="700" letter-spacing=".8"`);
        if (pb.dates) dSvg += text(pb.dates, round(pb.x + pb.w / 2), pb.y + 30, 7.6, `fill="${dCol}" font-style="italic"`);
        // Dashed retrograde chords from prologue events toward dial left rim
        for (const ev of geom.events || []) {
          if (!ev._isPrologueDial) continue;
          dSvg += path(`M${ev.at[0] + 6} ${ev.at[1]}Q${round((ev.at[0] + dm.cx - dm.bezelR1) / 2)} ${ev.at[1]} ${round(dm.cx - dm.bezelR1 - 4)} ${round(dm.cy)}`, `fill="none" stroke="${c.retrograde || c.trim}" stroke-width=".9" stroke-dasharray="3 3" opacity=".42"`);
        }
      }
      // Outer Phase Bezel Wedges
      for (let pi = 0; pi < (dm.phaseArcs || []).length; pi++) {
        const ph = dm.phaseArcs[pi];
        const phFill = ph.tint ? ph.tint : isDiurnal ? phaseColor(c, ph.tone) : pi % 2 ? c.bandAlt : c.band;
        const phOp = ph.tint ? (c.dark ? ".28" : ".24") : isDiurnal ? (c.dark ? ".86" : ".82") : ".62";
        dSvg += path(ph.d, `fill="${phFill}" fill-opacity="${phOp}" stroke="${c.grid}" stroke-width=".7"`);
        if (ph.label && ph.labelAt) {
          dSvg += text(ph.label.toUpperCase(), ph.labelAt[0], round(ph.labelAt[1] + 2.8), 7.2, `fill="${c.pen}" font-weight="700" letter-spacing=".6" paint-order="stroke" stroke="${c.paper}" stroke-width="2.2"`);
        }
      }
      // Concentric Annular Track Rings
      for (let ri = 0; ri < (dm.rings || []).length; ri++) {
        const rg = dm.rings[ri];
        const fill = rg.tint || (ri % 2 ? c.track : c.band);
        const op = rg.tint ? (c.dark ? ".14" : ".12") : c.dark ? ".32" : ".36";
        dSvg += path(rg.d, `fill="${fill}" fill-opacity="${op}" stroke="${rg.tint || c.trackBorder}" stroke-width=".85" stroke-opacity=".58"`);
        const lx = round(dm.cx + Math.cos(dm.startRad - 0.05) * rg.rMid);
        const ly = round(dm.cy + Math.sin(dm.startRad - 0.05) * rg.rMid);
        dSvg += text(rg.label, lx, ly, 7.2, `fill="${c.trim}" font-weight="700" paint-order="stroke" stroke="${c.paper}" stroke-width="2.4"`);
      }
      // Radial Chimes & Synchrony Alignment Spokes
      for (const ch of dm.chimes || []) {
        dSvg += path(`M${ch.p0[0]} ${ch.p0[1]}L${ch.p1[0]} ${ch.p1[1]}`, `stroke="${c.synchrony || c.accent}" stroke-width="${ch.major ? "1.1" : ".6"}" opacity="${ch.major ? ".48" : ".25"}"`);
      }
      for (const sp of dm.radialSpokes || []) {
        const syCol = c.synchrony || c.accent;
        dSvg += path(`M${sp.p0[0]} ${sp.p0[1]}L${sp.p1[0]} ${sp.p1[1]}`, `stroke="${syCol}" stroke-width="2" stroke-dasharray="${sp.kind === "near-miss" ? "4 3" : "none"}" opacity=".78"`);
        dSvg += circle(sp.p0[0], sp.p0[1], 3.2, `fill="${syCol}"`) + circle(sp.p1[0], sp.p1[1], 3.2, `fill="${syCol}"`);
      }
      // Radial Ticks
      for (const tk of dm.ticks || []) {
        dSvg += path(`M${tk.p0[0]} ${tk.p0[1]}L${tk.p1[0]} ${tk.p1[1]}`, `stroke="${c.axis}" stroke-width="${tk.major ? "1.4" : ".85"}"`);
        dSvg += text(tk.label, tk.labelAt[0], round(tk.labelAt[1] + 2.8), tk.major ? 8.6 : 7.6, `fill="${c.pen}" font-weight="${tk.major ? 700 : 600}" paint-order="stroke" stroke="${c.paper}" stroke-width="2.4"`);
      }
      // Inner Hub Medallion
      dSvg += circle(dm.cx, dm.cy, dm.rInner - 10, `fill="${c.track}" fill-opacity=".95" stroke="${c.pen}" stroke-width="1.2"`);
      dSvg += circle(dm.cx, dm.cy, dm.rInner - 14, `fill="none" stroke="${c.trim}" stroke-width=".65" opacity=".75"`);
      const hubHdr = layout.fitColumnHeader(dm.title || "Clock Dial", (dm.rInner - 18) * 1.8, 8.6, 6.6);
      hubHdr.lines.forEach((ln, li) => {
        dSvg += text(ln, dm.cx, round(dm.cy - ((hubHdr.lines.length - 1) * 5) + li * 10 + 3), hubHdr.fontSize, `fill="${c.pen}" font-weight="700" letter-spacing="${hubHdr.tracking}"`);
      });
      // Concentric Arc Duration Spans
      if (showSpans) {
        for (const s of geom.spans || []) {
          if (!s._arcD) continue;
          const col = !c.ink && s.tint ? s.tint : s.kind === "war" ? c.accent : s.kind === "hibernation" ? c.jump : c.trim;
          dSvg += path(s._arcD, `fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity="${itemDimmed("span", s, activeBooks, geom) ? ".18" : ".38"}"`);
        }
      }
      out += group("", dSvg);
    }

    // 1. Vertical Era Columns (or Clock Sky Phase Band + Prologue Margin)
    if (geom.clockMeta) {
      const cm = geom.clockMeta;
      const isDiurnal = cm.format === "HH:MM";
      const dCol = dateColor(c);
      let ckSvg = "";
      if (cm.proj?.hasPrologue) {
        const px0 = cm.proj.proX0, pw = cm.proj.proX1 - px0;
        ckSvg += rect(px0, cm.phaseTop, pw, 922 - cm.phaseTop, `fill="${c.bandAlt}" opacity="${c.dark ? ".42" : ".38"}"`);
        ckSvg += rect(px0, cm.phaseTop, pw, 2.8, `fill="${c.trim}" opacity=".8"`);
        const pHdr = layout.fitColumnHeader(cm.prologue.label || "Prologue", pw, 8.2, 6.6);
        pHdr.lines.forEach((ln, li) => {
          ckSvg += text(ln, round(px0 + pw / 2), cm.phaseTop + 12 + li * 9.5, pHdr.fontSize, `fill="${c.pen}" letter-spacing="${pHdr.tracking}"`);
        });
        if (cm.prologue.dates) {
          ckSvg += text(cm.prologue.dates, round(px0 + pw / 2), cm.phaseBot + 16, 8.0, `fill="${dCol}" font-style="italic"`);
        }
      }
      const phases = cm.phases || [];
      for (let pi = 0; pi < phases.length; pi++) {
        const ph = phases[pi];
        const w = Math.max(4, ph.x1 - ph.x0);
        // Only apply diurnal dawn/dusk/night sky tinting on true HH:MM clocks (unless an explicit tint was authored!)
        const phFill = ph.tint
          ? ph.tint
          : isDiurnal
            ? phaseColor(c, ph.tone)
            : pi % 2
              ? c.bandAlt
              : c.band;
        const phOp = ph.tint ? (c.dark ? ".24" : ".22") : isDiurnal ? (c.dark ? ".88" : ".82") : c.dark ? ".62" : ".58";
        ckSvg += rect(ph.x0, cm.phaseTop, w, cm.phaseBot - cm.phaseTop, `fill="${phFill}" stroke="${c.grid}" stroke-width=".5" opacity="${phOp}"`);
        if (!isDiurnal) {
          ckSvg += rect(ph.x0, cm.phaseTop, w, 2.6, `fill="${ph.tint || c.trim}" opacity=".82"`);
        }
        if (inColumn((ph.x0 + ph.x1) / 2)) {
          ckSvg += text(ph.label.toUpperCase(), round((ph.x0 + ph.x1) / 2), round(cm.phaseTop + 15.5), 7.8, `fill="${c.pen}" letter-spacing=".9"`);
        }
      }
      out += group("", ckSvg);
    } else if (showEras && geom.eras.length) {
      let eraSvg = "";
      for (let i = 0; i < geom.eras.length; i++) {
        const era = geom.eras[i];
        const top = era.yTop ?? 72;
        const bot = era.yBottom ?? 922;
        const w = Math.max(4, era.xRight - era.xLeft);
        const h = bot - top;
        const fill = era.tint || (i % 2 ? c.bandAlt : c.band);
        const op = era.tint ? (c.dark ? ".15" : ".13") : c.ink ? ".32" : c.dark ? ".44" : ".40";
        eraSvg += rect(era.xLeft, top, w, h, `fill="${fill}" opacity="${op}"`);
        if (era.kind === "contested") {
          eraSvg += rect(era.xLeft, top, w, h, `fill="url(#tContested)"`);
        }
        const topBarCol = era.kind === "apocalypse" ? c.loop : era.kind === "dilation" ? c.worldHop : era.tint || c.trim;
        eraSvg += rect(era.xLeft, top, w, 3.0, `fill="${topBarCol}" opacity="${c.ink ? ".7" : ".85"}"`);
        eraSvg += path(`M${era.xLeft} ${top}V${bot}M${era.xRight} ${top}V${bot}`, `stroke="${c.grid}" stroke-width=".6" stroke-dasharray="${era.kind === "dilation" ? "4 3" : "none"}" opacity=".42"`);
      }
      out += group("", eraSvg);
    }

    // 2. Horizontal Swimlane Tracks (with Dedicated Left Rail Gutter in v2!)
    if (showTracks && geom.tracks.length && geom.warpMeta?.mode !== "narrative" && !geom.dialMeta) {
      let trSvg = "";
      for (let i = 0; i < geom.tracks.length; i++) {
        const tr = geom.tracks[i];
        const xL = tr.xLeft ?? geom.plotLeft;
        const xR = tr.xRight ?? geom.plotRight;
        const h = tr.yBottom - tr.yTop;
        const fill = tr.tint || c.track;
        const op = tr.tint ? (c.dark ? ".12" : ".10") : c.ink ? ".22" : c.dark ? ".32" : ".36";
        const accent = !c.ink && tr.tint ? tr.tint : c.trim;

        // Plot track band
        trSvg += rect(xL, tr.yTop, xR - xL, h, `rx="4" fill="${fill}" opacity="${op}"`);
        trSvg += rect(xL, tr.yTop, xR - xL, h, `rx="4" fill="none" stroke="${tr.tint || c.trackBorder}" stroke-width=".8" opacity=".5"`);
        const spineY = tr._spineY ?? round((tr.yTop + tr.yBottom) / 2);
        if (geom.archetype !== "braid") {
          trSvg += path(`M${xL + 6} ${spineY}H${xR - 6}`, `stroke="${c.grid}" stroke-width=".55" stroke-dasharray="3 4" opacity=".4"`);
        }

        // Dedicated Left Rail Card (zero overlap with Era 0 events!)
        if (geom.isV2) {
          const rw = geom.railRight - geom.railLeft;
          trSvg += rect(geom.railLeft, tr.yTop, rw, h, `rx="4" fill="${c.track}" fill-opacity=".92" stroke="${tr.tint || c.trackBorder}" stroke-width=".8" opacity=".75"`);
          trSvg += rect(geom.railLeft, tr.yTop, 4.5, h, `rx="2" fill="${accent}" opacity=".9"`);
          const lblLines = tr._railLabel || [tr.label.toUpperCase()];
          const subLines = tr._railSub || [];
          const rfz = tr._railFontSize || 8.0;
          const rtr = tr._railTracking ?? 0.5;
          const lStep = round(rfz + 1.8);
          const totalTextH = lblLines.length * lStep + subLines.length * 8.4;
          let ty = round(tr.yTop + Math.max(12, (h - totalTextH) / 2 + rfz));
          for (const ln of lblLines) {
            trSvg += text(ln, geom.railLeft + 10, ty, rfz, `text-anchor="start" fill="${c.pen}" font-weight="700" letter-spacing="${rtr}"`);
            ty += lStep;
          }
          for (const sl of subLines) {
            trSvg += text(sl, geom.railLeft + 10, ty, 7.0, `text-anchor="start" fill="${c.trim}" font-style="italic" opacity=".9"`);
            ty += 8.4;
          }
        } else {
          trSvg += rect(xL, tr.yTop, 5, h, `rx="2" fill="${accent}" opacity=".88"`);
          trSvg += text(tr.label.toUpperCase(), xL + 12, tr.yTop + 15, 9, `text-anchor="start" fill="${c.pen}" letter-spacing="1"`);
          if (tr.sublabel) {
            trSvg += text(tr.sublabel, xL + 12, tr.yTop + 26, 7.6, `text-anchor="start" fill="${c.trim}" font-style="italic" opacity=".9"`);
          }
        }
      }
      out += group("", trSvg);
    }

    // 3. Vertical Tick Gridlines, Clock Chimes, Harmonic Guides & Scale-Break Discontinuity Veils
    if (showGrid && !geom.dialMeta) {
      let gridSvg = "";
      if (geom.axis?.ticks?.length) {
        const y0 = geom.axis.isBottom ? 114 : geom.axis.y;
        const y1 = geom.axis.isBottom ? geom.axis.y : geom.channels?.bottom ? geom.channels.bottom[0] - 8 : geom.warpMeta?.mode === "dilation" ? geom.warpMeta.aBot : 920;
        let gd = "";
        for (const t of geom.axis.ticks) gd += `M${t.x} ${y0}V${y1}`;
        gridSvg += path(gd, `fill="none" stroke="${c.grid}" stroke-width=".5" stroke-dasharray="2.5 4" opacity="${c.dark ? ".30" : ".26"}"`);
      }
      // Cycle Periodic Harmonic Guides (e.g. Dark 33-year cycle)
      for (const ha of geom.harmonicArcs || []) {
        gridSvg += path(`M${ha.x} ${ha.y0}V${ha.y1}`, `stroke="${c.loop || c.accent}" stroke-width=".95" stroke-dasharray="2 3.5" opacity=".42"`);
        if (ha.label) {
          gridSvg += text(ha.label, ha.x, ha.y0 + 10, 7.0, `fill="${c.loop || c.accent}" font-weight="700" opacity=".78"`);
        }
      }
      // Clock Chimes
      if (geom.clockMeta?.chimes?.length) {
        for (const ch of geom.clockMeta.chimes) {
          gridSvg += path(`M${ch.x} ${geom.clockMeta.phaseBot}V920`, `stroke="${c.synchrony || c.accent}" stroke-width="${ch.major ? ".95" : ".55"}" opacity="${ch.major ? ".45" : ".25"}"`);
          if (ch.major) {
            const cy = geom.clockMeta.phaseBot + 6;
            gridSvg += path(`M${ch.x} ${cy - 3.5}L${ch.x + 3.5} ${cy}L${ch.x} ${cy + 3.5}L${ch.x - 3.5} ${cy}Z`, `fill="${c.synchrony || c.accent}" opacity=".85"`);
          }
        }
      }
      // Vertical Discontinuity Veils at scale breaks
      for (const { x, y0, y1, ys } of geom.trackBreaks || []) {
        gridSvg +=
          rect(x - 7, y0, 14, y1 - y0, `fill="${c.paper}" opacity=".86"`) +
          path(`M${x - 7} ${y0}V${y1}M${x + 7} ${y0}V${y1}`, `stroke="${c.grid}" stroke-width=".9" stroke-dasharray="3 3" opacity=".65"`);
        for (const y of ys) {
          gridSvg += path(`M${x - 5} ${y + 6}L${x - 1} ${y - 6}M${x + 1} ${y + 6}L${x + 5} ${y - 6}`, `stroke="${c.accent}" stroke-width="1.4" opacity=".72"`);
        }
      }
      out += group("", gridSvg);
    }

    // 3.4 Continuous Reading Ribbon (warp:narrative reading-order swimlanes) & Dilation Markers (`clock-a` / `clock-b`)
    if (geom.storyCurve?.length && geom.warpMeta?.mode !== "narrative") {
      let scSvg = "";
      for (const seg of geom.storyCurve) {
        const col = seg.slope === "flashback" ? c.retrograde || c.loop : seg.slope === "forward" ? c.jump : seg.track?.tint && !c.ink ? seg.track.tint : c.trim;
        scSvg +=
          path(seg.d, `fill="none" stroke="${c.paper}" stroke-width="4.0" opacity=".78"`) +
          path(seg.d, `fill="none" stroke="${col}" stroke-width="1.9" opacity=".82"${seg.slope === "flashback" ? ' stroke-dasharray="5 3"' : ""}`);
      }
      out += group("", scSvg);
    }
    if (geom.dilationMarkers?.length) {
      let dmSvg = "";
      for (const dm of geom.dilationMarkers) {
        if (dm.kind === "leap") {
          const col = c.accent || c.jump || c.trim;
          const pw = round(layout.measureText(dm.label, 7.6, { bold: true }) + 14);
          dmSvg += path(`M${dm.x0} ${dm.y}H${dm.x1}M${dm.x0} ${dm.y - 4}V${dm.y + 4}M${dm.x1} ${dm.y - 4}V${dm.y + 4}`, `stroke="${col}" stroke-width="1.2" opacity=".75"`);
          dmSvg += rect(round(dm.cx - pw / 2), round(dm.y - 8), pw, 16, `rx="4" fill="${c.track}" fill-opacity=".96" stroke="${col}" stroke-width="1"`);
          dmSvg += text(dm.label, dm.cx, round(dm.y + 2.8), 7.6, `fill="${c.pen}" font-weight="700"`);
        } else if (dm.kind === "stasis") {
          const col = c.jump || c.water || c.trim;
          const w = Math.max(20, dm.x1 - dm.x0);
          dmSvg += rect(dm.x0, round(dm.y - dm.h / 2), w, dm.h, `rx="4" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="1" stroke-dasharray="4 2.5"`);
          dmSvg += rect(dm.x0, round(dm.y - dm.h / 2), w, dm.h, `rx="4" fill="url(#tContested)"`);
          dmSvg += text(dm.label, round((dm.x0 + dm.x1) / 2), round(dm.y + 2.6), 7.4, `fill="${c.pen}" font-weight="700" paint-order="stroke" stroke="${c.paper}" stroke-width="2.4"`);
        }
      }
      out += group("", dmSvg);
    }

    // 3.5 Warp Narrative Y-Axis & Story Curve
    if (geom.warpMeta?.mode === "narrative") {
      const wm = geom.warpMeta;
      let nSvg = path(`M${wm.yAxisX} ${wm.yTop}V${wm.yBottom}`, `stroke="${c.axis}" stroke-width="2"`);
      nSvg += text(wm.yLabel.toUpperCase(), 30, wm.yTop - 10, 7.6, `text-anchor="start" fill="${c.trim}" letter-spacing=".9"`);
      for (const yt of wm.yTicks || []) {
        nSvg +=
          path(`M${wm.yAxisX - 5} ${yt.y}H${wm.yAxisX + 4}`, `stroke="${c.axis}" stroke-width="1.2"`) +
          path(`M${geom.plotLeft} ${yt.y}H${geom.plotRight}`, `stroke="${c.grid}" stroke-width=".45" stroke-dasharray="2.5 4" opacity=".28"`) +
          text(yt.label, wm.yAxisX - 9, round(yt.y + 3), 8.0, `text-anchor="end" fill="${c.pen}" font-weight="${yt.major ? 700 : 600}"`);
      }
      for (const yb of wm.yBreaks || []) {
        if (yb.y === undefined) continue;
        nSvg +=
          rect(geom.plotLeft, yb.y - 6, geom.plotRight - geom.plotLeft, 12, `fill="${c.paper}" opacity=".86"`) +
          path(`M${geom.plotLeft} ${yb.y - 6}H${geom.plotRight}M${geom.plotLeft} ${yb.y + 6}H${geom.plotRight}`, `stroke="${c.grid}" stroke-width=".6" stroke-dasharray="3 3" opacity=".55"`) +
          rect(wm.yAxisX - 7, yb.y - 7, 14, 14, `fill="${c.paper}"`) +
          path(`M${wm.yAxisX - 6} ${yb.y - 4}L${wm.yAxisX + 6} ${yb.y - 1}M${wm.yAxisX - 6} ${yb.y + 1}L${wm.yAxisX + 6} ${yb.y + 4}`, `stroke="${c.accent}" stroke-width="1.5"`);
      }
      for (const seg of geom.storyCurve || []) {
        const col = seg.slope === "flashback" ? c.retrograde || c.loop : seg.slope === "forward" ? c.jump : seg.track?.tint && !c.ink ? seg.track.tint : c.trim;
        nSvg +=
          path(seg.d, `fill="none" stroke="${c.paper}" stroke-width="4.4" opacity=".8"`) +
          path(seg.d, `fill="none" stroke="${col}" stroke-width="2.1" opacity=".88"${seg.slope === "flashback" ? ' stroke-dasharray="5 3"' : ""}`);
      }
      out += group("", nSvg);
    }

    // 3.8 Cycle Highway Paths (painted UNDER Axis ticks, Era headers, Spans & Events so text never gets crossed out!)
    if (showLinks && geom.channels && geom.links.length) {
      let hwSvg = "";
      const hwLinks = [...geom.links].filter((l) => !!l._highway).sort((a, b) => (b._busLane ?? -1) - (a._busLane ?? -1));
      for (const l of hwLinks) {
        if ((l._effMinZoom ?? l.minZoom ?? 1) > zoomRatio) continue;
        const dim = itemDimmed("link", l, activeBooks, geom);
        const meta = LINK_META[l.kind] || LINK_META.causal;
        const col = linkColor(c, l.kind);
        const baseOp = dim ? 0.16 : 0.82;
        const op = l.certainty === "disputed" ? baseOp * 0.78 : baseOp;
        const dashArr = l.certainty === "disputed" ? [3, 3] : meta.dash;
        const dashAttr = dashArr ? ` stroke-dasharray="${dashArr.join(" ")}"` : "";
        hwSvg += path(l.d, `fill="none" stroke="${c.paper}" stroke-width="${round(meta.width + 2.4)}" opacity=".72"`);
        if (l.kind === "bootstrap" || l.kind === "time-loop") {
          hwSvg += path(l.d, `fill="none" stroke="${col}" stroke-width="${round(meta.width + 1.2)}" opacity="${round(op)}"${dashAttr}`);
          hwSvg += path(l.d, `fill="none" stroke="${c.paper}" stroke-width=".9" opacity=".88"`);
        } else {
          hwSvg += path(l.d, `fill="none" stroke="${col}" stroke-width="${meta.width}" opacity="${round(op)}"${dashAttr}`);
        }
        if (meta.arrow) hwSvg += arrowSVG(l.end, l.angle, col, 4.8, 2.5);
      }
      if (hwSvg) out += group("", hwSvg);
    }

    // 4. Master & Secondary Chronological Axes + Era Header Labels (painted cleanly ABOVE cycle highway risers!)
    if (showEras && !geom.clockMeta && geom.eras.length) {
      let eraTxt = "";
      for (const era of geom.eras) {
        const top = era.yTop ?? 72;
        const w = Math.max(4, era.xRight - era.xLeft);
        const cx = round((era.xLeft + era.xRight) / 2);
        if (!inColumn(cx)) continue;
        const hdr = era._hdr || layout.fitColumnHeader(era.label, w);
        const baseY = hdr.lines.length > 1 ? top + 13 : top + 16;
        hdr.lines.forEach((ln, li) => {
          eraTxt += text(
            ln,
            cx,
            round(baseY + li * (hdr.fontSize + 1.4)),
            hdr.fontSize,
            `fill="${c.pen}" letter-spacing="${hdr.tracking}" paint-order="stroke" stroke="${c.paper}" stroke-width="2.8" stroke-opacity=".92"`,
          );
        });
        if (era.dates && !geom.channels) {
          const dtY = hdr.lines.length > 1 ? top + 31.5 : top + 28.5;
          const dtSize = layout.measureText(era.dates, 8.0, { italic: true }) > w - 6 ? 7.6 : 8.0;
          eraTxt += text(era.dates, cx, dtY, dtSize, `fill="${dateColor(c)}" font-style="italic" opacity=".95"`);
        }
      }
      if (eraTxt) out += group("", eraTxt);
    }
    if (showAxis && geom.axis) {
      let axAll = renderAxisSVG(c, geom.axis, geom.scaleBreaks, crop);
      for (const sax of geom.secondaryAxes || []) {
        axAll += renderAxisSVG(c, sax, sax.breaks, crop);
      }
      // Cycle causal-loop SCC paradox brackets above the causal-depth ruler
      for (const br of geom.sccBrackets || []) {
        const by = geom.axis.y - 21;
        const col = c.loop || c.accent;
        const lbl = `∞ ${br.label}`;
        const pw = round(layout.measureText(lbl, 7.2, { bold: true }) + 10);
        const cx = round((br.x0 + br.x1) / 2);
        axAll += path(`M${br.x0} ${by + 5}V${by}H${br.x1}V${by + 5}`, `fill="none" stroke="${col}" stroke-width="1.2" opacity=".82"`);
        axAll += rect(round(cx - pw / 2), round(by - 7), pw, 13, `rx="3" fill="${c.paper}" stroke="${col}" stroke-width=".85"`);
        axAll += text(lbl, cx, round(by + 2.2), 7.2, `fill="${col}" font-weight="700"`);
      }
      out += group("", axAll);
    }

    // 4.5 Braid Archetype: Scene Enclosure Pills & Converging/Diverging StoryFlow Ribbons
    if (geom.archetype === "braid" && (geom.sessions?.length || geom.ribbons?.length)) {
      let brSvg = "";
      for (const s of geom.sessions || []) {
        if ((s.members?.length || 0) < 2) continue;
        const fill = c.scenePill || c.bandAlt;
        brSvg += rect(s.x0 - 4, s.y0, s.x1 - s.x0 + 8, s.h, `rx="8" fill="${fill}" fill-opacity="${c.dark ? ".72" : ".68"}" stroke="${c.trackBorder}" stroke-width=".9"`);
      }
      for (const rb of geom.ribbons || []) {
        const col = c.ink ? c.pen : rb.color || c.trim;
        const rbOp = rb._actorRole === "copresent" ? 0.30 : itemDimmed("ribbon", rb, activeBooks, geom) ? 0.18 : rb._focus ? 0.96 : 0.80;
        const rbW = rb._focus ? 2.8 : 2.1;
        let rbItem =
          path(rb.d, `fill="none" stroke="${c.paper}" stroke-width="${round(rbW + 1.9)}" opacity="${rbOp < 0.4 ? ".35" : ".82"}"`) +
          path(rb.d, `fill="none" stroke="${col}" stroke-width="${rbW}" opacity="${round(rbOp)}"`);
        if (rb._clippedLeft) {
          rbItem += path(`M${rb.startPt[0] + 4} ${rb.startPt[1] - 4}L${rb.startPt[0] - 1} ${rb.startPt[1]}L${rb.startPt[0] + 4} ${rb.startPt[1] + 4}`, `fill="none" stroke="${col}" stroke-width="1.6" opacity="${round(rbOp)}"`);
        } else {
          rbItem += circle(rb.startPt[0], rb.startPt[1], 3.2, `fill="${c.paper}" stroke="${col}" stroke-width="1.5" opacity="${round(rbOp)}"`);
        }
        if (rb._clippedRight) {
          rbItem += path(`M${rb.endPt[0] - 4} ${rb.endPt[1] - 4}L${rb.endPt[0] + 1} ${rb.endPt[1]}L${rb.endPt[0] - 4} ${rb.endPt[1] + 4}`, `fill="none" stroke="${col}" stroke-width="1.6" opacity="${round(rbOp)}"`);
        } else if (rb.endKind === "death") {
          rbItem += path(`M${rb.endPt[0]} ${rb.endPt[1] - 5}V${rb.endPt[1] + 5}`, `stroke="${col}" stroke-width="2.2" opacity="${round(rbOp)}"`);
        } else {
          rbItem += circle(rb.endPt[0], rb.endPt[1], 3.2, `fill="${col}" opacity="${round(rbOp)}"`);
        }
        rbItem += text(
          rb.label,
          rb.startTag.x,
          rb.startTag.y,
          7.6,
          `text-anchor="${rb.startTag.align}" fill="${col}" font-weight="700" opacity="${round(Math.min(1, rbOp + 0.12))}" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6"`,
        );
        brSvg += rbItem;
      }
      out += group("", brSvg);
    }

    // 4.6 Clock Archetype: Vertical Synchrony Pillars
    if (geom.synchronies?.length) {
      let sySvg = "";
      const syCol = c.synchrony || c.accent;
      for (const sy of geom.synchronies) {
        sySvg += path(`M${sy.x} ${sy.y0}V${sy.y1}`, `stroke="${syCol}" stroke-width="2" stroke-dasharray="${sy.kind === "near-miss" ? "4 3" : "none"}" opacity=".75"`);
        sySvg += circle(sy.x, sy.y0, 3.4, `fill="${syCol}"`) + circle(sy.x, sy.y1, 3.4, `fill="${syCol}"`);
      }
      out += group("", sySvg);
    }

    // 5. Interval-Packed Duration Spans (with Priestley Uncertainty Wings, Clipped Continuation Caps & Zero Overflow)
    if (showSpans && geom.spans.length && !geom.dialMeta) {
      let spSvg = "";
      for (const s of geom.spans) {
        if ((s.minZoom ?? 1) > zoomRatio) continue;
        const dim = itemDimmed("span", s, activeBooks, geom);
        const w = Math.max(8, s.x1 - s.x0);
        const y0 = round(s.y - s.h / 2);
        const col = !c.ink && s.tint ? s.tint : s.kind === "war" ? c.accent : s.kind === "hibernation" ? c.jump : c.trim;
        const dash = s.kind === "hibernation" ? ' stroke-dasharray="4 2.5"' : "";
        let item = "";
        // Priestley fuzzy leading/trailing wings
        if (s.x0Early !== undefined && s.x0Early < s.x0 - 3) {
          const fw = s.x0 - s.x0Early;
          item += rect(s.x0Early, y0, fw, s.h, `rx="3" fill="${col}" fill-opacity="${c.ink ? ".06" : ".10"}" stroke="${col}" stroke-width=".75" stroke-dasharray="2 2.5"`);
        }
        if (s.x1Late !== undefined && s.x1Late > s.x1 + 3) {
          const fw = s.x1Late - s.x1;
          item += rect(s.x1, y0, fw, s.h, `rx="3" fill="${col}" fill-opacity="${c.ink ? ".06" : ".10"}" stroke="${col}" stroke-width=".75" stroke-dasharray="2 2.5"`);
        }
        const rx = s._clippedLeft || s._clippedRight ? 1.5 : Math.min(4.5, s.h / 2);
        item += rect(s.x0, y0, w, s.h, `rx="${rx}" fill="${col}" fill-opacity="${c.ink ? ".14" : c.dark ? ".28" : ".20"}" stroke="${col}" stroke-width="1.0"${dash}`);
        if (s._clippedLeft) {
          item += path(`M${round(s.x0 + 5)} ${round(s.y - 3.2)}L${round(s.x0 + 2)} ${round(s.y)}L${round(s.x0 + 5)} ${round(s.y + 3.2)}`, `fill="none" stroke="${col}" stroke-width="1.35"`);
        }
        if (s._clippedRight) {
          item += path(`M${round(s.x1 - 5)} ${round(s.y - 3.2)}L${round(s.x1 - 2)} ${round(s.y)}L${round(s.x1 - 5)} ${round(s.y + 3.2)}`, `fill="none" stroke="${col}" stroke-width="1.35"`);
        }
        const sLines = s._labelLines || [s.label];
        const sSz = s._labelSize || 8.0;
        const sStep = round(sSz + 1.4);
        if (crop && s._box && (s._box[0] < crop[0] || s._box[2] > crop[0] + crop[2])) {
          const left = Math.max(crop[0], s.x0), right = Math.min(crop[0] + crop[2], s.x1);
          const cropSz = right - left >= layout.measureText(s.label, sSz, { bold: true }) + 8 ? sSz : 7.5;
          if (right - left >= layout.measureText(s.label, cropSz, { bold: true }) + 8) {
            item += text(s.label, (left + right) / 2, s.y + 2.8, cropSz, `fill="${c.pen}" font-weight="600" paint-order="stroke" stroke="${c.paper}" stroke-width="2.2"`);
          }
        } else if (s._labelMode === "outside-right") {
          const baseY = round(s.y + 2.8 - ((sLines.length - 1) * sStep) / 2);
          sLines.forEach((ln, li) => {
            item += text(ln, round(s.x1 + 5), round(baseY + li * sStep), sSz, `text-anchor="start" fill="${c.pen}" font-weight="600" paint-order="stroke" stroke="${c.paper}" stroke-width="2.4"`);
          });
        } else if (s._labelMode === "outside-left") {
          const baseY = round(s.y + 2.8 - ((sLines.length - 1) * sStep) / 2);
          sLines.forEach((ln, li) => {
            item += text(ln, round(s.x0 - 5), round(baseY + li * sStep), sSz, `text-anchor="end" fill="${c.pen}" font-weight="600" paint-order="stroke" stroke="${c.paper}" stroke-width="2.4"`);
          });
        } else if (s._labelMode === "above") {
          const lx = s._labelX ?? round((s.x0 + s.x1) / 2);
          const firstY = round(y0 - 3 - (sLines.length - 1) * sStep);
          sLines.forEach((ln, li) => {
            item += text(ln, lx, round(firstY + li * sStep), sSz, `fill="${c.pen}" font-weight="600" paint-order="stroke" stroke="${c.paper}" stroke-width="2.4"`);
          });
        } else {
          const baseY = round(s.y + 2.8 - ((sLines.length - 1) * sStep) / 2);
          sLines.forEach((ln, li) => {
            item += text(ln, round((s.x0 + s.x1) / 2), round(baseY + li * sStep), sSz, `fill="${c.pen}" font-weight="600" paint-order="stroke" stroke="${c.paper}" stroke-width="2.2"`);
          });
        }
        spSvg += dim ? group('opacity=".20"', item) : item;
      }
      out += group("", spSvg);
    }

    // 6. Temporal & Causal Links (Subordinate at rest — zero resting verbose link-label soup!)
    if (showLinks && geom.links.length) {
      let lkSvg = "";
      // Render longest bus lanes first so inner risers show crisp crossing halos
      const ordered = [...geom.links].sort((a, b) => (b._busLane ?? -1) - (a._busLane ?? -1));
      for (const l of ordered) {
        if ((l._effMinZoom ?? l.minZoom ?? 1) > zoomRatio) continue;
        const dim = itemDimmed("link", l, activeBooks, geom);
        const meta = LINK_META[l.kind] || LINK_META.causal;
        const col = linkColor(c, l.kind);
        const isHighway = !!l._highway;
        const baseOp = dim ? 0.16 : isHighway ? 0.86 : l.kind === "causal" || l.kind === "foreshadow" ? 0.44 : 0.72;
        const op = l.certainty === "disputed" ? baseOp * 0.78 : baseOp;
        const dashArr = l.certainty === "disputed" ? [3, 3] : meta.dash;
        const dashAttr = dashArr ? ` stroke-dasharray="${dashArr.join(" ")}"` : "";

        let item = "";
        if (!isHighway) {
          if (l.kind === "bootstrap" || l.kind === "time-loop") {
            item += path(l.d, `fill="none" stroke="${col}" stroke-width="${round(meta.width + 1.3)}" opacity="${round(op)}"${dashAttr}`);
            item += path(l.d, `fill="none" stroke="${c.paper}" stroke-width=".95" opacity=".9"`);
          } else {
            item += path(l.d, `fill="none" stroke="${col}" stroke-width="${meta.width}" opacity="${round(op)}"${dashAttr}`);
          }
          if (meta.arrow) item += arrowSVG(l.end, l.angle, col, 4.5, 7.5);
        }
        if (meta.glyph && (isHighway || l.kind !== "causal")) {
          item += circle(l.mid[0], l.mid[1], 5.6, `fill="${c.paper}" stroke="${col}" stroke-width="1.05" opacity="${round(Math.min(1, op + 0.12))}"`);
          item += text(meta.glyph, l.mid[0], l.mid[1] + 2.6, 7.6, `fill="${col}" opacity="${round(Math.min(1, op + 0.12))}"`);
        }
        // Only unobstructed cycle highway bus tags render at rest (compact shortLabel <= 18 chars)
        if (isHighway && (l.shortLabel || l.label) && !dim) {
          const tag = l.shortLabel || l.label;
          const tw = round(layout.measureText(tag, 7.0, { bold: true }) + 10);
          const tx = round(l.mid[0] + (meta.glyph ? 8 + tw / 2 : 0));
          if (!crop || (tx - tw / 2 >= crop[0] && tx + tw / 2 <= crop[0] + crop[2])) {
            item +=
              rect(round(tx - tw / 2), round(l.mid[1] - 6.5), tw, 13, `rx="3" fill="${c.paper}" fill-opacity=".94" stroke="${col}" stroke-width=".75"`) +
              text(tag, tx, round(l.mid[1] + 2.4), 7.0, `fill="${col}" font-weight="600"`);
          }
        }
        lkSvg += item;
      }
      out += group("", lkSvg);
    }

    // 6.5 Cycle Cross-World Portal Stubs (when a target world/track is isolated away)
    if (showLinks && geom.portalStubs?.length) {
      let psSvg = "";
      for (const ps of geom.portalStubs) {
        const col = linkColor(c, ps.kind || "world-hop");
        const px = ps.dir === "out" ? ps.x : ps.x + ps.w;
        const py = round(ps.y + ps.h / 2);
        psSvg += path(`M${ps.event.at[0]} ${ps.event.at[1]}L${px} ${py}`, `stroke="${col}" stroke-width="1.15" stroke-dasharray="3 2.5" opacity=".78"`);
        psSvg += rect(ps.x, ps.y, ps.w, ps.h, `rx="3.5" fill="${c.track}" fill-opacity=".95" stroke="${col}" stroke-width=".9"`);
        psSvg += text(ps.label, round(ps.x + ps.w / 2), round(ps.y + 10), 7.2, `fill="${col}" font-weight="700"`);
      }
      out += group("", psSvg);
    }

    // 6.6 Warp correspondence ratio pills (drawn above links so cross-axis arcs pass beneath labels)
    if (geom.warpMeta?.mode === "dilation" && (geom.correspondences || []).some((cw) => cw.ratioLabel && cw.labelAt)) {
      let rpSvg = "";
      for (const cw of geom.correspondences || []) {
        if (!cw.ratioLabel || !cw.labelAt) continue;
        const col = cw.kind === "portal" ? c.worldHop || c.accent : c.jump || c.trim;
        const rw = round(layout.measureText(cw.ratioLabel, 7.6, { bold: true }) + 12);
        const [lx, ly] = cw.labelAt;
        rpSvg +=
          rect(round(lx - rw / 2), round(ly - 8), rw, 16, `rx="4" fill="${c.track}" fill-opacity=".96" stroke="${col}" stroke-width=".9"`) +
          text(cw.ratioLabel, lx, round(ly + 2.8), 7.6, `fill="${c.pen}" font-weight="700"`);
      }
      out += group("", rpSvg);
    }

    // 7. Milestone Events + Crossing-Free Bekos Leader Stems + 2-Line Collision-Free Titles (Zero "…")
    if (showEvents && geom.events.length) {
      let evSvg = "";
      const hlCol = c.dark ? "#ffca64" : "#d98218";
      for (const ev of geom.events) {
        const effMinZ = ev._effMinZoom ?? ev.minZoom ?? 1;
        const dim = itemDimmed("event", ev, activeBooks, geom);
        if (effMinZ > zoomRatio) {
          if (inColumn(ev.at[0])) {
            const pCol = eventColor(c, ev.kind);
            const pOp = dim ? 0.16 : 0.72;
            let pip = circle(ev.at[0], ev.at[1], 2.4, `fill="${c.paper}" stroke="${pCol}" stroke-width="1.1" opacity="${pOp}"`);
            if (ev._focus) pip = circle(ev.at[0], ev.at[1], 5.9, `fill="none" stroke="${hlCol}" stroke-width="1.7" opacity=".92"`) + pip;
            evSvg += pip;
          }
          continue;
        }
        if (!inColumn(ev.at[0])) {
          // A link can continue through the margin of an adjacent column.
          // Retain its anchor without a clipped or displaced neighbouring label.
          evSvg += group('opacity=".35"', eventMarkerSVG(c, ev));
          continue;
        }
        let item = "";
        if (ev._stem && ev._stem.length >= 2) {
          let sd = `M${ev._stem[0][0]} ${ev._stem[0][1]}`;
          for (let k = 1; k < ev._stem.length; k++) sd += `L${ev._stem[k][0]} ${ev._stem[k][1]}`;
          item += path(sd, `fill="none" stroke="${c.trim}" stroke-width=".8" opacity=".62"`);
        }
        if (ev._focus) {
          item += circle(ev.at[0], ev.at[1], (ev.major ? 6.6 : 4.2) + 4.2, `fill="none" stroke="${hlCol}" stroke-width="1.9" opacity=".92"`);
        }
        item += eventMarkerSVG(c, ev);
        const lines = ev._lines || [ev.name];
        const fSize = ev._fontSize || (ev.major ? 10.2 : 8.5);
        const lH = ev._lineH || round(fSize + 1.3);
        const dSize = ev._dateSize || Math.max(8.0, round(fSize * 0.88));
        const dCol = dateColor(c);
        lines.forEach((ln, li) => {
          item += text(
            ln,
            ev._lx,
            round(ev._ly + li * lH),
            fSize,
            `text-anchor="${ev._align}" fill="${c.pen}" font-weight="${ev.major ? 700 : 600}" paint-order="stroke" stroke="${c.paper}" stroke-width="3" stroke-opacity=".92"`,
          );
        });
        if (ev.date) {
          item += text(
            ev.date,
            ev._lx,
            round(ev._ly + (lines.length - 1) * lH + dSize + 2),
            dSize,
            `text-anchor="${ev._align}" fill="${dCol}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" stroke-opacity=".94"`,
          );
        }
        evSvg += dim ? group('opacity=".20"', item) : item;
      }
      out += group("", evSvg);
    }

    // 8. Archival Annotations
    if (showAnns && geom.annotations.length) {
      let annSvg = "";
      for (const a of geom.annotations) {
        if ((a.minZoom ?? 1) > zoomRatio) continue;
        if (a._chronology && (crop || activeBooks?.size)) continue;
        const [ax, ay] = a.at;
        const { pad, size, heading, step, afterHeading } = a._type || layout.annotationType;
        const col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim;
        annSvg += rect(ax, ay, a.width, a.h, `rx="4" fill="${c.paper}" fill-opacity=".92" stroke="${col}" stroke-width=".95"`);
        let ty = ay + pad + 4;
        if (a.title) {
          annSvg += text(a.title.toUpperCase(), ax + pad, ty, heading, `text-anchor="start" fill="${col}" letter-spacing=".8"`);
          ty += afterHeading;
        }
        for (const line of a.lines) {
          annSvg += text(line, ax + pad, ty, size, `text-anchor="start" fill="${c.pen}" font-style="italic" opacity=".88"`);
          ty += step;
        }
      }
      out += group("", annSvg);
    }

    // 8.5 Optional Static Playhead Overlay (SVG Export Parity!)
    if (opts.playhead) {
      out += renderPlayheadSVG(c, geom, opts.playhead);
    }

    if (c.layers.texture && (!disp || disp.terrain !== false) && data?.assets?.grain) {
      defs +=
        `<pattern id="tGrain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256" opacity=".32"/></pattern>` +
        `<radialGradient id="tFade"><stop offset="72%" stop-color="${c.fade}" stop-opacity="0"/><stop offset="100%" stop-color="${c.fade}" stop-opacity=".16"/></radialGradient>`;
      out += rect(0, 0, world[2], world[3], 'fill="url(#tGrain)"') + rect(0, 0, world[2], world[3], 'fill="url(#tFade)"');
    }

    return (defs ? `<defs>${defs}</defs>` : "") + out;
  }

  function activeLegendItems(c, geo, geom = null) {
    if (!geo) return [];
    const items = [];
    const seen = new Set();
    const kl = geo.keyLabels || {};
    const labelFor = (keys, fallback) => {
      for (const k of keys) if (kl[k]) return kl[k];
      return fallback;
    };
    const push = (id, kind, label, col, extra = {}) => {
      if (seen.has(id)) return;
      seen.add(id);
      items.push({ id, kind, label, color: col, ...extra });
    };
    const evs = geom?.events || geo.events || [];
    const lks = [...(geom?.links || geo.links || []), ...(geom?.readingArcs || [])];
    const ers = geom?.eras || geo.eras || [];
    const hasEv = (k) => evs.some((e) => e.kind === k);
    const hasLk = (k) => lks.some((l) => l.kind === k);

    if (geo.archetype === "warp" && geo.warp?.mode === "narrative") {
      push("sc-fwd", "line", labelFor(["forward", "sc-fwd"], "Forward reading"), c.ink ? c.pen : c.jump, { dash: null });
      push("sc-back", "line", labelFor(["flashback", "sc-back"], "Flashback"), c.ink ? c.pen : c.retrograde || c.loop, { dash: [4, 2.5] });
    }
    if (geo.archetype === "warp" && geo.warp?.mode === "dilation") {
      push("wd-band", "swatch", labelFor(["dilation", "wd-band"], "Time dilation"), c.ink ? c.pen : c.jump || c.trim);
      if ((geo.warp.correspondences || []).some((cw) => cw.kind === "portal" || cw.from)) {
        push("wd-portal", "line", labelFor(["portal", "wd-portal"], "Portal chord"), c.ink ? c.pen : c.worldHop || c.accent, { dash: [4, 2.5] });
      }
    }
    if ((geo.synchronies || []).length) {
      push("ck-sync", "bar", labelFor(["synchrony", "ck-sync"], "Synchrony"), c.ink ? c.pen : c.synchrony || c.accent);
    }
    if (ers.some((e) => e.kind === "contested")) {
      push("era-contested", "hatch", labelFor(["contested", "era-contested"], "Contested era"), c.grid);
    }
    if (hasLk("time-jump")) push("lk-jump", "glyph", labelFor(["time-jump", "lk-jump"], "Time jump"), linkColor(c, "time-jump"), { glyph: "↻" });
    if (hasLk("time-loop") || hasLk("bootstrap")) push("lk-loop", "glyph", labelFor(["time-loop", "bootstrap", "lk-loop"], "Time loop"), linkColor(c, "bootstrap"), { glyph: "∞" });
    if (hasLk("world-hop")) push("lk-hop", "glyph", labelFor(["world-hop", "lk-hop"], "World hop"), linkColor(c, "world-hop"), { glyph: "⑂" });
    if (hasLk("retrograde")) push("lk-retro", "glyph", labelFor(["retrograde", "lk-retro"], "Retrograde"), linkColor(c, "retrograde"), { glyph: "↺" });
    if (hasLk("hibernation")) push("lk-stasis", "glyph", labelFor(["hibernation", "lk-stasis"], "Stasis leap"), linkColor(c, "hibernation"), { glyph: "❄" });
    if (hasEv("apocalypse")) push("ev-apoc", "apocalypse", labelFor(["apocalypse", "ev-apoc"], "Apocalypse"), eventColor(c, "apocalypse"));
    if (hasEv("paradox")) push("ev-paradox", "diamond", labelFor(["paradox", "ev-paradox"], "Paradox"), eventColor(c, "paradox"));
    if (hasEv("jump") && !seen.has("lk-jump")) push("ev-jump", "diamond", labelFor(["jump", "ev-jump"], "Jump"), eventColor(c, "jump"));
    if (hasEv("divergence") || hasEv("convergence")) push("ev-split", "diamond", labelFor(["divergence", "convergence", "ev-split"], "Split / Merge"), eventColor(c, "divergence"));
    if (hasEv("discovery") || hasEv("revelation")) push("ev-disc", "star4", labelFor(["discovery", "revelation", "ev-disc"], "Discovery"), eventColor(c, "discovery"));
    if (hasEv("death")) push("ev-death", "death", labelFor(["death", "ev-death"], "Death"), eventColor(c, "death"));
    return items;
  }

  function ornament(c, data, opts = {}) {
    if (data.geography?.standard === 4 && (data.geography.archetype ?? "chronicle") === "chronicle" && data.geography.axis) return "";
    const disp = opts.displayOpts || null;
    if (disp && (disp.ornament === false || disp.ornaments === false)) return "";
    if (c.elevation) return elevation.ornament(c, data, opts);
    const engraved = data.geography?.standard >= 3 && (!opts.geom || opts.geom.engraving);
    let out = "";
    if (c.layers.frame) {
      out +=
        path("M0 0H1400V960H0ZM7 7V953H1393V7Z", `fill="${c.paper}" fill-rule="evenodd" stroke="none"`) +
        rect(7, 7, 1386, 946, `fill="none" stroke="${c.pen}" stroke-width="${c.modern ? "1.3" : "1.8"}"`) +
        rect(12, 12, 1376, 936, `fill="none" stroke="${c.trim}" stroke-width=".7" opacity=".75"`);
    }
    if (!engraved && c.layers.cartouche && data.geography?.cartouche) {
      const [cx, cy] = data.geography.cartouche;
      const title = data.name;
      const cal = data.geography.calendar || ((data.title && data.title !== data.name ? data.title + " · " : "") + "Timeline");
      const subW = layout.measureText(cal.toUpperCase(), 7.8, { bold: true, tracking: 1.15 });
      const titleW = layout.measureText(title, 14.2, { bold: true });
      const boxW = Math.min(720, Math.max(220, Math.max(titleW, subW) + 42));
      const boxH = 44;
      const x = round(Math.max(24, cx - boxW / 2));
      const y = round(cy - boxH / 2);
      const tcx = round(x + boxW / 2);
      out += group(
        "",
        rect(x, y, boxW, boxH, `rx="4" fill="${c.track}" fill-opacity=".96" stroke="${c.pen}" stroke-width="1.3"`) +
          rect(x + 3.5, y + 3.5, boxW - 7, boxH - 7, `rx="2.5" fill="none" stroke="${c.trim}" stroke-width=".65"`) +
          text(title, tcx, y + 20, 14.2, `fill="${c.pen}" font-weight="700"`) +
          text(cal.toUpperCase(), tcx, y + 34.5, 7.8, `fill="${c.trim}" letter-spacing="1.15"`),
      );
    }
    // Compact Auto-Generated Active-Symbol Legend Strip inside bottom neatline (y = 928..942)
    if (!engraved && c.layers.frame && data.geography) {
      const items = activeLegendItems(c, data.geography);
      if (items.length) {
        let kx = 24;
        const cy = 935.5;
        let pills = "";
        for (const it of items) {
          const iconW = it.kind === "line" ? 16 : 12;
          const pw = round(layout.measureText(it.label, 7.8) + iconW + 12);
          if (kx + pw > 1376) break;
          const ix = round(kx + 4 + iconW / 2);
          pills += rect(kx, cy - 7, pw, 14, `rx="3" fill="${c.track}" fill-opacity=".94" stroke="${c.grid}" stroke-width=".65"`);
          if (it.kind === "glyph") {
            pills +=
              circle(ix, cy, 4.8, `fill="${c.paper}" stroke="${it.color}" stroke-width=".95"`) +
              text(it.glyph, ix, cy + 2.4, 7.0, `fill="${it.color}" font-weight="700"`);
          } else if (it.kind === "line") {
            const da = it.dash ? ` stroke-dasharray="${it.dash.join(" ")}"` : "";
            pills += path(`M${round(kx + 5)} ${cy}H${round(kx + 5 + iconW - 2)}`, `fill="none" stroke="${it.color}" stroke-width="1.9"${da}`);
          } else if (it.kind === "bar") {
            pills +=
              path(`M${ix} ${cy - 4.5}V${cy + 4.5}`, `stroke="${it.color}" stroke-width="2"`) +
              circle(ix, cy - 4.2, 1.8, `fill="${it.color}"`) +
              circle(ix, cy + 4.2, 1.8, `fill="${it.color}"`);
          } else if (it.kind === "swatch") {
            pills += rect(ix - 5, cy - 3.8, 10, 7.6, `rx="1.5" fill="${it.color}" fill-opacity=".22" stroke="${it.color}" stroke-width=".9"`);
          } else if (it.kind === "hatch") {
            pills +=
              rect(ix - 5, cy - 3.8, 10, 7.6, `rx="1.5" fill="${c.band}" stroke="${c.grid}" stroke-width=".8"`) +
              path(`M${ix - 4} ${cy + 3}L${ix + 2} ${cy - 3}M${ix - 1} ${cy + 3.5}L${ix + 4.5} ${cy - 2}`, `stroke="${c.grid}" stroke-width=".85"`);
          } else if (it.kind === "apocalypse") {
            let d = "";
            for (let i = 0; i < 8; i++) {
              const ang = (i * Math.PI) / 4;
              const rad = i % 2 === 0 ? 4.8 : 2.5;
              d += (i === 0 ? "M" : "L") + `${round(ix + Math.cos(ang) * rad)},${round(cy + Math.sin(ang) * rad)}`;
            }
            pills += path(d + "Z", `fill="${it.color}" stroke="${c.paper}" stroke-width=".7"`) + circle(ix, cy, 1.65, `fill="${c.paper}"`);
          } else if (it.kind === "diamond") {
            pills +=
              path(`M${ix},${cy - 4.5}L${ix + 4.5},${cy}L${ix},${cy + 4.5}L${ix - 4.5},${cy}Z`, `fill="${c.paper}" stroke="${it.color}" stroke-width="1.3"`) +
              circle(ix, cy, 1.5, `fill="${it.color}"`);
          } else if (it.kind === "star4") {
            pills += path(
              `M${ix},${cy - 4.8}L${ix + 1.6},${cy - 1.6}L${ix + 4.8},${cy}L${ix + 1.6},${cy + 1.6}L${ix},${cy + 4.8}L${ix - 1.6},${cy + 1.6}L${ix - 4.8},${cy}L${ix - 1.6},${cy - 1.6}Z`,
              `fill="${it.color}"`,
            );
          } else if (it.kind === "death") {
            pills +=
              circle(ix, cy, 4.0, `fill="${c.paper}" stroke="${it.color}" stroke-width="1.2"`) +
              path(`M${ix - 1.9},${cy - 1.9}L${ix + 1.9},${cy + 1.9}M${ix + 1.9},${cy - 1.9}L${ix - 1.9},${cy + 1.9}`, `stroke="${it.color}" stroke-width="1.1"`);
          }
          pills += text(it.label, round(kx + iconW + 7.5), round(cy + 2.7), 7.8, `text-anchor="start" fill="${c.pen}"`);
          kx += pw + 5;
        }
        if (pills) out += group("", pills);
      }
    }
    return out;
  }

  return Object.assign(render, {
    prepare,
    normalizeDynamicView: layout.normalizeDynamicView,
    dynamicViewKey: layout.dynamicViewKey,
    describeControls: layout.describeControls,
    samplePlayhead: layout.samplePlayhead,
    ornament,
    renderPlayheadSVG,
    renderTimelineLODSVG,
    wrapMicro,
    formatLodSublabel,
    paintEngraved,
    engravedItems,
    activeLegendItems,
    LINK_META,
    linkColor,
    eventColor,
    dateColor,
    phaseColor,
    bookDimmed,
    itemDimmed,
    layout,
  });
})(
  typeof module !== "undefined" ? require("./base") : AtlasBase,
  typeof module !== "undefined" ? require("./timeline-layout") : AtlasTimelineLayout,
  typeof module !== "undefined" ? require("./elevation") : AtlasElevation,
  typeof module !== "undefined" ? require("./labels") : AtlasLabels,
);
if (typeof module !== "undefined") module.exports = AtlasTimeline;
