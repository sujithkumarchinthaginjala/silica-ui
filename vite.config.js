import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const pages = ['index.html', 'demos/button.html', 'demos/dropdown.html', 'demos/input.html', 'demos/tabs.html'];
pages.push('demos/ui-stepper-demo.html', 'demos/ui-snackbar-demo.html', 'demos/ui-toast-demo.html', 'demos/ui-card-demo.html', 'demos/ui-carousel-demo.html', 'demos/ui-modal-demo.html', 'demos/ui-accordion-demo.html');
pages.push(...['button', 'dropdown', 'input', 'tabs'].map(key => `demos/ui-${key}-docs.html`));

export default defineConfig({
  build: {
    rollupOptions: {
      input: pages.map(page => fileURLToPath(new URL(page, import.meta.url)))
    }
  }
});
