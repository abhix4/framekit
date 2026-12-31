"use client";
import { useRef, useState, useEffect } from "react";

export const info = {
  hint: "Tap to play or pause",
  description:
    "A softly lit gradient orb expands and contracts in a breathing rhythm.",
  accent: "#7671ff",
  category: "Loaders",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function BreathingOrb({
  demo = true,
  accent = "#7671ff",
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

  const root = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    for (const layer of root.current!.getAnimations({ subtree: true }))
      layer.updatePlaybackRate(speed);
  }, [speed]);
  const run = active && !!playing ? "running" : "paused";
  return (
    <button
      ref={root}
      className="fk44"
      type="button"
      aria-label={!playing ? "Resume breathing" : "Pause breathing"}
      onPointerDown={rememberPlayback}
      onKeyDown={rememberPlayback}
      onClick={togglePlayback}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        cursor: "pointer",
        width: 195,
        height: 195,
        background: "none",
        border: 0,
      }}
    >
      <style>{`
@keyframes fk44breathe{0%,100%{transform:scale(.67)}47%,57%{transform:scale(1)}}
@keyframes fk44rotate{to{transform:rotate(360deg)}}
@keyframes fk44eddy{0%,100%{transform:rotate(0deg) scale(.83);opacity:.6}50%{transform:rotate(-180deg) scale(1.25);opacity:.95}100%{transform:rotate(-360deg) scale(.83)}}
@media (prefers-reduced-motion:reduce){.fk44 *{animation-play-state:paused!important}}
`}</style>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            width: 105 + 28 * i,
            height: 105 + 28 * i,
            borderRadius: "50%",
            border: "1px solid " + accent + "35",
            animation:
              "fk44breathe " +
              6 +
              "s ease-in-out " +
              (-4 + i * 0.23) +
              "s infinite " +
              run,
          }}
        />
      ))}
      <span
        style={{
          width: 126,
          height: 126,
          borderRadius: "50%",
          position: "relative",
          boxShadow: "0 12px 38px -7px " + accent + "88",
          overflow: "hidden",
          backgroundColor: accent,
          animation:
            "fk44breathe " + 6 + "s ease-in-out " + -4 + "s infinite " + run,
        }}
      >
        <span
          style={{
            position: "absolute",
            inset: -12,
            background:
              "radial-gradient(ellipse at 70% 20%,#5ff8ff 5%,transparent 56%),radial-gradient(ellipse at 15% 70%,#ffb0ea,transparent 53%),radial-gradient(ellipse at 75% 83%,#4815cb,transparent 46%)",
            animation: "fk44rotate " + 8 + "s linear infinite " + run,
          }}
        />
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: -18,
            background:
              "radial-gradient(ellipse 44% 23% at 35% 32%,#ffe4f4a8,transparent),radial-gradient(ellipse 45% 28% at 65% 65%,#46b9ffc9,transparent)",
            animation: "fk44eddy 5.5s ease-in-out infinite " + run,
          }}
        />
        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            boxShadow:
              "inset 2px 5px 10px #ffffffc9,inset -2px -3px 12px #ffffff75",
            background:
              "radial-gradient(ellipse at 35% 28%,#ffffff90,transparent 40%)",
          }}
        />
      </span>
    </button>
  );
}
