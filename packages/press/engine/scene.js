// Synced from tp-web/components/press/scene.js by packages/press/sync.mjs. Do not edit here.
// Print engine for the public pages. A 3D scene is drawn at a small size as tone values, then a second pass
// prints it as ordered-dither dots in the inks of one plate (plates.js).
// Small target: R = mix between two neighbouring inks, G = ramp * 8 + segment, B = in front of the big title.
import * as THREE from 'three';
import { PLATES, RAMPS } from './plates.js';
import { river } from './river.js';

const rgb = (h) => new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
const STOPS = 6;
/** The inks of a plate as uniforms. A skin may re-ink any plate or bring its own. */
const packPlate = (plate) => ({
  type: rgb(plate.type),
  n: RAMPS.map((r) => plate[r].length - 1),
  colors: RAMPS.flatMap((r) =>
    Array.from({ length: STOPS }, (_, i) => rgb(plate[r][Math.min(i, plate[r].length - 1)])),
  ),
});

const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+17.;a*=.5;}return s;}`;
const OUT = `
uniform float uN[5];uniform float uMood;
vec4 ink(int ramp,float v,float near){float n=uN[ramp];float x=clamp(v,0.,.9999)*n;return vec4(fract(x),(float(ramp)*8.+floor(x))/255.,near,1.);}`;

// Terrain: sugar-loaf peaks along a winding river
const rnd = (i, j, k) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const vn = (x, y) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    f = sm(0, 1, x - i),
    g = sm(0, 1, y - j);
  return (
    (rnd(i, j, 1) * (1 - f) + rnd(i + 1, j, 1) * f) * (1 - g) +
    (rnd(i, j + 1, 1) * (1 - f) + rnd(i + 1, j + 1, 1) * f) * g
  );
};
function height(x, z) {
  const wx = x + 3 * (vn(x * 0.13, z * 0.13) - 0.5),
    wz = z + 3 * (vn(x * 0.13 + 9, z * 0.13 + 4) - 0.5),
    C = 8.5;
  const ci = Math.floor(wx / C),
    cj = Math.floor(wz / C);
  let h = 0;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++) {
      const a = ci + i,
        b = cj + j,
        px = (a + 0.15 + 0.7 * rnd(a, b, 2)) * C,
        pz = (b + 0.15 + 0.7 * rnd(a, b, 3)) * C;
      const R = 5 + 4.5 * rnd(a, b, 4),
        H = 4 + 11 * Math.pow(rnd(a, b, 5), 1.7),
        d = Math.hypot(wx - px, wz - pz) / R;
      if (d < 1) {
        const an = Math.atan2(wz - pz, wx - px),
          rib = 0.93 + 0.07 * Math.sin(an * 9 + rnd(a, b, 6) * 6);
        h = Math.max(h, H * Math.pow(1 - d * d, 1.35) * rib);
      }
    }
  h += 1.4 * vn(x * 0.28, z * 0.28) + 0.6 * vn(x * 0.8, z * 0.8);
  const bank = sm(4.5, 17, Math.abs(x - river(z)));
  return h * bank - 1.3 * (1 - bank) - 0.25;
}

export const CITIES = Object.entries({
  hkg: [22.3, 114.2],
  tyo: [35.7, 139.7],
  sin: [1.35, 103.8],
  tpe: [25, 121.5],
  bkk: [13.8, 100.5],
  bom: [19.1, 72.9],
  tlv: [32.1, 34.8],
  sjc: [37.3, -121.9],
  lax: [34, -118.2],
  nyc: [40.7, -74],
  chi: [41.9, -87.6],
  atl: [33.7, -84.4],
  mia: [25.8, -80.2],
  yul: [45.5, -73.6],
  gru: [-23.5, -46.6],
  ams: [52.4, 4.9],
  dub: [53.3, -6.3],
  sto: [59.3, 18.1],
  bcn: [41.4, 2.2],
  svq: [37.4, -6],
  flr: [43.8, 11.3],
  pmo: [38.1, 13.4],
  lju: [46.1, 14.5],
  buh: [44.4, 26.1],
}).map(([id, [lat, lon]]) => ({ id, lat, lon }));
const dir = (lat, lon) => {
  const a = (lat * Math.PI) / 180,
    o = (lon * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o));
};

export class Press {
  constructor(canvas, { earth, still = false, skin = null } = {}) {
    this.skin = skin;
    this.packed = {};
    const r = (this.r = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: !still && process.env.NODE_ENV === 'production',
      preserveDrawingBuffer: still,
    }));
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.setClearColor(0, 1);
    this.earth = earth;
    this.time = { value: 0 };
    this.N = { value: [1, 1, 1, 1, 1] };
    this.mood = { value: 0 }; // which of a skin's hours is drawn; its shots set it
    this.asp = { value: 1 };
    const opt = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false };
    this.A = new THREE.WebGLRenderTarget(4, 4, opt);
    this.B = new THREE.WebGLRenderTarget(4, 4, opt);
    this.cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
    this.gcam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    this.#print();
  }
  /** Builds what the named scenes need. Terrain is computed in short slices so the page stays responsive. */
  async prepare(scenes, still = false) {
    if (this.skin?.air && !this.airQuad) this.#air();
    if (scenes.includes('land') && !this.land) await this.#land(still);
    if (scenes.includes('globe') && !this.globe) await this.#globe();
    if (scenes.includes('flow') && !this.flow) this.#flow();
  }
  dispose() {
    this.disposed = true;
    for (const s of [this.land, this.globe, this.flow, this.quad, this.airQuad])
      s?.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose?.();
      });
    this.A.dispose();
    this.B.dispose();
    this.txh?.dispose();
    this.txm?.dispose();
    this.r.dispose();
    this.r.forceContextLoss();
  }
  mat(vs, fs, u = {}, o = {}) {
    return new THREE.ShaderMaterial({
      vertexShader: vs,
      fragmentShader: NOISE + OUT + fs,
      uniforms: { uT: this.time, uN: this.N, uMood: this.mood, ...u },
      blending: THREE.NoBlending,
      ...o,
    });
  }
  sky(fs, u) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      this.mat(
        'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',
        'varying vec2 p;uniform float uT;uniform float uAsp;' + fs,
        { uAsp: this.asp, ...u },
        { depthTest: false, depthWrite: false },
      ),
    );
    m.frustumCulled = false;
    m.renderOrder = -1;
    return m;
  }

  async #land(still) {
    const s = new THREE.Scene(),
      small = Math.min(innerWidth, innerHeight) < 700;
    const L = (this.L = {
      moon: { value: new THREE.Vector3(0.3, 0.2, 0.3) },
      hz: { value: 0 },
      near: { value: 30 },
      sun: { value: new THREE.Vector3(-0.6, 0.55, 0.35).normalize() },
      mist: { value: 1 },
      bird: { value: 0 },
    });
    s.add(
      this.sky(
        `uniform vec3 moon;uniform float hz;
      ${this.skin?.sky ?? ''}${this.skin?.moon ?? ''}
      void main(){float y=(p.y-hz)/(1.05-hz);vec2 q=vec2(p.x*uAsp,p.y);
        float c=fbm(vec2(q.x*1.1+uT*.012,q.y*4.2))*.75+fbm(vec2(q.x*2.6-uT*.02,q.y*9.))*.3;
        float v=1.-clamp(y,0.,1.)*.92;v+=(smoothstep(.42,.8,c)-.35)*.34*smoothstep(1.1,.1,y);
        float d=length(q-vec2(moon.x*uAsp,moon.y))/moon.z;
        if(d<1.){vec2 m=(q-vec2(moon.x*uAsp,moon.y))/moon.z;float cr=smoothstep(.45,.75,fbm(m*2.1+3.))*.55+smoothstep(.2,1.,dot(m,normalize(vec2(.7,-.7))))*.45;${this.skin?.moon ? 'cr=face(m,cr);' : ''}gl_FragColor=ink(1,cr,0.);return;}
        v-=.2*exp(-(d-1.)*3.2);
        ${this.skin?.sky ? 'vec2 s=heaven(q,y,v);if(s.y>.5){gl_FragColor=ink(int(s.y+.5),s.x,0.);return;}v=s.x;' : ''}
        gl_FragColor=ink(0,v,0.);}`,
        { moon: L.moon, hz: L.hz },
      ),
    );
    const W = 120,
      D = 190,
      nx = small ? 170 : 300,
      nz = small ? 270 : 460,
      g = new THREE.PlaneGeometry(W, D, nx, nz);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -D / 2 + 26);
    const P = g.attributes.position;
    let from = performance.now();
    for (let i = 0; i < P.count; i++) {
      P.setY(i, height(P.getX(i), P.getZ(i)));
      if (!still && i % 256 === 0 && performance.now() - from > 7) {
        await new Promise((r) => setTimeout(r));
        from = performance.now();
        if (this.disposed) return;
      }
    }
    if (!still) await new Promise((r) => setTimeout(r));
    g.computeVertexNormals();
    s.add(
      new THREE.Mesh(
        g,
        this.mat(
          'varying vec3 w,n;varying float d;void main(){w=position;n=normal;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
          `
      varying vec3 w,n;varying float d;uniform vec3 sun;uniform float near,mist;uniform float uT;
      ${this.skin?.ground ?? ''}
      void main(){vec3 N=normalize(n);float l=max(0.,dot(N,sun));float hN=clamp(w.y/13.,0.,1.);
        float rib=noise(vec2(atan(N.z,N.x)*5.,w.y*.7))*.5+noise(w.xz*1.7)*.5;
        float v=.24+.62*pow(hN,.75)+.40*(1.-l)-.16+.16*(rib-.5);
        float fog=smoothstep(-.2,3.4+1.6*fbm(w.xz*.12+uT*.02),w.y);
        v*=mix(1.,.12+.88*fog,mist);v*=exp(-max(0.,d-14.)*.0135);
        ${this.skin?.ground ? 'vec2 k=earth(w,N,v,d);if(k.y>.5){gl_FragColor=ink(int(k.y+.5),clamp(k.x,0.,.999),step(d,near));return;}v=k.x;' : ''}
        gl_FragColor=ink(2,clamp(v,0.,.999),step(d,near));}`,
          { sun: L.sun, near: L.near, mist: L.mist },
        ),
      ),
    );
    const sea = new THREE.PlaneGeometry(260, 260);
    sea.rotateX(-Math.PI / 2);
    this.sea = new THREE.Mesh(
      sea,
      this.mat(
        'varying vec3 w;varying vec4 c;varying float d;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 m=viewMatrix*q;d=-m.z;c=projectionMatrix*m;gl_Position=c;}',
        `
      varying vec3 w;varying vec4 c;varying float d;uniform vec3 moon;uniform float uT,uAsp,near;
      ${this.skin?.water ?? ''}
      void main(){vec2 s=c.xy/c.w;float far=clamp(d/70.,0.,1.);
        float r=noise(vec2(w.x*.55,w.z*2.2+uT*.7))*.6+noise(vec2(w.x*1.7-uT*.3,w.z*5.))*.4;
        float v=mix(1.05,.12,pow(far,.42));v+=(r-.5)*.42*(1.-far*.6);
        float g=exp(-pow((s.x-moon.x)*uAsp/(moon.z*(.55+.5*(1.-far))),2.));v-=g*smoothstep(.42,.72,r+g*.18)*.75;
        ${this.skin?.water ? 'vec2 k=river(w,s,v,d);if(k.y>.5){gl_FragColor=ink(int(k.y+.5),clamp(k.x,0.,.999),step(d,near));return;}v=k.x;' : ''}
        gl_FragColor=ink(3,clamp(v,0.,.999),step(d,near));}`,
        { moon: L.moon, uAsp: this.asp, near: L.near },
      ),
    );
    s.add(this.sea);
    this.L.erode = { value: 0 };
    this.om = this.mat(
      `varying vec3 n,w,o;varying vec2 q;varying float d;void main(){n=normalize(mat3(modelMatrix)*normal);o=position;q=uv;vec4 v=modelMatrix*vec4(position,1.);w=v.xyz;vec4 m=viewMatrix*v;d=-m.z;gl_Position=projectionMatrix*m;}`,
      `
      varying vec3 n,w,o;varying vec2 q;varying float d;uniform vec3 sun;uniform float near,kind,uT,erode,asp;
      void main(){float l=dot(normalize(n),sun)*.5+.5;float v=1.08-l*1.15;v*=smoothstep(-1.,5.,w.y)*.5+.5;
        if(kind>.5&&kind<1.5){float p=fract(q.x*9.-uT*.55);v=mix(.9,.0,smoothstep(.72,1.,p));} // best route: light runs along it
        else if(kind>1.5&&kind<2.5){if(fract(q.x*46.)>.62)discard;v=.42;} // other routes: dashes
        else if(kind>2.5&&kind<3.5){v=v*1.15+.1; // stele: rows of signs that wear away
          vec2 g=vec2(o.x*1.55,o.y*1.05);vec2 c=floor(g*vec2(1.,3.)),f=fract(g*vec2(1.,3.));float seed=hash(c+3.1);
          float mark=step(.16,f.x)*step(f.x,.84)*step(.2,f.y)*step(f.y,.78)*step(.18,noise(g*vec2(5.,13.)+c*7.));
          float in_=step(abs(o.x),2.55)*step(2.2,o.y)*step(o.y,12.6)*step(.05,normalize(n).z);
          if(in_*mark>.5&&hash(floor(g*vec2(7.,18.)))*.55+seed*.5>erode)v+=.62;}
        else if(kind>3.5&&kind<4.5){ // screen: a connect ring, a line under it, a speaker slot
          vec2 u=(q-.5)*vec2(1.,asp);v=.62+.3*(q.y-.5)+.14*fbm(q*3.+uT*.12);
          float r=length(u-vec2(0.,.12*asp));if(abs(r-.27)<.055)v=.04;if(r<.12)v=.04;
          if(abs(u.x)<.26&&abs(q.y-.24)<.018)v=.1;if(abs(u.x)<.15&&abs(q.y-.955)<.012)v=.05;}
        else if(kind>4.5&&kind<5.5){float b=smoothstep(.0,1.,q.y);if(b*.62>noise(gl_FragCoord.xy*.9))discard;v=0.;} // beam
        gl_FragColor=ink(4,clamp(v,0.,.999),step(d,near));}`,
      { sun: L.sun, near: L.near, erode: L.erode, kind: { value: 0 }, asp: { value: 2 } },
      { side: THREE.DoubleSide },
    );
    this.things = {};
    this.land = s;
  }
  kind(k, asp = 2) {
    const m = this.om.clone();
    m.uniforms = { ...this.om.uniforms, kind: { value: k }, asp: { value: asp } };
    return m;
  }
  /** The one surreal object of each world, built on first use. */
  thing(name) {
    if (this.things[name]) return this.things[name];
    const g = (this.things[name] = new THREE.Group()),
      om = this.om;
    const M = (geo, x = 0, y = 0, z = 0, m = om) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x, y, z);
      return o;
    };
    const slab = (w, h, d, r) => {
      const s = new THREE.Shape(),
        a = w / 2;
      s.moveTo(-a + r, 0);
      s.lineTo(a - r, 0);
      s.quadraticCurveTo(a, 0, a, r);
      s.lineTo(a, h - r);
      s.quadraticCurveTo(a, h, a - r, h);
      s.lineTo(-a + r, h);
      s.quadraticCurveTo(-a, h, -a, h - r);
      s.lineTo(-a, r);
      s.quadraticCurveTo(-a, 0, -a + r, 0);
      return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 });
    };
    const built = this.skin?.things?.[name];
    if (built) built(this.#kit(g, M, slab));
    if (name === 'gate')
      g.add(
        M(new THREE.TorusGeometry(9, 1.15, 18, 90), 0, 7.4),
        M(new THREE.TorusGeometry(10.8, 0.22, 8, 90), 0, 7.4),
      );
    if (name === 'sphere') {
      for (const [R, t, a, b] of [
        [9, 0.42, 0, 0],
        [8.1, 0.3, 1.1, 0.3],
        [7.2, 0.3, 0.4, 1.2],
        [6.3, 0.22, 1.9, 0.8],
      ]) {
        const m = M(new THREE.TorusGeometry(R, t, 10, 90));
        m.rotation.set(a, b, 0);
        g.add(m);
      }
      g.add(M(new THREE.IcosahedronGeometry(3.1, 1)));
    }
    if (name === 'blocks')
      for (let i = 0; i < 26; i++) {
        const k = 1.1 + 2.6 * rnd(i, 1, 9) ** 2,
          a = i * 2.4,
          R = 1.5 + 10 * Math.sqrt(i / 26),
          m = M(
            new THREE.BoxGeometry(k, k, k),
            Math.cos(a) * R,
            8.5 + 7 * (rnd(i, 2, 9) - 0.4),
            Math.sin(a) * R * 0.55,
          );
        m.rotation.y = 0.6;
        m.userData = { k: rnd(i, 3, 9) * 6, y: m.position.y };
        g.add(m);
      }
    if (name === 'bridge') {
      const sh = new THREE.Shape();
      sh.moveTo(-23, 0);
      for (let i = 0; i <= 40; i++) {
        const u = (i / 40) * 2 - 1;
        sh.lineTo(u * 23, 2.2 + 8.4 * (1 - u * u) ** 1.1);
      }
      sh.lineTo(23, 0);
      for (const [c, w] of [
        [19.2, 1.9],
        [12.4, 3.6],
        [0, 6.6],
        [-12.4, 3.6],
        [-19.2, 1.9],
      ]) {
        sh.lineTo(c + w, 0);
        sh.absarc(c, 0, w, 0, Math.PI, false);
      }
      g.add(
        M(new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: false, curveSegments: 24 }), 0, 0, -1.7),
      );
      for (let i = -9; i <= 9; i++) {
        const u = i / 9.6;
        g.add(
          M(new THREE.BoxGeometry(0.32, 1.5, 0.32), u * 22, 2.9 + 8.4 * (1 - (u * 0.957) ** 2) ** 1.1, 1.7),
        );
      }
    }
    if (name === 'paths')
      // five ways through the mountains, one of them lit
      for (let n = 0; n < 5; n++) {
        const pts = [];
        for (let z = 24; z >= -120; z -= 6) {
          const u = (24 - z) / 144,
            w = Math.sin(Math.PI * Math.min(1, u * 1.05));
          pts.push(
            new THREE.Vector3(
              river(z) + (n - 2) * 5.4 * w + 2.2 * Math.sin(z * 0.09 + n * 2),
              2.4 + 5.6 * w * (0.5 + 0.5 * rnd(n, 4, 2)) + 1.6 * Math.sin(z * 0.07 + n),
              z,
            ),
          );
        }
        g.add(
          M(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, n === 3 ? 0.42 : 0.17, 6),
            0,
            0,
            0,
            this.kind(n === 3 ? 1 : 2),
          ),
        );
        if (n === 3) g.userData.path = new THREE.CatmullRomCurve3(pts);
      }
    if (name === 'tunnel')
      for (let i = 0; i < 13; i++) {
        const z = -i * 9.5,
          m = M(
            new THREE.TorusGeometry(7.6 - (i % 3) * 0.5, i % 3 ? 0.26 : 0.62, 8, i % 2 ? 6 : 64),
            river(z + 6) - river(6),
            6.4 + Math.sin(i * 0.8) * 0.8,
            z,
          );
        m.userData.s = i % 2 ? 1 : -1;
        g.add(m);
      }
    if (name === 'stele') {
      const k3 = this.kind(3);
      g.add(
        M(slab(7.4, 15, 1.5, 2.2), 0, 1.6, 0, k3),
        M(new THREE.BoxGeometry(10.4, 2, 5), 0, 0.8, 0.6),
        M(new THREE.BoxGeometry(12.6, 0.7, 6.6), 0, 0.1, 0.6),
      );
      for (const [x, z, h] of [
        [-15, -14, 9],
        [14, -18, 11],
        [-23, -30, 12],
        [25, -34, 13],
      ])
        g.add(M(slab(4.6, h, 1, 1.4), x, 0, z));
    }
    if (name === 'devices') {
      const put = (x, z, w, h, turn, d = 0.7) => {
        const o = new THREE.Group();
        o.add(M(slab(w, h, d, w * 0.13), 0, 0, 0));
        const s = M(
          new THREE.PlaneGeometry(w * 0.86, h - w * 0.2),
          0,
          h / 2,
          d + 0.03,
          this.kind(4, (h - w * 0.2) / (w * 0.86)),
        );
        o.add(s);
        o.position.set(x, -h * 0.08, z);
        o.rotation.y = turn;
        o.userData = { y: o.position.y, k: x };
        g.add(o);
      };
      put(-3.4, 2, 5.4, 11.4, 0.18);
      put(4.6, 0, 5.4, 11.4, -0.16);
      put(-14, -9, 9.4, 12.6, 0.3);
      put(15.5, -8, 9.4, 12.6, -0.3);
      put(-7, -19, 5.4, 11.4, 0.1);
      put(9, -20, 5.4, 11.4, -0.1);
    }
    if (name === 'moons')
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * Math.PI,
          m = this.mat(
            'varying vec3 n;varying float d;void main(){n=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
            `varying vec3 n;varying float d;uniform float ph;void main(){vec3 l=vec3(sin(ph),0.12,-cos(ph));float k=dot(normalize(n),normalize(l));float v=k>0.?.02+.3*(1.-k):.93;gl_FragColor=ink(1,clamp(v,0.,.999),0.);}`,
            { ph: { value: 0 } },
          );
        const o = M(
          new THREE.SphereGeometry(i === 3 ? 4.4 : 2.5 + 0.35 * Math.min(i, 6 - i), 32, 20),
          Math.cos(Math.PI - a) * 21,
          6 + Math.sin(a) * 11,
          0,
          m,
        );
        o.userData.i = i;
        g.add(o);
      }
    if (name === 'lighthouse') {
      const pts = [
        [4.6, 0],
        [4.2, 1],
        [2.9, 2],
        [2.1, 13],
        [3.2, 13.4],
        [3.2, 14],
        [1.7, 14.1],
        [1.7, 16.6],
        [2.4, 16.8],
        [0.1, 19],
      ].map(([x, y]) => new THREE.Vector2(x, y));
      g.add(M(new THREE.LatheGeometry(pts, 28)));
      const b = new THREE.Group();
      for (const s of [1, -1]) {
        const c = M(new THREE.CylinderGeometry(6.5, 0.7, 60, 24, 1, true), 0, 0, 0, this.kind(5));
        c.rotation.z = (-s * Math.PI) / 2;
        c.position.x = s * 30;
        b.add(c);
      }
      b.position.y = 15.4;
      g.userData.beam = b;
      g.add(b);
      g.add(M(new THREE.SphereGeometry(7, 18, 10, 0, 6.3, 0, 1.2), 0, -4.4, 0));
    }
    if (name === 'frame')
      for (let n = 0; n < 3; n++) {
        const o = new THREE.Group(),
          a = 5.6 - n * 1.7,
          t = 0.55 - n * 0.12;
        for (const [x, y] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          o.add(
            M(new THREE.BoxGeometry(2 * a + t, t, t), 0, x * a, y * a),
            M(new THREE.BoxGeometry(t, 2 * a + t, t), x * a, 0, y * a),
            M(new THREE.BoxGeometry(t, t, 2 * a + t), x * a, y * a, 0),
          );
        }
        o.position.y = 10.5;
        o.userData.s = [0.12, -0.2, 0.32][n];
        g.add(o);
      }
    g.traverse((o) => {
      o.frustumCulled = false;
    });
    this.land.add(g);
    return g;
  }
  /** What a skin builds its objects with. */
  #kit(g, M, slab) {
    return {
      THREE,
      g,
      M,
      slab,
      rnd,
      river,
      height,
      om: this.om,
      kind: (k, asp) => this.kind(k, asp),
      mat: (vs, fs, u, o) => this.mat(vs, fs, { sun: this.L.sun, near: this.L.near, ...u }, o),
      /**
       * A surface in one part of a ramp: tone runs from `lit` (facing the light) to `dark`.
       * `ramp` 0 sky, 1 moon, 2 land, 3 sea, 4 obj. `glow` makes it flat, as if lit from inside.
       * `glsl` may change `v` (tone) and `r` (ramp) from o (local position), w (world), q (uv), n, uT.
       */
      paint: ({
        ramp = 4,
        lit = 0,
        dark = 0.95,
        glow = false,
        glsl = '',
        u = {},
        side = THREE.FrontSide,
        instanced = false,
      } = {}) =>
        this.mat(
          `varying vec3 n,w,o;varying vec2 q;varying float d;varying float id;${u.vsHead ?? ''}void main(){
            ${instanced ? 'mat4 I=modelMatrix*instanceMatrix;id=float(gl_InstanceID);' : 'mat4 I=modelMatrix;id=0.;'}
            n=normalize(mat3(I)*normal);o=position;q=uv;vec4 v=I*vec4(position,1.);w=v.xyz;vec4 m=viewMatrix*v;d=-m.z;gl_Position=projectionMatrix*m;}`,
          `varying vec3 n,w,o;varying vec2 q;varying float d;varying float id;uniform vec3 sun;uniform float near,uT;
          void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float l=dot(N,sun)*.5+.5;
            float v=${glow ? lit.toFixed(3) : `mix(${dark.toFixed(3)},${lit.toFixed(3)},smoothstep(.12,.92,l))`};int r=${ramp};
            ${glsl}
            gl_FragColor=ink(r,clamp(v,0.,.999),step(d,near));}`,
          { sun: this.L.sun, near: this.L.near, ...u },
          { side },
        ),
    };
  }
  /** Weather of a skin (snow, petals, sparks): printed over the scene, before and behind the big title. */
  #air() {
    this.airU = {
      uAsp: this.asp,
      uPx: { value: 0.01 },
      uDrift: { value: new THREE.Vector2() },
      uGain: { value: 1 },
    };
    const m = this.sky(
      `uniform float uPx,uGain;uniform vec2 uDrift;
      ${this.skin.air}
      void main(){vec2 q=vec2(p.x*uAsp,p.y);vec3 a=air(q);if(a.y<-.5)discard;gl_FragColor=ink(int(a.y+.5),clamp(a.x,0.,.999),a.z);}`,
      this.airU,
    );
    this.airQuad = new THREE.Scene();
    this.airQuad.add(m);
  }
  #move(name, g, t) {
    if (this.skin?.move?.[name]) return this.skin.move[name](g, t, this);
    if (name === 'sphere')
      g.children.forEach((c, i) => {
        c.rotation.z = t * (0.05 + 0.03 * i) * (i % 2 ? 1 : -1);
      });
    if (name === 'blocks')
      g.children.forEach((c) => {
        c.position.y = c.userData.y + Math.sin(t * 0.7 + c.userData.k) * 0.35;
      });
    if (name === 'tunnel')
      g.children.forEach((c, i) => {
        c.rotation.z = t * 0.16 * c.userData.s + i * 0.4;
      });
    if (name === 'devices')
      g.children.forEach((c) => {
        c.position.y = c.userData.y + Math.sin(t * 0.8 + c.userData.k) * 0.18;
      });
    if (name === 'moons')
      g.children.forEach((c) => {
        c.material.uniforms.ph.value = (((c.userData.i / 6) * 2 - 1) * 0.92 + 1) * Math.PI;
        c.position.y =
          6 + Math.sin((c.userData.i / 6) * Math.PI) * 11 + Math.sin(t * 0.6 + c.userData.i) * 0.25;
      });
    if (name === 'lighthouse') g.userData.beam.rotation.y = t * 0.42;
    if (name === 'frame')
      g.children.forEach((c) => {
        c.rotation.set(t * c.userData.s * 0.6, t * c.userData.s, 0.3);
      });
  }

  async #globe() {
    const s = new THREE.Scene(),
      t = await new THREE.TextureLoader().loadAsync(this.earth);
    t.wrapS = THREE.RepeatWrapping;
    t.colorSpace = THREE.NoColorSpace;
    s.add(
      this.sky(
        `void main(){vec2 q=vec2(p.x*uAsp,p.y);float v=.18+.42*fbm(q*1.3+vec2(uT*.03,0.))*smoothstep(-.2,1.4,q.x*.4+q.y*.6+.4);gl_FragColor=ink(0,v,0.);}`,
      ),
    );
    this.world = new THREE.Group();
    s.add(this.world);
    this.world.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(1, 96, 64),
        this.mat(
          'varying vec3 q,n;void main(){q=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          `
      varying vec3 q,n;uniform sampler2D m;uniform float uT;
      void main(){float lat=asin(clamp(q.y,-1.,1.)),lon=atan(q.x,q.z);vec4 e=texture2D(m,vec2(lon/6.28318+.5,lat/3.14159+.5));
        float l=clamp(dot(normalize(n),normalize(vec3(-.45,.55,.75))),0.,1.);
        if(e.r>.5)gl_FragColor=ink(2,.08+.74*l+.5*e.g*l,0.);else gl_FragColor=ink(3,.03+.62*pow(l,1.5),0.);}`,
          { m: { value: t } },
        ),
      ),
    );
    const dots = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.0135, 8, 6),
        (this.solid = this.mat(
          'void main(){gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
          'void main(){gl_FragColor=ink(4,.5,0.);}',
        )),
        CITIES.length,
      ),
      M = new THREE.Matrix4();
    this.cities = CITIES;
    CITIES.forEach((c, i) => {
      c.v = dir(c.lat, c.lon);
      dots.setMatrixAt(i, M.makeTranslation(c.v.x * 1.012, c.v.y * 1.012, c.v.z * 1.012));
    });
    this.world.add(dots);
    this.arcMat = this.mat(
      'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      'varying float u;uniform float a,b;void main(){if(u>b||u<a)discard;gl_FragColor=ink(4,.5,0.);}',
      { a: { value: 0 }, b: { value: 1 } },
    );
    this.trail = [];
    this.globe = s;
  }
  curve(a, b) {
    // great circle just above the surface
    const A = a.v,
      B = b.v,
      w = A.angleTo(B),
      pts = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      pts.push(
        A.clone()
          .multiplyScalar(Math.sin((1 - t) * w) / Math.sin(w))
          .addScaledVector(B, Math.sin(t * w) / Math.sin(w))
          .normalize()
          .multiplyScalar(1.012 + ((0.26 * w) / Math.PI) * Math.sin(Math.PI * t) * 1.6),
      );
    }
    return new THREE.CatmullRomCurve3(pts);
  }
  hop(a, b) {
    const c = this.curve(a, b),
      m = this.arcMat.clone();
    m.uniforms.uN = this.N;
    m.uniforms.a = { value: 0 };
    m.uniforms.b = { value: 0 };
    const o = new THREE.Mesh(new THREE.TubeGeometry(c, 80, 0.0062, 6), m);
    this.world.add(o);
    this.trail.push(o);
    if (this.trail.length > 7) {
      const x = this.trail.shift();
      this.world.remove(x);
      x.geometry.dispose();
      x.material.dispose();
    }
    return { set: (k) => (m.uniforms.b.value = k), at: (k) => c.getPoint(k) };
  }
  toScreen(v, out) {
    out.copy(v).applyMatrix4(this.world.matrixWorld);
    const f = out.clone().sub(this.gcam.position),
      n = out.clone().sub(this.world.position);
    const hid = f.dot(n) > 0.12;
    out.project(this.gcam);
    return !hid;
  }

  #flow() {
    // dot currents
    this.flowU = { mode: { value: 0 }, mouse: { value: new THREE.Vector2(9, 9) } };
    const s = (this.flow = new THREE.Scene());
    s.add(
      this.sky(
        `uniform float mode;uniform vec2 mouse;
      void main(){vec2 q=vec2(p.x*uAsp,p.y);float v;
        if(mode<.5){vec2 w=q*.9+vec2(uT*.05,0.);w+=1.1*vec2(fbm(w+3.),fbm(w+vec2(7.,uT*.04)));v=smoothstep(.25,.95,fbm(w*1.2))*.95;v*=.55+.45*smoothstep(-1.2,1.2,q.x*.4-q.y);}
        else{float e=max(abs(p.x)*.82,abs(p.y));float a=atan(q.y,q.x);float n=fbm(vec2(a*1.6+uT*.06,length(q)*1.4-uT*.10));v=smoothstep(.62,1.25,e+n*.42-.08)*.9;}
        gl_FragColor=ink(0,v,0.);}`,
        this.flowU,
      ),
    );
  }

  #print() {
    // the plate: tone to dots
    const V3 = (n) => Array.from({ length: n }, () => new THREE.Vector3());
    this.P = {
      tA: { value: this.A.texture },
      tB: { value: this.B.texture },
      cA: { value: V3(STOPS * RAMPS.length) },
      cB: { value: V3(STOPS * RAMPS.length) },
      edge: { value: 1e5 },
      band: { value: 200 },
      cell: { value: 3 },
      size: { value: new THREE.Vector2() },
      dev: { value: 1 },
      uT: this.time,
      ty: { value: null },
      tyA: { value: new THREE.Vector4(0, 0, 1, 0) },
      tyB: { value: new THREE.Vector4(0, 0, 1, 0) },
      kA: { value: new THREE.Vector3() },
      kB: { value: new THREE.Vector3() },
      tb: { value: null },
      rA: { value: 0 },
      rB: { value: 0 },
    };
    this.quad = new THREE.Scene();
    this.quad.add(
      new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.RawShaderMaterial({
          glslVersion: THREE.GLSL3,
          depthTest: false,
          uniforms: this.P,
          vertexShader: 'in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader: `precision highp float;precision highp int;out vec4 o;uniform sampler2D tA,tB,ty,tb;uniform vec3 cA[30],cB[30],kA,kB;uniform float edge,band,cell,dev,uT,rA,rB;uniform vec2 size;uniform vec4 tyA,tyB;
      float b2(ivec2 p){int x=p.x&1,y=p.y&1;return float((x^y)*2+y);} // Bayer
      float bayer(ivec2 p){return (b2(p)*16.+b2(p>>1)*4.+b2(p>>2)+.5)/64.;}
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      vec3 plate(sampler2D t,vec3 c[30],ivec2 q,float th){vec4 s=texelFetch(t,q,0);int k=int(s.g*255.+.5),i=(k>>3)*6+(k&7);return s.r>th?c[i+1]:c[i];}
      void main(){vec2 f=gl_FragCoord.xy;ivec2 q=ivec2(f/cell);float th=bayer(q);
        float yT=size.y-(float(q.y)+.5)*cell;float wob=(n(vec2(float(q.x)*.018,uT*.12))-.5)*band*.7;bool useB=(yT-edge+wob)/band+.5>th;
        vec3 c=useB?plate(tB,cB,q,th):plate(tA,cA,q,th);
        vec4 T=useB?tyB:tyA;float rv=useB?rB:rA;if(T.w>0.){vec2 u=(vec2(f.x,size.y-f.y)-T.xy)/T.z;if(u.x>0.&&u.y>0.&&u.x<size.x&&u.y<size.y){vec2 tu=u/size;float a=useB?texture(tb,tu).r:texture(ty,tu).r;
          a=clamp((a-.5)*T.z*1.3+.5,0.,1.);float near=useB?texelFetch(tB,q,0).b:texelFetch(tA,q,0).b;float fall=clamp(rv*1.5-n(vec2(q)*.03)*.5,0.,1.);if(near<.5&&fall>th)c=mix(c,useB?kB:kA,a);}}
        if(dev<1.){float d=dev*1.5-n(vec2(q)*.012)*.5;if(d<th)c=vec3(1.);}
        o=vec4(c,1.);}`,
        }),
      ),
    );
    this.quad.children[0].frustumCulled = false;
    this.ortho = new THREE.Camera();
  }
  text(slot, draw) {
    // big titles are drawn once at screen resolution
    const c = (this['cv' + slot] ??= document.createElement('canvas'));
    c.width = this.W;
    c.height = this.H;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff';
    draw(x, c.width, c.height, this.dpr);
    this['tx' + slot]?.dispose();
    const t = (this['tx' + slot] = new THREE.CanvasTexture(c));
    t.flipY = false;
    t.generateMipmaps = false;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.format = THREE.RedFormat;
  }
  resize(w, h) {
    this.dpr = this.low ? 1 : Math.min(devicePixelRatio || 1, 2);
    this.r.setPixelRatio(1);
    this.W = Math.round(w * this.dpr);
    this.H = Math.round(h * this.dpr);
    this.r.setSize(this.W, this.H, false);
    const css = this.dot ? this.dot : w < 700 ? 2 : Math.max(2.5, Math.min(4, w / 520));
    const cell = (this.cell = Math.max(2, Math.round(css * this.dpr)));
    this.P.cell.value = cell;
    this.P.size.value.set(this.W, this.H);
    const a = Math.ceil(this.W / cell),
      b = Math.ceil(this.H / cell);
    this.A.setSize(a, b);
    this.B.setSize(a, b);
    this.asp.value = w / h;
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.gcam.aspect = w / h;
    this.gcam.updateProjectionMatrix();
    this.P.band.value = 190 * this.dpr;
  }
  #draw(v, target, slot) {
    const plate = this.skin?.plates?.[v.plate] ?? PLATES[v.plate],
      pk = (this.packed[v.plate] ??= packPlate(plate));
    this.N.value = pk.n;
    this.mood.value = v.mood ?? 0;
    const cs = this.P['c' + slot].value;
    pk.colors.forEach((c, i) => cs[i].copy(c));
    this.P['k' + slot].value.copy(pk.type);
    const T = this.P['ty' + slot].value;
    T.w = 0;
    this.r.setRenderTarget(target);
    let scene = this[v.scene],
      cam = this.cam;
    if (!scene) return; // still being built
    if (v.scene === 'land') {
      const L = this.L;
      cam.fov = v.fov ?? 42;
      cam.position.set(...v.pos);
      cam.lookAt(...v.look);
      cam.updateProjectionMatrix();
      L.moon.value.set(...v.moon);
      L.near.value = v.near ?? 0;
      L.mist.value = v.mist ?? 1;
      const hv = new THREE.Vector3(cam.position.x, 0, cam.position.z).add(
        new THREE.Vector3(v.look[0] - v.pos[0], 0, v.look[2] - v.pos[2]).normalize().multiplyScalar(300),
      );
      cam.updateMatrixWorld();
      hv.y = cam.position.y * 0.0;
      L.hz.value = hv.project(cam).y;
      this.sea.position.set(cam.position.x, 0, cam.position.z - 100);
      for (const k in this.things) this.things[k].visible = false;
      if (v.thing) {
        const g = this.thing(v.thing);
        g.visible = true;
        g.position.set(...v.at);
        g.scale.setScalar(v.size ?? 1);
        g.rotation.y = v.turn ?? 0;
        L.erode.value = v.erode ?? 0;
        this.#move(v.thing, g, this.time.value);
      }
      if (v.also) {
        // scenery of a skin that stays where it was built
        this.thing(v.also).visible = true;
        this.#move(v.also, this.things[v.also], this.time.value);
      }
      if (v.type) {
        const { slot: k, x = 0, y = 0, s = 1, show = 1 } = v.type;
        this.P[slot === 'A' ? 'ty' : 'tb'].value = this['tx' + k];
        T.set((this.W / 2) * (1 - s) + x * this.dpr, this.H * v.type.cy * (1 - s) + y * this.dpr, s, 1);
        this.P['r' + slot].value = show;
      }
    } else if (v.scene === 'globe') cam = this.gcam;
    else this.flowU.mode.value = v.mode;
    this.r.render(scene, cam);
    if (this.airQuad && v.air !== 0 && (v.scene === 'land' || v.air)) {
      const U = this.airU;
      U.uPx.value = 2 / target.height;
      U.uGain.value = v.air ?? 1;
      // Weather hangs in the world: it slides against the camera as the page scrolls.
      U.uDrift.value.set(-cam.position.x * 0.05, v.scene === 'land' ? cam.position.z * 0.012 : 0);
      this.r.autoClear = false;
      this.r.render(this.airQuad, this.ortho);
      this.r.autoClear = true;
    }
  }
  render(a, b, edge, t, dev = 1) {
    // `a` above, `b` rising from `edge`
    this.time.value = t;
    this.P.dev.value = dev;
    const H = this.H,
      e = edge * this.dpr,
      m = this.P.band.value;
    const needA = e > -m,
      needB = b && e < H + m;
    if (needA) this.#draw(a, this.A, 'A');
    if (needB) this.#draw(b, this.B, 'B');
    this.P.edge.value = needB ? e : 1e6;
    this.r.setRenderTarget(null);
    this.r.render(this.quad, this.ortho);
  }
}
