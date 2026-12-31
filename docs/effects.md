# Effects and mixed input

These are original interactive pieces built from the motion ideas below. Six frames spaced across each public clip informed the first review. The second pass looked more closely at the photos, finishes, menu and player at half-second intervals. Coefficients and event thresholds in the last column are choices for this library. The recordings do not expose the original touch events or source code.

| Component and reference | Observation | Current implementation |
| --- | --- | --- |
| [Interactive Globe](https://60fps.design/shots/shop-3d-snow-globe-spin-look-around-animation) | Objects move in and out of view as the globe rotates. | A custom globe projects 4,400 geographic samples, seven stations and raised routes. The arc is visible behind the limb only when it projects beyond the sphere. Yaw and tilt use time-weighted release velocity. Integrating exponential decay over each frame gives a 470 ms time constant. Holding still for 95 ms cancels the throw. |
| [3D Icon Switcher](https://60fps.design/shots/ahead-app-icon-switch-3d-animation) | On a dark phone, the central finish stays sharp while its neighbors recede and blur. | Four finishes orbit through the center. Depth, angle and softness follow one fractional index. Taps, swipes and arrow keys select a finish. A flick projects the last 115 ms of velocity with a cap of 0.65 slot. The icon is Framekit's mark. |
| [Fluid Onboarding](https://60fps.design/shots/plasma-feature-onboarding-value-props-swipe-interaction) | A savings summary gives way to explanatory screens. | The drag coordinates 16 columns, the copy and a stretching page marker. Columns have direction-dependent timing but share exact endpoints. A release at 46 design pixels or above 550 pixels per second advances a step. |
| [Voice Assistant Orb](https://60fps.design/shots/monogram-tap-and-hold-mic-liquid-blur-pulse-interaction) | Holding the voice control produces a diffused wash of color. | Two soft shapes move in opposite directions behind a lit core. Touch attracts the surface and center at different rates. Seven bars derive from one looping phase. No microphone access is involved. |
| [Interactive Map Pins](https://60fps.design/shots/instagram-reels-on-maps-interaction) | Selecting a map marker brings a media item into focus. | Three pins zoom and recenter the map. Swipe the detail card, press its arrow, or use the keyboard to travel between places. The illustrated city, pins and place data are local. |
| [Image Trail](https://60fps.design/shots/snapseed-intro-photos-hover-effect) | Overlapping photo prints move slightly relative to their neighbors. | The travel direction determines the angle and origin of each new illustrated print. The final three return to a fan after 690 ms at normal speed. The default spacing is 39 design pixels. A bounded five-print history and cached geometry avoid regenerating the terrain on pointer moves. |
| [Physics Playground](https://60fps.design/shots/retro-year-in-photos-bubble-drop-interaction) | Circular thumbnails fall, collide and scatter. | Eight icon discs use fixed 1/180 s simulation steps. Mass scales with area. Contacts transfer angular momentum, with a separate friction limit at the floor. Off-center grabs retain their offset. Tap one disc to launch it, or the empty space to scatter the group. |
| [Liquid Glass Menu](https://60fps.design/shots/quartr-selection-liquid-glass-pulse-interaction) | A soft selection pulse travels between rows. | Press to lift the selection. The dragged mask contains an aligned copy of the labels. Speed stretches the mask. Releasing commits the row and emits a pulse. Cancellation springs back to the previous selection. |
| [Expandable Music Player](https://60fps.design/shots/apple-music-player-controls-collapse-interaction) | Transport controls recede to make room for the track list. | Pull the cover up or down. A single phase positions the artwork, metadata, transport and play button. The seek display follows the audio clock, and the layout can reverse without restarting the track. Framekit uses one original recording. |

The native audio element accepts a replacement track through the src prop. Demonstration mode changes the player layout silently. Listening requires explicit playback. Hiding the player or switching tabs pauses the track.

## Transition checks

The inventory in [data.md](data.md) describes the source clips. The transition group now handles several additional cases.

- In the asset list, the selected row travels upward while the others separate. The chart grid, line and shaded fill enter in sequence. In the weather card, the sky and text resolve at different times.
- The theme reveal starts from the contact point. The map zoom traces the route into the pin and marks arrival with a pulse.
- The art viewer animates the crop rectangle and preserves the artwork’s aspect ratio. Closing during entry reverses the running animation. The phone test opens, interrupts and reopens the viewer at 390 × 844.
- The transaction sheet, scrim and underlying balance track one displacement. The touch test asks the sheet to follow 54 design pixels within two screen pixels, then cancels and verifies a second drag can dismiss it.
- The focus rows close from the bottom. Pulling the boarding pass drives the cover, ticket details, plane and barcode. A new gesture can reverse the animation.
- Five metallic plates replace the earlier four-card fan. The [Plasma reference](https://60fps.design/shots/plasma-platinum-card-stack-reveal-animation) shows strong foreshortening, different angles at each depth and a moving reflection. The revised example staggers its hinges by 6.4% of the scrub distance and sweeps a highlight across each plate.

[Continuity tests](../tests/continuity.spec.ts) measure interaction behavior in Chromium. A coordinate assertion measures how closely Framekit follows the test input. It cannot establish the maximum visual error against a reference clip.
