// Archetype 15: "board", a picture composed as data.
// The spec is an ordered list of marks on the 1400 x 960 grid. layout() measures each one, the
// builder draws that layout, and engine/board.js refuses a list whose layout is broken. All three
// therefore agree on where the words fall.
const AtlasBoard = ((S, registry, late) => {
  const { W, H, r2, colorMix } = S;

  // Advance widths of the two bundled faces, in thousandths of the type size, from space to tilde.
  const roman = "234 263 302 526 422 574 716 150 309 309 448 398 222 323 207 351 477 332 402 394 456 409 465 429 489 465 207 232 407 468 407 339 729 716 595 681 705 552 522 731 764 342 339 655 545 857 735 766 553 766 698 515 643 703 660 911 647 619 605 274 351 274 392 398 213 421 516 425 510 418 305 451 509 263 263 491 268 777 526 489 513 502 379 337 336 505 440 685 440 427 405 289 168 283 443".split(" ").map(Number);
  const italic = "234 219 331 441 394 526 760 136 287 287 448 398 231 305 204 305 445 291 370 350 430 374 423 390 440 424 204 222 407 468 407 295 726 603 548 587 628 525 484 632 674 327 305 615 502 739 654 654 522 654 628 467 553 619 597 830 580 533 554 251 305 250 353 363 166 441 445 346 448 352 266 385 452 247 246 414 244 682 472 405 406 419 351 311 299 472 443 625 427 450 344 262 152 263 443".split(" ").map(Number);
  const other = {
    "Æ": 888, "æ": 589, "Œ": 1000, "œ": 722, "Ø": 789, "ø": 477, "ß": 579,
    "þ": 496, "Þ": 549, "ð": 470, "Ð": 705, "ł": 280, "Ł": 560, "đ": 510, "Đ": 705, "ı": 263, "İ": 342,
    "–": 515, "—": 830, "‘": 188, "’": 188, "“": 359, "”": 359, "«": 440, "»": 440, "‹": 260, "›": 260,
    "…": 675, "•": 324, "·": 206, "×": 399, "÷": 520, "±": 398, "∓": 398, "−": 520,
    "½": 612, "¼": 607, "¾": 596, "°": 332, "′": 220, "″": 380, "‰": 920,
    "§": 488, "¶": 657, "†": 460, "‡": 460, "£": 432, "€": 520, "¥": 560, "©": 760, "®": 760, "™": 760, "¡": 263, "¿": 339, "¬": 560,
    "⁰": 360, "¹": 340, "²": 340, "³": 340, "⁴": 360, "⁵": 360, "⁶": 360, "⁷": 360, "⁸": 360, "⁹": 360, "⁺": 340, "⁻": 340,
    "₀": 360, "₁": 360, "₂": 360, "₃": 360, "₄": 360, "₅": 360, "₆": 360, "₇": 360, "₈": 360, "₉": 360,
    "→": 820, "←": 820, "↑": 540, "↓": 540, "↔": 860, "⇄": 860, "⇆": 860, "↗": 780, "↘": 780, "↙": 780, "↖": 780,
    "⇒": 840, "⇐": 840, "⇔": 880, "↦": 840, "↻": 760, "↺": 760,
    "∞": 780, "≠": 560, "≈": 540, "∼": 540, "≡": 560, "≤": 560, "≥": 560, "≪": 780, "≫": 780, "∝": 660, "‖": 420,
    "√": 580, "∂": 520, "∇": 680, "∑": 680, "∏": 720, "∫": 440,
    "∈": 580, "∉": 580, "⊂": 580, "⊃": 580, "⊆": 580, "⊇": 580, "∪": 620, "∩": 620, "∅": 620, "∀": 620, "∃": 560,
    "∧": 580, "∨": 580, "⊕": 740, "⊗": 740, "⊥": 620, "∠": 620,
    "△": 660, "▽": 660, "◇": 620, "◆": 620, "◎": 740, "◈": 680, "○": 660, "●": 660, "□": 660, "■": 660,
    "★": 720, "☆": 720, "✶": 700, "✦": 680, "✧": 680,
    "Α": 716, "Β": 595, "Γ": 540, "Δ": 680, "Ε": 552, "Ζ": 605, "Η": 764, "Θ": 766, "Ι": 342, "Κ": 655, "Λ": 680, "Μ": 857,
    "Ν": 735, "Ξ": 620, "Ο": 766, "Π": 740, "Ρ": 553, "Σ": 640, "Τ": 643, "Υ": 660, "Φ": 780, "Χ": 647, "Ψ": 780, "Ω": 760,
    "α": 540, "β": 520, "γ": 460, "δ": 500, "ε": 440, "ζ": 450, "η": 530, "θ": 500, "ι": 280, "κ": 500, "λ": 510, "μ": 540,
    "ν": 470, "ξ": 450, "ο": 490, "π": 560, "ρ": 510, "σ": 520, "ς": 440, "τ": 430, "υ": 500, "φ": 580, "χ": 490, "ψ": 640, "ω": 680,
  };

  function measure(str, size, { italic: slant = false, ls = 0 } = {}) {
    const face = slant ? italic : roman;
    const chars = [...String(str).normalize("NFD").replace(/\p{M}/gu, "")];
    return chars.reduce((sum, ch) => {
      const code = ch.charCodeAt(0);
      const w = (code >= 32 && code <= 126 ? face[code - 32] : undefined) ?? other[ch] ?? 600;
      return sum + w;
    }, 0) / 1000 * size +
      Math.max(0, chars.length - 1) * ls;
  }

  const measurable = ch => {
    if (ch === "\n" || ch in other) return true;
    const base = ch.normalize("NFD").replace(/\p{M}/gu, "");
    if (!base) return true;
    return [...base].every(c => c in other || (c.charCodeAt(0) >= 32 && c.charCodeAt(0) <= 126));
  };

  function wrap(str, width, size, opts) {
    return String(str).split("\n").flatMap(row => {
      const lines = [];
      let line = "";
      for (const word of row.trim().split(/\s+/)) {
        const next = line ? line + " " + word : word;
        if (line && measure(next, size, opts) > width) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      return [...lines, line];
    });
  }

  // Each name stands for an ink that draws and letters, and a wash for areas.
  const hues = {
    red: ["#9a2d22", "#c65a45", "#f0948a"],
    orange: ["#874009", "#dc9247", "#f2ab70"],
    gold: ["#6a4e08", "#d8b03a", "#e6c26e"],
    green: ["#36602f", "#78a35c", "#93cf97"],
    teal: ["#1b5f5c", "#57a39c", "#6fd0c6"],
    blue: ["#235480", "#4c98d6", "#8cbdee"],
    violet: ["#623878", "#a07bbb", "#c7a8f4"],
    rose: ["#8e3156", "#d4809f", "#f2a0bf"],
    ink: ["#49392a", "#a48c68", "#c8bca6"],
  };
  // Ink has one color, so a tint becomes a ruling, as heralds print their colors.
  const rulings = {
    red: { angle: 0 }, orange: { angle: 22 }, gold: { kind: "dots", r: 0.8 }, green: { angle: -45 }, teal: { kind: "cross" },
    blue: { angle: 90 }, violet: { angle: 45 }, rose: { angle: -68 }, ink: null,
  };

  function palette(c) {
    const t = S.theme(c);
    const paper = t.dark || t.ink ? t.paper : colorMix(t.paper, "#ecd7a8", 0.32);
    const panel = t.dark || t.ink ? t.panel : colorMix(t.panel, "#fff6df", 0.4);
    return { ...t, paper, panel, hue(name = "ink") {
      const [line, wash, light] = hues[name];
      if (t.ink) return { line: "#161616", wash: "#ffffff", fill: "#ffffff", ruling: rulings[name], flat: name === "ink" ? "#ececec" : null };
      return { line: t.dark ? light : line, wash, fill: colorMix(panel, t.dark ? light : wash, t.dark ? 0.17 : 0.2) };
    } };
  }

  const dashes = { dashed: [7, 5], dotted: [0.1, 4.6] };
  const styles = {
    title: { size: 30 },
    heading: { size: 13, ls: 2, upper: true, ink: "trim" },
    label: { size: 14.5 },
    caption: { size: 13, italic: true, ink: "muted" },
  };

  // Words set in lines from a first baseline at x, y. The quad is the ground they cover.
  function block(str, x, y, { size, italic = false, ls = 0, upper = false, width = Infinity, anchor = "middle", angle = 0, ink = "pen", lead = size * 1.19, role = "words" }) {
    const opts = { italic, ls };
    const lines = wrap(upper ? String(str).toUpperCase() : str, width, size, opts);
    const w = Math.max(...lines.map(l => measure(l, size, opts)));
    const left = anchor === "start" ? 0 : anchor === "end" ? -w : -w / 2;
    const top = -0.68 * size, bottom = (lines.length - 1) * lead + 0.2 * size;
    const turn = turner([x, y], angle);
    const quad = [[left, top], [left + w, top], [left + w, bottom], [left, bottom]].map(([a, b]) => turn([x + a, y + b]));
    return { role, str, lines, size, italic, ls, anchor, angle, ink, x, y, w, lead, h: bottom - top, quad };
  }
  // The same words with their middle, or the middle of one edge, at a point.
  function centered(str, [x, y], opts, side = "on", gap = 0) {
    const b = block(str, 0, 0, { ...opts, anchor: side === "right" ? "start" : side === "left" ? "end" : "middle" });
    const dy = side === "above" ? -gap : side === "below" ? gap + b.h : b.h / 2;
    const dx = side === "right" ? gap : side === "left" ? -gap : 0;
    return block(str, x + dx, y + dy - (b.lines.length - 1) * b.lead - 0.2 * b.size + (side === "on" || side === "left" || side === "right" ? -0.03 * b.size : 0),
      { ...opts, anchor: b.anchor });
  }

  function turner([ox, oy], degrees) {
    const a = degrees * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
    return ([x, y]) => [ox + (x - ox) * cos - (y - oy) * sin, oy + (x - ox) * sin + (y - oy) * cos];
  }
  const corners = ([x, y, w, h]) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const bounds = pts => {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys);
    return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
  };
  const mid = ([x, y, w, h]) => [x + w / 2, y + h / 2];
  const lerp = ([a, b], [c, d], t) => [a + (c - a) * t, b + (d - b) * t];
  const within = ([px, py], [x, y, w, h], pad = 0) => px >= x - pad && px <= x + w + pad && py >= y - pad && py <= y + h + pad;
  const length = pts => pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

  // Split a line at a distance from its start.
  function cut(pts, at) {
    for (let i = 1, gone = 0; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (gone + d >= at) {
        const p = lerp(pts[i - 1], pts[i], d ? (at - gone) / d : 0);
        return [[...pts.slice(0, i), p], [p, ...pts.slice(i)]];
      }
      gone += d;
    }
    return [pts, [pts.at(-1)]];
  }
  const pointAt = (pts, at) => cut(pts, at)[1][0];
  // Find the point of a segment where a test that holds at a stops holding.
  function leaving(a, b, holds) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 18; i++) {
      const t = (lo + hi) / 2;
      if (holds(lerp(a, b, t))) lo = t;
      else hi = t;
    }
    return lerp(a, b, hi);
  }
  // Drop the part of a line that lies on the mark it starts from.
  function leave(pts, holds) {
    if (!holds(pts[0])) return pts;
    const i = pts.findIndex(p => !holds(p));
    return i < 0 ? [] : [leaving(pts[i - 1], pts[i], holds), ...pts.slice(i)];
  }
  // Break a line where it would pass behind its own label.
  function gapped(pts, box, pad) {
    const holds = p => within(p, box, pad), pieces = [];
    const step = 3, n = Math.max(1, Math.round(length(pts) / step));
    let run = [];
    const fine = [];
    for (let i = 1; i < pts.length; i++) {
      const k = Math.max(1, Math.ceil(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / step));
      for (let j = 0; j < k; j++) fine.push([lerp(pts[i - 1], pts[i], j / k), j === 0]);
    }
    fine.push([pts.at(-1), true]);
    fine.forEach(([p, vertex], i) => {
      const was = i && holds(fine[i - 1][0]), is = holds(p);
      if (is && !was && i) pieces.push([...run, leaving(fine[i - 1][0], p, q => !holds(q))]);
      if (is) run = [];
      else if (was) run = [leaving(fine[i - 1][0], p, holds), ...(vertex ? [p] : [])];
      else if (vertex) run.push(p);
    });
    if (run.length > 1) pieces.push(run);
    return n ? pieces : [];
  }

  function smooth(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 2] || pts[i - 1], b = pts[i - 1], c = pts[i], d = pts[i + 1] || c;
      const n = Math.max(6, Math.min(48, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 11)));
      for (let k = 1; k <= n; k++) {
        const t = k / n, at = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
        out.push([at(0), at(1)]);
      }
    }
    return out;
  }
  function bow(a, b, [vx, vy]) {
    const q = [2 * vx - (a[0] + b[0]) / 2, 2 * vy - (a[1] + b[1]) / 2];
    const n = Math.max(12, Math.min(64, Math.round(length([a, [vx, vy], b]) / 11)));
    return Array.from({ length: n + 1 }, (_, i) => lerp(lerp(a, q, i / n), lerp(q, b, i / n), i / n));
  }
  function rounded(pts, radius = 8) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, p, b] = [pts[i - 1], pts[i], pts[i + 1]];
      const [da, db] = [a, b].map(q => Math.hypot(q[0] - p[0], q[1] - p[1]));
      const r = Math.min(radius, da / 2, db / 2);
      if (r < 1) { out.push(p); continue; }
      const s = lerp(p, a, r / da), e = lerp(p, b, r / db);
      for (let k = 0; k <= 4; k++) out.push(lerp(lerp(s, p, k / 4), lerp(p, e, k / 4), k / 4));
    }
    return [...out, pts.at(-1)];
  }

  // An elbow leaves a mark level with its first bend, and meets the next the same way.
  function elbow(A, B, via) {
    const [a, b] = [mid(A), mid(B)];
    const start = (box, c, p) => p[1] >= box[1] && p[1] <= box[1] + box[3] ? [[c[0], p[1]]]
      : p[0] >= box[0] && p[0] <= box[0] + box[2] ? [[p[0], c[1]]] : [c, [p[0], c[1]]];
    let pts;
    if (via.length) pts = [...start(A, a, via[0]), ...via, ...start(B, b, via.at(-1)).reverse()];
    else {
      const gap = i => Math.max(B[i] - A[i] - A[i + 2], A[i] - B[i] - B[i + 2]);
      const i = gap(1) >= gap(0) ? 1 : 0;
      const m = B[i] > A[i] ? (A[i] + A[i + 2] + B[i]) / 2 : (B[i] + B[i + 2] + A[i]) / 2;
      pts = i ? [a, [a[0], m], [b[0], m], b] : [a, [m, a[1]], [m, b[1]], b];
    }
    const square = [pts[0]];
    for (const p of pts.slice(1)) {
      const q = square.at(-1);
      if (Math.abs(p[0] - q[0]) > 0.5 && Math.abs(p[1] - q[1]) > 0.5) square.push([p[0], q[1]]);
      if (Math.hypot(p[0] - square.at(-1)[0], p[1] - square.at(-1)[1]) > 0.5) square.push(p);
    }
    // Two steps in one direction are one step.
    return rounded(square.filter((p, i) => !i || i === square.length - 1 ||
      !((square[i - 1][0] === p[0] && p[0] === square[i + 1][0]) || (square[i - 1][1] === p[1] && p[1] === square[i + 1][1]))));
  }

  // Straight runs and Bezier curves in capital letters. Anything else is the author's mistake.
  const counts = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, Z: 0 };
  function outline(d, [ox, oy] = [0, 0], scale = 1, flip = false) {
    if (Array.isArray(d)) d = "M" + d.map(p => p.join(" ")).join("L");
    const out = [], runs = [];
    let here = [0, 0], first = here;
    for (const [, cmd, rest] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
      const nums = (rest.match(/-?\d*\.?\d+/g) || []).map(Number), size = counts[cmd];
      if (size === undefined || (size ? !nums.length || nums.length % size : nums.length) || rest.replace(/-?\d*\.?\d+|[\s,]/g, "") || (!out.length && cmd !== "M")) return null;
      if (cmd === "Z") { out.push("Z"); runs.at(-1).push(first); here = first; continue; }
      for (let i = 0; i < nums.length; i += size) {
        const raw = nums.slice(i, i + size), pts = [];
        if (cmd === "H") pts.push([raw[0], here[1]]);
        else if (cmd === "V") pts.push([here[0], raw[0]]);
        else for (let j = 0; j < raw.length; j += 2) pts.push([raw[j], raw[j + 1]]);
        const move = cmd === "M" && !i, end = pts.at(-1);
        if (move) { runs.push([end]); first = end; }
        else if (pts.length === 1) runs.at(-1).push(end);
        else for (let k = 1; k <= 10; k++) {
          let poly = [here, ...pts];
          while (poly.length > 1) poly = poly.slice(1).map((p, n) => lerp(poly[n], p, k / 10));
          runs.at(-1).push(poly[0]);
        }
        out.push((move ? "M" : pts.length === 1 ? "L" : cmd) + pts.map(place).map(p => p.map(r2).join(" ")).join(" "));
        here = end;
      }
    }
    function place([x, y]) { return [ox + x * scale * (flip ? -1 : 1), oy + y * scale]; }
    return out.length > 1 ? { d: out.join(""), runs: runs.map(r => r.map(place)) } : null;
  }

  // The title plate. Its point is its middle, and its size follows the words.
  function plaque([x, y], { name, title = "", author = "", line = "" }) {
    const the = /^The /.test(name) && name.length > 4, main = the ? name.slice(4) : name;
    const size = Math.max(25, Math.min(40, 330 / measure(main, 1)));
    const texts = [];
    let at = 0;
    const add = (str, opts, above) => {
      const b = block(str, 0, at + above, opts);
      texts.push([str, opts, at + above]);
      at += above + (b.lines.length - 1) * b.lead;
      return b.w;
    };
    const widths = [];
    if (the) widths.push(add("T H E", { size: 12.5, ls: 2, ink: "trim" }, 26));
    widths.push(add(main, { size, width: 340, lead: size }, the ? size * 0.82 + 6 : size * 0.7 + 18));
    const rule = at += 18;
    at += 5;
    if (title && title !== name) widths.push(add(title, { size: 11.5, ls: 2, upper: true, width: 340 }, 19));
    if (author) widths.push(add(author, { size: 15.5, italic: true, width: 240 }, 20));
    if (line) widths.push(add(line, { size: 13, italic: true, ink: "muted", width: 340 }, 20));
    const w = Math.max(230, ...widths) + 48, h = at + 17, top = y - h / 2;
    return {
      kind: "cartouche", name: "the title", box: [x - w / 2, top, w, h], rule: [x, top + rule, Math.min(236, w - 60)],
      texts: texts.map(([str, opts, dy]) => block(str, x, top + dy, opts)),
    };
  }

  const draft = {
    band(m) {
      const [x, y, w, h] = m.box, side = m.side || "top", anchor = m.anchor || "start";
      if (!m.label) return {};
      const opts = { ...styles.heading, size: m.size ?? styles.heading.size, ink: m.tint || "trim", anchor };
      const up = side === "left" || side === "right";
      const slide = (from, size) => anchor === "start" ? from + 12 : anchor === "end" ? from + size - 12 : from + size / 2;
      if (!up) {
        const b = block(m.label, 0, 0, { ...opts, width: w - 20 });
        return { texts: [block(m.label, slide(x, w), side === "top" ? y + 9 + 0.68 * b.size : y + h - 9 - (b.lines.length - 1) * b.lead, { ...opts, width: w - 20 })] };
      }
      const b = block(m.label, 0, 0, { ...opts, width: h - 20 });
      const x0 = side === "left" ? x + 9 + 0.68 * b.size : x + w - 9 - (b.lines.length - 1) * b.lead;
      const turned = { start: y + h - 12, middle: y + h / 2, end: y + 12 }[anchor];
      return { texts: [block(m.label, x0, turned, { ...opts, width: h - 20, angle: -90 })] };
    },
    rule: m => ({ strokes: [m.points] }),
    axis(m) {
      const [a, b] = [m.from, m.to], [lo, hi] = m.range || [0, 1], flat = a[1] === b[1];
      const side = m.side || (flat ? "below" : "left"), out = side === "above" || side === "left" ? -1 : 1;
      const texts = [], strokes = [[a, b]];
      let reach = 8;
      for (const [value, label] of m.ticks || []) {
        const p = lerp(a, b, (value - lo) / (hi - lo)), end = flat ? [p[0], p[1] + out * 6] : [p[0] + out * 6, p[1]];
        strokes.push([p, end]);
        if (!label) continue;
        const t = centered(label, p, { size: m.size ?? 12.5, ink: "muted", role: "tick" }, side, 10);
        texts.push(t);
        reach = Math.max(reach, 10 + (flat ? t.h : t.w));
      }
      if (m.label) {
        const opts = { ...styles.heading, size: 11.5, role: "label" }, p = mid([a[0], a[1], b[0] - a[0], b[1] - a[1]]);
        if (flat) texts.push(centered(m.label, p, opts, side, reach + 8));
        else {
          const x = p[0] + out * (reach + 8) + (out > 0 ? 0.68 * 11.5 : -2);
          texts.push(block(m.label, x, p[1], { ...opts, angle: -90 }));
        }
      }
      return { texts, strokes };
    },
    card(m) {
      const [x, y, w, h] = m.box, shape = m.shape || "box", align = m.align || "middle", plain = shape === "plain";
      const padX = shape === "round" ? 8 + Math.min(h / 2, 24) * 0.4 : plain ? 1 : 10, padY = plain ? 1 : 6;
      const inner = w - 2 * padX - (shape === "page" && align !== "middle" ? 10 : 0);
      const anchor = align === "left" ? "start" : "middle", cx = align === "left" ? x + padX : x + w / 2;
      const rows = [
        ...(m.title ? [[m.title, { size: m.size ?? 15, anchor, width: inner, role: "title" }]] : []),
        ...(m.text ? [[m.text, { size: Math.max(11, Math.min(13, (m.size ?? 15) * 0.86)), italic: true, ink: "muted", anchor, width: inner, role: "text" }]] : []),
      ].map(([str, opts]) => [str, opts, block(str, 0, 0, opts)]);
      const gap = 4, high = rows.reduce((n, r) => n + r[2].h, 0) + (rows.length - 1) * gap;
      let top = align === "middle" ? y + (h - high) / 2 : y + padY + 3;
      const texts = rows.map(([str, opts, b]) => {
        const at = top + 0.68 * b.size;
        top += b.h + gap;
        return block(str, cx, at, opts);
      });
      const wide = Math.max(0, ...rows.map(r => r[2].w));
      const over = wide > inner + 0.5 || high > h - 2 * padY + 0.5 ? { need: [wide + w - inner, high + 2 * padY], has: [w, h] } : null;
      return { texts, over, round: shape === "round" ? Math.min(h / 2, w / 2) : shape === "page" ? 0 : 3 };
    },
    dot(m) {
      const r = m.r ?? 6, [x, y] = m.at, side = m.side || "right", on = side === "on";
      const ink = on ? (m.shape === "ring" ? (m.tint || "ink") : "paper") : "pen";
      const size = m.size ?? (on ? Math.max(11, Math.min(20, Math.round(r * 0.96 * 10) / 10)) : 14);
      const opts = { size, width: m.width, ink, role: "label" };
      return { r, box: [x - r, y - r, 2 * r, 2 * r], texts: m.label ? [centered(m.label, m.at, opts, side, on ? 0 : r + 6)] : [] };
    },
    text(m) {
      const style = styles[m.style || "label"];
      const opts = { ...style, size: m.size ?? style.size, ink: m.tint || style.ink, width: m.width, anchor: m.anchor, angle: m.angle };
      return { texts: [m.centered ? centered(m.text, m.at, opts) : block(m.text, ...m.at, opts)] };
    },
    shape(m) {
      if (m.object) {
        const [x0, y0, x1, y1] = late("elevation-objects").objectBounds(m.object), s = m.scale ?? 1, [x, y] = m.at;
        return { box: [x + (m.flip ? -x1 : x0) * s, y + y0 * s, (x1 - x0) * s, (y1 - y0) * s] };
      }
      const { d, runs } = outline(m.path || m.points, m.at, m.scale, m.flip);
      return { d, box: bounds(runs.flat()), strokes: m.line === "none" ? [] : runs, runs };
    },
    key(m) {
      const [x, y] = m.at, size = m.size ?? 13, texts = [], swatches = [];
      const widest = Math.max(...m.items.map(it => measure(it.text, size)));
      const columns = m.columns ?? 1, step = m.width ?? widest + 62, top = m.title ? y + 24 : y;
      if (m.title) texts.push(block(m.title, x, y + 0.68 * 13, { ...styles.heading, anchor: "start" }));
      m.items.forEach((it, i) => {
        const at = [x + (i % columns) * step, top + Math.floor(i / columns) * 22 + 8];
        swatches.push({ ...it, at });
        texts.push(centered(it.text, [at[0] + 34, at[1]], { size, width: m.width ? step - 40 : Infinity }, "right"));
      });
      const rows = Math.ceil(m.items.length / columns);
      const box = bounds([[x, y], [x + 34, top + rows * 22 - 6], ...texts.flatMap(t => t.quad)]);
      return { texts, swatches, box };
    },
  };

  // Where a link may end: a point, or the edge of a mark. Returns null if the endpoint is hidden.
  function target(end, byId) {
    if (Array.isArray(end)) return { box: [...end, 0, 0], holds: () => false };
    const m = byId.get(end);
    if (!m) return null;
    const { box, r } = m;
    return { m, box, holds: r === undefined ? pad => p => within(p, box, pad) : pad => p => Math.hypot(p[0] - m.at[0], p[1] - m.at[1]) <= r + 2 + pad };
  }

  function thread(m, byId) {
    const [A, B] = [m.from, m.to].map(end => target(end, byId)), via = m.via || [];
    if (!A || !B) return { ends: [A?.m || null, B?.m || null], pts: [], pieces: [], strokes: [], texts: [], short: true, hidden: true, box: [0, 0, 0, 0] };
    const [a, b] = [mid(A.box), mid(B.box)], bend = m.bend || "straight", arrow = m.arrow || "none";
    let pts = bend === "elbow" ? elbow(A.box, B.box, via) : [a, ...via, b];
    if (bend === "arc") {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]], up = dx < 0 ? -1 : 1;
      pts = via.length > 1 ? smooth(pts) : bow(a, b, via[0] || [(a[0] + b[0]) / 2 + up * dy * 0.2, (a[1] + b[1]) / 2 - up * dx * 0.2]);
    }
    if (A.m) pts = leave(pts, A.holds(arrow === "start" || arrow === "both" ? 2.5 : 0));
    if (B.m && pts.length) pts = leave([...pts].reverse(), B.holds(arrow === "end" || arrow === "both" ? 2.5 : 0)).reverse();
    if (pts.length < 2 || length(pts) < 8) return { ends: [A.m, B.m], pts: [], strokes: [], texts: [], short: true, box: bounds([a, b]) };
    const texts = [], long = length(pts);
    let pieces = [pts];
    const opts = { size: m.size ?? 13, italic: true, ink: m.tint || "pen", width: m.width, role: "label" };
    if (m.label) {
      const at = pointAt(pts, long * (m.labelAt ?? 0.5)), side = m.side || "on";
      let label = centered(m.label, at, opts, side, 5);
      const hits = b => gapped(pts, bounds(b.quad), 2).length !== 1;
      for (let gap = 7; side !== "on" && gap < 70 && hits(label); gap += 2) label = centered(m.label, at, opts, side, gap);
      if (side === "on") pieces = gapped(pts, bounds(label.quad), 5);
      texts.push(label);
    }
    return { ends: [A.m, B.m], pts, long, pieces, strokes: [pts], texts, box: bounds(pts) };
  }

  function layout(spec, about = {}) {
    const marks = spec.map((m, i) => ({ ...m, i, kind: m.mark, ...(m.mark === "link" ? {} : draft[m.mark](m)) }));
    const byId = new Map(marks.filter(m => m.id).map(m => [m.id, m]));
    for (const m of marks) if (m.kind === "link") Object.assign(m, thread(m, byId));
    for (const m of marks) m.name = m.name || m.title || m.label || (m.kind === "link" ? m.ends.map(e => e?.name || "a point").join(" → ") : "");
    const title = about.at ? plaque(about.at, about) : null;
    return { marks, byId, title };
  }
  const about = (geo, data) => ({ at: geo.cartouche, name: data?.name || "", title: data?.title, author: data?.author, line: geo.subtitle });

  // ── Drawing ──
  const trace = (pts, closed) => "M" + pts.map(p => p.map(v => Math.round(v * 10) / 10).join(" ")).join("L") + (closed ? "Z" : "");

  // Engraved emblems need three values of one tint. At standard 3 a filled shape without a
  // line takes them from its weight: 1 the middle, 2 the deep one, 3 the color of the pen.
  // On dark paper the light still falls on the pale planes, so the deep ones sink into the paper.
  function engraved(T, name, weight) {
    const h = T.hue(name), ink = name === "ink";
    if (weight >= 3) return h.line;
    if (T.ink) return weight >= 2 ? "#161616" : weight >= 1 ? "#a9a9a9" : "#f4f4f4";
    if (T.dark) return weight >= 2 ? (ink ? colorMix(T.paper, "#000000", 0.35) : colorMix(T.paper, h.line, 0.1)) : colorMix(T.panel, h.line, weight >= 1 ? 0.42 : 0.72);
    return weight >= 2 ? (ink ? h.line : colorMix(h.line, "#1c120a", 0.25)) : weight >= 1 ? colorMix(h.wash, h.line, 0.22) : colorMix(T.panel, h.wash, 0.42);
  }

  function painter(scene, c, standard) {
    const T = palette(c), made = new Set();
    // T.ink says that the paper is ink, so at standard 3 the tint of that name goes round it.
    const inked = name => (standard === 3 && name === "ink" ? null : T[name]) || T.hue(name).line;
    function ruling(name, fine) {
      const id = "board_" + name + (fine ? "_fine" : "");
      if (!made.has(id)) scene.pattern(id, { spacing: fine ? 3.4 : 7, width: fine ? 0.9 : 0.6, op: fine ? 0.95 : 0.34, color: "#161616", ...rulings[name], ...(fine ? { r: 0.8 } : {}) });
      made.add(id);
      return `url(#${id})`;
    }
    // Lay a color, or its ruling, over an area.
    function area(put, name, st) {
      const h = T.hue(name);
      if (!T.ink) return put({ fill: st.solid ? h.line : st.card ? h.fill : h.wash, fillOp: st.solid || st.card ? undefined : st.wash ?? (T.dark ? 0.2 : 0.24), layer: st.layer });
      if (st.card || st.solid) put({ fill: "#ffffff", layer: st.layer });
      if (h.flat) put({ fill: st.solid ? "#161616" : h.flat, layer: st.layer });
      if (h.ruling) put({ fill: ruling(name, st.solid), layer: st.layer });
    }
    function words(b, layer = "labels", opts = {}) {
      const turn = turner([b.x, b.y], b.angle);
      const inkName = opts.ink || b.ink;
      const halo = opts.halo !== undefined ? opts.halo : (T.ink && inkName !== "paper" ? T.paper : undefined);
      b.lines.forEach((line, i) => {
        const [x, y] = turn([b.x, b.y + i * b.lead]);
        scene.text(line, x, y, { size: b.size, italic: b.italic, ls: b.ls, anchor: b.anchor, rotate: b.angle || undefined, fill: inked(inkName),
          halo, haloW: opts.haloW ?? 3.4, layer });
      });
    }
    function stroke(pts, { tint = "ink", line = "solid", weight = 1.2, closed = false, d }, layer) {
      const st = { fill: "none", stroke: inked(tint), sw: weight, join: "round", layer };
      const path = d || trace(pts, closed);
      if (line === "double") {
        scene.path(path, { ...st, sw: weight * 2 + 2.6 });
        return scene.path(path, { ...st, stroke: T.paper, sw: 2.6 });
      }
      scene.path(path, { ...st, dash: dashes[line], cap: line === "dotted" ? "round" : undefined, sw: line === "dotted" ? weight + 0.6 : weight });
    }
    function spot(shape, [x, y], r, name, layer) {
      const line = T.hue(name).line, rim = { stroke: T.paper, sw: 1.6, layer };
      if (shape === "cross") {
        for (const st of [{ stroke: T.paper, sw: 5 }, { stroke: line, sw: 2.4 }])
          scene.path(`M${r2(x - r)} ${r2(y - r)}L${r2(x + r)} ${r2(y + r)}M${r2(x + r)} ${r2(y - r)}L${r2(x - r)} ${r2(y + r)}`, { fill: "none", cap: "round", ...st, layer });
        return;
      }
      if (shape === "ring") return scene.circle(x, y, r - 0.9, { fill: r > 18 ? "none" : T.panel, stroke: line, sw: 1.8, layer });
      const put = st => shape === "square" ? scene.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76, st)
        : shape === "diamond" ? scene.path(`M${r2(x)} ${r2(y - r * 1.15)}L${r2(x + r * 1.15)} ${r2(y)}L${r2(x)} ${r2(y + r * 1.15)}L${r2(x - r * 1.15)} ${r2(y)}Z`, st)
          : scene.circle(x, y, r, st);
      put({ fill: T.paper, ...rim, sw: 3 });
      area(put, name, { solid: true, layer });
      if (T.ink) put({ fill: "none", stroke: "#161616", sw: 1.1, layer });
    }
    function tip(pts, name, weight, layer) {
      const len = 8.5 + weight * 1.6, end = pts.at(-1), back = pointAt([...pts].reverse(), len);
      scene.arrow(...end, Math.atan2(end[1] - back[1], end[0] - back[0]), { len, halfW: 2.9 + weight * 0.9, fill: T.hue(name).line, layer });
      return cut([...pts].reverse(), len * 0.8)[1].reverse();
    }
    return { T, area, words, stroke, spot, tip, inked, standard };
  }

  const draw = {
    band(scene, m, p) {
      const [x, y, w, h] = m.box;
      // A ruled band is a sheet of its own. An unruled one is a wash, so that rows can cross columns.
      if (m.line) scene.rect(x, y, w, h, { rx: 2.5, fill: p.T.paper, layer: "bands" });
      if (m.tint) p.area(st => scene.rect(x, y, w, h, { rx: 2.5, ...st }), m.tint, { layer: "bands" });
      if (m.line) p.stroke(corners(m.box), { tint: m.tint, line: m.line, weight: m.weight ?? 1, closed: true }, "bands");
      m.texts?.forEach(t => p.words(t, "titles"));
    },
    rule: (scene, m, p) => p.stroke(m.points, { tint: m.tint, line: m.line, weight: m.weight ?? 0.9 }, "links"),
    axis(scene, m, p) {
      m.strokes.forEach((s, i) => p.stroke(s, { tint: m.tint, weight: i ? 0.9 : m.weight ?? 1.3 }, "grid"));
      m.texts.forEach(t => p.words(t));
    },
    card(scene, m, p) {
      const [x, y, w, h] = m.box, shape = m.shape || "box", st = { tint: m.tint, line: m.line, weight: m.weight ?? 1.1 };
      if (shape !== "plain") {
        const fold = 13, page = `M${r2(x)} ${r2(y)}H${r2(x + w - fold)}L${r2(x + w)} ${r2(y + fold)}V${r2(y + h)}H${r2(x)}Z`;
        const put = a => shape === "page" ? scene.path(page, a) : scene.rect(x, y, w, h, { rx: m.round, ...a });
        if (m.tint) p.area(put, m.tint, { card: true, layer: "nodes" });
        else put({ fill: p.T.panel, layer: "nodes" });
        if (shape === "page") {
          p.stroke(null, { ...st, d: page }, "nodes");
          p.stroke(null, { ...st, line: "solid", weight: 0.8, d: `M${r2(x + w - fold)} ${r2(y)}V${r2(y + fold)}H${r2(x + w)}` }, "nodes");
        } else if (st.line && st.line !== "solid") p.stroke(corners(m.box), { ...st, closed: true }, "nodes");
        else put({ fill: "none", stroke: p.T.hue(m.tint).line, sw: st.weight, layer: "nodes" });
      }
      m.texts.forEach(t => p.words(t));
    },
    dot(scene, m, p) {
      p.spot(m.shape, m.at, m.r, m.tint, "nodes");
      const printBadge = p.T.ink && m.side === "on" && m.shape !== "ring" && m.tint !== "ink";
      m.texts.forEach(t => p.words(t, "labels", printBadge ? { ink: "pen", halo: p.T.paper, haloW: 4 } : {}));
    },
    link(scene, m, p) {
      if (m.hidden || !m.pieces?.length) return;
      const weight = m.weight ?? 1.4, pieces = m.pieces.filter(s => s.length > 1), arrow = m.arrow || "none";
      if (!pieces.length) return;
      if (arrow === "end" || arrow === "both") pieces.push(p.tip(pieces.pop(), m.tint, weight, "links"));
      if (arrow === "start" || arrow === "both") pieces.unshift(p.tip(pieces.shift().reverse(), m.tint, weight, "links"));
      for (const s of pieces) p.stroke(s, { tint: m.tint, line: m.line, weight }, "links");
      m.texts.forEach(t => p.words(t));
    },
    text: (scene, m, p) => p.words(m.texts[0], m.style === "label" || !m.style ? "labels" : "titles"),
    shape(scene, m, p) {
      if (m.object) return scene.place(...m.at, m.scale ?? 1, m.flip, () => {
        for (const { type, width, op, fillOp, ...cmd } of late("elevation-objects").objectCommands(scene.c, m.object)) {
          const st = { fill: cmd.fill, stroke: cmd.stroke, sw: width ?? 0.8, strokeOp: op, fillOp: fillOp ?? op, dash: cmd.dash && String(cmd.dash).split(/[ ,]+/).map(Number), cap: cmd.cap, join: cmd.join, layer: "nodes" };
          if (type === "path") scene.path(cmd.d, st);
          else if (type === "rect") scene.rect(cmd.x, cmd.y, cmd.w, cmd.h, st);
          else if (type === "circle") scene.circle(cmd.cx, cmd.cy, cmd.r, st);
          else if (type === "ellipse") scene.ellipse(cmd.cx, cmd.cy, cmd.rx, cmd.ry, st);
          else scene.line(cmd.x1, cmd.y1, cmd.x2, cmd.y2, st);
        }
      });
      if (m.fill === "paper") scene.path(m.d, { fill: p.T.panel, layer: "nodes" });
      else if (m.fill && p.standard === 3) scene.path(m.d, { fill: engraved(p.T, m.fill, m.line === "none" ? m.weight ?? 0 : 0), layer: "nodes" });
      else if (m.fill) p.area(st => scene.path(m.d, st), m.fill, { card: true, layer: "nodes" });
      if (m.line !== "none") p.stroke(null, { tint: m.tint, line: m.line, weight: m.weight ?? 1.3, d: m.d }, "nodes");
    },
    key(scene, m, p) {
      for (const it of m.swatches) {
        const [x, y] = it.at;
        if (it.line) {
          const s = [[x, y], [x + 25, y]];
          p.stroke(it.arrow ? p.tip(s, it.tint, 1.4, "legend") : s, { tint: it.tint, line: it.line, weight: 1.4 }, "legend");
        } else if (it.shape) p.spot(it.shape, [x + 12, y], 5.5, it.tint, "legend");
        else {
          p.area(st => scene.rect(x + 1, y - 6.5, 23, 13, { rx: 2, ...st }), it.tint || "ink", { card: true, layer: "legend" });
          scene.rect(x + 1, y - 6.5, 23, 13, { rx: 2, fill: "none", stroke: p.T.hue(it.tint).line, sw: 0.9, layer: "legend" });
        }
      }
      m.texts.forEach(t => p.words(t, "legend"));
    },
    cartouche(scene, m, p) {
      const { T } = p, [x, y, w, h] = m.box, [cx, ry, long] = m.rule, half = long / 2;
      scene.rect(x, y, w, h, { rx: 4, fill: T.panel, stroke: T.pen, sw: 1.2, layer: "titles" });
      scene.rect(x + 4, y + 4, w - 8, h - 8, { rx: 2.5, fill: "none", stroke: T.trim, sw: 0.65, opacity: 0.75, layer: "titles" });
      scene.path(`M${r2(cx - half)} ${r2(ry)}H${r2(cx - 14)}L${r2(cx)} ${r2(ry - 5.5)}L${r2(cx + 14)} ${r2(ry)}H${r2(cx + half)}M${r2(cx - 50)} ${r2(ry)}Q${r2(cx - 20)} ${r2(ry)} ${r2(cx - 16)} ${r2(ry + 5.5)}Q${r2(cx - 11)} ${r2(ry + 10)} ${r2(cx)} ${r2(ry)}Q${r2(cx + 11)} ${r2(ry + 10)} ${r2(cx + 16)} ${r2(ry + 5.5)}Q${r2(cx + 20)} ${r2(ry)} ${r2(cx + 50)} ${r2(ry)}`,
        { fill: "none", stroke: T.pen, sw: 1, layer: "titles" });
      scene.circle(cx, ry, 2.8, { fill: T.trim, layer: "titles" });
      for (const s of [-half, half]) scene.circle(cx + s, ry, 1.8, { fill: T.pen, layer: "titles" });
      m.texts.forEach(t => p.words(t, "titles"));
    },
  };

  // The border that the maps have, with its degree bars and corners.
  function ground(scene, T) {
    scene.rect(0, 0, W, H, { fill: T.paper, layer: "bg" });
    if (T.ink) return;
    const stops = T.dark
      ? [[0, colorMix(T.paper, "#1b3348", 0.42)], [0.72, T.paper], [1, T.fade]]
      : [[0, colorMix(T.paper, "#fffaf0", 0.45)], [0.62, T.paper], [1, colorMix(T.paper, T.fade, 0.2)]];
    const wash = scene.grad("board_paper", { kind: "radial", cx: W / 2, cy: H * 0.47, r: W * 0.62, stops: stops.map(([off, color]) => ({ off, color })) });
    scene.rect(0, 0, W, H, { fill: wash, layer: "bg" });
  }
  function frame(scene, c, T) {
    const layer = "ornaments";
    scene.path("M0 0H1400V960H0ZM7 7V953H1393V7Z", { fill: T.paper, fillRule: "evenodd", layer });
    let bars = "";
    for (let x = 14; x < 1386; x += 68) for (const y of [7.5, 948.5]) bars += `M${x} ${y}h${Math.min(34, 1386 - x)}v4h${-Math.min(34, 1386 - x)}Z`;
    for (let y = 14; y < 946; y += 64) for (const x of [7.5, 1388.5]) bars += `M${x} ${y}h4v${Math.min(32, 946 - y)}h-4Z`;
    scene.path(bars, { fill: T.pen, opacity: 0.22, layer });
    scene.rect(7, 7, 1386, 946, { fill: "none", stroke: T.pen, sw: 2, layer });
    scene.rect(12, 12, 1376, 936, { fill: "none", stroke: T.pen, sw: 0.85, layer });
    const [lines, leaf, seed] = late("ornament").cornerFiligreeCommands(T);
    for (const [x, y, sx, sy] of [[12, 12, 1, 1], [1388, 12, -1, 1], [12, 948, 1, -1], [1388, 948, -1, -1]]) {
      scene.place(x, y, [sx, sy], false, () => {
        scene.path(lines.d, { fill: "none", stroke: T.trim, sw: 1, layer });
        scene.path(leaf.d, { fill: T.trim, layer });
        scene.circle(seed.cx, seed.cy, seed.r, { fill: T.pen, layer });
      });
    }
  }

  // Selecting one mark leaves its links, and what they lead to, at full strength.
  function lit(laid, id) {
    const m = laid.byId.get(id) || laid.marks.find(x => x.id === id);
    if (!m) return null;
    const keep = new Set([m, ...(m.ends || [])]);
    for (const l of laid.marks) if (l.kind === "link" && l.ends.includes(m)) for (const x of [l, ...l.ends]) keep.add(x);
    return keep;
  }

  function hit(scene, laid, m, T, triggers) {
    const near = laid.marks.filter(l => l.kind === "link" && l.ends.includes(m));
    const relatedIds = [...new Set(m.ends ? m.ends.map(e => e?.id) : near.flatMap(l => [l.id, ...l.ends.map(e => e?.id)]))].filter(id => id && id !== m.id);
    const label = m.texts?.[0] && bounds(m.texts[0].quad);
    const [x, y, w, h] = m.kind === "band" && label ? [label[0] - 5, label[1] - 4, label[2] + 10, label[3] + 8] : m.box;
    scene.hit({
      id: m.id, title: m.name, note: m.note, locator: m.locator, refs: m.refs, color: T.hue(m.tint).line, relatedIds,
      ...(triggers.has(m.id) ? { meta: { clickPatch: { focusId: m.id } } } : {}),
      subtitle: m.kind === "link" ? m.ends.map(e => e?.name || "").filter(Boolean).join(" → ") : m.kind === "card" ? m.text?.replaceAll("\n", " ") : "",
      ...(m.kind === "link" ? { line: m.pts } : m.kind === "dot" ? { cx: m.at[0], cy: m.at[1], r: m.r + 1 } : { x, y, w, h, rx: m.round || 4 }),
    });
  }

  function tagList(v) {
    if (Array.isArray(v)) return v.map(String);
    if (typeof v === "string" && v.trim()) return [v.trim()];
    return [];
  }

  function matchesWhen(cond, state) {
    if (!cond || typeof cond !== "object") return false;
    const checks = [
      ["lens", state.lens],
      ["hypothesis", state.hypothesis],
      ["mode", state.mode],
      ["focus", state.focus],
    ].filter(([k]) => cond[k] !== undefined);
    if (!checks.length) return false;
    return checks.every(([k, active]) => active && tagList(cond[k]).includes(active));
  }

  function resolveBoardMarks(rawMarks, geo, view) {
    const focus = view?.focusId || null;
    const activeLens = view?.lens && view.lens !== "all" ? String(view.lens) : null;
    const hypIds = new Set((geo?.hypotheses || []).map(h => h.id));
    const defaultHyp = (geo?.hypotheses || []).find(h => h.default)?.id || null;
    const explicitMode = view?.mode ? String(view.mode) : null;
    const explicitHyp = view?.hypothesis ? String(view.hypothesis) : null;
    const activeMode = explicitMode || explicitHyp || defaultHyp || "all";
    const activeHyp = explicitHyp
      ? (explicitHyp === "all" ? null : explicitHyp)
      : (activeMode !== "all" && (hypIds.has(activeMode) || rawMarks.some(m => tagList(m.hypothesis).includes(activeMode))) ? activeMode : null);
    const state = { lens: activeLens, hypothesis: activeHyp, mode: activeMode !== "all" ? activeMode : null, focus };

    const triggers = new Set(rawMarks.filter(m => m.onFocus).map(m => m.onFocus));
    const pre = [];
    for (const m of rawMarks) {
      if (m.onFocus && m.onFocus !== focus && (!focus || m.id !== focus)) continue;
      const cond = m.when;
      const hitWhen = cond ? matchesWhen(cond, state) : false;
      if (cond?.show === "only" && !hitWhen) continue;
      if (cond?.show === "hide" && hitWhen) continue;
      let next = m;
      if (hitWhen && (cond.tint || cond.line || cond.weight !== undefined || cond.alpha !== undefined)) {
        next = {
          ...m,
          ...(cond.tint ? { tint: cond.tint } : {}),
          ...(cond.line ? { line: cond.line } : {}),
          ...(cond.weight !== undefined ? { weight: cond.weight } : {}),
          ...(cond.alpha !== undefined ? { _whenAlpha: cond.alpha } : {}),
        };
      }
      pre.push(next);
    }
    const visibleIds = new Set(pre.filter(m => m.id).map(m => m.id));
    const out = pre.filter(m => {
      if (m.mark !== "link") return true;
      if (typeof m.from === "string" && !visibleIds.has(m.from)) return false;
      if (typeof m.to === "string" && !visibleIds.has(m.to)) return false;
      return true;
    });
    return { marks: out, triggers, state, hypIds, explicitAll: Boolean((explicitMode === "all" || explicitHyp === "all") && defaultHyp) };
  }

  registry.register("board", function build(scene, spec, c, geo, data, view) {
    // A focus-only link or conditional mark has no ink, hit area or related entries until active.
    const rawMarks = Array.isArray(spec) ? spec : [];
    const { marks: shown, triggers, state, explicitAll } = resolveBoardMarks(rawMarks, geo, view);
    const focus = state.focus;
    const p = painter(scene, c, geo?.standard), laid = layout(shown, about(geo, data));
    const keep = focus ? lit(laid, focus) : null;
    const books = view?.activeBooks?.length ? new Set(view.activeBooks) : null;
    ground(scene, p.T);
    for (const m of laid.marks) {
      if (m.hidden) continue;
      const src = shown[m.i] || {};
      const mLenses = tagList(src.lens);
      const mHyps = tagList(src.hypothesis);
      const lensDim = Boolean(state.lens && mLenses.length && !mLenses.includes(state.lens));
      const hypDim = Boolean(state.hypothesis && mHyps.length && !mHyps.includes(state.hypothesis));
      // Opening a mark temporarily brings its whole neighbourhood into focus.
      const dim = keep ? !keep.has(m) && ["card", "dot", "link", "shape"].includes(m.kind)
        : (lensDim || hypDim || Boolean(books && m.books && !m.books.some(b => books.has(b))));
      const alpha = src._whenAlpha !== undefined ? src._whenAlpha : (dim ? 0.24 : 1);
      scene.withAlpha(alpha, () => draw[m.kind](scene, m, p));
    }
    if (laid.title) draw.cartouche(scene, laid.title, p);
    frame(scene, c, p.T);
    for (const m of laid.marks) if (m.note && !m.hidden) hit(scene, laid, m, p.T, triggers);
    const on = keep && laid.byId.get(focus);
    const activeHypObj = state.hypothesis ? (geo?.hypotheses || []).find(h => h.id === state.hypothesis) : null;
    const geometry = { kind: "board", archetype: "board" };
    if (keep && triggers.has(focus)) {
      // Include the whole path, even when a bend or an unlabelled end has no hit of its own.
      const points = [...keep].filter(Boolean).flatMap(m => [
        ...corners(m.box), ...(m.texts || []).flatMap(t => t.quad),
      ]);
      const [x, y, w, h] = bounds(points);
      geometry.focusBox = [x - 62, y - 48, w + 124, h + 96];
    }
    const readout = on
      ? { title: on.name, subtitle: on.locator || "", summary: on.name, metrics: [], note: on.note || "" }
      : activeHypObj
        ? { title: activeHypObj.label, subtitle: activeHypObj.locator || "", summary: activeHypObj.label, metrics: [], note: activeHypObj.note || "" }
        : null;
    scene.setMeta({
      dynamicActive: Boolean(keep || books || state.lens || state.hypothesis || state.mode || explicitAll),
      readout,
      geometry,
    });
  });

  return { layout, measure, measurable, outline, about, bounds, corners, within, length, hues, styles, palette, resolveBoardMarks };
})(
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasScene : AtlasScene,
  typeof module !== "undefined" ? require("./diagram-00-scene").AtlasDiagramRegistry : AtlasDiagramRegistry,
  // Two later files in the bundle. They exist by the time a board is drawn.
  name => typeof module !== "undefined" ? require("./" + name) : name === "ornament" ? AtlasOrnament : AtlasElevationObjects,
);
if (typeof module !== "undefined") module.exports = AtlasBoard;
