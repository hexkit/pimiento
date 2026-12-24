import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ShippingOptionManagementInputPort } from '@pimiento/backend-fulfillment-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ShippingOptionGrpcService } from '../../grpc/services/ShippingOptionGrpcService.js';
import { ShippingOptionGrpcContainerModule } from './ShippingOptionGrpcContainerModule.js';

describe(ShippingOptionGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ShippingOptionManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as ShippingOptionManagementInputPort,
          );
        container.load(new ShippingOptionGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ShippingOptionGrpcService as a singleton', () => {
        const firstBinding: ShippingOptionGrpcService = container.get(
          ShippingOptionGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(ShippingOptionGrpcService);
        expect(container.get(ShippingOptionGrpcService)).toBe(firstBinding);
      });
    });
  });
});
