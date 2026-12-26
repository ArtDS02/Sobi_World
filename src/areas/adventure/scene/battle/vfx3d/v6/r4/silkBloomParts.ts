// Pieces of v6_041 "Lụa Lửa Khai Hoa" (R4) that are not in the shared part kits. A band of silk: a strip of segments whose centre
// line and cross direction are recomputed every frame, cupped across (its two edges curl toward one face), so a petal is a curved
// scoop of cloth with depth, not a flat card; the inner face orange-gold, the outer face deep crimson (picked by which face looks at
// the camera), lit across its curve, a pale sheen sliding along it, its hem eaten by noise, and holes that burn open from the tip
// behind a charred band and a gold-hot rim. And a hem of fire: a strip of painted flame standing on a band's outline (its foot
// sunk into the silk), tongues torn off by rising noise, white-gold at the foot and red at the ragged top. Pure functions of what
// they are given.
import * as THREE from 'three';
import { NOISE, RAMPS, UV_VERT } from '../../glsl';

const SILK_VERT = `
attribute vec3 aN; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){ vUv=uv; vN=aN; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const SILK_FRAG = `
${NOISE}
varying vec2 vUv; varying vec3 vN; varying vec3 vW; uniform float uT, uFade, uBurn, uTint, uHeat, uSeed, uRoot, uLum, uDeep;
void main(){
  float u=vUv.x, v=vUv.y, across=abs(v-.5)*2.;
  float n=fbm(vec2(u*6.+uSeed, v*2.5-uT*.4));
  // The hem is eaten by noise (torn, singed), never a ruler line.
  float e=across+(n-.5)*.24;
  float a=smoothstep(1.,.9,e);
  // Burning away: holes open from the tip toward the root along the noise; a charred band, then a gold-hot rim, run ahead.
  float b=fbm(vec2(u*4.+uSeed*2., v*3.+uT*.3))*.5+(1.-u)*.5;
  float d=b-uBurn*1.08+.04;
  a*=smoothstep(0.,.04,d);
  float rim=(1.-smoothstep(0.,.07,d))*step(.001,uBurn);
  float charred=(1.-smoothstep(.05,.24,d))*step(.001,uBurn);
  vec3 V=normalize(cameraPosition-vW);
  vec3 N=normalize(vN);
  bool inner=dot(N,V)>0.;
  if(!inner) N=-N;
  // Lit by its curve: strong light-to-shade across the cupped cloth, a sheen where it turns edge-on.
  float lit=.4+.78*max(dot(N,normalize(vec3(-.35,.85,.45))),0.)+.26*pow(1.-abs(dot(N,V)),2.);
  // Inner face: gold-hot at the root, flame orange through the body, red toward the tip. Outer face: deep crimson.
  vec3 face=inner ? mix(mix(vec3(1.3,.98,.42),vec3(1.12,.5,.09),smoothstep(.08,.5,u)),vec3(.95,.24,.05),smoothstep(.78,1.,u))*(.88+.24*n)
    : mix(vec3(.5,.04,.05),vec3(.85,.18,.06),n*.7+.3*(1.-u));
  vec3 leaf=inner ? vec3(.5,.95,.38) : vec3(.12,.42,.17);
  vec3 col=mix(face,leaf,uTint)*lit;
  // Pleats running down the cloth: soft folds across it, shaded light and dark.
  float pleat=.5+.5*sin(v*18.85+n*2.4+u*2.);
  col*=.72+.36*pleat;
  // A reflection running lengthwise (silk), wandering across the band; a fainter band sliding along it.
  float sv=.3+.12*sin(u*6.+uT*1.4+uSeed);
  float streak=exp(-pow((v-sv)*11.,2.))*smoothstep(0.,.15,u)*smoothstep(1.,.82,u);
  col+=vec3(1.,.9,.68)*streak*(inner ? .7 : .4)*(1.-.4*uTint);
  float sh=pow(max(0.,1.-abs(fract(u*1.2-uT*.5+v*.3)-.5)*3.),3.);
  col+=vec3(1.,.88,.6)*sh*(inner ? .22 : .1)*(1.-.6*uTint);
  // Depth in the cup: dark down at the root and in the gaps the next petals overlap (the root's sides).
  float ao=smoothstep(0.,.45,u)*(1.-.5*across*(1.-smoothstep(.15,.6,u)));
  col*=mix(1.,.3+.7*ao,uDeep);
  // The hem: a dark crease just inside it, then a bright rolled edge; fire catches its outer part (the hem fire stands on it).
  col*=1.-.3*smoothstep(.5,.66,e)*(1.-smoothstep(.68,.78,e));
  col+=vec3(1.,.78,.42)*smoothstep(.72,.84,e)*(1.-smoothstep(.86,.96,e))*.5;
  float hot=smoothstep(.74,.97,e)*smoothstep(uRoot,uRoot+.5,u)*uHeat*(1.-uTint);
  col=mix(col,vec3(1.35,.82,.28),clamp(hot,0.,1.)*.7);
  col*=uLum;
  col=mix(col,vec3(.16,.04,.03),charred*.85);
  col=mix(col,vec3(1.6,1.1,.42),rim);
  gl_FragColor=vec4(col,a*uFade);
}`;

/** Columns across a band: the cup needs a middle line. */
const COLS = 5;

export interface Silk {
  mesh: THREE.Mesh;
  /**
   * Lays the band along `at(u 0..1, centre, side)` (world; `side` any vector across the band), `wide(u)` its half width, `cup(u)`
   * how far its edges curl toward one face (share of the half width; the sign picks the face).
   */
  pose(at: (u: number, c: THREE.Vector3, side: THREE.Vector3) => void, wide: (u: number) => number, cup: (u: number) => number): void;
  /** Seconds, fade, burn 0..1, green tint 0..1, fire on the hem 0..1. */
  set(sec: number, fade: number, burn?: number, tint?: number, heat?: number): void;
  /**
   * A point of the outline from the left edge at `from` up round the tip and down the right edge (t 0..1), and the way out of the
   * band there (unit). Valid after `pose`.
   */
  edge(t: number, from: number, out: THREE.Vector3, way: THREE.Vector3): THREE.Vector3;
  /** Fixed look: brightness, how dark it goes deep at the root (0..1), where the hem starts to burn (share of the length). */
  look(lum: number, deep: number, root?: number): void;
}

const C: THREE.Vector3[] = [];
const S: THREE.Vector3[] = [];
const Tn = new THREE.Vector3();
const W = new THREE.Vector3();
const N = new THREE.Vector3();
const Q = new THREE.Vector3();
const Q2 = new THREE.Vector3();
/** A band of silk of `segs` segments. */
export function silk(root: THREE.Object3D, segs: number, seed: number): Silk {
  const n = segs + 1;
  const geo = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(n * COLS * 3), 3);
  const nor = new THREE.BufferAttribute(new Float32Array(n * COLS * 3), 3);
  pos.setUsage(THREE.DynamicDrawUsage);
  nor.setUsage(THREE.DynamicDrawUsage);
  const uv = new Float32Array(n * COLS * 2);
  const idx: number[] = [];
  for (let k = 0; k < n; k++)
    for (let j = 0; j < COLS; j++) {
      uv.set([k / segs, j / (COLS - 1)], (k * COLS + j) * 2);
      const i = k * COLS + j;
      if (k < segs && j < COLS - 1) idx.push(i, i + 1, i + COLS, i + 1, i + COLS + 1, i + COLS);
    }
  geo.setAttribute('position', pos);
  geo.setAttribute('aN', nor);
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uFade: { value: 0 }, uBurn: { value: 0 }, uTint: { value: 0 }, uHeat: { value: 0 }, uSeed: { value: seed * 2.9 }, uRoot: { value: 0.3 }, uLum: { value: 1 }, uDeep: { value: 0 } },
    vertexShader: SILK_VERT, fragmentShader: SILK_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 5;
  root.add(mesh);
  const un = mat.uniforms as Record<string, { value: number }>;
  while (C.length < n) C.push(new THREE.Vector3());
  while (S.length < n) S.push(new THREE.Vector3());
  const vtx = (k: number, j: number, out: THREE.Vector3) => out.fromBufferAttribute(pos, k * COLS + j);
  return {
    mesh,
    pose(at, wide, cup) {
      for (let k = 0; k < n; k++) at(k / segs, C[k]!, S[k]!);
      for (let k = 0; k < n; k++) {
        Tn.subVectors(C[Math.min(segs, k + 1)]!, C[Math.max(0, k - 1)]!).normalize();
        W.copy(S[k]!).addScaledVector(Tn, -S[k]!.dot(Tn)).normalize();
        N.crossVectors(Tn, W).normalize();
        const hw = wide(k / segs);
        const cp = cup(k / segs);
        const c = C[k]!;
        for (let j = 0; j < COLS; j++) {
          const s = (j / (COLS - 1)) * 2 - 1;
          const i = k * COLS + j;
          pos.setXYZ(i, c.x + W.x * hw * s + N.x * cp * hw * s * s, c.y + W.y * hw * s + N.y * cp * hw * s * s, c.z + W.z * hw * s + N.z * cp * hw * s * s);
          // Normal of the cupped surface: N leans away from the curl toward each edge.
          Q.copy(N).addScaledVector(W, -2 * cp * s).normalize();
          nor.setXYZ(i, Q.x, Q.y, Q.z);
        }
      }
      pos.needsUpdate = true;
      nor.needsUpdate = true;
    },
    set(sec, fade, burn = 0, tint = 0, heat = 0) {
      mesh.visible = fade > 0.01 && burn < 0.99;
      un.uT!.value = sec;
      un.uFade!.value = fade;
      un.uBurn!.value = burn;
      un.uTint!.value = tint;
      un.uHeat!.value = heat;
    },
    look(lum, deep, root = 0.3) {
      un.uLum!.value = lum;
      un.uDeep!.value = deep;
      un.uRoot!.value = root;
    },
    edge(t, from, out, way) {
      const left = t < 0.5;
      const u = left ? from + (1 - from) * (t / 0.5) : 1 - (1 - from) * ((t - 0.5) / 0.5);
      const f = u * segs;
      const k = Math.min(segs - 1, Math.floor(f));
      const w = f - k;
      const j = left ? 0 : COLS - 1;
      vtx(k, j, out).lerp(vtx(k + 1, j, Q), w);
      // Out of the band: from its middle line to the edge, turning to the band's own direction toward the tip.
      vtx(k, 2, Q).lerp(vtx(k + 1, 2, Q2), w);
      way.subVectors(out, Q);
      const len = way.length();
      vtx(k + 1, 2, Q2).sub(vtx(k, 2, Q)).normalize();
      way.normalize().multiplyScalar(1 - u ** 3).addScaledVector(Q2, u ** 3 + (len < 1e-4 ? 1 : 0)).normalize();
      return out;
    },
  };
}

const FIRE_FRAG = `
${NOISE}${RAMPS}
varying vec2 vUv; uniform float uT, uFade, uSeed, uLen;
void main(){
  float x=vUv.x*uLen, y=vUv.y;
  // Noise climbs faster than the fire is tall: tongues tear off the top; the foot is one unbroken seam along the silk.
  float n=fbm(vec2(x*1.1+uSeed, y*1.7-uT*2.5));
  float n2=fbm(vec2(x*2.6+uSeed*2., y*3.4-uT*3.9));
  float body=(1.-y)*.95+(n-.5)*1.35+(n2-.5)*.5-.12;
  float ends=smoothstep(0.,.07,vUv.x)*smoothstep(1.,.93,vUv.x);
  float a=smoothstep(.06,.24,body*mix(.55,1.,ends))*smoothstep(0.,.06,y);
  float heat=clamp(body*.9+(1.-y)*.4,0.,1.2);
  vec3 col=fireRamp(heat)*(1.+smoothstep(.8,1.15,heat)*1.1);
  gl_FragColor=vec4(col,a*uFade);
}`;

export interface HemFire {
  mesh: THREE.Mesh;
  /**
   * Stands the fire along `base(t 0..1, foot, way)` (world foot point and the way out of the silk there); `tall(t)` its height.
   * It rises between the way out and up, and always faces the camera across the line.
   */
  pose(base: (t: number, foot: THREE.Vector3, way: THREE.Vector3) => void, tall: (t: number) => number): void;
  /** Seconds, fade, and how many tongues fit along it. */
  set(sec: number, fade: number, tongues: number): void;
}

const CAM_AT = new THREE.Vector3(0, 23.7, 36.4);
const UP = new THREE.Vector3(0, 1, 0);
const F: THREE.Vector3[] = [];
const O: THREE.Vector3[] = [];
const V = new THREE.Vector3();
const E = new THREE.Vector3();
const U2 = new THREE.Vector3();
/** A hem of fire of `segs` segments. */
export function hemFire(root: THREE.Object3D, segs: number, seed: number): HemFire {
  const n = segs + 1;
  const geo = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(n * 6), 3);
  pos.setUsage(THREE.DynamicDrawUsage);
  const uv = new Float32Array(n * 4);
  const idx: number[] = [];
  for (let k = 0; k < n; k++) {
    uv.set([k / segs, 0, k / segs, 1], k * 4);
    if (k < segs) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
  }
  geo.setAttribute('position', pos);
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uFade: { value: 0 }, uSeed: { value: seed * 3.3 }, uLen: { value: 4 } },
    vertexShader: UV_VERT, fragmentShader: FIRE_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 6;
  root.add(mesh);
  const un = mat.uniforms as Record<string, { value: number }>;
  while (F.length < n) F.push(new THREE.Vector3());
  while (O.length < n) O.push(new THREE.Vector3());
  return {
    mesh,
    pose(base, tall) {
      for (let k = 0; k < n; k++) base(k / segs, F[k]!, O[k]!);
      for (let k = 0; k < n; k++) {
        const p = F[k]!;
        V.subVectors(CAM_AT, p).normalize();
        Tn.subVectors(F[Math.min(segs, k + 1)]!, F[Math.max(0, k - 1)]!);
        // Square to the line on screen, on the side the silk opens to; then leaned up (fire rises), kept in the screen's plane.
        E.crossVectors(V, Tn).normalize();
        U2.copy(O[k]!).multiplyScalar(0.8).addScaledVector(UP, 0.7);
        if (E.dot(U2) < 0) E.negate();
        U2.copy(UP).addScaledVector(V, -UP.dot(V));
        E.addScaledVector(U2, 0.75).normalize();
        const h = tall(k / segs);
        pos.setXYZ(k * 2, p.x - E.x * 0.28 * h, p.y - E.y * 0.28 * h, p.z - E.z * 0.28 * h);
        pos.setXYZ(k * 2 + 1, p.x + E.x * h, p.y + E.y * h, p.z + E.z * h);
      }
      pos.needsUpdate = true;
    },
    set(sec, fade, tongues) {
      mesh.visible = fade > 0.01;
      un.uT!.value = sec;
      un.uFade!.value = fade;
      un.uLen!.value = tongues;
    },
  };
}
