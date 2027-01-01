import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { CartShippingOptionInputPort } from '@pimiento/backend-cart-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { CartShippingOptionGrpcService } from '../../grpc/services/CartShippingOptionGrpcService.js';
import { CartShippingOptionGrpcContainerModule } from './CartShippingOptionGrpcContainerModule.js';

describe(CartShippingOptionGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(CartShippingOptionInputPort)
          .toConstantValue(Symbol() as unknown as CartShippingOptionInputPort);
        container.load(new CartShippingOptionGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind CartShippingOptionGrpcService as a singleton', () => {
        const firstBinding: CartShippingOptionGrpcService = container.get(
          CartShippingOptionGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(CartShippingOptionGrpcService);
        expect(container.get(CartShippingOptionGrpcService)).toBe(firstBinding);
      });
    });
  });
});
