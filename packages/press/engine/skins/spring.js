// Synced from tp-web/components/press/skins/spring.js by packages/press/sync.mjs. Do not edit here.
// Lunar New Year, year of the ram: a golden ram stands in the river, clouds well up round its feet, lanterns on
// both banks, blue-green mountains with gold at their foot. Motion: clouds surge, slowly.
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
const LINE = 0.999; // the outline ink on the obj ramp

/** The strip each layout leaves free for the ram: top of the horns, water line, middle (parts of the picture). */
const WINDOW = {
  tall: [0.54, 0.8, 0.515], // home page, phone: between the slogan and the white bar
  home: [0.15, 0.84, 0.74], // home page, wide: right of the slogan
  story: [0.578, 0.83, 0.505],
  xhs: [0.58, 0.86, 0.505],
  'wechat-card': [0.58, 0.86, 0.505],
  print: [0.575, 0.86, 0.505],
  square: [0.57, 0.86, 0.5],
  wide: [0.17, 0.77, 0.725],
  'wechat-cover': [0.08, 0.94, 0.745],
  'wechat-thumb': [0.615, 1.04, 0.5],
  'wechat-follow': [0.2, 1, 0.7],
  'wechat-divider': [0.05, 1.4, 0.5],
};
const windowOf = (e) =>
  WINDOW[
    { 'film-tall': 'story', 'film-wide': 'wide', wide: e.tall ? 'tall' : 'wide' }[e.format] ?? e.format
  ] ?? WINDOW[e.tall ? 'tall' : 'home'];
const TALL = 17.2, // height of the ram, metres
  SINK = 2.6; // how deep it stands in the clouds
/** Camera pitch, size and place that put the ram into its strip. */
const stage = (e, z) => {
  const [head, foot, mid] = windowOf(e),
    // never wider than its half of a wide picture, or than a narrow phone
    top = Math.max(head, foot - ((e.tall ? 0.86 : 0.57) * (e.vw / e.vh)) / 1.41),
    v = 2 * Math.tan(((e.tall ? 58 : 42) * Math.PI) / 360),
    far = 21 - z,
    size = ((foot - top) * v * far) / (TALL - SINK),
    ly = 7.4 + 48 * ((foot - 0.5) * v - 7.4 / far),
    x = river(21) + ((river(-27) - river(21)) * far) / 48 + (mid - 0.5) * v * (e.vw / e.vh) * far;
  return { top, foot, mid, size, ly, x };
};

const SKIN = {
  id: 'spring',
  plates: {
    dawn: {
      sky: ['#a80d20', '#cf1a1e', '#e93424', '#ff7456', '#ffb7a6', '#fff0e6'],
      moon: ['#ffe58c', '#ffc42e', '#f79a1e'],
      land: ['#ffd98f', '#8fd8b4', '#1b9e8b', '#0c6a83', '#103a78'],
      sea: ['#ffe2a0', '#8fdccb', '#1c9aa1', '#0d6787', '#0c3b69'],
      obj: ['#fff7dc', '#ffd84a', '#f5a01c', '#c2182c', '#4a0826'],
      type: '#fff5dd',
    },
    night: {
      sky: ['#160a42', '#34126e', '#7a2090', '#d9487c', '#ffa07c', '#ffe3b8'],
      moon: ['#ffe58c', '#ffc42e', '#ff6a4a'],
      land: ['#3f8f9f', '#1f6489', '#173f78', '#141f58', '#0d0f38'],
      sea: ['#ffd46a', '#f0705e', '#6a2a92', '#2a1468', '#160a42'],
      obj: ['#fff3c4', '#ffd23f', '#f58a1c', '#d01f30', '#3d0828'],
      type: '#fff5dd',
    },
    globe: {
      sky: ['#0a6a78', '#0f8590', '#35b3ac'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#a81428', '#e93424', '#ff9a4a', '#ffd84a', '#fff7dc'],
      sea: ['#0a3a66', '#0d5a86', '#1c8aa6'],
      obj: ['#ffe06a', '#ffe06a'],
      type: '#ffffff',
    },
    route: {
      sky: ['#d6246a', '#ef4a86', '#ff8fb0', '#ffdbe0'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#d6246a', '#ffdbe0'],
      sea: ['#d6246a', '#ffdbe0'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    ink: {
      sky: ['#04222c', '#0a5f6e', '#2fbfa8', '#ffe58c'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#04222c', '#2fbfa8'],
      sea: ['#04222c', '#2fbfa8'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    china: {
      sky: ['#c8171f', '#e93424', '#ff6a3c', '#ffb04a', '#ffe39a'],
      moon: ['#fff7dc', '#ffe08a'],
      land: ['#ffe0b0', '#ff9a7a', '#d6246a', '#7d1244', '#33093a'],
      sea: ['#fff2b4', '#ffd052', '#f58a1c', '#c2182c', '#7d1244'],
      obj: ['#ffe9a8', '#ffc42e', '#c2182c', '#4a0826'],
      type: '#ffffff',
    },
    ai: {
      sky: ['#0f3a9c', '#2560d8', '#6f9cf5', '#c9d8ff', '#ffe6ea'],
      moon: ['#fff7dc', '#ffd84a'],
      land: ['#ffe6ea', '#ffb0c0', '#e0567f', '#8a1a5a', '#3a0d44'],
      sea: ['#ffe6ea', '#a9c2ff', '#3f74e4', '#163fa0', '#0d2670'],
      obj: ['#fff7dc', '#ffd84a', '#e93424', '#6a0d34'],
      type: '#ffffff',
    },
    game: {
      sky: ['#c22a08', '#ee5a14', '#ff9426', '#ffd052', '#fff2b4'],
      moon: ['#ffffff', '#fff2b4'],
      land: ['#fff2b4', '#ffb64a', '#d63a28', '#7d1244', '#33093a'],
      sea: ['#fff2b4', '#7fd8c0', '#159096', '#0b5a78', '#0c3560'],
      obj: ['#fff7dc', '#2fc0a8', '#0b6a80', '#0f2f66'],
      type: '#ffffff',
    },
    biz: {
      sky: ['#065a58', '#0b8078', '#3fb8a0', '#bdebcb', '#fff3cf'],
      moon: ['#ffe58c', '#ffc42e'],
      land: ['#fff3cf', '#9fdcc0', '#1f9a94', '#0c5a7c', '#0e2f66'],
      sea: ['#fff3cf', '#8fdccb', '#1c9aa1', '#0b6078', '#083f58'],
      obj: ['#ffe9a8', '#ff7a4a', '#c2182c', '#4a0826'],
      type: '#ffffff',
    },
  },
  flat: { stele: ['#ffd84a', '#a80d20'], bridge: ['#ffc9d4'] },
  shots: {
    dawn: (p, t, e) => {
      const z = e.side ? -12 : -26,
        m = stage(e, z),
        wide = m.foot - m.top > 0.5;
      return land(e, {
        plate: 'dawn',
        // on wide screens the ram stands nearer, so the camera stops sooner
        ...fly(
          e,
          21,
          e.side ? 6 : -13,
          ease(p * 0.5) * 2 * p * 0.6 + t * 0.0009,
          7.4,
          3.6,
          48,
          mix(m.ly, 9, ease(p * 1.2)),
        ),
        moon: wide
          ? [m.mid * 2 - 1 + 0.06, 1 - 2 * mix(m.top, m.foot, 0.36), 0.62]
          : [m.mid * 2 - 1 + (e.tall ? 0.44 : 0.2), 1 - 2 * mix(m.top, m.foot, 0.42), (m.foot - m.top) * 0.8],
        near: e.side ? 0 : 30 - p * 10,
        thing: 'ram',
        at: [m.x, -SINK * m.size, z],
        size: m.size,
        turn: 0.3,
        tilt: 0,
        also: 'feast',
      });
    },
    // The same picture with the ram still coming up out of the clouds; only the films use it.
    rise: (p, t, e) => {
      const v = SKIN.shots.dawn(p, t, e);
      v.at[1] -= 13 * v.size * (1 - ease((t - 1.5) / 2.4));
      return v;
    },
    night: (p, t, e) =>
      land(e, {
        plate: 'night',
        mood: 1,
        ...fly(e, -16, -30, p, 9, 5.6, 48, 9.6),
        moon: [9, 9, 0.1],
        near: 34,
        also: 'eve',
      }),
  },
  // Day: long flat clouds, tone on tone. Night: two or three slow fireworks.
  sky: `
    float bar(vec2 q,vec2 c,float w,float h){q-=c;q.x-=clamp(q.x,-w,w);return length(q)-h;}
    float burst(vec2 q,vec2 c,float R,float k){vec2 m=q-c;m.y+=.10*k*k*R;float r=length(m)/R,a=atan(m.y,m.x)/6.2832;
      float e=1.-pow(1.-k,3.),n=18.,s=abs(fract(a*n)-.5)*r*2.;
      float ray=step(abs(fract(a*n)-.5),.17)*step(.16,r)*step(r,e)*step(e*smoothstep(.3,1.,k)*1.02,r);
      vec2 g=vec2(fract(a*n+.5)-.5,(r-e)*3.2);float tip=step(length(g*vec2(r*2.2,1.)),.30)*step(k,.86);return max(ray*.8,tip);}
    vec2 heaven(vec2 q,float y,float v){
      if(uMood<.5){float c=1.;
        for(int i=0;i<5;i++){float f=float(i),s=mod(f,2.)*2.-1.;float x=mod(f*1.37+uT*.018*(1.+.3*f)*s,uAsp*2.+3.)-uAsp-1.5,yy=.93-f*.235;
          c=min(c,min(bar(q,vec2(x,yy),.42,.030),min(bar(q,vec2(x+.22*s,yy-.062),.34,.030),bar(q,vec2(x-.1*s,yy+.062),.2,.030))));}
        v=.60*clamp(v,0.,1.);if(c<0.)v+=c>-.010?.16:.07;return vec2(v,0.);}
      v*=.62;
      for(int i=0;i<3;i++){float f=float(i),k=fract(uT*.10+f*.37+.16),n=floor(uT*.10+f*.37+.16);
        vec2 c=vec2((hash(vec2(f,n+2.))-.5+(f-1.)*.9)*uAsp*.62,.66+.2*hash(vec2(n,f+5.)));float R=.15+.10*hash(vec2(f+n,3.));
        if(uAsp<1.){c.y=.9+.06*sin(n*2.+f);R*=.62;}if(k<.28){if(k>.05&&length((q-c+vec2(0.,(.28-k)*1.6))*vec2(1.,.45))<.007)return vec2(.1,1.);}else if(burst(q,c,R,k)>.5)return vec2(fract(f*.5)*.9+.25*k,1.);}
      return vec2(v,0.);}`,
  // The sun of the day: a gold plate with one engraved ring.
  moon: `float face(vec2 m,float cr){float r=length(m);if(r>.80&&r<.86)return .95;return clamp(.10+.55*smoothstep(.9,-.9,m.y)+.1*(cr-.5),0.,.99);}`,
  // Blue-green mountains: gold at the foot, a gold line along the ribs; at night the windows of the hamlets are things.
  ground: `vec2 earth(vec3 w,vec3 N,float v,float d){return vec2(v,0.);}`,
  // Gold leaf, sparse, three depths, turning as it falls.
  air: `float leaf(vec2 q,float s,float sp,float r,float k){q+=vec2(uDrift.x+sin(uT*.3+q.y*2.+k)*.07,uDrift.y+uT*sp);
      vec2 g=q*s,c=floor(g),f=fract(g)-.5;float h=hash(c+k*17.);if(h>uGain*.26)return 0.;
      vec2 o=(vec2(hash(c+k+3.1),hash(c+k+9.7))-.5)*.6;f-=o;float a=h*60.+uT*.5,t=abs(cos(uT*1.1+h*90.))*.8+.2;f=mat2(cos(a),sin(a),-sin(a),cos(a))*f;
      float m=max(r*s,uPx*s*.8);return step(abs(f.x),m)*step(abs(f.y),max(m*t*.7,uPx*s*.5));}
    vec3 air(vec2 q){if(leaf(q,2.6,.10,.017,1.)>.5)return vec3(.1,1.,0.);if(leaf(q,5.,.07,.010,2.)>.5)return vec3(.4,1.,0.);
      if(leaf(q,9.,.05,.005,3.)>.5)return vec3(.2,1.,0.);return vec3(0.,-1.,0.);}`,
  things: { ram, feast: (k) => feast(k, false), eve: (k) => feast(k, true) },
  move: {
    // The clouds stay on the water while the ram comes up; then it breathes.
    ram: (g, t) => {
      g.userData.body.position.y = g.position.y / g.scale.y + 0.08 * Math.sin(t * 0.8);
      g.position.y = 0;
    },
  },
  film: (t, T, e, base) => ({
    ...base,
    shot: 'rise',
    p: base.p * 0.3,
    bird: e.tall
      ? [base.bird[0], 0.66 - 0.09 * ease(t / T) - 0.012 * Math.sin(t * 1.3), t * 9, 1]
      : [base.bird[0], 0.2 - 0.05 * Math.sin(t * 0.9), t * 9, 1],
  }),
  formats: {
    story: { title: { size: 0.34, y: 0.364, lines: 2 }, bird: [0.875, 0.6] },
    'film-tall': { title: { size: 0.34, y: 0.364, lines: 2 } },
    xhs: { title: { size: 0.3, y: 0.336, lines: 2 }, bird: [0.88, 0.62] },
    'wechat-card': { title: { size: 0.3, y: 0.336, lines: 2 }, bird: [0.88, 0.62] },
    print: { title: { size: 0.32, y: 0.332, lines: 2 }, bird: [0.88, 0.62] },
    square: { title: { size: 0.21, y: 0.332, lines: 2 }, bird: [0.2, 0.64] },
    wide: { bird: [0.48, 0.2] },
    'wechat-thumb': { title: { size: 0.27, y: 0.31, lines: 2 } },
    'wechat-divider': { bird: [0.3, 0.5], air: 0.06 },
    'wechat-cover': { bird: [0.405, 0.2] },
    'wechat-follow': { title: { size: 0.125, y: 0.39, lines: 2, align: 'left', x: 0.05 } },
  },
};
export default SKIN;

/** The ram, looking left. About 17 m tall. */
function ram(k) {
  const { THREE, g, M, paint } = k;
  const o = (g.userData.body = new THREE.Group());
  g.add(o);
  const rim = (w, tone = LINE) =>
    `if(dot(N,normalize(cameraPosition-w))<${w.toFixed(2)})v=${tone.toFixed(2)};`;
  const face = paint({ lit: 0, dark: 0.2, glsl: rim(0.3) }),
    red = paint({ lit: 0.6, dark: 0.9 }),
    gold = paint({ lit: 0.14, dark: 0.55, glsl: rim(0.3) }),
    dark = paint({ glow: true, lit: 0.97 }),
    line = paint({ glow: true, lit: LINE, side: THREE.BackSide });
  const ball = new THREE.SphereGeometry(1, 30, 22);
  const blob = (x, y, z, a, b, c, m, rz = 0, ry = 0, to = o) => {
    const s = M(ball, x, y, z, m);
    s.scale.set(a, b, c);
    s.rotation.set(0, ry, rz);
    to.add(s);
    return s;
  };
  // Fleece: every tuft is an auspicious-cloud curl.
  const wool = paint({
    lit: 0.1,
    dark: 0.5,
    instanced: true,
    glsl: `float I=floor(id+.5),s=mod(I,2.)*2.-1.,R=length(o.xy),a=atan(o.y,o.x*s)/6.2832;
      if(o.z>0.&&R<.80&&fract(R*1.75-a+I*.13)<.27)v=.75;
      ${rim(0.42)}`,
  });
  const T = [
    // x, y, z, r
    [-3.6, 11.9, 0.6, 1.7],
    [-1, 12.7, 0.4, 1.9],
    [2, 12.8, 0.2, 2],
    [4.9, 12, 0, 1.9],
    [7, 10.6, -0.2, 1.7],
    [-4.7, 9.6, 2, 2],
    [-1.9, 10.3, 2.7, 2.1],
    [1.2, 10.2, 3, 2.3],
    [4.3, 9.7, 2.5, 2.2],
    [6.9, 8.4, 1.6, 1.8],
    [-4.2, 7.1, 1.8, 1.8],
    [-1.6, 7.4, 3, 2.05],
    [1.6, 7.1, 3.1, 2.1],
    [4.7, 6.9, 2.4, 2],
    [-2.4, 5.7, 1.6, 1.4],
    [0.2, 5.4, 2, 1.5],
    [3.2, 5.3, 1.9, 1.45],
    [5.7, 5.8, 1.2, 1.3],
    [8.6, 9.7, 0.2, 1.15],
  ];
  const tufts = new THREE.InstancedMesh(ball, wool, T.length);
  T.forEach(([x, y, z, r], i) =>
    tufts.setMatrixAt(i, new THREE.Matrix4().makeScale(r, r, r).setPosition(x, y, z)),
  );
  o.add(tufts);
  blob(1.4, 8.8, 0, 6.6, 4.4, 3, paint({ lit: 0.3, dark: 0.6 }));
  // Legs: short columns, wine red with a gold cuff.
  for (const [x, z] of [
    [-3.4, 1.5],
    [-1.7, -1.6],
    [4.6, 1.5],
    [6, -1.4],
  ]) {
    o.add(M(new THREE.CylinderGeometry(1.05, 0.95, 5.6, 18), x, 2.8, z, face));
    o.add(M(new THREE.CylinderGeometry(1.15, 1.3, 1.5, 18), x, 0.7, z, red));
  }
  // Head, turned a little to the reader.
  const h = new THREE.Group();
  h.position.set(-6.2, 12.2, 1.6);
  h.rotation.y = 0.3;
  o.add(h);
  const part = (...a) => {
    blob(...a, h);
    const [x, y, z, p, q, r, , rz = 0, ry = 0] = a;
    blob(x, y, z, p + 0.22, q + 0.22, r + 0.1, line, rz, ry, h);
  };
  part(0, 0.2, 0, 2.2, 2.1, 1.8, face, 0, 0);
  part(-2, -1.1, 0, 2.5, 1.45, 1.35, face, 0.5, 0);
  blob(-3.75, -2.05, 0.35, 0.75, 0.6, 1, paint({ ramp: 0, lit: 0.72, dark: 0.6 }), 0.5, 0, h);
  blob(-3.9, -1.75, 1.05, 0.26, 0.2, 0.3, dark, 0.4, 0, h);
  blob(-1.35, 0.35, 1.45, 0.52, 0.62, 0.3, dark, 0.1, -0.3, h);
  blob(-1.5, 0.6, 1.72, 0.17, 0.17, 0.12, paint({ glow: true, lit: 0 }), 0, 0, h);
  // Topknot
  const knot = new THREE.InstancedMesh(ball, wool, 3);
  [
    [-0.9, 2.1, 0.5, 1],
    [0.3, 2.5, 0.3, 1.1],
    [-1.5, 1.5, 0.6, 0.8],
  ].forEach(([x, y, z, r], i) =>
    knot.setMatrixAt(i, new THREE.Matrix4().makeScale(r, r, r).setPosition(x, y, z)),
  );
  h.add(knot);
  // Horns: one and a half turns, thick at the root, ringed.
  const horn = (z, s, fat, m) => {
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60,
        a = 2.45 - u * Math.PI * 2 * 1.42,
        R = 3.25 * (1 - u) ** 0.85 + 0.75 * u;
      pts.push(new THREE.Vector3(1.7 + R * Math.cos(a), 0.4 + R * Math.sin(a), z + s * (0.2 + 1.9 * u)));
    }
    const c = new THREE.CatmullRomCurve3(pts),
      N = 150,
      S = 14,
      geo = new THREE.TubeGeometry(c, N, 1, S),
      P = geo.attributes.position,
      q = new THREE.Vector3(),
      v = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      c.getPointAt(u, q);
      const r = (1.28 * (1 - u) ** 0.8 + 0.2) * Math.min(1, 0.12 + u * 10) + fat;
      for (let j = 0; j <= S; j++) {
        const n = i * (S + 1) + j;
        v.fromBufferAttribute(P, n).sub(q).multiplyScalar(r).add(q);
        P.setXYZ(n, v.x, v.y, v.z);
      }
    }
    h.add(M(geo, 0, 0, 0, m));
  };
  const jade = paint({ ramp: 2, lit: 0.34, dark: 0.8, glsl: `if(fract(q.x*15.)<.26){r=4;v=.22;}` });
  horn(1.5, 1, 0, jade);
  horn(1.5, 1, 0.2, line);
  horn(-1.5, -1, 0, jade);
  horn(-1.5, -1, 0.2, line);
  // Two lantern posts beside it
  const wood = paint({ lit: 0.8, dark: 0.97 });
  for (const [x, z, s, y] of [
    [-14.8, -18.2, 1, 7.2],
    [14.6, -2, -1, 10],
  ]) {
    g.add(M(new THREE.CylinderGeometry(0.2, 0.26, y, 10), x, y / 2, z, wood));
    g.add(M(new THREE.BoxGeometry(3, 0.32, 0.32), x + s * 1.2, y - 0.2, z, wood));
    lanterns(k, [[x + s * 2, y - 2.4, z, 1.2]]);
  }
  // Clouds at its feet
  g.add(
    clouds(k, [
      [-8, 0.2, 5, 1.5],
      [0.5, -0.4, 6.4, 1.9],
      [8.6, 0.1, 5, 1.6],
      [-12, -0.3, 1, 1],
      [14, -0.2, 1.5, 1.25],
      [-4, 0.2, -4, 1.4],
      [5.5, 0.2, -4, 1.5],
    ]),
  );
}

/** Banks of curled clouds. Each entry is one cloud: x, y, z, size. They heave and roll in a slow wave. */
function clouds({ THREE, mat }, list) {
  const puffs = [
    [0, 1.2, 0, 1.75],
    [-2.1, 0.5, 0.3, 1.3],
    [2.2, 0.55, 0.25, 1.35],
    [-3.9, 0, 0.1, 0.95],
    [4.1, 0, 0.1, 1],
    [0.9, 0, 0.9, 1.15],
  ];
  const m = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 22, 16),
    mat(
      `uniform float uT;varying vec3 n,w,o;varying float d,id;void main(){mat4 I=modelMatrix*instanceMatrix;id=float(gl_InstanceID);
        n=normalize(mat3(I)*normal);o=position;vec4 c=I*vec4(0.,0.,0.,1.),v=I*vec4(position,1.);float f=floor(id/6.);
        v.y+=.42*sin(uT*.55-c.x*.22+c.z*.13)+.14*sin(uT*.9+id*1.7);v.x+=.9*sin(uT*.22+f*1.3);w=v.xyz;vec4 m=viewMatrix*v;d=-m.z;gl_Position=projectionMatrix*m;}`,
      `uniform vec3 sun;uniform float near,uT;varying vec3 n,w,o;varying float d,id;void main(){vec3 N=normalize(n);
        float I=floor(id+.5),k=mod(I,6.),s=(k==1.||k==3.)?-1.:1.,R=length(o.xy),a=atan(o.y,o.x*s)/6.2832;float l=dot(N,sun)*.5+.5;
        float v=mix(.70,.99,smoothstep(.25,.9,l));
        if(o.z>0.&&R<.80&&fract(R*1.6-a-uT*.05+I*.17)<.2)v=.4;
        if(dot(N,normalize(cameraPosition-w))<.30)v=.4;
        if(uMood>.5)v=v<.5?.2:v*.62-.10;
        gl_FragColor=ink(0,v,step(d,near));}`,
    ),
    list.length * puffs.length,
  );
  const M4 = new THREE.Matrix4();
  list.forEach(([x, y, z, s], i) =>
    puffs.forEach(([a, b, c, r], j) => {
      const f = i % 2 ? -1 : 1;
      m.setMatrixAt(
        i * puffs.length + j,
        M4.makeScale(r * s, r * s, r * s * 0.7).setPosition(x + a * s * f, y + b * s, z + c * s),
      );
    }),
  );
  return m;
}

/** Both banks on New Year: lantern posts with ropes between them, small houses, clouds along the foot of the hills. */
function feast(k, eve) {
  const { THREE, g, rnd, height, paint } = k;
  const M4 = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    up = new THREE.Vector3(0, 1, 0),
    V = (x, y, z) => new THREE.Vector3(x, y, z);
  const many = (geo, m, list) => {
    const im = new THREE.InstancedMesh(geo, m, list.length);
    list.forEach(([p, s = V(1, 1, 1), a = 0], i) =>
      im.setMatrixAt(i, M4.compose(p, Q.setFromAxisAngle(up, a), s)),
    );
    g.add(im);
  };
  // lanterns
  const posts = [],
    lamps = [];
  for (const side of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const z = (eve ? -40 : -46) - i * 11 - (side > 0 ? 5 : 0),
        x = river(z) + side * (8.6 + 1.2 * rnd(i, side, 31)),
        y = Math.max(0, height(x, z));
      posts.push([V(x, y + 3.6, z)]);
      lamps.push([V(x - side * 1.7, y + 5, z)]);
    }
  const wood = paint({ lit: 0.78, dark: 0.97, instanced: true });
  many(new THREE.CylinderGeometry(0.16, 0.2, 7.6, 8), wood, posts);
  many(
    new THREE.BoxGeometry(4, 0.24, 0.24),
    wood,
    posts.map(([p], i) => [V((p.x + lamps[i][0].x) / 2, p.y + 3.5, p.z)]),
  );
  lanterns(
    k,
    lamps.map(([p]) => [p.x, p.y, p.z, 1]),
  );
  // houses
  if (eve) {
    const homes = [];
    for (let i = 0; homes.length < 54 && i < 1600; i++) {
      const z = -8 - 92 * rnd(i, 1, 41),
        side = rnd(i, 2, 41) > 0.5 ? 1 : -1,
        x = river(z) + side * (12 + 16 * rnd(i, 3, 41)),
        y = height(x, z);
      if (y < 0.3 || y > 3.4 || homes.some(([p]) => Math.hypot(p.x - x, p.z - z) < 3.6)) continue;
      const s = 0.85 + 0.45 * rnd(i, 4, 41);
      homes.push([V(x, y - 0.3, z), V(s, s, s), -side * 0.35 + 0.5 * (rnd(i, 5, 41) - 0.5)]);
    }
    many(
      new THREE.BoxGeometry(3.4, 2.4, 2.4).translate(0, 1.2, 0),
      paint({
        ramp: 0,
        lit: 0.98,
        dark: 0.8,
        instanced: true,
        glsl: `if(uMood>.5)v=.16;if(abs(o.z)>1.19){vec2 g=vec2(fract((o.x+1.7)/1.1333)-.5,(o.y-1.15));if(abs(g.x)<.3&&abs(g.y)<.55){r=4;v=uMood>.5?.16+.1*step(.7,fract(id*.37)):.8;}}`,
      }),
      homes,
    );
    const roof = new THREE.CylinderGeometry(0.62, 1, 1, 4, 1)
      .rotateY(Math.PI / 4)
      .scale(3, 1.5, 2.3)
      .translate(0, 3.1, 0);
    many(roof, paint({ ramp: 2, lit: 0.6, dark: 0.96, instanced: true }), homes);
  }
  // clouds
  const list = [];
  for (let i = 0; i < 12; i++) {
    const z = -34 - i * 8,
      side = i % 2 ? 1 : -1;
    list.push([river(z) + side * (12 + 5 * rnd(i, 7, 51)), 0.4 + rnd(i, 8, 51), z, 1 + 0.7 * rnd(i, 9, 51)]);
  }
  g.add(clouds(k, list));
}

/** Red lanterns with gold caps and a tassel: x, y, z, size. */
function lanterns({ THREE, g, paint }, list) {
  const glow = paint({
      lit: 0.66,
      dark: 0.86,
      instanced: true,
      glsl: `float a=atan(o.z,o.x)*1.9099;if(uMood>.5)v=.62-.36*smoothstep(1.2,.1,length(o.xy));if(abs(fract(a)-.5)<.10)v+=.16;`,
    }),
    cap = paint({ lit: 0.2, dark: 0.4, instanced: true }),
    M4 = new THREE.Matrix4();
  const many = (geo, m) => {
    const im = new THREE.InstancedMesh(geo, m, list.length);
    list.forEach(([x, y, z, s], i) => im.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(x, y, z)));
    g.add(im);
  };
  many(new THREE.SphereGeometry(1.3, 24, 16).scale(1, 0.84, 1), glow);
  many(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 14).translate(0, 1.1, 0), cap);
  many(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 14).translate(0, -1.1, 0), cap);
  many(new THREE.CylinderGeometry(0.1, 0.26, 1.3, 8).translate(0, -1.8, 0), cap);
}
