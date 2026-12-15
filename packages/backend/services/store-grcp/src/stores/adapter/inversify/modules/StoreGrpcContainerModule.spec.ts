import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { StoreManagementInputPort } from '@pimiento/backend-store-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { StoreGrpcErrorFilter } from '../../grpc/filters/StoreGrpcErrorFilter.js';
import { StoreGrpcService } from '../../grpc/services/StoreGrpcService.js';
import { StoreGrpcContainerModule } from './StoreGrpcContainerModule.js';

describe(StoreGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(StoreManagementInputPort)
          .toConstantValue(Symbol() as unknown as StoreManagementInputPort);
        container.load(new StoreGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind StoreGrpcErrorFilter as a singleton', () => {
        const firstBinding: StoreGrpcErrorFilter =
          container.get(StoreGrpcErrorFilter);

        expect(firstBinding).toBeInstanceOf(StoreGrpcErrorFilter);
        expect(container.get(StoreGrpcErrorFilter)).toBe(firstBinding);
      });

      it('should bind StoreGrpcService as a singleton', () => {
        const firstBinding: StoreGrpcService = container.get(StoreGrpcService);

        expect(firstBinding).toBeInstanceOf(StoreGrpcService);
        expect(container.get(StoreGrpcService)).toBe(firstBinding);
      });
    });
  });
});
