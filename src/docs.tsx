import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { catalog } from "./catalog";

export function Docs({ page }: { page: string }) {
  if (page === "changelog")
    return (
      <article className="prose">
        <h1>Changelog</h1>
        <h2>1.0 · First collection</h2>
        <p>
          {catalog.length} interactive React examples across{" "}
          {new Set(catalog.map((i) => i.category)).size} categories, with
          adjustable motion, an interactive gallery, downloadable source, and
          shareable settings.
        </p>
        <Link className="btn" href="/">
          View components
        </Link>
      </article>
    );
  return (
    <article className="prose">
      <h1>{page === "docs" ? "Documentation" : "Installation"}</h1>
      <p>
        Framekit is a collection of React components you can edit in your own
        project. Each example lives in a single TypeScript file.
      </p>
      {page === "docs" && (
        <Link className="btn" href="/docs/installation">
          Installation guide <ArrowUpRight size={15} />
        </Link>
      )}
      <h2>1. Choose a component</h2>
      <p>
        Browse the <Link href="/">collection</Link>. Use the play button to
        watch a demonstration, or interact with the preview directly. Click its
        name to open the component page. Press ⌘ K on macOS or Ctrl K on Windows
        and Linux to jump to a component.
      </p>
      <h2>2. Prepare your project</h2>
      <p>
        Use React 19 with TypeScript. The previews use Tailwind CSS 4 for its
        base reset. With Next.js, install the PostCSS plugin and import Tailwind
        in the root stylesheet. A fresh Next.js app with Tailwind already
        includes these settings.
      </p>
      <pre className="terminal">
        npm install tailwindcss @tailwindcss/postcss postcss
      </pre>
      <p>
        In <code>postcss.config.mjs</code>
      </p>
      <pre className="terminal">
        {'export default { plugins: { "@tailwindcss/postcss": {} } }'}
      </pre>
      <p>In your global CSS</p>
      <pre className="terminal">
        {'@import "tailwindcss";\nbutton { cursor: pointer; }'}
      </pre>
      <p>
        Framekit uses Inter. Components inherit your font unless they specify
        their own. If controls show unexpected outlines or padding, check global
        button styles and the Tailwind reset.
      </p>
      <h2>3. Install only what you need</h2>
      <p>
        Open <Link href="/components/wallet-card-stack">Wallet Card Stack</Link>{" "}
        and copy its install command. Each page lists its external imports.
        Download the .tsx file and place it next to your example. In the App
        Router, keep the client directive at the top.
      </p>
      <pre className="terminal">{"npm install motion lucide-react"}</pre>
      <h2>4. Tune and copy</h2>
      <p>
        Adjust the accent and playback speed. Some examples expose a distance
        threshold, a Bézier curve, or a spring. Stiffness controls how strongly
        a spring pulls toward the target. Increase damping for less bounce or
        mass for more inertia.
      </p>
      <p>
        Copy usage includes the component props. Preview scale, background and
        device width belong to the gallery. They stay out of your code.
      </p>
      <pre className="terminal">
        {
          'import WalletCardStack from "./WalletCardStack";\n\nexport default function Example() {\n  return (\n    <div className="grid min-h-64 place-items-center">\n      <WalletCardStack accent="#ff5921" speed={1} />\n    </div>\n  );\n}'
        }
      </pre>
      <h2>Motion and accessibility</h2>
      <p>
        Use a positive speed from 0.25 to 2. Set demo to start a demonstration
        and active to false when offscreen. Leave enough room for gestures. The
        gallery centers each preview on a 320 × 240 design area. For a custom
        layout, test keyboard, touch and reduced motion again.
      </p>
      <p>
        For Motion examples wrap your tree in{" "}
        <code>{'<MotionConfig reducedMotion="user">'}</code> from{" "}
        <code>motion/react</code>. For CSS animations, respect{" "}
        <code>prefers-reduced-motion</code>. Keep visible focus indicators and a
        button alternative to complex gestures.
      </p>
      <h2>Saved items and sharing</h2>
      <p>
        Bookmarks, theme and recent components stay in your browser. Copy link
        includes the current motion and color settings. Use the Playground to
        compare components, or use the previous and next arrows on a component
        page.
      </p>
      <Link className="btn primary" href="/playground">
        Open playground
      </Link>
    </article>
  );
}
