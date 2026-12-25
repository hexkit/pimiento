import { type SeedCurrencyCode } from '../../currencies/models/SeedCurrencyCode.js';

export type SeedCentsByCurrency = Readonly<Record<SeedCurrencyCode, bigint>>;
