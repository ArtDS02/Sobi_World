export const TURTLE_ART = 'fish_sea_turtle';
export const PADDLE_DURATION = 3200;

/** The extra forward impulse peaks during the stroke, before the flippers fold for the glide. */
export const paddleThrustProgress = (progress: number) => Math.max(0, Math.min(1, (progress - 0.16) / 0.38));

/** Speed in design pixels/s; same curve as the approved preview, before fit, growth and steering. */
export function paddleSpeed(elapsed: number): number {
  const t = paddleThrustProgress(elapsed / PADDLE_DURATION);
  return (106 + 23 * 6 * t * (1 - t) / 0.38) * 1000 / PADDLE_DURATION;
}

export const paddlePitch = (progress: number): number => -(Math.PI / 60) * Math.sin(2 * Math.PI * progress);
