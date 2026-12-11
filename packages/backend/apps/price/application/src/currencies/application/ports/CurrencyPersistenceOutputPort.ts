import { type ServiceIdentifier } from 'inversify';

import { type Currency } from '../../domain/models/Currency.js';
import { type CreateManyCurrencyCommand } from '../models/CreateManyCurrencyCommand.js';
import { type CurrencyFindByIdQuery } from '../models/CurrencyFindByIdQuery.js';
import { type CurrencyFindQuery } from '../models/CurrencyFindQuery.js';
import { type DeleteCurrencyCommand } from '../models/DeleteCurrencyCommand.js';
import { type UpdateCurrencyCommand } from '../models/UpdateCurrencyCommand.js';

export const currencyPersistenceOutputPortIdentifier: ServiceIdentifier<CurrencyPersistenceOutputPort> =
  Symbol.for('price.CurrencyPersistenceOutputPort');

export interface CurrencyPersistenceOutputPort {
  createMany(command: CreateManyCurrencyCommand): Promise<void>;
  delete(command: DeleteCurrencyCommand): Promise<void>;
  findByCodes(query: CurrencyFindQuery): Promise<Currency[]>;
  findById(query: CurrencyFindByIdQuery): Promise<Currency | null>;
  update(command: UpdateCurrencyCommand): Promise<void>;
}
