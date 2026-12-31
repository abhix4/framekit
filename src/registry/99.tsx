"use client";
import { gestureAt, useGesturePlayback } from "../trajectory";
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type PointerEvent,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { ChevronUp, Pause, Play, RotateCcw, RotateCw } from "lucide-react";
export const info = {
  hint: "Tap or pull the player up",
  description:
    "Drag the artwork up to reveal transport controls or pull down to collapse. Artwork and controls share one timeline while the track keeps playing.",
  accent: "#ff8e52",
  category: "Effects",
  spring: [330, 30, 1],
};
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
  src?: string;
  title?: string;
  artist?: string;
  stiffness?: number;
  damping?: number;
  mass?: number;
};
function time(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
export default function ExpandableMusicPlayer({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  src = "/stillwater.mp3",
  title = "Stillwater",
  artist = "Framekit Studio",
  stiffness = 330,
  damping = 30,
  mass = 1,
}: Props = {}) {
  const [open, expand] = useState(false),
    [playing, play] = useState(false),
    [length, duration] = useState(0),
    [now, seek] = useState(0),
    [error, fail] = useState(false),
    [scrubbing, scrub] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  const reduced = useReducedMotion();
  const phase = useMotionValue(0),
    fraction = useMotionValue(0);
  const height = useTransform(phase, (p) => 72 + p * 136);
  const artScale = useTransform(phase, (p) => 1 + 0.56 * p);
  const artX = useTransform(phase, (p) => 11 + 6 * p),
    artY = useTransform(phase, (p) => 11 + 8 * p);
  const textX = useTransform(phase, (p) => 74 + 36 * p),
    textY = useTransform(phase, (p) => 18 + 24 * p);
  const buttonX = useTransform(phase, (p) => 207 - 95 * p),
    buttonY = useTransform(phase, (p) => 16 + 139 * p);
  const rotation = useTransform(phase, (p) => 180 * p);
  const reveal = useTransform(phase, [0.48, 0.93], [0, 1]);
  const rise = useTransform(phase, (p) => 25 * (1 - p));
  const grip = useRef<{
    id: number;
    start: number;
    origin: number;
    scale: number;
    moved: boolean;
    v: number;
    t: number;
    last: number;
  } | null>(null);
  const target = useRef(false);
  const settle = useCallback(
    (value: boolean) => {
      target.current = value;
      expand(value);
      if (reduced) phase.jump(Number(value));
      else
        animate(phase, Number(value), {
          type: "spring",
          stiffness: stiffness * speed ** 2,
          damping: damping * speed,
          mass,
        });
    },
    [phase, reduced, stiffness, damping, speed, mass],
  );
  const syncTrack = useCallback(
    (audio: HTMLAudioElement) => {
      const durationSec = Number.isFinite(audio.duration) ? audio.duration : 0;
      duration(durationSec);
      seek(audio.currentTime);
      fraction.set(durationSec ? audio.currentTime / durationSec : 0);
    },
    [fraction],
  );
  useEffect(() => {
    if (player.current) syncTrack(player.current);
  }, [src, syncTrack]);
  useEffect(() => {
    if (!active) player.current?.pause();
  }, [active]);

  const script = [
    [0, 0],
    [105, 0],
    [224, 0.12],
    [393, 0.64],
    [554, 1.017],
    [720, 1],
    [1650, 1],
    [1850, 0.67],
    [1950, 0.65],
    [2150, 1.014],
    [2260, 1],
    [2760, 1],
    [2950, 0.74],
    [3110, 0.12],
    [3220, -0.008],
    [3370, 0],
  ];
  const entry = useRef<number | null>(null);
  const rewind = useGesturePlayback(
    demo && active && !reduced,
    speed,
    4040,
    (t, dt) => {
      if (grip.current) return;
      if (entry.current === null) {
        phase.stop();
        entry.current = phase.get();
      } else if (t < dt) entry.current = 0;
      const value = gestureAt(script, t);
      const position =
        t < 625 ? value + entry.current * Math.max(0, 1 - value) : value;
      phase.set(position);
      if (target.current !== position >= 0.5) {
        target.current = position >= 0.5;
        expand(target.current);
      }
    },
  );
  function change(value: boolean) {
    entry.current = null;
    rewind();
    settle(value);
  }
  useEffect(() => {
    const audio = player.current;
    if (!audio || !playing || !active || !open || !length || reduced) return;
    let id = 0;
    function tick() {
      if (audio) fraction.set(clamp(audio.currentTime / length));
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, open, active, length, reduced, fraction]);
  function jump(t: number) {
    if (!length || !player.current) return;
    const next = Math.max(0, Math.min(length, t));
    player.current.currentTime = next;
    seek(next);
    fraction.set(next / length);
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const p = grip.current;
    if (!p || p.id !== e.pointerId) return;
    grip.current = null;
    const v = e.timeStamp - p.t > 100 ? 0 : p.v;
    change(
      cancel
        ? target.current
        : !p.moved
          ? !target.current
          : phase.get() + Math.min(0.46, Math.max(-0.46, v * 110)) > 0.5,
    );
  }
  return (
    <motion.div
      style={{
        height,
        width: 264,
        position: "relative",
        background: "#19181e",
        color: "white",
        borderRadius: 24,
        overflow: "hidden",
        boxShadow: "0 18px 32px -14px #15151c66,inset 0 1px 1px #fff2",
      }}
    >
      <audio
        ref={player}
        src={src}
        preload="metadata"
        onPlay={(e) => {
          syncTrack(e.currentTarget);
          play(true);
        }}
        onPause={() => play(false)}
        onEnded={() => play(false)}
        onTimeUpdate={(e) => syncTrack(e.currentTarget)}
        onLoadedMetadata={(e) => syncTrack(e.currentTarget)}
        onDurationChange={(e) => syncTrack(e.currentTarget)}
      />
      <motion.div
        style={{
          position: "absolute",
          inset: 0,
          opacity: phase,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at top left," +
            accent +
            "7d, transparent 72%),radial-gradient(ellipse at 93% 114%,#703a5766,transparent 74%)",
        }}
      />
      <button
        type="button"
        aria-label={open ? "Collapse player" : "Expand player"}
        aria-expanded={open}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: open ? 107 : 72,
          touchAction: "none",
          cursor: "grab",
          textAlign: "left",
          color: "inherit",
        }}
        onClick={(e) => {
          if (!e.detail) change(!open);
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          phase.stop();
          grip.current = {
            id: e.pointerId,
            origin: phase.get(),
            start: e.clientY,
            last: e.clientY,
            t: e.timeStamp,
            v: 0,
            moved: false,
            scale: 264 / e.currentTarget.getBoundingClientRect().width,
          };
        }}
        onPointerMove={(e) => {
          const p = grip.current;
          if (!p || e.pointerId !== p.id) return;
          const dy = (p.start - e.clientY) * p.scale;
          if (!p.moved && Math.abs(dy) < 4) return;
          const dt = Math.max(4, e.timeStamp - p.t);
          p.v +=
            (((p.last - e.clientY) * p.scale) / (dt * 68) - p.v) *
            (1 - Math.exp(-dt / 32));
          p.last = e.clientY;
          p.t = e.timeStamp;
          p.moved = true;
          phase.set(clamp(p.origin + dy / 68));
        }}
        onPointerUp={(e) => release(e)}
        onPointerCancel={(e) => release(e, true)}
        onLostPointerCapture={(e) => release(e, true)}
      >
        <motion.span
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 50,
            height: 50,
            scale: artScale,
            transformOrigin: "0 0",
            x: artX,
            y: artY,
            borderRadius: 12,
            boxShadow: "0 6px 12px -4px #10091b66,inset 0 1px 0 #fff4",
            background:
              "radial-gradient(circle at 48% 32%,#ffead1 9%,transparent 10%),radial-gradient(ellipse 120% 75% at 18% 122%,#080c28 77%,transparent 78%),radial-gradient(ellipse 120% 75% at 95% 117%,#633255 80%,transparent 81%),linear-gradient(170deg,#6e52a4," +
              accent +
              " 52%,#fff6c8)",
          }}
        />
        <motion.span
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            x: textX,
            y: textY,
            display: "grid",
            fontWeight: 600,
            fontSize: 14,
            letterSpacing: "-.025em",
            gap: 3,
          }}
        >
          {title}
          <span style={{ fontSize: 11, color: "#ffffffbf", fontWeight: 440 }}>
            {error ? "Check audio source" : artist}
          </span>
        </motion.span>
        <motion.span
          style={{
            position: "absolute",
            left: 176,
            top: 27,
            opacity: 0.78,
            rotate: rotation,
            x: useTransform(phase, (p) => 52 * p),
            y: useTransform(phase, (p) => -10 * p),
          }}
        >
          <ChevronUp size={17} />
        </motion.span>
      </button>
      <motion.div
        aria-hidden={!open}
        style={{
          opacity: reveal,
          y: rise,
          pointerEvents: open ? "auto" : "none",
          position: "absolute",
          top: 103,
          left: 18,
          width: 228,
        }}
      >
        <motion.div
          animate={{ scaleY: scrubbing ? 1.8 : 1 }}
          transition={{ type: "spring", stiffness: 600, damping: 29 }}
          style={{
            position: "absolute",
            top: 12,
            height: 5,
            background: "#ffffff42",
            borderRadius: 4,
            width: "100%",
            overflow: "hidden",
          }}
        >
          <motion.div
            style={{
              background: scrubbing ? accent : "white",
              height: "100%",
              scaleX: fraction,
              transformOrigin: "0 0",
            }}
          />
        </motion.div>
        <input
          type="range"
          min="0"
          max={length || 1}
          step=".01"
          value={now}
          aria-label="Seek"
          aria-valuetext={time(now) + " of " + time(length)}
          tabIndex={open ? 0 : -1}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scrub(true);
          }}
          onLostPointerCapture={() => scrub(false)}
          onFocus={(e) => scrub(e.target.matches(":focus-visible"))}
          onBlur={() => scrub(false)}
          onChange={(e) => jump(e.currentTarget.valueAsNumber)}
          style={{
            position: "relative",
            width: "100%",
            height: 28,
            display: "block",
            opacity: 0,
            cursor: "ew-resize",
          }}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            color: "#fff9",
            fontSize: 10,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span>{time(now)}</span>
          <span>−{time(Math.max(0, length - now))}</span>
        </div>
        <motion.button
          type="button"
          tabIndex={open ? 0 : -1}
          aria-label="Restart track"
          whileTap={{ scale: 0.8 }}
          onClick={() => jump(0)}
          style={{ position: "absolute", top: 52, left: 34, padding: 10 }}
        >
          <RotateCcw size={20} />
        </motion.button>
        <motion.button
          type="button"
          tabIndex={open ? 0 : -1}
          aria-label="Forward five seconds"
          whileTap={{ scale: 0.8 }}
          onClick={() => jump(now + 5)}
          style={{ position: "absolute", top: 52, right: 34, padding: 10 }}
        >
          <RotateCw size={20} />
        </motion.button>
      </motion.div>
      <motion.button
        type="button"
        aria-label={playing ? "Pause track" : "Play track"}
        whileTap={{ scale: 0.87 }}
        style={{
          x: buttonX,
          y: buttonY,
          position: "absolute",
          left: 0,
          top: 0,
          background: "white",
          borderRadius: "50%",
          color: "#141415",
          width: 40,
          height: 40,
          display: "grid",
          placeItems: "center",
        }}
        onClick={() => {
          const a = player.current;
          if (!a) return;
          if (playing) a.pause();
          else {
            fail(false);
            a.play().catch(() => fail(true));
          }
        }}
      >
        <motion.span
          key={Number(playing)}
          initial={reduced ? false : { scale: 0.68, opacity: 0.3 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.15 }}
        >
          {playing ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" />
          )}
        </motion.span>
      </motion.button>
    </motion.div>
  );
}
