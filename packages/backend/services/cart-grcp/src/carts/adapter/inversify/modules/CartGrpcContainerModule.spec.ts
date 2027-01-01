import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { CartManagementInputPort } from '@pimiento/backend-cart-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { CartGrpcService } from '../../grpc/services/CartGrpcService.js';
import { CartGrpcContainerModule } from './CartGrpcContainerModule.js';

describe(CartGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(CartManagementInputPort)
          .toConstantValue(Symbol() as unknown as CartManagementInputPort);
        container.load(new CartGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind CartGrpcService as a singleton', () => {
        const firstBinding: CartGrpcService = container.get(CartGrpcService);

        expect(firstBinding).toBeInstanceOf(CartGrpcService);
        expect(container.get(CartGrpcService)).toBe(firstBinding);
      });
    });
  });
});
