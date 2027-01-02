import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { compareAmounts } from '../../domain/calculations/compareAmounts.js';
import { hasCartIssues } from '../../domain/calculations/hasCartIssues.js';
import { isValidAmountDecimals } from '../../domain/calculations/isValidAmountDecimals.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';
import { CartAmountChangedError } from '../models/CartAmountChangedError.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { CartNotCompletableError } from '../models/CartNotCompletableError.js';
import { CompleteCartCommand } from '../models/CompleteCartCommand.js';
import { type ExpectedCartAmount } from '../models/ExpectedCartAmount.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';
import { OpenCartFinder } from '../services/OpenCartFinder.js';
import { TaxedCartResolver } from '../services/TaxedCartResolver.js';

@CommandHandler({
  command: CompleteCartCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CompleteCartCommandHandler implements CqrsCommandHandler<CompleteCartCommand> {
  readonly #taxedTaxedCartResolver: TaxedCartResolver;
  readonly #openCartFinder: OpenCartFinder;
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(TaxedCartResolver)
    taxedTaxedCartResolver: TaxedCartResolver,
    @inject(OpenCartFinder)
    openCartFinder: OpenCartFinder,
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#taxedTaxedCartResolver = taxedTaxedCartResolver;
    this.#openCartFinder = openCartFinder;
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(command: CompleteCartCommand): Promise<void> {
    const deadline: Date = buildDeadline();

    if (!isValidAmountDecimals(command.expectedAmount.decimals)) {
      throw new CartInvalidError();
    }

    const cart: ResolvedCart = await this.#taxedTaxedCartResolver.resolveOne(
      await this.#openCartFinder.findOrThrow(command),
      deadline,
    );

    if (hasCartIssues(cart)) {
      throw new CartNotCompletableError();
    }

    if (!this.#hasAmount(cart, command.expectedAmount)) {
      throw new CartAmountChangedError();
    }

    await this.#cartPersistenceOutputPort.complete(cart, new Date(), deadline);
  }

  #hasAmount(
    { currency, total }: ResolvedCart,
    expectedAmount: ExpectedCartAmount,
  ): boolean {
    return (
      total !== null &&
      currency?.code === expectedAmount.currencyCode &&
      compareAmounts(total, expectedAmount) === 0
    );
  }
}
