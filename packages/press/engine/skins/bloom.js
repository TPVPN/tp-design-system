// Synced from tp-web/components/press/skins/bloom.js by packages/press/sync.mjs. Do not edit here.
// Spring (mid March to early April): rape-flower terraces, a few peach trees, and one very large swallow kite held
// from a small boat by a red thread. Motion: things drift, sideways, on a light wind.
import { river } from '../river.js';
import { ease } from '../shots.js';

const mix = (a, b, t) => a + (b - a) * t;
const fly = (e, z0, z1, k, y0, y1, ahead, ly) => {
  const z = mix(z0, z1, k),
    l = z - ahead;
  return {
    pos: [river(z) + e.mouse.x * 1.1, mix(y0, y1, k) - e.mouse.y * 0.35, z],
    look: [river(l) + e.mouse.x * 2.2, ly, l],
  };
};
const land = (e, o) => ({ scene: 'land', fov: e.tall ? 58 : 42, near: 0, ...o });
/**
 * Where the kite hangs and the boat lies in each picture: x from the middle of the river, height, z, size, lean (how
 * flat it lies on the wind) and the boat as [x from the middle of the river, z, size].
 */
const LAY = {
  tall: { x: -5.6, y: 4.25, z: 2, size: 0.335, lean: 0.95, boat: [-4, 0.5, 0.55] },
  side: { x: 6.6, y: 12.1, z: -9, size: 0.56, lean: 0.4, boat: [-3, -40, 1] },
  cover: { x: 3.1, y: 9.7, z: -1, size: 0.46, lean: 0.55, boat: [-3, -30, 1] },
  story: { x: -4, y: 6.7, z: -4, size: 0.345, lean: 0.95, boat: [-3.9, 0.9, 0.46] },
  page: { x: -3, y: 5.9, z: -4, size: 0.37, lean: 0.95, boat: [-5, -20, 0.9] },
  square: { x: 1.1, y: 13, z: -4, size: 0.465, lean: 0.5, boat: [-4.3, -17.5, 1] },
  thumb: { x: -5.6, y: 3.1, z: 6, size: 0.36, lean: 0.95, boat: [-6, -12, 0.8] },
  band: { x: 3.5, y: 10, z: -4, size: 0.88, lean: 0.95, boat: [-4.5, -18, 0.9] },
  strip: { x: -2.4, y: 9.5, z: -4, size: 0.41, lean: 0.6, boat: [-3, -30, 1] },
};
const NIGHT = {
  tall: { x: 5, y: 6.5, z: -30, size: 0.232, lean: 0.95, boat: [0, -44, 0.7] },
  wide: { x: 6.9, y: 7.8, z: -27, size: 0.172, lean: 0.95, boat: [-4.8, -52, 0.8] },
};
const BY = {
  story: 'story',
  'film-tall': 'story',
  xhs: 'page',
  print: 'page',
  'wechat-card': 'page',
  square: 'square',
  'wechat-thumb': 'thumb',
  'wechat-cover': 'cover',
  'wechat-follow': 'strip',
  'wechat-divider': 'band',
};
/** Read by the kite each frame: [day, night]. */
const mooring = [LAY.tall, LAY.tall];
/** The kite keeps its distance as the page flies on; the boat stays, so the thread runs out. */
const hang = ({ pos }, k, from, up) => [
  river(k.z) + k.x + pos[0] - river(from),
  k.y + up,
  k.z + pos[2] - from,
];
/** In a film the kite climbs to its place first. */
const climb = (e, t) => (e.format?.startsWith('film') ? (1 - ease((t - 0.8) / 4)) * -3.4 : 0);

// The six inks of the kite sit on whole steps of the object ramp.
const WHITE = 0.0004,
  YELLOW = 0.4004,
  RED = 0.6004,
  INDIGO = 0.8004,
  NAVY = 0.9999;
const KITE = ['#ffffff', '#ff9dbb', '#ffd21f', '#ee2f1c', '#2746c4', '#141a58'];

const skin = {
  id: 'bloom',
  plates: {
    dawn: {
      sky: ['#35b4ee', '#7ed4f8', '#d3f3f6', '#fffbdc', '#ffe98c'],
      moon: ['#fff6f8', '#ffd3e0', '#ff9dbb', '#f2648f', '#c23a6c', '#6a2c4a'], // peach blossom, down to the bark
      land: ['#fffbd6', '#ffe01f', '#c6e63c', '#58c45e', '#1c9c68', '#0f6d5e'],
      sea: ['#ffffff', '#cdf4ee', '#7fd9e4', '#35abe0', '#1c7fd0'],
      obj: KITE,
      type: '#0b4a34',
    },
    night: {
      sky: ['#10244f', '#1c4577', '#3a8796', '#a9cf9c', '#ffe08c'],
      moon: ['#fff3bf', '#ffd0dc', '#f28fb4', '#99508c', '#2b1f4d'],
      land: ['#ffe27a', '#8fb862', '#33806a', '#1c505f', '#133252', '#0b1c3a'],
      sea: ['#fff0b0', '#93d2b2', '#30869a', '#1b4a76', '#10244f'],
      obj: KITE,
      type: '#fff3bf',
    },
    globe: {
      sky: ['#0b7a4b', '#12915a', '#46b974'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#1c9c68', '#9ed63c', '#ffe01f', '#fff3a0', '#ffffff'],
      sea: ['#0a5c86', '#1284b8', '#46b8e0'],
      obj: ['#ee2f1c', '#ee2f1c'],
      type: '#ffffff',
    },
    route: {
      sky: ['#d62c66', '#ea4a7e', '#ff86a9', '#ffd3de'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#d62c66', '#ffd3de'],
      sea: ['#d62c66', '#ffd3de'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    ink: {
      sky: ['#10195a', '#2b3fb8', '#8f7be8', '#ffc4dc'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#10195a', '#8f7be8'],
      sea: ['#10195a', '#8f7be8'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    china: {
      sky: ['#c81e4a', '#e43a5a', '#ff7a78', '#ffbd8f', '#ffecb4'],
      moon: ['#ffffff', '#fff0c8', '#ffc9d6'],
      land: ['#fff6c8', '#ffe01f', '#a6d23c', '#2f9a58', '#0f5a4a'],
      sea: ['#ffeabc', '#ffa88c', '#e0486a', '#a31c50', '#6a1040'],
      obj: ['#fff3c4', '#ffd21f', '#d2203a', '#5a0a38'],
      type: '#ffffff',
    },
    ai: {
      sky: ['#4a3ad0', '#6d5af0', '#a79bff', '#dfd9ff', '#fff6d0'],
      moon: ['#ffffff', '#fff0f5', '#ffb9d0'],
      land: ['#fffce0', '#dcf08a', '#6cc872', '#2a8a7c', '#1c3f80'],
      sea: ['#fff6e0', '#c9c0ff', '#7a68f0', '#3f2fb8', '#241a80'],
      obj: ['#ffffff', '#ffd21f', '#ff7aa6', '#4a22b0'],
      type: '#ffffff',
    },
    game: {
      sky: ['#087a4a', '#1a9c5a', '#6fcf6a', '#d3f08a', '#fffbd0'],
      moon: ['#ffffff', '#fff3a0', '#ffb9d0'],
      land: ['#fffbd0', '#ffe01f', '#8fd648', '#178a62', '#0a4f55'],
      sea: ['#fffbd0', '#b4ec9a', '#3fbd7c', '#0f7f62', '#08544f'],
      obj: ['#ffd21f', '#ff5a7e', '#7a1a4a'],
      type: '#ffffff',
    },
    biz: {
      sky: ['#1260d4', '#2a86f0', '#86c8ff', '#dcf3ff', '#fff3b8'],
      moon: ['#ffffff', '#fff3c0', '#ffc0d2'],
      land: ['#fffbd6', '#ffe01f', '#b4de3c', '#2fa866', '#0f6a6a'],
      sea: ['#ffffff', '#b8ecf4', '#54b8f0', '#1f78dc', '#1450b0'],
      obj: ['#ffd9e2', '#ff7a68', '#ee2f1c', '#7a1238'],
      type: '#ffffff',
    },
  },
  /** Tinted sections of the page: ground, title ink. */
  flat: { stele: ['#dcf7b4', '#0b5a3c'], bridge: ['#ffd0de'] },
  shots: {
    dawn: (p, t, e) => {
      const k = (mooring[0] = LAY[BY[e.format] ?? (e.tall ? 'tall' : 'side')]),
        cam = fly(e, 21, -13, ease(p * 0.5) * 2 * p * 0.6 + t * 0.0009, 7.4, 3.6, 48, 8.6);
      return land(e, {
        plate: 'dawn',
        ...cam,
        moon: [e.tall ? 0.1 : 0.2, 9, 0.08],
        near: 16,
        thing: 'kite',
        at: hang(cam, k, 21, climb(e, t)),
        size: k.size,
        also: 'grove',
      });
    },
    night: (p, t, e) => {
      const k = (mooring[1] = e.tall ? NIGHT.tall : NIGHT.wide),
        cam = fly(e, -16, -30, p, 9, 5.6, 48, 9.6);
      return land(e, {
        plate: 'night',
        mood: 1,
        ...cam,
        moon: e.tall ? [-0.66, 9.89, 0.085] : [-0.66, 9.8, 0.12],
        near: 8,
        thing: 'kite',
        at: hang(cam, k, -16, (cam.pos[1] - 9) * 0.75),
        size: k.size,
        also: 'grove',
      });
    },
  },
  formats: {
    story: { title: { size: 0.325, y: 0.358, lines: 2 }, bird: [0.15, 0.6] },
    'film-tall': { title: { size: 0.325, y: 0.358, lines: 2 } },
    xhs: { title: { size: 0.265, y: 0.33, lines: 2 }, bird: [0.14, 0.61] },
    print: { title: { size: 0.265, y: 0.318, lines: 2 }, bird: [0.14, 0.61] },
    'wechat-card': { title: { size: 0.265, y: 0.33, lines: 2 }, bird: [0.14, 0.61] },
    square: { title: { size: 0.185, y: 0.36, lines: 2, align: 'left', x: 0.05 }, bird: [0.2, 0.64] },
    'wechat-cover': { bird: [0.47, 0.34] },
    'wechat-divider': { bird: [0.24, 0.42] },
    'wechat-thumb': { title: { size: 0.28, y: 0.315, lines: 2 } },
  },
  /** The swallow keeps clear of the title: it comes to rest over the trees on a phone, in from the right on a wide screen. */
  film: (t, _T, e) => ({
    bird: e.tall
      ? [mix(-0.12, 0.15, ease((t - 1.8) / 3.6)), 0.6 - 0.01 * Math.sin(t * 1.3), t * 9, 1]
      : [mix(1.1, 0.475, ease((t - 1.2) / 5.4)), 0.685 - 0.05 * ease((t - 3) / 4), t * 9, -1],
  }),
  // Day: clear, with flat bright clouds. Night: a thin moon (its height is carried in moon.y - 9) and a few stars.
  sky: `vec2 heaven(vec2 q,float y,float v){
    if(uMood<.5){float n=fbm(vec2(q.x*1.5-uT*.02,q.y*5.+3.));float c=smoothstep(.60,.64,n)*smoothstep(1.05,.75,y)*smoothstep(.12,.3,y);
      v=1.-pow(clamp(y,0.,1.),.62)*.98;return vec2(mix(v,min(v,.5)*.0+.56,c),0.);}
    vec2 m=q-vec2(moon.x*uAsp,moon.y-9.);float R=moon.z;
    if(length(m)<R&&length(m-vec2(.42,.26)*R)>R*.86)return vec2(0.,1.);
    vec2 g=q*9.,c=floor(g),f=fract(g)-.5;float h=hash(c+5.);
    if(h>.9&&y>.4&&length(f-(vec2(hash(c+1.),hash(c+2.))-.5)*.7)<.055)return vec2(.0,1.);
    return vec2(1.-pow(clamp(y,0.,1.),.5)*1.02,0.);}`,
  // Terraces follow the contours: rape in flower, young wheat, a green bank between two steps. Far ranges go to air.
  ground: `vec2 earth(vec3 w,vec3 N,float v,float d){
    float sh=1.-clamp(dot(N,sun),0.,1.),far=d+9.*(noise(w.xz*.08)-.5);
    if(uMood<.5&&far>78.)return vec2(.24+.34*sh-.2*smoothstep(4.,0.,w.y)-.10*smoothstep(90.,150.,d),3.);
    float h=w.y*.92+.7*noise(w.xz*.3),b=floor(h),f=h-b;
    float k=noise(w.xz*.13+b*2.7),c=k<.56?.2:k<.70?.36:.52;
    c+=.05*(noise(w.xz*vec2(5.,5.))-.5);
    c=mix(c,.66,step(f,.2)*smoothstep(74.,46.,d));
    float top=smoothstep(6.2,7.6,w.y+2.2*(noise(w.xz*.5)-.5));
    c=mix(c,.42+.12*noise(w.xz*2.),top);c+=.24*smoothstep(.25,.95,sh);
    c=mix(c,.42,smoothstep(.45,.1,w.y));
    c-=.16*smoothstep(50.,86.,d);
    if(uMood>.5){vec2 g=w.xz*1.1,e=floor(g),r=fract(g)-.5;float q=hash(e+7.);
      if(q>.9&&d>32.&&w.y<4.&&w.y>.35&&dot(r,r)<.10)return vec2(.4004,4.);
      return vec2(clamp(.42+c*.55-.2*smoothstep(1.6,0.,w.y)-.12*smoothstep(50.,110.,d),.2,.999),0.);}
    return vec2(min(c,.68),0.);}`,
  // Petals: three depths, few, all on the same wind.
  air: `float petals(vec2 q,float s,float sp,float r,float k,float many){
      q+=uDrift;q.x-=uT*sp;q.y+=uT*sp*.2+.035*sin(q.x*2.6+uT*.6+k*2.);
      vec2 g=q*s,c=floor(g),f=fract(g)-.5;float h=hash(c+k*17.);if(h>uGain*many)return 0.;
      vec2 o=(vec2(hash(c+k+3.1),hash(c+k+9.7))-.5)*.55,e=f-o;float a=h*90.+uT*(.5+h)+sin(uT*.9+h*50.)*.6;
      e=mat2(cos(a),sin(a),-sin(a),cos(a))*e;e.y*=1.7+.7*sin(uT*1.3+h*70.);return step(length(e),max(r*s,uPx*s*.75));}
    vec3 air(vec2 q){if(petals(q,2.3,.10,.026,1.,.26)>.5)return vec3(.4,1.,1.);if(petals(q,4.4,.07,.014,2.,.2)>.5)return vec3(.2,1.,0.);
      if(petals(q,8.,.045,.006,3.,.16)>.5)return vec3(.4,1.,0.);return vec3(0.,-1.,0.);}`,
  things: { kite, grove },
  move: { kite: drift },
};
export default skin;

/** Where the kite itself carries a lamp at night. */
const TIPS = [
  [13.6, 0.2, 0.8],
  [-13.6, 0.2, 0.8],
  [9, -14.8, 0.6],
  [-9, -14.8, 0.6],
];

/** The swallow kite, its thread and the boat that holds it. Kite units: 28 across, centre of the chest at 0,0. */
function kite({ THREE, g, paint, mat }) {
  const inks = {};
  const ink = (v) =>
    (inks[v] ??= paint({
      lit: v,
      glow: true,
      side: THREE.DoubleSide,
      // edges a little darker than the face, so it reads as a made thing
      glsl: v > 0.7 && v < 0.9 ? 'v+=.13*smoothstep(.62,.2,l);' : '',
    }));
  const flat = (parent, v, z, depth, draw) => {
    const s = new THREE.Shape();
    draw(s);
    const m = new THREE.Mesh(
      new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 }),
      ink(v),
    );
    m.position.z = z;
    parent.add(m);
    return m;
  };
  const disc = (parent, v, z, x, y, r, sx = 1) =>
    flat(parent, v, z, 0.12, (s) => s.absellipse(x, y, r * sx, r, 0, Math.PI * 2));
  const poly = (pts) => (s) => pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  /** The same outline, `by` further in. */
  const inset = (draw, by) => {
    const s = new THREE.Shape();
    draw(s);
    const P = s.getPoints(14).filter((p, i, a) => !i || p.distanceTo(a[i - 1]) > 0.02);
    if (P[0].distanceTo(P[P.length - 1]) < 0.02) P.pop();
    const turn = THREE.ShapeUtils.area(P) > 0 ? 1 : -1,
      n = P.length;
    const nor = (a, b) => new THREE.Vector2(-(b.y - a.y), b.x - a.x).normalize().multiplyScalar(turn);
    return poly(
      P.map((p, i) => {
        const a = nor(P[(i + n - 1) % n], p),
          b = nor(p, P[(i + 1) % n]),
          m = a.clone().add(b).normalize();
        return p
          .clone()
          .addScaledVector(m, by / Math.max(0.5, m.dot(a)))
          .toArray();
      }),
    );
  };

  const body = new THREE.Group();
  g.add(body);
  const pair = (y, build) =>
    [1, -1].map((k) => {
      const hinge = new THREE.Group(),
        w = new THREE.Group();
      w.scale.x = k;
      hinge.position.y = y;
      hinge.add(w);
      body.add(hinge);
      build(w);
      return { hinge, k };
    });
  const wings = pair(0, (w) => {
    const wing = (s) => {
      s.moveTo(0, 4.6);
      s.bezierCurveTo(3.5, 5.6, 8, 6.2, 11, 5.1);
      s.bezierCurveTo(12.9, 4.3, 13.9, 2.6, 14.1, 0.9);
      s.quadraticCurveTo(13.9, 0.1, 13.1, 0.5);
      s.bezierCurveTo(11.4, 1.3, 9, 1, 7, 0.4);
      s.bezierCurveTo(5, -0.2, 3, -1.2, 1.2, -2.3);
      s.lineTo(0, -2.3);
    };
    flat(w, NAVY, -0.35, 0.7, wing);
    flat(w, RED, 0.35, 0.12, inset(wing, 0.42));
    // a white line round the indigo field; the red stays as a hem along the trailing edge
    const field = (s) => {
      s.moveTo(0, 4);
      s.bezierCurveTo(3.5, 5, 7.8, 5.5, 10.5, 4.5);
      s.bezierCurveTo(11.9, 3.9, 12.8, 3, 13.1, 1.9);
      s.bezierCurveTo(11, 2.6, 8.8, 2.3, 6.6, 1.6);
      s.bezierCurveTo(4.6, 1, 2.8, 0, 1.2, -0.9);
      s.lineTo(0, -0.9);
    };
    flat(w, WHITE, 0.47, 0.1, field);
    flat(w, INDIGO, 0.57, 0.1, inset(field, 0.45));
    for (const [x, y, r] of [
      [10.55, 3.38, 0.9],
      [7.7, 3.55, 1.2],
      [4.7, 2.75, 1.12],
    ]) {
      disc(w, WHITE, 0.67, x, y, r);
      disc(w, RED, 0.79, x, y, r * 0.7);
      disc(w, YELLOW, 0.91, x, y, r * 0.32);
    }
  });
  // the forked tail
  const tails = pair(-3, (w) => {
    const C = (P, u) => {
      const v = 1 - u;
      return [0, 1].map(
        (i) => v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i],
      );
    };
    const out = [
        [1.1, 1],
        [1.4, -2.6],
        [4.4, -7],
        [10, -10.6],
      ],
      inn = [
        [0, -1.2],
        [0.5, -4.2],
        [3.2, -8.6],
        [7.9, -12.4],
      ];
    const leg = (s) => {
      s.moveTo(-0.2, 1);
      s.lineTo(...out[0]);
      s.bezierCurveTo(...out[1], ...out[2], ...out[3]);
      s.lineTo(...inn[3]);
      s.bezierCurveTo(...inn[2], ...inn[1], ...inn[0]);
      s.lineTo(-0.2, -1.4);
    };
    flat(w, NAVY, -0.35, 0.6, leg);
    flat(w, INDIGO, 0.25, 0.1, inset(leg, 0.42));
    const band = (v, a, b) => {
      const pt = (P, Q, u, k) => {
        const m = C(P, u),
          n = C(Q, u);
        return m.map((c, i) => mix(c, n[i], k));
      };
      flat(
        w,
        v,
        0.36,
        0.1,
        poly([pt(out, inn, a, 0.17), pt(inn, out, a, 0.17), pt(inn, out, b, 0.17), pt(out, inn, b, 0.17)]),
      );
    };
    band(YELLOW, 0.46, 0.52);
    band(WHITE, 0.66, 0.75);
    band(RED, 0.75, 0.95);
  });
  const chest = (s) => {
    s.moveTo(0, 5.8);
    s.bezierCurveTo(2.5, 5.8, 3, 3.2, 2.7, 1.2);
    s.bezierCurveTo(2.4, -0.8, 1.7, -2.6, 1.05, -4.2);
    s.lineTo(-1.05, -4.2);
    s.bezierCurveTo(-1.7, -2.6, -2.4, -0.8, -2.7, 1.2);
    s.bezierCurveTo(-3, 3.2, -2.5, 5.8, 0, 5.8);
  };
  flat(body, NAVY, 0.3, 0.7, chest);
  flat(body, WHITE, 1, 0.12, inset(chest, 0.5));
  for (let i = 0; i < 5; i++) {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 5;
    disc(body, RED, 1.12, Math.cos(a) * 1, 1.5 + Math.sin(a) * 1, 0.8);
  }
  disc(body, YELLOW, 1.26, 0, 1.5, 0.66);
  flat(
    body,
    INDIGO,
    1.12,
    0.1,
    poly([
      [-1.8, -0.8],
      [1.8, -0.8],
      [1.52, -1.6],
      [-1.52, -1.6],
    ]),
  );
  flat(
    body,
    RED,
    1.12,
    0.1,
    poly([
      [-1.3, -2.15],
      [1.3, -2.15],
      [1, -2.95],
      [-1, -2.95],
    ]),
  );
  // head: small, a short beak that points up the wind, big eyes set wide under red brows
  const head = new THREE.Group();
  head.position.set(0, 6.5, 0.5);
  body.add(head);
  flat(head, NAVY, 0, 0.9, (s) => {
    s.moveTo(-1.5, -1.9);
    s.bezierCurveTo(-3, -1, -3, 1.1, -1.7, 1.9);
    s.bezierCurveTo(-0.9, 2.4, -0.4, 2.7, 0, 3.7);
    s.bezierCurveTo(0.4, 2.7, 0.9, 2.4, 1.7, 1.9);
    s.bezierCurveTo(3, 1.1, 3, -1, 1.5, -1.9);
  });
  for (const k of [1, -1]) {
    const eye = (v, z, x, y, rx, ry, tilt) =>
      flat(head, v, z, 0.12, (s) => s.absellipse(k * x, y, rx, ry, 0, Math.PI * 2, false, k * tilt));
    eye(WHITE, 0.9, 1.32, 0.4, 0.92, 1.2, -0.35);
    eye(NAVY, 1.02, 1.2, 0.36, 0.6, 0.78, -0.35);
    flat(
      head,
      RED,
      0.9,
      0.12,
      poly([
        [k * 0.45, 1.35],
        [k * 1.2, 2.05],
        [k * 2.1, 1.75],
        [k * 2.45, 1.2],
        [k * 1.5, 1.72],
      ]),
    );
  }

  // Everything below stands in the world, not on the kite.
  const world = new THREE.Group();
  world.matrixAutoUpdate = false;
  g.add(world);
  const px = { value: 0.005 },
    asp = { value: 1 },
    A = { value: new THREE.Vector3() },
    B = { value: new THREE.Vector3() },
    bow = { value: new THREE.Vector3() };
  const line = new THREE.PlaneGeometry(1, 1, 1, 60);
  world.add(
    new THREE.Mesh(
      line,
      mat(
        `uniform vec3 A,B,bow;uniform float px,asp;varying float d;
        vec4 at(float u){return viewMatrix*vec4(mix(A,B,u)+bow*4.*u*(1.-u),1.);}
        void main(){float u=position.y+.5;vec4 m=at(u),a=projectionMatrix*at(max(0.,u-.01)),b=projectionMatrix*at(min(1.,u+.01));
          d=-m.z;vec2 s=normalize((b.xy/b.w-a.xy/a.w)*vec2(asp,1.));vec4 c=projectionMatrix*m;
          c.xy+=vec2(-s.y/asp,s.x)*position.x*px*c.w;gl_Position=c;}`,
        `varying float d;void main(){gl_FragColor=ink(4,uMood>.5?.4004:.6004,0.);}`,
        { px, asp, A, B, bow },
        { side: THREE.DoubleSide },
      ),
    ),
  );
  const boat = new THREE.Group();
  world.add(boat);
  const hull = new THREE.Shape();
  hull.moveTo(-3.9, 1.5);
  hull.quadraticCurveTo(-2.8, -0.35, 0, -0.35);
  hull.quadraticCurveTo(2.8, -0.35, 3.9, 1.5);
  hull.quadraticCurveTo(2.4, 0.75, 0, 0.7);
  hull.quadraticCurveTo(-2.4, 0.75, -3.9, 1.5);
  const add = (geo, v, x, y, z) => {
    const m = new THREE.Mesh(geo, ink(v));
    m.position.set(x, y, z);
    boat.add(m);
    return m;
  };
  add(
    new THREE.ExtrudeGeometry(hull, { depth: 1.7, bevelEnabled: false, curveSegments: 12 }),
    NAVY,
    0,
    0,
    -0.85,
  );
  add(new THREE.BoxGeometry(5.4, 0.24, 1.84), YELLOW, 0, 0.78, 0);
  const roof = (r, w) =>
    new THREE.CylinderGeometry(r, r, w, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
  add(roof(1.12, 2.6), INDIGO, -0.7, 0.8, 0);
  for (const x of [-1.95, -0.7, 0.55]) add(roof(1.2, 0.26), WHITE, x, 0.8, 0);
  add(new THREE.CylinderGeometry(0.2, 0.52, 1.35, 10), RED, 2, 1.5, 0);
  add(new THREE.ConeGeometry(0.72, 0.5, 12), YELLOW, 2, 2.4, 0);
  // Night: small lamps threaded on the line and hung from the tips, as kites used to carry them.
  const lamp = (v) =>
    new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 10, 8),
      paint({ lit: v, glow: true, instanced: true }),
      6 + TIPS.length,
    );
  const lamps = lamp(YELLOW),
    caps = lamp(RED);
  world.add(caps, lamps);
  g.userData = {
    body,
    head,
    wings,
    tails,
    world,
    boat,
    lamps,
    caps,
    px,
    asp,
    A,
    B,
    bow,
    m: new THREE.Matrix4(),
    p: new THREE.Vector3(),
  };
}

function drift(g, t, press) {
  const u = g.userData,
    s = Math.sin(t * 0.5),
    c = Math.sin(t * 0.5 - 0.9),
    dusk = press.mood.value > 0.5,
    k = mooring[dusk ? 1 : 0];
  u.body.position.set(1.1 * s + 0.4 * Math.sin(t * 0.23), 0.7 * Math.sin(t * 0.37 + 1), 0);
  u.head.rotation.x = Math.max(0, k.lean - 0.4) * 0.85;
  u.body.rotation.set(-k.lean + 0.06 * c, 0.1 * c, 0.13 + 0.08 * c);
  for (const w of u.wings) w.hinge.rotation.y = w.k * (0.12 + 0.07 * Math.sin(t * 1.1 + w.k * 0.5));
  for (const w of u.tails) w.hinge.rotation.z = 0.05 * Math.sin(t * 0.9 - 0.8 + w.k * 0.3);
  g.updateMatrix();
  g.updateMatrixWorld(true);
  u.world.matrix.copy(g.matrixWorld).invert();
  u.world.matrixWorldNeedsUpdate = true;
  const z = k.boat[1],
    x = river(z) + k.boat[0];
  u.boat.position.set(x + 0.35 * Math.sin(t * 0.3), 0.06 * Math.sin(t * 0.9), z);
  u.boat.scale.setScalar(k.boat[2]);
  u.boat.rotation.set(0, 0.25, 0.03 * Math.sin(t * 0.8));
  u.A.value.set(u.boat.position.x + 2.1 * k.boat[2], 1.7 * k.boat[2], z);
  u.B.value.set(0, 0.6, 1.3).applyMatrix4(u.body.matrixWorld);
  u.bow.value
    .set(-1.6 - 0.4 * s, (-0.13 + 0.03 * c) * (u.B.value.y - u.A.value.y), 0)
    .multiplyScalar(k.boat[2] ** 3);
  u.px.value = 2.6 / press.A.height;
  u.asp.value = press.asp.value;
  u.lamps.visible = u.caps.visible = dusk;
  if (dusk)
    for (let i = 0; i < u.lamps.count; i++) {
      // evenly spaced as seen, although the boat lies much further off than the kite
      const eye = press.cam.position,
        far = 0.14 + 0.125 * i,
        near = (1 - far) * u.B.value.distanceTo(eye),
        a = (far * u.A.value.distanceTo(eye)) / (far * u.A.value.distanceTo(eye) + near),
        tip = TIPS[i - 6];
      if (tip) u.p.set(...tip).applyMatrix4(u.body.matrixWorld);
      else
        u.p
          .copy(u.A.value)
          .lerp(u.B.value, a)
          .addScaledVector(u.bow.value, 4 * a * (1 - a));
      // the same size on the picture all along the line, breathing a little
      const r =
        u.p.distanceTo(eye) *
        (press.asp.value < 1.1 ? 0.0115 : 0.0095) *
        (1 + 0.12 * Math.sin(t * 1.7 + i * 2.1));
      u.caps.setMatrixAt(i, u.m.makeScale(r, r, r).setPosition(u.p));
      u.lamps.setMatrixAt(
        i,
        u.m.makeScale(r * 0.66, r * 0.66, r * 0.66).setPosition(u.p.x, u.p.y, u.p.z + r * 0.6),
      );
    }
  u.lamps.instanceMatrix.needsUpdate = u.caps.instanceMatrix.needsUpdate = true;
}

/** Peach trees in small groups on the lower terraces. */
function grove({ THREE, g, rnd, river, height, paint }) {
  const trees = [];
  for (let i = 0; i < 60; i++) {
    const z0 = -14 - 7.5 * Math.floor(i / 4) - 3 * rnd(i >> 2, 1, 31),
      side = (i >> 2) % 2 ? 1 : -1,
      z = z0 - 5 * rnd(i, 2, 31),
      x = river(z) + side * (7.5 + 4 * rnd(i >> 2, 3, 31) + 5 * rnd(i, 4, 31)),
      y = height(x, z);
    if (y > 0.1 && y < 4.5 && rnd(i, 7, 31) < 0.8)
      trees.push([x, y - 0.2, z, 0.75 + 0.55 * rnd(i, 5, 31), rnd(i, 6, 31) * 6]);
  }
  const M4 = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    up = new THREE.Vector3(0, 1, 0);
  const put = (geo, m) => {
    const o = new THREE.InstancedMesh(geo, m, trees.length);
    trees.forEach(([x, y, z, s, a], i) =>
      o.setMatrixAt(
        i,
        M4.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(up, a), new THREE.Vector3(s, s, s)),
      ),
    );
    g.add(o);
  };
  const bark = paint({ ramp: 1, lit: 0.9, dark: 0.999, instanced: true }),
    flower = paint({
      ramp: 1,
      lit: 0.1,
      dark: 0.66,
      instanced: true,
      glsl: 'v+=.16*(noise(o.xy*4.+o.z*3.+id)-.5);',
    });
  const limb = (x, y, z, len, r, rz, rx) =>
    put(
      new THREE.CylinderGeometry(r * 0.6, r, len, 6)
        .translate(0, len / 2, 0)
        .rotateZ(rz)
        .rotateX(rx)
        .translate(x, y, z),
      bark,
    );
  limb(0, 0, 0, 1.9, 0.24, 0.16, 0);
  limb(-0.3, 1.7, 0, 1.7, 0.17, 0.75, 0.2);
  limb(-0.3, 1.7, 0, 1.8, 0.17, -0.6, -0.2);
  for (const [x, y, z, r] of [
    [-1.5, 3.1, 0.2, 1.05],
    [0.9, 3.3, -0.2, 1.2],
    [-0.35, 4.1, 0.1, 1.15],
    [1.9, 2.7, 0.4, 0.7],
    [-0.4, 2.9, 0.8, 0.8],
  ])
    put(new THREE.IcosahedronGeometry(r, 2).scale(1.12, 0.82, 1).translate(x, y, z), flower);
}
