const {min,max}=Math;
const clamp=v=>max(0,min(1,v));

// Growth follows the height of each branch.
function timeline(seconds) {
  const t = seconds;
  const ground = fade(t, 0.4, 1.8);
  const trunk = fade(t, 1.0, 5.0);
  const branches = fade(t, 1.5, 6.6);

  // Follow the gold thread to the crown.
  const ornaments = fade(t, 5.8, 7.9);
  const garland = fade(t, 7.0, 9.8);
  const lights = fade(t, 7.4, 10.2);

  // A last glint above the needles.
  const star = fade(t, 9.9, 11.2);
  const names = fade(t, 8.3, 10.2);
  return [ground, trunk, branches,
    ornaments, garland, lights, star, names];
}

function fade(t, from, to) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}

export {clamp, fade, timeline};

export const grown = 13;
const fadeStart = grown + 30;
const fadeEnd = fadeStart + 3;
const replayAt = fadeEnd + 2;

export function dissolve(age) {
  return clamp((age - fadeStart) / (fadeEnd - fadeStart));
}

export function advance(age, dt, holding) {
  if (holding) return min(grown, age + dt);
  return age + dt >= replayAt ? 0 : age + dt;
}
