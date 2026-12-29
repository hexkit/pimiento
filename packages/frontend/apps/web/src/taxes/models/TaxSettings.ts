import { type TaxCreation } from '@pimiento/backend-http';

export type TaxSettings = Required<Omit<TaxCreation, 'relations' | 'scope'>>;
