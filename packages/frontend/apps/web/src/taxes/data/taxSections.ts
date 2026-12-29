import { type StoreSubsection } from '../../stores/models/StoreSubsection.ts';

export const taxSections: readonly StoreSubsection[] = [
  { label: 'Taxes', segment: 'taxes' },
  { label: 'Zones', segment: 'taxes/zones' },
  { label: 'Classes', segment: 'taxes/classes' },
  { label: 'Requirements', segment: 'taxes/requirements' },
];
