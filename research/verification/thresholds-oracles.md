# Canon oracles · Frames, remembered journeys and thresholds

46 checks for 12 timelines, 2 genealogies and 16 maps. The map register scan resolved 3,976 stop references. Each rule includes a passing fixture and a failing mutation.

[Structured evidence](thresholds-oracles.json) · Full spoilers

## Reading the tests

A retrospective letter can open long after the first action it describes. Distinguish Bax’s promise from the claim that he fulfilled it. A short jump on a diary page can span years. A printed ordinal can denote a title or a journal number instead of an elapsed interval.

The test subject is a normalized observation. Resolve sources and scopes first. Missing operands, units, roles, relationship kinds or local clocks yield **untested**. A matching predicate produces **pass**. A failed assertion blocks that scope. A failed review test opens an editorial question. A negative fixture deliberately breaks the predicate, even on a review row.

1. Resolve timeline IDs in the sheet’s geography.json events. Use the story axis within its witness. The sample ranks taken from t test the current projection only. Never subtract them to recover durations. Repeated IDs select different subscenes through roles. For overlap supply closed intervals on the named common axis. A shared band asserts no finer simultaneity.
2. Resolve genealogy IDs in nodes and follow zero-based JSON Pointers in the sheet or after a node fragment. Project person keys for forms, node keys for incarnations, and typed arcs for cycles. Check disputed links before applying any user-selected interpretation. An open global status permits separate labeled readings.
3. Resolve each map operand relative to `data/<sheet>/`, then read its route stop. The selected pair comes from distinct route records at a frequently used place. The scan also tested every route stop from every book against settlements or estimates in the sheet’s place file. A shared gazetteer key certifies neither a meeting nor the position of a real-world coordinate.

For citation checks use the exact supporting URL and its declared role. Test the normalized hostname against the listed domains and their subdomains. Quarantine a primary label on a match. An unfamiliar host still requires edition and locator checks. A Wikisource transcription and a community plot index have separate roles. replacementRef points to an edition or authorial lead within replacementScope. Where the lead is cataloguing information or a partial sample, inspect the indicated chapter in a lawful copy before upgrading coverage. The failing labels are injected solely to exercise the classifier.

## Executable reference

Run the following Python 3 from the repository root to check every positive and negative fixture in this cohort. To exercise live code, pass each complete normalized observation to result in place of the fixture. Keep the input gate for missing evidence outside this predicate.

```python
import json, math
from urllib.parse import urlsplit

def result(table, rule, observed):
    k, x = rule['kind'], observed
    n = len(rule['operands'])
    def number(y):
        return type(y) in (float, int) and math.isfinite(y)
    def vector(y):
        return type(y) is list and len(y) == n
    def check():
        if k == 'must_precede':
            return vector(x) and all(map(number,x)) and all(a < b for a,b in zip(x,x[1:]))
        if k == 'must_overlap':
            return (vector(x) and all(len(i)==2 and all(map(number,i)) for i in x)
                    and max(i[0] for i in x) <= min(i[1] for i in x))
        if k == 'min_gap':
            return number(x) and x >= rule['value']
        if k == 'max_daily_travel_km':
            return number(x) and 0 <= x <= rule['value']
        if k == 'compass_constraints':
            return vector(x) and all(map(number,x)) and x[0] < 0 < x[1]
        if k in ('disputed_pair','disputed_parentage'):
            return x == 'open'
        if k == 'known_cycles':
            return type(x) is list and all(arc in x for arc in rule['required'])
        if k == 'citation_role':
            if type(x) is not list or len(x)!=2 or x[0]!=rule['control'][0]:
                return False
            h = (urlsplit(x[0]).hostname or '').lower().rstrip('.')
            return (x[1]=='secondary' and
                    any(h==d or h.endswith('.'+d) for d in table['supportingHosts']))
        if not vector(x) or not all(type(y) is str and y.strip() for y in x):
            return False
        if k in ('same_entity_forms','must_be_co_located'):
            return len(set(x))==1 and ('place' not in rule or x[0]==rule['place'])
        if k in ('distinct_entities','forbidden_merges','must_be_distinct_realms'):
            return len(set(x))==n
        raise KeyError(k)
    return 'pass' if check() else 'fail'

with open('research/verification/thresholds-oracles.json', encoding='utf-8') as handle:
    table = json.load(handle)
for row in table['oracles']:
    assert result(table, row, row['control']) == 'pass', row['id']
    bad = row['counterexample']
    assert result(table, row, bad['observed']) == bad['expected'], row['id']
print(len(table['oracles']), 'pairs passed')
```

## Test register

### green-bone

**must_precede** · inferred · review · S0, S1, S2, S3

`gb-lan-ambushed` → `gb-hilo-pillar`

Lan’s loss precedes the succession. Compare No Peak’s officeholders in the three cast lists before requiring a day for Hilo’s accession.

_Jade City · The club attack / Jade City · The succession_

**citation_role** · secondary · assert · S4, S0, S3

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Jade City · The club attack / Jade City · The succession_

**distinct_entities** · secondary · review · S5

`kaul-du` → `kaul-ria`

Preserve Kaul Du and Kaul Wan Riamasan as distinct people when expanding the household.

_Jade War · No Peak clan list / Jade City · No Peak clan list_

**same_entity_forms** · secondary · review · S5

`kaul-wen` → `kaul-wen#/forms/0`

Resolve Maik Wenruxian to Kaul Wen only in the specified occurrence. Wen is introduced as Kehn and Tar’s sister.

_Jade Legacy · Replacing her brother_

**must_be_co_located** · secondary · review · Kaul Estate · S6

`jan-01.json#/routes/0/stops/1` → `jan-01.json#/routes/1/stops/2`

Both route references resolve to Kaul Estate at gazetteer resolution. Keep the visits independent.

_Jade City · Kaul Hiloshudon (Hilo) · stop 2 / Jade City · Kaul Shaelinsan (Shae) · stop 3_

**must_be_co_located** · secondary · review · Janloon · S7

`gb-01.json#/routes/0/stops/1` → `gb-01.json#/routes/1/stops/0`

Both route references resolve to Janloon at gazetteer resolution. Keep the visits independent.

_Jade City · Kaul Shaelinsan (Shae) · stop 2 / Jade City · Kaul Hiloshudon (Hilo) · stop 1_

### wizard-knight

**must_precede** · inferred · review · S8, S9

`wk-minnesota` → `wk-letter`

The cabin and Ben’s departure precede the letter’s closing address. The salutation frames memories of multiple periods.

_The Knight · Chapter 1, Ben’s departure / The Wizard · Final address to Ben_

**citation_role** · secondary · assert · S10, S8, S9

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Knight · Chapter 1, Ben’s departure / The Wizard · Final address to Ben_

**must_be_co_located** · secondary · review · Irringsmouth & Celidon · S11

`books/wk-01.json#/routes/0/stops/3` → `books/wk-01.json#/routes/1/stops/0`

Both route references resolve to Irringsmouth & Celidon at gazetteer resolution. Keep the visits independent.

_The Knight · Sir Able of the High Heart · stop 4 / The Knight · Sir Ravd of Redhall · stop 1_

**must_be_co_located** · secondary · review · Kingsdoom · S12

`books/wk-01.json#/routes/9/stops/0` → `books/wk-01.json#/routes/10/stops/0`

Both route references resolve to Kingsdoom at gazetteer resolution. Keep the visits independent.

_The Knight · Lord Beel · stop 1 / The Knight · Princess Morcaine · stop 1_

### sorcerers-house

**must_precede** · primary · assert · S13, S14

`sh-arrival` → `sh-arrival`

Bax made his promise to write before his release and writes to Shell afterward. Keep planned contact with George outside the fulfilled interval.

_The Sorcerer's House · Letter 1 · Bax Writes to Shell_

**citation_role** · secondary · assert · S15, S13, S14

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Sorcerer's House · Letter 1 · Bax Writes to Shell_

**must_be_co_located** · secondary · review · Front Porch · S16

`sh-01.json#/routes/0/stops/2` → `sh-01.json#/routes/1/stops/2`

Both route references resolve to Front Porch at gazetteer resolution. Keep the visits independent.

_The Sorcerer's House · Baxter "Bax" Dunn · stop 3 / The Sorcerer's House · George Dunn (Twin Brother) · stop 3_

### gormenghast

**must_precede** · primary · assert · S17, S18

`gh-birth` → `gh-seven`

The birth announcement in Titus Groan precedes the seven-year-old Earl’s introduction in Gormenghast.

_Titus Groan · The news reaches Flay / Gormenghast · Chapter 1_

**citation_role** · secondary · assert · S19, S17, S18

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Titus Groan · The news reaches Flay / Gormenghast · Chapter 1_

**min_gap** · primary · assert · S17, S18

`gh-birth` → `gh-seven`

Titus has reached seven by the opening of the second novel. Bound elapsed age from birth.

_Titus Groan · The news reaches Flay / Gormenghast · Chapter 1_

**must_be_co_located** · secondary · review · Great Hall of Groan · S20

`gh-01.json#/routes/0/stops/4` → `gh-01.json#/routes/2/stops/6`

Both route references resolve to Great Hall of Groan at gazetteer resolution. Keep the visits independent.

_Titus Groan · Titus Groan · stop 5 / Titus Groan · Fuchsia Groan · stop 7_

**must_be_co_located** · secondary · review · Gormenghast Castle · S21

`out-01.json#/routes/0/stops/1` → `out-01.json#/routes/1/stops/0`

Both route references resolve to Gormenghast Castle at gazetteer resolution. Keep the visits independent.

_Titus Groan · Keda · stop 2 / Titus Groan · Mr. Flay · stop 1_

### babel

**must_precede** · inferred · review · S22, S23

`bab-market` → `bab-theft`

The loss of Marya comes before the incident with the bag. Preserve the train warnings as an earlier layer.

_Senlin Ascends · The market below the Tower / Senlin Ascends · The bag_

**citation_role** · secondary · assert · S24, S22, S23

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Senlin Ascends · The market below the Tower / Senlin Ascends · The bag_

**must_be_co_located** · secondary · review · The Sphinx's Lair · S25, S26

`babel-01.json#/routes/3/stops/6` → `babel-02.json#/routes/0/stops/11`

Both route references resolve to The Sphinx's Lair at gazetteer resolution. Keep the visits independent.

_Senlin Ascends · Edith Winters · stop 7 / Arm of the Sphinx · Thomas Senlin · stop 12_

### piranesi

**must_precede** · primary · assert · S27, S28

`pir-j1-start` → `pir-j3-weeping`

The beginning recorded in journal one precedes the weeping in journal three. The numbering records sequence even across changes of year-name.

_Part One · My Journals_

**citation_role** · secondary · assert · S29, S27, S28

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Part One · My Journals_

**must_be_co_located** · secondary · review · First Vestibule · S30

`piranesi.json#/routes/0/stops/2` → `piranesi.json#/routes/1/stops/3`

Both route references resolve to First Vestibule at gazetteer resolution. Keep the visits independent.

_Piranesi · Piranesi (Matthew Rose Sorensen) · stop 3 / Piranesi · Valentine Ketterley (The Other) · stop 4_

### bas-lag

**must_precede** · inferred · review · S31, S32

`bl-terpsichoria` → `bl-armada-capture`

Bellis leaves port on Terpsichoria before the boarding. The sailing sample alone cannot date the capture.

_The Scar · Terpsichoria · the outward voyage / The Scar · Boarding the ship_

**citation_role** · secondary · assert · S33, S31, S32

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Scar · Terpsichoria · the outward voyage / The Scar · Boarding the ship_

**must_be_co_located** · secondary · review · Perdido Street Station · S34

`nc-01.json#/routes/0/stops/6` → `nc-01.json#/routes/1/stops/7`

Both route references resolve to Perdido Street Station at gazetteer resolution. Keep the visits independent.

_Perdido Street Station · Isaac Dan der Grimnebulin · stop 7 / Perdido Street Station · Lin · stop 8_

**must_be_co_located** · secondary · review · New Crobuzon · S35

`bl-01.json#/routes/0/stops/4` → `bl-01.json#/routes/1/stops/0`

Both route references resolve to New Crobuzon at gazetteer resolution. Keep the visits independent.

_Perdido Street Station · Yagharek · stop 5 / Perdido Street Station · Isaac Dan der Grimnebulin · stop 1_

### little-big

**must_precede** · primary · assert · S36, S37

`lb-first-sight` → `lb-smoky-walk`

The remembered first sight of Alice predates Smoky’s bridal walk even though the walk opens the account.

_Book One: Edgewood · Chapter 1 · At first sight / Book One: Edgewood · Chapter 1 · the walk_

**citation_role** · secondary · assert · S38, S36, S37

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Book One: Edgewood · Chapter 1 · At first sight / Book One: Edgewood · Chapter 1 · the walk_

**distinct_entities** · secondary · review · S39

`john-drinkwater` → `violet-bramble`

Preserve John Drinkwater and Violet Bramble as distinct people when expanding the household.

_Book One · The history of Edgewood / Book One · The visit to England_

**same_entity_forms** · secondary · review · S39

`august-drinkwater` → `august-drinkwater#/forms/0`

Resolve Grandfather Trout to August Drinkwater only in the specified occurrence. August survives his apparent drowning as the talking trout in the pond.

_Book Two · The bargain with the kingfisher_

**forbidden_merges** · secondary · review · S39

`changeling` → `lilac`

Keep the substitution endpoints separately addressable. The fairies carry Lilac away and leave a different being in her crib.

_Book Two · The winter solstice / Book Two · The exchange and Book Six · The visit_

**must_be_co_located** · secondary · review · Edgewood House · S40

`book-01.json#/routes/0/stops/15` → `book-01.json#/routes/1/stops/0`

Both route references resolve to Edgewood House at gazetteer resolution. Keep the visits independent.

_Book One: Edgewood · Evan "Smoky" Barnable · stop 16 / Book One: Edgewood · Daily Alice Drinkwater · stop 1_

### aegypt

**must_precede** · primary · assert · S41, S42

`ae-continental-flight` → `ae-trebon`

Read Dee’s departure from Mortlake in 1583 before his 1586 arrival at Třeboň. The dates belong to the diary strand alone.

_Love & Sleep · Historical context · Dee’s diary, 21 September / Love & Sleep · Historical context · Dee’s diary, 14 September_

**citation_role** · secondary · assert · S43, S41, S42

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Love & Sleep · Historical context · Dee’s diary, 21 September / Love & Sleep · Historical context · Dee’s diary, 14 September_

**must_be_co_located** · secondary · review · Blackbury Jambs · S44

`aegypt-01.json#/routes/0/stops/5` → `aegypt-01.json#/routes/1/stops/4`

Both route references resolve to Blackbury Jambs at gazetteer resolution. Keep the visits independent.

_The Solitudes (Ægypt) · Pierce Moffett · stop 6 / The Solitudes (Ægypt) · Rosie Rasmussen · stop 5_

### between-two-fires

**must_precede** · inferred · review · S45, S46, S47

`btf-normandy-rescue` → `btf-grave`

The Normandy encounter leads into the burial episode. Use the chapter break as a navigation aid and leave the exact hour open.

_Chapter 1 · Parsnip / Chapter 2 · the broken cross_

**citation_role** · secondary · assert · S48, S45, S47

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Chapter 1 · Parsnip / Chapter 2 · the broken cross_

**must_be_co_located** · secondary · review · Palais des Papes · S49

`between-two-fires.json#/routes/0/stops/31` → `between-two-fires.json#/routes/1/stops/25`

Both route references resolve to Palais des Papes at gazetteer resolution. Keep the visits independent.

_Between Two Fires · Thomas de Givras · stop 32 / Between Two Fires · Delphine · stop 26_

### coldfire

**must_precede** · primary · assert · S50, S51

`cf-seedship-awake` → `cf-halos`

Lise wakes before the observation-room explanation of the voyage. The voyage’s length cannot be recovered from the duration of the briefing.

_Nightborn: Coldfire Rising · Opening · Lise wakes / Nightborn: Coldfire Rising · Observation chamber · Halos III_

**citation_role** · secondary · assert · S52, S50, S51

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Nightborn: Coldfire Rising · Opening · Lise wakes / Nightborn: Coldfire Rising · Observation chamber · Halos III_

**must_be_co_located** · secondary · review · Jaggonath · S53

`coldfire-01.json#/routes/0/stops/2` → `coldfire-01.json#/routes/1/stops/0`

Both route references resolve to Jaggonath at gazetteer resolution. Keep the visits independent.

_Black Sun Rising · Damien Kilcannon Vryce · stop 3 / Black Sun Rising · Gerald Tarrant · stop 1_

### dying-earth

**must_precede** · primary · assert · S54, S55

`de-first-banish` → `de-botched-spell`

Cugel’s initial removal precedes the later failed reversal. The second expulsion is recalled at the opening of the sequel.

_The Eyes of the Overworld · The Overworld · Cutz / The Eyes of the Overworld · The Manse of Iucounu · the mispronunciation_

**citation_role** · secondary · assert · S56, S54, S55

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Eyes of the Overworld · The Overworld · Cutz / The Eyes of the Overworld · The Manse of Iucounu · the mispronunciation_

**must_be_co_located** · secondary · review · Boumergarth · S57

`de-04.json#/routes/0/stops/0` → `de-04.json#/routes/2/stops/0`

Both route references resolve to Boumergarth at gazetteer resolution. Keep the visits independent.

_Rhialto the Marvellous · Conclave of the 21st Aeon · stop 1 / Rhialto the Marvellous · Expedition of the Flamberge · stop 1_

## Witnesses

* S0 · primary · [Fonda Lee, Jade City principal characters, No Peak, p. 1](https://www.fondalee.com/wp-content/uploads/2019/07/List-of-Principal-Characters-in-Jade-City.pdf#page=1)
* S1 · primary · [Fonda Lee, Jade War principal characters, No Peak, p. 1](https://www.fondalee.com/wp-content/uploads/2019/07/List-of-Principal-Characters-in-Jade-War.pdf#page=1)
* S2 · primary · [Fonda Lee, Jade Legacy principal characters, No Peak, p. 1](https://www.fondalee.com/wp-content/uploads/2022/05/List-of-Principal-Characters-in-Jade-Legacy.pdf#page=1)
* S3 · secondary · [green-bone-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/green-bone-timeline/geography.json)
* S4 · secondary · [green-bone-timeline · supporting index](https://en.wikipedia.org/wiki/Jade_City_(novel))
* S5 · secondary · [green-bone-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/green-bone-genealogy/geography.json)
* S6 · secondary · [green-bone-janloon · Jade City · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/green-bone-janloon/jan-01.json)
* S7 · secondary · [green-bone · Jade City · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/green-bone/gb-01.json)
* S8 · primary · [Gene Wolfe, The Knight 1, Macmillan excerpt](https://us.macmillan.com/books/9781250210401/theknight/)
* S9 · secondary · [wizard-knight-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/wizard-knight-timeline/geography.json)
* S10 · secondary · [wizard-knight-timeline · supporting index](https://en.wikipedia.org/wiki/The_Wizard_Knight)
* S11 · secondary · [wizard-knight-worlds · The Knight · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/wizard-knight-worlds/books/wk-01.json)
* S12 · secondary · [wizard-knight-mythgarthr · The Knight · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/wizard-knight-mythgarthr/books/wk-01.json)
* S13 · primary · [Gene Wolfe, The Sorcerer’s House, Tor, 2010, letter 1](https://us.macmillan.com/books/9781429991773/thesorcerershouse/)
* S14 · secondary · [sorcerers-house-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/sorcerers-house-timeline/geography.json)
* S15 · secondary · [sorcerers-house-timeline · supporting index](https://en.wikipedia.org/wiki/The_Sorcerer%27s_House)
* S16 · secondary · [sorcerers-house · The Sorcerer's House · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/sorcerers-house/sh-01.json)
* S17 · primary · [Gormenghast, One, I–II, printed p. 1](https://cdn.penguin.co.uk/dam-assets/books/9780749394820/9780749394820-sample.pdf#page=8)
* S18 · secondary · [gormenghast-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/gormenghast-timeline/geography.json)
* S19 · secondary · [gormenghast-timeline · supporting index](https://en.wikipedia.org/wiki/Titus_Groan)
* S20 · secondary · [gormenghast · Titus Groan · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/gormenghast/gh-01.json)
* S21 · secondary · [gormenghast-outer · Titus Groan · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/gormenghast-outer/out-01.json)
* S22 · primary · [Senlin Ascends, opening train corridor and traveler instructions](https://universeinwords.blogspot.com/2015/05/spotlight-senlin-ascends-by-josiah.html)
* S23 · secondary · [babel-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/babel-timeline/geography.json)
* S24 · secondary · [babel-timeline · supporting index](https://en.wikipedia.org/wiki/Senlin_Ascends)
* S25 · secondary · [babel · Senlin Ascends · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/babel/babel-01.json)
* S26 · secondary · [babel · Arm of the Sphinx · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/babel/babel-02.json)
* S27 · primary · [Susanna Clarke, Piranesi, Bloomsbury, Part One. Licensed preview, opening through My Journals.](https://www.everand.com/book/471698878/Piranesi)
* S28 · secondary · [piranesi-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/piranesi-timeline/geography.json)
* S29 · secondary · [piranesi-timeline · supporting index](https://en.wikipedia.org/wiki/Piranesi_(novel))
* S30 · secondary · [piranesi · Piranesi · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/piranesi/piranesi.json)
* S31 · primary · [The Scar, ch. 1, sailing from Qé Banssa](https://www.everand.com/book/769299797/The-Scar)
* S32 · secondary · [bas-lag-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bas-lag-timeline/geography.json)
* S33 · secondary · [bas-lag-timeline · supporting index](https://en.wikipedia.org/wiki/Bas-Lag)
* S34 · secondary · [bas-lag-new-crobuzon · Perdido Street Station · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bas-lag-new-crobuzon/nc-01.json)
* S35 · secondary · [bas-lag · Perdido Street Station · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bas-lag/bl-01.json)
* S36 · primary · [John Crowley, Little, Big, anniversary sample, I.1, walk and first meeting](https://littlebig25.com/LB25bk1ch1.pdf)
* S37 · secondary · [little-big-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/little-big-timeline/geography.json)
* S38 · secondary · [little-big-timeline · supporting index](https://en.wikipedia.org/wiki/Little,_Big)
* S39 · secondary · [little-big-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/little-big-genealogy/geography.json)
* S40 · secondary · [little-big · Book One: Edgewood · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/little-big/book-01.json)
* S41 · primary · [John Dee, Private Diary, ed. J. O. Halliwell, Camden Society, 1842, p. 21](https://web.english.upenn.edu/~cavitch/pdf-library/Dee_Private_Diary.pdf#page=27)
* S42 · secondary · [aegypt-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/aegypt-timeline/geography.json)
* S43 · secondary · [aegypt-timeline · supporting index](https://en.wikipedia.org/wiki/%C3%86gypt)
* S44 · secondary · [aegypt · The Solitudes (Ægypt) · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/aegypt/aegypt-01.json)
* S45 · primary · [Between Two Fires, opening Normandy scene, unburied dead](https://us.macmillan.com/books/9781250439208/betweentwofires/)
* S46 · secondary · [Hachette synopsis, year of the encounter](https://www.hachette.co.uk/titles/christopher-buehlman/between-two-fires/9781399638364/)
* S47 · secondary · [between-two-fires-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/between-two-fires-timeline/geography.json)
* S48 · secondary · [between-two-fires-timeline · supporting index](https://en.wikipedia.org/wiki/Between_Two_Fires_(novel))
* S49 · secondary · [between-two-fires · Between Two Fires · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/between-two-fires/between-two-fires.json)
* S50 · primary · [Nightborn, Year 1, awakening and observation chamber](https://www.everand.com/book/770624513/Nightborn-Coldfire-Rising)
* S51 · secondary · [coldfire-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/coldfire-timeline/geography.json)
* S52 · secondary · [coldfire-timeline · supporting index](https://en.wikipedia.org/wiki/Coldfire_Trilogy)
* S53 · secondary · [coldfire · Black Sun Rising · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/coldfire/coldfire-01.json)
* S54 · primary · [Cugel, The Skybreak Spatterlight, ch. I, first paragraph](https://us.macmillan.com/books/9781466821965/cugeltheskybreakspatterlight/)
* S55 · secondary · [dying-earth-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dying-earth-timeline/geography.json)
* S56 · secondary · [dying-earth-timeline · supporting index](https://en.wikipedia.org/wiki/Dying_Earth_(series))
* S57 · secondary · [dying-earth · Rhialto the Marvellous · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dying-earth/de-04.json)

The source numbers start at zero. Selected witness checks. Primary labels apply to the named passage or official supplemental record. Earlier Mythograph collations supply many of the edition links. A sample may cover only one endpoint. Cross-scene inferences, derivative route joins and genealogical interpretations require review. No claim of full text coverage.
