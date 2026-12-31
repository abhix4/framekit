"use client";
import { useRef, useState, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { gestureAt, useGesturePlayback } from "../trajectory";
import { House, Compass, Heart, UserRound } from "lucide-react";

export const info = {
  hint: "Tap or drag between tabs",
  description:
    "A raised glass lens refracts the icons under your finger. It stretches with motion, resists the ends and springs into its final slot.",
  accent: "#007aff",
  category: "Navigation",
  spring: [500, 33, 1],
};
const icons = [House, Compass, Heart, UserRound];
const labels = ["Home", "Explore", "Saved", "Profile"];
const slot = 68;
const nearest = (x: number) => Math.max(0, Math.min(3, Math.round(x / slot)));
const tab = {
  display: "grid",
  justifyItems: "center",
  alignContent: "center",
  width: slot,
  height: 56,
  gap: 3,
  fontSize: 10.5,
  fontWeight: 600,
  letterSpacing: "-.025em",
  lineHeight: 1.15,
};
function Mark({ i, filled = false }: { i: number; filled?: boolean }) {
  const Icon = icons[i];
  return (
    <>
      <Icon
        size={22}
        strokeWidth={2.1}
        fill={filled && i !== 1 ? "currentColor" : "none"}
      />
      {labels[i]}
    </>
  );
}
// Observed changes in button depth occur near frames 10, 110, 219 and
// 347 in the 60 Hz tactile tabs clip. The last return is a sliding gesture.
const touches = [
  [144, 247, 1],
  [1808, 1940, 2],
  [3611, 3722, 3],
];
const returning = [
  [5410, 3],
  [5510, 2.96],
  [5600, 2.74],
  [5675, 2.26],
  [5734, 2.14],
  [5828, 1.91],
  [5890, 1.35],
  [5985, 0.56],
  [6060, 0.13],
  [6118, -0.068],
  [6190, -0.029],
];
const period = 6500;
const bound = (v: number, magnitude: number) =>
  Math.max(-magnitude, Math.min(magnitude, v));
type Finger = {
  id: number;
  start: number;
  at: number;
  last: number;
  vx: number;
  drag: boolean;
};
function locate(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const px = slot * (((e.clientX - r.left) * 4) / r.width - 0.5);
  const edge = Math.max(0, Math.min(slot * 3, px));
  return edge + 10 * Math.tanh((px - edge) / 14);
}
export default function LiquidTabBar({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  stiffness = 500,
  damping = 33,
  mass = 1,
}: {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
} = {}) {
  const reduced = useReducedMotion();
  const [selected, select] = useState(0);
  const [manual, setManual] = useState(false);
  const pointer = useRef<Finger | null>(null);
  const x = useMotionValue(0),
    pressure = useMotionValue(0),
    stretch = useMotionValue(0);
  const counter = useTransform(x, (v) => -v);
  const width = useTransform(() => 1 + pressure.get() * 0.163 + stretch.get());
  const height = useTransform(
    () => 1 + pressure.get() * 0.151 - stretch.get() * 0.49,
  );
  // Only the silhouette deforms with velocity. Type and symbols remain
  // optically registered beneath it at a uniform magnification.
  const magnification = useTransform(() => {
    const aligned = Math.cos((Math.PI * x.get()) / slot);
    return 1 + 0.133 * pressure.get() * aligned * aligned;
  });
  const correction = useTransform(() => magnification.get() / width.get());
  const vertical = useTransform(() => magnification.get() / height.get());
  const raised = useTransform(pressure, [0, 1], [0, 1]);
  const glint = useTransform(x, [-8, 3 * slot + 8], [-22, 20]);
  const dynamics = useRef({
    goal: 0,
    v: 0,
    pv: 0,
    stretchVelocity: 0,
    offset: 0,
    scripting: false,
    initial: 0,
  });
  const reset = useGesturePlayback(
    active && !reduced && (demo || manual),
    speed,
    period,
    (clock, delta) => {
      const body = dynamics.current;
      const finger = pointer.current;
      const auto = demo && !manual && !finger;
      if (auto && !body.scripting) {
        body.scripting = true;
        body.initial = x.get();
      }
      let pos = x.get(),
        depth = pressure.get(),
        strain = stretch.get();
      // Integrate in steps under 4.2 ms so travel, pinch and recoil arrive
      // together at 60/90/120 Hz. Pausing leaves all three velocities intact.
      const maxStep = Math.min(4, (900 * mass) / Math.max(1, damping));
      const steps = Math.max(1, Math.ceil(delta / maxStep));
      const h = delta / steps / 1000;
      const momentum = finger?.drag
        ? finger.vx *
          Math.exp(-Math.max(0, performance.now() - finger.last - 18) / 32)
        : 0;
      for (let step = 1; step <= steps; step++) {
        const t = (clock + period - delta * (1 - step / steps)) % period;
        let pushed = !!finger;
        let tracking = finger?.drag;
        let destination = body.goal;
        if (auto) {
          const tap = touches.find(([start, end]) => t >= start && t < end);
          pushed = !!tap || (t >= 5340 && t < 6190);
          tracking = t >= 5410 && t < 6190;
          if (tracking) destination = gestureAt(returning, t) * slot;
          else if (t >= 6190) destination = 0;
          else if (t >= touches[2][0]) destination = slot * 3;
          else if (t >= touches[1][0]) destination = slot * 2;
          else if (t >= touches[0][0]) destination = slot;
          else destination = body.initial;
          if (t > 600) body.initial = 0;
        }
        if (tracking) {
          if (finger) {
            body.offset *= Math.exp(-h * 43);
            pos = finger.at + body.offset;
            body.v = momentum;
          } else if (h > 0) {
            body.v = (destination - pos) / h;
            pos = destination;
          }
        } else {
          body.v +=
            (((destination - pos) * stiffness - body.v * damping) * h) / mass;
          pos += body.v * h;
        }
        body.pv += ((Number(pushed) - depth) * 750 - body.pv * 36) * h;
        depth += body.pv * h;
        const pull = Math.min(0.24, Math.abs(body.v) * 0.00032);
        body.stretchVelocity +=
          ((pull - strain) * 1040 - body.stretchVelocity * 43) * h;
        strain += body.stretchVelocity * h;
      }
      x.set(pos);
      pressure.set(depth);
      stretch.set(strain);
      if (auto) {
        const index = nearest(pos);
        if (index !== selected) select(index);
      } else if (
        !finger &&
        Math.abs(pos - body.goal) < 0.03 &&
        Math.abs(body.v) < 0.5 &&
        Math.abs(depth) < 0.001 &&
        Math.abs(strain) < 0.001
      ) {
        x.set(body.goal);
        pressure.set(0);
        stretch.set(0);
        body.v = body.pv = body.stretchVelocity = 0;
        setManual(false);
      }
    },
  );
  function interrupt() {
    dynamics.current.scripting = false;
    reset();
    setManual(!reduced);
  }
  function choose(i: number, velocity?: number) {
    pointer.current = null;
    interrupt();
    const body = dynamics.current;
    select(i);
    body.goal = i * slot;
    if (velocity !== undefined)
      body.v = bound(velocity, 520) / Math.max(0.5, speed);
    if (reduced) {
      body.v = 0;
      x.jump(body.goal);
      pressure.jump(0);
      stretch.jump(0);
    }
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary || pointer.current) return;
    const at = locate(e),
      offset = x.get() - at;
    pointer.current = {
      id: e.pointerId,
      start: at,
      at,
      last: e.timeStamp,
      drag: false,
      vx: 0,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    interrupt();
    const body = dynamics.current;
    // Catch a moving lens exactly where it is. A press on another
    // destination attracts it instead of snapping across the bar.
    const caught = Math.abs(offset) < slot * 0.53;
    body.goal = caught ? x.get() : nearest(at) * slot;
    if (caught) body.v = 0;
    if (reduced) x.jump(nearest(at) * slot);
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    const at = locate(e);
    if (!p.drag && Math.abs(at - p.start) < 2) return;
    const body = dynamics.current;
    if (!p.drag) {
      p.drag = true;
      body.offset = x.get() - p.start;
    }
    const dt = e.timeStamp - p.last;
    if (dt > 0) {
      const instant = bound((1000 * (at - p.at)) / Math.max(5, dt), 1800);
      // Stop carrying the old fling when the user reverses.
      const keep = instant * p.vx > 0 ? Math.exp(-dt / 23) : 0;
      p.vx = instant * (1 - keep) + p.vx * keep;
    }
    p.last = e.timeStamp;
    p.at = at;
    x.set(reduced ? nearest(at) * slot : at + body.offset);
  }
  function commit(e: PointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    const at = locate(e);
    const velocity = p.drag
      ? p.vx * Math.exp(-Math.max(0, e.timeStamp - p.last - 22) / 28)
      : 0;
    const aim = at + bound(velocity * 0.042, slot * 0.27);
    choose(nearest(aim), p.drag ? velocity : undefined);
  }
  function cancel(e: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id === e.pointerId) choose(selected, 0);
  }
  return (
    <div
      style={{
        padding: 6,
        borderRadius: 50,
        background: "linear-gradient(180deg,#fff,#fbfbfc)",
        boxShadow:
          "inset 0 0 0 1px white,0 1px 3px #13132412,0 7px 19px -5px #22242e28,0 22px 32px -18px #1d192824",
      }}
    >
      <div
        role="group"
        aria-label="Destinations"
        onPointerDown={start}
        onPointerMove={drag}
        onPointerUp={commit}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onKeyDown={(e) => {
          const i = Array.from(
            e.currentTarget.querySelectorAll("button"),
          ).indexOf(e.target as HTMLButtonElement);
          if (e.key === "Escape") {
            choose(selected, 0);
            return;
          }
          const next: Record<string, number> = {
            Home: 0,
            End: 3,
            ArrowRight: (i + 1) % 4,
            ArrowLeft: (i + 3) % 4,
          };
          if (e.key in next) {
            e.preventDefault();
            choose(next[e.key]);
            e.currentTarget.querySelectorAll("button")[next[e.key]].focus();
          }
        }}
        style={{
          display: "flex",
          position: "relative",
          touchAction: "pan-y",
          userSelect: "none",
        }}
      >
        {icons.map((_, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={selected === i}
            onClick={(e) => {
              if (e.detail === 0) choose(i);
            }}
            style={{
              ...tab,
              color: "#141519",
              border: "none",
              background: "transparent",
              padding: 0,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              borderRadius: 40,
            }}
          >
            <Mark i={i} />
          </button>
        ))}
        <motion.div
          aria-hidden
          style={{
            x,
            scaleX: reduced ? 1 : width,
            scaleY: reduced ? 1 : height,
            pointerEvents: "none",
            position: "absolute",
            top: 0,
            left: 0,
            height: 56,
            width: slot,
            borderRadius: 40,
            background: "linear-gradient(160deg,#f2f2f4,#e9e9ed)",
          }}
        >
          <motion.div
            style={{
              opacity: raised,
              position: "absolute",
              inset: 0,
              borderRadius: "inherit",
              background:
                "linear-gradient(155deg,#fff,#f6f8fe 45%,#e2e7f0 81%,white)",
              boxShadow:
                "inset 0 0 0 1px #fff,inset 0 3px 6px #25253c12,inset 0 -4px 5px white,0 5px 10px #15153324,0 0 1px 1px #393a521c",
            }}
          />
          <motion.div
            style={{
              position: "absolute",
              top: 1,
              width: 23,
              height: 1.5,
              borderRadius: "80%",
              background: "#fff",
              left: 22,
              x: glint,
              opacity: raised,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "inherit",
              overflow: "hidden",
            }}
          >
            <motion.div
              style={{
                width: slot,
                scaleX: reduced ? 1 : correction,
                scaleY: reduced ? 1 : vertical,
              }}
            >
              <motion.div
                style={{
                  display: "flex",
                  width: slot * 4,
                  x: counter,
                  color: accent,
                }}
              >
                {labels.map((label, i) => (
                  <span style={tab} key={label}>
                    <Mark i={i} filled />
                  </span>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
