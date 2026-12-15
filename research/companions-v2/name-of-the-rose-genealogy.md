# The Name of the Rose | Who inherits the keys?

Wave 18 A · [7ad61ff5997bfee467fdeedbc5b7487f6b2d0b2d](https://github.com/spincyc/mythograph/tree/7ad61ff5997bfee467fdeedbc5b7487f6b2d0b2d)

[Proposed sheet](name-of-the-rose-genealogy.json) · 29 nodes, 52 edges, five sessions, ten disclosure stages and seven presets. Spoilers through the confrontation.

## Compare two successions

Start at `oral`. [Nicholas in the crypt](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=218) puts Robert after Paul in the library. He reports that Paul became abbot, disappeared and was followed as abbot by Abo. Robert’s illness and Abo’s election break the expectation that the librarian will rise to the abbacy. Nicholas remembers an unnamed assistant under Robert. Keep that vacancy distinct from the earlier disputed senior appointment.

Next open `hands-only`. [William’s catalogue exercise](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=229) tests whether continuity of handwriting can mask a change in office. Paul allegedly could not write. An assistant might have continued the same entries after promotion. The example years are variables in the argument. Leave the intervening officer unnamed here.

In `branches`, show two parallel readings. Append the common Robert → Malachi link to both, marked as William’s inference. Retain Paul → Robert in Nicholas’s panel. In [the confrontation](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=241), William proposes Paul → Jorge → Robert. Draw Jorge’s subsequent influence on appointments separately. A rumor of influence grants no new tenure.

## What survives a change of office?

At [VI Lauds](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=216), Abo gives Nicholas the cellarer’s duties and Benno responsibility for opening the scriptorium. The `chores` preset retains one senior vacancy. Even William’s address to Benno in VI Sext cannot fill it. Preserve the narrator’s uncertain hour. [V Vespers](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=206) has no dedicated live event, so use its section locator.

The `poverty` preset distinguishes the [minister general and the papal response](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=6) from a conference between Michael, William and Ubertino. [Ubertino’s arrangement at Gemblach](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=27) cannot prove residence. Adso remains a Benedictine novice while serving his Franciscan master.

In `custody`, suppress the contested murder admission. The [mountain association](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=139), reported letters and [composition of the hearing](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=192) survive. Do not admit the unnamed woman into Dolcino’s band by association. In `authority`, distinguish William’s former profession, Abo’s local commission and Gui’s tribunal. [Dismissal](https://thephilosopher.net/eco/wp-content/uploads/sites/100/2024/11/Name-Of-The-Rose-Umberto-Eco.pdf#page=234) closes only the local inquiry.

## Implementation and checks

Use fixed card positions and a keyed list of outgoing assertions. Filter by disclosure order, then by the preset’s exact edge and session IDs. On selection announce the office or relationship, reporting witness, scope and locator. Carry old appointments as history. Draw appointments solid, reported influence dashed, contested successions as labeled parallel lanes and sessions as undirected brackets. Preserve node identity across panels. Disable family closure. The current genealogy enums require an extension for office verbs and sessions. The sidecar is a proposal.

The edition is an English transcription with local PDF pages. The narrative reports do not authenticate historical appointments. Verify file joins, both succession paths and six negative cases from the repository root.

```sh
python3 -c 'import json; exec(json.load(open("research/companions-v2/name-of-the-rose-genealogy.json"))["selfCheck"])'
```
