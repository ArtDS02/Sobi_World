import Phaser from 'phaser';
import { BodyEffects } from '../puppet/bodyEffects';
import { REST, type LocalPose } from '../../systems/animation/clip';
import type { CutoutFrame, CutoutRig } from '../../systems/cutout/motion';
import { type Point } from '../../systems/cutout/rigMath';

type Matrix = Phaser.GameObjects.Components.TransformMatrix;
type Renderers = {
  renderCanvas(renderer: Phaser.Renderer.Canvas.CanvasRenderer, src: Phaser.GameObjects.Image, camera: Phaser.Cameras.Scene2D.Camera, parent?: Matrix): void;
  renderWebGL(renderer: Phaser.Renderer.WebGL.WebGLRenderer, src: Phaser.GameObjects.Image, camera: Phaser.Cameras.Scene2D.Camera, parent?: Matrix): void;
};

/** Each joint is a real Phaser Container. Ordered drawables use the joint's full world
 * matrix so body scale carries through rotated joints, and far/near art can interleave. */
export class CutoutView {
  readonly root: Phaser.GameObjects.Container;
  readonly effects: BodyEffects;
  private color = 0xffffff;
  private readonly animationRoot: Phaser.GameObjects.Container;
  private readonly joints = new Map<string, Phaser.GameObjects.Container>();
  private readonly pictures = new Map<string, Phaser.GameObjects.Image>();
  private readonly matrix = new Phaser.GameObjects.Components.TransformMatrix();
  private readonly screen = new Phaser.GameObjects.Components.TransformMatrix();
  private readonly ancestor = new Phaser.GameObjects.Components.TransformMatrix();

  constructor(scene: Phaser.Scene, readonly rig: CutoutRig, readonly atlas: string) {
    this.root = scene.add.container();
    this.effects = new BodyEffects(this.root);
    if (import.meta.env.DEV) this.root.setData('cutoutProbe', this);
    this.animationRoot = new Phaser.GameObjects.Container(scene).setVisible(false);
    this.root.add(this.animationRoot);

    for (const id of Object.keys(rig.parts)) this.joints.set(id, new Phaser.GameObjects.Container(scene));
    for (const [id, part] of Object.entries(rig.parts).sort((a, b) => a[1].z - b[1].z)) {
      if (!scene.textures.get(atlas).has(part.file)) throw new Error('Missing cutout frame: ' + part.file);
      const node = this.joints.get(id)!;
      (part.parent ? this.joints.get(part.parent)! : this.animationRoot).add(node);
      const picture = new Phaser.GameObjects.Image(scene, 0, 0, atlas, part.file).setScale(1 / rig.resolution);
      const renderer = picture as Phaser.GameObjects.Image & Renderers;
      const sourceCanvas = renderer.renderCanvas.bind(renderer);
      const sourceWebGL = renderer.renderWebGL.bind(renderer);
      renderer.renderCanvas = (target, image, camera) => {
        sourceCanvas(target, image, camera, node.getWorldTransformMatrix(this.matrix, this.ancestor));
      };
      renderer.renderWebGL = (target, image, camera) => {
        sourceWebGL(target, image, camera, node.getWorldTransformMatrix(this.matrix, this.ancestor));
      };
      this.pictures.set(id, picture);
      this.root.add(picture);
    }
    this.apply(new Map(), new Map());
  }

  lastFrame: CutoutFrame | undefined;

  apply(pose: LocalPose, files: CutoutFrame['files']) {
    const r = pose.get('root') ?? REST;
    this.animationRoot.setPosition(r.x, r.y).setAngle(r.rot).setScale(r.sx, r.sy);
    for (const [id, part] of Object.entries(this.rig.parts)) {
      const local = pose.get(id) ?? REST;
      this.joints.get(id)!
        .setPosition(part.at[0] + local.x, part.at[1] + local.y)
        .setAngle(local.rot).setScale(local.sx, local.sy);
      const image = this.pictures.get(id)!;
      const frame = files.get(id) ?? part.file;
      if (image.frame.name !== frame) image.setTexture(this.atlas, frame);
      image.setDisplayOrigin(part.pivot[0] * this.rig.resolution, part.pivot[1] * this.rig.resolution);
    }
  }

  place(x: number, y: number, scale: number, mirrored = false) {
    this.root.setPosition(x, y).setScale(mirrored ? -scale : scale, scale);
  }

  tint(color: number) {
    if (this.color === color) return;
    this.color = color;
    for (const image of this.pictures.values()) image.setTint(color);
  }

  /** Hit-test the displayed frame and layer at their posed atlas coordinates. */
  hit(x: number, y: number, threshold: number): boolean {
    const world = this.root.getWorldTransformMatrix(this.screen, this.ancestor).transformPoint(x, y);
    for (const [id, image] of this.pictures) {
      const p = this.localPoint(id, world.x, world.y);
      const px = Math.floor(p.x * this.rig.resolution + image.displayOriginX);
      const py = Math.floor(p.y * this.rig.resolution + image.displayOriginY);
      if (px >= 0 && py >= 0 && px < image.width && py < image.height &&
          image.scene.textures.getPixelAlpha(px, py, this.atlas, image.frame.name) >= threshold) return true;
    }
    return false;
  }

  point(id: string, offset: Point = { x: 0, y: 0 }): Point {
    const joint = id === 'root' ? this.animationRoot : this.joints.get(id)!;
    return joint.getWorldTransformMatrix(this.matrix, this.ancestor).transformPoint(offset.x, offset.y);
  }

  localPoint(id: string, x: number, y: number): Point {
    const joint = id === 'root' ? this.animationRoot : this.joints.get(id)!;
    return joint.getWorldTransformMatrix(this.matrix, this.ancestor).applyInverse(x, y);
  }

  destroy() {
    this.root.destroy();
    this.matrix.destroy();
    this.screen.destroy();
    this.ancestor.destroy();
    this.pictures.clear();
    this.joints.clear();
  }
}
