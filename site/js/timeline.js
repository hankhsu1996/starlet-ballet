const {min,max}=Math;
const clamp=v=>max(0,min(1,v));

// Growth follows the height of each branch.
function timeline(seconds) {
  const t = seconds;
  const ground = fade(t, 7.05, 10.2);
  const trunk = clamp((t-.65)/3.85);
  const branches = clamp((t-1.25)/5.2);

  // Follow the gold thread to the crown.
  const ornaments = fade(t, 5.8, 7.9);
  const garland = clamp((t-6.7)/3.1);
  const lights = clamp((t-7.0)/3.1);

  // A last glint above the needles.
  const star = fade(t, 9.9, 11.2);
  const names = fade(t, 10.16, grown);
  return [ground, trunk, branches,
    ornaments, garland, lights, star, names];
}

function fade(t, from, to) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}

const grown = 15.6;
const fadeStart = grown + 30;
const treeFade = fadeStart + .8;
const fadeEnd = fadeStart + 3;
const replayAt = fadeEnd + 2;

function dissolve(age) {
  return clamp((age - treeFade) / (fadeEnd - treeFade));
}

function advance(age, dt, holding) {
  if (holding) return min(grown, age + dt);
  return age + dt >= replayAt ? 0 : age + dt;
}

export {clamp,fade,timeline,grown,fadeStart,advance,dissolve};
