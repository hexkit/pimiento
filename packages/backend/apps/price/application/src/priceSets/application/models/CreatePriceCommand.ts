import { type Price } from '../../domain/models/Price.js';

export type CreatePriceCommand = Omit<Price, 'createdAt' | 'updatedAt'>;
