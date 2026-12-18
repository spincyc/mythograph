# Mythograph Master Execution Dispatch Index (All 162 Open Items)

This file is the **single master execution queue** uniting all **16 new Gene Wolfe novel plans** ([`gene-wolfe/README.md`](gene-wolfe/README.md)) and all **146 open corpus remediation plans** ([`README.md`](README.md)), ordered for end-to-end execution: **all Gene Wolfe work first (1–20)**, followed by the remaining **142 corpus remediation groups (21–162)** ordered by active-worktree salvage, severity, leverage, and external access dependencies.

Every item follows the shared rules in [`PROTOCOL.md`](PROTOCOL.md) (plus [`gene-wolfe/COMMISSIONING.md`](gene-wolfe/COMMISSIONING.md) for the 16 new Gene Wolfe novels). To dispatch a cold agent on the next open `[ ]` item with a single terse prompt, use [**`BOOTSTRAP.md`**](BOOTSTRAP.md) alongside the living lessons in [**`EXPERIENCE.md`**](EXPERIENCE.md).

## Queue Status Summary

- **Total items:** 162 | **Completed (`[x]`):** 4 | **Open (`[ ]`):** 158 | **Blocked (`[!]`):** 0
- **Next open item:** `#5` *The Fifth Head of Cerberus* (1972) ([`gene-wolfe/02-the-fifth-head-of-cerberus.md`](gene-wolfe/02-the-fifth-head-of-cerberus.md))
- **Status tokens:** `[ ]` open · `[x] <date-or-sha>` verified & committed · `[!]` blocked on external reading access (reason noted in `Notes / Flags`).

## Wave Ordering Rationale

| Wave | Range | Count | Purpose |
| --- | --- | ---: | --- |
| **1A · Wolfe Existing** | `1–4` | 4 | Remediate the 4 live Gene Wolfe groups (`solar-cycle`, `wizard-knight`, `pirate-freedom`, `sorcerers-house`) first so the existing 16-novel shelf is clean and sets the visual and citation bar. |
| **1B · Wolfe Flagships** | `5–9` | 5 | Commission *The Fifth Head of Cerberus*, *Peace*, and the complete *Latro* trilogy consecutively so dual-toponym styling stays uniform across all three volumes. |
| **1C · Wolfe Puzzles** | `10–14` | 5 | Commission *Free Live Free*, *There Are Doors*, *Home Fires*, and the *Borrowed Man* duology back to back. |
| **1D · Wolfe Standalones** | `15–20` | 6 | Finish the bibliography in publication order (*Operation Ares* through *The Land Across*) to reach 32 of 32 Gene Wolfe novels. |
| **2A · P0 In-Flight WT** | `21–24` | 4 | Finish the 4 dirty in-flight P0 worktrees (`space-trilogy`, `herodotus`, `mandeville`, `anabasis`) before they drift. |
| **2B · P0 Staged WT** | `25–40` | 16 | Drain the 16 staged P0 worktrees from lowest depth score up (`0.654`–`0.822`). |
| **3A · P0 Quick Wins** | `41–47` | 7 | Clear 7 remaining P0 groups with zero blocked citations (mostly public-domain texts with generators or briefs). |
| **3B · P0 Major Series** | `48–61` | 14 | Remediate 14 remaining multi-sheet, high-blocked-citation P0 series (`dune`, `green-bone`, `moby-dick`, `ulysses`, `hyperion`, `wheel-of-time`, etc.), ordered by lowest depth score first, then blocked-citation count descending. |
| **4A · P1 Staged WT** | `62` | 1 | Clear `kalevala`, the lone staged P1 worktree. |
| **4B · P1 Brief/Gen** | `63–104` | 42 | Burn down 42 brief- or generator-backed P1 groups (mostly 1–2 sheet classics), ordered from lowest depth score (`0.565`) up to `1.000`. |
| **4C · P1 Multi-Sheet** | `105–126` | 22 | Remediate 22 multi-sheet P1 literary and speculative worlds (`divine-comedy`, `foundation`, `gormenghast`, `malazan`, `earthsea`, `blood-meridian`, `odyssey`, `middle-earth`, etc.), ordered by depth score ascending, then blocked-citation count descending. |
| **5A · P2 Field+Refs** | `127–132` | 6 | Clear the 6 P2 groups with blocked `work.field` citations (`elderlings`, `expanse`, `broken-earth`, `three-body`, `border-trilogy`, `asoiaf`) for highest corpus-wide lint cleanup. |
| **5B · P2 Citation/Polish** | `133–150` | 18 | Remaining 18 P2 citation and polish groups ordered by depth score ascending, then blocked-citation count descending. |
| **6 · Reading-Access Gap** | `151–155` | 5 | P1 groups requiring external library or preview acquisition, placed after unblocked work so access procurement never stalls the main queue (staged `low-town` worktree first). |
| **7 · Wave-3 Deferred** | `156–162` | 7 | Plate-only and Wave-3 deferred groups (0 failing map sheets; lowest urgency). |

---

## Master Execution Queue (`1` – `162`)

| Order | Status | Wave | Group / Novel | Plan File | Category | Works | Sheets | Min Depth | Blocked Refs | Notes / Flags |
| ---: | --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | [x] 2026-12-18 | 1A · Wolfe Existing | `solar-cycle` | [`040-solar-cycle.md`](040-solar-cycle.md) | P0 Critical Stub | 12 | 6 / 6 | 1.000 | 69 | — |
| 2 | [x] 2026-12-18 | 1A · Wolfe Existing | `wizard-knight` | [`025-wizard-knight.md`](025-wizard-knight.md) | P0 Critical Stub | 2 | 4 / 4 | 1.000 | 0 | — |
| 3 | [x] 10c36073 | 1A · Wolfe Existing | `pirate-freedom` | [`037-pirate-freedom.md`](037-pirate-freedom.md) | P0 Critical Stub | 1 | 3 / 3 | 0.986 | 18 | — |
| 4 | [x] 2026-12-18 | 1A · Wolfe Existing | `sorcerers-house` | [`038-sorcerers-house.md`](038-sorcerers-house.md) | P0 Critical Stub | 1 | 3 / 3 | 1.000 | 0 | — |
| 5 | [ ] | 1B · Wolfe Flagships | *The Fifth Head of Cerberus* (1972) | [`gene-wolfe/02-the-fifth-head-of-cerberus.md`](gene-wolfe/02-the-fifth-head-of-cerberus.md) | New Wolfe Novel | 1 | 3 new | New | 0 | Standalone |
| 6 | [ ] | 1B · Wolfe Flagships | *Peace* (1975) | [`gene-wolfe/03-peace.md`](gene-wolfe/03-peace.md) | New Wolfe Novel | 1 | 3 new | New | 0 | Standalone |
| 7 | [ ] | 1B · Wolfe Flagships | *Soldier of the Mist* (1986) | [`gene-wolfe/06-soldier-of-the-mist.md`](gene-wolfe/06-soldier-of-the-mist.md) | New Wolfe Novel | 1 | 3 new | New | 0 | *Latro* #1 (isolated `latro-mist-*`) |
| 8 | [ ] | 1B · Wolfe Flagships | *Soldier of Arete* (1989) | [`gene-wolfe/08-soldier-of-arete.md`](gene-wolfe/08-soldier-of-arete.md) | New Wolfe Novel | 1 | 2 new | New | 0 | *Latro* #2 (isolated `latro-arete-*`) |
| 9 | [ ] | 1B · Wolfe Flagships | *Soldier of Sidon* (2006) | [`gene-wolfe/11-soldier-of-sidon.md`](gene-wolfe/11-soldier-of-sidon.md) | New Wolfe Novel | 1 | 2 new | New | 0 | *Latro* #3 (isolated `latro-sidon-*`) |
| 10 | [ ] | 1C · Wolfe Puzzles | *Free Live Free* (1984) | [`gene-wolfe/05-free-live-free.md`](gene-wolfe/05-free-live-free.md) | New Wolfe Novel | 1 | 3 new | New | 0 | Standalone |
| 11 | [ ] | 1C · Wolfe Puzzles | *There Are Doors* (1988) | [`gene-wolfe/07-there-are-doors.md`](gene-wolfe/07-there-are-doors.md) | New Wolfe Novel | 1 | 3 new | New | 0 | Standalone |
| 12 | [ ] | 1C · Wolfe Puzzles | *Home Fires* (2011) | [`gene-wolfe/13-home-fires.md`](gene-wolfe/13-home-fires.md) | New Wolfe Novel | 1 | 2 new | New | 0 | Standalone |
| 13 | [ ] | 1C · Wolfe Puzzles | *A Borrowed Man* (2015) | [`gene-wolfe/15-a-borrowed-man.md`](gene-wolfe/15-a-borrowed-man.md) | New Wolfe Novel | 1 | 2 new | New | 0 | *Borrowed Man* #1 (isolated `borrowed-man-*`) |
| 14 | [ ] | 1C · Wolfe Puzzles | *Interlibrary Loan* (2020) | [`gene-wolfe/16-interlibrary-loan.md`](gene-wolfe/16-interlibrary-loan.md) | New Wolfe Novel | 1 | 2 new | New | 0 | *Borrowed Man* #2 (posthumous, isolated `interlibrary-loan-*`) |
| 15 | [ ] | 1D · Wolfe Standalones | *Operation Ares* (1970) | [`gene-wolfe/01-operation-ares.md`](gene-wolfe/01-operation-ares.md) | New Wolfe Novel | 1 | 2 new | New | 0 | Standalone |
| 16 | [ ] | 1D · Wolfe Standalones | *The Devil in a Forest* (1976) | [`gene-wolfe/04-the-devil-in-a-forest.md`](gene-wolfe/04-the-devil-in-a-forest.md) | New Wolfe Novel | 1 | 2 new | New | 0 | Standalone |
| 17 | [ ] | 1D · Wolfe Standalones | *Castleview* (1990) | [`gene-wolfe/09-castleview.md`](gene-wolfe/09-castleview.md) | New Wolfe Novel | 1 | 2 new | New | 0 | Standalone |
| 18 | [ ] | 1D · Wolfe Standalones | *Pandora, by Holly Hollander* (1990) | [`gene-wolfe/10-pandora-by-holly-hollander.md`](gene-wolfe/10-pandora-by-holly-hollander.md) | New Wolfe Novel | 1 | 2 new | New | 0 | Standalone |
| 19 | [ ] | 1D · Wolfe Standalones | *An Evil Guest* (2008) | [`gene-wolfe/12-an-evil-guest.md`](gene-wolfe/12-an-evil-guest.md) | New Wolfe Novel | 1 | 2 new | New | 0 | Standalone |
| 20 | [ ] | 1D · Wolfe Standalones | *The Land Across* (2013) | [`gene-wolfe/14-the-land-across.md`](gene-wolfe/14-the-land-across.md) | New Wolfe Novel | 1 | 2 new | New | 0 | Standalone |
| 21 | [ ] | 2A · P0 In-Flight WT | `space-trilogy` | [`001-space-trilogy.md`](001-space-trilogy.md) | P0 Critical Stub | 4 | 4 / 4 | 0.625 | 0 | In-flight WT, Gen, Brief |
| 22 | [ ] | 2A · P0 In-Flight WT | `herodotus` | [`002-herodotus.md`](002-herodotus.md) | P0 Critical Stub | 1 | 3 / 3 | 0.627 | 0 | In-flight WT, Gen, Brief |
| 23 | [ ] | 2A · P0 In-Flight WT | `mandeville` | [`003-mandeville.md`](003-mandeville.md) | P0 Critical Stub | 1 | 3 / 3 | 0.628 | 0 | In-flight WT, Gen, Brief |
| 24 | [ ] | 2A · P0 In-Flight WT | `anabasis` | [`004-anabasis.md`](004-anabasis.md) | P0 Critical Stub | 1 | 3 / 3 | 0.644 | 0 | In-flight WT, Gen, Brief |
| 25 | [ ] | 2B · P0 Staged WT | `red-chamber` | [`005-red-chamber.md`](005-red-chamber.md) | P0 Critical Stub | 1 | 3 / 3 | 0.654 | 0 | Staged WT, Gen, Brief |
| 26 | [ ] | 2B · P0 Staged WT | `marco-polo` | [`006-marco-polo.md`](006-marco-polo.md) | P0 Critical Stub | 1 | 3 / 3 | 0.673 | 0 | Staged WT, Gen, Brief |
| 27 | [ ] | 2B · P0 Staged WT | `ibn-battuta` | [`007-ibn-battuta.md`](007-ibn-battuta.md) | P0 Critical Stub | 1 | 3 / 3 | 0.673 | 0 | Staged WT, Gen |
| 28 | [ ] | 2B · P0 Staged WT | `dandelion-dynasty` | [`008-dandelion-dynasty.md`](008-dandelion-dynasty.md) | P0 Critical Stub | 4 | 4 / 4 | 0.679 | 0 | Staged WT, Gen |
| 29 | [ ] | 2B · P0 Staged WT | `eighty-days` | [`009-eighty-days.md`](009-eighty-days.md) | P0 Critical Stub | 1 | 3 / 3 | 0.683 | 0 | Staged WT, Gen, Brief |
| 30 | [ ] | 2B · P0 Staged WT | `diamond-age` | [`010-diamond-age.md`](010-diamond-age.md) | P0 Critical Stub | 1 | 2 / 2 | 0.697 | 6 | Staged WT, Gen |
| 31 | [ ] | 2B · P0 Staged WT | `gallic-war` | [`011-gallic-war.md`](011-gallic-war.md) | P0 Critical Stub | 1 | 3 / 3 | 0.700 | 0 | Staged WT, Gen, Brief |
| 32 | [ ] | 2B · P0 Staged WT | `gulliver` | [`012-gulliver.md`](012-gulliver.md) | P0 Critical Stub | 1 | 3 / 3 | 0.713 | 0 | Staged WT, Gen, Brief |
| 33 | [ ] | 2B · P0 Staged WT | `dark` | [`013-dark.md`](013-dark.md) | P0 Critical Stub | 3 | 4 / 4 | 0.742 | 13 | Staged WT |
| 34 | [ ] | 2B · P0 Staged WT | `rifters` | [`014-rifters.md`](014-rifters.md) | P0 Critical Stub | 3 | 4 / 4 | 0.753 | 23 | Staged WT |
| 35 | [ ] | 2B · P0 Staged WT | `terra-ignota` | [`015-terra-ignota.md`](015-terra-ignota.md) | P0 Critical Stub | 4 | 4 / 4 | 0.762 | 5 | Staged WT, Gen |
| 36 | [ ] | 2B · P0 Staged WT | `name-of-the-rose` | [`016-name-of-the-rose.md`](016-name-of-the-rose.md) | P0 Critical Stub | 1 | 3 / 3 | 0.765 | 2 | Staged WT |
| 37 | [ ] | 2B · P0 Staged WT | `middlemarch` | [`017-middlemarch.md`](017-middlemarch.md) | P0 Critical Stub | 1 | 1 / 1 | 0.792 | 0 | Staged WT, Brief |
| 38 | [ ] | 2B · P0 Staged WT | `anathem` | [`018-anathem.md`](018-anathem.md) | P0 Critical Stub | 1 | 3 / 3 | 0.800 | 0 | Staged WT, Gen |
| 39 | [ ] | 2B · P0 Staged WT | `children-of-time` | [`019-children-of-time.md`](019-children-of-time.md) | P0 Critical Stub | 5 | 3 / 3 | 0.806 | 6 | Staged WT, Gen |
| 40 | [ ] | 2B · P0 Staged WT | `home-world` | [`020-home-world.md`](020-home-world.md) | P0 Critical Stub | 1 | 2 / 2 | 0.822 | 0 | Staged WT, Gen |
| 41 | [ ] | 3A · P0 Quick Wins | `liaisons` | [`021-liaisons.md`](021-liaisons.md) | P0 Critical Stub | 1 | 2 / 2 | 0.833 | 0 | Gen, Brief |
| 42 | [ ] | 3A · P0 Quick Wins | `thucydides` | [`022-thucydides.md`](022-thucydides.md) | P0 Critical Stub | 1 | 3 / 3 | 0.833 | 0 | Gen, Brief |
| 43 | [ ] | 3A · P0 Quick Wins | `udolpho` | [`023-udolpho.md`](023-udolpho.md) | P0 Critical Stub | 1 | 2 / 2 | 0.837 | 0 | Gen, Brief |
| 44 | [ ] | 3A · P0 Quick Wins | `thousand-nights` | [`024-thousand-nights.md`](024-thousand-nights.md) | P0 Critical Stub | 1 | 2 / 2 | 0.837 | 0 | Gen, Brief |
| 45 | [ ] | 3A · P0 Quick Wins | `treasure-island` | [`026-treasure-island.md`](026-treasure-island.md) | P0 Critical Stub | 1 | 1 / 1 | 0.867 | 0 | — |
| 46 | [ ] | 3A · P0 Quick Wins | `owl-creek` | [`027-owl-creek.md`](027-owl-creek.md) | P0 Critical Stub | 1 | 2 / 2 | 0.882 | 0 | Gen |
| 47 | [ ] | 3A · P0 Quick Wins | `decameron` | [`028-decameron.md`](028-decameron.md) | P0 Critical Stub | 1 | 1 / 2 | 0.902 | 0 | Gen |
| 48 | [ ] | 3B · P0 Major Series | `dune` | [`029-dune.md`](029-dune.md) | P0 Critical Stub | 6 | 5 / 5 | 0.917 | 64 | Field(2) |
| 49 | [ ] | 3B · P0 Major Series | `green-bone` | [`030-green-bone.md`](030-green-bone.md) | P0 Critical Stub | 3 | 5 / 5 | 0.920 | 65 | Field(1) |
| 50 | [ ] | 3B · P0 Major Series | `expert-system` | [`031-expert-system.md`](031-expert-system.md) | P0 Critical Stub | 3 | 2 / 2 | 0.928 | 7 | Wave3(1), Gen |
| 51 | [ ] | 3B · P0 Major Series | `moby-dick` | [`032-moby-dick.md`](032-moby-dick.md) | P0 Critical Stub | 1 | 6 / 6 | 0.944 | 41 | — |
| 52 | [ ] | 3B · P0 Major Series | `iliad` | [`033-iliad.md`](033-iliad.md) | P0 Critical Stub | 1 | 2 / 4 | 0.955 | 6 | — |
| 53 | [ ] | 3B · P0 Major Series | `ulysses` | [`034-ulysses.md`](034-ulysses.md) | P0 Critical Stub | 1 | 4 / 4 | 0.958 | 59 | — |
| 54 | [ ] | 3B · P0 Major Series | `aegypt` | [`035-aegypt.md`](035-aegypt.md) | P0 Critical Stub | 4 | 3 / 3 | 0.965 | 52 | — |
| 55 | [ ] | 3B · P0 Major Series | `bas-lag` | [`036-bas-lag.md`](036-bas-lag.md) | P0 Critical Stub | 3 | 4 / 4 | 0.968 | 36 | — |
| 56 | [ ] | 3B · P0 Major Series | `hyperion` | [`043-hyperion.md`](043-hyperion.md) | P0 Critical Stub | 4 | 5 / 5 | 1.000 | 69 | Field(1) |
| 57 | [ ] | 3B · P0 Major Series | `vineland` | [`042-vineland.md`](042-vineland.md) | P0 Critical Stub | 1 | 4 / 4 | 1.000 | 57 | — |
| 58 | [ ] | 3B · P0 Major Series | `piranesi` | [`039-piranesi.md`](039-piranesi.md) | P0 Critical Stub | 1 | 4 / 4 | 1.000 | 51 | — |
| 59 | [ ] | 3B · P0 Major Series | `between-two-fires` | [`041-between-two-fires.md`](041-between-two-fires.md) | P0 Critical Stub | 1 | 3 / 3 | 1.000 | 51 | — |
| 60 | [ ] | 3B · P0 Major Series | `wheel-of-time` | [`044-wheel-of-time.md`](044-wheel-of-time.md) | P0 Critical Stub | 15 | 3 / 4 | 1.000 | 20 | — |
| 61 | [ ] | 3B · P0 Major Series | `narnia` | [`045-narnia.md`](045-narnia.md) | P0 Critical Stub | 7 | 1 / 1 | 1.000 | 15 | Brief |
| 62 | [ ] | 4A · P1 Staged WT | `kalevala` | [`110-kalevala.md`](110-kalevala.md) | P1 Depth / Structural | 1 | 1 / 4 | 1.000 | 0 | Staged WT, Gen, Brief |
| 63 | [ ] | 4B · P1 Brief/Gen | `beyond-this-dark-house` | [`046-beyond-this-dark-house.md`](046-beyond-this-dark-house.md) | P1 Depth / Structural | 1 | 2 / 2 | 0.565 | 0 | Gen, Brief |
| 64 | [ ] | 4B · P1 Brief/Gen | `hindoo-tales` | [`047-hindoo-tales.md`](047-hindoo-tales.md) | P1 Depth / Structural | 1 | 2 / 2 | 0.580 | 0 | Gen, Brief |
| 65 | [ ] | 4B · P1 Brief/Gen | `carmilla-screw` | [`048-carmilla-screw.md`](048-carmilla-screw.md) | P1 Depth / Structural | 2 | 2 / 2 | 0.584 | 0 | Brief |
| 66 | [ ] | 4B · P1 Brief/Gen | `panchatantra` | [`049-panchatantra.md`](049-panchatantra.md) | P1 Depth / Structural | 1 | 1 / 2 | 0.625 | 0 | Gen, Brief |
| 67 | [ ] | 4B · P1 Brief/Gen | `spoon-river` | [`050-spoon-river.md`](050-spoon-river.md) | P1 Depth / Structural | 1 | 2 / 2 | 0.625 | 0 | Gen |
| 68 | [ ] | 4B · P1 Brief/Gen | `signal-man` | [`051-signal-man.md`](051-signal-man.md) | P1 Depth / Structural | 1 | 2 / 2 | 0.660 | 0 | Gen |
| 69 | [ ] | 4B · P1 Brief/Gen | `madame-bovary` | [`052-madame-bovary.md`](052-madame-bovary.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.700 | 0 | Brief |
| 70 | [ ] | 4B · P1 Brief/Gen | `frankenstein` | [`053-frankenstein.md`](053-frankenstein.md) | P1 Depth / Structural | 1 | 2 / 2 | 0.725 | 0 | Brief |
| 71 | [ ] | 4B · P1 Brief/Gen | `germinal` | [`054-germinal.md`](054-germinal.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.740 | 0 | Brief |
| 72 | [ ] | 4B · P1 Brief/Gen | `short-fiction` | [`055-short-fiction.md`](055-short-fiction.md) | P1 Depth / Structural | 2 | 2 / 2 | 0.750 | 0 | Gen |
| 73 | [ ] | 4B · P1 Brief/Gen | `woman-in-white` | [`056-woman-in-white.md`](056-woman-in-white.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.750 | 0 | Brief |
| 74 | [ ] | 4B · P1 Brief/Gen | `wuthering-heights` | [`057-wuthering-heights.md`](057-wuthering-heights.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.796 | 2 | Brief |
| 75 | [ ] | 4B · P1 Brief/Gen | `jane-eyre` | [`058-jane-eyre.md`](058-jane-eyre.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.807 | 0 | Brief |
| 76 | [ ] | 4B · P1 Brief/Gen | `the-wire` | [`059-the-wire.md`](059-the-wire.md) | P1 Depth / Structural | 5 | 1 / 1 | 0.821 | 10 | Brief |
| 77 | [ ] | 4B · P1 Brief/Gen | `anna-karenina` | [`060-anna-karenina.md`](060-anna-karenina.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.840 | 0 | Brief |
| 78 | [ ] | 4B · P1 Brief/Gen | `dolls-house` | [`061-dolls-house.md`](061-dolls-house.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.840 | 0 | Brief |
| 79 | [ ] | 4B · P1 Brief/Gen | `great-expectations` | [`062-great-expectations.md`](062-great-expectations.md) | P1 Depth / Structural | 1 | 2 / 2 | 0.840 | 0 | Brief |
| 80 | [ ] | 4B · P1 Brief/Gen | `moonstone` | [`063-moonstone.md`](063-moonstone.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.840 | 0 | Brief |
| 81 | [ ] | 4B · P1 Brief/Gen | `popol-vuh` | [`064-popol-vuh.md`](064-popol-vuh.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.847 | 0 | Brief |
| 82 | [ ] | 4B · P1 Brief/Gen | `les-miserables` | [`066-les-miserables.md`](066-les-miserables.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.850 | 0 | Brief |
| 83 | [ ] | 4B · P1 Brief/Gen | `master-and-margarita` | [`068-master-and-margarita.md`](068-master-and-margarita.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.867 | 2 | Brief |
| 84 | [ ] | 4B · P1 Brief/Gen | `dead-souls` | [`069-dead-souls.md`](069-dead-souls.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.873 | 0 | Brief |
| 85 | [ ] | 4B · P1 Brief/Gen | `beowulf` | [`071-beowulf.md`](071-beowulf.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.880 | 0 | Brief |
| 86 | [ ] | 4B · P1 Brief/Gen | `hamlet` | [`072-hamlet.md`](072-hamlet.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.880 | 0 | Brief |
| 87 | [ ] | 4B · P1 Brief/Gen | `king-lear` | [`073-king-lear.md`](073-king-lear.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.880 | 0 | Brief |
| 88 | [ ] | 4B · P1 Brief/Gen | `pride-prejudice` | [`074-pride-prejudice.md`](074-pride-prejudice.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.883 | 34 | Brief |
| 89 | [ ] | 4B · P1 Brief/Gen | `brothers-karamazov` | [`075-brothers-karamazov.md`](075-brothers-karamazov.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.887 | 0 | Brief |
| 90 | [ ] | 4B · P1 Brief/Gen | `kafka` | [`077-kafka.md`](077-kafka.md) | P1 Depth / Structural | 2 | 1 / 2 | 0.895 | 0 | Brief |
| 91 | [ ] | 4B · P1 Brief/Gen | `last-man` | [`079-last-man.md`](079-last-man.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.917 | 0 | Brief |
| 92 | [ ] | 4B · P1 Brief/Gen | `eddas` | [`081-eddas.md`](081-eddas.md) | P1 Depth / Structural | 2 | 1 / 2 | 0.920 | 0 | Brief |
| 93 | [ ] | 4B · P1 Brief/Gen | `gilgamesh` | [`082-gilgamesh.md`](082-gilgamesh.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.920 | 0 | Brief |
| 94 | [ ] | 4B · P1 Brief/Gen | `crime-and-punishment` | [`084-crime-and-punishment.md`](084-crime-and-punishment.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.925 | 0 | Brief |
| 95 | [ ] | 4B · P1 Brief/Gen | `macbeth` | [`083-macbeth.md`](083-macbeth.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.925 | 20 | Brief |
| 96 | [ ] | 4B · P1 Brief/Gen | `betrothed` | [`085-betrothed.md`](085-betrothed.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.927 | 0 | Brief |
| 97 | [ ] | 4B · P1 Brief/Gen | `poe` | [`089-poe.md`](089-poe.md) | P1 Depth / Structural | 5 | 1 / 1 | 0.940 | 0 | Brief |
| 98 | [ ] | 4B · P1 Brief/Gen | `rashomon` | [`088-rashomon.md`](088-rashomon.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.940 | 2 | Brief |
| 99 | [ ] | 4B · P1 Brief/Gen | `nibelungenlied` | [`090-nibelungenlied.md`](090-nibelungenlied.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.946 | 0 | Brief |
| 100 | [ ] | 4B · P1 Brief/Gen | `war-and-peace` | [`096-war-and-peace.md`](096-war-and-peace.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.967 | 0 | Brief |
| 101 | [ ] | 4B · P1 Brief/Gen | `burnt-njal` | [`097-burnt-njal.md`](097-burnt-njal.md) | P1 Depth / Structural | 1 | 1 / 1 | 0.967 | 0 | Brief |
| 102 | [ ] | 4B · P1 Brief/Gen | `euripides` | [`101-euripides.md`](101-euripides.md) | P1 Depth / Structural | 2 | 1 / 1 | 0.987 | 0 | Brief |
| 103 | [ ] | 4B · P1 Brief/Gen | `sherlock-holmes` | [`107-sherlock-holmes.md`](107-sherlock-holmes.md) | P1 Depth / Structural | 9 | 2 / 2 | 1.000 | 9 | Brief |
| 104 | [ ] | 4B · P1 Brief/Gen | `lost` | [`103-lost.md`](103-lost.md) | P1 Depth / Structural | 6 | 2 / 2 | 1.000 | 46 | Brief |
| 105 | [ ] | 4C · P1 Multi-Sheet | `divine-comedy` | [`065-divine-comedy.md`](065-divine-comedy.md) | P1 Depth / Structural | 1 | 3 / 3 | 0.847 | 7 | — |
| 106 | [ ] | 4C · P1 Multi-Sheet | `babel` | [`067-babel.md`](067-babel.md) | P1 Depth / Structural | 4 | 3 / 3 | 0.861 | 2 | — |
| 107 | [ ] | 4C · P1 Multi-Sheet | `foundation` | [`070-foundation.md`](070-foundation.md) | P1 Depth / Structural | 7 | 5 / 5 | 0.875 | 85 | — |
| 108 | [ ] | 4C · P1 Multi-Sheet | `gormenghast` | [`076-gormenghast.md`](076-gormenghast.md) | P1 Depth / Structural | 3 | 5 / 5 | 0.887 | 65 | — |
| 109 | [ ] | 4C · P1 Multi-Sheet | `banished` | [`078-banished.md`](078-banished.md) | P1 Depth / Structural | 7 | 3 / 3 | 0.900 | 18 | Field(1) |
| 110 | [ ] | 4C · P1 Multi-Sheet | `malazan` | [`080-malazan.md`](080-malazan.md) | P1 Depth / Structural | 32 | 5 / 7 | 0.920 | 113 | Field(3) |
| 111 | [ ] | 4C · P1 Multi-Sheet | `earthsea` | [`086-earthsea.md`](086-earthsea.md) | P1 Depth / Structural | 6 | 4 / 4 | 0.933 | 75 | Field(1) |
| 112 | [ ] | 4C · P1 Multi-Sheet | `empire-of-salt` | [`087-empire-of-salt.md`](087-empire-of-salt.md) | P1 Depth / Structural | 3 | 4 / 4 | 0.933 | 11 | — |
| 113 | [ ] | 4C · P1 Multi-Sheet | `suttree` | [`091-suttree.md`](091-suttree.md) | P1 Depth / Structural | 1 | 3 / 3 | 0.950 | 31 | — |
| 114 | [ ] | 4C · P1 Multi-Sheet | `sun-eater` | [`092-sun-eater.md`](092-sun-eater.md) | P1 Depth / Structural | 7 | 4 / 6 | 0.957 | 8 | — |
| 115 | [ ] | 4C · P1 Multi-Sheet | `red-rising` | [`093-red-rising.md`](093-red-rising.md) | P1 Depth / Structural | 6 | 5 / 6 | 0.967 | 54 | Field(1) |
| 116 | [ ] | 4C · P1 Multi-Sheet | `dracula` | [`094-dracula.md`](094-dracula.md) | P1 Depth / Structural | 1 | 1 / 3 | 0.967 | 0 | — |
| 117 | [ ] | 4C · P1 Multi-Sheet | `monte-cristo` | [`095-monte-cristo.md`](095-monte-cristo.md) | P1 Depth / Structural | 1 | 1 / 4 | 0.967 | 0 | — |
| 118 | [ ] | 4C · P1 Multi-Sheet | `zafon` | [`098-zafon.md`](098-zafon.md) | P1 Depth / Structural | 4 | 4 / 4 | 0.975 | 93 | Field(1) |
| 119 | [ ] | 4C · P1 Multi-Sheet | `dying-earth` | [`099-dying-earth.md`](099-dying-earth.md) | P1 Depth / Structural | 4 | 3 / 3 | 0.979 | 32 | — |
| 120 | [ ] | 4C · P1 Multi-Sheet | `mrs-dalloway` | [`100-mrs-dalloway.md`](100-mrs-dalloway.md) | P1 Depth / Structural | 1 | 3 / 4 | 0.981 | 39 | — |
| 121 | [ ] | 4C · P1 Multi-Sheet | `blood-meridian` | [`102-blood-meridian.md`](102-blood-meridian.md) | P1 Depth / Structural | 1 | 3 / 3 | 1.000 | 105 | — |
| 122 | [ ] | 4C · P1 Multi-Sheet | `odyssey` | [`105-odyssey.md`](105-odyssey.md) | P1 Depth / Structural | 1 | 5 / 5 | 1.000 | 45 | — |
| 123 | [ ] | 4C · P1 Multi-Sheet | `inherent-vice` | [`104-inherent-vice.md`](104-inherent-vice.md) | P1 Depth / Structural | 1 | 3 / 3 | 1.000 | 29 | — |
| 124 | [ ] | 4C · P1 Multi-Sheet | `outer-dark` | [`106-outer-dark.md`](106-outer-dark.md) | P1 Depth / Structural | 1 | 3 / 3 | 1.000 | 14 | — |
| 125 | [ ] | 4C · P1 Multi-Sheet | `middle-earth` | [`108-middle-earth.md`](108-middle-earth.md) | P1 Depth / Structural | 8 | 3 / 5 | 1.000 | 8 | — |
| 126 | [ ] | 4C · P1 Multi-Sheet | `aeneid` | [`109-aeneid.md`](109-aeneid.md) | P1 Depth / Structural | 1 | 2 / 4 | 1.000 | 0 | — |
| 127 | [ ] | 5A · P2 Field+Refs | `elderlings` | [`124-elderlings.md`](124-elderlings.md) | P2 Citation / Polish | 16 | 4 / 4 | 1.000 | 111 | Field(1) |
| 128 | [ ] | 5A · P2 Field+Refs | `expanse` | [`126-expanse.md`](126-expanse.md) | P2 Citation / Polish | 9 | 4 / 4 | 1.000 | 98 | Field(3) |
| 129 | [ ] | 5A · P2 Field+Refs | `broken-earth` | [`123-broken-earth.md`](123-broken-earth.md) | P2 Citation / Polish | 3 | 3 / 3 | 1.000 | 93 | Field(3) |
| 130 | [ ] | 5A · P2 Field+Refs | `three-body` | [`127-three-body.md`](127-three-body.md) | P2 Citation / Polish | 3 | 4 / 4 | 1.000 | 83 | Field(3) |
| 131 | [ ] | 5A · P2 Field+Refs | `border-trilogy` | [`125-border-trilogy.md`](125-border-trilogy.md) | P2 Citation / Polish | 3 | 3 / 3 | 1.000 | 82 | Field(1) |
| 132 | [ ] | 5A · P2 Field+Refs | `asoiaf` | [`135-asoiaf.md`](135-asoiaf.md) | P2 Citation / Polish | 8 | 4 / 4 | 1.000 | 13 | Field(1) |
| 133 | [ ] | 5B · P2 Citation/Polish | `little-big` | [`116-little-big.md`](116-little-big.md) | P2 Citation / Polish | 1 | 4 / 4 | 0.938 | 44 | — |
| 134 | [ ] | 5B · P2 Citation/Polish | `journey-to-the-west` | [`117-journey-to-the-west.md`](117-journey-to-the-west.md) | P2 Citation / Polish | 1 | 3 / 3 | 0.967 | 92 | — |
| 135 | [ ] | 5B · P2 Citation/Polish | `gravitys-rainbow` | [`118-gravitys-rainbow.md`](118-gravitys-rainbow.md) | P2 Citation / Polish | 1 | 3 / 3 | 0.967 | 79 | — |
| 136 | [ ] | 5B · P2 Citation/Polish | `mason-dixon` | [`119-mason-dixon.md`](119-mason-dixon.md) | P2 Citation / Polish | 1 | 3 / 3 | 0.967 | 62 | — |
| 137 | [ ] | 5B · P2 Citation/Polish | `tempest` | [`120-tempest.md`](120-tempest.md) | P2 Citation / Polish | 1 | 1 / 1 | 0.967 | 1 | Brief |
| 138 | [ ] | 5B · P2 Citation/Polish | `grettir` | [`121-grettir.md`](121-grettir.md) | P2 Citation / Polish | 1 | 1 / 1 | 0.967 | 0 | Brief |
| 139 | [ ] | 5B · P2 Citation/Polish | `heike` | [`122-heike.md`](122-heike.md) | P2 Citation / Polish | 1 | 1 / 1 | 0.967 | 0 | Brief |
| 140 | [ ] | 5B · P2 Citation/Polish | `black-company` | [`128-black-company.md`](128-black-company.md) | P2 Citation / Polish | 10 | 4 / 4 | 1.000 | 45 | — |
| 141 | [ ] | 5B · P2 Citation/Polish | `elric` | [`129-elric.md`](129-elric.md) | P2 Citation / Polish | 6 | 3 / 3 | 1.000 | 42 | — |
| 142 | [ ] | 5B · P2 Citation/Polish | `covenant` | [`131-covenant.md`](131-covenant.md) | P2 Citation / Polish | 10 | 3 / 3 | 1.000 | 40 | — |
| 143 | [ ] | 5B · P2 Citation/Polish | `first-law` | [`130-first-law.md`](130-first-law.md) | P2 Citation / Polish | 10 | 4 / 5 | 1.000 | 39 | — |
| 144 | [ ] | 5B · P2 Citation/Polish | `borges` | [`134-borges.md`](134-borges.md) | P2 Citation / Polish | 2 | 1 / 1 | 1.000 | 35 | Brief |
| 145 | [ ] | 5B · P2 Citation/Polish | `firefall` | [`132-firefall.md`](132-firefall.md) | P2 Citation / Polish | 2 | 3 / 3 | 1.000 | 28 | — |
| 146 | [ ] | 5B · P2 Citation/Polish | `coldfire` | [`133-coldfire.md`](133-coldfire.md) | P2 Citation / Polish | 5 | 3 / 3 | 1.000 | 25 | — |
| 147 | [ ] | 5B · P2 Citation/Polish | `invisible-cities` | [`136-invisible-cities.md`](136-invisible-cities.md) | P2 Citation / Polish | 1 | 1 / 1 | 1.000 | 20 | Brief |
| 148 | [ ] | 5B · P2 Citation/Polish | `second-apocalypse` | [`137-second-apocalypse.md`](137-second-apocalypse.md) | P2 Citation / Polish | 7 | 4 / 4 | 1.000 | 17 | — |
| 149 | [ ] | 5B · P2 Citation/Polish | `tale-two-cities` | [`138-tale-two-cities.md`](138-tale-two-cities.md) | P2 Citation / Polish | 1 | 1 / 1 | 1.000 | 15 | Brief |
| 150 | [ ] | 5B · P2 Citation/Polish | `twin-peaks` | [`139-twin-peaks.md`](139-twin-peaks.md) | P2 Citation / Polish | 4 | 1 / 1 | 1.000 | 10 | Brief |
| 151 | [ ] | 6 · Reading-Access Gap | `low-town` | [`115-low-town.md`](115-low-town.md) | P1 Reading-Access Gap | 4 | 8 / 14 | 1.000 | 0 | Staged WT, Gap, Gen |
| 152 | [ ] | 6 · Reading-Access Gap | `tyrant-philosophers` | [`111-tyrant-philosophers.md`](111-tyrant-philosophers.md) | P1 Reading-Access Gap | 6 | 8 / 12 | 1.000 | 0 | Gap, Wave3(1), Gen |
| 153 | [ ] | 6 · Reading-Access Gap | `bomb-light` | [`112-bomb-light.md`](112-bomb-light.md) | P1 Reading-Access Gap | 2 | 2 / 3 | 1.000 | 0 | Gap, Gen |
| 154 | [ ] | 6 · Reading-Access Gap | `dogs-of-war` | [`113-dogs-of-war.md`](113-dogs-of-war.md) | P1 Reading-Access Gap | 3 | 1 / 6 | 1.000 | 0 | Gap, Gen |
| 155 | [ ] | 6 · Reading-Access Gap | `final-architecture` | [`114-final-architecture.md`](114-final-architecture.md) | P1 Reading-Access Gap | 4 | 2 / 6 | 1.000 | 0 | Gap, Gen |
| 156 | [ ] | 7 · Wave-3 Deferred | `editorial-and-screen` | [`140-editorial-and-screen.md`](140-editorial-and-screen.md) | Plate-Only + Wave 3 | 1 | 0 / 0 | — | 1 | Wave3(1) |
| 157 | [ ] | 7 · Wave-3 Deferred | `broken-empire` | [`141-broken-empire.md`](141-broken-empire.md) | Wave-3 Deferred Only | 12 | 0 / 11 | — | 0 | Wave3(4), Gen |
| 158 | [ ] | 7 · Wave-3 Deferred | `shorter-works` | [`142-shorter-works.md`](142-shorter-works.md) | Wave-3 Deferred Only | 17 | 0 / 15 | — | 0 | Wave3(3), Gen |
| 159 | [ ] | 7 · Wave-3 Deferred | `shared-worlds` | [`143-shared-worlds.md`](143-shared-worlds.md) | Wave-3 Deferred Only | 15 | 0 / 13 | — | 0 | Wave3(2), Gen |
| 160 | [ ] | 7 · Wave-3 Deferred | `essays` | [`144-essays.md`](144-essays.md) | Wave-3 Deferred Only | 2 | 0 / 1 | — | 0 | Wave3(1), Gen |
| 161 | [ ] | 7 · Wave-3 Deferred | `hierarchy` | [`145-hierarchy.md`](145-hierarchy.md) | Wave-3 Deferred Only | 3 | 0 / 4 | — | 0 | Wave3(1), Gen |
| 162 | [ ] | 7 · Wave-3 Deferred | `terrible-worlds` | [`146-terrible-worlds.md`](146-terrible-worlds.md) | Wave-3 Deferred Only | 10 | 0 / 9 | — | 0 | Wave3(1), Gen |
