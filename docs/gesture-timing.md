# Timing and gesture review

Watch the [eight-second gallery recording](previews/demo.mp4) or open an example and press Play. The recording samples the live React components with a stepped browser clock. The comparisons below use selected features of the [linked shots](../PROGRESS.md). The numbers measure those features at the stated scale. They cannot establish pixel accuracy across the gallery.

## What to try

- In **Long Press Navigation**, grab the selection while the caption is visible. Reverse direction between icons. The selection follows the pointer and the caption gravitates toward the closest icon. Release more than one bar height above or below it to cancel.
- In **Wallet Card Stack**, pause halfway through a pass. Grab the exposed card and flick it back toward the stack. Release velocity and the distance already traveled determine where it settles. A fresh grab stops the previous spring.
- In **Animated Activity Rings**, interrupt the replay with a horizontal scrub and hold still. The paused replay previously kept writing the old position over the drag.
- In **Interactive Rotary Dial**, grab the rim away from the grip and cross the top. Touching the rim preserves its angle. A quarter turn advances ten detents.
- In **Pull Up to Create**, pull through the activation point and return before release. The first pull in the demo retreats. The second completes.

The gallery frames five examples in a phone. Choose **Phone** on the component page to see that context for navigation, activity rings, the rotary dial, the vitals chart and the metal card fan. The desktop view isolates the control.

## Measured landmarks

Source frames below use a 60 Hz timebase. A design pixel refers to the local coordinate system of the measured component before the gallery scales it. Comparisons used stepped Chromium captures with the start of each motion aligned to the source. For the navigation centers, the test fixture sampled positions in 16 ms steps, then interpolated between adjacent samples to compare each source timestamp.

| Interaction | Observations and implementation | Scope of comparison |
| --- | --- | --- |
| [Long Press Navigation](../src/registry/4.tsx) | Two sweeps form a single hold lasting about 7.3 seconds. The selection and caption have separate paths. The slot pitch maps 248 source pixels to 62.5 design pixels. | Mean absolute horizontal center error was 0.18 design pixels for each layer. The maximum was 1.04 over 523 selection samples and 0.97 over 414 visible caption samples. Text shape and edge softness were outside this measurement. |
| [Liquid Tab Bar](../src/registry/1.tsx) | Estimated contacts occur at 0.17, 1.83 and 3.65 seconds. The lens first crossed 2.5% of the distance between tabs at 0.160, 1.824 and 3.632 seconds. | These are onset estimates. The return swipe was authored for the loop. |
| [Animated Activity Rings](../src/registry/2.tsx) | The three endpoints advance along different curves driven by one clock. | After aligning 60 frames on a 222-pixel SVG, maximum differences along the arcs were 1.70, 0.70 and 1.75 design pixels from the outside in. |
| [Vitals chart](../src/registry/7.tsx) | Four points peak in succession on frames 30 to 33. | At 272 pixels wide, vertical center differences across frames 26 to 77 reached 14.03 pixels on frame 54. The implementation smooths the jump on that frame. The largest difference on the other frames was 1.16 pixels. |
| [Stack Transition](../src/registry/80.tsx) | Compare source frames 0, 95, 150 and 237 to 0, 580, 1,500 and 2,950 ms. Playback trims an initial second of stillness. | In a 320 × 396 crop, the leading tip differed by at most 1 pixel horizontally and 3 vertically over the four samples. Rear silhouettes and highlights differ. |
| [Rotary dial](../src/registry/3.tsx) | The grip was sampled every three source frames. A turn spans 40 increments of 9 degrees. | The demo passes counts 0, 3, 9, 33 and 98 at 0, 580, 1,500, 2,950 and 6,400 ms. |
| [Swipe Reaction Picker](../src/registry/0.tsx) | Tracked horizontal text displacement from frames 105 to 420, mapping an 800-pixel region to 284 design pixels. Each swipe crosses the center without committing the first action. | The source was sampled every two frames at roughly two-pixel resolution. The test checks the first plateau, two reversals and the absence of accidental commits. |
| [Pull Up to Create](../src/registry/9.tsx) | Sampled the blue ring center every five frames over about 5.7 seconds. The hollow ring changes to a nib as the pull arms. | The two pulls use measured positions. The final settle is adapted to the local composer. |

## Playback and input

[Continuous gestures](../src/trajectory.ts) use a shared slope between neighboring samples. This avoids a stop at every sample while allowing a genuine change in direction. The playhead runs before Motion resolves transforms and limits a single elapsed step to 64 ms before applying the rate. A stalled browser may take longer to finish a pass.

[Discrete actions](../src/cues.ts) remember how much time remains before the next action across pause, visibility and speed changes. Pausing prevents the next action from firing. A spring that has already started can finish settling. Both helpers are included directly in the downloadable examples that use them.

Run the [browser suite](../README.md#verify) to check the input and playback contracts. The [motion clock](../tests/motion-clock.spec.ts), [navigation](../tests/precision.spec.ts), [activity](../tests/activity-scene.spec.ts) and [metal](../tests/metal-scene.spec.ts) tests check specific positions, direction changes, interrupted gestures and resume behavior. The tests do not fetch source footage or repeat the visual measurements.
