"use client";
import { useEffect, useState, useRef, Suspense } from "react";
import { MotionConfig } from "motion/react";
import {
  Play,
  Pause,
  RotateCcw,
  Signal,
  Wifi,
  BatteryFull,
} from "lucide-react";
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
  inPhone = false,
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
  inPhone?: boolean;
  tuning?: Props;
}) {
  const device = (!large || inPhone) && [2, 3, 4, 7, 80].includes(item.id);
  const bottomCrop = item.id === 4;
  const fullDevice = item.id === 80 || (item.id === 3 && large);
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
      if (device) {
        // Measure the touch target after scaling, in the same design units
        // that the standalone drag recognizers use.
        const focusHeight = fullDevice
          ? 766
          : item.id === 3
            ? 465
            : bottomCrop
              ? 305
              : 318;
        resize(
          Math.min(
            r.width / (large ? 370 : 422),
            r.height / focusHeight,
            fullscreen ? 2.35 : 1.52,
          ),
        );
        return;
      }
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
  }, [large, fullscreen, bottomCrop, device, fullDevice, item.id]);
  const View = views[item.id];
  const active = awake && visible;
  const interrupt = () => {
    if (playing) play(false);
  };
  const artwork = (
    <View
      {...tuning}
      key={run}
      showcase={device}
      active={active}
      speed={speed}
      demo={playing && active}
      accent={accent}
    />
  );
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
      data-playing={(playing && active) || undefined}
      data-device={device || undefined}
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
          style={{
            transform:
              "scale(" +
              scale * zoom +
              ")" +
              (device && bottomCrop ? " translateY(51px)" : ""),
          }}
          onPointerDownCapture={interrupt}
          onPointerMoveCapture={
            item.id === 18 || item.id === 96 || item.id === 48 || item.id === 49
              ? (event) => {
                  if (
                    event.pointerType === "mouse" &&
                    (event.movementX || event.movementY)
                  )
                    interrupt();
                }
              : undefined
          }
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
              {device ? (
                <div
                  className="handset"
                  style={{
                    top: bottomCrop ? -489 : -217,
                    color: item.id === 80 ? "#fff" : "#000",
                  }}
                >
                  <div className="glass">
                    <div
                      className="phone-art"
                      style={{ top: bottomCrop ? 489 : 217 }}
                    >
                      {artwork}
                    </div>
                    <div className="indicators" aria-hidden="true">
                      <strong>9:41</strong>
                      <span className="earpiece" />
                      <Signal size={15} strokeWidth={3} />
                      <Wifi size={14} strokeWidth={3} />
                      <BatteryFull size={20} />
                    </div>
                    <i className="home-line" aria-hidden="true" />
                  </div>
                </div>
              ) : (
                artwork
              )}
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
