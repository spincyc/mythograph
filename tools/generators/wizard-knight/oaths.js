// Stage 4 cold-room generator for Sheet 5: wizard-knight-oaths (diagram:board v2).
// Blades, Oaths & Setr's Helm: custody chains, binding covenants, true-sight reveals,
// and competing interpretive lenses derived solely from the primary-text extraction.
"use strict";

const path = require("path");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  COMPANION,
  CITE,
  IDS,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = IDS.sheets.oaths;
const BOOK_K = "The Knight";
const BOOK_W = "The Wizard";

const r1 = (n) => Math.round(n * 10) / 10;

function buildSpec(src) {
  const spec = [];
  const c = (s) => curly(s);
  const refs = (list) => src.refs(list);

  // ── Layout Constants (1400 x 960 sheet; all marks inside x: 28..1372, y: 28..932) ──
  // Cartouche at [222, 98] occupies x: 33..411, y: 29.2..166.8.
  const HEADER_Y = 30;
  const HEADER_H = 136;

  // Band I: Eight Relics & Custody Chains (y: 176..344, 9.2px parchment clearance under cartouche)
  const B1_X = 32, B1_Y = 176, B1_W = 1336, B1_H = 168;
  // Band II: Oaths & Boons (left) + Four Blood Covenants (right) (y: 356..562)
  const B2_Y = 356, B2_H = 206;
  const B2A_X = 32, B2A_W = 842;
  const B2B_X = 888, B2B_W = 480;
  // Band III: Setr's Old Helm (y: 574..726)
  const B3_X = 32, B3_Y = 574, B3_W = 1336, B3_H = 152;
  // Band IV: Competing Readings & Structural Seams (y: 738..928)
  const B4_X = 32, B4_Y = 738, B4_W = 1336, B4_H = 190;

  // ── 1. BANDS (ordered first so all cards, dots, links, and text sit cleanly above) ──
  spec.push(
    {
      mark: "band",
      box: [428, HEADER_Y, 468, HEADER_H],
      label: c("Board key · tints and link signals"),
      side: "top",
      anchor: "start",
      tint: "ink",
      line: "solid",
      weight: 1.0,
      size: 11.5,
    },
    {
      mark: "band",
      box: [910, HEADER_Y, 458, HEADER_H],
      label: c("Three competing readings"),
      side: "top",
      anchor: "start",
      tint: "violet",
      line: "solid",
      weight: 1.0,
      size: 11.5,
    },
    {
      mark: "band",
      id: "band-relics",
      name: c("Band I · Eight Relics and Custody Chains"),
      box: [B1_X, B1_Y, B1_W, B1_H],
      label: c("I · Eight relics and custody chains"),
      side: "top",
      anchor: "start",
      tint: "gold",
      line: "solid",
      weight: 1.1,
      size: 12,
      lens: ["blood-blades", "true-sight"],
      locator: c("The Knight ch. 1–69; The Wizard ch. 3–40"),
      note: c("Eight weapons, mounts, and artifacts pass from hand to hand across Celidon, Aelfrice, Skai, and Greenflood, linking Able’s boyhood transgression directly to Arnthor’s final stand."),
      refs: refs([CITE.K01, CITE.K68, CITE.W26, CITE.W39, CITE.W40]),
    },
    {
      mark: "band",
      id: "band-oaths",
      name: c("Band II-A · Eight Binding Oaths and Boons"),
      box: [B2A_X, B2_Y, B2A_W, B2_H],
      label: c("II-A · Eight binding oaths and boons"),
      side: "top",
      anchor: "start",
      tint: "teal",
      line: "solid",
      weight: 1.1,
      size: 12,
      lens: ["blood-blades"],
      locator: c("The Knight ch. 7–69; The Wizard ch. 5–37"),
      note: c("Paired covenants across Aelfrice, Skai, Celidon, and Utgard bind knightly honor to supernatural debt, driving every detour, silence, and wager across both volumes."),
      refs: refs([CITE.K09, CITE.K34, CITE.K69, CITE.W05, CITE.W10, CITE.W19]),
    },
    {
      mark: "band",
      id: "band-blood",
      name: c("Band II-B · Four Blood Covenants"),
      box: [B2B_X, B2_Y, B2B_W, B2_H],
      label: c("II-B · Four blood covenants"),
      side: "top",
      anchor: "start",
      tint: "red",
      line: "solid",
      weight: 1.1,
      size: 12,
      lens: ["blood-blades", "true-sight"],
      locator: c("The Knight ch. 33; The Wizard ch. 4, 12, 40"),
      note: c("Four exchanges of Fire Aelf and human blood trace a full inversion from Sheerwall to Greenflood, mirroring Able and Sir Toug while giving Disiri lasting flesh."),
      refs: refs([CITE.K33, CITE.W04, CITE.W12, CITE.W40]),
    },
    {
      mark: "band",
      id: "band-helm",
      name: c("Band III · Setr’s helm: true-sight"),
      box: [B3_X, B3_Y, B3_W, B3_H],
      label: c("III · Setr’s old helm: surface and true-sight"),
      side: "top",
      anchor: "start",
      tint: "blue",
      line: "solid",
      weight: 1.1,
      size: 12,
      books: [BOOK_W],
      lens: ["true-sight"],
      locator: c("The Wizard ch. 27–40"),
      note: c("Setr’s battered iron helm strips away glamours across six companions and gods, exposing clay, vermin, diminished light, and Ben’s face beside young Gerda."),
      refs: refs([CITE.W27, CITE.W30, CITE.W36, CITE.W37, CITE.W40]),
    },
    {
      mark: "band",
      id: "band-seams",
      name: c("Band IV · Competing Readings and Structural Seams"),
      box: [B4_X, B4_Y, B4_W, B4_H],
      label: c("IV · Competing readings and structural seams"),
      side: "top",
      anchor: "start",
      tint: "violet",
      line: "solid",
      weight: 1.1,
      size: 12,
      lens: ["open-mysteries"],
      locator: c("The Knight Glossary–ch. 69; The Wizard Glossary–ch. 40"),
      note: c("Four unresolved mysteries sit directly above four textual seams in Able’s Aelfrice letter, preserving live tension between surface chronicle, Skai death, and changeling doubling."),
      refs: refs([CITE.K_GLOSS, CITE.W_GLOSS, CITE.W16, CITE.W27, CITE.W35, CITE.W40]),
    }
  );

  // ── 2. HEADER LENS SUMMARY CARDS (inside x: 910..1368, y: 30..166) ──
  const lensCards = [
    {
      id: "lens-surface-knight",
      title: c("Surface chronicle"),
      text: c("Able’s letter to Ben"),
      tint: "gold",
      hypothesis: ["surface-knight"],
      locator: c("The Knight ch. 1; The Wizard ch. 40"),
      note: c("Reads the two volumes as Art’s direct report from Aelfrice: a living boy grown into a knight, keeping oaths until love and blood claim him."),
      refs: refs([CITE.K01, CITE.K34, CITE.W40]),
    },
    {
      id: "lens-dead-drakoritter",
      title: c("Dead Skai Hero"),
      text: c("Returned from Skai"),
      tint: "blue",
      hypothesis: ["surface-knight", "dead-drakoritter"],
      when: { hypothesis: "dead-drakoritter", weight: 2.3 },
      locator: c("The Knight ch. 69; The Wizard ch. 3, 20, 40"),
      note: c("Tracks Alvit’s lift, Mani and Uri calling Able dead, Valfather letting him return, and the helm shrinking Valfather into a bright shadow."),
      refs: refs([CITE.K69, CITE.W03, CITE.W20, CITE.W22, CITE.W40]),
    },
    {
      id: "lens-changeling-ben",
      title: c("Changeling and helm"),
      text: c("Swapped brothers"),
      tint: "violet",
      hypothesis: ["surface-knight", "changeling-ben"],
      when: { hypothesis: "changeling-ben", weight: 2.3 },
      locator: c("The Knight ch. 3; The Wizard Glossary, ch. 22, 40"),
      note: c("Follows Disiri’s cradle swap, Mag’s scroll on Glas, four blood covenants, and the campfire helm vision replacing Bold Berthold with Ben."),
      refs: refs([CITE.K03, CITE.W_GLOSS, CITE.W22, CITE.W38, CITE.W40]),
    },
  ];
  lensCards.forEach((lc, idx) => {
    const x = 922 + idx * 147;
    spec.push({
      mark: "card",
      id: lc.id,
      name: lc.title,
      box: [x, 70, 139, 76],
      title: lc.title,
      text: lc.text,
      shape: "box",
      tint: lc.tint,
      weight: 1.2,
      size: 13,
      hypothesis: lc.hypothesis,
      ...(lc.when ? { when: lc.when } : {}),
      locator: lc.locator,
      note: lc.note,
      refs: lc.refs,
    });
  });

  // ── 3. BAND I CARDS & CUSTODY OUTCOME DOTS (8 relics + 8 dots) ──
  // Ordered so all 3 horizontal relic links join adjacent cards (0-1, 1-2, 3-4) with zero crossings.
  const b1Gaps = [40, 40, 12, 40, 12, 12, 12]; // sum = 168; 8 * 143 = 1144; total = 1312 inside 1336
  const B1_CARD_W = 143;
  const B1_CARD_Y = 204;
  const B1_CARD_H = 62;
  const B1_DOT_Y = 302;

  const relics = [
    {
      id: "relic-swordbreaker",
      title: c("Sword Breaker"),
      text: c("Mori → Able → Toug"),
      tint: "green",
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 15, 20, 69; The Wizard ch. 15"),
      note: c("Unfileable Lothuring steel-bar mace bought from Master Mori; shatters the Osterling captain’s blade, survives in Kerl’s cedar chest, and passes to Sir Toug."),
      refs: refs([CITE.K15, CITE.K18, CITE.K20, CITE.K28, CITE.K69, CITE.W15]),
      dot: {
        id: "custody-swordbreaker",
        name: c("Sword Breaker · Sir Toug’s Arm"),
        label: c("Sir Toug’s arm"),
        shape: "circle",
        tint: "green",
        locator: c("The Knight ch. 69; The Wizard ch. 15, 36"),
        note: c("Reclaimed after Wistan confiscates it, the mace anchors Toug’s rise as Able’s knightly double through Utgard, Glas, and the Redhall gate."),
        refs: refs([CITE.K69, CITE.W15, CITE.W36]),
      },
    },
    {
      id: "relic-eterne",
      title: c("Eterne"),
      text: c("Well → Able → Arnthor"),
      tint: "gold",
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 68–69; The Wizard ch. 26, 33, 39"),
      note: c("Mother of Swords pulled from the Grotto well; summons spectral knights and phantom longships, resists King Arnthor’s hand, and returns for Greenflood."),
      refs: refs([CITE.K_GLOSS, CITE.K68, CITE.K69, CITE.W26, CITE.W33, CITE.W39, CITE.W40]),
      dot: {
        id: "custody-eterne",
        name: c("Eterne · River Battle"),
        label: c("River Battle"),
        shape: "diamond",
        tint: "gold",
        books: [BOOK_W],
        locator: c("The Wizard ch. 39–40"),
        note: c("Swapped back to Able in the royal pavilion, Eterne deals bloodless twilight wounds at Greenflood and leads phantom knights against the Osterling dragon."),
        refs: refs([CITE.W39, CITE.W40]),
      },
    },
    {
      id: "relic-sixth-fate",
      title: c("Sixth Fate blade"),
      text: c("Chest → Uri → Arnthor"),
      tint: "red",
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 34, 36, 37, 39–40"),
      note: c("Blood-thirsting Ice-Aelf blade stolen by Uri from a seven-chained chest; blazes gray light in Arnthor’s grip to fulfill the old Caan’s sixth fate."),
      refs: refs([CITE.W34, CITE.W35, CITE.W36, CITE.W37, CITE.W39, CITE.W40]),
      dot: {
        id: "custody-sixth-fate",
        name: c("Sixth Fate Blade · Slays Black Caan"),
        label: c("Slays Black Caan"),
        shape: "diamond",
        tint: "red",
        books: [BOOK_W],
        locator: c("The Wizard ch. 39–40"),
        note: c("Dreaming of a lake of blood, the swapped sword cuts down the Black Caan at Greenflood’s shore moments before King Arnthor dies."),
        refs: refs([CITE.W39, CITE.W40]),
      },
    },
    {
      id: "relic-bow",
      title: c("Spiny-Orange Bow"),
      text: c("America → Celidon"),
      tint: "green",
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 1–3, 31, 51"),
      note: c("Self-shaping bow cut from a Mossmen tree on the America–Aelfrice border, linking Able’s first debt to Berthold’s cut stump and both campaigns."),
      refs: refs([CITE.K01, CITE.K02, CITE.K03, CITE.K31, CITE.K51]),
      dot: {
        id: "custody-bow",
        name: c("Spiny-Orange Bow · Three Seeds"),
        label: c("Three seeds"),
        shape: "square",
        tint: "green",
        books: [BOOK_K],
        locator: c("The Knight ch. 1–3"),
        note: c("Alongside the bow, Parka’s three black seeds root Mythgarthr in Aelfrice soil—starting with the hidden seed Able waters on Bluestone Island."),
        refs: refs([CITE.K01, CITE.K02, CITE.K03]),
      },
    },
    {
      id: "relic-bowstring",
      title: c("Parka’s Bowstring"),
      text: c("Parka → Able → Vil"),
      tint: "violet",
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 1, 51–52; The Wizard ch. 19, 26, 40"),
      note: c("Fate-thread bitten off living human lives by Parka of Kleos; murmurs modern American voices, collapses a mountain cliff, and returns to Able at Greenflood."),
      refs: refs([CITE.K01, CITE.K51, CITE.K52, CITE.W19, CITE.W26, CITE.W40]),
      dot: {
        id: "custody-bowstring",
        name: c("Parka’s Bowstring · Strangles Setr"),
        label: c("Strangles Setr"),
        shape: "diamond",
        tint: "violet",
        books: [BOOK_W],
        locator: c("The Wizard ch. 26, 40"),
        note: c("Taken and later gifted to blind conjurer Vil, the fate-thread strangles Setr on Aelfrice’s shore before Vil hands it back once healed."),
        refs: refs([CITE.W26, CITE.W40]),
      },
    },
    {
      id: "relic-battlemaid",
      title: c("Battlemaid"),
      text: c("Lut → Ravd → Ulfa"),
      tint: "ink",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 4, 6, 14, 34"),
      note: c("Lion-pommeled blade forged by Lut for Sir Ravd; exposes boy-Able’s illiteracy, proves Ravd’s ambush death when Ulfa finds it broken, and vanishes."),
      refs: refs([CITE.K_GLOSS, CITE.K04, CITE.K06, CITE.K14, CITE.K34]),
      dot: {
        id: "custody-battlemaid",
        name: c("Battlemaid · Lost After Outlaws’ Cave"),
        label: c("Lost · Knight 15"),
        shape: "cross",
        tint: "ink",
        books: [BOOK_K],
        locator: c("The Knight ch. 14–15; The Wizard ch. 19"),
        note: c("Unmentioned after Glennidam, the broken blade echoes later when Sir Toug sights a golden-lion phantom after Svon invokes Ravd."),
        refs: refs([CITE.K14, CITE.K15, CITE.W19]),
      },
    },
    {
      id: "relic-cloud",
      title: c("Cloud"),
      text: c("Valfather → Able → Skai"),
      tint: "blue",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 3, 5, 28, 38, 40"),
      note: c("Horned white flying steed gifted by Valfather—explicitly not a horse—who crosses air and Dream, returns via Lothur, and measures Able’s Skai favor."),
      refs: refs([CITE.W_GLOSS, CITE.W03, CITE.W05, CITE.W28, CITE.W38, CITE.W40]),
      dot: {
        id: "custody-cloud",
        name: c("Cloud · Recalled to Skai"),
        label: c("Recalled to Skai"),
        shape: "ring",
        tint: "blue",
        books: [BOOK_W],
        locator: c("The Wizard ch. 36, 40"),
        note: c("When Valfather’s voice booms overhead at Greenflood’s ford, Cloud leaps skyward forever, sealing the price of Able’s broken weather-oath."),
        refs: refs([CITE.W36, CITE.W40]),
      },
    },
    {
      id: "relic-helm",
      title: c("Setr’s Old Helm"),
      text: c("Setr → Borda → Able"),
      tint: "teal",
      books: [BOOK_W],
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 27–30, 36–40"),
      note: c("Rusty Jotunland helm brought via giantess Borda and recognized by Arnthor as Setr’s; grants unsparing spiritual true-sight across every world."),
      refs: refs([CITE.W27, CITE.W28, CITE.W30, CITE.W36, CITE.W37, CITE.W40]),
      dot: {
        id: "custody-helm",
        name: c("Setr’s Old Helm · Cast in River"),
        label: c("Cast in river"),
        shape: "cross",
        tint: "teal",
        books: [BOOK_W],
        locator: c("The Wizard ch. 40"),
        note: c("Only when Disiri’s dawn reflection remains a flesh-and-blood woman beneath the iron visor does Art toss the helm into Greenflood."),
        refs: refs([CITE.W40]),
      },
    },
  ];

  const b1Centers = [];
  let curX = 44;
  relics.forEach((rel, idx) => {
    const cx = r1(curX + B1_CARD_W / 2);
    b1Centers.push(cx);
    spec.push({
      mark: "card",
      id: rel.id,
      name: rel.title,
      box: [r1(curX), B1_CARD_Y, B1_CARD_W, B1_CARD_H],
      title: rel.title,
      text: rel.text,
      shape: "box",
      tint: rel.tint,
      weight: 1.2,
      size: 13,
      ...(rel.books ? { books: rel.books } : {}),
      lens: rel.lens,
      hypothesis: rel.hypothesis,
      locator: rel.locator,
      note: rel.note,
      refs: rel.refs,
    });
    spec.push({
      mark: "dot",
      id: rel.dot.id,
      name: rel.dot.name,
      at: [cx, B1_DOT_Y],
      r: 5.5,
      shape: rel.dot.shape,
      tint: rel.dot.tint,
      label: rel.dot.label,
      side: "below",
      size: 11.5,
      ...(rel.dot.books ? { books: rel.dot.books } : {}),
      lens: rel.lens,
      hypothesis: rel.hypothesis,
      locator: rel.dot.locator,
      note: rel.dot.note,
      refs: rel.dot.refs,
    });
    curX += B1_CARD_W + (b1Gaps[idx] || 0);
  });

  // ── 4. BAND II-A CARDS: EIGHT BINDING OATHS & BOONS (4 cols x 2 rows) ──
  const B2A_CARD_W = 192;
  const B2A_CARD_H = 56;
  const B2A_GAP_X = 14;
  const B2A_X0 = 48;
  const B2_ROW1_Y = 398;
  const B2_ROW2_Y = 486;

  const oaths = [
    // Col 0: Aelfrice
    {
      col: 0, row: 0,
      id: "oath-disiri",
      title: c("Disiri’s Accolade"),
      text: c("Knight 7, 9 · Quest & fealty"),
      tint: "teal",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 7, 9"),
      note: c("After taking a drop of Able’s blood to release his manhood, Queen Disiri binds him to win Eterne and obey her in all things, then knights him."),
      refs: refs([CITE.K07, CITE.K08, CITE.K09]),
    },
    {
      col: 0, row: 1,
      id: "oath-kulili",
      title: c("Sea Aelf Vow"),
      text: c("Knight 21, 30 · War on Kulili"),
      tint: "teal",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 21, 27, 30"),
      note: c("Wounded on the Western Sea, Able leaps to Aelfrice and nods to Garsecg, swearing to fight root-mother Kulili—only to withhold enmity when meeting her."),
      refs: refs([CITE.K21, CITE.K22, CITE.K27, CITE.K30]),
    },
    // Col 1: Skai
    {
      col: 1, row: 0,
      id: "oath-alvit",
      title: c("Alvit’s battle oath"),
      text: c("Knight 69 · Winter & Old Night"),
      tint: "blue",
      books: [BOOK_K],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 69"),
      note: c("Falling from Grengarm’s sky, Able pledges to defend Skai against Winter and Old Night even if every leader falls, sealed by Alvit’s iron-and-fire kiss."),
      refs: refs([CITE.K69]),
    },
    {
      col: 1, row: 1,
      id: "oath-valfather",
      title: c("Valfather’s Compact"),
      text: c("Wizard 5–37 · Broken at Redhall"),
      tint: "blue",
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 5, 24, 36–37, 40"),
      note: c("Forbids Able from using Skai power in Mythgarthr; he breaks it to chill Redhall for Idnn’s Skjaldmeyjar and again to heal eight companions at Greenflood."),
      refs: refs([CITE.W05, CITE.W24, CITE.W36, CITE.W37, CITE.W40]),
    },
    // Col 2: Celidon
    {
      col: 2, row: 0,
      id: "oath-marder",
      title: c("Marder’s pass oath"),
      text: c("Knight 34–Wizard 14 · Hold pass"),
      tint: "gold",
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 34, 48; The Wizard ch. 13–14"),
      note: c("Able swears fealty at Sheerwall and vows to hold the northern pass until ice seals Forcetti Bay; Marder releases him only after riding as Black Knight."),
      refs: refs([CITE.K34, CITE.K48, CITE.W13, CITE.W14]),
    },
    {
      col: 2, row: 1,
      id: "oath-garvaon",
      title: c("Garvaon’s Boon"),
      text: c("Knight 53, 57 · Bars Idnn suit"),
      tint: "gold",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 53, 57–58"),
      note: c("Winning an archery wager on the mountain trail, Sir Garvaon spends his reserved boon to bar Able from courting Lady Idnn—exposing his own quiet devotion."),
      refs: refs([CITE.K53, CITE.K57, CITE.K58]),
    },
    // Col 3: Utgard
    {
      col: 3, row: 0,
      id: "oath-baki-skai",
      title: c("Baki’s Skai Oath"),
      text: c("Wizard 10 · Hearts’ desires"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 10, 15"),
      note: c("Baki coaches Toug and Ulfa to claim her as worshipper while swearing by Skai and the Lady, freeing herself from Setr to enlist Able against Glas."),
      refs: refs([CITE.W10, CITE.W15]),
    },
    {
      col: 3, row: 1,
      id: "oath-thiazi",
      title: c("Thiazi’s Slave Boon"),
      text: c("Wizard 19 · Alternating picks"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 19, 21"),
      note: c("Refusing wholesale emancipation under Utgard law, minister Thiazi awards Toug and Svon alternating picks of Logi’s slaves—freeing Etela, Lynnet, and Vil for Celidon."),
      refs: refs([CITE.W19, CITE.W21]),
    },
  ];

  oaths.forEach((o) => {
    const x = B2A_X0 + o.col * (B2A_CARD_W + B2A_GAP_X);
    const y = o.row === 0 ? B2_ROW1_Y : B2_ROW2_Y;
    spec.push({
      mark: "card",
      id: o.id,
      name: o.title,
      box: [x, y, B2A_CARD_W, B2A_CARD_H],
      title: o.title,
      text: o.text,
      shape: "box",
      tint: o.tint,
      weight: 1.15,
      size: 13,
      ...(o.books ? { books: o.books } : {}),
      lens: o.lens,
      hypothesis: o.hypothesis,
      locator: o.locator,
      note: o.note,
      refs: o.refs,
    });
  });

  // ── 5. BAND II-B CARDS: FOUR-STAGE BLOOD-COVENANT CHAIN (2x2 clockwise U-chain) ──
  const B2B_CARD_W = 190;
  const B2B_CARD_H = 56;
  const B2B_L_X = 904;
  const B2B_R_X = 1162; // 68px horizontal gap for labeled arrows

  const bloods = [
    {
      x: B2B_L_X, y: B2_ROW1_Y,
      id: "blood-baki-able",
      title: c("1 · Baki → Able"),
      text: c("Knight 33 · Lists healing"),
      tint: "red",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 33"),
      note: c("Battered in Forcetti’s lists, Able drinks Fire Aelf Baki’s hot blood at Sheerwall; he heals overnight as his diction shifts toward formal knightly gravity."),
      refs: refs([CITE.K33, CITE.K34]),
    },
    {
      x: B2B_R_X, y: B2_ROW1_Y,
      id: "blood-toug-baki",
      title: c("2 · Toug → Baki"),
      text: c("Wizard 4 · Fire-blood repaid"),
      tint: "red",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 4"),
      note: c("Able directs young Toug to feed Baki human blood at Bymir’s Farm, instantly mending her broken spine and softening her coppery skin toward human flesh."),
      refs: refs([CITE.W04]),
    },
    {
      x: B2B_R_X, y: B2_ROW2_Y,
      id: "blood-baki-svon",
      title: c("3 · Baki → Svon"),
      text: c("Wizard 12 · Utgard wine cup"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 12, 36"),
      note: c("Baki pours her own fire-blood into wine meant for Toug during Utgard’s dark melee; Toug gives the cup to wounded Svon, fueling Svon’s golden stature."),
      refs: refs([CITE.W12, CITE.W36]),
    },
    {
      x: B2B_L_X, y: B2_ROW2_Y,
      id: "blood-art-disiri",
      title: c("4 · Art → Disiri"),
      text: c("Wizard 40 · Embodies Queen"),
      tint: "rose",
      books: [BOOK_W],
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 40"),
      note: c("After Setr’s helm shows Disiri as mud and leaves by Greenflood’s fire, Art opens his arm and feeds her deep gulps until she stands embodied."),
      refs: refs([CITE.W40]),
    },
  ];

  bloods.forEach((b) => {
    spec.push({
      mark: "card",
      id: b.id,
      name: b.title,
      box: [b.x, b.y, B2B_CARD_W, B2B_CARD_H],
      title: b.title,
      text: b.text,
      shape: "round",
      tint: b.tint,
      weight: 1.3,
      size: 13,
      books: b.books,
      lens: b.lens,
      hypothesis: b.hypothesis,
      locator: b.locator,
      note: b.note,
      refs: b.refs,
    });
  });

  // ── 6. BAND III CARDS & WITNESS DOTS: SETR'S OLD HELM (6 cols aligned to Band II & IV) ──
  const B3_CARD_W = 204;
  const B3_CARD_H = 58;
  const B3_GAP_X = 16;
  const B3_X0 = 48;
  const B3_CARD_Y = 604;
  const B3_DOT_Y = 694;

  const helms = [
    {
      id: "helm-uri-baki",
      title: c("Uri & Baki · Coal"),
      text: c("Wizard 30, 36 · Flame & earth"),
      tint: "orange",
      lens: ["true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 30, 36"),
      note: c("Beneath the iron visor, radiant Fire Aelf collapse into their base stuff: Uri burns as flame and rotting tripes, while Baki shows earth, coals, and beast-flesh."),
      refs: refs([CITE.W30, CITE.W36]),
      dot: {
        id: "sight-uri-baki",
        name: c("Helm Witness · Molded by Kulili"),
        label: c("Molded by Kulili"),
        shape: "diamond",
        tint: "orange",
        locator: c("The Knight ch. 27; The Wizard ch. 28, 36"),
        note: c("Baki vanishes the moment Able puts the helm on at Redhall, confirming Kulili’s confession that she sculpted Aelf from clay, trees, and beasts."),
        refs: refs([CITE.K27, CITE.W28, CITE.W36]),
      },
    },
    {
      id: "helm-valfather",
      title: c("Valfather · bright shadow"),
      text: c("Wizard 40 · Diminished god"),
      tint: "blue",
      lens: ["true-sight", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 40"),
      note: c("At Greenflood’s campfire, the mighty one-eyed lord of Skai dwindles under Setr’s helm into a bright shadow and nothing more, then fades from sight."),
      refs: refs([CITE.W40]),
      dot: {
        id: "sight-valfather",
        name: c("Helm Witness · Diminished Skai Light"),
        label: c("Diminished light"),
        shape: "ring",
        tint: "blue",
        locator: c("The Knight ch. 44; The Wizard ch. 35, 40"),
        note: c("Echoes Valfather kneeling before Kleos exile Michael and Escan’s scale placing Skai at a ten-thousandth fraction of Elysion."),
        refs: refs([CITE.K44, CITE.W35, CITE.W40]),
      },
    },
    {
      id: "helm-gylf",
      title: c("Gylf · Dog → Gold"),
      text: c("Wizard 30, 39 · Carnelian beast"),
      tint: "gold",
      lens: ["true-sight"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 30, 39"),
      note: c("Where mortals see a huge storm-found dog, the helm shows a golden Skai hound with carnelian eyes—and later reveals how sorely battle drained his jaws."),
      refs: refs([CITE.W30, CITE.W39]),
      dot: {
        id: "sight-gylf",
        name: c("Helm Witness · Wild Hunt Hound"),
        label: c("Wild Hunt hound"),
        shape: "circle",
        tint: "gold",
        locator: c("The Knight ch. 11; The Wizard ch. 39–40"),
        note: c("Gylf’s golden true form explains why double chains barely hold him and why Valfather personally thanks Able for healing the hound."),
        refs: refs([CITE.K11, CITE.W39, CITE.W40]),
      },
    },
    {
      id: "helm-org",
      title: c("Org · Shadow → Vermin"),
      text: c("Wizard 30 · Swarming crawler"),
      tint: "ink",
      lens: ["true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 30"),
      note: c("The chameleon cellar ogre who guarded Svon and ate Able’s jailer stands exposed beneath Setr’s helm as a creeping mass of swarming vermin."),
      refs: refs([CITE.K41, CITE.W12, CITE.W30, CITE.W33]),
      dot: {
        id: "sight-org",
        name: c("Helm Witness · Cellar Predator"),
        label: c("Cellar predator"),
        shape: "square",
        tint: "ink",
        locator: c("The Knight ch. 40–41; The Wizard ch. 30, 33"),
        note: c("Even when unseen in Utgard’s dark or Thortower’s lowest cell, Org’s swarming nature accounts for King Arnthor’s instant retreat up the dungeon stair."),
        refs: refs([CITE.K40, CITE.K41, CITE.W30, CITE.W33]),
      },
    },
    {
      id: "helm-disiri",
      title: c("Disiri · Mud → Bride"),
      text: c("Wizard 40 · Flesh after blood"),
      tint: "rose",
      lens: ["true-sight", "blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 40"),
      note: c("First shown as a mud-and-leaves scarecrow, Disiri drinks Art’s arm-blood until dawn’s river reflection holds a living woman even while the helm stays on."),
      refs: refs([CITE.K07, CITE.W08, CITE.W40]),
      dot: {
        id: "sight-disiri",
        name: c("Helm Witness · River Holds Human"),
        label: c("River holds human"),
        shape: "diamond",
        tint: "rose",
        locator: c("The Wizard ch. 40"),
        note: c("Because the river glass still reflects a young woman and grim warrior before and after he discards the helm, the blood-embodiment is real."),
        refs: refs([CITE.W40]),
      },
    },
    {
      id: "helm-berthold-ben",
      title: c("Berthold → Ben & Gerda"),
      text: c("Wizard 40 · Campfire reveal"),
      tint: "violet",
      lens: ["true-sight", "open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 1; The Wizard ch. 40"),
      note: c("Looking past the flames through Setr’s helm, Art sees healed Bold Berthold vanish and his own Earth brother Ben sitting beside rejuvenated Gerda."),
      refs: refs([CITE.K01, CITE.K03, CITE.W40]),
      dot: {
        id: "sight-berthold-ben",
        name: c("Helm Witness · Closes Opening Line"),
        label: c("Opens The Knight"),
        shape: "diamond",
        tint: "violet",
        locator: c("The Knight ch. 1; The Wizard ch. 40"),
        note: c("Pays off the letter’s opening sentence—glimpsing Ben by a campfire after battle—and compels Art to compose both volumes from Aelfrice."),
        refs: refs([CITE.K01, CITE.W40]),
      },
    },
  ];

  helms.forEach((hm, idx) => {
    const x = B3_X0 + idx * (B3_CARD_W + B3_GAP_X);
    const cx = r1(x + B3_CARD_W / 2);
    spec.push({
      mark: "card",
      id: hm.id,
      name: hm.title,
      box: [x, B3_CARD_Y, B3_CARD_W, B3_CARD_H],
      title: hm.title,
      text: hm.text,
      shape: "box",
      tint: hm.tint,
      weight: 1.2,
      size: 12.5,
      books: [BOOK_W],
      lens: hm.lens,
      hypothesis: hm.hypothesis,
      locator: hm.locator,
      note: hm.note,
      refs: hm.refs,
    });
    spec.push({
      mark: "dot",
      id: hm.dot.id,
      name: hm.dot.name,
      at: [cx, B3_DOT_Y],
      r: 5.5,
      shape: hm.dot.shape,
      tint: hm.dot.tint,
      label: hm.dot.label,
      side: "below",
      size: 11.5,
      books: [BOOK_W],
      lens: hm.lens,
      hypothesis: hm.hypothesis,
      locator: hm.dot.locator,
      note: hm.dot.note,
      refs: hm.dot.refs,
    });
  });

  // ── 7. BAND IV CARDS: COMPETING READINGS & STRUCTURAL SEAMS (4 cols x 2 rows) ──
  const B4_CARD_W = 314;
  const B4_CARD_H = 54;
  const B4_GAP_X = 16;
  const B4_X0 = 48;
  const B4_ROW1_Y = 778;
  const B4_ROW2_Y = 864;

  const seams = [
    // Col 0: Dragons & Split Doubles
    {
      col: 0, row: 0,
      id: "hyp-garsecg-setr",
      title: c("Garsecg vs. Setr"),
      text: c("One dragon or two aspects"),
      tint: "teal",
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 22, 26, 66; The Wizard ch. 11, 26"),
      note: c("Glossaries equate Garsecg with Setr’s Aelf alias, yet blue-glass wingless Garsecg holds flying Setr in his jaws in dream and splits royal witness accounts."),
      refs: refs([CITE.K22, CITE.K26, CITE.K66, CITE.W11, CITE.W26, CITE.W33]),
    },
    {
      col: 0, row: 1,
      id: "claim-escan-double",
      title: c("Escan’s Aelfrice Double"),
      text: c("Seated self & Payn’s heirship"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 35–36"),
      note: c("After kneeling to Niflheim’s most low god, Earl Marshal Escan leaves a rapturous counterpart feasting in Aelfrice and quietly names bastard Payn heir to Sevengates."),
      refs: refs([CITE.W29, CITE.W35, CITE.W36]),
    },
    // Col 1: Skai Death & Composite Narration
    {
      col: 1, row: 0,
      id: "hyp-dead-drakoritter",
      title: c("Dead Hero Returned"),
      text: c("Living knight or Skai revenant"),
      tint: "blue",
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 69; The Wizard ch. 3, 20, 22"),
      note: c("Able insists he lives because he bleeds and eats, yet valkyrie Alvit lifts the slain, Mani and Uri call him dead, and Valfather says he let him return."),
      refs: refs([CITE.K69, CITE.W03, CITE.W20, CITE.W22]),
    },
    {
      col: 1, row: 1,
      id: "claim-pov-slips",
      title: c("Composite POV Slips"),
      text: c("“My old sword belt” in Toug"),
      tint: "rose",
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 1–2, 5, 16, 20"),
      note: c("Third-person Utgard chapters focalize Toug, Svon, and Mani, yet slips like “my old sword belt” and “we were silhouetted” betray Art writing every page."),
      refs: refs([CITE.W01, CITE.W02, CITE.W05, CITE.W16, CITE.W20]),
    },
    // Col 2: Gilling's Murder & Unresolved Succession
    {
      col: 2, row: 0,
      id: "hyp-gilling-murder",
      title: c("Gilling’s Two Wounds"),
      text: c("Garvaon’s love or dark melee"),
      tint: "red",
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 12, 20, 25–27"),
      note: c("King Gilling takes two stabs in Utgard’s dark; Able declines to name a culprit already lifted to Skai and nods to Mani’s whisper: “Wasn’t it for love?”"),
      refs: refs([CITE.W12, CITE.W20, CITE.W25, CITE.W26, CITE.W27]),
    },
    {
      col: 2, row: 1,
      id: "claim-open-endings",
      title: c("Unresolved succession"),
      text: c("Vacant throne & open fates"),
      tint: "ink",
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 36, 40"),
      note: c("Arnthor’s hidden pyre leaves Celidon crownless while the fates of Gaynor, Morcaine, Woddet, Hela, Leort, Smiler, and Org stay deliberately unclosed."),
      refs: refs([CITE.W36, CITE.W38, CITE.W40]),
    },
    // Col 3: Changeling Identity & Aelfrice Glossaries
    {
      col: 3, row: 0,
      id: "hyp-changeling",
      title: c("Art / Able / Ben"),
      text: c("Changeling swap vs. helm sight"),
      tint: "violet",
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 1, 3, 44; The Wizard ch. 22, 38, 40"),
      note: c("Michael says Able’s mother never knew him, Mag’s Glas scroll claims both sons, Lynnet carries Mag’s voice, and Art signs the letter Arthur Ormsby."),
      refs: refs([CITE.K01, CITE.K03, CITE.K44, CITE.W22, CITE.W38, CITE.W40]),
    },
    {
      col: 3, row: 1,
      id: "claim-glossaries",
      title: c("Two Aelfrice Glossaries"),
      text: c("Post-plot frame & swap note"),
      tint: "gold",
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight Glossary; The Wizard Glossary"),
      note: c("Compiled after Greenflood, both glossaries spoil Arnthor’s dragon blood, define Nerthis before Able meets her, and admit Disiri swapped Berthold’s brother for Able."),
      refs: refs([CITE.K_GLOSS, CITE.W_GLOSS, CITE.W03]),
    },
  ];

  seams.forEach((sm) => {
    const x = B4_X0 + sm.col * (B4_CARD_W + B4_GAP_X);
    const y = sm.row === 0 ? B4_ROW1_Y : B4_ROW2_Y;
    spec.push({
      mark: "card",
      id: sm.id,
      name: sm.title,
      box: [x, y, B4_CARD_W, B4_CARD_H],
      title: sm.title,
      text: sm.text,
      shape: sm.row === 0 ? "box" : "page",
      tint: sm.tint,
      weight: 1.2,
      size: 13,
      ...(sm.books ? { books: sm.books } : {}),
      lens: sm.lens,
      hypothesis: sm.hypothesis,
      locator: sm.locator,
      note: sm.note,
      refs: sm.refs,
    });
  });

  // ── 8. LINKS (all resting links first, then conditional hypothesis links) ──
  // 8a. Band I vertical custody stems (card -> outcome dot)
  relics.forEach((rel) => {
    spec.push({
      mark: "link",
      from: rel.id,
      to: rel.dot.id,
      bend: "straight",
      arrow: "end",
      tint: rel.tint,
      weight: 1.3,
      ...(rel.books ? { books: rel.books } : {}),
      lens: rel.lens,
      hypothesis: rel.hypothesis,
    });
  });

  // 8b. Band I horizontal cross-relic handoff links (between adjacent cards only)
  spec.push(
    {
      mark: "link",
      id: "link-eterne-swordbreaker",
      name: c("Eterne → Sword Breaker · Toug Doubling"),
      from: "relic-eterne",
      to: "relic-swordbreaker",
      bend: "straight",
      arrow: "end",
      tint: "green",
      weight: 1.6,
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 68–69"),
      note: c("Moments after drawing Eterne from the Griffin well, Able passes Sword Breaker to mute Toug, launching Toug’s parallel rise as a knight."),
      refs: refs([CITE.K68, CITE.K69]),
    },
    {
      mark: "link",
      id: "link-eterne-sixth-fate",
      name: c("Eterne ⇄ Sixth Fate · Royal Pavilion Swap"),
      from: "relic-eterne",
      to: "relic-sixth-fate",
      bend: "straight",
      arrow: "both",
      tint: "red",
      weight: 1.8,
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 39"),
      note: c("Inside the royal pavilion before Greenflood, King Arnthor returns Eterne and takes Uri’s thirsting Ice-Aelf sword, which blazes gray in his hand."),
      refs: refs([CITE.W39]),
    },
    {
      mark: "link",
      id: "link-bow-bowstring",
      name: c("Spiny-Orange Bow ⇄ Parka’s Bowstring"),
      from: "relic-bow",
      to: "relic-bowstring",
      bend: "straight",
      arrow: "both",
      tint: "violet",
      weight: 1.6,
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 51–52"),
      note: c("Strung onto the self-forming spiny-orange bow during Beel’s archery match, Parka’s humming fate-thread splits solid rock and drops a cliff face."),
      refs: refs([CITE.K51, CITE.K52]),
    }
  );

  // 8c. Band II-A vertical paired oath links
  spec.push(
    {
      mark: "link",
      id: "link-aelf-oaths",
      name: c("Aelfrice Covenants · Disiri to Kulili"),
      from: "oath-disiri",
      to: "oath-kulili",
      bend: "straight",
      arrow: "end",
      tint: "teal",
      weight: 1.4,
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 9, 21, 27"),
      note: c("Both Aelfrice oaths bind Able downward: Disiri’s quest sends him across the Western Sea, where the Sea Aelf extract his vow against Kulili."),
      refs: refs([CITE.K09, CITE.K21, CITE.K27]),
    },
    {
      mark: "link",
      id: "link-skai-oaths",
      name: c("Skai Covenants · Alvit to Valfather"),
      from: "oath-alvit",
      to: "oath-valfather",
      bend: "straight",
      arrow: "end",
      tint: "blue",
      weight: 1.4,
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 69; The Wizard ch. 5, 24"),
      note: c("Alvit’s battle oath wins Able twenty years in Skai, whose strict non-power compact then strips him of divine aid upon returning to Mythgarthr."),
      refs: refs([CITE.K69, CITE.W05, CITE.W24]),
    },
    {
      mark: "link",
      id: "link-celidon-oaths",
      name: c("Celidon Compacts · Marder to Garvaon"),
      from: "oath-marder",
      to: "oath-garvaon",
      bend: "straight",
      arrow: "end",
      tint: "gold",
      weight: 1.4,
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 34, 48, 57"),
      note: c("Duke Marder’s feudal service puts Able on Lord Beel’s northern road, where Garvaon’s reserved boon walls off any courtship of Lady Idnn."),
      refs: refs([CITE.K34, CITE.K48, CITE.K57]),
    },
    {
      mark: "link",
      id: "link-utgard-oaths",
      name: c("Utgard Liberation · Baki to Thiazi"),
      from: "oath-baki-skai",
      to: "oath-thiazi",
      bend: "straight",
      arrow: "end",
      tint: "orange",
      weight: 1.4,
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 10, 19"),
      note: c("Toug’s Utgard pact with Baki and Ulfa prepares his duel with Logi and his legal bargain with Thiazi to free the smith’s human slaves."),
      refs: refs([CITE.W10, CITE.W16, CITE.W19]),
    }
  );

  // 8d. Band II-B clockwise four-stage blood covenant chain + inversion echo
  spec.push(
    {
      mark: "link",
      id: "link-blood-1-2",
      name: c("Blood Chain 1→2 · Fire Blood Repaid"),
      from: "blood-baki-able",
      to: "blood-toug-baki",
      bend: "straight",
      arrow: "end",
      tint: "red",
      weight: 1.8,
      label: c("repaid"),
      side: "above",
      size: 11.5,
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 33; The Wizard ch. 4"),
      note: c("Having drunk Baki’s Fire Aelf blood at Sheerwall, Able repays the debt through Toug’s human vein—turning the blood flow back toward Aelfrice."),
      refs: refs([CITE.K33, CITE.W04]),
    },
    {
      mark: "link",
      id: "link-blood-2-3",
      name: c("Blood Chain 2→3 · Cup Passed to Svon"),
      from: "blood-toug-baki",
      to: "blood-baki-svon",
      bend: "straight",
      arrow: "end",
      tint: "orange",
      weight: 1.8,
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 4, 12"),
      note: c("Restored by Toug, Baki later bleeds into Utgard wine for Toug’s sake; Toug gives the cup to wounded Svon instead, altering the young prince."),
      refs: refs([CITE.W04, CITE.W12]),
    },
    {
      mark: "link",
      id: "link-blood-3-4",
      name: c("Blood Chain 3→4 · Embodiment at Greenflood"),
      from: "blood-baki-svon",
      to: "blood-art-disiri",
      bend: "straight",
      arrow: "end",
      tint: "rose",
      weight: 1.8,
      label: c("final"),
      side: "below",
      size: 11.5,
      books: [BOOK_W],
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 12, 40"),
      note: c("From secret healing cups in Utgard’s dark, the blood cycle culminates openly beside Greenflood as Art’s blood gives Queen Disiri lasting human body."),
      refs: refs([CITE.W12, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-blood-1-4",
      name: c("Blood Inversion · Aelf to Human Reversed"),
      from: "blood-baki-able",
      to: "blood-art-disiri",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "rose",
      weight: 1.3,
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 33; The Wizard ch. 40"),
      note: c("Closes the symmetry across both volumes: Aelf blood that made Able more than mortal in Sheerwall reverses into human blood making Disiri human."),
      refs: refs([CITE.K33, CITE.W40]),
    }
  );

  // 8e. Band III vertical true-sight stems (card -> witness dot)
  helms.forEach((hm) => {
    spec.push({
      mark: "link",
      from: hm.id,
      to: hm.dot.id,
      bend: "straight",
      arrow: "end",
      tint: hm.tint,
      weight: 1.3,
      books: [BOOK_W],
      lens: hm.lens,
      hypothesis: hm.hypothesis,
    });
  });

  // 8f. Band IV vertical forensic seam links (Row 2 textual seam -> Row 1 interpretive reading)
  spec.push(
    {
      mark: "link",
      id: "link-seam-split",
      name: c("Split Beings · Garsecg and Escan’s Double"),
      from: "claim-escan-double",
      to: "hyp-garsecg-setr",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "teal",
      weight: 1.5,
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 66; The Wizard ch. 35"),
      note: c("Escan leaving a seated rapturous self behind in Aelfrice illuminates how one royal dragon can walk both Aelfrice’s stairs as Garsecg and Muspel as Setr."),
      refs: refs([CITE.K66, CITE.W11, CITE.W35]),
    },
    {
      mark: "link",
      id: "link-seam-drakoritter",
      name: c("Post-Skai Voice · Revenant and POV Slips"),
      from: "claim-pov-slips",
      to: "hyp-dead-drakoritter",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "blue",
      weight: 1.5,
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 3, 16, 20"),
      note: c("Able’s twenty unshown Skai years coincide with the novel’s sudden shift into third-person Toug and Svon chapters, punctured by first-person narrator slips."),
      refs: refs([CITE.W03, CITE.W16, CITE.W20]),
    },
    {
      mark: "link",
      id: "link-seam-open",
      name: c("Withheld Justice · Gilling and Vacant Crown"),
      from: "claim-open-endings",
      to: "hyp-gilling-murder",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "red",
      weight: 1.5,
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 27, 40"),
      note: c("Just as Able declines to convict Garvaon for Gilling’s death, his closing letter leaves Celidon’s succession and surviving rivals unjudged."),
      refs: refs([CITE.W27, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-seam-changeling",
      name: c("Frame Admission · Changeling and Glossaries"),
      from: "claim-glossaries",
      to: "hyp-changeling",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "violet",
      weight: 1.5,
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard Glossary, ch. 22, 40"),
      note: c("The second volume’s own glossary states flatly that Disiri swapped Bold Berthold’s brother for Able, anchoring the helm’s final campfire revelation."),
      refs: refs([CITE.W_GLOSS, CITE.W22, CITE.W40]),
    }
  );

  // 8g. Conditional cross-band thesis links (appear ONLY when a competing reading is toggled)
  spec.push(
    {
      mark: "link",
      id: "link-hyp-drak-skai",
      name: c("Skai Arc · Compact to Bright Shadow"),
      from: "oath-valfather",
      to: "helm-valfather",
      via: [[438, 574]],
      bend: "arc",
      arrow: "end",
      line: "dashed",
      tint: "blue",
      weight: 2.0,
      when: { hypothesis: "dead-drakoritter", show: "only" },
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["dead-drakoritter"],
      locator: c("The Wizard ch. 24, 36, 40"),
      note: c("Under the dead-hero reading, breaking Valfather’s non-power oath leads straight to Greenflood’s iron visor stripping the Skai king down to light."),
      refs: refs([CITE.W24, CITE.W36, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-hyp-drak-hero",
      name: c("Shadow God to Returned Hero"),
      from: "helm-valfather",
      to: "hyp-dead-drakoritter",
      via: [[462, 696], [468, 754]],
      bend: "arc",
      arrow: "end",
      line: "dashed",
      tint: "blue",
      weight: 2.0,
      when: { hypothesis: "dead-drakoritter", show: "only" },
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["dead-drakoritter"],
      locator: c("The Wizard ch. 22, 40"),
      note: c("If Skai stands ten-thousandfold below Elysion, Valfather’s gift of return leaves Able walking between living knighthood and spectral afterlife."),
      refs: refs([CITE.W22, CITE.W35, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-hyp-drak-gylf",
      name: c("Broken Oath to Wild Hunt Hound"),
      from: "oath-valfather",
      to: "helm-gylf",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "gold",
      weight: 1.9,
      when: { hypothesis: "dead-drakoritter", show: "only" },
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["dead-drakoritter"],
      locator: c("The Wizard ch. 39–40"),
      note: c("Defying Valfather’s compact to heal the drained golden Skai hound draws Valfather’s personal gratitude at Greenflood’s fire."),
      refs: refs([CITE.W39, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-hyp-ben-oath-blood",
      name: c("Baki’s Pact to First Blood Debt"),
      from: "oath-baki-skai",
      to: "blood-baki-able",
      bend: "straight",
      arrow: "both",
      line: "dashed",
      tint: "red",
      weight: 2.0,
      when: { hypothesis: "changeling-ben", show: "only" },
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["changeling-ben"],
      locator: c("The Knight ch. 33; The Wizard ch. 4, 10"),
      note: c("Baki’s Utgard worship oath weaves Toug and Able into one mirrored blood circuit, linking Aelf liberation to human embodiment."),
      refs: refs([CITE.K33, CITE.W04, CITE.W10]),
    },
    {
      mark: "link",
      id: "link-hyp-ben-blood-helm",
      name: c("Art’s Blood to Disiri’s True Sight"),
      from: "blood-art-disiri",
      to: "helm-disiri",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "rose",
      weight: 2.0,
      when: { hypothesis: "changeling-ben", show: "only" },
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["changeling-ben"],
      locator: c("The Wizard ch. 40"),
      note: c("Art’s arm-blood overturns what Setr’s helm first reveals, converting Kulili’s mud-and-leaves maiden into a bride whose reflection holds steady."),
      refs: refs([CITE.W40]),
    },
    {
      mark: "link",
      id: "link-hyp-ben-frame",
      name: c("Campfire Vision to Changeling Knot"),
      from: "helm-berthold-ben",
      to: "hyp-changeling",
      via: [[1346, 694], [1346, 754]],
      bend: "arc",
      arrow: "end",
      line: "dashed",
      tint: "violet",
      weight: 2.0,
      when: { hypothesis: "changeling-ben", show: "only" },
      lens: ["true-sight", "open-mysteries"],
      hypothesis: ["changeling-ben"],
      locator: c("The Knight ch. 1; The Wizard ch. 40"),
      note: c("Replacing Bold Berthold with Ben beside young Gerda under Setr’s helm binds the changeling cradle swap directly to the letter’s opening campfire."),
      refs: refs([CITE.K01, CITE.W_GLOSS, CITE.W40]),
    }
  );

  // ── 9. COLUMN CAPTIONS (clean typographic cues inside Band II-A and Band IV) ──
  const b2aCols = [
    { col: 0, text: c("Aelfrice"), tint: "teal" },
    { col: 1, text: c("Skai"), tint: "blue" },
    { col: 2, text: c("Celidon"), tint: "gold" },
    { col: 3, text: c("Utgard"), tint: "orange" },
  ];
  b2aCols.forEach((col) => {
    const cx = r1(B2A_X0 + col.col * (B2A_CARD_W + B2A_GAP_X) + B2A_CARD_W / 2);
    spec.push({
      mark: "text",
      at: [cx, 389],
      text: col.text,
      style: "caption",
      anchor: "middle",
      tint: col.tint,
      size: 11,
    });
  });

  const b4Cols = [
    { col: 0, text: c("Dragons and doubles"), tint: "teal" },
    { col: 1, text: c("Skai and voice"), tint: "blue" },
    { col: 2, text: c("Murder and crown"), tint: "red" },
    { col: 3, text: c("Changeling and frame"), tint: "violet" },
  ];
  b4Cols.forEach((col) => {
    const cx = r1(B4_X0 + col.col * (B4_CARD_W + B4_GAP_X) + B4_CARD_W / 2);
    spec.push({
      mark: "text",
      at: [cx, 769],
      text: col.text,
      style: "caption",
      anchor: "middle",
      tint: col.tint,
      size: 11,
    });
  });

  // ── 10. KEY MARK (inside Header Key Band x: 428..896, y: 30..166) ──
  spec.push({
    mark: "key",
    at: [448, 66],
    columns: 2,
    width: 228,
    size: 12,
    items: [
      { text: c("Blades and relics"), tint: "gold" },
      { text: c("Handoff or swap"), line: "solid", arrow: true, tint: "gold" },
      { text: c("Binding oaths"), tint: "teal" },
      { text: c("Blood covenant"), line: "solid", arrow: true, tint: "red" },
      { text: c("Helm true-sight"), tint: "blue" },
      { text: c("Hidden echo"), line: "dashed", arrow: true, tint: "violet" },
      { text: c("Final custody"), shape: "diamond", tint: "gold" },
      { text: c("Lost or discarded"), shape: "cross", tint: "ink" },
    ],
  });

  return spec;
}

function buildOathsBoard(outBase) {
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const src = sourceTable();
  const c = (s) => curly(s);

  const spec = buildSpec(src);

  const hypotheses = [
    {
      id: "surface-knight",
      label: c("Surface chronicle"),
      group: c("Reading"),
      default: true,
      locator: c("The Knight ch. 1–69; The Wizard ch. 1–40"),
      note: c("Reads the letter as Art’s straightforward account of his manhood, oaths, blades, and return to Disiri across Mythgarthr and Aelfrice."),
      refs: src.refs([CITE.K01, CITE.K34, CITE.W40]),
    },
    {
      id: "dead-drakoritter",
      label: c("Dead Skai Hero"),
      group: c("Reading"),
      default: false,
      locator: c("The Knight ch. 69; The Wizard ch. 3, 20, 35, 40"),
      note: c("Emphasizes Able’s fall to Alvit, twenty unshown Skai years, Mani and Uri calling him dead, Valfather’s bright shadow, and composite third-person slips."),
      refs: src.refs([CITE.K69, CITE.W03, CITE.W20, CITE.W22, CITE.W35, CITE.W40]),
    },
    {
      id: "changeling-ben",
      label: c("Changeling and helm"),
      group: c("Reading"),
      default: false,
      locator: c("The Knight ch. 1, 3; The Wizard Glossary, ch. 22, 40"),
      note: c("Centers Disiri’s swap of Mag’s son, four mirrored blood covenants, Escan’s Aelfrice double, and Setr’s helm revealing Ben beside young Gerda."),
      refs: src.refs([CITE.K01, CITE.K03, CITE.W_GLOSS, CITE.W22, CITE.W35, CITE.W40]),
    },
  ];

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    subtitle: c("Relic custody, covenants & true-sight"),
    cartouche: [222, 98],
    note: c("A visual guide to the weapons, oaths, and helm visions in Gene Wolfe’s The Wizard Knight. Band I tracks eight weapons, mounts, and artifacts from Parka’s Cave and Irringsmouth to the River Battle. Band II maps eight binding oaths across four realms beside the four-stage blood chain linking Baki, Able, Toug, Svon, and Disiri. Band III pairs surface appearances with what Setr’s Old Helm exposes at Redhall, Kingsdoom, and Greenflood. Band IV sets four competing readings directly above their textual seams. Toggle the three readings or thematic presets to isolate individual custody, true-sight, and changeling threads."),
    sources: src.list,
    hypotheses,
    dynamic: {
      lenses: [
        { id: "all", label: c("Full board") },
        { id: "blood-blades", label: c("Blades, oaths and blood") },
        { id: "true-sight", label: c("Setr’s Old Helm") },
        { id: "open-mysteries", label: c("Readings and seams") },
      ],
      presets: [
        { id: "all-ledger", label: c("Full board"), lens: "all", hypothesis: "surface-knight" },
        { id: "blood-and-blades", label: c("Blood and blades"), lens: "blood-blades", hypothesis: "surface-knight" },
        { id: "true-sight-helm", label: c("True-sight helm"), lens: "true-sight", hypothesis: "changeling-ben" },
        { id: "open-mysteries", label: c("Open mysteries"), lens: "open-mysteries", hypothesis: "dead-drakoritter" },
      ],
    },
    spec,
  };

  const places = {
    regions: {
      [c("Eight Relics & Custody")]: [24, 168, 1352, 184],
      [c("Binding Oaths & Boons")]: [24, 348, 860, 222],
      [c("Four Blood Covenants")]: [880, 348, 496, 222],
      [c("Setr’s Old Helm")]: [24, 566, 1352, 168],
      [c("Readings & Structural Seams")]: [24, 730, 1352, 206],
    },
  };

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: c("Blades, Oaths & Setr’s Helm"),
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  // Build 4 curated step-through routes across book-01 and book-02 referencing exact spec card names.
  const cardById = new Map(spec.filter((m) => m.id && m.name).map((m) => [m.id, m.name]));
  const buildBoardBook = (title, rawRoutes) => {
    const bSrc = sourceTable();
    const routes = rawRoutes.map((r) => {
      const visits = r.visits.map((v) => {
        const place = cardById.get(v.cardId);
        if (!place) throw new Error(`Unknown oaths board cardId in route ${r.name}: ${v.cardId}`);
        return {
          id: v.id,
          place,
          label: c(v.label),
          locator: c(v.locator),
          note: c(v.note),
          refs: bSrc.refs(v.cites),
        };
      });
      return {
        name: c(r.name),
        ...(r.major ? { major: true } : {}),
        ...(r.tint ? { tint: r.tint } : {}),
        time: c(r.time),
        note: c(r.note),
        refs: bSrc.refs(r.cites),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title,
      unit: "book",
      sources: bSrc.list,
      routes,
    };
  };

  const book01 = buildBoardBook(BOOK_K, [
    {
      name: "Weapons and relics of The Knight",
      major: true,
      tint: "#9e7226",
      time: "The Knight · Ch. 1–69",
      note: "Follows Able’s cut bow, Parka’s fate-thread bowstring, Ravd’s broken sword, Mori’s steel mace, and the drawing of Eterne from the Griffin’s well.",
      cites: [CITE.K01, CITE.K04, CITE.K16, CITE.K51, CITE.K68, CITE.K69],
      visits: [
        {
          id: "ob1-rel/bow",
          cardId: "relic-bow",
          label: "Spiny-orange bow and three seeds",
          locator: "The Knight · Ch. 1–2",
          note: "Parka turns the boy’s cut stave into an unstrung bow and hands him three seeds that carry his fate across Mythgarthr.",
          cites: [CITE.K01, CITE.K02],
        },
        {
          id: "ob1-rel/bowstring",
          cardId: "relic-bowstring",
          label: "Parka’s whispering cord",
          locator: "The Knight · Ch. 1, 51",
          note: "Wound from Parka’s loom in Aelfrice, the cord splits a target boulder and brings down a mountain cliff before Beel’s embassy.",
          cites: [CITE.K01, CITE.K51],
        },
        {
          id: "ob1-rel/battlemaid",
          cardId: "relic-battlemaid",
          label: "Ravd’s stamped blade",
          locator: "The Knight · Ch. 4, 14",
          note: "Sir Ravd’s sword breaks in the outlaw raid; Able recovers the hilt from Jer’s cave before turning south toward the sea.",
          cites: [CITE.K04, CITE.K14],
        },
        {
          id: "ob1-rel/swordbreaker",
          cardId: "relic-swordbreaker",
          label: "Mori’s steel mace",
          locator: "The Knight · Ch. 16, 20, 69",
          note: "Bought in Irringsmouth and kept oiled in cedar aboard Western Trader, the mace shatters a mutinous captain’s blade and passes to Toug.",
          cites: [CITE.K16, CITE.K20, CITE.K69],
        },
        {
          id: "ob1-rel/eterne",
          cardId: "relic-eterne",
          label: "Eterne drawn from cold water",
          locator: "The Knight · Ch. 68–69",
          note: "Diving beneath the Grotto of the Griffin yields golden armor and the mother of swords just before Grengarm strikes aloft.",
          cites: [CITE.K68, CITE.K69],
        },
      ],
    },
    {
      name: "Oaths and first blood of The Knight",
      tint: "#2e6b6b",
      time: "The Knight · Ch. 7–69",
      note: "Traces the sworn promises binding Able to Disiri, Kulili, Fire Aelf Baki, Duke Marder, Sir Garvaon, and Valkyrie Alvit.",
      cites: [CITE.K09, CITE.K27, CITE.K33, CITE.K34, CITE.K57, CITE.K69],
      visits: [
        {
          id: "ob1-oath/disiri",
          cardId: "oath-disiri",
          label: "Moss-Aelf accolade",
          locator: "The Knight · Ch. 7–9",
          note: "Moss-Aelf Queen Disiri restores Able’s held-back years, dubs him knight in Aelfrice, and claims young Toug out of mortal seasons.",
          cites: [CITE.K07, CITE.K09],
        },
        {
          id: "ob1-oath/kulili",
          cardId: "oath-kulili",
          label: "Root truce in the abyss",
          locator: "The Knight · Ch. 27",
          note: "Floating under Glas’s freezing pool, Able bargains with coiled Kulili and learns how the Aelf were shaped after humans above.",
          cites: [CITE.K27],
        },
        {
          id: "ob1-oath/baki-blood",
          cardId: "blood-baki-able",
          label: "Midnight blood at Sheerwall",
          locator: "The Knight · Ch. 33",
          note: "Broken in Sheerwall’s Marshal’s Tower, Able drinks Fire Aelf Baki’s burning blood and heals overnight, opening the four-part blood chain.",
          cites: [CITE.K33],
        },
        {
          id: "ob1-oath/marder",
          cardId: "oath-marder",
          label: "Holding the pass until ice",
          locator: "The Knight · Ch. 34, 43",
          note: "Swearing fealty to Duke Marder commits the green knight to guard Celidon’s northern mountain pass until harbor ice forms.",
          cites: [CITE.K34, CITE.K43],
        },
        {
          id: "ob1-oath/garvaon",
          cardId: "oath-garvaon",
          label: "Boon barring courtship",
          locator: "The Knight · Ch. 57",
          note: "Spending an owed boon beside Pouk’s pass ashes, widower Garvaon forbids Able from courting bride-tribute Lady Idnn.",
          cites: [CITE.K57],
        },
        {
          id: "ob1-oath/alvit",
          cardId: "oath-alvit",
          label: "Alvit catches falling Able",
          locator: "The Knight · Ch. 69",
          note: "Tumbling inverted from dying Grengarm’s back, Able falls straight into Valkyrie Alvit’s saddle and rides upward into Skai.",
          cites: [CITE.K69],
        },
      ],
    },
  ]);

  const book02 = buildBoardBook(BOOK_W, [
    {
      name: "Blood chain and Greenflood swap",
      major: true,
      tint: "#9c3543",
      time: "The Wizard · Ch. 3–40",
      note: "Follows Cloud’s sky gift, the three Volume 2 blood covenants, Uri’s stolen Sixth Fate blade, and King Arnthor’s fatal swap at Greenflood.",
      cites: [CITE.W03, CITE.W04, CITE.W12, CITE.W34, CITE.W39, CITE.W40],
      visits: [
        {
          id: "ob2-bld/valfather",
          cardId: "oath-valfather",
          label: "Restraint compact from Skai",
          locator: "The Wizard · Ch. 3, 36",
          note: "Valfather lends winged Cloud on condition Able restrain his Skai powers, a promise Able breaks to raise snow at Redhall’s besieged gate.",
          cites: [CITE.W03, CITE.W36],
        },
        {
          id: "ob2-bld/toug-baki",
          cardId: "blood-toug-baki",
          label: "Toug revives wounded Baki",
          locator: "The Wizard · Ch. 4",
          note: "In Bymir’s dark barn, Toug cups his own human blood for dying Baki, reversing Sheerwall’s debt and binding her oath to him.",
          cites: [CITE.W04],
        },
        {
          id: "ob2-bld/baki-svon",
          cardId: "blood-baki-svon",
          label: "Blood slipped into Svon’s cup",
          locator: "The Wizard · Ch. 12",
          note: "During Utgard’s winter siege, Baki drops Fire Aelf blood into Sir Svon’s wine to mend him before the dark hall melee.",
          cites: [CITE.W12],
        },
        {
          id: "ob2-bld/sixth-fate",
          cardId: "relic-sixth-fate",
          label: "Ice-Aelf sword traded for Eterne",
          locator: "The Wizard · Ch. 34, 39–40",
          note: "Uri steals the thirsting blade from seven chains; Arnthor trades Eterne back for it at Greenflood and dies slaying the Black Caan.",
          cites: [CITE.W34, CITE.W39, CITE.W40],
        },
        {
          id: "ob2-bld/art-disiri",
          cardId: "blood-art-disiri",
          label: "Art feeds Disiri lasting flesh",
          locator: "The Wizard · Ch. 40",
          note: "After Greenflood’s victory, Art feeds Disiri his own blood until Setr’s helm reflects a living woman beside the stream.",
          cites: [CITE.W40],
        },
      ],
    },
    {
      name: "Setr’s Old Helm visions",
      tint: "#3e5c8a",
      time: "The Wizard · Ch. 27–40",
      note: "Steps through every glamour stripped away by Setr’s iron helm across Redhall, Kingsdoom’s lists, and the Greenflood ford.",
      cites: [CITE.W27, CITE.W30, CITE.W31, CITE.W40],
      visits: [
        {
          id: "ob2-hlm/helm",
          cardId: "relic-helm",
          label: "Borda brings Setr’s iron helm",
          locator: "The Wizard · Ch. 27, 40",
          note: "Received at Redhall and finally sunk into dawn-lit Greenflood, the battered iron helm strips illusions from spirits, beasts, and gods.",
          cites: [CITE.W27, CITE.W40],
        },
        {
          id: "ob2-hlm/uri-baki",
          cardId: "helm-uri-baki",
          label: "Fire Aelf exposed as coal",
          locator: "The Wizard · Ch. 28, 30",
          note: "Looking through the visor exposes glowing Uri and Baki as dark coals and offal shaped by Kulili’s craft.",
          cites: [CITE.W28, CITE.W30],
        },
        {
          id: "ob2-hlm/org",
          cardId: "helm-org",
          label: "Cellar ogre seen as vermin",
          locator: "The Wizard · Ch. 30–31",
          note: "Beneath the helm’s gaze, unseen cellar servant Org shifts into a swarming predator that sends King Arnthor fleeing upstairs.",
          cites: [CITE.W30, CITE.W31],
        },
        {
          id: "ob2-hlm/gylf",
          cardId: "helm-gylf",
          label: "Shaggy dog revealed in gold",
          locator: "The Wizard · Ch. 31",
          note: "Where mortals see a gaunt black hound, the iron helm shows Skai’s golden hunter walking at Able’s heel.",
          cites: [CITE.W31],
        },
        {
          id: "ob2-hlm/valfather",
          cardId: "helm-valfather",
          label: "Valfather’s bright shadow",
          locator: "The Wizard · Ch. 40",
          note: "Above Greenflood’s battlefield, the helm reduces even Skai’s high sovereign to a bright shadow cast down from higher realms.",
          cites: [CITE.W40],
        },
        {
          id: "ob2-hlm/disiri",
          cardId: "helm-disiri",
          label: "Mud spirit turned living bride",
          locator: "The Wizard · Ch. 40",
          note: "First revealed as mossy river clay, Disiri stands reflected as a true mortal bride once she drinks Art’s blood.",
          cites: [CITE.W40],
        },
        {
          id: "ob2-hlm/ben",
          cardId: "helm-berthold-ben",
          label: "Berthold glimpsed as Ben",
          locator: "The Wizard · Ch. 40",
          note: "Seeing rejuvenated Bold Berthold beside young Gerda as Ben by a campfire triggers the opening sentence of Volume 1.",
          cites: [CITE.W40],
        },
      ],
    },
  ]);

  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book01);
  writeJSON(path.join(dir, "book-02.json"), book02);
  writeStage(dir, "live");

  const claimCount = spec.filter((m) => m.note).length;
  return {
    dir,
    sheetId: SHEET_ID,
    markCount: spec.length,
    claimCount,
    sourceCount: src.list.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  const res = buildOathsBoard(outBase);
  console.log(
    `[oaths] wrote ${res.sheetId} -> ${res.dir} (${res.markCount} marks, ${res.claimCount} claims, ${res.sourceCount} sources)`
  );
}

module.exports = { buildOathsBoard };
