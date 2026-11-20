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

/** The shared three-step ramp (one texel per step, nearest filter). */
export function toonRamp(): THREE.DataTexture {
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
}

// Patches of three's shader chunks: the sun's shadow is kept aside (not multiplied in), a shadowed point takes the dark step; the
// sky light is read straight up (flat ambient, a little under its full strength since it no longer falls off on the sides).
const SUN_SHADOW = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap';
const TOON_IRRADIANCE = 'vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;';
const DARK_OR_RAMP = `vec3 irradiance = ( toonShadow < .5 ? vec3( ${TOON_STEPS[0].toFixed(2)} ) : getGradientIrradiance( geometryNormal, directLight.direction ) ) * directLight.color; toonShadow = 1.;`;
const HEMI = 'getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )';
const FLAT_HEMI = 'getHemisphereLightIrradiance( hemisphereLights[ i ], vec3( 0., 1., 0. ) ) * .8';

/** The lit toon material of a kind. */
export function toonMaterial(u: WindUniforms, o: ToonOpts): THREE.MeshToonMaterial {
  const mat = new THREE.MeshToonMaterial({ color: o.color, gradientMap: toonRamp(), vertexColors: !!o.vertexColors });
  const bend = o.bend ?? 0;
  const under = o.underside ?? 1;
  mat.onBeforeCompile = (sh) => {
    windPatch(sh, u, bend, o.height ?? 1);
    if (under < 1) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
if (!gl_FrontFacing) diffuseColor.rgb *= ${under.toFixed(3)};`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nfloat toonShadow = 1.;')
      .replace('#include <lights_toon_pars_fragment>', THREE.ShaderChunk.lights_toon_pars_fragment.replace(TOON_IRRADIANCE, DARK_OR_RAMP))
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(SUN_SHADOW, 'toonShadow = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap').replace(HEMI, FLAT_HEMI));
  };
  mat.customProgramCacheKey = () => `geo-toon-${bend}-${o.height ?? 1}-${under}`;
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
