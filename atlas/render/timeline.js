const AtlasTimeline = ((base, layout) => {
  const { circle, esc, group, path, rect, round, text, world } = base;

  const LINK_META = {
    causal: { label: "Causal link", glyph: "", dash: null, width: 1.25, arrow: true, group: "causal" },
    "time-jump": { label: "Time jump", glyph: "↻", dash: [6, 2.8], width: 1.85, arrow: true, group: "jump" },
    "time-loop": { label: "Time loop", glyph: "∞", dash: [7.5, 3], width: 2.05, arrow: true, group: "loop" },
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
    if (g === "worldHop") return c.worldHop || c.trim;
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

  function prepare(geo) {
    return layout.prepare(geo);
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
    const r = ev.major ? 6.0 : 4.5;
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
    return !c.dark && !c.ink ? "#5c3914" : c.trim;
  }

  function renderAxisSVG(c, ax, breaks, crop) {
    if (!ax) return "";
    const dCol = dateColor(c);
    let axSvg =
      path(`M${ax.xLeft} ${ax.y}H${ax.xRight}`, `stroke="${c.axis}" stroke-width="2"`) +
      path(`M${ax.xLeft} ${ax.y + 3.2}H${ax.xRight}`, `stroke="${c.axis}" stroke-width=".55" opacity=".55"`);
    if (ax.label) {
      const ly = ax.isBottom ? ax.y + 24 : ax.y - 20;
      const lx = crop ? Math.max(ax.xLeft, crop[0] + 4) : ax.xLeft;
      const size = crop ? Math.min(8.0, (crop[2] - 8) / (ax.label.length * 0.8)) : 8.0;
      axSvg += text(ax.label.toUpperCase(), lx, ly, size, `text-anchor="start" fill="${dCol}" letter-spacing="${crop ? 0.5 : 1.1}"`);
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

  function render(c, geo, geom, data, opts = {}) {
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

    // Contested-era diagonal hatch pattern if any era is contested
    if (geom.eras?.some((e) => e.kind === "contested")) {
      defs += `<pattern id="tContested" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12L12 0M-3 3L3 -3M9 15L15 9" stroke="${c.grid}" stroke-width=".6" opacity=".22"/></pattern>`;
    }

    // 0. Dedicated Cycle Highway Channels OR Warp Dilation Membrane
    if (geom.channels) {
      const chFill = c.channel || c.band;
      let chSvg = "";
      for (const [label, bounds] of [
        ["BACKWARD & LOOPS", geom.channels.top],
        ["LEAPS & BREACHES", geom.channels.bottom],
      ]) {
        const [y0, y1] = bounds;
        chSvg += rect(geom.railLeft, y0, geom.plotRight - geom.railLeft, y1 - y0, `rx="4" fill="${chFill}" opacity="${c.dark ? ".75" : ".65"}" stroke="${c.grid}" stroke-width=".65" stroke-dasharray="3 3"`);
        chSvg += text(label, geom.railLeft + 8, round((y0 + y1) / 2 + 3), 7.2, `text-anchor="start" fill="${c.trim}" letter-spacing=".8" opacity=".88"`);
      }
      out += group("", chSvg);
    }

    if (geom.warpMeta?.mode === "dilation") {
      const wm = geom.warpMeta;
      const mh = wm.membraneBot - wm.membraneTop;
      let wSvg = rect(geom.railLeft, wm.membraneTop, geom.plotRight - geom.railLeft, mh, `rx="4" fill="${c.channel || c.band}" opacity="${c.dark ? ".72" : ".58"}" stroke="${c.grid}" stroke-width=".65" stroke-dasharray="3 3"`);
      wSvg += text("TIME DILATION", geom.railLeft + 8, round((wm.membraneTop + wm.membraneBot) / 2 - 4), 7.6, `text-anchor="start" fill="${c.trim}" letter-spacing=".9"`);
      wSvg += text("& PORTAL MEMBRANE", geom.railLeft + 8, round((wm.membraneTop + wm.membraneBot) / 2 + 7), 7.0, `text-anchor="start" fill="${c.trim}" font-style="italic" opacity=".85"`);
      // Draw warp correspondence bands & portal chords
      for (const cw of geom.correspondences || []) {
        const col = cw.kind === "portal" ? c.worldHop || c.accent : c.jump || c.trim;
        if (cw.kind === "dilation-band") {
          wSvg += path(cw.d, `fill="${col}" fill-opacity="${c.ink ? ".09" : c.dark ? ".18" : ".14"}" stroke="${col}" stroke-width="1" stroke-opacity=".55"`);
        } else {
          wSvg += path(cw.d, `fill="none" stroke="${col}" stroke-width="1.65" stroke-dasharray="5 3" opacity=".82"`);
        }
        if (cw.ratioLabel && cw.labelAt) {
          const rw = round(layout.measureText(cw.ratioLabel, 7.6, { bold: true }) + 12);
          const [lx, ly] = cw.labelAt;
          wSvg +=
            rect(round(lx - rw / 2), round(ly - 8), rw, 16, `rx="4" fill="${c.track}" fill-opacity=".95" stroke="${col}" stroke-width=".9"`) +
            text(cw.ratioLabel, lx, round(ly + 2.8), 7.6, `fill="${c.pen}" font-weight="700"`);
        }
      }
      out += group("", wSvg);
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
    if (showTracks && geom.tracks.length && geom.warpMeta?.mode !== "narrative") {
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

    // 3. Vertical Tick Gridlines, Clock Chimes & Scale-Break Discontinuity Veils
    if (showGrid) {
      let gridSvg = "";
      if (geom.axis?.ticks?.length) {
        const y0 = geom.axis.isBottom ? 114 : geom.axis.y;
        const y1 = geom.axis.isBottom ? geom.axis.y : geom.channels ? geom.channels.bottom[0] - 8 : geom.warpMeta?.mode === "dilation" ? geom.warpMeta.aBot : 920;
        let gd = "";
        for (const t of geom.axis.ticks) gd += `M${t.x} ${y0}V${y1}`;
        gridSvg += path(gd, `fill="none" stroke="${c.grid}" stroke-width=".5" stroke-dasharray="2.5 4" opacity="${c.dark ? ".30" : ".26"}"`);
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
      for (const br of geom.scaleBreaks || []) {
        if (br.x === undefined) continue;
        const y0 = geom.channels ? geom.channels.top[1] + 4 : 74;
        const y1 = geom.channels ? geom.channels.bottom[0] - 8 : geom.warpMeta?.mode === "dilation" ? geom.warpMeta.aBot : 922;
        gridSvg +=
          rect(br.x - 7, y0, 14, y1 - y0, `fill="${c.paper}" opacity=".86"`) +
          path(`M${br.x - 7} ${y0}V${y1}M${br.x + 7} ${y0}V${y1}`, `stroke="${c.grid}" stroke-width=".6" stroke-dasharray="3 3" opacity=".55"`);
      }
      out += group("", gridSvg);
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
        if ((l.minZoom ?? 1) > zoomRatio) continue;
        const dim = bookDimmed(l, activeBooks);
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
        brSvg +=
          path(rb.d, `fill="none" stroke="${c.paper}" stroke-width="4.0" opacity=".82"`) +
          path(rb.d, `fill="none" stroke="${col}" stroke-width="2.1" opacity=".80"`);
        brSvg += circle(rb.startPt[0], rb.startPt[1], 3.2, `fill="${c.paper}" stroke="${col}" stroke-width="1.5"`);
        if (rb.endKind === "death") {
          brSvg += path(`M${rb.endPt[0]} ${rb.endPt[1] - 5}V${rb.endPt[1] + 5}`, `stroke="${col}" stroke-width="2.2"`);
        } else {
          brSvg += circle(rb.endPt[0], rb.endPt[1], 3.2, `fill="${col}"`);
        }
        brSvg += text(
          rb.label,
          rb.startTag.x,
          rb.startTag.y,
          7.6,
          `text-anchor="${rb.startTag.align}" fill="${col}" font-weight="700" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6"`,
        );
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

    // 5. Interval-Packed Duration Spans (with Priestley Uncertainty Wings & Zero Overflow)
    if (showSpans && geom.spans.length) {
      let spSvg = "";
      for (const s of geom.spans) {
        if ((s.minZoom ?? 1) > zoomRatio) continue;
        const dim = bookDimmed(s, activeBooks);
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
        item += rect(s.x0, y0, w, s.h, `rx="${Math.min(4.5, s.h / 2)}" fill="${col}" fill-opacity="${c.ink ? ".14" : c.dark ? ".28" : ".20"}" stroke="${col}" stroke-width="1.0"${dash}`);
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
        if ((l.minZoom ?? 1) > zoomRatio) continue;
        const dim = bookDimmed(l, activeBooks);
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

    // 7. Milestone Events + Crossing-Free Bekos Leader Stems + 2-Line Collision-Free Titles (Zero "…")
    if (showEvents && geom.events.length) {
      let evSvg = "";
      for (const ev of geom.events) {
        if ((ev.minZoom ?? 1) > zoomRatio) continue;
        const dim = bookDimmed(ev, activeBooks);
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
        item += eventMarkerSVG(c, ev);
        const lines = ev._lines || [ev.name];
        const fSize = ev._fontSize || (ev.major ? 9.4 : 8.6);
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
        const [ax, ay] = a.at;
        const col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim;
        annSvg += rect(ax, ay, a.width, a.h, `rx="4" fill="${c.paper}" fill-opacity=".92" stroke="${col}" stroke-width=".95"`);
        let ty = ay + 12;
        if (a.title) {
          annSvg += text(a.title.toUpperCase(), ax + 8, ty, 7.6, `text-anchor="start" fill="${col}" letter-spacing=".8"`);
          ty += 10.5;
        }
        for (const line of a.lines) {
          annSvg += text(line, ax + 8, ty, 7.6, `text-anchor="start" fill="${c.pen}" font-style="italic" opacity=".88"`);
          ty += 10.2;
        }
      }
      out += group("", annSvg);
    }

    if (c.layers.texture && (!disp || disp.terrain !== false) && data?.assets?.grain) {
      defs +=
        `<pattern id="tGrain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256" opacity=".32"/></pattern>` +
        `<radialGradient id="tFade"><stop offset="72%" stop-color="${c.fade}" stop-opacity="0"/><stop offset="100%" stop-color="${c.fade}" stop-opacity=".16"/></radialGradient>`;
      out += rect(0, 0, world[2], world[3], 'fill="url(#tGrain)"') + rect(0, 0, world[2], world[3], 'fill="url(#tFade)"');
    }

    return (defs ? `<defs>${defs}</defs>` : "") + out;
  }

  function activeLegendItems(c, geo) {
    if (!geo) return [];
    const items = [];
    const seen = new Set();
    const push = (id, kind, label, col, extra = {}) => {
      if (seen.has(id)) return;
      seen.add(id);
      items.push({ id, kind, label, color: col, ...extra });
    };
    const evs = geo.events || [];
    const lks = geo.links || [];
    const ers = geo.eras || [];
    const hasEv = (k) => evs.some((e) => e.kind === k);
    const hasLk = (k) => lks.some((l) => l.kind === k);

    if (geo.archetype === "warp" && geo.warp?.mode === "narrative") {
      push("sc-fwd", "line", "Forward reading", c.ink ? c.pen : c.jump, { dash: null });
      push("sc-back", "line", "Flashback", c.ink ? c.pen : c.retrograde || c.loop, { dash: [4, 2.5] });
    }
    if (geo.archetype === "warp" && geo.warp?.mode === "dilation") {
      push("wd-band", "swatch", "Time dilation", c.ink ? c.pen : c.jump || c.trim);
      if ((geo.warp.correspondences || []).some((cw) => cw.kind === "portal" || cw.from)) {
        push("wd-portal", "line", "Portal chord", c.ink ? c.pen : c.worldHop || c.accent, { dash: [4, 2.5] });
      }
    }
    if ((geo.synchronies || []).length) {
      push("ck-sync", "bar", "Synchrony", c.ink ? c.pen : c.synchrony || c.accent);
    }
    if (ers.some((e) => e.kind === "contested")) {
      push("era-contested", "hatch", "Contested era", c.grid);
    }
    if (hasLk("time-jump")) push("lk-jump", "glyph", "Time jump", linkColor(c, "time-jump"), { glyph: "↻" });
    if (hasLk("time-loop") || hasLk("bootstrap")) push("lk-loop", "glyph", "Time loop", linkColor(c, "bootstrap"), { glyph: "∞" });
    if (hasLk("world-hop")) push("lk-hop", "glyph", "World hop", linkColor(c, "world-hop"), { glyph: "⑂" });
    if (hasLk("retrograde")) push("lk-retro", "glyph", "Retrograde", linkColor(c, "retrograde"), { glyph: "↺" });
    if (hasLk("hibernation")) push("lk-stasis", "glyph", "Stasis leap", linkColor(c, "hibernation"), { glyph: "❄" });
    if (hasEv("apocalypse")) push("ev-apoc", "apocalypse", "Apocalypse", eventColor(c, "apocalypse"));
    if (hasEv("paradox")) push("ev-paradox", "diamond", "Paradox", eventColor(c, "paradox"));
    if (hasEv("jump") && !seen.has("lk-jump")) push("ev-jump", "diamond", "Jump", eventColor(c, "jump"));
    if (hasEv("divergence") || hasEv("convergence")) push("ev-split", "diamond", "Split / Merge", eventColor(c, "divergence"));
    if (hasEv("discovery") || hasEv("revelation")) push("ev-disc", "star4", "Discovery", eventColor(c, "discovery"));
    if (hasEv("death")) push("ev-death", "death", "Death", eventColor(c, "death"));
    return items;
  }

  function ornament(c, data, opts = {}) {
    const disp = opts.displayOpts || null;
    if (disp && (disp.ornament === false || disp.ornaments === false)) return "";
    let out = "";
    if (c.layers.frame) {
      out +=
        path("M0 0H1400V960H0ZM7 7V953H1393V7Z", `fill="${c.paper}" fill-rule="evenodd" stroke="none"`) +
        rect(7, 7, 1386, 946, `fill="none" stroke="${c.pen}" stroke-width="${c.modern ? "1.3" : "1.8"}"`) +
        rect(12, 12, 1376, 936, `fill="none" stroke="${c.trim}" stroke-width=".7" opacity=".75"`);
    }
    if (c.layers.cartouche && data.geography?.cartouche) {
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
    if (c.layers.frame && data.geography) {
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
              const rad = i % 2 === 0 ? 4.8 : 2.3;
              d += (i === 0 ? "M" : "L") + `${round(ix + Math.cos(ang) * rad)},${round(cy + Math.sin(ang) * rad)}`;
            }
            pills += path(d + "Z", `fill="${it.color}" stroke="${c.paper}" stroke-width=".7"`);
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
    ornament,
    activeLegendItems,
    LINK_META,
    linkColor,
    eventColor,
    dateColor,
    phaseColor,
    bookDimmed,
    layout,
  });
})(
  typeof module !== "undefined" ? require("./base") : AtlasBase,
  typeof module !== "undefined" ? require("./timeline-layout") : AtlasTimelineLayout,
);
if (typeof module !== "undefined") module.exports = AtlasTimeline;
