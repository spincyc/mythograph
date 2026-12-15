# Regression oracles for the 67 added sheets

Test every added sheet against a deliberate change. Replay all 314 dynamic presets, including which events and family members survive projection. Keep editorial defects visible in a separate register.

[Data and checks](live-sheets.json) · [Baseline ab465250965b46bdc1dae3ad5aad43ef9369c71b](https://github.com/spincyc/mythograph/tree/ab465250965b46bdc1dae3ad5aad43ef9369c71b)

## Replay

From the repository root run the JSON selfCheck through the Wave 21 runner or execute it directly.

```sh
python3 -c "import json; exec(json.load(open('research/verification-v2/live-sheets.json'))['selfCheck'])"
```

The fixture list is the difference of the two pinned collection map lists. The 161 earlier IDs are included for offline verification. Five new collections overlap the analytical inventory. Counting each sheet once gives 49 diagrams, eight genealogies, five timelines, four land sheets and one elevation. Any change to this inventory requires an explicit baseline review.

## How a mutation fails

The 67 fixtures contain 102 negative cases. The 62 dynamic sheets each undergo one binding test. Keep the ID, title and note of the first preset. Replace its settings with the second preset’s settings. The resulting view must reproduce the donor’s projection under the original ID and differ from the intended view. A crash, a missing reference or an empty result fails the test harness. Diagram signatures include the normalized view key and count of distinct hit IDs. Timeline probes retain ordered event and track IDs. Family probes retain members, relation and portal counts and the renderer’s loop flag.

The other 40 changes apply to copies in memory. Four pairs of land markers lose their horizontal or vertical separation. The library overlaps the scriptorium. Five narrative sequences and eight typed relationships face targeted changes. Each of the 22 diagrams using the six newer forms gets a further test on its content. For instance, posting the embassy offer would raise the Iliad plate’s 20 talents to 30 across all books. The 20 already includes ten from the ransom. The measured empty offset list for one term in chapter 36 of Moby-Dick remains distinct from unavailable chapter 96.

## Open findings

The JSON points into all 25 epic, 34 novel and 15 abbey findings. It resolves the cited targets and preserves 32 open patch records among the 54 diagram and genealogy reviews. A passing replay can reproduce an error. Explicit checks identify these shipped states for retirement when the corresponding fix lands.

- The Green Bone filter includes Anden’s refusal. Exclude it before reporting observed handovers.
- The Dracula timetable still assigns 30 October to receipt. Separate the 28 October wire from the travellers’ arrival.
- The abbey testimony still assigns composition to Jorge. Keep intervention separate from authorship.
- Two family sheets still show paradox flags among presets. See the Black Company and Sun Eater findings for lateral kin and the broader Wave 15 cone sweep.

Review the linked patch, replace the affected expectation, then rerun both suites. Never regenerate expected output automatically in the test command.

## Target register

| Sheet | Presets | Rejection rules | Additional Wave 15 findings |
|---|---:|---|---|
| `aegypt-forks` | 5 | preset-binding, enacted |  |
| `aeneid` | 0 | spatial-order | ep-15, ep-16, ep-17, ep-18, ep-19 |
| `aeneid-genealogy` | 5 | preset-binding, typed-kin | ep-24, ep-25 |
| `aeneid-itinerary` | 5 | preset-binding, dwells | ep-21, ep-23 |
| `aeneid-timeline` | 6 | preset-binding, future | ep-16, ep-20, ep-21, ep-22, ep-23 |
| `asoiaf-board` | 5 | preset-binding |  |
| `babel-flow` | 5 | preset-binding |  |
| `banished-hierarchy` | 5 | preset-binding |  |
| `bas-lag-forks` | 5 | preset-binding, enacted |  |
| `between-two-fires-itinerary` | 5 | preset-binding, dwells |  |
| `black-company-flow` | 5 | preset-binding |  |
| `black-company-genealogy` | 5 | preset-binding, typed-kin |  |
| `border-trilogy-itinerary` | 5 | preset-binding, dwells |  |
| `coldfire-phase` | 5 | preset-binding |  |
| `covenant-phase` | 5 | preset-binding |  |
| `divine-comedy-cosmology` | 5 | preset-binding |  |
| `dracula` | 0 | spatial-order | NV-01, NV-06, NV-09, NV-12, NV-34 |
| `dracula-testimony` | 5 | preset-binding, access | NV-14, NV-15, NV-16, NV-17, NV-18, NV-19 |
| `dracula-timeline` | 5 | preset-binding, clipping | NV-02, NV-03, NV-04, NV-05, NV-07, NV-08, NV-10, NV-11, NV-13 |
| `dune-board` | 5 | preset-binding |  |
| `dying-earth-ledger` | 5 | preset-binding, postings |  |
| `earthsea-epistemic` | 5 | preset-binding |  |
| `earthsea-genealogy` | 5 | preset-binding, typed-kin |  |
| `elderlings-board` | 5 | preset-binding |  |
| `elric-cosmology` | 5 | preset-binding |  |
| `empire-of-salt-board` | 5 | preset-binding |  |
| `expanse-flow` | 5 | preset-binding |  |
| `foundation-genealogy` | 5 | preset-binding, typed-kin |  |
| `foundation-phase` | 5 | preset-binding |  |
| `gormenghast-genealogy` | 5 | preset-binding, typed-kin |  |
| `gormenghast-matrix` | 5 | preset-binding |  |
| `gravitys-rainbow-phase` | 5 | preset-binding |  |
| `green-bone-ledger` | 5 | preset-binding, postings |  |
| `hyperion-epistemic` | 5 | preset-binding |  |
| `iliad` | 0 | spatial-order | ep-01, ep-02, ep-03, ep-04, ep-05, ep-06 |
| `iliad-genealogy` | 6 | preset-binding, typed-kin | ep-10, ep-11 |
| `iliad-ledger` | 6 | preset-binding, postings | ep-12, ep-13, ep-14 |
| `iliad-timeline` | 5 | preset-binding, wall-order | ep-07, ep-08, ep-09 |
| `little-big-mandala` | 5 | preset-binding |  |
| `mason-dixon-itinerary` | 5 | preset-binding, dwells |  |
| `middle-earth-mandala` | 5 | preset-binding |  |
| `moby-dick-concordance` | 5 | preset-binding, missing |  |
| `moby-dick-hierarchy` | 5 | preset-binding |  |
| `moby-dick-ledger` | 5 | preset-binding, postings |  |
| `monte-cristo` | 0 | spatial-order | NV-25, NV-26, NV-33 |
| `monte-cristo-board` | 5 | preset-binding | NV-27, NV-28 |
| `monte-cristo-genealogy` | 5 | preset-binding, typed-kin | NV-31, NV-32 |
| `monte-cristo-timeline` | 5 | preset-binding, prison | NV-20, NV-21, NV-22, NV-23, NV-24, NV-29, NV-30 |
| `mrs-dalloway-score` | 5 | preset-binding, reprise |  |
| `name-of-the-rose` | 0 | tier-order | abbey-levels, abbey-route, abbey-entry, abbey-survey, abbey-fall, abbey-vat, abbey-cipher, abbey-capture, abbey-benno, abbey-fire |
| `name-of-the-rose-testimony` | 5 | preset-binding, access | abbey-vat, abbey-cipher, abbey-benno, abbey-trial, abbey-trumpets, abbey-fire, abbey-frame, abbey-steps |
| `name-of-the-rose-timeline` | 6 | preset-binding, night | abbey-survey, abbey-fall, abbey-vat, abbey-cipher, abbey-capture, abbey-benno, abbey-trial, abbey-trumpets, abbey-fire, abbey-frame, abbey-time |
| `odyssey-itinerary` | 5 | preset-binding, dwells |  |
| `odyssey-matrix` | 5 | preset-binding |  |
| `outer-dark-testimony` | 5 | preset-binding, access |  |
| `piranesi-concordance` | 5 | preset-binding, unsupported |  |
| `pirate-freedom-forks` | 5 | preset-binding, enacted |  |
| `rifters-flow` | 5 | preset-binding |  |
| `sorcerers-house-testimony` | 5 | preset-binding, access |  |
| `sun-eater-board` | 5 | preset-binding |  |
| `sun-eater-genealogy` | 5 | preset-binding, typed-kin |  |
| `suttree-concordance` | 5 | preset-binding, unsupported |  |
| `ulysses-score` | 5 | preset-binding, reprise |  |
| `vineland-testimony` | 5 | preset-binding, access |  |
| `wheel-of-time-cosmology` | 5 | preset-binding |  |
| `wizard-knight-cosmology` | 5 | preset-binding |  |
| `zafon-epistemic` | 5 | preset-binding |  |

## Source files

- [Collection map list at 2b37264](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/collection.json)
- [Collection map list at 24e3dd9](https://github.com/spincyc/mythograph/blob/24e3dd9c56429f42f675ae4d0523153d3b307c4e/data/collection.json)
- [Wave 15 · diagrams-65 audit data and review locators](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/audit-v2/diagrams-65-audit.json)
- [Wave 15 · new-collections audit data and review locators](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/audit-v2/new-collections-audit.json)
- [Wave 15 · epics audit data and review locators](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/audit-v2/epics-audit.json)
- [Wave 15 · novels audit data and review locators](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/audit-v2/novels-audit.json)
- [Wave 15 · abbey audit data and review locators](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/research/audit-v2/abbey-audit.json)
- [Node replay · diagram prepare](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/atlas/render/diagram.js)
- [Node replay · timeline-layout prepare](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/atlas/render/timeline-layout.js)
- [Node replay · genealogy prepare](https://github.com/spincyc/mythograph/blob/ab465250965b46bdc1dae3ad5aad43ef9369c71b/atlas/render/genealogy.js)

## Evidence limits

Primary evidence covers the checked repository versions and Node projections. Wave 15 supplies the edition locators, competing readings and text-access limits. No further copyrighted text was consulted. Mutations and acceptance rules are inferred. Recorded projections describe shipped behavior, including defects. No browser interaction, raster fidelity or external geolocation claim is tested.
