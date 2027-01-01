# Consumer bundle measurements

Production Vite build, minified JavaScript, gzip. Zero runtime dependencies; includes shared tokens. Framework runtimes are excluded. These are measurements, not size guarantees.

| Import | JavaScript | Gzip |
| --- | ---: | ---: |
| Badge registration | 30.1 KiB | 6.6 KiB |
| Icon registration | 38.9 KiB | 9.4 KiB |
| Button registration | 39.0 KiB | 8.6 KiB |
| Whole library registration | 772.6 KiB | 162.7 KiB |
| Vue button (Vue external) | 39.6 KiB | 8.9 KiB |
| Angular input (Angular external) | 91.9 KiB | 21.2 KiB |
| React button (React external) | 41.2 KiB | 9.5 KiB |

Framework wrappers register only their component family. Unused wrapper factories can be removed by production tree shaking. Explicit whole-library APIs (registerAll, the Vue plugin, or the full Angular directives list) still intentionally include the full requested set.
