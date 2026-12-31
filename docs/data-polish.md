# Interaction review for charts and controls

The [reference inventory](data.md) records the original sample clips and measurements. These notes cover the revised behavior. The sample data, artwork and gestures are local to Framekit.

## Vitals and activity

In [Health Insights Vitals](https://60fps.design/shots/health-insights-vitals-chart-horizontal-scroll-interaction), four blue readings appear on a shared baseline, expand and settle, then separate vertically. I sampled every second frame of the 60 fps clip. In a 420 × 312 px crop the first dots appear around frame 24, reach 31–33 px across near frames 30–32 and settle to 24–25 px by frame 44. Around frame 48 the readings start moving apart. The rightmost one moves up from y = 166 px, reaches y = 113 px around frame 62 and returns to about y = 117 px by frame 76. These are estimates based on color thresholds in the resized crop.

Framekit adapts this motion to a seven-day line chart. The points pulse and move when switching weeks. Scrubbing adds continuous readings between samples. The curve, marker and displayed value use the same cubic interpolation, with limited slopes to avoid extra peaks. Releasing the pointer snaps to a day. Cancellation returns to the starting selection. The date control and Page Up or Page Down change weeks.

[Activity Rings](https://60fps.design/shots/health-activity-rings-summary-animation) uses the previously measured 937 ms sweep, 18 ms offsets and fitted cubic easing. A shared clock drives the arcs and their caps, including while replaying backwards. Drag left to inspect progress and release to finish. The dark tile and higher sample targets remain design choices.

## Other changes

- The sleep score uses three rounded annular segments and a synchronized count. The storage chart moves the selected wedge radially and supports dragging, keyboard selection and Escape.
- The steps graph supports scrubbing and animates its readout. The gauge derives the description, number, path and pointer from the same moving value. Holding the counter buttons accelerates repeated changes.
- The waveform scrolls from an elapsed clock and simulated samples. It never requests microphone access. The contribution grid supports dragging and arrow keys. Delivery checkpoints pulse as the status changes.
- The widget pages respond to release velocity and resist dragging past the ends. The duration picker projects a flick onto bounded five-minute intervals. The time dial couples its ticks to the current selection.
- The personality picker follows the drag through a looping carousel. Original faces blink and track the pointer. The date strip transitions event details, the emoji tray accepts keyboard navigation and the color wheel travels the shorter arc.
- In [Toss OTP](https://60fps.design/shots/toss-otp-successful-animation), a wide blue fill contracts around frames 230–240 and rebounds around frames 250–260. The completion sequence adapts that rhythm to six digits and can be interrupted. The check indicates a complete entry only.
- The form reverses direction when stepping back and celebrates completion. The range control adds a value callout and cancellation handling. City search highlights matches and respects composition input.

## Checks and limits

The [browser tests](../tests/data-polish.spec.ts) exercise curve tracking and snapping, dragging rings outside the tile, storage focus, rapid wheel changes and interrupted OTP completion. All five passed in an isolated Chromium harness at 1.55× stage scale. A separate 13-position probe compared the marker with the SVG path using browser geometry and found less than 0.001 SVG unit of vertical error in the sampled positions. This checks internal alignment. The public clips were sampled for timing and behavior. Exact visual overlays, physical touch latency and sustained frame rates on devices remain unverified.
