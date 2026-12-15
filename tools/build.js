// Generate either a standalone offline reader (--out FILE) or a lazy-loaded
// multi-asset static site (--site DIR) for fast web deployment (e.g. GitHub Pages).
// No current time, absolute paths, or filesystem discovery enters generated outputs.
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { library } = require("./data");
const { canon, renderBible, travelIndex } = require("./bible");
const { renderStudies } = require("./studies");
const companions = (data) => ({
  ...(data.bible ? { travels: travelIndex(), bible: canon.map(({ code, name, title, web }) => [code, name, title, web]) } : {}),
  ...(data.studies ? { studies: true } : {}),
});
const { cli } = require("./cli");
const { esc } = require("../atlas/render/base");
const { otherNames } = require("../atlas/render/genealogy");
const { getReliefAsset } = require("../engine/relief");
const { fontFiles, fontsCSS } = require("../engine/assets");

const root = path.join(__dirname, "../atlas");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8").replaceAll("\r\n", "\n");

const CANVAS_MODULES = [
  "core.js",
  "sprites.js",
  "ornament.js",
  "land.js",
  "sky.js",
  "elevation.js",
  "genealogy.js",
  "timeline.js",
  "labels.js",
  "journeys.js",
  "hit.js",
];

const READER_MODULES = [
  "state.js",
  "compositor.js",
  "catalogue.js",
  "explorer.js",
  "journeys-ui.js",
  "search.js",
  "export.js",
  "main.js",
];

function resolveGroup(subdir, order, fallback) {
  const dir = path.join(root, subdir);
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
    const present = order.filter((f) => fs.existsSync(path.join(dir, f)));
    if (present.length === order.length || !fs.existsSync(path.join(root, fallback))) {
      return present.map((f) => `${subdir}/${f}`);
    }
  }
  return [fallback];
}

function loadScripts() {
  const layers = fs
    .readdirSync(path.join(root, "render"))
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => "render/" + f);
  const canvasFiles = resolveGroup("canvas", CANVAS_MODULES, "canvas.js");
  const readerFiles = resolveGroup("reader", READER_MODULES, "reader.js");
  return [...layers, "cartography.js", "journeys.js", ...canvasFiles, ...readerFiles].map(read).join("\n");
}

// Lexer-aware CSS comment & safe whitespace minifier.
// Preserves strings, url(...) payloads, calc() arithmetic spaces, and media-query spacing.
function minifyCSS(css) {
  let out = "";
  const n = css.length;
  let i = 0;
  let pendingSpace = false;

  const flushSpace = (nextCh) => {
    if (!pendingSpace) return;
    pendingSpace = false;
    if (!out.length) return;
    const prev = out[out.length - 1];
    if (
      prev === "{" ||
      prev === "}" ||
      prev === ";" ||
      prev === "," ||
      prev === ":" ||
      prev === "(" ||
      prev === "[" ||
      nextCh === "{" ||
      nextCh === "}" ||
      nextCh === ";" ||
      nextCh === "," ||
      nextCh === ")" ||
      nextCh === "]"
    ) {
      return;
    }
    out += " ";
  };

  while (i < n) {
    const ch = css[i];
    // Comment
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end < 0 ? n : end + 2;
      continue;
    }
    // Quoted string
    if (ch === '"' || ch === "'") {
      flushSpace(ch);
      const q = ch;
      out += ch;
      i++;
      while (i < n) {
        const c = css[i];
        out += c;
        i++;
        if (c === "\\" && i < n) {
          out += css[i];
          i++;
        } else if (c === q) {
          break;
        }
      }
      continue;
    }
    // Unquoted or quoted url(...)
    if (
      (ch === "u" || ch === "U") &&
      css.slice(i, i + 4).toLowerCase() === "url(" &&
      (i === 0 || !/[A-Za-z0-9_-]/.test(css[i - 1]))
    ) {
      flushSpace(ch);
      out += "url(";
      i += 4;
      while (i < n && /\s/.test(css[i])) i++;
      if (css[i] === '"' || css[i] === "'") {
        const q = css[i];
        out += q;
        i++;
        while (i < n) {
          const c = css[i];
          out += c;
          i++;
          if (c === "\\" && i < n) {
            out += css[i];
            i++;
          } else if (c === q) {
            break;
          }
        }
        while (i < n && /\s/.test(css[i])) i++;
        if (css[i] === ")") {
          out += ")";
          i++;
        }
      } else {
        let start = i;
        while (i < n && css[i] !== ")") i++;
        out += css.slice(start, i).trim();
        if (css[i] === ")") {
          out += ")";
          i++;
        }
      }
      continue;
    }
    // Whitespace
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f") {
      pendingSpace = true;
      i++;
      continue;
    }
    // Drop redundant semicolon immediately before }
    if (ch === "}" && out.endsWith(";")) {
      out = out.slice(0, -1);
    }
    flushSpace(ch);
    out += ch;
    i++;
  }
  return out;
}

const REGEX_KEYWORDS = new Set([
  "return",
  "case",
  "throw",
  "in",
  "instanceof",
  "typeof",
  "void",
  "delete",
  "new",
  "do",
  "else",
  "of",
  "yield",
  "await",
]);
const CTRL_KEYWORDS = new Set(["if", "while", "for", "with"]);

// Lexer-aware JS comment & indentation/blank-line stripper.
// Preserves strings, template literals (verbatim), regex literals, and line breaks for 100% ASI safety.
function minifyJS(code) {
  const n = code.length;
  const lines = [];
  let cur = "";
  let i = 0;
  let state = "code"; // "code" | "template"
  const templateStack = [];
  const parenStack = [];
  let prevTok = "start"; // "start" | "val" | "op" | "open" | "close" | "ctrl_kw" | "ctrl_close" | "kw_regex" | "block_close"

  const pushLine = () => {
    const trimmed = cur.replace(/[ \t]+$/, "");
    if (trimmed.length > 0) lines.push(trimmed);
    cur = "";
  };

  const canStartRegex = () =>
    prevTok === "start" ||
    prevTok === "op" ||
    prevTok === "open" ||
    prevTok === "ctrl_close" ||
    prevTok === "kw_regex" ||
    prevTok === "block_close";

  while (i < n) {
    if (state === "template") {
      const ch = code[i];
      if (ch === "\\") {
        cur += code.slice(i, i + 2);
        i += 2;
        continue;
      }
      if (ch === "`") {
        cur += "`";
        i++;
        templateStack.pop();
        state = "code";
        prevTok = "val";
        continue;
      }
      if (ch === "$" && code[i + 1] === "{") {
        cur += "${";
        i += 2;
        state = "code";
        prevTok = "open";
        continue;
      }
      if (ch === "\n") {
        lines.push(cur);
        cur = "";
        i++;
        continue;
      }
      cur += ch;
      i++;
      continue;
    }

    const ch = code[i];
    // Leading horizontal whitespace at line start
    if (cur.length === 0 && (ch === " " || ch === "\t")) {
      i++;
      continue;
    }
    if (ch === "\n") {
      pushLine();
      i++;
      continue;
    }
    if (ch === "\r") {
      i++;
      continue;
    }
    // Single-line comment
    if (ch === "/" && code[i + 1] === "/") {
      i += 2;
      while (i < n && code[i] !== "\n") i++;
      continue;
    }
    // Block comment
    if (ch === "/" && code[i + 1] === "*") {
      let hasNewline = false;
      i += 2;
      while (i < n && !(code[i] === "*" && code[i + 1] === "/")) {
        if (code[i] === "\n") hasNewline = true;
        i++;
      }
      i = Math.min(n, i + 2);
      if (hasNewline) {
        pushLine();
      } else if (cur.length > 0 && cur[cur.length - 1] !== " " && cur[cur.length - 1] !== "\t") {
        cur += " ";
      }
      continue;
    }
    // Quoted strings
    if (ch === "'" || ch === '"') {
      const q = ch;
      let start = i;
      i++;
      while (i < n) {
        const c = code[i];
        if (c === "\\") {
          i += 2;
          continue;
        }
        i++;
        if (c === q) break;
      }
      cur += code.slice(start, i);
      prevTok = "val";
      continue;
    }
    // Template literal start
    if (ch === "`") {
      cur += "`";
      i++;
      templateStack.push({ braceDepth: 0 });
      state = "template";
      continue;
    }
    // Regex literal vs division operator
    if (ch === "/" && canStartRegex()) {
      let start = i;
      i++;
      let inClass = false;
      while (i < n) {
        const c = code[i];
        if (c === "\\") {
          i += 2;
          continue;
        }
        if (c === "[" && !inClass) {
          inClass = true;
          i++;
          continue;
        }
        if (c === "]" && inClass) {
          inClass = false;
          i++;
          continue;
        }
        i++;
        if (c === "/" && !inClass) break;
      }
      while (i < n && /[a-zA-Z]/.test(code[i])) i++;
      cur += code.slice(start, i);
      prevTok = "val";
      continue;
    }
    // Identifier / keyword
    if (/[A-Za-z_$]/.test(ch)) {
      let start = i;
      i++;
      while (i < n && /[A-Za-z0-9_$]/.test(code[i])) i++;
      const word = code.slice(start, i);
      cur += word;
      if (REGEX_KEYWORDS.has(word)) prevTok = "kw_regex";
      else if (CTRL_KEYWORDS.has(word)) prevTok = "ctrl_kw";
      else prevTok = "val";
      continue;
    }
    // Number literal
    if (/[0-9]/.test(ch)) {
      let start = i;
      i++;
      while (i < n && /[0-9a-zA-Z._]/.test(code[i])) {
        if ((code[i] === "e" || code[i] === "E") && (code[i + 1] === "+" || code[i + 1] === "-")) {
          i += 2;
          continue;
        }
        i++;
      }
      cur += code.slice(start, i);
      prevTok = "val";
      continue;
    }
    // Horizontal space inside line
    if (ch === " " || ch === "\t") {
      cur += ch;
      i++;
      continue;
    }
    // ++ / -- distinguish postfix from prefix for regex-vs-division
    if ((ch === "+" && code[i + 1] === "+") || (ch === "-" && code[i + 1] === "-")) {
      cur += ch + ch;
      i += 2;
      prevTok = prevTok === "val" || prevTok === "close" ? "val" : "op";
      continue;
    }
    // Parens / braces / brackets
    if (ch === "(") {
      parenStack.push(prevTok === "ctrl_kw");
      cur += ch;
      i++;
      prevTok = "open";
      continue;
    }
    if (ch === ")") {
      const wasCtrl = parenStack.pop() || false;
      cur += ch;
      i++;
      prevTok = wasCtrl ? "ctrl_close" : "close";
      continue;
    }
    if (ch === "[") {
      cur += ch;
      i++;
      prevTok = "open";
      continue;
    }
    if (ch === "]") {
      cur += ch;
      i++;
      prevTok = "close";
      continue;
    }
    if (ch === "{") {
      if (templateStack.length > 0) templateStack[templateStack.length - 1].braceDepth++;
      cur += ch;
      i++;
      prevTok = "open";
      continue;
    }
    if (ch === "}") {
      cur += ch;
      i++;
      if (templateStack.length > 0) {
        const top = templateStack[templateStack.length - 1];
        if (top.braceDepth === 0) {
          state = "template";
          continue;
        }
        top.braceDepth--;
      }
      prevTok = "block_close";
      continue;
    }
    // Punctuator / operator
    cur += ch;
    i++;
    prevTok = "op";
  }
  pushLine();
  const result = lines.join("\n");
  // Compile-check minified output so syntax regressions are impossible.
  new vm.Script(result);
  return result;
}

// ─────────────── Pure-Node SVG Thumbnail Generator (thumbs/<id>.svg) ───────────────
function distSqToSegment(p, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-9) return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  const px = a[0] + t * dx,
    py = a[1] + t * dy;
  return (p[0] - px) ** 2 + (p[1] - py) ** 2;
}

function simplifyLine(pts, tol) {
  if (!pts || pts.length <= 2) return pts || [];
  const tolSq = tol * tol;
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [lo, hi] = stack.pop();
    if (hi - lo <= 1) continue;
    let maxD = -1,
      idx = -1;
    const a = pts[lo],
      b = pts[hi];
    for (let i = lo + 1; i < hi; i++) {
      const d = distSqToSegment(pts[i], a, b);
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (maxD > tolSq && idx > lo) {
      keep[idx] = 1;
      stack.push([lo, idx], [idx, hi]);
    }
  }
  const out = [];
  for (let i = 0; i < pts.length; i++) if (keep[i]) out.push(pts[i]);
  return out;
}

function simplifyPoly(pts, tol) {
  if (!pts || pts.length < 3) return [];
  // Find vertex farthest from pts[0] to split the ring into two open chains.
  let far = 1,
    maxD = -1;
  const p0 = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const d = (pts[i][0] - p0[0]) ** 2 + (pts[i][1] - p0[1]) ** 2;
    if (d > maxD) {
      maxD = d;
      far = i;
    }
  }
  const first = simplifyLine(pts.slice(0, far + 1), tol);
  const second = simplifyLine([...pts.slice(far), pts[0]], tol);
  const ring = [...first.slice(0, -1), ...second.slice(0, -1)];
  return ring.length >= 3 ? ring : pts.slice(0, 3);
}

function polyArea(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  }
  return Math.abs(a) * 0.5;
}

function ptsInBox(pts, x0, y0, x1, y1) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const px = pts[i][0],
      py = pts[i][1];
    if (px < minX) minX = px;
    if (py < minY) minY = py;
    if (px > maxX) maxX = px;
    if (py > maxY) maxY = py;
  }
  return maxX >= x0 && minX <= x1 && maxY >= y0 && minY <= y1;
}

function renderThumbSVG(world) {
  const [vx, vy, vw, vh] = world.preview || [0, 0, 1400, 960];
  const chart = world.geography?.chart || "land";
  const styleList = world.styles ? Object.values(world.styles) : [];
  const c = styleList[0] || {};
  const pad = Math.max(vw, vh) * 0.08;
  const bx0 = vx - pad,
    by0 = vy - pad,
    bx1 = vx + vw + pad,
    by1 = vy + vh + pad;
  const eps = Math.max(2.2, vw / 180);
  const fine = vw < 320;
  const r = (v) => (fine ? Math.round(v * 10) / 10 : Math.round(v));
  const pathFrom = (pts, closed) => {
    if (!pts.length) return "";
    let d = `M${r(pts[0][0])},${r(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) d += `L${r(pts[i][0])},${r(pts[i][1])}`;
    return closed ? d + "Z" : d;
  };
  const sw = (k) => Math.round(Math.max(0.8, (vw / 360) * k) * 100) / 100;

  let defs = "";
  let body = "";

  if (chart === "stars") {
    const bg0 = c.paper || "#0e2234";
    const bg1 = c.sky || "#071320";
    const core = world.geography?.core || [vx + vw * 0.5, vy + vh * 0.5];
    const hasStarBody = (world.geography?.bodies || []).some((b) => b.kind === "star");
    defs +=
      `<radialGradient id="bg" cx="50%" cy="50%" r="72%"><stop offset="0%" stop-color="${esc(bg0)}"/><stop offset="100%" stop-color="${esc(bg1)}"/></radialGradient>` +
      `<radialGradient id="cg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${esc(c.core || "#f7cf86")}" stop-opacity=".52"/><stop offset="55%" stop-color="${esc(c.cloud || "#6bb4bc")}" stop-opacity=".14"/><stop offset="100%" stop-color="${esc(bg1)}" stop-opacity="0"/></radialGradient>`;
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="url(#bg)"/>`;
    if (!hasStarBody) {
      const gr = Math.min(vw, vh) * 0.42;
      body += `<circle cx="${r(core[0])}" cy="${r(core[1])}" r="${r(gr)}" fill="url(#cg)"/>`;
    }
    // Deterministic subtle starfield
    let seed = 0x811c9dc5;
    for (let i = 0; i < world.id.length; i++) seed = Math.imul(seed ^ world.id.charCodeAt(i), 0x01000193) >>> 0;
    const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    let dust = "";
    for (let i = 0; i < 36; i++) {
      const sx = vx + rand() * vw;
      const sy = vy + rand() * vh;
      const sr = sw(0.35 + rand() * 0.55);
      dust += `<circle cx="${r(sx)}" cy="${r(sy)}" r="${sr}"/>`;
    }
    body += `<g fill="${esc(c.dust || "#d2e6ff")}" opacity=".38">${dust}</g>`;

    // Spiral arms
    const arms = (world.geography?.arms || []).filter((a) => ptsInBox(a, bx0, by0, bx1, by1));
    if (arms.length) {
      const ad = arms.map((a) => pathFrom(simplifyLine(a, eps * 1.4), false)).join("");
      body += `<path d="${ad}" fill="none" stroke="${esc(c.cloud || "#6bb4bc")}" stroke-width="${r(vw * 0.045)}" stroke-linecap="round" opacity=".16"/>`;
    }
    // Belts
    for (const b of world.geography?.belts || []) {
      const rm = (b.inner + b.outer) * 0.5;
      const thick = Math.max(sw(2), b.outer - b.inner);
      const tf = b.angle ? ` transform="rotate(${r(b.angle)} ${r(b.center[0])} ${r(b.center[1])})"` : "";
      body += `<ellipse cx="${r(b.center[0])}" cy="${r(b.center[1])}" rx="${r(rm)}" ry="${r(rm * (b.aspect ?? 1))}" fill="none" stroke="${esc(c.dust || "#d2e6ff")}" stroke-width="${r(thick)}" stroke-dasharray="${sw(1.8)} ${sw(3.2)}" opacity=".22"${tf}/>`;
    }
    // Orbits
    let orbMarkup = "";
    for (const o of (world.geography?.orbits || []).slice(0, 48)) {
      if ((o.minZoom ?? 1) > 2.2) continue;
      const tf = o.angle ? ` transform="rotate(${r(o.angle)} ${r(o.center[0])} ${r(o.center[1])})"` : "";
      const dash = o.kind === "zone" ? ` stroke-dasharray="${sw(3)} ${sw(2.5)}"` : "";
      orbMarkup += `<ellipse cx="${r(o.center[0])}" cy="${r(o.center[1])}" rx="${r(o.rx)}" ry="${r(o.ry)}"${dash}${tf}/>`;
    }
    if (orbMarkup) {
      body += `<g fill="none" stroke="${esc(c.trim || "#e7c178")}" stroke-width="${sw(0.75)}" opacity=".36">${orbMarkup}</g>`;
    }
    // Hyperlanes
    const lanes = (world.geography?.lanes || [])
      .filter((l) => ptsInBox(l.points, bx0, by0, bx1, by1))
      .slice(0, 64);
    if (lanes.length) {
      const ld = lanes.map((l) => pathFrom(simplifyLine(l.points, eps * 1.2), false)).join("");
      body += `<path d="${ld}" fill="none" stroke="${esc(c.water || "#8fd0dc")}" stroke-width="${sw(0.85)}" opacity=".36"/>`;
    }
    // Celestial bodies
    for (const b of (world.geography?.bodies || []).slice(0, 32)) {
      const [bx, by] = b.at;
      if (bx + b.r < bx0 || bx - b.r > bx1 || by + b.r < by0 || by - b.r > by1) continue;
      const fill = b.tint || (b.kind === "star" ? c.core || "#f7cf86" : c.water || "#8fd0dc");
      if (b.kind === "star") {
        body += `<circle cx="${r(bx)}" cy="${r(by)}" r="${r(b.r * 2.2)}" fill="url(#cg)"/>`;
      }
      body += `<circle cx="${r(bx)}" cy="${r(by)}" r="${r(Math.max(sw(2), b.r))}" fill="${esc(fill)}" stroke="${esc(c.pen || "#f6e8c8")}" stroke-width="${sw(0.6)}" opacity=".92"/>`;
      if (b.rings) {
        const tf = b.rings.angle ? ` transform="rotate(${r(b.rings.angle)} ${r(bx)} ${r(by)})"` : "";
        body += `<ellipse cx="${r(bx)}" cy="${r(by)}" rx="${r(b.rings.rx)}" ry="${r(b.rings.ry)}" fill="none" stroke="${esc(c.trim || "#e7c178")}" stroke-width="${sw(1.1)}" opacity=".72"${tf}/>`;
      }
    }
    // Major settlements/systems
    const stars = Object.values(world.places?.settlements || [])
      .filter((s) => s[0] >= vx && s[0] <= vx + vw && s[1] >= vy && s[1] <= vy + vh);
    const majors = stars.filter((s) => s[4] === 1);
    const picked = (majors.length ? majors : stars).slice(0, 36);
    if (picked.length) {
      const pts = picked.map((s) => `<circle cx="${r(s[0])}" cy="${r(s[1])}" r="${sw(s[4] === 1 ? 2.1 : 1.3)}"/>`).join("");
      body += `<g fill="${esc(c.core || "#f7cf86")}" opacity=".88">${pts}</g>`;
    }
  } else if (chart === "elevation") {
    const horizon = world.geography?.horizon ?? 860;
    const skyTop = c.skyTop || "#d2dfe2";
    const skyBot = c.skyBottom || "#f5e9cd";
    const ground = c.ground || "#d8c096";
    defs += `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${esc(skyTop)}"/><stop offset="100%" stop-color="${esc(skyBot)}"/></linearGradient>`;
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="url(#sky)"/>`;
    if (horizon < vy + vh) {
      const gy = Math.max(vy, horizon);
      body += `<rect x="${r(vx)}" y="${r(gy)}" width="${r(vw)}" height="${r(vy + vh - gy)}" fill="${esc(ground)}"/>`;
    }
    // Strata
    for (const s of (world.geography?.strata || []).slice(0, 32)) {
      if (s.bottom < vy || s.top > vy + vh) continue;
      const sx = s.left ?? vx;
      const sr = s.right ?? vx + vw;
      const fill = s.tint || (s.kind === "cloud" ? c.cloud || "#fcf7ea" : s.kind === "subterranean" ? c.stoneShade || "#c2a57a" : c.paper || "#f6ead0");
      const op = s.tint ? 0.24 : s.kind === "cloud" ? 0.35 : 0.14;
      body += `<rect x="${r(sx)}" y="${r(s.top)}" width="${r(Math.max(1, sr - sx))}" height="${r(s.bottom - s.top)}" fill="${esc(fill)}" opacity="${op}"/>`;
      body += `<line x1="${r(sx)}" y1="${r(s.top)}" x2="${r(sr)}" y2="${r(s.top)}" stroke="${esc(c.grid || "#9d8462")}" stroke-width="${sw(0.55)}" opacity=".35"/>`;
    }
    // Background clouds
    let bgClouds = "";
    for (const cl of (world.geography?.clouds || []).slice(0, 24)) {
      if (cl[3]) continue;
      const [cx, cy, cs = 1] = cl;
      if (cx < bx0 || cx > bx1 || cy < by0 || cy > by1) continue;
      bgClouds += `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(34 * cs)}" ry="${r(11 * cs)}"/>`;
    }
    if (bgClouds) body += `<g fill="${esc(c.cloud || "#fcf7ea")}" opacity=".62">${bgClouds}</g>`;
    // Architectural structures (preserve draw order!)
    const structFills = {
      foundation: c.stoneShade || "#c2a57a",
      masonry: c.stone || "#e6d2aa",
      cutaway: c.cutaway || "#f8f0dc",
      interior: c.interior || "#ece0c3",
      roof: c.trim || "#7b4e24",
      metal: c.stoneShade || "#a69276",
      water: c.water || "#2a5d72",
      glass: c.skyTop || "#c7dfe3",
      scaffold: c.stoneShade || "#b9a17e",
    };
    const minStructArea = vw * vh * 0.00004;
    const visStructs = (world.geography?.structures || []).filter(
      (s) => ptsInBox(s.points, bx0, by0, bx1, by1) && polyArea(s.points) >= minStructArea,
    );
    const structStep = visStructs.length > 96 ? Math.ceil(visStructs.length / 96) : 1;
    let structMarkup = "";
    for (let i = 0; i < visStructs.length; i += structStep) {
      const s = visStructs[i];
      const simp = simplifyPoly(s.points, eps * 0.85);
      const fill = s.tint || structFills[s.kind] || c.stone || "#e6d2aa";
      const op = s.kind === "water" ? ' opacity=".65"' : s.kind === "glass" ? ' opacity=".7"' : "";
      structMarkup += `<path d="${pathFrom(simp, true)}" fill="${esc(fill)}"${op}/>`;
    }
    if (structMarkup) {
      body += `<g stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(0.8)}" stroke-linejoin="round">${structMarkup}</g>`;
    }
    // Primary structural lines (decks, walls, shafts, cables, rails)
    const visLines = (world.geography?.lines || [])
      .filter((l) => (l.minZoom ?? 1) <= 1.5 && ptsInBox(l.points, bx0, by0, bx1, by1))
      .slice(0, 80);
    if (visLines.length) {
      const ld = visLines.map((l) => pathFrom(simplifyLine(l.points, eps), false)).join("");
      body += `<path d="${ld}" fill="none" stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(0.75)}" opacity=".6"/>`;
    }
    // Horizon line
    if (horizon >= vy && horizon <= vy + vh) {
      body += `<line x1="${r(vx)}" y1="${r(horizon)}" x2="${r(vx + vw)}" y2="${r(horizon)}" stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(1.1)}" opacity=".55"/>`;
    }
  } else if (chart === "genealogy") {
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="${esc(c.paper || "#f6ead0")}"/>`;
    for (let i = 0; i < (world.geography?.bands || []).length; i++) {
      const b = world.geography.bands[i];
      body += `<rect x="${r(b.left)}" y="${r(b.top)}" width="${r(b.right - b.left)}" height="${r(b.bottom - b.top)}" rx="${sw(4)}" fill="${esc(b.tint || (i % 2 ? c.bandAlt : c.band) || "#ebd9b4")}" opacity=".35"/>`;
    }
    const nodePos = new Map((world.geography?.nodes || []).map((n) => [n.id, n.at]));
    let ePath = "", loopPath = "";
    for (const u of world.geography?.unions || []) {
      for (const pid of u.partners) {
        const p = nodePos.get(pid);
        if (p) ePath += `M${r(p[0])},${r(p[1])}L${r(u.at[0])},${r(u.at[1])}`;
      }
      for (const cid of u.children || []) {
        const p = nodePos.get(cid);
        if (p) ePath += `M${r(u.at[0])},${r(u.at[1])}L${r(p[0])},${r(p[1])}`;
      }
    }
    for (const e of world.geography?.edges || []) {
      const a = nodePos.get(e.from), b = nodePos.get(e.to);
      if (!a || !b) continue;
      const seg = `M${r(a[0])},${r(a[1])}L${r(b[0])},${r(b[1])}`;
      if (e.kind === "time-loop" || e.kind === "bootstrap" || e.kind === "world-split") loopPath += seg;
      else ePath += seg;
    }
    if (ePath) body += `<path d="${ePath}" fill="none" stroke="${esc(c.blood || c.pen || "#473322")}" stroke-width="${sw(1.1)}" opacity=".65"/>`;
    if (loopPath) body += `<path d="${loopPath}" fill="none" stroke="${esc(c.loop || "#b52332")}" stroke-width="${sw(1.6)}" opacity=".88"/>`;
    const houseCol = new Map((world.geography?.houses || []).map((h) => [h.id, h.color]));
    for (const n of (world.geography?.nodes || []).slice(0, 72)) {
      const nw = n.w ?? 96, nh = n.h ?? 26;
      const col = (n.house && houseCol.get(n.house)) || c.trim || "#8a5a24";
      body += `<rect x="${r(n.at[0] - nw / 2)}" y="${r(n.at[1] - nh / 2)}" width="${r(nw)}" height="${r(nh)}" rx="${sw(3)}" fill="${esc(c.card || "#fbf4e2")}" stroke="${esc(col)}" stroke-width="${sw(1.1)}"/>`;
    }
  } else if (chart === "timeline") {
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="${esc(c.paper || "#f6ead0")}"/>`;
    for (let i = 0; i < (world.geography?.eras || []).length; i++) {
      const era = world.geography.eras[i];
      const top = era.yTop ?? 86, bot = era.yBottom ?? 918;
      body += `<rect x="${r(era.xLeft)}" y="${r(top)}" width="${r(era.xRight - era.xLeft)}" height="${r(bot - top)}" fill="${esc(era.tint || (i % 2 ? c.bandAlt : c.band) || "#eddcb9")}" opacity=".38"/>`;
    }
    for (const tr of world.geography?.tracks || []) {
      const xL = tr.xLeft ?? 24, xR = tr.xRight ?? 1376;
      body += `<rect x="${r(xL)}" y="${r(tr.yTop)}" width="${r(xR - xL)}" height="${r(tr.yBottom - tr.yTop)}" rx="${sw(3)}" fill="${esc(tr.tint || c.track || "#fbf4e2")}" stroke="${esc(c.trackBorder || "#a0845c")}" stroke-width="${sw(0.75)}" opacity=".52"/>`;
    }
    const ax = world.geography?.axis;
    if (ax) {
      body += `<line x1="${r(ax.xLeft)}" y1="${r(ax.y)}" x2="${r(ax.xRight)}" y2="${r(ax.y)}" stroke="${esc(c.axis || c.pen || "#3b2919")}" stroke-width="${sw(2)}"/>`;
    }
    const evPos = new Map((world.geography?.events || []).map((ev) => [ev.id, ev.at]));
    let lPath = "";
    for (const l of world.geography?.links || []) {
      const a = evPos.get(l.from), b = evPos.get(l.to);
      if (!a || !b) continue;
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2 + (b[0] < a[0] ? -55 : 35);
      lPath += `M${r(a[0])},${r(a[1])}Q${r(mx)},${r(my)} ${r(b[0])},${r(b[1])}`;
    }
    if (lPath) body += `<path d="${lPath}" fill="none" stroke="${esc(c.jump || c.accent || "#185a9d")}" stroke-width="${sw(1.3)}" opacity=".75"/>`;
    for (const ev of (world.geography?.events || []).slice(0, 64)) {
      body += `<circle cx="${r(ev.at[0])}" cy="${r(ev.at[1])}" r="${sw(ev.major ? 4.2 : 2.8)}" fill="${esc(ev.kind === "apocalypse" || ev.kind === "paradox" ? c.loop || "#b52332" : c.pen || "#2d2014")}"/>`;
    }
    // Vessels
    let vMarkup = "";
    for (const v of (world.geography?.vessels || []).slice(0, 16)) {
      const pt = Array.isArray(v) ? [v[0], v[1]] : v.at;
      const sc = Array.isArray(v) ? (v[2] ?? 1) : (v.scale ?? 1);
      if (pt[0] < bx0 || pt[0] > bx1 || pt[1] < by0 || pt[1] > by1) continue;
      vMarkup += `<ellipse cx="${r(pt[0])}" cy="${r(pt[1])}" rx="${r(14 * sc)}" ry="${r(6 * sc)}"/>`;
    }
    if (vMarkup) {
      body += `<g fill="${esc(c.paper || "#f6ead0")}" stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(0.7)}">${vMarkup}</g>`;
    }
    // Major landmarks
    const pts = Object.values(world.places?.settlements || {})
      .filter((s) => s[4] === 1 && s[0] >= vx && s[0] <= vx + vw && s[1] >= vy && s[1] <= vy + vh)
      .slice(0, 20);
    if (pts.length) {
      body += `<g fill="${esc(c.accent || c.trim || "#8f4a22")}" stroke="${esc(c.paper || "#f6ead0")}" stroke-width="${sw(0.6)}">${pts
        .map((s) => `<circle cx="${r(s[0])}" cy="${r(s[1])}" r="${sw(2.0)}"/>`)
        .join("")}</g>`;
    }
  } else {
    // land & urban survey
    const land = world.land || {};
    const survey = Boolean(world.geography?.survey);
    const hasCoast = (land.coast || []).length > 0;
    const oc0 = c.oceanCenter || c.sea || "#9ec0bf";
    const oc1 = c.oceanEdge || c.sea || "#7fa6a8";
    const lc0 = c.landCenter || c.paper || "#f7e9c4";
    const lc1 = c.landEdge || c.paper || "#dec18c";
    defs +=
      `<radialGradient id="sea" cx="50%" cy="46%" r="70%"><stop offset="0%" stop-color="${esc(oc0)}"/><stop offset="100%" stop-color="${esc(oc1)}"/></radialGradient>` +
      `<linearGradient id="lnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${esc(lc0)}"/><stop offset="100%" stop-color="${esc(lc1)}"/></linearGradient>`;

    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="${hasCoast ? "url(#sea)" : "url(#lnd)"}"/>`;

    let coastPath = "";
    if (hasCoast) {
      const visCoasts = land.coast.filter((p) => ptsInBox(p, bx0, by0, bx1, by1));
      coastPath = visCoasts.map((p) => pathFrom(simplifyPoly(p, eps), true)).join("");
      if (coastPath) {
        defs += `<clipPath id="cl"><path d="${coastPath}"/></clipPath>`;
        body += `<path d="${coastPath}" fill="none" stroke="${esc(c.shore || c.foam || "#fff6da")}" stroke-width="${sw(4.5)}" stroke-linejoin="round" opacity=".45"/>`;
        body += `<path d="${coastPath}" fill="url(#lnd)"/>`;
      }
    }

    let inland = "";
    // Biomes: deserts, marshes, forests
    const deserts = (land.deserts || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 32);
    if (deserts.length) {
      inland += `<path d="${deserts.map((p) => pathFrom(simplifyPoly(p, eps * 1.4), true)).join("")}" fill="#d8b982" opacity=".46"/>`;
    }
    const marshes = (land.marshes || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 32);
    if (marshes.length) {
      inland += `<path d="${marshes.map((p) => pathFrom(simplifyPoly(p, eps * 1.4), true)).join("")}" fill="#859f87" opacity=".42"/>`;
    }
    const forests = (land.forests || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 48);
    if (forests.length) {
      inland += `<path d="${forests.map((p) => pathFrom(simplifyPoly(p, eps * 1.5), true)).join("")}" fill="${esc(c.forest || c.green || "#8d9c63")}" opacity="${survey ? ".36" : ".44"}"/>`;
    }

    // Urban survey city blocks
    if ((land.blocks || []).length) {
      const visBlocks = land.blocks
        .filter((b) => (b.minZoom ?? 1) <= 2.2 && ptsInBox(b.points, bx0, by0, bx1, by1))
        .map((b) => ({ pts: b.points, area: polyArea(b.points) }))
        .sort((a, b) => b.area - a.area)
        .slice(0, 84);
      if (visBlocks.length) {
        const bd = visBlocks.map((b) => pathFrom(simplifyPoly(b.pts, eps * 0.8), true)).join("");
        inland += `<path d="${bd}" fill="${esc(c.landEdge || c.trim || "#dec18c")}" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(0.45)}" opacity=".42"/>`;
      }
    }

    // Lakes
    const lakes = (land.lakes || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 48);
    if (lakes.length) {
      inland += `<path d="${lakes.map((p) => pathFrom(simplifyPoly(p, eps), true)).join("")}" fill="${esc(oc0)}" stroke="${esc(c.water || "#224a59")}" stroke-width="${sw(0.75)}"/>`;
    }

    // Rivers
    const rivers = (land.rivers || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 80);
    if (rivers.length) {
      const rd = rivers.map((p) => pathFrom(simplifyLine(p, eps * 1.1), false)).join("");
      inland += `<path d="${rd}" fill="none" stroke="${esc(c.water || "#224a59")}" stroke-width="${sw(1.15)}" stroke-linecap="round" opacity=".76"/>`;
    }

    // Primary roads / urban streets / walls
    const roads = (land.roads || [])
      .filter((rd) => (rd.minZoom ?? 1) <= (survey ? 1.85 : 1.5) && rd.kind !== "sealane" && ptsInBox(rd.points, bx0, by0, bx1, by1))
      .slice(0, 84);
    if (roads.length) {
      const rdPath = roads.map((rd) => pathFrom(simplifyLine(rd.points, eps), false)).join("");
      inland += `<path d="${rdPath}" fill="none" stroke="${esc(c.trim || c.pen || "#74471c")}" stroke-width="${sw(survey ? 0.85 : 0.75)}" opacity="${survey ? ".52" : ".38"}"/>`;
    }

    // Mountain ridges & hills
    const ridges = (land.ridges || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 72);
    if (ridges.length) {
      const md = ridges.map((p) => pathFrom(simplifyLine(p, eps * 1.2), false)).join("");
      inland +=
        `<path d="${md}" fill="none" stroke="${esc(c.shadow || "#a9815d")}" stroke-width="${sw(4.2)}" stroke-linecap="round" stroke-linejoin="round" opacity=".42"/>` +
        `<path d="${md}" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(1.1)}" stroke-linecap="round" opacity=".56"/>`;
    }
    const hills = (land.hills || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 48);
    if (hills.length) {
      const hd = hills.map((p) => pathFrom(simplifyLine(p, eps * 1.3), false)).join("");
      inland += `<path d="${hd}" fill="none" stroke="${esc(c.shadow || "#a9815d")}" stroke-width="${sw(2.6)}" stroke-linecap="round" opacity=".32"/>`;
    }

    // Boundaries
    const bounds = (world.geography?.boundaries || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 32);
    if (bounds.length) {
      const bnd = bounds.map((p) => pathFrom(simplifyLine(p, eps * 1.2), false)).join("");
      inland += `<path d="${bnd}" fill="none" stroke="${esc(c.boundary || "#653d54")}" stroke-width="${sw(0.95)}" stroke-dasharray="${sw(3.5)} ${sw(2.5)}" opacity=".48"/>`;
    }

    if (inland) {
      body += hasCoast && coastPath ? `<g clip-path="url(#cl)">${inland}</g>` : inland;
    }
    if (coastPath) {
      body += `<path d="${coastPath}" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(1.25)}" stroke-linejoin="round" opacity=".88"/>`;
    }

    // Sea lanes (outside land clip)
    const seaLanes = (land.roads || [])
      .filter((rd) => rd.kind === "sealane" && ptsInBox(rd.points, bx0, by0, bx1, by1))
      .slice(0, 24);
    if (seaLanes.length) {
      const sld = seaLanes.map((rd) => pathFrom(simplifyLine(rd.points, eps * 1.3), false)).join("");
      body += `<path d="${sld}" fill="none" stroke="${esc(c.water || "#224a59")}" stroke-width="${sw(0.8)}" stroke-dasharray="${sw(3)} ${sw(3)}" opacity=".42"/>`;
    }

    // Major settlements
    const allTowns = Object.values(world.places?.settlements || {}).filter(
      (s) => (s[5] ?? 1) <= 1.5 && s[0] >= vx && s[0] <= vx + vw && s[1] >= vy && s[1] <= vy + vh,
    );
    const majorTowns = allTowns.filter((s) => s[4] === 1);
    const dots = (majorTowns.length ? majorTowns : allTowns).slice(0, 24);
    if (dots.length) {
      body += `<g fill="${esc(c.pen || "#312212")}" stroke="${esc(c.paper || "#f7e9c4")}" stroke-width="${sw(0.85)}">${dots
        .map((s) => `<circle cx="${r(s[0])}" cy="${r(s[1])}" r="${sw(s[4] === 1 ? 2.2 : 1.5)}"/>`)
        .join("")}</g>`;
    }
  }

  // Optional panel dividers
  const panels = world.geography?.panels;
  if (panels) {
    let pd = "";
    for (const px of panels.x || []) if (px > vx && px < vx + vw) pd += `M${r(px)},${r(vy)}V${r(vy + vh)}`;
    for (const py of panels.y || []) if (py > vy && py < vy + vh) pd += `M${r(vx)},${r(py)}H${r(vx + vw)}`;
    if (pd) {
      body += `<path d="${pd}" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(1.3)}" opacity=".6"/>`;
    }
  }

  const defTag = defs ? `<defs>${defs}</defs>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200" viewBox="${r(vx)} ${r(vy)} ${r(vw)} ${r(vh)}" preserveAspectRatio="xMidYMid slice">${defTag}${body}</svg>`;
}

// ─────────────── Model Deduplication & Compact Search v2 ───────────────
function pickMostCommon(items) {
  const counts = new Map();
  let bestObj = null,
    bestJson = null,
    bestCount = 0;
  for (const obj of items) {
    if (!obj) continue;
    const key = JSON.stringify(obj);
    const next = (counts.get(key) || 0) + 1;
    counts.set(key, next);
    if (next > bestCount) {
      bestCount = next;
      bestObj = obj;
      bestJson = key;
    }
  }
  return { obj: bestObj, json: bestJson };
}

// Include only references present in the requested subset of the atlas.
function readerCitations(data) {
  if (!data.citations) return {};
  const urls = new Set();
  for (const w of data.worlds) {
    for (const src of w.geography.sources || []) urls.add(src);
    for (const b of w.books) for (const src of b.sources) urls.add(src);
  }
  return { citations: Object.fromEntries(Object.entries(data.citations).filter(([url]) => urls.has(url))) };
}

// A work can have routes on several sheets. Count its title once on the
// collection shelf, keeping whole-work overviews separate from their parts.
function shelfCounts(worlds) {
  const shelves = new Map();
  for (const w of worlds) {
    if (w.geography?.chart === "genealogy") continue;
    if (!shelves.has(w.title)) shelves.set(w.title, new Map());
    const titles = shelves.get(w.title);
    for (const b of w.books) titles.set(b.title, b.unit || "book");
  }
  return Object.fromEntries([...shelves].map(([title, titles]) => {
    const counts = {};
    for (const unit of titles.values()) counts[unit] = (counts[unit] || 0) + 1;
    return [title, counts];
  }));
}

function deduplicateModel(data) {
  const styles = {};
  const defLayout = pickMostCommon(data.worlds.map((w) => w.layout));
  const defJourneys = pickMostCommon(data.worlds.map((w) => w.journeys));

  const worlds = data.worlds.map((w) => {
    const chart = w.geography?.chart || "land";
    if (!styles[chart]) styles[chart] = w.styles;
    const { styles: _s, layout: wLayout, journeys: wJourneys, ...rest } = w;
    if (wLayout && JSON.stringify(wLayout) !== defLayout.json) rest.layout = wLayout;
    if (wJourneys && JSON.stringify(wJourneys) !== defJourneys.json) rest.journeys = wJourneys;
    return rest;
  });

  return {
    title: data.title,
    subtitle: data.subtitle,
    sizes: data.sizes,
    styles,
    ...(defLayout.obj ? { layout: defLayout.obj } : {}),
    ...(defJourneys.obj ? { journeys: defJourneys.obj } : {}),
    ...readerCitations(data),
    ...companions(data),
    shelfCounts: shelfCounts(data.worlds),
    shared: { grain: data.shared.grain },
    worlds,
  };
}

// Compact v3 search index: string table, entity rows, grouped visits and optional person aliases.
// p: [worldIdx, nodeNameIdx, ...otherNameIndices]
// entityRows: [worldIdx, labelIdx, typeCode, bookIdx?]
//   typeCode: 0=Map, 1=Collection, 2=Region, 3=Book (bookTitle=label),
//             4=Traveler (routeName=label), 5=Group (routeName=label), 7=Landmark, 8=Detail
// groupedVisits: [worldIdx, bookIdx, routeIdx, stopIdx1, stopIdx2, ...]
function buildCompactSearch(worlds) {
  const entries = [];
  const map = new Map();
  const intern = (s) => {
    let rec = map.get(s);
    if (rec === undefined) {
      rec = { s, count: 0, order: entries.length };
      map.set(s, rec);
      entries.push(rec);
    }
    rec.count++;
    return rec.order;
  };
  const rawR = [];
  const rawG = [];
  const people = [];
  const aliasesByRoute = [];
  for (let wi = 0; wi < worlds.length; wi++) {
    const item = worlds[wi];
    rawR.push([wi, intern(item.name), 0]);
    if (item.title !== item.name) rawR.push([wi, intern(item.title), 1]);
    for (const area of Object.keys(item.places.regions)) rawR.push([wi, intern(area), 2]);
    const visited = new Set();
    for (const b of item.books) {
      const bIdx = intern(b.title);
      rawR.push([wi, bIdx, 3]);
      for (const route of b.routes) {
        const rIdx = intern(route.name);
        rawR.push([wi, rIdx, route.members ? 5 : 4, bIdx]);
        if (route.aliases?.length) aliasesByRoute.push([wi, bIdx, rIdx, ...route.aliases.map(intern)]);
        const uniqueStops = [...new Set(route.stops)];
        if (uniqueStops.length) {
          const gRow = [wi, bIdx, rIdx];
          for (const stop of uniqueStops) {
            gRow.push(intern(stop));
            visited.add(stop);
          }
          rawG.push(gRow);
        }
      }
    }
    const itemChart = item.geography?.chart || "land";
    const settleType = itemChart === "genealogy" ? 9 : itemChart === "timeline" ? 10 : 7;
    for (const name of Object.keys(item.places.settlements)) {
      if (settleType >= 9 || !visited.has(name)) rawR.push([wi, intern(name), settleType]);
    }
    for (const node of item.geography.nodes || []) {
      const aliases = otherNames(node);
      if (aliases.length) people.push([wi, intern(node.name), ...aliases.map(intern)]);
    }
    for (const name of Object.keys(item.places.details || {})) {
      if (!visited.has(name) && !Object.hasOwn(item.places.settlements, name)) {
        rawR.push([wi, intern(name), 8]);
      }
    }
  }
  // Frequency-sort string table deterministically so frequent references use 1-2 digit indices.
  const sorted = [...entries].sort((a, b) => b.count - a.count || a.order - b.order);
  const remap = new Int32Array(entries.length);
  const t = new Array(sorted.length);
  for (let i = 0; i < sorted.length; i++) {
    t[i] = sorted[i].s;
    remap[sorted[i].order] = i;
  }
  const r = rawR.map((row) =>
    row.length === 4 ? [row[0], remap[row[1]], row[2], remap[row[3]]] : [row[0], remap[row[1]], row[2]],
  );
  const g = rawG.map((row) => {
    const out = [row[0], remap[row[1]], remap[row[2]]];
    for (let i = 3; i < row.length; i++) out.push(remap[row[i]]);
    return out;
  });
  const p = people.map(([wi, ...idx]) => [wi, ...idx.map((i) => remap[i])]);
  const a = aliasesByRoute.map(([wi, ...idx]) => [wi, ...idx.map((i) => remap[i])]);
  return { v: 3, t, r, g, ...(p.length ? { p } : {}), ...(a.length ? { a } : {}) };
}

function buildServiceWorker(cacheHash) {
  return `const CACHE_NAME = "mythograph-${cacheHash}";
const SHELL = [
  "./",
  "index.html",
  "app.css",
  "app.js",
  "icon.svg",
  "manifest.webmanifest",
  "fonts/fonts.css",
  "fonts/Bold.woff2",
  "fonts/SemiBoldItalic.woff2",
  "data/manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("mythograph-") && k !== CACHE_NAME)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function cacheFirst(req) {
  return caches.open(CACHE_NAME).then((cache) =>
    cache.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      });
    }),
  );
}

function staleWhileRevalidate(req, fallbackUrl) {
  return caches.open(CACHE_NAME).then((cache) =>
    cache.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => hit || (fallbackUrl ? cache.match(fallbackUrl) : undefined));
      return hit || net;
    }),
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    const page = url.pathname.split("/").pop();
    const fallback = page === "bible.html" || page === "studies.html" ? page : "index.html";
    event.respondWith(staleWhileRevalidate(req, fallback));
    return;
  }
  const p = url.pathname;
  if (p.includes("/relief/") || p.includes("/relief-hd/") || p.includes("/fonts/")) {
    event.respondWith(cacheFirst(req));
    return;
  }
  event.respondWith(staleWhileRevalidate(req));
});

self.addEventListener("message", (event) => {
  const msg = event.data;
  if (
    !msg ||
    (msg.type !== "CACHE_URLS" && msg.type !== "CACHE_ALL" && msg.type !== "CACHE_WORLD") ||
    !Array.isArray(msg.urls)
  ) {
    return;
  }
  const reply = (payload) => {
    if (event.ports && event.ports[0]) event.ports[0].postMessage(payload);
    else if (event.source) event.source.postMessage(payload);
  };
  const scope = self.registration.scope;
  const targets = [...new Set(msg.urls)]
    .map((u) => {
      try {
        const resolved = new URL(u, scope);
        return resolved.origin === self.location.origin ? resolved.href : null;
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      let done = 0;
      let failed = 0;
      const total = targets.length;
      const concurrency = 4;
      let cursor = 0;
      const worker = async () => {
        while (cursor < total) {
          const url = targets[cursor++];
          try {
            const hit = await cache.match(url);
            if (!hit) {
              const res = await fetch(url);
              if (!res.ok) throw new Error("HTTP " + res.status);
              await cache.put(url, res);
            }
            done++;
          } catch {
            failed++;
          }
          if (event.source && !(event.ports && event.ports[0])) {
            event.source.postMessage({ type: "CACHE_PROGRESS", done, cached: done, failed, total });
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(concurrency, total || 1) }, worker));
      if (failed > 0 && done === 0) {
        reply({
          type: "CACHE_ERROR",
          done,
          cached: done,
          failed,
          total,
          message: "Offline save failed — check your connection.",
        });
      } else {
        const message =
          failed > 0
            ? \`Saved \${done}/\${total} assets for offline use (\${failed} unavailable).\`
            : msg.type === "CACHE_WORLD"
              ? "World saved for offline reading."
              : "Atlas cached for offline reading.";
        reply({ type: "CACHE_DONE", done, cached: done, failed, total, message });
      }
    })(),
  );
});
`;
}

function decodeReliefDataUri(uri) {
  if (!uri || typeof uri !== "string") return null;
  const idx = uri.indexOf(";base64,");
  if (idx < 0) return null;
  const mime = uri.slice(5, idx);
  const ext = mime === "image/webp" ? "webp" : "jpg";
  return { mime, ext, bytes: Buffer.from(uri.slice(idx + 8), "base64") };
}

function renderHTML(data, options = {}) {
  const shouldMinify = options.minify !== false;
  const rawScripts = loadScripts();
  const rawCss = read("reader.css").replace("/* HEADER */", read("header.css").trimEnd());
  const compact = deduplicateModel(data);
  const embed = (id, html) =>
    '<script type="application/json" id="' + id + '-data">' +
    JSON.stringify(html).replaceAll("<", "\\u003c") + "</script>";
  const embedded =
    (data.bible ? embed("bible", renderBible(undefined, data.shared.font)) : "") +
    (data.studies ? embed("studies", renderStudies(data.shared.font)) : "");
  const json = JSON.stringify(compact).replaceAll("<", "\\u003c");
  const parts = {
    SYMBOLS: read("symbols.svg").trimEnd(),
    TITLE: esc(data.title),
    SUBTITLE: esc(data.subtitle),
    ICON: encodeURIComponent(read("icon.svg").trim()),
    FONTS: data.shared.font,
    STYLES: shouldMinify ? minifyCSS(rawCss) : rawCss,
    DATA_TAG: `<script type="application/json" id="atlas-data">${json}</script>${embedded}`,
    LOGIC: shouldMinify ? minifyJS(rawScripts) : rawScripts,
  };
  // One pass prevents template-like text inside a map from being interpreted.
  return read("index.html").replace(
    /\/\* (TITLE|SUBTITLE|ICON|FONTS|STYLES|DATA_TAG|LOGIC|SYMBOLS) \*\//g,
    (_, k) => parts[k],
  );
}

function buildSite(data, dir, options = {}) {
  const shouldMinify = options.minify !== false;
  const vectorOnly = Boolean(options.vectorOnly || options.reliefTier === "none");
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  fs.mkdirSync(path.join(dir, "thumbs"), { recursive: true });
  fs.mkdirSync(path.join(dir, "fonts"), { recursive: true });

  const styles = {};
  const defLayout = pickMostCommon(data.worlds.map((w) => w.layout));
  const defJourneys = pickMostCommon(data.worlds.map((w) => w.journeys));
  const manifestWorlds = [];
  let totalBooks = 0,
    totalEntries = 0;

  for (const w of data.worlds) {
    const chart = w.geography?.chart || "land";
    if (!styles[chart]) styles[chart] = w.styles;
    const customLayout = w.layout && JSON.stringify(w.layout) !== defLayout.json;
    const customJourneys = w.journeys && JSON.stringify(w.journeys) !== defJourneys.json;

    const bookCount = w.books.length;
    const entryCount = w.books.reduce((n, b) => n + b.routes.length, 0);
    totalBooks += bookCount;
    totalEntries += entryCount;

    // Emit pure-Node SVG cover thumbnail (< 10 KB, crisp at all DPRs).
    const thumbFile = `thumbs/${w.id}.svg`;
    fs.writeFileSync(path.join(dir, thumbFile), renderThumbSVG(w));

    // Dual-tier WebP relief emission via strict content-addressed engine/relief.js.
    let reliefUrl = null;
    let reliefHdUrl = null;
    if (!vectorOnly) {
      let webAsset = getReliefAsset(w, { ...options, tier: "web" });
      if (!webAsset && w.relief) webAsset = decodeReliefDataUri(w.relief);
      if (webAsset) {
        const relFile = `relief/${w.id}.${webAsset.ext}`;
        fs.mkdirSync(path.join(dir, "relief"), { recursive: true });
        fs.writeFileSync(path.join(dir, relFile), webAsset.bytes);
        reliefUrl = relFile;
        if (options.reliefFormat !== "jpg") {
          let hdAsset = null;
          try {
            hdAsset = getReliefAsset(w, { ...options, tier: "print", reliefFormat: "webp" });
          } catch {
            hdAsset = null;
          }
          if (hdAsset && hdAsset.ext === "webp") {
            const hdFile = `relief-hd/${w.id}.webp`;
            fs.mkdirSync(path.join(dir, "relief-hd"), { recursive: true });
            fs.writeFileSync(path.join(dir, hdFile), hdAsset.bytes);
            reliefHdUrl = hdFile;
          }
        }
      }
    }

    // Per-world lazy payload holds geometry, places, passages, and books.
    const worldPayload = {
      id: w.id,
      geography: w.geography,
      land: w.land,
      places: w.places,
      passages: w.passages,
      books: w.books,
      ...(customLayout ? { layout: w.layout } : {}),
      ...(customJourneys ? { journeys: w.journeys } : {}),
      ...(reliefUrl ? { _reliefUrl: reliefUrl } : {}),
      ...(reliefHdUrl ? { _reliefHdUrl: reliefHdUrl } : {}),
    };
    fs.writeFileSync(path.join(dir, "data", w.id + ".json"), JSON.stringify(worldPayload));

    const regionNames = Object.keys(w.places.regions);
    manifestWorlds.push({
      id: w.id,
      name: w.name,
      title: w.title,
      author: w.author,
      category: w.category,
      preview: w.preview,
      chart,
      survey: Boolean(w.geography?.survey),
      ...(w.geography?.orbits?.length ? { orbital: true } : {}),
      hasLevels: Boolean(w.geography?.levels?.levels?.length),
      allLevels: Boolean(w.geography?.allLevels),
      ...(w.geography?.note ? { note: w.geography.note } : {}),
      regions: regionNames,
      _bookCount: bookCount,
      _entryCount: entryCount,
      _regionCount: regionNames.length,
      _series: [...new Set(w.books.map((b) => b.series))],
      _thumbUrl: thumbFile,
      _url: `data/${w.id}.json`,
      ...(reliefUrl ? { _reliefUrl: reliefUrl } : {}),
      ...(reliefHdUrl ? { _reliefHdUrl: reliefHdUrl } : {}),
    });
  }

  fs.writeFileSync(path.join(dir, "data", "search.json"), JSON.stringify(buildCompactSearch(data.worlds)));
  fs.writeFileSync(
    path.join(dir, "data", "manifest.json"),
    JSON.stringify({
      title: data.title,
      subtitle: data.subtitle,
      sizes: data.sizes,
      styles,
      ...(defLayout.obj ? { layout: defLayout.obj } : {}),
      ...(defJourneys.obj ? { journeys: defJourneys.obj } : {}),
      ...readerCitations(data),
      ...companions(data),
      shelfCounts: shelfCounts(data.worlds),
      stats: { books: totalBooks, entries: totalEntries },
      _searchUrl: "data/search.json",
      _pwa: true,
      worlds: manifestWorlds,
    }),
  );

  // External cacheable fonts (fonts/Bold.woff2, SemiBoldItalic.woff2, OFL.txt, fonts.css).
  for (const f of fontFiles()) {
    fs.writeFileSync(path.join(dir, "fonts", f.name), f.bytes);
  }
  // URLs inside fonts/fonts.css resolve relative to fonts/, so baseUrl is "".
  fs.writeFileSync(path.join(dir, "fonts", "fonts.css"), fontsCSS({ baseUrl: "" }));

  const rawCss = read("reader.css").replace("/* HEADER */", read("header.css").trimEnd());
  const rawJs = loadScripts();
  fs.writeFileSync(path.join(dir, "app.css"), shouldMinify ? minifyCSS(rawCss) : rawCss);
  fs.writeFileSync(path.join(dir, "app.js"), shouldMinify ? minifyJS(rawJs) : rawJs);

  // PWA icon & web app manifest.
  const iconSvg = read("icon.svg").trim();
  fs.writeFileSync(path.join(dir, "icon.svg"), iconSvg + "\n");
  fs.writeFileSync(
    path.join(dir, "manifest.webmanifest"),
    JSON.stringify(
      {
        name: data.title,
        short_name: data.title,
        description: data.subtitle,
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#0f2324",
        theme_color: "#0f2324",
        icons: [
          {
            src: "icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
      null,
      2,
    ) + "\n",
  );

  const parts = {
    SYMBOLS: read("symbols.svg").trimEnd(),
    TITLE: esc(data.title),
    SUBTITLE: esc(data.subtitle),
    ICON: encodeURIComponent(iconSvg),
    FONTS: "",
    STYLES: "",
    DATA_TAG: "",
    LOGIC: "",
  };
  let html = read("index.html").replace(
    /\/\* (TITLE|SUBTITLE|ICON|FONTS|STYLES|DATA_TAG|LOGIC|SYMBOLS) \*\//g,
    (_, k) => parts[k],
  );
  html = html
    .replace(
      '<style id="atlas-fonts"></style>',
      '<link rel="manifest" href="manifest.webmanifest">\n<link rel="stylesheet" href="fonts/fonts.css">',
    )
    .replace("<style></style>", '<link rel="stylesheet" href="app.css">')
    .replace("<script></script>", '<script defer src="app.js"></script>');
  fs.writeFileSync(path.join(dir, "index.html"), html);

  if (data.bible) fs.writeFileSync(path.join(dir, "bible.html"), renderBible(undefined, data.shared.font));
  if (data.studies) fs.writeFileSync(path.join(dir, "studies.html"), renderStudies(data.shared.font));

  // Deterministic content-hashed PWA service worker (zero timestamps).
  const shellFiles = [
    "app.css",
    "app.js",
    "data/manifest.json",
    "fonts/Bold.woff2",
    "fonts/SemiBoldItalic.woff2",
    "fonts/fonts.css",
    "icon.svg",
    "index.html",
    "manifest.webmanifest",
  ];
  const hasher = createHash("sha256");
  if (data.bible) shellFiles.push("bible.html");
  if (data.studies) shellFiles.push("studies.html");
  for (const rel of shellFiles) {
    hasher.update(rel + "\0");
    hasher.update(fs.readFileSync(path.join(dir, rel)));
  }
  const cacheHash = hasher.digest("hex").slice(0, 12);
  fs.writeFileSync(path.join(dir, "sw.js"), buildServiceWorker(cacheHash));
}

function build(options = {}) {
  const vectorOnly = Boolean(options.vectorOnly);
  if (options.site) {
    const model = library({ ...options, reliefTier: "none" });
    buildSite(model, options.site, { ...options, vectorOnly });
    return;
  }
  const reliefTier = vectorOnly ? "none" : (options.reliefTier ?? "web");
  const model = library({ ...options, reliefTier });
  const html = renderHTML(model, options);
  const out = options.out ?? "mythograph.html";
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

if (require.main === module) cli("build", build);
module.exports = {
  renderHTML,
  buildSite,
  build,
  renderThumbSVG,
  buildCompactSearch,
  minifyCSS,
  minifyJS,
  loadScripts,
};
