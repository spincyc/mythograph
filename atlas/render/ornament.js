const AtlasOrnament = ((base) => {
  const { circle, group, move, path, rect, repeat, round, text } = base;

  function isPolar(geo) {
    return Boolean(geo && geo.polar === true);
  }

  // Cartographically honest Polar Azimuthal Graticule Index Rosette (no misleading upward "N" arrow!).
  function polarRosette(c, [cx, cy]) {
    const halo = `paint-order="stroke" stroke="${c.paper}" stroke-width="2.8" stroke-opacity=".84"`;
    const spokes = repeat(8, (i) =>
      path(
        `M0,-22V-5`,
        `transform="rotate(${i * 45})" stroke="${c.pen}" stroke-width="${i % 2 === 0 ? ".95" : ".55"}" opacity="${i % 2 === 0 ? ".85" : ".55"}"`,
      ),
    );
    return group(
      move(cx, cy),
      circle(0, 0, 26, `fill="${c.paper}" fill-opacity=".88" stroke="${c.pen}" stroke-width="1.15"`) +
        circle(0, 0, 22, `fill="none" stroke="${c.trim}" stroke-width=".6" opacity=".75"`) +
        circle(0, 0, 13, `fill="none" stroke="${c.pen}" stroke-width=".55" stroke-dasharray="2.5 2.5" opacity=".6"`) +
        spokes +
        circle(0, 0, 5, `fill="${c.paper}" stroke="${c.pen}" stroke-width=".9"`) +
        circle(0, 0, 2.2, `fill="${c.trim}"`) +
        text("POLAR INDEX", 0, 38, 8.2, `fill="${c.trim}" letter-spacing="1.4" ${halo}`),
    );
  }

  function compass(c, [cx, cy], geo = null) {
    if (isPolar(geo)) return polarRosette(c, [cx, cy]);
    const halo = `paint-order="stroke" stroke="${c.paper}" stroke-width="3" stroke-opacity=".8"`;
    const star = repeat(16, (i) => {
      const n = i % 4 === 0 ? 58 : i % 2 === 0 ? 40 : 25,
        a = i % 2 === 0 ? 6.5 : 2.8;
      return group(
        `transform="rotate(${22.5 * i})" stroke-width=".7"`,
        path(`M0,-${n}L${a},-8.5L0,0L-${a},-8.5Z`, `fill="${c.paper}"`) +
          path(`M0,-${n}L${a},-8.5L0,0Z`, `fill="${i % 4 === 0 ? c.pen : c.trim}"`),
      );
    });
    const rose =
      group(
        `stroke="${c.pen}" fill="none"`,
        circle(0, 0, 46, 'stroke-width=".6"') +
          circle(0, 0, 42, `fill="${c.paper}" fill-opacity=".92" stroke-width="1.4"`) +
          circle(0, 0, 35, 'stroke-width=".55"') +
          repeat(64, (i) =>
            path(
              `M0,-${i % 4 ? 40 : 42}V-35`,
              `transform="rotate(${(i * 360) / 64})" stroke-width="${i % 4 ? ".5" : "1.1"}"`,
            ),
          ) +
          star +
          circle(0, 0, 8.5, `fill="${c.paper}"`) +
          circle(0, 0, 4.5, `fill="${c.trim}"`),
      ) +
      text("N", 0, -63, 17, halo) +
      text("S", 0, 74, 15, halo) +
      text("W", -70, 5, 15, halo) +
      text("E", 70, 5, 15, halo);
    if (c.modern)
      return group(
        move(cx, cy),
        path("M-9,28L0,-26L9,28L0,21Z", `fill="${c.pen}"`) +
          path("M0,-22V19L7,26Z", `fill="${c.paper}"`) +
          text("N", 0, -31, 12.5, halo),
      );
    return group(move(cx, cy), rose);
  }

  function cornerFiligreeCommands(c) {
    return [
      { type: "path", d: "M0 44Q0 19 23 23Q19 0 44 0M0 22L22 0M0 11L11 0", fill: "none", stroke: c.trim, width: 1 },
      { type: "path", d: "M5 5L15 10L10 15Z", fill: c.trim, stroke: "none" },
      { type: "circle", cx: 22, cy: 22, r: 2.8, fill: c.pen, stroke: "none" },
    ];
  }

  function scrollworkCommands(c) {
    return [
      {
        type: "path",
        d: "M-118 0H-14L0 -5.5L14 0H118M-50 0Q-20 0 -16 5.5Q-11 10 0 0Q11 10 16 5.5Q20 0 50 0",
        fill: "none",
        stroke: c.pen,
        width: 1,
      },
      { type: "circle", cx: 0, cy: 0, r: 2.8, fill: c.trim, stroke: "none" },
      { type: "circle", cx: -118, cy: 0, r: 1.8, fill: c.pen, stroke: "none" },
      { type: "circle", cx: 118, cy: 0, r: 1.8, fill: c.pen, stroke: "none" },
    ];
  }

  function cartoucheMetrics(c, data) {
    const name = data.name.replace(/^The /, "");
    const hasThe = data.name.startsWith("The ");
    const rawSize = Math.min(c.modern ? 31 : 45, Math.round((c.modern ? 470 : 660) / Math.max(6, name.length)));
    const boxW = Math.min(340, Math.max(264, name.length * rawSize * 0.62 + 54));
    const maxFit = Math.floor((boxW - 28) / Math.max(1, name.length * (c.modern ? 0.65 : 0.55)));
    const titleSize = Math.max(9, Math.min(rawSize, maxFit));
    const halfW = round(boxW / 2);
    const titleY = 21;
    const theY = round(Math.max(-24, Math.min(-4, titleY - titleSize * 0.85 - 9)));
    const topY = hasThe ? Math.min(-26, Math.floor(theY - 21)) : -26;
    const boxH = 130 - topY;
    return { name, hasThe, titleSize, titleY, theY, boxW, halfW, topY, boxH };
  }

  function neatline(c) {
    const ink = `stroke="${c.pen}" fill="none"`,
      gold = `stroke="${c.trim}" fill="none"`;
    // Mask the 7px outer bleed beyond the neatline cleanly with paper tone.
    const margin =
      path(
        "M0 0H1400V960H0ZM7 7V953H1393V7Z",
        `fill="${c.paper}" fill-rule="evenodd" stroke="none"`,
      );
    // Alternating engraved atlas degree-bar segments along the double border.
    let ticks = "";
    const tickOp = c.modern ? ".28" : ".22";
    for (let x = 14; x < 1386; x += 68) {
      const w = Math.min(34, 1386 - x);
      ticks += rect(x, 7.5, w, 4, `fill="${c.pen}" opacity="${tickOp}"`) + rect(x, 948.5, w, 4, `fill="${c.pen}" opacity="${tickOp}"`);
    }
    for (let y = 14; y < 946; y += 64) {
      const h = Math.min(32, 946 - y);
      ticks += rect(7.5, y, 4, h, `fill="${c.pen}" opacity="${tickOp}"`) + rect(1388.5, y, 4, h, `fill="${c.pen}" opacity="${tickOp}"`);
    }
    const frame =
      margin +
      ticks +
      rect(7, 7, 1386, 946, `stroke-width="${c.modern ? "1.35" : "2"}" ${ink}`) +
      rect(12, 12, 1376, 936, `stroke-width="${c.modern ? ".65" : ".85"}" ${ink}`);
    if (c.modern) return frame;
    const [filLines, filTri, filDot] = cornerFiligreeCommands(c);
    const corners = repeat(4, (i) =>
      group(
        `transform="translate(${i % 2 ? 1388 : 12} ${i < 2 ? 12 : 948}) scale(${i % 2 ? -1 : 1} ${i < 2 ? 1 : -1})"`,
        path(filLines.d, gold) +
          path(filTri.d, `fill="${filTri.fill}"`) +
          circle(filDot.cx, filDot.cy, filDot.r, `fill="${filDot.fill}"`),
      ),
    );
    return frame + corners;
  }

  // A ruler implies measurable distances. A schematic can still carry
  // orientation or other short, non-metric guidance in its place.
  function scaleNote(geo) {
    if (geo.allEstimated) return "SCHEMATIC · POSITIONS ESTIMATED";
    if (!geo.scale) return "ILLUSTRATIVE CARTOGRAPHY";
    return geo.scale.width || geo.scale.units ? "" : geo.scale.label;
  }

  function scaleBar(c, geo) {
    const note = scaleNote(geo);
    if (!note) {
      const w = geo.scale.width || 110;
      const half = round(w / 2);
      const q = round(w / 4);
      return (
        rect(-half, 0, w, 4.5, `fill="${c.paper}" stroke="${c.pen}" stroke-width=".7"`) +
        rect(-half, 0, q, 4.5, `fill="${c.pen}"`) +
        rect(0, 0, q, 4.5, `fill="${c.pen}"`) +
        text(geo.scale.label, 0, 15, 9.5, `fill="${c.trim}" letter-spacing="1.4"`)
      );
    }
    return text(note, 0, 11, 8.8, `fill="${c.trim}" letter-spacing="1.6" opacity=".82"`);
  }

  function cartouche(c, data, opts = {}) {
    const disp = opts.displayOpts || opts.display || null;
    const showOrnaments = (disp ? disp.ornaments !== false && disp.ornament !== false : true) && !opts.skipOrnaments;
    if (!showOrnaments) return "";
    const { compass: rose, cartouche: xy } = data.geography;
    const ink = `stroke="${c.pen}" fill="none"`;
    const [scrollPath, midDot, leftDot, rightDot] = scrollworkCommands(c);
    const ornament =
      path(scrollPath.d, ink) +
      circle(midDot.cx, midDot.cy, midDot.r, `fill="${midDot.fill}"`) +
      circle(leftDot.cx, leftDot.cy, leftDot.r) +
      circle(rightDot.cx, rightDot.cy, rightDot.r);
    const { name, hasThe, titleSize, titleY, theY, boxW, halfW, topY, boxH } = cartoucheMetrics(c, data);
    const halo = `paint-order="stroke" stroke="${c.paper}" stroke-width="3.5" stroke-opacity=".88"`;

    let block = "";
    if (c.layers.cartouche && xy) {
      const plaque = c.modern
        ? rect(-halfW, topY, boxW, boxH, `rx="3" fill="${c.paper}" fill-opacity=".76" stroke="${c.trim}" stroke-width=".75" stroke-opacity=".42"`)
        : rect(-halfW, topY, boxW, boxH, `rx="4" fill="${c.paper}" fill-opacity=".86" stroke="${c.pen}" stroke-width="1.2"`) +
          rect(-halfW + 4, topY + 4, boxW - 8, boxH - 8, `rx="2.5" fill="none" stroke="${c.trim}" stroke-width=".65" opacity=".75"`);
      block = group(
        move(...xy),
        plaque +
          (hasThe ? text("T H E", 0, theY, 12.5, `fill="${c.trim}" letter-spacing="2.5" ${halo}`) : "") +
          text(c.modern ? name.toUpperCase() : name, 0, titleY, titleSize, halo) +
          group(move(0, 43), ornament) +
          text(data.title.toUpperCase(), 0, 72, 11.2, `letter-spacing="2.1" ${halo}`) +
          (data.author ? text(data.author, 0, 93, 15, `font-style="italic" ${halo}`) : "") +
          group(move(0, 108), scaleBar(c, data.geography)),
      );
    }
    return (c.layers.compass && rose ? compass(c, rose, data.geography) : "") + block + (c.layers.frame ? neatline(c) : "");
  }

  cartouche.compass = compass;
  cartouche.polarRosette = polarRosette;
  cartouche.isPolar = isPolar;
  cartouche.neatline = neatline;
  cartouche.scaleBar = scaleBar;
  cartouche.scaleNote = scaleNote;
  cartouche.cartoucheMetrics = cartoucheMetrics;
  cartouche.scrollworkCommands = scrollworkCommands;
  cartouche.cornerFiligreeCommands = cornerFiligreeCommands;
  return cartouche;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasOrnament;
