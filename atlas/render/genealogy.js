const AtlasGenealogy = ((base) => {
  const { circle, esc, group, move, path, rect, repeat, round, text, world } = base;

  const EDGE_META = {
    parent: { label: "Bloodline", glyph: "", dash: null, width: 1.55, arrow: true, group: "blood" },
    adoptive: { label: "Adoptive", glyph: "◇", dash: [3.2, 2.8], width: 1.35, arrow: true, group: "blood" },
    foster: { label: "Foster / Ward", glyph: "◇", dash: [2.2, 3.2], width: 1.2, arrow: true, group: "blood" },
    marriage: { label: "Marriage", glyph: "=", dash: null, width: 1.8, arrow: false, group: "union" },
    liaison: { label: "Liaison", glyph: "≈", dash: [5, 3], width: 1.4, arrow: false, group: "union" },
    "secret-parent": { label: "Secret parent", glyph: "?", dash: [6.5, 3, 1.8, 3], width: 1.65, arrow: true, group: "blood" },
    eugenics: { label: "Eugenics / Breeding", glyph: "◈", dash: [7, 2.5], width: 1.75, arrow: true, group: "special" },
    clone: { label: "Clone / Ghola", glyph: "◎", dash: [4.5, 2.5], width: 1.65, arrow: true, group: "special" },
    composite: { label: "Mixture / Fusion", glyph: "⊕", dash: null, width: 2.1, arrow: true, group: "special" },
    possession: { label: "Possession / Riding", glyph: "✦", dash: [3.5, 2.5], width: 1.75, arrow: true, group: "special" },
    reincarnation: { label: "Reincarnation", glyph: "↻", dash: [7, 3.5], width: 1.75, arrow: true, group: "special" },
    identity: { label: "Same person", glyph: "≡", dash: null, width: 2.2, arrow: false, group: "special" },
    "time-loop": { label: "Time loop", glyph: "∞", dash: [8, 3], width: 2.15, arrow: true, group: "loop" },
    bootstrap: { label: "Bootstrap paradox", glyph: "∞", dash: null, width: 2.3, arrow: true, group: "loop" },
    "world-split": { label: "World split / alt", glyph: "⑂", dash: [5.5, 3], width: 1.8, arrow: false, group: "loop" },
    divine: { label: "Divine descent", glyph: "✶", dash: [5, 2.5, 1.5, 2.5], width: 1.75, arrow: true, group: "divine" },
    creation: { label: "Created / Engineered", glyph: "✧", dash: [4, 2.5], width: 1.55, arrow: true, group: "divine" },
    mentorship: { label: "Mentorship / Bond", glyph: "", dash: [2, 3.5], width: 1.15, arrow: true, group: "blood" },
  };

  const UNION_GLYPH = {
    marriage: "=",
    liaison: "≈",
    breeding: "◈",
    secret: "?",
    incest: "×",
    crossworld: "⑂",
  };

  function edgeColor(c, kind) {
    if (c.ink) return c.pen;
    const g = EDGE_META[kind]?.group || "blood";
    if (kind === "secret-parent") return c.accent || c.loop;
    if (g === "loop") return c.loop || c.accent;
    if (g === "special") return kind === "clone" || kind === "reincarnation" ? c.water || c.special : c.special || c.accent;
    if (g === "divine") return c.divine || c.trim;
    if (g === "union") return c.union || c.trim;
    return c.blood || c.pen;
  }

  function unionColor(c, kind) {
    if (c.ink) return c.pen;
    if (kind === "incest" || kind === "secret") return c.accent || c.loop;
    if (kind === "breeding") return c.special || c.trim;
    if (kind === "crossworld") return c.loop || c.special;
    return c.union || c.trim;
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

  function fitText(str, maxW, fontSize) {
    if (!str || estWidth(str, fontSize) <= maxW) return str;
    let s = str;
    while (s.length > 3 && estWidth(s + "…", fontSize) > maxW) s = s.slice(0, -1);
    return s.trimEnd() + "…";
  }

  function cardRect(node) {
    const rawSub = [node.dates, node.epithet].filter(Boolean).join(" · ");
    const nameW = estWidth(node.name, node.major ? 10.6 : 9.6);
    const subW = rawSub ? estWidth(rawSub, 7.6) : 0;
    const autoW = Math.max(76, Math.min(182, Math.max(nameW, subW) + 22));
    const autoH = rawSub ? (node.major ? 34 : 31) : node.major ? 26 : 23;
    const w = node.w ?? round(autoW);
    const h = node.h ?? autoH;
    const x = round(node.at[0] - w / 2);
    const y = round(node.at[1] - h / 2);
    const innerW = Math.max(36, w - 16);
    const displayName = fitText(node.name, innerW, node.major ? 10.2 : 9.2);
    const sub = rawSub ? fitText(rawSub, innerW, 7.4) : "";
    return { x, y, w, h, cx: node.at[0], cy: node.at[1], displayName, sub };
  }

  function anchorOnRect(r, tx, ty) {
    const dx = tx - r.cx;
    const dy = ty - r.cy;
    if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return [r.cx, r.y + r.h];
    const hw = r.w / 2 + 1.5;
    const hh = r.h / 2 + 1.5;
    const sx = Math.abs(dx) > 1e-4 ? hw / Math.abs(dx) : Infinity;
    const sy = Math.abs(dy) > 1e-4 ? hh / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return [round(r.cx + dx * s), round(r.cy + dy * s)];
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

  function computeEdgePath(fromNode, toNode, edge) {
    if (fromNode.id === toNode.id) {
      // Self-loop above-right of node
      const r = fromNode._rect;
      const sx = r.cx + r.w * 0.25, sy = r.y;
      const ex = r.cx + r.w * 0.5, ey = r.cy - r.h * 0.15;
      const c1 = [sx + 18, sy - 34], c2 = [ex + 34, ey - 18];
      const d = `M${round(sx)} ${round(sy)}C${round(c1[0])} ${round(c1[1])} ${round(c2[0])} ${round(c2[1])} ${round(ex)} ${round(ey)}`;
      return {
        d,
        pts: [[sx, sy], c1, c2, [ex, ey]],
        mid: [round(r.cx + r.w * 0.5 + 16), round(r.y - 16)],
        end: [ex, ey],
        angle: Math.atan2(ey - c2[1], ex - c2[0]),
      };
    }

    if (edge.via && edge.via.length) {
      const p0 = anchorOnRect(fromNode._rect, edge.via[0][0], edge.via[0][1]);
      const lastVia = edge.via[edge.via.length - 1];
      const p1 = anchorOnRect(toNode._rect, lastVia[0], lastVia[1]);
      const pts = [p0, ...edge.via, p1];
      let d = `M${round(pts[0][0])} ${round(pts[0][1])}`;
      if (pts.length === 3) {
        d += `Q${round(pts[1][0])} ${round(pts[1][1])} ${round(pts[2][0])} ${round(pts[2][1])}`;
        const mid = [
          round(0.25 * pts[0][0] + 0.5 * pts[1][0] + 0.25 * pts[2][0]),
          round(0.25 * pts[0][1] + 0.5 * pts[1][1] + 0.25 * pts[2][1]),
        ];
        return {
          d,
          pts: sampleQuad(pts[0], pts[1], pts[2]),
          mid,
          end: p1,
          angle: Math.atan2(p1[1] - pts[1][1], p1[0] - pts[1][0]),
        };
      }
      // Smooth Catmull-like quadratic polyline through via points
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        d += `Q${round(pts[i][0])} ${round(pts[i][1])} ${round(mx)} ${round(my)}`;
      }
      d += `L${round(p1[0])} ${round(p1[1])}`;
      const mi = Math.floor(pts.length / 2);
      const prev = pts[pts.length - 2];
      return {
        d,
        pts,
        mid: [round(pts[mi][0]), round(pts[mi][1])],
        end: p1,
        angle: Math.atan2(p1[1] - prev[1], p1[0] - prev[0]),
      };
    }

    const r0 = fromNode._rect, r1 = toNode._rect;
    const meta = EDGE_META[edge.kind] || EDGE_META.parent;
    const isParentish = (edge.kind === "parent" || edge.kind === "adoptive" || edge.kind === "foster" || edge.kind === "secret-parent") && !edge.curve;
    if (isParentish && r1.cy > r0.cy + 22) {
      // Crisp orthogonal genealogy stem
      const sx = r0.cx, sy = round(r0.y + r0.h);
      const ex = r1.cx, ey = round(r1.y - 1.5);
      const my = round((sy + ey) / 2);
      const d =
        Math.abs(ex - sx) < 2
          ? `M${sx} ${sy}L${ex} ${ey}`
          : `M${sx} ${sy}V${my}H${ex}V${ey}`;
      return {
        d,
        pts: Math.abs(ex - sx) < 2 ? [[sx, sy], [ex, ey]] : [[sx, sy], [sx, my], [ex, my], [ex, ey]],
        mid: [round((sx + ex) / 2), my],
        end: [ex, ey],
        angle: Math.PI / 2,
      };
    }

    // Smooth curved arc (handles upward bootstrap loops, cross-row links, identity, composites, etc.)
    const dx = r1.cx - r0.cx, dy = r1.cy - r0.cy;
    const dist = Math.hypot(dx, dy) || 1;
    let curve = edge.curve;
    if (curve === undefined) {
      if (meta.group === "loop" || dy < -10) curve = Math.min(95, Math.max(34, dist * 0.22));
      else if (meta.group === "special" || meta.group === "divine") curve = Math.min(60, Math.max(20, dist * 0.14));
      else curve = 0;
    }
    const nx = -dy / dist, ny = dx / dist;
    const cp = [round((r0.cx + r1.cx) / 2 + nx * curve), round((r0.cy + r1.cy) / 2 + ny * curve)];
    const p0 = anchorOnRect(r0, cp[0], cp[1]);
    const p1 = anchorOnRect(r1, cp[0], cp[1]);
    if (Math.abs(curve) < 1) {
      const d = `M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]}`;
      return {
        d,
        pts: [p0, p1],
        mid: [round((p0[0] + p1[0]) / 2), round((p0[1] + p1[1]) / 2)],
        end: p1,
        angle: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]),
      };
    }
    const d = `M${p0[0]} ${p0[1]}Q${cp[0]} ${cp[1]} ${p1[0]} ${p1[1]}`;
    const mid = [
      round(0.25 * p0[0] + 0.5 * cp[0] + 0.25 * p1[0]),
      round(0.25 * p0[1] + 0.5 * cp[1] + 0.25 * p1[1]),
    ];
    return {
      d,
      pts: sampleQuad(p0, cp, p1),
      mid,
      end: p1,
      angle: Math.atan2(p1[1] - cp[1], p1[0] - cp[0]),
    };
  }

  function prepare(geo) {
    const houses = geo.houses || [];
    const houseById = new Map(houses.map((h) => [h.id, h]));
    const bands = geo.bands || [];
    const nodes = (geo.nodes || []).map((n) => {
      const r = cardRect(n);
      const houseObj = n.house ? houseById.get(n.house) : null;
      return { ...n, _rect: r, _houseObj: houseObj };
    });
    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const diagramStops = new Set(nodes.map((n) => n.name));
    const adjById = new Map(nodes.map((n) => [n.id, { edges: [], unions: [], partners: new Set(), parents: new Set(), children: new Set() }]));

    const unions = (geo.unions || []).map((u, idx) => {
      const partnerNodes = u.partners.map((pid) => nodeById.get(pid)).filter(Boolean);
      const childNodes = (u.children || []).map((cid) => nodeById.get(cid)).filter(Boolean);
      const [ux, uy] = u.at;
      const partnerSegs = partnerNodes.map((pn) => {
        const p0 = anchorOnRect(pn._rect, ux, uy);
        return { node: pn, pts: [p0, [ux, uy]], d: `M${p0[0]} ${p0[1]}L${round(ux)} ${round(uy)}` };
      });
      let childDropD = "";
      const childSegs = [];
      if (childNodes.length) {
        const minChildTop = Math.min(...childNodes.map((cn) => cn._rect.y));
        const busY = minChildTop > uy + 14 ? round(uy + (minChildTop - uy) * 0.52) : round(uy + 16);
        const xs = childNodes.map((cn) => cn._rect.cx);
        const minX = Math.min(ux, ...xs);
        const maxX = Math.max(ux, ...xs);
        childDropD += `M${round(ux)} ${round(uy)}V${busY}`;
        if (maxX - minX > 1) childDropD += `M${round(minX)} ${busY}H${round(maxX)}`;
        for (const cn of childNodes) {
          const ex = cn._rect.cx;
          const ey = cn._rect.y > busY ? round(cn._rect.y - 1) : round(cn._rect.y + cn._rect.h + 1);
          childDropD += `M${round(ex)} ${busY}V${ey}`;
          childSegs.push({ node: cn, pts: [[ux, uy], [ux, busY], [ex, busY], [ex, ey]], end: [ex, ey], down: cn._rect.y > busY });
        }
      }
      const item = { ...u, _idx: idx, partnerNodes, childNodes, partnerSegs, childDropD, childSegs };
      for (const pn of partnerNodes) {
        const a = adjById.get(pn.id);
        if (!a) continue;
        a.unions.push(item);
        for (const other of partnerNodes) if (other.id !== pn.id) a.partners.add(other.id);
        for (const cn of childNodes) a.children.add(cn.id);
      }
      for (const cn of childNodes) {
        const a = adjById.get(cn.id);
        if (!a) continue;
        a.unions.push(item);
        for (const pn of partnerNodes) a.parents.add(pn.id);
      }
      return item;
    });

    const edges = (geo.edges || [])
      .map((e, idx) => {
        const fromNode = nodeById.get(e.from);
        const toNode = nodeById.get(e.to);
        if (!fromNode || !toNode) return null;
        const geom = computeEdgePath(fromNode, toNode, e);
        const item = { ...e, _idx: idx, fromNode, toNode, ...geom };
        adjById.get(fromNode.id)?.edges.push(item);
        if (toNode.id !== fromNode.id) adjById.get(toNode.id)?.edges.push(item);
        return item;
      })
      .filter(Boolean);

    const annotations = (geo.annotations || []).map((a) => {
      const width = a.width ?? 190;
      const lines = wrapText(a.text, width - 16, 8.2);
      const h = (a.title ? 16 : 6) + lines.length * 10.5 + 8;
      return { ...a, width, h, lines };
    });

    return {
      cartouche: geo.cartouche || null,
      houses,
      houseById,
      bands,
      nodes,
      nodeById,
      unions,
      edges,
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

  function arrowSVG(end, angle, color, size = 5.5) {
    const a1 = angle + Math.PI * 0.82;
    const a2 = angle - Math.PI * 0.82;
    const p1 = `${round(end[0] + Math.cos(a1) * size)},${round(end[1] + Math.sin(a1) * size)}`;
    const p2 = `${round(end[0] + Math.cos(a2) * size)},${round(end[1] + Math.sin(a2) * size)}`;
    return path(`M${round(end[0])},${round(end[1])}L${p1}L${p2}Z`, `fill="${color}" stroke="none"`);
  }

  function render(c, geo, geom, data, opts = {}) {
    const disp = opts.displayOpts || null;
    const zoomRatio = opts.zoomRatio ?? 1;
    const showBands = c.layers.bands && (!disp || disp.boundaries !== false);
    const showGrid = c.layers.grid && (!disp || disp.terrain !== false);
    const showEdges = c.layers.edges && (!disp || disp.networks !== false);
    const showUnions = c.layers.unions && (!disp || disp.networks !== false);
    const showNodes = c.layers.nodes && (!disp || disp.settlements !== false);
    const showAnns = c.layers.annotations && (!disp || disp.titles !== false);

    let defs = "";
    let out = rect(0, 0, world[2], world[3], `fill="${c.paper}"`);

    if (showGrid) {
      let lines = "";
      for (let x = 70; x < world[2]; x += 70) lines += `M${x} 14V${world[3] - 14}`;
      for (let y = 60; y < world[3]; y += 60) lines += `M14 ${y}H${world[2] - 14}`;
      out += path(lines, `fill="none" stroke="${c.grid}" stroke-width=".4" opacity="${c.dark ? ".16" : ".14"}"`);
    }

    if (showBands && geom.bands.length) {
      let bandSvg = "";
      for (let i = 0; i < geom.bands.length; i++) {
        const b = geom.bands[i];
        const w = b.right - b.left, h = b.bottom - b.top;
        const fill = b.tint || (i % 2 ? c.bandAlt : c.band);
        const op = b.tint ? (c.dark ? ".16" : ".14") : c.ink ? ".35" : c.dark ? ".55" : ".42";
        bandSvg += rect(b.left, b.top, w, h, `rx="6" fill="${fill}" opacity="${op}"`);
        bandSvg += rect(
          b.left,
          b.top,
          w,
          h,
          `rx="6" fill="none" stroke="${b.tint || c.grid}" stroke-width="${b.kind === "world" ? "1.1" : ".75"}" stroke-dasharray="${b.kind === "program" ? "5 3" : "none"}" opacity="${c.dark ? ".48" : ".42"}"`,
        );
        bandSvg += text(
          b.label.toUpperCase(),
          b.left + 10,
          b.top + 15,
          9.4,
          `text-anchor="start" fill="${b.tint && !c.ink ? b.tint : c.trim}" letter-spacing="1.4" opacity=".92"`,
        );
      }
      out += group("", bandSvg);
    }

    if (showUnions && geom.unions.length) {
      let unionSvg = "";
      for (const u of geom.unions) {
        const col = unionColor(c, u.kind);
        const op = u.certainty === "false-belief" ? ".45" : u.certainty === "disputed" ? ".65" : u.certainty === "inferred" ? ".76" : ".92";
        const pDash = u.kind === "liaison" || u.kind === "secret" || u.certainty !== "canonical" ? ' stroke-dasharray="4.5 2.5"' : "";
        for (const seg of u.partnerSegs) {
          if (u.kind === "marriage" && u.certainty === "canonical") {
            unionSvg += path(seg.d, `fill="none" stroke="${col}" stroke-width="2.6" opacity="${op}"`);
            unionSvg += path(seg.d, `fill="none" stroke="${c.paper}" stroke-width=".9" opacity=".95"`);
          } else {
            unionSvg += path(seg.d, `fill="none" stroke="${col}" stroke-width="1.6" opacity="${op}"${pDash}`);
          }
        }
        if (u.childDropD) {
          const dropCol = c.ink ? c.pen : u.kind === "breeding" ? c.special : u.kind === "secret" ? c.accent : c.blood;
          const dropDash = u.certainty === "canonical" && u.kind !== "secret" ? "" : ' stroke-dasharray="5 3"';
          unionSvg += path(u.childDropD, `fill="none" stroke="${dropCol}" stroke-width="1.45" opacity="${op}"${dropDash}`);
          for (const cs of u.childSegs) {
            unionSvg += arrowSVG(cs.end, cs.down ? Math.PI / 2 : -Math.PI / 2, dropCol, 4.4);
          }
        }
        const [ux, uy] = u.at;
        const gCh = u.certainty === "false-belief" ? "×" : UNION_GLYPH[u.kind] || "=";
        unionSvg += circle(ux, uy, 6.2, `fill="${c.card}" stroke="${col}" stroke-width="1.2" opacity="${op}"`);
        unionSvg += text(gCh, ux, uy + 2.8, 8.2, `fill="${col}" font-weight="700" opacity="${op}"`);
        if (u.label) {
          unionSvg += text(
            u.label,
            ux,
            uy - 9,
            7.2,
            `fill="${col}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" opacity=".88"`,
          );
        }
      }
      out += group("", unionSvg);
    }

    if (showEdges && geom.edges.length) {
      let edgeSvg = "";
      for (const e of geom.edges) {
        if ((e.minZoom ?? 1) > zoomRatio) continue;
        const meta = EDGE_META[e.kind] || EDGE_META.parent;
        const col = edgeColor(c, e.kind);
        const op = e.certainty === "false-belief" ? ".46" : e.certainty === "disputed" ? ".64" : e.certainty === "inferred" ? ".76" : ".92";
        const dashArr = e.certainty === "disputed" ? [3, 3] : meta.dash;
        const dashAttr = dashArr ? ` stroke-dasharray="${dashArr.join(" ")}"` : "";
        if (e.kind === "bootstrap" || e.kind === "identity") {
          edgeSvg += path(e.d, `fill="none" stroke="${col}" stroke-width="${round(meta.width + 1.5)}" opacity="${op}"${dashAttr}`);
          edgeSvg += path(e.d, `fill="none" stroke="${c.paper}" stroke-width="1.05" opacity=".92"`);
        } else {
          edgeSvg += path(e.d, `fill="none" stroke="${col}" stroke-width="${meta.width}" opacity="${op}"${dashAttr}`);
        }
        if (meta.arrow) {
          edgeSvg += arrowSVG(e.end, e.angle, col, e.kind === "bootstrap" || e.kind === "time-loop" ? 6 : 5);
        }
        const glyph = e.certainty === "false-belief" ? "×" : meta.glyph;
        if (glyph) {
          edgeSvg += circle(e.mid[0], e.mid[1], 6.4, `fill="${c.card}" stroke="${col}" stroke-width="1.15" opacity="${op}"`);
          edgeSvg += text(glyph, e.mid[0], e.mid[1] + 2.9, 8.4, `fill="${col}" opacity="${op}"`);
        }
        const lbl = e.label || (e.certainty === "inferred" ? "inferred" : e.certainty === "disputed" ? "disputed" : "");
        if (lbl) {
          const ly = glyph ? e.mid[1] - 9.5 : e.mid[1] - 4.5;
          edgeSvg += text(
            lbl,
            e.mid[0],
            ly,
            7.3,
            `fill="${col}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" opacity=".9"`,
          );
        }
      }
      out += group("", edgeSvg);
    }

    if (showNodes && geom.nodes.length) {
      let nodeSvg = "";
      for (const n of geom.nodes) {
        if ((n.minZoom ?? 1) > zoomRatio) continue;
        const r = n._rect;
        const accent = !c.ink && n._houseObj?.color ? n._houseObj.color : n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.kind === "composite" ? c.special : c.trim;
        const isErased = n.status === "erased";
        const isUncertain = n.status === "inferred" || n.status === "disputed";
        const cardOp = isErased ? ".68" : "1";
        const borderDash = isErased ? ' stroke-dasharray="4 2.5"' : isUncertain ? ' stroke-dasharray="2.5 2"' : "";
        const strokeCol = n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.major ? c.pen : c.cardBorder;
        const sw = n.major ? 1.55 : 1.05;
        const rx = n.kind === "god" || n.kind === "ai" ? 2 : n.kind === "paradox" ? 9 : 4.5;

        let card = "";
        if (!c.ink) {
          card += rect(r.x + 1.4, r.y + 1.8, r.w, r.h, `rx="${rx}" fill="${c.fade}" opacity="${c.dark ? ".35" : ".12"}"`);
        }
        card += rect(r.x, r.y, r.w, r.h, `rx="${rx}" fill="${c.card}" stroke="${strokeCol}" stroke-width="${sw}"${borderDash}`);
        if (n.kind === "god" || n.kind === "paradox" || n.kind === "clone") {
          card += rect(
            r.x - 2.2,
            r.y - 2.2,
            r.w + 4.4,
            r.h + 4.4,
            `rx="${rx + 1.5}" fill="none" stroke="${accent}" stroke-width=".75" stroke-dasharray="${n.kind === "clone" ? "3 2" : "none"}" opacity=".75"`,
          );
        }
        // Left lineage accent bar (plus right accent bar on composite/mixture beings!)
        card += rect(r.x + 1, r.y + 1, 3.8, r.h - 2, `rx="1.5" fill="${accent}" opacity="${c.ink ? ".7" : ".9"}"`);
        if (n.kind === "composite") {
          card += rect(r.x + r.w - 4.8, r.y + 1, 3.8, r.h - 2, `rx="1.5" fill="${c.ink ? c.pen : c.water}" opacity=".85"`);
        }
        const badgeGlyph =
          n.kind === "god"
            ? "✶"
            : n.kind === "composite"
              ? "⊕"
              : n.kind === "clone"
                ? "◎"
                : n.kind === "paradox"
                  ? "∞"
                  : n.kind === "ai"
                    ? "◈"
                    : isUncertain
                      ? "?"
                      : isErased
                        ? "◌"
                        : "";
        if (badgeGlyph) {
          card += text(badgeGlyph, r.x + r.w - 7.5, r.y + 9.2, 7.6, `fill="${accent}" opacity=".9"`);
        }

        const nameY = r.sub ? r.y + (n.major ? 14.5 : 13) : r.cy + 3.4;
        const nameSize = n.major ? 10.2 : 9.2;
        card += text(r.displayName || n.name, r.cx + 1.5, nameY, nameSize, `fill="${c.pen}" font-weight="${n.major ? 700 : 600}"`);
        if (r.sub) {
          card += text(r.sub, r.cx + 1.5, r.y + r.h - 6.2, 7.4, `fill="${c.trim}" font-style="italic" opacity=".92"`);
        }
        nodeSvg += group(`opacity="${cardOp}"`, card);
      }
      out += group("", nodeSvg);
    }

    if (showAnns && geom.annotations.length) {
      let annSvg = "";
      for (const a of geom.annotations) {
        if ((a.minZoom ?? 1) > zoomRatio) continue;
        const [ax, ay] = a.at;
        const col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim;
        annSvg += rect(ax, ay, a.width, a.h, `rx="4" fill="${c.card}" fill-opacity=".92" stroke="${col}" stroke-width=".95" stroke-dasharray="${a.kind === "paradox" ? "4 2" : "none"}"`);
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
        `<pattern id="gGrain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256" opacity=".32"/></pattern>` +
        `<radialGradient id="gFade"><stop offset="72%" stop-color="${c.fade}" stop-opacity="0"/><stop offset="100%" stop-color="${c.fade}" stop-opacity=".16"/></radialGradient>`;
      out += rect(0, 0, world[2], world[3], 'fill="url(#gGrain)"') + rect(0, 0, world[2], world[3], 'fill="url(#gFade)"');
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
      const sub = (data.title && data.title !== data.name ? data.title + " · " : "") + "Genealogy";
      const subW = estWidth(sub.toUpperCase(), 8.2) + sub.length * 1.45;
      const boxW = Math.min(460, Math.max(210, Math.max(estWidth(title, 15), subW) + 38));
      const boxH = 46;
      const x = round(cx - boxW / 2), y = round(cy - boxH / 2);
      out += group(
        "",
        rect(x, y, boxW, boxH, `rx="4" fill="${c.card}" fill-opacity=".95" stroke="${c.pen}" stroke-width="1.3"`) +
          rect(x + 3.5, y + 3.5, boxW - 7, boxH - 7, `rx="2.5" fill="none" stroke="${c.trim}" stroke-width=".65"`) +
          text(title, cx, y + 21, 14.5, `fill="${c.pen}" font-weight="700"`) +
          text(sub.toUpperCase(), cx, y + 36, 8.2, `fill="${c.trim}" letter-spacing="1.4"`),
      );
    }
    // Compact House / Lineage bar in bottom-left inside neatline if houses are declared
    const houses = data.geography?.houses || [];
    if (houses.length && c.layers.frame) {
      const items = houses.slice(0, 8);
      let x = 24;
      const y = 936;
      let pills = "";
      for (const h of items) {
        const w = round(estWidth(h.name, 8.2) + 22);
        if (x + w > 1376) break;
        const col = !c.ink && h.color ? h.color : c.trim;
        pills +=
          rect(x, y - 11, w, 15, `rx="3" fill="${c.card}" fill-opacity=".92" stroke="${c.grid}" stroke-width=".65"`) +
          circle(x + 7.5, y - 3.5, 3.2, `fill="${col}"`) +
          text(h.name, x + 15, y - 0.8, 8, `text-anchor="start" fill="${c.pen}"`);
        x += w + 6;
      }
      out += group("", pills);
    }
    return out;
  }

  return Object.assign(render, {
    prepare,
    ornament,
    EDGE_META,
    UNION_GLYPH,
    edgeColor,
    unionColor,
    cardRect,
  });
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasGenealogy;
