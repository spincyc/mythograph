# Keep one cursor while the question changes

Use a single labelled range for the current task, with previous and next buttons and a direct list. Switch the ruler in place. Put advanced filters behind one reversible control. Preview the cursor at display cadence and commit costly work once per settled gesture.

## What the atlas already records

* [dock, progress, step, prev and next](../../atlas/index.html) · The journey range already has explicit step buttons. The event list has an independent indexModes group.
* [progress, showStop and bindJourneyEvents](../../atlas/reader/journeys-ui.js) · Range input stops playback and calls showStop without panning. Change can recenter. The full-route state uses current −1 while the slider thumb is at its maximum. Playback uses a 1,150 ms interval.
* [visibleRoutes and computePlateKey](../../atlas/reader/compositor.js) · Sync all scales the active route fraction by each other route length. The plate key includes selected books for timeline emphasis.
* [dock-pill, step-btn, mobile drawer and reduced-motion rules](../../atlas/reader.css) · Step buttons are 28 px squares. The phone drawer occupies 43dvh and shifts the dock. CSS shortens transitions for reduced motion.
* [bindGlobalShortcuts](../../atlas/reader/main.js) · Interactive targets such as native inputs are exempt from the global camera keys. A custom range must preserve that protection.

## Proposed behavior

**Expose only meaningful choices**

Retain the event index and make its selected occurrence the source of the projected view. Offer Reading and Story only when both are supported. Show the two named axes for a dilation sheet. Keep Links a separate disclosure. Use a labelled native select or radios for one view of the same data. Use manual tabs only when switching separate heavy panels. Disable unavailable projections with a short explanation. [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) · [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)

**Give the current range a unit**

Journey means visits, chronology means event slots, a day clock means local time with day offset, a dial has an equivalent ordered list, and a staged journey shows both stage and absolute visit numbers. A three-position cone control can start at one, two and three direct steps, with deeper levels and custom ancestor or descendant counts in Details. Put Full route outside the numeric range. Announce that mode until the first step is chosen. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)

**Preserve the working question**

On phones use one dock. When the drawer opens, move controls into its sticky header, reserve their height and scroll inside it. Keep the active mark above the measured occlusion rectangle or offer Fit selection. At tablet size choose one side panel or a bottom sheet based on remaining plot width. On wide screens retain the event list beside the chart. All sizes offer a named evidence lens with an explicit active assumption and reset. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)

**Preview cheaply**

Start on deliberate input and pause playback. Retain only the newest pending logical index. In one scheduled frame repaint the crosshair, highlighted marks and local readout using prepared geometry and cached hit regions. Avoid synchronous layout reads after DOM writes. Suppress expensive recomposition until change or explicit selection. A commit always flushes the latest index, even when a frame callback has yet to fire. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) · [web.dev](https://web.dev/articles/rendering-performance) · [W3C](https://www.w3.org/TR/pointerevents3/)

**Make cancellation safe**

For a custom dial capture the active pointer, ignore extra contacts and cancel on pointercancel or unexpected capture loss. On Escape restore the prior committed selection. A native range keeps its own browser semantics. Explicit number selection and step buttons remain available without dragging. Mark background suspension as paused. Resume only by action. A reduced-motion preference removes easing and camera flights in script as well as CSS. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) · [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) · [W3C](https://www.w3.org/TR/pointerevents3/) · [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)

**Keep live readings honest**

Show both clock names and the kind of correspondence. At an unmatched position the opposite rail says “No paired observation”. For Covenant dil-3 show the band totals and qualifier. Never infer equal elapsed time from coinciding pixels. Label Sync all “same fraction of route” in help and accessible text. Update aria-valuetext on input, announce committed summaries in one polite status and avoid narrating every playback frame. [W3C](https://www.w3.org/TR/WCAG22/) · [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)

**Invalidate by meaning**

Include projection, active world, lens, depth, verified scale weights, font version and viewport category in the prepared-layout key. Keep cursor-only updates out of it. Replace geometry, hit tests and accessibility list together after a projection change. Ignore late results from older revisions. Keep logical focus on the same control across narrow and wide layouts. [W3C](https://www.w3.org/TR/WCAG22/) · [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) · [web.dev](https://web.dev/articles/rendering-performance)

## Acceptance cases

| Action | Expected result |
| --- | --- |
| Focus the range. Press Home, arrow, End and then Tab. | First, next and last steps remain within the range. The global camera stays put during preview. The next focused control is visible. |
| Synchronize a five-stop journey at its third stop with an eight-stop journey. | The existing formula exposes five of the eight stops. The readout says half the active route, with no implication of a meeting. |
| Cancel the dial before its queued frame fires. Change worlds and wait for old rendering to finish. | No stale geometry, repeated announcement, resumed playback or stray navigation appears. |
| Choose Charlotte, increase ancestor depth from one to three and restore it. | Selection persists. The two-person component remains cyclic and traversal terminates. |
| Scrub across a gap in Covenant and then inspect the late Ulysses event. | One reports the named interval or unavailable comparison. The other retains the June 17 day offset. |
| Use keyboard, tap and touch assistive technology to navigate Malazan and Broken Earth at 390 px with 200% text. | All events reachable in a list, focus unobscured, no surrounding horizontal scroll, no drag requirement. Report performance separately. |

## Evidence and scope

* [W3C · WCAG 2.2](https://www.w3.org/TR/WCAG22/) · primary · SC 1.4.10, 2.1.1, 2.2.2, 2.4.11, 2.5.7, 2.5.8, 2.5.5 and 4.1.3. AA addresses dragging alternatives, focus visibility constraints and minimum targets with defined exceptions. A 44 CSS pixel square is an enhanced target under AAA.
* [WAI-ARIA APG · Slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) · secondary · warning, keyboard and value text. A meaningful value can require a text equivalent. The guide cautions that some touch assistive technologies may have trouble operating custom sliders.
* [MDN · requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) · secondary · callback cadence, timestamp and background behavior. Frame callbacks follow the display, can pause in background tabs and are one-shot.
* [web.dev · Rendering performance](https://web.dev/articles/rendering-performance) · secondary · frame budget and pixel pipeline. At 60 Hz the browser has about 16.7 ms for a frame. Browser work consumes some of that time.
* [W3C · Pointer Events Level 3](https://www.w3.org/TR/pointerevents3/) · primary · pointercancel, pointer capture and touch-action. A user agent can cancel a pointer sequence. A captured pointer continues to target its capture element until released.
* [MDN · prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) · secondary · reduce media query. The device preference can select a reduced-motion presentation.
* [WAI-ARIA APG · Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) · secondary · manual and automatic activation. An expensive panel need not activate when the keyboard merely moves focus.

These are interaction and device-test proposals. No runtime frame rate, screen-reader result or conformance grade was measured. The 44 px controls and frame budgets are design targets. See the [structured companion](controls.json) for test inputs and field definitions.
