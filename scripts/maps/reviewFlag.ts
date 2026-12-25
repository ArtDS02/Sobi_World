// Import this first: `--review` on the command line opens each map as a trial (`adventureReview=<map>`), with a throw-away party and
// no save. The content is the same either way since decision 107.
import { selectTrial } from '../../src/areas/adventure/logic/config/reviewScope';

export const REVIEW = process.argv.includes('--review');
if (REVIEW) selectTrial('map_forest_edge');
