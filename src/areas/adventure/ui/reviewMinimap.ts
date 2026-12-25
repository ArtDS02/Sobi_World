// Review only. The HUD may rebuild its buttons for every hint, but the map and its
// expanded copy can keep the same grid cells. Always sync after the outer DOM patch.
import type { WorldSave } from '../../../core/save/world';
import { vi } from '../../../i18n/vi';
import { el, patch } from '../../../ui/dom';
import { adventureOf } from '../logic/save/lens';
import type { Run } from '../logic/state';
import { minimapVm } from './exploreVm';
import { MINI_COLOUR } from './exploreView';
import { minimapRects } from './minimapRects';

class Grid {
  readonly root = el('div', { class: 'adventure-mini', attrs: { 'aria-label': vi.adventure.explore.map } });
  readonly me = el('i', { class: 'adventure-mini__me' });
  readonly cells: HTMLElement[] = [];
  signature = '';

  constructor() {
    this.root.append(this.me);
  }

  paint(styles: string[]) {
    while (this.cells.length > styles.length) this.cells.pop()!.remove();
    styles.forEach((style, i) => {
      let cell = this.cells[i];
      if (!cell) {
        cell = el('i', {});
        this.cells.push(cell);
        this.root.insertBefore(cell, this.me);
      }
      if (cell.getAttribute('style') !== style) cell.setAttribute('style', style);
    });
  }
}

export class ReviewMinimap {
  private readonly grids: Grid[] = [];

  private shell = '';
  private mounted: Element | null = null;
  private hintKey = '';
  private slot: HTMLElement | null = null;
  private gridKey = '';

  changed(host: HTMLElement, values: unknown[]) {
    const next = JSON.stringify(values);
    if (this.mounted && this.mounted === host.firstElementChild && next === this.shell) return false;
    this.shell = next;
    this.mounted = null;
    return true;
  }

  hint(host: HTMLElement, key: string, build: () => HTMLElement | null) {
    if (!this.mounted) {
      this.mounted = host.firstElementChild;
      this.slot = host.querySelector('.adventure-explore__hint');
      this.hintKey = '';
      this.gridKey = '';
    }
    if (this.slot && this.hintKey !== key) {
      patch(this.slot, build());
      this.hintKey = key;
    }
  }

  sync(host: HTMLElement, w: WorldSave, run: Run) {
    const a = adventureOf(w);
    // Fog uses fractional positions. Comparing just the player's tile misses changes.
    const key = JSON.stringify([run.mapId, run.x, run.y, a.explored[run.mapId], a.openedGates, a.openedChests]);
    if (key === this.gridKey) return;
    this.gridKey = key;
    const m = minimapVm(w, run);
    if (!m) return;
    const signature = m.tiles.join('\n');
    let styles: string[] | undefined;
    host.querySelectorAll<HTMLElement>('.adventure-mini').forEach((slot, index) => {
      const grid = this.grids[index] ??= new Grid();
      if (grid.signature !== signature) {
        grid.root.setAttribute('style', `grid-template-columns:repeat(${m.cols},1fr);grid-template-rows:repeat(${m.rows},1fr);aspect-ratio:${m.cols}/${m.rows};--ar:${m.cols / m.rows}`);
        styles ??= minimapRects(m.tiles).map(({ x, y, w, h, tile }) =>
          `grid-column:${x + 1}/span ${w};grid-row:${y + 1}/span ${h};background:${MINI_COLOUR[tile] ?? '#000'}`);
        grid.paint(styles);
        grid.signature = signature;
      }
      const marker = `grid-column:${m.player.x + 1};grid-row:${m.player.y + 1}`;
      if (grid.me.getAttribute('style') !== marker) grid.me.setAttribute('style', marker);
      if (grid.root !== slot) slot.replaceWith(grid.root);
    });
  }
}
