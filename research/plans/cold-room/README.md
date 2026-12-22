# Cold-Room Full-Text Artifact Creation — Index

Canonical directory for the per-book cold-room full-text protocol, reusable templates, book plans, and post-rewrite quality evaluations.

## Core Protocol & Source Separation
- [`docs/algorithm.md`](../../../docs/algorithm.md) — Unified Iterative Corpus-to-Visual Algorithm (v2.1): 10-stage agent-agnostic workflow with Germane-Scope Context Isolation (`O(1)` corpus scaling), Deep & Broad Research Join, Recursive Visual Fitness Sequence, and Context-Isolated Cold Visual Review.
- [`PROTOCOL.md`](PROTOCOL.md) — 6-stage zero-anchoring pipeline with Stage 2.5 Non-Visual Source Emission (`sources/<group>/`), Over-Extraction Law, Orthogonal Pure Visual Rendering, and the Source-Revisit Feedback Loop.
- [`docs/sources.md`](../../../docs/sources.md) — Canonical specification for the `sources/<group>/` non-visual JSON source layer, forbidden visual keys, `tools/kit/source.js`, and `tools/check-sources.js`.
- [`EXTRACTION-GAPS.md`](EXTRACTION-GAPS.md) — Append-only source-revisit log tracking missing literary detail classes discovered during visual craft passes and promoted upstream into Template 01 and `docs/sources.md`.

## Guidance Templates
1. [`templates/01-chapter-evaluation.md`](templates/01-chapter-evaluation.md) — Atomic per-chapter extraction schema (`uNN-<unit>.json` + `.md`) with over-extraction fields (`spatial_topology`, `material_culture_and_motifs`, `world_systems_and_rules`).
2. [`templates/02-cross-chapter-index.md`](templates/02-cross-chapter-index.md) — Triple sequence + five cross-chapter matrices + Stage 2.5 canonical `sources/<group>/` non-visual JSON emission.
3. [`templates/03-cold-room-blueprint.md`](templates/03-cold-room-blueprint.md) — Clean-slate sheet architecture, non-visual `sources/<group>/sheets/<sheet-id>.json` specs, pure-renderer Stage 4 contract, and 100% chapter-coverage contract.
4. [`templates/04-quality-evaluation.md`](templates/04-quality-evaluation.md) — Quantitative anti-anchoring audit, source-separation & revisit-log audit, and 8-axis quality rubric.

## Book & Multi-Book Series Plans, Evaluations & Remediation Queue
| Book / Series Group | Scale | Plan | Status | Evaluation | Remediation Plan |
| --- | --- | --- | --- | --- | --- |
| *Pirate Freedom* (`pirate-freedom`) | `1` book · `36` units | [`books/pirate-freedom.md`](books/pirate-freedom.md) | Complete · **P2 remediated** | [`evaluations/pirate-freedom.md`](evaluations/pirate-freedom.md) | [`remediation/pirate-freedom.md`](remediation/pirate-freedom.md) |
| *The Sorcerer's House* (`sorcerers-house`) | `1` book · `46` units | [`books/sorcerers-house.md`](books/sorcerers-house.md) | Complete · **P1 remediated** | [`evaluations/sorcerers-house.md`](evaluations/sorcerers-house.md) | [`remediation/sorcerers-house.md`](remediation/sorcerers-house.md) |
| *The Wizard Knight* (`wizard-knight`) | `2` books · `113` units | [`books/wizard-knight.md`](books/wizard-knight.md) | Complete · **P0 remediated** | [`evaluations/wizard-knight.md`](evaluations/wizard-knight.md) | [`remediation/wizard-knight.md`](remediation/wizard-knight.md) |
| *The Coldfire Trilogy & Prequels* (`coldfire`) | `5` books · `170` units (`690k` w) · **2-Tier** | [`books/coldfire.md`](books/coldfire.md) | **Complete · Cold-room rebuilt** | [`evaluations/coldfire.md`](evaluations/coldfire.md) | — |
| *The Solar Cycle* (`solar-cycle`) | `12` books · `327` units (`1.38M` w) · **3-Tier** | [`books/solar-cycle.md`](books/solar-cycle.md) | **Complete · Cold-room rebuilt & source-separated** | [`evaluations/solar-cycle.md`](evaluations/solar-cycle.md) | — |
| *The War of the Worlds* (`war-worlds`) | `1` book · `28` units (`60k` w) · **Algorithm v2.1** | [`trials/public-domain-3-novel-run.md`](trials/public-domain-3-novel-run.md) | **Complete · 3/3 Cold-Review `ACCEPT` & source-separated** | [`evaluations/war-worlds.md`](evaluations/war-worlds.md) | — |
| *Wuthering Heights* (`wuthering-heights`) | `1` book · `34` units (`116k` w) · **Algorithm v2.1** | [`trials/public-domain-3-novel-run.md`](trials/public-domain-3-novel-run.md) | **Complete · 3/3 Cold-Review `ACCEPT` & source-separated** | [`evaluations/wuthering-heights.md`](evaluations/wuthering-heights.md) | — |
| *Dracula* (`dracula`) | `1` book · `29` units (`161k` w) · **Algorithm v2.1** | [`trials/public-domain-3-novel-run.md`](trials/public-domain-3-novel-run.md) | **Complete · 3/3 Cold-Review `ACCEPT` & source-separated** | [`evaluations/dracula.md`](evaluations/dracula.md) | — |
| *The Malazan World* (`malazan`) | `30/32` books · `763` units (`6.14M` w) · **4-Tier Sharded** | [`books/malazan.md`](books/malazan.md) | **Planned (Tier 3 Mega-Series)** | *(pending Stage 5)* | — |

## Cross-Suite Visual Craft & Route UX Remediation
- [`remediation/README.md`](remediation/README.md) — Master post-audit remediation plan covering all three completed cold-room books (`P0` *The Wizard Knight* -> `P1` *The Sorcerer's House* -> `P2` *Pirate Freedom* — **all complete**), whose visual craft, route continuity, and multi-book scaling lessons are now codified directly into [`PROTOCOL.md`](PROTOCOL.md) and [`templates/`](templates/).
