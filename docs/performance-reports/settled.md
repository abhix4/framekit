# Frame scheduling after network idle

Headless Chromium 156.0.8078.79 at 1280 × 900, Linux, AMD EPYC 7763 64-Core Processor. Each row samples four seconds of requestAnimationFrame callbacks on one production detail page after starting the demo and waiting 400 ms. Other cloud workloads can affect these results. These numbers describe browser callback cadence. They do not verify physical display refresh, GPU presentation or phone performance.

Playback began after at least 500 ms of network inactivity. Compare the [page load sample](chromium.md).

| Component | Intervals | Median (ms) | p95 (ms) | Over 25 ms | Mean Hz |
|---|---:|---:|---:|---:|---:|
| wallet-card-stack | 184 | 16.7 | 33.2 | 10 | 45.8 |
| animated-activity-rings | 201 | 16.7 | 33.3 | 14 | 50.0 |
| interactive-globe | 201 | 16.7 | 33.4 | 30 | 49.8 |
| liquid-tab-bar | 232 | 16.7 | 16.7 | 1 | 58.0 |
| interactive-scrubbable-chart | 223 | 16.7 | 16.8 | 6 | 55.5 |

Run `BASE_URL=http://localhost:3000 node scripts/profile.mjs --settled` against a production server to repeat.
