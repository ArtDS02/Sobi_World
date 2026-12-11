import Phaser from 'phaser';
import { cutoutSchema } from '../../content/schemas/anim/cutout';
import { cutoutRigFor } from '../../src/systems/cutout/motion';
import { clamp } from '../../src/systems/cutout/rigMath';
import { CutoutLabScene, CLIPS, WIDTH, HEIGHT, type Backdrop, type LabClip } from './cutoutLabScene';
import { scanAlpha } from './cutoutAlpha';
import './cutoutLab.css';

const initial = cutoutRigFor('pig_knight', true)!;
const input = (label: string, id: string, step = '0.5') =>
  '<label>' + label + '<input type="number" data-field="' + id + '" step="' + step + '"></label>';

export function renderCutoutLab(root: HTMLElement) {
  const testing = new URLSearchParams(location.search).has('cutoutCapture');
  root.innerHTML = `
    <section class="cutout-lab">
      <h1>Rig cutout · Heo Hiệp Sĩ</h1>
      <div class="cutout-columns">
        <div>
          <div class="cutout-toolbar">
            <label>Chuyển động <select data-clip>${CLIPS.map((clip) => '<option>' + clip + '</option>').join('')}</select></label>
            <label>Tốc độ <select data-speed><option value=".25">0,25×</option><option value=".5">0,5×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option></select></label>
            <label>Nền <select data-bg><option value="farm">Farm</option><option value="combat">Combat</option></select></label>
            <button type="button" data-play>Phát</button>
            <button type="button" data-edit>Chỉnh rig</button>
          </div>
          <div class="cutout-stage" data-stage></div>
          <div class="cutout-toolbar">
            <label><input type="checkbox" data-pivots checked> Hiện tâm xoay</label>
            <label><input type="checkbox" data-pivot-mode> Kéo riêng tâm xoay</label>
            <button type="button" data-sweep>Quét góc cực đại</button>
          </div>
          <output data-status aria-live="polite"></output>
        </div>
        <aside>
          <label>Mảnh <select data-part>${Object.keys(initial.parts).map((id) => '<option>' + id + '</option>').join('')}</select></label>
          <label>Mảnh cha <select data-parent></select></label>
          <div class="cutout-fields">
            ${input('Thứ tự lớp', 'z', '1')}
            ${input('Giới hạn xoay dưới', 'min', '1')}
            ${input('Giới hạn xoay trên', 'max', '1')}
            ${input('Vị trí X', 'x')}${input('Vị trí Y', 'y')}
            ${input('Tâm xoay X', 'px')}${input('Tâm xoay Y', 'py')}
          </div>
          <label>Góc thử <output data-angle-label></output><input type="range" step="0.5" data-angle></label>
          <div class="cutout-toolbar">
            <button type="button" data-reset>Về tư thế nghỉ</button>
            <button type="button" data-undo>Hoàn tác</button>
            <button type="button" data-save>Tải JSON</button>
          </div>
          <p>Kéo mảnh từ tâm đánh dấu. Bật chế độ kéo riêng để dời tâm mà giữ mảnh tại chỗ ở tư thế nghỉ.</p>
        </aside>
      </div>
    </section>`;
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>('[data-' + name + ']')!;
  const select = (name: string) => find<HTMLSelectElement>(name);
  const btn = (name: string) => find<HTMLButtonElement>(name);
  const checkbox = (name: string) => find<HTMLInputElement>(name);
  const number = (name: string) => root.querySelector<HTMLInputElement>('[data-field="' + name + '"]')!;
  const status = find<HTMLOutputElement>('status');
  const angles = new Map<string, number>();
  const history: typeof initial[] = [];
  let rig = structuredClone(initial);
  let chosen = 'body';
  let sweeping = false;
  let playing = false;
  let disposed = false;
  const editPose = () => ({ part: chosen, angles, pivots: checkbox('pivots').checked });
  const backdrop = () => select('bg').value as Backdrop;
  const scene = new CutoutLabScene(rig, () => {
    scene.setBackdrop(backdrop());
    scene.stop(editPose());
    const canvas = game.canvas;
    canvas.setAttribute('aria-label', 'Khung xem và chỉnh rig');
    canvas.style.touchAction = 'none';
    bindPointer(canvas);
    if (testing) Object.assign(window, {
      cutoutCapture: {
        prepare(clip: LabClip) {
          scene.setBackdrop('transparent');
          scene.stop({ part: chosen, angles: new Map(), pivots: false });
          scene.play(clip, 1, true);
        },
        frame(dt: number, image: boolean) {
          const sample = scene.step(dt);
          const rendered = onFrame(() => {
            const context = canvas.getContext('2d')!;
            const { data } = context.getImageData(0, 0, WIDTH, HEIGHT);
            return { sample, alpha: scanAlpha(data, WIDTH, HEIGHT), halfAlpha: scanAlpha(data, WIDTH, HEIGHT, 128), png: image ? canvas.toDataURL() : undefined };
          });
          game.step(performance.now(), 0);
          return rendered;
        },
      },
    });
  });
  const game = new Phaser.Game({
    type: Phaser.CANVAS, parent: find('stage'), width: WIDTH, height: HEIGHT,
    transparent: true, scene, audio: { noAudio: true }, scale: { mode: Phaser.Scale.NONE },
  });
  const observer = new MutationObserver(() => {
    if (root.isConnected) return;
    disposed = true;
    observer.disconnect();
    game.destroy(true);
    if (testing) Reflect.deleteProperty(window, 'cutoutCapture');
  });
  observer.observe(document.body, { childList: true, subtree: true });

  function onFrame<T>(fn: () => T) {
    return new Promise<T>((resolve, reject) => {
      game.events.once(Phaser.Core.Events.POST_RENDER, () => {
        try { resolve(fn()); } catch (error) { reject(error); }
      });
    });
  }

  function refresh() {
    const part = rig.parts[chosen]!;
    select('part').value = chosen;
    const descendants = new Set([chosen]);
    for (let i = 0; i < Object.keys(rig.parts).length; i++) {
      for (const [id, p] of Object.entries(rig.parts)) if (p.parent && descendants.has(p.parent)) descendants.add(id);
    }
    select('parent').replaceChildren(new Option('Gốc', ''), ...Object.keys(rig.parts)
      .filter((id) => !descendants.has(id)).map((id) => new Option(id, id)));
    select('parent').value = part.parent ?? '';
    for (const [field, n] of Object.entries({
      z: part.z, min: part.rotation[0], max: part.rotation[1], x: part.at[0], y: part.at[1], px: part.pivot[0], py: part.pivot[1],
    })) number(field).value = Number(n.toFixed(2)).toString();
    const angle = checkbox('angle');
    angle.min = String(part.rotation[0]);
    angle.max = String(part.rotation[1]);
    angle.value = String(clamp(angles.get(chosen) ?? 0, ...part.rotation));
    find('angle-label').textContent = angle.value + '°';
    btn('undo').disabled = history.length === 0;
  }

  function edit() {
    playing = false;
    scene.stop(editPose());
  }
  function commit(next: typeof rig) {
    const candidate = cutoutSchema.safeParse(next);
    if (!candidate.success) {
      status.textContent = 'Giá trị chưa hợp lệ. ' + candidate.error.issues[0]?.message;
      refresh();
      return;
    }
    history.push(rig);
    rig = candidate.data;
    scene.rebuild(rig);
    edit();
    refresh();
  }

  function pivot(next: typeof rig, dx: number, dy: number) {
    const p = next.parts[chosen]!;
    p.at = [p.at[0] + dx, p.at[1] + dy];
    p.pivot = [p.pivot[0] + dx, p.pivot[1] + dy];
    if (p.foot) p.foot.offset = [p.foot.offset[0] - dx, p.foot.offset[1] - dy];
    for (const child of Object.values(next.parts)) if (child.parent === chosen) child.at = [child.at[0] - dx, child.at[1] - dy];
  }

  function bindPointer(canvas: HTMLCanvasElement) {
    const coords = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * WIDTH / r.width, y: (e.clientY - r.top) * HEIGHT / r.height };
    };
    let drag: { start: { x: number; y: number }; before: typeof rig; pivotMode: boolean; parent: string; moved: boolean } | undefined;
    canvas.addEventListener('pointerdown', (e) => {
      if (sweeping || playing || !checkbox('pivots').checked || e.button !== 0) return;
      const p = coords(e);
      const hit = Object.keys(rig.parts)
        .map((id) => { const q = scene.joint(id); return { id, d: Math.hypot(q.x - p.x, q.y - p.y) }; })
        .sort((a, b) => a.d - b.d)[0];
      if (!hit || hit.d > 16) return;
      chosen = hit.id;
      const pivotMode = checkbox('pivot-mode').checked;
      if (pivotMode) angles.clear();
      edit();
      refresh();
      const parent = rig.parts[chosen]!.parent ?? 'root';
      drag = { start: scene.toJoint(parent, p.x, p.y), before: rig, parent, pivotMode, moved: false };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const p = coords(e);
      const q = scene.toJoint(drag.parent, p.x, p.y);
      const dx = q.x - drag.start.x;
      const dy = q.y - drag.start.y;
      const next = structuredClone(drag.before);
      if (drag.pivotMode) pivot(next, dx, dy);
      else {
        const part = next.parts[chosen]!;
        part.at = [part.at[0] + dx, part.at[1] + dy];
      }
      rig = next;
      drag.moved = true;
      scene.rebuild(rig);
      edit();
      refresh();
    });
    const finish = (cancel: boolean) => {
      if (!drag) return;
      if (cancel) {
        rig = drag.before;
        scene.rebuild(rig);
        edit();
      } else if (drag.moved) history.push(drag.before);
      drag = undefined;
      refresh();
    };
    canvas.addEventListener('pointerup', () => finish(false));
    canvas.addEventListener('pointercancel', () => finish(true));
  }

  for (const field of ['z', 'min', 'max', 'x', 'y', 'px', 'py'] as const) {
    number(field).onchange = () => {
      if (sweeping) return;
      const value = number(field).valueAsNumber;
      if (!Number.isFinite(value)) { refresh(); return; }
      const next = structuredClone(rig);
      const part = next.parts[chosen]!;
      if (field === 'z') part.z = value;
      if (field === 'min') part.rotation[0] = value;
      if (field === 'max') part.rotation[1] = value;
      if (field === 'x') part.at[0] = value;
      if (field === 'y') part.at[1] = value;
      if (field === 'px' || field === 'py') {
        angles.clear();
        pivot(next, field === 'px' ? value - part.pivot[0] : 0, field === 'py' ? value - part.pivot[1] : 0);
      }
      commit(next);
    };
  }
  select('part').onchange = () => {
    if (sweeping) return;
    chosen = select('part').value;
    edit();
    refresh();
  };
  select('parent').onchange = () => {
    if (sweeping) return;
    angles.clear();
    edit();
    const next = structuredClone(rig);
    const parent = select('parent').value || null;
    const world = scene.joint(chosen);
    const local = scene.toJoint(parent ?? 'root', world.x, world.y);
    next.parts[chosen]!.parent = parent;
    next.parts[chosen]!.at = [local.x, local.y];
    commit(next);
  };
  checkbox('angle').oninput = () => {
    if (sweeping) return;
    angles.set(chosen, checkbox('angle').valueAsNumber);
    edit();
    find('angle-label').textContent = checkbox('angle').value + '°';
  };
  checkbox('pivots').onchange = () => { if (!sweeping) edit(); };
  select('bg').onchange = () => { if (!sweeping) scene.setBackdrop(backdrop()); };
  select('speed').onchange = () => scene.setSpeed(Number(select('speed').value));
  btn('play').onclick = () => {
    if (sweeping) return;
    playing = true;
    scene.stop({ ...editPose(), angles: new Map(), pivots: false });
    scene.play(select('clip').value as LabClip, Number(select('speed').value), false);
  };
  btn('edit').onclick = () => { if (!sweeping) edit(); };
  btn('reset').onclick = () => { if (!sweeping) { angles.clear(); edit(); refresh(); } };
  btn('undo').onclick = () => {
    if (sweeping) return;
    const previous = history.pop();
    if (!previous) return;
    rig = previous;
    scene.rebuild(rig);
    edit();
    refresh();
  };
  btn('save').onclick = () => {
    const valid = cutoutSchema.safeParse(rig);
    if (!valid.success) { status.textContent = 'Rig chưa hợp lệ.'; return; }
    const url = URL.createObjectURL(new Blob([JSON.stringify(valid.data, null, 2) + '\n'], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = rig.id + '.json';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Đã xuất JSON.';
  };
  btn('sweep').onclick = async () => {
    if (sweeping) return;
    sweeping = true;
    btn('sweep').disabled = true;
    scene.setBackdrop('transparent');
    const moving = Object.entries(rig.parts).filter(([, p]) => p.rotation[0] !== p.rotation[1]);
    const count = 2 ** moving.length;
    const ctx = game.canvas.getContext('2d')!;
    let failures = 0;
    try {
      for (let mask = 0; mask < count && !disposed; mask++) {
        const extremes = new Map(moving.map(([id, p], i) => [id, p.rotation[(mask >> i) & 1]!]));
        scene.stop({ part: chosen, angles: extremes, pivots: false });
        const result = await onFrame(() => scanAlpha(ctx.getImageData(0, 0, WIDTH, HEIGHT).data, WIDTH, HEIGHT));
        if (result.holes.length || result.islands !== 1 || result.clipped) failures++;
        if (mask % 16 === 0) status.textContent = 'Đang quét ' + (mask + 1) + '/' + count;
      }
      if (!disposed) status.textContent = count + ' tư thế · ' + failures + ' có lỗ, mảnh rời hoặc chạm mép.';
    } finally {
      if (!disposed) { scene.setBackdrop(backdrop()); edit(); }
      btn('sweep').disabled = false;
      sweeping = false;
    }
  };
  refresh();
}
