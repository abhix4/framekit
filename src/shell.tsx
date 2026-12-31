"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  Moon,
  Sun,
  X,
  Search,
  ArrowUpRight,
  Menu,
  History,
} from "lucide-react";
import { catalog, type Item } from "./catalog";
export const github = "https://github.com/abhix4/framekit";
export function read<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem("fk-" + name) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function store(name: string, value: unknown) {
  try {
    localStorage.setItem("fk-" + name, JSON.stringify(value));
  } catch {}
}
const Context = createContext({
  saved: [] as string[],
  toggle: (_slug: string) => {},
  openSearch: () => {},
});
export const useKit = () => useContext(Context);
export function Save({ item }: { item: Item }) {
  const { saved, toggle } = useKit(),
    is = saved.includes(item.slug);
  const label = is ? "Remove from saved" : "Save component";
  return (
    <button
      title={label}
      aria-label={label + " " + item.name}
      aria-pressed={is}
      className="icon save"
      onClick={() => toggle(item.slug)}
    >
      <Bookmark size={18} fill={is ? "currentColor" : "none"} />
    </button>
  );
}
export function Modal({
  children,
  close,
  label,
  style = "",
}: {
  children: ReactNode;
  close: () => void;
  label: string;
  style?: string;
}) {
  const el = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = el.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      aria-label={label}
      ref={el}
      className={style}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
    >
      <div>{children}</div>
    </dialog>
  );
}
function Finder({ close }: { close: () => void }) {
  const [term, set] = useState(""),
    [index, select] = useState(0);
  const list = filter(catalog, term);
  const active = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    active.current?.scrollIntoView({ block: "nearest" });
  }, [index]);
  return (
    <Modal label="Search components" close={close} style="finder">
      <div className="row">
        <Search size={20} />
        <input
          aria-label="Find components"
          autoFocus
          value={term}
          onChange={(e) => {
            set(e.target.value);
            select(0);
          }}
          onKeyDown={(e) => {
            if (["ArrowDown", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              select(
                (index + (e.key === "ArrowDown" ? 1 : -1) + list.length) %
                  Math.max(1, list.length),
              );
            }
            if (e.key === "Enter") active.current?.click();
          }}
          placeholder="Search components…"
        />
        <button className="icon" aria-label="Close search" onClick={close}>
          <X size={17} />
        </button>
      </div>
      <section>
        {list.map((i, n) => (
          <Link
            href={"/components/" + i.slug}
            onClick={close}
            className={n === index ? "on" : ""}
            key={i.slug}
            ref={n === index ? active : undefined}
          >
            {i.name}
            <small>{i.category}</small>
          </Link>
        ))}
        {!list.length && <p>No matching components</p>}
      </section>
      <footer>↑ ↓ Navigate　 ↵ Open　 Esc Close</footer>
    </Modal>
  );
}
export function filter(items: Item[], term: string) {
  return items.filter((i) =>
    term
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) =>
        [i.name, i.category, i.hint, i.description, ...i.deps]
          .join(" ")
          .toLowerCase()
          .includes(word),
      ),
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [saved, setSaved] = useState<string[]>([]),
    [dark, setDark] = useState(false),
    [finder, show] = useState(false),
    [menu, expand] = useState(false);
  useEffect(() => {
    const sync = () => {
      setSaved(read("saved", []));
      setDark(document.documentElement.dataset.theme === "dark");
    };
    sync();
    window.addEventListener("storage", sync);
    const hotkey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show((v) => !v);
      }
      if (e.key === "Escape") expand(false);
    };
    window.addEventListener("keydown", hotkey);
    return () => {
      window.removeEventListener("keydown", hotkey);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    expand(false);
    show(false);
  }, [pathname]);
  function toggle(slug: string) {
    const next = saved.includes(slug)
      ? saved.filter((s) => s !== slug)
      : [slug, ...saved];
    setSaved(next);
    store("saved", next);
  }
  function theme() {
    const t = dark ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    setDark(!dark);
    try {
      localStorage.setItem("fk-theme", t);
    } catch {}
  }
  return (
    <Context.Provider value={{ saved, toggle, openSearch: () => show(true) }}>
      <header className="top">
        <div className="wrap row">
          <Link href="/" className="brand">
            <svg width="30" height="30" viewBox="0 0 30 30" fill="currentColor">
              <path d="M7 2H30L28 9H5zM4 12H23L21 19H2zM1.4 22h9l-2 6h-9z" />
            </svg>
            Framekit
          </Link>
          <nav className={menu ? "visible" : ""}>
            {Object.entries({
              "/": "Components",
              "/playground": "Playground",
              "/docs": "Docs",
            }).map(([url, title]) => (
              <Link
                key={url}
                className={
                  (
                    url === "/"
                      ? pathname === "/" ||
                        /^\/(components|categories)/.test(pathname)
                      : pathname.startsWith(url)
                  )
                    ? "current"
                    : ""
                }
                href={url}
                onClick={() => expand(false)}
              >
                {title}
              </Link>
            ))}
            <Link href="/recent" className="mobile">
              <History size={16} /> Recently viewed
            </Link>
          </nav>
          <div className="grow" />
          <Link
            href="/favorites"
            className={
              "saved row " + (pathname === "/favorites" ? "current" : "")
            }
            aria-label="Saved components"
          >
            <Bookmark size={17} />
            <span>Saved</span>
            {saved.length > 0 && <b>{saved.length}</b>}
          </Link>
          <i className="divider" />
          <a
            href={github}
            target="_blank"
            rel="noreferrer"
            className="icon"
            aria-label="GitHub repository"
            title="GitHub"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.11.79-.25.79-.56V20.6c-3.23.7-3.91-1.38-3.91-1.38-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.57-.29-5.28-1.29-5.28-5.73 0-1.26.45-2.3 1.19-3.11-.12-.29-.51-1.48.11-3.08 0 0 .97-.31 3.19 1.19a11.14 11.14 0 0 1 5.82 0c2.21-1.5 3.18-1.19 3.18-1.19.63 1.6.24 2.79.12 3.08.74.81 1.18 1.85 1.18 3.11 0 4.46-2.71 5.44-5.3 5.72.42.36.79 1.07.79 2.16v3.18c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z" />
            </svg>
          </a>
          <button
            className="icon"
            title="Toggle theme"
            aria-label="Toggle theme"
            onClick={theme}
          >
            {dark ? <Sun size={19} /> : <Moon size={18} />}
          </button>
          <button
            className="icon mobile"
            onClick={() => expand(!menu)}
            aria-expanded={menu}
            aria-label="Menu"
          >
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>
      <main className="wrap">{children}</main>
      <footer className="wrap foot row">
        <span>Framekit</span>
        <Link href="/changelog">Changelog</Link>
        <Link href="/recent">Recently viewed</Link>
        <a className="row" href={github}>
          GitHub <ArrowUpRight size={14} />
        </a>
      </footer>
      {finder && <Finder close={() => show(false)} />}
    </Context.Provider>
  );
}
