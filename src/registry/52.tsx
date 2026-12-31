"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { MessageCircle, Calendar, Headphones } from "lucide-react";

export const info = {
  hint: "Tap to expand or group",
  description:
    "Notifications spread out from a layered stack into a compact inbox.",
  accent: "#6952f5",
  category: "Cards",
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
};
export default function NotificationStack({
  demo = false,
  accent = "#6952f5",
  speed = 1,
  active = true,
  stiffness = 340,
  damping = 30,
  mass = 1,
}: Props = {}) {
  const [step, setStep] = useState(0);
  const next = () => setStep((x) => x + 1);
  useEffect(() => {
    if (!demo || !active) return;
    let interval = 0;
    const lead = window.setTimeout(() => {
      next();
      interval = window.setInterval(next, 2300 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const open = step % 2 === 1;
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label="Show notifications"
      onClick={next}
      style={{
        position: "relative",
        width: 245,
        height: 193,
        cursor: "pointer",
        border: 0,
        background: "transparent",
        color: "#121316",
      }}
    >
      {[2, 1, 0].map((i) => {
        const Icon = [MessageCircle, Calendar, Headphones][i];
        return (
          <motion.span
            key={i}
            initial={false}
            animate={{
              y: open ? (i - 1) * 67 : (i - 1) * 14,
              scale: open ? 1 : 1 - 0.068 * i,
              opacity: open ? 1 : 1 - i * 0.085,
            }}
            transition={{
              ...{
                type: "spring",
                stiffness: stiffness * speed ** 2,
                damping: damping * speed,
                mass,
              },
              delay: ((open ? i : 2 - i) * 0.045) / speed,
            }}
            style={{
              position: "absolute",
              left: 0,
              top: "50%",
              marginTop: -29,
              width: "100%",
              padding: "11px 13px",
              height: 59,
              borderRadius: 16,
              display: "flex",
              gap: 11,
              alignItems: "center",
              textAlign: "left",
              boxShadow:
                "0 0 0 1px #17173008,0 2px 4px #1717300d,0 7px 15px -6px #1717301c",
              background: "white",
            }}
          >
            <span
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 36,
                height: 36,
                borderRadius: 12,
                color: "white",
                background: [accent, "#ec5661", "#f7a22e"][i],
              }}
            >
              <Icon size={19} />
            </span>
            <span style={{ display: "grid", gap: 3, lineHeight: 1.2 }}>
              <span
                style={{ fontSize: 13, fontWeight: 610, letterSpacing: -0.37 }}
              >
                {["Theo", "Design review", "Now playing"][i]}
              </span>
              <span
                style={{ fontSize: 12, color: "#717179", letterSpacing: -0.27 }}
              >
                {
                  [
                    "Meet at the studio?",
                    "Starts in 15 minutes",
                    "Evening mix",
                  ][i]
                }
              </span>
            </span>
            <span
              style={{
                position: "absolute",
                right: 14,
                top: 13,
                fontSize: 10,
                color: "#939399",
              }}
            >
              {["now", "9m", "12m"][i]}
            </span>
          </motion.span>
        );
      })}
    </button>
  );
}
