"use client";
import { useState, useRef, useEffect } from "react";
import { Radio } from "lucide-react";

export const info = {
  hint: "Tap to scan faster",
  description:
    "A rotating sweep illuminates nearby signals as it crosses them.",
  accent: "#1dbf78",
  category: "Loaders",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function RadarScanner({
  demo = true,
  accent = "#1dbf78",
  speed = 1,
  active = true,
}: Props = {}) {
  const [previous, setPrevious] = useState(demo);
  const [playing, setManual] = useState(demo);
  if (previous !== demo) {
    setPrevious(demo);
    setManual(demo);
  }

  const [fast, setFast] = useState(false);
  const t = 3.6;
  const dial = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Preserve the scan angle when changing speed, including its echoes.
    const rate = fast ? (speed * t) / 1.35 : speed;
    for (const effect of dial.current!.getAnimations({ subtree: true })) {
      effect.updatePlaybackRate(rate);
    }
  }, [fast, speed]);
  const run = active && playing ? "running" : "paused";
  return (
    <button
      type="button"
      ref={dial}
      aria-label={fast ? "Reduce scanning speed" : "Increase scanning speed"}
      aria-pressed={fast}
      onClick={() => {
        setManual(true);
        setFast(!fast);
      }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        width: 176,
        height: 176,
        background: "#111d1d",
        borderRadius: "50%",
        boxShadow: "inset 0 0 0 5px #ffffff10,0 8px 22px -8px #08221d66",
        border: 0,
        cursor: "pointer",
      }}
    >
      <style>{`@keyframes fk37scan{to{transform:rotate(360deg)}}@keyframes fk37ping{0%,100%{opacity:1;transform:scale(1.2)}50%,95%{opacity:.16;transform:scale(.76)}}`}</style>
      <span
        aria-hidden
        style={{
          position: "absolute",
          width: 158,
          height: 158,
          borderRadius: "50%",
          background:
            "repeating-conic-gradient(#d2fff16b 0deg 0.9deg, transparent 1deg 6deg)",
          maskImage: "radial-gradient(transparent 64%,black 65%)",
        }}
      />
      {[46, 80, 119, 157].map((r) => (
        <span
          key={r}
          style={{
            position: "absolute",
            width: r,
            height: r,
            borderRadius: r,
            border: "1px solid #d2fff126",
          }}
        />
      ))}
      <span
        style={{
          position: "absolute",
          width: 156,
          height: 156,
          borderRadius: "50%",
          background:
            "conic-gradient(transparent 66%," +
            accent +
            "99," +
            accent +
            " 99.6%)",
          animation: "fk37scan " + t + "s linear infinite " + run,
        }}
      />
      {[24, 114, 139, 253, 305].map((angle, i) => (
        <span
          key={angle}
          style={{
            position: "absolute",
            transform:
              "rotate(" +
              angle +
              "deg) translateY(-" +
              [51, 67, 35, 64, 45][i] +
              "px)",
          }}
        >
          <span
            style={{
              display: "block",
              background: accent,
              width: 7,
              height: 7,
              borderRadius: 7,
              boxShadow: "0 0 10px " + accent,
              animation:
                "fk37ping " +
                t +
                "s ease-out " +
                t * (angle / 360 - 1) +
                "s infinite " +
                run,
            }}
          />
        </span>
      ))}
      <span
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 33,
          height: 33,
          borderRadius: 33,
          position: "relative",
          background: accent,
          color: "#fff",
        }}
      >
        <Radio size={20} />
      </span>
    </button>
  );
}
