"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  Bookmark,
  ArrowUpRight,
} from "lucide-react";
import { catalog, type Item } from "./catalog";
import { filter, read, useKit } from "./shell";
import { Preview } from "./preview";

const picks = [
  6, 4, 2, 3, 80, 1, 0, 7, 9, 91, 5, 99, 48, 96, 8, 18, 23, 95, 15, 94, 44, 59,
  17, 86,
];
export const curated = [...catalog].sort(
  (a, b) =>
    (picks.includes(a.id) ? picks.indexOf(a.id) : 100 + a.id) -
    (picks.includes(b.id) ? picks.indexOf(b.id) : 100 + b.id),
);
const categories = [
  "All",
  "Gestures",
  "Navigation",
  "Controls",
  "Cards",
  "Loaders",
  "Feedback",
  "Data",
  "Transitions",
  "Inputs",
  "Effects",
];
const options = [
  "Featured",
  "Newest",
  "Name A–Z",
  "Name Z–A",
  "Recently viewed",
];
export function Card({ item }: { item: Item }) {
  return (
    <article className="tile">
      <Preview item={item} />
      <Link
        href={"/components/" + item.slug}
        className="caption row"
        aria-label={"Open " + item.name}
      >
        <strong>{item.name}</strong>
        <small>{item.category}</small>
        <ArrowUpRight size={17} />
      </Link>
    </article>
  );
}
export function Gallery({
  page,
  initial = "All",
}: {
  page: string;
  initial?: string;
}) {
  const { saved } = useKit();
  const [category, choose] = useState(initial),
    [sort, order] = useState(options[0]),
    [list, layout] = useState(false),
    [term, set] = useState(""),
    [count, more] = useState(12),
    [menu, show] = useState(false),
    [loaded, ready] = useState(false);
  const [recent, history] = useState<string[]>([]);
  const [tech, technology] = useState("All");
  const [gesture, trigger] = useState("Any");
  const input = useRef<HTMLInputElement>(null),
    controls = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    choose(q.get("filter") || initial);
    set(q.get("q") || "");
    order(q.get("sort") || options[0]);
    more(
      Math.min(
        catalog.length,
        Math.max(12, Math.round(Number(q.get("limit"))) || 12),
      ),
    );
    layout(q.get("view") === "list");
    technology(q.get("tech") || "All");
    trigger(q.get("gesture") || "Any");
    history(read("recent", []));
    ready(true);
    function outside(e: PointerEvent) {
      if (!controls.current?.contains(e.target as Node)) show(false);
    }
    function keyboard(e: KeyboardEvent) {
      if (e.key === "Escape") show(false);
      if (
        e.key === "/" &&
        !document.querySelector("dialog[open]") &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", keyboard);
    };
  }, [initial]);
  useEffect(() => {
    if (!loaded) return;
    const params = new URLSearchParams();
    if (category !== initial) params.set("filter", category);
    if (list) params.set("view", "list");
    if (term) params.set("q", term);
    if (count !== 12) params.set("limit", String(count));
    if (sort !== options[0]) params.set("sort", sort);
    if (tech !== "All") params.set("tech", tech);
    if (gesture !== "Any") params.set("gesture", gesture);
    window.history.replaceState(
      null,
      "",
      location.pathname + (params.size ? "?" + params : ""),
    );
  }, [category, list, term, count, sort, loaded, tech, gesture, initial]);
  const source =
    page === "Saved"
      ? saved
      : page === "Recently viewed" || sort === options[4]
        ? recent
        : null;
  const base = source
    ? source
        .map((s) => catalog.find((i) => i.slug === s))
        .filter((i): i is Item => !!i)
    : curated;
  const items = filter(base, term).filter(
    (i) =>
      (category === "All" || i.category === category) &&
      (tech === "All" || (tech === "Motion") === i.deps.includes("motion")) &&
      (gesture === "Any" ||
        [i.hint, i.name, i.description]
          .join(" ")
          .toLowerCase()
          .includes(gesture.toLowerCase())),
  );
  if (sort === options[1]) items.sort((a, b) => b.id - a.id);
  if (sort === options[2] || sort === options[3])
    items.sort(
      (a, b) => a.name.localeCompare(b.name) * (sort === options[2] ? 1 : -1),
    );
  const modified = sort !== options[0] || tech !== "All" || gesture !== "Any";
  function reset() {
    choose("All");
    order(options[0]);
    set("");
    technology("All");
    trigger("Any");
    more(12);
    show(false);
  }
  return (
    <>
      <div className="heading row">
        <h1>
          {page}
          <sup aria-live="polite">{items.length}</sup>
        </h1>
        <div className="tools row">
          <label className="search row">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search components"
              ref={input}
              aria-label="Search components"
              value={term}
              onChange={(e) => {
                set(e.target.value);
                more(12);
              }}
            />
            {term ? (
              <button aria-label="Clear search" onClick={() => set("")}>
                <X size={16} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </label>
          <div className="relative" ref={controls}>
            <button
              className={"btn " + (modified ? "primary" : "")}
              aria-label="Sort and filter"
              aria-expanded={menu}
              onClick={() => show(!menu)}
            >
              <SlidersHorizontal size={16} />
              <span className="desktop">Filter</span>
            </button>
            {menu && (
              <aside className="popup">
                <div className="row">
                  <strong>Sort by</strong>
                  <button onClick={reset}>Reset</button>
                </div>
                {options
                  .filter((v) => page === "Components" || v !== options[4])
                  .map((v) => (
                    <button
                      className="row"
                      key={v}
                      onClick={() => {
                        order(v);
                        show(false);
                        more(12);
                      }}
                    >
                      {v}
                      {sort === v && <Check size={15} />}
                    </button>
                  ))}
                <hr />
                <label className="row">
                  Animation
                  <select
                    value={tech}
                    onChange={(e) => technology(e.target.value)}
                  >
                    {["All", "Motion", "Native"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="row">
                  Gesture
                  <select
                    value={gesture}
                    onChange={(e) => trigger(e.target.value)}
                  >
                    {[
                      "Any",
                      "Tap",
                      "Hold",
                      "Swipe",
                      "Drag",
                      "Hover",
                      "Press",
                      "Slide",
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </aside>
            )}
          </div>
          <div className="segment row">
            <button
              aria-pressed={!list}
              onClick={() => layout(false)}
              aria-label="Grid view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              aria-pressed={list}
              onClick={() => layout(true)}
              aria-label="List view"
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>
      <div className="categories row" aria-label="Categories">
        {categories.map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => {
              choose(c);
              more(12);
            }}
          >
            {c === "All" ? "All" : c}
          </button>
        ))}
      </div>
      <section className={list ? "collection rows" : "collection"}>
        {items.slice(0, count).map((i) => (
          <Card key={i.slug} item={i} />
        ))}
      </section>
      {!items.length && (
        <div className="empty">
          {source && !base.length ? (
            <>
              <Bookmark size={28} />
              <h2>
                {page === "Saved"
                  ? "No saved components"
                  : "No recently viewed components"}
              </h2>
              <Link href="/" className="btn">
                Explore components
                <ChevronRight size={15} />
              </Link>
            </>
          ) : (
            <>
              <h2>No components found</h2>
              <button className="btn" onClick={reset}>
                Clear filters
              </button>
            </>
          )}
        </div>
      )}
      {items.length > count && (
        <div className="more">
          <button className="btn" onClick={() => more(count + 12)}>
            Load more
            <ChevronDown size={16} />
          </button>
        </div>
      )}
    </>
  );
}
