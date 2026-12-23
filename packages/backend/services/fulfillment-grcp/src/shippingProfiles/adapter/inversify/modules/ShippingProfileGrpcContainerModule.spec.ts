import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ShippingProfileManagementInputPort } from '@pimiento/backend-fulfillment-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ShippingProfileGrpcService } from '../../grpc/services/ShippingProfileGrpcService.js';
import { ShippingProfileGrpcContainerModule } from './ShippingProfileGrpcContainerModule.js';

describe(ShippingProfileGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ShippingProfileManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as ShippingProfileManagementInputPort,
          );
        container.load(new ShippingProfileGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ShippingProfileGrpcService as a singleton', () => {
        const firstBinding: ShippingProfileGrpcService = container.get(
          ShippingProfileGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(ShippingProfileGrpcService);
        expect(container.get(ShippingProfileGrpcService)).toBe(firstBinding);
      });
    });
  });
});
