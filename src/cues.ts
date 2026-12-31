import { useLayoutEffect as useCueEffect, useRef as useCueRef } from "react";

// Absolute cue times in milliseconds. Remember the next cue and its remaining
// gap on pause, visibility changes and rate changes. Sleep between actions.
export function useDemoCues(
  enabled: boolean,
  speed: number,
  loop: number,
  cues: ReadonlyArray<readonly [number, () => void]>,
) {
  const latest = useCueRef(cues);
  const cursor = useCueRef({ index: 0, remaining: cues[0][0] });
  useCueEffect(() => {
    latest.current = cues;
  });
  useCueEffect(() => {
    if (!enabled || speed <= 0) return;
    const clock = cursor.current;
    let due = performance.now() + clock.remaining / speed;
    let timer = 0;
    function schedule() {
      timer = window.setTimeout(tick, Math.max(0, due - performance.now()));
    }
    function tick() {
      const now = performance.now();
      if (now + 0.5 < due) return schedule();
      const items = latest.current;
      const [at, fire] = items[clock.index];
      clock.index = (clock.index + 1) % items.length;
      const gap = items[clock.index][0] - at + (clock.index === 0 ? loop : 0);
      // After a blocked frame, never burst through a series of rapid clicks.
      due = Math.max(due + gap / speed, now + (gap / speed) * 0.75);
      schedule();
      fire();
    }
    schedule();
    return () => {
      clearTimeout(timer);
      clock.remaining = Math.max(0, (due - performance.now()) * speed);
    };
  }, [enabled, speed, loop]);
}
