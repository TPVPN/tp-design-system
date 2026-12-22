// Synced from tp-web/components/press/skins/canton.js by packages/press/sync.mjs. Do not edit here.
// Canton Fair season: an April river in Lingnan. A red-sailed junk carries today's containers. Motion: it sails on.
import { river } from '../river.js';
import { ease } from '../shots.js';

const mix = (a, b, t) => a + (b - a) * t;
const land = (e, o) => ({ scene: 'land', fov: e.tall ? 58 : 42, near: 0, ...o });

// Where the junk is: it starts at SHIP, heads along its bow and settles into a steady pace.
const SHIP = [-7, -33],
  TURN = 0.62,
  BOW = [-Math.cos(TURN), Math.sin(TURN)];
const run = (t) => 8 * (1 - Math.exp(-t / 14)) - 3.4;
const F = (n) => n.toFixed(4);

// Night: junks at anchor in a line (x, z, size, heading), cranes on the quay (x, z, size), the lighthouse.
const FLEET = [
  [-9, -60, 0.5, 0.55],
  [2, -74, 0.46, 0.55],
  [12, -90, 0.42, 0.55],
  [-12, -98, 0.36, 0.55],
  [21, -108, 0.38, 0.55],
];

// How each picture frames her: distance, height of the waterline in the picture (0 top, 1 bottom), middle of the
// ship across it, height of the camera, which banks are planted.
const FRAME = {
  home: [42, 0.8, 0.678, 7, 'banksSide'],
  phone: [66, 0.75, 0.53, 10, 'banksTall'],
  story: [56, 0.755, 0.53, 9.5, 'banksTall'],
  xhs: [56, 0.78, 0.5, 9.5, 'banksTall'],
  'wechat-card': [56, 0.78, 0.5, 9.5, 'banksTall'],
  print: [54, 0.785, 0.5, 9.5, 'banksTall'],
  square: [54, 0.775, 0.5, 9, 'banksTall'],
  'wechat-thumb': [48, 0.9, 0.5, 7, 'banksTall'],
  wide: [41, 0.725, 0.675, 7.4, 'banksSide'],
  'wechat-cover': [33, 0.87, 0.672, 5.4, 'banksSide'],
  'wechat-follow': [36, 0.86, 0.67, 5, 'banksSide'],
  'wechat-divider': [58, 0.88, 0.5, 5, 'banksWide', 20],
};
const MOON = { banksWide: [0.2, 0.12, 0.42], banksTall: [0.5, -0.1, 0.3], banksSide: [0.62, 0.3, 0.5] };

const CRANES = [
    [25, -86, 0.72],
    [33, -100, 0.78],
    [40, -114, 0.84],
  ],
  LIGHT = [-25, -84];
// Every light that draws a line on the water: x, z, half width, tone.
const GLOWS = [
  ...FLEET.map(([x, z, s]) => [x, z, 3.6 * s, 0.2]),
  ...CRANES.map(([x, z]) => [x - 7, z, 0.6, 0.42]),
  [LIGHT[0], LIGHT[1], 0.9, 0.04],
];

const skin = {
  id: 'canton',
  flat: { stele: ['#ffe7ac', '#12309e'], bridge: ['#a9ead2'] },
  plates: {
    dawn: {
      sky: ['#2fbfae', '#7fdcc0', '#ffeebd', '#ffe39a', '#ffc870'],
      moon: ['#fffdf0', '#ffd23f'],
      land: ['#fff4cd', '#b9ecc4', '#4ccaa4', '#119784', '#0a5f73'],
      sea: ['#fff8df', '#a5ead2', '#35c0ac', '#0f8f93', '#1450a8'],
      obj: ['#fff6dc', '#ffc42e', '#ff5a2a', '#c51f1c', '#1f4fd6', '#0c1c62'],
      type: '#12309e',
    },
    night: {
      sky: ['#07133f', '#0c2f74', '#0f6f86', '#ff8f5a', '#ffd27a'],
      moon: ['#fff6dc', '#ffd23f'],
      land: ['#2f9a98', '#12627c', '#0d3c74', '#0a2358', '#07133f'],
      sea: ['#ffd27a', '#ff8f5a', '#14808c', '#0d3c74', '#07133f'],
      obj: ['#fff6dc', '#ffc42e', '#ff5a2a', '#c51f1c', '#1f4fd6', '#07133f'],
      type: '#fff6dc',
    },
    globe: {
      sky: ['#0f8f86', '#13a595', '#4ccaa4'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#c23a1c', '#ff6a33', '#ffc42e', '#ffeebd', '#ffffff'],
      sea: ['#0b3f7d', '#1450a8', '#2a78d8'],
      obj: ['#fff6dc', '#fff6dc'],
      type: '#ffffff',
    },
    route: {
      sky: ['#e2431c', '#f4602c', '#ff9545', '#ffdf96'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#e2431c', '#ffdf96'],
      sea: ['#e2431c', '#ffdf96'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    ink: {
      sky: ['#062f3f', '#0b6f76', '#2fbfae', '#fff0c0'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#062f3f', '#2fbfae'],
      sea: ['#062f3f', '#2fbfae'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    china: {
      sky: ['#d93a18', '#f25a2a', '#ff8f45', '#ffc870', '#fff0c0'],
      moon: ['#fffdf0', '#ffe39a'],
      land: ['#fff0c0', '#ffb45e', '#13a595', '#0a6574', '#0c2f74'],
      sea: ['#fff0c0', '#ffb45e', '#2fbfae', '#0a7a80', '#0a4a70'],
      obj: ['#fff6dc', '#ffc42e', '#1f4fd6', '#0c1c62'],
      type: '#ffffff',
    },
    ai: {
      sky: ['#1338b4', '#1f56dc', '#5c93f5', '#bfe0f5', '#fff0c0'],
      moon: ['#fffdf0', '#ffd23f'],
      land: ['#fff4cd', '#9fe0d0', '#2a78d8', '#1338b4', '#0a1c6a'],
      sea: ['#fff4cd', '#9fd0f5', '#2a78d8', '#1338b4', '#0c2480'],
      obj: ['#fff6dc', '#ffc42e', '#ff5a2a', '#a81a1c'],
      type: '#ffffff',
    },
    game: {
      sky: ['#04685f', '#0a8a7c', '#35c0a0', '#b9ecb4', '#fff0c0'],
      moon: ['#fffdf0', '#ffe39a'],
      land: ['#fff4cd', '#a5e6bd', '#1fa88e', '#0a6a68', '#063f50'],
      sea: ['#fff4cd', '#8fe0c4', '#159a8a', '#0a6a68', '#07505c'],
      obj: ['#ffd23f', '#ff5a2a', '#c51f1c', '#5c0f1e'],
      type: '#ffffff',
    },
    biz: {
      sky: ['#1450a8', '#2a78d8', '#7fc4ea', '#ffeebd', '#ffd98a'],
      moon: ['#fffdf0', '#ffd23f'],
      land: ['#fff4cd', '#a5ead2', '#2fae9c', '#1450a8', '#0c2480'],
      sea: ['#fff4cd', '#8fdcd4', '#2a9fb0', '#1450a8', '#0e3288'],
      obj: ['#ffd98a', '#ffa62e', '#ff5a2a', '#a81a1c'],
      type: '#ffffff',
    },
  },
  // She draws nearer; the swallow comes in and stays by the title.
  film: (t, T, e) => {
    const k = ease((t - 1.4) / (T - 2.6));
    return {
      p: ease(t / T) * 0.3,
      bird: e.tall
        ? [mix(-0.14, 0.9, k), mix(0.6, 0.42, k) + 0.012 * Math.sin(t * 1.6), t * 9, 1]
        : [mix(0.3, 0.47, k) + t * 0.006, mix(-0.1, 0.16, k) + 0.012 * Math.sin(t * 1.6), t * 9, 1],
    };
  },
  // Posters: the title sits above the masts.
  formats: {
    story: { title: { size: 0.28, y: 0.325, lines: 2 }, bird: [0.9, 0.42] },
    'film-tall': { title: { size: 0.28, y: 0.325, lines: 2 } },
    xhs: { title: { size: 0.25, y: 0.31, lines: 2 }, bird: [0.89, 0.44] },
    'wechat-card': { title: { size: 0.25, y: 0.31, lines: 2 }, bird: [0.89, 0.44] },
    print: { title: { size: 0.26, y: 0.305, lines: 2 }, bird: [0.89, 0.44] },
    square: { title: { size: 0.195, y: 0.315, lines: 2 }, bird: [0.86, 0.44] },
    'wechat-thumb': { title: { size: 0.25, y: 0.3, lines: 2 } },
    'wechat-divider': { bird: [0.72, 0.4] },
    wide: { bird: [0.47, 0.19] },
    'wechat-cover': { bird: [0.53, 0.22] },
  },
  shots: {
    dawn: (p, t, e) => {
      const [d0, w, u, y0, trees, fov = e.tall ? 58 : 42] =
          (e.format === 'wide' && !e.side
            ? null
            : FRAME[{ 'film-tall': 'story', 'film-wide': 'wide' }[e.format] ?? e.format]) ??
          FRAME[e.tall ? 'phone' : 'home'],
        k = ease(p * 0.5) * 2 * p,
        s = run(t),
        d = d0 * (1 - 0.42 * k) - t * 0.004,
        y = mix(y0, 3.4, k) - e.mouse.y * 0.35,
        T = Math.tan((fov * Math.PI) / 360),
        gx = BOW[0] * s * 0.95, // the camera goes with her, the hills slide by
        gz = BOW[1] * s * 0.95,
        cz = SHIP[1] + d,
        cx = river(cz) * 0.8 + gx,
        turn = Math.atan((u - 0.5) * 2 * T * (e.vw / e.vh)), // look past her, so that she stands off the middle
        [vx, vz] = [SHIP[0] + gx - cx, -d],
        lx = vx * Math.cos(turn) + vz * Math.sin(turn),
        lz = vz * Math.cos(turn) - vx * Math.sin(turn);
      return land(e, {
        plate: 'dawn',
        mood: d0 > 45 ? 1.2 : 1, // 1.2: she is far off, so clear more water in front of her
        pos: [cx + e.mouse.x * 1.1, y, cz + gz],
        look: [cx + lx + e.mouse.x * 2.2, (w - 0.5) * 2 * T * d, cz + gz + lz],
        fov,
        moon: MOON[trees],
        tilt: 0,
        mist: 0.85,
        thing: 'junk',
        at: [SHIP[0] + BOW[0] * s, 0, SHIP[1] + BOW[1] * s],
        turn: TURN,
        also: trees,
      });
    },
    night: (p, t, e) => {
      const z = mix(-12, -24, p),
        T = Math.tan(((e.tall ? 58 : 42) * Math.PI) / 360),
        x = river(z) + e.mouse.x * 1.1,
        y = mix(8.4, 6.2, p);
      return land(e, {
        plate: 'night',
        mood: 2,
        pos: [x, y - e.mouse.y * 0.35, z],
        look: [(e.tall ? -8 : 1) + e.mouse.x * 2.2, y + (e.tall ? 0.13 : 0.17) * 2 * T * 60, z - 60],
        moon: [9, 9, 0.1],
        tilt: 0,
        thing: 'harbor',
        at: [0, 0, 0],
        also: 'banks',
      });
    },
  },
  sky: `vec2 heaven(vec2 q,float y,float v){
    if(uMood<.5)return vec2(v,0.);
    if(uMood>1.5)return vec2(clamp(pow(max(v,0.),1.5),0.,1.),0.);
    return vec2(clamp(v*.9,0.,1.),0.);}`,
  // Pale spring hills. In the first world the bay around the junk is open water.
  ground: `vec2 earth(vec3 w,vec3 N,float v,float d){
    if(uMood<.5)return vec2(v,0.);
    if(uMood<1.5){vec2 c=w.xz-vec2(${F(SHIP[0])},${F(SHIP[1])});c=vec2(c.x*${F(BOW[0])}+c.y*${F(BOW[1])},c.x*${F(-BOW[1])}+c.y*${F(BOW[0])});
      c.x-=clamp(c.x,-25.,16.);if(w.z>-34.&&abs(w.x+(uMood>1.1?7.:2.)-(w.z+33.)*.15)<16.+3.*noise(w.xz*.3))discard;if(length(c)<9.+3.*noise(w.xz*.3))discard;float s=fract(w.y*.62+.5*noise(w.xz*.25));return vec2(min(v*.8+.09,.6)+.10*step(.74,s)*smoothstep(.9,2.,w.y),0.);}
    vec2 c=(w.xz-vec2(2.,-88.))/vec2(36.,56.);if(length(c)<1.+.16*(noise(w.xz*.22)-.5))discard;return vec2(.25+v*.9,0.);}`,
  water: `vec2 river(vec3 w,vec2 s,float v,float d){
    if(uMood<.5)return vec2(v,0.);
    if(uMood<1.5){
      float go=8.*(1.-exp(-uT/14.))-3.4;vec2 B=vec2(${F(BOW[0])},${F(BOW[1])});
      vec2 c=w.xz-vec2(${F(SHIP[0])},${F(SHIP[1])})-B*go;float a=dot(c,B),b=c.x*B.y-c.y*B.x; // a: ahead, b: abeam
      // two bow waves and what they leave behind
      float bk=13.6-a,ab=abs(b);
      if(bk>-.6&&bk<60.){float n=noise(vec2(bk*.9+uT*2.2,b*.8));float hull=3.4*pow(clamp(bk/9.,0.,1.),.6);
        for(int i=0;i<3;i++){float f=float(i),off=bk-f*7.;if(off<-.5)continue;float line=(i==0?hull:3.4)+.36*off;float th=(2.1-.5*f)*exp(-off*.03)*(.45+1.*n);
          if(abs(ab-line)<th)return vec2(.02,0.);if(ab>line&&ab-line-th<1.6)v+=.3;}
        if(bk<30.&&ab<hull+.7+.5*n)return vec2(.04,0.);}
      // sails mirrored in the water, broken by ripples
      vec3 e=w-cameraPosition;e.y=-e.y;vec2 nb=vec2(B.y,-B.x);float k=-b/dot(e.xz,nb);vec3 h=w+e*k;vec2 hc=h.xz-vec2(${F(SHIP[0])},${F(SHIP[1])})-B*go;float ha=dot(hc,B);
      float rip=noise(vec2(w.x*.35,w.z*2.6-uT*.8));
      float lim=.44+.026*h.y;
      if(k>0.&&rip>lim&&h.y>0.&&abs(ha)<14.){if(h.y<4.4)return vec2(.86,4.);}
      return vec2(v*.66+.22,0.);}
    float row=noise(vec2(w.x*.12,w.z*1.7+uT*.5));vec2 A=w.xz-cameraPosition.xz;float la=length(A);A/=la;
    ${GLOWS.map(([x, z, r, c]) => `{vec2 b=vec2(${F(x)},${F(z)})-cameraPosition.xz;float lb=length(b),o=abs(A.x*b.y-A.y*b.x);if(la<lb&&dot(A,b)>0.&&o<${F(r)}*(.35+row)&&row>.42+.26*(1.-la/lb))return vec2(${F(c)}+.1*row,4.);}`).join('')}
    return vec2(v,0.);}`,
  // Now and then one kapok flower comes down, turning.
  air: `float bloom(vec2 q,vec2 c,float r,float a){vec2 m=q-c;m=mat2(cos(a),-sin(a),sin(a),cos(a))*m;m.y*=1.+.35*sin(a*.7);float l=length(m)/r,an=atan(m.y,m.x);
      float pet=.62+.38*abs(cos(an*2.5));if(l>pet)return -1.;if(l<.26)return .22;return .41+.16*l*step(.5,fract(an*.7958+.25));}
    vec3 air(vec2 q){if(uMood<.5||uMood>1.5)return vec3(0.,-1.,0.);
      vec4 X0=vec4(-.93,.95,-.97,.9),T0=vec4(.16,.68,.34,-.12);
      for(int i=0;i<4;i++){float f=float(i),sp=.05+.02*hash(vec2(f,3.)),T=uT*sp+T0[i],c=floor(T);T=fract(T);
        float x=(c==0.?X0[i]:hash(vec2(f,c+1.))*2.-1.)*uAsp;vec2 p=vec2(x+.09*sin(uT*.7+f*2.)+uDrift.x*.4,1.15-2.4*T+uDrift.y);
        float v=bloom(q,p,.05+.02*hash(vec2(f,5.)),uT*(.7+.2*f)+f);if(v>0.)return vec3(v,4.,0.);}
      return vec3(0.,-1.,0.);}`,
  things: {
    junk: (k) => {
      const ship = new k.THREE.Group();
      k.g.add(ship);
      junk(k, ship, { cargo: true });
    },
    banksWide: () => {}, // the strip between paragraphs: hills only
    banksTall: (k) =>
      banks(
        k,
        [
          [-25, -44, 13],
          [9.5, -58, 14],
        ],
        [],
      ),
    banksSide: (k) => banks(k, [[9.5, -54, 21]], [[15, -76, 5, -0.2, 6]]),
    banks: (k) =>
      banks(
        k,
        [
          [-38, -72, 10],
          [-35, -98, 11],
        ],
        [[40, -92, 4, 0.5]],
      ),
    harbor,
  },
  move: {
    harbor: (g, t) => {
      g.userData.lamp.scale.setScalar(1.15 + 0.5 * Math.max(0, Math.sin(t * 0.9)) ** 3);
      for (let i = 0; i < FLEET.length; i++) {
        g.children[i].position.y = 0.16 * Math.sin(t * 0.7 + i * 1.7);
        g.children[i].rotation.z = 0.02 * Math.sin(t * 0.55 + i);
      }
    },
    junk: (g, t) => {
      const s = g.children[0];
      s.position.y = 0.22 * Math.sin(t * 0.8);
      s.rotation.z = 0.018 * Math.sin(t * 0.62 + 1);
      s.rotation.x = 0.014 * Math.sin(t * 0.5);
    },
  },
};
export default skin;

// Tones of the obj ramp (six inks): cream 0, yellow .2, orange .4, red .6, cobalt .8, navy 1.
const CREAM = { lit: 0, dark: 0.13 },
  YELLOW = { lit: 0.16, dark: 0.3 },
  ORANGE = { lit: 0.36, dark: 0.5 },
  COBALT = { lit: 0.8, dark: 0.96 },
  NAVY = { lit: 0.96, dark: 0.999 };

/** A Cantonese junk, bow at -x: lofted hull with painted eyes, three battened fan sails, containers on deck. */
function junk({ THREE, M, paint, rnd }, g, { cargo = false, lamps = false } = {}) {
  const D = THREE.DoubleSide;
  const sheer = (u) =>
    3.7 + (u < 0.42 ? 3.4 * (1 - u / 0.42) ** 2 : 0) + (u > 0.6 ? 4.4 * ((u - 0.6) / 0.4) ** 1.5 : 0);
  const beam = (u) => 0.2 + 3.4 * Math.min(1, u / 0.36) ** 0.62 * (u > 0.75 ? 1 - 0.55 * (u - 0.75) : 1);
  const at = (u, v, s) => {
    const y = mix(-1.4, sheer(u), v);
    return [
      -14 + 28 * u - 2.8 * (1 - u) ** 3 * v * 1.3 + 2 * u ** 6 * v,
      y,
      s * beam(u) * (0.62 + 0.38 * Math.sqrt(v)),
    ];
  };
  const grid = (nu, nv, f, uvs = (a, b) => [a, b]) => {
    const pos = [],
      uv = [],
      idx = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        pos.push(...f(i / nu, j / nv));
        uv.push(...uvs(i / nu, j / nv));
        if (i < nu && j < nv) {
          const a = j * (nu + 1) + i;
          idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
        }
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };
  const eye = at(0.125, 0.75, 1);
  const hull = paint({
    ...COBALT,
    side: D,
    glsl: `float y=q.y;v+=.05*step(.86,fract(y*7.));
      if(y>.93)v=.02+.14*(1.-l);else if(y>.80)v=.17+.12*(1.-l);else if(y>.765)v=.99;
      if(w.y<.7)v=.02;
      vec2 e=o.xy-vec2(${F(eye[0])},${F(eye[1])});e.x*=.92;float k=length(e);
      if(k<1.95)v=.99;if(k<1.62)v=.01;if(length(e+vec2(.28,.12))<.82)v=.99;if(length(e+vec2(.62,-.24))<.27)v=.0;`,
  });
  for (const s of [1, -1])
    g.add(
      M(
        grid(56, 10, (u, v) => at(u, v, s)),
        0,
        0,
        0,
        hull,
      ),
    );
  g.add(
    M(
      grid(1, 8, (u, v) => at(1, v, u * 2 - 1)),
      0,
      0,
      0,
      hull,
    ),
  );
  g.add(
    M(
      grid(30, 1, (u, v) => {
        const [x, y, z] = at(u, 1, v * 2 - 1);
        return [x, y - 0.7, z];
      }),
      0,
      0,
      0,
      paint({ ...YELLOW, side: D }),
    ),
  );

  // sails
  const cloth = paint({
    lit: 0.38,
    dark: 0.6,
    side: D,
    glsl: `float f=fract(q.y),b=q.y;v+=.10*(f-.62);if(f<.13||f>.985)v=.66;if(q.x<.02||q.x>.985)v=.62;`,
  });
  const wood = paint({ ...NAVY });
  const sail = (x, y0, H, W, n, yaw, mast) => {
    const o = new THREE.Group();
    const line = (k) => {
      const a = -0.08 + 0.98 * k ** 1.15,
        L = W * (1 + 0.16 * Math.sin(Math.PI * k) - 0.1 * k);
      return [-0.24 * W + 0.05 * W * k, y0 + H * k, Math.cos(a) * L, Math.sin(a) * L];
    };
    const f = (u, v) => {
      const p = v * n,
        i = Math.min(n - 1, Math.floor(p)),
        t = p - i,
        A = line(i / n),
        B = line((i + 1) / n),
        e = 1 - 0.085 * Math.sin(Math.PI * t),
        c = (j) => mix(A[j] + A[j + 2] * u * e, B[j] + B[j + 2] * u * e, t);
      return [c(0), c(1), 0.09 * W * Math.sin(Math.PI * u) + 0.22 * Math.sin(Math.PI * t)];
    };
    o.add(
      M(
        grid(14, n * 6, f, (u, v) => [u, v * n * 0.99999]),
        0,
        0,
        0,
        cloth,
      ),
    );
    o.add(M(new THREE.CylinderGeometry(0.2, 0.34, mast, 8), 0, mast / 2, -0.25, wood));
    o.position.x = x;
    o.rotation.y = yaw;
    g.add(o);
    return o;
  };
  const fore = sail(-8.8, 5.8, 3.9, 5.3, 6, -0.3, 11.8),
    main = sail(-1.2, 5.2, 5.6, 8.8, 8, -0.24, 16.4),
    mizzen = sail(9.2, 7.6, 3, 4.6, 5, -0.2, 12.6);
  fore.rotation.z = 0.07;
  const flag = paint({ ...YELLOW, side: D });
  for (const [o, y, s] of [
    [main, 16.4, 0.9],
    [fore, 11.8, 0.65],
    [mizzen, 12.6, 0.65],
  ]) {
    const t = new THREE.Shape([
      new THREE.Vector2(0, 0),
      new THREE.Vector2(3.4, -0.75),
      new THREE.Vector2(0, -1.5),
    ]);
    const m = M(new THREE.ShapeGeometry(t), 0, y, 0, flag);
    m.scale.setScalar(s);
    o.add(m);
  }
  if (cargo) {
    // the water she throws up: a crest on each side of the bow, a lower one amidships
    const spray = paint({
      ramp: 3,
      lit: 0,
      dark: 0.16,
      side: D,
      glsl: `float n=noise(vec2(q.x*13.+uT*1.5,3.))*.5+.5*abs(sin(q.x*21.+uT*2.6));if(q.y>.52+.48*n)discard;
        if(q.y<.40*n+.08)v=.42+.2*n;else if(fract(q.y*5.-q.x*9.-uT*.9)<.22)v=.30;`,
    });
    for (const s of [1, -1])
      for (const [u0, len, hh, k0] of [
        [0, 18, 3.1, 0.5],
        [9, 21, 2, 0.38],
      ])
        g.add(
          M(
            grid(48, 5, (u, v) => {
              const x = -15.4 + u0 + u * len,
                hull = u0 ? 3.7 : 3.4 * Math.min(1, Math.max(0, (u * len - 0.6) / 10)) ** 0.62,
                hi = hh * Math.min(1, u * 7 + 0.25) * (1 - u) ** 0.8;
              return [x + 0.6 * v * v, -0.35 + hi * v, s * (hull + 0.25 + k0 * u * len * 0.62 + 1.1 * v * v)];
            }),
            0,
            0,
            0,
            spray,
          ),
        );
    const spots = [];
    [
      [-6.8, 1],
      [-2.8, 2],
      [1.2, 3],
      [5.2, 2],
    ].forEach(([x, n], i) => {
      for (const z of [1.55, -1.55])
        for (let y = 0; y < n + (z < 0 ? 1 : 0); y++)
          spots.push([x + 0.25 * (rnd(i, y, 5) - 0.5), 3.95 + y * 2, z, 3.8]);
    });
    g.add(boxes({ THREE, paint }, spots, [2.02, 2.7], 11));
  }
  if (lamps) {
    const pts = [];
    for (let i = 0; i <= 9; i++) pts.push([-13 + i * 2.9, sheer(Math.min(1, (i * 2.9 + 1) / 28)) + 0.9, 2.9]);
    for (let i = 1; i < 6; i++)
      pts.push(
        [mix(-16, -1, i / 6), mix(7, 19, i / 6) - 2 * Math.sin((Math.PI * i) / 6), 0.6],
        [mix(-1, 15, i / 6), mix(19, 9, i / 6) - 2 * Math.sin((Math.PI * i) / 6), 0.6],
      );
    const m = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.55, 8, 6),
      paint({ lit: 0.1, glow: true, instanced: true }),
      pts.length,
    );
    pts.forEach((p, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
    g.add(m);
  }
}

/** Shipping containers, each in one of five colours, ribbed, with darker edges. spots: x y z length turn. */
function boxes({ THREE, paint }, spots, [h, d], seed) {
  const m = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    paint({
      instanced: true,
      glsl: `float I=floor(id+.5),c=mod(I*2.+floor(I/3.)+${seed}.,5.);float sh=1.-smoothstep(.12,.92,l);
        float base=c<1.?.0:c<2.?.2:c<3.?.4:c<4.?.8:.5,dark=c>3.5?.75:base+.2;if(c>3.5)r=2;v=base; // one ink a box, ribs in the next
        vec2 e=abs(q-.5);if(d<78.&&abs(o.y)<.499&&(fract(q.x*5.)<.2||e.x>.47))v=dark;if(abs(N.y)<.5&&e.y>.46)v=dark;`,
    }),
    spots.length,
  );
  const Q = new THREE.Quaternion(),
    up = new THREE.Vector3(0, 1, 0);
  spots.forEach(([x, y, z, L, a = 0], i) =>
    m.setMatrixAt(
      i,
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        Q.setFromAxisAngle(up, a),
        new THREE.Vector3(L, h, d),
      ),
    ),
  );
  return m;
}

/** Both banks: kapok trees in flower on bare branches, and hills of containers further off. */
function banks({ THREE, g, rnd, height, paint }, trees, piles) {
  const seg = [],
    blooms = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tree = (x, z, h, n) => {
    const y = Math.max(0, height(x, z)) - 0.4,
      top = V(x + 0.6 * (rnd(n, 1, 31) - 0.5), y + h, z);
    seg.push([V(x, y, z), top, 0.034 * h]);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        const k = 0.42 + 0.58 * (i / 4),
          a = j * 2.094 + i * 1.05 + rnd(n, i, 32),
          L = h * (0.44 - 0.3 * (i / 4)) * (0.8 + 0.4 * rnd(n, i * 3 + j, 33)),
          b = V(x, y, z).lerp(top, k),
          c = b.clone().add(V(Math.cos(a) * L, L * 0.2, Math.sin(a) * L)),
          up = c.clone().add(V(Math.cos(a) * L * 0.2, L * 0.36, Math.sin(a) * L * 0.2));
        seg.push([b, c, 0.013 * h], [c, up, 0.009 * h]);
        blooms.push([up, h]);
      }
    blooms.push([top, h]);
  };
  trees.forEach(([x, z, h], i) => tree(x, z, h, i));
  const cyl = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.72, 1, 1, 7),
      paint({ lit: 0.86, dark: 0.999, instanced: true }),
      seg.length,
    ),
    up = V(0, 1, 0),
    Q = new THREE.Quaternion();
  seg.forEach(([a, b, r], i) => {
    const d = b.clone().sub(a),
      L = d.length();
    cyl.setMatrixAt(
      i,
      new THREE.Matrix4().compose(
        a.clone().add(b).multiplyScalar(0.5),
        Q.setFromUnitVectors(up, d.divideScalar(L)),
        V(r, L, r),
      ),
    );
  });
  // five petals round a yellow heart, turned to the river
  const petals = paint({
    side: THREE.DoubleSide,
    instanced: true,
    glsl: `vec2 e=(q-.5)*2.;float a=atan(e.y,e.x)*.7958+.25,k=abs(fract(a)-.5),k2=length(e);if(k2>1.-.95*k*k*2.4-.12*k)discard;
      v=k2<.24?.2:k2<.33?.62:k>.43?.62:.4+.12*k2;`,
  });
  const fl = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), petals, blooms.length);
  blooms.forEach(([p, h], i) => {
    const s = h * (0.088 + 0.03 * rnd(i, 2, 35)),
      E = new THREE.Euler(-0.5 * rnd(i, 3, 35), 0.9 * (rnd(i, 4, 35) - 0.5), rnd(i, 5, 35) * 6.3);
    p.z += 0.03 * h;
    fl.setMatrixAt(i, new THREE.Matrix4().compose(p, Q.setFromEuler(E), V(s, s, s)));
  });
  g.add(cyl, fl);
  const spots = [];
  for (const [x, z, n, a, y0 = 3.4] of piles)
    for (let y = 0; y < n; y++)
      for (let i = 0; i < n - y; i++) {
        const u = (i - (n - y - 1) / 2) * 7.2 + (rnd(i, y, 36) - 0.5) * 0.8;
        spots.push([x + u * Math.cos(a), y0 + y * 3.4, z - u * Math.sin(a), 6.9, a]);
      }
  if (spots.length) g.add(boxes({ THREE, paint }, spots, [3.3, 3.3], 23));
}

/** Night harbour: a line of junks with their lamps lit, cranes on the quay, a lighthouse. */
function harbor(k) {
  const { THREE, g, M, paint } = k;
  FLEET.forEach(([x, z, s, a]) => {
    const o = new THREE.Group();
    junk(k, o, { lamps: true });
    o.position.set(x, 0, z);
    o.scale.setScalar(s);
    o.rotation.y = a;
    g.add(o);
  });
  const steel = paint({ lit: 0.95, dark: 0.999 }),
    lamp = paint({ lit: 0.42, glow: true }),
    warm = paint({ lit: 0.18, glow: true });
  for (const [x, z, s] of CRANES) {
    const o = new THREE.Group();
    const bar = (x0, y0, x1, y1, w, zz = 0, d = w) => {
      const m = M(
        new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), w, d),
        (x0 + x1) / 2,
        (y0 + y1) / 2,
        zz,
        steel,
      );
      m.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      o.add(m);
    };
    for (const zz of [-2.4, 2.4]) {
      bar(-3.4, 0, -3.4, 21, 0.75, zz);
      bar(3.4, 0, 3.4, 15, 0.75, zz);
      bar(-3.4, 6, 3.4, 6, 0.6, zz);
      bar(-3.4, 6, 3.4, 14, 0.45, zz);
    }
    bar(-20, 14.6, 10, 14.6, 1.1, 0, 2.2);
    bar(-3.4, 21, -18, 15, 0.34);
    bar(-3.4, 21, 9, 15, 0.34);
    bar(-13, 14.4, -13, 9.6, 0.24);
    o.add(M(new THREE.BoxGeometry(5.2, 2.2, 2.2), -13, 8.6, 0, paint({ lit: 0.36, dark: 0.5 })));
    for (const [lx, ly] of [
      [-20, 15.6],
      [-3.4, 21.6],
      [-9, 13.4],
      [3.4, 15.8],
    ])
      o.add(M(new THREE.SphereGeometry(0.62, 10, 8), lx, ly, 1.6, ly > 21 ? lamp : warm));
    o.position.set(x, 0.4, z);
    o.scale.setScalar(s);
    g.add(o);
  }
  // the quay and what waits on it
  const quay = M(
    new THREE.BoxGeometry(16, 2.4, 60),
    36,
    0.2,
    -100,
    paint({ lit: 0.8, dark: 0.999, glsl: 'if(w.y>1.05&&abs(N.y)<.5)v=.2;' }),
  );
  quay.rotation.y = 0.52;
  g.add(quay);
  // the lighthouse, banded, with a slow beam
  const o = new THREE.Group();
  o.add(
    M(
      new THREE.CylinderGeometry(1.5, 2.5, 15, 24),
      0,
      7.5,
      0,
      paint({ lit: 0.02, dark: 0.16, glsl: 'if(fract(o.y*.2+.1)<.42)v=mix(.62,.42,l);' }),
    ),
    M(new THREE.CylinderGeometry(2.3, 2.3, 0.6, 24), 0, 15.2, 0, steel),
    M(new THREE.CylinderGeometry(1.2, 1.2, 2.2, 16), 0, 16.6, 0, paint({ lit: 0.03, glow: true })),
    M(new THREE.ConeGeometry(1.9, 1.7, 20), 0, 18.5, 0, paint({ lit: 0.42, dark: 0.62 })),
    M(
      new THREE.SphereGeometry(8, 20, 10, 0, 6.3, 0, 1.2),
      0,
      -5.4,
      0,
      paint({ ramp: 2, lit: 0.45, dark: 0.9 }),
    ),
  );
  o.position.set(LIGHT[0], 0.6, LIGHT[1]);
  o.scale.setScalar(0.84);
  g.add(o);
  g.userData.lamp = o.children[2];
}
