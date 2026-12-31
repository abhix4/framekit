"use client";
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type PointerEvent,
} from "react";
import { Check, X, ChevronsUpDown, Database, Plus, Minus } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  animate,
  type MotionValue,
} from "motion/react";

export const info = {
  hint: "Drag around the dial",
  description:
    "Turn the mill through two and a half revolutions. Every nine degrees advances one click, with a magnetic stop and a rolling count.",
  accent: "#f1f1f4",
  category: "Controls",
  ease: [0.25, 0.8, 0.35, 1] as [number, number, number, number],
};
type Props = {
  showcase?: boolean;
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
const clamp = (v: number) => Math.max(0, Math.min(100, v));

// Move the tens wheel only as the units wheel passes from nine to zero.
function Wheel({
  value,
  place,
}: {
  value: MotionValue<number>;
  place: number;
}) {
  const turn = useTransform(value, (n) => {
    const digit = Math.floor(n / place);
    const carry = Math.max(0, (n % place) - place + 1);
    // Spend most of each step legible, then turn the drum over quickly.
    const phase = Math.max(0, Math.min(1, (carry - 0.18) / 0.64));
    return -((digit % 10) + phase * phase * (3 - 2 * phase)) * 38;
  });
  const blur = useTransform(
    turn,
    (y) => "blur(" + Math.sin((y * Math.PI) / 38) ** 2 * 1.25 + "px)",
  );
  return (
    <motion.span
      style={{ filter: blur, height: 38, display: "block", overflow: "hidden" }}
    >
      <motion.span style={{ display: "block", y: turn }}>
        {"01234567890".split("").map((n, i) => (
          <span key={i} style={{ display: "block", height: 38 }}>
            {n}
          </span>
        ))}
      </motion.span>
    </motion.span>
  );
}
const disc = {
  position: "absolute",
  borderRadius: "50%",
  pointerEvents: "none",
} as const;
const tickMarks = Array.from({ length: 40 }, (_, i) => (
  <circle
    key={i}
    cx={77}
    cy={36.5}
    r={i % 5 ? 0.82 : 1.14}
    fill={i % 5 ? "#a6a7ab" : "#494b50"}
    transform={"rotate(" + 9 * i + " 77 77)"}
  />
));

// Times in seconds, after trimming the initial idle. The grip in the
// reference passes 40 milled stops per revolution. Keep a single unwrapped
// position for the rotor, detents and both carries in the counter.
const trace = [
  [0, 0],
  [0.115, 0],
  [0.15, 1.8],
  [0.23, 2.8],
  [0.31, 3],
  [0.65, 3],
  [0.76, 4],
  [0.84, 4],
  [0.95, 5],
  [1.1, 5],
  [1.19, 6],
  [1.25, 7.2],
  [1.42, 8.3],
  [1.64, 9.9],
  [1.8, 11.3],
  [1.95, 14.3],
  [2.05, 16.9],
  [2.2, 23.9],
  [2.35, 27.3],
  [2.68, 30.2],
  [2.95, 32.7],
  [3.22, 34.4],
  [3.45, 36.7],
  [3.61, 39.1],
  [3.72, 40],
  [3.85, 41],
  [4.65, 41],
  [4.8, 43],
  [5, 45.8],
  [5.1, 47.6],
  [5.22, 59.3],
  [5.35, 68.6],
  [5.5, 72.8],
  [5.55, 80.1],
  [5.65, 82.4],
  [5.79, 85.9],
  [5.9, 89.2],
  [6.09, 96.6],
  [6.16, 98],
  [6.8, 98],
  [6.9, 93.6],
  [7, 88.9],
  [7.1, 87.2],
  [7.25, 87.2],
  [7.45, 82.2],
  [7.7, 75],
  [7.95, 66.9],
  [8.13, 53],
  [8.29, 50.9],
  [8.45, 48],
  [8.68, 37.2],
  [8.95, 30.9],
  [9.15, 26.2],
  [9.3, 21.1],
  [9.45, 15.4],
  [9.7, 12.8],
  [9.99, 10],
  [10.45, 8.3],
  [10.8, 6],
  [11.1, 6],
  [11.3, 8.2],
  [11.6, 10.6],
  [11.75, 16.2],
  [11.9, 20.7],
  [12.1, 21.7],
  [12.3, 23.7],
  [12.5, 24],
  [13, 24],
  [13.1, 21.6],
  [13.3, 18.8],
  [13.58, 14.3],
  [13.7, 12.7],
  [14.2, 11],
  [14.95, 11],
  [15.07, 12],
  [15.36, 12],
  [15.48, 13],
  [15.77, 13],
  [15.89, 14],
  [16.17, 14],
  [16.29, 15],
  [16.67, 15],
  [16.79, 16],
  [17.15, 16],
  [17.27, 15],
  [17.6, 15],
  [17.72, 14],
  [18, 14],
  [18.45, 10],
  [18.92, 6],
  [19.32, 4],
  [19.68, 1],
  [20.08, 1],
  [20.2, 0],
  [20.46, 0],
];
function sample(t: number) {
  let i = 1;
  while (i < trace.length - 1 && t > trace[i][0]) i++;
  const [t0, y0] = trace[i - 1],
    [t1, y1] = trace[i];
  const [ta, ya] = trace[Math.max(0, i - 2)],
    [tb, yb] = trace[Math.min(trace.length - 1, i + 1)];
  const s = (t - t0) / (t1 - t0);
  const va = (y0 - ya) * (y1 - y0) > 0 ? (y1 - ya) / (t1 - ta) : 0;
  const vb = (yb - y1) * (y1 - y0) > 0 ? (yb - y0) / (tb - t0) : 0;
  return (
    y0 +
    (y1 - y0) * s * s * (3 - 2 * s) +
    s * (1 - s) * (t1 - t0) * ((1 - s) * va - s * vb)
  );
}
const surface = {
  position: "absolute",
  display: "grid",
  placeItems: "center",
  border: "1px solid #0001",
  color: "#18181a",
  borderRadius: 30,
  background: "linear-gradient(#ececf0,#fff9)",
  padding: 0,
  cursor: "pointer",
  boxShadow: "inset 0 1px 1px #fff,0 1px 4px #15152006",
  WebkitTapHighlightColor: "transparent",
} as const;
type Hold = {
  id: number;
  before: number;
  angle: number | null;
  raw: number;
  centered: boolean;
  originX: number;
  originY: number;
  radius: number;
};
const mills = ["Studio X · Ultra", "Studio X · Compact", "Studio X · Manual"];
export default function InteractiveRotaryDial({
  showcase = false,
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();

  const [level, setLevel] = useState(0);
  const [down, press] = useState(false);
  const [mill, setMill] = useState(0);
  const [saved, save] = useState(false);
  const values = useRef([0, 18, 36]);
  const held = useRef<Hold | null>(null);
  const playback = useRef(0);
  const elapsed = useRef(0);
  const startLevel = useRef(0);
  const current = useMotionValue(0);
  const angle = useTransform(current, (v) => 90 - v * 9);
  const glint = useTransform(
    angle,
    (a) => 0.25 + 0.72 * Math.abs(Math.sin((a * Math.PI) / 180)),
  );
  const light = useTransform(angle, (a) => -a * 0.93);
  const beam = useTransform(angle, (a) => -a);
  const pressure = useMotionValue(0);
  const increase = useTransform(pressure, (n) => 1 - 0.14 * Math.max(n, 0));
  const decrease = useTransform(pressure, (n) => 1 - 0.14 * Math.max(-n, 0));
  const hundreds = useTransform(current, [99, 100], [0, 1]);
  const hundredsWidth = useTransform(current, [99, 100], [0, 22]);
  const tens = useTransform(current, [9, 10], [0, 1]);
  const tensWidth = useTransform(current, [9, 10], [0, 22]);

  useEffect(() => {
    if (!demo || !active || reduced || held.current) return;
    current.stop();
    const start = performance.now(),
      offset = elapsed.current;
    if (!offset) startLevel.current = current.get();
    const tick = (now: number) => {
      const t = (elapsed.current =
        offset + (Math.max(0, now - start) * speed) / 1000);
      const point = t % 20.46;
      const path = sample(point);
      // The last part of the adjustment uses the two step buttons.
      let force = 0;
      if (point > 14.8 && point < 18.1) {
        for (const [at, sign] of [
          [15.02, 1],
          [15.43, 1],
          [15.84, 1],
          [16.24, 1],
          [16.74, 1],
          [17.22, -1],
          [17.67, -1],
        ]) {
          const dist = Math.abs(at - point);
          if (dist < 0.112)
            force = sign * (1 + Math.cos((Math.PI * dist) / 0.112)) * 0.5;
        }
      }
      pressure.set(force);
      const fraction = Math.min(1, t / 0.65);
      const next = clamp(path + startLevel.current * (1 - fraction) ** 3);
      if (Math.round(next) !== Math.round(current.get())) {
        setLevel(Math.round(next));
        save(false);
      }
      current.set(next);
      playback.current = requestAnimationFrame(tick);
    };
    playback.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(playback.current);
  }, [active, demo, reduced, speed, current, pressure]);
  const settle = useCallback(
    (value: number) => {
      cancelAnimationFrame(playback.current);
      const next = Math.round(clamp(value));
      pressure.set(0);
      elapsed.current = 0;
      setLevel(next);
      save(false);
      current.stop();
      if (reduced) current.jump(next);
      else
        animate(current, next, {
          duration:
            Math.min(0.52, 0.125 + 0.014 * Math.abs(next - current.get())) /
            speed,
          ease,
        });
    },
    [reduced, current, ease, speed, pressure],
  );
  function turn(e: PointerEvent<HTMLDivElement>) {
    const p = held.current;
    if (!p || p.id !== e.pointerId) return;
    const x = e.clientX - p.originX,
      y = e.clientY - p.originY;
    if (Math.hypot(x, y) < p.radius * 0.15) {
      p.angle = null;
      return;
    }
    const degrees =
      (Math.atan2(x, Math.abs(y) < 0.65 ? 0 : -y) * 180) / Math.PI;
    // A center-to-edge stroke selects an absolute value. Grab anywhere on
    // the rim to wind the dial repeatedly, preserving the contact offset.
    if (p.centered) {
      if ((p.raw < 8 && degrees > 135) || (p.raw > 92 && degrees < -135))
        return;
      p.raw = clamp(50 + degrees / 2.7);
    } else if (p.angle !== null) {
      const delta = ((degrees - p.angle + 540) % 360) - 180;
      p.raw = clamp(p.raw - delta / 9);
    }
    p.angle = degrees;
    const next = Math.round(p.raw);
    setLevel(next);
    current.set(reduced ? next : p.raw - 0.11 * Math.sin(Math.PI * 2 * p.raw));
  }
  function cancel(e: PointerEvent<HTMLDivElement>) {
    if (held.current?.id !== e.pointerId) return;
    settle(held.current.before);
    held.current = null;
    press(false);
  }
  const frame = showcase
    ? ({
        position: "absolute",
        left: 0,
        top: "50%",
        transform: "translateY(-50%)",
        width: 320,
        height: 674,
        background:
          "radial-gradient(ellipse 88% 59% at 46% 54%,#fff,#f1f1f4 55%,#dedfe4 100%)",
        overflow: "hidden",
      } as const)
    : ({ display: "grid", justifyItems: "center", gap: 10 } as const);
  const gripScale = showcase ? 214 / 154 : 1;
  const tap = reduced ? undefined : { scale: 0.88 };
  return (
    <div style={{ ...frame, color: "#111114" }}>
      {showcase && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: 75,
              background: "linear-gradient(#b5b6bb,#d6d7dc)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 43,
              width: 320,
              height: 95,
              borderRadius: "26px 26px 0 0",
              background: "linear-gradient(#dfe0e5 38%,transparent)",
              textAlign: "center",
              fontSize: 13,
              fontWeight: 620,
              letterSpacing: "-.035em",
              paddingTop: 23,
            }}
          >
            Grind
          </div>
          <motion.button
            aria-label="Restore saved setting"
            type="button"
            style={{ ...surface, left: 14, top: 57, width: 34, height: 34 }}
            whileTap={tap}
            onClick={() => settle(values.current[mill])}
          >
            <X size={22} strokeWidth={1.6} />
          </motion.button>
          <motion.button
            aria-label="Save grind setting"
            aria-pressed={saved}
            type="button"
            style={{
              ...surface,
              right: 14,
              top: 57,
              width: 34,
              height: 34,
              background: saved ? "#178052" : "#101014",
              color: "white",
            }}
            whileTap={tap}
            onClick={() => {
              cancelAnimationFrame(playback.current);
              pressure.set(0);
              values.current[mill] = level;
              save(true);
            }}
          >
            <Check size={22} strokeWidth={1.75} />
          </motion.button>
          {[-1, 1].map((sign) => (
            <motion.button
              type="button"
              key={sign}
              aria-label={sign < 0 ? "Finer grind" : "Coarser grind"}
              style={{
                ...surface,
                scale: sign < 0 ? decrease : increase,
                left: 139 + sign * 45,
                top: 508,
                width: 42,
                height: 42,
              }}
              whileTap={tap}
              onClick={() => settle(level + sign)}
            >
              {sign < 0 ? (
                <Minus size={16} strokeWidth={2.3} />
              ) : (
                <Plus size={16} strokeWidth={2.3} />
              )}
            </motion.button>
          ))}
          <motion.button
            type="button"
            style={{
              ...surface,
              left: 87,
              top: 606,
              width: 146,
              height: 34,
              display: "flex",
              justifyContent: "center",
              fontSize: 10.7,
              letterSpacing: "-.02em",
              fontWeight: 540,
              gap: 6,
            }}
            aria-label={"Change grinder, " + mills[mill]}
            whileTap={reduced ? undefined : { scale: 0.96 }}
            onClick={() => {
              const next = (mill + 1) % mills.length;
              setMill(next);
              settle(values.current[next]);
            }}
          >
            <Database size={12} />
            {mills[mill]}
            <ChevronsUpDown size={11} color="#616165" />
          </motion.button>
        </>
      )}
      <output
        aria-hidden
        style={{
          display: "grid",
          justifyItems: "center",
          ...(showcase
            ? {
                position: "absolute",
                top: 165,
                left: 0,
                right: 0,
                transform: "scale(1.63)",
                transformOrigin: "top center",
              }
            : {}),
          gap: showcase ? 3 : 1,
          fontSize: 36,
          fontWeight: 700,
          lineHeight: "38px",
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-.055em",
        }}
      >
        <span
          style={{
            display: "flex",
            height: 38,
            maskImage:
              "linear-gradient(transparent,#000 10%,#000 90%,transparent)",
          }}
        >
          <motion.span style={{ opacity: hundreds, width: hundredsWidth }}>
            <Wheel value={current} place={100} />
          </motion.span>
          <motion.span style={{ opacity: tens, width: tensWidth }}>
            <Wheel value={current} place={10} />
          </motion.span>
          <Wheel value={current} place={1} />
        </span>
        <span
          style={{
            fontSize: showcase ? 6.7 : 10.5,
            fontWeight: 520,
            lineHeight: 1.25,
            letterSpacing: "-.02em",
            color: "#6c6d73",
          }}
        >
          clicks
        </span>
      </output>
      <div
        role="slider"
        aria-label="Level"
        aria-valuetext={level + " clicks"}
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || held.current) return;
          cancelAnimationFrame(playback.current);
          current.stop();
          save(false);
          const box = e.currentTarget.getBoundingClientRect();
          const originX = box.x + box.width / 2,
            originY = box.y + box.height / 2;
          const centered =
            Math.hypot(e.clientX - originX, e.clientY - originY) <
            box.width * 0.12;
          held.current = {
            id: e.pointerId,
            before: Math.round(current.get()),
            angle: null,
            raw: current.get(),
            originX,
            originY,
            radius: box.width / 2,
            centered,
          };
          pressure.set(0);
          elapsed.current = 0;
          e.currentTarget.setPointerCapture(e.pointerId);
          press(true);
          turn(e);
        }}
        onPointerMove={(e) => {
          if (held.current?.id === e.pointerId) turn(e);
        }}
        onPointerUp={(e) => {
          if (held.current?.id !== e.pointerId) return;
          turn(e);
          held.current = null;
          press(false);
          settle(current.get());
        }}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        onKeyDown={(e) => {
          const keys: Record<string, number> = {
            ArrowLeft: level - 1,
            ArrowRight: level + 1,
            ArrowUp: level + 1,
            ArrowDown: level - 1,
            Home: 0,
            End: 100,
            PageUp: level + 10,
            PageDown: level - 10,
          };
          if (e.key in keys) {
            e.preventDefault();
            settle(keys[e.key]);
          }
        }}
        style={{
          width: 154,
          height: 154,
          borderRadius: "50%",
          position: showcase ? "absolute" : "relative",
          left: showcase ? 83 : undefined,
          top: showcase ? 295 : undefined,
          transform: "scale(" + gripScale + ")",
          cursor: down ? "grabbing" : "grab",
          touchAction: "none",
          userSelect: "none",
          background:
            "conic-gradient(#a0a0a7,#f8f8fb 10%,#999ba2 22%,#eeeef1 35%,#949499 49%,#e5e4e9 51%,#fff 78%,#aaaab3)",
          boxShadow:
            "0 13px 23px -7px #18182446,0 4px 9px -3px #0002,inset 0 1px 1px #fff",
        }}
      >
        <div
          style={{
            ...disc,
            inset: 2,
            background:
              "linear-gradient(135deg,#18181c,#2b2b2f 24%,#101014 54%,#141417)",
            boxShadow: "inset 0 1px 3px #0009",
          }}
        />
        <svg
          viewBox="0 0 154 154"
          width={154}
          height={154}
          style={{ position: "absolute", inset: 0 }}
        >
          <path d="M74 6h6l-3 4Z" fill={accent} />
          <path
            d="M49 136Q77 147 105 136m-4 -1 4 1-2 3"
            stroke="#98989e"
            strokeWidth=".6"
            fill="none"
          />
          {[-1, 1].map((s) => (
            <g key={s} transform={"translate(" + (77 + s * 41) + " 128)"}>
              {Array.from({ length: s < 0 ? 9 : 3 }, (_, i) => (
                <circle
                  key={i}
                  cx={s < 0 ? ((i % 3) - 1) * 1.65 : (i - 1) * 2}
                  cy={
                    s < 0
                      ? Math.floor(i / 3) * 1.65 - 1.65
                      : i === 1
                        ? -1.8
                        : 1.2
                  }
                  r={s < 0 ? 0.62 : 1.4}
                  fill="#dedee1"
                />
              ))}
            </g>
          ))}
        </svg>
        {[-1, 1].map((s) => (
          <span
            key={s}
            style={{
              ...disc,
              top: 40,
              left: 74 + s * 56,
              width: 6,
              height: 6,
              transform: "rotate(" + 45 * s + "deg)",
              background:
                "linear-gradient(#424248,#232328 37%,#08080b 38% 60%,#3d3d42 62%,#19191b)",
              boxShadow: "0 1px 1px #fff3,0 -1px 1px #000",
            }}
          />
        ))}
        <span
          style={{
            ...disc,
            inset: 19,
            background: "linear-gradient(#eeeef2,#c3c4ca)",
            boxShadow: "inset 0 4px 8px #13131d80",
          }}
        />
        <motion.div
          style={{ ...disc, inset: 0, rotate: angle }}
          animate={{ scale: down && !reduced ? 0.977 : 1 }}
          transition={{ type: "spring", stiffness: 740, damping: 31 }}
        >
          <span
            style={{
              ...disc,
              inset: 24,
              background:
                "repeating-conic-gradient(#45464e 0deg,#303139 2deg,#15161a 5deg)",
              boxShadow: "0 0 5px 1px #0004",
            }}
          />
          <span
            style={{
              ...disc,
              inset: 28,
              background:
                "repeating-conic-gradient(#f0f0f3 0deg,#d2d3d8 5.8deg,#9a9ba1 7.2deg)",
            }}
          />
          <span
            style={{
              ...disc,
              inset: 31,
              background: "linear-gradient(145deg,#f0f1f4,#c6c8cd 65%,#e0e0e3)",
              boxShadow: "inset 0 0 1px 1px white,0 0 2px #23233380",
            }}
          />
          <motion.span
            style={{
              ...disc,
              inset: 31,
              rotate: light,
              background:
                "conic-gradient(from 85deg,#45485516,#fff3,#42454a12,#fff8,#45485516)",
            }}
          />
          <motion.span
            style={{
              ...disc,
              inset: 31,
              rotate: beam,
              background: "linear-gradient(155deg,#fff3,#0001)",
            }}
          />
          <svg
            width={154}
            height={154}
            style={{ position: "absolute", inset: 0 }}
          >
            {tickMarks}
          </svg>
          <span
            style={{
              position: "absolute",
              left: 73,
              top: 43.5,
              width: 8,
              height: 67,
              borderRadius: 7,
              background: "linear-gradient(90deg,#aeb1b9,#d8dbe2 68%,#a3a4ab)",
              boxShadow:
                "-1px 2px 4px #16162667,0 0 1px #17172166,inset -1px 0 1px #fff9",
            }}
          >
            <motion.span
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "inherit",
                opacity: glint,
                background: "linear-gradient(#ffffffa0,transparent 48%,#fff4)",
              }}
            />
          </span>
        </motion.div>
        <span
          style={{
            ...disc,
            inset: 70,
            background: "conic-gradient(#9a9ba0,#fff,#9a9ba0,#fff,#9a9ba0)",
            boxShadow: "0 2px 4px #17172355",
          }}
        >
          <span
            style={{
              ...disc,
              inset: 4,
              background: "linear-gradient(#fff,#a5a6ab)",
              boxShadow: "0 1px 2px #0005",
            }}
          />
        </span>
      </div>
    </div>
  );
}
