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
/** The trees' and bushes' fine green ink (design3-trees.md §A3): crown 1.0 px (1.2 measured 1.5–1.6 px once the shade beside it
 *  darkened, 1.1 still 1.51–1.56 on two groves, U3c v3 check 5 ≤ 1.5), trunk 1.0 px. */
export const TREE_INK_PX = 1;
export const TRUNK_INK_PX = 1;

/** A colour (sRGB hex) times `k` in sRGB, as an sRGB hex (the picture's ink: a very dark green, not a black). */
export function darkened(hex: number, k: number): number {
  const ch = (s: number) => Math.round(((hex >> s) & 255) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** The trees' crown ink (the darkest crown green × 0.62: a deep green, L* ≈ 13, kept under the shaded crown's tone so the shade
 *  never reads as ink, U3c v2 check 2) and trunk ink (bark × 0.5). */
export const treeInk = () => darkened(PALETTE.crownDark[2], 0.62);
export const trunkInk = () => darkened(PALETTE.trunk[1], 0.5);
/** The pines' ink: their picture's dark tone (deep_pine #184538, tree_ref.json) × 0.62, a deep blue-green, so the inner tier rims
 *  keep the shaded pine's hue (U3c v3 check 4). */
export const pineInk = () => darkened(0x184538, 0.62);

/** A two-tone ink: the crown's (the body's `lump` > 0) and the trunk's (lump 0), each its colour and width. */
export interface InkOpts {
  /** Use `color` as the ink itself (no darkening toward the palette's ink). */
  exact?: boolean;
  trunk?: { color: number; px: number };
}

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
  if (len > 1e-5) gl_Position.xy += d / len * inkPx * 2. / uOutlineRes * gl_Position.w;
}
`;

/**
 * The shell material of a body of colour `color` (sRGB hex); `bend` / `height` as the body's toon material, so both sway alike;
 * `px` the width (device px, default OUTLINE_PX; the trees and bushes take TREE_INK_PX); `o` the trees' exact, two-tone ink.
 */
export function outlineMaterial(u: WindUniforms, color: number, bend = 0, height = 1, px = OUTLINE_PX, o: InkOpts = {}): THREE.MeshBasicMaterial {
  const ink = new THREE.Color(PALETTE.ink[0] ?? 0x1e2a16);
  const c = o.exact ? new THREE.Color(color) : new THREE.Color(color).multiplyScalar(0.3).lerp(ink, 0.5);
  const mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide });
  const trunk = o.trunk;
  mat.userData.ink = { px, trunk };
  mat.onBeforeCompile = (sh) => {
    windPatch(sh, u, bend, height);
    Object.assign(sh.uniforms, { uOutlinePx: { value: px }, uOutlineRes: res, uTrunkPx: { value: trunk?.px ?? px }, uTrunkInk: { value: new THREE.Color(trunk?.color ?? color) } });
    // Two-tone (trees): the trunk's vertices (lump 0) take the trunk's ink and width.
    const pick = trunk ? 'attribute float lump; varying float vTrunk;' : '';
    const width = trunk ? 'float inkPx = lump > .5 ? uOutlinePx : uTrunkPx; vTrunk = lump > .5 ? 0. : 1.;' : 'float inkPx = uOutlinePx;';
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uOutlinePx; uniform vec2 uOutlineRes; uniform float uTrunkPx; ${pick}`)
      // The basic material skips normals: read the raw one here.
      .replace('#include <begin_vertex>', `vec3 objectNormal = vec3( normal );\n${width}\n#include <begin_vertex>`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${PUSH}`);
    if (trunk)
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uTrunkInk; varying float vTrunk;')
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( vTrunk > .5 ? uTrunkInk : diffuse, opacity );');
  };
  mat.customProgramCacheKey = () => `geo-outline-${bend}-${height}-${px}-${trunk ? `${trunk.px}-${trunk.color}` : ''}`;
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
