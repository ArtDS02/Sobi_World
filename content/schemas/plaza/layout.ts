// content/plaza/layout.json — the plaza's scene layout (spec §3.1): the design frame, where the
// character may walk, where they appear, and every placed object. A placement with `portal` is a door to
// an Area (the Area whose manifest has the same `portalInPlaza`). Edited in the admin layout editor.
import { z } from 'zod';
import { color, unit } from '../fields';
import { placementSchema } from '../farm/layout';

export const plazaPlacementSchema = placementSchema
  .omit({ action: true, role: true, badge: true, decor: true, spot: true, signed: true })
  .extend({
    /** The door to an Area: its manifest `portalInPlaza`. */
    portal: z.string().regex(/^[a-z][a-z0-9_]*$/).optional(),
    /** A place to do something instead of a door to an Area: the order board, the market (GĐ6). Same hint and key as a door. */
    station: z.enum(['orders', 'market']).optional(),
    /** The character cannot walk through it (its footprint is the bottom part of the art). */
    solid: z.boolean().optional(),
    /** The blocking part of a solid object: share of its height from the bottom, share of its width from the middle. */
    footprint: z.strictObject({ depth: unit.min(0.02), width: unit.min(0.05) }).optional(),
    /** Turns see-through (about half) while the character stands behind it (houses, big trees). */
    fade: z.boolean().optional(),
    /** A lamp: gives a soft glow that grows towards the evening. */
    glow: z.boolean().optional(),
    /** A small idle movement of a living thing (an animal). */
    idle: z.enum(['breathe', 'peck', 'hop', 'sway']).optional(),
    /** A signpost that names this door (a `portal` id): the door's name is written on its board. */
    sign: z.string().regex(/^[a-z][a-z0-9_]*$/).optional(),
    /** Art drawn instead while this placement's own art is still a placeholder (GĐ14: new art lands without a layout change). */
    fallback: z.string().regex(/^[a-z][a-z0-9_]*$/).optional(),
    /** Drawn only on the code-painted ground: the painted backdrop already shows it (the boat, shells on the sand). */
    paintedGround: z.boolean().optional(),
  });

/** What a ground shape is painted with: the sheet's tiles, or a flat colour when absent. */
export const GROUND_FILLS = ['dirt', 'stone', 'sand', 'water'] as const;

/** Ground painted under everything, back to front: sand, sea, paths, the cobbled square. */
export const groundShapeSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('ellipse'),
    color,
    /** Centre and size, fractions of the design frame. */
    x: z.number(),
    y: z.number(),
    width: z.number().positive(),
    height: z.number().positive(),
    stroke: color.optional(),
    fill: z.enum(GROUND_FILLS).optional(),
    /** The character cannot walk on it (water). */
    blocks: z.boolean().optional(),
  }),
  z.strictObject({
    kind: z.literal('path'),
    color,
    fill: z.enum(GROUND_FILLS).optional(),
    /** Line width in design px; points are fractions of the frame, joined in order. */
    width: z.number().positive(),
    points: z.array(z.tuple([z.number(), z.number()])).min(2),
  }),
]);

/** A rect in design px, any corner. */
const backdropRect = z.strictObject({ x: z.number(), y: z.number(), width: z.number().positive(), height: z.number().positive() });

export const plazaLayoutSchema = z.strictObject({
  designSize: z.strictObject({ width: z.number().int().positive(), height: z.number().int().positive() }),
  /** Where the character may stand (fractions of the design frame). */
  walkArea: z.strictObject({ x: unit, y: unit, width: unit, height: unit }),
  /** Where a new character appears, and where they arrive when no door is involved. */
  spawn: z.strictObject({ x: unit, y: unit }),
  /** Where the grass starts (fraction of the frame height); above it is sky. Default: just over the walk area. */
  horizon: unit.optional(),
  /** Flat colours of the code-painted ground (used while there is no painted backdrop). */
  palette: z.strictObject({ sky: color, grass: color }),
  /**
   * A painted picture of the whole frame (decision 024): shown instead of the code-painted ground once its art is no longer a
   * placeholder. The ground shapes still say where the water blocks and where the paths are. `above` / `below` / `sides` fill
   * the view outside the frame (a window of another shape). `at`: where the picture lies when it is larger than the frame (design px).
   */
  backdrop: z.strictObject({ art: z.string().regex(/^[a-z][a-z0-9_]*$/), above: color, below: color, sides: color, at: backdropRect.optional() }).optional(),
  ground: z.array(groundShapeSchema),
  placements: z.array(plazaPlacementSchema),
  /** How close to a door (design px, from the foot of the art) the character gets its key hint. */
  portalReach: z.number().positive(),
});

export type PlazaPlacement = z.infer<typeof plazaPlacementSchema>;
export type GroundShape = z.infer<typeof groundShapeSchema>;
export type PlazaLayout = z.infer<typeof plazaLayoutSchema>;
