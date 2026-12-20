# What the plates actually say

> [!NOTE]
> **Historical baseline audit (`ba46f3b`).** This document is a point-in-time snapshot from an earlier corpus baseline and is **not** a live count or current authoring specification. For current sheet counts, see [README.md](../README.md#collection); for current authoring and schema rules, start with [AGENTS.md](../AGENTS.md), [docs/briefs/README.md](briefs/README.md), and [docs/maps.md](maps.md).

[Integration plan](integration-plan.md) · [Source reviews](readings/README.md) · [Natural history studies](natural-histories.html)

> See the [implementation status](integration-plan.md#implementation-status) for changes since this review, including the Piranesi scene strip and the revised transmission layout.

Spoilers throughout. Review of [ba46f3b](https://github.com/spincyc/mythograph/tree/ba46f3bd21b881d0ea34af033b80aba3d6713a91).

A reader of *Piranesi* has a fine question to put to the atlas. How did the torn pages get back to the hall they came from? The [journey](../data/piranesi/piranesi.json#L330) has three stops. The first and last have the same name. The [timeline](../data/piranesi-timeline/geography.json) then takes the reader back years to what the pages reveal. The House in section makes the trip legible. The [concordance](../data/piranesi-concordance/geography.json) fills the page with 56 crosshatched cells. It has no measured text.

Keep the section. Let a reader pick up the pages at the gulls’ nest, follow their return and unfold the older entry. Show the seven parts of the novel as a strip, with the damaged journal beside it. Put the rate controls away. This is the design standard for the rest of the library. **The most prominent mark should answer the question the work makes interesting.**

## How much was checked

- Compiled 228 sheets. Compared full-frame compositions by rendering every base sheet through the vector-only reader’s Canvas export at 1400 × 960, using the `parchment` style key. Reviewed the results in contact sheets, then selected full-size plates. This catches repetition, wasted space and gross crowding. Small lettering, every zoom state and every theme need separate proofs.
- Inspected scene commands, readouts and hit regions as well as data. All 326 named analytical presets change the drawing within their own sheet. A changed drawing can still give the wrong answer.
- The [browser suite](../tests/browser_parity.py) passed 19 Canvas/SVG comparisons, covering maps, sections, skies, pedigrees and all five timeline families. For this review I also ran the same image comparison on every base diagram in Folio, Obsidian and Ink. All 195 passed at 1400 × 960. The largest mean absolute channel difference was 3.40 out of 255. The lowest luminance correlation was 0.9823. A shared layout error survives this check. Physical print, assistive technology and reader comprehension remain unproven.
- The [source reviews](readings/README.md) give book-specific checks. A risk identified from data is a reason to try the reading on screen. A reproduced failure below has a narrower, demonstrable meaning.

## Space, time and kin

| Live form | Where it earns its space | Change and proof |
|---|---|---|
| Land and regional panels · 50 | A coast or mountain gives a route context. Multiple theatres can preserve local detail. | Keep insets independent. Give each panel its own orientation and scale status. Crossing an inset boundary must never create a mileage. On polar Arrakis preserve inward north. In *Ægypt* distinguish the traveller from the subject of a proposed journey. |
| Urban surveys · 10 more land sheets | A street and two nearby doors can settle the order of a scene. | Use time-specific street evidence and legible leader lines. Separate Lady Bruton’s lunch on Brook Street from the later shop visit. Check [the route](../data/mrs-dalloway/dalloway-02.json#L258) against [the inset](../research/companions-v3/urban-insets/mrs-dalloway.md). An unknown door gets a street span. |
| Sections and elevations · 9 | The Whorl, the abyss and the House read differently even in silhouette. Preserve that individuality. | Label whether height means depth, order, rank or a reported room. Select a threshold to show permitted access on each side. In the abbey show the named detour around ACAIA. A line between towers cannot certify a door. |
| Star, orbital and network sheets · 10 | Orbits distinguish bodies. Transfers and reachability answer different questions. | Let a reader switch from location to connectivity when gates matter. On the [Ring network](../data/expanse-rings/geography.json) identify the initial 1,373 gates, two losses and the later 1,371. Keep station loss distinct. Avoid implying a travel time from decorative spiral spacing. |
| Chronicle · 18 | Named tracks separate courts, reigns and records. | Preserve breaks and local calendars. At Foundation’s epoch change show both date labels without extrapolating one conversion. Bring the selected interval forward with the whole chronology still visible in miniature. |
| Braid · 13 | Simultaneous journeys can meet in an attested scene. | Keep crossing threads distinct from meetings. Show separated strands through unknown intervals, especially where a group continues after one member’s last appearance. Highlighting the group in *The Stone Sky* must leave Lerna’s own endpoint intact. |
| Clock · 7 | The two-minute lag in *Mrs Dalloway* matters. Letter order in *The Sorcerer’s House* also matters. | Give one a time scale and the other numbered correspondence. Uncertain times get intervals. Derive the key from visible marks. A letter sequence needs no unused time-loop or paradox legend. |
| Cycle · 7 | In *Dark*, a loop can explain a parentage paradox. | Distinguish recurrence, backward travel, memory and alternative outcomes on both endpoints. Retain the loop for Charlotte and Elisabeth. Show a proposed return as an open branch in *Pirate Freedom*. |
| Warp · 13 | Six sheets compare telling and story order. Seven compare clocks. | Use paired ordinal positions for recollection, with jumps between tellings. Show elapsed intervals only with a named clock and supported anchors. Let the *Odyssey* change order without doubling a journey. Let Covenant’s rival elapsed-time claims coexist. |
| Genealogy · 26 | *Dark* separates worlds. Malazan’s aliases can identify one person without absorbing a host. | Size panels to the family actually visible. Derive row names from relationships. The [lineage layout](../atlas/render/genealogy.js#L3014) calls Earthsea’s spoken kin parents and grandparents. Gil-galad’s alternative fathers need a witness switch. Future heirs, adoptive care, a possession and a competing identity need distinct edges. |

**Two particularly misleading defaults.** A missing route segment can still become a straight line when [adjacent stops are drawn](../atlas/journeys.js#L711). The [cut to the Orpheus Theatre](../data/gravitys-rainbow/passages.json#L51) even has air travel encoded. Require an explicit interruption that survives playback, group expansion, cropping and print. The [era subtitle](../atlas/render/genealogy.js#L4040) can reveal Syenite on Damaya’s early card. Filter forms, connections, accessible names, search and exports together before offering a reading limit.

## Fourteen analytical forms

The counts below cover 65 plates. Each proposed check should inspect the selection, marks **and** words that reach the reader. The [current tests](../tests/dynamic-visual-forms.test.js#L116) enforce minimum numbers of modes and presets. Keep those controls under regression tests where they work. For new work, admit a single well-composed view when switching views earns nothing.

| Builder | Judgment from a reading | Design decision |
|---|---|---|
| [Matrix](../atlas/render/diagram-01-matrix.js#L744) · 4 | Columns work for the 18 episodes of *Ulysses*. The *Odyssey* density ordering combines motif stops with ribbon weights. | Let the reader sort by an explicit count or inspect the components. Preserve a real blank in a schema. |
| [Flow](../atlas/render/diagram-02-flow.js#L2283) · 6 | The Chain of Dogs has separate troop and refugee quantities. *Babel* turns a drop in an invented bearing scale from 100 to 10 into 90% attrition. Its Split badge also covers the observation strip. | Reserve width for sourced magnitudes with named units. Draw disappearance as an interrupted line and plans on a second track. Withheld strength at the end of *Blood Meridian* cannot yield total loss. |
| [Cosmology](../atlas/render/diagram-03-cosmology.js#L808) · 6 | Containment suits Dante. The seven levels of *The Wizard Knight* lose their vertical meaning around a hub. | Link a seven-level section to crossings between realms. Show derivation controls only after a node is selected. |
| [Knowledge and testimony](../atlas/render/diagram-04-epistemic.js#L662) · 5 | Earthsea’s different names can share a boundary. Each of the five plates has nine claims in three tiers. *Piranesi*’s mask still exposes Matthew. | Use only evidenced claims. A viewpoint changes who can know a fact. A confidence filter changes how strongly the fact is supported. Test both independently, including hit targets. |
| [Faction board](../atlas/render/diagram-05-faction.js#L2153) · 8 | All eight boards share four zones, five hub facets and five stages. The 20 kg path in *Inherent Vice* is traceable. Five selected edges in *Dune* have ten distinct endpoints. | Require endpoint continuity for a chain. Use dated transfers of power for the latter. Let a faction change membership. |
| [Phase space](../atlas/render/diagram-06-phase.js#L3417) · 6 | *Gravity’s Rainbow*’s `claim-validity-floor` produces “SWORDHOLDER DETERRENCE THRESHOLD” and a strike line from a different novel. Foundation’s categories read as coordinate pairs. | Replace invented percentages with an evidence table distinguishing observation, aggregate fit and refused prediction. Label categorical cells in words. Bind thresholds, units and descriptions to the work. |
| [Mandala](../atlas/render/diagram-07-mandala.js#L888) · 4 | The 33-year recurrence suits *Dark*. On the Ring-verse, the noon boundary selects two mortal marks. The hub offers a knot action borrowed from *Dark*. | Count the three, seven and nine marks by membership. Reserve a separate band for curved type so the marks no longer cover it. Let the hub show the claim of dominion. |
| [Cast hierarchy](../atlas/render/diagram-08-hierarchy.js#L679) · 4 | Tiers express caste in *Red Rising*. The three equal boat pairs in *Moby-Dick* inherit an “insurgencies” label. | Use paired stations aboard the Pequod. Give office, working partnership and rebellion separate meanings. Keep a static roster when that answers the question. |
| [Itinerary](../atlas/render/diagram-09-itinerary.js#L2041) · 5 | Scheria deserves separate sighting and stay marks. The *Aeneid* exposes Crete’s 1.2 schematic steps as time. | Place unmeasured stops in sequence. Allow duration bars only where a source measures a stay. Bring both tellings of the Carthage arrival to one mark. |
| [Ledger](../atlas/render/diagram-10-ledger.js#L334) · 4 | Rejected offers in the *Iliad* remain open. A forfeiture in *Green Bone* becomes a transfer to the same clan. | Track proposal, refusal, custody, loss and settlement. Recompute outstanding commitments without posting refused values. |
| [Transmission](../atlas/render/diagram-11-testimony.js#L1110) · 5 | A medium matters in *Dracula*. All 30 adjacent pairs of carrier plaques across these five sheets overlap. In the abbey plate the right column covers part of Adso’s card. | Lay out labels before edges. Expand, wrap or split rows. Separate what was copied, who handled it and who could read it. Let the reader trace a single copy with the comparison still available. |
| [Forks](../atlas/render/diagram-12-forks.js#L1823) · 3 | A retracted version fits *Ægypt*. In *Pirate Freedom*, flipping Veracruz reports “Father Collects Chris” from the first alternative elsewhere. | Traverse from the selected fork only. Keep the unaltered branch beside it and label hypothetical endings. |
| [Score](../atlas/render/diagram-13-score.js#L645) · 2 | A 3.5% tolerance on textual distance makes cues on pages 71, 74 and 76 “simultaneous” in Woolf. | Show echoes across pages. For coincidence in time require explicit synchronization. Allow a score of printed punctuation to stay on a textual axis. |
| [Concordance](../atlas/render/diagram-14-concordance.js#L1701) · 3 | Chapter 36 of *Moby-Dick* has zero exact “doubloon” hits in 2,846 tokens. All 105 supplied cells across *Piranesi* and *Suttree* are unavailable. | Show a measured zero beside the coin scene. Switch the latter works to a scene index. Suppress counts, rates and density sorts for unavailable material. |

### A reproducible layout check

Run from the repository root on the reviewed revision. The 36-unit carrier cards share only 136 units between first and last centres. Twelve cards in *Dracula* give 12.36 units between centres. A font change cannot recover that space.

```sh
node - <<'JS'
const D = require('./atlas/render/diagram')
for (const w of require('./tools/data').compile().worlds) {
  const g = w.geography
  if (g.archetype !== 'testimony') continue
  const scene = D.buildScene(w.styles.parchment, g, D.prepare(g), w, {})
  const rows = scene.hits.filter(h => h.meta?.kind === 'carrier').sort((a, b) => a.y - b.y)
  const collisions = rows.slice(1).filter((h, i) =>
    h.y < rows[i].y + rows[i].h && h.x < rows[i].x + rows[i].w && rows[i].x < h.x + h.w)
  console.log(w.id, rows.length, collisions.length)
}
JS
```

Require every expected carrier to survive the repair. Check the actual text bounds, the painted rectangle and the corresponding hit region. Run the equivalent check on the rightmost witness and every panel border. A missing card cannot count as a fixed overlap.

## Twelve research proposals

Use the [36 research examples](../research/verification-v5/final-scorecard.md) as challenges to a design. The numbers below identify the research briefs. They carry no commitment to 12 new builders.

| Proposal | First experiment | Decision and distinguishing check |
|---|---|---|
| [15 · Plan and section](../research/diagrams-v3/plan-section.md) | Cut through one doorway in *Piranesi*. | Pair with the live section. Changing the water level alters access while the doorway stays selected in both views. Remembering a room must never open it. |
| [16 · Stemma](../research/diagrams-v3/stemma.md) | Align Elizabeth’s story in the two versions of *Frankenstein*. | Prototype the aligned passages first. Swapping the base text can reverse an addition. It cannot change the witnesses’ order or prove that one witness descends from another. |
| [17 · Isochrone](../research/diagrams-v3/isochrone.md) | Compare the message with the dated journey to Varna in *Dracula*. | Show a cost interval beside the itinerary. Reserve a contour for a real choice of reachable destinations. A day boundary supplies no exact travel time. |
| [18 · Minard](../research/diagrams-v3/minard.md) | Follow the oarsmen in the water in *Moby-Dick*. | Add a measured width option to flow. The ribbon narrows when two regain the boat. The explanation must say rescue. Leave the unmeasured oil leak without width. |
| [19 · Blocking](../research/diagrams-v3/blocking.md) | Put the reader in the chamber when Hamlet hears the cry. | Trial a small stage plan with an adjacent cue list. The person behind the arras can be audible, invisible and unidentified. Test the same three controls on [Othello](readings/stage.md#reading-563). |
| [20 · Ephemeris](../research/diagrams-v3/ephemeris.md) | Move among Dante’s observers at one line. | Start with an essay. The dial follows the observer while the passage stays fixed. A calculated phase and a narrated observation keep their own labels. |
| [21 · Recursion](../research/diagrams-v4/recursion.md) | Stop at dawn during the barber’s story in [the Nights](readings/asia.md#reading-340). | Prototype the open frames as nested margins. Resume the innermost address with its listener, then return to the exact interrupted phrase in the enclosing frame. |
| [22 · Interlace](../research/diagrams-v4/interlace.md) | Filter *Anna Karenina* to Levin. | Add a gap annotation to the braid. The ten intervening chapters between I.13 and I.24 remain countable in isolation. They say nothing about elapsed days. |
| [23 · Census](../research/diagrams-v4/census.md) | Compare two changes of command in the *Iliad*. | Start with a roster. One man is absent, another dead. Both offices have replacements. Require a defined population before offering totals. |
| [24 · Lexicon](../research/diagrams-v4/lexicon.md) | Compare the hill and mountain readings at the start of *Inferno*. | Use parallel lines with alignment reasons. Translation choice cannot set an elevation. Connect to the concordance only for measured text. |
| [25 · Topology](../research/diagrams-v4/topology.md) | Revisit the abbey mirror after learning how to open it. | Add an access view to the section. Reachability depends on state as well as room. Back restores the prior state without creating a reverse passage. |
| [26 · Rhetoric](../research/diagrams-v4/rhetoric.md) | Follow the exhibit in the Karamazov trial. | Try adjacent columns for counsel, listeners and jury. Leave the jury blank during applause. Preserve both arguments after the verdict. |

For [species, evolution and biomes](natural-histories.html), use a different starting point. Put the source’s own distinctions on the page. Test whether a reader can tell the narrator’s classification from an editor’s, one life from several generations and a local observation from an inferred range. [Find a second case](readings/by-source.md#field-species) before promoting any sketch to a shared control.

## The other ways in

**Scripture.** Across the seven wisdom and poetry books, 937 sections yield nine short journeys, only one with a drawable leg under the [reader’s rule](../atlas/bible/travel.js#L225). In the four Gospels and Acts the corresponding count is 56 of 70. Make [Philemon](../data/bible/books/PHM.json) a household appeal with a conditional promise, no inferred debt or invented map. Give Job speakers, Psalms the edition’s own headings, and Acts interrupted routes beside the speaker’s retelling. Keep passage links, order and global tools when the local view changes. The [individual readings](readings/README.md) cover all 73 books.

**Comparisons and guided reading.** A link can resolve and still lose its meaning. Two [Mercury readings](../data/comparisons.json#L81) point to one event. Preserve each card’s question, locator and return position. Use [the shore tour](../data/tours.json#L4) to test the difference between sight, approach and landing. Joining unrelated stories on one visual scale needs an explicit common unit.

**Studies.** Borrow the [eight essays’](visual-studies.md) economy. *Dark* can switch between a text and a physical copy. The letters change one proposed author. Psalm 118 earns a circle through its stanza structure. Use a small, independent study to test an unfamiliar layout before making it a library-wide type. A finished study can be the best permanent home for a single argument.

## Proof at reading size

1. At first fit the title, unit, main distinction and relevant uncertainty must be legible without panning. Put details behind a selected mark or beside the plate. On a phone show one reading and a persistent locator. Use a navigable text list to reach the same mark by keyboard. A reduced-motion setting should replace movement with directly selectable states.
2. Check actual composited colours against their neighbours in Folio, Obsidian and Ink, with redundant glyphs or line patterns. The [token tests](../tests/styles.test.js#L273) miss translucent layers and literal cream fills in [hierarchy headers](../atlas/render/diagram-08-hierarchy.js#L1629) and [knowledge rings](../atlas/render/diagram-04-epistemic.js#L194). Measure label bounds after font loading. Give an unplaceable label a keyed margin entry.
3. Keep the frame, type and selection conventions recognizable across the library. Give each work control over page proportions, axis, hierarchy and density. For wide views, keep the same landmarks fixed while revealing a path. For narrow views, reflow annotations into reading order. Test at 320, 390 and 1360 CSS pixels, high zoom and keyboard-only use.
4. Freeze the resolved reading before export. Compare title, evidence, route prefix, selection and visible legend between the canvas, SVG, image and print. With the current [folio geometry](../engine/print-layout.js), a 12-unit label can be only about 7.9 pt on A3. Use a 12 pt reading proof, a separate key or a larger sheet. Inspect real tile seams and type on paper before describing a press edition as proven.
