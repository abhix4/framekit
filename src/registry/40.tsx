"use client";
import { useRef, useState, useEffect } from "react";
import { Pause, Play } from "lucide-react";

export const info = {
  hint: "Tap to play or pause",
  description:
    "A scrolling waveform keeps the same playhead position when paused and resumed.",
  accent: "#834ff3",
  category: "Loaders",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function WaveformLoader({
  demo = true,
  accent = "#834ff3",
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

  const strip = useRef<SVGPathElement>(null);
  const phase = useRef(0);
  useEffect(() => {
    const path = strip.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(50, now - last));
      last = now;
      const t = (phase.current += dt * speed * 0.014);
      const lead = Math.floor(t);
      let bars = "";
      for (let i = -1; i < 46; i++) {
        const a = i + lead;
        const beat = Math.sin(0.145 * a + 0.75) ** 4;
        const grain = Math.sin(0.84 * a + Math.cos(a * 0.19)) ** 2;
        const h = 0.8 + (3 + beat * 15) * (0.15 + 0.85 * grain);
        const x = (i - (t - lead)) * 3.45;
        bars += `M${x.toFixed(2)} ${(22 - h).toFixed(2)}v${(h * 2).toFixed(2)}`;
      }
      path.setAttribute("d", bars);
      if (playing && active && !media.matches)
        frame = requestAnimationFrame(tick);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      tick(last);
    };
    restart();
    media.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", restart);
    };
  }, [active, playing, speed]);
  return (
    <button
      type="button"
      onPointerDown={rememberPlayback}
      onKeyDown={rememberPlayback}
      onClick={togglePlayback}
      aria-label={!playing ? "Play waveform" : "Pause waveform"}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "white",
        gap: 18,
        boxShadow:
          "0 1px 2px #1216280f,0 5px 12px -3px #12162813,0 16px 30px -8px #17172a1c,inset 0 1px 0 #ffffffbd",
        border: 0,
        borderRadius: 50,
        height: 80,
        padding: "0 24px 0 16px",
        cursor: "pointer",
      }}
    >
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: accent,
          color: "white",
          width: 48,
          height: 48,
          borderRadius: 50,
        }}
      >
        {!playing ? (
          <Play size={21} fill="currentColor" />
        ) : (
          <Pause size={19} fill="currentColor" />
        )}
      </span>

      <svg
        aria-hidden
        width={149}
        height={44}
        viewBox="0 0 149 44"
        style={{
          maskImage:
            "linear-gradient(90deg,transparent,#000 7%,#000 91%,transparent)",
        }}
      >
        <path
          ref={strip}
          fill="none"
          stroke={accent}
          strokeWidth={2.15}
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
