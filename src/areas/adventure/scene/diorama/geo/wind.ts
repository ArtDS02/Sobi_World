// The wind of the code-built geometry (docs/agent-loop/forest-3d/design.md §A "Gió hình học"): the same travelling gust front, steady
// sway and quick flutter as the card wind (cards.ts VERTEX), so 3D crowns and the remaining cards and VFX move as one field. A vertex
// moves by its height share squared (y / h)² times the kind's bend (tiles at the top), the lower 30 % of the height not at all; the
// offset is worked out in world space and turned back into the object's space, so a seeded turn or size of an instance never changes
// which way the wind blows. `uWind` = 0 when motion is reduced.
import type * as THREE from 'three';

/** The shared clock and wind strength (the view's card uniforms fit this). */
export interface WindUniforms {
  uTime: { value: number };
  uWind: { value: number };
}

/** How far the top of each kind bends, tiles (design §A; the tree crowns 0.1: at 0.06 the landmark's crowns moved p90 1.7 px
 *  between the wind pair at 1600 wide, scripts/maps/windProbe.ts — U3c v2 Chỉ đạo 3 asks ≥ 2). */
export const BEND = { crown: 0.1, bush: 0.05, fern: 0.09, grass: 0.12, flower: 0.1, mushroom: 0.01, rock: 0, stump: 0, log: 0 } as const;
export type BendKind = keyof typeof BEND;

/** Share of the height that never moves (the trunk's lower part). */
const STILL = 0.3;

const PARS = /* glsl */ `
uniform float uTime; uniform float uWind; uniform float uBend; uniform float uBendH;
vec3 windOffset(vec3 at, float share) {
  float k = max(0., share * share - ${(STILL * STILL).toFixed(3)}) / ${(1 - STILL * STILL).toFixed(3)};
  float front = uTime * .75 - at.x * .16 - at.z * .07;
  float gust = smoothstep(.25, 1., .5 + .5 * sin(front)) * (.65 + .35 * sin(front * .37 + 1.3));
  float a = uBend * uWind * k;
  float x = sin(uTime * 2.1 + at.x * .7 + at.z * 1.3) * a * (.55 + .8 * gust) + gust * a * 1.1
    + sin(uTime * 5.7 + at.x * 2.1 + at.z * .6) * a * (.22 + .3 * gust);
  float z = sin(uTime * 1.7 + at.x * .5 + at.z * 1.1) * a * .18;
  return vec3(x, 0., z);
}
`;

const MOVE = /* glsl */ `
#ifdef USE_INSTANCING
  mat4 windM = modelMatrix * instanceMatrix;
#else
  mat4 windM = modelMatrix;
#endif
if (uBend > 0.) transformed += inverse(mat3(windM)) * windOffset(windM[3].xyz, clamp(transformed.y / uBendH, 0., 1.));
`;

/**
 * Puts the wind into a material's vertex shader (call from `onBeforeCompile`): `bend` = top offset in tiles, `height` = the object's
 * height in its own space (its foot at y = 0). Both the lit body and its outline shell take the same patch, so they move together.
 */
export function windPatch(sh: THREE.WebGLProgramParametersWithUniforms, u: WindUniforms, bend: number, height: number) {
  Object.assign(sh.uniforms, { uTime: u.uTime, uWind: u.uWind, uBend: { value: bend }, uBendH: { value: Math.max(1e-3, height) } });
  sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${PARS}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${MOVE}`);
}
