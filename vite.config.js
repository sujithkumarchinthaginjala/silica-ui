import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

const libraryEntries = {
      index: resolve(__dirname, 'src/index.js'),
      'spatial-glass': resolve(__dirname, 'src/components/spatial-glass.js'),
      accordion: resolve(__dirname, 'src/components/ui-accordion.js'),
      button: resolve(__dirname, 'src/components/ui-button.js'),
      card: resolve(__dirname, 'src/components/ui-card.js'),
      carousel: resolve(__dirname, 'src/components/ui-carousel.js'),
      checkbox: resolve(__dirname, 'src/components/ui-checkbox.js'),
      dropdown: resolve(__dirname, 'src/components/ui-dropdown.js'),
      input: resolve(__dirname, 'src/components/ui-input.js'),
      modal: resolve(__dirname, 'src/components/ui-modal.js'),
      radio: resolve(__dirname, 'src/components/ui-radio.js'),
      snackbar: resolve(__dirname, 'src/components/ui-snackbar.js'),
      stepper: resolve(__dirname, 'src/components/ui-stepper.js'),
      tabs: resolve(__dirname, 'src/components/ui-tabs.js'),
      toast: resolve(__dirname, 'src/components/ui-toast.js'),
      toggle: resolve(__dirname, 'src/components/ui-toggle.js'),
      'adapters/react': resolve(__dirname, 'src/adapters/react.js'),
      'adapters/vue': resolve(__dirname, 'src/adapters/vue.js'),
      'adapters/angular': resolve(__dirname, 'src/adapters/angular.js'),
    };

    export default defineConfig(({ command }) => {
      if (command !== 'build') {
        return {};
      }

      return {
        build: {
          outDir: 'dist',
          emptyOutDir: true,
          sourcemap: true,
          lib: {
            entry: libraryEntries,
            formats: ['es'],
          },
          rollupOptions: {
            external: [
              'three',
              'gsap',
              'react',
              'react-dom',
              'vue',
              '@angular/core',
              '@angular/forms',
              /^three\//,
              /^gsap\//,
              /^react\//,
              /^@angular\//,
            ],
            output: {
              entryFileNames: '[name].js',
              chunkFileNames: 'chunks/[name]-[hash].js',
            },
          },
        },
      };
    });
