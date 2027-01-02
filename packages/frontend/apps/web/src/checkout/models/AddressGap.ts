import { type AddressKind } from './AddressKind.ts';

/** What the form needs, and the API cannot always ask for. */
export type AddressGap =
  `${AddressKind}-${'country' | 'postal-code' | 'region'}-missing`;
