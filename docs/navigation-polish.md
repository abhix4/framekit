# Gesture and navigation refinement

The original [reference inventory](gestures.md) documents the first implementation. This review covers the second pass, including the revised dial, optical tab mask, swipe path and composer.

## Motion measurements

I sampled visible landmarks in public recordings at their encoded frame rate. The comparisons below describe observed geometry and timing in the recordings and how they guided the implementation. The examples use original content. Controlled playback and real input share the same rendered geometry, while physical gestures can vary in speed, direction and release point.

| Example | Measured or observed behavior | Implementation |
| --- | --- | --- |
| [Swipe reaction](https://60fps.design/shots/x-post-swipe-gesture-reactions-interaction) | The left opening grows to about 157 px in an 800 px crop. A white disc tracks half of the travel. The opposite swipe briefly shows a pink heart before the blue outline. | A 56 px default opening on a 284 px post is within 0.3 CSS px of that normalized peak. The icon and paper share one motion value. Reversing a new gesture absorbs the previous spring displacement within 52 px. |
| [Long-press navigation](https://60fps.design/shots/claude-bottom-nav-title-long-press-drag-animation) | Using a pitch of about 246 source px, the caption sits near 1.12, 1.77, 1.99 and 2.49 pitches at 0.82, 0.93, 1.05 and 1.28 seconds. It reaches the outer edge, holds and returns. | Playback follows those sampled positions. The bubble trails the pill on a separate spring and changes width as each name crossfades. Labels and glyphs differ. |
| [Pull up](https://60fps.design/shots/chatgpt-new-chat-drag-up-gesture-animation) | The first stroke fills around 1.05 s and empties again by 1.8 s. The second fills around 4.05 s and drops rapidly around 5.4 s. | Playback includes both the aborted pull and the completion. The ring, text, pen and input derive from resisted displacement. The input works locally. |
| [Grind dial](https://60fps.design/shots/baristro-grind-dial-adjustment-interaction) | The round black housing surrounds a rotating metal grip and concentric teeth. The counter rolls above the dial. | The dial now uses a 154 px housing, 50 marks, a central grip and decimal wheels with carry. The fixed pointer is orange. The original Framekit 0–100 range and 270° drag remain. |
| [Tactile tabs](https://60fps.design/shots/airbnb-tactile-tab-button-interaction) | The active filter responds to contact and the selection surface changes with the press. | This is an interpretation with four destinations. A moving mask reveals a second, registered row and stretches with speed. The pointer and the rendered center are checked at an intermediate position between tabs. |

The normalized swipe measurement is a comparison of one peak. It does not establish maximum error over the entire sequence. The timings are samples of recorded screen pixels. Live touch velocity, the underlying spring constants and display presentation times cannot be inferred from them.

## Additional changes

- The inbox swipe supports an intermediate stop, threshold feedback, undo and cancellation. Refresh motion follows the pull, including the spinner. A track stays under the pointer while nearby tracks make room.
- A two-finger pinch holds the image point under the contact midpoint, with one-finger continuation and bounded panning. The landscape is still a single illustration. A note uses release velocity measured in the local preview coordinates.
- Painting supports reversal on cancellation and Shift plus arrow keys. The dock uses distance from the pointer to move neighboring icons. The dropdown and sidebar support keyboard navigation and the radial menu accepts a single stroke.
- Sliding tabs follow a captured drag. Dragging the battery island vertically expands or closes it. The switch accepts a short flick. The volume thumb stays visible at zero. The unlock and transfer handles use continuous displacement, directional travel and threshold feedback.

## Verification

An isolated Chromium fixture rendered the components in 320 × 240 CSS px stages. I checked rest, contact and release screenshots. A second fixture with a 1.55× transform exercised gesture assertions including a rapid sequence of opposite swipes. That check initially failed because the second drag inherited too much of the first release. After correcting the handoff, all 11 selected existing and new tests in that run passed. Two further checks passed in a separate run. Chromium emulated a two-finger pinch with an off-center midpoint, then a mouse gesture selected the radial camera shortcut in one stroke.

[Browser checks](../tests/navigation-polish.spec.ts) cover mask tracking, cancellation, reversal, reduced motion, touch emulation and a continuous radial selection. Run these against the production build using the [project test instructions](../README.md#verify). Physical phone behavior, display refresh and exhaustive frame-level parity remain unverified.
