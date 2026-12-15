# The Epic of Sundiata | Who announces the heir?

[Evidence and Python replay](sundiata.json)

Two mothers deliver on one day. One child arrives first, the other is announced first. In Johnson’s account of Fa-Digi Sisòkò’s performance, the court hears a succession story before anyone can settle what happened. Give the reader both queues.

## Reading limits

Secondary access only. Berkeley supplies a pedagogical plot summary. John William Johnson supplies an exegesis keyed to the published Fa-Digi Sisòkò performance. No transcript, sound recording, page-level Niane text or public-domain adaptation is claimed.

* [**B**](https://orias.berkeley.edu/sundiata-plot-summary) · UC Berkeley ORIAS · Sundiata Plot Summary, arranged around a monomyth. Teaching summary only. No performance rights inferred.
* [**C**](https://edblogs.columbia.edu/worldepics/project/epic-of-sundiata/) · John William Johnson, “An Exegesis of the Plot of The Epic of Son-Jara”, Columbia World Epics · references the 1992 Indiana University Press text of Fa-Digi Sisòkò. The same page separately lists Niane in the bibliography. Consulted commentary. Line references below belong to Johnson’s guide.
* [**N**](https://www.bloomsbury.com/us/sundiata-an-epic-of-old-mali-9781035905997/) · D. T. Niane, Sundiata, An Epic of Old Mali · G. D. Pickett translation, Apollo, ISBN 9781035905997. Publisher metadata only. No permission for text reproduction assumed.
* [**D**](https://orias.berkeley.edu/resources-teachers/monomyth-heros-journey-project/sundiata) · UC Berkeley ORIAS · Edan Dekel interview, Storyteller and Birth. Background on the jali’s role in keeping royal memory.

The catalogue may carry Sundiata, Sunjata, Soundjata and Son-Jara as search forms. A catalogue match does not authorize merging relatives across performances. Johnson’s bibliography distinguishes Niane’s 1960 reconstruction associated with Mamadou Kouyaté from the printed Sisòkò performance. The Berkeley school summary does not establish a line concordance to either. The tradition’s age tells us nothing about reuse rights in a recent performance, transcription or translation. For a future audio layer, record the performer, language, venue, recording date, editor, rights holder and agreed terms of use first.

## Read one witness at a time

In the Berkeley account a family leaves Niani. A game ends the first stay, a promise outlasts the second, and a change in the mother’s health leads to a new host. Keep the court called Ghana in this account as a story location. Assigning the modern country would bake an unsupported identification into the journey. Tabon appears twice because of the promise to Fran Kamara. Ka-ba marks a redistribution of rule, while Niani receives a later gathering. A list of seats under one ruler would obscure those distinct acts.

Johnson’s guide gives a different route and different kin names. Mark the transfer of sacred blessing independently of biological descent. The court’s memory has its own itinerary. The bard is forced into another ruler’s service. In this account liberation of the bard comes after the rival’s defeat. The Berkeley version brings the sister and the bard to camp beforehand. A shared timeline would force one ordering to erase the other.

The guide pauses for the performer’s reference to Radio Mali and change of addressee. Keep that event in the history of telling. It cannot date a medieval return.

### Anchor list

Key | Source and location | Evidence | Reading
---|---|---|---
rival | B · Call to Adventure | secondary | Sassouma fears her own son may lose succession to Sunjata.
leave | B · Helpers/Amulet and Crossing | secondary | Sogolon urges exile. Sunjata’s half-brother accompanies them across the river.
game | B · Tests ¶1 | secondary | A contest with the host ends the stay.
promise | B · Tests ¶2 | secondary | Sunjata promises to return for his friend.
caravan | B · Tests ¶3 | secondary | A merchant caravan accompanies the exiles. The king grants asylum.
host | B · Tests ¶¶3–4 | secondary | A second court receives the family. Sunjata becomes viceroy.
market | B · More Tests ¶1 | secondary | Kolonkan encounters merchants carrying news. Her mother recognizes the visitors as officials.
burial | B · More Tests ¶2 | secondary | After an argument over burial, Sogolon is buried at Mema.
again | B · More Tests ¶¶3–4 | secondary | The promise explains why Tabon is the first objective on the way home. Boure follows.
camp | B · Helpers | secondary | His sister and the bard arrive from Sosso.
cavern | B · Climax/Final Battle | secondary | The rival disappears in a cavern.
redistribute | B · Flight and Return | secondary | After Sosso, Sunjata restores kingdoms at Ka-ba and returns to rebuild.
assembly | B · Elixir | secondary | A year later the rulers gather.
blessing | C · 160–261 | secondary | The guide distinguishes a chain of blessing and the father of Sun-Jata.
first | C · 262–288 | secondary | Saman Berete is the first wife and mother of Dankaran Tuman.
second | C · 947–1043 | secondary | Sugulun becomes the second wife.
order | C · 1044–1159 | secondary | The first wife’s son is born first. The second wife’s son is announced first.
out | C · 1647–1777 | secondary | The family is expelled. Hosts turn Sun-Jata away.
taken | C · 1778–1909 | secondary | The bard is retained by Sumamuru and renamed.
mema | C · 1910–2036 | secondary | Exile leads to the Tunkaras.
address | C · 2226–2404 | secondary | The guide notes a reference to radio and a new addressee.
depart | C · 2405–2667 | secondary | After the mother’s burial, the boatman carries the returning party.
sister | C · 2668–2745 | secondary | His sister supplies knowledge about the border.
change | C · 2828–2887 | secondary | The defeated rival transforms into a sacred object.
bard | C · 2888–3083 | secondary | Sun-Jata rules and rescues the bard.

**Disputed reading.** Does the bard rejoin the hero at a single point in all accounts? Preserve the different positions before and after the rival’s fall. Keep the rival’s disappearance and transformation distinct as well.

## Three proposed plates

1. **Who offers shelter?** (itinerary). Use schematic host cards, mark each return separately and reset the selected stop when switching witnesses.
2. **Hear the birth order** (genealogy). Toggle birth and announcement in the C panel. Place blessing beside the family, using a distinct edge that never creates a parent.
3. **A voice in the telling** (timeline). Align two sequences by the rival’s defeat. Put the return of the bard on opposite sides. Keep the performance aside in a margin.

## Replay

From the repository root, run the embedded Python in a trusted checkout.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v7/sundiata.json"))["selfCheck"])'
```

The offline control checks the recorded evidence, joins and narrative constraints, then rejects 13 altered inputs. The digest checks for drift after the content tests. A digest failure alone cannot count as a rejected mutation.
