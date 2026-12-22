// Synced from tp-web/components/press/skins/xmas.js by packages/press/sync.mjs. Do not edit here.
// Christmas: a snowed-in river valley at dusk, a snow globe with a lit house in it. Motion: things fall, slowly.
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

const skin = {
  id: 'xmas',
  plates: {
    dawn: {
      sky: ['#0d1f66', '#1b38ad', '#4467e0', '#9a8df2', '#ffa3c4'],
      moon: ['#fffaf0', '#ffdf9a'],
      land: ['#ffffff', '#c9e2ff', '#38a07c', '#0b6a55', '#072c4f'],
      sea: ['#ffe9cf', '#b4ceff', '#5577e6', '#2347c4', '#0d1f66'],
      obj: ['#ffffff', '#ffd24a', '#e8372c', '#9c1232', '#2a0a38'],
      type: '#fff7e8',
    },
    night: {
      sky: ['#07103d', '#0f2a7a', '#1f6f8f', '#4fd1a5', '#d9ffd0'],
      moon: ['#fffaf0', '#ffdf9a'],
      land: ['#dcebff', '#7fa6f0', '#1f5fa0', '#0b3a62', '#061a3c'],
      sea: ['#ffe08a', '#6fd8c0', '#1f6f9f', '#0f2a7a', '#07103d'],
      obj: ['#ffffff', '#ffd24a', '#e8372c', '#9c1232', '#2a0a38'],
      type: '#fffaf0',
    },
    globe: {
      sky: ['#b3182c', '#c9202f', '#e8483a'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#0b4a3f', '#15866a', '#7fd3a8', '#fff0c2', '#ffffff'],
      sea: ['#7d0f2a', '#a3152c', '#d83a34'],
      obj: ['#ffd24a', '#ffd24a'],
      type: '#ffffff',
    },
    route: {
      sky: ['#0b6a55', '#12876a', '#3bb487', '#c6efc0'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#0b6a55', '#c6efc0'],
      sea: ['#0b6a55', '#c6efc0'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    ink: {
      sky: ['#07103d', '#1a3aa8', '#5b86f5', '#d3e4ff'],
      moon: ['#ffffff', '#ffffff'],
      land: ['#07103d', '#5b86f5'],
      sea: ['#07103d', '#5b86f5'],
      obj: ['#ffffff', '#ffffff'],
      type: '#ffffff',
    },
    china: {
      sky: ['#a8142c', '#d42a30', '#f0563c', '#ffab5a', '#ffe3ae'],
      moon: ['#fffaf0', '#ffe6a8'],
      land: ['#ffffff', '#ffd3bd', '#d8443a', '#8a1230', '#3f0a2a'],
      sea: ['#ffe3ae', '#ff9a6a', '#d42a30', '#8a1230', '#56102e'],
      obj: ['#fff1c9', '#ffd24a', '#c2182a', '#5a0a2a'],
      type: '#ffffff',
    },
    ai: {
      sky: ['#2b1a8c', '#4b35d0', '#8f7bf5', '#d9c6ff', '#fff0f6'],
      moon: ['#ffffff', '#ffe0f0'],
      land: ['#ffffff', '#d6d0ff', '#6f5ae0', '#33219c', '#170c55'],
      sea: ['#fff0f6', '#bfb0ff', '#6f5ae0', '#33219c', '#1f1270'],
      obj: ['#ffffff', '#ffd24a', '#e8372c', '#5b1fc0'],
      type: '#ffffff',
    },
    game: {
      sky: ['#064c40', '#0b6a55', '#2fa57c', '#a9e8b4', '#f4ffd9'],
      moon: ['#ffffff', '#fff0a8'],
      land: ['#ffffff', '#bdf0cf', '#2fa57c', '#0a5a4c', '#052c2c'],
      sea: ['#e6ffd0', '#7fd9a8', '#1a8a6c', '#0a5a4c', '#063c3a'],
      obj: ['#ffd24a', '#e8372c', '#7a1238'],
      type: '#ffffff',
    },
    biz: {
      sky: ['#1436a0', '#2a5fe0', '#7db0ff', '#d6eaff', '#fff1d0'],
      moon: ['#fff3c8', '#ffd24a'],
      land: ['#ffffff', '#c9e2ff', '#4a86ea', '#1a3fa8', '#0a1f66'],
      sea: ['#fff1d0', '#a8d0ff', '#3f7ce8', '#1a3fa8', '#102c80'],
      obj: ['#ffffff', '#ffd24a', '#e8372c', '#7a1238'],
      type: '#ffffff',
    },
  },
  /** Tinted sections of the page: ground, title ink. */
  flat: { stele: ['#ffd9dc', '#9c1232'], bridge: ['#ffe08a'] },
  shots: {
    dawn: (p, t, e) =>
      land(e, {
        plate: 'dawn',
        ...fly(e, 21, -13, ease(p * 0.5) * 2 * p * 0.6 + t * 0.0009, 7.4, 3.6, 48, 8.6),
        moon: e.tall ? [9, 9, 0.1] : [0.06, 0.76, 0.1],
        near: 30 - p * 10,
        thing: 'snowglobe',
        at: [river(-30) + (e.tall ? 0.6 : e.side ? 14.5 : 10.5), -0.4, -30],
        size: e.tall ? 0.92 : 1.16,
        also: 'woods',
      }),
    night: (p, t, e) =>
      land(e, {
        plate: 'night',
        mood: 1,
        ...fly(e, -16, -30, p, 9, 5.6, 48, 9.6),
        moon: [9, 9, 0.1],
        near: 34,
        also: 'woods',
      }),
  },
  // Aurora over the last valley.
  sky: `vec2 heaven(vec2 q,float y,float v){if(uMood<.5)return vec2(v,0.);
    float w=q.x*1.3+.5*fbm(vec2(q.x*1.2,uT*.07))+.25*sin(q.x*2.1+uT*.13);
    float base=.18+.24*fbm(vec2(w*1.4,uT*.05)),c=smoothstep(base-.03,base+.05,y)*(1.-smoothstep(base+.1,base+.75,y));
    float rays=.55+.45*noise(vec2(w*13.,uT*.35));return vec2(clamp(mix(v*.32,.92,c*rays),0.,1.),0.);}`,
  // Snow lies on everything that faces up.
  ground: `vec2 earth(vec3 w,vec3 N,float v,float d){
    float s=smoothstep(.5,.78,N.y+.34*(noise(w.xz*.9)-.5)+.12*(noise(w.xz*3.)-.5)+.010*w.y);
    // the left bank lies in the shade of dusk: the title stands there
    float q=(1.-uMood)*smoothstep(3.,-5.,w.x);
    v=mix(v,.02+.17*(1.-clamp(dot(N,sun),0.,1.))+q*.46,s*.92);v=mix(v,max(v,.5+.3*v),q);
    if(uMood>.5){vec2 g=w.xz*1.15,c=floor(g);float h=hash(c+7.);vec2 f=fract(g)-.5;
      if(h>.84&&w.y<4.2&&w.y>.35&&dot(f,f)<.10&&fract(h*37.+uT*.05)<.9)return vec2(.36,4.);}
    return vec2(v,0.);}`,
  // Three depths of snow; the nearest falls in front of the title.
  air: `float flakes(vec2 q,float s,float sp,float r,float k){q+=vec2(uDrift.x+sin(uT*.35+q.y*2.+k)*.05,uDrift.y+uT*sp);
      vec2 g=q*s,c=floor(g),f=fract(g)-.5;float h=hash(c+k*17.);if(h>uGain*.5)return 0.;
      vec2 o=(vec2(hash(c+k+3.1),hash(c+k+9.7))-.5)*.7;return step(length(f-o),max(r*s,uPx*s*.75));}
    vec3 air(vec2 q){if(flakes(q,3.4,.17,.016,1.)>.5)return vec3(0.,1.,1.);if(flakes(q,6.,.11,.009,2.)>.5)return vec3(0.,1.,0.);
      if(flakes(q,11.,.07,.004,3.)>.5)return vec3(0.,1.,0.);return vec3(0.,-1.,0.);}`,
  things: {
    snowglobe: (k) => {
      const { THREE, g, M, paint, slab } = k;
      const red = paint({ lit: 0.48, dark: 0.92 }),
        gold = paint({ lit: 0.12, dark: 0.5 }),
        white = paint({ ramp: 2, lit: 0, dark: 0.3 }),
        warm = paint({ lit: 0.27, glow: true });
      const o = new THREE.Group();
      g.add(o);
      const add = (...a) => o.add(M(...a));
      add(new THREE.CylinderGeometry(6.4, 7.6, 2.6, 40), 0, 1.3, 0, red);
      add(new THREE.TorusGeometry(6.5, 0.42, 10, 60).rotateX(Math.PI / 2), 0, 2.7, 0, gold);
      add(new THREE.TorusGeometry(7.6, 0.36, 10, 60).rotateX(Math.PI / 2), 0, 0.2, 0, gold);
      const R = 7.6,
        cy = 9.3;
      // glass: a rim and two reflections; the rest is clear
      add(
        new THREE.SphereGeometry(R, 48, 32),
        0,
        cy,
        0,
        paint({
          ramp: 1,
          glow: true,
          lit: 0.05,
          glsl: `vec3 V=normalize(cameraPosition-w);float f=dot(N,V);float s=dot(N,normalize(vec3(-.55,.62,.56)));
            if(f>.26&&s<.93&&!(s>.80&&s<.84&&N.y>.2))discard;`,
        }),
      );
      // back of the glass: dusk inside
      add(
        new THREE.SphereGeometry(R * 0.97, 48, 32),
        0,
        cy,
        0,
        paint({
          ramp: 0,
          glow: true,
          lit: 0.3,
          side: THREE.BackSide,
          glsl: 'v=.30+.55*smoothstep(6.,-6.,o.y);',
        }),
      );
      add(
        new THREE.SphereGeometry(R * 0.93, 40, 20, 0, 6.3, Math.PI * 0.62, Math.PI * 0.38),
        0,
        cy,
        0,
        white,
      );
      const disc = new THREE.CylinderGeometry(6.35, 6.35, 0.8, 40);
      add(disc, 0, 5.6, 0, white);
      // the house
      add(new THREE.BoxGeometry(4.4, 3, 3.4), 0.6, 7.4, 0, red);
      const roof = new THREE.CylinderGeometry(0.01, 3.5, 2.5, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.86);
      add(roof, 0.6, 10.1, 0, white);
      add(new THREE.BoxGeometry(0.8, 1.9, 0.8), 1.9, 10.5, 0.3, red);
      add(new THREE.BoxGeometry(1, 0.35, 1), 1.9, 11.5, 0.3, white);
      for (const x of [-0.6, 1.8]) add(new THREE.BoxGeometry(0.95, 1.05, 0.1), x, 7.6, 1.74, warm);
      add(slab(1, 1.9, 0.1, 0.4), 0.6, 5.95, 1.7, gold);
      // its tree
      for (const [r, y] of [
        [1.75, 7.2],
        [1.4, 8.5],
        [1, 9.7],
      ])
        add(new THREE.ConeGeometry(r, 2, 12), -3.6, y, 0.4, paint({ ramp: 2, lit: 0.34, dark: 0.78 }));
      add(new THREE.OctahedronGeometry(0.5), -3.6, 11.1, 0.4, warm);
      o.traverse((m) => m.isMesh && (m.userData.y = m.position.y));
    },
    woods,
  },
};
export default skin;

/** Snowed-on pines with a few lights in them, on both banks. */
function woods({ THREE, g, rnd, river, height, paint }) {
  const spots = [];
  for (let i = 0; spots.length < 170 && i < 2600; i++) {
    const z = -6 - 105 * rnd(i, 1, 21),
      side = rnd(i, 2, 21) > 0.5 ? 1 : -1,
      off = 8 + 24 * rnd(i, 3, 21) ** 1.4,
      x = river(z) + side * off,
      y = height(x, z);
    if (y > 0.2 && y < 6) spots.push([x, y - 0.3, z, 0.5 + 0.55 * rnd(i, 4, 21), rnd(i, 5, 21) * 6]);
  }
  const M4 = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    up = new THREE.Vector3(0, 1, 0);
  const tree = paint({
    ramp: 2,
    lit: 0.5,
    dark: 0.92,
    instanced: true,
    glsl: `float a=atan(o.x,o.z),k=q.y; // snow on the top of each tier, a garland that winds round it
      float c=smoothstep(.42,.72,k+.34*(noise(vec2(a*2.6+id,k*4.))-.5));v=mix(v,.03+.2*(1.-l),c);
      if(d<62.){float s=fract(k*1.6+a/6.2832);vec2 e=vec2(fract(a*1.59+id*.37)-.5,(s-.5)*3.2);
        if(length(e)<.3&&k<.9){r=4;v=fract(floor(a*1.59)*.5+id*.5)>.4?.27:.52;if(fract(uT*.4+floor(a*1.59)*.31+id*.17)<.25)v=.02;}}`,
  });
  for (const [r, y, h] of [
    [1.6, 1.4, 2.4],
    [1.25, 2.8, 2.1],
    [0.85, 4.1, 1.9],
  ]) {
    const m = new THREE.InstancedMesh(
      new THREE.ConeGeometry(r, h, 10, 1, true).translate(0, y, 0),
      tree,
      spots.length,
    );
    spots.forEach(([x, gy, z, s, a], i) =>
      m.setMatrixAt(
        i,
        M4.compose(new THREE.Vector3(x, gy, z), Q.setFromAxisAngle(up, a), new THREE.Vector3(s, s, s)),
      ),
    );
    g.add(m);
  }
}
