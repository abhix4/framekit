"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Archive, Undo2 } from "lucide-react";

export const info = {
  hint: "Archive the message and tap Undo",
  description:
    "An archived message collapses into a snackbar that restores the original row.",
  accent: "#ffd174",
  category: "Feedback",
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
export default function UndoSnackbar({
  demo = false,
  accent = "#ffd174",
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
      interval = window.setInterval(next, 2400 / speed);
    }, 133 / speed);
    return () => {
      window.clearTimeout(lead);
      window.clearInterval(interval);
    };
  }, [active, demo, speed]);

  const archived = step % 2 === 1;
  return (
    <motion.div
      initial={false}
      animate={{
        width: archived ? 212 : 270,
        height: archived ? 51 : 75,
        borderRadius: archived ? 26 : 18,
        backgroundColor: archived ? "#202124" : "#ffffff",
      }}
      transition={{
        type: "spring",
        stiffness: stiffness * speed ** 2,
        damping: damping * speed,
        mass,
      }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 1px 4px #1112,0 14px 26px -10px #1c1e2b25",
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={{ y: 13, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.14 / speed }}
          style={{
            display: "flex",
            alignItems: "center",
            position: "absolute",
            gap: 10,
            width: "100%",
            padding: "0 13px",
            whiteSpace: "nowrap",
          }}
        >
          {archived ? (
            <span
              role="status"
              style={{
                fontWeight: 510,
                color: "white",
                letterSpacing: -0.27,
                paddingLeft: 5,
                fontSize: 13,
              }}
            >
              Email archived
            </span>
          ) : (
            <>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 40,
                  height: 40,
                  borderRadius: 40,
                  background: accent,
                  color: "#221524",
                  fontWeight: 640,
                  fontSize: 16,
                }}
              >
                S
              </span>
              <span
                style={{
                  display: "grid",
                  fontSize: 13,
                  lineHeight: 1.4,
                  letterSpacing: -0.3,
                  textAlign: "left",
                  color: "#787984",
                }}
              >
                <strong
                  style={{ fontWeight: 630, fontSize: 14, color: "#202124" }}
                >
                  Sam Parker
                </strong>
                Project handoff
              </span>
            </>
          )}
        </motion.div>
      </AnimatePresence>
      <motion.button
        type="button"
        aria-label={archived ? "Undo archive" : "Archive message"}
        onClick={next}
        whileTap={{ scale: 0.88 }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "absolute",
          right: 11,
          border: 0,
          cursor: "pointer",
          background: archived ? "transparent" : "#f4f4f5",
          color: archived ? accent : "#363738",
          height: 38,
          borderRadius: 40,
          width: archived ? 70 : 38,
          padding: 0,
          gap: 5,
          fontSize: 13,
          fontWeight: 590,
        }}
      >
        {archived ? (
          <>
            <Undo2 size={15} />
            Undo
          </>
        ) : (
          <Archive size={17} />
        )}
      </motion.button>
    </motion.div>
  );
}
