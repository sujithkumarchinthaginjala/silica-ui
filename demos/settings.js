const params = new URLSearchParams(location.search);
document.documentElement.dataset.theme = params.get('theme') === 'dark' ? 'dark' : 'light';
const speed = params.get('speed');
if (['0.4', '0.8', '1.2'].includes(speed)) {
  document.documentElement.style.setProperty('--ui-motion-speed', speed);
}
