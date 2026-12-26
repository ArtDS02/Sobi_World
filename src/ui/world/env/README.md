# Environment kit (`src/ui/world/env/`)

One look for the light of the hour, the weather and the wind in every area. A scene makes one `EnvKit`, tells it where its ground
starts, gives it its lamps and its plants, and calls `update` every frame. Nothing else: the kit reads the season, the weather and the
hour from the app and the player's settings, and glides from one sky to the next.

```ts
import { EnvKit } from '../../../ui/world/env/envKit';

this.env = new EnvKit(this, {
  read: deps.env,                       // () => EnvState, from the world host: host.env
  motion: () => ({ mode: settings.effects, still: settings.reduceMotion }),
  ground: { top: 290, bottom: 900 },    // world y of the horizon and of the near edge
  groundDepth: -999_999,                // over the painted ground, under everything standing; null = nothing lies on the ground
  litterDepth: 99_000,                  // drifting leaves and petals; null = none
  moon: { x: 1150, y: 60, r: 27 },      // absent = no stars and no moon (they only show on open blue sky)
});
this.env.lamp({ x, y, r: 220, kind: 'window' });   // lit from dusk to dawn; `always: true` = by day too; at most 16
this.env.sway(treeImage, 0.3);                     // bends from the foot; 0.3 a tree, 1 a shrub, 2 long grass
// update(_t, dt): this.env.update(dt);      SHUTDOWN: this.env.destroy();
```

Options: `island` (an ellipse of land in the sky: wet and snow stay on it), `ownSky` (the scene paints its own night gradient), `weatherBottom` (world y of a water line, no weather below it), `fireflyBottom` (the same for fireflies),
`tuneGrade` / `tunePieces` (last word on the light and on how much of each piece shows: an underwater or indoor place), `rainbow`.
`env.wind.at(x, y)` (0..1) and `env.lampLevel` (0..1) are there for a scene's own touches: read them, do not make a second wind.

Rules
- Remove the scene's own multiply rectangle, glow sprites, rain / snow emitters and sway tweens: two of them look muddy.
- Add the place's shell name to `KIT_WEATHER_PLACES` (`src/ui/live/skyLook.ts`): the DOM weather overlay stays off there.
- Counters and name tags drawn in the scene: `env.bright(() => plate | null)`, or night and rain dim them (at most 6 at a time).
- The grade is a post pass on the main camera: a sprite cannot shine through the night by being drawn on top. What glows is a `lamp`.
- Effects "off" keeps the light, the wet and the snow lying on the ground; nothing falls or drifts. Reduced motion stops all movement.
- Cost: one full-screen pass, one ground quad, at most a few dozen sprites. Pieces that are off are skipped in the shader.
- Never draw wind (swirls, streaks): a gust is plants leaning together, faster cloud shade, slanting rain and snow.

Files: `envRules.ts` (what each sky shows; TUNABLE), `windField.ts`, `airGlsl.ts` + `envPost.ts` (the pass), `groundGlsl.ts` +
`envGround.ts` (wet ground, rings, snow lying, rainbow), `envLitter.ts`, `envSway.ts`, `envState.ts`, `envEase.ts`.
Example: `src/areas/farm/scene/fx/FarmEnv.ts`. Dev: `?season=&weather=&phase=&effects=`.
