"use client";
import { useRef, useState, useEffect } from "react";
import { Check, Pause, Play, RotateCcw } from "lucide-react";

export const info = {
  hint: "Tap to play, pause or restart",
  description:
    "A capsule fills as the export percentage climbs and resolves to a check.",
  accent: "#4369ff",
  category: "Loaders",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function ProgressCapsule({
  demo = true,
  accent = "#4369ff",
  speed = 1,
  active = true,
}: Props = {}) {
  const [previous, setPrevious] = useState(demo);
  const [playing, setManual] = useState(demo);
  const pressed = useRef<boolean | null>(null);
  function rememberPlayback() {
    pressed.current = playing;
  }
  function togglePlayback() {
    const wasPlaying = pressed.current ?? playing;
    pressed.current = null;
    setManual(!wasPlaying);
  }
  if (previous !== demo) {
    setPrevious(demo);
    setManual(demo);
  }

  const [progress, setProgress] = useState(0.37);

  const done = progress >= 1;
  useEffect(() => {
    if (!active || !playing || (!demo && done)) return;
    if (done) {
      const timer = window.setTimeout(() => setProgress(0), 1400 / speed);
      return () => clearTimeout(timer);
    }
    const timer = window.setInterval(
      () => setProgress((p) => Math.min(1, p + speed / 125)),
      32,
    );
    return () => clearInterval(timer);
  }, [playing, active, done, demo, speed]);
  const Icon = done ? RotateCcw : !playing ? Play : Pause;
  const text = done
    ? "Exported"
    : (!playing ? "Paused" : "Exporting") +
      " · " +
      Math.floor(progress * 100) +
      "%";
  return (
    <button
      type="button"
      aria-label={
        done ? "Restart export" : !playing ? "Resume export" : "Pause export"
      }
      onPointerDown={rememberPlayback}
      onKeyDown={rememberPlayback}
      onClick={() => {
        if (done) {
          setProgress(0);
          setManual(true);
        } else togglePlayback();
      }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: 62,
        width: 237,
        borderRadius: 50,
        border: 0,
        background: "#fff",
        color: "#171719",
        position: "relative",
        boxShadow:
          "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
        cursor: "pointer",
        fontWeight: 550,
        letterSpacing: -0.3,
        fontSize: 14,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {[false, true].map((light) => (
        <span
          key={String(light)}
          aria-hidden={light}
          style={{
            display: "flex",
            gap: 6,
            alignItems: "center",
            position: "absolute",
            inset: 5,
            borderRadius: 50,
            padding: "0 11px 0 19px",
            ...(light
              ? {
                  background: accent,
                  color: "#fff",
                  clipPath:
                    "inset(0 " + 100 * (1 - progress) + "% 0 0 round 5px)",
                }
              : {}),
          }}
        >
          {done && <Check size={17} strokeWidth={3} />}
          {text}
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 33,
              height: 33,
              borderRadius: 40,
              marginLeft: "auto",
              background: light ? "#fff3" : "#f2f2f4",
            }}
          >
            <Icon size={16} />
          </span>
        </span>
      ))}
    </button>
  );
}
