# P2 Cold-Room Remediation Plan — *Pirate Freedom*

- **Group:** `pirate-freedom` (`4` live sheets) · **Priority:** **P2 (Third)** · **Status:** **COMPLETE (2026-12-21)**
- **Master Plan:** [`README.md`](README.md) · **Baseline Commit:** `8db66415` · **Evaluation:** [`../evaluations/pirate-freedom.md`](../evaluations/pirate-freedom.md)
- **Primary Corpus Proof:** All `36` units (`Preface`, `Ch. 1–34`, `Glossary`) remain verified in `$CORPUS_DIR/extractions/pirate-freedom/cold-room/`; no re-extraction is required.

---

## 1. Diagnosed Defects (Direct Pixel & Route Audit)

1. **`pirate-freedom-genealogy` — Severed zoom-1 quadrants (`19` hidden edges) & rigid `2×2` box grid:**
   - At 1x zoom (`pirate-freedom-genealogy-full.png`), hiding `19` cross-band edges behind `minZoom >= 1.5` leaves the entire bottom half (`MAGDELENA AND SABINA CREW` and `BUCCANEERS, FLEET AND RIVALS`) visually disconnected from `Father Chris`, `Sabina Guzmán`, and `Brother Ignacio` in the top half!
   - The `2×2` rectangular box grid makes all 46 characters look like four evenly spaced tables rather than one connected web of parish authority, Coruña household swaps, warship crews, and pirate rivals.
2. **`pirate-freedom-board` — "Slide of boxes and arrows" layout & `0` tour routes:**
   - Top band is a plain row of `10` identical rectangular boxes with arrows (`Santa Charita` .. `Bretagne`); bottom half is `2` columns of `6` identical wide boxes linked by dotted horizontal arrows.
   - Ships zero `books[].routes`, leaving the reader’s Journey / Tour selector empty on the board sheet.
3. **`pirate-freedom` (`land`) — Diverging multi-character companion bundles:**
   - `Chris` is ALREADY a model continuous single-character route (`44` stops), and `Brother Ignacio`, `Sabina`, `Burt`, `Azuka`, `Lesage`, `Rombeau`, `Paul Jarden`, `Willy`, `Hoodahs`, `Jaime`, `Melind`, `Señor`, and `Chris’s Father` are already solo routes — **however**, `6` companion routes still bundle pairs or quartets whose fates diverge (`Red Jack & Ben Benson` — Ben is murdered as a stowaway while Red Jack captains *Fancy*; `Estrellita & Captain Ojeda`; `Dobkin, Cox, Isham & Ogg`; `Hal Harker & Captain Gosling`; `Bouton & Boucher`; `Don José & Pilar`).
4. **`pirate-freedom-timeline` (`timeline:cycle`) — Minor mid-book label density:**
   - Overall strong (`0%` duplicate notes, clean open top loop, `Full Confession` route `0`), with minor clustering around the Ch. 6–28 Caribbean events that benefits from wider segment-3 weight allocation.

---

## 2. Concrete Sheet-by-Sheet Remediation Design

### 2.1 `pirate-freedom-genealogy` (`tools/generators/pirate-freedom.js`) — Zoom-1 Connected Pedigree
- **Eliminate Severed Quadrants:**
  - Replace the `2×2` box-grid partition with a layered horizontal-band or radial-hub pedigree placing `Father Chris` and `Sabina Guzmán` along the central spine where `Abbey & Parishes` (above), `Coruña & Veracruz` (right), `Magdelena & Sabina Crew` (lower-left), and `Burt, Lesage & Buccaneers` (lower-right) connect **directly at zoom 1** with `0` hidden primary narrative edges (`minZoom: 1` for all core kinship, command, disguise, and rival links), `0` zoom-1 orphans, `0` card piercings, and `0` crossings at 1x zoom.
  - Keep all `46` real humans (`0` abstract meta-cards), `Father Chris`’s four attested identity forms, `Brother Ignacio` separate (`inferred`), `Estrellita`/`Sabina` `false-belief` correction, and two childless unions.
  - Add stronger `solid`/`size` visual contrast on anchor figures (`Father Chris`, `Sabina Guzmán`, `Brother Ignacio`, `Capt. Abraham Burt`, `Capt. Lesage`, `Azuka`) and replace bare text margin notes with styled `vignettes`.

### 2.2 `pirate-freedom-board` (`tools/generators/pirate-freedom.js`) — World-Native Maritime & Confession Composition + Board Tours
- **Break Out of Box-Slide Geometry:**
  - Redesign Band I (*Ship Custody & Renamings*) around drawn **sailing-vessel hull silhouettes** (`shape` marks) grouped into two visual fleet streams (*Chris’s Command Line* vs. *Burt & Lesage’s Rival Fleets*), showing captures, renamings, and losses (*Castillo Blanco* fire, *Bretagne* hurricane) graphically rather than in 10 identical boxes.
  - Redesign the lower confession-vs.-time-seam panel as an asymmetrical **Confession Ledger vs. Time-Seam Spine** using iconic motifs (open confession page corners, vanishing wristwatch / compass rose emblems, broken loop arc for the open Miami return) so the cover-the-title silhouette immediately reads *Pirate Freedom*.
  - Preserve all `24` clickable item IDs, `closed-loop` hypothesis toggle (`default: false`), interactive lenses, and presets.
- **Add Curated Board Routes (`book-01.json`):**
  - Add `4` step-through tours (`Chris’s Ship Custody Chain`, `Burt & Lesage’s Rival Fleets`, `Six Confession Contradictions`, `Six Time-Seam Anachronisms`), each with authored scene notes and Track B Tor Books 2007 citations.

### 2.3 `pirate-freedom` (`land`) & `pirate-freedom-timeline` — Companion Unbundling & Segment Breathing Room
- **Land Map:** Preserve `Chris` (`44` stops), `Brother Ignacio` (`["Our Lady of Bethlehem", "Havana", "Veracruz"]` with `/intervening itinerary/` break), Natural Earth coastlines, eastern Nicaragua `Pearl Islands`, and `Magdelena` spelling. Split diverging bundles into clean individual character routes (`Red Jack`, `Ben Benson`, `Estrellita`, `Capt. Carlos Ojeda`, `Dobkin`, `Capt. Cox`, `Hal Harker`, `Capt. Gosling`, `Bouton`, `Boucher`) while keeping genuine joint parties (`Mahu & Big Ned` only if shared, or split cleanly into `Mahu` and `Big Ned`).
- **Timeline:** Slightly expand middle Caribbean segment weight to open breathing room between Ch. 6–28 markers while keeping `bootstrap/6`, `closedLoop: false`, `closed: false`, and `0%` duplicate visit notes intact.

---

## 3. Verification & Visual Sign-Off Checklist

- [x] Side-by-side Chromium PNG sign-off confirming `pirate-freedom-genealogy` (`53.6 / 96.0 KiB` SVG, `5` full-width horizontal bands, `62/62` zoom-1 edges, `0` hidden, `0` crossings, `0` piercings, `0` orphans, `6` solid anchors, `2` engraved masthead vignettes, `2` annotations across 3 redraw rounds vs. `sorcerers-house-genealogy`) has `0` visually severed bands at 1x zoom, `pirate-freedom-board` (`54.2 / 224.0 KiB` SVG, `168` marks, `100` sculpted shapes, `0` rectangular band enclosures, 9 bespoke sailing-vessel vignettes, 6-emblem astrolabe time-seam spine, Pearl Islands & open-flight crests, `4` curated tours / `26` unique visits across 3 rounds vs. `sorcerers-house-letters` & `wizard-knight-oaths`) no longer reads as a slide of boxes and arrows, `pirate-freedom` (`land`) unbundles all 7 diverging companion bundles into `29` solo/joint routes (`231` unique visits, `0%` dup), and `pirate-freedom-timeline` opens mid-Caribbean segment 3 (`2.25 -> 2.90`) cleanly across Parchment, Ink, desktop, and phone views.
- [x] Preserved all Wave 14/21 invariants (`bootstrap/6`, `Brother Ignacio` 3-stop exclusion off Hispaniola, `Magdelena`, eastern Pearl Islands, `Sabina != Estrellita`, `36/36` unit coverage, all `24` canonical board IDs, `closed-loop` default `false`, `closedLoop: false`, `closed: false`, `37` events, `8` timeline routes with `0%` dup notes).
- [x] Passed `check.js`, `review.js --all` (`0/0` on all 4 sheets), `depth.js --check` (`1.000`, `0` weak on all 4), `cite-check.js --group pirate-freedom` (`0/0`), `lint-canon.js` (`771 sheets, 0 errors`), `guide.js --check`, full-corpus `check_leakage.py` (`0` spans `>= 12` words), byte-idempotence, and full `node --test tests/*.test.js`.
- [x] Updated `evaluations/pirate-freedom.md` with post-remediation scores (`38 / 40 = 4.75 / 5`, `GO`).
