// Find where a sprite actually meets the ground inside its transparent canvas.
interface Footprint { center: number; width: number; inset: number }

const SAMPLE = 48;
const cache = new Map<string, Footprint>();
let sampler: CanvasRenderingContext2D | null = null;

export function footprintOf(image: HTMLImageElement): Footprint | null {
  if (!image.complete || !image.naturalWidth) return null;
  const key = image.currentSrc || image.src;
  const cached = cache.get(key);
  if (cached) return cached;
  if (!sampler) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SAMPLE;
    sampler = canvas.getContext('2d', { willReadFrequently: true });
  }
  if (!sampler) return null;
  sampler.clearRect(0, 0, SAMPLE, SAMPLE);
  sampler.drawImage(image, 0, 0, SAMPLE, SAMPLE);
  const { data } = sampler.getImageData(0, 0, SAMPLE, SAMPLE);
  const occupied = (x: number, y: number) => data[(y * SAMPLE + x) * 4 + 3]! >= 48;
  let top = SAMPLE, bottom = -1;
  for (let y = 0; y < SAMPLE; y++) {
    for (let x = 0; x < SAMPLE; x++) {
      if (!occupied(x, y)) continue;
      top = Math.min(top, y);
      bottom = y;
      break;
    }
  }
  if (bottom < 0) return null;
  let left = SAMPLE, right = -1;
  const legs = Math.ceil((bottom - top + 1) * 0.22);
  for (let y = bottom; y > bottom - legs; y--) {
    for (let x = 0; x < SAMPLE; x++) {
      if (!occupied(x, y)) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  }
  const footprint = {
    center: (left + right + 1) / (2 * SAMPLE),
    width: (right - left + 1) / SAMPLE,
    inset: (SAMPLE - bottom - 1) / SAMPLE,
  };
  cache.set(key, footprint);
  return footprint;
}

export function fitFallbackShadow(body: HTMLElement, image: HTMLImageElement, mirrored: boolean) {
  const place = () => {
    if (!body.isConnected || body.closest('.adventure-host.has-stage')) return;
    const f = footprintOf(image);
    if (!f) return;
    const width = Math.min(1, image.naturalWidth / image.naturalHeight);
    const height = Math.min(1, image.naturalHeight / image.naturalWidth);
    body.style.setProperty('--ground-inset', `${f.inset * height * 100}%`);
    body.style.setProperty('--ground-x', `${50 + (f.center - 0.5) * width * (mirrored ? -100 : 100)}%`);
    body.style.setProperty('--ground-width', `${Math.max(0.2, f.width * width * 1.2) * 100}%`);
  };
  // Defer even for cached art so the runtime values do not take part in the DOM patch comparison.
  if (image.complete) queueMicrotask(place);
  else image.addEventListener('load', place, { once: true });
}
