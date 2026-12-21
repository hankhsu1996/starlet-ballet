const tau=2*Math.PI, {sin,cos,pow,min,max,abs}=Math;
let seed=345,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(R()*a.length)],j=()=>R()+R()+R()-1.5;
const glyphs=".,:;-=+*x%#&@W/\\|oO<>^~";
const tree=[];
function dot(x,y,z,col,ch,s=1,v=1,gl=0,flow=0){tree.push({x,y,z,col,k:glyphs.indexOf(ch),s,v,gl,flow,p:tau*R()})}
function pt(r,y,t,...args){dot(r*cos(t),y,r*sin(t),...args)}
function drift(seed, phase, time) {
  const speed = .009 + .033 * seed;
  return (phase + time * speed) % 1;
}

function trunk() {
  for (let i = 0; i < 490; i++) {
    const y = .035 + .965 * R();
    const radius = .021 * R() * y;
    const bark = pick('|#:;');
    pt(radius, y, R()*tau, 8, bark,
       .95, y > .84 ? .64 : .23, 0, 7);
  }
}

function fir() {
  for (let n = 1; n <= 16; n++) {
    const h = n / 16;
    const count = 6 + Math.floor(11*h);
    const start = R() * tau;
    for (let b = 0; b < count; b++) {
      const angle = start + tau*b/count;
      branch(h, angle + j()*.12);
    }
  }
}

function branch(h, t) {
  const L = (.034 + .33*h) * (.95 + j()*.14);
  const base = .018 + h*.79 + j()*.021;
  const bend = .46 + h*.54;
  const bud=.055+.64*(1-h)+.033*sin(t*3+h*4);
  for (let i = 0; i < 22 + 64*h; i++) {
    const u = pow(R(), .72);
    const r = L * u;
    const w = (1-u)*.037 + .006;
    const side = j() * w;
    const y = base + .115*bend*u*u + w*j()*.85;
    const x = r*cos(t) - side*sin(t);
    const z = r*sin(t) + side*cos(t);
    const cap = side < .009 && i%13 === 0;
    const col = cap ? 3 : pick([0,0,1,1,2]);
    const glyph = pick(cap ? '*+#.' : 'x%#&W/\\+:;');
    dot(x, y-(cap?.018:0), z, col, glyph,
        .73 + R()*.42, .38 + R()*.58);
    tree[tree.length-1].bud=bud+.16*u+.018*sin(i*21);
  }
  ornament(L, base, t, bend);
}

function ornament(L, y, t, bend) {
  const lamp = pick([5, 6, 7]);
  pt(L, y + .11*bend, t, lamp,
     pick('*+'), 1.22, 1.08, 3.45, 1);
  if (R() < .41) {
    pt(L*.87, y+.076, t, 4, '@',
       1.66, 1.46, 2.14, 2);
  }
}

function garland() {
  for (let i = 0; i < 345; i++) {
    const u = i / 345;
    const r = .035 + .325*u;
    const y = .08 + .82*u;
    pt(r, y, 31*u, 6, pick('.:+'),
       1, .89, 1.52, 3);
  }
}

function crown() {
  for (let ray = 0; ray < 8; ray++) {
    const t = ray * tau / 8;
    for (let i = 1; i <= 9; i++) {
      const r = i * (ray%2 ? .0046 : .008);
      dot(r*cos(t), r*sin(t), 0, 6,
          i>4 ? '.' : '+', 1.22-i*.07,
          1-i/11, 0, 6);
    }
  }
  dot(0, 0, 0, 7, '*', 2.15, 1, 3.4, 6);
}

function rotate(x, z, angle) {
  const c = cos(angle), s = sin(angle);
  return [x*c - z*s, x*s + z*c];
}

fir();garland();trunk();
for(let i=0;i<1060;i++){let r=.85*R()**.72;pt(r,1.012+r*.04*j(),R()*tau,pick([1,2,6,12]),pick('.,.-'),.86,.62*(1-r/.87)*R(),0,4)}
for(let i=0;i<545;i++)dot(R(),R(),R(),pick([3,7,12]),pick('....+'),.58+R()*.8,.19+R()*.72,0,5)
crown();

export {tree,glyphs,drift,trunk,fir,branch,ornament,garland,crown,rotate};
