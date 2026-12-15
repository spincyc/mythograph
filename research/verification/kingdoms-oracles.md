# Canon oracles · Contested succession, campaigns and dynastic records

96 checks for 13 timelines, 7 genealogies and 18 maps. The map register scan resolved 16,827 stop references. Each rule includes a passing fixture and a failing mutation.

[Structured evidence](kingdoms-oracles.json) · Full spoilers

## Reading the tests

Keep legitimacy, descent and succession separate. A disputed biological edge can coexist with an uncontested public name. A siege joins two annals on the campaign clock even when one annalist writes after the relief. Apply the Milkwater pace check only to the scouts’ reported main body, with its baggage and dependents.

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

with open('research/verification/kingdoms-oracles.json', encoding='utf-8') as handle:
    table = json.load(handle)
for row in table['oracles']:
    assert result(table, row, row['control']) == 'pass', row['id']
    bad = row['counterexample']
    assert result(table, row, bad['observed']) == bad['expected'], row['id']
print(len(table['oracles']), 'pairs passed')
```

## Test register

### middle-earth

**must_precede** · inferred · review · S0, S1

`me-one-ring` → `me-riddles`

The Ring’s making predates Bilbo’s finding. The account in Fellowship I.2 is retrospective. Keep the 1951 Hobbit revision visible.

_The Silmarillion (Quenta Silmarillion) · Of the Rings of Power, Orodruin / The Hobbit · chapter 5, revised 1951 text_

**citation_role** · secondary · assert · S2, S0, S1

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Silmarillion (Quenta Silmarillion) · Of the Rings of Power, Orodruin / The Hobbit · chapter 5, revised 1951 text_

**distinct_entities** · secondary · review · S3

`melian` → `thingol`

Preserve Melian and Thingol as distinct people when expanding the household.

_The Silmarillion · Of Thingol and Melian / The Silmarillion · Of Thingol and Melian and Of Beren and Lúthien_

**same_entity_forms** · secondary · review · S3

`feanor` → `feanor#/forms/0`

Resolve Curufinwë to Fëanor only in the specified occurrence. Finwë gave this name to his eldest son.

_The Peoples of Middle-earth · The Shibboleth of Fëanor_

**disputed_parentage** · disputed · review · S3

`finarfin` → `orodreth`

The 1977 Silmarillion makes Finarfin his father. The later Angrod genealogy makes Finarfin his grandfather. Keep the relationship qualified.

_The Silmarillion · Of the Flight of the Noldor / The Peoples of Middle-earth · The Shibboleth of Fëanor, note on Gil-galad’s parentage_

**disputed_parentage** · disputed · review · S3

`orodreth` → `gil-galad`

The Shibboleth of Fëanor records the alternative genealogy through Angrod. Keep the relationship qualified.

_The Peoples of Middle-earth · The Shibboleth of Fëanor, note on Gil-galad’s parentage / The Peoples of Middle-earth · The Shibboleth of Fëanor, Gil-galad’s parentage_

**disputed_parentage** · disputed · review · S3

`fingon` → `gil-galad`

Editorial choice in the 1977 Silmarillion, later regretted by Christopher Tolkien. Keep the relationship qualified.

_The Silmarillion · Of the Fifth Battle / The Peoples of Middle-earth · The Shibboleth of Fëanor, Gil-galad’s parentage_

**must_be_co_located** · secondary · review · Edoras · S4

`rings-01.json#/routes/8/stops/9` → `rings-01.json#/routes/28/stops/0`

Both route references resolve to Edoras at gazetteer resolution. Keep the visits independent.

_The Fellowship of the Ring · Gandalf · stop 10 / The Fellowship of the Ring · Shadowfax · stop 1_

**must_be_co_located** · secondary · review · Menegroth · S5

`silm-01.json#/routes/6/stops/4` → `silm-01.json#/routes/8/stops/9`

Both route references resolve to Menegroth at gazetteer resolution. Keep the visits independent.

_The Silmarillion (Quenta Silmarillion) · Finrod Felagund · stop 5 / The Silmarillion (Quenta Silmarillion) · Maedhros · stop 10_

### wheel-of-time

**must_precede** · inferred · review · S6, S7

`wot-strike` → `wot-mount`

Sealing precedes Dragonmount in Lews Therin’s history. The later Andoran reckoning supplies a lower bound on remoteness.

_The Eye of the World · prologue, Lews Therin and Ishamael / The Eye of the World · prologue, Dragonmount_

**citation_role** · secondary · assert · S8, S6, S7

`/sources/1`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Eye of the World · prologue, Lews Therin and Ishamael / The Eye of the World · prologue, Dragonmount_

**distinct_entities** · secondary · review · S9

`lews-therin` → `ilyena`

Preserve Lews Therin Telamon and Ilyena Therin Moerelle as distinct people when expanding the household.

_The Eye of the World · Dragonmount prologue_

**same_entity_forms** · secondary · review · S9

`lews-therin` → `lews-therin#/forms/1`

Resolve Kinslayer to Lews Therin Telamon only in the specified occurrence. After the taint drives him mad, he kills the very people he loves.

_The Eye of the World · Dragonmount prologue_

**forbidden_merges** · secondary · review · S9

`lews-therin` → `rand`

Keep the reincarnation endpoints separately addressable. Rand integrates Lews Therin's memories atop Dragonmount (Veins of Gold).

_The Eye of the World · Dragonmount prologue / Lord of Chaos · ch. 16, The Gathering Storm · Veins of Gold and A Memory of Light · epilogue_

**forbidden_merges** · secondary · review · S9

`rand` → `moridin`

Keep the possession endpoints separately addressable. Crossed streams of balefire link Rand and Moridin. Rand lives on in Moridin’s body.

_Lord of Chaos · ch. 16, The Gathering Storm · Veins of Gold and A Memory of Light · epilogue / The Dragon Reborn · ch. 56, then Knife of Dreams · ch. 3 and A Memory of Light · epilogue_

**forbidden_merges** · secondary · review · S9

`luc` → `slayer`

Keep the composite endpoints separately addressable. His soul shares one body with Isam’s.

_The Shadow Rising · Lord Luc in the Two Rivers / Winter’s Heart · ch. 22, the attempt at Far Madding_

**forbidden_merges** · secondary · review · S9

`isam` → `slayer`

Keep the composite endpoints separately addressable. His soul shares one body with Luc’s.

_The Eye of the World · ch. 47 and The Great Hunt · the Dark Prophecy / Winter’s Heart · ch. 22, the attempt at Far Madding_

**must_be_co_located** · secondary · review · Caemlyn · S10

`books/wot-01.json#/routes/0/stops/7` → `books/wot-01.json#/routes/1/stops/7`

Both route references resolve to Caemlyn at gazetteer resolution. Keep the visits independent.

_The Eye of the World · Rand al'Thor · stop 8 / The Eye of the World · Mat Cauthon · stop 8_

### asoiaf

**must_precede** · inferred · review · S11, S12, S13

`asoiaf-tywin` → `asoiaf-kevan`

Tywin dies before Kevan. Follow Jaime’s part in the escape and Cersei’s discovery into the vacancy at court. The samples support the aftermath alone.

_A Storm of Swords · Tyrion XI / A Dance with Dragons · epilogue_

**citation_role** · secondary · assert · S14, S11, S13

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_A Storm of Swords · Tyrion XI / A Dance with Dragons · epilogue_

**max_daily_travel_km** · inferred · review · S15

`asoiaf-fist`

The main body following the Milkwater is estimated at four to five miles a day. A five-mile upper estimate becomes 8.04672 km only if the international mile is assumed. Apply the warning solely to this reported march.

_A Storm of Swords, Prologue, Kedge Whiteye’s report to Chett_

**distinct_entities** · secondary · review · S16

`aerys-ii` → `rhaella`

Preserve Aerys II Targaryen and Rhaella Targaryen as distinct people when expanding the household.

_A Storm of Swords · Jaime in the baths at Harrenhal / A Game of Thrones · Daenerys remembers Dragonstone_

**same_entity_forms** · secondary · review · S16

`daemon-i` → `daemon-i#/forms/0`

Resolve Daemon Waters to Daemon I Blackfyre only in the specified occurrence. Born outside marriage to Daena Targaryen.

_The World of Ice & Fire · First Blackfyre Rebellion_

**disputed_pair** · disputed · review · S16

`daemon-i` → `young-griff`

A descent from the Blackfyre line is a reader theory. Daemon I would be a distant ancestor. Keep the relationship qualified.

_The World of Ice & Fire · First Blackfyre Rebellion / A Dance with Dragons · Tyrion aboard the Shy Maid_

**disputed_pair** · disputed · review · S16

`aegon-infant` → `young-griff`

Varys says the prince survived. The identification remains disputed. Keep the relationship qualified.

_A Dance with Dragons · The story of the exchange / A Dance with Dragons · Tyrion aboard the Shy Maid_

**must_be_co_located** · secondary · review · King's Landing · S17

`book-01.json#/routes/0/stops/0` → `book-01.json#/routes/7/stops/3`

Both route references resolve to King's Landing at gazetteer resolution. Keep the visits independent.

_A Game of Thrones · Royal Procession · stop 1 / A Game of Thrones · Eddard Stark · stop 4_

### first-law

**must_precede** · primary · assert · S18, S19

`fl-river` → `fl-river`

Logen remembers selecting the camp during the pursuit. Put that decision before his fall. Do not add a meeting with his father.

_The Blade Itself · The pursuit by Shanka_

**citation_role** · secondary · assert · S20, S18, S19

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Blade Itself · The pursuit by Shanka_

**distinct_entities** · secondary · review · S21

`jezal` → `terez`

Preserve Jezal dan Luthar and Queen Terez as distinct people when expanding the household.

_Last Argument of Kings · Behind the Throne / Last Argument of Kings · The royal marriage_

**same_entity_forms** · secondary · review · S21

`ardee` → `ardee#/forms/1`

Resolve Ardee dan Glokta to Ardee West only in the specified occurrence. She marries Sand before the birth of Savine.

_A Little Hatred · Savine learns her parentage_

**disputed_parentage** · disputed · review · S21

`rogont` → `jappo`

Jappo publicly bears Rogont’s name. His biological paternity is disputed. Keep the relationship qualified.

_Best Served Cold · The poisoned crown / The Trouble with Peace · Rival visits to Sipani_

**forbidden_merges** · secondary · review · S21

`tolomei` → `quai`

Keep the substitution endpoints separately addressable. Tolomei kills the apprentice and takes his appearance.

_Last Argument of Kings · The return to the House / The Blade Itself · The Great Northern Library_

**must_be_co_located** · secondary · review · Adua · S22

`book-01.json#/routes/0/stops/3` → `book-01.json#/routes/1/stops/2`

Both route references resolve to Adua at gazetteer resolution. Keep the visits independent.

_The Blade Itself · Logen Ninefingers · stop 4 / The Blade Itself · Bayaz's Northern Party · stop 3_

**must_be_co_located** · secondary · review · Sipani · S23

`book-01.json#/routes/0/stops/6` → `book-01.json#/routes/1/stops/2`

Both route references resolve to Sipani at gazetteer resolution. Keep the visits independent.

_Best Served Cold · Monza Murcatto · stop 7 / Best Served Cold · Monza's Vengeance Crew · stop 3_

### elderlings

**must_precede** · inferred · review · S24, S25

`re-buckkeep-arrival` → `re-chade`

Fitz comes under the household’s care before Chade begins his instruction. The six-year estimate concerns the child at handover.

_Assassin's Apprentice · Moonseye and Buckkeep / Assassin's Apprentice · The secret staircase_

**citation_role** · secondary · assert · S26, S24, S25

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Assassin's Apprentice · Moonseye and Buckkeep / Assassin's Apprentice · The secret staircase_

**distinct_entities** · secondary · review · S27

`chivalry` → `patience`

Preserve Chivalry Farseer and Patience as distinct people when expanding the household.

_Assassin’s Apprentice · retreat to Withywoods / Assassin’s Apprentice · lessons for Fitz at Buckkeep_

**same_entity_forms** · secondary · review · S27

`chade` → `chade#/forms/0`

Resolve Lady Thyme to Chade Fallstar only in the specified occurrence. The assassin can move openly behind the veil and reputation of an elderly lady.

_Fool’s Quest · the parentage of Chade’s protégés_

**forbidden_merges** · secondary · review · S27

`verity` → `fitz`

Keep the possession endpoints separately addressable. Verity traded minds with Fitz so Kettricken could conceive an heir before Verity became stone.

_Assassin’s Quest · exchange of bodies and completion of the dragon / Fool’s Quest · recognition in Buckkeep’s Great Hall_

**forbidden_merges** · secondary · review · S27

`verity` → `verity-dragon`

Keep the composite endpoints separately addressable. Awoke the Elderling stone dragons to crush the Red Ships.

_Assassin’s Quest · exchange of bodies and completion of the dragon / Assassin’s Quest · chapter 38_

**forbidden_merges** · secondary · review · S27

`fitz` → `wolf-west`

Keep the composite endpoints separately addressable. Fitz carves a wolf as the parasites within him consume his body.

_Fool’s Quest · recognition in Buckkeep’s Great Hall / Assassin’s Fate · chapters 46 and 49_

**forbidden_merges** · secondary · review · S27

`fool` → `wolf-west`

Keep the composite endpoints separately addressable. Beloved entered the Wolf beside Fitz.

_Ship of Destiny · Amber carves Paragon’s face / Assassin’s Fate · chapters 46 and 49_

**forbidden_merges** · secondary · review · S27

`nighteyes` → `wolf-west`

Keep the composite endpoints separately addressable. Nighteyes's lingering spirit completed the triad.

_Assassin’s Fate · chapter 49 / Assassin’s Fate · chapters 46 and 49_

**forbidden_merges** · secondary · review · S27

`ephron-vestrit` → `vivacia`

Keep the composite endpoints separately addressable. Three-generation liveship awakening

_Ship of Magic · Vivacia quickens / Ship of Destiny · Wintrow reaches Vivacia_

**forbidden_merges** · secondary · review · S27

`kennit` → `paragon`

Keep the composite endpoints separately addressable. Ludluck liveship memory bond

_Ship of Destiny · Paragon recovers memories / Assassin’s Fate · the fate of the liveship at Clerres_

**forbidden_merges** · secondary · review · S27

`kettle` → `verity-dragon`

Keep the composite endpoints separately addressable. Shares her memories with the dragon

_Assassin’s Quest · chapter 38_

**forbidden_merges** · secondary · review · S27

`fitz` → `nighteyes`

Keep the composite endpoints separately addressable. The two can share thoughts and senses through the Wit while remaining individuals.

_Fool’s Quest · recognition in Buckkeep’s Great Hall / Assassin’s Fate · chapter 49_

**must_be_co_located** · secondary · review · Buckkeep · S28

`farseer-01.json#/routes/0/stops/3` → `farseer-01.json#/routes/1/stops/1`

Both route references resolve to Buckkeep at gazetteer resolution. Keep the visits independent.

_Assassin's Apprentice · FitzChivalry Farseer · stop 4 / Assassin's Apprentice · Burrich · stop 2_

### earthsea

**must_precede** · inferred · review · S29, S30

`es-irian` → `es-dragonfly`

Irian must pass the Doorkeeper before confronting the masters at the Knoll. The sample records the earlier arrangement with Ivory.

_Tales from Earthsea · Dragonfly · the Doorkeeper / Tales from Earthsea · Dragonfly · Roke Knoll_

**citation_role** · secondary · assert · S31, S29, S30

`/sources/1`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Tales from Earthsea · Dragonfly · the Doorkeeper / Tales from Earthsea · Dragonfly · Roke Knoll_

**must_be_co_located** · secondary · review · Roke · S32

`earthsea-01.json#/routes/0/stops/4` → `earthsea-01.json#/routes/2/stops/2`

Both route references resolve to Roke at gazetteer resolution. Keep the visits independent.

_A Wizard of Earthsea · Ged · stop 5 / A Wizard of Earthsea · Vetch · stop 3_

### banished

**must_precede** · inferred · review · S33, S34

`bn-evnis-oath` → `bn-fair`

Keep Evnis’s Darkwood commitment ahead of the handbinding. The prologue heading dates only that witness.

_Malice · Prologue · Darkwood / Malice · The handbinding_

**citation_role** · secondary · assert · S35, S33, S34

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Malice · Prologue · Darkwood / Malice · The handbinding_

**must_be_co_located** · secondary · review · Dun Carreg · S36

`malice.json#/routes/0/stops/0` → `malice.json#/routes/2/stops/0`

Both route references resolve to Dun Carreg at gazetteer resolution. Keep the visits independent.

_Malice · Corban · stop 1 / Malice · Cywen · stop 1_

### malazan

**must_precede** · inferred · review · S37, S38

`mal-raest` → `mal-capustan`

The Darujhistan fête precedes Capustan’s fall. The intervening Memories ch. 1 header is a relative anchor, insufficient for an exact siege date.

_Gardens of the Moon · the fête and the Azath / Memories of Ice · chapter 16, the fall of Capustan_

**citation_role** · secondary · assert · S39, S37, S38

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Gardens of the Moon · the fête and the Azath / Memories of Ice · chapter 16, the fall of Capustan_

**distinct_entities** · secondary · review · S40

`tomad-sengar` → `uruth-sengar`

Preserve Tomad Sengar and Uruth Sengar as distinct people when expanding the household.

_Midnight Tides · House Sengar / Midnight Tides · the bloodline tapestry_

**same_entity_forms** · secondary · review · S40

`krul` → `krul#/forms/1`

Resolve Keruli to K’rul only in the specified occurrence. In Memories of Ice he hires Gruntle as a caravan guard.

_Memories of Ice · chapter 20_

**disputed_parentage** · disputed · review · S40

`anomander-rake` → `phaed`

One reading of Phaed as Nimander’s sister places her among Rake’s children. Keep the relationship qualified.

_Fall of Light · the naming by Caladan Brood / The Bonehunters · chapter 21 and Reaper’s Gale · chapter 20_

**forbidden_merges** · secondary · review · S40

`tattersail` → `silverfox`

Keep the composite endpoints separately addressable. Kruppe identifies Tattersail as one of the three other souls in Silverfox.

_Gardens of the Moon · the conflagration / Memories of Ice · chapter 20_

**forbidden_merges** · secondary · review · S40

`nightchill` → `silverfox`

Keep the composite endpoints separately addressable. Kruppe identifies Nightchill as one of the three other souls in Silverfox.

_Memories of Ice · the Elder Gods and the curse of Kallor / Memories of Ice · chapter 20_

**forbidden_merges** · secondary · review · S40

`bellurdan` → `silverfox`

Keep the composite endpoints separately addressable. Kruppe identifies Bellurdan as one of the three other souls in Silverfox.

_Toll the Hounds · chapter 12 / Memories of Ice · chapter 20_

**forbidden_merges** · secondary · review · S40

`dancer` → `apsalar`

Keep the possession endpoints separately addressable. Cotillion uses the fisher girl’s body. She survives and chooses the name Apsalar.

_Deadhouse Gates · chapters 4–5, Apsalar’s memories / Gardens of the Moon · the road back to Darujhistan_

**disputed_parentage** · disputed · review · S40

`olar-ethil` → `envy`

Olar Ethil claims the triplets. A different account names Sheltatha Lore as mother of Envy and Spite. Keep the relationship qualified.

_Forge of Darkness · her conversation with Draconus / Forge of Darkness · the three sisters_

**disputed_parentage** · disputed · review · S40

`olar-ethil` → `spite`

Olar Ethil claims the triplets. A different account names Sheltatha Lore as mother of Envy and Spite. Keep the relationship qualified.

_Forge of Darkness · her conversation with Draconus / Forge of Darkness · Dracons Hold_

**disputed_parentage** · disputed · review · S40

`olar-ethil` → `malice`

Olar Ethil names the triplets as her children. Keep the relationship qualified.

_Forge of Darkness · her conversation with Draconus / Forge of Darkness · the kitchen oven_

**forbidden_merges** · secondary · review · S40

`bellurdan` → `dying-god`

Keep the composite endpoints separately addressable. A discarded fragment of Bellurdan develops into the Dying God.

_Toll the Hounds · chapter 12_

**forbidden_merges** · secondary · review · S40

`mother-dark` → `aranatha`

Keep the possession endpoints separately addressable. The goddess speaks through Aranatha.

_Toll the Hounds · epilogue_

**must_be_co_located** · secondary · review · Darujhistan · S41

`fallen-01.json#/routes/0/stops/7` → `fallen-01.json#/routes/1/stops/3`

Both route references resolve to Darujhistan at gazetteer resolution. Keep the visits independent.

_Gardens of the Moon · Ganoes Paran · stop 8 / Gardens of the Moon · Apsalar · stop 4_

**must_be_co_located** · secondary · review · Kharkanas · S42

`kharkanas-01.json#/routes/1/stops/4` → `kharkanas-01.json#/routes/16/stops/3`

Both route references resolve to Kharkanas at gazetteer resolution. Keep the visits independent.

_Forge of Darkness · Draconus · stop 5 / Forge of Darkness · Orfantal · stop 4_

**must_be_co_located** · secondary · review · Cracked Pot Trail · S43

`tale-04.json#/routes/0/stops/0` → `tale-04.json#/routes/1/stops/1`

Both route references resolve to Cracked Pot Trail at gazetteer resolution. Keep the visits independent.

_Crack’d Pot Trail · Avas Didion Flicker · stop 1 / Crack’d Pot Trail · Brash Phluster · stop 2_

### black-company

**must_overlap** · inferred · review · S44, S45, S46, S47, S48

`bc-lady-taglios` → `bc-siege`

Lady’s campaign and Murgen’s siege overlap on the campaign axis. Their records have independent writing dates.

_Dreams of Steel · The Taglian army / Bleak Seasons · The first siege sequence_

**citation_role** · secondary · assert · S49, S44, S48

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Dreams of Steel · The Taglian army / Bleak Seasons · The first siege sequence_

**must_be_co_located** · primary · assert · S44, S45, S46, S47

`Dejagore` → `Stormgard`

Keep the city’s alternate names attached to one besieged site.

_Bleak Seasons, §2_

**must_be_co_located** · secondary · review · Taglios · S50

`bc-05.json#/routes/0/stops/6` → `bc-05.json#/routes/1/stops/6`

Both route references resolve to Taglios at gazetteer resolution. Keep the visits independent.

_Shadow Games · The Black Company · stop 7 / Shadow Games · Croaker · stop 7_

### second-apocalypse

**must_precede** · inferred · review · S51, S52

`sa-sauglish-fall` → `sa-map-dream`

Sauglish falls before Achamian experiences the library dream. His access to the scene does not make him a contemporary of the fall.

_The Unholy Consult · What Has Come Before, the northern cities / The White-Luck Warrior · Chapter 1, the library dream_

**citation_role** · secondary · assert · S53, S51, S52

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Unholy Consult · What Has Come Before, the northern cities / The White-Luck Warrior · Chapter 1, the library dream_

**distinct_entities** · secondary · review · S54

`kellhus` → `esmenet`

Preserve Anasûrimbor Kellhus and Esmenet as distinct people when expanding the household.

_The Thousandfold Thought · Shimeh and the coronation / The White-Luck Warrior · The seizure of Momemn_

**same_entity_forms** · secondary · review · S54

`moenghus-elder` → `moenghus-elder#/forms/1`

Resolve Mallahet to Anasûrimbor Moënghus only in the specified occurrence. The Cishaurim priest in the south is the exile who summoned Kellhus.

_The Thousandfold Thought · Beneath Kyudea_

**disputed_parentage** · disputed · review · S54

`seswatha` → `nau-cayuti`

A suspected relationship between Seswatha and Suriala leaves the prince’s biological paternity uncertain. Keep the relationship qualified.

_The Unholy Consult · What Has Come Before / The Unholy Consult · The first Carapace_

**forbidden_merges** · secondary · review · S54

`nau-cayuti` → `no-god-first`

Keep the composite endpoints separately addressable. The Consult uses the captive prince to activate the No-God in 2143.

_The Unholy Consult · The first Carapace / The Unholy Consult · What Has Come Before_

**forbidden_merges** · secondary · review · S54

`kelmomas` → `no-god-second`

Keep the composite endpoints separately addressable. The Consult uses Kelmomas in the Sarcophagus in 4132.

_The Unholy Consult · The interrupted confrontation / The Unholy Consult · The Sarcophagus_

**disputed_pair** · disputed · review · S54

`ajokli` → `cnaiur`

The final scene has been read as a manifestation of Ajokli through Cnaiür. The reading is disputed. Keep the relationship qualified.

_The Unholy Consult · The Golden Room and the Whirlwind / The Thousandfold Thought · Kyudea_

**disputed_pair** · disputed · review · S54

`ajokli` → `kellhus`

Kellhus reveals a pact. The extent to which Ajokli controls him is disputed. Keep the relationship qualified.

_The Unholy Consult · The Golden Room and the Whirlwind / The Thousandfold Thought · Shimeh and the coronation_

**must_be_co_located** · secondary · review · Momemn · S55

`prince-01.json#/routes/0/stops/1` → `prince-01.json#/routes/1/stops/3`

Both route references resolve to Momemn at gazetteer resolution. Keep the visits independent.

_The Darkness That Comes Before · The First Holy War · stop 2 / The Darkness That Comes Before · The Northern Wayfarers · stop 4_

### covenant

**must_precede** · inferred · review · S56, S57, S58

`tc-dilation-1` → `tc-wounded-land`

The interseries interval precedes the encounter under the Sunbane. Earth and Land durations require separate clocks.

_The Wounded Land · Covenant’s isolation / The Wounded Land · Sunder and Hollian_

**citation_role** · secondary · assert · S59, S56, S58

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Wounded Land · Covenant’s isolation / The Wounded Land · Sunder and Hollian_

**must_be_distinct_realms** · primary · assert · S56, S57

`Earth` → `Land`

Model the paired elapsed-time reports on distinct realm clocks.

_Fatal Revenant, What Has Gone Before, pp. 4–5_

**must_be_co_located** · secondary · review · Revelstone · S60

`first-01.json#/routes/0/stops/0` → `first-01.json#/routes/1/stops/4`

Both route references resolve to Revelstone at gazetteer resolution. Keep the visits independent.

_Lord Foul's Bane · Quest for the Staff of Law · stop 1 / Lord Foul's Bane · Mithil Stonedown Escort · stop 5_

### elric

**must_precede** · inferred · review · S61, S62

`el-yyrkoon-coup` → `el-regent`

Yyrkoon’s betrayal comes before Elric leaves him as regent. The opening sample establishes court context only.

_Elric of Melniboné · Battle at sea / Elric of Melniboné · Yyrkoon spared_

**citation_role** · secondary · assert · S63, S61, S62

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Elric of Melniboné · Battle at sea / Elric of Melniboné · Yyrkoon spared_

**must_be_co_located** · secondary · review · Imrryr · S64

`elric-01.json#/routes/0/stops/0` → `elric-01.json#/routes/1/stops/0`

Both route references resolve to Imrryr at gazetteer resolution. Keep the visits independent.

_Elric of Melniboné · Melnibonéan Fleet · stop 1 / Elric of Melniboné · The Coup of Imrryr · stop 1_

### empire-of-salt

**disputed_pair** · disputed · review · S65, S66

`es-elias` → `es-tellius-exile`

Chapter order introduces Elias before Tellius. Tellius’s earlier military history is reported conditionally. Leave the interval to the tavern open.

_Darien · Elias’s family / Darien · The old swordsman’s past_

**citation_role** · secondary · assert · S67, S65, S66

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Darien · Elias’s family / Darien · The old swordsman’s past_

**must_be_co_located** · secondary · review · Darien · S68

`book-1-darien.json#/routes/0/stops/0` → `book-1-darien.json#/routes/1/stops/2`

Both route references resolve to Darien at gazetteer resolution. Keep the visits independent.

_Darien · Tellius · stop 1 / Darien · Elias & Vic · stop 3_

**must_be_co_located** · secondary · review · Council Chambers · S69

`book-1-darien.json#/routes/0/stops/4` → `book-1-darien.json#/routes/4/stops/5`

Both route references resolve to Council Chambers at gazetteer resolution. Keep the visits independent.

_Darien · Tellius · stop 5 / Darien · Arthur Quick · stop 6_

## Witnesses

* S0 · primary · [J.R.R. Tolkien, The Hobbit, ch. 5 and The Fellowship of the Ring, I.2. Estate catalogue of author readings.](https://www.tolkienestate.com/audio-visual/audio/)
* S1 · secondary · [middle-earth-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/middle-earth-timeline/geography.json)
* S2 · secondary · [middle-earth-timeline · supporting index](https://tolkiengateway.net/wiki/Timeline)
* S3 · secondary · [middle-earth-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/middle-earth-genealogy/geography.json)
* S4 · secondary · [middle-earth · The Fellowship of the Ring · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/middle-earth/rings-01.json)
* S5 · secondary · [middle-earth-beleriand · The Silmarillion (Quenta Silmarillion) · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/middle-earth-beleriand/silm-01.json)
* S6 · primary · [Lord of Chaos, ch. 1, Rand with the Andorans](https://us.macmillan.com/books/9780312854287/lordofchaos/)
* S7 · secondary · [wheel-of-time-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/wheel-of-time-timeline/geography.json)
* S8 · secondary · [wheel-of-time-timeline · supporting index](https://wot.fandom.com/wiki/Timeline)
* S9 · secondary · [wheel-of-time-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/wheel-of-time-genealogy/geography.json)
* S10 · secondary · [wheel-of-time · The Eye of the World · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/wheel-of-time/books/wot-01.json)
* S11 · primary · [George R. R. Martin, A Feast for Crows, PRH extract, ISBN 9780553582024](https://prhcomics.com/book/?isbn=9780553582024)
* S12 · primary · [George R. R. Martin, A Dance with Dragons, PRH extract, ISBN 9780553582017](https://prhcomics.com/book/?isbn=9780553582017)
* S13 · secondary · [asoiaf-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/asoiaf-timeline/geography.json)
* S14 · secondary · [asoiaf-timeline · supporting index](https://awoiaf.westeros.org/index.php/Timeline_of_major_events)
* S15 · primary · [George R. R. Martin, A Storm of Swords, PRH extract, ISBN 9780553381702](https://prhcomics.com/book/?isbn=9780553381702)
* S16 · secondary · [asoiaf-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/asoiaf-genealogy/geography.json)
* S17 · secondary · [asoiaf · A Game of Thrones · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/asoiaf/book-01.json)
* S18 · primary · [Joe Abercrombie, The Blade Itself, author’s excerpt, The End](https://joeabercrombie.com/books/the-blade-itself/)
* S19 · secondary · [first-law-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/first-law-timeline/geography.json)
* S20 · secondary · [first-law-timeline · supporting index](https://firstlaw.fandom.com/wiki/Timeline)
* S21 · secondary · [first-law-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/first-law-genealogy/geography.json)
* S22 · secondary · [first-law · The Blade Itself · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/first-law/book-01.json)
* S23 · secondary · [first-law-theaters · Best Served Cold · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/first-law-theaters/book-01.json)
* S24 · primary · [Robin Hobb, Assassin’s Apprentice, Del Rey sample, chapter 1, The Earliest History](https://prhcomics.com/book/?isbn=9780593722824)
* S25 · secondary · [elderlings-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/elderlings-timeline/geography.json)
* S26 · secondary · [elderlings-timeline · supporting index](https://robinhobbelderlings.fandom.com/wiki/Timeline)
* S27 · secondary · [elderlings-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/elderlings-genealogy/geography.json)
* S28 · secondary · [elderlings · Assassin's Apprentice · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/elderlings/farseer-01.json)
* S29 · primary · [Tales from Earthsea, Dragonfly, ch. 2, Birch hires Ivory](https://www.ursulakleguin.com/dragonfly)
* S30 · secondary · [earthsea-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/earthsea-timeline/geography.json)
* S31 · secondary · [earthsea-timeline · supporting index](https://earthsea.fandom.com/wiki/Timeline)
* S32 · secondary · [earthsea · A Wizard of Earthsea · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/earthsea/earthsea-01.json)
* S33 · primary · [John Gwynne, Malice, prologue, Evnis, text excerpt reproduced by Worlds Without End](https://www.worldswithoutend.com/novel.asp?ID=7924)
* S34 · secondary · [banished-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/banished-timeline/geography.json)
* S35 · secondary · [banished-timeline · supporting index](https://faithfulandthefallen.fandom.com/wiki/The_Faithful_and_the_Fallen)
* S36 · secondary · [banished · Malice · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/banished/malice.json)
* S37 · primary · [Steven Erikson, Memories of Ice, Tor / Macmillan extract, ISBN 9781429926638](https://us.macmillan.com/books/9781429926638/memoriesofice/)
* S38 · secondary · [malazan-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/malazan-timeline/geography.json)
* S39 · secondary · [malazan-timeline · supporting index](https://malazan.fandom.com/wiki/Timeline)
* S40 · secondary · [malazan-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/malazan-genealogy/geography.json)
* S41 · secondary · [malazan · Gardens of the Moon · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/malazan/fallen-01.json)
* S42 · secondary · [kharkanas · Forge of Darkness · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/kharkanas/kharkanas-01.json)
* S43 · secondary · [necromancers · Crack’d Pot Trail · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/necromancers/tale-04.json)
* S44 · primary · [Glen Cook, Dreams of Steel, chapter 1, Lady’s preamble](https://us.macmillan.com/books/9781466831124/dreamsofsteel/)
* S45 · primary · [Glen Cook, Bleak Seasons in The Return of the Black Company, opening sections 1–4](https://us.macmillan.com/books/9781429985475/thereturnoftheblackcompany/)
* S46 · secondary · [Black Gate, review of Dreams of Steel, recapping the Shadow Games ending](https://www.blackgate.com/2018/07/03/the-book-of-lady-dreams-of-steel-by-glen-cook/)
* S47 · secondary · [Black Gate, review of Bleak Seasons on chapters 1 and 13 and Smoke](https://www.blackgate.com/2018/07/17/a-ball-of-confusion-bleak-seasons-by-glen-cook/)
* S48 · secondary · [black-company-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/black-company-timeline/geography.json)
* S49 · secondary · [black-company-timeline · supporting index](https://blackcompany.fandom.com/wiki/Timeline)
* S50 · secondary · [black-company · Shadow Games · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/black-company/bc-05.json)
* S51 · primary · [R. Scott Bakker, The Unholy Consult, What Has Come Before, Achamian’s search and the Library of Sauglish](https://www.grimdarkmagazine.com/excerpt-the-unholy-consult-by-r-scott-bakker-what-has-come-before/)
* S52 · secondary · [second-apocalypse-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/second-apocalypse-timeline/geography.json)
* S53 · secondary · [second-apocalypse-timeline · supporting index](https://secondapocalypse.fandom.com/wiki/Timeline)
* S54 · secondary · [second-apocalypse-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/second-apocalypse-genealogy/geography.json)
* S55 · secondary · [second-apocalypse · The Darkness That Comes Before · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/second-apocalypse/prince-01.json)
* S56 · primary · [Stephen R. Donaldson, Fatal Revenant, What Has Gone Before, final manuscript PDF p. 4](https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf#page=4)
* S57 · primary · [Stephen R. Donaldson, Fatal Revenant, What Has Gone Before, final manuscript PDF p. 5](https://www.stephenrdonaldson.com/FatalRevenantWHGB20070909.pdf#page=5)
* S58 · secondary · [covenant-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/covenant-timeline/geography.json)
* S59 · secondary · [covenant-timeline · supporting index](https://en.wikipedia.org/wiki/The_Chronicles_of_Thomas_Covenant)
* S60 · secondary · [covenant · Lord Foul's Bane · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/covenant/first-01.json)
* S61 · primary · [Elric of Melniboné, Book One, opening court on the Ruby Throne](https://www.everand.com/book/555615071/Elric-of-Melnibone-The-Elric-Saga-Part-1)
* S62 · secondary · [elric-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/elric-timeline/geography.json)
* S63 · secondary · [elric-timeline · supporting index](https://en.wikipedia.org/wiki/Elric_of_Melnibon%C3%A9)
* S64 · secondary · [elric · Elric of Melniboné · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/elric/elric-01.json)
* S65 · primary · [C. F. Iggulden, Darien, tr. Benjamin Kuntzer, Bragelonne, ISBN 9791028111878, French EPUB sample, part 1, chapters 1 and 2](https://catalogue.immateriel.fr/resources/ad/80/e807ba258f59d69f9dda532139ca.epub)
* S66 · secondary · [empire-of-salt-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/empire-of-salt-timeline/geography.json)
* S67 · secondary · [empire-of-salt-timeline · supporting index](https://en.wikipedia.org/wiki/Conn_Iggulden)
* S68 · secondary · [empire-of-salt · Darien · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/empire-of-salt/book-1-darien.json)
* S69 · secondary · [empire-of-salt-darien · Darien · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/empire-of-salt-darien/book-1-darien.json)

The source numbers start at zero. Selected witness checks. Primary labels apply to the named passage or official supplemental record. Earlier Mythograph collations supply many of the edition links. A sample may cover only one endpoint. Cross-scene inferences, derivative route joins and genealogical interpretations require review. No claim of full text coverage.
