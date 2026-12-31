"use client";
import { useRef, useEffect, useState } from "react";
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
    "A small gravity simulation with circular collisions, pointer capture and momentum. Tap the surface to scatter the bubbles.",
  accent: "#305cfc",
  category: "Effects",
};
const sizes = [25, 33, 27, 19, 24, 30, 26, 20];
function create() {
  return sizes.map((r, i) => ({
    x: 38 + (i % 4) * 63,
    y: 36 + Math.floor(i / 4) * 72,
    r,
    vx: 0,
    vy: 0,
  }));
}
export default function PhysicsPlayground({
  demo = false,
  active = true,
  speed = 1,
  accent = info.accent,
}: { demo?: boolean; active?: boolean; speed?: number; accent?: string } = {}) {
  const sim = useRef(create()),
    held = useRef(-1),
    box = useRef<HTMLDivElement>(null);
  const [kick, fire] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    const balls = sim.current;
    if (!active) return;
    const el = box.current!;
    let frame = 0,
      last = performance.now(),
      next = 0,
      life = 0;
    function step(t: number) {
      const dt = Math.min(2, (t - last) * 0.06 * speed) / 3;
      last = t;
      if (
        (!life && kick && held.current < 0) ||
        (demo && t >= next && !reduced)
      ) {
        balls.forEach((b, i) => {
          b.vx = 5 * Math.sin(i * 31 + kick);
          b.vy = -6 - (i % 4);
        });
        next = t + 2300 / speed;
      }
      for (let pass = 0; pass < 3; pass++) {
        balls.forEach((b, i) => {
          if (i !== held.current) {
            b.vy += 0.34 * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.vx *= 1 - 0.008 * dt;
          }
          for (let j = 0; j < i; j++) {
            const a = balls[j],
              dx = b.x - a.x,
              dy = b.y - a.y,
              d = Math.hypot(dx, dy) || 0.1,
              gap = d - b.r - a.r;
            if (gap >= 0) continue;
            const nx = dx / d,
              ny = dy / d,
              k = held.current === i || held.current === j ? 1 : 0.5;
            const impulse =
              Math.min(0, (b.vx - a.vx) * nx + (b.vy - a.vy) * ny) * 1.6 * k;
            if (i !== held.current) {
              b.x -= gap * nx * k;
              b.y -= gap * ny * k;
              b.vx -= impulse * nx;
              b.vy -= impulse * ny;
            }
            if (j !== held.current) {
              a.x += gap * nx * k;
              a.y += gap * ny * k;
              a.vx += impulse * nx;
              a.vy += impulse * ny;
            }
          }
          if (b.x < b.r || b.x > 270 - b.r) {
            b.x = Math.min(270 - b.r, Math.max(b.r, b.x));
            b.vx *= -0.75;
          }
          if (b.y < b.r || b.y > 200 - b.r) {
            b.y = Math.min(200 - b.r, Math.max(b.r, b.y));
            b.vy *= -0.65;
          }
        });
      }
      balls.forEach((b, i) => {
        (el.children[i] as HTMLElement).style.transform =
          "translate(" +
          (b.x - b.r) +
          "px," +
          (b.y - b.r) +
          "px) rotate(" +
          b.x * 1.7 +
          "deg)";
      });
      life += dt;
      if (held.current !== -1 || (!reduced && (demo || life < 130)))
        frame = requestAnimationFrame(step);
    }
    step(last);
    return () => cancelAnimationFrame(frame);
  }, [active, demo, speed, kick, reduced]);
  return (
    <div
      ref={box}
      onClick={(e) => {
        if (e.target === e.currentTarget) fire((n) => n + 1);
      }}
      style={{
        width: 270,
        height: 200,
        background: "white",
        borderRadius: 24,
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 12px 20px -14px #1114",
      }}
    >
      {[Star, Smile, Heart, Flower, Sun, Zap, Music, Command].map((Icon, i) => (
        <button
          key={i}
          aria-label={"Toss bubble " + (i + 1)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            held.current = i;
            fire((k) => k + 1);
          }}
          onPointerMove={(e) => {
            if (held.current !== i) return;
            const area = box.current!.getBoundingClientRect(),
              b = sim.current[i];
            const x = ((e.clientX - area.left) * 270) / area.width,
              y = ((e.clientY - area.top) * 200) / area.height;
            b.vx = Math.min(10, Math.max(-10, x - b.x));
            b.vy = Math.min(10, Math.max(-10, y - b.y));
            b.x = x;
            b.y = y;
          }}
          onLostPointerCapture={() => {
            held.current = -1;
          }}
          onClick={(e) => {
            if (!e.detail) fire((k) => k + 1);
          }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: sizes[i] * 2,
            height: sizes[i] * 2,
            background: [
              accent,
              "#ff5534",
              "#ffbcca",
              "#201c27",
              "#ffd811",
              accent,
              "#844afe",
              "#00915f",
            ][i],
            borderRadius: "100%",
            display: "grid",
            placeItems: "center",
            color: "white",
            touchAction: "none",
            cursor: "grab",
          }}
        >
          <Icon size={sizes[i]} />
        </button>
      ))}
    </div>
  );
}
