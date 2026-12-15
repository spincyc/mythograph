# Canon oracles · Time delay, incarnations and loops

96 checks for 12 timelines, 6 genealogies and 24 maps. The map register scan resolved 7,460 stop references. Each rule includes a passing fixture and a failing mutation.

[Structured evidence](futures-oracles.json) · Full spoilers

## Reading the tests

Compare elapsed, experienced and reported time on separate axes. Two Rachel records can close a directed cycle even after grouping the person. Preserve the typed arcs so the return remains discoverable. In Winden check both households before drawing the reciprocal bootstrap.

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

with open('research/verification/futures-oracles.json', encoding='utf-8') as handle:
    table = json.load(handle)
for row in table['oracles']:
    assert result(table, row, row['control']) == 'pass', row['id']
    bad = row['counterexample']
    assert result(table, row, bad['observed']) == bad['expected'], row['id']
print(len(table['oracles']), 'pairs passed')
```

## Test register

### solar-cycle

**must_precede** · inferred · review · S0, S1

`sc-necropolis` → `sc-thecla-exile`

The necropolis incident precedes the sentence of exile. The gate as a portent belongs to the narrating Severian’s interpretation.

_Shadow · opening necropolis scene / Shadow · Thecla’s cell and Palaemon’s sentence_

**citation_role** · secondary · assert · S2, S0, S1

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Shadow · opening necropolis scene / Shadow · Thecla’s cell and Palaemon’s sentence_

**distinct_entities** · secondary · review · S3

`old_boatman` → `dorcas`

Preserve Old Boatman and Dorcas as distinct people when expanding the household.

_Shadow · Lake of Birds and Citadel · old Nessus / Shadow · Lake of Birds and Citadel · Ouen’s locket_

**forbidden_merges** · secondary · review · S3

`old_autarch` → `severian`

Keep the composite endpoints separately addressable. Alzabo mind-fusion

_Claw · House Absolute and Citadel · captivity / New Sun · Thrax and the succession, then Urth · the return from Yesod_

**forbidden_merges** · secondary · review · S3

`thecla` → `severian`

Keep the composite endpoints separately addressable. Alzabo meal of Thecla

_Shadow · the prisoner and Claw · Vodalus’s feast / New Sun · Thrax and the succession, then Urth · the return from Yesod_

**same_entity_forms** · secondary · review · S3

`severian_apu_punchau` → `severian`

Keep both scene identities for Apu-Punchau and Severian while linking their person records.

_Claw · Stone Town and Urth · the tomb / New Sun · Thrax and the succession, then Urth · the return from Yesod_

**same_entity_forms** · secondary · review · S3

`severian` → `severian_flood`

Keep both scene identities for Severian and The New Sun while linking their person records.

_New Sun · Thrax and the succession, then Urth · the return from Yesod / Urth · Valeria’s throne and the flood_

**forbidden_merges** · secondary · review · S3

`maytera_rose` → `maytera_marble`

Keep the composite endpoints separately addressable. Transplanted parts & memory

_Lake · Rose’s room and Caldé · the confession / Lake · Rose’s room, Exodus · Hammerstone’s recognition and Return · the eye_

**forbidden_merges** · secondary · review · S3

`scylla` → `chenille`

Keep the possession endpoints separately addressable. Mainframe riding

_Lake · Limna and Return · the grave of Cilinia / Lake · at Limna and Exodus · Tussah’s daughter_

**forbidden_merges** · secondary · review · S3

`kypris` → `chenille`

Keep the possession endpoints separately addressable. Mainframe riding

_Lake · Chenille after Orpine’s funeral / Lake · at Limna and Exodus · Tussah’s daughter_

**disputed_pair** · disputed · review · S3

`kypris` → `hyacinth`

Possible possession Keep the relationship qualified.

_Lake · Chenille after Orpine’s funeral / Nightside · Blood’s house and Exodus · release from vows_

**forbidden_merges** · secondary · review · S3

`mucor` → `chenille`

Keep the possession endpoints separately addressable. Enters Chenille

_Nightside · Blood’s villa and Lake · Crane’s explanation / Lake · at Limna and Exodus · Tussah’s daughter_

**forbidden_merges** · secondary · review · S3

`sinew` → `krait`

Keep the composite endpoints separately addressable. Influence through Jahlee’s feeding

_On Blue’s Waters · the voyage and Return · Jahlee’s confession / On Blue’s Waters · the pit and Return · Jahlee on Lizard_

**forbidden_merges** · secondary · review · S3

`patera_silk` → `silkhorn`

Keep the composite endpoints separately addressable. Silk’s body

_Nightside · ball court and Exodus · Tussah’s succession / On Blue’s Waters · Gaon, In Green’s Jungles · Blanko and Return · Remora’s garden_

**forbidden_merges** · secondary · review · S3

`moly` → `maytera_marble`

Keep the substitution endpoints separately addressable. Name claimed by Marble

_Long Sun · Hammerstone remembers Moly / Lake · Rose’s room, Exodus · Hammerstone’s recognition and Return · the eye_

**forbidden_merges** · secondary · review · S3

`scylla` → `oreb`

Keep the possession endpoints separately addressable. Carries a fragment

_Lake · Limna and Return · the grave of Cilinia / Return · meeting Great Scylla and finding the grave_

**must_be_co_located** · secondary · review · Matachin Tower · S4

`new-01.json#/routes/0/stops/2` → `new-01.json#/routes/4/stops/0`

Both route references resolve to Matachin Tower at gazetteer resolution. Keep the visits independent.

_The Shadow of the Torturer · Severian · stop 3 / The Shadow of the Torturer · Thecla · stop 1_

**must_be_co_located** · secondary · review · Viron Gate · S5

`books/long-02.json#/routes/0/stops/6` → `books/long-02.json#/routes/1/stops/5`

Both route references resolve to Viron Gate at gazetteer resolution. Keep the visits independent.

_Lake of the Long Sun · Patera Silk · stop 7 / Lake of the Long Sun · Oreb · stop 6_

**must_be_co_located** · secondary · review · New Viron · S6

`books/short-01.json#/routes/0/stops/1` → `books/short-01.json#/routes/2/stops/1`

Both route references resolve to New Viron at gazetteer resolution. Keep the visits independent.

_On Blue's Waters · Horn · stop 2 / On Blue's Waters · Nettle · stop 2_

### sun-eater

**min_gap** · inferred · review · S7, S8, S9

`hadrian-born-delos` → `pharaoh`

From 29 September 16117 to November 16219 at least 102 calendar years have passed. Do not attach that lower bound to waking age.

_Empire · ch. 1 and Highmatter biography / Howling · ch. 1_

**citation_role** · secondary · assert · S10, S7, S9

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Empire · ch. 1 and Highmatter biography / Howling · ch. 1_

**must_be_co_located** · secondary · review · Vorgossos · S11

`sun-02.json#/routes/0/stops/2` → `sun-02.json#/routes/1/stops/2`

Both route references resolve to Vorgossos at gazetteer resolution. Keep the visits independent.

_Howling Dark · Hadrian Marlowe · stop 3 / Howling Dark · Red Company · stop 3_

**must_be_co_located** · secondary · review · Borosevo Castle · S12

`books/emesh-01.json#/routes/0/stops/8` → `books/emesh-01.json#/routes/4/stops/0`

Both route references resolve to Borosevo Castle at gazetteer resolution. Keep the visits independent.

_Empire of Silence · Hadrian Marlowe · stop 9 / Empire of Silence · Ulakiel Field Visit · stop 1_

**must_be_co_located** · secondary · review · Seawall Landing · S13

`books/worlds-02.json#/routes/0/stops/0` → `books/worlds-02.json#/routes/1/stops/0`

Both route references resolve to Seawall Landing at gazetteer resolution. Keep the visits independent.

_Howling Dark · Hadrian Marlowe · stop 1 / Howling Dark · Vorgossos Landing Party · stop 1_

### broken-earth

**disputed_pair** · disputed · review · S14, S15, S16

`be-rifting-day` → `be-tirimo-tragedy`

Keep the rift and Tirimo loss on separate witness tracks. A shared day position alone cannot certify a simultaneous instant.

_The Fifth Season · Prologue, Yumenes / The Fifth Season · Chapter 1, Tirimo_

**citation_role** · secondary · assert · S17, S14, S15

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_The Fifth Season · Prologue, Yumenes / The Fifth Season · Chapter 1, Tirimo_

**distinct_entities** · secondary · review · S18

`syenite` → `alabaster`

Preserve Syenite and Alabaster as distinct people when expanding the household.

_The Fifth Season · the assignment and Meov / The Obelisk Gate · the last lessons in Castrima_

**same_entity_forms** · secondary · review · S18

`damaya` → `syenite`

Keep both scene identities for Damaya and Syenite while linking their person records.

_The Fifth Season · chapters 2 and 17 / The Fifth Season · the assignment and Meov_

**same_entity_forms** · secondary · review · S18

`syenite` → `essun`

Keep both scene identities for Syenite and Essun while linking their person records.

_The Fifth Season · the assignment and Meov / The Stone Sky · the coda_

**same_entity_forms** · secondary · review · S18

`houwha` → `hoa`

Keep both scene identities for Houwha and Hoa while linking their person records.

_The Stone Sky · Syl Anagist Zero / The Stone Sky · the ancient names revealed_

**same_entity_forms** · secondary · review · S18

`remwha` → `steel`

Keep both scene identities for Remwha and Steel while linking their person records.

_The Stone Sky · Syl Anagist Zero / The Stone Sky · the ancient names revealed_

**same_entity_forms** · secondary · review · S18

`gaewha` → `antimony`

Keep both scene identities for Gaewha and Antimony while linking their person records.

_The Stone Sky · Syl Anagist Zero / The Stone Sky · the ancient names revealed_

**must_be_co_located** · secondary · review · Castrima · S19

`be-01.json#/routes/0/stops/2` → `be-01.json#/routes/4/stops/4`

Both route references resolve to Castrima at gazetteer resolution. Keep the visits independent.

_The Fifth Season · Tirimo Refugees · stop 3 / The Fifth Season · Essun · stop 5_

### dune

**must_precede** · primary · assert · S20, S21

`gom-jabbar` → `atreides-arrakis`

Paul’s test on Caladan precedes the move to Arrakis. Irulan’s effort to place his story on Arrakis changes the opening emphasis.

_Dune · Book I, Caladan / Dune · Book I, transfer of Arrakis_

**citation_role** · secondary · assert · S22, S20, S21

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Dune · Book I, Caladan / Dune · Book I, transfer of Arrakis_

**distinct_entities** · secondary · review · S23

`baron_harkonnen` → `bg_mother_jessica`

Preserve Baron Vladimir Harkonnen and Tanidia Nerus as distinct people when expanding the household.

_Dune · the Emperor’s audience / Children of Dune · Leto’s account of the breeding records_

**same_entity_forms** · secondary · review · S23

`paul_atreides` → `paul_atreides#/forms/0`

Resolve Usul to Paul Atreides only in the specified occurrence. Stilgar bestows this private sietch name.

_Children of Dune · the desert encounter with Leto_

**forbidden_merges** · secondary · review · S23

`baron_harkonnen` → `alia_atreides`

Keep the possession endpoints separately addressable. The Baron's genetic ego-memory seized control of pre-born Alia during her Regency in Children of Dune.

_Dune · the Emperor’s audience / Children of Dune · the confrontation in the temple_

**forbidden_merges** · secondary · review · S23

`duncan_original` → `duncan_hayt`

Keep the clone endpoints separately addressable. Grown from Duncan's dead cells by the Bene Tleilax and gifted to Paul.

_Dune · the ecological testing station / Dune Messiah · the command to kill Paul_

**forbidden_merges** · secondary · review · S23

`duncan_hayt` → `duncan_millennia`

Keep the clone endpoints separately addressable. After Hayt, Leto commissions successive versions of the original Duncan.

_Dune Messiah · the command to kill Paul / God Emperor of Dune · the death of one Duncan and arrival of the next_

**forbidden_merges** · secondary · review · S23

`duncan_millennia` → `duncan_gammu`

Keep the composite endpoints separately addressable. The ghola raised on Gammu gains memories from previous gholas.

_God Emperor of Dune · the death of one Duncan and arrival of the next / Heretics of Dune · Teg’s training and the encounter with Murbella_

**forbidden_merges** · secondary · review · S23

`miles_teg` → `miles_teg_ghola`

Keep the clone endpoints separately addressable. Regrown by the Bene Gesserit on Chapterhouse and awakened by Sheeana.

_Heretics of Dune · the T-probe and the battle for Rakis / Chapterhouse: Dune · Sheeana’s intervention and the campaign at Junction_

**disputed_pair** · disputed · review · S23

`bg_mother_jessica` → `mohiam`

The later prequels identify Nerus with Mohiam. The six original novels do not establish that alias. Keep the relationship qualified.

_Children of Dune · Leto’s account of the breeding records / Dune · Paul’s test on Caladan_

**must_be_co_located** · secondary · review · Arrakeen · S24

`books/dune-01.json#/routes/0/stops/0` → `books/dune-01.json#/routes/1/stops/0`

Both route references resolve to Arrakeen at gazetteer resolution. Keep the visits independent.

_Dune · Paul Atreides · stop 1 / Dune · Flight into the Desert · stop 1_

**must_be_co_located** · secondary · review · Arrakis (Rakis) · S25

`books/imperium-01.json#/routes/0/stops/1` → `books/imperium-01.json#/routes/1/stops/1`

Both route references resolve to Arrakis (Rakis) at gazetteer resolution. Keep the visits independent.

_Dune · House Atreides Migration · stop 2 / Dune · Imperial Court Expedition · stop 2_

### foundation

**must_precede** · inferred · review · S26, S27

`seldon-trial` → `seldon-death`

Seldon appears at trial before his recorded death. The Encyclopedia’s dual year labels cannot justify a fixed offset across his life.

_Foundation · Part I, The Psychohistorians / Forward the Foundation · Epilogue and the Encyclopedia entry opening Foundation_

**citation_role** · secondary · assert · S28, S26, S27

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Foundation · Part I, The Psychohistorians / Forward the Foundation · Epilogue and the Encyclopedia entry opening Foundation_

**must_be_co_located** · secondary · review · Trantor · S29

`books/01-prelude-to-foundation.json#/routes/0/stops/1` → `books/01-prelude-to-foundation.json#/routes/1/stops/0`

Both route references resolve to Trantor at gazetteer resolution. Keep the visits independent.

_Prelude to Foundation · Hari Seldon · stop 2 / Prelude to Foundation · Dors Venabili · stop 1_

**must_be_co_located** · secondary · review · Imperial Spaceport · S30, S31

`books/01-prelude-to-foundation.json#/routes/0/stops/0` → `books/02-forward-the-foundation.json#/routes/2/stops/4`

Both route references resolve to Imperial Spaceport at gazetteer resolution. Keep the visits independent.

_Prelude to Foundation · Hari Seldon · stop 1 / Forward the Foundation · Raych Seldon · stop 5_

### hyperion

**must_precede** · inferred · review · S32, S33

`rachel-merlin-sickness` → `severn-dreams`

Rachel’s original visit to the Sphinx predates Severn’s reports of her regression. Sol’s recollection and the child’s apparent age use different clocks.

_Hyperion · The Scholar’s Tale / The Fall of Hyperion · Gladstone’s appointment of Severn_

**citation_role** · secondary · assert · S34, S32, S33

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Hyperion · The Scholar’s Tale / The Fall of Hyperion · Gladstone’s appointment of Severn_

**distinct_entities** · secondary · review · S35

`sol_weintraub` → `sarai_weintraub`

Preserve Sol Weintraub and Sarai Weintraub as distinct people when expanding the household.

_Hyperion · The Scholar’s Tale_

**same_entity_forms** · secondary · review · S35

`rachel_merlin` → `rachel_weintraub`

Keep both scene identities for Rachel Weintraub and Rachel / Moneta while linking their person records.

_Hyperion · The Scholar’s Tale / The Fall of Hyperion · the two Rachels_

**forbidden_merges** · secondary · review · S35

`johnny_cybrid` → `joseph_severn`

Keep the composite endpoints separately addressable. Two distinct cybrids draw on versions of a reconstructed persona.

_Hyperion · The Detective’s Tale / The Fall of Hyperion · the dreams reported to Gladstone_

**forbidden_merges** · secondary · review · S35

`paul_dure` → `lenar_hoyt`

Keep the composite endpoints separately addressable. The Bikura give Hoyt a second cruciform, the one that belonged to Duré.

_Hyperion · The Priest’s Tale and Duré’s journal / Hyperion · The Priest’s Tale_

**forbidden_merges** · secondary · review · S35

`lenar_hoyt` → `paul_dure`

Keep the composite endpoints separately addressable. After Hoyt dies near the Tombs, Duré returns in his body and becomes Pope Teilhard I.

_Hyperion · The Priest’s Tale / Hyperion · The Priest’s Tale and Duré’s journal_

**same_entity_forms** · secondary · review · S35

`lenar_hoyt` → `pope_julius_xiv`

Keep both scene identities for Father Lenar Hoyt and Pope Julius XIV while linking their person records.

_Hyperion · The Priest’s Tale / The Rise of Endymion · the conclave_

**forbidden_merges** · secondary · review · S35

`paul_dure` → `pope_julius_xiv`

Keep the composite endpoints separately addressable. The two cruciforms cause Duré and Hoyt to return in turn. The conspirators repeatedly kill Duré to restore Hoyt to the papacy.

_Hyperion · The Priest’s Tale and Duré’s journal / The Rise of Endymion · the conclave_

**known_cycles** · secondary · review · S35

`rachel_merlin` → `rachel_weintraub` → `rachel_merlin`

Preserve both Rachel’s continuity forward and Moneta’s return. Test the directed walk before grouping forms.

_Hyperion · The Scholar’s Tale / The Fall of Hyperion · the two Rachels_

**must_be_co_located** · secondary · review · Hyperion · S36

`books/web-01.json#/routes/0/stops/1` → `books/web-01.json#/routes/1/stops/2`

Both route references resolve to Hyperion at gazetteer resolution. Keep the visits independent.

_Hyperion · The Shrike Pilgrims · stop 2 / Hyperion · Yggdrasil Treeship Voyage · stop 3_

**must_be_co_located** · secondary · review · Valley of the Time Tombs · S37

`books/hyp-01.json#/routes/0/stops/7` → `books/hyp-01.json#/routes/2/stops/7`

Both route references resolve to Valley of the Time Tombs at gazetteer resolution. Keep the visits independent.

_Hyperion · The Shrike Pilgrims · stop 8 / Hyperion · The Consul · stop 8_

### three-body

**must_precede** · inferred · review · S38, S39

`4d-ring-gravity-broadcast` → `galactic-humans-founded`

The transmission by Gravity precedes the crew’s Galaxy Era. Preserve Earth’s independent reception history.

_Death's End · Part II, The Final Ten Minutes, Gravity and Blue Space / Death's End · Table of Eras_

**citation_role** · secondary · assert · S40, S38, S39

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Death's End · Part II, The Final Ten Minutes, Gravity and Blue Space / Death's End · Table of Eras_

**must_be_co_located** · secondary · review · Beijing · S41

`tb-01.json#/routes/0/stops/0` → `tb-01.json#/routes/2/stops/0`

Both route references resolve to Beijing at gazetteer resolution. Keep the visits independent.

_The Three-Body Problem · Red Coast Base Personnel · stop 1 / The Three-Body Problem · Operation Guzheng Strike Team · stop 1_

**must_be_co_located** · secondary · review · Sol · S42

`gal-01.json#/routes/0/stops/0` → `gal-01.json#/routes/1/stops/0`

Both route references resolve to Sol at gazetteer resolution. Keep the visits independent.

_The Three-Body Problem · Red Coast Signal · stop 1 / The Three-Body Problem · Ye Wenjie · stop 1_

### expanse

**min_gap** · primary · assert · S43, S44

`julie-scorpuli` → `julie-scorpuli`

The prologue reopens eight days after capture. Measure capture to the framing present, separate from the duration of Julie’s silence.

_Leviathan Wakes · Prologue, Julie_

**citation_role** · secondary · assert · S45, S43, S44

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Leviathan Wakes · Prologue, Julie_

**must_be_co_located** · secondary · review · Sol Ring Gate · S46, S47

`exp-02.json#/routes/19/stops/2` → `exp-03.json#/routes/0/stops/3`

Both route references resolve to Sol Ring Gate at gazetteer resolution. Keep the visits independent.

_Caliban's War · The Investigator (Proto-Miller) · stop 3 / Abaddon's Gate · Rocinante Crew · stop 4_

**must_be_co_located** · secondary · review · Sol System · S48

`rings-03.json#/routes/0/stops/0` → `rings-03.json#/routes/1/stops/0`

Both route references resolve to Sol System at gazetteer resolution. Keep the visits independent.

_Abaddon's Gate · Rocinante Crew · stop 1 / Abaddon's Gate · Behemoth Command · stop 1_

### firefall

**must_precede** · primary · assert · S49, S50, S51

`burns-caulfield-reroute` → `wake`

The course changes during suspended travel. Siri learns why after waking, so a later briefing supplies the earlier event.

_Blindsight · briefing, pp. 29–30 / Blindsight · awakening, pp. 12–14_

**citation_role** · secondary · assert · S52, S49, S51

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Blindsight · briefing, pp. 29–30 / Blindsight · awakening, pp. 12–14_

**must_be_co_located** · secondary · review · Earth · S53

`ff-01.json#/routes/0/stops/0` → `ff-01.json#/routes/1/stops/12`

Both route references resolve to Earth at gazetteer resolution. Keep the visits independent.

_Blindsight · Theseus Crew · stop 1 / Blindsight · Siri Keeton · stop 13_

### rifters

**must_precede** · primary · assert · S54, S55

`cascadia-tsunami-ascent` → `quarantined-continent`

Desjardins looks back from the continental frame to Clarke’s earlier ascent. The five-year recollection has year precision only.

_Maelstrom · Mermaid, pp. 14–15 / β-Max · ’lawbreaker, pp. 10–12_

**citation_role** · secondary · assert · S56, S54, S55

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Maelstrom · Mermaid, pp. 14–15 / β-Max · ’lawbreaker, pp. 10–12_

**must_be_co_located** · secondary · review · Beebe lounge · S57

`abyss-01.json#/routes/0/stops/0` → `abyss-01.json#/routes/1/stops/0`

Both route references resolve to Beebe lounge at gazetteer resolution. Keep the visits independent.

_Starfish · Beebe Station Crew · stop 1 / Starfish · Main Street dive · stop 1_

**must_be_co_located** · secondary · review · San Francisco · S58

`rif-01.json#/routes/1/stops/0` → `rif-01.json#/routes/3/stops/0`

Both route references resolve to San Francisco at gazetteer resolution. Keep the visits independent.

_Starfish · Ken Lubin · stop 1 / Starfish · Achilles Desjardins · stop 1_

### red-rising

**must_precede** · inferred · review · S59, S60, S61

`laurel` → `mercury-iron-rain`

The Laurel dispute precedes Darrow’s Mercury campaign. An older narrator leaves room for intervening time off page.

_Red Rising · Chapter 3 · The Laurel / Iron Gold · The Fall of Mercury_

**citation_role** · secondary · assert · S62, S59, S61

`/sources/0`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_Red Rising · Chapter 3 · The Laurel / Iron Gold · The Fall of Mercury_

**distinct_entities** · secondary · review · S63

`dale_lykos` → `deanna_lykos`

Preserve Dale O'Lykos and Deanna O'Lykos as distinct people when expanding the household.

_Red Rising · ch. 4, Darrow recalls the hanging / Golden Son · return to Lykos and Morning Star · family reunion_

**same_entity_forms** · secondary · review · S63

`darrow` → `darrow#/forms/1`

Resolve Darrow au Andromedus to Darrow of Lykos only in the specified occurrence. Mickey changes his body so he can enter the Institute as a Gold. The Sons supply the family history.

_Red Rising · chs. 9–14, Morning Star · Phobos and Iron Gold · the prison on Earth_

**forbidden_merges** · secondary · review · S63

`adrius_augustus` → `abomination`

Keep the clone endpoints separately addressable. Lilath followed instructions left by Adrius to create a clone.

_Red Rising · ch. 41, Golden Son · ch. 51 and Morning Star · execution on Luna / Dark Age · chs. 55–57, Virginia and the puzzles_

**disputed_parentage** · disputed · review · S63

`volsung_fa` → `sefi_quiet`

Fá claims Sefi as his daughter. Sefi’s recollection of hunting alongside her brother and father sits uneasily with Ragnar’s account. Keep the relationship qualified.

_Dark Age · ch. 76 and Light Bringer · chs. 47 and 76 / Morning Star · ch. 34 and Dark Age · ch. 76_

**must_be_co_located** · secondary · review · Agea · S64

`rr-01.json#/routes/0/stops/2` → `rr-01.json#/routes/1/stops/2`

Both route references resolve to Agea at gazetteer resolution. Keep the visits independent.

_Red Rising · Darrow of Lykos · stop 3 / Red Rising · Darrow's Carving & Insertion · stop 3_

**must_be_co_located** · secondary · review · Phobos · S65, S66

`books/mars-01.json#/routes/14/stops/1` → `books/mars-02.json#/routes/0/stops/3`

Both route references resolve to Phobos at gazetteer resolution. Keep the visits independent.

_Red Rising · Quicksilver · stop 2 / Golden Son · Darrow of Lykos · stop 4_

**must_be_co_located** · secondary · review · Caliban Orbital Approach · S67

`books/mercury-04.json#/routes/0/stops/0` → `books/mercury-04.json#/routes/1/stops/0`

Both route references resolve to Caliban Orbital Approach at gazetteer resolution. Keep the visits independent.

_Iron Gold · Darrow of Lykos · stop 1 / Iron Gold · Howler Vanguard · stop 1_

### dark

**disputed_pair** · disputed · review · S68, S69

`dk-o1971-crash` → `dk-o1971-rescue`

The crash and the averted crash occupy incompatible outcomes of the origin-world road scene. Never force them into a single journey.

_S3E7–8 · Tannhaus family argument / S3E8 · rainy road_

**citation_role** · secondary · assert · S70, S68, S69

`/sources/1`

Keep the index as supporting evidence. Check the cited edition for the passage before upgrading any assertion.

_S3E7–8 · Tannhaus family argument / S3E8 · rainy road_

**distinct_entities** · secondary · review · S71

`anatol` → `greta`

Preserve Anatol Veliev and Greta Doppler as distinct people when expanding the household.

_Netflix genealogy · Helge’s parents / Season 1 · Greta confides in Noah_

**same_entity_forms** · secondary · review · S71

`mikkel` → `michael`

Keep both scene identities for Mikkel Nielsen and Michael Kahnwald while linking their person records.

_S1E1–3 and S2E6 · the caves / S1E5 and S2E6 · letter and anniversary_

**same_entity_forms** · secondary · review · S71

`jonas` → `adam`

Keep both scene identities for Jonas Kahnwald and Adam (Old Jonas) while linking their person records.

_S1E10, S2E4 and S3E6–8 · identity revelations and branches / S2E4 and S3E8 · scarred traveler and Claudia_

**forbidden_merges** · secondary · review · S71

`martha` → `alt-martha`

Keep the world-split endpoints separately addressable. Mirror World

_S2E8 · the Kahnwald house / S3E1 and S3E6–8 · the sphere and the fork_

**same_entity_forms** · secondary · review · S71

`alt-martha` → `eva`

Keep both scene identities for Alt-Martha Nielsen and Eva (Old Alt-Martha) while linking their person records.

_S3E1 and S3E6–8 · the sphere and the fork / S3E6–8 · the floor diagram and the shooting_

**forbidden_merges** · secondary · review · S71

`claudia` → `alt-claudia`

Keep the world-split endpoints separately addressable. World B double

_S2E7 and S3E7–8 · Egon, her counterpart and Adam / S3E7 · the two Claudias_

**forbidden_merges** · secondary · review · S71

`hg-clockmaker` → `hg-tannhaus`

Keep the world-split endpoints separately addressable. Counterparts

_S1E10 and S3E7 · device and infant / S3E7–8 · bunker experiment and the bridge_

**known_cycles** · secondary · review · S71

`charlotte` → `elisabeth` → `charlotte`

Charlotte and Elisabeth are each the other’s mother. Preserve both bootstrap arcs and both household links.

_S2E8 and S3E7 · the bunker and stolen infant / S2E8 and S3E7 · bunker window and abduction_

**must_be_co_located** · secondary · review · Winden Caves · S72

`season-1.json#/routes/0/stops/2` → `season-1.json#/routes/1/stops/2`

Both route references resolve to Winden Caves at gazetteer resolution. Keep the visits independent.

_Season 1 (Nov 2019 · 1986 · 1953) · Jonas Kahnwald · stop 3 / Season 1 (Nov 2019 · 1986 · 1953) · Mikkel Nielsen · stop 3_

## Witnesses

* S0 · primary · [Gene Wolfe, Shadow & Claw, The Shadow of the Torturer, Macmillan excerpt](https://us.macmillan.com/books/9781250827043/shadowclaw/)
* S1 · secondary · [solar-cycle-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/solar-cycle-timeline/geography.json)
* S2 · secondary · [solar-cycle-timeline · supporting index](https://en.wikipedia.org/wiki/The_Book_of_the_New_Sun)
* S3 · secondary · [solar-cycle-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/solar-cycle-genealogy/geography.json)
* S4 · secondary · [urth · The Shadow of the Torturer · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/urth/new-01.json)
* S5 · secondary · [solar-whorl · Lake of the Long Sun · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/solar-whorl/books/long-02.json)
* S6 · secondary · [solar-blue-green · On Blue's Waters · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/solar-blue-green/books/short-01.json)
* S7 · primary · [Highmatter Books, Hadrian Marlowe, Willing Conscript, official lore profile](https://www.highmatterbooks.com/lore/series-a/a001-hadrian-marlowe)
* S8 · primary · [Christopher Ruocchio, Howling Dark, chapter 1, The Red Company, Astra excerpt](https://astrapublishinghouse.com/howling-dark-read-now/)
* S9 · secondary · [sun-eater-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/sun-eater-timeline/geography.json)
* S10 · secondary · [sun-eater-timeline · supporting index](https://en.wikipedia.org/wiki/Christopher_Ruocchio)
* S11 · secondary · [sun-eater · Howling Dark · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/sun-eater/sun-02.json)
* S12 · secondary · [sun-eater-emesh · Empire of Silence · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/sun-eater-emesh/books/emesh-01.json)
* S13 · secondary · [sun-eater-worlds · Howling Dark · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/sun-eater-worlds/books/worlds-02.json)
* S14 · secondary · [Orbit edition pointer. N. K. Jemisin, The Fifth Season, prologue.](https://www.hachettebookgroup.com/titles/n-k-jemisin/the-fifth-season/9780316229296/)
* S15 · secondary · [broken-earth-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/broken-earth-timeline/geography.json)
* S16 · secondary · [The Fifth Season · third-party opening text, check against Orbit](https://giskard.cc/book/the-fifth-season-n-k-jemisin)
* S17 · secondary · [broken-earth-timeline · supporting index](https://en.wikipedia.org/wiki/The_Broken_Earth)
* S18 · secondary · [broken-earth-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/broken-earth-genealogy/geography.json)
* S19 · secondary · [broken-earth · The Fifth Season · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/broken-earth/be-01.json)
* S20 · primary · [Frank Herbert, Dune, Book I, Everand excerpt](https://www.everand.com/book/768014327/Dune)
* S21 · secondary · [dune-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dune-timeline/geography.json)
* S22 · secondary · [dune-timeline · supporting index](https://en.wikipedia.org/wiki/Dune_(franchise))
* S23 · secondary · [dune-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dune-genealogy/geography.json)
* S24 · secondary · [dune-arrakis · Dune · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dune-arrakis/books/dune-01.json)
* S25 · secondary · [dune-imperium · Dune · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dune-imperium/books/imperium-01.json)
* S26 · primary · [Isaac Asimov, Foundation, ISBN 9780553803716, licensed excerpt via AbeBooks](https://www.abebooks.com/9780553803716/Foundation-Asimov-Isaac-0553803719/plp)
* S27 · secondary · [foundation-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/foundation-timeline/geography.json)
* S28 · secondary · [foundation-timeline · supporting index](https://en.wikipedia.org/wiki/Foundation_series)
* S29 · secondary · [foundation · Prelude to Foundation · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/foundation/books/01-prelude-to-foundation.json)
* S30 · secondary · [foundation-trantor · Prelude to Foundation · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/foundation-trantor/books/01-prelude-to-foundation.json)
* S31 · secondary · [foundation-trantor · Forward the Foundation · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/foundation-trantor/books/02-forward-the-foundation.json)
* S32 · primary · [Dan Simmons, The Fall of Hyperion, opening scenes, Everand excerpt](https://www.everand.com/book/769299578/The-Fall-of-Hyperion)
* S33 · secondary · [hyperion-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/hyperion-timeline/geography.json)
* S34 · secondary · [hyperion-timeline · supporting index](https://en.wikipedia.org/wiki/Hyperion_Cantos)
* S35 · secondary · [hyperion-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/hyperion-genealogy/geography.json)
* S36 · secondary · [hyperion-web · Hyperion · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/hyperion-web/books/web-01.json)
* S37 · secondary · [hyperion · Hyperion · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/hyperion/books/hyp-01.json)
* S38 · primary · [Cixin Liu, Death’s End, trans. Ken Liu, Tor 2016, Table of Eras, Macmillan preview](https://books.google.com/books?id=A_1oCAAAQBAJ&pg=PA7)
* S39 · secondary · [three-body-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/three-body-timeline/geography.json)
* S40 · secondary · [three-body-timeline · supporting index](https://en.wikipedia.org/wiki/Remembrance_of_Earth%27s_Past)
* S41 · secondary · [three-body-sol · The Three-Body Problem · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/three-body-sol/tb-01.json)
* S42 · secondary · [three-body-galaxy · The Three-Body Problem · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/three-body-galaxy/gal-01.json)
* S43 · primary · [James S. A. Corey, Leviathan Wakes, Prologue, excerpt via Worlds Without End](https://www.worldswithoutend.com/novel.asp?ID=2988)
* S44 · secondary · [expanse-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/expanse-timeline/geography.json)
* S45 · secondary · [expanse-timeline · supporting index](https://en.wikipedia.org/wiki/The_Expanse_(novel_series))
* S46 · secondary · [expanse · Caliban's War · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/expanse/exp-02.json)
* S47 · secondary · [expanse · Abaddon's Gate · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/expanse/exp-03.json)
* S48 · secondary · [expanse-rings · Abaddon's Gate · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/expanse-rings/rings-03.json)
* S49 · primary · [Peter Watts, Blindsight, Feedbooks PDF, p. 12, Nebraska Library Commission copy](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Blindsight.pdf#page=12)
* S50 · primary · [Peter Watts, Blindsight, Feedbooks PDF, p. 30, Nebraska Library Commission copy](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Blindsight.pdf#page=30)
* S51 · secondary · [firefall-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/firefall-timeline/geography.json)
* S52 · secondary · [firefall-timeline · supporting index](https://en.wikipedia.org/wiki/Blindsight_(Watts_novel))
* S53 · secondary · [firefall · Blindsight · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/firefall/ff-01.json)
* S54 · primary · [Peter Watts, βehemoth, Feedbooks PDF p. 11](https://govdocs.nebraska.gov/epubs/creativecommons/Watts-Behemoth.pdf#page=11)
* S55 · secondary · [rifters-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/rifters-timeline/geography.json)
* S56 · secondary · [rifters-timeline · supporting index](https://en.wikipedia.org/wiki/Starfish_(novel))
* S57 · secondary · [rifters-abyss · Starfish · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/rifters-abyss/abyss-01.json)
* S58 · secondary · [rifters · Starfish · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/rifters/rif-01.json)
* S59 · primary · [Pierce Brown, Red Rising 1, Everand excerpt](https://www.everand.com/book/769546524/Red-Rising)
* S60 · primary · [Pierce Brown, Iron Gold, opening and Part I, Everand excerpt](https://www.everand.com/book/769887304/Iron-Gold)
* S61 · secondary · [red-rising-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/red-rising-timeline/geography.json)
* S62 · secondary · [red-rising-timeline · supporting index](https://en.wikipedia.org/wiki/Red_Rising)
* S63 · secondary · [red-rising-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/red-rising-genealogy/geography.json)
* S64 · secondary · [red-rising · Red Rising · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/red-rising/rr-01.json)
* S65 · secondary · [red-rising-mars · Red Rising · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/red-rising-mars/books/mars-01.json)
* S66 · secondary · [red-rising-mars · Golden Son · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/red-rising-mars/books/mars-02.json)
* S67 · secondary · [red-rising-mercury · Iron Gold · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/red-rising-mercury/books/mercury-04.json)
* S68 · primary · [Dark, S3E7–8. Netflix series edition. Subscription may be required.](https://www.netflix.com/title/80100172)
* S69 · secondary · [dark-timeline · event register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dark-timeline/geography.json)
* S70 · secondary · [dark-timeline · supporting index](https://en.wikipedia.org/wiki/Dark_(TV_series))
* S71 · secondary · [dark-genealogy · node locators, unions, typed edges and forms](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dark-genealogy/geography.json)
* S72 · secondary · [dark-winden · Season 1 (Nov 2019 · 1986 · 1953) · itinerary register](https://github.com/spincyc/mythograph/blob/2b37264714503e9594810ba2f6384fc356373f25/data/dark-winden/season-1.json)

The source numbers start at zero. Selected witness checks. Primary labels apply to the named passage or official supplemental record. Earlier Mythograph collations supply many of the edition links. A sample may cover only one endpoint. Cross-scene inferences, derivative route joins and genealogical interpretations require review. No claim of full text coverage.
