# Which primary links actually reach the passage?

Check 128 register labels, 161 sheet source arrays and 37 starter bibliographies. 913 events rely entirely on recognized secondary hosts. All 217 distinct Gutenberg fragments checked in sheet geography files have HTML targets.

## A failure that a successful link check misses

The [register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/citations.json) calls 86 records primary. None hit the explicit secondary-host rejection rule. Of these, 69 point to Gutenberg edition candidates. The remaining 17 need scoped review, including a Chinese Wikisource transcription. A publisher’s synopsis can establish its own wording. An interview can establish what the author said. Neither certifies the internal order of a scene without additional evidence.

Compare the named recipient of a letter with its final delivery. A primary extract reaches the first claim and can leave the second entirely open. The same issue recurs when a late reunion supplies evidence of identification but a chart is keyed to the early disappearance. Keep both locators. In the [oracle](citation-oracles.json) the 30 automatically linked observations remain retrieval leads even when a reader can open the text. The six narrower scopes below are manual checks.

|Record|Primary scope|Action|
|---|---|---|
|pharaoh|[Elapsed versus waking time only](https://astrapublishinghouse.com/howling-dark-read-now/) · Howling Dark 1, date exchange with Doctor Okoyo, November 16219|cite|
|sc-necropolis|[Gate, named speakers and sequence of arrival](https://us.macmillan.com/books/9781250827043/shadowclaw/) · Shadow of the Torturer 1, opening gate dialogue. Independently check the coin transfer.|split|
|wk-letter|[Opening addressee only](https://us.macmillan.com/books/9781250210401/theknight/) · The Knight 1, salutation to Ben. The last address in The Wizard needs its own citation.|split|
|lb-lilac-stolen|[Recognition at Sophie’s bedside only](https://littlebig25.com/LB25-SampleChapter6.2--6Feb2013.pdf#page=5) · Little, Big VI.2, PDF pages 4–6. Check Book Two separately for removal.|split|
|od-day39-scar|[Recognition and washing only](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap19) · Butler XIX, foot washing and recognition. Do not infer the day number from the ID.|cite|
|engDRA-ACT20|[Successive stops only](https://ebible.org/engDRA/ACT20.htm#V14) · Acts 20:14–15, Mitylene through Miletus. Off Chios is not a landing.|cite|

## Reproduction and acceptance

Python 3 from the repository root, read only. Compare audit() with the inventory before adding register labels and locators. replacements() uses the earlier chronology studies as leads. Keep their evidence type separate from the proposed join.

Require explicit scheme and hostname, reject credentials and whitespace, match DNS boundaries with case and trailing dot normalization. Preserve edition parameters, path case, query order and fragment spelling. Do not authorize a network request from this classifier.

Only the action reject fails syntax or explicit primary misclassification. Scope-review applies to interviews, publisher copy and contents when used for a scene. Never promote unverified or edition-candidate without a locator and passage check. Secondary-only is a lower bound under the listed host rules.

Fetch a linked HTML document once per base URL. Compare the case-sensitive fragment against an id or legacy name on an anchor. Record SHA-256 over response content bytes. Retry only displaced fragments when the digest changes. An HTTP error leaves the result unknown. This test establishes destination existence, never passage entailment.

Preserve secondary references. Add the edition separately for the verified subclaim. Split a compound event note before applying a replacement with narrower scope. Never let a match on title, author or event imply an identical proposition.

|Edition|Distinct targets|Missing|
|---|---:|---:|
|[HTML witness](https://www.gutenberg.org/files/1001/1001-h/1001-h.htm) · 1001-h.htm|18|0|
|[HTML witness](https://www.gutenberg.org/files/1002/1002-h/1002-h.htm) · 1002-h.htm|22|0|
|[HTML witness](https://www.gutenberg.org/files/1003/1003-h/1003-h.htm) · 1003-h.htm|20|0|
|[HTML witness](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm) · 2701-h.htm|53|0|
|[HTML witness](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html) · pg71865-images.html|58|0|
|[HTML witness](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm) · 1727-h.htm|24|0|
|[HTML witness](https://www.gutenberg.org/files/348/348-h/348-h.htm) · 348-h.htm|2|0|
|[HTML witness](https://www.gutenberg.org/cache/epub/16452/pg16452-images.html) · pg16452-images.html|2|0|
|[HTML witness](https://www.gutenberg.org/files/4300/4300-h/4300-h.htm) · 4300-h.htm|18|0|

## Per-sheet review queues

Include an event once if all its local references match the secondary host set. Unclassified sources remain separate. Each ID is scoped to its own sheet. The classification checks geography source arrays, leaving book-level overrides to the resolver.

|Timeline|All events|Only recognized secondary|Edition candidate present|
|---|---:|---:|---:|
|[middle-earth-timeline](../../data/middle-earth-timeline/geography.json)|63|63|0|
|[wheel-of-time-timeline](../../data/wheel-of-time-timeline/geography.json)|60|59|0|
|[asoiaf-timeline](../../data/asoiaf-timeline/geography.json)|53|53|0|
|[first-law-timeline](../../data/first-law-timeline/geography.json)|48|9|0|
|[elderlings-timeline](../../data/elderlings-timeline/geography.json)|59|32|0|
|[earthsea-timeline](../../data/earthsea-timeline/geography.json)|35|13|0|
|[banished-timeline](../../data/banished-timeline/geography.json)|43|5|0|
|[malazan-timeline](../../data/malazan-timeline/geography.json)|73|18|0|
|[black-company-timeline](../../data/black-company-timeline/geography.json)|41|1|0|
|[second-apocalypse-timeline](../../data/second-apocalypse-timeline/geography.json)|63|19|0|
|[covenant-timeline](../../data/covenant-timeline/geography.json)|58|23|0|
|[elric-timeline](../../data/elric-timeline/geography.json)|45|18|0|
|[empire-of-salt-timeline](../../data/empire-of-salt-timeline/geography.json)|29|0|0|
|[green-bone-timeline](../../data/green-bone-timeline/geography.json)|45|34|0|
|[wizard-knight-timeline](../../data/wizard-knight-timeline/geography.json)|38|7|0|
|[sorcerers-house-timeline](../../data/sorcerers-house-timeline/geography.json)|27|0|0|
|[gormenghast-timeline](../../data/gormenghast-timeline/geography.json)|39|34|0|
|[babel-timeline](../../data/babel-timeline/geography.json)|43|0|0|
|[piranesi-timeline](../../data/piranesi-timeline/geography.json)|29|4|0|
|[bas-lag-timeline](../../data/bas-lag-timeline/geography.json)|40|14|0|
|[little-big-timeline](../../data/little-big-timeline/geography.json)|41|17|0|
|[aegypt-timeline](../../data/aegypt-timeline/geography.json)|43|4|0|
|[between-two-fires-timeline](../../data/between-two-fires-timeline/geography.json)|35|32|0|
|[coldfire-timeline](../../data/coldfire-timeline/geography.json)|42|16|0|
|[dying-earth-timeline](../../data/dying-earth-timeline/geography.json)|37|6|0|
|[solar-cycle-timeline](../../data/solar-cycle-timeline/geography.json)|57|31|0|
|[sun-eater-timeline](../../data/sun-eater-timeline/geography.json)|50|44|0|
|[broken-earth-timeline](../../data/broken-earth-timeline/geography.json)|40|26|0|
|[dune-timeline](../../data/dune-timeline/geography.json)|52|41|0|
|[foundation-timeline](../../data/foundation-timeline/geography.json)|46|26|0|
|[hyperion-timeline](../../data/hyperion-timeline/geography.json)|44|39|0|
|[three-body-timeline](../../data/three-body-timeline/geography.json)|45|22|0|
|[expanse-timeline](../../data/expanse-timeline/geography.json)|53|52|0|
|[firefall-timeline](../../data/firefall-timeline/geography.json)|36|16|0|
|[rifters-timeline](../../data/rifters-timeline/geography.json)|39|0|0|
|[red-rising-timeline](../../data/red-rising-timeline/geography.json)|51|2|0|
|[dark-timeline](../../data/dark-timeline/geography.json)|49|0|0|
|[odyssey-timeline](../../data/odyssey-timeline/geography.json)|46|0|46|
|[divine-comedy-timeline](../../data/divine-comedy-timeline/geography.json)|46|0|45|
|[journey-to-the-west-timeline](../../data/journey-to-the-west-timeline/geography.json)|49|0|0|
|[moby-dick-timeline](../../data/moby-dick-timeline/geography.json)|46|0|46|
|[ulysses-timeline](../../data/ulysses-timeline/geography.json)|48|0|48|
|[mrs-dalloway-timeline](../../data/mrs-dalloway-timeline/geography.json)|35|0|35|
|[zafon-timeline](../../data/zafon-timeline/geography.json)|47|3|0|
|[pirate-freedom-timeline](../../data/pirate-freedom-timeline/geography.json)|26|0|0|
|[blood-meridian-timeline](../../data/blood-meridian-timeline/geography.json)|38|36|0|
|[border-trilogy-timeline](../../data/border-trilogy-timeline/geography.json)|48|26|0|
|[suttree-timeline](../../data/suttree-timeline/geography.json)|38|0|0|
|[outer-dark-timeline](../../data/outer-dark-timeline/geography.json)|32|0|0|
|[gravitys-rainbow-timeline](../../data/gravitys-rainbow-timeline/geography.json)|45|39|0|
|[mason-dixon-timeline](../../data/mason-dixon-timeline/geography.json)|35|0|0|
|[vineland-timeline](../../data/vineland-timeline/geography.json)|32|29|0|
|[inherent-vice-timeline](../../data/inherent-vice-timeline/geography.json)|36|0|0|

## Completing the dialogue check for Dark

The [scene ledger](../scenes/dark.md) has independent dialogue checks for seasons one and two. For season three, count nonempty lines of the transcript post from one immediately after the author line beginning “Post by bunniefuu”. Include title cards and bracketed sounds. The English transcript is secondary and sometimes omits dates. Its line numbers can locate a speech, with no guarantee of shot order or custody. Links below pair each text witness with its Netflix episode. A proposed journey and an observed transfer must remain separate.

|Episode|Text witness and ranges|What to compare|
|---|---|---|
|[S3E1](https://www.netflix.com/watch/81183523)|[62–87, 684–689](https://transcripts.foreverdreaming.org/viewtopic.php?t=93192)|arrival and world and Mikkel|
|[S3E2](https://www.netflix.com/watch/81183524)|[159–169, 334–344](https://transcripts.foreverdreaming.org/viewtopic.php?p=207216)|journey and letter disputed and proposed return|
|[S3E3](https://www.netflix.com/watch/81183525)|[98–105, 265–271](https://transcripts.foreverdreaming.org/viewtopic.php?p=207217)|Mads’s belongings and denial concerning the letter|
|[S3E4](https://www.netflix.com/watch/81183526)|[108–114, 119–136](https://transcripts.foreverdreaming.org/viewtopic.php?t=93195)|delivery in 1888 and cave and two-day warning|
|[S3E5](https://www.netflix.com/watch/81183527)|[234–246, 446–464](https://transcripts.foreverdreaming.org/viewtopic.php?t=93196)|recruitment and instructions and departure|
|[S3E6](https://www.netflix.com/watch/81183528)|[14–26, 284–301](https://transcripts.foreverdreaming.org/viewtopic.php?p=207220)|opening the letter and fork in outcomes|
|[S3E7](https://www.netflix.com/watch/81183529)|[530–535, 563–569](https://transcripts.foreverdreaming.org/viewtopic.php?p=207221)|missing leaves and apparatus and passage|
|[S3E8](https://www.netflix.com/watch/81183530)|[40–61, 518–531](https://transcripts.foreverdreaming.org/viewtopic.php?p=207222)|third world and bridge|

## Running both expansion cohorts

The separate expansionFixtureVerifier in the [sidecar](citation-oracles.json) reads both expansion tables and their addressed records under Python 3.10 or later. Evaluate it at the repository root with assertions enabled. It resolves every operand and proof pointer, checks the local citation list, then runs every passing input and mutation. Expect 296 assertion records and 57 editorial review records. The fixtures exercise the predicates. They cannot establish that an unexamined passage is true or that an adapter correctly recovered a chronology from raw prose.
