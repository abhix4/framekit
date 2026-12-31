"use client";
import { useEffect, useId, useState } from "react";
import { Coffee, Trees, Landmark, X, ChevronRight } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
export const info = {
  hint: "Choose a pin",
  description:
    "Focus a place, then swipe the place card to visit its neighbors. The icon stays anchored while the map zooms beneath it.",
  accent: "#ff5939",
  category: "Effects",
  spring: [250, 28, 1],
};
const pins = [
  {
    x: 67,
    y: 123,
    name: "Verde Park",
    meta: "Greenway · 6 min",
    Icon: Trees,
    color: "#157d5c",
  },
  {
    x: 131,
    y: 60,
    name: "Mica Coffee",
    meta: "Café · 3 min",
    Icon: Coffee,
    color: "#b0522f",
  },
  {
    x: 214,
    y: 119,
    name: "Gallery 10",
    meta: "Exhibitions · 8 min",
    Icon: Landmark,
    color: "#5557b2",
  },
];
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
  stiffness?: number;
  damping?: number;
  mass?: number;
};
export default function InteractiveMapPins({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  stiffness = 250,
  damping = 28,
  mass = 1,
}: Props = {}) {
  const [spot, choose] = useState(-1);
  const reduced = useReducedMotion();
  const uid = useId();
  useEffect(() => {
    if (!demo || !active) return;
    const go = () => choose((s) => (s === 2 ? -1 : s + 1));
    const initial = setTimeout(go, 110 / speed),
      timer = setInterval(go, 1780 / speed);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [active, demo, speed]);
  const pin = pins[spot];
  const spring = reduced
    ? { duration: 0 }
    : {
        type: "spring" as const,
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
      };
  const close = () => choose(-1);
  const cycle = (dir: number) => choose((i) => (i + 3 + dir) % 3);
  return (
    <div
      style={{
        width: 276,
        height: 200,
        borderRadius: 24,
        position: "relative",
        overflow: "hidden",
        background: "#e8e5de",
        boxShadow: "0 12px 24px -10px #23354635,0 0 0 4px white",
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && pin) {
          e.stopPropagation();
          e.preventDefault();
          close();
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          cycle(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <motion.div
        style={{ position: "absolute", inset: 0 }}
        initial={false}
        animate={
          pin
            ? {
                scale: 1.48,
                x: (138 - pin.x) * 1.48,
                y: (100 - pin.y) * 1.48 - 25,
              }
            : { scale: 1, x: 0, y: 0 }
        }
        transition={spring}
      >
        <svg
          width={660}
          height={540}
          style={{
            position: "absolute",
            left: -192,
            top: -170,
            maxWidth: "none",
          }}
          aria-hidden
          onClick={close}
        >
          <defs>
            <pattern
              id={uid}
              patternUnits="userSpaceOnUse"
              width={87}
              height={66}
              patternTransform="rotate(-24)"
            >
              <rect width="87" height="66" fill="#ecebe8" />
              <path
                d="M0 0H87V66H0ZM0 33H87M39 0v33M52 33v33"
                stroke="#fff"
                strokeWidth={4}
                fill="none"
              />
              <path
                d="M7 7h14v8H7Zm0 10h10v8H7Zm20 0h6v10h-6Zm31 20h21v8H58Zm0 12h13v11H58ZM46 8h31v14H46ZM9 40h31v15H9Z"
                fill="#dfdfda"
              />
            </pattern>
          </defs>
          <rect width="660" height="540" fill={"url(#" + uid + ")"} />
          <path
            d="M192 309l82-49 30 52-47 21-21 23Z"
            fill="#b1da9e"
            stroke="white"
            strokeWidth="5"
          />
          <path
            d="M215 322Q233 311 236 292M240 345L251 303L278 285"
            stroke="#e0f6da"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M0 35C192 202 347 114 365 269S584 449 660 449"
            stroke="#a0d6f3"
            strokeWidth={27}
            fill="none"
          />
          <path
            d="M50 495L385 185Q402 169 556 159M270 344L461 258"
            stroke="#d0cfc6"
            strokeWidth={10}
            fill="none"
          />
          <path
            d="M50 495L385 185Q402 169 556 159M270 344L461 258"
            stroke="white"
            strokeWidth={8}
            fill="none"
          />
          <g
            fill="#8c9195"
            textAnchor="middle"
            fontSize="7"
            letterSpacing="1.2"
            fontWeight="650"
          >
            <text x="249" y="227">
              NORTH END
            </text>
            <text x="391" y="233">
              DOCKSIDE
            </text>
            <text x="323" y="332">
              OLD TOWN
            </text>
          </g>
        </svg>
        {pins.map(({ x, y, Icon, name, color }, i) => (
          <motion.button
            type="button"
            key={name}
            aria-label={name}
            aria-pressed={spot === i}
            tabIndex={pin && spot !== i ? -1 : 0}
            onClick={() => choose(spot === i ? -1 : i)}
            whileTap={{ scale: 0.88 }}
            initial={false}
            animate={{
              opacity: !pin || spot === i ? 1 : 0,
              scale: spot === i ? 1.08 : pin ? 0.68 : 1,
              y: spot === i ? -5 : 0,
            }}
            transition={spring}
            style={{
              pointerEvents: pin && spot !== i ? "none" : "auto",
              position: "absolute",
              left: x - 18,
              top: y - 18,
              width: 36,
              height: 36,
              background: i === spot ? accent : color,
              borderRadius: "50%",
              boxShadow: "0 4px 8px #26303444",
              color: "white",
              display: "grid",
              placeItems: "center",
              border: "2px solid white",
            }}
          >
            <Icon size={17} />
            {spot === i && !reduced && (
              <motion.span
                aria-hidden
                initial={{ scale: 0.8, opacity: 0.6 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ duration: 0.62 / speed, ease: "easeOut" }}
                style={{
                  position: "absolute",
                  inset: -2,
                  borderRadius: "50%",
                  border: "1px solid " + accent,
                }}
              />
            )}
          </motion.button>
        ))}
      </motion.div>
      <AnimatePresence>
        {pin && (
          <motion.div
            initial={{ y: 84 }}
            animate={{ y: 0 }}
            exit={{ y: 84 }}
            transition={spring}
            style={{
              position: "absolute",
              left: 10,
              right: 10,
              bottom: 10,
              borderRadius: 18,
              background: "#fffffff5",
              boxShadow: "0 5px 16px #19264222",
              overflow: "hidden",
            }}
          >
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.32}
              dragMomentum={false}
              onDragEnd={(_, g) => {
                if (Math.abs(g.offset.x) > 34 || Math.abs(g.velocity.x) > 400)
                  cycle(g.offset.x > 0 ? -1 : 1);
              }}
              style={{
                height: 63,
                display: "flex",
                alignItems: "center",
                touchAction: "pan-y",
                cursor: "grab",
                padding: "0 9px 0 14px",
              }}
            >
              <motion.div
                key={spot}
                aria-live="polite"
                initial={reduced ? false : { opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.21 / speed, delay: 0.06 / speed }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  flex: 1,
                }}
              >
                <span
                  style={{
                    display: "grid",
                    placeItems: "center",
                    width: 34,
                    height: 34,
                    borderRadius: 11,
                    background: pin.color + "15",
                    color: pin.color,
                  }}
                >
                  <pin.Icon size={17} />
                </span>
                <span style={{ display: "grid", gap: 2 }}>
                  <strong style={{ letterSpacing: "-.03em", fontSize: 13 }}>
                    {pin.name}
                  </strong>
                  <span style={{ color: "#686869", fontSize: 10 }}>
                    {pin.meta}
                  </span>
                </span>
              </motion.div>
              <button
                type="button"
                aria-label="Next place"
                onClick={() => cycle(1)}
                style={{ padding: 7 }}
              >
                <ChevronRight size={17} />
              </button>
              <button
                type="button"
                aria-label="Close place"
                onClick={close}
                style={{
                  padding: 7,
                  borderRadius: "50%",
                  background: "#f2f2f4",
                }}
              >
                <X size={16} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
