# Interaction review for cards and loading states

This pass updates the earlier notes in [Cards](cards.md). The examples use original drawing, labels and colors at a 320 × 240 design size. All times refer to 1× speed. Source frame rates come from the clip metadata.

## Reference comparisons

| Example | Evidence from 60fps | Revision and remaining differences |
| --- | --- | --- |
| [AI Thinking](https://60fps.design/shots/claude-reflect-loading-animation) | At 60 encoded frames per second, a 180-frame offset minimized mean absolute grayscale differences in a 100 × 92 crop of the writing area. The mean was 0.75 out of 255 at 180 frames, compared with 2.20 and 2.21 at offsets 179 and 181. | The loop now lasts 3 seconds. Three individual written lines start at relative frames 0, 49 and 99. Each line draws from the nib position along the actual curve. The feather lifts and rotates between lines, then the ink fades. The stroke paths, title and tile are original. The loop length comparison measures recurrence in the source, not pixel agreement with the implementation. |
| [Wallet](https://60fps.design/shots/plasma-platinum-card-stack-reveal-animation) | The source shows a metallic fan whose lighting moves with the spread. | Three distinct passes catch moving highlights. One phase controls drag, card tilt, separation and depth order. At half a turn the departing pass clears the group before its depth changes. Tapping or using the arrow keys runs the same trajectory. A 40 px threshold commits a swipe. A shorter flick can commit above 510 px/s after 12 px of travel. These are added behaviors. The original is a dramatic reveal of a larger monochrome stack. |
| [Sleep score](https://60fps.design/shots/peaks-card-scale-morph-interaction) | Sampling the first 800 ms at 30 Hz shows the card opening first, a small center point growing into the score, then the glow and detail rows appearing. | The five connected markers, title and center score stay mounted during the reversible spring. The score starts expanding after 90 ms. The measurements and bar fills follow in 35–38 ms steps. The open layout fits a landscape preview in place of the reference phone screen. |
| [Destination cards](https://60fps.design/shots/swypn-left-right-card-swipe-interaction) | The reference reveals the lower card as the selected photo tilts, with positive and negative highlights during the gesture. | The top card follows the hand and the two lower passes straighten proportionally. An accept or reject marker follows signed distance. Three illustrated cities replace the source photographs. |
| [Pattern reveal](https://60fps.design/shots/claude-artifact-pattern-fade-reveal-loading-animation) | A fine dot field ripples around a central mark. | The smaller center tile sits inside one high-resolution canvas. Reversal changes the direction of the running clock and preserves the wave position. |
| [Waveform](https://60fps.design/shots/shuteye-sleep-recorder-waveform-animation) | A selected sleep entry contains a moving waveform. | A continuous strip of fine strokes now travels past the playhead. The signal is synthesized for the visual example and carries no audio. |

## Other revisions

- Holographic and parallax cards now measure against the stationary outer bounds. Pointer position feeds springs directly. The foil, reflection and cast shadow travel separately. Foreground trees move farther than distant ridges and the sun.
- Playback starts the first action after 133 ms for most discrete cards and feedback examples, 310 ms for the wallet, and 470 ms for the skeleton and particle loaders. Subsequent actions retain their own resting durations. The wallet repeats every 2.05 seconds.
- Radar and breathing layers preserve their clock when playback rate changes. Orbit trails slow through a direction change. The progress capsule uses elapsed frame time for the fill edge and whole percentages for its text.

## Checks

Run `npx playwright test tests/cards-polish.spec.ts` against the local app with the project Playwright configuration. The tests cover wallet drag, pointer cancellation, release and keyboard reversal, synchronized ink and nib pause, sleep-card reversal and destination-card swipe and keyboard selection. A separate Chromium fixture mounted the exported components independently and passed these four tests. The wallet check uses a mouse in a 390 CSS pixel viewport.

The review also sampled 12 positions through the wallet drag and inspected stills from the starting and activated states. Matching all intermediate reference pixels, native touch latency and physical display cadence remains unverified.

## Second pass on navigation and controls

Reviewed contact sheets for the seven linked references in [Gesture notes](gestures.md) and checked two original controls. The carousel now samples recent release velocity, resists overscroll and moves its indicator and title with the print. Search has keyboard selection and dismissal with focus restoration. The folder row retains its focus as labels enter and leave in the direction of travel.

The [Family reference](https://60fps.design/shots/family-button-to-sheet-button-morph-interaction) led to a change in the Save example. It expands to a confirmation sheet with Cancel and Save before its progress and completion states. This demonstration stores no actual bookmark. The Opal-inspired hold resets if the pointer travels outside the target by more than 8 CSS pixels or the window loses focus. The magnetic control now responds in depth. Billing intervals support continuous dragging and keyboard selection, the checkbox retracts its drawn mark, and the stepper repeats with acceleration after a 385 ms hold. These timings describe the implementation.

An isolated Chromium fixture exercised the nine revised examples using mouse drags, clicks and keyboard input. The first run exposed a negative blur radius from spring overshoot. Blur now uses a bounded 190 ms curve alongside the positional spring. All nine interaction checks passed on rerun without the warning.
