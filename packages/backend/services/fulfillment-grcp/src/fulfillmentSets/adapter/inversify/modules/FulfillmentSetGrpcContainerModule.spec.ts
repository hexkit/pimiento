import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { FulfillmentSetManagementInputPort } from '@pimiento/backend-fulfillment-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { FulfillmentSetGrpcErrorFilter } from '../../grpc/filters/FulfillmentSetGrpcErrorFilter.js';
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

      it('should bind FulfillmentSetGrpcErrorFilter as a singleton', () => {
        const firstBinding: FulfillmentSetGrpcErrorFilter = container.get(
          FulfillmentSetGrpcErrorFilter,
        );

        expect(firstBinding).toBeInstanceOf(FulfillmentSetGrpcErrorFilter);
        expect(container.get(FulfillmentSetGrpcErrorFilter)).toBe(firstBinding);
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
