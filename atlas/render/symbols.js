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
    const hatchW = c.ink ? ".46" : ".40";
    const outlineW = c.ink ? ".78" : ".72";
    const spineW = c.ink ? ".56" : ".44";
    const specs = [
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
      // 6: Rolling foothill (for outer ridge flanks — no harsh snow cap!)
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
    ];
    return specs
      .map((s, i) =>
        group(
          `id="peak${i}" stroke="${c.pen}" stroke-linejoin="round"`,
          path(s.ridge, `fill="${c.peak}" stroke-width="${outlineW}"`) +
            path(s.shade, `fill="${c.shadow}" stroke="none"`) +
            path(s.spine, `fill="none" stroke-width="${spineW}"`) +
            path(s.hatch, `stroke-width="${hatchW}" fill="none" opacity="${c.ink ? 0.94 : 0.78}"`) +
            (s.cap ? path(s.cap, `fill="${snow}" stroke="none"`) : ""),
        ),
      )
      .join("");
  }

  function hillVariants(c) {
    const fill = c.ink ? "#ffffff" : c.landCenter || c.peak;
    const shade = c.ink ? "#e8e8e8" : c.shadow;
    const specs = [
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
    ];
    return specs
      .map((s, i) =>
        group(
          `id="hill${i}" stroke="${c.pen}" stroke-linejoin="round" stroke-linecap="round"`,
          path(s.dome, `fill="${fill}" stroke-width=".58" opacity="${c.ink ? 0.92 : 0.88}"`) +
            path(s.shade, `fill="${shade}" stroke="none" opacity="${c.ink ? 0.65 : 0.42}"`) +
            path(s.hatch, `fill="none" stroke-width=".36" opacity="${c.ink ? 0.68 : 0.56}"`),
        ),
      )
      .join("");
  }

  function treeVariants(c) {
    const fol = (i) => c.foliage[i % c.foliage.length];
    const sw = c.ink ? ".45" : ".52";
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
          `id="tree${i}" stroke="${c.bark}" stroke-width="${sw}" stroke-linejoin="round"`,
          path("M0 1V-3M-2 1L2 1", 'stroke-width=".68"') +
            path(s.crown, `fill="${fol(i)}"`) +
            path(s.detail, `fill="none" stroke-width="${c.ink ? ".46" : ".52"}"`),
        ),
      )
      .join("");
  }

  function symbols(c) {
    const keep = group(
      `id="keep" stroke="${c.pen}" stroke-width=".8" fill="${c.paper}"`,
      path("M-4 1V-9L0 -13L4 -9V1ZM-7 -6H7V1H-7Z") +
        path(
          "M-3 -10L0 -15L3 -10ZM-8 -8H-4V1H-8ZM4 -8H8V1H4ZM-9 -8L-6 -12L-3 -8ZM3 -8L6 -12L9 -8ZM-2 1V-2Q0 -5 2 -2V1Z",
          `fill="${c.trim}"`,
        ) +
        path("M0 -10V-7M-6 -6V-4M6 -6V-4", 'stroke-width="1.3"'),
    );
    const capital = group(
      `id="capital" stroke="${c.pen}" stroke-width=".82" fill="${c.paper}"`,
      path("M-10 1V-6H-6V-11L-3 -14L0 -17L3 -14L6 -11V-6H10V1Z") +
        path(
          "M-4 -11L0 -18L4 -11ZM-10 -6L-8 -10L-6 -6ZM6 -6L8 -10L10 -6ZM-2.2 1V-3Q0 -6 2.2 -3V1Z",
          `fill="${c.trim}"`,
        ) +
        path("M0 -18V-21M0 -21L4 -19.5L0 -18M-6 -5V-2M6 -5V-2", 'stroke-width=".9"'),
    );
    const cityMark = group(
      `id="cityMark" stroke="${c.pen}" stroke-linejoin="round"`,
      circle(0, 0, 5.2, `fill="${c.paper}" stroke-width="1.15"`) +
        circle(0, 0, 3.3, `fill="none" stroke-width=".6"`) +
        circle(0, 0, 1.5, `fill="${c.trim}" stroke="none"`),
    );
    const portMark = group(
      `id="portMark" stroke="${c.pen}" stroke-linejoin="round"`,
      circle(0, 0, 5.0, `fill="${c.paper}" stroke="${c.water}" stroke-width="1.15"`) +
        path("M0 -3V2.8M-2.2 -1.2H2.2M-2.8 1.2Q0 3.8 2.8 1.2", `fill="none" stroke="${c.water}" stroke-width=".85"`),
    );
    const ruinMark = group(
      `id="ruinMark" stroke="${c.pen}" stroke-linejoin="round"`,
      path("M-5 1H5M-3.6 1V-6.5L-1.6 -5.2V1M1.2 1V-8.2L3.4 -6.6V1", `fill="${c.paper}" stroke-width=".8"`) +
        path("M-4.6 -8.5L-1.8 -7.2M0.8 -9.5L3.8 -8.2", `fill="none" stroke="${c.trim}" stroke-width=".65"`),
    );
    const templeMark = group(
      `id="templeMark" stroke="${c.pen}" stroke-linejoin="round"`,
      path("M-5 1H5V-3Q5 -8 0 -10Q-5 -8 -5 -3Z", `fill="${c.paper}" stroke-width=".82"`) +
        path("M0 -10V-14M-2 -12H2M-1.5 1V-2.5Q0 -4 1.5 -2.5V1", `fill="none" stroke="${c.trim}" stroke-width=".85"`),
    );
    const campMark = group(
      `id="campMark" stroke="${c.pen}" stroke-linejoin="round"`,
      path("M-6.5 1L0 -9.5L6.5 1Z", `fill="${c.paper}" stroke-width=".82"`) +
        path("M0 -9.5L2.2 1H-2.2Z", `fill="${c.trim}" stroke="none"`) +
        path("M0 -9.5V-12.5M0 -12.5L3.5 -11L0 -10", `fill="none" stroke="${c.trim}" stroke-width=".75"`),
    );
    const battleMark = group(
      `id="battleMark" stroke="${c.pen}" stroke-linecap="round"`,
      path("M-5 -5L5 5M5 -5L-5 5", 'stroke-width="1.25"') +
        path("M-5.5 2.5L-2.5 5.5M5.5 2.5L2.5 5.5", `stroke="${c.trim}" stroke-width="1.0"`),
    );
    const passMark = group(
      `id="passMark" stroke="${c.pen}" stroke-linecap="round" fill="none"`,
      path("M-4.5 -3.8Q-1.2 0 -4.5 3.8M4.5 -3.8Q1.2 0 4.5 3.8", 'stroke-width="1.15"'),
    );
    return (
      peakVariants(c) +
      hillVariants(c) +
      treeVariants(c) +
      keep +
      capital +
      cityMark +
      portMark +
      ruinMark +
      templeMark +
      campMark +
      battleMark +
      passMark +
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
