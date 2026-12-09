function irisColor(hex) {
  const channels = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16));
  return {
    hex,
    rgb: channels.join(', '),
    glsl: `vec3(${channels.map(channel => (channel / 255).toFixed(6)).join(', ')})`
  };
}

export const irisLight = irisColor('#FFFFFF');
export const irisDark = irisColor('#FFFFFF');
