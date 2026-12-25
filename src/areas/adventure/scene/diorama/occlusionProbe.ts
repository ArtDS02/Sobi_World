// How much of the leader the scene lets the camera see (docs/agent-loop/forest-3d/design.md §A command 8, §C.3): the frame is drawn
// three times off screen with the see-through ghost off and the leader casting no shadow — as it is, without the leader, and with the
// leader drawn over everything. The leader's pixels are where the last differs from the second; the seen ones are those of them where
// the first differs too. Lab / tooling only (scripts/maps/dioramaOcclusion.ts through the lab's `window.diorama.occlusion`).
// `control` puts a known blocker in the way for the measure (a box 1 wide, 3.5 tiles toward the camera, high enough to cover the
// leader's upper body on screen): a check that the probe sees what hides the leader. With `final` (the view's whole chain to the
// screen) it also reads the mean brightness of the leader's seen pixels in the finished picture (forest-3d §C.8: sprite light).
import * as THREE from 'three';

const differs = (a: Uint8Array, b: Uint8Array, i: number) => Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!) + Math.abs(a[i + 2]! - b[i + 2]!) > 6;

/** What the probe saw: the share (0–1) of the leader's pixels seen, -1 without a leader on screen, and their mean luma (0–1, sRGB). */
export interface LeaderSeen {
  seen: number;
  luma: number;
}

/** The leader as the camera sees it now (see the head of the file). */
export function leaderVisibility(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, leader: THREE.Mesh | null, control = false, final?: () => void): LeaderSeen {
  if (!leader) return { seen: -1, luma: -1 };
  const box = control ? new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.3), new THREE.MeshBasicMaterial({ color: 0xff00ff })) : null;
  if (box) {
    box.position.copy(leader.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, 5.6, 3.5));
    scene.add(box);
  }
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y);
  const before = renderer.getRenderTarget();
  const mat = leader.material as THREE.Material;
  const ghost = leader.userData.xray as THREE.Object3D | undefined;
  const was = { cast: leader.castShadow, ghost: ghost?.visible ?? false, depth: mat.depthTest, order: leader.renderOrder };
  const shot = () => {
    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    const buf = new Uint8Array(size.x * size.y * 4);
    renderer.readRenderTargetPixels(rt, 0, 0, size.x, size.y, buf);
    return buf;
  };
  try {
    if (ghost) ghost.visible = false;
    leader.castShadow = false;
    const seen = shot();
    leader.visible = false;
    const bare = shot();
    leader.visible = true;
    mat.depthTest = false;
    leader.renderOrder = 999;
    const whole = shot();
    leader.renderOrder = was.order;
    mat.depthTest = was.depth;
    let pic: Uint8Array | null = null;
    if (final) {
      renderer.setRenderTarget(null);
      final();
      const gl = renderer.getContext();
      pic = new Uint8Array(size.x * size.y * 4);
      gl.readPixels(0, 0, size.x, size.y, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    }
    let total = 0;
    let shown = 0;
    let luma = 0;
    for (let i = 0; i < whole.length; i += 4) {
      if (!differs(whole, bare, i)) continue;
      total += 1;
      if (!differs(seen, bare, i)) continue;
      shown += 1;
      if (pic) luma += (0.2126 * pic[i]! + 0.7152 * pic[i + 1]! + 0.0722 * pic[i + 2]!) / 255;
    }
    return { seen: total ? shown / total : -1, luma: shown && pic ? luma / shown : -1 };
  } finally {
    leader.visible = true;
    leader.castShadow = was.cast;
    mat.depthTest = was.depth;
    leader.renderOrder = was.order;
    if (ghost) ghost.visible = was.ghost;
    renderer.setRenderTarget(before);
    rt.dispose();
    if (box) {
      scene.remove(box);
      box.geometry.dispose();
      (box.material as THREE.Material).dispose();
    }
  }
}
