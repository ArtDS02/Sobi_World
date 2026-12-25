// Scene camera (responsive layout): the whole design frame is always visible (fit, nothing is cropped),
// centred; the rest of the screen shows more world around it. Pure; used by every Area scene.
export interface WorldRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function farmCamera(
  stageW: number,
  stageH: number,
  designW: number,
  designH: number,
): { zoom: number; view: WorldRect } {
  const zoom = Math.max(1e-6, Math.min(stageW / designW, stageH / designH));
  const width = stageW / zoom;
  const height = stageH / zoom;
  return {
    zoom,
    view: { x: (designW - width) / 2, y: (designH - height) / 2, width, height },
  };
}

/** The view grown to whole pixels and capped at `maxExtend` × the design size per axis. */
export function backdropRect(
  view: WorldRect,
  designW: number,
  designH: number,
  maxExtend: number,
): WorldRect {
  const width = Math.ceil(Math.min(view.width, designW * maxExtend)) + 2;
  const height = Math.ceil(Math.min(view.height, designH * maxExtend)) + 2;
  return {
    x: Math.floor((designW - width) / 2),
    y: Math.floor((designH - height) / 2),
    width,
    height,
  };
}

/**
 * Scale and centre of a backdrop that covers `view` while the design point `anchor` stays where it is at scale 1.
 * `rest` is the backdrop's rect at scale 1 (design px) and must contain `anchor`. Growing the picture around the anchor
 * (not around the view's centre) keeps what is painted there under the objects placed on it in design px, on any screen shape.
 */
export function anchoredCover(view: WorldRect, rest: WorldRect, anchor: { x: number; y: number }): { scale: number; x: number; y: number } {
  const scale = Math.max(
    1,
    (anchor.x - view.x) / (anchor.x - rest.x),
    (view.x + view.width - anchor.x) / (rest.x + rest.width - anchor.x),
    (anchor.y - view.y) / (anchor.y - rest.y),
    (view.y + view.height - anchor.y) / (rest.y + rest.height - anchor.y),
  );
  return {
    scale,
    x: anchor.x + scale * (rest.x + rest.width / 2 - anchor.x),
    y: anchor.y + scale * (rest.y + rest.height / 2 - anchor.y),
  };
}

/**
 * Like `farmCamera`, but zooms in past the fit (up to keeping `safe` fully visible) until the backdrop `art` (its rect at
 * scale 1, design px) fills the screen on its own. The scene's objects then grow with the picture instead of the picture
 * being stretched under them, so what is painted stays under what is placed on it on screens that are not 16:9.
 */
export function coverCamera(
  stageW: number,
  stageH: number,
  design: { width: number; height: number },
  safe: WorldRect,
  art: WorldRect,
): { zoom: number; view: WorldRect } {
  const fit = Math.min(stageW / design.width, stageH / design.height);
  const fill = Math.max(stageW / art.width, stageH / art.height);
  const keepSafe = Math.min(stageW / safe.width, stageH / safe.height);
  const zoom = Math.max(1e-6, fit, Math.min(fill, keepSafe));
  const width = stageW / zoom;
  const height = stageH / zoom;
  return {
    zoom,
    view: { x: (design.width - width) / 2, y: (design.height - height) / 2, width, height },
  };
}
