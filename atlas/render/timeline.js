const AtlasTimeline = ((base) => {
  const { circle, esc, group, path, rect, round, text, world } = base;

  const LINK_META = {
    causal: { label: "Causal link", glyph: "", dash: null, width: 1.35, arrow: true, group: "causal" },
    "time-jump": { label: "Time jump", glyph: "↻", dash: [6, 2.8], width: 1.9, arrow: true, group: "jump" },
    "time-loop": { label: "Time loop", glyph: "∞", dash: [7.5, 3], width: 2.1, arrow: true, group: "loop" },
    bootstrap: { label: "Bootstrap paradox", glyph: "∞", dash: null, width: 2.25, arrow: true, group: "loop" },
    "world-hop": { label: "World hop", glyph: "⑂", dash: [4.5, 2.5], width: 1.9, arrow: true, group: "worldHop" },
    divergence: { label: "Timeline split", glyph: "⑂", dash: null, width: 1.85, arrow: true, group: "accent" },
    convergence: { label: "Convergence", glyph: "◈", dash: null, width: 1.85, arrow: true, group: "accent" },
    retrograde: { label: "Retrograde / Reverse", glyph: "↺", dash: [4, 2.5, 1.5, 2.5], width: 1.9, arrow: true, group: "retrograde" },
    hibernation: { label: "Cryo / Stasis leap", glyph: "❄", dash: [2.5, 3], width: 1.75, arrow: true, group: "jump" },
    foreshadow: { label: "Echo / Prophecy", glyph: "", dash: [2, 4], width: 1.15, arrow: true, group: "causal" },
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

  function estWidth(str, size) {
    if (!str) return 0;
    let u = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if ("ilI1|.,:;'!jtfr()[] /·".includes(ch)) u += 0.56;
      else if ("MWmw@#%&QGOD".includes(ch)) u += 1.24;
      else if (ch >= "A" && ch <= "Z") u += 1.08;
      else u += 0.94;
    }
    return u * size * 0.52;
  }

  function wrapText(str, maxW, fontSize) {
    const words = String(str || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = cur + " " + words[i];
      if (estWidth(next, fontSize) <= maxW) cur = next;
      else {
        lines.push(cur);
        cur = words[i];
      }
    }
    lines.push(cur);
    return lines;
  }

  function sampleQuad(p0, cp, p1, steps = 16) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      pts.push([
        round(u * u * p0[0] + 2 * u * t * cp[0] + t * t * p1[0]),
        round(u * u * p0[1] + 2 * u * t * cp[1] + t * t * p1[1]),
      ]);
    }
    return pts;
  }

  function computeLinkGeom(fromEv, toEv, link) {
    const p0 = fromEv.at, p1 = toEv.at;
    if (link.via && link.via.length) {
      const pts = [p0, ...link.via, p1];
      let d = `M${round(pts[0][0])} ${round(pts[0][1])}`;
      if (pts.length === 3) {
        d += `Q${round(pts[1][0])} ${round(pts[1][1])} ${round(pts[2][0])} ${round(pts[2][1])}`;
        const mid = [
          round(0.25 * pts[0][0] + 0.5 * pts[1][0] + 0.25 * pts[2][0]),
          round(0.25 * pts[0][1] + 0.5 * pts[1][1] + 0.25 * pts[2][1]),
        ];
        return { d, pts: sampleQuad(pts[0], pts[1], pts[2]), mid, end: p1, angle: Math.atan2(p1[1] - pts[1][1], p1[0] - pts[1][0]) };
      }
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        d += `Q${round(pts[i][0])} ${round(pts[i][1])} ${round(mx)} ${round(my)}`;
      }
      d += `L${round(p1[0])} ${round(p1[1])}`;
      const mi = Math.floor(pts.length / 2);
      const prev = pts[pts.length - 2];
      return { d, pts, mid: [round(pts[mi][0]), round(pts[mi][1])], end: p1, angle: Math.atan2(p1[1] - prev[1], p1[0] - prev[0]) };
    }
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const dist = Math.hypot(dx, dy) || 1;
    // Default curve arches cleanly: backward jumps arch above, forward jumps arch below/above gently
    let curve = link.curve;
    if (curve === undefined) {
      if (link.kind === "time-jump" || link.kind === "time-loop" || link.kind === "bootstrap" || link.kind === "retrograde") {
        curve = dx < 0 ? Math.min(115, Math.max(42, dist * 0.26)) : -Math.min(85, Math.max(30, dist * 0.2));
      } else if (link.kind === "world-hop") {
        curve = Math.min(48, Math.max(18, dist * 0.14));
      } else {
        curve = Math.abs(dy) < 12 ? -Math.min(45, Math.max(18, dist * 0.14)) : Math.min(32, dist * 0.1);
      }
    }
    const nx = -dy / dist, ny = dx / dist;
    const cp = [round((p0[0] + p1[0]) / 2 + nx * curve), round((p0[1] + p1[1]) / 2 + ny * curve)];
    const d = `M${round(p0[0])} ${round(p0[1])}Q${cp[0]} ${cp[1]} ${round(p1[0])} ${round(p1[1])}`;
    const mid = [
      round(0.25 * p0[0] + 0.5 * cp[0] + 0.25 * p1[0]),
      round(0.25 * p0[1] + 0.5 * cp[1] + 0.25 * p1[1]),
    ];
    return { d, pts: sampleQuad(p0, cp, p1), mid, end: p1, angle: Math.atan2(p1[1] - cp[1], p1[0] - cp[0]) };
  }

  function prepare(geo) {
    const axis = geo.axis || null;
    const eras = geo.eras || [];
    const tracks = geo.tracks || [];
    const trackById = new Map(tracks.map((t) => [t.id, t]));
    const spans = (geo.spans || []).map((s, idx) => ({
      ...s,
      _idx: idx,
      _box: [s.x0, s.y - s.h / 2, s.x1, s.y + s.h / 2],
    }));

    const events = (geo.events || []).map((ev, idx) => {
      const [dx, dy] = ev.offset || [0, -14];
      const lx = round(ev.at[0] + dx);
      const ly = round(ev.at[1] + dy);
      const align = dx > 6 ? "start" : dx < -6 ? "end" : "middle";
      const tw = estWidth(ev.name, ev.major ? 9.8 : 8.6);
      const bx0 = align === "start" ? lx - 2 : align === "end" ? lx - tw - 2 : lx - tw / 2 - 2;
      const bx1 = align === "start" ? lx + tw + 2 : align === "end" ? lx + 2 : lx + tw / 2 + 2;
      const hitBox = [
        Math.min(ev.at[0] - 9, bx0),
        Math.min(ev.at[1] - 9, ly - 10),
        Math.max(ev.at[0] + 9, bx1),
        Math.max(ev.at[1] + 9, ly + (ev.date ? 12 : 4)),
      ];
      return { ...ev, _idx: idx, _lx: lx, _ly: ly, _align: align, _hitBox: hitBox, _trackObj: ev.track ? trackById.get(ev.track) : null };
    });
    const eventById = new Map(events.map((e) => [e.id, e]));
    const diagramStops = new Set(events.map((e) => e.name));
    const adjById = new Map(events.map((e) => [e.id, { links: [] }]));

    const links = (geo.links || [])
      .map((l, idx) => {
        const fromEv = eventById.get(l.from);
        const toEv = eventById.get(l.to);
        if (!fromEv || !toEv) return null;
        const g = computeLinkGeom(fromEv, toEv, l);
        const item = { ...l, _idx: idx, fromEv, toEv, ...g };
        adjById.get(fromEv.id)?.links.push(item);
        if (toEv.id !== fromEv.id) adjById.get(toEv.id)?.links.push(item);
        return item;
      })
      .filter(Boolean);

    const annotations = (geo.annotations || []).map((a) => {
      const width = a.width ?? 195;
      const lines = wrapText(a.text, width - 16, 8.2);
      const h = (a.title ? 16 : 6) + lines.length * 10.5 + 8;
      return { ...a, width, h, lines };
    });

    return {
      cartouche: geo.cartouche || null,
      calendar: geo.calendar || "",
      axis,
      eras,
      tracks,
      trackById,
      spans,
      events,
      eventById,
      links,
      annotations,
      diagramStops,
      adjById,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
  }

  function arrowSVG(end, angle, color, size = 5.4, pullBack = 7.5) {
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
    const r = ev.major ? 6.2 : 4.6;
    if (ev.kind === "apocalypse") {
      let d = "";
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r + 2.8 : r * 0.62;
        d += (i === 0 ? "M" : "L") + `${round(x + Math.cos(ang) * rad)},${round(y + Math.sin(ang) * rad)}`;
      }
      return path(d + "Z", `fill="${col}" stroke="${c.paper}" stroke-width="1.3"`) + circle(x, y, 2, `fill="${c.paper}"`);
    }
    if (ev.kind === "divergence" || ev.kind === "convergence" || ev.kind === "paradox" || ev.kind === "jump") {
      const dr = r + 1.4;
      const d = `M${round(x)},${round(y - dr)}L${round(x + dr)},${round(y)}L${round(x)},${round(y + dr)}L${round(x - dr)},${round(y)}Z`;
      return (
        path(d, `fill="${c.paper}" stroke="${col}" stroke-width="1.8"`) +
        circle(x, y, 2.2, `fill="${col}"`)
      );
    }
    if (ev.kind === "discovery" || ev.kind === "revelation") {
      const dr = r + 2;
      const ir = r * 0.44;
      const d =
        `M${round(x)},${round(y - dr)}L${round(x + ir)},${round(y - ir)}L${round(x + dr)},${round(y)}` +
        `L${round(x + ir)},${round(y + ir)}L${round(x)},${round(y + dr)}L${round(x - ir)},${round(y + ir)}` +
        `L${round(x - dr)},${round(y)}L${round(x - ir)},${round(y - ir)}Z`;
      return path(d, `fill="${col}" stroke="${c.paper}" stroke-width="1.1"`);
    }
    if (ev.kind === "death") {
      return (
        circle(x, y, r, `fill="${c.paper}" stroke="${col}" stroke-width="1.7"`) +
        path(`M${round(x - 2.6)},${round(y - 2.6)}L${round(x + 2.6)},${round(y + 2.6)}M${round(x + 2.6)},${round(y - 2.6)}L${round(x - 2.6)},${round(y + 2.6)}`, `stroke="${col}" stroke-width="1.4"`)
      );
    }
    if (ev.kind === "birth") {
      return (
        circle(x, y, r, `fill="${c.paper}" stroke="${col}" stroke-width="1.7"`) +
        circle(x, y, r * 0.42, `fill="${col}"`)
      );
    }
    return (
      circle(x, y, r, `fill="${col}" stroke="${c.paper}" stroke-width="1.6"`) +
      (ev.major ? circle(x, y, 2.2, `fill="${c.paper}"`) : "")
    );
  }

  function render(c, geo, geom, data, opts = {}) {
    const disp = opts.displayOpts || null;
    const zoomRatio = opts.zoomRatio ?? 1;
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

    // 1. Vertical Era Columns
    if (showEras && geom.eras.length) {
      let eraSvg = "";
      for (let i = 0; i < geom.eras.length; i++) {
        const era = geom.eras[i];
        const top = era.yTop ?? 64;
        const bot = era.yBottom ?? 924;
        const w = era.xRight - era.xLeft;
        const h = bot - top;
        const fill = era.tint || (i % 2 ? c.bandAlt : c.band);
        const op = era.tint ? (c.dark ? ".16" : ".14") : c.ink ? ".35" : c.dark ? ".48" : ".44";
        eraSvg += rect(era.xLeft, top, w, h, `fill="${fill}" opacity="${op}"`);
        const topBarCol = era.kind === "apocalypse" ? c.loop : era.kind === "dilation" ? c.worldHop : era.tint || c.trim;
        eraSvg += rect(era.xLeft, top, w, 3.2, `fill="${topBarCol}" opacity="${c.ink ? ".7" : ".85"}"`);
        eraSvg += path(`M${era.xLeft} ${top}V${bot}M${era.xRight} ${top}V${bot}`, `stroke="${c.grid}" stroke-width=".65" stroke-dasharray="${era.kind === "dilation" ? "4 3" : "none"}" opacity=".45"`);
        const cx = round((era.xLeft + era.xRight) / 2);
        const eraUpper = era.label.toUpperCase();
        const hdrSize = Math.min(9, Math.max(6.4, (w - 10) / Math.max(6, eraUpper.length * 0.68)));
        const hdrTrack = hdrSize >= 8 ? 1.0 : 0.4;
        let hdrText = eraUpper;
        while (hdrText.length > 4 && estWidth(hdrText, hdrSize) + hdrText.length * hdrTrack > w - 8) {
          hdrText = hdrText.slice(0, -1);
        }
        if (hdrText !== eraUpper) hdrText = hdrText.trimEnd() + "…";
        eraSvg += text(hdrText, cx, top + 16, round(hdrSize), `fill="${c.pen}" letter-spacing="${hdrTrack}"`);
        if (era.dates) {
          let dtText = era.dates;
          while (dtText.length > 4 && estWidth(dtText, 7.2) > w - 8) dtText = dtText.slice(0, -1);
          if (dtText !== era.dates) dtText = dtText.trimEnd() + "…";
          eraSvg += text(dtText, cx, top + 27, 7.2, `fill="${c.trim}" font-style="italic" opacity=".9"`);
        }
      }
      out += group("", eraSvg);
    }

    // 2. Horizontal Swimlane Tracks
    if (showTracks && geom.tracks.length) {
      let trSvg = "";
      for (let i = 0; i < geom.tracks.length; i++) {
        const tr = geom.tracks[i];
        const xL = tr.xLeft ?? 24;
        const xR = tr.xRight ?? 1376;
        const h = tr.yBottom - tr.yTop;
        const fill = tr.tint || c.track;
        const op = tr.tint ? (c.dark ? ".12" : ".10") : c.ink ? ".22" : c.dark ? ".35" : ".38";
        trSvg += rect(xL, tr.yTop, xR - xL, h, `rx="4" fill="${fill}" opacity="${op}"`);
        trSvg += rect(xL, tr.yTop, xR - xL, h, `rx="4" fill="none" stroke="${tr.tint || c.trackBorder}" stroke-width=".85" opacity=".55"`);
        // Spine guide line through track center
        const cy = round((tr.yTop + tr.yBottom) / 2);
        trSvg += path(`M${xL + 6} ${cy}H${xR - 6}`, `stroke="${c.grid}" stroke-width=".55" stroke-dasharray="3 4" opacity=".4"`);
        // Left track header tag
        const accent = !c.ink && tr.tint ? tr.tint : c.trim;
        trSvg += rect(xL, tr.yTop, 5, h, `rx="2" fill="${accent}" opacity=".88"`);
        trSvg += text(tr.label.toUpperCase(), xL + 12, tr.yTop + 15, 9, `text-anchor="start" fill="${c.pen}" letter-spacing="1"`);
        if (tr.sublabel) {
          trSvg += text(tr.sublabel, xL + 12, tr.yTop + 26, 7.6, `text-anchor="start" fill="${c.trim}" font-style="italic" opacity=".9"`);
        }
      }
      out += group("", trSvg);
    }

    // 3. Subtle Vertical Grid from Axis Ticks
    if (showGrid && geom.axis?.ticks?.length) {
      let gridD = "";
      for (const t of geom.axis.ticks) {
        gridD += `M${t.x} ${geom.axis.y}V920`;
      }
      out += path(gridD, `fill="none" stroke="${c.grid}" stroke-width=".5" stroke-dasharray="2.5 4" opacity="${c.dark ? ".32" : ".28"}"`);
    }

    // 4. Chronological Axis
    if (showAxis && geom.axis) {
      const ax = geom.axis;
      let axSvg =
        path(`M${ax.xLeft} ${ax.y}H${ax.xRight}`, `stroke="${c.axis}" stroke-width="2.2"`) +
        path(`M${ax.xLeft} ${ax.y + 3.5}H${ax.xRight}`, `stroke="${c.axis}" stroke-width=".6" opacity=".6"`);
      if (ax.label) {
        axSvg += text(ax.label.toUpperCase(), ax.xLeft, ax.y - 24, 8.2, `text-anchor="start" fill="${c.trim}" letter-spacing="1.2"`);
      }
      for (const t of ax.ticks) {
        const th = t.major ? 10 : 6;
        axSvg += path(`M${t.x} ${ax.y - th}V${ax.y + th}`, `stroke="${c.axis}" stroke-width="${t.major ? "1.6" : "1"}"`);
        if (t.break) {
          // Distinctive double-slash scale break
          axSvg +=
            rect(t.x - 7, ax.y - 7, 14, 14, `fill="${c.paper}" stroke="none"`) +
            path(`M${t.x - 5} ${ax.y + 6}L${t.x - 1} ${ax.y - 6}M${t.x + 1} ${ax.y + 6}L${t.x + 5} ${ax.y - 6}`, `stroke="${c.accent}" stroke-width="1.6"`);
        }
        axSvg += text(
          t.label,
          t.x,
          ax.y - (t.major ? 14 : 11),
          t.major ? 10.6 : 8.8,
          `fill="${c.pen}" font-weight="${t.major ? 700 : 600}"`,
        );
        if (t.sublabel) {
          axSvg += text(t.sublabel, t.x, ax.y + 18, 7.6, `fill="${c.trim}" font-style="italic"`);
        }
      }
      out += group("", axSvg);
    }

    // 5. Duration Spans
    if (showSpans && geom.spans.length) {
      let spSvg = "";
      for (const s of geom.spans) {
        if ((s.minZoom ?? 1) > zoomRatio) continue;
        const w = Math.max(4, s.x1 - s.x0);
        const y0 = round(s.y - s.h / 2);
        const col = !c.ink && s.tint ? s.tint : s.kind === "war" ? c.accent : s.kind === "hibernation" ? c.jump : c.trim;
        const dash = s.kind === "hibernation" ? ' stroke-dasharray="4 2.5"' : "";
        spSvg +=
          rect(s.x0, y0, w, s.h, `rx="${Math.min(5, s.h / 2)}" fill="${col}" fill-opacity="${c.ink ? ".14" : c.dark ? ".28" : ".20"}" stroke="${col}" stroke-width="1.05"${dash}`) +
          text(
            s.label,
            round((s.x0 + s.x1) / 2),
            round(s.y + 3),
            7.8,
            `fill="${c.pen}" font-weight="600" paint-order="stroke" stroke="${c.paper}" stroke-width="2.2"`,
          );
      }
      out += group("", spSvg);
    }

    // 6. Causal, Time-Jump, World-Hop, Loop & Retrograde Links
    if (showLinks && geom.links.length) {
      let lkSvg = "";
      for (const l of geom.links) {
        if ((l.minZoom ?? 1) > zoomRatio) continue;
        const meta = LINK_META[l.kind] || LINK_META.causal;
        const col = linkColor(c, l.kind);
        const op = l.certainty === "disputed" ? ".62" : l.certainty === "inferred" ? ".76" : ".92";
        const dashArr = l.certainty === "disputed" ? [3, 3] : meta.dash;
        const dashAttr = dashArr ? ` stroke-dasharray="${dashArr.join(" ")}"` : "";
        if (l.kind === "bootstrap" || l.kind === "time-loop") {
          lkSvg += path(l.d, `fill="none" stroke="${col}" stroke-width="${round(meta.width + 1.4)}" opacity="${op}"${dashAttr}`);
          lkSvg += path(l.d, `fill="none" stroke="${c.paper}" stroke-width="1" opacity=".9"`);
        } else {
          lkSvg += path(l.d, `fill="none" stroke="${col}" stroke-width="${meta.width}" opacity="${op}"${dashAttr}`);
        }
        if (meta.arrow) lkSvg += arrowSVG(l.end, l.angle, col, 5.4, 8);
        if (meta.glyph) {
          lkSvg += circle(l.mid[0], l.mid[1], 6.4, `fill="${c.paper}" stroke="${col}" stroke-width="1.15" opacity="${op}"`);
          lkSvg += text(meta.glyph, l.mid[0], l.mid[1] + 2.9, 8.2, `fill="${col}" opacity="${op}"`);
        }
        const lbl = [l.label, l.method].filter(Boolean).join(" · ");
        if (lbl) {
          lkSvg += text(
            lbl,
            l.mid[0],
            l.mid[1] - (meta.glyph ? 9.5 : 4.5),
            7.4,
            `fill="${col}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" opacity=".92"`,
          );
        }
      }
      out += group("", lkSvg);
    }

    // 7. Milestone Events
    if (showEvents && geom.events.length) {
      let evSvg = "";
      for (const ev of geom.events) {
        if ((ev.minZoom ?? 1) > zoomRatio) continue;
        evSvg += eventMarkerSVG(c, ev);
        const nameSize = ev.major ? 9.6 : 8.5;
        evSvg += text(
          ev.name,
          ev._lx,
          ev._ly,
          nameSize,
          `text-anchor="${ev._align}" fill="${c.pen}" font-weight="${ev.major ? 700 : 600}" paint-order="stroke" stroke="${c.paper}" stroke-width="3" stroke-opacity=".9"`,
        );
        if (ev.date) {
          evSvg += text(
            ev.date,
            ev._lx,
            ev._ly + 9.5,
            7.4,
            `text-anchor="${ev._align}" fill="${c.trim}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.4" stroke-opacity=".88"`,
          );
        }
      }
      out += group("", evSvg);
    }

    // 8. Annotations
    if (showAnns && geom.annotations.length) {
      let annSvg = "";
      for (const a of geom.annotations) {
        if ((a.minZoom ?? 1) > zoomRatio) continue;
        const [ax, ay] = a.at;
        const col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim;
        annSvg += rect(ax, ay, a.width, a.h, `rx="4" fill="${c.paper}" fill-opacity=".92" stroke="${col}" stroke-width=".95"`);
        let ty = ay + 12;
        if (a.title) {
          annSvg += text(a.title.toUpperCase(), ax + 8, ty, 7.8, `text-anchor="start" fill="${col}" letter-spacing=".8"`);
          ty += 11;
        }
        for (const line of a.lines) {
          annSvg += text(line, ax + 8, ty, 7.8, `text-anchor="start" fill="${c.pen}" font-style="italic" opacity=".88"`);
          ty += 10.5;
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
      const subW = estWidth(cal.toUpperCase(), 8) + cal.length * 1.35;
      const boxW = Math.min(480, Math.max(210, Math.max(estWidth(title, 15), subW) + 38));
      const boxH = 46;
      const x = round(cx - boxW / 2), y = round(cy - boxH / 2);
      out += group(
        "",
        rect(x, y, boxW, boxH, `rx="4" fill="${c.track}" fill-opacity=".95" stroke="${c.pen}" stroke-width="1.3"`) +
          rect(x + 3.5, y + 3.5, boxW - 7, boxH - 7, `rx="2.5" fill="none" stroke="${c.trim}" stroke-width=".65"`) +
          text(title, cx, y + 21, 14.5, `fill="${c.pen}" font-weight="700"`) +
          text(cal.toUpperCase(), cx, y + 36, 8, `fill="${c.trim}" letter-spacing="1.2"`),
      );
    }
    return out;
  }

  return Object.assign(render, {
    prepare,
    ornament,
    LINK_META,
    linkColor,
    eventColor,
  });
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasTimeline;
