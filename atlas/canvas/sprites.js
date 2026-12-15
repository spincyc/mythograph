// Module 2/9: Full copperplate symbol parity via AtlasSymbols Path2D vectors & HiDPI sprite atlases.
((AC) => {
  const { symbolsMod, execCommands, onClearCaches } = AC;

  // Bounded LRU style-keyed HiDPI supersampled offscreen sprite atlases (4×–6×) with deterministic canvas teardown.
  const SPRITE_ATLAS_MAX = 6;
  const styleIdMap = new WeakMap();
  let nextStyleId = 1;
  const spriteAtlasCache = new Map();

  // Tile geometry [originX, originY, width, height] sized generously around AtlasSymbols SYM_DEFS coordinates.
  const PEAK_BOX = [30, 28, 60, 32]; // peaks span x∈[-27..27], y∈[-23..1]
  const TREE_BOX = [12, 19, 24, 24]; // trees span x∈[-8..8.2], y∈[-16..1.2]
  const HILL_BOX = [24, 16, 48, 20]; // hills span x∈[-22..21], y∈[-9..1]

  function getStyleUid(c) {
    let id = styleIdMap.get(c);
    if (!id) {
      id = nextStyleId++;
      styleIdMap.set(c, id);
    }
    return id;
  }

  function releaseAtlas(atlas) {
    if (!atlas) return;
    for (const arr of [atlas.peaks, atlas.trees, atlas.hills]) {
      if (!arr) continue;
      for (let i = 0; i < arr.length; i++) {
        if (arr[i]) {
          arr[i].width = 0;
          arr[i].height = 0;
          arr[i] = null;
        }
      }
    }
  }

  onClearCaches(() => {
    for (const atlas of spriteAtlasCache.values()) releaseAtlas(atlas);
    spriteAtlasCache.clear();
  });

  function drawPeak(ctx, c, x, y, s, k, flank) {
    const cmds = symbolsMod.peakCommands(c, k, 1, flank);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    execCommands(ctx, cmds, 1);
    ctx.restore();
  }

  function drawHill(ctx, c, x, y, s, k) {
    const cmds = symbolsMod.hillCommands(c, k, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    execCommands(ctx, cmds, 1);
    ctx.restore();
  }

  function drawTree(ctx, c, x, y, s, k) {
    const cmds = symbolsMod.treeCommands(c, k, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    execCommands(ctx, cmds, 1);
    ctx.restore();
  }

  function drawKeep(ctx, c, x, y, s = 1) {
    const cmds = symbolsMod.keepCommands(c, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    execCommands(ctx, cmds, 1);
    ctx.restore();
  }

  function drawCapital(ctx, c, x, y, s = 1) {
    const cmds = symbolsMod.capitalCommands(c, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    execCommands(ctx, cmds, 1);
    ctx.restore();
  }

  function drawShip(ctx, c, x, y, s = 1) {
    const cmds = symbolsMod.shipCommands(c, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    execCommands(ctx, cmds, 1);
    ctx.restore();
  }

  function drawSteamer(ctx, c, x, y, s = 1) {
    const cmds =
      typeof symbolsMod.steamerCommands === "function"
        ? symbolsMod.steamerCommands(c, 1)
        : symbolsMod.shipCommands(c, 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    execCommands(ctx, cmds, 1);
    ctx.restore();
  }

  function getGlyphSprites(c, oversample = 4) {
    const key = `${getStyleUid(c)}|${oversample}`;
    const hit = spriteAtlasCache.get(key);
    if (hit) {
      // Promote to MRU
      spriteAtlasCache.delete(key);
      spriteAtlasCache.set(key, hit);
      return hit;
    }
    while (spriteAtlasCache.size >= SPRITE_ATLAS_MAX) {
      const oldestKey = spriteAtlasCache.keys().next().value;
      const oldest = spriteAtlasCache.get(oldestKey);
      spriteAtlasCache.delete(oldestKey);
      releaseAtlas(oldest);
    }

    const peakCount = symbolsMod?.SYM_DEFS?.peaks?.length || 8;
    const peaks = new Array(peakCount);
    for (let k = 0; k < peakCount; k++) {
      const cv = document.createElement("canvas");
      cv.width = PEAK_BOX[2] * oversample;
      cv.height = PEAK_BOX[3] * oversample;
      const sctx = cv.getContext("2d");
      sctx.scale(oversample, oversample);
      drawPeak(sctx, c, PEAK_BOX[0], PEAK_BOX[1], 1, k);
      peaks[k] = cv;
    }

    const treeCount = symbolsMod?.SYM_DEFS?.trees?.length || 8;
    const trees = new Array(treeCount);
    for (let k = 0; k < treeCount; k++) {
      const cv = document.createElement("canvas");
      cv.width = TREE_BOX[2] * oversample;
      cv.height = TREE_BOX[3] * oversample;
      const sctx = cv.getContext("2d");
      sctx.scale(oversample, oversample);
      drawTree(sctx, c, TREE_BOX[0], TREE_BOX[1], 1, k);
      trees[k] = cv;
    }

    const hillCount = symbolsMod?.SYM_DEFS?.hills?.length || 4;
    const hills = new Array(hillCount);
    for (let k = 0; k < hillCount; k++) {
      const cv = document.createElement("canvas");
      cv.width = HILL_BOX[2] * oversample;
      cv.height = HILL_BOX[3] * oversample;
      const sctx = cv.getContext("2d");
      sctx.scale(oversample, oversample);
      drawHill(sctx, c, HILL_BOX[0], HILL_BOX[1], 1, k);
      hills[k] = cv;
    }

    const atlas = {
      peaks,
      trees,
      hills,
      oversample,
      peakBox: PEAK_BOX,
      treeBox: TREE_BOX,
      hillBox: HILL_BOX,
    };
    spriteAtlasCache.set(key, atlas);
    return atlas;
  }

  AC.drawPeak = drawPeak;
  AC.drawHill = drawHill;
  AC.drawTree = drawTree;
  AC.drawKeep = drawKeep;
  AC.drawCapital = drawCapital;
  AC.drawShip = drawShip;
  AC.drawSteamer = drawSteamer;
  AC.getGlyphSprites = getGlyphSprites;
})(_AtlasCanvasInternals);
