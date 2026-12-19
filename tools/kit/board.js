// Declarative mark generators for diagram:board plates.
// Each helper returns an array of valid diagram:board mark objects that compose
// directly into geography.spec and pass engine/board.js geometry checks.

const r1 = (n) => Math.round(n * 10) / 10;

function pickMeta(item, extra = {}) {
  const out = { ...extra };
  for (const key of ["id", "name", "note", "locator", "refs", "books", "lens", "hypothesis", "when", "tint", "line", "weight", "size"]) {
    if (item[key] !== undefined) out[key] = item[key];
  }
  return out;
}

// Correspondence comb: ordered sequence of letters/dispatches along a spine
// with optional era/section bands and addressee hub links.
function correspondenceComb({
  box = [70, 140, 1260, 220],
  letters = [],
  hubs = [],
  hubY,
  gapTint = "ink",
  defaultTint = "gold",
  cardHeight = 46,
  gap = 8,
} = {}) {
  const [x0, y0, w, h] = box;
  const marks = [];
  const n = Math.max(1, letters.length);
  const step = (w - gap * (n - 1)) / n;
  const cardW = Math.max(14, step);
  const spineY = r1(y0 + cardHeight + 18);

  marks.push({ mark: "rule", points: [[r1(x0), spineY], [r1(x0 + w), spineY]], tint: "ink", weight: 1.2 });

  const letterAnchors = new Map();
  letters.forEach((item, idx) => {
    const cx = r1(x0 + idx * (step + gap) + cardW / 2);
    const lx = r1(x0 + idx * (step + gap));
    const missing = Boolean(item.missing || item.gap);
    if (cardW >= 42) {
      marks.push({
        mark: "card",
        box: [lx, r1(y0), r1(cardW), r1(cardHeight)],
        title: item.title || item.code || String(idx + 1),
        ...(item.text ? { text: item.text } : {}),
        shape: missing ? "plain" : (item.shape || "page"),
        tint: item.tint || (missing ? gapTint : defaultTint),
        line: item.line || (missing ? "dashed" : "solid"),
        ...pickMeta(item),
      });
    } else {
      marks.push({
        mark: "dot",
        at: [cx, r1(y0 + cardHeight / 2)],
        r: item.r || (missing ? 4.5 : 5.5),
        shape: missing ? "cross" : (item.shape || "circle"),
        tint: item.tint || (missing ? gapTint : defaultTint),
        ...(item.label ? { label: item.label, side: item.side || (idx % 2 === 0 ? "above" : "below") } : {}),
        ...pickMeta(item),
      });
    }
    if (item.id) letterAnchors.set(item.id, [cx, spineY]);
  });

  if (hubs.length) {
    const hy = r1(hubY ?? (y0 + h - 54));
    const hw = Math.min(210, r1((w - 18 * (hubs.length - 1)) / hubs.length));
    const totalHubsW = hubs.length * hw + (hubs.length - 1) * 18;
    const hx0 = r1(x0 + (w - totalHubsW) / 2);
    hubs.forEach((hub, i) => {
      const bx = r1(hx0 + i * (hw + 18));
      marks.push({
        mark: "card",
        box: [bx, hy, hw, hub.h || 50],
        title: hub.title || hub.name || hub.id,
        ...(hub.text ? { text: hub.text } : {}),
        shape: hub.shape || "round",
        tint: hub.tint || "blue",
        ...pickMeta(hub),
      });
      for (const lid of hub.letters || []) {
        if (!letterAnchors.has(lid) || !hub.id) continue;
        marks.push({
          mark: "link",
          from: lid,
          to: hub.id,
          bend: hub.bend || "elbow",
          arrow: hub.arrow || "end",
          tint: hub.linkTint || hub.tint || "blue",
          line: hub.line || "solid",
          ...(hub.onFocus ? { onFocus: hub.onFocus === true ? hub.id : hub.onFocus } : {}),
          ...(hub.lens ? { lens: hub.lens } : {}),
          ...(hub.hypothesis ? { hypothesis: hub.hypothesis } : {}),
          ...(hub.when ? { when: hub.when } : {}),
        });
      }
    });
  }
  return marks;
}

// Nested recursion frames: concentric framed bands for stories-within-stories
// or nested architectural/ontological shells.
function nestedFrames({
  box = [120, 110, 1160, 740],
  frames = [],
  inset = [56, 48],
} = {}) {
  const [ix, iy] = Array.isArray(inset) ? inset : [inset, inset];
  const marks = [];
  let [x, y, w, h] = box;
  frames.forEach((fr, idx) => {
    const fw = Math.max(80, r1(w));
    const fh = Math.max(60, r1(h));
    marks.push({
      mark: "band",
      box: [r1(x), r1(y), fw, fh],
      label: fr.label || fr.title || `Frame ${idx + 1}`,
      side: fr.side || "top",
      anchor: fr.anchor || "start",
      tint: fr.tint || ["ink", "gold", "blue", "violet", "teal", "red"][idx % 6],
      line: fr.line || (idx === 0 ? "double" : "solid"),
      weight: fr.weight || (idx === 0 ? 1.6 : 1.1),
      ...pickMeta(fr),
    });
    x += fr.insetX ?? ix;
    y += fr.insetY ?? iy;
    w -= (fr.insetX ?? ix) * 2;
    h -= (fr.insetY ?? iy) * 2;
  });
  return marks;
}

// Topological / folding-space inset: framed architectural or non-Euclidean fold
// diagram with threshold stations and cross-fold portal arcs.
function foldingInset({
  box = [820, 480, 500, 390],
  title = "FOLDED THRESHOLDS",
  tint = "violet",
  stations = [],
  folds = [],
} = {}) {
  const [x0, y0, w, h] = box;
  const marks = [];
  marks.push({
    mark: "band",
    box: [r1(x0), r1(y0), r1(w), r1(h)],
    label: title,
    side: "top",
    anchor: "start",
    tint,
    line: "double",
    weight: 1.4,
  });

  const padX = 48, padY = 52;
  const innerW = Math.max(80, w - padX * 2);
  const innerH = Math.max(60, h - padY * 2);

  stations.forEach((st, idx) => {
    const u = st.u ?? (stations.length > 1 ? idx / (stations.length - 1) : 0.5);
    const v = st.v ?? 0.5;
    const sx = r1(x0 + padX + u * innerW);
    const sy = r1(y0 + padY + v * innerH);
    if (st.card) {
      const cw = st.w || 112, ch = st.h || 42;
      marks.push({
        mark: "card",
        box: [r1(sx - cw / 2), r1(sy - ch / 2), cw, ch],
        title: st.title || st.label || st.name || st.id,
        ...(st.text ? { text: st.text } : {}),
        shape: st.shape || "round",
        tint: st.tint || tint,
        ...pickMeta(st),
      });
    } else {
      marks.push({
        mark: "dot",
        at: [sx, sy],
        r: st.r || 7,
        shape: st.shape || "diamond",
        tint: st.tint || tint,
        ...(st.label ? { label: st.label, side: st.side || "below" } : {}),
        ...pickMeta(st),
      });
    }
  });

  for (const fold of folds) {
    marks.push({
      mark: "link",
      from: fold.from,
      to: fold.to,
      bend: fold.bend || "arc",
      arrow: fold.arrow || "both",
      line: fold.line || "dashed",
      tint: fold.tint || tint,
      weight: fold.weight || 1.4,
      ...(fold.via ? { via: fold.via } : {}),
      ...(fold.label ? { label: fold.label, side: fold.side || "above" } : {}),
      ...pickMeta(fold),
    });
  }
  return marks;
}

// Interlaced strand / polar chord wheel: nodes spaced on an ellipse/circle with
// inward-bowed chords routing cleanly through the interior.
function chordWheel({
  center = [700, 480],
  rx = 300,
  ry = 240,
  startDeg = -90,
  nodes = [],
  chords = [],
  ringTint = "ink",
  drawRing = true,
  chordPull = 0.36,
} = {}) {
  const [cx, cy] = center;
  const marks = [];
  if (drawRing) {
    const pts = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      pts.push([r1(cx + Math.cos(a) * rx), r1(cy + Math.sin(a) * ry)]);
    }
    marks.push({ mark: "rule", points: pts, tint: ringTint, line: "dotted", weight: 1.0 });
  }

  const posById = new Map();
  const n = Math.max(1, nodes.length);
  nodes.forEach((nd, idx) => {
    const deg = nd.deg ?? (startDeg + (idx / n) * 360);
    const rad = (deg * Math.PI) / 180;
    const x = r1(cx + Math.cos(rad) * rx);
    const y = r1(cy + Math.sin(rad) * ry);
    if (nd.id) posById.set(nd.id, [x, y]);
    const side = nd.side || (Math.abs(Math.cos(rad)) > Math.abs(Math.sin(rad))
      ? (Math.cos(rad) >= 0 ? "right" : "left")
      : (Math.sin(rad) >= 0 ? "below" : "above"));
    marks.push({
      mark: "dot",
      at: [x, y],
      r: nd.r || 7,
      shape: nd.shape || "circle",
      tint: nd.tint || "gold",
      ...(nd.label ? { label: nd.label, side } : {}),
      ...pickMeta(nd),
    });
  });

  for (const ch of chords) {
    const a = posById.get(ch.from);
    const b = posById.get(ch.to);
    const pull = ch.pull ?? chordPull;
    const via = ch.via || (a && b
      ? [[r1(cx + ((a[0] + b[0]) / 2 - cx) * pull), r1(cy + ((a[1] + b[1]) / 2 - cy) * pull)]]
      : undefined);
    marks.push({
      mark: "link",
      from: ch.from,
      to: ch.to,
      bend: ch.bend || "arc",
      arrow: ch.arrow || "end",
      tint: ch.tint || "teal",
      line: ch.line || "solid",
      weight: ch.weight || 1.4,
      ...(via ? { via } : {}),
      ...(ch.label ? { label: ch.label, side: ch.side || "on" } : {}),
      ...pickMeta(ch),
    });
  }
  return marks;
}

module.exports = { correspondenceComb, nestedFrames, foldingInset, chordWheel };
