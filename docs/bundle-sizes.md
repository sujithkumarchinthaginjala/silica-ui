# Consumer bundle measurements

Production Vite build, minified JavaScript, gzip. Includes GSAP and shared tokens; Framework runtimes are excluded. These are measurements, not size guarantees.

| Import | JavaScript | Gzip |
| --- | ---: | ---: |
| Button registration | 116.3 KiB | 38.6 KiB |
| Whole library registration | 782.9 KiB | 182.9 KiB |
| Vue button (Vue external) | 117.0 KiB | 38.9 KiB |
| Angular input (Angular external) | 166.7 KiB | 50.6 KiB |
| React button (React external) | 118.5 KiB | 39.5 KiB |

Framework wrappers register only their component family. Unused wrapper factories can be removed by production tree shaking. Explicit whole-library APIs (registerAll, the Vue plugin, or the full Angular directives list) still intentionally include the full requested set.
