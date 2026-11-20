// The ink outline of the code-built geometry (docs/agent-loop/forest-3d/design.md §A): an inverted hull — the same mesh drawn again
// with its back faces only, each vertex pushed out along its normal on screen by a fixed width in device pixels (× gl_Position.w,
// so the width holds at every distance), in the object's colour × 0.3 leaning to the palette's ink. Chosen over an edge pass: a post
// pass needs one more normal + depth render of the whole frame (dear on an integrated GPU), the hull only adds vertices. The shell
// sways with the same wind as its body and casts no shadow. Light quality drops it for grass, flowers and mushrooms.
import * as THREE from 'three';
import { PALETTE } from './palette';
import { windPatch, type WindUniforms } from './wind';

/** Outline width, device px at 1600 px wide. */
export const OUTLINE_PX = 1.6;

/** The drawing buffer's size in device px, shared by every outline (the view sets it on resize). */
const res = { value: new THREE.Vector2(1600, 900) };

/** Tells the outlines the size of the drawing buffer (device px). */
export function setOutlineRes(w: number, h: number) {
  res.value.set(Math.max(1, w), Math.max(1, h));
}

const PUSH = /* glsl */ `
{
  vec3 oN = objectNormal;
#ifdef USE_INSTANCING
  oN = mat3(instanceMatrix) * oN;
#endif
  vec4 cN = projectionMatrix * vec4(normalize(normalMatrix * oN), 0.);
  vec2 d = cN.xy;
  float len = length(d);
  if (len > 1e-5) gl_Position.xy += d / len * uOutlinePx * 2. / uOutlineRes * gl_Position.w;
}
`;

/**
 * The shell material of a body of colour `color` (sRGB hex); `bend` / `height` as the body's toon material, so both sway alike;
 * `px` the width (device px, default OUTLINE_PX; the kit's trees and bushes take a heavier ink).
 */
export function outlineMaterial(u: WindUniforms, color: number, bend = 0, height = 1, px = OUTLINE_PX): THREE.MeshBasicMaterial {
  const ink = new THREE.Color(PALETTE.ink[0] ?? 0x1e2a16);
  const c = new THREE.Color(color).multiplyScalar(0.3).lerp(ink, 0.5);
  const mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide });
  mat.onBeforeCompile = (sh) => {
    windPatch(sh, u, bend, height);
    Object.assign(sh.uniforms, { uOutlinePx: { value: px }, uOutlineRes: res });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uOutlinePx; uniform vec2 uOutlineRes;')
      // The basic material skips normals: read the raw one here.
      .replace('#include <begin_vertex>', 'vec3 objectNormal = vec3( normal );\n#include <begin_vertex>')
      .replace('#include <project_vertex>', `#include <project_vertex>\n${PUSH}`);
  };
  mat.customProgramCacheKey = () => `geo-outline-${bend}-${height}-${px}`;
  return mat;
}

/** The shell of a body mesh: shares its geometry (and instances), draws only back faces, casts no shadow. */
export function outlineOf(body: THREE.Mesh | THREE.InstancedMesh, mat: THREE.Material): THREE.Mesh {
  const shell = body instanceof THREE.InstancedMesh ? new THREE.InstancedMesh(body.geometry, mat, body.count) : new THREE.Mesh(body.geometry, mat);
  if (shell instanceof THREE.InstancedMesh && body instanceof THREE.InstancedMesh) {
    shell.instanceMatrix = body.instanceMatrix;
    shell.boundingSphere = body.boundingSphere;
  }
  shell.castShadow = false;
  shell.receiveShadow = false;
  return shell;
}
