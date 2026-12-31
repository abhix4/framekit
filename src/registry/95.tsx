"use client";
import { useEffect, useState } from "react";
import { Coffee, Trees, Landmark, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
export const info = {
  hint: "Choose a pin",
  description:
    "A tiny city map recenters on each landmark and reveals its matching place card.",
  accent: "#ff5939",
  category: "Effects",
};
const pins = [
  [94, 139, "Verde Park", Trees],
  [167, 78, "Mica Coffee", Coffee],
  [238, 143, "Gallery 10", Landmark],
] as const;
export default function InteractiveMapPins({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: { demo?: boolean; active?: boolean; speed?: number; accent?: string } = {}) {
  const [spot, choose] = useState(-1);
  useEffect(() => {
    if (!demo || !active) return;
    const timer = setInterval(
      () => choose((s) => (s === 2 ? -1 : s + 1)),
      1600 / speed,
    );
    return () => clearInterval(timer);
  }, [demo, active, speed]);
  const pin = pins[spot];
  const spring = {
    type: "spring",
    stiffness: 240 * speed ** 2,
    damping: 28 * speed,
  } as const;
  return (
    <div
      style={{
        width: 274,
        height: 194,
        borderRadius: 23,
        position: "relative",
        background: "#e4e4dc",
        overflow: "hidden",
        boxShadow: "0 12px 24px -10px #23354635,0 0 0 4px white",
      }}
    >
      <motion.div
        style={{ position: "absolute", inset: 0 }}
        animate={
          pin
            ? { scale: 1.27, x: (137 - pin[0]) * 1.27, y: (78 - pin[1]) * 1.27 }
            : { scale: 1, x: 0, y: 0 }
        }
        transition={spring}
      >
        <svg
          width={650}
          height={540}
          style={{
            position: "absolute",
            left: -180,
            top: -160,
            transform: "rotate(-22deg)",
          }}
          aria-hidden="true"
        >
          <rect width="100%" height="100%" fill="#eceae6" />
          <rect x={200} y={216} width={100} height={72} fill="#abd49e" />
          <rect x={350} y={324} width={100} height={72} fill="#bfe1bb" />
          {Array.from({ length: 15 }, (_, i) => (
            <path
              key={i}
              d={"M" + i * 50 + " 0v540M0 " + i * 36 + "h650"}
              stroke="white"
              strokeWidth={i % 3 === 0 ? 6 : 3}
            />
          ))}
          <path
            d="M0 34C192 202 422 176 431 339S584 449 650 449"
            stroke="#a3d5fb"
            strokeWidth={26}
            fill="none"
          />
          <path
            d="M50 495L384 185Q402 169 556 159"
            stroke="white"
            strokeWidth={9}
            fill="none"
          />
        </svg>
        {pins.map(([x, y, name, Icon], i) => (
          <motion.button
            key={name}
            disabled={spot >= 0 && spot !== i}
            aria-pressed={spot === i}
            aria-label={name}
            onClick={() => choose(spot === i ? -1 : i)}
            animate={{
              opacity: spot < 0 || spot === i ? 1 : 0,
              scale: spot === i ? 1.17 : 1,
              y: spot === i ? -7 : 0,
            }}
            transition={spring}
            style={{
              width: 36,
              height: 36,
              background: i === spot ? accent : "#19191c",
              position: "absolute",
              left: x - 18,
              top: y - 18,
              boxShadow: "0 4px 8px #0003",
              color: "white",
              display: "grid",
              placeItems: "center",
              borderRadius: "50%",
              border: "2px solid white",
            }}
          >
            <Icon size={17} />
          </motion.button>
        ))}
      </motion.div>
      <AnimatePresence>
        {pin && (
          <motion.button
            key={spot}
            initial={{ y: 76 }}
            animate={{ y: 0 }}
            exit={{ y: 76 }}
            transition={spring}
            aria-label="Close place"
            onClick={() => choose(-1)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              position: "absolute",
              left: 12,
              right: 12,
              bottom: 12,
              padding: 14,
              borderRadius: 15,
              background: "white",
              fontWeight: 600,
            }}
          >
            {pin[2]}
            <X size={16} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
