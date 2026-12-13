const AtlasSymbols = ((base) => {
  const { circle, group, path, round } = base;

  function caravel(c) {
    // Classic antique-atlas three-masted caravel silhouette (fits fantasy & sci-fantasy worlds).
    const hull = path(
      "M-46 -11Q-40 -22 -30 -18Q-10 -12 18 -14Q34 -16 48 -24Q46 -11 35 2L28 8L-30 8Q-42 4 -46 -11Z",
      `fill="${c.trim}"`,
    );
    const mainsail =
      path("M-18 -58Q5 -54 20 -58Q30 -36 18 -18Q2 -12 -20 -18Q-9 -37 -18 -58Z", `fill="${c.paper}"`) +
      path("M-6 -56Q5 -35 -6 -16M6 -56Q16 -35 6 -16", `stroke="${c.trim}" stroke-width=".75" fill="none"`);
    const foresail = path(
      "M-34 -42Q-20 -40 -12 -43Q-6 -29 -13 -19Q-24 -16 -35 -20Q-27 -30 -34 -42Z",
      `fill="${c.paper}"`,
    );
    const lateen = path("M18 -46L39 -23Q28 -17 18 -20Z", `fill="${c.paper}"`);
    return group(
      `stroke="${c.pen}" fill="none" stroke-width="1" stroke-linejoin="round"`,
      path("M0 -68V2M-24 -52V2M22 -52V2M-44 -14L-54 -20M-22 -58L22 -58M-36 -43L-11 -43M17 -48L42 -22") +
        path("M0 -68Q12 -74 22 -67L14 -64L0 -63Z", `fill="${c.trim}"`) +
        foresail +
        lateen +
        mainsail +
        hull +
        path("M-40 -6Q-10 -1 37 -8", `stroke="${c.paper}" stroke-width=".65"`) +
        path(
          "M-58 11q7 -4 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0M-34 16q7 -3.5 14 0t14 0t14 0t14 0M-14 21h28",
          'stroke-width=".7"',
        ),
    );
  }

  function peakVariants(c) {
    const snow = c.snow || "#faf2dd";
    const specs = [
      // 0: Classic tall alpine peak
      {
        ridge: "M-22,1L-15,-4L-10,-11L-6,-12L-1,-21L4,-16L9,-13L13,-7L19,-2L24,1",
        shade: "M-1,-21L4,-16L9,-13L13,-7L19,-2L24,1L9,-1L1,0L3,-6L-1,-8L1,-14Z",
        spine: "M-1,-21L1,-14L-1,-8L3,-6L1,0M-10,-11L-7,-8L-15,-2M-6,-12L-3,-16L-6,-8L-10,-3",
        hatch: "M2,-16l5,5M3,-13l8,8M2,-10l10,9M2,-7l7,7M10,-10l6,7M-12,-2l4,-4",
        cap: "M-1,-20.2L3.6,-15.6L1.5,-13.5L-0.5,-15L-2.5,-13.5L-4.5,-14.5Z",
      },
      // 1: Twin-summit crag
      {
        ridge: "M-23,1L-16,-5L-11,-14L-7,-17L-3,-12L2,-20L7,-15L12,-10L18,-3L23,1",
        shade: "M2,-20L7,-15L12,-10L18,-3L23,1L10,-1L3,0L4,-7L1,-11ZM-7,-17L-3,-12L-5,-5L-9,-2L-7,-9Z",
        spine: "M2,-20L1,-11L4,-7L3,0M-7,-17L-7,-9L-9,-2M-16,-5L-11,-9",
        hatch: "M4,-15l6,6M4,-11l9,8M5,-7l7,7M11,-9l6,6M-6,-13l3,4",
        cap: "M2,-19.2L5.5,-15.5L3.2,-14L1.6,-15.2L-0.4,-14.2Z",
      },
      // 2: Steep horn peak
      {
        ridge: "M-19,1L-12,-5L-6,-13L1,-23L6,-14L11,-9L16,-3L21,1",
        shade: "M1,-23L6,-14L11,-9L16,-3L21,1L7,-1L0,0L2,-8L-1,-13Z",
        spine: "M1,-23L-1,-13L2,-8L0,0M-6,-13L-4,-7L-10,-2",
        hatch: "M2,-17l5,6M2,-13l8,8M3,-9l9,8M4,-5l5,5M-9,-3l3,-4",
        cap: "M1,-22.1L4.6,-16.2L2,-15L0.4,-16.8L-2.2,-15.4Z",
      },
      // 3: Broad shouldered massif
      {
        ridge: "M-25,1L-18,-3L-13,-9L-7,-11L-2,-17L4,-16L10,-11L16,-6L22,-2L26,1",
        shade: "M-2,-17L4,-16L10,-11L16,-6L22,-2L26,1L12,-1L2,0L3,-6L-1,-9L0,-13Z",
        spine: "M-2,-17L0,-13L-1,-9L3,-6L2,0M-13,-9L-9,-5L-16,-1M4,-16L7,-10L12,-4",
        hatch: "M4,-14l6,6M3,-10l10,8M3,-7l9,7M11,-8l7,6M-11,-3l4,-3",
        cap: "M-2,-16.2L3.5,-15.3L1.5,-13L-0.5,-14L-3.5,-13Z",
      },
      // 4: Left-leaning weathered crest
      {
        ridge: "M-21,1L-14,-7L-8,-15L-3,-19L3,-14L9,-9L15,-4L22,1",
        shade: "M-3,-19L3,-14L9,-9L15,-4L22,1L9,0L0,0L1,-7L-2,-12Z",
        spine: "M-3,-19L-2,-12L1,-7L0,0M-14,-7L-10,-3",
        hatch: "M0,-15l6,6M0,-11l9,8M1,-7l9,7M9,-8l6,6M-11,-4l4,-4",
        cap: "M-3,-18.2L1.5,-14.6L-0.8,-13.4L-2.5,-14.6L-5.5,-13.8Z",
      },
      // 5: Asymmetric sharp ridge
      {
        ridge: "M-22,1L-13,-4L-5,-11L3,-20L8,-13L14,-7L20,-1L23,1",
        shade: "M3,-20L8,-13L14,-7L20,-1L23,1L11,0L4,0L5,-7L2,-13Z",
        spine: "M3,-20L2,-13L5,-7L4,0M-5,-11L-2,-6L-9,-1",
        hatch: "M5,-15l6,6M5,-11l9,8M6,-7l8,7M12,-7l5,5",
        cap: "M3,-19.2L6.8,-14.4L4.2,-13.6L2.5,-15.2L0.2,-14.2Z",
      },
      // 6: Rolling foothill (for outer ridge flanks — no harsh snow cap!)
      {
        ridge: "M-19,1Q-11,-8 -2,-11Q6,-10 13,-4L20,1",
        shade: "M-2,-11Q6,-10 13,-4L20,1L6,0L-1,0Q1,-5 -2,-11Z",
        spine: "M-2,-11Q1,-5 -1,0",
        hatch: "M1,-8l5,5M2,-5l7,5M7,-5l6,5",
        cap: "",
      },
      // 7: Soft twin foothill (outer flank)
      {
        ridge: "M-21,1Q-13,-7 -7,-9Q-2,-8 2,-12Q9,-9 15,-3L21,1",
        shade: "M2,-12Q9,-9 15,-3L21,1L8,0L2,0Q4,-5 2,-12Z",
        spine: "M2,-12Q4,-5 2,0M-7,-9Q-6,-4 -8,0",
        hatch: "M4,-9l6,5M5,-5l7,5M-5,-6l3,3",
        cap: "",
      },
    ];
    return specs
      .map((s, i) =>
        group(
          `id="peak${i}" stroke="${c.pen}" stroke-linejoin="round"`,
          path(s.ridge, `fill="${c.peak}" stroke-width=".74"`) +
            path(s.shade, `fill="${c.shadow}" stroke="none"`) +
            path(s.spine, 'fill="none" stroke-width=".48"') +
            path(s.hatch, 'stroke-width=".4" fill="none"') +
            (s.cap ? path(s.cap, `fill="${snow}" stroke="none"`) : ""),
        ),
      )
      .join("");
  }

  function treeVariants(c) {
    const fol = (i) => c.foliage[i % c.foliage.length];
    const specs = [
      // 0: Tall spruce pine
      {
        crown: "M0 -15L-2.5 -9L-1.4 -9L-4.2 -4.5L-2.2 -4.5L-5.2 -1Q0 1.2 5.2 -1L2.2 -4.5L4.2 -4.5L1.4 -9L2.5 -9Z",
        detail: "M0 -12L.4 -1M0 -7.5L2 -6M0 -4.5L3.2 -2.5M-1 -2.2L-2.4 -1",
      },
      // 1: Narrow alpine fir
      {
        crown: "M0 -16L-2 -10L-1 -10L-3.2 -5.5L-1.7 -5.5L-4 -1Q0 .8 4 -1L1.7 -5.5L3.2 -5.5L1 -10L2 -10Z",
        detail: "M0 -13V-1M0 -8L1.6 -6.8M0 -4.5L2.5 -3",
      },
      // 2: Full rounded oak
      {
        crown: "M-3.5 -1Q-7.5 -2.2 -5.4 -6.4Q-6.2 -9.8 -2.8 -10.8Q-.5 -14.2 3 -12Q6.8 -10.8 5.4 -7.5Q8.2 -4 5 -2.6Q3.5 1 -3.5 -1Z",
        detail: "M-3 -4.2Q0 -1.2 2.4 -5.2M4.4 -7.6L1.2 -5.8M4.2 -4.5L1.2 -2.2M0 0V-3",
      },
      // 3: Broad pine cluster
      {
        crown: "M-1 -13.5L-3.8 -7.5L-2.4 -7.5L-5.6 -1.4Q0 .8 5.8 -1.2L3.4 -6.2L4.2 -6.2L1.5 -11.5L-.2 -8.2Z",
        detail: "M-1 -10.5L-.8 -1.2M1.5 -8.5L2.2 -1.5M-1 -5.2L1.8 -3.5",
      },
      // 4: Billowing woodland oak
      {
        crown: "M-4.2 -1.2Q-7.2 -3.4 -4.6 -6.8Q-4.8 -10.6 -.8 -11.4Q2.2 -13.4 4.8 -10Q7.8 -8.2 6 -4.4Q7 -1.4 2.8 -.8Q-.4 .8 -4.2 -1.2Z",
        detail: "M-2.2 -5Q1 -2.8 3.6 -6M3.8 -3.4L1 -1.8M-.5 0V-3.2",
      },
      // 5: Windswept cedar / pine
      {
        crown: "M.6 -14.5L-2.6 -8.8L-1.2 -8.5L-4.5 -4L-2 -3.8L-4.8 -.8Q.5 1 5.4 -1.2L2.6 -4.6L4.2 -5L1.8 -9.2L2.8 -9.4Z",
        detail: "M.5 -11.5L.8 -1.2M.6 -6.8L2.8 -5.4M.6 -3.8L3.4 -2",
      },
      // 6: Double broadleaf copse
      {
        crown: "M-5.2 -1Q-7.8 -3.2 -5.5 -6.2Q-4.5 -9.5 -1.4 -8.8Q.6 -12 3.8 -10.4Q7.2 -9 5.8 -5.2Q7.6 -2.2 4.2 -1Q0 .8 -5.2 -1Z",
        detail: "M-3.4 -4.2Q-1.4 -2.2 .4 -4.6M2.8 -6.8L1 -4.4M3.5 -3.6L1.4 -1.8",
      },
      // 7: Compact young pine
      {
        crown: "M0 -12L-2.4 -7.2L-1.4 -7.2L-4.2 -1.2Q0 .8 4.2 -1.2L1.4 -7.2L2.4 -7.2Z",
        detail: "M0 -9.5V-1.2M0 -5.4L2.2 -3.4",
      },
    ];
    return specs
      .map((s, i) =>
        group(
          `id="tree${i}" stroke="${c.bark}" stroke-width=".54" stroke-linejoin="round"`,
          path("M0 1V-3M-2 1L2 1", 'stroke-width=".75"') +
            path(s.crown, `fill="${fol(i)}"`) +
            path(s.detail, 'fill="none" stroke-width=".55"'),
        ),
      )
      .join("");
  }

  function symbols(c) {
    const keep = group(
      `id="keep" stroke="${c.pen}" stroke-width=".82" fill="${c.paper}"`,
      path("M-4 1V-9L0 -13L4 -9V1ZM-7 -6H7V1H-7Z") +
        path(
          "M-3 -10L0 -15L3 -10ZM-8 -8H-4V1H-8ZM4 -8H8V1H4ZM-9 -8L-6 -12L-3 -8ZM3 -8L6 -12L9 -8ZM-2 1V-2Q0 -5 2 -2V1Z",
          `fill="${c.trim}"`,
        ) +
        path("M0 -10V-7M-6 -6V-4M6 -6V-4", 'stroke-width="1.35"'),
    );
    return (
      peakVariants(c) +
      treeVariants(c) +
      keep +
      group('id="ship"', caravel(c)) +
      path(
        "M-9 0q3 -3 6 0t6 0t6 0M-5 3q2 -2 5 0t5 0",
        `id="wave" fill="none" stroke="${c.water}" stroke-width=".7"`,
      ) +
      path("M-3 0l-2 -3M0 0l-1 -5M2 0l1 -3M-6 1h12", `id="grass" stroke="${c.green}" stroke-width=".6"`)
    );
  }

  return symbols;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasSymbols;
