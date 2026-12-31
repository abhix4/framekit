"use client";
import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type PointerEvent,
} from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { MapPin, MoveHorizontal, X, Check } from "lucide-react";

export const info = {
  hint: "Swipe left or right",
  description:
    "Illustrated destination cards peel away with a directional flick.",
  accent: "#345bc2",
  category: "Cards",
  threshold: 44,
  spring: [340, 30, 1],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
  threshold?: number;
};
export default function SwipeStack({
  demo = false,
  accent = "#345bc2",
  speed = 1,
  active = true,
  stiffness = 340,
  damping = 30,
  mass = 1,
  threshold = 44,
}: Props = {}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-230, 0, 230], [-27, -2, 23]);
  const lift = useTransform(x, [-220, 0, 220], [-22, 0, -22]);
  const under = useTransform(x, [-90, 0, 90], [1, 0, 1]);
  const behind = useTransform(
    under,
    (p) =>
      `translate3d(${7 * (1 - p)}px,${-4 * (1 - p)}px,0) rotate(${6 - 8 * p}deg) scale(${0.955 + 0.045 * p})`,
  );
  const tail = useTransform(
    under,
    (p) =>
      `translate3d(${15 * p - 8}px,${-8 + 4 * p}px,0) rotate(${14 * p - 8}deg) scale(${0.91 + 0.045 * p})`,
  );
  const accept = useTransform(x, [5, threshold], [0, 1]);
  const reject = useTransform(x, [-threshold, -5], [1, 0]);
  const fade = useTransform(x, [-248, -118, 118, 248], [0, 1, 1, 0]);
  const [step, advance] = useState(0);
  const leaving = useRef(false);
  const skipClick = useRef(false);
  const gesture = useRef<{
    id: number;
    start: number;
    origin: number;
    scale: number;
    last: number;
    time: number;
    v: number;
    drag: boolean;
  } | null>(null);
  const exit = useCallback(
    (dir: number, v = 0) => {
      if (leaving.current) return;
      leaving.current = true;
      const finish = () => {
        advance((s) => s + 1);
        x.jump(0);
        leaving.current = false;
      };
      if (reduced) {
        finish();
        return;
      }
      animate(x, dir * 250, {
        duration:
          Math.max(
            0.135,
            Math.min(0.34, (250 - dir * x.get()) / Math.max(680, Math.abs(v))),
          ) / speed,
        ease: [0.21, 0.43, 0.42, 1],
        onComplete: finish,
      });
    },
    [x, speed, reduced],
  );
  const back = useCallback(() => {
    if (reduced) x.jump(0);
    else
      animate(x, 0, {
        type: "spring",
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
      });
  }, [x, reduced, stiffness, damping, mass, speed]);
  function drag(e: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = (e.clientX - g.start) / g.scale;
    if (Math.abs(dx) < 4 && !g.drag) return;
    g.drag = true;
    g.v = ((dx - g.last) * 1000) / Math.max(8, e.timeStamp - g.time);
    g.time = e.timeStamp;
    g.last = dx;
    x.set(
      g.origin +
        Math.sign(dx) *
          (Math.min(105, Math.abs(dx)) +
            Math.max(0, Math.abs(dx) - 105) * 0.24),
    );
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    skipClick.current = cancel || g.drag;
    const v = e.timeStamp - g.time < 72 ? g.v : 0;
    const far = Math.abs(g.last) > threshold;
    const flick =
      Math.abs(v) > 440 &&
      Math.abs(g.last) > 10 &&
      Math.sign(v) === Math.sign(g.last);
    if (!cancel && g.drag && (far || flick)) exit(Math.sign(g.last), v);
    else back();
  }
  useEffect(() => {
    if (!active || !demo || reduced) return;
    let timer = 0,
      dir = 1;
    const preview = () => {
      if (gesture.current || leaving.current) return;
      const commit = dir;
      animate(x, dir * 64, {
        duration: 0.39 / speed,
        ease: [0.25, 0, 0.28, 1],
        onComplete: () => {
          exit(commit);
          dir = -dir;
        },
      });
      timer = window.setTimeout(preview, 2100 / speed);
    };
    timer = window.setTimeout(preview, 133 / speed);
    return () => {
      window.clearTimeout(timer);
      if (!gesture.current && !leaving.current) back();
    };
  }, [demo, active, reduced, speed, back, x, exit]);
  useEffect(() => () => x.stop(), [x]);
  const names = ["Lisbon", "Kyoto", "Bergen"];
  return (
    <div
      role="group"
      aria-label="Destination cards"
      style={{
        position: "relative",
        width: 154,
        height: 183,
        isolation: "isolate",
      }}
    >
      {[2, 1, 0].map((i) => {
        const n = (step + i) % 3;
        const color = [accent, "#a53e27", "#1a5f58"][n];
        return (
          <motion.button
            key={i}
            type="button"
            aria-hidden={!!i}
            aria-label={names[n]}
            tabIndex={i ? -1 : 0}
            onPointerDown={(e) => {
              if (e.button !== 0 || !e.isPrimary || leaving.current) return;
              const el = e.currentTarget;
              const box = el.parentElement!;
              x.stop();
              skipClick.current = false;
              gesture.current = {
                id: e.pointerId,
                origin: x.get(),
                start: e.clientX,
                scale: box.getBoundingClientRect().width / box.offsetWidth,
                last: 0,
                time: e.timeStamp,
                v: 0,
                drag: false,
              };
              el.setPointerCapture(e.pointerId);
            }}
            onPointerMove={drag}
            onPointerUp={release}
            onPointerCancel={(e) => release(e, true)}
            onLostPointerCapture={(e) => release(e, true)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                exit(e.key === "ArrowLeft" ? -1 : 1);
              }
            }}
            onClick={(e) => {
              if (!e.detail || !skipClick.current) exit(step % 2 ? -1 : 1);
            }}
            style={{
              position: "absolute",
              inset: 0,
              border: 0,
              borderRadius: 16,
              background: "#fff",
              cursor: "grab",
              textAlign: "left",
              padding: 6,
              boxShadow:
                "0 0 0 1px #29263a0b,0 2px 6px #29263a12,0 12px 21px -8px #29263a44",
              touchAction: "pan-y",
              userSelect: "none",
              pointerEvents: i ? "none" : "auto",
              ...(i
                ? { transform: i === 1 ? behind : tail }
                : { x, y: lift, rotate, opacity: fade }),
            }}
          >
            <svg
              width="142"
              height="133"
              viewBox="0 0 142 133"
              style={{
                display: "block",
                borderRadius: 11,
                background: [
                  "linear-gradient(#fec28a,#ffebae)",
                  "linear-gradient(#f49e8f,#ffefd2)",
                  "linear-gradient(#7fb9be,#fef2bc)",
                ][n],
              }}
              aria-hidden
            >
              <circle cx={[106, 55, 80][n]} cy="38" r="24" fill="#ffefc7" />
              {[0, 1].map((j) => (
                <path
                  key={j}
                  d={
                    [
                      "M-4 78L23 66 46 70 74 41 117 61 148 41V140H-4Z",
                      "M-6 90L31 60 52 78 94 62 143 88V140H-6Z",
                    ][j]
                  }
                  fill={color}
                  opacity={0.24 + 0.22 * j}
                />
              ))}
              {n === 0 ? (
                <g fill={color}>
                  <path d="M0 91h9V56h18V47h9v-6h4v6h8v14h20v10h22v8h18v18H0Z" />
                  {Array.from({ length: 8 }, (_, i) => (
                    <path
                      key={i}
                      d={`M${14 + i * 9} 74v6m0 5v5`}
                      stroke="#ffe3a8"
                      strokeWidth={3}
                    />
                  ))}
                  <g stroke="#b1442f" fill="none">
                    <path
                      d="M115 94V39h7v55m-7-47h7m-7 8h7M76 71l68-9"
                      strokeWidth={2}
                    />
                    <path d="M77 67q26-4 41-27 13 20 27 18" />
                  </g>
                  <path d="M0 95h142v40H0z" />
                </g>
              ) : n === 1 ? (
                <g fill={color}>
                  <path d="M0 97Q76 78 144 77V140H0Z" />
                  <path d="M95 12l-2 28h4Z" />
                  {[0, 1, 2, 3].map((j) => (
                    <path
                      key={j}
                      d="M0 0q-10 11-27 12l15 3v9h24v-9l15-3Q10 11 0 0Z"
                      transform={`translate(95 ${29 + j * 14}) scale(${0.66 + 0.13 * j} .8)`}
                    />
                  ))}
                  <path
                    stroke={color}
                    strokeWidth="5"
                    fill="none"
                    d="M23 99V71m36 20V71M11 67q22 6 59-1M17 76h48"
                  />
                </g>
              ) : (
                <g fill={color}>
                  <path d="M0 24l21 18 18 52h58l19-39 17-4 10-15v100h-145Z" />
                  <path
                    d="M61 100l16-24v24zm18 0V79l10 21zm-20 2h33l-6 4H64Z"
                    fill="#fff3d7"
                  />
                </g>
              )}
              {Array.from({ length: 8 }, (_, j) => (
                <path
                  key={j}
                  d={`M0 ${103 + j * 4}q49 ${-7 + j} 82 4t65 -8`}
                  stroke="#ffffff77"
                  fill="none"
                />
              ))}
              <path
                d="M25 25q5-1 7 3 2-5 7-5m-23 12q4 0 5 2 1-3 6-4"
                stroke="#4d453c"
                strokeWidth="1.4"
                fill="none"
              />
            </svg>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                padding: "12px 8px",
                gap: 5,
                color: "#242529",
                fontSize: 14,
                fontWeight: 630,
                letterSpacing: -0.4,
              }}
            >
              <MapPin size={14} color={color} />
              {names[n]}
              <MoveHorizontal
                size={15}
                style={{ marginLeft: "auto", opacity: 0.4 }}
              />
            </span>
            {!i &&
              [Check, X].map((Icon, j) => {
                const tint = j ? "#ef7150" : "#27b07c";
                return (
                  <motion.span
                    key={j}
                    aria-hidden
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: 16,
                      outline: "3px solid " + tint,
                      opacity: j ? reject : accept,
                      background: tint + "33",
                    }}
                  >
                    <span
                      style={{
                        background: tint,
                        color: "white",
                        borderRadius: 100,
                        padding: 8,
                        boxShadow: "0 2px 5px #0002",
                      }}
                    >
                      <Icon size={24} strokeWidth={3} />
                    </span>
                  </motion.span>
                );
              })}
          </motion.button>
        );
      })}
    </div>
  );
}
