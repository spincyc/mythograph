# Mason & Dixon | The two Marys and the two commissions

Wave 18 C · [baseline 0f53f66993ef08c4e0a9971f743a8b31df4bf182](https://github.com/spincyc/mythograph/tree/0f53f66993ef08c4e0a9971f743a8b31df4bf182)

The [sheet proposal](mason-dixon-genealogy.json) contains 57 nodes, 12 unions, 73 edges, 11 disclosure stages and ten presets. Start with the novel. Switch to the historical panel explicitly. Keep each surveyor’s fictional and historical records separate even when a search returns both. All identifiers below belong to the proposed sheet unless prefixed with `md-`.

## Read the family stories

In `listeners`, [the opening household](https://s3.amazonaws.com/arena-attachments/93333/4dd2d1a18d2aa07807e1861a218f3722.pdf#page=5) gives Cherrycoke a reason to tell the story and an audience inclined to interrupt it. Order Pitt and Pliny alphabetically for keyboard navigation. Leave elder status unset.

In `step`, [the Durham recollection](https://s3.amazonaws.com/arena-attachments/93333/4dd2d1a18d2aa07807e1861a218f3722.pdf#page=141) explains why George and Mary can have the same stepmother. Follow Elizabeth from her marriage to Thomas Hunter to her later marriage to Ralph Dixon. The eight-year interval begins with Thomas’s death. Switch to `rumour` to see how the neighbors substitute Mary herself for Elizabeth in the second marriage. No ancestry query should follow this claim. Jeremiah Hunter is Mary’s guardian. Jeremiah Dixon is her son.

In `remarriage`, [the reunion](https://s3.amazonaws.com/arena-attachments/93333/4dd2d1a18d2aa07807e1861a218f3722.pdf#page=439) places the baker’s remarriage two weeks after the birth of Charles Junior. Display a Mary at either end of this interval. The surveyor explicitly acknowledges his son and Dixon acknowledges two daughters. In `care`, mark Meg’s maternity as an inference and retain an unmarried partnership. In `sons`, [the brothers’ argument](https://s3.amazonaws.com/arena-attachments/93333/4dd2d1a18d2aa07807e1861a218f3722.pdf#page=447) gives Isaac two possible namesakes. Pair the incompatible explanations on one card. The speculation about two sons and two daughters on PDF p449 warrants no new unions.

## Follow the work

In `letter`, [the voyage correspondence](https://s3.amazonaws.com/arena-attachments/93333/4dd2d1a18d2aa07807e1861a218f3722.pdf#page=27) distinguishes Mason’s personal appeal to Bradley from the collective reply that both surveyors receive. Mason questions the voice of the reply. Do not assign Bradley its authorship. In `commission`, follow [the proprietors’ contract](https://s3.amazonaws.com/arena-attachments/93333/4dd2d1a18d2aa07807e1861a218f3722.pdf#page=145) forward to the provincial commissioners on pp169–172. The Royal Society does not sign the boundary contract in this projection.

In `title`, [Saylor’s account](https://paheritage.wpengine.com/article/setting-boundaries-penn-baltimore-agreement/) identifies William Penn’s three sons and the Fifth Lord Baltimore as parties in 1732. Frederick succeeds his father in 1751. In `costs`, [the survey history](https://paheritage.wpengine.com/article/restless-progress-america-drawing-mason-dixon-line/) identifies Thomas Penn and the fifth lord’s brother Cecil as the pair hiring the surveyors in August 1763. The June decision to hire in Saylor precedes this engagement. Keep operating reimbursements from the two commissions separate from the hiring arrows and the earlier transit sponsorship. Use Saylor’s opening paragraph for 1732. The survey history later attributes a 1732 latitude decision to Thomas and Cecil, which cannot establish the signatory list.

## Implementation and limits

Use the [timeline](../../data/mason-dixon-timeline/geography.json) only for contextual jumps. The Durham recollection near the American commission and the Philadelphia frame both include earlier events. No jump dates a birth. Render only visible parent edges through the existing descent layout. Render all institutional and report links in a separately typed overlay. For an accessible list, speak source name, relation, target, evidence class and locator in that order.

I checked selected passages in a searchable English transcription of Pynchon’s 1997 novel. PDF positions are one-based. OCR corrupts some spellings, including Tenebrae on the opening page. Compare p6 before indexing. No licensed print pagination or archival contracts were collated. The history panel rests on the two cited secondary accounts. Open the JSON’s `selfCheck` from the repository root to test live anchors, visibility, endpoint separation and five rejected mutations.
