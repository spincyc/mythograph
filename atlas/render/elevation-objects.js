// Museum-grade Beaux-Arts / Piranesian architectural & mechanical engraving library
// for Mythograph elevation charts. Emits a unified declarative command stream shared
// between SVG print export (AtlasElevation) and Canvas2D interactive rendering (AtlasCanvas).
const AtlasElevationObjects = ((base) => {
  const { esc, round } = base;
  const r = (v) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : 0);

  const VESSEL_KINDS = ["dirigible", "skiff", "ship", "locomotive", "cutter", "submersible"];
  const ARCH_KINDS = [
    // Dwellings & civic (8)
    "house",
    "rowhouse",
    "villa",
    "palace",
    "cathedral",
    "rotunda",
    "colosseum",
    "pavilion",
    // Industrial & engineering (12)
    "bathhouse",
    "factory",
    "foundry",
    "lighthouse",
    "watchtower",
    "crane",
    "dock",
    "aqueduct",
    "bridge",
    "clockwork",
    "rig",
    "sensor",
    // Organic, monumental & mythic (6)
    "conservatory",
    "statue",
    "observatory",
    "grove",
    "bazaar",
    "ruin",
  ];
  const OBJECT_KINDS = [...ARCH_KINDS, ...VESSEL_KINDS];

  // Semantic copperplate material palette adapting cleanly to Folio, Blueprint (c.dark), and Ink (c.ink).
  function palette(c, tint) {
    const dark = !!c.dark;
    const ink = !!c.ink;
    const useTint = !!(tint && !dark && !ink);
    return {
      pen: c.pen || "#2d2014",
      trim: c.trim || "#7b4e24",
      accent: c.accent || c.trim || "#8f4a22",
      paper: c.paper || "#f6ead0",
      wall: useTint ? tint : ink ? "#ffffff" : dark ? c.stone || "#194066" : c.cutaway || "#f8f0dc",
      wallMid: useTint ? tint : ink ? "#f3f3f3" : dark ? c.interior || "#15385a" : c.stone || "#e6d2aa",
      shade: ink ? "#d6d6d6" : dark ? c.stoneShade || "#12304f" : c.stoneShade || "#c2a57a",
      deep: ink ? "#242424" : dark ? "#091a2b" : "#432e1a",
      roof: ink ? "#dadada" : dark ? "#143554" : c.trim || "#7b4e24",
      roofLit: ink ? "#ececec" : dark ? "#225078" : "#9c6738",
      metal: ink ? "#dcdcdc" : dark ? "#23527a" : "#b5a082",
      brass: dark ? c.accent || "#e7c37c" : ink ? "#cbcbcb" : "#c79a4b",
      glass: ink ? "#f8f8f8" : dark ? "#2c729c" : "#cfe4e7",
      glassOp: dark ? 0.5 : ink ? 0.96 : 0.76,
      foliage: ink ? "#eaeaea" : dark ? "#1b5454" : "#6d885a",
      foliageShade: ink ? "#cccccc" : dark ? "#123b3f" : "#46623c",
      hull: ink ? "#ffffff" : dark ? c.cutaway || "#1f4d78" : c.paper || "#f6ead0",
      hullShade: ink ? "#e4e4e4" : dark ? c.stone || "#194066" : c.stone || "#e6d2aa",
      water: c.water || "#2a5d72",
      cloud: c.cloud || "#fcf7ea",
      dark,
      ink,
    };
  }

  // Primitive command constructors
  const P = (d, o = {}) => ({ type: "path", d, ...o });
  const R = (x, y, w, h, o = {}) => ({ type: "rect", x: r(x), y: r(y), w: r(w), h: r(h), ...o });
  const C = (cx, cy, rad, o = {}) => ({ type: "circle", cx: r(cx), cy: r(cy), r: r(rad), ...o });
  const E = (cx, cy, rx, ry, o = {}) => ({ type: "ellipse", cx: r(cx), cy: r(cy), rx: r(rx), ry: r(ry), ...o });
  const L = (x1, y1, x2, y2, o = {}) => ({ type: "line", x1: r(x1), y1: r(y1), x2: r(x2), y2: r(y2), ...o });

  // Cubic Bezier semicircular arch path (flip-safe under negative x-scale)
  function archD(cx, baseY, w, h) {
    const rx = w * 0.5;
    const ry = Math.min(rx, h * 0.6);
    const sy = baseY - h + ry;
    const kx = rx * 0.5523;
    const ky = ry * 0.5523;
    return (
      `M${r(cx - rx)},${r(baseY)}L${r(cx - rx)},${r(sy)}` +
      `C${r(cx - rx)},${r(sy - ky)} ${r(cx - kx)},${r(sy - ry)} ${r(cx)},${r(sy - ry)}` +
      `C${r(cx + kx)},${r(sy - ry)} ${r(cx + rx)},${r(sy - ky)} ${r(cx + rx)},${r(sy)}` +
      `L${r(cx + rx)},${r(baseY)}Z`
    );
  }

  // Gothic pointed lancet arch path
  function lancetD(cx, baseY, w, h) {
    const hw = w * 0.5;
    const sy = baseY - h * 0.56;
    const ty = baseY - h;
    return (
      `M${r(cx - hw)},${r(baseY)}L${r(cx - hw)},${r(sy)}` +
      `Q${r(cx - hw)},${r(ty + h * 0.14)} ${r(cx)},${r(ty)}` +
      `Q${r(cx + hw)},${r(ty + h * 0.14)} ${r(cx + hw)},${r(sy)}` +
      `L${r(cx + hw)},${r(baseY)}Z`
    );
  }

  // Classical semicircular / ovoid dome profile
  function domeD(cx, baseY, rx, ry) {
    const kx = rx * 0.5523;
    const ky = ry * 0.5523;
    return (
      `M${r(cx - rx)},${r(baseY)}` +
      `C${r(cx - rx)},${r(baseY - ky)} ${r(cx - kx)},${r(baseY - ry)} ${r(cx)},${r(baseY - ry)}` +
      `C${r(cx + kx)},${r(baseY - ry)} ${r(cx + rx)},${r(baseY - ky)} ${r(cx + rx)},${r(baseY)}Z`
    );
  }

  // Batched horizontal/vertical line helpers
  function hLines(x0, x1, ys) {
    let d = "";
    for (const y of ys) d += `M${r(x0)},${r(y)}H${r(x1)}`;
    return d;
  }
  function vLines(xs, y0, y1) {
    let d = "";
    for (const x of xs) d += `M${r(x)},${r(y0)}V${r(y1)}`;
    return d;
  }
  function diagHatch(x0, y0, w, h, step) {
    let d = "";
    for (let t = step; t < w + h; t += step) {
      const sx = x0 + Math.max(0, t - h);
      const sy = y0 + Math.min(h, t);
      const ex = x0 + Math.min(w, t);
      const ey = y0 + Math.max(0, t - w);
      d += `M${r(sx)},${r(sy)}L${r(ex)},${r(ey)}`;
    }
    return d;
  }

  // Engraved mechanical toothed gear silhouette
  function gearD(cx, cy, rOuter, rRoot, teeth) {
    const step = (Math.PI * 2) / teeth;
    let d = "";
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.18;
      const a2 = a0 + step * 0.32;
      const a3 = a0 + step * 0.62;
      const a4 = a0 + step * 0.76;
      const pts = [
        [cx + Math.cos(a0) * rRoot, cy + Math.sin(a0) * rRoot],
        [cx + Math.cos(a1) * rRoot, cy + Math.sin(a1) * rRoot],
        [cx + Math.cos(a2) * rOuter, cy + Math.sin(a2) * rOuter],
        [cx + Math.cos(a3) * rOuter, cy + Math.sin(a3) * rOuter],
        [cx + Math.cos(a4) * rRoot, cy + Math.sin(a4) * rRoot],
      ];
      d += (i === 0 ? "M" : "L") + `${r(pts[0][0])},${r(pts[0][1])}`;
      for (let k = 1; k < pts.length; k++) d += `L${r(pts[k][0])},${r(pts[k][1])}`;
    }
    return d + "Z";
  }

  // Subtle engraved groundline plinth anchor common to grounded architectural elevations
  function plinthLine(p, hw) {
    return [
      L(-hw - 2, 0, hw + 2, 0, { stroke: p.pen, width: 1.05, cap: "round" }),
      L(-hw + 2, 1.3, hw - 2, 1.3, { stroke: p.pen, width: 0.42, op: 0.45, cap: "round" }),
    ];
  }

  // =========================================================================
  // 1. ENGRAVED 18TH-CENTURY VOLUMETRIC CUMULUS CLOUD BANK (centered at 0,0)
  // =========================================================================
  function cloudCommands(c) {
    const p = palette(c);
    const fillOp = p.dark ? 0.15 : p.ink ? 0.98 : 0.84;
    const strokeCol = p.dark ? p.cloud : p.pen;
    const strokeOp = p.dark ? 0.44 : p.ink ? 0.62 : 0.38;
    const shadeCol = p.dark ? p.cloud : p.ink ? "#222" : p.trim;

    const backCrown =
      "M-36,2C-38,-9 -26,-16 -15,-14C-9,-25 9,-27 19,-18C29,-22 42,-15 43,-4C49,-3 53,2 50,7H-42C-44,4 -40,2 -36,2Z";
    const mainBillow =
      "M-50,8C-54,1 -46,-7 -36,-6C-33,-17 -19,-22 -8,-16C-2,-26 16,-26 23,-15C33,-19 45,-12 45,-2C54,-2 57,4 52,8Z";
    const highlightArc =
      "M-32,-7C-29,-15 -18,-19 -9,-14M-4,-17C2,-23 14,-23 20,-14M26,-13C34,-15 41,-10 42,-3";
    const bellyShade =
      "M-46,8C-40,3 -28,2 -18,4C-7,1 9,1 20,4C32,2 44,3 49,8Z";
    const burinLines =
      "M-46,6.5H48M-41,9.5H43M-34,12H35M-24,14.5H26M-12,17H15M-56,8H-51M54,8H59";

    return [
      P(backCrown, { fill: p.cloud, fillOp: r(fillOp * 0.58), stroke: strokeCol, width: 0.55, op: r(strokeOp * 0.65), join: "round" }),
      P(mainBillow, { fill: p.cloud, fillOp, stroke: strokeCol, width: 0.9, op: strokeOp, join: "round" }),
      P(bellyShade, { fill: shadeCol, fillOp: p.dark ? 0.1 : p.ink ? 0.08 : 0.09, stroke: "none" }),
      P(highlightArc, { fill: "none", stroke: p.dark ? "#ffffff" : p.paper, width: 0.75, op: p.dark ? 0.35 : 0.75, cap: "round" }),
      P(burinLines, { fill: "none", stroke: strokeCol, width: 0.48, op: r(strokeOp * 0.72), cap: "round" }),
    ];
  }

  // =========================================================================
  // 2. FOUR HIGH-DETAIL ENGRAVED VESSEL CLASSES
  // =========================================================================
  const vesselGenerators = {
    // 1) Grand Babel / Zeppelin Rigid Sky-Clipper (centered at 0,0)
    dirigible(p) {
      const hull =
        "M-36,0C-35,-10 -15,-14 10,-12.5C25,-11.5 34,-6.5 37,0C34,6.5 25,11.5 10,12.5C-15,14 -35,10 -36,0Z";
      const bellyShade =
        "M-35,1C-31,8 -13,13 10,12.2C24,11.2 33,6.5 36.5,0.5C29,5.2 15,7.8 -4,7.6C-19,7.4 -30,4.5 -35,1Z";
      const goreLines =
        "M-34,-2.5C-14,-8.5 12,-8.5 34,-2M-34,2.5C-14,8.5 12,8.5 34,2M-35,0H36" +
        "M-22,-11.2C-20,-4 -20,4 -22,11.2M-10,-12.8C-8,-4 -8,4 -10,12.8" +
        "M3,-12.9C5,-4 5,4 3,12.9M16,-11.8C18,-4 18,4 16,11.8M27,-8.6C28.5,-3 28.5,3 27,8.6";
      const bellyHatch =
        "M-26,7.8L-22,10.2M-18,9.2L-14,11.8M-10,10L-6,12.4M-2,10.2L2,12.6M6,9.8L10,12M14,8.8L18,10.8M22,7L25,8.6";
      const dorsalFin = "M-16,-11.8L-33,-18.5L-37,-15.5L-31,-7.2Z";
      const ventralFin = "M-16,11.8L-33,18L-37,15L-31,7.2Z";
      const horzFin = "M-23,0L-39,-2.2L-39,2.2Z";
      const finRibs = "M-22,-13.5L-31,-14.2M-25,-11L-33,-11.5M-22,13.5L-31,14.2M-33,-18.5L-30,-8M-33,18L-30,8";
      const rigging =
        "M-17,12L-13,18M-8,12.5L-11,18M-3,12.8L-3,18M6,12.5L4,18M15,11.5L12,18M23,9.5L16,18" +
        "M-16,12.2L-5,18M14,11.6L5,18";
      const gondola = "M-16,17.5H15C18.5,17.5 21,19.5 19.5,22.5L15,24.2H-13L-17.5,21.5Z";
      const windows =
        "M-11,19H-7V21.5H-11ZM-4.5,19H-0.5V21.5H-4.5ZM2,19H6V21.5H2ZM8.5,19H12.5V21.5H8.5ZM14.5,19.2H17.2V21.2H14.5Z";
      return [
        // Pennant & tail fins
        P("M-37,-15.5L-47,-18L-44,-15.5L-47,-13Z", { fill: p.accent, stroke: p.pen, width: 0.45, join: "round" }),
        P(dorsalFin, { fill: p.roof, stroke: p.pen, width: 0.72, join: "round" }),
        P(ventralFin, { fill: p.roof, stroke: p.pen, width: 0.72, join: "round" }),
        P(finRibs, { fill: "none", stroke: p.pen, width: 0.4, op: 0.65 }),
        // Main streamlined envelope
        P(hull, { fill: p.hull, stroke: p.pen, width: 1.0, join: "round" }),
        P(bellyShade, { fill: p.hullShade, fillOp: 0.62, stroke: "none" }),
        P(goreLines, { fill: "none", stroke: p.pen, width: 0.42, op: 0.56 }),
        P(bellyHatch, { fill: "none", stroke: p.pen, width: 0.36, op: 0.45 }),
        // Nose mooring cone & tip
        P("M32,-5.4C35.2,-3.2 37,-1.5 37,0C37,1.5 35.2,3.2 32,5.4C33.4,2.2 33.4,-2.2 32,-5.4Z", { fill: p.brass, stroke: p.pen, width: 0.6 }),
        L(37, 0, 41.5, 0, { stroke: p.pen, width: 0.75, cap: "round" }),
        // Horizontal stern elevator fin
        P(horzFin, { fill: p.metal, stroke: p.pen, width: 0.6, join: "round" }),
        // Ventral structural keel catwalk & rigging web
        L(-20, 13.6, 20, 13.2, { stroke: p.trim, width: 1.15 }),
        P(rigging, { fill: "none", stroke: p.pen, width: 0.42, op: 0.72 }),
        // Twin engine nacelles + propeller blur arcs
        R(-19, 14.4, 6, 3.1, { fill: p.metal, stroke: p.pen, width: 0.55 }),
        L(-20.2, 13.2, -20.2, 18.8, { stroke: p.pen, width: 0.65, cap: "round" }),
        R(17, 13.6, 5.5, 2.8, { fill: p.metal, stroke: p.pen, width: 0.55 }),
        L(16, 12.6, 16, 17.6, { stroke: p.pen, width: 0.65, cap: "round" }),
        // Brass-trimmed control gondola & lit salon portholes
        P(gondola, { fill: p.trim, stroke: p.pen, width: 0.85, join: "round" }),
        P(windows, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.42 }),
        L(-15.5, 22.4, 17, 22.4, { stroke: p.brass, width: 0.65 }),
      ];
    },

    // 2) Agile Sphinx / Scout Steam-Balloon Skiff (centered at 0,0)
    skiff(p) {
      const balloon =
        "M0,-26C11,-26 17,-18 16,-8C15,-1 9,4 5,7H-5C-9,4 -15,-1 -16,-8C-17,-18 -11,-26 0,-26Z";
      const shade =
        "M4,-25.4C12.5,-24 17,-16.5 16,-8C15,-1 9,4 5,7H0C4,3 8,-2 9,-9C10,-17 7.5,-23 4,-25.4Z";
      const ribs =
        "M0,-26V7M-5,-25.2C-11,-18 -10,-4 -3,7M5,-25.2C11,-18 10,-4 3,7" +
        "M-10,-22.2C-14.5,-14 -13,-3 -4.5,7M10,-22.2C14.5,-14 13,-3 4.5,7";
      const netBand =
        "M-15.8,-11C-6,-9.2 6,-9.2 15.8,-11M-14.5,-5C-5,-3.6 5,-3.6 14.5,-5" +
        "M-13,-16.5L-7,-10.2L0,-16.5L7,-10.2L13,-16.5";
      const gondola = "M-11,15H12L15,17.5L10,21.5H-9L-13.5,18Z";
      return [
        // Top gas valve & mast pennant
        L(0, -26, 0, -30, { stroke: p.pen, width: 0.7 }),
        P("M0,-30L-7,-28.5L0,-27Z", { fill: p.accent, stroke: p.pen, width: 0.4 }),
        // Teardrop silk gasbag
        P(balloon, { fill: p.hull, stroke: p.pen, width: 0.95, join: "round" }),
        P(shade, { fill: p.hullShade, fillOp: 0.58, stroke: "none" }),
        P(ribs, { fill: "none", stroke: p.pen, width: 0.42, op: 0.58 }),
        P(netBand, { fill: "none", stroke: p.trim, width: 0.48, op: 0.72 }),
        // Crown cap & equatorial brass ring
        P("M-6,-24.6Q0,-27.4 6,-24.6Q0,-22.6 -6,-24.6Z", { fill: p.brass, stroke: p.pen, width: 0.55 }),
        R(-5.5, 6.8, 11, 2.4, { fill: p.brass, stroke: p.pen, width: 0.6 }),
        // Suspension shrouds & burner pipes
        P("M-5,9.2L-8,15M-2,9.2L-3,15M2,9.2L3,15M5,9.2L9,15M-12,-2L-9,15M12,-2L10,15", {
          fill: "none",
          stroke: p.pen,
          width: 0.45,
          op: 0.74,
        }),
        // Outrigger feathered steering vanes
        P("M-11,16L-20,12.5L-18.5,16.5L-12,18Z", { fill: p.roofLit, stroke: p.pen, width: 0.55, join: "round" }),
        P("M11,16L20,13.5L18.5,17L12,18Z", { fill: p.roofLit, stroke: p.pen, width: 0.55, join: "round" }),
        // Armored skiff gondola
        P(gondola, { fill: p.trim, stroke: p.pen, width: 0.85, join: "round" }),
        C(-4.5, 18.2, 1.3, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.45 }),
        C(0.5, 18.2, 1.3, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.45 }),
        C(5.5, 18.2, 1.3, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.45 }),
        L(-10, 20, 11, 20, { stroke: p.brass, width: 0.55 }),
      ];
    },

    // 3) Engraved Three-Masted Sailing Galleon / Barge (waterline at y=0)
    ship(p) {
      const hull =
        "M-26,-8L-22,-13L-15,-12L-14,-8H13L15,-13L25,-15L23,-5L18,0H-20L-25,-4Z";
      const strakes = "M-24,-6.5Q0,-4.5 23,-8M-22,-3.2Q0,-1.8 20,-4.2";
      const mainSail = "M-7,-32Q2,-30 9,-32Q13,-22 8,-12Q0,-10 -8,-12Q-4,-22 -7,-32Z";
      const topSail = "M-5,-41Q1,-39.5 6,-41Q9,-35 6,-33Q0,-32 -6,-33Q-3,-36 -5,-41Z";
      const foreSail = "M-17,-26Q-11,-24.5 -7,-26Q-4,-19 -7,-12Q-12,-10.5 -18,-12Q-15,-19 -17,-26Z";
      const lateen = "M10,-28L23,-17Q16,-13 10,-15Z";
      const jib = "M-16,-25L-31,-14Q-23,-13 -17,-15Z";
      const rigging =
        "M0,-44V-8M-13,-32V-8M12,-33V-10M-23,-10L-34,-16" +
        "M0,-44L-13,-32M0,-44L12,-33M-13,-32L-32,-15M0,-34L-5,-8M0,-34L5,-8M-13,-28L-17,-8M12,-29L17,-11";
      const seamLines = "M-2,-31.2Q2,-22 -2,-11.2M3,-31.4Q7,-22 3,-11.2M-12,-25.2Q-9,-19 -12,-11.4";
      const wake = "M-32,1.2Q-26,-0.6 -20,1.2T-8,1.2T4,1.2T16,1.2T28,1.2M-20,3.6Q-14,2.2 -8,3.6T4,3.6T16,3.6";
      return [
        // Standing rigging & masts
        P(rigging, { fill: "none", stroke: p.pen, width: 0.52, op: 0.76, cap: "round" }),
        // Masthead pennants
        P("M0,-44L9,-46.2L6,-44L9,-42.2Z", { fill: p.accent, stroke: p.pen, width: 0.35 }),
        P("M-13,-32L-7,-33.5L-9,-32L-7,-30.8Z", { fill: p.accent, stroke: "none" }),
        // Billowing canvas sails
        P(jib, { fill: p.hull, stroke: p.pen, width: 0.65, join: "round" }),
        P(foreSail, { fill: p.hull, stroke: p.pen, width: 0.72, join: "round" }),
        P(lateen, { fill: p.hull, stroke: p.pen, width: 0.7, join: "round" }),
        P(topSail, { fill: p.hull, stroke: p.pen, width: 0.7, join: "round" }),
        P(mainSail, { fill: p.hull, stroke: p.pen, width: 0.8, join: "round" }),
        P(seamLines, { fill: "none", stroke: p.trim, width: 0.42, op: 0.6 }),
        // Timber hull, strakes & stern gallery windows
        P(hull, { fill: p.trim, stroke: p.pen, width: 0.9, join: "round" }),
        P(strakes, { fill: "none", stroke: p.paper, width: 0.48, op: 0.65 }),
        P("M17,-11H22V-8.5H17ZM-10,-6.5H-7.5V-4.5H-10ZM-3,-6.5H-0.5V-4.5H-3ZM4,-6.5H6.5V-4.5H4Z", {
          fill: p.brass,
          stroke: p.pen,
          width: 0.32,
        }),
        // Engraved waterline ripples
        P(wake, { fill: "none", stroke: p.water, width: 0.58, op: 0.78, cap: "round" }),
      ];
    },

    // 4) Victorian Steam Locomotive + Coal Tender + Passenger Coach (rail baseline at y=0)
    locomotive(p) {
      const wheel = (cx, rad) => [
        C(cx, -rad, rad, { fill: p.metal, stroke: p.pen, width: 0.75 }),
        C(cx, -rad, rad * 0.42, { fill: p.brass, stroke: p.pen, width: 0.45 }),
        P(
          `M${r(cx - rad)},${r(-rad)}H${r(cx + rad)}M${r(cx)},${r(-rad * 2)}V0` +
            `M${r(cx - rad * 0.7)},${r(-rad * 1.7)}L${r(cx + rad * 0.7)},${r(-rad * 0.3)}` +
            `M${r(cx - rad * 0.7)},${r(-rad * 0.3)}L${r(cx + rad * 0.7)},${r(-rad * 1.7)}`,
          { fill: "none", stroke: p.pen, width: 0.32, op: 0.75 },
        ),
      ];
      const smoke =
        "M27,-21C25,-26 19,-29 12,-27C7,-31 -2,-31 -7,-27C-13,-30 -23,-29 -28,-25C-34,-26 -39,-23 -38,-20" +
        "C-31,-21 -24,-20 -18,-22C-10,-20 0,-21 8,-22C16,-20 23,-20 27,-21Z";
      return [
        // Curling copperplate steam plume
        P(smoke, { fill: p.cloud, fillOp: p.dark ? 0.24 : 0.78, stroke: p.dark ? p.cloud : p.pen, width: 0.55, op: 0.52, join: "round" }),
        P("M19,-24Q8,-27 -4,-24M-12,-25Q-22,-27 -31,-23", { fill: "none", stroke: p.pen, width: 0.36, op: 0.38, cap: "round" }),
        // Clerestory passenger carriage (left)
        R(-37, -14, 24, 10.2, { fill: p.wallMid, stroke: p.pen, width: 0.78 }),
        R(-38, -15.4, 26, 1.8, { fill: p.roof, stroke: p.pen, width: 0.6 }),
        R(-34, -17.2, 18, 1.8, { fill: p.roofLit, stroke: p.pen, width: 0.5 }),
        P("M-34.5,-11.8H-31.2V-7.2H-34.5ZM-29.5,-11.8H-26.2V-7.2H-29.5ZM-24.5,-11.8H-21.2V-7.2H-24.5ZM-19.5,-11.8H-16.2V-7.2H-19.5Z", {
          fill: p.glass,
          fillOp: p.glassOp,
          stroke: p.pen,
          width: 0.42,
        }),
        L(-37, -6.2, -13, -6.2, { stroke: p.brass, width: 0.55 }),
        // Coal tender (center)
        P("M-10,-12H3V-4H-10Z", { fill: p.trim, stroke: p.pen, width: 0.78, join: "round" }),
        P("M-9,-12Q-5,-15.5 -1,-14Q1.5,-15 2.5,-12Z", { fill: p.deep, stroke: p.pen, width: 0.5 }),
        // Couplers
        L(-13, -5.2, -10, -5.2, { stroke: p.pen, width: 1.1 }),
        L(3, -5.2, 6, -5.2, { stroke: p.pen, width: 1.1 }),
        // Locomotive cab & boiler (right)
        R(6, -16.5, 8.5, 12.2, { fill: p.roof, stroke: p.pen, width: 0.8 }),
        R(5, -18, 10.5, 1.8, { fill: p.brass, stroke: p.pen, width: 0.55 }),
        P(archD(10.2, -9.8, 4.4, 5.2), { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.45 }),
        R(14.5, -13.6, 16.5, 8.6, { fill: p.metal, stroke: p.pen, width: 0.85 }),
        // Brass boiler bands & domes
        P(vLines([18.5, 22.5, 26.5], -13.6, -5), { fill: "none", stroke: p.brass, width: 0.7 }),
        P(domeD(19.5, -13.6, 2.5, 3.2), { fill: p.brass, stroke: p.pen, width: 0.55 }),
        P(domeD(24, -13.6, 1.9, 2.4), { fill: p.metal, stroke: p.pen, width: 0.5 }),
        // Flared Victorian smokestack & headlamp
        P("M27,-13.6L26.2,-20.5L25,-22H30.2L29,-20.5L28.5,-13.6Z", { fill: p.deep, stroke: p.pen, width: 0.65, join: "round" }),
        R(31, -13.4, 2.2, 2.6, { fill: p.brass, stroke: p.pen, width: 0.48 }),
        // Slatted cowcatcher
        P("M31,-5H33L37.5,-0.5H31Z", { fill: p.shade, stroke: p.pen, width: 0.7, join: "round" }),
        L(32.5, -3.5, 35.5, -0.5, { stroke: p.pen, width: 0.4 }),
        L(32, -2, 33.8, -0.5, { stroke: p.pen, width: 0.4 }),
        // Running board & wheels + driving rod
        R(5.5, -5.2, 26, 1.4, { fill: p.deep, stroke: p.pen, width: 0.5 }),
        ...wheel(-32, 2.4),
        ...wheel(-18, 2.4),
        ...wheel(-7, 2.4),
        ...wheel(0, 2.4),
        ...wheel(10.5, 3.5),
        ...wheel(18.5, 3.5),
        ...wheel(26.2, 2.4),
        ...wheel(30.5, 2.2),
        L(9.8, -3.5, 20.5, -3.5, { stroke: p.brass, width: 1.0, cap: "round" }),
        L(-39, 0, 39, 0, { stroke: p.pen, width: 0.9, cap: "round" }),
      ];
    },

    // 5) Modern Oceanographic Research / Patrol Surface Cutter (waterline at y=0)
    cutter(p) {
      const hull = "M-30,-8.5H20L27,-11.5L34,-12L28,0H-28L-30,-3.5Z";
      const boot = "M-29.2,-3.2H29.8L28,0H-28Z";
      const deckhouse = "M-16,-8.5V-15.5H8L12,-8.5Z";
      const bridge = "M-9,-15.5V-21H5L8.5,-15.5Z";
      const windows =
        "M-6.5,-19.4H-3.2V-17.2H-6.5ZM-2,-19.4H1.3V-17.2H-2ZM2.5,-19.4H5.6L6.6,-17.2H2.5Z";
      const mast =
        "M-3,-21L-1.5,-32H0.5L2,-21M-5.5,-28.5H4.5M-3.5,-25.2H2.8M-0.5,-32V-35.5";
      const aftFrame = "M-27,-8.5L-24.5,-17.5H-21.5L-19,-8.5M-24.5,-14.5H-20.5";
      const wake =
        "M-35,1.2Q-29,-0.5 -23,1.2T-11,1.2T1,1.2T13,1.2T25,1.2T36,1.2M-22,3.5Q-16,2.2 -10,3.5T2,3.5T14,3.5";
      return [
        // Lattice radar mast, yardarm & satcom radome
        P(mast, { fill: "none", stroke: p.pen, width: 0.72, cap: "round", join: "round" }),
        C(4.8, -21.8, 2.2, { fill: p.hull, stroke: p.pen, width: 0.58 }),
        P("M-4.5,-30.5Q-0.5,-32.5 3.5,-30.5", { fill: "none", stroke: p.brass, width: 0.75, cap: "round" }),
        // Aft oceanographic A-frame winch gantry & exhaust stack
        P(aftFrame, { fill: "none", stroke: p.pen, width: 0.78, join: "round" }),
        P("M-14.5,-15.5L-13,-22.5H-9.8L-9.5,-15.5Z", { fill: p.roof, stroke: p.pen, width: 0.7, join: "round" }),
        L(-13.4, -20.5, -9.8, -20.5, { stroke: p.accent, width: 1.05 }),
        // Multi-tier raked bridge & deckhouse
        P(deckhouse, { fill: p.hull, stroke: p.pen, width: 0.85, join: "round" }),
        P(bridge, { fill: p.hull, stroke: p.pen, width: 0.82, join: "round" }),
        P(windows, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.42 }),
        P("M-12,-12.6H-9.2M-7,-12.6H-4.2M-2,-12.6H0.8M3,-12.6H5.8", { fill: "none", stroke: p.pen, width: 0.95 }),
        // Steel hull, sheer stripe & dark waterline boot-top
        P(hull, { fill: p.metal, stroke: p.pen, width: 0.95, join: "round" }),
        P(boot, { fill: p.deep, fillOp: 0.72, stroke: "none" }),
        L(-29, -5.8, 29.5, -7.2, { stroke: p.paper, width: 0.55, op: 0.75 }),
        // Foredeck winch & safety bow rail
        R(15, -10.8, 4.5, 2.3, { fill: p.brass, stroke: p.pen, width: 0.5 }),
        L(12, -10.4, 31, -13.2, { stroke: p.pen, width: 0.42, op: 0.7 }),
        // Waterline ripples
        P(wake, { fill: "none", stroke: p.water, width: 0.58, op: 0.8, cap: "round" }),
      ];
    },

    // 6) Deep-Sea Research Bathysphere / DSV Submersible (centered at 0,0)
    submersible(p) {
      const hull =
        "M-20,0C-20,-7.8 -11,-11 2,-10.5C13,-10 21,-5.5 22,0C21,5.5 13,10 2,10.5C-11,11 -20,7.8 -20,0Z";
      const belly =
        "M-19,1.2C-16,7.5 -8,10.4 2,10.2C12,9.8 19.5,5.8 21.5,0.8C15,4.8 6,6.4 -5,6.2C-13,6 -17.5,3.8 -19,1.2Z";
      const conning = "M-6,-9.8L-4.5,-16.5H4.5L7,-9.8Z";
      const viewport = "M15,-5.8C19.8,-4.2 22,-2.2 22,0C22,2.2 19.8,4.2 15,5.8C16.8,2.6 16.8,-2.6 15,-5.8Z";
      const beams = "M22.5,-2L37,-8M22.8,0H38.5M22.5,2L37,8";
      const manipulator = "M13,7.5L19.5,11.5L25,9.8M25,9.8L27.5,8.2M25,9.8L27.2,11.6";
      return [
        // Forward deep-sea floodlight beams
        P(beams, { fill: "none", stroke: p.brass, width: 0.65, op: p.dark ? 0.68 : 0.48, dash: [2.8, 2.2], cap: "round" }),
        // Shrouded stern thruster nozzle & stabilizer fins
        P("M-18,-5.5L-25,-9.5V9.5L-18,5.5Z", { fill: p.roof, stroke: p.pen, width: 0.72, join: "round" }),
        R(-26.5, -5.2, 3.6, 10.4, { fill: p.metal, stroke: p.pen, width: 0.65 }),
        L(-27.6, -4.4, -27.6, 4.4, { stroke: p.brass, width: 0.9, cap: "round" }),
        // Dorsal conning sail, acoustic beacon & hatch
        P(conning, { fill: p.metal, stroke: p.pen, width: 0.82, join: "round" }),
        L(0, -16.5, 0, -20.5, { stroke: p.pen, width: 0.7, cap: "round" }),
        C(0, -21, 1.3, { fill: p.accent, stroke: p.pen, width: 0.42 }),
        L(-4.5, -13.2, 5.2, -13.2, { stroke: p.brass, width: 0.65 }),
        // Titanium pressure hull + frame ribs + bottom sled skids
        P(hull, { fill: p.hull, stroke: p.pen, width: 0.95, join: "round" }),
        P(belly, { fill: p.shade, fillOp: 0.56, stroke: "none" }),
        P("M-9,-10.2C-7.5,-3 -7.5,3 -9,10.2M2,-10.4C3.5,-3 3.5,3 2,10.4M11,-8.4C12,-3 12,3 11,8.4", {
          fill: "none",
          stroke: p.pen,
          width: 0.45,
          op: 0.62,
        }),
        // Hemispherical acrylic nose viewport & side porthole
        P(viewport, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.72, join: "round" }),
        C(6.5, -1.2, 2.3, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.58 }),
        // Landing sled skids & articulated robotic manipulator claw
        P("M-12,10.5L-10,13.5H13L15,10.5M-13.5,13.5H15.5", { fill: "none", stroke: p.pen, width: 0.82, cap: "round" }),
        P(manipulator, { fill: "none", stroke: p.brass, width: 0.8, cap: "round", join: "round" }),
      ];
    },
  };

  // =========================================================================
  // 3. TWENTY-FOUR ARCHITECTURAL, INDUSTRIAL & MYTHIC OBJECT GENERATORS
  //    (All grounded with local base-center at (0, 0)!)
  // =========================================================================
  const archGenerators = {
    // 1) Multi-story pitched townhouse with dormers, quoins, chimney & slate hatch
    house(p) {
      const wins =
        archD(-8, -15, 4.2, 6.2) +
        archD(0, -15, 4.2, 6.2) +
        archD(8, -15, 4.2, 6.2) +
        archD(-8, -5.5, 4.2, 6) +
        archD(8, -5.5, 4.2, 6);
      const mullions =
        "M-8,-21.2V-15M-10.1,-18H-5.9M0,-21.2V-15M-2.1,-18H2.1M8,-21.2V-15M5.9,-18H10.1" +
        "M-8,-11.5V-5.5M-10.1,-8.5H-5.9M8,-11.5V-5.5M5.9,-8.5H10.1";
      const quoins =
        "M-14,-3H-11.8M-14,-6H-12.4M-14,-9H-11.8M-14,-12H-12.4M-14,-15H-11.8M-14,-18H-12.4M-14,-21H-11.8" +
        "M11.8,-3H14M12.4,-6H14M11.8,-9H14M12.4,-12H14M11.8,-15H14M12.4,-18H14M11.8,-21H14";
      return [
        // Chimney stack + clay pots
        R(7.5, -37.5, 4.6, 12, { fill: p.shade, stroke: p.pen, width: 0.72 }),
        R(7, -38.8, 5.6, 1.5, { fill: p.trim, stroke: p.pen, width: 0.55 }),
        L(8.6, -38.8, 8.6, -40.8, { stroke: p.pen, width: 0.85 }),
        L(10.8, -38.8, 10.8, -40.8, { stroke: p.pen, width: 0.85 }),
        // Main ashlar masonry body + shadowed right flank
        R(-14, -23.5, 28, 23.5, { fill: p.wall, stroke: p.pen, width: 0.92 }),
        R(10.5, -23.5, 3.5, 23.5, { fill: p.shade, fillOp: 0.45, stroke: "none" }),
        R(-15, -3.2, 30, 3.2, { fill: p.shade, stroke: p.pen, width: 0.75 }),
        // Stringcourse moldings & corner quoins
        L(-15, -13.2, 15, -13.2, { stroke: p.pen, width: 0.7 }),
        L(-15.5, -23.5, 15.5, -23.5, { stroke: p.pen, width: 0.9 }),
        P(quoins, { fill: "none", stroke: p.pen, width: 0.45, op: 0.52 }),
        // Pitched slate roof + slate course hatch
        P("M-16.2,-23.5L-11,-34.5H11L16.2,-23.5Z", { fill: p.roof, stroke: p.pen, width: 0.92, join: "round" }),
        P(hLines(-13.5, 13.5, [-26, -28.6, -31.2]), { fill: "none", stroke: p.pen, width: 0.4, op: 0.45 }),
        L(-11.4, -34.5, 11.4, -34.5, { stroke: p.brass, width: 0.7 }),
        // Central gabled dormer
        P("M-4.6,-25.5V-31L0,-34.2L4.6,-31V-25.5Z", { fill: p.wall, stroke: p.pen, width: 0.7, join: "round" }),
        P(archD(0, -26.2, 3.6, 4.6), { fill: p.deep, stroke: p.pen, width: 0.42 }),
        // Arched entrance portal + fanlight
        P(archD(0, 0, 5.8, 10.6), { fill: p.deep, stroke: p.pen, width: 0.65 }),
        L(-2.9, -7.2, 2.9, -7.2, { stroke: p.wall, width: 0.45 }),
        // Mullioned windows
        P(wins, { fill: p.deep, stroke: p.pen, width: 0.5 }),
        P(mullions, { fill: "none", stroke: p.wall, width: 0.36, op: 0.8 }),
        ...plinthLine(p, 15.5),
      ];
    },

    // 2) Clustered 3-gable terraced tenements
    rowhouse(p) {
      const stepGable =
        "M-26,-20V-24H-23.5V-27.5H-20.5V-31H-15.5V-27.5H-12.5V-24H-10V-20Z";
      const wins =
        archD(-21, -12, 3.2, 5.2) +
        archD(-15, -12, 3.2, 5.2) +
        archD(-21, -4, 3.4, 5.5) +
        archD(-15, -4, 3.4, 5.5) +
        archD(-4, -18, 3.4, 5.6) +
        archD(3, -18, 3.4, 5.6) +
        archD(-4, -10, 3.4, 5.4) +
        archD(3, -10, 3.4, 5.4) +
        archD(14, -13, 3.2, 5.2) +
        archD(21, -13, 3.2, 5.2);
      const shops =
        archD(-4, 0, 4.4, 6.2) + archD(3, 0, 4.4, 6.2) + archD(14, 0, 4.4, 6.2) + archD(21, 0, 4.4, 6.2);
      return [
        // Chimneys
        R(-23, -34, 3.2, 8, { fill: p.shade, stroke: p.pen, width: 0.55 }),
        R(5, -37, 3.6, 10, { fill: p.shade, stroke: p.pen, width: 0.55 }),
        R(20, -32.5, 3.4, 8, { fill: p.shade, stroke: p.pen, width: 0.55 }),
        // Left stepped-gable house
        R(-26, -20, 16, 20, { fill: p.wallMid, stroke: p.pen, width: 0.85 }),
        P(stepGable, { fill: p.wallMid, stroke: p.pen, width: 0.82, join: "miter" }),
        P(archD(-18, -22, 3.2, 4.8), { fill: p.deep, stroke: p.pen, width: 0.42 }),
        // Center tall townhouse + steep roof
        R(-10, -25.5, 19, 25.5, { fill: p.wall, stroke: p.pen, width: 0.9 }),
        P("M-11.2,-25.5L-0.5,-35.5L10.2,-25.5Z", { fill: p.roof, stroke: p.pen, width: 0.88, join: "round" }),
        P(hLines(-7.5, 6.5, [-28, -30.5, -33]), { fill: "none", stroke: p.pen, width: 0.36, op: 0.45 }),
        P(archD(-0.5, -27.2, 3.2, 4.2), { fill: p.deep, stroke: p.pen, width: 0.42 }),
        // Right mansard tenement
        R(9, -21.5, 17, 21.5, { fill: p.wallMid, stroke: p.pen, width: 0.85 }),
        R(23, -21.5, 3, 21.5, { fill: p.shade, fillOp: 0.45, stroke: "none" }),
        P("M8.2,-21.5L11.5,-29.5H23.5L26.8,-21.5Z", { fill: p.roofLit, stroke: p.pen, width: 0.82, join: "round" }),
        P(hLines(10.8, 24.2, [-24, -26.5]), { fill: "none", stroke: p.pen, width: 0.36, op: 0.45 }),
        // Floor stringcourses
        L(-26, -9.5, -10, -9.5, { stroke: p.pen, width: 0.55 }),
        L(-10, -15.5, 9, -15.5, { stroke: p.pen, width: 0.55 }),
        L(-10, -7.2, 26, -7.2, { stroke: p.pen, width: 0.6 }),
        // Windows & shopfront arcades
        P(wins, { fill: p.deep, stroke: p.pen, width: 0.42 }),
        P(shops, { fill: p.deep, stroke: p.pen, width: 0.5 }),
        ...plinthLine(p, 26.5),
      ];
    },

    // 3) Classical Palladian colonnaded manor with pediment & balustrade
    villa(p) {
      const cols = [-12, -7.2, -2.4, 2.4, 7.2, 12];
      const wingWins =
        archD(-22, -13, 3.6, 6.2) +
        archD(-17, -13, 3.6, 6.2) +
        archD(17, -13, 3.6, 6.2) +
        archD(22, -13, 3.6, 6.2) +
        archD(-22, -5.2, 3.6, 5.2) +
        archD(22, -5.2, 3.6, 5.2);
      return [
        // Hipped low tile roof behind parapet
        P("M-25,-22L-18,-28H18L25,-22Z", { fill: p.roof, stroke: p.pen, width: 0.78, join: "round" }),
        P(hLines(-22, 22, [-24, -26]), { fill: "none", stroke: p.pen, width: 0.36, op: 0.45 }),
        // Flanking symmetrical wings
        R(-27, -21, 54, 17, { fill: p.wall, stroke: p.pen, width: 0.9 }),
        // Rusticated basement podium
        R(-28.5, -4.5, 57, 4.5, { fill: p.shade, stroke: p.pen, width: 0.82 }),
        P(vLines([-24, -18, -12, 12, 18, 24], -4.5, 0), { fill: "none", stroke: p.pen, width: 0.35, op: 0.45 }),
        // Rooftop balustrade parapet + urn finials
        R(-27.5, -23.2, 55, 2.2, { fill: p.wallMid, stroke: p.pen, width: 0.6 }),
        P(vLines([-25, -22.5, -20, -17.5, 17.5, 20, 22.5, 25], -23.2, -21), { fill: "none", stroke: p.pen, width: 0.4 }),
        // Recessed shadowed portico bay behind columns
        R(-14, -20.5, 28, 16, { fill: p.shade, stroke: p.pen, width: 0.65 }),
        P(archD(0, -4.5, 6.4, 11.2), { fill: p.deep, stroke: p.pen, width: 0.55 }),
        // 6 fluted classical columns with capitals & bases
        ...cols.map((cx) => R(cx - 1.05, -20.2, 2.1, 15.7, { fill: p.wall, stroke: p.pen, width: 0.58 })),
        P(cols.map((cx) => `M${r(cx - 1.6)},-20.2H${r(cx + 1.6)}M${r(cx - 1.5)},-4.8H${r(cx + 1.5)}`).join(""), {
          fill: "none",
          stroke: p.pen,
          width: 0.65,
        }),
        // Entablature & carved triangular pediment
        R(-16.2, -22.5, 32.4, 2.4, { fill: p.wallMid, stroke: p.pen, width: 0.72 }),
        P("M-17.2,-22.5L0,-31.5L17.2,-22.5Z", { fill: p.wall, stroke: p.pen, width: 0.9, join: "round" }),
        P("M-12.5,-23.5L0,-29.8L12.5,-23.5Z", { fill: p.shade, fillOp: 0.55, stroke: p.pen, width: 0.45 }),
        C(0, -25.8, 1.8, { fill: p.brass, stroke: p.pen, width: 0.4 }),
        // Wing windows & grand central stair
        P(wingWins, { fill: p.deep, stroke: p.pen, width: 0.45 }),
        P("M-8,0L-6.5,-4.5H6.5L8,0ZM-7.5,-1.5H7.5M-7,-3H7", { fill: p.wallMid, stroke: p.pen, width: 0.55 }),
        ...plinthLine(p, 29),
      ];
    },

    // 4) Grand symmetrical royal palace with central dome, wings, portico & spires
    palace(p) {
      const cols = [-10.5, -7, -3.5, 3.5, 7, 10.5];
      const wingWins = [-31, -26, -21, -16, 16, 21, 26, 31]
        .map((x) => archD(x, -12.5, 3.1, 6.2) + archD(x, -4, 3.1, 5.4))
        .join("");
      const drumWins = [-8, -4, 0, 4, 8].map((x) => archD(x, -26.5, 2.3, 4.4)).join("");
      return [
        // Central tall dome drum + ribbed Baroque dome + lantern spire
        R(-11.5, -32.2, 23, 8.2, { fill: p.wallMid, stroke: p.pen, width: 0.8 }),
        P(drumWins, { fill: p.deep, stroke: p.pen, width: 0.4 }),
        P(domeD(0, -32.2, 11.8, 11.2), { fill: p.roof, stroke: p.pen, width: 0.92 }),
        P("M-6,-32.2C-5.5,-37.5 -2.8,-42 0,-43.4M6,-32.2C5.5,-37.5 2.8,-42 0,-43.4M0,-32.2V-43.4", {
          fill: "none",
          stroke: p.brass,
          width: 0.48,
          op: 0.78,
        }),
        R(-2.2, -46.8, 4.4, 3.6, { fill: p.wall, stroke: p.pen, width: 0.55 }),
        P("M-2.8,-46.8L0,-51.2L2.8,-46.8Z", { fill: p.brass, stroke: p.pen, width: 0.55, join: "round" }),
        L(0, -51.2, 0, -54.5, { stroke: p.pen, width: 0.65 }),
        // Flanking mansard end-pavilions + finials
        P("M-37.5,-22L-34.5,-29.5H-24.5L-22,-22Z", { fill: p.roof, stroke: p.pen, width: 0.8, join: "round" }),
        P("M22,-22L24.5,-29.5H34.5L37.5,-22Z", { fill: p.roof, stroke: p.pen, width: 0.8, join: "round" }),
        L(-29.5, -29.5, -29.5, -33.5, { stroke: p.brass, width: 0.7 }),
        L(29.5, -29.5, 29.5, -33.5, { stroke: p.brass, width: 0.7 }),
        // Main sweeping Baroque palace body
        R(-37, -22, 74, 22, { fill: p.wall, stroke: p.pen, width: 0.95 }),
        R(-37.5, -3.5, 75, 3.5, { fill: p.shade, stroke: p.pen, width: 0.75 }),
        L(-37.5, -11.2, 37.5, -11.2, { stroke: p.pen, width: 0.65 }),
        L(-38, -22, 38, -22, { stroke: p.pen, width: 0.95 }),
        // Central triumphal portico + pediment
        R(-13.5, -24, 27, 24, { fill: p.shade, stroke: p.pen, width: 0.78 }),
        P(archD(0, 0, 6.2, 11.2), { fill: p.deep, stroke: p.pen, width: 0.6 }),
        P(archD(0, -13, 5.2, 6.4), { fill: p.deep, stroke: p.pen, width: 0.48 }),
        ...cols.map((cx) => R(cx - 0.95, -22, 1.9, 18.5, { fill: p.wall, stroke: p.pen, width: 0.5 })),
        P("M-15.2,-24L0,-30.8L15.2,-24Z", { fill: p.wall, stroke: p.pen, width: 0.85, join: "round" }),
        // Rhythmic piano-nobile arched windows
        P(wingWins, { fill: p.deep, stroke: p.pen, width: 0.42 }),
        ...plinthLine(p, 38),
      ];
    },

    // 5) Gothic / Byzantine basilica with rose window, lancet arches, buttresses & twin spires
    cathedral(p) {
      const lancets =
        lancetD(-21, -24, 3.4, 9.5) +
        lancetD(21, -24, 3.4, 9.5) +
        lancetD(-21, -11, 3.2, 7.5) +
        lancetD(21, -11, 3.2, 7.5) +
        lancetD(-7, -14.5, 2.8, 6.2) +
        lancetD(-2.4, -14.5, 2.8, 6.2) +
        lancetD(2.4, -14.5, 2.8, 6.2) +
        lancetD(7, -14.5, 2.8, 6.2);
      const roseSpokes =
        "M0,-30.8V-20.8M-5,-25.8H5M-3.5,-29.3L3.5,-22.3M-3.5,-22.3L3.5,-29.3";
      return [
        // Central nave gable & slender crossing flèche spire
        P("M-12,-29L0,-41L12,-29Z", { fill: p.roof, stroke: p.pen, width: 0.8, join: "round" }),
        P("M-2,-41L0,-55L2,-41Z", { fill: p.metal, stroke: p.pen, width: 0.65, join: "round" }),
        L(0, -55, 0, -58, { stroke: p.pen, width: 0.65 }),
        // Flying buttress step piers at flanks
        P("M-26,-16L-32,-9V0H-26ZM26,-16L32,-9V0H26Z", { fill: p.shade, stroke: p.pen, width: 0.78, join: "round" }),
        P("M-26,-23Q-29.5,-21 -30.5,-13M26,-23Q29.5,-21 30.5,-13", { fill: "none", stroke: p.pen, width: 0.85 }),
        // Twin bell towers + central nave west front
        R(-26, -37, 10.5, 37, { fill: p.wallMid, stroke: p.pen, width: 0.9 }),
        R(15.5, -37, 10.5, 37, { fill: p.wallMid, stroke: p.pen, width: 0.9 }),
        R(-15.5, -32.5, 31, 32.5, { fill: p.wall, stroke: p.pen, width: 0.92 }),
        // Crocketed twin spires + crosses
        P("M-26.6,-37L-20.8,-56.5L-15,-37Z", { fill: p.roof, stroke: p.pen, width: 0.88, join: "round" }),
        P("M15,-37L20.8,-56.5L26.6,-37Z", { fill: p.roof, stroke: p.pen, width: 0.88, join: "round" }),
        P("M-20.8,-56.5V-60.5M-22.3,-59H-19.3M20.8,-56.5V-60.5M19.3,-59H22.3", { fill: "none", stroke: p.pen, width: 0.68 }),
        // Horizontal gothic gallery cornices
        L(-26.5, -37, -15, -37, { stroke: p.pen, width: 0.9 }),
        L(15, -37, 26.5, -37, { stroke: p.pen, width: 0.9 }),
        L(-26, -21, 26, -21, { stroke: p.pen, width: 0.65 }),
        L(-16, -12.5, 16, -12.5, { stroke: p.pen, width: 0.65 }),
        // Grand wheel rose window with radial tracery
        C(0, -25.8, 5.4, { fill: p.deep, stroke: p.pen, width: 0.8 }),
        C(0, -25.8, 4.4, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.45 }),
        P(roseSpokes, { fill: "none", stroke: p.pen, width: 0.42 }),
        C(0, -25.8, 1.3, { fill: p.brass, stroke: p.pen, width: 0.4 }),
        // Triple deeply recessed pointed west portals
        P(lancetD(0, 0, 8.2, 12.2), { fill: p.shade, stroke: p.pen, width: 0.72 }),
        P(lancetD(0, 0, 5.6, 9.6), { fill: p.deep, stroke: p.pen, width: 0.55 }),
        P(lancetD(-9.8, 0, 4.6, 8.6), { fill: p.deep, stroke: p.pen, width: 0.55 }),
        P(lancetD(9.8, 0, 4.6, 8.6), { fill: p.deep, stroke: p.pen, width: 0.55 }),
        // Lancet belfry & triforium windows
        P(lancets, { fill: p.deep, stroke: p.pen, width: 0.45 }),
        ...plinthLine(p, 32.5),
      ];
    },

    // 6) Classical drum, colonnade, ribbed dome & lantern finial
    rotunda(p) {
      const cols = [-17.5, -12.8, -7.2, -2.4, 2.4, 7.2, 12.8, 17.5];
      return [
        // Stepped circular stylobate podium
        R(-23, -2.8, 46, 2.8, { fill: p.shade, stroke: p.pen, width: 0.8 }),
        R(-21, -5.2, 42, 2.4, { fill: p.wallMid, stroke: p.pen, width: 0.72 }),
        // Curved inner rotunda drum behind peristyle
        R(-19.5, -22, 39, 16.8, { fill: p.shade, stroke: p.pen, width: 0.82 }),
        P(archD(0, -5.2, 6.2, 11.4), { fill: p.deep, stroke: p.pen, width: 0.58 }),
        // Peristyle fluted colonnade
        ...cols.map((cx) => R(cx - 1.1, -21.5, 2.2, 16.3, { fill: p.wall, stroke: p.pen, width: 0.58 })),
        // Dentil entablature & attic ring
        R(-21, -24.8, 42, 3.2, { fill: p.wall, stroke: p.pen, width: 0.85 }),
        L(-21, -23.2, 21, -23.2, { stroke: p.pen, width: 0.42, dash: [1.4, 1.4] }),
        R(-18.5, -27.4, 37, 2.6, { fill: p.wallMid, stroke: p.pen, width: 0.72 }),
        // Ribbed hemispherical dome
        P(domeD(0, -27.4, 18.2, 15.2), { fill: p.roofLit, stroke: p.pen, width: 0.95 }),
        P("M3,-42.4C11.5,-41 18.2,-35 18.2,-27.4H7C8.5,-34 6.5,-40 3,-42.4Z", { fill: p.roof, fillOp: 0.55, stroke: "none" }),
        P(
          "M-12,-27.4C-11.2,-34 -6.5,-40.5 0,-42.6M-5.5,-27.4C-5,-34.5 -2.5,-41 0,-42.6" +
            "M0,-27.4V-42.6M5.5,-27.4C5,-34.5 2.5,-41 0,-42.6M12,-27.4C11.2,-34 6.5,-40.5 0,-42.6",
          { fill: "none", stroke: p.pen, width: 0.48, op: 0.65 },
        ),
        // Cupola lantern & gilded finial
        R(-3.2, -46.8, 6.4, 4.4, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.6 }),
        P(vLines([-1.5, 0, 1.5], -46.8, -42.4), { fill: "none", stroke: p.pen, width: 0.4 }),
        P(domeD(0, -46.8, 3.8, 3.4), { fill: p.brass, stroke: p.pen, width: 0.6 }),
        L(0, -50.2, 0, -53.8, { stroke: p.pen, width: 0.72 }),
        ...plinthLine(p, 23.5),
      ];
    },

    // 7) 3-tier Roman arched amphitheater with pilasters & velarium masts
    colosseum(p) {
      const xs = [-26, -19.5, -13, -6.5, 0, 6.5, 13, 19.5, 26];
      const tier1 = xs.map((x) => archD(x, -1, 4.2, 7.2)).join("");
      const tier2 = xs.map((x) => archD(x, -10.5, 4.2, 6.8)).join("");
      const tier3 = xs.map((x) => archD(x, -19.6, 4.2, 6.4)).join("");
      const pilasters = [-29.2, -22.7, -16.2, -9.7, -3.2, 3.2, 9.7, 16.2, 22.7, 29.2];
      const atticWins = [-26, -13, 0, 13, 26].map((x) => `M${r(x - 1.5)},-29.5H${r(x + 1.5)}V-27.2H${r(x - 1.5)}Z`).join("");
      const masts = [-28, -19, -10, 0, 10, 19, 28].map((x) => `M${r(x)},-31.5V-35.5`).join("");
      return [
        // Velarium awning masts & faint rigging ropes
        P(masts, { fill: "none", stroke: p.trim, width: 0.75, cap: "round" }),
        P("M-28,-35Q-14,-33 0,-34.5Q14,-33 28,-35", { fill: "none", stroke: p.pen, width: 0.38, op: 0.5 }),
        // Elliptical curved travertine massing + right-side shadow curvature
        P("M-32,0V-31.2Q0,-33.2 32,-31.2V0Z", { fill: p.wall, stroke: p.pen, width: 0.95, join: "round" }),
        P("M14,-32Q24,-31.8 32,-31.2V0H14Z", { fill: p.shade, fillOp: 0.52, stroke: "none" }),
        // Three superposed arcaded tiers
        P(tier1, { fill: p.deep, stroke: p.pen, width: 0.48 }),
        P(tier2, { fill: p.deep, stroke: p.pen, width: 0.48 }),
        P(tier3, { fill: p.deep, stroke: p.pen, width: 0.48 }),
        // Entablature belt courses
        P("M-33,-9.6Q0,-11.2 33,-9.6M-33,-18.8Q0,-20.4 33,-18.8M-33,-26.8Q0,-28.4 33,-26.8M-33,-31.4Q0,-33.4 33,-31.4", {
          fill: "none",
          stroke: p.pen,
          width: 0.82,
        }),
        // Engaged classical pilasters between arches
        P(vLines(pilasters, -31.2, 0), { fill: "none", stroke: p.pen, width: 0.42, op: 0.62 }),
        // Attic windows & base podium
        P(atticWins, { fill: p.deep, stroke: p.pen, width: 0.4 }),
        ...plinthLine(p, 33),
      ];
    },

    // 8) Ornate Victorian/oriental garden kiosk with scalloped roof & filigree arches
    pavilion(p) {
      const cols = [-14, -6.5, 6.5, 14];
      return [
        // Elevated balustraded deck & central steps
        R(-17, -4.5, 34, 4.5, { fill: p.wallMid, stroke: p.pen, width: 0.8 }),
        P("M-6.5,0L-5,-4.5H5L6.5,0ZM-5.8,-1.6H5.8M-5.4,-3.1H5.4", { fill: p.wall, stroke: p.pen, width: 0.55 }),
        P(vLines([-15, -12.5, -10, -7.5, 7.5, 10, 12.5, 15], -8, -4.5), { fill: "none", stroke: p.pen, width: 0.45 }),
        L(-17, -8, -6.5, -8, { stroke: p.pen, width: 0.65 }),
        L(6.5, -8, 17, -8, { stroke: p.pen, width: 0.65 }),
        // Slender paired kiosk columns
        P(cols.map((x) => `M${r(x - 0.8)},-19.5V-4.5M${r(x + 0.8)},-19.5V-4.5`).join(""), {
          fill: "none",
          stroke: p.pen,
          width: 0.62,
        }),
        // Scalloped filigree arches under eaves
        P(
          "M-14,-16.2Q-10.2,-19.8 -6.5,-16.2M-6.5,-15.5Q0,-20.2 6.5,-15.5M6.5,-16.2Q10.2,-19.8 14,-16.2",
          { fill: "none", stroke: p.trim, width: 0.68 },
        ),
        // Double-curved ogee bell-cast pagoda roof
        P("M-19.5,-19.5C-13,-21.5 -6,-26 0,-32.5C6,-26 13,-21.5 19.5,-19.5Z", {
          fill: p.roof,
          stroke: p.pen,
          width: 0.92,
          join: "round",
        }),
        // Scalloped eaves valance & roof ribs
        P("M-19.5,-19.5Q-15,-17.8 -10.5,-19.5Q-5.2,-17.8 0,-19.5Q5.2,-17.8 10.5,-19.5Q15,-17.8 19.5,-19.5", {
          fill: "none",
          stroke: p.brass,
          width: 0.72,
        }),
        P("M-11,-20C-7,-23 -3,-27 0,-32.5M0,-19.5V-32.5M11,-20C7,-23 3,-27 0,-32.5", {
          fill: "none",
          stroke: p.pen,
          width: 0.45,
          op: 0.62,
        }),
        // Ornamental finial spire
        C(0, -33.5, 1.4, { fill: p.brass, stroke: p.pen, width: 0.5 }),
        L(0, -34.9, 0, -38.5, { stroke: p.pen, width: 0.7 }),
        ...plinthLine(p, 18),
      ];
    },

    // 9) Vaulted Roman / Ottoman thermal bathhouse with domes & steam vents
    bathhouse(p) {
      const arcades = [-22, -11, 0, 11, 22].map((x) => archD(x, 0, 6.2, 10.6)).join("");
      const oculusDots = [-6, -2.2, 2.2, 6].map((x) => C(x, -26.2, 0.95, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.35 }));
      return [
        // Curling thermal steam plumes
        P("M-26,-29C-28,-33 -23,-36 -25,-39M26,-29C28,-33 23,-36 25,-39M0,-35C-2,-38 3,-41 0,-44", {
          fill: "none",
          stroke: p.dark ? p.cloud : p.pen,
          width: 0.58,
          op: 0.55,
          cap: "round",
        }),
        // Brass steam vent pipes
        R(-27.2, -28.5, 2.4, 12.5, { fill: p.brass, stroke: p.pen, width: 0.55 }),
        R(24.8, -28.5, 2.4, 12.5, { fill: p.brass, stroke: p.pen, width: 0.55 }),
        // Flanking thermal cupolas
        P(domeD(-18, -16, 8.6, 7.6), { fill: p.roofLit, stroke: p.pen, width: 0.8 }),
        P(domeD(18, -16, 8.6, 7.6), { fill: p.roofLit, stroke: p.pen, width: 0.8 }),
        // Grand central thermal dome + drum
        R(-13.5, -21, 27, 5, { fill: p.wallMid, stroke: p.pen, width: 0.72 }),
        P(domeD(0, -21, 13.8, 12.5), { fill: p.roof, stroke: p.pen, width: 0.92 }),
        P("M-8,-21C-7,-26.5 -4,-31 0,-33.5M0,-21V-33.5M8,-21C7,-26.5 4,-31 0,-33.5", {
          fill: "none",
          stroke: p.pen,
          width: 0.42,
          op: 0.58,
        }),
        ...oculusDots,
        // Massive ashlar lower bath pavilion
        R(-29, -16, 58, 16, { fill: p.wall, stroke: p.pen, width: 0.92 }),
        L(-30, -16, 30, -16, { stroke: p.pen, width: 0.9 }),
        L(-29, -13.4, 29, -13.4, { stroke: p.pen, width: 0.45, op: 0.6 }),
        // 5 semicircular entrance arcades with steaming turquoise pools recessed strictly inside each arch
        P(arcades, { fill: p.deep, stroke: p.pen, width: 0.6 }),
        P(
          [-22, -11, 0, 11, 22]
            .map((x) => `M${r(x - 2.9)},-2.4H${r(x + 2.9)}V0H${r(x - 2.9)}Z`)
            .join(""),
          { fill: p.water, fillOp: 0.78, stroke: "none" },
        ),
        ...plinthLine(p, 30),
      ];
    },

    // 10) Victorian sawtooth factory with brick smokestacks & iron-frame windows
    factory(p) {
      const sawtooth =
        "M-30,-19L-30,-27L-17,-19L-17,-27L-4,-19L-4,-27L9,-19V0H-30Z";
      const glassBays =
        "M-29.5,-26.4L-18,-19.4H-29.5ZM-16.5,-26.4L-5,-19.4H-16.5ZM-3.5,-26.4L8,-19.4H-3.5Z";
      const ironWins = [-24.5, -17.5, -10.5, -3.5, 3.5].map((x) => archD(x, -7, 4.4, 8.8)).join("");
      const winGrid = [-24.5, -17.5, -10.5, -3.5, 3.5]
        .map((x) => `M${r(x)},-15.8V-7M${r(x - 2.2)},-11.5H${r(x + 2.2)}M${r(x - 2.2)},-9.2H${r(x + 2.2)}`)
        .join("");
      return [
        // Drifting engraved smoke plumes
        P("M17.5,-44C21,-48 28,-49 34,-46C39,-48 44,-45 43,-42C37,-42 30,-42 24,-43C20,-42 18,-42 17.5,-44Z", {
          fill: p.cloud,
          fillOp: p.dark ? 0.22 : 0.72,
          stroke: p.dark ? p.cloud : p.pen,
          width: 0.52,
          op: 0.5,
        }),
        P("M26,-38C29,-41 35,-42 40,-39.5", { fill: "none", stroke: p.dark ? p.cloud : p.pen, width: 0.55, op: 0.45, cap: "round" }),
        // Tall tapering octagonal brick smokestacks
        P("M14.5,0L15.8,-43.5H19.4L21,0Z", { fill: p.shade, stroke: p.pen, width: 0.88 }),
        R(15, -44.6, 5.2, 1.5, { fill: p.trim, stroke: p.pen, width: 0.58 }),
        P("M23.2,0L24.4,-37.5H27.4L28.8,0Z", { fill: p.wallMid, stroke: p.pen, width: 0.8 }),
        R(23.7, -38.6, 4.4, 1.4, { fill: p.trim, stroke: p.pen, width: 0.55 }),
        P(hLines(15.6, 19.6, [-36, -29, -22]), { fill: "none", stroke: p.pen, width: 0.42, op: 0.52 }),
        // Main sawtooth brick factory hall
        P(sawtooth, { fill: p.wallMid, stroke: p.pen, width: 0.92, join: "round" }),
        P(glassBays, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.52 }),
        // Brick pilasters & cornice
        P(vLines([-28, -21, -14, -7, 0, 7], -19, 0), { fill: "none", stroke: p.pen, width: 0.48, op: 0.55 }),
        L(-30.8, -19, 10, -19, { stroke: p.pen, width: 0.85 }),
        // Arched cast-iron factory windows & freight arch
        P(ironWins, { fill: p.deep, stroke: p.pen, width: 0.48 }),
        P(winGrid, { fill: "none", stroke: p.wall, width: 0.34, op: 0.72 }),
        P(archD(-20, 0, 6.4, 5.5), { fill: p.deep, stroke: p.pen, width: 0.55 }),
        R(9, -15, 20, 15, { fill: p.wall, stroke: p.pen, width: 0.82 }),
        P(archD(15, 0, 5.2, 7.6), { fill: p.deep, stroke: p.pen, width: 0.52 }),
        ...plinthLine(p, 31),
      ];
    },

    // 11) Heavy ironworks blast furnace, gantry pipes & bellows house
    foundry(p) {
      return [
        // Steam & furnace glow plume
        P("M-9,-44C-7,-49 1,-50 7,-47C12,-49 17,-46 15,-43C9,-43 0,-43 -9,-44Z", {
          fill: p.cloud,
          fillOp: p.dark ? 0.24 : 0.7,
          stroke: p.dark ? p.cloud : p.pen,
          width: 0.5,
          op: 0.48,
        }),
        // Inclined ore-hoist skip gantry (left)
        P("M-28,0L-15,-34L-11,-34L-22,0Z", { fill: "none", stroke: p.pen, width: 0.78, join: "round" }),
        P("M-26,-5L-20,-8L-24,-13L-18,-17L-21,-22L-15,-26L-18,-31", { fill: "none", stroke: p.pen, width: 0.45, op: 0.7 }),
        // Overhead curved gas-downcomer pipe connecting blast furnace to cowper stoves
        P("M-6,-39C-6,-44 7,-44 7,-34V-26", { fill: "none", stroke: p.pen, width: 2.3, cap: "round" }),
        P("M-6,-39C-6,-44 7,-44 7,-34V-26", { fill: "none", stroke: p.metal, width: 1.1, cap: "round" }),
        // Main riveted cylindrical blast furnace shaft
        P("M-16,0L-13,-37H-5L-2,0Z", { fill: p.metal, stroke: p.pen, width: 0.95, join: "round" }),
        P("M-12,-37V-42H-6V-37Z", { fill: p.shade, stroke: p.pen, width: 0.75 }),
        P(hLines(-14.6, -3.4, [-8, -15, -22, -29, -35]), { fill: "none", stroke: p.pen, width: 0.72 }),
        // Glowing furnace tuyere arch
        P(archD(-9, 0, 6.2, 8.2), { fill: p.accent, stroke: p.pen, width: 0.65 }),
        P(archD(-9, 0, 3.6, 5.2), { fill: p.brass, stroke: "none" }),
        // Twin domed hot-blast Cowper stoves
        R(3, -29, 7.6, 29, { fill: p.wallMid, stroke: p.pen, width: 0.85 }),
        P(domeD(6.8, -29, 3.8, 3.8), { fill: p.roof, stroke: p.pen, width: 0.72 }),
        R(11.4, -27, 7.2, 27, { fill: p.shade, stroke: p.pen, width: 0.8 }),
        P(domeD(15, -27, 3.6, 3.6), { fill: p.roof, stroke: p.pen, width: 0.7 }),
        // Corrugated bellows house (right)
        R(18.6, -15, 11, 15, { fill: p.wall, stroke: p.pen, width: 0.8 }),
        P("M17.8,-15L24.1,-20.5L30.4,-15Z", { fill: p.roof, stroke: p.pen, width: 0.75, join: "round" }),
        P(archD(24.1, 0, 4.4, 7.2), { fill: p.deep, stroke: p.pen, width: 0.5 }),
        ...plinthLine(p, 29.5),
      ];
    },

    // 12) Battered coastal masonry lighthouse with corbeled gallery, Fresnel lantern & rays
    lighthouse(p) {
      const rays =
        "M-6,-41.5L-22,-46.5M-6,-40L-24,-40M-6,-38.5L-21,-34" +
        "M6,-41.5L22,-46.5M6,-40L24,-40M6,-38.5L21,-34";
      const courses = hLines(-6.5, 6.5, [-8, -14, -20, -26, -31]);
      return [
        // Engraved radiating Fresnel beacon beams
        P(rays, { fill: "none", stroke: p.brass, width: 0.68, op: p.dark ? 0.75 : 0.62, dash: [3.2, 2.2], cap: "round" }),
        // Rocky plinth base & battered masonry tower
        P("M-12,0L-9.5,-5H9.5L12,0Z", { fill: p.shade, stroke: p.pen, width: 0.85, join: "round" }),
        P("M-9.2,-5L-5.4,-35.5H5.4L9.2,-5Z", { fill: p.wall, stroke: p.pen, width: 0.95, join: "round" }),
        // Right-side cylindrical shadow shading
        P("M2,-35.5H5.4L9.2,-5H4.2Z", { fill: p.shade, fillOp: 0.52, stroke: "none" }),
        P(courses, { fill: "none", stroke: p.pen, width: 0.38, op: 0.48 }),
        // Keeper's arched door & vertical slit windows
        P(archD(0, -5, 4.2, 7.2), { fill: p.deep, stroke: p.pen, width: 0.55 }),
        R(-1.1, -20.5, 2.2, 4.2, { fill: p.deep, stroke: p.pen, width: 0.42 }),
        R(-1.0, -29.5, 2.0, 3.8, { fill: p.deep, stroke: p.pen, width: 0.42 }),
        // Corbeled gallery balcony & iron railing
        P("M-7.8,-37.5H7.8L5.6,-35.2H-5.6Z", { fill: p.wallMid, stroke: p.pen, width: 0.78, join: "round" }),
        L(-7.8, -39.5, 7.8, -39.5, { stroke: p.pen, width: 0.52 }),
        P(vLines([-7.4, -4.8, -2.4, 0, 2.4, 4.8, 7.4], -39.5, -37.5), { fill: "none", stroke: p.pen, width: 0.4 }),
        // Faceted glazed lantern room & Fresnel glow
        R(-4.2, -44.2, 8.4, 6.7, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.72 }),
        C(0, -40.6, 2.0, { fill: p.brass, stroke: p.pen, width: 0.4 }),
        P(vLines([-2, 2], -44.2, -37.5), { fill: "none", stroke: p.pen, width: 0.42 }),
        // Copper cupola dome & lightning rod
        P(domeD(0, -44.2, 4.8, 4.4), { fill: p.roof, stroke: p.pen, width: 0.78 }),
        L(0, -48.6, 0, -52.5, { stroke: p.pen, width: 0.7 }),
        ...plinthLine(p, 12.5),
      ];
    },

    // 13) Crenellated stone bastion keep with machicolations, bartizan & pennon
    watchtower(p) {
      const crenels =
        "M-12.5,-32.5V-37H-9.2V-34.8H-6.2V-37H-2.8V-34.8H0.5V-37H3.8V-34.8H7.2V-37H10.5V-34.8H12.5V-32.5Z";
      return [
        // Bartizan corner turret + conical cap + pennant
        R(7.2, -41.5, 6.6, 10, { fill: p.wallMid, stroke: p.pen, width: 0.72 }),
        P("M6.4,-41.5L10.5,-48.8L14.6,-41.5Z", { fill: p.roof, stroke: p.pen, width: 0.75, join: "round" }),
        L(10.5, -48.8, 10.5, -53.2, { stroke: p.pen, width: 0.65 }),
        P("M10.5,-53L18,-51.4L10.5,-49.8Z", { fill: p.accent, stroke: p.pen, width: 0.4 }),
        // Battered talus base & ashlar bastion shaft
        P("M-14,0L-11,-9H11L14,0Z", { fill: p.shade, stroke: p.pen, width: 0.88, join: "round" }),
        R(-11, -32.5, 22, 23.5, { fill: p.wall, stroke: p.pen, width: 0.92 }),
        R(5.5, -32.5, 5.5, 23.5, { fill: p.shade, fillOp: 0.45, stroke: "none" }),
        // Corbeled machicolation collar & crenellated parapet
        P("M-12.5,-32.5H12.5L11,-30.2H-11Z", { fill: p.wallMid, stroke: p.pen, width: 0.72 }),
        P(vLines([-9, -6, -3, 0, 3, 6, 9], -32.5, -30.2), { fill: "none", stroke: p.pen, width: 0.45 }),
        P(crenels, { fill: p.wallMid, stroke: p.pen, width: 0.82, join: "miter" }),
        // Recessed portcullis gatehouse arch with iron grille
        P(archD(-1, 0, 7.6, 11.4), { fill: p.deep, stroke: p.pen, width: 0.68 }),
        P("M-3,-9V0M-1,-10.5V0M1,-9V0M-4.6,-6H2.6M-4.6,-3H2.6", { fill: "none", stroke: p.metal, width: 0.4, op: 0.72 }),
        // Arrow-slit embrasures & ashlar course marks
        P("M-6,-24.5V-19.5M-7,-22H-5M1,-24.5V-19.5M0,-22H2M-6,-15.5V-12.5M4,-15.5V-12.5", {
          fill: "none",
          stroke: p.pen,
          width: 0.85,
          cap: "round",
        }),
        P(hLines(-11, 11, [-17, -27]), { fill: "none", stroke: p.pen, width: 0.36, op: 0.42 }),
        ...plinthLine(p, 14.5),
      ];
    },

    // 14) Victorian trussed lattice harbor/sky-dock crane with cable, hook & cargo
    crane(p) {
      const mastLattice =
        "M-12,-10L-6,-16L-12,-22L-6,-28L-12,-34M-6,-10L-12,-16L-6,-22L-12,-28L-6,-34";
      const jibLattice =
        "M-6,-24L1,-29L4,-26L11,-33L14,-30L20,-36";
      return [
        // Bolted timber-and-iron pier base & winch house
        R(-18, -3.4, 24, 3.4, { fill: p.shade, stroke: p.pen, width: 0.82 }),
        R(-16.5, -13.5, 13.5, 10.1, { fill: p.wallMid, stroke: p.pen, width: 0.85 }),
        P("M-17.5,-13.5L-9.8,-17.5L-2,-13.5Z", { fill: p.roof, stroke: p.pen, width: 0.72, join: "round" }),
        C(-10.5, -8.2, 2.8, { fill: p.brass, stroke: p.pen, width: 0.55 }),
        // Tall vertical trussed slewing mast
        R(-12, -35.5, 6, 22, { fill: "none", stroke: p.pen, width: 0.85 }),
        P(mastLattice, { fill: "none", stroke: p.pen, width: 0.45, op: 0.75 }),
        // Counterweight boom extending left
        P("M-12,-33L-22,-27L-12,-24", { fill: "none", stroke: p.pen, width: 0.78 }),
        R(-23.5, -27, 4.4, 4.8, { fill: p.metal, stroke: p.pen, width: 0.65 }),
        // Inclined cross-braced lattice jib boom extending right
        P("M-6,-24L22,-39L20,-35L-6,-19.5Z", { fill: "none", stroke: p.pen, width: 0.88, join: "round" }),
        P(jibLattice, { fill: "none", stroke: p.pen, width: 0.45, op: 0.76 }),
        // Top tension tie-rod & pulley sheaves
        L(-9, -35.5, 21.5, -38.5, { stroke: p.trim, width: 0.82 }),
        C(21.5, -37.2, 1.8, { fill: p.brass, stroke: p.pen, width: 0.5 }),
        // Hanging hoist cable, pulley block hook & suspended cargo crate
        L(21.5, -35.4, 21.5, -15.5, { stroke: p.pen, width: 0.65 }),
        P("M20.2,-15.5H22.8L21.5,-12.6Z", { fill: p.brass, stroke: p.pen, width: 0.5 }),
        P("M21.5,-12.6L16.8,-9.2M21.5,-12.6L26.2,-9.2", { fill: "none", stroke: p.pen, width: 0.48 }),
        R(16.2, -9.2, 10.6, 7.6, { fill: p.wall, stroke: p.pen, width: 0.72 }),
        P("M16.2,-9.2L26.8,-1.6M26.8,-9.2L16.2,-1.6", { fill: "none", stroke: p.trim, width: 0.42, op: 0.68 }),
        ...plinthLine(p, 19),
      ];
    },

    // 15) Cantilevered sky-mooring pier, truss brackets, customs shed & docking mast
    dock(p) {
      const truss =
        "M-28,0L-20,-10L-12,0L-4,-10L4,0L12,-10L20,0L28,-10" +
        "M-28,-10L-18,0M-12,-10L-2,0M4,-10L14,0M18,-10L28,0";
      const railPosts = vLines([-26, -21, -16, -11, -6, 12, 17, 22, 27], -14, -10.5);
      return [
        // Heavy steel under-deck cantilever truss brackets
        P("M-30,-10.5H30L22,0H-22Z", { fill: "none", stroke: p.pen, width: 0.9, join: "round" }),
        P(truss, { fill: "none", stroke: p.pen, width: 0.48, op: 0.72 }),
        // Planked pier apron deck & safety balustrade
        R(-31, -11.5, 62, 2.2, { fill: p.metal, stroke: p.pen, width: 0.85 }),
        L(-28, -14, 29, -14, { stroke: p.pen, width: 0.55 }),
        P(railPosts, { fill: "none", stroke: p.pen, width: 0.42 }),
        // Customs shed kiosk on left deck
        R(-25, -22.5, 16, 11, { fill: p.wallMid, stroke: p.pen, width: 0.8 }),
        P("M-26.2,-22.5L-17,-27.2L-7.8,-22.5Z", { fill: p.roof, stroke: p.pen, width: 0.78, join: "round" }),
        P(archD(-17, -11.5, 4.4, 6.8), { fill: p.deep, stroke: p.pen, width: 0.5 }),
        // Tall braced lattice airship mooring mast (right)
        P("M16,-11.5L18.8,-37H21.2L24,-11.5Z", { fill: "none", stroke: p.pen, width: 0.85 }),
        P("M17,-16L23,-20L17.5,-24L22.5,-28L18.2,-32L21.8,-35", { fill: "none", stroke: p.pen, width: 0.45, op: 0.78 }),
        // Guy cables & conical brass mooring cone + windsock
        P("M19,-34L4,-11.5M21,-34L30,-11.5", { fill: "none", stroke: p.trim, width: 0.45, dash: [2, 1.5], op: 0.72 }),
        P("M17,-37H23L20,-41.5Z", { fill: p.brass, stroke: p.pen, width: 0.65, join: "round" }),
        P("M20,-40L30,-38.5L28,-36L20,-37.5Z", { fill: p.accent, stroke: p.pen, width: 0.45 }),
        ...plinthLine(p, 23),
      ];
    },

    // 16) Multi-bay classical masonry aqueduct with voussoirs, keystones & parapet
    aqueduct(p) {
      const bays = [-25.6, -12.8, 0, 12.8, 25.6];
      const arches = bays.map((x) => archD(x, 0, 8.8, 19.5)).join("");
      const keystones = bays.map((x) => `M${r(x - 1.2)},-20.5H${r(x + 1.2)}L${r(x + 0.8)},-18.2H${r(x - 0.8)}Z`).join("");
      const medallions = [-19.2, -6.4, 6.4, 19.2].map((x) => C(x, -18.5, 1.35, { fill: p.wallMid, stroke: p.pen, width: 0.45 }));
      const imposts = [-31.8, -19.2, -6.4, 6.4, 19.2, 31.8]
        .map((x) => `M${r(x - 2.3)},-14.5H${r(x + 2.3)}M${r(x - 2.4)},-2H${r(x + 2.4)}`)
        .join("");
      const innerShade = bays
        .map((x) => `M${r(x - 4.3)},0V-14.5C${r(x - 4.3)},-18.6 ${r(x - 1.5)},-19.6 ${r(x + 0.4)},-19.4C${r(x - 1.6)},-18.2 ${r(x - 2.2)},-15.8 ${r(x - 2.2)},-13.5V0Z`)
        .join("");
      return [
        // Main arcade masonry wall
        R(-33, -24.5, 66, 24.5, { fill: p.wall, stroke: p.pen, width: 0.92 }),
        // Open vaulted semicircular arches with recessed soffit shadow on left reveal
        P(arches, { fill: p.paper, fillOp: p.dark ? 0.88 : 0.92, stroke: p.pen, width: 0.7 }),
        P(innerShade, { fill: p.shade, fillOp: p.dark ? 0.58 : 0.72, stroke: "none" }),
        // Impost moldings & projecting voussoir keystones
        P(imposts, { fill: "none", stroke: p.pen, width: 0.68 }),
        P(keystones, { fill: p.wallMid, stroke: p.pen, width: 0.48 }),
        ...medallions,
        // Heavy dentil cornice & top water-channel parapet
        R(-34.2, -26.8, 68.4, 2.5, { fill: p.wallMid, stroke: p.pen, width: 0.8 }),
        L(-34, -24.6, 34, -24.6, { stroke: p.pen, width: 0.45, dash: [1.5, 1.5] }),
        R(-33, -29.2, 66, 2.4, { fill: p.shade, stroke: p.pen, width: 0.7 }),
        L(-32.5, -28.2, 32.5, -28.2, { stroke: p.water, width: 0.9, op: 0.72 }),
        ...plinthLine(p, 34),
      ];
    },

    // 17) Engraved arched iron-truss / suspension viaduct bridge with masonry towers
    bridge(p) {
      // Exact parabolic under-arch y(x) = -9.4 * (1 - (x/24)^2) so every spandrel strut lands flush on the arch
      const spandrels = [-20, -16, -12, -8, -4, 0, 4, 8, 12, 16, 20]
        .map((x) => {
          const ay = -9.4 * (1 - (x / 24) * (x / 24));
          return `M${r(x)},-10V${r(ay)}`;
        })
        .join("");
      return [
        // Sweeping catenary suspension cables & parabolic under-arch
        P("M-36,-11.5L-26,-27.5C-14,-13.5 14,-13.5 26,-27.5L36,-11.5", {
          fill: "none",
          stroke: p.trim,
          width: 1.05,
          join: "round",
        }),
        P("M-24,0Q0,-18.8 24,0", { fill: "none", stroke: p.pen, width: 1.25 }),
        P("M-21,0Q0,-15.2 21,0", { fill: "none", stroke: p.pen, width: 0.62 }),
        // Vertical suspender rods & flush spandrel struts
        P(
          "M-20,-21.2V-11.5M-14,-17.8V-11.5M-8,-15.8V-11.5M-2,-15V-11.5M2,-15V-11.5M8,-15.8V-11.5M14,-17.8V-11.5M20,-21.2V-11.5",
          { fill: "none", stroke: p.pen, width: 0.42, op: 0.72 },
        ),
        P(spandrels, { fill: "none", stroke: p.pen, width: 0.48, op: 0.7 }),
        // Roadway deck girder & iron parapet
        R(-36, -12.4, 72, 2.4, { fill: p.metal, stroke: p.pen, width: 0.85 }),
        L(-36, -14.2, 36, -14.2, { stroke: p.pen, width: 0.48, op: 0.78 }),
        // Twin Gothic/masonry abutment towers
        R(-29.2, -28, 6.4, 28, { fill: p.wall, stroke: p.pen, width: 0.9 }),
        P("M-29.8,-28L-26,-33L-22.2,-28Z", { fill: p.roof, stroke: p.pen, width: 0.72, join: "round" }),
        P(archD(-26, -12.4, 3.6, 8.6), { fill: p.deep, stroke: p.pen, width: 0.5 }),
        R(22.8, -28, 6.4, 28, { fill: p.wall, stroke: p.pen, width: 0.9 }),
        P("M22.2,-28L26,-33L29.8,-28Z", { fill: p.roof, stroke: p.pen, width: 0.72, join: "round" }),
        P(archD(26, -12.4, 3.6, 8.6), { fill: p.deep, stroke: p.pen, width: 0.5 }),
        ...plinthLine(p, 35),
      ];
    },

    // 18) Intricate Piranesian/Sphinx horological clockwork engine
    clockwork(p) {
      const spokes = (cx, cy, rad, n) => {
        let d = "";
        for (let i = 0; i < n; i++) {
          const a = (i * Math.PI * 2) / n;
          d += `M${r(cx)},${r(cy)}L${r(cx + Math.cos(a) * rad)},${r(cy + Math.sin(a) * rad)}`;
        }
        return d;
      };
      return [
        // Heavy riveted iron bedplate frame & A-frame stanchions
        R(-23, -3.5, 46, 3.5, { fill: p.metal, stroke: p.pen, width: 0.88 }),
        P("M-18,-3.5L-11,-32H-8L-14,-3.5ZM14,-3.5L18,-25H21L18,-3.5Z", { fill: p.shade, stroke: p.pen, width: 0.72 }),
        // Curved brass steam conduit pipes
        P("M-21,-3.5V-28C-21,-34 -14,-36 -8,-34", { fill: "none", stroke: p.pen, width: 2.1, cap: "round" }),
        P("M-21,-3.5V-28C-21,-34 -14,-36 -8,-34", { fill: "none", stroke: p.brass, width: 1.0, cap: "round" }),
        // Large primary brass toothed gearwheel (left-center)
        P(gearD(-6, -18, 12.2, 10.2, 16), { fill: p.brass, stroke: p.pen, width: 0.78, join: "round" }),
        C(-6, -18, 8.2, { fill: p.wall, stroke: p.pen, width: 0.6 }),
        P(spokes(-6, -18, 8.2, 6), { fill: "none", stroke: p.pen, width: 0.85 }),
        C(-6, -18, 2.4, { fill: p.metal, stroke: p.pen, width: 0.55 }),
        // Interlocking secondary toothed pinion (upper-right)
        P(gearD(10.2, -25.5, 7.6, 6.1, 12), { fill: p.metal, stroke: p.pen, width: 0.72, join: "round" }),
        C(10.2, -25.5, 4.4, { fill: p.wall, stroke: p.pen, width: 0.5 }),
        P(spokes(10.2, -25.5, 4.4, 4), { fill: "none", stroke: p.pen, width: 0.65 }),
        C(10.2, -25.5, 1.4, { fill: p.brass, stroke: p.pen, width: 0.45 }),
        // Lower escapement wheel & connecting piston cylinder
        P(gearD(9.2, -10.5, 5.4, 4.2, 10), { fill: p.brass, stroke: p.pen, width: 0.65 }),
        C(9.2, -10.5, 1.8, { fill: p.deep, stroke: p.pen, width: 0.45 }),
        // Vertical brass piston cylinder & rod
        R(16.2, -18.5, 6.2, 15, { fill: p.metal, stroke: p.pen, width: 0.8 }),
        L(19.3, -18.5, 19.3, -29.5, { stroke: p.brass, width: 1.1 }),
        L(19.3, -29.5, 10.2, -25.5, { stroke: p.pen, width: 0.85, cap: "round" }),
        // Pressure gauge dial
        C(-16, -24, 3.2, { fill: p.paper, stroke: p.pen, width: 0.65 }),
        L(-16, -24, -14.2, -25.8, { stroke: p.accent, width: 0.65, cap: "round" }),
        ...plinthLine(p, 23.5),
      ];
    },

    // 18b) Offshore Deep-Sea Platform / Hydrothermal Geothermal Rig Array (grounded at y=0)
    rig(p) {
      const jacket =
        "M-22,0L-19,-18M-6,0L-6,-18M6,0L6,-18M22,0L19,-18" +
        "M-21.5,-3L-6,-15M-19.5,-15L-6,-3M-6,-3L6,-15M-6,-15L6,-3M6,-3L19.5,-15M6,-15L21.5,-3";
      const derrick =
        "M-7,-29L-3.2,-52H3.2L7,-29M-6.4,-33L5.6,-37M6.4,-33L-5.6,-37M-5.4,-38L4.6,-43M5.4,-38L-4.6,-43M-4.3,-44L3.7,-49M4.3,-44L-3.7,-49";
      const wins =
        "M-21,-25.5H-18.2V-23.2H-21ZM-16.8,-25.5H-14V-23.2H-16.8ZM-12.6,-25.5H-9.8V-23.2H-12.6Z";
      return [
        // Heavy cross-braced steel jacket legs & seabed caissons
        P(jacket, { fill: "none", stroke: p.pen, width: 0.85, cap: "round" }),
        R(-24.5, -3, 5, 3, { fill: p.shade, stroke: p.pen, width: 0.72 }),
        R(-8.5, -3, 5, 3, { fill: p.shade, stroke: p.pen, width: 0.72 }),
        R(3.5, -3, 5, 3, { fill: p.shade, stroke: p.pen, width: 0.72 }),
        R(19.5, -3, 5, 3, { fill: p.shade, stroke: p.pen, width: 0.72 }),
        // Main grated working deck & cantilever helipad (right)
        R(-26, -20.5, 52, 2.8, { fill: p.metal, stroke: p.pen, width: 0.9 }),
        P("M26,-19.8H35L31,-16H26", { fill: "none", stroke: p.pen, width: 0.78, join: "round" }),
        L(26.5, -21.2, 35.5, -21.2, { stroke: p.brass, width: 1.0 }),
        // Armored habitat / control module (left) & turbine generator housing (right)
        R(-23, -29, 15.5, 8.5, { fill: p.wall, stroke: p.pen, width: 0.88 }),
        P(wins, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.42 }),
        R(8.5, -27.5, 14.5, 7, { fill: p.wallMid, stroke: p.pen, width: 0.85 }),
        P(vLines([11.5, 14.5, 17.5, 20.5], -27.5, -20.5), { fill: "none", stroke: p.pen, width: 0.42, op: 0.65 }),
        // Central lattice geothermal/drilling derrick + crown block + vertical riser pipe
        L(0, 0, 0, -51, { stroke: p.brass, width: 1.25 }),
        P(derrick, { fill: "none", stroke: p.pen, width: 0.75, join: "round" }),
        R(-4.2, -53.8, 8.4, 2.2, { fill: p.brass, stroke: p.pen, width: 0.6 }),
        L(0, -53.8, 0, -57, { stroke: p.pen, width: 0.65 }),
        // Side deck crane jib (left)
        P("M-23,-29L-32,-38L-30,-35L-22,-27", { fill: "none", stroke: p.pen, width: 0.7, join: "round" }),
        L(-32, -38, -32, -26, { stroke: p.trim, width: 0.55 }),
        ...plinthLine(p, 26),
      ];
    },

    // 18c) Abyssal Acoustic / Telemetry Benthic Sensor Beacon (grounded at y=0)
    sensor(p) {
      const pings =
        "M-5.5,-35.5Q0,-39.5 5.5,-35.5M-9,-38.8Q0,-44.5 9,-38.8M-12.5,-42Q0,-49.5 12.5,-42";
      return [
        // Radiating acoustic sonar / telemetry ping waves
        P(pings, { fill: "none", stroke: p.brass, width: 0.72, op: p.dark ? 0.78 : 0.66, cap: "round" }),
        // Weighted benthic lander tripod legs & anchor pads
        P("M-12,0L-4.5,-13.5M12,0L4.5,-13.5M0,0V-13.5M-9,-5H9", { fill: "none", stroke: p.pen, width: 0.9, cap: "round" }),
        R(-14, -2.2, 4.2, 2.2, { fill: p.shade, stroke: p.pen, width: 0.65 }),
        R(9.8, -2.2, 4.2, 2.2, { fill: p.shade, stroke: p.pen, width: 0.65 }),
        R(-2.2, -2.2, 4.4, 2.2, { fill: p.shade, stroke: p.pen, width: 0.65 }),
        // Bolted titanium pressure-sphere electronics housing
        C(0, -18.5, 6.4, { fill: p.metal, stroke: p.pen, width: 0.92 }),
        L(-6.8, -18.5, 6.8, -18.5, { stroke: p.brass, width: 1.15 }),
        C(0, -18.5, 2.2, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.52 }),
        // Syntactic foam buoyancy collar & hydrophone transducer mast
        L(0, -24.9, 0, -34.5, { stroke: p.pen, width: 0.95, cap: "round" }),
        R(-4.2, -28.8, 8.4, 3.2, { fill: p.accent, stroke: p.pen, width: 0.62 }),
        L(-5.5, -31.8, 5.5, -31.8, { stroke: p.pen, width: 0.72 }),
        C(-5.5, -31.8, 1.1, { fill: p.brass, stroke: p.pen, width: 0.4 }),
        C(5.5, -31.8, 1.1, { fill: p.brass, stroke: p.pen, width: 0.4 }),
        C(0, -35.2, 1.6, { fill: p.brass, stroke: p.pen, width: 0.55 }),
        ...plinthLine(p, 14.5),
      ];
    },

    // 19) Victorian Crystal Palace glass-and-iron arboretum dome with interior foliage
    conservatory(p) {
      const mullions = vLines([-25, -21, -17, -13, 13, 17, 21, 25], -16, -4.5);
      const palms =
        "M-6,-4.5Q-8,-14 -14,-18M-6,-4.5Q-5,-15 -8,-23M-6,-4.5Q-2,-14 2,-21" +
        "M6,-4.5Q8,-14 14,-18M6,-4.5Q5,-15 8,-23M6,-4.5Q2,-14 -1,-20";
      return [
        // Flanking glazed wings
        R(-29, -16, 58, 11.5, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.8 }),
        P("M-29,-16C-29,-21 -14,-21 -11,-16Z", { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.72 }),
        P("M11,-16C14,-21 29,-21 29,-16Z", { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.72 }),
        // Central lofty iron-ribbed glass transept dome
        P(domeD(0, -18, 13.5, 15.8), { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.92 }),
        R(-13.5, -18, 27, 13.5, { fill: p.glass, fillOp: p.glassOp, stroke: p.pen, width: 0.8 }),
        // Interior botanical palm & foliage silhouettes behind glazing
        P("M-25,-4.5Q-21,-13 -15,-9Q-11,-15 -6,-11Q0,-19 6,-11Q11,-15 16,-9Q22,-13 25,-4.5Z", {
          fill: p.foliage,
          fillOp: p.dark ? 0.55 : 0.72,
          stroke: "none",
        }),
        P(palms, { fill: "none", stroke: p.foliageShade, width: 0.72, op: 0.8, cap: "round" }),
        // Iron rib lattice over dome & wings
        P(
          "M-9,-18C-8,-25 -4.5,-31.5 0,-33.8M-4,-18C-3.5,-25.5 -1.8,-32 0,-33.8M0,-18V-33.8" +
            "M4,-18C3.5,-25.5 1.8,-32 0,-33.8M9,-18C8,-25 4.5,-31.5 0,-33.8" +
            "M-12.5,-22.5H12.5M-10.2,-27.5H10.2",
          { fill: "none", stroke: p.pen, width: 0.45, op: 0.68 },
        ),
        P(mullions, { fill: "none", stroke: p.pen, width: 0.42, op: 0.62 }),
        P(archD(0, -4.5, 7.6, 11.8), { fill: "none", stroke: p.pen, width: 0.75 }),
        L(0, -33.8, 0, -37.2, { stroke: p.brass, width: 0.8 }),
        // Low rusticated masonry dwarf wall
        R(-30, -4.5, 60, 4.5, { fill: p.wallMid, stroke: p.pen, width: 0.85 }),
        ...plinthLine(p, 30.5),
      ];
    },

    // 20) Classical Piranesian monument plinth with draped robed statue & staff
    statue(p) {
      const figure =
        "M-4.6,-18L-3.8,-26.5L-5.2,-33.5L-2.5,-36.2H2.8L5.2,-33L4.2,-26.5L4.8,-18Z";
      const drapery =
        "M-3.5,-34.2Q0,-30.5 3.6,-33M-3.2,-30.5Q0.5,-26.5 3.4,-28M-3.4,-25.5Q0,-22 3.8,-23.5M-2,-18L-1.2,-27M1.5,-18L2.2,-26.5";
      return [
        // Stepped classical marble plinth & inscribed pedestal
        R(-11, -2.8, 22, 2.8, { fill: p.shade, stroke: p.pen, width: 0.85 }),
        R(-8.8, -5.2, 17.6, 2.4, { fill: p.wallMid, stroke: p.pen, width: 0.75 }),
        R(-6.8, -16, 13.6, 10.8, { fill: p.wall, stroke: p.pen, width: 0.88 }),
        R(2.8, -16, 4, 10.8, { fill: p.shade, fillOp: 0.48, stroke: "none" }),
        // Recessed inscription tablet
        R(-4.6, -14, 9.2, 6.8, { fill: p.wallMid, stroke: p.pen, width: 0.45 }),
        P(hLines(-3.2, 3.2, [-12.2, -10.6, -9]), { fill: "none", stroke: p.pen, width: 0.36, op: 0.52 }),
        // Molded cornice cap
        R(-8.2, -18, 16.4, 2, { fill: p.wallMid, stroke: p.pen, width: 0.78 }),
        // Raised classical spear / staff in right hand
        L(6.2, -18, 7.6, -42.5, { stroke: p.brass, width: 0.85, cap: "round" }),
        // Draped contrapposto classical figure
        P(figure, { fill: p.wall, stroke: p.pen, width: 0.85, join: "round" }),
        P("M1,-36H2.8L5.2,-33L4.2,-26.5L4.8,-18H1.2Z", { fill: p.shade, fillOp: 0.48, stroke: "none" }),
        // Extended arm holding staff + folded left arm
        P("M3.8,-33.2L6.8,-31.8L5.6,-30.2L3.4,-31.4Z", { fill: p.wall, stroke: p.pen, width: 0.58 }),
        P(drapery, { fill: "none", stroke: p.pen, width: 0.45, op: 0.68 }),
        // Sculpted head + laurel crest
        C(0, -39.2, 2.6, { fill: p.wall, stroke: p.pen, width: 0.78 }),
        P("M-2.2,-41.4Q0,-43.2 2.2,-41.4", { fill: "none", stroke: p.brass, width: 0.65 }),
        ...plinthLine(p, 11.5),
      ];
    },

    // 21) Brass-domed celestial observatory with open shutter slit & telescope tube
    observatory(p) {
      const drumWins = [-12, -5.5, 5.5, 12].map((x) => archD(x, -9, 3.2, 5.8)).join("");
      return [
        // Protruding brass refractor telescope tube aimed skyward
        P("M3,-32L18,-45.5L20.5,-42.5L6,-29Z", { fill: p.brass, stroke: p.pen, width: 0.78, join: "round" }),
        L(17.5, -45, 20, -42, { stroke: p.pen, width: 0.85 }),
        // Battered stone observatory drum
        P("M-21,0L-18.5,-19H18.5L21,0Z", { fill: p.wall, stroke: p.pen, width: 0.92, join: "round" }),
        P("M8,-19H18.5L21,0H10Z", { fill: p.shade, fillOp: 0.48, stroke: "none" }),
        P(archD(0, 0, 5.2, 8.8), { fill: p.deep, stroke: p.pen, width: 0.6 }),
        P(drumWins, { fill: p.deep, stroke: p.pen, width: 0.45 }),
        // Observation terrace balcony & iron rail
        R(-20.5, -21.2, 41, 2.2, { fill: p.wallMid, stroke: p.pen, width: 0.8 }),
        L(-20, -23.4, 20, -23.4, { stroke: p.pen, width: 0.52 }),
        P(vLines([-19, -14, -9, -4, 4, 9, 14, 19], -23.4, -21.2), { fill: "none", stroke: p.pen, width: 0.4 }),
        // Revolving ribbed brass/copper observatory dome
        P(domeD(0, -21.2, 16.5, 16.8), { fill: p.metal, stroke: p.pen, width: 0.92 }),
        // Open vertical shutter slit showing dark dome interior
        P("M-2.2,-21.2L0.5,-37.8C3.6,-37.4 6.2,-35.6 7.4,-33.5L3.6,-21.2Z", { fill: p.deep, stroke: p.pen, width: 0.65 }),
        P("M-11,-21.2C-10,-28.5 -5.8,-35.5 0,-38M-5.5,-21.2C-4.8,-29 -2.4,-36 0,-38M11,-21.2C10,-28.5 6.8,-34.5 3.5,-36.8", {
          fill: "none",
          stroke: p.brass,
          width: 0.52,
          op: 0.78,
        }),
        // Armillary astronomical finial rings
        C(-1, -41.2, 2.8, { fill: "none", stroke: p.brass, width: 0.65 }),
        E(-1, -41.2, 2.8, 1.1, { fill: "none", stroke: p.pen, width: 0.45 }),
        ...plinthLine(p, 21.5),
      ];
    },

    // 22) Engraved architectural Italian cypresses, stone pines & terraced garden balustrade
    grove(p) {
      const cypress = (cx, h, w) => [
        L(cx, -5.5, cx, -h * 0.45, { stroke: p.trim, width: 1.25 }),
        P(
          `M${r(cx)},${r(-h)}C${r(cx - w)},${r(-h * 0.72)} ${r(cx - w * 1.15)},${r(-h * 0.34)} ${r(cx - w * 0.55)},-5.5` +
            `H${r(cx + w * 0.55)}C${r(cx + w * 1.15)},${r(-h * 0.34)} ${r(cx + w)},${r(-h * 0.72)} ${r(cx)},${r(-h)}Z`,
          { fill: p.foliage, stroke: p.pen, width: 0.72, join: "round" },
        ),
        P(`M${r(cx + w * 0.1)},${r(-h * 0.92)}C${r(cx + w * 0.8)},${r(-h * 0.62)} ${r(cx + w * 0.9)},${r(-h * 0.32)} ${r(cx + w * 0.45)},-5.5H${r(cx)}Z`, {
          fill: p.foliageShade,
          fillOp: 0.55,
          stroke: "none",
        }),
        P(`M${r(cx)},${r(-h * 0.85)}V-6.5M${r(cx - w * 0.45)},${r(-h * 0.42)}L${r(cx + w * 0.2)},${r(-h * 0.52)}`, {
          fill: "none",
          stroke: p.pen,
          width: 0.38,
          op: 0.58,
        }),
      ];
      return [
        // Umbrella-crowned Mediterranean stone pine (center-left)
        P("M-8,-5.5C-8.5,-13 -7.2,-19 -6,-23M-6.8,-17L-13,-21M-6.5,-18L0,-22", {
          fill: "none",
          stroke: p.trim,
          width: 1.35,
          cap: "round",
        }),
        P("M-18,-20.5C-20,-26 -13,-30 -6,-29C1,-31 9,-27 8,-21.5C2,-19.5 -12,-19 -18,-20.5Z", {
          fill: p.foliage,
          stroke: p.pen,
          width: 0.8,
          join: "round",
        }),
        P("M-15,-22Q-7,-24 4,-22M-12,-25Q-5,-27 3,-25", { fill: "none", stroke: p.pen, width: 0.42, op: 0.52 }),
        // Tall sculpted cypresses flanking garden terrace
        ...cypress(-22, 31, 4.2),
        ...cypress(12, 33, 4.5),
        ...cypress(21.5, 26.5, 3.8),
        // Sculpted ornamental shrubbery mounds
        P("M-15,-5.5C-16,-11 -9,-13 -5,-9.5C-1,-13.5 7,-12 9,-5.5Z", {
          fill: p.foliageShade,
          stroke: p.pen,
          width: 0.65,
          join: "round",
        }),
        // Classical terraced stone garden balustrade & central urn pedestal
        R(-28, -5.5, 56, 5.5, { fill: p.wall, stroke: p.pen, width: 0.85 }),
        P(vLines([-24, -20, -16, -12, -8, 8, 12, 16, 20, 24], -5.5, 0), { fill: "none", stroke: p.pen, width: 0.45 }),
        R(-4.2, -7.2, 8.4, 7.2, { fill: p.wallMid, stroke: p.pen, width: 0.72 }),
        P("M-2.2,-7.2L-3,-11H3L2.2,-7.2ZM-3.6,-11H3.6", { fill: p.wall, stroke: p.pen, width: 0.58 }),
        ...plinthLine(p, 28.5),
      ];
    },

    // 23) Covered Babel market bazaar with striped awnings, arched stalls & lanterns
    bazaar(p) {
      const stripes =
        "M-25,-12L-23,-17.5H-19.5L-21,-12ZM-17,-12L-15.5,-17.5H-12L-13,-12Z" +
        "M13,-12L12,-17.5H15.5L17,-12ZM21,-12L19.5,-17.5H23L25,-12Z";
      return [
        // Central pitched lantern canopy & fluttering pennants
        P("M-10,-15.5L0,-24.5L10,-15.5Z", { fill: p.roof, stroke: p.pen, width: 0.88, join: "round" }),
        L(0, -24.5, 0, -28.5, { stroke: p.pen, width: 0.65 }),
        P("M0,-28.2L7,-26.8L0,-25.4Z", { fill: p.accent, stroke: p.pen, width: 0.38 }),
        // Three recessed market stall interiors
        R(-25, -13, 50, 13, { fill: p.shade, stroke: p.pen, width: 0.78 }),
        P(archD(-17.5, 0, 11.5, 11.2) + archD(0, 0, 13.2, 13.8) + archD(17.5, 0, 11.5, 11.2), {
          fill: p.deep,
          stroke: p.pen,
          width: 0.6,
        }),
        // Stacked crates, amphorae & market counters
        R(-22, -4.2, 9, 4.2, { fill: p.wallMid, stroke: p.pen, width: 0.55 }),
        R(-5.2, -4.6, 10.4, 4.6, { fill: p.wallMid, stroke: p.pen, width: 0.55 }),
        R(13, -4.2, 9, 4.2, { fill: p.wallMid, stroke: p.pen, width: 0.55 }),
        // Striped scalloped canvas awnings
        P("M-27.5,-12L-24.5,-17.5H-9.5L-8.5,-12Z", { fill: p.wall, stroke: p.pen, width: 0.78, join: "round" }),
        P("M8.5,-12L9.5,-17.5H24.5L27.5,-12Z", { fill: p.wall, stroke: p.pen, width: 0.78, join: "round" }),
        P(stripes, { fill: p.accent, fillOp: 0.75, stroke: "none" }),
        P("M-27.5,-12Q-23.5,-9.8 -19.5,-12Q-15.5,-9.8 -11.5,-12Q-9.5,-10.6 -8.5,-12M8.5,-12Q12,-9.8 15.5,-12Q19.5,-9.8 23.5,-12Q25.5,-10.6 27.5,-12", {
          fill: "none",
          stroke: p.pen,
          width: 0.65,
        }),
        // Hanging glowing market lanterns
        C(-17.5, -9.2, 1.35, { fill: p.brass, stroke: p.pen, width: 0.4 }),
        C(0, -11.2, 1.55, { fill: p.brass, stroke: p.pen, width: 0.42 }),
        C(17.5, -9.2, 1.35, { fill: p.brass, stroke: p.pen, width: 0.4 }),
        ...plinthLine(p, 27.5),
      ];
    },

    // 24) Romantic Piranesian classical ruin with fluted columns, broken arch & fallen drums
    ruin(p) {
      return [
        // Cracked stepped stylobate base
        P("M-26,0L-24.5,-3.6H23L25.5,0Z", { fill: p.shade, stroke: p.pen, width: 0.85, join: "round" }),
        // Fractured semicircular masonry arch on right
        P("M2,-3.6V-21.5L9,-23.5L15,-19.5L19.5,-22V-3.6H14.5V-12.5C14.5,-16.5 7,-16.5 7,-12.5V-3.6Z", {
          fill: p.wallMid,
          stroke: p.pen,
          width: 0.85,
          join: "round",
        }),
        P("M7,-12.5C7,-16.5 14.5,-16.5 14.5,-12.5V-3.6H7Z", { fill: p.deep, fillOp: 0.45, stroke: "none" }),
        // Intact fluted Corinthian column (left) + fractured entablature corner
        R(-21, -27, 4.2, 23.4, { fill: p.wall, stroke: p.pen, width: 0.8 }),
        P(vLines([-19.7, -18.2], -26.5, -4), { fill: "none", stroke: p.pen, width: 0.35, op: 0.55 }),
        R(-12, -27, 4.2, 23.4, { fill: p.wall, stroke: p.pen, width: 0.8 }),
        P(vLines([-10.7, -9.2], -26.5, -4), { fill: "none", stroke: p.pen, width: 0.35, op: 0.55 }),
        P("M-23.5,-27H-6.5L-8,-31.5L-14.5,-30L-19,-34.5L-23.5,-31Z", {
          fill: p.wallMid,
          stroke: p.pen,
          width: 0.88,
          join: "round",
        }),
        // Snapped mid-shaft fluted column (center)
        P("M-3.5,-3.6V-17.5L-1.5,-15.5L0.7,-18.8V-3.6Z", { fill: p.wall, stroke: p.pen, width: 0.78, join: "round" }),
        L(-1.5, -15.5, -1.5, -4, { stroke: p.pen, width: 0.36, op: 0.55 }),
        // Fallen carved column drums & masonry rubble
        E(-5.2, -2.6, 3.6, 2.2, { fill: p.wallMid, stroke: p.pen, width: 0.68 }),
        R(20, -6.2, 5.2, 3.4, { fill: p.shade, stroke: p.pen, width: 0.65 }),
        // Trailing romantic ivy vines across arch & capital
        P("M-18,-27Q-15,-22 -17,-18M12,-21Q15,-17 13,-12M15,-19Q18,-15 17,-10", {
          fill: "none",
          stroke: p.foliageShade,
          width: 0.72,
          cap: "round",
        }),
        ...plinthLine(p, 26.5),
      ];
    },
  };

  // Approximate local bounding boxes [x0, y0, x1, y1] for viewport culling
  const BOUNDS = {
    house: [-17, -41, 17, 2],
    rowhouse: [-27, -37, 27, 2],
    villa: [-29, -32, 29, 2],
    palace: [-38, -55, 38, 2],
    cathedral: [-33, -61, 33, 2],
    rotunda: [-24, -54, 24, 2],
    colosseum: [-34, -36, 34, 2],
    pavilion: [-20, -39, 20, 2],
    bathhouse: [-30, -45, 30, 2],
    factory: [-31, -49, 44, 2],
    foundry: [-29, -50, 31, 2],
    lighthouse: [-25, -53, 25, 2],
    watchtower: [-15, -54, 19, 2],
    crane: [-24, -40, 28, 2],
    dock: [-32, -42, 32, 2],
    aqueduct: [-35, -30, 35, 2],
    bridge: [-37, -34, 37, 2],
    clockwork: [-24, -37, 24, 2],
    rig: [-34, -58, 36, 2],
    sensor: [-15, -49, 15, 2],
    conservatory: [-31, -38, 31, 2],
    statue: [-12, -44, 12, 2],
    observatory: [-22, -46, 22, 2],
    grove: [-29, -34, 29, 2],
    bazaar: [-28, -29, 28, 2],
    ruin: [-27, -35, 27, 2],
    dirigible: [-48, -19, 42, 25],
    skiff: [-21, -31, 21, 22],
    ship: [-35, -47, 29, 5],
    locomotive: [-40, -32, 40, 2],
    cutter: [-36, -36, 37, 5],
    submersible: [-28, -22, 39, 15],
    cloud: [-60, -28, 60, 18],
  };

  function objectBounds(kind) {
    return BOUNDS[kind] || BOUNDS.house;
  }

  // Unified command generators (local coordinate space around origin (0,0))
  function vesselCommands(c, kind = "dirigible") {
    const p = palette(c);
    const fn = vesselGenerators[kind] || vesselGenerators.dirigible;
    return fn(p);
  }

  function objectCommands(c, obj) {
    const spec = typeof obj === "string" ? { kind: obj } : obj || {};
    const kind = spec.kind || "house";
    const p = palette(c, spec.tint);
    if (Object.hasOwn(vesselGenerators, kind)) return vesselGenerators[kind](p);
    const fn = archGenerators[kind] || archGenerators.house;
    return fn(p);
  }

  // Serialize declarative command array into crisp SVG markup inside a transformed <g>
  function commandsToSVG(cmds, x = 0, y = 0, scale = 1, flip = false, extraAttrs = "") {
    const s = Number.isFinite(scale) ? scale : 1;
    const sx = flip ? -s : s;
    const scaleStr = flip ? `${r(sx)} ${r(s)}` : `${r(s)}`;
    let body = "";
    for (let i = 0; i < cmds.length; i++) {
      const cmd = cmds[i];
      const hasFill = !!(cmd.fill && cmd.fill !== "none");
      const hasStroke = !!(cmd.stroke && cmd.stroke !== "none");
      let attrs = hasFill ? `fill="${esc(cmd.fill)}"` : 'fill="none"';
      if (hasFill) {
        const fo = cmd.fillOp ?? cmd.op;
        if (fo !== undefined && fo < 0.999) attrs += ` fill-opacity="${r(fo)}"`;
      }
      if (hasStroke) {
        attrs += ` stroke="${esc(cmd.stroke)}" stroke-width="${r(cmd.width ?? 0.8)}"`;
        if (cmd.op !== undefined && cmd.op < 0.999) attrs += ` stroke-opacity="${r(cmd.op)}"`;
        if (cmd.dash) attrs += ` stroke-dasharray="${Array.isArray(cmd.dash) ? cmd.dash.map(r).join(" ") : esc(cmd.dash)}"`;
        if (cmd.cap) attrs += ` stroke-linecap="${esc(cmd.cap)}"`;
        if (cmd.join) attrs += ` stroke-linejoin="${esc(cmd.join)}"`;
      } else {
        attrs += ' stroke="none"';
      }
      if (cmd.type === "path") {
        body += `<path d="${cmd.d}" ${attrs}/>`;
      } else if (cmd.type === "rect") {
        body += `<rect x="${r(cmd.x)}" y="${r(cmd.y)}" width="${r(cmd.w)}" height="${r(cmd.h)}" ${attrs}/>`;
      } else if (cmd.type === "circle") {
        body += `<circle cx="${r(cmd.cx)}" cy="${r(cmd.cy)}" r="${r(cmd.r)}" ${attrs}/>`;
      } else if (cmd.type === "ellipse") {
        body += `<ellipse cx="${r(cmd.cx)}" cy="${r(cmd.cy)}" rx="${r(cmd.rx)}" ry="${r(cmd.ry)}" ${attrs}/>`;
      } else if (cmd.type === "line") {
        body += `<line x1="${r(cmd.x1)}" y1="${r(cmd.y1)}" x2="${r(cmd.x2)}" y2="${r(cmd.y2)}" ${attrs}/>`;
      }
    }
    const extra = extraAttrs ? " " + extraAttrs : "";
    return `<g transform="translate(${round(x)} ${round(y)}) scale(${scaleStr})"${extra}>${body}</g>`;
  }

  function cloudSVG(c, x, y, scale = 1) {
    return commandsToSVG(cloudCommands(c, x, y, scale), x, y, scale, false);
  }

  function vesselSVG(c, kind = "dirigible", x = 0, y = 0, scale = 1, flip = false) {
    return commandsToSVG(vesselCommands(c, kind, x, y, scale, flip), x, y, scale, flip);
  }

  function objectSVG(c, obj) {
    const [x, y] = obj.at || [0, 0];
    const s = obj.scale ?? 1;
    const flip = !!obj.flip;
    return commandsToSVG(objectCommands(c, obj), x, y, s, flip);
  }

  // Direct Canvas2D renderer executing the exact same declarative command array (zero SVG/Canvas drift)
  const pathCache = new Map();
  function getPath2D(d) {
    if (typeof Path2D === "undefined") return null;
    let p2 = pathCache.get(d);
    if (!p2) {
      if (pathCache.size > 4000) pathCache.clear();
      p2 = new Path2D(d);
      pathCache.set(d, p2);
    }
    return p2;
  }

  function drawCommandsCanvas(ctx, cmds, x = 0, y = 0, scale = 1, flip = false, strokeScale = 1) {
    const s = Number.isFinite(scale) ? scale : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip ? -s : s, s);
    for (let i = 0; i < cmds.length; i++) {
      const cmd = cmds[i];
      const hasFill = !!(cmd.fill && cmd.fill !== "none");
      const hasStroke = !!(cmd.stroke && cmd.stroke !== "none");
      if (cmd.type === "path") {
        const p2 = getPath2D(cmd.d);
        if (!p2) continue;
        if (hasFill) {
          ctx.fillStyle = cmd.fill;
          ctx.globalAlpha = cmd.fillOp ?? cmd.op ?? 1;
          ctx.fill(p2);
        }
        if (hasStroke) {
          ctx.strokeStyle = cmd.stroke;
          ctx.lineWidth = (cmd.width ?? 0.8) * strokeScale;
          ctx.globalAlpha = cmd.op ?? 1;
          ctx.lineCap = cmd.cap || "butt";
          ctx.lineJoin = cmd.join || "miter";
          ctx.setLineDash(cmd.dash ? (Array.isArray(cmd.dash) ? cmd.dash : []) : []);
          ctx.stroke(p2);
        }
      } else {
        ctx.beginPath();
        if (cmd.type === "rect") {
          ctx.rect(cmd.x, cmd.y, cmd.w, cmd.h);
        } else if (cmd.type === "circle") {
          ctx.arc(cmd.cx, cmd.cy, cmd.r, 0, Math.PI * 2);
        } else if (cmd.type === "ellipse") {
          ctx.ellipse(cmd.cx, cmd.cy, cmd.rx, cmd.ry, 0, 0, Math.PI * 2);
        } else if (cmd.type === "line") {
          ctx.moveTo(cmd.x1, cmd.y1);
          ctx.lineTo(cmd.x2, cmd.y2);
        }
        if (hasFill) {
          ctx.fillStyle = cmd.fill;
          ctx.globalAlpha = cmd.fillOp ?? cmd.op ?? 1;
          ctx.fill();
        }
        if (hasStroke) {
          ctx.strokeStyle = cmd.stroke;
          ctx.lineWidth = (cmd.width ?? 0.8) * strokeScale;
          ctx.globalAlpha = cmd.op ?? 1;
          ctx.lineCap = cmd.cap || "butt";
          ctx.lineJoin = cmd.join || "miter";
          ctx.setLineDash(cmd.dash ? (Array.isArray(cmd.dash) ? cmd.dash : []) : []);
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawCloudCanvas(ctx, c, x, y, scale = 1, strokeScale = 1) {
    drawCommandsCanvas(ctx, cloudCommands(c, x, y, scale), x, y, scale, false, strokeScale);
  }

  function drawVesselCanvas(ctx, c, kind = "dirigible", x = 0, y = 0, scale = 1, flip = false, strokeScale = 1) {
    drawCommandsCanvas(ctx, vesselCommands(c, kind, x, y, scale, flip), x, y, scale, flip, strokeScale);
  }

  function drawObjectCanvas(ctx, c, obj, strokeScale = 1) {
    const [x, y] = obj.at || [0, 0];
    drawCommandsCanvas(ctx, objectCommands(c, obj), x, y, obj.scale ?? 1, !!obj.flip, strokeScale);
  }

  return {
    OBJECT_KINDS,
    VESSEL_KINDS,
    objectBounds,
    objectCommands,
    objectSVG,
    cloudCommands,
    cloudSVG,
    vesselCommands,
    vesselSVG,
    commandsToSVG,
    drawCommandsCanvas,
    drawObjectCanvas,
    drawVesselCanvas,
    drawCloudCanvas,
  };
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasElevationObjects;
