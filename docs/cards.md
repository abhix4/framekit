# Card, loading and feedback interactions

The table links to public [60fps](https://60fps.design/?ref=toools) examples. “Clip” means selected video frames were reviewed. “Theme” means the public gallery title and interaction type informed the design. Rows marked “Original” use a general interaction pattern.

All artwork, text and sample data in these components are local to Framekit. Timings are design estimates tuned for the 320 × 240 preview. The interval is the default cycle length or time between demo actions at 1× speed. It does not represent a measurement of the reference clip. Spring settling time varies with the controls.

| Component | Inspiration | Interval | Framekit behavior |
| --- | --- | --- | --- |
| AI Thinking Animation | [Claude](https://60fps.design/shots/claude-reflect-loading-animation) · Clip | 3.1 s | A quill follows three strokes inside a square tile. The shimmer replaces changing status lines. |
| Wallet Card Stack | [Plasma](https://60fps.design/shots/plasma-platinum-card-stack-reveal-animation) · Clip | 2.3 s | Three payment cards fan out in a wallet. A horizontal swipe changes the top card. |
| Shared Element Card Expansion | [Peaks](https://60fps.design/shots/peaks-card-scale-morph-interaction) · Clip | 2.2 s | A sleep score stays centered as orbital icons turn and the summary expands. |
| Pattern Reveal | [Claude](https://60fps.design/shots/claude-artifact-pattern-fade-reveal-loading-animation) · Clip | 2.6 s | A radial wave of dots surrounds the document. Tap to reverse the wave. |
| Radar Scanner | [Pour](https://60fps.design/shots/pour-finding-devices-nearby-animation) · Clip | 3.6 s | A rotating radar sweep locates nearby signals. Tap for a 1.35 s sweep. |
| Orbital Loader | Original | 2.6 s | Three electrons travel along staggered elliptical paths. |
| Morphing Shapes | [DTD Sounds](https://60fps.design/shots/dtd-sounds-sun-morph-screensaver-animation) · Theme | 1.04 s | A radial polygon interpolates between four silhouettes over 780 ms. |
| Waveform Loader | Original | 0.82–1.18 s | Each bar pulses on a slightly different cycle. |
| Skeleton Reveal | [Wabi](https://60fps.design/shots/wabi-soothing-loading-fade-reveal-animation) · Clip | 2.1 s | A shimmer gives way to an illustrated article with a staggered blur fade. |
| Particle Loader | [Ahead](https://60fps.design/shots/ahead-rotating-particle-dumbbell-empty-state-animation) · Theme | 3 s | A rotating particle field shifts between a spiral and concentric rings. |
| Progress Capsule | [Edits](https://60fps.design/shots/edits-share-video-progress-animation) · Theme | 4 s | A progress capsule reveals a contrasting label and holds completion for 1.4 s. The initial sample starts at 37%. |
| Breathing Orb | [Google Gemini](https://60fps.design/shots/google-gemini-loader-animation) · Clip | 6 s | An orb replaces the star. An independent 8 s color rotation crosses each breath cycle. |
| Swipe Stack | [Swypn](https://60fps.design/shots/swypn-left-right-card-swipe-interaction) · Clip | 2.1 s | Illustrated destinations replace food photos. A directional flick releases the top card. |
| Expanding Card | [Trackables](https://60fps.design/shots/trackables-card-morph-to-screen-interaction) · Clip | 2.3 s | The pulse icon shifts into an expanded heart rate history. |
| 3D Flip | [Lost Post](https://60fps.design/shots/lost-post-3d-card-flip-interaction) · Clip | 2.4 s | An airmail postcard turns in 3D to reveal a personal message. |
| Holographic Card | [Revolut](https://60fps.design/shots/revolut-card-ready-animation) · Theme | 1.68 s | A foil membership pass tracks pointer position and tilts to catch highlights. |
| Parallax Card | Original | 1.6 s | The sun, ridge layers and trees move at different speeds. |
| Draggable Card | [Longevity](https://60fps.design/shots/longevity-deck-swipe-cards-down-stack-interaction) · Theme | 1.64 s | An elastic sticky note returns to its pin after a drag. |
| Folding Card | Original | 2.25 s | A boarding pass opens along a perforation. |
| Notification Stack | [Methods](https://60fps.design/shots/methods-notifications-pop-animation) · Theme | 2.3 s | Three overlapping notifications open in a staggered sequence. |
| Success Checkmark | [CRED](https://60fps.design/shots/cred-voucher-claimed-tap-interaction) · Theme | 2.4 s | Two expanding rings frame a 380 ms checkmark stroke. |
| Error Shake | [Plasma](https://60fps.design/shots/plasma-button-color-error-animation) · Theme | 2.85 s | The button shakes for 350 ms and displays an error for 1.6 s. Payment is simulated. |
| Streak Celebration | [Opal](https://60fps.design/shots/opal-streak-animation) · Theme | 1.8 s | A flame flares while the day count and weekly markers advance. |
| Reaction Burst | [Threads](https://60fps.design/shots/threads-custom-reactions-preview-animation) · Theme | 1.9 s | The selected emoji floats above the reaction strip in five staggered copies. |
| Confetti Button | [Instagram](https://60fps.design/shots/instagram-celebrate-reel-views-confetti-pop-animation) · Theme | 2.2 s | Forty-six particles tumble on separate arcs. |
| Animated Toast | [Duolingo](https://60fps.design/shots/duolingo-copy-link-toast-bounce-interaction) · Theme | 2.8 s | A toast confirms clipboard access or reports a failure. Automatic previews simulate success. |
| Like Interaction | [Duolingo](https://60fps.design/shots/duolingo-like-feed-heart-pop-animation) · Theme | 1.45 s | A heart and ten sparks pop as a counter rolls over. |
| Bookmark Animation | [X](https://60fps.design/shots/x-swipe-to-like-and-bookmark-interaction) · Theme | 1.9 s | Tap a miniature page to toggle its ribbon bookmark. |
| Achievement Unlock | [Opal](https://60fps.design/shots/opal-tap-to-reveal-gem-interaction) · Theme | 2.5 s | A faceted gemstone turns into the next achievement. |
| Undo Snackbar | [Cobot](https://60fps.design/shots/cobot-toast-expand-shrink-interaction) · Theme | 2.4 s | An email row contracts into a snackbar with an undo button. The data stays local. |

## Controls

- Use Enter or Space on the focused button to try each interaction. Wallet Card Stack and Swipe Stack also respond to the left and right arrow keys.
- The wallet advances after 40 px of horizontal movement. Swipe Stack advances after 44 px or a flick faster than 440 px/s. Change the distance with `threshold`.
- Components with `info.spring` expose stiffness, damping and mass in that order. The speed multiplier scales stiffness quadratically and damping linearly to maintain the damping ratio.
- Pass `active={false}` to pause loops and stop scheduling demo actions. An in-progress spring can finish moving to its destination.

