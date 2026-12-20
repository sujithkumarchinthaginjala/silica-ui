# Consumer bundle measurements

Production Vite build, minified JavaScript, gzip. Zero runtime dependencies; includes shared tokens. Framework runtimes are excluded. These are measurements, not size guarantees.

| Import | JavaScript | Gzip |
| --- | ---: | ---: |
| Badge registration | 30.4 KiB | 6.6 KiB |
| Icon registration | 39.1 KiB | 9.3 KiB |
| Button registration | 49.8 KiB | 12.2 KiB |
| Whole library registration | 836.8 KiB | 181.5 KiB |
| Vue button (Vue external) | 50.4 KiB | 12.5 KiB |
| Angular input (Angular external) | 100.4 KiB | 23.9 KiB |
| React button (React external) | 52.0 KiB | 13.1 KiB |

Framework wrappers register only their component family. Unused wrapper factories can be removed by production tree shaking. Explicit whole-library APIs (registerAll, the Vue plugin, or the full Angular directives list) still intentionally include the full requested set.
