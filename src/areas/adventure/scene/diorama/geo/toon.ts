// The toon look of the code-built geometry (docs/agent-loop/forest-3d/design.md §A "Shader toon + viền"): MeshToonMaterial with a
// three-step light ramp (0.45 / 0.75 / 1.0, nearest filter, so the steps stay crisp), vertex colours (a crown lighter toward its top,
// the lowest 15 % of an object darker where it meets the ground) times the per-instance colour, the shared wind (wind.ts), and the sky
// light read as one flat ambient (the hemisphere light by the normal would smear the three steps into a gradient). The steps are
// spread evenly over the cosine to the sun (the geometry's sun shines from behind-left, geo/light.ts, so a volume shows all three),
// and a shadowed point takes the dark step instead of a fourth, darker tone.
// O6 (design4 §A3): a thin rim on the sunward upper edge; O2: the per-instance contact shade of the lowest 30 % (`ao`).
// Leaf cells (design4 §A2.3–5, `cells`): on a crown's fragments (kit/crown.ts `cellP`, w = 1) the shader evaluates the Worley field of
// kit/cells.ts, tips the normal into each cluster's own dome (so the soft ramp parts light from shade PER CLUSTER), darkens the gaps
// and puts a sunlit fleck on a share of the sunlit clusters; the plain path (`baked`: Lod ≥ 1, light quality) reads the same gaps
// and flecks baked into the vertices (`cellBake`). `cellDepthMaterial` lets the sun through a share of the gaps (dappled shadow).
import * as THREE from 'three';
import { CELLS_GLSL, FLECK_R, FLECK_SHARE, FLECK_SUN, GAP_DARK, GAP_W, HOLE_R, HOLE_SHARE } from './kit/cells';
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
  /** The copies carry the per-instance `aoLow` (overlap.ts O2): their lowest 30 % darkened by that share. */
  ao?: boolean;
  /** O6 rim, default on; off for the plain crowns (their few flat facets near grazing would each light up, not just the rim). */
  rim?: boolean;
  /** Leaf cells of a crown: `shader` evaluated per fragment (the full crown in full quality), `baked` read from the vertices. */
  cells?: 'shader' | 'baked';
  /** The sunlit fleck's colour (linear), with `cells`. */
  fleck?: THREE.Color;
}

/** How far a cluster's normal is tipped by its offset from the cluster's middle (design4 §A2.3 asks n + 1.1 · tangent; 1.1 tipped
 *  a cluster's rim only ~29°, too little for the soft ramp to part a cluster's lit top from its shaded lip: C1b sheet). */
export const CELL_TIP = 1.8;
/** Width (F2 − F1, cells) over which a cluster's tip and paint fade out toward its border (soft cauliflower, not scales). */
export const CELL_SOFT = 0.3;
/** Share of the gap's darkening left on a cluster's sunward side (the picture's gaps are the shade under the next cluster's lip; 0.35
 *  drew every border as a dark line, a cobbled net: C1b v1 sheet). */
export const GAP_LIT = 0;
/** A cluster's paint: darker by PUFF[0] at its far lip, lighter by PUFF[1] at its sunward side. */
export const PUFF: readonly [number, number] = [0.45, 0.25];
/** The fleck's spot sits this far (cells) from the cluster's middle toward the sun, and how far it moves to the fleck tone. */
const FLECK_SHIFT = 0.2;
const FLECK_MIX = 0.85;

const CELL_VERT_PARS = `attribute vec4 cellP;
attribute vec2 cellBake;
varying vec4 vCellP;
varying vec3 vCellR0;
varying vec3 vCellR1;
varying vec3 vCellR2;`;
const CELL_VERT = /* glsl */ `
vCellP = cellP;
#ifdef USE_INSTANCING
  mat3 cellM = mat3( modelViewMatrix * instanceMatrix );
#else
  mat3 cellM = mat3( modelViewMatrix );
#endif
vCellR0 = normalize( cellM[ 0 ] ); vCellR1 = normalize( cellM[ 1 ] ); vCellR2 = normalize( cellM[ 2 ] );`;
const CELL_FRAG_PARS = `uniform vec3 cellFleck;
varying vec4 vCellP;
varying vec3 vCellR0;
varying vec3 vCellR1;
varying vec3 vCellR2;
${CELLS_GLSL}`;
const CELL_FRAG = /* glsl */ `
if ( vCellP.w > .5 ) {
  vec2 cf = cellsAt( vCellP.xyz, 0u );
  vec3 cd = mat3( vCellR0, vCellR1, vCellR2 ) * ( vCellP.xyz - cellC );
  vec3 envN = normal;
  // The tip fades out toward the cell border (both sides meet on the envelope: no hard line round every cluster, C1b v2 "scales").
  vec3 tangR = cd - envN * dot( envN, cd );
  vec3 tang = tangR * smoothstep( 0., ${CELL_SOFT.toFixed(2)}, cf.y - cf.x );
  normal = normalize( envN + ${CELL_TIP.toFixed(2)} * tang );
  geoRimN = envN;
  float gapK = 1.;
#if NUM_DIR_LIGHTS > 0
  vec3 sunV = directionalLights[ 0 ].direction;
  // The gap reads as the shade under a cluster's lip: full on the side away from the sun, GAP_LIT of it on the sunward side.
  vec3 sunT = sunV - envN * dot( envN, sunV );
  gapK = mix( ${GAP_LIT.toFixed(2)}, 1., smoothstep( -.2, .5, -dot( tangR, sunT ) / max( 1e-4, length( tangR ) * length( sunT ) ) ) );
  // Each cluster painted as a puff: lighter toward its sunward side, darker toward its far lip (the soft ramp alone moves a cluster
  // only one step, 18 %).
  float side = clamp( dot( tang, sunT ) / max( 1e-4, .5 * length( sunT ) ), -1., 1. );
  diffuseColor.rgb *= mix( ${(1 - PUFF[0]).toFixed(2)}, ${(1 + PUFF[1]).toFixed(2)}, .5 + .5 * side );
#endif
  diffuseColor.rgb *= mix( 1., ${GAP_DARK.toFixed(2)}, gapK * ( 1. - smoothstep( 0., ${GAP_W.toFixed(3)}, cf.y - cf.x ) ) );
#if NUM_DIR_LIGHTS > 0
  if ( dot( envN, sunV ) > ${FLECK_SUN.toFixed(2)} && cellPick( cellId ) < ${FLECK_SHARE.toFixed(2)} ) {
    float rad = mix( ${FLECK_R[0].toFixed(2)}, ${FLECK_R[1].toFixed(2)}, cellShare( cellId ) );
    vec3 spot = tang - ${FLECK_SHIFT.toFixed(2)} * ( sunV - envN * dot( envN, sunV ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, cellFleck, ${FLECK_MIX.toFixed(2)} * ( 1. - smoothstep( rad * .7, rad, length( spot ) ) ) );
  }
#endif
}`;
const BAKED_VERT_PARS = `attribute vec2 cellBake;
uniform vec3 cellFleck;`;
const BAKED_VERT = `#include <color_vertex>\nvColor.rgb = mix( vColor.rgb * cellBake.x, cellFleck, cellBake.y );`;

/** O6 (design4 §A3): the sunward rim, `RIM · (1 − |n·v|)³ · max(0, n.y)` on the side facing the sun, a share of the sunlit colour. */
export const RIM = 0.25;
/** O6 on a leaf-cell crown: its envelope turns slowly toward the silhouette, so the rim's falloff is steeper there (3 drew a wide
 *  glossy band along a crown's sunward top, C1b sheet; the contract's band is 1–2 px). */
export const RIM_POW_LEAF = 4;
/** O6: the rim is added as a share of the sun's light (not of the surface colour), so it reads on a dark crown too. */
export const RIM_GAIN = 2.5;
/** O3 / O5: a point in the sun's shadow loses this share of all its light (the ramp's dark step alone left a shaded face in
 *  shadow as bright as out of it: a receiver read only 10–12 % darker, design4 §A3 asks ≥ 18 %). */
export const SHADE_DIM = 0.22;
/** O2: the extra contact shade is full below this share of the height and gone above AO_TOP. */
export const AO_FULL = 0.25;
export const AO_TOP = 0.35;

const RIM_FRAG = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  // A leaf-cell crown's rim follows its envelope (geoRimN), not the tipped cluster normals (each cluster would light its own rim).
  vec3 rimBase = dot( geoRimN, geoRimN ) > .5 ? geoRimN : normal;
  vec3 rimN = normalize( ( vec4( rimBase, 0. ) * viewMatrix ).xyz );
  float rimSun = smoothstep( -.05, .25, dot( rimBase, directionalLights[ 0 ].direction ) );
  float rim = ${RIM.toFixed(2)} * pow( 1. - abs( dot( rimBase, geometryViewDir ) ), dot( geoRimN, geoRimN ) > .5 ? ${RIM_POW_LEAF.toFixed(1)} : 3. ) * max( 0., rimN.y ) * rimSun;
  outgoingLight += ${RIM_GAIN.toFixed(2)} * rim * directionalLights[ 0 ].color;
}
#endif
outgoingLight *= 1. - ${SHADE_DIM.toFixed(2)} * ( 1. - geoShade );
#include <opaque_fragment>`;
/** The same without the rim (the shadow's dimming only). */
const SHADE_FRAG = /* glsl */ `
outgoingLight *= 1. - ${SHADE_DIM.toFixed(2)} * ( 1. - geoShade );
#include <opaque_fragment>`;

// Patches of three's shader chunks: the sun's shadow is kept aside (not multiplied in), a shadowed point takes the dark step; the
// sky light is read straight up (flat ambient, a little under its full strength since it no longer falls off on the sides).
const SUN_SHADOW = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap';
const TOON_IRRADIANCE = 'vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;';
const DARK_OR_RAMP = `vec3 irradiance = ( toonShadow < .5 ? vec3( ${TOON_STEPS[0].toFixed(2)} ) : getGradientIrradiance( geometryNormal, directLight.direction ) ) * directLight.color; geoShade = min( geoShade, toonShadow ); toonShadow = 1.;`;
const SOFT_OR_RAMP = `vec3 irradiance = mix( texture2D( gradientMap, vec2( dot( geometryNormal, directLight.direction ) * .5 + .5, .5 ) ).rgb, vec3( ${SOFT_DARK.map((v) => v.toFixed(2)).join(', ')} ), ${SOFT_SHADOW.toFixed(2)} * ( 1. - toonShadow ) ) * directLight.color; geoShade = min( geoShade, toonShadow ); toonShadow = 1.;`;
const HEMI = 'getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )';
const FLAT_HEMI = 'getHemisphereLightIrradiance( hemisphereLights[ i ], vec3( 0., 1., 0. ) ) * .8';

/** The lit toon material of a kind. */
export function toonMaterial(u: WindUniforms, o: ToonOpts): THREE.MeshToonMaterial {
  const soft = !!o.soft;
  const mat = new THREE.MeshToonMaterial({ color: o.color, gradientMap: toonRamp(soft ? 'soft' : 'hard'), vertexColors: !!o.vertexColors });
  const bend = o.bend ?? 0;
  const under = o.underside ?? 1;
  const ao = !!o.ao;
  const rim = o.rim ?? true;
  const cells = o.cells;
  const fleck = { value: (o.fleck ?? new THREE.Color(1, 1, 1)).clone() };
  mat.onBeforeCompile = (sh) => {
    if (cells === 'shader') {
      sh.uniforms.cellFleck = fleck;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${CELL_VERT_PARS}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${CELL_VERT}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${CELL_FRAG_PARS}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${CELL_FRAG}`);
    } else if (cells === 'baked') {
      sh.uniforms.cellFleck = fleck;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${BAKED_VERT_PARS}`).replace('#include <color_vertex>', BAKED_VERT);
    }
    if (ao) {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aoLow;\nattribute float aoBody;\nvarying float vAo;\nvarying float vAoBody;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvAoBody = aoBody;\nvAo = aoLow * ( 1. - smoothstep( ${AO_FULL.toFixed(2)}, ${AO_TOP.toFixed(2)}, position.y / ${Math.max(1e-3, o.height ?? 1).toFixed(4)} ) );`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vAo;\nvarying float vAoBody;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= ( 1. - vAo ) * ( 1. - vAoBody );');
    }
    windPatch(sh, u, bend, o.height ?? 1);
    if (under < 1) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
if (!gl_FrontFacing) diffuseColor.rgb *= ${under.toFixed(3)};`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nfloat toonShadow = 1.;\nfloat geoShade = 1.;\nvec3 geoRimN = vec3( 0. );')
      .replace('#include <lights_toon_pars_fragment>', THREE.ShaderChunk.lights_toon_pars_fragment.replace(TOON_IRRADIANCE, soft ? SOFT_OR_RAMP : DARK_OR_RAMP))
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(SUN_SHADOW, 'toonShadow = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap').replace(HEMI, FLAT_HEMI))
      .replace('#include <opaque_fragment>', rim ? RIM_FRAG : SHADE_FRAG);
  };
  mat.customProgramCacheKey = () => `geo-toon-${bend}-${o.height ?? 1}-${under}-${soft ? 1 : 0}-${ao ? 1 : 0}-${rim ? 1 : 0}-${cells ?? 'none'}`;
  return mat;
}

let holes: THREE.MeshDepthMaterial | null = null;

/**
 * The crowns' shadow depth (design4 §A2.5, O4): a fragment of a crown (`cellP.w` = 1) near the middle (F1 < HOLE_R) of HOLE_SHARE of
 * the cells (by the cell's hash) is not drawn, so sun spots fall through under the crown. Shared by every crown.
 */
export function cellDepthMaterial(): THREE.MeshDepthMaterial {
  if (holes) return holes;
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cellP;\nvarying vec4 vCellP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCellP = cellP;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec4 vCellP;\n${CELLS_GLSL}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif ( vCellP.w > .5 ) { vec2 cf = cellsAt( vCellP.xyz, 0u ); if ( cellPick( cellId ) < ${HOLE_SHARE.toFixed(2)} ) { vec3 hn = normalize( cross( dFdx( vCellP.xyz ), dFdy( vCellP.xyz ) ) ); vec3 hd = vCellP.xyz - cellC; if ( length( hd - hn * dot( hn, hd ) ) < mix( ${HOLE_R[0].toFixed(2)}, ${HOLE_R[1].toFixed(2)}, cellShare( cellId ) ) ) discard; } }`);
  };
  m.customProgramCacheKey = () => 'geo-cell-depth';
  return (holes = m);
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
