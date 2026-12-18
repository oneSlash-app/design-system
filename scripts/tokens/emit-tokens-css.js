const { HEADER } = require('./emit-theme');

function emitTokensCss(tokens) {
  const groups = [
    ['radius', tokens.radius],
    ['shadow', tokens.shadow],
    ['z', tokens.zIndex],
    ['duration', tokens.motion.duration],
    ['ease', tokens.motion.easing],
    ['spacing', tokens.spacing],
    ['measure', tokens.measure],
    ['container', tokens.container],
    ['stage', tokens.stage],
  ];
  const lines = [];
  for (const [prefix, values] of groups) {
    for (const [key, value] of Object.entries(values)) lines.push(`  --os-${prefix}-${key}: ${value};`);
  }
  const keyframes = `@keyframes os-glow-drift {
  from { transform: translate(-4%, 0) scale(1); }
  to { transform: translate(4%, -3%) scale(1.08); }
}

@keyframes os-rings-turn {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes os-line-rise {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

@keyframes os-strip-move {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-1 * var(--os-strip-set, 50%))); }
}

@keyframes os-fade-under-header {
  from { filter: none; }
  to { filter: blur(8px) opacity(0); }
}
`;
  return `${HEADER}\n:root {\n${lines.join('\n')}\n}\n\n${keyframes}`;
}

module.exports = { emitTokensCss };
