# Gene Wolfe Plan 06 — *Soldier of the Mist* (1986) [*Latro* #1]

> **MANDATORY PREREQUISITES:** Read [`../PROTOCOL.md`](../PROTOCOL.md) and [`COMMISSIONING.md`](COMMISSIONING.md) in full before starting. *Soldier of the Mist* opens the *Latro* trilogy (paired with [Plan 08 — *Soldier of Arete*](08-soldier-of-arete.md) and [Plan 11 — *Soldier of Sidon*](11-soldier-of-sidon.md)). All three novels share the group/shelf identity `latro` (title `"Latro"`), while every sheet ID and file path in this plan is **100% isolated** (`latro-mist-*`) so this novel can be built and verified independently with zero merge conflicts!

## Mission Card

| Field | Value |
| --- | --- |
| **Novel** | *Soldier of the Mist* (1986) — *Latro* Book 1 |
| **Author** | Gene Wolfe |
| **Series Status** | First volume of the *Latro* trilogy (also collected with *Soldier of Arete* in the 2003 Orb omnibus *Latro in the Mist*) |
| **Proposed Group ID / Work ID** | `latro` *(shared trilogy shelf)* / `soldier-of-the-mist` |
| **Proposed Subject Shelf** | `memory` *(or new `wolfe` author subject during coordinator wave registration)* |
| **Planned Visuals** | **3 Atlas Sheets** (`land` + `timeline:clock` + `diagram:epistemic`) + **1 Volume Plate** |
| **Primary Evidence Floor** | `>= 105` verified rows in `.scratch/soldier-of-the-mist/evidence.md` |
| **Reading-Access Track** | **Track B — In-Copyright Modern Edition** (Gollancz 1986 UK / Tor 1986 US; Orb *Latro in the Mist* 2003 omnibus — widely indexed on Google Books & OverDrive) |
| **Hard Stop-Gate** | Real Natural Earth Greek coastlines (`conic` projection via `tools/kit/map.js`); dual Latro-translation + classical place names; daily scroll clock passes timeline geometry; epistemic diagram populates all 5 layers; `0` blocked citations. |

---

## 1. Exact File Ownership & Deliverable Manifest

### Allowed Paths (Create/Edit ONLY These Inside Your Worktree)
- `.scratch/soldier-of-the-mist/evidence.md` & `.scratch/soldier-of-the-mist/report.md`
- `research/gene-wolfe/soldier-of-the-mist.md` — permanent scholarly dossier
- `data/latro-mist-greece/` — Sheet 1 (`land`: `map.json`, `geography.json`, `latro-01.json`)
- `data/latro-mist-scroll/` — Sheet 2 (`timeline:clock`: `map.json`, `geography.json`, `latro-01.json`)
- `data/latro-mist-epistemic/` — Sheet 3 (`diagram:epistemic`: `map.json`, `geography.json`, `latro-01.json`)
- `tools/generators/soldier-of-the-mist.js` — deterministic generator for all 3 sheets
- `tests/soldier-of-the-mist.test.js` — standalone `node:test` verification suite
- `patches/soldier-of-the-mist-commissioning.json` — structured coordinator registration payload (uses shared `group: "latro"`, `title: "Latro"`, non-overlapping sheet IDs `latro-mist-*`)

### Strictly Forbidden Paths
`data/works/*.json`, `data/plates/*.json`, `data/collection.json`, `data/taxonomy.json`, `data/citations.json`, `data/questions.json`, `docs/readings/*.md`, `tools/kit/*`, `engine/*`, `atlas/*`, or any `latro-arete-*` / `latro-sidon-*` directories belonging to Plans 08 and 11.

---

## 2. Bibliographic Authority, Dual Toponymy & Full-Arc Narrative Map

### 2.1 Authoritative Editions
- **First editions:** *Soldier of the Mist*, London: Victor Gollancz, 1986; New York: Tor Books, 1986.
- **Omnibus reprint:** *Latro in the Mist* (New York: Orb Books, 2003 — pairs *Soldier of the Mist* with *Soldier of Arete*). Specify clearly in your dossier whether chapter/scroll-entry locators cite the standalone Tor edition or *Latro in the Mist* (chapter numbers match across editions; verify every single chapter number via primary text/Google Books!).
- **Historical Intertext:** Wolfe dedicated the *Latro* sequence to **Herodotus** (*Histories* Books VIII–IX — Salamis, Plataea, Sestos). Cross-checking real 479 BCE geography against Herodotus helps locate every road and strait, **while ALWAYS distinguishing what Latro’s scroll states vs. historical context!**

### 2.2 Central Literary Engine & Wolfean Traps to Avoid
- **Premise:** In **479 BCE**, immediately after the Battle of **Plataea** (*Clay*), a wounded Latin-speaking mercenary dubbed **Latro** (Greek/Latin for *hired soldier / brigand*) suffers a head injury that wipes his memory every time he sleeps — yet leaves him able to see and speak with the ancient gods walking Greece invisible to ordinary mortals (and if Latro physically touches a deity, mortals around him suddenly see the god too!). To survive, he keeps a **daily papyrus scroll** he must reread each morning — and translates Greek place names literally into English (*Hill* = Thebes, *Cowland* = Boeotia, *Tower Hill* = Corinth, *Peace* = Salamis, *Thought* = Athens, *Rope* / *Rope Makers* = Sparta/Spartans, *Clay* = Plataea).
- **Shared Series Styling Rule (MUST Match Plans 08 & 11):** On ALL *Latro* maps, label major Greek/Egyptian places using **Latro’s literal scroll name first, with the classical name cleanly paired** (e.g., `Hill (Thebes)`, `Thought (Athens)`, `Rope (Sparta)`, `Tower Hill (Corinth)`, `Peace (Salamis)`, `Clay (Plataea)`), so both first-time Wolfe readers and historians recognize every stop immediately!
- **Wolfean Traps That Break Weaker Agents:**
  1. **NEVER assume Latro wrote every word of his own scroll!** Check which entries were written by Latro vs. dictated, edited, torn out, or read selectively to him by **Io** (the runaway temple slave girl who falsely claims Apollo’s oracle ordered her to serve him!), **Pindaros** (Pindar the poet), **Hilaeira**, **Hypereides** (Athenian merchant), **Kalleos** (Athenian madam), or **Prince Pausanias** of Sparta!
  2. **Do NOT confuse *Soldier of the Mist* with *Soldier of Arete*:** Volume 1 ends at the **siege of Sestos** (where Latro briefly meets friends from his Latin homeland who die in battle, then escapes). Do NOT spill Volume 2’s Thrace/Olympia/second-Sparta episodes into Volume 1’s sheets!
  3. **Respect the divine bargain at the Shrine of the Great Mother:** Verify the exact three gifts offered by the Triple Goddess (**memory**, **friends**, or **home**) and why Latro chooses **friends**!

### 2.3 Mandatory 4-Phase Full-Arc Verification Checkpoints
| Phase | Narrative Arc Segment | Mandatory Facts to Verify in Primary Text |
| --- | --- | --- |
| **1. Opening** | Post-Plataea waking, Thebes (*Hill*) & Lebadeia | Opening scroll note ("Read this every morning"), captivity after Plataea (*Clay*), Apollo’s oracle at *Hill* (Thebes), joining of **Io**, **Pindaros**, the **Black Man** (*Seven Lions* `*check*`), **Hilaeira**, Dionysian lake dance (*the Kid*), **Lebadeia** & the Trophonius shrine (`*check*`), meeting **Silenus** (*King of Nysa*) when captured by Spartans (*Rope Makers*) |
| **2. Midpoint** | Corinth (*Tower Hill*), Salamis (*Peace*) & Athens (*Thought*) | Waking as slave of Athenian merchant **Hypereides** aboard the *Europa* at Corinth (*Tower Hill*); sailing to Salamis (*Peace*) where madam **Kalleos** buys Latro; rebuilding Kalleos’s house in Athens (*Thought*) & meeting poets/officials (Aeschylus / Pausanias `*check*`) |
| **3. Climax** | Shrine of the Great Mother & Sparta (*Rope*) | Pilgrimage to the Shrine of the Great Mother / Triple Goddess (choosing **friends** over memory or home), capture/summons to **Sparta** (*Rope*), meeting Regent **Pausanias** & Persian spy **Eurykles**, Pausanias’s ambition to use Latro to meet the gods |
| **4. Ending** | Expedition to the Siege of Sestos | Pausanias dispatching Latro with 100 Spartans under **Pasicrates** to the Hellespont / Athenian **siege of Sestos**, tragic encounter with Latin countrymen/friends in battle, final escape and closing scroll lines |

---

## 3. Primary-Source Research Protocol & Evidence Budget

### 3.1 Targeted Search & Verification Procedure
1. **Primary edition verification:**
   - Run `.scratch/depth/indexed.py` on Google Books for *Soldier of the Mist* and *Latro in the Mist* probing: `"Read this"`, `"Pindaros"`, `"Hilaeira"`, `"Lebadeia"`, `"King of Nysa"`, `"Tower Hill"`, `"Hypereides"`, `"Europa"`, `"Kalleos"`, `"Thought"`, `"Rope Makers"`, `"Pausanias"`, `"Eurykles"`, `"Pasicrates"`, `"Sestos"`, `"Triple Goddess"`.
   - Cross-check every chapter/day break and verify the exact list of missing/interrupted days in Latro’s scroll.
2. **Authoritative secondary scholarship (orientation & classical identification — NEVER cite wiki/forum text as primary witness!):**
   - **Marc Aramini**, *Between Light and Shadow* (Castalia House — comprehensive chapter analysis of *Soldier of the Mist*).
   - **Peter Wright** (ed.), *Shadows of the New Sun*; **Joan Gordon**, *Gene Wolfe*; *Ultan’s Library* (`ultan.org.uk`); *Alzabo Soup* & *The Gene Wolfe Literary Podcast* episodes on *Soldier of the Mist*.
   - **Herodotus**, *The Histories*, Books VIII–IX (public-domain Perseus/Gutenberg Greek-Persian War geography for verifying 479 BCE topography ONLY).
3. **Zero Blocked Citations:** Strictly forbid Wikipedia, Goodreads, Reddit, Bookey, SuperSummary, LitCharts, SparkNotes, and citing `wolfewiki.com` as a primary text substitute.

### 3.2 Mandatory Pre-Edit Evidence Budget
- **Sheet 1 (`latro-mist-greece` land):** `>= 42` verified Greek/Aegean stops, dual toponyms, shrines, sea lanes, and 8–10 routes (`>= 45` stops).
- **Sheet 2 (`latro-mist-scroll` timeline:clock):** `>= 36` verified day-by-day scroll entries, memory-wipe boundaries, companion interpolations, and divine encounters.
- **Sheet 3 (`latro-mist-epistemic` diagram:epistemic):** `>= 26` verified deities, mortals, scroll containers, revelation-by-touch transfers, and knowledge tiers.
- **Volume Plate (`soldier-of-the-mist`):** `>= 16` verified full-arc events from Plataea to Sestos.

---

## 4. Visual Deliverables Blueprint (Number, Type, Composition, Floors & Quality)

### Portfolio Overview
| Deliverable | ID | Visual Form | Hard `p25` Floor | Core Structural Floor | Distinct Role |
| --- | --- | --- | ---: | --- | --- |
| **Sheet 1** | `latro-mist-greece` | `land` (conic Aegean/Greece map) | **`>= 74,602 B`** | `routes>=8, stops>=40, passages>=18, relief>=6, sources>=5` | Latro’s 479 BCE itinerary across Boeotia, Attica, Peloponnese & the Hellespont with dual scroll/classical names |
| **Sheet 2** | `latro-mist-scroll` | `timeline:clock` (daily scroll ledger) | **`>= 53,907 B`** | `events>=28, tracks>=3, links>=4, routes>=5 or stops>=40, sources>=6` | Day-by-day morning memory wipes, missing scroll gaps, and companion interventions |
| **Sheet 3** | `latro-mist-epistemic` | `diagram:epistemic` | **`>= 23,148 B`** | `entities>=4` + all 5 layers, `sources>=4` | Asymmetric sight: visible gods, amnesiac Latro, mortal blindness, and revelation-by-touch |
| **Volume Plate** | `soldier-of-the-mist` | Plate (`data/plates/`) | N/A | `>= 16` events Plataea -> Sestos | Compact verified evidence ledger |

---

### Sheet 1: `latro-mist-greece` — *Latro · Greece of 479 BCE (Soldier of the Mist)*

- **Visual Form:** `land` (`chart: "land"`, real Natural Earth Aegean/Greek coastlines via `tools/kit/map.js` `conic()` + `trace()` + `shores()` + `scale()`)
- **Benchmark Model Sheets (preview FIRST):** `odyssey`, `herodotus`, `anabasis`
- **Proposed Subtitle:** *One amnesiac soldier’s road from Plataea to Sestos — where every city carries two names and gods walk the dust*
- **Proposed Reader Question (`data/questions.json` for `latro`):** *When a wounded mercenary forgets every morning who he was yesterday, what do his scroll and the gods remember for him?*

#### Exact `1400×960` Composition Blueprint
| Zone | Box `(x, y, w, h)` | Contents & Visual Hierarchy |
| --- | --- | --- |
| **Main Conic Field — Mainland Greece & Aegean to Hellespont** | `14, 14, 1372, 932` | Bounds roughly `lon 21.0..27.5°E, lat 36.4..40.8°N` fitted cleanly so the Peloponnese (Sparta / *Rope*) sits lower-left, Boeotia/Attica (*Clay*, *Hill*, Lebadeia, *Tower Hill*, *Peace*, *Thought*) fills the richly detailed center, and the Aegean sea lane sweeps north-east to the **Hellespont & Sestos** upper-right! |
| **Title Cartouche & Engraved Scale Bar** | `940, 680, 410, 215` | Placed over quiet south-east Aegean open water (never over islands/stops); includes `"Dual labels: Latro’s scroll translation (Classical name)"` + true conic `scale` bar (`50 mi` / `100 km`). |
| **Optional Boeotia–Attica Detail Inset (if needed)** | Check density in Round 1! | If Plataea–Thebes–Lebadeia–Corinth–Salamis–Athens crowd at full Aegean scale, split via `panels: { x: [940] }` with a zoomed Boeotia–Attica panel on the right (`break: true` passages). |

- **Color Discipline:** Four classical Mediterranean parchment tints (sun-warmed limestone land, Aegean cerulean-slate sea, mountain ridge ochre, olive-ink roads) + **ONE strong accent colour: divine gold-ochre (`#C47A1E`)** reserved ONLY for **theophany shrines / sites where Latro meets or touches a god** (Apollo’s oracle at *Hill*, Lake Dionysus dance, Silenus encounter, Shrine of the Great Mother / Triple Goddess)!
- **Hard Floors:** `dirBytes >= 74,602 B` (`p50` target `~135,000 B`), `routes >= 8` (1. Latro — Plataea to Thebes & Lebadeia, 2. Spartan Captivity & Silenus, 3. Hypereides’ *Europa* Voyage Corinth -> Salamis -> Athens, 4. Athens & Kalleos’s House, 5. Pilgrimage to the Great Mother, 6. Sparta & Pausanias’s Intrigue, 7. Pasicrates’ March & Voyage to Sestos, 8. Io & Pindaros’s Parallel/Diverging Tracks), `stops >= 40`, `passages >= 18`, `relief >= 6`, `coastVertices >= 5`, `sources >= 5`, `weak = 0`.

---

### Sheet 2: `latro-mist-scroll` — *Soldier of the Mist · Day-by-Day Scroll & Memory Wipes*

- **Visual Form:** `timeline:clock` (`chart: "timeline"`, `archetype: "clock"`, `clock.format: "day"`, with `synchronies` vertical pillars marking every morning’s memory wipe & major theophany!)
- **Benchmark Model Sheets (preview FIRST):** `ulysses-timeline`, `sorcerers-house-timeline`
- **Tracks (`>= 4`):** *1. Latro’s Written Scroll (What Survives on Papyrus)*, *2. Companion Mediation (Io, Pindaros, Hypereides, Kalleos)*, *3. Divine Encounters (Visible to Latro Today)*, *4. Historical 479 BCE War Clocks (Post-Plataea -> Sestos)*.
- **Mandatory `geography.chronology`:** Explicitly document how Latro’s undated daily entries map onto late summer / autumn 479 BCE after the Battle of Plataea through the winter siege of Sestos, noting exact skipped/unwritten days!
- **Hard Floors:** `dirBytes >= 53,907 B`, `events >= 28` (target `36–45`), `tracks >= 3`, `links >= 4` (target `8–12` causal/memory-echo links), (`routes >= 5` OR `stops >= 40`), `sources >= 6`, `weak = 0`, passes timeline geometry checks.

---

### Sheet 3: `latro-mist-epistemic` — *Soldier of the Mist · Visible Gods, Amnesiac Sight & the Scroll*

- **Visual Form:** `diagram:epistemic` (`chart: "diagram"`, `archetype: "epistemic"`)
- **Benchmark Model Sheets (preview FIRST):** `solar-cycle-epistemic`, `piranesi-epistemic`
- **Required `geography.spec` Layers & Hard Floors:**
  - `containers` (`>= 1`): 4 epistemic containers (*The Immortal Plane Walking Greece*, *Latro’s Single-Day Waking Mind*, *The Physical Papyrus Scroll*, *Ordinary Mortal Perception*)
  - `entities` (**Core `>= 4`**): 12–16 verified gods & mortals (Earth Mother, Triple Goddess, Apollo, Dionysus / "the Kid", Silenus, Ares, Latro, Io, Pindaros, Hilaeira, Seven Lions, Hypereides, Kalleos, Pausanias, Eurykles)
  - `transfers` (`>= 1`): 10–14 boundary-crossing events (*Latro touches Silenus -> mortals suddenly see him*, *Sleep erases Latro’s waking memory*, *Io lies about Apollo’s oracle while reading/telling Latro his past*, *Pausanias attempts to broker divine favor through Latro*)
  - `tiers` (`>= 1`): 4 visibility/knowledge tiers (*Full Divine Foreknowledge*, *Immediate Vision Without Memory*, *Recorded Textual Prosthesis*, *Mortal Blindness*)
  - `key.boundaries` (`>= 1`): 3–4 crisp threshold rules (*Sleep Wipe*, *Physical Touch of a God*, *Unverified Oral Retelling*)
- **Hard Floors:** `dirBytes >= 23,148 B`, `sources >= 4`, `weak = 0`, ALL 5 required layers populated.

---

### Volume Plate Specification (`soldier-of-the-mist`)
- **`focus`:** A wounded mercenary who forgets every morning records his 479 BCE journey from Plataea to Sestos on a scroll while seeing the gods walk Greece.
- **`limit`:** Distinguishes events Latro records directly on the day from companion claims (such as Io’s forged oracle mandate) and historical Herodotus geography.
- **Contents:** `>= 16` events Plataea -> Sestos, `>= 12` dual-named places, `>= 8` routes, `>= 10` links, `>= 5` clean sources.

---

## 5. Deterministic Phase 0–5 Execution Commands

```sh
export PYTHONPATH=/home/ksh/git/worktrees/codex/mythograph/spincyc/mythograph/.scratch/depth/python
export PYTHON=/usr/bin/python3
export PYTHONDONTWRITEBYTECODE=1
mkdir -p .scratch/soldier-of-the-mist .scratch/benchmarks patches research/gene-wolfe
/usr/bin/python3 tools/preview.py odyssey --out .scratch/benchmarks/odyssey
/usr/bin/python3 tools/preview.py ulysses-timeline --out .scratch/benchmarks/ulysses-timeline
/usr/bin/python3 tools/preview.py solar-cycle-epistemic --out .scratch/benchmarks/solar-cycle-epistemic

node tools/generators/soldier-of-the-mist.js
node tools/generators/soldier-of-the-mist.js && git diff --stat

for s in latro-mist-greece latro-mist-scroll latro-mist-epistemic; do
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --out .scratch/$s/full
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,0,700,480 --out .scratch/$s/nw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,0,700,480 --out .scratch/$s/ne
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 0,480,700,480 --out .scratch/$s/sw
  /usr/bin/python3 tools/preview.py --spec data/$s/map.json --crop 700,480,700,480 --out .scratch/$s/se
  node tools/build.js --spec data/$s/map.json --out .scratch/$s/reader.html
done

node -e 'const { checkNewMap } = require("./tools/depth"); for (const s of ["latro-mist-greece","latro-mist-scroll","latro-mist-epistemic"]) { checkNewMap("data/"+s+"/map.json"); console.log("PASS checkNewMap:", s); }'
for s in latro-mist-greece latro-mist-scroll latro-mist-epistemic; do node tools/review.js --spec data/$s/map.json; done
node -e 'const { validatePlate } = require("./engine/plates"); const p = require("./patches/soldier-of-the-mist-commissioning.json"); validatePlate(p.plate, p.work.id); console.log("PASS validatePlate:", p.work.id);'
node --test tests/soldier-of-the-mist.test.js tests/unlinked-sources.test.js
git diff --check
```

---

## 6. Hard Sign-Off Checklist

- [ ] `.scratch/soldier-of-the-mist/evidence.md` completed pre-edit (`>= 105` verified primary rows covering Plataea -> Sestos).
- [ ] All Greek places carry consistent dual labels (`Scroll Name (Classical Name)`) matching Plans 08 and 11; Natural Earth conic coastline used via `tools/kit/map.js`.
- [ ] `latro-mist-greece`, `latro-mist-scroll`, and `latro-mist-epistemic` ALL pass `checkNewMap()`, `review.js --spec`, and timeline geometry checks with `0` blocked citations.
- [ ] `>= 4` visual inspection rounds logged in `.scratch/soldier-of-the-mist/report.md`.
