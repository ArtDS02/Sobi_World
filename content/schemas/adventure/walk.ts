// content/adventure/walk.json: the ground of every area cut to its painting (scripts/maps/walkGrid.py writes it).
import { z } from 'zod';

const cell = z.tuple([z.number().int().min(0), z.number().int().min(0)]);

export const walkFileSchema = z.strictObject({
  /** Game px of one cell. */
  cell: z.number().int().positive(),
  maps: z.record(
    z.string(),
    z.strictObject({
      /** One word per row: the lengths of its runs, two base-36 digits each, blocked first; '' = the same as the row above. */
      rows: z.array(z.string().regex(/^([0-9a-z]{2})*$/)),
      /** Cells a gate or a creature on guard shuts besides its tiles (the painted ground is wider there), by its id. */
      seams: z.record(z.string(), z.array(cell)),
    }),
  ),
});
