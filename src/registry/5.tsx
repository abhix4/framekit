"use client";
import { useRef, useState } from "react";

export const info = {
  hint: "Tap to play or pause",
  description:
    "A quill sketches a note line by line and lifts as the page clears.",
  accent: "#bdcaff",
  category: "Loaders",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};
export default function AIThinkingAnimation({
  demo = true,
  accent = "#bdcaff",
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

  const duration = 3.1 / speed;
  return (
    <button
      type="button"
      className="fk5"
      onPointerDown={rememberPlayback}
      onKeyDown={rememberPlayback}
      onClick={togglePlayback}
      aria-label={!playing ? "Resume animation" : "Pause animation"}
      style={{
        display: "grid",
        justifyItems: "center",
        gap: 13,
        background: "transparent",
        border: 0,
        cursor: "pointer",
        padding: 12,
        animationPlayState: active && !!playing ? "running" : "paused",
        animationDuration: duration + "s",
        animationDelay: -duration * 0.48 + "s",
      }}
    >
      <style>{`
.fk5 *{animation-duration:inherit;animation-delay:inherit;animation-play-state:inherit;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.44,0,.32,1)}
@keyframes fk5ink{0%,10%{stroke-dashoffset:100} 57%,78%{stroke-dashoffset:0;opacity:1} 92%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes fk5pen{0%,100%{transform:translate(13px,-13px) rotate(6deg)} 11%{transform:translate(0,0)} 22%{transform:translate(22px,0)} 28%{transform:translate(0,8px)} 39%{transform:translate(22px,8px)} 45%{transform:translate(0,16px)} 55%{transform:translate(13px,16px)} 75%{transform:translate(27px,-6px) rotate(14deg)}}
@keyframes fk5shine{0%,100%{background-position:100%}80%{background-position:0%}}
`}</style>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 94,
          height: 94,
          background: "linear-gradient(150deg,#37383c,#0c0c10)",
          borderRadius: 28,
          boxShadow:
            "inset 0 1px 2px #ffffff45,0 1px 2px #0003,0 12px 26px -8px #15152350",
        }}
      >
        <svg
          width="74"
          height="74"
          viewBox="0 0 74 74"
          fill="none"
          strokeWidth="2.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="white"
          aria-hidden
        >
          <path d="M39 15H21a6 6 0 0 0-6 6v33a6 6 0 0 0 6 6h29a6 6 0 0 0 6-6V39" />
          <path
            d="M25 30h21M25 38h21M25 46h13"
            pathLength="100"
            strokeDasharray={100}
            style={{ animationName: "fk5ink" }}
          />
          <g style={{ animationName: "fk5pen", transformOrigin: "25px 30px" }}>
            <path
              d="M25 30Q30 2 52 5l-4 9-7 3 5 .2Q39 27 25 30Z"
              fill={accent}
              stroke={accent}
            />
            <path d="M25 30q7-11 17-17" strokeWidth="1.8" stroke="#212227" />
          </g>
        </svg>
      </div>
      <span
        style={{
          fontWeight: 520,
          fontSize: 15,
          letterSpacing: "-.48px",
          color: "transparent",
          backgroundClip: "text",
          backgroundImage:
            "linear-gradient(95deg,#24242a 36%,#aaaab6 50%,#24242a 64%)",
          backgroundSize: "320% 100%",
          animationName: "fk5shine",
        }}
      >
        Thinking…
      </span>
    </button>
  );
}
