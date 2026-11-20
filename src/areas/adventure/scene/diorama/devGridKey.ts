// The debug grid of what blocks (geo/blockGrid.ts) over the diorama, for the Admin lab and dev builds only (docs/agent-loop/forest-3d/
// design.md §A): key G toggles it when `import.meta.env.DEV` (the ship build drops the listener). Not a game feature: no string, no
// setting. The grid of an area is built on first show and stays on across rebuilds.
import type * as THREE from 'three';

/** Listens for G (not while typing in a field) and calls `toggle`; returns the function that stops listening. */
export function devGridKey(toggle: () => void): () => void {
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (e.key.toLowerCase() !== 'g' || e.repeat || (t && ['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName))) return;
    toggle();
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}

export class DebugGrid {
  /** Whether the grid shows. */
  on = false;
  private root: THREE.Group | null = null;
  private make: (() => THREE.Group) | null = null;
  private shown: THREE.Group | null = null;
  private readonly off = import.meta.env.DEV ? devGridKey(() => this.set(!this.on)) : null;

  /** A new area (`root`, and how to build its grid), or none; shows the grid at once when it is on. */
  area(root: THREE.Group | null, make: (() => THREE.Group) | null) {
    [this.root, this.make, this.shown] = [root, make, null];
    this.set(this.on);
  }

  /** Shows or hides the grid; returns whether it shows. */
  set(on: boolean): boolean {
    this.on = on;
    if (on && this.root && this.make && !this.shown) this.root.add((this.shown = this.make()));
    if (this.shown) this.shown.visible = on;
    return on;
  }

  dispose() {
    this.off?.();
  }
}
