# Frame scheduling after page load

Headless Chromium 156.0.8078.79 at 1280 × 900, Linux, AMD EPYC 7763 64-Core Processor. Each row samples four seconds of requestAnimationFrame callbacks on one production detail page after starting the demo and waiting 400 ms. Other cloud workloads can affect these results. These numbers describe browser callback cadence. They do not verify physical display refresh, GPU presentation or phone performance.

Playback began as soon as the example was ready after page load. Compare the [network idle sample](settled.md).

| Component | Intervals | Median (ms) | p95 (ms) | Over 25 ms | Mean Hz |
|---|---:|---:|---:|---:|---:|
| wallet-card-stack | 160 | 16.7 | 16.8 | 5 | 40.0 |
| animated-activity-rings | 170 | 16.7 | 83.4 | 18 | 42.5 |
| interactive-globe | 187 | 16.7 | 16.8 | 9 | 46.8 |
| liquid-tab-bar | 226 | 16.7 | 16.8 | 4 | 56.5 |
| interactive-scrubbable-chart | 237 | 16.7 | 16.8 | 1 | 59.3 |

Run `BASE_URL=http://localhost:3000 node scripts/profile.mjs` against a production server to repeat.
