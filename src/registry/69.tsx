"use client";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { Mic, Pause, AudioLines } from "lucide-react";

export const info = {
  hint: "Tap to record",
  description:
    "A simulated recording scrolls past the playhead. Pause and resume at the same timestamp.",
  accent: "#ff5b50",
  category: "Data",
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");
// Generate a reproducible signal with bursts and gaps. No audio device is used.
function signal(i: number) {
  const envelope = Math.max(
    0.03,
    Math.sin(i * 0.161) * 0.43 +
      Math.cos(i * 0.32) * 0.28 +
      Math.sin(i * 0.034) * 0.22 +
      0.34,
  );
  const energy =
    Math.abs(Math.sin(i * 2.03) + Math.cos(i * 0.43)) * 0.36 + 0.29;
  return 1 + Math.min(30, 32 * envelope * energy);
}

export default function LiveWaveform({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: Props = {}) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [recording, setRecording] = useState(false);
  const elapsed = useMotionValue(0);
  const time = useTransform(elapsed, (value) => {
    const n = Math.floor(value * 10) % 36000;
    return (
      pad(Math.floor(n / 600)) +
      ":" +
      pad(Math.floor(n / 10) % 60) +
      "." +
      (n % 10)
    );
  });
  const running = recording || demo;

  useEffect(() => {
    const host = canvas.current;
    const ctx = host?.getContext("2d");
    if (!host || !ctx) return;
    const scale = Math.min(3, Math.max(2, window.devicePixelRatio));
    host.width = 220 * scale;
    host.height = 78 * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    function draw(context: CanvasRenderingContext2D) {
      const samples = elapsed.get() * 22;
      const offset = (samples % 1) * 3.6;
      context.clearRect(0, 0, 220, 78);
      context.lineCap = "round";
      for (let index = 0; index < 63; index++) {
        const x = index * 3.6 - offset;
        const amplitude = signal(index + Math.floor(samples) + 36);
        const fade = Math.min(1, x / 18, (220 - x) / 19);
        context.globalAlpha = Math.max(0, fade);
        context.beginPath();
        context.strokeStyle = x < 177 ? accent : "#777a89";
        context.lineWidth = 2.05;
        context.moveTo(x, 34 - amplitude);
        context.lineTo(x, 34 + amplitude);
        context.stroke();
        context.beginPath();
        context.lineWidth = 1;
        context.strokeStyle = "#676873";
        context.moveTo(x, 76);
        context.lineTo(
          x,
          76 - ((index + Math.floor(samples)) % 11 === 0 ? 6 : 1),
        );
        context.stroke();
      }
      context.globalAlpha = 1;
    }
    draw(ctx);
    if (!running || !active) return;
    const start = performance.now(),
      origin = elapsed.get();
    if (reduced) {
      if (demo) return;
      const tick = window.setInterval(
        () =>
          elapsed.set(origin + ((performance.now() - start) * speed) / 1000),
        100,
      );
      return () => clearInterval(tick);
    }
    let id = 0;
    function frame(now: number) {
      elapsed.set(origin + (Math.max(0, now - start) * speed) / 1000);
      draw(ctx!);
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [elapsed, active, running, speed, accent, reduced, demo]);
  return (
    <motion.button
      type="button"
      aria-label={
        running ? "Pause recording simulation" : "Start recording simulation"
      }
      aria-pressed={running}
      onClick={() => setRecording(!running)}
      whileTap={{ scale: reduced ? 1 : 0.98 }}
      style={{
        fontFamily: "inherit",
        border: "1px solid #ffffff15",
        padding: "16px 17px 13px",
        background: "linear-gradient(157deg,#262830 0%,#131419 80%)",
        color: "#fff",
        borderRadius: 27,
        cursor: "pointer",
        boxShadow: "0 2px 3px #0002,0 18px 29px -13px #090a1e49",
        width: 256,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontWeight: 540,
          fontSize: 13,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {running ? (
            <AudioLines size={16} color={accent} />
          ) : (
            <Mic size={16} color={accent} />
          )}
          {running ? "Recording" : "Voice memo"}
        </div>
        <motion.span
          style={{
            fontVariantNumeric: "tabular-nums",
            fontWeight: 550,
            fontSize: 12,
            color: "#d9dae2",
          }}
        >
          {time}
        </motion.span>
      </div>
      <div style={{ position: "relative", margin: "12px 0 10px" }}>
        <canvas
          ref={canvas}
          aria-hidden="true"
          style={{ display: "block", width: "100%", height: 78 }}
        />
        <div
          style={{
            position: "absolute",
            height: 74,
            top: -2,
            left: 177,
            width: 1.5,
            background: "#fff",
            borderRadius: 2,
          }}
        >
          <span
            style={{
              position: "absolute",
              width: 6,
              height: 6,
              left: -2.25,
              borderRadius: "50%",
              background: "white",
            }}
          />
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <motion.div
          initial={false}
          animate={{ backgroundColor: running ? "#ffffff20" : accent }}
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            boxShadow: "0 0 0 2px #ffffff38, inset 0 0 0 3px #191a20",
          }}
        >
          {running && <Pause size={12} fill="white" />}
        </motion.div>
      </div>
    </motion.button>
  );
}
