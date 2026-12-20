// Review only. The HUD may rebuild its buttons for every hint, but the map and its
// expanded copy can keep the same grid cells. Always sync after the outer DOM patch.
import type { WorldSave } from '../../../core/save/world';
import { vi } from '../../../i18n/vi';
import { el } from '../../../ui/dom';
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

  sync(host: HTMLElement, w: WorldSave, run: Run) {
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
