const { HEADER } = require('./emit-theme');
const { sampleSpring } = require('./spring');

// The nearest plain easing, for a browser without linear()
const OVERSHOOTS = ['press', 'switch', 'settle'];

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
  const springs = [];
  for (const [name, spring] of Object.entries(tokens.motion.spring)) {
    const { duration, easing } = sampleSpring(spring);
    lines.push(`  --os-spring-${name}: var(--os-ease-${OVERSHOOTS.includes(name) ? 'spring' : 'emphasized'});`);
    lines.push(`  --os-spring-${name}-duration: ${duration};`);
    springs.push(`    --os-spring-${name}: ${easing};`);
  }
  const linear = `@supports (transition-timing-function: linear(0, 1)) {\n  :root {\n${springs.join('\n')}\n  }\n}\n\n`;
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
  return `${HEADER}\n:root {\n${lines.join('\n')}\n}\n\n${linear}${keyframes}`;
}

module.exports = { emitTokensCss };
