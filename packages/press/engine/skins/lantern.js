// Synced from tp-web/components/press/skins/lantern.js by packages/press/sync.mjs. Do not edit here.
// Lantern Festival: a full moon far too large climbs off the ridge, lamps come down the river, and one lotus
// lamp with a turning drum stands in the middle. Motion: things rise, slowly.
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

/** Where the moon stands when it has risen: [x, y, radius]. On tall pictures it is large enough to hold the title. */
const HELD = {
  story: [0, 0.27, 0.665],
  'film-tall': [0, 0.27, 0.665],
  xhs: [0, 0.34, 0.79],
  'wechat-card': [0, 0.33, 0.79],
  print: [0, 0.35, 0.77],
  square: [0, 0.29, 0.84],
  'wechat-thumb': [0, 0.2, 0.86],
  'wechat-follow': [0.13, 0.2, 0.66],
  'wechat-divider': [0, -0.02, 0.86],
};
const moonOf = (e) =>
  HELD[e.format] ?? (e.tall ? [0, 0.31, Math.min(0.66, (1.26 * e.vw) / e.vh)] : [0.45, 0.18, 0.7]);
/** The great lamp stands here; the ridges behind it are low, which leaves the title a clean sky. */
const LAMP = [river(-94) + 2, 0, -94];
/** The first world. `up` 0..1 is how far the moon has climbed. */
const dawn = (p, t, e, up = 1) => {
  const [mx, my, mr] = moonOf(e),
    strip = e.vw / e.vh > 4,
    fov = strip ? 12 : e.tall ? 58 : 42,
    T = Math.tan((fov * Math.PI) / 360),
    k = ease(p * 0.5) * 2 * p * 0.6 + t * 0.0009,
    z = -36 - 34 * k,
    x = river(z),
    y = strip ? 9.6 : mix(8.6, 5.4, k);
  // turn until the lamp stands in its place, then follow the river towards it
  const at = strip || e.tall ? 0 : e.format === 'wechat-follow' ? 0.11 : 0.27,
    yaw = Math.atan2(LAMP[0] - x, z - LAMP[2]) - Math.atan((at * T * e.vw) / e.vh),
    pitch = (strip ? 0.55 : e.format === 'wechat-thumb' ? 0.4 : e.tall ? 0.29 : 0.2) * T;
  return land(e, {
    plate: e.tall ? 'held' : 'dawn',
    fov,
    pos: [x + e.mouse.x * 1.1, y - e.mouse.y * 0.35, z],
    look: [x + Math.sin(yaw) * 48 + e.mouse.x * 2.2, y + pitch * 48, z - Math.cos(yaw) * 48],
    tilt: 0,
    moon: [mx, my - (1 - up) * (my + 0.35 + mr) + p * 0.16, mr],
    near: 0,
    thing: strip ? null : 'lotus',
    at: LAMP,
    size: e.tall ? (e.vh > e.vw * 1.6 ? 1.04 : 0.98) : e.format === 'wechat-follow' ? 1.2 : 1.42,
    mood: e.side ? 0.2 : 0,
    also: 'fleet',
  });
};

const skin = {
  id: 'lantern',
  formats: {
    story: { title: { size: 0.32, y: 0.362, lines: 2 } },
    'film-tall': { title: { size: 0.32, y: 0.362, lines: 2 } },
    xhs: { title: { size: 0.28, y: 0.325, lines: 2 } },
    'wechat-card': { title: { size: 0.28, y: 0.33, lines: 2 } },
    print: { title: { size: 0.285, y: 0.32, lines: 2 } },
    square: { title: { size: 0.205, y: 0.345, lines: 2 } },
    'wechat-thumb': { title: { size: 0.25, y: 0.385, lines: 2 } },
  },
  flat: { stele: ['#ffd9a3', '#6b1050'], bridge: ['#d3e0ff'] },
  plates: {
    dawn: {
      sky: ['#25093f', '#4a1064', '#7d1f72', '#b83a72', '#ff8f5e'],
      moon: ['#fffdf2', '#e3eaff', '#b7c4f2'],
      land: ['#f3b7cf', '#9a86d8', '#2f8294', '#134c66', '#0b1f42'],
      sea: ['#f6f2ff', '#b7a4f0', '#7a3fa6', '#471a70', '#260b48'],
      obj: ['#fff6cf', '#ffc53d', '#ff7a1c', '#d92b3c', '#6a0f3f'],
      type: '#fff6dc',
    },
    held: {
      sky: ['#25093f', '#4a1064', '#7d1f72', '#b83a72', '#ff8f5e'],
      moon: ['#fffdf2', '#e3eaff', '#b7c4f2'],
      land: ['#f3b7cf', '#9a86d8', '#2f8294', '#134c66', '#0b1f42'],
      sea: ['#f6f2ff', '#b7a4f0', '#7a3fa6', '#471a70', '#260b48'],
      obj: ['#fff6cf', '#ffc53d', '#ff7a1c', '#d92b3c', '#6a0f3f'],
      type: '#5c0d4c',
    },
    night: {
      sky: ['#06182b', '#0b3049', '#176078', '#5fa9a6', '#ffc58a'],
      moon: ['#fffdf2', '#e3eaff', '#b7c4f2'],
      land: ['#a9d8d2', '#4b9aa3', '#175a72', '#0b3049', '#06182b'],
      sea: ['#fff1cf', '#7fc4c0', '#1f6a80', '#0d3a54', '#071d31'],
      obj: ['#fff6cf', '#ffc53d', '#ff7a1c', '#d92b3c', '#6a0f3f'],
      type: '#fff6dc',
    },
    globe: {
      sky: ['#d9480a', '#ea5a10', '#ff8a2e'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#8a2a7c', '#e0567a', '#ffb648', '#ffe9ab', '#ffffff'],
      sea: ['#2c0a4a', '#4a1064', '#7d2a86'],
      obj: ['#fff0a8', '#fff0a8'],
      type: '#ffffff',
    },
    route: {
      sky: ['#0e3f58', '#17657c', '#3fa3a8', '#ffd59a'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#0e3f58', '#ffd59a'],
      sea: ['#0e3f58', '#ffd59a'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    ink: {
      sky: ['#25093f', '#6a1a86', '#c95cc0', '#ffd9ee'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#25093f', '#c95cc0'],
      sea: ['#25093f', '#c95cc0'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    china: {
      sky: ['#8f0f48', '#c42458', '#ef5f62', '#ffb07c', '#ffe8c4'],
      moon: ['#fffdf2', '#ffe9b8'],
      land: ['#ffe8d8', '#ffab9a', '#d8405e', '#8a1250', '#430a40'],
      sea: ['#ffe8c4', '#ff9f7e', '#d83a5c', '#8a1250', '#560d48'],
      obj: ['#fff6cf', '#ffc53d', '#ff7a1c', '#8a1250', '#430a40'],
      type: '#ffffff',
    },
    ai: {
      sky: ['#2438a4', '#4664dc', '#8eabfa', '#d5e2ff', '#fff4dc'],
      moon: ['#fffdf2', '#ffe9b8'],
      land: ['#ffffff', '#c4d4ff', '#5c7ce8', '#26389c', '#121a5c'],
      sea: ['#fff4dc', '#b4c8ff', '#5c7ce8', '#26389c', '#182470'],
      obj: ['#fff6cf', '#ffc53d', '#ff7a1c', '#8a1f7a', '#3a0f60'],
      type: '#ffffff',
    },
    game: {
      sky: ['#054648', '#0b716c', '#3cb39a', '#b6ecc6', '#fff4c8'],
      moon: ['#fffdf2', '#ffe9b8'],
      land: ['#f2ffe4', '#a4e4c4', '#2b9c8c', '#0a585a', '#06303c'],
      sea: ['#fff4c8', '#8adcb8', '#1c8a80', '#0a585a', '#063c44'],
      obj: ['#fff6cf', '#ffc53d', '#ff7a1c', '#d92b3c', '#6a0f3f'],
      type: '#ffffff',
    },
    ember: {
      sky: ['#0e3f58', '#17657c', '#3fa3a8', '#a6dcc8', '#ffe3b0'],
      moon: ['#fffdf2', '#ffe9b8'],
      land: ['#ffe3b0', '#8fd0bf', '#2f8294', '#134c66', '#0b1f42'],
      sea: ['#ffe3b0', '#7cc4c0', '#2f8294', '#134c66', '#0b2a4a'],
      obj: ['#fff6cf', '#ffc53d', '#ff7a1c', '#d92b3c'],
      type: '#ffffff',
    },
    biz: {
      sky: ['#c4410a', '#ea6a14', '#ff9f38', '#ffd688', '#fff4d4'],
      moon: ['#fffdf2', '#ffe9b8'],
      land: ['#fff0cc', '#ffbd78', '#d85a4c', '#8a1f66', '#3a0d50'],
      sea: ['#fff4d4', '#ffbe6a', '#ea6a2c', '#a02c5c', '#5a1460'],
      obj: ['#e8466c', '#b02468', '#7a1a66', '#3a0d50'],
      type: '#ffffff',
    },
  },
  shots: {
    dawn,
    /** The film's first world: the moon climbs with `p`. */
    rise: (p, t, e) => dawn(0.12 * p, t, e, ease(p * 2.3)),
    night: (p, t, e) =>
      land(e, {
        plate: 'night',
        mood: 1,
        ...fly(e, -14, -26, p, 13, 10, 48, e.tall ? 9 : 10),
        moon: e.tall ? [0, mix(0.85, 0.88, ease(p)), 0.095] : [0, mix(0.7, 0.73, ease(p)), 0.19],
        near: 26,
        also: 'fleet',
      }),
  },
  // A ring of moonlight; after midnight a few stars.
  sky: `vec2 heaven(vec2 q,float y,float v){
    float d=length(q-vec2(moon.x*uAsp,moon.y))/moon.z;
    if(uMood<.5){v=v*.86-.05;v+=.2*smoothstep(.05,.0,abs(d-1.13));return vec2(clamp(v,0.,1.),0.);}
    v=v*.8-.06;v+=.55*exp(-(d-1.)*1.5)*step(1.,d);
    vec2 g=q*9.,c=floor(g);float h=hash(c+5.);vec2 o=fract(g)-.5-.6*(vec2(hash(c+1.7),hash(c+8.3))-.5);
    if(h>.86&&y>.3&&d>1.9&&dot(o,o)<.004)return vec2(.0,1.);
    return vec2(clamp(v,0.,1.),0.);}`,
  // Pale seas on the moon, light enough to read a title on.
  moon: `float face(vec2 m,float cr){float a=smoothstep(.47,.6,fbm(m*1.9+vec2(4.6,1.3)))*.42;
    float rim=smoothstep(.62,1.,length(m-vec2(-.2,.22)))*.42;return clamp(a+rim,0.,.95);}`,
  // Lamps are lit along the foot of the hills.
  ground: `vec2 earth(vec3 w,vec3 N,float v,float d){v=clamp(v*1.12+.06,0.,.80+.12*noise(w.xz*vec2(.9,.5)));
    vec2 g=w.xz*vec2(1.,.62),c=floor(g);float h=hash(c+7.);vec2 f=(fract(g)-.5)*vec2(1.,1.6);
    if(h>.55&&noise(c*.21+3.)>(uMood>.5?.6:.74)&&w.y<2.6&&w.y>.1&&dot(f,f)<.085&&d>36.)return vec2(h>.8?.12:.34,4.);
    return vec2(v,0.);}`,
  // Dark water with one narrow road of moonlight, so that the lamps are what glows.
  water: `vec2 river(vec3 w,vec2 s,float v,float d){float far=clamp(d/80.,0.,1.);
    float r=noise(vec2(w.x*.55,w.z*2.2+uT*.7))*.6+noise(vec2(w.x*1.7-uT*.3,w.z*5.))*.4;
    v=mix(1.,.36,pow(far,.6))+(r-.5)*.5*(1.-far*.5);
    float g=exp(-pow((s.x-moon.x)*uAsp/(min(moon.z,.42)*(.5+.6*(1.-far))),2.));
    v-=g*smoothstep(.40,.62,r+g*.16)*.72;return vec2(clamp(v,0.,1.),0.);}`,
  // Paper lamps climb the sky: three sizes, never many.
  air: `float lamp(vec2 q,vec2 c,float s,out float v){vec2 m=(q-c)/s;v=0.;if(abs(m.x)>.8||abs(m.y)>1.05)return 0.;
      float w=mix(.4,.66,smoothstep(-.9,.35,m.y))*sqrt(max(0.,1.-pow(max(0.,(m.y-.3)/.7),2.6)));
      if(abs(m.x)>w||m.y<-.9)return 0.;v=m.y<-.74?.72:mix(.10,.62,smoothstep(-.8,.95,m.y+.35*abs(m.x)));return 1.;}
    vec3 put(vec2 q,vec4 a){if(a.z>0.){float y=mod(a.y+1.25+(uT-2.)*a.w+(uDrift.y+.43)*a.z*5.,2.5)-1.25;
        float v;if(lamp(q,vec2(a.x*uAsp+.012*sin(uT*.5+a.z*90.)+uDrift.x*a.z*3.,y),a.z,v)>.5)return vec3(v,4.,0.);}return vec3(0.,-1.,0.);}
    vec3 air(vec2 q){vec4 L[8];
      if(uAsp<1.1){L[0]=vec4(.80,-.40,.066,.014);L[1]=vec4(-.58,-.33,.042,.010);L[2]=vec4(-.76,-.21,.024,.007);L[3]=vec4(.66,-.20,.022,.006);
        L[4]=vec4(-.30,.945,.03,.006);L[5]=vec4(-.17,.915,.018,.004);L[6]=vec4(-.78,-.62,.058,.012);L[7]=vec4(0.);}
      else if(uAsp>4.){L[0]=vec4(.27,.30,.32,0.);L[1]=vec4(.33,-.12,.17,0.);L[2]=vec4(-.34,.08,.27,0.);L[3]=vec4(-.395,.50,.15,0.);}
      else{L[0]=vec4(.90,.10,.095,.03);L[1]=vec4(.80,-.06,.05,.02);L[2]=vec4(-.07,.60,.055,.022);L[3]=vec4(-.005,.49,.028,.014);
        L[4]=vec4(-.125,.45,.022,.012);L[5]=vec4(.95,-.14,.026,.014);L[6]=vec4(-.86,-.30,.085,.028);L[7]=vec4(-.80,.0,.034,.016);
        if(uMood>.1&&uMood<.5)L[6].z=L[7].z=0.;}
      if(uMood>.5){L[2].x-=.42;L[3].x-=.42;L[4].x-=.42;L[5].x-=uAsp<1.1?.42:0.;}
      int n=uGain<.9?4:8;for(int i=0;i<8;i++){if(i>=n)break;vec3 a=put(q,L[i]);if(a.y>0.)return a;}
      return vec3(0.,-1.,0.);}`,
  things: { lotus, fleet },
  move: {
    lotus: (g, t) => {
      g.position.y = 0.12 * Math.sin(t * 0.8);
      g.userData.drum.rotation.y = 2.95 + t * 0.2;
    },
    fleet: (g, t, press) => g.userData.sail(t, press),
  },
  film: (t, T, e, base) => {
    const [x, , f, face] = base.bird;
    return {
      shot: 'rise',
      p: t / T,
      title: { show: ease((t - 2.1) / 1.4), y: (1 - ease((t - 1.9) / 1.8)) * 0.05 },
      // on tall pictures it passes under the title; on wide ones it comes in over the ridge and stays before the moon
      bird: e.tall
        ? [x, 0.6 - 0.015 * Math.sin(t * 1.3), f, face]
        : [
            0.76 + 0.36 * (1 - Math.min(1, Math.max(0, (t - 2) / 5))) ** 2.4,
            0.33 - 0.012 * Math.sin(t * 1.3),
            f,
            -face,
          ],
    };
  },
};
export default skin;

/** A lotus as one mesh. Rings of petals: [count, start radius, length, half width, angle at the foot, angle at the tip]. */
function lotusGeometry(THREE, rings, nu = 4, nv = 7) {
  const pos = [],
    uv = [],
    idx = [];
  rings.forEach(([n, r0, L, W, a0, a1], ring) => {
    for (let i = 0; i < n; i++) {
      const yaw = ((i + ring * 0.5) / n) * Math.PI * 2,
        c = Math.cos(yaw),
        s = Math.sin(yaw),
        from = pos.length / 3;
      let r = r0,
        y = 0;
      for (let b = 0; b <= nv; b++) {
        const v = b / nv,
          a = mix(a0, a1, v ** 1.2);
        if (b) {
          r += (L / nv) * Math.cos(a);
          y += (L / nv) * Math.sin(a);
        }
        const w = W * Math.sin(Math.PI * (0.16 + 0.84 * v)) ** 0.72;
        for (let k = 0; k <= nu; k++) {
          const u = (k / nu) * 2 - 1,
            cup = 0.34 * w * u * u,
            R = r - cup * Math.sin(a),
            Y = y + cup * Math.cos(a);
          pos.push(R * c - w * u * s, Y, R * s + w * u * c);
          uv.push(k / nu, v);
          if (b && k) {
            const q = from + b * (nu + 1) + k;
            idx.push(q, q - 1, q - nu - 2, q, q - nu - 2, q - nu - 1);
          }
        }
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Swallows round the paper drum, drawn once. */
function swallows(THREE) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, 384, 96);
  x.fillStyle = '#fff';
  for (let i = 0; i < 3; i++) {
    x.save();
    x.translate(64 + i * 128, [62, 60, 64][i]);
    x.rotate([-0.1, 0.06, -0.2][i]);
    x.scale(1.42, 1.42);
    x.beginPath(); // body and head
    x.moveTo(-20, 0);
    x.quadraticCurveTo(0, -8, 18, -9);
    x.quadraticCurveTo(28, -9, 30, -4);
    x.lineTo(38, -1);
    x.lineTo(29, 2);
    x.quadraticCurveTo(12, 10, -20, 4);
    x.fill();
    x.beginPath(); // wings, swept back
    x.moveTo(17, -7);
    x.quadraticCurveTo(12, -28, -8, -42);
    x.quadraticCurveTo(-2, -22, 0, -5);
    x.fill();
    x.beginPath();
    x.moveTo(6, -5);
    x.quadraticCurveTo(-8, -22, -32, -30);
    x.quadraticCurveTo(-18, -14, -12, -2);
    x.fill();
    x.beginPath(); // forked tail
    x.moveTo(-14, -4);
    x.lineTo(-46, -13);
    x.lineTo(-27, 0);
    x.lineTo(-44, 14);
    x.lineTo(-12, 5);
    x.fill();
    x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.generateMipmaps = false;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  return t;
}

const PETAL = `float e=abs(q.x-.5)*2.;v=mix(.16,.66,smoothstep(.05,1.,q.y))+.16*(.5-l);
  if(e>.84&&q.y>.12)v=.05;`;

function lotus({ THREE, g, M, paint, mat }) {
  const add = (...a) => g.add(M(...a));
  const two = { side: THREE.DoubleSide };
  // three rings of petals, lit from the heart
  add(
    lotusGeometry(THREE, [[10, 3.6, 6.2, 1.95, 0.05, 0.75]], 6, 10),
    0,
    0.3,
    0,
    paint({ ...two, glsl: PETAL + 'v+=.07;' }),
  );
  add(lotusGeometry(THREE, [[9, 3.3, 5.6, 1.8, 0.5, 1.2]], 6, 10), 0, 0.5, 0, paint({ ...two, glsl: PETAL }));
  add(
    lotusGeometry(THREE, [[9, 3.2, 4.2, 1.5, 0.95, 1.5]], 6, 10),
    0,
    0.6,
    0,
    paint({ ...two, glsl: PETAL + 'v-=.08;' }),
  );
  add(new THREE.CylinderGeometry(4.2, 3.4, 0.9, 32), 0, 0.3, 0, paint({ lit: 0.7, dark: 0.98 }));
  // the drum: paper with a lamp inside, swallows go round on it
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(3.5, 3.5, 5.4, 48, 1, true),
    mat(
      'varying vec2 q;varying float d;void main(){q=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
      `varying vec2 q;varying float d;uniform float near;uniform sampler2D birds;void main(){
        float v=.06+.34*pow(abs(q.y-.46)*2.,1.6);if(texture2D(birds,vec2(q.x,clamp(q.y*1.12-.02,0.,1.))).r>.5)v=.88;
        gl_FragColor=ink(4,v,step(d,near));}`,
      { birds: { value: swallows(THREE) } },
    ),
  );
  drum.position.y = 6.4;
  g.add(drum);
  g.userData.drum = drum;
  const red = paint({ lit: 0.56, dark: 0.95 }),
    gold = paint({ lit: 0.08, dark: 0.42 });
  for (let i = 0; i < 4; i++) {
    const a = ((i + 0.5) / 4) * Math.PI * 2;
    add(new THREE.CylinderGeometry(0.15, 0.15, 5.6, 6), Math.cos(a) * 3.65, 6.4, Math.sin(a) * 3.65, red);
  }
  const ring = (r, t, y, m) => add(new THREE.TorusGeometry(r, t, 8, 48).rotateX(Math.PI / 2), 0, y, 0, m);
  ring(3.65, 0.32, 3.8, gold);
  ring(3.65, 0.32, 9.1, gold);
  // a roof with lifted eaves
  const roof = new THREE.LatheGeometry(
    [
      [5, -0.1],
      [5.1, 0.25],
      [4, 0.6],
      [2.6, 1.3],
      [1.3, 2.1],
      [0.6, 2.6],
      [0.5, 2.9],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    48,
  );
  const v = roof.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      z = v.getZ(i),
      r = Math.hypot(x, z),
      k = ((Math.abs(Math.cos(3 * Math.atan2(z, x) + 0.9)) - 0.1) / 0.9) ** 5 * (r / 5) ** 3; // six corners turn up
    v.setXYZ(i, x * (1 + 0.22 * k), v.getY(i) + 1.25 * k, z * (1 + 0.22 * k));
  }
  roof.computeVertexNormals();
  add(roof, 0, 9.2, 0, paint({ lit: 0.55, dark: 0.98, side: THREE.DoubleSide }));
  add(new THREE.SphereGeometry(0.72, 16, 12), 0, 12.6, 0, gold);
  // its light on the water
  add(
    new THREE.PlaneGeometry(11, 15).rotateX(-Math.PI / 2),
    0,
    0.1,
    8,
    paint({
      glow: true,
      glsl: `float a=1.-q.y,x=abs(q.x-.5)*2.;float n=noise(vec2(w.x*.7,w.z*2.4+uT*.9));
        if(n<.24+.55*a+.5*x*x)discard;v=.14+.42*a+.15*x;`,
    }),
  );
}

/** Lotus lamps and paper boats on the river, in small companies: many far, some between, a few near. */
function fleet({ THREE, g, rnd, paint }) {
  const N = 132;
  const boats = [];
  for (let i = 0; i < N; i++) {
    const co = Math.floor(i / 4), // four to a company
      s = rnd(co, 1, 41);
    boats.push({
      z: -112 + 126 * ((co * 0.382) % 1) + (rnd(i, 2, 41) - 0.5) * 7,
      x: (rnd(co, 3, 41) - 0.5) * 9 + (rnd(i, 4, 41) - 0.5) * 4.6,
      s: (s > 0.8 ? 0.95 : s > 0.45 ? 0.62 : 0.4) * (0.8 + 0.4 * rnd(i, 5, 41)),
      a: rnd(i, 6, 41) * 6,
      paper: i % 5 === 2,
    });
  }
  const flower = new THREE.InstancedMesh(
    lotusGeometry(
      THREE,
      [
        [7, 0.3, 1.3, 0.62, 0.35, 1.15],
        [5, 0.2, 1.25, 0.5, 1, 1.5],
      ],
      2,
      5,
    ),
    paint({
      instanced: true,
      side: THREE.DoubleSide,
      glsl: `v=mix(.04,.56,smoothstep(.1,1.,q.y))+.12*(.5-l);if(mod(id,3.)<.5)v+=.12;`,
    }),
    N,
  );
  const P = {
    bow: [-1.7, 1, 0],
    stern: [1.7, 1, 0],
    a: [-0.8, 0, 0],
    b: [0.8, 0, 0],
    l: [0, 0.62, 0.72],
    r: [0, 0.62, -0.72],
    top: [0, 1.75, 0],
    f: [-0.95, 0.7, 0],
    h: [0.95, 0.7, 0],
  };
  const tri = 'bow a l,a b l,b stern l,bow r a,a r b,b r stern,f l top,l h top,f top r,r top h'
    .split(',')
    .flatMap((s) => s.split(' ').flatMap((k) => P[k]));
  const fold = new THREE.BufferGeometry();
  fold.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
  fold.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((tri.length / 3) * 2).fill(0), 2));
  fold.computeVertexNormals();
  const paper = new THREE.InstancedMesh(
    fold,
    paint({
      instanced: true,
      side: THREE.DoubleSide,
      glsl: 'v=o.y>.72&&abs(o.x)<.95?.02+.2*(1.-l):.10+.42*(1.-l);',
    }),
    N,
  );
  const glow = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5),
    paint({
      instanced: true,
      glow: true,
      glsl: `float a=1.-q.y;float n=noise(vec2(w.x*1.3+id,w.z*3.4+uT*1.1));if(n<.12+.72*a+1.1*abs(q.x-.5))discard;v=.2+.42*a;`,
    }),
    N,
  );
  g.add(glow, flower, paper);
  const M4 = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Euler(),
    at = new THREE.Vector3(),
    S = new THREE.Vector3();
  g.userData.sail = (t, press) => {
    const night = press.mood.value > 0.5,
      hero = press.things.lotus,
      n = night ? N : 72;
    let f = 0,
      b = 0;
    for (let i = 0; i < n; i++) {
      const o = boats[i],
        from = night ? -112 : -146,
        z = ((((o.z + (night ? -1.1 : 0.9) * t + 112) % 126) + 126) % 126) + from;
      let x = o.x * (night ? 0.9 : 1);
      if (hero?.visible) {
        // keep clear of the great lamp
        const dz = (z - hero.position.z) / 15,
          c = river(z) + x - hero.position.x,
          room = 11 * Math.exp(-dz * dz);
        if (Math.abs(c) < room) x += (c < 0 ? -room : room) - c;
      }
      const s = o.s * Math.min(1, (z - from) / 8, (from + 126 - z) / 5);
      if (s < 0.02) continue;
      at.set(river(z) + x, 0.05 + 0.05 * Math.sin(t * 1.3 + i), z);
      Q.setFromEuler(
        E.set(0.05 * Math.sin(t + i), o.a + 0.12 * Math.sin(t * 0.4 + i), 0.05 * Math.cos(t * 0.9 + i)),
      );
      M4.compose(at, Q, S.setScalar(o.paper ? s * 0.95 : s * 1.1));
      (o.paper ? paper : flower).setMatrixAt(o.paper ? b++ : f++, M4);
      at.y = 0.08;
      glow.setMatrixAt(f + b - 1, M4.compose(at, Q.identity(), S.set(s * 2, 1, s * 5.5 + 1)));
    }
    flower.count = f;
    paper.count = b;
    glow.count = f + b;
    for (const m of [flower, paper, glow]) m.instanceMatrix.needsUpdate = true;
  };
}
