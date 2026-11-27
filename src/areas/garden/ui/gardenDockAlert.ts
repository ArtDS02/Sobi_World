// The red dot on the Garden's dock button: something in the dock can be done right now. Pure; unit-tested.
import type { BulkVm } from './gardenVm';

/**
 * True when harvesting, watering or sowing the zone has no reason against it. Opening more ground is not "work waiting" and
 * collecting rain water is not part of the Garden, so neither counts.
 */
export const gardenDockAlert = (bulk: Pick<BulkVm, 'harvest' | 'water' | 'plantAll'>): boolean =>
  bulk.harvest.reason === null || bulk.water.reason === null || bulk.plantAll.reason === null;
