import * as Phaser from 'phaser';
import { AQUARIUM_VIEW, type Box } from '../../src/areas/aquarium/scene/aquariumView';
import { FishBody } from '../../src/areas/aquarium/scene/fishBody';
import { Swimmer } from '../../src/areas/aquarium/scene/fishSwim';
import { mulberry32 } from '../../src/core/rng';
import { esc } from './labels';
import { json } from './store';
import { FishArticulation } from './fishArticulation';
import { choreographyFor, sampleTake, type Clip } from './fishSwimChoreography';
import { LAB_SCALE, LAB_SEED, REPRESENTATIVES, TrialBody } from './fishSwimTrial';
import { PADDLE_DURATION, paddlePitch, paddleThrustProgress, TURTLE_ART } from '../../src/areas/aquarium/scene/turtlePaddleMotion';
import { TurtlePaddleRig } from '../../src/areas/aquarium/scene/turtlePaddleRig';
import { TURTLE_PADDLE_ART } from '../../src/areas/aquarium/logic/art';
import './fishSwimLab.css';

const WIDTH = 840;
const HEIGHT = 252;
const LANE = WIDTH / 2;
const STEP = 1000 / 60;
const SWIM = AQUARIUM_VIEW.swim;
const BOX: Box = { left: 0, right: LANE, top: 0, bottom: HEIGHT };
const HOOKS = { bubble() {} };
const CLIPS = {
  slow: { label: 'Bơi chậm', startX: 140, duration: 5000, note: 'Quan sát nhịp di chuyển khi thong thả.' },
  dart: { label: 'Tăng tốc', startX: 92, duration: 4100, note: 'Quan sát cách sinh vật lấy đà và tăng tốc.' },
  turn: { label: 'Đổi hướng', startX: 188, duration: 5000, note: 'Quan sát cách sinh vật hãm lại và đổi hướng.' },
} as const;
type ManifestRow = { id: string; status: string; asset?: string };
type LabSpecies = (typeof REPRESENTATIVES)[number] & { url: string };

function paddlePhase(elapsed: number): string {
  const t = elapsed / PADDLE_DURATION;
  if (t < 0.41) return 'Quạt chân';
  if (t < 0.57) return 'Thu chân';
  if (t < 0.78) return 'Lướt';
  return 'Vươn chân cho nhịp kế';
}

class FishSwimLabScene extends Phaser.Scene {
  clip: Clip = 'slow';
  paused = false;
  rate = 1;
  private fish: Swimmer[] = [];
  private elapsed = 0;
  private carry = 0;
  private selected?: LabSpecies;
  private articulated?: FishArticulation;
  private paddle?: TurtlePaddleRig;
  private paddleLooped = false;
  comparePaddle = false;
  onPaddlePhase = (_phase: string) => {};

  constructor(private readonly roster: readonly LabSpecies[], private readonly paddleUrl: string | undefined, private readonly onReady: (loaded: LabSpecies[]) => void) {
    super('fish-swim-lab');
  }

  preload() {
    for (const species of this.roster) this.load.image(species.art, species.url);
    if (this.paddleUrl) this.load.image(TURTLE_PADDLE_ART, this.paddleUrl);
  }

  create() {
    this.onReady(this.roster.filter((species) => this.textures.exists(species.art)));
  }

  select(species: LabSpecies) {
    this.selected = species;
    this.comparePaddle = species.art === TURTLE_ART && this.textures.exists(TURTLE_PADDLE_ART);
    this.restartClip();
  }

  restartClip() {
    const species = this.selected;
    if (!species) return;
    for (const fish of this.fish) {
      fish.img.destroy();
      fish.icon.destroy();
    }
    this.articulated?.mesh.destroy();
    this.paddle?.root.destroy();
    this.articulated = undefined;
    this.paddle = undefined;
    this.fish = [];
    this.elapsed = 0;
    this.carry = 0;
    if (this.comparePaddle) {
      this.paddleLooped = false;
      this.articulated = new FishArticulation(this, species.art, 'turtle');
      this.paddle = new TurtlePaddleRig(this);
      this.drawPaddle();
      return;
    }
    const choreography = choreographyFor(species.profile);
    this.fish = (choreography ? [FishBody] : [FishBody, TrialBody]).map((Body, lane) => {
      const body = new Body(this, CLIPS[this.clip].startX + lane * LANE, 134, species.art, 1);
      if (body instanceof TrialBody) body.motionProfile = species.profile;
      const fish = new Swimmer(body, this.add.text(0, 0, '').setVisible(false), mulberry32(LAB_SEED), species.id);
      fish.base = LAB_SCALE;
      fish.restUntil = Infinity;
      fish.still();
      return fish;
    });
    if (choreography) {
      this.articulated = new FishArticulation(this, species.art, species.profile);
      this.drawTrial(choreography[this.clip], 0);
    }
  }

  private drawPaddle() {
    if (!this.paddle || !this.articulated) return;
    const t = this.elapsed / PADDLE_DURATION;
    const thrust = paddleThrustProgress(t);
    const x = 139 + 106 * t + 23 * thrust * thrust * (3 - 2 * thrust);
    const y = 132 + 3 * Math.cos(2 * Math.PI * t);
    const tilt = paddlePitch(t);
    const alpha = Math.min(1, (PADDLE_DURATION - this.elapsed) / 150, this.paddleLooped ? this.elapsed / 150 : 1);
    this.articulated.mesh.setPosition(x, y).setRotation(tilt).setScale(0.9).setAlpha(alpha);
    this.articulated.animate(2350 * t, t, 'slow');
    this.paddle.root.setPosition(x + LANE, y).setRotation(tilt).setScale(0.9).setAlpha(alpha);
    this.paddle.animate(this.elapsed);
    this.onPaddlePhase(paddlePhase(this.elapsed));
  }

  private drawTrial(take: Parameters<typeof sampleTake>[0], elapsed: number) {
    const clip = CLIPS[this.clip];
    if (!this.articulated) return;
    const progress = elapsed / clip.duration;
    const { x, y, angle, scale, flip } = sampleTake(take, progress);
    const size = LAB_SCALE * scale;
    this.articulated.mesh.setPosition(LANE + clip.startX + x, 134 + y).setAngle(angle).setScale(flip ? -size : size, size);
    this.articulated.animate(elapsed, progress, this.clip);
  }

  update(_time: number, delta: number) {
    if (this.paused || !this.selected) return;
    if (this.paddle) {
      this.elapsed += Math.min(50, delta) * this.rate;
      if (this.elapsed >= PADDLE_DURATION) {
        this.elapsed %= PADDLE_DURATION;
        this.paddleLooped = true;
      }
      this.drawPaddle();
      return;
    }
    // Begin near the puffer's infrequent inflation so it appears within a preview loop.
    const offset = this.selected.profile === 'puffer' ? 2700 : 0;
    const take = choreographyFor(this.selected.profile)?.[this.clip];
    this.carry += Math.min(50, delta) * this.rate;
    while (this.carry >= STEP) {
      this.carry -= STEP;
      const before = this.elapsed;
      this.elapsed += STEP;
      if (this.elapsed > CLIPS[this.clip].duration) {
        this.restartClip();
        return;
      }
      const motionTime = this.elapsed + offset;
      this.fish.forEach((fish, lane) => {
        const slow = fish.m.x + SWIM.arrive * 0.4;
        const dart = this.clip === 'dart' && this.elapsed >= 1300;
        const turn = this.clip === 'turn' && this.elapsed >= 1800;
        fish.tx = dart ? lane * LANE + 330 : turn ? lane * LANE + 75 : slow;
        fish.ty = turn ? 113 : 134;
        if (dart && before < 1300) fish.hurry(motionTime, SWIM.dart.factor, SWIM.dart.ms);
        fish.update(motionTime, STEP, BOX, null, 1, HOOKS);
      });
      if (take) this.drawTrial(take, this.elapsed);
    }
  }
}

export async function renderFishSwimLab(root: HTMLElement, preset: string | null) {
  root.innerHTML = `<section class="fish-swim-lab" aria-label="So sánh chuyển động sinh vật Aquarium">
    <label class="fish-swim-picker">Sinh vật đại diện <select data-species disabled><option>Đang tải…</option></select></label>
    <p class="muted" data-focus></p>
    <div class="fish-swim-labels"><h3 data-left>Đang dùng trong game</h3><h3 data-right>Bản thử theo loài</h3></div>
    <div class="fish-swim-stage" role="img" aria-label="So sánh hai kiểu chuyển động của cùng một sinh vật"></div>
    <div class="fish-swim-controls" role="group" aria-label="Điều khiển demo">
      ${Object.entries(CLIPS).map(([key, { label }]) => `<button type="button" class="btn" data-clip="${key}" aria-pressed="${key === 'slow'}" disabled>${label}</button>`).join('')}
      <button type="button" class="btn" data-paddle aria-pressed="false" hidden>So rig tách lớp</button>
      <button type="button" class="btn" data-pause disabled>Tạm dừng</button>
      <button type="button" class="btn" data-half aria-pressed="false" disabled>Xem chậm ×0,5</button>
    </div>
    <p class="muted" data-status role="status">Đang tải ảnh sinh vật từ manifest…</p>
  </section>`;
  const stage = root.querySelector<HTMLElement>('.fish-swim-stage')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const focus = root.querySelector<HTMLElement>('[data-focus]')!;
  const picker = root.querySelector<HTMLSelectElement>('[data-species]')!;
  const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const half = root.querySelector<HTMLButtonElement>('[data-half]')!;
  const clips = root.querySelectorAll<HTMLButtonElement>('[data-clip]');
  const paddle = root.querySelector<HTMLButtonElement>('[data-paddle]')!;
  const left = root.querySelector<HTMLElement>('[data-left]')!;
  const right = root.querySelector<HTMLElement>('[data-right]')!;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  try {
    const { props } = await json<{ props: ManifestRow[] }>('/assets/manifest/assets.json');
    if (!stage.isConnected) return;
    const roster = REPRESENTATIVES.flatMap((species) => {
      const row = props.find(({ id, status }) => id === species.art && status === 'production');
      if (!row?.asset || props.some(({ id }) => id.startsWith(`${species.art}_swim`))) return [];
      return [{ ...species, url: `/assets/${row.asset}` }];
    });
    if (!roster.length) {
      status.textContent = 'Không tìm thấy ảnh production chưa có khung bơi riêng.';
      return;
    }
    const paddleAsset = props.find(({ id }) => id === TURTLE_PADDLE_ART)?.asset;
    const scene = new FishSwimLabScene(roster, paddleAsset && `/assets/${paddleAsset}`, (loaded) => {
      if (!stage.isConnected) return;
      if (!loaded.length) {
        status.textContent = 'Không tải được ảnh sinh vật từ manifest.';
        return;
      }
      stage.querySelector('canvas')?.setAttribute('aria-hidden', 'true');
      picker.innerHTML = loaded.map((species) => `<option value="${esc(species.id)}">${esc(species.label)} · ${esc(species.motion)}</option>`).join('');
      if (preset && loaded.some(({ id }) => id === preset)) picker.value = preset;
      picker.disabled = false;
      const refreshMode = (species: LabSpecies) => {
        paddle.hidden = species.art !== TURTLE_ART || !scene.textures.exists(TURTLE_PADDLE_ART);
        paddle.setAttribute('aria-pressed', String(scene.comparePaddle));
        for (const button of clips) button.hidden = scene.comparePaddle;
        left.textContent = scene.comparePaddle ? 'Bản thử uốn lưới' : 'Đang dùng trong game';
        right.textContent = scene.comparePaddle ? 'Chuyển động trong game' : 'Bản thử theo loài';
        focus.textContent = scene.comparePaddle ? 'Cùng đường bơi và tốc độ. Quan sát điểm gập ở gốc chân và dáng lúc lướt.' : species.note;
        status.textContent = scene.comparePaddle ? paddlePhase(0) : CLIPS[scene.clip].note;
        stage.setAttribute('aria-label', `So sánh hai kiểu chuyển động của ${species.label}`);
      };
      const showSpecies = () => {
        const species = loaded[picker.selectedIndex];
        if (!species) return;
        scene.select(species);
        refreshMode(species);
      };
      scene.onPaddlePhase = (phase) => { if (status.textContent !== phase) status.textContent = phase; };
      paddle.addEventListener('click', () => {
        const species = loaded[picker.selectedIndex];
        if (species?.art !== TURTLE_ART || !scene.textures.exists(TURTLE_PADDLE_ART)) return;
        scene.comparePaddle = !scene.comparePaddle;
        scene.restartClip();
        refreshMode(species);
      });
      picker.addEventListener('change', showSpecies);
      showSpecies();
      for (const button of [...clips, pause, half]) button.disabled = false;
    });
    scene.paused = reducedMotion;
    if (reducedMotion) pause.textContent = 'Tiếp tục';
    const game = new Phaser.Game({
      type: Phaser.WEBGL,
      parent: stage,
      transparent: true,
      banner: false,
      audio: { noAudio: true },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: WIDTH, height: HEIGHT },
      scene,
    });
    const guard = window.setInterval(() => {
      if (stage.isConnected) return;
      window.clearInterval(guard);
      game.destroy(true);
    }, 300);

    for (const button of clips) button.addEventListener('click', () => {
      scene.clip = button.dataset.clip as Clip;
      scene.restartClip();
      for (const candidate of clips) candidate.setAttribute('aria-pressed', String(candidate === button));
      status.textContent = CLIPS[scene.clip].note;
    });
    pause.addEventListener('click', () => {
      scene.paused = !scene.paused;
      pause.textContent = scene.paused ? 'Tiếp tục' : 'Tạm dừng';
    });
    half.addEventListener('click', () => {
      scene.rate = scene.rate === 1 ? 0.5 : 1;
      half.setAttribute('aria-pressed', String(scene.rate === 0.5));
    });
  } catch {
    status.textContent = 'Không mở được demo. Kiểm tra kết nối Admin và hỗ trợ WebGL.';
  }
}
