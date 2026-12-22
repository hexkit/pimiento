import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { FulfillmentSetManagementInputPort } from '@pimiento/backend-fulfillment-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { FulfillmentGrpcErrorFilter } from '../../grpc/filters/FulfillmentGrpcErrorFilter.js';
import { FulfillmentSetGrpcService } from '../../grpc/services/FulfillmentSetGrpcService.js';
import { FulfillmentSetGrpcContainerModule } from './FulfillmentSetGrpcContainerModule.js';

describe(FulfillmentSetGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(FulfillmentSetManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as FulfillmentSetManagementInputPort,
          );
        container.load(new FulfillmentSetGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind FulfillmentGrpcErrorFilter as a singleton', () => {
        const firstBinding: FulfillmentGrpcErrorFilter = container.get(
          FulfillmentGrpcErrorFilter,
        );

        expect(firstBinding).toBeInstanceOf(FulfillmentGrpcErrorFilter);
        expect(container.get(FulfillmentGrpcErrorFilter)).toBe(firstBinding);
      });

      it('should bind FulfillmentSetGrpcService as a singleton', () => {
        const firstBinding: FulfillmentSetGrpcService = container.get(
          FulfillmentSetGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(FulfillmentSetGrpcService);
        expect(container.get(FulfillmentSetGrpcService)).toBe(firstBinding);
      });
    });
  });
});
