"use client";
import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type PointerEvent,
} from "react";
import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { Nfc } from "lucide-react";

export const info = {
  hint: "Tap or swipe a card",
  description:
    "Drag through a stack of metallic cards. Each pass glides clear of the next before their depth order changes.",
  accent: "#ff5921",
  category: "Cards",
  threshold: 40,
  spring: [230, 23, 1],
};
type Props = {
  demo?: boolean;
  accent?: string;
  speed?: number;
  active?: boolean;
  stiffness?: number;
  damping?: number;
  mass?: number;
  threshold?: number;
};

const cards = [
  {
    bank: "Framebank",
    digits: "4286",
    finish: "linear-gradient(117deg,#49494f,#18191b 47%,#0d0d0f 82%)",
  },
  {
    bank: "Monarch",
    digits: "6802",
    finish: "linear-gradient(115deg,#ffefdc30,transparent 42%,#59270733)",
  },
  {
    bank: "Lumen",
    digits: "5394",
    finish: "linear-gradient(130deg,#83adff,#234fec 45%,#091980)",
  },
];
const index = (n: number) => ((n % 3) + 3) % 3;
const rest = [
  [0, 22, -3, 1],
  [11, -2, 7, 0.975],
  [-10, -23, -10, 0.94],
];
const passing = [
  [-59, 39, 26, 0.82],
  [55, -30, 26, 0.82],
  [37, -49, 21, 0.77],
];

// One continuous phase runs in either direction. At the half-turn the cards
// pass short edge to short edge, so changing the paint order is invisible.
function pose(turn: number, i: number) {
  const whole = Math.floor(turn);
  const t = turn - whole;
  const slot = index(i - whole);
  const arc = Math.sin(Math.PI * t);
  const sweep = arc ** 1.45;
  const [x, y, angle, size] = rest[slot].map((a, k) => {
    const b = rest[index(slot - 1)][k];
    const base = a + (b - a) * t;
    return base + (passing[slot][k] - base) * sweep;
  });
  return { x, y, angle, size, tilt: arc * (slot === 0 ? 18 : -12) };
}

type Swipe = {
  id: number;
  origin: number;
  x: number;
  y: number;
  scale: number;
  last: number;
  time: number;
  velocity: number;
  moved: boolean;
  vertical: boolean;
};
export default function WalletCardStack({
  demo = false,
  accent = "#ff5921",
  speed = 1,
  active = true,
  stiffness = 230,
  damping = 23,
  mass = 1,
  threshold = 40,
}: Props = {}) {
  const turn = useMotionValue(0);
  const pressed = useRef<Swipe | null>(null);
  const target = useRef(0);
  const [front, select] = useState(0);
  const reduced = useReducedMotion();
  const skipClick = useRef(false);
  const settle = useCallback(
    (goal: number, velocity = 0) => {
      target.current = goal;
      select(index(goal));
      turn.stop();
      if (reduced) {
        turn.jump(goal);
        return;
      }
      const rate = speed * 0.52;
      animate(turn, goal, {
        type: "spring",
        stiffness: stiffness * rate ** 2,
        damping: damping * rate,
        mass,
        velocity: Math.max(-3, Math.min(3, velocity)),
        restSpeed: 0.009,
        restDelta: 0.0006,
      });
    },
    [turn, reduced, speed, stiffness, damping, mass],
  );
  useEffect(() => {
    if (!demo || !active || reduced) return;
    let timer = 0;
    const advance = () => {
      if (!pressed.current) settle(target.current + 1);
      timer = window.setTimeout(advance, 2050 / speed);
    };
    timer = window.setTimeout(advance, 310 / speed);
    return () => window.clearTimeout(timer);
  }, [active, demo, speed, reduced, settle]);
  useEffect(() => () => turn.stop(), [turn]);
  function grab(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary || pressed.current) return;
    const card = (e.target as Element).closest("button");
    if (!card) return;
    skipClick.current = false;
    const scale =
      e.currentTarget.getBoundingClientRect().width /
        e.currentTarget.offsetWidth || 1;
    turn.stop();
    pressed.current = {
      id: e.pointerId,
      origin: turn.get(),
      x: e.clientX,
      y: e.clientY,
      scale,
      last: 0,
      time: e.timeStamp,
      velocity: 0,
      moved: false,
      vertical: false,
    };
    card.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = pressed.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = (g.x - e.clientX) / g.scale;
    if (!g.moved) {
      const dy = (g.y - e.clientY) / g.scale;
      if (Math.hypot(dx, dy) < 4) return;
      g.moved = true;
      g.vertical = Math.abs(dy) > Math.abs(dx) * 1.3;
    }
    if (g.vertical) return;
    const dt = e.timeStamp - g.time;
    if (dt > 0) g.velocity = ((dx - g.last) * 1000) / Math.max(8, dt);
    g.time = e.timeStamp;
    g.last = dx;
    // Rubber-band at the end of a single card, with no jump on reversal.
    if (!reduced) turn.set(g.origin + 0.92 * Math.tanh(dx / 128));
  }
  function release(e: PointerEvent<HTMLDivElement>, cancel = false) {
    const g = pressed.current;
    if (!g || g.id !== e.pointerId) return;
    if (!cancel && e.clientX !== g.x - g.last * g.scale) move(e);
    pressed.current = null;
    skipClick.current = g.moved || cancel;
    if (cancel || !g.moved || g.vertical) {
      settle(target.current);
      return;
    }
    const v = e.timeStamp - g.time > 65 ? 0 : g.velocity;
    const flick = Math.abs(v) > 510 && Math.abs(g.last) > 12 && v * g.last > 0;
    const taken = Math.abs(g.last) > threshold || flick;
    settle(
      taken ? Math.round(g.origin) + Math.sign(g.last) : Math.round(g.origin),
      v / 128,
    );
  }
  return (
    <div
      role="group"
      aria-label="Wallet"
      onPointerDown={grab}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={(e) => release(e, true)}
      onLostPointerCapture={(e) => release(e, true)}
      style={{
        position: "relative",
        width: 194,
        height: 118,
        perspective: 850,
        touchAction: "pan-y",
        isolation: "isolate",
        userSelect: "none",
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        settle(target.current + (e.key === "ArrowLeft" ? -1 : 1));
      }}
    >
      {cards.map((card, i) => (
        <Pass
          key={card.bank}
          i={i}
          turn={turn}
          active={active}
          selected={i === front}
          accent={accent}
          reduced={!!reduced}
          choose={(detail) => {
            if (detail && skipClick.current) return;
            settle(target.current + (index(i - front) === 2 ? -1 : 1));
          }}
        />
      ))}
    </div>
  );
}

function Pass({
  i,
  turn,
  selected,
  active,
  accent,
  choose,
  reduced,
}: {
  i: number;
  turn: MotionValue<number>;
  selected: boolean;
  active: boolean;
  accent: string;
  choose: (detail: number) => void;
  reduced: boolean;
}) {
  const { bank, digits, finish } = cards[i];
  const rank = useTransform(turn, (v) => 3 - index(i - Math.round(v)));
  const transform = useTransform(turn, (v) => {
    const p = pose(v, i);
    return `translate3d(${p.x}px,${p.y}px,0) rotate(${p.angle}deg) rotateY(${p.tilt}deg) scale(${p.size})`;
  });
  const light = useTransform(
    turn,
    (v) => -52 + 108 * Math.cos(((v - i) * Math.PI * 2) / 3 + 1.3),
  );
  return (
    <motion.button
      type="button"
      aria-label={bank + " card ending in " + digits}
      aria-pressed={selected}
      onClick={(e) => choose(e.detail)}
      style={{
        position: "absolute",
        inset: 0,
        transform,
        willChange: active && !reduced ? "transform" : "auto",
        zIndex: rank,
        border: 0,
        borderRadius: 14,
        padding: 0,
        background: "transparent",
        cursor: "grab",
        touchAction: "pan-y",
        color: "white",
        textAlign: "left",
      }}
    >
      <motion.span
        whileHover={reduced ? undefined : { y: selected ? -2 : -5 }}
        whileTap={reduced ? undefined : { scale: 0.977, y: 1 }}
        transition={{ type: "spring", stiffness: 580, damping: 32 }}
        style={{
          position: "absolute",
          inset: 0,
          display: "block",
          overflow: "hidden",
          borderRadius: 14,
          backgroundImage: finish,
          backgroundColor: i === 1 ? accent : "#161619",
          boxShadow:
            "0 1px 1px #15152538,0 5px 10px -4px #15152555,0 18px 24px -14px #15152599,inset 0 1px 1px #ffffff80,inset 0 0 0 1px #0002",
        }}
      >
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-linear-gradient(139deg,transparent 0 1px,#ffffff0b 1px 2px)",
            opacity: 0.55,
          }}
        />
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: "0 0 0 30%",
            background:
              "repeating-radial-gradient(ellipse 100% 130% at 110% 140%,transparent 0 4px,#ffffff25 4px 4.65px,transparent 4.9px 6px)",
            maskImage: "linear-gradient(90deg,transparent,black 85%)",
          }}
        />
        <motion.span
          aria-hidden
          style={{
            position: "absolute",
            inset: "-35% -110%",
            x: light,
            willChange: active && !reduced ? "transform" : "auto",
            background:
              "linear-gradient(118deg,transparent 34%,#ffffff12 39%,#ffe5d949 45%,#fffdfd16 49%,transparent 55%)",
          }}
        />
        <svg
          aria-hidden
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="currentColor"
          style={{ position: "absolute", left: 15, top: 12 }}
        >
          {i === 0 ? (
            <path d="M3 1h11l-2 3H1Zm-1 5h8L8 9H0Zm0 5h4l-2 2H0Z" />
          ) : i === 1 ? (
            <path d="M1 3l3 3 3-5 3 5 3-3-1 8H2Zm1 9h10v1H2Z" />
          ) : (
            Array.from({ length: 12 }, (_, j) => (
              <rect
                key={j}
                x={6.4}
                y={0}
                width={1.2}
                height={4.6}
                rx={0.6}
                transform={`rotate(${j * 30} 7 7)`}
              />
            ))
          )}
        </svg>
        <span
          style={{
            position: "absolute",
            left: 34,
            top: 12,
            fontWeight: 665,
            fontSize: 12,
            letterSpacing: "-.5px",
          }}
        >
          {bank}
        </span>
        <Nfc
          aria-hidden
          size={14}
          style={{ position: "absolute", right: 14, top: 12, opacity: 0.9 }}
        />
        <svg
          aria-hidden
          width="27"
          height="21"
          viewBox="0 0 27 21"
          style={{
            position: "absolute",
            left: 15,
            top: 42,
            background: "linear-gradient(124deg,#b8b4a6,#f3ecdc,#b9b1a5)",
            borderRadius: 5,
          }}
        >
          <path
            stroke="#4c4439"
            strokeWidth=".85"
            opacity=".72"
            fill="none"
            d="M8 0v4q0 1 2 1h7q2 0 2-1V0M8 21v-4q0-1 2-1h7q2 0 2 1v4M0 6h6q3 0 3 4v1q0 4-3 4H0M27 6h-6q-3 0-3 4v1q0 4 3 4h6M0 10.5h9m9 0h9M7 6l2-1m11 1-2-1M7 15l2 1m11-1-2 1"
          />
        </svg>
        <span
          style={{
            position: "absolute",
            left: 15,
            bottom: 15,
            fontSize: 12,
            fontWeight: 530,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: 1,
          }}
        >
          <span style={{ letterSpacing: 1.3 }}>••••</span> {digits}
        </span>
        <strong
          style={{
            position: "absolute",
            bottom: 10,
            right: 16,
            fontSize: 20,
            fontFamily: "Arial,sans-serif",
            fontWeight: 1000,
            letterSpacing: "-.7px",
            transform: "skewX(-13deg) scaleX(1.1)",
          }}
        >
          VISA
        </strong>
      </motion.span>
    </motion.button>
  );
}
