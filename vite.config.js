import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

const libraryEntries = {
index: resolve(__dirname, 'src/index.js'),
  register: resolve(__dirname, 'src/register.js'),
    'spatial-glass': resolve(__dirname, 'src/utils/spatial-glass.js'),
      accordion: resolve(__dirname, 'src/patterns/ui-accordion.js'),
        button: resolve(__dirname, 'src/primitives/ui-button.js'),
          card: resolve(__dirname, 'src/primitives/ui-card.js'),
            carousel: resolve(__dirname, 'src/patterns/ui-carousel.js'),
              checkbox: resolve(__dirname, 'src/primitives/ui-checkbox.js'),
                dropdown: resolve(__dirname, 'src/patterns/ui-dropdown.js'),
                  input: resolve(__dirname, 'src/primitives/ui-input.js'),
                    modal: resolve(__dirname, 'src/patterns/ui-modal.js'),
                      radio: resolve(__dirname, 'src/primitives/ui-radio.js'),
                        snackbar: resolve(__dirname, 'src/primitives/ui-snackbar.js'),
                          stepper: resolve(__dirname, 'src/patterns/ui-stepper.js'),
                            tabs: resolve(__dirname, 'src/patterns/ui-tabs.js'),
                              toast: resolve(__dirname, 'src/primitives/ui-toast.js'),
                                toggle: resolve(__dirname, 'src/primitives/ui-toggle.js'),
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
                formats: ['es', 'cjs'],
              },
              rollupOptions: {
                external: [
                  'gsap',
                  'react',
                  'react-dom',
                  'vue',
                  '@angular/core',
                  '@angular/forms',
                  /^gsap\//,
                  /^react\//,
                  /^@angular\//,
                ],
                output: [
                  {
                    format: 'es',
                    entryFileNames: '[name].js',
                    chunkFileNames: 'chunks/[name]-[hash].js',
                  },
          {
                    format: 'cjs',
                    entryFileNames: '[name].cjs',
                    chunkFileNames: 'chunks/[name]-[hash].cjs',
                    exports: 'named',
                  },
        ],
},
    },
  };
});
