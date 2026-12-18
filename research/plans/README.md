# Mythograph Individual Source Execution Plans (All 146 Open Groups)

This directory contains a **self-contained, low-ambiguity execution plan** for every one of the **146 remaining open source groups** in the Mythograph corpus (`001` through `146`), anchored to the shared non-negotiable standard in [**`PROTOCOL.md`**](PROTOCOL.md).

> **Master Dispatch Order (All 162 Items — Gene Wolfe First):** See [**`ORDER.md`**](ORDER.md) for the authoritative unified execution queue combining all 20 Gene Wolfe items (4 existing groups + 16 new novel plans in [`gene-wolfe/`](gene-wolfe/README.md)) and the remaining 142 open corpus remediation groups.

Every individual plan is engineered so that **even a weaker or cold AI agent** working inside an isolated worktree receives exact file-ownership boundaries, exact local dossier inventories, tailored primary-source search procedures, an exact hit-list of every blocked citation on every sheet/plate/`work.field`, exact per-sheet visual form & hard floor specifications (`p25` byte floor + structural + analytical layers + geometry invariants + `review.js` cleanup), copy-pasteable render/verification commands, and strict anti-padding / anti-fabrication exit gates.

## Corpus Open-Work Summary (Live Baseline at `feature/mythograph`)

| Category | Count |
| --- | ---: |
| **Total open source groups with individual plans** | **146** (out of 235 corpus groups) |
| **Tier 1 — P0 Critical Stub groups** | **45** (59 P0 sheets) |
| **Tier 2 — P1 Depth / Structural groups (no reading gap)** | **65** |
| **Tier 3 — P1 Reading-Access Gap groups** | **5** (21 sheets in `reading-access.md`) |
| **Tier 4 — P2 Citation / Minor Polish groups** | **24** (149 P2 sheets) |
| **Tier 5/6 — Plate-Only & Wave-3 Deferred groups** | **7** (1 plate-only+Wave3, 6 Wave-3-only) |
| **Total failing atlas sheets covered** | **356** (across 759 corpus sheets; 403 currently passing) |
| **Flagged volume plates covered** | **137** |
| **Groups with blocked `work.field` citations covered** | **14** |
| **Deferred Wave-3 works covered** | **15** across **9** groups |
| **Existing in-flight dirty worktrees diagnosed** | **4** (`space-trilogy`, `herodotus`, `mandeville`, `anabasis`) |

## How to Dispatch an Agent on Any Group

1. Provision a fresh detached worktree from current `feature/mythograph` HEAD (or inspect the worktree diagnostic banner inside plans `001`–`004` if salvaging partial work).
2. Hand the executing agent **two files only**:
   - `research/plans/PROTOCOL.md` (shared laws, source hierarchy, visual rubric, verification pipeline)
   - `research/plans/<NNN>-<group>.md` (complete bespoke specification for that source group)
3. Require the agent to deliver uncommitted changes inside its owned paths, a valid `patches/<group>.json`, and `.scratch/report.md` (including rendered PNG proof from `>= 4` visual inspection rounds).
4. Integrate approved worktrees through the coordinator via `.scratch/depth/group.js <group> merge` + `tools/merge-patches.js`, then run corpus validation (`check-sheets`, `lint-canon.js`, `tests/*.test.js`, `tools/depth-report.js`).

## Master Ordered Dispatch Index (`001` – `146`)

| Rank | Plan / Group | Tier | Subject | Works | Sheets (Fail / Total) | Visual Archetype(s) | Min DepthScore | Blocked Refs | Flags |
| ---: | --- | --- | --- | ---: | ---: | --- | ---: | ---: | --- |
| 001 | [`space-trilogy`](001-space-trilogy.md) | P0 Critical Stub | `pilgrims` | 4 | 4 / 4 | `stars`, `diagram:board`, `timeline:warp` | 0.625 | 0 | In-flight WT, Gen, Brief |
| 002 | [`herodotus`](002-herodotus.md) | P0 Critical Stub | `history` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.627 | 0 | In-flight WT, Gen, Brief |
| 003 | [`mandeville`](003-mandeville.md) | P0 Critical Stub | `history` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.628 | 0 | In-flight WT, Gen, Brief |
| 004 | [`anabasis`](004-anabasis.md) | P0 Critical Stub | `history` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.644 | 0 | In-flight WT, Gen, Brief |
| 005 | [`red-chamber`](005-red-chamber.md) | P0 Critical Stub | `asia` | 1 | 3 / 3 | `diagram:board`, `land`, `genealogy` | 0.654 | 0 | Staged WT, Gen, Brief |
| 006 | [`marco-polo`](006-marco-polo.md) | P0 Critical Stub | `history` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.673 | 0 | Staged WT, Gen, Brief |
| 007 | [`ibn-battuta`](007-ibn-battuta.md) | P0 Critical Stub | `history` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.673 | 0 | Staged WT, Gen |
| 008 | [`dandelion-dynasty`](008-dandelion-dynasty.md) | P0 Critical Stub | `series` | 4 | 4 / 4 | `land`, `genealogy`, `timeline:chronicle`, `diagram:board` | 0.679 | 0 | Staged WT, Gen |
| 009 | [`eighty-days`](009-eighty-days.md) | P0 Critical Stub | `travel` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.683 | 0 | Staged WT, Gen, Brief |
| 010 | [`diamond-age`](010-diamond-age.md) | P0 Critical Stub | `stephenson` | 1 | 2 / 2 | `diagram:board`, `timeline:chronicle` | 0.697 | 6 | Staged WT, Gen |
| 011 | [`gallic-war`](011-gallic-war.md) | P0 Critical Stub | `history` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.700 | 0 | Staged WT, Gen, Brief |
| 012 | [`gulliver`](012-gulliver.md) | P0 Critical Stub | `travel` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.713 | 0 | Staged WT, Gen, Brief |
| 013 | [`dark`](013-dark.md) | P0 Critical Stub | `memory` | 3 | 4 / 4 | `land`, `genealogy`, `timeline:cycle`, `diagram:mandala` | 0.742 | 13 | Staged WT |
| 014 | [`rifters`](014-rifters.md) | P0 Critical Stub | `memory` | 3 | 4 / 4 | `elevation`, `land`, `timeline:chronicle`, `diagram:flow` | 0.753 | 23 | Staged WT |
| 015 | [`terra-ignota`](015-terra-ignota.md) | P0 Critical Stub | `series` | 4 | 4 / 4 | `elevation`, `genealogy`, `timeline:chronicle`, `diagram:board` | 0.762 | 5 | Staged WT, Gen |
| 016 | [`name-of-the-rose`](016-name-of-the-rose.md) | P0 Critical Stub | `classics` | 1 | 3 / 3 | `elevation`, `timeline:clock`, `diagram:testimony` | 0.765 | 2 | Staged WT |
| 017 | [`middlemarch`](017-middlemarch.md) | P0 Critical Stub | `britain` | 1 | 1 / 1 | `genealogy` | 0.792 | 0 | Staged WT, Brief |
| 018 | [`anathem`](018-anathem.md) | P0 Critical Stub | `speculative` | 1 | 3 / 3 | `elevation`, `timeline:warp`, `diagram:board` | 0.800 | 0 | Staged WT, Gen |
| 019 | [`children-of-time`](019-children-of-time.md) | P0 Critical Stub | `tchaikovsky` | 5 | 3 / 3 | `stars`, `diagram:board`, `timeline:warp` | 0.806 | 6 | Staged WT, Gen |
| 020 | [`home-world`](020-home-world.md) | P0 Critical Stub | `stories` | 1 | 2 / 2 | `diagram:board`, `timeline:chronicle` | 0.822 | 0 | Staged WT, Gen |
| 021 | [`liaisons`](021-liaisons.md) | P0 Critical Stub | `stories` | 1 | 2 / 2 | `diagram:board`, `timeline:clock` | 0.833 | 0 | Gen, Brief |
| 022 | [`thucydides`](022-thucydides.md) | P0 Critical Stub | `history` | 1 | 3 / 3 | `land`, `diagram:itinerary`, `timeline:chronicle` | 0.833 | 0 | Gen, Brief |
| 023 | [`udolpho`](023-udolpho.md) | P0 Critical Stub | `stories` | 1 | 2 / 2 | `elevation`, `diagram:testimony` | 0.837 | 0 | Gen, Brief |
| 024 | [`thousand-nights`](024-thousand-nights.md) | P0 Critical Stub | `asia` | 1 | 2 / 2 | `diagram:board`, `timeline:clock` | 0.837 | 0 | Gen, Brief |
| 025 | [`wizard-knight`](025-wizard-knight.md) | P0 Critical Stub | `memory` | 2 | 4 / 4 | `elevation`, `land`, `timeline:warp`, `diagram:cosmology` | 0.845 | 24 | — |
| 026 | [`treasure-island`](026-treasure-island.md) | P0 Critical Stub | `travel` | 1 | 1 / 1 | `land` | 0.867 | 0 | — |
| 027 | [`owl-creek`](027-owl-creek.md) | P0 Critical Stub | `stories` | 1 | 2 / 2 | `elevation`, `diagram:testimony` | 0.882 | 0 | Gen |
| 028 | [`decameron`](028-decameron.md) | P0 Critical Stub | `poetry` | 1 | 1 / 2 | `diagram:board`, `timeline:clock` | 0.902 | 0 | Gen |
| 029 | [`dune`](029-dune.md) | P0 Critical Stub | `worlds` | 6 | 5 / 5 | `land`, `stars`, `genealogy`, `timeline:chronicle`, `diagram:faction-board` | 0.917 | 64 | Field(2) |
| 030 | [`green-bone`](030-green-bone.md) | P0 Critical Stub | `epic` | 3 | 5 / 5 | `land`, `genealogy`, `timeline:braid`, `diagram:ledger` | 0.920 | 65 | Field(1) |
| 031 | [`expert-system`](031-expert-system.md) | P0 Critical Stub | `tchaikovsky` | 3 | 2 / 2 | `diagram:board`, `timeline:chronicle` | 0.928 | 7 | Wave3(1), Gen |
| 032 | [`moby-dick`](032-moby-dick.md) | P0 Critical Stub | `classics` | 1 | 6 / 6 | `land`, `timeline:chronicle`, `diagram:matrix`, `diagram:cast-hierarchy`, `diagram:ledger`, `diagram:concordance` | 0.944 | 41 | — |
| 033 | [`iliad`](033-iliad.md) | P0 Critical Stub | `classics` | 1 | 2 / 4 | `land`, `genealogy`, `timeline:chronicle`, `diagram:ledger` | 0.955 | 6 | — |
| 034 | [`ulysses`](034-ulysses.md) | P0 Critical Stub | `modern` | 1 | 4 / 4 | `land`, `timeline:clock`, `diagram:matrix`, `diagram:score` | 0.958 | 59 | — |
| 035 | [`aegypt`](035-aegypt.md) | P0 Critical Stub | `fantastic` | 4 | 3 / 3 | `land`, `timeline:warp`, `diagram:forks` | 0.965 | 52 | — |
| 036 | [`bas-lag`](036-bas-lag.md) | P0 Critical Stub | `fantastic` | 3 | 4 / 4 | `land`, `timeline:chronicle`, `diagram:forks` | 0.968 | 36 | — |
| 037 | [`pirate-freedom`](037-pirate-freedom.md) | P0 Critical Stub | `memory` | 1 | 3 / 3 | `land`, `timeline:cycle`, `diagram:forks` | 0.986 | 18 | — |
| 038 | [`sorcerers-house`](038-sorcerers-house.md) | P0 Critical Stub | `memory` | 1 | 3 / 3 | `elevation`, `timeline:clock`, `diagram:testimony` | 0.993 | 8 | — |
| 039 | [`piranesi`](039-piranesi.md) | P0 Critical Stub | `memory` | 1 | 4 / 4 | `elevation`, `timeline:clock`, `diagram:epistemic`, `diagram:concordance` | 1.000 | 51 | — |
| 040 | [`solar-cycle`](040-solar-cycle.md) | P0 Critical Stub | `memory` | 12 | 6 / 6 | `land`, `elevation`, `genealogy`, `timeline:cycle`, `diagram:epistemic` | 1.000 | 69 | — |
| 041 | [`between-two-fires`](041-between-two-fires.md) | P0 Critical Stub | `fantastic` | 1 | 3 / 3 | `land`, `timeline:chronicle`, `diagram:itinerary` | 1.000 | 51 | — |
| 042 | [`vineland`](042-vineland.md) | P0 Critical Stub | `pynchon` | 1 | 4 / 4 | `land`, `genealogy`, `timeline:chronicle`, `diagram:testimony` | 1.000 | 57 | — |
| 043 | [`hyperion`](043-hyperion.md) | P0 Critical Stub | `memory` | 4 | 5 / 5 | `stars`, `land`, `genealogy`, `timeline:cycle`, `diagram:epistemic` | 1.000 | 69 | Field(1) |
| 044 | [`wheel-of-time`](044-wheel-of-time.md) | P0 Critical Stub | `epic` | 15 | 3 / 4 | `land`, `genealogy`, `timeline:cycle`, `diagram:cosmology` | 1.000 | 20 | — |
| 045 | [`narnia`](045-narnia.md) | P0 Critical Stub | `pilgrims` | 7 | 1 / 1 | `land` | 1.000 | 15 | Brief |
| 046 | [`beyond-this-dark-house`](046-beyond-this-dark-house.md) | P1 Depth / Structural | `kay` | 1 | 2 / 2 | `diagram:board` | 0.565 | 0 | Gen, Brief |
| 047 | [`hindoo-tales`](047-hindoo-tales.md) | P1 Depth / Structural | `asia` | 1 | 2 / 2 | `elevation`, `diagram:testimony` | 0.580 | 0 | Gen, Brief |
| 048 | [`carmilla-screw`](048-carmilla-screw.md) | P1 Depth / Structural | `stage` | 2 | 2 / 2 | `elevation`, `land` | 0.584 | 0 | Brief |
| 049 | [`panchatantra`](049-panchatantra.md) | P1 Depth / Structural | `sacred` | 1 | 1 / 2 | `diagram:board` | 0.625 | 0 | Gen, Brief |
| 050 | [`spoon-river`](050-spoon-river.md) | P1 Depth / Structural | `stories` | 1 | 2 / 2 | `diagram:board` | 0.625 | 0 | Gen |
| 051 | [`signal-man`](051-signal-man.md) | P1 Depth / Structural | `stories` | 1 | 2 / 2 | `elevation`, `diagram:testimony` | 0.660 | 0 | Gen |
| 052 | [`madame-bovary`](052-madame-bovary.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `land` | 0.700 | 0 | Brief |
| 053 | [`frankenstein`](053-frankenstein.md) | P1 Depth / Structural | `britain` | 1 | 2 / 2 | `diagram:board`, `land` | 0.725 | 0 | Brief |
| 054 | [`germinal`](054-germinal.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `elevation` | 0.740 | 0 | Brief |
| 055 | [`short-fiction`](055-short-fiction.md) | P1 Depth / Structural | `kayextras` | 2 | 2 / 2 | `diagram:board` | 0.750 | 0 | Gen |
| 056 | [`woman-in-white`](056-woman-in-white.md) | P1 Depth / Structural | `britain` | 1 | 1 / 1 | `diagram:board` | 0.750 | 0 | Brief |
| 057 | [`wuthering-heights`](057-wuthering-heights.md) | P1 Depth / Structural | `britain` | 1 | 1 / 1 | `genealogy` | 0.796 | 2 | Brief |
| 058 | [`jane-eyre`](058-jane-eyre.md) | P1 Depth / Structural | `britain` | 1 | 1 / 1 | `elevation` | 0.807 | 0 | Brief |
| 059 | [`the-wire`](059-the-wire.md) | P1 Depth / Structural | `media` | 5 | 1 / 1 | `land` | 0.821 | 10 | Brief |
| 060 | [`anna-karenina`](060-anna-karenina.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `elevation` | 0.840 | 0 | Brief |
| 061 | [`dolls-house`](061-dolls-house.md) | P1 Depth / Structural | `stage` | 1 | 1 / 1 | `elevation` | 0.840 | 0 | Brief |
| 062 | [`great-expectations`](062-great-expectations.md) | P1 Depth / Structural | `britain` | 1 | 2 / 2 | `land`, `elevation` | 0.840 | 0 | Brief |
| 063 | [`moonstone`](063-moonstone.md) | P1 Depth / Structural | `britain` | 1 | 1 / 1 | `elevation` | 0.840 | 0 | Brief |
| 064 | [`popol-vuh`](064-popol-vuh.md) | P1 Depth / Structural | `legends` | 1 | 1 / 1 | `elevation` | 0.847 | 0 | Brief |
| 065 | [`divine-comedy`](065-divine-comedy.md) | P1 Depth / Structural | `classics` | 1 | 3 / 3 | `elevation`, `timeline:clock`, `diagram:cosmology` | 0.847 | 7 | — |
| 066 | [`les-miserables`](066-les-miserables.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `land` | 0.850 | 0 | Brief |
| 067 | [`babel`](067-babel.md) | P1 Depth / Structural | `fantastic` | 4 | 3 / 3 | `elevation`, `timeline:braid`, `diagram:flow` | 0.861 | 2 | — |
| 068 | [`master-and-margarita`](068-master-and-margarita.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `land` | 0.867 | 2 | Brief |
| 069 | [`dead-souls`](069-dead-souls.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `elevation` | 0.873 | 0 | Brief |
| 070 | [`foundation`](070-foundation.md) | P1 Depth / Structural | `worlds` | 7 | 5 / 5 | `stars`, `land`, `genealogy`, `timeline:chronicle`, `diagram:phase-space` | 0.875 | 85 | — |
| 071 | [`beowulf`](071-beowulf.md) | P1 Depth / Structural | `legends` | 1 | 1 / 1 | `elevation` | 0.880 | 0 | Brief |
| 072 | [`hamlet`](072-hamlet.md) | P1 Depth / Structural | `stage` | 1 | 1 / 1 | `elevation` | 0.880 | 0 | Brief |
| 073 | [`king-lear`](073-king-lear.md) | P1 Depth / Structural | `stage` | 1 | 1 / 1 | `elevation` | 0.880 | 0 | Brief |
| 074 | [`pride-prejudice`](074-pride-prejudice.md) | P1 Depth / Structural | `britain` | 1 | 1 / 1 | `land` | 0.883 | 34 | Brief |
| 075 | [`brothers-karamazov`](075-brothers-karamazov.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `elevation` | 0.887 | 0 | Brief |
| 076 | [`gormenghast`](076-gormenghast.md) | P1 Depth / Structural | `fantastic` | 3 | 5 / 5 | `elevation`, `land`, `genealogy`, `timeline:chronicle`, `diagram:matrix` | 0.887 | 65 | — |
| 077 | [`kafka`](077-kafka.md) | P1 Depth / Structural | `media` | 2 | 1 / 2 | `elevation`, `land` | 0.895 | 0 | Brief |
| 078 | [`banished`](078-banished.md) | P1 Depth / Structural | `kingdoms` | 7 | 3 / 3 | `land`, `timeline:braid`, `diagram:cast-hierarchy` | 0.900 | 18 | Field(1) |
| 079 | [`last-man`](079-last-man.md) | P1 Depth / Structural | `britain` | 1 | 1 / 1 | `land` | 0.917 | 0 | Brief |
| 080 | [`malazan`](080-malazan.md) | P1 Depth / Structural | `malazan` | 32 | 5 / 7 | `land`, `elevation`, `genealogy`, `timeline:chronicle`, `diagram:cosmology`, `diagram:flow` | 0.920 | 113 | Field(3) |
| 081 | [`eddas`](081-eddas.md) | P1 Depth / Structural | `legends` | 2 | 1 / 2 | `elevation`, `diagram:board` | 0.920 | 0 | Brief |
| 082 | [`gilgamesh`](082-gilgamesh.md) | P1 Depth / Structural | `legends` | 1 | 1 / 1 | `elevation` | 0.920 | 0 | Brief |
| 083 | [`macbeth`](083-macbeth.md) | P1 Depth / Structural | `stage` | 1 | 1 / 1 | `land` | 0.925 | 20 | Brief |
| 084 | [`crime-and-punishment`](084-crime-and-punishment.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `land` | 0.925 | 0 | Brief |
| 085 | [`betrothed`](085-betrothed.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `land` | 0.927 | 0 | Brief |
| 086 | [`earthsea`](086-earthsea.md) | P1 Depth / Structural | `fantastic` | 6 | 4 / 4 | `land`, `genealogy`, `timeline:chronicle`, `diagram:epistemic` | 0.933 | 75 | Field(1) |
| 087 | [`empire-of-salt`](087-empire-of-salt.md) | P1 Depth / Structural | `kingdoms` | 3 | 4 / 4 | `land`, `timeline:braid`, `diagram:faction-board` | 0.933 | 11 | — |
| 088 | [`rashomon`](088-rashomon.md) | P1 Depth / Structural | `media` | 1 | 1 / 1 | `elevation` | 0.940 | 2 | Brief |
| 089 | [`poe`](089-poe.md) | P1 Depth / Structural | `stage` | 5 | 1 / 1 | `elevation` | 0.940 | 0 | Brief |
| 090 | [`nibelungenlied`](090-nibelungenlied.md) | P1 Depth / Structural | `legends` | 1 | 1 / 1 | `land` | 0.946 | 0 | Brief |
| 091 | [`suttree`](091-suttree.md) | P1 Depth / Structural | `border` | 1 | 3 / 3 | `land`, `timeline:chronicle`, `diagram:concordance` | 0.950 | 31 | — |
| 092 | [`sun-eater`](092-sun-eater.md) | P1 Depth / Structural | `worlds` | 7 | 4 / 6 | `stars`, `land`, `genealogy`, `timeline:warp`, `diagram:faction-board` | 0.957 | 8 | — |
| 093 | [`red-rising`](093-red-rising.md) | P1 Depth / Structural | `worlds` | 6 | 5 / 6 | `stars`, `land`, `genealogy`, `timeline:braid`, `diagram:cast-hierarchy` | 0.967 | 54 | Field(1) |
| 094 | [`dracula`](094-dracula.md) | P1 Depth / Structural | `classics` | 1 | 1 / 3 | `land`, `timeline:chronicle`, `diagram:testimony` | 0.967 | 0 | — |
| 095 | [`monte-cristo`](095-monte-cristo.md) | P1 Depth / Structural | `classics` | 1 | 1 / 4 | `land`, `genealogy`, `timeline:chronicle`, `diagram:faction-board` | 0.967 | 0 | — |
| 096 | [`war-and-peace`](096-war-and-peace.md) | P1 Depth / Structural | `europe` | 1 | 1 / 1 | `land` | 0.967 | 0 | Brief |
| 097 | [`burnt-njal`](097-burnt-njal.md) | P1 Depth / Structural | `legends` | 1 | 1 / 1 | `elevation` | 0.967 | 0 | Brief |
| 098 | [`zafon`](098-zafon.md) | P1 Depth / Structural | `memory` | 4 | 4 / 4 | `land`, `genealogy`, `timeline:warp`, `diagram:epistemic` | 0.975 | 93 | Field(1) |
| 099 | [`dying-earth`](099-dying-earth.md) | P1 Depth / Structural | `fantastic` | 4 | 3 / 3 | `land`, `timeline:chronicle`, `diagram:ledger` | 0.979 | 32 | — |
| 100 | [`mrs-dalloway`](100-mrs-dalloway.md) | P1 Depth / Structural | `modern` | 1 | 3 / 4 | `land`, `timeline:clock`, `diagram:mandala`, `diagram:score` | 0.981 | 39 | — |
| 101 | [`euripides`](101-euripides.md) | P1 Depth / Structural | `stage` | 2 | 1 / 1 | `elevation` | 0.987 | 0 | Brief |
| 102 | [`blood-meridian`](102-blood-meridian.md) | P1 Depth / Structural | `border` | 1 | 3 / 3 | `land`, `timeline:chronicle`, `diagram:flow` | 1.000 | 105 | — |
| 103 | [`lost`](103-lost.md) | P1 Depth / Structural | `media` | 6 | 2 / 2 | `land`, `elevation` | 1.000 | 46 | Brief |
| 104 | [`inherent-vice`](104-inherent-vice.md) | P1 Depth / Structural | `pynchon` | 1 | 3 / 3 | `land`, `timeline:clock`, `diagram:faction-board` | 1.000 | 29 | — |
| 105 | [`odyssey`](105-odyssey.md) | P1 Depth / Structural | `classics` | 1 | 5 / 5 | `land`, `genealogy`, `timeline:warp`, `diagram:matrix`, `diagram:itinerary` | 1.000 | 45 | — |
| 106 | [`outer-dark`](106-outer-dark.md) | P1 Depth / Structural | `border` | 1 | 3 / 3 | `elevation`, `timeline:braid`, `diagram:testimony` | 1.000 | 14 | — |
| 107 | [`sherlock-holmes`](107-sherlock-holmes.md) | P1 Depth / Structural | `britain` | 9 | 2 / 2 | `land`, `elevation` | 1.000 | 9 | Brief |
| 108 | [`middle-earth`](108-middle-earth.md) | P1 Depth / Structural | `epic` | 8 | 3 / 5 | `land`, `genealogy`, `timeline:braid`, `diagram:mandala` | 1.000 | 8 | — |
| 109 | [`aeneid`](109-aeneid.md) | P1 Depth / Structural | `classics` | 1 | 2 / 4 | `land`, `genealogy`, `timeline:warp`, `diagram:itinerary` | 1.000 | 0 | — |
| 110 | [`kalevala`](110-kalevala.md) | P1 Depth / Structural | `sacred` | 1 | 1 / 4 | `land`, `genealogy`, `diagram:board`, `timeline:chronicle` | 1.000 | 0 | Staged WT, Gen, Brief |
| 111 | [`tyrant-philosophers`](111-tyrant-philosophers.md) | P1 Reading-Access Gap | `tchaikovsky` | 6 | 8 / 12 | `elevation`, `diagram:board`, `timeline:chronicle` | 1.000 | 0 | Gap, Wave3(1), Gen |
| 112 | [`bomb-light`](112-bomb-light.md) | P1 Reading-Access Gap | `stephenson` | 2 | 2 / 3 | `land`, `diagram:board`, `timeline:warp` | 1.000 | 0 | Gap, Gen |
| 113 | [`dogs-of-war`](113-dogs-of-war.md) | P1 Reading-Access Gap | `tchaikovsky` | 3 | 1 / 6 | `diagram:board`, `timeline:chronicle` | 1.000 | 0 | Gap, Gen |
| 114 | [`final-architecture`](114-final-architecture.md) | P1 Reading-Access Gap | `tchaikovsky` | 4 | 2 / 6 | `stars`, `diagram:board`, `timeline:chronicle` | 1.000 | 0 | Gap, Gen |
| 115 | [`low-town`](115-low-town.md) | P1 Reading-Access Gap | `speculative` | 4 | 8 / 14 | `land`, `diagram:board`, `timeline:chronicle`, `timeline:warp`, `genealogy` | 1.000 | 0 | Staged WT, Gap, Gen |
| 116 | [`little-big`](116-little-big.md) | P2 Citation / Polish | `fantastic` | 1 | 4 / 4 | `land`, `genealogy`, `timeline:warp`, `diagram:mandala` | 0.938 | 44 | — |
| 117 | [`journey-to-the-west`](117-journey-to-the-west.md) | P2 Citation / Polish | `classics` | 1 | 3 / 3 | `land`, `timeline:warp`, `diagram:cast-hierarchy` | 0.967 | 92 | — |
| 118 | [`gravitys-rainbow`](118-gravitys-rainbow.md) | P2 Citation / Polish | `pynchon` | 1 | 3 / 3 | `land`, `timeline:cycle`, `diagram:phase-space` | 0.967 | 79 | — |
| 119 | [`mason-dixon`](119-mason-dixon.md) | P2 Citation / Polish | `pynchon` | 1 | 3 / 3 | `land`, `timeline:warp`, `diagram:itinerary` | 0.967 | 62 | — |
| 120 | [`tempest`](120-tempest.md) | P2 Citation / Polish | `stage` | 1 | 1 / 1 | `land` | 0.967 | 1 | Brief |
| 121 | [`grettir`](121-grettir.md) | P2 Citation / Polish | `legends` | 1 | 1 / 1 | `land` | 0.967 | 0 | Brief |
| 122 | [`heike`](122-heike.md) | P2 Citation / Polish | `legends` | 1 | 1 / 1 | `land` | 0.967 | 0 | Brief |
| 123 | [`broken-earth`](123-broken-earth.md) | P2 Citation / Polish | `fantastic` | 3 | 3 / 3 | `land`, `genealogy`, `timeline:warp` | 1.000 | 93 | Field(3) |
| 124 | [`elderlings`](124-elderlings.md) | P2 Citation / Polish | `kingdoms` | 16 | 4 / 4 | `land`, `genealogy`, `timeline:braid`, `diagram:faction-board` | 1.000 | 111 | Field(1) |
| 125 | [`border-trilogy`](125-border-trilogy.md) | P2 Citation / Polish | `border` | 3 | 3 / 3 | `land`, `timeline:warp`, `diagram:itinerary` | 1.000 | 82 | Field(1) |
| 126 | [`expanse`](126-expanse.md) | P2 Citation / Polish | `worlds` | 9 | 4 / 4 | `stars`, `timeline:braid`, `diagram:flow` | 1.000 | 98 | Field(3) |
| 127 | [`three-body`](127-three-body.md) | P2 Citation / Polish | `worlds` | 3 | 4 / 4 | `stars`, `timeline:warp`, `diagram:phase-space` | 1.000 | 83 | Field(3) |
| 128 | [`black-company`](128-black-company.md) | P2 Citation / Polish | `annals` | 10 | 4 / 4 | `land`, `genealogy`, `timeline:braid`, `diagram:flow` | 1.000 | 45 | — |
| 129 | [`elric`](129-elric.md) | P2 Citation / Polish | `annals` | 6 | 3 / 3 | `land`, `timeline:cycle`, `diagram:cosmology` | 1.000 | 42 | — |
| 130 | [`first-law`](130-first-law.md) | P2 Citation / Polish | `kingdoms` | 10 | 4 / 5 | `land`, `elevation`, `genealogy`, `timeline:braid`, `diagram:faction-board` | 1.000 | 39 | — |
| 131 | [`covenant`](131-covenant.md) | P2 Citation / Polish | `annals` | 10 | 3 / 3 | `land`, `timeline:warp`, `diagram:phase-space` | 1.000 | 40 | — |
| 132 | [`firefall`](132-firefall.md) | P2 Citation / Polish | `memory` | 2 | 3 / 3 | `stars`, `timeline:braid`, `diagram:phase-space` | 1.000 | 28 | — |
| 133 | [`coldfire`](133-coldfire.md) | P2 Citation / Polish | `annals` | 5 | 3 / 3 | `land`, `timeline:chronicle`, `diagram:phase-space` | 1.000 | 25 | — |
| 134 | [`borges`](134-borges.md) | P2 Citation / Polish | `media` | 2 | 1 / 1 | `elevation` | 1.000 | 35 | Brief |
| 135 | [`asoiaf`](135-asoiaf.md) | P2 Citation / Polish | `epic` | 8 | 4 / 4 | `land`, `genealogy`, `timeline:braid`, `diagram:faction-board` | 1.000 | 13 | Field(1) |
| 136 | [`invisible-cities`](136-invisible-cities.md) | P2 Citation / Polish | `media` | 1 | 1 / 1 | `diagram:board` | 1.000 | 20 | Brief |
| 137 | [`second-apocalypse`](137-second-apocalypse.md) | P2 Citation / Polish | `annals` | 7 | 4 / 4 | `land`, `genealogy`, `timeline:chronicle`, `diagram:cosmology` | 1.000 | 17 | — |
| 138 | [`tale-two-cities`](138-tale-two-cities.md) | P2 Citation / Polish | `britain` | 1 | 1 / 1 | `land` | 1.000 | 15 | Brief |
| 139 | [`twin-peaks`](139-twin-peaks.md) | P2 Citation / Polish | `media` | 4 | 1 / 1 | `land` | 1.000 | 10 | Brief |
| 140 | [`editorial-and-screen`](140-editorial-and-screen.md) | Plate-Only + Wave 3 | `kayextras` | 1 | 0 / 0 | *(plates/Wave 3)* | — | 1 | Wave3(1) |
| 141 | [`broken-empire`](141-broken-empire.md) | Wave-3 Deferred Only | `series` | 12 | 0 / 11 | `land`, `genealogy`, `timeline:warp`, `diagram:board`, `timeline:chronicle`, `elevation` | — | 0 | Wave3(4), Gen |
| 142 | [`shorter-works`](142-shorter-works.md) | Wave-3 Deferred Only | `shorter` | 17 | 0 / 15 | `diagram:board`, `land` | — | 0 | Wave3(3), Gen |
| 143 | [`shared-worlds`](143-shared-worlds.md) | Wave-3 Deferred Only | `worldbooks` | 15 | 0 / 13 | `diagram:board` | — | 0 | Wave3(2), Gen |
| 144 | [`essays`](144-essays.md) | Wave-3 Deferred Only | `kayextras` | 2 | 0 / 1 | `diagram:board` | — | 0 | Wave3(1), Gen |
| 145 | [`hierarchy`](145-hierarchy.md) | Wave-3 Deferred Only | `series` | 3 | 0 / 4 | `land`, `genealogy`, `timeline:chronicle`, `diagram:board` | — | 0 | Wave3(1), Gen |
| 146 | [`terrible-worlds`](146-terrible-worlds.md) | Wave-3 Deferred Only | `worldbooks` | 10 | 0 / 9 | `diagram:board` | — | 0 | Wave3(1), Gen |

## New-Work Expansion Plans

- [**Gene Wolfe Complete Novel Expansion (`gene-wolfe/`)**](gene-wolfe/README.md) — 16 bespoke plans ([`01-operation-ares.md`](gene-wolfe/01-operation-ares.md) through [`16-interlibrary-loan.md`](gene-wolfe/16-interlibrary-loan.md)) plus [`gene-wolfe/COMMISSIONING.md`](gene-wolfe/COMMISSIONING.md), covering every Gene Wolfe novel not yet in Mythograph (complementing existing plans `025-wizard-knight`, `037-pirate-freedom`, `038-sorcerers-house`, and `040-solar-cycle`).
