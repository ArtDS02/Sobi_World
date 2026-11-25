// The stacked-puff crowns' shader parts (docs/agent-loop/forest-3d/design5-lookdev.md §A2.3–7, §A5), patched into the toon
// material by toon.ts (`puff`), the ink shell and the id pass (`puffCutPatch`); the shadow depth is puffDepth.ts.
// Every puff is an exact ball drawn on a 20-triangle holder (kit/crown.ts): a fragment works out how far its eye ray passes from the
// ball's centre (`d`, share of the radius) and its angle round the ray; past the cauliflower rim (kit/puffs.ts `puffRim`) it is
// dropped, inside it takes the ball's exact normal and depth (round shading, round seams between overlapping balls, no facet).
// Then the five-tone bands with a rough noise, the O6 rim lift, the sunlit cap of the top balls (T1), and the inner ink: a band
// PUFF_INK_PX device px wide inside every ball's visible rim, so each ball is ringed where it lies over the one behind.
import * as THREE from 'three';
import { OUTER_PHASE, RIM_GLSL } from './kit/puffs';

/** The `puff` bands (design5 §A2.5): L = n·sun + noise; band 0 above BAND_HI, 1 above BAND_LO, else 2; noise ± NOISE at NOISE_FREQ
 *  cycles per crown width (rough, never straight band edges). */
export const BAND_HI = 0.45;
export const BAND_LO = 0.05;
export const NOISE = 0.12;
export const NOISE_FREQ = 6;
/** The bands' light: the sun's screen direction × BAND_SIDE plus BAND_FRONT toward the eye (view space), normalised. */
export const BAND_SIDE = 0.8;
/** A ball's shadow is looked up at this share of its radius toward the sun from its centre. */
export const SHADOW_POLE = 1.05;
export const BAND_FRONT = 0.6;
/** The inner ink: px wide inside the rim (design5 §A2.6: 1–1.5 px), the sunward half PUFF_INK_SUN of it (a closed ring, C1b-3a v2). */
export const PUFF_INK_PX = 1;
export const PUFF_INK_SUN = 0.35;
/** O6 on a crown (design5 §A2.7): a fragment on the sunward upper rim of its ball above RIM_LIFT takes one tone lighter (≥ T2). */
export const RIM_LIFT = 0.1;
/** T1 (C1b-3a v2): only the sunlit cap (L > SPOT_L) of the flagged top balls, out of the sun's shadow. */
export const SPOT_L = 0.55;
/** A ball's band normal leans this much toward its direction from the crown's middle (one vector per ball, so its bands stay curved;
 *  C1b-3a v3: the cluster's depth and height darken whole balls, not stripes). */
export const CLUSTER_LEAN = 0.45;
/** The crown's middle (share of its height) the cluster direction is taken from. */
export const CROWN_MID = 0.6;
/** The silhouette band of an outer ball: px inside its rim, its rim facing away from the crown's middle above SIL_DOT. */
export const SIL_PX = 3;
export const SIL_DOT = 0.3;
/** …and the upper rim of every ball (its rim direction's screen y above SIL_UP). */
export const SIL_UP = 0.55;
/** A ball in a neighbour's shadow: one tone darker and its colour × PUFF_SHADE. */
export const PUFF_SHADE = 0.9;
/** A ball's brightness per unit of its tone's fraction (kit/crown.ts TONE_JIT ± 0.3 ⇒ ± 4.5 %). */
export const BRIGHT_JIT = 0.15;

/** The ray's pass from a ball: `w` = point − centre over the radius, `vv` = the unit ray toward the eye; d, angle, rim. */
export const CUT_FN = /* glsl */ `${RIM_GLSL}
vec3 puffCut( vec3 w, vec3 vv, vec2 rim ) {
  vec3 perp = w - dot( w, vv ) * vv;
  float d = length( perp );
  return vec3( d, puffRim( atan( perp.y, perp.x ), rim.x, rim.y ), 0. );
}`;

export const PUFF_VERT_PARS = `attribute vec3 puffN;
attribute vec4 puffC;
attribute vec4 puffInfo;
varying vec3 vPuffR;
varying vec3 vPuffCv;
varying float vPuffRad;
varying vec3 vPuffO;
varying vec4 vPuffInfo;
varying vec4 vPuffPz;
varying vec4 vPuffOut;`;
/** After the wind (wind.ts MOVE, which defines `windM`): the centre sways with its own height share, as its corners do. */
export const PUFF_VERT = /* glsl */ `
#ifdef USE_INSTANCING
  mat4 puffMV = modelViewMatrix * instanceMatrix;
#else
  mat4 puffMV = modelViewMatrix;
#endif
vec3 puffCw = puffC.xyz;
if ( uBend > 0. ) puffCw += inverse( mat3( windM ) ) * windOffset( windM[ 3 ].xyz, clamp( puffC.y / uBendH, 0., 1. ) );
vPuffR = mat3( puffMV ) * ( transformed - puffCw ); vPuffCv = ( puffMV * vec4( puffCw, 1. ) ).xyz;
vPuffRad = puffC.w * length( mat3( puffMV )[ 0 ] ); vPuffO = position; vPuffInfo = puffInfo;
// The projection's depth row and w row (the fragment works out the ball's depth).
vPuffPz = vec4( projectionMatrix[ 2 ][ 2 ], projectionMatrix[ 3 ][ 2 ], projectionMatrix[ 2 ][ 3 ], projectionMatrix[ 3 ][ 3 ] );
// The ball's direction from its crown's middle (view space) and its silhouette flag (kit/crown.ts OUTER_PHASE on the rim's phase).
vPuffOut = vec4( normalize( mat3( puffMV ) * ( puffCw - vec3( 0., ${CROWN_MID.toFixed(2)} * uBendH, 0. ) ) + vec3( 0., 1e-4, 0. ) ), puffInfo.w >= ${OUTER_PHASE.toFixed(1)} ? 1. : 0. );`;
export const PUFF_FRAG_PARS = `uniform vec3 puffTones[ 5 ];
uniform vec3 puffInk;
uniform vec3 puffDay;
uniform float puffFreq;
uniform float puffRough;
uniform float puffInkK;
varying vec3 vPuffR;
varying vec3 vPuffCv;
varying float vPuffRad;
varying vec3 vPuffO;
varying vec4 vPuffInfo;
varying vec4 vPuffPz;
varying vec4 vPuffOut;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
#endif
${CUT_FN}
float puffHash( vec3 p ) { p = fract( p * .3183099 + .1 ); p *= 17.; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float puffNoise( vec3 x ) {
  vec3 i = floor( x ); vec3 f = fract( x ); f = f * f * ( 3. - 2. * f );
  return mix( mix( mix( puffHash( i ), puffHash( i + vec3( 1, 0, 0 ) ), f.x ), mix( puffHash( i + vec3( 0, 1, 0 ) ), puffHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( puffHash( i + vec3( 0, 0, 1 ) ), puffHash( i + vec3( 1, 0, 1 ) ), f.x ), mix( puffHash( i + vec3( 0, 1, 1 ) ), puffHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
vec3 puffTone( float k ) { return k < .5 ? puffTones[ 0 ] : k < 1.5 ? puffTones[ 1 ] : k < 2.5 ? puffTones[ 2 ] : k < 3.5 ? puffTones[ 3 ] : puffTones[ 4 ]; }`;
/** At the top of main: the cut, the ball's normal (view space, `puffSN`), px to the rim (`puffEdge`) and the ball's depth. */
export const PUFF_CUT = /* glsl */ `
vec3 puffSN = vec3( 0. );
float puffEdge = 1e3;
vec3 puffShadowD = vec3( 0. );
{
  vec3 vv = isOrthographic ? vec3( 0., 0., 1. ) : normalize( vViewPosition );
  vec3 cut = puffCut( vPuffR / max( vPuffRad, 1e-5 ), vv, vPuffInfo.zw );
  float fw = max( fwidth( cut.x ), 1e-5 );
  float fragZ = gl_FragCoord.z;
  if ( vPuffRad > 0. ) {
    if ( cut.x > cut.y ) discard;
    puffEdge = ( cut.y - cut.x ) / fw;
    vec3 perp = vPuffR / vPuffRad - dot( vPuffR / vPuffRad, vv ) * vv;
    puffSN = perp + sqrt( max( 0., 1. - cut.x * cut.x ) ) * vv;
    float hz = vPuffCv.z + vPuffRad * puffSN.z;
    fragZ = clamp( ( vPuffPz.x * hz + vPuffPz.y ) / ( vPuffPz.z * hz + vPuffPz.w ) * .5 + .5, 0., 1. );
    // The sun's shadow is looked up once per ball, just outside its sunward pole (C1b-3a v3): on the holder's flat faces, or at the
    // ball's own hit point, the ball shadowed its own far half and the shadow's edge — the sun's terminator seen nearly edge on —
    // drew straight parallel stripes at one angle across every ball (the "gem"). A ball lies in a neighbour's shadow whole or not.
    vec3 sunPole = vec3( 0., 1., 0. );
#if NUM_DIR_LIGHTS > 0
    sunPole = directionalLights[ 0 ].direction;
#endif
    puffShadowD = ( vec4( vPuffRad * ${SHADOW_POLE.toFixed(2)} * sunPole - vPuffR, 0. ) * viewMatrix ).xyz;
  }
  gl_FragDepth = fragZ;
}`;
export const PUFF_FRAG = /* glsl */ `
if ( vPuffInfo.x > -.5 ) {
  vec3 sunV = vec3( 0., 1., 0. );
  vec3 lightNow = vec3( 1. );
#if NUM_DIR_LIGHTS > 0
  sunV = directionalLights[ 0 ].direction;
  lightNow = directionalLights[ 0 ].color;
#endif
#if NUM_HEMI_LIGHTS > 0
  for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) lightNow += hemisphereLights[ i ].skyColor * .8;
#endif
  bool ball = vPuffRad > 0.;
  vec3 pn = ball ? puffSN : normalize( normal );
  // The ball's exact normal leant toward its cluster's (its direction from the crown's middle, one vector per ball): the bands stay
  // curves on the ball, turned by where the ball sits, so the lower / far side of the whole crown darkens (design5 §A2.5).
  vec3 tn = ball ? normalize( pn + ${CLUSTER_LEAN.toFixed(2)} * vPuffOut.xyz ) : pn;
  // The bands' light: the sun's direction on screen, tilted toward the eye (BAND_FRONT). The real sun lies nearly across the view, so
  // its terminator on every ball was a circle seen edge on: straight parallel stripes at one angle on every ball (C1b-3a v2 "gem").
  // Tilted, each band edge is a crescent round the ball's lower / far side, as the lookdev pictures (the shadow test keeps the sun).
  vec2 sunS = length( sunV.xy ) > 1e-3 ? normalize( sunV.xy ) : vec2( 0., 1. );
  vec3 bandL = normalize( vec3( sunS * ${BAND_SIDE.toFixed(2)}, ${BAND_FRONT.toFixed(2)} ) );
  float L = dot( tn, bandL ) + puffRough * ${NOISE.toFixed(2)} * ( 2. * puffNoise( vPuffO * puffFreq ) - 1. );
  // The base tone and the ball's own brightness (the fraction round it, kit/crown.ts TONE_JIT).
  float base = floor( vPuffInfo.x + .5 );
  float jit = vPuffInfo.x - base;
  float k = base + ( L > ${BAND_HI.toFixed(2)} ? 0. : L > ${BAND_LO.toFixed(2)} ? 1. : 2. ) + ( geoShade < .5 ? 1. : 0. );
  // O6: the sunward upper rim of the ball, one tone lighter.
  float rimT = pow( 1. - abs( dot( pn, geometryViewDir ) ), 4. ) * max( 0., pn.y ) * smoothstep( -.05, .25, dot( pn, sunV ) );
  if ( rimT > ${RIM_LIFT.toFixed(2)} && geoShade > .5 ) k -= 1.;
  // The crown's own silhouette (a flagged outer ball, its rim turned away from the crown's middle): no inner ink there (the outer
  // shell draws the line) and a band one tone lighter, so a front crown reads off the one behind (O6, C1b-3a v3).
  vec2 rimDir = length( pn.xy ) > 1e-3 ? normalize( pn.xy ) : vec2( 0. );
  // Every ball's upper rim too: a ball's top edge lies over the ball or the crown behind it, the lit side (O6 on the sheet's pairs).
  bool sil = ball && ( ( vPuffOut.w > .5 && dot( rimDir, normalize( vPuffOut.xy + vec2( 1e-4 ) ) ) > ${SIL_DOT.toFixed(2)} ) || rimDir.y > ${SIL_UP.toFixed(2)} );
  // T1 only on the sunlit cap of the flagged top balls (a round spot: the cap's edge is a circle on the ball).
  k = clamp( k, 1., 4. );
  if ( sil && puffEdge < ${SIL_PX.toFixed(1)} ) k = max( 0., k - 1. );
  if ( vPuffInfo.y > 0. && L > ${SPOT_L.toFixed(2)} && geoShade > .5 ) k = 0.;
  // In a neighbour's shadow a ball is a tone darker and a little dimmer, its hue kept (never greyed: C1b-3a v3, O3 ≥ 18 %).
  vec3 col = puffTone( k ) * ( 1. + ${BRIGHT_JIT.toFixed(3)} * jit ) * ( geoShade < .5 ? ${PUFF_SHADE.toFixed(2)} : 1. );
  // The inner ink: a ring inside every ball's rim where it lies over a ball behind; faint on the sunward half, none on the silhouette.
  if ( ball && !sil ) {
    float ink = 1. - smoothstep( ${(PUFF_INK_PX - 0.5).toFixed(2)}, ${(PUFF_INK_PX + 0.5).toFixed(2)}, puffEdge );
    ink *= mix( 1., ${PUFF_INK_SUN.toFixed(2)}, smoothstep( -.2, .3, dot( rimDir, sunS ) ) );
    col = mix( col, puffInk, ink * puffInkK );
  }
  outgoingLight = col * ( lightNow / puffDay ) * diffuseColor.rgb;
}`;

/** The shell is kept only outside the rim: inside, its hull met the ball depth at the rim and its ink drew over the outer 2 px of
 *  the body (C1b-3a v3: a dark band where O6 wants the front crown lit). */
const SHELL_INSIDE = 'if ( vCutRad > 0. && ( cut.x - cut.y ) / fw < -.5 ) discard;';

/** The id pass writes each ball's own depth, as the lit body does, so its masks part overlapping crowns where the picture does
 *  (C1b-3a v3: on the holders' depth the masks' border sat 1–2 px off the drawn one, and O6 read the ink). */
const BALL_DEPTH = `{
  float bz = gl_FragCoord.z;
  if ( vCutRad > 0. ) {
    float hz = vCutCz + vCutRad * sqrt( max( 0., 1. - cut.x * cut.x ) );
    bz = clamp( ( vCutPz.x * hz + vCutPz.y ) / ( vCutPz.z * hz + vCutPz.w ) * .5 + .5, 0., 1. );
  }
  gl_FragDepth = bz;
}`;

/**
 * Patches a basic material (the ink shell or the id pass) so its puffs are cut like the lit body's: a fragment past the ball's rim
 * plus `bandPx` device px is dropped (the shell keeps a band of its ink width just outside the rim; the id pass 0 keeps the rim).
 * `wind`: the material carries the wind patch (wind.ts), so the centres sway too. Call from `onBeforeCompile` after the material's
 * own patches.
 */
export function puffCutPatch(sh: THREE.WebGLProgramParametersWithUniforms, bandPx: number, wind: boolean, depth = false) {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 puffC;\nattribute vec4 puffInfo;\nvarying vec3 vCutR;\nvarying vec3 vCutV;\nvarying float vCutRad;\nvarying vec2 vCutRim;\nvarying float vCutCz;\nvarying vec4 vCutPz;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 cutClip0 = gl_Position;')
    .replace(
      '#include <fog_vertex>',
      `{
#ifdef USE_INSTANCING
  mat4 cutMV = modelViewMatrix * instanceMatrix;
#else
  mat4 cutMV = modelViewMatrix;
#endif
  vec3 cutC = puffC.xyz;
  ${wind ? 'if ( uBend > 0. ) cutC += inverse( mat3( windM ) ) * windOffset( windM[ 3 ].xyz, clamp( puffC.y / uBendH, 0., 1. ) );' : ''}
  vec2 dClip = gl_Position.xy - cutClip0.xy;
  vCutV = mvPosition.xyz + vec3( dClip.x / projectionMatrix[ 0 ][ 0 ], dClip.y / projectionMatrix[ 1 ][ 1 ], 0. );
  vCutR = vCutV - ( cutMV * vec4( cutC, 1. ) ).xyz;
  vCutRad = puffC.w * length( mat3( cutMV )[ 0 ] );
  vCutRim = puffInfo.zw;
  vCutCz = ( cutMV * vec4( cutC, 1. ) ).z;
  vCutPz = vec4( projectionMatrix[ 2 ][ 2 ], projectionMatrix[ 3 ][ 2 ], projectionMatrix[ 2 ][ 3 ], projectionMatrix[ 3 ][ 3 ] );
}
#include <fog_vertex>`,
    );
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying vec3 vCutR;\nvarying vec3 vCutV;\nvarying float vCutRad;\nvarying vec2 vCutRim;\nvarying float vCutCz;\nvarying vec4 vCutPz;\n${CUT_FN}`)
    .replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
{
  vec3 vv = isOrthographic ? vec3( 0., 0., 1. ) : normalize( -vCutV );
  vec3 cut = puffCut( vCutR / max( vCutRad, 1e-5 ), vv, vCutRim );
  float fw = max( fwidth( cut.x ), 1e-5 );
  if ( vCutRad > 0. && ( cut.x - cut.y ) / fw > ${bandPx.toFixed(2)} ) discard;
  ${bandPx > 0 ? SHELL_INSIDE : ''}
  ${depth ? BALL_DEPTH : ''}
}`,
    );
}

/** An ink shell material (outline.ts) cut like its crown's balls, a band `px` wide kept outside each rim (the wind patched too). */
export function puffShell(mat: THREE.Material, px: number) {
  const own = mat.onBeforeCompile.bind(mat);
  const key0 = mat.customProgramCacheKey.bind(mat);
  mat.onBeforeCompile = (sh, r) => {
    own(sh, r);
    puffCutPatch(sh, px, true);
  };
  mat.customProgramCacheKey = () => `${key0()}-puffcut`;
}
