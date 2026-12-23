# Consumer bundle measurements

Production Vite build, minified JavaScript, gzip. Zero runtime dependencies; includes shared tokens. Framework runtimes are excluded. These are measurements, not size guarantees.

| Import | JavaScript | Gzip |
| --- | ---: | ---: |
| Badge registration | 30.3 KiB | 6.7 KiB |
| Icon registration | 39.1 KiB | 9.4 KiB |
| Button registration | 49.7 KiB | 12.3 KiB |
| Whole library registration | 837.4 KiB | 181.9 KiB |
| Vue button (Vue external) | 50.4 KiB | 12.6 KiB |
| Angular input (Angular external) | 100.3 KiB | 24.0 KiB |
| React button (React external) | 51.9 KiB | 13.2 KiB |

Framework wrappers register only their component family. Unused wrapper factories can be removed by production tree shaking. Explicit whole-library APIs (registerAll, the Vue plugin, or the full Angular directives list) still intentionally include the full requested set.
