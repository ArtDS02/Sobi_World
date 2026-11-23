// The toon look of the code-built geometry (docs/agent-loop/forest-3d/design.md §A "Shader toon + viền"): MeshToonMaterial with a
// three-step light ramp (0.45 / 0.75 / 1.0, nearest filter, so the steps stay crisp), vertex colours (a crown lighter toward its top,
// the lowest 15 % of an object darker where it meets the ground) times the per-instance colour, the shared wind (wind.ts), and the sky
// light read as one flat ambient (the hemisphere light by the normal would smear the three steps into a gradient). The steps are
// spread evenly over the cosine to the sun (the geometry's sun shines from behind-left, geo/light.ts, so a volume shows all three),
// and a shadowed point takes the dark step instead of a fourth, darker tone.
import * as THREE from 'three';
import { windPatch, type WindUniforms } from './wind';

/** The three light steps of the ramp. */
export const TOON_STEPS = [0.45, 0.75, 1] as const;
/** Where the steps change, as the cosine between the normal and the sun (below the first: dark, above the second: full). */
export const TOON_EDGES = [-1 / 3, 1 / 3] as const;
/** Texels of the ramp over the cosine -1 … 1 (a third of the range per 10, so the edges land on texel borders). */
const RAMP_TEXELS = 30;

let ramp: THREE.DataTexture | null = null;
let softRamp: THREE.DataTexture | null = null;

/** The soft ramp of the trees and bushes (design3-trees.md §A3): three steps 0.62 / 0.82 / 1.0, the dark one a cool tint (luma
 *  ≥ 0.6) that turns a shaded leaf toward the picture's measured shaded tone (#243928 / #1f3421, HSV hue 125–132°: the shade keeps
 *  its blue while red and green drop; U3c v2 Chỉ đạo 4 — the picture's numbers win); each change a smoothstep 0.12 wide. */
export const SOFT_DARK = [0.51, 0.6, 1] as const;
export const SOFT_STEPS = [0.62, 0.82, 1] as const;
const SOFT_WIDTH = 0.12;
const SOFT_TEXELS = 64;
/** How far a point in the sun's shadow moves toward the dark step (soft, not a cut). */
export const SOFT_SHADOW = 0.6;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The soft ramp's colour at a cosine to the sun (r, g, b). */
export function softAt(cos: number): [number, number, number] {
  const k1 = smooth(TOON_EDGES[0] - SOFT_WIDTH / 2, TOON_EDGES[0] + SOFT_WIDTH / 2, cos);
  const k2 = smooth(TOON_EDGES[1] - SOFT_WIDTH / 2, TOON_EDGES[1] + SOFT_WIDTH / 2, cos);
  return [0, 1, 2].map((c) => {
    const mid = SOFT_DARK[c]! + (SOFT_STEPS[1] - SOFT_DARK[c]!) * k1;
    return mid + (SOFT_STEPS[2] - mid) * k2;
  }) as [number, number, number];
}

/** The shared ramp: `hard` three steps one texel each, nearest filter (rocks, wood, small things); `soft` the trees' (64 texels,
 *  linear filter). */
export function toonRamp(kind: 'hard' | 'soft' = 'hard'): THREE.DataTexture {
  if (kind === 'soft') {
    if (softRamp) return softRamp;
    const data = new Uint8Array(SOFT_TEXELS * 4);
    for (let k = 0; k < SOFT_TEXELS; k += 1) {
      const c = softAt(-1 + ((k + 0.5) * 2) / SOFT_TEXELS);
      data.set([Math.round(c[0] * 255), Math.round(c[1] * 255), Math.round(c[2] * 255), 255], k * 4);
    }
    softRamp = new THREE.DataTexture(data, SOFT_TEXELS, 1, THREE.RGBAFormat);
    softRamp.minFilter = softRamp.magFilter = THREE.LinearFilter;
    softRamp.generateMipmaps = false;
    softRamp.needsUpdate = true;
    return softRamp;
  }
  if (ramp) return ramp;
  const data = new Uint8Array(RAMP_TEXELS * 4);
  for (let k = 0; k < RAMP_TEXELS; k += 1) {
    const cos = -1 + ((k + 0.5) * 2) / RAMP_TEXELS;
    const v = Math.round((cos >= TOON_EDGES[1] ? TOON_STEPS[2] : cos >= TOON_EDGES[0] ? TOON_STEPS[1] : TOON_STEPS[0]) * 255);
    data.set([v, v, v, 255], k * 4);
  }
  ramp = new THREE.DataTexture(data, RAMP_TEXELS, 1, THREE.RGBAFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}

export interface ToonOpts {
  /** Base colour (sRGB hex), multiplied by the vertex and instance colours. */
  color: number;
  /** Wind bend at the top, tiles (wind.ts BEND), 0 = still. */
  bend?: number;
  /** Height of the object in its own space (foot at y = 0), for the wind's height share. */
  height?: number;
  /** The geometry carries vertex colours. */
  vertexColors?: boolean;
  /** A two-sided leaf wound front-up: its underside (back faces) darkened to this share, 1 = as the top. */
  underside?: number;
  /** The trees' soft ramp (toonRamp('soft')) and soft shadow; the rest keep the crisp steps. */
  soft?: boolean;
}

// Patches of three's shader chunks: the sun's shadow is kept aside (not multiplied in), a shadowed point takes the dark step; the
// sky light is read straight up (flat ambient, a little under its full strength since it no longer falls off on the sides).
const SUN_SHADOW = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap';
const TOON_IRRADIANCE = 'vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;';
const DARK_OR_RAMP = `vec3 irradiance = ( toonShadow < .5 ? vec3( ${TOON_STEPS[0].toFixed(2)} ) : getGradientIrradiance( geometryNormal, directLight.direction ) ) * directLight.color; toonShadow = 1.;`;
const SOFT_OR_RAMP = `vec3 irradiance = mix( texture2D( gradientMap, vec2( dot( geometryNormal, directLight.direction ) * .5 + .5, .5 ) ).rgb, vec3( ${SOFT_DARK.map((v) => v.toFixed(2)).join(', ')} ), ${SOFT_SHADOW.toFixed(2)} * ( 1. - toonShadow ) ) * directLight.color; toonShadow = 1.;`;
const HEMI = 'getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )';
const FLAT_HEMI = 'getHemisphereLightIrradiance( hemisphereLights[ i ], vec3( 0., 1., 0. ) ) * .8';

/** The lit toon material of a kind. */
export function toonMaterial(u: WindUniforms, o: ToonOpts): THREE.MeshToonMaterial {
  const soft = !!o.soft;
  const mat = new THREE.MeshToonMaterial({ color: o.color, gradientMap: toonRamp(soft ? 'soft' : 'hard'), vertexColors: !!o.vertexColors });
  const bend = o.bend ?? 0;
  const under = o.underside ?? 1;
  mat.onBeforeCompile = (sh) => {
    windPatch(sh, u, bend, o.height ?? 1);
    if (under < 1) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
if (!gl_FrontFacing) diffuseColor.rgb *= ${under.toFixed(3)};`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nfloat toonShadow = 1.;')
      .replace('#include <lights_toon_pars_fragment>', THREE.ShaderChunk.lights_toon_pars_fragment.replace(TOON_IRRADIANCE, soft ? SOFT_OR_RAMP : DARK_OR_RAMP))
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(SUN_SHADOW, 'toonShadow = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap').replace(HEMI, FLAT_HEMI));
  };
  mat.customProgramCacheKey = () => `geo-toon-${bend}-${o.height ?? 1}-${under}-${soft ? 1 : 0}`;
  return mat;
}

/**
 * Vertex colours of an object standing at y = 0 and `height` tall: `top` lightens toward the top (share, e.g. 0.18 for a crown) and
 * the lowest 15 % of the height darkens down to `foot` at the ground (the contact shade). Writes the geometry's `color` attribute.
 */
export function shadeByHeight(geo: THREE.BufferGeometry, height: number, top = 0, foot = 0.62) {
  const pos = geo.getAttribute('position');
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 1) {
    const s = Math.min(1, Math.max(0, pos.getY(i) / height));
    const ao = s < 0.15 ? foot + (1 - foot) * (s / 0.15) : 1;
    const k = ao * (1 - top * 0.5 + top * s);
    col.set([k, k, k], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}
