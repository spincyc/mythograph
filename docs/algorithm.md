# How a book becomes a set of sheets

This is the one description of the process, from a book file to published sheets. It replaces every earlier protocol, template and stage list. If another page disagrees with this one, this one is right and the other page is a defect.

`$CORPUS` is the private text repository that sits beside this one. It holds the books and everything derived closely from them. This repository is public and holds none of that.

## The idea

A book is read once, completely, into rows. Everything after that moves rows, and nothing may vanish on the way without a reason written down. So completeness is something we can count, and truth is something we can check:

**paragraphs → units → registry → sources → sheets**

Five rules carry the weight.

1. **One stage, one artifact, one checker.** A stage is done when its checker passes on the artifact now on disk. Nobody’s report counts.
2. **Every row knows where it came from.** Paragraph numbers follow a fact from the book to the note a reader opens. The paragraph evidence stays in `$CORPUS`. The public sheet carries the chapter.
3. **A checker that examined nothing fails.** Each one prints how many things it looked at.
4. **Write facts once.** A person, place or scene has one record and one id. Sheets select ids. Drawing code holds shapes, never facts. Where one place lies from another, how far it is, and when a thing happened are facts, also when they look like layout.
5. **What two sheets both show, they show alike.** A book has one ground, one base and one clock. Every plate says how it is cut from them, and is held against them and against its siblings. A plate that is beautiful, checked and accepted alone can still contradict the one beside it.

## A companion, not a read-along

These sheets stand beside the books for people who know them or do not mind knowing. Every sheet tells the whole story: endings, deaths, disguises and answers stand in plain sight wherever the picture is better for them. Nobody checks for spoilers, words a note around them, holds a caption back or judges a sheet by them. That time goes into the picture.

What a character knows, and when a reader learns it, is still worth recording. It is part of the story and can be drawn.

## The best sources there are

The book comes first and has the last word on what happens in it. Beside it, look for everything of quality that makes the picture truer or richer, and use it:

- the author: interviews, essays, letters, working notes, published maps and appendices;
- scholarship: annotated editions, companions, lexicons, journal articles, theses;
- the real world behind the book: survey maps, gazetteers, tide and train tables, almanacs, plans of houses and ships, dress, arms, coins, plants, geology, the law of the time;
- pictures of the time: paintings, engravings, photographs, museum objects;
- careful readers: rereads, chronologies and concordances that cite the page.

Prefer the one who was there or did the work over the one who repeats it. Name each source where it is used, and mark it as research. Two that repeat each other count as one. Facts may be used freely. Words and pictures in copyright are not copied: look at a published map to learn, and draw your own from the text. If a site turns automated readers away, in its robots.txt or with a block, leave it alone: no copy from an archive, no other way round. Write down what you could not read, so that a person can decide.

## Two crafts: research and picture

The work has two halves, and they need different hands.

| | Research | Picture |
| --- | --- | --- |
| Stages | 0 to 3: ingest, read, resolve, source | 4 to 6: choose, draw, judge |
| Question | What is true, and where does it stand? | What is worth seeing, and is it beautiful? |
| Result | text only: rows, notes, citations in `sources/<group>/` | sheets in `data/<sheet>/`, verdicts |
| What proves it | a script, or a second reader with the page open | someone who looks at it |
| Who can do it | many agents, also small ones, with exact instructions | the strongest model there is, and it must see |

**The border is `sources/<group>/`.** Research ends when everything there is written, cited and judged. The picture begins there and reads it by id. Neither side needs to know how the other works.

### Facts, choice, plate

Between the book and the wall lie three things, and each can be changed without touching the one before it.

1. **The facts** in `sources/<group>/`, proved against the text and free of any drawing. Every scene accounts for its place under [the source rules](sources.md), every event carries its `place_ids[]`, and every main journey is one unbroken way. Doubts, riddles, `epistemic_threads` and `hypotheses` stay here, in `structures.json`. Another program can have the facts with `node tools/export-research.js --group <g> --mode canonical`, or with the doubts through `--mode full`.
2. **The choice** in `fitness.json` and `sheets/*.json`: which plates the book deserves, in [four tiers](briefs/forms.md#four-tiers-in-this-order) (`timeline`, `atlas`, `relations`, `structure`), and for each a plan of what it is measured against, what its base shows, which layers lie over it, what a closer look adds, and how it is printed.
3. **The plate** in `data/<sheet>/`, drawn to [the museum standard](briefs/README.md). It has a **base**, the standard background with the ground and the places, computed from measured things and shared by all plates of that ground. Over it lie **layers**, all off at rest, which the reader switches on alone or in sets. It has **depth**: a closer look finds new true things and not larger ones. And it has a **print** that can be framed.

These are serious books, and the plates are serious works: survey maps, measured sections and charts, drawn from how things really are. They look like one collection because they share one craft, and never because they share one set of drawn hills, chairs and trees.

- **Research never draws.** It holds no colour, no coordinate of a plate and no idea for a sheet. It writes down what an artist would need: how something looks, how big it is, what it is made of, how far, how many, in what order.
- **The picture side adds no facts.** If a drawing needs something that no source says, whoever draws asks one question in writing with `$CORPUS/tools/look.py ask`, and goes on with something else. The question becomes a job of its own, a researcher answers it with its sources, and the sheet waits for that answer and for no other. If a fact is wrong, it goes back to research with the paragraph.
- **The two run side by side.** One group can be read while another is drawn. More readers never disturb a painter, and a picture that fails its judge never sends anybody back to the book, unless the verdict says `source` or `read`.

Within research there is a second line. Some jobs have exact instructions and a check that catches most faults: reading one chapter, and answering one question from outside the book. Any capable agent can do these. Others fail quietly, such as deciding that two names are one person, or that a note is true. They need care and a strong model. The job graph knows which is which:

```sh
make take GROUP=<group> ME=<name> FOR=any       # read, look: for every capable agent, also a small one
make take GROUP=<group> ME=<name> FOR=careful   # names, joins, riddles, facts, claims, bearings, clock
make take GROUP=<group> ME=<name> FOR=eyes      # choose, ground, draw, judge
```

A new helper starts with `$CORPUS/docs/research-guide.md`. It gives five steps to follow to the letter, ten rules, examples of right and wrong, what each message of the checker means, and when to stop. The first job of every new reader is a trial: a stronger agent holds a sample of it against the page before the second job begins.

## The eight stages

| Side | Stage | Artifact | Checker | For |
| --- | --- | --- | --- | --- |
| research | 0 · Ingest | `$CORPUS/books/<group>/<work>/` | `verify_ingest.py` | a tool |
| | 1 · Read | `$CORPUS/units/<group>/<work>/<unit>.json` | `check_units.py` | any |
| | 2 · Resolve | `$CORPUS/registry/<group>/` | `check_registry.py` | careful |
| | 3 · Source | `sources/<group>/` | `check-sources.js`, `claims.py`, `look.py`, `compass.py`, `check-clock.js --facts`, `check-journeys.js --facts` | careful; questions from outside the book: any |
| picture | 4 · Choose | `sources/<group>/fitness.json` and `sheets/*.json` | `check-fitness.js` | eyes |
| | 5 · Draw | `ground.json` and `base/` in `tools/generators/<group>/`, then `data/<sheet>/` | `check.js`, `review.js`, `check-ground.js`, `check-clock.js`, `check-journeys.js` | eyes |
| | 6 · Judge | `verdicts/<sheet>.json` | `check-verdicts.js` | eyes |
| | 7 · Publish | the registers and the library | `make verify`, `check_leakage.py` | a tool |

### One job at a time

The stages are cut into jobs, and each job is one unit of work with one output and one check: one chapter read, one volume’s names decided, the notes on one chapter judged, one question looked up, one sheet drawn. `$CORPUS/tools/dag.py` holds the graph and `$CORPUS/Makefile` is its front door.

```sh
make status GROUP=<group>                     # what is done, ready or waiting
make run    GROUP=<group>                     # everything that needs no judgement
make take   GROUP=<group> ME=<name> KIND=read # lease the next jobs, with their instructions
make finish ME=<name> JOB=<job>               # check it, record it, give the lease back
```

Work is remembered by content, so nothing is done twice. A chapter whose text did not change is not read again after a new extraction. When a checker changes, the work is checked again and not done again. A verdict on a note stands until the note changes. Agents share the graph through leases, so work may stop and resume at any point, with any number of hands.

**Research comes first, gates come last.** Reading, resolving, judging and drawing are the work. While they go on, each agent runs only the check of its own job, which takes about a second. The test suites, the site build and the scans of everything run once, when a batch is ready to publish; they refuse to start while anybody holds a lease, unless `FORCE=1`. A changed checker does not hold up reading either: a job may build on work that passed and has not changed since.

A single novel and a thirty-volume series use the same stages. `$CORPUS/series/<group>.json` lists the volumes with their reading order, story order, arc and author. A one-volume group has one entry. Stages 0 and 1 run volume by volume, stage 2 joins volumes, and from stage 3 on a group is one body of facts that can be sliced to any volume or arc.

### 0 · Ingest

Turn each book file into numbered paragraphs, and prove that nothing was lost.

- `extract_epub.py` and `extract_pdf.py` write `paragraphs.jsonl`, `toc.json` and `meta.json`. Paragraphs keep italics, scene breaks, epigraphs, verse, headings and the printed page where the book gives one. A page number that the book does not give is null.
- Each spine item is classed as narrative, dramatis, glossary, paratext or excluded, with the reason recorded.
- `verify_ingest.py` reads the source again with a second parser and accounts for every word: each run that was dropped or added must be a recorded heading, ornament or excluded item. It also re-runs the extractor and compares bytes.
- The text is then frozen. If an extractor must change later, `migrate_locators.py` moves every paragraph number that depends on it.

### 1 · Read

Read every paragraph of every unit, in order, and write down what it says.

- `plan_lanes.py` deals units into lanes of at most 22,000 words and 6 units. A unit over 15,000 words is read in windows that end at scene breaks. `read_lane.py` prints a lane’s text with paragraph numbers, italics and breaks.
- A reader opens the lane text and the schema and nothing else. It sees no other chapter, no summary of the book, no earlier sheet. The brief must not name people, places or events, because a reader told what to find will find it.
- The record follows [`unit.schema.json`]: people, groups, places, scenes, moves, ties, things, numbers, knowledge, doubts, topology, matter, rules and hooks. Take too much rather than too little.
- Write names as the unit writes them. Use the name known at that moment. If a masked stranger is unmasked ten chapters later, this record says stranger.
- Say how a fact is known. A thing a character says is `reported`. A thing the reader worked out is `inferred`. Never add a motive, an hour or an adverb the page does not give.
- `check_units.py` checks the schema, that every name used in a scene, move or tie has its own row, that every paragraph falls inside a scene, that recurring proper names are caught or waived with a reason, that other names occur in the text, and that no long stretch is left without a row.

### 2 · Resolve

Decide who is who, and join chapter to chapter and volume to volume.

- `resolve.py candidates` gathers every name with its evidence. A person, place, group or thing gets a stable id such as `char:harllo-guard`. A name belongs to an id only within a stated scope of volumes or units, so two Harllos stay two people.
- A name that spans volumes is never merged by spelling alone. Someone must decide same or distinct, and the decision is kept with its reason. Disguises, possessions, split souls and rebirths are separate ids joined by a typed link.
- `link.py` then builds the joins: each callback and foreshadowing to the scene at its other end, each person’s moves into a chain, each object’s hands into a chain, each death against later appearances, in story order. A gap, a contradiction or an unmatched hook is listed in `anomalies.json` and must be explained: a vision, a prequel, an author’s slip, a mistake in stage 1. A mistake in stage 1 is corrected there.
- `riddles.py` gathers what the readers doubted. Each of them saw one chapter; somebody now sees all their doubts together, makes of them the questions the book leaves with its reader, and writes how far it answers each: stated, hinted, disputed, open, or said and shown to be false. Both sides are given with their paragraphs. A theory that no paragraph carries is not in the book.
- Names are decided volume by volume and then across volumes, one kind at a time, so many judges can work at once and none decides a question twice.
- Every row of stage 1 ends in the registry as kept, merged or set aside with a reason. `check_registry.py` counts them.
- `xref.py` answers questions: where a person appears, who was at a scene, what a hook pays off, how two people are tied, what one volume adds.

### 3 · Source

Write the public facts, in plain original prose, with no trace of how anything is drawn. [The source layer](sources.md) gives the format.

- A scene, person, place or object is one record. Journeys, events, custody and boards point to it by id. State that changes by volume is kept by volume, so that one volume or arc can be cut out whole.
- `facts.py` hands each row of the registry to the sources: it has a home there, or it is set aside with a reason. The people and places that carry the volume are written first, by hand. Scenes, journeys, owners, ties and riddles are drafted from the rows and corrected against the page. Someone else then samples what was set aside.
- Write each note with the cited paragraphs open. Every actor, act, object and place in one clause must come from the same scene. Two scenes make two clauses.
- `claims.py` pairs every note a reader can open with its paragraphs and gives the pairs, a chapter at a time, to someone who did not write them. Each is judged right, imprecise, wrong or unsupported. A changed note must be judged again. Nothing wrong or unsupported may remain, and an imprecise note is rewritten.
- Outside research is expected, not only allowed: see [the best sources there are](#the-best-sources-there-are). It goes one question at a time. `look.py ask` puts the question, `look.py answer` stores the finding in `research.json` with its citations, and refuses an answer that rests on one page that only repeats others. An honest “not found”, with what was searched, is an answer too. A finding never replaces what the book says. If they differ, say so in the note.
- **How big things are, and what they are made of.** A plate drawn to scale needs numbers: the length of a ship, the height of a hill, the thickness of a wall, how such a thing was built in its time. Take from the book what it gives. Where it is silent, ask with `look.py ask` for a real thing of the same kind, place and date: a draught, a survey, a rule book of the trade. The finding goes into `research.json` with its measure, its unit and its source, and the plate says that this size is borrowed. A size that nobody can prove is `estimated`, with what it was estimated from.
- **Where places lie.** The readers noted which place lies north of, above or how far from which. `compass.py --write --by NAME` carries what they agree on into `geography.bearings`, one record for two places. Where the book says both ways, somebody reads the paragraphs and decides. A relation that stays in a sentence, as in `spatial_clues`, holds no plate to anything.
- **What the clock counts.** Each era says in `clock` whether a step of `t` is a year, a day, an hour, or only the next thing that happens. Take the finest that the book supports: if the scenes of an era name their days, its clock is not `order`. If a book counts days in one part and not in another, the eras differ. A milestone that sums up finer scenes names them in `covers` and stands among them, so that one happening is not told at two times. `check-clock.js --facts` looks.
- **Who goes where.** Each main journey stops wherever its traveller acts, and at the right gate: see [stops, legs and milestones](sources.md#stops-legs-and-milestones). `check-journeys.js --group G --facts` must be clean before anything is drawn. A wrong stop is mended here, never on the plate.
- Never write twelve or more words in a row from a book in copyright.

### 4 · Choose

Decide which pictures the work deserves. [The four-tier form guide](briefs/forms.md) gives what each tier and form is for.

- Admit in the order of [the four tiers](briefs/forms.md#four-tiers-in-this-order): `timeline`, `atlas`, `relations`, `structure`. A work with four events or more leads with a timeline.
- **Nothing speculative.** No riddle boards, no competing identities, no sheet that scopes `epistemic_thread_ids` or `hypothesis_ids`.
- List the candidates for each volume, each arc and the whole. For each, write its `tier` (`"timeline"`, `"atlas"`, `"relations"`, or `"structure"`), the question it answers and the ids that answer it. Drop any whose question another sheet already answers, and write down why.
- Before you rank, look at what others have drawn, mapped and written about the book, so that these sheets show what nobody has shown, or show it better.
- Rank what is left by asking of each pair which one a lover of the book would rather have. One person ranks. A second does it again from the list that `check-fitness.js --blind` prints, which has letters for ids and no word of the first ranking, and `fitness.json` names both when they admit the same set. Write every idea at the same length, the refused ones too: a list with ten short ideas and five long ones has told its reader everything. Admit from the top until a new sheet adds little.
- Every volume must be answered by at least one admitted sheet, or by a named region, phase or layer on a shared one.
- Each admitted sheet gets a view, `sheets/<sheet-id>.json`: its tier, its question, its form, its one idea in a sentence, and the ids it shows. A map, plan or cutaway also gets its `axes`, and a timeline its `axis_title` and `axis_marks`: [one ground](briefs/forms.md#one-ground), [one clock](briefs/forms.md#one-clock).
- **Plan the plate** in `plate` of the view, before a line is drawn. `check-fitness.js --group <group> --plan` holds it.
  - `references`: two real plates of the same kind or more, from [the wall](briefs/README.md#the-wall) or better ones, each with what ours has to do as well.
  - `base`: what the standard background shows, its scale, and which sizes are measured and which are estimated.
  - `layers` and `sets`: what can be laid over it, each with the ids it shows, and which layers together tell something.
  - `depth`: what is read from across the room, at arm’s length and under the glass.
  - `print`: the paper it is composed for, and the set that is printed, if any.
- Choose a cutaway with the plan of the same places open. The line of the cut is part of the choice, because it decides what can stand beside what.
- Ask now for what each picture needs and no source says, so that research can answer while the first sheets are drawn.

### 5 · Draw

Apply the tier order to a new set of sheets. When repairing a published set, start with the sheet named in the repair after checking its facts and ground. Recheck every other sheet that uses the changed material.

The drawing code reads the sources, holds only shapes, and gives the same bytes every time. Whoever draws does no research on the book: a missing fact is asked for, and the place stays open until the answer comes. Looking at real ships, houses, landscapes and plates to see how they are made is drawing, and it is not optional.

Work in this order, and look at the picture after each step.

1. **The wall.** Open the plates named under `references`. Write down in five lines what makes them serious: line, tone, type, density, empty paper.
2. **The ground.** Where two plates share places, `ground.json` says once where each lies, and every plate takes its positions from there with `tools/kit/ground.js`. It is a job of its own, before the first of them is drawn.
3. **[The base](briefs/forms.md#one-base).** It belongs to the same job. Heights, coast, water and cover, or the table of measures of a building, or the ruler and its lanes. Everything that can be computed from them is computed. Finish the base before anything is laid on it: with all layers off it has to be a plate that somebody would frame. When the ground or a base moves, every plate that uses it is checked again.
4. **The layers**, one after another, each looked at alone and then in its sets, in colour and in black ink.
5. **The depth.** Fill the second and third step until a closer look is worth it, in the crowded parts and in the empty ones.
6. **The print.** Make it at the size of the view, look at the whole from three metres and at the corners from thirty centimetres.

- Start from the builders in [the drawing kit](kit.md). If the kit cannot do it, improve the kit, and never fall back on a drawn sign.
- Work from large to small. If the masses, the axes and the great names do not hold from across the room, no detail will help.
- A sheet made to this standard says `"standard": 4` in its `map.json`. That is everything of standard 3 and [the museum plate](briefs/README.md) above it. Of standard 3, `review.js` holds: nothing visible at rest is set under 11, no link lies on another or runs through words, every sign is in the key, every label sits in its own era or beside its own mark, rivers reach water, land journeys stay on land, journeys follow the roads that are drawn, nothing speculative appears, and a base plate shows nothing that happens.
- A sheet at standard 3 keeps its place on the site until it is drawn again. It is no model for a new one.
- `check-ground.js --sheet` holds a map, plan or cutaway against the bearings and distances of the book, the ground and its siblings, `check-clock.js --sheet` a timeline against its clock, and `check-journeys.js --sheet` the stops of its main journeys against the scenes. All must be clean. `compass.py --sheet` shows every note of the readers behind them with its paragraph, and `--missing` lists the places the story visits and no map shows.
- `python3 tools/shots.py <sheet> --reader` makes the pictures. Look at all of them, in every style, at every depth, and with the timeline and the map side by side.

### 6 · Judge

Someone who did not draw the sheet looks at the pictures and says what is wrong.

- The judge sees the pictures in every style and at every depth, the print at full size, the sheet’s question, and [the museum plate](briefs/README.md). Not the code, not the author’s reasons, not earlier verdicts.
- **They hang it beside the real thing.** First of all they lay the print next to each plate named under `references`, and write down which of the two looks more serious and why. The scale of the scores is set by those plates, never by our other sheets. In December 2026 sheets full of drawn chairs and sawtooth pines were given 8 and 9, because each judge had only seen more of the same.
- They look for [the signs of a cartoon](briefs/README.md#signs-of-a-cartoon). One of them in plain sight sends the sheet back to `draw`, whatever else it does well.
- They look at the sheet beside each sibling that shows the same places, and say of each whether the two agree. `check-verdicts.js --blank` lists them, and refuses an accept while one is unanswered or contradicts, or while `check-ground.js`, `check-clock.js` or `check-journeys.js` finds a fault.
- They walk every main journey with the book open, stop by stop: `check-journeys.js --walk SHEET` prints each leg as the plate has it beside the words of the book. No tool sees which gate, which bank or which side of a wall. In the last review of a whole book, ten of the seventeen faults that misled were of this kind.
- They answer the inspection questions in [the museum plate](briefs/README.md#look-and-write-down-what-is-wrong) and score composition, craft, legibility and insight out of 10, by [the scale given there](briefs/README.md#what-the-scores-mean).
- **Accept** needs every score at 7 or more, an average of 7.5, and no fault that misleads. Otherwise the verdict names the stage to return to: draw, choose, source or read.
- **Whether a fault misleads is decided on the plate alone,** with the notes, the cards and the key covered. A second mark that lets a careful reader work out the truth does not make a false heading true.
- **If two judges find the same fault in what the plate says, it is mended before the sheet is accepted.** On the relations plate of *Treasure Island* two judges in a row found mutineers under the heading of the faithful party. Both wrote that it did not mislead, and the plate was accepted with it. A fault of craft alone may stay open.
- What an accepted round leaves open goes into [the handoff](handoff.md) with its place on the plate. Otherwise it is lost.
- The verdict is stored with a hash of the sheet’s data, so it lapses when the sheet changes. If only words changed, only the words are read again. Each round has a new judge.

### 7 · Publish

Register the sheets, reconcile the old tests, and run everything.

- For a rebuilt sheet, keep its address and every id that is still right. Keep any test that checks a fact about the book. Correct a test that checks a count.
- Put the book on the site: add its group to [data/site.json](../data/site.json). The public site shows only the books listed there, and `check-verdicts.js --published` checks every sheet of the chosen editions. A book that was read whole needs no mark. If one is listed although part of its text could not be had, say so in `limited`, in one sentence. Its card then carries the tag “Limited sources” with that reason.
- Everything else stays in `data/`, is checked like the rest, and is built with `BOOKS=all`.
- `make verify` passes here. It is the gate of the site, `make check` is only its first part, and tests of the browser skip themselves where Playwright is missing. After a push, look at the result of the run on GitHub: when it fails, no book is published, and nobody is told.
- While revising a book, keep its last accepted edition on the site by setting `edition` to the full Git commit ID in its entry. This selects the entire book, including the verdicts, from a commit where it was live. The build needs Git history. It verifies those sheets with the current renderer and checks the history of judgments for loss or retraction. A missing or unaccepted edition stops publication.
- Run `node tools/check-verdicts.js --group GROUP` on the working sheets. Remove the pin when all the new sheets stand accepted together. Keep the pin while any one needs work.
- `check_leakage.py` passes in `$CORPUS` over every public file, not only the changed ones.
- Write down what this work taught. If a checker missed a fault, fix the checker. If a reader had no field for a fact, fix the schema. A lesson that stays in prose will be forgotten.

## Who does the work

A stage is done by agents that can work at once, each on files that no other touches.

- Give each agent only what its stage needs. No agent reads a whole catalogue or another lane. Cost grows with the lane, never with the library.
- Use scripts for anything a script can decide. Give the jobs marked `any` to whoever is there, and keep the strongest model for what fails quietly, who is who and whether a note is true, and for everything that must be seen.
- Keep each agent on its side of [the border](#two-crafts-research-and-picture). A painter who looks up a date and a reader who suggests a colour both do the other’s work badly.
- Whoever made a thing does not judge it.
- At most eight agents run at once, or `$WT_MAX_SUBAGENTS`.

[`unit.schema.json`]: sources.md#where-the-facts-come-from
