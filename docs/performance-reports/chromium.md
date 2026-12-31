# Frame scheduling sample

Headless Chromium 156.0.8078.79 at 1280 × 900, Linux, AMD EPYC 7763 64-Core Processor. Each row samples four seconds of requestAnimationFrame callbacks on one production detail page after starting the demo and waiting 400 ms. Other cloud workloads can affect these results. These numbers describe browser callback cadence. They do not verify physical display refresh, GPU presentation or phone performance.

| Component | Intervals | Median (ms) | p95 (ms) | Over 25 ms | Mean Hz |
|---|---:|---:|---:|---:|---:|
| wallet-card-stack | 198 | 16.7 | 33.3 | 11 | 49.3 |
| animated-activity-rings | 235 | 16.7 | 16.7 | 3 | 58.5 |
| interactive-globe | 211 | 16.7 | 33.3 | 12 | 52.8 |
| liquid-tab-bar | 219 | 16.7 | 16.8 | 5 | 54.8 |
| interactive-scrubbable-chart | 233 | 16.7 | 16.8 | 4 | 58.0 |

Run `BASE_URL=http://localhost:3000 node scripts/profile.mjs` against a production server to repeat.
