"use client";
import { useRef, useEffect, type PointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import {
  Star,
  Smile,
  Heart,
  Flower,
  Sun,
  Zap,
  Music,
  Command,
} from "lucide-react";
export const info = {
  hint: "Drag or toss a bubble",
  description:
    "Grab a disc off-center and toss it. Bigger discs carry more momentum. Tap the surface to scatter the pile.",
  accent: "#305cfc",
  category: "Effects",
};
const sizes = [25, 33, 27, 19, 24, 30, 26, 20];
const icons = [Star, Smile, Heart, Flower, Sun, Zap, Music, Command];
const width = 270,
  height = 200;
const clamp = (x: number, r: number, max: number) =>
  Math.min(max - r, Math.max(r, x));
const initial = () =>
  sizes.map((r, i) => ({
    x: 38 + (i % 4) * 63,
    y: 36 + Math.floor(i / 4) * 72,
    r,
    vx: 0,
    vy: 0,
    angle: ((i % 3) - 1) * 0.12,
    spin: 0,
  }));
type Discs = ReturnType<typeof initial>;
type Grip = {
  i: number;
  id: number;
  dx: number;
  dy: number;
  t: number;
  moved: boolean;
};

// Constant substeps make a throw follow the same trajectory at 60 and 120 Hz.
// Velocities are in design pixels per second. The held disc has infinite mass.
function advance(balls: Discs, held: number, dt: number) {
  balls.forEach((b, i) => {
    if (i === held) return;
    b.vy += 1220 * dt;
    b.vx *= Math.exp(-0.34 * dt);
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.angle += b.spin * dt;
    b.spin *= Math.exp(-1.18 * dt);
  });
  for (let pass = 0; pass < 4; pass++) {
    balls.forEach((b, i) => {
      for (let j = 0; j < i; j++) {
        const a = balls[j],
          dx = b.x - a.x,
          dy = b.y - a.y;
        const sum = b.r + a.r;
        if (dx * dx + dy * dy >= sum * sum) continue;
        const d = Math.hypot(dx, dy);
        const nx = d ? dx / d : 1,
          ny = d ? dy / d : 0;
        const ia = j === held ? 0 : 1 / a.r ** 2,
          ib = i === held ? 0 : 1 / b.r ** 2;
        const distance = (sum - d) / (ia + ib);
        a.x -= distance * ia * nx;
        a.y -= distance * ia * ny;
        b.x += distance * ib * nx;
        b.y += distance * ib * ny;
        const normal = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (normal >= 0) continue;
        const impulse =
          (-normal * (Math.abs(normal) < 40 ? 1 : 1.68)) / (ia + ib);
        const tangent =
          (b.vy - a.vy) * nx - (b.vx - a.vx) * ny - a.spin * a.r - b.spin * b.r;
        const friction = Math.max(
          -impulse * 0.16,
          Math.min(impulse * 0.16, -tangent / (3 * (ia + ib))),
        );
        const fx = impulse * nx - friction * ny,
          fy = impulse * ny + friction * nx;
        b.vx += fx * ib;
        b.vy += fy * ib;
        a.vx -= fx * ia;
        a.vy -= fy * ia;
        a.spin -= (2 * friction * ia) / a.r;
        b.spin -= (2 * friction * ib) / b.r;
      }
    });
    balls.forEach((b, i) => {
      if (i === held) return;
      if ((b.x < b.r && b.vx < 0) || (b.x > width - b.r && b.vx > 0))
        b.vx *= -0.72;
      if (b.y < b.r && b.vy < 0) b.vy *= -0.56;
      if (b.y >= height - b.r && b.vy > 0) {
        b.vy = b.vy < 48 ? 0 : -b.vy * 0.6;
        b.vx *= 0.975;
        b.spin += (b.vx / b.r - b.spin) * 0.17;
      }
      b.x = clamp(b.x, b.r, width);
      b.y = clamp(b.y, b.r, height);
    });
  }
}
export default function PhysicsPlayground({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: {
  demo?: boolean;
  active?: boolean;
  speed?: number;
  accent?: string;
} = {}) {
  const sim = useRef(initial()),
    held = useRef<Grip | null>(null),
    box = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const wake = useRef(() => {});
  const seed = useRef(0);
  function scatter() {
    seed.current++;
    sim.current.forEach((b, i) => {
      b.vx = 315 * Math.sin(i * 31 + seed.current);
      b.vy = -355 - 49 * (i % 4);
      b.spin = ((i % 3) - 1) * 6;
    });
    wake.current();
  }
  useEffect(() => {
    const el = box.current!;
    let raf = 0,
      last = 0,
      accumulator = 0,
      quiet = 0,
      next = 0;
    function paint() {
      sim.current.forEach((b, i) => {
        const node = el.children[i] as HTMLElement;
        node.style.transform =
          "translate3d(" +
          (b.x - b.r) +
          "px," +
          (b.y - b.r) +
          "px,0) rotate(" +
          b.angle +
          "rad)";
      });
    }
    function step(t: number) {
      const dt = Math.min(50, Math.max(0, t - last)) * speed;
      last = t;
      if (!reduced && demo && !held.current && t >= next) {
        next = t + 2560 / speed;
        scatter();
      }
      accumulator += dt / 1000;
      if (!reduced) {
        while (accumulator >= 1 / 180) {
          advance(sim.current, held.current?.i ?? -1, 1 / 180);
          accumulator -= 1 / 180;
        }
      } else accumulator = 0;
      paint();
      const moving = sim.current.some((b) => Math.hypot(b.vx, b.vy) > 13);
      quiet = moving ? 0 : quiet + dt;
      raf = 0;
      if (active && !reduced && (demo || held.current || quiet < 250))
        raf = requestAnimationFrame(step);
    }
    function start() {
      if (!active || raf) return;
      last = performance.now();
      quiet = 0;
      raf = requestAnimationFrame(step);
    }
    wake.current = start;
    paint();
    if (active && !reduced) start();
    return () => cancelAnimationFrame(raf);
  }, [active, demo, speed, reduced]);
  function local(e: PointerEvent<HTMLButtonElement>) {
    const area = box.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - area.left) * width) / area.width,
      y: ((e.clientY - area.top) * height) / area.height,
    };
  }
  function toss(i: number) {
    const b = sim.current[i];
    b.vx = (135 - b.x) * 2.1;
    b.vy = -510;
    b.spin = b.vx / 45;
    wake.current();
  }
  function release(e: PointerEvent<HTMLButtonElement>, cancel = false) {
    const hand = held.current;
    if (!hand || e.pointerId !== hand.id) return;
    const b = sim.current[hand.i];
    held.current = null;
    e.currentTarget.style.cursor = "grab";
    e.currentTarget.style.zIndex = "";
    if (!cancel && !hand.moved) toss(hand.i);
    else if (cancel || e.timeStamp - hand.t > 95) b.vx = b.vy = b.spin = 0;
    else b.spin = (hand.dy * b.vx - hand.dx * b.vy) / (b.r * b.r);
    wake.current();
  }
  return (
    <div
      ref={box}
      onClick={(e) => {
        if (e.target === e.currentTarget) scatter();
      }}
      style={{
        width,
        height,
        background: "white",
        borderRadius: 24,
        position: "relative",
        overflow: "hidden",
        boxShadow: "0 12px 20px -14px #1114",
      }}
    >
      {icons.map((Icon, i) => (
        <button
          key={i}
          type="button"
          aria-label={"Toss bubble " + (i + 1)}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0 || held.current) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const { x, y } = local(e),
              b = sim.current[i];
            b.vx = b.vy = b.spin = 0;
            held.current = {
              i,
              id: e.pointerId,
              t: e.timeStamp,
              dx: x - b.x,
              dy: y - b.y,
              moved: false,
            };
            e.currentTarget.style.zIndex = "1";
            e.currentTarget.style.cursor = "grabbing";
            wake.current();
          }}
          onPointerMove={(e) => {
            const hand = held.current;
            if (!hand || hand.id !== e.pointerId || hand.i !== i) return;
            const b = sim.current[i],
              p = local(e);
            const x = clamp(p.x - hand.dx, b.r, width),
              y = clamp(p.y - hand.dy, b.r, height);
            const dt = Math.max(4, e.timeStamp - hand.t);
            if (!hand.moved && Math.hypot(x - b.x, y - b.y) < 2.5) return;
            const mix = 1 - Math.exp(-dt / 37);
            b.vx +=
              mix *
              (Math.max(-820, Math.min(820, ((x - b.x) * 1000) / dt)) - b.vx);
            b.vy +=
              mix *
              (Math.max(-820, Math.min(820, ((y - b.y) * 1000) / dt)) - b.vy);
            hand.t = e.timeStamp;
            hand.moved = true;
            b.x = x;
            b.y = y;
            wake.current();
          }}
          onPointerUp={(e) => release(e)}
          onPointerCancel={(e) => release(e, true)}
          onLostPointerCapture={(e) => release(e, true)}
          onClick={(e) => {
            if (!e.detail) toss(i);
          }}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: sizes[i] * 2,
            height: sizes[i] * 2,
            backgroundColor: [
              accent,
              "#ff5534",
              "#ff9ebc",
              "#201c27",
              "#ffbd12",
              accent,
              "#844afe",
              "#00915f",
            ][i],
            backgroundImage:
              "radial-gradient(circle at 32% 23%,#fff3,transparent 40%),linear-gradient(145deg,transparent 60%,#0001)",
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            color: "white",
            touchAction: "none",
            cursor: "grab",
            boxShadow: "inset 0 1px 1px #fff4,inset 0 -1px 2px #0002",
          }}
        >
          <Icon size={sizes[i]} />
        </button>
      ))}
    </div>
  );
}
