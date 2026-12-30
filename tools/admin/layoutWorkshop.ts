// One draft flow for every Area's layout: keep a draft in this browser → try it in the game's renderer with a temporary save →
// apply it to content/<area>/layout.json (schema, references and the base version are checked, the old file is kept in the history).
import type { z } from 'zod';
import { layoutFileSchema } from '../../content/schemas/farm/layout';
import { plazaLayoutSchema } from '../../content/schemas/plaza/layout';
import { aquariumLayoutFileSchema, cloudLayoutFileSchema, gardenLayoutFileSchema } from '../../content/schemas/shared/areaLayout';
import { esc } from './labels';
import { confirmDanger, openModal } from './modal';
import { json, post, rememberMessage, state } from './store';

export const LAYOUT_AREAS = [
  ['plaza', 'Sảnh'],
  ['farm', 'Farm'],
  ['garden', 'Garden'],
  ['aquarium', 'Aquarium'],
  ['cloud', 'Cloud'],
  ['adventure', 'Adventure'],
] as const;

const SCHEMAS = {
  plaza: plazaLayoutSchema,
  farm: layoutFileSchema,
  garden: gardenLayoutFileSchema,
  aquarium: aquariumLayoutFileSchema,
  cloud: cloudLayoutFileSchema,
};
export type WorkshopArea = keyof typeof SCHEMAS;
/** A layout as its file holds it: the schemas turn a colour into a number for the game, and a draft must never carry that back. */
export type LayoutOf<A extends WorkshopArea> = z.input<(typeof SCHEMAS)[A]>;
const labelOf = (area: WorkshopArea) => LAYOUT_AREAS.find(([id]) => id === area)![1];
type Parsed<T> = { success: true; data: T } | { success: false; error: { issues: readonly { path: PropertyKey[]; message: string }[] } };
const layoutJson = (value: unknown) => JSON.stringify(value, (_key, entry: unknown) =>
  entry !== null && typeof entry === 'object' && !Array.isArray(entry)
    ? Object.fromEntries(Object.entries(entry).sort(([a], [b]) => a.localeCompare(b)))
    : entry);
const equal = (a: unknown, b: unknown) => layoutJson(a) === layoutJson(b);
const PREVIEW_KEY = 'sobi-admin:layout-preview:';

export type Snapshot<T> = { base: T; value: T };

/** Where a draft lives and goes: its name in this browser, how it is tried, applied, and where its earlier versions are. */
export interface DraftHome<T> {
  key: string;
  label: string;
  /** What the draft holds, in the words of the page; a layout unless said otherwise. */
  what?: string;
  /** A stored draft brought onto what the game has now, before it is compared. */
  settle?: (stored: Snapshot<T>, published: T) => Snapshot<T>;
  /** The backup file of its versions, and the address one is read from. */
  backups: string;
  version: (name: string) => string;
  apply: (base: T, value: T) => Promise<unknown>;
  preview: (value: T, view: number) => void;
}

export class LayoutDraft<T> {
  private saved: Snapshot<T> | null = null;
  private readonly key: string;
  base: T;
  value: T;
  error = '';
  busy = false;
  /** The page found something the game would refuse: the draft can be kept and tried, not applied. */
  blocked = false;

  constructor(readonly home: DraftHome<T>, readonly published: T, private readonly parse: (value: unknown) => Parsed<T>) {
    this.key = `sobi-admin:layout-draft:${home.key}:v1`;
    this.base = this.value = published;
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return;
      const record = JSON.parse(raw) as Partial<Snapshot<unknown>> | null;
      const base = this.parse(record?.base);
      const value = this.parse(record?.value);
      if (!base.success || !value.success) throw new Error('Nháp không đúng định dạng.');
      const stored = { base: base.data, value: value.data };
      const settled = home.settle?.(stored, published) ?? stored;
      if (equal(settled.value, published)) return;
      this.saved = settled;
      this.base = settled.base;
      this.value = settled.value;
    } catch (e) {
      this.error = `Không khôi phục được nháp: ${(e as Error).message}`;
    }
  }

  private get what() { return this.home.what ?? 'bố cục'; }
  private get What() { return this.what[0]!.toUpperCase() + this.what.slice(1); }

  get changed() { return !equal(this.value, this.published); }
  get conflict() { return this.changed && !equal(this.base, this.published); }
  get unsaved() {
    if (!this.saved) return this.changed;
    return !equal(this.value, this.saved.value);
  }

  private clearSaved() {
    localStorage.removeItem(this.key);
    this.saved = null;
  }

  private validated(): T {
    const parsed = this.parse(this.value);
    if (!parsed.success) throw new Error(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n'));
    return parsed.data;
  }

  private save() {
    if (!this.changed) return this.clearSaved();
    const record = { base: this.base, value: this.validated() };
    localStorage.setItem(this.key, JSON.stringify(record));
    this.saved = record;
  }

  controls(): string {
    return `<div class="workshop-actions">
      <span class="workshop-status" role="status">${this.conflict ? `${this.What} gốc đã đổi` : this.unsaved ? 'Chưa lưu nháp' : this.changed ? 'Đã lưu nháp' : 'Đang dùng trong game'}</span>
      <button type="button" class="btn" data-workshop-history ${state.apiOnline && !this.busy ? '' : 'disabled'}>Lịch sử</button>
      <button type="button" class="btn" data-workshop-preview ${this.busy ? 'disabled' : ''}>Xem trong game</button>
      <button type="button" class="btn" data-save data-workshop-draft ${this.unsaved && !this.busy ? '' : 'disabled'}>Lưu nháp</button>
      <button type="button" class="btn btn-primary" data-workshop-apply ${this.changed && !this.conflict && !this.blocked && !this.busy && state.apiOnline ? '' : 'disabled'}>Áp dụng vào game</button>
    </div>`;
  }

  notice(): string {
    return `${this.conflict ? `<p class="workshop-error">${this.What} trên đĩa đã thay đổi. Chọn dùng lại ${this.what} trong game hoặc lấy bản nháp làm ${this.what} mới.</p>` : ''}
      ${this.error ? `<p class="workshop-error" role="alert">${esc(this.error)}</p>` : ''}`;
  }

  /** `view`: the screen being edited, so the trial opens on it (the Aquarium has one per tank level). */
  bind(root: HTMLElement, redraw: () => void, replace: (value: T) => void, view = 0) {
    const on = (selector: string, fn: () => void) => root.querySelector(selector)?.addEventListener('click', fn);
    const run = (fn: () => void) => {
      this.error = '';
      try { fn(); } catch (e) { this.error = (e as Error).message; }
      redraw();
    };
    on('[data-workshop-draft]', () => run(() => this.save()));
    on('[data-workshop-preview]', () => run(() => this.home.preview(this.validated(), view)));
    on('[data-workshop-discard]', () => {
      confirmDanger('Bỏ bản nháp', `Dùng lại ${this.what} đang có trong game${this.home.what ? '' : ' cho khu này'}.`, 'Bỏ bản nháp', () => run(() => {
        this.clearSaved();
        this.base = this.published;
        replace(this.published);
      }));
    });
    on('[data-workshop-rebase]', () => {
      confirmDanger(`Dùng bản nháp làm ${this.what} mới`, this.home.what ? 'Khi áp dụng, số trong bản nháp thay cho số vừa đổi trên đĩa.' : 'Khi áp dụng, toàn bộ bố cục của khu sẽ dùng nội dung bản nháp. Kiểm tra cảnh trước khi áp dụng.', 'Dùng bản nháp', () => run(() => {
        const previous = this.base;
        this.base = this.published;
        try { this.save(); } catch (e) { this.base = previous; throw e; }
      }));
    });
    on('[data-workshop-apply]', () => {
      confirmDanger(`Áp dụng ${this.what} vào game`, `Game sẽ đọc ${this.what} mới khi mở lại. Phiên bản hiện tại được sao lưu.`, 'Áp dụng', async () => {
        this.save();
        this.busy = true;
        this.error = '';
        redraw();
        try {
          await this.home.apply(this.base, this.validated());
          this.saved = { base: this.base, value: this.value };
          // The stored draft matches the published value after reload and is ignored.
          rememberMessage(this.home.what ? `Đã áp dụng ${this.what} vào game.` : `Đã áp dụng bố cục ${this.home.label} vào game.`);
        } catch (e) {
          this.error = (e as Error).message;
        } finally {
          this.busy = false;
          redraw();
        }
      });
    });
    on('[data-workshop-history]', () => {
      void json<{ backups: { at: number; name: string }[] }>(`/__admin/content/backups?file=${encodeURIComponent(this.home.backups)}`).then(({ backups }) => {
        if (!root.isConnected) return;
        openModal({
          title: `Lịch sử ${this.what}`,
          body: backups.length
            ? `<label class="field"><span>Phiên bản để mở thành nháp</span><select name="version">${backups.map((b) => `<option value="${esc(b.name)}">${esc(new Date(b.at).toLocaleString('vi-VN'))}</option>`).join('')}</select></label>`
            : '<p>Chưa có phiên bản sao lưu.</p>',
          submit: backups.length ? 'Mở thành nháp' : 'Đóng',
          onSubmit: async (form) => {
            const name = new FormData(form).get('version');
            if (typeof name !== 'string') return;
            const { value } = await json<{ value: unknown }>(this.home.version(name));
            const parsed = this.parse(value);
            if (!parsed.success) return 'Phiên bản này không còn hợp lệ với game hiện tại.';
            this.base = this.published;
            replace(parsed.data);
            redraw();
          },
        });
      }).catch((e: Error) => run(() => { throw e; }));
    });
  }
}

export const versionUrl = (query: Record<string, string>) => `/__admin/layout-workshop/version?${new URLSearchParams(query).toString()}`;
export const applyLayout = (body: Record<string, unknown>) => post('/__admin/layout-workshop/apply', body);

export function layoutDraft<A extends WorkshopArea>(area: A, published: LayoutOf<A>): LayoutDraft<LayoutOf<A>> {
  const schema: z.ZodType = SCHEMAS[area];
  // The schema only judges; the value stays as written in the file.
  const check = (value: unknown): Parsed<LayoutOf<A>> => {
    const result = schema.safeParse(value);
    return result.success ? { success: true, data: value as LayoutOf<A> } : result;
  };
  return new LayoutDraft<LayoutOf<A>>({
    key: area,
    label: labelOf(area),
    backups: `${area}/layout.json`,
    version: (name) => versionUrl({ area, name }),
    apply: (base, value) => applyLayout({ area, base, value }),
    preview: (value, view) => openPreview(area, labelOf(area), value, view),
  }, published, check);
}

export function bindWorkshopViewport(root: HTMLElement, zoom: number, setZoom: (zoom: number) => void) {
  const viewport = root.querySelector<HTMLElement>('.workshop-viewport');
  if (!viewport) return;
  viewport.style.setProperty('--workshop-zoom', String(zoom / 100));
  root.querySelector<HTMLSelectElement>('[data-workshop-zoom]')?.addEventListener('change', (e) => setZoom(Number((e.currentTarget as HTMLSelectElement).value)));
  root.querySelectorAll<HTMLButtonElement>('[data-workshop-panel]').forEach((button) => {
    const side = button.dataset.workshopPanel!;
    const panel = root.querySelector<HTMLElement>(`[data-workshop-pane="${side}"]`);
    if (!panel) return;
    const show = (hidden: boolean) => {
      root.classList.toggle(`workshop-closed-${side}`, hidden);
      panel.hidden = hidden;
      button.setAttribute('aria-expanded', String(!hidden));
      root.querySelector('.workshop-grid')?.classList.toggle(`hide-${side}`, hidden);
    };
    show(root.classList.contains(`workshop-closed-${side}`));
    button.addEventListener('click', () => show(!panel.hidden));
  });
}

export const zoomControl = (zoom: number) =>
  `<label class="field inline"><span>Thu phóng</span><select data-workshop-zoom>${[100, 125, 150, 200, 300].map((n) => `<option value="${n}"${zoom === n ? ' selected' : ''}>${n === 100 ? 'Vừa khung' : `${n}%`}</option>`).join('')}</select></label>`;

export const gridControl = (show: boolean) =>
  `<label class="check"><input type="checkbox" data-workshop-grid${show ? ' checked' : ''}> Hiện lưới</label>`;

export function openPreview(area: string, label: string, value: unknown, view = 0) {
  const token = crypto.randomUUID();
  const key = PREVIEW_KEY + token;
  sessionStorage.setItem(key, JSON.stringify({ area, value, view }));
  const dialog = document.createElement('dialog');
  dialog.className = 'workshop-preview';
  dialog.innerHTML = `<header><h2>Chạy thử ${esc(label)}</h2><form method="dialog"><button class="btn" autofocus>Đóng</button></form></header>
    <iframe title="Cảnh game với bản nháp" src="/tools/admin/layout-preview.html?draft=${token}"></iframe>`;
  dialog.addEventListener('close', () => {
    dialog.remove();
    sessionStorage.removeItem(key);
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
}
