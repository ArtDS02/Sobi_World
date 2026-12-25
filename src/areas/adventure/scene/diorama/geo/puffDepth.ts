// The stacked-puff crowns' shadow depth (docs/agent-loop/forest-3d/design5-lookdev.md §A5, O4), split from puffShader.ts: every
// ball cut to its rim and writing its own (sunward) depth, and the round sun spots of the world grids let through.
import * as THREE from 'three';
import { SPOTS_GLSL } from './kit/puffs';
import { CUT_FN } from './puffShader';

let spots: THREE.MeshDepthMaterial | null = null;

/**
 * The crowns' shadow depth (design5 §A5, O4): every puff cut to its rim as on screen (the light's camera is orthographic: the ray
 * is its axis), so the shadow's edge ripples ball by ball; and a crown fragment (`puffInfo.x` ≥ 0) whose point, followed down the
 * sun's ray to the ground plane, lands in a sun spot of the world grids (kit/puffs.ts `sunSpotAt`) is dropped, so every layer on
 * that ray opens alike and the filtered shadow shows a round spot (C1b-3a v3: whole, not a half dither — the lighter ground shadow
 * left a half-lit spot too close to the shadow to read as a fleck, O4). Each ball writes its own depth (its sunward side), as the
 * lit body looks its shadow up per ball. The sun's direction is the shadow camera's own axis (its view matrix's third row). Shared
 * by every crown and its shadow copy.
 */
export function puffDepthMaterial(): THREE.MeshDepthMaterial {
  if (spots) return spots;
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 puffC;\nattribute vec4 puffInfo;\nvarying float vPuff;\nvarying vec3 vSpotW;\nvarying vec3 vSpotSun;\nvarying vec3 vCutR;\nvarying float vCutRad;\nvarying vec2 vCutRim;\nvarying float vCutCz;\nvarying vec4 vCutPz;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vPuff = puffInfo.x;
#ifdef USE_INSTANCING
  mat4 cutM = modelMatrix * instanceMatrix;
#else
  mat4 cutM = modelMatrix;
#endif
vSpotW = ( cutM * vec4( transformed, 1. ) ).xyz;
vCutR = mat3( viewMatrix * cutM ) * ( transformed - puffC.xyz );
vCutRad = puffC.w * length( mat3( viewMatrix * cutM )[ 0 ] );
vCutRim = puffInfo.zw;
vCutCz = ( viewMatrix * cutM * vec4( puffC.xyz, 1. ) ).z;
vCutPz = vec4( projectionMatrix[ 2 ][ 2 ], projectionMatrix[ 3 ][ 2 ], projectionMatrix[ 2 ][ 3 ], projectionMatrix[ 3 ][ 3 ] );
vSpotSun = normalize( vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] ) );`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying float vPuff;
varying vec3 vSpotW;
varying vec3 vSpotSun;
varying vec3 vCutR;
varying float vCutRad;
varying vec2 vCutRim;
varying float vCutCz;
varying vec4 vCutPz;
${CUT_FN}
${SPOTS_GLSL}`)
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
if ( vCutRad > 0. ) {
  vec3 cut = puffCut( vCutR / vCutRad, vec3( 0., 0., 1. ), vCutRim );
  if ( cut.x > cut.y ) discard;
}
if ( vPuff > -.5 && vSpotSun.y > .05 ) {
  vec2 g = vSpotW.xz - vSpotSun.xz * ( vSpotW.y / vSpotSun.y );
  if ( sunSpotAt( g ) ) discard;
}`,
      )
      .replace(
        'float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;',
        `float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
if ( vCutRad > 0. ) {
  // The ball's own depth (its point nearest the sun on this ray), as the lit body looks its shadow up at the ball's hit point.
  float cd = length( vCutR.xy ) / vCutRad;
  float hz = vCutCz + vCutRad * sqrt( max( 0., 1. - cd * cd ) );
  fragCoordZ = clamp( ( vCutPz.x * hz + vCutPz.y ) / ( vCutPz.z * hz + vCutPz.w ) * .5 + .5, 0., 1. );
}`,
      );
  };
  m.customProgramCacheKey = () => 'geo-puff-depth-ball';
  return (spots = m);
}
