"use client";
import { useRef, useState, useEffect } from "react";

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

  const pen = useRef<SVGGElement>(null);
  const ink = useRef<SVGGElement>(null);
  const clock = useRef(64);
  useEffect(() => {
    const nib = pen.current!;
    const lines = Array.from(ink.current!.querySelectorAll("path"));
    const lengths = lines.map((p) => p.getTotalLength());
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0;
    let last: number | null = null;
    // The clip repeats every 180 source frames. Only the timeline uses
    // that unit. Continuous interpolation keeps 90/120 Hz displays smooth.
    const draw = (time: number) => {
      const dt = last === null ? 0 : Math.min(time - last, 60);
      last = time;
      const t = (clock.current = (clock.current + dt * 0.06 * speed) % 180);
      if (!playing || !active || reduced.matches) last = null;
      const starts = [0, 49, 99];
      const durations = [29, 31, 24];
      const angleKeys = [
        [0, -14],
        [9, -3],
        [30, -22],
        [39, -35],
        [52, -17],
        [64, -24],
        [82, -41],
        [96, -34],
        [112, -16],
        [123, -6],
        [129, -24],
        [136, -71],
        [142, -85],
        [158, -64],
        [171, -32],
        [180, -14],
      ];
      const row = t < 49 ? 0 : t < 99 ? 1 : 2;
      const clamp = (v: number) => Math.max(0, Math.min(1, v));
      const ease = (v: number) => v * v * (3 - 2 * v);
      const progress = starts.map((start, i) =>
        clamp((t - start) / durations[i]),
      );
      const positions = progress.map((value, i) =>
        lines[i].getPointAtLength(value * lengths[i]),
      );
      let { x, y } = positions[row];
      const next = angleKeys.findIndex(([frame]) => frame > t);
      const [at, a] = angleKeys[next - 1],
        [end, b] = angleKeys[next];
      const angle = a + (b - a) * ease((t - at) / (end - at));
      const lift = t - starts[row] - durations[row];
      if (lift > 0 && row < 2) {
        const u = ease(lift / (starts[row + 1] - starts[row] - durations[row]));
        x += (positions[row + 1].x - x) * u;
        y += (positions[row + 1].y - y) * u - 4 * Math.sin(Math.PI * u);
      } else if (lift > 0) {
        const u = ease(clamp(lift / 17)),
          v = ease(clamp((t - 143) / 37));
        x += (74 - x) * u;
        y += (50 - y) * u;
        x += (24 - x) * v;
        y += (35 - y) * v - 12 * Math.sin(Math.PI * v);
      }
      lines.forEach((line, i) => {
        line.style.strokeDashoffset = String(1 - progress[i]);
        line.style.opacity = String(
          !progress[i] ? 0 : 1 - ease(clamp((t - 129) / 15)),
        );
      });
      nib.setAttribute("transform", `translate(${x} ${y}) rotate(${angle})`);
      if (playing && active && !reduced.matches)
        id = requestAnimationFrame(draw);
    };
    const restart = () => {
      cancelAnimationFrame(id);
      last = null;
      draw(performance.now());
    };
    restart();
    reduced.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(id);
      reduced.removeEventListener("change", restart);
    };
  }, [active, playing, speed]);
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
        placeItems: "center",
        position: "relative",
        border: 0,
        padding: "8px 0 18px",
        gap: 0,
        cursor: "pointer",
        borderRadius: 28,
        width: 161,
        background: "linear-gradient(145deg,#262628,#151516 75%)",
        boxShadow:
          "inset 0 1px 1px #ffffff38,0 12px 25px -9px #10102255,0 1px 2px #100e231c",
        animationPlayState: active && playing ? "running" : "paused",
        animationDuration: 3 / speed + "s",
      }}
    >
      <style>{`
      @keyframes fk5shine{from{background-position:115%}80%,to{background-position:-15%}}
      @media (prefers-reduced-motion:reduce){.fk5 span{animation:none!important}}`}</style>
      <svg
        width="114"
        height="105"
        viewBox="-2 0 114 105"
        fill="none"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#f8f6f1"
        aria-hidden
      >
        <path d="M16 18Q41 17 70 19L69 87Q44 86 16 88Q15 52 16 18Z" />
        <g ref={ink}>
          {[35, 55, 75].map((y, i) => (
            <path
              key={y}
              d={`M24 ${y}q7-2 11-8c-6 12 1 10 12-.4q-5 16 ${i === 2 ? 10 : 13} ${i === 2 ? 2 : 0}`}
              pathLength={1}
              strokeDasharray="1 1"
              style={{ strokeDashoffset: 1 }}
            />
          ))}
        </g>
        <g ref={pen} stroke={accent} transform="translate(44 55) rotate(-25)">
          <path
            fill="#1c1c1e"
            d="M9-1C19-14 41-17 44-6q1 4-6 6c8 2 3 9-6 8q2 7-8 4Q15 9 9-1Z"
          />
          <path d="M0 0q14-3 33-4" />
        </g>
      </svg>
      <span
        style={{
          fontWeight: 510,
          fontSize: 12,
          letterSpacing: "-.37px",
          color: "transparent",
          backgroundClip: "text",
          backgroundImage:
            "linear-gradient(98deg,#bbbbc0 33%,#ffffff 49%,#bbbbc0 64%)",
          backgroundSize: "320% 100%",
          animationName: "fk5shine",
          animationDuration: "inherit",
          animationPlayState: "inherit",
          animationIterationCount: "infinite",
        }}
      >
        Writing your note…
      </span>
    </button>
  );
}
