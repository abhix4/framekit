"use client";
import { useEffect, useState, useRef, Suspense } from "react";
import { MotionConfig } from "motion/react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { views, type Item, type Props } from "./catalog";
import Link from "next/link";
import { Save } from "./shell";

export function Preview({
  item,
  large = false,
  fullscreen = false,
  accent = item.accent,
  speed = 1,
  zoom = 1,
  background,
  auto = false,
  tuning,
}: {
  item: Item;
  large?: boolean;
  fullscreen?: boolean;
  accent?: string;
  speed?: number;
  zoom?: number;
  background?: string;
  auto?: boolean;
  tuning?: Props;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false),
    [awake, wake] = useState(true),
    [loaded, setLoaded] = useState(false);
  const [playing, play] = useState(auto),
    [run, restart] = useState(0),
    [scale, resize] = useState(1);
  const [reduced, reduce] = useState(false);
  useEffect(() => {
    const el = host.current!;
    const io = new IntersectionObserver((entries) => {
      const v = entries[0].isIntersecting;
      setVisible(v);
      if (v) setLoaded(true);
    });
    // Warm the next row before it enters the viewport, with its timers paused.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoaded(true);
          near.disconnect();
        }
      },
      { rootMargin: "360px 0px" },
    );
    const ro = new ResizeObserver(([{ contentRect: r }]) => {
      if (!r.width || !r.height) return;
      resize(
        Math.min(
          fullscreen ? 2.75 : large ? 1.55 : 1.22,
          r.width / (large ? 320 : 366),
          r.height / (large ? 240 : 275),
        ),
      );
    });
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      wake(!document.hidden);
      reduce(media.matches);
    };
    update();
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    near.observe(el);
    io.observe(el);
    ro.observe(el);
    return () => {
      near.disconnect();
      io.disconnect();
      ro.disconnect();
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [large, fullscreen]);
  const View = views[item.id];
  const active = awake && visible;
  const interrupt = () => {
    if (playing) play(false);
  };
  const label = (playing ? "Pause" : "Play") + " " + item.name;
  return (
    <div
      className={
        "stage " +
        (large ? "large " : "") +
        (active ? "" : "still ") +
        (reduced ? "reduce" : "")
      }
      style={{ background }}
      ref={host}
      data-id={item.id}
    >
      {!large && (
        <Link
          href={"/components/" + item.slug}
          tabIndex={-1}
          aria-hidden="true"
          className="backdrop-link"
          prefetch={false}
        />
      )}
      {loaded && (
        <div
          className="scene"
          style={{ transform: "scale(" + scale * zoom + ")" }}
          onPointerDownCapture={interrupt}
          onKeyDownCapture={(e) => {
            if (
              !["Tab", "Shift", "Control", "Alt", "Meta", "Escape"].includes(
                e.key,
              )
            )
              interrupt();
          }}
        >
          <MotionConfig reducedMotion="user">
            <Suspense fallback={<div className="spinner" />}>
              <View
                {...tuning}
                key={run}
                active={active}
                speed={speed}
                demo={playing && active}
                accent={accent}
              />
            </Suspense>
          </MotionConfig>
        </div>
      )}
      {!large && <Save item={item} />}
      <div className="row controls">
        <button
          type="button"
          aria-label={label}
          title={label}
          className="icon demo"
          onClick={() => {
            play(!playing);
          }}
        >
          {playing ? (
            <Pause size={13} fill="currentColor" />
          ) : (
            <Play size={13} fill="currentColor" />
          )}
        </button>
        {large && (
          <button
            type="button"
            className="icon demo"
            title="Replay"
            aria-label="Replay"
            onClick={() => {
              restart(run + 1);
              play(true);
            }}
          >
            <RotateCcw size={15} />
          </button>
        )}
      </div>
      <span className="hint">{playing ? "Playing" : item.hint}</span>
    </div>
  );
}
