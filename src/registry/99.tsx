"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { ChevronUp, ChevronDown, Pause, Play, RotateCcw } from "lucide-react";
export const info = {
  hint: "Expand the player",
  description:
    "The mini player opens to reveal a seek bar. Playback follows the same audio element in both layouts.",
  accent: "#ff8e52",
  category: "Effects",
};
type Props = {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
  src?: string;
  title?: string;
  artist?: string;
};
function time(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}
export default function ExpandableMusicPlayer({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
  src = "/stillwater.mp3",
  title = "Stillwater",
  artist = "Framekit Studio",
}: Props = {}) {
  const [open, set] = useState(false),
    [playing, play] = useState(false),
    [length, duration] = useState(0),
    [now, seek] = useState(0),
    [error, fail] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  // A cached file can load before React attaches the metadata handler.
  function syncTrack(audio: HTMLAudioElement) {
    duration(Number.isFinite(audio.duration) ? audio.duration : 0);
    seek(audio.currentTime);
  }
  useEffect(() => {
    if (player.current) syncTrack(player.current);
  }, [src]);
  useEffect(() => {
    if (!active) player.current?.pause();
    if (!demo || !active) return;
    const first = setTimeout(() => set(true), 200 / speed);
    const timer = setInterval(() => set((v) => !v), 1800 / speed);
    return () => {
      clearInterval(timer);
      clearTimeout(first);
    };
  }, [demo, active, speed]);
  const spring = {
    type: "spring",
    stiffness: 300 * speed ** 2,
    damping: 29 * speed,
  } as const;
  return (
    <motion.div
      initial={false}
      transition={spring}
      animate={{ height: open ? 194 : 74 }}
      style={{
        background: "#18181a",
        borderRadius: 24,
        position: "relative",
        color: "white",
        width: 264,
        overflow: "hidden",
        boxShadow: "0 18px 32px -14px #15151c66,inset 0 1px 1px #fff2",
      }}
    >
      <audio
        ref={player}
        src={src}
        onPlay={(e) => {
          syncTrack(e.currentTarget);
          play(true);
        }}
        onPause={() => play(false)}
        onEnded={() => play(false)}
        preload="metadata"
        onTimeUpdate={(e) => syncTrack(e.currentTarget)}
        onDurationChange={(e) => syncTrack(e.currentTarget)}
        onLoadedMetadata={(e) => syncTrack(e.currentTarget)}
      />
      <button
        aria-expanded={open}
        aria-label={open ? "Collapse player" : "Expand player"}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: open ? "100%" : 188,
          height: open ? 110 : 74,
          textAlign: "left",
        }}
        onClick={() => set(!open)}
      >
        <motion.span
          initial={false}
          animate={{
            width: open ? 78 : 50,
            height: open ? 78 : 50,
            x: open ? 16 : 12,
            y: open ? 17 : 12,
          }}
          transition={spring}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            borderRadius: 13,
            background:
              "radial-gradient(circle at 48% 32%,#ffead1 9%,transparent 10%),radial-gradient(ellipse 120% 75% at 18% 122%,#080c28 77%,transparent 78%),radial-gradient(ellipse 120% 75% at 95% 117%,#633255 80%,transparent 81%),linear-gradient(170deg,#6e52a4," +
              accent +
              " 52%,#fff6c8)",
          }}
        />
        <motion.span
          initial={false}
          animate={{ x: open ? 108 : 73, y: open ? 38 : 19 }}
          transition={spring}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            fontWeight: 560,
            fontSize: 14,
            display: "grid",
            gap: 3,
          }}
        >
          {title}
          <span style={{ fontSize: 11, color: "#bbbbbe" }}>
            {error ? "Check audio source" : artist}
          </span>
        </motion.span>
        <span
          style={{ position: "absolute", right: 10, top: 15, color: "#aaa" }}
        >
          {open ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </span>
      </button>
      <motion.div
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        style={{
          position: "absolute",
          top: 102,
          left: 18,
          width: 228,
          pointerEvents: open ? "auto" : "none",
        }}
      >
        <input
          aria-label="Seek"
          tabIndex={open ? 0 : -1}
          type="range"
          step=".01"
          min="0"
          max={length || 1}
          value={now}
          onChange={(e) => {
            if (!player.current || !length) return;
            const position = e.currentTarget.valueAsNumber;
            seek(position);
            player.current.currentTime = position;
          }}
          style={{ width: "100%", height: 4, accentColor: accent }}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 10,
            color: "#bbb",
            marginTop: 4,
          }}
        >
          {time(now)}
          <span>{time(length)}</span>
        </div>
        <button
          tabIndex={open ? 0 : -1}
          aria-label="Restart track"
          onClick={() => {
            if (player.current) player.current.currentTime = 0;
          }}
          style={{ position: "absolute", top: 51, left: 54 }}
        >
          <RotateCcw size={18} />
        </button>
      </motion.div>
      <motion.button
        initial={false}
        animate={{ x: open ? 112 : 205, y: open ? 143 : 17 }}
        transition={spring}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 40,
          height: 40,
          display: "grid",
          placeItems: "center",
          background: "white",
          color: "#171717",
          borderRadius: "50%",
        }}
        aria-label={playing ? "Pause track" : "Play track"}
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
        {playing ? (
          <Pause size={18} fill="currentColor" />
        ) : (
          <Play size={18} fill="currentColor" />
        )}
      </motion.button>
    </motion.div>
  );
}
