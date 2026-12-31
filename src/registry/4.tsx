"use client";
import { memo, useState, useEffect, useRef, type PointerEvent } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { gestureAt, useGesturePlayback } from "../trajectory";
import {
  MessageCircle,
  Search,
  FolderClosed,
  Layers,
  Plus,
  Mic,
  AudioLines,
} from "lucide-react";

export const info = {
  hint: "Hold a destination, then slide",
  description:
    "Slide between destinations after a short hold. The pill moves with your finger while the caption catches on each icon. Lift to select or slide away to cancel.",
  accent: "#161617",
  category: "Navigation",
  spring: [640, 42, 1],
};
const labels = ["Chats", "Search", "Projects", "Library"];
const icons = [MessageCircle, Search, FolderClosed, Layers];
const widths = [47, 55, 64, 56];
const pitch = 62.5;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const nearest = (x: number) => Math.min(3, Math.max(0, Math.round(x / pitch)));
function location(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const px = (((e.clientX - r.left) / r.width) * 4 - 0.5) * pitch;
  const clamped = Math.max(0, Math.min(3 * pitch, px));
  return clamped + 8 * Math.tanh((px - clamped) / 14);
}

// Two passes in one hold. Columns are source frame at 60 Hz, center of
// the highlight and center of the caption (both in icon spacings).
// The caption sticks to each icon for longer than the highlight does.
const path = [
  [0, 0.0, 0],
  [10, 0.0, 0],
  [13, 0.006, 0],
  [16, 0.107, 0],
  [21, 0.28, 0.025],
  [22, 0.329, 0.055],
  [23, 0.355, 0.104],
  [24, 0.444, 0.17],
  [25, 0.508, 0.284],
  [28, 0.726, 0.595],
  [33, 0.966, 0.881],
  [43, 1.21, 1.042],
  [47, 1.319, 1.081],
  [48, 1.365, 1.091],
  [49, 1.387, 1.099],
  [50, 1.454, 1.194],
  [52, 1.583, 1.407],
  [54, 1.716, 1.601],
  [58, 1.919, 1.841],
  [62, 2.032, 1.952],
  [67, 2.143, 2.016],
  [73, 2.379, 2.085],
  [77, 2.587, 2.456],
  [79, 2.677, 2.633],
  [83, 2.827, 2.833],
  [93, 3.032, 2.986],
  [106, 3.077, 3.026],
  [113, 3.014, 3.022],
  [124, 2.722, 2.938],
  [126, 2.613, 2.903],
  [128, 2.48, 2.712],
  [130, 2.337, 2.494],
  [132, 2.224, 2.323],
  [136, 2.085, 2.125],
  [142, 1.986, 2.018],
  [149, 1.905, 1.982],
  [155, 1.661, 1.921],
  [156, 1.581, 1.841],
  [158, 1.409, 1.617],
  [160, 1.274, 1.413],
  [163, 1.147, 1.208],
  [168, 1.052, 1.062],
  [179, 0.948, 0.998],
  [185, 0.76, 0.958],
  [187, 0.639, 0.921],
  [189, 0.496, 0.73],
  [192, 0.296, 0.413],
  [194, 0.216, 0.266],
  [199, 0.141, 0.099],
  [204, 0.101, 0.054],
  [217, 0.058, 0.03],
  [228, -0.046, -0.004],
  [238, -0.079, -0.044],
  [250, -0.085, -0.044],
  [262, 0.046, -0.01],
  [267, 0.264, 0.034],
  [270, 0.601, 0.31],
  [274, 0.938, 0.724],
  [280, 1.127, 0.986],
  [283, 1.2, 1.034],
  [287, 1.371, 1.083],
  [292, 1.651, 1.55],
  [294, 1.744, 1.702],
  [298, 1.875, 1.869],
  [306, 2.081, 1.986],
  [311, 2.325, 2.05],
  [315, 2.609, 2.438],
  [319, 2.859, 2.764],
  [324, 3.018, 2.942],
  [334, 3.065, 3.018],
  [358, 3.065, 3.024],
  [363, 3.034, 3.022],
  [372, 2.694, 2.954],
  [376, 2.319, 2.56],
  [378, 2.163, 2.359],
  [382, 1.978, 2.111],
  [389, 1.8, 1.96],
  [395, 1.609, 1.887],
  [397, 1.49, 1.702],
  [400, 1.29, 1.401],
  [402, 1.169, 1.258],
  [408, 0.935, 1.042],
  [413, 0.849, 0.97],
  [417, 0.829, 0.944],
  [421, 0.77, 0.929],
  [422, 0.718, 0.925],
  [424, 0.498, 0.782],
  [425, 0.361, 0.667],
  [428, 0.06, 0.341],
  [431, -0.048, 0.129],
  [436, -0.069, 0.014],
  [438, -0.058, 0.016],
  [440, -0.044, 0],
  [460, 0.004, 0],
  [500, -0.002, 0],
  [524, 0, 0],
];
const Destination = memo(function Destination({
  i,
  x,
  accent,
  pressed,
  choose,
}: {
  i: number;
  x: MotionValue<number>;
  accent: string;
  pressed: boolean;
  choose: () => void;
}) {
  const Icon = icons[i];
  const strength = useTransform(x, (v) =>
    clamp((0.73 - Math.abs(v / pitch - i)) / 0.46),
  );
  const scale = useTransform(strength, [0, 0.75, 1], [1, 1.065, 1.02]);
  const y = useTransform(strength, [0, 0.75, 1], [0, -1.3, -0.4]);
  return (
    <button
      type="button"
      aria-label={labels[i]}
      aria-pressed={pressed}
      onClick={(e) => {
        if (e.detail === 0) choose();
      }}
      style={{
        padding: 0,
        border: "none",
        background: "transparent",
        display: "grid",
        placeItems: "center",
        width: "25%",
        height: 44,
        cursor: "pointer",
        position: "relative",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      <motion.span
        style={{
          display: "grid",
          placeItems: "center",
          scale,
          y,
          color: "#646469",
        }}
      >
        <Icon size={18} strokeWidth={1.8} />
        <motion.span
          style={{
            display: "grid",
            position: "absolute",
            inset: 0,
            color: accent,
            opacity: strength,
          }}
        >
          <Icon
            size={18}
            strokeWidth={2.3}
            fill={i === 1 ? "none" : "currentColor"}
          />
        </motion.span>
      </motion.span>
    </button>
  );
});

function Title({
  i,
  caption,
  spoken,
}: {
  i: number;
  caption: MotionValue<number>;
  spoken: boolean;
}) {
  const distance = useTransform(caption, (v) => v / pitch - i);
  const opacity = useTransform(
    distance,
    [-0.61, -0.36, 0.36, 0.61],
    [0, 1, 1, 0],
  );
  const y = useTransform(distance, [-0.61, -0.31, 0.31, 0.61], [10, 0, 0, -10]);
  const scale = useTransform(opacity, [0, 1], [0.86, 1]);
  return (
    <motion.span
      aria-hidden={!spoken}
      style={{ position: "absolute", opacity, y, scale }}
    >
      {labels[i]}
    </motion.span>
  );
}

function Context({
  selected,
  x,
}: {
  selected: number;
  x: MotionValue<number>;
}) {
  const fade = useTransform(x, [0, pitch * 0.25, pitch * 0.64], [1, 0.68, 0]);
  const lift = useTransform(fade, [0, 1], [12, 0]);
  const width = useTransform(fade, [0, 1], [0.94, 1]);
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        width: 320,
        height: 350,
        top: -165,
        left: 0,
        pointerEvents: "none",
        color: "#1a1917",
        background: "#fff",
        textAlign: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "77px 0 auto",
          display: "grid",
          justifyItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 27,
            height: 27,
            borderRadius: 50,
            background:
              "repeating-conic-gradient(from 5deg,#e76937 0deg 11deg,transparent 12deg 22.5deg)",
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 20,
              background: "#e76937",
              margin: "7.5px auto",
            }}
          />
        </div>
        <span
          style={{
            fontSize: 19,
            fontFamily: "Georgia,serif",
            letterSpacing: "-.035em",
          }}
        >
          {
            [
              "What’s on your mind?",
              "Find a conversation",
              "Your projects",
              "Saved ideas",
            ][selected]
          }
        </span>
      </div>
      <motion.div
        style={{
          position: "absolute",
          top: 213,
          left: 15,
          width: 290,
          height: 39,
          display: "flex",
          alignItems: "center",
          borderRadius: 26,
          background: "white",
          boxShadow: "0 2px 9px #221b150d,0 0 0 1px #26160c0d",
          padding: "0 7px 0 12px",
          gap: 10,
          opacity: fade,
          y: lift,
          scale: width,
        }}
      >
        <Plus size={16} strokeWidth={1.6} />
        <span
          style={{
            color: "#797773",
            fontSize: 12,
            letterSpacing: "-.02em",
            flex: 1,
            textAlign: "left",
          }}
        >
          Ask anything
        </span>
        <Mic size={15} strokeWidth={1.6} />
        <span
          style={{
            display: "grid",
            placeItems: "center",
            width: 26,
            height: 26,
            borderRadius: 25,
            color: "white",
            background: "#1c1b19",
          }}
        >
          <AudioLines size={14} />
        </span>
      </motion.div>
    </div>
  );
}

type Props = {
  demo?: boolean;
  active?: boolean;
  accent?: string;
  speed?: number;
  stiffness?: number;
  damping?: number;
  mass?: number;
  showcase?: boolean;
};
export default function LongPressNavigation({
  demo = false,
  accent = info.accent,
  speed = 1,
  active = true,
  stiffness = 640,
  damping = 42,
  mass = 1,
  showcase = false,
}: Props = {}) {
  const reduced = useReducedMotion();
  const [selected, select] = useState(0);
  const [visible, show] = useState(false);
  const [spoken, announce] = useState(0);
  const x = useMotionValue(0),
    caption = useMotionValue(0),
    presence = useMotionValue(0);
  const pointer = useRef<{
    id: number;
    at: number;
    origin: number;
    timer: number;
    slid: boolean;
  } | null>(null);
  const catchUp = useMotionValue(0);
  useMotionValueEvent(catchUp, "change", (offset) => {
    const p = pointer.current;
    if (p?.slid) x.set(p.at + offset);
  });
  const playhead = useRef({
    opening: false,
    initial: 0,
    startCaption: 0,
    recorded: false,
  });
  const spring = {
    type: "spring",
    stiffness: stiffness * speed ** 2,
    damping: damping * speed,
    mass,
  } as const;
  const balloon = useTransform(presence, [0, 1], [0.58, 1]);
  const top = useTransform(presence, [0, 1], [12, 0]);
  const size = useTransform(caption, (v) => {
    const i = Math.floor(Math.min(2, Math.max(0, v / pitch)));
    const u = clamp((v / pitch - i - 0.15) / 0.7);
    return widths[i] + (widths[i + 1] - widths[i]) * u * u * (3 - 2 * u);
  });
  const growth = useTransform(presence, [0, 1], [1, 1.15]);
  useMotionValueEvent(presence, "change", (v) => {
    if (v > 0.001 && !visible) show(true);
    else if (v <= 0.001 && visible) show(false);
  });
  useMotionValueEvent(caption, "change", (v) => {
    if (nearest(v) !== spoken) announce(nearest(v));
  });
  function target(next: number) {
    // Small local movement in each magnetic well, then a quick handoff.
    const snap = nearest(next) * pitch;
    return snap + (next - snap) * 0.22;
  }
  function move(value: MotionValue<number>, end: number) {
    if (reduced) value.jump(end);
    else animate(value, end, spring);
  }
  function settle(next: number) {
    if (pointer.current) clearTimeout(pointer.current.timer);
    pointer.current = null;
    catchUp.stop();
    playhead.current.recorded = false;
    restart();
    select(next);
    move(x, next * pitch);
    move(caption, next * pitch);
    move(presence, 0);
  }
  function cancel(e: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id === e.pointerId) settle(selected);
  }
  useEffect(() => () => clearTimeout(pointer.current?.timer), []);
  const restart = useGesturePlayback(
    !!active && demo && !reduced,
    speed,
    (524 * 1000) / 60,
    (elapsed) => {
      if (pointer.current) return;
      const clock = playhead.current;
      if (!clock.recorded) {
        x.stop();
        caption.stop();
        presence.stop();
        clock.initial = x.get();
        clock.startCaption = caption.get();
        clock.recorded = true;
        clock.opening = true;
      }
      const t = elapsed * 0.06;
      const entry = clock.opening ? Math.max(0, 1 - t / 25) ** 3 : 0;
      x.set(gestureAt(path, t, 1) * pitch + clock.initial * entry);
      caption.set(gestureAt(path, t, 2) * pitch + clock.startCaption * entry);
      const amount = clamp(Math.min((t - 22) / 6, (442 - t) / 8));
      presence.set(amount * amount * (3 - 2 * amount));
      if (clock.opening && t >= 25) {
        clock.opening = false;
        select(0);
      }
    },
  );
  function start(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary || pointer.current) return;
    const at = location(e);
    const held = presence.get() > 0.12;
    playhead.current.recorded = false;
    restart();
    e.currentTarget.setPointerCapture(e.pointerId);
    x.stop();
    caption.stop();
    const offset = x.get() - at;
    const p = {
      id: e.pointerId,
      at,
      origin: at,
      timer: 0,
      slid: false,
    };
    pointer.current = p;
    if (!held || Math.abs(offset) > pitch / 2) {
      move(x, nearest(at) * pitch);
      move(caption, nearest(at) * pitch);
    }
    if (held) {
      move(presence, 1);
      return;
    }
    // A real hold is measured in wall time, independent of demo speed.
    p.timer = window.setTimeout(() => {
      if (pointer.current !== p) return;
      move(presence, 1);
      if (!p.slid) move(x, p.at);
      move(caption, target(p.at));
    }, 300);
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    p.at = location(e);
    const travel = Math.abs(p.at - p.origin);
    if (!p.slid && travel < 2) return;
    if (!p.slid) {
      p.slid = true;
      x.stop();
      // Remove only the initial offset. Movement and reversals stay direct.
      catchUp.jump(reduced ? 0 : x.get() - p.origin);
      if (!reduced)
        animate(catchUp, 0, { duration: 0.136, ease: [0.18, 0.76, 0.24, 1] });
    }
    x.set(p.at + catchUp.get());
    move(caption, target(p.at));
  }
  return (
    <div
      style={{
        position: "relative",
        width: showcase ? 320 : 266,
        height: showcase ? 240 : 62,
        display: "grid",
        placeItems: "center",
      }}
    >
      {showcase && <Context selected={selected} x={x} />}
      <div
        style={{
          width: 266,
          padding: "9px 8px",
          position: "relative",
          borderRadius: 33,
          background: showcase ? "transparent" : "white",
          boxShadow: showcase
            ? "none"
            : "0 15px 26px -12px #14162225,0 4px 10px -5px #1416221e,0 0 0 1px #10101909",
        }}
      >
        {visible && (
          <motion.div
            data-caption=""
            role="status"
            aria-atomic="true"
            style={{
              x: caption,
              y: top,
              opacity: presence,
              scale: balloon,
              translateX: "-50%",
              width: size,
              height: 22,
              position: "absolute",
              left: 39.25,
              bottom: 56,
              pointerEvents: "none",
              borderRadius: 25,
              background: accent,
              color: "#fff",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 3px 8px #1414201c",
              fontSize: 10.5,
              fontWeight: 560,
              letterSpacing: "-.01em",
              overflow: "hidden",
              transformOrigin: "50% 100%",
            }}
          >
            {labels.map((label, i) => (
              <Title
                key={label}
                i={i}
                caption={caption}
                spoken={spoken === i}
              />
            ))}
          </motion.div>
        )}
        <div
          role="group"
          aria-label="Navigation"
          style={{
            display: "flex",
            alignItems: "center",
            position: "relative",
            touchAction: "pan-y",
            userSelect: "none",
            WebkitTouchCallout: "none",
          }}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={start}
          onPointerMove={drag}
          onPointerUp={(e) => {
            const p = pointer.current;
            if (!p || p.id !== e.pointerId) return;
            const r = e.currentTarget.getBoundingClientRect();
            const outside =
              e.clientY < r.top - r.height || e.clientY > r.bottom + r.height;
            settle(outside ? selected : nearest(location(e)));
          }}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              settle(selected);
              return;
            }
            const tabs = e.currentTarget.querySelectorAll("button");
            const i = Array.from(tabs).indexOf(e.target as HTMLButtonElement);
            const keys: Record<string, number> = {
              Home: 0,
              End: 3,
              ArrowLeft: (i + 3) % 4,
              ArrowRight: (i + 1) % 4,
            };
            if (e.key in keys) {
              e.preventDefault();
              const next = keys[e.key];
              settle(next);
              tabs[next].focus();
            }
          }}
        >
          <motion.div
            aria-hidden
            data-highlight=""
            style={{
              x,
              scaleX: growth,
              position: "absolute",
              background: "#ededee",
              width: 51,
              height: 34,
              left: 5.75,
              borderRadius: 25,
              pointerEvents: "none",
            }}
          />
          {icons.map((_, i) => (
            <Destination
              key={labels[i]}
              i={i}
              x={x}
              accent={accent}
              pressed={selected === i}
              choose={() => settle(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
