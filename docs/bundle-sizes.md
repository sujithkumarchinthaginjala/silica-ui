# Consumer bundle measurements

Production Vite build, minified JavaScript, gzip. Zero runtime dependencies; includes shared tokens. Framework runtimes are excluded. These are measurements, not size guarantees.

| Import | JavaScript | Gzip |
| --- | ---: | ---: |
| Badge registration | 30.3 KiB | 6.7 KiB |
| Icon registration | 39.1 KiB | 9.4 KiB |
| Button registration | 39.2 KiB | 8.6 KiB |
| Whole library registration | 769.5 KiB | 161.9 KiB |
| Vue button (Vue external) | 39.8 KiB | 9.0 KiB |
| Angular input (Angular external) | 92.0 KiB | 21.2 KiB |
| React button (React external) | 41.4 KiB | 9.6 KiB |

Framework wrappers register only their component family. Unused wrapper factories can be removed by production tree shaking. Explicit whole-library APIs (registerAll, the Vue plugin, or the full Angular directives list) still intentionally include the full requested set.
