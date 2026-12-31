# Framekit

100 interactive React examples in a minimal gallery. Try a gesture directly, play a demonstration, change motion settings and copy a single TypeScript file into your project.

![Framekit desktop gallery](docs/previews/gallery.png)

## Run locally

Use Node.js 22 or 24 and npm. Install with the lockfile, then start the development server.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The first command in both the development and production builds indexes the component registry and produces highlighted code samples. Regenerate the catalog after changing metadata or editing downloadable examples.

## Try the gestures

1. Press Play on Long Press Navigation, catch the moving selection and slide it back. The caption follows the nearest destination.
2. Pull a wallet card halfway out of the stack, reverse direction and let it settle. Drag again with a short flick.
3. Press between two destinations in the liquid tab bar. Slide slowly to see the lens track the icons, then release.
4. Scrub between readings on the heart-rate chart. Release between days, then change the week.
5. Start Stillwater in the music player, pull up on the artwork, switch to fullscreen and come back. The same track stays loaded.

Choose **Phone** in the preview toolbar to see Long Press Navigation, Animated Activity Rings, Interactive Rotary Dial, Stack Transition and Interactive Scrubbable Chart in their gallery layouts. See the [gesture comparisons](docs/gesture-timing.md) for timing measurements.

## Explore

- Use **/** to focus gallery search. Press **Cmd K** or **Ctrl K** to jump to any component.
- Tap the artwork or drag the controls. The play icon demonstrates the action. Open the caption for a larger preview and live code.
- In **Playground**, choose a component and adjust its accent and speed. The collection includes 52 adjustable springs, 15 editable gesture thresholds and 34 curve editors. You can also tune each activity ring separately. Copy link shares component settings. Background, scale and device width are preview controls.
- Bookmarks, recent history and light or dark mode persist locally in the browser. No account or backend is required.

[Watch the gallery demo](docs/previews/demo.mp4) · [Phone layout](docs/previews/mobile.png) · [Component inspector](docs/previews/inspector.png) · [Playground](docs/previews/playground.png) · [Documentation](docs/previews/docs.png)

## Use one component

Choose **Code** on a component page and download the TSX file. Run the installation command shown there for the external dependencies. Save the component alongside your usage file. For the wallet example, install `motion` and `lucide-react`.

```tsx
import WalletCardStack from "./WalletCardStack"

export default function Demo() {
  return (
    <div className="grid min-h-64 place-items-center bg-neutral-100">
      <WalletCardStack accent="#ff5921" stiffness={230} damping={23} />
    </div>
  )
}
```

The gallery uses React 19, Tailwind CSS 4 preflight, Inter, and a centered 320 × 240 design area scaled to fit the available space. Use equivalent button resets and border-box sizing if your project uses different global CSS. Treat these as editable UI examples. Sample data, local state and demonstration actions such as payments and form submission need your own business logic. The music player takes an audio URL or the bundled original [Stillwater](public/stillwater.mp3) sample. No reference video is embedded.

## Project layout

| Location | Purpose |
| --- | --- |
| `src/app` | Next.js App Router, shared layout, styles, routes and error states |
| `src/shell.tsx`, `src/gallery.tsx` | Search, navigation, collection views, local persistence |
| `src/preview.tsx`, `src/detail.tsx` | Responsive live stage, customization, usage and downloads |
| `src/registry/<id>.tsx` | One independent component and its metadata per file |
| `src/names.json`, `src/references.json` | Stable zero-based IDs, names and related shot slugs |
| `src/trajectory.ts`, `src/cues.ts` | Continuous gestures and timed actions, included in each download that uses them |
| `scripts/catalog.ts` | Generates lazy imports, metadata, TSX downloads and Shiki markup |
| `tests` | Browser checks including real pointer and keyboard input |

## Add another example

Append a unique display name to `src/names.json`. Create the corresponding numbered file in `src/registry` and export a named default component with a client directive. Export an `info` object containing category, hint, description and a six-digit hex accent. Include a spring tuple, easing curve or threshold only if those settings are wired into the component. Use the existing categories or update the filter list.

Support `accent`, `speed`, `demo` and `active`. Clean up event listeners, timers and animation frames. Respect reduced motion. The catalog inlines the named imports from `../cues` and `../trajectory`. Keep other dependencies external so downloads work on their own. For a reference, record its shot slug by ID in `src/references.json` and note visible differences in the review notes. Run `npm run catalog` and check the preview, source, mobile interaction, cancellation and keyboard behavior.

## Verify

```sh
npm run typecheck
npm run lint
npm run build
npm start
```

In another terminal, install Chromium if your system has no /usr/bin/chromium, then point the browser tests at the running server.

```sh
npx playwright install chromium
BASE_URL=http://localhost:3000 npm test
BASE_URL=http://localhost:3000 npm run profile
BASE_URL=http://localhost:3000 npm run profile -- --settled
BASE_URL=http://localhost:3000 node scripts/demo-response.mjs
```

The standalone type check covers generated exports separately from the Next.js project. The profile script records frame callback timing for five representative examples. The demo response script checks for delayed updates inside each live example after Play. See the [component inventory](PROGRESS.md), [reference notes](docs/inspiration.md) and [test scope](docs/quality-reports/README.md).

## Deploy on Vercel

Import the repository as a Next.js project with the repository root as the working directory. Keep development dependencies available during the build. Use `npm run build` to generate source exports before Next.js compiles. No environment variables are required.
