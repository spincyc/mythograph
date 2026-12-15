# Canon oracles · Travel, testimony and the Douay-Rheims witness

79 checks for 16 timelines, 3 genealogies and 16 maps plus the indexed Douay-Rheims Bible. The map register scan resolved 4,257 stop references. Each rule includes a passing fixture and a failing mutation.

[Structured evidence](journeys-oracles.json) · Full spoilers

## Reading the tests

Test one narrator’s sequence before aligning another. Matthew and Luke each give an ordered infancy account. A common endpoint does not determine every interval between their scenes. The two Antiochs distinguish identity of place from identity of spelling. The two Sauls in Acts 13 require the same care with personal names.

The test subject is a normalized observation. Resolve sources and scopes first. Missing operands, units, roles, relationship kinds or local clocks yield **untested**. A matching predicate produces **pass**. A failed assertion blocks that scope. A failed review test opens an editorial question. A negative fixture deliberately breaks the predicate, even on a review row.

1. Resolve timeline IDs in the sheet’s geography.json events. Use the story axis within its witness. The sample ranks taken from t test the current projection only. Never subtract them to recover durations. Repeated IDs select different subscenes through roles. For overlap supply closed intervals on the named common axis. A shared band asserts no finer simultaneity.
2. Resolve genealogy IDs in nodes and follow zero-based JSON Pointers in the sheet or after a node fragment. Project person keys for forms, node keys for incarnations, and typed arcs for cycles. Check disputed links before applying any user-selected interpretation. An open global status permits separate labeled readings.
3. Resolve each map operand relative to `data/<sheet>/`, then read its route stop. The selected pair comes from distinct route records at a frequently used place. The scan also tested every route stop from every book against settlements or estimates in the sheet’s place file. A shared gazetteer key certifies neither a meeting nor the position of a real-world coordinate.

For citation checks use the exact supporting URL and its declared role. Test the normalized hostname against the listed domains and their subdomains. Quarantine a primary label on a match. An unfamiliar host still requires edition and locator checks. A Wikisource transcription and a community plot index have separate roles. replacementRef points to an edition or authorial lead within replacementScope. Where the lead is cataloguing information or a partial sample, inspect the indicated chapter in a lawful copy before upgrading coverage. The failing labels are injected solely to exercise the classifier.

Bible verse tokens are exact keys from data/bible/dra.txt. Use the DRA code for each book, including MAR and JOH. Entity operands resolve in index.json. A numbered alias selects one occurrence. The Genesis compass fixture uses signed ordinal offsets from the tent. These are dimensionless and provide no mileage.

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

with open('research/verification/journeys-oracles.json', encoding='utf-8') as handle:
    table = json.load(handle)
for row in table['oracles']:
    assert result(table, row, row['control']) == 'pass', row['id']
    bad = row['counterexample']
    assert result(table, row, bad['observed']) == bad['expected'], row['id']
print(len(table['oracles']), 'pairs passed')
```

## Test register

### odyssey

**must_precede** · primary · assert · S0, S1

`od-polyphemus` → `od-day33-apologoi`

Odysseus experiences the Cyclops encounter before relating it at the Phaeacian court.

_Book IX / Books VIII, IX_

**citation_role** · secondary · assert · S2, S0, S1

`/sources/2`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Book IX / Books VIII, IX_

**distinct_entities** · secondary · review · S3

`cronus` → `rhea`

Preserve Cronus and Rhea as distinct people when expanding the household.

_Theogony 133–138, 453–491 / Theogony 453–491_

**same_entity_forms** · secondary · review · S3

`zeus` → `zeus#/forms/0`

Resolve Swan to Zeus only in the specified occurrence. In one account Zeus takes this form to approach Leda. Apollodorus also records an alternative mother for Helen.

_Odyssey I, V and XXIV · The councils_

**disputed_parentage** · disputed · review · S3

`zeus` → `arcesius`

Ovid’s Ulysses claims Jupiter as his great-grandfather. Homer’s single-son succession stops at Arcesius. Keep the relationship qualified.

_Odyssey I, V and XXIV · The councils / Odyssey XVI and Ovid, Metamorphoses XIII · Ulysses’s speech_

**disputed_parentage** · disputed · review · S3

`oebalus` → `icarius`

The Library gives Oebalus or Perieres as father of the brothers. Keep the relationship qualified.

_Library 1.9.5 and 3.10.3–4 / Odyssey I, IV and Library 3.10.4–6_

**disputed_parentage** · disputed · review · S3

`oebalus` → `tyndareus`

The Library gives Oebalus or Perieres as father of the brothers. Keep the relationship qualified.

_Library 1.9.5 and 3.10.3–4 / Odyssey XI, XXIV and Library 3.10.5–7_

**disputed_parentage** · disputed · review · S3

`leda` → `helen`

Leda or Nemesis Keep the relationship qualified.

_Odyssey XI and Library 3.10.6–7 / Odyssey IV, XV and Library 3.10.7_

**disputed_parentage** · disputed · review · S3

`circe` → `telegonus`

Mother in Apollodorus Keep the relationship qualified.

_Odyssey X–XII and Epitome 7.16 / Theogony 1011–1016, Telegony fragments and Epitome 7.36_

**must_be_co_located** · secondary · review · Palace of Odysseus · S4

`odyssey-00.json#/routes/0/stops/19` → `odyssey-00.json#/routes/1/stops/0`

Both route references resolve to Palace of Odysseus at gazetteer resolution. Keep the visits independent.

_The Odyssey — Full Poem (Books I–XXIV) · Odysseus · stop 20 / The Odyssey — Full Poem (Books I–XXIV) · Telemachus · stop 1_

### divine-comedy

**must_precede** · primary · assert · S5, S6, S7

`dc-antipodal-flip` → `dc-purg-dawn`

The turn at Earth’s centre comes before the new hemisphere’s dawn. Civil dates need their own reconciliation.

_Inferno XXXIV / Purgatorio I, II_

**citation_role** · secondary · assert · S8, S5, S7

`/sources/4`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Inferno XXXIV / Purgatorio I, II_

**must_be_co_located** · secondary · review · The Empyrean · Celestial Rose · S9

`divine-01.json#/routes/3/stops/0` → `divine-01.json#/routes/4/stops/0`

Both route references resolve to The Empyrean · Celestial Rose at gazetteer resolution. Keep the visits independent.

_Inferno · Beatrice · stop 1 / Inferno · Virgin Mary · stop 1_

### journey-to-the-west

**must_precede** · primary · assert · S10, S11

`court` → `jttw-apotheosis`

The Tang court inspects the credentials before the return to Vulture Peak and conferral of honors.

_Chapter 100_

**citation_role** · secondary · assert · S12, S10, S11

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Chapter 100_

**must_be_distinct_realms** · primary · assert · S13

`Heaven` → `earth`

Model the paired elapsed-time reports on distinct realm clocks.

_Journey to the West, ch. 4, monkeys at Flower-Fruit Mountain_

**must_be_co_located** · secondary · review · Heavenly Palace (Jade Emperor's Court) · S14

`jttw-01.json#/routes/0/stops/6` → `jttw-01.json#/routes/4/stops/0`

Both route references resolve to Heavenly Palace (Jade Emperor's Court) at gazetteer resolution. Keep the visits independent.

_Havoc in Heaven & Origins (Ch. 1–12) · Sun Wukong (Monkey King) · stop 7 / Havoc in Heaven & Origins (Ch. 1–12) · Jade Emperor · stop 1_

### moby-dick

**must_precede** · primary · assert · S15, S16, S17, S18

`md-chase-day1` → `md-chase-day2` → `md-chase-day3`

The first chase day precedes the second and the third follows. Keep chapter ordinals independent of any inferred calendar date.

_Chapter 133 / Chapter 134 / Chapter 135_

**citation_role** · secondary · assert · S19, S15, S18

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Chapter 133 / Chapter 134 / Chapter 135_

**must_be_co_located** · secondary · review · River Plate Ground · S20

`md-01.json#/routes/0/stops/5` → `md-01.json#/routes/1/stops/10`

Both route references resolve to River Plate Ground at gazetteer resolution. Keep the visits independent.

_Loomings & The Atlantic Crossing (Ch. 1–50) · Ishmael · stop 6 / Loomings & The Atlantic Crossing (Ch. 1–50) · Queequeg · stop 11_

### ulysses

**must_overlap** · inferred · review · S21, S22, S23, S24

`ul-ep1` → `ul-ep4`

The Gilbert hour table aligns Stephen’s and Bloom’s opening episodes in the eight o’clock band. A simultaneous gesture would need additional proof.

_Episode 1 / Episode 4_

**citation_role** · secondary · assert · S25, S21, S24

`/sources/1`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Episode 1 / Episode 4_

**must_be_co_located** · secondary · review · 7 Eccles Street · S26

`bloomsday-full.json#/routes/0/stops/0` → `bloomsday-full.json#/routes/1/stops/21`

Both route references resolve to 7 Eccles Street at gazetteer resolution. Keep the visits independent.

_Bloomsday — 16 June 1904 (Full Day) · Leopold Bloom · stop 1 / Bloomsday — 16 June 1904 (Full Day) · Stephen Dedalus · stop 22_

### mrs-dalloway

**must_precede** · primary · assert · S27, S28, S29, S30, S31, S32

`mdal-1000-flowers` → `mdal-1130-chimes`

The unnamed opening hour comes before the half-hour during Elizabeth’s entrance. Leave the proposed ten o’clock reading adjustable.

_Harcourt · p. 4 / Harcourt · pp. 73–74_

**citation_role** · secondary · assert · S33, S27, S32

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Harcourt · p. 4 / Harcourt · pp. 73–74_

**must_be_co_located** · secondary · review · Clarissa’s House (Dean’s Yard) · S34

`dalloway-00.json#/routes/0/stops/0` → `dalloway-00.json#/routes/3/stops/0`

Both route references resolve to Clarissa’s House (Dean’s Yard) at gazetteer resolution. Keep the visits independent.

_A Day in June — Full Day · Clarissa Dalloway · stop 1 / A Day in June — Full Day · Peter Walsh · stop 1_

### zafon

**must_precede** · primary · assert · S35, S36, S37

`zf-martin-voz` → `zf-1957-salgado`

Martín’s first newspaper story belongs to the earlier Barcelona. Preserve the jump from 1917 to the Christmas strand of 1957.

_The Angel's Game · Act I · First story / The Prisoner of Heaven · A Christmas Tale_

**citation_role** · secondary · assert · S38, S35, S37

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Angel's Game · Act I · First story / The Prisoner of Heaven · A Christmas Tale_

**distinct_entities** · secondary · review · S39

`juan-sempere` → `isabella-gispert`

Preserve Señor Sempere and Isabella Gispert as distinct people when expanding the household.

_Shadow · Opening visit and Labyrinth · Isabella’s notebook / Prisoner · The café and Labyrinth · Isabella’s notebook_

**same_entity_forms** · secondary · review · S39

`david-martin` → `david-martin#/forms/0`

Resolve Ignatius B. Samson to David Martín only in the specified occurrence. David writes his contracted crime series under this name.

_The Angel’s Game · Act I, chapter 7 and Labyrinth · The notebook_

**must_be_co_located** · secondary · review · Sempere & Sons · S40

`shadow-of-the-wind.json#/routes/0/stops/0` → `shadow-of-the-wind.json#/routes/1/stops/2`

Both route references resolve to Sempere & Sons at gazetteer resolution. Keep the visits independent.

_The Shadow of the Wind · Daniel Sempere · stop 1 / The Shadow of the Wind · Fermín Romero de Torres · stop 3_

### pirate-freedom

**must_precede** · primary · assert · S41, S42

`pf-nj-cuba` → `pf-monastery`

Chris’s move from New Jersey to Cuba precedes his work at the monastery. This local sequence needs no model for the later displacement.

_Ch. 1 · The Monastery / Ch. 1 · farm work_

**citation_role** · secondary · assert · S43, S41, S42

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Ch. 1 · The Monastery / Ch. 1 · farm work_

**must_be_co_located** · secondary · review · Hispaniola Buccaneer Coast · S44

`pirate-freedom.json#/routes/0/stops/8` → `pirate-freedom.json#/routes/1/stops/2`

Both route references resolve to Hispaniola Buccaneer Coast at gazetteer resolution. Keep the visits independent.

_Pirate Freedom · Chris · stop 9 / Pirate Freedom · Brother Ignacio · stop 3_

### blood-meridian

**must_precede** · primary · assert · S45, S46

`bm-leonids` → `bm-runaway`

The boy’s birth precedes his flight at fourteen. Testing the order requires no modern identification of the meteor shower.

_Ch. 1 · Birth Under the Leonids / Ch. 1 · Leaving Tennessee_

**citation_role** · secondary · assert · S47, S45, S46

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Ch. 1 · Birth Under the Leonids / Ch. 1 · Leaving Tennessee_

**must_be_co_located** · secondary · review · Chihuahua City · S48

`bm-01.json#/routes/0/stops/8` → `bm-01.json#/routes/1/stops/2`

Both route references resolve to Chihuahua City at gazetteer resolution. Keep the visits independent.

_Blood Meridian · The Kid (The Man) · stop 9 / Blood Meridian · Judge Holden · stop 3_

### border-trilogy

**must_precede** · inferred · review · S49, S50

`bt-wolf-trapped` → `bt-wolf-trapped`

The brothers’ early home memories precede Billy’s discovery of the trapped wolf. Keep the first mapped stop distinct from the first scene.

_The Crossing · I · Campfire trap_

**citation_role** · secondary · assert · S51, S49, S50

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Crossing · I · Campfire trap_

**must_be_co_located** · secondary · review · Ciudad Juárez · S52

`bt-03.json#/routes/0/stops/3` → `bt-03.json#/routes/1/stops/6`

Both route references resolve to Ciudad Juárez at gazetteer resolution. Keep the visits independent.

_Cities of the Plain · John Grady Cole · stop 4 / Cities of the Plain · Billy Parham · stop 7_

### suttree

**must_precede** · primary · assert · S53, S54

`sut-stillborn` → `sut-bridge-suicide`

The memory of the stillborn twin reaches back before the bridge scene. The order of recall reverses the order of experience.

_Suttree · pp. 13–14 in Sepich’s index / Suttree · pp. 7–29 in Sepich’s index_

**citation_role** · secondary · assert · S55, S53, S54

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Suttree · pp. 13–14 in Sepich’s index / Suttree · pp. 7–29 in Sepich’s index_

**must_be_co_located** · secondary · review · McAnally Flats · S56

`suttree-01.json#/routes/0/stops/4` → `suttree-01.json#/routes/1/stops/5`

Both route references resolve to McAnally Flats at gazetteer resolution. Keep the visits independent.

_Suttree · Cornelius Suttree · stop 5 / Suttree · Gene Harrogate (The City Mouse) · stop 6_

### outer-dark

**must_precede** · primary · assert · S57, S58

`od-visitor` → `od-birth`

The tinker’s cabin visit comes before the delivery. Preserve the difference between Rinthy’s later calendar report and the opening sequence.

_Outer Dark · pp. 6–9 in Sepich’s index / Outer Dark · pp. 10–15 in Sepich’s index_

**citation_role** · secondary · assert · S59, S57, S58

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Outer Dark · pp. 6–9 in Sepich’s index / Outer Dark · pp. 10–15 in Sepich’s index_

**must_be_co_located** · secondary · review · Mill-Town & County Seat · S60

`od-01.json#/routes/0/stops/6` → `od-01.json#/routes/1/stops/5`

Both route references resolve to Mill-Town & County Seat at gazetteer resolution. Keep the visits independent.

_Outer Dark · Culla Holme · stop 7 / Outer Dark · Rinthy Holme · stop 6_

### gravitys-rainbow

**must_precede** · primary · assert · S61, S62

`gr-banana-breakfast` → `gr-banana-breakfast`

Pirate’s evacuation dream precedes his waking in the London house. Do not geocode its full course as an actual street itinerary.

_I · Opening evacuation dream_

**citation_role** · secondary · assert · S63, S61, S62

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_I · Opening evacuation dream_

**must_be_co_located** · secondary · review · London · S64

`gr-01.json#/routes/0/stops/1` → `gr-01.json#/routes/1/stops/1`

Both route references resolve to London at gazetteer resolution. Keep the visits independent.

_Part I: Beyond the Zero · Tyrone Slothrop · stop 2 / Part I: Beyond the Zero · Pirate Prentice · stop 2_

### mason-dixon

**must_precede** · inferred · review · S65, S66, S67

`md-eleven-days` → `md-frame-opens`

The statutory calendar change precedes the LeSpark house gathering. Keep the missing days available separately as a narrated detour.

_I · Calendar recollections / I · Ch. 1 · LeSpark house_

**citation_role** · secondary · assert · S68, S65, S67

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_I · Calendar recollections / I · Ch. 1 · LeSpark house_

**must_be_co_located** · secondary · review · Philadelphia · S69

`md-01.json#/routes/3/stops/4` → `md-01.json#/routes/10/stops/3`

Both route references resolve to Philadelphia at gazetteer resolution. Keep the visits independent.

_Part I: Latitudes and Departures · Rev. Wicks Cherrycoke · stop 5 / Part I: Latitudes and Departures · Learned English Dog (Fang) · stop 4_

### vineland

**must_precede** · primary · assert · S70, S71

`vl-cucumber-jump` → `vl-cucumber-jump`

Zoyd wakes before making the televised jump. The benefit deadline supplies an upper window for the obligation alone.

_Ch. 1 · Zoyd’s Televised Jump_

**citation_role** · secondary · assert · S72, S70, S71

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Ch. 1 · Zoyd’s Televised Jump_

**distinct_entities** · secondary · review · S73

`webb-traverse` → `mayva-dash`

Preserve Webb Traverse and Mayva Dash as distinct people when expanding the household.

_Against the Day · The Colorado mines / Against the Day · The Traverse household in Colorado_

**same_entity_forms** · secondary · review · S73

`mayva-dash` → `mayva-dash#/forms/1`

Resolve Mayva Traverse to Mayva Dash only in the specified occurrence. The children’s mother appears under her married name.

_Against the Day · The Traverse household in Colorado_

**disputed_parentage** · disputed · review · S73

`brock-vond` → `prairie-wheeler`

Vond says he is Prairie’s father. Prairie rejects him. Zoyd is the father who raises her. Keep the relationship qualified.

_Vineland · Chapters 10 and 15 · Oregon and the clearing / Vineland · Chapters 7–10 and 15 · Following Frenesi_

**forbidden_merges** · secondary · review · S73

`takeshi` → `brock-vond`

Keep the substitution endpoints separately addressable. Takeshi uses Vond’s card. DL mistakes him for the man she expected in Tokyo.

_Vineland · Chapters 9 and 15 · Tokyo and the retreat / Vineland · Chapters 10 and 15 · Oregon and the clearing_

**must_be_co_located** · secondary · review · Los Angeles · S74

`vl-01.json#/routes/0/stops/6` → `vl-01.json#/routes/1/stops/5`

Both route references resolve to Los Angeles at gazetteer resolution. Keep the visits independent.

_Vineland · Zoyd Wheeler · stop 7 / Vineland · Prairie Wheeler · stop 6_

### inherent-vice

**must_precede** · primary · assert · S75, S76

`iv-shasta-visits` → `iv-shasta-visits`

Shasta’s prior separation from Doc predates her opening visit. Its duration cannot pin down the reconstructed Tuesday.

_Ch. 1 · Shasta Visits Doc_

**citation_role** · secondary · assert · S77, S75, S76

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Ch. 1 · Shasta Visits Doc_

**must_be_co_located** · secondary · review · Doc Sportello's Office (Gordita Beach) · S78

`iv-01.json#/routes/0/stops/1` → `iv-01.json#/routes/1/stops/1`

Both route references resolve to Doc Sportello's Office (Gordita Beach) at gazetteer resolution. Keep the visits independent.

_Inherent Vice · Larry "Doc" Sportello · stop 2 / Inherent Vice · Shasta Fay Hepworth · stop 2_

### bible

**must_precede** · primary · assert · S79, S80

`GEN 1:3` → `GEN 1:16`

Light precedes the two great luminaries in this account. Preserve both creative acts.

_GEN 1:3 / GEN 1:16_

**must_precede** · primary · assert · S81, S82, S83, S84, S85

`ACT 13:4` → `ACT 13:13` → `ACT 13:14` → `ACT 13:51` → `ACT 14:25`

Keep the first mission’s passage to Cyprus, arrival at Perge, visit to Pisidian Antioch, move to Iconium and return to the sending community in this order.

_ACT 13:4 / ACT 13:13 / ACT 13:14 / ACT 13:51 / ACT 14:25_

**must_precede** · primary · assert · S86, S87, S88, S89

`LUK 2:4` → `LUK 2:7` → `LUK 2:22` → `LUK 2:39`

The travel to Bethlehem precedes the birth and presentation. The return to Nazareth belongs to Luke’s sequence.

_LUK 2:4 / LUK 2:7 / LUK 2:22 / LUK 2:39_

**must_precede** · primary · assert · S90, S91, S92, S93

`MAT 2:13` → `MAT 2:14` → `MAT 2:19` → `MAT 2:23`

Retain the two angelic instructions bracketing the flight. Settlement at Nazareth follows the return from Egypt in Matthew.

_MAT 2:13 / MAT 2:14 / MAT 2:19 / MAT 2:23_

**must_precede** · primary · assert · S94, S95, S96, S97

`JOH 2:1` → `JOH 2:12` → `JOH 2:13` → `JOH 2:15`

Keep Cana and Capharnaum before the Jerusalem temple action in John’s witness alone.

_JOH 2:1 / JOH 2:12 / JOH 2:13 / JOH 2:15_

**must_precede** · primary · assert · S98, S99, S100, S101

`MAR 11:11` → `MAR 11:12` → `MAR 11:15` → `MAR 11:20`

Mark places the temple action between the two fig-tree scenes.

_MAR 11:11 / MAR 11:12 / MAR 11:15 / MAR 11:20_

**disputed_pair** · disputed · review · S97, S100

`JOH 2:15` → `MAR 11:15`

Leave event identity open across John’s early and Mark’s late temple actions. Do not deduplicate by shared motif.

_JOH 2:15 / MAR 11:15_

**disputed_pair** · disputed · review · S102, S103

`ACT 9:7` → `ACT 22:9`

Retain distinct reports of what the companions heard on the road. A shared encounter need not have a single hearing predicate.

_ACT 9:7 / ACT 22:9_

**disputed_pair** · disputed · review · S104, S105

`ACT 15:2` → `GAL 2:1`

A visit to Jerusalem with Barnabas is insufficient to identify Paul’s retrospective visit uniquely with the meeting in Acts 15.

_ACT 15:2 / GAL 2:1_

**compass_constraints** · primary · assert · S106, S107

`Bethel@Gen.12.8-Zec` → `Ai@Gen.12.8-Isa`

From the tent Bethel is west and Hai east. Use local eastings only and leave the modern site identification open.

_GEN 12:8_

**must_be_co_located** · primary · assert · S106, S108, S109

`GEN 12:8` → `GEN 13:3`

Abram returns to the earlier campsite between Bethel and Hai. Do not turn its city-level index alias into an exact tent coordinate.

_GEN 12:8 / GEN 13:3–4_

**forbidden_merges** · primary · assert · S110, S83, S85

`Antioch@Act.6.5-Gal` → `Antioch@Act.13.14-2Ti`

The sending community and Antioch in Pisidia have different roles on this journey. The return refers to the sending community.

_ACT 13:1, 13–14 / 14:25_

**distinct_entities** · primary · assert · S111, S112

`Paul@Act.7.58-2Pe` → `Saul@1Sa.9.2-Act`

Paul’s earlier name cannot merge the speaker with the ancient king he mentions.

_ACT 13:9, 21_

**same_entity_forms** · primary · assert · S111

`Paul@Act.7.58-2Pe` → `Paul@Act.7.58-2Pe#/aliases/0`

Resolve Saul to Paul in this verse.

_ACT 13:9_

**same_entity_forms** · primary · assert · S113

`Abraham@Gen.11.26-1Pe` → `Abraham@Gen.11.26-1Pe#/aliases/0`

Resolve Abram to Abraham in this verse.

_GEN 17:5_

**disputed_parentage** · disputed · review · S114, S115

`MAT 1:16` → `LUK 3:23`

Retain Jacob and Heli in the respective genealogies around Joseph. Neither harmonized biological assignment follows from the pair alone.

_MAT 1:16 / LUK 3:23_

**citation_role** · secondary · assert · S116, S111

`ACT 13:9`

A chapter summary cannot certify the name pairing. Use the indexed DRA line or the parallel DRBO verse.

_ACT 13:9_

## Witnesses

* S0 · primary · [Homer, Odyssey, tr. Samuel Butler, Project Gutenberg 1727, Book IX](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap09)
* S1 · secondary · [odyssey-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/odyssey-timeline/geography.json)
* S2 · secondary · [odyssey-timeline · supporting index](https://en.wikipedia.org/wiki/Odyssey)
* S3 · secondary · [odyssey-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/odyssey-genealogy/geography.json)
* S4 · secondary · [odyssey · The Odyssey — Full Poem (Books I–XXIV) · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/odyssey/odyssey-00.json)
* S5 · primary · [Dante, Commedia, H. W. Longfellow translation, Project Gutenberg, Inferno XXXIV](https://www.gutenberg.org/files/1001/1001-h/1001-h.htm#CantoI.XXXIV)
* S6 · primary · [Dante, Commedia, H. W. Longfellow translation, Project Gutenberg, Purgatorio II](https://www.gutenberg.org/files/1002/1002-h/1002-h.htm#CantoII.II)
* S7 · secondary · [divine-comedy-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/divine-comedy-timeline/geography.json)
* S8 · secondary · [divine-comedy-timeline · supporting index](https://en.wikipedia.org/wiki/Divine_Comedy)
* S9 · secondary · [divine-comedy · Inferno · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/divine-comedy/divine-01.json)
* S10 · primary · [西遊記, Chinese Wikisource text, chapter 100](https://zh.wikisource.org/wiki/%E8%A5%BF%E9%81%8A%E8%A8%98/%E7%AC%AC100%E5%9B%9E)
* S11 · secondary · [journey-to-the-west-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/journey-to-the-west-timeline/geography.json)
* S12 · secondary · [journey-to-the-west-timeline · supporting index](https://en.wikipedia.org/wiki/Journey_to_the_West)
* S13 · primary · [西遊記, Chinese Wikisource text, chapter 4](https://zh.wikisource.org/wiki/%E8%A5%BF%E9%81%8A%E8%A8%98/%E7%AC%AC004%E5%9B%9E)
* S14 · secondary · [journey-to-the-west · Havoc in Heaven & Origins (Ch. 1–12) · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/journey-to-the-west/jttw-01.json)
* S15 · primary · [Herman Melville, Moby-Dick, Project Gutenberg 2701, ch. 133, The Chase, First Day](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0133)
* S16 · primary · [Herman Melville, Moby-Dick, Project Gutenberg 2701, ch. 134, The Chase, Second Day](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0134)
* S17 · primary · [Herman Melville, Moby-Dick, Project Gutenberg 2701, ch. 135, The Chase, Third Day](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0135)
* S18 · secondary · [moby-dick-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/moby-dick-timeline/geography.json)
* S19 · secondary · [moby-dick-timeline · supporting index](https://en.wikipedia.org/wiki/Moby-Dick)
* S20 · secondary · [moby-dick · Loomings & The Atlantic Crossing (Ch. 1–50) · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/moby-dick/md-01.json)
* S21 · primary · [James Joyce, Ulysses, Project Gutenberg 4300, episode 1](https://www.gutenberg.org/files/4300/4300-h/4300-h.htm#chap01)
* S22 · primary · [James Joyce, Ulysses, Project Gutenberg 4300, episode 4](https://www.gutenberg.org/files/4300/4300-h/4300-h.htm#chap04)
* S23 · secondary · [Gilbert schema, hour table, derivative transcription, row order only](https://pajari.kapsi.fi/Luennot/pdf/gilbert__schema_for_ulysses.pdf#page=1)
* S24 · secondary · [ulysses-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/ulysses-timeline/geography.json)
* S25 · secondary · [ulysses-timeline · supporting index](https://en.wikipedia.org/wiki/Ulysses_(novel))
* S26 · secondary · [ulysses · Bloomsday — 16 June 1904 (Full Day) · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/ulysses/bloomsday-full.json)
* S27 · primary · [Virginia Woolf, Mrs. Dalloway, Harcourt, Project Gutenberg 71865, p. 4](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_4)
* S28 · primary · [Virginia Woolf, Mrs. Dalloway, Harcourt, Project Gutenberg 71865, p. 5](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_5)
* S29 · primary · [Virginia Woolf, Mrs. Dalloway, Harcourt, Project Gutenberg 71865, p. 71](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_71)
* S30 · primary · [Virginia Woolf, Mrs. Dalloway, Harcourt, Project Gutenberg 71865, p. 72](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_72)
* S31 · primary · [Virginia Woolf, Mrs. Dalloway, Harcourt, Project Gutenberg 71865, p. 73](https://www.gutenberg.org/cache/epub/71865/pg71865-images.html#Page_73)
* S32 · secondary · [mrs-dalloway-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/mrs-dalloway-timeline/geography.json)
* S33 · secondary · [mrs-dalloway-timeline · supporting index](https://en.wikipedia.org/wiki/Mrs_Dalloway)
* S34 · secondary · [mrs-dalloway · A Day in June — Full Day · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/mrs-dalloway/dalloway-00.json)
* S35 · primary · [Carlos Ruiz Zafón, The Angel’s Game, excerpt of opening paragraph](https://www.bookbrowse.com/reviews/index.cfm/book_number/2289/the-angels-game)
* S36 · primary · [Carlos Ruiz Zafón, The Prisoner of Heaven, English sample, epigraph and part 1](https://media.public.gr/Books-PDF/9781780222851-0944290.pdf)
* S37 · secondary · [zafon-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/zafon-timeline/geography.json)
* S38 · secondary · [zafon-timeline · supporting index](https://en.wikipedia.org/wiki/The_Cemetery_of_Forgotten_Books)
* S39 · secondary · [zafon-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/zafon-genealogy/geography.json)
* S40 · secondary · [zafon · The Shadow of the Wind · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/zafon/shadow-of-the-wind.json)
* S41 · primary · [Gene Wolfe, Pirate Freedom, Tor Books, publisher’s excerpt, ch. 1](https://us.macmillan.com/books/9780765318794/piratefreedom/)
* S42 · secondary · [pirate-freedom-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/pirate-freedom-timeline/geography.json)
* S43 · secondary · [pirate-freedom-timeline · supporting index](https://en.wikipedia.org/wiki/Pirate_Freedom)
* S44 · secondary · [pirate-freedom · Pirate Freedom · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/pirate-freedom/pirate-freedom.json)
* S45 · primary · [Cormac McCarthy, Blood Meridian, Vintage edition, ch. I, licensed preview after introduction](https://www.everand.com/book/769250292/Blood-Meridian-Or-the-Evening-Redness-in-the-West)
* S46 · secondary · [blood-meridian-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/blood-meridian-timeline/geography.json)
* S47 · secondary · [blood-meridian-timeline · supporting index](https://en.wikipedia.org/wiki/Blood_Meridian)
* S48 · secondary · [blood-meridian · Blood Meridian · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/blood-meridian/bm-01.json)
* S49 · primary · [Cormac McCarthy, The Crossing, Vintage, opening excerpt](https://prhcomics.com/book/?isbn=9780679760849)
* S50 · secondary · [border-trilogy-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/border-trilogy-timeline/geography.json)
* S51 · secondary · [border-trilogy-timeline · supporting index](https://en.wikipedia.org/wiki/The_Border_Trilogy)
* S52 · secondary · [border-trilogy · Cities of the Plain · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/border-trilogy/bt-03.json)
* S53 · primary · [Cormac McCarthy, Suttree, opening river sequence and visit from the uncle, licensed preview](https://www.everand.com/book/769512366/Suttree)
* S54 · secondary · [suttree-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/suttree-timeline/geography.json)
* S55 · secondary · [suttree-timeline · supporting index](https://en.wikipedia.org/wiki/Suttree)
* S56 · secondary · [suttree · Suttree · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/suttree/suttree-01.json)
* S57 · primary · [Cormac McCarthy, Outer Dark, opening cabin sequences, licensed preview](https://www.everand.com/book/769510658/Outer-Dark)
* S58 · secondary · [outer-dark-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/outer-dark-timeline/geography.json)
* S59 · secondary · [outer-dark-timeline · supporting index](https://en.wikipedia.org/wiki/Outer_Dark)
* S60 · secondary · [outer-dark · Outer Dark · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/outer-dark/od-01.json)
* S61 · primary · [Thomas Pynchon, Gravity’s Rainbow, Part I, Beyond the Zero. Penguin Random House excerpt, ISBN 9781101594650.](https://penguinrandomhouselibrary.com/book/?isbn=9781101594650)
* S62 · secondary · [gravitys-rainbow-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/gravitys-rainbow-timeline/geography.json)
* S63 · secondary · [gravitys-rainbow-timeline · supporting index](https://en.wikipedia.org/wiki/Gravity%27s_Rainbow)
* S64 · secondary · [gravitys-rainbow · Part I: Beyond the Zero · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/gravitys-rainbow/gr-01.json)
* S65 · primary · [Thomas Pynchon, Mason & Dixon, Part I ch. 1, opening, licensed preview](https://www.everand.com/book/769153173/Mason-Dixon)
* S66 · primary · [Calendar (New Style) Act 1750, 24 Geo. II c. 23 §1](https://www.legislation.gov.uk/apgb/Geo2/24/23/section/1.)
* S67 · secondary · [mason-dixon-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/mason-dixon-timeline/geography.json)
* S68 · secondary · [mason-dixon-timeline · supporting index](https://en.wikipedia.org/wiki/Mason_%26_Dixon)
* S69 · secondary · [mason-dixon · Part I: Latitudes and Departures · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/mason-dixon/md-01.json)
* S70 · primary · [Thomas Pynchon, Vineland, Penguin preview, ch. 1](https://www.everand.com/book/769196257/Vineland-The-inspiration-for-One-Battle-After-Another)
* S71 · secondary · [vineland-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/vineland-timeline/geography.json)
* S72 · secondary · [vineland-timeline · supporting index](https://en.wikipedia.org/wiki/Vineland)
* S73 · secondary · [vineland-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/vineland-genealogy/geography.json)
* S74 · secondary · [vineland · Vineland · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/vineland/vl-01.json)
* S75 · primary · [Thomas Pynchon, Inherent Vice, Penguin excerpt, first chapter](https://prhcomics.com/book/?isbn=9780143117568)
* S76 · secondary · [inherent-vice-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/inherent-vice-timeline/geography.json)
* S77 · secondary · [inherent-vice-timeline · supporting index](https://en.wikipedia.org/wiki/Inherent_Vice)
* S78 · secondary · [inherent-vice · Inherent Vice · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/inherent-vice/iv-01.json)
* S79 · primary · [Douay-Rheims · GEN 1:3](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L3)
* S80 · primary · [Douay-Rheims · GEN 1:16](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L16)
* S81 · primary · [Douay-Rheims · ACT 13:4](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32080)
* S82 · primary · [Douay-Rheims · ACT 13:13](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32089)
* S83 · primary · [Douay-Rheims · ACT 13:14](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32090)
* S84 · primary · [Douay-Rheims · ACT 13:51](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32127)
* S85 · primary · [Douay-Rheims · ACT 14:25](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32153)
* S86 · primary · [Douay-Rheims · LUK 2:4](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29691)
* S87 · primary · [Douay-Rheims · LUK 2:7](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29694)
* S88 · primary · [Douay-Rheims · LUK 2:22](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29709)
* S89 · primary · [Douay-Rheims · LUK 2:39](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29726)
* S90 · primary · [Douay-Rheims · MAT 2:13](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L27898)
* S91 · primary · [Douay-Rheims · MAT 2:14](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L27899)
* S92 · primary · [Douay-Rheims · MAT 2:19](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L27904)
* S93 · primary · [Douay-Rheims · MAT 2:23](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L27908)
* S94 · primary · [Douay-Rheims · JOH 2:1](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L30810)
* S95 · primary · [Douay-Rheims · JOH 2:12](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L30821)
* S96 · primary · [Douay-Rheims · JOH 2:13](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L30822)
* S97 · primary · [Douay-Rheims · JOH 2:15](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L30824)
* S98 · primary · [Douay-Rheims · MAR 11:11](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29365)
* S99 · primary · [Douay-Rheims · MAR 11:12](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29366)
* S100 · primary · [Douay-Rheims · MAR 11:15](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29369)
* S101 · primary · [Douay-Rheims · MAR 11:20](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29374)
* S102 · primary · [Douay-Rheims · ACT 9:7](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L31937)
* S103 · primary · [Douay-Rheims · ACT 22:9](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32425)
* S104 · primary · [Douay-Rheims · ACT 15:2](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32157)
* S105 · primary · [Douay-Rheims · GAL 2:1](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L33793)
* S106 · primary · [Douay-Rheims · GEN 12:8](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L307)
* S107 · primary · [DRBO · Genesis 12:8](https://www.drbo.org/chapter/01012.htm)
* S108 · primary · [Douay-Rheims · GEN 13:3](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L322)
* S109 · primary · [Douay-Rheims · GEN 13:4](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L323)
* S110 · primary · [Douay-Rheims · ACT 13:1](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32077)
* S111 · primary · [Douay-Rheims · ACT 13:9](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32085)
* S112 · primary · [Douay-Rheims · ACT 13:21](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L32097)
* S113 · primary · [Douay-Rheims · GEN 17:5](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L403)
* S114 · primary · [Douay-Rheims · MAT 1:16](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L27876)
* S115 · primary · [Douay-Rheims · LUK 3:23](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/bible/dra.txt#L29762)
* S116 · primary · [DRBO · Acts 13:9](https://www.drbo.org/chapter/51013.htm)

The source numbers start at zero. Selected witness checks. Primary labels apply to the named passage or official supplemental record. Earlier Mythograph collations supply many of the edition links. A sample may cover only one endpoint. Cross-scene inferences, derivative route joins and genealogical interpretations require review. No claim of full text coverage.
