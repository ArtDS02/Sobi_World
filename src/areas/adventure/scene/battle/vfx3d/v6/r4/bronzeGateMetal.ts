// The bronze of v6_045 "Thành Đồng Bất Diệt" (R4): a forged bar swept along a path (a bevelled cross-section with a bulged face,
// so its view-space normal turns across the bar and the paint lays bands of reflection that run along it: a dark belly, the
// bronze's own tone, a dark horizon line, a pale sky band and a hard highlight on the upper bevel, with a fresnel rim on every
// edge), the seams between its plates, a glint that runs along it and an inner face of another tone (the blue lining the plates
// show when they turn over). The same paint is put on solid chevrons (a bowed V extruded with bevels) for the defence marks.
// Pure functions of the values they are given.
import * as THREE from 'three';
import type { Rgb } from '../../fxKit';

type U = Record<string, { value: number }>;
const BAR_VERT = `attribute float aU; attribute float aBack; varying vec3 vN; varying vec3 vV; varying float vU; varying float vBack; varying float vWy;
void main(){ vec4 wp=modelMatrix*vec4(position,1.); vWy=wp.y; vec4 mv=viewMatrix*wp; vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vU=aU; vBack=aBack; gl_Position=projectionMatrix*mv; }`;
const PAINT = `
vec3 bronzePaint(vec3 n, vec3 v, vec3 tone, float u, float seg, float shine){
  // An imagined sky above and warm ground below, seen in the reflection: bands by how far the reflected ray turns up.
  vec3 r=reflect(-v,n);
  float up=r.y*.8+n.y*.25;
  vec3 col=mix(tone*.32,tone*.98,smoothstep(-.55,-.2,up));
  col=mix(col,tone*1.38+.1,smoothstep(.0,.2,up));
  col=mix(col,vec3(1.5,1.36,1.02),smoothstep(.34,.5,up));
  col=mix(col,tone*1.1+.15,smoothstep(.8,.95,up)*.6);
  // A hard key light up and a little left: on the rounded face it is a bright streak running the whole length.
  float sp=pow(max(dot(r,normalize(vec3(-.2,.45,.87))),0.),10.);
  col+=vec3(1.3,1.18,.92)*sp*.9;
  // Every edge turned away from the eye catches a rim of light (the bevels read as metal, not paint).
  float fr=pow(1.-abs(dot(n,v)),3.);
  col+=(tone*.8+.22)*fr*.75;
  // Dark seams between the plates, a bright lip just after each.
  if(seg>.5){ float f=fract(u*seg); col=mix(col,tone*.2,(smoothstep(.03,0.,f)+smoothstep(.97,1.,f))*.7); col+=tone*.4*smoothstep(.03,.05,f)*(1.-smoothstep(.05,.1,f)); }
  // A glint running along the bar.
  float g=exp(-pow((u-shine)/.04,2.));
  col+=vec3(1.4,1.28,1.05)*g*(.35+.65*smoothstep(-.3,.4,up));
  return col;
}`;
const BAR_FRAG = `
varying vec3 vN; varying vec3 vV; varying float vU; varying float vBack; varying float vWy;
uniform vec3 uTone, uBack; uniform float uFade, uFlash, uShine, uSeg, uKeep, uClip, uBackGlow;
${PAINT}
void main(){
  if(vU>uKeep || (uClip>.5 && vWy<0.)) discard;
  vec3 tone=mix(uTone,uBack,vBack);
  vec3 col=bronzePaint(normalize(vN),vV,tone,vU,uSeg,uShine);
  col+=uBack*vBack*uBackGlow*.3;
  col*=1.+uFlash;
  gl_FragColor=vec4(col,uFade);
}`;

export interface BronzeMat {
  mat: THREE.ShaderMaterial;
  /** `fade`, `flash` (brightens all), `shine` the glint's place along the bar (its `aU`), `backGlow` lights the inner face. */
  set(fade: number, flash?: number, shine?: number, backGlow?: number): void;
  u: U;
}
/** Bronze paint for a swept bar: `seg` seams per unit of `aU` (0 none); `back` the tone of its inner face. */
export function bronzeMat(tone: Rgb, back: Rgb = tone, seg = 0, clip = false): BronzeMat {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTone: { value: new THREE.Vector3(...tone) }, uBack: { value: new THREE.Vector3(...back) }, uFade: { value: 1 }, uFlash: { value: 0 }, uShine: { value: -9 }, uSeg: { value: seg }, uKeep: { value: 9 }, uClip: { value: clip ? 1 : 0 }, uBackGlow: { value: 0 } },
    vertexShader: BAR_VERT, fragmentShader: BAR_FRAG, transparent: true, side: THREE.DoubleSide,
  });
  const u = mat.uniforms as U;
  return {
    mat,
    u,
    set(fade, flash = 0, shine = -9, backGlow = 0) {
      u.uFade!.value = fade;
      u.uFlash!.value = flash;
      u.uShine!.value = shine;
      u.uBackGlow!.value = backGlow;
      mat.visible = fade > 0.01;
    },
  };
}

/** The bar's cross-section, a convex loop in (across, depth), both −0.5..0.5: a bulged face, chamfers, flat sides, a flat back. */
const LOOP: [number, number][] = [];
const NORM: [number, number][] = [];
const FLAT: boolean[] = [];
{
  const face = (a: number) => 0.1 + 0.4 * Math.cos((Math.PI * a) / 0.9);
  const slope = (a: number) => -0.4 * (Math.PI / 0.9) * Math.sin((Math.PI * a) / 0.9);
  for (let i = 0; i <= 8; i++) {
    const a = -0.42 + (0.84 * i) / 8;
    LOOP.push([a, face(a)]);
    const l = Math.hypot(slope(a), 1);
    NORM.push([-slope(a) / l, 1 / l]);
    FLAT.push(false);
  }
  const flat = (a: number, d: number) => {
    LOOP.push([a, d]);
    NORM.push([0, 0]);
    FLAT.push(true);
  };
  flat(0.5, 0);
  flat(0.5, -0.2);
  // The back is rounded too (a little flatter), so the inner face a plate bares when it turns over is shaded, not a flat card.
  for (let i = 0; i <= 8; i++) {
    const a = 0.42 - (0.84 * i) / 8;
    LOOP.push([a, -0.22 - 0.28 * Math.cos((Math.PI * a) / 0.9)]);
    const sl = 0.28 * (Math.PI / 0.9) * Math.sin((Math.PI * a) / 0.9);
    const l = Math.hypot(sl, 1);
    NORM.push([sl / l, -1 / l]);
    FLAT.push(false);
  }
  flat(-0.5, -0.2);
  flat(-0.5, 0);
}
const EDGES = LOOP.length;

export interface Frame {
  p: THREE.Vector3;
  /** Across the bar (the cross-section's first axis) and its depth (the bulged face looks along +d); both unit, ⟂ the path. */
  a: THREE.Vector3;
  d: THREE.Vector3;
}
export const frame = (): Frame => ({ p: new THREE.Vector3(), a: new THREE.Vector3(), d: new THREE.Vector3() });

export interface Bar {
  geo: THREE.BufferGeometry;
  /** Lays the bar along `samples` frames from `at(k, out)`, `band` across and `thick` deep; `u(k)` the paint's place along it. */
  bend(at: (k: number, out: Frame) => void, band: number, thick: number, u: (k: number) => number): void;
}
/** A bar of `samples` stations along its path, capped at both ends. */
export function bar(samples: number): Bar {
  const S = samples;
  const ring = EDGES * 2;
  const capAt = S * ring;
  const count = capAt + 2 * (EDGES + 1);
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const us = new Float32Array(count);
  const back = new Float32Array(count);
  const idx: number[] = [];
  for (let k = 0; k < S; k++) {
    for (let e = 0; e < EDGES; e++) {
      // The back face and its chamfers carry the inner tone.
      const d = (LOOP[e]![1] + LOOP[(e + 1) % EDGES]![1]) / 2;
      back[k * ring + e * 2] = back[k * ring + e * 2 + 1] = d < -0.12 ? 1 : 0;
      if (k < S - 1) {
        const v = k * ring + e * 2;
        idx.push(v, v + 1, v + ring, v + 1, v + ring + 1, v + ring);
      }
    }
  }
  for (let c = 0; c < 2; c++) {
    const o = capAt + c * (EDGES + 1);
    for (let e = 0; e < EDGES; e++) idx.push(o, o + 1 + e, o + 1 + ((e + 1) % EDGES));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('aU', new THREE.BufferAttribute(us, 1));
  geo.setAttribute('aBack', new THREE.BufferAttribute(back, 1));
  geo.setIndex(idx);
  const F = Array.from({ length: S }, frame);
  const t = new THREE.Vector3();
  const n = new THREE.Vector3();
  const put = (v: number, f: Frame, a: number, d: number, band: number, thick: number) => {
    pos[v * 3] = f.p.x + f.a.x * a * band + f.d.x * d * thick;
    pos[v * 3 + 1] = f.p.y + f.a.y * a * band + f.d.y * d * thick;
    pos[v * 3 + 2] = f.p.z + f.a.z * a * band + f.d.z * d * thick;
  };
  const putN = (v: number, x: number, y: number, z: number) => {
    nor[v * 3] = x;
    nor[v * 3 + 1] = y;
    nor[v * 3 + 2] = z;
  };
  return {
    geo,
    bend(at, band, thick, u) {
      for (let k = 0; k < S; k++) at(k, F[k]!);
      for (let k = 0; k < S; k++) {
        const f = F[k]!;
        const uk = u(k);
        for (let e = 0; e < EDGES; e++) {
          const e1 = (e + 1) % EDGES;
          const v = k * ring + e * 2;
          const [a0, d0] = LOOP[e]!;
          const [a1, d1] = LOOP[e1]!;
          put(v, f, a0, d0, band, thick);
          put(v + 1, f, a1, d1, band, thick);
          us[v] = us[v + 1] = uk;
          if (FLAT[e] || FLAT[e1]) {
            // A flat face: one normal, square to the edge and away from the middle.
            let na = (d1 - d0) * thick;
            let nd = -(a1 - a0) * band;
            if (na * (a0 + a1) + nd * (d0 + d1) < 0) {
              na = -na;
              nd = -nd;
            }
            n.copy(f.a).multiplyScalar(na).addScaledVector(f.d, nd).normalize();
            putN(v, n.x, n.y, n.z);
            putN(v + 1, n.x, n.y, n.z);
          } else {
            for (const [w, j] of [[v, e], [v + 1, e1]] as const) {
              const [na, nd] = NORM[j]!;
              n.copy(f.a).multiplyScalar(na / band).addScaledVector(f.d, nd / thick).normalize();
              putN(w, n.x, n.y, n.z);
            }
          }
        }
      }
      for (let c = 0; c < 2; c++) {
        const k = c ? S - 1 : 0;
        const f = F[k]!;
        t.subVectors(F[Math.min(S - 1, k + 1)]!.p, F[Math.max(0, k - 1)]!.p).normalize();
        if (!c) t.negate();
        const o = capAt + c * (EDGES + 1);
        put(o, f, 0, 0, band, thick);
        putN(o, t.x, t.y, t.z);
        us[o] = u(k);
        for (let e = 0; e < EDGES; e++) {
          const [a0, d0] = LOOP[e]!;
          put(o + 1 + e, f, a0, d0, band, thick);
          putN(o + 1 + e, t.x, t.y, t.z);
          us[o + 1 + e] = u(k);
        }
      }
      for (const name of ['position', 'normal', 'aU'] as const) (geo.attributes[name] as THREE.BufferAttribute).needsUpdate = true;
    },
  };
}

const CHEV_VERT = `attribute vec3 iPos; attribute vec4 iMisc; attribute vec3 iCol; varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vA;
void main(){
  float c=cos(iMisc.z), s=sin(iMisc.z), ct=cos(iMisc.w), st=sin(iMisc.w);
  mat3 R=mat3(1.,0.,0., 0.,ct,st, 0.,-st,ct)*mat3(c,s,0., -s,c,0., 0.,0.,1.);
  vec4 mv=modelViewMatrix*vec4(iPos+R*position*iMisc.x,1.);
  vN=normalize(normalMatrix*(R*normal)); vV=normalize(-mv.xyz); vCol=iCol; vA=iMisc.y;
  gl_Position=iMisc.y<.004?vec4(2.,2.,2.,1.):projectionMatrix*mv;
}`;
const CHEV_FRAG = `varying vec3 vN; varying vec3 vV; varying vec3 vCol; varying float vA;
${PAINT}
void main(){ gl_FragColor=vec4(bronzePaint(normalize(vN),vV,vCol,0.,0.,-9.),vA); }`;

export interface Chevrons {
  /** Chevron `i` at `p`, `size` across, `alpha`, its own turn `spin` (its tip is up at 0); it leans back to face the camera. */
  put(i: number, p: THREE.Vector3, size: number, col: Rgb, alpha: number, spin?: number): void;
  hide(i: number): void;
  flush(): void;
}
/** `n` solid chevrons: a bowed V (rounded tips, no straight edges) extruded with bevels, painted like the bronze bar. */
export function chevrons(root: THREE.Object3D, n: number): Chevrons {
  const s = new THREE.Shape();
  s.moveTo(0, 0.42);
  s.quadraticCurveTo(0.3, 0.22, 0.5, -0.16);
  s.quadraticCurveTo(0.5, -0.34, 0.33, -0.3);
  s.quadraticCurveTo(0.17, -0.02, 0, 0.08);
  s.quadraticCurveTo(-0.17, -0.02, -0.33, -0.3);
  s.quadraticCurveTo(-0.5, -0.34, -0.5, -0.16);
  s.quadraticCurveTo(-0.3, 0.22, 0, 0.42);
  const base = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 3, curveSegments: 6 });
  base.center();
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', base.attributes.position!);
  geo.setAttribute('normal', base.attributes.normal!);
  if (base.index) geo.setIndex(base.index);
  const iPos = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  const iMisc = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  const iCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  geo.setAttribute('iPos', iPos);
  geo.setAttribute('iMisc', iMisc);
  geo.setAttribute('iCol', iCol);
  geo.instanceCount = n;
  const mat = new THREE.ShaderMaterial({ vertexShader: CHEV_VERT, fragmentShader: CHEV_FRAG, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  root.add(mesh);
  return {
    put(i, p, size, col, alpha, spin = 0) {
      iPos.setXYZ(i, p.x, p.y, p.z);
      iMisc.setXYZW(i, size, alpha, spin, -0.5);
      iCol.setXYZ(i, col[0], col[1], col[2]);
    },
    hide(i) {
      iMisc.setY(i, 0);
    },
    flush() {
      iPos.needsUpdate = true;
      iMisc.needsUpdate = true;
      iCol.needsUpdate = true;
    },
  };
}
