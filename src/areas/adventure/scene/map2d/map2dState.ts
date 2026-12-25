// What `window.map2dGame.state()` tells a script (map2dRenderer.ts fills it).

export interface Map2dDeps {
  reduceMotion(): boolean;
}

/** The middle of the party's feet (the leader and those behind). */
export const middleOf = (a: { x: number; y: number }, rest: readonly { x: number; y: number }[]) => rest.reduce((m, f) => ({ x: m.x + f.x / (rest.length + 1), y: m.y + f.y / (rest.length + 1) }), { x: a.x / (rest.length + 1), y: a.y / (rest.length + 1) });

/** What `window.map2dGame.state()` tells a script. */
export interface Map2dState {
  active: boolean;
  mapId: string;
  failed: string[];
  m2dTextures: number;
  /** Quads of the moving stream (0: none in the pack, or not WebGL). */
  waterCells: number;
  loadMs: number;
  buildMs: number;
  /** Of `loadMs`: waiting for the bytes and decoding them, and handing them to Phaser (GPU upload); the whole fetch (ms since its start). */
  loadParts: { decodeMs: number; uploadMs: number; fetchMs: number };
  /** Alpha masks still to warm (0: all in). */
  warmLeft: number;
  /** The leader's feet, and the top of its picture as it is drawn (game px). */
  x: number; y: number; leaderTop: number;
  faded: string[];
  fadedKeys: string[];
  /** The camera: the world point at the stage's top left, the zoom and where the stage's canvas lies on the page. */
  view: { x: number; y: number; zoom: number; left: number; top: number; width: number; height: number };
  screenPerPx: number;
  /** The white light of an arrival still lies over the picture. */
  arriving: boolean;
  /** Where the followers stand (the points between their feet), leader first in `x` / `y`. */
  followers: { x: number; y: number }[];
}
