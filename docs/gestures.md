# Gesture, navigation and control review

## Evidence and limitations

The table covers 30 live examples, including 24 visual references sampled from public 60fps gallery recordings. I inspected stills across each clip and cropped key regions of the X, Claude and ChatGPT videos. The frame rates are encoded metadata from ffprobe. Several are 15 fps. The site name gives no guarantee of the recording rate.

Screen dimensions, device assets, sample data and surrounding navigation differ by design. Durations, thresholds and springs in the source are implementation choices. No recording establishes hidden touch velocity, a true gesture threshold or exact spring coefficients. Original explorations have no close reference identified. Pixel equivalence and exact motion timing remain unverified.

## Motion observations

- **X**. Across the first complete pair of swipes, saturated pixels in the left action region are visible at approximately 2.18–3.03 seconds. The right action follows at 3.30–3.73 seconds. At 2.9 seconds, the orange share glyph sits halfway across the exposed track. At 3.7 seconds the blue heart is on the opposite side. The exposed area occupies about a fifth of the screen and the white circle about a tenth. At rest the sample is 284 CSS px wide. Its scripted travel is 57 and 61 px and its action circles are 30 px wide. Live input uses bounded resistance, then a spring return. Releasing before 48 px cancels the change at the default setting.
- **Claude**. At 1.3 seconds the label appears between the last two destinations above the pill. The destination icons stay on a fixed baseline. The sample keeps the bubble separate from the sliding shape and hides it on release. The background screen transition is outside the component.
- **ChatGPT**. The sampled blue indicator is visible during two pulls, roughly 0.22–2.22 and 3.48–5.40 seconds. At 1.5 seconds the pen appears inside a filled circle above the composer. The sample grows an SVG stroke before revealing the glyph. The vertical gesture remains bounded while the composer lifts slightly.
- **Opal**. The 4 second recording is encoded at 15 fps. It progresses from an idle prompt through holding text and an illuminated advancing edge to a check. The sample uses an explicit timer so the confirmation remains interruptible even under reduced motion.

## Reference map

| Component | Reference and encoded duration | Observed cue | Implementation choice |
| --- | --- | --- | --- |
| Swipe Reaction Picker | [X](https://60fps.design/shots/x-post-swipe-gesture-reactions-interaction) · 8.42 s · 60 fps | A rightward pull uncovers Share at the left. The other direction reveals an outlined heart. | Separate icon tracks on both sides. The text, account and local counts belong to the sample. |
| Liquid Tab Bar | [Airbnb](https://60fps.design/shots/airbnb-tactile-tab-button-interaction) · 6.50 s · 60 fps | The selected capsule depresses under compact travel filters. | A draggable lens joins four icon destinations. Different proportions, color and spring. |
| Long Press Navigation | [Claude](https://60fps.design/shots/claude-bottom-nav-title-long-press-drag-animation) · 8.73 s · 60 fps | A black name bubble follows the moving selection above four icons. | Press for 360 ms at 1×, slide to another destination and release. The destinations are original. |
| Pull Up to Create | [ChatGPT](https://60fps.design/shots/chatgpt-new-chat-drag-up-gesture-animation) · 5.73 s · 60 fps | The indicator above the composer fills with blue and reveals the new chat glyph. | A square pen replaces the ring above 53 logical px. A local heading change represents a new chat. |
| Swipe to Delete | [Clear](https://60fps.design/shots/clear-swipe-right-to-check-interaction) · 3.15 s · 60 fps | Pulling past a task changes its action color before the row disappears. | A leftward mail swipe offers partial reveal, delete or undo. Source shows completion, not deletion. |
| Pull to Refresh | [Wise](https://60fps.design/shots/wise-pull-to-refresh-pattern-animation) · 2.95 s · 60 fps | Pulling down uncovers an orange pattern above the account summary. | Synthetic balance, radial stripes and a rotating refresh glyph. |
| Long Press Menu | [Unsplash](https://60fps.design/shots/unsplash-long-press-actions-interaction) · 6.07 s · 60 fps | Three white action buttons emerge above an image on hold. | Choose by horizontal drag or activate the action buttons directly. |
| Drag to Reorder | [Threads](https://60fps.design/shots/threads-media-drag-to-arrange-interaction) · 5.83 s · 60 fps | Items in a media tray make space as one entry is dragged. | Reoriented as a vertical track queue. Keyboard reordering uses the arrow keys. |
| Pinch to Zoom | [Photos](https://60fps.design/shots/apple-photos-pinch-to-zoom-interaction) · 10.08 s · 60 fps | A two-finger zoom changes the size and density of visible photos. | Magnification of a single original vector landscape. No grid reflow. |
| Swipe to Confirm | [CRED](https://60fps.design/shots/cred-swipe-to-pay-interaction) · 10.63 s · 60 fps | A circular handle travels along a payment track and the confirmation appears. | The inline check replaces a full-screen completion view. No actual transfer. |
| Flick to Dismiss | [Swypn](https://60fps.design/shots/swypn-left-right-card-swipe-interaction) · 14.53 s · 60 fps | A tilted picture separates from a card stack during a lateral toss. | A note with a velocity-sensitive threshold can leave in any direction. |
| Drag to Select | Original exploration | — | Painting and erasing use the state of the first cell and interpolate across skipped cells. |
| Floating Dock | [Swiggy](https://60fps.design/shots/swiggy-instamart-curve-swipe-bottom-navigation-interaction) · 5.58 s · 60 fps | Center emphasis and smaller neighbors distinguish the selected item in a bottom strip. | A horizontal app dock responds to hover, focus and tap with proximity magnification. |
| Morphing Navbar | [Circle](https://60fps.design/shots/circle-menu-dropdown-morph-interaction) · 6.92 s · 60 fps | The floating container changes dimensions as menu choices appear. | An opening and closing pill carries the selected destination. |
| Elastic Sidebar | Original exploration | — | The rail preserves icon positions while text compresses behind the clipped edge. |
| Radial Menu | [Bevel](https://60fps.design/shots/bevel-fab-icon-rotate-menu-pop-interaction) · 4.43 s · 60 fps | A floating plus rotates and exposes quick actions. | Five icons fan into a semicircle in place of a grid. |
| Sliding Tabs | [X](https://60fps.design/shots/x-tabs-text-morph-swipe-interaction) · 9.08 s · 60 fps | A thin underline follows selection across a row of icon tabs. | Labels stay visible to aid discovery. Keyboard navigation wraps. |
| Dynamic Island | Original exploration | — | An expanding battery pill reveals three device charge arcs with independent start times. |
| Expanding Search | [Google](https://60fps.design/shots/google-ai-mode-search-morph-interaction) · 6.98 s · 60 fps | A compact search surface transitions to an input and secondary options. | The button widens into a live search over a small sample of collections. |
| Gesture Navigation | [Apple Games](https://60fps.design/shots/apple-games-header-carousel-swipe-interaction) · 8.87 s · 15 fps | A swipe changes the featured carousel image. | Three vector prints snap according to displacement and velocity. |
| Animated Breadcrumbs | Original exploration | — | On navigation each crumb grows from zero width. The folder row links to the next level. |
| Hold to Confirm | [Opal](https://60fps.design/shots/opal-hold-to-commit-button-interaction) · 4.00 s · 15 fps | A horizontal glow leads a light fill and a checkmark finishes the action. | Set to a 1.22 s hold at 1×. Pointer release and keyboard release can both cancel. |
| Slide to Unlock | [CRED](https://60fps.design/shots/cred-swipe-unlock-bg-scale-interaction) · 3.20 s · 15 fps | A lock moves across a green track, then the surrounding interface transitions. | The completed state stays in the same track for quick relocking. |
| Magnetic Button | Original exploration | — | The arrow follows a smaller relative motion inside the magnetic disc. |
| Morphing Button | [Family](https://60fps.design/shots/family-button-to-sheet-button-morph-interaction) · 3.60 s · 60 fps | A wallet action expands to a different confirmation surface. | The sample explores the inverse shape change, collapsing a bookmark into a busy state. |
| Liquid Toggle | Original exploration | — | Pressure widens the thumb, drag changes the track color and release snaps to a side. |
| Elastic Slider | [ChatGPT](https://60fps.design/shots/chatgpt-model-intensity-slider-interaction) · 11.67 s · 60 fps | A round thumb follows the filled portion of a thick blue control. | Continuous volume with bounded values and elastic overscroll instead of stepped intensity. |
| Segmented Control | [Dropset](https://60fps.design/shots/dropset-subscription-tabs-switch-interaction) · 3.68 s · 60 fps | Subscription changes update the selected tab and price. | The selected segment moves and the incoming price clears from a slight blur. |
| Animated Checkbox | [Quartr](https://60fps.design/shots/quartr-preferences-checkbox-pulse-interaction) · 7.60 s · 15 fps | A preferences row pulses as its selection changes. | A line and a check draw in tandem on the selected task. |
| Stepper | [Runmo](https://60fps.design/shots/runmo-days-counter-interaction) · 10.00 s · 60 fps | Counter digits blur and move vertically between minus and plus controls. | The sample rolls the value in the direction of the change. Bounds are 0–99. |

## Interaction review

I reviewed the initial, animated and post-input states of all 30 examples in a standalone Chromium fixture at a 320 × 240 CSS px stage. I tested pointer interactions across the collection, including a held selection, canceled and completed slides, a two-row reorder, a sideways flick and short and sustained holds. Zoom was exercised with its accessible button. A physical two-finger gesture still needs device validation.

The first reorder pass dropped capture after crossing a row boundary. Capturing on the stationary list fixed it. Now the first track can travel to the last position in a single gesture. The first review also found a restore label visible through the note and misaligned balance text. Both were corrected. The components use local state to avoid triggering external actions.

The browser tests in `tests/gestures.spec.ts` cover the ten flagship interactions and regression cases for reorder, swipe confirmation and press duration. Run the tests against a running production build for reproducible results.

## Flagship visual audit

The initial ten previews fit the 320 × 240 specimen in the Chromium review. A second pass sampled the animated state at about 900 ms. The intent of this audit is to distinguish visible interaction behavior from visual differences that would matter in a frame comparison.

| Interaction | Visible continuity | Differences requiring a reference-specific pass |
| --- | --- | --- |
| Swipe Reaction Picker | Horizontal post movement and independent edge icons | Replaced the source post and media with a short text card. The two action glyphs, colored sides and spacing were adjusted after a closer look. |
| Liquid Tab Bar | Selection stays aligned with the tapped destination. | The travel filter reference uses separate category chips. The preview uses one draggable lens in a bottom rail. |
| Activity Rings | Rounded arc endpoints and arrows above the tracks | Dark ground, different progress values and a rewind action. |
| Rotary Dial | Indexed radial motion, metal face and synchronized value | The label sits below the knob and the rim uses exposed ticks. |
| Long Press Navigation | Floating caption and pill over four stationary destinations | Original icons. The final adjustment lets both the pill and caption move between stops. |
| AI Thinking Animation | A quill traces the document lines. | One status label replaces the changing source text. |
| Wallet Card Stack | Layered cards fan and occlude one another. | Payment cards in saturated colors replace abstract metallic cards. Pointer selection is an extension. |
| Scrubbable Chart | Data selection updates the highlighted sample. | The original uses discrete measurements and horizontal scrolling. The sample adds a line and a scrub guide. |
| Shared Element Card Expansion | The score and orbital details persist across size changes. | Inline card expansion replaces full-screen navigation. |
| Pull Up to Create | Ring appears above the input and resolves into a pen. | The sample is a local state transition with no chat service. |

The adapted layouts are unsuitable as pixel-diff baselines against unmodified phone recordings. Test coordinate precision against a matched crop and viewport before treating any of these as frame-accurate reproductions.
