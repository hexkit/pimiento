import { type CartAddress } from '@pimiento/backend-http';

export type AddressField = keyof CartAddress | 'hasNoPostalCode';
