"use client";
import { useState, useEffect, useRef, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  animate,
} from "motion/react";

export const info = {
  hint: "Pick a section",
  description:
    "Drag between storage categories. Selected slices lift from the ring and release to reveal the total.",
  accent: "#3474f5",
  category: "Data",
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  ease?: [number, number, number, number];
};
const amounts = [39, 27, 21, 13];
const names = ["Photos", "Videos", "Files", "Other"];
const slices = amounts.map((gb, i) => {
  const start = amounts.slice(0, i).reduce((a, b) => a + b, 0);
  const at = (unit: number, r: number) => [
    Math.sin((unit * Math.PI) / 50) * r,
    -Math.cos((unit * Math.PI) / 50) * r,
  ];
  const point = (unit: number) =>
    at(unit, 51)
      .map((x) => x + 75)
      .join(" ");
  const [dx, dy] = at(start + gb / 2, 8),
    [tx, ty] = at(start + gb / 2, 51);
  return {
    gb,
    name: names[i],
    start,
    dx,
    dy,
    tx,
    ty,
    path:
      "M" + point(start + 0.25) + " A51 51 0 0 1 " + point(start + gb - 0.25),
  };
});

export default function AnimatedDonut({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  ease = info.ease,
}: Props = {}) {
  const reduced = useReducedMotion();
  const duration = active && !reduced ? 0.44 / speed : 0;
  const [part, choose] = useState(-1);
  const drag = useRef<{
    id: number;
    previous: number;
    origin: number;
    moved: boolean;
  } | null>(null);
  const amount = useMotionValue(100);
  const readout = useTransform(amount, (x) => String(Math.round(x)));
  const colors = [accent, "#ff8b0e", "#24b752", "#ff3468"];
  useEffect(() => {
    if (!duration || !demo) return;
    const advance = () => choose((i) => (i === 3 ? -1 : i + 1));
    const lead = window.setTimeout(advance, 100);
    const repeat = window.setInterval(advance, 1260 / speed);
    return () => {
      clearTimeout(lead);
      clearInterval(repeat);
    };
  }, [demo, duration, speed]);
  useEffect(() => {
    const animation = animate(amount, amounts[part] ?? 100, {
      ease,
      duration: duration * 0.7,
    });
    return () => animation.stop();
  }, [part, duration, amount, ease]);
  function region(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2,
      y = e.clientY - box.top - box.height / 2;
    const r = Math.hypot(x, y) / box.width;
    if (r < 0.2 || r > 0.55) return -1;
    const unit = ((Math.atan2(x, -y) * 50) / Math.PI + 100) % 100;
    return slices.findIndex(
      ({ start, gb }) => unit >= start && unit < start + gb,
    );
  }
  function reset() {
    if (drag.current) choose(drag.current.previous);
    drag.current = null;
  }
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        background: "#fff",
        border: "1px solid #e8e9ef",
        width: 280,
        padding: "15px 13px 15px 7px",
        gap: 6,
        borderRadius: 27,
        boxShadow: "0 2px 4px #101c4508,0 15px 28px -12px #10183820",
        color: "#18181c",
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") choose(-1);
      }}
    >
      <div
        style={{
          position: "relative",
          display: "grid",
          placeItems: "center",
          flex: "0 0 150px",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <svg
          width="150"
          height="150"
          viewBox="0 0 150 150"
          aria-hidden="true"
          style={{ touchAction: "none", cursor: "pointer", userSelect: "none" }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const origin = region(e);
            drag.current = {
              id: e.pointerId,
              previous: part,
              origin,
              moved: false,
            };
            choose(origin);
          }}
          onPointerMove={(e) => {
            if (!drag.current || drag.current.id !== e.pointerId) return;
            const next = region(e);
            if (next !== drag.current.origin) drag.current.moved = true;
            choose(next);
          }}
          onPointerUp={(e) => {
            const press = drag.current;
            if (!press || press.id !== e.pointerId) return;
            const next = region(e);
            choose(next === press.previous && !press.moved ? -1 : next);
            drag.current = null;
          }}
          onPointerCancel={reset}
          onLostPointerCapture={reset}
        >
          {slices.map(({ name, gb, dx, dy, tx, ty, path }, i) => {
            const selected = part === i;
            return (
              <motion.g
                key={name}
                initial={false}
                animate={{
                  x: selected ? dx : 0,
                  y: selected ? dy : 0,
                  opacity: part === -1 || selected ? 1 : 0.84,
                }}
                transition={
                  duration
                    ? {
                        type: "spring",
                        stiffness: 390 * speed * speed,
                        damping: 22 * speed,
                        mass: 0.84,
                      }
                    : { duration: 0 }
                }
              >
                <path
                  d={path}
                  stroke={colors[i]}
                  strokeWidth={29}
                  fill="none"
                />
                <text
                  x={75 + tx}
                  y={75 + ty + 3}
                  textAnchor="middle"
                  fontSize={10}
                  fill="#fff"
                  fontWeight={650}
                  style={{ textShadow: "0 1px 2px #0002" }}
                >
                  {gb}%
                </text>
              </motion.g>
            );
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <motion.div
            style={{
              fontSize: 23,
              lineHeight: 1,
              fontWeight: 650,
              letterSpacing: "-1px",
            }}
          >
            {readout}
          </motion.div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 530,
              marginTop: 3,
              color: "#7c7d85",
            }}
          >
            GB
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: "grid", gap: 4 }}>
        <div
          style={{
            height: 20,
            position: "relative",
            paddingLeft: 6,
            fontSize: 12,
            fontWeight: 630,
          }}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={part}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: duration * 0.48, ease }}
              style={{ position: "absolute", color: colors[part] ?? "#202127" }}
            >
              {part === -1 ? "Storage" : names[part]}
            </motion.span>
          </AnimatePresence>
        </div>
        {names.map((name, i) => (
          <motion.button
            key={name}
            type="button"
            aria-pressed={i === part}
            onClick={() => choose(i === part ? -1 : i)}
            onKeyDown={(e) => {
              const delta: Record<string, number> = {
                ArrowUp: -1,
                ArrowLeft: -1,
                ArrowDown: 1,
                ArrowRight: 1,
              };
              if (!(e.key in delta)) return;
              e.preventDefault();
              const next = (i + delta[e.key] + 4) % 4;
              choose(next);
              e.currentTarget.parentElement
                ?.querySelectorAll("button")
                [next].focus();
            }}
            initial={false}
            animate={{
              backgroundColor: i === part ? colors[i] + "19" : "#ffffff00",
            }}
            transition={{ duration: duration * 0.55, ease }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              border: 0,
              padding: "6px 7px",
              color: "#25252c",
              borderRadius: 9,
              fontFamily: "inherit",
              fontSize: 11,
              fontWeight: 530,
              cursor: "pointer",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: colors[i],
              }}
            />
            {name}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
