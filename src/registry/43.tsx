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

  const [progress, setProgress] = useState(37);
  const position = useRef(0.37);
  const fill = useRef<HTMLSpanElement>(null);
  function reset() {
    setProgress(0);
    position.current = 0;
    fill.current!.style.clipPath = "inset(0 100% 0 0 round 5px)";
  }

  const done = progress >= 100;
  useEffect(() => {
    if (!active || !playing || (!demo && done)) return;
    if (done) {
      const timer = window.setTimeout(reset, 1400 / speed);
      return () => clearTimeout(timer);
    }

    let frame = 0,
      last = performance.now();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(67, now - last));
      last = now;
      const p = (position.current = Math.min(
        1,
        position.current + (dt * speed) / 4000,
      ));
      const percent = Math.floor(p * 100);
      setProgress(percent);
      const edge = reduced ? percent : p * 100;
      fill.current!.style.clipPath = `inset(0 ${100 - edge}% 0 0 round 5px)`;
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, active, done, demo, speed]);
  const Icon = done ? RotateCcw : !playing ? Play : Pause;
  const text = done
    ? "Exported"
    : (!playing ? "Paused" : "Exporting") + " · " + progress + "%";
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
          reset();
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
          ref={light ? fill : null}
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
                  clipPath: "inset(0 63% 0 0 round 5px)",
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
