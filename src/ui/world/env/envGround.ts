// The quad of groundGlsl.ts over the camera's view, under everything that stands. WebGL only.
import * as Phaser from 'phaser';
import { ensureSoftTextures, SOFT_GLOW } from '../softTextures';
import { GROUND_FRAG } from './groundGlsl';

const PIPELINE = 'EnvGround';

export interface GroundNumbers {
  view: [number, number, number, number];
  ground: [number, number, number];
  time: number;
  /** wet, frost, rain landing, snow landing */
  lie: [number, number, number, number];
  /** Mist banks behind the objects: amount, wind drift, spare. */
  mist: [number, number, number];
  /** Centre and radii of the land; radius 0 = it fills the view. */
  island: [number, number, number, number];
  /** rainbow: centre x, y, radius, strength */
  bow: [number, number, number, number];
}

type Quad = Phaser.GameObjects.Image & { envGround?: GroundNumbers };

class GroundPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  constructor(game: Phaser.Game) {
    super({ game, fragShader: GROUND_FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    const n = (gameObject as Quad | undefined)?.envGround;
    if (!n) return;
    this.flush();
    this.set4f('uView', ...n.view);
    this.set3f('uGround', ...n.ground);
    this.set1f('uTime', n.time);
    this.set4f('uLie', ...n.lie);
    this.set3f('uMist', ...n.mist);
    this.set4f('uIsland', ...n.island);
    this.set4f('uBow', ...n.bow);
  }
}

export class EnvGround {
  readonly numbers: GroundNumbers = { view: [0, 0, 1, 1], ground: [0, 1, 1e6], time: 0, lie: [0, 0, 0, 0], mist: [0, 0, 0], island: [0, 0, 0, 0], bow: [0, 0, 1, 0] };
  private readonly image: Quad | null = null;

  constructor(scene: Phaser.Scene, depth: number) {
    const renderer = scene.game.renderer;
    if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
    ensureSoftTextures(scene);
    if (!renderer.pipelines.has(PIPELINE)) renderer.pipelines.add(PIPELINE, new GroundPipeline(scene.game));
    this.image = scene.add.image(0, 0, SOFT_GLOW).setOrigin(0).setDepth(depth).setPipeline(PIPELINE);
    this.image.envGround = this.numbers;
  }

  /** Lays the quad over the view; not drawn while there is nothing on the ground. */
  draw() {
    const { view, lie, bow, mist } = this.numbers;
    const on = lie[0] + lie[1] + lie[2] + lie[3] + bow[3] + mist[0] > 0;
    this.image?.setVisible(on).setPosition(view[0], view[1]).setDisplaySize(view[2], view[3]);
  }

  destroy() {
    this.image?.destroy();
  }
}
