import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

const libraryEntries = {
  dialog: resolve(__dirname, 'src/patterns/ui-modal.js'),
  switch: resolve(__dirname, 'src/primitives/ui-toggle.js'),
  select: resolve(__dirname, 'src/patterns/ui-dropdown.js'),
  index: resolve(__dirname, 'src/index.js'),
  register: resolve(__dirname, 'src/register.js'),
  'spatial-glass': resolve(__dirname, 'src/utils/spatial-glass.js'),
  icons: resolve(__dirname, 'src/utils/icons.js'),
  accordion: resolve(__dirname, 'src/patterns/ui-accordion.js'),
  'activity-grid': resolve(__dirname, 'src/primitives/ui-activity-grid.js'),
  alert: resolve(__dirname, 'src/primitives/ui-alert.js'),
  avatar: resolve(__dirname, 'src/primitives/ui-avatar.js'),
  badge: resolve(__dirname, 'src/primitives/ui-badge.js'),
  'bar-chart': resolve(__dirname, 'src/primitives/ui-bar-chart.js'),
  breadcrumb: resolve(__dirname, 'src/patterns/ui-breadcrumb.js'),
  button: resolve(__dirname, 'src/primitives/ui-button.js'),
  card: resolve(__dirname, 'src/primitives/ui-card.js'),
  carousel: resolve(__dirname, 'src/patterns/ui-carousel.js'),
  chat: resolve(__dirname, 'src/patterns/ui-chat.js'),
  checkbox: resolve(__dirname, 'src/primitives/ui-checkbox.js'),
  'code-block': resolve(__dirname, 'src/patterns/ui-code-block.js'),
  collapsible: resolve(__dirname, 'src/patterns/ui-collapsible.js'),
  combobox: resolve(__dirname, 'src/patterns/ui-combobox.js'),
  command: resolve(__dirname, 'src/patterns/ui-command.js'),
  conversation: resolve(__dirname, 'src/patterns/ui-conversation.js'),
  'copy-button': resolve(__dirname, 'src/primitives/ui-copy-button.js'),
  divider: resolve(__dirname, 'src/primitives/ui-divider.js'),
  drawer: resolve(__dirname, 'src/patterns/ui-drawer.js'),
  dropdown: resolve(__dirname, 'src/patterns/ui-dropdown.js'),
  empty: resolve(__dirname, 'src/primitives/ui-empty.js'),
  'file-picker': resolve(__dirname, 'src/primitives/ui-file-picker.js'),
  footer: resolve(__dirname, 'src/patterns/ui-footer.js'),
  header: resolve(__dirname, 'src/patterns/ui-header.js'),
  icon: resolve(__dirname, 'src/primitives/ui-icon.js'),
  input: resolve(__dirname, 'src/primitives/ui-input.js'),
  'input-group': resolve(__dirname, 'src/primitives/ui-input-group.js'),
  kbd: resolve(__dirname, 'src/primitives/ui-kbd.js'),
  'line-chart': resolve(__dirname, 'src/patterns/ui-line-chart.js'),
  loader: resolve(__dirname, 'src/primitives/ui-loader.js'),
  menu: resolve(__dirname, 'src/patterns/ui-menu.js'),
  message: resolve(__dirname, 'src/patterns/ui-message.js'),
  modal: resolve(__dirname, 'src/patterns/ui-modal.js'),
  'navigation-menu': resolve(__dirname, 'src/patterns/ui-navigation-menu.js'),
  'number-field': resolve(__dirname, 'src/primitives/ui-number-field.js'),
  otp: resolve(__dirname, 'src/primitives/ui-otp.js'),
  pagination: resolve(__dirname, 'src/patterns/ui-pagination.js'),
  popover: resolve(__dirname, 'src/patterns/ui-popover.js'),
  progress: resolve(__dirname, 'src/primitives/ui-progress.js'),
  'prompt-input': resolve(__dirname, 'src/patterns/ui-prompt-input.js'),
  radio: resolve(__dirname, 'src/primitives/ui-radio.js'),
  reasoning: resolve(__dirname, 'src/patterns/ui-reasoning.js'),
  resizable: resolve(__dirname, 'src/patterns/ui-resizable.js'),
  'ring-chart': resolve(__dirname, 'src/primitives/ui-ring-chart.js'),
  skeleton: resolve(__dirname, 'src/primitives/ui-skeleton.js'),
  slider: resolve(__dirname, 'src/primitives/ui-slider.js'),
  snackbar: resolve(__dirname, 'src/primitives/ui-snackbar.js'),
  stepper: resolve(__dirname, 'src/patterns/ui-stepper.js'),
  table: resolve(__dirname, 'src/patterns/ui-table.js'),
  tabs: resolve(__dirname, 'src/patterns/ui-tabs.js'),
  'tag-input': resolve(__dirname, 'src/primitives/ui-tag-input.js'),
  textarea: resolve(__dirname, 'src/primitives/ui-textarea.js'),
  'theme-switch': resolve(__dirname, 'src/primitives/ui-theme-switch.js'),
  timeline: resolve(__dirname, 'src/patterns/ui-timeline.js'),
  toast: resolve(__dirname, 'src/primitives/ui-toast.js'),
  toggle: resolve(__dirname, 'src/primitives/ui-toggle.js'),
  'tool-call': resolve(__dirname, 'src/patterns/ui-tool-call.js'),
  tooltip: resolve(__dirname, 'src/primitives/ui-tooltip.js'),
  'adapters/react': resolve(__dirname, 'src/adapters/react.js'),
  'adapters/vue': resolve(__dirname, 'src/adapters/vue.js'),
  'adapters/angular': resolve(__dirname, 'src/adapters/angular.js'),
};

for (const file of readdirSync(resolve(__dirname, 'src/register')).filter(file => file.endsWith('.js'))) {
  libraryEntries[`register/${file.slice(0, -3)}`] = resolve(__dirname, 'src/register', file);
}

  export default defineConfig(({ command }) => {
    if (command !== 'build') {
      return {};
    }

          return {
            build: {
              outDir: 'dist',
              emptyOutDir: true,
              sourcemap: false,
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
