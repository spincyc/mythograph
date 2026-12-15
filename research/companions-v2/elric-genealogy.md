# The Ruby Throne and the limits of a patron’s authority

Proposed `elric-genealogy` · baseline `f210c380ec3b48985408e57bf4a8e2b55d6fe128` · [blueprint and controls](elric-genealogy.json)

Yyrkoon should appear once as a person and repeatedly as a claimant. Selecting him traverses an early challenge, a mandate from the ruler he opposed and a later seizure. Selecting the Ruby Throne instead keeps the question of legitimacy open through those transitions.

## What the text supports

The [Everand preview](https://www.everand.com/book/555615071/Elric-of-Melnibone-The-Elric-Saga-Part-1) includes *The Folk of the Forest* and the opening of *Elric of Melniboné*. In I.1 the ordinal 428 concerns direct descent from the first Sorcerer Emperor. LXXXVI belongs to Sadric’s name. Neither warrants fabricating the intervening rulers. The opening court places Elric on the throne a year after his father’s death. The death date alone cannot fix his accession.

The childhood story adds a precise tie in §1. Yyrkoon’s mother was Sadric’s sister-in-law. Leave the intervening marriage unspecified. The origin novel identifies Cymoril as Yyrkoon’s sister and Elric’s prospective empress. Only Sadric’s marriage and Elric’s later marriage to Zarozinia are drawn as unions. Empty child lists indicate the limits of the selected material.

|Select|Read across the evidence|
|---|---|
|`challenge` → `mandate`|The [return to the throne room](https://lokihellsson.com/stormbringer/elric_timeline.html) follows the betrayal at sea. The [novel synopsis](https://en.wikipedia.org/wiki/Elric_of_Melnibon%C3%A9_(novel)) describes relinquishment at departure. The chronicle and [series guide](https://www.lanternhall.org/works/elric-of-melnibone/) give a regency. Their ambiguity over legal status needs the full closing passage.|
|`usurper` → `household`|The [Dreaming City review](https://stevenhsilver.com/weird.html) distinguishes later usurpation and the raid. The [Slorm entry](https://en.wikipedia.org/wiki/Elric_of_Melnibon%C3%A9) connects him to Dyvim Tvar and Mournblade. Neither establishes succession.|
|`rivals` → `horns`|In the childhood story §3 even rival Chaos patrons have limits. Keep Straasha’s aid outside that hierarchy. In [Stormbringer](https://en.wikipedia.org/wiki/Stormbringer_(novel)), Donblas explains the horn. The first blast wakes dragons, the second brings the White Lords and the third ends the old world. Use the terminal state for the third outcome.|

The complete six DAW volumes were unavailable. Later events and kinship claims stay secondary. Treat the childhood episode as a supplemental witness outside the six-volume chronology. [Cults of Law, PDF p. 101](https://stormbringerrpg.com/wp-content/uploads/2026/02/Gods-of-Law-in-the-Young-Kingdoms.pdf#page=101) points to invocations of Mirath and T’aargano in *The Flamebringers*. Show these two in a review layer beside Donblas. Their names do not establish attendance at the final battle. Exclude the game’s expanded divine roster. The seven named alignments represent selected relationships.

## Build contract

Start in `blood`. The slider selects one of ten story states by index. Its throne readout uses just that state’s actor and qualification. An empty actor means no appointment is established here. The graph accumulates earlier witnesses, intersecting the preset layers with edges and unions through the chosen index. Dim inactive historical claims. In primary-only mode suppress every unsupported relation and show a gap instead of extending the last ruler. Bind non-null event IDs to [the timeline](../../data/elric-timeline/geography.json). The [cosmology](../../data/elric-cosmology/geography.json) is the destination for the wider cycle.

Preserve the three fixed bands and 170 × 54 cards. Use paired spouse rails and an elbow to the child, dotted arcs for prospects, labelled cross-band paths for affiliations and a separate horizontal office strip above the cards. Focus highlights one hop and exposes witness, scope and locator. Permit keyboard stepping between repeated claims without duplicating a node. In the [live genealogy schema](../../engine/geography.js) map parent, ancestor and kin directly. The other semantic edges need a typed overlay, excluded from ancestry traversal. Never coerce a pact or sword transfer into a parent link.

```sh
python3 -c 'import json; exec(json.load(open("research/companions-v2/elric-genealogy.json"))["selfCheck"])'
```
