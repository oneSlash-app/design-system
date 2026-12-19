// Turns a spring (stiffness and damping, mass 1) into a CSS linear() easing and the time it takes.
// internal/spring.ts runs the same numbers in the browser; scripts/motion-core.test.js checks that they agree.
const STEPS = 32;
const REST = 0.001;

// How far from its stop a spring let go at distance 1 is, after t seconds. Only for damping < 2 × √stiffness.
function distance({ stiffness, damping }, t) {
  const decay = damping / 2;
  const swing = Math.sqrt(stiffness - decay * decay);
  return Math.exp(-decay * t) * (Math.cos(swing * t) + (decay / swing) * Math.sin(swing * t));
}

function sampleSpring(spring) {
  const decay = spring.damping / 2;
  const swing = Math.sqrt(spring.stiffness - decay * decay);
  // The time after which the swing stays within REST of the stop
  const seconds = Math.log(Math.hypot(1, decay / swing) / REST) / decay;
  const points = Array.from({ length: STEPS + 1 }, (_, i) =>
    i === STEPS ? 1 : Number((1 - distance(spring, (seconds * i) / STEPS)).toFixed(4)),
  );
  return { duration: `${Math.round(seconds * 1000)}ms`, easing: `linear(${points.join(', ')})` };
}

module.exports = { sampleSpring };
