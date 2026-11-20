// Sprites in the diorama's light (docs/agent-loop/forest-3d/design.md §A, G): a character, foe or chest card casts its real shadow —
// the picture's own silhouette, cut at alpha 0.5, standing upright — instead of only a dark ellipse, and gets a thin bright
// rim on the side the sun comes from (a fake fresnel: where the picture ends toward the sun). The soft blob at the feet stays as the
// contact shade (AO). Browser only.
import * as THREE from 'three';
import { patchVertex, type CardUniforms } from './cards';
import type { TimeOfDay } from './look';

/** Strength of the sun rim at the day sun's intensity. */
const RIM = 0; // off: at 0.15 the rim read as a pale fringe on the party by day (halo 2.1 % → 5.9 %, forest-3d U1 v2)
const DAY_SUN = 3.1;
/** How far (share of the picture) the rim looks for the picture's end toward the sun. */
const RIM_REACH = 0.03;
/** Depth push of a sprite's own shadow silhouette away from the sun (clip units of the sun's box, ~0.4 tile). */
const SELF_CLEAR = 0.01;
/** Opacity and radius (tiles) of the contact shade under a sprite's feet. */
export const AO_OPACITY = 0.35;
export const AO_RADIUS = 0.35;

/** The normal a card is lit by under the preset's own sun (up and toward the camera, cards.ts). */
export const CARD_NORMAL: readonly [number, number, number] = [0, 0.78, 0.62];

/**
 * The normal a card is lit by under the sun `sunDir` so that it catches as much of it as under the preset's sun `presetDir`: the
 * card normal turned toward the sun until the cosines match (forest-3d U3a: the geometry's sun shines from behind, where the fixed
 * normal left the party and the foes a third darker by day). The same sun as the preset's gives the card normal back.
 */
export function litNormal(sunDir: readonly [number, number, number], presetDir: readonly [number, number, number]): THREE.Vector3 {
  const n0 = new THREE.Vector3(...CARD_NORMAL).normalize();
  const s = new THREE.Vector3(...sunDir).normalize();
  const want = n0.dot(new THREE.Vector3(...presetDir).normalize());
  const at = (t: number) => n0.clone().addScaledVector(s, t).normalize();
  if (at(0).dot(s) >= want) return at(0);
  let [lo, hi] = [0, 8];
  for (let i = 0; i < 40; i += 1) {
    const mid = (lo + hi) / 2;
    if (at(mid).dot(s) < want) lo = mid;
    else hi = mid;
  }
  return at(hi);
}

/**
 * Share of their light the cards keep under the code-built geometry, by time of day (forest-3d U3a, measured with
 * scripts/maps/dioramaOcclusion.ts on the leader): the geometry's finish lifts the darks (look.ts, the tone mapping's toe undone),
 * which left the party a third brighter by day than with the presets; by night the cards darken to about half their day light (§C.8).
 */
export const GEO_CARD_LIGHT: Readonly<Record<TimeOfDay, number>> = { day: 0.62, golden: 0.62, night: 0.45 };

/**
 * Points the sprites' rim at the sun of a preset (`sunDir` from the ground toward the sun) in its colour and strength, and turns the
 * cards' lit normal so a sun other than the preset's own (`presetDir`) lights them as much; `geo` (the time of day under the
 * code-built geometry) sets the share of light they keep (GEO_CARD_LIGHT), null keeps it whole.
 */
export function setSunRim(u: CardUniforms, sunDir: readonly [number, number, number], color: number, intensity: number, presetDir: readonly [number, number, number] = sunDir, geo: TimeOfDay | null = null) {
  u.uRimDir.value.set(sunDir[0], Math.max(0.25, sunDir[1])).normalize();
  u.uRimCol.value.set(color).multiplyScalar((RIM * intensity) / DAY_SUN);
  u.uLitN.value.copy(litNormal(sunDir, presetDir));
  u.uLitK.value = geo ? GEO_CARD_LIGHT[geo] : 1;
}

/** Makes a sprite card (cards.ts `cardSprite`) cast its silhouette's shadow and catch the sun rim; returns it. */
export function litSprite(mesh: THREE.Mesh, u: CardUniforms): THREE.Mesh {
  const mat = mesh.material as THREE.MeshLambertMaterial;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.5, side: THREE.DoubleSide });
  // The shadow is cast by the figure standing upright: the card's lean back toward the camera is a view trick, and leaning toward
  // the geometry's sun (geo/light.ts, from behind) it would cast almost nothing. No depth pull either (that is for the camera only).
  // The silhouette is written a little farther from the sun than it stands (SELF_CLEAR), so a card never shades itself (acne).
  depth.onBeforeCompile = (sh) => {
    patchVertex(sh, u, { sway: 0, tilt: 0 }, false);
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\ngl_Position.z += ${SELF_CLEAR.toFixed(3)} * gl_Position.w;`);
  };
  depth.customProgramCacheKey = () => 'card-depth';
  mesh.customDepthMaterial = depth;
  mesh.castShadow = true;
  const before = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    before.call(mat, sh, r);
    Object.assign(sh.uniforms, { uRimDir: u.uRimDir, uRimCol: u.uRimCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRimFlip;').replace('#include <project_vertex>', '#include <project_vertex>\nvRimFlip = sign(cardW);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uRimDir; uniform vec3 uRimCol; varying float vRimFlip;').replace(
      '#include <emissivemap_fragment>',
      // A drawn pixel whose neighbour toward the sun (on the picture, mirrored with a flipped card) is clear lies on the sunny edge.
      `#include <emissivemap_fragment>
#ifdef USE_MAP
float rimOut = texture2D(map, vMapUv + uRimDir * vec2(vRimFlip, 1.) * ${RIM_REACH.toFixed(3)}).a;
totalEmissiveRadiance += uRimCol * step(.5, diffuseColor.a) * (1. - smoothstep(.2, .6, rimOut));
#endif`,
    );
  };
  mat.customProgramCacheKey = () => `${key.call(mat)}-rim`;
  return mesh;
}
