// High-performance Canvas2D cartographic & journey renderer (60fps pan/zoom/scrub, <150MB RAM).
// Shares exact geometry (Cartography.prepareWorld), label layout (AtlasLabels.layout),
// and route bundling/normal-offset geometry (Journeys.compute) with the SVG print exporter.
const AtlasCanvas = ((map, labelsMod, trips) => {
  const { world, random, panelCells } = map;
  let cachedGrainPattern = null;
  let cachedGrainCanvas = null;

  function getGrainCanvas() {
    if (cachedGrainCanvas) return cachedGrainCanvas;
    const size = 256;
    const cv = document.createElement("canvas");
    cv.width = cv.height = size;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(size, size);
    const d = img.data;
    const rand = random(3425);
    const octave = (nx, ny = nx) => {
      const f = new Float32Array(nx * ny);
      for (let i = 0; i < f.length; i++) f[i] = rand() - 0.5;
      return (x, y) => {
        const fx = (x * nx) / size, fy = (y * ny) / size;
        const a = fx | 0, b = fy | 0;
        const u = fx - a, v = fy - b;
        const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
        const a1 = (a + 1) % nx, b1 = (b + 1) % ny;
        return (
          (1 - sv) * ((1 - su) * f[a + nx * b] + su * f[a1 + nx * b]) +
          sv * ((1 - su) * f[a + nx * b1] + su * f[a1 + nx * b1])
        );
      };
    };
    const l1 = octave(5), l2 = octave(16), l3 = octave(48, 36), l4 = octave(96, 128);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const n = l1(x, y) + l2(x, y) * 0.72 + l3(x, y) * 0.45 + l4(x, y) * 0.28 + (rand() - 0.5) * 0.35;
        const idx = (y * size + x) * 4;
        const v = n > 0 ? 255 : 42;
        d[idx] = d[idx + 1] = d[idx + 2] = v;
        d[idx + 3] = Math.min(255, Math.round(Math.abs(n) * 24));
      }
    }
    ctx.putImageData(img, 0, 0);
    cachedGrainCanvas = cv;
    return cv;
  }

  function tracePoly(ctx, pts, closed = true) {
    if (!pts.length) return;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed) ctx.closePath();
  }

  function traceSmoothPoly(ctx, pts, closed = true) {
    const n = pts.length;
    if (n < 3) return tracePoly(ctx, pts, closed);
    if (closed) {
      const m0x = (pts[n - 1][0] + pts[0][0]) * 0.5;
      const m0y = (pts[n - 1][1] + pts[0][1]) * 0.5;
      ctx.moveTo(m0x, m0y);
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5);
      }
      ctx.closePath();
      return;
    }
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5);
    }
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }

  function tracePolys(ctx, polys, closed = true) {
    ctx.beginPath();
    for (let i = 0; i < polys.length; i++) traceSmoothPoly(ctx, polys[i], closed);
  }

  function traceCubics(ctx, cubics, closed = false) {
    if (!cubics.length) return;
    ctx.moveTo(cubics[0][0][0], cubics[0][0][1]);
    for (let i = 0; i < cubics.length; i++) {
      const [, c1, c2, p2] = cubics[i];
      ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }

  function inView(x, y, pad, view) {
    return x >= view[0] - pad && x <= view[2] + pad && y >= view[1] - pad && y <= view[3] + pad;
  }

  // Vector Canvas2D drawing routines matching atlas/render/symbols.js cleanly.
  function drawPeak(ctx, c, x, y, s, k) {
    const snow = c.snow || "#faf2dd";
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const flank = k >= 6;
    const h = flank ? -11 - (k - 6) : -18 - (k % 4) * 1.4;
    const top = ((k % 3) - 1) * 1.5;

    // Peak silhouette fill
    ctx.beginPath();
    if (flank) {
      ctx.moveTo(-19, 1);
      ctx.quadraticCurveTo(-10, h * 0.75, top, h);
      ctx.quadraticCurveTo(9, h * 0.8, 19, 1);
    } else if (k === 1) {
      ctx.moveTo(-22, 1);
      ctx.lineTo(-15, -5);
      ctx.lineTo(-8, -16);
      ctx.lineTo(-3, -11);
      ctx.lineTo(2, h);
      ctx.lineTo(9, -12);
      ctx.lineTo(17, -3);
      ctx.lineTo(23, 1);
    } else {
      ctx.moveTo(-21, 1);
      ctx.lineTo(-14, -4);
      ctx.lineTo(-9, -11);
      ctx.lineTo(top, h);
      ctx.lineTo(6, -14);
      ctx.lineTo(12, -8);
      ctx.lineTo(18, -2);
      ctx.lineTo(23, 1);
    }
    ctx.fillStyle = c.peak;
    ctx.fill();
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.78;
    ctx.stroke();

    // Shaded eastern slope
    ctx.beginPath();
    ctx.moveTo(top, h);
    ctx.lineTo(flank ? 11 : 8, flank ? -5 : -12);
    ctx.lineTo(flank ? 19 : 23, 1);
    ctx.lineTo(2, 0);
    ctx.lineTo(top + 1.5, h * 0.45);
    ctx.closePath();
    ctx.fillStyle = c.shadow;
    ctx.fill();

    // Ridge spine & hatch marks
    ctx.beginPath();
    ctx.moveTo(top, h);
    ctx.lineTo(top + 1.5, h * 0.55);
    ctx.lineTo(top - 0.5, h * 0.25);
    ctx.lineTo(1, 0);
    if (!flank) {
      ctx.moveTo(top + 2, h * 0.72);
      ctx.lineTo(top + 7, h * 0.42);
      ctx.moveTo(top + 2, h * 0.5);
      ctx.lineTo(top + 10, h * 0.14);
      ctx.moveTo(top + 3, h * 0.28);
      ctx.lineTo(top + 9, 0);
    }
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.46;
    ctx.stroke();

    // Subtle alpine snowcap on central peaks
    if (!flank) {
      ctx.beginPath();
      ctx.moveTo(top, h + 0.8);
      ctx.lineTo(top + 4.2, h + 5.2);
      ctx.lineTo(top + 1.5, h + 6.4);
      ctx.lineTo(top - 0.5, h + 5.0);
      ctx.lineTo(top - 3.6, h + 6.2);
      ctx.closePath();
      ctx.fillStyle = snow;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTree(ctx, c, x, y, s, k) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.strokeStyle = c.bark;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, -3);
    ctx.moveTo(-2, 1);
    ctx.lineTo(2, 1);
    ctx.stroke();

    const pine = k % 3 !== 2;
    ctx.fillStyle = c.foliage[k % c.foliage.length];
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    if (pine) {
      const h = -13 - (k % 3) * 1.4;
      ctx.moveTo(0, h);
      ctx.lineTo(-2.5, h * 0.6);
      ctx.lineTo(-1.3, h * 0.6);
      ctx.lineTo(-4.2, -4.5);
      ctx.lineTo(-2.1, -4.5);
      ctx.lineTo(-5, -1);
      ctx.quadraticCurveTo(0, 1, 5, -1);
      ctx.lineTo(2.1, -4.5);
      ctx.lineTo(4.2, -4.5);
      ctx.lineTo(1.3, h * 0.6);
      ctx.lineTo(2.5, h * 0.6);
      ctx.closePath();
    } else {
      ctx.moveTo(-3.5, -1);
      ctx.quadraticCurveTo(-7.2, -2.4, -5.1, -6.5);
      ctx.quadraticCurveTo(-5.8, -10.2, -2.4, -10.8);
      ctx.quadraticCurveTo(0, -14, 3.2, -11.6);
      ctx.quadraticCurveTo(6.8, -10.4, 5.4, -7);
      ctx.quadraticCurveTo(7.8, -3.8, 4.6, -2.2);
      ctx.quadraticCurveTo(2.8, 0.8, -3.5, -1);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawKeep(ctx, c, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.85;
    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.moveTo(-4, 1);
    ctx.lineTo(-4, -9);
    ctx.lineTo(0, -13);
    ctx.lineTo(4, -9);
    ctx.lineTo(4, 1);
    ctx.closePath();
    ctx.rect(-7, -6, 14, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.moveTo(-3, -10);
    ctx.lineTo(0, -15);
    ctx.lineTo(3, -10);
    ctx.closePath();
    ctx.rect(-8, -8, 4, 9);
    ctx.rect(4, -8, 4, 9);
    ctx.moveTo(-9, -8);
    ctx.lineTo(-6, -12);
    ctx.lineTo(-3, -8);
    ctx.closePath();
    ctx.moveTo(3, -8);
    ctx.lineTo(6, -12);
    ctx.lineTo(9, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawShip(ctx, c, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 1;
    // Masts & yards
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(0, 2);
    ctx.moveTo(-24, -52);
    ctx.lineTo(-24, 2);
    ctx.moveTo(22, -52);
    ctx.lineTo(22, 2);
    ctx.moveTo(-22, -58);
    ctx.lineTo(22, -58);
    ctx.moveTo(-36, -43);
    ctx.lineTo(-11, -43);
    ctx.stroke();

    // Sails
    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.moveTo(-18, -58);
    ctx.quadraticCurveTo(5, -54, 20, -58);
    ctx.quadraticCurveTo(30, -36, 18, -18);
    ctx.quadraticCurveTo(2, -12, -20, -18);
    ctx.quadraticCurveTo(-9, -37, -18, -58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-34, -42);
    ctx.quadraticCurveTo(-20, -40, -12, -43);
    ctx.quadraticCurveTo(-6, -29, -13, -19);
    ctx.quadraticCurveTo(-24, -16, -35, -20);
    ctx.quadraticCurveTo(-27, -30, -34, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hull
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.moveTo(-46, -11);
    ctx.quadraticCurveTo(-40, -22, -30, -18);
    ctx.quadraticCurveTo(-10, -12, 18, -14);
    ctx.quadraticCurveTo(34, -16, 48, -24);
    ctx.quadraticCurveTo(46, -11, 35, 2);
    ctx.lineTo(28, 8);
    ctx.lineTo(-30, 8);
    ctx.quadraticCurveTo(-42, 4, -46, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pennant
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.quadraticCurveTo(12, -74, 22, -67);
    ctx.lineTo(14, -64);
    ctx.lineTo(0, -63);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wake ripples
    ctx.beginPath();
    ctx.moveTo(-54, 12);
    for (let i = 0; i < 8; i++) ctx.quadraticCurveTo(-47 + i * 14, 8.5, -40 + i * 14, 12);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }

  function drawCompass(ctx, c, [cx, cy]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `700 16px ${c.font.face}`;
    if (c.modern) {
      ctx.fillStyle = c.pen;
      ctx.beginPath();
      ctx.moveTo(-9, 28);
      ctx.lineTo(0, -26);
      ctx.lineTo(9, 28);
      ctx.lineTo(0, 21);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c.paper;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(0, 19);
      ctx.lineTo(7, 26);
      ctx.closePath();
      ctx.fill();
      ctx.font = `700 12.5px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3;
      ctx.strokeText("N", 0, -31);
      ctx.fillStyle = c.pen;
      ctx.fillText("N", 0, -31);
      ctx.restore();
      return;
    }

    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = c.paper;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 64; i++) {
      const ang = (i * Math.PI * 2) / 64;
      const r0 = i % 4 ? 40 : 42;
      ctx.lineWidth = i % 4 ? 0.5 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.sin(ang) * r0, -Math.cos(ang) * r0);
      ctx.lineTo(Math.sin(ang) * 35, -Math.cos(ang) * 35);
      ctx.stroke();
    }

    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 8);
      const n = i % 4 === 0 ? 58 : i % 2 === 0 ? 40 : 25;
      const a = i % 2 === 0 ? 6.5 : 2.8;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -n);
      ctx.lineTo(a, -8.5);
      ctx.lineTo(0, 0);
      ctx.lineTo(-a, -8.5);
      ctx.closePath();
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -n);
      ctx.lineTo(a, -8.5);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = i % 4 === 0 ? c.pen : c.trim;
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineJoin = "round";
    for (const [ch, tx, ty, sz] of [
      ["N", 0, -63, 17],
      ["S", 0, 74, 15],
      ["W", -70, 5, 15],
      ["E", 70, 5, 15],
    ]) {
      ctx.font = `700 ${sz}px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3;
      ctx.strokeText(ch, tx, ty);
      ctx.fillStyle = c.pen;
      ctx.fillText(ch, tx, ty);
    }
    ctx.restore();
  }

  function drawCartouche(ctx, c, data) {
    const xy = data.geography.cartouche;
    if (!c.layers.cartouche || !xy) return;
    const name = data.name.replace(/^The /, "");
    const titleSize = Math.min(c.modern ? 31 : 45, Math.round((c.modern ? 470 : 660) / Math.max(6, name.length)));
    const boxW = Math.min(340, Math.max(264, name.length * titleSize * 0.62 + 54));
    const halfW = boxW / 2;

    ctx.save();
    ctx.translate(xy[0], xy[1]);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";

    if (!c.modern) {
      ctx.fillStyle = c.paper;
      ctx.globalAlpha = 0.86;
      ctx.beginPath();
      ctx.roundRect(-halfW, -44, boxW, 174, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = c.trim;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.roundRect(-halfW + 4, -40, boxW - 8, 166, 2.5);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    const haloText = (str, tx, ty, font, color) => {
      ctx.font = font;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.88;
      ctx.strokeText(str, tx, ty);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.fillText(str, tx, ty);
    };

    if (data.name.startsWith("The ")) {
      haloText("T H E", 0, -21, `700 12.5px ${c.font.face}`, c.trim);
    }
    haloText(c.modern ? name.toUpperCase() : name, 0, 21, `700 ${titleSize}px ${c.font.face}`, c.pen);

    // Divider rule
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-118, 43);
    ctx.lineTo(-14, 43);
    ctx.lineTo(0, 37.5);
    ctx.lineTo(14, 43);
    ctx.lineTo(118, 43);
    ctx.stroke();
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(0, 43, 2.8, 0, Math.PI * 2);
    ctx.fill();

    haloText(data.title.toUpperCase(), 0, 72, `700 11.2px ${c.font.face}`, c.pen);
    if (data.author) haloText(data.author, 0, 93, `italic 600 15px ${c.font.face}`, c.pen);

    const note = data.geography.scale
      ? data.geography.scale.label
      : data.geography.allEstimated
        ? "SCHEMATIC · APPROXIMATE POSITIONS"
        : "ILLUSTRATIVE CARTOGRAPHY";
    ctx.font = `700 8.8px ${c.font.face}`;
    ctx.fillStyle = c.trim;
    ctx.globalAlpha = 0.82;
    ctx.fillText(note, 0, 118);
    ctx.restore();
  }

  function drawNeatline(ctx, c) {
    if (!c.layers.frame) return;
    ctx.save();
    // Outer margin mask
    ctx.fillStyle = c.paper;
    ctx.fillRect(0, 0, 1400, 7);
    ctx.fillRect(0, 953, 1400, 7);
    ctx.fillRect(0, 0, 7, 960);
    ctx.fillRect(1393, 0, 7, 960);

    // Engraved degree ticks
    ctx.fillStyle = c.pen;
    ctx.globalAlpha = 0.22;
    for (let x = 14; x < 1386; x += 68) {
      const w = Math.min(34, 1386 - x);
      ctx.fillRect(x, 7.5, w, 4);
      ctx.fillRect(x, 948.5, w, 4);
    }
    for (let y = 14; y < 946; y += 64) {
      const h = Math.min(32, 946 - y);
      ctx.fillRect(7.5, y, 4, h);
      ctx.fillRect(1388.5, y, 4, h);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 2;
    ctx.strokeRect(7, 7, 1386, 946);
    ctx.lineWidth = 0.85;
    ctx.strokeRect(12, 12, 1376, 936);

    // Corner filigree
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(i % 2 ? 1388 : 12, i < 2 ? 12 : 948);
      ctx.scale(i % 2 ? -1 : 1, i < 2 ? 1 : -1);
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.quadraticCurveTo(0, 19, 23, 23);
      ctx.quadraticCurveTo(19, 0, 44, 0);
      ctx.moveTo(0, 22);
      ctx.lineTo(22, 0);
      ctx.moveTo(0, 11);
      ctx.lineTo(11, 0);
      ctx.stroke();
      ctx.fillStyle = c.trim;
      ctx.beginPath();
      ctx.moveTo(5, 5);
      ctx.lineTo(15, 10);
      ctx.lineTo(10, 15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c.pen;
      ctx.beginPath();
      ctx.arc(22, 22, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSkyBase(ctx, c, data, geom, view, opts = {}) {
    const [cx, cy] = data.geography.core;
    const { cloud, dark, dust, layers, sky } = c;
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const strokeScale = 1 / Math.pow(zoomRatio, 0.54);
    const starScale = Math.max(0.45, Math.pow(zoomRatio, -0.42));
    const skipOrnaments = !!opts.skipOrnaments;
    const showDetails = opts.showDetails !== false;

    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 1180);
    bg.addColorStop(0, dark ? "#102338" : "#f4f9f9");
    bg.addColorStop(0.55, sky);
    bg.addColorStop(1, dark ? "#040b14" : "#d8e6e8");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1400, 960);

    if (layers.grid) {
      ctx.save();
      ctx.strokeStyle = dust;
      ctx.lineWidth = 0.5 * strokeScale;
      ctx.globalAlpha = dark ? 0.22 : 0.26;
      ctx.setLineDash([2 * strokeScale, 5 * strokeScale]);
      for (let i = 1; i <= 14; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, 70 * i, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * 1650, cy + Math.sin(a) * 1650);
      }
      ctx.stroke();
      ctx.restore();
    }

    const drawDots = (pts, color, r, alpha) => {
      const rr = r * starScale;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = pts[i][0], y = pts[i][1];
        if (!inView(x, y, 4, view)) continue;
        ctx.moveTo(x + rr, y);
        ctx.arc(x, y, rr, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    if (layers.scatter) {
      ctx.save();
      drawDots(geom.scatter[0], dust, 0.42, dark ? 0.34 : 0.24);
      drawDots(geom.scatter[1], dust, 0.7, dark ? 0.56 : 0.38);
      drawDots(geom.scatter[2], dark ? "#fff1d0" : dust, 1.05, dark ? 0.78 : 0.5);
      ctx.restore();
    }

    if (layers.clouds) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const arm of geom.armSplines) {
        for (const [w, col, op] of [
          [96, cloud, dark ? 0.055 : 0.085],
          [48, cloud, dark ? 0.08 : 0.11],
          [18, dark ? "#9fd8de" : cloud, dark ? 0.07 : 0.09],
        ]) {
          ctx.beginPath();
          traceCubics(ctx, arm.cubics);
          ctx.strokeStyle = col;
          ctx.lineWidth = w;
          ctx.globalAlpha = op;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (layers.arms) {
      ctx.save();
      drawDots(geom.armStars[0], dust, 0.46, c.ink ? 0.28 : dark ? 0.48 : 0.36);
      drawDots(geom.armStars[1], dark ? "#e8f2ff" : dust, 0.72, c.ink ? 0.38 : dark ? 0.68 : 0.45);
      drawDots(geom.armStars[2], c.ink ? dust : c.core, 0.85, c.ink ? 0.32 : dark ? 0.72 : 0.5);
      drawDots(geom.armStars[3], dark ? "#99d6ff" : c.water, 1.1, c.ink ? 0.42 : dark ? 0.78 : 0.48);
      ctx.restore();
    }

    if (layers.core) {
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

    // Progressive galactic hyperlanes & frontier corridors revealed on zoom
    if (showDetails && geom.laneGeoms?.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const lane of geom.laneGeoms) {
        const minZ = lane.minZoom ?? 1.45;
        if (zoomRatio < minZ && lane.kind !== "hyperlane") continue;
        const fade = lane.kind === "hyperlane" && zoomRatio < minZ ? 0.24 : Math.min(0.85, 0.28 + (zoomRatio - minZ) * 0.65);
        const isMain = lane.kind === "hyperlane";
        ctx.beginPath();
        traceCubics(ctx, lane.cubics, false);
        ctx.strokeStyle = isMain ? c.trim : c.water;
        ctx.lineWidth = (isMain ? 1.25 : 0.85) * strokeScale;
        ctx.setLineDash(isMain ? [7 * strokeScale, 4 * strokeScale] : [3 * strokeScale, 4.2 * strokeScale]);
        ctx.globalAlpha = fade * (dark ? 0.78 : 0.62);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (layers.frame && !skipOrnaments) {
      ctx.save();
      ctx.strokeStyle = c.pen;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(8, 8, 1384, 944);
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 0.55;
      ctx.strokeRect(13, 13, 1374, 934);
      ctx.restore();

      if (data.name) {
        ctx.save();
        ctx.translate(26, 24);
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = dark ? 0.84 : 0.9;
        ctx.beginPath();
        ctx.roundRect(0, 0, 238, 62, 4);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillStyle = c.pen;
        ctx.font = `700 14.5px ${c.font.face}`;
        ctx.fillText(data.name.toUpperCase(), 119, 25);
        ctx.strokeStyle = c.trim;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(24, 34);
        ctx.lineTo(214, 34);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.font = `700 9.2px ${c.font.face}`;
        ctx.fillText(((data.title || "") + (data.author ? " · " + data.author : "")).toUpperCase(), 119, 49);
        ctx.restore();
      }
    }
  }

  function drawLandBase(ctx, c, data, geom, view, reliefImg, opts = {}) {
    const { layers, weights } = c;
    const geo = data.geography;
    const detail = opts.terrainDetail !== false;
    const showDetails = opts.showDetails !== false;
    // Scale-adaptive cartographic precision:
    // As zoomRatio rises, mountain/tree glyphs stay near crisp constant screen proportion
    // while LOD 1/2 sub-peaks, spurs, understory trees, roads & finer stroke weights emerge!
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const glyphScale = 1 / Math.pow(zoomRatio, 0.65);
    const strokeScale = 1 / Math.pow(zoomRatio, 0.56);
    const maxLod = zoomRatio >= 3.0 ? 2 : zoomRatio >= 1.45 ? 1 : 0;
    const lod1Alpha = Math.min(1, Math.max(0, (zoomRatio - 1.42) / 0.45));
    const lod2Alpha = Math.min(1, Math.max(0, (zoomRatio - 2.95) / 0.5));

    // 1. Ocean
    if (geom.hasCoast) {
      const og = ctx.createRadialGradient(1400 * 0.47, 960 * 0.45, 0, 1400 * 0.47, 960 * 0.45, 1400 * 0.76);
      og.addColorStop(0, c.oceanCenter);
      og.addColorStop(1, c.oceanEdge);
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, 1400, 960);

      if (layers.rays && geo.compass && detail) {
        const [rx, ry] = geo.compass;
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.6 * strokeScale;
        ctx.globalAlpha = c.ink ? 0.14 : 0.24;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + Math.cos(a) * 1700, ry + Math.sin(a) * 1700);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (layers.waves && detail && geom.waves.length) {
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.58 * strokeScale;
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        for (let i = 0; i < geom.waves.length; i++) {
          const [wx, wy, rawWs] = geom.waves[i];
          const ws = rawWs * glyphScale;
          if (!inView(wx, wy, 14 * glyphScale, view)) continue;
          const h = 2.6 * ws;
          ctx.moveTo(wx - 9 * ws, wy);
          ctx.quadraticCurveTo(wx - 6 * ws, wy - h, wx - 3 * ws, wy);
          ctx.quadraticCurveTo(wx, wy + h, wx + 3 * ws, wy);
          ctx.quadraticCurveTo(wx + 6 * ws, wy - h, wx + 9 * ws, wy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2. Bathymetry & shore contours
      ctx.save();
      ctx.lineJoin = "round";
      tracePolys(ctx, geom.coastPolys, true);
      if (layers.shore && !c.ink) {
        const shoreScale = Math.max(0.45, Math.pow(zoomRatio, -0.35));
        for (const [w, op] of [
          [44, 0.06],
          [34, 0.08],
          [25, 0.1],
          [17, 0.13],
          [10, 0.16],
          [5, 0.18],
        ]) {
          ctx.strokeStyle = c.shore;
          ctx.lineWidth = w * shoreScale;
          ctx.globalAlpha = op;
          ctx.stroke();
        }
      }
      if (layers.contours) {
        const cScale = Math.max(0.42, strokeScale);
        const rings = c.ink ? [18, 11, 5.5] : [20, 12, 5.5];
        for (const w of rings) {
          ctx.strokeStyle = c.water;
          ctx.lineWidth = w * cScale;
          ctx.globalAlpha = c.ink ? 0.26 : 0.17;
          ctx.stroke();
          ctx.strokeStyle = c.foam;
          ctx.lineWidth = Math.max(0.4, (w - 1.4) * cScale);
          ctx.globalAlpha = c.ink ? 1 : 0.42;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3. Mainland clipped to coastline
    ctx.save();
    if (geom.hasCoast) {
      tracePolys(ctx, geom.coastPolys, true);
      ctx.clip();
    }
    if (c.usesRelief && reliefImg) {
      ctx.drawImage(reliefImg, 0, 0, 1400, 960);
    } else if (c.base === "tint") {
      const lg = ctx.createRadialGradient(700, 480, 0, 700, 480, 750);
      lg.addColorStop(0, c.landCenter);
      lg.addColorStop(0.78, c.landMiddle);
      lg.addColorStop(1, c.landEdge);
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, 1400, 960);
    } else {
      ctx.fillStyle = c.paper;
      ctx.fillRect(0, 0, 1400, 960);
    }

    if (layers.wash && geom.hasCoast) {
      tracePolys(ctx, geom.coastPolys, true);
      ctx.strokeStyle = c.wash;
      ctx.lineWidth = 13 * Math.max(0.45, strokeScale);
      ctx.globalAlpha = 0.2;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (layers.grass && detail && geom.grass.length) {
      ctx.save();
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 0.55 * strokeScale;
      ctx.globalAlpha = 0.46;
      ctx.beginPath();
      for (let i = 0; i < geom.grass.length; i++) {
        const [gx, gy, rawGs] = geom.grass[i];
        const gs = rawGs * glyphScale;
        if (!inView(gx, gy, 8 * glyphScale, view)) continue;
        ctx.moveTo(gx - 3 * gs, gy);
        ctx.lineTo(gx - 4.8 * gs, gy - 3.2 * gs);
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 0.8 * gs, gy - 5 * gs);
        ctx.moveTo(gx + 2 * gs, gy);
        ctx.lineTo(gx + 3.2 * gs, gy - 3.2 * gs);
        ctx.moveTo(gx - 5.5 * gs, gy + gs);
        ctx.lineTo(gx + 5.5 * gs, gy + gs);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (layers.forest && geom.forestPolys.length) {
      ctx.save();
      tracePolys(ctx, geom.forestPolys, true);
      ctx.fillStyle = c.forest;
      ctx.globalAlpha = c.modern ? 0.24 : 0.44;
      ctx.fill();
      if (c.modern) {
        ctx.strokeStyle = c.forest;
        ctx.lineWidth = 4.5 * strokeScale;
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.16;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Physical z-order: roads -> rivers -> lakes -> trees -> peaks!
    // Rivers BEFORE lakes (zero white halos across lakes), AND lakes BEFORE trees/peaks (zero Tarbesh lake-on-mountain clipping!).
    if (showDetails && geom.roadGeoms?.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const r of geom.roadGeoms) {
        const minZ = r.minZoom ?? 1.8;
        const isHighway = r.kind === "highway";
        if (zoomRatio < minZ && !isHighway) continue;
        const alpha =
          isHighway && zoomRatio < minZ
            ? 0.42
            : Math.min(isHighway ? 0.86 : 0.78, 0.34 + (zoomRatio - minZ) * 0.55);
        const rw = (isHighway ? 1.35 : r.kind === "track" ? 0.8 : 1.02) * strokeScale;

        ctx.beginPath();
        traceCubics(ctx, r.cubics, false);
        ctx.setLineDash([]);
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = rw + 1.3 * strokeScale;
        ctx.globalAlpha = alpha * 0.58;
        ctx.stroke();

        ctx.strokeStyle = c.ink ? c.pen : isHighway ? c.trim : c.bark || c.trim;
        ctx.lineWidth = rw;
        ctx.setLineDash(
          isHighway
            ? [6.5 * strokeScale, 2.8 * strokeScale]
            : r.kind === "track"
              ? [1.8 * strokeScale, 3.0 * strokeScale]
              : [4.2 * strokeScale, 3.0 * strokeScale],
        );
        ctx.globalAlpha = alpha;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Rivers BEFORE lakes (smooth C1 curves)
    if (layers.rivers && geom.riverGeoms.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const rw = weights.river * strokeScale;
      const widths = [rw * 0.68, rw * 1.02, rw * 1.48];
      for (let tier = 0; tier < 3; tier++) {
        ctx.beginPath();
        let any = false;
        for (const r of geom.riverGeoms) {
          const pts = r.tiers[tier];
          if (pts && pts.length >= 2) {
            traceSmoothPoly(ctx, pts, false);
            any = true;
          }
        }
        if (!any) continue;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = widths[tier] + 1.4 * strokeScale;
        ctx.globalAlpha = 0.62;
        ctx.stroke();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = widths[tier];
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
      ctx.restore();
    }

    if (layers.lakes && geom.lakePolys.length) {
      ctx.save();
      ctx.lineJoin = "round";
      tracePolys(ctx, geom.lakePolys, true);
      ctx.fillStyle = c.sea;
      ctx.fill();
      ctx.strokeStyle = c.water;
      ctx.lineWidth = 1.0 * strokeScale;
      ctx.stroke();
      if (!c.ink) {
        ctx.strokeStyle = c.shore;
        ctx.lineWidth = 3.2 * strokeScale;
        ctx.globalAlpha = 0.28;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Scale-adaptive multi-LOD trees (LOD 0 overview + LOD 1 understory infill on zoom)
    if (layers.trees && detail && geom.trees.length) {
      const pad = 18 * glyphScale;
      for (let i = 0; i < geom.trees.length; i++) {
        const [tx, ty, ts, tk, tlod] = geom.trees[i];
        const lod = tlod || 0;
        if (lod > maxLod) continue;
        if (!inView(tx, ty, pad, view)) continue;
        if (lod === 1 && lod1Alpha < 0.99) {
          ctx.save();
          ctx.globalAlpha = lod1Alpha;
          drawTree(ctx, c, tx, ty, ts * glyphScale, tk);
          ctx.restore();
        } else {
          drawTree(ctx, c, tx, ty, ts * glyphScale, tk);
        }
      }
    }

    // Scale-adaptive multi-LOD mountains (glyphs stay crisp & proportionate while LOD 1/2 sub-peaks emerge!)
    if (layers.peaks && detail && geom.peaks.length) {
      const pad = 28 * glyphScale;
      for (let i = 0; i < geom.peaks.length; i++) {
        const [px, py, ps, pk, plod] = geom.peaks[i];
        const lod = plod || 0;
        if (lod > maxLod) continue;
        if (!inView(px, py, pad, view)) continue;
        const a = lod === 0 ? 1 : lod === 1 ? lod1Alpha : lod2Alpha;
        if (a <= 0.02) continue;
        if (a < 0.99) {
          ctx.save();
          ctx.globalAlpha = a;
          drawPeak(ctx, c, px, py, ps * glyphScale, pk);
          ctx.restore();
        } else {
          drawPeak(ctx, c, px, py, ps * glyphScale, pk);
        }
      }
    }
    ctx.restore(); // end clipLand

    // 4. Smooth curved Catmull-Rom boundaries, coast ink, paper grain, ships, panel dividers, ornaments
    if (layers.boundaries && geom.boundaryCurves?.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const b of geom.boundaryCurves) {
        ctx.beginPath();
        traceCubics(ctx, b.cubics, b.closed);
        ctx.setLineDash([]);
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = (weights.boundary + 1.8) * strokeScale;
        ctx.globalAlpha = 0.45;
        ctx.stroke();

        ctx.strokeStyle = c.boundary;
        ctx.lineWidth = weights.boundary * strokeScale;
        ctx.setLineDash([6 * strokeScale, 3.5 * strokeScale]);
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (layers.coast && geom.hasCoast) {
      ctx.save();
      ctx.lineJoin = "round";
      tracePolys(ctx, geom.coastPolys, true);
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = weights.coast * strokeScale;
      ctx.stroke();
      ctx.restore();
    }

    if (layers.texture) {
      ctx.save();
      if (!cachedGrainPattern) cachedGrainPattern = ctx.createPattern(getGrainCanvas(), "repeat");
      ctx.fillStyle = cachedGrainPattern;
      ctx.globalAlpha = 0.78;
      ctx.fillRect(0, 0, 1400, 960);
      const fade = c.fade || "#6a4726";
      const fg = ctx.createRadialGradient(700, 480, 480, 700, 480, 860);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(1, fade);
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, 1400, 960);
      ctx.restore();
    }

    if (layers.ships && detail && !opts.skipOrnaments) {
      for (const s of geo.ships || []) drawShip(ctx, c, s[0], s[1], s[2] ?? 1);
    }

    if (geo.panels) {
      const inset = layers.frame ? 12 : 0;
      ctx.save();
      ctx.beginPath();
      for (const px of geo.panels.x || []) {
        ctx.moveTo(px, inset);
        ctx.lineTo(px, 960 - inset);
      }
      for (const py of geo.panels.y || []) {
        ctx.moveTo(inset, py);
        ctx.lineTo(1400 - inset, py);
      }
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    if (!opts.skipOrnaments) {
      if (layers.compass && geo.compass) drawCompass(ctx, c, geo.compass);
      drawCartouche(ctx, c, data);
      drawNeatline(ctx, c);
    }
  }

  function renderBasePlate(canvas, data, styleId, reliefImg, opts = {}) {
    const c = data.styles[styleId];
    const isStar = !!(c.star || data.geography?.chart === "stars");
    const geom = map.prepareWorld(data, isStar);
    const w = opts.width || 2800;
    const h = opts.height || 1920;
    const box = opts.box || world;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const sx = w / box[2], sy = h / box[3];
    ctx.scale(sx, sy);
    ctx.translate(-box[0], -box[1]);
    const view = [box[0], box[1], box[0] + box[2], box[1] + box[3]];
    if (isStar) drawSkyBase(ctx, c, data, geom, view, opts);
    else drawLandBase(ctx, c, data, geom, view, reliefImg, opts);
    ctx.restore();
  }

  function drawDetailIcon(ctx, c, kind, isHover) {
    const col = isHover ? c.trim : c.pen;
    if (c.star) {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = isHover ? c.pen : c.trim;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -3.2);
      ctx.lineTo(3.2, 0);
      ctx.lineTo(0, 3.2);
      ctx.lineTo(-3.2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.trim;
      ctx.beginPath();
      ctx.arc(0, 0, 1.15, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (kind === "fort") {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.0;
      ctx.fillRect(-2.7, -2.7, 5.4, 5.4);
      ctx.strokeRect(-2.7, -2.7, 5.4, 5.4);
      ctx.fillStyle = c.trim;
      ctx.beginPath();
      ctx.arc(0, 0, 1.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "ruin") {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 0.95;
      ctx.setLineDash([1.6, 1.2]);
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (kind === "port") {
      ctx.fillStyle = c.water;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.paper;
      ctx.beginPath();
      ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "bridge" || kind === "pass") {
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-3.1, -1.7);
      ctx.lineTo(3.1, 1.7);
      ctx.moveTo(-3.1, 1.7);
      ctx.lineTo(3.1, -1.7);
      ctx.stroke();
      ctx.strokeStyle = kind === "pass" ? c.trim : col;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else if (kind === "landmark") {
      ctx.fillStyle = c.trim;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0, -3.1);
      ctx.lineTo(2.7, 0);
      ctx.lineTo(0, 3.1);
      ctx.lineTo(-2.7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === "estimate") {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([1.5, 1.1]);
      ctx.beginPath();
      ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (kind === "town") {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, 1.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = col;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawLabelsLayer(ctx, c, labelLayout, view, scale, hoveredSettlement, hoveredDetail) {
    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";

    // Road & hyperlane inline italic labels (revealed progressively on zoom)
    for (const r of labelLayout.roads || []) {
      if (!inView(r.x, r.y, 80 * scale, view)) continue;
      ctx.save();
      ctx.translate(r.x, r.y);
      if (r.angle) ctx.rotate((r.angle * Math.PI) / 180);
      ctx.scale(scale, scale);
      ctx.font = `italic ${c.font.weight} ${r.fontSize}px ${c.font.face}`;
      ctx.textAlign = "center";
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0.5px";
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2.8;
      ctx.globalAlpha = r.alpha * (c.ink ? 0.96 : 0.82);
      ctx.strokeText(r.name, 0, -2.6);
      ctx.fillStyle = r.isLane ? c.trim : c.ink ? c.pen : c.bark || c.trim;
      ctx.globalAlpha = r.alpha;
      ctx.fillText(r.name, 0, -2.6);
      ctx.restore();
    }

    for (const t of labelLayout.titles) {
      if (t.aabb[2] < view[0] - 40 || t.aabb[0] > view[2] + 40 || t.aabb[3] < view[1] - 40 || t.aabb[1] > view[3] + 40)
        continue;
      const { st } = t;
      ctx.save();
      ctx.translate(t.x, t.y);
      if (t.angle) ctx.rotate((t.angle * Math.PI) / 180);
      ctx.font = `${st.isItalic ? "italic " : ""}${c.font.weight} ${st.fontSize}px ${c.font.face}`;
      ctx.textAlign = "center";
      if ("letterSpacing" in ctx) ctx.letterSpacing = st.tracking + "px";
      ctx.strokeStyle = st.haloColor;
      ctx.lineWidth = st.haloWidth;
      ctx.globalAlpha = st.haloOpacity;
      ctx.strokeText(t.display, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = st.fill;
      ctx.fillText(t.display, 0, 0);
      ctx.restore();
    }

    // Progressive zoom-revealed local towns, villages, forts, ruins, ports, passes & deep-zoom estimates
    for (const d of labelLayout.details || []) {
      if (!inView(d.x, d.y, 90 * scale, view)) continue;
      const isHover = hoveredDetail === d.name;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = isHover ? 1 : d.alpha;

      if (c.layers.markers) drawDetailIcon(ctx, c, d.kind, isHover);

      if (d.label) {
        ctx.font = `${d.label.italic ? "italic " : ""}${c.font.weight} ${d.label.fontSize}px ${c.font.face}`;
        ctx.textAlign = d.label.anchor === "end" ? "right" : d.label.anchor === "start" ? "left" : "center";
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.7;
        ctx.globalAlpha = (isHover ? 1 : d.alpha) * (c.ink ? 0.98 : 0.84);
        ctx.strokeText(d.name, d.label.ox, d.label.oy);
        ctx.globalAlpha = isHover ? 1 : d.alpha;
        ctx.fillStyle = isHover ? c.trim : d.kind === "ruin" || d.kind === "pass" ? c.trim : c.pen;
        ctx.fillText(d.name, d.label.ox, d.label.oy);
      }
      ctx.restore();
    }

    for (const s of labelLayout.settlements) {
      if (!inView(s.x, s.y, 120 * scale, view)) continue;
      const isHover = hoveredSettlement === s.name;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(scale, scale);

      if (c.layers.markers) {
        if (c.star) {
          ctx.fillStyle = c.paper;
          ctx.strokeStyle = isHover ? c.trim : c.pen;
          ctx.lineWidth = s.fort ? 1.05 : 0.8;
          ctx.beginPath();
          ctx.arc(0, 0, s.fort ? 6.2 : 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = s.fort || isHover ? c.trim : c.pen;
          ctx.beginPath();
          ctx.arc(0, 0, s.fort ? 3.2 : 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else if (s.fort && !c.modern) {
          drawKeep(ctx, c, 0, 0, isHover ? 1.04 : 0.88);
        } else {
          ctx.fillStyle = c.pen;
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, s.fort ? 5.1 : 3.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (s.fort) {
            ctx.fillStyle = c.paper;
            ctx.beginPath();
            ctx.arc(0, 0, 1.85, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (s.label) {
        ctx.font = `${c.font.weight} ${s.label.fontSize}px ${c.font.face}`;
        ctx.textAlign = s.label.anchor === "end" ? "right" : s.label.anchor === "start" ? "left" : "center";
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 3.0;
        ctx.globalAlpha = c.ink ? 0.98 : 0.86;
        ctx.strokeText(s.name, s.label.ox, s.label.oy);
        ctx.globalAlpha = 1;
        ctx.fillStyle = isHover ? c.trim : c.pen;
        ctx.fillText(s.name, s.label.ox, s.label.oy);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawJourneysLayer(ctx, c, journeyLayout, unit, opts = {}) {
    if (!journeyLayout) return;
    const haloColor = c.dark ? c.paper : "#ffffff";
    const showChevrons = opts.showChevrons !== false;
    const showBadges = opts.showBadges !== false;
    const hoveredRoute = opts.hoveredRoute ?? -1;
    const hoveredStop = opts.hoveredStop || null;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 0. Soft dashed area-presence rings for landmarks contained inside enclosing regions/forests
    for (const pr of journeyLayout.presenceRings || []) {
      const dimmed = hoveredRoute >= 0 && pr.routeIdx !== hoveredRoute;
      const alpha = dimmed ? 0.22 : 1;
      const activeRing = pr.chosen || hoveredStop === pr.child || hoveredStop === pr.area;
      ctx.save();
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fillStyle = pr.stroke;
      ctx.globalAlpha = (activeRing ? 0.16 : 0.08) * alpha;
      ctx.fill();
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = 3.2 * unit;
      ctx.globalAlpha = 0.72 * alpha;
      ctx.stroke();
      ctx.setLineDash([3.8 * unit, 2.8 * unit]);
      ctx.strokeStyle = pr.stroke;
      ctx.lineWidth = (activeRing ? 2.1 : 1.45) * unit;
      ctx.globalAlpha = (activeRing ? 0.96 : 0.8) * alpha;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 1. Route curves & directional chevrons
    for (const leg of journeyLayout.legs) {
      const dimmed = hoveredRoute >= 0 && leg.routeIdx !== hoveredRoute;
      const alpha = dimmed ? 0.22 : 1;
      const haloW = leg.width + (leg.isTrunk ? 3.2 : 2.2) * unit;

      ctx.save();
      ctx.beginPath();
      tracePoly(ctx, leg.pts, false);
      ctx.setLineDash([]);
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = haloW;
      ctx.globalAlpha = (c.dark ? 0.82 : 0.9) * alpha;
      ctx.stroke();

      if (leg.dash) ctx.setLineDash(leg.dash);
      ctx.strokeStyle = leg.stroke;
      ctx.lineWidth = leg.width * (hoveredRoute === leg.routeIdx ? 1.18 : 1);
      ctx.globalAlpha = alpha;
      ctx.stroke();
      ctx.setLineDash([]);

      if (showChevrons && leg.chevrons.length) {
        ctx.beginPath();
        for (const ch of leg.chevrons) {
          ctx.moveTo(ch.leftWing[0], ch.leftWing[1]);
          ctx.lineTo(ch.tip[0], ch.tip[1]);
          ctx.lineTo(ch.rightWing[0], ch.rightWing[1]);
        }
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = leg.width + 1.8 * unit;
        ctx.globalAlpha = 0.88 * alpha;
        ctx.stroke();
        ctx.strokeStyle = leg.stroke;
        ctx.lineWidth = Math.max(1.3 * unit, leg.width * 0.72);
        ctx.globalAlpha = alpha;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Leaders, origin/destination stop pins & conflict-free badges
    const textDark = c.dark ? "#091725" : "#ffffff";
    const strokeEdge = c.dark ? "#eef4fa" : "#18201e";

    for (const b of journeyLayout.badges) {
      const isHover = hoveredStop === b.name;
      const lx = b.anchorX ?? b.x, ly = b.anchorY ?? b.y;
      if (showBadges) {
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(b.u, b.v);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = unit * 2.8;
        ctx.globalAlpha = 0.88;
        ctx.stroke();
        ctx.strokeStyle = isHover ? "#d49022" : strokeEdge;
        ctx.lineWidth = unit * 1.15;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Pin at exact stop coordinate (skip duplicate solid pin for ring-anchored area badges)
      if (!b.isRingAnchored) {
        if (b.isOrigin && !b.isDest) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 4.5, 0, Math.PI * 2);
          ctx.fillStyle = haloColor;
          ctx.fill();
          ctx.strokeStyle = b.routeColors[0];
          ctx.lineWidth = 1.6 * unit;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = b.routeColors[0];
          ctx.fill();
        } else if (b.isDest) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 4.8, 0, Math.PI * 2);
          ctx.fillStyle = b.routeColors[0];
          ctx.fill();
          ctx.strokeStyle = haloColor;
          ctx.lineWidth = 1.6 * unit;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 1.7, 0, Math.PI * 2);
          ctx.fillStyle = haloColor;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 3.1, 0, Math.PI * 2);
          ctx.fillStyle = b.approx ? haloColor : b.fill;
          ctx.fill();
          ctx.strokeStyle = b.approx ? b.fill : haloColor;
          ctx.lineWidth = 1.35 * unit;
          ctx.stroke();
        }
      }

      if ((b.chosen || isHover) && !b.isRingAnchored) {
        const ringColor = isHover ? "#e09c2b" : c.dark ? "#ffffff" : b.activeColor;
        ctx.beginPath();
        ctx.arc(b.x, b.y, unit * 10.5, 0, Math.PI * 2);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = unit * 3.6;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = unit * 2.0;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }

      if (!showBadges) continue;

      const bgFill = b.approx ? haloColor : b.fill;
      const borderColor = isHover ? "#e09c2b" : b.approx ? b.fill : c.dark ? "#eef4fa" : b.fill;
      const txtFill = b.approx ? (c.dark ? "#f6e8c8" : b.fill) : c.dark && b.chosen ? "#091725" : textDark;
      const fontSize = (b.label.length > 2 ? 7.6 : b.label.length === 2 ? 8.6 : 10.6) * unit;

      // Halo + capsule
      ctx.beginPath();
      if (b.pillWidth > b.r * 2.05) {
        ctx.roundRect(b.u - b.halfW - 1.5 * unit, b.v - b.halfH - 1.5 * unit, b.pillWidth + 3 * unit, b.r * 2 + 3 * unit, b.halfH + 1.5 * unit);
      } else {
        ctx.arc(b.u, b.v, b.r + 1.5 * unit, 0, Math.PI * 2);
      }
      ctx.fillStyle = haloColor;
      ctx.fill();

      ctx.beginPath();
      if (b.pillWidth > b.r * 2.05) {
        ctx.roundRect(b.u - b.halfW, b.v - b.halfH, b.pillWidth, b.r * 2, b.halfH);
      } else {
        ctx.arc(b.u, b.v, b.r, 0, Math.PI * 2);
      }
      ctx.fillStyle = bgFill;
      ctx.fill();
      if (b.approx) ctx.setLineDash([2.8 * unit, 1.8 * unit]);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = (isHover ? 2.2 : 1.6) * unit;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = `700 ${fontSize}px system-ui, -apple-system, Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      ctx.fillStyle = txtFill;
      ctx.fillText(b.label, b.u, b.v + 0.4 * unit);

      if (b.routeColors.length > 1) {
        const pipR = 2.1 * unit;
        const pipStep = 5.2 * unit;
        const startX = b.u - ((b.routeColors.length - 1) * pipStep) / 2;
        const pipY = b.v + b.halfH + 2.5 * unit;
        for (let k = 0; k < b.routeColors.length; k++) {
          ctx.beginPath();
          ctx.arc(startX + k * pipStep, pipY, pipR, 0, Math.PI * 2);
          ctx.fillStyle = b.routeColors[k];
          ctx.fill();
          ctx.strokeStyle = haloColor;
          ctx.lineWidth = 0.8 * unit;
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function renderThumbnail(canvas, data, styleId, reliefImg, w, h, cropBox) {
    renderBasePlate(canvas, data, styleId, reliefImg, {
      width: w,
      height: h,
      box: cropBox || data.preview || world,
      skipOrnaments: true,
    });
    const c = data.styles[styleId];
    const box = cropBox || data.preview || world;
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(w / box[2], h / box[3]);
    ctx.translate(-box[0], -box[1]);
    const scale = Math.min(1, 0.85 * (box[2] / 720));
    const laid = labelsMod.layout(c, data.places, box, Math.max(0.45, Math.min(0.95, scale)));
    drawLabelsLayer(ctx, c, laid, [box[0], box[1], box[0] + box[2], box[1] + box[3]], Math.max(0.45, Math.min(0.95, scale)), null);
    ctx.restore();
  }

  function hitTest(wx, wy, scale, labelLayout, journeyLayout, showBadges = true) {
    // 1. Badges & stop pins
    if (journeyLayout) {
      const pinTol = Math.max(8 / scale, 6);
      for (let i = journeyLayout.badges.length - 1; i >= 0; i--) {
        const b = journeyLayout.badges[i];
        if (
          showBadges &&
          wx >= b.u - b.halfW - 3 / scale &&
          wx <= b.u + b.halfW + 3 / scale &&
          wy >= b.v - b.halfH - 3 / scale &&
          wy <= b.v + b.halfH + 3 / scale
        ) {
          return { kind: "stop", badge: b };
        }
        if (Math.hypot(wx - b.x, wy - b.y) <= pinTol) {
          return { kind: "stop", badge: b };
        }
      }
      // 2. Route legs
      const legTolSq = Math.max(8 / scale, 4.5) ** 2;
      for (let i = journeyLayout.legs.length - 1; i >= 0; i--) {
        const leg = journeyLayout.legs[i];
        const pts = leg.pts;
        for (let j = 1; j < pts.length; j++) {
          const [d2] = map.distToSegSq(wx, wy, pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1]);
          if (d2 <= legTolSq) return { kind: "leg", leg };
        }
      }
    }
    // 3. Settlements & zoom-revealed detail landmarks
    if (labelLayout) {
      const sTol = Math.max(10 / scale, 6);
      for (const s of labelLayout.settlements) {
        if (Math.hypot(wx - s.x, wy - s.y) <= sTol) return { kind: "settlement", settlement: s };
        if (s.label) {
          const lb = s.label.lb;
          if (wx >= lb[0] && wx <= lb[2] && wy >= lb[1] && wy <= lb[3]) return { kind: "settlement", settlement: s };
        }
      }
      const dTol = Math.max(8 / scale, 4.5);
      for (const d of labelLayout.details || []) {
        if (Math.hypot(wx - d.x, wy - d.y) <= dTol) return { kind: "detail", detail: d };
        if (d.label) {
          const lb = d.label.lb;
          if (wx >= lb[0] && wx <= lb[2] && wy >= lb[1] && wy <= lb[3]) return { kind: "detail", detail: d };
        }
      }
    }
    return null;
  }

  return {
    renderBasePlate,
    drawLabelsLayer,
    drawJourneysLayer,
    renderThumbnail,
    hitTest,
    getGrainCanvas,
  };
})(
  typeof module !== "undefined" ? require("./cartography") : Cartography,
  typeof module !== "undefined" ? require("./render/labels") : AtlasLabels,
  typeof module !== "undefined" ? require("./journeys") : Journeys,
);
if (typeof module !== "undefined") module.exports = AtlasCanvas;
