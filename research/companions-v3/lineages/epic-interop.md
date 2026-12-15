# Three epic families | Who can cross the page?

[The concordance](epic-interop.json) indexes every card on the three live genealogies. Its 149 local cards resolve to 128 editorial identities. Seventeen span two sheets, Zeus and Hera span three. The other 109 keep local cards. A missing card tells us nothing about presence in the poem.

## A route for Odysseus

Start on the [Iliad night excursion](https://spincyc.github.io/mythograph/#iliad-timeline?event=il-doloneia-raid). The Iliad family chart has no Odysseus node. Take the reader to [his Ithacan family](https://spincyc.github.io/mythograph/#odyssey-genealogy?node=odysseus). Both Butler texts identify Ulysses through Laertes. Then pair [the performance before Odysseus](https://spincyc.github.io/mythograph/#odyssey-timeline?event=od-trojan-horse) with [Aeneas’s telling](https://spincyc.github.io/mythograph/#aeneid-timeline?event=aen-wooden-horse). The last stop is [the companion left behind](https://spincyc.github.io/mythograph/#aeneid-timeline?event=aen-etna-achaemenides). Achaemenides supplies the link through testimony. His account cannot establish that Odysseus sailed with the Trojans.

Show **Open family card** for node targets and **Read the episode** for contextual events. The event description can summarize a larger scene. Keep the cited line range on the comparison panel. The ten paths use identical semantics. All other matches can be navigated by their local hash dictionary.

## Where a match ends

| Case | Reader operation | Evidence |
|---|---|---|
| Two Ajaxes | Follow the silent shade from the Telamon branch. Offer the shipwreck from the other branch with an inference flag. | Iliad 1108–1112 distinguishes fathers. Odyssey 5231–5234 names Telamon. The report at 1962–1970 leaves the father unstated. |
| Two Pallases | Keep Athena’s divine role separate from the Arcadian son. | Iliad 2358–2360. Aeneid 154–168 and 8775–8782. |
| Two children | Link Scamandrius to Astyanax. Keep Ascanius distinct even where he evokes the dead boy. Treat Cupid as a substitute in a scene. | Iliad 3521–3530. Aeneid 472–478, 1091–1096 and 3004–3016. |
| Pelops | Show the sceptre’s succession and the family graph in separate layers. The Odyssey card uses the Iliad and the Epitome as extensions. | Iliad 737–744. The transfer alone cannot supply each father. See the card’s source array. |
| Dardanus | Keep the genealogical recital, the Italian birth tradition and migration under their respective speakers. | Iliad 11639–11658. Aeneid 2587–2593 and 7209–7218. |

The [Iliad](https://www.gutenberg.org/cache/epub/2199/pg2199.txt), [Odyssey](https://www.gutenberg.org/cache/epub/1727/pg1727.txt) and [Aeneid](https://www.gutenberg.org/cache/epub/228/pg228.txt) links identify English editions. All numbers count physical file lines. The 37 hashed intervals are direct readings. Cross-poem identity and divine equivalence are editorial. Keep each work’s parentage and local name. In particular the Roman correspondence for Zeus must never rewrite Homeric labels or silently import a Roman descent claim.

## Reader regression and replay

A Chromium run against the 228-sheet build opened all 149 cards and seven events by sheet change or fresh load, checking the selected object. A separate control reproduced a same-sheet defect. Open [Aeneas](https://spincyc.github.io/mythograph/#aeneid-genealogy?node=aeneas), then [Hector](https://spincyc.github.io/mythograph/#iliad-genealogy?node=hector), then change the fragment to `#iliad-genealogy?node=priam` in the same page. The address changes and Hector remains selected. A fresh load selects Priam.

The [same-sheet handler](https://github.com/spincyc/mythograph/blob/4e6c52f664ba45a07d3506acce02d7728c08751f/atlas/reader/main.js#L329-L372) focuses events. Give it the node dispatch already used after a sheet transition. For a local jump, [focusDiagramEntry](https://github.com/spincyc/mythograph/blob/4e6c52f664ba45a07d3506acce02d7728c08751f/atlas/reader/journeys-ui.js#L931-L982) can select the node and fit the camera. Test that Priam is the selected ID and that Back restores Hector. No reader code changes accompany this dossier.

Run the JSON’s Python `selfCheck` from the repository root. Optionally point `MYTHOGRAPH_EPIC_DIR` at a folder holding 2199.txt, 1727.txt and 228.txt. Run `browserReplay` the same way with the site build directory as the first argument to Python’s `-c` command and Playwright and Chromium installed. It prints the same-sheet observation separately so a future fix can replace the recorded symptom.
