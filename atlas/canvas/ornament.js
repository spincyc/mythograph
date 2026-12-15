// Module 3/9: Full-parity cartographic ornaments (compass rose, cartouche, scale bar, neatline, panel separators).
((AC) => {
  const { ornamentMod, execCommands } = AC;

  function isPolarGeo(geo) {
    if (ornamentMod && typeof ornamentMod.isPolar === "function") return ornamentMod.isPolar(geo);
    return Boolean(geo && geo.polar === true);
  }

  function drawPolarRosette(ctx, c, [cx, cy]) {
    const hasLS = "letterSpacing" in ctx;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.fillStyle = c.paper;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 1.15;
    ctx.stroke();

    ctx.strokeStyle = c.trim;
    ctx.lineWidth = 0.6;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.55;
    ctx.globalAlpha = 0.6;
    ctx.setLineDash([2.5, 2.5]);
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = i % 2 === 0 ? 0.95 : 0.55;
      ctx.globalAlpha = i % 2 === 0 ? 0.85 : 0.55;
      ctx.beginPath();
      ctx.moveTo(Math.sin(ang) * 5, -Math.cos(ang) * 5);
      ctx.lineTo(Math.sin(ang) * 22, -Math.cos(ang) * 22);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = c.paper;
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `700 8.2px ${c.font.face}`;
    if (hasLS) ctx.letterSpacing = "1.4px";
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 2.8;
    ctx.globalAlpha = 0.84;
    ctx.strokeText("POLAR INDEX", 0, 38);
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.trim;
    ctx.fillText("POLAR INDEX", 0, 38);
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.restore();
  }

  function drawCompass(ctx, c, [cx, cy], geo = null) {
    if (isPolarGeo(geo)) return drawPolarRosette(ctx, c, [cx, cy]);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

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
      ctx.globalAlpha = 0.8;
      ctx.strokeText("N", 0, -31);
      ctx.globalAlpha = 1;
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
    ctx.lineWidth = 0.7;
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
      ctx.globalAlpha = 0.8;
      ctx.strokeText(ch, tx, ty);
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.pen;
      ctx.fillText(ch, tx, ty);
    }
    ctx.restore();
  }

  function drawScaleBar(ctx, c, geo) {
    const hasLS = "letterSpacing" in ctx;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const note = ornamentMod.scaleNote(geo);
    if (!note) {
      const w = geo.scale.width || 110;
      const half = w / 2, q = w / 4;
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 0.7;
      ctx.fillRect(-half, 0, w, 4.5);
      ctx.strokeRect(-half, 0, w, 4.5);
      ctx.fillStyle = c.pen;
      ctx.fillRect(-half, 0, q, 4.5);
      ctx.fillRect(0, 0, q, 4.5);
      ctx.font = `700 9.5px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "1.4px";
      ctx.fillStyle = c.trim;
      ctx.fillText(geo.scale.label, 0, 15);
    } else {
      ctx.font = `700 8.8px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "1.6px";
      ctx.fillStyle = c.trim;
      ctx.globalAlpha = 0.82;
      ctx.fillText(note, 0, 11);
    }
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.restore();
  }

  function drawCartouche(ctx, c, data) {
    const xy = data.geography.cartouche;
    if (!c.layers.cartouche || !xy) return;
    const m =
      ornamentMod && typeof ornamentMod.cartoucheMetrics === "function"
        ? ornamentMod.cartoucheMetrics(c, data)
        : (() => {
            const name = data.name.replace(/^The /, "");
            const hasThe = data.name.startsWith("The ");
            const rawSize = Math.min(c.modern ? 31 : 45, Math.round((c.modern ? 470 : 660) / Math.max(6, name.length)));
            const boxW = Math.min(340, Math.max(264, name.length * rawSize * 0.62 + 54));
            const maxFit = Math.floor((boxW - 28) / Math.max(1, name.length * (c.modern ? 0.65 : 0.55)));
            const titleSize = Math.max(9, Math.min(rawSize, maxFit));
            const titleY = 21;
            const theY = Math.max(-24, Math.min(-4, titleY - titleSize * 0.85 - 9));
            const topY = hasThe ? Math.min(-26, Math.floor(theY - 21)) : -26;
            return { name, hasThe, titleSize, titleY, theY, boxW, halfW: boxW / 2, topY, boxH: 130 - topY };
          })();
    const { name, hasThe, titleSize, titleY = 21, theY = -21, boxW, halfW, topY, boxH } = m;
    const hasLS = "letterSpacing" in ctx;

    ctx.save();
    ctx.translate(xy[0], xy[1]);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";

    const drawRoundBox = (x, y, w, h, rad) => {
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, rad);
      else ctx.rect(x, y, w, h);
    };

    if (c.modern) {
      ctx.fillStyle = c.paper;
      ctx.globalAlpha = 0.76;
      drawRoundBox(-halfW, topY, boxW, boxH, 3);
      ctx.fill();
      ctx.strokeStyle = c.trim;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = c.paper;
      ctx.globalAlpha = 0.86;
      drawRoundBox(-halfW, topY, boxW, boxH, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = c.trim;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 0.65;
      drawRoundBox(-halfW + 4, topY + 4, boxW - 8, boxH - 8, 2.5);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    const haloText = (str, tx, ty, font, color, tracking = "0px") => {
      ctx.font = font;
      if (hasLS) ctx.letterSpacing = tracking;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.88;
      ctx.strokeText(str, tx, ty);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.fillText(str, tx, ty);
    };

    if (hasThe) {
      haloText("T H E", 0, theY, `700 12.5px ${c.font.face}`, c.trim, "2.5px");
    }
    haloText(c.modern ? name.toUpperCase() : name, 0, titleY, `700 ${titleSize}px ${c.font.face}`, c.pen, "0px");

    // Engraved divider scrollwork & end-cap dots matching AtlasOrnament.scrollworkCommands(c)
    ctx.save();
    ctx.translate(0, 43);
    if (ornamentMod && typeof ornamentMod.scrollworkCommands === "function") {
      execCommands(ctx, ornamentMod.scrollworkCommands(c), 1);
    } else {
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-118, 0);
      ctx.lineTo(-14, 0);
      ctx.lineTo(0, -5.5);
      ctx.lineTo(14, 0);
      ctx.lineTo(118, 0);
      ctx.stroke();
      ctx.fillStyle = c.trim;
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    haloText((data.title || "").toUpperCase(), 0, 72, `700 11.2px ${c.font.face}`, c.pen, "2.1px");
    if (data.author) haloText(data.author, 0, 93, `italic 600 15px ${c.font.face}`, c.pen, "0px");

    ctx.save();
    ctx.translate(0, 108);
    drawScaleBar(ctx, c, data.geography);
    ctx.restore();

    if (hasLS) ctx.letterSpacing = "0px";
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
    ctx.globalAlpha = c.modern ? 0.28 : 0.22;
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
    ctx.lineWidth = c.modern ? 1.35 : 2;
    ctx.strokeRect(7, 7, 1386, 946);
    ctx.lineWidth = c.modern ? 0.65 : 0.85;
    ctx.strokeRect(12, 12, 1376, 936);

    if (c.modern) {
      ctx.restore();
      return;
    }

    // Corner filigree driven directly by AtlasOrnament.cornerFiligreeCommands(c)
    const filCmds =
      ornamentMod && typeof ornamentMod.cornerFiligreeCommands === "function"
        ? ornamentMod.cornerFiligreeCommands(c)
        : null;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(i % 2 ? 1388 : 12, i < 2 ? 12 : 948);
      ctx.scale(i % 2 ? -1 : 1, i < 2 ? 1 : -1);
      if (filCmds) {
        execCommands(ctx, filCmds, 1);
      } else {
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
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPanelSeparators(ctx, c, panels, showOrnaments = true) {
    if (!panels) return;
    const inset = c.layers.frame && showOrnaments ? 12 : 0;
    ctx.save();
    ctx.beginPath();
    for (const px of panels.x || []) {
      ctx.moveTo(px, inset);
      ctx.lineTo(px, 960 - inset);
    }
    for (const py of panels.y || []) {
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

  AC.drawCompass = drawCompass;
  AC.drawScaleBar = drawScaleBar;
  AC.drawCartouche = drawCartouche;
  AC.drawNeatline = drawNeatline;
  AC.drawPanelSeparators = drawPanelSeparators;
})(_AtlasCanvasInternals);
