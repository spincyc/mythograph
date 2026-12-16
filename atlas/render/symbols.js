const AtlasSymbols = ((base) => {
  const { circle, group, path, rect, round } = base;

  // Canonical declarative geometry definitions shared identically by SVG <defs> and Canvas2D Path2D sprites/vectors.
  const SYM_DEFS = {
    peaks: [
      // 0: Classic tall alpine peak with curved contour hachures
      {
        ridge: "M-23,1Q-16,-3 -10,-11L-6,-12L-1,-21L4,-15Q9,-11 14,-6Q19,-2 24,1",
        shade: "M-1,-21L4,-15Q9,-11 14,-6Q19,-2 24,1L9,-1L1,0L3,-6L-1,-9L1,-14Z",
        spine: "M-1,-21L1,-14L-1,-9L3,-6L1,0M-10,-11Q-8,-7 -15,-1M-6,-12L-4,-7L-9,-2",
        hatch: "M2,-16Q6,-13 8,-10M3,-13Q8,-9 12,-4M2,-10Q7,-6 12,0M3,-6Q7,-3 10,0M11,-9Q15,-5 18,0M-12,-2Q-10,-5 -8,-6",
        cap: "M-1,-20.2L3.5,-15.4L1.4,-13.5L-0.5,-14.8L-2.4,-13.4L-4.4,-14.4Z",
      },
      // 1: Twin-summit crag massif
      {
        ridge: "M-24,1Q-17,-4 -11,-14L-7,-17L-3,-11L2,-20L8,-14Q13,-9 18,-3L24,1",
        shade: "M2,-20L8,-14Q13,-9 18,-3L24,1L10,-1L3,0L4,-7L1,-11ZM-7,-17L-3,-11L-5,-5L-9,-1L-7,-9Z",
        spine: "M2,-20L1,-11L4,-7L3,0M-7,-17L-7,-9L-9,-1M-16,-4Q-13,-7 -11,-9",
        hatch: "M4,-15Q8,-11 11,-7M4,-11Q9,-7 14,-1M5,-7Q9,-3 13,0M12,-8Q16,-4 19,0M-6,-13Q-4,-10 -3,-8",
        cap: "M2,-19.2L5.6,-15.2L3.2,-13.8L1.6,-15L-0.4,-14Z",
      },
      // 2: Steep spire horn
      {
        ridge: "M-20,1Q-13,-4 -6,-13L1,-23L6,-14Q11,-9 16,-3L22,1",
        shade: "M1,-23L6,-14Q11,-9 16,-3L22,1L7,-1L0,0L2,-8L-1,-13Z",
        spine: "M1,-23L-1,-13L2,-8L0,0M-6,-13Q-5,-7 -11,-2",
        hatch: "M2,-17Q5,-13 8,-9M2,-13Q7,-8 11,-3M3,-9Q8,-4 13,0M4,-5Q7,-2 10,0M-9,-3Q-7,-5 -6,-7",
        cap: "M1,-22.1L4.6,-16.2L2,-15L0.4,-16.8L-2.2,-15.4Z",
      },
      // 3: Broad shouldered triple-ridge massif
      {
        ridge: "M-27,1Q-19,-3 -13,-10L-7,-12L-2,-18L4,-16L10,-11Q16,-6 22,-2L27,1",
        shade: "M-2,-18L4,-16L10,-11Q16,-6 22,-2L27,1L12,-1L2,0L3,-6L-1,-9L0,-14Z",
        spine: "M-2,-18L0,-14L-1,-9L3,-6L2,0M-13,-10Q-10,-5 -17,-1M4,-16Q8,-10 13,-3",
        hatch: "M4,-14Q8,-10 11,-6M3,-10Q9,-6 14,-1M3,-7Q8,-3 12,0M12,-8Q17,-4 21,0M-11,-3Q-9,-5 -7,-6",
        cap: "M-2,-17.1L3.5,-15.5L1.5,-13.4L-0.5,-14.3L-3.5,-13.2Z",
      },
      // 4: Left-leaning weathered crest
      {
        ridge: "M-22,1Q-15,-5 -8,-15L-3,-19L3,-14Q9,-9 15,-4L23,1",
        shade: "M-3,-19L3,-14Q9,-9 15,-4L23,1L9,0L0,0L1,-7L-2,-12Z",
        spine: "M-3,-19L-2,-12L1,-7L0,0M-14,-6Q-11,-3 -10,-1",
        hatch: "M0,-15Q4,-11 7,-7M0,-11Q5,-7 10,-2M1,-7Q6,-3 11,0M10,-8Q14,-4 17,0M-11,-4Q-9,-6 -7,-8",
        cap: "M-3,-18.2L1.5,-14.6L-0.8,-13.4L-2.5,-14.6L-5.5,-13.8Z",
      },
      // 5: Asymmetric long-flank ridge
      {
        ridge: "M-24,1Q-14,-4 -5,-12L3,-20L8,-13Q14,-7 20,-1L24,1",
        shade: "M3,-20L8,-13Q14,-7 20,-1L24,1L11,0L4,0L5,-7L2,-13Z",
        spine: "M3,-20L2,-13L5,-7L4,0M-5,-12Q-3,-6 -10,-1",
        hatch: "M5,-15Q9,-11 12,-7M5,-11Q10,-7 15,-1M6,-7Q11,-3 15,0M13,-7Q16,-3 19,0",
        cap: "M3,-19.2L6.8,-14.4L4.2,-13.6L2.5,-15.2L0.2,-14.2Z",
      },
      // 6: Rolling foothill (outer ridge flanks — no snow cap)
      {
        ridge: "M-20,1Q-11,-8 -2,-11Q6,-10 13,-4L21,1",
        shade: "M-2,-11Q6,-10 13,-4L21,1L6,0L-1,0Q1,-5 -2,-11Z",
        spine: "M-2,-11Q1,-5 -1,0",
        hatch: "M1,-8Q4,-5 7,-2M2,-5Q6,-2 10,0M8,-5Q12,-2 15,0",
        cap: "",
      },
      // 7: Soft twin foothill (outer flank)
      {
        ridge: "M-22,1Q-13,-7 -7,-9Q-2,-8 2,-12Q9,-9 15,-3L22,1",
        shade: "M2,-12Q9,-9 15,-3L22,1L8,0L2,0Q4,-5 2,-12Z",
        spine: "M2,-12Q4,-5 2,0M-7,-9Q-6,-4 -8,0",
        hatch: "M4,-9Q8,-6 11,-2M5,-5Q9,-2 13,0M-5,-6Q-3,-4 -2,-2",
        cap: "",
      },
    ],
    hills: [
      {
        dome: "M-17,1Q-9,-7 0,-8Q9,-7 17,1",
        shade: "M0,-8Q9,-7 17,1L3,0Q4,-4 0,-8Z",
        hatch: "M3,-6Q6,-3 8,0M6,-5Q10,-2 12,0M10,-3Q13,-1 15,0",
      },
      {
        dome: "M-20,1Q-13,-6 -6,-7Q0,-6 4,-9Q12,-7 19,1",
        shade: "M4,-9Q12,-7 19,1L6,0Q7,-5 4,-9Z",
        hatch: "M7,-7Q11,-4 13,0M10,-5Q14,-2 16,0M-4,-5Q-2,-3 -1,0",
      },
      {
        dome: "M-16,1Q-8,-9 2,-6Q10,-5 16,1",
        shade: "M2,-6Q10,-5 16,1L4,0Q5,-3 2,-6Z",
        hatch: "M4,-4Q7,-2 9,0M8,-3Q11,-1 13,0M-3,-6Q-1,-3 0,0",
      },
      {
        dome: "M-22,1Q-14,-5 -7,-8Q0,-9 7,-6Q14,-4 21,1",
        shade: "M-1,-8Q7,-7 21,1L5,0Q4,-4 -1,-8Z",
        hatch: "M2,-6Q6,-3 9,0M7,-5Q12,-2 15,0M12,-3Q16,-1 18,0",
      },
    ],
    trees: [
      // 0: Tall spruce pine
      {
        trunk: "M0 1V-3M-2 1L2 1",
        crown: "M0 -15L-2.5 -9L-1.4 -9L-4.2 -4.5L-2.2 -4.5L-5.2 -1Q0 1.2 5.2 -1L2.2 -4.5L4.2 -4.5L1.4 -9L2.5 -9Z",
        detail: "M0 -12L.4 -1M0 -7.5L2 -6M0 -4.5L3.2 -2.5M-1 -2.2L-2.4 -1",
      },
      // 1: Narrow alpine fir
      {
        trunk: "M0 1V-3M-2 1L2 1",
        crown: "M0 -16L-2 -10L-1 -10L-3.2 -5.5L-1.7 -5.5L-4 -1Q0 .8 4 -1L1.7 -5.5L3.2 -5.5L1 -10L2 -10Z",
        detail: "M0 -13V-1M0 -8L1.6 -6.8M0 -4.5L2.5 -3",
      },
      // 2: Full rounded oak
      {
        trunk: "M0 1V-3M-2 1L2 1",
        crown: "M-3.5 -1Q-7.5 -2.2 -5.4 -6.4Q-6.2 -9.8 -2.8 -10.8Q-.5 -14.2 3 -12Q6.8 -10.8 5.4 -7.5Q8.2 -4 5 -2.6Q3.5 1 -3.5 -1Z",
        detail: "M-3 -4.2Q0 -1.2 2.4 -5.2M4.4 -7.6L1.2 -5.8M4.2 -4.5L1.2 -2.2M0 0V-3",
      },
      // 3: Broad pine cluster
      {
        trunk: "M0 1V-3M-2 1L2 1",
        crown: "M-1 -13.5L-3.8 -7.5L-2.4 -7.5L-5.6 -1.4Q0 .8 5.8 -1.2L3.4 -6.2L4.2 -6.2L1.5 -11.5L-.2 -8.2Z",
        detail: "M-1 -10.5L-.8 -1.2M1.5 -8.5L2.2 -1.5M-1 -5.2L1.8 -3.5",
      },
      // 4: Billowing woodland oak
      {
        trunk: "M0 1V-3M-2 1L2 1",
        crown: "M-4.2 -1.2Q-7.2 -3.4 -4.6 -6.8Q-4.8 -10.6 -.8 -11.4Q2.2 -13.4 4.8 -10Q7.8 -8.2 6 -4.4Q7 -1.4 2.8 -.8Q-.4 .8 -4.2 -1.2Z",
        detail: "M-2.2 -5Q1 -2.8 3.6 -6M3.8 -3.4L1 -1.8M-.5 0V-3.2",
      },
      // 5: Windswept cedar / pine
      {
        trunk: "M0 1V-3M-2 1L2 1",
        crown: "M.6 -14.5L-2.6 -8.8L-1.2 -8.5L-4.5 -4L-2 -3.8L-4.8 -.8Q.5 1 5.4 -1.2L2.6 -4.6L4.2 -5L1.8 -9.2L2.8 -9.4Z",
        detail: "M.5 -11.5L.8 -1.2M.6 -6.8L2.8 -5.4M.6 -3.8L3.4 -2",
      },
      // 6: Double broadleaf copse
      {
        trunk: "M0 1V-3M-2 1L2 1",
        crown: "M-5.2 -1Q-7.8 -3.2 -5.5 -6.2Q-4.5 -9.5 -1.4 -8.8Q.6 -12 3.8 -10.4Q7.2 -9 5.8 -5.2Q7.6 -2.2 4.2 -1Q0 .8 -5.2 -1Z",
        detail: "M-3.4 -4.2Q-1.4 -2.2 .4 -4.6M2.8 -6.8L1 -4.4M3.5 -3.6L1.4 -1.8",
      },
      // 7: Compact young pine
      {
        trunk: "M0 1V-3M-2 1L2 1",
        crown: "M0 -12L-2.4 -7.2L-1.4 -7.2L-4.2 -1.2Q0 .8 4.2 -1.2L1.4 -7.2L2.4 -7.2Z",
        detail: "M0 -9.5V-1.2M0 -5.4L2.2 -3.4",
      },
    ],
    ship: {
      rigging: "M0 -68V2M-24 -52V2M22 -52V2M-44 -14L-54 -20M-22 -58L22 -58M-36 -43L-11 -43M17 -48L42 -22",
      pennant: "M0 -68Q12 -74 22 -67L14 -64L0 -63Z",
      foresail: "M-34 -42Q-20 -40 -12 -43Q-6 -29 -13 -19Q-24 -16 -35 -20Q-27 -30 -34 -42Z",
      lateen: "M18 -46L39 -23Q28 -17 18 -20Z",
      mainsail: "M-18 -58Q5 -54 20 -58Q30 -36 18 -18Q2 -12 -20 -18Q-9 -37 -18 -58Z",
      mainsailSeams: "M-6 -56Q5 -35 -6 -16M6 -56Q16 -35 6 -16",
      hull: "M-46 -11Q-40 -22 -30 -18Q-10 -12 18 -14Q34 -16 48 -24Q46 -11 35 2L28 8L-30 8Q-42 4 -46 -11Z",
      waterline: "M-40 -6Q-10 -1 37 -8",
      wake: "M-58 11q7 -4 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0M-34 16q7 -3.5 14 0t14 0t14 0t14 0M-14 21h28",
    },
    steamer: {
      smoke: "M-5 -42Q4 -48 16 -46Q28 -49 38 -44M10 -41Q20 -45 31 -41",
      masts: "M-30 -12V-36M-30 -33L-16 -25M28 -12V-34M28 -30L14 -24M-30 -36L-38 -13",
      funnels: "M-13 -26L-10 -41H-3L-5 -26ZM3 -26L6 -40H13L11 -26Z",
      funnelBands: "M-10.8 -37H-3.6M5.2 -36H12.4",
      bridge: "M-18 -26H14V-19H-18Z",
      deckhouse: "M-30 -19H24V-10H-30Z",
      portholes: "M-25 -15H-21M-17 -15H-13M-9 -15H-5M-1 -15H3M7 -15H11M15 -15H19M-13 -22.5H-9M-5 -22.5H-1M3 -22.5H7",
      hull: "M-46 -11L-32 -10H31L46 -15L42 2L34 8H-34L-42 3Z",
      waterline: "M-40 -2H39",
      wake: "M-54 11q7 -3 14 0t14 0t14 0t14 0t14 0t14 0t14 0M-30 16q7 -2.5 14 0t14 0t14 0t14 0",
    },
    markers: {
      keepBody: "M-4 1V-9L0 -13L4 -9V1ZM-7 -6H7V1H-7Z",
      keepRoof: "M-3 -10L0 -15L3 -10ZM-8 -8H-4V1H-8ZM4 -8H8V1H4ZM-9 -8L-6 -12L-3 -8ZM3 -8L6 -12L9 -8ZM-2 1V-2Q0 -5 2 -2V1Z",
      keepSlits: "M0 -10V-7M-6 -6V-4M6 -6V-4",
      capitalBody: "M-10 1V-6H-6V-11L-3 -14L0 -17L3 -14L6 -11V-6H10V1Z",
      capitalRoof: "M-4 -11L0 -18L4 -11ZM-10 -6L-8 -10L-6 -6ZM6 -6L8 -10L10 -6ZM-2.2 1V-3Q0 -6 2.2 -3V1Z",
      capitalFlags: "M0 -18V-21M0 -21L4 -19.5L0 -18M-6 -5V-2M6 -5V-2",
      portAnchor: "M0 -3V2.8M-2.2 -1.2H2.2M-2.8 1.2Q0 3.8 2.8 1.2",
      ruinCols: "M-5 1H5M-3.6 1V-6.5L-1.6 -5.2V1M1.2 1V-8.2L3.4 -6.6V1",
      ruinLintels: "M-4.6 -8.5L-1.8 -7.2M0.8 -9.5L3.8 -8.2",
      templeDome: "M-5 1H5V-3Q5 -8 0 -10Q-5 -8 -5 -3Z",
      templeSpire: "M0 -10V-14M-2 -12H2M-1.5 1V-2.5Q0 -4 1.5 -2.5V1",
      campTent: "M-6.5 1L0 -9.5L6.5 1Z",
      campShade: "M0 -9.5L2.2 1H-2.2Z",
      campFlag: "M0 -9.5V-12.5M0 -12.5L3.5 -11L0 -10",
      battleBlades: "M-5 -5L5 5M5 -5L-5 5",
      battleHilts: "M-5.5 2.5L-2.5 5.5M5.5 2.5L2.5 5.5",
      passGaps: "M-4.5 -3.8Q-1.2 0 -4.5 3.8M4.5 -3.8Q1.2 0 4.5 3.8",
      elevDiamondHalo: "M0,-8.2L8.2,0L0,8.2L-8.2,0Z",
      elevDiamond: "M0,-6.6L6.6,0L0,6.6L-6.6,0Z",
      modernFortress: "M0,-6L6,0L0,6L-6,0Z",
      modernBattle: "M-4,-4L4,4M4,-4L-4,4",
      modernPass: "M-4.2,-3.6Q-1,0 -4.2,3.6M4.2,-3.6Q1,0 4.2,3.6",
      modernCamp: "M0,-5.2L5.2,3.6H-5.2Z",
      modernTempleCross: "M0,-2.6V2.6M-2.6,0H2.6",
      detailBridge: "M-3.2,-1.8L3.2,1.8M-3.2,1.8L3.2,-1.8",
    },
    wave: "M-9 0q3 -3 6 0t6 0t6 0M-5 3q2 -2 5 0t5 0",
    grass: "M-3 0l-2 -3M0 0l-1 -5M2 0l1 -3M-6 1h12",
  };

  function withMeta(cmds, scale = 1, defId = null) {
    cmds.scale = scale;
    cmds.defId = defId;
    return cmds;
  }

  function peakCommands(c, kind = 0, s = 1, flank) {
    const idx =
      flank === true
        ? kind >= 6 && kind < 8
          ? kind
          : 6 + (Math.abs(kind | 0) & 1)
        : flank === false
          ? ((kind | 0) % 6 + 6) % 6
          : ((kind | 0) % 8 + 8) % 8;
    const spec = SYM_DEFS.peaks[idx];
    const snow = c.snow || "#faf2dd";
    const hatchW = c.ink ? 0.46 : 0.4;
    const outlineW = c.ink ? 0.78 : 0.72;
    const spineW = c.ink ? 0.56 : 0.44;
    const cmds = [
      { type: "path", d: spec.ridge, fill: c.peak, stroke: c.pen, width: outlineW, join: "round" },
      { type: "path", d: spec.shade, fill: c.shadow, stroke: "none" },
      { type: "path", d: spec.spine, fill: "none", stroke: c.pen, width: spineW, join: "round" },
      { type: "path", d: spec.hatch, fill: "none", stroke: c.pen, width: hatchW, opacity: c.ink ? 0.94 : 0.78, join: "round" },
    ];
    if (spec.cap) {
      cmds.push({ type: "path", d: spec.cap, fill: snow, stroke: "none" });
    }
    return withMeta(cmds, s, "peak" + idx);
  }

  function hillCommands(c, kind = 0, s = 1) {
    const idx = ((kind | 0) % 4 + 4) % 4;
    const spec = SYM_DEFS.hills[idx];
    const fill = c.ink ? "#ffffff" : c.landCenter || c.peak;
    const shade = c.ink ? "#e8e8e8" : c.shadow;
    const cmds = [
      { type: "path", d: spec.dome, fill, stroke: c.pen, width: 0.58, opacity: c.ink ? 0.92 : 0.88, join: "round", cap: "round" },
      { type: "path", d: spec.shade, fill: shade, stroke: "none", opacity: c.ink ? 0.65 : 0.42 },
      { type: "path", d: spec.hatch, fill: "none", stroke: c.pen, width: 0.36, opacity: c.ink ? 0.68 : 0.56, join: "round", cap: "round" },
    ];
    return withMeta(cmds, s, "hill" + idx);
  }

  function treeCommands(c, kind = 0, s = 1) {
    const idx = ((kind | 0) % 8 + 8) % 8;
    const spec = SYM_DEFS.trees[idx];
    const fol = c.foliage[idx % c.foliage.length];
    const sw = c.ink ? 0.45 : 0.52;
    const dw = c.ink ? 0.46 : 0.52;
    const cmds = [
      { type: "path", d: spec.trunk, fill: "none", stroke: c.bark, width: 0.68, join: "round" },
      { type: "path", d: spec.crown, fill: fol, stroke: c.bark, width: sw, join: "round" },
      { type: "path", d: spec.detail, fill: "none", stroke: c.bark, width: dw, join: "round" },
    ];
    return withMeta(cmds, s, "tree" + idx);
  }

  function shipCommands(c, s = 1) {
    const sh = SYM_DEFS.ship;
    const cmds = [
      { type: "path", d: sh.rigging, fill: "none", stroke: c.pen, width: 1, join: "round" },
      { type: "path", d: sh.pennant, fill: c.trim, stroke: c.pen, width: 1, join: "round" },
      { type: "path", d: sh.foresail, fill: c.paper, stroke: c.pen, width: 1, join: "round" },
      { type: "path", d: sh.lateen, fill: c.paper, stroke: c.pen, width: 1, join: "round" },
      { type: "path", d: sh.mainsail, fill: c.paper, stroke: c.pen, width: 1, join: "round" },
      { type: "path", d: sh.mainsailSeams, fill: "none", stroke: c.trim, width: 0.75, join: "round" },
      { type: "path", d: sh.hull, fill: c.trim, stroke: c.pen, width: 1, join: "round" },
      { type: "path", d: sh.waterline, fill: "none", stroke: c.paper, width: 0.65, join: "round" },
      { type: "path", d: sh.wake, fill: "none", stroke: c.pen, width: 0.7, join: "round" },
    ];
    return withMeta(cmds, s, "ship");
  }

  // Modern 20th-c. harbor steamship / ferry / coastal freighter for urban surveys (Dublin 1904, Janloon, Knoxville).
  function steamerCommands(c, s = 1) {
    const st = SYM_DEFS.steamer;
    const cmds = [
      { type: "path", d: st.smoke, fill: "none", stroke: c.pen, width: 1.15, opacity: 0.42, cap: "round", join: "round" },
      { type: "path", d: st.masts, fill: "none", stroke: c.pen, width: 0.95, cap: "round" },
      { type: "path", d: st.funnels, fill: c.trim, stroke: c.pen, width: 1.0, join: "round" },
      { type: "path", d: st.funnelBands, fill: "none", stroke: c.paper, width: 1.35 },
      { type: "path", d: st.bridge, fill: c.paper, stroke: c.pen, width: 1.0, join: "round" },
      { type: "path", d: st.deckhouse, fill: c.paper, stroke: c.pen, width: 1.0, join: "round" },
      { type: "path", d: st.portholes, fill: "none", stroke: c.pen, width: 1.35, cap: "butt" },
      { type: "path", d: st.hull, fill: c.pen, stroke: c.pen, width: 1.0, join: "round" },
      { type: "path", d: st.waterline, fill: "none", stroke: c.paper, width: 0.9, opacity: 0.85 },
      { type: "path", d: st.wake, fill: "none", stroke: c.water || c.pen, width: 0.85, opacity: 0.78, cap: "round" },
    ];
    return withMeta(cmds, s, "steamer");
  }

  function keepCommands(c, s = 1) {
    const m = SYM_DEFS.markers;
    return withMeta(
      [
        { type: "path", d: m.keepBody, fill: c.paper, stroke: c.pen, width: 0.8, join: "round" },
        { type: "path", d: m.keepRoof, fill: c.trim, stroke: c.pen, width: 0.8, join: "round" },
        { type: "path", d: m.keepSlits, fill: "none", stroke: c.pen, width: 1.3, join: "round" },
      ],
      s,
      "keep",
    );
  }

  function capitalCommands(c, s = 1) {
    const m = SYM_DEFS.markers;
    return withMeta(
      [
        { type: "path", d: m.capitalBody, fill: c.paper, stroke: c.pen, width: 0.82, join: "round" },
        { type: "path", d: m.capitalRoof, fill: c.trim, stroke: c.pen, width: 0.82, join: "round" },
        { type: "path", d: m.capitalFlags, fill: "none", stroke: c.pen, width: 0.9, join: "round" },
      ],
      s,
      "capital",
    );
  }

  function pictorialMarkerCommands(c, defId, s = 1) {
    const m = SYM_DEFS.markers;
    switch (defId) {
      case "capital":
        return capitalCommands(c, s);
      case "keep":
        return keepCommands(c, s);
      case "cityMark":
        return withMeta(
          [
            { type: "circle", cx: 0, cy: 0, r: 5.2, fill: c.paper, stroke: c.pen, width: 1.15, join: "round" },
            { type: "circle", cx: 0, cy: 0, r: 3.3, fill: "none", stroke: c.pen, width: 0.6, join: "round" },
            { type: "circle", cx: 0, cy: 0, r: 1.5, fill: c.trim, stroke: "none" },
          ],
          s,
          "cityMark",
        );
      case "portMark":
        return withMeta(
          [
            { type: "circle", cx: 0, cy: 0, r: 5.0, fill: c.paper, stroke: c.water, width: 1.15, join: "round" },
            { type: "path", d: m.portAnchor, fill: "none", stroke: c.water, width: 0.85, join: "round" },
          ],
          s,
          "portMark",
        );
      case "ruinMark":
        return withMeta(
          [
            { type: "path", d: m.ruinCols, fill: c.paper, stroke: c.pen, width: 0.8, join: "round" },
            { type: "path", d: m.ruinLintels, fill: "none", stroke: c.trim, width: 0.65, join: "round" },
          ],
          s,
          "ruinMark",
        );
      case "templeMark":
        return withMeta(
          [
            { type: "path", d: m.templeDome, fill: c.paper, stroke: c.pen, width: 0.82, join: "round" },
            { type: "path", d: m.templeSpire, fill: "none", stroke: c.trim, width: 0.85, join: "round" },
          ],
          s,
          "templeMark",
        );
      case "campMark":
        return withMeta(
          [
            { type: "path", d: m.campTent, fill: c.paper, stroke: c.pen, width: 0.82, join: "round" },
            { type: "path", d: m.campShade, fill: c.trim, stroke: "none" },
            { type: "path", d: m.campFlag, fill: "none", stroke: c.trim, width: 0.75, join: "round" },
          ],
          s,
          "campMark",
        );
      case "battleMark":
        return withMeta(
          [
            { type: "path", d: m.battleBlades, fill: "none", stroke: c.pen, width: 1.25, cap: "round" },
            { type: "path", d: m.battleHilts, fill: "none", stroke: c.trim, width: 1.0, cap: "round" },
          ],
          s,
          "battleMark",
        );
      case "passMark":
        return withMeta(
          [{ type: "path", d: m.passGaps, fill: "none", stroke: c.pen, width: 1.15, cap: "round" }],
          s,
          "passMark",
        );
      default:
        return null;
    }
  }

  function waveCommands(c, s = 1) {
    return withMeta([{ type: "path", d: SYM_DEFS.wave, fill: "none", stroke: c.water, width: 0.7 }], s, "wave");
  }

  function grassCommands(c, s = 1) {
    return withMeta([{ type: "path", d: SYM_DEFS.grass, fill: "none", stroke: c.green, width: 0.6 }], s, "grass");
  }

  // Unified settlement marker descriptors for all chart types (star, elevation, pictorial, modern, survey) and hover states.
  function settlementMarkerCommands(c, kind = "", opts = {}) {
    const fort = !!opts.fort;
    const survey = !!opts.survey;
    const hover = !!opts.hover;
    const s = opts.s ?? 1;
    const pen = hover ? c.trim : c.pen;
    const m = SYM_DEFS.markers;

    // A cross somebody has marked on a chart, in the red ink of the original.
    if (kind === "cross") {
      const r = fort ? 6.4 : 5, d = `M${-r} ${-r}L${r} ${r}M${r} ${-r}L${-r} ${r}`;
      return withMeta(
        [
          { type: "path", d, fill: "none", stroke: c.paper, width: 5, cap: "round" },
          { type: "path", d, fill: "none", stroke: hover ? c.trim : "#b3261e", width: 2.5, cap: "round" },
        ],
        s,
        null,
      );
    }

    if (c.star) {
      const cmds = [
        { type: "circle", cx: 0, cy: 0, r: fort ? 6.2 : 3.8, fill: c.paper, stroke: pen, width: fort ? 1.05 : 0.8 },
      ];
      if (fort) {
        cmds.push({ type: "circle", cx: 0, cy: 0, r: 4.1, fill: "none", stroke: c.trim, width: 0.6, opacity: 0.7 });
      }
      cmds.push({ type: "circle", cx: 0, cy: 0, r: fort ? 3.2 : 2.1, fill: fort ? c.trim : pen, stroke: "none" });
      return withMeta(cmds, s, null);
    }

    if (c.elevation) {
      if (fort) {
        return withMeta(
          [
            { type: "path", d: m.elevDiamondHalo, fill: c.paper, fillOpacity: 0.92, stroke: "none" },
            { type: "path", d: m.elevDiamond, fill: c.paper, stroke: pen, width: 1.35 },
            { type: "circle", cx: 0, cy: 0, r: 2.5, fill: c.trim, stroke: "none" },
          ],
          s,
          null,
        );
      }
      return withMeta(
        [
          { type: "circle", cx: 0, cy: 0, r: 5.0, fill: c.paper, fillOpacity: 0.9, stroke: "none" },
          { type: "circle", cx: 0, cy: 0, r: 3.6, fill: c.paper, stroke: pen, width: 1.2 },
          { type: "circle", cx: 0, cy: 0, r: 1.5, fill: pen, stroke: "none" },
        ],
        s,
        null,
      );
    }

    if (!c.modern && !survey) {
      if (kind === "capital") return pictorialMarkerCommands(c, "capital", 0.92 * s);
      if (kind === "fortress") return pictorialMarkerCommands(c, "keep", 0.88 * s);
      if (kind === "city") return pictorialMarkerCommands(c, "cityMark", (fort ? 1.05 : 0.85) * s);
      if (kind === "port") return pictorialMarkerCommands(c, "portMark", (fort ? 1.05 : 0.88) * s);
      if (kind === "ruin") return pictorialMarkerCommands(c, "ruinMark", (fort ? 1.0 : 0.86) * s);
      if (kind === "temple") return pictorialMarkerCommands(c, "templeMark", (fort ? 0.96 : 0.84) * s);
      if (kind === "camp") return pictorialMarkerCommands(c, "campMark", (fort ? 1.0 : 0.85) * s);
      if (kind === "battlefield") return pictorialMarkerCommands(c, "battleMark", (fort ? 1.0 : 0.85) * s);
      if (kind === "pass") return pictorialMarkerCommands(c, "passMark", (fort ? 1.05 : 0.9) * s);
      if (fort) return pictorialMarkerCommands(c, "keep", 0.88 * s);
    }

    if (c.modern && !survey) {
      if (kind === "capital") {
        return withMeta(
          [
            { type: "circle", cx: 0, cy: 0, r: 6.2, fill: c.paper, stroke: pen, width: 1.35 },
            { type: "circle", cx: 0, cy: 0, r: 3.6, fill: "none", stroke: c.trim, width: 0.75 },
            { type: "circle", cx: 0, cy: 0, r: 1.85, fill: pen, stroke: "none" },
          ],
          s,
          null,
        );
      }
      if (kind === "fortress") {
        return withMeta(
          [
            { type: "path", d: m.modernFortress, fill: c.paper, stroke: pen, width: 1.3 },
            { type: "circle", cx: 0, cy: 0, r: 1.8, fill: pen, stroke: "none" },
          ],
          s,
          null,
        );
      }
      if (kind === "port") {
        return withMeta(
          [
            { type: "circle", cx: 0, cy: 0, r: fort ? 5.2 : 3.8, fill: c.paper, stroke: c.water, width: 1.35 },
            { type: "circle", cx: 0, cy: 0, r: fort ? 2.1 : 1.5, fill: c.water, stroke: "none" },
          ],
          s,
          null,
        );
      }
      if (kind === "ruin") {
        return withMeta(
          [
            { type: "rect", x: -4.0, y: -4.0, w: 8, h: 8, fill: c.paper, fillOpacity: 0.85, stroke: c.trim, width: 1.1, dash: [2.4, 1.6] },
            { type: "circle", cx: 0, cy: 0, r: 1.2, fill: c.trim, stroke: "none" },
          ],
          s,
          null,
        );
      }
      if (kind === "battlefield") {
        return withMeta(
          [
            { type: "circle", cx: 0, cy: 0, r: 5.2, fill: c.paper, fillOpacity: 0.84, stroke: "none" },
            { type: "path", d: m.modernBattle, fill: "none", stroke: pen, width: 1.35, cap: "round" },
          ],
          s,
          null,
        );
      }
      if (kind === "pass") {
        return withMeta(
          [
            { type: "circle", cx: 0, cy: 0, r: 5.0, fill: c.paper, fillOpacity: 0.82, stroke: "none" },
            { type: "path", d: m.modernPass, fill: "none", stroke: pen, width: 1.2, cap: "round" },
          ],
          s,
          null,
        );
      }
      if (kind === "camp") {
        return withMeta(
          [{ type: "path", d: m.modernCamp, fill: c.paper, stroke: pen, width: 1.2, join: "round" }],
          s,
          null,
        );
      }
      if (kind === "temple") {
        return withMeta(
          [
            { type: "circle", cx: 0, cy: 0, r: fort ? 5.2 : 4.0, fill: c.paper, stroke: c.trim, width: 1.25 },
            { type: "path", d: m.modernTempleCross, fill: "none", stroke: pen, width: 1.05 },
          ],
          s,
          null,
        );
      }
    }

    // Default settlement dot (town, village, landmark, survey, or generic)
    const cmds = [
      { type: "circle", cx: 0, cy: 0, r: fort ? 5.2 : 3.3, fill: pen, stroke: c.paper, width: 1.5 },
    ];
    if (fort) {
      cmds.push({ type: "circle", cx: 0, cy: 0, r: 1.9, fill: c.paper, stroke: "none" });
    }
    return withMeta(cmds, s, null);
  }

  // Unified zoomed detail landmark marker descriptors (shared by SVG and Canvas2D).
  function detailMarkerCommands(c, kind = "town", opts = {}) {
    const hover = !!opts.hover;
    const s = opts.s ?? 1;
    const pen = hover ? c.trim : c.pen;
    const m = SYM_DEFS.markers;

    if (c.star) {
      return withMeta(
        [
          { type: "circle", cx: 0, cy: 0, r: 2.7, fill: c.paper, stroke: c.trim, width: 0.75 },
          { type: "circle", cx: 0, cy: 0, r: 1.25, fill: c.trim, stroke: "none" },
        ],
        s,
        null,
      );
    }
    if (kind === "fort") {
      return withMeta(
        [
          { type: "rect", x: -2.6, y: -2.6, w: 5.2, h: 5.2, fill: c.paper, stroke: pen, width: 0.95 },
          { type: "circle", cx: 0, cy: 0, r: 1.1, fill: c.trim, stroke: "none" },
        ],
        s,
        null,
      );
    }
    if (kind === "ruin") {
      return withMeta(
        [{ type: "circle", cx: 0, cy: 0, r: 2.5, fill: c.paper, stroke: c.trim, width: 0.95, dash: [1.8, 1.2] }],
        s,
        null,
      );
    }
    if (kind === "port") {
      return withMeta(
        [{ type: "circle", cx: 0, cy: 0, r: 2.6, fill: c.water, stroke: c.paper, width: 1.1 }],
        s,
        null,
      );
    }
    if (kind === "bridge" || kind === "pass") {
      return withMeta(
        [{ type: "path", d: m.detailBridge, fill: "none", stroke: pen, width: 1.05, cap: "round" }],
        s,
        null,
      );
    }
    if (kind === "estimate") {
      return withMeta(
        [{ type: "circle", cx: 0, cy: 0, r: 2.1, fill: c.paper, stroke: pen, width: 0.8, dash: [1.5, 1.2], opacity: 0.82 }],
        s,
        null,
      );
    }
    if (kind === "town") {
      return withMeta(
        [
          { type: "circle", cx: 0, cy: 0, r: 2.9, fill: c.paper, stroke: pen, width: 1.05 },
          { type: "circle", cx: 0, cy: 0, r: 1.25, fill: pen, stroke: "none" },
        ],
        s,
        null,
      );
    }
    return withMeta(
      [{ type: "circle", cx: 0, cy: 0, r: 2.2, fill: pen, stroke: c.paper, width: 1.1, opacity: 0.88 }],
      s,
      null,
    );
  }

  function cmdAttrs(cmd) {
    let a = `fill="${cmd.fill ?? "none"}"`;
    if (cmd.fillOpacity != null && cmd.fillOpacity !== 1) a += ` fill-opacity="${round(cmd.fillOpacity)}"`;
    if (cmd.stroke && cmd.stroke !== "none") {
      a += ` stroke="${cmd.stroke}"`;
      if (cmd.width != null) a += ` stroke-width="${round(cmd.width)}"`;
      if (cmd.strokeOpacity != null && cmd.strokeOpacity !== 1) a += ` stroke-opacity="${round(cmd.strokeOpacity)}"`;
      if (cmd.dash && cmd.dash.length) a += ` stroke-dasharray="${cmd.dash.map(round).join(" ")}"`;
      if (cmd.cap) a += ` stroke-linecap="${cmd.cap}"`;
      if (cmd.join) a += ` stroke-linejoin="${cmd.join}"`;
    } else {
      a += ' stroke="none"';
    }
    if (cmd.opacity != null && cmd.opacity !== 1) a += ` opacity="${round(cmd.opacity)}"`;
    return a;
  }

  // Render any descriptor command list directly to SVG elements.
  function commandsToSVG(cmds, groupAttrs = "", tx = 0, ty = 0) {
    if (!cmds || !cmds.length) return "";
    const needsGroupTransform =
      (tx !== 0 || ty !== 0) && cmds.some((cmd) => cmd.type === "path" || cmd.type === "poly");
    const ox = needsGroupTransform ? 0 : tx;
    const oy = needsGroupTransform ? 0 : ty;
    let body = "";
    for (let i = 0; i < cmds.length; i++) {
      const cmd = cmds[i];
      const attrs = cmdAttrs(cmd);
      if (cmd.type === "path") {
        body += path(cmd.d, attrs);
      } else if (cmd.type === "circle") {
        body += circle(cmd.cx + ox, cmd.cy + oy, cmd.r, attrs);
      } else if (cmd.type === "rect") {
        body += rect(cmd.x + ox, cmd.y + oy, cmd.w, cmd.h, (cmd.rx ? `rx="${round(cmd.rx)}" ` : "") + attrs);
      } else if (cmd.type === "line") {
        body += `<line x1="${round(cmd.x1 + ox)}" y1="${round(cmd.y1 + oy)}" x2="${round(cmd.x2 + ox)}" y2="${round(cmd.y2 + oy)}" ${attrs}/>`;
      } else if (cmd.type === "poly") {
        const tag = cmd.closed === false ? "polyline" : "polygon";
        const pts = cmd.pts.map((p) => round(p[0] + ox) + "," + round(p[1] + oy)).join(" ");
        body += `<${tag} points="${pts}" ${attrs}/>`;
      }
    }
    if (needsGroupTransform) {
      const tf = `transform="translate(${round(tx)} ${round(ty)})"`;
      return group(groupAttrs ? `${groupAttrs} ${tf}` : tf, body);
    }
    return groupAttrs ? group(groupAttrs, body) : body;
  }

  // Individual SVG symbol builders (all driven from the single shared command descriptors)
  const peak = (c, kind) => commandsToSVG(peakCommands(c, kind), `id="peak${kind}"`);
  const hill = (c, kind) => commandsToSVG(hillCommands(c, kind), `id="hill${kind}"`);
  const tree = (c, kind) => commandsToSVG(treeCommands(c, kind), `id="tree${kind}"`);
  const ship = (c) => commandsToSVG(shipCommands(c), 'id="ship"');
  const steamer = (c) => commandsToSVG(steamerCommands(c), 'id="steamer"');
  const keep = (c) => commandsToSVG(keepCommands(c), 'id="keep"');
  const capital = (c) => commandsToSVG(capitalCommands(c), 'id="capital"');

  function symbols(c) {
    let out = "";
    for (let i = 0; i < SYM_DEFS.peaks.length; i++) out += peak(c, i);
    for (let i = 0; i < SYM_DEFS.hills.length; i++) out += hill(c, i);
    for (let i = 0; i < SYM_DEFS.trees.length; i++) out += tree(c, i);
    const markIds = ["keep", "capital", "cityMark", "portMark", "ruinMark", "templeMark", "campMark", "battleMark", "passMark"];
    for (const id of markIds) {
      out += commandsToSVG(pictorialMarkerCommands(c, id), `id="${id}"`);
    }
    out += ship(c);
    out += steamer(c);
    out += path(SYM_DEFS.wave, `id="wave" fill="none" stroke="${c.water}" stroke-width=".7"`);
    out += path(SYM_DEFS.grass, `id="grass" stroke="${c.green}" stroke-width=".6"`);
    return out;
  }

  symbols.SYM_DEFS = SYM_DEFS;
  symbols.commandsToSVG = commandsToSVG;
  symbols.peakCommands = peakCommands;
  symbols.hillCommands = hillCommands;
  symbols.treeCommands = treeCommands;
  symbols.shipCommands = shipCommands;
  symbols.steamerCommands = steamerCommands;
  symbols.keepCommands = keepCommands;
  symbols.capitalCommands = capitalCommands;
  symbols.pictorialMarkerCommands = pictorialMarkerCommands;
  symbols.settlementMarkerCommands = settlementMarkerCommands;
  symbols.detailMarkerCommands = detailMarkerCommands;
  symbols.waveCommands = waveCommands;
  symbols.grassCommands = grassCommands;
  symbols.peak = peak;
  symbols.hill = hill;
  symbols.tree = tree;
  symbols.ship = ship;
  symbols.steamer = steamer;
  symbols.keep = keep;
  symbols.capital = capital;

  return symbols;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasSymbols;
