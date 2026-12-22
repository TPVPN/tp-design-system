// Synced from tp-web/components/press/skins/newyear.js by packages/press/sync.mjs. Do not edit here.
// New Year: a clock you can walk through stands in the river. It is night around it and already morning inside.
// The minute hand goes round, the 24 lamps light one by one, and at twelve the fireworks open. Motion: things bloom.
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

/** One midnight to the next, in seconds: the hand reaches twelve at NOON, rests, then goes round again. */
const LOOP = 12,
  NOON = 0.4,
  REST = 7.6;
const swept = (t) => ease((((((t - NOON) % LOOP) + LOOP) % LOOP) - REST) / (LOOP - REST));

// Fireworks. shell(i): xy centre (x in half-widths), z size, w the second it opens. Hues are inks of the moon ramp:
// 0 magenta, .25 gold, .5 cream, .75 teal.
const SHELLS = `
const float LOOP=12.;
vec4 shell(int i,int m){ // m: 0 centred, 1 title on the left, 2 upright
  if(i==0)return m==2?vec4(-.50,.52,.36,.4):m==1?vec4(-.06,.62,.44,.4):vec4(-.60,.62,.42,.4);
  if(i==1)return m==2?vec4(.60,.30,.32,.75):m==1?vec4(.84,.56,.36,.75):vec4(.58,.60,.38,.75);
  if(i==2)return m==2?vec4(-.80,-.17,.17,1.1):m==1?vec4(.12,.10,.24,1.1):vec4(.84,.06,.24,1.1);
  if(i==3)return m==2?vec4(.34,.76,.30,3.4):m==1?vec4(-.62,.56,.40,3.4):vec4(.10,.72,.34,3.4);
  if(i==4)return m==2?vec4(.74,-.06,.22,4.8):m==1?vec4(.10,.66,.30,4.8):vec4(-.84,.10,.28,4.8);
  return m==2?vec4(-.40,.30,.34,5.9):m==1?vec4(.62,.72,.36,5.9):vec4(.40,.66,.36,5.9);}
vec2 hues(int i){return i==0?vec2(0.,.75):i==1?vec2(.75,0.):i==2?vec2(.25,0.):i==3?vec2(.75,.25):i==4?vec2(.25,.75):vec2(0.,.25);}
float ray(vec2 d,float n,float r0,float r1,float wd,float seed){float r=length(d);if(r<r0)return 0.;
  float a=atan(d.y,d.x)/6.28318*n+seed,i=mod(floor(a),n),f=abs(fract(a)-.5)*6.28318/n*r,R=r1*(.80+.20*hash(vec2(i+1.,seed*7.+2.)));
  if(length(vec2(r-R,f))<wd*1.25)return 1.;return r<R&&f<wd*(.12+.8*(r-r0)/max(.001,R-r0))?1.:0.;}
`;

// Where the clock stands, 31 m in front of the first camera: across the screen, height, size.
const STAND = {
  tall: [0, -0.4, 0.41],
  side: [0.45, -0.7, 0.78],
  // posters: a larger clock, its foot behind the white bar
  story: [0, -0.6, 0.5],
  poster: [0, -2.3, 0.56],
  square: [0, -2.3, 0.53],
  'wechat-thumb': [0, -0.6, 0.5],
  'wechat-cover': [0.36, -0.7, 0.8],
  'wechat-follow': [0.165, -0.7, 0.62],
  'wechat-divider': [0, -0.4, 0.78],
};
const LIKE = {
  'film-tall': 'story',
  'film-wide': 'side',
  wide: 'side',
  xhs: 'poster',
  print: 'poster',
  'wechat-card': 'poster',
};

/** The x at depth z that a camera shows at `n`, -1..1 across the screen. */
const across = (e, { pos, look }, n, z) => {
  const a = look[0] - pos[0],
    b = look[2] - pos[2],
    k = n * Math.tan(((e.tall ? 29 : 21) * Math.PI) / 180) * (e.vw / e.vh || (e.tall ? 0.5 : 1.7)),
    far = (z - pos[2]) / (b + k * a);
  return pos[0] + far * (a - k * b);
};

const skin = {
  id: 'newyear',
  plates: {
    dawn: {
      sky: ['#120a52', '#2a1290', '#6a17b0', '#c81e96', '#ff5f8f', '#ffb27a'],
      moon: ['#ff3d9a', '#ffc94f', '#fff4d6', '#25cdb8', '#0a7f9c'],
      land: ['#ffd9b0', '#ff6fa6', '#7a24c4', '#2c1494', '#0f0848'],
      sea: ['#ffd9b0', '#ff6fa6', '#8a24b8', '#34159c', '#140a58'],
      obj: ['#fff4d6', '#ffc94f', '#f0803c', '#c01a7c', '#34148c', '#120a4a'],
      type: '#fff6e0',
    },
    night: {
      sky: ['#2f6cf0', '#7fb8ff', '#cfe8ff', '#fff0cc', '#ffd46a', '#ffa04a'],
      moon: ['#ff5436', '#ff8a3c', '#ffd24a', '#ff3d9a', '#fffbe6'],
      land: ['#fff0b8', '#ffc94f', '#ff944a', '#3a5ee0', '#1a2a9c'],
      sea: ['#fff6d0', '#ffd46a', '#8cc0ff', '#3f78f0', '#1c3cc0'],
      obj: ['#fff4d6', '#ffc94f', '#f0803c', '#c01a7c', '#2c1a94', '#120a4a'],
      type: '#1b0f78',
    },
    globe: {
      sky: ['#04696f', '#07827f', '#14a596'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#c01a7c', '#ff6f9c', '#ffc94f', '#ffe9ae', '#ffffff'],
      sea: ['#120a52', '#2a1290', '#4a34d0'],
      obj: ['#ff3d9a', '#ff3d9a'],
      type: '#ffffff',
    },
    route: {
      sky: ['#c0106e', '#e02584', '#ff6a94', '#ffd9a0'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#c0106e', '#ffd9a0'],
      sea: ['#c0106e', '#ffd9a0'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    ink: {
      sky: ['#0e0840', '#2c1a9c', '#6f55f2', '#ffe2a8'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#0e0840', '#6f55f2'],
      sea: ['#0e0840', '#6f55f2'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    china: {
      sky: ['#d2400c', '#ee6114', '#ff9436', '#ffc860', '#fff0c4'],
      moon: ['#fffbe6', '#ffe9ae'],
      land: ['#fff0c4', '#ffb650', '#e0521a', '#92123e', '#3c0838'],
      sea: ['#fff0c4', '#ffb650', '#ee6114', '#a81a40', '#5c0c3c'],
      obj: ['#ffe9ae', '#ff4f9a', '#b01078', '#4a0a4a'],
      type: '#ffffff',
    },
    ai: {
      sky: ['#1a24b4', '#2f48ea', '#7390ff', '#c6d4ff', '#fff0cc'],
      moon: ['#ffffff', '#ffe9ae'],
      land: ['#fff0cc', '#a9bcff', '#4058ec', '#1c1f9c', '#0d0b54'],
      sea: ['#fff0cc', '#a9bcff', '#4058ec', '#1c1f9c', '#121070'],
      obj: ['#fff4d6', '#ffc94f', '#ff3d9a', '#4a14a0'],
      type: '#ffffff',
    },
    game: {
      sky: ['#8c0c70', '#c0187f', '#f04c94', '#ff9fae', '#ffe6bc'],
      moon: ['#fffbe6', '#ffd46a'],
      land: ['#ffe6bc', '#ff8aa8', '#c8207f', '#6a0f78', '#26084c'],
      sea: ['#ffe6bc', '#ff8aa8', '#c8207f', '#6a0f78', '#3a0a60'],
      obj: ['#25cdb8', '#0a7f9c', '#1a0f6a'],
      type: '#ffffff',
    },
    biz: {
      sky: ['#056a74', '#0a8c8c', '#36bfae', '#aeeed8', '#fff4d0'],
      moon: ['#fffbe6', '#ffd46a'],
      land: ['#fff4d0', '#9be6d0', '#149a96', '#0a4f7c', '#0c1f58'],
      sea: ['#fff4d0', '#9be6d0', '#149a96', '#0a5f80', '#0a3a68'],
      obj: ['#fff4d6', '#ffc94f', '#ff3d9a', '#6a0f78'],
      type: '#ffffff',
    },
  },
  flat: { stele: ['#ffe0ec', '#a00d60'], bridge: ['#cdf5ea'] },
  shots: {
    dawn: (p, t, e) => {
      const way = (v) => fly(v, 21, -13, ease(p * 0.5) * 2 * p * 0.6 + t * 0.0009, 7.4, 3.6, 48, 8.6),
        go = way(e),
        [n, y, s] = (e.still && STAND[LIKE[e.format] ?? e.format]) || STAND[e.tall ? 'tall' : 'side'];
      return land(e, {
        plate: 'dawn',
        mood: 2,
        ...go,
        moon: [n, 9, e.tall ? 0.2 : 0.3], // no moon tonight: this is where the water lights up
        near: Math.min(24, go.pos[2] + 10 - 3), // the title stays in front of the clock while we fly up to it
        thing: 'clock',
        at: [across(e, way({ ...e, mouse: { x: 0, y: 0 } }), n, -10), y, -10],
        turn: 0.2,
        size: s,
      });
    },
    night: (p, t, e) =>
      land(e, {
        plate: 'night',
        mood: 1,
        ...fly(e, -16, -30, p, 9, 5.6, 48, 9.6),
        moon: e.tall ? [0, mix(-0.1, 0.12, ease(p * 1.3)), 0.34] : [0, mix(-0.12, 0.14, ease(p * 1.3)), 0.44],
        near: 34,
      }),
  },
  sky: `${SHELLS}
  vec2 heaven(vec2 q,float y,float v){if(uMood<.5)return vec2(v,0.);int m=uAsp<1.1?2:moon.z>.25?1:0;bool late=uMood<1.5;float glow=0.;
    for(int i=0;i<6;i++){if(late&&i!=1&&i!=3)continue;vec4 s=shell(i,m);vec2 c=vec2(s.x*uAsp,s.y),d=q-c,h=late?vec2(.75,.5):hues(i);float a=mod(uT-s.w,LOOP),R=s.z;
      if(a>LOOP-1.15){float k=1.-(LOOP-a)/1.15;k=1.-(1.-k)*(1.-k);float y1=mix(hz,c.y,k),x=d.x+.05*(1.-k); // it climbs
        if(abs(x)<.007+.012*smoothstep(y1-.16,y1,q.y)&&q.y<y1&&q.y>y1-.20*(1.-k*.6))return vec2(late?.5:.35,1.);continue;}
      if(a>5.2)continue;
      float g=1.-exp(-2.7*a),fall=.10*a*a*.42,gone=smoothstep(1.9,5.,a);
      d.y+=fall*.35;float r=length(d);d.y+=fall*(r/R)*(r/R)*.6; // it opens, then hangs and sinks
      float wd=max(R*(m==2?.034:.044)*(1.-gone*.75),fwidth(q.y)*.7);
      if(ray(d,15.,R*g*(.30+.62*gone),R*g,wd,float(i)*.37)>.5)return vec2(h.x,1.);
      if(a<3.4&&ray(d,9.,R*g*(.10+.45*gone),R*g*.50,wd*1.05,float(i)*.61+.2)>.5)return vec2(h.y,1.);
      if(length(d)<R*.085*(1.-smoothstep(.5,1.6,a)))return vec2(.5,1.);
      glow+=exp(-dot(d,d)/(R*R*.55))*(.10+.20*exp(-a*1.6))*(1.-gone);}
    return vec2(late?v:min(.93,v*.96+glow),0.);}`,
  moon: `float face(vec2 m,float cr){return uMood>.5&&uMood<1.5?.10+.38*smoothstep(-.3,-1.1,m.y):cr;}`,
  // Broken light: the clock's morning and the shells above, lying on the water.
  water: `${SHELLS}
  vec2 river(vec3 w,vec2 s,float v,float d){if(uMood<1.5)return vec2(v,0.);int m=uAsp<1.1?2:moon.z>.25?1:0;
    float r=noise(vec2(w.x*.42,w.z*1.7+uT*.55))*.62+noise(vec2(w.x*1.3-uT*.25,w.z*4.2))*.38,n=clamp(1.-d/75.,0.,1.);
    float x=(s.x-moon.x)*uAsp;float k=exp(-x*x/(.05+.05*n));if(r>mix(1.05,.44,k))return vec2(r>.60?.5:.25,1.);
    for(int i=0;i<3;i++){vec4 b=shell(i,m);float a=mod(uT-b.w,LOOP),x=(s.x-b.x)*uAsp;if(a>4.5)continue;
      if(r>mix(1.05,.50,exp(-x*x/(.012+.03*n))*(1.-smoothstep(2.,4.5,a))))return vec2(hues(i).x,1.);}
    return vec2(v,0.);}`,
  // The hills facing us catch each shell as it opens.
  ground: `vec2 earth(vec3 w,vec3 N,float v,float d){if(uMood<.5)return vec2(v,0.);
    if(uMood<1.5){float h=smoothstep(.4,8.5,w.y+1.6*(noise(w.xz*.7)-.5)+2.*(dot(N,normalize(vec3(.1,.8,-.5)))-.5)); // first light finds the tops
      return vec2(mix(.93,.24,h)*exp(-max(0.,d-26.)*.017),0.);}
    float a=mod(uT-.4,12.),f=.35+.65*exp(-a*.7);return vec2(v-.22*f*smoothstep(.1,.9,dot(N,normalize(vec3(.1,.5,-.8))))*smoothstep(1.,8.,w.y),0.);}`,
  things: {
    clock: ({ THREE, g, M, paint }) => {
      const gold = paint({ lit: 0.06, dark: 0.56 }),
        body = paint({ lit: 0.74, dark: 0.98 }),
        R = 10,
        r = 7.5,
        o = new THREE.Group();
      o.position.y = R + 0.3;
      g.add(o);
      const add = (...a) => {
        const m = M(...a);
        o.add(m);
        return m;
      };
      const ring = new THREE.Shape().absarc(0, 0, R, 0, Math.PI * 2, false);
      ring.holes.push(new THREE.Path().absarc(0, 0, r, 0, Math.PI * 2, true));
      add(
        new THREE.ExtrudeGeometry(ring, { depth: 1.6, bevelEnabled: false, curveSegments: 72 }),
        0,
        0,
        -0.8,
        body,
      );
      add(new THREE.TorusGeometry(R, 0.55, 12, 96), 0, 0, 0.5, gold);
      add(new THREE.TorusGeometry(r, 0.34, 10, 96), 0, 0, 0.8, gold);
      // the morning inside
      add(
        new THREE.CircleGeometry(r, 72),
        0,
        0,
        0,
        paint({
          ramp: 1,
          glow: true,
          glsl: `float hy=-2.6,y=o.y-hy;v=.34+.56*smoothstep(0.,8.6,y+.6*(fbm(vec2(o.x*.35+uT*.03,o.y*1.3))-.5));
            float s=length(o.xy-vec2(0.,hy+.9));if(s<2.5)v=.10;
            float m=2.6*smoothstep(1.4,6.,abs(o.x+.3))*(.55+.7*noise(vec2(o.x*.9+4.,2.)))+.25;
            if(y<m)v=.80+.19*smoothstep(0.,2.6,y);
            if(y<0.){float k=noise(vec2(o.x*.7,o.y*3.4+uT*.5));v=.76+.16*smoothstep(0.,-4.,y);if(k*exp(-o.x*o.x*.12)>.36)v=.26;}`,
        }),
      );
      // 24 lamps, one for each hour of the world; they light as the hand passes
      const lamp = (geo, n, off, z) => {
        const m = new THREE.InstancedMesh(
          geo,
          paint({
            glow: true,
            instanced: true,
            u: { uAt: { value: 1 } },
            glsl: `v=(id*2.+${off}.)/24.<=uAt+.001?.02+.16*step(.5,${off}.):.62;`,
          }),
          n,
        );
        // paint() has no slot for a new uniform, so it is declared here
        m.material.fragmentShader = m.material.fragmentShader.replace(
          'uniform vec3 sun;',
          'uniform vec3 sun;uniform float uAt;',
        );
        const Q = new THREE.Matrix4();
        for (let i = 0; i < n; i++) {
          const a = -((i * 2 + off) / 24) * Math.PI * 2;
          m.setMatrixAt(
            i,
            Q.makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(0, (R + r) / 2, z)),
          );
        }
        o.add(m);
        return m;
      };
      const big = lamp(new THREE.BoxGeometry(0.72, 1.5, 0.5), 12, 0, 0.9),
        small = lamp(new THREE.SphereGeometry(0.36, 10, 8), 12, 1, 0.9);
      // hands: hour in magenta, minute in ink
      const hand = (w, h, tail, z, m) => {
        const s = new THREE.Shape();
        s.moveTo(-w * 0.35, -tail);
        s.lineTo(w * 0.35, -tail);
        s.lineTo(w * 0.5, h * 0.72);
        s.lineTo(0, h);
        s.lineTo(-w * 0.5, h * 0.72);
        return add(new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }), 0, 0, z, m);
      };
      hand(1.9, 4.7, 0.9, 0.5, paint({ lit: 0.6, glow: true }));
      const minute = hand(0.95, 6.9, 1.6, 1, paint({ lit: 0.99, glow: true }));
      add(new THREE.SphereGeometry(0.85, 18, 12), 0, 0, 1.2, gold);
      // it stands on two steps
      g.add(
        M(new THREE.BoxGeometry(12.4, 1.3, 5), 0, 1.4, 0, body),
        M(new THREE.BoxGeometry(12.6, 0.35, 5.2), 0, 2.1, 0, gold),
      );
      g.add(
        M(new THREE.BoxGeometry(16, 1.2, 7), 0, 0.5, 0, body),
        M(new THREE.BoxGeometry(16.2, 0.3, 7.2), 0, 1.1, 0, gold),
      );
      g.userData = { minute, lamps: [big, small] };
    },
  },
  move: {
    clock: (g, t) => {
      const k = swept(t),
        { minute, lamps } = g.userData;
      minute.rotation.z = -k * Math.PI * 2;
      for (const m of lamps) m.material.uniforms.uAt.value = k > 0 ? k : 1;
    },
  },
  // What is left of the shells drifts down, sparse, behind the title.
  air: `float spark(vec2 q,float s,float sp,float r,float k){q+=vec2(uDrift.x+sin(uT*.3+q.y*2.4+k)*.06,uDrift.y+uT*sp);
      vec2 g=q*s,c=floor(g),f=fract(g)-.5;float h=hash(c+k*13.);if(h>uGain*.30)return 0.;
      vec2 o=(vec2(hash(c+k+3.1),hash(c+k+9.7))-.5)*.6;f-=o;f.y*=.55;return step(length(f),max(r*s,uPx*s*.8));}
    vec3 air(vec2 q){if(uMood<.5)return vec3(0.,-1.,0.);float c=uMood>1.5?.25:.5;
      if(spark(q,2.7,.050,.012,1.)>.5)return vec3(c,1.,0.);if(spark(q,4.6,.034,.007,2.)>.5)return vec3(uMood>1.5?.5:.75,1.,0.);
      return vec3(0.,-1.,0.);}`,
  // The film opens a moment before midnight.
  formats: {
    story: { title: { size: 0.285, y: 0.365, lines: 2 }, bird: [0.85, 0.63] },
    'film-tall': { title: { size: 0.285, y: 0.365, lines: 2 } },
    xhs: { title: { size: 0.262, y: 0.325, lines: 2 }, bird: [0.82, 0.62] },
    print: { title: { size: 0.262, y: 0.32, lines: 2 }, bird: [0.82, 0.62] },
    'wechat-card': { title: { size: 0.262, y: 0.33, lines: 2 }, bird: [0.82, 0.625] },
    square: { title: { size: 0.2, y: 0.335, lines: 2 }, bird: [0.78, 0.63] },
    wide: { bird: [0.478, 0.645] },
    'wechat-cover': { bird: [0.482, 0.7] },
    'wechat-follow': { title: { size: 0.132, y: 0.38, lines: 2, align: 'left', x: 0.05 } },
    'wechat-thumb': { title: { size: 0.235, y: 0.28, lines: 2 }, tilt: 4, air: 0.4 },
    'wechat-divider': { bird: [0.64, 0.4], air: 0.08 },
  },
  film: (t, T, e) => {
    const k = ease((t - 2) / (T - 3.4)),
      hover = 0.006 * Math.sin(t * 2.1);
    return {
      t: t + 11,
      // the swallow passes before the open door and stays beside it
      bird: e.tall
        ? [mix(-0.12, 0.85, k), 0.63 - 0.05 * Math.sin(k * Math.PI) + hover, t * 9, 1]
        : [mix(0.3, 0.46, k), mix(-0.08, 0.645, k) + hover, t * 9, 1],
    };
  },
};
export default skin;
