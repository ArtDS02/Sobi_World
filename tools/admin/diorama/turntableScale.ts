// True-scale shots of the object kit (design3-trees.md §A4 command 3): one kind's variant on the lit ground under an orthographic
// camera at the game's pitch, `ppt` px per tile (64 = the area picture's scale), a `cell` px wide frame (taller when the object
// needs it, so a tall pine is never cut), per yaw and time of day. Used by scripts/maps/geoTurntable.ts `--ppt`; the pictures are
// measured beside the picture's trees by scripts/art/forest3d/tree_side_by_side.py. Tooling only.
import * as THREE from 'three';
import { PITCH } from '../../../src/areas/adventure/scene/diorama/followCam';
import { kindObject } from '../../../src/areas/adventure/scene/diorama/geo/instances';
import { heightOf, kindGeo, type Kind } from '../../../src/areas/adventure/scene/diorama/geo/kit/variants';
import type { TimeOfDay } from '../../../src/areas/adventure/scene/diorama/look';
import { ground, lightFor, renderer, scene, sinkOf, size, sweep, u } from './turntableStage';

/** The mask pass: red = the whole object, green = its crown (the kit's `lump` > 0). What lies below the ground (the standing
 *  volumes sit SINK deep) is cut, as the shot's ground hides it (U3c v3: a low bush's mask ran over the grass round its foot). */
const PARTS = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  vertexShader: 'attribute float lump; varying float vL; varying float vY; void main(){ vL = lump; vY = (modelMatrix * vec4(position, 1.)).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying float vL; varying float vY; void main(){ if (vY < 0.) discard; gl_FragColor = vec4(1., vL > .5 ? 1. : 0., 0., 1.); }',
});

export interface ScaleShot {
  /** PNG data URL. */
  png: string;
  /** The object's silhouette (red) and its crown (green) on black, same frame: the measure's exact masks. */
  mask: string;
  w: number;
  h: number;
  ppt: number;
}

/** A kind's variant at `ppt` px per tile, yaw in degrees, the frame `cell` px wide (and as tall as the object needs, ≥ cell). */
export function scaleShot(kind: Kind, v: number, yawDeg: number, time: TimeOfDay, ppt: number, cell: number): ScaleShot {
  const g = kindGeo(kind, v);
  const hgt = heightOf(g);
  const reach = sweep(g);
  // Screen extent at the pitch: the top over the far side, the near side under the foot.
  const top = hgt * Math.cos(PITCH) + reach * Math.sin(PITCH);
  const bottom = -reach * Math.sin(PITCH);
  const w = Math.max(cell, Math.ceil(reach * 2 * ppt + 24));
  const h = Math.max(cell, Math.ceil((top - bottom) * ppt + 32));
  const mid = (top + bottom) / 2;
  const obj = kindObject(u, kind, v);
  obj.rotation.y = (yawDeg * Math.PI) / 180;
  obj.position.y = -sinkOf(kind);
  scene.add(obj);
  size(w, h);
  lightFor(time, reach * 2.2 + hgt);
  const halfW = w / 2 / ppt;
  const halfH = h / 2 / ppt;
  const cam = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 400);
  // The look-at point sits on the axis so that the frame's middle is `mid` tiles up the screen.
  const look = new THREE.Vector3(0, mid / Math.cos(PITCH), 0);
  cam.position.set(look.x, look.y + Math.sin(PITCH) * 80, look.z + Math.cos(PITCH) * 80);
  cam.lookAt(look);
  u.uWind.value = 0;
  renderer.render(scene, cam);
  const png = renderer.domElement.toDataURL('image/png');
  const bg = scene.background;
  ground.visible = false;
  scene.background = new THREE.Color(0x000000);
  scene.overrideMaterial = PARTS;
  renderer.render(scene, cam);
  const mask = renderer.domElement.toDataURL('image/png');
  scene.overrideMaterial = null;
  scene.background = bg;
  ground.visible = true;
  scene.remove(obj);
  return { png, mask, w, h, ppt };
}
