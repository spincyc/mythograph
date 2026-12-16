# Guided tours

Open **Guided tours** in the library. Choose a reading, then move between prompts with **Previous**, **Next** or the stop selector. Each prompt links to its source and labels the kind of evidence. The library includes [14 readings and 132 stops](../data/tours.json).

## Recognising a shore

1. Open the first diagram. Find the mountains seen on the approach to Scheria. Choose **Return to tour** to pick up the same question.
2. At stop 2, open the map and choose Books V–XII yourself. Follow the route to Scheria. The 19 map prompts across the tours give directions for finding the passage on a sheet.
3. Use the timeline and family tree to follow the welcome. At stop 5, open the map again and choose Books XIII–XXIV. Who can recognise the Bay of Phorcys while Odysseus sleeps?
4. From stop 5 choose **Compare maritime voyages**. Open the highlighted witness from Acts 27. Close the inline Bible in the single file or use Back on the site. Close the comparison and select **Return to tour**.
5. Follow the remaining prompts through Acts 27–28. At what point can the crew name the island?

## Reading limits and saved places

**Reading limits for prompts** starts off. Choose the last listed milestone you finished for each work and enable the checkbox. These milestones are the divisions used by the tour editors. Bible values are chapter numbers. An unstarted work hides its prompts. A one-time reveal lasts until you leave that prompt. Opening a sheet never marks a division complete. Destination sheets, the Bible and comparisons can still show later events.

Use **Save here** to keep one place and its reading limits in this browser. The next time you open tours, the player will resume that prompt. Save again to update it. **Clear saved place** removes the stored copy and leaves the current session open. The bookmark records the tour and stop, without a camera position or one-time reveal. Reading limits stay out of shared URLs.

**Export** prepares a private bookmark to copy. Paste it into the same field and choose **Preview import** before **Use this place**. Imports change the session only until you save. An invalid bookmark or a different edition leaves your current position alone. If another tab saves first, export your current bookmark before reopening the reader to check the other tab’s place.

## Verification

Run `node --test tests/tours.test.js tests/progress.test.js` for destination and bookmark checks. Run `python3 -B tests/tours_browser.py` with Chromium and the dependencies of `tools/world.py` to exercise the site and standalone readers.
