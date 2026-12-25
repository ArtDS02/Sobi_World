// The red dot on the Cloud's dock button: something in the dock can be done right now. Pure; unit-tested.
type Action = { readonly reason: string | null };

/**
 * True when harvesting, watering or sowing the tier has no reason against it. Collecting spring water and opening the next
 * tier are not "work waiting", so neither counts.
 */
export const cloudDockAlert = (bulk: Record<'harvest' | 'water' | 'plantAll', Action>): boolean =>
  bulk.harvest.reason === null || bulk.water.reason === null || bulk.plantAll.reason === null;
