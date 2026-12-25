// The debug overlay of what blocks (docs/agent-loop/forest-3d/design.md §A "Một nguồn ô chặn", key G): every tile the game blocks
// tinted red at 35 %, its edges in white, and a green dot at the centre of each standing foot (tree, bush, rock, stump) of the
// blocker plan. Drawn over everything (no depth test), so the mask shot shows the grid against what stands there. Lab and dev only:
// not a game feature, no strings.
import * as THREE from 'three';
import type { BlockerPlan, Foot } from '../blockers';
import { heightAt, type Grid } from '../field';

const LIFT = 0.06;
const ON_TOP = 50;

/** The overlay of `plan` on the ground of `g`, with the dots of `feet`; hidden until shown. */
export function blockGrid(plan: BlockerPlan, feet: readonly Foot[], g: Grid): THREE.Group {
  const group = new THREE.Group();
  group.name = 'geo-block-grid';
  const y = (x: number, z: number) => heightAt(g, x, z) + LIFT;
  const quads: number[] = [];
  const index: number[] = [];
  const lines: number[] = [];
  const edges = new Set<string>();
  const edge = (x0: number, z0: number, x1: number, z1: number) => {
    const key = `${x0},${z0},${x1},${z1}`;
    if (edges.has(key)) return;
    edges.add(key);
    lines.push(x0, y(x0, z0), z0, x1, y(x1, z1), z1);
  };
  for (let i = 0; i < plan.kind.length; i += 1) {
    if (!plan.kind[i]) continue;
    const x = i % plan.cols;
    const z = Math.floor(i / plan.cols);
    const n = quads.length / 3;
    for (const [cx, cz] of [
      [x, z],
      [x + 1, z],
      [x + 1, z + 1],
      [x, z + 1],
    ] as const)
      quads.push(cx, y(cx, cz), cz);
    index.push(n, n + 2, n + 1, n, n + 3, n + 2);
    edge(x, z, x + 1, z);
    edge(x, z + 1, x + 1, z + 1);
    edge(x, z, x, z + 1);
    edge(x + 1, z, x + 1, z + 1);
  }
  const fill = new THREE.BufferGeometry();
  fill.setAttribute('position', new THREE.Float32BufferAttribute(quads, 3));
  fill.setIndex(index);
  const tint = new THREE.Mesh(fill, new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.35, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
  const rim = new THREE.BufferGeometry();
  rim.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  const outline = new THREE.LineSegments(rim, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthTest: false, depthWrite: false }));
  const dot = new THREE.CircleGeometry(0.09, 10).rotateX(-Math.PI / 2);
  const dots = new THREE.InstancedMesh(dot, new THREE.MeshBasicMaterial({ color: 0x20ff40, depthTest: false, depthWrite: false }), Math.max(1, feet.length));
  const m = new THREE.Matrix4();
  feet.forEach((f, i) => dots.setMatrixAt(i, m.makeTranslation(f.x, y(f.x, f.z) + 0.01, f.z)));
  dots.count = feet.length;
  dots.instanceMatrix.needsUpdate = true;
  dots.computeBoundingSphere();
  tint.renderOrder = ON_TOP;
  outline.renderOrder = ON_TOP + 1;
  dots.renderOrder = ON_TOP + 2;
  for (const o of [tint, outline, dots]) {
    o.frustumCulled = false;
    o.castShadow = false;
    o.receiveShadow = false;
  }
  group.add(tint, outline, dots);
  group.visible = false;
  return group;
}
