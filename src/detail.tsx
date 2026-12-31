"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  RotateCcw,
  Monitor,
  Tablet,
  Smartphone,
} from "lucide-react";
import { catalog, type Item, type Props } from "./catalog";
import { Card, curated } from "./gallery";
import { Preview } from "./preview";
import { Save, store, read } from "./shell";

export function CopyText({
  text,
  label = "Copy",
}: {
  text: string | (() => string);
  label?: string;
}) {
  const [status, set] = useState("");
  useEffect(() => {
    if (status) {
      const t = setTimeout(() => set(""), 2200);
      return () => clearTimeout(t);
    }
  }, [status]);
  return (
    <button
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(
            typeof text === "string" ? text : text(),
          );
          set("Copied");
        } catch {
          set("Copy failed");
        }
      }}
      aria-live="polite"
    >
      {status === "Copied" ? <Check size={15} /> : <Copy size={15} />}
      {status || label}
    </button>
  );
}
function Code({ item, usage }: { item: Item; usage: string }) {
  const [tab, select] = useState("Source");
  const [src, set] = useState(""),
    [html, paint] = useState(""),
    [error, fail] = useState(false),
    [retry, refresh] = useState(0);
  const path = "/code/" + item.slug;
  useEffect(() => {
    const abort = new AbortController();
    fail(false);
    Promise.all(
      [".tsx", ".html"].map((ext) =>
        fetch(path + ext, { signal: abort.signal }).then((res) => {
          if (!res.ok) throw Error();
          return res.text();
        }),
      ),
    )
      .then(([raw, rich]) => {
        set(raw);
        paint(rich);
      })
      .catch(() => {
        if (!abort.signal.aborted) fail(true);
      });
    return () => abort.abort();
  }, [path, retry]);
  const raw = tab === "Source";
  return (
    <section className="code">
      <div className="row codehead">
        {["Source", "Usage"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => select(t)}>
            {t}
          </button>
        ))}
        <div className="grow" />
        {(!raw || src) && <CopyText text={raw ? src : usage} />}
        <a
          title="Download source"
          aria-label="Download source"
          className="icon"
          download={item.symbol + ".tsx"}
          href={path + ".tsx"}
        >
          <Download size={17} />
        </a>
      </div>
      {raw ? (
        error ? (
          <button className="btn" onClick={() => refresh(retry + 1)}>
            Retry loading
          </button>
        ) : html ? (
          <div className="snippet" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <div className="snippet">Loading source…</div>
        )
      ) : (
        <pre>{usage}</pre>
      )}
    </section>
  );
}
function Slider({
  name,
  value,
  min,
  max,
  step = 1,
  change,
}: {
  name: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  change: (n: number) => void;
}) {
  return (
    <label className="setting">
      <span className="row">
        {name}
        <output>{value}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        aria-label={name}
        value={value}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}
type Points = NonNullable<Props["ease"]>;
function Curve({
  values,
  change,
}: {
  values: Points;
  change: (a: Points) => void;
}) {
  const drag = useRef<number | null>(null);
  function point(i: number, n: number) {
    const next: Points = [...values];
    next[i] = Number(n.toFixed(2));
    change(next);
  }
  const [x1, y1, x2, y2] = values;
  return (
    <div className="curve">
      <span>Ease</span>
      <svg
        viewBox="-12 -30 254 160"
        style={{ width: "100%", touchAction: "none" }}
        aria-label="Drag the two control points"
        onPointerMove={(e) => {
          if (drag.current === null) return;
          const matrix = e.currentTarget.getScreenCTM();
          if (!matrix) return;
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
              matrix.inverse(),
            ),
            next: Points = [...values];
          next[drag.current] = +Math.min(1, Math.max(0, p.x / 230)).toFixed(2);
          next[drag.current + 1] = +Math.min(
            1.22,
            Math.max(-0.22, 1 - p.y / 100),
          ).toFixed(2);
          change(next);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <path
          d="M0 0H230V100H0Z M115 0V100 M0 50H230"
          stroke="var(--border)"
          fill="none"
        />
        <path
          d={`M0 100L${230 * x1} ${100 - y1 * 100}M230 0L${230 * x2} ${100 - y2 * 100}`}
          stroke="var(--sub)"
        />
        <path
          d={`M0 100 C${230 * x1} ${100 - y1 * 100} ${230 * x2} ${100 - y2 * 100} 230 0`}
          stroke="currentColor"
          strokeWidth={2}
          fill="none"
        />
        {[0, 2].map((i) => (
          <circle
            key={i}
            r={7}
            fill="#467dff"
            cx={values[i] * 230}
            cy={100 - values[i + 1] * 100}
            cursor="grab"
            onPointerDown={(e) => {
              drag.current = i;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
          />
        ))}
      </svg>
      <div className="row">
        {values.map((n, i) => (
          <input
            type="number"
            key={i}
            value={n}
            min={i % 2 ? -0.22 : 0}
            max={i % 2 ? 1.22 : 1}
            step=".001"
            aria-label={["X1", "Y1", "X2", "Y2"][i]}
            onChange={(e) => {
              if (e.target.validity.valid && e.target.value !== "")
                point(i, +e.target.value);
            }}
          />
        ))}
      </div>
    </div>
  );
}
function defaults(item: Item) {
  const opts: Props = { speed: 1, accent: item.accent };
  if (item.spring) [opts.stiffness, opts.damping, opts.mass] = item.spring;
  if (item.ease) opts.ease = item.ease as Points;
  if (item.threshold) opts.threshold = item.threshold;
  if (item.id === 2) opts.progress = [0.84, 0.68, 0.76];
  return opts;
}
const bounds = {
  speed: [0.25, 2, 0.25],
  stiffness: [20, 1000, 5],
  damping: [1, 85, 1],
  mass: [0.1, 5, 0.1],
  threshold: [10, 120, 1],
};
function maximum(item: Item, k: keyof typeof bounds) {
  const distances: Record<number, number> = {
    0: 68,
    6: 96,
    9: 68,
    10: 196,
    11: 58,
    15: 164,
    16: 155,
    25: 170,
    28: 175,
    45: 96,
    74: 100,
    77: 100,
    83: 100,
  };
  return k === "threshold" ? (distances[item.id] ?? 120) : bounds[k][1];
}
function load(item: Item) {
  const values = defaults(item),
    q = new URLSearchParams(location.search);
  if (q.has("color") && /^[\da-f]{6}$/i.test(q.get("color")!))
    values.accent = "#" + q.get("color");
  for (const k of Object.keys(bounds) as Array<keyof typeof bounds>) {
    const n = Number(q.get(k));
    if (k in values && n >= bounds[k][0] && n <= maximum(item, k))
      values[k] = n;
  }
  const points = q.get("ease")?.split(",").map(Number);
  if (
    values.ease &&
    points?.length === 4 &&
    points.every((v, i) => (i % 2 ? v >= -0.22 && v <= 1.22 : v >= 0 && v <= 1))
  )
    values.ease = points as Points;
  const progress = q.get("progress")?.split(",").map(Number);
  if (
    values.progress &&
    progress?.length === 3 &&
    progress.every((n) => n >= 0 && n <= 1)
  )
    values.progress = progress as [number, number, number];
  return values;
}

export function Detail({
  slug,
  playground = false,
}: {
  slug: string;
  playground?: boolean;
}) {
  const [selected, pick] = useState(slug);
  useEffect(() => {
    if (playground) {
      const q = new URLSearchParams(location.search).get("component");
      if (q && catalog.some((i) => i.slug === q)) pick(q);
    }
  }, [playground]);
  const item = catalog.find((i) => i.slug === (playground ? selected : slug))!;
  return (
    <Inspector
      key={item.slug}
      item={item}
      playground={playground}
      pick={(slug) => {
        window.history.replaceState(null, "", "/playground?component=" + slug);
        pick(slug);
      }}
    />
  );
}
function Inspector({
  item,
  playground,
  pick,
}: {
  item: Item;
  playground: boolean;
  pick: (s: string) => void;
}) {
  const router = useRouter();
  const [params, tune] = useState<Props>(() => defaults(item)),
    [full, expand] = useState(false),
    [code, show] = useState(false),
    [device, size] = useState(0),
    [bg, background] = useState("#f5f5f6"),
    [zoom, scale] = useState(1),
    [key, refresh] = useState(0),
    [pm, manager] = useState("npm");
  const route = (n: number) =>
    curated[(curated.indexOf(item) + curated.length + n) % curated.length].slug;
  const prev = route(-1),
    next = route(1);
  function reset() {
    tune(defaults(item));
    scale(1);
    background("#f5f5f6");
    size(0);
    refresh(key + 1);
  }
  useEffect(() => {
    tune(load(item));
    const recent = read<string[]>("recent", []);
    store(
      "recent",
      [item.slug, ...recent.filter((s) => s !== item.slug)].slice(0, 50),
    );
    function arrow(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        playground ||
        document.querySelector("dialog:modal") ||
        e.target !== document.body
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft")
        router.push("/components/" + (e.key === "ArrowLeft" ? prev : next));
    }
    window.addEventListener("keydown", arrow);
    return () => window.removeEventListener("keydown", arrow);
  }, [item, prev, next, router, playground]);
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params))
    if (v !== undefined)
      q.set(k === "accent" ? "color" : k, String(v).replace("#", ""));
  const share = () => location.origin + "/components/" + item.slug + "?" + q;
  const update = (p: Props) => tune({ ...params, ...p });
  const usage = `import ${item.symbol} from "./${item.symbol}";\n\nexport default function Example() {\n  return (\n    <${item.symbol}\n${Object.entries(
    params,
  )
    .map(([k, v]) => `      ${k}={${JSON.stringify(v)}}`)
    .join("\n")}\n    />\n  );\n}`;
  const install =
    (pm === "npm" ? "npm install" : pm + " add") + " " + item.deps.join(" ");
  const related = curated
    .filter((i) => i.category === item.category && i !== item)
    .slice(0, 3);
  const viewport = useRef<HTMLDialogElement>(null);
  // Keep one native dialog and one component tree in both sizes. Reparenting
  // a playing example would lose its pointer state, media and spring velocity.
  function fullscreen(next: boolean) {
    const el = viewport.current!;
    const from = el.getBoundingClientRect();
    el.close();
    if (next) el.showModal();
    else el.open = true;
    expand(next);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.getBoundingClientRect();
    const dx = from.x + from.width / 2 - to.x - to.width / 2;
    const dy = from.y + from.height / 2 - to.y - to.height / 2;
    const ratio = Math.min(from.width / to.width, from.height / to.height);
    el.animate(
      [
        {
          transform:
            "translate(" + dx + "px," + dy + "px) scale(" + ratio + ")",
          opacity: 0.86,
        },
        { transform: "none", opacity: 1 },
      ],
      { duration: next ? 340 : 245, easing: "cubic-bezier(.19,.85,.28,1)" },
    );
  }
  return (
    <div className="detail">
      <div className="crumb row">
        <Link href="/">Components</Link>
        <ChevronRight size={14} />
        <Link href={"/categories/" + item.category.toLowerCase()}>
          {item.category}
        </Link>
        <div className="grow" />
        {playground ? (
          <Link href={"/components/" + item.slug + "?" + q} className="row">
            Open page <ArrowUpRight size={14} />
          </Link>
        ) : (
          <>
            <Link
              href={"/components/" + prev}
              className="icon"
              aria-label="Previous component"
            >
              <ChevronLeft size={18} />
            </Link>
            <Link
              href={"/components/" + next}
              className="icon"
              aria-label="Next component"
            >
              <ChevronRight size={18} />
            </Link>
          </>
        )}
      </div>
      <div className="row title">
        <h1>{playground ? "Playground" : item.name}</h1>
        <div className="grow" />
        <Save item={item} />
        <CopyText label="Copy link" text={share} />
      </div>
      {playground && (
        <select
          aria-label="Select component"
          className="chooser btn"
          value={item.slug}
          onChange={(e) => pick(e.target.value)}
        >
          {curated.map((i) => (
            <option key={i.slug} value={i.slug}>
              {i.name}
            </option>
          ))}
        </select>
      )}
      <p className="lede">{item.description}</p>
      <div className="workbench">
        <div className="workspace">
          <div className="toolbar row">
            <button aria-pressed={!code} onClick={() => show(false)}>
              Preview
            </button>
            <button aria-pressed={code} onClick={() => show(true)}>
              Code
            </button>
            <div className="grow" />
            {!code && (
              <>
                {[Monitor, Tablet, Smartphone].map((Icon, i) => (
                  <button
                    className="icon"
                    key={i}
                    aria-label={["Desktop", "Tablet", "Phone"][i]}
                    aria-pressed={device === i}
                    onClick={() => size(i)}
                  >
                    <Icon size={16} />
                  </button>
                ))}
                <i className="divider" />
                <button
                  className="icon"
                  aria-label="Fullscreen"
                  onClick={() => fullscreen(true)}
                >
                  <Maximize2 size={16} />
                </button>
              </>
            )}
          </div>
          {code && <Code item={item} usage={usage} />}
          <div className="canvas" hidden={code}>
            <dialog
              ref={viewport}
              open
              role={full ? "dialog" : "group"}
              aria-label={item.name + " preview"}
              className="preview-frame"
              onCancel={(e) => {
                e.preventDefault();
                fullscreen(false);
              }}
              onClick={(e) => {
                if (full && e.target === viewport.current) fullscreen(false);
              }}
              style={
                {
                  "--device-width": ["100%", "600px", "375px"][device],
                } as React.CSSProperties
              }
            >
              <button
                className="icon"
                onClick={() => fullscreen(false)}
                aria-label="Close fullscreen"
              >
                <X size={22} />
              </button>
              <Preview
                key={key}
                item={item}
                tuning={params}
                accent={params.accent}
                speed={params.speed}
                large
                inPhone={device === 2}
                fullscreen={full}
                zoom={zoom}
                background={bg}
              />
            </dialog>
          </div>
        </div>
        <aside className="panel">
          <div className="row">
            <strong>Customize</strong>
            <button onClick={reset} className="row">
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
          <label className="row">
            Accent{" "}
            <span>
              {params.accent}
              <input
                aria-label="Accent"
                type="color"
                value={params.accent}
                onChange={(e) => update({ accent: e.target.value })}
              />
            </span>
          </label>
          <label className="row">
            Background{" "}
            <span>
              {bg}
              <input
                aria-label="Background"
                type="color"
                value={bg}
                onChange={(e) => background(e.target.value)}
              />
            </span>
          </label>
          <label className="row">
            Playback{" "}
            <select
              aria-label="Playback speed"
              value={params.speed}
              onChange={(e) => update({ speed: +e.target.value })}
            >
              {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((s) => (
                <option key={s} value={s}>
                  {s}×
                </option>
              ))}
            </select>
          </label>
          <Slider
            name="Preview scale"
            min={0.6}
            max={1.35}
            step={0.05}
            value={zoom}
            change={scale}
          />
          {(Object.keys(bounds) as Array<keyof typeof bounds>)
            .filter((k) => k !== "speed" && params[k] !== undefined)
            .map((k) => (
              <Slider
                key={k}
                name={k[0].toUpperCase() + k.slice(1)}
                value={params[k]!}
                min={bounds[k][0]}
                max={maximum(item, k)}
                step={bounds[k][2]}
                change={(n) => update({ [k]: n })}
              />
            ))}
          {params.progress?.map((value, i) => (
            <Slider
              key={i}
              name={["Move", "Exercise", "Stand"][i]}
              min={0}
              max={1}
              step={0.01}
              value={value}
              change={(n) => {
                const progress: [number, number, number] = [
                  ...params.progress!,
                ];
                progress[i] = n;
                update({ progress });
              }}
            />
          ))}
          {params.ease && (
            <Curve values={params.ease} change={(ease) => update({ ease })} />
          )}
          <CopyText text={usage} label="Copy usage" />
        </aside>
      </div>
      <section className="setup">
        <h2>Installation</h2>
        <p>
          Use React with TypeScript and Tailwind CSS. Save the component next to
          your example.
        </p>
        {item.deps.length > 0 && (
          <>
            <div className="row managers">
              {["npm", "pnpm", "yarn", "bun"].map((v) => (
                <button
                  key={v}
                  aria-pressed={pm === v}
                  onClick={() => manager(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            <div className="terminal row">
              <code>{install}</code>
              <CopyText text={install} />
            </div>
          </>
        )}
        <div className="downloads row">
          <a
            download={item.symbol + ".tsx"}
            href={"/code/" + item.slug + ".tsx"}
            className="btn"
          >
            <Download size={15} />
            {item.symbol}.tsx
          </a>
          <Link href="/docs/installation">Setup guide</Link>
        </div>
        {item.id === 99 && (
          <p>
            Place{" "}
            <a href="/stillwater.mp3" download>
              stillwater.mp3
            </a>{" "}
            in public/ or pass an audio URL using the src prop.
          </p>
        )}
        <h2>Usage</h2>
        <div className="terminal">
          <CopyText text={usage} />
          <pre>{usage}</pre>
        </div>
        <h2>Props</h2>
        <div className="props">
          {Object.entries({
            ...defaults(item),
            active: true,
            demo: false,
            ...(item.id === 99
              ? {
                  src: "/stillwater.mp3",
                  title: "Stillwater",
                  artist: "Framekit Studio",
                }
              : {}),
          }).map(([k, v]) => (
            <div key={k}>
              <code>{k}</code>
              <small>
                {Array.isArray(v) ? "number[" + v.length + "]" : typeof v}
              </small>
              <code>{String(v)}</code>
            </div>
          ))}
        </div>
        <p>
          {item.hint}. Enable demo for automatic playback. Set active to false
          when the preview is offscreen.
        </p>
        {item.reference && (
          <a
            className="row ref"
            href={"https://60fps.design/shots/" + item.reference}
            target="_blank"
            rel="noreferrer"
          >
            Motion reference on 60fps <ArrowUpRight size={14} />
          </a>
        )}
      </section>
      <h2>Related components</h2>
      <div className="collection">
        {related.map((i) => (
          <Card key={i.slug} item={i} />
        ))}
      </div>
    </div>
  );
}
