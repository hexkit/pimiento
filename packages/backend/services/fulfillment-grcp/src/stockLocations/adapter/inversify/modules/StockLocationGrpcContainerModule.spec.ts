import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { StockLocationManagementInputPort } from '@pimiento/backend-fulfillment-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { StockLocationGrpcService } from '../../grpc/services/StockLocationGrpcService.js';
import { StockLocationGrpcContainerModule } from './StockLocationGrpcContainerModule.js';

describe(StockLocationGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(StockLocationManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as StockLocationManagementInputPort,
          );
        container.load(new StockLocationGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind StockLocationGrpcService as a singleton', () => {
        const firstBinding: StockLocationGrpcService = container.get(
          StockLocationGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(StockLocationGrpcService);
        expect(container.get(StockLocationGrpcService)).toBe(firstBinding);
      });
    });
  });
});
