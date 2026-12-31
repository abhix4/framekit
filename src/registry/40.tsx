"use client";
import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export const info = {
  hint: "Tap to play or pause",
  description: "A staggered audio waveform holds its shape on pause.",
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
      <style>{`@keyframes fk40bar{0%,100%{transform:scaleY(.12)}32%{transform:scaleY(.68)}47%{transform:scaleY(.36)}72%{transform:scaleY(1)}}`}</style>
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
      <span
        style={{ display: "flex", gap: 3, alignItems: "center" }}
        aria-hidden
      >
        {Array.from({ length: 25 }, (_, i) => (
          <span
            key={i}
            style={{
              width: 3,
              height: 16 + Math.abs(Math.sin(i * 0.52)) * 26,
              transition: "height " + 0.25 / speed + "s",
              background: accent,
              borderRadius: 4,
              animation:
                "fk40bar " +
                (1 + 0.18 * Math.sin(i * 2)) / speed +
                "s ease-in-out " +
                (-i * 0.08) / speed +
                "s infinite " +
                (active && playing ? "running" : "paused"),
            }}
          />
        ))}
      </span>
    </button>
  );
}
