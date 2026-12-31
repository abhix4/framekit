import { useLayoutEffect as usePathEffect, useRef as usePathRef } from "react";
import {
  frame as pathFrame,
  cancelFrame as cancelPathFrame,
} from "motion/react";

// Sample a continuous drag from measured time/position pairs. A shared
// tangent at each sample avoids braking at every key. Reverse only at extrema.
export function gestureAt(points: readonly number[][], time: number, axis = 1) {
  let i = 0;
  while (i < points.length - 2 && time > points[i + 1][0]) i++;
  const a = points[i],
    b = points[i + 1];
  const dt = b[0] - a[0];
  const slope = (j: number) =>
    (points[j + 1][axis] - points[j][axis]) / (points[j + 1][0] - points[j][0]);
  const tangent = (j: number) => {
    if (j <= 0 || j >= points.length - 1) return 0;
    const left = slope(j - 1),
      right = slope(j);
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
  };
  const t = Math.max(0, Math.min(1, (time - a[0]) / dt)),
    u = 1 - t;
  return (
    a[axis] +
    (b[axis] - a[axis]) * t * t * (3 - 2 * t) +
    dt * u * t * (u * tangent(i) - t * tangent(i + 1))
  );
}

// Write before Motion resolves transforms, so contact and artwork reach the
// same display frame. A direct grab can discard the interrupted script.
export function useGesturePlayback(
  running: boolean,
  speed: number,
  period: number,
  draw: (elapsed: number, delta: number) => void,
) {
  const phase = usePathRef(0);
  const callback = usePathRef(draw);
  usePathEffect(() => {
    callback.current = draw;
  });
  usePathEffect(() => {
    if (!running || !speed) return;
    let last = performance.now();
    function tick({ timestamp }: { timestamp: number }) {
      const dt = Math.max(0, Math.min(timestamp - last, 64)) * speed;
      last = timestamp;
      phase.current = (phase.current + dt) % period;
      callback.current(phase.current, dt);
    }
    pathFrame.update(tick, true);
    return () => cancelPathFrame(tick);
  }, [running, speed, period]);
  return () => {
    phase.current = 0;
  };
}
