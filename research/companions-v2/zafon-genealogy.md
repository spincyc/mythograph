# The Cemetery of Forgotten Books | The porter’s son and the two birth years

Wave 18 B · baseline [f210c380ec3b48985408e57bf4a8e2b55d6fe128](https://github.com/spincyc/mythograph/tree/f210c380ec3b48985408e57bf4a8e2b55d6fe128)

The [existing genealogy](../../data/zafon-genealogy/geography.json) already covers Sempere, Carax and part of Aldaya. The [extension](zafon-genealogy.json) retains 16 live people and proposes 11 additions in a separate layout, `zafon-households`. Preserve the existing Mataix and Valls panel. The new view has nine unions, 33 edges, eight disclosure stages and seven presets.

## Start at San Gabriel

Choose `fumero`. [Fernando’s school account](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=125) identifies Ramón and María Craponcia as Javier’s parents. Yvonne is his mother’s chosen name. Keep the [police identification](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=78) separate from the family’s social styling at the party. One-sided attention links Javier to Penélope. His [manipulation of Jorge](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=238) belongs to the same non-family overlay. Neither connection creates a union.

## Reopen the birth date

Select `care` to compare [Jacinta’s sequence](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=157) with [the paired inscriptions](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=251). Spring 1903 and 1902 both survive. Show two labeled marks on a linked chronology, suppress exact age and check the transcription against a licensed edition. Jacinta’s maternal identification describes care. Señora Aldaya is the mother shared by Jorge and Penélope.

In `hidden`, [Sophie’s disclosure](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=227) changes the reading of an existing relationship. Connect the two children of Ricardo and his wife to their paternal half-brother Julián through Ricardo. Route the lovers’ child rail below the sibling generation. Draw David Aldaya once, with the stillbirth on [p231](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=231). No relation follows from the name David Martín.

## Keep names attached to their witnesses

* `papers` preserves Miquel’s own marriage when [the passport misidentifies his body](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=245). The [Coubert purchase inquiry](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=252) precedes the warehouse fire. Distinguish it from Carax’s later self-description. Boris Laurent is an attribution inferred from the final book and dedication.
* `bookshop` adds Bea’s brother, their father and [Tomás’s daughter](https://moodle2.units.it/pluginfile.php/729086/mod_resource/content/1/Ruiz-Zafon-Carlos-La-Sombra-Del-Viento_54Y.pdf#page=286). Keep the unnamed girl distinct from both younger Sempere girls.
* `answers` retains [Fermín’s assurance](https://www.resumenlibro.es/libro/el-prisionero-del-cielo-carlos-ruiz-zafon.html) beside [the notebook report](https://fr.wikipedia.org/wiki/Le_Labyrinthe_des_esprits). Juan’s household role survives either reading. No formal adoption is established here. In `names`, the younger Julián’s mentorship adds no parent. These later-volume readings rely on guides. Only the cited Spanish first-volume passages were directly consulted.

Use preset ID lists after the era cutoff. Expose both ends of every selected edge, draw care with a dashed line and reserve a dotted channel for one-way attention, manipulation and attribution. Never infer descendants from an alias. The adapter gives file pointers and dependencies. New role types require engineering support.

```sh
python3 -c 'import json; exec(json.load(open("research/companions-v2/zafon-genealogy.json"))["selfCheck"])'
```
