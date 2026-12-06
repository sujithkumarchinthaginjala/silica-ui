const routes = new Map([
  ['accordion', 'Accordion'],
  ['button', 'Button'],
  ['card', 'Card'],
  ['carousel', 'Carousel'],
  ['checkbox', 'Checkbox'],
  ['dropdown', 'Dropdown'],
  ['input', 'Input'],
  ['modal', 'Modal'],
  ['radio', 'Radio'],
  ['tabs', 'Tabs'],
  ['stepper', 'Stepper'],
  ['snackbar', 'Snackbar'],
  ['toast', 'Toast'],
  ['toggle', 'Toggle']
]);

const frame = document.querySelector('#demo');
const theme = document.querySelector('#theme');
const speed = document.querySelector('#speed');
const standalone = document.querySelector('#standalone');
let current;

function applySettings() {
  document.documentElement.dataset.theme = theme.value;
  const root = frame.contentDocument?.documentElement;
  if (root) {
    root.dataset.theme = theme.value;
    root.style.setProperty('--ui-motion-speed', speed.value);
  }
  const settings = new URLSearchParams({ theme: theme.value, speed: speed.value });
  const mode = ['stepper', 'snackbar', 'toast', 'card', 'carousel', 'modal', 'accordion', 'checkbox', 'radio', 'toggle'].includes(current) ? 'demo' : 'docs';
  standalone.href = `./demos/ui-${current}-${mode}.html?${settings}`;
}

function showDemo() {
  const requested = location.hash.slice(1);
  const next = routes.has(requested) ? requested : 'button';
  if (current !== next) {
    current = next;
    frame.title = `${routes.get(current)} demo`;
    for (const link of document.querySelectorAll('.sidebar nav a')) {
      if (link.hash === `#${current}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    applySettings();
    frame.contentWindow.location.replace(standalone.href);
  }
}

frame.addEventListener('load', applySettings);
theme.addEventListener('change', applySettings);
speed.addEventListener('change', applySettings);
window.addEventListener('hashchange', showDemo);
showDemo();
