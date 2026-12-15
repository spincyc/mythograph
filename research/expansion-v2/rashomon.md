# Rashomon · Four accounts and a fifth voice

Spoilers throughout. [Structured evidence](rashomon.json)

The last forest account is given at the gate. The medium voices the husband in the courtyard. Track who speaks, who claims to have seen and which listener can hear each version.

Akira Kurosawa, Rashomon (1950). This index follows the English continuity document from the opening through its 407th numbered shot. Stage directions and testimony attest representations. Nothing in the graph establishes the innocence or guilt of a speaker. The incident includes sexual violence.

## The question the camera cannot settle

In [shots 55 and 307–311](https://thesuccessfulscreenwriter.com/wp-content/uploads/Rashomon-Continuity-Script.pdf#page=8), the same finder occupies two roles. The man who first lists what he found later admits to a vantage from which much more was visible. Only his second telling enters the four-account comparison. His first statement survives as evidence against treating the later one as a neutral camera.

| Claimant | Speaking situation | Who frees the husband | Attribution in that version | Continuity checks |
|---|---|---|---|---|
| Tajomaru | Courtyard | Tajomaru | Takes responsibility | 70, 186, 210 |
| Wife | Courtyard | Wife | Lapse in her account | 239–240, 251–252 |
| Husband | Medium in court | Tajomaru | Self | 271, 297, 303–305 |
| Woodcutter | Commoner at gate | Wife | Tajomaru | 307–311, 317, 369–372 |

Two pairs agree about release. A different pair agrees about responsibility. A majority score would create a synthetic fifth account. The wife’s [cut from movement to testimony](https://thesuccessfulscreenwriter.com/wp-content/uploads/Rashomon-Continuity-Script.pdf#page=27) is a particularly good test. Record what she remembers after waking. Leave the interval open.

## Two cuts that change the graph

Shots 303–304 pass an action from a figure in the forest to the medium in court. Preserve continuity of motion and discontinuity of body. Shot 305 reports an unidentified presence. By shot 389 the commoner can turn a missing valuable into an accusation. The graph must keep the accusation available even if the unidentified person is never linked to the woodcutter.

At the gate another piece of evidence arrives by sound. The cry in 379 prompts discovery behind the partition. The priest’s initial resistance in 398 precedes the transfer in 403. Admitting care as a new action changes the relationship between the two men without settling their older disagreement.

## A second shot count

[Redfern, table 1](https://nickredfern.wordpress.com/wp-content/uploads/2013/03/nick_redfern-film-style-and-narration-in-rashomon-post-print.pdf#page=8) counts 410 shots overall. The indexed document ends at 407. Preserve two independent counting systems. Redfern excludes court testimony in comparing the four forest sequences. The husband has the highest median shot length in that sample, despite the smallest shot count. Neither variable measures reliability.

## Plates and acceptance checks

### Who speaks for whom?

`testimony-graph` · Place four horizontal accounts in presentation order. At left draw separate source, speaker and hearer columns. Connect the vertices of each account in order. Dotted chords link rival claims.

Select one release, compare the other three accounts, then return to the same shot. Do not propagate agreement about release to the outcome.

* Husband and medium retain different entity IDs.
* Only the finder’s late version reaches the commoner directly in this four-row subset.
* Leave the wife’s attribution indeterminate.

### How do versions agree in part?

`matrix` · Four rows by four questions. Use releaser, attribution, context and wifePosition. In a separate right margin align median shot duration bars to a common zero.

Select a column to group matches and retain every omitted or uncertain answer as a labelled open cell. Hide the metric by default.

* The first and fourth versions can agree on responsibility while disagreeing on conduct.
* Removing the style bars changes no claim.

### When does an utterance cross a cut?

`performance-score` · Use the inclusive continuity shot axis, with lanes for gate, courtyard and recollection. Put sound observations above the matching shot. A slur represents continuity across a change of venue.

Highlight 303–304, 311 and 403. Keep shot widths uniform. Let readers select the cut before the originating testimony.

* The husband’s fall crosses into the court through the medium.
* The forest recollection at 311 has a distinct sound treatment.
* The return of music at 403 stays attached to the transfer of care.

## Limits

* The continuity script is a textual witness, consulted through a third-party copy. No timing or cut identity is assumed across releases. The opening title montage lies outside the numbering.
* Presentation units partition the numbered shots by dominant action. A place in a statement can index its referent. In particular the passage to the water remains untraced.
* The graph does not adjudicate the assault, translate attributed speech into consent, identify an unseen visitor or infer household kinship for the infant.

## Sources

* [0 · Rashomon · The Continuity Script, Kurosawa and Hashimoto, numbered shots 1–407](https://thesuccessfulscreenwriter.com/wp-content/uploads/Rashomon-Continuity-Script.pdf) · primary
* [1 · Criterion 138 · release, cast and credits, restoration metadata only](https://www.criterion.com/films/307-rashomon) · primary
* [2 · Nick Redfern · Film style and narration in Rashomon, pp. 6–8, fig. 1 and table 1](https://nickredfern.wordpress.com/wp-content/uploads/2013/03/nick_redfern-film-style-and-narration-in-rashomon-post-print.pdf) · secondary
