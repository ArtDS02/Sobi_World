// content/adventure/art_extents.json: the measured drawing of every monster (scripts/assets/extents.ts writes it).
import { z } from 'zod';

const positive = z.number().positive();

export const artExtentsFileSchema = z.strictObject({
  /** The mean size of the pigs' battle drawings, rig units. */
  pig: positive,
  arts: z.record(
    z.string(),
    z.strictObject({
      /** Map picture, px: width, height, drawn width, drawn height, empty rows under the drawing. */
      map: z.tuple([positive, positive, positive, positive, z.number().min(0)]),
      /** Battle drawing, rig units: drawn width, drawn height, top above the feet. */
      battle: z.tuple([positive, positive, z.number()]),
    }),
  ),
});
