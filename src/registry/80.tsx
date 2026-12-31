"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { ArrowDown, Aperture } from "lucide-react";

export const info = {
  hint: "Drag up or tap to fan out",
  description:
    "Fan open five metallic cards. Scrub the movement, reverse a swipe or flick to the next resting angle.",
  accent: "#c4ada0",
  category: "Transitions",
  ease: [0.26, 0.85, 0.3, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
  ease?: [number, number, number, number];
  showcase?: boolean;
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, p: number) => a + p * (b - a);
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

// The projected hinge and the two projected edge vectors of each plate.
// The fan is an oblique projection: on the lowest plate the short edge
// starts almost parallel to the long edge and turns through the light first.
const folded = [
  [119, 131, 0.526, -13, 135],
  [79, 181, 0.44, -1, 95],
  [45, 224, 0.38, 10, 60],
  [18, 259, 0.31, 19, 32],
  [-5, 289, 0.22, 24, 7],
];
const spread = [
  [157, 84, 0.638, -66, 225],
  [124, 108, 0.55, -98, 213],
  [93, 135, 0.52, -119, 194],
  [67, 163, 0.49, -136, 175],
  [43, 192, 0.46, -145, 150],
];

// Measured turn / return landmarks from the 60 Hz shot, with the initial
// idle trimmed. A slow approach to the stops lets the reflected strip travel
// past the foil before the hinge becomes still.
const beats = [
  [0, 0],
  [0.16, 0],
  [0.32, 0.028],
  [0.51, 0.102],
  [0.73, 0.203],
  [0.96, 0.325],
  [1.16, 0.422],
  [1.33, 0.56],
  [1.56, 0.705],
  [1.87, 0.837],
  [2.2, 0.93],
  [2.55, 0.983],
  [2.92, 1],
  [3.34, 1],
  [3.8, 0.987],
  [4.12, 0.948],
  [4.48, 0.878],
  [4.95, 0.726],
  [5.32, 0.56],
  [5.72, 0.35],
  [6.1, 0.165],
  [6.42, 0.059],
  [6.75, 0.009],
  [7.02, 0],
  [7.18, 0],
];
function sample(t: number) {
  let i = 1;
  while (i < beats.length - 1 && t > beats[i][0]) i++;
  const [t0, y0] = beats[i - 1],
    [t1, y1] = beats[i];
  const [ta, ya] = beats[Math.max(0, i - 2)],
    [tb, yb] = beats[Math.min(beats.length - 1, i + 1)];
  const s = (t - t0) / (t1 - t0);
  const va = y0 === ya ? 0 : (y1 - ya) / (t1 - ta),
    vb = yb === y1 ? 0 : (yb - y0) / (tb - t0);
  return (
    y0 +
    (y1 - y0) * smooth(s) +
    s * (1 - s) * (t1 - t0) * ((1 - s) * va - s * vb)
  );
}
function Plate({
  index,
  phase,
  accent,
}: {
  index: number;
  phase: MotionValue<number>;
  accent: string;
}) {
  const transform = useTransform(phase, (v) => {
    const a = folded[index],
      b = spread[index];
    // Back plates turn earlier. At half travel their leading edges form a
    // single curve, then ease away from one another into the final spread.
    const boost = 4 * v * (1 - v);
    const w = clamp(v + boost * (0.023 * index));
    const x = mix(a[0], b[0], w) - boost * index * 1.4;
    const y = mix(a[1], b[1], w) - boost * (4 + index * 1.5);
    const dx = mix(a[3], b[3], w) - boost * (3 + index * 3);
    const dy = mix(a[4], b[4], w) + boost * (7 + index * 5);
    return (
      "matrix(1," +
      mix(a[2], b[2], w) +
      "," +
      dx / 244 +
      "," +
      dy / 244 +
      "," +
      x +
      "," +
      y +
      ")"
    );
  });
  const reflection = useTransform(phase, (v) => {
    const sweep = smooth((v - 0.14) / 0.92);
    const band = mix(121, 208, sweep);
    const tilt = mix(-29, -62, sweep);
    return "translateY(" + band + "px) rotate(" + tilt + "deg)";
  });
  const gleam = useTransform(phase, (v) =>
    index === 0
      ? 0.81 + v * 0.15
      : 0.27 +
        0.73 * smooth((v - 0.23 + index * 0.018) * 2.8) -
        0.94 * smooth((v - 1.052 + index * 0.098) / 0.21),
  );
  const warmth = useTransform(phase, (v) => smooth((v - 0.13) * 1.64));
  const rim = useTransform(
    phase,
    (v) => 0.26 + 0.69 * smooth((v + 0.055 * index - 0.1) / 0.54),
  );
  return (
    <motion.span
      aria-hidden
      data-depth={index}
      style={{
        transform,
        position: "absolute",
        inset: "0 auto auto 0",
        width: 380,
        height: 244,
        transformOrigin: "0 0",
        borderRadius: 17,
        overflow: "hidden",
        background:
          "linear-gradient(155deg,#57565a 0%,#1c1c1e 31%,#141417 60%,#08080a 81%)",
        boxShadow: "0 2px 3px #0006",
      }}
    >
      {index === 0 ? (
        <motion.span style={{ position: "absolute", inset: 0, opacity: gleam }}>
          <motion.span
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: "0 0",
              transform: reflection,
            }}
          >
            <span
              style={{
                position: "absolute",
                top: -272,
                left: -230,
                width: 770,
                height: 538,
                background:
                  "linear-gradient(#fff0 23%,#dbdae12a 32%,#e1dfdedf 47%,#d8d5d3a8 52%,#aa9f9944 59%,transparent 65%)",
              }}
            />
            <motion.span
              style={{
                position: "absolute",
                top: -179,
                left: -176,
                width: 700,
                height: 405,
                opacity: warmth,
                background:
                  "radial-gradient(ellipse 33% 14% at 61% 43%,#fff4ddef,transparent 74%),linear-gradient(transparent 25%," +
                  accent +
                  "12 39%," +
                  accent +
                  "55 51%,#773a1f66 57%,transparent 64%)",
              }}
            />
          </motion.span>
        </motion.span>
      ) : (
        <motion.span
          style={{
            position: "absolute",
            inset: 0,
            opacity: gleam,
            background:
              "linear-gradient(147deg,#fff 5%,#c1c1c4 25%,#7b7b7d 52%,#262629 75%)",
          }}
        />
      )}
      <span
        style={{
          position: "absolute",
          inset: 0,
          background:
            index === 0
              ? "linear-gradient(131deg,#ffffff26,transparent 22%),linear-gradient(0deg,#0003,transparent 45%)"
              : "linear-gradient(90deg,transparent 0%,#18171a17 12%,#020203 23%),linear-gradient(180deg,#0000 26%,#0009 100%)",
        }}
      />
      <motion.span
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          opacity: rim,
          boxShadow: "inset 1.4px 1.2px 1px #fff,inset 0 -1px 1px #ffffff30",
        }}
      />
      <span
        style={{
          position: "absolute",
          top: 13,
          left: 16,
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 23.5,
          letterSpacing: "-.035em",
          fontWeight: 360,
          lineHeight: 1,
          color: "#ffffff86",
          textShadow: "0 -1px 1px #0005,0 1px 1px #fff4",
        }}
      >
        <Aperture size={25} strokeWidth={1.35} /> Forma
      </span>
    </motion.span>
  );
}
type Grip = {
  id: number;
  x: number;
  y: number;
  initial: number;
  scale: number;
  distance: number;
  lastTime: number;
  velocity: number;
  moved: boolean;
  origin: boolean;
};
export default function StackTransition({
  demo = false,
  active = true,
  accent = info.accent,
  speed = 1,
  ease = info.ease,
  showcase = false,
}: Props = {}) {
  const reduced = useReducedMotion();
  const phase = useMotionValue(0);
  const [open, toggle] = useState(false);
  const grip = useRef<Grip | null>(null);
  const playback = useRef(0);
  const elapsed = useRef(0);
  const begin = useRef(0);
  const arrow = useTransform(phase, [0, 1], [0, 180]);
  const glow = useTransform(phase, [0, 1], [0.89, 1]);
  useEffect(() => {
    if (!demo || !active || reduced || grip.current) return;
    phase.stop();
    const start = performance.now(),
      offset = elapsed.current;
    if (!offset) begin.current = phase.get();
    const advance = (now: number) => {
      const t = (elapsed.current =
        offset + (Math.max(0, now - start) * speed) / 1000);
      const next = clamp(
        begin.current * (1 - smooth(t / 0.65)) + sample(t % 7.18),
      );
      const expanded = next > 0.5;
      if (expanded !== phase.get() > 0.5) toggle(expanded);
      phase.set(next);
      playback.current = requestAnimationFrame(advance);
    };
    playback.current = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(playback.current);
  }, [demo, active, reduced, speed, phase]);
  const settle = useCallback(
    (next: boolean, velocity = 0) => {
      cancelAnimationFrame(playback.current);
      toggle(next);
      const distance = Math.abs(+next - phase.get());
      elapsed.current = 0;
      begin.current = Number(next);
      phase.stop();
      if (reduced) phase.jump(+next);
      else
        animate(phase, Number(next), {
          duration:
            (0.16 + distance * 0.95) /
            speed /
            (1 + Math.min(2, Math.abs(velocity) * 0.24)),
          ease,
        });
    },
    [phase, reduced, ease, speed],
  );
  function move(e: PointerEvent<HTMLButtonElement>) {
    const p = grip.current;
    if (!p || p.id !== e.pointerId) return;
    const distance = (p.y - e.clientY + (e.clientX - p.x) * 0.43) * p.scale;
    if (
      (!p.moved && Math.abs(distance) < 2.5) ||
      (e.type === "pointerup" && Math.abs(distance - p.distance) < 0.1)
    )
      return;
    p.moved = true;
    const dt = e.timeStamp - p.lastTime;
    if (dt > 0)
      p.velocity = mix(
        p.velocity,
        (1000 * (distance - p.distance)) / Math.max(7, dt) / 130,
        0.62,
      );
    p.lastTime = e.timeStamp;
    p.distance = distance;
    phase.set(clamp(p.initial + distance / 130));
  }
  function finish(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const p = grip.current;
    if (!p || e.pointerId !== p.id) return;
    if (!cancel && e.type === "pointerup" && p.moved) move(e);
    grip.current = null;
    const v = cancel || e.timeStamp - p.lastTime > 100 ? 0 : p.velocity;
    settle(
      cancel ? p.origin : !p.moved ? !p.origin : phase.get() + v * 0.11 > 0.5,
      v,
    );
  }
  const cards = (
    <button
      type="button"
      aria-label="Fan out cards"
      aria-pressed={open}
      onClick={(e) => {
        if (!e.detail) settle(!open);
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || grip.current) return;
        cancelAnimationFrame(playback.current);
        e.currentTarget.setPointerCapture(e.pointerId);
        phase.stop();
        grip.current = {
          id: e.pointerId,
          initial: phase.get(),
          x: e.clientX,
          y: e.clientY,
          scale: 320 / e.currentTarget.getBoundingClientRect().width,
          moved: false,
          lastTime: e.timeStamp,
          origin: open,
          distance: 0,
          velocity: 0,
        };
      }}
      onPointerMove={move}
      onPointerUp={(e) => finish(e)}
      onPointerCancel={(e) => finish(e, true)}
      onLostPointerCapture={(e) => finish(e, true)}
      style={{
        position: "absolute",
        left: 0,
        top: showcase ? 51 : 0,
        width: showcase ? 320 : 268,
        height: showcase ? 391 : 201,
        background: showcase
          ? "transparent"
          : "linear-gradient(145deg,#201f20,#000 53%)",
        borderRadius: showcase ? 0 : 24,
        boxShadow: showcase ? "none" : "0 16px 26px -14px #0007",
        border: 0,
        overflow: "hidden",
        padding: 0,
        touchAction: "none",
        cursor: "grab",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: showcase ? -51 : -59,
          left: 0,
          width: 320,
          height: 445,
          transformOrigin: "top left",
          transform: showcase ? "none" : "scale(.838,.685)",
          pointerEvents: "none",
        }}
      >
        {[4, 3, 2, 1, 0].map((index) => (
          <Plate key={index} index={index} phase={phase} accent={accent} />
        ))}
        <span
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(transparent 62%,#0002 71%,#000e 86%,#000 95%)",
          }}
        />
      </span>
    </button>
  );
  if (!showcase)
    return (
      <div style={{ position: "relative", width: 268, height: 201 }}>
        {cards}
      </div>
    );
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: "50%",
        transform: "translateY(-50%)",
        background: "#000",
        width: 320,
        height: 674,
        color: "#fff",
        overflow: "hidden",
        textAlign: "center",
      }}
    >
      <motion.div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          opacity: glow,
          background:
            "radial-gradient(ellipse 80% 24% at 17% 5%,#2d2a2acc,transparent 68%),linear-gradient(148deg,#0c0d10 10%,#252024 21%,#010101 33%,#000 76%)",
        }}
      />
      {cards}
      <div
        style={{
          position: "absolute",
          top: 462,
          left: 0,
          right: 0,
          letterSpacing: "-.025em",
          lineHeight: 1.18,
        }}
      >
        <div
          style={{
            fontSize: 16,
            color: "#aaa8ab",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 5,
            letterSpacing: "-.04em",
            fontWeight: 450,
          }}
        >
          <Aperture size={16} strokeWidth={1.45} /> Platinum
        </div>
        <div
          style={{
            fontSize: 23.5,
            fontWeight: 550,
            letterSpacing: "-.054em",
            marginTop: 10,
          }}
        >
          In remarkable company
        </div>
        <div style={{ fontSize: 11.75, color: "#969598", marginTop: 7 }}>
          Member #42 · Since Jun 2026
        </div>
      </div>
      <motion.button
        type="button"
        aria-label={open ? "Close card fan" : "Reveal card fan"}
        onClick={() => settle(!open)}
        whileTap={{ scale: reduced ? 1 : 0.9 }}
        transition={{ type: "spring", stiffness: 560, damping: 24 }}
        style={{
          position: "absolute",
          left: 134,
          top: 580,
          width: 52,
          height: 52,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          background: "#232324",
          border: "1px solid #ffffff0d",
          color: "#fff",
          padding: 0,
          cursor: "pointer",
        }}
      >
        <motion.span style={{ rotate: arrow, display: "block" }}>
          <ArrowDown size={24} strokeWidth={2.2} />
        </motion.span>
      </motion.button>
    </div>
  );
}
