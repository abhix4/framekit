# Effects and mixed input

I sampled six frames spaced across each of the following public clips. The second column describes the visible behavior. The last column specifies the design choices in Framekit. All durations in that column are implementation values at 1×. Precise response to touch, spring coefficients and source app code cannot be recovered from these samples.

| Framekit component and related shot | Observed | Interaction in Framekit |
| --- | --- | --- |
| [Interactive Globe](https://60fps.design/shots/shop-3d-snow-globe-spin-look-around-animation) | Objects on a globe change position and visibility with rotation. | Original dot map, longitude drag, momentum with a 480 ms exponential decay constant, keyboard rotation in 0.18 radian steps. The continents are stylized. |
| [3D Icon Switcher](https://60fps.design/shots/ahead-app-icon-switch-3d-animation) | The icon face and the label of its finish change together. | Four faces rotate in 90° steps over 650 ms, including a brief tilt. Arrow buttons and horizontal swipe select a finish. |
| [Fluid Onboarding](https://60fps.design/shots/plasma-feature-onboarding-value-props-swipe-interaction) | A savings summary gives way to sequential explanatory screens. | A compact three-step sequence moves the copy through a fade and a 24 px entrance. The columns stagger by 17 ms. |
| [Voice Assistant Orb](https://60fps.design/shots/monogram-tap-and-hold-mic-liquid-blur-pulse-interaction) | The voice control sits beneath the conversation with a soft wash behind it. | Hold for two 1440 ms ripples offset by half a period, a breathing core and a waveform. The microphone is decorative and no recording occurs. |
| [Interactive Map Pins](https://60fps.design/shots/instagram-reels-on-maps-interaction) | Markers on a map lead into a focused media view. | Three focusable map pins recenter the illustrated map and reveal local place information. No geolocation service or video is needed. |
| [Image Trail](https://60fps.design/shots/snapseed-intro-photos-hover-effect) | Overlapping, rotated prints shift in relation to one another. | After 26 design pixels of travel, the next original vector landscape enters over 340 ms. Keep at most four on the stage. |
| [Physics Playground](https://60fps.design/shots/retro-year-in-photos-bubble-drop-interaction) | Circular thumbnails fall, collide and scatter. | Eight colored disks have gravity, boundary restitution and three collision passes per frame. Toss a bubble or click the background to scatter. |
| [Liquid Glass Menu](https://60fps.design/shots/quartr-selection-liquid-glass-pulse-interaction) | Selection feedback travels between rows within a compact group. | A 37 px lens moves over a frosted background. Its spring uses stiffness 390 and damping 25. |
| [Expandable Music Player](https://60fps.design/shots/apple-music-player-controls-collapse-interaction) | Transport controls recede to make room for the track list. | A reversible 74–194 px player repositions the artwork, title and play button while preserving the audio element. An original 16-second instrumental is bundled. |

The last example accepts a replacement track via the src prop. Automatic demonstration toggles layout only. Listening requires explicit playback. Backgrounding the tab or scrolling away pauses the track.
