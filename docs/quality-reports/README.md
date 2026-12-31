# Framekit release review

## Gesture timing revision

The [gallery recording](../previews/demo.mp4) shows six live components in Chromium. It contains 480 frames sampled with a stepped browser clock and encoded at 60 frames per second. See [gesture timings and limitations](../gesture-timing.md) for the comparisons with specific reference movements. The [frame scheduling report](../performance-reports/chromium.md) uses a running browser clock.

The update affects 78 of the 100 live examples. Twenty-two use the shared gesture timeline. Fifty-two use the scheduler for discrete actions. The other four have custom motion for the activity rings, rotary dial, vitals and metal cards. The 100 generated TSX files passed an independent type check and matched their production downloads. A mobile navigation check restored the expanded gallery and scroll position after opening a later component. The page fit widths of 320, 390, 768, 1024 and 1440 CSS pixels.

All 55 Chromium tests passed against the production build. Ten new checks cover the position of a paused gesture, rate changes during a pause, taking control during an animation, reversing a partial pull and crossing the dial seam. The [demo response script](../../scripts/demo-response.mjs) detected updates in all 98 DOM-based examples within 1,150 ms of Play. Two examples render to canvas.

A separate pixel comparison found visible changes in all 100 scene interiors, including Pattern Reveal and Interactive Globe. At 1140 × 1200, each resting image was compared with four later frames while excluding the surrounding controls. A change counted when the absolute red, green and blue differences summed to more than 45. Stepper had the smallest peak at 244 changed pixels. This check identifies a static demo but cannot evaluate how natural the motion feels.

The five live callback samples averaged 40.0 to 59.3 Hz [after page load](../performance-reports/chromium.md) and 50.8 to 60.0 Hz [after network idle](../performance-reports/settled.md). Each sample lasted four seconds. In the second run, the wallet had five intervals longer than 25 ms. The other four examples each had at most one. These headless Chromium measurements include browser scheduling delays and cannot verify a sustained frame rate on a phone.

## Previous interaction revision

The following comparisons and response figures cover the earlier release at `a88be69`. The current wallet demo schedules the start of the first motion at 115 ms.

| Area | What changed | Evidence |
| --- | --- | --- |
| Direct manipulation | Card passes clear one another before the depth order changes. Tabs magnify the icons beneath them. The rotary dial has a rolling counter. | [Gesture landmarks and checks](../navigation-polish.md) |
| Cards, feedback and controls | Early demo starts, reversible swipes, and ink and nib driven by one clock | [Timing notes](../cards-polish.md) |
| Charts and inputs | Scrubbing follows the same cubic used to draw the graph. The activity rings use a shared clock for all three caps. | [Reference samples and alignment](../data-polish.md) |
| Transitions and effects | Drag-to-expand audio playback, two-axis globe rotation, reversible sheets, metallic stack, and a gallery preview that stays mounted during fullscreen | [Detail and limitations](../effects.md) |

### Playback response at `a88be69`

The [response check](../../scripts/demo-response.mjs) observes DOM mutations and CSS animation starts within each live scene after Play. It excludes changes to the external controls. Both production runs used a 1280 × 1250 Chromium viewport, up to nine simultaneous tiles and a 1,150 ms observation window. A DOM update alone does not guarantee visible motion.

- At the previous release, 17 non-canvas examples had no signal in that window. For example, the wallet scheduled its first change at 2,300 ms.
- This release had a signal for all 98 DOM-based examples. The wallet scheduled the first card exchange at 310 ms. The two canvas examples require a pixel comparison.

In a separate screenshot sweep, all 100 scene interiors changed during playback. The sweep used Chromium at 1140 × 1200 and compared a resting frame with four later samples, excluding the play controls, the title and the hint. The smallest peak was 450 changed pixels in the stepper, counting a pixel when the sum of absolute RGB differences exceeded 45. This catches static demos. It does not measure agreement with the reference.

### Release checks at `a88be69`

The production suite passed 45 of 45 Playwright tests in Chromium. The registered catalog contains 100 components and 96 distinct comparison links. The production server returned 100 matching TSX downloads. The gallery fit viewport widths of 320, 390, 768, 1024 and 1440 CSS pixels without horizontal page overflow. In the phone viewport, using Load more, opening a later card and navigating back restored both the expanded list and its scroll offset.

## Coverage

| Scope | Verification | Limits |
| --- | --- | --- |
| All 100 entries | Unique component slugs, separate TSX type check, file-by-file comparison against production downloads, rendered gallery contact sheets and Play/Pause controls | Each entry is a standalone UI example with local data. Integration with consumer apps is outside these checks. |
| Ten flagship interactions | Pointer or keyboard assertions, visual inspection, timing notes and reference comparisons | Exact geometry, original assets and every intermediate motion frame have not been matched. |
| All 31 data, input and transition entries | Isolated interaction checks plus the production input suite | The separate harness covers selected paths. |
| Cards, feedback and effects | Visual inspection at the design size, direct drag and release checks, sample-based motion review | Some references illustrate only a related movement. |
| Gallery, detail and playground | Search, save and unsave, sort, list, keyboard navigation, live settings, themes, download, fullscreen and setup docs | Local storage is device-specific. Browser tests use Chromium. |
| Performance | [Frame callback timing](../performance-reports/chromium.md) | Cloud software rendering is not evidence of sustained frame rate on target hardware. |

## Earlier review history

- Rescaled artwork in the gallery to give the play button, bookmark and hint more breathing room. The larger workspace preserves a separate zoom control.
- Matched the orange share action on the left and blue heart on the right to the X reference. Improved navigation label tracking between destinations.
- Separated click from drag release on the wallet, card stack and memo. The transfer control now checks final pointer travel and accepts another press during the spring return.
- Fitted the activity-ring easing to normalized measurements across 60 encoded frames. The largest model discrepancy was 2.87 percentage points. See [the comparison](../data.md) for sample values and caveats.
- Fixed the player’s controlled range so a time update does not revert a seek. Read the actual media duration even if metadata has already loaded.
- Batched globe dots into sixteen depth and color groups. Hid nonselected map markers during focus to avoid clipping a partial marker at the edge.

## Reproduction

From the project root run the [build and test commands](../../README.md#verify). Use the individual [inventory](../../PROGRESS.md) links for the source and related visual references. Follow the [motion review procedure](../motion-specifications.md) for geometry and timing calibration. The supporting comparisons report what was observable and which differences are intentional.

Physical iOS and Android testing, hardware refresh-rate verification, exhaustive screen-reader testing and full frame overlays remain unverified. A passing browser test confirms the behavior in its assertions.
