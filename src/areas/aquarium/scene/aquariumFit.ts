// An Aquarium place on this screen (pure): the painting grows until it covers the view (wide, tall and small windows see it at
// another size), so everything measured on the painting (the water, the sand, the fishing spot) is moved with it and kept inside
// what the screen shows, clear of the buttons at its edges.
import type { WorldRect } from '../../../systems/layout/camera';
import { AQUARIUM_DESIGN, AQUARIUM_VIEW, type AquariumPlace, type Box, type Spot } from './aquariumView';

/** Room kept free at the edges of the view, design px: the pills, the side buttons, the dock button. */
const EDGE = { left: 70, right: 130, top: 120, bottom: 96 } as const;

/** The rod's handle stays left of the round buttons at the right edge. */
const ROD_SIDE = 135;

const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));

/** Where the painting lies: it covers the view, centred. */
export function backdropRect(view: WorldRect): WorldRect & { scale: number } {
  const { width, height } = AQUARIUM_VIEW.backdrop;
  const scale = Math.max(view.width / width, view.height / height, AQUARIUM_DESIGN.height / height);
  return { x: view.x + view.width / 2 - (width * scale) / 2, y: view.y + view.height / 2 - (height * scale) / 2, width: width * scale, height: height * scale, scale };
}

export function fitPlace(place: AquariumPlace, view: WorldRect): AquariumPlace {
  const rect = backdropRect(view);
  const { offsetX } = AQUARIUM_VIEW.backdrop;
  const toX = (x: number) => rect.x + (x + offsetX) * rect.scale;
  const toY = (y: number) => rect.y + y * rect.scale;
  const right = view.x + view.width;
  const bottom = view.y + view.height;
  const spot = <T extends Spot>(p: T, side: number): T => ({ ...p, x: clamp(toX(p.x), view.x + side, right - side), y: Math.min(toY(p.y), bottom - 14) });
  const box = (b: Box): Box => ({ left: toX(b.left), right: toX(b.right), top: toY(b.top), bottom: toY(b.bottom) });
  const water = box(place.water);
  return {
    ...place,
    water: {
      left: Math.max(water.left, view.x + EDGE.left),
      right: Math.min(water.right, right - EDGE.right),
      top: place.surface ? water.top : Math.max(water.top, view.y + EDGE.top),
      bottom: Math.min(water.bottom, bottom - EDGE.bottom),
    },
    eggs: spot(place.eggs, 60),
    scales: spot(place.scales, 60),
    shop: { ...spot(place.shop, 130), art: place.shop.art },
    rod: place.rod ? spot(place.rod, ROD_SIDE) : null,
    bite: place.bite ? spot(place.bite, 40) : null,
    dock: { ...spot(place.dock, 60), width: place.dock.width, height: place.dock.height },
    decor: place.decor.map((d) => spot(d, 40)),
  };
}

/** Places fish keep out of: the shop, and the tray's button in the corner. */
export function shyOf(place: AquariumPlace): { x: number; y: number; rx: number; ry: number }[] {
  const { width } = AQUARIUM_VIEW.shop;
  return [{ x: place.shop.x, y: place.shop.y - width * 0.45, rx: width * 0.72, ry: width * 0.68 }];
}
