# Motion specifications

The live source is authoritative for each example. The catalog reads defaults directly from each file. See [the timing measurements](gesture-timing.md) and [the reference index](inspiration.md) for observations and timing decisions, including deviations from source recordings.

## Coordinates and input

The standard preview scales a centered 320 × 240 surface uniformly inside its tile. Five phone layouts fit the device artwork separately. Direct-manipulation controls use their rendered bounding rectangles to convert coordinates. Normalized progress and fixed distances in design pixels describe different parts of a gesture. To compare a drag to a recording, match its relative displacement before comparing release timings.

## Timing and physics

Playback uses 1× by default with a selectable range from 0.25× to 2×. Time-based examples divide intervals by the speed factor. For a spring with fixed mass, the usual scaling is stiffness times speed squared and damping times speed. That preserves the damping ratio. Speed affects demonstrations and motion, independent of the music player's audio rate.

- The swipe example uses 48 design pixels before committing an action. Release early to cancel. The X sample informed the direction, relative exposure and icon placement.
- The wallet uses a 40 px nominal threshold, stiffness 230, damping 23 and unit mass. Swipe release and a plain tap have distinct paths.
- The activity arcs fit a measured normalized time series. The editable progress tuple lets you use different end values. See [ring measurements](data.md) for the fitting method.
- The gallery suspends demonstrations outside the viewport and while the document is hidden. MotionConfig honors the platform preference and the preview shortens CSS animation cycles in reduced-motion mode. Some changes, such as text replacement, remain visible.

## Review procedure

Compare the preview and source at a common scale. Align the visible start event, then inspect onset, intermediate position, peak and settling. For a deterministic recording, check 0%, 10%, 25%, 50%, 75%, 90% and 100% plus any overshoot. Check reverse, cancellation, fast repeats and release beyond the stage separately. Treat a one-frame timing or two-pixel geometry budget as a target only with calibrated source scale and known timebase. Browser smoke tests alone do not satisfy that measurement.
