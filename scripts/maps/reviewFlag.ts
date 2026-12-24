// Import this first: with `--review` on the command line the content is read as the review world sees it (decision 101), with
// the maps still hidden from the released game. The content module fixes that choice when it is first loaded.
import { selectTrial } from '../../src/areas/adventure/logic/config/reviewScope';

export const REVIEW = process.argv.includes('--review');
if (REVIEW) selectTrial('map_forest_edge');
