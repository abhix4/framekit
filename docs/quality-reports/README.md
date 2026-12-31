# Framekit release review

## Release checks

The production suite passed 23 of 23 Playwright tests in Chromium. The registered catalog contains 100 components and 96 distinct comparison links. The production server returned 100 matching TSX downloads. The gallery fit viewport widths of 320, 390, 768, 1024 and 1440 CSS pixels without horizontal page overflow. In the phone viewport, using Load more, opening a later card and navigating back restored both the expanded list and its scroll offset.

## Coverage

| Scope | Verification | Limits |
| --- | --- | --- |
| All 100 entries | Unique component slugs, separate TSX type check, file-by-file comparison against production downloads, rendered gallery contact sheets and Play/Pause controls | Each entry is a standalone UI example with local data. Integration with consumer apps is outside these checks. |
| Ten flagship interactions | Pointer or keyboard assertions, visual inspection, timing notes and reference comparisons | Exact geometry, original assets and every intermediate motion frame have not been matched. |
| All 31 data, input and transition entries | Isolated interaction checks plus the production input suite | The separate harness covers selected paths. |
| Cards, feedback and effects | Visual inspection at the design size, direct drag and release checks, sample-based motion review | Some references illustrate only a related movement. |
| Gallery, detail and playground | Search, save and unsave, sort, list, keyboard navigation, live settings, themes, download, fullscreen and setup docs | Local storage is device-specific. Browser tests use Chromium. |
| Performance | [Frame callback timing](../performance-reports/chromium.md) | Cloud software rendering is not evidence of sustained frame rate on target hardware. |

## Corrections from review

- Rescaled artwork in the gallery to give the play button, bookmark and hint more breathing room. The larger workspace preserves a separate zoom control.
- Matched the orange share action on the left and blue heart on the right to the X reference. Improved navigation label tracking between destinations.
- Separated click from drag release on the wallet, card stack and memo. The transfer control now checks final pointer travel and accepts another press during the spring return.
- Fitted the activity-ring easing to normalized measurements across 60 encoded frames. The largest model discrepancy was 2.87 percentage points. See [the comparison](../data.md) for sample values and caveats.
- Fixed the player’s controlled range so a time update does not revert a seek. Read the actual media duration even if metadata has already loaded.
- Batched globe dots into sixteen depth and color groups. Hid nonselected map markers during focus to avoid clipping a partial marker at the edge.

## Reproduction

From the project root run the [build and test commands](../../README.md#verify). Use the individual [inventory](../../PROGRESS.md) links for the source and related visual references. Follow the [motion review procedure](../motion-specifications.md) for geometry and timing calibration. The supporting comparisons report what was observable and which differences are intentional.

Physical iOS and Android testing, hardware refresh-rate verification, exhaustive screen-reader testing and full frame overlays remain unverified. A passing browser test confirms the behavior in its assertions.
